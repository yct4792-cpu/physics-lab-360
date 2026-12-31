/* The equipment library: laboratory hardware shared by all hundred apparatus.
   Sizes are in scene units. Everything here is held by something: rails have end stops and feet, wires end in plugs, weights hang on hooks. */
import * as T from 'three';
import { Kit } from './kit.js';
import { TILE } from './materials.js';
const V = (p) => new T.Vector3(...p);
/** outline of a slotted aluminium profile, w wide */
const slot = (w) => {
  const a = w / 2,
    s = w * 0.12,
    d = w * 0.2,
    o = [];
  for (let k = 0; k < 4; k++) {
    const c = [1, 0, -1, 0][k],
      q = [0, 1, 0, -1][k];
    for (const [x, y] of [
      [a, -a],
      [a, -s],
      [a - d, -s],
      [a - d, s],
      [a, s],
    ])
      o.push([x * c - y * q, x * q + y * c]);
  }
  return o;
};
Object.assign(Kit.prototype, {
  /** hexagon socket screw head facing +z (or along ax) */
  screw(r, x, y, z, o = {}) {
    const g = this.grp(x, y, z, o);
    if (o.ax === 'y') g.rotation.x = -Math.PI / 2;
    if (o.ax === 'x') g.rotation.y = Math.PI / 2;
    this.cyl(r, r, r * 0.8, 'steel', 0, 0, r * 0.3, { p: g, ax: 'z', seg: 18 });
    this.cyl(r * 0.5, r * 0.5, r * 0.1, 'black', 0, 0, r * 0.72, { p: g, ax: 'z', seg: 6, sharp: 1, cast: false });
    return g;
  },
  /** instrument base: powder-coated plate with a machined edge, screws and rubber feet. Bottom of the feet at y, top at y + h */
  base(w, h, d, x = 0, y = 0, z = 0, o = {}) {
    const g = this.grp(x, y, z, o),
      f = this.soft ? 0 : Math.min(0.05, h * 0.3),
      m = o.m || 'tealD';
    this.box(w, h - f, d, m, 0, f + (h - f) / 2, 0, { p: g, r: Math.min(0.035, h * 0.3) });
    if (this.soft) return g;
    this.box(w + 0.012, 0.014, d + 0.012, 'alu', 0, f + (h - f) * 0.36, 0, { p: g, r: 0.004, cast: false });
    const a = w / 2 - Math.min(0.14, w * 0.08),
      b = d / 2 - Math.min(0.14, d * 0.14);
    for (const i of [-1, 1])
      for (const j of [-1, 1]) {
        this.cyl(0.075, 0.09, f + 0.004, 'rubber', i * a, f / 2, j * b, { p: g, seg: 20 });
        if (!o.plain) this.screw(0.024, i * a, h, j * b, { p: g, ax: 'y' });
      }
    return g;
  },
  /** round version of the same base */
  disc(r, h, x = 0, y = 0, z = 0, o = {}) {
    const g = this.grp(x, y, z, o),
      f = this.soft ? 0 : Math.min(0.05, h * 0.3);
    this.cyl(r, r, h - f, o.m || 'tealD', 0, f + (h - f) / 2, 0, { p: g, seg: 72 });
    if (this.soft) return g;
    this.tor(r, 0.009, 'alu', 0, f + (h - f) * 0.4, 0, { p: g, ax: 'y', seg: 72, cast: false });
    for (let k = 0; k < 4; k++) this.cyl(0.075, 0.09, f + 0.004, 'rubber', Math.cos(k * 1.571 + 0.78) * r * 0.82, f / 2, Math.sin(k * 1.571 + 0.78) * r * 0.82, { p: g, seg: 20 });
    return g;
  },
  /** slotted aluminium profile between two points of the same axis: ax x, y or z, centred */
  rail(len, w, x, y, z, o = {}) {
    const ax = o.ax || 'x';
    if (this.soft) return this.box(ax === 'x' ? len : w, ax === 'y' ? len : w, ax === 'z' ? len : w, 'alu', x, y, z, o);
    const g = this.geo(`rail${len},${w},${ax}`, () => {
      const e = new T.ExtrudeGeometry(new T.Shape(slot(w).map((p) => new T.Vector2(...p))), { depth: len, bevelEnabled: true, bevelSize: 0.004, bevelThickness: 0.004, bevelSegments: 1 });
      e.translate(0, 0, -len / 2);
      /* the brushed grain runs along the profile */
      const p = e.attributes.position,
        uv = e.attributes.uv;
      for (let k = 0; k < p.count; k++) uv.setXY(k, p.getZ(k) / TILE, (p.getX(k) + p.getY(k) * 1.7) / TILE);
      if (ax === 'x') e.rotateY(Math.PI / 2);
      if (ax === 'y') e.rotateX(Math.PI / 2);
      return e;
    });
    const q = this.mesh(g, 'alu', x, y, z, o);
    for (const s of [-1, 1]) {
      const c = [ax === 'x' ? 0.02 : w * 1.02, ax === 'y' ? 0.02 : w * 1.02, ax === 'z' ? 0.02 : w * 1.02],
        p = [x, y, z];
      p[{ x: 0, y: 1, z: 2 }[ax]] += s * (len / 2 + 0.012);
      this.box(...c, 'black', ...p, { r: 0.006, p: o.p, cast: false });
    }
    return q;
  },
  /** upright rod in a heavy foot, the usual laboratory stand. Returns the rod */
  stand(x, z, h, o = {}) {
    const y = o.y || 0,
      r = o.r || 0.035;
    if (!o.bare) {
      if (o.plate) this.box(0.62, 0.07, 0.42, 'dark', x, y + 0.035, z, { p: o.p, r: 0.02 });
      else this.cyl(0.19, 0.22, 0.07, 'dark', x, y + 0.035, z, { p: o.p });
      this.cyl(r * 1.7, r * 1.7, 0.05, 'steel', x, y + 0.09, z, { p: o.p, seg: 20 });
    }
    return this.cyl(r, r, h, 'chrome', x, y + h / 2, z, { p: o.p, seg: 24 });
  },
  /** boss clamp gripping an upright, with its arm along +x (len may be negative) and a thumb screw */
  clamp(x, y, z, len, o = {}) {
    const g = this.grp(x, y, z, o);
    this.box(0.12, 0.13, 0.12, 'iron', 0, 0, 0, { p: g, r: 0.02 });
    this.cyl(0.02, 0.02, 0.1, 'steel', 0, 0, 0.1, { p: g, ax: 'z', seg: 14 });
    this.cyl(0.04, 0.04, 0.03, 'black', 0, 0, 0.155, { p: g, ax: 'z', seg: 12 });
    if (len) {
      this.cyl(0.024, 0.024, Math.abs(len), 'steel', len / 2, 0, 0, { p: g, ax: 'x', seg: 16 });
      this.cyl(0.03, 0.03, 0.03, 'black', len, 0, 0, { p: g, ax: 'x', seg: 16 });
    }
    return g;
  },
  /** slotted brass weight on a hanger; origin at the eye of the hook. n plates */
  weight(r, h, x, y, z, o = {}) {
    const g = this.grp(x, y, z, o),
      n = o.n || 1,
      m = o.m || 'brass',
      t = h / n;
    this.tor(0.05, 0.012, 'steel', 0, -0.05, 0, { p: g, arc: Math.PI * 1.6, seg: 24 });
    this.cyl(0.015, 0.015, 0.2 + h, 'steel', 0, -0.2 - h / 2, 0, { p: g, seg: 14 });
    g.plates = Array.from({ length: n }, (_, k) => this.cyl(r, r, t * 0.94, m, 0, -0.26 - h + t * (k + 0.5), 0, { p: g }));
    this.cyl(r * 0.5, r * 0.5, 0.03, 'steel', 0, -0.275 - h, 0, { p: g });
    g.bottom = -0.29 - h;
    return g;
  },
  /** grooved pulley wheel turning on a bearing in a fork; axis z. g.spin turns it */
  pulley(r, x, y, z, o = {}) {
    const g = this.grp(x, y, z, o),
      w = (g.spin = this.grp(0, 0, 0, { p: g })),
      t = o.w || 0.1;
    this.cyl(r * 0.88, r * 0.88, t * 0.5, o.m || 'alu', 0, 0, 0, { p: w, ax: 'z', seg: 48 });
    for (const s of [-1, 1]) this.cyl(r, r, t * 0.2, o.m || 'alu', 0, 0, s * t * 0.36, { p: w, ax: 'z', seg: 48 });
    if (!this.soft) for (let k = 0; k < 5; k++) this.cyl(r * 0.14, r * 0.14, t * 0.96, 'dark', Math.cos(k * 1.2566) * r * 0.55, Math.sin(k * 1.2566) * r * 0.55, 0, { p: w, ax: 'z', seg: 18, cast: false });
    this.bearing(r * 0.24, t * 1.02, 0, 0, 0, { p: g });
    if (!o.bare)
      for (const s of [-1, 1]) {
        this.box(r * 0.3, r * 1.35, 0.025, 'steel', 0, r * 0.55, s * (t * 0.5 + 0.03), { p: g, r: 0.01 });
        this.screw(r * 0.11, 0, 0, s * (t * 0.5 + 0.045), { p: g, ry: s < 0 ? Math.PI : 0 });
      }
    return g;
  },
  /** ball bearing seen from the front, axis z */
  bearing(r, w, x, y, z, o = {}) {
    const g = this.grp(x, y, z, o);
    this.tor(r * 0.86, r * 0.14, 'steel', 0, 0, 0, { p: g, s: [1, 1, Math.max(1, w / r / 0.28)] });
    this.cyl(r * 0.5, r * 0.5, w, 'steel', 0, 0, 0, { p: g, ax: 'z', seg: 24 });
    if (!this.soft) for (let k = 0; k < 8; k++) this.ball(r * 0.14, 'chrome', Math.cos(k * 0.785) * r * 0.64, Math.sin(k * 0.785) * r * 0.64, w * 0.4, { p: g, seg: 12, cast: false });
    return g;
  },
  /** rubber-tyred wheel on an axle along z. Returned group turns about z */
  wheel(r, w, x, y, z, o = {}) {
    const g = this.grp(x, y, z, o);
    if (this.soft) {
      this.cyl(r, r, w, 'rubber', 0, 0, 0, { p: g, ax: 'z' });
      this.box(r * 1.3, r * 0.3, w * 1.06, 'alu', 0, 0, 0, { p: g });
      return g;
    }
    this.tor(r * 0.8, r * 0.2, 'rubber', 0, 0, 0, { p: g, s: [1, 1, Math.max(0.8, (w / r) * 2.2)] });
    this.cyl(r * 0.72, r * 0.72, w * 0.7, 'alu', 0, 0, 0, { p: g, ax: 'z', seg: 28 });
    for (let k = 0; k < 5; k++) this.cyl(r * 0.13, r * 0.13, w * 0.74, 'dark', Math.cos(k * 1.2566) * r * 0.46, Math.sin(k * 1.2566) * r * 0.46, 0, { p: g, ax: 'z', seg: 14, cast: false });
    this.cyl(r * 0.2, r * 0.2, w, 'steel', 0, 0, 0, { p: g, ax: 'z', seg: 16 });
    return g;
  },
  /** 4 mm binding post; its socket faces up */
  post4(color, x, y, z, o = {}) {
    const g = this.grp(x, y, z, o);
    this.cyl(0.05, 0.05, 0.02, 'black', 0, 0.01, 0, { p: g, seg: 20 });
    this.cyl(0.034, 0.038, 0.07, color, 0, 0.055, 0, { p: g, seg: 20 });
    this.cyl(0.02, 0.02, 0.09, 'brass', 0, 0.055, 0, { p: g, seg: 14 });
    return g;
  },
  /** flexible test lead between two points, hanging by sag, with a stacking plug at each end */
  lead(a, b, color, o = {}) {
    const A = V(a),
      B = V(b),
      L = A.distanceTo(B),
      s = o.sag ?? L * 0.22,
      up = o.up ?? 0.14,
      mid = A.clone().lerp(B, 0.5);
    mid.y = Math.max((o.floor ?? 0) + 0.02, Math.min(A.y, B.y) + up - s);
    const q1 = A.clone().lerp(B, 0.2),
      q2 = A.clone().lerp(B, 0.8);
    q1.y = A.y + up * 0.7;
    q2.y = B.y + up * 0.7;
    const g = this.tube([[A.x, A.y + 0.04, A.z], [A.x, A.y + up * 0.8, A.z], q1.toArray(), mid.toArray(), q2.toArray(), [B.x, B.y + up * 0.8, B.z], [B.x, B.y + 0.04, B.z]], o.r || 0.016, color, { p: o.p, seg: this.seg(48), rs: 8 });
    for (const P of [A, B]) {
      this.cyl(0.03, 0.026, 0.11, color, P.x, P.y + 0.075, P.z, { p: o.p, seg: 16 });
      this.cyl(0.012, 0.012, 0.05, 'brass', P.x, P.y + 0.01, P.z, { p: o.p, seg: 10 });
    }
    return g;
  },
  /** knurled control knob facing +z with a pointer line; .set(0..1) */
  dialKnob(r, x, y, z, o = {}) {
    const g = this.grp(x, y, z, o),
      t = this.grp(0, 0, 0, { p: g });
    this.cyl(r * 1.25, r * 1.25, 0.01, 'alu', 0, 0, 0, { p: g, ax: 'z', cast: false });
    this.cyl(r * 0.92, r, r * 0.9, o.m || 'dark', 0, 0, r * 0.45, { p: t, ax: 'z', seg: 24 });
    if (!this.soft) {
      const d = this.dots(18, 0.1, o.m || 'dark', { box: [r * 0.1, r * 0.16, r * 0.8], p: t });
      for (let k = 0; k < 18; k++) d.at(k, Math.cos(k * 0.349) * r * 0.97, Math.sin(k * 0.349) * r * 0.97, r * 0.45, 1, 0, k * 0.349);
    }
    this.box(r * 0.12, r * 0.7, 0.01, 'white', 0, r * 0.45, r * 0.92, { p: t, r: 0, cast: false });
    g.set = (k) => {
      t.rotation.z = (0.75 - 1.5 * Math.min(1, Math.max(0, k))) * Math.PI;
      return g;
    };
    return g.set(0);
  },
  /** upright glass vessel, open on top, with a real wall thickness and a heavy bottom */
  beaker(r, h, x, y, z, o = {}) {
    const t = Math.min(0.03, r * 0.08);
    return this.lathe(
      [
        [0, 0],
        [r * 0.94, 0],
        [r, r * 0.08],
        [r, h],
        [r + t * 0.8, h + t * 0.6],
        [r - t, h],
        [r - t, r * 0.12],
        [0, t * 1.4],
      ],
      'glass',
      x,
      y,
      z,
      { cast: false, seg: 56, ...o },
    );
  },
  /** glass thermometer with a column; .set(0..1) */
  thermo(h, x, y, z, o = {}) {
    const g = this.grp(x, y, z, o),
      r = o.r || 0.045;
    this.cyl(r, r, h, 'glass', 0, h / 2 + r, 0, { p: g, seg: 20, sharp: 1, cast: false });
    this.ball(r, 'glass', 0, h + r, 0, { p: g, half: 1, cast: false });
    this.ball(r * 1.15, 'red', 0, r, 0, { p: g, mo: { glow: 0.25 } });
    const c = this.cyl(r * 0.36, r * 0.36, 1, 'red', 0, 0, 0, { p: g, seg: 12, sharp: 1, mo: { glow: 0.35 } });
    g.set = (k) => {
      const l = Math.max(0.01, Math.min(1, k) * h);
      c.scale.y = l;
      c.position.y = r + l / 2;
      return g;
    };
    return g.set(0.3);
  },
  /** boxed instrument: housing with front panel at +z, rubber corners, handle. Returns group, front face at z = d/2 */
  box4(w, h, d, x, y, z, o = {}) {
    const g = this.grp(x, y, z, o);
    this.box(w, h, d, o.m || 'dark', 0, h / 2 + 0.03, 0, { p: g, r: 0.03 });
    this.box(w - 0.06, h - 0.06, 0.02, o.face || 'alu', 0, h / 2 + 0.03, d / 2 + 0.002, { p: g, r: 0.01, cast: false });
    if (!this.soft)
      for (const a of [-1, 1]) {
        for (const b of [-1, 1]) this.cyl(0.03, 0.035, 0.03, 'rubber', a * (w / 2 - 0.07), 0.015, b * (d / 2 - 0.07), { p: g, seg: 14 });
        this.screw(0.012, a * (w / 2 - 0.055), h - 0.01, d / 2 + 0.01, { p: g });
      }
    return g;
  },
});
export { Kit };
