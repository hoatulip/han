// A camera for anything that stands on the ground, so that every edge of a house, bridge or stall runs to the same horizon.
// space({ hz, H }) : hz is the horizon on the page, H the height of the eye in metres. World: x right, y up from the ground, z away.
import { ink, shape } from './kit.mjs';
export const space = ({ hz = 1196, H = 2.6, F = 1500, cx = 540 } = {}) => {
  const V = (x, y, z) => [cx + F * x / z, hz - F * (y - H) / z], pt = (...p) => V(...p).map(v => v.toFixed(1)).join(',');
  return { V, pt, /** How many page units a metre is at this depth. */ m: z => F / z, /** Depth of the ground at a height on the page. */ depth: y => F * H / (y - hz),
    /** A flat piece with sharp corners. */ quad: (ps, c, x = '') => shape(ps.map(p => pt(...p) + '!').join(' '), c, x), /** A flat piece with soft corners. */ soft: (ps, c, x = '') => shape(ps.map(p => pt(...p)).join(' '), c, x),
    /** A beam or an edge from a to b. */ bar: (a, b, c, w, x = '') => ink([a, a.map((v, i) => (v + b[i]) / 2), b].map(p => pt(...p)).join(' '), c, w, x), /** A bent line through points. */ run: (ps, c, w, x = '') => ink(ps.map(p => pt(...p)).join(' '), c, w, x) };
};
