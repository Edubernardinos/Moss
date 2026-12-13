(() => {
  const containers = [...document.querySelectorAll('.workspace-tab-header-container')];
  const c = containers[2];
  const inner = c.querySelector('.workspace-tab-header-container-inner');
  const cs = getComputedStyle(inner);
  const r = inner.getBoundingClientRect();
  return JSON.stringify({ rect:[Math.round(r.x),Math.round(r.y),Math.round(r.width),Math.round(r.height)], padding: cs.padding, margin: cs.margin, alignItems: cs.alignItems, height: cs.height });
})()