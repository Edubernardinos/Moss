(() => {
  const out = [];
  const pick = (label, sel) => {
    const el = document.querySelector(sel);
    if (!el) { out.push(label + ' :: none'); return; }
    const cs = getComputedStyle(el);
    out.push(label + ' :: bg=' + cs.backgroundColor + ' :: ' + JSON.stringify(el.getBoundingClientRect()));
  };
  pick('rootContainer', '.workspace-split.mod-root .workspace-tab-header-container');
  pick('rootTabs', '.workspace-split.mod-root .workspace-tabs');
  pick('rootSplit', '.workspace-split.mod-root');
  pick('leftContainer', '.workspace-split.mod-left-split .workspace-tab-header-container');
  pick('leftSplit', '.workspace-split.mod-left-split');
  pick('workspace', '.workspace');
  pick('appContainer', '.app-container, .horizontal-main-container');
  pick('viewHeader', '.workspace-split.mod-root .view-header');
  pick('titlebar', '.titlebar, .titlebar-inner');
  return out.join('\n');
})()
