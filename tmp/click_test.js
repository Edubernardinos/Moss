(() => {
  const els = [...document.querySelectorAll('.nav-file-title')];
  const el = els.find(e => e.textContent.trim() === '__live_test');
  if (el) { el.click(); return 'clicked'; }
  return 'not found: ' + els.slice(0,5).map(e=>e.textContent.trim()).join(' | ');
})()
