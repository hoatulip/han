import { describe, expect, it } from 'vitest';
import { allLevels, fusionOf, getGlyph, getSentence, getWord } from '@/content';
describe('content contract', () => {
  it('every id a level uses exists', () => {
    for (const l of allLevels) {
      if (l.kind === 'puzzle') [...l.tiles, ...l.fusions].forEach(getGlyph);
      else { l.glyphs.forEach(getGlyph); if (l.kind !== 'brush') { l.words.forEach(getWord); l.sentences.forEach(getSentence); } }
    }
  });
  it('fusion works in either order', () => {
    expect(fusionOf('日', '月')?.id).toBe('明');
    expect(fusionOf('月', '日')?.id).toBe('明');
    expect(fusionOf('山', '水')).toBeUndefined();
  });
});
