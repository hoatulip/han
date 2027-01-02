// A cast, painted over the board. Put it in a box the size of the board whose overflow is visible: the paint spills past the cells (see REACH).
import type { JSX } from 'preact';
import { useEffect, useRef } from 'preact/hooks';
import { boxOf, lasts, paintPower, REACH, tooth, type Blast } from './power';

if (typeof requestIdleCallback === 'function') requestIdleCallback(() => tooth()); else if (typeof window !== 'undefined' && import.meta.env.MODE !== 'test') setTimeout(tooth, 2500);

const still = (): boolean => { const m = document.documentElement.dataset.motion; return m === 'less' || (m !== 'full' && typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches); };

/** cells: [column, row] of every cell the cast clears. cell: size of one cell in pixels. onEnd is called once, always. With reduced motion it is one still picture. */
export function PowerFx(p: { id: string; big?: boolean; cells: [x: number, y: number][]; cell: number; onEnd?: () => void }): JSX.Element {
  const ref = useRef<HTMLCanvasElement>(null), done = useRef(p.onEnd); done.current = p.onEnd;
  const [x0, y0, x1, y1] = p.cells.length ? boxOf(p.cells) : [0, 0, 1, 1], [l, t, r, b] = REACH, w = x1 - x0 + l + r, h = y1 - y0 + t + b;
  useEffect(() => {
    const blast: Blast = { id: p.id, big: p.big, cells: p.cells }, ms = lasts(blast), calm = still(), g = ref.current?.getContext?.('2d'), k = Math.min(2, window.devicePixelRatio || 1) * p.cell;
    const draw = (at: number) => { if (!g) return; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, g.canvas.width, g.canvas.height); g.setTransform(k, 0, 0, k, (l - x0) * k, (t - y0) * k); paintPower(g, blast, at); };
    let frame = 0, t0 = 0;
    const step = (now: number) => { t0 ||= now; const at = (now - t0) / ms; draw(Math.min(1, at)); if (at < 1) frame = requestAnimationFrame(step); };
    if (calm) draw(.5); else frame = requestAnimationFrame(step);
    const timer = setTimeout(() => done.current?.(), calm ? 420 : ms + 20);
    return () => { cancelAnimationFrame(frame); clearTimeout(timer); };
  }, []);
  const q = Math.min(2, typeof window === 'undefined' ? 1 : window.devicePixelRatio || 1) * p.cell;
  return <canvas ref={ref} class="hl-power" data-power={p.id} aria-hidden="true" width={Math.round(w * q)} height={Math.round(h * q)}
    style={{ position: 'absolute', left: `${(x0 - l) * p.cell}px`, top: `${(y0 - t) * p.cell}px`, width: `${w * p.cell}px`, height: `${h * p.cell}px`, pointerEvents: 'none', zIndex: '5' }} />;
}
