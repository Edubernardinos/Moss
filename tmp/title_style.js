(() => {
  const active = document.querySelector('.workspace-split.mod-root .workspace-tab-header.is-active');
  const title = active && active.querySelector('.workspace-tab-header-inner-title');
  if (!title) return 'none';
  const s = getComputedStyle(title);
  return JSON.stringify({
    text: title.textContent.trim(),
    color: s.color,
    fill: s.webkitTextFillColor,
    weight: s.fontWeight,
    size: s.fontSize,
    family: s.fontFamily,
    textShadow: s.textShadow,
    opacity: s.opacity,
  });
})()
