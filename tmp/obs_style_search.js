(() => {
  const styles = [...document.querySelectorAll('style')].map(s=>s.textContent).join('\n');
  const i = styles.indexOf('tab-header-container');
  // find nearest border-bottom before/after
  let seg = styles.slice(Math.max(0,i-300), i+500);
  return seg;
})()