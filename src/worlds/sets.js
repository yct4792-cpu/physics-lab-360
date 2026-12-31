/* The ten laboratories. Every experiment stands on a real bench; each room has its own bench, wall, light and equipment around it.
   Props behind the bench are built from the same equipment library, then merged so a whole room costs a dozen draw calls. */
import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
const cv = (w, h, f) => {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  f(c.getContext('2d'), w, h);
  return c;
};
const rnd = (s) => () => (s = (s * 16807) % 2147483647) / 2147483647;
/* sky/wall/accent also colour the museum walk. sun, si: key light; env: strength of reflections; bench: worktop material */
export const TONES = {
  1: { sky: ['#cfe0e8', '#f4f1ea'], wall: '#e4e2dc', accent: '#1d6f73', sun: '#fff6e8', si: 2.2, env: 0.62, bench: 'epoxy' },
  2: { sky: ['#cdd9dc', '#f1e8d8'], wall: '#d6cfc1', accent: '#a2572c', sun: '#ffeed4', si: 2.6, env: 0.56, bench: 'oak' },
  3: { sky: ['#bcd6e6', '#f8efdc'], wall: '#dcd8cc', accent: '#c67a22', sun: '#fff0d6', si: 2.35, env: 0.62, bench: 'epoxy' },
  4: { sky: ['#d3dde0', '#f0f0ec'], wall: '#cfd4d4', accent: '#d07a1e', sun: '#fff8ec', si: 2.5, env: 0.6, bench: 'resin' },
  5: { sky: ['#a8cfd8', '#e6f2f0'], wall: '#b5cfd2', accent: '#2a6d86', sun: '#f2fcff', si: 2.1, env: 0.66, bench: 'epoxy' },
  6: { sky: ['#4a403a', '#8a7563'], wall: '#7d6b5c', accent: '#b78544', sun: '#ffecd2', si: 3.4, env: 0.85, dark: 1, bench: 'walnut' },
  7: { sky: ['#14161c', '#343843'], wall: '#2b2e38', accent: '#4a4668', sun: '#e4e9ff', si: 1.9, env: 0.55, dark: 1, bench: 'board' },
  8: { sky: ['#26343a', '#51646a'], wall: '#46565b', accent: '#d59a3a', sun: '#fff2de', si: 3, env: 0.75, dark: 1, bench: 'mat' },
  9: { sky: ['#3b474e', '#7e8f96'], wall: '#6f7f86', accent: '#b56a40', sun: '#fff0da', si: 2.5, env: 0.52, bench: 'resin' },
  10: { sky: ['#7a5a50', '#eac9a2'], wall: '#b99a83', accent: '#c56a34', sun: '#ffecd4', si: 2.15, env: 0.52, bench: 'epoxy' },
};
/** what shiny things see: a photographer's studio with big soft lamps, tinted by the room */
export function envScene(t) {
  const s = new T.Scene(),
    D = t.dark ? 0.5 : 1;
  const add = (c, i, w, h, p, at = [0, 0, 0]) => {
    const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(i), side: T.DoubleSide }));
    m.position.set(...p);
    m.lookAt(...at);
    s.add(m);
  };
  const dome = new T.Mesh(new T.SphereGeometry(20, 32, 20), new T.MeshBasicMaterial({ side: T.BackSide, vertexColors: true })),
    p = dome.geometry.attributes.position,
    c = new Float32Array(p.count * 3),
    up = new T.Color(t.sky[1]),
    mid = new T.Color(t.wall),
    low = new T.Color(t.wall).multiplyScalar(0.28),
    q = new T.Color();
  for (let i = 0; i < p.count; i++) {
    const y = p.getY(i) / 20;
    if (y > 0) q.copy(mid).lerp(up, y).multiplyScalar(0.62 * D);
    else q.copy(mid).multiplyScalar(0.5 * D).lerp(low, Math.min(1, -y * 2.6));
    c.set([q.r, q.g, q.b], i * 3);
  }
  dome.geometry.setAttribute('color', new T.BufferAttribute(c, 3));
  s.add(dome);
  add('#ffffff', 7 * D, 9, 5, [2, 11, 3]);
  add(t.sun, 5.5 * D, 3, 9, [11, 5, 5]);
  add('#ffffff', 3.2 * D, 2.2, 10, [-11, 4, 3]);
  add('#e8f1ff', 2.2 * D, 9, 4, [0, 4, 14]);
  add('#101416', 1, 5, 9, [-9, 2, 9]);
  add('#101416', 1, 4, 9, [8, 2, 11]);
  return s;
}
/* a blurred morning outside the windows */
let seaC = null;
export const sea = () =>
  seaC ||
  (seaC = cv(512, 256, (c, w, h) => {
    const r = rnd(5),
      g = c.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#a9c9da');
    g.addColorStop(0.5, '#e3e9e4');
    g.addColorStop(0.56, '#f3ead6');
    g.addColorStop(0.58, '#a9bfc0');
    g.addColorStop(1, '#7fa0a6');
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
    c.filter = 'blur(7px)';
    for (let i = 0; i < 9; i++) {
      c.fillStyle = 'rgba(255,255,255,.4)';
      c.beginPath();
      c.ellipse(r() * w, 20 + r() * 80, 30 + r() * 60, 8 + r() * 10, 0, 0, 7);
      c.fill();
    }
    for (const [y, a, col, s] of [
      [148, 26, '#a5b9b9', 1],
      [152, 18, '#86a09b', 3.4],
    ]) {
      c.fillStyle = col;
      c.beginPath();
      c.moveTo(0, y + 6);
      for (let x = 0; x <= w; x += 8) c.lineTo(x, y - a * Math.max(0, Math.sin(x / 75 + s) + 0.5 * Math.sin(x / 30 + s * 2) + 0.1));
      c.lineTo(w, y + 6);
      c.fill();
    }
    c.filter = 'none';
  }));
/** joins everything that stands still, one mesh per material */
export function merge(K) {
  const by = new Map(),
    gone = [];
  K.g.updateMatrixWorld(true);
  K.g.traverse((o) => {
    if (!o.isMesh || o.isInstancedMesh || o.userData.sheet || o.userData.solo || o.material.transparent || !o.visible) return;
    const k = o.material.uuid + o.receiveShadow;
    (by.get(k) || by.set(k, []).get(k)).push(o);
    gone.push(o);
  });
  for (const list of by.values()) {
    if (list.length < 2) continue;
    const gs = list.map((o) => {
      let g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone();
      for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k);
      if (!g.attributes.uv) g.setAttribute('uv', new T.BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2));
      return g.applyMatrix4(o.matrixWorld);
    });
    const g = mergeGeometries(gs);
    gs.forEach((q) => q.dispose());
    if (!g) continue;
    K.own.push(g);
    const m = new T.Mesh(g, list[0].material);
    m.castShadow = false;
    m.receiveShadow = list[0].receiveShadow;
    list.forEach((o) => o.removeFromParent());
    K.g.add(m);
  }
}
/* ---------- furniture shared by the rooms ---------- */
const NO = { cast: false };
function windows(K, y0, h, Z, xs, w) {
  const tx = new T.CanvasTexture(sea());
  tx.colorSpace = T.SRGBColorSpace;
  const m = new T.MeshBasicMaterial({ map: tx, fog: false });
  K.own.push(tx, m);
  for (const x of xs) {
    const g = new T.PlaneGeometry(w, h),
      uv = g.attributes.uv;
    K.own.push(g);
    for (let i = 0; i < 4; i++) uv.setXY(i, 0.5 + (x + (uv.getX(i) - 0.5) * w) / 26, uv.getY(i));
    const q = new T.Mesh(g, m);
    q.position.set(x, y0 + h / 2, Z + 0.02);
    K.g.add(q);
    for (const s of [-1, 1]) K.box(0.09, h + 0.18, 0.16, 'alu', x + (s * w) / 2, y0 + h / 2, Z + 0.07, NO);
    K.box(0.05, h, 0.1, 'alu', x, y0 + h / 2, Z + 0.06, NO);
    for (const s of [0, 1]) K.box(w + 0.1, 0.09, 0.16, 'alu', x, y0 + s * h, Z + 0.07, NO);
    K.box(w + 0.3, 0.06, 0.36, 'epoxy', x, y0 - 0.05, Z + 0.16, NO);
  }
}
/** wall cabinet line with a counter at bench height */
function counter(K, Z, W, m, top) {
  const n = Math.round(W / 1.6);
  K.box(W, 0.12, 1.1, top, 0, -0.06, Z + 0.56, { ...NO, r: 0.02 });
  K.box(W, 2.6, 0.9, m, 0, -1.42, Z + 0.46, NO);
  for (let i = 0; i < n; i++) {
    const x = (i - (n - 1) / 2) * 1.6;
    K.box(1.52, 0.5, 0.04, m, x, -0.42, Z + 0.93, NO);
    K.box(0.5, 0.03, 0.05, 'alu', x, -0.36, Z + 0.97, NO);
  }
}
function shelf(K, x, y, z, w, m = 'oak') {
  K.box(w, 0.06, 0.5, m, x, y, z, { ...NO, r: 0.015 });
  for (const s of [-1, 1]) K.box(0.04, 0.26, 0.4, 'iron', x + s * (w / 2 - 0.25), y - 0.16, z, NO);
}
const jar = (K, x, y, z, s, c) => {
  K.cyl(0.16 * s, 0.16 * s, 0.4 * s, c, x, y + 0.2 * s, z, NO);
  K.cyl(0.12 * s, 0.12 * s, 0.08 * s, 'dark', x, y + 0.44 * s, z, NO);
};
const books = (K, x, y, z, n, r) => {
  let u = x;
  for (let i = 0; i < n; i++) {
    const w = 0.07 + r() * 0.07,
      h = 0.42 + r() * 0.2;
    K.box(w, h, 0.34, ['teal', 'cream', 'cedar', 'dark', 'blue', 'amber'][Math.floor(r() * 6)], u + w / 2, y + h / 2, z, { ...NO, r: 0.008 });
    u += w + 0.01;
  }
};
const lampBar = (K, x, y, z, w) => {
  K.box(w, 0.1, 0.3, 'alu', x, y, z, NO);
  K.box(w - 0.1, 0.03, 0.22, 'white', x, y - 0.06, z, { ...NO, mo: { glow: 1.6 } });
  for (const s of [-1, 1]) K.cyl(0.012, 0.012, 3, 'steel', x + s * w * 0.4, y + 1.55, z, NO);
};
/** rack instrument with a screen and knobs, for backgrounds only */
const module = (K, x, y, z, w, h, o = {}) => {
  K.box(w, h, 0.7, o.m || 'dark', x, y + h / 2, z, NO);
  K.box(w - 0.06, h - 0.05, 0.02, o.f || 'alu', x, y + h / 2, z + 0.36, NO);
  if (o.scr) K.box(w * 0.42, h * 0.62, 0.02, 'black', x - w * 0.22, y + h / 2, z + 0.375, { ...NO, mo: { glow: 0.5, color: o.scr } });
  for (let i = 0; i < 4; i++) K.cyl(0.045, 0.045, 0.06, i ? 'dark' : 'amber', x + w * (0.1 + (i % 2) * 0.2), y + h * (i < 2 ? 0.68 : 0.32), z + 0.39, { ...NO, ax: 'z', seg: 16 });
};
/* ---------- the ten rooms ---------- */
const ROOM = {
  /* precision mechanics: pale walls, aluminium frames, a tall drop tower */
  1(K, Z, W, t, r) {
    windows(K, 1.2, 4.2, Z, [-6.4, -1.9, 2.6, 7.1], 3.5);
    counter(K, Z, W, 'white', 'epoxy');
    for (const x of [-4.2, 4.9]) {
      K.rail(6.6, 0.16, x, 3.2, Z + 0.5, { ax: 'y', cast: false });
      K.box(0.5, 0.06, 0.4, 'dark', x, 0.03, Z + 0.5, NO);
    }
    K.ruler(5.6, 0, 5.6, 0.2, -3.98, 3, Z + 0.52, { ax: 'y', w: 0.16 });
    K.rail(3.4, 0.16, 1.1, 0.42, Z + 0.62, { cast: false });
    for (const x of [-0.3, 2.5]) K.box(0.1, 0.36, 0.3, 'dark', x, 0.18, Z + 0.62, NO);
    K.box(0.6, 0.16, 0.34, 'amber', 1.5, 0.6, Z + 0.62, NO);
    module(K, 7, 0, Z + 0.55, 1.4, 0.7, { scr: '#0e5a5c' });
    books(K, -7.6, 0, Z + 0.5, 8, r);
    lampBar(K, 0, 6.6, Z + 2.4, 5);
  },
  /* mechanical workshop: tool wall, weights, ropes over a beam */
  2(K, Z, W, t, r) {
    K.box(W, 3.4, 0.08, 'wood', 0, 2.5, Z + 0.05, NO);
    K.box(W, 0.14, 0.14, 'iron', 0, 4.25, Z + 0.1, NO);
    counter(K, Z, W, 'cedar', 'oak');
    windows(K, 4.6, 2.2, Z, [-6.4, -1.9, 2.6, 7.1], 3.8);
    for (let i = 0; i < 7; i++) {
      const x = -6.2 + i * 0.42,
        h = 0.7 + i * 0.09;
      K.box(0.07, h, 0.04, 'steel', x, 3.6 - h / 2, Z + 0.16, NO);
      K.tor(0.1, 0.03, 'steel', x, 3.62, Z + 0.16, NO);
      K.tor(0.09, 0.028, 'steel', x, 3.6 - h, Z + 0.16, { ...NO, arc: 4.4, rz: 2.4 });
    }
    for (let i = 0; i < 5; i++) {
      const x = -2.4 + i * 0.5;
      K.cyl(0.05, 0.05, 0.5, ['red', 'amber', 'red', 'dark', 'amber'][i], x, 3.3, Z + 0.17, NO);
      K.cyl(0.02, 0.02, 0.6, 'steel', x, 2.8, Z + 0.17, NO);
    }
    for (let i = 0; i < 4; i++) K.tor(0.34, 0.045, 'cream', 2.2 + i * 0.09, 2.6 - i * 0.02, Z + 0.2 + i * 0.05, NO);
    for (let i = 0; i < 5; i++) K.cyl(0.16 + i * 0.04, 0.16 + i * 0.04, 0.24 + i * 0.05, 'iron', 4 + i * 0.6, 0.13 + i * 0.03, Z + 0.55, NO);
    K.gear(18, 0.075, 0.12, 'iron', 5.6, 3, Z + 0.2, NO);
    K.gear(12, 0.075, 0.12, 'brass', 6.72, 3.1, Z + 0.2, NO);
    K.box(1, 0.5, 0.5, 'blue', -5.4, 0.25, Z + 0.55, NO);
    K.box(0.7, 0.16, 0.42, 'iron', -5.4, 0.58, Z + 0.55, NO);
  },
  /* engineering exhibition: tall hall, flywheel, energy pipes */
  3(K, Z, W, t, r) {
    windows(K, 0.6, 6, Z, [-7.4, -4.5, 4.5, 7.4], 2.6);
    K.box(6.4, 7.6, 0.2, 'wall', 0, 3.4, Z + 0.1, { ...NO, mo: { color: '#4a565b' } });
    const y = 3.4;
    K.tor(1.7, 0.2, 'iron', 0, y, Z + 0.5, { ...NO, seg: 72 });
    K.tor(1.7, 0.07, 'amber', 0, y, Z + 0.72, { ...NO, seg: 72 });
    for (let k = 0; k < 6; k++) K.box(0.16, 3.2, 0.12, 'steel', 0, y, Z + 0.5, { ...NO, rz: (k * Math.PI) / 6 });
    K.cyl(0.34, 0.34, 0.5, 'brass', 0, y, Z + 0.55, { ...NO, ax: 'z' });
    K.box(W, 0.12, 1.1, 'epoxy', 0, -0.06, Z + 0.56, NO);
    K.box(W, 2.8, 0.9, 'resin', 0, -1.5, Z + 0.46, NO);
    for (const [i, c] of [
      [0, 'steel'],
      [1, 'alu'],
      [2, 'copper'],
    ]) {
      K.cyl(0.07, 0.07, 3.2, c, -4.9 + i * 0.01, 0.35 + i * 0.24, Z + 0.35, { ...NO, ax: 'x' });
      K.cyl(0.07, 0.07, 3.2, c, 4.9, 0.35 + i * 0.24, Z + 0.35, { ...NO, ax: 'x' });
    }
    lampBar(K, 0, 7, Z + 2.4, 5);
  },
  /* collision laboratory: glazing, target rings, a cart track */
  4(K, Z, W, t, r) {
    K.box(W, 0.5, 0.06, 'amber', 0, 5.1, Z + 0.06, NO);
    const s = K.dots(26, 0.1, 'dark', { box: [0.34, 0.5, 0.02] });
    for (let i = 0; i < 26; i++) s.at(i, (i - 12.5) * 0.9, 5.1, Z + 0.1, 1, 0, 0.6);
    for (let i = 0; i < 6; i++) {
      const x = (i - 2.5) * 3;
      K.box(2.8, 3.7, 0.05, 'white', x, 2.9, Z + 0.05, { ...NO, mo: { color: '#b8c3c6', rough: 0.3 } });
      K.box(0.1, 4.2, 0.18, 'alu', x + 1.5, 2.7, Z + 0.08, NO);
    }
    counter(K, Z, W, 'resin', 'resin');
    for (const x of [-4.5, 4.5]) {
      K.cyl(0.95, 0.95, 0.06, 'dark', x, 3, Z + 0.14, { ...NO, ax: 'z', seg: 56 });
      K.tor(0.85, 0.05, 'amber', x, 3, Z + 0.18, NO);
      K.tor(0.45, 0.05, 'amber', x, 3, Z + 0.18, NO);
      K.cyl(0.12, 0.12, 0.1, 'amber', x, 3, Z + 0.18, { ...NO, ax: 'z' });
    }
    K.rail(4.4, 0.18, 0, 0.36, Z + 0.62, { cast: false });
    for (const x of [-1.8, 1.8]) K.box(0.1, 0.3, 0.32, 'dark', x, 0.15, Z + 0.62, NO);
    for (const [x, c] of [
      [-0.9, 'amber'],
      [0.8, 'teal'],
    ])
      K.box(0.7, 0.2, 0.36, c, x, 0.56, Z + 0.62, NO);
    module(K, 6.6, 0, Z + 0.55, 1.5, 0.8, { scr: '#6b4a12' });
    lampBar(K, 0, 6.8, Z + 2.4, 6);
  },
  /* fluid mechanics: glazed tiles, water columns, pipework */
  5(K, Z, W, t, r) {
    K.box(W, 9, 0.1, 'tile', 0, 1.5, Z + 0.02, { ...NO, r: 0, mo: { color: '#c6dcde' } });
    counter(K, Z, W, 'white', 'epoxy');
    for (const x of [-5.6, -4.7, 4.6, 5.5]) {
      K.cyl(0.3, 0.3, 4.6, 'white', x, 2.4, Z + 0.6, { ...NO, mo: { color: '#6fb6c8', glow: 0.22, rough: 0.12 } });
      K.cyl(0.36, 0.36, 0.2, 'steel', x, 0.1, Z + 0.6, NO);
      K.cyl(0.36, 0.36, 0.2, 'steel', x, 4.7, Z + 0.6, NO);
      for (let j = 1; j < 9; j++) K.tor(0.305, 0.012, 'dark', x, 0.4 + j * 0.46, Z + 0.6, { ...NO, ax: 'y' });
    }
    for (const [y, c] of [
      [5.5, 'steel'],
      [5.9, 'blue'],
    ])
      K.cyl(0.1, 0.1, W, c, 0, y, Z + 0.35, { ...NO, ax: 'x' });
    for (const x of [-2.6, 2.4]) {
      K.cyl(0.1, 0.1, 5.4, 'steel', x, 2.8, Z + 0.35, NO);
      K.tor(0.3, 0.04, 'red', x, 2.7, Z + 0.62, NO);
      K.cyl(0.05, 0.05, 0.4, 'steel', x, 2.7, Z + 0.45, { ...NO, ax: 'z' });
      for (let k = 0; k < 3; k++) K.box(0.56, 0.035, 0.035, 'red', x, 2.7, Z + 0.62, { ...NO, rz: (k * Math.PI) / 3 });
    }
    K.cyl(0.62, 0.62, 0.16, 'steel', 0, 3.4, Z + 0.1, { ...NO, ax: 'z' });
    K.cyl(0.52, 0.52, 0.18, 'cream', 0, 3.4, Z + 0.11, { ...NO, ax: 'z' });
    K.box(0.4, 0.05, 0.02, 'red', 0.12, 3.5, Z + 0.21, { ...NO, rz: 0.7 });
    for (let i = 0; i < 3; i++) jar(K, -1.2 + i * 0.5, 0, Z + 0.55, 1 + i * 0.2, 'white');
  },
  /* acoustics: slats and foam wedges, speakers, a scope */
  6(K, Z, W, t, r) {
    const a = K.dots(74, 0.1, 'oak', { box: [0.12, 7.4, 0.16], mo: { color: '#8f6a48' } });
    for (let i = 0; i < 74; i++) a.at(i, (i - 36.5) * 0.24, 3.4, Z + 0.14);
    K.box(W, 9, 0.06, 'black', 0, 2.6, Z + 0.02, NO);
    const f = K.dots(96, 0.1, 'coal', { box: [0.46, 0.06, 0.24], mo: { color: '#4a4340' } });
    for (let i = 0; i < 96; i++) f.at(i, (i % 8) * 0.48 - 1.68, 1.6 + Math.floor(i / 8) * 0.22, Z + 0.3 + (i % 2) * 0.06);
    K.box(4.1, 2.86, 0.14, 'coal', 0, 2.84, Z + 0.22, NO);
    counter(K, Z, W, 'cedar', 'cedar');
    for (const x of [-5, 5]) {
      K.box(1.4, 2.6, 0.9, 'black', x, 1.3, Z + 0.6, NO);
      for (const [y, q] of [
        [0.8, 0.5],
        [1.75, 0.32],
      ]) {
        K.tor(q, 0.05, 'steel', x, y, Z + 1.06, NO);
        K.cyl(q * 0.96, q * 0.4, 0.12, 'coal', x, y, Z + 1.04, { ...NO, ax: 'z' });
        K.ball(q * 0.32, 'dark', x, y, Z + 1.02, NO);
      }
    }
    module(K, 2.7, 0, Z + 0.55, 1.3, 0.8, { scr: '#0f5a4c' });
    for (const x of [-3, 3]) {
      K.cyl(0.02, 0.02, 1.6, 'brass', x, 6, Z + 1.6, NO);
      K.cyl(0.1, 0.34, 0.3, 'brass', x, 5.1, Z + 1.6, NO);
      K.ball(0.14, 'white', x, 4.92, Z + 1.6, { ...NO, mo: { glow: 2, color: '#ffdca0' } });
    }
  },
  /* optics: black curtain, breadboard bench, warning lamp */
  7(K, Z, W, t, r) {
    for (let i = 0; i < 26; i++) K.cyl(0.42, 0.42, 9, 'velvet', (i - 12.5) * 0.72, 3, Z + 0.1 + (i % 2) * 0.22, { ...NO, seg: 18, sharp: 1, mo: { color: '#262530' } });
    K.cyl(0.03, 0.03, W, 'steel', 0, 6.6, Z + 0.5, { ...NO, ax: 'x' });
    K.box(1.5, 0.36, 0.14, 'black', 4.4, 4.6, Z + 0.7, NO);
    K.box(1.36, 0.24, 0.02, 'red', 4.4, 4.6, Z + 0.78, { ...NO, mo: { glow: 0.25, color: '#7a2418' } });
  },
  /* electronics: instrument rack, component drawers, cable hooks */
  8(K, Z, W, t, r) {
    counter(K, Z, W, 'resin', 'resin');
    for (const y of [1.9, 3.3]) shelf(K, 0, y, Z + 0.4, 11, 'resin');
    const s = ['#0f6b62', '#1b4e78', '#6d4c10'];
    [-4.4, -2.6, -0.8, 1, 2.8, 4.6].forEach((x, i) => module(K, x, 0, Z + 0.5, 1.6, 0.78, { scr: s[i % 3], f: i % 2 ? 'alu' : 'cream' }));
    [-4.2, -1.9, 0.6, 3.2].forEach((x, i) => module(K, x, 1.94, Z + 0.4, 1.9, 0.72, { scr: s[(i + 1) % 3], f: i % 2 ? 'cream' : 'alu' }));
    const d = K.dots(60, 0.1, 'cream', { box: [0.36, 0.22, 0.3], mo: { color: '#aebcbe' } }),
      k = K.dots(60, 0.02, 'amber');
    for (let i = 0; i < 60; i++) {
      const x = -4.6 + (i % 15) * 0.4,
        y = 3.48 + Math.floor(i / 15) * 0.26;
      d.at(i, x, y, Z + 0.4);
      k.at(i, x, y, Z + 0.57);
    }
    for (let i = 0; i < 9; i++) K.tor(0.3, 0.02, ['red', 'black', 'blue', 'yellow'][i % 4], 2.4 + i * 0.32, 4.2, Z + 0.3, { ...NO, s: [0.5, 1.6, 1] });
    lampBar(K, 0, 6.2, Z + 2, 6);
  },
  /* electromagnetics: copper windings, cutaway motor, control desk */
  9(K, Z, W, t, r) {
    for (let i = 0; i < 7; i++) K.box(0.24, 9, 0.3, 'iron', (i - 3) * 3.1, 2, Z + 0.1, { ...NO, mo: { color: '#56636a' } });
    counter(K, Z, W, 'resin', 'resin');
    for (const x of [-4.65, 4.65]) {
      K.cyl(0.5, 0.5, 4.4, 'dark', x, 2.5, Z + 0.7, NO);
      K.coil(0.62, 3.4, 22, 0.066, 'copper', x, 2.5, Z + 0.7, NO);
      for (const y of [0.45, 4.6]) K.cyl(0.86, 0.86, 0.16, 'black', x, y, Z + 0.7, NO);
    }
    K.tor(1.15, 0.26, 'iron', 0, 2.9, Z + 0.4, { ...NO, seg: 64, s: [1, 1, 1.4] });
    for (let k = 0; k < 12; k++) K.box(0.24, 0.42, 0.34, 'copper', Math.cos((k * Math.PI) / 6) * 0.84, 2.9 + Math.sin((k * Math.PI) / 6) * 0.84, Z + 0.45, { ...NO, rz: (k * Math.PI) / 6 + 1.57 });
    K.cyl(0.42, 0.42, 0.5, 'steel', 0, 2.9, Z + 0.45, { ...NO, ax: 'z' });
    K.cyl(0.1, 0.1, 0.9, 'chrome', 0, 2.9, Z + 0.5, { ...NO, ax: 'z' });
    module(K, -1.6, 0, Z + 0.55, 1.7, 0.8, { scr: '#174a66' });
    module(K, 1.6, 0, Z + 0.55, 1.7, 0.8, { scr: '#6d3a18' });
    lampBar(K, 0, 6.4, Z + 2.2, 5);
  },
  /* thermal research: brick, insulated pipes, a hood and gauges */
  10(K, Z, W, t, r) {
    K.box(W, 9, 0.1, 'tile', 0, 1.5, Z + 0.02, { ...NO, r: 0, mo: { color: '#b98a70', rough: 0.8 } });
    counter(K, Z, W, 'dark', 'epoxy');
    K.ext([[-2.2, 4.2], [2.2, 4.2], [1, 5.6], [0.7, 5.6], [0.7, 8], [-0.7, 8], [-0.7, 5.6], [-1, 5.6]], 1.2, 'steel', 0, 0, Z + 0.7, NO);
    K.box(4.4, 0.16, 1.3, 'steel', 0, 4.15, Z + 0.7, NO);
    for (const [y, c] of [
      [5, 'white'],
      [5.5, 'white'],
      [1.2, 'copper'],
    ])
      for (const s of [-1, 1]) K.cyl(y > 2 ? 0.17 : 0.08, y > 2 ? 0.17 : 0.08, 5.4, c, s * 5.6, y, Z + 0.35, { ...NO, ax: 'x' });
    for (let i = 0; i < 5; i++) {
      const x = (i - 2) * 0.85;
      K.cyl(0.3, 0.3, 0.12, 'brass', x, 2.7, Z + 0.12, { ...NO, ax: 'z' });
      K.cyl(0.25, 0.25, 0.14, 'cream', x, 2.7, Z + 0.12, { ...NO, ax: 'z' });
      K.box(0.2, 0.025, 0.02, 'red', x + 0.06, 2.72, Z + 0.2, { ...NO, rz: 0.5 + i * 0.5 });
      K.cyl(0.03, 0.03, 1.1, 'copper', x, 1.9, Z + 0.12, NO);
    }
    K.cyl(0.6, 0.6, 2.4, 'steel', -4.9, 1.2, Z + 0.75, NO);
    K.ball(0.6, 'steel', -4.9, 2.4, Z + 0.75, { ...NO, half: 1 });
    K.cyl(0.6, 0.6, 2.4, 'copper', 4.9, 1.2, Z + 0.75, NO);
    K.ball(0.6, 'copper', 4.9, 2.4, Z + 0.75, { ...NO, half: 1 });
  },
};
/** o: {world, floor}; q: {shadow, soft, bounds, focus} */
export function buildSet(K, o, scene, q) {
  const t = TONES[o.world] || TONES[1],
    b = q.bounds,
    c = b.getCenter(new T.Vector3()),
    size = b.getSize(new T.Vector3()),
    R = Math.max(1.2, size.length() / 2),
    S = K.soft,
    U = scene.userData;
  Object.assign(U, { sky: t.dark ? t.sky : [t.sky[0], t.sky[1]], tone: t, amb: t.dark ? 0.5 : 0.56, sun: [3.2, 7, 5] });
  /* key light through a big window, front right; its shadow box hugs the apparatus */
  const sun = new T.DirectionalLight(t.sun, t.si),
    d = new T.Vector3(...U.sun).normalize().multiplyScalar(R * 2.6 + 3);
  sun.position.copy(c).add(d);
  sun.target.position.copy(c);
  if (q.shadow) {
    sun.castShadow = true;
    const s = sun.shadow,
      e = R * 1.12 + 0.3;
    s.mapSize.set(q.shadow, q.shadow);
    Object.assign(s.camera, { left: -e, right: e, top: e, bottom: -e, near: 0.5, far: d.length() + R * 2 + 6 });
    s.bias = -0.0004;
    s.normalBias = 0.014;
    s.radius = 5;
  }
  const fill = new T.DirectionalLight('#dbe7ff', t.dark ? 0.3 : 0.5),
    rim = new T.DirectionalLight('#ffffff', t.dark ? 0.7 : 0.45);
  fill.position.set(-6, 4, 7);
  rim.position.set(-3, 5, -6);
  scene.add(sun, sun.target, fill, rim, new T.HemisphereLight(t.sky[1], t.wall, t.dark ? 0.2 : 0.35));
  scene.background = new T.Color(t.dark ? t.sky[0] : t.wall);
  const BW = Math.max(size.x + 2.4, 7.4),
    front = Math.max(b.max.z + 0.75, 1.5),
    back = Math.min(b.min.z - 0.7, -2),
    Z = back - 2.6;
  U.room = { back: Z };
  U.floor = 0;
  const top = K.m(t.bench, t.bench === 'oak' || t.bench === 'cedar' ? undefined : undefined);
  if (S) {
    /* flat colours for the 2D drawing */
    K.box(q.focus ? 40 : BW, 0.16, front - back, top, 0, -0.08, (front + back) / 2, NO);
    if (!q.focus) K.box(40, 20, 0.1, new T.MeshStandardMaterial({ color: t.wall }), 0, 4, Z, NO);
    return;
  }
  if (q.focus) {
    /* seamless studio sweep */
    const n = 24,
      pts = [];
    for (let i = 0; i <= n; i++) {
      const a = (i / n) * (Math.PI / 2);
      pts.push([Z - 1 + 3 * (1 - Math.sin(a)) - 0, 3 * (1 - Math.cos(a))]);
    }
    const g = new T.PlaneGeometry(1, 1, 1, n + 2),
      p = g.attributes.position,
      prof = [[front + 14, 0], ...pts, [Z - 1, 24]];
    for (let j = 0; j <= n + 2; j++)
      for (let i = 0; i < 2; i++) {
        const k = j * 2 + i;
        p.setXYZ(k, (i ? 1 : -1) * 40, prof[j][1], prof[j][0]);
      }
    g.computeVertexNormals();
    K.own.push(g);
    const m = new T.MeshStandardMaterial({ color: t.dark ? '#2a3034' : '#dfdcd4', roughness: 0.85, side: T.DoubleSide });
    K.own.push(m);
    const w = new T.Mesh(g, m);
    w.receiveShadow = true;
    K.g.add(w);
    U.mats = [m];
    return;
  }
  /* the bench */
  K.box(BW, 0.14, front - back, top, 0, -0.07, (front + back) / 2, { ...NO, r: 0.045 });
  K.box(BW - 0.3, 0.5, front - back - 0.4, t.dark ? 'black' : 'white', 0, -0.4, (front + back) / 2, NO);
  for (const x of [-1, 1]) for (const z of [front - 0.45, back + 0.45]) K.rail(2.6, 0.2, x * (BW / 2 - 0.4), -1.9, z, { ax: 'y', cast: false });
  if (o.world === 7) {
    /* optical breadboard: threaded holes every 25 mm */
    const nx = Math.floor((BW - 0.4) / 0.4),
      nz = Math.floor((front - back - 0.3) / 0.4),
      h = K.dots(nx * nz, 0.03, 'black', { box: [0.05, 0.002, 0.05], mo: { color: '#0a0b0d' } });
    for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) h.at(i * nz + j, (i - (nx - 1) / 2) * 0.4, 0.001, back + 0.3 + j * 0.4);
  }
  if (o.world === 8) K.box(BW + 0.02, 0.05, 0.06, 'amber', 0, -0.05, front - 0.02, NO);
  /* the room */
  const W = 22,
    r = rnd(17 + o.world * 7);
  K.box(W, 14, 0.2, 'wall', 0, 2.4, Z - 0.1, { ...NO, r: 0, mo: { color: t.wall } });
  K.box(W, 0.1, 16, 'resin', 0, -3.2, Z + 8, { ...NO, recv: false, r: 0, mo: { color: t.dark ? '#1d2124' : '#8f938f' } });
  ROOM[o.world]?.(K, Z, W, t, r);
  merge(K);
  scene.fog = new T.Fog(t.dark ? t.sky[0] : t.wall, 11, t.dark ? 26 : 34);
  const mats = new Set();
  K.g.traverse((m) => m.isMesh && m.material.color && mats.add(m.material));
  U.mats = [...mats];
}
