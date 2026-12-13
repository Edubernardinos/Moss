(() => {
  const live = document.querySelector('#live');
  const box = live.querySelector('input[type="checkbox"]');
  if (!box) return 'no checkbox';
  box.click();
  return 'checked=' + box.checked;
})()
