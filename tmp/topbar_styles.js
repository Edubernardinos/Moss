(() => {
  const sels = ['.titlebar', '.app-container', '.workspace', '.workspace-split.mod-root', '.workspace-tabs.mod-top', '.workspace-tab-header-container', '.workspace-tab-header', '.workspace-tab-header-inner', '.workspace-tab-header-container-inner', '.workspace-tab-header-spacer', '.workspace-split.mod-left-split', '.workspace-split.mod-right-split', '.workspace-sidedock-vault-profile', 'body'];
  const out = {};
  for (const sel of sels) {
    const el = document.querySelector(sel);
    if (!el) { out[sel] = null; continue; }
    const cs = getComputedStyle(el);
    out[sel] = { bg: cs.backgroundColor, color: cs.color, border: cs.border, boxShadow: cs.boxShadow, height: cs.height, cls: el.className };
  }
  return JSON.stringify(out);
})()
