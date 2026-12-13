(() => {
  const containers = [...document.querySelectorAll('.workspace-tab-header-container')];
  const c = containers[2];
  const tab = c.querySelector('.workspace-tab-header');
  const inner = tab.querySelector('.workspace-tab-header-inner');
  const cs = getComputedStyle(tab);
  const ci = getComputedStyle(inner);
  const r = tab.getBoundingClientRect();
  return JSON.stringify({ tabRect: [Math.round(r.x),Math.round(r.y),Math.round(r.width),Math.round(r.height)], tabMargin: cs.margin, tabPadding: cs.padding, innerHeight: ci.height, innerPadding: ci.padding, innerMargin: ci.margin, tabBorderRadius: cs.borderRadius });
})()