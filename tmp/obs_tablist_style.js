(() => {
  const containers = [...document.querySelectorAll('.workspace-tab-header-container')];
  const c = containers[2];
  const tl = c.querySelector('.workspace-tab-header-tab-list');
  const cs = getComputedStyle(tl);
  const r = tl.getBoundingClientRect();
  return JSON.stringify({ rect:[Math.round(r.x),Math.round(r.y),Math.round(r.width),Math.round(r.height)], height:cs.height, padding:cs.padding, margin:cs.margin });
})()