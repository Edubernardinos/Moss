(() => {
  const nav = document.querySelector('.nav-buttons-container');
  if (!nav) return 'no nav';
  const btns = [...nav.querySelectorAll('.clickable-icon')];
  return btns.map((b,i)=>{
    const svg = b.querySelector('svg');
    const r = svg?svg.getBoundingClientRect():null;
    const er = b.getBoundingClientRect();
    return 'btn'+i+': el '+Math.round(er.width)+'x'+Math.round(er.height)+' svg '+(r?Math.round(r.width)+'x'+Math.round(r.height):'none');
  }).join('\n');
})()