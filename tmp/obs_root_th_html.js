(() => {
  const containers = [...document.querySelectorAll('.workspace-tab-header-container')];
  const rootTH = containers.find(c => c.querySelector('.workspace-tab-header-tab-list')) || containers[containers.length-1];
  return rootTH ? rootTH.outerHTML.slice(0, 1200) : 'none';
})()