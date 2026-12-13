const http = require('http');
http.get('http://127.0.0.1:9222/json/list', (res) => {
  let data = '';
  res.on('data', c => data += c);
  res.on('end', () => {
    const pages = JSON.parse(data);
    const page = pages.find(p => p.type === 'page');
    const ws = new WebSocket(page.webSocketDebuggerUrl);
    ws.onopen = () => {
      ws.send(JSON.stringify({ id: 1, method: 'Runtime.evaluate', params: { expression: "document.getElementById('theme-style') ? document.getElementById('theme-style').textContent.length : -1" } }));
      ws.send(JSON.stringify({ id: 2, method: 'Runtime.evaluate', params: { expression: "document.body.className" } }));
      ws.send(JSON.stringify({ id: 3, method: 'Runtime.evaluate', params: { expression: "getComputedStyle(document.body).getPropertyValue('--background-primary')" } }));
    };
    ws.onmessage = (e) => {
      const d = JSON.parse(e.data);
      console.log('ID', d.id, '=>', JSON.stringify(d.result && d.result.result && d.result.result.value));
    };
    setTimeout(() => { ws.close(); process.exit(0); }, 4000);
  });
});
setTimeout(() => process.exit(0), 8000);
