(() => {
  const m = document.querySelector('#app-menu');
  const cs = getComputedStyle(m);
  const item = m.querySelector('.menu-item');
  const ci = item ? getComputedStyle(item) : null;
  return JSON.stringify({ bg: cs.backgroundColor, border: cs.border, radius: cs.borderRadius, itemBg: ci && ci.backgroundColor, itemBorder: ci && ci.border, itemRadius: ci && ci.borderRadius });
})()
