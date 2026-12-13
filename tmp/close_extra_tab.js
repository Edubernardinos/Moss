(async () => {
  const tabs = Array.from(document.querySelectorAll('.workspace-split.mod-root .workspace-tab-header'));
  const extra = tabs.find((x) => x.textContent.includes('Aula 1-6'));
  if (extra) {
    const btn = extra.querySelector('.workspace-tab-header-inner-close-button');
    if (btn) btn.click();
    else extra.click();
  }
  await new Promise((res) => setTimeout(res, 500));
  return Array.from(document.querySelectorAll('.workspace-split.mod-root .workspace-tab-header')).map((x) => x.textContent.trim());
})()
