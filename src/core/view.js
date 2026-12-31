/* One apparatus in its room with its own camera. The stage shows one view, or two for A beside B. */
import * as T from 'three';
import { Kit, XRAY } from './kit.js';
import './gear.js';
import { buildSet } from '../worlds/sets.js';
import { Contact } from './gl.js';
const v = new T.Vector3(),
  w = new T.Vector3(),
  box = new T.Box3(),
  RAD = Math.PI / 180,
  ease = (dt, k) => 1 - Math.exp(-dt * k);
export class View {
  constructor(stage) {
    this.stage = stage;
    this.cam = new T.PerspectiveCamera(30, 1, 0.1, 80);
    this.cam.layers.enable(0);
    this.now = { az: 0, el: 0.2, zoom: 1, px: 0, py: 0 };
    this.want = { ...this.now };
    this.pts = [];
    this.clock = 0;
    this.box = null;
  }
  /** rig: {v, set, b}; st: Station */
  load(rig, st, world) {
    const S = this.stage;
    this.unload();
    this.rig = rig;
    this.st = st;
    this.world = world;
    const s = (this.scene = new T.Scene());
    this.back = new Kit(S.kitOptions());
    this.kit = null;
    this.build(true);
    this.measure();
    buildSet(this.back, { world, ...(rig.set || {}) }, s, { shadow: S.lv?.shadow || 0, soft: S.soft, bounds: this.bounds, focus: S.focus });
    this.back.finish();
    s.add(this.back.g);
    this.back.g.visible = true;
    if (S.R.env) {
      s.environment = S.R.env(world, s.userData.tone);
      s.environmentIntensity = s.userData.tone.env;
    }
    if (S.lv?.contact && !S.soft && s.userData.bench !== false) this.addContact();
    this.setXray(S.xray);
    this.home(true);
    this.fresh = 3;
  }
  addContact() {
    const b = this.bounds,
      sx = b.max.x - b.min.x + 1.4,
      sz = b.max.z - b.min.z + 1.4;
    this.contact = new Contact(this.stage.R.r, sx, sz, (b.max.x + b.min.x) / 2, (b.max.z + b.min.z) / 2, this.stage.lv.shadow > 1024 ? 512 : 256);
    this.scene.add(this.contact.plane);
  }
  setContact(on) {
    if (on && !this.contact && this.scene && !this.stage.soft && this.scene.userData.bench !== false) this.addContact();
    if (!on && this.contact) {
      this.contact.dispose();
      this.contact = null;
    }
  }
  build(first) {
    this.kit?.dispose();
    const K = (this.kit = new Kit(this.stage.kitOptions()));
    this.up = this.rig.b(K, this.st.i, this.st.m);
    K.finish();
    this.scene.add(K.g);
    this.sig = this.sigOf(this.st.i);
    this.fresh = 3;
    if (!first) this.fitT = 0.0001;
  }
  sigOf(i) {
    return (this.rig.re || []).map((k) => i[k]).join();
  }
  setGhost(inputs) {
    this.gk?.dispose();
    this.gk = null;
    if (!inputs || !this.st) return;
    const K = (this.gk = new Kit({ ...this.stage.kitOptions(), low: true, ghost: true }));
    this.gup = this.rig.b(K, inputs, this.st.m);
    K.finish();
    this.scene.add(K.g);
  }
  setXray(on) {
    on ? this.cam.layers.enable(XRAY) : this.cam.layers.disable(XRAY);
    if (this.scene) this.scene.userData.dim = on;
  }
  /* ---------- camera ---------- */
  /** the space the apparatus really uses, over the whole run, from its solid parts. Arrows, labels and beams do not count */
  measure() {
    const pts = [],
      b = new T.Box3(),
      st = this.st,
      seen = new Set();
    const add = (moving) => {
      this.kit.g.updateMatrixWorld(true);
      const walk = (o) => {
        if (!o.visible || o.userData.nofit) return;
        if (o.isMesh && !o.isInstancedMesh && !(o.material.transparent && o.material.opacity < 0.05)) {
          const g = o.geometry;
          if (!g.boundingBox) g.computeBoundingBox();
          const key = moving ? null : o.id;
          if (!(moving && seen.has(o.matrixWorld.elements.join()))) {
            seen.add(o.matrixWorld.elements.join());
            const { min: m, max: x } = g.boundingBox;
            for (let k = 0; k < 8; k++) {
              v.set(k & 1 ? x.x : m.x, k & 2 ? x.y : m.y, k & 4 ? x.z : m.z).applyMatrix4(o.matrixWorld);
              if (Number.isFinite(v.x + v.y + v.z)) {
                pts.push([v.x, v.y, v.z]);
                b.expandByPoint(v);
              }
            }
          }
          void key;
        }
        for (const c of o.children) walk(c);
      };
      walk(this.kit.g);
    };
    if (!st.err) {
      const x0 = { dt: 0, clock: 0, on: true, r: st.result, T: st.T };
      for (const k of [0, 0.25, 0.5, 0.75, 1]) {
        const t = st.T * k;
        this.up?.(st.state(t), st.i, { ...x0, t, k: st.E ? Math.min(1, t / st.E) : 0, done: t >= st.E - 1e-9, live: t });
        add(k > 0);
      }
    } else add(false);
    const f = this.rig.v?.fit;
    if (f) {
      /* long tracks: keep to the stated window */
      const m = new T.Box3(new T.Vector3(f[0], f[2], f[4] ?? -9), new T.Vector3(f[1], f[3], f[5] ?? 9));
      this.pts = pts.map((p) => [Math.max(m.min.x, Math.min(m.max.x, p[0])), Math.max(m.min.y, Math.min(m.max.y, p[1])), Math.max(m.min.z, Math.min(m.max.z, p[2]))]);
    } else this.pts = pts;
    this.bounds = b.isEmpty() ? new T.Box3(new T.Vector3(-1, 0, -1), new T.Vector3(1, 2, 1)) : b;
    /* fewer points for later fits: keep the outermost ones in 26 directions */
    const keep = new Set();
    for (let i = -2; i <= 2; i++)
      for (let j = -2; j <= 2; j++)
        for (let k = -2; k <= 2; k++) {
          if (!i && !j && !k) continue;
          let best = -1e9,
            at = -1;
          this.pts.forEach((p, n) => {
            const d = p[0] * i + p[1] * j + p[2] * k;
            if (d > best) {
              best = d;
              at = n;
            }
          });
          if (at >= 0) keep.add(at);
        }
    this.hull = [...keep].map((n) => this.pts[n]);
  }
  /** distance and centre that put every point of the hull inside the free part of the picture, looking from az, el */
  fit(az, el, pts = this.hull) {
    const p = this.free(),
      ty = Math.tan((this.cam.fov * RAD) / 2),
      hx = (ty * this.w) / this.h * (p.w / this.w) * 0.94,
      hy = ty * (p.h / this.h) * 0.94;
    const ca = Math.cos(az),
      sa = Math.sin(az),
      ce = Math.cos(el),
      se = Math.sin(el),
      R = [ca, 0, -sa],
      F = [sa * ce, se, ca * ce],
      U = [-sa * se, ce, -ca * se],
      d3 = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
    let q = pts.map((a) => [d3(a, R), d3(a, U), d3(a, F)]),
      cx = 0,
      cy = 0,
      D = 1;
    if (!q.length) return { D: 6, c: [0, 1, 0] };
    for (let n = 0; n < 8; n++) {
      D = 0.5;
      for (const a of q) D = Math.max(D, Math.abs(a[0] - cx) / hx + a[2], Math.abs(a[1] - cy) / hy + a[2]);
      /* recentre in the picture */
      let x0 = 1e9,
        x1 = -1e9,
        y0 = 1e9,
        y1 = -1e9;
      for (const a of q) {
        const z = D - a[2];
        x0 = Math.min(x0, (a[0] - cx) / z);
        x1 = Math.max(x1, (a[0] - cx) / z);
        y0 = Math.min(y0, (a[1] - cy) / z);
        y1 = Math.max(y1, (a[1] - cy) / z);
      }
      cx += ((x0 + x1) / 2) * D * 0.9;
      cy += ((y0 + y1) / 2) * D * 0.9;
    }
    return { D, c: [R[0] * cx + U[0] * cy, R[1] * cx + U[1] * cy, R[2] * cx + U[2] * cy] };
  }
  /** part of the picture not covered by buttons and readings, in CSS pixels */
  free() {
    const i = this.stage.insets(this);
    return { w: Math.max(60, this.w - i.left - i.right), h: Math.max(60, this.h - i.top - i.bottom), dx: (i.left - i.right) / 2, dy: (i.top - i.bottom) / 2 };
  }
  /** the best angle for this window: a tall phone picture turns long apparatus away from the viewer so that it fills the frame */
  angle() {
    const c = this.rig.v || {},
      az = (c.az ?? -18) * RAD,
      el = (c.el ?? 12) * RAD;
    if (c.fix) return [az, el];
    const sgn = az <= 0 ? -1 : 1,
      base = this.fit(az, el).D;
    let best = [az, el],
      top = 1;
    for (const a of [30, 40, 48])
      for (const e of [0, 6, 12]) {
        const x = sgn * a * RAD,
          y = el + e * RAD;
        if (Math.abs(x) <= Math.abs(az) + 0.02 && !e) continue;
        const gain = base / this.fit(x, y).D,
          cost = 1 + Math.abs(Math.abs(x) - Math.abs(az)) * 0.14 + e * 0.004;
        if (gain / cost > top * 1.04) {
          top = gain / cost;
          best = [x, y];
        }
      }
    return best;
  }
  home(now) {
    if (!this.w || !this.rig) return;
    const [az, el] = this.angle();
    this.to({ az, el, zoom: 1, px: 0, py: 0 }, now);
    this.preset = 'home';
  }
  to(o, now) {
    Object.assign(this.want, o);
    /* turn the short way round */
    while (this.want.az - this.now.az > Math.PI) this.now.az += Math.PI * 2;
    while (this.want.az - this.now.az < -Math.PI) this.now.az -= Math.PI * 2;
    if (now || !this.stage.motion) Object.assign(this.now, this.want);
    this.slow = !now;
    this.fc = null;
  }
  look(name) {
    const L = { front: [0, 5], side: [86, 6], top: [0, 84], iso: [-35, 32] }[name];
    if (name === 'home' || !name) return this.home();
    if (name === 'close') {
      const m = this.rig.macro || [...this.bounds.getCenter(w).toArray(), 1.4],
        [az, el] = this.angle(),
        f = this.fit(az, el),
        t = Math.tan((this.cam.fov * RAD) / 2),
        D = m[3] / 2 / Math.min(t, (t * this.w) / this.h);
      const R = [Math.cos(az), 0, -Math.sin(az)],
        U = [-Math.sin(az) * Math.sin(el), Math.cos(el), -Math.cos(az) * Math.sin(el)],
        d = m.slice(0, 3).map((q, k) => q - f.c[k]),
        z = f.D / D;
      this.to({ az, el, zoom: Math.min(5, z), px: d[0] * R[0] + d[2] * R[2], py: d[0] * U[0] + d[1] * U[1] + d[2] * U[2] });
    } else this.to({ az: L[0] * RAD, el: L[1] * RAD, zoom: 1, px: 0, py: 0 });
    this.preset = name;
  }
  aim(dt) {
    const n = this.now,
      g = this.want,
      k = ease(dt, this.slow ? 5.5 : 16);
    for (const q of ['az', 'el', 'zoom', 'px', 'py']) n[q] += (g[q] - n[q]) * k;
    /* the fit follows the angle, so the apparatus fills the frame from every side */
    const key = [n.az.toFixed(2), n.el.toFixed(2), this.w, this.h, this.stage.insetKey].join();
    if (!this.fc || this.fk !== key) {
      const f = this.fit(n.az, n.el);
      if (this.fc) {
        const s = ease(dt, 9);
        this.fc.D += (f.D - this.fc.D) * s;
        f.c.forEach((q, j) => (this.fc.c[j] += (q - this.fc.c[j]) * s));
        if (Math.abs(f.D - this.fc.D) < 0.002) this.fk = key;
      } else {
        this.fc = { D: f.D, c: f.c.slice() };
        this.fk = key;
      }
    }
    const { D, c } = this.fc,
      ce = Math.cos(n.el),
      se = Math.sin(n.el),
      ca = Math.cos(n.az),
      sa = Math.sin(n.az),
      f = this.kit?.follow;
    if (f) this.fol = this.fol ? this.fol.map((q, j) => q + (f[j] - q) * ease(dt, 7)) : f.slice();
    else this.fol = this.fol ? this.fol.map((q) => q * (1 - ease(dt, 7))) : null;
    const t = [c[0] + ca * n.px - sa * se * n.py, c[1] + ce * n.py, c[2] - sa * n.px - ca * se * n.py].map((q, j) => q + (f && this.fol ? this.fol[j] - c[j] * (j < 2 ? 1 : 0) : 0) * (j === 1 ? 0 : 1));
    let d = D / n.zoom;
    const dir = [sa * ce, se, ca * ce];
    /* never inside the apparatus: stop at its outside plus a hand's width */
    const b = this.bounds;
    if (b) {
      let out = 0;
      box.copy(b).expandByScalar(0.22);
      const inside = (q) => box.containsPoint(v.set(t[0] + dir[0] * q, t[1] + dir[1] * q, t[2] + dir[2] * q));
      if (inside(d)) {
        out = d;
        while (inside(out) && out < 40) out += 0.12;
        d = out;
      }
    }
    const p = this.cam.position.set(t[0] + dir[0] * d, t[1] + dir[1] * d, t[2] + dir[2] * d),
      lim = this.scene.userData.room;
    if (p.y < 0.1) p.y = 0.1;
    if (lim) p.z = Math.max(p.z, lim.back + 0.4);
    this.cam.lookAt(t[0], t[1], t[2]);
    const fr = this.free();
    if (fr.dx || fr.dy) this.cam.setViewOffset(this.w, this.h, -fr.dx, -fr.dy, this.w, this.h);
    else this.cam.clearViewOffset();
  }
  resize(w0, h0) {
    if (w0 === this.w && h0 === this.h) return;
    const first = !this.w,
      turned = !first && w0 / h0 > 1 !== this.w / this.h > 1;
    this.w = w0;
    this.h = h0;
    this.cam.aspect = w0 / h0;
    this.cam.updateProjectionMatrix();
    this.fk = null;
    if (this.rig && (first || turned || (this.preset === 'home' && this.want.zoom === 1))) this.home(first);
  }
  /* ---------- a frame ---------- */
  update(dt, live) {
    const st = this.st;
    if (!st || !this.scene) return;
    if (this.sigOf(st.i) !== this.sig) {
      this.build();
      this.remeasure = 0.25;
    }
    if (this.remeasure && (this.remeasure -= dt) <= 0) {
      this.remeasure = 0;
      if (!st.on) this.measure();
      this.fk = null;
    }
    const motion = this.stage.motion;
    this.clock += dt;
    this.after = st.done ? (this.after || 0) + dt : 0;
    const x = {
      t: st.t,
      T: st.T,
      k: st.T ? Math.min(1, st.t / (st.E || st.T)) : 0,
      done: st.done,
      on: st.on,
      dt,
      clock: 0,
      live: st.t,
      r: st.result,
    };
    if (motion) {
      /* some apparatus keeps moving gently while the run waits: reading either value says so */
      const me = this;
      Object.defineProperty(x, 'clock', { get: () => ((me.ambient = true), me.clock) });
      Object.defineProperty(x, 'live', { get: () => (st.done && (me.ambient = true), st.done ? st.t + me.after : st.t) });
    }
    this.ambient = false;
    if (!st.err) this.up?.(st.state(), st.i, x);
    if (this.gk && this.gup && this.ghostState) {
      const g = this.ghostState(st);
      if (g) this.gup(g.s, g.i, { ...x, ...g.x });
      this.gk.g.visible = !!g;
    }
    this.dim(dt);
    this.aim(dt);
    this.cam.updateMatrixWorld();
    this.labels(dt);
    this.moving = st.on || this.fresh > 0;
    if (this.fresh > 0) this.fresh--;
    void live;
  }
  /** a short text that differs whenever the picture has a reason to differ */
  look3() {
    const e = this.cam.matrixWorld.elements,
      p = this.cam.projectionMatrix.elements,
      st = this.st;
    let s = this.sig + '|' + st?.t + '|' + st?.runs + '|' + st?.done + '|' + (this.dimmed ?? 1).toFixed(3);
    for (const k of [0, 2, 4, 6, 8, 10, 12, 13, 14]) s += ',' + e[k].toFixed(5);
    for (const k of [0, 5, 8, 9]) s += ',' + p[k].toFixed(5);
    if (st) for (const k in st.i) s += ',' + st.i[k];
    return s;
  }
  /** in X-ray mode the room steps back so that arrows and values stand out */
  dim(dt) {
    const want = this.scene.userData.dim ? 0.38 : 1,
      now = (this.dimK = (this.dimK ?? 1) + (want - (this.dimK ?? 1)) * ease(dt, 6));
    if (Math.abs(now - (this.dimmed ?? 1)) < 0.004) return;
    this.dimmed = now;
    for (const m of this.scene.userData.mats || []) {
      m.userData.c0 = m.userData.c0 || m.color.clone();
      m.color.copy(m.userData.c0).multiplyScalar(now);
    }
  }
  /** labels keep one readable size on screen, stay inside the picture and move apart when they would overlap */
  labels(dt) {
    const K = this.kit,
      L = [],
      tan = Math.tan((this.cam.fov * RAD) / 2),
      mask = this.cam.layers,
      ins = this.stage.insets(this);
    for (const q of K.texts) {
      let o = q,
        on = q.layers.test(mask);
      while (on && o) {
        on = o.visible;
        o = o.parent;
      }
      if (!on || !q.userData.px) continue;
      q.getWorldPosition(v);
      const z = v.distanceTo(this.cam.position);
      w.copy(v).project(this.cam);
      if (w.z > 1 || z < 0.05) continue;
      const [cw, ch, n, h] = q.userData.px,
        f = 12.5 * Math.min(1.2, Math.max(0.92, h / 0.16)) * (this.stage.labelScale || 1),
        s = ((f * 1.24 * n) / (ch * 0.84)) * 1,
        W = cw * s,
        H = ch * s,
        per = (2 * z * tan) / this.h,
        up = q.parent.getWorldScale(new T.Vector3()).x || 1;
      q.scale.set((W * per) / up, (H * per) / up, 1);
      L.push({ q, x: (w.x * 0.5 + 0.5) * this.w, y: (0.5 - w.y * 0.5) * this.h, W: W + 3, H: H + 2, dx: 0, dy: 0 });
    }
    for (let k = 0; k < 6; k++) {
      let hit = false;
      for (let i = 0; i < L.length; i++)
        for (let j = i + 1; j < L.length; j++) {
          const a = L[i],
            b = L[j],
            ox = (a.W + b.W) / 2 - Math.abs(a.x + a.dx - b.x - b.dx),
            oy = (a.H + b.H) / 2 - Math.abs(a.y + a.dy - b.y - b.dy);
          if (ox <= 0 || oy <= 0) continue;
          hit = true;
          if (oy <= ox) {
            const s = a.y + a.dy <= b.y + b.dy ? 1 : -1;
            a.dy -= (s * oy) / 2;
            b.dy += (s * oy) / 2;
          } else {
            const s = a.x + a.dx <= b.x + b.dx ? 1 : -1;
            a.dx -= (s * ox) / 2;
            b.dx += (s * ox) / 2;
          }
        }
      for (const a of L) {
        const x = Math.min(this.w - ins.right - a.W / 2 - 3, Math.max(ins.left + a.W / 2 + 3, a.x + a.dx)),
          y = Math.min(this.h - ins.bottom - a.H / 2 - 3, Math.max(ins.top + a.H / 2 + 3, a.y + a.dy));
        /* a label whose object has left the picture stays with it */
        if (a.x > -20 && a.x < this.w + 20) a.dx = x - a.x;
        if (a.y > -20 && a.y < this.h + 20) a.dy = y - a.y;
      }
      if (!hit) break;
    }
    const k = this.fresh > 0 ? 1 : ease(dt, 10);
    for (const a of L) {
      const u = a.q.userData;
      u.ox = u.ox === undefined ? a.dx : u.ox + (a.dx - u.ox) * k;
      u.oy = u.oy === undefined ? a.dy : u.oy + (a.dy - u.oy) * k;
      a.q.center.set(0.5 - u.ox / a.W, 0.5 + u.oy / a.H);
    }
    this.lab = L;
  }
  project(p) {
    v.set(...p).project(this.cam);
    return [(v.x * 0.5 + 0.5) * this.w, (0.5 - v.y * 0.5) * this.h];
  }
  unload() {
    this.contact?.dispose();
    this.contact = null;
    for (const k of ['kit', 'back', 'gk']) {
      this[k]?.dispose();
      this[k] = null;
    }
    this.scene?.traverse((o) => o.shadow?.map?.dispose());
    this.scene = this.st = this.rig = null;
    this.up = this.gup = this.ghostState = null;
    this.fc = this.fol = this.fk = null;
    this.dimmed = this.dimK = undefined;
  }
}
