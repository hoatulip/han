// Writes src/art/generated/outlines.json: a compact subset of hanzi-writer-data for the art lane.
// Usage: node tools/art/glyph-subset.mjs     (reads ids from tools/art/ids.json)
// Format per id: [outline, medians]. Outline is one SVG path on a 0..512 grid, y down, in relative integers.
// Medians are simplified stroke centre lines on the same grid, flat [x,y,x,y...], in stroke order.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
const ids = [...JSON.parse(readFileSync('tools/art/ids.json', 'utf8')).join('')];
const S = 0.5, px = x => Math.round(x * S), py = y => Math.round((900 - y) * S);

function compact(paths) {
  let out = '', cx = 0, cy = 0;
  const n = v => (v < 0 ? '' : ' ') + v;
  for (const p of paths) {
    const t = p.match(/[MLQCZ]|-?\d+(\.\d+)?/g);
    let i = 0, cmd = '', last = '';
    while (i < t.length) {
      if (/[A-Z]/.test(t[i])) cmd = t[i++];
      if (cmd === 'Z') { out += 'z'; last = 'z'; continue; }
      const k = { M: 1, L: 1, Q: 2, C: 3 }[cmd];
      const q = []; for (let j = 0; j < k; j++) q.push([px(+t[i++]), py(+t[i++])]);
      if (cmd === 'M') { out += `M${q[0][0]}${n(q[0][1])}`; last = 'M'; }
      else {
        const s = q.map(([x, y]) => n(x - cx) + n(y - cy)).join('');
        const c = cmd.toLowerCase();
        out += last === c ? s : c + s.trimStart(); last = c;
      }
      [cx, cy] = q.at(-1);
    }
  }
  return out;
}
function rdp(p, e) {
  if (p.length < 3) return p;
  const [a, b] = [p[0], p.at(-1)], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
  let m = 0, k = 0;
  p.forEach((q, i) => { const d = Math.abs((b[0] - a[0]) * (a[1] - q[1]) - (a[0] - q[0]) * (b[1] - a[1])) / L; if (d > m) { m = d; k = i; } });
  return m < e ? [a, b] : [...rdp(p.slice(0, k + 1), e).slice(0, -1), ...rdp(p.slice(k), e)];
}
const out = {};
for (const id of ids) {
  const d = JSON.parse(readFileSync(`node_modules/hanzi-writer-data/${id}.json`, 'utf8'));
  out[id] = [compact(d.strokes), d.medians.map(m => rdp(m, 9).flatMap(([x, y]) => [px(x), py(y)]))];
}
mkdirSync('src/art/generated', { recursive: true });
const body = '{\n' + Object.entries(out).map(([k, v]) => `${JSON.stringify(k)}:${JSON.stringify(v)}`).join(',\n') + '\n}\n';
writeFileSync('src/art/generated/outlines.json', body);
console.log(ids.length, 'glyphs', (body.length / 1024).toFixed(0) + ' KB');
