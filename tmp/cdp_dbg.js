const http = require('http');
function getPage(cb){ http.get('http://127.0.0.1:9228/json/list',(res)=>{let d='';res.on('data',c=>d+=c);res.on('end',()=>cb(JSON.parse(d).find(p=>p.type==='page')));}); }
function sleep(ms){return new Promise(r=>setTimeout(r,ms));}
(async () => {
  const page = await new Promise((res)=>getPage(res));
  const ws = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((res)=>{ ws.onopen=res; });
  function send(msg){ ws.send(JSON.stringify(msg)); }
  function evalExpr(expr, id){ send({ id, method:'Runtime.evaluate', params:{ expression: expr, awaitPromise:true } }); }
  ws.onmessage = (e) => { const d=JSON.parse(e.data); console.log('MSG', d.id, JSON.stringify(d.result && d.result.result && d.result.result.value)); };
  console.log('--- debug before ---');
  evalExpr("window.vault.debug().then(v=>JSON.stringify(v))", 1);
  await sleep(1500);
  send({ id:10, method:'Input.dispatchKeyEvent', params:{ type:'keyDown', key:'F11', code:'F11', windowsVirtualKeyCode:122 } });
  await sleep(100);
  send({ id:11, method:'Input.dispatchKeyEvent', params:{ type:'keyUp', key:'F11', code:'F11', windowsVirtualKeyCode:122 } });
  await sleep(2000);
  console.log('--- debug during fs ---');
  evalExpr("window.vault.debug().then(v=>JSON.stringify(v))", 2);
  await sleep(1500);
  send({ id:12, method:'Input.dispatchKeyEvent', params:{ type:'keyDown', key:'F11', code:'F11', windowsVirtualKeyCode:122 } });
  await sleep(100);
  send({ id:13, method:'Input.dispatchKeyEvent', params:{ type:'keyUp', key:'F11', code:'F11', windowsVirtualKeyCode:122 } });
  await sleep(2000);
  console.log('--- debug after exit ---');
  evalExpr("window.vault.debug().then(v=>JSON.stringify(v))", 3);
  await sleep(1500);
  ws.close();
  process.exit(0);
})();
setTimeout(()=>process.exit(0),15000);