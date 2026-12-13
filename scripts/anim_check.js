(async () => {
  const port = process.argv[2] || 9223;
  const r = await fetch('http://127.0.0.1:' + port + '/json');
  const targets = await r.json();
  const t = targets.filter((x) => x.type === 'page')[0];
  const ws = new WebSocket(t.webSocketDebuggerUrl);
  await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
  let id = 0;
  const send = (m, p = {}) => new Promise((res, rej) => {
    const i = ++id;
    const h = (e) => { const d = JSON.parse(e.data); if (d.id === i) { ws.removeEventListener('message', h); d.error ? rej(new Error(JSON.stringify(d.error))) : res(d.result); } };
    ws.addEventListener('message', h);
    ws.send(JSON.stringify({ id: i, method: m, params: p }));
  });
  const evalJs = async (expr) => (await send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true })).result.value;
  const b = JSON.parse(await evalJs(`(() => { const r = document.getElementById('win-min').getBoundingClientRect(); return JSON.stringify({x:r.x+r.width/2,y:r.y+r.height/2}); })()`));
  await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: b.x, y: b.y });
  await new Promise((r) => setTimeout(r, 300));
  console.log('hover', await evalJs(`(() => { const s = getComputedStyle(document.getElementById('win-min')); return s.transform + ' | ' + s.filter; })()`));
  await send('Input.dispatchMouseEvent', { type: 'mousePressed', x: b.x, y: b.y, button: 'left', clickCount: 1 });
  await new Promise((r) => setTimeout(r, 300));
  console.log('active', await evalJs(`(() => { const s = getComputedStyle(document.getElementById('win-min')); return s.transform + ' | ' + s.filter; })()`));
  await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: b.x, y: b.y, button: 'left', clickCount: 1 });
  await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: 500, y: 500 });
  await new Promise((r) => setTimeout(r, 400));
  console.log('rest', await evalJs(`(() => { const s = getComputedStyle(document.getElementById('win-min')); return s.transform + ' | ' + s.filter; })()`));
  process.exit(0);
})().catch((e) => { console.error('erro', e.message); process.exit(1); });
