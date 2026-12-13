(() => {
  const out = [];
  const line = (el, depth) => {
    const r = el.getBoundingClientRect();
    const cs = getComputedStyle(el);
    const cls = (typeof el.className === 'string' ? el.className : (el.className.baseVal || ''));
    out.push('  '.repeat(depth) + '<' + el.tagName.toLowerCase() + ' class="' + cls + '"> ' +
      [Math.round(r.x), Math.round(r.y), Math.round(r.width), Math.round(r.height)].join(',') +
      ' pad=' + cs.padding + ' mar=' + cs.margin + ' disp=' + cs.display + ' fs=' + cs.fontSize +
      ' lh=' + cs.lineHeight + ' ovf=' + cs.overflow + ' gap=' + cs.gap + ' bd=' + cs.border);
  };
  const walk = (el, depth, max) => {
    if (depth > max) return;
    line(el, depth);
    [...el.children].forEach((c) => walk(c, depth + 1, max));
  };

  out.push('=== ANCESTRAL nav-files-container ===');
  let el = document.querySelector('.nav-files-container');
  const chain = [];
  while (el && chain.length < 12) { chain.unshift(el); el = el.parentElement; }
  chain.forEach((a) => line(a, 0));

  out.push('');
  out.push('=== ARVORE nav-header (3 niveis) ===');
  const nh = document.querySelector('.nav-header');
  if (nh) walk(nh, 0, 3);

  out.push('');
  out.push('=== ARVORE nav-files-container (3 niveis) ===');
  const nf = document.querySelector('.nav-files-container');
  if (nf) walk(nf, 0, 3);

  out.push('');
  out.push('=== PRIMEIRA PASTA (4 niveis) ===');
  const f1 = document.querySelector('.nav-folder');
  if (f1) walk(f1, 0, 4);

  out.push('');
  out.push('=== PRIMEIRO ARQUIVO (3 niveis) ===');
  const a1 = document.querySelector('.nav-file');
  if (a1) walk(a1, 0, 3);

  return out.join('\n');
})()
