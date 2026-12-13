(() => {
  const root = document.querySelector('.workspace-split.mod-root');
  const leaf = root && root.querySelector('.workspace-leaf');
  const content = root && root.querySelector('.workspace-leaf-content[data-type="markdown"]');
  const header = root && root.querySelector('.view-header');
  const view = root && root.querySelector('.view-content');
  const pick = (el, props) => { if (!el) return null; const s = getComputedStyle(el); const o = {}; for (const p of props) o[p] = s[p]; const r = el.getBoundingClientRect(); o.rect = [Math.round(r.x), Math.round(r.y), Math.round(r.width), Math.round(r.height)]; return o; };
  return JSON.stringify({
    root: pick(root, ['backgroundColor']),
    leaf: pick(leaf, ['backgroundColor','padding','margin','border']),
    content: pick(content, ['backgroundColor','padding','margin','border','borderRadius']),
    header: pick(header, ['backgroundColor','padding','margin','border','borderRadius','height']),
    view: pick(view, ['backgroundColor','padding','margin','border']),
  });
})()
