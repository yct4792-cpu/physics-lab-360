/* The science centre as a place: ten bays, a hundred plinths, a cart on rails. Walk with the stick or keys, or tap to travel. */
import * as T from 'three';
import { $, el, icon, toast, sheet } from './dom.js';
import { T as tx, H } from '../core/i18n.js';
import * as store from '../core/store.js';
import { Kit } from '../core/kit.js';
import { TONES, sea } from '../worlds/sets.js';
import { MODELS, RIGS, have, need } from '../cases/pack.js';
import { Station } from '../core/station.js';
import { TITLES, WORLDS } from '../locales/heads.js';
const HALF = Math.PI / 2,
  A = 4.6,
  DEEP = 9.1,
  LONG = 26,
  EYE = 1.62,
  clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const bay = (w) => (w <= 5 ? { s: -1, z: 20 - (w - 1) * 10 } : { s: 1, z: -20 + (w - 6) * 10 }); /* the rail passes 1 to 10 in order */
const spot = (n) => {
  const k = (n - 1) % 10;
  return k < 3 ? [-4.35, 1.6 + k * 1.95, 1] : k < 7 ? [-2.7 + (k - 3) * 1.8, 8.4, 0] : [4.35, 5.5 - (k - 7) * 1.95, -1];
};
export const place = (n) => {
  const w = Math.ceil(n / 10),
    b = bay(w),
    [u, d, f] = spot(n);
  return { w, x: b.s * (A + d), z: b.z + u * -b.s, face: f ? [0, 0, f * -b.s] : [-b.s, 0, 0] };
};
const P = Array.from({ length: 100 }, (_, k) => place(k + 1)),
  TABLES = Array.from({ length: 10 }, (_, k) => {
    const b = bay(k + 1);
    return { x: b.s * (A + 4), z: b.z };
  });
/* rail: a long rounded loop */
const RX = 2.7,
  RZ = 21.5,
  LOOP = 4 * (RZ - RX) + 2 * Math.PI * RX;
const rail = (q) => {
  q = ((q % LOOP) + LOOP) % LOOP;
  const L = 2 * (RZ - RX),
    C = Math.PI * RX;
  if (q < L) return [-RX, RZ - RX - q, 0];
  q -= L;
  if (q < C) {
    const a = q / RX;
    return [-Math.cos(a) * RX, -(RZ - RX) - Math.sin(a) * RX, a];
  }
  q -= C;
  if (q < L) return [RX, -(RZ - RX) + q, Math.PI];
  q -= L;
  const a = q / RX;
  return [Math.cos(a) * RX, RZ - RX + Math.sin(a) * RX, Math.PI + a];
};
export class Walk {
  constructor(app) {
    this.app = app;
    this.x = 0;
    this.z = 25;
    this.yaw = 0;
    this.pitch = 0;
    this.mx = this.mz = 0;
    this.keys = new Set();
    this.v = new T.Vector3();
  }
  mount(root) {
    const s = this.app.stage;
    this.root = root;
    this.near = 0;
    s.setGhost(null);
    s.unload();
    document.title = tx(['Museum walk', '漫步科学馆']) + ' · Physics Lab 360';
    s.name(tx(['3D view of the science centre', '科学中心3D画面']));
    root.innerHTML = `<div class="ex3"><div class="slot"></div><div class="hd"><button class="ib" data-x="out" aria-label="${tx(['Back to the list', '返回列表'])}">${icon('back')}</button><h1 class="ttl"><span class="nm"></span></h1><button class="ib" data-x="map" aria-label="${tx(['Choose a bay', '选择展区'])}">${icon('list')}</button><button class="ib" data-x="ride" aria-pressed="false" aria-label="${tx(['Ride the cart', '坐小车'])}">${icon('cart')}</button></div><div class="near" aria-live="polite"></div><div class="joy" aria-hidden="true"><i></i></div></div>`;
    this.box = $('.ex3', root);
    $('.slot', root).replaceWith(this.app.host);
    this.app.host.hidden = false;
    s.setInset({ top: 0, bottom: 0, left: 0, right: 0 });
    s.resize(true);
    this.build();
    this.bind();
    this.sign();
    this.hint();
  }
  hint() {
    if (this.told) return;
    this.told = 1;
    toast(H(['Tap a plinth or the floor to walk there. Drag to look around.', '点展台或地面走过去，拖动可环顾四周。']), 4200);
  }
  build() {
    const s = this.app.stage,
      K = (this.K = new Kit({ low: s.o.preset === 'battery', fine: 0.8 })),
      sc = (this.scene = new T.Scene());
    this.mark = s.R;
    this.cam = new T.PerspectiveCamera(62, s.w / s.h, 0.08, 90);
    this.cam.rotation.order = 'YXZ';
    const t = TONES[1];
    sc.background = new T.Color('#bfe0e8');
    sc.fog = new T.Fog('#cfe3e2', 26, 74);
    sc.environment = s.R.env(1, t);
    sc.environmentIntensity = 0.6;
    const sun = new T.DirectionalLight('#fff0d4', 2.3);
    sun.position.set(8, 16, 12);
    sc.add(sun, new T.HemisphereLight('#eaf6fa', '#b99a72', 0.5));
    K.mesh(new T.PlaneGeometry(2 * (A + DEEP), 2 * LONG + 8), 'lime', 0, 0, 0, { rx: -HALF, cast: false, mo: { rough: 0.5 } });
    K.box(2 * A - 1.2, 0.012, 2 * LONG + 4, K.m('cream', { rough: 0.4 }), 0, 0.003, 0, { r: 0, cast: false });
    for (const z of [-LONG - 3, LONG + 3]) {
      const c = new T.CanvasTexture(sea());
      c.colorSpace = T.SRGBColorSpace;
      const m = new T.MeshBasicMaterial({ map: c, toneMapped: false });
      K.own.push(c, m);
      K.mesh(new T.PlaneGeometry(34, 13), m, 0, 5.2, z + Math.sign(z) * 4, { ry: z < 0 ? 0 : Math.PI, cast: false });
      for (let k = -4; k <= 4; k++) K.box(0.12, 7, 0.2, 'dark', k * 3, 3.5, z, { cast: false });
      K.box(27, 0.16, 0.2, 'dark', 0, 3.4, z, { cast: false });
      K.box(27, 0.5, 0.3, 'tealD', 0, 0.25, z, { cast: false });
    }
    const beams = K.dots(22, 0.1, 'alu', { box: [2 * (A + DEEP) + 0.4, 0.22, 0.22] }),
      pur = K.dots(8, 0.1, 'alu', { box: [0.12, 0.12, 2 * LONG + 6] });
    for (let k = 0; k < 11; k++) beams.at(k, 0, 6.6, -25 + k * 5);
    for (let k = 0; k < 7; k++) pur.at(k, -12 + k * 4, 6.75, 0);
    /* glazed roof */ K.mesh(new T.PlaneGeometry(2 * (A + DEEP), 2 * LONG + 6), K.m('white', { op: 0.22 }), 0, 6.9, 0, { rx: HALF, cast: false });
    const at = new T.TextureLoader().load('pics/atlas.webp', undefined, undefined, () => {
      this.noPics = 1;
    });
    at.colorSpace = T.SRGBColorSpace;
    at.anisotropy = 4;
    K.own.push(at);
    const pos = [],
      uv = [],
      idx = [],
      base = K.dots(100, 0.1, 'cedar', { box: [1.34, 0.72, 0.98] }),
      fr = K.dots(100, 0.1, 'oak', { box: [1.5, 1.5, 0.07] }),
      sh = K.dots(100, 0.1, K.m('black', { op: 0.16 }), { box: [1.7, 0.006, 1.4] });
    P.forEach((p, k) => {
      const ry = Math.atan2(p.face[0], p.face[2]),
        y = 1.62,
        bx = p.x + p.face[0] * 0.42,
        bz = p.z + p.face[2] * 0.42;
      base.at(k, bx, 0.36, bz, 1, ry);
      fr.at(k, p.x, y, p.z, 1, ry);
      sh.at(k, bx, 0.014, bz, 1, ry);
      const c = Math.cos(ry),
        q = Math.sin(ry),
        S = 204 / 2048,
        u = (k % 10) * S,
        v = 1 - (Math.floor(k / 10) + 1) * S;
      for (const [a, b] of [
        [-1, -1],
        [1, -1],
        [1, 1],
        [-1, 1],
      ]) {
        pos.push(p.x + a * 0.69 * c + q * 0.042, y + b * 0.69, p.z - a * 0.69 * q + c * 0.042);
        uv.push(u + (a > 0 ? S : 0), v + (b > 0 ? S : 0));
      }
      idx.push(k * 4, k * 4 + 1, k * 4 + 2, k * 4, k * 4 + 2, k * 4 + 3);
    });
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
    g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
    g.setIndex(idx);
    const pm = new T.MeshBasicMaterial({ map: at, toneMapped: false });
    K.own.push(g, pm);
    K.g.add(new T.Mesh(g, pm));
    this.pg = g;
    this.p0 = pos.slice();
    this.hid = 0;
    this.ticks = K.dots(100, 0.12, K.m('green', { glow: 0.5 }));
    P.forEach((p, n) => (store.done(n + 1) ? this.ticks.at(n, p.x, 2.56, p.z) : 0));
    this.names = [];
    for (let w = 1; w <= 10; w++) {
      const b = bay(w),
        t = TONES[w],
        x = b.s * (A + DEEP),
        cx = b.s * (A + DEEP / 2 + 0.2),
        wall = K.m('white', { color: t.wall, rough: 0.85 });
      K.box(0.2, 4.6, 9.8, wall, x, 2.3, b.z, { cast: false });
      for (const q of w % 5 === 1 ? [5, -5] : [b.s < 0 ? -5 : 5]) K.box(DEEP - 0.3, 3.4, 0.18, wall, cx, 1.7, b.z + q, { cast: false });
      K.box(0.24, 0.34, 9.8, K.m('white', { color: t.accent }), x - b.s * 0.02, 4.5, b.z, { cast: false });
      K.cyl(3.1, 3.1, 0.02, K.m('white', { color: t.wall, rough: 0.7 }), TABLES[w - 1].x, 0.008, b.z, { cast: false, seg: 48 });
      K.tor(3.1, 0.03, K.m('white', { color: t.accent }), TABLES[w - 1].x, 0.02, b.z, { ax: 'y', cast: false });
      K.cyl(1.5, 1.4, 0.1, 'oak', TABLES[w - 1].x, 0.66, b.z, { cast: false, seg: 48 });
      K.cyl(0.5, 0.8, 0.62, 'tealD', TABLES[w - 1].x, 0.31, b.z, { cast: false });
      for (const q of [-4.9, 4.9]) K.cyl(0.13, 0.15, 6.6, 'white', b.s * (A - 0.1), 3.3, b.z + q, { cast: false });
      const s = K.txt(`${w}  ${Kit.lang(WORLDS[w])}`, b.s * (A - 0.3), 3.75, b.z, 0.42, { deep: 1 });
      this.names.push(s);
    }
    /* rails and cart */
    const M = 220,
      L = K.path(M + 2, 0.025, 'steel'),
      Rr = K.path(M + 2, 0.025, 'steel'),
      off = (d) => (k) => {
        const [x, z, a] = rail((k / M) * LOOP);
        return [x + Math.cos(a) * d, 0.06, z - Math.sin(a) * d];
      };
    L.set(off(-0.3), M + 1);
    Rr.set(off(0.3), M + 1);
    const tie = K.dots(150, 0.1, 'cedar', { box: [0.86, 0.04, 0.14] });
    for (let k = 0; k < 150; k++) {
      const [x, z, a] = rail((k / 150) * LOOP);
      tie.at(k, x, 0.03, z, 1, a);
    }
    const c = (this.cart = K.grp(0, 0, 0));
    K.box(0.86, 0.1, 1.5, 'dark', 0, 0.22, 0, { p: c });
    K.box(0.9, 0.34, 0.08, 'red', 0, 0.44, -0.74, { p: c });
    for (const q of [-0.44, 0.44]) K.box(0.06, 0.3, 1.5, 'red', q, 0.42, 0, { p: c });
    K.box(0.8, 0.12, 0.4, 'felt', 0, 0.5, 0.45, { p: c });
    K.box(0.8, 0.5, 0.08, 'red', 0, 0.7, 0.7, { p: c });
    for (const q of [-0.3, 0.3]) for (const z of [-0.5, 0.5]) K.cyl(0.12, 0.12, 0.06, 'iron', q, 0.13, z, { p: c, ax: 'x' });
    K.cyl(0.025, 0.025, 0.8, 'brass', 0, 0.72, -0.55, { p: c, ax: 'x' });
    this.q = this.q || 6;
    for (const [x, z, r, col] of [
      [1, 9, 0.6, 'amber'],
      [-0.6, -8, 2.4, 'teal'],
      [0.7, -17, -0.8, 'purple'],
      [-1, 17.5, 2.9, 'red'],
    ])
      K.person(x, 0, z, { h: 1.55, cloth: col, ry: r });
    this.dot = K.tor(0.32, 0.035, K.m('amber', { glow: 1.2 }), 0, 0.03, 0, { ax: 'y', cast: false });
    this.dot.visible = false;
    sc.add(K.g);
    this.lang = 0;
  }
  /* the nearest experiment runs on the round table of its bay */
  live(n, on) {
    const id = n + (on ? 0.5 : 0);
    if (this.id === id) return;
    this.id = id;
    this.n = n;
    const a = this.pg.attributes.position,
      hide = (k, off) => {
        for (let j = 0; j < 4; j++) a.setY(k * 4 + j, off ? -5 : this.p0[k * 12 + j * 3 + 1]);
        a.needsUpdate = true;
      };
    if (this.hid) hide(this.hid - 1, 0);
    this.hid = on ? n : 0;
    if (on) hide(n - 1, 1);
    this.lk?.dispose();
    this.lk = null;
    if (!n) return;
    const g0 = Math.ceil(n / 10);
    if (!have(g0)) {
      /* the picture stays until the gallery has arrived */
      if (this.hid) hide(this.hid - 1, 0);
      this.hid = 0;
      this.id = 0;
      if (this.asked !== g0) {
        this.asked = g0;
        need(g0).catch(() => {}).finally(() => (this.asked = 0));
      }
      return;
    }
    const st = (this.st = new Station(MODELS[n])),
      K = (this.lk = new Kit({ low: true })),
      r = RIGS[n],
      v = r.v,
      w = Math.ceil(n / 10),
      b = bay(w),
      t = TABLES[w - 1];
    this.up = r.b(K, st.i, st.m);
    K.finish();
    for (const q of K.texts) q.scale.multiplyScalar(0.8);
    K.g.traverse((o) => o.layers.mask !== 1 && (o.visible = false));
    const k = (on ? 1.28 : 2.05) / Math.max(v.s[0], v.s[1] * (on ? 0.95 : 0.9), 3),
      p = P[n - 1];
    K.g.scale.setScalar(k);
    K.g.rotation.y = on
      ? Math.atan2(p.face[0], p.face[2]) - (((v.az || 0) * Math.PI) / 180) * 0.4
      : -b.s * HALF - (((v.az || 0) * Math.PI) / 180) * 0.5;
    const o = new T.Vector3(-v.c[0] * k, 0, 0).applyAxisAngle(new T.Vector3(0, 1, 0), K.g.rotation.y);
    on ? K.g.position.set(p.x + p.face[0] * 0.42 + o.x, 0.725, p.z + p.face[2] * 0.42 + o.z) : K.g.position.set(t.x + o.x, 0.715, t.z + o.z);
    K.g.traverse((o) => {
      o.castShadow = o.receiveShadow = false;
    });
    this.scene.add(K.g);
    st.play();
    this.after = 0;
  }
  sign() {
    const w = this.w || 0;
    $('.hd .nm', this.root).innerHTML = w ? `<b>${w}</b> ${H(WORLDS[w])}` : H(['The science centre', '科学中心']);
  }
  card(n) {
    this.near = n;
    const b = $('.near', this.root);
    if (!b) return;
    b.innerHTML = n ? `<button class="go" data-open="${n}">${String(n).padStart(3, '0')} ${H(TITLES[n])} · ${H(['Open', '打开'])}</button>` : '';
  }
  bind() {
    const c = this.app.stage.canvas,
      B = this.box;
    let d = null;
    this.off?.();
    const H1 = [
      [
        c,
        'pointerdown',
        (e) => {
          d = { id: e.pointerId, x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, t: performance.now() };
        },
      ],
      [
        c,
        'pointermove',
        (e) => {
          if (!d || e.pointerId !== d.id) return;
          this.yaw += (e.clientX - d.x) * 0.0052;
          this.pitch = clamp(this.pitch + (e.clientY - d.y) * 0.004, -0.9, 0.7);
          d.x = e.clientX;
          d.y = e.clientY;
          if (Math.hypot(d.x - d.x0, d.y - d.y0) > 10) this.turn = null;
        },
      ],
      [
        c,
        'pointerup',
        (e) => {
          if (d && Math.hypot(e.clientX - d.x0, e.clientY - d.y0) < 9 && performance.now() - d.t < 500) this.tap(e);
          d = null;
        },
      ],
      [c, 'pointercancel', () => (d = null)],
    ];
    for (const [o, n, f] of H1) o.addEventListener(n, f);
    this.off = () => {
      for (const [o, n, f] of H1) o.removeEventListener(n, f);
    };
    const j = $('.joy', B),
      kn = $('i', j);
    let ji = null;
    const mv = (e) => {
      const r = j.getBoundingClientRect();
      let x = (e.clientX - r.left - r.width / 2) / (r.width / 2),
        y = (e.clientY - r.top - r.height / 2) / (r.height / 2);
      const l = Math.hypot(x, y);
      if (l > 1) {
        x /= l;
        y /= l;
      }
      this.mx = x;
      this.mz = y;
      kn.style.transform = `translate(${x * 38}px,${y * 38}px)`;
      this.route = null;
    };
    j.onpointerdown = (e) => {
      ji = e.pointerId;
      j.setPointerCapture(ji);
      this.ride(false);
      mv(e);
    };
    j.onpointermove = (e) => {
      if (e.pointerId === ji) mv(e);
    };
    j.onpointerup = j.onpointercancel = () => {
      ji = null;
      this.mx = this.mz = 0;
      kn.style.transform = '';
    };
    B.onclick = (e) => {
      const o = e.target.closest('[data-open]');
      if (o) return this.app.openLab(+o.dataset.open);
      const x = e.target.closest('[data-x]')?.dataset.x;
      if (x === 'out') this.app.go('explore');
      if (x === 'map') this.map();
      if (x === 'ride') this.ride(!this.riding);
    };
  }
  map() {
    const s = sheet(
      `<header><h2>${H(['Where to?', '去哪里？'])}</h2><button class="ib" data-close aria-label="${tx(['Close', '关闭'])}">${icon('x')}</button></header><div class="bays2">${WORLDS.slice(
        1,
      )
        .map(
          (n, k) => `<button data-b="${k + 1}"${k ? '' : ' data-first'}><b>${k + 1}</b><span>${H(n)}</span><i>${store.doneIn(k + 1)}/10</i></button>`,
        )
        .join('')}</div>`,
      { label: tx(['Choose a bay', '选择展区']) },
    );
    s.d.addEventListener('click', (e) => {
      const b = e.target.closest('[data-b]');
      if (b) {
        s.close();
        const w = +b.dataset.b,
          q = bay(w);
        this.travel(q.s * (A - 1.2), q.z, [q.s * 9, q.z]);
      }
    });
  }
  ride(on) {
    this.riding = on;
    this.route = null;
    $('[data-x="ride"]', this.box)?.setAttribute('aria-pressed', !!on);
    if (on) {
      let best = 0,
        bd = 1e9;
      for (let k = 0; k < 200; k++) {
        const [x, z] = rail((k / 200) * LOOP),
          d = Math.hypot(x - this.x, z - this.z);
        if (d < bd) {
          bd = d;
          best = (k / 200) * LOOP;
        }
      }
      this.q = best;
      this.look = 0;
      this.pitch = 0;
    }
  }
  tap(e) {
    const r = this.app.stage.canvas.getBoundingClientRect();
    const ray = new T.Raycaster();
    ray.setFromCamera(new T.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, 1 - ((e.clientY - r.top) / r.height) * 2), this.cam);
    const o = ray.ray.origin,
      d = ray.ray.direction;
    let hit = null,
      bt = 22;
    P.forEach((p, k) => {
      const nx = p.face[0],
        nz = p.face[2],
        den = d.x * nx + d.z * nz;
      if (Math.abs(den) < 1e-3) return;
      const t = ((p.x - o.x) * nx + (p.z - o.z) * nz) / den;
      if (t < 0.2 || t > bt) return;
      const x = o.x + d.x * t,
        y = o.y + d.y * t,
        z = o.z + d.z * t;
      if (y > 0 && y < 2.4 && Math.abs((x - p.x) * nz) + Math.abs((z - p.z) * nx) < 0.8) {
        bt = t;
        hit = k + 1;
      }
    });
    if (hit) {
      if (hit === this.near) return this.app.openLab(hit);
      this.ride(false);
      return this.travel(...this.front(hit));
    }
    if (d.y < -0.02) {
      const t = -o.y / d.y;
      if (t < 30) {
        this.ride(false);
        this.travel(o.x + d.x * t, o.z + d.z * t);
      }
    }
  }
  /** way points that keep to the open floor: out of a bay beside its table, along the aisle, into the next bay */
  travel(x, z, face) {
    this.ride(false);
    [x, z] = this.free(x, z);
    if (!store.data.set.motion) {
      this.x = x;
      this.z = z;
      if (face) this.yaw = Math.atan2(-(face[0] - x), -(face[1] - z));
      this.pitch = 0;
      return;
    }
    const inBay = (x, z) => (Math.abs(x) > A - 0.2 ? clamp(Math.round((20 - z) / 10), 0, 4) : -1),
      zb = (k) => 20 - k * 10,
      a = inBay(this.x, this.z),
      b = inBay(x, z),
      same = a >= 0 && a === b && Math.sign(this.x) === Math.sign(x),
      r = [];
    const side = (x, z, k) => {
      const u = z - zb(k);
      return zb(k) + (Math.abs(u) < 1.2 ? 2.45 * (Math.sign(u) || 1) : Math.sign(u) * 2.45);
    };
    if (same) {
      const t = { x: Math.sign(x) * (A + 4), z: zb(a) };
      const dx = x - this.x,
        dz = z - this.z,
        L = Math.hypot(dx, dz) || 1,
        k = clamp(((t.x - this.x) * dx + (t.z - this.z) * dz) / L / L, 0, 1),
        cx = this.x + dx * k - t.x,
        cz = this.z + dz * k - t.z,
        c = Math.hypot(cx, cz);
      if (c < 2) {
        const q = c < 0.05 ? [0, 1] : [cx / c, cz / c];
        r.push([t.x + q[0] * 2.4, t.z + q[1] * 2.4]);
      }
    } else {
      if (a >= 0) {
        const s = Math.sign(this.x),
          zz = side(this.x, this.z, a);
        if (Math.abs(this.x) > A + 2.2) r.push([s * (A + 4), zz]);
        r.push([s * (A - 0.9), zz]);
      }
      if (b >= 0) {
        const s = Math.sign(x),
          zz = side(x, z, b);
        r.push([s * (A - 0.9), zz]);
        if (Math.abs(x) > A + 2.2) r.push([s * (A + 4), zz]);
      }
    }
    r.push([x, z]);
    this.route = r;
    this.end = face || null;
    this.dot.position.set(x, 0.03, z);
    this.dot.visible = true;
  }
  front(n) {
    const p = P[n - 1];
    return [p.x + p.face[0] * 2.3, p.z + p.face[2] * 2.3, [p.x, p.z]];
  }
  obst() {
    return [...TABLES.map((t) => ({ ...t, r: 1.75 })), ...P.map((p) => ({ x: p.x, z: p.z, r: 0.5 }))];
  }
  /** nearest free floor point */
  free(x, z) {
    x = clamp(x, -(A + DEEP - 0.7), A + DEEP - 0.7);
    z = clamp(z, -LONG - 1, LONG + 1);
    for (let k = 0; k < 4; k++) {
      for (const t of TABLES) {
        const d = Math.hypot(x - t.x, z - t.z);
        if (d < 1.95) {
          const q = d < 0.01 ? [0, 1] : [(x - t.x) / d, (z - t.z) / d];
          x = t.x + q[0] * 1.95;
          z = t.z + q[1] * 1.95;
        }
      }
      for (const p of P) {
        const nx = p.face[0],
          nz = p.face[2],
          u = (x - p.x) * nx + (z - p.z) * nz - 0.42,
          v = (x - p.x) * nz - (z - p.z) * nx;
        if (Math.abs(u) < 0.82 && Math.abs(v) < 1.02) {
          const du = 0.82 - u,
            dv = 1.02 - Math.abs(v);
          if (du < dv || k > 1) {
            x += nx * du;
            z += nz * du;
          } else {
            const s = Math.sign(v) || 1;
            x += nz * s * dv;
            z -= nx * s * dv;
          }
        }
      }
      if (Math.abs(x) > A - 0.05) for (let j = -25; j <= 25; j += 10) if (Math.abs(z - j) < 0.45) z = j + 0.45 * (z > j ? 1 : z < j ? -1 : 1);
    }
    return [clamp(x, -(A + DEEP - 0.55), A + DEEP - 0.55), clamp(z, -LONG - 1.4, LONG + 1.4)];
  }
  frame(dt) {
    const s = this.app.stage;
    if (s.soft) {
      if (this.scene) {
        this.drop();
        this.mount(this.root);
      }
      return;
    }
    if (!this.scene) return;
    s.resize();
    if (this.asp !== s.w / s.h) {
      this.asp = this.cam.aspect = s.w / s.h;
      this.cam.fov = this.asp < 1 ? 66 : 54;
      this.cam.updateProjectionMatrix();
    }
    if (this.riding) {
      this.q += dt * 1.9;
      const [x, z, a] = rail(this.q);
      this.x = x;
      this.z = z;
      const b = x < 0 && Math.abs(z) < RZ - RX ? 0.75 : x > 0 && Math.abs(z) < RZ - RX ? 0.75 : 0;
      this.look = (this.look || 0) + (b - (this.look || 0)) * Math.min(1, dt * 1.6);
      if (!this.free0) this.yaw += this.wrap(a + this.look - this.yaw) * Math.min(1, dt * 2.4);
    } else {
      let mx = this.mx,
        mz = this.mz;
      for (const [k, x, z] of [
        ['w', 0, -1],
        ['arrowup', 0, -1],
        ['s', 0, 1],
        ['arrowdown', 0, 1],
        ['a', -1, 0],
        ['d', 1, 0],
      ])
        if (this.keys.has(k)) {
          mx += x;
          mz += z;
        }
      if (this.keys.has('arrowleft') || this.keys.has('q')) this.yaw += dt * 1.8;
      if (this.keys.has('arrowright') || this.keys.has('e')) this.yaw -= dt * 1.8;
      if (mx || mz) {
        this.route = null;
        this.dot.visible = false;
        const l = Math.max(1, Math.hypot(mx, mz)),
          v = (3.6 * dt) / l,
          c = Math.cos(this.yaw),
          q = Math.sin(this.yaw);
        [this.x, this.z] = this.free(this.x + (mx * c + mz * q) * v, this.z + (-mx * q + mz * c) * v);
      } else if (this.route) {
        const [x, z] = this.route[0],
          dx = x - this.x,
          dz = z - this.z,
          L = Math.hypot(dx, dz),
          v = (this.route.length > 1 || L > 1.5 ? 6 : 3.4) * dt;
        if (L < v + 0.02) {
          this.x = x;
          this.z = z;
          this.route.shift();
          if (!this.route.length) {
            this.route = null;
            this.dot.visible = false;
            if (this.end) this.turn = Math.atan2(-(this.end[0] - x), -(this.end[1] - z));
          }
        } else {
          this.x += (dx / L) * v;
          this.z += (dz / L) * v;
          if (L > 0.4) this.yaw += this.wrap(Math.atan2(-dx, -dz) - this.yaw) * Math.min(1, dt * 5);
          this.pitch *= 1 - Math.min(1, dt * 3);
        }
      }
      if (this.turn != null && !this.route) {
        const d = this.wrap(this.turn - this.yaw);
        this.yaw += d * Math.min(1, dt * 6);
        if (Math.abs(d) < 0.01) this.turn = null;
      }
    }
    const [cx, cz, ca] = rail(this.q);
    this.cart.position.set(cx, 0.02, cz);
    this.cart.rotation.y = ca;
    const eye = this.riding ? 1.3 : EYE;
    this.cam.position.set(this.x, eye, this.z);
    if (this.riding) {
      this.cam.position.x += Math.sin(ca) * 0.3;
      this.cam.position.z += Math.cos(ca) * 0.3;
    }
    this.cam.rotation.set(this.pitch, this.yaw, 0);
    /* which bay, which plinth */
    let w = 0;
    if (Math.abs(this.z) < 25) {
      const k = clamp(Math.round((20 - this.z) / 10), 0, 4),
        left = this.x < -A + 1.4 || (Math.abs(this.x) < A && Math.sin(this.yaw) > 0.25),
        right = this.x > A - 1.4 || (Math.abs(this.x) < A && Math.sin(this.yaw) < -0.25);
      w = left ? k + 1 : right ? 10 - k : 0;
    }
    if (w !== this.w) {
      this.w = w;
      this.sign();
    }
    let n = 0,
      bd = 3;
    if (!this.riding && Math.abs(this.x) > A - 0.5)
      P.forEach((p, k) => {
        const d = Math.hypot(p.x - this.x, p.z - this.z),
          f = ((p.x - this.x) * -Math.sin(this.yaw) + (p.z - this.z) * -Math.cos(this.yaw)) / (d || 1);
        if (f > 0.55 && d < bd) {
          bd = d;
          n = k + 1;
        }
      });
    if (n !== this.near) this.card(n);
    const want = n ? n + 0.5 : w ? w * 10 - 9 : this.want || 0;
    if (want !== this.want) {
      this.want = want;
      this.since = 0;
    } else if ((this.since += dt) > 0.35) this.live(Math.floor(want), want % 1 > 0);
    if (this.lk) {
      const st = this.st;
      st.step(Math.min(dt, 0.05));
      if (!st.on) {
        this.after += dt;
        if (this.after > 2.2) {
          st.t = 0;
          st.play();
          this.after = 0;
        }
      }
      this.clock = (this.clock || 0) + dt;
      this.up(st.state(), st.i, {
        t: st.t,
        T: st.T,
        k: st.T ? st.t / st.T : 0,
        done: st.done,
        on: st.on,
        dt,
        clock: this.clock,
        live: st.t + this.after,
        r: st.result,
      });
    }
    for (const q of this.names) {
      const d = Math.hypot(q.position.x - this.x, q.position.z - this.z);
      q.visible = d < 19 && d > 6.2;
    }
    s.R.begin?.();
    s.R.render(this.scene, this.cam);
    s.R.end?.();
  }
  wrap(a) {
    while (a > Math.PI) a -= 2 * Math.PI;
    while (a < -Math.PI) a += 2 * Math.PI;
    return a;
  }
  key(e, down) {
    if (!down) {
      this.keys.delete(e.key.toLowerCase());
      return;
    }
    const k = e.key.toLowerCase();
    if (k === 'enter' && this.near && !e.target.closest?.('button')) return this.app.openLab(this.near);
    if (k === 'escape') return this.ride(false);
    if (['w', 'a', 's', 'd', 'q', 'e', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(k)) {
      e.preventDefault();
      if (this.riding) this.ride(false);
      this.keys.add(k);
    }
  }
  drop() {
    this.off?.();
    this.off = null;
    this.lk?.dispose();
    this.lk = null;
    this.n = this.id = this.want = 0;
    this.K?.dispose();
    this.K = null;
    this.scene = null;
    this.asp = 0;
  }
  leave() {
    this.drop();
    this.keys.clear();
    this.mx = this.mz = 0;
    this.route = null;
    this.riding = false;
    this.w = -1;
    this.near = 0;
    const s = this.app.stage;
    if (s.R?.r) s.R.r.renderLists?.dispose?.();
  }
}
addEventListener('keyup', (e) => window.PL360?.walk?.key(e, false));
addEventListener('blur', () => window.PL360?.walk?.keys.clear());
