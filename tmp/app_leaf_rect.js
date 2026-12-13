(() => {
  const leaf = document.querySelector('table.calendar').closest('.workspace-leaf');
  const r = leaf.getBoundingClientRect();
  const cs = getComputedStyle(leaf);
  return JSON.stringify({ rect: [Math.round(r.x), Math.round(r.y), Math.round(r.width), Math.round(r.height)], margin: cs.margin });
})()
