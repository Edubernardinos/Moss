(() => {
  const d = document.querySelector('.calendar .day.adjacent-month');
  const cs = getComputedStyle(d);
  return JSON.stringify({ color: cs.color, opacity: cs.opacity });
})()
