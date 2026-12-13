const fs = require('fs');
(async () => {
  const port = process.argv[2] || 9223;
  const target = process.argv[3] || '#win-max';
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
  const ev = async (expr) => {
    const rr = await send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true });
    return rr.result && rr.result.value;
  };
  const rect = await ev(`(()=>{const b=document.querySelector('${target}').getBoundingClientRect();return {x:b.x+b.width/2,y:b.y+b.height/2}})()`);
  console.log('rect', rect);
  await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: rect.x, y: rect.y });
  const hover = await ev(`(()=>{const b=document.querySelector('${target}');const cs=getComputedStyle(b);const before=cs.transform;return JSON.stringify({transform:before, bg:cs.backgroundColor})})()`);
  console.log('hover', hover);
  await send('Input.dispatchMouseEvent', { type: 'mousePressed', x: rect.x, y: rect.y, button: 'left', clickCount: 1 });
  const active = await ev(`(()=>{const b=document.querySelector('${target}');return getComputedStyle(b).transform})()`);
  console.log('active', JSON.stringify(active));
  await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: rect.x, y: rect.y, button: 'left', clickCount: 1 });
  await new Promise((res) => setTimeout(res, 600));
  console.log('state', await ev(`JSON.stringify({w:innerWidth,h:innerHeight,vis:document.visibilityState})`));
  process.exit(0);
})().catch((e) => { console.error('erro', e.message); process.exit(1); });
