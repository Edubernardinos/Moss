(async () => {
  const input = document.querySelector('#link-input');
  input.value = 'example.com/teste';
  input.dispatchEvent(new Event('input', { bubbles: true }));
  document.querySelector('#link-ok').click();
  await new Promise((res) => setTimeout(res, 500));
  const a = document.querySelector('#live a.external-link');
  return {
    modalHidden: document.querySelector('#link-modal').hidden,
    link: a ? { href: a.getAttribute('href'), text: a.textContent, cls: a.className } : null,
  };
})()
