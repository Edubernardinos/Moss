(() => {
  const containers = [...document.querySelectorAll('.workspace-tab-header-container')];
  const c = containers[2];
  const nt = c.querySelector('.workspace-tab-header-new-tab');
  const cs = getComputedStyle(nt);
  const r = nt.getBoundingClientRect();
  return JSON.stringify({ rect:[Math.round(r.x),Math.round(r.y),Math.round(r.width),Math.round(r.height)], height:cs.height, padding:cs.padding, margin:cs.margin, display:cs.display, alignItems:cs.alignItems });
})()