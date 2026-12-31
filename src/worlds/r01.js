/* 01 Motion gallery: apparatus */
const f = (x, d = 2) => x.toFixed(d),
  HALF = Math.PI / 2;
export default {
  1: {
    v: { c: [0, 2.05, 0], s: [3.5, 4.5, 1], az: -16, el: 6 },
    macro: [0, 3.9, 0.2, 1.4],
    cut: [35, 20],
    b(K, i) {
      const S = 0.74,
        r = 0.17,
        y0 = 0.32;
      K.base(3.3, 0.22, 1.6, 0, 0, 0, { m: 'dark' });
      /* two evacuated tubes between flanges, joined to one pump line */
      for (const x of [-0.8, 0.8]) {
        K.cyl(0.52, 0.54, 0.09, 'alu', x, 0.265, 0);
        K.tor(0.43, 0.026, 'rubber', x, y0 + 0.005, 0, { ax: 'y' });
        K.beaker(0.42, 4.02, x, y0 - 0.02, 0);
        K.tor(0.43, 0.026, 'rubber', x, 4.31, 0, { ax: 'y' });
        K.cyl(0.52, 0.5, 0.1, 'alu', x, 4.37, 0);
        for (let q = 0; q < 6; q++) {
          const a = q * 1.0472 + 0.5;
          K.screw(0.026, x + Math.cos(a) * 0.47, 4.42, Math.sin(a) * 0.47, { ax: 'y' });
          K.screw(0.024, x + Math.cos(a) * 0.48, 0.31, Math.sin(a) * 0.48, { ax: 'y' });
        }
        K.cyl(0.05, 0.05, 0.16, 'brass', x, 4.48, 0);
      }
      K.tube([[-0.8, 4.54, 0], [-0.7, 4.72, -0.08], [0, 4.76, -0.16], [0.7, 4.72, -0.08], [0.8, 4.54, 0]], 0.035, 'rubber');
      K.tube([[0, 4.75, -0.16], [0.02, 4.5, -0.34], [0.02, 2.4, -0.42], [0.02, 0.7, -0.44], [0.02, 0.45, -0.46]], 0.035, 'rubber');
      K.cyl(0.17, 0.17, 0.5, 'teal', 0.02, 0.4, -0.52, { ax: 'x' });
      K.ruler(4.905 * S, 0, 4.905, 0.1, 0, y0 + (4.905 * S) / 2, -0.05, { ax: 'y', w: 0.3 });
      K.box(0.36, 4.905 * S + 0.12, 0.05, 'alu', 0, y0 + (4.905 * S) / 2, -0.1);
      /* release carriage on its own rail, with a vacuum gripper in each tube */
      K.rail(4.3, 0.13, 1.5, 2.36, -0.3, { ax: 'y' });
      const rail = K.grp(0, 0, 0);
      K.box(0.2, 0.24, 0.2, 'iron', 1.5, 0.3, -0.24, { p: rail });
      K.box(1.5, 0.07, 0.05, 'steel', 0.75, 0.37, -0.47, { p: rail });
      K.box(0.85, 0.07, 0.05, 'steel', -0.4, 0.37, -0.47, { p: rail });
      const jaws = [-0.8, 0.8].flatMap((x) => {
        K.cyl(0.02, 0.02, 0.42, 'steel', x, 0.37, -0.26, { p: rail, ax: 'z' });
        K.cyl(0.07, 0.07, 0.1, 'dark', x, 0.33, 0, { p: rail });
        return [-1, 1].map((s) => {
          const q = K.grp(x, 0.3, 0, { p: rail });
          K.box(0.03, 0.3, 0.1, 'steel', s * 0.185, -0.17, 0, { p: q });
          K.box(0.12, 0.03, 0.1, 'steel', s * 0.13, -0.02, 0, { p: q });
          K.box(0.03, 0.1, 0.12, 'rubber', s * 0.172, -0.28, 0, { p: q });
          q.userData.s = s;
          return q;
        });
      });
      K.knob(0.09, 1.5, 0.3, -0.05, { p: rail });
      K.grab(rail, 'h', [0, S, 0], { at: [1.5, 0.3, -0.03] });
      const foam = K.ball(r, 'foam', -0.8, 0, 0, { tag: 1 }),
        brass = K.ball(r, 'brass', 0.8, 0, 0, { tag: 1 }),
        /* landing sensors light up at the same instant only if both land together */
        pads = [-0.8, 0.8].map((x) => K.cyl(0.37, 0.37, 0.05, K.mine('dark', { glow: 0.01, color: '#1c3a40' }), x, y0 - 0.005, 0));
      /* one lamp for every 0.05 s of falling */
      const bars = [-1, 1].map((s) => {
        K.box(0.2, 1.72, 0.05, 'black', s * 1.3, 0.24 + 0.87, 0.5, { r: 0.012 });
        return K.dots(20, 0.05, K.mine('white', { glow: 0.9, color: s < 0 ? '#ffe9bd' : '#ffa63a' }), { p: K.grp(s * 1.3, 0.24, 0.53), box: [0.13, 0.055, 0.02] });
      });
      const lb = K.txt('1 kg', 0, 0, 0, 0.16),
        lf = K.txt('0.05 kg', 0, 0, 0, 0.16),
        ck = K.show(0, 0.4, 0.72, 1.15, 0.34, { rx: -0.3 }),
        gd = K.dial(0, 4.02, 0.05, 0.2, 1.4, 'kg/m³', { div: 4 }),
        vb = K.arrow('v', { k: 0.06 }),
        vf = K.arrow('v', { k: 0.06 }),
        db = K.arrow('f'),
        df = K.arrow('f');
      K.cyl(0.02, 0.02, 0.3, 'steel', 0, 4.02, -0.12, { ax: 'z' });
      return (s, i, x) => {
        rail.position.y = y0 + i.h * S + r + 0.02;
        jaws.forEach((q) => (q.rotation.z = q.userData.s * (x.t > 0 ? 0.42 : 0)));
        foam.position.y = y0 + s.f * S + r;
        brass.position.y = y0 + s.b * S + r;
        lf.position.set(-0.8, foam.position.y + 0.27, 0.2);
        lb.position.set(0.8, brass.position.y + 0.27, 0.2);
        lb.set(f(i.m, 1) + ' kg');
        gd.set(i.rho);
        bars.forEach((q, j) => {
          const t = j ? s.tb : s.tf;
          for (let k = 0; k < 20; k++) (k + 1) * 0.05 <= t + 1e-6 ? q.at(k, 0, 0.1 + k * 0.081, 0) : q.off(k);
        });
        pads.forEach((p, j) => {
          const on = j ? s.lb : s.lf;
          p.material.emissive.set(on ? '#ffb340' : '#1c3a40');
          p.material.emissiveIntensity = on ? 1.6 : 0.05;
        });
        ck.set(f(s.tb, 3) + ' s');
        const k = 0.06;
        vf.set(-0.8 - 0.22, foam.position.y, 0.15, 0, s.lf ? 0 : s.vf * k, 0);
        vb.set(0.8 - 0.22, brass.position.y, 0.15, 0, s.lb ? 0 : s.vb * k, 0);
        const c = 0.5 * i.rho * 0.47 * Math.PI * 0.01;
        df.val = c * s.vf * s.vf;
        db.val = c * s.vb * s.vb;
        df.set(-0.8 + 0.22, foam.position.y, 0.15, 0, s.lf ? 0 : Math.min(0.9, (df.val / 0.05 / 9.81) * 0.6), 0);
        db.set(0.8 + 0.22, brass.position.y, 0.15, 0, s.lb ? 0 : Math.min(0.9, (db.val / i.m / 9.81) * 0.6), 0);
      };
    },
  },
  2: {
    v: { c: [0, 1.75, 0], s: [3.6, 4, 1], az: 14, el: 5 },
    macro: [0, 0.5, 0.2, 1.3],
    b(K, i) {
      const S = 0.92;
      K.cyl(1.25, 1.35, 0.22, 'tealD', 0, 0.11, 0);
      K.cyl(1.1, 1.1, 0.04, 'rock', 0, 0.24, 0, { mo: { color: '#b8b5ab' } });
      const cr = K.dots(9, 0.12, 'rock', { mo: { color: '#8f8c84' } });
      for (let j = 0; j < 9; j++) cr.at(j, Math.cos(j * 2.4) * 0.8, 0.2, Math.sin(j * 2.4) * 0.8, 0.5 + (j % 3) * 0.3);
      K.box(0.14, 3.6, 0.14, 'alu', -1.2, 2, -0.1);
      K.ruler(3.4, 0, 3.4 / S, 0.1, -1.02, 0.26 + 1.7, 0, { ax: 'y', w: 0.26 });
      const pin = K.grp(-0.6, 0, 0);
      K.box(0.9, 0.03, 0.03, 'red', 0, 0, 0.05, { p: pin });
      K.cone(0.07, 0.16, 'red', 0.5, 0, 0.05, { p: pin, rz: -HALF });
      const P = K.grp(0.25, 0, 0, { tag: 1 });
      const body = K.person(0, 0, 0, { p: P, h: 1.15, cloth: 'white', trousers: 'white', shoe: 'amber', hair: 'white' });
      K.ball(0.24, 'glass', 0, 1.06, 0, { p: P });
      K.box(0.32, 0.4, 0.16, 'alu', 0, 0.7, -0.2, { p: P });
      K.box(0.16, 0.08, 0.02, 'red', 0, 0.76, 0.155, { p: P });
      const sh = K.cyl(0.32, 0.32, 0.01, 'black', 0.25, 0.27, 0, { mo: { op: 0.35 }, cast: false });
      const gv = K.arrow('g', { r: 0.05, t: ['gravity', '重力'] }),
        vv = K.arrow('v', { r: 0.04, k: 0.22 }),
        rd = K.show(1.15, 0.62, 0.5, 0.95, 0.3);
      K.grab(K.knob(0.09, 1.15, 1.1, 0.3), 'v', [0, 0.5, 0]);
      K.box(0.08, 0.9, 0.08, 'alu', 1.15, 0.8, 0.22);
      return (s, i, x) => {
        P.position.y = 0.26 + s.y * S;
        const k = x.t === 0 ? 0 : Math.max(0, 1 - Math.abs(s.v) / i.v);
        body.legs[0].rotation.x = -0.5 * k;
        body.legs[1].rotation.x = 0.35 * k;
        body.arms[0].rotation.z = -0.5 - 1.6 * (x.t > 0 ? 1 - k * 0.3 : 0);
        body.arms[1].rotation.z = 0.5 + 1.6 * (x.t > 0 ? 1 - k * 0.3 : 0);
        pin.position.y = 0.26 + s.top * S;
        sh.scale.setScalar(1 / (1 + s.y * 0.3));
        sh.scale.y = 1;
        gv.set(1.2, 3.2, 0, 0, -i.g * 0.09, 0);
        vv.set(0.75, P.position.y + 0.6, 0.1, 0, s.v * 0.22, 0);
        rd.set(f(s.top, 2) + ' m');
      };
    },
  },
  3: {
    v: { c: [0, 0.95, 0], s: [4.7, 3, 2.4], az: -44, el: 20 },
    macro: [-2, 0.8, 0.3, 1.4],
    b(K, i) {
      const S = 0.33,
        X = (x) => -2 + x * S;
      K.table(5.8, 1.4, { y: 0.4, leg: 0 });
      K.box(5.6, 0.05, 0.5, 'dark', 0, 0.425, 0.1);
      for (const z of [-0.08, 0.28]) K.box(5.6, 0.05, 0.04, 'steel', 0, 0.47, z);
      K.ruler(12 * S, 0, 12, 0.5, 0, 0.41, 0.52, { rx: -HALF, w: 0.22, maj: 4 });
      const gate = (x) => {
        const g = K.grp(x, 0.4, 0.1);
        for (const z of [-0.42, 0.42]) {
          K.box(0.12, 0.8, 0.1, 'teal', 0, 0.4, z, { p: g });
          K.cyl(0.04, 0.04, 0.06, 'brass', 0, 0.33, z * 0.86, { p: g, ax: 'z' });
        }
        K.box(0.12, 0.1, 0.94, 'teal', 0, 0.85, 0, { p: g });
        g.beam = K.cyl(0.012, 0.012, 0.8, K.mine('red', { glow: 2.5, color: '#ff3b2a' }), 0, 0.33, 0, { p: g, ax: 'z', cast: false });
        g.lamp = K.ball(0.055, K.mine('red', { glow: 2 }), 0, 0.95, 0, { p: g });
        return g;
      };
      const a = gate(X(0)),
        b = gate(X(12));
      K.grab(b, 'L', [S, 0, 0], { at: [0, 0.9, 0] });
      K.knob(0.06, 0, 1.08, 0, { p: b });
      const car = K.grp(0, 0.47, 0.1, { tag: 1 });
      K.box(0.52, 0.14, 0.34, 'amber', -0.26, 0.16, 0, { p: car });
      K.box(0.26, 0.16, 0.28, 'cream', -0.24, 0.3, 0, { p: car });
      K.box(0.02, 0.3, 0.02, 'black', 0, 0.2, 0, { p: car });
      const wh = [-0.42, -0.1].flatMap((x) =>
        [-0.17, 0.17].map((z) => {
          const w = K.grp(x, 0.09, z, { p: car });
          K.cyl(0.09, 0.09, 0.06, 'rubber', 0, 0, 0, { p: w, ax: 'z' });
          K.box(0.12, 0.03, 0.065, 'alu', 0, 0, 0, { p: w });
          return w;
        }),
      );
      const ck = K.show(0, 1.75, -0.35, 1.3, 0.4),
        v = K.arrow('v', { k: 0.12 });
      K.box(0.06, 0.9, 0.06, 'alu', 0, 1, -0.42);
      return (s, i, x) => {
        b.position.x = X(i.L);
        car.position.x = X(s.x);
        wh.forEach((w) => (w.rotation.z = (-s.x * S) / 0.09));
        const h = (g, q, c) => {
          const cut = s.x >= q - 0.01 && s.x - 0.52 / S <= q;
          g.beam.visible = !cut;
          g.lamp.material.emissive.set(c ? '#2fe07a' : '#ff3b2a');
        };
        h(a, 0, s.c1);
        h(b, i.L, s.c2);
        ck.set(f(s.ck, 2) + ' s');
        v.set(car.position.x + 0.05, 0.75, 0.1, i.v * 0.12, 0, 0);
      };
    },
  },
  4: {
    v: { c: [0, 0.8, 0.1], s: [4.7, 3, 2.4], az: -42, el: 24 },
    macro: [-2.3, 0.7, 0.2, 1.4],
    b(K, i) {
      const S = 0.205,
        X = (x) => -2.35 + x * S;
      K.base(5.9, 0.3, 0.9, 0, 0, 0, { m: 'dark' });
      K.box(5.9, 0.04, 0.7, 'dark', 0, 0.32, 0);
      for (const z of [-0.2, 0.2]) K.box(5.9, 0.05, 0.05, 'steel', 0, 0.36, z);
      const c = K.dots(29, 0.1, 'copper', { box: [0.05, 0.05, 0.24] });
      for (let j = 0; j < 29; j++) c.at(j, -2.75 + j * 0.196, 0.35, 0);
      K.ruler(24 * S, 0, 24, 1, X(12), 0.31, 0.58, { rx: -HALF, w: 0.22, maj: 4 });
      const sl = K.grp(0, 0.5, 0, { tag: 1 });
      K.ext(
        [
          [-0.62, -0.1],
          [0, -0.1],
          [0.02, -0.04],
          [-0.16, 0.1],
          [-0.42, 0.14],
          [-0.62, 0.1],
        ],
        0.32,
        'amber',
        0,
        0,
        0,
        { p: sl },
      );
      K.box(0.18, 0.06, 0.26, 'dark', -0.28, 0.12, 0, { p: sl });
      const fl = K.glow(-0.72, 0, 0, 0.7, '#59c8ff', { p: sl });
      const flags = Array.from({ length: 5 }, (_, n) => {
        const g = K.grp(0, 0.33, -0.4);
        K.cyl(0.012, 0.012, 0.62, 'steel', 0, 0.31, 0, { p: g });
        K.box(0.2, 0.13, 0.012, n % 2 ? 'white' : 'red', 0.1, 0.55, 0, { p: g });
        g.t = K.txt(n + ' s', 0.02, 0.74, 0, 0.15, { p: g });
        return g;
      });
      const v = K.arrow('v', { r: 0.04, k: 0.07 }),
        a = K.arrow('a', { r: 0.04, k: 0.24 }),
        d = K.dial(2.35, 1.35, -0.4, 0.42, 16, 'm/s', { div: 4 });
      K.box(0.08, 0.8, 0.08, 'alu', 2.35, 0.7, -0.45);
      K.turn('a', 0.2, 3, -2.55, 0.2, 0.5);
      return (s, i, x) => {
        sl.position.x = X(s.x);
        fl.scale.setScalar(x.on ? 0.4 + i.a * 0.16 : 0.01);
        flags.forEach((g, n) => {
          const q = s.marks[n];
          g.visible = q !== undefined && n <= i.T;
          if (g.visible) g.position.x = X(q);
        });
        v.set(X(s.x) + 0.04, 0.5, 0, s.v * 0.07, 0, 0);
        a.set(X(s.x) - 0.3, 0.86, 0, x.t < x.T ? i.a * 0.24 : 0, 0, 0);
        d.set(s.v);
      };
    },
  },
  5: {
    v: { c: [0, 0.8, 0], s: [4.7, 3, 2.4], az: -38, el: 24 },
    macro: [-1.6, 0.6, 0.3, 1.4],
    b(K, i) {
      const S = 0.165,
        X = (x) => -1.95 + x * S;
      K.box(6, 0.16, 1.7, 'lime', 0, 0.08, 0);
      K.box(6, 0.02, 1.1, 'coal', 0, 0.17, 0);
      for (const z of [-0.22, 0.22]) K.box(6, 0.05, 0.05, 'steel', 0, 0.2, z);
      K.ruler(28 * S, 0, 28, 1, X(14), 0.17, 0.7, { rx: -HALF, w: 0.2, maj: 4 });
      const re = K.box(1, 0.012, 0.3, 'yellow', 0, 0.186, 0, { r: 0, cast: false }),
        br = K.box(1, 0.014, 0.3, 'red', 0, 0.186, 0, { r: 0, cast: false, tag: 1 });
      const T = K.grp(0, 0.22, 0, { tag: 1 });
      K.box(1.05, 0.5, 0.46, 'teal', -0.52, 0.42, 0, { p: T, r: 0.1 });
      K.box(1.07, 0.1, 0.48, 'cream', -0.52, 0.3, 0, { p: T });
      for (let j = 0; j < 4; j++) K.box(0.18, 0.18, 0.48, 'glass', -0.9 + j * 0.25, 0.5, 0, { p: T });
      K.box(0.02, 0.22, 0.34, 'dark', 0.005, 0.5, 0, { p: T });
      const L = K.ball(0.05, K.mine('red', { glow: 1 }), -1.06, 0.3, 0.12, { p: T });
      const wh = [-0.82, -0.22].flatMap((x) =>
        [-0.22, 0.22].map((z) => {
          const w = K.grp(x, 0.1, z, { p: T });
          K.cyl(0.1, 0.1, 0.05, 'steel', 0, 0, 0, { p: w, ax: 'z' });
          K.box(0.15, 0.025, 0.055, 'dark', 0, 0, 0, { p: w });
          return w;
        }),
      );
      K.cyl(0.03, 0.03, 1.5, 'alu', X(0), 0.92, -0.75);
      const sg = K.cyl(0.17, 0.17, 0.06, K.mine('red', { glow: 1.4 }), X(0), 1.6, -0.72, { ax: 'z' });
      const v = K.arrow('v', { r: 0.045, k: 0.1 }),
        b = K.arrow('a', { r: 0.045, k: 0.12 }),
        rd = K.show(2.1, 1.35, -0.6, 1.1, 0.36);
      K.box(0.07, 0.8, 0.07, 'alu', 2.1, 0.75, -0.66);
      K.turn('v', 1, 8, -2.6, 0.3, 0.72);
      return (s, i, x) => {
        T.position.x = X(s.x);
        wh.forEach((w) => (w.rotation.z = (-s.x * S) / 0.1));
        const w1 = s.xr * S,
          w2 = (s.x - s.xr) * S;
        re.visible = w1 > 0.001;
        re.scale.x = Math.max(0.001, w1);
        re.position.x = X(0) + w1 / 2;
        br.visible = w2 > 0.001;
        br.scale.x = Math.max(0.001, w2);
        br.position.x = X(0) + w1 + w2 / 2;
        L.material.emissiveIntensity = s.br && s.v > 0 ? 3 : 0.2;
        sg.material.emissiveIntensity = x.t > 0 ? 2.2 : 0.3;
        v.set(X(s.x) + 0.05, 0.6, 0, s.v * 0.1, 0, 0);
        b.set(X(s.x) - 0.1, 1.15, 0, s.br && s.v > 0 ? -i.b * 0.12 : 0, 0, 0);
        rd.set(f(s.x, 2) + ' m');
      };
    },
  },
  6: {
    v: { c: [0, 0.2, 0], s: [4.9, 3.5, 1], az: 0, el: 58 },
    macro: [-1.5, 0.5, 1.3, 1.5],
    b(K, i) {
      const S = 0.14,
        Z = (y) => 1.4 - y * S,
        X = (x) => -1.7 + x * S;
      K.box(5.4, 0.3, 0.55, 'lime', 0, 0.1, 1.72);
      K.box(5.4, 0.3, 0.55, 'lime', 0, 0.1, -1.72);
      K.box(5.4, 0.05, 2.9, 'sand', 0, -0.05, 0, { mo: { color: '#7fa7a0' } });
      K.box(5.4, 0.16, 2.86, 'water', 0, 0.08, 0, { r: 0, cast: false });
      for (let j = 0; j < 12; j++) K.box(0.42, 0.06, 0.5, j % 2 ? 'oak' : 'cedar', -2.4 + j * 0.44, 0.28, 1.72);
      const W = K.grp(0, 0, 0),
        n = 60,
        st = K.dots(n, 0.02, 'white', { box: [0.22, 0.006, 0.012], p: W, mo: { op: 0.55 } });
      K.ruler(35 * S, 0, 35, 1, X(17.5) + 0.0, 0.27, -1.62, { rx: -HALF, w: 0.2 });
      const B = K.grp(0, 0.17, 0, { tag: 1 });
      K.ext(
        [
          [-0.13, 0.2],
          [0.13, 0.2],
          [0.15, -0.05],
          [0, -0.28],
          [-0.15, -0.05],
        ],
        0.12,
        'amber',
        0,
        0.05,
        0,
        { p: B, rx: -HALF },
      );
      K.box(0.2, 0.1, 0.2, 'cream', 0, 0.16, 0.06, { p: B });
      K.cyl(0.012, 0.012, 0.3, 'steel', 0, 0.3, 0.02, { p: B });
      K.box(0.12, 0.07, 0.008, 'red', 0.06, 0.42, 0.02, { p: B });
      const tr = K.path(60, 0.012, 'red', { tag: 1, mo: { glow: 0.6 } });
      const bu = K.grp(0, 0.2, -1.28);
      K.cone(0.1, 0.24, 'red', 0, 0.1, 0, { p: bu });
      K.cyl(0.12, 0.1, 0.07, 'white', 0, 0, 0, { p: bu });
      const a = K.arrow('v', { r: 0.05, k: 0.42, t: ['current', '水流'] }),
        b = K.arrow('v', { r: 0.045, k: 0.4, t: ['through water', '对水'] }),
        c = K.arrow('v', { r: 0.045, k: 0.4, t: ['over ground', '对岸'] });
      const man = K.person(-1.7, 0.28, 1.75, { h: 0.55, ry: Math.PI });
      K.turn('b', 1, 4, -1.7, 0.42, 1.5);
      return (s, i, x) => {
        const off = i.fr ? s.w * S : 0;
        for (const o of [B, tr, bu]) o.position.x = 0;
        const sh = -off;
        K.g.position.x = 0;
        const wx = i.fr ? 0 : s.w * S;
        for (let j = 0; j < n; j++) {
          const u = ((j * 0.618) % 1) * 5.2,
            z = -1.35 + ((j * 0.7548) % 1) * 2.7;
          st.at(j, ((u + wx) % 5.2) - 2.6, 0.165, z);
        }
        K.g.children.forEach((o) => {});
        const bx = X(s.x);
        B.position.set(bx, 0.17, Z(s.y));
        tr.set((k) => [X((s.x * k) / 30), 0.17, Z((s.y * k) / 30)], 31);
        bu.position.x = X((i.c * 20) / i.b);
        a.set(-2.3, 0.32, -0.1, i.c * 0.42, 0, 0);
        b.set(bx, 0.34, Z(s.y), 0, 0, -i.b * 0.4);
        c.set(bx, 0.36, Z(s.y), i.c * 0.4, 0, -i.b * 0.4);
        man.arms[0].rotation.x = -2.4 + Math.sin(x.clock * 4) * 0.3;
        K.follow = i.fr ? [X(s.x) + 0.3, 0.5, 0] : null;
      };
    },
  },
  7: {
    v: { c: [-0.1, 0.85, 0], s: [4.2, 2.6, 1.5], az: -14, el: 12 },
    macro: [-1.3, 1.5, 0.2, 1.2],
    b(K, i) {
      const S = 1.2,
        X0 = -1.3;
      const top = K.grp(0, 0, 0);
      K.box(1.1, 0.12, 0.9, 'oak', X0 - 0.55, -0.06, 0, { p: top });
      for (const z of [-0.12, 0.12]) K.box(1.1, 0.04, 0.03, 'brass', X0 - 0.55, 0.02, z, { p: top });
      const leg = K.box(0.9, 1, 0.7, 'tealD', X0 - 0.55, 0, 0);
      K.box(5, 0.06, 1.4, 'cream', 0.3, 0.03, 0);
      K.ruler(3 * S, 0, 3, 0.1, X0 + 1.5 * S, 0.065, 0.5, { rx: -HALF, w: 0.24 });
      const b = K.ball(0.06, 'steel', 0, 0, 0, { tag: 1 }),
        cup = K.grp(0, 0.06, 0);
      K.lathe(
        [
          [0.0, 0.0],
          [0.09, 0.0],
          [0.13, 0.16],
          [0.12, 0.16],
          [0.08, 0.015],
          [0, 0.015],
        ],
        'amber',
        0,
        0,
        0,
        { p: cup },
      );
      K.grab(K.knob(0.07, X0 - 0.95, 0.22, 0.3, { p: top }), 'h', [0, S, 0]);
      const tr = K.dots(26, 0.022, 'red', { tag: 1, mo: { glow: 0.5 } }),
        vx = K.arrow('v', { k: 0.14 }),
        vy = K.arrow('v', { k: 0.14 }),
        g2 = K.ball(0.06, 'blue', X0 + 0.1, 0, 0.28, { mo: { op: 0.5 } });
      const lb = K.txt(['dropped straight down', '竖直下落的球'], X0 + 0.3, 0, 0.5, 0.13);
      return (s, i, x) => {
        const y = 0.06 + i.h * S;
        top.position.y = y;
        leg.scale.y = Math.max(0.1, y - 0.18);
        leg.position.y = (y - 0.12) / 2 + 0.03;
        b.position.set(X0 + s.x * S, 0.06 + s.y * S + 0.06, 0);
        b.rotation.z = (-s.x * S) / 0.06;
        g2.position.y = 0.06 + s.y * S + 0.06;
        lb.position.y = 0.28;
        g2.visible = lb.visible = s.air;
        for (let k = 0; k < 26; k++) {
          const t = k * 0.02;
          t <= s.q && s.air ? tr.at(k, X0 + i.v * t * S, 0.12 + (i.h - 4.905 * t * t) * S, 0) : tr.off(k);
        }
        cup.position.x = X0 + (x.done ? s.x : i.v * 0.5) * S;
        cup.visible = !!x.done || x.t === 0;
        if (x.t === 0) cup.position.x = X0 + 1.5;
        const on = s.air && !x.done;
        vx.set(b.position.x, b.position.y, 0.1, on ? i.v * 0.14 : 0, 0, 0);
        vy.set(b.position.x, b.position.y, 0.1, 0, on ? -s.vy * 0.14 : 0, 0);
      };
    },
  },
  8: {
    v: { c: [0, 1.2, 0], s: [5, 3.1, 1.5], az: -10, el: 8 },
    macro: [1.6, 1.2, 0.1, 1.4],
    b(K, i) {
      const S = 0.4,
        X0 = -2.05,
        Y = 0.75;
      K.box(5.6, 0.08, 2, 'oak', 0, 0.04, 0, { r: 0 });
      const m = K.person(X0 - 0.28, 0.08, 0, { h: 0.82, ry: HALF, cloth: 'red' });
      m.arms.forEach((a) => (a.rotation.x = -2.3));
      const hp = K.grp(0, Y, 0);
      K.tor(0.17, 0.018, 'amber', 0, 0, 0, { ax: 'y', p: hp });
      K.box(0.03, 0.5, 0.7, 'white', 0.24, 0.2, 0, { p: hp });
      K.cyl(0.035, 0.035, Y, 'iron', 0.3, -Y / 2, 0, { p: hp });
      const net = K.path(80, 0.005, 'white', { p: hp });
      {
        const p = [];
        for (let j = 0; j <= 40; j++) {
          const a = j * 0.47,
            k = j % 2;
          p.push([Math.cos(a) * (k ? 0.1 : 0.165), k ? -0.22 : 0, Math.sin(a) * (k ? 0.1 : 0.165)]);
        }
        net.set(p);
      }
      K.ruler(11 * S, 0, 11, 0.5, X0 + 5.5 * S, 0.085, 0.75, { rx: -HALF, w: 0.2, maj: 2 });
      const b = K.ball(0.09, 'amber', 0, 0, 0, { tag: 1 }),
        arc = K.path(60, 0.011, 'red', { tag: 1, mo: { glow: 0.5 } }),
        dash = K.path(60, 0.006, 'ink', { dash: 1 });
      const pr = K.grp(X0, Y, 0.2);
      K.tor(0.55, 0.012, 'brass', 0, 0, 0, { arc: HALF, p: pr });
      const arm = K.grp(0, 0, 0, { p: pr });
      K.box(0.75, 0.02, 0.02, 'amber', 0.37, 0, 0, { p: arm });
      K.grab(K.knob(0.06, 0.78, 0, 0, { p: arm }), 'a', (i) => {
        const a = (i.a * Math.PI) / 180,
          k = (0.78 * Math.PI) / 180;
        return [-Math.sin(a) * k, Math.cos(a) * k, 0];
      });
      const vx = K.arrow('v', { k: 0.07 }),
        vy = K.arrow('v', { k: 0.07 }),
        an = K.txt('', X0 + 0.9, Y - 0.16, 0.3, 0.16);
      return (s, i, x) => {
        arm.rotation.z = (i.a * Math.PI) / 180;
        an.set(i.a + '°');
        hp.position.x = X0 + x.r * S + 0;
        b.position.set(X0 + s.x * S, Y + s.y * S, 0);
        arc.set(
          (k) => {
            const t = (x.t * k) / 50;
            return [X0 + s.vx * t * S, Y + (i.v * Math.sin((i.a * Math.PI) / 180) * t - 4.905 * t * t) * S, 0];
          },
          x.t > 0 ? 51 : 0,
        );
        dash.set([[X0, Y, 0], ...Array.from({ length: 40 }, (_, k) => [X0 + k * 0.11, Y, 0])]);
        const on = x.t > 0 && !x.done;
        vx.set(b.position.x, b.position.y, 0.1, on ? s.vx * 0.07 : 0, 0, 0);
        vy.set(b.position.x, b.position.y, 0.1, 0, on ? s.vy * 0.07 : 0, 0);
      };
    },
  },
  9: {
    v: { c: [-0.1, 0.6, 0], s: [4.9, 3, 2], az: -22, el: 32 },
    macro: [0, 0.6, 0.3, 1.6],
    b(K, i) {
      K.box(6.4, 0.14, 2.2, 'grass', 0, 0.07, 0, { r: 0 });
      K.box(6.4, 0.06, 0.56, 'rock', 0, 0.16, -0.35, { r: 0 });
      K.box(6.4, 0.06, 0.56, 'rock', 0, 0.16, 0.4, { r: 0 });
      for (const z of [-0.5, -0.2, 0.25, 0.55]) K.box(6.4, 0.05, 0.04, 'steel', 0, 0.23, z, { r: 0 });
      const ti = K.dots(60, 0.1, 'cedar', { box: [0.09, 0.04, 0.5] });
      const po = K.dots(7, 0.05, 'white', { box: [0.05, 0.7, 0.05] }),
        sg = Array.from({ length: 7 }, () => K.txt('', 0, 0, -0.85, 0.16));
      const train = (c, z, tag) => {
        const g = K.grp(0, 0.24, z, { tag });
        K.box(0.95, 0.36, 0.32, c, -0.48, 0.3, 0, { p: g, r: 0.1 });
        K.box(0.97, 0.06, 0.34, 'cream', -0.48, 0.2, 0, { p: g });
        for (let j = 0; j < 4; j++) K.box(0.14, 0.13, 0.335, 'dark', -0.84 + j * 0.2, 0.36, 0, { p: g });
        K.ball(0.04, K.m('white', { glow: 2 }), 0.0, 0.2, 0.08, { p: g });
        g.w = [-0.76, -0.2].flatMap((x) => [-0.15, 0.15].map((z) => K.cyl(0.075, 0.075, 0.03, 'iron', x, 0.07, z, { p: g, ax: 'z' })));
        return g;
      };
      const a = train('amber', 0.4, 1),
        b = train('teal', -0.35, 1),
        gp = K.path(2, 0.015, 'red', { mo: { glow: 0.7 } }),
        gt = K.txt('', 0, 0, 0.5, 0.2),
        va = K.arrow('v', { k: 0.045 }),
        vb = K.arrow('v', { k: 0.045 });
      K.turn('d', 10, 30, 2.7, 0.26, 1);
      return (s, i, x) => {
        const S = (4.2 / 30) * Math.min(1, 1),
          mid = s.b - 15 * Math.min(1, i.d / 30),
          X = (q) => (q - mid) * S - 0.2;
        a.position.x = X(s.a);
        b.position.x = X(s.b);
        for (let j = 0; j < 60; j++) {
          const u = (((((j * 0.8 - mid * 1) * S) % (48 * S)) + 48 * S) % (48 * S)) - 24 * S;
          ti.at(j, u, 0.2, j % 2 ? 0.4 : -0.35);
        }
        const s0 = Math.ceil((mid - 20) / 10);
        for (let j = 0; j < 7; j++) {
          const q = (s0 + j) * 10,
            xx = X(q);
          if (Math.abs(xx) < 3.1 && q >= 0) {
            po.at(j, xx, 0.45, -0.85);
            sg[j].visible = true;
            sg[j].set(q + ' m');
            sg[j].position.set(xx, 0.95, -0.85);
          } else {
            po.off(j);
            sg[j].visible = false;
          }
        }
        const y = 0.95;
        gp.set([
          [X(s.a), y, 0.02],
          [X(s.b), y, 0.02],
        ]);
        gt.position.set((X(s.a) + X(s.b)) / 2, y + 0.22, 0.02);
        gt.set(f(Math.max(0, s.gap), 1) + ' m');
        va.set(X(s.a), 0.5, 0.4, i.v * 0.045, 0, 0);
        vb.set(X(s.b), 0.5, -0.35, i.u * 0.045, 0, 0);
      };
    },
  },
  10: {
    v: { c: [0, 0.8, 0], s: [4.5, 3.3, 1.6], az: 0, el: 32 },
    macro: [1, 0.9, 0.2, 1.4],
    b(K, i) {
      const S = 0.5;
      K.cyl(2.05, 2.15, 0.16, 'tealD', 0, 0.08, 0, { seg: 56 });
      const P = K.grp(0, 0.17, 0);
      K.cyl(1.95, 1.95, 0.08, 'oak', 0, 0.04, 0, { p: P, seg: 56 });
      K.tor(1.95, 0.05, 'brass', 0, 0.05, 0, { p: P, ax: 'y' });
      for (let r = 0.5; r <= 3.5; r += 0.5) K.tor(r * S, 0.008, 'red', 0, 0.085, 0, { p: P, ax: 'y', cast: false });
      K.cyl(0.13, 0.17, 1.9, 'cream', 0, 1, 0, { p: P });
      K.cone(0.62, 0.42, 'red', 0, 2.12, 0, { p: P, seg: 12 });
      K.ball(0.09, 'brass', 0, 2.36, 0, { p: P });
      K.ruler(3.5 * S, 0, 3.5, 0.1, (3.5 * S) / 2, 0.09, 0.14, { p: P, rx: -HALF, w: 0.16 });
      const U = K.grp(0, 0.08, 0, { p: P, tag: 1 });
      K.cyl(0.02, 0.02, 1.3, 'brass', 0, 0.65, 0, { p: U });
      K.ball(0.15, 'white', 0, 0.5, 0, { p: U, s: [0.8, 0.8, 1.5] });
      K.cyl(0.06, 0.08, 0.28, 'white', 0, 0.66, 0.2, { p: U, rx: 0.7 });
      K.ball(0.09, 'white', 0, 0.8, 0.3, { p: U, s: [0.8, 0.9, 1.3] });
      K.cone(0.022, 0.2, 'amber', 0, 0.95, 0.36, { p: U, rx: 0.5 });
      for (const x of [-0.07, 0.07]) for (const z of [-0.14, 0.14]) K.cyl(0.025, 0.02, 0.32, 'white', x, 0.27, z, { p: U, rx: z > 0 ? -0.4 : 0.4 });
      K.ball(0.07, 'purple', 0, 0.72, 0.1, { p: U, s: [0.5, 1.2, 0.8] });
      K.box(0.2, 0.05, 0.2, 'teal', 0, 0.63, -0.02, { p: U });
      K.grab(U, 'r', (i) => [S, 0, 0], { at: [0, 0.5, 0] });
      const arc = K.path(80, 0.014, 'amber', { tag: 1, mo: { glow: 0.7 } }),
        v = K.arrow('v', { r: 0.045, k: 0.16 }),
        v2 = K.arrow('v', { r: 0.03, k: 0.16 });
      return (s, i, x) => {
        P.rotation.y = -s.th;
        U.position.x = i.r * S;
        U.rotation.y = Math.PI;
        const c = Math.cos(s.th),
          q = Math.sin(s.th),
          R = i.r * S;
        arc.set(
          (k) => {
            const a = (s.th * k) / 70;
            return [Math.cos(a) * R, 0.29, Math.sin(a) * R];
          },
          x.t > 0 ? 71 : 0,
        );
        const w = i.r * i.w * 0.16;
        v.set(c * R, 0.75, q * R, -q * w, 0, c * w);
        const r2 = 0.5 * S,
          w2 = 0.5 * i.w * 0.16;
        v2.set(-c * r2, 0.3, -q * r2, q * w2, 0, -c * w2);
      };
    },
  },
};
