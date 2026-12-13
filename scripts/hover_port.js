const fs = require('fs');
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
  const rects = await evalJs(`JSON.stringify(['win-min','win-max','win-close'].map(id => { const r = document.getElementById(id).getBoundingClientRect(); return {id, x: r.x, y: r.y, w: r.width, h: r.height}; }))`);
  const list = JSON.parse(rects);
  for (const b of list) {
    await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: b.x + b.w / 2, y: b.y + b.h / 2 });
    await new Promise((r) => setTimeout(r, 250));
    const style = await evalJs(`(() => { const e = document.getElementById('${b.id}'); const s = getComputedStyle(e); return JSON.stringify({ transform: s.transform, filter: s.filter, boxShadow: s.boxShadow }); })()`);
    console.log(b.id, style);
  }
  await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: 500, y: 500 });
  await new Promise((r) => setTimeout(r, 200));
  console.log('size before', await evalJs('window.innerWidth + "x" + window.innerHeight'));
  await evalJs(`document.getElementById('win-max').click()`);
  await new Promise((r) => setTimeout(r, 800));
  console.log('size after max', await evalJs('window.innerWidth + "x" + window.innerHeight'));
  await evalJs(`document.getElementById('win-max').click()`);
  await new Promise((r) => setTimeout(r, 800));
  console.log('size after restore', await evalJs('window.innerWidth + "x" + window.innerHeight'));
  process.exit(0);
})().catch((e) => { console.error('erro', e.message); process.exit(1); });
