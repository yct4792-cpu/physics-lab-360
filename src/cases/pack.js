/* The ten galleries, loaded when they are needed. Each is one plain script, so the app also works from a folder without a server. */
export const MODELS = {},
  RIGS = {},
  TEXT = {},
  XRAY = {}; /* what the X-ray view shows, and whether it is calculated or an illustration */
export const WORLD_OF = (id) => Math.ceil(id / 10);
const jobs = {},
  ready = new Set();
export const have = (w) => ready.has(w);
export const all = () => Array.from({ length: 10 }, (_, k) => k + 1);
globalThis.PLG = (w, g) => {
  for (const m of g.m) MODELS[m.id] = m;
  Object.assign(RIGS, g.r);
  for (const k in g.c) {
    TEXT[k] = g.c[k];
    TEXT[k].ch.sol = g.s[k];
  }
  Object.assign(XRAY, g.x || {});
  ready.add(w);
};
/** resolves when gallery w is ready; a failed download can be tried again */
export function need(w) {
  if (ready.has(w)) return Promise.resolve();
  if (jobs[w]) return jobs[w];
  const n = 'g' + String(w).padStart(2, '0') + '.js',
    v = globalThis.PLV?.[n];
  return (jobs[w] = new Promise((ok, no) => {
    const s = document.createElement('script');
    s.src = `galleries/${n}${v ? '?v=' + v : ''}`;
    s.async = true;
    const stop = setTimeout(() => fail(new Error('timeout')), 25000);
    const fail = (e) => {
      clearTimeout(stop);
      s.remove();
      delete jobs[w];
      no(e);
    };
    s.onload = () => {
      clearTimeout(stop);
      ready.has(w) ? ok() : fail(new Error('incomplete'));
    };
    s.onerror = () => fail(new Error('network'));
    document.head.append(s);
  }));
}
/** fetch the next gallery while nothing else is going on */
export const later = (w) => (w >= 1 && w <= 10 && !ready.has(w) ? (globalThis.requestIdleCallback || ((f) => setTimeout(f, 1200)))(() => need(w).catch(() => {})) : 0);
