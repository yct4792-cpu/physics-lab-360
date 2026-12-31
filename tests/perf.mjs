/* Costs of every experiment and real frame times of a few.   node tests/perf.mjs cost 1-50 [2d] | frames | long [seconds]   → tests/results/perf-*.json
   This machine has no graphics card: 3D is drawn by the processor (SwiftShader). Frame rates measured here are therefore far below any phone.
   What carries over to real devices is the work of the page itself: script time per picture, draw calls, triangles, loading, input delay, memory. */
import fs from 'fs';
import os from 'os';
import { launch, watch, serve } from '../tools/browser.mjs';
const [what = 'cost', arg, how = 'balanced'] = process.argv.slice(2),
  s = await serve(process.env.DIST || 'dist'),
  nap = (ms) => new Promise((r) => setTimeout(r, ms)),
  b = await launch(),
  where = `${os.cpus()[0].model.trim()}, ${os.cpus().length} cores, no graphics card, headless Chromium with SwiftShader`;
const open = async (preset, vp = {}) => {
  const p = await (await b.createBrowserContext()).newPage();
  p.errs = watch(p);
  await p.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true, deviceScaleFactor: 1, ...vp });
  await p.setBypassServiceWorker(true);
  await p.evaluateOnNewDocument((pr) => localStorage.setItem('physics-lab-360', JSON.stringify({ v: 3, set: { lang: 'en', motion: false, preset: pr }, cards: {}, seen: { intro: 1, grab: 1 } })), preset);
  await p.goto(s.url, { waitUntil: 'domcontentloaded' });
  await p.waitForFunction('window.PL360');
  return p;
};
const save = (n, o) => {
  fs.mkdirSync('tests/results', { recursive: true });
  fs.writeFileSync(`tests/results/perf-${n}.json`, JSON.stringify({ when: new Date().toISOString(), where, ...o }, null, 1));
};
if (what === 'cost') {
  const [a, z] = (arg || '1-100').split('-').map(Number),
    p = await open(how),
    rows = [];
  await p.evaluate(() => {
    if (PL360.stage.R.kind !== 'webgl') return;
    PL360.stage.lv.dpr = 0.3;
    PL360.stage.resize(true);
  });
  for (let id = a; id <= z; id++)
    rows.push(
      await p.evaluate(async (id) => {
        const X = PL360,
          gl = X.stage.R.r?.getContext();
        window.__hold = 1;
        /* wait until the processor has drawn everything asked for before, or that time lands in this one */
        gl?.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4));
        const t0 = performance.now();
        await X.openLab(id, { now: 1, step: 1 });
        X.stage.frame(0.016, true);
        const load = performance.now() - t0,
          L = X.lab,
          w = [];
        L.clk.play();
        const n = 35;
        for (let k = 0; k < n; k++) {
          const t = performance.now();
          L.frame({ sim: L.clk.T / L.clk.speed / (n + 5), view: 1 / 60 });
          w.push(performance.now() - t);
          if (k % 5 === 4) await new Promise((r) => setTimeout(r, 0));
        }
        w.splice(0, 5);
        w.sort((a, b) => a - b);
        const R = X.stage.R,
          calls = R.calls ?? R.r?.info.render.calls,
          tris = R.tris ?? R.r?.info.render.triangles;
        window.__hold = 0;
        return { id, load: +load.toFixed(0), med: +w[w.length >> 1].toFixed(2), p95: +w[Math.floor(w.length * 0.95)].toFixed(2), calls, tris };
      }, id),
    );
  save(`cost${how === '2d' ? '2d' : ''}-${a}-${z}`, { note: 'script time per picture with everything on screen updated', quality: how, rows });
  const m = rows.map((r) => r.med).sort((x, y) => x - y);
  console.log('script ms per picture: median', m[m.length >> 1], 'highest', m.at(-1), '| triangles up to', Math.max(...rows.map((r) => r.tris)), '| draw calls up to', Math.max(...rows.map((r) => r.calls)), '| load up to', Math.max(...rows.map((r) => r.load)));
}
if (what === 'frames') {
  const rows = [];
  for (const preset of ['2d', 'battery', 'balanced', 'high'])
    for (const id of [1, 51, 42, 61, 71]) {
      const p = await open(preset);
      const r = await p.evaluate(async (id) => {
        const X = PL360,
          nap = (ms) => new Promise((r) => setTimeout(r, ms));
        await X.openLab(id, { now: 1, step: 1 });
        await nap(900);
        X.loop.clear();
        const L = X.lab,
          end = performance.now() + 2600,
          long = [];
        const o = new PerformanceObserver((l) => l.getEntries().forEach((e) => long.push(Math.round(e.duration))));
        o.observe({ entryTypes: ['longtask'] });
        while (performance.now() < end) {
          if (!L.clk.on) L.clk.replay();
          await nap(50);
        }
        const q = X.loop.stats();
        /* input: a slider moves, how long until the number on screen has changed */
        L.clk.pause();
        const e = document.querySelector('.body input[type=range]'),
          d = [];
        for (let k = 0; k < 8; k++) {
          const t = performance.now(),
            out = document.querySelector('.body [data-n]'),
            was = out.value;
          e.value = +e.min + ((+e.max - +e.min) * (k + 1)) / 10;
          e.dispatchEvent(new Event('input', { bubbles: true }));
          if (out.value !== was) d.push(performance.now() - t);
          await new Promise((r) => requestAnimationFrame(r));
          d.push(performance.now() - t);
        }
        d.sort((a, b) => a - b);
        return { kind: X.stage.R.kind, n: q.n, fps: +q.fps.toFixed(1), median: +q.median.toFixed(1), p95: +q.p95.toFixed(1), work: +q.work.toFixed(1), work95: +q.work95.toFixed(1), long: long.length, longest: Math.max(0, ...long), input: +d.at(-1).toFixed(1) };
      }, id);
      rows.push({ preset, id, ...r });
      console.log(preset, id, JSON.stringify(r));
      await p.browserContext().close();
    }
  save('frames', { viewport: '390×844 at 1x', rows });
}
if (what === 'long') {
  /* the same page kept busy: memory and script time at the start and at the end */
  const sec = +(arg || 100),
    p = await open('battery');
  await p.evaluate(() => {
    PL360.stage.lv.dpr = 0.4;
    PL360.stage.resize(true);
  });
  const c = await p.createCDPSession(),
    take = async () => {
      await c.send('HeapProfiler.collectGarbage');
      return p.evaluate(() => ({ js: +(performance.memory.usedJSHeapSize / 1e6).toFixed(1), geo: PL360.stage.R.r.info.memory.geometries, tex: PL360.stage.R.r.info.memory.textures, nodes: document.querySelectorAll('*').length, work: +PL360.loop.stats(200).work.toFixed(2) }));
    },
    rows = [];
  const t0 = Date.now();
  let n = 0;
  while (Date.now() - t0 < sec * 1000) {
    await p.evaluate(async (n) => {
      const id = [1, 51, 42, 61, 71][n % 5];
      await PL360.openLab(id, { now: 1, step: 1 });
      PL360.lab.clk.play();
      await new Promise((r) => setTimeout(r, 1200));
      for (let k = 0; k < 12; k++) {
        PL360.lab.set(PL360.lab.m.p[0].k, PL360.lab.m.p[0].min + ((PL360.lab.m.p[0].max - PL360.lab.m.p[0].min) * ((k * 7) % 11)) / 10);
        await new Promise((r) => setTimeout(r, 20));
      }
      document.querySelector('[data-a="reset"]')?.click();
    }, n);
    if (n++ % 5 === 4) rows.push({ s: Math.round((Date.now() - t0) / 1000), ...(await take()) });
  }
  save('long', { seconds: sec, opened: n, rows });
  console.log(rows.map((r) => JSON.stringify(r)).join('\n'));
}
void nap;
await b.close();
s.close();
process.exit(0);
