(() => {
  const containers = [...document.querySelectorAll('.workspace-tab-header-container')];
  const c = containers[2];
  const cs = getComputedStyle(c);
  return JSON.stringify({ height: cs.height, padding: cs.padding, gap: cs.gap, alignItems: cs.alignItems });
})()