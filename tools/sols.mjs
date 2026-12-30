/* Works out one slider answer for every challenge from the model itself, and checks lessons for missing parts. Writes src/locales/sols.js */
import fs from 'fs'; const { Station } = await import('../src/core/station.js'); const SRC = (await import('../src/locales/sources.js')).default, GL = (await import('../src/locales/glossary.js')).default;
const out = {}, bad = []; let n = 0;
for (let w = 1; w <= 10; w++) { const k = String(w).padStart(2, '0'), M = (await import(`../src/cases/m${k}.js`)).default, L = (await import(`../src/locales/c${k}.js`)).default;
  for (const m of M) { const x = L[m.id], e = s => bad.push(m.id + ' ' + s); if (!x) { e('no lesson'); continue; } n++;
    for (const f of ['q', 'cue', 'mis', 'hint', 'why', 'd', 'v', 'lim']) if (!(Array.isArray(x[f]) && x[f].length === 2 && x[f].every(s => s && s.trim()))) e('missing ' + f); if (x.e?.length !== 3) e('engineer layer'); if (x.o?.length !== 3 || x.o.some(o => o.length !== 3) || !(x.a in x.o)) e('answers');
    for (const s of x.s) if (!SRC[s]) e('source ' + s); for (const g of x.g) if (!GL[g]) e('glossary ' + g); if (!x.s.length || !x.g.length) e('no source or glossary');
    const c = x.ch, p = m.p.find(p => p.k === c.adj); if (!p) { e('challenge input'); continue; } const tol = Math.max(Math.abs(c.to) * (c.tol || .02), .6 * 10 ** -m.out.d); let best = null; const N = Math.round((p.max - p.min) / p.step);
    for (let j = 0; j <= N; j++) { const v = +(p.min + j * p.step).toFixed(6), s = new Station(m).setInputs({ ...(c.set || {}), [c.adj]: v }); if (s.err) continue; const d = Math.abs(s.result - c.to); if (!best || d < best[1]) best = [v, d, s.result]; }
    if (!best || best[1] > tol) e(`challenge ${c.to} unreachable, best ${best}`); if (p.ab?.includes(best?.[0])) e('challenge repeats A or B'); if (c.sol !== undefined) { const s = new Station(m).setInputs({ ...(c.set || {}), [c.adj]: c.sol }); if (Math.abs(s.result - c.to) > tol) e('stated sol wrong ' + s.result); }
    out[m.id] = c.sol ?? best?.[0]; } }
fs.writeFileSync('src/locales/sols.js', '/* made by tools/sols.mjs: one slider value that solves each challenge */\nexport default ' + JSON.stringify(out) + ';\n'); console.log(n, 'lessons,', bad.length ? 'PROBLEMS\n' + bad.join('\n') : 'all complete, every challenge can be solved'); process.exit(bad.length ? 1 : 0);
