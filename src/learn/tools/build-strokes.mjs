// Writes src/learn/strokes/data.json: outlines and medians for every character the game draws.
// Run: node src/learn/tools/build-strokes.mjs   (after adding characters to glyphs.json)
// Source: hanzi-writer-data (Make Me a Hanzi, Arphic Public License). Change made here: y is flipped so the
// character sits in a 0..1024 box with y pointing down, and numbers are rounded.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
const root = fileURLToPath(new URL('../../../', import.meta.url));
// The curriculum list, so this lane does not wait for content. glyphs.json adds anything newer.
const CURRICULUM = '日月山水人口大小火木林明我你好女子妈爸是不很家们一二三两个吃喝米茶鱼有要吗马羊鸟狗手目耳心猫只爱看门车上下来去在中国学文回今天年生雨雪风的了会想和' + '亻父巴宀豕尔乞八囗玉相禾云白勺彐彳艮犭句苗' + '灵汉';
const glyphs = JSON.parse(readFileSync(root + 'src/content/data/glyphs.json', 'utf8')).map((g) => g.id);
const flip = (d) => {
  let isX = true;
  return d.replace(/-?\d+(\.\d+)?|[A-Z]/gi, (tok) => {
    if (/[A-Z]/i.test(tok)) { if (!'MLQCZ'.includes(tok)) throw new Error('Unexpected path command ' + tok); isX = true; return tok; }
    const v = Math.round(isX ? +tok : 900 - +tok); isX = !isX; return String(v);
  }).replace(/\s*([MLQCZ])\s*/g, '$1');
};
const out = {}, missing = [];
for (const c of new Set([...CURRICULUM, ...glyphs])) {
  const f = `${root}node_modules/hanzi-writer-data/${c}.json`;
  if ([...c].length !== 1 || !existsSync(f)) { missing.push(c); continue; }
  const d = JSON.parse(readFileSync(f, 'utf8'));
  out[c] = { s: d.strokes.map(flip), m: d.medians.map((m) => m.map(([x, y]) => [Math.round(x), Math.round(900 - y)])) };
}
writeFileSync(root + 'src/learn/strokes/data.json', '{\n' + Object.entries(out).map(([k, v]) => `${JSON.stringify(k)}:${JSON.stringify(v)}`).join(',\n') + '\n}\n');
console.log(Object.keys(out).length, 'characters', missing.length ? 'missing: ' + missing.join(' ') : '');
