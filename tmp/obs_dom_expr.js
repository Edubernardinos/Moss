(() => {
  const out = [];
  // top tab header container
  const th = document.querySelector('.workspace-tab-header-container');
  out.push('TABHEADER: ' + (th ? th.outerHTML.slice(0, 400) : 'none'));
  // view header
  const vh = document.querySelector('.view-header');
  out.push('VIEWHEADER: ' + (vh ? vh.outerHTML.slice(0, 800) : 'none'));
  return out.join('\n');
})()