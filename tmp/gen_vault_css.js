const fs = require('fs');
const path = require('path');

const VAULT = 'C:/Users/eduardo/Documents/Modelagem';
const VAULT_CFG = '.obsidian';
const OUT = path.join(__dirname, '..', 'renderer', 'vault.css');

// enabled snippets from appearance.json
let enabled = ['titulos-menores', 'holo-esfera', 'cores-pastas', 'todo-amarelo', 'calendario-glow', 'retro-paleta', 'grafo-legivel'];
try {
  const app = JSON.parse(fs.readFileSync(path.join(VAULT, VAULT_CFG, 'appearance.json'), 'utf8'));
  if (Array.isArray(app.enabledCssSnippets)) enabled = app.enabledCssSnippets;
} catch (e) {
  console.warn('appearance.json:', e.message);
}

const themeName = 'Retroma';
let out = '';
// theme.css
try {
  const css = fs.readFileSync(path.join(VAULT, VAULT_CFG, 'themes', themeName, 'theme.css'), 'utf8');
  out += '/* ==== theme: ' + themeName + ' ==== */\n' + css + '\n';
  console.log('theme loaded');
} catch (e) {
  console.warn('theme:', e.message);
}

for (const name of enabled) {
  const clean = String(name).replace(/\.css$/i, '');
  const filePath = path.join(VAULT, VAULT_CFG, 'snippets', clean + '.css');
  try {
    const css = fs.readFileSync(filePath, 'utf8');
    out += '\n/* ==== snippet: ' + clean + ' ==== */\n' + css + '\n';
    console.log('snippet loaded:', clean);
  } catch (e) {
    console.warn('snippet missing:', clean, e.message);
  }
}

fs.writeFileSync(OUT, out, 'utf8');
console.log('written:', OUT, 'bytes:', out.length);
