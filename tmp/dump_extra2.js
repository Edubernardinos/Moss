(async () => {
  const out = [];
  const box = (el) => {
    const r = el.getBoundingClientRect();
    const cs = getComputedStyle(el);
    return [Math.round(r.x), Math.round(r.y), Math.round(r.width), Math.round(r.height)].join(',') +
      ' pad=' + cs.padding + ' mar=' + cs.margin + ' fs=' + cs.fontSize + ' lh=' + cs.lineHeight +
      ' disp=' + cs.display + ' color=' + cs.color + ' op=' + cs.opacity + ' gap=' + cs.gap;
  };
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

  // breadcrumb
  const par = document.querySelector('.view-header-title-parent');
  if (par) {
    out.push('PARENT ' + box(par));
    [...par.children].forEach((c) => out.push('  <' + c.className + '> ' + box(c) + ' text=[' + c.textContent + ']'));
  }
  const t = document.querySelector('.workspace-split.mod-root .view-header-title');
  if (t) out.push('TITLE ' + box(t) + ' text=[' + t.textContent + ']');

  // status segments
  document.querySelectorAll('.status-bar-item').forEach((it, i) => {
    if (getComputedStyle(it).display === 'none') return;
    out.push('SBITEM[' + i + '] ' + box(it));
    [...it.querySelectorAll('.status-bar-item-segment, .status-bar-item-icon')].forEach((s) => {
      out.push('  <' + s.className + '> ' + box(s) + ' text=[' + (s.textContent || '').slice(0, 30) + ']');
    });
  });

  // right + root leaves
  const rl = document.querySelector('.workspace-split.mod-right-split .workspace-tabs:first-child .workspace-leaf');
  if (rl) out.push('rightTopLeaf ' + box(rl));
  const rlc = document.querySelector('.workspace-split.mod-right-split .workspace-tabs:first-child .workspace-leaf-content');
  if (rlc) out.push('rightTopLeafContent ' + box(rlc));
  const cal = document.querySelector('.workspace-split.mod-right-split .workspace-tabs:last-child .workspace-leaf');
  if (cal) out.push('calLeaf ' + box(cal));
  const rootLeaf = document.querySelector('.workspace-split.mod-root .workspace-leaf');
  if (rootLeaf) out.push('rootLeaf ' + box(rootLeaf));
  const rootTabs = document.querySelector('.workspace-split.mod-root .workspace-tabs');
  if (rootTabs) out.push('rootTabs ' + box(rootTabs));
  const sphere = document.querySelector('.workspace-split.mod-left-split .workspace-tabs:last-of-type');
  if (sphere) out.push('sphereTabs ' + box(sphere));

  // expand first folder, measure, restore
  const ft = document.querySelector('.nav-folder-title');
  if (ft) {
    const wasCollapsed = ft.closest('.nav-folder').classList.contains('is-collapsed');
    out.push('folder wasCollapsed=' + wasCollapsed + ' [' + ft.textContent + ']');
    ft.click();
    await sleep(400);
    const ch = document.querySelector('.nav-folder.is-expanded > .nav-folder-children, .nav-folder:not(.is-collapsed) > .nav-folder-children');
    if (ch) {
      out.push('CHILDREN ' + box(ch));
      const f = ch.querySelector('.nav-file-title');
      if (f) {
        out.push('  childFile ' + box(f));
        const c = f.querySelector('.nav-file-title-content');
        if (c) out.push('    content ' + box(c));
        const tag = f.querySelector('.nav-file-tag');
        if (tag) out.push('    tag ' + box(tag));
      }
      const sub = ch.querySelector('.nav-folder-title');
      if (sub) out.push('  subFolderTitle ' + box(sub));
    } else {
      out.push('CHILDREN none — classes: ' + (ft.parentElement ? ft.parentElement.className : '?'));
    }
    if (wasCollapsed) { ft.click(); await sleep(400); }
    out.push('restored, collapsed=' + ft.closest('.nav-folder').classList.contains('is-collapsed'));
  }
  return out.join('\n');
})()
