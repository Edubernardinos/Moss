(() => {
  const out = [];
  const dump = (label, root) => {
    out.push('=== ' + label + ' ===');
    const walk = (el, d) => {
      const cs = getComputedStyle(el);
      if (cs.display === 'none' || cs.visibility === 'hidden') {
        out.push('  '.repeat(d) + '<' + el.tagName.toLowerCase() + ' class="' + el.className + '"> HIDDEN');
        return;
      }
      const r = el.getBoundingClientRect();
      const svg = el.tagName === 'svg' ? null : el.querySelector(':scope > svg');
      let info = '  '.repeat(d) + '<' + el.tagName.toLowerCase() + (el.className ? ' class="' + String(el.className).slice(0, 70) + '"' : '') + '> ' +
        [Math.round(r.x), Math.round(r.y), Math.round(r.width), Math.round(r.height)].join(',') +
        ' pad=' + cs.padding + ' mar=' + cs.margin + ' disp=' + cs.display + ' op=' + cs.opacity;
      if (el.tagName === 'svg') info += ' SVGSIZE=' + cs.width + 'x' + cs.height;
      out.push(info);
      if (d > 6) return;
      for (const c of el.children) walk(c, d + 1);
    };
    walk(root, 0);
  };

  const rootC = [...document.querySelectorAll('.workspace-tab-header-container')].find((c) => c.querySelector('.workspace-tab-header-new-tab') || c.querySelector('.workspace-tab-header-tab-list'));
  if (rootC) dump('ROOT_TAB_HEADER', rootC);
  else out.push('no root container');

  const leftC = document.querySelector('.workspace-tab-header-container');
  if (leftC) dump('LEFT_TAB_HEADER', leftC);

  // aba de nota específica
  const nt = document.querySelector('.workspace-split.mod-root .workspace-tab-header');
  if (nt) dump('NOTE_TAB', nt);

  // ações do explorador
  const eb = document.querySelector('.nav-buttons-container');
  if (eb) dump('EXP_ACTIONS', eb);

  // view header da nota
  const vh = document.querySelector('.workspace-split.mod-root .view-header');
  if (vh) dump('VIEW_HEADER', vh);

  return out.join('\n');
})()
