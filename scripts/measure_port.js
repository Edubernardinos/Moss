const fs = require('fs');
(async () => {
  const port = process.argv[2];
  const exprFile = process.argv[3];
  const out = process.argv[4];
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
  const expr = fs.readFileSync(exprFile, 'utf8');
  const rr = await send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true });
  const val = rr.result && rr.result.value;
  if (out) fs.writeFileSync(out, typeof val === 'string' ? val : JSON.stringify(val, null, 2));
  console.log(val);
  process.exit(0);
})().catch((e) => { console.error('erro', e.message); process.exit(1); });