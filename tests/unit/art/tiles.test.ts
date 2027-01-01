import { describe, expect, it } from 'vitest';
import { glyphs } from '@/content';
import icons from '@/art/generated/icons.json';
import { hasTile, pieceOf, tileSvg } from '@/art/tiles';
describe('tiles', () => {
  it('every character in the content has its own charm', () => { expect(glyphs.map((g) => g.id).filter((id) => !hasTile(id))).toEqual([]); });
  it('no two characters share both silhouette and colour', () => { const k = glyphs.map((g) => pieceOf(g.id).join()); expect(new Set(k).size).toBe(k.length); });
  it('carries the character itself', () => { for (const g of glyphs) expect(tileSvg(g.id).match(/<path/g)!.length, g.id).toBeGreaterThan(3); });
});
it('every icon has a drawing', () => { for (const [k, v] of Object.entries(icons)) expect(v.every((d) => d.startsWith('M')), k).toBe(true); });
