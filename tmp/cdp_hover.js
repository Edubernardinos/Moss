/* Move o mouse sobre um elemento e mede (hover). Uso: node tmp/cdp_hover.js <porta> <seletor> */
async function main() {
  const port = process.argv[2];
  const sel = process.argv[3];
  const list = await (await fetch(`http://127.0.0.1:${port}/json`)).json();
  const page = list.find((t) => t.type === 'page' && !t.url.startsWith('devtools://'));
  const ws = new WebSocket(page.webSocketDebuggerUrl);
  let id = 0;
  const pending = new Map();
  ws.addEventListener('message', (ev) => {
    const m = JSON.parse(ev.data);
    if (m.id && pending.has(m.id)) {
      const { resolve, reject } = pending.get(m.id);
      pending.delete(m.id);
      m.error ? reject(new Error(m.error.message)) : resolve(m.result);
    }
  });
  await new Promise((res, rej) => {
    ws.addEventListener('open', res, { once: true });
    ws.addEventListener('error', rej, { once: true });
  });
  const send = (method, params = {}) =>
    new Promise((resolve, reject) => {
      const i = ++id;
      pending.set(i, { resolve, reject });
      ws.send(JSON.stringify({ id: i, method, params }));
    });
  const evalx = async (expression) => {
    const r = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
    if (r.exceptionDetails) throw new Error(JSON.stringify(r.exceptionDetails));
    return r.result.value;
  };
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

  const pos = await evalx(`(() => { const el = document.querySelector(${JSON.stringify(sel)}); if (!el) return null; const r = el.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; })()`);
  if (!pos) throw new Error('elemento nao encontrado');
  const measure = () =>
    evalx(`(() => { const el = document.querySelector(${JSON.stringify(sel)}); const s = getComputedStyle(el); return JSON.stringify({ hover: el.matches(':hover'), transform: s.transform, filter: s.filter, shadow: s.boxShadow.slice(0, 60) }); })()`);

  console.log('antes ', await measure());
  await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: pos.x, y: pos.y });
  await sleep(250);
  console.log('hover ', await measure());
  ws.close();
  process.exit(0);
}
main().catch((e) => { console.error('ERRO: ' + e.message); process.exit(1); });
