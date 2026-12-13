(() => {
  const out = [];
  const add = (label, el) => {
    if (!el) return;
    const r = el.getBoundingClientRect();
    const svg = el.querySelector('svg');
    const sr = svg ? svg.getBoundingClientRect() : null;
    out.push(label + ' :: el ' + Math.round(r.width)+'x'+Math.round(r.height) + ' svg ' + (sr?Math.round(sr.width)+'x'+Math.round(sr.height):'none'));
  };
  const hb = document.querySelector('#history-buttons');
  if (hb) [...hb.children].forEach((b,i)=>add('navBtn'+i,b));
  const va = document.querySelector('#view-actions');
  if (va) [...va.children].forEach((b,i)=>add('actionBtn'+i,b));
  // top tabs
  const tabs = [...document.querySelectorAll('.workspace-split.mod-root .workspace-tab-header')];
  tabs.forEach((t,i)=>{
    const svg = t.querySelector('.workspace-tab-header-inner-icon svg');
    const r = svg ? svg.getBoundingClientRect() : null;
    out.push('tab'+i+' icon svg ' + (r?Math.round(r.width)+'x'+Math.round(r.height):'none'));
  });
  // sidebar toggle
  const st = document.querySelector('#toggle-right .clickable-icon svg');
  if (st) { const r=st.getBoundingClientRect(); out.push('sidebarToggle svg ' + Math.round(r.width)+'x'+Math.round(r.height)); }
  // gemini button
  const g = document.querySelector('#gemini');
  if (g) { const r=g.getBoundingClientRect(); out.push('gemini :: ' + Math.round(r.width)+'x'+Math.round(r.height)); }
  // new tab
  const nt = document.querySelector('#new-tab');
  if (nt) { const r=nt.getBoundingClientRect(); const s=nt.querySelector('svg'); const sr=s?s.getBoundingClientRect():null; out.push('newTab :: el '+Math.round(r.width)+'x'+Math.round(r.height)+' svg '+(sr?Math.round(sr.width)+'x'+Math.round(sr.height):'none')); }
  // tab list
  const tl = document.querySelector('#tab-list-center');
  if (tl) { const r=tl.getBoundingClientRect(); const s=tl.querySelector('svg'); const sr=s?s.getBoundingClientRect():null; out.push('tabList :: el '+Math.round(r.width)+'x'+Math.round(r.height)+' svg '+(sr?Math.round(sr.width)+'x'+Math.round(sr.height):'none')); }
  return out.join('\n');
})()