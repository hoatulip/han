import { allLevels } from '@/content';
import * as S from '@/learn/session';
const [, , pat = 'w1-l1', seeds = '2'] = process.argv;
for (const l of allLevels.filter((x) => x.id.includes(pat))) for (let seed = 1; seed <= +seeds; seed++) { const h = S.historyBefore(l, 'en'); const s = l.kind === 'lesson' ? S.buildSession(l, h, seed) : l.kind === 'boss' ? S.buildBoss(l, h, seed) : S.buildBrush(l as any, h, seed);
  console.log('## ' + l.id, seed, s.length, Math.round(S.seconds(s)) + 's\n' + s.map((x: any) => [x.kind, x.ask ?? x.mode ?? '', x.want ?? '', x.item?.id ?? x.glyph ?? x.sentence ?? x.word ?? x.glyphs ?? '', (x.options ?? []).join('|')].join(' ')).join('\n')); }
