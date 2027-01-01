// Particles on one canvas over the whole screen. Runs a frame loop only while something is alive.
interface Bit { x: number; y: number; vx: number; vy: number; g: number; life: number; max: number; size: number; spin: number; a: number; color: string; shape: 0 | 1 | 2; to?: [number, number]; from?: [number, number]; done?: () => void }
const CAP = 260;

export class Fx {
  private bits: Bit[] = [];
  private beams: { x0: number; y0: number; x1: number; y1: number; life: number; max: number; color: string }[] = [];
  private raf = 0; private last = 0;
  private g: CanvasRenderingContext2D | null;
  constructor(private canvas: HTMLCanvasElement, private calm: () => boolean) {
    this.g = canvas.getContext?.('2d') ?? null;
    this.resize();
  }
  resize() {
    const d = Math.min(2, devicePixelRatio || 1), w = innerWidth, h = innerHeight;
    this.canvas.width = Math.round(w * d); this.canvas.height = Math.round(h * d);
    this.g?.setTransform(d, 0, 0, d, 0, 0);
  }
  /** Petals, drops and sparks thrown from a point. */
  burst(x: number, y: number, colors: string[], n: number, power = 1) {
    if (this.calm()) return;
    for (let i = 0; i < n && this.bits.length < CAP; i++) {
      const a = Math.random() * Math.PI * 2, v = (70 + Math.random() * 190) * power, life = 0.4 + Math.random() * 0.45;
      this.bits.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 60 * power, g: 420, life, max: life, size: 3 + Math.random() * 5 * Math.sqrt(power), spin: (Math.random() - 0.5) * 12, a: Math.random() * 6, color: colors[i % colors.length], shape: (i % 3) as 0 | 1 | 2 });
    }
    this.wake();
  }
  /** A glowing seed that flies to a goal chip, then calls back. */
  fly(from: [number, number], to: [number, number], color: string, delay: number, done: () => void) {
    if (this.calm() || !this.g || this.bits.length > CAP) { done(); return; }
    const max = 0.5;
    this.bits.push({ x: from[0], y: from[1], from, to, vx: (Math.random() - 0.5) * 120, vy: 0, g: 0, life: max + delay, max, size: 7, spin: 0, a: 0, color, shape: 2, done });
    this.wake();
  }
  beam(a: [number, number], b: [number, number], color: string) {
    if (this.calm()) return;
    this.beams.push({ x0: a[0], y0: a[1], x1: b[0], y1: b[1], life: 0.34, max: 0.34, color });
    this.wake();
  }
  stop() { cancelAnimationFrame(this.raf); this.raf = 0; for (const b of this.bits) b.done?.(); this.bits = []; this.beams = []; }
  private wake() { if (!this.raf && this.g) { this.last = performance.now(); this.raf = requestAnimationFrame(this.frame); } }
  private frame = (now: number) => {
    const g = this.g!, dt = Math.min(0.04, (now - this.last) / 1000);
    this.last = now;
    g.clearRect(0, 0, innerWidth, innerHeight);
    g.lineCap = 'round';
    for (const b of this.beams) {
      b.life -= dt;
      const t = 1 - b.life / b.max, head = Math.min(1, t * 2), tail = Math.max(0, t * 2 - 1);
      g.globalAlpha = 0.85; g.strokeStyle = b.color; g.lineWidth = 7 * (1 - t) + 1;
      g.beginPath(); g.moveTo(b.x0 + (b.x1 - b.x0) * tail, b.y0 + (b.y1 - b.y0) * tail); g.lineTo(b.x0 + (b.x1 - b.x0) * head, b.y0 + (b.y1 - b.y0) * head); g.stroke();
    }
    this.beams = this.beams.filter((b) => b.life > 0);
    for (const b of this.bits) {
      b.life -= dt;
      if (b.to && b.from) {
        const t = Math.min(1, Math.max(0, 1 - b.life / b.max)), e = t * t * (3 - 2 * t), bow = Math.sin(t * Math.PI) * b.vx;
        b.x = b.from[0] + (b.to[0] - b.from[0]) * e + bow; b.y = b.from[1] + (b.to[1] - b.from[1]) * e;
        if (b.life > b.max) continue;
        g.globalAlpha = 1;
      } else {
        b.vy += b.g * dt; b.vx *= 1 - 1.6 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.a += b.spin * dt;
        g.globalAlpha = Math.min(1, (b.life / b.max) * 1.8);
      }
      g.fillStyle = b.color;
      g.save(); g.translate(b.x, b.y); g.rotate(b.a);
      if (b.shape === 0) { g.beginPath(); g.ellipse(0, 0, b.size, b.size * 0.5, 0, 0, 7); g.fill(); }        // petal
      else if (b.shape === 1) { g.beginPath(); g.arc(0, 0, b.size * 0.55, 0, 7); g.fill(); }                   // drop
      else { const s = b.size; g.beginPath(); g.moveTo(0, -s); g.quadraticCurveTo(0, 0, s, 0); g.quadraticCurveTo(0, 0, 0, s); g.quadraticCurveTo(0, 0, -s, 0); g.quadraticCurveTo(0, 0, 0, -s); g.fill(); } // spark
      g.restore();
    }
    g.globalAlpha = 1;
    const over = this.bits.filter((b) => b.life <= 0);
    this.bits = this.bits.filter((b) => b.life > 0);
    for (const b of over) b.done?.();
    if (this.bits.length || this.beams.length) this.raf = requestAnimationFrame(this.frame);
    else { this.raf = 0; g.clearRect(0, 0, innerWidth, innerHeight); }
  };
}
