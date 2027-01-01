// Sound effects, built from the same strings, wood, bells, water and air as the music, and tuned to the music's key.
import type { SfxName } from '@/contract/types';
import type { Mixer } from './context';
import { BELL, breezeData, custom, dropData, hz, noise, note, partialsData, play, type Inst } from './synth';

/** Which element answers when a character is made or cast. Everything else is plain. Play, not etymology. */
const FAMILIES: [string, number, number][] = [['水雨雪喝茶鱼', 1, 4], ['火', 2, 1], ['山', 3, 2], ['明日月', 4, 3]];
const family = (id: string) => FAMILIES.find(([set]) => id !== '' && [...id].some((c) => set.includes(c)));
export const castLevel = (id: string, big: boolean) => (family(id)?.[1] ?? 0) * 2 + (big ? 1 : 0);
export const fuseLevel = (id: string) => family(id)?.[2] ?? 0;

/** Five-note scale, in semitones. Every rising sequence walks along it, so nothing can clash. */
const PENTA = [0, 2, 4, 7, 9];
export const step = (n: number) => PENTA[((n % 5) + 5) % 5] + 12 * Math.floor(n / 5);

type Out = Pick<Mixer, 'ctx' | 'sfx' | 'sfxRoom'>;

/** Schedules one effect at time t. root is the midi note of the first degree of the current music (60 to 71). */
export function renderSfx(m: Out, name: SfxName, lvl: number, t: number, root: number) {
  const { ctx, sfx: out, sfxRoom: room } = m;
  const boost = name === 'fuse' ? 1.35 : name === 'charDone' || name === 'unlock' ? 1.2 : 1;
  const n = (i: Inst, midi: number, at: number, g: number, send = 0.25, pan = 0, lp?: number) => {
    const b = note(ctx, i, midi); play(ctx, b.buffer, out, t + at, g * boost, { rate: b.rate, room, send, pan, lp });
  };
  const air = (key: string, at: number, g: number, len: number, a: number, b: number, q = 1.1, att = 0.25, send = 0.2, grain = 0, pan = 0) =>
    play(ctx, custom(ctx, `air-${key}`, 0.6, (sr) => breezeData(sr, len, a, b, q, att, 3, grain)), out, t + at, g, { room, send, pan });
  const drop = (f: number, at: number, g: number, len = 0.16, send = 0.35, pan = 0) =>
    play(ctx, custom(ctx, 'drop', 0.7, (sr) => dropData(sr, 520, 0.18)), out, t + at, g, { rate: (f / 520) * (0.16 / len) ** 0.2, room, send, pan });
  // Level 0 is the first step. Seventeen steps, a little over three octaves of the five-note scale, then it stays at the top.
  const L = Math.max(0, Math.min(16, Math.round(lvl) || 0));

  switch (name) {
    case 'tap': n('wood', root + 12, 0, 0.3, 0.08); break;
    case 'swap': air('swap', 0, 0.16, 0.14, 900, 2200); n('wood', root + 7, 0.02, 0.27, 0.1); n('wood', root + 12, 0.075, 0.3, 0.1); break;
    case 'badSwap': n('wood', root + 2, 0, 0.3, 0.08, 0, 1100); n('wood', root, 0.1, 0.27, 0.08, 0, 1000); break;
    case 'match': case 'cascade': {
      const k = root + 7 + step(name === 'match' ? Math.min(L, 4) : L), g = name === 'match' ? 0.5 : 0.48 + 0.006 * L;
      n('wood', k, 0, g, 0.2); n('pipa', k, 0.004, g * 0.55, 0.3);
      n('jade', k + 12, 0.055, g * 0.34, 0.45, 0.2); if (L >= 3) n('pipa', root + 7 + step(L + 2), 0.07, g * 0.4, 0.4, -0.2);
      if (L >= 6) n('bell', root + 7 + step(L + 4) - 12, 0.1, g * 0.3, 0.5); break;
    }
    case 'fuse': fuse(Math.abs(Math.round(lvl) || 0) % 5); break;
    case 'special': // a gong breath under a rising sweep of strings
      air('special', 0, 0.2, 0.7, 500, 3600, 0.9, 0.6, 0.5);
      [0, 1, 2, 3, 4, 5, 6, 7].forEach((i) => n('zheng', root + step(i), 0.045 * i, 0.15 + 0.012 * i, 0.45, -0.35 + 0.1 * i));
      n('bell', root + 12, 0.38, 0.24, 0.6); n('drum', 45, 0.36, 0.34, 0.3); break;
    case 'correct': n('zheng', root + 12 + 4, 0, 0.42, 0.35); n('zheng', root + 12 + 7, 0.09, 0.46, 0.4); n('bell', root + 24, 0.09, 0.18, 0.5); break;
    case 'wrong': // a low felt note that settles down a step: try again, nothing lost
      n('piano', root - 5, 0, 0.2, 0.25, 0, 1300); n('piano', root - 8, 0.15, 0.18, 0.3, 0, 1100); break;
    case 'strokeOk': // bristles on paper, then ink sings one step higher for each stroke
      air('stroke', 0, 0.3, 0.26, 1500, 3400, 0.9, 0.18, 0.25, 0.5); air('ink', 0.02, 0.17, 0.34, 420, 760, 1.6, 0.35, 0.3);
      n('pipa', root + step(L), 0.05, 0.28, 0.4, 0, 2600); n('jade', root + 12 + step(L), 0.06, 0.11, 0.5); break;
    case 'strokeMiss': air('scratch', 0, 0.24, 0.17, 2600, 1300, 1.4, 0.12, 0.08, 0.9); n('wood', root - 3, 0.04, 0.28, 0.1, 0, 900); break;
    case 'charDone': // one long sweep of the sleeve, and the character rings
      air('sleeve', 0, 0.26, 0.6, 600, 2600, 0.9, 0.4, 0.4);
      [0, 2, 4, 5, 7].forEach((i, j) => n('zheng', root + step(i), 0.1 + 0.05 * j, 0.19, 0.5, -0.2 + 0.1 * j));
      n('bell', root + 12, 0.36, 0.2, 0.6); n('drum', 48, 0.1, 0.22, 0.25); break;
    case 'star': { const k = root + 12 + [0, 4, 7, 12][Math.min(3, L)]; n('bell', k, 0, 0.26, 0.5); n('jade', k + 12, 0.03, 0.13, 0.5); air('spark', 0, 0.07, 0.3, 3000, 5200, 1.5, 0.2, 0.3, 0.8); break; }
    case 'win': { // the hero motif, answered by the whole band
      const mel: [number, number][] = [[-5, 0], [0, 0.18], [2, 0.42], [4, 0.52], [9, 0.72], [7, 1.02]];
      mel.forEach(([s, at], i) => { n('zheng', root + 12 + s, at, 0.24, 0.45); n('pipa', root + s, at, 0.14, 0.3); if (i > 3) n('bell', root + 12 + s, at, 0.14, 0.6); });
      [0, 7, 12, 16, 19].forEach((s, i) => n('zheng', root - 12 + s, 1.05 + 0.03 * i, 0.16, 0.5, -0.3 + 0.15 * i));
      n('drum', 43, 0, 0.34, 0.3); n('drum', 43, 0.72, 0.3, 0.3); n('drum', 40, 1.02, 0.42, 0.4); air('win', 0.5, 0.15, 0.9, 500, 3200, 0.9, 0.55, 0.5); break;
    }
    case 'lose': // the same motif, half remembered
      [[-5, 0], [0, 0.24], [2, 0.54], [0, 0.8]].forEach(([s, at]) => n('piano', root + s, at, 0.24, 0.5, 0, 1400)); air('fade', 0.5, 0.1, 1, 1400, 500, 0.9, 0.3, 0.5); break;
    case 'unlock': air('gate', 0, 0.2, 0.7, 300, 1500, 1, 0.5, 0.4); n('drum', 43, 0.02, 0.36, 0.3);
      [0, 7, 12, 16, 21, 19].forEach((s, i) => n('zheng', root + s, 0.2 + 0.085 * i, 0.2, 0.5, -0.25 + 0.1 * i)); n('bell', root + 19, 0.64, 0.2, 0.6); break;
    case 'ink': { const k = root + 12 + step(L % 5); drop(hz(k - 12), 0, 0.42, 0.2, 0.3); n('jade', k, 0.05, 0.1, 0.5); break; } // one drop into the well
    case 'tell': // the boss breathes in: air drawn upward, a low string drawn tight, then a held silence
      play(ctx, custom(ctx, 'inhale', 0.6, (sr) => breezeData(sr, 0.75, 320, 2300, 1.3, 0.86, 9)), out, t, 0.36, { room, send: 0.35 });
      n('drum', 36, 0, 0.3, 0.3); [0, 0.24, 0.42, 0.55, 0.64].forEach((at, i) => n('pipa', root - 12 + (i > 2 ? 1 : 0), at, 0.1 + 0.025 * i, 0.25, 0, 1500)); break;
    case 'cast': cast(lvl >> 1, (lvl & 1) === 1); break;
    case 'page': air('page', 0, 0.22, 0.24, 1800, 4200, 0.8, 0.3, 0.12, 0.7); air('page2', 0.11, 0.11, 0.13, 3600, 2000, 0.9, 0.2, 0.1, 0.8); break;
  }

  /** A written character leaves the brush. Family: 0 plain, 1 water, 2 fire, 3 earth, 4 light. Big is the 大 version: lower, longer, wider. */
  function cast(family: number, big: boolean) {
    const T = 0.16, G = big ? 1.25 : 1, k = root + 12 - (big ? 5 : 0), tail = big ? 0.65 : 0.5;
    air('flick', 0, 0.3 * G, 0.3, 700, 3600, 0.9, 0.5, 0.3); n('zheng', k - 5, 0.02, 0.14, 0.4); n('drum', big ? 38 : 45, T, 0.34 * G, tail * 0.6); if (big) n('drum', 33, T + 0.02, 0.4, 0.4);
    if (family === 1) {
      air(big ? 'flood' : 'pour', T - 0.04, 0.34 * G, big ? 1.3 : 0.9, 1700, 320, 1, 0.2, tail, 0.45);
      (big ? [7, 5, 4, 2, 1, 0, -2] : [5, 4, 2, 1, 0]).forEach((i, j) => drop(hz(k + step(i)), T + 0.07 * j, 0.2, 0.16, tail, 0.3 - 0.1 * j)); n('zheng', k, T + 0.1, 0.2, tail);
    } else if (family === 2) {
      air(big ? 'inferno' : 'flame', T - 0.05, 0.4 * G, big ? 1.2 : 0.8, 300, big ? 1500 : 2100, 0.8, 0.2, tail, 0.35);
      play(ctx, custom(ctx, 'crackle', 0.55, (sr) => crackle(sr)), out, t + T, 0.2 * G, { room, send: 0.25 }); [0, 4, 7].forEach((x, j) => n('pipa', k + x, T + 0.03 * j, 0.2, tail));
    } else if (family === 3) {
      air(big ? 'landslide' : 'rumble', T, 0.34 * G, big ? 1.3 : 0.85, 240, 120, 1.1, 0.12, tail, 0.6); n('drum', big ? 29 : 34, T + 0.01, 0.45 * G, tail);
      [0, 1, 2, 3].forEach((i, j) => n('wood', k - 12 + step(i), T + 0.07 * j, 0.24, 0.3)); n('bass', k - 24, T, 0.3, 0.3); n('zheng', k, T + 0.28, 0.2, tail);
    } else if (family === 4) {
      air('beam', T - 0.05, 0.13, 0.9, 2400, 6000, 1.2, 0.3, tail, 0.5); [0, 2, 3, 5, 7, 8].forEach((i, j) => n('bell', k + step(i), T + 0.04 * j, 0.13, 0.6, -0.4 + 0.15 * j)); n('zheng', k, T, 0.24, 0.6); n('zheng', k + 7, T, 0.18, 0.6);
    } else { n('zheng', k, T, 0.25, tail); n('pipa', k + 7, T + 0.03, 0.2, tail); n('jade', k + 12, T + 0.06, 0.13, 0.5); }
  }

  /** The signature sound. Two strings a fifth apart lean in to one note, then the element answers. */
  function fuse(el: number) {
    const k = root + 12;
    for (const [from, pan] of [[-5, -0.5], [7, 0.5]] as const) {
      const b = note(ctx, 'zheng', k + from), s = play(ctx, b.buffer, out, t, 0.2, { rate: b.rate, room, send: 0.4, pan });
      s.playbackRate.setValueAtTime(b.rate, t + 0.06); s.playbackRate.exponentialRampToValueAtTime(b.rate * 2 ** (-from / 12), t + 0.21);
    }
    air('join', 0, 0.2, 0.34, 700, 3000, 1, 0.75, 0.3);
    const T = 0.22; n('drum', 48, T, 0.34, 0.3); // the meeting point
    if (el === 0) { // wood: bars and leaves climbing
      [0, 1, 2, 3, 5].forEach((i, j) => n('wood', k + step(i), T + 0.055 * j, 0.26, 0.3, -0.3 + 0.15 * j)); n('zheng', k, T, 0.25, 0.5); n('zheng', k + 7, T + 0.02, 0.17, 0.5);
      air('leaves', T + 0.05, 0.13, 0.6, 2600, 4400, 0.9, 0.25, 0.4, 0.9);
    } else if (el === 1) { // fire: a rush of air and crackle
      air('blaze', T - 0.05, 0.34, 0.75, 380, 1900, 0.8, 0.22, 0.35, 0.35); n('pipa', k, T, 0.25, 0.4); n('pipa', k + 4, T + 0.03, 0.2, 0.4); n('pipa', k + 12, T + 0.06, 0.22, 0.45);
      play(ctx, custom(ctx, 'crackle', 0.55, (sr) => crackle(sr)), out, t + T, 0.16, { room, send: 0.2 });
    } else if (el === 2) { // earth: a deep drum and settling stone
      n('drum', 36, T, 0.52, 0.35); n('drum', 41, T + 0.14, 0.24, 0.3); n('bass', k - 24, T, 0.3, 0.3); n('wood', k - 12, T + 0.07, 0.28, 0.3); n('wood', k - 5, T + 0.14, 0.24, 0.3); n('zheng', k, T + 0.02, 0.22, 0.5);
      air('dust', T, 0.16, 0.6, 700, 260, 0.9, 0.1, 0.3, 0.6);
    } else if (el === 3) { // metal: a struck bowl with a slow shimmer
      const bowl = custom(ctx, 'bowl', 0.8, (sr) => partialsData(sr, 440, 2.4, [...BELL, [1.006, 0.7, 2.2], [2.71, 0.25, 1.6]] as never, 0.002));
      play(ctx, bowl, out, t + T, 0.3, { rate: hz(k) / 440, room, send: 0.6 }); n('jade', k + 12, T + 0.05, 0.18, 0.5, 0.3); n('jade', k + 19, T + 0.1, 0.14, 0.5, -0.3);
    } else { // water: drops falling into a pool
      [0, 2, 4, 5, 3].forEach((i, j) => drop(hz(k + step(i)), T + 0.065 * j, 0.24, 0.16, 0.5, -0.3 + 0.15 * j)); n('zheng', k, T, 0.22, 0.6); n('piano', k + 7, T + 0.03, 0.18, 0.6);
      air('ripple', T, 0.14, 0.8, 900, 420, 1.4, 0.15, 0.5, 0.4);
    }
    n('bell', k + 12, T + 0.03, 0.09, 0.6);
  }
}

function crackle(sr: number) {
  const n = Math.floor(sr * 0.6), x = new Float32Array(n), r = noise(23); let next = 0;
  for (let i = 0; i < n; i++) if (i >= next) {
    const a = (0.4 + 0.6 * Math.abs(r())) * (1 - i / n), len = Math.floor(sr * (0.002 + 0.004 * Math.abs(r()))); let lp = 0;
    for (let j = 0; j < len && i + j < n; j++) { lp += 0.5 * (r() - lp); x[i + j] += lp * a * (1 - j / len) ** 2; }
    next = i + Math.floor(sr * (0.008 + 0.05 * Math.abs(r())));
  }
  return x;
}
