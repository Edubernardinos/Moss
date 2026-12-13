(() => {
  const cal = document.querySelector('.calendar');
  const container = cal.parentElement;
  return container.outerHTML.slice(0, 1800);
})()
