// The puzzle pieces as a player sees them: every board's set told apart by colour, by value and by outline, with any kind of colour sight.
import { describe, expect, it } from 'vitest';
import { existsSync } from 'node:fs';
import painted from '@/art/generated/pieces.json';
import { glyphs } from '@/content';
import worlds from '@/content/data/worlds.json';
import { edge, glyphFit, glyphInk, hasTile, inkPoints, partsOf, pieceOf, pigments, shapes, tileSvg, toneOf, type Pigment } from '@/art/tiles';
// @ts-expect-error plain script, shared with the contact sheet
import { contrast, eyes, oklab, worst } from '../../../tools/art/vision.mjs';

type P2 = [number, number];
const boards = (worlds as { levels: { kind: string; id: string; tiles?: string[] }[] }[]).flatMap((w) => w.levels).filter((l) => l.tiles).map((l) => [l.id, l.tiles!] as const);
const pairs = (t: string[]) => t.flatMap((a, i) => t.slice(i + 1).map((b) => [a, b] as const));
const polys = (id: string) => (shapes[pieceOf(id)[0]].o as string[]).map((o, i) => edge(o, i));
const inside = (ps: P2[][], x: number, y: number) => ps.some((p) => { let on = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const [a, b] = p[i]!, [c, d] = p[j]!; if (b > y !== d > y && x < (c - a) * (y - b) / (d - b) + a) on = !on; } return on; });
/** The outline on a 48 px cell, as black and white points. */
const mask = (id: string) => { const ps = polys(id), out: boolean[] = []; for (let y = 0; y < 48; y++) for (let x = 0; x < 48; x++) out.push(inside(ps, (x + .5) * 4.3 - 3, (y + .5) * 4.3 - 3)); return out; };
const masks = new Map<string, boolean[]>(); const maskOf = (id: string) => { let m = masks.get(id); if (!m) masks.set(id, (m = mask(id))); return m; };
/** Share of two outlines that is not common to both. 0 is the same outline. */
const differ = (a: string, b: string) => { const A = maskOf(a), B = maskOf(b); let or = 0, and = 0; A.forEach((v, i) => { or += +(v || B[i]!); and += +(v && B[i]!); }); return 1 - and / or; };

describe('pieces on their boards', () => {
  it.each(boards)('%s: colours stay apart with normal, deuteranope and protanope sight', (_, t) => {
    for (const [a, b] of pairs(t)) expect(worst(pigments[pieceOf(a)[1]], pigments[pieceOf(b)[1]]), a + b).toBeGreaterThan(9.5);
  });
  it.each(boards)('%s: outlines differ at 48 px', (_, t) => {
    for (const [a, b] of pairs(t)) { expect(pieceOf(a)[0]).not.toBe(pieceOf(b)[0]); expect(differ(a, b), a + b).toBeGreaterThan(.1); }
  });
  it.each(boards)('%s: light and dark pieces are mixed', (_, t) => {
    for (const eye of eyes) { const L = t.map((id) => oklab(pigments[pieceOf(id)[1]], eye)[0]); expect(Math.max(...L) - Math.min(...L), eye).toBeGreaterThan(.35); }
  });
});
describe('pieces', () => {
  it('eight pigments in all, and the ink reads on both brush tones', () => {
    const all = Object.keys(pigments) as Pigment[]; expect(all).toHaveLength(8);
    for (const p of all) for (const c of [pigments[p], toneOf(p)]) expect(contrast(c, glyphInk(p)), p).toBeGreaterThanOrEqual(4.5);
  });
  it('the whole character lies on its piece', () => {
    const off: string[] = [];
    for (const { id } of glyphs) { const f = glyphFit(id, shapes[pieceOf(id)[0]].b)!, ps = polys(id), n = inkPoints(id), out = n.filter(([x, y]) => !inside(ps, f.cx + (x - f.mx) * f.k, f.cy + (y - f.my) * f.k)).length; if (out) off.push(`${id} ${pieceOf(id)[0]} ${out}/${n.length}`); }
    expect(off).toEqual([]);
  });
  it('the character is large: over half the piece', () => {
    for (const { id } of glyphs) { const f = glyphFit(id, shapes[pieceOf(id)[0]].b)!, m = inkPoints(id), w = Math.max(...m.map((p) => p[0])) - Math.min(...m.map((p) => p[0])), h = Math.max(...m.map((p) => p[1])) - Math.min(...m.map((p) => p[1])); expect(Math.max(w, h) * f.k, id).toBeGreaterThan(104); }
  });
  it('flat paint: no gradient, no filter', () => { for (const { id } of glyphs) expect(tileSvg(id)).not.toMatch(/gradient|filter/i); });
});
describe('the painted pictures', () => {
  const book = painted as Record<string, { file: string; look: string; mean: string; contrast: number }>;
  it('every piece is painted from its present outline and pigment', () => { for (const { id } of glyphs.filter((g) => hasTile(g.id))) { const x = partsOf(id); expect(book[id]?.look, `${id}: run node tools/art/pieces.mjs ${id}`).toBe(`${x.pig} ${x.seed}`); expect(existsSync(`src/art/pieces/${book[id]!.file}.webp`), id).toBe(true); } });
  it('the character reads on the real paint', () => { for (const [id, x] of Object.entries(book)) expect(x.contrast, id).toBeGreaterThanOrEqual(4.5); });
  it.each(boards)('%s: the real paint is as easy to tell apart', (_, t) => { for (const [a, b] of pairs(t)) expect(worst(book[a]!.mean, book[b]!.mean), a + b).toBeGreaterThan(8.5); });
});
