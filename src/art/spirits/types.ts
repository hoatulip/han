import type { Mood } from '../index';
/** A picture on the 200 x 200 page, as an SVG string. */
export type Draw = (mood: Mood) => string;
