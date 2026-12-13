const fs = require('fs');
const d = JSON.parse(fs.readFileSync('tmp/obs_parts.json', 'utf8'));
function compact(html, name) {
  const out = [];
  const re = /<(button|div|span)[^>]*aria-label="([^"]*)"[^>]*>([\s\S]*?)<\/\1>/g;
  const svgs = html.match(/<svg[\s\S]*?<\/svg>/g) || [];
  const labels = [...html.matchAll(/aria-label="([^"]*)"/g)].map((m) => m[1]);
  const svgDetails = svgs.map((s) => {
    const cls = (s.match(/class="([^"]*)"/) || [])[1] || '';
    const inner = s.replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '').replace(/\s+/g, ' ').trim();
    return cls + ' :: ' + inner.slice(0, 240);
  });
  console.log('===== ' + name);
  console.log('labels: ' + JSON.stringify(labels));
  svgDetails.forEach((s) => console.log('  svg ' + s));
}
for (const k of ['mdHeader', 'explorerHeader', 'calHeader', 'statusBar', 'sideToggles']) {
  if (typeof d[k] === 'string' && d[k].length > 5) compact(d[k], k);
}
const t = d.titlebar;
console.log('===== titlebar text');
console.log(t.replace(/<svg[\s\S]*?<\/svg>/g, '[svg]').replace(/</g, '\n<').slice(0, 4000));
