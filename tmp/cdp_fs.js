const http = require('http');
function getPage(cb){ http.get('http://127.0.0.1:9226/json/list',(res)=>{let d='';res.on('data',c=>d+=c);res.on('end',()=>cb(JSON.parse(d).find(p=>p.type==='page')));}); }
function sleep(ms){return new Promise(r=>setTimeout(r,ms));}
(async () => {
  const page = await new Promise((res)=>getPage(res));
  const ws = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((res)=>{ ws.onopen=res; });
  function send(msg){ ws.send(JSON.stringify(msg)); }
  function evalExpr(expr, id){ send({ id, method:'Runtime.evaluate', params:{ expression: expr, awaitPromise:true } }); }
  // listen
  ws.onmessage = (e) => { const d=JSON.parse(e.data); console.log('MSG', d.id, JSON.stringify(d.result && d.result.result && d.result.result.value, d.exceptionDetails)); };
  // baseline click maximize
  console.log('--- baseline maximize click ---');
  evalExpr("document.getElementById('win-max').click(); 'clicked'", 1);
  await sleep(1500);
  // F11 down/up
  console.log('--- F11 down ---');
  send({ id:10, method:'Input.dispatchKeyEvent', params:{ type:'keyDown', key:'F11', code:'F11', windowsVirtualKeyCode:122 } });
  await sleep(100);
  send({ id:11, method:'Input.dispatchKeyEvent', params:{ type:'keyUp', key:'F11', code:'F11', windowsVirtualKeyCode:122 } });
  await sleep(2000);
  console.log('--- F11 again to exit ---');
  send({ id:12, method:'Input.dispatchKeyEvent', params:{ type:'keyDown', key:'F11', code:'F11', windowsVirtualKeyCode:122 } });
  await sleep(100);
  send({ id:13, method:'Input.dispatchKeyEvent', params:{ type:'keyUp', key:'F11', code:'F11', windowsVirtualKeyCode:122 } });
  await sleep(2000);
  console.log('--- maximize click after exit ---');
  evalExpr("try { document.getElementById('win-max').click(); 'clicked-ok'; } catch(e){ 'ERR:'+e.message; }", 2);
  await sleep(2000);
  ws.close();
  process.exit(0);
})();
