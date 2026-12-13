(() => {
  const cal = document.querySelector('table.calendar');
  const th = cal.querySelector('th');
  const td = cal.querySelector('td');
  const day = cal.querySelector('.day');
  const today = cal.querySelector('.day.today');
  const dot = cal.querySelector('.dot');
  const cs = (el) => el ? getComputedStyle(el) : null;
  const pick = (el, props) => { const s = cs(el); const o = {}; for (const p of props) o[p] = s ? s[p] : null; return o; };
  const r = (el) => { const b = el.getBoundingClientRect(); return [Math.round(b.x), Math.round(b.y), Math.round(b.width), Math.round(b.height)]; };
  return JSON.stringify({
    cal: pick(cal, ['width','height','borderCollapse','borderSpacing','backgroundColor','color','fontSize']),
    calRect: r(cal),
    th: pick(th, ['padding','fontSize','fontWeight','letterSpacing','textTransform','color','borderBottom','borderRight','textAlign','height']),
    td: pick(td, ['padding','border','width','height','textAlign','verticalAlign']),
    day: pick(day, ['width','height','fontSize','fontWeight','color','borderRadius','display','textAlign','padding','lineHeight']),
    today: today ? pick(today, ['color','fontWeight','backgroundColor','border']) : null,
    dot: dot ? pick(dot, ['width','height','color','margin']) : null,
  });
})()
