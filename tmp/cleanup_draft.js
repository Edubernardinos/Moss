(async () => {
  document.querySelector('#open-note-cancel').click();
  await new Promise((res) => setTimeout(res, 200));
  const extra = Array.from(document.querySelectorAll('.workspace-split.mod-root .workspace-tab-header')).find((x) => x.textContent.includes('Nova nota'));
  if (extra) extra.querySelector('.workspace-tab-header-inner-close-button').click();
  await new Promise((res) => setTimeout(res, 400));
  return {
    tabs: Array.from(document.querySelectorAll('.workspace-split.mod-root .workspace-tab-header')).map((x) => x.textContent.trim()),
    draftHidden: document.querySelector('#new-tab-view').hidden,
  };
})()
