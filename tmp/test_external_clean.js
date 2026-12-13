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
  Array.from(document.querySelectorAll('#app-menu .menu-item')).find((x) => x.textContent.includes('externo')).click();
  await new Promise((res) => setTimeout(res, 250));
  const input = document.querySelector('#link-input');
  input.value = 'example.com/teste';
  input.dispatchEvent(new Event('input', { bubbles: true }));
  document.querySelector('#link-ok').click();
  await new Promise((res) => setTimeout(res, 400));
  const a = document.querySelector('#live a.external-link');
  return {
    modalHidden: document.querySelector('#link-modal').hidden,
    link: a ? { href: a.getAttribute('href'), text: a.textContent, cls: a.className } : null,
  };
})()
