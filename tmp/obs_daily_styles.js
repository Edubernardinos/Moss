(() => {
  const rs = document.querySelector('.mod-right-split');
  const leaf = rs.querySelector('.workspace-leaf-content[data-type="markdown"]');
  const mp = leaf.querySelector('.markdown-preview-view');
  const title = leaf.querySelector('.inline-title');
  const h2 = leaf.querySelector('.markdown-preview-view h2');
  const p = leaf.querySelector('.markdown-preview-view p');
  const cs = (el) => el ? getComputedStyle(el) : null;
  const pick = (el, props) => { const s = cs(el); const o = {}; for (const p of props) o[p] = s ? s[p] : null; return o; };
  return JSON.stringify({
    mp: pick(mp, ['padding','fontSize','lineHeight','color','backgroundColor','maxWidth','margin','minHeight']),
    title: pick(title, ['fontSize','fontWeight','color','margin','lineHeight']),
    h2: pick(h2, ['fontSize','fontWeight','color','margin','paddingBottom','borderBottom']),
    p: pick(p, ['fontSize','lineHeight','color','margin']),
  });
})()
