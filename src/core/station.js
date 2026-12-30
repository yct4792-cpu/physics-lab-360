/* One experiment run: inputs, clock and reading. Rendering and UI only look at it. */
import { clamp } from './phys.js';
export const defaults = m => Object.fromEntries(m.p.map(q => [q.k, q.v]));
export const primary = m => m.p[0];
export function sane(m, q, x) { x = +x; if (!Number.isFinite(x)) return null; x = clamp(x, q.min, q.max); if (q.opts || q.int) x = Math.round(x); return +x.toFixed(9); }
export class Station {
  constructor(model) { this.m = model; this.speed = 1; this.create(); }
  create() { this.i = defaults(this.m); this.t = 0; this.on = false; this.runs = 0; this.fresh(); return this; }
  fresh() { this.err = this.m.valid ? this.m.valid(this.i) : null; this.T = this.err ? 0 : this.m.dur(this.i); this.E = this.err ? 0 : (this.m.ev ? this.m.ev(this.i) : this.T); this.result = this.err ? NaN : this.m.read(this.i); }
  reset() { this.t = 0; this.on = false; return this; }
  setInputs(o) { let ch = false; for (const q of this.m.p) if (q.k in o) { const x = sane(this.m, q, o[q.k]); if (x !== null && x !== this.i[q.k]) { this.i[q.k] = x; ch = ch || !q.view; } } if (ch) { this.fresh(); this.reset(); } return this; }
  play() { if (this.err) return this; if (this.t >= this.T - 1e-9) this.t = 0; if (this.t === 0) this.runs++; this.on = true; return this; }
  pause() { this.on = false; return this; }
  rate() { const r = this.m.rate; return typeof r === 'function' ? r(this.i) : r || 1; }
  step(dtReal) { if (!this.on) return this; this.t = Math.min(this.T, this.t + dtReal * this.rate() * this.speed); if (this.t >= this.T) this.on = false; return this; }
  seek(t) { this.t = clamp(t, 0, this.T); return this; }
  get done() { return !this.err && this.t >= this.E - 1e-9 && this.T > 0; }
  state(t = this.t) { return this.m.at(t, this.i); }
  read() { return this.done ? this.result : null; }
  snapshot() { return { id: this.m.id, i: { ...this.i }, t: this.t, speed: this.speed }; }
  restore(s) { this.setInputs(s.i || {}); this.t = clamp(+s.t || 0, 0, this.T); this.speed = [.25, .5, 1].includes(s.speed) ? s.speed : 1; this.on = false; return this; }
  dispose() { this.on = false; this.m = this.i = null; }
}
