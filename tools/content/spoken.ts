// Spoken pinyin: the tones people say, worked out from the dictionary tones in `pinyin`.
// Rules (docs/LOCALIZATION.md, "Pinyin"): 一 and 不 change before certain tones, 不 is light inside A 不 A, and a third tone
// before a third tone rises. Run `npx tsx tools/content/spoken.ts` to write the `spoken` field into words.json and sentences.json.
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const MARK = ['', '\u0304', '\u0301', '\u030c', '\u0300'];
const toneOf = (s: string) => { for (const c of s.normalize('NFD')) { const i = MARK.indexOf(c); if (i > 0) return i; } return 0; };
/** Same letters, another tone. The mark stays on the same vowel; the neutral tone drops it. */
function withTone(s: string, tone: number): string {
  const d = [...s.normalize('NFD')], i = d.findIndex((c) => MARK.indexOf(c) > 0);
  if (i < 0) return s;
  if (tone) d[i] = MARK[tone]!; else d.splice(i, 1);
  return d.join('').normalize('NFC');
}

/** `text` is the characters with their commas, `pinyin` the dictionary line. */
export function spokenOf(text: string, pinyin: string): string {
  const syl = pinyin.split(' ').map((s) => ({ body: s.replace(/[,.?!]/g, ''), mark: s.replace(/[^,.?!]/g, '') }));
  const han = [...text].filter((c) => /\p{Script=Han}/u.test(c));
  const stop = (i: number) => syl[i]!.mark !== ''; // a pause follows
  const tone = syl.map((s) => toneOf(s.body));
  const said = [...tone];
  han.forEach((c, i) => {
    const next = i + 1 < han.length && !stop(i) ? i + 1 : -1;
    if (c === '不' && next > 0) said[i] = i > 0 && han[i - 1] === han[next] ? 0 : tone[next] === 4 ? 2 : 4;
    if (c === '一' && next > 0 && !'月日'.includes(han[next]!)) said[i] = tone[next] === 4 ? 2 : 4;
  });
  for (let i = 0; i < han.length;) {
    let j = i;
    while (j + 1 < han.length && said[i] === 3 && said[j + 1] === 3 && !stop(j)) j++;
    // In "我很好" the subject stands a little apart, so 很好 changes and 我 keeps its tone.
    const from = j - i >= 2 && han[i + 1] === '很' ? i + 1 : i;
    for (let k = from; k < j; k++) said[k] = 2;
    i = j + 1;
  }
  return syl.map((s, i) => (said[i] === tone[i] ? s.body : withTone(s.body, said[i]!)) + s.mark).join(' ');
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  for (const name of ['words', 'sentences']) {
    const file = fileURLToPath(new URL(`../../src/content/data/${name}.json`, import.meta.url));
    let n = 0;
    const out = (JSON.parse(readFileSync(file, 'utf8')) as Record<string, any>[]).map((x) => {
      const { spoken: _old, ...rest } = x;
      const s = spokenOf(x.tokens ? x.tokens.join('') : x.id, x.pinyin);
      if (s === x.pinyin) return rest;
      n++;
      return Object.fromEntries(Object.entries(rest).flatMap(([k, v]) => (k === 'pinyin' ? [[k, v], ['spoken', s]] : [[k, v]])));
    });
    writeFileSync(file, JSON.stringify(out, null, 1) + '\n');
    console.log(`${name}: ${n} of ${out.length} change in speech`);
  }
}
