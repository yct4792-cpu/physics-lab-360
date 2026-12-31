# What was fixed in version 2

Every line has a test that fails if the fault comes back. "app" = `tests/app.mjs`, "engine" = `tests/engine.mjs`, "play" = `tests/ui.mjs`.

## The ten reported problems

| # | Problem | Cause | Now | Test |
|---|---|---|---|---|
| 1 | Twin Drop showed 1× beside "2× slower" | The button showed a factor on top of a hidden rate | One playback speed. Twin Drop starts at 0.5× and says "Slow motion, 0.5× real time" | engine, app "issue 1 and 2" |
| 2 | Pendulum Clock showed 1× beside "fast motion 1.1" | The same | 1× is real time: one second on the stopwatch is one second on your watch | engine, app "issue 1 and 2" |
| 3 | Settings said WebGL while the 2D drawing was active | It showed the choice, not the result | "Running now" names what is drawing. The choice is kept beside it | app "issue 3" |
| 4 | Instruments were refreshed about every 80 ms | A timer | They are written with every picture, and only when the text changes | app "issue 4" |
| 5 | Slow devices ran slow | Time above 100 ms per picture was cut off | The clock takes the full time. Only gaps above half a second (tab hidden, phone locked) are skipped | engine "slow device", "after a pause" |
| 6 | Automatic quality worked only during a run | Measured only then | It watches every page, with a slow way up so that it does not flicker between levels | engine "quality", app "issue 6" |
| 7 | Messages covered controls | Placed at the bottom | At the top, over the picture, and touches pass through | app "issue 7", four screen sizes |
| 8 | The closing circle was distracting | – | A fade of a quarter second, none with reduced motion | app "issue 8" |
| 9 | Explore used tiny numbered pictures | – | Cards with a large picture, name, topic, difficulty, minutes, progress and favourite, plus search and filters | app "issue 9" |
| 10 | Labels, overlaps, rulers, cameras | Each apparatus placed its own | Labels keep one readable size, stay inside the picture and move apart. Every camera view was checked for all 100 | play "camera", "labels" |

## Found during the audit and while testing

| Problem | Now | Test |
|---|---|---|
| A and B could run at different speeds | One clock for both | engine "A and B share one clock" |
| In experiments 2, 38 and 45, A and B changed places in the comparison | A is always the A button | play "compare" |
| 64 apparatus had nothing to move by hand | Every one has a part or knob to drag, and dragging never turns the view | play "hands-on", app "fingers" |
| Parts with a very small travel per unit ignored the finger (42, 48, 60, 91) | They follow it | play "hands-on" |
| 28, 55 and 65 had parts in the air or behind others, 23 had a covered display | Stands added, displays moved | pictures in `docs/before-after` |
| The first version of the upgrade dropped nothing, but an old offline copy could have kept old pictures | Old pictures are not carried over, saved work is | app "upgrade from version 1" |
| A paused experiment kept drawing | Drawing stops after about half a second | measured, see `PERFORMANCE.md` |
| On a sideways phone the five step names ran into each other | They keep their full words and slide | app "screens", words cut |
| The apparatus threw a shadow through the table onto the floor | It does not | pictures in `docs/before-after` |
| In the 2D drawing the printed face of a gauge covered its own needle (17 experiments, and the clock of 098) | Needles are in front | app "every gauge" |
| In the 2D drawing a printed sheet seen at a slant was bent, so the rings of 081 looked wavy, and a hairline crossed white faces | Drawn in small tiles, no hairline | pictures |
| 061 to 063 were three times heavier than the others in 2D | The dial face is kept instead of being redrawn for every picture | `tests/perf.mjs cost 1-100 2d` |
| 2.0.1: on an open Record button the English word was almost invisible, and nine other small texts were a little too pale | All words reach 4.5 to 1 against their background in both languages and themes | app "easy to read" |
| 2.0.1: an unfinished run from version 1 brought its old speed factor along and opened Twin Drop at 1× instead of 0.5× | The old factor is dropped | engine "migration" |
