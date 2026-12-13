(() => {
  const rs = document.querySelector('.mod-right-split');
  const leaf = rs.querySelector('.workspace-leaf-content[data-type="markdown"]');
  const btn = leaf.querySelector('.leaf-periodic-button');
  const title = leaf.querySelector('.inline-title');
  const cs = (el) => el ? getComputedStyle(el) : null;
  const r = (el) => { const b = el.getBoundingClientRect(); return [Math.round(b.x), Math.round(b.y), Math.round(b.width), Math.round(b.height)]; };
  return JSON.stringify({
    btnParent: btn && btn.parentElement.className,
    btnPos: btn && cs(btn).position,
    btnRect: btn && r(btn),
    titleRect: title && r(title),
    titleFont: title && cs(title).fontSize,
    titleMargin: title && cs(title).margin,
    titleColor: title && cs(title).color,
    titleWeight: title && cs(title).fontWeight,
    previewPadding: cs(leaf.querySelector('.markdown-preview-view')).padding,
    previewMargin: cs(leaf.querySelector('.markdown-preview-view')).margin,
    previewWidth: cs(leaf.querySelector('.markdown-preview-view')).width,
    contentPadding: cs(leaf.querySelector('.view-content')).padding,
  });
})()
