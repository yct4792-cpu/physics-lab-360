# Audit of version 1

Version 1.0.0, commit `8a18e88`, audited before anything was changed. Written by `node tools/docs.mjs` from facts read out of that source (`tools/v1-facts.json`), the version 1 test results and pictures of all 100 apparatus.

**Marks:** ok = nothing found. C = critical, H = high, M = medium, L = low.

## Root causes

One shared engine drew and timed all 100 experiments, so most faults had a common cause. These were put right first.

| # | Priority | Cause | What the learner saw | Experiments |
|---|---|---|---|---|
| 1 | Critical | Everything beyond 100 ms per picture was thrown away before it reached the experiment clock | On a slow phone every run took longer than its own stopwatch said | all 100 |
| 2 | High | The speed button showed a factor on top of a hidden rate | "1×" beside "2× slower" (001), "1×" beside "fast motion 1.1" (051) | 35 |
| 3 | High | That hidden rate depended on the inputs | A and B ran at different speeds, so watching them side by side misled | 20 |
| 4 | High | Hands-on parts were added one by one | Many apparatus could only be changed with a slider | 64 without any |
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

| No. | Experiment | Accuracy | Look | Proportions | Animation | Camera | Response | Limits | Calculation | Reading | Replay | Language | Phone | Graph | Compare | Challenge | Found for this one |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 001 | Twin drop | ok | H | ok | H | L | M | ok | ok | M | M | ok | M | M | M | ok | open rings instead of closed vacuum tubes, no pump or gauge; the button said 1× while it ran at 0.5×; arrows without numbers or units |
| 002 | Moon jump | ok | M | ok | H | L | M | ok | ok | M | M | ok | M | M | H | ok | the button said 1× while it ran at 0.335×; A and B played at different speeds (0.335× and 1×); A and B changed places in the comparison; arrows without numbers or units |
| 003 | Speed gates | ok | M | ok | M | L | M | ok | ok | M | M | ok | M | M | M | ok | arrows without numbers or units |
| 004 | Turbo rail | ok | M | ok | M | L | H | ok | ok | M | M | ok | M | M | M | ok | nothing on the apparatus could be moved by hand; arrows without numbers or units |
| 005 | Brake trail | ok | M | ok | M | L | H | ok | ok | M | M | ok | M | M | M | ok | nothing on the apparatus could be moved by hand; arrows without numbers or units |
| 006 | River ferry | ok | M | ok | H | L | H | ok | ok | M | M | ok | M | M | M | ok | the button said 1× while it ran at 2×; nothing on the apparatus could be moved by hand; arrows without numbers or units |
| 007 | Table roll | ok | M | M | H | L | M | ok | ok | M | M | ok | M | M | M | ok | plain black block as ledge; the button said 1× while it ran at 0.25×; arrows without numbers or units |
| 008 | Basket arc | ok | M | ok | H | L | M | ok | ok | M | M | ok | M | M | M | ok | the button said 1× while it ran at 0.5×; arrows without numbers or units |
| 009 | Passing train | ok | M | ok | H | L | H | ok | ok | M | M | ok | M | M | H | ok | the button said 1× while it ran at 1.67×; nothing on the apparatus could be moved by hand; A and B played at different speeds (1.67× and 1×); arrows without numbers or units |
| 010 | Carousel speed | ok | M | ok | M | L | M | ok | ok | M | M | ok | M | M | M | ok | arrows without numbers or units |
| 011 | Cargo sled | ok | M | ok | H | L | M | ok | ok | M | M | ok | M | M | H | ok | the button said 1× while it ran at 0.354×; A and B played at different speeds (0.354× and 0.612×); arrows without numbers or units |
| 012 | Tug arena | ok | M | ok | M | L | M | ok | ok | M | M | ok | M | M | M | ok | arrows without numbers or units |
| 013 | Grip test | ok | M | ok | M | L | H | ok | ok | M | M | ok | M | M | M | ok | nothing on the apparatus could be moved by hand; arrows without numbers or units |
| 014 | Tilt track | ok | M | ok | M | L | M | ok | ok | M | M | ok | M | M | H | ok | A and B played at different speeds (1× and 0.5×); arrows without numbers or units |
| 015 | Spring scale | ok | M | ok | M | L | M | ok | ok | M | M | ok | M | M | M | ok | arrows without numbers or units |
| 016 | Lift scale | ok | M | ok | M | L | H | ok | ok | M | M | ok | M | M | M | ok | nothing on the apparatus could be moved by hand; arrows without numbers or units |
| 017 | Static limit | ok | M | ok | M | L | H | ok | ok | M | M | ok | M | M | M | ok | nothing on the apparatus could be moved by hand; arrows without numbers or units |
| 018 | Bend tester | ok | M | ok | H | L | M | ok | ok | M | M | ok | M | M | H | ok | the button said 1× while it ran at 1.57×; A and B played at different speeds (1.57× and 0.524×); arrows without numbers or units |
| 019 | Wind tunnel | ok | M | ok | M | L | H | ok | ok | M | M | ok | M | M | M | ok | nothing on the apparatus could be moved by hand; arrows without numbers or units |
| 020 | Counterweights | ok | M | ok | H | L | H | ok | ok | M | M | ok | M | M | M | ok | the button said 1× while it ran at 0.5×; nothing on the apparatus could be moved by hand; arrows without numbers or units |
| 021 | Coaster canyon | ok | M | ok | M | L | H | ok | ok | M | M | ok | M | M | M | ok | nothing on the apparatus could be moved by hand; arrows without numbers or units |
| 022 | Tower crane | ok | M | ok | M | L | H | ok | ok | M | M | ok | M | M | M | ok | nothing on the apparatus could be moved by hand; arrows without numbers or units |
| 023 | Flyby gate | ok | M | M | H | L | H | ok | ok | M | M | ok | M | M | H | ok | the "1 block" label covered the energy display; the button said 1× while it ran at 1.2×; nothing on the apparatus could be moved by hand; A and B played at different speeds (1.2× and 0.6×); arrows without numbers or units |
| 024 | Elastic vault | ok | M | ok | M | L | M | ok | ok | M | M | ok | M | M | M | ok |  |
| 025 | Angled haul | ok | M | ok | M | L | M | ok | ok | M | M | ok | M | M | M | ok | arrows without numbers or units |
| 026 | Power race | ok | M | ok | M | L | H | ok | ok | M | M | ok | M | M | H | ok | nothing on the apparatus could be moved by hand; A and B played at different speeds (1× and 2.4×) |
| 027 | Generator losses | ok | M | ok | M | L | H | ok | ok | M | M | ok | M | M | M | ok | nothing on the apparatus could be moved by hand |
| 028 | Friction heater | ok | M | M | M | L | H | ok | ok | M | M | ok | M | M | M | ok | the energy tube hung in the air; nothing on the apparatus could be moved by hand; arrows without numbers or units |
| 029 | Loop summit | ok | M | ok | H | L | H | ok | ok | M | M | ok | M | M | H | ok | the button said 1× while it ran at 0.6×; nothing on the apparatus could be moved by hand; A and B played at different speeds (0.6× and 0.634×); arrows without numbers or units |
| 030 | Battery runway | ok | M | ok | H | L | H | ok | ok | M | M | ok | M | M | H | ok | the button said 1× while it ran at 3600×; nothing on the apparatus could be moved by hand; A and B played at different speeds (3600× and 1200×) |
| 031 | Docking cars | ok | M | ok | H | L | H | ok | ok | M | M | ok | M | M | H | ok | the button said 1× while it ran at 1.33×; nothing on the apparatus could be moved by hand; A and B played at different speeds (1.33× and 0.5×); arrows without numbers or units |
| 032 | Elastic swap | ok | M | ok | H | L | H | ok | ok | M | M | ok | M | M | M | ok | the button said 1× while it ran at 0.6×; nothing on the apparatus could be moved by hand; arrows without numbers or units |
| 033 | Bounce tower | ok | M | ok | H | L | M | ok | ok | M | M | ok | M | M | M | ok | the button said 1× while it ran at 0.6×; arrows without numbers or units |
| 034 | Cushion landing | ok | M | ok | H | L | H | ok | ok | M | M | ok | M | M | H | ok | the button said 1× while it ran at 0.12×; nothing on the apparatus could be moved by hand; A and B played at different speeds (0.12× and 0.3×); arrows without numbers or units |
| 035 | Skater pair | ok | M | ok | H | L | H | ok | ok | M | M | ok | M | M | M | ok | the button said 1× while it ran at 0.5×; nothing on the apparatus could be moved by hand; arrows without numbers or units |
| 036 | Balance beam | ok | M | ok | M | L | M | ok | ok | M | M | ok | M | M | M | ok | arrows without numbers or units |
| 037 | Door torque | ok | M | ok | M | L | M | ok | ok | M | M | ok | M | M | M | ok | arrows without numbers or units |
| 038 | Spin chair | ok | M | ok | M | L | H | ok | ok | M | M | ok | M | M | H | ok | nothing on the apparatus could be moved by hand; A and B changed places in the comparison; arrows without numbers or units |
| 039 | Gear wall | ok | M | ok | M | L | H | ok | ok | M | M | ok | M | M | M | ok | nothing on the apparatus could be moved by hand |
| 040 | Rolling race | ok | M | ok | H | L | H | ok | ok | M | M | ok | M | M | M | ok | the button said 1× while it ran at 0.8×; nothing on the apparatus could be moved by hand; arrows without numbers or units |
| 041 | Dive bell | ok | M | ok | M | L | M | ok | ok | M | M | ok | M | M | M | ok | arrows without numbers or units |
| 042 | Float dock | ok | H | ok | M | L | H | ok | ok | M | M | ok | M | M | M | ok | the water level did not follow the displaced volume; no weights shown; nothing on the apparatus could be moved by hand; arrows without numbers or units |
| 043 | Sunken treasure | ok | M | ok | M | L | H | ok | ok | M | M | ok | M | M | M | ok | nothing on the apparatus could be moved by hand; arrows without numbers or units |
| 044 | Hydraulic lift | ok | M | ok | M | L | H | ok | ok | M | M | ok | M | M | M | ok | nothing on the apparatus could be moved by hand; arrows without numbers or units |
| 045 | River throat | ok | M | ok | H | L | H | ok | ok | M | M | ok | M | M | H | ok | the button said 1× while it ran at 0.4×; nothing on the apparatus could be moved by hand; A and B changed places in the comparison; arrows without numbers or units |
| 046 | Fountain jet | ok | M | ok | H | L | M | ok | ok | M | M | ok | M | M | M | ok | the button said 1× while it ran at 0.7×; arrows without numbers or units |
| 047 | Venturi windows | ok | M | ok | M | L | H | ok | ok | M | M | ok | M | M | M | ok | nothing on the apparatus could be moved by hand; arrows without numbers or units |
| 048 | U-tube gauge | ok | M | ok | M | L | H | ok | ok | M | M | ok | M | M | M | ok | nothing on the apparatus could be moved by hand; arrows without numbers or units |
| 049 | Raft load | ok | M | ok | M | L | H | ok | ok | M | M | ok | M | M | M | ok | nothing on the apparatus could be moved by hand |
| 050 | Waterwheel | ok | M | ok | M | L | H | ok | ok | M | M | ok | M | M | M | ok | nothing on the apparatus could be moved by hand |
| 051 | Pendulum clock | ok | H | ok | H | L | M | ok | ok | M | M | ok | M | M | H | ok | sped up 1.1 times without saying so clearly; no length marker; the button said 1× while it ran at 1.11×; A and B played at different speeds (1.11× and 2.23×) |
| 052 | Spring dance | ok | M | ok | H | L | M | ok | ok | M | M | ok | M | M | H | ok | the button said 1× while it ran at 0.314×; A and B played at different speeds (0.314× and 0.628×); arrows without numbers or units |
| 053 | Ripple ruler | ok | M | ok | H | L | H | ok | ok | M | M | ok | M | M | M | ok | the button said 1× while it ran at 0.3×; nothing on the apparatus could be moved by hand |
| 054 | Guitar string | ok | M | ok | H | L | M | ok | ok | M | M | ok | M | M | M | ok | the button said 1× while it ran at 0.02× |
| 055 | Echo cave | ok | M | M | H | L | M | ok | ok | M | M | ok | M | M | H | ok | the time display stood behind the wall; the button said 1× while it ran at 0.0667×; A and B played at different speeds (0.0667× and 0.333×) |
| 056 | Beat studio | ok | M | ok | H | L | H | ok | ok | M | M | ok | M | M | M | ok | the button said 1× while it ran at 0.25×; nothing on the apparatus could be moved by hand |
| 057 | Passing whistle | ok | M | ok | H | L | H | ok | ok | M | M | ok | M | M | M | ok | the button said 1× while it ran at 0.25×; nothing on the apparatus could be moved by hand; arrows without numbers or units |
| 058 | Pipe organ | ok | M | ok | M | L | M | ok | ok | M | M | ok | M | M | M | ok |  |
| 059 | Sound sphere | ok | M | ok | M | L | M | ok | ok | M | M | ok | M | M | M | ok |  |
| 060 | Phase pool | ok | M | ok | M | L | H | ok | ok | M | M | ok | M | M | M | ok | nothing on the apparatus could be moved by hand |
| 061 | Mirror maze | ok | H | ok | M | L | M | ok | ok | M | M | ok | M | M | M | ok | only one angle shown; no mount for lamp or mirror |
| 062 | Underwater beam | ok | M | ok | M | L | M | ok | ok | M | M | ok | M | M | M | ok |  |
| 063 | Light trap | ok | M | ok | M | L | M | ok | ok | M | M | ok | M | M | M | ok |  |
| 064 | Camera focus | ok | M | ok | M | L | M | ok | ok | M | M | ok | M | M | M | ok |  |
| 065 | Pinhole city | ok | M | M | M | L | M | ok | ok | M | M | ok | M | M | M | ok | the camera box and the tower hung in the air |
| 066 | Shadow stage | ok | M | ok | M | L | M | ok | ok | M | M | ok | M | M | M | ok |  |
| 067 | Polarizer wheels | ok | M | ok | M | L | M | ok | ok | M | M | ok | M | M | M | ok |  |
| 068 | Double slit | ok | M | ok | M | L | H | ok | ok | M | M | ok | M | M | M | ok | nothing on the apparatus could be moved by hand |
| 069 | Rainbow grating | ok | M | ok | M | L | H | ok | ok | M | M | ok | M | M | M | ok | nothing on the apparatus could be moved by hand |
| 070 | Glass race | ok | M | ok | H | L | H | ok | ok | M | M | ok | M | M | M | ok | the button said 1× while it ran at 3.75e-9×; nothing on the apparatus could be moved by hand |
| 071 | Ohm bridge | ok | H | ok | M | L | M | ok | ok | M | M | ok | M | M | M | ok | loose parts without a board, supply or meters |
| 072 | Series train | ok | M | ok | M | L | H | ok | ok | M | M | ok | M | M | M | ok | nothing on the apparatus could be moved by hand |
| 073 | Parallel lanes | ok | M | ok | M | L | H | ok | ok | M | M | ok | M | M | M | ok | nothing on the apparatus could be moved by hand |
| 074 | Divider tower | ok | M | ok | M | L | H | ok | ok | M | M | ok | M | M | M | ok | nothing on the apparatus could be moved by hand |
| 075 | Resistor glow | ok | M | ok | M | L | H | ok | ok | M | M | ok | M | M | M | ok | nothing on the apparatus could be moved by hand |
| 076 | Charge counter | ok | M | ok | M | L | H | ok | ok | M | M | ok | M | M | H | ok | nothing on the apparatus could be moved by hand; A and B played at different speeds (1× and 1.67×) |
| 077 | Capacitor plates | ok | M | ok | M | L | M | ok | ok | M | M | ok | M | M | M | ok | arrows without numbers or units |
| 078 | RC sunrise | ok | M | ok | H | L | H | ok | ok | M | M | ok | M | M | H | ok | the button said 1× while it ran at 0.5×; nothing on the apparatus could be moved by hand; A and B played at different speeds (0.5× and 0.6×) |
| 079 | RC sunset | ok | M | ok | H | L | H | ok | ok | M | M | ok | M | M | M | ok | the button said 1× while it ran at 0.5×; nothing on the apparatus could be moved by hand |
| 080 | Filter mixer | ok | M | ok | M | L | H | ok | ok | M | M | ok | M | M | M | ok | nothing on the apparatus could be moved by hand |
| 081 | Compass ring | ok | M | ok | M | L | H | ok | ok | M | M | ok | M | M | M | ok | nothing on the apparatus could be moved by hand; arrows without numbers or units |
| 082 | Coil core | ok | M | ok | M | L | H | ok | ok | M | M | ok | M | M | M | ok | nothing on the apparatus could be moved by hand; arrows without numbers or units |
| 083 | Sliding wire | ok | M | ok | M | L | H | ok | ok | M | M | ok | M | M | M | ok | nothing on the apparatus could be moved by hand; arrows without numbers or units |
| 084 | Flux window | ok | M | ok | M | L | M | ok | ok | M | M | ok | M | M | M | ok | arrows without numbers or units |
| 085 | Magnet plunge | ok | M | ok | H | L | H | ok | ok | M | M | ok | M | M | H | ok | the button said 1× while it ran at 0.0455×; nothing on the apparatus could be moved by hand; A and B played at different speeds (0.0455× and 0.182×); arrows without numbers or units |
| 086 | Rotor lab | ok | M | ok | M | L | H | ok | ok | M | M | ok | M | M | M | ok | nothing on the apparatus could be moved by hand; arrows without numbers or units |
| 087 | Hand generator | ok | M | ok | H | L | H | ok | ok | M | M | ok | M | M | H | ok | the button said 1× while it ran at 0.503×; nothing on the apparatus could be moved by hand; A and B played at different speeds (0.503× and 0.126×) |
| 088 | Transformer twins | ok | M | ok | M | L | H | ok | ok | M | M | ok | M | M | M | ok | nothing on the apparatus could be moved by hand |
| 089 | Inductor vault | ok | M | ok | M | L | H | ok | ok | M | M | ok | M | M | M | ok | nothing on the apparatus could be moved by hand |
| 090 | LC exchange | ok | M | ok | H | L | H | ok | ok | M | M | ok | M | M | H | ok | the button said 1× while it ran at 0.00209×; nothing on the apparatus could be moved by hand; A and B played at different speeds (0.00209× and 0.00419×); arrows without numbers or units |
| 091 | Water warming | ok | M | ok | H | L | H | ok | ok | M | M | ok | M | M | M | ok | the button said 1× while it ran at 2×; nothing on the apparatus could be moved by hand; arrows without numbers or units |
| 092 | Ice shelf | ok | M | ok | M | L | H | ok | ok | M | M | ok | M | M | M | ok | nothing on the apparatus could be moved by hand; arrows without numbers or units |
| 093 | Mixing pools | ok | M | ok | M | L | H | ok | ok | M | M | ok | M | M | M | ok | nothing on the apparatus could be moved by hand; arrows without numbers or units |
| 094 | Bridge gap | ok | M | ok | M | L | H | ok | ok | M | M | ok | M | M | M | ok | nothing on the apparatus could be moved by hand; arrows without numbers or units |
| 095 | Wall cutaway | ok | M | ok | M | L | M | ok | ok | M | M | ok | M | M | M | ok | arrows without numbers or units |
| 096 | Balloon piston | ok | M | ok | M | L | M | ok | ok | M | M | ok | M | M | M | ok | arrows without numbers or units |
| 097 | Floating piston | ok | M | ok | M | L | H | ok | ok | M | M | ok | M | M | M | ok | nothing on the apparatus could be moved by hand; arrows without numbers or units |
| 098 | Cooling mug | ok | M | ok | H | L | H | ok | ok | M | M | ok | M | M | H | ok | the button said 1× while it ran at 100×; nothing on the apparatus could be moved by hand; A and B played at different speeds (100× and 200×) |
| 099 | Radiant tile | ok | M | ok | M | L | H | ok | ok | M | M | ok | M | M | M | ok | nothing on the apparatus could be moved by hand |
| 100 | Engine ceiling | ok | M | ok | M | L | H | ok | ok | M | M | ok | M | M | M | ok | nothing on the apparatus could be moved by hand; arrows without numbers or units |

## How the marks were given

- **Accuracy, Limits, Calculation, Language, Challenge:** from the version 1 test results (reference comparison, extreme inputs, bilingual text check, challenge played to its solution).
- **Look, Proportions, Camera:** from pictures of every apparatus. "M" for Look on every row is root cause 9.
- **Animation, Compare:** the real playback rate at A and at B, read from the code.
- **Response:** root causes 1 and 7, and whether a part could be moved by hand.
- **Reading, Graph:** root cause 6; a graph could only be seen after a run, not during it.
- **Replay:** no step, rewind, or stop at key moments existed.
- **Phone:** the experiment area was 54% of the height at 390×844, and phones narrower than 390 had never been checked.
