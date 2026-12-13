(async () => {
  const row = Array.from(document.querySelectorAll('.link-result')).find((x) => x.textContent.startsWith('Aula 1-6'));
  if (!row) return 'no row';
  row.click();
  await new Promise((res) => setTimeout(res, 500));
  const a = document.querySelector('#live a.internal-link');
  const h = Array.from(document.querySelectorAll('#live .live-heading')).find((x) => x.textContent.includes('Aula 1-6'));
  return {
    modalHidden: document.querySelector('#link-modal').hidden,
    link: a ? { href: a.dataset.href, target: a.dataset.target, text: a.textContent, cls: a.className } : null,
    heading: h ? h.textContent : null,
  };
})()
