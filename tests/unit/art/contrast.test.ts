import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
const css = readFileSync('src/art/tokens.css', 'utf8');
const token = (n: string) => css.match(new RegExp(`--${n}:\\s*(#[0-9a-f]{6})`))![1];
const lum = (h: string) => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255)
  .map(c => c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)
  .reduce((s, c, i) => s + c * [0.2126, 0.7152, 0.0722][i], 0);
const ratio = (a: string, b: string) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + .05) / (y + .05); };
describe('text contrast', () => {
  const darks = ['ink', 'ink-2', 'ink-3', 'moss-d', 'jade-d', 'sky-d', 'dusk-d', 'lantern-d', 'sun-d', 'cinnabar-d', 'blossom-d', 'tone-1', 'tone-2', 'tone-3', 'tone-4', 'tone-0'];
  for (const d of darks) for (const bg of ['paper', 'paper-2']) it(`${d} on ${bg}`, () => expect(ratio(token(d), token(bg))).toBeGreaterThanOrEqual(4.5));
  it('world accents carry cream text and read on their own soft ground', () => {
    const rows = [...css.matchAll(/\[data-world='(w\d)'\] \{ --accent: (#\w{6}); --accent-d: (#\w{6}); --accent-soft: (#\w{6})/g)];
    expect(rows).toHaveLength(6);
    for (const [, , , d, soft] of rows) { expect(ratio(d, '#fffdf4')).toBeGreaterThanOrEqual(4.5); expect(ratio(d, soft)).toBeGreaterThanOrEqual(4.5); }
  });
  it('button pairs', () => {
    for (const m of css.matchAll(/--b: (#\w{6}); --b2: (#\w{6}); --lip: #\w{6}; --on: (#\w{6})/g)) { expect(ratio(m[1], m[3]), m[0]).toBeGreaterThanOrEqual(4.5); expect(ratio(m[2], m[3]), m[0]).toBeGreaterThanOrEqual(4.5); }
  });
});
