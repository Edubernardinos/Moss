const fs = require('fs');
(async () => {
  const port = process.argv[2] || 9223;
  const out = process.argv[3] || 'shot.png';
  const r = await fetch('http://127.0.0.1:' + port + '/json');
  const targets = await r.json();
  const t = targets.filter((x) => x.type === 'page')[0];
  if (!t) throw new Error('sem pagina');
  const ws = new WebSocket(t.webSocketDebuggerUrl);
  await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
  let id = 0;
  const send = (m, p = {}) => new Promise((res, rej) => {
    const i = ++id;
    const h = (e) => {
      const d = JSON.parse(e.data);
      if (d.id === i) { ws.removeEventListener('message', h); d.error ? rej(new Error(JSON.stringify(d.error))) : res(d.result); }
    };
    ws.addEventListener('message', h);
    ws.send(JSON.stringify({ id: i, method: m, params: p }));
  });
  if (process.argv[4]) {
    const rr = await send('Runtime.evaluate', { expression: process.argv[4], returnByValue: true, awaitPromise: true });
    console.log('eval:', JSON.stringify(rr.result && rr.result.value));
  }
  const shot = await send('Page.captureScreenshot', { format: 'png', fromSurface: true, captureBeyondViewport: false });
  fs.writeFileSync(out, Buffer.from(shot.data, 'base64'));
  console.log('ok', out);
  process.exit(0);
})().catch((e) => { console.error('erro', e.message); process.exit(1); });
