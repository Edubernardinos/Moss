(() => {
  const cal = document.querySelector('#calendar');
  const leaf = cal.closest('.workspace-leaf-content');
  const vc = leaf.querySelector('.view-content');
  const th = cal.querySelector('th');
  const td = cal.querySelector('td');
  const day = cal.querySelector('.day');
  const cs = (el) => el ? getComputedStyle(el) : null;
  const pick = (el, props) => { const s = cs(el); const o = {}; for (const p of props) o[p] = s ? s[p] : null; return o; };
  const r = (el) => { const b = el.getBoundingClientRect(); return [Math.round(b.x), Math.round(b.y), Math.round(b.width), Math.round(b.height)]; };
  return JSON.stringify({
    leaf: pick(leaf, ['padding','backgroundColor','border','borderRadius']),
    vc: pick(vc, ['padding','backgroundColor','border','borderRadius']),
    cal: pick(cal, ['padding','margin','backgroundColor','borderRadius']),
    calRect: r(cal),
    th: pick(th, ['padding','fontSize','fontWeight','letterSpacing','textTransform','color','borderBottom','borderRight','textAlign','height']),
    td: pick(td, ['padding','border','borderRight','borderBottom','width','height','textAlign','verticalAlign']),
    day: pick(day, ['width','height','fontSize','fontWeight','color','borderRadius','backgroundColor','display','alignItems','justifyContent','position']),
  });
})()
