(() => {
  const containers = [...document.querySelectorAll('.workspace-tab-header-container')];
  return containers.map((c,i) => {
    const nt = c.querySelector('.workspace-tab-header-new-tab');
    const tl = c.querySelector('.workspace-tab-header-tab-list');
    const toggle = c.querySelector('.sidebar-toggle-button');
    return 'container'+i+': tabs='+c.querySelectorAll('.workspace-tab-header').length+' newTab='+(nt?'yes':'no')+' tabList='+(tl?'yes':'no')+' toggle='+(toggle?'yes':'no')+' width='+Math.round(c.getBoundingClientRect().width);
  }).join('\n');
})()