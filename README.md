# Physics Lab 360 · 物理实验室 360

One hundred interactive 3D physics experiments in English and Chinese. Predict, change one thing, run, record, compare, explain, then solve a challenge. It runs in a browser on a phone, tablet or computer, works offline after the first visit and needs no account.

Version 1.0.0, 30 December 2026.

## Try it

`dist/` is the finished app. It needs no build step and no server code.

```sh
cd dist
python3 -m http.server 8000
```

Open `http://localhost:8000`. Opening `dist/index.html` straight from a folder also works in most browsers, but then the offline copy and installing are switched off, and some browsers block saving.

## Online version

The app's files (`index.html`, `app.js`, `app.css`, `sw.js`, `manifest.webmanifest`, `pics/` and the icons) also stand at the top of this repository, so GitHub Pages can serve them. To turn Pages on:

1. On GitHub open **Settings**, then **Pages**.
2. Under **Build and deployment** pick **Deploy from a branch**, then the branch `main` and the folder `/ (root)`, and press **Save**.
3. After a minute or two the address appears at the top of that page.

All links inside the app are relative, so it works under `https://<name>.github.io/<repository>/`. Keep the `.nojekyll` file. A single experiment opens with its number, for example `…/#29`.

To update later, run `npm run build` and then `npm run site`, which copies `dist/` to the top. The app looks for a newer copy each time it is opened online.

## Build it yourself

```sh
npm install --ignore-scripts
npm run build            # needs Python 3 with Pillow; writes dist/
npm run site             # copies dist/ to the top of the repository for GitHub Pages
npm run reference        # the reference suite from the brief
npm run test:numeric     # 100 models against the reference, plus invariants
node tests/ui.mjs canvas 1-100   # plays every experiment in headless Chromium
node tests/ui.mjs webgl 1-100    # slow without a graphics card
node tests/app.mjs       # screens, saving, offline, faults
```

## Where things are

| Folder | What it holds |
|---|---|
| `src/core` | number tools, the experiment clock, 3D parts kit, camera, 2D canvas renderer, saving, sound |
| `src/cases` | the 100 physics models (`m01`–`m10`) |
| `src/worlds` | the ten rooms and the 100 apparatus (`r01`–`r10`) |
| `src/locales` | lessons, titles, glossary and sources in both languages |
| `src/ui` | the pages |
| `tests` | reference suite, number tests, play-through tests, results |
| `assets/references` | reference boards per world, rendered from the real meshes |
| `docs` | technical brief, QA report, case ledger, source register, gallery |

## Privacy

Progress stays in the browser on the device. There are no accounts, trackers, adverts or outside requests. The source links open other websites only when pressed.

## Credits

3D engine: three.js 0.169.0 (MIT), included in `dist/LICENSES.txt`. All apparatus, textures, texts, icons and sounds were made for this project. The reading links go mostly to OpenStax. See `docs/SOURCE_REGISTER.md`.
