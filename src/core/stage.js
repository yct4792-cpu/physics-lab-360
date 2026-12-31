/* The drawing surface: one canvas, one renderer, the views on it, and the hands that touch it. */
import { SoftRenderer } from './soft.js';
import { GL } from './gl.js';
import { View } from './view.js';
import { Controls } from './controls.js';
import { LEVELS, LADDER, Governor } from './governor.js';
export const canGL = () => {
  try {
    const c = document.createElement('canvas'),
      g = c.getContext('webgl2'),
      ok = !!g;
    g?.getExtension('WEBGL_lose_context')?.loseContext();
    return ok;
  } catch {
    return false;
  }
};
/* anything the person does may change the picture */
const WAKE = 0.6; /* seconds of drawing after the last sign of change */
const WAKES = ['pointerdown', 'pointermove', 'pointerup', 'wheel', 'keydown', 'input', 'change', 'click', 'resize', 'hashchange', 'visibilitychange'];
export class Stage {
  /** o: {preset, motion, oninput, ongrab, onfallback, onlevel} */
  constructor(host, o = {}) {
    this.host = host;
    this.o = { preset: 'auto', motion: true, ...o };
    this.inset = { top: 0, bottom: 0, left: 0, right: 0 };
    this.insetKey = '';
    this.xray = false;
    this.focus = false;
    this.views = [];
    this.keep = [];
    this.n = 0;
    this.awake = WAKE;
    this.drawn = 0;
    this.wake = () => (this.awake = WAKE);
    for (const e of WAKES) window.addEventListener(e, this.wake, { capture: true, passive: true });
    this.make();
    this.controls = new Controls(this);
  }
  get motion() {
    return this.o.motion;
  }
  /* the lab talks to the first view */
  get v0() {
    return this.views[0];
  }
  get scene() {
    return this.v0?.scene;
  }
  get cam() {
    return this.v0?.cam;
  }
  get kit() {
    return this.v0?.kit;
  }
  get gk() {
    return this.v0?.gk;
  }
  get st() {
    return this.v0?.st;
  }
  get rig() {
    return this.v0?.rig;
  }
  /** what is really running now, as opposed to what was chosen in Settings */
  get active() {
    return this.soft ? '2d' : this.o.preset === 'auto' ? 'auto' : this.o.preset;
  }
  kitOptions() {
    const l = this.lv || {};
    return { soft: this.soft, low: this.soft || this.o.preset === 'battery', fine: l.fine, tex: l.tex };
  }
  newCanvas() {
    const c = document.createElement('canvas');
    c.className = 'gl';
    c.setAttribute('role', 'img');
    c.setAttribute('aria-label', this.label || 'Physics Lab 360');
    c.tabIndex = 0;
    if (this.canvas) this.canvas.replaceWith(c);
    else this.host.prepend(c);
    this.canvas = c;
    this.controls?.bind(c);
    return c;
  }
  make() {
    this.awake = WAKE;
    const p = this.o.preset;
    this.fallback = null;
    this.gov = null;
    this.newCanvas();
    if (p !== '2d') {
      this.lv = { ...(LEVELS[p] || LEVELS.balanced) };
      if (p === 'auto') {
        this.gov = new Governor((l) => this.live(l), this.lastLevel);
        Object.assign(this.lv, LADDER[this.gov.level], { shadow: this.gov.level < 5 ? 1024 : 0 });
      }
      try {
        if (window.__noGL) throw new Error('switched off');
        this.R = new GL(this.canvas, this.lv);
        this.canvas.addEventListener('webglcontextlost', (e) => {
          e.preventDefault();
          if (this.dead || this.R?.kind !== 'webgl') return;
          this.fail('lost');
        });
      } catch (e) {
        this.why = e.message;
        this.fallback = 'none';
        this.newCanvas();
      }
    }
    if (!this.R) {
      this.R = new SoftRenderer(this.canvas);
      this.lv = { dpr: 2, shadow: 0, ao: false, contact: false, fine: 0.5, tex: 256 };
    }
    this.soft = this.R.kind === 'canvas';
    this.resize(true);
  }
  /** graphics stopped: carry on with the 2D drawing, keep the experiment where it is */
  fail(why) {
    const k = this.keep.slice(),
      ghost = this.ghostKeep;
    this.unload();
    this.R = null;
    const p = this.o.preset;
    this.o.preset = '2d';
    this.make();
    this.o.preset = p;
    this.fallback = why;
    if (k.length) this.show(k);
    if (ghost) this.setGhost(...ghost);
    this.o.onfallback?.(why);
  }
  /** rebuild for a new preset; inputs and clocks are untouched */
  setPreset(p) {
    this.o.preset = p;
    const k = this.keep.slice(),
      ghost = this.ghostKeep,
      cam = this.views.map((v) => ({ ...v.want }));
    this.unload();
    this.R?.dispose();
    this.R = null;
    this.make();
    if (k.length) {
      this.show(k);
      this.views.forEach((v, j) => cam[j] && v.to(cam[j], true));
    }
    if (ghost) this.setGhost(...ghost);
  }
  /** governor steps: sharpness, soft shading and contact shadows change while the scene stays */
  live(l) {
    this.lastLevel = this.gov?.level;
    Object.assign(this.lv, l);
    this.R.tune?.({ ao: l.ao });
    for (const v of this.views) v.setContact(l.contact);
    this.resize(true);
    this.o.onlevel?.(l);
  }
  /** items: [[rig, station, world], ...]; two items stand beside or above each other */
  show(items) {
    this.awake = WAKE;
    this.unload();
    this.keep = items;
    this.resize(true);
    this.views = items.map(() => new View(this));
    this.layout();
    this.views.forEach((v, j) => v.load(...items[j]));
    this.layout();
    this.gov?.settle(1200);
    this.frame(0, true);
  }
  load(rig, st, world) {
    this.show([[rig, st, world]]);
  }
  /** rectangles of the views: side by side for tall apparatus, stacked for long ones */
  layout() {
    this.awake = WAKE;
    const n = this.views.length;
    if (!n) return;
    if (n === 1) {
      this.views[0].box = null;
      this.views[0].resize(this.w, this.h);
      return;
    }
    const b = this.views[0].bounds,
      long = b ? (b.max.x - b.min.x) / Math.max(0.3, b.max.y - b.min.y) : 1,
      stack = this.h / this.w > 0.62 * (1.5 / Math.max(0.35, Math.min(2.4, long)));
    this.stacked = stack;
    this.views.forEach((v, j) => {
      v.box = stack ? [0, Math.round((j * this.h) / 2) + j, this.w, Math.floor(this.h / 2) - 1] : [Math.round((j * this.w) / 2) + j, 0, Math.floor(this.w / 2) - 1, this.h];
      v.resize(v.box[2], v.box[3]);
    });
  }
  setInset(o) {
    Object.assign(this.inset, o);
    const k = Object.values(this.inset).join();
    if (k === this.insetKey) return;
    this.insetKey = k;
    for (const v of this.views) v.fk = null;
  }
  insets(v) {
    const i = this.inset;
    if (!v.box) return i;
    const j = this.views.indexOf(v);
    return this.stacked ? { top: j ? 24 : i.top, bottom: j ? i.bottom : 4, left: i.left, right: i.right } : { top: i.top + 20, bottom: i.bottom, left: 4, right: 4 };
  }
  setGhost(inputs, state) {
    this.awake = WAKE;
    this.ghostKeep = inputs ? [inputs, state] : null;
    const v = this.v0;
    if (!v) return;
    v.setGhost(inputs);
    v.ghostState = state || null;
  }
  setXray(on) {
    this.awake = WAKE;
    this.xray = on;
    for (const v of this.views) v.setXray(on);
  }
  /** clean backdrop instead of the furnished room */
  setFocus(on) {
    this.awake = WAKE;
    if (on === this.focus) return;
    this.focus = on;
    if (this.keep.length) {
      const k = this.keep.slice(),
        g = this.ghostKeep,
        cam = this.views.map((v) => ({ ...v.want }));
      this.show(k);
      this.views.forEach((v, j) => v.to(cam[j], true));
      if (g) this.setGhost(...g);
    }
  }
  look(name) {
    this.awake = WAKE;
    for (const v of this.views) v.look(name);
  }
  home() {
    this.awake = WAKE;
    for (const v of this.views) v.home();
  }
  unload() {
    for (const v of this.views) v.unload();
    this.views = [];
    this.keep = [];
    this.ghostKeep = null;
    this.controls?.drop();
  }
  /** what a screen reader says for the picture; survives a change of renderer */
  name(t) {
    this.label = t;
    this.canvas.setAttribute('aria-label', t);
  }
  resize(force) {
    const r = this.host.getBoundingClientRect(),
      W = Math.max(2, Math.round(r.width)),
      H = Math.max(2, Math.round(r.height));
    if (!force && W === this.w && H === this.h) return;
    this.w = W;
    this.h = H;
    this.dpr = Math.min(window.devicePixelRatio || 1, this.lv.dpr);
    this.R.size(W, H, this.dpr);
    this.layout();
  }
  /** one picture. When nothing on it can have changed the old picture stays, so a paused experiment uses almost no power */
  frame(dt, must) {
    if (!this.views.length) return;
    this.resize();
    const halo = this.controls?.frame(dt);
    let k = '';
    for (const v of this.views) {
      v.update(dt);
      k += v.look3();
    }
    if (k !== this.shown || halo || this.controls?.busy) this.awake = Math.max(this.awake, 0.45);
    this.shown = k;
    if (this.awake > 0) this.awake -= Math.max(dt, 1 / 60);
    else if (!must && !this.views.some((v) => v.moving || v.ambient)) return;
    this.drawn++;
    const t0 = performance.now(),
      R = this.R;
    this.n++;
    R.begin?.();
    if (R.r) {
      const mov = this.views.some((v) => v.moving) || this.controls?.busy;
      R.r.shadowMap.autoUpdate = false;
      R.r.shadowMap.needsUpdate = mov || this.n % 5 === 0;
    }
    for (const v of this.views) {
      if (v.contact && (v.moving || this.controls?.busy ? this.n % 2 === 0 || v.fresh > 0 : this.n % 20 === 0)) v.contact.update(v.scene);
      R.render(v.scene, v.cam, v.box);
    }
    R.end?.();
    const ms = performance.now() - t0;
    this.ms = this.ms ? this.ms + (ms - this.ms) * 0.08 : ms;
  }
  /** a clean picture of the experiment at up to twice the screen size */
  async photo(k = 2) {
    if (this.soft) {
      this.frame(0, true);
      return new Promise((r) => this.canvas.toBlob(r, 'image/png'));
    }
    const d = this.dpr;
    this.R.size(this.w, this.h, Math.min(4, Math.max(d, k)));
    this.frame(0, true);
    const p = new Promise((r) => this.canvas.toBlob(r, 'image/png'));
    this.R.size(this.w, this.h, d);
    const b = await p;
    this.frame(0, true);
    return b;
  }
  project(p) {
    return this.v0.project(p);
  }
  dispose() {
    this.dead = true;
    for (const e of WAKES) window.removeEventListener(e, this.wake, { capture: true });
    this.unload();
    this.R?.dispose();
    this.canvas.remove();
  }
}
