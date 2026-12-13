(() => {
  const containers = [...document.querySelectorAll('.workspace-tab-header-container')];
  const c = containers[2];
  const tab = c.querySelector('.workspace-tab-header');
  const cb = tab.querySelector('.workspace-tab-header-inner-close-button');
  const svg = cb ? cb.querySelector('svg') : null;
  const r = svg ? svg.getBoundingClientRect() : null;
  const cs = cb ? getComputedStyle(cb) : null;
  return JSON.stringify({ btn: cb? (Math.round(cb.getBoundingClientRect().width)+'x'+Math.round(cb.getBoundingClientRect().height)):'none', svg: r? (Math.round(r.width)+'x'+Math.round(r.height)):'none', padding: cs?cs.padding:'none' });
})()