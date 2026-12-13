(() => {
  const live = document.querySelector('#live');
  const p = live.querySelector('.live-paragraph');
  p.focus();
  const range = document.createRange();
  range.selectNodeContents(p);
  range.collapse(false);
  const sel = window.getSelection();
  sel.removeAllRanges();
  sel.addRange(range);
  const ev = new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true });
  p.dispatchEvent(ev);
  const blocks = [...live.querySelectorAll(':scope > .live-block')].map(b => b.dataset.type + ':' + b.innerText.slice(0,30));
  return JSON.stringify(blocks);
})()
