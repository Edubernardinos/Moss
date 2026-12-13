(() => {
  const active = document.querySelector('.mod-active.workspace-tab-header, .workspace-tab-header.is-active, .workspace-tab-header.mod-active');
  const all = Array.from(document.querySelectorAll('.workspace-tab-header'));
  const inactive = all.find((x) => x !== active);
  const cs = (el) => el ? getComputedStyle(el) : null;
  const pick = (el, props) => { const s = cs(el); const o = {}; for (const p of props) o[p] = s ? s[p] : null; return o; };
  const inner = active ? active.querySelector('.workspace-tab-header-inner') : null;
  const innerInactive = inactive ? inactive.querySelector('.workspace-tab-header-inner') : null;
  const r = (el) => { if (!el) return null; const b = el.getBoundingClientRect(); return [Math.round(b.x), Math.round(b.y), Math.round(b.width), Math.round(b.height)]; };
  const props = ['backgroundColor','color','border','borderTop','borderBottom','borderLeft','borderRight','borderRadius','boxShadow','height','width','padding','margin','fontSize','fontWeight','opacity'];
  return JSON.stringify({
    active: pick(active, props), activeRect: r(active),
    inactive: pick(inactive, props), inactiveRect: r(inactive),
    inner: pick(inner, ['backgroundColor','border','borderRadius','boxShadow','padding','height','margin']),
    innerInactive: pick(innerInactive, ['backgroundColor','border','borderRadius','boxShadow','padding','height','margin']),
  });
})()
