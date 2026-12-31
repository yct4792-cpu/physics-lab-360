# Technical brief, version 2

## Shape of the app

- One page, one renderer, one frame loop (`src/main.js`). The open page decides what is drawn.
- **Model** (`src/cases/mNN.js`): plain functions with no drawing code. Inputs with units and limits, length of a run, state at time t, the reading, instruments, graph.
- **Station** (`src/core/station.js`): one run of one model. It cleans inputs, moves time, refuses invalid settings with a reason, lists key moments and gives a reading only when the run is finished. **Pair** runs two stations on one clock.
- **Apparatus** (`src/worlds/rNN.js`): built once from the shared equipment, then moved from the station's state. It never works out a reading.
- **Stage** and **View** (`src/core/stage.js`, `view.js`): camera, touch, light, quality, and the choice between WebGL and the 2D drawing.
- **Pages** (`src/ui`): the learning steps, notebook, data lab, showing mode.

## Time

- `requestAnimationFrame` gives the time that really passed. The clock takes all of it, however slow the device is. Only gaps above half a second (tab hidden, phone locked) are skipped, so nothing leaps on return.
- State is a function of time, or a stepped solution stored at fixed steps, so the number of pictures a second has no influence on a reading. Tested from 24 to 144.
- **Playback speed is one number:** physical seconds per real second. The button, the note and the clock all read it. Experiments outside human time (light, days, months) start at a named slow motion or time lapse. Steady readings are marked "Demonstration".

## Drawing

- three.js 0.169.0, bundled locally. No outside requests.
- Physically based materials, neutral tone mapping (it keeps colours true, which matters in the light gallery), an environment made from the room itself, soft shadows, contact shadows, ambient shading only on High and Ultra. Surfaces are made in code when first needed and shared.
- **Quality:** Automatic, Ultra, High, Balanced, Battery saver, Accessible 2D. Automatic lowers resolution, then shading, then shadows, and goes up again only after a long good spell.
- Drawing stops when nothing moves.
- Without WebGL, or when the graphics are lost, the same apparatus is drawn by `src/core/soft.js` on a 2D canvas, with the same inputs, readings and saved work.

## Loading and offline

- The start page loads the shell only. Each gallery (models, apparatus, lessons) is a file of its own, loaded when first opened, and the next one is fetched quietly.
- `sw.js` keeps the shell from the first visit, each gallery once opened, and all of them after "Keep all ten galleries on this device" in Settings. A new version replaces only its own old copies.

## Saving

Everything is in `localStorage` under `physics-lab-360`, format 3. See `MIGRATION.md`. Imports are cleaned field by field. If saving is blocked the app says so and keeps working.

## Scales and liberties

Where something is drawn larger or slower than life, the screen says so. What each model leaves out is under Explain, and in `SCIENCE_VALIDATION.md`. What is only an illustration is in the X-ray legend.
