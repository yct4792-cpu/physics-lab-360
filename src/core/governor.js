/* Picture quality. The learner's choice (preset) is one thing; what is running right now (level) is another. */
export const PRESETS = {
  auto: { n: ['Automatic', '自动'], d: ['Follows what this device can do.', '随设备能力调整。'] },
  ultra: { n: ['Ultra', '极致'], d: ['Sharpest picture and soft shading. Warms up phones.', '最清晰，阴影最细腻，手机会发热。'] },
  high: { n: ['High', '高'], d: ['Soft shading and sharp shadows.', '柔和明暗和清晰阴影。'] },
  balanced: { n: ['Balanced', '均衡'], d: ['Good for most phones.', '适合大多数手机。'] },
  battery: { n: ['Battery saver', '省电'], d: ['30 pictures a second, simple light.', '每秒30帧，光影从简。'] },
  '2d': { n: ['Accessible 2D', '无障碍2D'], d: ['Drawn without WebGL. Same numbers.', '不用WebGL绘制，数值相同。'] },
};
/* build: chosen when a scene is built. live: may change while it runs, without a rebuild */
export const LEVELS = {
  ultra: { dpr: 2.5, shadow: 2048, ao: true, contact: true, fine: 1.5, tex: 512 },
  high: { dpr: 2, shadow: 2048, ao: true, contact: true, fine: 1.2, tex: 512 },
  balanced: { dpr: 1.6, shadow: 1024, ao: false, contact: true, fine: 1, tex: 256 },
  battery: { dpr: 1, shadow: 0, ao: false, contact: false, fine: 0.7, tex: 256, cap: 30 },
};
/** steps the automatic mode may take while running, best first */
export const LADDER = [
  { dpr: 2, ao: true, contact: true },
  { dpr: 1.75, ao: false, contact: true },
  { dpr: 1.5, ao: false, contact: true },
  { dpr: 1.25, ao: false, contact: true },
  { dpr: 1, ao: false, contact: false },
  { dpr: 0.8, ao: false, contact: false },
];
export function startLevel() {
  const mem = navigator.deviceMemory || 4,
    cores = navigator.hardwareConcurrency || 4;
  return mem <= 2 || cores <= 2 ? 4 : mem <= 3 ? 3 : 1;
}
/** Looks at every page that draws, not only at a running experiment.
    Two slow windows in a row step down. Stepping up needs a long good spell, and the spell doubles each time a step up did not hold. */
export class Governor {
  constructor(apply, level = startLevel()) {
    this.apply = apply;
    this.level = level;
    this.win = [];
    this.bad = 0;
    this.good = 0;
    this.need = 5; /* good windows wanted before stepping up */
    this.target = 1000 / 60;
    this.changes = 0;
    this.lastUp = -1e9;
    this.before = null;
    this.clock = 0;
  }
  /** a new scene, a turned phone or a resumed tab: old samples say nothing */
  settle(ms = 700) {
    this.win.length = 0;
    this.hold = this.clock + ms;
  }
  set(level) {
    if (level === this.level) return;
    this.level = level;
    this.changes++;
    this.apply(LADDER[level], level);
    this.settle(500);
  }
  /** ms: this frame's interval */
  sample(ms) {
    this.clock += ms;
    if (this.clock < (this.hold || 0)) return;
    this.win.push(ms);
    if (this.win.reduce((a, b) => a + b, 0) < 1500 || this.win.length < 12) return;
    const s = this.win.sort((a, b) => a - b),
      med = s[s.length >> 1],
      p90 = s[Math.floor(s.length * 0.9)];
    this.win = [];
    if (med > this.target * 1.3 || p90 > this.target * 2.4) {
      this.good = 0;
      if (++this.bad >= 2) {
        this.bad = 0;
        if (this.clock - this.lastUp < 12000) this.need = Math.min(40, this.need * 2);
        /* two steps down without any gain: the browser itself holds 30 a second (low power mode). Go back and accept it */
        if (this.before && this.before.n >= 2 && med > this.before.med * 0.92 && med < 40) {
          this.target = med;
          const back = this.before.level;
          this.before = null;
          this.set(back);
          return;
        }
        this.before = this.before ? { ...this.before, n: this.before.n + 1 } : { med, level: this.level, n: 1 };
        if (this.level < LADDER.length - 1) this.set(this.level + 1);
      }
    } else {
      this.bad = 0;
      if (med < this.target * 1.12 && p90 < this.target * 1.5) {
        if (++this.good >= this.need) {
          this.good = 0;
          this.before = null;
          if (this.level > 0) {
            this.lastUp = this.clock;
            this.set(this.level - 1);
          }
        }
      } else this.good = 0;
    }
  }
}
