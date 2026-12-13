(() => {
  const active = document.querySelector('.workspace-split.mod-root .workspace-tab-header.is-active');
  if (!active) return 'none';
  const chain = [];
  let n = active;
  for (let i = 0; n && i < 5; i++, n = n.parentElement) {
    const s = getComputedStyle(n);
    chain.push({ cls: n.className, filter: s.filter, opacity: s.opacity, mix: s.mixBlendMode, backdrop: s.backdropFilter, textShadow: s.textShadow, color: s.color });
  }
  return JSON.stringify(chain);
})()
