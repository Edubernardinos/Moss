/* Clique real via CDP Input + mede a animação de expansão de pasta. Uso: node tmp/cdp_click.js <porta> */
const fs = require('fs');

async function main() {
  const port = process.argv[2];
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

  // posição do primeiro título de pasta
  const pos = await evalx(`(() => { const el = document.querySelector('.nav-folder-title'); if (!el) return null; const r = el.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2, collapsed: el.closest('.nav-folder').classList.contains('is-collapsed') }; })()`);
  console.log('pos', JSON.stringify(pos));
  if (!pos) throw new Error('sem pasta');

  const click = async (x, y) => {
    await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y });
    await sleep(60);
    await send('Input.dispatchMouseEvent', { type: 'mousePressed', x, y, button: 'left', clickCount: 1 });
    await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x, y, button: 'left', clickCount: 1 });
  };

  const measure = () =>
    evalx(`(() => {
      const f = document.querySelector('.nav-folder');
      const ch = f.querySelector('.nav-folder-children');
      const t = f.querySelector('.nav-folder-title');
      const icon = f.querySelector('.collapse-icon');
      const icomputed = icon ? getComputedStyle(icon) : null;
      const svg = icon ? icon.querySelector('svg') : null;
      return JSON.stringify({
        folderClass: f.className,
        folderH: f.getBoundingClientRect().height,
        chH: ch ? ch.getBoundingClientRect().height : -1,
        chComputed: ch ? getComputedStyle(ch).height : 'none',
        chInline: ch ? ch.getAttribute('style') : null,
        chTransition: ch ? getComputedStyle(ch).transition : null,
        titleTransform: t ? getComputedStyle(t).transform : null,
        iconTransform: icomputed ? icomputed.transform : null,
        iconBeforeTransform: icon ? getComputedStyle(icon, '::before').transform : null,
        iconBeforeContent: icon ? getComputedStyle(icon, '::before').content.slice(0, 40) : null,
        svgDisplay: svg ? getComputedStyle(svg).display : null,
        nextSiblingY: f.nextElementSibling ? f.nextElementSibling.getBoundingClientRect().y : -1
      });
    })()`);

  console.log('ANTES  ', await measure());
  await click(pos.x, pos.y);
  for (const t of [80, 200, 400, 800, 1500]) {
    await sleep(t === 80 ? 80 : t - [80, 200, 400, 800, 1500][[80, 200, 400, 800, 1500].indexOf(t) - 1]);
    console.log('t=' + t + 'ms', await measure());
  }
  // restaurar
  await click(pos.x, pos.y);
  await sleep(800);
  console.log('DEPOIS ', await measure());
  ws.close();
  process.exit(0);
}
main().catch((e) => { console.error('ERRO: ' + e.message); process.exit(1); });
