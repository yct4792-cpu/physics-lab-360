/* Offline copy. The page itself is asked from the network first, so an update shows at once.
   Everything with a version in its address (?v=) never changes and is served from the device. Pictures are served from the device and renewed quietly.
   The shell is stored at the first visit, a gallery when it is first opened, all ten from Settings. */
const V = 'pl360-cdc013d8',
  PICS = '2', /* change when the pictures change, so that old ones are not carried over */
  SHELL = ["./", "index.html", "app.css?v=16e5c523", "app.js?v=16e5c523", "manifest.webmanifest", "icon-192.png"];
self.addEventListener('install', (e) =>
  e.waitUntil(
    caches
      .open(V)
      .then((c) => c.put('./pics-set', new Response(PICS)).then(() => c.addAll(SHELL)))
      .then(() => self.skipWaiting()),
  ),
);
self.addEventListener('activate', (e) =>
  e.waitUntil(
    (async () => {
      const now = await caches.open(V);
      for (const n of await caches.keys()) {
        if (!n.startsWith('pl360-') || n === V) continue;
        /* carry over what is still valid, so an update does not empty the offline copy */
        const old = await caches.open(n),
          same = (await (await old.match('./pics-set'))?.text()) === PICS;
        for (const q of await old.keys()) if ((/\/galleries\//.test(q.url) || (same && /\/pics\//.test(q.url))) && !(await now.match(q))) await now.put(q, await old.match(q));
        await caches.delete(n);
      }
      await self.clients.claim();
    })(),
  ),
);
const keep = async (q, r) => {
  if (r.ok) (await caches.open(V)).put(q, r.clone());
  return r;
};
self.addEventListener('fetch', (e) => {
  const q = e.request,
    u = new URL(q.url);
  if (q.method !== 'GET' || u.origin !== location.origin) return;
  if (q.mode === 'navigate') return e.respondWith(fetch(q.url, { cache: 'no-cache' }).then((r) => keep('./', r)).catch(() => caches.match('./')));
  if (u.searchParams.has('v')) return e.respondWith(caches.match(q).then((r) => r || fetch(q).then((n) => keep(q, n))));
  if (/\/pics\//.test(u.pathname))
    return e.respondWith(
      caches.match(q).then((r) => {
        const n = fetch(q).then((x) => keep(q, x));
        if (!r) return n;
        n.catch(() => {});
        return r;
      }),
    );
  e.respondWith(
    fetch(q)
      .then((r) => keep(q, r))
      .catch(() => caches.match(q, { ignoreSearch: true }).then((r) => r || Response.error())),
  );
});
