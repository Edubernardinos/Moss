(() => {
  const d = document.querySelector('#calendar .day.today');
  if (!d) return 'no today';
  const cs = getComputedStyle(d);
  return JSON.stringify({ cls: d.className, color: cs.color, bg: cs.backgroundColor, border: cs.border, radius: cs.borderRadius, weight: cs.fontWeight });
})()
