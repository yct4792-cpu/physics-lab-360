/* Every production model against the separate reference module: A, B, three or more other valid inputs, a boundary probe, and state checks.  node tests/numeric.mjs [world ...] */
import { createRequire } from 'module'; import fs from 'fs';
const { cases } = createRequire(import.meta.url)('./reference/reference.cjs'); const { Station } = await import('../src/core/station.js');
const want = process.argv.slice(2).map(Number), rows = []; let bad = 0;
for (let w = 1; w <= 10; w++) {
  if (want.length && !want.includes(w)) continue; const f = new URL(`../src/cases/m${String(w).padStart(2, '0')}.js`, import.meta.url); if (!fs.existsSync(f)) continue;
  for (const m of (await import(f)).default) {
    const ref = cases[m.id - 1], [A, B] = ref[4], q = m.p[0], fx = ref[6], fail = []; const ab = q.ab || [];
    if (ab[0] !== A || ab[1] !== B) fail.push(`presets ${ab} not ${A},${B}`); if (q.v !== A) fail.push('default is not A');
    if (m.p.length < 2) fail.push('no second input'); const lo = Math.min(A, B), hi = Math.max(A, B);
    const xs = [A, B, lo + (hi - lo) * .25, lo + (hi - lo) * .5, lo + (hi - lo) * .8, q.max, q.min].map(x => q.int ? Math.round(x) : +x.toFixed(6)); let worst = 0; const got = [];
    for (const [n, x] of xs.entries()) {
      const s = new Station(m).setInputs({ [q.k]: x }); if (s.err) { got.push([x, 'refused']); if (n < 5) fail.push('refused ' + x); continue; }
      if (n >= 5 && m.refOnly && !m.refOnly(x)) { got.push([x, 'outside reference']); if (!Number.isFinite(s.result)) fail.push('nonfinite edge ' + x); continue; }
      const before = JSON.stringify(s.i); s.play(); let k = 0; while (s.on && k++ < 1e5) s.step(1 / 30); const r = s.read(), e = fx(x), tol = Math.max(1e-5, Math.abs(e) * 1e-3);
      if (r === null || !Number.isFinite(r) || Math.abs(r - e) > tol) fail.push(`x=${x} got ${r} want ${e}`); worst = Math.max(worst, Math.abs(r - e) / tol); got.push([x, r]);
      if (JSON.stringify(s.i) !== before) fail.push('inputs changed by running');
      const st = JSON.stringify(s.state(s.T * .37)); s.seek(0); s.seek(s.T); s.state(); s.seek(s.T * .37); if (JSON.stringify(s.state()) !== st) fail.push('scrubbing is not repeatable');
      for (const t of [0, s.T * .5, s.T]) for (const g of m.ins) { const v = g.f(s.state(t), s.i); if (typeof v !== 'string' && !Number.isFinite(v)) fail.push(`instrument ${g.n[0]} not finite at ${t}`); }
      if (m.tr) for (const t of [0, s.T * .5, s.T]) if (!Number.isFinite(m.tr.f(t, s.i))) fail.push('trace not finite');
    }
    for (const x of m.p.slice(1)) for (const v of [x.min, x.max]) { const s = new Station(m).setInputs({ [x.k]: v }); if (!s.err) { if (!Number.isFinite(s.result)) fail.push(`${x.k}=${v} gives ${s.result}`); if (!(s.T > 0)) fail.push(`${x.k}=${v} has no run`); if (x.view && s.result !== new Station(m).result) fail.push('view input changed the reading'); JSON.stringify(s.state(s.T / 2)); } }
    { const s = new Station(m); s.setInputs({ [q.k]: NaN }).setInputs({ [q.k]: 1e99 }); if (!s.err && !Number.isFinite(s.result)) fail.push('bad input not contained'); const a = new Station(m), b = new Station(m); a.setInputs({ [q.k]: B }); if (b.i[q.k] !== A) fail.push('state leaks between stations'); if (new Station(m).read() !== null) fail.push('reading before the run'); }
    if (fail.length) bad++; rows.push({ id: m.id, title: ref[1], ok: !fail.length, worst: +worst.toFixed(4), unit: ref[5], got, fail }); console.log(String(m.id).padStart(3, '0'), fail.length ? 'FAIL ' + [...new Set(fail)].join('; ') : 'ok', 'worst/tol', worst.toFixed(4));
  }
}
const inv = await import('./invariants.mjs').then(x => x.run(want)).catch(e => e.code === 'ERR_MODULE_NOT_FOUND' ? [] : [{ name: 'invariants', ok: false, note: e.stack }]);
for (const v of inv) { console.log(v.ok ? 'ok  ' : 'FAIL', v.name, v.note || ''); if (!v.ok) bad++; }
if (!want.length) { fs.mkdirSync('tests/results', { recursive: true }); fs.writeFileSync('tests/results/numeric.json', JSON.stringify({ when: new Date().toISOString(), node: process.version, pass: rows.filter(r => r.ok).length, total: rows.length, rows, invariants: inv }, null, 1)); }
console.log(`${rows.filter(r => r.ok).length}/${rows.length} models pass, ${inv.filter(v => v.ok).length}/${inv.length} invariants pass`); process.exit(bad ? 1 : 0);
