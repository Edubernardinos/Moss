(() => {
  const containers = [...document.querySelectorAll('.workspace-tab-header-container')];
  const c = containers[0];
  const tab = c.querySelector('.workspace-tab-header');
  const cs = getComputedStyle(tab);
  const inner = tab.querySelector('.workspace-tab-header-inner');
  const ci = getComputedStyle(inner);
  return JSON.stringify({ tabHeight: cs.height, tabPadding: cs.padding, tabMargin: cs.margin, innerHeight: ci.height, innerPadding: ci.padding });
})()