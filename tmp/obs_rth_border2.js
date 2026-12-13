(() => {
  const containers = [...document.querySelectorAll('.workspace-tab-header-container')];
  const c = containers[2];
  const cs = getComputedStyle(c);
  return JSON.stringify({ borderTop: cs.borderTopWidth, borderTopColor: cs.borderTopColor, borderBottom: cs.borderBottomWidth, borderBottomColor: cs.borderBottomColor, borderStyle: cs.borderBottomStyle });
})()