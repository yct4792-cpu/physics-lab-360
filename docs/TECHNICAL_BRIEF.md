# Technical brief

## Shape of the app

- One page, one renderer, one clock. `src/main.js` runs a single animation frame loop. The page that is open decides what is drawn.
- **Model** (`src/cases/mNN.js`): plain functions with no drawing code. Each case lists its inputs with units and limits, how long a run lasts, the state at time t, the measured reading, three instruments and one graph.
- **Station** (`src/core/station.js`): one run of a model. It cleans inputs, advances time, refuses invalid settings and only gives a reading when the run is finished.
- **Apparatus** (`src/worlds/rNN.js`): builds the parts once and then moves them from the station's state. It never calculates physics of its own that ends up in a reading.
- **Stage** (`src/core/stage.js`): camera, touch, lighting, ghost run, and the choice between WebGL and the 2D canvas renderer.
- **Lab page** (`src/ui/lab.js`): predict, test, compare, explain, challenge.

## Numbers

- Readings come from the model and never from the reference table. Many models measure their own result: they find the crossing time, sum work along a path, solve a circuit by nodes, step a differential equation, trace rays or integrate a spectrum.
- `tests/numeric.mjs` compares each model with the separate reference suite from the brief at A, B, three inputs in between and both ends of the slider. The tolerance is the larger of 0.00001 and 0.1%.
- `tests/invariants.mjs` checks conservation of momentum and energy, mass independence, current balance, total reflection, limits, and step halving.
- The clock can be scrubbed. The state at a given time is the same whichever way you got there.

## Drawing

- three.js 0.169.0, bundled locally with esbuild. No outside requests.
- All geometry, materials and textures are made in code. Repeated parts are instanced. Only the open apparatus is in memory, and buffers are released when you leave it.
- If a phone is slow the app lowers resolution first and then shadows. Settings also has a manual choice.
- Without WebGL, or when the graphics context is lost, the same apparatus is drawn by a small software renderer on a 2D canvas (`src/core/soft.js`). Inputs, readings, goals and progress are the same. The walk through the centre becomes a floor plan with the same hundred doors.

## Scales and liberties

Where something is drawn larger or slower than life, the screen says so. Examples: the bridge gap (movement × 40), the capacitor gap, slit and grating spacing, slow motion for sound and light, and only some of the wave crests in the Doppler scene. The model limits are listed under *Explain* for every experiment.

## Saving

Everything is in `localStorage` under `physics-lab-360`, version 2, with a migration from version 1. Imports are cleaned field by field. If saving is blocked the app says so and keeps working.

## Offline

`sw.js` stores the app on the first visit from a web address. The network copy wins when there is one. A folder opened directly (`file://`) cannot install this.

## Known limits

See the end of `docs/QA_REPORT.md`.
