(async () => {
  const port = process.argv[2] || 9223;
  const key = process.argv[3] || 'n';
  const r = await fetch('http://127.0.0.1:' + port + '/json');
  const t = (await r.json()).filter((x) => x.type === 'page')[0];
  const ws = new WebSocket(t.webSocketDebuggerUrl);
  await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
  let id = 0;
  const send = (m, p = {}) => new Promise((res, rej) => {
    const i = ++id;
    const h = (e) => { const d = JSON.parse(e.data); if (d.id === i) { ws.removeEventListener('message', h); d.error ? rej(new Error(JSON.stringify(d.error))) : res(d.result); } };
    ws.addEventListener('message', h);
    ws.send(JSON.stringify({ id: i, method: m, params: p }));
  });
  await send('Input.dispatchKeyEvent', { type: 'keyDown', modifiers: 2, key, code: 'Key' + key.toUpperCase(), windowsVirtualKeyCode: key.toUpperCase().charCodeAt(0) });
  await send('Input.dispatchKeyEvent', { type: 'keyUp', modifiers: 2, key, code: 'Key' + key.toUpperCase(), windowsVirtualKeyCode: key.toUpperCase().charCodeAt(0) });
  await new Promise((res) => setTimeout(res, 400));
  const out = await send('Runtime.evaluate', { expression: `JSON.stringify({tabs:Array.from(document.querySelectorAll('.workspace-split.mod-root .workspace-tab-header')).map(x=>x.textContent.trim()), draft:!document.querySelector('#new-tab-view').hidden, picker:!document.querySelector('#open-note-modal').hidden})`, returnByValue: true });
  console.log(out.result.value);
  process.exit(0);
})().catch((e) => { console.error(e.message); process.exit(1); });
