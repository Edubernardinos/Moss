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
  const rects = JSON.parse(await evalJs(`JSON.stringify(['win-min','win-max','win-close'].map(id => { const r = document.getElementById(id).getBoundingClientRect(); return {id, x: r.x, y: r.y, w: r.width, h: r.height}; }))`));
  const b = rects[2];
  await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: b.x + b.w / 2, y: b.y + b.h / 2 });
  await new Promise((r) => setTimeout(r, 250));
  console.log('hover', await evalJs(`getComputedStyle(document.getElementById('win-close')).transform`));
  await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: 500, y: 500 });
  await new Promise((r) => setTimeout(r, 400));
  for (const x of rects) {
    console.log(x.id, await evalJs(`getComputedStyle(document.getElementById('${x.id}')).transform + ' ' + getComputedStyle(document.getElementById('${x.id}')).filter`));
  }
  process.exit(0);
})().catch((e) => { console.error('erro', e.message); process.exit(1); });
