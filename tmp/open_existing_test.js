(async () => {
  document.querySelector('#new-tab').click();
  await new Promise((res) => setTimeout(res, 250));
  const before = Array.from(document.querySelectorAll('.workspace-split.mod-root .workspace-tab-header')).map((x) => x.textContent.trim());
  document.querySelector('#draft-open-existing').click();
  await new Promise((res) => setTimeout(res, 200));
  const count = document.querySelectorAll('#open-note-results .link-result').length;
  const first = document.querySelector('#open-note-results .link-result');
  const firstText = first ? first.textContent.trim().replace(/\s+/g, ' ') : null;
  if (first) first.click();
  await new Promise((res) => setTimeout(res, 900));
  return {
    before, count, firstText,
    after: Array.from(document.querySelectorAll('.workspace-split.mod-root .workspace-tab-header')).map((x) => ({ text: x.textContent.trim(), active: x.classList.contains('is-active') })),
    crumb: document.querySelector('#crumb-title').textContent,
    modalHidden: document.querySelector('#open-note-modal').hidden,
    draftViewHidden: document.querySelector('#new-tab-view').hidden,
  };
})()
