(() => {
  const t = document.querySelector('#tabs .workspace-tab-header');
  const r = t.getBoundingClientRect();
  t.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, clientX: r.x + 40, clientY: r.y + 20 }));
  const menu = document.getElementById('app-menu');
  const items = [...menu.querySelectorAll('.menu-item')].map((b) => b.textContent);
  return JSON.stringify({ hidden: menu.hidden, items });
})()
