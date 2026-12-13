(() => {
  const cbs = [...document.querySelectorAll('.workspace-tab-header-inner-close-button')];
  return cbs.map((cb,i)=>{
    const svg = cb.querySelector('svg');
    const r = svg ? svg.getBoundingClientRect() : null;
    return 'cb'+i+': btn '+Math.round(cb.getBoundingClientRect().width)+'x'+Math.round(cb.getBoundingClientRect().height)+' svg '+(r?Math.round(r.width)+'x'+Math.round(r.height):'none')+' padding '+getComputedStyle(cb).padding;
  }).join('\n');
})()