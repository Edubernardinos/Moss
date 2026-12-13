const fs = require('fs');
(async () => {
  const port = process.argv[2];
  const out = process.argv[3];
  const [x, y, width, height] = process.argv.slice(4, 8).map(Number);
  const scale = Number(process.argv[8] || 2);
  const r = await fetch('http://127.0.0.1:' + port + '/json');
  const targets = await r.json();
  const t = targets.filter((x) => x.type === 'page')[0];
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
  const shot = await send('Page.captureScreenshot', { format: 'png', clip: { x, y, width, height, scale } });
  fs.writeFileSync(out, Buffer.from(shot.data, 'base64'));
  console.log('ok', out);
  process.exit(0);
})().catch((e) => { console.error('erro', e.message); process.exit(1); });