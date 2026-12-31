/* The model workshop: every apparatus is built from these parts. Works the same for WebGL and for the Canvas renderer. */
import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { TILE, canvas, make, wrapBox, wrapRound } from './materials.js';
const V3 = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z),
  Y = V3(0, 1, 0),
  tA = V3(),
  tB = V3(),
  tC = V3(),
  tQ = new T.Quaternion(),
  tM = new T.Matrix4(),
  tS = V3();
const cv = canvas;
const TEX = {};
/** drawing layers: 0 everything, 1 casts a contact shadow, 2 only in X-ray mode */
/** arrows by quantity: one colour and one unit everywhere */
export const VEC = {
  v: { c: '#ff7a3d', n: ['velocity', '速度'], u: 'm/s' },
  a: { c: '#b57bff', n: ['acceleration', '加速度'], u: 'm/s²' },
  F: { c: '#ff4f64', n: ['pull or push', '拉力或推力'], u: 'N' },
  g: { c: '#3d9bff', n: ['weight', '重力'], u: 'N' },
  f: { c: '#ffc23d', n: ['friction or drag', '摩擦或阻力'], u: 'N' },
  N: { c: '#35d08a', n: ['support or lift', '支持力或升力'], u: 'N' },
  R: { c: '#f4f7f7', n: ['net force', '合力'], u: 'N' },
  p: { c: '#2fd6c3', n: ['momentum', '动量'], u: 'kg·m/s' },
  L: { c: '#e58cff', n: ['angular momentum', '角动量'], u: 'kg·m²/s' },
  B: { c: '#6fa8ff', n: ['magnetic field', '磁场'], u: 'T' },
  I: { c: '#ffd84a', n: ['current', '电流'], u: 'A' },
  E: { c: '#5fe0a0', n: ['electric field', '电场'], u: 'V/m' },
  Q: { c: '#ff8a3c', n: ['heat', '热量'], u: '' },
  W: { c: '#ffd84a', n: ['work', '功'], u: 'J' },
  P: { c: '#59b8ff', n: ['pressure', '压强'], u: 'Pa' },
  x: { c: '#ffffff', n: ['length or distance', '长度或距离'], u: 'm' },
};
export const CONTACT = 1,
  XRAY = 2;
/** a turned part: every step of the outline keeps its own flat normal, so chamfers catch the light */
function revolve(pts, n) {
  const P = [],
    N = [],
    U = [],
    I = [];
  let run = 0;
  for (let k = 0; k < pts.length - 1; k++) {
    const [r0, y0] = pts[k],
      [r1, y1] = pts[k + 1],
      l = Math.hypot(r1 - r0, y1 - y0) || 1,
      nr = (y1 - y0) / l,
      ny = -(r1 - r0) / l,
      at = P.length / 3,
      round = 2 * Math.PI * Math.max(r0, r1);
    for (let i = 0; i <= n; i++) {
      const a = (i / n) * Math.PI * 2,
        c = Math.sin(a),
        q = Math.cos(a);
      P.push(r0 * c, y0, r0 * q, r1 * c, y1, r1 * q);
      N.push(nr * c, ny, nr * q, nr * c, ny, nr * q);
      if (Math.abs(nr) > 0.5) {
        const u = (i / n) * Math.max(1, Math.round(round / TILE));
        U.push(u, run / TILE, u, (run + l) / TILE);
      } else U.push((r0 * c) / TILE, (r0 * q) / TILE, (r1 * c) / TILE, (r1 * q) / TILE);
      if (i < n) {
        const v = at + i * 2;
        I.push(v, v + 2, v + 1, v + 1, v + 2, v + 3);
      }
    }
    run += l;
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(P, 3));
  g.setAttribute('normal', new T.Float32BufferAttribute(N, 3));
  g.setAttribute('uv', new T.Float32BufferAttribute(U, 2));
  g.setIndex(I);
  return g;
}
export class Kit {
  constructor(o = {}) {
    this.g = new T.Group();
    this.soft = !!o.soft;
    this.ghost = !!o.ghost;
    this.low = this.soft || !!o.low;
    this.fine = this.low ? 0.6 : o.fine || 1; /* roundness of curved parts */
    this.texn = o.tex || 256;
    this.vecs = []; /* arrows, for the X-ray legend */
    this.mats = new Map();
    this.geos = new Map();
    this.own = [];
    this.grabs = [];
    this.texts = [];
    this.dark = !!o.dark;
    this.gm = null;
  }
  seg(n) {
    return Math.max(6, Math.round(n * (this.soft ? 0.5 : this.fine)));
  }
  /* materials */
  m(name, o) {
    if (name && name.isMaterial) return name;
    if (this.ghost)
      return (this.gm =
        this.gm ||
        new T.MeshStandardMaterial({ color: '#35c4c0', emissive: '#0e6f70', transparent: true, opacity: 0.3, depthWrite: false, roughness: 0.5 }));
    const key = name + (o ? JSON.stringify(o) : '');
    if (this.mats.has(key)) return this.mats.get(key);
    const m = make(name, { low: this.low, soft: this.soft, tex: this.texn });
    if (o) {
      if (o.glow) {
        m.emissive = new T.Color(o.color || m.color);
        m.emissiveIntensity = o.glow;
      }
      if (o.op !== undefined) {
        m.transparent = true;
        m.opacity = o.op;
        m.depthWrite = o.op > 0.85;
      }
      if (o.color) m.color.set(o.color);
      if (o.side) m.side = T.DoubleSide;
      if (o.flat) m.flatShading = true;
      if (o.rough !== undefined) m.roughness = m.roughnessMap ? Math.min(1, o.rough * 1.9) : o.rough;
    }
    this.mats.set(key, m);
    return m;
  }
  /** a private copy of a material that a rig may change while running */
  mine(name, o) {
    const m = this.m(name, o).clone();
    this.own.push(m);
    return m;
  }
  geo(key, f) {
    if (!this.geos.has(key)) this.geos.set(key, f());
    return this.geos.get(key);
  }
  /* placing */
  put(o3, x = 0, y = 0, z = 0, o = {}) {
    o3.position.set(x, y, z);
    if (o.rx) o3.rotation.x = o.rx;
    if (o.ry) o3.rotation.y = o.ry;
    if (o.rz) o3.rotation.z = o.rz;
    if (o.s) Array.isArray(o.s) ? o3.scale.set(...o.s) : o3.scale.setScalar(o.s);
    (o.p || this.g).add(o3);
    if (o.tag) this.tag(o3);
    return o3;
  }
  mesh(geo, mat, x, y, z, o = {}) {
    const q = new T.Mesh(geo, this.m(mat, o.mo));
    q.castShadow = o.cast !== false && !q.material.transparent;
    q.receiveShadow = o.recv !== false;
    if (q.castShadow) q.layers.enable(CONTACT);
    if (o.xray) q.layers.set(XRAY);
    return this.put(q, x, y, z, o);
  }
  grp(x, y, z, o) {
    return this.put(new T.Group(), x, y, z, o);
  }
  /** mark a moving part: only marked parts are drawn in the translucent comparison copy */
  tag(o3) {
    o3.userData.tag = 1;
    return o3;
  }
  /* solids */
  box(w, h, d, mat, x, y, z, o = {}) {
    const r = Math.min(o.r ?? 0.03, w / 2.01, h / 2.01, d / 2.01);
    return this.mesh(
      this.geo(`b${w},${h},${d},${r}`, () =>
        this.soft ? new T.BoxGeometry(w, h, d) : wrapBox(r > 0.002 ? new RoundedBoxGeometry(w, h, d, this.fine > 1.1 ? 3 : 2, r) : new T.BoxGeometry(w, h, d)),
      ),
      mat,
      x,
      y,
      z,
      o,
    );
  }
  cyl(a, b, h, mat, x, y, z, o = {}) {
    const n = this.seg(o.seg || 36),
      q = this.mesh(
        this.geo(`c${a},${b},${h},${n},${!!o.open},${o.ax},${o.arc}`, () => {
          const e = Math.min(0.02, h * 0.18, Math.min(a, b) * 0.2),
            solid = !this.soft && !o.open && !o.arc && e > 0.0015 && !o.sharp;
          const g = solid
            ? revolve([[0, -h / 2], [b - e, -h / 2], [b, -h / 2 + e], [a, h / 2 - e], [a - e, h / 2], [0, h / 2]], n)
            : new T.CylinderGeometry(a, b, h, n, 1, !!o.open, 0, o.arc || Math.PI * 2);
          if (!solid && !this.soft) wrapRound(g, 6.283 * Math.max(a, b), h);
          if (o.ax === 'x') g.rotateZ(-Math.PI / 2);
          if (o.ax === 'z') g.rotateX(Math.PI / 2);
          return g;
        }),
        mat,
        x,
        y,
        z,
        o,
      );
    return q;
  }
  ball(r, mat, x, y, z, o = {}) {
    const n = this.seg(o.seg || 32);
    return this.mesh(
      this.geo(`s${r},${n},${o.half}`, () => new T.SphereGeometry(r, n, Math.round(n * 0.66), 0, Math.PI * 2, 0, o.half ? Math.PI / 2 : Math.PI)),
      mat,
      x,
      y,
      z,
      o,
    );
  }
  tor(R, r, mat, x, y, z, o = {}) {
    const n = this.seg(o.seg || 48);
    return this.mesh(
      this.geo(`t${R},${r},${n},${o.arc},${o.ax}`, () => {
        const g = new T.TorusGeometry(R, r, this.seg(12), n, o.arc || Math.PI * 2);
        if (o.ax === 'y') g.rotateX(Math.PI / 2);
        if (o.ax === 'x') g.rotateY(Math.PI / 2);
        return g;
      }),
      mat,
      x,
      y,
      z,
      o,
    );
  }
  cone(r, h, mat, x, y, z, o = {}) {
    return this.cyl(0, r, h, mat, x, y, z, o);
  }
  lathe(pts, mat, x, y, z, o = {}) {
    const g = new T.LatheGeometry(
      pts.map((p) => new T.Vector2(...p)),
      this.seg(o.seg || 40),
    );
    this.own.push(g);
    return this.mesh(g, mat, x, y, z, o);
  }
  /** flat outline [[x,y]...] pulled out along z */
  ext(pts, d, mat, x, y, z, o = {}) {
    const s = new T.Shape(pts.map((p) => new T.Vector2(...p)));
    for (const h of o.holes || []) s.holes.push(new T.Path(h.map((p) => new T.Vector2(...p))));
    const bv = o.bv ?? 0.012,
      g = new T.ExtrudeGeometry(s, {
        depth: d,
        bevelEnabled: !this.soft && bv > 0,
        bevelSize: bv,
        bevelThickness: bv,
        bevelSegments: 2,
        curveSegments: 12,
      });
    g.translate(0, 0, -d / 2);
    if (!this.soft) wrapBox(g);
    this.own.push(g);
    return this.mesh(g, mat, x, y, z, o);
  }
  tube(pts, r, mat, o = {}) {
    const c = new T.CatmullRomCurve3(
        pts.map((p) => V3(...p)),
        !!o.closed,
        o.tight ? 'catmullrom' : 'centripetal',
        0.1,
      ),
      g = new T.TubeGeometry(c, o.seg || Math.min(400, this.seg(pts.length * 8)), r, this.seg(o.rs || 10), !!o.closed);
    this.own.push(g);
    const q = this.mesh(g, mat, 0, 0, 0, o);
    q.userData.curve = c;
    return q;
  }
  /** straight rod between two points; .set(a,b) moves it */
  rod(a, b, r, mat, o = {}) {
    const q = this.mesh(
      this.geo(`rod${this.seg(o.seg || 16)}`, () => new T.CylinderGeometry(1, 1, 1, this.seg(o.seg || 16))),
      mat,
      0,
      0,
      0,
      o,
    );
    q.set = (a, b) => {
      tA.set(...a);
      tB.set(...b);
      tC.subVectors(tB, tA);
      const L = tC.length();
      q.visible = L > 1e-5;
      if (!q.visible) return q;
      q.position.addVectors(tA, tB).multiplyScalar(0.5);
      q.quaternion.setFromUnitVectors(Y, tC.divideScalar(L));
      q.scale.set(r, L, r);
      return q;
    };
    return q.set(a, b);
  }
  /** arrow overlay; .set(x,y,z, dx,dy,dz) */
  arrow(color, o = {}) {
    if (VEC[color]) {
      o = { q: color, ...o };
      color = VEC[color].c;
    }
    const r = o.r || 0.035,
      g = this.grp(0, 0, 0, { p: o.p }),
      m = this.ghost ? this.m('x') : new T.MeshBasicMaterial({ color, toneMapped: false });
    this.own.push(m);
    const a = new T.Mesh(
        this.geo('arS', () => new T.CylinderGeometry(1, 1, 1, this.seg(14)).translate(0, 0.5, 0)),
        m,
      ),
      b = new T.Mesh(
        this.geo('arH', () => new T.ConeGeometry(1, 1, this.seg(18)).translate(0, 0.5, 0)),
        m,
      );
    g.add(a, b);
    let tx = null;
    const unit = VEC[o.q]?.u || '',
      name = Array.isArray(o.t) ? Kit.lang(o.t) : o.t || '';
    if (o.t || o.k || 'fF'.includes(o.q)) tx = this.txt(name || ' ', 0, 0, 0, o.th || 0.15, { p: this.g, color, chip: 1 });
    /* k: metres of arrow for one unit, so the number at the tip is read off the same arrow */
    g.k = o.k;
    /* vectors belong to the X-ray layer unless the experiment is about the arrow itself (keep) */
    if (!o.keep) for (const q of [a, b, tx]) q?.layers.set(XRAY);
    for (const q of [a, b]) q.userData.nofit = 1;
    g.userData.q = o.q;
    g.userData.ill = !!o.ill;
    this.vecs.push(g);
    g.set = (x, y, z, dx, dy, dz) => {
      tC.set(dx, dy, dz);
      const L = tC.length();
      g.visible = L > 0.012;
      if (tx) tx.visible = g.visible;
      if (!g.visible) return g;
      const hl = Math.min(L * 0.5, r * 4.2);
      g.position.set(x, y, z);
      g.quaternion.setFromUnitVectors(Y, tC.clone().divideScalar(L));
      a.scale.set(r, L - hl * 0.9, r);
      b.scale.set(r * 2.3 * Math.min(1, hl / (r * 4.2) + 0.25), hl, r * 2.3 * Math.min(1, hl / (r * 4.2) + 0.25));
      b.position.y = L - hl;
      if (tx) {
        if (g.k || g.val != null) {
          const v = g.val ?? L / g.k;
          tx.set(`${name}${name ? ' ' : ''}${v.toFixed(v < 10 ? 2 : v < 100 ? 1 : 0)} ${o.u || unit}`);
        } else if (!name) tx.visible = false;
        const k = 1 + 0.16 / L;
        tx.position.set(x + dx * k + (o.tx || 0), y + dy * k + (o.ty || 0), z + dz * k + 0.02);
      }
      return g;
    };
    g.text = (s) => {
      if (tx) tx.set(s);
      return g;
    };
    g.visible = false;
    if (tx) tx.visible = false;
    return g;
  }
  /** chain of short rods through up to n points */
  path(n, r, mat, o = {}) {
    const geo = this.geo(`pth${this.seg(8)}`, () => new T.CylinderGeometry(1, 1, 1, this.seg(8), 1, true)),
      q = new T.InstancedMesh(geo, this.m(mat, o.mo), n);
    q.instanceMatrix.setUsage(T.DynamicDrawUsage);
    q.frustumCulled = false;
    q.count = 0;
    q.castShadow = !!o.cast;
    q.userData.path = 1;
    (o.p || this.g).add(q);
    this.own.push(q);
    if (o.tag) this.tag(q);
    q.set = (f, k) => {
      const at = typeof f === 'function' ? f : (i) => f[i];
      k = Math.min(k ?? f.length, n + 1);
      let c = 0,
        p = at(0);
      if (!p || k < 2) {
        q.count = 0;
        return q;
      }
      for (let i = 1; i < k; i++) {
        const s = at(i);
        if (o.dash && i % 2) {
          p = s;
          continue;
        }
        tA.set(...p);
        tB.set(...s);
        tC.subVectors(tB, tA);
        const L = tC.length();
        if (L > 1e-6) {
          tQ.setFromUnitVectors(Y, tC.divideScalar(L));
          tM.compose(tA.add(tB).multiplyScalar(0.5), tQ, tS.set(r, L * 1.02, r));
          q.setMatrixAt(c++, tM);
        }
        p = s;
      }
      q.count = c;
      q.instanceMatrix.needsUpdate = true;
      return q;
    };
    return q;
  }
  /** many small balls (or boxes); .at(i,x,y,z,scale) */
  dots(n, r, mat, o = {}) {
    const q = new T.InstancedMesh(
      this.geo(`dot${r},${o.box}`, () => (o.box ? new T.BoxGeometry(...o.box) : new T.SphereGeometry(r, this.seg(12), this.seg(8)))),
      this.m(mat, o.mo),
      n,
    );
    q.instanceMatrix.setUsage(T.DynamicDrawUsage);
    q.frustumCulled = false;
    q.castShadow = !!o.cast;
    (o.p || this.g).add(q);
    this.own.push(q);
    if (o.tag) this.tag(q);
    tM.makeScale(0, 0, 0);
    for (let i = 0; i < n; i++) q.setMatrixAt(i, tM);
    q.at = (i, x, y, z, s = 1, ry = 0, rz = 0) => {
      tQ.setFromEuler(new T.Euler(0, ry, rz));
      tM.compose(tA.set(x, y, z), tQ, tS.setScalar(s));
      q.setMatrixAt(i, tM);
      q.instanceMatrix.needsUpdate = true;
      return q;
    };
    q.off = (i) => {
      tM.makeScale(0, 0, 0);
      q.setMatrixAt(i, tM);
      q.instanceMatrix.needsUpdate = true;
    };
    return q;
  }
  /** coil spring along any line; .set(a,b). The wire keeps its thickness and the end turns stay closed while it stretches */
  spring(R, turns, r, mat, o = {}) {
    const n = Math.round(turns * this.seg(18)),
      m = this.soft ? 4 : this.seg(8),
      count = (n + 1) * (m + 1),
      P = new Float32Array(count * 3),
      N = new Float32Array(count * 3),
      I = [];
    for (let i = 0; i < n; i++)
      for (let j = 0; j < m; j++) {
        const a = i * (m + 1) + j;
        I.push(a, a + 1, a + m + 1, a + 1, a + m + 2, a + m + 1);
      }
    const g = new T.BufferGeometry(),
      ap = new T.BufferAttribute(P, 3),
      an = new T.BufferAttribute(N, 3);
    ap.setUsage(T.DynamicDrawUsage);
    an.setUsage(T.DynamicDrawUsage);
    g.setAttribute('position', ap);
    g.setAttribute('normal', an);
    g.setIndex(I);
    this.own.push(g);
    const dead = Math.min(1, turns * 0.12),
      free = turns - 2 * dead;
    let was = -1;
    const shape = (L) => {
      const pitch = Math.min(r * 2.1, L / turns),
        body = L - 2 * dead * pitch;
      for (let i = 0, v = 0; i <= n; i++) {
        const u = (i / n) * turns,
          a = u * Math.PI * 2,
          y = u < dead ? u * pitch : u > turns - dead ? L - (turns - u) * pitch : dead * pitch + ((u - dead) / free) * body,
          dy = (u < dead || u > turns - dead ? pitch : body / free) / (Math.PI * 2),
          c = Math.cos(a),
          q = Math.sin(a),
          l = 1 / Math.hypot(R, dy);
        /* t = (-R q, dy, R c) l ; radial = (c, 0, q) ; b = t x radial */
        const bx = dy * l * q,
          by = R * l * (c * c + q * q),
          bz = -dy * l * c;
        for (let j = 0; j <= m; j++, v += 3) {
          const f = (j / m) * Math.PI * 2,
            cf = Math.cos(f),
            sf = Math.sin(f);
          N[v] = cf * c + sf * bx;
          N[v + 1] = sf * by;
          N[v + 2] = cf * q + sf * bz;
          P[v] = c * R + r * N[v];
          P[v + 1] = y + r * N[v + 1];
          P[v + 2] = q * R + r * N[v + 2];
        }
      }
      ap.needsUpdate = an.needsUpdate = true;
      was = L;
    };
    const q = this.mesh(g, mat, 0, 0, 0, o);
    q.frustumCulled = false;
    q.set = (a, b) => {
      tA.set(...a);
      tB.set(...b);
      tC.subVectors(tB, tA);
      const L = Math.max(1e-3, tC.length());
      if (Math.abs(L - was) > 1e-4) shape(L);
      q.position.copy(tA);
      q.quaternion.setFromUnitVectors(Y, tC.divideScalar(L));
      return q;
    };
    return q.set([0, 0, 0], [0, o.L || 1, 0]);
  }
  /** fixed winding, axis x|y|z */
  coil(R, len, turns, r, mat, x, y, z, o = {}) {
    const n = turns * this.seg(o.sq ? 8 : 22),
      pts = [];
    for (let i = 0; i <= n; i++) {
      const k = i / n,
        a = k * turns * Math.PI * 2,
        c = Math.cos(a) * R,
        s = Math.sin(a) * (o.R2 || R),
        l = (k - 0.5) * len;
      pts.push(o.ax === 'x' ? V3(l, c, s) : o.ax === 'z' ? V3(c, s, l) : V3(c, l, s));
    }
    const g = new T.TubeGeometry(new T.CatmullRomCurve3(pts), n, r, this.seg(7));
    this.own.push(g);
    return this.mesh(g, mat, x, y, z, o);
  }
  gear(n, mod, d, mat, x, y, z, o = {}) {
    const R = (n * mod) / 2,
      p = [];
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2,
        s = (Math.PI * 2) / n;
      for (const [k, q] of [
        [-0.29, -1.15],
        [-0.24, -1.15],
        [-0.13, 0.95],
        [0.13, 0.95],
        [0.24, -1.15],
        [0.29, -1.15],
      ])
        p.push([Math.cos(a + k * s) * (R + q * mod), Math.sin(a + k * s) * (R + q * mod)]);
    }
    const h = [];
    const hub = Math.max(0.05, R * 0.16);
    const ring = (cx, cy, r) =>
      Array.from({ length: 20 }, (_, i) => [cx + Math.cos((-i / 20) * Math.PI * 2) * r, cy + Math.sin((-i / 20) * Math.PI * 2) * r]);
    if (R > 0.35)
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2 + 0.3;
        h.push(ring(Math.cos(a) * R * 0.55, Math.sin(a) * R * 0.55, R * 0.19));
      }
    const g = this.grp(x, y, z, o);
    this.ext(p, d, mat, 0, 0, 0, { p: g, holes: h, bv: 0.006 });
    this.cyl(hub, hub, d * 1.6, 'steel', 0, 0, 0, { p: g, ax: 'z' });
    g.userData.R = R;
    return g;
  }
  /* textured faces and text */
  sheet(w, h, px, py, x, y, z, o = {}) {
    const c = cv(px, py),
      t = new T.CanvasTexture(c);
    t.colorSpace = T.SRGBColorSpace;
    t.anisotropy = 4;
    const m = o.lit
      ? new T.MeshStandardMaterial({ map: t, roughness: 0.6, transparent: !!o.tr, side: T.DoubleSide })
      : new T.MeshBasicMaterial({ map: t, transparent: !!o.tr, side: T.DoubleSide, toneMapped: false });
    this.own.push(t, m);
    const q = new T.Mesh(
      this.geo(`pl${w},${h}`, () => new T.PlaneGeometry(w, h)),
      m,
    );
    this.put(q, x, y, z, o);
    q.userData.sheet = c;
    q.ctx = c.getContext('2d');
    q.W = px;
    q.H = py;
    q.receiveShadow = !!o.lit;
    if (this.ghost) q.visible = false;
    q.draw = (f) => {
      if (this.ghost) return q;
      f(q.ctx, px, py);
      t.needsUpdate = true;
      return q;
    };
    return q;
  }
  txt(s, x, y, z, h = 0.16, o = {}) {
    /* always faces the viewer */
    const c = cv(8, 8),
      t = new T.CanvasTexture(c);
    t.colorSpace = T.SRGBColorSpace;
    const m = new T.SpriteMaterial({ map: t, transparent: true, depthTest: !!o.deep, depthWrite: false, toneMapped: false }),
      q = new T.Sprite(m);
    this.own.push(m, t);
    q.renderOrder = 9;
    q.userData.sheet = c;
    this.put(q, x, y, z, { p: o.p });
    let last = null;
    const kit = this;
    this.texts.push(q);
    q.set = (v) => {
      if (Array.isArray(v)) v = Kit.lang(v);
      v = String(v);
      if (v === last) return q;
      last = v;
      const x = c.getContext('2d'),
        F = o.big ? 60 : 44;
      x.font = `600 ${F}px "Avenir Next","Segoe UI","PingFang SC","Noto Sans CJK SC","Noto Sans SC",sans-serif`;
      const L = v.split('\n'),
        w = Math.ceil(Math.max(...L.map((l) => x.measureText(l).width))) + 36,
        H = L.length * F * 1.24 + 20;
      if (c.width !== w || c.height !== H) {
        c.width = w;
        c.height = H;
        t.dispose();
      }
      x.clearRect(0, 0, w, H);
      x.font = `600 ${F}px "Avenir Next","Segoe UI","PingFang SC","Noto Sans CJK SC","Noto Sans SC",sans-serif`;
      if (!o.bare) {
        x.fillStyle = o.bg || 'rgba(24,30,33,.86)';
        x.beginPath();
        x.roundRect(1, 1, w - 2, H - 2, 16);
        x.fill();
      }
      x.fillStyle = o.color && !o.chip ? o.color : '#fff';
      if (o.chip) {
        x.fillStyle = o.color;
        x.fillRect(10, 12, 6, H - 24);
        x.fillStyle = '#fff';
      }
      x.textAlign = 'center';
      x.textBaseline = 'middle';
      L.forEach((l, i) => x.fillText(l, w / 2 + (o.chip ? 5 : 0), 10 + (i + 0.5) * F * 1.24));
      t.needsUpdate = true;
      const k = ((h * L.length) / H) * 1.35;
      q.userData.px = [w, H, L.length, h];
      q.scale.set(w * k, H * k, 1);
      return q;
    };
    q.src = s;
    q.relabel = () => {
      if (Array.isArray(q.src)) {
        last = null;
        q.set(q.src);
      }
    };
    const set0 = q.set;
    q.set = (v) => {
      q.src = v;
      return set0(v);
    };
    if (this.ghost) {
      q.visible = false;
      Object.defineProperty(q, 'visible', { get: () => false, set() {} });
    }
    return q.set(s);
  }
  /** dark digital display with amber figures; .set('1.000 s') */
  show(x, y, z, w = 0.9, h = 0.34, o = {}) {
    const g = this.grp(x, y, z, o);
    this.box(w + 0.14, h + 0.12, 0.12, 'dark', 0, 0, -0.066, { p: g, r: 0.025 });
    this.box(w + 0.05, h + 0.05, 0.012, 'black', 0, 0, -0.005, { p: g, r: 0.004 });
    if (!this.soft) for (const a of [-1, 1]) this.screw(0.014, a * (w / 2 + 0.048), 0, -0.004, { p: g });
    const s = this.sheet(w, h, 320, Math.round((320 * h) / w), 0, 0, 0.004, { p: g });
    let last;
    g.set = (v) => {
      if (Array.isArray(v)) v = Kit.lang(v);
      if (v === last) return g;
      last = v;
      s.draw((c, W, H) => {
        c.fillStyle = '#0a1113';
        c.fillRect(0, 0, W, H);
        c.fillStyle = o.color || '#ffbe5c';
        let F = H * 0.62;
        const fn = (f) => `700 ${f}px "SF Mono",Menlo,Consolas,"Noto Sans SC",monospace`;
        c.font = fn(F);
        while (c.measureText(v).width > W * 0.92 && F > 8) {
          F *= 0.93;
          c.font = fn(F);
        }
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText(v, W / 2, H * 0.54);
      });
      return g;
    };
    g.set(o.v || '--');
    return g;
  }
  /** round gauge; .set(value) turns the needle, scale 0..max (or min..max) */
  dial(x, y, z, r, max, unit, o = {}) {
    const min = o.min || 0,
      g = this.grp(x, y, z, o);
    this.cyl(r * 1.1, r * 1.06, 0.13, 'dark', 0, 0, -0.07, { p: g, ax: 'z' });
    this.tor(r * 1.05, r * 0.06, 'steel', 0, 0, 0.004, { p: g });
    if (!this.soft) this.cyl(r * 1.01, r * 1.01, 0.012, 'glass', 0, 0, 0.055, { p: g, ax: 'z', sharp: 1 });
    const s = this.sheet(r * 2, r * 2, 256, 256, 0, 0, 0.002, { p: g, tr: 1 });
    s.userData.back = 1; /* the 2D drawing must keep the needle in front */
    const A = (k) => ((225 - 270 * k) * Math.PI) / 180;
    s.draw((c, W) => {
      const R = W / 2;
      c.clearRect(0, 0, W, W);
      c.fillStyle = '#f8f7f1';
      c.beginPath();
      c.arc(R, R, R - 1, 0, 7);
      c.fill();
      c.strokeStyle = '#1b2b30';
      c.fillStyle = '#1b2b30';
      const n = o.div || 5;
      for (let i = 0; i <= n * 5; i++) {
        const a = A(i / n / 5),
          M = i % 5 === 0;
        c.lineWidth = M ? 5 : 2;
        c.beginPath();
        c.moveTo(R + Math.cos(a) * R * 0.9, R - Math.sin(a) * R * 0.9);
        c.lineTo(R + Math.cos(a) * R * (M ? 0.74 : 0.82), R - Math.sin(a) * R * (M ? 0.74 : 0.82));
        c.stroke();
        if (M) {
          c.font = `700 ${W * 0.1}px sans-serif`;
          c.textAlign = 'center';
          c.textBaseline = 'middle';
          c.fillText(String(+(min + ((max - min) * i) / n / 5).toPrecision(3)), R + Math.cos(a) * R * 0.56, R - Math.sin(a) * R * 0.56);
        }
      }
      c.font = `600 ${W * 0.095}px sans-serif`;
      c.fillText(unit, R, R * 1.62);
    });
    const nd = this.grp(0, 0, this.soft ? 0.05 : 0.02, { p: g });
    this.ext([[-r * 0.2, -r * 0.035], [r * 0.45, -r * 0.022], [r * 0.82, 0], [r * 0.45, r * 0.022], [-r * 0.2, r * 0.035]], 0.008, 'red', 0, 0, 0, { p: nd, bv: 0 });
    this.cyl(r * 0.085, r * 0.085, 0.03, 'dark', 0, 0, 0.006, { p: nd, ax: 'z' });
    g.set = (v) => {
      nd.rotation.z = A(Math.min(1.02, Math.max(-0.02, (v - min) / (max - min))));
      return g;
    };
    return g.set(min);
  }
  /** scale strip with true tick marks from a to b; lies along x, or up y with ax:'y' */
  ruler(len, from, to, step, x, y, z, o = {}) {
    const up = o.ax === 'y',
      W = o.w || 0.22,
      g = this.grp(x, y, z, o);
    if (up) g.rotation.z = Math.PI / 2;
    this.box(len + 0.08, W + 0.02, 0.035, o.m || 'alu', 0, 0, -0.022, { p: g, r: 0.006 });
    const px = Math.min(2048, Math.max(256, Math.round(len * (this.soft ? 300 : 420)))),
      ph = Math.max(32, Math.round((px * W) / len)),
      s = this.sheet(len, W, px, ph, 0, 0, 0.002, { p: g });
    s.draw((c, w, h) => {
      c.fillStyle = o.bg || '#f7f6f0';
      c.fillRect(0, 0, w, h);
      c.fillStyle = '#16262b';
      const n = Math.round(Math.abs(to - from) / step),
        sg = Math.sign(to - from),
        mj = o.maj || 5;
      for (let i = 0; i <= n; i++) {
        const u = (i / n) * w,
          M = i % mj === 0;
        const th = M ? 3 : 1.6;
        c.fillRect(Math.min(w - th, Math.max(0, u - th / 2)), 0, th, h * (M ? 0.5 : 0.28));
        if (M) {
          const f = Math.round(h * 0.42);
          c.font = `700 ${f}px sans-serif`;
          const s = String(+(from + sg * step * i).toFixed(3));
          c.save();
          c.translate(Math.min(w - f * 0.3 * s.length - 2, Math.max(f * 0.3 * s.length + 2, u)), h * 0.76);
          if (up) {
            c.rotate(Math.PI / 2);
          }
          c.textAlign = 'center';
          c.textBaseline = 'middle';
          c.fillText(s, 0, 0);
          c.restore();
        }
      }
    });
    return g;
  }
  /** sideways wave or water surface: a strip of height f(x) */
  surf(nx, nz, w, d, mat, x, y, z, o = {}) {
    const g = new T.PlaneGeometry(w, d, nx, nz);
    g.rotateX(-Math.PI / 2);
    this.own.push(g);
    const q = this.mesh(g, mat, x, y, z, { ...o, cast: false }),
      p = g.attributes.position;
    q.set = (f) => {
      for (let i = 0; i < p.count; i++) p.setY(i, f(p.getX(i), p.getZ(i)));
      p.needsUpdate = true;
      g.computeVertexNormals();
      return q;
    };
    return q;
  }
  glow(x, y, z, size, color, o = {}) {
    if (!TEX.glow) {
      const c = cv(64, 64),
        q = c.getContext('2d'),
        a = q.createRadialGradient(32, 32, 0, 32, 32, 32);
      a.addColorStop(0, 'rgba(255,255,255,1)');
      a.addColorStop(0.3, 'rgba(255,255,255,.45)');
      a.addColorStop(1, 'rgba(255,255,255,0)');
      q.fillStyle = a;
      q.fillRect(0, 0, 64, 64);
      TEX.glow = new T.CanvasTexture(c);
    }
    const m = new T.SpriteMaterial({ map: TEX.glow, color, transparent: true, depthWrite: false, blending: T.AdditiveBlending, opacity: o.op ?? 1 }),
      q = new T.Sprite(m);
    q.scale.setScalar(size);
    q.userData.glow = 1;
    this.own.push(m);
    return this.put(q, x, y, z, { p: o.p });
  }
  /* handles */
  /** let the learner drag obj to change input key; d: world movement [x,y,z] for +1 unit, or a function of the inputs */
  grab(obj, key, d, o = {}) {
    if (this.ghost) return obj;
    this.grabs.push({ obj, key, d: typeof d === 'function' ? d : () => d, r: o.r || 0.3, at: o.at || [0, 0, 0], go: o.go });
    return obj;
  }
  /** a control knob for a quantity that has no part of its own to drag: lo to hi takes w units of travel */
  turn(key, lo, hi, x, y, z, o = {}) {
    const q = (o.w || 1.3) / (hi - lo);
    return this.grab(this.knob(o.r || 0.075, x, y, z, { p: o.p }), key, o.v ? [0, q, 0] : [q, 0, 0], { go: o.go });
  }
  /** amber finger ring showing where to drag */
  knob(r, x, y, z, o = {}) {
    const g = this.grp(x, y, z, o);
    if (this.soft) this.ball(r, 'amber', 0, 0, 0, { p: g });
    else {
      this.cyl(r, r * 0.92, r * 0.9, 'amber', 0, 0, 0, { p: g, ax: 'z' });
      this.cyl(r * 0.6, r * 0.6, r * 1.1, 'alu', 0, 0, 0, { p: g, ax: 'z' });
    }
    const ring = this.tor(r * 1.55, r * 0.1, 'amber', 0, 0, 0, { p: g, cast: false, mo: { glow: 0.5 } });
    ring.userData.nofit = 1;
    return g;
  }
  /* common furniture */
  table(w, d, o = {}) {
    const y = o.y ?? 0;
    this.box(w, 0.14, d, o.top || 'oak', o.x || 0, y - 0.07, o.z || 0, { r: 0.04, cast: false });
    this.box(w * 0.94, 0.16, d * 0.9, 'tealD', o.x || 0, y - 0.22, o.z || 0, { cast: false });
    for (const a of [-1, 1])
      for (const b of [-1, 1])
        this.cyl(0.07, 0.05, o.leg || 1.4, 'alu', (o.x || 0) + a * (w / 2 - 0.22), y - 0.3 - (o.leg || 1.4) / 2, (o.z || 0) + b * (d / 2 - 0.2));
    return this;
  }
  post(x, z, h, o = {}) {
    this.cyl(0.2, 0.24, 0.09, 'iron', x, (o.y || 0) + 0.045, z);
    return this.cyl(0.045, 0.045, h, 'alu', x, (o.y || 0) + h / 2, z);
  }
  person(x, y, z, o = {}) {
    /* jointed test mannequin, about h tall */ const h = o.h || 1.2,
      g = this.grp(x, y, z, o),
      k = h / 1.2,
      C = o.cloth || 'cloth',
      B = (r, l, m, a, b, c, q = {}) => {
        const u = this.mesh(
          this.geo(`cap${r * k},${l * k}`, () => new T.CapsuleGeometry(r * k, l * k, 5, this.seg(14))),
          m,
          a * k,
          b * k,
          c * k,
          { ...q, p: q.p || g },
        );
        return u;
      };
    const legs = [-1, 1].map((s) => {
      const q = this.grp(s * 0.085 * k, 0.5 * k, 0, { p: g });
      B(0.07, 0.3, o.trousers || 'ink', 0, -0.22, 0, { p: q });
      this.box(0.12 * k, 0.08 * k, 0.24 * k, o.shoe || 'dark', 0, -0.455 * k, 0.04 * k, { p: q });
      this.ball(0.076 * k, 'dark', 0, 0, 0, { p: q, seg: 20 });
      return q;
    });
    B(0.155, 0.24, C, 0, 0.7, 0);
    const arms = [-1, 1].map((s) => {
      const q = this.grp(s * 0.19 * k, 0.86 * k, 0, { p: g });
      B(0.052, 0.26, C, 0, -0.16, 0, { p: q });
      this.ball(0.055 * k, 'white', 0, -0.36 * k, 0, { p: q });
      this.ball(0.066 * k, 'dark', 0, 0, 0, { p: q, seg: 20 });
      return q;
    });
    this.cyl(0.05 * k, 0.05 * k, 0.12 * k, 'dark', 0, 0.94 * k, 0, { p: g });
    this.box(0.2 * k, 0.05 * k, 0.33 * k, 'dark', 0, 0.55 * k, 0, { p: g, s: [1.2, 1, 0.8] });
    const head = this.ball(0.135 * k, 'white', 0, 1.09 * k, 0, { p: g, s: [0.92, 1.1, 1] });
    this.tor(0.128 * k, 0.012 * k, 'dark', 0, 1.1 * k, 0, { p: g, ax: 'y', cast: false, s: [0.95, 1, 1.02] });
    for (const s of [-1, 1]) this.cyl(0.03 * k, 0.03 * k, 0.02 * k, 'amber', s * 0.122 * k, 1.09 * k, 0, { p: g, ax: 'x', seg: 18 });
    g.legs = legs;
    g.arms = arms;
    g.head = head;
    return g;
  }
  finish() {
    if (this.ghost) {
      const mark = (o, on) => {
        on = on || !!o.userData.tag;
        if (o.isMesh && !on) o.visible = false;
        o.castShadow = o.receiveShadow = false;
        o.children.forEach((c) => mark(c, on));
      };
      mark(this.g, false);
    }
    return this;
  }
  dispose() {
    this.g.removeFromParent();
    this.g.traverse((o) => {
      o.geometry?.dispose();
      if (o.isInstancedMesh) o.dispose();
    });
    for (const g of this.geos.values()) g.dispose();
    for (const m of this.mats.values()) m.dispose();
    for (const o of this.own) o.dispose?.();
    this.gm?.dispose();
    this.geos.clear();
    this.mats.clear();
    this.own = [];
    this.grabs = [];
  }
}
Kit.lang = (p) => p[0];
