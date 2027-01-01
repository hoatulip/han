import raw from './data.json';
import type { Pt } from './grader';
export interface CharData { s: string[]; m: Pt[][] }
const all = raw as unknown as Record<string, CharData>;
/** Outlines and medians in a 0..1024 box, y down. Undefined when the character has no data. */
export const strokeData = (char: string): CharData | undefined => (Object.hasOwn(all, char) ? all[char] : undefined);
export const strokeChars = Object.keys(all);
