(async () => {
  const out = [];
  const box = (el) => {
    const r = el.getBoundingClientRect();
    const cs = getComputedStyle(el);
    return [Math.round(r.x), Math.round(r.y), Math.round(r.width), Math.round(r.height)].join(',') +
      ' pad=' + cs.padding + ' mar=' + cs.margin + ' fs=' + cs.fontSize + ' lh=' + cs.lineHeight +
      ' disp=' + cs.display + ' color=' + cs.color + ' bd=' + cs.border + ' ovf=' + cs.overflow + ' ta=' + cs.textAlign;
  };
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

  // gemini full
  const gem = document.querySelector('.gemini-ask-btn');
  if (gem) out.push('GEMINI html=' + gem.outerHTML + '\nGEMINI box=' + box(gem) + ' jc=' + getComputedStyle(gem).justifyContent + ' ai=' + getComputedStyle(gem).alignItems);

  // root breadcrumb spans
  const par = document.querySelector('.workspace-split.mod-root .view-header-title-parent');
  if (par) {
    out.push('ROOTPARENT ' + box(par));
    [...par.children].forEach((c) => out.push('  <' + c.className + '> ' + box(c) + ' text=[' + c.textContent + ']'));
  }

  // right top leaf
  const rtabs = document.querySelector('.workspace-split.mod-right-split .workspace-tabs');
  if (rtabs) {
    out.push('rightTopTabs ' + box(rtabs));
    const lf = rtabs.querySelector('.workspace-leaf');
    if (lf) out.push('  leaf ' + box(lf));
    const lc = rtabs.querySelector('.workspace-leaf-content');
    if (lc) out.push('  leafContent ' + box(lc));
  }
  const cal = document.querySelector('.workspace-split.mod-right-split .workspace-tabs:last-child');
  if (cal) {
    out.push('calTabs ' + box(cal));
    const lc = cal.querySelector('.workspace-leaf-content');
    if (lc) out.push('  leafContent ' + box(lc));
  }

  // nav-files scrollbar width
  const nf = document.querySelector('.nav-files-container');
  if (nf) out.push('navFiles offset=' + nf.offsetWidth + ' client=' + nf.clientWidth + ' scrollW=' + nf.scrollWidth + ' clientH=' + nf.clientHeight + ' scrollH=' + nf.scrollHeight + ' ovf=' + getComputedStyle(nf).overflow);

  // expand first folder again, wait longer
  const ft = document.querySelector('.nav-folder-title');
  if (ft) {
    const wasCollapsed = ft.closest('.nav-folder').classList.contains('is-collapsed');
    if (wasCollapsed) { ft.click(); await sleep(1200); }
    const folder = ft.closest('.nav-folder');
    out.push('folder classes=' + folder.className + ' box=' + box(folder));
    const ch = folder.querySelector('.nav-folder-children');
    if (ch) {
      out.push('CHILDREN ' + box(ch) + ' offsetH=' + ch.offsetHeight + ' scrollH=' + ch.scrollHeight + ' computedH=' + getComputedStyle(ch).height + ' maxH=' + getComputedStyle(ch).maxHeight);
      const f = ch.querySelector('.nav-file-title');
      if (f) out.push('  childFile ' + box(f));
    }
    if (wasCollapsed) { ft.click(); await sleep(600); }
    out.push('restored collapsed=' + ft.closest('.nav-folder').classList.contains('is-collapsed'));
  }
  return out.join('\n');
})()
