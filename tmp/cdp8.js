const http = require('http');
http.get('http://127.0.0.1:9225/json/list', (res) => {
  let data = '';
  res.on('data', c => data += c);
  res.on('end', () => {
    const page = JSON.parse(data).find(p => p.type === 'page');
    const ws = new WebSocket(page.webSocketDebuggerUrl);
    ws.onopen = () => {
      ws.send(JSON.stringify({ id: 1, method: 'Runtime.evaluate', params: { expression: "typeof state !== 'undefined' ? (state.dailyRel || 'NO_DAILY') : 'NO_STATE'" } }));
    };
    ws.onmessage = (e) => {
      const d = JSON.parse(e.data);
      console.log('DAILY:', JSON.stringify(d.result && d.result.result && d.result.result.value));
      setTimeout(() => { ws.close(); process.exit(0); }, 2000);
    };
    setTimeout(() => { ws.close(); process.exit(0); }, 6000);
  });
});
