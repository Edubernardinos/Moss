(() => {
  const vhs = [...document.querySelectorAll('.view-header')];
  const vh = vhs.find(v => v.querySelector('.view-header-title') && v.querySelector('.view-header-title').textContent.trim() === 'Aula 7');
  if (!vh) return 'no vh';
  const out = [];
  const add = (label, el) => { if (!el) return; const r = el.getBoundingClientRect(); out.push(label + ' :: ' + [Math.round(r.x), Math.round(r.y), Math.round(r.width), Math.round(r.height)].join(',')); };
  add('viewHeader', vh);
  const left = vh.querySelector('.view-header-left');
  add('left', left);
  const nav = vh.querySelector('.view-header-nav-buttons');
  add('nav', nav);
  const btns = nav ? [...nav.querySelectorAll('.clickable-icon')] : [];
  btns.forEach((b,i)=>add('navBtn'+i, b));
  const titleCont = vh.querySelector('.view-header-title-container');
  add('titleContainer', titleCont);
  const parent = vh.querySelector('.view-header-title-parent');
  add('titleParent', parent);
  const title = vh.querySelector('.view-header-title');
  add('title', title);
  const actions = vh.querySelector('.view-actions');
  add('actions', actions);
  const abtns = actions ? [...actions.querySelectorAll('.clickable-icon')] : [];
  abtns.forEach((b,i)=>add('actionBtn'+i, b));
  // computed styles
  const cs = getComputedStyle(vh);
  out.push('viewHeader padding=' + cs.padding + ' gap=' + cs.gap + ' minHeight=' + cs.minHeight);
  const csa = getComputedStyle(actions);
  out.push('actions gap=' + csa.gap + ' margin-left=' + csa.marginLeft);
  return out.join('\n');
})()