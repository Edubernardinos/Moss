const { app, BrowserWindow, ipcMain, shell, protocol, net, dialog } = require('electron');
const fs = require('fs');
const fsp = require('fs/promises');
const path = require('path');
const { pathToFileURL } = require('url');

const CONFIG_PATH = path.join(app.isPackaged ? app.getPath('userData') : __dirname, 'config.json');
// pasta de configuração que já existe dentro dos projetos
const VAULT_CFG = '.obsidian';

function readConfig() {
  try {
    return JSON.parse(fs.readFileSync(CONFIG_PATH, 'utf8'));
  } catch {
    return {};
  }
}

function writeConfig(cfg) {
  try {
    fs.writeFileSync(CONFIG_PATH, JSON.stringify(cfg, null, 2));
  } catch {}
}

const savedConfig = readConfig();
let vaultRoot = savedConfig.vault || process.env.MOSS_VAULT || '';
let projects = Array.isArray(savedConfig.projects) ? savedConfig.projects.filter(Boolean) : [];

async function activateProject(root) {
  if (!root) return null;
  try {
    const st = await fsp.stat(root);
    if (!st.isDirectory()) return null;
  } catch {
    return null;
  }
  vaultRoot = root;
  projects = [root, ...projects.filter((p) => p !== root)].slice(0, 8);
  writeConfig({ vault: vaultRoot, projects });
  startWatch();
  return { root: vaultRoot, name: path.basename(root), projects };
}

protocol.registerSchemesAsPrivileged([
  {
    scheme: 'vault',
    privileges: {
      standard: true,
      secure: true,
      supportFetchAPI: true,
      bypassCSP: true,
      stream: true,
    },
  },
]);

function safeJoin(rel) {
  const abs = path.resolve(vaultRoot, rel || '.');
  const root = path.resolve(vaultRoot);
  if (abs !== root && !abs.startsWith(root + path.sep)) {
    throw new Error('caminho fora do vault');
  }
  return abs;
}

function toRel(abs) {
  return path.relative(vaultRoot, abs).split(path.sep).join('/');
}

async function readTree(dir = vaultRoot, depth = 0) {
  const out = [];
  if (!vaultRoot || !dir) return out;
  if (depth > 6) return out;
  let entries = [];
  try {
    entries = await fsp.readdir(dir, { withFileTypes: true });
  } catch {
    return out;
  }
  entries.sort((a, b) => {
    if (a.isDirectory() !== b.isDirectory()) return a.isDirectory() ? -1 : 1;
    return a.name.localeCompare(b.name, 'pt');
  });
  for (const e of entries) {
    if (e.name.startsWith('.')) continue;
    const abs = path.join(dir, e.name);
    const rel = toRel(abs);
    if (e.isDirectory()) {
      out.push({ name: e.name, path: rel, isDir: true, children: await readTree(abs, depth + 1) });
    } else {
      out.push({ name: e.name, path: rel, isDir: false });
    }
  }
  return out;
}

const MD = /\.md$/i;

async function listNotes() {
  const files = [];
  if (!vaultRoot) return files;
  async function walk(dir) {
    let entries = [];
    try {
      entries = await fsp.readdir(dir, { withFileTypes: true });
    } catch {
      return;
    }
    for (const e of entries) {
      if (e.name.startsWith('.')) continue;
      const abs = path.join(dir, e.name);
      if (e.isDirectory()) await walk(abs);
      else if (MD.test(e.name)) files.push(abs);
    }
  }
  await walk(vaultRoot);
  return files;
}

// ---------- styles from the vault ----------

async function loadStyles() {
  if (!vaultRoot) return { theme: '', snippets: '' };
  const theme = 'Retroma';
  const themePath = path.join(vaultRoot, VAULT_CFG, 'themes', theme, 'theme.css');
  let css = '';
  try {
    css = await fsp.readFile(themePath, 'utf8');
  } catch {}
  let enabled = ['titulos-menores', 'holo-esfera', 'cores-pastas', 'todo-amarelo', 'calendario-glow', 'retro-paleta', 'grafo-legivel'];
  try {
    const appearance = JSON.parse(await fsp.readFile(path.join(vaultRoot, VAULT_CFG, 'appearance.json'), 'utf8'));
    if (Array.isArray(appearance.enabledCssSnippets)) enabled = appearance.enabledCssSnippets;
  } catch {}
  let snippets = '';
  for (const name of enabled) {
    try {
      snippets += '\n/* ==== snippet: ' + name + ' ==== */\n';
      snippets += await fsp.readFile(path.join(vaultRoot, VAULT_CFG, 'snippets', name + '.css'), 'utf8');
    } catch {}
  }
  return { theme: css, snippets };
}

// ---------- daily note ----------

function todayStamp() {
  const d = new Date();
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

async function dailySettings() {
  try {
    return JSON.parse(await fsp.readFile(path.join(vaultRoot, VAULT_CFG, 'daily-notes.json'), 'utf8'));
  } catch {
    return { folder: 'To-do', format: 'YYYY-MM-DD' };
  }
}

async function ensureDaily() {
  if (!vaultRoot) return '';
  const cfg = await dailySettings();
  const folder = cfg.folder || 'To-do';
  const name = todayStamp() + '.md';
  const rel = folder + '/' + name;
  const abs = safeJoin(rel);
  try {
    await fsp.access(abs);
  } catch {
    await fsp.mkdir(path.dirname(abs), { recursive: true });
    let body = '## Tarefas\n\n## Notas\n';
    try {
      const tpl = await fsp.readFile(safeJoin(cfg.template || ''), 'utf8');
      if (tpl.trim()) body = tpl;
    } catch {}
    await fsp.writeFile(abs, body, 'utf8');
  }
  return rel;
}

// ---------- window ----------

let win = null;
let watcher = null;

function startWatch() {
  if (watcher) {
    try {
      watcher.close();
    } catch {}
  }
  if (!vaultRoot) return;
  try {
    let timer = null;
    watcher = fs.watch(vaultRoot, { recursive: true }, (event, file) => {
      if (!file || file.startsWith(VAULT_CFG)) return;
      clearTimeout(timer);
      timer = setTimeout(() => {
        if (win && !win.isDestroyed()) win.webContents.send('vault:changed');
      }, 250);
    });
  } catch {}
}

function createWindow() {
  win = new BrowserWindow({
    width: 1760,
    height: 1000,
    minWidth: 1000,
    minHeight: 640,
    backgroundColor: '#93a893',
    title: 'Moss',
    icon: path.join(__dirname, 'icon.png'),
    frame: false,
    autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      spellcheck: false,
      backgroundThrottling: false,
    },
  });
  win.loadFile(path.join(__dirname, 'renderer', 'index.html'));
  win.on('closed', () => (win = null));
  const notify = () => win && !win.isDestroyed() && win.webContents.send('win:state', { maximized: win.isMaximized() });
  win.on('maximize', notify);
  win.on('unmaximize', notify);
}

app.setName('Moss');
app.setAppUserModelId('com.moss.app');

app.whenReady().then(() => {
  protocol.handle('vault', async (request) => {
    try {
      const u = new URL(request.url);
      const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '');
      const abs = safeJoin(rel);
      return await net.fetch(pathToFileURL(abs).toString());
    } catch (err) {
      return new Response('not found', { status: 404 });
    }
  });
  createWindow();
  startWatch();
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  app.quit();
});

// ---------- IPC ----------

ipcMain.handle('vault:info', () => ({ root: vaultRoot, projects }));

ipcMain.handle('win:minimize', () => win && win.minimize());
ipcMain.handle('win:maximize', () => {
  if (!win) return false;
  if (win.isMaximized()) win.unmaximize();
  else win.maximize();
  return win.isMaximized();
});
ipcMain.handle('win:close', () => win && win.close());
ipcMain.handle('win:debug', () => win ? { maximized: win.isMaximized(), fullscreen: win.isFullScreen(), minimized: win.isMinimized(), normal: win.isNormal() } : null);
ipcMain.handle('win:toggleFullscreen', () => { if (!win) return false; win.setFullScreen(!win.isFullScreen()); return win.isFullScreen(); });

ipcMain.handle('vault:tree', async () => readTree());

ipcMain.handle('vault:read', async (_e, rel) => {
  try {
    return await fsp.readFile(safeJoin(rel), 'utf8');
  } catch {
    return '';
  }
});

ipcMain.handle('vault:write', async (_e, rel, text) => {
  const abs = safeJoin(rel);
  await fsp.mkdir(path.dirname(abs), { recursive: true });
  await fsp.writeFile(abs, text, 'utf8');
  return true;
});

ipcMain.handle('vault:create', async (_e, rel, text) => {
  const abs = safeJoin(rel);
  try {
    await fsp.access(abs);
  } catch {
    await fsp.mkdir(path.dirname(abs), { recursive: true });
    await fsp.writeFile(abs, text || '', 'utf8');
  }
  return rel;
});

ipcMain.handle('vault:mkdir', async (_e, rel) => {
  await fsp.mkdir(safeJoin(rel), { recursive: true });
  return rel;
});

ipcMain.handle('vault:delete', async (_e, rel) => {
  const abs = safeJoin(rel);
  const st = await fsp.stat(abs);
  if (st.isDirectory()) await fsp.rm(abs, { recursive: true, force: true });
  else await fsp.unlink(abs);
  return true;
});

ipcMain.handle('vault:rename', async (_e, rel, newName) => {
  const abs = safeJoin(rel);
  const dest = path.join(path.dirname(abs), newName);
  if (dest !== abs && fs.existsSync(dest)) throw new Error('já existe: ' + newName);
  await fsp.rename(abs, dest);
  return toRel(dest);
});

ipcMain.handle('vault:move', async (_e, fromRel, toDirRel) => {
  const from = safeJoin(fromRel);
  const dir = safeJoin(toDirRel || '.');
  let dest = path.join(dir, path.basename(from));
  if (dest === from) return toRel(dest);
  let n = 1;
  const ext = path.extname(from);
  const base = path.basename(from, ext);
  while (fs.existsSync(dest)) {
    dest = path.join(dir, base + ' ' + ++n + ext);
  }
  await fsp.mkdir(dir, { recursive: true });
  await fsp.rename(from, dest);
  return toRel(dest);
});

ipcMain.handle('vault:saveImage', async (_e, name, dataUrl) => {
  const m = /^data:image\/(png|jpe?g|gif|webp|svg\+xml|bmp);base64,(.+)$/.exec(dataUrl || '');
  if (!m) return null;
  const ext = m[1] === 'jpeg' ? 'jpg' : m[1];
  const dir = path.join(vaultRoot, 'Imagens');
  await fsp.mkdir(dir, { recursive: true });
  let file = path.join(dir, (name || 'Colagem') + '.' + ext);
  let n = 1;
  while (fs.existsSync(file)) {
    file = path.join(dir, (name || 'Colagem') + ' ' + ++n + '.' + ext);
  }
  await fsp.writeFile(file, Buffer.from(m[2], 'base64'));
  return toRel(file);
});

ipcMain.handle('vault:reveal', async (_e, rel) => {
  shell.showItemInFolder(safeJoin(rel));
  return true;
});

ipcMain.handle('vault:styles', () => loadStyles());

ipcMain.handle('vault:daily', async () => {
  if (!vaultRoot) return { rel: '', text: '' };
  const rel = await ensureDaily();
  const text = await fsp.readFile(safeJoin(rel), 'utf8');
  return { rel, text };
});

ipcMain.handle('vault:notes', async () => {
  const files = await listNotes();
  const notes = [];
  for (const abs of files) {
    let text = '';
    try {
      text = await fsp.readFile(abs, 'utf8');
    } catch {}
    notes.push({ path: toRel(abs), name: path.basename(abs, '.md'), text });
  }
  return notes;
});

ipcMain.handle('vault:external', (_e, url) => {
  if (/^https?:\/\//.test(url)) shell.openExternal(url);
  return true;
});

ipcMain.handle('vault:openPath', async (_e, root) => activateProject(root));

ipcMain.handle('vault:openProject', async () => {
  const res = await dialog.showOpenDialog(win, {
    title: 'Carregar projeto',
    buttonLabel: 'Abrir projeto',
    properties: ['openDirectory'],
  });
  if (res.canceled || !res.filePaths[0]) return null;
  return activateProject(res.filePaths[0]);
});

ipcMain.handle('vault:newProject', async () => {
  const res = await dialog.showOpenDialog(win, {
    title: 'Novo projeto — escolha a pasta',
    buttonLabel: 'Criar projeto',
    properties: ['openDirectory', 'createDirectory'],
  });
  if (res.canceled || !res.filePaths[0]) return null;
  const root = res.filePaths[0];
  try {
    await fsp.mkdir(path.join(root, 'To-do'), { recursive: true });
    await fsp.mkdir(path.join(root, 'Imagens'), { recursive: true });
    await fsp.mkdir(path.join(root, VAULT_CFG), { recursive: true });
    const dailyCfg = path.join(root, VAULT_CFG, 'daily-notes.json');
    if (!fs.existsSync(dailyCfg)) {
      await fsp.writeFile(dailyCfg, JSON.stringify({ folder: 'To-do', format: 'YYYY-MM-DD' }, null, 2), 'utf8');
    }
    const welcomeNote = path.join(root, 'Bem-vindo.md');
    if (!fs.existsSync(welcomeNote)) {
      await fsp.writeFile(
        welcomeNote,
        '# Bem-vindo ao Moss\n\nEste é o seu novo projeto de estudos.\n\n- [ ] Criar minha primeira nota\n',
        'utf8'
      );
    }
  } catch {}
  return activateProject(root);
});

ipcMain.handle('vault:setRoot', async () => {
  const res = await dialog.showOpenDialog(win, { properties: ['openDirectory'] });
  if (res.canceled || !res.filePaths[0]) return null;
  return activateProject(res.filePaths[0]);
});
