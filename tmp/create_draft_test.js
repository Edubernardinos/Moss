(async () => {
  document.querySelector('#draft-new-note').click();
  await new Promise((res) => setTimeout(res, 200));
  const modal = document.querySelector('.new-note-modal');
  if (!modal) return 'no modal';
  const input = modal.querySelector('#new-note-name');
  const select = modal.querySelector('#new-note-folder');
  const folders = Array.from(select.options).map((o) => o.textContent);
  input.value = 'Teste draft app';
  select.value = '0';
  modal.querySelector('[data-a="s"]').click();
  await new Promise((res) => setTimeout(res, 1200));
  let file = null;
  try { file = await window.vault.read('Geral/Teste draft app.md'); } catch (e) { file = 'erro: ' + e.message; }
  return {
    folders,
    tabs: Array.from(document.querySelectorAll('.workspace-split.mod-root .workspace-tab-header')).map((x) => ({ text: x.textContent.trim(), active: x.classList.contains('is-active') })),
    crumb: document.querySelector('#crumb-title').textContent,
    draftViewHidden: document.querySelector('#new-tab-view').hidden,
    editorVisible: !document.querySelector('#live').hidden,
    file,
  };
})()
