(() => {
  const tabs = [...document.querySelectorAll('#tabs .workspace-tab-header')];
  const R = (e) => {
    const r = e.getBoundingClientRect();
    return { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height), cy: +(r.y + r.height / 2).toFixed(1) };
  };
  return JSON.stringify(tabs.map((t) => {
    const i = t.querySelector('.workspace-tab-header-inner');
    const ti = t.querySelector('.workspace-tab-header-inner-title');
    const cb = t.querySelector('.workspace-tab-header-inner-close-button');
    const st = getComputedStyle(ti);
    const sc = getComputedStyle(cb);
    const si = getComputedStyle(i);
    return {
      al: t.getAttribute('aria-label'),
      tab: R(t),
      inner: R(i),
      title: R(ti),
      close: R(cb),
      titleFs: st.fontSize,
      titleLh: st.lineHeight,
      titleMar: st.margin,
      titlePad: st.padding,
      titleAlignSelf: st.alignSelf,
      innerAlign: si.alignItems,
      innerH: si.height,
      closeTop: sc.top,
      closeTransform: sc.transform,
      closePos: sc.position,
      closeW: sc.width,
      closeH: sc.height,
      closePad: sc.padding,
      closeRight: sc.right,
      closeOpacity: sc.opacity,
    };
  }), null, 1);
})()
