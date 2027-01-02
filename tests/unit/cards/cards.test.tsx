import { describe, expect, it } from 'vitest';
import { existsSync, readdirSync, statSync } from 'node:fs';
import { render } from 'preact';
import { Card, Evolve, hasCard, OldForm, stagesOf } from '@/cards';
import manifest from '@/cards/generated/manifest.json';
const dir = 'src/cards/generated', all = Object.entries(manifest);
describe('character cards', () => {
  it('has the first twelve', () => { for (const c of '山水火木人大日月口小林明') expect(hasCard(c), c).toBe(true); });
  it('bakes only cards that keep the character true', () => {
    for (const [c, m] of all) { expect(m.m1, `${c} coverage`).toBeGreaterThanOrEqual(95); expect(m.m2, `${c} spill`).toBeLessThanOrEqual(30); expect(m.m3, `${c} parts and holes`).toBe(true); expect(m.m4, `${c} contrast`).toBeGreaterThanOrEqual(95); }
  });
  it('keeps files and manifest in step, each small', () => {
    expect(readdirSync(dir).filter((f) => f.endsWith('.webp')).sort()).toEqual(all.map(([, m]) => m.file).sort());
    for (const [c, m] of all) { expect(existsSync(`${dir}/${m.file}`)).toBe(true); expect(statSync(`${dir}/${m.file}`).size, c).toBe(m.bytes); expect(m.bytes, c).toBeLessThan(32000); }
  });
  it('draws a picture with a name, and falls back to the character', () => {
    const el = document.createElement('div');
    render(<Card id="山" size={120} title="mountain" />, el); const img = el.querySelector('img')!; expect(img.alt).toBe('mountain'); expect(img.width).toBe(120);
    render(<Card id="龘" />, el); expect(el.querySelector('img')).toBeNull(); expect(el.textContent).toBe('龘');
    expect(hasCard('constructor')).toBe(false); expect(stagesOf('constructor')).toEqual(['picture', 'modern']);
  });
  it('shows old forms only where they are checked, and walks through them', () => {
    const el = document.createElement('div'), lines = (c: string, k: number) => { render(<OldForm id={c} k={k} title={c} />, el); return [...el.querySelectorAll('path[fill^=rgb]')].reduce((n, x) => n + x.getAttribute('d')!.split('M').length - 1, 0); };
    for (const c of '山水火木人大日月口小林明') expect(stagesOf(c), c).toEqual(['picture', 'oracle', 'seal', 'modern']);
    expect(stagesOf('好')).toEqual(['picture', 'modern']);
    expect([lines('小', 0), lines('小', 1), lines('月', 0), lines('月', 1), lines('水', .5)]).toEqual([3, 3, 2, 3, 5]); expect(el.innerHTML).not.toContain('NaN');
    const at = (c: string, n: number) => { render(<Evolve id={c} progress={n} modern={<b>{c}</b>} />, el); return [!!el.querySelector('img'), !!el.querySelector('svg'), !!el.querySelector('b')]; };
    expect([at('山', 0), at('山', 1), at('山', 2), at('山', 3)]).toEqual([[true, false, false], [false, true, false], [false, true, false], [false, false, true]]);
    expect([at('好', 0), at('好', 2)]).toEqual([[false, false, false], [false, false, true]]);
  });
});
