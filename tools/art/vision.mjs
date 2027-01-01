// How far apart two colours are, also for people who do not see red and green apart. Used by the piece tests and the piece sheet.
// Simulation: Machado, Oliveira and Fernandes 2009, full severity, on linear RGB. Distance: OKLab, times 100.
const M = {
  normal: [1, 0, 0, 0, 1, 0, 0, 0, 1],
  deutan: [.367322, .860646, -.227968, .280085, .672501, .047413, -.011820, .042940, .968881],
  protan: [.152286, 1.052583, -.204868, .114503, .786281, .099216, -.003882, -.048116, 1.051998],
};
export const eyes = Object.keys(M);
const lin = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255).map(c => c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4);
const see = (h, eye) => { const [r, g, b] = lin(h), m = M[eye]; return [0, 3, 6].map(i => Math.min(1, Math.max(0, m[i] * r + m[i + 1] * g + m[i + 2] * b))); };
export const seenAs = (h, eye) => '#' + see(h, eye).map(c => Math.round((c <= .0031308 ? c * 12.92 : 1.055 * c ** (1 / 2.4) - .055) * 255).toString(16).padStart(2, '0')).join('');
export function oklab(h, eye = 'normal') {
  const [r, g, b] = see(h, eye);
  const l = Math.cbrt(.4122214708 * r + .5363325363 * g + .0514459929 * b), m = Math.cbrt(.2119034982 * r + .6806995451 * g + .1073969566 * b), s = Math.cbrt(.0883024619 * r + .2817188376 * g + .6299787005 * b);
  return [.2104542553 * l + .793617785 * m - .0040720468 * s, 1.9779984951 * l - 2.428592205 * m + .4505937099 * s, .0259040371 * l + .7827717662 * m - .808675766 * s];
}
export const apart = (a, b, eye = 'normal') => { const A = oklab(a, eye), B = oklab(b, eye); return 100 * Math.hypot(A[0] - B[0], A[1] - B[1], A[2] - B[2]); };
/** The same, worst case over every kind of sight. */
export const worst = (a, b) => Math.min(...eyes.map(e => apart(a, b, e)));
export const contrast = (a, b) => { const [x, y] = [a, b].map(h => { const [r, g, b2] = lin(h); return .2126 * r + .7152 * g + .0722 * b2; }).sort((p, q) => q - p); return (x + .05) / (y + .05); };
/** CSS filter matrix for a whole picture, as an SVG feColorMatrix (linearRGB). */
export const matrixOf = eye => { const m = M[eye]; return [0, 3, 6].map(i => `${m[i]} ${m[i + 1]} ${m[i + 2]} 0 0`).join(' ') + ' 0 0 0 1 0'; };
