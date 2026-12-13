(() => {
  const t = document.querySelector('.mod-root .workspace-tab-header.is-active') || document.querySelector('#tabs .workspace-tab-header');
  const R = (e) => {
    const r = e.getBoundingClientRect();
    return { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height), cy: +(r.y + r.height / 2).toFixed(1) };
  };
  const q = (s) => t.querySelector(s);
  const i = q('.workspace-tab-header-inner');
  const ti = q('.workspace-tab-header-inner-title');
  const cb = q('.workspace-tab-header-inner-close-button');
  const svg = cb ? cb.querySelector('svg') : null;
  const st = getComputedStyle(ti);
  const sc = cb ? getComputedStyle(cb) : null;
  return JSON.stringify({
    tab: R(t),
    inner: R(i),
    title: R(ti),
    close: cb ? R(cb) : null,
    svg: svg ? R(svg) : null,
    titleFs: st.fontSize,
    titleLh: st.lineHeight,
    titleMar: st.margin,
    titlePad: st.padding,
    closeTop: sc ? sc.top : null,
    closeRight: sc ? sc.right : null,
    closeTransform: sc ? sc.transform : null,
    closePad: sc ? sc.padding : null,
    closeW: sc ? sc.width : null,
    closeH: sc ? sc.height : null,
    closeOpacity: sc ? sc.opacity : null,
    closeMargin: sc ? sc.margin : null,
  }, null, 1);
})()
