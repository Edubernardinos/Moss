(async () => {
  document.querySelector('#new-tab').click();
  await new Promise((res) => setTimeout(res, 250));
  const before = Array.from(document.querySelectorAll('.workspace-split.mod-root .workspace-tab-header')).map((x) => x.textContent.trim());
  const el = document.querySelector('.nav-file-title[data-path="Aulas/Aula 7.md"]') || Array.from(document.querySelectorAll('.nav-file-title')).find((x) => x.textContent.trim() === 'Aula 7');
  if (!el) return { before, error: 'no Aula 7' };
  el.click();
  await new Promise((res) => setTimeout(res, 900));
  return {
    before,
    after: Array.from(document.querySelectorAll('.workspace-split.mod-root .workspace-tab-header')).map((x) => ({ text: x.textContent.trim(), active: x.classList.contains('is-active') })),
    crumb: document.querySelector('#crumb-title').textContent,
    draftViewHidden: document.querySelector('#new-tab-view').hidden,
  };
})()
