(() => {
  const cal = document.querySelector('.calendar');
  const leaf = cal.closest('.workspace-leaf-content');
  const tabs = leaf.closest('.workspace-tabs');
  const cs = (el) => el ? getComputedStyle(el) : null;
  const r = (el) => { const b = el.getBoundingClientRect(); return [Math.round(b.x), Math.round(b.y), Math.round(b.width), Math.round(b.height)]; };
  return JSON.stringify({
    tabs: { rect: r(tabs), margin: cs(tabs).margin, padding: cs(tabs).padding },
    leaf: { rect: r(leaf), margin: cs(leaf).margin, padding: cs(leaf).padding, border: cs(leaf).border },
  });
})()
