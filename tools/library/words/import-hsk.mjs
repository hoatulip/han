// Reads the word and character levels from two MIT packages and writes tools/library/words/hsk.json. Run only when they change:
//   node tools/library/words/import-hsk.mjs <folder with hsk30/package and hsk3.1-syllabus/package>
// Levels and pinyin are facts of the official documents. Meanings are never taken from here: we write them.
import { readFileSync, writeFileSync } from 'node:fs';
import { splitPinyin } from './pinyin.mjs';
const root = process.argv[2];
const read = (p) => JSON.parse(readFileSync(`${root}/${p}`, 'utf8'));
const neu = read('hsk30/package/data/words-2025.json').entries, old = read('hsk30/package/data/words-2.0.json').entries;
const chars = read('hsk30/package/data/chars-2025.json').entries, writing = read('hsk30/package/data/writing-2025.json').entries;
const rows = read('hsk3.1-syllabus/package/vocabulary.json').flatMap((e) => (Array.isArray(e[0]) ? e : [e]));
const POS = { 名: 'n', 动: 'v', 形: 'adj', 副: 'adv', 数: 'num', 量: 'mw', 代: 'pron', 介: 'prep', 连: 'conj', 助: 'part', 叹: 'interj', 拟声: 'sound', 前缀: 'prefix', 后缀: 'suffix', 数量: 'num' };
const readings = {};
for (const [, lv, w, p, pos] of rows) {
  const level = lv === '7-9' ? 7 : Number(lv);
  let r;
  try { r = splitPinyin(p.split('/')[0], w); } catch (e) { if (level < 6) throw e; console.warn(e.message); continue; }
  const list = (readings[w] ??= []), same = list.find((x) => x.pinyin === r);
  const tags = pos.map((x) => { if (!POS[x]) console.warn('word class?', x, w); return POS[x] ?? x; });
  if (same) { same.level = Math.min(same.level, level); same.pos = [...new Set([...same.pos, ...tags])]; }
  else list.push({ pinyin: r, level, pos: tags });
}
const words = {};
for (const w of new Set([...Object.keys(neu), ...Object.keys(old)])) {
  const r = (readings[w] ?? []).sort((a, b) => a.level - b.level);
  words[w] = { ...(neu[w] ? { new: neu[w] } : {}), ...(old[w] ? { old: old[w] } : {}), ...(r.length ? { readings: r } : {}) };
}
const line = (o) => '{\n' + Object.entries(o).map(([k, v]) => `${JSON.stringify(k)}: ${JSON.stringify(v)}`).join(',\n') + '\n}';
writeFileSync(new URL('./hsk.json', import.meta.url), `{"sources": ["hsk30 0.1.0 (MIT)", "hsk3.1-syllabus 0.1.0 (MIT)"],\n"words": ${line(words)},\n"chars": ${JSON.stringify(chars)},\n"writing": ${JSON.stringify(writing)}}\n`);
console.log(Object.keys(words).length, 'words,', Object.keys(chars).length, 'characters');
