(() => {
  const btn = document.querySelector('#mode-button');
  btn.click();
  const preview = document.querySelector('#preview');
  const live = document.querySelector('#live');
  return JSON.stringify({ previewHidden: preview.hidden, liveHidden: live.hidden, imgCount: preview.querySelectorAll('img').length, icon: btn.querySelector('svg') ? 'svg' : 'none' });
})()
