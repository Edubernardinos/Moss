(() => {
  const d = document.querySelector('#calendar .day.today');
  const cs = getComputedStyle(d);
  return JSON.stringify({ boxShadow: cs.boxShadow, outline: cs.outline, background: cs.background, textDecoration: cs.textDecoration });
})()
