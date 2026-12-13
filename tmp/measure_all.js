(() => {
  const out = [];
  const R = (label, el) => {
    if (!el) { out.push(label + ' :: MISSING'); return; }
    const r = el.getBoundingClientRect();
    const cs = getComputedStyle(el);
    const svg = el.tagName === 'SVG' ? el : el.querySelector('svg');
    const sr = svg ? svg.getBoundingClientRect() : null;
    const rel = sr ? [Math.round((sr.x - r.x) * 10) / 10, Math.round((sr.y - r.y) * 10) / 10, Math.round(sr.width * 10) / 10, Math.round(sr.height * 10) / 10].join(',') : '-';
    out.push(
      label + ' :: ' + [Math.round(r.x), Math.round(r.y), Math.round(r.width), Math.round(r.height)].join(',') +
      ' | svgRel ' + rel +
      ' | pad=' + cs.padding + ' mar=' + cs.margin + ' bd=' + cs.borderTopWidth + '/' + cs.borderBottomWidth +
      ' rad=' + cs.borderRadius + ' ai=' + cs.alignItems + ' jc=' + cs.justifyContent +
      ' fs=' + cs.fontSize + ' disp=' + cs.display + ' gap=' + cs.gap +
      ' bg=' + cs.backgroundColor + ' bs=' + (cs.boxShadow === 'none' ? 'none' : cs.boxShadow.slice(0, 90))
    );
  };
  const q = (s) => document.querySelector(s);
  const qa = (s) => [...document.querySelectorAll(s)];

  // ---- barra de cima: contêineres de aba
  qa('.workspace-tab-header-container').forEach((c, i) => R('thC' + i, c));
  qa('.workspace-tab-header-container-inner').forEach((c, i) => R('thCi' + i, c));
  qa('.workspace-tab-header-container .workspace-tab-header').slice(0, 8).forEach((c, i) => R('thTab' + i, c));
  qa('.workspace-tab-header-container .workspace-tab-header-inner').slice(0, 4).forEach((c, i) => R('thTabInner' + i, c));
  qa('.workspace-tab-header-inner-icon').slice(0, 4).forEach((c, i) => R('thTabIcon' + i, c));
  qa('.workspace-tab-header-inner-icon svg').slice(0, 4).forEach((c, i) => R('thTabIconSvg' + i, c));
  R('thSpacer0', q('.workspace-tab-header-spacer'));

  // ---- toggle de barra lateral
  qa('.sidebar-toggle-button').forEach((c, i) => R('toggle' + i, c));
  qa('.sidebar-toggle-button .clickable-icon, .sidebar-toggle-button .sidebar-toggle-button-icon').forEach((c, i) => R('toggleIcon' + i, c));
  qa('.sidebar-toggle-button svg').forEach((c, i) => R('toggleSvg' + i, c));

  // ---- nova aba / lista de abas
  R('newTabWrap', q('.workspace-tab-header-new-tab'));
  R('newTab', q('#new-tab') || q('.workspace-tab-header-new-tab .clickable-icon'));
  R('tabListWrap', q('.workspace-tab-header-tab-list'));
  R('tabList', q('#tab-list-center') || q('.workspace-tab-header-tab-list .clickable-icon'));
  R('gemini', q('#gemini') || q('.gemini-ask-btn'));

  // ---- view header da nota
  R('mdViewHeader', q('.workspace-split.mod-root .view-header') || q('.view-header'));
  R('mdNavBtns', q('.workspace-split.mod-root .view-header-nav-buttons') || q('.view-header-nav-buttons'));
  qa('.workspace-split.mod-root .view-header-nav-buttons .clickable-icon').forEach((c, i) => R('navBtn' + i, c));
  qa('.workspace-split.mod-root .view-header-nav-buttons .clickable-icon svg').forEach((c, i) => R('navBtnSvg' + i, c));
  R('mdTitleCont', q('.workspace-split.mod-root .view-header-title-container'));
  R('mdActions', q('.workspace-split.mod-root .view-actions'));
  qa('.workspace-split.mod-root .view-actions .clickable-icon').forEach((c, i) => R('actBtn' + i, c));
  qa('.workspace-split.mod-root .view-actions .clickable-icon svg').forEach((c, i) => R('actBtnSvg' + i, c));

  // ---- explorador
  R('navHeader', q('.nav-header'));
  R('navBtnsCont', q('.nav-buttons-container'));
  qa('.nav-buttons-container .clickable-icon').forEach((c, i) => R('expBtn' + i, c));
  qa('.nav-buttons-container .clickable-icon svg').forEach((c, i) => R('expBtnSvg' + i, c));
  R('navFiles', q('.nav-files-container'));
  R('folder0', q('.nav-folder-title'));
  R('folder0Icon', q('.nav-folder-title .tree-item-icon, .nav-folder-title .collapse-indicator'));
  R('folder0IconSvg', q('.nav-folder-title .tree-item-icon svg, .nav-folder-title .collapse-indicator svg'));
  R('folder0Content', q('.nav-folder-title-content'));
  R('file0', q('.nav-file-title'));
  R('file0Content', q('.nav-file-title-content'));

  // ---- perfil do vault
  R('vaultProfile', q('.workspace-sidedock-vault-profile'));
  R('vaultName', q('#vault-name') || q('.vault-profile-display'));
  R('vaultHelp', q('#vault-help'));
  R('vaultHelpSvg', q('#vault-help svg'));
  R('vaultSettings', q('#vault-settings'));
  R('vaultSettingsSvg', q('#vault-settings svg'));

  // ---- barra de status
  R('statusBar', q('.status-bar'));
  qa('.status-bar-item').forEach((c, i) => R('sbItem' + i, c));

  // ---- título/janela
  R('titlebar', q('.titlebar'));
  qa('.titlebar-button').forEach((c, i) => R('winBtn' + i, c));

  // ---- calendário
  R('calNav', q('.calendar .nav'));
  qa('.calendar .nav .clickable-icon').forEach((c, i) => R('calBtn' + i, c));

  // ---- diário
  R('rightHeader', q('#right-header') || q('.right-tabs .view-header'));
  R('rightTitle', q('#right-title'));
  R('openDaily', q('#open-daily'));
  R('addTask', q('#add-task'));

  out.push('bodyClass=' + document.body.className);
  return out.join('\n');
})()
