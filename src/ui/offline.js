/* Which galleries are kept on this device, and fetching the rest on request. */
import { all } from '../cases/pack.js';
const file = (w) => `galleries/g${String(w).padStart(2, '0')}.js`;
const url = (w) => {
  const v = globalThis.PLV?.[file(w).slice(10)];
  return new URL(file(w) + (v ? '?v=' + v : ''), location.href).href;
};
const works = () => 'caches' in window && !!navigator.serviceWorker?.controller;
/** set of gallery numbers that open without internet, or null when this copy can't know */
export async function stored() {
  if (location.protocol === 'file:') return new Set(all());
  if (!works()) return null;
  const out = new Set();
  await Promise.all(all().map(async (w) => ((await caches.match(url(w))) ? out.add(w) : 0)));
  return out;
}
/** keeps everything on the device; onstep(done, of) after each part */
export async function keepAll(onstep) {
  if (!works()) throw new Error('no service worker');
  const pics = Array.from({ length: 100 }, (_, k) => `pics/${String(k + 1).padStart(3, '0')}.webp`).concat('pics/atlas.webp'),
    list = [...all().map(url), ...pics.map((p) => new URL(p, location.href).href)];
  let n = 0;
  const work = async () => {
    for (let u; (u = list.shift()); ) {
      const r = (await caches.match(u)) || (await fetch(u));
      if (!r.ok) throw new Error('HTTP ' + r.status);
      onstep(++n, all().length + pics.length);
    }
  };
  await Promise.all([work(), work(), work(), work()]);
}
