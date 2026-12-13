(() => {
  const rs = document.querySelector('.mod-right-split');
  const r = rs.getBoundingClientRect();
  return JSON.stringify({ w: Math.round(r.width), x: Math.round(r.x), win: window.innerWidth });
})()
