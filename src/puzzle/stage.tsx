// Draws the board and plays engine events on it. It decides nothing: the state is already final when a move starts to play.
import { render } from 'preact';
import { sfx } from '@/audio';
import type { Cell, PuzzleEvent, PuzzleState, Tile } from './engine';
import type { Fx } from './fx';
import { elementOf, PAINT } from './powers';
import { paintOf, TileFace } from './tile';

interface Sprite { el: HTMLElement; body: HTMLElement; tile: Tile; cell: Cell }
type Ev<T extends PuzzleEvent['type']> = Extract<PuzzleEvent, { type: T }>;
export interface StageHooks {
  /** Shows the character being made. Resolves when play may go on. */
  fuse(e: Ev<'fuse'>): Promise<void>;
  goal(e: Ev<'goal'>, from: { at: [number, number]; id: string }[]): void;
  call(index: number): void;
  chain(n: number): void;
  make(sp: NonNullable<Tile['sp']>): void;
  reshuffle(): void;
  cast(e: Ev<'cast'>): Promise<void>;
  wake(id: string): void;
  ink(have: number): void;
}
const LAND = 'cubic-bezier(.45,.05,.85,.62)', POP = 'cubic-bezier(.3,1.6,.5,1)', SOFT = 'cubic-bezier(.3,.7,.2,1)';

export class Stage {
  cell = 48; hurry = false;
  private sprites = new Map<number, Sprite>();
  private veils = new Map<Cell, HTMLElement>();
  private dead = false;
  constructor(private host: HTMLElement, private cols: number, private rows: number, private fx: Fx, private calm: () => boolean, private on: StageHooks) {}

  // ---------- geometry ----------
  private xy = (c: Cell): [number, number] => [(c % this.cols) * this.cell, Math.floor(c / this.cols) * this.cell];
  private place = (c: Cell) => { const [x, y] = this.xy(c); return `translate3d(${x}px,${y}px,0)`; };
  /** Middle of a cell on the screen. */
  center(c: Cell): [number, number] {
    const r = this.host.getBoundingClientRect(), [x, y] = this.xy(c);
    return [r.left + x + this.cell / 2, r.top + y + this.cell / 2];
  }
  at(x: number, y: number): Cell | null {
    const r = this.host.getBoundingClientRect(), c = Math.floor((x - r.left) / this.cell), w = Math.floor((y - r.top) / this.cell);
    return c < 0 || w < 0 || c >= this.cols || w >= this.rows ? null : w * this.cols + c;
  }
  spriteAt(c: Cell): Sprite | undefined { for (const s of this.sprites.values()) if (s.cell === c) return s; }
  cellOf(k: number): Cell | undefined { return this.sprites.get(k)?.cell; }

  // ---------- tiles ----------
  private add(tile: Tile, cell: Cell): Sprite {
    const el = document.createElement('div'), body = document.createElement('div');
    el.className = 'hp-tile'; body.className = 'hp-body';
    el.append(body);
    const s: Sprite = { el, body, tile, cell };
    this.sprites.set(tile.k, s);
    this.paint(s);
    this.host.append(el);
    return s;
  }
  private paint(s: Sprite) {
    s.el.style.width = s.el.style.height = `${this.cell}px`;
    s.el.style.transform = this.place(s.cell);
    s.el.dataset.sp = s.tile.sp ?? '';
    s.el.style.setProperty('--paint', paintOf(s.tile.id));
    render(<TileFace tile={s.tile} size={this.cell} />, s.body);
  }
  private remove(k: number) {
    const s = this.sprites.get(k);
    if (!s) return;
    this.sprites.delete(k); render(null, s.body); s.el.remove();
  }
  /** The Blank lies on the cells, not on the tiles, so it stays where it is when they fall. */
  private veil(c: Cell, left: number) {
    let el = this.veils.get(c);
    if (!left) {
      if (!el) return;
      this.veils.delete(c);
      const [x, y] = this.center(c), gone = el;
      this.fx.burst(x, y, ['#fffdf5', '#e9e6dc', '#bfe3c4'], 7, 0.7);
      this.anim(gone, [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: this.calm() ? 'none' : 'scale(1.5) rotate(20deg)' }], 320, 'ease-out');
      setTimeout(() => gone.remove(), 300);
      return;
    }
    if (!el) { el = document.createElement('i'); this.veils.set(c, el); this.host.append(el); }
    const [x, y] = this.xy(c);
    el.className = `hp-veil is-${left}`; el.style.cssText = `width:${this.cell}px;height:${this.cell}px;left:${x}px;top:${y}px`;
  }
  resize(cell: number) { if (cell === this.cell) return; this.cell = cell; for (const s of this.sprites.values()) this.paint(s); for (const [c, el] of this.veils) this.veil(c, el.classList.contains('is-2') ? 2 : 1); }
  destroy() { this.dead = true; for (const k of [...this.sprites.keys()]) this.remove(k); }

  private anim(el: HTMLElement, frames: Keyframe[], ms: number, easing = 'ease', delay = 0) {
    const rate = this.hurry ? 1.7 : 1;
    return el.animate?.(frames, { duration: ms / rate, delay: delay / rate, easing, fill: 'backwards' });
  }
  private wait(ms: number) { return new Promise<void>((ok) => setTimeout(ok, ms / (this.hurry ? 1.7 : 1))); }

  /** Shows a board at once, with tiles dropping in. */
  deal(s: PuzzleState) {
    for (const k of [...this.sprites.keys()]) this.remove(k);
    for (const el of this.veils.values()) el.remove();
    this.veils.clear(); s.mist.forEach((left, c) => { if (left) this.veil(c, left); });
    s.board.forEach((t, c) => {
      if (!t) return;
      const sp = this.add(t, c), delay = (this.rows - Math.floor(c / this.cols)) * 34 + (c % this.cols) * 22;
      if (this.calm()) this.anim(sp.el, [{ opacity: 0 }, { opacity: 1 }], 200);
      else {
        const [x, y] = this.xy(c);
        this.anim(sp.el, [{ transform: `translate3d(${x}px,${y - this.cell * (this.rows + 1)}px,0)`, opacity: 0 }, { opacity: 1, offset: 0.2 }, { transform: this.place(c) }], 380, LAND, delay);
        this.squash(sp, 380 + delay);
      }
    });
  }
  private squash(s: Sprite, delay: number) {
    this.anim(s.body, [{ transform: 'none' }, { transform: 'translateY(4%) scale(1.1,.86)' }, { transform: 'translateY(-3%) scale(.96,1.06)' }, { transform: 'none' }], 260, 'ease-out', delay);
  }
  private slide(s: Sprite, to: Cell, ms: number, easing: string, delay = 0) {
    const from = this.place(s.cell);
    s.cell = to; s.el.style.transform = this.place(to);
    if (this.calm()) this.anim(s.el, [{ opacity: 0.2 }, { opacity: 1 }], 160);
    else this.anim(s.el, [{ transform: from }, { transform: this.place(to) }], ms, easing, delay);
  }
  /** A swap that did nothing: both lean in, then settle back. */
  async bounce(a: Cell, b: Cell) {
    const A = this.spriteAt(a), B = this.spriteAt(b);
    sfx('badSwap');
    if (!A || !B) return;
    const [ax, ay] = this.xy(a), [bx, by] = this.xy(b), x = (bx - ax) * 0.38, y = (by - ay) * 0.38;
    const shake = (s: Sprite, m: number) => this.calm()
      ? this.anim(s.body, [{ opacity: 1 }, { opacity: 0.5 }, { opacity: 1 }], 260)
      : this.anim(s.body, [{ transform: 'none' }, { transform: `translate(${x * m}px,${y * m}px)`, offset: 0.35 }, { transform: `translate(${-x * m * 0.3}px,${-y * m * 0.3}px)`, offset: 0.7 }, { transform: 'none' }], 300, 'ease-in-out');
    shake(A, 1); shake(B, -1);
    await this.wait(260);
  }

  // ---------- events ----------
  async play(events: PuzzleEvent[], after: PuzzleState) {
    for (let i = 0; i < events.length && !this.dead; i++) {
      const e = events[i];
      switch (e.type) {
        case 'swap': {
          const A = this.spriteAt(e.a), B = this.spriteAt(e.b);
          if (!A || !B) break;
          A.el.style.zIndex = '3';
          if (e.kind === 'fuse') {
            // The two meet: the moved part hops onto its partner.
            sfx('swap');
            this.slide(A, e.b, 170, SOFT); B.cell = e.a;
            if (!this.calm()) this.anim(B.body, [{ transform: 'none' }, { transform: 'scale(1.14)' }], 170, POP);
            await this.wait(150);
          } else {
            sfx('swap');
            this.slide(A, e.b, 190, POP); this.slide(B, e.a, 190, POP);
            await this.wait(170);
          }
          A.el.style.zIndex = '';
          break;
        }
        case 'fuse': {
          const at = this.center(e.at);
          this.fx.burst(at[0], at[1], ['#ffd35c', '#fffaf0', '#f5a8b4'], 20, 1.2);
          await this.on.fuse(e);
          break;
        }
        case 'match': {
          sfx(e.chain > 1 ? 'cascade' : 'match', e.chain - 1);
          if (e.chain >= 3) this.on.chain(e.chain);
          if (!this.calm()) for (const c of e.groups.flatMap((g) => g.cells)) { const s = this.spriteAt(c); if (s) this.anim(s.body, [{ transform: 'none' }, { transform: 'scale(1.13)' }], 90, 'ease-out'); }
          await this.wait(80);
          break;
        }
        case 'special': case 'combo': {
          sfx('special');
          this.sweep(e);
          await this.wait(110);
          break;
        }
        case 'power': await this.power(e, events[i + 1]?.type === 'power'); break;
        case 'cast': await this.on.cast(e); await this.magic(e); break;
        case 'mist': for (const c of e.cells) this.veil(c.cell, c.left); break;
        case 'wake': this.on.wake(e.id); break;
        case 'ink': this.on.ink(e.have); break;
        case 'turn': {
          sfx('page');
          for (const t of e.tiles) {
            const s = this.sprites.get(t.tile.k);
            if (!s) continue;
            s.tile = t.tile; this.paint(s);
            this.anim(s.body, this.calm() ? [{ opacity: 0 }, { opacity: 1 }] : [{ transform: 'scale(.2) rotate(-40deg)' }, { transform: 'scale(1.18) rotate(5deg)', offset: 0.65 }, { transform: 'none' }], 320, 'ease-out');
          }
          await this.wait(300);
          break;
        }
        case 'clear': {
          const makes: Ev<'make'>[] = [], goals: Ev<'goal'>[] = [];
          for (let j = i + 1; events[j]?.type === 'make' || events[j]?.type === 'goal'; j++) (events[j].type === 'make' ? makes : goals).push(events[j] as never);
          await this.clear(e, makes, goals, events[i - 1]?.type === 'match' ? (events[i - 1] as Ev<'match'>) : null);
          i += makes.length + goals.length;
          break;
        }
        case 'fall': case 'spawn': {
          const next = events[i + 1]?.type === 'spawn' ? (events[i + 1] as Ev<'spawn'>) : null;
          await this.fall(e.type === 'fall' ? e : null, e.type === 'spawn' ? e : next);
          if (e.type === 'fall' && next) i++;
          break;
        }
        case 'goal': this.on.goal(e, []); break;
        case 'call': this.on.call(e.index); break;
        case 'finale':
          for (const c of e.cells) {
            const t = this.spriteAt(c);
            if (!t) continue;
            t.tile = { ...t.tile, sp: e.cells.indexOf(c) % 2 ? 'row' : 'col' };
            this.paint(t);
            sfx('tap');
            if (!this.calm()) this.anim(t.body, [{ transform: 'scale(.5) rotate(-12deg)' }, { transform: 'none' }], 200, POP);
            await this.wait(80);
          }
          await this.wait(160);
          break;
        case 'reshuffle': {
          this.on.reshuffle(); sfx('page');
          const mid = Math.floor(this.rows / 2) * this.cols + Math.floor(this.cols / 2);
          const keep = new Set(e.board.map((t) => t?.k));
          for (const k of [...this.sprites.keys()]) if (!keep.has(k)) this.remove(k);
          for (const s of this.sprites.values()) this.slide(s, mid, 260, SOFT);
          await this.wait(280);
          e.board.forEach((t, c) => { if (!t) return; const s = this.sprites.get(t.k) ?? this.add(t, mid); this.slide(s, c, 340, POP, (c % this.cols) * 18); });
          await this.wait(420);
          break;
        }
      }
    }
    if (!this.dead) this.check(after);
  }
  /** The drawing must equal the state. If an event was ever missed, put it right rather than leave a wrong board. */
  private check(s: PuzzleState) {
    const ok = s.board.every((t, c) => t && this.sprites.get(t.k)?.cell === c) && this.sprites.size === s.board.length;
    if (!ok) { console.warn('board redrawn'); this.deal(s); }
  }

  /** A character acts out its meaning: lines are swept, the near is ringed, the far is reached by streaks. */
  private async power(e: Ev<'power'>, more: boolean) {
    const k = e.effect, [core, edge, spark] = this.dye(e.id), from = this.center(e.at);
    if (e.strong && !this.calm()) this.anim(this.host, [{ translate: '0 0' }, { translate: '3px -4px' }, { translate: '-4px 3px' }, { translate: '2px 2px' }, { translate: '0 0' }], 260);
    if (k.kind === 'mix') return;
    sfx('special', 1);
    const [x, y] = this.xy(e.at), row = (r: number, w = 1) => this.stroke(false, r * this.cell, w, x), col = (w = 1) => this.stroke(true, x, w, y);
    const wide = 'width' in k && k.width ? 1 + 2 * k.width : 1;
    if (k.kind === 'row' || k.kind === 'cross') row(y / this.cell, wide);
    if (k.kind === 'col' || k.kind === 'cross') col(wide);
    if (k.kind === 'sky') for (let r = 0; r < k.rows; r++) row(r);
    if (k.kind === 'ground') for (let r = 0; r < k.rows; r++) row(this.rows - 1 - r);
    if (k.kind === 'plus') this.ring(e.at, 2.9, spark); else if (k.kind === 'area') this.ring(e.at, 2 * k.r + 1.7, spark);
    if (k.kind === 'tiles' || k.kind === 'scatter' || k.kind === 'turn') for (const c of e.cells) this.fx.beam(from, this.center(c), k.kind === 'turn' ? edge : spark);
    this.fx.burst(from[0], from[1], [core, edge, spark], e.strong ? 22 : 12, 1.1);
    await this.wait(more ? 120 : 190);
  }
  /** A cast character at work: its colour washes over each tile it reaches, in the order its meaning would. */
  private async magic(e: Ev<'cast'>) {
    const [core, edge, spark] = this.dye(e.id), at = e.at ?? Math.floor(this.rows / 2) * this.cols + Math.floor(this.cols / 2), [ax, ay] = this.xy(at);
    const flows = e.id === '水', falls = e.id === '雨' || e.id === '雪', rises = e.id === '山';
    let last = 0;
    for (const c of e.cells) {
      const [x, y] = this.xy(c), d = Math.hypot(x - ax, y - ay) / this.cell;
      const delay = flows || falls ? (y / this.cell) * 42 + (falls ? (x / this.cell % 3) * 40 : 0) : rises ? (this.rows - y / this.cell) * 45 : d * 42;
      last = Math.max(last, delay);
      const w = document.createElement('i');
      w.className = `hp-wash is-${elementOf(e.id)}`; w.style.cssText = `width:${this.cell}px;height:${this.cell}px;left:${x}px;top:${y}px`;
      this.host.append(w);
      const from = flows || falls ? `translateY(${-this.cell * (falls ? 2.5 : 1)}px) scale(.8,1.5)` : rises ? `translateY(${this.cell}px) scale(1,.3)` : 'scale(.2)';
      this.anim(w, this.calm() ? [{ opacity: 0 }, { opacity: 0.9 }, { opacity: 0 }] : [{ transform: from, opacity: 0 }, { transform: 'scale(1.12)', opacity: 1, offset: 0.45 }, { transform: 'scale(1)', opacity: 0.75, offset: 0.75 }, { transform: 'scale(.7)', opacity: 0 }], 430, 'ease-out', this.calm() ? 0 : delay);
      setTimeout(() => w.remove(), 440 + delay);
      if (e.at === null && !falls) this.fx.beam(this.center(at), this.center(c), spark);
    }
    const mid = this.center(at);
    this.fx.burst(mid[0], mid[1], [core, edge, spark], e.big ? 34 : 20, 1.3);
    if (!this.calm()) this.anim(this.host, [{ translate: '0 0' }, { translate: '4px -5px' }, { translate: '-5px 4px' }, { translate: '3px 2px' }, { translate: '0 0' }], e.big ? 420 : 280);
    await this.wait((this.calm() ? 0 : last) + 190);
  }
  /** Darkens the board while a character stands in front of it. */
  hush(on: boolean) { this.host.classList.toggle('is-hush', on); }
  /** Shows where a cast would land. */
  aim(cells: Cell[] | null, at: Cell | null = null, id = '') {
    this.host.querySelectorAll('.hp-aim').forEach((x) => x.remove());
    this.host.classList.toggle('is-aiming', !!cells);
    if (!cells) return;
    this.dye(id);
    for (const c of cells) { const [x, y] = this.xy(c), d = document.createElement('i'); d.className = `hp-aim${c === at ? ' is-at' : ''}`; d.style.cssText = `width:${this.cell}px;height:${this.cell}px;left:${x}px;top:${y}px`; this.host.append(d); }
  }
  private dye(id: string): [string, string, string] {
    const p = PAINT[elementOf(id)];
    ['--core', '--edge', '--spark'].forEach((v, i) => this.host.style.setProperty(v, p[i]!));
    return p;
  }
  /** One brush stroke across the board, opening from `origin` along its length. */
  private stroke(col: boolean, line: number, wide: number, origin: number) {
    const d = document.createElement('i'), t = this.cell * wide * 0.84, mid = line + this.cell / 2 - t / 2, len = (col ? this.rows : this.cols) * this.cell, o = (origin + this.cell / 2) / len * 100;
    d.className = 'hp-stroke';
    d.style.cssText = `width:${len}px;height:${t}px;left:0;top:0;transform-origin:0 0;transform:${col ? `translate(${mid + t}px,0) rotate(90deg)` : `translate(0,${mid}px)`}`;
    this.host.append(d);
    this.anim(d, this.calm() ? [{ opacity: 0.8 }, { opacity: 0 }] : [{ clipPath: `inset(0 ${100 - o}% 0 ${o}%)`, opacity: 1 }, { clipPath: 'inset(0 0% 0 0%)', opacity: 1, offset: 0.55 }, { clipPath: 'inset(0 0% 0 0%)', opacity: 0 }], 420, 'ease-out');
    setTimeout(() => d.remove(), 430);
  }
  private sweep(e: Ev<'special'> | Ev<'combo'>) {
    const [x, y] = this.xy(e.at), kinds = e.type === 'combo' ? e.kinds : [e.sp];
    for (const v of ['--core', '--edge', '--spark']) this.host.style.removeProperty(v);
    const both = e.type === 'combo' && !kinds.includes('lantern') && !(kinds[0] === 'bloom' && kinds[1] === 'bloom'), wide = kinds.includes('bloom') && both ? 3 : 1;
    if (both || (kinds.length === 1 && kinds[0] === 'row')) this.stroke(false, y, wide, x);
    if (both || (kinds.length === 1 && kinds[0] === 'col')) this.stroke(true, x, wide, y);
    if (kinds.includes('lantern')) { const from = this.center(e.at); for (const c of e.cells.slice(0, 40)) this.fx.beam(from, this.center(c), '#ffb43c'); }
    else if (kinds.includes('bloom')) this.ring(e.at, kinds.length === 2 ? 5.4 : 3.3, '#f5a8b4');
  }
  ring(at: Cell, cells: number, color: string) {
    const d = document.createElement('i'), [x, y] = this.xy(at), r = this.cell * cells;
    d.className = 'hp-ring';
    d.style.cssText = `width:${r}px;height:${r}px;left:${x + this.cell / 2 - r / 2}px;top:${y + this.cell / 2 - r / 2}px;--c:${color}`;
    this.host.append(d);
    this.anim(d, this.calm() ? [{ opacity: 0.7 }, { opacity: 0 }] : [{ transform: 'scale(.15)', opacity: 1 }, { transform: 'scale(1)', opacity: 0 }], 420, 'ease-out');
    setTimeout(() => d.remove(), 430);
  }

  private async clear(e: Ev<'clear'>, makes: Ev<'make'>[], goals: Ev<'goal'>[], match: Ev<'match'> | null) {
    const pull = new Map<Cell, Cell>();
    for (const m of makes) for (const c of match?.groups.find((g) => g.cells.includes(m.cell))?.cells ?? []) pull.set(c, m.cell);
    for (const t of e.tiles) {
      const s = this.sprites.get(t.k);
      if (!s) continue;
      const to = pull.get(t.cell), at = this.center(t.cell);
      if (this.calm()) this.anim(s.body, [{ opacity: 1 }, { opacity: 0 }], 170);
      else if (to !== undefined) { const [x, y] = this.xy(to), [fx, fy] = this.xy(t.cell); this.anim(s.body, [{ transform: 'scale(1.1)' }, { transform: `translate(${x - fx}px,${y - fy}px) scale(.5)`, opacity: 0.6 }], 180, 'ease-in'); }
      else {
        this.anim(s.body, [{ transform: 'scale(1.1)' }, { transform: 'scale(1.24) rotate(4deg)', offset: 0.35 }, { transform: 'scale(0) rotate(-20deg)' }], 200, 'ease-in');
        this.fx.burst(at[0], at[1], [paintOf(t.id), '#fffaf0', paintOf(t.id)], e.tiles.length > 14 ? 4 : 7, 0.8);
      }
    }
    for (const g of goals) this.on.goal(g, e.tiles.map((t) => ({ at: this.center(t.cell), id: t.id })));
    await this.wait(185);
    for (const t of e.tiles) this.remove(t.k);
    for (const m of makes) {
      const s = this.add(m.tile, m.cell), at = this.center(m.cell);
      sfx('special');
      this.on.make(m.tile.sp!);
      if (!this.calm()) { this.anim(s.body, [{ transform: 'scale(.3) rotate(-30deg)' }, { transform: 'scale(1.25) rotate(6deg)', offset: 0.6 }, { transform: 'none' }], 300, 'ease-out'); this.fx.burst(at[0], at[1], ['#ffd35c', '#fffaf0'], 12); }
    }
    if (makes.length) await this.wait(120);
  }

  private async fall(f: Ev<'fall'> | null, sp: Ev<'spawn'> | null) {
    let longest = 0;
    const go = (s: Sprite, from: [number, number], rows: number) => {
      const ms = 95 + 105 * Math.sqrt(rows), delay = (s.cell % this.cols) * 9, [x, y] = from;
      longest = Math.max(longest, ms + delay);
      if (this.calm()) { this.anim(s.el, [{ opacity: 0 }, { opacity: 1 }], 180); return; }
      this.anim(s.el, [{ transform: `translate3d(${x}px,${y}px,0)` }, { transform: this.place(s.cell) }], ms, LAND, delay);
      this.squash(s, ms + delay);
    };
    for (const m of f?.moves ?? []) {
      const s = this.sprites.get(m.k);
      if (!s) continue;
      const from = this.xy(m.from);
      s.cell = m.to; s.el.style.transform = this.place(m.to);
      go(s, from, Math.round((m.to - m.from) / this.cols));
    }
    for (const t of sp?.tiles ?? []) { const s = this.add(t.tile, t.to), [x, y] = this.xy(t.to); go(s, [x, y - t.drop * this.cell], t.drop); }
    await this.wait(this.calm() ? 190 : longest + 30);
  }

  // ---------- pointing ----------
  /** Two tiles nudge toward each other until cleared. */
  nudge(pair: { a: Cell; b: Cell } | null) {
    for (const s of this.sprites.values()) s.el.classList.remove('is-nudge');
    if (!pair) return;
    const A = this.spriteAt(pair.a), B = this.spriteAt(pair.b), [ax, ay] = this.xy(pair.a), [bx, by] = this.xy(pair.b);
    for (const [s, m] of [[A, 1], [B, -1]] as const) if (s) {
      s.el.style.setProperty('--nx', `${(bx - ax) * 0.14 * m}px`); s.el.style.setProperty('--ny', `${(by - ay) * 0.14 * m}px`);
      s.el.classList.add('is-nudge');
    }
  }
  /** A fingertip that shows the gesture, for the guided first moves. */
  hand(pair: { a: Cell; b: Cell } | null) {
    this.host.querySelector('.hp-hand')?.remove();
    this.host.classList.toggle('is-guide', !!pair);
    if (!pair) return;
    const d = document.createElement('i'), h = this.cell / 2, p = (c: Cell) => { const [x, y] = this.xy(c); return `translate(${x + h - 8}px,${y + h - 2}px)`; };
    d.className = 'hp-hand'; d.style.transform = p(pair.b);
    d.innerHTML = '<svg viewBox="0 0 44 52" width="44" height="52" aria-hidden="true"><path d="M12 30V8a5 5 0 0 1 10 0v14l11 2.5c5 1.200 7 4 6 9l-2 10c-.8 4-3 6-7 6H20c-3 0-5-1-7-4L4 34c-2.5-4 2.5-8 6-5z" fill="#fffaf0" stroke="#24343a" stroke-width="2.6" stroke-linejoin="round"/></svg>';
    this.host.append(d);
    if (this.calm()) return;
    d.animate?.([{ transform: `${p(pair.a)} scale(1.15)`, opacity: 0 }, { transform: p(pair.a), opacity: 1, offset: 0.2 }, { transform: p(pair.a), opacity: 1, offset: 0.32 }, { transform: p(pair.b), opacity: 1, offset: 0.7 }, { transform: p(pair.b), opacity: 0 }], { duration: 1900, iterations: Infinity, easing: 'ease-in-out' });
  }
  pick(c: Cell | null) { for (const s of this.sprites.values()) s.el.classList.toggle('is-picked', s.cell === c); }
  /** The held tile follows the finger a little, and the one it would swap with leans the other way. */
  lean(c: Cell, dx: number, dy: number, other: Cell | null) {
    const max = this.cell * 0.42, clamp = (v: number) => Math.max(-max, Math.min(max, v));
    for (const s of this.sprites.values()) {
      const m = s.cell === c ? 1 : s.cell === other ? -0.55 : 0;
      s.el.style.translate = m && !this.calm() ? `${clamp(dx) * m}px ${clamp(dy) * m}px` : '';
      if (s.cell === c) s.el.style.zIndex = '3';
    }
  }
  rest() { for (const s of this.sprites.values()) { s.el.style.translate = ''; s.el.style.zIndex = ''; } }
}
