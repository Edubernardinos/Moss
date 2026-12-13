(() => {
  const d = document.querySelector('.calendar .day');
  const cs = getComputedStyle(d);
  return JSON.stringify({ textAlign: cs.textAlign, padding: cs.padding, lineHeight: cs.lineHeight, boxSizing: cs.boxSizing });
})()
