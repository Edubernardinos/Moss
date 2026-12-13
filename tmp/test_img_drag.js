(async () => {
  const boxes = Array.from(document.querySelectorAll('#live .live-image'));
  const box = boxes[1];
  const target = document.querySelector('#live .live-paragraph');
  if (!box || !target) return 'missing';
  const dt = new DataTransfer();
  box.dispatchEvent(new DragEvent('dragstart', { bubbles: true, cancelable: true, dataTransfer: dt }));
  const r = target.getBoundingClientRect();
  target.dispatchEvent(new DragEvent('dragover', { bubbles: true, cancelable: true, dataTransfer: dt, clientY: r.top + 3 }));
  target.dispatchEvent(new DragEvent('drop', { bubbles: true, cancelable: true, dataTransfer: dt, clientY: r.top + 3 }));
  box.dispatchEvent(new DragEvent('dragend', { bubbles: true, cancelable: true, dataTransfer: dt }));
  await new Promise((res) => setTimeout(res, 500));
  const order = Array.from(document.querySelectorAll('#live > .live-block')).map((b) => b.dataset.type === 'image' ? b.dataset.raw : b.textContent.slice(0, 12));
  return order;
})()
