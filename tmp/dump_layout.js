(() => {
  const out = [];
  const box = (el) => {
    const r = el.getBoundingClientRect();
    const cs = getComputedStyle(el);
    return [Math.round(r.x), Math.round(r.y), Math.round(r.width), Math.round(r.height)].join(',') +
      ' pad=' + cs.padding + ' mar=' + cs.margin + ' flex=' + cs.flex + ' disp=' + cs.display + ' bd=' + cs.border;
  };
  const ls = document.querySelector('.workspace-split.mod-left-split');
  if (ls) {
    out.push('LEFT SPLIT children:');
    [...ls.children].forEach((c) => out.push('  <' + c.tagName.toLowerCase() + ' class="' + c.className + '"> ' + box(c)));
  }
  const rs = document.querySelector('.workspace-split.mod-right-split');
  if (rs) {
    out.push('RIGHT SPLIT children:');
    [...rs.children].forEach((c) => out.push('  <' + c.tagName.toLowerCase() + ' class="' + c.className + '"> ' + box(c)));
  }
  const rc = document.querySelector('.workspace-split.mod-right-split .workspace-tab-header-container');
  if (rc) out.push('rightContainer bg=' + getComputedStyle(rc).backgroundColor + ' pad=' + getComputedStyle(rc).padding);
  const root = document.querySelector('.workspace-split.mod-root');
  if (root) {
    out.push('ROOT children:');
    [...root.children].forEach((c) => out.push('  <' + c.tagName.toLowerCase() + ' class="' + c.className + '"> ' + box(c)));
  }
  const leaf = document.querySelector('.workspace-split.mod-left-split .workspace-leaf');
  if (leaf) out.push('leftLeaf ' + box(leaf));
  const lc = document.querySelector('.workspace-split.mod-left-split .workspace-leaf-content');
  if (lc) out.push('leftLeafContent ' + box(lc) + ' bg=' + getComputedStyle(lc).backgroundColor);
  const gem = document.querySelector('.gemini-ask-btn');
  if (gem) {
    const cs = getComputedStyle(gem);
    out.push('gem ' + box(gem) + ' fs=' + cs.fontSize + ' pad=' + cs.padding + ' mar=' + cs.margin + ' lh=' + cs.lineHeight + ' color=' + cs.color);
  }
  const cont = document.querySelector('.workspace-split.mod-root .workspace-tab-header-container');
  if (cont) out.push('rootCont pad=' + getComputedStyle(cont).padding + ' bg=' + getComputedStyle(cont).backgroundColor + ' ' + box(cont));
  const inner = document.querySelector('.workspace-split.mod-root .workspace-tab-header-container-inner');
  if (inner) out.push('rootInner pad=' + getComputedStyle(inner).padding + ' mar=' + getComputedStyle(inner).margin + ' gap=' + getComputedStyle(inner).gap + ' ' + box(inner));
  const st = document.querySelector('.status-bar');
  if (st) out.push('status color=' + getComputedStyle(st).color + ' bg=' + getComputedStyle(st).backgroundColor + ' h=' + getComputedStyle(st).height);
  const item = document.querySelector('.status-bar-item');
  if (item) out.push('statusItem color=' + getComputedStyle(item).color + ' lh=' + getComputedStyle(item).lineHeight + ' h=' + getComputedStyle(item).height + ' pad=' + getComputedStyle(item).padding + ' rad=' + getComputedStyle(item).borderRadius);
  const tc = document.querySelector('.workspace-split.mod-root .view-header-title-container');
  if (tc) {
    const cs = getComputedStyle(tc);
    out.push('titleCont h=' + cs.height + ' minh=' + cs.minHeight + ' pad=' + cs.padding + ' ai=' + cs.alignItems + ' ' + box(tc));
    const par = tc.querySelector('.view-header-title-parent');
    if (par) {
      out.push('parent ' + box(par) + ' html=' + par.outerHTML.slice(0, 400));
    }
  }
  return out.join('\n');
})()
