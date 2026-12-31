/* 09 Magnet and motor hall: apparatus */
const f = (x, d = 2) => x.toFixed(d),
  HALF = Math.PI / 2,
  TAU = Math.PI * 2,
  R = Math.PI / 180,
  OR = '#ff6a3d',
  BL = '#2f8fd8',
  GR = '#38a45c';
const pole = (K, w, h, d, n, x, y, z, o = {}) => {
  const g = K.grp(x, y, z, o);
  K.box(w, h, d, o.op ? K.m(n ? 'red' : 'blue', { op: o.op }) : n ? 'red' : 'blue', 0, 0, 0, { p: g, r: 0.05, cast: !o.op });
  if (!K.ghost) K.txt(n ? 'N' : 'S', 0, o.ty ?? h / 2 + 0.16, o.tz || 0, 0.2, { p: g, color: n ? '#cf4030' : '#2c6fc4', chip: 1 });
  return g;
};
const galv = (K, x, y, z, r, max, unit, o = {}) => K.dial(x, y, z, r, max, unit, { min: -max, div: 4, ...o });
const strip = (K, w, h, x, y, z, o = {}) => {
  K.box(w + 0.1, h + 0.1, 0.06, 'dark', x, y, z - 0.04);
  if (o.leg !== 0) for (const q of [-0.35, 0.35]) K.box(0.06, y, 0.06, 'steel', x + q * w, y / 2, z - 0.08);
  const s = K.sheet(w, h, 560, Math.round((560 * h) / w), x, y, z);
  let last;
  s.up = (key, g) => {
    if (key === last) return;
    last = key;
    s.draw((c, W, H) => {
      c.fillStyle = '#0d1a1e';
      c.fillRect(0, 0, W, H);
      c.strokeStyle = '#33505a';
      c.lineWidth = 2;
      c.beginPath();
      c.moveTo(0, H / 2);
      c.lineTo(W, H / 2);
      c.stroke();
      c.font = '600 24px sans-serif';
      c.fillStyle = '#fff';
      g(c, W, H, (col, fn, a = 0, b = 1, lw = 5) => {
        c.strokeStyle = col;
        c.lineWidth = lw;
        c.beginPath();
        for (let k = 0; k <= 160; k++) {
          const u = a + ((b - a) * k) / 160;
          c.lineTo(u * W, fn(u));
        }
        c.stroke();
      });
    });
  };
  return s;
};
export default {
  81: {
    v: { c: [0, 0.85, 0], s: [4, 2.6, 2.6], az: -16, el: 36 },
    macro: [0.4, 0.7, 0.3, 1.3],
    b(K, i) {
      const S = 0.2,
        y = 0.62;
      for (const x of [-1.5, 1.5]) for (const z of [-1.1, 1.1]) K.cyl(0.06, 0.06, 0.6, 'steel', x, 0.3, z);
      K.box(3.8, 0.08, 3.4, 'cream', 0, 0.58, 0);
      const gd = K.sheet(3.4, 3.4, 512, 512, 0, 0.625, 0, { rx: -HALF, tr: 1 });
      gd.draw((c, W) => {
        c.clearRect(0, 0, W, W);
        c.strokeStyle = 'rgba(30,60,70,.45)';
        c.fillStyle = '#22424c';
        c.lineWidth = 2;
        c.font = '600 18px sans-serif';
        for (let k = 1; k <= 8; k++) {
          const r = ((k * S) / 3.4) * W;
          c.beginPath();
          c.arc(W / 2, W / 2, r, 0, 7);
          c.stroke();
          k % 2 === 0 && c.fillText(k + ' cm', W / 2 + r - 40, W / 2 - 6);
        }
      });
      K.cyl(0.06, 0.06, 2.3, 'copper', 0, 1.15, 0);
      K.box(0.5, 0.2, 0.3, 'dark', 0, 0.12, 0);
      const am = K.arrow('I', { r: 0.05, t: 'I' }),
        fl = Array.from({ length: 5 }, () => K.tor(1, 0.012, K.m('teal', { glow: 0.9, op: 0.8 }), 0, 0.72, 0, { ax: 'y', seg: 72 })),
        hd = K.dots(20, 0.05, K.m('teal', { glow: 1 }), { box: [0.12, 0.02, 0.05] });
      const c = K.grp(0, 0, 0, { tag: 1 });
      K.cyl(0.17, 0.17, 0.07, 'brass', 0, 0.03, 0, { p: c });
      K.cyl(0.15, 0.15, 0.08, 'white', 0, 0.031, 0, { p: c });
      const nd = K.grp(0, 0.09, 0, { p: c });
      K.cone(0.04, 0.14, 'red', 0.07, 0, 0, { p: nd, rz: -HALF, s: [1, 1, 0.4] });
      K.cone(0.04, 0.14, 'ink', -0.07, 0, 0, { p: nd, rz: HALF, s: [1, 1, 0.4] });
      const ba = K.arrow('B', { r: 0.035, t: 'B' }),
        ln = K.path(2, 0.012, 'amber', { mo: { glow: 0.8 } }),
        t = K.txt('', 0, 0.95, 0, 0.17),
        ch = K.dots(12, 0.04, K.m('amber', { glow: 1.4 }));
      K.grab(c, 'r', [S, 0, 0]);
      return (s, i, x) => {
        const r = i.r * S,
          a = s.a,
          X = r * Math.cos(a),
          Z = -r * Math.sin(a),
          q = s.s || 0;
        c.position.set(X, y, Z);
        nd.rotation.y = a + HALF * q;
        const L = Math.min(0.9, 0.25 + s.B / 60);
        ba.set(X, y + 0.22, Z, -Math.sin(a) * L * q, 0, -Math.cos(a) * L * q);
        fl.forEach((g, k) => {
          const e = 0.12 + k * k * 0.09;
          g.scale.set(e, 1, e);
          g.visible = Math.abs(i.I) > k * 0.3;
        });
        for (let k = 0; k < 20; k++) {
          const g = Math.floor(k / 4),
            e = 0.12 + g * g * 0.09,
            b = (k % 4) * HALF + x.live * q * 0.6;
          Math.abs(i.I) > g * 0.3 && i.I ? hd.at(k, Math.cos(b) * e, 0.72, -Math.sin(b) * e, 0.3 + e, b + HALF) : hd.off(k);
        }
        ln.set([
          [0, y + 0.03, 0],
          [X, y + 0.03, Z],
        ]);
        t.position.set(X / 2, 0.82, Z / 2);
        t.set(f(i.r, 1) + ' cm');
        am.set(0.22, q < 0 ? 2.2 : 1.5, 0, 0, q * 0.7, 0);
        for (let k = 0; k < 12; k++) ch.at(k, 0, 0.7 + ((((k / 12 + x.live * i.I * 0.06) % 1) + 1) % 1) * 1.5, 0.06);
      };
    },
  },
  82: {
    v: { c: [0, 1, 0], s: [4.6, 2.5, 1.6], az: -22, el: 16 },
    macro: [0, 1, 0.3, 1.4],
    re: ['n'],
    b(K, i) {
      const y = 1.05,
        N = Math.round(4 + (i.n / 2000) * 30);
      K.base(4.4, 0.14, 1.4, 0, 0, 0, { m: 'cedar' });
      K.cyl(0.42, 0.42, 3, 'glass', 0, y, 0, { ax: 'x', open: true });
      for (const x of [-1.5, 1.5]) {
        K.tor(0.45, 0.05, 'brass', x, y, 0, { ax: 'x' });
        K.box(0.1, 0.55, 0.4, 'cedar', x, 0.36, 0);
      }
      K.coil(0.47, 2.8, N, Math.min(0.04, 1.1 / N), 'copper', 0, y, 0, { ax: 'x' });
      const ln = [-0.22, 0, 0.22].flatMap((a) => [-0.18, 0.18].map((b) => [a, b])),
        P = ln.map(() => K.path(60, 0.012, K.m('teal', { glow: 1 }))),
        hd = K.dots(60, 0.05, K.m('teal', { glow: 1.2 }), { box: [0.12, 0.05, 0.03], tag: 1 });
      const pr = K.grp(0, y, 0);
      K.cyl(0.03, 0.03, 2.2, 'dark', 1.1, 0, 0, { p: pr, ax: 'x' });
      K.ball(0.07, 'amber', 0, 0, 0, { p: pr, mo: { glow: 1 } });
      const d = K.dial(-1.6, 1.95, -0.4, 0.42, 5, 'mT', { div: 5 }),
        d2 = K.dial(1.6, 1.95, -0.4, 0.42, 5, 'A', { div: 5 });
      for (const x of [-1.6, 1.6]) K.box(0.07, 1.8, 0.07, 'steel', x, 0.95, -0.48);
      const B = K.arrow('B', { r: 0.055, t: 'B' });
      K.turn('I', 0, 5, -1.9, 0.22, 0.62);
      return (s, i, x) => {
        const k = Math.min(1, s.B / 6);
        P.forEach((p, j) => {
          const [a, b] = ln[j],
            on = s.B > 0.02 + j * 0.12;
          p.set(
            (q) => {
              const u = (q / 40 - 0.5) * 4.2,
                e = Math.max(0, Math.abs(u) - 1.45),
                m = 1 + e * e * 3.2;
              return [u, y + a * m, b * m];
            },
            on ? 41 : 0,
          );
        });
        for (let q = 0; q < 60; q++) {
          const j = q % 6,
            u0 = (Math.floor(q / 6) / 10 + x.live * 0.12 * (s.B > 0)) % 1;
          const u = (u0 - 0.5) * 4,
            e = Math.max(0, Math.abs(u) - 1.45),
            m = 1 + e * e * 3.2;
          s.B > 0.02 + j * 0.12 ? hd.at(q, u, y + ln[j][0] * m, ln[j][1] * m, 0.7 + k) : hd.off(q);
        }
        d.set(Math.min(5, s.B));
        d2.set(s.I);
        B.set(-0.5, y, 0.1, 0.2 + k * 1.3 * (s.B > 0.01), 0, 0);
      };
    },
  },
  83: {
    v: { c: [0, 1.15, 0], s: [4.2, 2.9, 1.8], az: -26, el: 14 },
    macro: [0, 1.1, 0.2, 1.3],
    b(K, i) {
      const y = 1.05;
      K.base(3.6, 0.14, 1.9, 0, 0, 0, { m: 'cedar' });
      const a = pole(K, 1, 1.5, 0.3, 1, 0, y, 0.7, { op: 0.34 }),
        b = pole(K, 1, 1.5, 0.3, 0, 0, y, -0.7);
      const yo = K.box(1, 0.2, 1.7, 'iron', 0, 0.24, 0);
      for (const x of [-1.6, 1.6]) K.box(0.08, 2.5, 0.08, 'brass', x, 1.35, 0);
      K.box(3.3, 0.08, 0.08, 'brass', 0, 2.58, 0);
      const sp = [-1.2, 1.2].map(() => K.spring(0.07, 12, 0.012, 'steel', { L: 0.9 })),
        w = K.grp(0, y, 0, { tag: 1 });
      K.cyl(0.045, 0.045, 2.6, 'copper', 0, 0, 0, { p: w, ax: 'x' });
      for (const x of [-1.2, 1.2]) K.ball(0.07, 'brass', x, 0, 0, { p: w });
      const l1 = K.path(20, 0.018, 'rubber'),
        l2 = K.path(20, 0.018, 'rubber'),
        q = K.dots(18, 0.055, K.m('amber', { glow: 1.4 }), { p: w });
      const F = K.arrow('F', { r: 0.055, t: 'F', keep: 1 }),
        I = K.arrow('I', { r: 0.045, k: 0.11 }),
        Bs = Array.from({ length: 9 }, () => K.arrow('B', { r: 0.02 })),
        bt = K.txt(['field B, away from you', '磁场 B，指向里'], 0, 0.52, 0.95, 0.14),
        fg = K.show(1.05, 2.2, 0.1, 0.8, 0.26);
      K.ruler(1.8, -0.9, 0.9, 0.1, -1.72, y, 0.1, { ax: 'y', w: 0.16 });
      K.grab(w, 'I', [0, -0.09, 0]);
      return (s, i, x) => {
        const wL = i.L * 5;
        for (const p of [a, b, yo]) p.scale.x = wL;
        const Yw = y + s.y * 0.62;
        w.position.y = Yw;
        sp.forEach((p, k) => p.set([(k ? 1 : -1) * 1.2, 2.55, 0], [(k ? 1 : -1) * 1.2, Yw + 0.06, 0]));
        for (const [p, sg] of [
          [l1, -1],
          [l2, 1],
        ])
          p.set((k) => {
            const u = k / 14;
            return [sg * (1.3 + 0.25 * Math.sin(u * 3)), Yw * (1 - u) + 0.15 * u, -0.05 - 0.5 * u];
          }, 15);
        for (let k = 0; k < 18; k++) {
          const u = (((k / 18 + x.live * i.I * 0.07) % 1) + 1) % 1;
          i.I ? q.at(k, (u - 0.5) * 2.5, 0, 0.05) : q.off(k);
        }
        F.val = Math.abs(s.F);
        F.set(0, Yw, 0.12, 0, Math.sign(s.F) * Math.min(1.1, Math.abs(s.F) * 1.6), 0);
        I.set(i.I < 0 ? 1.3 : -1.3, Yw + 0.2, 0.1, i.I * 0.11, 0, 0);
        Bs.forEach((p, k) => {
          const L = 0.35 + i.B * 0.6;
          p.set(((k % 3) - 1) * wL * 0.33, y + (Math.floor(k / 3) - 1) * 0.5, L / 2, 0, 0, -L);
        });
        fg.set(f(s.F, 2) + ' N');
      };
    },
  },
  84: {
    v: { c: [0, 1.15, 0], s: [4.4, 2.7, 2], az: -30, el: 18 },
    macro: [0, 1.2, 0.3, 1.4],
    b(K, i) {
      const y = 1.2,
        S = 2.5;
      K.base(4.4, 0.14, 1.8, 0, 0, 0, { m: 'cedar' });
      pole(K, 0.3, 1.7, 1.6, 1, -2, y, 0);
      pole(K, 0.3, 1.7, 1.6, 0, 2, y, 0);
      const g = K.grp(0, y, 0, { tag: 1 }),
        e = [
          K.box(0.05, 0.05, 1, 'copper', 0, 0.5, 0, { p: g }),
          K.box(0.05, 0.05, 1, 'copper', 0, -0.5, 0, { p: g }),
          K.box(0.05, 1, 0.05, 'copper', 0, 0, 0.5, { p: g }),
          K.box(0.05, 1, 0.05, 'copper', 0, 0, -0.5, { p: g }),
        ],
        fl = K.box(0.012, 1, 1, K.m('amber', { op: 0.28, glow: 0.5 }), 0, 0, 0, { p: g, r: 0, cast: false });
      K.cyl(0.03, 0.03, 0.5, 'steel', 0, 0.3, 0);
      K.cyl(0.3, 0.3, 0.05, 'brass', 0, 0.17, 0);
      const n = K.arrow('x', { r: 0.04, t: ['normal', '法线'], keep: 1 }),
        P = Array.from({ length: 49 }, () => K.path(3, 0.008, K.m('teal', { glow: 0.9 }))),
        hd = K.dots(98, 0.03, K.m('amber', { glow: 1.4 })),
        sh = K.show(0, 2.42, -0.4, 1.2, 0.34),
        ar = K.path(40, 0.014, 'amber', { mo: { glow: 1 } });
      K.grab(K.knob(0.07, 0.55, 0.2, 0.7), 'q', [0.01, 0, 0]);
      return (s, i, x) => {
        const a = Math.sqrt(i.A) * S,
          q = s.q * R;
        g.rotation.y = -q;
        e[0].scale.z = e[1].scale.z = a;
        e[0].position.y = a / 2;
        e[1].position.y = -a / 2;
        e[2].scale.y = e[3].scale.y = a;
        e[2].position.z = a / 2;
        e[3].position.z = -a / 2;
        fl.scale.set(1, a, a);
        n.set(0, y, 0, Math.cos(q) * 0.95, 0, Math.sin(q) * 0.95);
        const c = Math.abs(Math.cos(q));
        const m = Math.round(i.B * 7),
          sp = 1.45 / m;
        let h = 0;
        P.forEach((p, k) => {
          const u = k % 7,
            v = Math.floor(k / 7);
          if (u >= m || v >= m) {
            p.set([], 0);
            hd.off(k);
            hd.off(k + 49);
            return;
          }
          const Yy = (u - (m - 1) / 2) * sp,
            Z = (v - (m - 1) / 2) * sp;
          p.set([
            [-1.84, y + Yy, Z],
            [1.84, y + Yy, Z],
          ]);
          const inn = Math.abs(Yy) < a / 2 && Math.abs(Z) < (a / 2) * c && c > 0.02;
          if (inn) {
            hd.at(k, -Z * Math.tan(q) * (Math.cos(q) ? 1 : 0), y + Yy, Z, 1.3);
          } else hd.off(k);
          hd.at(k + 49, -1.8 + ((x.clock * 0.25 + (u * 3 + v) * 0.13) % 1) * 3.6, y + Yy, Z, 0.6);
        });
        sh.set(f(s.F, 3) + ' Wb');
        ar.set((k) => [Math.cos((q * k) / 30) * 0.5, y + a / 2 + 0.06, Math.sin((q * k) / 30) * 0.5], q > 0.02 ? 31 : 0);
      };
    },
  },
  85: {
    v: { c: [0, 1.15, 0], s: [4.6, 2.9, 1.5], az: -18, el: 15 },
    macro: [-0.7, 0.9, 0.3, 1.4],
    re: ['N'],
    b(K, i) {
      const y = 0.8,
        x0 = -0.8;
      K.base(4.6, 0.14, 1.3, 0, 0, 0, { m: 'cedar' });
      K.cyl(0.38, 0.38, 1.3, 'glass', x0, y, 0, { ax: 'x', open: true });
      for (const s of [-0.65, 0.65]) {
        K.tor(0.4, 0.04, 'brass', x0 + s, y, 0, { ax: 'x' });
        K.box(0.1, 0.3, 0.5, 'cedar', x0 + s, 0.26, 0);
      }
      const n = Math.max(3, Math.round(i.N / 8));
      K.coil(0.42, 1.1, n, Math.min(0.035, 0.5 / n), 'copper', x0, y, 0, { ax: 'x' });
      const m = K.grp(0, y, 0, { tag: 1 });
      K.box(0.75, 0.3, 0.3, 'red', -0.375, 0, 0, { p: m });
      K.box(0.75, 0.3, 0.3, 'blue', 0.375, 0, 0, { p: m });
      K.txt('N', -0.45, 0.3, 0, 0.18, { p: m });
      K.txt('S', 0.45, 0.3, 0, 0.18, { p: m });
      K.cyl(0.03, 0.03, 1, 'steel', 1.2, 0, 0, { p: m, ax: 'x' });
      K.ball(0.09, 'amber', 1.72, 0, 0, { p: m });
      const d = galv(K, -1.55, 1.95, -0.35, 0.42, 8, 'V');
      K.box(0.07, 1.7, 0.07, 'steel', -1.55, 0.95, -0.42);
      const pn = strip(K, 2.1, 0.95, 0.55, 1.95, -0.4),
        v = K.arrow('v', { r: 0.04 }),
        gl = K.glow(x0, y, 0, 1.6, '#ffc65a');
      K.grab(m, 'T', [0, 0.9, 0], { at: [0.5, 0, 0] });
      return (s, i, x) => {
        m.position.x = x0 + 0.05 + (1 - s.pos) * 1.75;
        d.set(Math.max(-8, Math.min(8, s.e)));
        if (!K.ghost) gl.material.opacity = Math.min(0.8, Math.abs(s.e) / 6);
        const mv = s.e !== 0;
        v.set(m.position.x, y + 0.5, 0.2, mv ? (i.d ? 1 : -1) * Math.min(0.9, (0.12 / i.T) * 0.6 + 0.12) : 0, 0, 0);
        pn.up([i.T, i.N, i.d, Math.round((x.t / i.T) * 80)].join(), (c, W, H, ln) => {
          const pk = 4.2,
            Tm = 1.2,
            u1 = Math.max(0, x.t - i.T * 0.25);
          const E = (t) => {
            if (t < 0 || t > i.T) return 0;
            const q = t / i.T;
            return (((i.d ? 1 : -1) * i.N * 0.002) / i.T) * 6 * q * (1 - q);
          };
          const Vm = Math.max(3.2, ((i.N * 0.003) / i.T) * 1.15),
            X = (t) => 0.04 + (t / Math.max(0.45, i.T * 1.15)) * 0.94,
            y = (e) => H / 2 - (e / Vm) * H * 0.44;
          c.fillStyle = 'rgba(240,152,44,.35)';
          c.beginPath();
          c.moveTo(X(0) * W, H / 2);
          for (let k = 0; k <= 80; k++) {
            const t = (Math.min(u1, i.T) * k) / 80;
            c.lineTo(X(t) * W, y(E(t)));
          }
          c.lineTo(X(Math.min(u1, i.T)) * W, H / 2);
          c.fill();
          ln('#ffb340', (u) => y(E(((u - 0.04) / 0.94) * Math.max(0.45, i.T * 1.15))), 0.04, Math.min(1, X(u1)), 5);
          c.fillStyle = '#fff';
          c.fillText('V', 10, 28);
          c.fillText('t', W - 24, H / 2 + 30);
          c.textAlign = 'right';
          c.fillText('±' + f(Vm, 1) + ' V', W - 10, 28);
          c.textAlign = 'left';
        });
      };
    },
  },
  86: {
    v: { c: [0, 1.15, 0], s: [4.4, 2.7, 2], az: -24, el: 24 },
    macro: [0, 1.1, 0.3, 1.4],
    b(K, i) {
      const y = 1.1,
        a = 0.95;
      K.base(4.2, 0.14, 1.9, 0, 0, 0, { m: 'cedar' });
      pole(K, 0.5, 1.2, 1.3, 1, -1.65, y, 0);
      pole(K, 0.5, 1.2, 1.3, 0, 1.65, y, 0);
      K.box(3.8, 0.14, 0.5, 'iron', 0, 0.3, 0);
      const g = K.grp(0, y, 0, { tag: 1 });
      for (let k = 0; k < 5; k++) {
        const e = a - k * 0.05;
        for (const s of [-1, 1]) {
          K.box(0.04, e, 0.04, 'copper', (k - 2) * 0.05, 0, (s * e) / 2, { p: g });
          K.box(0.04, 0.04, e, 'copper', (k - 2) * 0.05, (s * e) / 2, 0, { p: g });
        }
      }
      K.cyl(0.05, 0.05, 2, 'steel', 0, -0.05, 0, { p: g });
      K.box(0.08, 0.1, 1.1, 'oak', 0, 0, 0, { p: g });
      const pt = K.grp(0, 0.98, 0, { p: g });
      K.cone(0.05, 0.5, 'amber', 0.25, 0, 0, { p: pt, rz: -HALF });
      const pr = K.sheet(1.5, 1.5, 256, 256, 0, y + 0.93, 0, { rx: -HALF, tr: 1 });
      pr.draw((c, W) => {
        c.clearRect(0, 0, W, W);
        c.translate(W / 2, W / 2);
        c.strokeStyle = '#f0f4f0';
        c.fillStyle = '#f0f4f0';
        c.lineWidth = 3;
        c.beginPath();
        c.arc(0, 0, 100, 0, 7);
        c.stroke();
        c.font = '700 18px sans-serif';
        c.textAlign = 'center';
        for (let q = 0; q <= 180; q += 30) {
          c.fillText(q + '°', Math.cos(q * R) * 114, Math.sin(q * R) * 114 + 6);
        }
      });
      const F1 = K.arrow('F', { r: 0.045, t: 'F' }),
        F2 = K.arrow('F', { r: 0.045, t: 'F' }),
        Bs = Array.from({ length: 6 }, () => K.arrow('B', { r: 0.016 })),
        n = K.arrow('x', { r: 0.03, t: ['normal', '法线'], keep: 1 }),
        sh = K.show(0, 0.52, 1, 1.2, 0.32),
        q = K.dots(24, 0.04, K.m('amber', { glow: 1.4 }), { p: g });
      K.grab(g, 'q', [0.008, 0, 0], { at: [0, 0.3, 0.2] });
      return (s, i, x) => {
        const th = s.q * R;
        g.rotation.y = -th;
        const L = Math.min(1, 0.12 + s.F * 0.045),
          z = a / 2,
          ux = -Math.sin(th) * z,
          uz = Math.cos(th) * z;
        F1.set(ux, y, uz, 0, 0, L);
        F2.set(-ux, y, -uz, 0, 0, -L);
        n.set(0, y + 0.25, 0, Math.cos(th) * 0.75, 0, Math.sin(th) * 0.75);
        Bs.forEach((p, k) => p.set(-1.35, y + (Math.floor(k / 3) - 0.5) * 0.7, ((k % 3) - 1) * 0.45, 0.2 + i.B * 1.1, 0, 0));
        sh.set(f(s.T, 3) + ' N·m');
        for (let k = 0; k < 24; k++) {
          let u = ((k / 24 + x.live * i.I * 0.05) % 1) * 4;
          const e = a / 2,
            v = (u % 1) * a - e;
          q.at(k, 0.14, u < 1 ? v : u < 2 ? e : u < 3 ? -v : -e, u < 1 ? e : u < 2 ? -v : u < 3 ? -e : v);
        }
      };
    },
  },
  87: {
    v: { c: [0, 1.2, 0], s: [4.6, 3, 1.8], az: -18, el: 16 },
    macro: [-0.6, 0.9, 0.3, 1.4],
    b(K, i) {
      const y = 0.85,
        X = -0.7;
      K.base(4.6, 0.14, 1.7, 0, 0, 0, { m: 'cedar' });
      pole(K, 1.1, 0.3, 1, 1, X, y + 0.68, 0, { ty: 0.3 });
      pole(K, 1.1, 0.3, 1, 0, X, y - 0.55, 0, { ty: 0, tz: 0.62 });
      K.box(1.1, 1.5, 0.14, 'iron', X, y + 0.05, -0.58);
      const g = K.grp(X, y, 0, { tag: 1 });
      for (let k = 0; k < 4; k++) {
        const w = 0.95 - k * 0.05,
          h = 0.7 - k * 0.05;
        for (const s of [-1, 1]) {
          K.box(w, 0.035, 0.035, 'copper', 0, (s * h) / 2, (k - 1.5) * 0.045, { p: g });
          K.box(0.035, h, 0.035, 'copper', (s * w) / 2, 0, (k - 1.5) * 0.045, { p: g });
        }
      }
      K.cyl(0.04, 0.04, 3.2, 'steel', 0.55, 0, 0, { p: g, ax: 'x' });
      for (const x of [0.75, 0.95]) K.cyl(0.13, 0.13, 0.08, 'brass', x, 0, 0, { p: g, ax: 'x' });
      const wh = K.grp(2.1, 0, 0, { p: g });
      K.cyl(0.42, 0.42, 0.07, 'tealD', 0, 0, 0, { p: wh, ax: 'x' });
      K.cyl(0.035, 0.035, 0.3, 'oak', 0.18, 0.32, 0, { p: wh, ax: 'x' });
      K.ball(0.06, 'amber', 0.04, 0.32, 0, { p: wh, mo: { glow: 1.6 } });
      for (const x of [0.55, 1.9 + X + 0.7]) K.box(0.1, 0.8, 0.2, 'iron', x, 0.45, 0);
      for (const x of [0.75, 0.95]) K.box(0.05, 0.1, 0.2, 'coal', X + x, y - 0.16, 0);
      const bl = K.ball(0.16, K.mine('white', { glow: 0.01, color: '#ffe3a0' }), 0.85, 1.75, -0.35),
        gl = K.glow(0.85, 1.75, -0.35, 1.2, '#ffd77a');
      K.cyl(0.09, 0.1, 0.14, 'brass', 0.85, 1.56, -0.35);
      K.box(0.06, 1.45, 0.06, 'steel', 0.85, 0.8, -0.35);
      K.tube(
        [
          [X + 0.85, y - 0.2, 0],
          [0.4, 0.3, -0.3],
          [0.8, 0.8, -0.3],
          [0.85, 1.45, -0.35],
        ],
        0.015,
        'rubber',
      );
      const pn = strip(K, 2.1, 0.85, -0.95, 2.35, -0.5);
      const ch = K.show(1.65, 2.35, -0.4, 1.1, 0.32);
      K.box(0.06, 2.2, 0.06, 'steel', 1.65, 1.15, -0.47);
      K.grab(wh, 'w', [0, 0.03, 0], { at: [0, 0.3, 0] });
      return (s, i, x) => {
        g.rotation.x = s.th;
        const k = Math.min(1, Math.abs(s.e) / 6);
        if (!K.ghost) {
          bl.material.emissiveIntensity = k * 2.4;
          gl.material.opacity = k * 0.9;
        }
        ch.set(f(s.e, 2) + ' V');
        pn.up([i.w, i.N, i.B, Math.round(s.th * 24)].join(), (c, W, H, ln) => {
          const Vm = Math.max(1.2, s.pk * 1.12),
            y = (e) => H / 2 - (e / Vm) * H * 0.44,
            D = 2 * TAU;
          ln('#7fd8d2', (u) => y(Math.cos(u * D) * Vm * 0.5), 0, Math.min(1, s.th / D), 3);
          ln('#ffb340', (u) => y(s.pk * Math.sin(u * D)), 0, Math.min(1, s.th / D), 6);
          const u = Math.min(1, s.th / D);
          c.fillStyle = '#ffb340';
          c.beginPath();
          c.arc(u * W, y(s.pk * Math.sin(u * D)), 10, 0, 7);
          c.fill();
          c.font = '600 22px sans-serif';
          c.fillText('V  ±' + f(Vm, 1), 8, 26);
          c.fillStyle = '#7fd8d2';
          c.fillText('Φ', 8, H - 12);
        });
      };
    },
  },
  88: {
    v: { c: [0, 1.15, 0], s: [4.4, 2.8, 1.3], az: -14, el: 14 },
    macro: [0, 1, 0.3, 1.5],
    re: ['n'],
    b(K, i) {
      const y = 1.05;
      K.base(4.4, 0.14, 1.3, 0, 0, 0, { m: 'cedar' });
      for (let k = 0; k < 7; k++)
        K.ext(
          [
            [-1.05, -0.75],
            [1.05, -0.75],
            [1.05, 0.75],
            [-1.05, 0.75],
          ],
          0.055,
          k % 2 ? 'steel' : 'iron',
          0,
          y,
          (k - 3) * 0.06,
          {
            holes: [
              [
                [-0.65, -0.38],
                [-0.65, 0.38],
                [0.65, 0.38],
                [0.65, -0.38],
              ],
            ],
            bv: 0.004,
          },
        );
      K.coil(0.31, 0.7, 10, 0.032, 'copper', -0.85, y, 0, {});
      const n = Math.max(1, Math.round(i.n / 10));
      const sec = K.coil(0.31, Math.min(0.74, 0.07 * n), n, Math.min(0.032, 0.3 / n), 'amber', 0.85, y, 0, { tag: 1 });
      const d1 = galv(K, -1.7, 1.75, 0.1, 0.4, 15, 'V'),
        d2 = galv(K, 1.7, 1.75, 0.1, 0.4, 45, 'V');
      for (const x of [-1.7, 1.7]) K.box(0.08, 1.4, 0.08, 'steel', x, 0.75, 0.03);
      for (const s of [-1, 1])
        for (const q of [-0.3, 0.3])
          K.tube(
            [
              [s * 0.87, y + q, 0.3],
              [s * 1.3, y + q * 0.8, 0.35],
              [s * 1.6, 1.4 + q * 0.1, 0.15],
            ],
            0.016,
            s < 0 ? 'copper' : 'amber',
          );
      const fl = K.dots(36, 0.045, K.m('teal', { glow: 1.4 }), { box: [0.11, 0.045, 0.045] });
      const t1 = K.txt(['100 turns', '100 匝'], -0.85, 2.0, 0, 0.16),
        t2 = K.txt('', 0.85, 2.0, 0, 0.16);
      t2.set([i.n + ' turns', i.n + ' 匝']);
      const pn = strip(K, 1.7, 0.7, 0, 2.45, -0.5, { leg: 0 });
      K.box(0.06, 2.2, 0.06, 'steel', 0, 1.15, -0.56);
      K.grab(sec, 'n', [0, 0.004, 0]);
      return (s, i, x) => {
        d1.set(s.vp);
        d2.set(s.vs);
        const F = s.F * (x.t > 0 ? 1 : 0);
        for (let k = 0; k < 36; k++) {
          let u = (((k / 36 + Math.sin(s.w) * 0.04) % 1) + 1) % 1;
          const Lx = 1.7,
            Ly = 1.13,
            P = 2 * (Lx + Ly),
            d = u * P;
          let X,
            Yy,
            rz = 0;
          if (d < Lx) {
            X = -Lx / 2 + d;
            Yy = Ly / 2;
          } else if (d < Lx + Ly) {
            X = Lx / 2;
            Yy = Ly / 2 - (d - Lx);
            rz = HALF;
          } else if (d < 2 * Lx + Ly) {
            X = Lx / 2 - (d - Lx - Ly);
            Yy = -Ly / 2;
          } else {
            X = -Lx / 2;
            Yy = -Ly / 2 + (d - 2 * Lx - Ly);
            rz = HALF;
          }
          Math.abs(F) > 0.02 ? fl.at(k, X, y + Yy, 0.24, Math.abs(F), 0, rz) : fl.off(k);
        }
        pn.up([i.V, i.n, Math.round(s.w * 20)].join(), (c, W, H, ln) => {
          const Vm = Math.SQRT2 * i.V * Math.max(1, i.n / 100) * 1.1,
            y = (e) => H / 2 - (e / Vm) * H * 0.45,
            pk = Math.SQRT2 * i.V,
            D = 2 * TAU,
            e = Math.min(1, s.w / D);
          ln('#e08a4a', (u) => y(pk * Math.sin(u * D)), 0, e, 5);
          ln('#ffcf5a', (u) => y(((pk * i.n) / 100) * Math.sin(u * D)), 0, e, 6);
        });
      };
    },
  },
  89: {
    v: { c: [0, 1.1, 0], s: [4.4, 2.7, 1.6], az: -18, el: 16 },
    macro: [-0.4, 1, 0.3, 1.4],
    b(K, i) {
      const y = 1.0,
        X = -0.45;
      K.base(4.4, 0.14, 1.4, 0, 0, 0, { m: 'cedar' });
      K.cyl(0.36, 0.36, 2, 'iron', X, y, 0, { ax: 'x' });
      K.coil(0.42, 1.8, 20, 0.04, 'copper', X, y, 0, { ax: 'x' });
      for (const s of [-1, 1]) K.box(0.12, 0.7, 0.7, 'cedar', X + s * 1.02, 0.5, 0);
      const loops = Array.from({ length: 10 }, (_, k) => {
          const s = k % 2 ? 1 : -1,
            q = Math.floor(k / 2);
          return { k: q, p: K.path(50, 0.014, K.m('teal', { glow: 1.1 }), { tag: 1 }), s, a: 0.62 + q * 0.17 };
        }),
        hd = K.dots(40, 0.05, K.m('teal', { glow: 1.5 }), { box: [0.12, 0.05, 0.05] });
      const cl = K.ball(1, K.mine('amber', { op: 0.1, glow: 0.8 }), X, y, 0, { s: [1.6, 0.8, 0.8], cast: false });
      const tb = K.cyl(0.2, 0.2, 1.5, 'glass', 1.65, 1.02, 0, { open: true }),
        lq = K.cyl(0.17, 0.17, 1, K.m('amber', { glow: 0.9 }), 1.65, 0, 0, { tag: 1 });
      K.ruler(1.5, 0, 2, 0.1, 1.98, 1.02, 0, { ax: 'y', w: 0.2 });
      K.cyl(0.22, 0.24, 0.1, 'brass', 1.65, 0.2, 0);
      const t = K.txt('', 1.65, 1.98, 0, 0.18),
        d = K.dial(X, 2.05, -0.4, 0.36, 5, 'A', { div: 5 });
      K.box(0.07, 1.8, 0.07, 'steel', X, 0.95, -0.47);
      K.turn('I', 0, 5, -1.95, 0.22, 0.6);
      return (s, i, x) => {
        const e = Math.min(1, s.E / 2);
        d.set(s.I);
        lq.scale.y = Math.max(0.001, e * 1.5);
        lq.position.y = 0.27 + e * 0.75;
        t.set(f(s.E, 2) + ' J');
        const m = (s.I / 5) * 5;
        loops.forEach((g, j) => {
          const on = m > g.k * 0.9 + 0.05;
          g.p.set(
            (q) => {
              const a = (q / 40) * TAU;
              return [X + Math.cos(a) * (0.95 + g.k * 0.14), y + g.s * (g.a * 0.5 * (1 + Math.sin(a)) * 1.05 + 0.12), 0];
            },
            on ? 41 : 0,
          );
          for (let q = 0; q < 4; q++) {
            const a = (q / 4 + x.live * 0.1) * TAU;
            on
              ? hd.at(
                  j * 4 + q,
                  X - Math.cos(a) * (0.95 + g.k * 0.14),
                  y + g.s * (g.a * 0.5 * (1 + Math.sin(a)) * 1.05 + 0.12),
                  0,
                  0.9,
                  0,
                  -Math.atan2(Math.cos(a) * g.s * g.a * 0.5, Math.sin(a) * (0.95 + g.k * 0.14)),
                )
              : hd.off(j * 4 + q);
          }
        });
        if (!K.ghost) cl.material.opacity = 0.02 + Math.min(1, s.E / 1.5) * 0.3;
      };
    },
  },
  90: {
    v: { c: [0, 1.05, 0], s: [4.5, 2.7, 1.6], az: -14, el: 20 },
    macro: [-0.9, 0.8, 0.2, 1.3],
    b(K, i) {
      const y = 0.75;
      K.base(4.5, 0.14, 1.5, 0, 0, 0, { m: 'cedar' });
      const pl = [-1, 1].map((s) => K.box(0.07, 0.9, 0.9, s < 0 ? 'red' : 'blue', -1.6 + s * 0.17, y + 0.05, 0));
      for (const s of [-1, 1]) K.cyl(0.03, 0.03, 0.3, 'glass', -1.6 + s * 0.17, 0.25, 0);
      K.coil(0.3, 0.9, 12, 0.035, 'copper', -0.3, y + 0.05, 0, { ax: 'x' });
      for (const s of [-1, 1]) K.box(0.06, 0.5, 0.5, 'cedar', -0.3 + s * 0.5, 0.38, 0);
      const w = [
          [-1.4, y + 0.35, 0],
          [-1.4, 1.5, 0],
          [0.3, 1.5, 0],
          [0.3, y + 0.05, 0],
          [0.15, y + 0.05, 0],
        ],
        w2 = [
          [-1.8, y - 0.2, 0],
          [-1.8, 0.22, 0.5],
          [-0.95, 0.22, 0.5],
          [-0.9, y, 0.1],
          [-0.75, y + 0.05, 0],
        ];
      K.tube(w, 0.02, 'copper', { tight: 1 });
      K.tube(w2, 0.02, 'copper');
      const ef = Array.from({ length: 9 }, () => K.arrow('E', { r: 0.016 })),
        mf = [-0.13, 0, 0.13].map(() => K.arrow(BL, { r: 0.025 }));
      const P = [K.dots(26, 0.035, K.m('red', { glow: 1 })), K.dots(26, 0.035, K.m('blue', { glow: 1.2 }))];
      const bx = [0.95, 1.45, 1.95],
        cs = [K.m('amber', { glow: 0.7 }), K.m('blue', { glow: 0.7 }), K.m('white', { glow: 0.35 })],
        br = bx.map((x, k) => K.box(0.3, 1, 0.3, cs[k], x, 0, 0)),
        cap = br[2];
      bx.forEach((x, k) => {
        K.box(0.36, 0.06, 0.36, 'brass', x, 0.17, 0);
        K.txt(
          [
            ['electric', '电场'],
            ['magnetic', '磁场'],
            ['sum', '总和'],
          ][k],
          x,
          1.93,
          0,
          0.11,
        );
        K.box(0.36, 0.015, 0.36, K.m('white', { op: 0.6 }), x, 1.7, 0, { r: 0 });
      });
      K.box(0.02, 1.55, 0.3, 'cream', 2.2, 0.95, 0);
      const sm2 = K.box(0.302, 1, 0.302, cs[1], 1.95, 0, 0);
      const pn = strip(K, 2.2, 0.75, -0.75, 2.15, -0.55);
      K.grab(pl[1], 'C', [-0.0009, 0, 0]);
      return (s, i, x) => {
        const e = s.Ec / s.E0,
          b = s.El / s.E0,
          H = 1.5;
        [e, b, e].forEach((v, k) => {
          br[k].scale.y = Math.max(0.001, v * H);
          br[k].position.y = 0.2 + (v * H) / 2;
        });
        br[2].material = cs[0];
        sm2.scale.y = Math.max(0.001, b * H);
        sm2.position.y = 0.2 + e * H + (b * H) / 2;
        ef.forEach((p, k) => p.set(-1.6 - Math.sign(s.v) * 0.13, y + 0.05 + (Math.floor(k / 3) - 1) * 0.28, ((k % 3) - 1) * 0.28, s.v * 0.26, 0, 0));
        const I = s.i / Math.sqrt((i.C * 1e-6) / (i.L * 1e-3));
        mf.forEach((p, k) => p.set(-0.3 - I * 0.55, y + 0.05 + (k - 1) * 0.13, 0, I * 1.1, 0, 0));
        const n = Math.round(Math.abs(s.v) * 26);
        for (let k = 0; k < 26; k++) {
          const Yy = y + 0.05 + ((k % 5) - 2) * 0.17,
            z = (Math.floor(k / 5) - 2.5) * 0.15;
          k < n ? (P[0].at(k, -1.6 - Math.sign(s.v) * 0.24, Yy, z), P[1].at(k, -1.6 + Math.sign(s.v) * 0.24, Yy, z)) : (P[0].off(k), P[1].off(k));
        }
        const D = x.T || 1;
        pn.up([i.C, i.L, Math.round((x.t / D) * 200)].join(), (c, W, H, ln) => {
          const w = 1 / Math.sqrt(i.L * i.C * 1e-9),
            yy = (v) => H / 2 - v * H * 0.42,
            u1 = Math.min(1, x.t / D);
          ln('#ffb340', (u) => yy(Math.cos(w * u * D)), 0, u1, 6);
          ln('#5aa7ff', (u) => yy(-Math.sin(w * u * D)), 0, u1, 4);
          c.fillStyle = '#ffb340';
          c.fillText('V', 10, 28);
          c.fillStyle = '#5aa7ff';
          c.fillText('I', 40, 28);
        });
      };
    },
  },
};
