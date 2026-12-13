(() => {
  const root = document.querySelector('.workspace-split.mod-root');
  const tabs = root && root.querySelector('.workspace-tabs.mod-top');
  const tc = tabs && tabs.querySelector('.workspace-tab-container');
  const pick = (el) => { if (!el) return null; const s = getComputedStyle(el); const r = el.getBoundingClientRect(); return { bg: s.backgroundColor, rect: [Math.round(r.x), Math.round(r.y), Math.round(r.width), Math.round(r.height)], padding: s.padding, margin: s.margin }; };
  return JSON.stringify({ tabs: pick(tabs), tabContainer: pick(tc) });
})()
