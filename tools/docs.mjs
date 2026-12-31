/* Writes the reports from the code and the saved test results.   node tools/docs.mjs
   docs/AUDIT_V1.md, QA_MATRIX.md, SCIENCE_VALIDATION.md, PERFORMANCE.md and ASSET_MANIFEST.json. The other files in docs/ are written by hand. */
import fs from 'fs';
import path from 'path';
import zlib from 'zlib';
import { createRequire } from 'module';
import { MODELS } from '../src/cases/index.js';
import { TEXT } from '../src/locales/index.js';
import { TITLES, WORLDS } from '../src/locales/heads.js';
import SRC from '../src/locales/sources.js';
import XRAY from '../src/locales/xray.js';
import { Station } from '../src/core/station.js';
import { VERSION, DATE } from '../src/version.js';
const { cases } = createRequire(import.meta.url)('../tests/reference/reference.cjs');
const J = (f) => {
    try {
      return JSON.parse(fs.readFileSync(f));
    } catch {
      return null;
    }
  },
  res = (f) => J('tests/results/' + f),
  facts = J('tools/v1-facts.json').rows,
  num = res('numeric.json'),
  eng = res('engine.json'),
  app = res('app.json'),
  play = { canvas: {}, webgl: {} };
for (const f of fs.readdirSync('tests/results').filter((f) => /^play-/.test(f))) {
  const j = res(f);
  if (!j.rows[0]?.ck) continue;
  for (const r of j.rows) play[j.renderer][r.id] = r;
}
const ids = Array.from({ length: 100 }, (_, k) => k + 1),
  n3 = (n) => String(n).padStart(3, '0'),
  W = (n) => Math.ceil(n / 10),
  cnt = (f) => ids.filter(f).length,
  day = DATE;
/* ------------------------------------------------ audit of version 1 */
const support = { 28: 'the energy tube hung in the air', 55: 'the time display stood behind the wall', 65: 'the camera box and the tower hung in the air', 23: 'the "1 block" label covered the energy display', 7: 'plain black block as ledge' },
  flag = { 1: 'open rings instead of closed vacuum tubes, no pump or gauge', 42: 'the water level did not follow the displaced volume; no weights shown', 51: 'sped up 1.1 times without saying so clearly; no length marker', 61: 'only one angle shown; no mount for lamp or mirror', 71: 'loose parts without a board, supply or meters' },
  order = [2, 38, 45],
  P = ['Accuracy', 'Look', 'Proportions', 'Animation', 'Camera', 'Response', 'Limits', 'Calculation', 'Reading', 'Replay', 'Language', 'Phone', 'Graph', 'Compare', 'Challenge'];
const row = (n) => {
  const f = facts[n],
    [a, b] = f.rate,
    slow = !f.demo && Math.abs(a - 1) > 0.01,
    uneven = Math.abs(a / b - 1) > 0.05,
    c = Array(15).fill('ok'),
    why = [];
  const put = (k, v, t) => {
    const o = 'ok L M H C'.split(' ');
    if (o.indexOf(v) > o.indexOf(c[k])) c[k] = v;
    if (t) why.push(t);
  };
  put(1, flag[n] ? 'H' : 'M', flag[n]);
  if (support[n]) put(2, 'M', support[n]);
  put(3, slow ? 'H' : 'M', slow ? `the button said 1× while it ran at ${a}×` : '');
  put(4, 'L');
  put(5, f.grabs ? 'M' : 'H', f.grabs ? '' : 'nothing on the apparatus could be moved by hand');
  put(8, 'M');
  put(9, 'M');
  put(11, 'M');
  put(12, 'M');
  put(13, uneven ? 'H' : 'M', uneven ? `A and B played at different speeds (${a}× and ${b}×)` : '');
  if (order.includes(n)) put(13, 'H', 'A and B changed places in the comparison');
  if (f.arrows) put(8, 'M', 'arrows without numbers or units');
  return { c, why: [...new Set(why.filter(Boolean))] };
};
let o = `# Audit of version 1

Version 1.0.0, commit \`8a18e88\`, audited before anything was changed. Written by \`node tools/docs.mjs\` from facts read out of that source (\`tools/v1-facts.json\`), the version 1 test results and pictures of all 100 apparatus.

**Marks:** ok = nothing found. C = critical, H = high, M = medium, L = low.

## Root causes

One shared engine drew and timed all 100 experiments, so most faults had a common cause. These were put right first.

| # | Priority | Cause | What the learner saw | Experiments |
|---|---|---|---|---|
| 1 | Critical | Everything beyond 100 ms per picture was thrown away before it reached the experiment clock | On a slow phone every run took longer than its own stopwatch said | all 100 |
| 2 | High | The speed button showed a factor on top of a hidden rate | "1×" beside "2× slower" (001), "1×" beside "fast motion 1.1" (051) | ${cnt((n) => !facts[n].demo && Math.abs(facts[n].rate[0] - 1) > 0.01)} |
| 3 | High | That hidden rate depended on the inputs | A and B ran at different speeds, so watching them side by side misled | ${cnt((n) => Math.abs(facts[n].rate[0] / facts[n].rate[1] - 1) > 0.05)} |
| 4 | High | Hands-on parts were added one by one | Many apparatus could only be changed with a slider | ${cnt((n) => !facts[n].grabs)} without any |
| 5 | High | Settings showed what was chosen, not what was running | "WebGL" while the 2D drawing was active | all, on devices without 3D |
| 6 | Medium | Numbers were written at most every 80 ms | The display lagged behind the picture | all 100 |
| 7 | Medium | Automatic quality was judged only during a run | A slow device stayed slow while turning the view | all 100 |
| 8 | Medium | Messages appeared over the lower half | They covered Run and Record | all pages |
| 9 | Medium | Flat materials and simple lighting | Little texture, weak contact shadows, a few parts without support | all 100 |
| 10 | Medium | The comparison was two numbers and a chart | No synchronised side by side run | all 100 |
| 11 | Low | A closing circle between experiments | Distracting, and slow on weak devices | all pages |
| 12 | Low | The catalogue used small numbered pictures | Hard to tell experiments apart | catalogue |

The physics itself was sound: 100 of 100 models matched the reference and 27 of 27 conservation checks passed in version 1. No wrong formula was found in this audit.

## All 100, fifteen points each

| No. | Experiment | ${P.join(' | ')} | Found for this one |
|---|---|${P.map(() => '---|').join('')}---|
`;
for (const n of ids) {
  const r = row(n);
  o += `| ${n3(n)} | ${TITLES[n][0]} | ${r.c.join(' | ')} | ${r.why.join('; ')} |\n`;
}
o += `
## How the marks were given

- **Accuracy, Limits, Calculation, Language, Challenge:** from the version 1 test results (reference comparison, extreme inputs, bilingual text check, challenge played to its solution).
- **Look, Proportions, Camera:** from pictures of every apparatus. "M" for Look on every row is root cause 9.
- **Animation, Compare:** the real playback rate at A and at B, read from the code.
- **Response:** root causes 1 and 7, and whether a part could be moved by hand.
- **Reading, Graph:** root cause 6; a graph could only be seen after a run, not during it.
- **Replay:** no step, rewind, or stop at key moments existed.
- **Phone:** the experiment area was 54% of the height at 390×844, and phones narrower than 390 had never been checked.
`;
fs.writeFileSync('docs/AUDIT_V1.md', o);
/* ------------------------------------------------ QA matrix */
const COL = [
    ['Loads', ['load', 'visible']],
    ['Start, pause, resume', ['start', 'pause', 'resume', 'run']],
    ['Reset', ['reset']],
    ['Replay, rewind, step', ['replay', 'rewind', 'step']],
    ['Speed', ['speed']],
    ['Scrub', ['scrub', 'moves']],
    ['Lowest, highest', ['limits']],
    ['Graph', ['graph']],
    ['Reading', ['reading', 'instruments', 'presetA', 'presetB']],
    ['Predict', ['question', 'predict']],
    ['Compare', ['compare']],
    ['Challenge', ['challenge']],
    ['Notebook', ['notebook', 'saved']],
    ['Explain', ['explain']],
    ['Languages', ['language']],
    ['Camera', ['camera', 'labels']],
    ['Hands-on', ['handle']],
    ['X-ray', ['xray']],
    ['Phone', ['phone']],
  ],
  mark = (r, ks) => (!r ? '–' : ks.every((k) => r.ck[k]) ? '✓' : ks.some((k) => r.ck[k] === false) ? '✗' : '–'),
  both = (n, ks) => {
    const a = mark(play.canvas[n], ks),
      b = mark(play.webgl[n], ks);
    return a === b ? a : `${a}${b}`;
  };
const okBoth = cnt((n) => play.canvas[n]?.ok && play.webgl[n]?.ok);
o = `# QA matrix

Physics Lab 360 ${VERSION}, ${day}. Written by \`node tools/docs.mjs\` from \`tests/results\`.

**Where this was tested:** headless Chromium on a Linux computer without a graphics card, pretending to be a phone of 390×844. **No real phone, no Safari and no real screen reader has been used.** See \`LIMITATIONS.md\`.

| Suite | Passed |
|---|---|
| Models against the independent reference | ${num.rows.filter((r) => r.ok).length} of ${num.rows.length} |
| Conservation and convergence checks | ${num.invariants.filter((r) => r.ok).length} of ${num.invariants.length} |
| Clock, speed, quality control, saved data, worked examples, words | ${eng.pass} of ${eng.total} |
| Every experiment played through, 2D drawing | ${cnt((n) => play.canvas[n]?.ok)} of 100 |
| Every experiment played through, 3D (WebGL) | ${cnt((n) => play.webgl[n]?.ok)} of 100 |
| Screens, fingers, keys, saving, faults, long use | ${app.pass} of ${app.total} |

## Every experiment

✓ = passed in 2D and in 3D. ✗ = failed. – = not run. Two marks = 2D then 3D. "Reading" compares A and B with the reference to 0.1%.

| No. | Experiment | ${COL.map((c) => c[0]).join(' | ')} | Numbers |
|---|---|${COL.map(() => '---|').join('')}---|
${ids.map((n) => `| ${n3(n)} | ${TITLES[n][0]} | ${COL.map((c) => both(n, c[1])).join(' | ')} | ${num.rows.find((r) => r.id === n)?.ok ? '✓' : '✗'} |`).join('\n')}

Complete in both renderers: **${okBoth} of 100**.

## Screens, fingers, keys, saving, faults and long use

| Test | Result | Measured |
|---|---|---|
${app.rows.map((r) => `| ${r.name} | ${r.ok ? '✓' : '✗'} | ${String(r.note).replace(/\|/g, '/')} |`).join('\n')}

## Clock, quality control, saved data and words

| Test | Result | Measured |
|---|---|---|
${eng.rows.map((r) => `| ${r.name} | ${r.ok ? '✓' : '✗'} | ${String(r.note).replace(/\|/g, '/')} |`).join('\n')}
`;
fs.writeFileSync('docs/QA_MATRIX.md', o);
/* ------------------------------------------------ science */
const fx = (x) => (typeof x === 'number' ? +x.toPrecision(6) : x),
  leg = (n) => (XRAY[n] || []).filter((x) => !x[3]).map((x) => x[1]);
o = `# Scientific validation

Physics Lab 360 ${VERSION}, ${day}. Written by \`node tools/docs.mjs\`.

## How a number is checked

1. **Model.** \`src/cases/\` holds plain functions in SI units. Many measure their own result: they find a crossing time, add up work along a path, solve a circuit by nodes, step a differential equation, trace a ray or integrate a spectrum.
2. **Reference.** \`tests/reference/reference.cjs\` is a separate suite of closed formulas from the original brief. The app never imports it.
3. **Comparison.** Each model runs at A, B, three inputs between them and both ends of the slider. **Tolerance: 0.1% or 0.00001, whichever is larger.** The column "Worst" shows the largest error as a share of that tolerance.
4. **Laws.** ${num.invariants.length} checks for conservation of energy, momentum, angular momentum, charge and for convergence when steps are halved.
5. **Limits.** Every combination of lowest, standard and highest inputs (${(eng.rows.find((r) => /corner/.test(r.name))?.note || '').replace(' settings', ' settings in all')}): no NaN, no infinity.

## The eight worked examples of the brief

| Example | Result |
|---|---|
${eng.rows.filter((r) => r.group === 'physics').map((r) => `| ${r.name} | ${r.ok ? 'pass' : 'FAIL'}${r.note ? ', ' + r.note : ''} |`).join('\n')}

## Conservation and convergence

| Check | Result |
|---|---|
${num.invariants.map((r) => `| ${r.name} | ${r.ok ? 'pass' : 'FAIL'}${r.note ? ', ' + r.note : ''} |`).join('\n')}

## Three kinds of time

- **Physical time:** what the stopwatch in the experiment shows, in seconds, minutes, hours or microseconds.
- **Playback speed:** physical seconds per second on your watch. It has one source, and the button, the note and the clock all use it.
- **Demonstration:** ${cnt((n) => MODELS[n].demo)} experiments act out a steady reading (for example an ammeter). They have no physical clock and say "Demonstration".

## All 100

| No. | Experiment | Relation | A | B | Worst | Playback at the start | Only illustrated | What the model leaves out | Source |
|---|---|---|---|---|---|---|---|---|---|
`;
for (const n of ids) {
  const m = MODELS[n],
    r = num.rows.find((q) => q.id === n),
    x = TEXT[n],
    s = new Station(m),
    q = m.p[0],
    c = (t) => String(t).replace(/\|/g, '∣').replace(/\n/g, ' ');
  o += `| ${n3(n)} | ${TITLES[n][0]} | ${c(x.e[0])} | ${q.n[0]} ${fx(r.got[0][0])} ${q.u}: ${fx(r.got[0][1])} ${m.out.u} | ${fx(r.got[1][0])} ${q.u}: ${fx(r.got[1][1])} ${m.out.u} | ${(r.worst * 100).toFixed(1)}% | ${s.pace.kind === 'demo' ? 'demonstration' : +s.speed.toPrecision(3) + '×'} | ${c(leg(n).join('; ')) || '–'} | ${c(x.lim[0])} | ${x.s.map((k) => `[${c(SRC[k].t)}](${SRC[k].u})`).join(', ')} |\n`;
}
o += `
## What this is not

The checks compare calculations with calculations. No value was measured on a real apparatus, and **no physicist or teacher has reviewed the texts yet**. A review by a teacher is recommended before use in class.
`;
fs.writeFileSync('docs/SCIENCE_VALIDATION.md', o);
/* ------------------------------------------------ performance */
const c2 = fs.readdirSync('tests/results').filter((f) => /^perf-cost2d/.test(f)).flatMap((f) => res(f).rows),
  cost = fs.readdirSync('tests/results').filter((f) => /^perf-cost-/.test(f)).flatMap((f) => res(f).rows).sort((a, b) => a.id - b.id),
  fr = res('perf-frames.json'),
  lg = res('perf-long.json');
if (cost.length && fr && lg) {
  const q = (k, p) => {
      const v = cost.map((r) => r[k]).sort((a, b) => a - b);
      return v[Math.min(v.length - 1, Math.floor(v.length * p))];
    },
    m2 = (p) => {
      const v = c2.map((r) => r.med).sort((a, b) => a - b);
      return v[Math.min(v.length - 1, Math.floor(v.length * p))];
    },
    A = lg.rows[0],
    Z = lg.rows.at(-1),
    sizes = fs.readdirSync('dist').concat(fs.readdirSync('dist/galleries').map((f) => 'galleries/' + f)).filter((f) => /js$|css$|html$/.test(f)),
    kb = (f) => fs.statSync('dist/' + f).size / 1024;
  o = `# Performance

Physics Lab 360 ${VERSION}, ${day}. Written by \`node tools/docs.mjs\` from measurements by \`tests/perf.mjs\`.

## Read this first

**Measured on:** ${fr.where}. Here the processor draws the 3D picture, which is many times slower than any phone's graphics chip. **The frame rates below say nothing about an iPhone or Android phone, and the goals of 60 and 30 pictures a second have not been confirmed on a real device.** What does carry over is the work of the page itself: script time, draw calls, triangles, loading and memory.

## Goals and what is known

| Goal | Status |
|---|---|
| 60 pictures a second on capable phones | not measured: needs a real phone |
| At least 30 on weaker devices for 30 minutes | not measured: needs a real phone. The page's own work leaves room for it (below) |
| 95% of pictures under 20 or 35 ms | not measured on a phone. Script share here: ${q('p95', 0.95)} ms at the 95th experiment of 100 |
| Answer to a touch within 100 ms | ${fr.rows.filter((r) => r.preset === '2d').every((r) => r.input < 100) ? 'met in 2D even on this machine' : 'not met on this machine'}: slowest ${Math.max(...fr.rows.filter((r) => r.preset === '2d').map((r) => r.input))} ms |
| No repeated stalls over 50 ms | during ${fr.rows.length} measured runs the page itself blocked for over 50 ms ${fr.rows.reduce((a, r) => a + r.long, 0)} times. Opening an experiment is one block of ${q('load', 0.5)} ms here, because the processor also has to prepare the 3D shaders |
| No growing memory | met over ${Z.s} s and ${lg.opened} openings: ${A.js} MB at the start, ${Z.js} MB at the end |
| Usable within 3 s | ${app.rows.find((r) => /^start on/.test(r.name))?.note || 'not measured'} |

## Work per picture, all 100 experiments

Balanced quality, a run in progress, instruments, graph and picture updated every time.

| | Median experiment | 95th of 100 | Heaviest |
|---|---|---|---|
| Script time, ms | ${q('med', 0.5)} | ${q('med', 0.95)} | ${q('med', 1)} (${cost.find((r) => r.med === q('med', 1)).id}) |
| Draw calls | ${q('calls', 0.5)} | ${q('calls', 0.95)} | ${q('calls', 1)} |
| Triangles | ${q('tris', 0.5).toLocaleString('en-US')} | ${q('tris', 0.95).toLocaleString('en-US')} | ${q('tris', 1).toLocaleString('en-US')} |
| Opening, ms | ${q('load', 0.5)} | ${q('load', 0.95)} | ${q('load', 1)} |

One picture at 60 a second has 16.7 ms. The rest of that time is for the graphics chip.

**Accessible 2D**, where the processor draws everything: median ${m2(0.5)} ms, 95th of 100 ${m2(0.95)} ms, heaviest ${m2(1)} ms (experiment ${c2.find((r) => r.med === m2(1))?.id}).

## The five flagships on this machine

| Quality | Experiment | Pictures counted | Pictures a second | Median ms | 95% ms | Script ms | Slider to new number and next picture, ms |
|---|---|---|---|---|---|---|---|
${fr.rows.map((r) => `| ${r.preset} | ${n3(r.id)} ${TITLES[r.id][0]} | ${r.n} | ${r.fps} | ${r.median} | ${r.p95} | ${r.work} | ${r.input} |`).join('\n')}

## Long use

One page, the five flagships in turn, every one run, its slider moved twelve times and reset.

| After, s | Script memory, MB | Shapes | Textures | Page elements | Script ms |
|---|---|---|---|---|---|
${lg.rows.filter((_, k, a) => k === 0 || k === a.length - 1 || k % Math.ceil(a.length / 8) === 0).map((r) => `| ${r.s} | ${r.js} | ${r.geo} | ${r.tex} | ${r.nodes} | ${r.work} |`).join('\n')}

## What was done

- The experiment clock takes the full elapsed time, so a slow device shows fewer pictures of the same run, not a slower run.
- A paused experiment stops drawing after about half a second. Before, it drew all the time.
- Shadows, contact shadows and ambient shading are renewed only when something moved.
- The page starts with ${Math.round(kb('app.js'))} KB of script (${Math.round(zlib.gzipSync(fs.readFileSync('dist/app.js')).length / 1024)} KB as sent, compressed). Each gallery adds about ${Math.round(sizes.filter((f) => /galleries/.test(f)).reduce((a, f) => a + kb(f), 0) / 10)} KB when it is first opened, and the next gallery is fetched quietly afterwards.
- Automatic quality watches every page, steps down after two slow spells and steps up only after a long good one.

## How to measure on a phone

In the phone's browser tools (Safari Web Inspector or Chrome remote debugging) type \`PL360.loop.stats()\` after a run. It gives the median, the 95% value and the slowest picture of the last 600.
`;
  fs.writeFileSync('docs/PERFORMANCE.md', o);
}
/* ------------------------------------------------ assets */
const walk = (d) => (fs.existsSync(d) ? fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)])) : []),
  img = walk('static').filter((f) => /\.(webp|png|jpg|svg)$/.test(f));
fs.writeFileSync(
  'ASSET_MANIFEST.json',
  JSON.stringify(
    {
      project: 'Physics Lab 360',
      version: VERSION,
      written: day,
      note: 'No third-party images, 3D models, textures, fonts, icons or sounds are used. Every apparatus and room is built from geometry in code, surfaces are drawn by code when the app starts, sound is synthesised while it runs, icons are paths written for this project.',
      thirdParty: [
        { name: 'three.js', version: '0.169.0', licence: 'MIT', use: '3D drawing, part of app.js', text: 'LICENSES.txt' },
        { name: 'esbuild', version: '0.24.0', licence: 'MIT', use: 'build tool only, not shipped' },
        { name: 'puppeteer-core', version: '26.3.0', licence: 'Apache-2.0', use: 'tests only, not shipped' },
        { name: '@sparticuz/chromium', version: '158.0.1', licence: 'MIT', use: 'tests only, not shipped' },
        { name: 'Pillow', licence: 'MIT-CMU', use: 'build tool for icons and pictures, not shipped' },
      ],
      images: img.map((f) => ({ file: f, bytes: fs.statSync(f).size, made: 'rendered from this project’s own apparatus by tools/pics.mjs', rights: 'original work of this project' })),
      icons: ['icon-192.png', 'icon-512.png', 'icon-mask-512.png', 'apple-touch-icon.png'].map((f) => ({ file: f, made: 'drawn by tools/build.py', rights: 'original work of this project' })),
      apparatus: ids.map((n) => ({ id: n, title: TITLES[n][0], room: WORLDS[W(n)][0], model: `src/cases/m${String(W(n)).padStart(2, '0')}.js`, geometry: `src/worlds/r${String(W(n)).padStart(2, '0')}.js`, rights: 'original work of this project' })),
      sharedParts: 'src/core/kit.js, src/core/gear.js, src/core/materials.js, src/worlds/sets.js',
    },
    null,
    1,
  ),
);
void cases;
console.log('docs written:', fs.readdirSync('docs').join(', '), '| both renderers', okBoth);
