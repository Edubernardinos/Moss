(() => {
  const box = document.querySelector('.workspace-split.mod-root .workspace-leaf-content[data-type="markdown"] .view-content');
  const out = [];
  if (box) {
    for (const el of box.querySelectorAll('*')) {
      const r = el.getBoundingClientRect();
      if (r.width > 200 && r.height > 100 && out.length < 12) {
        const c = getComputedStyle(el);
        out.push(el.className + ' :: ' + [r.x, r.y, r.width, r.height].map(Math.round).join(',') + ' pad=' + c.padding + ' maxw=' + c.maxWidth + ' mar=' + c.margin);
      }
    }
  }
  const h = document.querySelector('.workspace-split.mod-root .markdown-preview-view h2, .workspace-split.mod-root h2');
  const hr = h ? h.getBoundingClientRect() : null;
  const p = document.querySelector('.workspace-split.mod-root .markdown-preview-view p, .workspace-split.mod-root p');
  const pr = p ? p.getBoundingClientRect() : null;
  return out.join('\n') + '\nH2 ' + (hr ? [hr.x, hr.y, hr.width].map(Math.round).join(',') : '-') + '\nP ' + (pr ? [pr.x, pr.y, pr.width].map(Math.round).join(',') : '-');
})()
