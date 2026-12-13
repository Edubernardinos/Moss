(() => {
  const out = [];
  const box = (el) => {
    const r = el.getBoundingClientRect();
    const cs = getComputedStyle(el);
    return [Math.round(r.x), Math.round(r.y), Math.round(r.width), Math.round(r.height)].join(',') +
      ' pad=' + cs.padding + ' mar=' + cs.margin + ' fs=' + cs.fontSize + ' disp=' + cs.display +
      ' op=' + cs.opacity + ' lh=' + cs.lineHeight + ' gap=' + cs.gap + ' jc=' + cs.justifyContent;
  };
  const svgInfo = (el) => {
    const svg = el.querySelector('svg');
    if (!svg) return ' nosvg';
    const r = svg.getBoundingClientRect();
    const cs = getComputedStyle(svg);
    return ' svg=' + Math.round(r.width) + 'x' + Math.round(r.height) + ' op=' + cs.opacity + ' ml=' + cs.marginLeft;
  };

  // nav header / actions
  const nh = document.querySelector('.nav-header');
  if (nh) out.push('navHeader :: ' + box(nh));
  const nb = document.querySelector('.nav-buttons-container');
  if (nb) {
    out.push('navButtons :: ' + box(nb));
    [...nb.children].forEach((c, i) => out.push('  act[' + i + '] ' + (c.getAttribute('aria-label') || '') + ' :: ' + box(c) + svgInfo(c)));
  }

  // nav files
  const nf = document.querySelector('.nav-files-container');
  if (nf) out.push('navFiles :: ' + box(nf));

  // first folder + file rows
  const folders = [...document.querySelectorAll('.nav-folder-title')].slice(0, 3);
  folders.forEach((f) => {
    out.push('folder[' + (f.getAttribute('data-path') || '') + '] :: ' + box(f) + svgInfo(f));
    const ind = f.querySelector('.collapse-indicator, .tree-item-icon');
    if (ind) out.push('  indicator :: ' + box(ind) + svgInfo(ind));
    const content = f.querySelector('.nav-folder-title-content, .tree-item-inner');
    if (content) out.push('  content :: ' + box(content));
  });
  const files = [...document.querySelectorAll('.nav-file-title')].slice(0, 3);
  files.forEach((f) => {
    out.push('file[' + (f.getAttribute('data-path') || '') + '] :: ' + box(f) + svgInfo(f));
    const content = f.querySelector('.nav-file-title-content, .tree-item-inner');
    if (content) out.push('  content :: ' + box(content));
    const icon = f.querySelector('svg');
    if (icon) out.push('  icon :: ' + box(icon));
  });

  // status bar
  const sb = document.querySelector('.status-bar');
  if (sb) {
    out.push('statusBar :: ' + box(sb) + ' bg=' + getComputedStyle(sb).backgroundColor);
    [...sb.querySelectorAll('.status-bar-item')].forEach((it, i) => {
      out.push('  item[' + i + '] :: ' + box(it) + ' bg=' + getComputedStyle(it).backgroundColor + ' rad=' + getComputedStyle(it).borderRadius + svgInfo(it));
    });
  }

  // view header of root note
  const vh = document.querySelector('.workspace-split.mod-root .view-header');
  if (vh) {
    out.push('viewHeader :: ' + box(vh));
    const tc = vh.querySelector('.view-header-title-container');
    if (tc) {
      out.push('titleContainer :: ' + box(tc));
      [...tc.children].forEach((c) => out.push('  child<' + c.tagName.toLowerCase() + ' class="' + c.className + '"> :: ' + box(c)));
    }
    [...vh.querySelectorAll('.clickable-icon')].forEach((c, i) => out.push('  vhIcon[' + i + '] ' + (c.getAttribute('aria-label') || '') + ' :: ' + box(c) + svgInfo(c)));
    const nav = vh.querySelector('.view-header-nav-buttons');
    if (nav) out.push('navButtonsView :: ' + box(nav));
  }

  // workspace-leaf / leaf-content
  const lc = document.querySelector('.workspace-split.mod-root .workspace-leaf-content');
  if (lc) out.push('leafContent :: ' + box(lc) + ' bg=' + getComputedStyle(lc).backgroundColor);
  const leaf = document.querySelector('.workspace-split.mod-root .workspace-leaf');
  if (leaf) out.push('leaf :: ' + box(leaf) + ' bg=' + getComputedStyle(leaf).backgroundColor + ' mar=' + getComputedStyle(leaf).margin + ' rad=' + getComputedStyle(leaf).borderRadius);

  // view-content
  const vc = document.querySelector('.workspace-split.mod-root .view-content');
  if (vc) out.push('viewContent :: ' + box(vc) + ' bg=' + getComputedStyle(vc).backgroundColor + ' mar=' + getComputedStyle(vc).margin);

  return out.join('\n');
})()
