(() => {
  const live = document.querySelector('#live');
  const p = live.querySelector('.live-paragraph');
  if (!p) return 'no paragraph';
  p.focus();
  const range = document.createRange();
  range.selectNodeContents(p);
  range.collapse(false);
  const sel = window.getSelection();
  sel.removeAllRanges();
  sel.addRange(range);
  document.execCommand('insertText', false, ' NOVO TEXTO');
  return 'typed';
})()
