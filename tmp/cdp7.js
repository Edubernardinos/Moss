const http = require('http');
http.get('http://127.0.0.1:9225/json/list', (res) => {
  let data = '';
  res.on('data', c => data += c);
  res.on('end', () => {
    const page = JSON.parse(data).find(p => p.type === 'page');
    const ws = new WebSocket(page.webSocketDebuggerUrl);
    ws.onopen = () => {
      ws.send(JSON.stringify({ id: 1, method: 'Runtime.evaluate', params: { expression: "getComputedStyle(document.body).getPropertyValue('--background-primary').trim()" } }));
      ws.send(JSON.stringify({ id: 2, method: 'Runtime.evaluate', params: { expression: "getComputedStyle(document.body).getPropertyValue('--background-secondary').trim()" } }));
      ws.send(JSON.stringify({ id: 3, method: 'Runtime.evaluate', params: { expression: "document.body.className" } }));
    };
    ws.onmessage = (e) => {
      const d = JSON.parse(e.data);
      console.log('ID', d.id, '=>', JSON.stringify(d.result && d.result.result && d.result.result.value));
    };
    setTimeout(() => { ws.close(); process.exit(0); }, 4000);
  });
});
