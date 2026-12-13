(() => {
  const cal = document.querySelector('.calendar');
  const col = cal.querySelector('col.weekend');
  const th = cal.querySelector('th');
  const td = cal.querySelector('td');
  const cs = (el) => el ? getComputedStyle(el) : null;
  return JSON.stringify({
    colBg: col ? cs(col).backgroundColor : null,
    thBg: cs(th).backgroundColor,
    tdBg: cs(td).backgroundColor,
    thColor: cs(th).color,
    thBorder: cs(th).border,
  });
})()
