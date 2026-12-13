/* Testa arrastar o primeiro arquivo para a pasta "Conteúdos" via drag&drop sintético real. Uso: node tmp/cdp_drag.js <porta> */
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
    if (r.exceptionDetails) throw new Error(JSON.stringify(r.exceptionDetails.exception?.description || r.exceptionDetails.text));
    return r.result.value;
  };

  // simula drag&drop com eventos sintéticos (DataTransfer real não é construível, mas o handler lê getData)
  const res = await evalx(`(async () => {
    const src = document.querySelector('.nav-file-title');
    const dst = [...document.querySelectorAll('.nav-folder-title')].find((e) => /Conte/.test(e.textContent));
    if (!src || !dst) return 'sem elementos: ' + !!src + ' ' + !!dst;
    const before = dst.closest('.nav-folder').querySelectorAll('.nav-file-title').length;
    const dt = new DataTransfer();
    dt.setData('text/plain', src.dataset.path);
    const opts = { bubbles: true, cancelable: true, dataTransfer: dt };
    src.dispatchEvent(new DragEvent('dragstart', opts));
    dst.dispatchEvent(new DragEvent('dragover', opts));
    dst.dispatchEvent(new DragEvent('drop', opts));
    src.dispatchEvent(new DragEvent('dragend', opts));
    await new Promise((r) => setTimeout(r, 800));
    const after = dst.closest('.nav-folder').querySelectorAll('.nav-file-title').length;
    const tree = await window.vault.tree();
    const conteudos = tree.find((n) => /Conte/.test(n.name));
    return JSON.stringify({ src: src.dataset.path, before, after, conteudosFiles: conteudos.children.filter((c) => !c.isDir).map((c) => c.path) });
  })()`);
  console.log(res);
  ws.close();
  process.exit(0);
}
main().catch((e) => { console.error('ERRO: ' + e.message); process.exit(1); });
