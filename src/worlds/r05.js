/* 05 Water hall: apparatus */
const f = (x, d = 2) => x.toFixed(d),
  HALF = Math.PI / 2,
  R = Math.PI / 180,
  OR = '#ff6a3d',
  BL = '#2f8fd8',
  GR = '#38a45c',
  hs = (k, q) => {
    const v = Math.sin(k * 127.1 + q * 311.7) * 43758.5453;
    return v - Math.floor(v);
  };
/* glass tank in an aluminium frame on a rubber-footed base; .level(h) moves the water */
const tank = (K, w, h, d, x = 0, y = 0, z = 0, lv = 0.94) => {
  K.box(w + 0.18, 0.1, d + 0.18, 'alu', x, y - 0.05, z);
  if (!K.soft && y > 0.12) K.base(w + 0.4, y - 0.1, d + 0.4, x, 0, z, { m: 'dark' });
  for (const s of [-1, 1]) {
    K.box(w, h, 0.03, 'glass', x, y + h / 2, z + (s * d) / 2, { r: 0 });
    K.box(0.03, h, d, 'glass', x + (s * w) / 2, y + h / 2, z, { r: 0 });
    for (const q of [-1, 1]) K.box(0.05, h + 0.04, 0.05, 'alu', x + (s * w) / 2, y + h / 2, z + (q * d) / 2);
    K.box(w + 0.05, 0.035, 0.05, 'alu', x, y + h + 0.02, z + (s * d) / 2);
    K.box(0.05, 0.035, d + 0.05, 'alu', x + (s * w) / 2, y + h + 0.02, z);
  }
  const W = K.box(w - 0.04, 1, d - 0.04, 'water', x, 0, z, { r: 0, cast: false });
  const top = K.box(w - 0.04, 0.012, d - 0.04, K.m('water', { op: 0.5, color: '#a9dfe6' }), x, 0, z, { r: 0, cast: false });
  W.level = (l) => {
    W.scale.y = Math.max(0.001, l);
    W.position.y = y + l / 2;
    top.position.y = y + l;
    return W;
  };
  W.level(h * lv);
  return W;
};
const bub = (K, n, x, y, z, w, h, d) => {
  const b = K.dots(n, 0.02, K.m('white', { op: 0.55 }));
  return (t) => {
    for (let k = 0; k < n; k++) {
      const u = (k * 0.618 + t * (0.08 + (k % 5) * 0.02)) % 1;
      b.at(k, x + (hs(k, 1) - 0.5) * w + Math.sin(t * 2 + k) * 0.02, y + u * h, z + (hs(k, 2) - 0.5) * d, 0.5 + (k % 4) * 0.3);
    }
  };
};
export default {
  41: {
    v: { c: [0.1, 1.8, 0], s: [3.4, 3.9, 1.3], az: -16, el: 5 },
    macro: [0.2, 2.2, 0.2, 1.3],
    b(K, i) {
      const H = 3.3,
        S = 3 / 12,
        Y0 = 0.2 + 3.15;
      const w = tank(K, 1.9, H, 1.1, -0.2, 0.2, 0, 3.15 / H);
      const bb = bub(K, 26, -0.2, 0.3, 0, 1.6, 3, 0.9);
      K.ruler(3, 12, 0, 0.5, -1.02, Y0 - 1.5, 0.5, { ax: 'y', w: 0.2, maj: 2 });
      const g = K.grp(0, 0, 0, { tag: 1 });
      K.ball(0.27, 'brass', 0, 0, 0, { p: g });
      K.cyl(0.19, 0.19, 0.1, 'glass', 0, 0, 0.23, { p: g, ax: 'z' });
      K.tor(0.19, 0.035, 'copper', 0, 0, 0.27, { p: g });
      K.cyl(0.3, 0.34, 0.08, 'iron', 0, -0.27, 0, { p: g });
      K.tor(0.06, 0.02, 'steel', 0, 0.31, 0, { p: g });
      K.grab(g, 'd', [0, -S, 0]);
      const c = K.rod([0, 0, 0], [0, 1, 0], 0.014, 'black');
      K.box(0.1, 1, 0.1, 'alu', -1.25, 3.4, 0);
      K.box(1.5, 0.08, 0.1, 'alu', -0.6, 3.9, 0);
      const d = K.dial(1.35, 2.5, 0, 0.52, 120, 'kPa', { div: 4 });
      K.box(0.07, 2.3, 0.07, 'alu', 1.35, 1.25, -0.08);
      K.cyl(0.25, 0.28, 0.08, 'iron', 1.35, 0.1, -0.05);
      const ar = Array.from({ length: 8 }, () => K.arrow('P', { r: 0.022 }));
      return (s, i, x) => {
        const y = Y0 - s.y * S;
        g.position.set(-0.2, y, 0);
        c.set([-0.2, 3.86, 0], [-0.2, y + 0.3, 0]);
        d.set(s.p / 1000);
        bb(x.clock);
        const L = Math.min(0.42, (s.p / 118000) * 0.42);
        ar.forEach((a, k) => {
          const q = (k * Math.PI) / 4,
            r = 0.31 + L;
          a.set(-0.2 + Math.cos(q) * r, y + Math.sin(q) * r, 0.1, -Math.cos(q) * L, -Math.sin(q) * L, 0);
        });
      };
    },
  },
  42: {
    v: { c: [0, 1.45, 0], s: [3.8, 3.2, 1.5], az: -20, el: 10 },
    macro: [0, 1.6, 0.3, 1.6],
    b(K, i) {
      const h = 1.75,
        a = 0.95,
        W0 = 3.06,
        D0 = 1.46,
        w = tank(K, 3.1, h, 1.5, 0, 0.35, 0, 0.72),
        Y0 = 0.35 + h * 0.72;
      /* gantry that lowers the block onto the water and lets go */
      for (const x of [-1.72, 1.72]) {
        K.rail(3.05, 0.12, x, 1.58, -0.86, { ax: 'y' });
        K.box(0.22, 0.04, 0.22, 'iron', x, 0.07, -0.86);
      }
      K.rail(3.56, 0.12, 0, 3.12, -0.86);
      K.box(0.14, 0.12, 1.0, 'alu', 0, 3.12, -0.42);
      K.pulley(0.12, 0, 2.98, 0.02, { rx: 0, w: 0.07 });
      const line = K.rod([0, 2.9, 0], [0, 2, 0], 0.009, 'black'),
        hk = K.grp(0, 0, 0);
      K.cyl(0.13, 0.13, 0.08, 'steel', 0, 0.04, 0, { p: hk });
      K.cyl(0.1, 0.1, 0.03, 'red', 0, 0.095, 0, { p: hk });
      const g = K.grp(0, 0, 0, { tag: 1 }),
        bm = K.mine('wood');
      K.box(a, a, a, bm, 0, 0, 0, { p: g, r: 0.03 });
      K.cyl(0.14, 0.14, 0.02, 'steel', 0, a / 2 + 0.005, 0, { p: g, cast: false });
      /* ten equal layers, so the wet part can be read off as a percentage */
      for (let k = 1; k < 10; k++) K.box(a + 0.006, k === 5 ? 0.014 : 0.007, a + 0.006, k === 5 ? 'red' : 'ink', 0, -a / 2 + (k * a) / 10, 0, { p: g, r: 0, cast: false });
      const gh = K.box(a * 1.012, 1, a * 1.012, K.m('blue', { op: 0.3 }), 0, 0, 0, { r: 0, cast: false });
      const bb = bub(K, 18, 0, 0.4, 0, 2.7, 1.0, 1.2);
      K.grab(g, 'r', (v) => [0, -a / v.w, 0], { go: 1 });
      K.ruler(1.4, 0, 14, 1, 1.42, 1.09, 0.772, { ax: 'y', w: 0.2, maj: 2 });
      const u = K.arrow('N', { r: 0.05, k: 0.09, t: ['water pushes up', '浮力'] }),
        d = K.arrow('g', { r: 0.05, k: 0.09 }),
        t = K.txt('', 0.9, Y0 + 0.2, 0.3, 0.18),
        sb = K.show(-0.85, 0.2, 1.02, 0.95, 0.26, { rx: -0.2 }),
        sw = K.show(0.85, 0.2, 1.02, 0.95, 0.26, { rx: -0.2, color: '#7fe0e8' });
      K.txt(['block weighs', '木块重'], -0.85, 0.47, 1.0, 0.13);
      K.txt(['water moved weighs', '排开的水重'], 0.85, 0.47, 1.0, 0.13);
      const su = K.surf(K.soft ? 8 : 30, 6, W0, D0, K.m('water', { op: 0.26, color: '#c6eef2' }), 0, Y0 + 0.004, 0);
      return (s, i, x) => {
        bm.color.setHSL(0.08, 0.5, 0.62 - (i.r / 1000) * 0.36);
        /* the water the block pushes aside raises the level: volume over area */
        const Y = Y0 + (s.f * a * a * a) / (W0 * D0),
          y = Y + a / 2 - s.f * a;
        w.level(Y - 0.35);
        su.position.y = Y + 0.004;
        g.position.y = y;
        const up = Math.min(1, x.t * 1.4),
          top = y + a / 2 + up * 0.55;
        hk.position.y = Math.min(2.72, x.t > 0 ? Math.max(top, Y0 + a + up * 0.55) : top);
        line.set([0, 2.9, 0], [0, hk.position.y + 0.1, 0]);
        gh.scale.y = Math.max(0.001, s.f * a);
        gh.position.y = Y - (s.f * a) / 2;
        bb(x.clock);
        u.set(-0.75, y - a / 2, 0.5, 0, s.up * 0.09, 0);
        d.set(0.75, y + 0.1, 0.5, 0, -s.wt * 0.09, 0);
        t.position.set(-0.62, Y + 0.12, 0.62);
        t.set(f(s.f * 100, 0) + '%');
        sb.set(f(s.wt, 2) + ' N');
        sw.set(f(s.up, 2) + ' N');
        su.set((a, b) => Math.sin(a * 5 - x.t * 6) * 0.012 * Math.exp(-x.t * 0.7) * (x.t > 0 ? 1 : 0));
      };
    },
  },
  43: {
    v: { c: [0, 1.7, 0], s: [3.4, 3.8, 1.5], az: -18, el: 6 },
    macro: [0, 1.6, 0.2, 1.3],
    b(K, i) {
      const w = tank(K, 2.1, 2.95, 1.4, 0, 0.2, 0, 0.93),
        Y0 = 0.2 + 2.95 * 0.93,
        S = 0.78;
      K.mesh(
        K.geo('sf', () => K.box(2, 0.1, 1.3, 'sand').geometry),
        'sand',
        0,
        0.26,
        0,
      );
      for (let k = 0; k < 5; k++) {
        const q = (k - 2) * 0.4;
        K.tube(
          [
            [q, 0.3, -0.4],
            [q + 0.06, 0.55, -0.42],
            [q - 0.05, 0.8, -0.38],
            [q + 0.04, 1.05 + (k % 2) * 0.2, -0.4],
          ],
          0.018,
          'green',
        );
      }
      const g = K.grp(0, 0, 0, { tag: 1 });
      K.box(1, 0.62, 0.7, 'cedar', 0, -0.19, 0, { p: g, r: 0.03 });
      K.cyl(0.35, 0.35, 1, 'cedar', 0, 0.12, 0, { p: g, ax: 'x', arc: Math.PI, rx: 0 });
      for (const x of [-0.36, 0, 0.36]) K.box(0.08, 0.66, 0.73, 'brass', x, -0.18, 0, { p: g });
      K.box(0.16, 0.18, 0.06, 'brass', 0, 0.06, 0.37, { p: g });
      K.tor(0.06, 0.02, 'steel', 0, 0.5, 0, { p: g });
      const c = K.rod([0, 0, 0], [0, 1, 0], 0.013, 'black');
      K.box(2.5, 0.1, 0.12, 'alu', 0, 3.75, 0);
      for (const x of [-1.2, 1.2]) K.box(0.09, 3.7, 0.09, 'alu', x, 1.9, 0);
      const sc = K.dial(0, 3.42, 0.1, 0.3, 200, 'N', { div: 4 });
      const bb = bub(K, 24, 0, 0.3, 0, 1.8, 2.5, 1.1),
        dn = K.arrow('F', { r: 0.045, t: ['push down', '向下压'] }),
        up = K.arrow('N', { r: 0.05, t: ['push up', '向上压'] });
      K.ruler(3 * S, 3, 0, 0.1, 0.98, Y0 - 1.5 * S, 0.72, { ax: 'y', w: 0.18 });
      K.grab(g, 'd', [0, -S, 0]);
      return (s, i, x) => {
        const e = (s.a / 0.17) * 0.82,
          top = Y0 - s.top * S * 0.78 + 0.0,
          y = top - 0.45 * e;
        g.scale.setScalar(e);
        g.position.y = y;
        c.set([0, 3.15, 0], [0, y + 0.5 * e, 0]);
        sc.set(s.T);
        bb(x.clock);
        const k = 0.0011;
        const a = s.pt * s.a * s.a,
          b = s.pb * s.a * s.a;
        dn.val = a;
        up.val = b;
        dn.set(-0.62, y + 0.45 * e + Math.min(0.9, a * 0.0022), 0.5, 0, -Math.min(0.9, a * 0.0022), 0);
        up.set(0.62, y - 0.5 * e - Math.min(0.95, b * 0.0022), 0.5, 0, Math.min(0.95, b * 0.0022), 0);
      };
    },
  },
  44: {
    v: { c: [0.1, 1.2, 0], s: [4.5, 3, 1.3], az: -14, el: 12 },
    macro: [-1.1, 1.2, 0.2, 1.2],
    b(K, i) {
      K.base(4, 0.16, 1.4, 0, 0, 0, { m: 'dark' });
      const oil = K.m('amber', { op: 0.7 });
      K.cyl(0.16, 0.16, 1.3, 'glass', -1.3, 0.85, 0, { open: true });
      const o1 = K.cyl(0.14, 0.14, 1, oil, -1.3, 0, 0);
      K.cyl(0.1, 0.1, 1.7, oil, -0.4, 0.28, 0, { ax: 'x' });
      K.cyl(0.12, 0.12, 1.7, 'glass', -0.4, 0.28, 0, { ax: 'x', open: true });
      const cyl = K.cyl(1, 1, 1.0, 'glass', 0.75, 0.7, 0, { open: true }),
        o2 = K.cyl(1, 1, 1, oil, 0.75, 0, 0),
        rim = K.tor(1, 0.035, 'brass', 0.75, 1.2, 0, { ax: 'y' });
      const p1 = K.grp(-1.3, 0, 0, { tag: 1 });
      K.cyl(0.14, 0.14, 0.08, 'steel', 0, 0, 0, { p: p1 });
      K.cyl(0.035, 0.035, 0.9, 'steel', 0, 0.48, 0, { p: p1 });
      K.cyl(0.15, 0.15, 0.06, 'red', 0, 0.95, 0, { p: p1 });
      const p2 = K.grp(0.75, 0, 0, { tag: 1 }),
        d2 = K.cyl(1, 1, 0.1, 'steel', 0, 0, 0, { p: p2 });
      K.cyl(0.09, 0.09, 0.5, 'steel', 0, 0.28, 0, { p: p2 });
      K.box(1.5, 0.08, 0.8, 'teal', 0, 0.55, 0, { p: p2 });
      const car = K.grp(0, 0.6, 0, { p: p2 });
      K.box(0.9, 0.16, 0.44, 'red', 0, 0.17, 0, { p: car, r: 0.06 });
      K.box(0.46, 0.16, 0.4, 'glass', -0.04, 0.33, 0, { p: car });
      for (const x of [-0.28, 0.28]) for (const z of [-0.2, 0.2]) K.cyl(0.09, 0.09, 0.06, 'rubber', x, 0.09, z, { p: car, ax: 'z' });
      const a = K.arrow('F', { r: 0.045, k: 0.035 }),
        b = K.arrow('N', { r: 0.06, t: ['lift', '举力'] }),
        d = K.dial(-0.4, 1.25, -0.2, 0.34, 100, 'kPa', { div: 4 });
      K.cyl(0.03, 0.03, 0.7, 'steel', -0.4, 0.62, -0.25);
      K.grab(p1, 'F', [0, -0.05, 0], { at: [0, 0.8, 0] });
      return (s, i) => {
        const r = Math.min(0.92, 0.16 * Math.sqrt(i.A / 2) * 1.25);
        cyl.scale.set(r + 0.02, 1, r + 0.02);
        rim.scale.set(r + 0.02, 1, r + 0.02);
        d2.scale.set(r, 1, r);
        const y1 = 1.42 - s.d * 0.12,
          y2 = 0.62 + s.up * 0.12;
        p1.position.y = y1;
        p2.position.y = y2;
        o1.scale.y = y1 - 0.24;
        o1.position.y = 0.24 + (y1 - 0.24) / 2;
        o2.scale.set(r, y2 - 0.24, r);
        o2.position.y = 0.24 + (y2 - 0.24) / 2;
        b.val = (i.F * i.A) / 2;
        a.set(-1.3, y1 + 1.02 + i.F * 0.035, 0.1, 0, -i.F * 0.035, 0);
        b.set(1.75, y2 + 0.1, 0.75, 0, Math.min(1.35, ((i.F * i.A) / 2) * 0.0095), 0);
        d.set(s.p / 1000);
      };
    },
  },
  45: {
    v: { c: [0, 1, 0], s: [4.8, 2.5, 1], az: -12, el: 10 },
    macro: [0.2, 1.05, 0.2, 1.3],
    b(K, i) {
      const L = 2.2,
        N = 40;
      K.base(4.8, 0.14, 1, 0, 0, 0, { m: 'dark' });
      for (const x of [-1.9, 1.9]) K.box(0.14, 0.6, 0.5, 'iron', x, 0.42, 0);
      const rad = (x) => {
        const q = Math.min(1, Math.max(0, (Math.abs(x) - 0.5) / 0.6)),
          s = q * q * (3 - 2 * q);
        return 0.52 * Math.sqrt((i0.A + (60 - i0.A) * s) / 60);
      };
      let i0 = i;
      const rings = Array.from({ length: 13 }, (_, k) =>
          K.tor(1, 0.018, k === 0 || k === 12 ? 'brass' : 'glass', -L + (k * L) / 6, 1.05, 0, { ax: 'x' }),
        ),
        seg = Array.from({ length: N }, (_, k) => K.cyl(1, 1, (2 * L) / N, 'glass', 0, 1.05, 0, { ax: 'x', open: true, seg: 28 })),
        wat = Array.from({ length: N }, (_, k) =>
          K.cyl(1, 1, (2 * L) / N + 0.002, K.m('water', { op: 0.3 }), 0, 1.05, 0, { ax: 'x', open: true, seg: 24 }),
        );
      const n = 130,
        d = K.dots(n, 0.028, 'red', { mo: { glow: 0.7 }, tag: 1 }),
        cum = [];
      const v1 = K.arrow('v', { r: 0.045, k: 0.28 }),
        v2 = K.arrow('v', { r: 0.045, k: 0.28 }),
        t1 = K.txt('', -1.6, 1.85, 0, 0.17),
        t2 = K.txt('', 0, 1.85, 0, 0.17);
      K.ruler(1, 0, 0.5, 0.05, 0, 0.16, 0.4, { rx: -HALF, w: 0.16 });
      let key = '';
      K.turn('A', 15, 60, 0, 1.7, 0.2, { v: 1 });
      return (s, i, x) => {
        i0 = i;
        if (key !== i.A) {
          key = i.A;
          for (let k = 0; k < N; k++) {
            const X = -L + ((k + 0.5) * 2 * L) / N,
              r = rad(X);
            seg[k].position.x = wat[k].position.x = X;
            seg[k].scale.set(1, r, r);
            wat[k].scale.set(1, r * 0.96, r * 0.96);
          }
          rings.forEach((q, k) => q.scale.set(1, rad(-L + (k * L) / 6) + 0.01, rad(-L + (k * L) / 6) + 0.01));
          cum.length = 0;
          let t = 0;
          for (let k = 0; k <= 200; k++) {
            cum.push(t);
            const X = -L + (k / 200) * 2 * L;
            t += (rad(X) / 0.52) ** 2;
          }
        }
        const T = cum[200],
          q = (x.t * s.v1 * 2.0) / ((2 * L) / 200);
        for (let k = 0; k < n; k++) {
          const a = hs(k, 4) * T,
            u = (a + q) % T;
          let lo = 0,
            hi = 200;
          while (hi - lo > 1) {
            const m = (lo + hi) >> 1;
            cum[m] <= u ? (lo = m) : (hi = m);
          }
          const X = -L + ((lo + (u - cum[lo]) / (cum[hi] - cum[lo])) / 200) * 2 * L,
            r = rad(X) * 0.82,
            an = hs(k, 3) * 6.283,
            rr = Math.sqrt(hs(k, 1)) * r;
          d.at(k, X, 1.05 + Math.sin(an) * rr, Math.cos(an) * rr);
        }
        v1.set(-2, 1.05, 0.56, s.v1 * 0.28, 0, 0);
        v2.set(-0.35, 1.05, 0.56, s.v2 * 0.28, 0, 0);
        t1.set(f(s.v1, 1) + ' m/s');
        t2.set(f(s.v2, 1) + ' m/s');
      };
    },
  },
  46: {
    v: { c: [0.1, 1.45, 0], s: [4.6, 3.4, 1.2], az: -8, el: 6 },
    macro: [-1.3, 1.1, 0.2, 1.2],
    b(K, i) {
      const S = 0.72,
        X0 = -1.05,
        Y = 0.12;
      K.box(4.8, 0.12, 1.4, 'lime', 0.1, 0.06, 0);
      K.ruler(3.6 * S, 0, 3.6, 0.1, X0 + 1.8 * S, Y + 0.005, 0.45, { rx: -HALF, w: 0.18 });
      const st = K.box(1.1, 1, 1, 'tealD', X0 - 0.56, 0, 0);
      const w = K.box(1, 1, 0.9, 'water', X0 - 0.56, 0, 0, { r: 0, cast: false }),
        g1 = K.box(1.08, 1, 0.98, 'glass', X0 - 0.56, 0, 0, { r: 0 });
      const nz = K.cyl(0.05, 0.05, 0.1, 'brass', X0 + 0.02, 0, 0, { ax: 'x' });
      const j = K.path(60, 0.03, K.m('water', { op: 0.85, color: '#58c0dc' }), { tag: 1 }),
        dr = K.dots(50, 0.022, K.m('water', { op: 0.8, color: '#a9ebf5' }));
      const pan = K.grp(0, Y + 0.05, 0);
      K.box(0.34, 0.12, 0.5, 'brass', 0, 0, 0, { p: pan });
      const h = K.arrow('x', { r: 0.035, t: ['depth', '水深'] }),
        v = K.arrow('v', { r: 0.04, k: 0.13 });
      K.grab(K.knob(0.07, X0 - 1.2, 1, 0.3), 'h', [0, S * 0.75, 0]);
      const kb = K.g.children.at(-1);
      return (s, i, x) => {
        const yh = Y + i.y * S,
          H = i.h * S * 0.75;
        st.scale.y = Math.max(0.1, yh - Y - 0.1);
        st.position.y = Y + (yh - Y - 0.1) / 2;
        w.scale.y = H + 0.1;
        w.position.y = yh - 0.1 + (H + 0.1) / 2;
        g1.scale.y = 3 * S * 0.75 + 0.25;
        g1.position.y = yh - 0.1 + g1.scale.y / 2;
        nz.position.y = yh;
        const T = s.T,
          u = Math.min(1, x.t / 1),
          P = (q) => [X0 + 0.06 + s.v * T * q * S * 0.98, yh - i.y * S * q * q, 0];
        j.set((k) => P((u * k) / 50), x.t > 0 ? 51 : 0);
        for (let k = 0; k < 50; k++) {
          const q = (k * 0.618 + x.t * 1.4) % 1;
          if (x.t < 1) {
            dr.off(k);
            continue;
          }
          if (k < 25) {
            const p = P(q);
            dr.at(k, p[0], p[1] + Math.sin(k) * 0.02, Math.cos(k * 3) * 0.03);
          } else dr.at(k, X0 + s.X * S + Math.cos(k * 2.4) * q * 0.25, Y + 0.1 + (q - q * q) * 0.5, Math.sin(k * 2.4) * q * 0.25, 0.8);
        }
        pan.position.x = X0 + s.X * S;
        h.set(X0 - 1.0, yh + H, 0.52, 0, -H, 0);
        v.set(X0 + 0.1, yh, 0.12, s.v * 0.13, 0, 0);
        kb.position.y = yh + H;
      };
    },
  },
  47: {
    v: { c: [0, 1.4, 0], s: [4.6, 3.1, 1], az: -10, el: 7 },
    macro: [0, 1.2, 0.2, 1.3],
    b(K, i) {
      const N = 40,
        L = 2.2,
        y = 0.85;
      K.base(4.7, 0.14, 0.9, 0, 0, 0, { m: 'dark' });
      for (const x of [-1.9, 1.9]) K.box(0.14, 0.5, 0.4, 'iron', x, 0.36, 0);
      const seg = Array.from({ length: N }, () => K.cyl(1, 1, (2 * L) / N, 'glass', 0, y, 0, { ax: 'x', open: true, seg: 26 })),
        wt = Array.from({ length: N }, () => K.cyl(1, 1, (2 * L) / N + 0.002, K.m('water', { op: 0.36 }), 0, y, 0, { ax: 'x', open: true, seg: 22 }));
      const tb = [-1.45, 0].map((x) => {
        K.cyl(0.09, 0.09, 1.7, 'glass', x, y + 0.95, 0, { open: true });
        const c = K.cyl(0.075, 0.075, 1, K.m('water', { op: 0.8, color: '#2c8fc0' }), x, 0, 0);
        const r = K.tor(0.1, 0.012, 'red', x, 0, 0, { ax: 'y', mo: { glow: 1 } });
        return { c, r };
      });
      K.ruler(1.6, 0, 80, 2, -0.72, y + 1.15, 0, { ax: 'y', w: 0.2 });
      const n = 100,
        d = K.dots(n, 0.024, 'white', { mo: { op: 0.85 } }),
        lv = K.path(2, 0.008, 'amber', { mo: { glow: 1 } }),
        t = K.txt('', 0.75, 0, 0, 0.18),
        v2 = K.arrow('v', { r: 0.04, k: 0.22 }),
        v1 = K.arrow('v', { r: 0.04, k: 0.22 });
      K.turn('v', 1, 4, 1.9, 0.24, 0.42);
      return (s, i, x) => {
        const rt = 0.34 * Math.sqrt(i.u / s.v),
          rad = (X) => {
            const q = Math.min(1, Math.max(0, (Math.abs(X) - 0.3) / 0.6)),
              e = q * q * (3 - 2 * q);
            return rt + (0.34 - rt) * e;
          };
        for (let k = 0; k < N; k++) {
          const X = -L + ((k + 0.5) * 2 * L) / N,
            r = rad(X);
          seg[k].position.x = wt[k].position.x = X;
          seg[k].scale.set(1, r, r);
          wt[k].scale.set(1, r * 0.95, r * 0.95);
        }
        const base = 1.45,
          drop = s.hd * 2.0;
        const set = (o, top, r) => {
          const y0 = y + r * 0.9,
            h = Math.max(0.01, top - y0);
          o.c.scale.y = h;
          o.c.position.y = y0 + h / 2;
          o.r.position.y = top;
        };
        const top1 = y + base,
          top2 = Math.max(y + rt, y + base - drop);
        set(tb[0], top1, 0.34);
        set(tb[1], top2, rt);
        lv.set([
          [-1.45, top1, 0.11],
          [0.35, top1, 0.11],
        ]);
        t.position.y = (top1 + top2) / 2;
        t.set(f(s.hd * 100, 1) + ' cm');
        const q = x.t;
        for (let k = 0; k < n; k++) {
          let X = -L + ((k * 0.618 + q * 0.16) % 1) * 2 * L;
          const c = Math.exp(-((X / 0.7) ** 2));
          X += X > 0 ? c * 0.05 : -c * 0.05;
          const r = rad(X) * 0.8,
            a = hs(k, 3) * 6.283,
            rr = Math.sqrt(hs(k, 1)) * r;
          d.at(k, X, y + Math.sin(a) * rr, Math.cos(a) * rr);
        }
        v1.set(-1.95, y, 0.4, i.u * 0.22, 0, 0);
        v2.set(-0.25, y, 0.4, s.v * 0.22, 0, 0);
      };
    },
  },
  48: {
    v: { c: [0, 1.5, 0], s: [3.4, 3.4, 1], az: -10, el: 5 },
    macro: [0, 1.5, 0.1, 1.3],
    b(K, i) {
      const S = 4.6,
        y0 = 1.65,
        x1 = 0.5;
      K.base(2.4, 0.14, 1, 0, 0, 0, { m: 'dark' });
      K.box(2, 2.9, 0.08, 'oak', 0, 1.6, -0.22);
      K.tube(
        [
          [-x1, 3, 0],
          [-x1, 2, 0],
          [-x1, 1, 0],
          [-x1 * 0.92, 0.7, 0],
          [-x1 * 0.6, 0.48, 0],
          [0, 0.4, 0],
          [x1 * 0.6, 0.48, 0],
          [x1 * 0.92, 0.7, 0],
          [x1, 1, 0],
          [x1, 2, 0],
          [x1, 3, 0],
        ],
        0.12,
        'glass',
        { seg: 90, rs: 18 },
      );
      const wm = K.m('water', { op: 0.85, color: '#2c8fc0' });
      K.tube(
        [
          [-x1, 1, 0],
          [-x1 * 0.92, 0.7, 0],
          [-x1 * 0.6, 0.48, 0],
          [0, 0.4, 0],
          [x1 * 0.6, 0.48, 0],
          [x1 * 0.92, 0.7, 0],
          [x1, 1, 0],
        ],
        0.1,
        wm,
        { seg: 60, rs: 16 },
      );
      const a = K.cyl(0.1, 0.1, 1, wm, -x1, 0, 0),
        b = K.cyl(0.1, 0.1, 1, wm, x1, 0, 0),
        ra = K.tor(0.125, 0.014, 'red', -x1, 0, 0, { ax: 'y', tag: 1 }),
        rb = K.tor(0.125, 0.014, 'red', x1, 0, 0, { ax: 'y', tag: 1 });
      K.ruler(0.5 * S, -25, 25, 1, 0, y0, -0.14, { ax: 'y', w: 0.34 });
      K.tube(
        [
          [-x1, 3, 0],
          [-x1, 3.15, 0.02],
          [-0.8, 3.25, 0.1],
          [-1.2, 3, 0.2],
          [-1.25, 2.2, 0.3],
        ],
        0.04,
        'rubber',
      );
      const blb = K.ball(0.24, 'red', -1.25, 1.95, 0.3),
        pa = K.arrow('P', { r: 0.045 }),
        l1 = K.path(2, 0.008, 'amber', { mo: { glow: 1 } }),
        l2 = K.path(2, 0.008, 'amber', { mo: { glow: 1 } }),
        t = K.txt('', 1.2, y0, 0.1, 0.2);
      K.grab(blb, 'p', [0.0002, 0, 0]);
      return (s, i, x) => {
        const h = (s.h * S) / 2,
          ya = y0 - h,
          yb = y0 + h;
        a.scale.y = ya - 1;
        a.position.y = 1 + (ya - 1) / 2;
        b.scale.y = yb - 1;
        b.position.y = 1 + (yb - 1) / 2;
        ra.position.y = ya;
        rb.position.y = yb;
        const q = 1 - 0.28 * Math.min(1, i.p / 4000) * (x.t > 0 ? 1 : 0);
        blb.scale.set(q, 1.05, q);
        pa.set(-x1, 3.45, 0, 0, (-i.p / 4000) * 0.6, 0);
        l1.set([
          [-x1, ya, 0.13],
          [0.95, ya, 0.13],
        ]);
        l2.set([
          [x1, yb, 0.13],
          [0.95, yb, 0.13],
        ]);
        t.set(f(s.h * 100, 1) + ' cm');
      };
    },
  },
  49: {
    v: { c: [0, 1, 0], s: [4.4, 2.8, 1.8], az: -20, el: 14 },
    macro: [0.9, 0.95, 0.4, 1.2],
    b(K, i) {
      const Y = 0.95;
      const w = tank(K, 4, 1.15, 2, 0, 0.1, 0, 0.74);
      K.box(4.2, 0.2, 2.2, 'tealD', 0, -0.02, 0);
      const g = K.grp(0, 0, 0, { tag: 1 }),
        dk = K.grp(0, 0, 0, { p: g });
      for (let k = 0; k < 7; k++) K.cyl(0.16, 0.16, 2, 'cedar', -0.96 + k * 0.32, 0.12, 0, { p: dk, ax: 'z' });
      for (const z of [-0.7, 0.7]) K.box(2.2, 0.06, 0.1, 'oak', 0, 0.3, z, { p: dk });
      const cr = Array.from({ length: 25 }, (_, k) => {
        const q = K.grp(-0.62 + (k % 3) * 0.62, 0.5 + Math.floor(k / 9) * 0.36, -0.5 + (Math.floor(k / 3) % 3) * 0.5, { p: g });
        K.box(0.52, 0.34, 0.42, k % 2 ? 'oak' : 'wood', 0, 0, 0, { p: q });
        K.box(0.54, 0.05, 0.44, 'brass', 0, 0, 0, { p: q });
        return q;
      });
      K.ruler(0.9, 60, 0, 2, 1.32, 0.55, 1.03, { ax: 'y', w: 0.2 });
      const pt = K.grp(0, 0, 0, { p: g });
      K.box(0.3, 0.02, 0.02, 'red', 1.2, 0.04, 1.02, { p: pt });
      const su = K.surf(K.soft ? 10 : 36, 10, 3.92, 1.92, K.m('water', { op: 0.3, color: '#a6ecf2' }), 0, 0.1 + 1.15 * 0.74, 0),
        t = K.txt('', 0, 0, 0.6, 0.19),
        bb = bub(K, 16, 0, 0.15, 0, 3.6, 0.7, 1.6);
      K.grab(g, 'm', [0, -0.0016, 0], { at: [0, 0.3, 0.3] });
      return (s, i, x) => {
        const W = 0.1 + 1.15 * 0.74;
        const sc = Math.sqrt(i.A / 2);
        dk.scale.set(sc * 0.92, 1, sc * 0.92);
        g.position.y = W - s.wet * 1.5 - 0.0;
        const n = Math.round(i.m / 20);
        cr.forEach((c, k) => (c.visible = k < n));
        t.position.y = g.position.y + 0.75 + Math.floor(Math.max(0, n - 1) / 9) * 0.36;
        t.set('+' + f(s.d * 100, 1) + ' cm');
        g.rotation.z = Math.sin(x.t * 3.4) * 0.02 * Math.exp(-x.t);
        bb(x.clock);
        su.set((a, b) => Math.sin(Math.hypot(a, b) * 8 - x.t * 7) * 0.015 * Math.exp(-x.t * 0.8) * (x.t > 0 ? 1 : 0));
      };
    },
  },
  50: {
    v: { c: [0.05, 1.6, 0], s: [4.4, 3.6, 1.5], az: -14, el: 8 },
    macro: [0, 1.4, 0.4, 1.4],
    b(K, i) {
      K.box(4.4, 0.14, 1.4, 'lime', 0, 0.07, 0);
      K.box(1.5, 0.1, 0.7, 'cedar', -1.35, 2.95, 0, { rz: -0.06 });
      for (const z of [-0.33, 0.33]) K.box(1.5, 0.26, 0.05, 'cedar', -1.35, 3.06, z, { rz: -0.06 });
      for (const x of [-2, -0.95]) K.box(0.1, 2.8, 0.1, 'oak', x, 1.5, -0.3);
      const W = K.grp(0.05, 1.55, 0, { tag: 1 });
      for (const z of [-0.32, 0.32]) {
        K.tor(1.15, 0.05, 'cedar', 0, 0, z, { p: W });
        K.tor(0.82, 0.03, 'cedar', 0, 0, z, { p: W });
      }
      K.cyl(0.09, 0.09, 1.1, 'iron', 0, 0, 0, { p: W, ax: 'z' });
      for (let k = 0; k < 12; k++) {
        const q = K.grp(0, 0, 0, { p: W });
        q.rotation.z = (k * Math.PI) / 6;
        if (k < 6) for (const z of [-0.32, 0.32]) K.box(2.25, 0.06, 0.04, 'oak', 0, 0, z, { p: q });
        K.box(0.32, 0.03, 0.62, 'oak', 1.02, -0.02, 0, { p: q, rz: 0.5 });
      }
      for (const z of [-0.52, 0.52]) K.box(0.16, 1.6, 0.1, 'iron', 0.05, 0.85, z);
      const n = 160,
        d = K.dots(n, 0.035, K.m('water', { op: 0.8, color: '#7fdcee' }));
      K.box(1.42, 0.06, 0.58, 'water', -1.35, 3.03, 0, { r: 0, rz: -0.06 });
      K.box(2.6, 0.1, 1.1, 'water', 0.2, 0.19, 0, { r: 0 });
      const gn = K.grp(1.75, 0.5, 0.55);
      K.cyl(0.26, 0.26, 0.5, 'teal', 0, 0, 0, { p: gn, ax: 'z' });
      K.box(0.4, 0.3, 0.4, 'iron', 0, -0.25, 0, { p: gn });
      const bl = K.path(2, 0.014, 'rubber');
      bl.set([
        [0.1, 1.6, 0.56],
        [1.75, 0.74, 0.56],
      ]);
      const bulbs = Array.from({ length: 6 }, (_, k) => K.ball(0.09, K.mine('white', { glow: 0.01, color: '#ffe7a0' }), 1.75, 1.25 + k * 0.27, -0.2));
      K.box(0.06, 1.7, 0.06, 'alu', 1.75, 2, -0.3);
      const t = K.txt('', 1.75, 2.95, 0, 0.19);
      K.turn('Q', 1, 15, -1.75, 3.1, 0.2);
      return (s, i, x) => {
        W.rotation.z = -s.th;
        bulbs.forEach((b, k) => {
          const p = x.t > 0 ? Math.max(0, Math.min(1, s.W / 120 - k)) : 0;
          b.material.emissiveIntensity = 0.05 + p * 2.4;
        });
        t.set(f(s.W, 0) + ' W');
        const m = Math.min(n, 20 + i.Q * 9);
        for (let k = 0; k < n; k++) {
          if (k >= m) {
            d.off(k);
            continue;
          }
          const u = (k * 0.618 + x.t * 0.55 + (x.t ? 0 : 0)) % 1,
            z = (hs(k, 1) - 0.5) * 0.5;
          if (u < 0.25) {
            const q = u / 0.25;
            d.at(k, -0.62 + q * 0.75, 2.98 - q * q * 0.35, z);
          } else if (u < 0.8) {
            const q = (u - 0.25) / 0.55,
              a = 1.25 - q * 2.5;
            d.at(k, 0.05 + Math.cos(a) * 1.05, 1.55 + Math.sin(a) * 1.05, z);
          } else {
            const q = (u - 0.8) / 0.2;
            d.at(k, 0.45 - q * 0.3 + Math.sin(k) * 0.2, 0.55 - q * 0.35, z);
          }
        }
      };
    },
  },
};
