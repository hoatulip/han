// Content API. Owned by the content lane. The signatures are the contract; the data behind them grows.
import type { BossSpec, StoryBeat, Glyph, GrammarPoint, L10n, Level, Sentence, Word, World, WorldId } from '@/contract/types';
import glyphData from './data/glyphs.json';
import wordData from './data/words.json';
import sentenceData from './data/sentences.json';
import grammarData from './data/grammar.json';
import worldData from './data/worlds.json';
import storyData from './data/story.json';

export const glyphs = glyphData as unknown as Glyph[];
export const words = wordData as unknown as Word[];
export const sentences = sentenceData as unknown as Sentence[];
export const grammar = grammarData as unknown as GrammarPoint[];
export const worlds = worldData as unknown as World[];

const index = <T extends { id: string }>(list: T[]) => new Map(list.map((x) => [x.id, x]));
const g = index(glyphs), w = index(words), s = index(sentences), gr = index(grammar), wo = index(worlds);
const need = <T,>(m: Map<string, T>, id: string, what: string): T => {
  const v = m.get(id);
  if (!v) throw new Error(`Unknown ${what}: ${id}`);
  return v;
};
export const getGlyph = (id: string) => need(g, id, 'glyph');
export const getWord = (id: string) => need(w, id, 'word');
export const getSentence = (id: string) => need(s, id, 'sentence');
export const getGrammar = (id: string) => need(gr, id, 'grammar point');
export const getWorld = (id: WorldId) => need(wo, id, 'world');
export const allLevels: Level[] = worlds.flatMap((x) => x.levels);
export const getLevel = (id: string) => {
  const l = allLevels.find((x) => x.id === id);
  if (!l) throw new Error(`Unknown level: ${id}`);
  return l;
};
/** The glyph made by joining these parts, in either order, or undefined. */
export const fusionOf = (a: string, b: string) =>
  glyphs.find((x) => x.parts.length === 2 && ((x.parts[0] === a && x.parts[1] === b) || (x.parts[0] === b && x.parts[1] === a)));

export { APART, pinyinText, syllables, toneChanges, toneNote, toneNotes } from './pinyin';
export type { Syllable, ToneNote, ToneRule } from './pinyin';

const HAN = /\p{Script=Han}/gu;
/** Only the characters of a tile or text: "大，" gives ["大"]. Use it before looking anything up. */
export const tokenGlyphs = (token: string): string[] => token.match(HAN) ?? [];
/** The whole sentence as printed, with its commas and final mark: "山大，人小。" */
export const sentenceText = (x: Sentence): string => x.tokens.join('') + x.end;

/** How much help the sound part still gives today. Only play the part's sound as a hint when this is 'clear' or 'rough'. */
const SOUND_CLUE: Record<string, 'clear' | 'rough' | 'lost'> = {
  妈: 'clear', 爸: 'clear', 们: 'clear', 吗: 'clear', 想: 'clear', 和: 'clear',
  猫: 'rough', 很: 'rough', 狗: 'rough', 吃: 'rough', 你: 'lost', 的: 'lost', 家: 'lost',
};
export const soundClue = (id: string) => SOUND_CLUE[id];

/** One honest line for the moment two parts join: what each part does, or that only today's shape matches. */
export function joinNote(id: string): L10n | undefined {
  const x = getGlyph(id);
  if (x.parts.length !== 2 || !x.partRoles) return undefined;
  if (x.partRoles.includes('shape')) return { en: 'These parts match today\'s shape. The history is different.', vi: 'Hai phần này khớp với hình chữ ngày nay. Lịch sử của chữ thì khác.' };
  const clue = SOUND_CLUE[id];
  if (!clue) return { en: 'Two meanings together.', vi: 'Hai phần nghĩa ghép lại.' };
  const si = x.partRoles.findIndex((r) => r === 'sound' || r === 'both');
  const s = getGlyph(x.parts[si]!), m = x.parts[1 - si]!;
  if (clue === 'clear') return { en: `${m} gives the meaning. ${s.id} (${s.pinyin}) gives the sound: ${x.pinyin}.`, vi: `${m} chỉ nghĩa. ${s.id} (${s.pinyin}) chỉ âm: ${x.pinyin}.` };
  if (clue === 'rough') return { en: `${m} gives the meaning. ${s.id} (${s.pinyin}) sounds only a little like ${x.pinyin} today.`, vi: `${m} chỉ nghĩa. ${s.id} (${s.pinyin}) nay chỉ còn hơi giống ${x.pinyin}.` };
  return { en: `${s.id} gave the sound long ago. You can no longer hear it.`, vi: `${s.id} từng chỉ âm từ rất lâu. Nay không còn nghe ra nữa.` };
}

/** Names for the speech box. Guardians are named by getWorld(id).guardian, see speakerName. */
export const cast = storyData.cast as { id: string; name: L10n }[];
/** Who is speaking in this world: a cast member, a guardian (at home or visiting), or a character by its own id. */
export const speakerName = (who: string, world: WorldId): L10n => {
  const guest = /^guardian(?:-(w[1-6]))?$/.exec(who);
  if (guest) return getWorld((guest[1] ?? world) as WorldId).guardian;
  return cast.find((c) => c.id === who)?.name ?? { en: who, vi: who };
};

/** Story beats and guardian fights. See docs/STORY.md. */
export const storyBeats = storyData.beats as unknown as StoryBeat[];
export const beatAt = (world: WorldId, when: StoryBeat['when']) => storyBeats.find((b) => b.world === world && b.when === when);
export const bossSpec = (world: WorldId): BossSpec => {
  const b = (storyData.bosses as unknown as BossSpec[]).find((x) => x.world === world);
  if (!b) throw new Error(`No guardian for ${world}`);
  return b;
};
/** The beat in which a sentence is spoken, so a missed item can lead back to its moment. */
export const storyOf = (sentenceId: string) => storyBeats.find((b) => b.lines.some((l) => l.zh === sentenceId));
