/* Clique direito real via CDP e verificação do menu de contexto. Uso: node tmp/cdp_rightclick.js <porta> <x> <y> */
async function main() {
  const port = process.argv[2];
  const x = +process.argv[3];
  const y = +process.argv[4];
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

  await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y });
  await sleep(60);
  await send('Input.dispatchMouseEvent', { type: 'mousePressed', x, y, button: 'right', clickCount: 1 });
  await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x, y, button: 'right', clickCount: 1 });
  await sleep(300);
  const info = await evalx(`(() => {
    const m = document.querySelector('#app-menu');
    if (!m || m.hidden) return JSON.stringify({ hidden: true });
    const r = m.getBoundingClientRect();
    return JSON.stringify({ hidden: false, x: r.x, y: r.y, w: r.width, h: r.height, items: [...m.querySelectorAll('.menu-item')].map((e) => e.textContent) });
  })()`);
  console.log(info);
  ws.close();
  process.exit(0);
}
main().catch((e) => { console.error('ERRO: ' + e.message); process.exit(1); });
