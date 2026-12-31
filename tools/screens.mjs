/* Pictures of the pages for docs/screenshots.   node tools/screens.mjs [part of a name]   Emulated screens, software graphics. */
import fs from 'fs';
import { execFileSync } from 'child_process';
import { launch, watch, serve } from './browser.mjs';
const s = await serve('dist'),
  nap = (ms) => new Promise((r) => setTimeout(r, ms)),
  cards = {
    51: { id: 51, pred: 0, fix: 0, recs: [[0.25, 1.0033], [1, 2.0061], [0.5, 1.4187], [0.75, 1.7375]].map(([L, r]) => ({ i: { L, a: 3 }, r })), cmp: true, note: 'Four times the string, twice the time.', when: 1767100000000 },
    1: { id: 1, pred: 2, fix: 2, recs: [{ i: { m: 0.05, h: 5 }, r: 1.0096 }, { i: { m: 1, h: 5 }, r: 1.0096 }], cmp: true, when: 1767000000000 },
  },
  S = [
    ['home-390x844', 390, 844, '', ''],
    ['home-1440x900', 1440, 900, '', ''],
    ['explore-390x844', 390, 844, '', "PL360.go('explore')"],
    ['explore-1024x768', 1024, 768, '', "PL360.go('explore')"],
    ['notebook-390x844', 390, 844, '', "PL360.go('notebook')"],
    ['progress-390x844', 390, 844, '', "PL360.go('progress')"],
    ['settings-390x844', 390, 844, '', "PL360.go('settings')"],
    ['lab-001-390x844', 390, 844, '#1', ''],
    ['lab-042-430x932', 430, 932, '#42', ''],
    ['lab-061-844x390', 844, 390, '#61', ''],
    ['lab-071-768x1024', 768, 1024, '#71', ''],
    ['lab-051-1440x900', 1440, 900, '#51', ''],
    ['lab-051-chinese-390x844', 390, 844, '#51', '', { lang: 'zh', theme: 'dark' }],
    ['lab-051-2d-390x844', 390, 844, '#51', '', { preset: '2d' }],
  ].filter((x) => !process.argv[2] || new RegExp(process.argv[2]).test(x[0])),
  dir = 'docs/screenshots';
fs.mkdirSync(dir, { recursive: true });
let k = 0;
await Promise.all(
  [0].map(async () => {
    while (k < S.length) {
      const b = await launch(); /* a fresh browser each time: several 3D pages in one are too much for software graphics */
      const [name, W, H, hash, js, set] = S[k++],
        cx = await b.createBrowserContext(),
        p = await cx.newPage(),
        errs = watch(p);
      await p.setBypassServiceWorker(true);
      await p.setViewport({ width: W, height: H, isMobile: W < 1100, hasTouch: W < 1100, deviceScaleFactor: 1 });
      await p.evaluateOnNewDocument((c, set) => localStorage.setItem('physics-lab-360', JSON.stringify({ v: 3, set: { lang: 'en', theme: 'light', motion: false, preset: 'high', level: 'investigate', ...set }, seen: { intro: 1, grab: 1 }, last: 51, cards: c })), cards, set || {});
      await p.goto(s.url + hash, { waitUntil: 'load' });
      await p.waitForFunction('window.PL360');
      await nap(1500);
      if (js) await p.evaluate(js);
      if (hash) {
        await p.waitForFunction('PL360.lab?.st');
        await p.evaluate(() => {
          const r = document.querySelector('.scrub');
          r.value = 550;
          r.dispatchEvent(new Event('input', { bubbles: true }));
        });
      }
      await nap(3500);
      await p.screenshot({ path: `/tmp/scr-${name}.png`, captureBeyondViewport: false });
      execFileSync('python3', ['-I', '-c', 'import sys;from PIL import Image;Image.open(sys.argv[1]).convert("RGB").save(sys.argv[2],quality=84,method=6)', `/tmp/scr-${name}.png`, `${dir}/${name}.webp`]);
      console.log(name, errs.join(' ').slice(0, 200));
      await b.close();
    }
  }),
);
s.close();
process.exit(0);
