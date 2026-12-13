/* Moss — app local para organizar os estudos. */
(function () {
  const $ = (sel) => document.querySelector(sel);
  const I = window.Icons;

  const LEFT_TABS = [
    { id: 'explorer', icon: 'folder-closed', label: 'Explorador de arquivos' },
    { id: 'search', icon: 'search', label: 'Procurar' },
    { id: 'bookmarks', icon: 'bookmark', label: 'Marcadores' },
  ];

  const RIGHT_TABS = [
    { id: 'daily', icon: 'file', label: 'Nota diária' },
    { id: 'backlinks', icon: 'links-coming-in', label: 'Links inversos' },
    { id: 'outgoing', icon: 'links-going-out', label: 'Links de saída' },
    { id: 'tags', icon: 'tags', label: 'Etiquetas' },
    { id: 'properties', icon: 'archive', label: 'Todas as propriedades' },
    { id: 'outline', icon: 'list', label: 'Sumário' },
  ];

  const state = {
    tabList: [],
    active: 0,
    fileIndex: new Map(),
    notes: [],
    tree: [],
    collapsed: new Set(),
    dailyRel: '',
    dailyText: '',
    dailyFolder: 'To-do',
    projectName: '',
    calYear: new Date().getFullYear(),
    calMonth: new Date().getMonth(),
    editMode: true,
    saveTimer: null,
    leftView: 'explorer',
    rightView: 'daily',
    history: [],
    histIndex: -1,
    bookmarks: new Set(JSON.parse(localStorage.getItem('bookmarks') || '[]')),
    sortDesc: false,
    tags: loadTags(),
    editingTag: null,
    selected: new Set(),
    selAnchor: null,
  };

  const TAG_COLORS = ['#3f6fa8', '#7d5ba6', '#c9a227', '#8a8478', '#5f8f5a', '#a85f4f', '#4f8f8a', '#9a5f8a'];

  function loadTags() {
    try {
      const list = JSON.parse(localStorage.getItem('mossTags') || '[]');
      return Array.isArray(list) ? list.filter((t) => t && t.name) : [];
    } catch {
      return [];
    }
  }

  function saveTags() {
    try {
      localStorage.setItem('mossTags', JSON.stringify(state.tags));
    } catch {}
  }

  function normalizeTag(name) {
    return String(name || '')
      .trim()
      .toLowerCase()
      .replace(/^#/, '')
      .replace(/\s+/g, '-')
      .replace(/[^\w\-À-ÿ/]/g, '');
  }

  function syncTags() {
    if (window.Sphere && window.Sphere.setTags) window.Sphere.setTags(state.tags);
  }

  function addTag(name, color) {
    const clean = normalizeTag(name);
    if (!clean) return '';
    const existing = state.tags.find((t) => t.name === clean);
    if (existing) {
      if (color) existing.color = color;
    } else {
      state.tags.push({ name: clean, color: color || TAG_COLORS[state.tags.length % TAG_COLORS.length] });
    }
    saveTags();
    syncTags();
    return clean;
  }

  function setTagColor(name, color) {
    const tag = state.tags.find((t) => t.name === name);
    if (!tag) return;
    tag.color = color;
    saveTags();
    syncTags();
  }

  function tagMenu(name, x, y) {
    showMenuAt(x, y, [
      { label: 'Mudar cor', fn: () => openTagModal(name) },
      { label: 'Remover tag', fn: () => removeTag(name) },
    ]);
  }

  function removeTag(name) {
    state.tags = state.tags.filter((t) => t.name !== name);
    saveTags();
    syncTags();
  }

  function openTagModal(name) {
    const tag = name ? state.tags.find((t) => t.name === name) : null;
    state.editingTag = tag ? tag.name : null;
    $('#tag-input').value = tag ? tag.name : '';
    $('#tag-input').disabled = !!tag;
    $('#tag-color').value = tag ? tag.color : TAG_COLORS[state.tags.length % TAG_COLORS.length];
    $('#tag-modal h3').textContent = tag ? 'Editar tag de filtro' : 'Nova tag de filtro';
    $('#tag-create').textContent = tag ? 'Salvar' : 'Criar tag';
    $('#tag-modal .tag-apply').hidden = !!tag;
    $('#tag-modal').hidden = false;
    if (!tag) $('#tag-input').focus();
  }

  function closeTagModal() {
    $('#tag-modal').hidden = true;
    state.editingTag = null;
    $('#tag-input').disabled = false;
  }

  let confirmResolve = null;

  function askConfirm(title, message, okLabel) {
    $('#confirm-title').textContent = title;
    $('#confirm-message').textContent = message;
    $('#confirm-ok').textContent = okLabel || 'Apagar';
    $('#confirm-modal').hidden = false;
    return new Promise((resolve) => {
      confirmResolve = resolve;
    });
  }

  function finishConfirm(value) {
    $('#confirm-modal').hidden = true;
    if (confirmResolve) {
      const resolve = confirmResolve;
      confirmResolve = null;
      resolve(value);
    }
  }

  function addTagToCurrentNote(name) {
    const tab = state.tabList[state.active];
    if (!tab || tab.draft || !tab.path) return false;
    const re = new RegExp('(^|\\s)#' + escape(name) + '($|\\s)', 'i');
    if (re.test(tab.text || '')) return true;
    const body = (tab.text || '').replace(/\s*$/, '');
    tab.text = body + (body ? '\n\n' : '') + '#' + name + '\n';
    save(tab);
    renderActive();
    return true;
  }

  function createTagFromModal() {
    const color = $('#tag-color').value;
    if (state.editingTag) {
      setTagColor(state.editingTag, color);
      closeTagModal();
      return;
    }
    const name = addTag($('#tag-input').value, color);
    if (!name) return;
    if ($('#tag-apply-note').checked) addTagToCurrentNote(name);
    closeTagModal();
  }

  const MD_CTX = {
    resolveLink(name) {
      return state.fileIndex.get(name.toLowerCase()) || null;
    },
    resolveEmbed(name) {
      const clean = name.split('#')[0].trim();
      const path = state.fileIndex.get(clean.toLowerCase());
      if (!path) return null;
      return 'vault://local/' + path.split('/').map(encodeURIComponent).join('/');
    },
    resolveUrl(url) {
      if (/^[a-z]+:/i.test(url)) return url;
      const path = state.fileIndex.get(decodeURIComponent(url).toLowerCase());
      return path ? 'vault://local/' + path.split('/').map(encodeURIComponent).join('/') : url;
    },
  };

  /* ---------------- estilos ---------------- */

  async function loadStyles() {
    const { theme, snippets } = await window.vault.styles();
    let style = document.getElementById('theme-style');
    if (!style) {
      style = document.createElement('style');
      style.id = 'theme-style';
      $('#theme-slot').appendChild(style);
    }
    style.textContent = (theme || '') + '\n' + (snippets || '');
  }

  /* ---------------- dados ---------------- */

  function flatten(nodes, acc = []) {
    for (const n of nodes) {
      if (n.isDir) flatten(n.children || [], acc);
      else acc.push(n);
    }
    return acc;
  }

  function buildIndex() {
    state.fileIndex = new Map();
    for (const f of flatten(state.tree)) {
      state.fileIndex.set(f.name.toLowerCase(), f.path);
      state.fileIndex.set(f.path.toLowerCase(), f.path);
      if (/\.md$/i.test(f.name)) state.fileIndex.set(f.name.replace(/\.md$/i, '').toLowerCase(), f.path);
    }
  }

  async function loadVault() {
    state.tree = await window.vault.tree();
    buildIndex();
    state.notes = await window.vault.notes();
    renderExplorer();
    updateSphere();
    renderSideView();
  }

  /* ---------------- tela inicial ---------------- */

  function hideWelcome() {
    $('#welcome').hidden = true;
    document.body.classList.remove('welcome-open');
  }

  async function showWelcome() {
    $('#welcome').hidden = false;
    document.body.classList.add('welcome-open');
  }

  function showToast(message) {
    let toast = $('#moss-toast');
    if (!toast) {
      toast = document.createElement('div');
      toast.id = 'moss-toast';
      document.body.appendChild(toast);
    }
    toast.textContent = message;
    toast.classList.add('is-visible');
    clearTimeout(showToast.timer);
    showToast.timer = setTimeout(() => toast.classList.remove('is-visible'), 2600);
  }

  async function enterProject(res) {
    if (!res || !res.root) return;
    state.tabList = [];
    state.active = 0;
    state.history = [];
    state.histIndex = -1;
    state.dailyRel = '';
    state.dailyText = '';
    state.notes = [];
    hideWelcome();
    await boot(false);
    if (state.dailyRel) go(state.dailyRel);
  }

  async function openExistingProject(path) {
    const res = path ? await window.vault.openPath(path) : await window.vault.openProject();
    await enterProject(res);
  }

  async function newProject() {
    const res = await window.vault.newProject();
    await enterProject(res);
  }

  /* ---------------- barra de cima ---------------- */

  function iconTab(tab, active, onClick) {
    const el = document.createElement('div');
    el.className = 'workspace-tab-header tappable' + (active ? ' is-active mod-active' : '');
    el.setAttribute('aria-label', tab.label);
    el.innerHTML =
      '<div class="workspace-tab-header-inner">' +
      '<div class="workspace-tab-header-inner-icon">' + I.icon(tab.icon) + '</div>' +
      '</div>';
    el.onclick = onClick;
    return el;
  }

  function renderChrome() {
    $('#new-tab').innerHTML = I.icon('plus');
    $('#tab-list-center').innerHTML = I.icon('chevron-down');
    $('#vault-name').innerHTML =
      '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="svg-icon vault-profile-icon"><path d="M12 3 21 12 12 21 3 12z"></path></svg>' +
      '<span class="vault-profile-name">' + (state.projectName || 'Moss') + '</span>';
    $('#vault-home').innerHTML = I.icon('home');
    $('#vault-help').innerHTML = I.icon('help');
    $('#vault-settings').innerHTML = I.icon('settings');
    $('#win-min').innerHTML = I.WIN.minimize;
    $('#win-max').innerHTML = I.WIN.maximize;
    $('#win-close').innerHTML = I.WIN.close;
    $('#gemini').innerHTML =
      '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z"></path><path d="M18 15l.9 2.1L21 18l-2.1.9L18 21l-.9-2.1L15 18l2.1-.9z"></path></svg><span>Gemini</span>';
    $('#stat-book').innerHTML = I.icon('book-open');
    $('#stat-sync').innerHTML = I.icon('refresh-cw-off');
    $('#stat-sync svg').style.color = 'oklch(0.5 0.1 26.4067)';
    document.querySelectorAll('#new-tab-view [data-icon]').forEach((el) => {
      el.innerHTML = I.icon(el.dataset.icon);
    });

    // abas da esquerda
    const left = $('#left-tab-headers');
    left.innerHTML = '';
    for (const tab of LEFT_TABS) {
      left.appendChild(iconTab(tab, state.leftView === tab.id, () => setLeftView(tab.id)));
    }
    // abas da direita
    const right = $('#right-tab-headers');
    right.innerHTML = '';
    for (const tab of RIGHT_TABS) {
      right.appendChild(iconTab(tab, state.rightView === tab.id, () => setRightView(tab.id)));
    }
    // ações do explorador
    const actions = [
      { icon: 'edit', label: 'Nova nota', fn: newNote },
      { icon: 'folder-plus', label: 'Nova pasta', fn: newFolder },
      { icon: 'sort-asc', label: 'Mudar ordenação', fn: toggleSort },
      { icon: 'gallery-vertical', label: 'Revelar arquivo atual', fn: revealActive },
      { icon: 'chevrons-down-up', label: 'Recolher tudo', fn: collapseAll },
    ];
    const bar = $('#explorer-actions');
    bar.innerHTML = '';
    for (const a of actions) {
      const b = document.createElement('div');
      b.className = 'clickable-icon';
      b.setAttribute('aria-label', a.label);
      b.title = a.label;
      b.innerHTML = I.icon(a.icon);
      b.onclick = a.fn;
      bar.appendChild(b);
    }

    // cabeçalho da nota
    const hb = $('#history-buttons');
    hb.innerHTML = '';
    const back = document.createElement('div');
    back.className = 'clickable-icon';
    back.title = 'Voltar';
    back.innerHTML = I.icon('arrow-left');
    back.onclick = () => goHistory(-1);
    const fwd = document.createElement('div');
    fwd.className = 'clickable-icon';
    fwd.title = 'Avançar';
    fwd.innerHTML = I.icon('arrow-right');
    fwd.onclick = () => goHistory(1);
    hb.append(back, fwd);

    const va = $('#view-actions');
    va.innerHTML = '';
    const mark = document.createElement('div');
    mark.className = 'clickable-icon';
    mark.title = 'Marcador';
    mark.innerHTML = I.icon('bookmark');
    mark.onclick = toggleBookmark;
    const mode = document.createElement('div');
    mode.className = 'clickable-icon';
    mode.id = 'mode-button';
    mode.title = state.editMode ? 'Leitura' : 'Editar';
    mode.innerHTML = I.icon(state.editMode ? 'book-open' : 'edit-3');
    mode.onclick = toggleSource;
    const more = document.createElement('div');
    more.className = 'clickable-icon';
    more.title = 'Mais opções';
    more.innerHTML = I.icon('more-vertical');
    more.onclick = (e) => noteMenu(e);
    va.append(mark, mode, more);
  }

  /* ---------------- janela ---------------- */

  function bindWindow() {
    $('#win-min').onclick = () => window.vault.minimize();
    $('#win-max').onclick = () => window.vault.maximize();
    $('#win-close').onclick = () => window.vault.close();
    window.vault.onWinState((s) => {
      $('#win-max').innerHTML = s.maximized ? I.WIN.restore : I.WIN.maximize;
      $('#win-max').setAttribute('aria-label', s.maximized ? 'Restaurar para baixo' : 'Maximizar');
    });
  }

  /* ---------------- menu pequeno ---------------- */

  function showMenu(anchor, items) {
    const menu = $('#app-menu');
    menu.innerHTML = '';
    for (const it of items) {
      const b = document.createElement('div');
      b.className = 'menu-item';
      b.textContent = it.label;
      b.onclick = () => {
        hideMenu();
        it.fn();
      };
      menu.appendChild(b);
    }
    const r = anchor.getBoundingClientRect();
    menu.hidden = false;
    const w = menu.offsetWidth;
    menu.style.left = Math.min(r.left, window.innerWidth - w - 8) + 'px';
    menu.style.top = r.bottom + 4 + 'px';
  }

  function hideMenu() {
    $('#app-menu').hidden = true;
  }

  function noteMenu(e) {
    showMenu(e.currentTarget, [
      { label: 'Fonte / Leitura', fn: toggleSource },
      { label: 'Nova nota', fn: newNote },
      { label: 'Fechar aba', fn: () => closeTab(state.active) },
    ]);
  }

  /* ---------------- abas ---------------- */

  function renderTabs() {
    const el = $('#tabs');
    el.innerHTML = '';
    state.tabList.forEach((tab, i) => {
      const name = tab.draft ? 'Nova nota' : tab.path.split('/').pop().replace(/\.md$/i, '');
      const div = document.createElement('div');
      div.className = 'workspace-tab-header tappable' + (i === state.active ? ' is-active mod-active' : '') + (tab.pinned ? ' is-pinned' : '');
      div.setAttribute('aria-label', name);
      div.innerHTML =
        '<div class="workspace-tab-header-inner">' +
        '<div class="workspace-tab-header-inner-icon">' + I.icon('file') + '</div>' +
        '<div class="workspace-tab-header-inner-title">' + escapeHtml(name) + '</div>' +
        (tab.pinned
          ? '<div class="workspace-tab-header-inner-pin" aria-label="Fixada">' + I.icon('pin') + '</div>'
          : '<div class="workspace-tab-header-inner-close-button" aria-label="Fechar">' + I.icon('x') + '</div>') +
        '</div>';
      const closeBtn = div.querySelector('.workspace-tab-header-inner-close-button');
      if (closeBtn) {
        closeBtn.onclick = (ev) => {
          ev.stopPropagation();
          closeTab(i);
        };
      }
      div.oncontextmenu = (ev) => {
        ev.preventDefault();
        ev.stopPropagation();
        const items = [];
        if (!tab.pinned) items.push({ label: 'Fechar', fn: () => closeTab(i) });
        items.push({ label: tab.pinned ? 'Desafixar' : 'Fixar', fn: () => togglePin(i) });
        showMenuAt(ev.clientX, ev.clientY, items);
      };
      div.onclick = () => {
        state.active = i;
        renderTabs();
        renderActive();
        markExplorer();
      };
      el.appendChild(div);
    });
  }

  function go(path, fromHistory) {
    if (!path) return;
    const existing = state.tabList.findIndex((t) => t.path === path);
    const active = state.tabList[state.active];
    if (existing >= 0) state.active = existing;
    else if (active && active.draft) {
      active.path = path;
      active.draft = false;
      active.text = '';
      active.loaded = false;
      window.vault.read(path).then((text) => {
        if (!active.loaded) {
          active.text = text;
          active.loaded = true;
          if (state.tabList[state.active] === active) renderActive();
        }
        renderSideView();
      });
    } else {
      state.tabList.push({ path, text: '', loaded: false });
      state.active = state.tabList.length - 1;
      window.vault.read(path).then((text) => {
        const t = state.tabList.find((x) => x.path === path);
        if (t && !t.loaded) {
          t.text = text;
          t.loaded = true;
          if (state.tabList[state.active] === t) renderActive();
        }
        renderSideView();
      });
    }
    if (!fromHistory) {
      state.history = state.history.slice(0, state.histIndex + 1);
      state.history.push(path);
      state.histIndex = state.history.length - 1;
    }
    renderTabs();
    renderActive();
    markExplorer();
    renderSideView();
    updateStatus();
  }

  function closeTab(i) {
    const t = state.tabList[i];
    if (!t || t.pinned) return;
    state.tabList.splice(i, 1);
    if (state.active >= state.tabList.length) state.active = Math.max(0, state.tabList.length - 1);
    renderTabs();
    renderActive();
    markExplorer();
  }

  function togglePin(i) {
    const t = state.tabList[i];
    if (!t) return;
    t.pinned = !t.pinned;
    renderTabs();
  }

  function goHistory(delta) {
    const next = state.histIndex + delta;
    if (next < 0 || next >= state.history.length) return;
    state.histIndex = next;
    go(state.history[next], true);
  }

  function renderActive() {
    const tab = state.tabList[state.active];
    const preview = $('#preview');
    const live = $('#live');
    const source = $('#source');
    const empty = $('#empty');

    const newTab = $('#new-tab-view');
    if (!tab) {
      preview.hidden = true;
      live.hidden = true;
      source.hidden = true;
      empty.hidden = false;
      newTab.hidden = true;
      $('#crumb-parent').innerHTML = '';
      $('#crumb-title').textContent = '';
      updateStatus();
      return;
    }
    if (tab.draft) {
      preview.hidden = true;
      live.hidden = true;
      source.hidden = true;
      empty.hidden = true;
      newTab.hidden = false;
      $('#crumb-parent').innerHTML = '';
      $('#crumb-title').textContent = 'Nova nota';
      renderSideView();
      updateStatus();
      return;
    }
    empty.hidden = true;
    newTab.hidden = true;

    const name = tab.path.split('/').pop().replace(/\.md$/i, '');
    const parent = tab.path.split('/').slice(0, -1).join('/');
    $('#crumb-parent').innerHTML =
      '<span class="view-header-breadcrumb">' + escapeHtml(parent || '/') + '</span>' +
      '<span class="view-header-breadcrumb-separator">/</span>';
    $('#crumb-title').textContent = name;

    if (state.editMode) {
      preview.hidden = true;
      source.hidden = true;
      live.hidden = false;
      Live.render(live, tab.text, MD_CTX);
    } else {
      live.hidden = true;
      source.hidden = true;
      preview.hidden = false;
      preview.innerHTML = MD.render(tab.text, MD_CTX);
      bindPreview(preview, tab);
    }
    updateStatus();
  }

  function bindPreview(root, tab) {
    root.querySelectorAll('a.internal-link').forEach((a) => {
      a.onclick = (e) => {
        e.preventDefault();
        go(a.dataset.href);
      };
    });
    root.querySelectorAll('a.external-link').forEach((a) => {
      a.onclick = (e) => {
        e.preventDefault();
        window.vault.external(a.getAttribute('href'));
      };
    });
    root.querySelectorAll('input.task-list-item-checkbox').forEach((box) => {
      box.onchange = () => {
        const li = box.closest('.task-list-item');
        const line = Number(li.dataset.line);
        const lines = tab.text.split('\n');
        if (!lines[line]) return;
        lines[line] = lines[line].replace(/\[( |x|X)\]/, box.checked ? '[x]' : '[ ]');
        tab.text = lines.join('\n');
        li.classList.toggle('done', box.checked);
        save(tab);
      };
    });
  }

  function save(tab) {
    if (!tab || tab.draft || !tab.path) return;
    clearTimeout(state.saveTimer);
    state.saveTimer = setTimeout(async () => {
      await window.vault.write(tab.path, tab.text);
      if (tab.path === state.dailyRel) state.dailyText = tab.text;
    }, 350);
  }

  function toggleSource() {
    const tab = state.tabList[state.active];
    if (!tab || tab.draft) return;
    if (state.editMode) {
      tab.text = Live.serialize($('#live'));
      save(tab);
      state.editMode = false;
    } else {
      state.editMode = true;
    }
    const btn = $('#mode-button');
    if (btn) {
      btn.innerHTML = I.icon(state.editMode ? 'book-open' : 'edit-3');
      btn.title = state.editMode ? 'Leitura' : 'Editar';
    }
    renderActive();
  }

  function markExplorer() {
    document.querySelectorAll('.nav-file-title').forEach((el) => {
      el.classList.toggle('is-active', isCurrent(el.dataset.path));
    });
  }

  function markSelection() {
    document.querySelectorAll('.nav-file-title, .nav-folder-title').forEach((el) => {
      el.classList.toggle('is-selected', state.selected.has(el.dataset.path));
    });
  }

  function visibleTreeItems() {
    return Array.from(document.querySelectorAll('.nav-folder-title, .nav-file-title'))
      .map((el) => el.dataset.path)
      .filter(Boolean);
  }

  function onSelectClick(e, node) {
    e.preventDefault();
    if (e.shiftKey && state.selAnchor) {
      const list = visibleTreeItems();
      const a = list.indexOf(state.selAnchor);
      const b = list.indexOf(node.path);
      if (a >= 0 && b >= 0) {
        const [from, to] = a < b ? [a, b] : [b, a];
        for (let i = from; i <= to; i++) state.selected.add(list[i]);
      } else {
        state.selected.add(node.path);
      }
    } else {
      if (state.selected.has(node.path)) state.selected.delete(node.path);
      else state.selected.add(node.path);
      state.selAnchor = node.path;
    }
    markSelection();
  }

  function onFileClick(e, node) {
    if (e.shiftKey || e.ctrlKey || e.metaKey) {
      onSelectClick(e, node);
      return;
    }
    state.selected.clear();
    state.selAnchor = node.path;
    markSelection();
    if (/\.md$/i.test(node.name)) go(node.path);
  }

  function isCurrent(path) {
    const tab = state.tabList[state.active];
    return tab && !tab.draft && tab.path === path;
  }

  /* ---------------- explorador ---------------- */

  function sortedNodes(nodes) {
    const copy = nodes.slice();
    if (state.sortDesc) copy.reverse();
    return copy;
  }

  function renderExplorer() {
    const root = $('.nav-files-container');
    root.innerHTML = '';
    const wrap = document.createElement('div');
    wrap.appendChild(renderNodes(sortedNodes(state.tree)));
    root.appendChild(wrap);
  }

  function renderNodes(nodes) {
    const frag = document.createDocumentFragment();
    for (const node of nodes) {
      if (node.isDir) {
        const collapsed = state.collapsed.has(node.path);
        const folder = document.createElement('div');
        folder.className = 'tree-item nav-folder' + (collapsed ? ' is-collapsed' : '');
        folder.dataset.path = node.path;
        const title = document.createElement('div');
        title.className = 'tree-item-self nav-folder-title is-clickable mod-collapsible' + (state.selected.has(node.path) ? ' is-selected' : '');
        title.dataset.path = node.path;
        title.innerHTML =
          '<div class="tree-item-icon collapse-icon' + (collapsed ? ' is-collapsed' : '') + '">' +
          '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="svg-icon lucide-chevron-down"><path d="m6 9 6 6 6-6"></path></svg></div>' +
          '<div class="tree-item-inner nav-folder-title-content">' + escapeHtml(node.name) + '</div>';
        const children = document.createElement('div');
        children.className = 'nav-folder-children';
        children.appendChild(renderNodes(sortedNodes(node.children || [])));
        title.onclick = (e) => {
          if (e.shiftKey || e.ctrlKey || e.metaKey) {
            onSelectClick(e, node);
            return;
          }
          state.selected.clear();
          state.selAnchor = node.path;
          markSelection();
          toggleFolder(folder, title, children, node.path);
        };
        title.oncontextmenu = (e) => onTreeContext(e, node);
        makeDraggable(title, node);
        folder.append(title, children);
        frag.appendChild(folder);
      } else {
        const isMd = /\.md$/i.test(node.name);
        const wrapEl = document.createElement('div');
        wrapEl.className = 'tree-item nav-file';
        wrapEl.dataset.path = node.path;
        const file = document.createElement('div');
        file.className = 'tree-item-self nav-file-title tappable is-clickable' +
          (isCurrent(node.path) ? ' is-active' : '') +
          (state.selected.has(node.path) ? ' is-selected' : '');
        file.dataset.path = node.path;
        file.dataset.ext = isMd ? 'md' : node.name.split('.').pop().toLowerCase();
        file.innerHTML =
          '<div class="tree-item-inner nav-file-title-content">' +
          escapeHtml(isMd ? node.name.replace(/\.md$/i, '') : node.name) + '</div>' +
          (isMd ? '' : '<div class="nav-file-tag">' + escapeHtml(file.dataset.ext) + '</div>');
        file.onclick = (e) => onFileClick(e, node);
        file.oncontextmenu = (e) => onTreeContext(e, node);
        makeDraggable(file, node);
        wrapEl.appendChild(file);
        frag.appendChild(wrapEl);
      }
    }
    return frag;
  }

  /* expand/collapse animando a altura */
  function toggleFolder(folder, title, children, path) {
    const icon = title.querySelector('.collapse-icon');
    const willCollapse = !folder.classList.contains('is-collapsed');
    if (willCollapse) {
      state.collapsed.add(path);
      const h = children.getBoundingClientRect().height;
      children.style.overflowY = 'clip';
      children.style.height = h + 'px';
      children.style.transition = 'height 0.2s cubic-bezier(0.2, 0, 0.2, 1)';
      requestAnimationFrame(() => { children.style.height = '0px'; });
      const done = (ev) => {
        if (ev.propertyName !== 'height') return;
        children.removeEventListener('transitionend', done);
        children.style.cssText = '';
        folder.classList.add('is-collapsed');
        if (icon) icon.classList.add('is-collapsed');
      };
      children.addEventListener('transitionend', done);
    } else {
      state.collapsed.delete(path);
      folder.classList.remove('is-collapsed');
      if (icon) icon.classList.remove('is-collapsed');
      children.style.overflowY = 'clip';
      children.style.height = '0px';
      children.style.transition = 'height 0.2s cubic-bezier(0.2, 0, 0.2, 1)';
      requestAnimationFrame(() => { children.style.height = children.scrollHeight + 'px'; });
      const done = (ev) => {
        if (ev.propertyName !== 'height') return;
        children.removeEventListener('transitionend', done);
        children.style.cssText = '';
      };
      children.addEventListener('transitionend', done);
    }
  }

  /* arrastar arquivos/pastas para outra pasta */
  function makeDraggable(el, node) {
    el.draggable = true;
    el.ondragstart = (e) => {
      e.dataTransfer.setData('text/plain', node.path);
      e.dataTransfer.effectAllowed = 'move';
      el.classList.add('is-being-dragged');
    };
    el.ondragend = () => el.classList.remove('is-being-dragged');
    if (node.isDir) {
      el.ondragover = (e) => {
        e.preventDefault();
        e.dataTransfer.dropEffect = 'move';
        el.classList.add('is-drop-target');
      };
      el.ondragleave = () => el.classList.remove('is-drop-target');
      el.ondrop = async (e) => {
        e.preventDefault();
        e.stopPropagation();
        el.classList.remove('is-drop-target');
        const from = e.dataTransfer.getData('text/plain');
        if (!from || from === node.path || from.startsWith(node.path + '/')) return;
        const newRel = await window.vault.move(from, node.path);
        const tab = state.tabList.find((t) => t.path === from);
        if (tab) tab.path = newRel;
        await loadVault();
        if (tab) go(newRel);
      };
    }
  }

  async function onTreeContext(e, node) {
    e.preventDefault();
    e.stopPropagation();
    if (!state.selected.has(node.path)) {
      state.selected.clear();
      state.selected.add(node.path);
      state.selAnchor = node.path;
      markSelection();
    }
    showTreeMenu(e.clientX, e.clientY, node);
  }

  /* ---------------- menu de contexto ---------------- */

  function showMenuAt(x, y, items) {
    const menu = $('#app-menu');
    menu.innerHTML = '';
    for (const it of items) {
      if (it === '-') {
        const hr = document.createElement('div');
        hr.className = 'menu-separator';
        menu.appendChild(hr);
        continue;
      }
      const b = document.createElement('div');
      b.className = 'menu-item' + (it.disabled ? ' is-disabled' : '');
      b.textContent = it.label;
      if (!it.disabled) {
        b.onclick = () => {
          hideMenu();
          it.fn();
        };
      }
      menu.appendChild(b);
    }
    menu.hidden = false;
    const w = menu.offsetWidth;
    const h = menu.offsetHeight;
    menu.style.left = Math.min(x, window.innerWidth - w - 8) + 'px';
    menu.style.top = Math.min(y, window.innerHeight - h - 8) + 'px';
  }

  function showTreeMenu(x, y, node) {
    const isDir = node.isDir;
    const delLabel = state.selected.size > 1 ? 'Apagar ' + state.selected.size + ' itens' : 'Apagar';
    const items = isDir
      ? [
          { label: 'Nova nota aqui', fn: () => newNoteIn(node.path) },
          { label: 'Nova subpasta', fn: () => newFolderIn(node.path) },
          '-',
          { label: 'Abrir em nova aba', fn: () => {} },
          { label: 'Copiar caminho', fn: () => copyText(node.path) },
          { label: 'Mostrar na pasta', fn: () => window.vault.reveal(node.path) },
          '-',
          { label: 'Renomear', fn: () => renameNode(node) },
          { label: delLabel, fn: () => deleteNode(node) },
        ]
      : [
          { label: 'Abrir em nova aba', fn: () => openInNewTab(node.path) },
          { label: 'Abrir à direita', fn: () => go(node.path) },
          { label: 'Abrir em nova janela', fn: () => {} },
          '-',
          { label: 'Fazer cópia', fn: () => copyNode(node) },
          { label: 'Mover arquivo para…', fn: () => moveTo(node) },
          { label: 'Editar marcador', fn: () => {} },
          '-',
          { label: 'Copiar caminho', fn: () => copyText(node.path) },
          { label: 'Abrir histórico', fn: () => {} },
          { label: 'Mostrar na pasta', fn: () => window.vault.reveal(node.path) },
          '-',
          { label: 'Renomear', fn: () => renameNode(node) },
          { label: delLabel, fn: () => deleteNode(node) },
        ];
    showMenuAt(x, y, items);
  }

  async function copyText(t) {
    try { await navigator.clipboard.writeText(t); } catch {}
  }

  async function deleteNode(node) {
    let paths = state.selected.has(node.path) ? Array.from(state.selected) : [node.path];
    // remove caminhos que já estão dentro de uma pasta selecionada
    paths = paths
      .slice()
      .sort((a, b) => a.length - b.length)
      .filter((p, i, all) => !all.some((q) => q !== p && p.startsWith(q + '/')));
    if (!paths.length) return;
    const message = paths.length === 1
      ? 'Apagar "' + paths[0] + '"? Isso não pode ser desfeito.'
      : 'Apagar ' + paths.length + ' itens? Isso não pode ser desfeito.';
    const ok = await askConfirm('Apagar', message, 'Apagar');
    if (!ok) return;
    for (const p of paths) {
      try {
        await window.vault.remove(p);
      } catch {}
    }
    state.selected.clear();
    state.selAnchor = null;
    for (let i = state.tabList.length - 1; i >= 0; i--) {
      const t = state.tabList[i];
      if (!t.draft && paths.some((p) => t.path === p || t.path.startsWith(p + '/'))) closeTab(i);
    }
    await loadVault();
    markSelection();
  }

  async function renameNode(node) {
    const nn = await askText('Renomear', 'Novo nome', node.name);
    if (!nn) return;
    const dest = await window.vault.rename(node.path, nn);
    const tab = state.tabList.find((t) => t.path === node.path);
    if (tab) tab.path = dest;
    await loadVault();
    if (tab) go(dest);
  }

  async function moveTo(node) {
    const dirs = [];
    const walk = (nodes) => {
      for (const n of nodes) {
        if (n.isDir) { dirs.push(n.path); walk(n.children || []); }
      }
    };
    walk(state.tree);
    const dest = await askSelect('Mover "' + node.name + '" para…', ['(vault raiz)'].concat(dirs));
    if (dest == null) return;
    const toDir = dest.startsWith('(') ? '' : dest;
    const newRel = await window.vault.move(node.path, toDir);
    const tab = state.tabList.find((t) => t.path === node.path);
    if (tab) tab.path = newRel;
    await loadVault();
    if (tab) go(newRel);
  }

  async function copyNode(node) {
    const base = node.path.replace(/\.[^.]+$/, '');
    const ext = (node.path.match(/\.[^.]+$/) || ['.md'])[0];
    const paths = new Set();
    const walk = (nodes) => {
      for (const n of nodes) {
        paths.add(n.path);
        if (n.isDir) walk(n.children || []);
      }
    };
    walk(state.tree);
    let n = 1;
    let dest = base + ' Cópia' + ext;
    while (paths.has(dest)) dest = base + ' Cópia ' + ++n + ext;
    const text = await window.vault.read(node.path);
    await window.vault.create(dest, text);
    await loadVault();
    if (/\.md$/i.test(dest)) go(dest);
  }

  function openInNewTab(path) {
    if (!/\.md$/i.test(path)) return;
    go(path);
  }

  /* ---------------- arrastar para pastas ---------------- */

  function bindDropTargets() {
    const root = $('.nav-files-container');
    root.ondragover = (e) => { e.preventDefault(); e.dataTransfer.dropEffect = 'move'; };
    root.ondrop = async (e) => {
      e.preventDefault();
      const from = e.dataTransfer.getData('text/plain');
      if (!from) return;
      const target = document.elementFromPoint(e.clientX, e.clientY);
      const folderEl = target && target.closest('.nav-folder-title, .nav-file-title');
      let toDir = '';
      if (folderEl) {
        const p = folderEl.dataset.path;
        if (p && p !== from && !from.startsWith(p + '/')) {
          const n = findNode(p);
          toDir = n && n.isDir ? p : p.split('/').slice(0, -1).join('/');
        }
      }
      if (from === toDir || from.startsWith(toDir + '/')) return;
      await window.vault.move(from, toDir);
      await loadVault();
    };
  }

  /* colar imagem: sempre salva em Imagens/ e insere ![[...]] */
  function bindImagePaste() {
    document.addEventListener('paste', async (e) => {
      const items = e.clipboardData && e.clipboardData.items;
      if (!items) return;
      for (const it of items) {
        if (!/^image\//.test(it.type)) continue;
        const file = it.getAsFile();
        if (!file) continue;
        e.preventDefault();
        const dataUrl = await new Promise((res) => {
          const fr = new FileReader();
          fr.onload = () => res(fr.result);
          fr.readAsDataURL(file);
        });
        const stampName = 'Colagem ' + stamp(new Date()).replace(/-/g, '');
        const rel = await window.vault.saveImage(stampName, dataUrl);
        if (!rel) return;
        const wiki = '![[' + rel + ']]';
        const tab = state.tabList[state.active];
        if (tab && state.editMode) {
          Live.insertImage($('#live'), wiki, MD_CTX);
        } else if (tab) {
          tab.text = (tab.text || '') + '\n\n' + wiki + '\n';
          save(tab);
          renderActive();
        }
        await loadVault();
        return;
      }
    });
  }

  function findNode(p) {
    let out = null;
    const walk = (nodes) => {
      for (const n of nodes) {
        if (n.path === p) { out = n; return; }
        if (n.isDir) walk(n.children || []);
      }
    };
    walk(state.tree);
    return out;
  }

  async function newNoteIn(dir) {
    const name = await askText('Nova nota', 'Nome da nota');
    if (!name) return;
    const rel = (dir ? dir + '/' : 'Geral/') + name.replace(/[\\/:*?"<>|]/g, '-') + '.md';
    await window.vault.create(rel, '');
    await loadVault();
    go(rel);
  }

  async function newFolderIn(dir) {
    const name = await askText('Nova pasta', 'Nome da pasta');
    if (!name) return;
    await window.vault.mkdir((dir ? dir + '/' : '') + name.replace(/[\\/:*?"<>|]/g, '-'));
    await loadVault();
  }

  function toggleSort() {
    state.sortDesc = !state.sortDesc;
    renderExplorer();
  }

  function collapseAll() {
    const walk = (nodes) => {
      for (const n of nodes) {
        if (n.isDir) {
          state.collapsed.add(n.path);
          walk(n.children || []);
        }
      }
    };
    walk(state.tree);
    renderExplorer();
  }

  function revealActive() {
    const el = document.querySelector('.nav-file-title.is-active');
    if (el) el.scrollIntoView({ block: 'center' });
  }

  function newNote() {
    state.tabList.push({ draft: true, path: '', text: '', loaded: true });
    state.active = state.tabList.length - 1;
    renderTabs();
    renderActive();
    markExplorer();
  }

  async function createNoteFromDraft(tab) {
    const res = await askNewNote();
    if (!res) return;
    const safe = res.name.replace(/[\\/:*?"<>|]/g, '-').replace(/\.md$/i, '');
    const rel = (res.dir ? res.dir + '/' : '') + safe + '.md';
    await window.vault.create(rel, '');
    const text = await window.vault.read(rel);
    tab.path = rel;
    tab.draft = false;
    tab.text = text;
    tab.loaded = true;
    await loadVault();
    go(rel);
  }

  async function newFolder() {
    const name = await askText('Nova pasta', 'Nome da pasta');
    if (!name) return;
    await window.vault.mkdir(name.replace(/[\\/:*?"<>|]/g, '-'));
    await loadVault();
  }

  /* ---------------- modal de texto ---------------- */

  function askNewNote() {
    return new Promise((resolve) => {
      const dirs = [];
      const walk = (nodes) => {
        for (const n of nodes) {
          if (n.isDir) { dirs.push(n.path); walk(n.children || []); }
        }
      };
      walk(state.tree);
      const folders = ['Geral'].concat(dirs.filter((d) => d !== 'Geral'));
      const opts = folders.map((d, i) => '<option value="' + i + '"' + (d === 'Geral' ? ' selected' : '') + '>' + escapeHtml(d) + '</option>').join('');
      const box = document.createElement('div');
      box.className = 'modal-container';
      box.innerHTML =
        '<div class="modal-bg"></div><div class="modal new-note-modal"><h3>Nova nota</h3>' +
        '<input class="todo-nova-tarefa-input" id="new-note-name" placeholder="Nome da nota" autocomplete="off">' +
        '<label class="new-note-folder-label">Pasta<select class="todo-nova-tarefa-input" id="new-note-folder">' + opts + '</select></label>' +
        '<div class="todo-nova-tarefa-acoes"><button data-a="c">Cancelar</button><button data-a="s">Criar nota</button></div></div>';
      document.body.appendChild(box);
      const input = box.querySelector('#new-note-name');
      const select = box.querySelector('#new-note-folder');
      const done = (v) => { box.remove(); resolve(v); };
      const submit = () => {
        const name = input.value.trim();
        if (!name) { input.focus(); return; }
        done({ name, dir: folders[+select.value] });
      };
      input.focus();
      box.querySelector('.modal-bg').onclick = () => done(null);
      box.querySelector('[data-a="c"]').onclick = () => done(null);
      box.querySelector('[data-a="s"]').onclick = submit;
      input.onkeydown = (e) => {
        if (e.key === 'Enter') submit();
        if (e.key === 'Escape') done(null);
      };
      select.onkeydown = (e) => {
        if (e.key === 'Enter') submit();
        if (e.key === 'Escape') done(null);
      };
    });
  }

  function askText(title, placeholder, initial) {
    return new Promise((resolve) => {
      const box = document.createElement('div');
      box.className = 'modal-container';
      box.innerHTML =
        '<div class="modal-bg"></div><div class="modal"><h3>' + escapeHtml(title) + '</h3>' +
        '<input class="todo-nova-tarefa-input" placeholder="' + escapeHtml(placeholder) + '">' +
        '<div class="todo-nova-tarefa-acoes"><button data-a="c">Cancelar</button><button data-a="s">Criar</button></div></div>';
      document.body.appendChild(box);
      const input = box.querySelector('input');
      input.value = initial || '';
      const done = (v) => {
        box.remove();
        resolve(v);
      };
      input.focus();
      input.select();
      box.querySelector('.modal-bg').onclick = () => done(null);
      box.querySelector('[data-a="c"]').onclick = () => done(null);
      box.querySelector('[data-a="s"]').onclick = () => done(input.value.trim() || null);
      input.onkeydown = (e) => {
        if (e.key === 'Enter') done(input.value.trim() || null);
        if (e.key === 'Escape') done(null);
      };
    });
  }

  function askSelect(title, options) {
    return new Promise((resolve) => {
      const box = document.createElement('div');
      box.className = 'modal-container';
      const opts = options.map((o, i) => '<option value="' + i + '">' + escapeHtml(o) + '</option>').join('');
      box.innerHTML =
        '<div class="modal-bg"></div><div class="modal"><h3>' + escapeHtml(title) + '</h3>' +
        '<select class="todo-nova-tarefa-input">' + opts + '</select>' +
        '<div class="todo-nova-tarefa-acoes"><button data-a="c">Cancelar</button><button data-a="s">Mover</button></div></div>';
      document.body.appendChild(box);
      const sel = box.querySelector('select');
      sel.focus();
      const done = (v) => {
        box.remove();
        resolve(v);
      };
      box.querySelector('.modal-bg').onclick = () => done(null);
      box.querySelector('[data-a="c"]').onclick = () => done(null);
      box.querySelector('[data-a="s"]').onclick = () => done(options[+sel.value]);
      sel.onkeydown = (e) => {
        if (e.key === 'Enter') done(options[+sel.value]);
        if (e.key === 'Escape') done(null);
      };
    });
  }

  /* ---------------- painéis da esquerda ---------------- */

  function setLeftView(id) {
    state.leftView = id;
    const map = { explorer: '.nav-files-container', search: '#search-view', bookmarks: '#bookmarks-view' };
    for (const [key, sel] of Object.entries(map)) $(sel).hidden = key !== id;
    $('#left-leaf').dataset.type = id === 'explorer' ? 'file-explorer' : id === 'search' ? 'search' : 'bookmarks';
    $('#explorer-actions').hidden = id !== 'explorer';
    $('.nav-header').hidden = id !== 'explorer';
    const headers = $('#left-tab-headers').children;
    LEFT_TABS.forEach((t, i) => headers[i].classList.toggle('is-active', t.id === id));
    if (id === 'search') $('#search-input').focus();
    if (id === 'bookmarks') renderBookmarks();
  }

  function renderSearch(q) {
    const out = $('#search-results');
    const query = (q || '').trim().toLowerCase();
    if (!query) {
      out.innerHTML = '<div class="side-empty">Digite para procurar no conteúdo das notas.</div>';
      return;
    }
    const hits = [];
    for (const n of state.notes) {
      const i = n.text.toLowerCase().indexOf(query);
      if (i < 0 && !n.name.toLowerCase().includes(query)) continue;
      let snippet = '';
      if (i >= 0) {
        const start = Math.max(0, i - 40);
        snippet = n.text.slice(start, i + 70).replace(/\s+/g, ' ');
      }
      hits.push({ path: n.path, name: n.name, snippet });
    }
    if (!hits.length) {
      out.innerHTML = '<div class="side-empty">Nada encontrado.</div>';
      return;
    }
    out.innerHTML = '';
    for (const h of hits.slice(0, 40)) {
      const el = document.createElement('div');
      el.className = 'search-result';
      el.innerHTML =
        '<div class="search-result-title">' + escapeHtml(h.name) + '</div>' +
        '<div class="search-result-snippet">' + escapeHtml(h.snippet || h.path) + '</div>';
      el.onclick = () => go(h.path);
      out.appendChild(el);
    }
  }

  function renderBookmarks() {
    const out = $('#bookmarks-list');
    if (!state.bookmarks.size) {
      out.innerHTML = '<div class="side-empty">Sem marcadores. Use o ícone de marcador no topo da nota.</div>';
      return;
    }
    out.innerHTML = '';
    for (const path of state.bookmarks) {
      const el = document.createElement('div');
      el.className = 'bookmark-item';
      el.innerHTML = '<div class="bookmark-title">' + escapeHtml(path.split('/').pop().replace(/\.md$/i, '')) + '</div>';
      el.onclick = () => go(path);
      out.appendChild(el);
    }
  }

  function toggleBookmark() {
    const tab = state.tabList[state.active];
    if (!tab) return;
    if (state.bookmarks.has(tab.path)) state.bookmarks.delete(tab.path);
    else state.bookmarks.add(tab.path);
    localStorage.setItem('bookmarks', JSON.stringify([...state.bookmarks]));
    renderBookmarks();
  }

  /* ---------------- painel diário ---------------- */

  async function loadDaily() {
    const { rel, text } = await window.vault.daily();
    state.dailyRel = rel;
    state.dailyFolder = rel.split('/')[0] || 'To-do';
    state.dailyText = text;
    renderDaily();
    renderCalendar();
  }

  async function openDailyFor(date) {
    const rel = state.dailyFolder + '/' + date + '.md';
    const exists = state.notes.some((n) => n.path === rel);
    if (!exists) {
      await window.vault.create(rel, '## Tarefas\n\n## Notas\n');
      state.notes = await window.vault.notes();
    }
    state.dailyRel = rel;
    state.dailyText = await window.vault.read(rel);
    setRightView('daily');
    renderCalendar();
  }

  function relativeDayLabel(s) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const d = new Date(s + 'T00:00:00');
    const diff = Math.round((d - today) / 86400000);
    if (diff === 0) return 'TODAY';
    if (diff === 1) return 'TOMORROW';
    if (diff === -1) return 'YESTERDAY';
    return s;
  }

  function renderDaily() {
    const el = $('#daily-preview');
    const date = state.dailyRel.split('/').pop().replace(/\.md$/i, '');
    el.innerHTML = '<div class="inline-title">' + escapeHtml(date) + '</div>' + MD.render(state.dailyText, MD_CTX);
    el.querySelectorAll('input.task-list-item-checkbox').forEach((box) => {
      box.onchange = async () => {
        const li = box.closest('.task-list-item');
        const line = Number(li.dataset.line);
        const lines = state.dailyText.split('\n');
        if (!lines[line]) return;
        lines[line] = lines[line].replace(/\[( |x|X)\]/, box.checked ? '[x]' : '[ ]');
        state.dailyText = lines.join('\n');
        await window.vault.write(state.dailyRel, state.dailyText);
        li.classList.toggle('done', box.checked);
      };
    });
    el.querySelectorAll('a.internal-link').forEach((a) => {
      a.onclick = (e) => {
        e.preventDefault();
        go(a.dataset.href);
      };
    });
    $('#right-title').textContent = date;
    const btn = $('#open-daily');
    if (btn) btn.textContent = relativeDayLabel(date);
  }

  function addTaskLine(text) {
    const lines = state.dailyText.split('\n');
    const idx = lines.findIndex((l) => /^##\s+tarefas/i.test(l.trim()));
    if (idx === -1) lines.push('', '## Tarefas', '', '- [ ] ' + text);
    else {
      let insert = idx + 1;
      while (insert < lines.length && lines[insert].trim() === '') insert++;
      lines.splice(insert, 0, '- [ ] ' + text);
    }
    return lines.join('\n');
  }

  async function addTask(text) {
    state.dailyText = addTaskLine(text.trim());
    await window.vault.write(state.dailyRel, state.dailyText);
    renderDaily();
    const tab = state.tabList.find((t) => t.path === state.dailyRel);
    if (tab) tab.text = state.dailyText;
  }

  /* ---------------- painéis da direita ---------------- */

  function setRightView(id) {
    state.rightView = id;
    const headers = $('#right-tab-headers').children;
    RIGHT_TABS.forEach((t, i) => headers[i].classList.toggle('is-active', t.id === id));
    const isDaily = id === 'daily';
    $('#right-leaf').dataset.type = isDaily ? 'markdown' : id;
    $('#right-header').style.display = isDaily ? 'none' : '';
    $('#daily-preview').hidden = !isDaily;
    $('#side-view').hidden = isDaily;
    $('#add-task').hidden = !isDaily;
    $('#open-daily').hidden = !isDaily;
    if (!isDaily) $('#right-title').textContent = RIGHT_TABS.find((t) => t.id === id).label;
    else renderDaily();
    renderSideView();
  }

  function renderSideView() {
    if (state.rightView === 'daily') return;
    const out = $('#side-view');
    const tab = state.tabList[state.active];
    const text = tab ? (tab.text || '') : '';
    const name = tab && !tab.draft ? tab.path.split('/').pop().replace(/\.md$/i, '') : '';
    const id = state.rightView;

    if (!tab || tab.draft) {
      out.innerHTML = '<div class="side-empty">Abra uma nota.</div>';
      return;
    }

    const list = (items) => {
      if (!items.length) return '<div class="side-empty">Nada aqui.</div>';
      return '<div class="side-list">' + items.join('') + '</div>';
    };

    const item = (title, sub, path) =>
      '<div class="side-item" data-path="' + escapeHtml(path || '') + '">' +
      '<div class="side-item-title">' + escapeHtml(title) + '</div>' +
      (sub ? '<div class="side-item-sub">' + escapeHtml(sub) + '</div>' : '') + '</div>';

    if (id === 'backlinks') {
      const items = [];
      for (const n of state.notes) {
        if (n.path === tab.path) continue;
        if (new RegExp('\\[\\[\\s*' + escape(name) + '\\s*(\\||\\]\\])', 'i').test(n.text)) {
          items.push(item(n.name, n.path, n.path));
        }
      }
      out.innerHTML = list(items);
    } else if (id === 'outgoing') {
      const items = [];
      for (const m of text.matchAll(/(?<!!)\[\[([^\]|#]+)/g)) {
        const target = m[1].trim();
        const path = state.fileIndex.get(target.toLowerCase());
        items.push(item(target, path ? path : 'não existe', path || ''));
      }
      out.innerHTML = list(items);
    } else if (id === 'tags') {
      const tags = collectTags(text);
      out.innerHTML = list(tags.map((t) => item('#' + t, '', '')));
    } else if (id === 'properties') {
      const fm = text.match(/^---\n([\s\S]*?)\n---/);
      if (!fm) out.innerHTML = '<div class="side-empty">Esta nota não tem propriedades.</div>';
      else {
        const rows = fm[1].split('\n').filter(Boolean);
        out.innerHTML = list(rows.map((r) => item(r.split(':')[0], r.slice(r.indexOf(':') + 1).trim(), '')));
      }
    } else if (id === 'outline') {
      const items = [];
      text.split('\n').forEach((line) => {
        const m = line.match(/^(#{1,6})\s+(.*)$/);
        if (m) items.push(item(m[2], '', '#h-' + m[2]));
      });
      out.innerHTML = list(items);
    }

    out.querySelectorAll('.side-item').forEach((el) => {
      const path = el.dataset.path;
      if (path && state.fileIndex.get(path.toLowerCase())) {
        el.onclick = () => go(state.fileIndex.get(path.toLowerCase()));
      }
    });
  }

  function escape(name) {
    return name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }

  /* ---------------- calendário ---------------- */

  const MONTHS = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
  const WEEK = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'];
  const ARROW_SVG = '<svg focusable="false" role="img" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 512"><path fill="currentColor" d="M34.52 239.03L228.87 44.69c9.37-9.37 24.57-9.37 33.94 0l22.67 22.67c9.36 9.36 9.37 24.52.04 33.9L131.49 256l154.02 154.75c9.34 9.38 9.32 24.54-.04 33.9l-22.67 22.67c-9.37 9.37-24.57 9.37-33.94 0L34.52 272.97c-9.37-9.37-9.37-24.57 0-33.94z"></path></svg>';

  function dailyNotesSet() {
    const set = new Set();
    for (const n of state.notes) {
      if (!n.path.startsWith(state.dailyFolder + '/')) continue;
      const m = n.path.match(/(\d{4}-\d{2}-\d{2})\.md$/);
      if (m) set.add(m[1]);
    }
    return set;
  }

  function renderCalendar() {
    const host = $('#calendar');
    const withNote = dailyNotesSet();
    const first = new Date(state.calYear, state.calMonth, 1);
    const startOffset = first.getDay();
    const start = new Date(state.calYear, state.calMonth, 1 - startOffset);
    const today = stamp(new Date());

    let html = '<div class="nav"><div class="nav-title"><span class="month">' + MONTHS[state.calMonth].slice(0, 3) + '</span> <span class="year">' + state.calYear + '</span></div>';
    html += '<div class="right-nav"><div class="arrow" data-nav="-1" aria-label="Mês anterior">' + ARROW_SVG + '</div>';
    html += '<div class="reset-button" data-reset aria-label="Hoje"><svg class="dot" viewBox="0 0 6 6" xmlns="http://www.w3.org/2000/svg"><circle stroke="none" fill="currentColor" cx="3" cy="3" r="2"></circle></svg></div>';
    html += '<div class="arrow right" data-nav="1" aria-label="Próximo mês">' + ARROW_SVG + '</div></div></div>';
    html += '<table class="calendar"><colgroup>' + WEEK.map((_, i) => '<col' + (i === 0 || i === 6 ? ' class="weekend"' : '') + '>').join('') + '</colgroup>';
    html += '<thead><tr>' + WEEK.map((d) => '<th>' + d + '</th>').join('') + '</tr></thead><tbody>';

    for (let week = 0; week < 6; week++) {
      html += '<tr>';
      for (let day = 0; day < 7; day++) {
        const d = new Date(start.getFullYear(), start.getMonth(), start.getDate() + week * 7 + day);
        const key = stamp(d);
        const other = d.getMonth() !== state.calMonth ? ' adjacent-month' : '';
        const isToday = key === today ? ' today' : '';
        let dots = '';
        if (withNote.has(key)) {
          dots = '<div class="dot-container">' +
            '<svg class="dot" viewBox="0 0 6 6" xmlns="http://www.w3.org/2000/svg" style="color: rgb(235, 203, 139)"><circle stroke="currentColor" fill="none" cx="3" cy="3" r="2"></circle></svg>' +
            '<svg class="dot" viewBox="0 0 6 6" xmlns="http://www.w3.org/2000/svg" style="color: rgb(208, 135, 112)"><circle stroke="currentColor" fill="none" cx="3" cy="3" r="2"></circle></svg>' +
            '</div>';
        }
        html += '<td><div class="day' + other + isToday + '" data-date="' + key + '">' + d.getDate() + dots + '</div></td>';
      }
      html += '</tr>';
    }
    html += '</tbody></table>';
    host.innerHTML = html;

    host.querySelectorAll('[data-nav]').forEach((b) => {
      b.onclick = () => {
        state.calMonth += Number(b.dataset.nav);
        if (state.calMonth < 0) { state.calMonth = 11; state.calYear--; }
        if (state.calMonth > 11) { state.calMonth = 0; state.calYear++; }
        renderCalendar();
      };
    });
    const reset = host.querySelector('[data-reset]');
    if (reset) reset.onclick = () => {
      const now = new Date();
      state.calYear = now.getFullYear();
      state.calMonth = now.getMonth();
      renderCalendar();
    };
    host.querySelectorAll('.day').forEach((d) => {
      d.onclick = async () => {
        await openDailyFor(d.dataset.date);
      };
    });
  }

  /* ---------------- esfera ---------------- */

  function noteType(note) {
    const path = note.path.toLowerCase();
    if (path.startsWith('to-do/') || path.includes('aula')) return 'muted';
    const tags = collectTags(note.text);
    if (tags.some((t) => /^(sistema|script|sistemas|scripts)/.test(t))) return 'execution';
    if (tags.some((t) => /^(asset|assets|blender)/.test(t))) return 'asset';
    if (tags.some((t) => /^(gdd|mecanica|mecânica|mecanicas)/.test(t))) return 'design';
    return 'note';
  }

  function collectTags(text) {
    const tags = [];
    const fm = text.match(/^---\n([\s\S]*?)\n---/);
    if (fm) {
      const line = fm[1].match(/tags:\s*(.+)/i);
      if (line) {
        tags.push(...line[1].replace(/[\[\]'"]/g, '').split(/[,\s]+/).filter(Boolean).map((t) => t.toLowerCase()));
      }
    }
    for (const m of text.match(/(^|\s)#([A-Za-zÀ-ÿ0-9_/-]+)/g) || []) tags.push(m.trim().replace(/^#/, '').toLowerCase());
    return tags;
  }

  function updateSphere() {
    const nodes = state.notes.map((n) => ({
      path: n.path,
      name: n.path.split('/').pop().replace(/\.md$/i, ''),
      type: noteType(n),
      tags: collectTags(n.text),
    }));
    const edges = [];
    const byName = new Map(state.notes.map((n) => [n.path.split('/').pop().replace(/\.md$/i, '').toLowerCase(), n.path]));
    for (const n of state.notes) {
      for (const raw of n.text.match(/(^|[^!])\[\[([^\]|#]+)/g) || []) {
        const target = raw.replace(/^[^\[]*\[\[/, '').trim().toLowerCase();
        const dest = byName.get(target);
        if (dest && dest !== n.path) edges.push([n.path, dest]);
      }
    }
    window.Sphere.setData(nodes, edges);
  }

  /* ---------------- status ---------------- */

  function updateStatus() {
    const tab = state.tabList[state.active];
    const text = tab ? (tab.text || '') : '';
    const name = tab && !tab.draft ? tab.path.split('/').pop().replace(/\.md$/i, '') : '';
    let back = 0;
    if (name) {
      for (const n of state.notes) {
        if (n.path === tab.path) continue;
        if (new RegExp('\\[\\[\\s*' + escape(name) + '\\s*(\\||\\]\\])', 'i').test(n.text)) back++;
      }
    }
    const words = (text.match(/[^\s]+/g) || []).length;
    $('#stat-links').innerHTML = escapeHtml(back + ' links inversos');
    $('#stat-words').innerHTML = words + ' palavras';
    $('#stat-chars').innerHTML = text.length + ' caracteres';
  }

  /* ---------------- utilidades ---------------- */

  function stamp(d) {
    const p = (n) => String(n).padStart(2, '0');
    return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate());
  }

  function escapeHtml(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  function openTaskModal() {
    $('#task-modal').hidden = false;
    const input = $('#task-input');
    input.value = '';
    input.focus();
  }

  function closeTaskModal() {
    $('#task-modal').hidden = true;
  }

  /* ---------------- abrir nota existente ---------------- */

  function openNotePicker() {
    $('#open-note-modal').hidden = false;
    const input = $('#open-note-input');
    input.value = '';
    renderOpenNoteResults('');
    input.focus();
  }

  function closeNotePicker() {
    $('#open-note-modal').hidden = true;
  }

  function renderOpenNoteResults(query) {
    const q = query.trim().toLowerCase();
    const notes = state.notes
      .filter((n) => !q || n.name.toLowerCase().includes(q) || n.path.toLowerCase().includes(q))
      .slice(0, 80);
    const host = $('#open-note-results');
    host.innerHTML = '';
    if (!notes.length) {
      host.innerHTML = '<div class="side-empty">Nada encontrado.</div>';
      return;
    }
    for (const n of notes) {
      const dir = n.path.split('/').slice(0, -1).join('/');
      const row = document.createElement('div');
      row.className = 'link-result';
      row.innerHTML = '<span class="link-result-name">' + escapeHtml(n.name) + '</span>' +
        (dir ? '<span class="link-result-path">' + escapeHtml(dir) + '</span>' : '');
      row.onclick = () => { closeNotePicker(); go(n.path); };
      host.appendChild(row);
    }
  }

  /* ---------------- links ---------------- */

  let linkState = null;
  let menuRange = null;

  function openLinkModal(mode, range, text) {
    linkState = { mode, range: range.cloneRange(), text };
    $('#link-title').textContent = mode === 'internal' ? 'Adicionar link' : 'Adicionar link externo';
    const input = $('#link-input');
    input.value = '';
    input.placeholder = mode === 'internal' ? 'Procurar nota...' : 'https://...';
    $('#link-results').innerHTML = '';
    $('#link-results').hidden = mode !== 'internal';
    $('#link-ok').hidden = mode !== 'external';
    $('#link-modal').hidden = false;
    if (mode === 'internal') renderLinkResults('');
    input.focus();
  }

  function closeLinkModal() {
    $('#link-modal').hidden = true;
    linkState = null;
  }

  function renderLinkResults(query) {
    const q = query.trim().toLowerCase();
    const notes = state.notes.filter((n) => !q || n.path.toLowerCase().includes(q)).slice(0, 80);
    const host = $('#link-results');
    host.innerHTML = '';
    for (const n of notes) {
      const name = n.path.split('/').pop().replace(/\.md$/i, '');
      const dir = n.path.split('/').slice(0, -1).join('/');
      const row = document.createElement('div');
      row.className = 'link-result';
      row.innerHTML = '<span class="link-result-name">' + escapeHtml(name) + '</span>' +
        (dir ? '<span class="link-result-path">' + escapeHtml(dir) + '</span>' : '');
      row.onclick = () => applyInternalLink(n.path);
      host.appendChild(row);
    }
  }

  function insertLinkNode(node) {
    if (!linkState) return;
    const sel = window.getSelection();
    sel.removeAllRanges();
    sel.addRange(linkState.range);
    const range = sel.getRangeAt(0);
    const frag = range.extractContents();
    frag.querySelectorAll('a').forEach((old) => {
      old.parentNode.replaceChild(document.createTextNode(old.textContent), old);
    });
    if (frag.textContent.trim()) node.appendChild(frag);
    range.insertNode(node);
    const after = document.createRange();
    after.setStartAfter(node);
    after.collapse(true);
    sel.removeAllRanges();
    sel.addRange(after);
    closeLinkModal();
    $('#live').dispatchEvent(new Event('input', { bubbles: true }));
  }

  function applyInternalLink(path) {
    const target = path.split('/').pop().replace(/\.md$/i, '');
    const a = document.createElement('a');
    a.className = 'internal-link';
    a.dataset.href = path;
    a.dataset.target = target;
    if (!linkState.text.trim()) a.textContent = target;
    insertLinkNode(a);
  }

  function applyExternalLink() {
    let url = $('#link-input').value.trim();
    if (!url) return;
    if (!/^[a-z][a-z0-9+.-]*:/i.test(url)) url = 'https://' + url;
    const a = document.createElement('a');
    a.className = 'external-link';
    a.href = url;
    a.target = '_blank';
    a.rel = 'noreferrer';
    if (!linkState.text.trim()) a.textContent = url;
    insertLinkNode(a);
  }

  function onLiveContextMenu(e) {
    const root = $('#live');
    const sel = window.getSelection();
    if (!sel || !sel.rangeCount) return;
    const range = sel.getRangeAt(0);
    if (range.collapsed) return;
    if (!root.contains(range.commonAncestorContainer)) return;
    e.preventDefault();
    e.stopPropagation();
    const saved = range.cloneRange();
    menuRange = saved;
    const text = sel.toString();
    showMenuAt(e.clientX, e.clientY, [
      { label: 'Adicionar link', fn: () => openLinkModal('internal', saved, text) },
      { label: 'Adicionar link externo', fn: () => openLinkModal('external', saved, text) },
      '-',
      { label: 'Cortar', fn: () => withMenuRange(() => document.execCommand('cut')) },
      { label: 'Copiar', fn: () => withMenuRange(() => document.execCommand('copy')) },
      { label: 'Colar', fn: () => pasteAtMenuRange() },
      { label: 'Selecionar tudo', fn: () => selectMenuBlock() },
    ]);
  }

  function withMenuRange(fn) {
    if (!menuRange) return;
    const sel = window.getSelection();
    sel.removeAllRanges();
    sel.addRange(menuRange);
    fn();
    $('#live').dispatchEvent(new Event('input', { bubbles: true }));
  }

  async function pasteAtMenuRange() {
    if (!menuRange) return;
    try {
      const text = await navigator.clipboard.readText();
      const sel = window.getSelection();
      sel.removeAllRanges();
      sel.addRange(menuRange);
      document.execCommand('insertText', false, text);
      $('#live').dispatchEvent(new Event('input', { bubbles: true }));
    } catch {}
  }

  function selectMenuBlock() {
    if (!menuRange) return;
    const node = menuRange.startContainer;
    const elem = node.nodeType === 1 ? node : node.parentElement;
    const block = elem && (elem.closest('[contenteditable="true"]') || elem.closest('.live-block'));
    if (!block) return;
    const r = document.createRange();
    r.selectNodeContents(block);
    const sel = window.getSelection();
    sel.removeAllRanges();
    sel.addRange(r);
  }

  /* ---------------- eventos ---------------- */

  function bind() {
    bindWindow();
    bindDropTargets();
    bindImagePaste();
    Live.attach($('#live'), () => {
      const tab = state.tabList[state.active];
      if (!tab) return;
      tab.text = Live.serialize($('#live'));
      save(tab);
      updateStatus();
    }, (a) => {
      if (a.classList.contains('internal-link')) go(a.dataset.href);
      else if (a.classList.contains('external-link')) window.vault.external(a.getAttribute('href'));
    });
    $('#live').addEventListener('contextmenu', onLiveContextMenu);
    $('#gemini').onclick = () => window.vault.external('https://gemini.google.com/app');
    $('#open-daily').onclick = () => go(state.dailyRel);
    $('#add-task').onclick = openTaskModal;
    $('#task-cancel').onclick = closeTaskModal;
    $('#task-save').onclick = async () => {
      const value = $('#task-input').value.trim();
      if (!value) return;
      await addTask(value);
      closeTaskModal();
    };
    $('#task-input').onkeydown = (e) => {
      if (e.key === 'Enter') $('#task-save').click();
      if (e.key === 'Escape') closeTaskModal();
    };
    $('#task-modal').querySelector('.modal-bg').onclick = closeTaskModal;

    $('#link-cancel').onclick = closeLinkModal;
    $('#link-ok').onclick = applyExternalLink;
    $('#link-input').oninput = () => {
      if (linkState && linkState.mode === 'internal') renderLinkResults($('#link-input').value);
    };
    $('#link-input').onkeydown = (e) => {
      if (e.key === 'Escape') closeLinkModal();
      if (e.key === 'Enter' && linkState) {
        if (linkState.mode === 'external') applyExternalLink();
        else {
          const first = document.querySelector('#link-results .link-result');
          if (first) first.click();
        }
      }
    };
    $('#link-modal').querySelector('.modal-bg').onclick = closeLinkModal;

    $('#draft-new-note').onclick = () => createNoteFromDraft(state.tabList[state.active]);
    $('#draft-open-existing').onclick = openNotePicker;
    $('#open-note-cancel').onclick = closeNotePicker;
    $('#open-note-input').oninput = () => renderOpenNoteResults($('#open-note-input').value);
    $('#open-note-input').onkeydown = (e) => {
      if (e.key === 'Escape') closeNotePicker();
      if (e.key === 'Enter') {
        const first = document.querySelector('#open-note-results .link-result');
        if (first) first.click();
      }
    };
    $('#open-note-modal').querySelector('.modal-bg').onclick = closeNotePicker;

    $('#holo-tag-add').onclick = () => openTagModal();
    $('#tag-cancel').onclick = closeTagModal;
    $('#tag-create').onclick = createTagFromModal;
    $('#tag-input').onkeydown = (e) => {
      if (e.key === 'Escape') closeTagModal();
      if (e.key === 'Enter') createTagFromModal();
    };
    $('#tag-modal').querySelector('.modal-bg').onclick = closeTagModal;
    $('#confirm-cancel').onclick = () => finishConfirm(false);
    $('#confirm-ok').onclick = () => finishConfirm(true);
    $('#confirm-modal').querySelector('.modal-bg').onclick = () => finishConfirm(false);

    // comando /tag "nome" dentro da nota: vira #nome e cria o filtro
    $('#live').addEventListener('keydown', (e) => {
      if (e.key !== 'Enter' || e.shiftKey) return;
      const el = e.target.closest('[contenteditable="true"]');
      if (!el || !$('#live').contains(el)) return;
      const m = el.textContent.trim().match(/^\/tag\s+"?([^"\n]+?)"?$/i);
      if (!m) return;
      e.preventDefault();
      e.stopPropagation();
      const name = addTag(m[1]);
      if (!name) return;
      el.textContent = '#' + name;
      $('#live').dispatchEvent(new Event('input', { bubbles: true }));
    }, true);

    $('#welcome-new').onclick = newProject;
    $('#welcome-open').onclick = () => openExistingProject('');
    $('#welcome-sync').onclick = () => showToast('O Moss Sync ainda não está disponível.');
    $('#welcome-lang').onchange = () => showToast('O app está só em português por enquanto.');
    $('#vault-home').onclick = () => showWelcome();
    $('#vault-help').onclick = (e) => {
      showMenu(e.currentTarget, [
        { label: 'Abrir tela inicial', fn: () => showWelcome() },
        { label: 'Sobre o Moss', fn: () => showMenu(e.currentTarget, [{ label: 'Moss — organize seus estudos', fn: () => {} }]) },
      ]);
    };
    $('#vault-settings').onclick = (e) => {
      showMenu(e.currentTarget, [
        { label: 'Projetos...', fn: () => showWelcome() },
        { label: 'Recarregar', fn: () => location.reload() },
      ]);
    };
    $('#new-tab').onclick = newNote;
    $('#tab-list-center').onclick = (e) => {
      showMenu(e.currentTarget, state.tabList.map((t, i) => ({
        label: t.draft ? 'Nova nota' : t.path.split('/').pop().replace(/\.md$/i, ''),
        fn: () => { state.active = i; renderTabs(); renderActive(); },
      })).concat([{ label: 'Fechar outras abas', fn: () => {
        const cur = state.tabList[state.active];
        const keep = state.tabList.filter((t) => t.pinned || t === cur);
        state.active = Math.max(0, keep.indexOf(cur));
        state.tabList = keep;
        renderTabs();
        renderActive();
      } }]));
    };

    $('#search-input').oninput = (e) => renderSearch(e.target.value);
    $('#vault-name').onclick = () => showWelcome();

    $('#source').oninput = () => {
      const tab = state.tabList[state.active];
      if (!tab) return;
      tab.text = $('#source').value;
      save(tab);
    };

    document.addEventListener('click', (e) => {
      if (!$('#app-menu').hidden && !$('#app-menu').contains(e.target)) hideMenu();
    });

    document.addEventListener('keydown', (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'e') {
        e.preventDefault();
        toggleSource();
      }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'n') {
        e.preventDefault();
        newNote();
      }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'o') {
        e.preventDefault();
        openNotePicker();
      }
      if (e.key === 'Escape') {
        hideMenu();
        if (!$('#link-modal').hidden) closeLinkModal();
        if (!$('#open-note-modal').hidden) closeNotePicker();
        if (!$('#tag-modal').hidden) closeTagModal();
        if (!$('#confirm-modal').hidden) finishConfirm(false);
      }
    });

    window.vault.onChange(async () => {
      await loadVault();
      const tab = state.tabList[state.active];
      if (tab && !tab.draft && !state.editMode) {
        const fresh = await window.vault.read(tab.path);
        if (fresh !== tab.text) {
          tab.text = fresh;
          renderActive();
        }
      }
      state.dailyText = await window.vault.read(state.dailyRel);
      renderDaily();
    });
  }

  /* ---------------- boot ---------------- */

  async function boot(stylesOnly) {
    renderChrome();
    const info = await window.vault.info();
    if (!info.root) {
      await showWelcome();
      return;
    }
    hideWelcome();
    const vaultName = String(info.root || '').split(/[\\/]/).filter(Boolean).pop() || 'Projeto';
    state.projectName = vaultName;
    const nameEl = $('#vault-name .vault-profile-name');
    if (nameEl) nameEl.textContent = vaultName;
    await loadVault();
    setupSphere();
    await loadDaily();
    setLeftView('explorer');
    setRightView('daily');
  }

  function setupSphere() {
    const vc = document.querySelector('.sphere-tabs .view-content');
    if (!vc.dataset.ready) {
      const wrap = document.createElement('div');
      wrap.className = 'holo-canvas-wrap';
      const canvas = $('#sphere');
      wrap.appendChild(canvas);
      vc.appendChild(wrap);
      vc.dataset.ready = '1';
    }
    window.Sphere.mount($('#sphere'), {
      chips: document.querySelector('.holo-types'),
      onOpen: (path) => go(path),
      onTagMenu: (name, x, y) => tagMenu(name, x, y),
      onTagDelete: (name) => removeTag(name),
    });
    syncTags();
    updateSphere();
  }

  document.addEventListener('DOMContentLoaded', async () => {
    bind();
    await boot(false);
    if (state.dailyRel) go(state.dailyRel);
  });
})();
