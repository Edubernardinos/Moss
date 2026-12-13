(() => {
  const R = (sel) => {
    const e = document.querySelector(sel);
    if (!e) return sel + ' :: FALTA';
    const r = e.getBoundingClientRect();
    return sel + ' :: ' + [r.x, r.y, r.width, r.height].map(Math.round).join(',');
  };
  return [
    '.markdown-preview-sizer',
    '.markdown-preview-view',
    '.workspace-leaf-content[data-type="markdown"] .view-content',
  ].map(R).join('\n');
})()
