(async () => {
  const tabs = Array.from(document.querySelectorAll('#tabs .workspace-tab-header'));
  const t = tabs.find((x) => x.textContent.includes('2026-12-13'));
  if (!t) return 'no tab';
  t.click();
  await new Promise((res) => setTimeout(res, 500));
  const h = Array.from(document.querySelectorAll('#live .live-heading')).find((x) => x.textContent.trim() === 'Notas');
  if (!h) return 'no heading';
  const range = document.createRange();
  range.selectNodeContents(h);
  const sel = window.getSelection();
  sel.removeAllRanges();
  sel.addRange(range);
  const r = h.getBoundingClientRect();
  h.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true, clientX: r.left + 10, clientY: r.top + 10 }));
  await new Promise((res) => setTimeout(res, 300));
  const items = Array.from(document.querySelectorAll('#app-menu .menu-item'));
  const ext = items.find((x) => x.textContent.includes('externo'));
  ext.click();
  await new Promise((res) => setTimeout(res, 300));
  return {
    modalHidden: document.querySelector('#link-modal').hidden,
    title: document.querySelector('#link-title').textContent,
    placeholder: document.querySelector('#link-input').placeholder,
    okHidden: document.querySelector('#link-ok').hidden,
    resultsHidden: document.querySelector('#link-results').hidden,
  };
})()
