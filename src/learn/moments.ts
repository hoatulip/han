// "Back to the moment" (CR-10): the line of the story in which something missed was said.
import type { Sentence, Speaker, WorldId } from '@/contract/types';
import { allLevels, getSentence, sentences, storyBeats, tokenGlyphs } from '@/content';
import { itemOf, glyphOf, plain, type Step } from './session';

export interface Moment { who: Speaker; world: WorldId; sentence: Sentence }
/** Where in the course a beat plays, as a place between levels. Only beats the learner has reached may come back. */
const placeOf = (world: WorldId, when: string): number => {
  const at = (id: string) => allLevels.findIndex((l) => l.id === id), boss = allLevels.findIndex((l) => l.world === world && l.kind === 'boss');
  return when.startsWith('after:') ? at(when.slice(6)) + 0.5 : when === 'boss-intro' ? boss - 0.1 : when === 'boss-outro' ? boss + 0.5 : allLevels.findIndex((l) => l.world === world) - 0.1;
};
const said = storyBeats.flatMap((b) => b.lines.filter((l) => l.zh && sentences.some((s) => s.id === l.zh)).map((l) => ({ who: l.who, world: b.world, sentence: getSentence(l.zh!), at: placeOf(b.world, b.when) })));

/** The moment for a missed step: its own sentence first, otherwise the shortest line with that word or character in it. */
export function momentOf(step: Step, level: number): Moment | undefined {
  const it = itemOf(step), g = glyphOf(step), known = said.filter((x) => x.at < level);
  const own = it?.type === 'sentence' ? known.find((x) => x.sentence.id === it.id) : undefined;
  if (own || it?.type === 'sentence') return own;
  const has = (s: Sentence) => (it?.type === 'word' ? s.tokens.some((t) => plain(t) === it.id) : !!g && s.tokens.some((t) => tokenGlyphs(t).includes(g)));
  return known.filter((x) => has(x.sentence)).sort((a, b) => a.sentence.tokens.join('').length - b.sentence.tokens.join('').length)[0];
}
