# Performance

Physics Lab 360 2.0.0, 2026-12-31. Written by `node tools/docs.mjs` from measurements by `tests/perf.mjs`.

## Read this first

**Measured on:** Intel(R) Xeon(R) Processor @ 2.10GHz, 4 cores, no graphics card, headless Chromium with SwiftShader. Here the processor draws the 3D picture, which is many times slower than any phone's graphics chip. **The frame rates below say nothing about an iPhone or Android phone, and the goals of 60 and 30 pictures a second have not been confirmed on a real device.** What does carry over is the work of the page itself: script time, draw calls, triangles, loading and memory.

## Goals and what is known

| Goal | Status |
|---|---|
| 60 pictures a second on capable phones | not measured: needs a real phone |
| At least 30 on weaker devices for 30 minutes | not measured: needs a real phone. The page's own work leaves room for it (below) |
| 95% of pictures under 20 or 35 ms | not measured on a phone. Script share here: 5.6 ms at the 95th experiment of 100 |
| Answer to a touch within 100 ms | met in 2D even on this machine: slowest 25 ms |
| No repeated stalls over 50 ms | during 20 measured runs the page itself blocked for over 50 ms 0 times. Opening an experiment is one block of 695 ms here, because the processor also has to prepare the 3D shaders |
| No growing memory | met over 600 s and 255 openings: 13.4 MB at the start, 13.4 MB at the end |
| Usable within 3 s | first picture 200 ms, usable 1239 ms, 429 KB sent, compressed as GitHub Pages does |

## Work per picture, all 100 experiments

Balanced quality, a run in progress, instruments, graph and picture updated every time.

| | Median experiment | 95th of 100 | Heaviest |
|---|---|---|---|
| Script time, ms | 1.2 | 1.9 | 3.5 (60) |
| Draw calls | 99 | 257 | 279 |
| Triangles | 66,706 | 116,506 | 166,126 |
| Opening, ms | 695 | 1003 | 1262 |

One picture at 60 a second has 16.7 ms. The rest of that time is for the graphics chip.

**Accessible 2D**, where the processor draws everything: median 4.6 ms, 95th of 100 6.8 ms, heaviest 7.4 ms (experiment 42).

## The five flagships on this machine

| Quality | Experiment | Pictures counted | Pictures a second | Median ms | 95% ms | Script ms | Slider to new number and next picture, ms |
|---|---|---|---|---|---|---|---|
| 2d | 001 Twin drop | 157 | 58.2 | 16.7 | 16.8 | 6.2 | 17.3 |
| 2d | 051 Pendulum clock | 157 | 60 | 16.7 | 16.8 | 3.7 | 16.9 |
| 2d | 042 Float dock | 157 | 60 | 16.7 | 16.8 | 7.2 | 16.9 |
| 2d | 061 Mirror maze | 156 | 60 | 16.7 | 16.8 | 13.4 | 25 |
| 2d | 071 Ohm bridge | 157 | 60 | 16.7 | 16.7 | 4.5 | 17.6 |
| battery | 001 Twin drop | 27 | 9.5 | 33.4 | 216.7 | 2.1 | 422.5 |
| battery | 051 Pendulum clock | 24 | 9.7 | 33.4 | 233.4 | 1.5 | 207.9 |
| battery | 042 Float dock | 18 | 7.6 | 33.4 | 316.7 | 2.2 | 495.9 |
| battery | 061 Mirror maze | 34 | 17 | 33.3 | 250 | 1.3 | 415.9 |
| battery | 071 Ohm bridge | 30 | 11.3 | 33.4 | 433.3 | 1.6 | 445.8 |
| balanced | 001 Twin drop | 7 | 4.8 | 216.7 | 366.7 | 3.1 | 949.9 |
| balanced | 051 Pendulum clock | 20 | 10.3 | 16.7 | 450 | 2 | 347.5 |
| balanced | 042 Float dock | 15 | 6.6 | 16.7 | 433.4 | 4 | 702.2 |
| balanced | 061 Mirror maze | 24 | 17.3 | 16.7 | 250 | 2 | 720.9 |
| balanced | 071 Ohm bridge | 19 | 11.3 | 16.7 | 400 | 2.8 | 443.7 |
| high | 001 Twin drop | 4 | 4.8 | 250 | 350 | 3.6 | 1316.6 |
| high | 051 Pendulum clock | 4 | 7.3 | 149.9 | 366.7 | 2.4 | 1226.9 |
| high | 042 Float dock | 3 | 36 | 33.4 | 33.4 | 3.2 | 2490.5 |
| high | 061 Mirror maze | 5 | 5.8 | 33.3 | 416.6 | 2.9 | 924.3 |
| high | 071 Ohm bridge | 5 | 5.4 | 133.3 | 416.7 | 3.6 | 1268.8 |

## Long use

One page, the five flagships in turn, every one run, its slider moved twelve times and reset.

| After, s | Script memory, MB | Shapes | Textures | Page elements | Script ms |
|---|---|---|---|---|---|
| 12 | 13.4 | 76 | 11 | 193 | 1.9 |
| 98 | 13.4 | 76 | 11 | 193 | 1.7 |
| 191 | 13.4 | 76 | 11 | 193 | 1.8 |
| 293 | 13.4 | 76 | 11 | 193 | 2.1 |
| 382 | 13.4 | 76 | 11 | 193 | 1.3 |
| 452 | 13.4 | 76 | 11 | 193 | 1.3 |
| 521 | 13.4 | 76 | 11 | 193 | 1.4 |
| 590 | 13.4 | 76 | 11 | 193 | 1.5 |
| 600 | 13.4 | 76 | 11 | 193 | 1.4 |

## What was done

- The experiment clock takes the full elapsed time, so a slow device shows fewer pictures of the same run, not a slower run.
- A paused experiment stops drawing after about half a second. Before, it drew all the time.
- Shadows, contact shadows and ambient shading are renewed only when something moved.
- The page starts with 805 KB of script (252 KB as sent, compressed). Each gallery adds about 44 KB when it is first opened, and the next gallery is fetched quietly afterwards.
- Automatic quality watches every page, steps down after two slow spells and steps up only after a long good one.

## How to measure on a phone

In the phone's browser tools (Safari Web Inspector or Chrome remote debugging) type `PL360.loop.stats()` after a run. It gives the median, the 95% value and the slowest picture of the last 600.
