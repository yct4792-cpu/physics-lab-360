/* The clock, the speed labels, the quality control, saved data and the words. No browser needed.
   node tests/engine.mjs   → tests/results/engine.json
   The eight worked examples below are typed out here from textbook formulas; nothing is imported from the experiments to get the expected value. */
import fs from 'fs';
import { MODELS } from '../src/cases/index.js';
import { TEXT } from '../src/locales/index.js';
import XRAY from '../src/locales/xray.js';
import { Station } from '../src/core/station.js';
import { Pair } from '../src/core/pair.js';
import { Loop, PAUSE_GAP } from '../src/core/loop.js';
import { STEPS, speedLabel, speedNote, kindOf } from '../src/core/pace.js';
import { Governor, LADDER } from '../src/core/governor.js';
import { TITLES, MORE, WORLDS } from '../src/locales/heads.js';
const out = [],
  must = (c, m) => {
    if (!c) throw new Error(m);
  },
  near = (a, b, tol, m) => must(Math.abs(a - b) <= tol, `${m}: ${a} is not ${b} within ${tol}`);
const test = (n, f, group = 'engine') => {
  try {
    const note = f() || '';
    out.push({ group, name: n, ok: true, note });
    console.log('ok  ', n, note);
  } catch (e) {
    out.push({ group, name: n, ok: false, note: e.message });
    console.log('FAIL', n, e.message);
  }
};
const ALL = Array.from({ length: 100 }, (_, k) => k + 1),
  st = (id, i = {}) => new Station(MODELS[id]).setInputs(i),
  run = (s, hz) => {
    s.t = 0;
    s.play();
    let n = 0;
    while (s.on && n < 1e6) {
      s.step(typeof hz === 'function' ? hz(n) : 1 / hz);
      n++;
    }
    return s;
  };
/* ---- the eight worked examples of the brief ---- */
const g = 9.81;
test('two masses land together in vacuum', () => {
  for (const m of [0.5, 1, 5, 20]) {
    const s = st(1, { m, rho: 0 });
    let a = 0,
      b = 0;
    for (let k = 0; k <= 4000; k++) {
      const q = s.state((s.T * k) / 4000);
      if (q.lb && !a) a = k;
      if (q.lf && !b) b = k;
    }
    must(a === b && a > 0, `mass ${m}: brass at step ${a}, foam at step ${b}`);
  }
}, 'physics');
test('a 5 m drop takes 1.00964 s', () => {
  const s = st(33, {}),
    t = Math.sqrt((2 * 5) / g);
  near(t, 1.00964, 5e-6, 'formula');
  /* the same fall in the drop experiment: scale from its own clearance */
  const h = 4.905,
    r = st(1, { rho: 0, h }).result * Math.sqrt(5 / h);
  near(r, 1.00964, 5e-6, 'drop experiment scaled to 5 m');
  void s;
  return r.toFixed(5) + ' s';
}, 'physics');
test('a 1 m pendulum swings in about 2.006 s', () => {
  const r = st(51, { L: 1, a: 3 }).result;
  near(r, 2 * Math.PI * Math.sqrt(1 / g), 0.001, 'period');
  return r.toFixed(4) + ' s at 3°, small-angle formula ' + (2 * Math.PI * Math.sqrt(1 / g)).toFixed(4) + ' s';
}, 'physics');
test('four times the length doubles the period', () => {
  const a = st(51, { L: 0.25 }).result,
    b = st(51, { L: 1 }).result;
  near(b / a, 2, 1e-4, 'ratio');
  return 'ratio ' + (b / a).toFixed(5);
}, 'physics');
test('10 Ω at 5 V carries 0.5 A', () => {
  /* the board itself starts at 50 Ω to protect its parts; the model is asked directly for 10 Ω */
  near(MODELS[71].read({ V: 5, R: 10 }) / 1000, 0.5, 1e-9, '10 Ω');
  for (const V of [1, 5, 9]) for (const R of [50, 100, 250, 500]) near(st(71, { V, R }).result, (V / R) * 1000, 1e-6, `${V} V, ${R} Ω`);
  return (MODELS[71].read({ V: 5, R: 10 }) / 1000).toFixed(3) + ' A';
}, 'physics');
test('an elastic collision keeps momentum and kinetic energy', () => {
  let w = 0;
  for (const M of [0.5, 1, 2.5, 8])
    for (const v of [1, 3, 5]) {
      const s = st(32, { M, v }),
        a = s.state(0),
        b = s.state(s.T),
        p0 = 1 * a.va + M * a.vb,
        p1 = 1 * b.va + M * b.vb,
        e0 = 0.5 * a.va ** 2 + 0.5 * M * a.vb ** 2,
        e1 = 0.5 * b.va ** 2 + 0.5 * M * b.vb ** 2;
      w = Math.max(w, Math.abs(p1 - p0) / p0, Math.abs(e1 - e0) / e0);
    }
  must(w < 1e-6, 'largest relative change ' + w);
  return 'largest relative change ' + w.toExponential(1);
}, 'physics');
test('a floating block moves its own weight of water', () => {
  for (const r of [100, 250, 500, 800, 950])
    for (const w of [1000, 1100, 1200]) near((st(42, { r, w }).result / 100) * w, r, r * 1e-3, `block ${r} in ${w}`);
}, 'physics');
test('the reflected angle equals the arriving angle', () => {
  for (const q of [0, 7, 20, 40])
    for (const b of [10, 30, 45]) {
      /* mirror turned by q, light at b to the old normal: work it out with vectors */
      const R = Math.PI / 180,
        n = [Math.sin(q * R), Math.cos(q * R)],
        d = [Math.sin(b * R), -Math.cos(b * R)],
        k = d[0] * n[0] + d[1] * n[1],
        r = [d[0] - 2 * k * n[0], d[1] - 2 * k * n[1]],
        ai = Math.acos(-k),
        ar = Math.acos(r[0] * n[0] + r[1] * n[1]);
      near(ai, ar, 1e-9, 'vectors');
      const turned = Math.abs(Math.atan2(r[0], r[1]) - b * R) / R;
      near(st(61, { q, b }).result, turned, 1e-3, `mirror ${q}°, light ${b}°`);
    }
}, 'physics');
/* ---- limits ---- */
test('every corner of every input range gives finite numbers', () => {
  let n = 0,
    refused = 0;
  for (const id of ALL) {
    const m = MODELS[id],
      P = m.p.length;
    for (let c = 0; c < 3 ** P; c++) {
      const i = {};
      m.p.forEach((q, k) => (i[q.k] = [q.min, q.v, q.max][Math.floor(c / 3 ** k) % 3]));
      const s = st(id, i);
      n++;
      if (s.err) {
        must(s.err[0] && s.err[1], id + ' refuses without a reason');
        refused++;
        continue;
      }
      must(Number.isFinite(s.result) && s.T > 0 && Number.isFinite(s.T), `${id} ${JSON.stringify(i)}: result ${s.result}, run ${s.T}`);
      for (const k of [0, 0.25, 0.5, 0.75, 1]) {
        const q = s.state(s.T * k);
        for (const [a, v] of Object.entries(q)) must(typeof v !== 'number' || Number.isFinite(v), `${id} ${JSON.stringify(i)}: ${a} is ${v} at ${k}`);
        for (const h of m.ins) {
          const v = h.f(q, s.i);
          must(typeof v === 'string' || Number.isFinite(v), `${id}: ${h.n[0]} is ${v}`);
        }
      }
    }
  }
  return `${n} settings, ${refused} refused with a reason`;
});
/* ---- the clock ---- */
test('the same reading and the same length of run at 24, 30, 60, 120 and 144 pictures a second, and with uneven frames', () => {
  let worst = 0;
  for (const id of ALL) {
    const s = st(id),
      want = s.T / s.speed;
    for (const hz of [24, 30, 60, 120, 144]) {
      run(s, hz);
      const u = st(id);
      u.play();
      let t = 0;
      while (u.on) {
        u.step(1 / hz);
        t += 1 / hz;
      }
      must(t >= want - 1e-9 && t - want <= 1 / hz + 1e-9, `${id} at ${hz}: ran ${t} s instead of ${want}`);
      worst = Math.max(worst, t - want);
      must(s.read() === s.result, id + ' reading differs at ' + hz);
    }
    run(s, (n) => [0.004, 0.09, 0.016, 0.21][n % 4]);
    must(s.read() === s.result && s.t === s.T, id + ' uneven frames');
  }
  return `longest overrun ${(worst * 1000).toFixed(0)} ms, always less than one picture`;
});
test('the state at an instant does not depend on how it was reached', () => {
  for (const id of ALL) {
    const a = st(id),
      b = st(id),
      t = a.T * 0.37;
    a.play();
    while (a.t < t) a.step(Math.min(0.013, (t - a.t) / a.rate() + 1e-12));
    a.pause();
    b.seek(b.T);
    b.state();
    b.seek(0);
    b.seek(t);
    a.seek(t);
    must(JSON.stringify(a.state()) === JSON.stringify(b.state()), String(id));
  }
});
test('a slow device shows the same run in the same time (issue 5)', () => {
  /* 8 pictures a second: version 1 lost everything above 100 ms per picture */
  const s = st(51);
  s.play();
  let t = 0;
  while (s.on) {
    s.step(Loop.split(0.125).sim);
    t += 0.125;
  }
  near(t, s.T / s.speed, 0.125, 'duration');
});
test('after a pause of the tab the clock waits and does not jump', () => {
  must(Loop.split(PAUSE_GAP + 0.01).sim === 0 && Loop.split(3600).sim === 0 && Loop.split(3600).gap, 'gap was simulated');
  must(Loop.split(0.2).sim === 0.2 && Loop.split(0.2).view === 0.1, 'an ordinary slow frame was cut');
  must(Loop.split(NaN).sim === 0 && Loop.split(-1).sim === 0, 'odd values');
});
/* ---- one honest speed label (issues 1 and 2) ---- */
test('the speed on the button is the speed of the clock, for all 100 and at every step', () => {
  for (const id of ALL) {
    const s = st(id);
    must(s.pace.options.includes(s.speed), id + ' starts at a speed that is not on offer');
    for (const v of s.pace.options) {
      s.setSpeed(v);
      s.t = 0;
      s.on = true;
      s.dir = 1;
      const dt = Math.min(0.01, s.T / v / 4);
      s.step(dt);
      near(s.t / dt, v, v * 1e-9, id + ' clock');
      const l = speedLabel(v),
        n = speedNote(s.pace.kind, v),
        x = l.startsWith('1/') ? 1 / parseFloat(l.slice(2).replace(/,/g, '')) / (/M/.test(l) ? 1e6 : 1) : parseFloat(l.replace(/,/g, ''));
      near(x, v, v * 0.06, `${id} label ${l}`);
      must(kindOf(s.m) === 'demo' ? /Demonstration/.test(n[0]) : v === 1 ? n[0] === 'Real time' : v < 1 ? /^Slow motion/.test(n[0]) : /^Sped up/.test(n[0]), `${id}: ${l} is described as "${n[0]}"`);
    }
  }
});
test('Twin Drop and Pendulum Clock: label, note and stopwatch agree', () => {
  const a = st(1),
    b = st(51);
  must(speedLabel(b.speed) === '1×' && speedNote('real', b.speed)[0] === 'Real time', 'pendulum');
  const n = speedNote(a.pace.kind, a.speed)[0];
  must(a.speed === 1 ? n === 'Real time' : n.includes(speedLabel(a.speed)), 'twin drop ' + n);
  return `Twin Drop ${speedLabel(a.speed)} "${n}", Pendulum Clock ${speedLabel(b.speed)} "Real time"`;
});
test('speeds 0.1, 0.25, 0.5, 1 and 2 are on offer wherever real time can be watched', () => {
  let n = 0;
  for (const id of ALL) {
    const p = st(id).pace;
    if (p.kind !== 'scaled') {
      n++;
      must(STEPS.every((v) => p.options.includes(v)), String(id));
    }
  }
  return n + ' experiments; the others use steps around a stated base such as 1/50×';
});
test('A and B share one clock', () => {
  for (const id of ALL) {
    const m = MODELS[id],
      q = m.p[0],
      a = st(id, { [q.k]: q.ab[0] }),
      b = st(id, { [q.k]: q.ab[1] });
    if (a.err || b.err) continue;
    const c = new Pair(a, b);
    c.play();
    for (let k = 0; k < 40 && c.on; k++) {
      c.step(c.T / c.speed / 60);
      const t = c.t;
      near(a.t, Math.min(t, a.T), 1e-9 * a.T + 1e-12, id + ' A');
      near(b.t, Math.min(t, b.T), 1e-9 * b.T + 1e-12, id + ' B');
    }
    c.seek(c.T * 0.6);
    c.play(-1);
    let n = 0;
    while (c.on && n++ < 1e5) c.step(1 / 30);
    must(c.t === 0, id + ' does not run back to the start');
  }
});
test('playing backwards passes the same states and stops at zero', () => {
  for (const id of ALL) {
    const s = st(id);
    s.seek(s.T);
    s.play(-1);
    let n = 0;
    while (s.on && n++ < 1e6) s.step(1 / 60);
    must(s.t === 0, String(id));
  }
});
test('one picture forward and back returns to the same instant', () => {
  for (const id of ALL) {
    const s = st(id).seek(1e9);
    s.seek(s.T * 0.5);
    const t = s.t;
    s.nudge(1);
    must(s.t > t, id + ' does not move');
    s.nudge(-1);
    near(s.t, t, s.T * 1e-9, String(id));
  }
});
test('key moments lie inside the run and are named in both languages', () => {
  let n = 0,
    k = 0;
  for (const id of ALL)
    for (const v of [...MODELS[id].p[0].ab, MODELS[id].p[0].min, MODELS[id].p[0].max]) {
      const s = st(id, { [MODELS[id].p[0].k]: v }),
        e = s.events();
      if (e.length) n++;
      for (const q of e) {
        k++;
        must(q.t > 0 && q.t < s.T && q.n[0] && /[\u4e00-\u9fff]/.test(q.n[1]), `${id}: ${JSON.stringify(q)}`);
      }
    }
  return k + ' moments checked';
});
/* ---- quality control (issue 6) ---- */
test('quality steps down on a slow device, even while the experiment is paused', () => {
  const seen = [],
    G = new Governor((l, k) => seen.push(k), 0);
  for (let k = 0; k < 4000; k++) G.sample([60, 48, 40, 30, 22, 15][G.level]);
  must(G.level >= 4, 'stayed at level ' + G.level);
  const n = G.changes;
  for (let k = 0; k < 6000; k++) G.sample([60, 48, 40, 30, 22, 15][G.level]);
  must(G.changes - n <= 6, 'keeps switching: ' + (G.changes - n));
  return `settled at step ${G.level} of ${LADDER.length - 1}, ${G.changes} changes in all`;
});
test('quality stays high on a fast device and comes back after a short slow spell', () => {
  const G = new Governor(() => {}, 1);
  for (let k = 0; k < 600; k++) G.sample(16.7);
  const a = G.level;
  must(a <= 1, 'fell to ' + a);
  for (let k = 0; k < 400; k++) G.sample(45);
  must(G.level > a, 'did not react');
  for (let k = 0; k < 20000; k++) G.sample(16.7);
  must(G.level <= 1, 'never came back: ' + G.level);
});
/* ---- saved data ---- */
const box = {};
globalThis.localStorage = { getItem: (k) => box[k] ?? null, setItem: (k, v) => (box[k] = String(v)), removeItem: (k) => delete box[k] };
globalThis.navigator ??= { language: 'en' };
const S = await import('../src/core/store.js');
test('version 1 of the site: finished work, readings, notes and settings survive', () => {
  const old = { v: 2, set: { lang: 'both', theme: 'dark', renderer: 'auto', quality: 'mid', motion: false }, last: 51, cards: { 51: { id: 51, pred: 1, fix: 0, recs: [{ i: { L: 0.25, a: 3 }, r: 1.003 }, { i: { L: 1, a: 3 }, r: 2.006 }], cmp: true, ch: { i: { L: 0.5 }, r: 1.42, ok: true }, note: 'four times longer, twice the time', when: 1767000000000 } } };
  box['physics-lab-360'] = JSON.stringify(old);
  const d = S.load();
  must(d.v === 3 && S.done(51) && S.total() === 1, 'finished mark lost');
  const c = d.cards[51];
  must(c.recs.length === 2 && c.recs[1].r === 2.006 && c.note === old.cards[51].note && c.pred === 1 && c.fix === 0, 'card changed');
  must(d.set.lang === 'both' && d.set.theme === 'dark' && d.set.preset === 'balanced' && d.set.motion === false && d.last === 51, JSON.stringify(d.set));
  must(box['physics-lab-360-before-v2'] === JSON.stringify(old), 'no copy of the old data');
  must(d.recent[0] === 51 && d.days.length === 1 && d.seen.intro, 'lists not filled');
});
test('the earliest format still opens', () => {
  const d = S.migrate({ lang: 'zh', last: 7, notes: [{ id: 3, recs: [{ i: { v: 2 }, r: 6 }], note: 'v1' }] });
  must(d.set.lang === 'zh' && d.cards[3].note === 'v1' && d.last === 7, JSON.stringify(d));
});
test('each old picture setting maps to one new setting', () => {
  must(S.migrate({ v: 2, snap: { id: 1, i: { m: 1 }, t: 1, speed: 1 } }).snap.speed === undefined && S.migrate({ v: 3, snap: { id: 1, speed: 0.5 } }).snap.speed === 0.5, 'the old speed factor must not become a playback speed');
  for (const [q, r, p] of [['high', 'auto', 'high'], ['mid', 'auto', 'balanced'], ['low', 'auto', 'battery'], ['auto', 'auto', 'auto'], ['high', 'canvas', '2d']]) must(S.migrate({ v: 2, set: { quality: q, renderer: r }, cards: {} }).set.preset === p, `${q}/${r}`);
});
test('damaged data is set aside, not deleted, and the app starts', () => {
  box['physics-lab-360'] = '{"v":3,"cards":{"1":';
  const d = S.load();
  must(d.v === 3 && box['physics-lab-360-damaged'].startsWith('{"v":3'), 'not kept');
});
test('odd or hostile values are cleaned', () => {
  const d = S.migrate({ v: 3, last: 'x', fav: [1, 1, 'a', 500], cards: { 1: { id: 1, recs: [{ i: { h: 'NaN' }, r: 'x' }], note: 5 }, 999: { id: 999 }, a: null, 2: 'x' }, set: { preset: 'zz', level: 9 } });
  must(Object.keys(d.cards).length === 1 && !d.cards[1].recs.length && d.last === 1 && d.fav.join() === '1' && d.set.preset === 'auto' && d.set.level === 'investigate', JSON.stringify(d));
});
test('export and import give back the same work', () => {
  box['physics-lab-360'] = JSON.stringify({ v: 3, cards: { 5: { id: 5, pred: 1, recs: [{ i: { v: 4 }, r: 4 }], note: 'a' } } });
  S.load();
  const t = S.exportText(),
    a = JSON.stringify(S.data.cards);
  S.wipe();
  must(!Object.keys(S.data.cards).length, 'not emptied');
  S.importText(t);
  must(JSON.stringify(S.data.cards) === a, 'cards differ');
  let bad = 0;
  try {
    S.importText('{"x":1}');
  } catch {
    bad = 1;
  }
  must(bad, 'accepted a foreign file');
});
/* ---- words ---- */
test('all 100 have every text in English and Chinese, with no placeholder', () => {
  const zh = /[\u4e00-\u9fff]/,
    hole = /\b(TODO|TBD|lorem|placeholder|undefined|NaN|xxx)\b/i,
    pair = (p, w) => {
      must(Array.isArray(p) && p.length >= 2, w + ' missing');
      must(p[0] && p[1] && !hole.test(p[0]) && !hole.test(p[1]), `${w}: ${p}`);
      must(zh.test(p[1]) || !/[a-z]{4}/i.test(p[0]), `${w} has no Chinese: ${p}`);
    };
  let n = 0;
  const walk = (o, w) => {
    if (Array.isArray(o) && o.length === 2 && typeof o[0] === 'string' && typeof o[1] === 'string') {
      pair(o, w);
      n++;
    } else if (o && typeof o === 'object') for (const k in o) if (!['src', 'gl', 'g', 's'].includes(k)) walk(o[k], w + '.' + k);
  };
  for (const id of ALL) {
    pair(TITLES[id], id + ' title');
    pair(MORE[id].ask, id + ' question');
    pair(MORE[id].use, id + ' real life');
    must(MORE[id].rel.length >= 2 && MORE[id].rel.every((k) => k >= 1 && k <= 100 && k !== id), id + ' related');
    must(MORE[id].hard >= 1 && MORE[id].hard <= 3 && MORE[id].min >= 2, id + ' level');
    must(TEXT[id], id + ' text');
    for (const x of XRAY[id] || []) pair([x[1], x[2]], id + ' legend');
    walk(TEXT[id], String(id));
    walk(MODELS[id].out.n, id + ' result');
    for (const q of MODELS[id].p) walk(q.n, id + ' ' + q.k);
    for (const q of MODELS[id].ins) walk(q.n, id + ' instrument');
  }
  must(WORLDS.length === 11, 'galleries');
  return n + ' pairs';
});
fs.mkdirSync('tests/results', { recursive: true });
fs.writeFileSync('tests/results/engine.json', JSON.stringify({ when: new Date().toISOString(), node: process.version, pass: out.filter((o) => o.ok).length, total: out.length, rows: out }, null, 1));
console.log(`${out.filter((o) => o.ok).length}/${out.length} passed`);
process.exit(out.every((o) => o.ok) ? 0 : 1);
