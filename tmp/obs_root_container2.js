(() => {
  const containers = [...document.querySelectorAll('.workspace-tab-header-container')];
  const c = containers[2];
  const out = [];
  const add = (label, el) => {
    if (!el) { out.push(label+' :: none'); return; }
    const r = el.getBoundingClientRect();
    const svg = el.querySelector('svg') || (el.tagName==='svg'?el:null);
    const sr = svg ? svg.getBoundingClientRect() : null;
    out.push(label + ' :: el ' + Math.round(r.width)+'x'+Math.round(r.height) + ' svg ' + (sr?Math.round(sr.width)+'x'+Math.round(sr.height):'none'));
  };
  add('newTab', c.querySelector('.workspace-tab-header-new-tab'));
  add('tabList', c.querySelector('.workspace-tab-header-tab-list'));
  const icons = [...c.querySelectorAll('.clickable-icon')];
  icons.forEach((ic,i)=>{ const s=ic.querySelector('svg'); const r=s?s.getBoundingClientRect():null; const er=ic.getBoundingClientRect(); out.push('clickableIcon'+i+' el '+Math.round(er.width)+'x'+Math.round(er.height)+' svg '+(r?Math.round(r.width)+'x'+Math.round(r.height):'none')); });
  // tabs
  [...c.querySelectorAll('.workspace-tab-header')].forEach((t,i)=>{
    const ic = t.querySelector('.workspace-tab-header-inner-icon svg');
    const r = ic ? ic.getBoundingClientRect() : null;
    out.push('tab'+i+' iconSvg ' + (r?Math.round(r.width)+'x'+Math.round(r.height):'none'));
  });
  return out.join('\n');
})()