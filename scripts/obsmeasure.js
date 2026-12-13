const fs = require('fs');
(async () => {
  const r = await fetch('http://127.0.0.1:9222/json');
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

  
  
  await new Promise((res) => setTimeout(res, 1200));

  const expr = fs.readFileSync('tmp/measure_expr.js', 'utf8');
  const rr = await send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true });
  fs.writeFileSync('tmp/obs_measure.json', rr.result.value);
  fs.writeFileSync('tmp/obs_measure.json', rr.result.value); console.log(rr.result.value);
  process.exit(0);
})().catch((e) => { console.error('erro', e.message); process.exit(1); });
