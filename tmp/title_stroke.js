(() => {
  const active = document.querySelector('.workspace-split.mod-root .workspace-tab-header.is-active');
  const title = active && active.querySelector('.workspace-tab-header-inner-title');
  if (!title) return 'none';
  const s = getComputedStyle(title);
  const out = {};
  for (const p of ['color','webkitTextStrokeColor','webkitTextStrokeWidth','webkitTextFillColor','textShadow','filter','mixBlendMode','opacity','fontSynthesis','fontWeight','fontFamily']) out[p] = s[p];
  const parent = title.parentElement;
  const ps = getComputedStyle(parent);
  out.parentColor = ps.color; out.parentFilter = ps.filter; out.parentOpacity = ps.opacity; out.parentMix = ps.mixBlendMode;
  return JSON.stringify(out);
})()
