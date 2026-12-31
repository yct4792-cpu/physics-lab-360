/* Small numerical tools shared by the production models. No DOM, no three.js, no reference values. */
export const G = 9.81,
  RAD = Math.PI / 180,
  TAU = Math.PI * 2;
export const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, k) => a + (b - a) * k;
export const smooth = (k) => {
  k = clamp(k, 0, 1);
  return k * k * (3 - 2 * k);
};
/** Root of f on [a,b] by bisection (needs a sign change). */
export function root(f, a, b, n = 80) {
  let fa = f(a),
    fb = f(b);
  if (fa === 0) return a;
  if (fb === 0) return b;
  if (!(fa * fb < 0)) return NaN;
  for (let i = 0; i < n; i++) {
    const m = (a + b) / 2,
      fm = f(m);
    if (fm === 0) return m;
    if (fa * fm < 0) b = m;
    else {
      a = m;
      fa = fm;
    }
  }
  return (a + b) / 2;
}
/** Smallest root after t0 when f starts with the sign it has at t0: doubles the step until the sign flips. */
export function firstRoot(f, t0, step, max = 1e6) {
  const s = Math.sign(f(t0)) || Math.sign(f(t0 + step * 1e-6));
  let a = t0,
    b = t0 + step;
  while (b < max) {
    if (Math.sign(f(b)) !== s) return root(f, a, b);
    a = b;
    b += step;
  }
  return NaN;
}
/** Composite Simpson integral. */
export function integ(f, a, b, n = 200) {
  if (a === b) return 0;
  n += n % 2;
  const h = (b - a) / n;
  let s = f(a) + f(b);
  for (let i = 1; i < n; i++) s += f(a + i * h) * (i % 2 ? 4 : 2);
  return (s * h) / 3;
}
/** Fixed-step RK4. y: state array, f(t,y)->dy. stop(t,y) ends the run. Returns {h,n,ys} and at(t) with linear interpolation. */
export function rk4(f, y0, T, h, stop) {
  const ys = [y0.slice()];
  let y = y0.slice(),
    t = 0;
  const n = Math.ceil(T / h - 1e-9),
    m = y.length;
  const add = (a, k, s) => a.map((v, j) => v + k[j] * s);
  for (let i = 0; i < n; i++) {
    const a = f(t, y),
      b = f(t + h / 2, add(y, a, h / 2)),
      c = f(t + h / 2, add(y, b, h / 2)),
      d = f(t + h, add(y, c, h));
    const q = new Array(m);
    for (let j = 0; j < m; j++) q[j] = y[j] + (h / 6) * (a[j] + 2 * b[j] + 2 * c[j] + d[j]);
    y = q;
    t += h;
    ys.push(y);
    if (stop && stop(t, y)) break;
  }
  const end = (ys.length - 1) * h;
  return {
    h,
    ys,
    end,
    at(t) {
      const u = clamp(t, 0, end) / h,
        i = Math.min(ys.length - 2, Math.floor(u));
      if (ys.length < 2) return ys[0];
      const k = u - i,
        a = ys[i],
        b = ys[i + 1];
      return a.map((v, j) => v + (b[j] - v) * k);
    },
  };
}
/** Time at which g(y) first changes sign along a trajectory, refined inside the step. */
export function crossing(tr, g, from = 0) {
  let p = g(tr.ys[from]);
  for (let i = from + 1; i < tr.ys.length; i++) {
    const q = g(tr.ys[i]);
    if (p !== 0 && p * q <= 0) return { t: (i - 1 + p / (p - q)) * tr.h, i };
    p = q;
  }
  return { t: NaN, i: -1 };
}
/** Critically damped settling 0 -> 1. */
export const settle = (t, w = 5) => (t <= 0 ? 0 : 1 - Math.exp(-w * t) * (1 + w * t));
/** Under-damped settling 0 -> 1, for bobbing and swinging needles. */
export const bob = (t, w = 6, z = 0.22) => (t <= 0 ? 0 : 1 - Math.exp(-z * w * t) * (Math.cos(w * t) + z * Math.sin(w * t)));
export const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
/** Remember the last few results of an expensive function of plain inputs. */
export function memo(f, n = 6) {
  const m = new Map();
  return (...a) => {
    const k = JSON.stringify(a);
    if (m.has(k)) return m.get(k);
    const v = f(...a);
    m.set(k, v);
    if (m.size > n) m.delete(m.keys().next().value);
    return v;
  };
}
/** Solve A x = b (Gaussian elimination with pivoting). */
export function solve(A, b) {
  const n = b.length,
    M = A.map((r, i) => [...r, b[i]]);
  for (let c = 0; c < n; c++) {
    let p = c;
    for (let r = c + 1; r < n; r++) if (Math.abs(M[r][c]) > Math.abs(M[p][c])) p = r;
    [M[c], M[p]] = [M[p], M[c]];
    for (let r = 0; r < n; r++)
      if (r !== c) {
        const k = M[r][c] / M[c][c];
        for (let j = c; j <= n; j++) M[r][j] -= k * M[c][j];
      }
  }
  return M.map((r, i) => r[n] / r[i]);
}
/** DC circuit by modified nodal analysis. parts: ['R',a,b,ohm] ['V',plus,minus,volt] ['I',from,to,amp]; node 0 is ground. Returns node volts and part currents (a to b). */
export function circuit(nodes, parts) {
  const vs = parts.filter((p) => p[0] === 'V'),
    n = nodes - 1,
    N = n + vs.length,
    A = Array.from({ length: N }, () => new Array(N).fill(0)),
    z = new Array(N).fill(0);
  let k = 0;
  for (const [t, a, b, x] of parts) {
    if (t === 'R') {
      const g = 1 / x;
      if (a) A[a - 1][a - 1] += g;
      if (b) A[b - 1][b - 1] += g;
      if (a && b) {
        A[a - 1][b - 1] -= g;
        A[b - 1][a - 1] -= g;
      }
    }
    if (t === 'I') {
      if (a) z[a - 1] -= x;
      if (b) z[b - 1] += x;
    }
    if (t === 'V') {
      const c = n + k++;
      if (a) A[a - 1][c] = A[c][a - 1] = 1;
      if (b) A[b - 1][c] = A[c][b - 1] = -1;
      z[c] = x;
    }
  }
  const s = solve(A, z),
    v = [0, ...s.slice(0, n)];
  k = 0;
  return { v, i: parts.map(([t, a, b, x]) => (t === 'R' ? (v[a] - v[b]) / x : t === 'I' ? x : -s[n + k++])) };
}
