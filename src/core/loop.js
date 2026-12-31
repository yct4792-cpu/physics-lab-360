/* The only animation loop. Each frame: input that arrived, then the experiment clock, then the picture, then the numbers on screen.
   dt.sim is the true elapsed time, so a slow device shows fewer pictures of the same run and never a slower run.
   A gap longer than PAUSE_GAP (tab in the background, phone locked, a debugger stop) is not caught up: the clock waits. */
export const PAUSE_GAP = 0.5;
export class Loop {
  constructor(onframe) {
    this.onframe = onframe;
    this.last = 0;
    this.n = 0;
    this.gaps = 0;
    this.iv = new Float32Array(600); /* frame intervals in ms */
    this.work = new Float32Array(600); /* main thread time in ms */
    this.cap = 0; /* 0 = every refresh, 30 = battery saver */
    this.tick = this.tick.bind(this);
  }
  start() {
    if (!this.id) this.id = requestAnimationFrame(this.tick);
  }
  /** split a raw gap into simulation time and picture time */
  static split(gap) {
    if (!(gap > 0)) return { sim: 0, view: 1 / 60, gap: false };
    if (gap > PAUSE_GAP) return { sim: 0, view: 1 / 60, gap: true };
    return { sim: gap, view: Math.min(gap, 0.1), gap: false };
  }
  tick(now) {
    this.id = requestAnimationFrame(this.tick);
    if (document.hidden || window.__hold) {
      this.last = 0;
      return;
    }
    const gap = this.last ? (now - this.last) / 1000 : 0;
    if (this.cap && gap && gap < 1 / this.cap - 0.004) return;
    this.last = now;
    const dt = Loop.split(gap),
      t0 = performance.now();
    if (dt.gap) this.gaps++;
    this.onframe(dt);
    if (gap && !dt.gap) {
      const k = this.n++ % this.iv.length;
      this.iv[k] = gap * 1000;
      this.work[k] = performance.now() - t0;
    }
  }
  /** forget old samples, for example after a new scene has loaded */
  clear() {
    this.n = 0;
  }
  stats(last = 600) {
    const n = Math.min(this.n, this.iv.length, last),
      from = this.n - n,
      pick = (a) => Array.from({ length: n }, (_, j) => a[(from + j) % a.length]).sort((x, y) => x - y),
      q = (a, p) => (a.length ? a[Math.min(a.length - 1, Math.floor(a.length * p))] : 0);
    const a = pick(this.iv),
      b = pick(this.work);
    return { n, median: q(a, 0.5), p95: q(a, 0.95), worst: a.at(-1) || 0, work: q(b, 0.5), work95: q(b, 0.95), fps: a.length ? 1000 / (a.reduce((x, y) => x + y, 0) / a.length) : 0 };
  }
}
