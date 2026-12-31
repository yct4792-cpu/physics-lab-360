# Master prompt

The full brief for this app is `Physics_Lab_360_Duet.txt`, kept unchanged, together with `Knowledge_360_Production_Standards.md`. To continue the work with Claude or another developer, hand over the whole folder with this text:

> You are continuing Physics Lab 360, version 2.0.0. Read `Physics_Lab_360_Duet.txt`, `Knowledge_360_Production_Standards.md`, `docs/TECHNICAL_BRIEF.md`, `docs/LIMITATIONS.md` and `HANDOFF.txt` first.
>
> Rules that stay: one hundred experiments with their IDs, inputs, units and A and B settings unchanged. Physics lives in `src/cases` and is checked against `tests/reference/reference.cjs`, which is never edited or imported by the app. Drawing code in `src/worlds` only shows the state it is given. English and simplified Chinese for every visible word. Every explanation is original and carries a source that has been opened and read. No outside requests, no accounts, no trackers. Works in WebGL and on the 2D canvas with the same readings.
>
> Before you call anything finished: `npm run reference`, `npm run test:numeric`, `npm run test:engine`, `npm run build`, `node tests/ui.mjs canvas 1-100`, `node tests/ui.mjs webgl 1-100`, `node tests/app.mjs`. Look at a picture of each changed experiment. Report what was tried on a real device and what was only emulated. Never publish, push or deploy without the owner's yes.

To add an experiment, write a model entry, an apparatus entry, a lesson entry and a reference row, then run the checks above.
