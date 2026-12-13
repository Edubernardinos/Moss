(async () => {
  const tab = document.querySelector('.workspace-split.mod-root .workspace-tab-header.is-active');
  if (tab && tab.textContent.includes('teste2')) {
    const btn = tab.querySelector('.workspace-tab-header-inner-close-button');
    if (btn) btn.click();
    await new Promise((res) => setTimeout(res, 400));
    const plus = document.querySelector('.workspace-split.mod-root .workspace-tab-header-new-tab');
    if (plus) plus.click();
    await new Promise((res) => setTimeout(res, 500));
  }
  return Array.from(document.querySelectorAll('.workspace-split.mod-root .workspace-tab-header')).map((x) => x.textContent.trim());
})()
