/* Charts are SVG drawn from recorded runs and model traces. */
import { H, T, num, esc } from './i18n.js';
const nice = (a, b, n = 4) => {
  if (!(b > a)) {
    b = a + 1;
  }
  const s = (b - a) / n,
    p = 10 ** Math.floor(Math.log10(s)),
    k = s / p,
    d = (k < 1.5 ? 1 : k < 3.5 ? 2 : k < 7.5 ? 5 : 10) * p,
    o = [];
  for (let x = Math.ceil(a / d - 1e-9) * d; x <= b + d * 1e-6; x += d) o.push(+x.toPrecision(10));
  return o;
};
const lab = (v) => (Math.abs(v) >= 1e4 ? v / 1000 + 'k' : String(+v.toPrecision(4)).replace('-', '−'));
/** o: {x:[en,zh,unit], y:[en,zh,unit], lines:[{p:[[x,y]], c, dash, name}], dots:[{x,y,c,t}], zero} */
export function plot(o, W = 340, Ht = 190) {
  const L = 46,
    R = 10,
    Tp = 12,
    Bt = 34,
    pts = [...o.lines.flatMap((l) => l.p), ...(o.dots || []).map((d) => [d.x, d.y])].filter((p) => Number.isFinite(p[0]) && Number.isFinite(p[1]));
  if (!pts.length) return '';
  let x0 = Math.min(...pts.map((p) => p[0])),
    x1 = Math.max(...pts.map((p) => p[0])),
    y0 = Math.min(0, ...pts.map((p) => p[1])),
    y1 = Math.max(...pts.map((p) => p[1]), y0 + 1e-9);
  if (x0 > 0 && x0 < x1 * 0.5) x0 = 0;
  if (x1 === x0) x1 = x0 + 1;
  y1 += (y1 - y0) * 0.06;
  const X = (x) => L + ((x - x0) / (x1 - x0)) * (W - L - R),
    Y = (y) => Ht - Bt - ((y - y0) / (y1 - y0)) * (Ht - Tp - Bt);
  const g =
    nice(y0, y1)
      .map(
        (y) =>
          `<line x1="${L}" x2="${W - R}" y1="${Y(y).toFixed(1)}" y2="${Y(y).toFixed(1)}" class="gr${y === 0 ? ' ax' : ''}"/><text x="${L - 6}" y="${(Y(y) + 4).toFixed(1)}" text-anchor="end">${lab(y)}</text>`,
      )
      .join('') +
    nice(x0, x1, 5)
      .map((x) => `<text x="${X(x).toFixed(1)}" y="${Ht - Bt + 15}" text-anchor="middle">${lab(x)}</text>`)
      .join('');
  const ln = o.lines
      .map(
        (l) =>
          `<polyline points="${l.p
            .filter((p) => Number.isFinite(p[1]))
            .map((p) => X(p[0]).toFixed(1) + ',' + Y(p[1]).toFixed(1))
            .join(' ')}" class="ln ${l.c}"${l.dash ? ' stroke-dasharray="5 4"' : ''}/>`,
      )
      .join(''),
    dt = (o.dots || [])
      .map(
        (d) =>
          `<circle cx="${X(d.x).toFixed(1)}" cy="${Y(d.y).toFixed(1)}" r="5.5" class="dt ${d.c}"/>${d.t ? `<text x="${Math.min(W - 24, Math.max(L + 18, X(d.x))).toFixed(1)}" y="${Math.max(11, Y(d.y) - 10).toFixed(1)}" text-anchor="middle" class="dl">${esc(d.t)}</text>` : ''}`,
      )
      .join('');
  const nm = o.lines
    .filter((l) => l.name)
    .map((l) => `<span class="k ${l.c}${l.dash ? ' da' : ''}">${H(l.name)}</span>`)
    .join('');
  const ax = (a) => T([a[0], a[1]]) + (a[2] ? ` (${a[2]})` : '');
  return `<figure class="plot"><figcaption>${esc(ax(o.y))}</figcaption><svg viewBox="0 0 ${W} ${Ht}" role="img" aria-label="${esc(ax(o.y))} – ${esc(ax(o.x))}">${g}${ln}${dt}<text x="${(L + W - R) / 2}" y="${Ht - 3}" text-anchor="middle" class="xl">${esc(ax(o.x))}</text></svg>${nm ? `<div class="keys">${nm}</div>` : ''}</figure>`;
}
/** time (or path) trace of a model for given inputs */
export function trace(m, i, T, g) {
  const p = [],
    f = g ? m.tr.g : m.tr.f;
  for (let k = 0; k <= 80; k++) {
    const t = (T * k) / 80;
    p.push([m.tr.X ? m.tr.X(t, i) : t, f(t, i)]);
  }
  return p;
}
