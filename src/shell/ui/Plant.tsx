// Drawings that belong to the shell: the month plant, the bond marks, the writing tools and the lantern string. Original, drawn in code.
import type { GearId } from '@/contract/types';
import type { Growth } from '../growth';
import { LANTERNS } from '../growth';

/** One leaf for each day practised this month, a blossom every fifth. It only ever grows. */
export function Plant({ days, size = 180 }: { days: number; size?: number }) {
  const n = Math.min(31, days), h = n ? 26 + n * 4.3 : 0;
  const at = (k: number) => { const y = 168 - k * h; return { x: 100 + Math.sin(k * 5.2) * (4 + n * 0.25), y }; };
  const stem = Array.from({ length: 21 }, (_, i) => at(i / 20)).map((p, i) => `${i ? 'L' : 'M'}${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join('');
  return (
    <svg viewBox="0 0 200 220" width={size} height={size * 1.1} aria-hidden="true" class="plant">
      <ellipse cx="104" cy="208" rx="58" ry="8" fill="#4a351026" />
      <path d="M62 168h76l-9 38c-1 4-4 6-8 6H79c-4 0-7-2-8-6z" fill="#c96f42" /><path d="M110 168h28l-9 38c-1 4-4 6-8 6h-16z" fill="#a8542c" />
      <rect x="56" y="160" width="88" height="15" rx="7" fill="#dd8858" /><path d="M64 164h40" stroke="#f3b48c" stroke-width="4" stroke-linecap="round" />
      <ellipse cx="100" cy="162" rx="36" ry="5" fill="#5d4029" />
      {n === 0 && <g><ellipse cx="100" cy="157" rx="8" ry="6" fill="#8a6238" /><path d="M97 155c2-2 5-2 7 0" stroke="#c49b6a" stroke-width="2" fill="none" stroke-linecap="round" /></g>}
      {n > 0 && <path d={stem} fill="none" stroke="#4f8a3a" stroke-width={4 + n * 0.08} stroke-linecap="round" stroke-linejoin="round" />}
      {Array.from({ length: n }, (_, i) => {
        const p = at((i + 1) / n), side = i % 2 ? 1 : -1, young = i === n - 1, big = young ? 0.8 : 1.25 - (i / n) * 0.35;
        return (
          <g key={i} transform={`translate(${p.x.toFixed(1)} ${p.y.toFixed(1)}) rotate(${side * (young ? 18 : 52 + (i % 3) * 8)}) scale(${big})`}>
            <path d="M0 0C-9-6-9-18 0-27 9-18 9-6 0 0z" fill={i % 3 === 1 ? '#8cc063' : '#6fa84f'} /><path d="M0-2V-20" stroke="#3c6e2e66" stroke-width="1.5" />
          </g>);
      })}
      {Array.from({ length: Math.floor(n / 5) }, (_, i) => {
        const p = at(((i + 1) * 5) / n), side = i % 2 ? -1 : 1;
        return <g key={i} transform={`translate(${(p.x + side * 13).toFixed(1)} ${(p.y - 6).toFixed(1)})`}>
          {[0, 72, 144, 216, 288].map((a) => <ellipse key={a} cx="0" cy="-6" rx="4.6" ry="6.4" fill={i % 2 ? '#ffd35c' : '#f5a8b4'} transform={`rotate(${a})`} />)}<circle r="3.4" fill={i % 2 ? '#98500a' : '#a5385a'} /></g>;
      })}
    </svg>
  );
}

/** The mark for Met, Remembered, Close and Kept: line, ink, colour, seal. Four shapes, so progress never depends on colour alone. */
export function GrowthMark({ n, size = 28 }: { n: Growth; size?: number }) {
  return (
    <svg viewBox="0 0 32 32" width={size} height={size} aria-hidden="true" class="growth">
      {n === 0 && <circle cx="16" cy="16" r="10" fill="none" stroke="#8b8370" stroke-width="2.4" stroke-dasharray="3 4" />}
      {n === 1 && <path d="M22 7C14 3 5 8 5 17c0 8 9 12 16 9 6-3 8-10 5-15" fill="none" stroke="#24343a" stroke-width="2.8" stroke-linecap="round" />}
      {n === 2 && <path d="M16 3C22 11 27 15 26 21 25 27 21 29 16 29S6 27 6 20C6 15 11 11 16 3Z" fill="#24343a" />}
      {n === 3 && <><path d="M5 20C4 12 10 9 12 5c6 0 5 6 9 7 6 2 8 7 5 12-4 6-19 6-21-4Z" fill="#35a28f" /><path d="M14 27C12 21 18 20 20 15c6 1 9 5 6 9-3 4-8 4-12 3Z" fill="#f6a23c" /><path d="M6 18c1-5 4-6 6-9 2 4-1 8-6 9Z" fill="#e2573c" /></>}
      {n === 4 && <><path d="M4 6C11 4 22 5 28 4 27 12 29 21 28 28 20 27 11 29 4 28 5 20 3 12 4 6Z" fill="#b0341f" /><path d="M10 17l4 5 8-12" fill="none" stroke="#fff3df" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round" /></>}
    </svg>
  );
}

export function Lanterns({ lit }: { lit: number }) {
  const x = (i: number) => 24 + (i * 352) / (LANTERNS - 1), y = (i: number) => 14 + Math.sin((i / (LANTERNS - 1)) * Math.PI) * 26;
  return (
    <svg class="lanterns" viewBox="0 0 400 92" aria-hidden="true">
      <path d="M0 6Q200 76 400 6" fill="none" stroke="#5d4029" stroke-width="2.5" />
      {Array.from({ length: LANTERNS }, (_, i) => {
        const on = i < lit;
        return <g key={i} transform={`translate(${x(i)} ${y(i)})`} class={on ? 'lantern on' : 'lantern'} style={{ animationDelay: `${i * 0.4}s` }}>
          {on && <circle cy="24" r="24" fill="#ffd35c" opacity=".35" />}
          <path d="M0 0v8" stroke="#5d4029" stroke-width="2" /><rect x="-7" y="7" width="14" height="4" rx="2" fill={on ? '#80590a' : '#8b8370'} />
          <path d="M-9 11h18c8 6 8 20 0 26H-9c-8-6-8-20 0-26z" fill={on ? '#f2803c' : '#e9dfc8'} stroke={on ? '#98500a' : '#8b8370'} stroke-width="1.5" />
          <path d="M-4 12c-4 7-4 17 0 24M4 12c4 7 4 17 0 24" fill="none" stroke={on ? '#ffd35c' : '#cfc3a8'} stroke-width="1.5" />
          <rect x="-7" y="37" width="14" height="4" rx="2" fill={on ? '#80590a' : '#8b8370'} /><path d="M0 41v8" stroke={on ? '#b0341f' : '#8b8370'} stroke-width="2.5" stroke-linecap="round" />
        </g>;
      })}
    </svg>
  );
}

/** The five writing tools the guardians give. */
export function Gear({ id, size = 64 }: { id: GearId; size?: number }) {
  return (
    <svg viewBox="0 0 64 64" width={size} height={size} aria-hidden="true" class="gear">
      <ellipse cx="33" cy="55" rx="24" ry="5" fill="#4a351026" />
      {id === 'inkstone' && <><path d="M7 30C12 22 52 21 58 30L55 50C46 56 18 56 9 50Z" fill="#3b4550" /><path d="M7 30C12 22 52 21 58 30 50 39 15 39 7 30Z" fill="#56626c" /><path d="M16 30C22 26 44 26 49 30 42 35 22 35 16 30Z" fill="#161b22" /><path d="M22 29c6-2 11-2 15-1" stroke="#8f9ba3" stroke-width="2" stroke-linecap="round" fill="none" /></>}
      {id === 'inkstick' && <><path d="M22 8 40 6 45 51 27 54Z" fill="#20262e" /><path d="M22 8 28 7 33 53 27 54Z" fill="#3b4550" /><path d="M31 15 39 14 42 38 34 39Z" fill="#d9a441" /><path d="M35 20v4M35 28h4M36 33l3-1" stroke="#20262e" stroke-width="2" stroke-linecap="round" /></>}
      {id === 'ladle' && <><path d="M45 5 51 8 38 36 32 33Z" fill="#8a6140" /><path d="M9 34C14 28 36 28 42 34 42 50 34 55 26 55S9 50 9 34Z" fill="#a5502f" /><path d="M9 34C14 28 36 28 42 34 36 40 15 40 9 34Z" fill="#8fc7c4" /><path d="M16 33c5-2 9-2 13-1" stroke="#e6f3ee" stroke-width="2" stroke-linecap="round" fill="none" /></>}
      {id === 'whisker' && <><path d="M44 4 51 8 31 40 24 36Z" fill="#8a6140" /><path d="M24 36 31 40 29 44 21 40Z" fill="#b0341f" /><path d="M21 40 29 44C29 52 20 56 13 58 13 50 15 43 21 40Z" fill="#efe6d2" /><path d="M13 58C13 53 15 50 18 48 22 50 22 54 13 58Z" fill="#20262e" /><path d="M22 42C19 46 18 49 17 52" stroke="#b9a98a" stroke-width="1.5" fill="none" /></>}
      {id === 'paper' && <><path d="M12 14C24 10 42 18 53 12V47C42 54 24 45 12 51Z" fill="#fffaf0" /><path d="M12 14C24 10 42 18 53 12V47C42 54 24 45 12 51Z" fill="none" stroke="#cbb98e" stroke-width="2" /><path d="M18 40C20 33 28 33 30 37 35 32 42 35 42 41Z" fill="#cfe3ec" /><path d="M8 11C11 9 15 10 15 14V52C12 55 8 54 8 51ZM50 9C54 7 57 9 57 12V49C55 53 51 52 50 49Z" fill="#e2cf9f" /></>}
    </svg>
  );
}
