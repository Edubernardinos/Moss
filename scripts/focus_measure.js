(async () => {
  const port = process.argv[2] || 9222;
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
  await send('Page.bringToFront');
  await new Promise((res) => setTimeout(res, 600));
  const out = await send('Runtime.evaluate', { expression: `(() => { const a = document.querySelector('.workspace-split.mod-root .workspace-tab-header.is-active'); const ti = a && a.querySelector('.workspace-tab-header-inner-title'); return JSON.stringify({bodyCls:document.body.className, tabCls:a&&a.className, color:ti&&getComputedStyle(ti).color, focused:document.hasFocus()}); })()`, returnByValue: true });
  console.log(out.result.value);
  process.exit(0);
})().catch((e) => { console.error(e.message); process.exit(1); });
