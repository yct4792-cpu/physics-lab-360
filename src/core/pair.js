/* One clock for one experiment, or for A and B side by side: same start, same speed, same instant. */
export class Pair {
  constructor(a, b = null) {
    this.a = a;
    this.b = b;
    if (b) this.sync();
  }
  get T() {
    return this.b ? Math.max(this.a.T, this.b.T) : this.a.T;
  }
  get t() {
    return this.b ? Math.max(this.a.t, this.b.t) : this.a.t;
  }
  get on() {
    return this.a.on || !!this.b?.on;
  }
  get err() {
    return this.a.err || this.b?.err || null;
  }
  get done() {
    return this.a.done && (!this.b || this.b.done);
  }
  get speed() {
    return this.a.speed;
  }
  get pace() {
    return this.a.pace;
  }
  /** B always follows A's speed, whatever its own default would be */
  sync() {
    if (this.b) this.b.speed = this.a.speed;
  }
  setSpeed(v) {
    this.a.setSpeed(v);
    this.sync();
    return this;
  }
  play(dir = 1) {
    if (!this.b) {
      this.a.play(dir);
      return this;
    }
    if (this.err) return this;
    this.sync();
    const end = dir > 0 && this.t >= this.T - 1e-9;
    for (const s of [this.a, this.b]) {
      if (end) s.t = 0;
      if (dir > 0 ? s.t < s.T - 1e-9 : s.t > 0) s.play(dir);
    }
    return this;
  }
  replay() {
    this.a.t = 0;
    if (this.b) this.b.t = 0;
    return this.play();
  }
  pause() {
    this.a.pause();
    this.b?.pause();
    return this;
  }
  step(dt) {
    if (this.b) {
      this.sync();
      /* going back: the shorter run waits at its end until the shared clock reaches it */
      if (this.a.dir < 0 || this.b.dir < 0) {
        if (this.on) this.seek(this.t - dt * this.speed);
        if (this.t <= 0) this.pause();
        return this;
      }
      this.b.step(dt);
    }
    this.a.step(dt);
    return this;
  }
  seek(t) {
    this.a.seek(t);
    this.b?.seek(t);
    return this;
  }
  nudge(n) {
    this.pause();
    return this.seek(this.t + (n * this.speed) / 60);
  }
  events() {
    if (!this.b) return this.a.events();
    return [...this.a.events().map((e) => ({ ...e, who: 'A' })), ...this.b.events().map((e) => ({ ...e, who: 'B' }))].sort((x, y) => x.t - y.t);
  }
}
