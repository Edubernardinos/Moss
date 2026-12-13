(() => {
  const cal = document.querySelector('.calendar') || document.querySelector('[data-type="calendar"]');
  if (!cal) return 'no calendar';
  const leaf = cal.closest('.workspace-leaf-content');
  return JSON.stringify({
    calClass: cal.className,
    leafType: leaf && leaf.dataset.type,
    html: cal.outerHTML.slice(0, 3000)
  });
})()
