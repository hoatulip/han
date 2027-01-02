// Step 1 of the character library: read the unpacked source packages and keep only the facts we use, in one reviewed file.
// Usage: node tools/library/hanzi/extract.mjs <folder with unpacked packages>   (each at <folder>/<name>/package)
// The result, sources/facts.json, is committed, so step 2 (build.mjs) runs without the packages.
import { readFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL, fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
const here = dirname(fileURLToPath(import.meta.url)); const root = join(here, '../../..'); const src = process.argv[2];
if (!src) { console.error('give the folder with the unpacked packages'); process.exit(2); }
const at = (p, f) => join(src, p, 'package', f);
const json = (p) => JSON.parse(readFileSync(p, 'utf8'));
const mod = (p) => import(pathToFileURL(p));
const hsk = (f) => json(at('hsk30', `data/${f}.json`)).entries;

const newChars = hsk('chars-2025'), newWrite = hsk('writing-2025'), newWords = hsk('words-2025'), oldWords = hsk('words-2.0'), t2s = hsk30t2s();
function hsk30t2s() { return json(at('hsk30', 'data/t2s.json')); }
const vocab = json(at('hsk3.1-syllabus', 'vocabulary.json')).map((e) => (Array.isArray(e[0]) ? e[0] : e));
const ccd = new Map(json(at('chinese-characters-decomposition', 'ccd.json')).rows.map((r) => [r[0], r]));
const rs = await mod(at('unicode-han-radical-stroke', 'index.mjs')), defs = await mod(at('unicode-han-definitions', 'index.mjs')), viet = await mod(at('unicode-vietnamese-readings', 'index.mjs'));
const { hanvietData: hv } = await mod(at('hanviet-pinyin-words', 'src/hanvietData.js'));
const pyChars = json(at('pypinyin', 'pinyin_dict.json')), pyPhrases = json(at('pypinyin', 'phrases_dict.json'));
const isHan = (c) => c >= '\u3400' && c <= '\u9fff';
const han = (s) => [...s].filter(isHan);

// ---- characters and levels
const oldChar = {};
for (const [w, l] of Object.entries(oldWords)) for (const c of han(w)) if (!(oldChar[c] <= l)) oldChar[c] = l;
const all = [...new Set([...Object.keys(newChars).filter((c) => newChars[c] <= 5), ...Object.keys(oldChar).filter((c) => oldChar[c] <= 5)])].sort();

// ---- words with the reading of every character
const MARK = { '̄': 1, '́': 2, '̌': 3, '̀': 4 };
export const plain = (p) => p.normalize('NFD').replace(/[\u0304\u0301\u030c\u0300]/g, '').normalize('NFC').toLowerCase();
const tone = (p) => { for (const c of p.normalize('NFD')) if (MARK[c]) return MARK[c]; return 0; };
const cands = (c) => (pyChars[String(c.codePointAt(0))] ?? '').split(',').filter(Boolean);
/** Split "duìbuqǐ" into one syllable for each character, by trying the known readings of each. Returns null when nothing fits. */
function align(word, pinyin) {
  const s = pinyin.replace(/[\s'’·\-]/g, '').toLowerCase(), cs = han(word);
  const go = (i, rest) => {
    if (i === cs.length) return rest === '' ? [] : null;
    if (cs[i] === '儿' && i && plain(rest).startsWith('r')) { const r = go(i + 1, rest.slice(1)); if (r) return ['r', ...r]; }
    const bases = [...new Set(cands(cs[i]).map(plain))].sort((a, b) => b.length - a.length);
    for (const b of bases) if (plain(rest).startsWith(b)) { const r = go(i + 1, rest.slice(b.length)); if (r) return [rest.slice(0, b.length), ...r]; }
    return null;
  };
  return go(0, s.normalize('NFC'));
}
const words = []; const odd = [];
const seen = new Set();
for (const [, lv, w, p] of vocab) {
  const l = lv === '7-9' ? 7 : Number(lv);
  if (!(newWords[w] <= 5) && !(oldWords[w] <= 5)) continue;
  for (const one of p.split('/')) {
    const key = w + one; if (seen.has(key)) continue; seen.add(key);
    const a = align(w, one); if (!a) { odd.push(`${w} ${one}`); continue; }
    words.push({ w, py: a, new: l, old: oldWords[w] ?? null, by: 'syllabus' });
  }
}
const have = new Set(words.map((x) => x.w));
for (const [w, l] of Object.entries(oldWords)) {
  if (l > 5 || have.has(w)) continue;
  const ph = pyPhrases[w]?.map((x) => x[0]) ?? han(w).map((c) => cands(c)[0]);
  words.push({ w, py: ph, new: newWords[w] ?? null, old: l, by: pyPhrases[w] ? 'pypinyin-phrase' : 'pypinyin-char' });
}
const missing = Object.keys(newWords).filter((w) => newWords[w] <= 5 && !have.has(w));

// ---- Vietnamese tone marks: older placement (hóa, hòa), as everywhere in the game
const older = (s) => { const d = s.normalize('NFD').replace(/(o)([ae])([\u0300\u0301\u0303\u0309\u0323])(?=$|\s)/g, '$1$3$2').replace(/(?<!q)(u)(y)([\u0300\u0301\u0303\u0309\u0323])(?=$|\s)/g, '$1$3$2'); return d.normalize('NFC'); };
const trad = {}; for (const [t, s] of Object.entries(t2s)) (trad[s] ??= []).push(t);

const chars = {};
for (const c of all) {
  const cp = c.codePointAt(0), r = rs.getRadicalStroke(cp), d = ccd.get(c);
  const hvc = {}; for (const t of [c, ...(trad[c] ?? [])]) { const e = hv[t]; if (!e) continue; for (const [p, list] of Array.isArray(e) ? [['*', e]] : Object.entries(e)) for (const x of list) { const k = older(x); ((hvc[p] ??= []).includes(k)) || hvc[p].push(k); } }
  chars[c] = {
    new: newChars[c] ?? null, old: oldChar[c] ?? null, write: newWrite[c] ?? null,
    strokes: json(join(root, 'node_modules/hanzi-writer-data', `${c}.json`)).strokes.length, unihanStrokes: rs.getTotalStrokes(cp),
    radical: r?.radical ?? null, trad: trad[c] ?? [], split: d && d[2] !== '一' && d[2] !== '*' ? [d[3], d[5]].filter(Boolean) : [], shape: d?.[2] ?? null,
    def: defs.getDefinition(cp) ?? '', hv: hvc, unihanViet: viet.getVietnameseReadings(cp),
  };
}
const radicals = {}; for (let n = 1; n <= 214; n++) radicals[n] = rs.getEquivalentIdeograph(rs.getRadicalCharacter(n).codePointAt(0));
const row = (o) => Object.entries(o).map(([k, v]) => `${JSON.stringify(k)}:${JSON.stringify(v)}`).join(',\n');
writeFileSync(join(here, 'sources/facts.json'), `{"chars":{\n${row(chars)}\n},\n"radicals":${JSON.stringify(radicals)},\n"words":[\n${words.map((w) => JSON.stringify(w)).join(',\n')}\n]}\n`);
console.log({ chars: all.length, words: words.length, odd, missing: missing.length, missingList: missing.slice(0, 20), strokeDiff: all.filter((c) => chars[c].strokes !== chars[c].unihanStrokes).map((c) => `${c}${chars[c].strokes}/${chars[c].unihanStrokes}`).join(' ') });
