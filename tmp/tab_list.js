(() => {
  return JSON.stringify(Array.from(document.querySelectorAll('.workspace-tab-header')).map((el) => {
    const r = el.getBoundingClientRect();
    return {
      text: (el.textContent || '').trim().slice(0, 20),
      cls: el.className,
      parent: el.closest('.workspace-tabs') ? el.closest('.workspace-tabs').className : '',
      root: !!el.closest('.workspace-split.mod-root'),
      rect: [Math.round(r.x), Math.round(r.y), Math.round(r.width), Math.round(r.height)],
    };
  }));
})()
