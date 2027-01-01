// Drawings that belong to the shell: the month plant, the growth marks and the lantern string. Original, drawn in code.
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

/** Seed, sprout, leaf, flower: four shapes, so growth never depends on colour. */
export function GrowthMark({ n, size = 28 }: { n: Growth; size?: number }) {
  return (
    <svg viewBox="0 0 32 32" width={size} height={size} aria-hidden="true" class="growth">
      <path d="M5 27c4-4 18-4 22 0z" fill={n ? '#8a6238' : '#d8cbb0'} />
      {n === 0 && <circle cx="16" cy="20" r="4" fill="none" stroke="#8b8370" stroke-width="2" stroke-dasharray="2.5 2.5" />}
      {n === 1 && <ellipse cx="16" cy="21" rx="5" ry="4" fill="#a97a43" stroke="#6b4a24" stroke-width="1.5" />}
      {n >= 2 && <path d={n === 2 ? 'M16 25V16' : 'M16 25V11'} stroke="#3c6e2e" stroke-width="2.6" stroke-linecap="round" />}
      {n >= 2 && <path d="M16 18c-7 1-9-4-9-7 6-1 9 2 9 7zM16 16c0-5 3-8 9-7 0 4-3 8-9 7z" fill="#6fa84f" stroke="#3c6e2e" stroke-width="1.3" />}
      {n === 3 && <path d="M16 12c-4-2-4-7 0-9 4 2 4 7 0 9z" fill="#8cc063" stroke="#3c6e2e" stroke-width="1.3" />}
      {n === 4 && <g>{[0, 72, 144, 216, 288].map((a) => <ellipse key={a} cx="16" cy="3.8" rx="3.3" ry="4.2" fill="#f5a8b4" stroke="#a5385a" stroke-width="1" transform={`rotate(${a} 16 8.4)`} />)}<circle cx="16" cy="8.4" r="2.8" fill="#ffd35c" stroke="#a5385a" stroke-width=".8" /></g>}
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
