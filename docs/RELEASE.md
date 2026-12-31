# Release and rollback

**The public site runs from the branch `main`, folder `/ (root)`. Version 2.0.0 was released there on 31 December 2026.** For later changes work on a separate branch. Nothing changes for visitors until it is merged into `main`.

## Before a release

```sh
npm install --ignore-scripts
npm run build
npm run reference
npm run test:numeric
npm run test:engine
node tests/ui.mjs canvas 1-100
node tests/ui.mjs webgl 1-100      # slow without a graphics card, may be split: 1-25, 26-50 ...
node tests/app.mjs
node tests/perf.mjs cost 1-100 && node tests/perf.mjs frames && node tests/perf.mjs long
node tools/docs.mjs
```

Then try it on a real phone: open one experiment of each gallery, turn the phone, lock and unlock it, switch to flight mode and open it again.

## Release

The finished app stands at the top of the repository as well as in `dist/`. After any change run `npm run build` and `npm run site` and commit. In the lines below `next` stands for the name of your branch.

```sh
git checkout main
git merge --ff-only next           # brings main to the new version, adds nothing else
git push origin main
```

Without a computer: on GitHub open a pull request from your branch into `main` and press **Merge**.

GitHub Pages needs a minute or two. Its pages may be kept by browsers for up to ten minutes, so some visitors see version 1 a little longer. After that the new version replaces the old offline copy by itself.

## GitHub Pages settings

Settings, Pages, "Deploy from a branch", branch `main`, folder `/ (root)`. All addresses inside the app are relative. Keep the file `.nojekyll`.

## Rollback

Version 1 is the commit `8a18e88`.

```sh
git checkout main
git checkout 8a18e88 -- .
git commit -m "Back to version 1.0.0"
git push origin main
```

This makes a new commit and rewrites nothing. Files that only version 2 has, such as `galleries/`, may stay. Version 1 does not read them. Learners who already opened version 2 keep the copy of their old work that is described in `MIGRATION.md`.
