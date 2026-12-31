/* Plays every experiment through the real page, the way a learner would, and checks each point of the QA list.
   node tests/ui.mjs canvas|webgl [first-last]   → tests/results/play-<renderer>-<range>.json      J = pages at once
   Runs are shortened by handing the page's own loop bigger time steps; every other part is the code a learner uses. */
import fs from 'fs';
import { launch, watch, serve } from '../tools/browser.mjs';
import { createRequire } from 'module';
const { cases } = createRequire(import.meta.url)('./reference/reference.cjs');
const R = process.argv[2] || 'canvas',
  [a, b] = (process.argv[3] || '1-100').split('-').map(Number),
  N = +(process.env.J || 4),
  ids = Array.from({ length: (b || a) - a + 1 }, (_, k) => a + k),
  s = await serve(process.env.DIST || 'dist'),
  rows = [],
  t0 = Date.now(),
  sleep = (ms) => new Promise((r) => setTimeout(r, ms));
/* runs inside the page */
async function play(id, A, B, ea, eb) {
  const X = window.PL360,
    $ = (q) => document.querySelector(q),
    bad = [],
    ck = {},
    nap = (ms) => new Promise((r) => setTimeout(r, ms)),
    wait = async (f, ms = 20000) => {
      const t = performance.now();
      while (!f()) {
        if (performance.now() - t > ms) return false;
        await nap(10);
      }
      return true;
    },
    click = (q) => {
      const e = typeof q === 'string' ? $(q) : q;
      if (!e || e.disabled) {
        bad.push('no button ' + q);
        return false;
      }
      e.click();
      return true;
    },
    ok = (k, v, m) => {
      ck[k] = (ck[k] ?? true) && !!v;
      if (!v) bad.push(`${k}: ${m}`);
    },
    near = (x, e, k = 1e-3) => Math.abs(x - e) <= Math.max(1e-5, Math.abs(e) * k);
  if (!window.__patched) {
    window.__patched = 1;
    const f = X.loop.onframe;
    X.loop.onframe = (dt) => {
      const c = X.lab.clk;
      f(window.__n && c?.on ? { ...dt, gap: false, sim: c.T / c.speed / window.__n } : dt);
    };
  }
  window.__n = 0;
  const L = X.lab,
    shown = () => {
      X.stage.frame(0.016, true);
      const c = document.createElement('canvas');
      c.width = c.height = 64;
      const g = c.getContext('2d', { willReadFrequently: true });
      g.drawImage(X.stage.canvas, 0, 0, 64, 64);
      return g.getImageData(0, 0, 64, 64).data;
    },
    differ = (p, q) => {
      let n = 0;
      for (let k = 0; k < p.length; k++) n += Math.abs(p[k] - q[k]) > 10;
      return n;
    },
    finish = async (what) => {
      window.__n = 10;
      const r = await wait(() => !L.clk.on);
      window.__n = 0;
      await nap(30);
      ok('run', r && L.clk.t >= L.clk.T - 1e-9, what + ' did not finish');
    };
  try {
    location.hash = '#' + id;
    ok('load', await wait(() => L.id === id && L.st?.m.id === id && X.page === 'lab'), 'did not open');
    if (!ck.load) return { bad, ck };
    await nap(60);
    const kind = X.stage.R.kind,
      m = L.m,
      q = m.p[0];
    ok('fallback', kind === (window.__want === 'canvas' ? 'canvas' : 'webgl'), 'runs on ' + kind);
    /* the picture holds something, inside the frame */
    const p0 = shown(),
      set = new Set();
    for (let k = 0; k < p0.length; k += 4) set.add((p0[k] >> 4) + ',' + (p0[k + 1] >> 4) + ',' + (p0[k + 2] >> 4));
    ok('visible', set.size >= 12, 'picture nearly empty: ' + set.size);
    /* predict */
    click('[data-step="0"]');
    await nap(20);
    ok('question', $('.body')?.textContent.trim().length > 40, 'no question');
    ok('predict', click('[data-pred="0"]') && L.card.pred === 0, 'guess not kept');
    /* start, pause, resume, replay, scrub, speed, step, reset */
    click('[data-step="1"]');
    await nap(20);
    click('[data-ab="0"]');
    ok('presetA', near(L.st.i[q.k], A), 'preset A is ' + L.st.i[q.k]);
    window.__n = 60;
    click('[data-a="run"]');
    ok('start', await wait(() => L.clk.on && L.clk.t > 0, 5000), 'did not start');
    click('[data-a="run"]');
    await nap(20);
    const tp = L.clk.t;
    await nap(70);
    ok('pause', !L.clk.on && L.clk.t === tp && tp > 0 && tp < L.clk.T, 'clock ran on after pause');
    click('[data-a="run"]');
    ok('resume', await wait(() => L.clk.on && L.clk.t > tp, 5000), 'did not go on from ' + tp);
    await finish('run A');
    const p1 = shown();
    ok('reading', L.st.read() !== null && near(L.st.read(), ea), `A reads ${L.st.read()}, reference ${ea}`);
    click('[data-a="rec"]');
    if (!L.tm) click('[data-a="tm"]');
    await nap(30);
    const sc = $('.scrub'),
      at = (k) => {
        sc.value = k * 1000;
        sc.dispatchEvent(new Event('input', { bubbles: true }));
      };
    at(0.35);
    ok('scrub', Math.abs(L.clk.t - L.clk.T * 0.35) < L.clk.T * 1e-6 && $('.scrub').value === '350', 'scrub');
    const p2 = shown();
    ok('moves', differ(p0, p2) + differ(p1, p2) >= 4, 'picture does not change during the run');
    const cells = [...document.querySelectorAll('.ins b')].map((e) => e.textContent).join('|');
    ok('instruments', cells.length > 0 && !/NaN|Infinity|undefined/.test(cells), 'instruments: ' + cells);
    const t1 = L.clk.t;
    click('[data-a="fwd"]');
    ok('step', L.clk.t > t1, 'no step forward');
    click('[data-a="back"]');
    ok('step', Math.abs(L.clk.t - t1) < L.clk.T * 1e-6, 'no step back');
    const sp = [...document.querySelectorAll('.speeds [data-speed]')];
    ok('speed', sp.length >= 5, 'speeds: ' + sp.length);
    const v0 = L.clk.speed;
    for (const v of sp.map((e) => e.dataset.speed)) {
      const e = $(`.speeds [data-speed="${v}"]`),
        t = e.textContent.trim();
      e.click();
      ok('speed', near(L.clk.speed, +v) && $('[data-a="tm"]').textContent.trim() === t, `button ${$('[data-a="tm"]').textContent}, chosen ${t}, clock ${L.clk.speed}`);
    }
    L.clk.setSpeed(v0);
    window.__n = 30;
    click('[data-a="replay"]');
    ok('replay', await wait(() => L.clk.t > 0 && L.clk.t < L.clk.T * 0.9 && L.clk.on, 4000), 'replay did not start from the beginning');
    await finish('replay');
    window.__n = 12;
    click('[data-a="rew"]');
    ok('rewind', await wait(() => !L.clk.on && L.clk.t === 0, 8000), 'does not run back');
    click('[data-a="tm"]');
    /* graph and X-ray */
    click('[data-a="graph"]');
    await nap(40);
    const g = $('.mini');
    ok('graph', L.graph && L.lg !== null && (g.hidden || g.width > 0), 'no live graph');
    at(0.6);
    await nap(40);
    const G = [...Object.values(L)].find((o) => o?.runs && o.draw);
    if (G?.runs?.[0]?.now) ok('graph', G.runs[0].now.every(Number.isFinite), 'graph point is not a number');
    click('[data-a="graph"]');
    const x0 = shown();
    click('[data-a="xray"]');
    await nap(150);
    ok('xray', L.xray && !$('.legend').hidden, 'no legend');
    const x1 = shown();
    ok('xray', differ(x0, x1) > 0, 'X-ray changes nothing');
    click('[data-a="xray"]');
    /* camera: every preset keeps the apparatus in view and outside the equipment */
    const S = X.stage,
      box = S.v0;
    for (const v of ['front', 'side', 'top', 'iso', 'close', 'home']) {
      S.look(v);
      for (let k = 0; k < 3; k++) S.frame(0.5, true);
      const c = box.cam.position;
      ok('camera', [c.x, c.y, c.z].every(Number.isFinite) && c.y > -0.05, v + ' camera at ' + c.toArray());
      const pic = shown(),
        n = new Set();
      for (let k = 0; k < pic.length; k += 4) n.add((pic[k] >> 4) + ',' + (pic[k + 1] >> 4) + ',' + (pic[k + 2] >> 4));
      ok('camera', n.size >= 8, v + ' shows nothing');
    }
    /* labels: no two on top of each other, none outside */
    const over = [];
    const W = box.lab || [];
    for (let i = 0; i < W.length; i++) {
      const p = W[i],
        px = p.x + p.dx,
        py = p.y + p.dy;
      if (px - p.W / 2 < -2 || px + p.W / 2 > S.w + 2 || py < -2 || py > S.h + 2) over.push('label outside');
      for (let j = i + 1; j < W.length; j++) {
        const r = W[j];
        if ((p.W + r.W) / 2 - Math.abs(px - r.x - r.dx) > 6 && (p.H + r.H) / 2 - Math.abs(py - r.y - r.dy) > 6) over.push('labels overlap');
      }
    }
    ok('labels', !over.length, [...new Set(over)].join());
    /* a part that can be moved, and it moves its own value both ways without turning the view */
    const gr = S.kit.grabs;
    ok('handle', gr.length > 0, 'nothing to take hold of');
    if (gr.length) {
      const h = gr[0],
        C = S.controls,
        i0 = L.st.i[h.key],
        c0 = S.v0.want.az,
        qh = m.p.find((p) => p.k === h.key),
        d = C.dirOf({ g: h, view: S.v0 }),
        l = Math.hypot(...d);
      ok('handle', qh && l * (qh.max - qh.min) > 24, `${h.key}: the whole range is only ${(l * (qh.max - qh.min)).toFixed(0)} px long`);
      const sgn = i0 > (qh.min + qh.max) / 2 ? -1 : 1,
        px = Math.min(60, Math.max(8, ((qh.max - qh.min) * 0.3 * l))),
        u = [(d[0] / l) * px * sgn, (d[1] / l) * px * sgn];
      C.grab({ g: h, view: S.v0 }, [200, 200]);
      C.pull([200 + u[0], 200 + u[1]], [200, 200]);
      const i1 = L.st.i[h.key];
      C.drop(false);
      ok('handle', i1 !== i0 && (i1 - i0) * sgn > 0, `dragging ${h.key} gives ${i0} to ${i1}`);
      ok('handle', S.v0.want.az === c0, 'dragging turned the view');
    }
    /* limits: smallest and largest value of every input */
    for (const p of m.p)
      for (const v of [p.min, p.max]) {
        L.st.setInputs({ [p.k]: v });
        if (L.st.err) continue;
        L.st.seek(L.st.T * 0.5);
        S.frame(0.05, true);
        L.paint(1);
        const t = [...document.querySelectorAll('.ins b')].map((e) => e.textContent).join('|');
        ok('limits', !/NaN|Infinity|undefined/.test(t) && Number.isFinite(S.v0.cam.position.x), `${p.k} = ${v}: ${t}`);
      }
    /* reset and undo */
    L.redraw();
    click('[data-a="reset"]');
    await nap(20);
    ok('reset', m.p.every((p) => near(L.st.i[p.k], p.v, 1e-6)) && L.clk.t === 0, 'reset leaves ' + JSON.stringify(L.st.i));
    /* B, comparison */
    click('[data-ab="1"]');
    ok('presetB', near(L.st.i[q.k], B), 'preset B is ' + L.st.i[q.k]);
    window.__n = 10;
    click('[data-a="run"]');
    await nap(20);
    await finish('run B');
    ok('reading', L.st.read() !== null && near(L.st.read(), eb), `B reads ${L.st.read()}, reference ${eb}`);
    click('[data-a="rec"]');
    const c = L.card;
    ok('notebook', c.recs.length === 2 && near(c.recs[0].r, ea) && near(c.recs[1].r, eb), 'records ' + JSON.stringify(c.recs.map((r) => r.r)));
    click('[data-step="2"]');
    await nap(60);
    ok('compare', !!L.B && X.stage.views.length === 2 && X.stage.views[0].st === L.st && X.stage.views[1].st === L.B, 'not side by side');
    const run2 = $('.run2') || $('[data-a="run"]');
    window.__n = 10;
    run2.click();
    await wait(() => L.clk.on, 1500);
    if (L.B) ok('compare', L.st.speed === L.B.speed, 'A and B at different speeds');
    await finish('A and B together');
    ok('compare', c.cmp && near(L.st.read(), ea) && near(L.B?.read(), eb), `A ${L.st.read()} B ${L.B?.read()}`);
    ok('compare', !!$('.body svg'), 'no combined graph');
    /* explanation at three levels, sources */
    click('[data-step="3"]');
    await nap(20);
    const fx = $(`[data-fix="${L.x.a}"]`);
    if (fx) fx.click();
    const said = new Set();
    for (const l of ['discover', 'investigate', 'engineer']) {
      click(`[data-lv="${l}"]`);
      const t = $('.body').textContent;
      said.add(t);
      ok('explain', t.length > 150, 'level ' + l);
    }
    ok('explain', said.size >= 2, 'all levels read the same');
    ok('explain', !!$('.src a[href^="https://"]') && document.querySelectorAll('.body h3').length >= 5 && !!$('.rel button'), 'source, real life or related missing');
    /* challenge */
    click('[data-step="4"]');
    await nap(20);
    click('[data-a="chgo"]');
    await nap(20);
    const sl = $(`.body input[type=range][data-k="${L.x.ch.adj}"]`);
    ok('challenge', !!sl, 'no slider');
    if (sl) {
      ok('challenge', +sl.value !== L.x.ch.sol, 'starts solved');
      sl.value = L.x.ch.sol;
      sl.dispatchEvent(new Event('input', { bubbles: true }));
      window.__n = 10;
      ($('.body [data-a="run"]') || $('[data-a="run"]')).click();
      await wait(() => L.clk.on, 1500);
      await finish('challenge');
      ok('challenge', (await wait(() => c.ch, 2000)) && c.ch.ok, 'not reached: ' + JSON.stringify(c.ch));
    }
    /* language */
    for (const l of ['zh', 'en', 'both']) {
      X.store.data.set.lang = l;
      X.look();
      X.relabel();
      await nap(10);
      const t = $('.steps').textContent,
        n = $('.nm').textContent;
      ok('language', (l === 'en' ? !/[\u4e00-\u9fff]/.test(t + n) : /[\u4e00-\u9fff]/.test(t + n)) && (l === 'zh' || /[A-Za-z]{3}/.test(n)), l + ': ' + n);
    }
    /* phone layout, in both languages at once */
    ok('phone', document.documentElement.scrollWidth <= innerWidth, 'page wider than the screen');
    const view = $('.view').getBoundingClientRect(),
      deck = $('.deck').getBoundingClientRect();
    ok('phone', view.height / innerHeight >= 0.45 && deck.bottom <= innerHeight, `experiment ${Math.round((view.height / innerHeight) * 100)}% high`);
    for (const e of document.querySelectorAll('.lab button')) {
      const r = e.getBoundingClientRect();
      if (!r.width || r.top > innerHeight || r.bottom < 0 || e.className === 'grip' || getComputedStyle(e).visibility === 'hidden') continue;
      if (r.height < 43.5 || r.width < 43.5) ok('phone', false, `small button ${e.dataset.a || e.className} ${Math.round(r.width)}×${Math.round(r.height)}`);
    }
    const sv = JSON.parse(localStorage.getItem('physics-lab-360')).cards[id];
    ok('saved', sv?.ch?.ok && sv.cmp && sv.recs.length >= 2 && sv.pred === 0, 'not saved');
    document.querySelectorAll('.veil').forEach((v) => v.querySelector('[data-close]')?.click());
    const mem = X.stage.R.r?.info.memory;
    return { bad, ck, kind, A: ea, B: eb, colours: set.size, geo: mem?.geometries, tex: mem?.textures, ms: Math.round(X.stage.ms) };
  } catch (e) {
    return { bad: [...bad, e.stack.slice(0, 400)], ck };
  }
}
await Promise.all(
  Array.from({ length: Math.min(N, ids.length) }, async (_, w) => {
    const br = await launch(),
      p = await br.newPage(),
      errs = watch(p);
    await p.setViewport({ width: 390, height: 844, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
    await p.setBypassServiceWorker(true);
    await p.evaluateOnNewDocument((r) => {
      window.__want = r;
      if (!localStorage.getItem('physics-lab-360')) localStorage.setItem('physics-lab-360', JSON.stringify({ v: 3, set: { lang: 'both', theme: 'light', preset: r === 'canvas' ? '2d' : 'battery', motion: false }, cards: {}, last: 1, seen: { intro: 1, grab: 1 } }));
    }, R);
    await p.goto(s.url, { waitUntil: 'domcontentloaded' });
    await p.waitForFunction('window.PL360', { timeout: 60000 });
    /* software graphics: fewer pixels, same scenes and shaders */
    if (R === 'webgl') await p.evaluate(() => ((PL360.stage.lv.dpr = 0.45), PL360.stage.resize(true)));
    for (let k = w; k < ids.length; k += N) {
      const id = ids[k],
        [A, B] = cases[id - 1][4],
        f = cases[id - 1][6],
        n0 = errs.length,
        t = Date.now();
      const r = await p.evaluate(play, id, A, B, f(A), f(B));
      for (const e of errs.slice(n0)) r.bad.push('console: ' + e);
      rows.push({ id, ...r, ok: !r.bad.length, s: +((Date.now() - t) / 1000).toFixed(1) });
      if (r.bad.length) console.log(id, r.bad.join(' | ').slice(0, 420));
    }
    await br.close();
  }),
);
void sleep;
s.close();
rows.sort((x, y) => x.id - y.id);
fs.mkdirSync('tests/results', { recursive: true });
fs.writeFileSync(`tests/results/play-${R}-${a}-${b || a}.json`, JSON.stringify({ when: new Date().toISOString(), renderer: R, viewport: '390×844 emulated phone, headless Chromium', pass: rows.filter((r) => r.ok).length, total: rows.length, rows }, null, 1));
console.log(R, rows.filter((r) => r.ok).length + '/' + rows.length, 'played through,', Math.round((Date.now() - t0) / 1000) + ' s');
process.exit(rows.every((r) => r.ok) ? 0 : 1);
