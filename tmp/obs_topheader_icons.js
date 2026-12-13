(() => {
  const out = [];
  const add = (label, el) => {
    if (!el) return;
    const r = el.getBoundingClientRect();
    const svg = el.querySelector('svg') || (el.tagName==='svg'?el:null);
    const sr = svg ? svg.getBoundingClientRect() : null;
    out.push(label + ' :: el ' + Math.round(r.width)+'x'+Math.round(r.height) + ' svg ' + (sr?Math.round(sr.width)+'x'+Math.round(sr.height):'none'));
  };
  // top tab header container children
  const th = document.querySelector('.workspace-tab-header-container');
  // find new tab button and tab list button by aria-label? Obsidian uses .workspace-tab-header-new-tab and .workspace-tab-header-tab-list
  const nt = document.querySelector('.workspace-tab-header-new-tab');
  const tl = document.querySelector('.workspace-tab-header-tab-list');
  add('newTab', nt);
  add('tabList', tl);
  // sidebar toggle
  const st = document.querySelector('.sidebar-toggle-button');
  add('sidebarToggleBtn', st);
  const sti = st ? st.querySelector('svg') : null;
  if (sti) { const r=sti.getBoundingClientRect(); out.push('sidebarToggleSvg :: ' + Math.round(r.width)+'x'+Math.round(r.height)); }
  // clickable icons in tab header
  const icons = [...th.querySelectorAll('.clickable-icon')];
  icons.forEach((ic,i)=>{ const s=ic.querySelector('svg'); const r=s?s.getBoundingClientRect():null; out.push('clickableIcon'+i+' svg '+(r?Math.round(r.width)+'x'+Math.round(r.height):'none')+' el '+Math.round(ic.getBoundingClientRect().width)+'x'+Math.round(ic.getBoundingClientRect().height)); });
  // gemini doesn't exist in obsidian
  return out.join('\n');
})()