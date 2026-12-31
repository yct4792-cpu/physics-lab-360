/* 10 Thermal dome: apparatus with sectioned vessels */
const f = (x, d = 2) => x.toFixed(d),
  HALF = Math.PI / 2,
  TAU = Math.PI * 2,
  R = Math.PI / 180,
  OR = '#ff6a3d',
  BL = '#2f8fd8',
  GR = '#38a45c';
const mix = (a, b, k) => a.map((v, j) => v + (b[j] - v) * k),
  heat = (k) => {
    k = Math.max(0, Math.min(1, k));
    return k < 0.5 ? mix([0.16, 0.45, 0.82], [0.95, 0.72, 0.3], k * 2) : mix([0.95, 0.72, 0.3], [0.86, 0.16, 0.1], k * 2 - 1);
  };
const wet = (k) => mix([0.12, 0.5, 0.88], [0.92, 0.22, 0.12], Math.max(0, Math.min(1, k)));
const hs = (k, q) => {
  const v = Math.sin(k * 127.1 + q * 311.7) * 43758.5453;
  return v - Math.floor(v);
};
/* glass thermometer whose column height is the reading */
const thermo = (K, x, y, z, h, a, b, o = {}) => {
  const g = K.grp(x, y, z, o);
  K.box(0.24, h + 0.3, 0.03, 'cream', 0.06, h / 2 + 0.05, -0.05, { p: g });
  K.cyl(0.04, 0.04, h + 0.1, 'glass', 0, h / 2, 0, { p: g, cast: false });
  K.ball(0.075, 'red', 0, -0.07, 0, { p: g, mo: { glow: 0.3 } });
  const c = K.cyl(0.024, 0.024, 1, K.m('red', { glow: 0.5 }), 0, 0, 0, { p: g, seg: 10 });
  K.ruler(h, a, b, o.st || 5, 0.11, h / 2, -0.03, { p: g, ax: 'y', w: 0.14, maj: o.maj || 4 });
  if (o.leg) K.box(0.05, o.leg, 0.05, 'brass', 0.06, -o.leg / 2 - 0.08, -0.08, { p: g });
  g.set = (T) => {
    const k = Math.max(0.001, Math.min(1.03, (T - a) / (b - a))) * h;
    c.scale.y = k + 0.06;
    c.position.y = k / 2 - 0.03;
    return g;
  };
  return g;
};
const plot = (K, w, h, x, y, z, o = {}) => {
  K.box(w + 0.1, h + 0.1, 0.06, 'dark', x, y, z - 0.04);
  if (o.leg !== 0) K.box(0.07, y, 0.07, 'brass', x, y / 2, z - 0.1);
  const s = K.sheet(w, h, 480, Math.round((480 * h) / w), x, y, z);
  let last;
  s.up = (key, g) => {
    if (key === last) return;
    last = key;
    s.draw((c, W, H) => {
      c.fillStyle = '#10181c';
      c.fillRect(0, 0, W, H);
      c.strokeStyle = '#cfe6e2';
      c.fillStyle = '#cfe6e2';
      c.lineWidth = 3;
      c.font = '600 22px sans-serif';
      const X0 = 62,
        Y0 = H - 40,
        X1 = W - 14,
        Y1 = 14;
      c.beginPath();
      c.moveTo(X0, Y1);
      c.lineTo(X0, Y0);
      c.lineTo(X1, Y0);
      c.stroke();
      g(
        c,
        (u) => X0 + u * (X1 - X0),
        (v) => Y0 - v * (Y0 - Y1),
        (col, fn, a = 0, b = 1, lw = 5) => {
          c.strokeStyle = col;
          c.lineWidth = lw;
          c.beginPath();
          for (let k = 0; k <= 100; k++) {
            const u = a + ((b - a) * k) / 100,
              v = fn(u);
            v <= 1.02 && c.lineTo(X0 + u * (X1 - X0), Y0 - v * (Y0 - Y1));
          }
          c.stroke();
        },
        W,
        H,
      );
    });
  };
  return s;
};
const flames = (K, n, x, y, z, w, d) => {
  const q = K.dots(n, 0.05, K.m('amber', { glow: 2, op: 0.9, color: '#ff9a2e' }));
  return (k, t) => {
    for (let j = 0; j < n; j++) {
      const u = (j * 0.618 + t * 1.7) % 1,
        m = Math.max(0, k);
      m > 0.01 ? q.at(j, x + (hs(j, 1) - 0.5) * w, y + u * 0.32 * (0.4 + m), z + (hs(j, 2) - 0.5) * d, (1 - u) * (0.5 + m)) : q.off(j);
    }
  };
};
const gas = (K, n, r = 0.035) => {
  const q = K.dots(n, r, K.m('teal', { glow: 0.7 }));
  /* deterministic bouncing: triangle waves give straight flight between walls */ const tri = (u) => {
    u = ((u % 2) + 2) % 2;
    return u < 1 ? u : 2 - u;
  };
  return (t, x, y, z, R, h, sp) => {
    for (let j = 0; j < n; j++) {
      const a = hs(j, 3) * TAU,
        b = tri(hs(j, 4) * 2 + t * sp * (0.3 + hs(j, 5) * 0.5)),
        rr = tri(hs(j, 6) * 2 + t * sp * (0.35 + hs(j, 7) * 0.4)) * 2 - 1;
      q.at(j, x + Math.cos(a) * rr * R, y + b * h, z + Math.sin(a) * rr * R);
    }
  };
};
export default {
  91: {
    v: { c: [0, 1.2, 0], s: [3.8, 2.9, 1.5], az: -14, el: 12 },
    macro: [0, 1, 0.3, 1.3],
    b(K, i) {
      K.base(3.6, 0.14, 1.4, 0, 0, 0, { m: 'white' });
      K.box(1.7, 0.22, 1.2, 'dark', 0, 0.27, 0, { r: 0.06 });
      const hp = K.mine('iron', { glow: 0.001 });
      K.cyl(0.56, 0.56, 0.05, hp, 0, 0.4, 0);
      K.cyl(0.09, 0.09, 0.07, 'red', 0.62, 0.27, 0.6, { ax: 'z' });
      const wm = K.mine('water', { op: 0.55 }),
        w = K.cyl(0.6, 0.6, 1, wm, 0, 0, 0, { cast: false }),
        tp = K.cyl(0.6, 0.6, 0.012, K.m('water', { op: 0.7, color: '#a6ecf2' }), 0, 0, 0, { cast: false });
      K.cyl(0.64, 0.64, 1.9, 'glass', 0, 1.38, 0, { open: true, cast: false });
      K.tor(0.64, 0.025, 'glass', 0, 2.33, 0, { ax: 'y' });
      K.cyl(0.64, 0.64, 0.04, 'glass', 0, 0.45, 0);
      K.ruler(1.72, 0, 4, 0.2, -0.78, 0.47 + 0.86, 0, { ax: 'y', w: 0.2 });
      K.txt('kg', -0.78, 2.36, 0, 0.14);
      const th = thermo(K, 0.1, 1.05, 0.1, 1.7, 15, 45, { st: 1, maj: 5, tag: 1 }),
        ar = [-0.35, 0, 0.35].map(() => K.arrow('Q', { r: 0.04, ill: 1 })),
        n = 60,
        d = K.dots(n, 0.025, K.m('white', { op: 0.8 })),
        sh = K.show(1.35, 0.75, 0.4, 0.85, 0.28),
        jo = K.show(1.35, 0.38, 0.5, 0.85, 0.28, { color: '#7fe0c8' });
      K.box(0.06, 0.6, 0.06, 'brass', 1.35, 0.4, 0.28);
      K.turn('Q', 1000, 20000, 0.85, 0.28, 0.62);
      return (s, i, x) => {
        const h = i.m * 0.43,
          on = x.on && x.t > 0;
        w.scale.y = h;
        w.position.y = 0.47 + h / 2;
        tp.position.y = 0.47 + h;
        const rise = s.T - 20;
        if (!K.ghost) {
          wm.color.setRGB(...mix([0.18, 0.6, 0.75], [0.95, 0.5, 0.25], Math.min(1, rise / 22)));
          hp.emissive.set('#ff4a12');
          hp.emissiveIntensity = x.t > 0 && !x.done ? 1.2 : 0;
        }
        th.position.y = Math.max(0.56, 0.47 + h * 0.5);
        th.set(s.T);
        ar.forEach((a, k) => a.set((k - 1) * 0.35, 0.1, 0.75, 0, x.t > 0 && !x.done ? 0.25 + (i.Q / 20000) * 0.4 : 0, 0));
        for (let k = 0; k < n; k++) {
          const u = (hs(k, 1) + x.t * 0.25) % 1,
            a = hs(k, 2) * TAU,
            up = k % 2,
            rr = up ? 0.15 : 0.48;
          d.at(k, Math.cos(a) * rr, 0.5 + (up ? u : 1 - u) * Math.max(0.02, h - 0.06), Math.sin(a) * rr, 0.8);
        }
        sh.set(f(s.T, 2) + ' °C');
        jo.set(f(s.q, 0) + ' J');
      };
    },
  },
  92: {
    v: { c: [0, 1.15, 0], s: [3.8, 2.8, 1.5], az: -14, el: 14 },
    macro: [0, 1, 0.3, 1.3],
    b(K, i) {
      K.base(3.6, 0.14, 1.4, 0, 0, 0, { m: 'white' });
      K.box(2, 0.22, 1.3, 'dark', 0, 0.27, 0, { r: 0.06 });
      const hp = K.mine('iron', { glow: 0.001 });
      K.box(1.7, 0.05, 1, hp, 0, 0.4, 0);
      for (const z of [-0.52, 0.52]) K.box(1.8, 1.4, 0.03, 'glass', 0, 1.14, z, { r: 0, cast: false });
      for (const s of [-0.9, 0.9]) K.box(0.03, 1.4, 1.04, 'glass', s, 1.14, 0, { r: 0, cast: false });
      K.box(1.84, 0.04, 1.08, 'glass', 0, 0.44, 0);
      const w = K.box(1.74, 1, 1, 'water', 0, 0, 0, { r: 0, cast: false });
      const N = 12,
        ic = Array.from({ length: N }, (_, k) =>
          K.box(0.4, 0.4, 0.4, K.m('ice', { op: 0.62, color: '#9fdcf5' }), 0, 0, 0, {
            r: 0.05,
            rx: hs(k, 1) * 0.3,
            ry: hs(k, 2) * 1.2,
            rz: hs(k, 3) * 0.3,
          }),
        );
      K.ruler(1.32, 0, 2, 0.1, -1.02, 0.46 + 0.66, 0.53, { ax: 'y', w: 0.2 });
      K.txt(['water, kg', '水 kg'], -1.05, 1.95, 0.53, 0.14);
      const th = thermo(K, 1.15, 0.75, 0.3, 1.4, -10, 20, { st: 1, maj: 5 }),
        t = K.txt(['stays at 0 °C', '保持 0 °C'], 1.25, 2.48, 0.3, 0.17),
        ar = [-0.5, 0, 0.5].map(() => K.arrow('Q', { r: 0.04, ill: 1 })),
        dr = K.dots(16, 0.02, K.m('water', { op: 0.9 }));
      K.turn('E', 0, 300, 0.85, 0.28, 0.62);
      return (s, i, x) => {
        const h = s.m * 0.66 + 0.001,
          run = x.t > 0 && !x.done && i.E > 0;
        w.scale.y = h;
        w.position.y = 0.46 + h / 2;
        const k = Math.cbrt(Math.max(0, s.ice) / 2) * 1.02;
        const fl = h * 0.85;
        ic.forEach((q, j) => {
          q.scale.setScalar(Math.max(0.001, k));
          q.visible = s.ice > 0.002;
          const c = j % 4,
            r = Math.floor(j / 4);
          q.position.set(
            (c - 1.5) * 0.42 * Math.max(0.75, k) + (hs(j, 5) - 0.5) * 0.06,
            Math.max(0.46 + 0.2 * k, 0.46 + h - 0.32 * k) + r * 0.36 * k + hs(j, 6) * 0.03,
            ((j % 3) - 1) * 0.27 * Math.max(0.7, k),
          );
        });
        th.set(0);
        if (!K.ghost) {
          hp.emissive.set('#ff4a12');
          hp.emissiveIntensity = run ? 1.2 : 0;
        }
        ar.forEach((a, j) => a.set((j - 1) * 0.5, 0.1, 0.8, 0, run ? 0.2 + (i.E / 300) * 0.4 : 0, 0));
        for (let j = 0; j < 16; j++) {
          const u = (hs(j, 1) + x.t * 0.9) % 1;
          run ? dr.at(j, (hs(j, 2) - 0.5) * 1.4, 1.1 - u * 0.6, (hs(j, 3) - 0.5) * 0.8, 1) : dr.off(j);
        }
      };
    },
  },
  93: {
    v: { c: [0, 1.1, 0], s: [4.4, 2.7, 1.5], az: -12, el: 16 },
    macro: [0, 1, 0.3, 1.4],
    b(K, i) {
      K.base(4.2, 0.2, 1.5, 0, 0, 0, { m: 'white' });
      const Y = 0.22;
      const hm = K.mine('water', { op: 0.62 }),
        cm = K.mine('water', { op: 0.62 }),
        a = K.box(1, 1, 1.1, hm, 0, 0, 0, { r: 0, cast: false }),
        b = K.box(1, 1, 1.1, cm, 0, 0, 0, { r: 0, cast: false });
      const gl = [
          K.box(1, 1.4, 0.03, 'glass', 0, Y + 0.7, 0.57, { r: 0, cast: false }),
          K.box(1, 1.4, 0.03, 'glass', 0, Y + 0.7, -0.57, { r: 0, cast: false }),
        ],
        e1 = K.box(0.04, 1.4, 1.16, 'glass', 0, Y + 0.7, 0, { r: 0, cast: false }),
        e2 = K.box(0.04, 1.4, 1.16, 'glass', 0, Y + 0.7, 0, { r: 0, cast: false }),
        gt = K.box(0.06, 1.35, 1.1, 'brass', 0, Y + 0.68, 0);
      const t1 = thermo(K, 0, 0.5, 0.2, 1.6, 0, 100, { st: 5 }),
        t2 = thermo(K, 0, 0.5, 0.2, 1.6, 0, 100, { st: 5 }),
        q = K.arrow('Q', { r: 0.06, t: ['heat', '热量'] }),
        l1 = K.txt('', 0, 2.42, 0.2, 0.19),
        l2 = K.txt('', 0, 2.42, 0.2, 0.19),
        hd = K.dots(50, 0.028, K.m('amber', { glow: 1, op: 0.8 })),
        cd = K.dots(50, 0.028, K.m('blue', { glow: 0.8, op: 0.8 }));
      K.grab(t1, 'h', [0, 0.016, 0]);
      return (s, i, x) => {
        const H = 0.95,
          S = 0.6,
          wa = Math.max(0.1, i.m * S),
          wb = S,
          tot = wa + wb,
          x0 = -tot / 2,
          xg = x0 + wa;
        a.scale.set(wa, H, 1);
        a.position.set(x0 + wa / 2, Y + H / 2, 0);
        b.scale.set(wb, H, 1);
        b.position.set(xg + wb / 2, Y + H / 2, 0);
        for (const g of gl) g.scale.x = tot;
        e1.position.x = x0;
        e2.position.x = x0 + tot;
        gt.position.set(xg, Y + 0.68 + (s.open ? Math.min(1, (x.t - 1) * 2) * 0.95 : 0), 0);
        if (!K.ghost) {
          hm.color.setRGB(...wet((s.h - 5) / 85));
          cm.color.setRGB(...wet((s.c - 5) / 85));
        }
        t1.position.x = xg - Math.min(wa * 0.5, 0.6) - 0.05;
        t2.position.x = xg + wb * 0.5 + 0.1;
        t1.set(s.h);
        t2.set(s.c);
        l1.position.x = t1.position.x - 0.12;
        l2.position.x = t2.position.x + 0.22;
        l1.set(f(s.h, 1) + ' °C');
        l2.set(f(s.c, 1) + ' °C');
        const fl = s.open ? (s.h - s.c) / 60 : 0;
        q.set(xg - 0.3, Y + 0.55, 0.62, fl * 0.9, 0, 0);
        for (let k = 0; k < 50; k++) {
          const m = s.k * 0.5,
            u = hs(k, 1),
            y = Y + 0.06 + ((hs(k, 2) + x.t * 0.1) % 1) * (H - 0.1),
            z = (hs(k, 3) - 0.5) * 0.95;
          const xa = hs(k, 4) < m ? xg + u * wb : x0 + u * wa,
            xb = hs(k, 5) < m ? x0 + u * wa : xg + u * wb;
          k < 14 * Math.min(3.5, Math.max(0.6, i.m)) ? hd.at(k, xa, y, z) : hd.off(k);
          k < 16 ? cd.at(k, xb, y, z) : cd.off(k);
        }
      };
    },
  },
  94: {
    v: { c: [0, 1, 0], s: [4.6, 2.5, 1.4], az: -16, el: 16 },
    macro: [1.1, 0.9, 0.3, 1.2],
    b(K, i) {
      const y = 0.85,
        X0 = -1.95;
      K.base(4.6, 0.14, 1.4, 0, 0, 0, { m: 'white' });
      K.box(0.3, 1.1, 0.9, 'rock', X0 - 0.1, 0.65, 0);
      for (const x of [-1.1, 0.1]) K.cyl(0.1, 0.1, 0.8, 'steel', x, 0.56, 0, { ax: 'z' }), K.box(0.2, 0.4, 0.6, 'iron', x, 0.3, 0);
      const bm = K.mine('steel', { glow: 0.001 }),
        b = K.box(1, 0.24, 0.6, bm, 0, y, 0, { tag: 1 }),
        g0 = K.box(1, 0.012, 0.62, 'white', 0, y + 0.125, 0, { r: 0 });
      const dk = K.grp(0, y, 0);
      K.box(0.9, 0.3, 0.9, 'rock', 0.45, -0.1, 0, { p: dk });
      K.box(0.9, 0.06, 0.6, 'dark', 0.45, 0.1, 0, { p: dk });
      const d = K.dial(1.55, 1.75, -0.2, 0.42, 30, 'mm', { div: 6 });
      K.box(0.07, 0.8, 0.07, 'brass', 1.55, 1.2, -0.27);
      const fx = flames(K, 46, -0.75, 0.22, 0, 2.1, 0.5),
        th = thermo(K, -1.3, 1.25, -0.15, 1.1, 0, 60, { st: 2, maj: 5 }),
        t = K.txt(['growth drawn ×40', '伸长放大 40 倍'], 0.3, 1.5, 0, 0.15),
        rf = K.path(6, 0.01, 'red', { mo: { glow: 1 } }),
        ar = K.arrow('x', { r: 0.04, t: ['growth', '伸长'] });
      const tc = ['steel', 'alu', 'copper'];
      K.turn('d', 0, 60, -0.2, 0.24, 0.62);
      return (s, i, x) => {
        const L = 1.7 + (i.L / 20) * 1.1,
          e = s.g * 0.04 * 0.72,
          x1 = X0 + L;
        b.scale.x = L + e;
        b.position.x = X0 + (L + e) / 2;
        g0.scale.x = L;
        g0.position.x = X0 + L / 2;
        dk.position.x = x1 + 0.85;
        d.set(s.g);
        if (!K.ghost) {
          bm.color.set(['#a9b0b6', '#dfe4e7', '#d07a45'][i.a]);
          bm.emissive.set('#ff3a10');
          bm.emissiveIntensity = (s.T / 60) * 0.35;
        }
        th.set(s.T);
        fx(x.t > 0 && !x.done ? i.d / 60 + 0.1 : 0, x.t);
        rf.set([
          [x1, y - 0.3, 0.32],
          [x1, y + 0.42, 0.32],
        ]);
        ar.set(x1, y + 0.3, 0.32, e, 0, 0);
        t.position.x = x1 + 0.1;
      };
    },
  },
  95: {
    v: { c: [0, 1.15, 0], s: [4.4, 2.7, 1.6], az: -24, el: 18 },
    macro: [0, 1.2, 0.3, 1.4],
    b(K, i) {
      const y = 1.15;
      K.base(4.4, 0.14, 1.6, 0, 0, 0, { m: 'white' });
      const wr = K.box(1, 1.9, 1.4, K.m('red', { op: 0.12 }), 0, y, 0, { r: 0, cast: false }),
        cl = K.box(1, 1.9, 1.4, K.m('blue', { op: 0.14 }), 0, y, 0, { r: 0, cast: false });
      const a = K.box(0.1, 1.9, 1.4, 'oak', 0, y, 0),
        b = K.box(0.12, 1.9, 1.4, 'rock', 0, y, 0),
        ins = K.box(1, 1.88, 1.36, K.m('foam', { op: 0.95 }), 0, y, -0.02, { r: 0, tag: 1 }),
        fc = K.sheet(1, 1.88, 256, 256, 0, y, 0.67);
      let last = '';
      const ht = K.grp(0, 0.2, 0);
      for (let k = 0; k < 5; k++) K.box(0.08, 0.6, 0.12, 'cream', 0, 0.35, (k - 2) * 0.17, { p: ht });
      const t1 = thermo(K, 0, 0.55, 0.5, 1.3, -20, 45, { st: 5, maj: 2 }),
        t2 = thermo(K, 0, 0.55, 0.5, 1.3, -20, 45, { st: 5, maj: 2 }),
        ar = Array.from({ length: 6 }, () => K.arrow('Q', { r: 0.045 })),
        sh = K.show(0, 2.35, 0, 1.1, 0.32),
        sn = K.dots(24, 0.02, 'white'),
        dt = K.dots(40, 0.035, K.m('amber', { glow: 1.6 })),
        dm = K.txt('', 0, 0.3, 0.85, 0.17);
      K.grab(K.knob(0.07, 0, 0.18, 0.78), 'd', [0.1, 0, 0]);
      return (s, i, x) => {
        const w = i.d * 0.1;
        ins.scale.x = fc.scale.x = w;
        a.position.x = -w / 2 - 0.05;
        b.position.x = w / 2 + 0.06;
        const q = 2.1 - w / 2 - 0.1;
        wr.scale.x = cl.scale.x = q;
        wr.position.x = -w / 2 - 0.1 - q / 2;
        cl.position.x = w / 2 + 0.12 + q / 2;
        ht.position.x = -1.85;
        t1.position.x = -w / 2 - 0.55;
        t2.position.x = w / 2 + 0.42;
        t1.set(i.T);
        t2.set(0);
        const L = Math.min(1.2, 0.06 + s.P * 0.025);
        ar.forEach((p, k) => p.set(w / 2 + 0.14, y - 0.6 + Math.floor(k / 2) * 0.6, ((k % 2) - 0.5) * 0.6, L, 0, 0));
        sh.set(f(s.P, 1) + ' W');
        dm.set(f(i.d, 1) + ' cm');
        for (let k = 0; k < 24; k++) {
          const u = (hs(k, 1) + x.clock * 0.12) % 1;
          sn.at(k, w / 2 + 0.3 + hs(k, 2) * (q - 0.3), y + 0.9 - u * 1.8, (hs(k, 3) - 0.5) * 1.2, 0.8);
        }
        for (let k = 0; k < 40; k++) {
          const u = (hs(k, 4) + x.live * Math.min(0.5, s.P * 0.012)) % 1;
          dt.at(k, -w / 2 - 0.1 + u * (w + 0.2), y + (hs(k, 5) - 0.5) * 1.6, 0.7, 0.7);
        }
        const key = i.d + '|' + i.T;
        if (key !== last) {
          last = key;
          fc.draw((c, W, H) => {
            const g = c.createLinearGradient(0, 0, W, 0);
            for (let k = 0; k <= 4; k++) {
              const h = heat((i.T * (1 - k / 4) + 5) / 45).map((v) => Math.round(v * 255));
              g.addColorStop(k / 4, `rgb(${h})`);
            }
            c.fillStyle = g;
            c.fillRect(0, 0, W, H);
            c.strokeStyle = 'rgba(255,255,255,.5)';
            c.lineWidth = 2;
            for (let k = 1; k < 10; k++) {
              c.beginPath();
              for (let j = 0; j <= 16; j++) c.lineTo((k * W) / 10 + Math.sin(j * 1.3 + k) * 5, (j * H) / 16);
              c.stroke();
            }
            c.strokeStyle = '#111';
            c.lineWidth = 7;
            c.beginPath();
            c.moveTo(0, H * (1 - (0.12 + (i.T / 40) * 0.75)));
            c.lineTo(W, H * 0.88);
            c.stroke();
          });
        }
      };
    },
  },
  96: {
    v: { c: [0, 1.35, 0], s: [4.4, 3.2, 1.3], az: -12, el: 10 },
    macro: [-0.8, 1.1, 0.3, 1.4],
    b(K, i) {
      const X = -0.95,
        S = 0.42,
        Y = 0.3;
      K.base(4.2, 0.14, 1.4, 0, 0, 0, { m: 'white' });
      K.cyl(0.68, 0.68, 0.16, 'brass', X, 0.22, 0);
      K.cyl(0.58, 0.58, 2.4, 'glass', X, Y + 1.2, 0, { open: true, cast: false });
      K.tor(0.58, 0.035, 'brass', X, Y + 2.4, 0, { ax: 'y' });
      const p = K.grp(X, 0, 0, { tag: 1 });
      K.cyl(0.56, 0.56, 0.12, 'steel', 0, 0.06, 0, { p });
      K.cyl(0.06, 0.06, 0.8, 'steel', 0, 0.5, 0, { p });
      K.cyl(0.22, 0.22, 0.07, 'red', 0, 0.92, 0, { p });
      K.grab(p, 'V', [0, S, 0], { at: [0, 0.9, 0] });
      K.ruler(5 * S, 0, 5, 0.25, X - 0.78, Y + 2.5 * S, 0.1, { ax: 'y', w: 0.2, maj: 4 });
      const g = gas(K, 70),
        d = K.dial(X + 0.95, 0.75, 0.15, 0.36, 500, 'kPa', { div: 5 });
      K.cyl(0.03, 0.03, 0.5, 'brass', X + 0.75, 0.32, 0.05, { ax: 'x' });
      const F = K.arrow('P', { r: 0.05 }),
        pl = plot(K, 1.9, 1.5, 1.05, 1.95, -0.3);
      const bath = K.cyl(0.82, 0.82, 0.3, K.m('water', { op: 0.3 }), X, 0.3, 0, { cast: false });
      return (s, i, x) => {
        const h = s.v * S;
        p.position.y = Y + h;
        g(x.live + 0.001, X, Y + 0.05, 0, 0.5, Math.max(0.03, h - 0.08), (0.55 * Math.sqrt(i.T / 300) * 2.4) / Math.max(0.5, h));
        d.set(Math.min(500, s.p));
        F.set(X + 0.3, Y + h + 0.9, 0.3, 0, -Math.min(0.7, (s.p / 500) * 0.8), 0);
        pl.up([i.T, i.V, f(s.v, 2)].join(), (c, x, y, ln) => {
          const P = (v) => (200 * i.T) / 300 / v / 500;
          ln('#48646c', (u) => P(Math.max(0.4, u * 5)), 0.08, 1, 3);
          const a = Math.min(2, s.v) / 5,
            b = Math.max(2, s.v) / 5;
          ln('#f0982c', (u) => P(u * 5), a, b, 7);
          c.fillStyle = 'rgba(92,196,192,.3)';
          c.fillRect(x(0), y(P(s.v)), x(s.v / 5) - x(0), y(0) - y(P(s.v)));
          c.fillStyle = '#ffb340';
          c.beginPath();
          c.arc(x(s.v / 5), y(P(s.v)), 10, 0, 7);
          c.fill();
          c.fillStyle = '#fff';
          c.fillText('kPa', 4, 30);
          c.fillText('5 L', x(1) - 32, y(0) + 28);
          c.fillText('500', 12, 58);
        });
      };
    },
  },
  97: {
    v: { c: [0, 1.4, 0], s: [4.4, 3.3, 1.3], az: -12, el: 10 },
    macro: [-0.8, 1.1, 0.3, 1.4],
    b(K, i) {
      const X = -0.95,
        S = 0.36,
        Y = 0.55;
      K.base(4.2, 0.14, 1.4, 0, 0, 0, { m: 'white' });
      for (const a of [0, 2.1, 4.2]) K.cyl(0.04, 0.04, 0.4, 'iron', X + Math.cos(a) * 0.5, 0.32, Math.sin(a) * 0.5);
      K.cyl(0.66, 0.66, 0.08, 'iron', X, 0.5, 0);
      K.cyl(0.58, 0.58, 2.3, 'glass', X, Y + 1.15, 0, { open: true, cast: false });
      const p = K.grp(X, 0, 0, { tag: 1 });
      K.cyl(0.56, 0.56, 0.1, 'steel', 0, 0.05, 0, { p });
      const wt = Array.from({ length: 6 }, (_, k) => K.cyl(0.34, 0.36, 0.1, 'brass', 0, 0.16 + k * 0.11, 0, { p }));
      K.ruler(6 * S, 0, 6, 0.25, X - 0.78, Y + 3 * S, 0.1, { ax: 'y', w: 0.2, maj: 4 });
      const g = gas(K, 70),
        fx = flames(K, 40, X, 0.16, 0, 0.8, 0.8),
        th = thermo(K, X + 0.85, 0.55, 0.25, 1.9, 200, 600, { st: 20, maj: 5 }),
        pl = plot(K, 1.75, 1.35, 1.2, 2.05, -0.3),
        wk = K.arrow('v', { r: 0.05, ill: 1 });
      const ic = K.dots(16, 0.06, 'ice', { box: [0.12, 0.12, 0.12] });
      K.turn('T', 200, 600, -0.95, 0.28, 0.65);
      return (s, i, x) => {
        const h = s.v * S;
        p.position.y = Y + h;
        wt.forEach((w, k) => (w.visible = k < Math.round((i.p - 90) / 20) + 1));
        g(x.live + 0.001, X, Y + 0.05, 0, 0.5, h - 0.06, (0.5 * Math.sqrt(s.T / 300) * 2.4) / Math.max(0.6, h));
        th.set(s.T);
        const run = x.t > 0 && !x.done;
        fx(run && i.T > 300 ? (i.T - 300) / 300 + 0.1 : 0, x.t);
        for (let k = 0; k < 16; k++)
          i.T < 300 && x.t > 0 ? ic.at(k, X + (hs(k, 1) - 0.5) * 0.9, 0.22 + hs(k, 2) * 0.1, (hs(k, 3) - 0.5) * 0.9, 1, k) : ic.off(k);
        wk.set(X + 0.42, Y + h + 0.1, 0.35, 0, run ? Math.sign(i.T - 300) * 0.4 : 0, 0);
        pl.up([i.p, i.T, f(s.T, 0)].join(), (c, x, y, ln) => {
          const V = (T) => T / i.p / 6.4;
          ln('#48646c', (u) => V(u * 600), 0, 0.33, 3);
          ln('#9bb5b0', (u) => V(u * 600), 0.333, 1, 3);
          const a = Math.min(300, s.T) / 600,
            b = Math.max(300, s.T) / 600;
          ln('#f0982c', (u) => V(u * 600), a, b, 7);
          c.fillStyle = '#ffb340';
          c.beginPath();
          c.arc(x(s.T / 600), y(V(s.T)), 10, 0, 7);
          c.fill();
          c.fillStyle = '#fff';
          c.fillText('L', 30, 30);
          c.fillText('600 K', x(1) - 60, y(0) + 28);
          c.fillText('0', x(0) - 6, y(0) + 28);
        });
      };
    },
  },
  98: {
    v: { c: [0, 1.15, 0], s: [4.4, 2.7, 1.4], az: -14, el: 18 },
    macro: [-0.8, 0.9, 0.3, 1.2],
    b(K, i) {
      const X = -1;
      K.base(4.2, 0.14, 1.5, 0, 0, 0, { m: 'oak' });
      K.cyl(0.75, 0.8, 0.04, 'cream', X, 0.16, 0);
      K.lathe(
        [
          [0, 0.18],
          [0.42, 0.18],
          [0.48, 0.25],
          [0.5, 1.1],
          [0.46, 1.12],
          [0.44, 1.08],
          [0.42, 0.3],
          [0, 0.26],
        ],
        'teal',
        X,
        0,
        0,
        { tag: 1 },
      );
      K.tor(0.24, 0.055, 'teal', X - 0.52, 0.66, 0, { arc: Math.PI * 1.1, rz: HALF - 0.15 });
      const lq = K.mine('cedar', { glow: 0.001 });
      K.cyl(0.44, 0.44, 0.02, lq, X, 1, 0);
      const sp = K.grp(0, 0, 0),
        sm = K.dots(40, 0.07, K.m('white', { op: 0.16 })),
        th = thermo(K, X + 0.12, 1.0, 0, 1.3, 0, 90, { st: 5 }),
        ck = K.grp(0.35, 0.72, 0.1);
      K.cyl(0.42, 0.42, 0.1, 'brass', 0, 0, -0.06, { p: ck, ax: 'z' });
      const cf = K.sheet(0.8, 0.8, 256, 256, 0, 0, 0.002, { p: ck, tr: 1 });
      cf.userData.back = 1;
      cf.draw((c, W) => {
        c.clearRect(0, 0, W, W);
        c.translate(W / 2, W / 2);
        c.fillStyle = '#f7f3e8';
        c.beginPath();
        c.arc(0, 0, W / 2 - 1, 0, 7);
        c.fill();
        c.fillStyle = '#1b2b30';
        c.font = '700 26px sans-serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        for (let k = 0; k < 60; k++) {
          c.save();
          c.rotate(k * 6 * R);
          c.fillRect(-1.5, -W / 2 + 8, 3, k % 5 ? 8 : 18);
          c.restore();
        }
        for (let m = 10; m <= 60; m += 10) c.fillText(m, Math.sin(m * 6 * R) * W * 0.34, -Math.cos(m * 6 * R) * W * 0.34);
      });
      const hd = K.grp(0, 0, 0.02, { p: ck });
      K.box(0.025, 0.33, 0.02, 'red', 0, 0.14, 0, { p: hd });
      K.txt(['minutes', '分钟'], 0.35, 0.2, 0.3, 0.13);
      const pl = plot(K, 1.7, 1.25, 1.2, 1.85, -0.35);
      K.grab(ck, 't', [0.016, 0, 0]);
      return (s, i, x) => {
        th.set(s.T);
        hd.rotation.z = -s.m * 6 * R;
        const k = Math.max(0, (s.T - i.a) / 65);
        if (!K.ghost) {
          lq.emissive.set('#a03a10');
          lq.emissiveIntensity = k * 0.5;
        }
        for (let j = 0; j < 40; j++) {
          const u = (hs(j, 1) + x.clock * 0.16) % 1;
          hs(j, 2) < k * 1.1
            ? sm.at(j, X + (hs(j, 3) - 0.5) * 0.5 + Math.sin(u * 6 + j) * 0.1, 1.05 + u * 1.1, (hs(j, 4) - 0.5) * 0.5, 0.4 + u * 1.3)
            : sm.off(j);
        }
        pl.up([i.t, i.k, i.a, f(s.m, 1)].join(), (c, x, y, ln) => {
          const D = 60,
            T = (m) => (i.a + (80 - i.a) * Math.exp(-m / i.k)) / 90;
          c.setLineDash([8, 7]);
          ln('#5aa7ff', () => i.a / 90, 0, 1, 3);
          c.setLineDash([]);
          ln('#48646c', (u) => T(u * D), 0, 1, 3);
          ln('#f0982c', (u) => T(u * D), 0, s.m / D, 7);
          c.fillStyle = '#ffb340';
          c.beginPath();
          c.arc(x(s.m / D), y(T(s.m)), 10, 0, 7);
          c.fill();
          c.fillStyle = '#fff';
          c.fillText('°C', 10, 30);
          c.fillText('60 min', x(1) - 70, y(0) + 28);
        });
      };
    },
  },
  99: {
    v: { c: [0, 1.15, 0], s: [4.4, 2.7, 1.6], az: -16, el: 12 },
    macro: [-0.9, 1.1, 0.3, 1.4],
    b(K, i) {
      const y = 1.2;
      K.base(4.2, 0.14, 1.5, 0, 0, 0, { m: 'white' });
      const mk = (z, x) => {
        const g = K.grp(x, y, z, { ry: 0.25 });
        const m = K.mine('coal', { glow: 0.001 });
        K.box(0.16, 1.1, 0.75, 'brass', -0.06, 0, 0, { p: g });
        K.box(0.08, 1, 0.65, m, 0.04, 0, 0, { p: g });
        K.box(0.08, 0.7, 0.08, 'iron', -0.06, -0.85, 0, { p: g });
        g.m = m;
        return g;
      };
      const a = mk(0.45, -1.6),
        b = mk(-0.55, -0.75);
      K.tag(a);
      const la = K.txt('', -1.5, 1.98, 0.4, 0.17),
        lb = K.txt('', -0.72, 1.98, -0.55, 0.17);
      const n = 26,
        ra = Array.from({ length: n }, () => K.path(16, 0.012, K.m('red', { glow: 1.5 }))),
        rb = Array.from({ length: 4 }, () => K.path(16, 0.012, K.m('red', { glow: 1 })));
      const mt = K.grp(0.35, y, 0.4);
      K.box(0.4, 0.5, 0.4, 'dark', 0.2, 0, 0, { p: mt });
      K.cyl(0.16, 0.1, 0.2, 'steel', -0.05, 0, 0, { p: mt, ax: 'x' });
      K.box(0.08, 0.8, 0.08, 'steel', 0.2, -0.65, 0, { p: mt });
      const sh = K.show(0.55, y + 0.02, 0.62, 0.36, 0.16);
      const pl = plot(K, 1.75, 1.35, 1.2, 1.95, -0.4);
      K.txt(['infrared drawn in red', '红外线以红色表示'], -0.35, 0.42, 0.8, 0.14);
      const pk = (T) => {
        const o = [];
        const mx = 2 * 6.626e-34 * 9e16;
        return (l) => {
          const L = l * 1e-6;
          return mx / L ** 5 / Math.expm1((6.62607e-34 * 2.99792e8) / (L * 1.380649e-23 * T)) / 1e9;
        };
      };
      K.grab(a, 'T', [0, 0.0018, 0]);
      return (s, i, x) => {
        const vis = (T) => Math.max(0, Math.min(1, (T - 720) / 200));
        const paint = (m, T) => {
          if (K.ghost) return;
          m.emissive.setRGB(0.9, 0.12, 0.03);
          m.emissiveIntensity = vis(T) * 1.6;
        };
        paint(a.m, s.T);
        paint(b.m, i.R);
        la.set(f(s.T, 0) + ' K');
        lb.set(f(i.R, 0) + ' K');
        const wv = (p, z0, dy, dz, ph, x0 = -1.45) =>
          p.set((k) => {
            const u = ((k / 14) * 0.22 + ph) % 1,
              X = x0 + u * (0.25 - x0);
            return [X, y + dy + Math.sin(u * 60) * 0.025, z0 + dz * u];
          }, 12);
        const m = Math.min(n, Math.max(1, Math.round((s.T / 300) ** 4 / 3)));
        ra.forEach((p, k) =>
          k < m
            ? wv(p, 0.4 + (hs(k, 1) - 0.5) * 0.5, (hs(k, 2) - 0.5) * 0.9, 0.4 - 0.4 - (hs(k, 1) - 0.5) * 0.4, (hs(k, 3) + x.clock * 0.5) % 0.78)
            : p.set([], 0),
        );
        rb.forEach((p, k) =>
          k < Math.max(1, Math.round((i.R / 300) ** 4 / 3))
            ? wv(p, -0.55 + (hs(k, 4) - 0.5) * 0.5, (hs(k, 5) - 0.5) * 0.8, 0.7, (hs(k, 6) + x.clock * 0.5) % 0.78, -0.6)
            : p.set([], 0),
        );
        sh.set(f(s.W, 0));
        pl.up([f(s.T, 0), i.R].join(), (c, x, y, ln) => {
          const A = pk(s.T),
            B = pk(i.R),
            P = Math.max(A(2898 / s.T), B(2898 / i.R)) * 1.08;
          const sp = c.createLinearGradient(x(0.4 / 25), 0, x(0.72 / 25), 0);
          ['#5b2bd0', '#2f6fff', '#2fd06a', '#ffd23a', '#ff3a2a'].forEach((q, k) => sp.addColorStop(k / 4, q));
          c.fillStyle = sp;
          c.fillRect(x(0.4 / 25), y(1), Math.max(3, x(0.72 / 25) - x(0.4 / 25)), y(0) - y(1));
          ln('#8fb7c4', (u) => B(Math.max(0.3, u * 25)) / P, 0.012, 1, 4);
          ln('#ff8a4a', (u) => A(Math.max(0.3, u * 25)) / P, 0.012, 1, 6);
          c.fillStyle = '#fff';
          c.fillText('W/(m²·µm)', x(0.42), 34);
          c.fillText('25 µm', x(1) - 68, y(0) + 28);
        });
      };
    },
  },
  100: {
    v: { c: [0, 1.45, 0], s: [4.4, 3.4, 1.4], az: -12, el: 9 },
    macro: [0, 1.4, 0.3, 1.4],
    b(K, i) {
      const X = -0.75;
      K.base(4.2, 0.14, 1.4, 0, 0, 0, { m: 'white' });
      const hm = K.mine('red', { glow: 0.5 }),
        cm = K.mine('blue', { glow: 0.1 });
      K.box(2, 0.5, 1, hm, X, 2.75, 0);
      K.box(2, 0.5, 1, cm, X, 0.42, 0);
      for (const s of [-1, 1]) K.box(0.07, 1.9, 0.07, 'brass', X + s * 0.95, 1.6, -0.4);
      const lh = K.txt('', X, 2.78, 0.6, 0.2),
        lc = K.txt('', X, 0.45, 0.6, 0.2);
      K.cyl(0.36, 0.36, 0.9, 'glass', X - 0.1, 1.58, 0, { ax: 'x', open: true, cast: false });
      K.cyl(0.38, 0.38, 0.08, 'brass', X - 0.55, 1.58, 0, { ax: 'x' });
      const p = K.grp(X, 1.58, 0);
      K.cyl(0.34, 0.34, 0.1, 'steel', 0, 0, 0, { p, ax: 'x' });
      const rd = K.rod([0, 0, 0], [1, 0, 0], 0.03, 'steel'),
        wh = K.grp(X + 1.45, 1.58, 0);
      K.tor(0.42, 0.06, 'tealD', 0, 0, 0, { p: wh });
      for (let k = 0; k < 3; k++) K.box(0.8, 0.05, 0.04, 'brass', 0, 0, 0, { p: wh, rz: (k * Math.PI) / 3 });
      K.ball(0.05, 'amber', 0.26, 0, 0.08, { p: wh, mo: { glow: 1 } });
      K.box(0.1, 1.5, 0.1, 'iron', X + 1.45, 0.85, -0.2);
      const g = gas(K, 26, 0.03);
      const qh = K.box(1, 0.55, 0.1, K.m('red', { op: 0.85, glow: 0.8 }), X - 0.1, 2.2, 0.2, { tag: 1 }),
        qc = K.box(1, 0.5, 0.1, K.m('blue', { op: 0.85, glow: 0.8 }), X - 0.1, 0.96, 0.2, { tag: 1 }),
        hd = [
          K.cone(1, 0.2, K.m('red', { op: 0.9, glow: 0.8 }), X - 0.1, 1.98, 0.2, { rx: Math.PI }),
          K.cone(1, 0.2, K.m('blue', { op: 0.9, glow: 0.8 }), X - 0.1, 0.72, 0.2, { rx: Math.PI }),
        ];
      const bx = 1.25,
        ba = K.box(0.4, 1, 0.3, K.m('amber', { glow: 0.7 }), bx, 0, 0),
        bb = K.box(0.4, 1, 0.3, K.m('blue', { glow: 0.6 }), bx, 0, 0);
      K.box(0.5, 0.06, 0.4, 'brass', bx, 0.17, 0);
      K.ruler(2, 0, 100, 5, bx + 0.4, 1.2, 0.05, { ax: 'y', w: 0.22, maj: 4 });
      K.txt('%', bx + 0.4, 2.32, 0.05, 0.16);
      const lw = K.txt('', bx - 0.15, 2.5, 0, 0.19),
        id = K.txt(['no engine can pass this line', '任何热机都不能超过这条线'], bx + 0.1, 2.74, 0.1, 0.12),
        ln = K.path(2, 0.016, K.m('white', { glow: 1 })),
        W = K.arrow('W', { r: 0.06, t: ['work', '功'] });
      K.turn('H', 320, 1200, -0.75, 2.45, 0.62);
      return (s, i, x) => {
        lh.set(f(i.H, 0) + ' K');
        lc.set(f(i.C, 0) + ' K');
        if (!K.ghost) {
          hm.emissiveIntensity = 0.2 + ((i.H - 320) / 880) * 1.2;
        }
        const e = s.e,
          a = s.k * TAU;
        wh.rotation.z = -a;
        const cx = X + 1.45 + Math.cos(-a) * 0.26,
          cy = 1.58 + Math.sin(-a) * 0.26,
          px = X + 0.02 + Math.cos(a) * 0.24;
        p.position.x = px;
        rd.set([px, 1.58, 0], [cx, cy, 0.04]);
        g(x.live + 0.001, X - 0.5, 1.58 - 0.28, 0, 0.001, 0.56, 1);
        const ph = s.k,
          on = x.t > 0;
        const h = on ? (ph < 0.5 ? 1 : 0.35) : 0.35,
          c = on ? (ph >= 0.5 ? 1 : 0.35) : 0.35;
        qh.scale.set(1, 1, 1);
        qh.scale.x = 0.9 * 1;
        hd[0].scale.set(0.6, 1, 0.16);
        qc.scale.x = 0.9 * (1 - e);
        hd[1].scale.set(0.6 * (1 - e) + 0.02, 1, 0.16);
        if (!K.ghost) {
          qh.material.opacity = hd[0].material.opacity = 0.35 + 0.6 * h * 0.9;
          qc.material.opacity = hd[1].material.opacity = 0.35 + 0.6 * c * 0.9;
        }
        ba.scale.y = Math.max(0.001, e * 2);
        ba.position.y = 0.2 + e;
        bb.scale.y = (1 - e) * 2;
        bb.position.y = 0.2 + e * 2 + (1 - e);
        lw.set(f(e * 100, 1) + '%');
        ln.set([
          [bx - 0.35, 0.2 + e * 2, 0.2],
          [bx + 0.55, 0.2 + e * 2, 0.2],
        ]);
        W.set(X + 1.95, 1.58, 0.1, 0.1 + e * 0.75, 0, 0);
      };
    },
  },
};
