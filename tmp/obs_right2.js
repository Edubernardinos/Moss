(() => {
  const rs = document.querySelector('.mod-right-split');
  const leaf = rs.querySelector('.workspace-leaf-content[data-type="markdown"]');
  const vh = leaf.querySelector('.view-header');
  const vc = leaf.querySelector('.view-content');
  const mp = leaf.querySelector('.markdown-preview-view');
  const cs = (el) => el ? getComputedStyle(el) : null;
  const r = (el) => { const b = el.getBoundingClientRect(); return [Math.round(b.x), Math.round(b.y), Math.round(b.width), Math.round(b.height)]; };
  const btn = leaf.querySelector('.leaf-periodic-button');
  return JSON.stringify({
    vhRect: r(vh), vhBg: cs(vh).backgroundColor, vhDisplay: cs(vh).display, vhPos: cs(vh).position,
    vcRect: r(vc), vcBg: cs(vc).backgroundColor,
    mpRect: r(mp), mpBg: cs(mp).backgroundColor, mpPos: cs(mp).position,
    btn: btn ? { text: btn.textContent, rect: r(btn) } : null,
    first: mp.innerHTML.slice(0, 500)
  });
})()
