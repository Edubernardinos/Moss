(() => {
  const vhs = [...document.querySelectorAll('.view-header')];
  const vh = vhs.find(v => v.querySelector('.view-header-title') && v.querySelector('.view-header-title').textContent.trim() === 'Aula 7');
  const out = [];
  const add = (label, el) => {
    if (!el) return;
    const r = el.getBoundingClientRect();
    const cs = getComputedStyle(el);
    const svg = el.querySelector('svg');
    const sr = svg ? svg.getBoundingClientRect() : null;
    out.push(label + ' :: el ' + Math.round(r.width)+'x'+Math.round(r.height) + ' svg ' + (sr?Math.round(sr.width)+'x'+Math.round(sr.height):'none') + ' fontSize=' + cs.fontSize);
  };
  // nav buttons
  const nav = vh.querySelector('.view-header-nav-buttons');
  [...nav.querySelectorAll('.clickable-icon')].forEach((b,i)=>add('navBtn'+i,b));
  // actions
  const actions = vh.querySelector('.view-actions');
  [...actions.querySelectorAll('.clickable-icon')].forEach((b,i)=>add('actionBtn'+i,b));
  // top tab header icons
  const tabHeader = document.querySelector('.workspace-tab-header-container');
  // gemini? obsidian doesn't have gemini. skip
  // tab headers
  const tabs = [...document.querySelectorAll('.workspace-tab-header')];
  tabs.slice(0,3).forEach((t,i)=>{
    const icon = t.querySelector('.workspace-tab-header-inner-icon svg');
    const r = icon ? icon.getBoundingClientRect() : null;
    out.push('tab'+i+' icon svg ' + (r?Math.round(r.width)+'x'+Math.round(r.height):'none'));
  });
  // sidebar toggle
  const st = document.querySelector('.sidebar-toggle-button .clickable-icon svg, .sidebar-toggle-button-icon');
  if (st) { const r=st.getBoundingClientRect(); out.push('sidebarToggle svg ' + Math.round(r.width)+'x'+Math.round(r.height)); }
  return out.join('\n');
})()