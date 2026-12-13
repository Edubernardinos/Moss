(async () => {
  const el = document.querySelector('.nav-file-title[data-path="Aulas/Aula 1-6.md"]') || Array.from(document.querySelectorAll('.nav-file-title')).find((x) => x.textContent.includes('Aula 1-6'));
  if (el) { el.click(); await new Promise((res) => setTimeout(res, 700)); }
  const tabs = Array.from(document.querySelectorAll('.workspace-split.mod-root .workspace-tab-header'));
  const pick = (x) => {
    const inner = x.querySelector('.workspace-tab-header-inner');
    const ci = getComputedStyle(inner), ct = getComputedStyle(x);
    return { text: x.textContent.trim(), active: x.classList.contains('is-active'), outerBg: ct.backgroundColor, outerShadow: ct.boxShadow, outerRadius: ct.borderRadius, innerBg: ci.backgroundColor, innerBorder: ci.border, innerShadow: ci.boxShadow, innerHeight: ci.height, close: getComputedStyle(x.querySelector('.workspace-tab-header-inner-close-button')).opacity };
  };
  return tabs.map(pick);
})()
