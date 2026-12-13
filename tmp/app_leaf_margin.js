(() => {
  const leaf = document.querySelector('table.calendar').closest('.workspace-leaf-content');
  const cs = getComputedStyle(leaf);
  return JSON.stringify({ margin: cs.margin, border: cs.border, padding: cs.padding, width: cs.width });
})()
