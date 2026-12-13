(() => {
  const els = [...document.querySelectorAll('.nav-file-title')];
  const el = els.find(e => e.textContent.trim() === '__live_task');
  if (el) { el.click(); return 'clicked'; }
  return 'not found';
})()
