(() => {
  const cal = document.querySelector('.calendar');
  if (!cal) return 'no cal';
  const leaf = cal.closest('.workspace-leaf-content');
  const r = (el) => { const b = el.getBoundingClientRect(); return [Math.round(b.x), Math.round(b.y), Math.round(b.width), Math.round(b.height)]; };
  return JSON.stringify({ cal: r(cal), leaf: r(leaf), leafClass: leaf.className, parent: cal.parentElement.className });
})()
