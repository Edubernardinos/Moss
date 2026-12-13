(() => {
  const out = [];
  const R = (label, el) => {
    if (!el) { out.push(label + ' :: MISSING'); return; }
    const r = el.getBoundingClientRect();
    const cs = getComputedStyle(el);
    out.push(label + ' :: ' + [Math.round(r.x), Math.round(r.y), Math.round(r.width), Math.round(r.height)].join(',') +
      ' | pad=' + cs.padding + ' mar=' + cs.margin + ' bd=' + cs.borderTopWidth + '/' + cs.borderBottomWidth +
      ' rad=' + cs.borderRadius + ' disp=' + cs.display + ' fs=' + cs.fontSize + ' ovf=' + cs.overflow +
      ' bg=' + cs.backgroundColor + ' h=' + cs.height);
  };
  const q = (s) => document.querySelector(s);
  const qa = (s) => [...document.querySelectorAll(s)];

  R('body', document.body);
  R('appContainer', q('.app-container'));
  R('horizMain', q('.horizontal-main-container'));
  R('workspace', q('.workspace'));
  qa('.workspace-split').forEach((e, i) => R('split' + i + '[' + (e.className.match(/mod-[a-z-]+/g) || []).join('.') + ']', e));
  qa('.workspace-tabs').forEach((e, i) => R('tabs' + i, e));
  qa('.workspace-leaf').forEach((e, i) => R('leaf' + i, e));
  qa('.workspace-leaf-content').forEach((e, i) => R('leafContent' + i + '[' + (e.dataset.type || '') + ']', e));
  qa('.view-header').forEach((e, i) => R('viewHeader' + i, e));
  qa('.view-content').forEach((e, i) => R('viewContent' + i, e));
  R('navHeader', q('.nav-header'));
  R('navFiles', q('.nav-files-container'));
  R('statusBar', q('.status-bar'));

  // abas de nota: html da primeira
  const t = q('.workspace-split.mod-root .workspace-tab-header');
  out.push('NOTE_TAB_HTML: ' + (t ? t.outerHTML.slice(0, 700) : 'none'));
  const ti = t ? t.querySelector('.workspace-tab-header-inner') : null;
  out.push('NOTE_TAB_INNER_HTML: ' + (ti ? ti.outerHTML.slice(0, 700) : 'none'));

  // pasta: html
  const f = q('.nav-folder-title');
  out.push('FOLDER_HTML: ' + (f ? f.outerHTML.slice(0, 700) : 'none'));
  const fi = q('.nav-file-title');
  out.push('FILE_HTML: ' + (fi ? fi.outerHTML.slice(0, 500) : 'none'));

  // botões do explorador: html
  const eb = q('.nav-buttons-container');
  out.push('EXP_ACTIONS_HTML: ' + (eb ? eb.outerHTML.slice(0, 900) : 'none'));

  return out.join('\n');
})()
