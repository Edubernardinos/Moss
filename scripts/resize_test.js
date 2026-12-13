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
  const info = JSON.parse(await evalJs(`(() => { const h = document.querySelector('#live .live-image-resize'); const r = h.getBoundingClientRect(); const img = document.querySelector('#live .live-image img'); return JSON.stringify({x:r.x+r.width/2,y:r.y+r.height/2,w:Math.round(img.getBoundingClientRect().width),raw:document.querySelector('#live .live-image').dataset.raw}); })()`));
  console.log('before', info);
  await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: info.x, y: info.y });
  await send('Input.dispatchMouseEvent', { type: 'mousePressed', x: info.x, y: info.y, button: 'left', clickCount: 1 });
  await new Promise((r) => setTimeout(r, 100));
  await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: info.x + 80, y: info.y + 20, button: 'left' });
  await new Promise((r) => setTimeout(r, 100));
  await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: info.x + 80, y: info.y + 20, button: 'left', clickCount: 1 });
  await new Promise((r) => setTimeout(r, 600));
  console.log('after', await evalJs(`(() => { const img = document.querySelector('#live .live-image img'); const box = document.querySelector('#live .live-image'); return JSON.stringify({w:Math.round(img.getBoundingClientRect().width),attr:img.getAttribute('width'),raw:box.dataset.raw}); })()`));
  process.exit(0);
})().catch((e) => { console.error('erro', e.message); process.exit(1); });
