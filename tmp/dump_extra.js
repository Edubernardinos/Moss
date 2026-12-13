(() => {
  const out = [];
  const tc = document.querySelector('.workspace-split.mod-root .view-header-title-container');
  if (tc) out.push('TC: ' + tc.outerHTML.slice(0, 1200));
  const sb = document.querySelector('.status-bar');
  if (sb) out.push('SB: ' + sb.outerHTML.slice(0, 2000));
  const g = document.querySelector('.gemini-ask-btn, [aria-label*="Gemini"]');
  if (g) out.push('GEM: ' + g.outerHTML.slice(0, 300) + ' :: ' + JSON.stringify(g.getBoundingClientRect()));
  const cont = document.querySelector('.workspace-split.mod-root .workspace-tab-header-container');
  if (cont) out.push('CONTPAD: ' + getComputedStyle(cont).padding + ' :: ' + JSON.stringify(cont.getBoundingClientRect()));
  const inner = document.querySelector('.workspace-split.mod-root .workspace-tab-header-container-inner');
  if (inner) out.push('INNER: pad=' + getComputedStyle(inner).padding + ' mar=' + getComputedStyle(inner).margin + ' gap=' + getComputedStyle(inner).gap + ' :: ' + JSON.stringify(inner.getBoundingClientRect()));
  return out.join('\n\n');
})()
