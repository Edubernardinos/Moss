(async () => {
  const a = document.querySelector('#live a.internal-link');
  if (!a) return 'no link';
  a.click();
  await new Promise((res) => setTimeout(res, 600));
  return {
    crumb: document.querySelector('#crumb-title')?.textContent,
    activeTab: document.querySelector('.workspace-tab-header.is-active .workspace-tab-header-inner-title')?.textContent,
  };
})()
