(() => {
  const active = document.querySelector('.workspace-split.mod-root .workspace-tab-header.is-active');
  if (!active) return 'none';
  const out = [];
  const walk = (el, depth) => {
    if (depth > 3) return;
    const cs = getComputedStyle(el);
    out.push({
      tag: el.tagName, cls: el.className, depth,
      bg: cs.backgroundColor, bgImg: cs.backgroundImage,
      border: cs.border, radius: cs.borderRadius, shadow: cs.boxShadow,
      beforeBg: getComputedStyle(el, '::before').backgroundColor,
      beforeImg: getComputedStyle(el, '::before').backgroundImage,
      afterBg: getComputedStyle(el, '::after').backgroundColor,
      afterImg: getComputedStyle(el, '::after').backgroundImage,
    });
    for (const c of el.children) walk(c, depth + 1);
  };
  walk(active, 0);
  return JSON.stringify(out);
})()
