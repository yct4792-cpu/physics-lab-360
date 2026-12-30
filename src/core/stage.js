/* One stage, one renderer, one camera. Holds the active apparatus only. */
import * as T from 'three';
import { Kit } from './kit.js'; import { SoftRenderer } from './soft.js'; import { buildSet, envScene } from '../worlds/sets.js';
const v = new T.Vector3(), w = new T.Vector3();
export const canGL = () => { try { const c = document.createElement('canvas'), g = c.getContext('webgl2'); const ok = !!g; g?.getExtension('WEBGL_lose_context')?.loseContext(); return ok; } catch { return false; } };
class GL {
  constructor(canvas, q) { this.kind = 'webgl'; const r = this.r = new T.WebGLRenderer({ canvas, antialias: q !== 'low', powerPreference: 'high-performance' }); r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = 1; r.shadowMap.enabled = q !== 'low'; r.shadowMap.type = T.PCFSoftShadowMap; }
  size(w, h, dpr) { this.r.setPixelRatio(dpr); this.r.setSize(w, h, false); }
  env(scene, tone) { const p = new T.PMREMGenerator(this.r), s = envScene(tone), t = p.fromScene(s, .035); scene.environment = t.texture; scene.environmentIntensity = tone.ei ?? (tone.dark ? .7 : .5); p.dispose(); s.traverse(o => { o.geometry?.dispose(); o.material?.dispose(); }); return t; }
  render(s, c) { this.r.render(s, c); this.tris = this.r.info.render.triangles; this.calls = this.r.info.render.calls; }
  dispose() { this.r.dispose(); this.r.forceContextLoss?.(); }
}
export class Stage {
  constructor(host, o = {}) {
    this.host = host; this.o = { quality: 'auto', renderer: 'auto', motion: true, ...o }; this.az = 0; this.el = 0; this.zoom = 1; this.pan = [0, 0]; this.listeners = []; this.px = new Map(); this.times = []; this.make(); this.bind(); }
  make() {
    this.canvas?.remove(); this.canvas = document.createElement('canvas'); this.canvas.className = 'gl'; this.canvas.setAttribute('role', 'img'); this.canvas.setAttribute('aria-label', this.label || 'Physics Lab 360'); this.canvas.tabIndex = 0; this.host.prepend(this.canvas); const want = this.o.renderer; this.fallback = null; let q = this.o.quality; if (q === 'auto') q = (navigator.deviceMemory && navigator.deviceMemory <= 3) || (navigator.hardwareConcurrency || 4) <= 2 ? 'low' : 'mid'; this.q = q;
    if (want !== 'canvas' && this.canvas.getContext && !window.__noGL) { try { this.R = new GL(this.canvas, q); this.canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); if (this.dead) return; this.fallback = 'lost'; this.o.renderer = 'canvas'; const s = this.keep; this.unload(); this.R = null; this.make(); if (s) this.load(...s); this.o.onfallback?.('lost'); }); } catch (e) { this.fallback = 'none'; this.canvas.remove(); this.canvas = document.createElement('canvas'); this.canvas.className = 'gl'; this.canvas.tabIndex = 0; this.host.prepend(this.canvas); this.R = null; } } else if (want !== 'canvas') this.fallback = 'none';
    if (!this.R) { this.R = new SoftRenderer(this.canvas); } this.soft = this.R.kind === 'canvas'; this.cam = new T.PerspectiveCamera(34, 1, .1, 120); this.resize(true);
  }
  setMode(o) { Object.assign(this.o, o); const s = this.keep; this.unload(); this.R?.dispose(); this.R = null; this.canvas.replaceWith(this.canvas = document.createElement('canvas')); this.make(); this.bindCanvas(); if (s) this.load(...s); }
  /** put an apparatus on stage. rig: {v,set,b}; st: Station */
  load(rig, st, world) {
    this.unload(); this.keep = [rig, st, world]; this.rig = rig; this.st = st; const s = this.scene = new T.Scene(), so = { soft: this.soft, low: this.q === 'low' }; const set = { world, ...(rig.set || {}) }; this.back = new Kit(so); buildSet(this.back, set, s, { shadows: this.q !== 'low', high: this.q === 'high', view: rig.v }); s.add(this.back.g); if (this.R.env) this.envT = this.R.env(s, s.userData.tone);
    this.build(); this.home(true); this.frame(0);
  }
  build() { this.kit?.dispose(); const K = this.kit = new Kit({ soft: this.soft, low: this.q === 'low' }); K.high = this.q === 'high'; this.up = this.rig.b(K, this.st.i, this.st.m); K.finish(); this.scene.add(K.g); this.sig = this.sigOf(this.st.i); }
  sigOf(i) { return (this.rig.re || []).map(k => i[k]).join(); }
  setGhost(inputs) { this.gk?.dispose(); this.gk = null; this.gi = inputs; if (!inputs || !this.st) return; const K = this.gk = new Kit({ soft: this.soft, low: true, ghost: true }); this.gup = this.rig.b(K, inputs, this.st.m); K.finish(); this.scene.add(K.g); }
  unload() { for (const k of ['kit', 'back', 'gk']) { this[k]?.dispose(); this[k] = null; } this.envT?.dispose(); this.envT = null; this.scene?.traverse(o => o.shadow?.map?.dispose()); this.scene = null; this.keep = null; this.st = null; this.up = this.gup = null; }
  /* camera */
  home(now) { const c = this.rig?.v || {}; this.goal = { az: (c.az ?? -18) * Math.PI / 180, el: (c.el ?? 12) * Math.PI / 180, zoom: 1, c: c.c || [0, 1, 0] }; if (now || !this.o.motion) this.snap(); }
  look(az, el, zoom = 1, c) { this.goal = { az: az * Math.PI / 180, el: el * Math.PI / 180, zoom, c: c || this.rig.v.c }; if (!this.o.motion) this.snap(); }
  snap() { if (!this.goal) return; Object.assign(this, { az: this.goal.az, el: this.goal.el, zoom: this.goal.zoom, c: this.goal.c.slice() }); this.goal = null; }
  aim(dt) {
    if (this.goal) { const k = 1 - Math.exp(-dt * 6), g = this.goal; this.az += (g.az - this.az) * k; this.el += (g.el - this.el) * k; this.zoom += (g.zoom - this.zoom) * k; this.c = this.c.map((q, j) => q + (g.c[j] - q) * k); if (Math.abs(g.az - this.az) + Math.abs(g.el - this.el) + Math.abs(g.zoom - this.zoom) < .001) this.goal = null; }
    const ins = this.inset || 0, uh = (this.h - ins) / this.h, s = this.rig.v.s || [4, 3], tv = Math.tan(this.cam.fov * Math.PI / 360), pad = this.pad || [1.06], d = Math.max(s[1] / 2 / tv / uh, s[0] / 2 / (tv * this.cam.aspect)) * pad[0] / this.zoom + (s[2] || 0) / 2; const f = this.kit?.follow, c = f || this.c, ce = Math.cos(this.el); this.cam.position.set(c[0] + Math.sin(this.az) * ce * d, c[1] + Math.sin(this.el) * d, c[2] + Math.cos(this.az) * ce * d); const fl = this.scene.userData.floor; if (fl !== undefined && this.cam.position.y < fl + .15) this.cam.position.y = fl + .15; this.cam.lookAt(c[0], c[1], c[2]); const sh = (this.shift || 0) * this.h - ins / 2; if (sh) { this.cam.setViewOffset(this.w, this.h, 0, sh, this.w, this.h); } else this.cam.clearViewOffset();
  }
  /* what a screen reader says for the picture; survives a change of renderer */
  name(t) { this.label = t; this.canvas.setAttribute('aria-label', t); }
  resize(force) { const r = this.host.getBoundingClientRect(), W = Math.max(2, Math.round(r.width)), H = Math.max(2, Math.round(r.height)); if (!force && W === this.w && H === this.h) return; this.w = W; this.h = H; const cap = this.soft ? 2 : this.q === 'high' ? 2 : this.q === 'mid' ? 1.6 : 1; this.R.size(W, H, Math.min(window.devicePixelRatio || 1, cap) * (this.degr || 1)); this.cam.aspect = W / H; this.cam.updateProjectionMatrix(); }
  /* drawing */
  frame(dt) {
    if (!this.st || !this.scene) return; this.resize(); const t0 = performance.now(), st = this.st; if (this.sigOf(st.i) !== this.sig) this.build(); this.clock = (this.clock || 0) + dt; const x = { t: st.t, T: st.T, k: st.T ? Math.min(1, st.t / (st.E || st.T)) : 0, done: st.done, on: st.on, dt, clock: this.o.motion ? this.clock : 0, live: st.done ? st.t + (this.o.motion ? (this.after = (this.after || 0) + dt) : 0) : ((this.after = 0), st.t), r: st.result };
    if (!st.err) this.up?.(st.state(), st.i, x); if (this.gk && this.gup && this.ghostState) { const g = this.ghostState(st); if (g) this.gup(g.s, g.i, { ...x, ...g.x }); this.gk.g.visible = !!g; } this.aim(dt); this.R.render(this.scene, this.cam); const ms = performance.now() - t0; this.times.push(ms); if (this.times.length > 90) this.times.shift(); this.ms = this.times.reduce((a, b) => a + b, 0) / this.times.length;
  }
  /** lower the resolution first, then shadows, when frames take too long */
  tune(fps) { if (this.o.quality !== 'auto') return; if (fps < 24 && (this.degr || 1) > .6) { this.degr = (this.degr || 1) * .8; this.resize(true); } else if (fps < 20 && !this.soft && this.R.r.shadowMap.enabled && this.scene) { this.R.r.shadowMap.enabled = false; this.scene.traverse(o => { if (o.material) o.material.needsUpdate = true; if (o.isDirectionalLight) o.castShadow = false; }); } }
  project(p) { v.set(...p).project(this.cam); return [(v.x * .5 + .5) * this.w, (.5 - v.y * .5) * this.h]; }
  /* touch, mouse and pen */
  bind() { this.bindCanvas(); }
  bindCanvas() {
    const c = this.canvas; c.style.touchAction = 'none'; const pos = e => { const r = c.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    c.addEventListener('pointerdown', e => { if (!this.st) return; try { c.setPointerCapture(e.pointerId); } catch { } const p = pos(e); this.px.set(e.pointerId, p); if (this.px.size === 1) { const h = this.hit(p); if (h) { this.drag = { ...h, v: this.st.i[h.g.key], p }; this.o.ongrab?.(h.g.key, true); c.style.cursor = 'grabbing'; } else this.orb = p; } else { this.drag = null; this.orb = null; const a = [...this.px.values()]; this.pinch = { d: Math.hypot(a[0][0] - a[1][0], a[0][1] - a[1][1]), z: this.zoom }; } });
    c.addEventListener('pointermove', e => { const p = pos(e); if (!this.px.has(e.pointerId)) { if (this.st && e.pointerType === 'mouse') c.style.cursor = this.hit(p) ? 'grab' : ''; return; } const was = this.px.get(e.pointerId); this.px.set(e.pointerId, p); if (this.pinch && this.px.size > 1) { const a = [...this.px.values()]; this.goal = null; this.zoom = Math.min(4, Math.max(.45, this.pinch.z * Math.hypot(a[0][0] - a[1][0], a[0][1] - a[1][1]) / this.pinch.d)); return; }
      if (this.drag) { const s = this.dirOf(this.drag.g), L = s[0] * s[0] + s[1] * s[1]; if (L > .01) { this.drag.v += ((p[0] - was[0]) * s[0] + (p[1] - was[1]) * s[1]) / L; this.o.oninput?.(this.drag.g.key, this.drag.v); } return; } if (this.orb) { this.goal = null; this.az -= (p[0] - was[0]) * .008; this.el = Math.min(1.45, Math.max(this.rig.v.lo ?? -.15, this.el + (p[1] - was[1]) * .006)); } });
    const up = e => { this.px.delete(e.pointerId); if (this.px.size < 2) this.pinch = null; if (this.drag) this.o.ongrab?.(this.drag.g.key, false); this.drag = null; this.orb = null; c.style.cursor = ''; }; c.addEventListener('pointerup', up); c.addEventListener('pointercancel', up); c.addEventListener('wheel', e => { e.preventDefault(); this.goal = null; this.zoom = Math.min(4, Math.max(.45, this.zoom * Math.exp(-e.deltaY * .0012))); }, { passive: false });
  }
  gpos(g) { return g.obj.localToWorld(w.set(...g.at)).toArray(); }
  hit(p) { let best = null, bd = 40; for (const g of this.kit?.grabs || []) { if (!g.obj.visible) continue; const q = this.project(this.gpos(g)), d = Math.hypot(q[0] - p[0], q[1] - p[1]); if (d < bd) { bd = d; best = { g }; } } return best; }
  dirOf(g) { const a = this.gpos(g), d = g.d(this.st.i), e = 1e-2, p = this.project(a), q = this.project([a[0] + d[0] * e, a[1] + d[1] * e, a[2] + d[2] * e]); return [(q[0] - p[0]) / e, (q[1] - p[1]) / e]; }
  dispose() { this.dead = true; this.unload(); this.R?.dispose(); this.canvas.remove(); }
}
