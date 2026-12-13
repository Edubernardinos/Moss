(async () => {
  await new Promise((res) => setTimeout(res, 300));
  const tabs = Array.from(document.querySelectorAll('.workspace-split.mod-root .workspace-tab-header'));
  const pick = (x) => {
    const inner = x.querySelector('.workspace-tab-header-inner');
    const ci = getComputedStyle(inner), ct = getComputedStyle(x);
    return { text: x.textContent.trim(), active: x.classList.contains('is-active'), outerBg: ct.backgroundColor, outerShadow: ct.boxShadow, outerRadius: ct.borderRadius, innerBg: ci.backgroundColor, innerBorder: ci.border, innerShadow: ci.boxShadow, innerHeight: ci.height, close: getComputedStyle(x.querySelector('.workspace-tab-header-inner-close-button')).opacity };
  };
  return tabs.map(pick);
})()
