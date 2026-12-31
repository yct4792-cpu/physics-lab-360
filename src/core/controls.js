/* Fingers, mouse, pen. One finger on a handle moves the equipment, one finger elsewhere turns the camera, two fingers zoom and slide it.
   The choice is made when the finger lands and holds until it lifts, so turning never changes a value and dragging never turns the view. */
import * as T from 'three';
const ray = new T.Raycaster(),
  v = new T.Vector3(),
  n2 = new T.Vector2(),
  REACH = 26; /* a fingertip, in CSS pixels */
export class Controls {
  constructor(stage) {
    this.s = stage;
    this.px = new Map();
    this.drag = null;
    this.bind(stage.canvas);
  }
  get busy() {
    return !!this.drag || this.px.size > 0;
  }
  bind(c) {
    this.c = c;
    this.px.clear();
    this.drag = this.orb = this.two = null;
    c.style.touchAction = 'none';
    const pos = (e) => {
      const r = c.getBoundingClientRect();
      return [e.clientX - r.left, e.clientY - r.top];
    };
    c.addEventListener('pointerdown', (e) => {
      if (!this.s.st || e.button > 0) return;
      try {
        c.setPointerCapture(e.pointerId);
      } catch {}
      const p = pos(e);
      this.px.set(e.pointerId, p);
      this.s.o.ontouch?.();
      if (this.px.size === 1) {
        const h = this.hit(p, e.pointerType !== 'mouse');
        if (h) this.grab(h, p);
        else this.orb = { v: this.at(p), p, s: p, t: performance.now() };
      } else if (this.px.size === 2 && !this.drag) this.start2();
    });
    c.addEventListener('pointermove', (e) => {
      const p = pos(e);
      if (!this.px.has(e.pointerId)) {
        if (this.s.st && e.pointerType === 'mouse') {
          this.hover = this.hit(p);
          c.style.cursor = this.hover ? 'grab' : '';
        }
        return;
      }
      const was = this.px.get(e.pointerId);
      this.px.set(e.pointerId, p);
      if (this.drag) {
        if (e.pointerId === this.drag.id || this.px.size === 1) this.pull(p, was);
      } else if (this.two && this.px.size >= 2) this.move2();
      else if (this.orb) {
        const g = this.orb.v;
        if (!g?.rig) return;
        g.slow = false;
        g.preset = 'free';
        g.want.az -= (p[0] - was[0]) * 0.0075;
        g.want.el = Math.min(1.5, Math.max(g.rig.v?.lo ?? 0, g.want.el + (p[1] - was[1]) * 0.006));
      }
    });
    const up = (e) => {
      if (!this.px.has(e.pointerId)) return;
      const p = this.px.get(e.pointerId);
      this.px.delete(e.pointerId);
      if (this.drag) this.drop(true);
      if (this.orb && this.px.size === 0 && performance.now() - this.orb.t < 280 && Math.hypot(p[0] - this.orb.s[0], p[1] - this.orb.s[1]) < 8) this.s.o.ontap?.(p);
      if (this.px.size < 2) this.two = null;
      this.orb = this.px.size === 1 ? { v: this.at([...this.px.values()][0]), p, s: [-99, -99], t: 0 } : null;
      c.style.cursor = '';
    };
    c.addEventListener('pointerup', up);
    c.addEventListener('pointercancel', up);
    c.addEventListener('lostpointercapture', up);
    c.addEventListener('dblclick', () => this.s.home());
    c.addEventListener(
      'wheel',
      (e) => {
        if (!this.s.st) return;
        e.preventDefault();
        this.zoom(Math.exp(-e.deltaY * 0.0012), this.at(pos(e)));
      },
      { passive: false },
    );
    /* iPhone Safari: stop the page zoom that rides on a pinch */
    for (const g of ['gesturestart', 'gesturechange']) c.addEventListener(g, (e) => e.preventDefault());
  }
  at(p) {
    return this.s.views.find((q) => !q.box || (p[0] >= q.box[0] && p[0] < q.box[0] + q.box[2] && p[1] >= q.box[1] && p[1] < q.box[1] + q.box[3])) || this.s.v0;
  }
  zoom(k, g = this.s.v0) {
    if (!g) return;
    g.slow = false;
    g.preset = 'free';
    g.want.zoom = Math.min(5, Math.max(0.55, g.want.zoom * k));
  }
  turn(az, el) {
    for (const g of this.s.views) {
      g.slow = true;
      g.preset = 'free';
      g.want.az += az;
      g.want.el = Math.min(1.5, Math.max(0, g.want.el + el));
    }
  }
  start2() {
    const a = [...this.px.values()];
    this.orb = null;
    this.two = { v: this.at(a[0]), d: Math.hypot(a[0][0] - a[1][0], a[0][1] - a[1][1]), m: [(a[0][0] + a[1][0]) / 2, (a[0][1] + a[1][1]) / 2] };
    if (this.two.v) this.two.z = this.two.v.want.zoom;
  }
  move2() {
    const a = [...this.px.values()],
      q = this.two,
      g = q.v;
    if (!g?.fc) return;
    const d = Math.hypot(a[0][0] - a[1][0], a[0][1] - a[1][1]),
      m = [(a[0][0] + a[1][0]) / 2, (a[0][1] + a[1][1]) / 2],
      per = ((2 * g.fc.D) / g.want.zoom) * (Math.tan((g.cam.fov * Math.PI) / 360) / g.h);
    g.slow = false;
    g.preset = 'free';
    g.want.zoom = Math.min(5, Math.max(0.55, q.z * (d / Math.max(20, q.d))));
    const lim = g.fc.D * 0.5;
    g.want.px = Math.min(lim, Math.max(-lim, g.want.px - (m[0] - q.m[0]) * per));
    g.want.py = Math.min(lim, Math.max(-lim, g.want.py + (m[1] - q.m[1]) * per));
    q.m = m;
  }
  /* ---------- equipment ---------- */
  /** the movable part under a finger: first what is really there, then the nearest handle within reach */
  hit(p, touch) {
    const g = this.at(p);
    if (!g?.kit?.grabs.length || (this.s.views.length > 1 && g !== this.s.v0)) return null;
    const b = g.box || [0, 0],
      x = p[0] - b[0],
      y = p[1] - b[1],
      list = g.kit.grabs.filter((q) => {
        let o = q.obj;
        while (o) {
          if (!o.visible) return false;
          o = o.parent;
        }
        return true;
      });
    let best = null,
      bd = touch ? REACH + 12 : REACH;
    for (const q of list) {
      const a = g.project(this.point(q)),
        d = Math.hypot(a[0] - x, a[1] - y);
      if (d < bd) {
        bd = d;
        best = q;
      }
    }
    if (best) return { g: best, view: g };
    ray.layers.set(0);
    const ring = touch ? [[0, 0], [12, 0], [-12, 0], [0, 12], [0, -12]] : [[0, 0]];
    for (const [dx, dy] of ring) {
      ray.setFromCamera(n2.set(((x + dx) / g.w) * 2 - 1, 1 - ((y + dy) / g.h) * 2), g.cam);
      for (const q of list) {
        if (q.only) continue;
        const h = ray.intersectObject(q.obj, true).find((k) => !k.object.isSprite);
        if (h) return { g: q, view: g };
      }
    }
    return null;
  }
  point(g) {
    return g.obj.localToWorld(v.set(...g.at)).toArray();
  }
  /** picture movement in pixels for one unit of the input */
  dirOf(h) {
    const a = this.point(h.g),
      d = h.g.d(h.view.st.i),
      e = 1e-2,
      p = h.view.project(a),
      q = h.view.project([a[0] + d[0] * e, a[1] + d[1] * e, a[2] + d[2] * e]);
    return [(q[0] - p[0]) / e, (q[1] - p[1]) / e];
  }
  grab(h, p) {
    const st = h.view.st;
    st.pause();
    this.drag = { ...h, v: st.i[h.g.key], v0: st.i[h.g.key], p, id: [...this.px.keys()][0] };
    this.s.o.ongrab?.(h.g.key, true);
    this.c.style.cursor = 'grabbing';
  }
  pull(p, was) {
    const d = this.drag,
      s = this.dirOf(d),
      L = s[0] * s[0] + s[1] * s[1];
    if (!(L > 1e-10)) return;
    d.v += ((p[0] - was[0]) * s[0] + (p[1] - was[1]) * s[1]) / L;
    d.moved = true;
    const r = this.s.o.oninput?.(d.g.key, d.v);
    /* past the end of the scale: the handle waits there instead of running away from the finger */
    if (r) {
      d.v = Math.min(r.max + r.slack, Math.max(r.min - r.slack, d.v));
      d.end = r.end;
      d.snap = r.snap;
    }
  }
  drop(real) {
    const d = this.drag;
    this.drag = null;
    if (d) this.s.o.ongrab?.(d.g.key, false, real && d.moved, d.g);
  }
  /* ---------- a halo shows what can be moved ---------- */
  frame(dt) {
    const g = this.s.v0;
    if (!g?.kit) return false;
    if (!this.halo || this.halo.userData.kit !== g.kit) {
      this.halo = g.kit.glow(0, 0, 0, 0.4, '#ffb14a', { op: 0 });
      this.halo.userData.kit = g.kit;
      this.halo.userData.nofit = 1;
      this.halo.material.depthTest = false;
      this.halo.material.map = ringTexture();
      this.halo.material.blending = T.NormalBlending;
      this.halo.renderOrder = 8;
    }
    const h = this.halo,
      list = g.kit.grabs,
      on = this.drag?.g || this.hover?.g,
      hint = !on && this.s.hint && !g.st?.on ? list[0] : null,
      q = on || hint;
    this.t = (this.t || 0) + dt;
    const want = this.drag ? 1 : on ? 0.8 : hint ? 0.35 + 0.35 * Math.sin(this.t * 3.4) : 0,
      m = h.material;
    m.opacity += (want - m.opacity) * (1 - Math.exp(-dt * 12));
    h.visible = m.opacity > 0.02;
    if (!q || !h.visible) return h.visible;
    const p = this.point(q);
    h.position.set(...p);
    const z = h.position.distanceTo(g.cam.position),
      per = (2 * z * Math.tan((g.cam.fov * Math.PI) / 360)) / g.h;
    h.scale.setScalar(per * (this.drag ? 62 : 52));
    m.color.set(this.drag?.end ? '#ff5a3c' : this.drag?.snap ? '#3ddc97' : '#ffb14a');
    return !!hint || Math.abs(want - m.opacity) > 0.01;
  }
}
let ringT;
function ringTexture() {
  if (ringT) return ringT;
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const x = c.getContext('2d');
  x.strokeStyle = '#fff';
  x.lineWidth = 7;
  x.shadowColor = 'rgba(0,0,0,.5)';
  x.shadowBlur = 5;
  x.beginPath();
  x.arc(64, 64, 50, 0, 7);
  x.stroke();
  x.fillStyle = 'rgba(255,255,255,.14)';
  x.fill();
  return (ringT = new T.CanvasTexture(c));
}
