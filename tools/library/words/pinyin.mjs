// Pinyin helpers for the word library: split "báitiān" into one syllable per character, and work out the spoken tones.
const MARK = { '\u0304': 1, '\u0301': 2, '\u030c': 3, '\u0300': 4 };
export const plain = (s) => s.normalize('NFD').replace(/[\u0304\u0301\u030c\u0300]/g, '').normalize('NFC').toLowerCase();
export const toneOf = (s) => { for (const c of s.normalize('NFD')) if (MARK[c]) return MARK[c]; return 0; };
export const withTone = (s, tone) => {
  const d = s.normalize('NFD').replace(/[\u0304\u0301\u030c\u0300]/g, (m) => Object.keys(MARK).find((k) => MARK[k] === tone));
  return d.normalize('NFC');
};
const INITIAL = 'b p m f d t n l g k h j q x zh ch sh r z c s y w'.split(' ');
const FINALS = 'a o e i u ü ai ei ui ao ou iu ie üe ue er an en in un ün ang eng ing ong ia iao ian iang iong ua uo uai uan uang üan'.split(' ');
const OK = new Set(['ng', 'm', ...FINALS.filter((f) => /^[aoe]/.test(f)), ...INITIAL.flatMap((i) => FINALS.map((f) => i + f))]);
const HAN = /\p{Script=Han}/u;

/** One syllable per character, parted by spaces. Final 儿 that only colours the syllable before it is written "r". */
export function splitPinyin(text, han) {
  const n = [...han].filter((c) => HAN.test(c)).length, last = [...han].at(-1);
  const chunks = text.replace(/[’·-]/g, "'").split(/[\s']+/).filter(Boolean);
  const out = [];
  const walk = (ci, pos, acc) => {
    if (ci === chunks.length) { if (acc.length === n) out.push(acc); return; }
    const c = chunks[ci];
    if (pos === c.length) return walk(ci + 1, 0, acc);
    if (acc.length >= n) return;
    if (pos > 0 && /^[aoe]/.test(plain(c.slice(pos)))) return;
    for (let len = Math.min(6, c.length - pos); len > 0; len--) {
      const s = c.slice(pos, pos + len);
      if (OK.has(plain(s))) walk(ci, pos + len, [...acc, s]);
      else if (s === 'r' && last === '儿' && pos + 1 === c.length && ci === chunks.length - 1) walk(ci, pos + 1, [...acc, 'r']);
    }
  };
  walk(0, 0, []);
  const valid = out.filter((a) => a.every((s) => s === 'r' || [...s.normalize('NFD')].filter((m) => MARK[m]).length <= 1));
  if (valid.length !== 1) throw new Error(`cannot split "${text}" for ${han}: ${JSON.stringify(valid)}`);
  // 不 and 一 get their dictionary tones back; the spoken form is worked out again below.
  const cs = [...han].filter((c) => HAN.test(c));
  return valid[0].map((s, i) => (cs[i] === '不' && toneOf(s) ? 'bù' : cs[i] === '一' && toneOf(s) ? 'yī' : s)).join(' ');
}

const KEEP_YI = ['第一', '一月', '一号', '一楼', '一一', '十一', '二〇', '一九', '一八', '星期一', '周一', '礼拜一', '初一', '统一', '唯一', '万一', '一等', '一层', '一班'];
// Neutral syllables that were third tone and still lift the one before them.
const LIFT = ['小姐', '哪里', '想想', '走走', '洗洗', '等等', '讲讲'];

/** The line as people say it, or undefined when nothing changes. Throws when three third tones meet: a person decides that. */
export function spoken(pinyin, han) {
  const raw = pinyin.split(' '), cs = [...han].filter((c) => HAN.test(c));
  if (raw.length !== cs.length) throw new Error(`${han}: ${cs.length} characters, ${raw.length} syllables`);
  const bare = raw.map((s) => s.replace(/[,.?!:;]/g, '')), tail = raw.map((s, i) => s.slice(bare[i].length));
  const said = [...bare];
  const text = cs.join('');
  for (let i = 0; i < cs.length; i++) {
    const next = bare[i + 1], stop = !!tail[i] || next === undefined;
    if (cs[i] === '不' && !stop && toneOf(bare[i]) === 4 && toneOf(next) === 4) said[i] = withTone(bare[i], 2);
    if (cs[i] === '一' && !stop && toneOf(bare[i]) === 1 && !KEEP_YI.some((k) => { const at = text.indexOf(k, Math.max(0, i - k.length + 1)); return at >= 0 && at <= i && i < at + k.length; })) {
      said[i] = withTone(bare[i], toneOf(next) === 4 || cs[i + 1] === '个' ? 2 : 4);
    }
  }
  for (let i = 0; i < cs.length - 1; i++) {
    const third = (k) => k < cs.length && toneOf(bare[k]) === 3;
    if (third(i) && !tail[i] && third(i + 1)) {
      if (third(i + 2) && !tail[i + 1]) throw new Error(`${han}: three third tones in a row, write the spoken form by hand`);
      said[i] = withTone(bare[i], 2);
    }
    if (third(i) && LIFT.includes(cs[i] + cs[i + 1]) && !third(i + 1)) said[i] = withTone(bare[i], 2);
  }
  const line = said.map((s, i) => s + tail[i]).join(' ');
  return line === pinyin ? undefined : line;
}
