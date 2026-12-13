(() => {
  const leaf = document.querySelector('table.calendar').closest('.workspace-leaf');
  const cs = getComputedStyle(leaf);
  let rules = [];
  for (const sheet of document.styleSheets) {
    try {
      for (const r of sheet.cssRules) {
        if (r.selectorText && r.selectorText.includes('workspace-leaf') && r.style && r.style.margin) {
          rules.push(r.selectorText + ' { margin: ' + r.style.margin + ' }');
        }
      }
    } catch {}
  }
  return JSON.stringify({ className: leaf.className, parent: leaf.parentElement.className, inline: leaf.getAttribute('style'), margin: cs.margin, rules });
})()
