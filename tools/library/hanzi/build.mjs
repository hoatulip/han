// Step 2 of the character library: facts.json (machine) + authored/*.txt (written by hand) + the reviewed game data -> src/library/hanzi/*.json
// Usage: node tools/library/hanzi/build.mjs [--check]   --check fails when the files on disk are not what the sources give.
import { readFileSync, writeFileSync, readdirSync, existsSync, rmSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
const here = dirname(fileURLToPath(import.meta.url)), root = join(here, '../../..'), out = join(root, 'src/library/hanzi');
const read = (p) => JSON.parse(readFileSync(p, 'utf8'));
const { chars: facts, radicals, words } = read(join(here, 'sources/facts.json'));
const game = new Map(read(join(root, 'src/content/data/glyphs.json')).map((g) => [g.id, g]));
const fail = []; const GROUP = 48;

// ---------- authored files. Blank lines and lines that start with # are skipped. Fields are separated by |
const rows = (name) => { const p = join(here, 'authored', name); return existsSync(p) ? readFileSync(p, 'utf8').split('\n').map((l, i) => [l, i + 1]).filter(([l]) => l.trim() && !l.startsWith('#')).map(([l, n]) => ({ f: l.split('|').map((s) => s.trim()), at: `${name}:${n}` })) : []; };
const list = (pre) => existsSync(join(here, 'authored')) ? readdirSync(join(here, 'authored')).filter((f) => f.startsWith(pre) && f.endsWith('.txt')).sort() : [];
const ROLE = { m: 'meaning', s: 'sound', b: 'both', x: 'shape' };

// ---------- pinyin
const MARK = { '\u0304': 1, '\u0301': 2, '\u030c': 3, '\u0300': 4 };
const toneOf = (p) => { for (const c of p.normalize('NFD')) if (MARK[c]) return MARK[c]; return 0; };
const plain = (p) => p.normalize('NFD').replace(/[\u0304\u0301\u030c\u0300]/g, '').normalize('NFC').toLowerCase();
const INITIAL = /^(zh|ch|sh|[bpmfdtnlgkhjqxrzcsyw])?(.*)$/;
/** Spelled finals to sounded finals, so that 元 yuan and 远 yuan, 有 you and 就 jiu rhyme. */
function sound(p) {
  let s = plain(p); let [, i = '', f] = s.match(INITIAL);
  if (i === 'y') { i = ''; f = { u: 'ü', uan: 'üan', ue: 'üe', un: 'ün' }[f] ?? (f.startsWith('i') ? f : { ou: 'iou', e: 'ie', an: 'ian' }[f] ?? 'i' + f); }
  else if (i === 'w') { i = ''; f = f === 'u' ? 'u' : { ei: 'uei', en: 'uen' }[f] ?? 'u' + f; }
  else if ('jqx'.includes(i) && i && f.startsWith('u')) f = 'ü' + f.slice(1);
  f = { iu: 'iou', ui: 'uei', un: 'uen' }[f] ?? f;
  if (['zh', 'ch', 'sh', 'r', 'z', 'c', 's'].includes(i) && f === 'i') f = '-i';
  return { i, f, rhyme: f.replace(/^[iuü](?=[aoe])/, '') };
}
export function fitOf(a, b) {
  if (plain(a) === plain(b)) return toneOf(a) === toneOf(b) ? 'same' : 'tone';
  const x = sound(a), y = sound(b);
  if (x.rhyme === y.rhyme) return 'rhyme';
  return x.i && x.i === y.i ? 'start' : 'far';
}

// ---------- readings from the words
const SANDHI = { 一: 'yī', 不: 'bù' };
const readingsOf = {};
const easy = (w) => Math.min(w.new ?? 9, w.old ?? 9);
for (const w of [...words].sort((a, b) => easy(a) - easy(b) || a.w.length - b.w.length)) {
  [...w.w].forEach((c, k) => {
    let p = w.py[k]; if (!facts[c] || !p) return; if (p === 'r') p = 'ér'; if (SANDHI[c]) p = SANDHI[c];
    const r = (readingsOf[c] ??= new Map()); if (!r.has(p)) r.set(p, { words: [], weight: 0 });
    const e = r.get(p); if (!e.words.includes(w.w)) e.words.push(w.w); e.weight += 1 / easy(w);
  });
}
for (const [c, r] of Object.entries(readingsOf)) for (const [p, e] of [...r]) if (toneOf(p) === 0) {
  const full = [...r].filter(([q]) => q !== p && plain(q) === plain(p) && toneOf(q)).sort((a, b) => b[1].weight - a[1].weight)[0];
  if (full) { full[1].words.push(...e.words.filter((w) => !full[1].words.includes(w))); r.delete(p); } // a light syllable inside a word is not a reading of its own
}

// ---------- parts
const L = (en, vi) => ({ en: en ?? '', vi: vi ?? '' });
const SEAT = { l: 'left', r: 'right', t: 'top', b: 'bottom', a: 'around', i: 'inside', m: 'middle' };
const parts = []; const formOf = new Map();
// part file: forms | pinyin | en | vi | hán việt | job | picture en | picture vi | parts | tier
//   forms: form=name=pinyin=seats, separated by spaces or ;
for (const file of list('parts')) for (const { f, at } of rows(file)) {
  const [forms, pinyin, en, vi, hanViet, job, pen, pvi, sub = '', tier = 'core'] = f;
  const fs = forms.split(';').map((x) => { const [form, name, py, seats = ''] = x.trim().split('='); return { form, name, pinyin: py, seats: [...seats].map((s) => SEAT[s] ?? fail.push(`${at} seat ${s}`)) }; });
  if (!ROLE[job]) fail.push(`${at} job ${job}`);
  const p = { id: fs[0].form, forms: fs, pinyin, meaning: L(en, vi), hanViet, job: ROLE[job], picture: L(pen, pvi), parts: [...sub.replace(/\s/g, '')], tier: tier || 'core', uses: { all: 0, meaning: 0, sound: 0, shape: 0 }, examples: [], rank: 0, status: 'authored' };
  for (const x of fs) { if (formOf.has(x.form)) fail.push(`${at} form ${x.form} twice`); formOf.set(x.form, p); }
  parts.push(p);
}

// ---------- characters
// split file: 爱:爫x冖x友x ... one or many per line, separated by spaces. 山: means "learn it whole"
const splits = new Map();
for (const file of list('splits')) for (const { f, at } of rows(file)) for (const t of f[0].split(/\s+/)) {
  const i = [...t]; if (i[1] !== ':') { fail.push(`${at} ${t}`); continue; }
  const ps = []; for (let k = 2; k < i.length; k += 2) { if (!ROLE[i[k + 1]]) { fail.push(`${at} ${t}`); break; } ps.push({ id: i[k], role: ROLE[i[k + 1]] }); }
  if (splits.has(i[0])) fail.push(`${at} ${i[0]} twice`); splits.set(i[0], ps);
}
// character file: char | en | vi | hán việt | memory en | memory vi | readings: "háng=line; row=hàng, hãng" separated by ;; | origin en | origin vi
const written = new Map();
for (const file of list('chars')) for (const { f, at } of rows(file)) { if (written.has(f[0])) fail.push(`${at} ${f[0]} twice`); written.set(f[0], { f, at }); }
for (const c of [...splits.keys(), ...written.keys()]) if (!facts[c]) fail.push(`${c} is not a character of this library`);

const groupOf = (x) => (x.new && x.new <= 5 ? x.new : 'old');
const chars = {};
for (const [c, x] of Object.entries(facts)) {
  const g = game.get(c), w = written.get(c);
  const rs = [...(readingsOf[c] ?? [])].sort((a, b) => b[1].weight - a[1].weight).map(([pinyin, e]) => ({ pinyin, tone: toneOf(pinyin), words: e.words.slice(0, 6) }));
  let main = g?.pinyin ?? rs[0]?.pinyin; const notes = {};
  for (const r of (w?.f[6] ?? '').split(';;').map((s) => s.trim()).filter(Boolean)) { const [p, en, vi] = r.split('=').map((s) => s.trim()); const star = p.startsWith('*'); const q = star ? p.slice(1) : p; if (star) main = q; if (en) notes[q] = L(en, vi); if (!rs.some((y) => y.pinyin === q)) fail.push(`${w.at} reading ${q} of ${c} is not in the words`); }
  if (!rs.some((r) => r.pinyin === main)) fail.push(`${c}: main reading ${main} is not in the words (${rs.map((r) => r.pinyin)})`);
  rs.sort((a, b) => (b.pinyin === main) - (a.pinyin === main));
  const readings = rs.map((r) => ({ pinyin: r.pinyin, tone: r.tone, ...(r.pinyin === main ? { main: true } : {}), ...(notes[r.pinyin] ? { meaning: notes[r.pinyin] } : {}), words: r.words }));
  const ps = g ? g.parts.map((id, i) => ({ id, role: g.partRoles?.[i] ?? 'meaning' })) : splits.get(c) ?? [];
  const hvMachine = () => { const k = plain(main ?? '').replace('ü', 'u:') + (toneOf(main ?? '') || 5); const e = x.hv[k] ?? x.hv['*'] ?? []; return e.length === 1 ? e[0] : ''; };
  chars[c] = {
    id: c, hsk: { new: x.new, old: x.old }, write: x.write && x.write <= 5 ? x.write : null, readings,
    meaning: g ? g.meaning : w ? L(w.f[1], w.f[2]) : L(x.def.replace(/; Kangxi radical \d+/, '').split(/[;,]/).slice(0, 2).join(',').trim(), ''),
    hanViet: g ? g.hanViet : w ? w.f[3] : hvMachine(),
    radical: radicals[x.radical] ?? '', strokes: x.strokes, parts: ps,
    memory: g ? g.story : w ? L(w.f[4], w.f[5]) : L(), ...(g ? { origin: g.origin } : w?.f[7] ? { origin: L(w.f[7], w.f[8]) } : {}),
    status: g ? 'game' : w ? 'authored' : 'machine',
  };
  if (g && g.strokes !== x.strokes) fail.push(`${c}: game says ${g.strokes} strokes, the stroke data ${x.strokes}`);
}

// ---------- what a part is used for, counted over all characters
const mainOf = (id) => chars[id]?.readings.find((r) => r.main)?.pinyin ?? formOf.get(id)?.pinyin ?? '';
const unknown = new Map();
const addUse = (p, c, role) => { if (p.seen?.has(c)) return; (p.seen ??= new Map()).set(c, role); };
for (const [c, x] of Object.entries(chars)) for (const q of x.parts) {
  const p = formOf.get(q.id); if (!p && !chars[q.id]) unknown.set(q.id, (unknown.get(q.id) ?? '') + c);
  if (q.role === 'sound' || q.role === 'both') { const a = p?.pinyin || mainOf(q.id); if (a) q.fit = fitOf(a, mainOf(c)); }
  if (p) addUse(p, c, q.role);
  // parts inside parts are seen too: 想 shows 木 and 目 through 相
  const deep = (id, d = 0) => { for (const s of (formOf.get(id)?.parts ?? chars[id]?.parts.map((y) => y.id) ?? [])) { const t = formOf.get(s); if (t && s !== id) addUse(t, c, 'shape'); if (d < 6 && s !== id) deep(s, d + 1); } };
  deep(q.id);
}
const levelOf = (c) => groupOf(facts[c]) === 'old' ? 6 : groupOf(facts[c]);
for (const p of parts) {
  const use = [...(p.seen ?? [])]; delete p.seen;
  p.uses = { all: use.length, meaning: use.filter(([, r]) => r === 'meaning' || r === 'both').length, sound: use.filter(([, r]) => r === 'sound' || r === 'both').length, shape: use.filter(([, r]) => r === 'shape').length };
  const snd = use.filter(([, r]) => r === 'sound' || r === 'both');
  if (snd.length) p.soundKept = Math.round((snd.filter(([c]) => { const q = chars[c].parts.find((y) => formOf.get(y.id) === p); return q.fit === 'same' || q.fit === 'tone'; }).length / snd.length) * 100) / 100;
  p.score = use.reduce((s, [c, r]) => s + (r === 'shape' ? 0.5 : 1) * ({ 1: 3, 2: 2.5, 3: 2 }[levelOf(c)] ?? 1), 0);
  const order = (r) => (r === ROLE_OF(p) ? 0 : r === 'shape' ? 2 : 1);
  p.examples = use.filter(([c]) => c !== p.id).sort((a, b) => order(a[1]) - order(b[1]) || levelOf(a[0]) - levelOf(b[0]) || facts[a[0]].strokes - facts[b[0]].strokes).slice(0, 8).map(([c]) => c);
}
function ROLE_OF(p) { return p.job; }
parts.sort((a, b) => b.score - a.score || a.id.codePointAt(0) - b.id.codePointAt(0)).forEach((p, i) => { p.rank = i + 1; delete p.score; });

// ---------- teaching order: level by level, easy and useful first, never a character before its parts
const steps = []; const done = { part: new Set(), char: new Set() }; const busy = new Set();
const known = (id) => done.part.has(formOf.get(id)?.id ?? id) || done.char.has(id);
function meetPart(id) {
  const p = formOf.get(id), key = p?.id ?? id; if (known(id)) return;
  if (busy.has(key)) { fail.push(`circle of parts at ${key}`); return; } busy.add(key);
  for (const s of p ? p.parts : (chars[id]?.parts ?? []).map((q) => q.id)) if ((formOf.get(s)?.id ?? s) !== key) meetPart(s);
  busy.delete(key); done.part.add(key); steps.push({ id: key, as: 'part' });
}
const gain = (c) => chars[c].readings.reduce((s, r) => s + r.words.length, 0);
const openParts = (c) => { const s = new Set(); const go = (id) => { const k = formOf.get(id)?.id ?? id; if (known(id) || s.has(k)) return; s.add(k); (formOf.get(id)?.parts ?? chars[id]?.parts.map((q) => q.id) ?? []).forEach(go); }; chars[c].parts.forEach((q) => go(q.id)); return s.size; };
const helps = {}; for (const x of Object.values(chars)) for (const q of x.parts) helps[q.id] = (helps[q.id] ?? 0) + 1;
for (const g of [1, 2, 3, 4, 5, 'old']) {
  const rest = Object.keys(chars).filter((c) => groupOf(facts[c]) === g);
  const cost = (c) => openParts(c) * 4 + facts[c].strokes - gain(c) / 2 - Math.min(helps[c] ?? 0, 10) + (chars[c].write ? 0 : 2);
  while (rest.length) {
    let best = 0, bc = Infinity; rest.forEach((c, i) => { const k = cost(c); if (k < bc) { bc = k; best = i; } });
    const [c] = rest.splice(best, 1); chars[c].parts.forEach((q) => meetPart(q.id)); done.char.add(c); steps.push({ id: c, as: 'char' });
  }
}

// ---------- look-alikes: chars | kind | tell en | tell vi | slips "已经>己经, ..."
const alike = []; for (const file of list('lookalikes')) for (const { f, at } of rows(file)) {
  const cs = [...f[0].replace(/\s/g, '')]; for (const c of cs) if (!facts[c]) fail.push(`${at} ${c} is not in the library`);
  const slips = (f[4] ?? '').split(/[,，]\s*/).filter(Boolean).map((s) => { const [right, wrong] = s.split('>'); if (!wrong || right.length !== wrong.length || right === wrong) fail.push(`${at} slip ${s}`); return { right, wrong }; });
  if (!['shape', 'sound', 'both'].includes(f[1])) fail.push(`${at} kind ${f[1]}`);
  alike.push({ id: cs.join('-'), chars: cs, kind: f[1], tell: L(f[2], f[3]), slips, status: 'authored' });
}

// ---------- write
const files = new Map(); const index = { files: [] };
const line = (a) => `[\n${a.map((x) => JSON.stringify(x)).join(',\n')}\n]\n`;
for (const g of [1, 2, 3, 4, 5, 'old']) {
  const ids = steps.filter((s) => s.as === 'char' && groupOf(facts[s.id]) === g).map((s) => s.id);
  for (let k = 0; k * GROUP < ids.length; k++) { const cs = ids.slice(k * GROUP, (k + 1) * GROUP); const file = `chars-${g === 'old' ? 'old' : 'l' + g}-${String(k + 1).padStart(2, '0')}`; files.set(`${file}.json`, line(cs.map((c) => chars[c]))); index.files.push({ file, group: g, chars: cs.join('') }); }
}
files.set('index.json', `{"files":[\n${index.files.map((x) => JSON.stringify(x)).join(',\n')}\n]}\n`);
files.set('parts.json', line(parts));
files.set('order.json', `[\n${chunk(steps.map((s) => (s.as === 'part' ? '+' : '') + s.id), 24).map((r) => JSON.stringify(r.join(' '))).join(',\n')}\n]\n`);
files.set('lookalikes.json', line(alike));
function chunk(a, n) { const r = []; for (let i = 0; i < a.length; i += n) r.push(a.slice(i, i + n)); return r; }
for (const [id, cs] of unknown) fail.push(`part ${id} has no entry (used by ${cs})`);

mkdirSync(out, { recursive: true });
if (process.argv.includes('--check')) { for (const [n, t] of files) if (!existsSync(join(out, n)) || readFileSync(join(out, n), 'utf8') !== t) fail.push(`${n} is not up to date: run build.mjs`); }
else { for (const f of readdirSync(out)) if (/\.json$/.test(f) && !files.has(f)) rmSync(join(out, f)); for (const [n, t] of files) writeFileSync(join(out, n), t); }
const by = (s) => Object.values(chars).filter((c) => c.status === s).length;
console.log(`${parts.length} parts, ${Object.keys(chars).length} characters (${by('game')} from the game, ${by('authored')} authored, ${by('machine')} facts only), ${alike.length} look-alike sets, ${files.size} files`);
if (fail.length) { console.error(fail.slice(0, 80).join('\n'), `\n${fail.length} problems`); process.exit(1); }
