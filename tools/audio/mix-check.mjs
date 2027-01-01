// Renders every effect and track through the real mixer in Chromium's OfflineAudioContext, at the default slider positions.
// usage: node tools/audio/mix-check.mjs OUTDIR [filter]     then: python tools/audio/mix_report.py OUTDIR
import { createServer } from 'vite'; import { mkdirSync, writeFileSync } from 'node:fs'; import { createRequire } from 'node:module';
const require = createRequire(import.meta.url); const { chromium } = (() => { try { return require('playwright'); } catch { return require('/opt/node22/lib/node_modules/playwright'); } })();
const out = process.argv[2], filter = new RegExp(process.argv[3] ?? '.'); mkdirSync(out, { recursive: true });
const server = await createServer({ server: { port: 8192, strictPort: false, hmr: false }, logLevel: 'error' }); await server.listen();
const url = server.resolvedUrls.local[0]; const browser = await chromium.launch(); const page = await browser.newPage(); page.on('pageerror', (e) => console.error(e.message));
await page.route('**/blank', (r) => r.fulfill({ contentType: 'text/html', body: '<p>mix</p>' })); await page.goto(url + 'blank');
const jobs = [];
for (const n of ['tap', 'swap', 'badSwap', 'match', 'special', 'correct', 'wrong', 'strokeMiss', 'charDone', 'win', 'lose', 'unlock', 'page', 'ink', 'tell']) jobs.push(['sfx', n, 0]);
for (const l of [0, 2, 4, 7, 11]) jobs.push(['sfx', 'cascade', l]); for (const l of [0, 1, 2, 3, 4]) jobs.push(['sfx', 'fuse', l]);
for (const l of [0, 1, 2, 3, 4, 5, 6, 7, 8]) jobs.push(['sfx', 'cast', l]); for (const l of [0, 3, 7]) jobs.push(['sfx', 'strokeOk', l]); for (const l of [0, 1, 2]) jobs.push(['sfx', 'star', l]);
for (const t of ['title', 'home', 'w1', 'w2', 'w3', 'w4', 'w5', 'w6', 'boss', 'scholar', 'ending']) jobs.push(['music', t, 0]);
for (const [kind, name, l] of jobs) {
  const id = `${kind}-${name}${kind === 'sfx' && ['cascade', 'cast', 'fuse', 'strokeOk', 'star'].includes(name) ? l : ''}`; if (!filter.test(id)) continue;
  const r = await page.evaluate(async ([kind, name, l]) => {
    const c = await import('/src/audio/context.ts'), sr = 44100;
    let secs = 3, draw;
    if (kind === 'sfx') { const s = await import('/src/audio/sfx.ts'); draw = (m) => s.renderSfx(m, name, l, 0.05, 62); }
    else { const u = await import('/src/audio/music.ts'); const bars = u.barCount(name), d = u.barSeconds(name); secs = bars * d + 3; draw = (m) => { // bar by bar, as live, so the cost measured is the live cost
      const go = (i) => u.renderBar({ ctx: m.ctx, music: m.music, room: m.musicRoom }, name, i, 0.5 + i * d); go(0);
      for (let i = 1; i < bars; i++) m.ctx.suspend(0.5 + i * d - 0.4).then(() => { go(i); m.ctx.resume(); }); }; }
    const ctx = new OfflineAudioContext(2, Math.ceil(sr * secs), sr), m = c.buildMixer(ctx), t0 = performance.now(); c.applyLevels(m, c.audioSettings.value); draw(m); const t1 = performance.now();
    const b = await ctx.startRendering(), t2 = performance.now(), L = b.getChannelData(0), R = b.getChannelData(1), pcm = new Int16Array(L.length * 2); let over = 0;
    for (let i = 0; i < L.length; i++) { for (const [j, v] of [[0, L[i]], [1, R[i]]]) { if (Math.abs(v) > 1) over++; pcm[i * 2 + j] = Math.max(-32768, Math.min(32767, Math.round(v * 32767))); } }
    const u8 = new Uint8Array(pcm.buffer); let s = ''; for (let i = 0; i < u8.length; i += 32768) s += String.fromCharCode(...u8.subarray(i, i + 32768)); return { b64: btoa(s), sr, over, secs, build: t1 - t0, render: t2 - t1 };
  }, [kind, name, l]);
  const d = Buffer.from(r.b64, 'base64'), h = Buffer.alloc(44); h.write('RIFF', 0); h.writeUInt32LE(36 + d.length, 4); h.write('WAVEfmt ', 8); h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(2, 22);
  h.writeUInt32LE(r.sr, 24); h.writeUInt32LE(r.sr * 4, 28); h.writeUInt16LE(4, 32); h.writeUInt16LE(16, 34); h.write('data', 36); h.writeUInt32LE(d.length, 40); writeFileSync(`${out}/${id}.wav`, Buffer.concat([h, d]));
  console.log(id, `${r.secs.toFixed(1)} s`, `over ${r.over}`, `schedule ${r.build.toFixed(0)} ms`, `render ${(r.render / r.secs / 10).toFixed(2)}% of one core`);
}
await browser.close(); await server.close();
