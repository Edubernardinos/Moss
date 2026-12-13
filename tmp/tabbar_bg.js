(() => {
  const out = {};
  const roots = document.querySelectorAll('.workspace-tab-header-container');
  roots.forEach((el, i) => {
    const cs = getComputedStyle(el);
    out[i] = { cls: el.parentElement.className, bg: cs.backgroundColor, height: cs.height, x: Math.round(el.getBoundingClientRect().x), y: Math.round(el.getBoundingClientRect().y), w: Math.round(el.getBoundingClientRect().width) };
  });
  return JSON.stringify(out);
})()
