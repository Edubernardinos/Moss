(() => {
  const els = [...document.querySelectorAll('.nav-file-title')];
  const el = els.find(e => e.textContent.trim() === 'Aula 7');
  if (el) { el.click(); return 'clicked'; }
  return 'not found';
})()
