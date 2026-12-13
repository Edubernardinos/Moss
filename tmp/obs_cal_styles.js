(() => {
  const cal = document.querySelector('.calendar');
  const leaf = cal.closest('.workspace-leaf-content');
  const vc = leaf.querySelector('.view-content');
  const th = cal.querySelector('th');
  const td = cal.querySelector('td');
  const day = cal.querySelector('.day');
  const today = cal.querySelector('.day.today');
  const hasNote = cal.querySelector('.day.has-note');
  const dot = cal.querySelector('.dot');
  const container = cal.parentElement;
  const cs = (el) => el ? getComputedStyle(el) : null;
  const pick = (el, props) => { const s = cs(el); const o = {}; for (const p of props) o[p] = s ? s[p] : null; return o; };
  return JSON.stringify({
    leaf: pick(leaf, ['padding','backgroundColor','border','borderRadius']),
    vc: pick(vc, ['padding','backgroundColor','border','borderRadius']),
    container: pick(container, ['padding','backgroundColor','border','borderRadius','margin']),
    cal: pick(cal, ['width','height','borderCollapse','borderSpacing','backgroundColor','color','fontFamily','fontSize','tableLayout']),
    th: pick(th, ['padding','fontSize','fontWeight','letterSpacing','textTransform','color','borderBottom','borderRight','textAlign','height']),
    td: pick(td, ['padding','border','borderRight','borderBottom','width','height','textAlign','verticalAlign']),
    day: pick(day, ['width','height','fontSize','fontWeight','color','borderRadius','backgroundColor','display','alignItems','justifyContent','position']),
    today: today ? pick(today, ['color','backgroundColor','border','borderRadius','fontWeight']) : null,
    hasNote: hasNote ? pick(hasNote, ['color','backgroundColor']) : null,
    dot: dot ? pick(dot, ['width','height','color','margin']) : null,
    dotContainer: pick(cal.querySelector('.dot-container'), ['display','gap','height','marginTop','justifyContent']),
  });
})()
