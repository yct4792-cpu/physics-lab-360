# Saved work: from version 1 to version 2

A learner who used version 1 on the same address keeps everything. It happens by itself when version 2 opens for the first time.

1. The old text is copied, unchanged, to `physics-lab-360-before-v2` in the browser's storage.
2. It is read and written back in the new format (`"v": 3`).

| Version 1 | Version 2 |
|---|---|
| Guess, final answer, readings, comparison, challenge, own words, date | The same |
| Last opened experiment, unfinished set-up | The same |
| Language, theme, reduced motion, explanation level | The same |
| Picture quality (high, mid, low) and renderer (canvas) | One setting: High, Balanced, Battery saver or Accessible 2D |
| – | New and empty: favourites, guess history, comparison history, saved moments, saved set-ups |
| – | Filled from the old dates: recently opened, days with practice |

Damaged text is copied to `physics-lab-360-damaged` and the app starts fresh. Values that make no sense are dropped one by one, the rest is kept.

**Going back to version 1:** version 1 does not know the new format. To return a device's old work, put the text of `physics-lab-360-before-v2` back under `physics-lab-360`. Work done in version 2 is not in it.

**Moving to another device:** Notebook, Export, then Import on the other one. The file holds saved work only, no name and no account.

Tested in `tests/engine.mjs` (each format, damaged and hostile data) and in `tests/app.mjs` "upgrade from version 1", which starts the real version 1, saves work, swaps the site for version 2 and opens it again, also without internet.
