// The scores. All melodies are original to this game. Numbers are scale degrees (1 is the key note), a comma is an octave
// lower, an apostrophe an octave higher, 0 is a rest, and the figure after the colon is the length in beats.
// A bar must add up to `beats` and a section must have as many bars as chords: tests/unit/audio checks this.
//
// Hero motif: a fourth up from the low fifth, two steps, a leap to six, a fall to five.   5, 1 2 3 | 6 5
// It opens the title, sleeps in the home theme, turns fierce in the boss theme, and the Pale Scholar has a hollow copy
// that climbs the same way but never makes the leap, until the ending gives it back in major.

export type TrackId = 'title' | 'home' | 'w1' | 'w2' | 'w3' | 'w4' | 'w5' | 'w6' | 'boss' | 'scholar' | 'ending';
export type Lead = 'dizi' | 'erhu' | 'xiao' | 'pale' | 'zheng' | 'pipa' | 'piano' | 'wood' | '';
/** Layers: a arpeggio, b bass, p pad, d drums, s sparkle on bar lines, e echo of the tune an octave up on a bell. */
export interface Pass { sec: string; lead: Lead; layers: string; oct?: number }
export interface Score {
  key: number; bpm: number; beats: number; arp: 'zheng' | 'pipa' | 'piano' | 'wood'; pattern: number[]; drums?: string; low?: string; swing?: number; gain?: number;
  sections: Record<string, { chords: string; tune: string }>; form: Pass[];
}
const P = (sec: string, lead: Lead, layers: string, oct = 0): Pass => ({ sec, lead, layers, oct });

export const SCORES: Record<TrackId, Score> = {
  title: {
    key: 62, bpm: 80, beats: 4, arp: 'zheng', pattern: [0, 2, 4, 5, 6, 5, 4, 2], drums: 'O...o...O..oo...', gain: 1.05,
    sections: {
      I: { chords: 'I6 IV9', tune: '0:4 | 0:4' },
      A: { chords: 'I vi7 ii7 V I iii IV9 I', tune: '5,:1 1:1.5 2:.5 3:1 | 6:2 5:1 3:1 | 2:1.5 3:.5 5:1 2:1 | 5,:3 0:1 | 5,:1 1:1.5 2:.5 3:1 | 5:2 6:1 1\':1 | 6:1.5 5:.5 3:1 2:1 | 1:3 0:1' },
      B: { chords: 'IV I6 ii7 V vi7 iii vi7 Vs', tune: '1\':1.5 6:.5 5:1 6:1 | 3\':2 2\':1 1\':1 | 6:1 1\':1 2\':1 6:1 | 5:3 0:1 | 6:1.5 1\':.5 6:1 5:1 | 3:1 5:1 6:2 | 5:1 3:1 2:1.5 3:.5 | 2:3 0:1' },
    },
    form: [P('I', '', 'ap'), P('A', 'xiao', 'ap'), P('A', 'erhu', 'abps'), P('B', 'dizi', 'abpd'), P('A', 'erhu', 'abpde'), P('B', 'zheng', 'bp', 0)],
  },
  home: {
    key: 67, bpm: 70, beats: 4, arp: 'piano', pattern: [0, 2, 4, 5, 4, 2, 4, 2], gain: 1,
    sections: {
      A: { chords: 'I6 IV9 I Vs vi7 iii ii7 V', tune: '5,:1 1:1.5 2:.5 3:1 | 6:2 5:2 | 3:1 2:.5 1:.5 5,:2 | 2:3 0:1 | 3:1 6,:1 1:1 3:1 | 5:2 3:2 | 2:1 1:1 6,:1 1:1 | 2:3 0:1' },
      B: { chords: 'IV9 V iii vi7 IV9 I6 Vs I', tune: '6:1 5:1 1\':2 | 5:1 3:1 2:2 | 3:1.5 5:.5 5:2 | 6:1 3:1 1:2 | 6,:1 1:1 6:2 | 5:1 3:1 1:2 | 2:1.5 3:.5 5,:2 | 1:3 0:1' },
    },
    form: [P('A', 'piano', 'ap'), P('A', 'xiao', 'abp'), P('B', 'zheng', 'abps'), P('A', 'piano', 'bp'), P('B', 'xiao', 'abp')],
  },
  w1: {
    key: 65, bpm: 88, beats: 3, arp: 'zheng', pattern: [0, 3, 4, 5, 4, 3], drums: 'o.....t...t.', gain: 1,
    sections: {
      A: { chords: 'I6 vi7 IV9 I ii7 V I6 V', tune: '3:1 5:2 | 6:1 5:1 3:1 | 1\':2 6:1 | 5:3 | 6:1 5:1 2:1 | 2:2 5,:1 | 1:1 2:1 3:1 | 2:2 0:1' },
      C: { chords: 'I6 vi7 IV9 I ii7 V Vs I', tune: '3:1 5:2 | 6:1 5:1 3:1 | 1\':2 6:1 | 5:3 | 6:1 1\':1 6:1 | 5:1 3:1 2:1 | 2:1.5 3:.5 2:1 | 1:2 0:1' },
      B: { chords: 'IV9 I ii7 vi7 IV I6 V I', tune: '6:1.5 1\':.5 6:1 | 5:2 3:1 | 2:1 3:1 6:1 | 5:1 3:2 | 1\':1.5 2\':.5 1\':1 | 5:2 6:1 | 2:1 3:1 2:1 | 1:2 0:1' },
    },
    form: [P('A', 'dizi', 'a'), P('C', 'dizi', 'abp'), P('B', 'zheng', 'abpds'), P('A', 'erhu', 'abpd'), P('C', 'dizi', 'abpde'), P('B', 'xiao', 'ap')],
  },
  w2: {
    key: 58, bpm: 92, beats: 4, arp: 'pipa', pattern: [0, 3, 2, 4, 1, 4, 3, 2], drums: 'O..t..o.O..to.t.', swing: 0.12, gain: 1,
    sections: {
      A: { chords: 'I6 I IV9 V vi7 ii7 V I6', tune: '5:.5 3:.5 5:1 6:.5 5:.5 3:1 | 1:.5 2:.5 3:1 2:.5 1:.5 5,:1 | 6,:.5 1:.5 1:1 6:1 5:1 | 2:3 0:1 | 3:.5 5:.5 6:1 1\':.5 6:.5 5:1 | 6:.5 5:.5 2:1 3:.5 2:.5 1:1 | 2:1 5,:1 2:.5 3:.5 2:1 | 1:3 0:1' },
      B: { chords: 'vi7 iii IV9 I6 vi7 iii ii7 V', tune: '6:1.5 1\':.5 6:1 3:1 | 5:1.5 6:.5 5:1 3:1 | 1:1 6,:1 1:1 6:1 | 5:2 3:2 | 6:.5 1\':.5 2\':1 1\':.5 6:.5 3:1 | 5:1 3:1 5:2 | 6:1 5:.5 3:.5 2:2 | 5:2 2:1 0:1' },
    },
    form: [P('A', 'pipa', 'bd', 12), P('A', 'dizi', 'abpd', 12), P('B', 'erhu', 'abpd', 12), P('A', 'pipa', 'abpds', 12), P('B', 'xiao', 'ap', 12)],
  },
  w3: {
    key: 60, bpm: 108, beats: 4, arp: 'wood', pattern: [0, 4, 2, 4, 3, 4, 2, 4], drums: 'O.tto.t.O.t.o.tt', gain: 0.95,
    sections: {
      A: { chords: 'vi7 vi7 ii7 iii vi7 IV9 V vi', tune: '6,:.5 1:.5 2:.5 3:.5 5:.5 3:.5 2:1 | 3:1 6,:1 1:.5 2:.5 6,:1 | 2:.5 3:.5 5:.5 6:.5 5:1 2:1 | 3:2 0:1 5:.5 3:.5 | 6:1 5:.5 3:.5 5:.5 3:.5 2:.5 1:.5 | 1:.5 2:.5 6,:1 1:1 0:1 | 2:.5 3:.5 5:1 2:.5 1:.5 5,:1 | 6,:2 0:2' },
      B: { chords: 'IV9 V iii vi7 IV9 V iii vi', tune: '1\':1 6:.5 5:.5 6:1 1\':1 | 2\':1 1\':.5 6:.5 5:1 2\':1 | 3\':1.5 2\':.5 1\':.5 6:.5 5:1 | 6:2 3:1 5:1 | 6:.5 6:.5 1\':.5 6:.5 5:.5 3:.5 5:1 | 2:.5 3:.5 5:.5 3:.5 2:2 | 3:1 5:.5 6:.5 5:.5 3:.5 2:.5 1:.5 | 6,:3 0:1' },
    },
    form: [P('A', 'pipa', 'abd', 12), P('A', 'erhu', 'abpd', 12), P('B', 'dizi', 'abpd'), P('A', 'pipa', 'bds', 12), P('B', 'erhu', 'abpde')],
  },
  w4: {
    key: 67, bpm: 82, beats: 4, arp: 'wood', pattern: [0, 2, 4, 3, 5, 3, 4, 2], drums: 'O.....t...o...t.', gain: 1,
    sections: {
      A: { chords: 'ii7 V ii7 V IV9 I6 ii7 V', tune: '2:1.5 3:.5 5:2 | 6:1 5:1 2:2 | 2:1.5 3:.5 6:1 1\':1 | 5:3 0:1 | 6:1.5 5:.5 3:1 1:1 | 2:.5 3:.5 5:1 3:2 | 6,:1 1:1 2:1 3:1 | 2:3 0:1' },
      B: { chords: 'IV9 I6 vi7 ii7 IV9 I V I', tune: '1\':2 6:1 5:1 | 3:3 5:1 | 6:1 1\':1 3\':1 1\':1 | 2\':3 0:1 | 1\':1.5 6:.5 5:1 6:1 | 5:1 3:1 1:2 | 2:1 3:.5 2:.5 5,:2 | 1:3 0:1' },
    },
    form: [P('A', 'xiao', 'a'), P('A', 'xiao', 'abpd'), P('B', 'zheng', 'abps', -12), P('A', 'erhu', 'abpd'), P('B', 'dizi', 'abpd')],
  },
  w5: {
    key: 64, bpm: 102, beats: 4, arp: 'zheng', pattern: [0, 4, 5, 4, 3, 4, 5, 4], drums: 'O.t.o.t.O.t.oot.', gain: 0.95,
    sections: {
      A: { chords: 'I6 V vi7 IV9 I V IV9 Vs', tune: '1:.5 3:.5 5:1.5 6:.5 5:1 | 2:.5 3:.5 5:1 2:2 | 3:.5 5:.5 6:1.5 1\':.5 6:1 | 6:1 5:1 1\':2 | 3\':1 2\':.5 1\':.5 5:2 | 6:.5 5:.5 2:1 5:2 | 6:1 1\':1 6:.5 5:.5 3:1 | 2:3 0:1' },
      B: { chords: 'IV9 V I6 vi7 IV V I6 I', tune: '6:.5 1\':.5 2\':1 1\':1 6:1 | 5:1 2\':2 1\':1 | 3\':2 5:1 3\':1 | 1\':1 6:2 0:1 | 6:.5 1\':.5 1\':1 6:1 5:1 | 2:1 3:1 5:2 | 6:1 5:.5 3:.5 2:.5 3:.5 1:1 | 1:3 0:1' },
    },
    form: [P('A', 'dizi', 'abd'), P('B', 'erhu', 'abpd'), P('A', 'zheng', 'abpds'), P('B', 'dizi', 'abpde'), P('A', 'xiao', 'ap')],
  },
  w6: {
    key: 63, bpm: 66, beats: 4, arp: 'piano', pattern: [0, 2, 4, 5, 6, 5, 4, 2], gain: 1.05,
    sections: {
      A: { chords: 'vi7 IV9 I6 Vs vi7 ii7 iii vi', tune: '3:2 6:1 5:1 | 6:1 1\':1 6:2 | 5:1.5 6:.5 5:.5 3:.5 1:1 | 2:3 0:1 | 3:2 6:1 1\':1 | 2\':1.5 1\':.5 6:2 | 5:1 3:1 2:.5 3:.5 5:1 | 6:3 0:1' },
      B: { chords: 'IV9 V iii vi7 ii7 V I6 V', tune: '1\':2 6:1 1\':1 | 2\':1.5 3\':.5 2\':1 1\':1 | 3\':1 5:1 6:1 5:1 | 6:3 3:1 | 2:1 3:1 6:2 | 5:2 2:1 3:1 | 1:1 2:1 3:1 5:1 | 2:3 0:1' },
    },
    form: [P('A', 'zheng', 'ap'), P('A', 'erhu', 'abp'), P('B', 'xiao', 'abps'), P('A', 'erhu', 'abpe'), P('B', 'piano', 'bp')],
  },
  boss: {
    key: 65, bpm: 124, beats: 4, arp: 'pipa', pattern: [0, 0, 2, 0, 3, 0, 2, 1], drums: 'O..oO.o.O..oOooo', low: 'x.xx..x.x.xx.x.x', gain: 1,
    sections: {
      I: { chords: 'vi5 vi5', tune: '0:4 | 0:4' },
      A: { chords: 'vi vi IV9 V vi vi7 ii7 iii', tune: '6,:1 6,:.5 1:.5 2:1 3:1 | 6:1.5 5:.5 3:2 | 1:1 1:.5 2:.5 6,:2 | 2:1 3:.5 2:.5 5,:2 | 6,:1 6,:.5 1:.5 2:1 3:1 | 6:1 1\':1 6:1 5:1 | 6:1.5 5:.5 2:2 | 3:3 0:1' },
      B: { chords: 'IV9 V vi vi7 IV9 V iii vi', tune: '3:1 6:1.5 1\':.5 1\':1 | 5:1 2\':2 1\':.5 6:.5 | 3\':2 1\':1 6:1 | 6:3 0:1 | 6:1 1\':1 6:.5 5:.5 3:1 | 5:1 2:1 3:.5 5:.5 2:1 | 3:1.5 5:.5 3:1 2:1 | 6,:3 0:1' },
    },
    form: [P('I', '', 'bd'), P('A', 'erhu', 'bd'), P('A', 'pipa', 'abpd'), P('B', 'dizi', 'abpd'), P('I', '', 'd'), P('A', 'erhu', 'abpde'), P('B', 'erhu', 'abpd')],
  },
  scholar: { // Master Bai: the motif low and bare, over fifths with no third, never reaching the leap
    key: 65, bpm: 56, beats: 4, arp: 'piano', pattern: [0, -1, -1, 2, -1, -1, 3, -1], gain: 1,
    sections: {
      A: { chords: 'vi5 iii5 vi5 ii5 vi5 ii5 iii5 vi5', tune: '3,:1 6,:1.5 1:.5 2:1 | 3:3 0:1 | 3,:1 6,:1.5 1:.5 2:1 | 6,:3 0:1 | 0:4 | 3:1 2:1.5 1:.5 6,:1 | 3,:3 0:1 | 0:4' },
    },
    form: [P('A', 'pale', 'p'), P('A', '', 'aps'), P('A', 'pale', 'aps')],
  },
  ending: { // the same low tune, now in major. It makes the leap at last, and the hero motif answers it
    key: 65, bpm: 66, beats: 4, arp: 'zheng', pattern: [0, 2, 4, 5, 6, 5, 4, 2], drums: 'O.......O...o...', gain: 1.05,
    sections: {
      A: { chords: 'I IV9 vi7 V I iii IV9 I', tune: '5,:1 1:1.5 2:.5 3:1 | 6:3 5:1 | 3:1 5:1.5 3:.5 2:1 | 2:3 0:1 | 5,:1 1:1.5 2:.5 3:1 | 5:2 6:1 5:1 | 3:1 2:1.5 3:.5 2:1 | 1:3 0:1' },
      B: { chords: 'IV9 V iii vi7 ii7 V I6 I', tune: '1\':2 6:1 1\':1 | 2\':2 1\':1 6:1 | 5:1.5 6:.5 3:2 | 6:1 5:1 3:2 | 2:1 3:1 6:1.5 5:.5 | 5:2 2:1 3:1 | 1:1 2:1 3:1 2:1 | 1:3 0:1' },
    },
    form: [P('A', 'xiao', 'p'), P('A', 'erhu', 'abp'), P('B', 'dizi', 'abpds'), P('A', 'erhu', 'abpde'), P('B', 'piano', 'ap')],
  },
};

/** Chord tones in semitones from the key note, low to high, over two octaves. Names follow the scale degree. */
export const CHORDS: Record<string, number[]> = {
  I: [0, 7, 12, 16, 19, 24, 28], I6: [0, 7, 12, 16, 21, 24, 28], ii7: [2, 9, 12, 17, 21, 24, 29], iii: [4, 11, 16, 19, 23, 28, 31],
  IV: [5, 12, 17, 21, 24, 29, 33], IV9: [5, 12, 17, 19, 21, 24, 29], V: [7, 14, 19, 23, 26, 31, 35], Vs: [7, 14, 19, 24, 26, 31, 36],
  vi: [9, 16, 21, 24, 28, 33, 36], vi7: [9, 16, 19, 24, 28, 31, 36],
  vi5: [9, 16, 21, 28, 33, 40, 45], iii5: [4, 11, 16, 23, 28, 35, 40], ii5: [2, 9, 14, 21, 26, 33, 38],
};

export interface Tone { at: number; len: number; semi: number }
const DEG = [0, 0, 2, 4, 5, 7, 9, 11];
/** Parse a tune into bars of notes. at and len are in beats, at is counted from the start of its bar. */
export function parseTune(tune: string): { bars: Tone[][]; lengths: number[] } {
  const bars: Tone[][] = [], lengths: number[] = [];
  for (const bar of tune.split('|')) {
    let at = 0; const notes: Tone[] = [];
    for (const tok of bar.trim().split(/\s+/)) {
      const m = /^([0-7])([',]*):(\d*\.?\d+)$/.exec(tok); if (!m) throw new Error(`Bad note ${tok}`);
      const len = Number(m[3]); let semi = DEG[Number(m[1])]; for (const c of m[2]) semi += c === ',' ? -12 : 12;
      if (m[1] !== '0') notes.push({ at, len, semi }); at += len;
    }
    bars.push(notes); lengths.push(at);
  }
  return { bars, lengths };
}
