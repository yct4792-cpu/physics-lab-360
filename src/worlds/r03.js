/* 03 Energy park: apparatus */
import { rail, loopRun } from '../cases/m03.js';
const f = (x, d = 2) => x.toFixed(d),
  HALF = Math.PI / 2,
  R = Math.PI / 180,
  OR = '#ff6a3d',
  BL = '#2f8fd8',
  GR = '#38a45c';
const bogie = (K, g, c = 'red') => {
  K.box(0.42, 0.12, 0.26, c, 0, 0.16, 0, { p: g, r: 0.05 });
  K.box(0.16, 0.14, 0.24, c, 0.13, 0.25, 0, { p: g, r: 0.05 });
  K.box(0.05, 0.16, 0.22, 'dark', -0.16, 0.27, 0, { p: g });
  for (const x of [-0.13, 0.13])
    for (const z of [-0.12, 0.12]) {
      K.cyl(0.045, 0.045, 0.03, 'steel', x, 0.05, z, { p: g, ax: 'z' });
      K.cyl(0.028, 0.028, 0.03, 'iron', x, -0.045, z, { p: g, ax: 'z' });
    }
  K.person(-0.05, 0.12, 0, { p: g, h: 0.34, ry: HALF, cloth: 'yellow' });
  return g;
};
export default {
  21: {
    v: { c: [0, 1.4, 0], s: [4.9, 3.3, 1.5], az: -14, el: 12 },
    re: ['h'],
    nog: 1,
    macro: [0.5, 0.5, 0.2, 1.4],
    b(K, i) {
      const r = rail(i.h),
        S = Math.min(4.6 / r.W, 2.7 / i.h),
        X = (x) => (x - r.W / 2) * S,
        Y = (y) => 0.35 + y * S,
        N = 110,
        P = Array.from({ length: N + 1 }, (_, k) => {
          const q = r.at((r.L * k) / N);
          return [X(q.x), Y(q.y), 0, q.d];
        });
      for (const z of [-0.11, 0.11])
        K.tube(
          P.filter((_, k) => k % 2 === 0).map((p) => [p[0], p[1], z]),
          0.022,
          'red',
          { seg: 160, tight: 1 },
        );
      const t = K.dots(N, 0.1, 'cedar', { box: [0.045, 0.025, 0.34] });
      P.slice(0, N).forEach((p, k) => t.at(k, p[0], p[1] - 0.035, 0, 1, 0, Math.asin(Math.max(-1, Math.min(1, p[3])))));
      for (let k = 4; k < N; k += 9) {
        const p = P[k];
        for (const z of [-0.16, 0.16]) K.rod([p[0], 0.02, z * 1.8], [p[0], p[1] - 0.05, z * 0.7], 0.025, 'cedar');
        if (p[1] > 0.8) K.rod([p[0], 0.3, -0.22], [p[0], 0.7, 0.22], 0.016, 'cedar');
      }
      const st = K.box(0.5, 0.1, 0.8, 'oak', X(0) - 0.3, Y(i.h) - 0.1, 0);
      K.ruler(i.h * S, 0, i.h, i.h > 12 ? 1 : 0.5, X(0) - 0.72, Y(0) + (i.h * S) / 2, 0.1, { ax: 'y', w: 0.2, maj: 5 });
      const g = K.grp(0, 0, 0, { tag: 1 });
      bogie(K, g);
      const ke = K.box(0.2, 1, 0.2, 'amber', 1.5, 0, -0.7, { r: 0.01 }),
        pe = K.box(0.2, 1, 0.2, 'teal', 1.78, 0, -0.7, { r: 0.01 });
      K.box(0.75, 0.06, 0.4, 'dark', 1.64, 1.27, -0.7);
      K.box(0.06, 1.25, 0.06, 'alu', 1.64, 0.63, -0.7);
      K.txt(['motion', '动能'], 1.35, 1.12, -0.6, 0.13);
      K.txt(['height', '势能'], 1.97, 1.12, -0.6, 0.13);
      const v = K.arrow('v', { r: 0.04, k: 0.04 }),
        T = 9.81 * i.h;
      K.grab(st, 'h', [0, 0.09, 0]);
      return (s, i) => {
        const a = Math.asin(Math.max(-1, Math.min(1, s.d)));
        g.position.set(X(s.x), Y(s.y) + 0.06, 0);
        g.rotation.z = a;
        const E = T + (i.v * i.v) / 2,
          k = 1.35 / E,
          a1 = Math.max(0.002, s.ke * k),
          a2 = Math.max(0.002, s.pe * k);
        ke.scale.y = a1;
        ke.position.y = 1.3 + a1 / 2;
        pe.scale.y = a2;
        pe.position.y = 1.3 + a2 / 2;
        const q = s.v * 0.04;
        v.set(X(s.x) + 0.2 * Math.cos(a), Y(s.y) + 0.22, 0.2, Math.cos(a) * q, Math.sin(a) * q, 0);
      };
    },
  },
  22: {
    v: { c: [0.15, 1.8, 0], s: [4, 4, 1.2], az: -14, el: 6 },
    macro: [0.7, 3.2, 0.2, 1.3],
    b(K, i) {
      const S = 0.36,
        Y = (y) => 0.42 + y * S;
      K.box(1.1, 0.2, 1.1, 'lime', -1.1, 0.1, 0);
      for (const x of [-0.18, 0.18]) for (const z of [-0.18, 0.18]) K.box(0.05, 3.5, 0.05, 'amber', -1.1 + x, 1.9, z);
      for (let k = 0; k < 11; k++) {
        K.rod([-1.28, 0.3 + k * 0.31, 0.18], [-0.92, 0.61 + k * 0.31, 0.18], 0.016, 'amber');
        K.rod([-1.28, 0.61 + k * 0.31, -0.18], [-0.92, 0.3 + k * 0.31, -0.18], 0.016, 'amber');
      }
      K.box(3.1, 0.09, 0.24, 'amber', 0.15, 3.68, 0);
      K.box(0.45, 0.32, 0.36, 'iron', -1.75, 3.55, 0);
      K.box(0.36, 0.36, 0.4, 'teal', -0.95, 3.42, 0.1);
      K.box(0.02, 0.22, 0.3, 'glass', -0.76, 3.44, 0.1);
      K.rod([-1.1, 4.1, 0], [1.4, 3.72, 0], 0.012, 'black');
      K.rod([-1.1, 4.1, 0], [-1.8, 3.7, 0], 0.012, 'black');
      K.box(0.08, 0.5, 0.08, 'amber', -1.1, 3.9, 0);
      const tr = K.box(0.3, 0.1, 0.3, 'iron', 0.55, 3.6, 0);
      const c1 = K.rod([0, 0, 0], [0, 1, 0], 0.01, 'black'),
        c2 = K.rod([0, 0, 0], [0, 1, 0], 0.01, 'black');
      const g = K.grp(0.55, 0, 0, { tag: 1 });
      const bx = K.box(0.4, 0.32, 0.4, 'teal', 0, 0, 0, { p: g });
      K.box(0.42, 0.05, 0.42, 'brass', 0, 0.03, 0, { p: g });
      K.ruler(8 * S, 0, 8, 0.25, 1.18, Y(4) - 0.16, 0.05, { ax: 'y', w: 0.2, maj: 4 });
      K.box(0.5, 0.08, 0.5, 'lime', 0.55, 0.1, 0);
      const n = 40,
        ti = K.dots(n, 0.1, 'amber', { box: [0.36, 0.06, 0.36] });
      K.box(0.5, 0.05, 0.5, 'dark', 1.75, 0.1, 0);
      const e = K.txt('', 1.75, 0, 0.1, 0.18),
        a = K.arrow('F', { r: 0.04, t: ['cable', '缆绳'] }),
        w = K.arrow('g', { r: 0.04, t: 'mg' });
      K.grab(g, 'h', [0, S, 0]);
      return (s, i) => {
        const y = Y(s.y);
        g.position.y = y;
        const k = Math.cbrt(i.m / 2);
        bx.scale.setScalar(k);
        c1.set([0.45, 3.55, 0], [0.45, y + 0.15, 0]);
        c2.set([0.65, 3.55, 0], [0.65, y + 0.15, 0]);
        const m = Math.min(n, Math.round(s.W / 10));
        for (let q = 0; q < n; q++) q < m ? ti.at(q, 1.75, 0.16 + q * 0.075, 0) : ti.off(q);
        e.set(f(s.W, 1) + ' J');
        e.position.y = 0.36 + m * 0.075;
        a.k = w.k = 0.22 / 9.81;
        a.set(0.55, y + 0.2, 0.25, 0, i.m * 0.22, 0);
        w.set(0.55, y - 0.2, 0.25, 0, -i.m * 0.22, 0);
      };
    },
  },
  23: {
    v: { c: [0, 1.35, 0], s: [4.8, 3, 1.5], az: -22, el: 10 },
    macro: [0, 1.4, 0.2, 1.4],
    b(K, i) {
      const S = 0.36,
        g = K.grp(0, 1.45, 0, { tag: 1 });
      K.lathe(
        [
          [0, -0.5],
          [0.05, -0.46],
          [0.09, -0.2],
          [0.1, 0.1],
          [0.06, 0.4],
          [0, 0.52],
        ],
        'white',
        0,
        0,
        0,
        { p: g, rz: -HALF },
      );
      const wg = K.ext(
        [
          [-0.12, -1],
          [0.02, -1],
          [0.14, 0],
          [0.02, 1],
          [-0.12, 1],
          [-0.1, 0],
        ],
        0.02,
        'amber',
        0,
        0.06,
        0,
        { p: g, rx: HALF },
      );
      K.ext(
        [
          [-0.5, 0],
          [-0.36, 0],
          [-0.42, 0.24],
          [-0.52, 0.24],
        ],
        0.02,
        'teal',
        0,
        0,
        0,
        { p: g },
      );
      K.box(0.12, 0.02, 0.5, 'amber', -0.45, 0.22, 0, { p: g });
      K.ball(0.075, 'glass', 0.22, 0.08, 0, { p: g, s: [1.8, 1, 1] });
      const wt = K.box(0.24, 0.12, 0.12, 'iron', 0, -0.1, 0, { p: g });
      K.tor(1.15, 0.05, 'teal', 0, 1.45, 0, { ax: 'x' });
      K.tor(1.15, 0.015, K.mine('red', { glow: 2 }), 0, 1.45, 0.0, { ax: 'x' });
      K.box(0.3, 0.3, 0.5, 'dark', 0, 0.16, 0);
      const cam = K.grp(0, 2.62, 0);
      K.box(0.16, 0.16, 0.24, 'black', 0, 0, 0, { p: cam });
      const fl = K.glow(0, 2.5, 0.15, 1.4, '#fff3c0');
      const n = 32,
        a = K.dots(n, 0.1, 'amber', { box: [0.26, 0.07, 0.26] }),
        sh = K.show(1.35, 0.62, 0.75, 1.1, 0.36);
      K.box(0.08, 0.5, 0.08, 'alu', 1.35, 0.22, 0.7);
      K.cyl(0.2, 0.22, 0.06, 'iron', 1.35, 0.03, 0.7);
      K.box(0.4, 0.05, 0.4, 'dark', 1.95, 0.1, -0.9);
      const E = K.txt(['1 block = 4 J', '1块 = 4 J'], 1.35, 1.02, 0.75, 0.13),
        v = K.arrow('v', { r: 0.045, k: 0.1 });
      K.grab(g, 'v', [0.16, 0, 0], { at: [-0.3, 0, 0.1] });
      return (s, i) => {
        g.position.x = s.x * S;
        g.position.y = 1.45 + Math.sin(s.x) * 0.02;
        const k = Math.cbrt(i.m / 4);
        wt.scale.setScalar(k);
        fl.scale.setScalar(Math.max(0.001, 1.6 * Math.exp(-((s.x / 0.7) ** 2))));
        const m = s.past ? Math.min(n, Math.round(s.E / 4)) : 0;
        for (let q = 0; q < n; q++) q < m ? a.at(q, 1.95, 0.17 + q * 0.078, -0.9) : a.off(q);
        sh.set(s.past ? f(s.E, 1) + ' J' : '--');
        v.set(s.x * S + 0.55, 1.45, 0, i.v * 0.1, 0, 0);
      };
    },
  },
  24: {
    v: { c: [0, 1.2, 0], s: [4.4, 2.9, 1.2], az: -8, el: 10 },
    macro: [0.2, 0.65, 0.2, 1.4],
    b(K, i) {
      const S = 3.4;
      K.base(4.4, 0.14, 1.2, 0, 0, 0, { m: 'dark' });
      K.box(0.16, 0.8, 0.8, 'iron', 1.9, 0.5, 0);
      K.cyl(0.32, 0.32, 2.2, 'glass', 0.75, 0.55, 0, { ax: 'x', open: true });
      for (const x of [-0.32, 1.82]) K.tor(0.33, 0.035, 'brass', x, 0.55, 0, { ax: 'x' });
      const sp = K.spring(0.22, 14, 0.035, 'steel', { tag: 1, L: 2 }),
        pl = K.grp(0, 0.55, 0, { tag: 1 });
      K.cyl(0.27, 0.27, 0.08, 'amber', 0, 0, 0, { p: pl, ax: 'x' });
      K.cyl(0.06, 0.06, 1, 'steel', -0.52, 0, 0, { p: pl, ax: 'x' });
      K.box(0.12, 0.5, 0.5, 'red', -1.05, 0, 0, { p: pl });
      K.grab(pl, 'x', [S, 0, 0], { at: [-1.05, 0, 0] });
      K.ruler(0.4 * S, 0, 0.4, 0.02, -0.3 + 0.2 * S, 0.16, 0.5, { rx: -HALF, w: 0.2 });
      const gr = K.sheet(2.5, 1.35, 500, 270, -0.1, 1.95, -0.45, { tr: 1 });
      K.box(2.62, 1.46, 0.06, 'dark', -0.1, 1.95, -0.5);
      let last = '';
      return (s, i) => {
        const x = -0.3 + s.x * S;
        pl.position.x = x;
        sp.set([x + 0.04, 0.55, 0], [1.82, 0.55, 0]);
        const key = f(s.x, 4) + i.k + i.x;
        if (key !== last) {
          last = key;
          gr.draw((c, W, H) => {
            c.fillStyle = '#0c1e22';
            c.fillRect(0, 0, W, H);
            const X = (x) => 46 + (x / 0.4) * (W - 70),
              Y = (F) => H - 34 - (F / Math.max(80, i.k * i.x * 1.15)) * (H - 56);
            c.fillStyle = '#f0982c';
            c.beginPath();
            c.moveTo(X(0), Y(0));
            c.lineTo(X(s.x), Y(s.F));
            c.lineTo(X(s.x), Y(0));
            c.fill();
            c.strokeStyle = '#cfe6e2';
            c.lineWidth = 3;
            c.beginPath();
            c.moveTo(X(0), 16);
            c.lineTo(X(0), Y(0));
            c.lineTo(W - 12, Y(0));
            c.stroke();
            c.setLineDash([8, 6]);
            c.beginPath();
            c.moveTo(X(0), Y(0));
            c.lineTo(X(i.x), Y(i.k * i.x));
            c.stroke();
            c.setLineDash([]);
            c.fillStyle = '#fff';
            c.font = '600 22px sans-serif';
            c.fillText('F (N)', 54, 30);
            c.fillText('x (m)', W - 74, H - 8);
            if (s.E > 0) {
              c.font = '700 28px sans-serif';
              c.fillText(f(s.E, 2) + ' J', Math.min(W - 120, X(s.x) + 12), Math.max(52, Y(s.F * 0.5)));
            }
          });
        }
      };
    },
  },
  25: {
    v: { c: [0, 0.95, 0], s: [4.8, 2.8, 1.5], az: -10, el: 14 },
    macro: [-1.3, 0.8, 0.2, 1.4],
    b(K, i) {
      const S = 0.62;
      K.box(5.2, 0.12, 1.3, 'lime', 0, 0.06, 0);
      K.ruler(5 * S, 0, 5, 0.25, -1.95 + 2.5 * S, 0.125, 0.5, { rx: -HALF, w: 0.2, maj: 4 });
      const g = K.grp(0, 0.12, 0, { tag: 1 });
      K.box(0.66, 0.5, 0.56, 'cedar', -0.33, 0.32, 0, { p: g });
      K.box(0.68, 0.08, 0.58, 'oak', -0.33, 0.5, 0, { p: g });
      for (const x of [-0.55, -0.11]) for (const z of [-0.2, 0.2]) K.cyl(0.06, 0.06, 0.05, 'rubber', x, 0.06, z, { p: g, ax: 'z' });
      const h = K.grp(0, 0.34, 0, { p: g });
      K.box(0.95, 0.03, 0.03, 'steel', 0.47, 0, 0, { p: h });
      K.cyl(0.03, 0.03, 0.3, 'amber', 0.95, 0, 0, { p: h, ax: 'z' });
      K.grab(K.knob(0.07, 0.95, 0, 0.2, { p: h }), 'a', (j) => {
        const a = j.a * R,
          L = 0.95 * R;
        return [-Math.sin(a) * L, Math.cos(a) * L, 0];
      });
      const m = K.person(0, 0.12, -0.1, { h: 1.15, ry: HALF, cloth: 'teal' });
      const a = K.arrow('F', { r: 0.05, k: 0.07 }),
        b = K.arrow('R', { r: 0.055, k: 0.07, t: ['forward part', '水平分力'] }),
        c = K.arrow('N', { r: 0.035, k: 0.07, t: ['upward part', '竖直分力'] }),
        dsh = K.path(12, 0.008, 'ink', { dash: 1 }),
        e = K.show(1.75, 1.75, -0.55, 1, 0.34);
      K.box(0.06, 1.5, 0.06, 'alu', 1.75, 0.85, -0.6);
      return (s, i, x) => {
        const X = -1.95 + s.x * S;
        g.position.x = X;
        const q = i.a * R;
        h.rotation.z = q;
        const hx = X + Math.cos(q) * 0.95,
          hy = 0.46 + Math.sin(q) * 0.95;
        m.position.x = Math.min(2.4, X + 1.25);
        m.arms.forEach((v) => (v.rotation.x = 0.9 + q * 0.5));
        const st = Math.sin(s.x * 5) * (x.on ? 0.5 : 0);
        m.legs[0].rotation.x = st;
        m.legs[1].rotation.x = -st;
        const k = 0.07 * i.F,
          vx = Math.cos(q) * k,
          vy = Math.sin(q) * k;
        a.set(X, 0.46, 0.35, vx, vy, 0);
        b.set(X, 0.3, 0.37, vx, 0, 0);
        c.set(X + vx, 0.46, 0.35, 0, vy, 0);
        dsh.set((j) => [X + (vx * j) / 9, 0.46, 0.35], 10);
        e.set(f(s.W, 1) + ' J');
      };
    },
  },
  26: {
    v: { c: [0, 1.7, 0], s: [4, 3.7, 1.2], az: -12, el: 6 },
    macro: [-0.9, 1, 0.3, 1.4],
    b(K, i) {
      const S = 2.35,
        Y = (y) => 0.5 + y * S;
      K.base(3.8, 0.16, 1.3, 0, 0, 0, { m: 'dark' });
      const mk = (x, c, t) => {
        for (const s of [-0.42, 0.42]) K.box(0.09, 3.1, 0.09, 'alu', x + s, 1.65, -0.1);
        K.box(1.05, 0.12, 0.3, 'alu', x, 3.2, -0.1);
        K.cyl(0.14, 0.14, 0.2, 'brass', x, 3.02, 0, { ax: 'z' });
        const d = K.grp(x + 0.72, 0.36, 0);
        K.cyl(0.17, 0.17, 0.36, c, 0, 0, 0, { p: d, ax: 'z' });
        K.box(0.05, 0.3, 0.38, 'cream', 0, 0, 0, { p: d });
        K.box(0.4, 0.1, 0.5, 'iron', x + 0.72, 0.16, 0);
        const g = K.grp(x, 0, 0, { tag: 1 });
        K.box(0.46, 0.4, 0.4, c, 0, 0, 0, { p: g });
        K.box(0.48, 0.06, 0.42, 'brass', 0, 0.08, 0, { p: g });
        const r = K.rod([0, 0, 0], [0, 1, 0], 0.012, 'black'),
          r2 = K.rod([x + 0.13, 3, 0], [x + 0.72, 0.5, 0], 0.012, 'black');
        K.txt(t, x, 3.52, 0, 0.17);
        return { x, d, g, r };
      };
      const A = mk(-1, 'amber', ['yours', '你的']),
        B = mk(0.85, 'teal', ['6 s winch', '6秒绞车']);
      const n = K.show(-1, 0.3, 0.72, 1.05, 0.32),
        m = K.show(0.85, 0.3, 0.72, 1.05, 0.32);
      K.box(0.02, 2.4, 0.02, 'cream', -0.08, 1.7, -0.1);
      K.ruler((3 * S) / 3, 0, 1, 0.1, -0.08, Y(0.5), 0, { ax: 'y', w: 0.16 });
      K.turn('t', 2, 20, -1, 0.55, 0.62);
      return (s, i) => {
        const F = (o, y) => {
          const yy = Y(y);
          o.g.position.y = yy;
          o.r.set([o.x - 0.0, yy + 0.2, 0], [o.x, 2.95, 0]);
          o.d.rotation.z = (-y * S) / 0.17;
        };
        F(A, s.y);
        F(B, s.ref);
        n.set(f(i.E / i.t, 0) + ' W');
        m.set(f(i.E / 6, 0) + ' W');
      };
    },
  },
  27: {
    v: { c: [0, 1.25, 0], s: [4.6, 3.1, 1.2], az: -10, el: 12 },
    macro: [-0.4, 0.9, 0.2, 1.4],
    b(K, i) {
      K.base(4.7, 0.16, 1.4, 0, 0, 0, { m: 'dark' });
      const fw = K.grp(-1.55, 0.95, 0);
      K.tor(0.52, 0.09, 'iron', 0, 0, 0, { p: fw });
      for (let k = 0; k < 6; k++) {
        const q = K.grp(0, 0, 0, { p: fw });
        q.rotation.z = (k * Math.PI) / 3;
        K.box(0.05, 0.5, 0.05, 'steel', 0, 0.26, 0, { p: q });
      }
      K.cyl(0.09, 0.09, 0.5, 'brass', 0, 0, 0, { p: fw, ax: 'z' });
      K.box(0.14, 0.8, 0.3, 'teal', -1.55, 0.5, -0.3);
      K.cyl(0.36, 0.36, 0.8, 'teal', -0.45, 0.8, 0, { ax: 'x' });
      for (let k = 0; k < 8; k++)
        K.box(0.82, 0.035, 0.05, 'tealD', -0.45, 0.8 + Math.sin(k * 0.785) * 0.37, Math.cos(k * 0.785) * 0.37, { rx: -k * 0.785 });
      K.box(0.7, 0.3, 0.5, 'iron', -0.45, 0.3, 0);
      const belt = K.path(4, 0.02, 'rubber');
      belt.set([
        [-1.55, 1.42, 0.16],
        [-0.5, 1.1, 0.16],
      ]);
      K.cyl(0.05, 0.05, 0.5, 'steel', -0.95, 0.8, 0, { ax: 'x' });
      const col = (x, c, t) => {
        K.cyl(0.24, 0.24, 2, 'glass', x, 1.3, 0, { open: true });
        K.cyl(0.28, 0.28, 0.08, 'brass', x, 0.27, 0);
        K.cyl(0.28, 0.28, 0.08, 'brass', x, 2.33, 0);
        const q = K.cyl(0.215, 0.215, 1, c, x, 0, 0);
        const l = K.txt('', x, 2.6, 0, 0.17);
        K.txt(t, x, 0.5, 0.4, 0.14);
        return (v) => {
          const h = Math.max(0.002, (v / 1000) * 1.95);
          q.scale.y = h;
          q.position.y = 0.31 + h / 2;
          l.set(f(v, 0) + ' J');
        };
      };
      const a = col(0.65, K.m('teal', { glow: 0.35 }), ['useful', '有用']),
        b = col(1.45, K.m('red', { glow: 0.5 }), ['heat', '热']);
      const fl = K.dots(26, 0.035, 'amber', { mo: { glow: 1 } }),
        fh = K.dots(26, 0.035, 'red', { mo: { glow: 1 } });
      K.tube(
        [
          [-0.05, 0.8, 0],
          [0.2, 0.8, 0.3],
          [0.65, 0.4, 0.3],
          [0.65, 0.3, 0.1],
        ],
        0.03,
        'copper',
      );
      K.tube(
        [
          [-0.05, 0.95, 0],
          [0.3, 1.1, -0.3],
          [1.1, 0.9, -0.3],
          [1.45, 0.4, -0.1],
        ],
        0.03,
        'copper',
      );
      const inp = K.txt('', -1.55, 1.75, 0, 0.17);
      K.grab(fw, 'E', [0, 0.0013, 0], { at: [-0.4, 0.3, 0.1] });
      return (s, i, x) => {
        fw.rotation.z = -x.t * s.w;
        a(s.out);
        b(s.loss);
        inp.set(['in ' + f(s.in, 0) + ' J', '输入 ' + f(s.in, 0) + ' J']);
        for (let k = 0; k < 26; k++) {
          const u = (k / 26 + x.t * 0.5) % 1,
            on = x.t > 0 && !x.done;
          const y = u < 0.5;
          on && k < 26 * i.e ? fl.at(k, -0.05 + u * 0.7, 0.8 - u * 0.4 + Math.sin(u * 3.1) * 0.1, 0.34) : fl.off(k);
          on && k < 26 * (1 - i.e) ? fh.at(k, -0.05 + u * 1.5, 0.98 + Math.sin(u * 3) * 0.12 - u * 0.4, -0.24) : fh.off(k);
        }
      };
    },
  },
  28: {
    v: { c: [0, 0.9, 0], s: [4.7, 2.7, 1.5], az: -20, el: 18 },
    macro: [-1.6, 0.6, 0.2, 1.3],
    b(K, i) {
      const S = 0.4;
      K.base(5, 0.22, 1, 0, 0, 0, { m: 'dark' });
      K.box(4.8, 0.1, 0.5, 'steel', 0, 0.27, 0);
      K.ruler(10 * S, 0, 10, 0.5, -2.1 + 5 * S, 0.23, 0.42, { rx: -HALF, w: 0.16, maj: 2 });
      const n = 60,
        hot = Array.from({ length: n }, (_, k) => {
          const m = K.mine('steel', { glow: 0.001, color: '#8a8f92' });
          m.emissive.set('#ff3a08');
          return K.box((10 * S) / n + 0.003, 0.012, 0.46, m, -2.1 + ((k + 0.5) * 10 * S) / n, 0.326, 0, { r: 0, cast: false });
        });
      const g = K.grp(0, 0.33, 0, { tag: 1 }),
        pad = K.mine('coal');
      pad.emissive.set('#ff4a10');
      K.box(0.5, 0.13, 0.44, pad, 0, 0.065, 0, { p: g });
      K.box(0.56, 0.12, 0.5, 'iron', 0, 0.19, 0, { p: g });
      K.cyl(0.05, 0.05, 0.5, 'steel', 0, 0.45, 0, { p: g });
      K.cyl(0.2, 0.2, 0.12, 'brass', 0, 0.72, 0, { p: g });
      const sm = K.dots(14, 0.05, 'white', { mo: { op: 0.3 } }),
        ro = K.rod([0, 0, 0], [1, 0, 0], 0.016, 'cream');
      K.cyl(0.14, 0.14, 0.4, 'wood', 2.3, 0.55, 0, { ax: 'z' });
      K.cyl(0.09, 0.09, 1.3, 'glass', 1.7, 1.45, -0.55);
      K.box(0.06, 2, 0.05, 'steel', 1.7, 1.1, -0.72);
      K.cyl(0.2, 0.24, 0.07, 'iron', 1.7, 0.035, -0.72);
      for (const q of [0.98, 1.95]) K.box(0.22, 0.05, 0.2, 'brass', 1.7, q, -0.64);
      const th = K.cyl(0.05, 0.05, 1, 'red', 1.7, 0, -0.55, { mo: { glow: 0.8 } });
      K.ball(0.12, 'red', 1.7, 0.8, -0.55, { mo: { glow: 0.8 } });
      const l = K.txt('', 1.7, 2.3, -0.55, 0.19),
        a = K.arrow('f', { r: 0.045, k: 0.12 });
      K.grab(g, 'f', [0, 0.1, 0], { at: [0, 0.72, 0] });
      return (s, i, x) => {
        const X = -2.1 + s.x * S;
        g.position.x = X;
        ro.set([X + 0.3, 0.55, 0], [2.3, 0.55, 0]);
        pad.emissiveIntensity = Math.min(1.6, s.Q / 45);
        hot.forEach((h, k) => {
          const q = ((k + 0.5) * 10) / n;
          h.material.emissiveIntensity = q < s.x ? Math.min(1.5, i.f * 0.16) * Math.exp(-(s.x - q) * 0.28) + 0.03 : 0;
        });
        const h = Math.min(1.15, 0.02 + (s.Q / 60) * 1.1);
        th.scale.y = h;
        th.position.y = 0.85 + h / 2;
        l.set(f(s.Q, 1) + ' J');
        a.set(X - 0.28, 0.5, 0.3, x.on || x.done ? -i.f * 0.12 : 0, 0, 0);
        for (let k = 0; k < 14; k++) {
          const u = (k / 14 + x.t * 0.5) % 1;
          x.on
            ? sm.at(k, X - 0.2 - u * 0.3 + Math.sin(k * 3) * 0.1, 0.4 + u * 0.7, Math.cos(k * 5) * 0.15, (0.4 + u * 1.4) * Math.min(1, s.Q / 25))
            : sm.off(k);
        }
      };
    },
  },
  29: {
    v: { c: [-0.2, 1.35, 0], s: [4.8, 3.3, 1.5], az: -10, el: 8 },
    re: ['R', 'q'],
    nog: 1,
    macro: [0.9, 2.2, 0.1, 1.4],
    b(K, i) {
      const r = i.R,
        h0 = i.q * r,
        S = Math.min(2.75 / Math.max(h0, 2 * r + 0.2), 4.6 / (h0 * 1.732 + r * 3.6)),
        ox = 2.3 - r * 1.9 * S,
        X = (x) => ox + x * S,
        Y = (y) => 0.25 + y * S,
        sl = 30 * R,
        Lx = h0 / Math.tan(sl),
        P = [];
      for (let k = 0; k <= 12; k++) P.push([-Lx - r * 0.7 + (Lx * k) / 12, h0 * (1 - k / 12), 0]);
      P.push([-r * 0.35, 0, 0]);
      for (let k = 0; k <= 48; k++) {
        const a = (Math.PI * 2 * k) / 48;
        P.push([r * Math.sin(a), r - r * Math.cos(a), ((k / 48 - 0.5) * 0.24) / S]);
      }
      P.push([r * 0.9, 0, 0.12 / S], [r * 1.7, 0, 0.12 / S]);
      for (const z of [-0.08, 0.08])
        K.tube(
          P.map((p) => [X(p[0]), Y(p[1]), p[2] * S + z]),
          0.02,
          'teal',
          { seg: 260, tight: 1 },
        );
      const t = K.dots(60, 0.1, 'cedar', { box: [0.03, 0.02, 0.24] });
      for (let k = 0; k < 48; k++) {
        const a = (Math.PI * 2 * (k + 0.5)) / 48;
        t.at(k, X((r + 0.03 / S) * Math.sin(a)), Y(r - (r + 0.03 / S) * Math.cos(a)), ((k + 0.5) / 48 - 0.5) * 0.24, 1, 0, a);
      }
      for (let k = 0; k < 12; k++) t.at(48 + k, X(-Lx - r * 0.7 + (Lx * (k + 0.5)) / 12), Y(h0 * (1 - (k + 0.5) / 12)) - 0.03, 0, 1, 0, -sl);
      const tx = X(-Lx - r * 0.7);
      for (const z of [-0.2, 0.2])
        for (const d of [-0.12, 0.22]) K.rod([tx + d * 1.6, 0, z * 1.5], [tx + d, Y(h0) - 0.06 - Math.max(0, d) * 0.5, z], 0.025, 'cedar');
      K.ruler(h0 * S, 0, h0, h0 > 6 ? 0.5 : 0.25, tx - 0.3, Y(h0 / 2), 0.1, { ax: 'y', w: 0.18, maj: 4 });
      K.rod([X(0), 0.02, -0.35], [X(0), Y(2 * r) + 0.1, -0.35], 0.03, 'cedar');
      const g = K.grp(0, 0, 0, { tag: 1 });
      bogie(K, g, 'amber');
      g.scale.setScalar(0.8);
      const need = K.path(30, 0.01, 'red', { dash: 1, mo: { glow: 0.8 } });
      const lamp = K.ball(0.09, K.mine('green', { glow: 1 }), X(0), Y(2 * r) + 0.22, 0),
        l2 = K.txt('', X(0), Y(2 * r) + 0.46, 0, 0.16),
        pt = K.ball(0.035, 'white', 0, 0, 0, { mo: { glow: 1 } }),
        N = K.arrow('N', { r: 0.035, t: ['track pushes', '轨道推力'] });
      const run = loopRun(i.R, i.q);
      K.txt(['2.5 R', '2.5 R'], X(r * 1.1) + 0.28, Y(2.5 * r), 0.1, 0.14);
      K.turn('q', 0.5, 4, tx, 0.7, 0.24, { v: 1 });
      return (s, i, x) => {
        const th = s.fly ? 0 : s.th,
          px = X(s.x),
          py = Y(s.y),
          z = s.fly ? 0 : s.th > 0 && s.th < 6.28 ? (s.th / 6.283 - 0.5) * 0.24 : s.th >= 6.28 ? 0.12 : -0.12 * (s.x > -r * 0.5 ? 1 : 0);
        g.position.set(px - Math.sin(th) * 0.05, py + Math.cos(th) * 0.05, z);
        g.rotation.z = s.fly ? g.rotation.z - 0.04 * (x.on ? 1 : 0) : s.x < -r * 0.7 && s.th === 0 ? -sl : th;
        pt.position.set(px, py, z + 0.12);
        need.set((k) => [tx - 0.2 + ((X(r * 1.1) - tx) * k) / 24, Y(2.5 * r), 0], 25);
        const on = s.N > 0.02 && !s.fly;
        lamp.material.emissive.set(on ? '#28d070' : '#ff3020');
        lamp.material.emissiveIntensity = 1.8;
        const e = x.done || x.t >= x.T * 0.98;
        l2.set(
          e
            ? { through: ['stayed on', '没有脱轨'], fell: ['left the track', '脱离轨道'], back: ['rolled back', '滚回来了'] }[s.end] || ''
            : on
              ? ['touching', '接触']
              : ['no contact', '没有接触'],
        );
        const q = Math.min(0.7, (s.N / 9.81) * 0.1);
        N.set(px, py, 0.2, on && s.th > 0.01 ? -Math.sin(th) * q : 0, on && s.th > 0.01 ? Math.cos(th) * q : 0, 0);
      };
    },
  },
  30: {
    v: { c: [0, 1.1, 0], s: [4.4, 2.9, 1.5], az: -18, el: 14 },
    macro: [-1.2, 1, 0.2, 1.4],
    b(K, i) {
      K.base(4.6, 0.16, 1.5, 0, 0, 0, { m: 'dark' });
      const B = K.grp(-1.45, 0.95, 0);
      K.cyl(0.46, 0.46, 1.3, 'glass', 0, 0, 0, { p: B });
      K.cyl(0.5, 0.5, 0.1, 'dark', 0, -0.7, 0, { p: B });
      K.cyl(0.5, 0.5, 0.1, 'dark', 0, 0.7, 0, { p: B });
      K.cyl(0.16, 0.16, 0.12, 'steel', 0, 0.8, 0, { p: B });
      const fm = K.mine('green', { glow: 0.7 }),
        lv = K.cyl(0.41, 0.41, 1, fm, 0, 0, 0, { p: B });
      const l = K.txt('', -1.45, 2.05, 0, 0.19);
      K.tube(
        [
          [-1.45, 1.8, 0],
          [-0.9, 1.95, 0.1],
          [-0.5, 1.2, 0.1],
          [-0.2, 0.6, 0.1],
        ],
        0.025,
        'red',
      );
      K.tube(
        [
          [-1.05, 0.26, 0.1],
          [-0.7, 0.22, 0.3],
          [-0.3, 0.3, 0.3],
        ],
        0.025,
        'black',
      );
      for (const x of [0.2, 1.3]) {
        K.box(0.1, 0.3, 0.7, 'iron', x - 0.22, 0.3, 0);
      }
      const ro = [0.05, 0.33, 1.17, 1.45].map((x) => {
        const q = K.grp(x, 0.32, 0);
        K.cyl(0.12, 0.12, 0.8, 'steel', 0, 0, 0, { p: q, ax: 'z' });
        K.box(0.03, 0.22, 0.82, 'dark', 0, 0, 0, { p: q });
        return q;
      });
      const car = K.grp(0.75, 0.44, 0, { tag: 1 });
      K.box(1.7, 0.2, 0.56, 'amber', 0, 0.24, 0, { p: car, r: 0.08 });
      K.box(0.8, 0.22, 0.5, 'glass', -0.1, 0.43, 0, { p: car });
      K.box(0.8, 0.04, 0.5, 'amber', -0.1, 0.55, 0, { p: car });
      const wh = [-0.56, 0.56].flatMap((x) =>
        [-0.29, 0.29].map((z) => {
          const w = K.grp(x, 0.1, z, { p: car });
          K.cyl(0.17, 0.17, 0.1, 'rubber', 0, 0, 0, { p: w, ax: 'z' });
          K.box(0.24, 0.04, 0.11, 'alu', 0, 0, 0, { p: w });
          return w;
        }),
      );
      const hl = K.glow(1.65, 0.7, 0, 0.5, '#fff2b0'),
        ck = K.show(0.75, 1.75, -0.5, 1.2, 0.38);
      K.box(0.07, 1.3, 0.07, 'alu', 0.75, 0.95, -0.56);
      K.grab(B, 'E', [0, 0.013, 0], { at: [0, 0.3, 0.4] });
      return (s, i, x) => {
        const k = s.left / 100,
          h = Math.max(0.002, k * 1.28);
        lv.scale.y = h;
        lv.position.y = -0.64 + h / 2;
        const q = s.left / i.E;
        fm.color.setHSL(0.33 * q, 0.7, 0.45);
        fm.emissive.copy(fm.color);
        l.set(f(s.left, 0) + ' Wh');
        const a = s.left > 0 ? x.k * 40 * (1 + i.P / 20) : 40 * (1 + i.P / 20);
        wh.forEach((w) => (w.rotation.z = -a));
        ro.forEach((w) => (w.rotation.z = a * 1.4));
        hl.scale.setScalar(s.left > 0 && x.t > 0 ? 0.3 + i.P * 0.012 : 0.01);
        ck.set(f(s.h, 2) + ' h');
      };
    },
  },
};
