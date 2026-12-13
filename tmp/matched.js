/* Uso: node tmp/matched.js <porta> "<seletor>"  -> regras casadas (com background) do 1o elemento. */
const fs = require('fs');
async function main() {
  const port = process.argv[2];
  const sel = process.argv[3];
  const list = await (await fetch(`http://127.0.0.1:${port}/json`)).json();
  const page = list.find((t) => t.type === 'page' && !t.url.startsWith('devtools://'));
  const ws = new WebSocket(page.webSocketDebuggerUrl);
  let id = 0; const pending = new Map();
  ws.addEventListener('message', (ev) => {
    const m = JSON.parse(ev.data);
    if (m.id && pending.has(m.id)) { const { resolve, reject } = pending.get(m.id); pending.delete(m.id); m.error ? reject(new Error(m.error.message)) : resolve(m.result); }
  });
  await new Promise((res, rej) => { ws.addEventListener('open', res, { once: true }); ws.addEventListener('error', rej, { once: true }); });
  const send = (method, params = {}) => new Promise((resolve, reject) => { const i = ++id; pending.set(i, { resolve, reject }); ws.send(JSON.stringify({ id: i, method, params })); });

  await send('DOM.enable').catch(() => {});
  await send('CSS.enable').catch(() => {});
  const doc = await send('DOM.getDocument', { depth: -1 });
  const { nodeId } = await send('DOM.querySelector', { nodeId: doc.root.nodeId, selector: sel });
  if (!nodeId) { console.log('nao encontrado: ' + sel); process.exit(0); }
  const matched = await send('CSS.getMatchedStylesForNode', { nodeId });
  const out = [];
  const push = (rule, kind) => {
    if (!rule || !rule.style) return;
    const css = rule.style.cssText || '';
    if (process.env.ALL !== '1' && !/background/i.test(css)) return;
    out.push({ kind, sel: (rule.selectorList ? (rule.selectorList.selectors||[]).map(s=>s.selector).join(', ') : rule.selectorText || ''), css: css.slice(0, 900) });
  };
  for (const m of matched.matchedCSSRules || []) push(m.rule, 'matched');
  for (const m of matched.inherited || []) push(m.rule, 'inherited');
  const inline = (await send('DOM.getOuterHTML', { nodeId })).outerHTML.slice(0, 300);
  console.log(JSON.stringify({ selector: sel, inline, rules: out }, null, 1));
  ws.close(); process.exit(0);
}
main().catch((e) => { console.error('ERRO: ' + e.message); process.exit(1); });
