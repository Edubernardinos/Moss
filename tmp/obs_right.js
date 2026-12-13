(() => {
  const rs = document.querySelector('.mod-right-split');
  if (!rs) return 'no right split';
  const leaf = rs.querySelector('.workspace-leaf-content[data-type="markdown"]') || rs.querySelector('.workspace-leaf-content');
  return JSON.stringify({
    rightSplitClass: rs.className,
    leafType: leaf && leaf.dataset.type,
    leafClass: leaf && leaf.className,
    header: leaf && leaf.querySelector('.view-header') && leaf.querySelector('.view-header').outerHTML.slice(0, 1200),
    contentClass: leaf && leaf.querySelector('.view-content') && leaf.querySelector('.view-content').className,
    markdownClass: leaf && leaf.querySelector('.markdown-preview-view') && leaf.querySelector('.markdown-preview-view').className,
  });
})()
