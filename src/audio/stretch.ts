/** Slower without lowering the pitch: overlapping windows, each moved to where it best matches the last (WSOLA). */
export function stretchData(x: Float32Array, sr: number, by: number): Float32Array {
  const W = Math.round(sr * 0.03) & ~1, H = W / 2, S = Math.round(sr * 0.008), n = Math.round(x.length * by), out = new Float32Array(n + W);
  const win = Float32Array.from({ length: W }, (_, i) => 0.5 - 0.5 * Math.cos(2 * Math.PI * i / W)); let prev = 0;
  for (let o = 0; o < n; o += H) {
    const want = Math.round(o / by); let best = want, score = -Infinity;
    if (o > 0) for (let d = -S; d <= S; d += 2) {
      const a = want + d, b = prev + H; if (a < 0 || a + W > x.length || b + H > x.length) continue;
      let c = 0, e = 1e-9; for (let i = 0; i < H; i += 3) { c += x[a + i] * x[b + i]; e += x[a + i] * x[a + i]; }
      c /= Math.sqrt(e); if (c > score) { score = c; best = a; }
    }
    for (let i = 0; i < W; i++) out[o + i] += (x[best + i] ?? 0) * (o === 0 && i < H ? 1 : win[i]);
    prev = best;
  }
  return out.subarray(0, n);
}
