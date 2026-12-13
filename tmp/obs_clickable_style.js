(() => {
  const el = document.querySelector('.clickable-icon');
  const svg = el ? el.querySelector('svg') : null;
  const cs = svg ? getComputedStyle(svg) : null;
  return JSON.stringify({ elWidth: cs?cs.width:'', elHeight:cs?cs.height:'', svgWidth: cs?cs.width:'', svgHeight:cs?cs.height:'', fontSize: cs?cs.fontSize:'' });
})()