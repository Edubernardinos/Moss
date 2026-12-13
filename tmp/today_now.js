(() => {
  const d = document.querySelector('table.calendar .day.today');
  if (!d) return 'none';
  const cs = getComputedStyle(d);
  return JSON.stringify({ color: cs.color, border: cs.border, outline: cs.outline, boxShadow: cs.boxShadow, background: cs.background, textDecoration: cs.textDecoration, borderRadius: cs.borderRadius });
})()
