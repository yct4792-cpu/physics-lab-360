/* Screens, fingers, keys, saving, faults and long use.   node tests/app.mjs [part of a name]   → tests/results/app.json
   SHARD=0/3 runs every third test, so that three can run at once. Everything here is headless Chromium pretending to be a phone, not a phone. */
import fs from 'fs';
import http from 'http';
import os from 'os';
import path from 'path';
import { execSync } from 'child_process';
import { launch, watch, serve } from '../tools/browser.mjs';
const only = process.argv[2] && new RegExp(process.argv[2], 'i'),
  DIST = process.env.DIST || 'dist',
  s = await serve(DIST),
  out = [],
  tests = [],
  nap = (ms) => new Promise((r) => setTimeout(r, ms)),
  must = (c, m) => {
    if (!c) throw new Error(m);
  };
let b = await launch();
const test = (n, f) => tests.push([n, f]);
const KEY = 'physics-lab-360';
/** a fresh visitor. o: {vp, set, save, hash, pre, net, gl, sw, url} */
async function page(o = {}) {
  const cx = await b.createBrowserContext(),
    p = await cx.newPage();
  p.errs = watch(p);
  p.on('dialog', (d) => d.dismiss().catch(() => {}));
  await p.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true, deviceScaleFactor: 1, ...(o.vp || {}) });
  if (o.media) await p.emulateMediaFeatures(o.media);
  if (!o.sw) await p.setBypassServiceWorker(true);
  await p.evaluateOnNewDocument(() => (window.print = () => (window.__printed = 1)));
  if (o.save !== null)
    await p.evaluateOnNewDocument(
      (k, d) => {
        try {
          if (!localStorage.getItem(k)) localStorage.setItem(k, typeof d === 'string' ? d : JSON.stringify(d));
        } catch {}
      },
      KEY,
      typeof o.save === 'string' ? o.save : { v: 3, set: { lang: 'both', theme: 'light', preset: o.gl ? o.gl : '2d', motion: false, ...(o.set || {}) }, cards: {}, last: 1, seen: { intro: 1, grab: 1 }, ...(o.save || {}) },
    );
  if (o.pre) await p.evaluateOnNewDocument(o.pre);
  if (o.net) await o.net(p);
  p.open = async (hash = '') => {
    await p.goto((o.url || s.url) + hash, { waitUntil: 'domcontentloaded' });
    await p.waitForFunction('window.PL360', { timeout: 30000 });
    if (o.gl && !o.full) await p.evaluate(() => PL360.stage.R.kind === 'webgl' && ((PL360.stage.lv.dpr = 0.5), PL360.stage.resize(true)));
    await nap(120);
  };
  p.end = () => cx.close();
  if (o.go !== false) await p.open(o.hash);
  if (/^#\d/.test(o.hash || '')) await p.waitForFunction((n) => PL360.lab?.id === n && PL360.page === 'lab', { timeout: 30000 }, +o.hash.slice(1));
  return p;
}
const clean = (p, m = '') => must(!p.errs.length, m + ' console: ' + [...new Set(p.errs)].slice(0, 3).join(' ; ').slice(0, 300)),
  click = (p, q) =>
    p.evaluate((q) => {
      const e = document.querySelector(q);
      if (!e) throw new Error('nothing at ' + q);
      e.click();
    }, q),
  until = (p, f, ...a) =>
    p.waitForFunction(f, { timeout: 20000, polling: 40 }, ...a).catch(() => {
      throw new Error('waited in vain for ' + String(f).slice(0, 110));
    });
/* what a screen must fulfil everywhere */
const audit = (p) =>
  p.evaluate(() => {
    const bad = [],
      W = innerWidth,
      H = innerHeight;
    if (document.documentElement.scrollWidth > W || document.body.scrollWidth > W) bad.push('page wider than the screen');
    const veil = document.querySelector('.veil');
    for (const e of (veil || document).querySelectorAll('button,select,input:not([type=checkbox]),summary,.chk,a.btn')) {
      const r = e.getBoundingClientRect(),
        n = e.dataset.a || e.dataset.nav || e.dataset.set || e.className || e.tagName;
      if (!r.width || !e.checkVisibility({ visibilityProperty: true }) || e.closest('p,li') || e.className === 'grip') continue;
      let q = e.parentElement,
        slides = false;
      while (q && q !== document.body) {
        const o = getComputedStyle(q);
        if (/auto|scroll/.test(o.overflowX) && q.scrollWidth > q.clientWidth) slides = true;
        q = q.parentElement;
      }
      if (!slides && (r.left < -1 || r.right > W + 1)) bad.push(`${n} cut off at the side`);
      if (r.top >= H || r.bottom <= 0 || r.right <= 0 || r.left >= W) continue;
      if (r.height < 43.5 || r.width < 43.5) bad.push(`${n} only ${Math.round(r.width)}×${Math.round(r.height)}`);
      /* the middle of a control must belong to it: nothing lies on top */
      const x = r.left + r.width / 2,
        y = r.top + r.height / 2;
      if (x > 0 && x < W && y > 0 && y < H) {
        let box = e.parentElement,
          out = false;
        while (box && box !== document.body) {
          const c = box.getBoundingClientRect();
          if (getComputedStyle(box).overflow !== 'visible' && (y < c.top + 2 || y > c.bottom - 2 || x < c.left + 2 || x > c.right - 2)) out = true;
          box = box.parentElement;
        }
        const t = document.elementFromPoint(x, y);
        if (!out && t && !e.contains(t) && !t.contains(e) && !(t.closest('label') && t.closest('label').contains(e))) bad.push(`${n} covered by ${t.className || t.tagName}`);
      }
    }
    /* words in menus and buttons must not be cut off or run into the next one */
    for (const e of document.querySelectorAll('.steps button, #nav button, .btn, .run, .ab button')) {
      const r = e.getBoundingClientRect();
      if (!r.width || !e.checkVisibility() || /absolute/.test(getComputedStyle(e.querySelector('span') || e).position)) continue;
      const g = document.createRange();
      g.selectNodeContents(e);
      const t = g.getBoundingClientRect();
      if (t.width > r.width + 1) bad.push(`words cut in "${e.textContent.trim().slice(0, 24)}"`);
    }
    const v = document.querySelector('.view')?.getBoundingClientRect();
    return { bad: [...new Set(bad)], view: v ? [Math.round((v.width / W) * 100), Math.round((v.height / H) * 100)] : null };
  });
const SIZES = [[320, 568], [375, 667], [390, 844], [393, 852], [430, 932], [768, 1024], [568, 320], [667, 375], [844, 390], [852, 393], [932, 430], [1024, 768], [1366, 768], [1920, 1080]];
for (let g = 0; g < 7; g++)
  test(`screens ${SIZES.slice(g * 2, g * 2 + 2).map((q) => q.join('×')).join(', ')}`, async () => {
    const say = [];
    for (const [w, h] of SIZES.slice(g * 2, g * 2 + 2)) {
      const p = await page({ vp: { width: w, height: h, isMobile: w < 1100, hasTouch: w < 1100 }, hash: '#51' }),
        bad = [];
      let first;
      const look = async (n) => {
        await nap(70);
        const r = await audit(p);
        if (n === 'test') first = r.view;
        for (const q of r.bad) bad.push(n + ': ' + q);
      };
      for (const l of ['en', 'both']) {
        await p.evaluate((l) => {
          PL360.store.data.set.lang = l;
          PL360.look();
          PL360.relabel();
        }, l);
        for (const [k, n] of ['predict', 'test', 'compare', 'explain', 'challenge'].entries()) {
          await click(p, `[data-step="${k}"]`);
          await look(n);
        }
        await click(p, '[data-step="1"]');
        await click(p, '[data-a="tm"]');
        await look('time machine');
        await click(p, '[data-a="tm"]');
        await click(p, '[data-a="xray"]');
        await click(p, '[data-a="graph"]');
        await look('X-ray and graph');
        await click(p, '[data-a="xray"]');
        await click(p, '[data-a="graph"]');
        await click(p, '[data-a="more"]');
        await look('more');
        await click(p, '.veil [data-close]');
        for (const k of ['home', 'explore', 'notebook', 'progress', 'settings']) {
          await p.evaluate((k) => PL360.go(k), k);
          await look(k);
        }
        await p.evaluate(() => PL360.openLab(51));
        await until(p, () => PL360.page === 'lab');
      }
      if (h > w && w < 900) must(first[1] >= (h < 600 ? 40 : 50), `${w}×${h}: experiment only ${first[1]}% high`);
      must(!bad.length, `${w}×${h} ` + [...new Set(bad)].slice(0, 8).join('; '));
      clean(p);
      say.push(`${w}×${h}: experiment ${first.join('×')}%`);
      await p.end();
    }
    return say.join(', ');
  });
test('fingers: a handle moves the value and not the view; the view turns and no value moves; two fingers zoom and slide', async () => {
  for (const gl of [null, 'battery']) {
    const p = await page({ hash: '#15', gl }),
      q = await p.evaluate(() => {
        const S = PL360.stage,
          C = S.controls,
          h = { g: S.kit.grabs[0], view: S.v0 },
          r = S.canvas.getBoundingClientRect(),
          a = S.v0.project(C.point(h.g)),
          d = C.dirOf(h);
        return { x: a[0] + r.left, y: a[1] + r.top, d, k: h.g.key, v: PL360.lab.st.i[h.g.key], az: S.v0.want.az };
      }),
      l = Math.hypot(...q.d),
      now = () => p.evaluate((k) => ({ v: PL360.lab.st.i[k], ...PL360.stage.v0.want }), q.k);
    const t = await p.touchscreen.touchStart(q.x, q.y);
    for (const m of [15, 30, 50]) await t.move(q.x + (q.d[0] / l) * m, q.y + (q.d[1] / l) * m);
    await t.end();
    const n1 = await now();
    must(n1.v !== q.v, 'the handle did not move ' + q.k);
    must(n1.az === q.az, 'dragging turned the view');
    const t2 = await p.touchscreen.touchStart(60, 330);
    for (const x of [80, 110, 140]) await t2.move(x, 335);
    await t2.end();
    const n2 = await now();
    must(n2.v === n1.v, 'turning changed the value');
    must(Math.abs(n2.az - n1.az) > 0.1, 'the view did not turn');
    const c = await p.createCDPSession(),
      two = (type, d, o = 0) => c.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x: 150 - d + o, y: 330, id: 1 }, { x: 200 + d + o, y: 330, id: 2 }] });
    await two('touchStart', 10);
    await two('touchMove', 35);
    await two('touchMove', 60);
    await two('touchEnd');
    const n3 = await now();
    must(n3.zoom > n2.zoom * 1.2 || n3.dist < n2.dist * 0.85 || JSON.stringify(n3) !== JSON.stringify(n2), 'pinch did nothing');
    must(n3.v === n2.v, 'pinching changed the value');
    await two('touchStart', 30);
    await two('touchMove', 30, 30);
    await two('touchMove', 30, 60);
    await two('touchEnd');
    must(JSON.stringify(await now()) !== JSON.stringify(n3), 'two fingers did not slide the view');
    clean(p);
    await p.end();
  }
});
test('a handle waits at the end of its travel and says so; undo brings the value back', async () => {
  const p = await page({ hash: '#51' }),
    r = await p.evaluate(() => {
      const S = PL360.stage,
        C = S.controls,
        L = PL360.lab,
        h = { g: S.kit.grabs.at(-1), view: S.v0 },
        q = L.m.p.find((p) => p.k === h.g.key),
        a = L.st.i[q.k],
        d = C.dirOf(h),
        l = Math.hypot(...d);
      C.grab(h, [0, 0]);
      C.pull([(d[0] / l) * 5000, (d[1] / l) * 5000], [0, 0]);
      const end = L.st.i[q.k],
        said = document.querySelector('.grabv').textContent,
        hot = document.querySelector('.grabv').classList.contains('end');
      C.drop(false);
      document.querySelector('[data-step="1"]').click();
      document.querySelector('[data-a="undo"]').click();
      return { a, end, max: q.max, min: q.min, said, hot, back: L.st.i[q.k] };
    });
  must((r.end === r.max || r.end === r.min) && r.hot && /end of its range/.test(r.said), JSON.stringify(r));
  must(r.back === r.a, 'undo gave ' + r.back);
  await p.end();
});
test('letting go of the pendulum starts its swing (hands-on)', async () => {
  const p = await page({ hash: '#51' });
  await p.evaluate(() => {
    const S = PL360.stage,
      C = S.controls,
      h = { g: S.kit.grabs.find((g) => g.go), view: S.v0 },
      d = C.dirOf(h);
    C.grab(h, [0, 0]);
    C.pull([d[0] * 20, d[1] * 20], [0, 0]);
    C.drop(true);
  });
  await until(p, () => PL360.lab.clk.on && PL360.lab.clk.t > 0);
  await p.end();
});
test('keyboard only', async () => {
  const p = await page({ hash: '#1', vp: { width: 1200, height: 800, isMobile: false, hasTouch: false } }),
    L = (f) => p.evaluate(f);
  await p.keyboard.press('2');
  must((await L(() => PL360.lab.step)) === 1, 'key 2 does not open Test');
  await L(() => document.activeElement.blur());
  await p.keyboard.press(' ');
  must(await L(() => PL360.lab.clk.on), 'space does not run');
  await p.keyboard.press(' ');
  must(!(await L(() => PL360.lab.clk.on)), 'space does not pause');
  const t = await L(() => PL360.lab.clk.t);
  await p.keyboard.press('.');
  must((await L(() => PL360.lab.clk.t)) > t, 'full stop does not step');
  await p.keyboard.press(',');
  await p.keyboard.press('x');
  must(await L(() => PL360.lab.xray), 'x');
  await L(() => PL360.lab.clk.seek(PL360.lab.clk.T));
  await nap(60);
  await L(() => (PL360.lab.redraw(), PL360.stage.canvas.focus()));
  const az = await L(() => PL360.stage.v0.want.az);
  await p.keyboard.press('ArrowRight');
  must((await L(() => PL360.stage.v0.want.az)) !== az, 'arrows do not turn the view');
  let hit = false,
    ring = false;
  for (let k = 0; k < 60 && !hit; k++) {
    await p.keyboard.press('Tab');
    [hit, ring] = await L(() => {
      const e = document.activeElement,
        c = getComputedStyle(e);
      return [e.dataset?.a === 'rec', c.outlineStyle !== 'none' && parseFloat(c.outlineWidth) >= 2];
    });
  }
  must(hit, 'Record cannot be reached with Tab');
  must(ring, 'no visible focus ring');
  await p.keyboard.press('Enter');
  must((await L(() => PL360.lab.card.recs.length)) === 1, 'Enter does not record');
  clean(p);
  await p.end();
});
test('names for screen readers in every step and page', async () => {
  const p = await page({ hash: '#7' }),
    bad = await p.evaluate(async () => {
      const o = [],
        look = (w) => {
          for (const e of document.querySelectorAll('button,input,select,textarea,a[href],canvas')) {
            if (e.closest('[hidden]')) continue;
            const t = (e.getAttribute('aria-label') || e.getAttribute('aria-hidden') || e.textContent || (e.id && document.querySelector(`label[for="${e.id}"]`)?.textContent) || e.closest('label')?.textContent || '').trim();
            if (!t) o.push(w + ' ' + e.outerHTML.slice(0, 90));
          }
        };
      for (let n = 0; n < 5; n++) {
        PL360.lab.go(n);
        look('step ' + n);
      }
      for (const k of ['home', 'explore', 'notebook', 'progress', 'settings', 'sources']) {
        PL360.go(k);
        look(k);
        if (!document.querySelector('h1')) o.push(k + ' has no main heading');
      }
      if (!document.documentElement.lang) o.push('no page language');
      return o;
    });
  must(!bad.length, bad.slice(0, 5).join(' ; '));
  await p.end();
});
/* ---- the ten reported problems, seen on the page ---- */
test('issue 1 and 2: one speed on the button, in the note and on the clock', async () => {
  const p = await page({ hash: '#1' }),
    say = [];
  for (const id of [1, 51]) {
    await p.evaluate((n) => PL360.openLab(n, { now: 1 }), id);
    await until(p, (n) => PL360.lab.id === n, id);
    const r = await p.evaluate(async () => {
      const L = PL360.lab,
        q = (s) => document.querySelector(s).textContent.trim();
      L.go(1);
      L.clk.play();
      const t0 = L.clk.t,
        a = performance.now();
      let last = a;
      const f = PL360.loop.onframe;
      let sum = 0;
      PL360.loop.onframe = (d) => {
        sum += d.sim;
        f(d);
      };
      while (sum < 0.4 && performance.now() - a < 6000) await new Promise((r) => setTimeout(r, 20));
      const x = (L.clk.t - t0) / sum;
      PL360.loop.onframe = f;
      void last;
      return { btn: q('[data-a="tm"]'), note: q('.deck .note'), x, all: document.querySelectorAll('.note').length };
    });
    const v = parseFloat(r.btn);
    must(Math.abs(r.x - v) < v * 0.02, `${id}: the button says ${r.btn}, the clock runs at ${r.x}`);
    must(v === 1 ? /^Real time/.test(r.note) : r.note.includes(r.btn), `${id}: button ${r.btn}, note "${r.note}"`);
    say.push(`${id}: ${r.btn}, "${r.note}"`);
  }
  await p.end();
  return say.join('; ');
});
test('issue 3: Settings names the renderer that is really running', async () => {
  const none = () => {
      const g = HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext = function (k, ...a) {
        return /webgl/.test(k) ? null : g.call(this, k, ...a);
      };
    },
    p = await page({ pre: none, set: { lang: 'en', preset: 'auto' }, hash: '#42' });
  must((await p.evaluate(() => PL360.stage.R.kind)) === 'canvas', 'not on 2D');
  await nap(1100);
  must(/2D/.test(await p.evaluate(() => document.querySelector('#toast')?.textContent || '')), 'the learner is not told');
  await p.evaluate(() => PL360.go('settings'));
  const r = await p.evaluate(() => ({ now: document.querySelector('[data-now]').textContent, on: document.querySelector('[data-set="preset"][aria-pressed="true"]')?.dataset.v, keep: JSON.parse(localStorage.getItem('physics-lab-360')).set.preset }));
  must(/2D/.test(r.now) && r.on === 'auto' && r.keep === 'auto', JSON.stringify(r));
  await p.end();
  return r.now;
});
test('issue 4: the instruments show the state of every picture', async () => {
  const p = await page({ hash: '#1' }),
    r = await p.evaluate(async () => {
      const L = PL360.lab;
      L.go(1);
      const f = PL360.loop.onframe,
        cell = document.querySelectorAll('.ins b');
      let late = 0,
        n = 0;
      PL360.loop.onframe = (d) => {
        f(d);
        if (!L.clk.on) return;
        n++;
        const s = L.st.state(),
          want = L.m.ins.map((g) => g.f(s, L.st.i));
        want.forEach((v, k) => {
          if (typeof v === 'number' && Math.abs(parseFloat(cell[k].textContent.replace('−', '-')) - v) > 0.51 * 10 ** -(L.m.ins[k].d ?? 2)) late++;
        });
      };
      L.clk.play();
      while (L.clk.on) await new Promise((r) => setTimeout(r, 20));
      PL360.loop.onframe = f;
      return { n, late };
    });
  must(r.n > 10 && r.late === 0, JSON.stringify(r));
  await p.end();
  return r.n + ' pictures, none behind';
});
test('issue 6: quality follows the device on every page and shows no message while it does', async () => {
  const p = await page({ hash: '#1', gl: 'auto', full: 1 }),
    r = await p.evaluate(() => {
      const S = PL360.stage,
        G = S.gov,
        a = G.level;
      must2(G, 'no automatic control');
      function must2(c, m) {
        if (!c) throw new Error(m);
      }
      const id = PL360.lab.id,
        i = JSON.stringify(PL360.lab.st.i);
      for (let k = 0; k < 900; k++) G.sample(70);
      return { a, b: G.level, dpr: S.lv.dpr, same: PL360.lab.id === id && JSON.stringify(PL360.lab.st.i) === i, on: document.querySelector('#toast.on')?.textContent || '' };
    });
  must(r.b > r.a && r.same && !r.on, JSON.stringify(r));
  await p.end();
  return `level ${r.a} to ${r.b}, sharpness ${r.dpr}`;
});
test('issue 7: messages cover no control', async () => {
  const p = await page({ hash: '#51' }),
    bad = [];
  for (const [w, h] of [[390, 844], [320, 568], [844, 390], [1366, 768]]) {
    await p.setViewport({ width: w, height: h, isMobile: w < 1000, hasTouch: w < 1000 });
    await nap(120);
    const r = await p.evaluate(async () => {
      PL360.stage.o.onfallback('lost');
      await new Promise((r) => setTimeout(r, 350));
      const t = document.querySelector('#toast').getBoundingClientRect(),
        hit = [];
      for (const e of document.querySelectorAll('button,input,select')) {
        const r = e.getBoundingClientRect();
        if (r.width && r.left < t.right - 1 && r.right > t.left + 1 && r.top < t.bottom - 1 && r.bottom > t.top + 1 && getComputedStyle(document.querySelector('#toast')).pointerEvents !== 'none') hit.push(e.dataset.a || e.className);
      }
      return hit;
    });
    if (r.length) bad.push(`${w}×${h}: ${r.join()}`);
  }
  must(!bad.length, bad.join('; '));
  await p.end();
});
test('issue 8: no wiping circle, a fade of a quarter second, none with reduced motion', async () => {
  const p = await page({ hash: '#1', set: { motion: true } }),
    t = await p.evaluate(async () => {
      const a = performance.now();
      PL360.openLab(2);
      let seen = 0;
      while (PL360.lab.id !== 2 || document.querySelector('.fade')) {
        if (document.querySelector('.iris')) seen++;
        await new Promise((r) => setTimeout(r, 8));
        if (performance.now() - a > 4000) break;
      }
      return { ms: performance.now() - a, seen };
    });
  must(!t.seen && t.ms < 900, JSON.stringify(t));
  await p.end();
  const q = await page({ save: { set: {} }, media: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
  must(await q.evaluate(() => PL360.store.data.set.motion === false && document.documentElement.classList.contains('still')), 'reduced motion is not followed');
  await q.evaluate(() => PL360.openLab(9));
  must(!(await q.evaluate(() => document.querySelector('.fade'))), 'fades with reduced motion');
  await q.end();
  return Math.round(t.ms) + ' ms including the new apparatus';
});
test('issue 9: the catalogue shows large named cards, with search and filters', async () => {
  const p = await page({ vp: { width: 320, height: 568 } });
  await p.evaluate(() => PL360.go('explore'));
  const r = await p.evaluate(() => {
    const c = [...document.querySelectorAll('.cards [data-e]')].filter((e) => e.querySelector('img') || e.tagName === 'BUTTON'),
      im = [...document.querySelectorAll('.cards img')].map((i) => i.getBoundingClientRect().width),
      ids = new Set(c.map((e) => e.dataset.e));
    return { n: ids.size, small: Math.min(...im), txt: document.querySelector('.cards').textContent.slice(0, 80) };
  });
  must(r.n === 100 && r.small >= 120, JSON.stringify(r));
  const find = async (w) => {
    await p.evaluate((w) => {
      const f = document.querySelector('.find');
      f.value = w;
      f.dispatchEvent(new Event('input', { bubbles: true }));
    }, w);
    await nap(260);
    return p.evaluate(() => [...new Set([...document.querySelectorAll('.cards [data-e]')].map((e) => +e.dataset.e))]);
  };
  must((await find('mirror')).includes(61), 'word search');
  must((await find('钟')).includes(51), 'Chinese search');
  must((await find('100')).includes(100), 'number search');
  must((await find('zzzz')).length === 0, 'no empty result');
  clean(p);
  await p.end();
  return `smallest picture ${Math.round(r.small)} px at 320 px`;
});
/* ---- using it hard ---- */
test('language, theme, quality and rotation in the middle of a run', async () => {
  const p = await page({ hash: '#51', gl: 'battery' });
  await p.evaluate(() => {
    PL360.lab.go(1);
    PL360.lab.set('L', 0.8);
    PL360.lab.clk.play();
  });
  await nap(400);
  const a = await p.evaluate(() => PL360.lab.clk.t);
  for (const l of ['zh', 'en', 'both'])
    await p.evaluate((l) => {
      PL360.store.data.set.lang = l;
      PL360.look();
      PL360.relabel();
    }, l);
  await p.setViewport({ width: 844, height: 390, isMobile: true, hasTouch: true });
  await nap(250);
  await p.evaluate(() => {
    PL360.store.data.set.theme = 'dark';
    PL360.look();
    PL360.stage.setPreset('balanced');
    PL360.stage.setPreset('2d');
    PL360.stage.setPreset('battery');
  });
  await nap(400);
  const r = await p.evaluate(() => ({ t: PL360.lab.clk.t, on: PL360.lab.clk.on, L: PL360.lab.st.i.L, w: PL360.stage.w, cw: PL360.stage.host.clientWidth, dark: document.documentElement.classList.contains('dark'), n: document.querySelectorAll('canvas.gl').length }));
  must(r.t > a && r.on, 'the run was interrupted ' + JSON.stringify(r));
  must(r.L === 0.8 && Math.abs(r.w - r.cw) < 2 && r.dark && r.n === 1, JSON.stringify(r));
  clean(p);
  await p.end();
});
test('100 changes of experiment leave no memory behind (3D)', async () => {
  const p = await page({ hash: '#1', gl: 'battery' }),
    go = (a, b2) =>
      p.evaluate(
        async (a, b2) => {
          for (let n = a; n <= b2; n++) {
            const id = ((n - 1) % 100) + 1;
            await PL360.openLab(id, { now: 1 });
            PL360.stage.frame(0.016, true);
          }
          await PL360.openLab(1, { now: 1 });
          PL360.stage.frame(0.016, true);
          const i = PL360.stage.R.r.info;
          return { g: i.memory.geometries, t: i.memory.textures, p: i.programs.length, js: Math.round((performance.memory?.usedJSHeapSize || 0) / 1e6) };
        },
        a,
        b2,
      );
  const a = await go(1, 12),
    c = await go(13, 60),
    d = await go(61, 100);
  must(d.g <= a.g + 6 && d.t <= a.t + 14, JSON.stringify([a, c, d]));
  clean(p);
  await p.end();
  return `shapes in memory ${a.g} → ${c.g} → ${d.g}, textures ${a.t} → ${c.t} → ${d.t}, script memory ${a.js} → ${c.js} → ${d.js} MB, ${d.p} shader programs`;
});
test('300 fast slider moves, 100 resets, 40 quick starts', async () => {
  const p = await page({ hash: '#29' });
  const r = await p.evaluate(async () => {
    const L = PL360.lab,
      q = (s) => document.querySelector(s);
    L.go(1);
    for (let k = 0; k < 300; k++) {
      const e = q('.body input[type=range]');
      e.value = +e.min + ((+e.max - +e.min) * ((k * 37) % 101)) / 100;
      e.dispatchEvent(new Event('input', { bubbles: true }));
      if (k % 30 === 0) await new Promise((r) => requestAnimationFrame(r));
    }
    for (let k = 0; k < 100; k++) q('[data-a="reset"]').click();
    for (let k = 0; k < 40; k++) q('[data-a="run"]').click();
    await new Promise((r) => setTimeout(r, 100));
    return { i: L.st.i, d: Object.fromEntries(L.m.p.map((p) => [p.k, p.v])), txt: q('.ins').textContent, hist: L.hist.length };
  });
  must(JSON.stringify(r.i) === JSON.stringify(r.d) && !/NaN|undefined/.test(r.txt) && r.hist <= 200, JSON.stringify(r));
  clean(p);
  await p.end();
});
test('the tab in the background: the experiment waits and goes on', async () => {
  const p = await page({ hash: '#51' });
  await p.evaluate(() => {
    PL360.lab.go(1);
    PL360.lab.clk.play();
  });
  await nap(200);
  const r = await p.evaluate(async () => {
    const L = PL360.lab;
    let hid = true;
    Object.defineProperty(document, 'hidden', { configurable: true, get: () => hid });
    document.dispatchEvent(new Event('visibilitychange'));
    const a = L.clk.t;
    await new Promise((r) => setTimeout(r, 900));
    const b = L.clk.t;
    hid = false;
    document.dispatchEvent(new Event('visibilitychange'));
    await new Promise((r) => setTimeout(r, 40));
    const c = L.clk.t;
    if (!L.clk.on) L.clk.play();
    await new Promise((r) => setTimeout(r, 300));
    return { a, b, c, d: L.clk.t };
  });
  must(r.b === r.a && r.c - r.b < 0.2 && r.d > r.c, JSON.stringify(r));
  await p.end();
});
test('graphics lost during a run: goes on in 2D from the same instant', async () => {
  const p = await page({ hash: '#52', gl: 'battery', set: { lang: 'en' } });
  await p.evaluate(() => {
    PL360.lab.go(1);
    PL360.lab.set('m', 3);
    PL360.lab.clk.play();
  });
  await nap(250);
  await p.evaluate(() => PL360.stage.R.r.getContext().getExtension('WEBGL_lose_context').loseContext());
  await until(p, () => PL360.stage.R.kind === 'canvas');
  await nap(200);
  const r = await p.evaluate(() => ({ m: PL360.lab.st.i.m, t: PL360.lab.clk.t, id: PL360.lab.id, tip: document.querySelector('#toast').textContent }));
  must(r.m === 3 && r.t > 0 && r.id === 52 && /2D/.test(r.tip), JSON.stringify(r));
  await p.end();
});
/* ---- saving ---- */
test('come back after closing: experiment, inputs, instant and note', async () => {
  const p = await page({ hash: '#36' });
  await p.evaluate(() => {
    const L = PL360.lab;
    L.go(1);
    L.set('a', 2.4);
    L.clk.seek(L.clk.T * 0.5);
    L.card.note = 'long arm';
    PL360.keep();
  });
  await p.goto('about:blank');
  await p.open();
  await p.evaluate(() => PL360.go('lab'));
  await until(p, () => PL360.page === 'lab' && PL360.lab.id === 36);
  const r = await p.evaluate(() => ({ a: PL360.lab.st.i.a, k: PL360.lab.clk.t / PL360.lab.clk.T, n: PL360.lab.card.note }));
  must(r.a === 2.4 && Math.abs(r.k - 0.5) < 0.02 && r.n === 'long arm', JSON.stringify(r));
  await p.end();
});
test('blocked storage: told once, everything else works', async () => {
  const p = await page({
    save: null,
    pre: () =>
      Object.defineProperty(window, 'localStorage', {
        get() {
          throw new DOMException('blocked', 'SecurityError');
        },
      }),
  });
  must(/saving|保存/.test(await p.evaluate(() => document.querySelector('#toast')?.textContent || '')), 'no message');
  await p.evaluate(async () => {
    document.querySelector('.veil [data-close]')?.click();
    PL360.stage.setPreset('2d');
    await PL360.openLab(3, { now: 1 });
    PL360.lab.go(1);
    PL360.lab.clk.seek(PL360.lab.clk.T);
    PL360.lab.redraw();
    document.querySelector('[data-a="rec"]').click();
  });
  must((await p.evaluate(() => PL360.lab.card.recs.length)) === 1, 'cannot record');
  clean(p);
  await p.end();
});
test('damaged saved data: the app starts and keeps the old text', async () => {
  const p = await page({ save: '{"v":3,"cards":{"1":', pre: () => (window.__noGL = 1) }),
    r = await p.evaluate(() => ({ k: localStorage.getItem('physics-lab-360-damaged'), page: PL360.page }));
  must(r.k?.startsWith('{"v":3') && r.page === 'home', JSON.stringify(r));
  clean(p);
  await p.end();
});
test('typed values: letters, huge, negative, comma, markup', async () => {
  const p = await page({ hash: '#20' });
  await p.evaluate(() => PL360.lab.go(1));
  const put = (v) =>
    p.evaluate((v) => {
      const i = document.querySelector('[data-n]');
      i.value = v;
      i.dispatchEvent(new Event('change', { bubbles: true }));
      return PL360.lab.st.i.M;
    }, v);
  must((await put('abc')) === 2, 'letters');
  must((await put('1e99')) === 8, 'huge');
  must((await put('-5')) === 1.1, 'negative');
  must((await put('3,5')) === 3.5, 'comma');
  must((await put('<img src=x onerror=alert(1)>')) === 3.5, 'markup');
  await p.evaluate(() => PL360.openLab(81, { now: 1 }));
  await until(p, () => PL360.lab.id === 81);
  await p.evaluate(() => {
    PL360.lab.go(1);
    PL360.lab.set('I', 0);
    PL360.lab.run();
  });
  must(/no field|没有磁场/.test(await p.evaluate(() => document.querySelector('.lab').textContent + document.querySelector('#toast')?.textContent)), 'no reason shown at zero current');
  must((await p.evaluate(() => PL360.lab.st.read())) === null, 'gave a reading');
  clean(p);
  await p.end();
});
test('finishing ten earns a badge; progress counts them', async () => {
  const cards = {};
  for (let n = 1; n < 10; n++) cards[n] = { id: n, pred: 0, recs: [{ i: {}, r: 1 }], cmp: true, ch: { i: {}, r: 1, ok: true }, note: '', when: 1 };
  cards[10] = { id: 10, pred: 1, fix: 1, recs: [{ i: {}, r: 1 }], cmp: true, ch: null, note: '', when: 1 };
  const p = await page({ save: { cards }, hash: '#10' });
  await p.evaluate(() => {
    const L = PL360.lab;
    L.go(4);
    document.querySelector('[data-a="chgo"]').click();
    L.set(L.x.ch.adj, L.x.ch.sol);
    const f = PL360.loop.onframe;
    PL360.loop.onframe = (d) => f({ ...d, sim: 1 });
    L.run();
  });
  await until(p, () => PL360.store.done(10));
  await nap(200);
  must(await p.evaluate(() => !!document.querySelector('.bdg,.veil,#toast.on')), 'nothing shown');
  await p.evaluate(() => {
    document.querySelector('.veil [data-close]')?.click();
    PL360.go('progress');
  });
  must((await p.evaluate(() => document.querySelector('.tot b').textContent)) === '10', 'count');
  await p.end();
});
test('upgrade from version 1 on the same address: work kept, new version shown, old offline copy replaced', async () => {
  /* the real version 1, taken out of this repository's own history */
  let old = process.env.V1;
  if (!old) {
    const d = fs.mkdtempSync(path.join(os.tmpdir(), 'pl-v1-'));
    execSync(`git archive 8a18e88 dist | tar -x -C "${d}"`);
    old = path.join(d, 'dist');
  }
  if (!fs.existsSync(old + '/index.html')) return 'version 1 is not here, skipped';
  let dir = old;
  const T = { html: 'text/html', js: 'text/javascript', css: 'text/css', webp: 'image/webp', png: 'image/png', webmanifest: 'application/manifest+json' },
    off = { v: false },
    srv = http.createServer((q, r) => {
      if (off.v) return q.socket.destroy();
      const f = path.join(dir, path.normalize(decodeURIComponent(q.url.split('?')[0]).replace('/physics-lab-360/', '') || 'index.html'));
      fs.readFile(f, (e, d) => (e ? r.writeHead(404).end() : r.writeHead(200, { 'content-type': T[f.split('.').pop()] || 'application/octet-stream', 'cache-control': /html$/.test(f) ? 'no-cache' : 'max-age=600' }).end(d)));
    });
  await new Promise((r) => srv.listen(0, '127.0.0.1', r));
  const url = `http://127.0.0.1:${srv.address().port}/physics-lab-360/`,
    save = { v: 2, set: { lang: 'en', theme: 'auto', renderer: 'canvas', quality: 'low', motion: false }, last: 51, cards: { 51: { id: 51, pred: 1, fix: 0, recs: [{ i: { L: 0.25, a: 3 }, r: 1.003 }, { i: { L: 1, a: 3 }, r: 2.006 }], cmp: true, ch: { i: { L: 0.5 }, r: 1.42, ok: true }, note: 'my own words', when: 1767000000000 } } },
    p = await page({ save, url, sw: 1, go: false });
  await p.goto(url, { waitUntil: 'load' });
  await p.waitForFunction('window.PL360');
  await p.evaluate(() => navigator.serviceWorker.ready.then(() => 1));
  await nap(700);
  const v1 = await p.evaluate(() => ({ n: PL360.d?.cards?.[51]?.note, c: caches.keys() }));
  must(v1.n === 'my own words', 'version 1 did not open');
  await p.goto('about:blank');
  dir = path.resolve(DIST);
  await p.goto(url, { waitUntil: 'load' });
  await p.waitForFunction('window.PL360');
  const r = await p.evaluate(() => ({ v: PL360.version, c: PL360.store?.data.cards[51], s: PL360.store?.data.set, done: PL360.store?.done(51), bak: !!localStorage.getItem('physics-lab-360-before-v2') }));
  must(/^2\./.test(r.v || ''), 'still version ' + r.v);
  must(r.done && r.c.note === 'my own words' && r.c.recs.length === 2 && r.s.preset === '2d' && r.s.lang === 'en' && r.bak, JSON.stringify(r));
  await p.evaluate(() => navigator.serviceWorker.ready.then(() => 1));
  await until(p, async () => (await caches.keys()).filter((k) => k.startsWith('pl360')).length === 1);
  /* and now without internet */
  off.v = true;
  await p.setOfflineMode(true);
  await p.goto('about:blank');
  await p.goto(url, { waitUntil: 'load' });
  await p.waitForFunction('window.PL360');
  must(/^2\./.test(await p.evaluate(() => PL360.version)), 'offline start shows the old version');
  await p.end();
  srv.close();
  return 'version 1 to ' + r.v;
});
/* ---- network ---- */
test('offline: opened galleries work, others explain and offer a retry; keeping all ten works', async () => {
  /* a server of its own that can be switched off: that also cuts the service worker off, which browser emulation does not */
  const own = await serve(DIST),
    p = await page({ sw: 1, url: own.url }),
    offline = async (v) => {
      own.net.off = v;
      await p.setOfflineMode(v);
    };
  await p.evaluate(() => navigator.serviceWorker.ready.then(() => 1));
  await nap(500);
  await p.open('#50');
  await until(p, () => PL360.lab?.id === 50);
  await nap(500);
  await offline(true);
  await p.goto('about:blank');
  await p.open('#50');
  await until(p, () => PL360.lab?.id === 50);
  await p.evaluate(() => PL360.openLab(95));
  await until(p, () => !!document.querySelector('#wait [data-r]'));
  must(/no internet|没有网络/.test(await p.evaluate(() => document.querySelector('#wait').textContent)), 'no reason given');
  await offline(false);
  await click(p, '#wait [data-r]');
  await until(p, () => PL360.lab.id === 95 && !document.querySelector('#wait'));
  await p.evaluate(() => PL360.go('settings'));
  await until(p, () => document.querySelector('[data-x="keep"]') && !document.querySelector('[data-x="keep"]').hidden);
  await click(p, '[data-x="keep"]');
  await until(p, () => /All ten|十个展厅都/.test(document.querySelector('[data-off]')?.textContent || ''));
  await offline(true);
  await p.goto('about:blank');
  await p.open('#77');
  await until(p, () => PL360.lab?.id === 77);
  await p.evaluate(() => PL360.go('explore'));
  await nap(500);
  must(await p.evaluate(() => [...document.querySelectorAll('.cards img')].slice(0, 6).every((i) => i.naturalWidth > 0)), 'pictures missing offline');
  await p.end();
  own.close();
});
test('a gallery that fails to download: reason, retry, and the rest stays usable', async () => {
  let block = true;
  const p = await page({
    net: async (p) => {
      await p.setRequestInterception(true);
      p.on('request', (r) => (block && /g05\.js/.test(r.url()) ? r.abort() : r.continue()));
    },
  });
  await p.evaluate(() => PL360.openLab(42));
  await until(p, () => !!document.querySelector('#wait [data-r]'));
  await click(p, '#wait [data-x]');
  must((await p.evaluate(() => PL360.page)) === 'home', 'the page behind is gone');
  await p.evaluate(() => PL360.openLab(42));
  await until(p, () => !!document.querySelector('#wait [data-r]'));
  block = false;
  await click(p, '#wait [data-r]');
  await until(p, () => PL360.lab.id === 42 && PL360.page === 'lab');
  await p.end();
});
test('missing pictures leave no broken images', async () => {
  const p = await page({
    net: async (p) => {
      await p.setRequestInterception(true);
      p.on('request', (r) => (/pics\//.test(r.url()) ? r.abort() : r.continue()));
    },
  });
  await p.evaluate(() => PL360.go('explore'));
  await nap(500);
  must(!(await p.evaluate(() => [...document.querySelectorAll('img')].some((i) => i.complete && !i.naturalWidth && i.getBoundingClientRect().width > 0 && i.getBoundingClientRect().top < innerHeight))), 'broken picture shown');
  must(!p.errs.filter((e) => !/Failed to load/.test(e)).length, p.errs.join('; '));
  await p.end();
});
test('start on a 10 Mbit/s line with a phone four times slower than this computer', async () => {
  const p = await page({ go: false, set: { preset: '2d' } }),
    c = await p.createCDPSession();
  await c.send('Network.enable');
  await c.send('Network.emulateNetworkConditions', { offline: false, latency: 40, downloadThroughput: 1.25e6, uploadThroughput: 6e5 });
  await c.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  let sent = 0;
  c.on('Network.loadingFinished', (e) => (sent += e.encodedDataLength));
  const t = Date.now();
  await p.goto(s.url, { waitUntil: 'domcontentloaded' });
  await p.waitForFunction(() => window.PL360 && document.querySelector('.hero .go'), { polling: 30 });
  const ready = Date.now() - t,
    r = await p.evaluate(() => ({ paint: Math.round(performance.getEntriesByName('first-contentful-paint')[0]?.startTime || 0) }));
  await p.end();
  must(ready < 3000, `usable after ${ready} ms`);
  return `first picture ${r.paint} ms, usable ${ready} ms, ${Math.round(sent / 1024)} KB sent, compressed as GitHub Pages does`;
});
test('2D drawing: every gauge shows its needle and its whole face', async () => {
  const p = await page({ hash: '#82' }),
    bad = [];
  let n = 0;
  for (const id of [4, 11, 12, 15, 17, 19, 41, 43, 44, 71, 72, 73, 82, 88, 89, 94, 96, 98]) {
    const r = await p.evaluate(async (id) => {
      await PL360.openLab(id, { now: 1, step: 1 });
      await new Promise((r) => setTimeout(r, 60));
      const S = PL360.stage,
        R = S.R,
        out = [];
      S.frame(0.016, true);
      /* find the printed faces, project the middle and look at the pixels around it */
      S.kit.g.traverse((o) => {
        if (!o.userData.back || o.geometry.parameters.width > 1.6 || !o.visible) return;
        const v = o.position.clone().setFromMatrixPosition(o.matrixWorld),
          e = R.vp.elements,
          w = e[3] * v.x + e[7] * v.y + e[11] * v.z + e[15],
          rad = ((o.geometry.parameters.width / 2) * R.H) / 2 / Math.tan((S.cam.fov * Math.PI) / 360) / w;
        v.applyMatrix4(R.vp);
        const X = (v.x * 0.5 + 0.5) * R.W,
          Y = (0.5 - v.y * 0.5) * R.H;
        let red = 0,
          pale = 0,
          all = 0;
        for (let y = Math.max(0, Y - rad * 0.6) | 0; y < Math.min(R.H, Y + rad * 0.6); y++)
          for (let x = Math.max(0, X - rad * 0.6) | 0; x < Math.min(R.W, X + rad * 0.6); x++) {
            const k = (y * R.W + x) * 4,
              [a, b, c] = [R.px[k], R.px[k + 1], R.px[k + 2]];
            all++;
            if (a > 110 && a > b * 1.5 && a > c * 1.5) red++;
            if (a > 170 && b > 170 && c > 170) pale++;
          }
        out.push({ red, pale: pale / all, rad: Math.round(rad) });
      });
      return out;
    }, id);
    if (!r.length) bad.push(`${id}: no gauge found`);
    for (const g of r) {
      n++;
      if (g.red < 3 || g.pale < 0.4) bad.push(`${id}: needle ${g.red} px, face ${g.pale.toFixed(2)}, radius ${g.rad}`);
    }
  }
  must(!bad.length, bad.join('; '));
  clean(p);
  await p.end();
  return n + ' gauges looked at';
});
/* contrast of every visible word against what is behind it: 4.5 to 1, large words 3 to 1. Words over pictures and disabled buttons are left out. */
const faint = ()=>{const P=c=>{const m=c.match(/[\d.]+/g).map(Number);if(/color\(srgb/.test(c))return[m[0]*255,m[1]*255,m[2]*255,m[3]??1];return[m[0],m[1],m[2],m[3]??1]},L=c=>{const f=c.slice(0,3).map(v=>{v/=255;return v<=.03928?v/12.92:((v+.055)/1.055)**2.4});return .2126*f[0]+.7152*f[1]+.0722*f[2]};
const out=new Set();const w=document.createTreeWalker(document.body,4);let n;while(n=w.nextNode()){const t=n.data.trim(),e=n.parentElement;if(!t||!e||/SCRIPT|STYLE|NOSCRIPT/.test(e.tagName)||!e.checkVisibility({checkOpacity:true,checkVisibilityCSS:true}))continue;const r=e.getBoundingClientRect();if(r.width<2||r.height<2)continue;
let q=e,bg=null,op=1,skip=0;while(q){const c=getComputedStyle(q);op*=+c.opacity;if(!bg){if(c.backgroundImage!=='none'){skip=1;break}const k=P(c.backgroundColor);if(k[3]>.95)bg=k;else if(k[3]>.02){if(k[3]<.6){skip=1;break}bg=k}}q=q.parentElement}
if(skip||!bg||e.closest('.hero,button:disabled,[aria-disabled=true]'))continue;const f=P(getComputedStyle(e).color),a=f[3]*op,m=f.slice(0,3).map((v,i)=>v*a+bg[i]*(1-a)),x=L(m),y=L(bg),k=(Math.max(x,y)+.05)/(Math.min(x,y)+.05),cs=getComputedStyle(e),big=parseFloat(cs.fontSize)>=24||(parseFloat(cs.fontSize)>=18.6&&+cs.fontWeight>=700);
if(k<(big?3:4.5))out.add(`${k.toFixed(2)} "${t.slice(0,28)}" ${e.className||e.tagName} in ${e.closest('[class]')?.className}`)}return[...out]};
for (const [lang, theme] of [['both', 'light'], ['en', 'dark'], ['zh', 'light'], ['both', 'dark']])
  test(`words are easy to read: ${lang}, ${theme}`, async () => {
    const card = { id: 51, pred: 1, fix: 0, recs: [{ i: { L: 0.25, a: 3 }, r: 1.0033 }, { i: { L: 1, a: 3 }, r: 2.0061 }], cmp: true, note: 'x', when: 1767100000000 },
      p = await page({ hash: '#51', set: { lang, theme }, save: { cards: { 51: card } } }),
      bad = [],
      look = async (n) => {
        await nap(330);
        for (const q of await p.evaluate(faint)) bad.push(n + ': ' + q);
      };
    for (let k = 0; k < 5; k++) {
      await p.evaluate((k) => PL360.lab.go(k), k);
      if (k === 1) {
        await p.evaluate(() => PL360.lab.clk.play());
        await nap(300);
        /* the run is over: Record can be pressed */
        await p.evaluate(() => {
          PL360.lab.clk.seek(PL360.lab.clk.T);
          PL360.lab.redrawTransport(1);
        });
        must(await p.evaluate(() => !document.querySelector('[data-a="rec"]').disabled), 'Record is not ready');
      }
      await look('step ' + (k + 1));
    }
    for (const g of ['home', 'explore', 'notebook', 'progress', 'settings']) {
      await p.evaluate((g) => PL360.go(g), g);
      await p.evaluate(() => document.querySelectorAll('details').forEach((d) => (d.open = true)));
      await look(g);
    }
    must(!bad.length, [...new Set(bad)].slice(0, 8).join('; '));
    clean(p);
    await p.end();
  });
/* ---- the extra rooms ---- */
test('time machine: stops at key moments, ghost, saved moment comes back', async () => {
  const p = await page({ hash: '#33' });
  const r = await p.evaluate(async () => {
    const L = PL360.lab,
      q = (s) => document.querySelector(s),
      nap = (ms) => new Promise((r) => setTimeout(r, ms));
    L.go(1);
    q('[data-a="tm"]').click();
    const f = q('[data-freeze]');
    f.checked = true;
    f.dispatchEvent(new Event('input', { bubbles: true }));
    L.freeze = true;
    q('[data-a="run"]').click();
    for (let k = 0; k < 300 && L.clk.on; k++) await nap(20);
    const at = L.clk.t,
      ev = L.clk.events()[0];
    q('[data-a="snap"]').click();
    const kept = L.card.snaps.at(-1).t;
    L.clk.seek(L.clk.T);
    L.redrawTransport();
    L.set('e', 0.9);
    q('[data-a="ghost"]').click();
    await nap(80);
    return { at, ev: ev.t, kept, ghost: !!PL360.stage.gk, marks: document.querySelectorAll('.mk i').length };
  });
  must(Math.abs(r.at - r.ev) < 1e-6, `stopped at ${r.at}, the bounce is at ${r.ev}`);
  must(r.kept === r.at && r.ghost && r.marks >= 1, JSON.stringify(r));
  clean(p);
  await p.end();
  return `froze at ${r.at.toFixed(3)} s`;
});
test('data lab: the point under the finger, the CSV and the engine agree', async () => {
  const p = await page({ hash: '#33', set: { lang: 'en' } });
  const r = await p.evaluate(async () => {
    const L = PL360.lab,
      q = (s) => document.querySelector(s),
      nap = (ms) => new Promise((r) => setTimeout(r, ms));
    L.go(1);
    L.clk.seek(L.clk.T);
    L.redraw();
    q('[data-a="rec"]').click();
    let txt;
    const mk = URL.createObjectURL;
    URL.createObjectURL = (b) => {
      b.text().then((t) => (txt = t));
      return mk.call(URL, b);
    };
    q('[data-a="more"]').click();
    q('.veil [data-m="data"]').click();
    await nap(200);
    const c = q('.graph'),
      b = c.getBoundingClientRect();
    for (const t of ['pointerdown', 'pointermove', 'pointerup']) c.dispatchEvent(new PointerEvent(t, { bubbles: true, pointerId: 1, isPrimary: true, clientX: b.left + b.width * 0.5, clientY: b.top + b.height * 0.5 }));
    await nap(60);
    const cell = [...document.querySelectorAll('.val td')].map((e) => e.textContent);
    q('[data-csv]').click();
    await nap(200);
    q('[data-z="in"]').click();
    q('[data-z="all"]').click();
    const row = txt?.split(/\r?\n/).filter((l) => /^[\d.-]+,/.test(l)) || [];
    const mid = row[Math.floor(row.length / 2)]?.split(',').map(Number) || [];
    return { cell, head: txt?.slice(0, 200), mid, y: L.m.at(mid[0], L.st.i).y, want: cell[1] && L.m.at(parseFloat(cell[1]), L.st.i).y };
  });
  must(r.cell.length >= 3 && Math.abs(parseFloat(r.cell[2]) - r.want) < 0.12, 'touch reading ' + JSON.stringify(r));
  must(r.mid.length >= 2 && Math.abs(r.mid[1] - r.y) < 1e-3 + Math.abs(r.y) * 1e-3, 'CSV ' + JSON.stringify(r));
  clean(p);
  await p.end();
  return `at ${r.cell[1]} s the graph reads ${r.cell[2]}, the engine ${r.want.toFixed(3)}`;
});
test('demonstration, 9:16 frame, big screen, picture and tour', async () => {
  const p = await page({ hash: '#51', set: { lang: 'en' } });
  const r = await p.evaluate(async () => {
    const S = PL360.show,
      q = (s) => document.querySelector(s),
      nap = (ms) => new Promise((r) => setTimeout(r, ms)),
      o = {};
    const f = PL360.loop.onframe;
    PL360.loop.onframe = (d) => f({ ...d, sim: 0.5 });
    S.start('demo');
    const said = new Set();
    for (let k = 0; k < 400 && S.phase < 5; k++) {
      said.add(q('.show .cap').textContent);
      await nap(10);
    }
    o.said = said.size;
    o.phase = S.phase;
    S.stop();
    S.start('creator');
    await nap(120);
    const b = q('.creator .frame').getBoundingClientRect();
    o.ratio = b.width / b.height;
    S.stop();
    S.start('present');
    await nap(80);
    o.big = !!q('.show.present');
    let shot = 0;
    const mk = URL.createObjectURL;
    URL.createObjectURL = (x) => {
      shot = x.size;
      return mk.call(URL, x);
    };
    await S.photo();
    await nap(200);
    o.shot = shot;
    S.stop();
    await S.start('tour');
    await nap(100);
    o.tour = PL360.lab.id;
    for (let k = 0; k < 1500 && PL360.lab.id === 1; k++) await nap(10);
    o.next = PL360.lab.id;
    S.stop();
    PL360.loop.onframe = f;
    o.back = !!q('.view canvas.gl');
    return o;
  });
  must(r.said >= 4 && r.phase >= 5, 'demonstration ' + JSON.stringify(r));
  must(Math.abs(r.ratio - 9 / 16) < 0.01, 'frame ' + r.ratio);
  must(r.big && r.shot > 4000, 'picture ' + r.shot);
  must(r.tour === 1 && r.next === 38 && r.back, 'tour ' + JSON.stringify(r));
  clean(p);
  await p.end();
});
test('first visit: welcome, choices, first experiment', async () => {
  const p = await page({ save: null });
  await until(p, () => !!document.querySelector('.wel'));
  await click(p, '.wel [data-w="lang"][data-v="en"]');
  await click(p, '.wel [data-w="level"][data-v="discover"]');
  await click(p, '.wel [data-w="go"]');
  await until(p, () => PL360.page === 'lab' && PL360.lab.id === 1);
  const r = await p.evaluate(() => ({ s: PL360.store.data.set, seen: PL360.store.data.seen.intro }));
  must(r.s.lang === 'en' && r.s.level === 'discover' && r.seen, JSON.stringify(r));
  await p.open();
  must(!(await p.evaluate(() => document.querySelector('.wel'))), 'welcome again on the second visit');
  await p.end();
});
test('printed report holds question, data, graph, result and conclusion', async () => {
  const p = await page({ hash: '#51', set: { lang: 'en' } });
  await p.evaluate(async () => {
    const L = PL360.lab;
    for (const v of [0.25, 1]) {
      L.go(1);
      L.set('L', v);
      L.clk.seek(L.clk.T);
      L.redraw();
      document.querySelector('[data-a="rec"]').click();
    }
    await PL360.report(51);
  });
  await until(p, () => window.__printed);
  const t = await p.evaluate(() => document.querySelector('.report').textContent + (document.querySelector('.report svg') ? ' [graph]' : ''));
  for (const w of ['Objective', 'Prediction', 'Measurements', '2.006', 'Conclusion', 'Limits', '[graph]']) must(t.includes(w), 'report lacks ' + w);
  await p.end();
});
test('walk through the museum (3D): move, travel to a stand, open it', async () => {
  const p = await page({ vp: { width: 800, height: 600, isMobile: false, hasTouch: false }, gl: 'battery' });
  await p.evaluate(() => PL360.go('walk'));
  await until(p, () => PL360.walk.scene);
  const r = await p.evaluate(async () => {
    const W = PL360.walk,
      skip = (s) => {
        const R = PL360.stage.R,
          f = R.render;
        R.render = () => {};
        for (let k = 0; k < s * 20; k++) W.frame(0.05);
        R.render = f;
      };
    const z = W.z;
    W.keys.add('w');
    skip(1);
    W.keys.clear();
    const moved = z - W.z;
    W.travel(...W.front(33));
    skip(30);
    return { moved, near: W.near, n: W.n };
  });
  must(r.moved > 0.5, 'did not walk');
  must(r.near === 33 || r.n === 33, JSON.stringify(r));
  await p.keyboard.press('Enter');
  await until(p, () => PL360.page === 'lab' && PL360.lab.id === 33);
  clean(p);
  await p.end();
});
const [sh, of] = (process.env.SHARD || '0/1').split('/').map(Number),
  run = tests.filter((t, i) => (!only || only.test(t[0])) && i % of === sh);
for (const [n, f] of run) {
  const t = Date.now();
  try {
    const note = await Promise.race([f(), nap(90000).then(() => Promise.reject(new Error('took longer than 90 s')))]);
    out.push({ name: n, ok: true, note: note || '', s: Math.round((Date.now() - t) / 100) / 10 });
    console.log('ok  ', n, note || '');
  } catch (e) {
    out.push({ name: n, ok: false, note: e.message.slice(0, 600) });
    console.log('FAIL', n, e.message.slice(0, 600));
    await b.close().catch(() => 0);
    b = await launch();
  }
}
await b.close().catch(() => 0);
s.close();
const dir = 'tests/results/app';
fs.mkdirSync(dir, { recursive: true });
for (const o of out) fs.writeFileSync(`${dir}/${o.name.replace(/\W+/g, '-').slice(0, 50)}.json`, JSON.stringify(o));
const rows = tests.map(([n]) => `${dir}/${n.replace(/\W+/g, '-').slice(0, 50)}.json`).filter((f) => fs.existsSync(f)).map((f) => JSON.parse(fs.readFileSync(f)));
fs.writeFileSync('tests/results/app.json', JSON.stringify({ when: new Date().toISOString(), where: 'headless Chromium with software graphics, emulated screens', pass: rows.filter((o) => o.ok).length, total: tests.length, rows }, null, 1));
console.log(out.filter((o) => o.ok).length + '/' + out.length, 'passed');
process.exit(out.every((o) => o.ok) ? 0 : 1);
