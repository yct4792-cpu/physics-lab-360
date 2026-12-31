/* 08 Circuit atelier: boards built a hundred times life size, each with its schematic */
const f = (x, d = 2) => x.toFixed(d),
  HALF = Math.PI / 2,
  TAU = Math.PI * 2,
  R = Math.PI / 180,
  OR = '#ff6a3d',
  BL = '#2f8fd8',
  GR = '#38a45c';
const Y = 0.42,
  W = 4.4,
  D = 2.1;
/* training board: matt circuit board in an aluminium frame on rubber feet, on a graphite base */
const plate = (K, w = W, d = D) => {
  K.base(w + 0.34, 0.31, d + 0.34, 0, 0, 0, { m: 'dark' });
  K.box(w, 0.1, d, 'pcb', 0, 0.36, 0, { r: 0.02 });
  if (!K.soft) {
    for (const s of [-1, 1]) {
      K.box(w + 0.1, 0.12, 0.05, 'alu', 0, 0.36, s * (d / 2 + 0.03));
      K.box(0.05, 0.12, d + 0.02, 'alu', s * (w / 2 + 0.03), 0.36, 0);
    }
    /* plated holes on a grid, as on a prototyping board */
    const nx = Math.floor(w / 0.2) - 1,
      nz = Math.floor(d / 0.2) - 1,
      h = K.dots(nx * nz, 0.02, 'brass', { box: [0.035, 0.003, 0.035] });
    for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) h.at(i * nz + j, (i - (nx - 1) / 2) * 0.2, 0.4105, (j - (nz - 1) / 2) * 0.2);
  }
  for (const x of [-1, 1]) for (const z of [-1, 1]) K.screw(0.045, x * (w / 2 - 0.14), 0.415, z * (d / 2 - 0.14), { ax: 'y' });
};
/* copper track with moving charge markers; flow(phase) where phase is distance along the loop */
const track = (K, pts, o = {}) => {
  const seg = [],
    n = o.n || 24;
  let L = 0;
  for (let k = 1; k < pts.length; k++) {
    const [a, b] = pts[k - 1],
      [c, d] = pts[k],
      l = Math.hypot(c - a, d - b);
    seg.push([a, b, c, d, L, l]);
    L += l;
    if (!o.hide || !o.hide.includes(k))
      K.box(Math.abs(c - a) + 0.1, 0.02, Math.abs(d - b) + 0.1, K.m('copper', { glow: 0.28, color: '#e08a4a' }), (a + c) / 2, Y, (b + d) / 2, {
        r: 0,
      });
  }
  const q = K.dots(n, 0.042, K.m('amber', { glow: 1.3 }), { tag: 1 });
  const at = (u) => {
    u = ((u % L) + L) % L;
    for (const s of seg)
      if (u <= s[4] + s[5]) {
        const k = (u - s[4]) / s[5];
        return [s[0] + (s[2] - s[0]) * k, s[1] + (s[3] - s[1]) * k];
      }
    return pts[0];
  };
  q.flow = (ph, on = true, m = n) => {
    for (let k = 0; k < n; k++) {
      if (!on || k >= m) {
        q.off(k);
        continue;
      }
      const p = at((k / m) * L + ph);
      q.at(k, p[0], Y + (o.h || 0.07), p[1]);
    }
  };
  q.L = L;
  q.pos = at;
  return q;
};
const COL = ['#1a1a1a', '#7a4a22', '#d03a2a', '#f08a24', '#f4d13c', '#3f9a48', '#2f6fc4', '#8456b8', '#8a8f93', '#f4f4f0'];
const resistor = (K, x, z, o = {}) => {
  const g = K.grp(x, Y + 0.17, z, { ry: o.v ? HALF : 0 });
  K.lathe(
    [
      [0, -0.36],
      [0.1, -0.35],
      [0.15, -0.3],
      [0.15, -0.2],
      [0.12, -0.16],
      [0.12, 0.16],
      [0.15, 0.2],
      [0.15, 0.3],
      [0.1, 0.35],
      [0, 0.36],
    ],
    o.body || 'foam',
    0,
    0,
    0,
    { p: g, rz: -HALF },
  );
  for (const s of [-1, 1]) {
    K.cyl(0.025, 0.025, 0.16, 'chrome', s * 0.42, 0, 0, { p: g, ax: 'x' });
    K.cyl(0.025, 0.025, 0.18, 'chrome', s * 0.49, -0.08, 0, { p: g });
  }
  const m = [0, 1, 2].map(() => K.mine('white'));
  [-0.25, -0.08, 0.06].forEach((q, k) => K.cyl(k ? 0.124 : 0.154, k ? 0.124 : 0.154, 0.06, m[k], q, 0, 0, { p: g, ax: 'x' }));
  K.cyl(0.154, 0.154, 0.05, 'brass', 0.25, 0, 0, { p: g, ax: 'x' });
  const t = K.txt('', x, Y + 0.5, z, 0.16);
  g.set = (ohm, s) => {
    let e = 0,
      v = Math.max(1e-9, ohm);
    while (v >= 99.5) {
      v /= 10;
      e++;
    }
    while (v < 9.95 && e > -1) {
      v *= 10;
      e--;
    }
    const q = Math.round(v);
    if (!K.ghost) [Math.floor(q / 10), q % 10, Math.max(0, e)].forEach((c, k) => m[k].color.set(COL[c] || '#d9a441'));
    t.set(s || (ohm >= 1000 ? f(ohm / 1000, 1) + ' kΩ' : f(ohm, 0) + ' Ω'));
    return g;
  };
  return g;
};
/* bench power supply: display, voltage knob, red and black binding posts */
const supply = (K, x, z, o = {}) => {
  const g = K.box4(0.72, 0.62, 0.8, x, Y - 0.01, z, { face: 'cream' });
  const s = K.show(0, 0.47, 0.42, 0.46, 0.18, { p: g });
  const k = K.dialKnob(0.09, 0, 0.2, 0.42, { p: g });
  K.post4('red', 0.2, 0.65, -0.2, { p: g });
  K.post4('black', 0.2, 0.65, 0.2, { p: g });
  K.cyl(0.018, 0.018, 0.012, K.mine('green', { glow: 1.4 }), -0.27, 0.2, 0.42, { p: g, ax: 'z', cast: false });
  g.set = (v) => {
    s.set(typeof v === 'number' ? f(v, 1) + ' V' : v);
    if (typeof v === 'number') k.set(v / (o.max || 12));
  };
  return g;
};
/* panel meter in a tilted housing with two terminals */
const meter = (K, x, z, max, unit, o = {}) => {
  const g = K.grp(x, Y, z, { rx: -0.35 });
  K.box(0.66, 0.74, 0.16, o.c || 'tealD', 0, 0.38, -0.05, { p: g, r: 0.03 });
  K.box(0.5, 0.05, 0.26, 'black', 0, 0.02, -0.06, { p: g });
  const d = K.dial(0, 0.42, 0.06, 0.27, max, unit, { p: g, min: o.min, div: o.div });
  if (!K.soft) {
    K.cyl(0.028, 0.028, 0.05, 'red', 0.24, 0.07, 0.04, { p: g, ax: 'z', seg: 16 });
    K.cyl(0.028, 0.028, 0.05, 'black', -0.24, 0.07, 0.04, { p: g, ax: 'z', seg: 16 });
  }
  return d;
};
const PAL = { bg: '#0d2024', ln: '#e6f0ec', hi: '#f0982c' };
const schem = (K, draw, o = {}) => {
  const w = o.w || 1.9,
    h = o.h || 1.05,
    x = o.x ?? -1.05,
    z = o.z ?? -1.28,
    y = o.y ?? 1.5;
  K.box(w + 0.1, h + 0.1, 0.06, 'dark', x, y, z - 0.04);
  K.box(0.08, y, 0.06, 'brass', x, y / 2, z - 0.08);
  const s = K.sheet(w, h, 480, Math.round((480 * h) / w), x, y, z, { tr: 1 });
  let last;
  s.up = (key) => {
    if (key === last) return s;
    last = key;
    s.draw((c, W, H) => {
      c.setTransform(1, 0, 0, 1, 0, 0);
      c.fillStyle = PAL.bg;
      c.fillRect(0, 0, W, H);
      c.strokeStyle = PAL.ln;
      c.fillStyle = PAL.ln;
      c.lineWidth = 4;
      c.font = '600 24px sans-serif';
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      draw(sym(c), W, H, key);
    });
    return s;
  };
  return s;
};
const sym = (c) => {
  const ln = (...p) => {
    c.beginPath();
    for (let k = 0; k < p.length; k += 2) c.lineTo(p[k], p[k + 1]);
    c.stroke();
  };
  const T = (s, x, y, col) => {
    c.fillStyle = col || PAL.ln;
    c.fillText(s, x, y);
    c.fillStyle = PAL.ln;
  };
  return {
    c,
    ln,
    T,
    R(x, y, v, s, dx = 0, dy = 0) {
      const w = 70,
        h = 24;
      c.fillStyle = PAL.bg;
      if (v) {
        c.fillRect(x - h / 2, y - w / 2, h, w);
        c.strokeRect(x - h / 2, y - w / 2, h, w);
      } else {
        c.fillRect(x - w / 2, y - h / 2, w, h);
        c.strokeRect(x - w / 2, y - h / 2, w, h);
      }
      T(s, x + dx, y + dy, PAL.hi);
    },
    B(x, y, s, dx = -44) {
      c.fillStyle = PAL.bg;
      c.fillRect(x - 8, y - 8, 16, 16);
      ln(x - 24, y - 8, x + 24, y - 8);
      c.lineWidth = 8;
      ln(x - 12, y + 8, x + 12, y + 8);
      c.lineWidth = 4;
      T(s, x + dx, y - 26, PAL.hi);
    },
    C(x, y, v, s, dx = 0, dy = 0) {
      c.fillStyle = PAL.bg;
      if (v) {
        c.fillRect(x - 4, y - 7, 8, 14);
        ln(x - 26, y - 8, x + 26, y - 8);
        ln(x - 26, y + 8, x + 26, y + 8);
      } else {
        c.fillRect(x - 7, y - 4, 14, 8);
        ln(x - 8, y - 26, x - 8, y + 26);
        ln(x + 8, y - 26, x + 8, y + 26);
      }
      T(s, x + dx, y + dy, PAL.hi);
    },
    M(x, y, s) {
      c.fillStyle = PAL.bg;
      c.beginPath();
      c.arc(x, y, 21, 0, 7);
      c.fill();
      c.stroke();
      T(s, x, y + 1);
    },
    S(x, y, on) {
      c.fillStyle = PAL.bg;
      c.fillRect(x - 24, y - 22, 48, 26);
      ln(x - 24, y, x + (on ? 24 : 18), y - (on ? 0 : 22));
    },
    W(x, y, s) {
      c.fillStyle = PAL.bg;
      c.beginPath();
      c.arc(x, y, 21, 0, 7);
      c.fill();
      c.stroke();
      c.beginPath();
      for (let k = 0; k <= 16; k++) c.lineTo(x - 12 + k * 1.5, y - 8 * Math.sin((k / 16) * TAU));
      c.stroke();
      T(s, x - 48, y, PAL.hi);
    },
    dot(x, y) {
      c.beginPath();
      c.arc(x, y, 7, 0, 7);
      c.fill();
    },
  };
};
/* two-channel scope */
const scope = (K, o = {}) => {
  const x = o.x ?? 1.05,
    y = o.y ?? 1.55,
    z = o.z ?? -1.2,
    w = o.w || 2.1,
    h = o.h || 1.25;
  K.box(w + 0.5, h + 0.24, 0.3, 'cream', x + 0.12, y, z - 0.2, { r: 0.08 });
  K.box(w + 0.06, h + 0.06, 0.06, 'dark', x - 0.08, y, z - 0.04);
  for (let k = 0; k < 4; k++) K.cyl(0.06, 0.06, 0.08, k % 2 ? 'teal' : 'amber', x + w / 2 + 0.15, y + 0.42 - k * 0.28, z, { ax: 'z' });
  for (const q of [-0.8, 0.8]) K.box(0.1, y - h / 2, 0.2, 'brass', x + q, (y - h / 2) / 2, z - 0.2);
  const s = K.sheet(w, h, 640, Math.round((640 * h) / w), x - 0.08, y, z, {});
  s.scope = (key, g) => {
    if (key === s.key) return;
    s.key = key;
    s.draw((c, W, H) => {
      c.fillStyle = '#06181a';
      c.fillRect(0, 0, W, H);
      c.strokeStyle = 'rgba(120,190,185,.28)';
      c.lineWidth = 1.5;
      for (let k = 0; k <= 10; k++) {
        c.beginPath();
        c.moveTo((k * W) / 10, 0);
        c.lineTo((k * W) / 10, H);
        c.stroke();
      }
      for (let k = 0; k <= 6; k++) {
        c.beginPath();
        c.moveTo(0, (k * H) / 6);
        c.lineTo(W, (k * H) / 6);
        c.stroke();
      }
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
const capac = (K, x, z) => {
  const g = K.grp(x, Y, z);
  K.cyl(0.24, 0.24, 0.62, 'blue', 0, 0.38, 0, { p: g });
  K.cyl(0.245, 0.245, 0.04, 'alu', 0, 0.69, 0, { p: g });
  K.box(0.02, 0.5, 0.1, 'cream', 0, 0.38, 0.235, { p: g, ry: HALF });
  const lv = K.cyl(0.255, 0.255, 0.5, K.m('amber', { op: 0.55, glow: 0.9 }), 0, 0.1, 0, { p: g, open: true, cast: false });
  const t = K.txt('', x, Y + 0.9, z, 0.16);
  g.set = (k, s) => {
    lv.scale.y = Math.max(0.001, k);
    lv.position.y = 0.1 + 0.25 * k;
    lv.visible = k > 0.004;
    t.set(s);
  };
  return g;
};
const lever = (K, x, z) => {
  const g = K.grp(x, Y + 0.05, z);
  K.cyl(0.06, 0.06, 0.08, 'brass', -0.2, 0, 0, { p: g });
  K.cyl(0.06, 0.06, 0.08, 'brass', 0.2, 0, 0, { p: g });
  const a = K.grp(-0.2, 0.05, 0, { p: g });
  K.box(0.44, 0.03, 0.08, 'copper', 0.2, 0, 0, { p: a });
  K.ball(0.06, 'red', 0.4, 0.04, 0, { p: a });
  g.on = (v) => (a.rotation.z = v ? 0 : 0.6);
  return g;
};
const V0 = { c: [0, 0.95, -0.1], s: [4.7, 2.5, 2.2], az: -12, el: 26 };
export default {
  71: {
    v: V0,
    macro: [0.6, 0.7, 0.3, 1.3],
    b(K, i) {
      plate(K);
      const tr = track(K, [
          [-1.6, -0.75],
          [1.6, -0.75],
          [1.6, 0.75],
          [-1.6, 0.75],
          [-1.6, -0.75],
        ]),
        ps = supply(K, -1.6, 0, { max: 10 }),
        r = resistor(K, 1.6, 0, { v: 1 }),
        am = meter(K, 0, -0.72, 200, 'mA', { div: 4 }),
        vm = meter(K, 0.7, 0.2, 10, 'V');
      /* voltmeter leads clipped across the resistor */
      K.lead([0.94, 0.5, 0.34], [1.6, 0.44, 0.52], 'red', { floor: 0.42, sag: 0.1, up: 0.12 });
      K.lead([0.46, 0.5, 0.34], [1.6, 0.44, -0.52], 'black', { floor: 0.42, sag: 0.1, up: 0.12 });
      const s = schem(K, (q, W, H) => {
        q.ln(90, 60, 390, 60, 390, 210, 90, 210, 90, 60);
        q.B(90, 135, 'V');
        q.M(240, 60, 'A');
        q.R(390, 135, 1, 'R', -36);
        q.ln(390, 80, 300, 80, 300, 190, 390, 190);
        q.M(300, 135, 'V');
      });
      s.up(1);
      K.grab(K.knob(0.06, -1.6, 1.2, 0.42), 'V', [0, 0.06, 0]);
      K.grab(r, 'R', [0, 0.0025, 0]);
      const I = K.arrow('I', { k: 0.006, u: 'mA' });
      return (s, i, x) => {
        ps.set(s.V);
        r.set(i.R);
        am.set(s.I);
        vm.set(s.V);
        /* outside the supply the current runs from its red post through the meter to the resistor */
        I.set(-1.1, 0.62, -0.75, Math.min(1, s.I * 0.006), 0, 0);
        tr.flow(x.live * s.I * 0.016, s.I > 0.01);
      };
    },
  },
  72: {
    v: V0,
    macro: [0.8, 0.7, 0.2, 1.4],
    b(K, i) {
      plate(K);
      const tr = track(K, [
          [-1.6, -0.75],
          [1.6, -0.75],
          [1.6, 0.75],
          [-1.6, 0.75],
          [-1.6, -0.75],
        ]),
        ps = supply(K, -1.6, 0),
        r1 = resistor(K, 0, -0.75),
        r2 = resistor(K, 1.6, 0, { v: 1 }),
        a1 = meter(K, -0.8, -0.4, 60, 'mA', { div: 3 }),
        a2 = meter(K, 0.3, 0.78, 60, 'mA', { div: 3 });
      const s = schem(K, (q, W, H) => {
        q.ln(90, 60, 390, 60, 390, 210, 90, 210, 90, 60);
        q.B(90, 135, 'V');
        q.M(160, 60, 'A');
        q.R(280, 60, 0, '100 Ω', 0, -30);
        q.R(390, 135, 1, 'r', -36);
        q.M(240, 210, 'A');
      });
      s.up(1);
      K.grab(r2, 'r', [0, 0.0016, 0]);
      return (s, i, x) => {
        ps.set(i.V * Math.min(1, x.t * 3));
        r1.set(100);
        r2.set(i.r);
        a1.set(s.I);
        a2.set(s.I2);
        tr.flow(x.live * s.I * 0.035, s.I > 0.01);
      };
    },
  },
  73: {
    v: V0,
    macro: [0.6, 0.7, 0.2, 1.4],
    b(K, i) {
      plate(K);
      const a = track(
          K,
          [
            [-1.7, -0.8],
            [0.3, -0.8],
            [0.3, 0.8],
            [-1.7, 0.8],
            [-1.7, -0.8],
          ],
          { n: 18 },
        ),
        b = track(
          K,
          [
            [-1.7, -0.8],
            [1.5, -0.8],
            [1.5, 0.8],
            [-1.7, 0.8],
            [-1.7, -0.8],
          ],
          { n: 26, h: 0.1 },
        ),
        ps = supply(K, -1.7, 0),
        r1 = resistor(K, 0.3, 0.3, { v: 1 }),
        r2 = resistor(K, 1.5, 0.3, { v: 1 }),
        m0 = meter(K, -0.75, 0.62, 400, 'mA', { div: 4 }),
        m1 = meter(K, 0.3, -0.42, 200, 'mA', { div: 4 }),
        m2 = meter(K, 1.5, -0.42, 200, 'mA', { div: 4 });
      const s = schem(K, (q, W, H) => {
        q.ln(80, 60, 390, 60, 390, 210, 80, 210, 80, 60);
        q.ln(250, 60, 250, 210);
        q.dot(250, 60);
        q.dot(250, 210);
        q.B(80, 135, 'V');
        q.M(160, 60, 'A');
        q.R(250, 135, 1, '120 Ω', -56);
        q.R(390, 135, 1, 'r', -32);
      });
      s.up(1);
      K.grab(r2, 'r', [0, 0.0016, 0]);
      return (s, i, x) => {
        ps.set(i.V * Math.min(1, x.t * 3));
        r1.set(120);
        r2.set(i.r);
        m0.set(s.s);
        m1.set(s.a);
        m2.set(s.b);
        a.flow(x.live * s.a * 0.014, s.a > 0.01);
        b.flow(x.live * s.b * 0.014, s.b > 0.01);
      };
    },
  },
  74: {
    v: V0,
    macro: [0.6, 0.7, 0.2, 1.4],
    b(K, i) {
      plate(K);
      const tr = track(
          K,
          [
            [-1.6, -0.8],
            [0.5, -0.8],
            [0.5, 0.8],
            [-1.6, 0.8],
            [-1.6, -0.8],
          ],
          { n: 20 },
        ),
        lo = track(
          K,
          [
            [0.5, 0.02],
            [1.6, 0.02],
            [1.6, 0.8],
            [0.5, 0.8],
          ],
          { n: 12 },
        ),
        ps = supply(K, -1.6, 0),
        a = resistor(K, 0.5, -0.4, { v: 1 }),
        b = resistor(K, 0.5, 0.42, { v: 1 }),
        l = resistor(K, 1.6, 0.42, { v: 1, body: 'pink' }),
        vm = meter(K, 1.35, -0.45, 6, 'V', { div: 6 });
      K.tube(
        [
          [1.35, 0.5, -0.3],
          [1, 0.46, -0.1],
          [0.55, 0.5, 0.02],
        ],
        0.02,
        'red',
      );
      const bar = K.box(0.16, 1, 0.16, K.m('amber', { op: 0.85, glow: 0.6 }), -0.35, 0, -0.35, { tag: 1 }),
        b2 = K.box(0.16, 1, 0.16, K.m('blue', { op: 0.85, glow: 0.4 }), -0.35, 0, -0.35);
      K.txt('6 V', -0.35, 1.72, -0.35, 0.14);
      const s = schem(K, (q, W, H, L) => {
        q.load = L;
        q.ln(90, 40, 250, 40, 250, 235, 90, 235, 90, 40);
        q.ln(250, 137, 390, 137);
        q.B(90, 137, '6 V');
        q.R(250, 88, 1, 'a', -34);
        q.R(250, 188, 1, 'b', -34);
        q.dot(250, 137);
        q.T('Vo', 415, 137, PAL.hi);
        if (q.load) {
          q.ln(360, 137, 360, 235, 250, 235);
          q.R(360, 188, 1, '1 kΩ', 52);
        }
      });
      K.grab(b, 'b', [0, 0.1, 0]);
      return (s, i, x) => {
        s0(i.L);
        ps.set(s.Vi);
        a.set(i.a * 1e3);
        b.set(i.b * 1e3);
        l.visible = !!i.L;
        l.set(1000, i.L ? '1.0 kΩ' : ' ');
        vm.set(s.Vo);
        tr.flow(x.live * s.I * 0.22, s.I > 0.001);
        lo.flow(x.live * s.Vo * 0.22, !!i.L && s.Vo > 0.01);
        const u = 1.15 / 6,
          h = s.Vo * u,
          k = (s.Vi - s.Vo) * u;
        bar.scale.y = Math.max(0.001, h);
        bar.position.y = Y + h / 2;
        b2.scale.y = Math.max(0.001, k);
        b2.position.y = Y + h + k / 2;
      };
      function s0(L) {
        s.up(L);
      }
    },
  },
  75: {
    v: V0,
    macro: [1, 0.8, 0.2, 1.4],
    b(K, i) {
      plate(K);
      const tr = track(K, [
          [-1.6, -0.75],
          [1.1, -0.75],
          [1.1, 0.75],
          [-1.6, 0.75],
          [-1.6, -0.75],
        ]),
        ps = supply(K, -1.6, 0),
        am = meter(K, -0.35, -0.72, 100, 'mA', { div: 5 });
      const g = K.grp(1.1, Y + 0.32, 0, { ry: HALF, tag: 1 }),
        hot = K.mine('foam', { glow: 0.001 });
      K.lathe(
        [
          [0, -0.55],
          [0.2, -0.53],
          [0.28, -0.42],
          [0.24, -0.3],
          [0.24, 0.3],
          [0.28, 0.42],
          [0.2, 0.53],
          [0, 0.55],
        ],
        hot,
        0,
        0,
        0,
        { p: g, rz: -HALF },
      );
      for (const s of [-1, 1]) K.cyl(0.035, 0.035, 0.32, 'chrome', s * 0.62, -0.16, 0, { p: g });
      [-0.42, -0.12, 0.1, 0.4].forEach((q, k) =>
        K.cyl(k % 3 ? 0.245 : 0.285, k % 3 ? 0.245 : 0.285, 0.07, ['red', 'black', 'cedar', 'brass'][k], q, 0, 0, { p: g, ax: 'x' }),
      );
      const t = K.txt('', 1.1, 1.42, 0.3, 0.18),
        gl = K.glow(1.1, Y + 0.35, 0, 1.6, '#ff6a2a'),
        sm = K.dots(26, 0.025, K.m('red', { op: 0.5, glow: 0.8 })),
        th = K.show(1.85, 0.85, 0.6, 0.62, 0.24);
      K.box(0.05, 0.5, 0.05, 'brass', 1.85, 0.62, 0.52);
      const s = schem(K, (q) => {
        q.ln(90, 60, 390, 60, 390, 210, 90, 210, 90, 60);
        q.B(90, 135, 'V');
        q.M(240, 60, 'A');
        q.R(390, 135, 1, 'R', -36);
      });
      s.up(1);
      K.turn('V', 0, 10, -1.6, Y + 0.2, 0.48);
      return (s, i, x) => {
        ps.set(i.V * Math.min(1, x.t * 3));
        am.set(s.I);
        tr.flow(x.live * s.I * 0.03, s.I > 0.01);
        const k = Math.min(1, (s.T - 25) / 90);
        if (!K.ghost) {
          hot.emissive.set('#ff4a12');
          hot.emissiveIntensity = k * 1.4;
          gl.material.opacity = k * 0.8;
        }
        t.set(f(s.P, 0) + ' mW');
        th.set(f(s.T, 0) + ' °C');
        const m = Math.min(26, Math.round(s.P / 12));
        for (let q = 0; q < 26; q++) {
          if (q >= m) {
            sm.off(q);
            continue;
          }
          const u = (q * 0.618 + x.live * 0.45) % 1;
          sm.at(q, 1.1 + Math.sin(q * 9 + u * 4) * 0.22, Y + 0.6 + u * 0.8, ((q % 5) - 2) * 0.16, 1 - u * 0.7);
        }
      };
    },
  },
  76: {
    v: V0,
    macro: [0.9, 0.7, 0.2, 1.4],
    b(K, i) {
      plate(K);
      const tr = track(
          K,
          [
            [-1.6, -0.75],
            [1.4, -0.75],
            [1.4, 0.75],
            [-1.6, 0.75],
            [-1.6, -0.75],
          ],
          { n: 28 },
        ),
        ps = supply(K, -1.6, 0);
      K.box(0.5, 0.7, 0.3, 'tealD', -0.2, Y + 0.35, -0.75);
      const cs = K.show(-0.2, Y + 0.45, -0.59, 0.44, 0.18);
      const gate = K.grp(1.4, Y + 0.1, 0);
      K.tor(0.2, 0.04, 'brass', 0, 0.05, 0, { p: gate });
      const jar = K.grp(0.4, Y, 0.25);
      K.cyl(0.34, 0.34, 0.9, 'glass', 0, 0.45, 0, { p: jar, open: true });
      K.cyl(0.36, 0.36, 0.04, 'brass', 0, 0.02, 0, { p: jar });
      const n = 200,
        bl = K.dots(n, 0.042, K.m('amber', { glow: 0.9 }), { p: jar, tag: 1 }),
        ck = K.show(1.45, 1.55, -1.0, 1.1, 0.36),
        qd = K.show(1.45, 1.12, -1.0, 1.1, 0.36, { color: '#7fe0c8' });
      K.box(0.06, 1.3, 0.06, 'brass', 1.45, 0.8, -1.1);
      const s = schem(K, (q) => {
        q.ln(90, 60, 390, 60, 390, 210, 90, 210, 90, 60);
        q.c.fillStyle = PAL.bg;
        q.c.beginPath();
        q.c.arc(90, 135, 26, 0, 7);
        q.c.fill();
        q.c.stroke();
        q.ln(90, 152, 90, 120);
        q.ln(82, 130, 90, 118, 98, 130);
        q.T('I', 40, 135, PAL.hi);
        q.M(240, 60, 'A');
        q.M(390, 135, 'Q');
      });
      s.up(1);
      K.turn('I', 0.5, 10, -1.6, Y + 0.2, 0.48);
      return (s, i, x) => {
        const on = x.t > 0 && !x.done;
        ps.set(on ? 'ON' : 'OFF');
        cs.set(f(on ? i.I : 0, 1) + ' mA');
        tr.flow(x.t * i.I * 0.35, x.t > 0);
        ck.set(f(s.t, 1) + ' s');
        qd.set(f(s.q, 1) + ' mC');
        const m = Math.min(n, Math.round(s.q));
        for (let k = 0; k < n; k++) {
          if (k >= m) {
            bl.off(k);
            continue;
          }
          const a = k * 2.4,
            r = Math.sqrt(((k % 14) + 0.5) / 14) * 0.28;
          bl.at(k, Math.cos(a) * r, 0.08 + Math.floor(k / 14) * 0.058, Math.sin(a) * r);
        }
      };
    },
  },
  77: {
    v: { c: [0.1, 1, -0.1], s: [4.5, 2.6, 2], az: -14, el: 18 },
    macro: [0.4, 1, 0.2, 1.4],
    b(K, i) {
      plate(K);
      const ps = supply(K, -1.7, 0),
        g = K.grp(0.55, Y, 0.1);
      const S = 0.16,
        mk = (m, y0) => {
          const p = K.grp(0, y0, 0, { p: g });
          const q = K.box(1, 0.05, 1, m, 0, 0, 0, { p });
          p.q = q;
          return p;
        };
      K.cyl(0.1, 0.16, 0.34, 'glass', 0, 0.17, 0, { p: g });
      const b = mk('blue', 0.38),
        t = mk('red', 0.6);
      K.tag(t);
      K.tag(b);
      K.cyl(0.05, 0.05, 1.1, 'glass', 0, 0.62, 0, { p: t });
      K.box(0.9, 0.06, 0.1, 'brass', 0.42, 1.18, 0, { p: t });
      K.box(0.08, 2, 0.1, 'brass', 0.85, 1.0, 0, { p: g });
      K.grab(t, 'd', [0, S, 0]);
      K.ruler(5 * S, 0, 5, 0.5, -0.95, 0.405 + 2.5 * S, 0.5, { p: g, ax: 'y', w: 0.2, maj: 2 });
      const pl = K.dots(60, 0.035, K.m('red', { glow: 0.8 }), { p: g }),
        mi = K.dots(60, 0.035, K.m('blue', { glow: 0.9 }), { p: g });
      const ar = Array.from({ length: 16 }, () => K.arrow('E', { r: 0.012 })),
        tx = K.txt('', 0.55, 0, 0.7, 0.19);
      K.tube(
        [
          [-1.6, 1, -0.2],
          [-1, 1.5, -0.1],
          [0, 1.7, 0],
          [0.5, 1.68, 0.1],
        ],
        0.022,
        'red',
      );
      K.tube(
        [
          [-1.6, 1, 0.2],
          [-1, 0.7, 0.5],
          [-0.2, 0.6, 0.4],
          [0.2, 0.8, 0.2],
        ],
        0.022,
        'black',
      );
      const s = schem(
        K,
        (q) => {
          q.ln(110, 60, 370, 60, 370, 210, 110, 210, 110, 60);
          q.B(110, 135, 'V');
          q.C(370, 135, 1, 'C', -46);
        },
        { x: 1.4, w: 1.5, h: 0.85, y: 1.6 },
      );
      s.up(1);
      return (s, i, x) => {
        const a = 1.5 * Math.sqrt(i.A / 200),
          y1 = 0.38,
          y2 = 0.43 + 0.0 + i.d * S;
        for (const p of [b, t]) p.q.scale.set(a, 1, a);
        t.position.y = y2;
        ps.set(s.V);
        const n = Math.min(60, Math.round(s.Q * 1e9 * 45));
        for (let k = 0; k < 60; k++) {
          if (k >= n) {
            pl.off(k);
            mi.off(k);
            continue;
          }
          const u = (((k * 0.618) % 1) - 0.5) * a * 0.92,
            v = (((k * 0.7548 + 0.3) % 1) - 0.5) * a * 0.92;
          pl.at(k, u, y2 - 0.045, v);
          mi.at(k, u, y1 + 0.045, v);
        }
        const E = Math.min(1, (s.E / 10000) * 0.5 + (s.E > 0 ? 0.25 : 0)),
          L = y2 - y1 - 0.1;
        ar.forEach((q, k) => {
          const u = ((k % 4) / 3 - 0.5) * a * 0.8,
            v = (Math.floor(k / 4) / 3 - 0.5) * a * 0.8;
          q.set(0.55 + u, Y + y2 - 0.04, 0.1 + v, 0, s.E > 0 ? -L * E : 0, 0);
        });
        tx.position.y = Y + (y1 + y2) / 2;
        tx.position.x = 0.55 - a / 2 - 0.5;
        tx.set(f(i.d, 1) + ' mm');
      };
    },
  },
  78: {
    v: V0,
    macro: [0.6, 0.8, 0.2, 1.4],
    b(K, i) {
      plate(K);
      const tr = track(K, [
          [-1.7, -0.7],
          [1.5, -0.7],
          [1.5, 0.8],
          [-1.7, 0.8],
          [-1.7, -0.7],
        ]),
        ps = supply(K, -1.7, 0),
        sw = lever(K, -0.9, -0.7),
        r = resistor(K, 0.1, -0.7),
        c = capac(K, 1.5, 0.1);
      const s = schem(
        K,
        (q) => {
          q.ln(90, 60, 390, 60, 390, 210, 90, 210, 90, 60);
          q.B(90, 135, '5 V');
          q.S(160, 60, 1);
          q.R(270, 60, 0, 'R', 0, -28);
          q.C(390, 135, 1, 'C', -44);
        },
        { x: -1.35, w: 1.5, h: 0.84, y: 1.55 },
      );
      s.up(1);
      const sc = scope(K, { x: 0.85, w: 2.1 });
      K.turn('t', 0.1, 5, 0.85, 0.98, -1.1, { w: 1.7 });
      return (s, i, x) => {
        ps.set(5);
        sw.on(x.t > 0);
        r.set(i.R * 1e3);
        c.set(s.v / 5, f(i.C, 0) + ' µF');
        const q = (i.C * s.v) / 200;
        tr.flow(q * 1.6, x.t > 0);
        const Tm = Math.max(5, Math.ceil(i.t));
        sc.scope([i.R, i.C, i.t, Math.round(s.t * 60)].join(), (g, W, H, ln) => {
          const y = (v) => H * 0.93 - (v / 5) * H * 0.82,
            tau = s.tau;
          g.setLineDash([9, 8]);
          ln('rgba(255,255,255,.55)', () => y(5), 0, 1, 2.5);
          ln('#8bdc9a', () => y(5 * 0.632), 0, 1, 2.5);
          g.setLineDash([]);
          if (tau < Tm) {
            g.strokeStyle = '#8bdc9a';
            g.lineWidth = 2.5;
            g.setLineDash([9, 8]);
            g.beginPath();
            g.moveTo((tau / Tm) * W, y(3.16));
            g.lineTo((tau / Tm) * W, H);
            g.stroke();
            g.setLineDash([]);
            g.fillStyle = '#8bdc9a';
            g.font = '600 26px sans-serif';
            g.fillText('RC = ' + f(tau, 2) + ' s', (tau / Tm) * W + 8, H - 34);
          }
          g.fillStyle = '#8bdc9a';
          g.font = '600 26px sans-serif';
          g.fillText('63.2%', W - 92, y(3.16) - 10);
          ln('#5cc4c0', (u) => y(5 * Math.exp((-u * Tm) / tau)), 0, s.t / Tm, 4);
          ln('#ffb340', (u) => y(5 * (1 - Math.exp((-u * Tm) / tau))), 0, s.t / Tm, 6);
          g.fillStyle = '#ffb340';
          g.beginPath();
          g.arc((s.t / Tm) * W, y(s.v), 9, 0, 7);
          g.fill();
          g.fillStyle = '#fff';
          g.fillText(Tm + ' s', W - 46, H - 10);
        });
      };
    },
  },
  79: {
    v: V0,
    macro: [0.6, 0.8, 0.2, 1.4],
    b(K, i) {
      plate(K);
      const tr = track(K, [
          [-1.3, -0.7],
          [1.5, -0.7],
          [1.5, 0.8],
          [-1.3, 0.8],
          [-1.3, -0.7],
        ]),
        c = capac(K, -1.3, 0.1),
        sw = lever(K, -0.3, -0.7),
        r = resistor(K, 1.5, 0.1, { v: 1 }),
        bulb = K.ball(0.17, K.mine('white', { glow: 0.01, color: '#ffe3a0' }), 0.7, Y + 0.3, -0.7),
        gl = K.glow(0.7, Y + 0.3, -0.7, 1, '#ffd77a');
      K.cyl(0.09, 0.11, 0.14, 'brass', 0.7, Y + 0.1, -0.7);
      const s = schem(
        K,
        (q) => {
          q.ln(100, 60, 390, 60, 390, 210, 100, 210, 100, 60);
          q.C(100, 135, 1, 'C', 46);
          q.S(200, 60, 1);
          q.R(390, 135, 1, 'R', -36);
        },
        { x: -1.35, w: 1.5, h: 0.84, y: 1.55 },
      );
      s.up(1);
      const sc = scope(K, { x: 0.85, w: 2.1 });
      K.turn('t', 0, 5, 0.85, 0.98, -1.1, { w: 1.7 });
      return (s, i, x) => {
        sw.on(x.t > 0.4);
        r.set(i.R * 1e3);
        c.set(s.v / 4, f(i.C, 0) + ' µF');
        const k = s.I / 4;
        if (!K.ghost) {
          bulb.material.emissiveIntensity = Math.min(1, k * 1.4) * 2;
          gl.material.opacity = Math.min(1, k * 1.4) * 0.8;
        }
        tr.flow(((-i.C * (4 - s.v)) / 1000) * 1.4, x.t > 0.4);
        const Tm = 5;
        sc.scope([i.R, i.C, i.t, Math.round(s.q * 60)].join(), (g, W, H, ln) => {
          const y = (v) => H * 0.93 - (v / 4) * H * 0.82,
            tau = s.tau;
          g.font = '600 26px sans-serif';
          for (let n = 1; n < 6; n++) {
            const t = n * s.half;
            if (t > Tm) break;
            g.strokeStyle = '#8bdc9a';
            g.lineWidth = 2.5;
            g.setLineDash([8, 8]);
            g.beginPath();
            g.moveTo((t / Tm) * W, y(4 / 2 ** n));
            g.lineTo((t / Tm) * W, H);
            g.moveTo(0, y(4 / 2 ** n));
            g.lineTo((t / Tm) * W, y(4 / 2 ** n));
            g.stroke();
            g.setLineDash([]);
            if (n < 3) {
              g.fillStyle = '#8bdc9a';
              g.fillText(['', '½', '¼'][n], (t / Tm) * W + 8, y(4 / 2 ** n) - 8);
            }
          }
          ln('#ffb340', (u) => y(4 * Math.exp((-u * Tm) / tau)), 0, s.q / Tm, 6);
          g.fillStyle = '#ffb340';
          g.beginPath();
          g.arc((s.q / Tm) * W, y(s.v), 9, 0, 7);
          g.fill();
          g.fillStyle = '#fff';
          g.fillText('5 s', W - 46, H - 10);
        });
      };
    },
  },
  80: {
    v: V0,
    macro: [0.5, 0.8, 0.2, 1.4],
    b(K, i) {
      plate(K);
      const tr = track(
          K,
          [
            [-1.7, -0.7],
            [1.1, -0.7],
            [1.1, 0.8],
            [-1.7, 0.8],
            [-1.7, -0.7],
          ],
          { n: 24 },
        ),
        g0 = supply(K, -1.7, 0),
        r = resistor(K, -0.2, -0.7),
        c = capac(K, 1.1, 0.1);
      const pn = K.sheet(1.75, 1.05, 480, 288, -1.25, 1.55, -1.28, {});
      K.box(1.87, 1.17, 0.06, 'dark', -1.25, 1.55, -1.33);
      K.box(0.08, 1.5, 0.06, 'brass', -1.25, 0.75, -1.36);
      const sc = scope(K, { x: 1, w: 1.95, h: 1.15 });
      let last = '';
      K.turn('x', 0.05, 20, -1.6, Y + 0.2, 0.48);
      return (s, i, x) => {
        g0.set(f(i.x, i.x < 1 ? 2 : 1) + ' f₀');
        r.set(1000, 'R');
        c.set(Math.min(1, Math.abs(s.out) / 2), 'C');
        tr.flow((s.in * 0.22) / Math.max(0.6, Math.sqrt(i.x)), true);
        const on = x.t > 0;
        sc.scope([i.x, i.V, on].join(), (g, W, H, ln) => {
          const y = (v) => H / 2 - (v / 2.1) * H * 0.46;
          ln('#5cc4c0', (u) => y(i.V * Math.sin(u * 2 * TAU)), 0, 1, 5);
          ln('#ffb340', (u) => y(i.V * s.g * Math.sin(u * 2 * TAU + s.ph)), 0, 1, 6);
          g.font = '600 26px sans-serif';
          g.fillStyle = '#5cc4c0';
          g.fillText('CH1 in', 12, 30);
          g.fillStyle = '#ffb340';
          g.fillText('CH2 out', 12, 60);
        });
        const key = i.x;
        if (key !== last) {
          last = key;
          pn.draw((g, W, H) => {
            g.fillStyle = PAL.bg;
            g.fillRect(0, 0, W, H);
            const X = (q) => 60 + ((Math.log10(q) + 1.4) / 2.8) * (W - 80),
              Yy = (d) => 26 + (d / 30) * (H - 74);
            g.strokeStyle = '#38505a';
            g.lineWidth = 2;
            g.fillStyle = '#cfe6e2';
            g.font = '600 20px sans-serif';
            g.textAlign = 'center';
            for (const q of [0.1, 1, 10]) {
              g.beginPath();
              g.moveTo(X(q), 20);
              g.lineTo(X(q), H - 40);
              g.stroke();
              g.fillText(q + ' f₀', X(q), H - 16);
            }
            g.textAlign = 'right';
            for (const d of [0, 10, 20]) {
              g.beginPath();
              g.moveTo(56, Yy(d));
              g.lineTo(W - 14, Yy(d));
              g.stroke();
              g.fillText(d ? '−' + d : '0', 50, Yy(d) + 7);
            }
            g.fillText('dB', 50, H - 44);
            g.strokeStyle = '#f0982c';
            g.lineWidth = 5;
            g.beginPath();
            for (let k = 0; k <= 100; k++) {
              const q = 10 ** (-1.4 + (2.8 * k) / 100);
              g.lineTo(X(q), Yy(10 * Math.log10(1 + q * q)));
            }
            g.stroke();
            g.textAlign = 'left';
            g.fillStyle = '#8bdc9a';
            g.beginPath();
            g.arc(X(1), Yy(3.0103), 7, 0, 7);
            g.fill();
            g.fillText('−3.01 dB', X(1) + 12, Yy(3) - 8);
            g.fillStyle = '#fff';
            g.beginPath();
            g.arc(X(i.x), Yy(10 * Math.log10(1 + i.x * i.x)), 10, 0, 7);
            g.fill();
          });
        }
      };
    },
  },
};
