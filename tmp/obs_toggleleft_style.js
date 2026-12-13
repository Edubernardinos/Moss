(() => {
  const containers = [...document.querySelectorAll('.workspace-tab-header-container')];
  const c = containers[0];
  const t = c.querySelector('.sidebar-toggle-button');
  if (!t) return 'not found';
  const cs = getComputedStyle(t);
  const r = t.getBoundingClientRect();
  return JSON.stringify({ rect:[Math.round(r.x),Math.round(r.y),Math.round(r.width),Math.round(r.height)], height:cs.height, padding:cs.padding, margin:cs.margin });
})()