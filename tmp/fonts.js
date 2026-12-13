(() => {
  const s = getComputedStyle(document.body);
  return JSON.stringify({
    fontInterface: s.getPropertyValue('--font-interface').trim(),
    fontText: s.getPropertyValue('--font-text').trim(),
    fontMonospace: s.getPropertyValue('--font-monospace').trim(),
    bodyFont: s.fontFamily,
  });
})()
