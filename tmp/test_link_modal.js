(async () => {
  const menu = document.querySelector('#app-menu');
  menu.querySelector('.menu-item').click();
  await new Promise((res) => setTimeout(res, 300));
  return {
    modalHidden: document.querySelector('#link-modal').hidden,
    title: document.querySelector('#link-title').textContent,
    input: document.querySelector('#link-input').placeholder,
    results: Array.from(document.querySelectorAll('#link-result, .link-result')).slice(0, 5).map((x) => x.textContent),
  };
})()
