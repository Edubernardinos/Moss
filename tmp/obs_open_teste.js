(async () => {
  const find = (p) => document.querySelector('.nav-file-title[data-path="' + p + '"]') || Array.from(document.querySelectorAll('.nav-file-title')).find((x) => (x.dataset.path || '').endsWith(p));
  const a = find('teste1.md');
  if (!a) return 'no teste1';
  a.click();
  await new Promise((res) => setTimeout(res, 700));
  const b = find('teste2.md');
  if (b) { b.click(); await new Promise((res) => setTimeout(res, 700)); }
  return Array.from(document.querySelectorAll('.workspace-split.mod-root .workspace-tab-header')).map((x) => {
    const inner = x.querySelector('.workspace-tab-header-inner');
    const ci = getComputedStyle(inner);
    const ct = getComputedStyle(x);
    return {
      text: x.textContent.trim(), cls: x.className,
      outer: { bg: ct.backgroundColor, border: ct.border, radius: ct.borderRadius, shadow: ct.boxShadow, padding: ct.padding, height: ct.height },
      inner: { bg: ci.backgroundColor, border: ci.border, radius: ci.borderRadius, shadow: ci.boxShadow, padding: ci.padding, height: ci.height, margin: ci.margin },
      closeOpacity: getComputedStyle(x.querySelector('.workspace-tab-header-inner-close-button')).opacity,
    };
  });
})()
