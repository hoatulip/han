import { afterEach, describe, expect, it, vi } from 'vitest';
import { existsSync, readdirSync } from 'node:fs';
import { audioSettings, castSfx, fuseSfx, hasVoice, music, preloadVoice, say, sfx, stopVoice, unlockAudio } from '@/audio';
import { CHORDS, SCORES, parseTune } from '@/audio/scores';
import { step } from '@/audio/sfx';
import { partialsData, pluckData } from '@/audio/synth';
import { stretchData } from '@/audio/voice';
import manifest from '@/audio/voice/manifest.json';
import { glyphs, sentences, words } from '@/content';

/** Strongest pitch near f, by autocorrelation. */
const pitchOf = (x: Float32Array, sr: number, f: number) => {
  let best = 0, at = 0; const o = Math.floor(sr * 0.1), N = 4000;
  for (let L = Math.floor(sr / f / 1.3); L <= sr / f * 1.3; L++) { let c = 0; for (let i = 0; i < N; i++) c += x[o + i] * x[o + i + L]; if (c > best) { best = c; at = L; } }
  return sr / at;
};

describe('audio without a sound device (jsdom has none)', () => {
  it('never throws and never rejects', async () => {
    unlockAudio(); unlockAudio(); sfx('fuse', 3); sfx('cascade', 99); sfx('tap', Number.NaN); castSfx('水', true); castSfx(''); fuseSfx('林'); music.play('w1'); music.play('nope' as never); music.stop(); stopVoice();
    preloadVoice(['日', 'nope', 'constructor']);
    await expect(say('日')).resolves.toBeUndefined(); await expect(say('no such id', { slow: true })).resolves.toBeUndefined(); await expect(say('toString')).resolves.toBeUndefined();
  });
  it('accepts settings changes at any time', () => { audioSettings.value = { sfx: 0, music: 0, voice: 0, muted: true }; sfx('win'); audioSettings.value = { sfx: 0.7, music: 0.35, voice: 1, muted: false }; });
});

describe('device voice fallback', () => {
  afterEach(() => { vi.unstubAllGlobals(); });
  const stub = (langs: string[], speak: (u: { onend?: () => void; onerror?: () => void; text: string }) => void) => {
    vi.stubGlobal('SpeechSynthesisUtterance', class { lang = ''; constructor(public text: string) {} });
    vi.stubGlobal('speechSynthesis', { getVoices: () => langs.map((lang) => ({ lang })), speak, cancel() {} });
  };
  it('speaks the characters of an id that has no clip', async () => { const said: string[] = []; stub(['zh-CN'], (u) => { said.push(u.text); u.onend?.(); }); await say('鑫'); expect(said).toEqual(['鑫']); });
  it('stays silent when the device has no Mandarin voice', async () => { const f = vi.fn(); stub(['en-US'], f); await say('鑫'); expect(f).not.toHaveBeenCalled(); });
  it('resolves on error and when stopped', async () => { stub(['zh-CN'], (u) => u.onerror?.()); await say('鑫'); stub(['zh-CN'], () => {}); const p = say('鑫'); await Promise.resolve(); stopVoice(); await p; });
});

describe('scores', () => {
  for (const [id, s] of Object.entries(SCORES)) it(`${id}: bars add up, chords exist, tune stays in the scale`, () => {
    for (const sec of Object.values(s.sections)) {
      const { bars, lengths } = parseTune(sec.tune), chords = sec.chords.split(' ');
      expect(bars.length).toBe(chords.length); for (const l of lengths) expect(l).toBeCloseTo(s.beats, 6);
      for (const c of chords) expect(CHORDS[c], c).toBeDefined();
      for (const n of bars.flat()) { expect([0, 2, 4, 7, 9]).toContain(((n.semi % 12) + 12) % 12); }
    }
    for (const p of s.form) expect(s.sections[p.sec]).toBeDefined();
  });
  it('every tune sits where its instrument sounds good', () => {
    for (const [id, s] of Object.entries(SCORES)) for (const p of s.form) for (const n of parseTune(s.sections[p.sec].tune).bars.flat()) {
      const midi = s.key + n.semi + (p.oct ?? 0); if (!p.lead) continue;
      expect(midi, `${id} ${p.sec} ${p.lead}`).toBeGreaterThanOrEqual(p.lead === 'dizi' ? 57 : ['zheng', 'pipa', 'piano'].includes(p.lead) ? 45 : 53); expect(midi, `${id} ${p.sec} ${p.lead}`).toBeLessThanOrEqual(88);
    }
  });
});

describe('synthesis', () => {
  it('cascade steps always rise', () => { for (let i = 1; i < 20; i++) expect(step(i)).toBeGreaterThan(step(i - 1)); });
  it('strings and bars are in tune to within 10 cents', () => {
    for (const f of [110, 220, 440]) for (const x of [pluckData(44100, f, { bright: 0.6, t60: 3, len: 0.5 }), partialsData(44100, f, 0.5, [[1, 1, 2]])])
      expect(Math.abs(1200 * Math.log2(pitchOf(x, 44100, f) / f))).toBeLessThan(10 + 1200 * Math.log2(1 + f / 44100));
  });
  it('slow playback lengthens without changing pitch', () => {
    const sr = 24000, x = Float32Array.from({ length: sr }, (_, i) => Math.sin(2 * Math.PI * 220 * i / sr)), y = stretchData(x, sr, 1.5);
    expect(y.length).toBe(36000); expect(Math.abs(pitchOf(y, sr, 220) - 220)).toBeLessThan(3);
  });
});

describe('voice manifest', () => {
  const files = new Set(readdirSync('src/audio/voice').filter((f) => f.endsWith('.mp3')).map((f) => f.slice(0, -4)));
  const clips = manifest.clips as Record<string, { f?: string; m?: string; s?: string }>;
  it('points only at files that exist, and no file is unused', () => {
    const used = new Set(Object.values(clips).flatMap((c) => [c.f, c.m, c.s]).filter((x): x is string => !!x));
    for (const u of used) { expect(files.has(u), u).toBe(true); expect(u).toMatch(/^[a-z0-9-]+$/); } for (const f of files) expect(used.has(f), f).toBe(true);
  });
  it('hasVoice agrees with the manifest', () => { for (const x of [...glyphs, ...words, ...sentences]) expect(hasVoice(x.id)).toBe(x.id in clips); expect(hasVoice('constructor')).toBe(false); expect(existsSync('src/audio/voice/manifest.json')).toBe(true); });
});
