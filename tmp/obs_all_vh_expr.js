(() => {
  return [...document.querySelectorAll('.view-header')].map((vh,i) => '### VH'+i+'\n'+vh.outerHTML).join('\n');
})()