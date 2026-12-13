(async () => {
  document.querySelector('.calendar-container .arrow.right')?.click();
  await new Promise(r => setTimeout(r, 300));
  const d = document.querySelector('table.calendar .day[data-date="2027-01-05"]');
  if (!d) return 'no day';
  d.click();
  await new Promise(r => setTimeout(r, 900));
  return {
    daily: document.querySelector('#daily-preview .inline-title')?.textContent,
    btn: document.querySelector('#open-daily')?.textContent,
    text: document.querySelector('#daily-preview')?.innerText.slice(0, 80)
  };
})()
