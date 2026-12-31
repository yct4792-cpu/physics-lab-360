/* One experiment run: inputs, clock and reading. Rendering, sound and UI only look at it.
   The state at time t is worked out from t itself (a formula or a precomputed trajectory), never from the previous frame,
   so the reading cannot drift with the frame rate. */
import { MARKS } from '../cases/marks.js';
import { clamp } from './phys.js';
import { paceOf } from './pace.js';
export const defaults = (m) => Object.fromEntries(m.p.map((q) => [q.k, q.v]));
export const primary = (m) => m.p[0];
export function sane(m, q, x) {
  x = +x;
  if (!Number.isFinite(x)) return null;
  x = clamp(x, q.min, q.max);
  if (q.opts || q.int) x = Math.round(x);
  return +x.toFixed(9);
}
export class Station {
  constructor(model) {
    this.m = model;
    this.speed = 1;
    this.chosen = false; /* true once the learner picked a speed */
    this.create();
  }
  create() {
    this.i = defaults(this.m);
    this.t = 0;
    this.on = false;
    this.dir = 1;
    this.runs = 0;
    this.fresh();
    return this;
  }
  fresh() {
    const m = this.m;
    this.err = m.valid ? m.valid(this.i) : null;
    this.T = this.err ? 0 : m.dur(this.i);
    this.E = this.err ? 0 : m.ev ? m.ev(this.i) : this.T;
    this.result = this.err ? NaN : m.read(this.i);
    this.pace = paceOf(m, this.i, this.T);
    if (!this.chosen || !this.pace.options.includes(this.speed)) {
      this.speed = this.pace.def;
      this.chosen = false;
    }
  }
  reset() {
    this.t = 0;
    this.on = false;
    this.dir = 1;
    return this;
  }
  setInputs(o) {
    let ch = false;
    for (const q of this.m.p)
      if (q.k in o) {
        const x = sane(this.m, q, o[q.k]);
        if (x !== null && x !== this.i[q.k]) {
          this.i[q.k] = x;
          ch = ch || !q.view;
        }
      }
    if (ch) {
      this.fresh();
      this.reset();
    }
    return this;
  }
  setSpeed(v) {
    if (this.pace.options.includes(v)) {
      this.speed = v;
      this.chosen = true;
    }
    return this;
  }
  play(dir = 1) {
    if (this.err) return this;
    this.dir = dir;
    if (dir > 0 && this.t >= this.T - 1e-9) this.t = 0;
    if (dir > 0 && this.t === 0) this.runs++;
    if (dir < 0 && this.t <= 0) return this;
    this.on = true;
    return this;
  }
  pause() {
    this.on = false;
    return this;
  }
  /** physical seconds per second on your watch (or demonstration seconds) */
  rate() {
    return this.speed;
  }
  /** moves the clock by real elapsed seconds; stops exactly on the end and never runs past it */
  step(dtReal) {
    if (!this.on) return this;
    this.t = clamp(this.t + dtReal * this.rate() * this.dir, 0, this.T);
    if (this.dir > 0 ? this.t >= this.T : this.t <= 0) {
      this.on = false;
      this.dir = 1;
    }
    return this;
  }
  seek(t) {
    this.t = clamp(t, 0, this.T);
    return this;
  }
  /** one frame of a 60 fps film at the current speed */
  nudge(n) {
    this.pause();
    return this.seek(this.t + (n * this.rate()) / 60);
  }
  /** moments worth stopping at: [{t, n:[en,zh]}] */
  events() {
    if (this.err) return [];
    const key = JSON.stringify(this.i);
    if (this.evKey !== key) {
      this.evKey = key;
      const list = (this.m.marks ? this.m.marks(this.i) : (MARKS[this.m.id]?.(this.i, this.m) ?? [])).filter((e) => Number.isFinite(e.t) && e.t > 1e-9 && e.t < this.T - 1e-9);
      if (this.E < this.T - 1e-6 && this.E > 0 && !list.some((e) => Math.abs(e.t - this.E) < this.T * 0.004)) list.push({ t: this.E, n: ['Reading ready', '读数完成'] });
      this.evs = list.sort((a, b) => a.t - b.t);
    }
    return this.evs;
  }
  get done() {
    return !this.err && this.t >= this.E - 1e-9 && this.T > 0;
  }
  state(t = this.t) {
    return this.m.at(t, this.i);
  }
  read() {
    return this.done ? this.result : null;
  }
  snapshot() {
    return { id: this.m.id, i: { ...this.i }, t: this.t, speed: this.chosen ? this.speed : null };
  }
  restore(s) {
    this.setInputs(s.i || {});
    this.t = clamp(+s.t || 0, 0, this.T);
    if (s.speed) this.setSpeed(s.speed);
    this.on = false;
    return this;
  }
  dispose() {
    this.on = false;
    this.m = this.i = null;
  }
}
