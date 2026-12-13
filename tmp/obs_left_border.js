(() => {
  const containers = [...document.querySelectorAll('.workspace-tab-header-container')];
  const c = containers[0];
  const cs = getComputedStyle(c);
  return JSON.stringify({ borderBottom: cs.borderBottomWidth, borderBottomColor: cs.borderBottomColor });
})()