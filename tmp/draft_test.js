(async () => {
  document.querySelector('#new-tab').click();
  await new Promise((res) => setTimeout(res, 300));
  return {
    tabs: Array.from(document.querySelectorAll('.workspace-split.mod-root .workspace-tab-header')).map((x) => ({ text: x.textContent.trim(), active: x.classList.contains('is-active') })),
    draftView: !document.querySelector('#new-tab-view').hidden,
    buttons: Array.from(document.querySelectorAll('#new-tab-view .new-tab-action')).map((b) => b.textContent.trim().replace(/\s+/g, ' ')),
    crumb: document.querySelector('#crumb-title').textContent,
    files: window.vault ? 'ok' : 'no',
  };
})()
