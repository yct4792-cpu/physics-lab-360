# Physics Lab 360 · 物理实验室 360

One hundred interactive 3D physics experiments in English and Chinese. Predict, change one thing, run, record, compare, explain, then solve a challenge. It runs in a browser on a phone, tablet or computer, works offline after the first visit and needs no account.

Version 2.0.0, 31 December 2026. Version 1 is the commit `8a18e88` in this repository.

![Five experiments before and after](docs/before-after/flagships.webp)

## Try it

`dist/` is the finished app. It needs no server code.

```sh
cd dist
python3 -m http.server 8000
```

Open `http://localhost:8000`. A single experiment opens with its number, for example `…/#29`. Opening `dist/index.html` straight from a folder does not load the galleries in most browsers, so use a small server as above.

## What is new in version 2

- **One honest clock.** 1× is real time. Slow motion and time lapse say how much, and every device gives the same result.
- **Better apparatus.** New materials, light and shadows, shared equipment, ten furnished rooms, five rebuilt flagships (001, 042, 051, 061, 071).
- **Hands on.** All 100 have a part or knob to drag, beside the sliders.
- **X-ray, time machine, What If, data lab.** Arrows with numbers and units, jump to key moments, run A and B side by side, plot and fit your own readings.
- **New screens.** Home, catalogue with large pictures, notebook with favourites and history, a presentation mode, a 9:16 view, a guided tour.
- **Works without 3D.** Accessible 2D has the same experiments and readings.
- **Your work is kept.** See `docs/MIGRATION.md`.

## Build and test

```sh
npm install --ignore-scripts
npm run build            # needs Python 3 with Pillow; writes dist/
npm run site             # copies dist/ to the top of the repository for GitHub Pages
npm run reference        # the reference suite from the original brief
npm run test:numeric     # 100 models against the reference, plus conservation checks
npm run test:engine      # clock, speed, quality control, saved work, words
node tests/ui.mjs canvas 1-100   # plays every experiment in headless Chromium
node tests/ui.mjs webgl 1-100    # the same in 3D, slow without a graphics card
node tests/app.mjs       # screens, fingers, keys, saving, offline, faults, long use
node tests/perf.mjs      # speed and memory
node tools/docs.mjs      # writes the reports in docs/ from the results
```

## Where things are

| Folder | What it holds |
|---|---|
| `src/core` | number tools, clock and pacing, quality control, camera, materials, equipment, 2D drawing, saving, sound |
| `src/cases` | the 100 physics models (`m01`–`m10`) and their key moments |
| `src/worlds` | the ten rooms and the 100 apparatus (`r01`–`r10`) |
| `src/locales` | lessons, titles, glossary, X-ray legends and sources in both languages |
| `src/ui` | the pages |
| `static/pics` | catalogue pictures, drawn from the apparatus themselves |
| `tests` | reference suite, all tests and their results |
| `docs` | the reports below |

## Reports

| File | |
|---|---|
| `docs/AUDIT_V1.md` | what was wrong in version 1, for all 100 |
| `docs/FIXED.md` | every repaired fault and its test |
| `docs/SCIENCE_VALIDATION.md` | equations, references, tolerance, errors, assumptions, sources |
| `docs/QA_MATRIX.md` | 19 checks on each of the 100, in 2D and 3D |
| `docs/VISUAL_REVIEW.md` | what was looked at and changed in each gallery |
| `docs/PERFORMANCE.md` | what was measured, and what still needs a real phone |
| `docs/LIMITATIONS.md` | what is not tested or not real |
| `docs/MIGRATION.md` | what happens to saved work |
| `docs/RELEASE.md` | GitHub Pages, release and rollback |
| `docs/before-after` | all 100, version 1 and version 2 |
| `ASSET_MANIFEST.json` | where every picture and part comes from |

## Online version

GitHub Pages serves the top of the branch `main`. Settings, Pages, "Deploy from a branch", `main`, `/ (root)`. The steps for a release and for going back are in `docs/RELEASE.md`.

## Privacy

Progress stays in the browser on the device. There are no accounts, trackers, adverts or outside requests. The source links open other websites only when pressed.

## Credits

3D engine: three.js 0.169.0 (MIT), text in `LICENSES.txt`. All apparatus, surfaces, texts, icons and sounds were made for this project. The reading links go mostly to OpenStax. See `docs/SOURCE_REGISTER.md`.
