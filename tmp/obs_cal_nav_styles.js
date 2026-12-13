(() => {
  const cal = document.querySelector('.calendar');
  const nav = cal.parentElement.querySelector('.nav');
  const title = nav.querySelector('.title');
  const month = nav.querySelector('.month');
  const year = nav.querySelector('.year');
  const arrow = nav.querySelector('.arrow');
  const reset = nav.querySelector('.reset-button');
  const rightNav = nav.querySelector('.right-nav');
  const cs = (el) => el ? getComputedStyle(el) : null;
  const pick = (el, props) => { const s = cs(el); const o = {}; for (const p of props) o[p] = s ? s[p] : null; return o; };
  const r = (el) => { const b = el.getBoundingClientRect(); return [Math.round(b.x), Math.round(b.y), Math.round(b.width), Math.round(b.height)]; };
  return JSON.stringify({
    nav: pick(nav, ['display','alignItems','justifyContent','padding','height','margin','fontSize']),
    navRect: r(nav),
    title: pick(title, ['fontSize','fontWeight','color','letterSpacing']),
    month: pick(month, ['fontSize','fontWeight','color']),
    year: pick(year, ['fontSize','fontWeight','color']),
    arrow: pick(arrow, ['width','height','color','padding','margin']),
    arrowRect: r(arrow),
    reset: pick(reset, ['width','height','color','padding','margin']),
    resetRect: r(reset),
    rightNav: pick(rightNav, ['display','alignItems','gap']),
  });
})()
