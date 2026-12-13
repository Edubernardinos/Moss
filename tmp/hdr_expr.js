(() => {
  const out = [];
  const sel = (s) => document.querySelector(s);
  const rects = (label, els) => {
    if (!els) return;
    const arr = Array.isArray(els) ? els : [els];
    for (const el of arr) {
      const r = el.getBoundingClientRect();
      out.push(label + ' :: ' + [Math.round(r.x), Math.round(r.y), Math.round(r.width), Math.round(r.height)].join(','));
    }
  };
  // top tab header container
  const rootTH = document.querySelector('.workspace-split.mod-root .workspace-tab-header-container');
  rects('rootTabHeader', rootTH);
  // gemini button
  rects('gemini', sel('#gemini'));
  // new tab
  rects('newTab', sel('#new-tab'));
  rects('tabListCenter', sel('#tab-list-center'));
  rects('toggleRight', sel('#toggle-right'));
  // tabs
  rects('tabs', [...document.querySelectorAll('.workspace-split.mod-root .workspace-tab-header')]);
  // view header
  const vh = document.querySelector('.workspace-split.mod-root .view-header');
  rects('viewHeader', vh);
  rects('history', sel('#history-buttons'));
  const hb = sel('#history-buttons');
  if (hb) rects('historyChildren', [...hb.children]);
  rects('crumbParent', sel('#crumb-parent'));
  rects('crumbTitle', sel('#crumb-title'));
  rects('viewActions', sel('#view-actions'));
  const va = sel('#view-actions');
  if (va) rects('viewActionsChildren', [...va.children]);
  // each clickable icon in view actions
  return out.join('\n');
})()