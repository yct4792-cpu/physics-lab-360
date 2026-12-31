/* 07 Light observatory: apparatus on black velvet */
const f = (x, d = 2) => x.toFixed(d),
  HALF = Math.PI / 2,
  TAU = Math.PI * 2,
  R = Math.PI / 180,
  OR = '#ff6a3d',
  BL = '#4fb2ff',
  GR = '#38a45c';
/* screen colour of a wavelength in nm (an approximation: screens mix three lamps) */
export const nm = (w) => {
  let r = 0,
    g = 0,
    b = 0;
  if (w < 440) {
    r = ((440 - w) / 60) * 0.8;
    b = 1;
  } else if (w < 490) {
    g = (w - 440) / 50;
    b = 1;
  } else if (w < 510) {
    g = 1;
    b = (510 - w) / 20;
  } else if (w < 580) {
    r = (w - 510) / 70;
    g = 1;
  } else if (w < 645) {
    r = 1;
    g = (645 - w) / 65;
  } else r = 1;
  const k = w < 420 ? 0.5 + (0.5 * (w - 380)) / 40 : w > 680 ? 0.4 + (0.6 * (740 - w)) / 60 : 1;
  return [r * k, g * k, b * k];
};
const beam = (K, col = '#ff4a3a', r = 0.018, n = 12) => {
  const a = K.mine('white', { glow: 1.6, color: col, op: 1 }),
    b = K.mine('white', { glow: 0.8, color: col, op: 0.22 });
  const p = K.path(n, r, a),
    q = K.path(n, r * 3, b);
  const g = {
    set(P, op = 1, gr = 1) {
      if (gr < 1) {
        let L = 0;
        const l = P.slice(1).map((q, k) => Math.hypot(q[0] - P[k][0], q[1] - P[k][1], q[2] - P[k][2]));
        for (const x of l) L += x;
        let m = L * gr;
        const o = [P[0]];
        for (let k = 0; k < l.length && m > 0; k++) {
          const f = Math.min(1, m / (l[k] || 1));
          o.push(P[k].map((v, j) => v + (P[k + 1][j] - v) * f));
          m -= l[k];
        }
        P = o;
        if (gr < 0.003) op = 0;
      }
      p.set(P);
      q.set(P);
      if (!K.ghost) {
        a.opacity = op;
        b.opacity = 0.22 * op;
      }
      p.visible = q.visible = op > 0.012;
      return g;
    },
    color(c) {
      if (K.ghost) return g;
      for (const m of [a, b]) {
        m.color.setRGB(...c);
        m.emissive.setRGB(...c);
      }
      return g;
    },
  };
  return g;
};
/* light sets out when the run starts */ const lit = (x) => (x.t > 0 ? Math.min(1, x.k * 2) : 0);
/* laser in a mount: housing along x, light leaves at the origin towards +x */
const lamp = (K, x, y, z, o = {}) => {
  const g = K.grp(x, y, z, o);
  K.cyl(0.12, 0.12, 0.52, 'dark', -0.33, 0, 0, { p: g, ax: 'x' });
  for (const q of [-0.5, -0.42]) K.tor(0.122, 0.012, 'black', q, 0, 0, { p: g, ax: 'x', cast: false });
  K.cyl(0.1, 0.12, 0.07, 'alu', -0.035, 0, 0, { p: g, ax: 'x', rz: 0 });
  K.cyl(0.035, 0.035, 0.074, 'black', -0.034, 0, 0, { p: g, ax: 'x', cast: false });
  for (const q of [-0.2, -0.46]) {
    K.tor(0.135, 0.022, 'steel', q, 0, 0, { p: g, ax: 'x' });
    K.cyl(0.016, 0.016, 0.07, 'brass', q, 0.17, 0, { p: g, seg: 12 });
  }
  return g;
};
const board = (K, r, y, z, half) => {
  K.cyl(r * 1.06, r * 1.06, 0.06, 'dark', 0, y, z - 0.05, { ax: 'z', seg: 64 });
  const s = K.sheet(r * 2, r * 2, 512, 512, 0, y, z, { tr: 1 });
  s.userData.back = 1;
  s.draw((c, W) => {
    const Q = W / 2;
    c.clearRect(0, 0, W, W);
    c.translate(Q, Q);
    c.fillStyle = '#1a2429';
    c.beginPath();
    c.arc(0, 0, Q, 0, 7);
    c.fill();
    c.strokeStyle = '#cfd9d6';
    c.fillStyle = '#e8efe9';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    for (let a = 0; a < 360; a += 5) {
      const q = a * R,
        M = a % 10 === 0;
      c.lineWidth = M ? 2.5 : 1.2;
      c.beginPath();
      c.moveTo(Math.sin(q) * Q * 0.98, -Math.cos(q) * Q * 0.98);
      c.lineTo(Math.sin(q) * Q * (M ? 0.92 : 0.95), -Math.cos(q) * Q * (M ? 0.92 : 0.95));
      c.stroke();
      if (a % 30 === 0) {
        let v = a > 180 ? 360 - a : a;
        if (v > 90) v = 180 - v;
        c.font = '700 21px sans-serif';
        c.fillText(v + '°', Math.sin(q) * Q * 0.84, -Math.cos(q) * Q * 0.84);
      }
    }
    c.setLineDash([8, 7]);
    c.lineWidth = 2;
    c.strokeStyle = '#7f9290';
    c.beginPath();
    c.moveTo(0, -Q * 0.78);
    c.lineTo(0, Q * 0.78);
    c.stroke();
  });
  return s;
};
const P = (r, a) => [Math.sin(a * R) * r, Math.cos(a * R) * r]; /* angle from straight up, clockwise */
const flame = (c, x, y, h, up) => {
  const s = up ? 1 : -1;
  c.save();
  c.translate(x, y);
  c.scale(1, s);
  c.fillStyle = '#f7efe0';
  c.fillRect(-h * 0.11, -h * 0.5, h * 0.22, h * 0.5);
  c.fillStyle = '#ff9d2e';
  c.beginPath();
  c.moveTo(0, -h);
  c.quadraticCurveTo(h * 0.2, -h * 0.68, 0, -h * 0.5);
  c.quadraticCurveTo(-h * 0.2, -h * 0.68, 0, -h);
  c.fill();
  c.fillStyle = '#e03c2c';
  c.fillRect(h * 0.11, -h * 0.34, h * 0.14, h * 0.12);
  c.restore();
};
export default {
  61: {
    v: { c: [0, 1.65, 0], s: [3.6, 3.4, 0.8], az: -8, el: 4 },
    macro: [0, 1.6, 0.3, 1.5],
    b(K, i) {
      const y = 1.72;
      board(K, 1.55, y, -0.1);
      K.base(1.9, 0.18, 1.0, 0, 0, -0.1, { m: 'dark' });
      for (const x of [-0.5, 0.5]) K.rail(1.5, 0.12, x, 0.93, -0.24, { ax: 'y' });
      K.box(1.3, 0.12, 0.06, 'alu', 0, 1.1, -0.2);
      /* rotation stage with the mirror clamped in front of it */
      K.cyl(0.36, 0.36, 0.05, 'alu', 0, y, -0.06, { ax: 'z' });
      K.tor(0.36, 0.012, 'black', 0, y, -0.035, { cast: false });
      const m = K.grp(0, y, 0.12, { tag: 1 });
      K.cyl(0.3, 0.3, 0.06, 'steel', 0, 0, -0.14, { p: m, ax: 'z' });
      K.box(1.1, 0.035, 0.34, 'chrome', 0, -0.0175, 0.02, { p: m, r: 0.004 });
      K.box(1.16, 0.07, 0.38, 'dark', 0, -0.07, 0.02, { p: m });
      for (const s of [-1, 1]) {
        K.box(0.05, 0.13, 0.4, 'alu', s * 0.575, -0.045, 0.02, { p: m });
        K.screw(0.022, s * 0.575, -0.05, 0.225, { p: m });
      }
      K.rod([0, 0, 0.12], [0, 0.62, 0.12], 0.008, 'cream', { p: m });
      K.knob(0.07, 0.66, -0.045, 0.1, { p: m });
      K.grab(m, 'q', [0, -0.012, 0], { at: [0.66, -0.045, 0.1] });
      const a = beam(K),
        b = beam(K),
        r0 = K.path(24, 0.01, 'cream', { dash: 1 }),
        l = K.grp(0, y, 0.16),
        arm = K.grp(0, y, 0.02);
      lamp(K, 0, 0, 0, { p: l });
      K.box(0.1, 1.55, 0.03, 'alu', 0, 0.88, -0.07, { p: arm });
      K.box(0.16, 0.18, 0.16, 'iron', 0, 1.62, 0.02, { p: arm });
      K.knob(0.06, 0, 1.36, -0.03, { p: arm });
      K.grab(arm, 'b', (v) => [-Math.cos(v.b * R) * 1.36 * R, -Math.sin(v.b * R) * 1.36 * R, 0], { at: [0, 1.36, 0] });
      const wedge = (c) => K.path(40, 0.014, c, { mo: { glow: 1 } }),
        ar = wedge('amber'),
        ai = wedge('red'),
        ao = wedge('red'),
        t = K.txt('', 0, 0, 0.3, 0.19),
        t1 = K.txt('', 0, 0, 0.3, 0.17),
        t2 = K.txt('', 0, 0, 0.3, 0.17);
      return (s, i) => {
        const z = 0.16,
          I = P(1.42, -i.b),
          O = P(1.5, i.b + 2 * s.q),
          O0 = P(1.5, i.b);
        m.rotation.z = -s.q * R;
        l.position.set(I[0], y + I[1], z);
        l.rotation.z = Math.atan2(-I[1], -I[0]);
        arm.rotation.z = i.b * R;
        a.set([
          [I[0], y + I[1], z],
          [0, y, z],
        ]);
        b.set([
          [0, y, z],
          [O[0], y + O[1], z],
        ]);
        r0.set((k) => [(O0[0] * k) / 20, y + (O0[1] * k) / 20, z], 21);
        const n = 30,
          A = (c, r, q0, q1) =>
            c.set(
              (k) => {
                const p = P(r, q0 + ((q1 - q0) * k) / n);
                return [p[0], y + p[1], z];
              },
              Math.abs(q1 - q0) > 0.2 ? n + 1 : 0,
            ),
          at = (T, r, q, v, on = true) => {
            const p = P(r, q);
            T.position.set(p[0], y + p[1], 0.32);
            T.set(f(v, 0) + '°');
            T.visible = on;
          };
        A(ar, 1.12, i.b, i.b + 2 * s.q);
        A(ai, 0.5, -i.b, s.q);
        A(ao, 0.56, s.q, i.b + 2 * s.q);
        at(t, 1.3, i.b + s.q, 2 * s.q, s.q > 2);
        /* both measured from the normal, so they must agree */
        at(t1, 0.72, (s.q - i.b) / 2, s.inc);
        at(t2, 0.8, (3 * s.q + i.b) / 2, s.inc);
      };
    },
  },
  62: {
    v: { c: [0, 1.65, 0], s: [3.6, 3.4, 0.8], az: -8, el: 4 },
    macro: [0, 1.6, 0.3, 1.3],
    b(K, i) {
      const y = 1.7;
      board(K, 1.55, y, -0.32);
      K.base(2.7, 0.14, 0.9, 0, 0, 0, { m: 'dark' });
      const wt = K.box(2.5, 1.5, 0.5, K.m('water', { op: 0.3 }), 0, y - 0.75, 0, { r: 0, cast: false });
      K.box(2.56, 1.75, 0.56, 'glass', 0, y - 0.7, 0, { r: 0, cast: false });
      K.box(2.6, 0.08, 0.6, 'brass', 0, y - 1.56, 0);
      K.box(2.5, 0.012, 0.5, K.m('water', { op: 0.6, color: '#8fe0ea' }), 0, y, 0, { r: 0, cast: false });
      const a = beam(K),
        b = beam(K),
        st = K.path(20, 0.009, 'cream', { dash: 1 }),
        l = K.grp(0, y, 0.05);
      lamp(K, 0, 0, 0, { p: l });
      K.grab(l, 'a', (j) => [-1.4 * R, 0, 0], { r: 0.4 });
      const t1 = K.txt('', 0, 0, 0.35, 0.18),
        t2 = K.txt('', 0, 0, 0.35, 0.18),
        wf = K.dots(16, 0.02, 'white', { box: [0.2, 0.012, 0.02] });
      return (s, i, x) => {
        const I = P(1.42, -i.a),
          T = P(1.5, 180 - s.r),
          z = 0.05;
        l.position.set(I[0], y + I[1], z);
        l.rotation.z = Math.atan2(-I[1], -I[0]);
        a.set([
          [I[0], y + I[1], z],
          [0, y, z],
        ]);
        b.set(
          [
            [0, y, z],
            [T[0], y + T[1], z],
          ],
          0.85,
        );
        st.set((k) => [(-I[0] * k) / 18, y - (I[1] * k) / 18, z], i.a > 0 ? 19 : 0);
        const p = P(0.95, -i.a / 2 - 6),
          q = P(0.95, 180 - s.r / 2 + 8 + (i.a ? 0 : 6));
        t1.position.set(p[0], y + p[1], 0.35);
        t1.set(f(i.a, 0) + '°');
        t2.position.set(q[0], y + q[1], 0.35);
        t2.set(f(s.r, 1) + '°');
        for (let k = 0; k < 16; k++) {
          const u = (k / 8 + x.clock * 0.25) % 1;
          if (k < 8) {
            const e = 1.4 * (1 - u);
            const g = P(e, -i.a);
            wf.at(k, g[0], y + g[1], z, 1, 0, i.a * R);
          } else {
            const e = (((k - 8 + ((x.clock * 0.25 * 8) % 1)) / 8) * 1.4) / i.n;
            const g = P(e, 180 - s.r);
            e < 1.4 ? wf.at(k, g[0], y + g[1], z, 1, 0, s.r * R) : wf.off(k);
          }
        }
      };
    },
  },
  63: {
    v: { c: [0, 1.65, 0], s: [3.6, 3.4, 0.8], az: -8, el: 4 },
    macro: [0, 1.7, 0.3, 1.3],
    b(K, i) {
      const y = 1.7;
      board(K, 1.55, y, -0.32);
      K.base(1.6, 0.14, 0.8, 0, 0, 0, { m: 'dark' });
      const h = [];
      for (let k = 0; k <= 30; k++) {
        const a = Math.PI + (k / 30) * Math.PI;
        h.push([Math.cos(a) * 1.05, Math.sin(a) * 1.05]);
      }
      K.ext(h, 0.42, K.m('glass', { op: 0.3, color: '#9fd8ff' }), 0, y, 0, { cast: false });
      K.box(2.12, 0.012, 0.43, K.m('glass', { op: 0.7 }), 0, y, 0, { r: 0, cast: false });
      const a = beam(K),
        b = beam(K),
        c = beam(K),
        l = K.grp(0, y, 0);
      lamp(K, 0, 0, 0, { p: l });
      K.grab(l, 'a', (j) => [-1.4 * R, 0, 0], { r: 0.4 });
      const cr = K.path(20, 0.01, 'amber', { dash: 1, tag: 1 }),
        t = K.txt('', 0, 0, 0.3, 0.17),
        t2 = K.txt(['nothing leaves', '没有光射出'], 0, y + 0.5, 0.3, 0.2);
      return (s, i) => {
        const I = P(1.42, 180 + s.a),
          Rf = P(1.5, 180 - s.a),
          T = P(1.5, s.r),
          z = 0;
        l.position.set(I[0], y + I[1], z);
        l.rotation.z = Math.atan2(-I[1], -I[0]);
        a.set([
          [I[0], y + I[1], z],
          [0, y, z],
        ]);
        b.set(
          [
            [0, y, z],
            [Rf[0], y + Rf[1], z],
          ],
          Math.max(0.05, s.R),
        );
        c.set(
          [
            [0, y, z],
            [T[0], y + T[1], z],
          ],
          s.tir ? 0 : 1 - s.R,
        );
        const C = P(1.4, 180 + s.c);
        cr.set((k) => [(C[0] * k) / 18, y + (C[1] * k) / 18, z], 19);
        const q = P(1.22, 180 + s.c - 9);
        t.position.set(q[0], y + q[1], 0.3);
        t.set(f(s.c, 1) + '°');
        t2.visible = s.tir;
      };
    },
  },
  64: {
    v: { c: [0.1, 0.95, 0], s: [5.3, 2.4, 1.4], az: -36, el: 14 },
    macro: [0.9, 1, 0.2, 1.3],
    b(K, i) {
      const S = 0.044,
        y = 1;
      K.base(5.6, 0.1, 0.6, 0, 0, 0, { m: 'dark' });
      for (const z of [-0.12, 0.12]) K.box(5.5, 0.05, 0.04, 'steel', 0, 0.14, z);
      K.ruler(60 * S, 60, 0, 2, -30 * S, 0.11, 0.24, { rx: -HALF, w: 0.15 });
      K.ruler(60 * S, 0, 60, 2, 30 * S, 0.11, 0.24, { rx: -HALF, w: 0.15 });
      const cd = K.grp(0, 0, 0);
      K.box(0.2, 0.1, 0.4, 'brass', 0, 0.18, 0, { p: cd });
      K.cyl(0.02, 0.02, y - 0.2, 'steel', 0, 0.55, 0, { p: cd });
      const cn = K.grp(0, y, 0, { p: cd });
      K.cyl(0.05, 0.05, 0.24, 'cream', 0, 0.12, 0, { p: cn });
      const fl = K.ball(0.055, 'amber', 0, 0.35, 0, { p: cn, s: [1, 1.9, 1], mo: { glow: 2 } });
      K.glow(0, 0.35, 0, 0.7, '#ffb050', { p: cn, op: 0.7 });
      K.box(0.04, 0.08, 0.1, 'red', 0, 0.16, 0.08, { p: cn });
      K.grab(cd, 'o', [-S, 0, 0], { at: [0, 0.6, 0] });
      const lg = K.grp(0, 0, 0);
      const len = K.ball(0.5, 'glass', 0, y, 0, { p: lg, s: [0.14, 1, 1], cast: false });
      K.tor(0.51, 0.035, 'brass', 0, y, 0, { p: lg, ax: 'x' });
      K.cyl(0.03, 0.03, 0.45, 'steel', 0, 0.3, 0, { p: lg });
      const sc = K.grp(0, 0, 0);
      K.box(0.04, 1.3, 1.3, 'white', 0.03, y, 0, { p: sc, r: 0 });
      const sh = K.sheet(1.26, 1.26, 256, 256, 0, y, 0, { p: sc, ry: -HALF });
      K.box(0.2, 0.3, 0.4, 'brass', 0.03, 0.25, 0, { p: sc });
      K.grab(sc, 's', [S, 0, 0], { at: [0, y, 0] });
      const rs = [beam(K, '#ffcf6a', 0.009), beam(K, '#ffcf6a', 0.009), beam(K, '#ffcf6a', 0.009)],
        F = [-1, 1].map((s) => K.ball(0.035, 'red', 0, y, 0));
      const im = K.grp(0, y, 0, { tag: 1 });
      K.tor(0.12, 0.015, K.m('green', { glow: 1 }), 0, 0, 0, { p: im, ax: 'x' });
      let last = '';
      return (s, i) => {
        const h = 0.4,
          o = i.o * S,
          v = s.v * S,
          hs = (v * h) / o;
        cd.position.x = -o;
        sc.position.x = i.s * S;
        F[0].position.x = -i.f * S;
        F[1].position.x = i.f * S;
        const X = Math.min(3.1, Math.max(i.s * S, 0));
        const ext = (y0, y1) => {
          const g = (y1 - y0) / v;
          return [X, y0 + g * X, 0];
        };
        const tip = [-o, y + h, 0];
        [h, 0, -hs].forEach((q, k) => {
          if (Math.abs(q) > 0.48) return rs[k].set([tip, tip], 0);
          rs[k].set([tip, [0, y + q, 0], ext(y + q, y - hs)], 0.8);
        });
        im.visible = v < 3.1;
        im.position.set(v, y - hs, 0);
        const B = 5 * Math.abs(1 - i.s / s.v) * S * 10,
          key = f(i.s, 1) + f(s.v, 2) + i.o;
        if (key !== last) {
          last = key;
          sh.draw((c, W) => {
            c.fillStyle = '#2a2c2c';
            c.fillRect(0, 0, W, W);
            const u = W / 1.26,
              H = (i.s / i.o) * h * u,
              bl = 5 * Math.abs(1 - i.s / s.v) * S * u * 0.55;
            const n = bl < 1.5 ? 1 : 40;
            c.globalAlpha = n === 1 ? 1 : 2.2 / n;
            for (let k = 0; k < n; k++) {
              const a = k * 2.4,
                r = Math.sqrt(k / n) * bl;
              flame(c, W / 2 + Math.cos(a) * r, W / 2 + Math.sin(a) * r, H, false);
            }
            c.globalAlpha = 1;
          });
        }
      };
    },
  },
  65: {
    v: { c: [0, 1, 0], s: [4.7, 2.3, 1.4], az: -32, el: 14 },
    macro: [0.8, 1, 0.2, 1.3],
    b(K, i) {
      const X = 0.25,
        y = 1.05,
        a = 0.1,
        S = 0.05;
      K.base(5, 0.1, 1.2, 0, 0, 0, { m: 'dark' });
      const tw = K.grp(0, y, 0);
      K.lathe(
        [
          [0, -0.5],
          [0.17, -0.5],
          [0.12, 0.1],
          [0.17, 0.12],
          [0.17, 0.2],
          [0.1, 0.22],
          [0.1, 0.36],
          [0.13, 0.38],
          [0, 0.5],
        ],
        'cream',
        0,
        0,
        0,
        { p: tw },
      );
      for (const q of [-0.3, -0.05]) K.cyl(0.165 + q * -0.05 - 0.012, 0.172 + q * -0.05 - 0.01, 0.08, 'red', 0, q, 0, { p: tw });
      K.ball(0.07, 'amber', 0, 0.29, 0, { p: tw, mo: { glow: 1.6 } });
      const gd = K.box(0.5, 0.04, 0.6, 'grass', 0, 0, 0);
      const fr = K.grp(X, y, 0);
      K.box(0.05, 1.2, 1.2, 'cedar', 0, 0, 0, { p: fr });
      K.tor(0.05, 0.014, 'brass', -0.03, 0, 0, { p: fr, ax: 'x' });
      K.ball(0.02, 'white', -0.03, 0, 0, { p: fr, mo: { glow: 2 } });
      const sd = [
        K.box(1, 0.04, 1.2, 'cedar', 0, y + 0.58, 0),
        K.box(1, 0.04, 1.2, 'cedar', 0, y - 0.58, 0),
        K.box(1, 1.2, 0.04, 'cedar', 0, y, -0.58),
        K.box(1, 1.16, 0.03, 'glass', 0, y, 0.58, { cast: false }),
      ];
      const lg = [0, 1].map(() => K.box(0.1, y - 0.68, 0.9, 'iron', X, 0.09 + (y - 0.68) / 2, 0));
      const tl = K.box(0.12, 1, 0.2, 'iron', 0, 0, 0);
      const bk = K.grp(0, y, 0);
      K.box(0.04, 1.2, 1.2, 'cedar', 0.03, 0, 0, { p: bk });
      const sh = K.sheet(1.1, 1.1, 256, 256, 0, 0, 0, { p: bk, ry: -HALF });
      K.grab(bk, 'd', [S, 0, 0], { at: [0, 0.5, 0.5] });
      const r1 = beam(K, '#ffd37a', 0.009),
        r2 = beam(K, '#ff6d5a', 0.009),
        t = K.txt('', 0, y + 0.82, 0, 0.18),
        mk = K.path(2, 0.016, K.m('amber', { glow: 1 }), { tag: 1 });
      let last = '';
      return (s, i, x) => {
        const gr = lit(x),
          on = gr >= 0.99;
        sh.visible = t.visible = on && !K.ghost;
        mk.visible = on;
        const D = i.D * a,
          H = i.H * a,
          d = i.d * S,
          hh = s.h * S;
        tw.position.x = X - D;
        tw.scale.set(H, H, H);
        gd.position.set(X - D, y - H / 2 - 0.02, 0);
        lg[0].position.x = X + 0.08;
        lg[1].position.x = X + d - 0.08;
        tl.scale.y = Math.max(0.01, y - H / 2 - 0.13);
        tl.position.set(X - D, 0.09 + tl.scale.y / 2, 0);
        sd.forEach((q) => {
          q.scale.x = d;
          q.position.x = X + d / 2;
        });
        bk.position.x = X + d;
        r1.set(
          [
            [X - D, y + H / 2, 0],
            [X, y, 0],
            [X + d, y - hh / 2, 0],
          ],
          0.9,
          gr,
        );
        r2.set(
          [
            [X - D, y - H / 2, 0],
            [X, y, 0],
            [X + d, y + hh / 2, 0],
          ],
          0.9,
          gr,
        );
        t.position.x = X + d;
        t.set(f(s.h, 1) + ' cm');
        mk.set([
          [X + d - 0.01, y - hh / 2, 0.3],
          [X + d - 0.01, y + hh / 2, 0.3],
        ]);
        const key = f(hh, 3);
        if (key !== last) {
          last = key;
          sh.draw((c, W) => {
            c.fillStyle = '#17120e';
            c.fillRect(0, 0, W, W);
            const u = W / 1.1,
              q = hh * u;
            c.save();
            c.translate(W / 2, W / 2);
            c.scale(-1, -1);
            c.fillStyle = '#e9dcb8';
            c.beginPath();
            c.moveTo(-0.17 * q, 0.5 * q);
            c.lineTo(0.17 * q, 0.5 * q);
            c.lineTo(0.12 * q, -0.1 * q);
            c.lineTo(0.1 * q, -0.36 * q);
            c.lineTo(0, -0.5 * q);
            c.lineTo(-0.1 * q, -0.36 * q);
            c.lineTo(-0.12 * q, -0.1 * q);
            c.fill();
            c.fillStyle = '#c8402f';
            c.fillRect(-0.16 * q, 0.26 * q, 0.32 * q, 0.08 * q);
            c.fillRect(-0.145 * q, 0.01 * q, 0.29 * q, 0.08 * q);
            c.fillStyle = '#ffc04a';
            c.beginPath();
            c.arc(0, -0.29 * q, 0.08 * q, 0, 7);
            c.fill();
            c.restore();
          });
        }
      };
    },
  },
  66: {
    v: { c: [0.1, 1.5, 0], s: [4.4, 3.4, 2.4], az: -42, el: 10 },
    macro: [-0.6, 1.6, 0.3, 1.4],
    b(K, i) {
      const S = 0.56,
        X0 = -1.7,
        y = 1.6;
      K.base(4.2, 0.1, 2.4, 0.1, 0, 0, { m: 'dark' });
      K.ruler(6 * S, 0, 6, 0.25, X0 + 3 * S, 0.105, 0.9, { rx: -HALF, w: 0.18, maj: 4 });
      const l = K.grp(X0, y, 0);
      K.ball(0.09, 'amber', 0, 0, 0, { p: l, mo: { glow: 2.5 } });
      K.glow(0, 0, 0, 0.8, '#ffd58a', { p: l });
      K.cyl(0.03, 0.05, 1.5, 'brass', 0, -0.8, 0, { p: l });
      K.cyl(0.16, 0.1, 0.2, 'dark', -0.1, 0.02, 0, { p: l, ax: 'x', open: true });
      K.box(0.06, 3.1, 2.9, 'cream', X0 + 6 * S + 0.04, 1.65, 0, { r: 0 });
      const Q = [
        [-0.18, -0.5],
        [0.18, -0.5],
        [0.24, -0.1],
        [0.17, 0.08],
        [0.22, 0.16],
        [0.2, 0.3],
        [0.12, 0.34],
        [0.17, 0.5],
        [0.07, 0.5],
        [0.04, 0.36],
        [-0.04, 0.36],
        [-0.07, 0.5],
        [-0.17, 0.5],
        [-0.12, 0.34],
        [-0.2, 0.3],
        [-0.22, 0.16],
        [-0.17, 0.08],
        [-0.24, -0.1],
      ];
      const p = K.grp(0, y, 0);
      K.ext(Q, 0.03, 'red', 0, 0, 0, { p, ry: HALF, bv: 0 });
      const rd = K.cyl(0.014, 0.014, 1.1, 'steel', 0, -1, 0);
      K.grab(p, 'd', [S, 0, 0]);
      const sm = K.ext(Q, 0.004, K.m('black', { rough: 1 }), X0 + 6 * S + 0.004, y, 0, { ry: HALF, bv: 0, cast: false, tag: 1 });
      const r1 = beam(K, '#ffd37a', 0.009),
        r2 = beam(K, '#ffd37a', 0.009),
        mk = K.path(2, 0.018, K.m('amber', { glow: 1 })),
        t = K.txt('', X0 + 6 * S - 0.1, 0, 0, 0.2);
      return (s, i, x0) => {
        const gr = lit(x0),
          on = gr >= 0.99;
        const x = X0 + i.d * S,
          h = i.h * S,
          H = s.H * S,
          X1 = X0 + 6 * S;
        p.position.x = x;
        p.scale.set(1, h, h);
        rd.position.set(x, (y - h / 2 + 0.1) / 2, 0);
        rd.scale.y = (y - h / 2 - 0.1) / 1.1;
        sm.scale.set(H, H, 1);
        sm.visible = mk.visible = on;
        t.visible = on && !K.ghost;
        r1.set(
          [
            [X0, y, 0],
            [x, y + h / 2, 0],
            [X1, y + H / 2, 0],
          ],
          0.8,
          gr,
        );
        r2.set(
          [
            [X0, y, 0],
            [x, y - h / 2, 0],
            [X1, y - H / 2, 0],
          ],
          0.8,
          gr,
        );
        mk.set([
          [X1 - 0.02, y - H / 2, H * 0.3 + 0.1],
          [X1 - 0.02, y + H / 2, H * 0.3 + 0.1],
        ]);
        t.position.set(X1 - 0.3, Math.min(3.05, y + H / 2 + 0.16), H * 0.3 + 0.1);
        t.set(f(s.H, 2) + ' m');
      };
    },
  },
  67: {
    v: { c: [0, 1.15, 0], s: [4.8, 2.5, 1.6], az: -40, el: 12 },
    macro: [0.6, 1.1, 0.2, 1.4],
    b(K, i) {
      const y = 1.15;
      K.base(4.9, 0.1, 1, 0, 0, 0, { m: 'dark' });
      lamp(K, -1.95, y, 0);
      K.cyl(0.03, 0.03, 0.95, 'steel', -2.25, 0.55, 0);
      const mk = (x, c) => {
        const g = K.grp(x, y, 0),
          d = K.grp(0, 0, 0, { p: g });
        K.cyl(0.55, 0.55, 0.025, K.m('glass', { op: 0.32, color: c }), 0, 0, 0, { p: d, ax: 'x', cast: false });
        K.tor(0.56, 0.045, 'brass', 0, 0, 0, { p: d, ax: 'x' });
        for (let k = -6; k <= 6; k++) {
          const h = Math.sqrt(0.27 - (k * 0.08) ** 2) * 2;
          K.box(0.03, h, 0.008, 'ink', 0, 0, k * 0.08, { p: d, r: 0, cast: false });
        }
        K.box(0.05, 0.16, 0.07, 'red', 0, 0.63, 0, { p: d });
        K.cyl(0.03, 0.03, 0.5, 'steel', 0, -0.82, 0, { p: g });
        g.d = d;
        return g;
      };
      const a = mk(-1.05, '#8fa4a8'),
        m = mk(-0.1, '#8fa4a8'),
        b = mk(0.85, '#8fa4a8');
      K.tag(b.d);
      K.grab(b, 'q', [0, -0.01, 0], { at: [0, 0.6, 0] });
      K.box(0.12, 1.3, 1.3, 'dark', 1.95, y, 0);
      const gl = K.mine('white', { glow: 1, color: '#fff2c0' }),
        sp = K.cyl(0.34, 0.34, 0.02, gl, 1.88, y, 0, { ax: 'x' }),
        hg = K.glow(1.8, y, 0, 1.5, '#ffeab0');
      const t = K.txt('', 1.95, y + 0.85, 0, 0.2);
      const wv = [0, 1, 2].map(() => K.path(60, 0.014, K.m('amber', { glow: 1.2 }))),
        un = K.path(60, 0.01, K.m('cream', { glow: 0.7 }));
      return (s, i, x) => {
        m.visible = !!i.m;
        const q1 = 0,
          qm = i.m ? s.q / 2 : null;
        b.d.rotation.x = s.q * R;
        m.d.rotation.x = (s.q / 2) * R;
        const w = (P, x0, x1, A, q) =>
          P.set(
            (k) => {
              const X = x0 + ((x1 - x0) * k) / 50,
                u = A * 0.4 * Math.sin(X * 14 - x.clock * 5);
              return [X, y + u * Math.cos(q * R), u * Math.sin(q * R)];
            },
            Math.abs(A) > 0.01 ? 51 : 0,
          );
        un.set((k) => {
          const X = -1.9 + (0.82 * k) / 50,
            a = X * 9,
            u = 0.36 * Math.sin(X * 14 - x.clock * 5);
          return [X, y + u * Math.cos(a * 3), u * Math.sin(a * 3)];
        }, 51);
        w(wv[0], -1.05, i.m ? -0.1 : 0.85, 1, 0);
        if (i.m) w(wv[1], -0.1, 0.85, Math.cos((s.q / 2) * R), s.q / 2);
        else wv[1].set([], 0);
        w(wv[2], 0.85, 1.88, s.E, s.q);
        const I = s.I / 100;
        if (!K.ghost) {
          gl.emissiveIntensity = I * 1.8;
          gl.color.setScalar(0.08 + I * 0.9);
          hg.material.opacity = I * 0.8;
        }
        t.set(f(s.I, 0) + ' %');
      };
    },
  },
  68: {
    v: { c: [0, 1.1, 0], s: [4.7, 2.6, 1.8], az: -40, el: 14 },
    macro: [1.4, 1.1, 0.2, 1.5],
    b(K, i) {
      const y = 1.2;
      K.base(4.9, 0.1, 1.4, 0, 0, 0, { m: 'dark' });
      lamp(K, -1.9, y, 0);
      K.cyl(0.03, 0.03, 1, 'steel', -2.2, 0.6, 0);
      const pl = K.grp(-0.95, y, 0);
      K.box(0.05, 1.2, 1.2, 'dark', 0, 0, 0, { p: pl });
      K.cyl(0.4, 0.4, 0.06, 'brass', -0.01, 0, 0, { p: pl, ax: 'x' });
      K.cyl(0.36, 0.36, 0.07, 'black', -0.012, 0, 0, { p: pl, ax: 'x' });
      const sm = K.mine('white', { glow: 1.4 }),
        sl = [-1, 1].map(() => K.box(0.08, 0.5, 0.03, sm, -0.015, 0, 0, { p: pl, r: 0 }));
      K.cyl(0.03, 0.03, 0.5, 'steel', -0.95, 0.35, 0);
      const ts = K.txt('', -0.95, y + 0.78, 0, 0.17);
      K.box(0.06, 1.5, 2.4, 'dark', 1.75, y, 0, { r: 0 });
      const sh = K.sheet(2.3, 0.9, 690, 270, 1.71, y + 0.12, 0, { ry: -HALF, tag: 1 });
      K.ruler(2.3, -20, 20, 1, 1.7, y - 0.48, 0, { ry: -HALF, w: 0.22 });
      const b0 = beam(K),
        bs = [-1, 0, 1].map(() => [beam(K, '#fff', 0.006), beam(K, '#fff', 0.006)]),
        t = K.txt('', 1.35, y + 0.78, 0, 0.19),
        wv = Array.from({ length: 12 }, () => K.tor(1, 0.008, K.mine('white', { glow: 0.8, op: 0.5 }), 0, y, 0, { ax: 'y', arc: 1.5 }));
      let last = '';
      K.grab(pl, 'd', [0, 0.8, 0], { at: [0, 0, 0.1] });
      return (s, i, x) => {
        const gr = lit(x),
          g2 = Math.max(0, gr * 2 - 1),
          on = g2 >= 0.99;
        sh.visible = t.visible = on && !K.ghost;
        const c = nm(i.w),
          z = Math.min(0.3, i.d * 0.3);
        b0.color(c).set(
          [
            [-1.9, y, 0],
            [-0.98, y, 0],
          ],
          1,
          Math.min(1, gr * 2),
        );
        if (!K.ghost) {
          sm.color.setRGB(...c);
          sm.emissive.setRGB(...c);
        }
        sl.forEach((q, k) => (q.position.z = (k ? 1 : -1) * z));
        ts.set('d ' + f(i.d, 2) + ' mm');
        const U = 2.3 / 40;
        bs.forEach((p, k) =>
          p.forEach((b, j) =>
            b.color(c).set(
              [
                [-0.93, y, (j ? 1 : -1) * z],
                [1.7, y, (k - 1) * s.s * U],
              ],
              Math.abs((k - 1) * s.s) > 20 ? 0 : 0.45,
              g2,
            ),
          ),
        );
        wv.forEach((q, k) => {
          const r = ((k >> 1) / 6 + ((x.clock * 0.12) % (1 / 6))) * 1.5;
          q.visible = g2 > 0 && r < 1.55 * g2;
          q.scale.setScalar(Math.max(0.02, r));
          q.position.set(-0.93, y, (k % 2 ? 1 : -1) * z);
          q.rotation.y = 0.75;
          if (!K.ghost) {
            q.material.color.setRGB(...c);
            q.material.emissive.setRGB(...c);
            q.material.opacity = 0.5 * (1 - r / 1.55);
          }
        });
        t.position.z = 0;
        t.set(f(s.s, 2) + ' mm');
        const key = i.w + '|' + i.d;
        if (key !== last) {
          last = key;
          sh.draw((g, W, H) => {
            const D = i.d * 1e-3,
              L = 2,
              w = i.w * 1e-9;
            for (let k = 0; k < W; k++) {
              const Y = (k / W - 0.5) * 0.04,
                pd = Math.hypot(L, Y + D / 2) - Math.hypot(L, Y - D / 2),
                I = Math.cos((Math.PI * pd) / w) ** 2,
                q = Math.round;
              g.fillStyle = `rgb(${q(c[0] * I * 255 + 8)},${q(c[1] * I * 255 + 8)},${q(c[2] * I * 255 + 10)})`;
              g.fillRect(k, 0, 1, H);
            }
          });
        }
      };
    },
  },
  69: {
    v: { c: [0, 0.75, 0], s: [4.4, 2.5, 2.8], az: -20, el: 44 },
    macro: [-0.9, 0.8, 0.1, 1.3],
    b(K, i) {
      const X = -1.1,
        y = 0.75,
        r = 2.5;
      K.base(4.6, 0.12, 3.4, 0.1, 0, 0, { m: 'dark' });
      lamp(K, X - 0.7, y, 0);
      K.cyl(0.03, 0.03, 0.6, 'steel', X - 1, 0.4, 0);
      const g = K.grp(X, y, 0);
      K.box(0.04, 0.8, 0.8, K.m('glass', { op: 0.4, color: '#a9d6e8' }), 0, 0, 0, { p: g, cast: false });
      for (const z of [-0.42, 0.42]) K.box(0.07, 0.9, 0.06, 'brass', 0, 0, z, { p: g });
      const ln = K.dots(41, 0.02, 'ink', { box: [0.045, 0.74, 0.006], p: g });
      const pts = [],
        N = 60;
      const arc = K.sheet(1, 1, 8, 8, 0, 0, 0);
      arc.visible = false;
      const sc = K.dots(64, 0.02, 'iron', { box: [0.03, 0.8, 0.19] });
      const tk = K.dots(37, 0.02, 'cream', { box: [0.02, 0.16, 0.012] });
      for (let k = 0; k < 64; k++) {
        const a = (-90 + (k * 180) / 63) * R;
        sc.at(k, X + Math.cos(a) * r * 0.72, y - 0.2, Math.sin(a) * r * 0.72, 1, -a);
      }
      for (let k = 0; k < 37; k++) {
        const a = (-90 + k * 5) * R;
        tk.at(k, X + Math.cos(a) * r * 0.71, y - 0.45 + (k % 2 ? 0 : 0.04), Math.sin(a) * r * 0.71, 1, -a);
      }
      for (const a of [-60, -30, 0, 30, 60]) K.txt(Math.abs(a) + '°', X + Math.cos(a * R) * r * 0.8, y + 0.32, Math.sin(a * R) * r * 0.8, 0.14);
      const b0 = beam(K),
        bs = [0, 1, -1, 2, -2].map((m) => ({ m, b: beam(K, '#fff', 0.014), g: K.glow(0, y, 0, 0.5, '#fff') })),
        t = K.txt('', 0, y + 0.55, 0, 0.19),
        ar = K.path(40, 0.014, 'amber', { mo: { glow: 1 }, tag: 1 });
      K.turn('d', 1000, 2000, X, 0.25, 1.2);
      return (s, i, x) => {
        const gr = lit(x),
          g2 = Math.max(0, gr * 2 - 1),
          on = g2 >= 0.99;
        t.visible = on && !K.ghost;
        const c = nm(i.w);
        b0.color(c).set(
          [
            [X - 0.7, y, 0],
            [X, y, 0],
          ],
          1,
          Math.min(1, gr * 2),
        );
        const e = ((0.8 / 40) * i.d) / 1000;
        for (let k = 0; k < 41; k++) {
          const z = (k - 20) * e;
          Math.abs(z) < 0.38 ? ln.at(k, 0, 0, z) : ln.off(k);
        }
        for (const q of bs) {
          const v = (q.m * i.w) / i.d;
          if (Math.abs(v) >= 0.999) {
            q.b.set(
              [
                [0, 0, 0],
                [0, 0, 0],
              ],
              0,
            );
            q.g.visible = false;
            continue;
          }
          const a = Math.asin(v),
            p = [X + Math.cos(a) * r * 0.71, y, -Math.sin(a) * r * 0.71];
          q.b.color(c).set([[X, y, 0], p], q.m ? 0.85 / Math.abs(q.m) : 1, g2);
          q.g.visible = on;
          q.g.position.set(...p);
          if (!K.ghost) q.g.material.color.setRGB(...c);
        }
        const a = s.a * R;
        ar.visible = on;
        ar.set((k) => [X + Math.cos((-a * k) / 30) * 0.9, y, Math.sin((-a * k) / 30) * -0.9], 31);
        t.position.set(X + Math.cos(a / 2) * 1.1, y + 0.2, Math.sin(a / 2) * 1.1);
        t.set(f(s.a, 1) + '°');
      };
    },
  },
  70: {
    v: { c: [0, 0.95, 0], s: [4.7, 2.2, 1.4], az: -16, el: 16 },
    macro: [0, 0.9, 0.3, 1.5],
    b(K, i) {
      const S = 1.4,
        X0 = -2.1;
      K.base(4.6, 0.1, 1.4, 0, 0, 0, { m: 'dark' });
      K.ruler(3 * S, 0, 3, 0.1, 0, 0.105, 0.52, { rx: -HALF, w: 0.2 });
      const gl = K.box(1, 0.34, 0.34, K.m('glass', { op: 0.38, color: '#8fd0f0' }), 0, 0.55, 0.12, { r: 0, cast: false }),
        vc = K.cyl(0.17, 0.17, 1, 'glass', 0, 1.2, -0.3, { ax: 'x', open: true, cast: false }),
        e = [K.tor(0.17, 0.03, 'brass', X0, 1.2, -0.3, { ax: 'x' }), K.tor(0.17, 0.03, 'brass', 0, 1.2, -0.3, { ax: 'x' })];
      for (const x of [-1.7, 0, 1.7]) {
        K.box(0.06, 0.95, 0.06, 'brass', x, 0.55, -0.3);
        K.box(0.06, 0.3, 0.06, 'brass', x, 0.22, 0.12);
      }
      const a = K.grp(0, 0.55, 0.12, { tag: 1 }),
        b = K.grp(0, 1.2, -0.3, { tag: 1 });
      for (const [g, c] of [
        [a, '#8fe0ff'],
        [b, '#ffd98a'],
      ]) {
        K.ball(0.09, K.m('white', { glow: 2, color: c }), 0, 0, 0, { p: g });
        K.glow(0, 0, 0, 0.8, c, { p: g });
      }
      const ta = beam(K, '#6fd0ff', 0.02),
        tb = beam(K, '#ffd070', 0.02),
        fg = K.box(0.04, 1.4, 0.8, 'red', 0, 0.8, -0.1),
        t1 = K.txt('', 0, 0.92, 0.12, 0.17),
        t2 = K.txt('', 0, 1.55, -0.3, 0.17),
        cr = K.path(120, 0.01, K.m('blue', { glow: 1 })),
        cv = K.path(120, 0.01, K.m('amber', { glow: 1 }));
      K.grab(a, 'n', [-0.7, 0, 0]);
      return (s, i, x) => {
        const L = i.L * S;
        gl.scale.x = vc.scale.x = L;
        gl.position.x = vc.position.x = X0 + L / 2;
        e[1].position.x = fg.position.x = X0 + L;
        const xa = X0 + s.g * S,
          xb = X0 + s.v * S;
        a.position.x = xa;
        b.position.x = xb;
        ta.set(
          [
            [X0, 0.55, 0.12],
            [xa, 0.55, 0.12],
          ],
          0.5,
        );
        tb.set(
          [
            [X0, 1.2, -0.3],
            [xb, 1.2, -0.3],
          ],
          0.5,
        );
        t1.position.x = xa;
        t2.position.x = xb;
        t1.set(f(s.g, 2) + ' m');
        t2.set(f(s.v, 2) + ' m');
      };
    },
  },
};
