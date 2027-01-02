// Vietnamese audit trail. The method is described in docs/LOCALIZATION.md. No translation service and no model is called here:
// this script only keeps records, so the same steps can be repeated by anyone.
//
//   npx tsx tools/content/l10n.ts sync            record new and changed strings (old versions go to revisions)
//   npx tsx tools/content/l10n.ts score FILE      read scores: key <tab> first <tab> post <tab> reason
//   npx tsx tools/content/l10n.ts compose [id]    print a lesson as a learner meets it, in both languages
//   npx tsx tools/content/l10n.ts judge FILE      read judgements of whole lessons: id <tab> score <tab> note
//   npx tsx tools/content/l10n.ts gate            the verdict
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { cast, getGlyph, getSentence, getWord, glyphs, grammar, joinNote, sentenceText, sentences, storyBeats, toneNotes, bossSpec, words, worlds } from '../../src/content/index';
import type { L10n } from '../../src/contract/types';

export interface Line {
  en: string;                 // the source text at the time
  first: string; firstScore: number | null;
  post: string; postScore: number | null;       // what the game shows
  why?: string;               // why the post-edit differs, or what still worries us
  revisions?: { en: string; text: string; score: number | null }[];
}
export interface Judgement { score: number; note: string; hash: string }
export interface Audit { label: string; lines: Record<string, Line>; screens: Record<string, Judgement> }

export const LABEL = 'Model-written and model-scored. No native speaker has reviewed this yet.';
export const GATE = { line: 85, mean: 92, screen: 88, screenMean: 91 };
const FILE = 'tools/content/l10n/vi.json'; // run from the root of the repository, like the validator

/** Every Vietnamese string of the content, with a key that survives reordering. */
export function strings(): Map<string, L10n> {
  const m = new Map<string, L10n>();
  const put = (k: string, t: L10n) => { if (m.has(k)) throw new Error(`Two strings share the key ${k}`); m.set(k, t); };
  for (const w of worlds) for (const f of ['name', 'domain', 'blurb', 'guardian'] as const) put(`world:${w.id}:${f}`, w[f]);
  for (const g of glyphs) for (const f of ['meaning', 'origin', 'story'] as const) put(`glyph:${g.id}:${f}`, g[f]);
  for (const id of ['明', '妈', '猫', '你', '国']) put(`join:${id}`, joinNote(id)!); // one per kind of note
  for (const w of words) put(`word:${w.id}`, w.meaning);
  for (const s of sentences) put(`sentence:${sentenceText(s)}`, s.meaning);
  for (const g of grammar) for (const f of ['title', 'explain'] as const) put(`grammar:${g.id}:${f}`, g[f]);
  for (const n of toneNotes) for (const f of ['title', 'line', 'explain'] as const) put(`tone:${n.id}:${f}`, n[f]);
  for (const c of cast) put(`cast:${c.id}`, c.name);
  for (const b of storyBeats) b.lines.forEach((l, i) => put(`story:${b.id}:${i + 1}`, l.text));
  for (const w of worlds) {
    const b = bossSpec(w.id);
    put(`boss:${w.id}:name`, b.pattern.name); put(`boss:${w.id}:tell`, b.pattern.tell); put(`boss:${w.id}:twist`, b.twist.line.text);
    b.finale.lines.forEach((l, i) => put(`boss:${w.id}:finale${i + 1}`, l.text));
    if (b.gift) { put(`boss:${w.id}:gift`, b.gift.name); put(`boss:${w.id}:effect`, b.gift.effect); }
  }
  return m;
}

/** What one screen run shows together: this is where lines that are fine alone can clash. */
export function screens(): Map<string, { keys: string[]; text: string }> {
  const m = new Map<string, { keys: string[]; text: string }>(), all = strings();
  const build = (id: string, keys: string[], zh: (k: string) => string) =>
    m.set(id, { keys, text: keys.map((k) => `${zh(k)}\n    en ${all.get(k)!.en}\n    vi ${all.get(k)!.vi}`).join('\n') });
  build('tones', toneNotes.flatMap((n) => (['title', 'line', 'explain'] as const).map((f) => `tone:${n.id}:${f}`)), (k) => k);
  for (const w of worlds) {
    build(w.id, (['name', 'domain', 'blurb', 'guardian'] as const).map((f) => `world:${w.id}:${f}`), (k) => k);
    // The whole chapter in playing order, with who speaks: the only way to hear whether the voices and the pronouns hold.
    const who = new Map<string, string>(storyBeats.flatMap((b) => b.lines.map((l, i) => [`story:${b.id}:${i + 1}`, `${b.when} ${l.who}${l.zh ? ` ${sentenceText(getSentence(l.zh))}` : ''}`] as const)));
    const keys = [...all.keys()], beats = keys.filter((k) => k.startsWith(`story:${w.id}-`)), at = beats.findIndex((k) => k.includes('boss-outro'));
    build(`${w.id}-story`, [...beats.slice(0, at), ...keys.filter((k) => k.startsWith(`boss:${w.id}:`)), ...beats.slice(at)], (k) => who.get(k) ?? k);
    for (const l of w.levels) if (l.kind === 'lesson') {
      const gram = [...new Set(l.sentences.map((s) => getSentence(s).grammar))];
      build(l.id, [
        ...l.glyphs.flatMap((g) => [`glyph:${g}:meaning`, `glyph:${g}:story`]),
        ...l.words.map((x) => `word:${x}`), ...gram.map((x) => `grammar:${x}:explain`),
        ...l.sentences.map((s) => `sentence:${sentenceText(getSentence(s))}`),
      ], (k) => {
        const [kind, id] = k.split(':') as [string, string];
        return kind === 'glyph' ? `${id} ${getGlyph(id).pinyin}` : kind === 'word' ? `${id} ${getWord(id).pinyin}` : `${kind} ${id}`;
      });
    }
  }
  return m;
}
const hash = (s: string) => createHash('sha1').update(s).digest('hex').slice(0, 10);

export const load = (): Audit => (existsSync(FILE) ? JSON.parse(readFileSync(FILE, 'utf8')) : { label: LABEL, lines: {}, screens: {} });
const save = (a: Audit) => writeFileSync(FILE, JSON.stringify(a, null, 1) + '\n');

export interface Verdict { problems: string[]; mean: number; low: [string, number][]; screenMean: number; edited: number; total: number }
export function verdict(a: Audit = load()): Verdict {
  const problems: string[] = [], now = strings(), scores: [string, number][] = [];
  if (a.label !== LABEL) problems.push('the honest label is missing');
  for (const [k, t] of now) {
    const l = a.lines[k];
    if (!l) { problems.push(`${k}: not in the audit trail, run sync`); continue; }
    if (l.post !== t.vi || l.en !== t.en) problems.push(`${k}: changed since it was scored, run sync`);
    if (l.postScore === null || l.firstScore === null) problems.push(`${k}: no score`);
    else { scores.push([k, l.postScore]); if (l.postScore < GATE.line) problems.push(`${k}: ${l.postScore} is under ${GATE.line}`); }
  }
  const judged: number[] = [];
  for (const [id, s] of screens()) {
    const j = a.screens[id];
    if (!j) problems.push(`screen ${id}: never read as a whole`);
    else if (j.hash !== hash(s.text)) problems.push(`screen ${id}: changed since it was read`);
    else { judged.push(j.score); if (j.score < GATE.screen) problems.push(`screen ${id}: ${j.score} is under ${GATE.screen}`); }
  }
  const avg = (x: number[]) => (x.length ? Math.round((x.reduce((n, y) => n + y, 0) / x.length) * 10) / 10 : 0);
  const mean = avg(scores.map((x) => x[1])), screenMean = avg(judged);
  if (mean < GATE.mean) problems.push(`mean ${mean} is under ${GATE.mean}`);
  if (screenMean < GATE.screenMean) problems.push(`screen mean ${screenMean} is under ${GATE.screenMean}`);
  return { problems, mean, screenMean, low: scores.sort((x, y) => x[1] - y[1]).slice(0, 12), total: now.size, edited: Object.values(a.lines).filter((l) => l.first !== l.post).length };
}

const rows = (f: string) => readFileSync(f, 'utf8').split('\n').filter((x) => x.trim() && !x.startsWith('#')).map((x) => x.split('\t'));
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [, , cmd, arg] = process.argv, a = load();
  if (cmd === 'sync') {
    const now = strings(); let added = 0, changed = 0, gone = 0;
    for (const [k, t] of now) {
      const l = a.lines[k];
      if (!l) { a.lines[k] = { en: t.en, first: t.vi, firstScore: null, post: t.vi, postScore: null }; added++; continue; }
      if (l.post === t.vi && l.en === t.en) continue;
      changed++;
      // The first pass stays as the first pass. Anything in between goes to revisions.
      if (l.post !== l.first || l.en !== t.en) (l.revisions ??= []).push({ en: l.en, text: l.post, score: l.postScore });
      if (l.post !== t.vi) l.postScore = null;
      l.en = t.en; l.post = t.vi;
    }
    for (const k of Object.keys(a.lines)) if (!now.has(k)) { delete a.lines[k]; gone++; }
    a.label = LABEL;
    a.lines = Object.fromEntries([...now.keys()].map((k) => [k, a.lines[k]!]));
    save(a); console.log(`${added} new, ${changed} changed, ${gone} removed, ${now.size} in all`);
  } else if (cmd === 'score') {
    let n = 0;
    for (const [k, first, post, why] of rows(arg!)) {
      const l = a.lines[k!]; if (!l) throw new Error(`Unknown key ${k}`);
      if (first) l.firstScore = +first; if (post) l.postScore = +post; if (why) l.why = why; n++;
    }
    save(a); console.log(`${n} scored`);
  } else if (cmd === 'compose') {
    for (const [id, s] of screens()) if (!arg || id === arg) console.log(`\n===== ${id}\n${s.text}`);
  } else if (cmd === 'judge') {
    const all = screens();
    for (const [id, score, note] of rows(arg!)) { const s = all.get(id!); if (!s) throw new Error(`Unknown screen ${id}`); a.screens[id!] = { score: +score!, note: note ?? '', hash: hash(s.text) }; }
    save(a); console.log(`${Object.keys(a.screens).length} screens judged`);
  } else {
    const v = verdict(a);
    console.log(`${v.total} strings, ${v.edited} post-edited. Mean ${v.mean}, screens ${v.screenMean}.`);
    console.log('Weakest:', v.low.map(([k, s]) => `${k} ${s}`).join(', '));
    v.problems.slice(0, 30).forEach((p) => console.log('REVISE', p));
    console.log(v.problems.length ? `REVISE: ${v.problems.length} problems` : 'PASS by model score.', LABEL);
    process.exit(v.problems.length ? 1 : 0);
  }
}
