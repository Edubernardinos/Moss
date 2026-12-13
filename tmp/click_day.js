(async () => {
  const before = document.querySelector('#crumb-title')?.textContent;
  const d = document.querySelector('table.calendar .day[data-date="2026-12-12"]');
  if (!d) return 'no day';
  d.click();
  await new Promise(r => setTimeout(r, 700));
  return {
    before,
    afterTitle: document.querySelector('#crumb-title')?.textContent,
    daily: document.querySelector('#daily-preview .inline-title')?.textContent,
    btn: document.querySelector('#open-daily')?.textContent,
    activeTab: document.querySelector('.workspace-tab-header.is-active')?.textContent
  };
})()
