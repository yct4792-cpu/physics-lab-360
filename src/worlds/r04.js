/* 04 Collision and rotation: apparatus */
const f = (x, d = 2) => x.toFixed(d),
  HALF = Math.PI / 2,
  R = Math.PI / 180,
  OR = '#ff6a3d',
  BL = '#2f8fd8',
  GR = '#38a45c';
const airTrack = (K, w = 5) => {
  K.box(w, 0.2, 1.1, 'tealD', 0, 0.1, 0);
  K.ext(
    [
      [-0.34, 0],
      [0.34, 0],
      [0, 0.3],
    ],
    w - 0.2,
    'alu',
    0,
    0.2,
    0,
    { ry: HALF },
  );
  const d = K.dots(60, 0.012, 'dark');
  for (let k = 0; k < 60; k++) d.at(k, (k / 59 - 0.5) * (w - 0.4), 0.36, 0.15);
};
const cm = (K) => {
  const g = K.grp(0, 0, 0);
  K.ball(0.07, 'white', 0, 0, 0, { p: g });
  for (const [a, b] of [
    [1, 1],
    [-1, -1],
  ])
    K.box(0.06, 0.06, 0.15, 'black', a * 0.035, b * 0.035, 0, { p: g, r: 0 });
  K.cone(0.06, 0.12, 'black', 0, -0.14, 0, { p: g, rx: Math.PI });
  return g;
};
export default {
  31: {
    v: { c: [0, 0.85, 0], s: [4.7, 2.6, 1.8], az: -24, el: 18 },
    macro: [0, 0.6, 0.2, 1.3],
    b(K, i) {
      const S = 0.33;
      airTrack(K);
      K.ruler(4.6, -7, 7, 0.5, 0, 0.205, 0.46, { rx: -HALF, w: 0.16, maj: 4 });
      const mk = (c, s) => {
        const g = K.grp(0, 0.5, 0, { tag: 1 });
        K.ext(
          [
            [-0.4, 0.0],
            [0.4, 0.0],
            [0.06, 0.16],
            [-0.06, 0.16],
          ],
          0.7,
          c,
          0,
          -0.14,
          0,
          { p: g, ry: HALF },
        );
        K.box(0.7, 0.1, 0.42, c, 0, 0.08, 0, { p: g });
        K.box(0.08, 0.16, 0.16, 'brass', -s * 0.4, 0.06, 0, { p: g });
        return g;
      };
      const a = mk('amber', -1),
        b = mk('teal', 1);
      const wa = K.cyl(0.14, 0.14, 0.16, 'brass', 0, 0.22, 0, { p: a }),
        wb = Array.from({ length: 8 }, (_, k) => K.cyl(0.14, 0.14, 0.08, 'brass', 0, 0.18 + k * 0.085, 0, { p: b }));
      const c = cm(K),
        v1 = K.arrow('v', { r: 0.045, k: 0.1 }),
        v2 = K.arrow('v', { r: 0.045, k: 0.1 }),
        fl = K.glow(0, 0.58, 0.2, 0.01, '#ffe08a'),
        t = K.txt(['centre of mass', '质心'], 0, 0, 0, 0.14);
      const p1 = K.box(0.2, 0.09, 0.09, 'amber', 0, 1.95, -0.4),
        p2 = K.box(0.2, 0.09, 0.09, 'teal', 0, 1.95, -0.4),
        pt = K.txt(['total momentum', '总动量'], 0, 2.15, -0.4, 0.15);
      K.grab(b, 'M', [0, 0.12, 0], { at: [0, 0.25, 0] });
      return (s, i) => {
        const X = (q) => q * S - 0.1,
          xa = X(s.a) - 0.42,
          xb = X(s.b) + 0.42;
        a.position.x = xa;
        b.position.x = xb;
        wb.forEach((w, k) => (w.visible = k < Math.round(i.M * 1)));
        c.position.set((2 * xa + i.M * xb) / (2 + i.M), 1.18, 0);
        t.position.set(c.position.x, 1.4, 0);
        v1.set(xa, 0.95, 0.1, s.va * 0.1, 0, 0);
        v2.set(xb, 0.95, 0.1, s.vb * 0.1, 0, 0);
        fl.scale.setScalar(s.hit ? Math.max(0.01, 0.9 - s.a * 3) : 0.01);
        const k = 0.2,
          m1 = 2 * s.va * k,
          m2 = i.M * s.vb * k,
          x0 = (-(2 * i.v) * k) / 2;
        p1.scale.x = Math.max(0.001, m1 / 0.2);
        p1.position.x = x0 + m1 / 2;
        p2.scale.x = Math.max(0.001, m2 / 0.2);
        p2.position.x = x0 + m1 + m2 / 2;
      };
    },
  },
  32: {
    v: { c: [0, 0.3, 0], s: [4.4, 2.3, 1], az: 0, el: 42 },
    macro: [0, 0.4, 0.1, 1.3],
    b(K, i) {
      const S = 0.36;
      K.box(4.8, 0.16, 2.2, 'dark', 0, 0.08, 0, { r: 0.08 });
      K.box(4.6, 0.02, 2, 'cream', 0, 0.17, 0, { r: 0 });
      const h = K.dots(300, 0.012, 'ink', { box: [0.018, 0.006, 0.018] });
      for (let k = 0; k < 300; k++) h.at(k, ((k % 25) - 12) * 0.185, 0.183, (Math.floor(k / 25) - 5.5) * 0.165);
      for (const z of [-1.05, 1.05]) K.box(4.8, 0.14, 0.08, 'amber', 0, 0.22, z);
      K.ruler(4.4, -6, 6, 0.5, 0, 0.185, 0.82, { rx: -HALF, w: 0.16, maj: 2 });
      const mk = (c) => {
        const g = K.grp(0, 0.2, 0, { tag: 1 });
        const b = K.cyl(1, 1, 0.12, c, 0, 0.07, 0, { p: g });
        const r = K.tor(1, 0.06, 'rubber', 0, 0.07, 0, { p: g, ax: 'y' });
        K.cyl(0.07, 0.07, 0.16, 'brass', 0, 0.16, 0, { p: g });
        g.b = b;
        g.r = r;
        return g;
      };
      const a = mk('amber'),
        b = mk('teal'),
        c = cm(K),
        v1 = K.arrow('v', { r: 0.045, k: 0.18 }),
        v2 = K.arrow('v', { r: 0.045, k: 0.18 }),
        ta = K.txt('1.0 kg', 0, 0.5, 0.45, 0.17),
        tb = K.txt('', 0, 0.5, 0.45, 0.17),
        ra = K.dots(20, 0.02, 'amber'),
        rb = K.dots(20, 0.02, 'teal');
      K.grab(b, 'M', [0, 0.12, 0], { at: [0, 0.1, 0] });
      return (s, i) => {
        const r1 = 0.22,
          r2 = 0.22 * Math.cbrt(i.M),
          xa = s.a * S - r1,
          xb = s.b * S + r2;
        for (const [g, r] of [
          [a, r1],
          [b, r2],
        ]) {
          g.b.scale.set(r, 1, r);
          g.r.scale.set(r, 1, r);
        }
        a.position.x = xa;
        b.position.x = xb;
        ta.position.x = xa;
        tb.position.x = xb;
        tb.set(f(i.M, 1) + ' kg');
        c.position.set((xa + i.M * xb) / (1 + i.M), 0.5, -0.5);
        v1.set(xa, 0.45, -0.05, s.va * 0.18, 0, 0);
        v2.set(xb, 0.45, -0.05, s.vb * 0.18, 0, 0);
        for (let k = 0; k < 20; k++) {
          const q = -5 + k * 0.5 * 0.8;
          q < s.a - (s.hit ? 0 : 0) && !s.hit ? ra.at(k, q * S - r1, 0.19, 0) : s.hit ? ra.at(k, (-5 + k * 0.25) * S - r1, 0.19, 0) : ra.off(k);
          s.hit && k * 0.3 < s.b ? rb.at(k, k * 0.3 * S + r2, 0.19, 0) : rb.off(k);
        }
      };
    },
  },
  33: {
    v: { c: [0, 1.95, 0], s: [3, 4.2, 1], az: -14, el: 5 },
    macro: [0.2, 0.5, 0.2, 1.2],
    b(K, i) {
      const S = 0.85;
      K.cyl(1.05, 1.12, 0.2, 'tealD', 0, 0.1, 0);
      K.cyl(0.75, 0.75, 0.06, 'steel', 0.15, 0.22, 0);
      K.box(0.12, 3.7, 0.12, 'alu', -0.8, 2.05, -0.1);
      K.ruler(4 * S, 0, 4, 0.1, -0.58, 0.25 + 2 * S, 0, { ax: 'y', w: 0.26 });
      const cl = K.grp(0, 0, 0);
      K.box(0.9, 0.06, 0.1, 'alu', -0.35, 0.24, 0, { p: cl });
      for (const x of [-0.02, 0.32]) K.box(0.04, 0.24, 0.1, 'amber', x, 0.1, 0, { p: cl });
      K.grab(cl, 'h', [0, S, 0], { at: [0.15, 0.2, 0] });
      const b = K.grp(0.15, 0, 0, { tag: 1 }),
        bl = K.ball(0.15, 'red', 0, 0, 0, { p: b });
      K.tor(0.15, 0.012, 'cream', 0, 0, 0, { p: b, ax: 'y' });
      const tr = K.dots(40, 0.022, 'amber'),
        pin = K.grp(-0.1, 0, 0.12);
      K.box(0.55, 0.025, 0.025, 'red', 0, 0, 0, { p: pin });
      K.cone(0.06, 0.14, 'red', -0.32, 0, 0, { p: pin, rz: HALF });
      const v = K.arrow('v', { r: 0.04, k: 0.08 }),
        t = K.txt('', 0.95, 0, 0, 0.18);
      return (s, i, x) => {
        cl.position.y = 0.25 + i.h * S + 0.15;
        const y = 0.25 + s.y * S;
        const sq = s.y < 0.06 ? 1 - (1 - s.y / 0.06) * 0.22 : 1;
        b.position.y = y + 0.15 * sq;
        b.scale.set(1 / Math.sqrt(sq), sq, 1 / Math.sqrt(sq));
        pin.visible = s.n > 0;
        pin.position.y = 0.25 + s.top * S;
        t.visible = s.n > 0;
        t.position.y = pin.position.y;
        t.set(f(s.top, 2) + ' m');
        const T = Math.sqrt((2 * i.h) / 9.81),
          V = i.e * 9.81 * T;
        for (let k = 0; k < 40; k++) {
          const q = k * 0.05,
            on = q < x.t;
          let yy;
          if (q < T) yy = i.h - 4.905 * q * q;
          else {
            const w = q - T;
            yy = w < (2 * V) / 9.81 ? V * w - 4.905 * w * w : -1;
          }
          on && yy >= 0 ? tr.at(k, 0.15 + (q < T ? 0 : 0.28), 0.4 + yy * S, 0) : tr.off(k);
        }
        v.set(0.45, b.position.y, 0, 0, s.v * 0.08, 0);
      };
    },
  },
  34: {
    v: { c: [0, 1.15, 0], s: [4.6, 2.9, 1.5], az: -12, el: 12 },
    macro: [0.9, 0.6, 0.2, 1.3],
    b(K, i) {
      K.base(4.7, 0.16, 1.2, 0, 0, 0, { m: 'dark' });
      for (const z of [-0.25, 0.25]) K.box(4.4, 0.05, 0.06, 'steel', 0, 0.19, z);
      const p = K.grp(0, 0.5, 0, { tag: 1 });
      K.lathe(
        [
          [0, -0.5],
          [0.22, -0.42],
          [0.27, -0.1],
          [0.27, 0.25],
          [0.2, 0.4],
          [0, 0.42],
        ],
        'white',
        0,
        0,
        0,
        { p, rz: -HALF },
      );
      K.ball(0.15, 'glass', 0.22, 0.12, 0, { p, s: [1.4, 1, 1] });
      K.box(0.5, 0.04, 0.56, 'red', -0.1, -0.02, 0, { p });
      for (const z of [-0.25, 0.25]) for (const x of [-0.25, 0.2]) K.box(0.12, 0.16, 0.05, 'iron', x, -0.24, z, { p });
      K.box(0.16, 1.1, 1, 'iron', 1.95, 0.7, 0);
      const bag = K.ball(0.5, K.m('amber', { op: 0.9 }), 1.4, 0.55, 0),
        fin = K.arrow('F', { r: 0.055, t: ['stopping force', '制动力'] });
      const gr = K.sheet(2.6, 1.2, 520, 240, -0.35, 2, -0.5, { tr: 1 });
      K.box(2.72, 1.3, 0.06, 'dark', -0.35, 2, -0.55);
      let last = '';
      K.grab(bag, 'T', [-0.9, 0, 0], { at: [0, 0, 0.3] });
      return (s, i, x) => {
        const k = 2.2 / Math.max(0.6, i.J / 4),
          D = Math.min(1.15, 0.25 + ((i.T * i.J) / 4) * 0.5),
          pr = x.t > 0.5 ? Math.min(1, s.q / i.T) : 0,
          comp = pr > 0 ? s.x / ((i.J / 4) * i.T * 0.5) : 0;
        const bw = 1 - 0.72 * Math.min(1, comp) * ((D / 1.15) * 0.6 + 0.4);
        const face = 1.87 - (0.3 + D * 0.62) * bw * 1.0;
        bag.scale.set((1.87 - face) / 1, 0.95 + (1 - bw) * 0.35, 0.9 + (1 - bw) * 0.3);
        bag.position.x = (1.87 + face) / 2;
        const px = x.t < 0.5 ? face - 0.5 + s.v * (x.t - 0.5) * 1 : face - 0.5;
        p.position.x = Math.max(-2.2, px);
        fin.val = s.F;
        fin.set(p.position.x + 0.5, 0.5, 0.4, -Math.min(1.7, s.F * 0.006), 0, 0);
        const key = f(s.J, 3) + i.T + i.J;
        if (key !== last) {
          last = key;
          gr.draw((c, W, H) => {
            c.fillStyle = '#0c1e22';
            c.fillRect(0, 0, W, H);
            const A = (i.J * Math.PI) / 2 / i.T,
              X = (t) => 44 + (t / 1) * (W - 60),
              Y = (F) => H - 30 - Math.min(1.05, F / 220) * (H - 50),
              sh = (u) => A * Math.sin((Math.PI * u) / i.T);
            c.fillStyle = '#f0982c';
            c.beginPath();
            c.moveTo(X(0), Y(0));
            for (let q = 0; q <= 30; q++) c.lineTo(X((s.q * q) / 30), Y(sh((s.q * q) / 30)));
            c.lineTo(X(s.q), Y(0));
            c.fill();
            c.strokeStyle = '#cfe6e2';
            c.lineWidth = 3;
            c.beginPath();
            c.moveTo(X(0), 14);
            c.lineTo(X(0), Y(0));
            c.lineTo(W - 10, Y(0));
            c.stroke();
            c.setLineDash([7, 6]);
            c.beginPath();
            for (let q = 0; q <= 30; q++) c.lineTo(X((i.T * q) / 30), Y(sh((i.T * q) / 30)));
            c.stroke();
            c.setLineDash([]);
            if (pr >= 1) {
              c.strokeStyle = '#5cc4c0';
              c.lineWidth = 4;
              c.beginPath();
              c.moveTo(X(0), Y(i.J / i.T));
              c.lineTo(X(i.T), Y(i.J / i.T));
              c.stroke();
            }
            c.fillStyle = '#fff';
            c.font = '600 20px sans-serif';
            c.fillText('F (N)', 52, 26);
            c.fillText('t (s)', W - 56, H - 8);
          });
        }
      };
    },
  },
  35: {
    v: { c: [0, 0.85, 0], s: [4.6, 2.6, 1.2], az: 0, el: 16 },
    macro: [0, 1, 0.2, 1.4],
    b(K, i) {
      K.cyl(2.5, 2.58, 0.16, 'white', 0, 0.06, 0, { seg: 60, s: [1, 1, 0.55] });
      K.cyl(2.42, 2.42, 0.04, K.m('ice', { op: 0.97, color: '#e3f5fb' }), 0, 0.14, 0, { seg: 60, s: [1, 1, 0.53] });
      K.tor(0.7, 0.008, 'red', 0, 0.163, 0, { ax: 'y', s: [1, 1, 0.6] });
      K.ruler(4.2, -4, 4, 0.25, 0, 0.165, 0.9, { rx: -HALF, w: 0.15, maj: 4 });
      const mk = (c, s) => {
        const g = K.grp(0, 0.2, 0, { tag: 1 }),
          m = K.person(0, 0, 0, { h: 1.1, cloth: c, ry: -s * HALF, p: g, shoe: 'white' });
        for (const z of [-0.08, 0.08]) K.box(0.24, 0.03, 0.02, 'steel', 0, -0.015, z, { p: g });
        g.m = m;
        return g;
      };
      const a = mk('amber', 1),
        b = mk('teal', -1),
        pa = K.arrow('p', { r: 0.055, k: 0.1 }),
        pb = K.arrow('p', { r: 0.055, k: 0.1 }),
        va = K.arrow('v', { r: 0.04, k: 0.16 }),
        vb = K.arrow('v', { r: 0.04, k: 0.16 }),
        ta = K.txt('2.0 kg', 0, 1.62, 0, 0.17),
        tb = K.txt('', 0, 1.62, 0, 0.17);
      K.grab(b, 'M', [0, 0.14, 0], { at: [0, 0.7, 0] });
      return (s, i, x) => {
        const S = 0.52,
          xa = 0.27 + s.a * S,
          xb = -0.27 + s.b * S;
        const k = Math.cbrt(i.M / 2);
        a.position.x = xa;
        b.position.x = xb;
        b.scale.setScalar(k);
        const q = x.t < 0.4 ? 1 : Math.max(0.35, 1 - (x.t - 0.4) * 1.5);
        for (const g of [a, b]) {
          g.m.arms.forEach((m) => (m.rotation.x = -1.5 * q));
        }
        a.m.legs[0].rotation.x = s.go ? 0.35 : 0;
        b.m.legs[0].rotation.x = s.go ? 0.35 : 0;
        ta.position.x = xa;
        tb.position.set(xb, 0.3 + 1.2 * k + 0.1, 0);
        tb.set(f(i.M, 1) + ' kg');
        pa.set(xa + 0.15, 1.0, 0.35, s.go ? i.p * 0.1 : 0, 0, 0);
        pb.set(xb - 0.15, 1.0, 0.35, s.go ? -i.p * 0.1 : 0, 0, 0);
        va.set(xa + 0.15, 0.6, 0.35, s.va * 0.16, 0, 0);
        vb.set(xb - 0.15, 0.6, 0.35, s.vb * 0.16, 0, 0);
      };
    },
  },
  36: {
    v: { c: [0, 1.15, 0], s: [4.8, 2.9, 1], az: -8, el: 8 },
    macro: [0, 1.1, 0.2, 1.3],
    b(K, i) {
      const S = 0.72;
      K.base(2, 0.16, 1.1, 0, 0, 0, { m: 'dark' });
      K.ext(
        [
          [-0.42, 0],
          [0.42, 0],
          [0.05, 1.02],
          [-0.05, 1.02],
        ],
        0.3,
        'brass',
        0,
        0.16,
        0,
      );
      K.cyl(0.06, 0.06, 0.44, 'steel', 0, 1.18, 0, { ax: 'z' });
      const B = K.grp(0, 1.22, 0, { tag: 1 });
      K.box(6.3 * S, 0.1, 0.3, 'oak', 0, 0.06, 0, { p: B });
      K.ruler(6 * S, -3, 3, 0.1, 0, 0.07, 0.152, { p: B, w: 0.09 });
      const l = K.grp(0, 0, 0, { p: B }),
        rw = K.grp(0, 0, 0, { p: B });
      K.tor(0.05, 0.014, 'steel', 0, -0.03, 0, { p: l });
      const w1 = K.cyl(0.2, 0.22, 0.36, 'iron', 0, -0.42, 0, { p: l });
      K.cyl(0.01, 0.01, 0.3, 'black', 0, -0.15, 0, { p: l });
      const sp = K.spring(0.09, 9, 0.014, 'steel', { p: rw, L: 0.5 });
      K.cyl(0.12, 0.12, 0.26, 'teal', 0, -0.78, 0, { p: rw });
      K.tor(0.1, 0.025, 'amber', 0, -1, 0, { p: rw });
      K.grab(rw, 'a', [S, 0, 0], { at: [0, -1, 0] });
      sp.set([0, 0, 0], [0, -0.65, 0]);
      const a = K.arrow('F', { r: 0.05, k: 0.07 }),
        b = K.arrow('F', { r: 0.05, k: 0.07 }),
        ta = K.txt('', 0, 0, 0, 0.18),
        tb = K.txt('', 0, 0, 0, 0.18),
        lv = K.cyl(0.05, 0.05, 0.3, 'glass', 0, 1.52, 0, { ax: 'x' });
      const bb = K.ball(0.035, 'green', 0, 1.52, 0, { mo: { glow: 0.8 } });
      return (s, i) => {
        B.rotation.z = s.tilt;
        l.position.x = -i.b * S;
        rw.position.x = i.a * S;
        l.rotation.z = rw.rotation.z = -s.tilt;
        w1.scale.setScalar(Math.cbrt(i.F / 6));
        const yl = 1.22 - Math.sin(s.tilt) * i.b * S,
          yr = 1.22 + Math.sin(s.tilt) * i.a * S;
        a.set(-i.b * S + 0.32, yl - 0.1, 0.2, 0, -i.F * 0.07, 0);
        b.set(i.a * S + 0.28, yr - 0.1, 0.2, 0, -s.f * 0.07, 0);
        ta.set(f(i.F, 1) + ' N');
        ta.position.set(-i.b * S, yl + 0.3, 0.1);
        tb.set(f(s.f, 1) + ' N');
        tb.position.set(i.a * S, yr + 0.3, 0.1);
        bb.position.x = -s.tilt * 0.6;
      };
    },
  },
  37: {
    v: { c: [-0.05, 1.35, 0.3], s: [3.9, 3.3, 1.8], az: -34, el: 24 },
    macro: [-1, 1.5, 0.1, 1.4],
    b(K, i) {
      const L = 1.9;
      K.box(4, 0.1, 3, 'lime', 0.1, 0.05, 0.5);
      for (const x of [-1.12, 0.98]) K.box(0.16, 2.6, 0.2, 'oak', x, 1.4, 0);
      K.box(2.3, 0.16, 0.2, 'oak', -0.07, 2.72, 0);
      K.box(1.1, 2.6, 0.1, 'cream', -1.75, 1.4, 0);
      K.box(0.7, 2.6, 0.1, 'cream', 1.4, 1.4, 0);
      const D = K.grp(-1, 0.12, 0, { tag: 1 });
      K.box(L, 2.44, 0.09, 'teal', L / 2, 1.24, 0, { p: D });
      for (const y of [0.62, 1.78]) K.box(L * 0.7, 0.85, 0.1, 'tealD', L / 2, y, 0, { p: D });
      K.ball(0.07, 'brass', L * 0.92, 1.2, 0.1, { p: D });
      for (const y of [0.35, 1.24, 2.1]) K.cyl(0.04, 0.04, 0.22, 'brass', 0, y, 0.05, { p: D });
      K.ruler(L, 0, 1, 0.05, L / 2, 1.24, 0.062, { p: D, w: 0.16, maj: 4 });
      const hd = K.grp(0, 0, 0, { p: D });
      K.cyl(0.09, 0.09, 0.05, 'amber', 0, 1.42, 0.1, { p: hd, ax: 'z' });
      K.grab(hd, 'r', (j) => [L, 0, 0], { at: [0, 1.42, 0.1] });
      const F = K.arrow('F', { r: 0.055, k: 0.0343, keep: 1 });
      const ar = K.path(40, 0.014, 'amber', { mo: { glow: 0.5 } }),
        sw = K.path(40, 0.008, 'ink', { dash: 1 }),
        t = K.show(1.45, 2.2, 0.1, 0.8, 0.26),
        arm = K.path(2, 0.018, 'red');
      return (s, i) => {
        D.rotation.y = s.th;
        hd.position.x = i.r * L;
        const c = Math.cos(s.th),
          q = Math.sin(s.th),
          px = -1 + c * i.r * L + q * 0.12,
          pz = -q * i.r * L + c * 0.12;
        const a = i.q * R,
          k = 0.035 * i.F,
          dx = Math.cos(a) * c - Math.sin(a) * q * 1,
          dz = -Math.cos(a) * q - Math.sin(a) * c;
        F.set(px - dx * k, 1.54, pz - dz * k, dx * k * 0.98, 0, dz * k * 0.98);
        sw.set((n) => [-1 + Math.cos(n * 0.04) * L, 0.115, -Math.sin(n * 0.04) * L], 36);
        ar.set((n) => [-1 + Math.cos((s.th * n) / 30) * i.r * L, 0.13, -Math.sin((s.th * n) / 30) * i.r * L], s.th > 0.01 ? 31 : 0);
        arm.set([
          [-1, 1.38, 0.16],
          [px, 1.38, pz + 0.02],
        ]);
        t.set(f(s.T, 1) + ' N·m');
      };
    },
  },
  38: {
    v: { c: [0, 1.15, 0], s: [3.4, 3, 1.5], az: -10, el: 16 },
    macro: [0, 1.3, 0.2, 1.4],
    b(K, i) {
      K.cyl(1.15, 1.25, 0.14, 'tealD', 0, 0.07, 0);
      K.cyl(0.09, 0.12, 0.5, 'steel', 0, 0.38, 0);
      const n = K.dots(24, 0.02, 'brass', { box: [0.02, 0.02, 0.12] });
      for (let k = 0; k < 24; k++) {
        const a = (k / 24) * Math.PI * 2;
        n.at(k, Math.sin(a) * 1.05, 0.15, Math.cos(a) * 1.05, 1, a);
      }
      const g = K.grp(0, 0.62, 0, { tag: 1 });
      K.cyl(0.5, 0.5, 0.08, 'oak', 0, 0, 0, { p: g });
      K.box(0.12, 0.02, 0.5, 'red', 0, 0.045, 0.2, { p: g });
      const body = K.grp(0, 0.02, 0, { p: g });
      K.lathe(
        [
          [0, 0],
          [0.22, 0.02],
          [0.2, 0.4],
          [0.17, 0.75],
          [0.08, 0.82],
          [0, 0.82],
        ],
        'cloth',
        0,
        0,
        0,
        { p: body },
      );
      K.ball(0.17, 'skin', 0, 1.02, 0, { p: body });
      K.ball(0.178, 'coal', 0, 1.06, -0.02, { p: body, half: 1 });
      for (const s of [-1, 1]) K.ball(0.02, 'black', s * 0.06, 1.03, 0.155, { p: body, seg: 10 });
      const arm = [-1, 1].map((s) => K.rod([0, 0, 0], [s, 0, 0], 0.05, 'cloth', { p: g })),
        wt = [-1, 1].map((s) => {
          const w = K.grp(0, 0.66, 0, { p: g });
          K.cyl(0.13, 0.13, 0.1, 'iron', 0, 0, -0.09, { p: w, ax: 'z' });
          K.cyl(0.13, 0.13, 0.1, 'iron', 0, 0, 0.09, { p: w, ax: 'z' });
          K.cyl(0.03, 0.03, 0.2, 'steel', 0, 0, 0, { p: w, ax: 'z' });
          return w;
        });
      const tr = K.path(60, 0.012, 'amber', { mo: { glow: 0.7 } });
      const L = K.arrow('L', { r: 0.06, k: 0.05 }),
        sh = K.show(0, 0.32, 1.1, 1.1, 0.32);
      K.grab(g, 'J', [0.12, 0, 0], { at: [0.7, 0.9, 0] });
      return (s, i, x) => {
        g.rotation.y = s.th;
        [-1, 1].forEach((q, k) => {
          const r = q * s.r * 1.25;
          wt[k].position.x = r;
          arm[k].set([q * 0.16, 0.7, 0], [r, 0.66, 0]);
        });
        const r = s.r * 1.25;
        tr.set(
          (k) => {
            const a = s.th - (Math.min(s.w * 0.35, 5) * k) / 50;
            return [Math.cos(a) * r, 1.28, -Math.sin(a) * r];
          },
          x.t > 0 ? 51 : 0,
        );
        L.set(0, 1.95, 0, 0, i.L * 0.05, 0);
        sh.set(f(s.w, 2) + ' rad/s');
      };
    },
  },
  39: {
    v: { c: [0.1, 1.55, 0], s: [4.4, 3.3, 1], az: -10, el: 6 },
    macro: [-0.65, 1.5, 0.2, 1.1],
    re: ['n'],
    nog: 1,
    b(K, i) {
      const m = 0.062,
        r1 = (12 * m) / 2,
        r2 = (i.n * m) / 2,
        y = 1.55,
        x1 = -0.75;
      K.box(4.5, 3, 0.16, 'cedar', 0.1, 1.65, -0.35);
      K.box(4.6, 0.12, 0.3, 'oak', 0.1, 0.12, -0.3);
      const a = K.gear(12, m, 0.16, 'amber', x1, y, 0, {}),
        b = K.gear(i.n, m, 0.16, 'teal', x1 + r1 + r2, y, 0, { tag: 1 });
      K.ball(0.035, 'white', 0, r1 * 0.62, 0.1, { p: a });
      K.ball(0.045, 'white', 0, r2 * 0.78, 0.1, { p: b });
      for (const x of [x1, x1 + r1 + r2]) K.cyl(0.05, 0.05, 0.6, 'steel', x, y, -0.1, { ax: 'z' });
      const cr = K.grp(0, 0, 0.16, { p: a });
      K.box(0.05, 0.34, 0.03, 'steel', 0, -0.12, 0, { p: cr });
      K.cyl(0.03, 0.03, 0.14, 'red', 0, -0.27, 0.07, { p: cr, ax: 'z' });
      const A = K.path(30, 0.018, OR, { mo: { glow: 0.8 } }),
        B = K.path(40, 0.018, BL, { mo: { glow: 0.8 } }),
        ta = K.txt('', x1 - 0.3, y + 0.75, 0.1, 0.18),
        tb = K.txt('', x1 + r1 + r2, y - r2 - 0.22 < 0.35 ? y + r2 + 0.25 : y - r2 - 0.22, 0.1, 0.18),
        n1 = K.txt('12', x1 - 0.55, y, 0.1, 0.16),
        n2 = K.txt('' + i.n, x1 + r1 + 2 * r2 + 0.32 < 2.4 ? x1 + r1 + 2 * r2 + 0.28 : 1.9, y, 0.1, 0.16);
      const off = Math.PI / i.n;
      K.grab(b, 'n', [0.03, 0, 0], { at: [0, 0, 0.12] });
      return (s, i) => {
        a.rotation.z = -s.a;
        b.rotation.z = -s.b + (i.n % 2 ? 0 : off) + 0;
        const arc = (P, x, r, d) =>
          P.set((k) => {
            const q = HALF + d * (0.9 - (k / 24) * 1.8);
            return [x + Math.cos(q) * r, y + Math.sin(q) * r, 0.14];
          }, 25);
        arc(A, x1, r1 + 0.16, 1);
        arc(B, x1 + r1 + r2, r2 + 0.14, -1);
        ta.set(f(i.w, 0) + ' rpm ↻');
        tb.set(f((12 * i.w) / i.n, 1) + ' rpm ↺');
      };
    },
  },
  40: {
    v: { c: [0, 0.95, 0], s: [4.5, 2.7, 2], az: -26, el: 16 },
    macro: [-1.6, 1.4, 0.2, 1.2],
    re: ['h', 's'],
    nog: 1,
    b(K, i) {
      const q = 20 * R,
        L = i.h / Math.sin(q),
        w = Math.min(3.9, 1.7 + Math.sqrt(L / 8.8) * 2.3),
        x1 = 1.95,
        x0 = x1 - w * Math.cos(q),
        h = w * Math.sin(q);
      K.base(4.7, 0.12, 1.6, 0, 0, 0, { m: 'dark' });
      K.ext(
        [
          [x0, 0.12],
          [x1, 0.12],
          [x0, 0.12 + h],
        ],
        1.3,
        'oak',
        0,
        0,
        0,
      );
      K.box(w, 0.02, 0.5, 'felt', (x0 + x1) / 2, 0.12 + h / 2 + 0.012, 0.33, { rz: -q });
      K.box(w, 0.02, 0.5, 'chrome', (x0 + x1) / 2, 0.12 + h / 2 + 0.012, -0.33, { rz: -q });
      K.ruler(h, 0, i.h, 0.1, x0 - 0.16, 0.12 + h / 2, 0.4, { ax: 'y', w: 0.16 });
      const r = 0.15,
        g = K.grp(0, 0, 0.33, { tag: 1 });
      const sh = [
        () => K.ball(r, 'amber', 0, 0, 0, { p: g }),
        () => K.ball(r, K.m('amber', { op: 0.5 }), 0, 0, 0, { p: g }),
        () => K.tor(r - 0.02, 0.025, 'amber', 0, 0, 0, { p: g }),
        () => K.cyl(r, r, 0.26, 'amber', 0, 0, 0, { p: g, ax: 'z' }),
      ][i.s];
      sh();
      K.ball(0.035, 'white', 0, r, i.s === 3 ? 0.13 : 0, { p: g, mo: { glow: 1 } });
      K.ball(0.035, 'black', 0, -r, i.s === 3 ? 0.13 : 0, { p: g });
      const sl = K.grp(0, 0, -0.33, { tag: 1 });
      K.box(0.24, 0.12, 0.24, 'teal', 0, 0, 0, { p: sl });
      const v1 = K.arrow('v', { r: 0.04, k: 0.1 }),
        v2 = K.arrow('v', { r: 0.04, k: 0.1 });
      const t1 = K.txt(['rolling', '滚动'], 0, 0, 0.33, 0.14),
        t2 = K.txt(['sliding', '滑动'], 0, 0, -0.33, 0.14);
      K.turn('h', 0.3, 3, x0 - 0.16, 0.35, 0.62, { v: 1 });
      return (s, i) => {
        const k = w / s.L,
          P = (d, u) => [x0 + d * k * Math.cos(q) + Math.sin(q) * u, 0.13 + h - d * k * Math.sin(q) + Math.cos(q) * u];
        let p = P(s.x, r + 0.02);
        g.position.set(p[0], p[1], 0.33);
        g.rotation.z = (-s.x * k) / r;
        t1.position.set(p[0], p[1] + 0.32, 0.33);
        v1.set(p[0], p[1], 0.5, Math.cos(q) * s.v * 0.1, -Math.sin(q) * s.v * 0.1, 0);
        p = P(s.y, 0.08);
        sl.position.set(p[0], p[1], -0.33);
        sl.rotation.z = -q;
        t2.position.set(p[0], p[1] + 0.58, -0.33);
        v2.set(p[0], p[1], -0.12, Math.cos(q) * s.vs * 0.1, -Math.sin(q) * s.vs * 0.1, 0);
      };
    },
  },
};
