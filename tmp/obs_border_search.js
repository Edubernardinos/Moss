(() => {
  const styles = [...document.querySelectorAll('style,link')].map(s=>s.textContent||'').join('\n');
  // search for 2px near tab-header? Just return first occurrence context of 'border-bottom: 2px' or 'border-bottom:2px'
  let idx = styles.indexOf('border-bottom: 2px');
  if (idx < 0) idx = styles.indexOf('border-bottom:2px');
  if (idx < 0) return 'not found 2px';
  return styles.slice(Math.max(0,idx-200), idx+200);
})()