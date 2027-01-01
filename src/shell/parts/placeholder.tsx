// Stand-ins, drawn from simple matte shapes, for paintings and story the other lanes are making. Replaced through ./index.tsx.
import { useState } from 'preact/hooks';
import { sfx } from '@/audio';
import type { WorldId } from '@/contract/types';
import { between, GATE, heightFor, spotsFor, type Spot } from '../levels';
import { Zh } from '../ui/bits';
import { getGlyph } from '@/content';
import type { LandmarkKind, LandmarkState, StoryBeat } from './index';

interface Key { ground: string[]; edge: string; tuft: string[]; trunk: string; water: string; foam: string; light: string; house: [string, string] }
const keys: Record<WorldId, Key> = {
  w1: { ground: ['#a9c76a', '#98bd62', '#b9cf78', '#8fb45c'], edge: '#6d8b46', tuft: ['#5f9150', '#7aa853', '#4c7f4c'], trunk: '#7c5a38', water: '#8fc7c4', foam: '#d8ece2', light: '#f6dc8f', house: ['#efe0bd', '#b8683f'] },
  w2: { ground: ['#6d8f86', '#62847f', '#7a9a8c', '#587a78'], edge: '#3f5c60', tuft: ['#3f6a5c', '#54806a', '#335a55'], trunk: '#5b4636', water: '#5a7ea0', foam: '#b9cfd4', light: '#f6b061', house: ['#e6c9a0', '#a5502f'] },
  w3: { ground: ['#6a5f8c', '#5f5582', '#776a96', '#554c77'], edge: '#3d365c', tuft: ['#4a4f7c', '#5b5b8c', '#3f4470'], trunk: '#4b3a4a', water: '#4d5a92', foam: '#a5a8cf', light: '#f2835a', house: ['#d9b8a0', '#a83c36'] },
  w4: { ground: ['#4f8271', '#467767', '#5c8f78', '#3e6b5f'], edge: '#2b4f47', tuft: ['#2f6354', '#3f7a62', '#275548'], trunk: '#5a4030', water: '#5ba39b', foam: '#bfe0d2', light: '#e9dc94', house: ['#c9b48a', '#6b4a35'] },
  w5: { ground: ['#b7cf8f', '#a8c685', '#c5d99c', '#9abb7a'], edge: '#a06a48', tuft: ['#ffffff', '#eef4f2', '#dbe8ea'], trunk: '#b9c9cc', water: '#9ed0e6', foam: '#ffffff', light: '#fff3c9', house: ['#f3ead2', '#a9583a'] },
  w6: { ground: ['#6f7ba3', '#64719b', '#7f8bb0', '#58648e'], edge: '#3a4470', tuft: ['#a9b6cf', '#c3cddd', '#8b99bb'], trunk: '#4a4560', water: '#4b5c95', foam: '#cfd8ee', light: '#fbe7a6', house: ['#d8cfc4', '#5b4d80'] },
};
const H = heightFor(8);

/** A small seeded generator: the same world always gets the same countryside. */
const rolls = (seed: number) => () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
const wave = (y: number, r: () => number, amp = 26) => {
  const ys = Array.from({ length: 9 }, () => y + (r() - 0.5) * amp);
  return ys.map((v, i) => (i ? `S${(-450 + i * 112.5).toFixed(0)} ${(ys[i]! + (r() - 0.5) * 18).toFixed(0)} ${-400 + i * 100} ${v.toFixed(0)}` : `M-400 ${v.toFixed(0)}`)).join('');
};

export function MapPlaceholder({ world }: { world: WorldId }) {
  const k = keys[world], n = Number(world[1]), r = rolls(n * 7919 + 13);
  const way: Spot[] = [{ x: 0, y: 0 }, { x: 0, y: GATE * 0.6 }, ...spotsFor(8, n % 2 === 0), { x: 0, y: H }];
  const roadX = (down: number) => {
    const up = H - down, i = Math.max(1, way.findIndex((p) => p.y >= up));
    const a = way[i - 1]!, b = way[i]!;
    return between(a, b, Math.min(1, Math.max(0, (up - a.y) / (b.y - a.y || 1)))).x;
  };
  const terraces = Array.from({ length: 8 }, (_, i) => ({ y: i * 172 - 30, fill: k.ground[i % 4]!, d: wave(i * 172 - 30, r) }));
  const river = H - (GATE + 90 + 130 * 3.5);
  const things = Array.from({ length: 74 }, () => ({ x: (r() - 0.5) * 780, y: 30 + r() * (H - 60), s: 0.7 + r() * 0.75, c: k.tuft[Math.floor(r() * 3)]!, kind: r() }))
    .filter((t) => Math.abs(t.x - roadX(t.y)) > 84 && Math.abs(t.y - river) > 46)
    .sort((a, b) => a.y - b.y);
  return (
    <svg class="map-art" viewBox={`-400 0 800 ${H}`} preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <rect x="-400" width="800" height={H} fill={k.ground[0]} />
      {terraces.map((t, i) => <g key={i}>
        <path d={`${t.d}V${t.y + 260}H-400Z`} fill={k.edge} transform="translate(0 -9)" opacity=".55" />
        <path d={`${t.d}V${t.y + 260}H-400Z`} fill={t.fill} />
        <path d={t.d} fill="none" stroke={k.light} stroke-width="5" opacity=".4" stroke-dasharray="90 34 40 60" transform="translate(0 4)" />
      </g>)}
      <g transform={`translate(0 ${river})`}>
        <path d="M-400-26C-280-46-180 4-60-18S140-34 240-10 360-30 400-22V26C300 8 240 40 130 26S-60 22-180 34-330 14-400 30Z" fill={k.edge} opacity=".45" transform="translate(0 -6)" />
        <path d="M-400-26C-280-46-180 4-60-18S140-34 240-10 360-30 400-22V26C300 8 240 40 130 26S-60 22-180 34-330 14-400 30Z" fill={k.water} />
        <path d="M-360-6q60-14 120 0M-190 10q50-10 96 0M150 2q50-12 100 2M280-8q40-8 90 2" fill="none" stroke={k.foam} stroke-width="5" stroke-linecap="round" opacity=".8" />
        <g transform={`translate(${roadX(river)} 0)`}>
          <path d="M-34 36V-30q34-16 68 0V36q-34-14-68 0Z" fill="#7d5735" /><path d="M-29 30V-28q29-12 58 0V30q-29-12-58 0Z" fill="#b58a58" />
          {[-20, -6, 8, 22].map((y) => <path key={y} d={`M-29 ${y}q29-12 58 0`} fill="none" stroke="#7d5735" stroke-width="3" opacity=".7" />)}
        </g>
      </g>
      {things.map((t, i) => (
        <g key={i} transform={`translate(${t.x.toFixed(0)} ${t.y.toFixed(0)}) scale(${t.s.toFixed(2)})`}>
          <ellipse cx="6" cy="4" rx="26" ry="8" fill={k.edge} opacity=".5" />
          {t.kind < 0.62 ? <><path d="M-4 2V-16H5V3Z" fill={k.trunk} /><path d="M-27-22C-38-44-14-52-10-62 2-78 24-66 24-50 42-42 32-18 14-18 4-8-20-10-27-22Z" fill={t.c} /><path d="M-22-30C-26-42-10-46-7-56 0-66 10-63 12-58-2-56-4-42-14-38-18-36-18-30-22-30Z" fill={k.light} opacity=".35" /></>
            : t.kind < 0.8 ? <><path d="M-20 4C-26-14-8-24 4-20 20-20 26-4 20 4Z" fill="#9a9b88" /><path d="M-15-6C-12-16 0-18 6-15-4-12-8-6-15-6Z" fill="#c8c8b0" /></>
              : <path d="M-14 2q-2-14-8-18M-6 2q0-18-2-26M3 2q3-16 8-22M10 2q5-10 12-13" fill="none" stroke={t.c} stroke-width="4.5" stroke-linecap="round" />}
        </g>))}
    </svg>
  );
}

const ink = '#3d3a35';
export function LandmarkPlaceholder({ kind, state, world }: { kind: LandmarkKind; state: LandmarkState; world: WorldId }) {
  const k = keys[world], [wall, roof] = state === 'locked' ? ['#d5cfbf', '#9b9789'] : k.house, lit = state !== 'locked';
  const wood = lit ? '#8a6140' : '#a39c8c', glow = lit ? '#ffdf8d' : '#8e8a7c';
  return (
    <svg viewBox="0 0 120 120" class="landmark" aria-hidden="true">
      <ellipse cx="64" cy="108" rx="50" ry="10" fill={k.edge} opacity=".55" />
      {kind === 'lesson' && <>
        <path d="M24 62 98 60 96 106 27 107Z" fill={wall} /><path d="M70 61 98 60 96 106 72 107Z" fill={ink} opacity=".12" />
        <path d="M10 66C26 54 36 36 60 22 84 34 96 54 112 64 96 70 28 72 10 66Z" fill={roof} /><path d="M24 58C38 48 44 36 60 27 50 42 46 50 40 62Z" fill="#fff" opacity=".18" />
        <path d="M46 107V86c0-16 26-16 26 0v21Z" fill={lit ? '#5f4029' : '#7f7a6d'} /><path d="M50 107V87c0-10 18-10 18 0v20Z" fill={glow} opacity={lit ? 0.9 : 0.4} />
        <path d="M88 70v8" stroke={ink} stroke-width="2" /><ellipse cx="88" cy="85" rx="7" ry="8" fill={lit ? '#e9803f' : '#b7b1a2'} />
      </>}
      {kind === 'puzzle' && <>
        <path d="M14 100C12 72 22 60 30 40 44 22 82 20 92 42 102 58 110 76 106 102 84 112 34 112 14 100Z" fill={lit ? '#a5a48d' : '#bdb9ac'} /><path d="M20 92C20 70 30 58 36 44 42 34 56 30 64 30 48 46 40 70 34 100Z" fill="#fff" opacity=".2" />
        {[0, 1, 2, 3].map((i) => <g key={i} transform={`translate(${38 + (i % 2) * 26} ${46 + Math.floor(i / 2) * 26})`}><path d="M1 2 21 0 22 20 2 22Z" fill={lit ? ['#c9683f', '#5d8f58', '#4f84a6', '#d9a441'][i] : '#98948a'} /><path d="M3 4 18 3" stroke="#fff" stroke-width="2.5" opacity=".4" stroke-linecap="round" /></g>)}
      </>}
      {kind === 'brush' && <>
        <path d="M16 92 34 78 100 78 108 94 92 108 24 108Z" fill={lit ? '#4b4a55' : '#9d9a92'} /><ellipse cx="60" cy="90" rx="30" ry="8" fill={lit ? '#23252f' : '#7f7c74'} /><path d="M42 88q12-5 24-2" stroke="#fff" stroke-width="2.5" opacity=".35" fill="none" stroke-linecap="round" />
        <path d="M82 12 92 16 74 70 64 66Z" fill={wood} /><path d="M64 66 74 70C74 82 66 90 58 94 58 84 58 74 64 66Z" fill={lit ? '#23252f' : '#7f7c74'} /><path d="M83 12q6-8 9 4" fill="none" stroke={roof} stroke-width="3" />
      </>}
      {kind === 'boss' && <>
        <path d="M20 108 24 40 38 40 38 108ZM82 108 82 40 96 40 100 108Z" fill={wood} /><path d="M4 42C22 38 34 28 60 26 86 28 98 38 116 42 104 50 16 50 4 42Z" fill={roof} /><path d="M26 56 94 56 94 64 26 64Z" fill={wood} />
        <path d="M38 108V76c10-14 34-14 44 0v32Z" fill={lit ? '#2f3346' : '#8b887f'} /><circle cx="60" cy="88" r="9" fill={glow} opacity={lit ? 0.85 : 0.35} />
      </>}
      {state === 'done' && <g transform="translate(102 52)"><path d="M0 0V-34" stroke={wood} stroke-width="4" stroke-linecap="round" /><path d="M1-34C10-38 14-28 24-32 22-24 24-20 22-16 14-12 10-20 1-16Z" fill="#b0341f" /></g>}
    </svg>
  );
}

export function HeroPlaceholder({ size = 120, pose = 'stand' }: { pose?: 'stand' | 'walk' | 'cast'; size?: number }) {
  return (
    <svg viewBox="0 0 120 150" width={size * 0.8} height={size} class="hero" data-pose={pose} aria-hidden="true">
      <path d="M44 62C30 56 14 64 4 60 14 76 30 78 46 72Z" fill="#c8402f" />
      <path d="M48 118 44 144h14l4-26ZM70 118l4 26h14l-6-26Z" fill="#37404f" /><path d="M40 140h18v8H38ZM74 140h18l2 8H74Z" fill="#6a3b28" />
      <path d="M44 58 82 58 94 122 34 122Z" fill="#33737c" /><path d="M66 58H82L94 122H68Z" fill="#2a5a66" /><path d="M38 96 90 96 91 104 37 104Z" fill="#e6b443" />
      <g style={{ transformOrigin: '78px 66px', transform: pose === 'cast' ? 'rotate(0deg)' : 'rotate(52deg)' }}><path d="M74 62 98 40 104 47 82 74Z" fill="#33737c" /><circle cx="103" cy="41" r="6" fill="#efba92" /><path d="M96 52 116 14" stroke="#6d4630" stroke-width="5" stroke-linecap="round" /><path d="M110 20C108 8 116 4 119 0 122 10 122 18 117 24Z" fill="#24343a" /></g>
      <circle cx="62" cy="36" r="22" fill="#23262b" /><circle cx="56" cy="12" r="9" fill="#23262b" /><path d="M49 17h15v5H49Z" fill="#c8402f" /><path d="M56 30C60 24 78 24 82 32 84 46 76 56 66 56 58 54 54 44 56 30Z" fill="#efba92" /><path d="M72 36v6" stroke="#23262b" stroke-width="3" stroke-linecap="round" />
    </svg>
  );
}

const faces: Record<string, [string, string]> = { hero: ['#33737c', '#c8402f'], otter: ['#8a5a3c', '#e8c99b'], scholar: ['#d9d2c0', '#a59c86'] };
export function PortraitPlaceholder({ who, size = 96 }: { who: string; size?: number }) {
  if (who === 'hero') return <HeroPlaceholder size={size} pose="cast" />;
  const [a, b] = faces[who] ?? ['#6f7fca', '#e9d5aa'];
  return <svg viewBox="0 0 100 100" width={size} height={size} aria-hidden="true"><path d="M12 100C14 70 34 62 50 62S86 70 88 100Z" fill={a} /><circle cx="50" cy="42" r="24" fill={b} /><path d="M20 30C34 12 66 12 80 30 60 24 40 24 20 30Z" fill={a} /></svg>;
}

/** Until the painted cards arrive: the real character in ink on its world's colours. */
export function BlankCard({ id, size = 96, faded = 0 }: { id: string; size?: number; faded?: number }) {
  let world: WorldId = 'w1';
  try { world = getGlyph(id).world ?? 'w1'; } catch { /* unknown glyph */ }
  const k = keys[world], n = (id.codePointAt(0) ?? 0) % 4;
  return (
    <span class="card-pic" style={{ width: `${size}px`, height: `${size}px`, '--faded': faded } as never}>
      <svg viewBox="0 0 100 100" aria-hidden="true"><rect width="100" height="100" fill={k.light} /><circle cx={28 + n * 14} cy="34" r="20" fill="#fffaf0" opacity=".7" /><path d={`M0 ${66 - n * 3}C22 ${54 + n * 4} 40 62 58 56S88 62 100 54V100H0Z`} fill={k.ground[n]} /><path d="M0 84C30 74 64 88 100 76V100H0Z" fill={k.tuft[2]} /></svg>
      <span style={{ fontSize: `${size * 0.68}px` }}><Zh>{id}</Zh></span>
    </span>
  );
}

const l = (who: string, en: string, vi: string, zh?: string) => ({ who, text: { en, vi }, ...(zh ? { zh } : {}) });
/** Enough story to build and test the player with. The real one is src/content/data/story.json. */
export const StorySeed: StoryBeat[] = [
  { id: 'seed-w1-arrive', world: 'w1', when: 'arrive', lines: [
    l('otter', 'You wrote the sun, and it came back! Nobody has done that since the Blank began.', 'Bạn viết chữ mặt trời, và mặt trời trở lại! Từ khi Vùng Trắng lan đến, chưa ai làm được thế.'),
    l('hero', 'My strokes still wobble.', 'Nét của mình vẫn còn run lắm.'),
    l('otter', 'The world did not mind. Shall we find the others?', 'Thế giới đâu có chê. Mình đi tìm những chữ khác nhé?')] },
  { id: 'seed-w1-boss', world: 'w1', when: 'boss-intro', lines: [l('scholar', 'A crooked stroke is worse than no stroke. Leave the page clean.', 'Nét xiêu vẹo còn tệ hơn không có nét nào. Hãy để trang giấy sạch.'), l('hero', 'A clean page cannot say anything.', 'Trang giấy sạch thì chẳng nói được gì.')] },
  { id: 'seed-w1-boss-out', world: 'w1', when: 'boss-outro', lines: [l('otter', 'Look at the valley. Green again.', 'Nhìn thung lũng kìa. Xanh trở lại rồi.')] },
];

/** Stands in for the learn lane's WriteCast: any drag or tap inks the next stroke. No grading. */
const sun = ['M28 16V86', 'M28 18H74V86', 'M30 50H72', 'M30 82H72'];
export function WriteCastPlaceholder({ onDone }: { char: string; mode?: string; onDone: () => void }) {
  const [n, setN] = useState(0);
  const next = () => { if (n >= sun.length) return; setN(n + 1); sfx('strokeOk'); if (n + 1 === sun.length) setTimeout(onDone, 500); };
  return (
    <button class="cast-stand-in" aria-label="日" onPointerUp={next} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') next(); }}>
      <svg viewBox="0 0 100 100" aria-hidden="true">{sun.map((d, i) => <path key={i} d={d} fill="none" stroke={i < n ? '#24343a' : '#24343a2e'} stroke-width="9" stroke-linecap="round" stroke-linejoin="round" class={i === n ? 'now' : ''} />)}</svg>
    </button>
  );
}
