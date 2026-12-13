(async () => {
  const el = document.querySelector('.nav-file-title[data-path="Aulas/Aula 1-6.md"]') || Array.from(document.querySelectorAll('.nav-file-title')).find((x) => x.textContent.includes('Aula 1-6'));
  if (!el) return 'no file';
  el.click();
  await new Promise((res) => setTimeout(res, 600));
  return Array.from(document.querySelectorAll('.workspace-split.mod-root .workspace-tab-header')).map((x) => ({
    text: x.textContent.trim(), cls: x.className,
    bg: getComputedStyle(x).backgroundColor,
    innerBg: getComputedStyle(x.querySelector('.workspace-tab-header-inner')).backgroundColor,
    border: getComputedStyle(x.querySelector('.workspace-tab-header-inner')).border,
    radius: getComputedStyle(x.querySelector('.workspace-tab-header-inner')).borderRadius,
    shadow: getComputedStyle(x.querySelector('.workspace-tab-header-inner')).boxShadow,
  }));
})()
