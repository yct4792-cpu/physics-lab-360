# QA report

Physics Lab 360, version 1.0.0. Results written 2026-12-30 by `node tools/qa.mjs` from the files in `tests/results`.

**Where it was tested:** headless Chromium on a Linux machine with software graphics and emulated screen sizes. **It has not been tried on a real phone, in Safari, or with a real screen reader.** Those checks are still open.

## Results

| Gate | Result |
|---|---|
| Reference suite from the brief | 100 cases, 200 A and B readings match, 2,084 finite samples |
| Models against the reference | 100 of 100 |
| Invariants and convergence | 27 of 27 |
| Every challenge can be solved, every lesson complete | 100 of 100 |
| Played through in full 3D (WebGL) | 100 of 100 |
| Played through on the 2D canvas | 100 of 100 |
| Screens, input, saving and faults | 24 of 24 |

A play-through presses the real buttons: guess, record A, record B, compare, explain at three depths, solve the challenge. It then reads the save back and checks both readings against the reference. Runs are sped up by raising the playback rate.

## Screens, input, saving and faults

| Check | Result | Note |
|---|---|---|
| screen 390×844 | pass | experiment area 54% of height, picture 390×357 |
| screen 430×932 | pass | experiment area 55% of height, picture 430×409 |
| screen 768×1024 | pass | experiment area 55% of height, picture 768×463 |
| screen 1440×900 | pass | experiment area 100% of height, picture 928×799 |
| screen 844×390 | pass | experiment area 83% of height, picture 524×221 |
| other pages at 390×844 | pass |  |
| touch: drag a handle, turn and pinch | pass | x 0.04 → 0.127 |
| keyboard only | pass |  |
| change language, theme and size while it runs | pass |  |
| come back after closing | pass |  |
| reduced motion | pass |  |
| blocked storage | pass |  |
| missing pictures | pass |  |
| search and direct links | pass |  |
| odd input | pass |  |
| export, import, old saves, reset | pass |  |
| badge after ten | pass |  |
| creator view 9:16 | pass |  |
| no WebGL | pass |  |
| graphics lost during a run | pass |  |
| walk, collide, travel, ride, open | pass |  |
| long switching | pass | after 65 openings: geometries 30→30, textures 6→7, JS heap 19 MB, 8 shader programs |
| offline after the first visit | pass |  |
| names and order for screen readers | pass |  |

## Invariants

- pass: 001 fall time does not depend on mass in vacuum (1.000000 s)
- pass: 001 half-way: 1.22625 m fallen at 0.50 s
- pass: 001 air: light ball later, and thin air tends to the vacuum time (brass 1.0073 s, foam 1.1492 s, density 1e-7 gives 1.0000000 s)
- pass: 006 crossing time does not depend on the current
- pass: 021 energy stays constant along the rail (per kg, within 0.1%) (largest drift 5.43e-5)
- pass: 029 start just below 2.5 R falls, just above goes round, below R rolls back (2.45: fell, 2.55: through, 0.8: back)
- pass: 031 momentum is the same before and after docking (difference 5.3e-15)
- pass: 032 momentum and kinetic energy both kept (largest difference 3.4e-10)
- pass: 035 momentum sum stays zero
- pass: 038 angular momentum constant while the arms move
- pass: 043 buoyancy does not depend on depth
- pass: 044 work in equals work out
- pass: 051 the 3° swing agrees with the small-angle formula within 0.02%; 60° is longer (ratio 1.000171 at 3°, 1.0732 at 60°)
- pass: 063 below the critical angle light leaves, above it none does (critical 41.8103°, reflected 38.0% at 41°, 100% at 42°)
- pass: 064 the real image is upside down
- pass: 067 crossed filters block, a third at 45° lets a quarter through
- pass: 073 branch currents add up to the supply current (largest gap 2.8e-14 mA)
- pass: 072 the same current flows before and after
- pass: 078 63.2% at one time constant, also with double R (63.212% and 63.212%)
- pass: 080 −3.01 dB and −45° at cutoff (-3.0103 dB)
- pass: 085 the pulse flips when the magnet reverses, same area
- pass: 090 electric plus magnetic energy stays constant (largest drift 1.10e-12)
- pass: 092 ice and water stay at 0 °C while ice remains
- pass: 099 the summed spectrum matches σT⁴ within 0.1%
- pass: 100 heat in = work + heat out
- pass: step halving: RC decay changes by less than 1e-9 V
- pass: step halving: pendulum angle after 1 s changes by less than 1e-9

## Size and speed

- The finished app is 2018 KB in 113 files, before compression.
- Median time to draw one frame in these tests: WebGL 388 ms, slowest 1093 ms; canvas 6 ms, slowest 18 ms. These come from software graphics on a server and say nothing about a phone. **The 30 frames per second goal from the brief has not been measured on a phone.**

## Looked at by eye

Contact sheets of all 100 rigs in WebGL, and on the canvas renderer, plus ghost runs for 12 rigs, the pages at 390 × 844, the walk and the creator view.

## Science

Every linked page was opened and read on 2026-12-30. Differences between sources and the brief are listed at the end of `SOURCE_REGISTER.md`. The English and Chinese texts were written by an AI and **have not been reviewed by a physicist, a teacher or a native Chinese editor.**

## What is simplified

- Air drag exists only where a slider offers it. Friction, wire resistance and heat loss are left out where the lesson says so.
- 021 and 029 treat the car and the ball as sliding points. 029 says what a rolling ball would need.
- 034 uses one smooth force curve, 066 a point lamp, 065 a point hole, 068 slits without the single-slit envelope.
- 075's surface temperature is an example, not a data sheet value.
- Some things are drawn larger, slower or fewer than real: 070 light, 054 string, 057 wave crests, 068 and 069 slits, 077 gap, 094 movement.
- Four rigs change scale with their setting, so their A and B are compared on the chart and not as an overlaid ghost: 021, 029, 039, 040.
- The walk through the centre needs WebGL. Without it there is a floor plan with the same hundred doors.
- The creator view frames 9:16 for screen recording. The app does not export video.
