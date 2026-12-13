(() => {
  const d = document.querySelector('.calendar .day.today');
  if (!d) return 'none';
  const cs = getComputedStyle(d);
  return JSON.stringify({ boxShadow: cs.boxShadow, color: cs.color, border: cs.border, outline: cs.outline });
})()
