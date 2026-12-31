/* Playback speed, always stated against physical time.
   There is one source for the number on the speed button, the note under the picture and the clock:
     real    1× means one second of physics per second on your watch
     scaled  physics far too fast or slow to watch (light, echoes, batteries): steps around a base such as 1/50×
     demo    no natural clock (a static reading that is acted out): steps of the demonstration itself */
export const STEPS = [0.1, 0.25, 0.5, 1, 2];
const nearest = (list, x) => list.reduce((a, b) => (Math.abs(Math.log(b / x)) < Math.abs(Math.log(a / x)) ? b : a));
/** 1, 2 or 5 times a power of ten */
export const nice = (x) => {
  const p = 10 ** Math.floor(Math.log10(x));
  return nearest([1, 2, 5, 10], x / p) * p;
};
const want = (m, i) => (typeof m.rate === 'function' ? m.rate(i) : m.rate || 1);
const base0 = (m) => Object.fromEntries(m.p.map((q) => [q.k, q.v]));
/** what kind of clock this model has; depends on the model only, never on the current inputs */
export function kindOf(m) {
  if (m.demo) return 'demo';
  const r = want(m, base0(m));
  return !m.time && r >= 0.12 && r <= 5.5 ? 'real' : 'scaled';
}
/* A and B play at the same speed, so a longer run also looks longer. Only a run too long or too short to watch moves off it. */
const LONG = 15,
  SHORT = 0.7;
const fair = (m, i) => {
  const q = m.p[0],
    b = base0(m);
  if (!q.ab || typeof m.rate !== 'function') return want(m, i);
  const [x, y] = q.ab.map((v) => want(m, { ...b, [q.k]: v }));
  return Math.sqrt(x * y);
};
/** speeds on offer for these inputs, and the one to start with. T: length of the run in physical seconds */
export function paceOf(m, i, T = 0) {
  const kind = kindOf(m);
  if (kind === 'demo') return { kind, options: STEPS, def: 1 };
  if (kind === 'real') {
    const all = [...STEPS, 5];
    let k = all.indexOf(nearest(all, fair(m, i)));
    while (T / all[k] > (m.long || LONG) && k < all.length - 1) k++;
    while (T / all[k] < SHORT && k > 0) k--;
    return { kind, options: all[k] === 5 || T > 20 ? all : STEPS, def: all[k] };
  }
  let b = nice(fair(m, i));
  while (T / b > LONG) b = nice(b * 2.1);
  while (T && T / b < SHORT) b = nice(b / 2.1);
  const r = (x) => +x.toPrecision(3);
  return { kind, options: STEPS.map((s) => r(b * s)), def: r(b) };
}
const big = (x) =>
  x >= 1e6 ? [x >= 1e9 ? `${+(x / 1e9).toPrecision(2)} billion` : `${+(x / 1e6).toPrecision(2)} million`, x >= 1e8 ? `${+(x / 1e8).toPrecision(2)}亿` : `${+(x / 1e4).toPrecision(3)}万`] : [Math.round(x).toLocaleString('en-US'), Math.round(x).toLocaleString('en-US')];
/** short form for the button: 0.5×, 3,600×, 1/50× */
export function speedLabel(v) {
  if (v >= 0.1) return (v >= 100 ? Math.round(v).toLocaleString('en-US') : +v.toPrecision(3)) + '×';
  const n = 1 / v;
  return n >= 1e6 ? '1/' + +(n / 1e6).toPrecision(2) + 'M×' : '1/' + Math.round(n).toLocaleString('en-US') + '×';
}
/** one plain sentence for the same number */
export function speedNote(kind, v) {
  if (kind === 'demo') return v === 1 ? ['Demonstration', '演示动作'] : [`Demonstration at ${speedLabel(v)}`, `演示动作 ${speedLabel(v)}`];
  if (Math.abs(v - 1) < 1e-9) return ['Real time', '真实时间'];
  const [e, z] = big(v < 1 ? 1 / v : v);
  return v < 1 ? [`Slow motion, ${v >= 0.1 ? speedLabel(v) + ' real time' : e + ' times slower'}`, `慢动作，${v >= 0.1 ? '真实速度的' + speedLabel(v) : '慢' + z + '倍'}`] : [`Sped up ${e} times`, `加快${z}倍`];
}
