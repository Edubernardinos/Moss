(async () => {
  const tab = document.querySelector('.workspace-split.mod-root .workspace-tab-header.is-active');
  const title = tab && tab.querySelector('.workspace-tab-header-inner-title');
  if (!tab) return 'no tab';
  tab.style.borderRadius = '10px 10px 0 0';
  if (title) {
    title.style.fontFamily = 'ui-sans-serif, -apple-system, BlinkMacSystemFont, system-ui, "Segoe UI", sans-serif';
    title.style.fontWeight = '700';
  }
  await new Promise((res) => setTimeout(res, 300));
  return { tabRadius: getComputedStyle(tab).borderRadius, titleFont: title && getComputedStyle(title).fontFamily, titleWeight: title && getComputedStyle(title).fontWeight };
})()
