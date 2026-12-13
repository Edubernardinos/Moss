(async () => {
  for (let n = 0; n < 6; n++) {
    const tabs = Array.from(document.querySelectorAll('.workspace-split.mod-root .workspace-tab-header'));
    const extra = tabs.find((x) => !x.textContent.includes('2026-12-13'));
    if (!extra) break;
    const btn = extra.querySelector('.workspace-tab-header-inner-close-button');
    if (btn) btn.click();
    await new Promise((res) => setTimeout(res, 300));
  }
  return Array.from(document.querySelectorAll('.workspace-split.mod-root .workspace-tab-header')).map((x) => x.textContent.trim());
})()
