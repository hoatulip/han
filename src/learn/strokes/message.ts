// Turns a grade into one sentence a teacher would say. Pure: returns string keys and the directions to fill in.
import type { Dir, Pt, StrokeGrade } from './grader';
import { describeStroke, resample } from './grader';

export interface StrokeMessage { key: string; dirs?: Dir[]; m?: number; n?: number }

export function strokeMessage(g: StrokeGrade, points: readonly Pt[], median: readonly Pt[], index: number): StrokeMessage {
  const dirs = describeStroke(median).dirs, n = index + 1;
  switch (g.reason) {
    case 'ok': return { key: g.missedHook ? 'wHook' : 'wNice' };
    case 'short': return { key: 'wShort' };
    case 'long': return { ...(g.crossed ? { key: 'wCrossed' } : { key: 'wTwoStrokes', n }) };
    case 'corner': return { key: 'wCorner', dirs };
    case 'direction': return { key: 'wDirection', dirs };
    case 'order': return { key: 'wOrder', dirs, m: (g.matched ?? 0) + 1, n };
    case 'repeat': return { key: 'wRepeat', dirs, m: (g.matched ?? 0) + 1, n };
    case 'start': case 'place': {
      const mid = (p: readonly Pt[]): Pt => { const q = resample(p); return [q.reduce((s, v) => s + v[0], 0) / q.length, q.reduce((s, v) => s + v[1], 0) / q.length]; };
      const a = mid(points), b = mid(median), dx = b[0] - a[0], dy = b[1] - a[1];
      return { key: Math.abs(dy) >= Math.abs(dx) ? (dy < 0 ? 'wHigher' : 'wLower') : dx < 0 ? 'wLeft' : 'wRight' };
    }
    default: return { key: 'wShape', dirs };
  }
}
