(async () => {
  const el = document.querySelector('.nav-file-title[data-path="__img_test.md"]') || Array.from(document.querySelectorAll('.nav-file-title')).find((x) => x.textContent.includes('__img_test'));
  if (!el) return 'not found: ' + Array.from(document.querySelectorAll('.nav-file-title')).map((x) => x.dataset.path).slice(0, 10).join(',');
  el.click();
  await new Promise((res) => setTimeout(res, 700));
  const imgs = Array.from(document.querySelectorAll('#live .live-image img')).map((x) => ({ src: x.getAttribute('src'), width: x.getAttribute('width'), w: Math.round(x.getBoundingClientRect().width) }));
  return { title: document.querySelector('#crumb-title')?.textContent, imgs, handles: document.querySelectorAll('#live .live-image-resize').length };
})()
