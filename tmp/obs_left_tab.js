(() => {
  const containers = [...document.querySelectorAll('.workspace-tab-header-container')];
  const c = containers[0];
  const tab = c.querySelector('.workspace-tab-header');
  const r = tab.getBoundingClientRect();
  const cs = getComputedStyle(tab);
  return JSON.stringify({ rect:[Math.round(r.x),Math.round(r.y),Math.round(r.width),Math.round(r.height)], padding: cs.padding, margin: cs.margin });
})()