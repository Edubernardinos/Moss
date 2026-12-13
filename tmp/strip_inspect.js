(() => {
  const x = 330, y = 60;
  const el = document.elementFromPoint(x, y);
  const chain = [];
  let n = el;
  for (let i = 0; n && i < 8; i++, n = n.parentElement) {
    const s = getComputedStyle(n);
    const r = n.getBoundingClientRect();
    chain.push({
      tag: n.tagName, cls: n.className, id: n.id,
      rect: [Math.round(r.x), Math.round(r.y), Math.round(r.width), Math.round(r.height)],
      bg: s.backgroundColor, padding: s.padding, margin: s.margin, border: s.borderTop, overflow: s.overflow,
    });
  }
  const header = document.querySelector('.workspace-split.mod-root .view-header');
  const hr = header ? header.getBoundingClientRect() : null;
  const leaf = document.querySelector('.workspace-split.mod-root .workspace-leaf');
  const lr = leaf ? leaf.getBoundingClientRect() : null;
  const lcs = leaf ? getComputedStyle(leaf) : null;
  return JSON.stringify({ chain, headerRect: hr && [hr.x, hr.y, hr.width, hr.height], leafRect: lr && [lr.x, lr.y, lr.width, lr.height], leafBg: lcs && lcs.backgroundColor, leafPadding: lcs && lcs.padding, leafMargin: lcs && lcs.margin });
})()
