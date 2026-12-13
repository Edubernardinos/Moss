(() => {
  const active = document.querySelector('.workspace-split.mod-root .workspace-tab-header.is-active');
  const inner = active ? active.querySelector('.workspace-tab-header-inner') : null;
  const title = active ? active.querySelector('.workspace-tab-header-inner-title') : null;
  const close = active ? active.querySelector('.workspace-tab-header-inner-close-button') : null;
  const cs = (el) => el ? getComputedStyle(el) : null;
  const pick = (el, props) => { const s = cs(el); const o = {}; for (const p of props) o[p] = s ? s[p] : null; return o; };
  const r = (el) => { if (!el) return null; const b = el.getBoundingClientRect(); return [Math.round(b.x), Math.round(b.y), Math.round(b.width), Math.round(b.height)]; };
  const props = ['backgroundColor','color','backgroundImage','border','borderTop','borderBottom','borderLeft','borderRight','borderRadius','boxShadow','height','width','padding','margin','fontSize','fontWeight','opacity'];
  return JSON.stringify({
    active: pick(active, props), activeRect: r(active),
    inner: pick(inner, ['backgroundColor','border','borderRadius','boxShadow','padding','height','margin']), innerRect: r(inner),
    title: pick(title, ['fontSize','fontWeight','color','padding','margin']), titleRect: r(title),
    close: pick(close, ['width','height','color','opacity','display']), closeRect: r(close),
  });
})()
