// One screen per step. Each step asks one thing and reports one answer.
import type { ComponentChildren, JSX } from 'preact';
import { useEffect, useRef, useState } from 'preact/hooks';
import { Evolution, Icon } from '@/art';
import { stagesOf } from '@/cards';
import { say, sfx, stopVoice } from '@/audio';
import type { Glyph, ReviewEvent } from '@/contract/types';
import { getGlyph, getGrammar, getSentence, getWord, pinyinText } from '@/content';
import { locale, t, tl } from '@/i18n';
import { Hanzi } from '../Hanzi';
import { calm } from '../probe';
import { itemOf, orderOk, plain, skillOf, type Step, type StepOf } from '../session';
import { WriteCast, type WriteCastResult } from '../strokes/WriteCast';
import { PaleCard } from './PaleCard';
import { canHear, Contour, info, mutedInSettings, noListen, patternText, Pinyin, Say, speak, toneName, useSay } from './bits';

export interface Outcome { correct: boolean; hinted: boolean; /** what was chosen, for the explanation */ given?: string; reviews?: ReviewEvent[]; skipped?: boolean; /** a listening question answered from the pinyin */ unheard?: boolean; ms?: number }
export interface StepProps<S extends Step = Step> {
  step: S;
  /** True once answered: the step shows right and wrong, and stops taking input. */
  done: Outcome | null;
  onAnswer: (o: Outcome) => void;
  onNext: () => void;
  /** Pinyin is open from the start only in the very first lesson. */
  openPinyin: boolean;
}

const Foot = ({ children }: { children: ComponentChildren }) => <div class="lr-foot">{children}</div>;
const Body = ({ children, class: c }: { children: ComponentChildren; class?: string }) => <div class={`lr-body ${c ?? ''}`}>{children}</div>;

/** The old shape is shown, and asked about, only where the cards lane says one honestly exists. */
const hasOracle = (id: string): boolean => stagesOf(id).includes('oracle');

// ---------- meeting ----------
function Names({ g }: { g: Glyph }) {
  return <div class="lr-names">
    <Say id={g.id} /><Pinyin tone={g.tone} big>{g.pinyin}</Pinyin>
    <span class="lr-tonetag"><Contour tone={g.tone} w={52} /><span>{t(`learn.tone${g.tone}`)}</span></span>
  </div>;
}
const roleKey = { meaning: 'partMeaning', sound: 'partSound', both: 'partBoth', shape: 'partShape' } as const;

const STAGE_AT = { picture: 0, oracle: 1, seal: 2, modern: 3 } as const;
function Meet({ step, onNext }: StepProps<StepOf<'meet'>>): JSX.Element {
  const g = getGlyph(step.glyph), parts = step.newParts;
  // Phases: each new part, then the character itself.
  const [part, setPart] = useState(0), [at, setAt] = useState(0), [open, setOpen] = useState(false), [seen, setSeen] = useState(false), raf = useRef(0);
  // Old shapes that exist are walked through in time. Without any, the character is simply painted back.
  const stages = stagesOf(g.id), time = step.morph && stages.some((x) => x === 'oracle' || x === 'seal'), join = !step.morph, last = time ? 3 : 1;
  const meetingPart = part < parts.length, full = at >= last - 0.02;
  useEffect(() => { if (full && !seen && !meetingPart) { setSeen(true); sfx('unlock'); speak(g.id); } }, [full, meetingPart]);
  useSay(meetingPart ? parts[part] : undefined, `part${part}`);
  useEffect(() => () => cancelAnimationFrame(raf.current), []);
  const grow = () => {
    cancelAnimationFrame(raf.current);
    if (calm()) { setAt(last); return; }
    const from = at, t0 = performance.now(), long = (last - from) * (time ? 1050 : 750);
    const f = () => { const k = Math.min(1, (performance.now() - t0) / long); setAt(from + (last - from) * k); if (k < 1) raf.current = requestAnimationFrame(f); };
    f();
  };
  // The brush works on the picture too: pulling across it paints it back, as far as the finger goes.
  const hand = useRef<{ x: number; y: number } | null>(null), history = useRef<HTMLDivElement>(null);
  const brush = {
    onPointerDown: (e: PointerEvent) => { if (seen) return; cancelAnimationFrame(raf.current); hand.current = { x: e.clientX, y: e.clientY }; try { (e.currentTarget as Element).setPointerCapture(e.pointerId); } catch { /* synthetic events */ } },
    onPointerMove: (e: PointerEvent) => { const h = hand.current; if (!h || seen) return; const d = Math.hypot(e.clientX - h.x, e.clientY - h.y); hand.current = { x: e.clientX, y: e.clientY }; setAt((v) => Math.min(last, v + (d / 420) * last)); },
    onPointerUp: () => { hand.current = null; }, onPointerCancel: () => { hand.current = null; },
  };
  useEffect(() => { if (open) history.current?.scrollIntoView({ block: 'nearest', behavior: calm() ? 'auto' : 'smooth' }); }, [open]);
  if (meetingPart) {
    const q = getGlyph(parts[part]);
    return <><Body class="lr-center lr-split" key={q.id}>
      <p class="hl-label lr-kicker">{t('learn.partTitle')}</p>
      <div class="lr-stagebox is-part"><Hanzi char={q.id} size={150} /></div>
      <div class="lr-partnote"><Names g={q} /><p class="lr-mean is-big">{tl(q.meaning)}</p><p class="hl-small">{t('learn.partUse')}</p></div>
    </Body><Foot><button class="hl-btn is-primary is-wide" data-primary onClick={() => setPart(part + 1)}>{t('learn.next')}</button></Foot></>;
  }
  const near = stages.reduce((m, x) => (Math.abs(STAGE_AT[x] - at) < Math.abs(STAGE_AT[m] - at) ? x : m), stages[0] ?? 'modern');
  return <><Body class={`lr-meet ${seen ? 'is-seen' : ''}`}>
    <div class={`lr-stagebox ${seen ? '' : 'is-open'}`} data-stage={near} {...brush}>
      {join ? <Join g={g} k={at} /> : time && !full ? <Evolution id={g.id} progress={at} size={200} /> : <PaleCard id={g.id} coat={full ? 3 : at > 0.55 ? 2 : at > 0.15 ? 1 : 0} size={seen ? 150 : 200} label={false} />}
    </div>
    {time ? <div class="lr-time">
      <input type="range" min="0" max="3" step="0.01" value={at} aria-label={t('learn.meetDrag')} aria-valuetext={t(`learn.stage${STAGE_AT[near]}`)} onInput={(e) => { cancelAnimationFrame(raf.current); setAt(+(e.currentTarget as HTMLInputElement).value); }} style={{ '--v': `${(at / 3) * 100}%` } as any} />
      <div class="lr-stages" aria-hidden="true">{stages.map((x) => <span key={x} class={near === x ? 'is-on' : ''} style={{ left: `${(STAGE_AT[x] / 3) * 100}%` }}>{t(`learn.stage${STAGE_AT[x]}`)}</span>)}</div>
    </div> : join ? <PartRoles g={g} /> : null}
    {seen ? <div class="lr-card hl-rise">
      <div class="lr-meetrow"><div><Names g={g} /><p class="lr-mean is-big" aria-live="polite">{tl(g.meaning)}{locale.value === 'vi' && g.hanViet && <span class="lr-hanviet">{t('learn.hanViet', { h: g.hanViet })}</span>}</p></div></div>
      <p class="lr-story"><b>{t('learn.story')}:</b> {tl(g.story)}</p>
      {step.onBoard && <p class="hl-small">{t('learn.meetBoard')}</p>}
      <button class="lr-fold" aria-expanded={open} onClick={() => setOpen(!open)}><Icon name="book" size={18} /><span>{t('learn.history')}</span></button>
      {open && <div class="lr-origin" ref={history}><span class="hl-chip">{t(g.originConfidence === 'attested' ? 'learn.confAttested' : g.originConfidence === 'debated' ? 'learn.confDebated' : 'learn.confLater')}</span><p class="hl-small">{tl(g.origin)}</p></div>}
    </div> : !join && <p class="lr-wait">{t('learn.meetPale')}</p>}
  </Body><Foot>{seen
    ? <button class="hl-btn is-primary is-wide" data-primary onClick={onNext}><Icon name="brush" size={22} /><span>{t('learn.meetWrite')}</span></button>
    : <button class="hl-btn is-primary is-wide" data-primary onClick={grow}>{t(time ? 'learn.meetGrow' : join ? 'learn.joinThem' : 'learn.meetPaint')}</button>}</Foot></>;
}
/** Two parts sliding together into the character. */
function Join({ g, k }: { g: Glyph; k: number }) {
  const e = 1 - (1 - Math.min(1, k)) ** 2, [a, b] = g.parts;
  return <div class="lr-join" role="img" aria-label={`${a} + ${b} = ${g.id}`}>
    {k < 1 ? <><span style={{ transform: `translateX(${-58 + 44 * e}px)`, opacity: 1 - e * 0.55 }}><Hanzi char={a} size={92} decorative /></span><span style={{ transform: `translateX(${58 - 44 * e}px)`, opacity: 1 - e * 0.55 }}><Hanzi char={b} size={92} decorative /></span></>
      : <span class="hl-pop"><Hanzi char={g.id} size={150} decorative /></span>}
  </div>;
}
function PartRoles({ g }: { g: Glyph }) {
  return <div class="lr-roles">{g.parts.map((x, i) => { const q = getGlyph(x), r = g.partRoles?.[i]; return <button key={i} class="lr-role" onClick={() => void say(x)}>
    <Hanzi char={x} size={34} /><span><b>{tl(q.meaning)}</b><small>{r ? t(`learn.${roleKey[r]}`) : ''}{(r === 'sound' || r === 'both') && <> <Pinyin>{q.pinyin}</Pinyin></>}</small></span></button>; })}</div>;
}

// ---------- writing ----------
function Write({ step, onAnswer, onNext, done }: StepProps<StepOf<'write'> | StepOf<'missing'>>): JSX.Element {
  const g = getGlyph(step.glyph), missing = step.kind === 'missing', mode = missing ? 'help' : step.mode;
  useSay(g.id, step.id, 350);
  const end = (r: WriteCastResult) => {
    if (r.skipped) onAnswer({ correct: true, hinted: true, skipped: true, reviews: [] });
    else if (mode === 'trace') onNext();
    else onAnswer({ correct: r.ok, hinted: r.hinted && !(missing && r.misses === 0), ms: r.ms });
  };
  return <Body class="lr-center">
    <div class="lr-asked"><Say id={g.id} /><span><Pinyin tone={g.tone} big>{g.pinyin}</Pinyin><span class="lr-mean">{tl(g.meaning)}</span></span></div>
    <div class={done ? 'lr-written' : 'lr-writing'}><WriteCast key={step.id} char={g.id} mode={mode} only={missing ? step.stroke : undefined} demo={mode === 'trace'} onDone={end} /></div>
  </Body>;
}

// ---------- choosing ----------
function Sound({ it }: { it: { type: 'glyph' | 'word' | 'sentence'; id: string } }) {
  const x = info(it), hear = canHear();
  useSay(hear ? it.id : undefined, it.id, 350);
  if (!hear) return <div class="lr-sound">{mutedInSettings() && <p class="hl-small">{t('learn.soundOff')}</p>}<Pinyin big>{x.pinyin}</Pinyin><ListenAgain /></div>;
  return <div class="lr-sound"><div class="lr-sayrow"><Say id={it.id} big /><Say id={it.id} slow /></div><CantListen /></div>;
}
/** Asked once. It holds for every listening question until the learner takes it back. */
const CantListen = () => <button class="hl-btn is-quiet is-small" data-quiet onClick={() => { noListen.value = true; stopVoice(); }}>{t('learn.cantListen')}</button>;
const ListenAgain = () => (mutedInSettings() ? null : <button class="hl-btn is-quiet is-small" data-loud onClick={() => { noListen.value = false; }}><Icon name="sound" size={18} /><span>{t('learn.canListen')}</span></button>);
const gridSize = (n: number) => (n <= 2 ? 104 : 84);

/** The tick and the cross: right and wrong are never told by colour alone. */
const Mark = ({ ok }: { ok: boolean }) => <span class={`lr-tick ${ok ? '' : 'is-no'}`}><Icon name={ok ? 'check' : 'close'} size={ok ? 18 : 16} /></span>;

function Choose({ step, done, onAnswer, openPinyin }: StepProps<StepOf<'choose'>>): JSX.Element {
  const it = step.item, x = info(it), [peek, setPeek] = useState(false);
  // A peek: the character shows for a moment, then hides. Looking again is free and counts as help.
  const [hid, setHid] = useState(!step.peek), [again, setAgain] = useState(false);
  useEffect(() => { if (hid || calm()) return; const q = setTimeout(() => setHid(true), 1500); return () => clearTimeout(q); }, [hid]);
  // Someone quick may answer while the character still shows.
  const pick = (o: string) => { if (!done) onAnswer({ correct: o === it.id, hinted: peek || again, given: o, unheard: step.ask === 'sound' && !canHear() }); };
  const cls = (o: string) => (done ? (o === it.id ? 'is-good' : o === done.given ? 'is-bad' : 'is-dim') : '');
  const chars = step.want === 'char', long = Math.max(...step.options.map((o) => [...o].length));
  const oracle = step.ask === 'oracle' && hasOracle(it.id), rolling = !!step.stones && !done && !calm();
  return <Body class="lr-center lr-split">
    <div class="lr-ask">
      {step.ask === 'sound' && <Sound it={it} />}
      {oracle && <span class="lr-oracle"><Evolution id={it.id} progress={1} size={150} /></span>}
      {(step.ask === 'meaning' || (step.ask === 'oracle' && !oracle)) && <p class="lr-mean is-ask">{x.meaning}</p>}
      {step.peek && !done ? <><span class={`lr-eyes ${hid ? 'is-shut' : ''}`}>{hid ? <span aria-hidden="true">{[0, 1].map((i) => <i key={i} />)}</span> : <Hanzi char={x.text} size={92} />}</span>
        {hid ? <button class="hl-btn is-quiet is-small" data-peek onClick={() => { setAgain(true); setHid(false); }}>{t('learn.lookAgain')}</button> : calm() ? <button class="hl-btn is-small" data-hide onClick={() => setHid(true)}>{t('learn.hideIt')}</button> : <span class="lr-gaphold" />}</> : step.ask === 'char' && <><Hanzi char={x.text} size={it.type === 'sentence' ? Math.min(48, 310 / [...x.text].length) : it.type === 'word' ? 84 : 128} />
        {openPinyin || peek || done ? <Pinyin tone={x.tone} big>{x.pinyin}</Pinyin> : <button class="hl-btn is-quiet is-small" data-peek onClick={() => { setPeek(true); void say(it.id); }}>{t('learn.showPinyin')}</button>}</>}
    </div>
    <div class={rolling ? 'lr-slope' : chars ? `lr-options is-chars n${step.options.length}` : 'lr-options'} role="group">
      {step.options.map((o, i) => <button key={o} class={`${rolling ? 'lr-stone' : 'hl-option'} ${cls(o)}`} data-opt={o} data-key={i + 1} aria-disabled={!!done} style={rolling ? { '--path': i % 2, '--long': `${i % 2 ? 6.4 : 7.6}s`, '--late': `${-(i % 2 ? 6.4 : 7.6) * (i < 2 ? 0.3 + 0.12 * i : 0.8 + 0.12 * (i - 2))}s` } as any : undefined}
        onPointerDown={rolling ? () => pick(o) : undefined} onClick={() => pick(o)}>
        {rolling ? <><i aria-hidden="true" /><Hanzi char={o} size={62} /></> : chars ? <Hanzi char={o} size={it.type === 'glyph' ? gridSize(step.options.length) : Math.min(56, 130 / long)} /> : <span>{info({ type: it.type, id: o }).meaning}</span>}
        {done && (o === it.id ? <Mark ok /> : o === done.given && <Mark ok={false} />)}
      </button>)}
    </div>
  </Body>;
}

// Vietnamese has tone marks that look the same and sound different. Said once, before the first tone question.
const NOTED = 'hanling.pinyin.note';
let noted = false;
const needsNote = () => { if (locale.peek() !== 'vi' || noted) return false; try { return !localStorage.getItem(NOTED); } catch { return true; } };
function Tone(p: StepProps<StepOf<'tone'>>): JSX.Element {
  const [note, setNote] = useState(needsNote);
  if (!note) return <ToneAsk {...p} />;
  const ok = () => { noted = true; try { localStorage.setItem(NOTED, '1'); } catch { /* private window: once per visit */ } setNote(false); };
  return <><Body class="lr-center"><div class="lr-card lr-tip" data-note="pinyin"><h2 class="hl-h2">{t('learn.pinyinNoteTitle')}</h2><p class="hl-body">{t('learn.pinyinNote')}</p></div></Body>
    <Foot><button class="hl-btn is-primary is-wide" data-primary onClick={ok}>{t('learn.tipGot')}</button></Foot></>;
}
const ToneSay = ({ id }: { id: string }) => { useSay(id, id, 350); return <div class="lr-sayrow"><Say id={id} big /><Say id={id} slow /></div>; };
function ToneAsk({ step, done, onAnswer }: StepProps<StepOf<'tone'>>): JSX.Element {
  const t0 = useRef(performance.now());
  const g = getGlyph(step.glyph), bare = g.pinyin.normalize('NFD').replace(/[\u0300\u0301\u0304\u030c]/g, '').normalize('NFC');
  return <Body class="lr-center lr-split">
    <div class="lr-ask"><div class="lr-tonehead"><Hanzi char={g.id} size={72} /><Pinyin big tone={done ? g.tone : undefined}>{done || !canHear() ? g.pinyin : bare}</Pinyin></div>
      {done ? null : canHear() ? <div class="lr-sound"><ToneSay id={g.id} /><CantListen /></div> : <ListenAgain />}</div>
    <div class="lr-options is-chars n2" role="group">{step.options.map((o, i) => <button key={o} data-opt={o} data-key={i + 1} aria-disabled={!!done} class={`hl-option lr-toneopt ${done ? (o === g.tone ? 'is-good' : String(o) === done.given ? 'is-bad' : 'is-dim') : ''}`} onClick={() => !done && onAnswer({ correct: o === g.tone, hinted: false, unheard: !canHear(), given: String(o), ms: Math.round(performance.now() - t0.current) })}>
      <Contour tone={o} w={104} /><b>{toneName(o)}</b><span>{t(`learn.tone${o}`)}</span>{done && (o === g.tone ? <Mark ok /> : String(o) === done.given && <Mark ok={false} />)}</button>)}</div>
  </Body>;
}

function Match({ step, done, onAnswer }: StepProps<StepOf<'match'>>): JSX.Element {
  const [pick, setPick] = useState<{ side: 0 | 1; id: string } | null>(null), [ok, setOk] = useState<string[]>([]), [bad, setBad] = useState<string[]>([]), [shake, setShake] = useState<string[]>([]);
  const t0 = useRef(performance.now()), timer = useRef(0);
  useEffect(() => () => clearTimeout(timer.current), []);
  const tap = (side: 0 | 1, id: string) => {
    if (done || ok.includes(id)) return;
    if (side === 0) speak(id);
    if (!pick || pick.side === side) { setPick({ side, id }); sfx('tap'); return; }
    const a = side === 0 ? id : pick.id; // the character of the pair being tried
    setPick(null);
    if (pick.id === id) {
      const all = [...ok, id]; setOk(all); sfx('correct');
      if (all.length === step.glyphs.length) onAnswer({ correct: bad.length < 2, hinted: false, reviews: step.glyphs.map((g) => ({ itemId: g, itemType: 'glyph', skill: 'read', correct: !bad.includes(g), ms: Math.round((performance.now() - t0.current) / step.glyphs.length), hinted: false })) });
    } else { setBad((b) => [...new Set([...b, a])]); setShake([pick.id + pick.side, id + side]); sfx('badSwap'); clearTimeout(timer.current); timer.current = window.setTimeout(() => setShake([]), 450); }
  };
  const cls = (side: 0 | 1, id: string) => `hl-option ${ok.includes(id) ? 'is-good' : pick?.id === id && pick.side === side ? 'is-picked' : ''} ${shake.includes(id + side) ? 'hl-wiggle is-bad' : ''}`;
  return <Body class="lr-center"><div class="lr-match">
    <div>{step.glyphs.map((g, i) => <button key={g} class={cls(0, g)} data-left={g} data-key={i + 1} aria-pressed={pick?.id === g && pick.side === 0} aria-disabled={ok.includes(g)} onClick={() => tap(0, g)}><Hanzi char={g} size={46} />{ok.includes(g) && <Mark ok />}</button>)}</div>
    <div>{step.order.map((g) => <button key={g} class={cls(1, g)} data-right={g} aria-pressed={pick?.id === g && pick.side === 1} aria-disabled={ok.includes(g)} onClick={() => tap(1, g)}><span>{tl(getGlyph(g).meaning)}</span>{ok.includes(g) && <Mark ok />}</button>)}</div>
  </div></Body>;
}

/** Two characters flash past. Pick them back in the same order. */
function Pair({ step, done, onAnswer }: StepProps<StepOf<'pair'>>): JSX.Element {
  const [now, setNow] = useState(0), [again, setAgain] = useState(false), still = calm(), t0 = useRef(performance.now());
  useEffect(() => { if (now > 1 || still) return; const q = setTimeout(() => setNow(now + 1), 1200); return () => clearTimeout(q); }, [now]);
  if (now < 2) return <Body class="lr-center lr-split"><div class="lr-ask"><span class="lr-eyes" key={now}><Hanzi char={step.glyphs[now]} size={92} /></span><b class="hl-h3">{now + 1} / 2</b>{still && <button class="hl-btn is-small" data-hide onClick={() => setNow(now + 1)}>{t('learn.next')}</button>}</div></Body>;
  return <Builder tiles={step.options} slots={2} size={52} right={step.glyphs} done={done} onCheck={(a) => { const ok = a.join() === step.glyphs.join(), ms = Math.round((performance.now() - t0.current) / 2); onAnswer({ correct: ok, hinted: again, given: a.join(''), reviews: step.glyphs.map((g, i) => ({ itemId: g, itemType: 'glyph', skill: 'read', correct: a[i] === g, ms, hinted: again || !!step.retry })) }); }}>
    {!done && <button class="hl-btn is-quiet is-small" data-peek onClick={() => { setAgain(true); setNow(0); }}>{t('learn.lookAgain')}</button>}
  </Builder>;
}

// ---------- building ----------
/** Tap tiles into places, tap a place to take one back. Shared by parts, words and sentences. */
function Builder({ tiles, slots, done, size, right, comma, onCheck, children }: { tiles: string[]; slots: number; done: Outcome | null; size: number; right: string[]; comma?: number; onCheck: (picked: string[]) => void; children?: ComponentChildren }) {
  const [used, setUsed] = useState<number[]>([]);
  const put = (i: number) => { if (done || used.includes(i) || used.length >= slots) return; sfx('tap'); setUsed([...used, i]); const x = tiles[i]; if ([...x].length === 1) speak(x); };
  const take = (k: number) => { if (done) return; sfx('tap'); setUsed(used.filter((_, j) => j !== k)); };
  const full = used.length === slots;
  return <><Body class="lr-center lr-split">
    <div class="lr-ask">{children}
      <div class={`lr-slots ${done ? (done.correct ? 'is-good' : 'is-bad') : ''}`} data-slots={slots}>
        {Array.from({ length: slots }, (_, k) => { const i = used[k]; return <span key={k} class="lr-slotwrap">{i === undefined
          ? <span class="lr-slot" role="img" aria-label={t('learn.slotEmpty', { n: k + 1 })} style={{ minWidth: `${size + 14}px`, height: `${size + 16}px` }} />
          : <button class="hl-option lr-tile hl-pop" data-placed={tiles[i]} aria-label={t('learn.takeBack', { c: tiles[i] })} onClick={() => take(k)}><Hanzi char={tiles[i]} size={size} decorative /></button>}{comma === k && <b class="lr-comma" aria-hidden="true">，</b>}</span>; })}{done && <Mark ok={done.correct} />}
      </div>
    </div>
    <div class="lr-tray" role="group">{tiles.map((x, i) => <button key={i} class={`hl-option lr-tile ${used.includes(i) ? 'is-used' : ''}`} data-tile={x} data-key={i + 1} disabled={used.includes(i)} aria-label={x} onClick={() => put(i)}><Hanzi char={x} size={size} decorative /></button>)}</div>
  </Body>{!done && <Foot><button class="hl-btn is-primary is-wide" data-primary disabled={!full} onClick={() => onCheck(used.map((i) => tiles[i]))}>{t('learn.check')}</button></Foot>}</>;
}

function Parts({ step, done, onAnswer }: StepProps<StepOf<'parts'>>): JSX.Element {
  const g = getGlyph(step.glyph);
  useSay(g.id, step.id);
  return <Builder tiles={step.options} slots={2} size={52} right={g.parts} done={done} onCheck={(a) => onAnswer({ correct: [...a].sort().join() === [...g.parts].sort().join(), hinted: false, given: a.join('+') })}>
    <div class="lr-asked"><Say id={g.id} /><span><Pinyin tone={g.tone} big>{g.pinyin}</Pinyin><span class="lr-mean">{tl(g.meaning)}</span></span></div>
  </Builder>;
}
function WordBuild({ step, done, onAnswer }: StepProps<StepOf<'word'>>): JSX.Element {
  const w = getWord(step.word), quiet = step.ask === 'sound' && !canHear();
  return <Builder tiles={step.options} slots={w.glyphs.length} size={step.options.length > 3 ? 48 : 60} right={w.glyphs} done={done} onCheck={(a) => onAnswer({ correct: a.join('') === w.glyphs.join(''), hinted: quiet, given: a.join('') })}>
    {step.ask === 'sound' && <Sound it={{ type: 'word', id: w.id }} />}
    {/* The pieces are spelled out, so the order has one answer and the word teaches how words are made. */}
    {(step.ask === 'meaning' || quiet) && <p class="lr-mean is-ask">{tl(w.meaning)}<small>{w.glyphs.map((x) => tl(getGlyph(x).meaning).split(',')[0]).join(' + ')}</small></p>}
  </Builder>;
}
function Order({ step, done, onAnswer }: StepProps<StepOf<'order'>>): JSX.Element {
  const s = getSentence(step.sentence), n = step.options.length, quiet = step.ask === 'sound' && !canHear();
  const comma = s.tokens.findIndex((x) => /，/.test(x)), most = Math.max(...step.options.map((x) => [...x].length)), size = n > 6 || most > 2 ? 32 : n > 4 || (n === 4 && comma >= 0) ? 38 : 46;
  return <Builder tiles={step.options} slots={n} size={size} right={s.tokens.map(plain)} comma={comma >= 0 ? comma : undefined} done={done} onCheck={(a) => onAnswer({ correct: orderOk(s, a), hinted: quiet, given: a.join('') })}>
    {step.ask === 'sound' && <Sound it={{ type: 'sentence', id: s.id }} />}
    {(step.ask === 'meaning' || quiet) && <p class="lr-mean is-ask is-sentence">{tl(s.meaning)}</p>}
  </Builder>;
}
function Cloze({ step, done, onAnswer }: StepProps<StepOf<'cloze'>>): JSX.Element {
  const s = getSentence(step.sentence), answer = plain(s.tokens[step.gap]), n = s.tokens.join('').length, size = n > 7 ? 32 : 42;
  return <Body class="lr-center lr-split"><div class="lr-ask"><p class="lr-mean is-ask is-sentence">{tl(s.meaning)}</p>
    <div class="lr-line">{s.tokens.map((x, i) => i === step.gap ? <span key={i} class="lr-gapwrap"><span class={`lr-gap ${done ? (done.correct ? 'is-good' : 'is-bad') : ''}`} style={{ minWidth: `${size + 10}px`, height: `${size + 10}px` }}>{done ? <Hanzi char={answer} size={size} /> : '?'}</span>{x.replace(plain(x), '') && <Hanzi char={x.replace(plain(x), '')} size={size} decorative />}</span> : <Hanzi key={i} char={x} size={size} />)}<Hanzi char={s.end} size={size} decorative /></div></div>
    <div class={`lr-options is-chars n${step.options.length}`} role="group">{step.options.map((o, i) => <button key={o} data-opt={o} data-key={i + 1} aria-disabled={!!done} class={`hl-option ${done ? (o === answer ? 'is-good' : o === done.given ? 'is-bad' : 'is-dim') : ''}`} onClick={() => !done && onAnswer({ correct: o === answer, hinted: false, given: o })}><Hanzi char={o} size={72} />{done && (o === answer ? <Mark ok /> : o === done.given && <Mark ok={false} />)}</button>)}</div>
  </Body>;
}

function Tip({ step, onNext }: StepProps<StepOf<'tip'>>): JSX.Element {
  const g = getGrammar(step.grammar), s = getSentence(step.example);
  useSay(s.id, step.id, 500);
  return <><Body class="lr-center"><div class="lr-card lr-tip">
    <h2 class="hl-h2">{tl(g.title)}</h2>
    <p class="lr-pattern">{patternText(g.pattern)}</p>
    <div class="lr-example"><Hanzi char={s.tokens.join('') + s.end} size={Math.min(46, 280 / (s.tokens.join('').length + 0.6))} /><Pinyin>{pinyinText(s)}</Pinyin><span class="lr-mean">{tl(s.meaning)}</span><Say id={s.id} label={t('learn.listen')} /></div>
    <p class="hl-body">{tl(g.explain)}</p>
  </div></Body><Foot><button class="hl-btn is-primary is-wide" data-primary onClick={onNext}>{t('learn.tipGot')}</button></Foot></>;
}

// ---------- the prompt for each step ----------
export function promptOf(s: Step): string {
  switch (s.kind) {
    case 'meet': return t('learn.meetTitle');
    case 'write': return t(s.mode === 'trace' ? 'learn.askTrace' : s.mode === 'help' ? 'learn.askHelp' : 'learn.askMemory');
    case 'missing': return t('learn.askMissing');
    case 'tip': return t('learn.tipTitle');
    case 'tone': return t('learn.askTone');
    case 'match': return t('learn.askMatch');
    case 'pair': return t('learn.askPair');
    case 'parts': return t('learn.askParts');
    case 'word': return t(s.ask === 'sound' ? 'learn.askWordSound' : 'learn.askWord');
    case 'order': return t(s.ask === 'sound' ? 'learn.askOrderSound' : 'learn.askOrder');
    case 'cloze': return t('learn.askCloze');
    case 'choose':
      if (s.peek) return t('learn.askPeek');
      if (s.ask === 'sound' && !canHear()) return t(s.want === 'char' ? 'learn.askSoundCharQuiet' : 'learn.askSoundMeaningQuiet', { p: info(s.item).pinyin.replace(/[.,?!]$/, '') });
      if (s.stones && !calm()) return t('learn.askStones');
      if (s.want === 'char') return t(s.ask === 'sound' ? 'learn.askSoundChar' : s.ask === 'oracle' && hasOracle(s.item.id) ? 'learn.askOracle' : s.item.type === 'word' ? 'learn.askMeaningWord' : 'learn.askMeaningChar');
      return t(s.ask === 'sound' ? 'learn.askSoundMeaning' : s.item.type === 'sentence' ? 'learn.askSentenceMeaning' : s.item.type === 'word' ? 'learn.askWordMeaning' : 'learn.askCharMeaning');
  }
}
export function StepView(p: StepProps): JSX.Element {
  switch (p.step.kind) {
    case 'meet': return <Meet {...(p as StepProps<StepOf<'meet'>>)} />;
    case 'write': case 'missing': return <Write {...(p as StepProps<StepOf<'write'>>)} />;
    case 'choose': return <Choose {...(p as StepProps<StepOf<'choose'>>)} />;
    case 'tone': return <Tone {...(p as StepProps<StepOf<'tone'>>)} />;
    case 'match': return <Match {...(p as StepProps<StepOf<'match'>>)} />;
    case 'pair': return <Pair {...(p as StepProps<StepOf<'pair'>>)} />;
    case 'parts': return <Parts {...(p as StepProps<StepOf<'parts'>>)} />;
    case 'word': return <WordBuild {...(p as StepProps<StepOf<'word'>>)} />;
    case 'order': return <Order {...(p as StepProps<StepOf<'order'>>)} />;
    case 'cloze': return <Cloze {...(p as StepProps<StepOf<'cloze'>>)} />;
    case 'tip': return <Tip {...(p as StepProps<StepOf<'tip'>>)} />;
  }
}

/** The review records one answer is worth. */
export function reviewsOf(step: Step, o: Outcome, ms: number): ReviewEvent[] {
  if (o.reviews) return o.reviews;
  const it = itemOf(step); if (!it) return [];
  // In recall the card that was due is the one that moves. One stroke out of a whole character is weaker proof of writing, so it counts as helped.
  const skill = (step.way?.key.split('|')[1] as ReviewEvent['skill'] | undefined) ?? skillOf(step), part = step.kind === 'missing' && !!step.way;
  // Finding a character by its pinyin is reading. Nothing that was not heard counts as hearing.
  const seen = !!o.unheard && !step.way && step.kind === 'choose' && step.want === 'char';
  return [{ itemId: it.id, itemType: it.type, skill: seen ? 'read' : skill, correct: o.correct, ms: o.ms ?? ms, hinted: o.hinted || !!step.retry || part || (!!o.unheard && !seen) }];
}
/** The right answer in a form the harness can act on. */
export function solution(s: Step): unknown {
  switch (s.kind) {
    case 'choose': return s.item.id;
    case 'tone': return String(getGlyph(s.glyph).tone);
    case 'match': case 'pair': return s.glyphs;
    case 'parts': return getGlyph(s.glyph).parts;
    case 'word': return getWord(s.word).glyphs;
    case 'order': return getSentence(s.sentence).tokens.map(plain);
    case 'cloze': return plain(getSentence(s.sentence).tokens[s.gap]);
    case 'write': case 'missing': case 'meet': return s.glyph;
    case 'tip': return null;
  }
}
