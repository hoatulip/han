// Plays the scores: a small band of bowed, blown and plucked voices, scheduled one bar ahead.
import type { Mixer } from './context';
import { CHORDS, SCORES, parseTune, type Lead, type Pass, type Score, type Tone, type TrackId } from './scores';
import { custom, breezeData, hz, note, play, type Inst } from './synth';

interface Out { ctx: BaseAudioContext; music: AudioNode; room: AudioNode }
interface Ready { score: Score; secs: Record<string, { chords: string[]; bars: Tone[][] }>; plan: { pass: Pass; bar: number }[] }

const ready = new Map<TrackId, Ready>();
function prepare(id: TrackId): Ready {
  let r = ready.get(id); if (r) return r;
  const score = SCORES[id], secs: Ready['secs'] = {};
  for (const [k, s] of Object.entries(score.sections)) secs[k] = { chords: s.chords.split(' '), bars: parseTune(s.tune).bars };
  r = { score, secs, plan: score.form.flatMap((pass) => secs[pass.sec].chords.map((_, bar) => ({ pass, bar }))) };
  ready.set(id, r); return r;
}
export const barSeconds = (id: TrackId) => SCORES[id].beats * 60 / SCORES[id].bpm;
export const barCount = (id: TrackId) => prepare(id).plan.length;

// ---- sustained voices -------------------------------------------------------------------------------------------
const waves = new WeakMap<BaseAudioContext, Record<string, PeriodicWave>>();
function wave(ctx: BaseAudioContext, kind: 'bow' | 'dizi' | 'xiao' | 'pad') {
  let w = waves.get(ctx); if (!w) waves.set(ctx, (w = {}));
  if (!w[kind]) {
    const h = { // strength of each harmonic
      bow: [0, 1, 0.72, 0.62, 0.42, 0.34, 0.2, 0.16, 0.1, 0.08, 0.05, 0.04, 0.02],
      dizi: [0, 1, 0.5, 0.3, 0.1, 0.12, 0.03, 0.04], xiao: [0, 1, 0.16, 0.12, 0.02, 0.015], pad: [0, 1, 0.32, 0.16, 0.1, 0.05, 0.03, 0.02],
    }[kind];
    const im = new Float32Array(h), re = new Float32Array(h.length); w[kind] = ctx.createPeriodicWave(re, im, { disableNormalization: false });
  }
  return w[kind];
}

const VOICE = { // attack, release, vibrato Hz, vibrato cents, slide seconds, lowpass, breath, level
  erhu: { wave: 'bow', a: 0.09, r: 0.16, vf: 5.6, vc: 26, slide: 0.07, lp: 2500, breath: 0, g: 0.2 },
  dizi: { wave: 'dizi', a: 0.045, r: 0.1, vf: 5.1, vc: 16, slide: 0.03, lp: 5200, breath: 0.05, g: 0.17 },
  xiao: { wave: 'xiao', a: 0.1, r: 0.2, vf: 4.4, vc: 14, slide: 0.05, lp: 2400, breath: 0.1, g: 0.25 },
  pale: { wave: 'xiao', a: 0.35, r: 0.5, vf: 0, vc: 0, slide: 0.22, lp: 1300, breath: 0.3, g: 0.2 },
} as const;

/** A sung line for one bar: one oscillator gliding through the notes, so slurs are real slurs. */
function line(m: Out, kind: keyof typeof VOICE, notes: { t: number; d: number; midi: number; v: number }[], gain: number, pan: number) {
  if (!notes.length) return;
  const { ctx } = m, v = VOICE[kind], t0 = notes[0].t, end = notes[notes.length - 1].t + notes[notes.length - 1].d + v.r * 3;
  const o = ctx.createOscillator(), lp = ctx.createBiquadFilter(), amp = ctx.createGain(), out = ctx.createGain(), pn = ctx.createStereoPanner?.() ?? ctx.createGain();
  o.setPeriodicWave(wave(ctx, v.wave)); lp.type = 'lowpass'; lp.frequency.value = v.lp; lp.Q.value = 0.4;
  amp.gain.setValueAtTime(0, t0); out.gain.value = gain * v.g; if ('pan' in pn) pn.pan.value = pan;
  let src: AudioNode = o;
  if (kind === 'erhu') { const body = ctx.createBiquadFilter(); body.type = 'peaking'; body.frequency.value = 980; body.Q.value = 1.1; body.gain.value = 6; o.connect(body); src = body; }
  src.connect(lp); lp.connect(amp); amp.connect(out);
  if (v.breath) {
    const b = ctx.createBufferSource(), bf = ctx.createBiquadFilter(), bg = ctx.createGain();
    b.buffer = custom(ctx, 'breath', 0.5, (sr) => breezeData(sr, 2, 1500, 1500, 0.8, 0.02).map((x, i, a) => x / (1.0001 - i / a.length) ** 1.8 * 0.2));
    b.loop = true; b.loopStart = 0.1; b.loopEnd = 1.4; bf.type = 'bandpass'; bf.frequency.value = hz(notes[0].midi) * 2; bf.Q.value = 1.2; bg.gain.value = v.breath * 1.4;
    b.connect(bf); bf.connect(bg); bg.connect(amp); b.start(t0); b.stop(end);
  }
  let lfo: OscillatorNode | null = null, depth: GainNode | null = null;
  if (v.vc) { lfo = ctx.createOscillator(); depth = ctx.createGain(); lfo.frequency.value = v.vf; depth.gain.setValueAtTime(0, t0); lfo.connect(depth); depth.connect(o.detune); lfo.start(t0); lfo.stop(end); }
  let prevEnd = -1;
  notes.forEach((n, i) => {
    const f = hz(n.midi), slur = i > 0 && n.t - prevEnd < 0.03;
    if (slur) o.frequency.setTargetAtTime(f, n.t, v.slide / 3); else { o.frequency.setValueAtTime(f * 2 ** (-0.6 / 12), n.t); o.frequency.setTargetAtTime(f, n.t, v.slide / 2); }
    amp.gain.setTargetAtTime(n.v, n.t, v.a / (slur ? 2 : 2.4));
    if (slur) { amp.gain.setTargetAtTime(n.v * 0.72, n.t - 0.045, 0.02); amp.gain.setTargetAtTime(n.v, n.t + 0.01, v.a / 2.4); }
    if (n.d > 0.6) amp.gain.setTargetAtTime(n.v * 0.82, n.t + n.d * 0.55, n.d * 0.25);
    if (depth) { depth.gain.setTargetAtTime(0, n.t, 0.02); if (n.d > 0.35) depth.gain.setTargetAtTime(v.vc, n.t + 0.2, 0.16); }
    prevEnd = n.t + n.d; const next = notes[i + 1];
    if (!next || next.t - prevEnd >= 0.03) amp.gain.setTargetAtTime(0, prevEnd - 0.03, v.r / 2.2);
  });
  out.connect(pn); pn.connect(m.music); const s = ctx.createGain(); s.gain.value = kind === 'pale' ? 0.9 : 0.42; pn.connect(s); s.connect(m.room);
  o.start(t0); o.stop(end);
}

function pad(m: Out, semis: number[], t: number, d: number, gain: number, dark: boolean) {
  const { ctx } = m, g = ctx.createGain(), lp = ctx.createBiquadFilter(), at = Math.min(1.1, d * 0.45);
  lp.type = 'lowpass'; lp.frequency.setValueAtTime(dark ? 380 : 520, t); lp.frequency.linearRampToValueAtTime(dark ? 520 : 980, t + d * 0.55); lp.frequency.linearRampToValueAtTime(dark ? 360 : 560, t + d + 0.9);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(gain, t + at); g.gain.setValueAtTime(gain, t + d); g.gain.linearRampToValueAtTime(0, t + d + 0.9);
  semis.forEach((midi, i) => { const o = ctx.createOscillator(); o.setPeriodicWave(wave(ctx, 'pad')); o.frequency.value = hz(midi); o.detune.value = [-6, 5, -3, 7][i % 4]; o.connect(lp); o.start(t); o.stop(t + d + 1); });
  lp.connect(g); g.connect(m.music); const s = ctx.createGain(); s.gain.value = 0.5; g.connect(s); s.connect(m.room);
}

/** Keep chord notes inside a comfortable band by octaves. */
const fold = (midi: number, lo: number, hi: number) => { while (midi < lo) midi += 12; while (midi > hi) midi -= 12; return midi; };
/** Steady small variations, the same every time. */
const human = (i: number) => ((Math.sin(i * 12.9898) * 43758.5453) % 1 + 1) % 1 - 0.5;

/** Schedules bar number `index` of a track at time t. Used live and by the offline mix check. */
export function renderBar(m: Out, id: TrackId, index: number, t: number) {
  const { score, secs, plan } = prepare(id), { pass, bar } = plan[index % plan.length], sec = secs[pass.sec];
  const beat = 60 / score.bpm, G = score.gain ?? 1, ch = CHORDS[sec.chords[bar]], has = (c: string) => pass.layers.includes(c), key = score.key, { ctx } = m;
  const dark = id === 'scholar' || id === 'boss';
  const hit = (i: Inst, midi: number, at: number, g: number, pan = 0, send = 0.3, lp?: number) => { const b = note(ctx, i, midi); play(ctx, b.buffer, m.music, at, g * G, { rate: b.rate, pan, room: m.room, send, lp }); };
  const swing = (at: number) => (score.swing && Math.round(at * 2) % 2 === 1 && Math.abs(at * 2 - Math.round(at * 2)) < 0.01 ? score.swing : 0);

  // tune
  const tune = sec.bars[bar].map((n) => ({ t: t + (n.at + swing(n.at)) * beat, d: n.len * beat * 0.97, midi: key + n.semi + (pass.oct ?? 0), v: 0.86 + (n.at === 0 ? 0.12 : 0) + 0.06 * human(index * 7 + n.at) }));
  if (pass.lead && pass.lead in VOICE) line(m, pass.lead as keyof typeof VOICE, tune, G * (dark && pass.lead === 'erhu' ? 1.15 : 1), 0.06);
  else if (pass.lead) for (const n of tune) {
    const g = { zheng: 0.3, pipa: 0.27, piano: 0.34, wood: 0.3 }[pass.lead as 'zheng'] ?? 0.3; hit(pass.lead as Inst, n.midi, n.t, g * n.v, 0.06, 0.4);
    if (pass.lead === 'zheng' && n.d > beat * 1.6) hit('zheng', n.midi - 12, n.t + 0.03, g * 0.45, -0.1, 0.4);
    if (pass.lead === 'pipa' && n.d >= beat * 0.9) { const k = Math.floor(n.d / 0.085); for (let j = 1; j < k; j++) hit('pipa', n.midi, n.t + j * 0.085, g * 0.34 * Math.sin(Math.PI * j / k), 0.06, 0.35); } // finger roll
  }
  if (has('e')) for (const n of tune) if (n.d > beat * 0.45) hit('bell', fold(n.midi + 12, 76, 93), n.t + 0.012, 0.075, 0.25, 0.6);

  // arpeggio
  if (has('a')) {
    const slots = score.beats * 2;
    for (let i = 0; i < slots; i++) {
      const p = score.pattern[i % score.pattern.length]; if (p < 0) continue;
      const at = t + (i * 0.5 + swing(i * 0.5)) * beat + human(index * 31 + i) * 0.008, g = { zheng: 0.14, pipa: 0.12, piano: 0.17, wood: 0.13 }[score.arp];
      hit(score.arp, fold(key + ch[p], 48, 84), at, g * (i % (slots / 2) === 0 ? 1.15 : 0.9 + 0.12 * human(index * 13 + i)), -0.28 + 0.07 * p, 0.35, dark ? 1900 : undefined);
    }
  }
  // bass
  if (has('b')) {
    const root = fold(key + ch[0], 33, 45), fifth = fold(key + ch[1], 38, 50);
    if (score.low) [...score.low].forEach((c, i) => { if (c === 'x') hit('bass', i % 8 === 6 ? root + 12 : root, t + i * beat / 4, 0.2 * (i % 4 === 0 ? 1.2 : 0.85), 0, 0.15, 900); });
    else { hit('bass', root, t, 0.34, 0, 0.2); hit('bass', score.beats === 3 ? fifth : index % 2 ? fifth : root + 12, t + (score.beats - (score.beats === 3 ? 1 : 2)) * beat, 0.2, 0, 0.2); }
  }
  if (has('p')) { const top = [ch[1], ch[2], ch[3], ch[4]].map((s) => fold(key + s, 50, 69)); pad(m, [...new Set(top)], t, score.beats * beat, (dark ? 0.05 : 0.042) * G, dark); }
  if (has('s') && bar % 2 === 0) { hit('bell', fold(key + ch[3], 79, 91), t + beat * (score.beats - 1), 0.07, 0.35, 0.7); hit('jade', fold(key + ch[4], 84, 96), t + beat * (score.beats - 0.5), 0.05, -0.35, 0.7); }
  // drums: O big drum, o small drum, t woodblock, sixteenths
  if (has('d') && score.drums) [...score.drums].forEach((c, i) => {
    const at = t + i * score.beats * beat / score.drums!.length + human(index * 5 + i) * 0.006, big = id === 'boss' ? 1.5 : 1;
    if (c === 'O') { hit('drum', id === 'boss' ? 36 : 41, at, 0.3 * big, 0, 0.3); if (id === 'boss') hit('drum', 43, at + 0.004, 0.16, 0.1, 0.4); }
    else if (c === 'o') hit('drum', id === 'boss' ? 43 : 48, at, 0.17 * big, -0.15, 0.3);
    else if (c === 't') hit('wood', 79 + (i % 3) * 2, at, 0.06, 0.3, 0.25);
  });
}

// ---- transport --------------------------------------------------------------------------------------------------
const AHEAD = 0.7;
export const current = { id: null as TrackId | null, key: 62 };
let timer: ReturnType<typeof setInterval> | undefined, strip: { dry: GainNode; wet: GainNode } | null = null, nextAt = 0, index = 0;

/** Note of the scale the effects should use, folded into one octave so they stay in register. */
export const tuning = () => fold(current.key, 58, 69);

export function start(m: Mixer, id: TrackId) {
  if (current.id === id && strip) return;
  halt(m, 0.9); current.id = id; current.key = SCORES[id].key;
  const fadeIn = (to: AudioNode) => { const g = m.ctx.createGain(); g.gain.setValueAtTime(0, m.ctx.currentTime); g.gain.linearRampToValueAtTime(1, m.ctx.currentTime + 0.6); g.connect(to); return g; };
  strip = { dry: fadeIn(m.music), wet: fadeIn(m.musicRoom) };
  nextAt = m.ctx.currentTime + 0.25; index = 0;
  const pump = () => {
    if (!strip || m.ctx.state !== 'running') return; // the clock stands still while suspended, so nothing piles up
    try {
      const now = m.ctx.currentTime; if (nextAt < now - 0.2) nextAt = now + 0.1; // after a long stall, go on from here
      if (nextAt - now < AHEAD) { renderBar({ ctx: m.ctx, music: strip.dry, room: strip.wet }, id, index++, Math.max(nextAt, now + 0.02)); nextAt += barSeconds(id); }
    } catch { halt(m, 0.1); }
  };
  timer = setInterval(pump, 120); pump();
}
export function halt(m: Mixer | null, fade = 0.6) {
  if (timer) clearInterval(timer); timer = undefined; current.id = null;
  const s = strip; strip = null; if (!s || !m) return;
  try { const t = m.ctx.currentTime;
    for (const { gain } of [s.dry, s.wet]) { gain.cancelScheduledValues(t); gain.setValueAtTime(gain.value, t); gain.linearRampToValueAtTime(0, t + fade); }
    setTimeout(() => { s.dry.disconnect(); s.wet.disconnect(); }, fade * 1000 + 200); } catch { /* gone */ }
}
