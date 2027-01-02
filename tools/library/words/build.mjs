// Builds the word library from the hand-written lines in tools/library/words/src.
//   node tools/library/words/build.mjs            writes src/library/words/*.json and prints what is missing
//   node tools/library/words/build.mjs --check    writes nothing, fails when the files are not up to date
//   node tools/library/words/build.mjs --hv       lists Hán Việt readings that Unihan does not know (needs the npm package folder)
//
// One line is one word:   word|pinyin|measure words|theme|English|Vietnamese|Hán Việt|note English|note Vietnamese
//   pinyin may stay empty for HSK words; "a ~ b" gives the spoken form by hand; "还/huán" is a second reading of 还.
// In a set file:  "# id|title en|title vi|theme", "#! intro en|intro vi", "## id|title en|title vi", "=word" points to a word written elsewhere,
//   ">sentence|pinyin|English|Vietnamese|note English|note Vietnamese" is a phrase.
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { spoken, plain } from './pinyin.mjs';
const here = new URL('./', import.meta.url), out = new URL('../../../src/library/words/', import.meta.url);
const hsk = JSON.parse(readFileSync(new URL('hsk.json', here), 'utf8'));
const themes = JSON.parse(readFileSync(new URL('themes.json', here), 'utf8'));
const errors = [], words = new Map(), sets = [], phrases = [], order = [];
const isHan = (c) => /\p{Script=Han}/u.test(c);
const l10n = (en, vi, where) => { if (!en && !vi) return undefined; if (!en || !vi) errors.push(`${where}: a note needs both languages`); return { en, vi }; };
const says = (field, han, where) => {
  const [base, hand] = field.split('~').map((s) => s.trim());
  try { const s = hand || spoken(base, han); return { pinyin: base, ...(s && s !== base ? { spoken: s } : {}) }; } catch (e) { errors.push(`${where}: ${e.message}`); return { pinyin: base }; }
};

function addWord(line, where, theme) {
  const f = line.split('|').map((s) => s.trim());
  if (f.length < 6 || f.length > 9) return errors.push(`${where}: ${f.length} fields: ${line}`);
  const [id, py, mw, th, en, vi, hv = '', nen = '', nvi = ''] = f;
  const [han, second] = id.split('/'), h = hsk.words[han];
  if (words.has(id)) return errors.push(`${where}: ${id} is written twice, also in ${words.get(id).where}`);
  const reading = second ? h?.readings?.find((r) => r.pinyin === second) : h?.readings?.[0];
  if (second && !reading && !py) errors.push(`${where}: no reading ${second} for ${han}`);
  const pin = py || reading?.pinyin;
  if (!pin) return errors.push(`${where}: ${id} needs pinyin`);
  if (py && reading && plain(py.split('~')[0].trim()) !== plain(reading.pinyin)) errors.push(`${where}: ${id} is ${reading.pinyin} in the syllabus, not ${py}`);
  if (!en || !vi) errors.push(`${where}: ${id} lacks a meaning`);
  const t = th || theme;
  if (!themes[t]) errors.push(`${where}: ${id} has the unknown theme "${t}"`);
  const lv = second ? reading?.level : h?.new, old = second ? undefined : h?.old;
  const n = l10n(nen, nvi, `${where}: ${id}`);
  words.set(id, { where, w: {
    id, han, ...says(pin, han, `${where}: ${id}`),
    ...(reading?.pos?.length ? { pos: reading.pos } : {}), ...(mw ? { measure: mw.split(/\s+/) } : {}),
    meaning: { en, vi }, ...(hv ? { hanViet: hv } : {}), ...(n ? { note: n } : {}),
    chars: [...new Set([...han].filter(isHan))], ...(lv ? { hsk: lv } : {}), ...(old ? { hsk2: old } : {}),
    ...((lv ?? 9) > 5 && (old ?? 9) > 5 ? { outside: true } : {}), theme: t,
  } });
  order.push(id);
}

const dir = new URL('src/', here);
for (const name of readdirSync(dir).filter((f) => f.endsWith('.txt')).sort()) {
  let set, section, theme;
  readFileSync(new URL(name, dir), 'utf8').split('\n').forEach((raw, i) => {
    const line = raw.trim(), where = `${name}:${i + 1}`;
    if (!line || line.startsWith('//')) return;
    if (line.startsWith('##')) { const [id, en, vi] = line.slice(2).split('|').map((s) => s.trim()); section = { id, title: { en, vi }, words: [], phrases: [] }; set.sections.push(section); return; }
    if (line.startsWith('#!')) { const [en, vi] = line.slice(2).split('|').map((s) => s.trim()); set.intro = { en, vi }; return; }
    if (line.startsWith('#')) { const [id, en, vi, t] = line.slice(1).split('|').map((s) => s.trim()); theme = t; if (en) { set = { id, title: { en, vi }, sections: [] }; sets.push(set); } return; }
    if (line.startsWith('=')) { for (const id of line.slice(1).trim().split(/\s+/)) section.words.push(id); return; }
    if (line.startsWith('>')) {
      const [han, py, en, vi, nen = '', nvi = ''] = line.slice(1).split('|').map((s) => s.trim());
      if (!py || !en || !vi) return errors.push(`${where}: phrase not complete`);
      const id = `${set.id}-${section.id}-${String(section.phrases.length + 1).padStart(2, '0')}`, n = l10n(nen, nvi, where);
      phrases.push({ id, han, ...says(py, han, where), meaning: { en, vi }, ...(n ? { note: n } : {}), chars: [...new Set([...han].filter(isHan))] });
      section.phrases.push(id); return;
    }
    addWord(line, where, theme);
    if (section) section.words.push(line.split('|')[0].trim());
  });
}
for (const s of sets) for (const c of s.sections) for (const id of c.words) if (!words.has(id)) errors.push(`set ${s.id}/${c.id}: ${id} is not written yet`);

// Every syllable of a phrase must be a reading that the lists know for that character. Catches slips of the pen.
const known = {};
for (const [w, h] of Object.entries(hsk.words)) for (const r of h.readings ?? []) { const s = r.pinyin.split(' '); [...w].filter(isHan).forEach((c, i) => (known[c] ??= new Set()).add(s[i])); }
for (const { w } of words.values()) { const s = w.pinyin.split(' '); [...w.han].filter(isHan).forEach((c, i) => { if (w.outside && known[c] && !known[c].has(s[i])) errors.push(`${w.id}: ${c} as "${s[i]}"? lists have ${[...known[c]].join(' ')}`); (known[c] ??= new Set()).add(s[i]); }); }
for (const p of phrases) { const s = p.pinyin.split(' '); [...p.han].filter(isHan).forEach((c, i) => { const x = s[i]?.replace(/[,.?!:;]/g, ''); if (!known[c]?.has(x) && !known[c]?.has(x?.toLowerCase())) errors.push(`${p.id}: ${c} as "${x}"? known ${[...(known[c] ?? [])].join(' ')}`); }); }

const need = Object.entries(hsk.words).filter(([, h]) => (h.new ?? 9) <= 5 || (h.old ?? 9) <= 5);
const bucket = (w) => (w.hsk && w.hsk <= 5 ? `level-${w.hsk}` : w.hsk2 && w.hsk2 <= 5 ? 'old-lists' : 'outside');
const files = { 'level-1': [], 'level-2': [], 'level-3': [], 'level-4': [], 'level-5': [], 'old-lists': [], outside: [] };
for (const id of order) { const { w } = words.get(id); files[bucket(w)].push(w); }
const rows = (a) => '[\n' + a.map((x) => JSON.stringify(x)).join(',\n') + '\n]\n';
const result = { ...Object.fromEntries(Object.entries(files).map(([k, v]) => [`${k}.json`, rows(v)])), 'sets.json': rows(sets), 'phrases.json': rows(phrases), 'themes.json': JSON.stringify(themes, null, 1) + '\n' };

if (process.argv.includes('--hv')) {
  const { getReadings, default: d } = await import(process.argv[process.argv.indexOf('--hv') + 1] + '/unicode-vietnamese-readings/package/index.mjs');
  const read = getReadings ?? d;
  // Tone marks may stand on either vowel (hoà, hòa): compare letters and tone separately.
  const norm = (s) => { const x = s.normalize('NFD'); const t = x.match(/[\u0300\u0301\u0303\u0309\u0323]/)?.[0] ?? ''; return x.replace(/[\u0300\u0301\u0303\u0309\u0323]/, '').normalize('NFC') + t; };
  let accepted = {}; try { accepted = JSON.parse(readFileSync(new URL('hanviet-accepted.json', here), 'utf8')).readings; } catch { /* first run */ }
  let bad = 0;
  for (const { w } of words.values()) if (w.hanViet) for (const alt of w.hanViet.split(',')) {
    const s = alt.trim().toLowerCase().split(/\s+/), cs = [...w.han].filter(isHan);
    if (s.length !== cs.length) { console.log(`hv  ${w.id}: ${alt} (${s.length} for ${cs.length})`); bad++; continue; }
    cs.forEach((c, i) => { const r = (read(c) ?? []).map(norm); if (!r.includes(norm(s[i])) && !(accepted[c] ?? []).includes(s[i])) { console.log(`hv  ${w.id}: ${c} as ${s[i]}, Unihan: ${(read(c) ?? []).join(' ')}`); bad++; } });
  }
  console.log(bad, 'readings to look at');
}
if (errors.length) { console.error(errors.join('\n')); console.error(`${errors.length} errors, nothing written`); process.exit(1); }
if (process.argv.includes('--check')) {
  const stale = Object.entries(result).filter(([n, t]) => !existsSync(new URL(n, out)) || readFileSync(new URL(n, out), 'utf8') !== t).map(([n]) => n);
  if (stale.length) { console.error('not up to date: ' + stale.join(', ')); process.exit(1); }
} else for (const [n, t] of Object.entries(result)) writeFileSync(new URL(n, out), t);
const has = new Set([...words.values()].map(({ w }) => w.han));
const per = (f) => { const all = need.filter(f); return `${all.filter(([w]) => has.has(w)).length}/${all.length}`; };
console.log(`words ${words.size}, phrases ${phrases.length}, sets ${sets.length}, outside the lists ${files.outside.length}`);
console.log([1, 2, 3, 4, 5].map((l) => `level ${l}: ${per(([, h]) => h.new === l)}`).join('  ') + `  old only: ${per(([, h]) => (h.new ?? 9) > 5)}  total: ${per(() => true)}`);
