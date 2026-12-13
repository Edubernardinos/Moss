(() => {
  const containers = [...document.querySelectorAll('.workspace-tab-header-container')];
  const c = containers[2];
  const t = c.querySelector('.sidebar-toggle-button.mod-secondary, .sidebar-toggle-button.mod-right');
  if (!t) return 'not found';
  const cs = getComputedStyle(t);
  const r = t.getBoundingClientRect();
  return JSON.stringify({ rect:[Math.round(r.x),Math.round(r.y),Math.round(r.width),Math.round(r.height)], height:cs.height, padding:cs.padding, margin:cs.margin });
})()