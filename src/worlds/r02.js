/* 02 Force workshop: apparatus */
const f = (x, d = 2) => x.toFixed(d),
  HALF = Math.PI / 2,
  R = Math.PI / 180,
  OR = '#ff6a3d',
  BL = '#2f8fd8',
  GR = '#38a45c';
export default {
  11: {
    v: { c: [0, 0.85, 0], s: [4.6, 2.9, 2], az: -28, el: 18 },
    macro: [-1.4, 0.7, 0.2, 1.4],
    b(K, i) {
      const S = 0.6,
        X = (x) => -1.9 + x * S;
      K.base(5.6, 0.2, 1.5, 0, 0, 0, { m: 'dark' });
      K.box(5.5, 0.06, 1.3, K.m('ice', { op: 0.95, color: '#dff4fb' }), 0, 0.22, 0, { recv: true });
      K.ruler(6 * S, 0, 6, 0.25, X(3), 0.255, 0.5, { rx: -HALF, w: 0.18, maj: 4 });
      const sl = K.grp(0, 0.25, 0, { tag: 1 });
      for (const z of [-0.22, 0.22]) {
        K.tube(
          [
            [-1, 0.05, z],
            [-0.3, 0.02, z],
            [0, 0.06, z],
            [0.12, 0.2, z],
          ],
          0.025,
          'brass',
          { p: sl },
        );
        K.box(0.05, 0.14, 0.05, 'alu', -0.8, 0.1, z, { p: sl });
        K.box(0.05, 0.14, 0.05, 'alu', -0.2, 0.1, z, { p: sl });
      }
      K.box(1, 0.06, 0.56, 'cedar', -0.5, 0.2, 0, { p: sl });
      const cr = Array.from({ length: 12 }, (_, n) => {
        const g = K.grp(-0.84 + (n % 4) * 0.22, 0.33 + Math.floor(n / 4) * 0.21, 0, { p: sl });
        K.box(0.2, 0.2, 0.4, n % 2 ? 'oak' : 'wood', 0, 0, 0, { p: g });
        K.box(0.21, 0.03, 0.41, 'brass', 0, 0.05, 0, { p: g });
        return g;
      });
      const dome = K.grp(-0.02, 0.42, 0, { p: sl });
      K.ball(0.17, 'glass', 0, 0.02, 0, { p: dome });
      const bob = K.grp(0, 0.15, 0, { p: dome });
      K.cyl(0.008, 0.008, 0.2, 'black', 0, -0.1, 0, { p: bob });
      K.ball(0.04, 'amber', 0, -0.21, 0, { p: bob });
      const rope = K.rod([0, 0, 0], [1, 0, 0], 0.016, 'cream');
      const w = K.grp(2.55, 0.5, 0);
      K.cyl(0.2, 0.2, 0.3, 'iron', 0, 0, 0, { p: w, ax: 'z' });
      K.box(0.14, 0.6, 0.5, 'teal', 0.12, -0.12, 0, { p: w });
      const d = K.dial(2.35, 1.3, -0.1, 0.4, 20, 'N', { div: 4 });
      K.box(0.07, 0.7, 0.07, 'alu', 2.35, 0.75, -0.16);
      const a = K.arrow('F', { r: 0.05, k: 0.045 }),
        b = K.arrow('a', { r: 0.045, k: 0.09 }),
        lb = K.txt('', 0, 0, 0, 0.17);
      K.grab(K.knob(0.08, 1.7, 0.55, 0.72), 'F', [0.08, 0, 0]);
      return (s, i, x) => {
        sl.position.x = X(s.x);
        const n = Math.round(i.m);
        cr.forEach((c, k) => (c.visible = k < n));
        bob.rotation.z = Math.atan(-(x.t > 0 && !x.done ? s.a : 0) / 9.81);
        rope.set([X(s.x) + 0.12, 0.45, 0], [2.4, 0.55, 0]);
        w.rotation.z = 0;
        d.set(i.F);
        lb.set(f(i.m, 1) + ' kg');
        lb.position.set(X(s.x) - 0.5, 0.75 + Math.ceil(n / 4) * 0.21, 0);
        a.set(X(s.x) + 0.15, 0.5, 0.3, i.F * 0.045, 0, 0);
        b.set(X(s.x) - 0.5, 0.62 + Math.ceil(n / 4) * 0.21, 0.35, s.a * 0.09, 0, 0);
      };
    },
  },
  12: {
    v: { c: [0, 0.8, 0], s: [5, 2.8, 1.5], az: 0, el: 16 },
    macro: [0, 0.8, 0.2, 1.3],
    b(K, i) {
      K.cyl(2.5, 2.6, 0.16, 'cedar', 0, 0.08, 0, { seg: 60, s: [1, 1, 0.55] });
      K.cyl(2.42, 2.42, 0.05, 'sand', 0, 0.16, 0, { seg: 60, s: [1, 1, 0.52] });
      for (const x of [-0.9, 0.9]) K.box(0.04, 0.012, 1.3, 'red', x, 0.19, 0, { r: 0 });
      K.box(0.03, 0.012, 1.3, 'white', 0, 0.19, 0, { r: 0 });
      const g = K.grp(0, 0, 0, { tag: 1 });
      K.cyl(0.028, 0.028, 4.4, 'cream', 0, 0.62, 0, { ax: 'z', p: g, rx: 0, ry: HALF });
      K.box(0.02, 0.3, 0.02, 'steel', 0, 0.46, 0, { p: g });
      K.ext(
        [
          [0, 0],
          [0.02, -0.26],
          [0.2, -0.16],
        ],
        0.01,
        'amber',
        0,
        0.62,
        0.03,
        { p: g },
      );
      const team = (s, c) =>
        [0, 1].map((k) => {
          const m = K.person(s * (1.35 + k * 0.62), 0.18, 0.06, { h: 0.86, cloth: c, ry: -s * HALF, p: g });
          m.arms.forEach((a) => (a.rotation.x = -1.35));
          m.rotation.z = -s * 0.28;
          return m;
        });
      team(-1, 'teal');
      team(1, 'red');
      const dl = K.dial(0, 2, -1.1, 0.44, 20, 'N', { min: -20, div: 4 });
      K.box(0.07, 1.7, 0.07, 'alu', 0, 0.9, -1.18);
      const l = K.arrow('F', { r: 0.055, k: 0.1, keep: 1 }),
        r = K.arrow('F', { r: 0.055, k: 0.1, keep: 1 }),
        n = K.arrow('R', { r: 0.065, k: 0.1, t: ['net', '合力'] });
      K.grab(K.knob(0.08, 1.1, 0.3, 0.8), 'r', [0.06, 0, 0]);
      K.grab(K.knob(0.08, -1.1, 0.3, 0.8), 'l', [-0.06, 0, 0]);
      return (s, i) => {
        g.position.x = s.x;
        l.set(-0.1 + s.x, 1.22, 0.1, -i.l * 0.1, 0, 0);
        r.set(0.1 + s.x, 1.22, 0.1, i.r * 0.1, 0, 0);
        n.set(s.x, 1.55, 0.1, s.n * 0.1, 0, 0);
        dl.set(s.n);
      };
    },
  },
  13: {
    v: { c: [0, 0.75, 0], s: [4.4, 2.6, 2], az: -20, el: 20 },
    macro: [-0.7, 0.5, 0.2, 1.3],
    b(K, i) {
      const S = 2.2;
      K.table(4.7, 1.5, { y: 0.3, leg: 0.01 });
      const mat = K.mine('rubber');
      K.box(3.4, 0.05, 0.8, mat, -0.5, 0.325, 0);
      K.ruler(1.1 * S, 0, 1.1, 0.05, -1.8 + 0.55 * S, 0.36, 0.55, { rx: -HALF, w: 0.16, maj: 2 });
      const tx = K.dots(120, 0.02, 'black', { box: [0.02, 0.02, 0.02] });
      const g = K.grp(0, 0.35, 0, { tag: 1 });
      K.box(0.6, 0.28, 0.5, 'wood', 0, 0.14, 0, { p: g });
      const w = [0, 1, 2, 3].map((k) => K.cyl(0.2, 0.2, 0.09, 'brass', 0, 0.33 + k * 0.1, 0, { p: g }));
      K.tor(0.05, 0.015, 'steel', 0.33, 0.14, 0, { p: g });
      const c = K.grp(0, 0.35, 0);
      K.box(0.5, 0.16, 0.5, 'teal', 0.1, 0.16, 0, { p: c });
      K.cyl(0.09, 0.09, 0.36, 'glass', -0.42, 0.14, 0, { p: c, ax: 'x', open: true });
      for (const z of [-0.2, 0.2]) for (const q of [-0.08, 0.28]) K.cyl(0.06, 0.06, 0.05, 'rubber', q, 0.06, z, { p: c, ax: 'z' });
      const sp = K.spring(0.05, 9, 0.012, 'steel');
      const sh = K.show(1.5, 1.35, -0.5, 1, 0.36);
      K.box(0.07, 0.9, 0.07, 'alu', 1.5, 0.8, -0.56);
      const a = K.arrow('f', { r: 0.045, k: 0.035 }),
        b = K.arrow('F', { r: 0.045, k: 0.035 }),
        nn = K.arrow('N', { r: 0.04, k: 0.022 });
      K.grab(g, 'N', [0, 0.02, 0], { at: [0, 0.45, 0] });
      return (s, i) => {
        const m = i.u;
        mat.color.setHSL(0.09 - m * 0.06, 0.25 + m * 0.3, 0.78 - m * 0.62);
        mat.roughness = 0.15 + m * 0.85;
        for (let k = 0; k < 120; k++)
          k < m * 125 ? tx.at(k, -2.15 + ((k * 0.618) % 1) * 3.3, 0.355, -0.36 + ((k * 0.7548) % 1) * 0.72, 0.6 + m) : tx.off(k);
        const x0 = -1.8 + s.x * S;
        g.position.x = x0;
        w.forEach((q, k) => (q.visible = k < Math.round(i.N / 10)));
        const cx = x0 + 0.95 + (s.F / 400) * S * 3;
        c.position.x = cx;
        sp.set([x0 + 0.36, 0.49, 0], [cx - 0.16, 0.49, 0]);
        sh.set(f(s.F, 1) + ' N');
        const fr = s.v > 0 ? i.u * i.N : Math.min(s.F, i.u * i.N);
        a.set(x0 - 0.3, 0.42, 0.3, -fr * 0.035, 0, 0);
        b.set(x0 + 0.3, 0.62, 0.3, s.F * 0.035, 0, 0);
        nn.set(x0, 0.72 + i.N * 0.01, 0, 0, i.N * 0.022, 0);
      };
    },
  },
  14: {
    v: { c: [0.1, 1.05, 0], s: [4.2, 3, 1.5], az: -6, el: 8 },
    macro: [-1.5, 0.5, 0.2, 1.3],
    b(K, i) {
      K.base(4.4, 0.16, 1.3, 0.1, 0, 0, { m: 'dark' });
      const P = K.grp(-1.75, 0.3, 0);
      K.cyl(0.12, 0.12, 0.9, 'brass', 0, 0, 0, { p: P, ax: 'z' });
      K.box(3.5, 0.08, 0.7, 'steel', 1.7, 0.02, 0, { p: P });
      for (const z of [-0.18, 0.18]) K.box(3.5, 0.05, 0.03, 'alu', 1.7, 0.08, z, { p: P });
      K.ruler(2.8, 0, 2, 0.1, 1.7, 0.03, 0.36, { p: P, w: 0.12 });
      const cart = K.grp(0, 0.1, 0, { p: P, tag: 1 });
      K.box(0.5, 0.2, 0.32, 'amber', 0, 0.16, 0, { p: cart });
      for (const x of [-0.16, 0.16]) for (const z of [-0.18, 0.18]) K.cyl(0.07, 0.07, 0.05, 'rubber', x, 0.07, z, { p: cart, ax: 'z' });
      const wheel = K.grp(-1.75, 0.3, 0.62);
      K.cyl(0.26, 0.26, 0.08, 'dark', 0, 0, 0, { p: wheel, ax: 'z' });
      for (let k = 0; k < 12; k++)
        K.cyl(0.03, 0.03, 0.1, 'brass', Math.cos(k * R * 30) * 0.24, Math.sin(k * R * 30) * 0.24, 0, { p: wheel, ax: 'z' });
      const strut = K.rod([0, 0, 0], [0, 1, 0], 0.045, 'alu'),
        tri = K.path(8, 0.016, 'amber', { mo: { glow: 0.6 } }),
        arc = K.path(30, 0.012, 'brass'),
        t = K.txt('', -0.75, 0, 0.4, 0.2);
      K.grab(K.knob(0.09, 3.3, 0.1, 0.42, { p: P }), 'a', (j) => {
        const a = j.a * R,
          L = 3.3 * R;
        return [-Math.sin(a) * L, Math.cos(a) * L, 0];
      });
      const w = K.arrow('g', { r: 0.045, t: 'mg' }),
        a = K.arrow('R', { r: 0.05, t: ['along', '沿斜面'] }),
        n = K.arrow('N', { r: 0.04, t: ['into the track', '压向轨道'] });
      return (s, i) => {
        const q = i.a * R;
        P.rotation.z = q;
        wheel.rotation.z = q;
        const L = 2.75 - s.s * 1.25;
        cart.position.x = L;
        const hx = -1.75 + Math.cos(q) * 2.4,
          hy = 0.3 + Math.sin(q) * 2.4;
        strut.set([hx, 0.16, -0.3], [hx, Math.max(0.17, hy), -0.3]);
        tri.set([
          [-1.75, 0.3, 0.45],
          [-1.75 + 3.45 * Math.cos(q), 0.3, 0.45],
          [-1.75 + 3.45 * Math.cos(q), 0.3 + 3.45 * Math.sin(q), 0.45],
          [-1.75, 0.3, 0.45],
        ]);
        arc.set(
          (k) => {
            const b = (q * k) / 20;
            return [-1.75 + Math.cos(b) * 0.62, 0.3 + Math.sin(b) * 0.62, 0.46];
          },
          i.a > 0 ? 21 : 0,
        );
        t.set(i.a + '°');
        t.position.y = 0.5 + q * 0.3;
        const c = [-1.75 + Math.cos(q) * L - Math.sin(q) * 0.28, 0.3 + Math.sin(q) * L + Math.cos(q) * 0.28],
          k = 0.09;
        w.k = a.k = n.k = k / i.m;
        w.set(c[0], c[1], 0.25, 0, -9.81 * k, 0);
        a.set(c[0], c[1], 0.27, -Math.cos(q) * s.a * k, -Math.sin(q) * s.a * k, 0);
        n.set(c[0], c[1], 0.23, Math.sin(q) * s.n * k * 0.999, -Math.cos(q) * s.n * k, 0);
        n.visible = i.a > 12;
      };
    },
  },
  15: {
    v: { c: [0, 1.7, 0], s: [3.2, 3.6, 1], az: -14, el: 6 },
    macro: [0, 1.5, 0.1, 1.2],
    b(K, i) {
      K.base(2.4, 0.16, 1.3, 0, 0, 0, { m: 'dark' });
      K.cyl(0.06, 0.06, 3.2, 'alu', -0.75, 1.7, -0.2);
      K.box(1.3, 0.12, 0.2, 'alu', -0.2, 3.25, -0.2);
      K.cyl(0.05, 0.05, 0.1, 'brass', 0.15, 3.16, -0.1);
      const sp = K.spring(0.17, 16, 0.028, 'steel', { tag: 1, L: 1.5 });
      const Y0 = 1.85,
        S = 7,
        h = K.grp(0.15, 0, 0, { tag: 1 });
      K.cyl(0.19, 0.19, 0.05, 'brass', 0, 0, 0, { p: h });
      K.box(0.5, 0.025, 0.025, 'red', -0.28, 0, 0.12, { p: h });
      K.cyl(0.016, 0.016, 0.4, 'steel', 0, -0.22, 0, { p: h });
      K.tor(0.17, 0.035, 'amber', 0, -0.6, 0, { p: h });
      K.grab(h, 'x', [0, -S, 0], { at: [0, -0.6, 0] });
      K.ruler(0.16 * S, 0.16, 0, 0.01, -0.28, Y0 - 0.08 * S, 0.06, { ax: 'y', w: 0.26 });
      K.box(0.3, 0.02, 0.02, 'teal', -0.05, Y0, 0.1);
      const d = K.dial(0.98, 2.4, 0, 0.52, 16, 'N', { div: 4 });
      K.box(0.06, 2.2, 0.06, 'alu', 0.98, 1.2, -0.1);
      const a = K.arrow('F', { r: 0.05, k: 0.06 });
      return (s, i) => {
        const y = Y0 - s.x * S;
        h.position.y = y;
        sp.set([0.15, 3.12, 0], [0.15, y, 0]);
        d.set(s.F);
        a.set(0.15, y - 0.8, 0.1, 0, -s.F * 0.06, 0);
      };
    },
  },
  16: {
    v: { c: [0, 1.75, 0], s: [3.4, 3.8, 1.2], az: -18, el: 4 },
    macro: [0, 1.4, 0.3, 1.3],
    b(K, i) {
      for (const x of [-1, 1]) for (const z of [-0.55, 0.55]) K.box(0.1, 3.7, 0.1, 'steel', x, 1.85, z);
      for (let k = 0; k < 5; k++) {
        K.box(2.1, 0.06, 0.06, 'steel', 0, 0.05 + k * 0.92, -0.55);
        for (const x of [-1, 1]) K.box(0.06, 0.06, 1.1, 'steel', x, 0.05 + k * 0.92, 0);
      }
      K.cyl(0.28, 0.28, 0.16, 'iron', 0, 3.8, 0, { ax: 'z' });
      const C = K.grp(0, 0, 0, { tag: 1 });
      K.box(1.7, 0.1, 0.95, 'teal', 0, 0, 0, { p: C });
      K.box(1.7, 0.08, 0.95, 'teal', 0, 1.62, 0, { p: C });
      K.box(1.7, 1.55, 0.03, 'glass', 0, 0.82, -0.46, { p: C });
      for (const x of [-0.82, 0.82]) K.box(0.06, 1.6, 0.9, 'glass', x, 0.82, 0, { p: C });
      K.box(0.95, 0.16, 0.7, 'dark', 0, 0.13, 0, { p: C });
      const sh = K.show(0, 0.14, 0.41, 0.62, 0.15, { p: C }),
        pk = K.grp(0, 0.22, 0, { p: C });
      const bx = K.box(0.52, 0.44, 0.46, 'wood', 0, 0.22, 0, { p: pk });
      K.box(0.54, 0.45, 0.08, 'cream', 0, 0.22, 0, { p: pk });
      K.box(0.08, 0.45, 0.48, 'cream', 0, 0.22, 0, { p: pk });
      const cab = K.rod([0, 2, 0], [0, 3.7, 0], 0.02, 'black'),
        n = K.arrow('N', { r: 0.05, t: ['scale', '支持力'] }),
        w = K.arrow('g', { r: 0.05, t: ['weight', '重力'] }),
        a = K.arrow('a', { r: 0.045, k: 0.16 });
      K.grab(C, 'a', [0, 0.1, 0], { at: [0, 0.05, 0.5] });
      return (s, i, x) => {
        const y = 1.05 + Math.max(-0.85, Math.min(0.85, s.y * 0.07));
        C.position.y = y;
        cab.set([0, y + 1.66, 0], [0, 3.75, 0]);
        const k = Math.cbrt(i.m / 20);
        pk.scale.setScalar(k);
        sh.set(f(s.N, 1) + ' N');
        const q = 0.0033;
        n.k = w.k = q;
        n.set(-0.45, y + 0.3, 0.5, 0, s.N * q, 0);
        w.set(0.45, y + 1.15, 0.5, 0, -s.w * q, 0);
        a.set(1.35, 1.8, 0.2, 0, i.a * 0.16, 0);
      };
    },
  },
  17: {
    v: { c: [0, 0.85, 0], s: [4.5, 2.7, 1.8], az: -16, el: 16 },
    macro: [-0.6, 0.6, 0.2, 1.3],
    b(K, i) {
      K.table(4.8, 1.4, { y: 0.3, leg: 0.01 });
      const mat = K.mine('rubber');
      K.box(2.3, 0.05, 0.9, mat, -0.9, 0.325, 0);
      const g = K.grp(-1, 0.35, 0, { tag: 1 });
      K.box(0.8, 0.6, 0.7, 'cedar', 0, 0.3, 0, { p: g });
      for (const x of [-0.36, 0.36]) K.box(0.06, 0.62, 0.72, 'oak', x, 0.3, 0, { p: g });
      const w = Array.from({ length: 8 }, (_, k) => K.cyl(0.24, 0.24, 0.07, 'iron', 0, 0.64 + k * 0.075, 0, { p: g }));
      K.tor(0.05, 0.016, 'steel', 0.43, 0.3, 0, { p: g });
      const ro = K.rod([0, 0, 0], [1, 0, 0], 0.015, 'cream'),
        win = K.grp(1.7, 0.65, 0);
      K.gear(16, 0.035, 0.1, 'brass', 0, 0, 0.3, { p: win });
      K.cyl(0.16, 0.16, 0.5, 'wood', 0, 0, 0, { p: win, ax: 'z' });
      const cr = K.grp(0, 0, 0.42, { p: win });
      K.box(0.05, 0.5, 0.04, 'steel', 0, 0.22, 0, { p: cr });
      K.cyl(0.04, 0.04, 0.18, 'amber', 0, 0.46, 0.08, { p: cr, ax: 'z' });
      for (const z of [-0.3, 0.38]) K.box(0.1, 0.42, 0.06, 'iron', 1.7, 0.46, z);
      const lamp = K.ball(0.1, K.mine('red', { glow: 0.2 }), -1.95, 1.7, -0.5);
      K.box(0.05, 1.4, 0.05, 'alu', -1.95, 0.98, -0.5);
      const d = K.dial(1.05, 1.55, -0.5, 0.44, 80, 'N', { div: 4 });
      K.box(0.06, 1, 0.06, 'alu', 1.05, 0.8, -0.56);
      const a = K.arrow('F', { r: 0.05, k: 0.017 }),
        b = K.arrow('f', { r: 0.05, k: 0.017 }),
        mk = K.txt('', -1, 2.2, 0, 0.17);
      K.grab(g, 'N', [0, 0.012, 0], { at: [0, 0.8, 0.2] });
      return (s, i, x) => {
        mat.color.setHSL(0.09 - i.u * 0.05, 0.3, 0.75 - i.u * 0.55);
        const X = -1 + Math.min(0.9, s.x * 1.5);
        g.position.x = X;
        w.forEach((q, k) => (q.visible = k < Math.round(i.N / 10)));
        ro.set([X + 0.46, 0.65, 0], [1.6, 0.72, 0]);
        cr.rotation.z = -s.P * 0.12;
        d.set(s.P);
        lamp.material.emissiveIntensity = s.slip ? 3 : 0.15;
        a.set(X + 0.42, 0.95, 0.4, s.P * 0.017, 0, 0);
        b.set(X - 0.42, 0.45, 0.42, -s.f * 0.017, 0, 0);
        mk.visible = s.slip;
        mk.position.x = X;
        mk.set(['slipped at ' + f(s.max, 1) + ' N', f(s.max, 1) + ' N 时滑动']);
      };
    },
  },
  18: {
    v: { c: [0, 0.3, 0], s: [4.6, 3.1, 1], az: 0, el: 48 },
    macro: [1.2, 0.3, 0.3, 1.3],
    b(K, i) {
      const S = 0.33,
        cz = 1.05;
      K.box(5, 0.12, 3.6, 'grass', 0, 0.0, -0.1, { r: 0.05 });
      const rd = K.path(60, 0.012, 'white'),
        rd2 = K.path(60, 0.012, 'white'),
        as = K.dots(90, 0.1, 'coal', { box: [0.16, 0.012, 0.62] });
      const cn = K.dots(9, 0.07, 'amber', { box: [0.09, 0.16, 0.09] });
      K.cyl(0.05, 0.05, 0.5, 'brass', 0, 0.3, cz);
      K.ball(0.07, 'amber', 0, 0.56, cz);
      const arm = K.path(2, 0.01, 'cream'),
        g = K.grp(0, 0.08, 0, { tag: 1 });
      K.box(0.44, 0.1, 0.26, 'red', 0, 0.12, 0, { p: g });
      K.box(0.2, 0.1, 0.2, 'dark', -0.03, 0.2, 0, { p: g });
      K.box(0.05, 0.03, 0.28, 'black', -0.2, 0.2, 0, { p: g });
      for (const x of [-0.14, 0.14]) for (const z of [-0.14, 0.14]) K.cyl(0.07, 0.07, 0.06, 'rubber', x, 0.07, z, { p: g, ax: 'z' });
      const F = K.arrow('F', { r: 0.05, t: ['inward', '向内'] }),
        v = K.arrow('v', { r: 0.045, k: 0.11 });
      g.scale.setScalar(1.45);
      K.grab(K.knob(0.08, 0, 0.3, 0), 'r', () => [0.33, 0, 0]);
      const kb = K.g.children.at(-1);
      return (s, i) => {
        const r = i.r * S,
          p = (a, q) => [Math.cos(a) * q, 0.075, cz - Math.sin(a) * q];
        rd.set((k) => p((Math.PI * k) / 50, r + 0.3), 51);
        rd2.set((k) => p((Math.PI * k) / 50, r - 0.3), 51);
        for (let k = 0; k < 90; k++) {
          const a = (Math.PI * (k + 0.5)) / 90;
          as.at(k, Math.cos(a) * r, 0.066, cz - Math.sin(a) * r, 1, a + HALF);
        }
        for (let k = 0; k < 9; k++) {
          const q = p((Math.PI * k) / 8, r - 0.42);
          cn.at(k, q[0], 0.14, q[2]);
        }
        const a = s.th,
          x = Math.cos(a) * r,
          z = cz - Math.sin(a) * r;
        g.position.set(x, 0.08, z);
        g.rotation.y = a + HALF;
        arm.set([
          [0, 0.3, cz],
          [x, 0.3, z],
        ]);
        kb.position.set(r + 0.55, 0.22, cz);
        const k = Math.min(0.9, 0.05 + s.F * 0.03);
        F.val = s.F;
        F.set(x, 0.36, z, -Math.cos(a) * k, 0, Math.sin(a) * k);
        v.set(x, 0.36, z, -Math.sin(a) * i.v * 0.11, 0, -Math.cos(a) * i.v * 0.11);
      };
    },
  },
  19: {
    v: { c: [0, 1.15, 0], s: [4.8, 2.7, 1.2], az: -12, el: 10 },
    macro: [0.4, 1.2, 0.2, 1.3],
    b(K, i) {
      K.base(4.8, 0.14, 1.3, 0, 0, 0, { m: 'dark' });
      K.cyl(0.85, 0.85, 3.3, 'glass', 0.3, 1.2, 0, { ax: 'x', open: true });
      for (const x of [-1.35, 1.95]) K.tor(0.86, 0.05, 'brass', x, 1.2, 0, { ax: 'x' });
      K.cyl(1.05, 0.86, 0.5, 'glass', -1.6, 1.2, 0, { ax: 'x', open: true, rz: Math.PI });
      const fan = K.grp(-1.75, 1.2, 0);
      K.cyl(0.16, 0.16, 0.2, 'dark', 0, 0, 0, { p: fan, ax: 'x' });
      for (let k = 0; k < 7; k++) {
        const q = K.grp(0, 0, 0, { p: fan });
        q.rotation.x = (k * Math.PI * 2) / 7;
        K.box(0.03, 0.7, 0.22, 'alu', 0, 0.45, 0, { p: q, ry: 0.6 });
      }
      for (const x of [-1.3, 1.9]) K.box(0.12, 0.4, 1, 'iron', x, 0.3, 0);
      const g = K.grp(0, 1.2, 0, { tag: 1 }),
        disc = K.cyl(0.5, 0.5, 0.06, 'amber', 0, 0, 0, { p: g, ax: 'x' });
      const st = K.rod([0, 0, 0], [0, -1, 0], 0.03, 'steel');
      K.box(0.5, 0.1, 0.5, 'dark', 0.45, 0.2, 0);
      const d = K.dial(1.65, 2.35, -0.7, 0.42, 60, 'N', { div: 4 }),
        a = K.arrow('f', { r: 0.055, k: 0.022 }),
        n = 90,
        st2 = K.dots(n, 0.018, 'white', { box: [0.14, 0.012, 0.012], mo: { glow: 0.5 } });
      K.box(0.06, 1.7, 0.06, 'alu', 1.65, 1.2, -0.78);
      K.turn('v', 1, 15, -1.9, 0.24, 0.6);
      return (s, i, x) => {
        fan.rotation.x = -x.t * i.v * 1.2 - x.clock * 0.0;
        const r = Math.sqrt(i.A / Math.PI) * 1.05;
        disc.scale.set(1, r / 0.5, r / 0.5);
        const lean = Math.min(0.45, s.F * 0.008);
        g.position.x = 0.4 + lean;
        g.rotation.z = 0;
        st.set([0.45, 0.25, 0], [0.42 + lean, 1.2 - r * 0.9, 0]);
        d.set(s.F);
        a.set(0.45 + lean, 1.2, 0.1, s.F * 0.022, 0, 0);
        for (let k = 0; k < n; k++) {
          const u = (k * 0.618 + x.t * s.v * 0.06) % 1,
            y0 = ((k % 10) / 9 - 0.5) * 1.4,
            z0 = (((k * 7) % 9) / 8 - 0.5) * 1.2,
            X = -1.3 + u * 3.2,
            dx = X - 0.4,
            rr = Math.hypot(y0, z0) || 0.01,
            push = dx > -0.5 ? Math.max(0, r * 1.05 - rr) * Math.exp(-(((dx - 0.1) / 0.7) ** 2)) : 0,
            wob = dx > 0.1 && rr < r * 1.2 ? Math.sin(k + X * 9 - x.t * 8) * 0.1 : 0;
          Math.hypot(y0, z0) < 0.78 ? st2.at(k, X, 1.2 + y0 * (1 + push / rr) + wob, z0 * (1 + push / rr)) : st2.off(k);
        }
      };
    },
  },
  20: {
    v: { c: [0, 1.75, 0], s: [3, 3.8, 1], az: -12, el: 5 },
    macro: [0, 3.2, 0.2, 1.2],
    b(K, i) {
      K.base(2.7, 0.16, 1.2, 0, 0, 0, { m: 'dark' });
      for (const x of [-1.1, 1.1]) K.box(0.12, 3.4, 0.12, 'alu', x, 1.8, -0.2);
      K.box(2.5, 0.14, 0.16, 'alu', 0, 3.5, -0.2);
      const p = K.grp(0, 3.12, 0);
      K.lathe(
        [
          [0.3, -0.07],
          [0.42, -0.09],
          [0.42, -0.05],
          [0.36, 0],
          [0.42, 0.05],
          [0.42, 0.09],
          [0.3, 0.07],
        ],
        'brass',
        0,
        0,
        0,
        { p, rx: HALF },
      );
      K.cyl(0.3, 0.3, 0.08, 'teal', 0, 0, 0, { p, ax: 'z' });
      K.box(0.08, 0.5, 0.1, 'cream', 0, 0, 0.005, { p });
      K.cyl(0.05, 0.05, 0.4, 'steel', 0, 3.12, 0, { ax: 'z' });
      const a = K.rod([0, 0, 0], [0, 1, 0], 0.012, 'cream'),
        b = K.rod([0, 0, 0], [0, 1, 0], 0.012, 'cream');
      K.tor(0.37, 0.012, 'cream', 0, 3.12, 0, { arc: Math.PI });
      const mk = (c) => {
        const g = K.grp(0, 0, 0, { tag: 1 });
        K.cyl(0.2, 0.23, 0.4, c, 0, -0.28, 0, { p: g });
        K.cyl(0.05, 0.05, 0.1, 'steel', 0, -0.04, 0, { p: g });
        return g;
      };
      const L = mk('amber'),
        Rr = mk('teal'),
        tl = K.txt('', 0, 0, 0.3, 0.17),
        tr = K.txt('', 0, 0, 0.3, 0.17);
      K.ruler(1.6 * 1.05, 1.6, 0, 0.1, -0.98, 2.4 - 0.8 * 1.05 - 0.28, 0.05, { ax: 'y', w: 0.2 });
      const v = K.arrow('v', { r: 0.045 }),
        w1 = K.arrow('g', { r: 0.045, k: 0.013 }),
        w2 = K.arrow('g', { r: 0.045, k: 0.013 }),
        t1 = K.arrow('F', { r: 0.04, k: 0.013, t: ['rope', '绳'] });
      K.grab(L, 'M', [0, -0.14, 0], { at: [0, -0.3, 0.2] });
      return (s, i) => {
        const y1 = 2.4 - s.x * 1.05,
          y2 = 0.85 + s.x * 1.05,
          k = Math.cbrt(i.M / 1),
          q = Math.cbrt(i.m / 1);
        L.position.set(-0.37, y1, 0);
        L.scale.setScalar(k);
        Rr.position.set(0.37, y2, 0);
        Rr.scale.setScalar(q);
        a.set([-0.37, 3.12, 0], [-0.37, y1, 0]);
        b.set([0.37, 3.12, 0], [0.37, y2, 0]);
        p.rotation.z = (s.x * 1.05) / 0.37;
        tl.set(f(i.M, 1) + ' kg');
        tl.position.set(-0.37, y1 - 0.3 * k, 0.32 * k);
        tr.set(f(i.m, 1) + ' kg');
        tr.position.set(0.37, y2 - 0.3, 0.32);
        w1.set(-0.72, y1 - 0.2, 0.1, 0, -i.M * 9.81 * 0.013, 0);
        w2.set(0.78, y2 - 0.2, 0.1, 0, -i.m * 9.81 * 0.013, 0);
        t1.set(0.78, y2 - 0.15, 0.1, 0, s.T * 0.013, 0);
      };
    },
  },
};
