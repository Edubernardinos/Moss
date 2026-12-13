(() => {
  const ctx = { resolveEmbed: () => 'vault://local/Imagens/01.png', resolveLink: () => null, resolveUrl: (u) => u };
  const live = document.querySelector('#live');
  const p = live.querySelectorAll('.live-paragraph')[1] || live.querySelector('.live-paragraph');
  p.focus();
  window.Live.insertImage(live, '![[Imagens/01.png]]', ctx);
  return [...live.querySelectorAll(':scope > .live-block')].map(b => b.dataset.type).join(',');
})()
