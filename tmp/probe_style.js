(() => {
  const out = [];
  const probe = (label, el) => {
    if (!el) { out.push(label + ' :: none'); return; }
    const cs = getComputedStyle(el);
    out.push(label + ' :: border=[' + cs.border + '] top=[' + cs.borderTop + '] rad=' + cs.borderRadius +
      ' bg=' + cs.backgroundColor + ' color=' + cs.color + ' before=' + getComputedStyle(el, '::before').content +
      ' beforeBg=' + getComputedStyle(el, '::before').backgroundColor + ' beforeBd=' + getComputedStyle(el, '::before').border +
      ' beforeW=' + getComputedStyle(el, '::before').width);
  };
  probe('navFolder', document.querySelector('.nav-folder'));
  probe('navFile', document.querySelector('.nav-file'));
  probe('folderTitle', document.querySelector('.nav-folder-title'));
  probe('fileTitle', document.querySelector('.nav-file-title'));
  probe('children', document.querySelector('.nav-folder-children'));
  probe('navFiles', document.querySelector('.nav-files-container'));
  const ch = document.querySelector('.nav-folder-children');
  if (ch) {
    const b = getComputedStyle(ch, '::before');
    out.push('children::before content=' + b.content + ' pos=' + b.position + ' left=' + b.left + ' top=' + b.top +
      ' w=' + b.width + ' h=' + b.height + ' bl=' + b.borderLeft + ' bg=' + b.backgroundColor);
  }
  const ci = document.querySelector('.nav-folder-title .collapse-icon');
  if (ci) {
    const b = getComputedStyle(ci, '::before');
    out.push('collapseIcon::before content=' + b.content.slice(0, 120) + ' w=' + b.width + ' h=' + b.height + ' disp=' + b.display);
    out.push('collapseIcon html=' + ci.outerHTML.slice(0, 300));
  }
  const tag = document.querySelector('.nav-file-tag');
  if (tag) out.push('fileTag html=' + tag.outerHTML + ' :: ' + getComputedStyle(tag).cssText.slice(0, 0) + ' bg=' + getComputedStyle(tag).backgroundColor + ' color=' + getComputedStyle(tag).color + ' fs=' + getComputedStyle(tag).fontSize + ' pad=' + getComputedStyle(tag).padding + ' rad=' + getComputedStyle(tag).borderRadius + ' bd=' + getComputedStyle(tag).border);
  return out.join('\n');
})()
