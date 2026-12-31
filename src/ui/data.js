/* Graphs drawn from the running experiment: a small one over the picture and the data lab with several runs. */
import { $, $$, icon, toast, sheet, saveFile } from './dom.js';
import { T, H, num, esc } from '../core/i18n.js';
import * as store from '../core/store.js';
import { Station } from '../core/station.js';
import { q$, fv, id3, whole } from './lab.js';
import { TITLES } from '../locales/heads.js';
export const INK = ['#38d0c4', '#ffb14a', '#8fb4ff', '#ff8a7a', '#c9a6ff', '#a8e06c'];
const N = 240;
/** ticks at 1, 2 or 5 times a power of ten */
export const ticks = (a, b, n) => {
  if (!(b > a)) return [a];
  const s = (b - a) / n,
    p = 10 ** Math.floor(Math.log10(s)),
    k = s / p,
    d = (k < 1.5 ? 1 : k < 3.5 ? 2 : k < 7.5 ? 5 : 10) * p,
    o = [];
  for (let x = Math.ceil(a / d - 1e-9) * d; x <= b + d * 1e-6; x += d) o.push(+x.toPrecision(10));
  return o;
};
const lab = (v) => {
  const a = Math.abs(v);
  return (a >= 1e6 || (a && a < 1e-3) ? v.toExponential(1).replace('e+', 'e') : String(+v.toPrecision(4))).replace('-', '−');
};
/** quantities that can be drawn: every live instrument that is a number, plus time */
export function quantities(m) {
  const u = m.time || ['s', 1],
    i = whole(m, {}),
    s = m.at(0, i),
    out = [{ k: 't', n: m.demo ? ['progress', '进程'] : ['time', '时间'], u: m.demo ? '%' : u[0], f: (st, i2, t, T) => (m.demo ? (T ? (t / T) * 100 : 0) : t / u[1]), d: 3 }];
  m.ins.forEach((g, j) => {
    let v;
    try {
      v = g.f(s, i);
    } catch {}
    if (typeof v === 'number') out.push({ k: 'i' + j, n: g.n, u: g.u || '', f: (st, i2) => g.f(st, i2), d: g.d });
  });
  if (m.tr) out.push({ k: 'tr', n: [m.tr.y[0], m.tr.y[1]], u: m.tr.y[2] || '', f: (st, i2, t) => m.tr.f(t, i2), d: 3 });
  return out;
}
/** the quantity that says most at first sight: the one that changes during the run */
export function telling(m, i, T) {
  const q = quantities(m).slice(1);
  const moves = (g) => {
    const v = [0, 0.13, 0.37, 0.62, 1].map((k) => g.f(m.at(T * k, i), i, T * k, T)).filter(Number.isFinite);
    return v.length > 2 && Math.max(...v) - Math.min(...v) > 1e-9;
  };
  return q.find((g) => g.k === 'tr' && moves(g)) || q.find(moves) || q[0];
}
/** samples of one run, worked out from the same model as the picture */
export function sample(m, i, X, Y, n = N) {
  const T0 = m.valid?.(i) ? 0 : m.dur(i),
    x = [],
    y = [],
    t = [];
  if (!T0) return { x, y, t, T: 0 };
  for (let k = 0; k <= n; k++) {
    const q = (T0 * k) / n,
      s = m.at(q, i);
    t.push(q);
    x.push(X.f(s, i, q, T0));
    y.push(Y.f(s, i, q, T0));
  }
  return { x, y, t, T: T0 };
}
/** a graph on a canvas: touch to read, pinch to zoom, drag to move */
export class Graph {
  constructor(c, o = {}) {
    this.c = c;
    this.o = o;
    this.g = c.getContext('2d');
    this.runs = [];
    this.win = null;
    if (!o.small) this.hands();
  }
  set(d) {
    Object.assign(this, d);
    this.draw();
  }
  range() {
    let x0 = 1e99,
      x1 = -1e99,
      y0 = 1e99,
      y1 = -1e99;
    for (const r of this.runs)
      for (let k = 0; k < r.x.length; k++) {
        const x = r.x[k],
          y = r.y[k];
        if (!Number.isFinite(x) || !Number.isFinite(y)) continue;
        x0 = Math.min(x0, x);
        x1 = Math.max(x1, x);
        y0 = Math.min(y0, y);
        y1 = Math.max(y1, y);
      }
    if (x0 > x1) return [0, 1, 0, 1];
    if (y0 > 0 && y0 < y1 * 0.6) y0 = 0;
    if (y1 < 0 && y1 > y0 * 0.6) y1 = 0;
    if (y1 - y0 < 1e-12) {
      const h = Math.abs(y0) * 0.5 || 1;
      y0 -= h;
      y1 += h;
    }
    if (x1 - x0 < 1e-12) x1 = x0 + 1;
    const p = (y1 - y0) * 0.07;
    return [x0, x1, y0 - (y0 === 0 ? 0 : p), y1 + p];
  }
  size() {
    const r = this.c.getBoundingClientRect(),
      d = Math.min(2.5, devicePixelRatio || 1);
    this.W = Math.max(40, r.width);
    this.Ht = Math.max(40, r.height);
    const w = Math.round(this.W * d),
      h = Math.round(this.Ht * d);
    if (this.c.width !== w || this.c.height !== h) {
      this.c.width = w;
      this.c.height = h;
    }
    this.g.setTransform(d, 0, 0, d, 0, 0);
  }
  draw() {
    this.size();
    const g = this.g,
      s = this.o.small,
      W = this.W,
      Hh = this.Ht,
      L = s ? 40 : 54,
      R = 12,
      Tp = s ? 20 : 26,
      Bt = s ? 20 : 38,
      [x0, x1, y0, y1] = this.win || (this.full = this.range()),
      X = (x) => L + ((x - x0) / (x1 - x0)) * (W - L - R),
      Y = (y) => Hh - Bt - ((y - y0) / (y1 - y0)) * (Hh - Tp - Bt);
    Object.assign(this, { X, Y, L, R, Tp, Bt });
    this.iX = (p) => x0 + ((p - L) / (W - L - R)) * (x1 - x0);
    this.iY = (p) => y0 + ((Hh - Bt - p) / (Hh - Tp - Bt)) * (y1 - y0);
    g.clearRect(0, 0, W, Hh);
    g.font = `${s ? 10 : 12}px system-ui,-apple-system,sans-serif`;
    g.lineWidth = 1;
    g.textBaseline = 'middle';
    g.textAlign = 'right';
    for (const y of ticks(y0, y1, s ? 3 : 5)) {
      g.strokeStyle = y === 0 ? 'rgba(255,255,255,.4)' : 'rgba(255,255,255,.12)';
      g.beginPath();
      g.moveTo(L, Y(y));
      g.lineTo(W - R, Y(y));
      g.stroke();
      g.fillStyle = '#b9c7cb';
      g.fillText(lab(y), L - 6, Y(y));
    }
    g.textAlign = 'center';
    g.textBaseline = 'top';
    for (const x of ticks(x0, x1, s ? 4 : Math.max(3, Math.round(W / 90)))) {
      g.strokeStyle = 'rgba(255,255,255,.09)';
      g.beginPath();
      g.moveTo(X(x), Tp);
      g.lineTo(X(x), Hh - Bt);
      g.stroke();
      g.fillStyle = '#b9c7cb';
      g.fillText(lab(x), Math.min(W - 14, X(x)), Hh - Bt + 5);
    }
    g.save();
    g.beginPath();
    g.rect(L - 1, Tp - 3, W - L - R + 4, Hh - Tp - Bt + 6);
    g.clip();
    for (const r of this.runs) {
      g.strokeStyle = r.c;
      g.fillStyle = r.c;
      g.lineWidth = r.thin ? 1.5 : 2.4;
      g.setLineDash(r.dash ? [5, 5] : []);
      if (r.dots) {
        for (let k = 0; k < r.x.length; k++) {
          g.beginPath();
          g.arc(X(r.x[k]), Y(r.y[k]), 5, 0, 7);
          g.fill();
        }
        continue;
      }
      g.beginPath();
      let pen = false;
      for (let k = 0; k < r.x.length; k++) {
        if (!Number.isFinite(r.x[k]) || !Number.isFinite(r.y[k])) {
          pen = false;
          continue;
        }
        pen ? g.lineTo(X(r.x[k]), Y(r.y[k])) : g.moveTo(X(r.x[k]), Y(r.y[k]));
        pen = true;
      }
      g.stroke();
      if (r.now) {
        g.setLineDash([]);
        g.beginPath();
        g.arc(X(r.now[0]), Y(r.now[1]), s ? 4 : 5.5, 0, 7);
        g.fill();
        g.strokeStyle = '#fff';
        g.lineWidth = 1.5;
        g.stroke();
      }
    }
    g.setLineDash([]);
    if (this.hair != null) {
      g.strokeStyle = 'rgba(255,255,255,.75)';
      g.beginPath();
      g.moveTo(X(this.hair), Tp);
      g.lineTo(X(this.hair), Hh - Bt);
      g.stroke();
      for (const r of this.runs) {
        const p = this.at(r, this.hair);
        if (!p) continue;
        g.fillStyle = '#10181b';
        g.strokeStyle = r.c;
        g.lineWidth = 2.5;
        g.beginPath();
        g.arc(X(p[0]), Y(p[1]), 5, 0, 7);
        g.fill();
        g.stroke();
      }
    }
    g.restore();
    g.fillStyle = '#e8eef0';
    g.textAlign = 'left';
    g.textBaseline = 'top';
    g.fillText(this.yl || '', s ? 6 : 8, s ? 4 : 6);
    if (!s) {
      g.textAlign = 'right';
      g.textBaseline = 'bottom';
      g.fillText(this.xl || '', W - R, Hh - 4);
    }
  }
  /** nearest sample of a run to x */
  at(r, x) {
    let b = -1,
      d = 1e99;
    for (let k = 0; k < r.x.length; k++) {
      const e = Math.abs(r.x[k] - x);
      if (e < d && Number.isFinite(r.y[k])) {
        d = e;
        b = k;
      }
    }
    return b < 0 ? null : [r.x[b], r.y[b], b];
  }
  hands() {
    const c = this.c,
      px = new Map(),
      pos = (e) => {
        const r = c.getBoundingClientRect();
        return [e.clientX - r.left, e.clientY - r.top];
      };
    let two = null,
      moved = 0;
    c.style.touchAction = 'none';
    const lim = (w) => {
        const f = this.full || this.range(),
          sx = f[1] - f[0],
          sy = f[3] - f[2];
        if (w[1] - w[0] >= sx * 0.995 && w[3] - w[2] >= sy * 0.995) return null;
        const o = w.slice();
        for (const [a, b, s] of [
          [0, 1, sx],
          [2, 3, sy],
        ]) {
          let L = Math.min(s, Math.max(s / 60, o[b] - o[a])),
            m = (o[a] + o[b]) / 2;
          m = Math.min(f[b] - L / 2, Math.max(f[a] + L / 2, m));
          o[a] = m - L / 2;
          o[b] = m + L / 2;
        }
        return o;
      },
      now = () => this.win || this.full || this.range();
    c.onpointerdown = (e) => {
      c.setPointerCapture(e.pointerId);
      px.set(e.pointerId, pos(e));
      moved = 0;
      if (px.size === 1) this.read(pos(e));
      if (px.size === 2) {
        const a = [...px.values()];
        two = { d: Math.hypot(a[0][0] - a[1][0], a[0][1] - a[1][1]), w: now().slice(), m: [(a[0][0] + a[1][0]) / 2, (a[0][1] + a[1][1]) / 2] };
      }
    };
    c.onpointermove = (e) => {
      if (!px.has(e.pointerId)) return;
      const p = pos(e),
        q = px.get(e.pointerId);
      px.set(e.pointerId, p);
      moved += Math.hypot(p[0] - q[0], p[1] - q[1]);
      if (px.size === 2 && two) {
        const a = [...px.values()],
          k = two.d / Math.max(20, Math.hypot(a[0][0] - a[1][0], a[0][1] - a[1][1])),
          m = [(a[0][0] + a[1][0]) / 2, (a[0][1] + a[1][1]) / 2],
          w = two.w,
          fx = (two.m[0] - this.L) / (this.W - this.L - this.R),
          fy = (this.Ht - this.Bt - two.m[1]) / (this.Ht - this.Tp - this.Bt),
          sx = (w[1] - w[0]) * k,
          sy = (w[3] - w[2]) * k,
          cx = w[0] + fx * (w[1] - w[0]) - ((m[0] - two.m[0]) / (this.W - this.L - this.R)) * sx,
          cy = w[2] + fy * (w[3] - w[2]) + ((m[1] - two.m[1]) / (this.Ht - this.Tp - this.Bt)) * sy;
        this.win = lim([cx - fx * sx, cx + (1 - fx) * sx, cy - fy * sy, cy + (1 - fy) * sy]);
        this.draw();
      } else if (px.size === 1) {
        if (this.pan && this.win) {
          const w = this.win,
            dx = ((p[0] - q[0]) / (this.W - this.L - this.R)) * (w[1] - w[0]),
            dy = ((p[1] - q[1]) / (this.Ht - this.Tp - this.Bt)) * (w[3] - w[2]);
          this.win = lim([w[0] - dx, w[1] - dx, w[2] + dy, w[3] + dy]);
          this.draw();
        } else this.read(p);
      }
    };
    c.onpointerup = c.onpointercancel = (e) => {
      px.delete(e.pointerId);
      if (px.size < 2) two = null;
    };
    c.ondblclick = () => this.zoom(0);
    c.onwheel = (e) => {
      e.preventDefault();
      this.zoom(Math.exp(e.deltaY * 0.0016), pos(e));
    };
    this.lim = lim;
    this.nowW = now;
  }
  zoom(k, p) {
    if (!k) this.win = null;
    else {
      const w = this.nowW(),
        a = p || [this.X((w[0] + w[1]) / 2), this.Y((w[2] + w[3]) / 2)],
        x = this.iX(a[0]),
        y = this.iY(a[1]);
      this.win = this.lim([x - (x - w[0]) * k, x + (w[1] - x) * k, y - (y - w[2]) * k, y + (w[3] - y) * k]);
    }
    this.draw();
  }
  read(p) {
    const w = this.nowW?.() || this.range();
    this.hair = Math.min(w[1], Math.max(w[0], this.iX(p[0])));
    this.draw();
    this.onread?.(this.hair);
  }
}
/** the small graph over the picture; it follows the experiment clock */
export class LiveGraph extends Graph {
  show(L) {
    const m = L.m,
      key = m.id + JSON.stringify(L.st.i) + (L.B ? JSON.stringify(L.B.i) : '') + T(['e', 'z']);
    if (this.c.hidden) return;
    if (key !== this.key) {
      this.key = key;
      if (L.st.err) return this.set({ runs: [] });
      const Q = quantities(m),
        X = Q[0],
        Y = telling(m, L.st.i, L.st.T);
      this.Q = [X, Y];
      this.base = [
        { ...sample(m, L.st.i, X, Y), c: INK[0], st: L.st },
        ...(L.B && !L.B.err ? [{ ...sample(m, L.B.i, X, Y), c: INK[1], st: L.B }] : []),
      ];
      this.yl = `${T(Y.n)}${Y.u ? ` (${Y.u})` : ''}`;
      this.c.setAttribute('aria-label', `${this.yl}, ${T(X.n)}`);
    }
    for (const r of this.base || []) {
      const s = r.st,
        q = s.state();
      r.now = [this.Q[0].f(q, s.i, s.t, s.T), this.Q[1].f(q, s.i, s.t, s.T)];
    }
    this.runs = this.base || [];
    this.draw();
  }
}
/** the data lab: any quantity against any other, several runs, touch reading, CSV */
export function dataLab(L) {
  const m = L.m,
    Q = quantities(m),
    c = store.card(L.id),
    q = q$(m);
  let X = Q[0],
    Y = telling(m, L.st.i, L.st.T || 1),
    mode = 'run';
  const runs = [];
  const add = (i, n) => {
    const w = whole(m, i),
      k = JSON.stringify(w);
    if (!runs.some((r) => r.k === k)) runs.push({ i: w, k, n, on: runs.length < 3 });
  };
  add(L.st.i, ['now', '当前']);
  if (L.B) add(L.B.i, ['B', 'B']);
  for (const r of [...c.recs].reverse()) if (runs.length < 6) add(r.i, null);
  const name = (r) => {
    const d = m.p.filter((p) => !p.view && (p === q || r.i[p.k] !== p.v)).slice(0, 3);
    return d.map((p) => fv(p, r.i[p.k])).join(' · ');
  };
  const opt = (sel) => Q.map((g) => `<option value="${g.k}"${g.k === sel.k ? ' selected' : ''}>${esc(T(g.n))}${g.u ? ` (${esc(g.u)})` : ''}</option>`).join('');
  const s = sheet(
    `<header><h2>${H(['Data lab', '数据实验室'])} <small>${id3(L.id)} ${H(TITLES[L.id])}</small></h2><button class="ib" data-close aria-label="${T(['Close', '关闭'])}">${icon('x')}</button></header>
    <div class="seg" role="group" aria-label="${T(['Kind of graph', '图表类型'])}"><button data-mode="run" aria-pressed="true">${H(['During the run', '运行过程'])}</button><button data-mode="set" aria-pressed="false">${H(['Reading against setting', '读数与设置'])}</button></div>
    <div class="axes"><label><span>${H(['Up', '纵轴'])}</span><select data-ax="Y">${opt(Y)}</select></label><label><span>${H(['Across', '横轴'])}</span><select data-ax="X">${opt(X)}</select></label></div>
    <div class="gbox"><canvas class="graph" role="img" tabindex="0"></canvas><div class="zoom"><button class="ib" data-z="in" aria-label="${T(['Zoom in', '放大'])}">+</button><button class="ib" data-z="out" aria-label="${T(['Zoom out', '缩小'])}">−</button><button class="ib" data-z="pan" aria-pressed="false" aria-label="${T(['Drag to move the graph', '拖动平移'])}">${icon('focus', 18)}</button><button class="ib" data-z="all" aria-label="${T(['Show all', '显示全部'])}">${icon('full', 18)}</button></div></div>
    <div class="runs"></div><div class="tw val"></div><div class="row"><button class="go" data-csv>${H(['Save as CSV', '保存为CSV'])}</button><button class="ln" data-keep>${H(['Keep this point in my notebook', '把这个点记入笔记'])}</button></div>`,
    { cls: 'tall data', label: T(['Data lab', '数据实验室']) },
  );
  L.clk.pause();
  L.redrawTransport();
  const G = new Graph($('.graph', s.d)),
    fill = () => {
      const setMode = mode === 'set',
        show = [];
      if (setMode) {
        const list = c.recs.map((r) => ({ i: whole(m, r.i), r: r.r })),
          base = whole(m, L.st.i),
          p = [[], []];
        for (let k = 0; k <= 60; k++) {
          let x = q.min + ((q.max - q.min) * k) / 60;
          if (q.int || q.opts) x = Math.round(x);
          const i = { ...base, [q.k]: x };
          if (m.valid?.(i)) continue;
          p[0].push(x);
          p[1].push(m.read(i));
        }
        show.push({ x: p[0], y: p[1], c: INK[2], dash: 1, thin: 1, n: ['model at these settings', '当前设置的模型'] });
        if (list.length) show.push({ x: list.map((r) => r.i[q.k]), y: list.map((r) => r.r), c: INK[1], dots: 1, n: ['your readings', '你的读数'] });
        G.xl = `${T(q.n)}${q.u ? ` (${q.u})` : ''}`;
        G.yl = `${T(m.out.n)}${m.out.u ? ` (${m.out.u})` : ''}`;
      } else {
        runs.forEach((r, k) => {
          if (r.on) show.push({ ...sample(m, r.i, X, Y), c: INK[k], n: r.n, run: r });
        });
        G.xl = `${T(X.n)}${X.u ? ` (${X.u})` : ''}`;
        G.yl = `${T(Y.n)}${Y.u ? ` (${Y.u})` : ''}`;
      }
      $('.axes', s.d).hidden = setMode;
      $('.runs', s.d).innerHTML = setMode
        ? show.map((r) => `<span class="chip"><i style="--c:${r.c}"></i>${H(r.n)}</span>`).join('')
        : runs.map((r, k) => `<label class="chip"><input type="checkbox" data-run="${k}"${r.on ? ' checked' : ''}><i style="--c:${INK[k]}"></i>${r.n ? H(r.n) + ' ' : ''}${esc(name(r))}</label>`).join('');
      G.hair = null;
      G.set({ runs: show, win: null });
      $('.graph', s.d).setAttribute('aria-label', `${G.yl}, ${G.xl}`);
      vals();
    },
    vals = () => {
      const setMode = mode === 'set',
        dX = setMode ? 3 : X.d,
        v = $('.val', s.d);
      if (G.hair == null) {
        v.innerHTML = `<p class="sub">${H(['Touch the graph to read a point. Pinch to zoom.', '触摸图表读取数值，双指缩放。'])}</p>`;
        return;
      }
      v.innerHTML = `<table><thead><tr><th></th><th>${esc(G.xl)}</th><th>${esc(G.yl)}</th></tr></thead><tbody>${G.runs
        .map((r) => {
          const p = G.at(r, G.hair);
          return p ? `<tr><td><i class="dot" style="--c:${r.c}"></i></td><td>${num(p[0], Math.max(2, dX))}</td><td>${num(p[1], Math.max(2, setMode ? m.out.d : Y.d))}</td></tr>` : '';
        })
        .join('')}</tbody></table>`;
    };
  G.onread = vals;
  const ro = new ResizeObserver(() => G.draw());
  ro.observe($('.graph', s.d));
  s.d.addEventListener('change', (e) => {
    const d = e.target.dataset;
    if (d.ax) {
      const g = Q.find((q2) => q2.k === e.target.value);
      d.ax === 'X' ? (X = g) : (Y = g);
      fill();
    }
    if (d.run !== undefined) {
      runs[+d.run].on = e.target.checked;
      fill();
    }
  });
  $('.graph', s.d).addEventListener('keydown', (e) => {
    const w = G.nowW(),
      st = (w[1] - w[0]) / 60;
    if (!/^Arrow(Left|Right)$/.test(e.key)) return;
    e.preventDefault();
    G.hair = Math.min(w[1], Math.max(w[0], (G.hair ?? w[0]) + (e.key === 'ArrowLeft' ? -st : st)));
    G.draw();
    vals();
  });
  s.d.addEventListener('click', async (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    const d = b.dataset;
    if (d.mode) {
      mode = d.mode;
      $$('[data-mode]', s.d).forEach((x) => x.setAttribute('aria-pressed', x.dataset.mode === mode));
      fill();
    }
    if (d.z === 'in') G.zoom(1 / 1.6);
    if (d.z === 'out') G.zoom(1.6);
    if (d.z === 'all') G.zoom(0);
    if (d.z === 'pan') {
      G.pan = !G.pan;
      b.setAttribute('aria-pressed', G.pan);
    }
    if ('csv' in d) {
      try {
        await saveFile(`physics-lab-360-${id3(L.id)}.csv`, csv(m, runs.filter((r) => r.on)), 'text/csv;charset=utf-8');
      } catch {
        toast(H(['Saving files isn’t possible here.', '这里无法保存文件。']));
      }
    }
    if ('keep' in d) {
      const t = G.hair == null || mode === 'set' ? null : G.at(G.runs[0], G.hair)?.[2],
        r = G.runs[0];
      if (t == null || !r?.run) return toast(H(['Touch the graph first.', '请先触摸图表。']));
      c.snaps.push({ i: { ...r.run.i }, t: r.t[t], when: Date.now() });
      if (c.snaps.length > 12) c.snaps.shift();
      c.when = Date.now();
      store.save();
      toast(H(['In your notebook.', '已记入笔记。']));
    }
  });
  const obs = new MutationObserver(() => {
    if (!s.d.isConnected) {
      ro.disconnect();
      obs.disconnect();
    }
  });
  obs.observe(document.body, { childList: true });
  fill();
}
/** every instrument of every run, 241 rows each, with the settings above */
export function csv(m, runs) {
  const Q = quantities(m),
    cell = (s) => (/[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s),
    out = [[`Physics Lab 360`, id3(m.id), TITLES[m.id][0], TITLES[m.id][1]].map(cell).join(',')];
  for (const r of runs) {
    out.push('', cell(`Settings: ${m.p.filter((p) => !p.view).map((p) => `${p.n[0]} ${p.opts ? p.opts[r.i[p.k]][0] : r.i[p.k] + (p.u ? ' ' + p.u : '')}`).join('; ')}`));
    if (!m.valid?.(r.i)) out.push(cell(`${m.out.n[0]}: ${m.read(r.i)} ${m.out.u}`));
    out.push(Q.map((g) => cell(g.n[0] + (g.u ? ` (${g.u})` : ''))).join(','));
    const T0 = m.valid?.(r.i) ? 0 : m.dur(r.i);
    for (let k = 0; T0 && k <= N; k++) {
      const t = (T0 * k) / N,
        s = m.at(t, r.i);
      out.push(
        Q.map((g) => {
          const v = g.f(s, r.i, t, T0);
          return Number.isFinite(v) ? +v.toPrecision(8) : '';
        }).join(','),
      );
    }
  }
  return '\ufeff' + out.join('\n');
}
