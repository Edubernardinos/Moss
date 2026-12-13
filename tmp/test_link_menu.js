(async () => {
  const root = document.querySelector('#live');
  const h = Array.from(root.querySelectorAll('.live-heading')).find((x) => x.textContent.includes('Notas'));
  if (!h) return 'no heading';
  const range = document.createRange();
  range.selectNodeContents(h);
  const sel = window.getSelection();
  sel.removeAllRanges();
  sel.addRange(range);
  const r = h.getBoundingClientRect();
  h.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true, clientX: r.left + 10, clientY: r.top + 10 }));
  await new Promise((res) => setTimeout(res, 300));
  return {
    hidden: document.querySelector('#app-menu').hidden,
    items: Array.from(document.querySelectorAll('#app-menu .menu-item')).map((x) => x.textContent),
  };
})()
