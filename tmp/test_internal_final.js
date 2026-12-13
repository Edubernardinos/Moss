(async () => {
  const h = Array.from(document.querySelectorAll('#live .live-heading')).find((x) => x.textContent.trim() === 'Notas');
  if (!h) return 'no heading';
  const range = document.createRange();
  range.selectNodeContents(h);
  const sel = window.getSelection();
  sel.removeAllRanges();
  sel.addRange(range);
  const r = h.getBoundingClientRect();
  h.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true, clientX: r.left + 10, clientY: r.top + 10 }));
  await new Promise((res) => setTimeout(res, 250));
  document.querySelector('#app-menu .menu-item').click();
  await new Promise((res) => setTimeout(res, 250));
  const row = Array.from(document.querySelectorAll('.link-result')).find((x) => x.textContent.startsWith('Aula 1-6'));
  row.click();
  await new Promise((res) => setTimeout(res, 400));
  const a = document.querySelector('#live a.internal-link');
  return {
    modalHidden: document.querySelector('#link-modal').hidden,
    link: a ? { href: a.dataset.href, target: a.dataset.target, text: a.textContent } : null,
  };
})()
