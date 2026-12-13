(() => {
  document.querySelector('#mode-button').click();
  const preview = document.querySelector('#preview');
  const live = document.querySelector('#live');
  return JSON.stringify({ previewHidden: preview.hidden, liveHidden: live.hidden, blocks: [...live.querySelectorAll(':scope > .live-block')].map(b=>b.dataset.type) });
})()
