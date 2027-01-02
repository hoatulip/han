// Strict content validator. Run: npx tsx tools/content/validate.ts   (also runs as a vitest test)
// Every rule here exists because a wrong value would teach something wrong or break a level. K- and R- numbers: docs/research/DESIGN-RULES.md.
import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { bossSpec, cast, glyphs, grammar, joinNote, sentenceText, sentences, soundClue, storyBeats, syllables, toneChanges, toneNotes, tokenGlyphs, words, worlds, APART, pinyinText } from '../../src/content/index';
import type { L10n, Locale, StoryLine } from '../../src/contract/types';
import { picturesToReview } from './pictures';
import { spokenOf } from './spoken';

export interface Report { errors: string[]; warnings: string[]; counts: Record<string, number> }

const LOCALES: Locale[] = ['en', 'vi'];
const LIMIT = { meaning: 50, story: 130, origin: 210, title: 32, explain: 240, toneLine: 75, sentence: 60, name: 26, blurb: 95, guardian: 24, line: 90, effect: 50 };
const LEVEL_ORDER = ['l1', 'p1', 'l2', 'p2', 'l3', 'b1', 'p3', 'boss'];
/** Characters an explanation may mention before their lesson, always with their meaning next to them. */
const PREVIEW: Record<string, string> = { 'you-have': '没', 'verb-verb': '爱', 'shi': '您' };
/** Word parts with no word of their own inside our list: met as parts, and glossed "in compounds". */
const NO_WORD_NEEDED = new Set(['目']);
/** What the player must have on the board, falling or made there, before a helper's power has anything to work on. */
const HELPER_NEEDS: Record<string, string[]> = { 明: ['日', '月'], 吃: ['鱼'], 喝: ['茶', '水'] };
const HELPERS = new Set([...'水火山明雨雪吃喝去大']);
const SPEAKERS = /^(guardian(-w[1-6])?|mo|dot|jing|bai|weaver)$/;
const BOSS_TASKS = new Set(['hear-glyph', 'hear-word', 'hear-sentence', 'build', 'build-by-ear', 'gap', 'peek', 'peek-pair', 'missing', 'reunion']);
/** Real chunks that are not vocabulary entries: number + measure. 二 is left out on purpose (K-1). */
const COUNTED = /^[一三两](个|只|口|年|日)$/;
const COMMA = '，';
/** Sentence patterns that are simply wrong Chinese, or wrong for what we teach. */
const BANNED: [RegExp, string][] = [
  [/二[个只口]/, 'K-1: 二 before a measure word, use 两'],
  [/吃大?米/, 'K-2: 米 is raw grain'],
  [/只(大|小)?[鱼马]/, 'K-3: 只 does not count fish or horses'],
  [/(^|[，])[目耳口国女](大|小|很|好|不|是|有)/, 'K-5: a word part used as a subject'],
  [/我(狗|猫|茶|车|鱼)/, 'K-9: needs 的'],
  [/不有/, '有 is never negated with 不'],
  [/是很/, '是 before 很 + adjective'],
  [/(.)不\1.*吗/, '吗 together with an A 不 A question'],
  [/[鸟狗猫羊马]们/, '们 is for people'],
];
/** The one or two words a board tile shows: the first gloss. Keep in step with short() in src/puzzle/panels.tsx. */
export const boardLabel = (m: string) => (m.startsWith('(') ? m.slice(1).split(')')[0]! : m.split(/[,;(]/)[0]!).trim().toLowerCase();
/** Two taught characters may share a label only here: they really mean the same, and no board has both. */
const SAME_LABEL = new Set(['二两']);
/** R-16: a story must never sound like history. */
const HISTORY = /origin|ancient|comes from|used to|oracle|bronze|nguồn gốc|ban đầu|thời xưa|ngày xưa|bắt nguồn|giáp cốt/i;

// ---------- pinyin ----------
const MARKS: Record<string, 1 | 2 | 3 | 4> = { '\u0304': 1, '\u0301': 2, '\u030c': 3, '\u0300': 4 };
const SYLLABLE = /^(?:[bpmfdtnlgkhjqxrzcsyw]|zh|ch|sh)?(?:a|o|e|ai|ei|ao|ou|an|en|ang|eng|ong|er|i|ia|ie|iao|iu|ian|in|iang|ing|iong|u|ua|uo|uai|ui|uan|un|uang|ue|ü|üe)$/;
export function readSyllable(s: string): { base: string; tone: 0 | 1 | 2 | 3 | 4; marks: number } {
  let base = '', marks = 0, tone: 0 | 1 | 2 | 3 | 4 = 0;
  for (const ch of s.normalize('NFD').toLowerCase()) {
    const t = MARKS[ch];
    if (t) { tone = t; marks++; } else base += ch;
  }
  return { base: base.normalize('NFC'), tone, marks };
}
/** The tone mark sits on a or e, on the o of ou, or else on the last vowel. */
export function markIsPlacedRight(s: string): boolean {
  const { base, tone } = readSyllable(s);
  if (!tone) return true;
  const v = [...base].findIndex((c) => 'ae'.includes(c)), ou = base.indexOf('ou');
  const last = [...base].reduce((n, c, i) => ('iouü'.includes(c) ? i : n), -1);
  return [...s.normalize('NFC')].findIndex((c) => readSyllable(c).tone !== 0) === (v >= 0 ? v : ou >= 0 ? ou : last);
}

// ---------- order of teaching ----------
const LESSONS = worlds.flatMap((w) => w.levels.flatMap((l) => (l.kind === 'lesson' ? [{ world: w.id as string, lesson: l.lesson as number, glyphs: l.glyphs }] : [])));
const lessonNo = (world: string, lesson: number) => LESSONS.findIndex((l) => l.world === world && l.lesson === lesson);
const taughtAt = new Map<string, number>();
LESSONS.forEach((l, i) => l.glyphs.forEach((g) => { if (!taughtAt.has(g)) taughtAt.set(g, i); }));
const byId = new Map(glyphs.map((g) => [g.id, g]));
const wordIds = new Set(words.map((w) => w.id));

export function validateContent(): Report {
  const errors: string[] = [], warnings: string[] = [];
  const err = (where: string, what: string) => errors.push(`${where}: ${what}`);
  const warn = (where: string, what: string) => warnings.push(`${where}: ${what}`);
  const unique = (list: { id: string }[], what: string) => {
    const seen = new Set<string>();
    for (const x of list) { if (seen.has(x.id)) err(what, `${x.id} appears twice`); seen.add(x.id); }
  };
  const text = (where: string, t: L10n, max: number) => {
    for (const l of LOCALES) {
      const s = t?.[l];
      if (!s?.trim()) { err(where, `${l} is empty`); continue; }
      if (s !== s.trim() || /\s{2,}/.test(s)) err(where, `${l} has stray spaces`);
      if (s !== s.normalize('NFC')) err(where, `${l} is not NFC`);
      if (/[\u2013\u2014]/.test(s)) err(where, `${l} has a long dash`);
      if (/seed data|dữ liệu mẫu|todo|lorem/i.test(s)) err(where, `${l} is a placeholder`);
      if ((s.match(/"/g)?.length ?? 0) % 2) err(where, `${l} has an unclosed quote`);
      if ((s.match(/\(/g)?.length ?? 0) !== (s.match(/\)/g)?.length ?? 0)) err(where, `${l} has an unclosed bracket`);
      if ([...s].length > max) err(where, `${l} is ${[...s].length} characters, limit ${max}`);
    }
    const holes = (s = '') => (s.match(/\{\w+\}/g) ?? []).sort().join();
    if (holes(t.en) !== holes(t.vi)) err(where, 'placeholders differ between en and vi');
    if (t.en === t.vi) err(where, 'vi is the same text as en');
  };
  /** A pinyin line against its characters: same count, same base sound, same tone or neutral. */
  const pinyin = (where: string, printed: string, x: { pinyin: string; spoken?: string }) => {
    const han = tokenGlyphs(printed), syl = x.pinyin.replace(/[,.?!]/g, '').split(' ');
    if (syl.length !== han.length) { err(where, `${syl.length} syllables for ${han.length} characters`); return; }
    syl.forEach((s, i) => {
      const r = readSyllable(s), g = byId.get(han[i]!);
      if (!SYLLABLE.test(r.base)) err(where, `"${s}" is not a pinyin syllable`);
      if (!markIsPlacedRight(s)) err(where, `"${s}" has its mark on the wrong letter`);
      if (!g) return;
      const want = readSyllable(g.pinyin);
      if (r.base !== want.base) err(where, `${g.id} is written "${s}", its card says "${g.pinyin}"`);
      else if (r.tone !== want.tone && r.tone !== 0) err(where, `${g.id} has tone ${r.tone}, its card says ${want.tone}`);
    });
    const said = spokenOf(printed, x.pinyin);
    // What the reader sees: the same letters with words joined, and a reason for every tone that changed.
    const plain = (t: string) => t.toLowerCase().replace(/[' ]/g, '');
    if (plain(pinyinText(x, 'base')) !== plain(x.pinyin) || plain(pinyinText(x)) !== plain(said)) err(where, 'the joined pinyin lost or changed a letter');
    if (syllables(x).map((y) => y.han).join('') !== han.join('')) err(where, 'the joined pinyin does not follow its characters');
    for (const y of toneChanges(x)) if (!toneNotes.some((n) => n.id === y.rule)) err(where, `no note explains the tone of ${y.han}`);
    if (said === x.pinyin ? x.spoken !== undefined : x.spoken !== said) err(where, `spoken is "${x.spoken ?? ''}", the rules give "${said}"`);
  };
  const known = (where: string, chars: string[], at: number) => {
    for (const c of chars) {
      const t = taughtAt.get(c);
      if (t === undefined) err(where, `${c} is never taught`);
      else if (t > at) err(where, `${c} is used before it is taught`);
    }
  };
  const inLesson = (where: string, chars: string[], no: number) => {
    known(where, chars, no);
    if (Math.max(...chars.map((c) => taughtAt.get(c) ?? -1)) < no) err(where, 'uses nothing from its lesson, it belongs to an earlier one');
  };

  // ---------- glyphs ----------
  unique(glyphs, 'glyphs');
  const usedAsPart = new Set(glyphs.flatMap((g) => g.parts));
  const recipe = new Map<string, string>();
  for (const g of glyphs) {
    const at = `glyph ${g.id}`, r = readSyllable(g.pinyin);
    if ([...g.id].length !== 1) err(at, 'id must be one character');
    if (r.marks > 1) err(at, 'two tone marks');
    if (r.tone !== g.tone) err(at, `tone is ${g.tone} but "${g.pinyin}" is ${r.tone}`);
    if (!SYLLABLE.test(r.base)) err(at, `"${g.pinyin}" is not a pinyin syllable`);
    if (!markIsPlacedRight(g.pinyin)) err(at, `"${g.pinyin}" has its mark on the wrong letter`);
    const file = `node_modules/hanzi-writer-data/${g.id}.json`;
    if (!existsSync(file)) err(at, 'has no stroke data');
    else {
      const n = (JSON.parse(readFileSync(file, 'utf8')) as { strokes: string[] }).strokes.length;
      if (n !== g.strokes) err(at, `says ${g.strokes} strokes, stroke data has ${n}`);
    }
    text(`${at} meaning`, g.meaning, LIMIT.meaning);
    text(`${at} origin`, g.origin, LIMIT.origin);
    text(`${at} story`, g.story, LIMIT.story);
    for (const l of LOCALES) if (HISTORY.test(g.story[l])) err(at, `R-16: the ${l} story sounds like history`);
    if (!g.hanViet) warn(at, 'has no Sino-Vietnamese reading');
    for (const p of g.parts) {
      if (!byId.has(p)) err(at, `part ${p} does not exist`);
      if (LOCALES.some((l) => !g.story[l].includes(p))) err(at, `the story does not point at its part ${p}`);
    }
    if (g.parts.length === 1) err(at, 'a single part cannot be fused');
    if (g.parts.length && g.partRoles?.length !== g.parts.length) err(at, 'R-14: every part needs a role');
    if (g.parts.length === 2) {
      const k = [...g.parts].sort().join('+');
      if (recipe.has(k)) err(at, `same parts as ${recipe.get(k)}`);
      recipe.set(k, g.id);
      const note = joinNote(g.id);
      if (!note) err(at, 'has no join note'); else text(`${at} join note`, note, 90);
      const sounding = g.partRoles?.some((x) => x === 'sound' || x === 'both') ?? false;
      if (sounding !== (soundClue(g.id) !== undefined)) err(at, 'sound clue and part roles disagree');
    }
    if (g.world === null) {
      if (g.kind !== 'component') err(at, 'has no world but is not a component');
      if (!usedAsPart.has(g.id)) err(at, 'is a component that nothing uses');
    } else {
      if (g.kind === 'component') err(at, 'is a component but has a world');
      const t = taughtAt.get(g.id);
      if (t === undefined) { err(at, 'is never taught in a lesson'); continue; }
      const nextWorld = LESSONS.filter((l) => +l.world[1]! <= +g.world![1]! + 1).length - 1;
      const inWords = words.filter((w) => w.glyphs.includes(g.id) && lessonNo(w.world, w.lesson) <= nextWorld).length;
      const inLines = sentences.filter((s) => sentenceText(s).includes(g.id) && lessonNo(s.world, s.lesson) <= nextWorld).length;
      if (!inWords && !NO_WORD_NEEDED.has(g.id)) err(at, 'is in no word');
      if (inWords < 2 || inLines < 2) warn(at, `R-17: in ${inWords} words and ${inLines} sentences by the end of the next world`);
    }
  }

  // Two characters under one label teach the wrong one: 国 and 水 were both "nước".
  for (const l of LOCALES) {
    const seen = new Map<string, string>();
    for (const g of glyphs.filter((x) => x.world)) {
      const k = boardLabel(g.meaning[l]), other = seen.get(k);
      if (other && !SAME_LABEL.has(other + g.id)) err(`glyph ${g.id}`, `has the same ${l} label as ${other}: "${k}"`);
      seen.set(k, g.id);
    }
  }

  // ---------- words ----------
  unique(words, 'words');
  for (const w of words) {
    const at = `word ${w.id}`;
    if (w.glyphs.join('') !== w.id) err(at, 'glyphs do not spell the word');
    inLesson(at, w.glyphs, lessonNo(w.world, w.lesson));
    if (w.pinyin !== w.pinyin.toLowerCase()) err(at, 'pinyin has a capital');
    pinyin(at, w.id, w);
    text(`${at} meaning`, w.meaning, LIMIT.meaning);
    if (w.hanViet !== undefined && !w.hanViet.trim()) err(at, 'hanViet is empty, leave it out instead');
    if (BANNED[0]![0].test(w.id)) err(at, BANNED[0]![1]);
  }

  // ---------- sentences ----------
  unique(sentences, 'sentences');
  const printed = new Map<string, string>();
  for (const s of sentences) {
    const at = `sentence ${s.id}`, line = sentenceText(s);
    if (!s.id.startsWith(`${s.world}-s`)) err(at, 'id does not match its world');
    if (printed.has(line)) err(at, `same as ${printed.get(line)}`);
    printed.set(line, s.id);
    inLesson(at, tokenGlyphs(line), lessonNo(s.world, s.lesson));
    pinyin(at, s.tokens.join(''), s);
    if (s.pinyin[0] !== s.pinyin[0]!.toUpperCase()) err(at, 'pinyin should start with a capital');
    if (!s.pinyin.endsWith({ '。': '.', '？': '?', '！': '!' }[s.end])) err(at, 'pinyin ends with another mark');
    for (const l of LOCALES) {
      if (!/[.?!]$/.test(s.meaning[l])) err(at, `${l} has no final mark`);
      if ((s.end === '？') !== s.meaning[l].endsWith('?')) err(at, `${l} and the Chinese disagree on being a question`);
    }
    if ((line.match(/，/g)?.length ?? 0) !== (s.pinyin.match(/,/g)?.length ?? 0)) err(at, 'commas differ between characters and pinyin');
    if (s.tokens.length < 2 || s.tokens.length > 8) err(at, `has ${s.tokens.length} tiles, needs 2 to 8`);
    s.tokens.forEach((t, i) => {
      const bare = tokenGlyphs(t).join('');
      if (t !== bare && t !== bare + COMMA) err(at, `tile "${t}" has an odd mark`);
      if (t.endsWith(COMMA) && i === s.tokens.length - 1) err(at, 'ends with a comma');
      if (!wordIds.has(bare) && !byId.has(bare) && !COUNTED.test(bare)) err(at, `tile "${bare}" is not a word, a character or a counted chunk`);
    });
    const sorted = (x: string[]) => [...x].sort().join('|'), seen = new Set([s.tokens.join('|')]);
    for (const o of s.altOrders ?? []) {
      if (sorted(o) !== sorted(s.tokens)) err(at, `other order ${o.join(' ')} does not use the same tiles`);
      if (seen.has(o.join('|'))) err(at, 'other order is a repeat');
      seen.add(o.join('|'));
    }
    for (const [re, why] of BANNED) if (re.test(line)) err(at, why);
    text(`${at} meaning`, s.meaning, LIMIT.sentence);
    const g = grammar.find((x) => x.id === s.grammar);
    if (!g) err(at, `grammar point ${s.grammar} does not exist`);
    else if (g.world > s.world) err(at, `uses ${g.id} before it is introduced`);
  }

  // ---------- grammar ----------
  unique(grammar, 'grammar');
  for (const g of grammar) {
    const at = `grammar ${g.id}`, mine = sentences.filter((s) => s.grammar === g.id);
    text(`${at} title`, g.title, LIMIT.title);
    text(`${at} explain`, g.explain, LIMIT.explain);
    for (const l of LOCALES) if (/[。？][,.)]|。 (là|is|becomes) /.test(g.explain[l].replace(/？\)/g, ''))) err(at, `${l} has two marks in a row`);
    if (!mine.some((s) => s.world === g.world)) { err(at, 'has no sentence in its own world'); continue; }
    // Words from a later lesson are welcome when their sound or meaning stands right behind them in brackets.
    const firstUse = Math.min(...mine.map((x) => lessonNo(x.world, x.lesson)));
    for (const l of LOCALES) for (const m of g.explain[l].matchAll(/[\p{Script=Han}，]+(?![\p{Script=Han}，]| ?\()/gu))
      for (const c of tokenGlyphs(m[0])) if ((taughtAt.get(c) ?? 999) > firstUse) warn(at, `${l} shows ${c} before its lesson with no reading beside it: ${m[0]}`);
    const until = lessonNo(g.world, 3);
    for (const c of tokenGlyphs(g.pattern + LOCALES.map((l) => g.title[l] + g.explain[l]).join(''))) {
      if (!PREVIEW[g.id]?.includes(c) && (taughtAt.get(c) ?? 999) > until) err(at, `mentions ${c}, which is not taught by the end of ${g.world}`);
    }
  }

  // ---------- tone notes ----------
  unique(toneNotes, 'tone notes');
  for (const n of toneNotes) {
    const at = `tone note ${n.id}`;
    text(`${at} title`, n.title, LIMIT.title); text(`${at} line`, n.line, LIMIT.toneLine); text(`${at} explain`, n.explain, LIMIT.explain);
    // The note is shown the first time such a change is met, so it may only use characters known by then.
    const first = Math.min(...[...words, ...sentences].filter((x) => toneChanges(x).some((y) => y.rule === n.id)).map((x) => lessonNo(x.world, x.lesson)));
    known(at, tokenGlyphs(LOCALES.map((l) => n.title[l] + n.line[l] + n.explain[l]).join('')), first);
  }
  for (const id of APART) if (!wordIds.has(id) && !COUNTED.test(id)) err('pinyin', `${id} is kept apart but is not in the course`);

  // ---------- Vietnamese readings stay out of the English game ----------
  for (const g of glyphs) for (const t of [g.meaning.en, g.origin.en, g.story.en]) if (/Vietnam/.test(t)) err(`glyph ${g.id}`, 'the English speaks of Vietnamese');

  // ---------- worlds and levels ----------
  if (worlds.length !== 6) err('worlds', `expected 6, found ${worlds.length}`);
  const ids = new Set<string>(), seeds = new Set<number>();
  for (const w of worlds) {
    text(`world ${w.id} name`, w.name, LIMIT.name);
    text(`world ${w.id} domain`, w.domain, LIMIT.title);
    text(`world ${w.id} blurb`, w.blurb, LIMIT.blurb);
    text(`world ${w.id} guardian`, w.guardian, LIMIT.guardian);
    if (w.levels.map((l) => l.id).join() !== LEVEL_ORDER.map((x) => `${w.id}-${x}`).join()) err(`world ${w.id}`, 'levels are not l1 p1 l2 p2 l3 b1 p3 boss');
    let done = lessonNo(w.id, 1) - 1; // last lesson finished before this level
    for (const l of w.levels) {
      const at = `level ${l.id}`;
      if (ids.has(l.id)) err(at, 'id used twice');
      ids.add(l.id);
      if (l.world !== w.id) err(at, 'is in the wrong world');
      if (l.kind === 'lesson') {
        done = lessonNo(w.id, l.lesson);
        if (l.glyphs.length < 4 || l.glyphs.length > 5) err(at, `teaches ${l.glyphs.length} characters`);
        for (const c of l.glyphs) if (byId.get(c)?.world !== w.id) err(at, `${c} belongs to another world`);
        const mine = (list: { id: string; world: string; lesson: number }[]) => list.filter((x) => x.world === w.id && x.lesson === l.lesson).map((x) => x.id).join();
        if (l.words.join() !== mine(words)) err(at, 'words differ from words.json');
        if (l.sentences.join() !== mine(sentences)) err(at, 'sentences differ from sentences.json');
      } else if (l.kind === 'puzzle') {
        const tiles = new Set(l.tiles), partsHere = new Set<string>();
        if (tiles.size !== l.tiles.length) err(at, 'a tile is listed twice');
        if (tiles.size < 4 || tiles.size > 6) err(at, `has ${tiles.size} kinds of tile, needs 4 to 6`);
        if (l.size.cols < 6 || l.size.cols > 7 || l.size.rows < 7 || l.size.rows > 8) err(at, 'board size is out of range');
        // The very first board is the one exception: small numbers and few moves, so a newcomer finds it neither empty nor daunting (playtest 1).
        if (l.moves < (l.id === 'w1-p1' ? 12 : 18) || l.moves > 30) err(at, `${l.moves} moves is out of range`);
        if (seeds.has(l.seed)) err(at, 'seed used twice');
        seeds.add(l.seed);
        if (!l.goals.length) err(at, 'has no goal');
        if (!l.fusions.length) err(at, 'has no fusion');
        for (const f of l.fusions) {
          const g = byId.get(f);
          if (!g || g.parts.length !== 2) { err(at, `${f} has no two-part recipe`); continue; }
          g.parts.forEach((p) => { partsHere.add(p); if (!tiles.has(p)) err(at, `${f} needs ${p}, which never falls`); });
          // Discovery (D-010): a character may be fused before its lesson when both parts are already taught
          // and it is taught later in this same world. The lesson then names something the player has made.
          const learned = (taughtAt.get(f) ?? 999) <= done;
          const discovery = g.world === w.id && g.parts.every((p) => (taughtAt.get(p) ?? 999) <= done);
          if (!learned && !discovery) err(at, `${f} is not taught yet and is not a discovery`);
        }
        const helpers = l.helpers ?? [], here = new Set([...l.tiles, ...l.fusions]);
        if (helpers.length > 3 || new Set(helpers).size !== helpers.length) err(at, 'has more than 3 helpers, or one twice');
        for (const h of helpers) {
          if (!HELPERS.has(h)) err(at, `${h} has no power`);
          if ((taughtAt.get(h) ?? 999) > done && !l.fusions.includes(h)) err(at, `helper ${h} is not taught yet and cannot be made here`);
          if (HELPER_NEEDS[h] && !HELPER_NEEDS[h].some((t) => here.has(t))) err(at, `helper ${h} has nothing to work on`);
        }
        if (helpers.length === 1 && helpers[0] === '大') err(at, '大 only makes another helper bigger');
        for (const loc of LOCALES) {
          const labels = new Map<string, string>();
          for (const id of new Set([...here, ...helpers])) {
            const k = boardLabel(byId.get(id)?.meaning[loc] ?? id);
            if (labels.has(k)) err(at, `${labels.get(k)} and ${id} both show "${k}" in ${loc}`);
            labels.set(k, id);
          }
        }
        if (l.mist && l.mist.length !== l.size.cols * l.size.rows) err(at, 'mist does not cover the board');
        for (const t of l.tiles) {
          if (!byId.has(t)) err(at, `tile ${t} does not exist`);
          if ((taughtAt.get(t) ?? 999) > done && !partsHere.has(t)) err(at, `tile ${t} is not taught and is not a part`);
        }
        for (const [k, id] of recipe) {
          const [a, b] = k.split('+') as [string, string];
          if (tiles.has(a) && tiles.has(b) && !l.fusions.includes(id)) err(at, `${a} and ${b} fall here but ${id} is not offered`);
        }
        for (const g of l.goals) {
          if (g.count < 1) err(at, 'a goal asks for nothing');
          if (g.kind === 'collect' && g.id && !tiles.has(g.id)) err(at, `collects ${g.id}, which never falls`);
          if (g.kind === 'fuse' && g.id && !l.fusions.includes(g.id)) err(at, `fuses ${g.id}, which is not offered`);
        }
      } else {
        known(at, l.glyphs, done);
        if (new Set(l.glyphs).size !== l.glyphs.length) err(at, 'a character is listed twice');
        if (l.kind === 'boss') {
          for (const x of l.words) if (words.find((y) => y.id === x)?.world !== w.id) err(at, `word ${x} is not from this world`);
          for (const x of l.sentences) if (sentences.find((y) => y.id === x)?.world !== w.id) err(at, `sentence ${x} is not from this world`);
          if (l.glyphs.length < 6 || l.words.length < 5 || l.sentences.length < 4) err(at, 'is too small');
        }
      }
    }
  }

  // ---------- story ----------
  unique(storyBeats, 'story'); unique(cast, 'cast');
  for (const c of cast) text(`cast ${c.id}`, c.name, LIMIT.name);
  const spokenLine = (at: string, l: StoryLine, no: number, world: string) => {
    text(at, l.text, LIMIT.line);
    if (!SPEAKERS.test(l.who) && !byId.has(l.who)) err(at, `nobody is called ${l.who}`);
    if (/^guardian-w/.test(l.who) && l.who.slice(9) >= world) err(at, `${l.who} has not been met yet`);
    known(at, LOCALES.flatMap((x) => tokenGlyphs(l.text[x])), no);
    if (tokenGlyphs(l.text.en).join() !== tokenGlyphs(l.text.vi).join()) err(at, 'the locales show different Chinese characters');
    if (l.zh === undefined) return;
    const s = sentences.find((x) => x.id === l.zh);
    if (!s) err(at, `sentence ${l.zh} does not exist`);
    else known(at, tokenGlyphs(sentenceText(s)), no);
  };
  for (const w of worlds) {
    const mine = storyBeats.filter((b) => b.world === w.id), last = lessonNo(w.id, 3);
    for (const need of ['arrive', 'boss-intro', 'boss-outro']) if (mine.filter((b) => b.when === need).length !== 1) err(`story ${w.id}`, `needs exactly one ${need}`);
    for (const b of mine) {
      const after = /^after:(.+)$/.exec(b.when)?.[1], i = w.levels.findIndex((l) => l.id === after);
      if (after && i < 0) err(`story ${b.id}`, `waits for ${after}, which is not in this world`);
      const no = b.when === 'arrive' ? lessonNo(w.id, 1) - 1 : after ? lessonNo(w.id, 1) - 1 + w.levels.slice(0, i + 1).filter((l) => l.kind === 'lesson').length : last;
      if (b.lines.length < 1 || b.lines.length > 6) err(`story ${b.id}`, `has ${b.lines.length} lines, needs 1 to 6`);
      b.lines.forEach((l, n) => spokenLine(`story ${b.id} line ${n + 1}`, l, no, w.id));
    }
    const b = bossSpec(w.id), at = `boss ${w.id}`;
    text(`${at} name`, b.pattern.name, LIMIT.name); text(`${at} tell`, b.pattern.tell, LIMIT.line);
    for (const t of [b.pattern, b.twist]) { if (!BOSS_TASKS.has(t.task)) err(at, `unknown task ${t.task}`); if (t.beats < 1 || t.beats > 6) err(at, `${t.beats} beats is out of range`); }
    spokenLine(`${at} twist`, b.twist.line, last, w.id);
    b.finale.lines.forEach((l, n) => spokenLine(`${at} finale ${n + 1}`, l, last, w.id));
    known(at, [b.bleached, b.finale.glyph], last);
    // The finishing blow is written from memory, so its strokes must have been practised in this world.
    const brush = new Set(w.levels.flatMap((l) => (l.kind === 'brush' ? l.glyphs : []))), f = b.finale.glyph, parts = byId.get(f)?.parts ?? [];
    if (!brush.has(f) && !(parts.length === 2 && parts.every((p) => brush.has(p)))) err(at, `${f} was never practised with the brush here`);
    if (b.finale.frame && !(sentences.find((s) => s.id === b.finale.frame && sentenceText(s).includes(f)))) err(at, `the frame ${b.finale.frame} has no ${f}`);
    if (b.gift) { text(`${at} gift`, b.gift.name, LIMIT.name); text(`${at} effect`, b.gift.effect, LIMIT.effect); }
    else if (w.id !== 'w6') err(at, 'gives no gift');
  }
  const pics = picturesToReview();
  if (pics.length) warn('pictures', `read the memory line beside its picture again: ${pics.map((p) => p.id).join(' ')} (npx tsx tools/content/pictures.ts)`);
  const counts = {
    characters: glyphs.filter((g) => g.world).length, components: glyphs.filter((g) => !g.world).length, words: words.length,
    sentences: sentences.length, 'grammar points': grammar.length, levels: worlds.flatMap((w) => w.levels).length, 'story beats': storyBeats.length,
  };
  return { errors, warnings, counts };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const r = validateContent();
  console.log(Object.entries(r.counts).map(([k, v]) => `${v} ${k}`).join(', '));
  r.warnings.forEach((x) => console.log('warning', x));
  r.errors.forEach((x) => console.log('ERROR', x));
  console.log(r.errors.length ? `${r.errors.length} errors` : `No errors, ${r.warnings.length} warnings`);
  process.exit(r.errors.length ? 1 : 0);
}
