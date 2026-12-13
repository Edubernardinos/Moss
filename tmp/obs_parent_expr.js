(() => {
  const vhs = [...document.querySelectorAll('.view-header')];
  const vh = vhs.find(v => v.querySelector('.view-header-title') && v.querySelector('.view-header-title').textContent.trim() === 'Aula 7');
  if (!vh) return 'no vh';
  const p = vh.parentElement;
  return JSON.stringify({elLeft:vh.offsetLeft, elMarginLeft:getComputedStyle(vh).marginLeft, parentPaddingLeft:getComputedStyle(p).paddingLeft, parentBorderLeft:getComputedStyle(p).borderLeftWidth, elRectX:vh.getBoundingClientRect().x, parentRectX:p.getBoundingClientRect().x, parentClass:p.className});
})()