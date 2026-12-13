(async () => {
  const out = [];
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const cs = (el) => {
    const s = getComputedStyle(el);
    const b = getComputedStyle(el, '::before');
    const a = getComputedStyle(el, '::after');
    return 'bd=[' + s.border + '] top=[' + s.borderTop + '] bot=[' + s.borderBottom + '] left=[' + s.borderLeft + '] right=[' + s.borderRight +
      '] rad=' + s.borderRadius + ' bg=' + s.backgroundColor + ' bgImg=' + s.backgroundImage.slice(0, 80) +
      ' outline=' + s.outline + ' shadow=' + s.boxShadow.slice(0, 80) +
      ' | ::before content=' + b.content + ' bd=[' + b.border + '] bl=[' + b.borderLeft + '] bgImg=' + b.backgroundImage.slice(0, 60) + ' pos=' + b.position + ' left=' + b.left + ' top=' + b.top + ' w=' + b.width + ' h=' + b.height +
      ' | ::after content=' + a.content + ' bd=[' + a.border + '] bgImg=' + a.backgroundImage.slice(0, 60);
  };

  // root file pill (visible)
  const nf = document.querySelector('.nav-file');
  if (nf) {
    out.push('navFileWrapper ' + cs(nf));
    const t = nf.querySelector('.nav-file-title');
    if (t) out.push('navFileTitle ' + cs(t) + ' html=' + t.outerHTML.slice(0, 400));
  }
  // folder pill
  const fo = document.querySelector('.nav-folder');
  if (fo) out.push('navFolder ' + cs(fo));

  // expand first folder
  const ft = document.querySelector('.nav-folder-title');
  const wasCollapsed = ft && ft.closest('.nav-folder').classList.contains('is-collapsed');
  if (wasCollapsed) { ft.click(); await sleep(900); }
  const folder = ft.closest('.nav-folder');
  const ch = folder.querySelector('.nav-folder-children');
  if (ch) {
    out.push('children ' + cs(ch));
    const f = ch.querySelector('.nav-file');
    if (f) {
      out.push('childFileWrapper ' + cs(f));
      const t = f.querySelector('.nav-file-title');
      if (t) out.push('childFileTitle ' + cs(t));
    }
    const ft2 = ch.querySelector('.nav-folder-title');
    if (ft2) out.push('childFolderTitle ' + cs(ft2));
  } else out.push('children MISSING');
  if (wasCollapsed) { ft.click(); await sleep(600); }
  out.push('restored=' + (ft && !ft.closest('.nav-folder').classList.contains('is-collapsed') ? 'EXPANDED!' : 'collapsed'));
  return out.join('\n');
})()
