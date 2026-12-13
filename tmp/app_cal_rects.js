(() => {
  const cal = document.querySelector('table.calendar');
  const container = cal.parentElement;
  const leaf = cal.closest('.workspace-leaf-content');
  const vc = leaf.querySelector('.view-content');
  const r = (el) => { const b = el.getBoundingClientRect(); return [Math.round(b.x), Math.round(b.y), Math.round(b.width), Math.round(b.height)]; };
  return JSON.stringify({ leaf: r(leaf), vc: r(vc), container: r(container), cal: r(cal) });
})()
