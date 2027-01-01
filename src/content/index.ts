// Content API. Owned by the content lane. The signatures are the contract; the data behind them grows.
import type { Glyph, GrammarPoint, Level, Sentence, Word, World, WorldId } from '@/contract/types';
import glyphData from './data/glyphs.json';
import wordData from './data/words.json';
import sentenceData from './data/sentences.json';
import grammarData from './data/grammar.json';
import worldData from './data/worlds.json';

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
