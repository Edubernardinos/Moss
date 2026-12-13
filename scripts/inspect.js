const sel = process.argv[2];
const props = (process.argv[3]||'background-color,color,border,box-shadow,padding,display,width,height,position,overflow').split(',');
(async()=>{
 const r=await fetch('http://127.0.0.1:9223/json'); const ts=await r.json(); const t=ts.filter(x=>x.type==='page')[0];
 const ws=new WebSocket(t.webSocketDebuggerUrl); await new Promise((res,rej)=>{ws.onopen=res;ws.onerror=rej});
 let id=0; const send=(m,p={})=>new Promise((res,rej)=>{const i=++id;const h=e=>{const d=JSON.parse(e.data);if(d.id===i){ws.removeEventListener('message',h);d.error?rej(d.error):res(d.result)}};ws.addEventListener('message',h);ws.send(JSON.stringify({id:i,method:m,params:p}))});
 const expr=`(()=>{const el=document.querySelector(${JSON.stringify(sel)}); if(!el) return 'nao achou'; const c=getComputedStyle(el); const r=el.getBoundingClientRect(); return JSON.stringify({rect:{x:r.x,y:r.y,w:r.width,h:r.height}, styles: ${JSON.stringify(props)}.reduce((o,k)=>(o[k]=c.getPropertyValue(k),o),{})});})()`;
 const rr=await send('Runtime.evaluate',{expression:expr,returnByValue:true}); console.log(rr.result.value); process.exit(0);
})().catch(e=>{console.error(e);process.exit(1)});
