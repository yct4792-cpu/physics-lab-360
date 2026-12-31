/* 06 Wave theatre: apparatus */
const f = (x, d = 2) => x.toFixed(d),
  HALF = Math.PI / 2,
  TAU = Math.PI * 2,
  R = Math.PI / 180,
  OR = '#ff6a3d',
  BL = '#2f8fd8',
  GR = '#38a45c';
const fork = (K, x, y, z, c) => {
  const g = K.grp(x, y, z);
  const t = [-1, 1].map((s) => {
    const q = K.grp(s * 0.11, 0.35, 0, { p: g });
    K.box(0.06, 0.95, 0.09, c, 0, 0.47, 0, { p: q });
    return q;
  });
  K.tor(0.11, 0.032, c, 0, 0.35, 0, { p: g, arc: Math.PI, rx: Math.PI });
  K.cyl(0.03, 0.03, 0.3, c, 0, 0.1, 0, { p: g });
  K.box(0.7, 0.3, 0.4, 'oak', 0, -0.15, 0, { p: g });
  K.box(0.02, 0.2, 0.3, 'black', -0.352, -0.15, 0, { p: g });
  return t;
};
const spk = (K, x, y, z, ry, c = 'dark', s = 1) => {
  const g = K.grp(x, y, z, { ry });
  g.scale.setScalar(s);
  K.box(0.5, 0.62, 0.4, c, 0, 0, -0.2, { p: g });
  K.tor(0.19, 0.03, 'rubber', 0, 0, 0.01, { p: g });
  const q = K.lathe(
    [
      [0.18, 0.05],
      [0.06, -0.04],
      [0, -0.04],
    ],
    'cream',
    0,
    0,
    0,
    { p: g, rx: HALF },
  );
  q.material.side = 2;
  return q;
};
export default {
  51: {
    v: { c: [0, 1.75, 0], s: [3.8, 3.9, 1.2], az: -16, el: 4 },
    macro: [0, 2.9, 0.2, 1.5],
    b(K, i) {
      const S = 1.4,
        Y = 3.3;
      K.base(3.2, 0.2, 1.2, 0, 0, 0, { m: 'dark' });
      for (const x of [-1.3, 1.3]) {
        K.rail(3.3, 0.14, x, 1.85, -0.1, { ax: 'y' });
        K.box(0.3, 0.05, 0.3, 'iron', x, 0.225, -0.1);
        for (const q of [-0.1, 0.1]) K.screw(0.022, x + q, 0.25, 0.01, { ax: 'y' });
        K.box(0.16, 0.3, 0.02, 'iron', x, 3.42, -0.02);
        for (const q of [-0.08, 0.08]) K.screw(0.022, x, 3.42 + q, -0.005);
      }
      K.rail(2.74, 0.14, 0, 3.5, -0.1);
      /* knife-edge clamp that holds the cord */
      K.box(0.2, 0.2, 0.26, 'iron', 0, 3.36, 0.02);
      K.cyl(0.035, 0.035, 0.12, 'steel', 0, 3.36, 0.2, { ax: 'z' });
      K.cyl(0.06, 0.06, 0.03, 'black', 0, 3.36, 0.27, { ax: 'z', seg: 18 });
      K.box(0.05, 0.05, 0.05, 'brass', 0, Y - 0.02, 0.0);
      const pr = K.sheet(1.5, 0.82, 540, 295, 0, Y - 0.4, -0.06, { tr: 1 });
      pr.draw((c, W) => {
        c.translate(W / 2, 7);
        c.beginPath();
        c.arc(0, 0, 238, 14 * R, 166 * R);
        c.arc(0, 0, 176, 166 * R, 14 * R, true);
        c.closePath();
        c.fillStyle = 'rgba(28,38,42,.82)';
        c.fill();
        c.strokeStyle = c.fillStyle = '#fff';
        c.lineWidth = 2.4;
        c.font = '700 23px sans-serif';
        c.textAlign = 'center';
        for (let a = -70; a <= 70; a += 5) {
          const q = (90 - a) * R,
            m = a % 10 === 0;
          c.beginPath();
          c.moveTo(Math.cos(q) * 178, Math.sin(q) * 178);
          c.lineTo(Math.cos(q) * (m ? 194 : 187), Math.sin(q) * (m ? 194 : 187));
          c.stroke();
          a % 20 === 0 && c.fillText(Math.abs(a) + '°', Math.cos(q) * 212, Math.sin(q) * 212 + 8);
        }
      });
      const st = K.rod([0, Y, 0], [0, 1, 0], 0.009, 'cream', { tag: 1 }),
        b = K.grp(0, 0, 0, { tag: 1 });
      K.ball(0.17, 'brass', 0, 0, 0, { p: b });
      K.cyl(0.035, 0.05, 0.07, 'steel', 0, 0.185, 0, { p: b });
      K.cyl(0.012, 0.012, 0.07, 'steel', 0, -0.19, 0, { p: b });
      /* pull the bob aside and let go: it swings from exactly there */
      K.grab(b, 'a', (v) => [Math.cos(v.a * R) * v.L * S * R, Math.sin(v.a * R) * v.L * S * R, 0], { go: 1 });
      /* pointer on the ruler sets the length of the cord */
      const mk = K.grp(-1.3, 0, 0);
      K.box(0.42, 0.045, 0.03, 'amber', -0.16, 0, 0.06, { p: mk });
      K.box(0.2, 0.15, 0.2, 'iron', 0, 0, -0.08, { p: mk });
      K.knob(0.07, 0, 0, 0.09, { p: mk });
      K.grab(mk, 'L', [0, -S, 0], { at: [0, 0, 0.1] });
      const arc = K.path(60, 0.008, 'amber', { dash: 1 }),
        sh = K.show(0.2, 0.42, 0.48, 1.25, 0.34, { rx: -0.25 }),
        v = K.arrow('v', { k: 0.3 }),
        g = K.arrow('g', { t: ['weight', '重力'] }),
        T = K.arrow('F', { t: ['cord', '绳的拉力'] });
      K.ruler(2 * S, 2, 0, 0.1, -1.5, Y - S, 0.02, { ax: 'y', w: 0.2 });
      return (s, i) => {
        const L = i.L * S,
          P = (a) => [Math.sin(a) * L, Y - Math.cos(a) * L, 0],
          p = P(s.th);
        st.set([0, Y, 0], [p[0] - Math.sin(s.th) * 0.2, p[1] + Math.cos(s.th) * 0.2, 0]);
        b.position.set(...p);
        b.rotation.z = s.th;
        mk.position.y = Y - L;
        arc.set((k) => P(((k / 40) * 2 - 1) * i.a * R), 41);
        sh.set(f(s.t0, 2) + ' s ×' + s.n);
        const w = s.w * i.L * 0.3,
          q = 0.42;
        v.set(p[0], p[1], 0.2, Math.cos(s.th) * w, Math.sin(s.th) * w, 0);
        g.set(p[0], p[1], 0.18, 0, -q, 0);
        /* tension over weight for a bob on a cord: cos θ + ω²L/g */
        const n = q * (Math.cos(s.th) + (s.w * s.w * i.L) / 9.81);
        T.set(p[0], p[1], 0.16, -Math.sin(s.th) * n, Math.cos(s.th) * n, 0);
      };
    },
  },
  52: {
    v: { c: [0, 1.1, 0], s: [4.6, 2.9, 1.2], az: -12, el: 13 },
    macro: [0, 0.8, 0.3, 1.3],
    b(K, i) {
      const S = 0.072;
      K.base(4.5, 0.14, 1.1, 0, 0, 0, { m: 'dark' });
      for (const z of [-0.2, 0.2]) K.cyl(0.025, 0.025, 4.2, 'chrome', 0, 0.3, z, { ax: 'x' });
      K.box(0.14, 1, 0.9, 'brass', -2.1, 0.6, 0);
      K.box(0.14, 0.4, 0.9, 'brass', 2.1, 0.3, 0);
      const g = K.grp(0, 0.3, 0, { tag: 1 }),
        bk = K.box(0.6, 0.5, 0.5, 'red', 0, 0.3, 0, { p: g });
      for (const x of [-0.2, 0.2]) for (const z of [-0.2, 0.2]) K.tor(0.05, 0.02, 'steel', x, 0.03, z, { p: g });
      K.grab(g, 'A', [S, 0, 0], { at: [0, 0.3, 0] });
      const t = K.txt('', 0, 0.82, 0, 0.17, { p: g });
      const sp = K.spring(0.14, 13, 0.02, 'steel', { L: 1.6 });
      K.ruler(30 * S, -15, 15, 1, 0, 0.15, 0.5, { rx: -HALF, w: 0.2 });
      const pn = K.sheet(3.6, 1, 720, 200, 0, 2, -0.42, { tr: 1 });
      K.box(3.72, 1.12, 0.06, 'dark', 0, 2, -0.47);
      let last = -1;
      const F = K.arrow('F', { r: 0.045, t: ['spring force', '弹力'] });
      return (s, i, x) => {
        const X = s.x * S;
        g.position.x = X;
        const k = 0.7 + Math.cbrt(i.m) * 0.2;
        bk.scale.set(k, k, k);
        bk.position.y = 0.05 + 0.25 * k;
        t.position.y = 0.5 * k + 0.25;
        t.set(f(i.m, 1) + ' kg');
        sp.set([-2.03, 0.58, 0], [X - 0.3 * k, 0.58, 0]);
        F.val = Math.abs(s.x * i.k);
        F.set(X, 0.58, 0.42, ((-s.x * i.k) / 2500) * 0.9, 0, 0);
        const q = Math.round(x.t * 40);
        if (q !== last || x.t === 0) {
          last = q;
          pn.draw((c, W, H) => {
            c.fillStyle = '#10181c';
            c.fillRect(0, 0, W, H);
            c.strokeStyle = '#38505a';
            c.lineWidth = 2;
            for (let k = 0; k <= 8; k++) {
              c.beginPath();
              c.moveTo((k * W) / 8, 0);
              c.lineTo((k * W) / 8, H);
              c.stroke();
            }
            c.beginPath();
            c.moveTo(0, H / 2);
            c.lineTo(W, H / 2);
            c.stroke();
            c.strokeStyle = '#f0982c';
            c.lineWidth = 5;
            c.beginPath();
            const D = 4 * s.T,
              n = 240;
            for (let k = 0; k <= n * Math.min(1, x.t / D); k++) {
              const u = k / n;
              c.lineTo(u * W, H / 2 - ((i.A * Math.cos(TAU * u * 4)) / 15) * H * 0.45);
            }
            c.stroke();
            c.fillStyle = '#fff';
            c.font = '600 22px sans-serif';
            c.fillText('T = ' + f(s.T, 3) + ' s', 14, 28);
          });
        }
      };
    },
  },
  53: {
    v: { c: [-0.2, 0.55, 0], s: [5.3, 2.3, 1.8], az: -20, el: 26 },
    macro: [0, 0.6, 0.3, 1.5],
    b(K, i) {
      const S = 0.7,
        W = 6 * S;
      K.box(W + 0.3, 0.3, 1.7, 'dark', 0, 0.15, 0);
      K.box(W, 0.3, 1.4, 'water', 0, 0.48, 0, { r: 0, cast: false });
      for (const z of [-0.75, 0.75]) K.box(W + 0.2, 0.5, 0.04, 'glass', 0, 0.52, z);
      const su = K.surf(K.soft ? 60 : 160, K.soft ? 2 : 6, W, 1.4, K.mine('water', { op: 0.8, color: '#1f86a8' }), 0, 0.68, 0, { tag: 1 });
      const pd = K.box(0.08, 0.5, 1.3, 'amber', -W / 2 + 0.06, 0.8, 0),
        arm = K.box(0.5, 0.08, 0.1, 'brass', -W / 2 - 0.2, 1.1, 0);
      K.cyl(0.2, 0.2, 0.3, 'red', -W / 2 - 0.45, 0.95, 0, { ax: 'z' });
      K.box(0.4, 0.8, 0.4, 'dark', -W / 2 - 0.45, 0.4, 0);
      K.ruler(W, 0, 6, 0.25, 0, 0.2, 0.86, { rx: -0.5, w: 0.2, maj: 4 });
      const a = K.cone(0.08, 0.24, 'red', 0, 1.15, 0.4, { rx: Math.PI }),
        b = K.cone(0.08, 0.24, 'red', 0, 1.15, 0.4, { rx: Math.PI }),
        ln = K.path(2, 0.014, 'amber', { mo: { glow: 0.8 } }),
        t = K.txt('', 0, 1.5, 0.4, 0.19),
        ck = K.ball(0.09, 'red', 0.8, 0.7, -0.35);
      K.turn('f', 1, 10, -W / 2 - 0.3, 0.5, 0.5, { v: 1 });
      return (s, i, x) => {
        const L = 1 / s.k,
          H = Math.min(0.14, L * S * 0.1);
        const h = (X) => H * Math.cos(TAU * (((X + W / 2) / S) * s.k - s.ph));
        su.set((X, Z) => h(X));
        pd.position.y = 0.8 + H * Math.cos(-TAU * s.ph);
        arm.position.y = pd.position.y + 0.28;
        ck.position.y = 0.7 + h(0.8);
        let c0 = (s.ph % 1) * L;
        if (c0 + L > 6) c0 = Math.max(0, 6 - L);
        const xa = -W / 2 + c0 * S,
          xb = xa + Math.min(6 - c0, L) * S;
        a.position.set(xa, 0.98, 0.4);
        b.position.set(xb, 0.98, 0.4);
        b.visible = L <= 6;
        ln.set([
          [xa, 1.2, 0.4],
          [xb, 1.2, 0.4],
        ]);
        t.position.set((xa + xb) / 2, 1.42, 0.4);
        t.set('λ ' + f(L, 2) + ' m');
      };
    },
  },
  54: {
    v: { c: [0.1, 0.95, 0], s: [4.7, 2.5, 1.2], az: -14, el: 18 },
    macro: [-0.4, 0.75, 0.2, 1.3],
    b(K, i) {
      const S = 7;
      K.ext(
        [
          [-2.1, -0.35],
          [-1.2, -0.5],
          [-0.2, -0.38],
          [0.8, -0.5],
          [1.7, -0.35],
          [1.7, 0.35],
          [0.8, 0.5],
          [-0.2, 0.38],
          [-1.2, 0.5],
          [-2.1, 0.35],
        ],
        0.34,
        'cedar',
        0,
        0.36,
        0,
        { rx: -HALF, bv: 0.03 },
      );
      K.cyl(0.26, 0.26, 0.02, 'black', -0.2, 0.54, 0);
      K.tor(0.28, 0.02, 'cream', -0.2, 0.55, 0, { ax: 'y' });
      K.box(0.08, 0.2, 0.5, 'cream', -1.9, 0.64, 0);
      const br = K.grp(0, 0.64, 0);
      K.box(0.08, 0.2, 0.5, 'cream', 0, 0, 0, { p: br });
      K.grab(br, 'L', [S, 0, 0]);
      K.tor(0.16, 0.05, 'brass', 2.05, 0.74, 0);
      K.rod([1.9, 0.1, -0.2], [2.05, 0.74, 0], 0.03, 'steel');
      const st = K.path(70, 0.012, 'chrome', { tag: 1 }),
        env = [1, -1].map(() => K.path(50, 0.006, 'amber', { dash: 1 })),
        rest = K.path(4, 0.012, 'chrome');
      const w = K.grp(2.23, 0.1, 0);
      K.rod([0, 0, 0], [0, 0.64, 0], 0.01, 'chrome', { p: w });
      const wt = K.cyl(0.16, 0.16, 0.3, 'iron', 0, 0, 0, { p: w }),
        t = K.txt('', 2.1, 1.15, 0, 0.17),
        tf = K.txt('', 0, 1.35, 0, 0.2);
      K.ruler(0.5 * S, 0, 0.5, 0.01, -1.9 + 0.25 * S, 0.565, 0.32, { rx: -HALF, w: 0.14, maj: 10 });
      return (s, i, x) => {
        const L = i.L * S,
          X0 = -1.9,
          y = 0.76;
        br.position.x = X0 + L;
        const A = 0.2 * (x.t > 0 ? s.y : 0),
          E = 0.2 * (x.t > 0 ? s.on / 0.8 : 0);
        st.set((k) => [X0 + (L * k) / 60, y + A * Math.sin((Math.PI * k) / 60), 0], 61);
        env.forEach((q, j) => q.set((k) => [X0 + (L * k) / 40, y + (j ? -1 : 1) * E * Math.sin((Math.PI * k) / 40), 0], E > 0.01 ? 41 : 0));
        rest.set([
          [X0 + L, y, 0],
          [2.05, 0.92, 0],
        ]);
        wt.scale.set(0.6 + (i.T / 225) * 0.7, 0.5 + i.T / 225, 0.6 + (i.T / 225) * 0.7);
        t.set(f(i.T, 0) + ' N');
        tf.position.x = X0 + L / 2;
        tf.set(f(s.f, 0) + ' Hz');
      };
    },
  },
  55: {
    v: { c: [0, 1, 0.3], s: [4.8, 2.6, 2], az: -18, el: 22 },
    macro: [-2, 0.9, 0.3, 1.3],
    b(K, i) {
      const S = 0.02,
        X0 = -2;
      K.box(4.9, 0.12, 1.8, 'grass', 0.05, 0.06, 0);
      K.ruler(4, 0, 200, 5, X0 + 2, 0.125, 0.72, { rx: -HALF, w: 0.2, maj: 4 });
      K.person(X0 - 0.12, 0.12, 0, { h: 0.8, cloth: 'red', ry: HALF });
      const w = K.grp(0, 0.12, 0);
      for (let k = 0; k < 5; k++)
        for (let j = 0; j < 3; j++)
          K.box(0.22, 0.4, 0.55, k % 2 ^ j % 2 ? 'rock' : 'sand', 0.11, 0.2 + k * 0.36, -0.56 + j * 0.55, { p: w, r: 0.06 });
      K.grab(w, 'd', [S, 0, 0], { at: [0, 1, 0.5] });
      const rg = Array.from({ length: 4 }, () => K.tor(0.5, 0.022, K.m('amber', { glow: 0.9 }), 0, 0.55, 0, { arc: 1.4, tag: 1 })),
        rb = Array.from({ length: 4 }, () => K.tor(0.5, 0.018, K.m('blue', { glow: 0.9 }), 0, 0.55, 0, { arc: 1.4 }));
      const sh = K.show(X0 + 0.55, 2.2, -0.95, 1.15, 0.36);
      K.box(0.05, 2.1, 0.05, 'brass', X0 + 0.55, 1.1, -1.01);
      return (s, i, x) => {
        const wx = X0 + i.d * S;
        w.position.x = wx;
        rg.forEach((q, k) => {
          const r = (s.back ? 0 : s.s * S) - k * 0.07;
          q.visible = !s.back && r > 0.05 && x.t > 0;
          const z = Math.max(0.12, Math.min(0.9, r));
          q.scale.setScalar(z * 1.1);
          q.position.x = X0 + r - z * 0.55;
          q.rotation.set(0, 0, 0);
          q.rotation.set(0, 0, -0.7);
        });
        rb.forEach((q, k) => {
          const r = (s.s - i.d) * S - k * 0.07;
          q.visible = s.back && r > 0.05;
          const z = Math.max(0.12, Math.min(0.9, r));
          q.scale.setScalar(z * 1.1);
          q.position.x = wx - r + z * 0.55;
          q.rotation.set(0, 0, Math.PI - 0.7);
        });
        sh.set(f(s.s / i.c, 3) + ' s');
      };
    },
  },
  56: {
    v: { c: [0, 1.4, 0], s: [4.4, 3.3, 1.2], az: 0, el: 8 },
    macro: [0, 1, 0.3, 1.4],
    b(K, i) {
      K.base(4.2, 0.14, 1.1, 0, 0, 0.1, { m: 'dark' });
      const a = fork(K, -1.3, 0.45, 0.1, 'amber'),
        b = fork(K, 1.3, 0.45, 0.1, 'blue'),
        ear = K.grp(0, 0.5, 0.1);
      K.cyl(0.05, 0.07, 0.5, 'steel', 0, -0.12, 0, { p: ear });
      K.ball(0.17, 'dark', 0, 0.25, 0, { p: ear });
      K.tor(0.17, 0.02, 'brass', 0, 0.25, 0, { p: ear, ax: 'y' });
      const pn = K.sheet(3.8, 1.15, 760, 230, 0, 2.35, -0.3, { tr: 1 });
      K.box(3.94, 1.29, 0.06, 'dark', 0, 2.35, -0.35);
      const t1 = K.txt('440 Hz', -1.72, 1.25, 0.3, 0.16),
        t2 = K.txt('', 1.72, 1.25, 0.3, 0.16),
        gl = K.glow(0, 0.75, 0.2, 0.4, '#ffd27a');
      const rA = Array.from({ length: 4 }, () => K.tor(1, 0.012, K.m('amber', { op: 0.5, glow: 0.6 }), -1.3, 0.95, 0.1, { arc: 1.2 })),
        rB = Array.from({ length: 4 }, () => K.tor(1, 0.012, K.m('blue', { op: 0.5, glow: 0.6 }), 1.3, 0.95, 0.1, { arc: 1.2 }));
      let last = '';
      K.grab(b[1], 'b', [0, 0.05, 0], { at: [0, 0.7, 0] });
      return (s, i, x) => {
        const on = x.on || x.t > 0,
          A = i.h !== 2,
          B = i.h !== 1;
        a.forEach((q, k) => (q.rotation.z = A && on ? Math.sin(x.t * 160) * 0.04 * (k ? 1 : -1) : 0));
        b.forEach((q, k) => (q.rotation.z = B && on ? Math.sin(x.t * 163) * 0.04 * (k ? 1 : -1) : 0));
        t2.set(f(i.b, 1) + ' Hz');
        const E = i.h ? 1 : s.env;
        gl.scale.setScalar(0.3 + E * 0.55);
        rA.forEach((q, k) => {
          const r = 0.25 + ((x.clock * 0.5 + k / 4) % 1) * 0.8;
          q.visible = A;
          q.scale.setScalar(r);
          q.rotation.z = -0.6;
        });
        rB.forEach((q, k) => {
          const r = 0.25 + ((x.clock * 0.5 + k / 4) % 1) * 0.8;
          q.visible = B;
          q.scale.setScalar(r);
          q.rotation.z = Math.PI - 0.6;
        });
        const key = i.b + '|' + i.h + '|' + Math.round(x.t * 120);
        if (key !== last) {
          last = key;
          pn.draw((c, W, H) => {
            c.fillStyle = '#10181c';
            c.fillRect(0, 0, W, H);
            const D = i.b - 440,
              m = H * 0.58,
              amp = H * 0.17;
            const e = (q) => (i.h ? 1 : Math.abs(2 * Math.cos(Math.PI * D * q)));
            c.fillStyle = '#5cc4c0';
            const n = Math.floor(W * Math.min(1, x.t || 1));
            for (let k = 0; k < n; k += 3) {
              const h = Math.max(1.5, e(k / W) * amp * 1.0);
              c.fillRect(k, m - h, 2, 2 * h);
            }
            c.strokeStyle = '#f0982c';
            c.lineWidth = 4;
            for (const g of [1, -1]) {
              c.beginPath();
              for (let k = 0; k <= W; k += 4) c.lineTo(k, m - g * e(k / W) * amp);
              c.stroke();
            }
            c.fillStyle = '#fff';
            c.font = '600 24px sans-serif';
            c.fillText('0 s', 8, H - 8);
            c.fillText('1 s', W - 40, H - 8);
            c.fillText(i.h ? '|' : '|Δf| = ' + f(Math.abs(D), 1) + ' Hz', 10, 28);
          });
        }
      };
    },
  },
  57: {
    v: { c: [0, 0.8, 0], s: [4.8, 2.6, 2], az: -10, el: 26 },
    macro: [1.7, 0.7, 0.3, 1.3],
    b(K, i) {
      const S = 0.034;
      K.box(4.9, 0.1, 1.9, 'grass', 0, 0.05, 0);
      K.box(4.9, 0.06, 0.6, 'rock', 0, 0.12, 0);
      for (const z of [-0.17, 0.17]) K.box(4.9, 0.05, 0.04, 'steel', 0, 0.18, z);
      const sl = K.dots(34, 0.02, 'cedar', { box: [0.06, 0.03, 0.55] });
      for (let k = 0; k < 34; k++) sl.at(k, -2.4 + k * 0.146, 0.155, 0);
      const g = K.grp(0, 0.2, 0, { tag: 1 });
      K.box(0.72, 0.34, 0.34, 'red', -0.3, 0.28, 0, { p: g, r: 0.1 });
      K.box(0.3, 0.2, 0.345, 'glass', -0.05, 0.33, 0, { p: g });
      K.box(0.74, 0.08, 0.36, 'cream', -0.3, 0.16, 0, { p: g });
      for (const x of [-0.52, -0.08]) for (const z of [-0.17, 0.17]) K.cyl(0.09, 0.09, 0.05, 'iron', x, 0.08, z, { p: g, ax: 'z' });
      K.cone(0.07, 0.16, 'brass', 0.06, 0.48, 0, { p: g, rz: HALF });
      const mc = K.grp(1.95, 0.1, 0.55);
      K.cyl(0.03, 0.03, 0.8, 'steel', 0, 0.4, 0, { p: mc });
      K.ball(0.1, 'dark', 0, 0.85, 0, { p: mc });
      K.tor(0.1, 0.015, 'amber', 0, 0.85, 0, { p: mc, ax: 'y' });
      const n = 11,
        rr = Array.from({ length: n }, () =>
          K.tor(1, 0.016, K.mine('teal', { op: 0.8, glow: 0.7, color: '#27a7a2' }), 0, 0.68, 0, { ax: 'y', seg: 72 }),
        );
      const sh = K.show(1.6, 1.75, -0.75, 1.2, 0.36);
      K.box(0.05, 1.6, 0.05, 'brass', 1.6, 0.85, -0.82);
      const v = K.arrow('v', { r: 0.045, k: 0.012 });
      K.grab(g, 'v', [0.012, 0, 0], { at: [0, 0.2, 0.2] });
      return (s, i, x) => {
        const X = (q) => 1.95 - 20 * S - i.v * (1 - q) * S,
          xs = X(x.t);
        g.position.x = xs;
        v.set(xs + 0.1, 0.95, 0, i.v * 0.012, 0, 0);
        const T = 0.016,
          k0 = Math.floor(x.t / T);
        rr.forEach((q, k) => {
          const te = (k0 - k) * T,
            a = x.t - te,
            r = 343 * a * S;
          const on = x.t > 0 && te >= -0.2;
          q.visible = on && r > 0.02;
          if (!q.visible) return;
          q.position.x = X(te) + 0.1;
          q.scale.set(r, 1, r);
          q.material.opacity = Math.max(0.08, 0.85 * (1 - a / (n * T)));
        });
        sh.set(f(s.fh, 1) + ' Hz');
      };
    },
  },
  58: {
    v: { c: [0, 1, 0], s: [4.6, 2.3, 1], az: -14, el: 10 },
    macro: [0, 1, 0.2, 1.4],
    b(K, i) {
      const S = 3.5,
        X0 = -1.85,
        y = 1;
      K.base(4.5, 0.14, 1, 0, 0, 0, { m: 'dark' });
      for (const x of [-1.7, -0.6]) {
        K.box(0.08, 0.7, 0.12, 'brass', x, 0.45, 0);
      }
      const p = K.cyl(0.3, 0.3, 1, 'glass', 0, y, 0, { ax: 'x', open: true }),
        e = K.tor(0.3, 0.03, 'brass', 0, y, 0, { ax: 'x' });
      K.cyl(0.3, 0.3, 0.1, 'red', X0 - 0.05, y, 0, { ax: 'x' });
      K.cyl(0.05, 0.05, 0.3, 'steel', X0 - 0.2, y, 0, { ax: 'x' });
      const sp = K.grp(0, y, 0);
      K.box(0.3, 0.8, 0.7, 'dark', 0.5, 0, 0, { p: sp });
      K.tor(0.22, 0.03, 'rubber', 0.34, 0, 0, { p: sp, ax: 'x' });
      K.cyl(0.05, 0.19, 0.08, 'cream', 0.37, 0, 0, { p: sp, ax: 'x' });
      K.box(0.12, 0.62, 0.3, 'brass', 0.5, -0.6, 0, { p: sp });
      K.grab(sp, 'L', [S, 0, 0], { at: [0.4, 0.3, 0] });
      const n = 220,
        d = K.dots(n, 0.02, K.m('amber', { glow: 0.5 }), { tag: 1 }),
        env = [1, -1].map(() => K.path(50, 0.012, K.m('blue', { glow: 0.8 }))),
        nd = K.dots(4, 0.06, 'red');
      K.ruler(1 * S, 0, 1, 0.05, X0 + S / 2, 0.15, 0.4, { rx: -HALF, w: 0.2, maj: 2 });
      const t = K.txt('', 0, 1.7, 0, 0.19);
      const N = K.txt(['still', '不动'], X0, 1.52, 0, 0.14);
      return (s, i, x) => {
        const L = i.L * S;
        p.scale.x = L;
        p.position.x = X0 + L / 2;
        e.position.x = X0 + L;
        sp.position.x = X0 + L;
        const A = 0.16 * Math.sin(s.ph);
        for (let k = 0; k < n; k++) {
          const u = (Math.floor(k / 5) + 0.5) / 44,
            a = k * 2.4,
            r = Math.sqrt(((k % 5) + 0.4) / 5) * 0.24;
          d.at(k, X0 + u * L + A * Math.sin(s.m * HALF * u) * Math.min(1, L / 1.4), y + Math.sin(a) * r, Math.cos(a) * r);
        }
        env.forEach((q, j) => q.set((k) => [X0 + (L * k) / 40, y + (j ? -1 : 1) * 0.27 * Math.sin((s.m * HALF * k) / 40), 0.02], 41));
        for (let k = 0; k < 4; k++) k < (s.m + 1) / 2 ? nd.at(k, X0 + ((k * 2) / s.m) * L, y, 0.05) : nd.off(k);
        t.position.x = X0 + L / 2;
        t.set(f(s.f * s.m, 0) + ' Hz');
      };
    },
  },
  59: {
    v: { c: [0.1, 1.05, 0], s: [4.6, 2.7, 2], az: -30, el: 14 },
    macro: [0, 1, 0.3, 1.4],
    b(K, i) {
      const S = 0.64,
        X0 = -2,
        y = 1.15;
      K.base(4.6, 0.12, 0.9, 0.1, 0, 0, { m: 'dark' });
      K.ruler(6 * S, 0, 6, 0.5, X0 + 3 * S, 0.125, 0.3, { rx: -HALF, w: 0.2, maj: 2 });
      K.cyl(0.05, 0.08, 0.9, 'brass', X0, 0.55, 0);
      K.ball(0.15, 'amber', X0, y, 0, { mo: { glow: 0.8 } });
      const n = 5,
        sh = Array.from({ length: n }, () => K.ball(1, K.mine('teal', { op: 0.2 }), X0, y, 0, { cast: false, seg: 40 }));
      const u = 0.3 * S * 1.6;
      const ray = K.path(12, 0.007, 'amber', { mo: { glow: 0.6 } });
      for (const r of [1, 2, 3]) {
        const g = K.grp(X0 + r * S, y, 0);
        for (let a = 0; a < r; a++)
          for (let b = 0; b < r; b++)
            K.box(0.015, u * 0.92, u * 0.92, K.m('amber', { op: 0.75, glow: 0.9 / (r * r) }), 0, (a - (r - 1) / 2) * u, (b - (r - 1) / 2) * u, {
              p: g,
              r: 0,
            });
        K.txt(r * r + '×', 0, (r * u) / 2 + 0.14, 0, 0.15, { p: g });
      }
      const m = K.grp(0, y, 0, { tag: 1 });
      K.box(0.12, 0.34, 0.3, 'red', 0, 0, 0.0, { p: m });
      K.cyl(0.03, 0.03, 0.95, 'steel', 0, -0.55, 0, { p: m });
      K.ball(0.08, 'dark', -0.1, 0.1, 0, { p: m });
      K.grab(m, 'r', [S, 0, 0]);
      const t = K.txt('', 0, 0.42, 0, 0.18, { p: m });
      const c = [
        [1, 1],
        [1, -1],
        [-1, 1],
        [-1, -1],
      ];
      return (s, i, x) => {
        sh.forEach((q, k) => {
          const v = ((x.t * 0.28 + k / n) % 1) * 1.7;
          q.visible = v < 1.65;
          q.scale.setScalar(Math.max(0.05, v));
          q.material.opacity = 0.22 * (1 - v / 1.75);
        });
        const P = [];
        for (const [a, b] of c) {
          P.push([X0, y, 0], [X0 + 6 * S, y + a * u * 3, b * u * 3]);
        }
        ray.set((k) => P[k], 2);
        ray.set((k) => {
          const j = k >> 1,
            q = c[j % 4];
          return k % 2 ? [X0 + 3 * S, y + q[0] * u * 1.5, q[1] * u * 1.5] : [X0, y, 0];
        }, 8);
        m.position.x = X0 + i.r * S;
        t.set('1/' + f(i.r * i.r, i.r * i.r < 10 ? 1 : 0));
      };
    },
  },
  60: {
    v: { c: [0, 0.9, 0], s: [4.4, 2.9, 2], az: 0, el: 30 },
    macro: [0, 0.6, 0.4, 1.4],
    b(K, i) {
      K.base(3.8, 0.4, 2.3, 0, 0, 0, { m: 'dark' });
      const su = K.surf(K.soft ? 46 : 110, K.soft ? 26 : 64, 3.6, 2.1, K.mine('water', { op: 0.92, color: '#1f86a8' }), 0, 0.56, 0, { tag: 1 });
      K.box(3.6, 0.3, 2.1, 'water', 0, 0.4, 0, { r: 0, cast: false });
      for (const z of [-1.1, 1.1]) K.box(3.8, 0.34, 0.05, 'glass', 0, 0.56, z);
      const a = K.ball(0.1, 'amber', -0.8, 0.7, -0.6),
        b = K.ball(0.1, 'red', 0.8, 0.7, -0.6);
      for (const x of [-0.8, 0.8]) K.cyl(0.02, 0.02, 0.8, 'steel', x, 1.1, -0.6);
      K.box(2.2, 0.08, 0.1, 'brass', 0, 1.5, -0.6);
      const p = K.grp(0, 0.6, 0.55);
      K.ball(0.09, 'white', 0, 0, 0, { p, mo: { glow: 0.7 } });
      K.cyl(0.02, 0.02, 0.4, 'red', 0, 0.22, 0, { p });
      const pn = K.sheet(1.5, 0.9, 450, 270, 1.25, 2.05, -0.7, { tr: 1 }),
        p2 = K.sheet(1.5, 0.9, 450, 270, -1.25, 2.05, -0.7, { tr: 1 });
      for (const x of [-1.25, 1.25]) K.box(1.6, 1, 0.05, 'dark', x, 2.05, -0.74);
      const r0 = Math.hypot(0.8, 1.15),
        k = 15;
      let last = '';
      K.grab(b, 'p', [0.004, 0, 0]);
      return (s, i, x) => {
        const h = (X, Z) => {
          const r1 = Math.hypot(X + 0.8, Z + 0.6),
            r2 = Math.hypot(X - 0.8, Z + 0.6);
          return 0.05 * (Math.sin(s.w - k * (r1 - r0)) / Math.sqrt(0.5 + r1) + (i.b * Math.sin(s.w + i.p * R - k * (r2 - r0))) / Math.sqrt(0.5 + r2));
        };
        su.set(h);
        p.position.y = 0.58 + s.s * 0.05 * 0.72;
        a.position.y = 0.62 + 0.06 * Math.sin(s.w + k * r0);
        b.position.y = 0.62 + 0.06 * i.b * Math.sin(s.w + i.p * R + k * r0);
        const key = i.b + '|' + i.p + '|' + Math.round(s.w * 20);
        if (key !== last) {
          last = key;
          p2.draw((c, W, H) => {
            c.fillStyle = '#10181c';
            c.fillRect(0, 0, W, H);
            const cx = W / 2,
              cy = H / 2,
              q = H * 0.21,
              ar = (x0, y0, x1, y1, col, w) => {
                c.strokeStyle = col;
                c.lineWidth = w;
                c.beginPath();
                c.moveTo(x0, y0);
                c.lineTo(x1, y1);
                c.stroke();
                c.fillStyle = col;
                c.beginPath();
                c.arc(x1, y1, w * 1.2, 0, 7);
                c.fill();
              };
            c.strokeStyle = '#2f4a52';
            c.lineWidth = 2;
            for (const r of [1, 2]) {
              c.beginPath();
              c.arc(cx, cy, r * q, 0, 7);
              c.stroke();
            }
            const x1 = cx + q * Math.cos(s.w),
              y1 = cy - q * Math.sin(s.w),
              x2 = x1 + i.b * q * Math.cos(s.w + i.p * R),
              y2 = y1 - i.b * q * Math.sin(s.w + i.p * R);
            ar(cx, cy, x1, y1, '#f0982c', 6);
            ar(x1, y1, x2, y2, '#e0604c', 6);
            ar(cx, cy, x2, y2, '#ffffff', 4);
          });
          pn.draw((c, W, H) => {
            c.fillStyle = '#10181c';
            c.fillRect(0, 0, W, H);
            [
              ['#f0982c', (w) => Math.sin(w), 0.2],
              ['#e0604c', (w) => i.b * Math.sin(w + i.p * R), 0.45],
              ['#ffffff', (w) => Math.sin(w) + i.b * Math.sin(w + i.p * R), 0.78],
            ].forEach(([col, g, y]) => {
              c.strokeStyle = col;
              c.lineWidth = 4;
              c.beginPath();
              for (let k = 0; k <= 90; k++) c.lineTo((k / 90) * W, H * y - g(s.w - ((90 - k) / 90) * 12) * H * 0.085);
              c.stroke();
            });
          });
        }
      };
    },
  },
};
