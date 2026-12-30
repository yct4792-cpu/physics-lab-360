/*
PHYSICS LAB 360  /  物理实验室 360     •     KNOWLEDGE 360     •     11
CLAUDE DUET  /  SINGLE-FILE BUILD PROMPT + EXECUTABLE REFERENCE CASES
Edition 1.0     30 December 2026     EN • 简体中文 • 双语

START HERE
Act as the lead physics educator, 3D artist, simulation engineer and QA engineer. Build the complete original browser experience described in this file. Work in the coding workspace, write real files, run them, inspect the rendered result and fix failures. Do not stop at a plan or mock-up. Read through the last row and checker before coding. If only chat is available, give runnable source in manageable parts and state which tests remain unexecuted. No external image attachments are necessary. This is an independent project called physics-lab-360. Keep Space 360 intact. Use a separate working copy or branch, preserve existing user work and never push, deploy, charge or publish without permission.

One-file handoff. Save unchanged as Physics_Lab_360_Duet.txt in UTF-8. Run
  node Physics_Lab_360_Duet.txt
or copy the complete file to reference.cjs and run node reference.cjs. Only run locally reviewed code. The JS below uses native Math, no packages, downloads or file access. It checks numerical reference data only. Baseline for this edition is 100 unique rows, 200 matching endpoints and 2,084 finite samples including endpoints. Integer sampling exclusions apply to teeth and turns. If the file has been truncated, recover the missing rows before counting coverage. Keep the reference module independent of production code. Never evaluate arbitrary strings or ship expected answers as simulated measurements.

THE FIRST 60 SECONDS    谁先落地？
A foam ball and a brass ball hang in a glass vacuum tower. The floor is marked every half metre. The child sees the question “Which lands first? 哪一颗先落地？” and three large picture answers including “Together / 同时”. No account or tutorial wall. Both equal-radius spheres start with 4.905 m of clearance beneath them. Hold the background still as the latches open together. Two striped timing ribbons grow in sync. At first contact, flash both pressure pads and freeze the clock at 1.000 s. Let the learner rewind to 0.50 s and measure 1.22625 m fallen. Change mass, replay against a translucent trace and explain in one line “More mass means more pull, but also more inertia. In vacuum they fall together. / 质量越大，受到的引力越大，惯性也越大。在真空中，两球同时落地。”
Offer an optional air comparison with same geometry and distinct masses, explicit air density, drag coefficient and area, downward drag opposite velocity, a separate legend for simplified quadratic drag and a zero-density regression to vacuum. Bring up the next question “Can you make the same jump last longer on the Moon?” Pass through an iris to 002. Preserve takeoff speed. Show elapsed time and height on the same axes. Allow all camera moves to be skipped. Provide a direct experiment picker immediately.

THE LAB AS A PLACE
A sunlit coastal science centre above a tidal bay. Warm limestone, teal enamel, dark instrument faces, brushed aluminium and amber moving parts. A continuous floor scale links ten bays. Distant experiments give quiet hints of motion. Open directly at the apparatus, then reveal the gallery on demand. Walk with collision, tap to travel, orbit a tabletop model, ride a cart, or enter a magnified cutaway. Retain a consistent horizon and a visible return control. No long corridors required to unlock lessons. Reserve at least half a portrait screen for the experiment. Use restrained typography and meaningful ticks on actual instruments. Every station has a distinct physical rig, control gesture, measurable response and camera composition. Sharing a chassis is fine. Reskinning a slider and chart 100 times fails acceptance.

ART AND MODEL PLAN    each line is a production brief for an original 3D scene
01 / 001–010  Two glass vacuum cylinders, enamel rail, opening clamps, photogates and striped floor. Animate release and motion separately. Track 006 from the dock and from the ferry. Keep drifts visible from both frames.
02 / 011–020  Pivoting steel track with pin joint, knurled locking wheel, visibly deforming spring, interchangeable rough tiles. Pin force arrows at their points of application. On 014 freeze a ghost triangle while tilt changes. Forces on different objects need separate diagrams.
03 / 021–030  Cedar canyon, rail ties, chain lift, tiny wheel bogies and low follow camera. The 029 loop has an adjustable entry tower and a summit contact indicator. Test starts just below and above 2.5R. When normal force would become negative switch to free flight at loss of contact. Handle a low start that simply rolls back. Distinguish point model from car artwork.
04 / 031–040  Overhead air table with magnetic-looking cosmetic latches, impact ribbons, translucent replay and machined interlocking gears. Show centre of mass in 031 and 032. In 039 match pitch and vary axle spacing with driven tooth count. In 040 draw one bright dot turning on the sphere.
05 / 041–050  Transparent sectional flume, depth ruler, bubbles, free surface and hydraulic platform. Clip geometry at the waterline. In 042 show submerged volume as a second ghost solid. In 047 pressure columns respond to flow. Dye and bubbles are tracers, not measured turbulence.
06 / 051–060  Acoustic theatre with a copper pendulum gantry, tension pegs, ribbed pipes and a shallow projection pool. Let the learner freeze and walk around nodes. For 056 isolate each fork then mix. Render envelopes at simulation time. Sound starts only by request, at low gain with mute and visual equivalents.
07 / 061–070  Black velvet optical bench with draggable lens mounts, etched protractor, translucent acrylic and movable screen. Trace rays through actual intersection points. In 063 fade the transmitted path at the boundary, draw grazing refraction at critical incidence and no propagating transmitted ray above it. In 064 form a real inverted image. In 068 compute a fringe pattern from path difference. Mark rays as overlays.
08 / 071–080  Macro circuit board with banana sockets, snap leads, readable resistor values, probe tips and a two-channel scope. Orbit then snap to a synchronized schematic. For 078 record 63.2% at one time constant. Save that trace, double R, compare time to the same threshold. For 080 extend sweep below cutoff, show gain and phase, mark −3.01 dB at cutoff and allow log frequency scrubbing. Distinguish signal propagation from illustrative charge markers.
09 / 081–090  Exposed enamel windings, sliding magnet, split rotor and laminated core cutaway. Tie field overlays to calculated values. In 085 reverse magnet motion and show pulse polarity reversing with flux convention. In 087 couple crank phase to voltage. In 090 align magnetic and electric energy bars with the trace and check their sum.
10 / 091–100  Sectioned insulated vessels, graduated pistons, expanding bridge joint and reservoir windows with heat arrows. In 092 hold melting temperature constant with ice remaining. In 096 and 097 link piston volume to a pressure-volume plot. For 100 animate energy balance per cycle with explicit ideal upper bound. Show exaggerated expansion and illustrative particles with legends.

REFERENCE ASSETS AND DELIVERY METHOD
Use locally generated geometry and procedural materials so the first experiments work without remote models. Before each world make a reference board showing wide setting, front, side, top, macro joint, cutaway and two process states. If image generation is available create original concept art using the corresponding art line, neutral 50 mm product views, consistent scale and lighting, no baked labels or logos. Otherwise render these views from the actual meshes and credit them as renders. Store in assets/references/w01 through w10. Record path, source, rights, dimensions, model mapping, real dimensions, animation pivots, scientific caveat, actual byte size and SHA-256 for each finished asset in ASSET_MANIFEST.json. Preserve originals, make optimized derivatives separately. If external resources are needed, verify original URLs, licence and file bytes, reject HTML responses, bundle locally and include a tab-separated recovery list with verified hashes. Do not invent remote files, rights or digests. References guide geometry. Never substitute a moving photograph for a 3D apparatus.

HOW TO IMPLEMENT EACH ROW
The ten sections below contain exactly ten experiments each. Schema
  [id, bilingual title, apparatus and task, variable with unit, [A,B], measured quantity with unit, reference function of x, [expected A, expected B]]
Use 001–100 for display. A and B are required reproducible presets. Supply continuous adjustment between them except discrete quantities. Allow wider bounds only with valid domain checks. Give every case at least one additional relevant adjustable parameter or comparison mode beyond A/B, and a real instrument that can be read without opening the formula. Keep reference constants fixed during benchmark runs. Output is the named reading at the event in the row, not necessarily animation duration. SI internally. Explicitly convert prefixes, degrees, ratios and percentages. Positive g is 9.81 m/s² except where varied. Unless specified assume uniform local gravity, ideal components, no losses or air resistance, constant parameters and initially stationary releases. Explain deviations on screen. Draw numerical overlays from simulation state. No decorative random readings.

For each case author a unique opening prediction in both languages, an action cue, one common misconception, a hint, a causal explanation and a transfer challenge with a new value. Provide three layers on the same scene. Discover (ages 6–8) uses pictures and short sentences. Investigate (9–12) uses rulers, comparisons and graphs. Engineer adds equations, derivation, units, assumptions and limits. Add a tappable bilingual glossary. Make data tables accessible. Verify a reputable source per case with chapter or section and link before marking reviewed. Starting source map for OpenStax College Physics 2e at https://openstax.org/details/books/college-physics-2e
01 chapters 2,3,6 · 02 chapters 4–6 · 03 chapters 6,7 · 04 chapters 8–10 · 05 chapters 11,12 · 06 chapters 16,17 · 07 chapters 25,27 · 08 chapters 19–21,23 · 09 chapters 22,23 · 10 chapters 13–15. Verify the exact relevant subsection and supplement gaps. Author original explanations. Keep virtual electrical and thermal demos inside the simulation.

PLAY LOOP
Predict → adjust the apparatus → run → pause and measure → change one thing → overlay A and B → explain → solve a new challenge. Save a notebook card with actual inputs, observations, units, prediction, comparison plot and takeaway. Reward correction after evidence. Never require the first prediction to be correct. Unlock a world badge after ten completed comparisons and transfer checks. Allow any experiment directly by search, number or deep link. Example 006 challenge “Can you land 15 m downstream? / 能在下游15米处靠岸吗？” Learner sets current to 1.5 m/s and watches a 10 s crossing. Example 078 challenge “Can you reach 3.16 V at 2 seconds?” Keep 5 V and 100 µF, choose 20 kΩ. Accept reasonable instrument rounding and show how close. Require a learner action before awarding completion.

ENGINEERING
Use portable HTML, CSS and JS with a pinned, locally bundled WebGL engine such as Three.js. Lock dependencies and ship a tested static dist with relative URLs under ./physics-lab-360/ or any subpath. Avoid runtime AI calls, secrets and network dependencies. Keep model, renderer, UI, curriculum and reference suite separate. Organize src/core, src/worlds, src/cases, locales, tests and assets. Provide create, reset, setInputs, step, read, snapshot and dispose for each station. One shared clock and one renderer. Use closed-form solutions when available. Otherwise use a fixed physics step with convergence checks, interpolate contacts and handle overshoot. Resolve fast circuits and optical phases analytically or with suitable substeps, independent of display refresh. Freeze simulation on backgrounding. Clearly label slow motion, compressed time, field lines, approximate models and magnification. All scrubbing must recompute state deterministically.

Fixed bottom navigation Lab 实验室 · Explore 探索 · Notebook 笔记 · Progress 进度 · Settings 设置. English, simplified Chinese and parallel bilingual UI including hints, charts, quizzes, units, errors and accessibility labels. Live switching preserves running state. Touch, keyboard and pointer. Drag handles with numeric alternatives, pinch zoom, safe areas and minimum 44 CSS px controls. Visible focus, high contrast, light/dark, reduced motion, pause, replay, reset and camera home. Versioned local save with migration, export/import JSON, graceful storage failure and confirmed reset. No personal details required. A 9:16 creator view hides menus, keeps captions, units and watermark-free framing. Offer replay at 0.25×, 0.5× and 1×. Do not claim video export unless a real playable recording is tested.

Load only the active apparatus. Reuse pooled meshes, instance repeated coils and marks, dispose buffers and listeners, cap device pixel ratio and degrade reflections and shadows first. Aim for steady 30 fps or better on a tested phone, report measured device and frame times. Detect WebGL failure and context loss. Supply an interactive Canvas/SVG alternative for every case with the same inputs, readings, goals and progress. Guarantee visible HTML navigation even before the engine starts. Include explicit loading, retry and low-memory states. Test offline after first load on a served origin. Explain any local file limitations.

BUILD ORDER AND EVIDENCE
1. Inspect the workspace. Save this brief and the reference suite. Generate the coverage ledger with all 100 IDs. Build 001 from start to saved notebook, 2D fallback and replay. Test it before cloning interfaces.
2. Build one distinctive case per remaining hall (014, 029, 032, 042, 056, 063, 078, 085, 096). Review touch interaction and renderer performance. Then complete all remaining rows in batches per hall. Continue independently through all stages when possible. If interrupted, write exact next ID, failing test and run command in RESUME.md. Preserve passing work. Only show working cases as playable.
3. Run each production model independently at A, B and at least three additional valid inputs against the separate reference module. Include one boundary test per case. Use unrounded SI-converted readings with tolerance max(0.00001 in listed unit, 0.1% of reference magnitude) for analytic comparisons. Document justified integration and instrument tolerances separately. Reject NaN, Infinity, incorrect sign, invalid domains, inconsistent units and hidden state leakage. Verify mass independence in 001, momentum in 031–032, energy accounting in 021 and 090, current conservation in 073 and the critical-angle transition in 063. Never use the reference function as both implementation and test.
4. Automate a complete comparison and challenge for each ID in both renderers. Inspect actual screenshots and instrument positions for each hall. Test 390×844, 430×932, 768×1024, 1440×900 and 9:16. Exercise touch, keyboard, resize, language changes mid-run, restore after reload, reduced motion, unavailable storage, missing asset, long scene switching, offline startup after caching and browser console. Distinguish emulation from hardware. Report failures, fix and rerun. No passing claims based only on files existing.
5. Return runnable source, static build, README with start and GitHub Pages instructions, MASTER_PROMPT, TECHNICAL_BRIEF, manifest, visual gallery, source register, case ledger, tests, QA_REPORT with actual observations, version and limitations. Provide one downloadable package when possible plus a plain-text recovery handoff. Record counts for planned, implemented, numerical pass, interaction pass and reviewed science separately. Mark release complete only when all required gates have evidence. Keep publication disabled.

END OF DEVELOPMENT INSTRUCTIONS    •    BEGIN EXECUTABLE NUMERICAL REFERENCE

Reference table SHA-256, UTF-8, LF, rows including world comments, no trailing LF
3429d9ac6839ca64aa7f59ab27f2f30e0e38c260c0f575a3d26fb1fb67498f99
*/
const {sqrt, sin, cos, asin, abs, exp, PI:pi}=Math, rad=pi/180, g=9.81;
const cases=[
  // 01 Motion gallery 运动长廊
  [1, "Twin drop 双球下落", "Release equal-size brass and foam spheres in vacuum from 4.905 m. Align contact flashes.", "mass kg", [1, 5], "time s", x => sqrt(2*4.905/g), [1, 1]],
  [2, "Moon jump 月球跳跃", "Launch a booted avatar upward at 3 m/s. Pin the apex above the floor.", "gravity m/s²", [9.81, 1.62], "rise m", x => 9/(2*x), [0.458716, 2.777778]],
  [3, "Speed gates 光电门", "Roll a constant-speed rover between gates 12 m apart. Freeze both clocks.", "speed m/s", [2, 6], "time s", x => 12/x, [6, 2]],
  [4, "Turbo rail 加速轨道", "Set constant acceleration from rest. Mark position each second for 4 s.", "acceleration m/s²", [1, 3], "travel m", x => 8*x, [8, 24]],
  [5, "Brake trail 刹车轨迹", "Brake a moving tram at 2 m/s² without reaction delay. Paint its stopping strip.", "initial speed m/s", [4, 8], "distance m", x => x*x/4, [4, 16]],
  [6, "River ferry 渡河小船", "Point across a 20 m canal at 2 m/s relative to water. Move the current and catch a buoy.", "current m/s", [0.5, 2], "drift m", x => 10*x, [5, 20]],
  [7, "Table roll 桌边滚落", "Roll a bead horizontally off a 1.22625 m ledge. Move the catch cup to first contact height.", "speed m/s", [1, 4], "reach m", x => x*sqrt(2*1.22625/g), [0.5, 2]],
  [8, "Basket arc 投篮弧线", "Throw a ball at 10 m/s to a hoop at release height. Trace the descending crossing without drag.", "angle deg", [15, 45], "range m", x => 100*sin(2*x*rad)/g, [5.09684, 10.19368]],
  [9, "Passing train 列车追赶", "Chase a 5 m/s train from 30 m behind. Switch to the leading cabin at catch-up.", "chaser m/s", [8, 11], "time s", x => 30/(x-5), [10, 5]],
  [10, "Carousel speed 旋转木马", "Slide a unicorn radially between trials. Turn the platform at 2 rad/s. Compare tangent arrows.", "radius m", [1, 3], "speed m/s", x => 2*x, [2, 6]],
  // 02 Force workshop 力学工坊
  [11, "Cargo sled 货运滑车", "Load a frictionless sled. Pull horizontally with 12 N and watch the accelerometer.", "mass kg", [2, 6], "acceleration m/s²", x => 12/x, [6, 2]],
  [12, "Tug arena 拔河擂台", "Oppose a 10 N left pull with a right winch. Show signed force and direction.", "right force N", [6, 14], "net right N", x => x-10, [-4, 4]],
  [13, "Grip test 摩擦测试", "Tow a sliding block under 20 N normal load. Swap mats and read drag magnitude.", "kinetic coefficient", [0.1, 0.6], "friction N", x => 20*x, [2, 12]],
  [14, "Tilt track 倾斜轨道", "Tilt a frictionless ramp. Resolve gravity into two perpendicular components.", "slope deg", [0, 30], "downhill m/s²", x => g*sin(x*rad), [0, 4.905]],
  [15, "Spring scale 弹簧秤", "Pull a linear 50 N/m spring slowly. Read tension before release.", "extension m", [0.04, 0.12], "tension N", x => 50*x, [2, 6]],
  [16, "Lift scale 电梯体重秤", "Ride a lift with a 20 kg parcel. Compare weight with scale force during upward acceleration.", "up acceleration m/s²", [-2, 2], "normal N", x => 20*(g+x), [156.2, 236.2]],
  [17, "Static limit 静摩擦极限", "Ramp up horizontal pull until a crate with 50 N normal load just slips. Mark threshold.", "static coefficient", [0.2, 0.8], "limit N", x => 50*x, [10, 40]],
  [18, "Bend tester 转弯测试", "Guide a 2 kg buggy around a 4 m radius bend at constant speed. Show inward net force.", "speed m/s", [2, 6], "force N", x => 2*x*x/4, [2, 18]],
  [19, "Wind tunnel 风洞", "Place a model with Cd=1 and area 0.5 m² in air of density 1.2 kg/m³. Trace wake as illustration.", "wind m/s", [4, 8], "drag N", x => 0.5*1.2*0.5*x*x, [4.8, 19.2]],
  [20, "Counterweights 滑轮配重", "Pair a hanging mass with 1 kg over one ideal fixed pulley. Track heavier side downward.", "heavier kg", [2, 3], "acceleration m/s²", x => g*(x-1)/(x+1), [3.27, 4.905]],
  // 03 Energy park 能量乐园
  [21, "Coaster canyon 峡谷过山车", "Release a point cart from rest. Ride to the valley floor on a lossless rail.", "drop m", [5, 20], "speed m/s", x => sqrt(2*g*x), [9.904544, 19.809089]],
  [22, "Tower crane 塔吊", "Raise a 2 kg load steadily. Stack potential energy tiles from ground level.", "height m", [1, 5], "gain J", x => 2*g*x, [19.62, 98.1]],
  [23, "Flyby gate 动能门", "Send a 4 kg glider past an energy camera. Compare kinetic energy bars.", "speed m/s", [2, 4], "energy J", x => 2*x*x, [8, 32]],
  [24, "Elastic vault 弹性储能", "Compress a 200 N/m spring. Shade area under the force curve.", "compression m", [0.1, 0.3], "energy J", x => 100*x*x, [1, 9]],
  [25, "Angled haul 斜拉箱子", "Move a box 5 m horizontally under a 10 N pull. Rotate handle and project force.", "angle deg", [0, 60], "work J", x => 50*cos(x*rad), [50, 25]],
  [26, "Power race 功率赛跑", "Lift the same 600 J load on two winches. Compare average useful power.", "duration s", [3, 12], "power W", x => 600/x, [200, 50]],
  [27, "Generator losses 发电损耗", "Route 500 J input through a generator. Split useful output from losses.", "efficiency fraction", [0.4, 0.9], "output J", x => 500*x, [200, 450]],
  [28, "Friction heater 摩擦生热", "Slide a brake pad under constant 4 N friction. Track combined thermal gain without other losses.", "distance m", [2, 7], "heat J", x => 4*x, [8, 28]],
  [29, "Loop summit 环形轨道", "Raise a point cart start above loop bottom until contact is marginal at top. Ignore losses.", "radius m", [2, 5], "min start height m", x => 2.5*x, [5, 12.5]],
  [30, "Battery runway 电池续航", "Run a 60 Wh ideal pack into a constant load. Fast-forward until empty.", "load W", [10, 30], "runtime h", x => 60/x, [6, 2]],
  // 04 Collision and rotation 碰撞与旋转
  [31, "Docking cars 小车对接", "Latch a 2 kg cart to a stationary 2 kg cart on a level air track. Follow shared motion.", "incoming m/s", [2, 6], "final m/s", x => x/2, [1, 3]],
  [32, "Elastic swap 弹性碰撞", "Send 1 kg into a stationary target at 3 m/s in 1D. Read signed striker speed after elastic contact.", "target kg", [1, 3], "striker m/s", x => 3*(1-x)/(1+x), [0, -1.5]],
  [33, "Bounce tower 弹跳塔", "Drop a ball 4 m. Adjust normal restitution and bookmark first rebound apex.", "restitution", [0.5, 0.9], "rise m", x => 4*x*x, [1, 3.24]],
  [34, "Cushion landing 缓冲着陆", "Stop a horizontal pod with impulse magnitude 12 N·s. Stretch the force pulse at constant area.", "stop time s", [0.1, 0.6], "mean force N", x => 12/x, [120, 20]],
  [35, "Skater pair 双人滑冰", "Two skaters separate from rest. One carries +6 kg·m/s. Track the other skater.", "other mass kg", [2, 3], "other speed signed m/s", x => -6/x, [-3, -2]],
  [36, "Balance beam 平衡木", "Balance 6 N at 2 m with an adjustable opposite arm. Snap the beam level at equilibrium.", "arm m", [1, 3], "required N", x => 12/x, [12, 4]],
  [37, "Door torque 开门力矩", "Push perpendicular to a door with 15 N. Move the contact point relative to hinge.", "arm m", [0.2, 0.8], "torque N·m", x => 15*x, [3, 12]],
  [38, "Spin chair 旋转椅", "Retract two masses without external torque. Keep total angular momentum 12 kg·m²/s.", "total inertia kg·m²", [6, 2], "angular speed rad/s", x => 12/x, [2, 6]],
  [39, "Gear wall 齿轮墙", "Mesh a 12-tooth gear at 60 rpm with a larger gear. Show opposite rotation and speed magnitude.", "driven teeth", [24, 36], "speed rpm", x => 720/x, [30, 20]],
  [40, "Rolling race 滚动竞赛", "Release a uniform solid sphere down a rough no-slip incline from rest. Compare with a sliding point.", "drop m", [0.7, 2.8], "speed m/s", x => sqrt(10*g*x/7), [3.132092, 6.264184]],
  // 05 Water hall 水世界
  [41, "Dive bell 潜水钟", "Lower a pressure probe into fresh water. Read gauge pressure with surface zero.", "depth m", [2, 10], "gauge Pa", x => 1000*g*x, [19620, 98100]],
  [42, "Float dock 漂浮码头", "Swap uniform block material. Mark equilibrium waterline in fresh water.", "density kg/m³", [250, 800], "submerged %", x => x/10, [25, 80]],
  [43, "Sunken treasure 水下宝箱", "Suspend a fully immersed sealed box. Measure freshwater upthrust independent of depth.", "volume L", [1, 5], "buoyancy N", x => g*x, [9.81, 49.05]],
  [44, "Hydraulic lift 液压升降台", "Press a 2 cm² piston with 10 N. Raise a platform with an ideal equal-level fluid link.", "output area cm²", [6, 20], "output N", x => 5*x, [30, 100]],
  [45, "River throat 管道缩口", "Constrict a full pipe at fixed 12 L/s incompressible flow. Time dye markers.", "area cm²", [60, 30], "speed m/s", x => 120/x, [2, 4]],
  [46, "Fountain jet 喷泉水柱", "Open a small side outlet on a large tank. Measure ideal initial exit speed at given head.", "head m", [0.5, 2], "speed m/s", x => sqrt(2*g*x), [3.132092, 6.264184]],
  [47, "Venturi windows 文丘里管", "Compare pressure taps in a level lossless water pipe with upstream speed 1 m/s.", "throat m/s", [2, 3], "pressure drop Pa", x => 500*(x*x-1), [1500, 4000]],
  [48, "U-tube gauge U形压力计", "Move two water columns with a pressure difference. Read vertical separation.", "difference Pa", [981, 2943], "separation m", x => x/(1000*g), [0.1, 0.3]],
  [49, "Raft load 木筏载重", "Add cargo to a 2 m² vertical-sided floating raft in fresh water. Measure extra draft before flooding.", "cargo kg", [100, 400], "extra draft m", x => x/2000, [0.05, 0.2]],
  [50, "Waterwheel 水轮机", "Feed water down a 5 m drop at 80% efficiency. Track delivered shaft power.", "flow L/s", [2, 10], "power W", x => 0.8*g*5*x, [78.48, 392.4]],
  // 06 Wave theatre 波动剧场
  [51, "Pendulum clock 单摆时钟", "Release a 3° bob. Time ten swings and divide by ten. Use the small-angle approximation.", "length m", [0.25, 1], "period s", x => 2*pi*sqrt(x/g), [1.003033, 2.006067]],
  [52, "Spring dance 弹簧振子", "Attach a mass to a 100 N/m horizontal oscillator. Count one full cycle without damping.", "mass kg", [1, 4], "period s", x => 2*pi*sqrt(x/100), [0.628319, 1.256637]],
  [53, "Ripple ruler 波纹尺", "Drive a non-dispersive virtual surface at 6 m/s wave speed. Freeze crest spacing.", "frequency Hz", [2, 6], "wavelength m", x => 6/x, [3, 1]],
  [54, "Guitar string 吉他弦", "Pluck a 0.5 m string of linear density 0.01 kg/m. Highlight the fundamental.", "tension N", [25, 100], "frequency Hz", x => sqrt(x/0.01), [50, 100]],
  [55, "Echo cave 回声洞穴", "Send a pulse toward a flat wall in air at 343 m/s. Catch the return at source.", "wall distance m", [34.3, 171.5], "delay s", x => 2*x/343, [0.2, 1]],
  [56, "Beat studio 拍频录音室", "Mix a 440 Hz fork with another. Count amplitude peaks per second.", "second Hz", [442, 447], "beats Hz", x => abs(x-440), [2, 7]],
  [57, "Passing whistle 多普勒汽笛", "Approach a stationary microphone with a 400 Hz whistle in still air at 343 m/s. Sample before crossing.", "approach m/s", [0, 34.3], "heard Hz", x => 400*343/(343-x), [400, 444.444444]],
  [58, "Pipe organ 管风琴", "Slide a plug in a pipe open at one end. View fundamental displacement nodes. Neglect end corrections.", "length m", [0.25, 0.5], "frequency Hz", x => 343/(4*x), [343, 171.5]],
  [59, "Sound sphere 声波球面", "Expand spherical wavefronts from a point source in free space. Compare intensity to 1 m.", "distance m", [2, 4], "relative intensity", x => 1/(x*x), [0.25, 0.0625]],
  [60, "Phase pool 相位水池", "Overlap two coherent unit-amplitude waves at a probe. Shift phase to cancel motion.", "phase deg", [0, 180], "amplitude", x => 2*abs(cos(x*rad/2)), [2, 0]],
  // 07 Light observatory 光学馆
  [61, "Mirror maze 镜面迷宫", "Rotate a plane mirror under a fixed beam. Measure reflected direction change in the incidence plane.", "rotation deg", [5, 20], "turn deg", x => 2*x, [10, 40]],
  [62, "Underwater beam 水下光束", "Aim from air n=1 into water n=4/3. Drag incidence from normal and trace the refracted ray.", "incidence deg", [0, 30], "refraction deg", x => asin(0.75*sin(x*rad))/rad, [0, 22.024313]],
  [63, "Light trap 全反射光阱", "Send light from a block into air. Sweep incidence through the critical angle and reveal total reflection above it.", "block index", [1.5, 2], "critical deg", x => asin(1/x)/rad, [41.810315, 30]],
  [64, "Camera focus 相机对焦", "Move a luminous arrow in front of a thin positive lens f=10 cm. Slide a screen to sharp focus.", "object cm", [15, 30], "image cm", x => 10*x/(x-10), [30, 15]],
  [65, "Pinhole city 针孔城市", "Project a 6 m tower from 12 m away through a pinhole. Extend the dark box and inspect inversion.", "box depth cm", [10, 30], "image height magnitude cm", x => x/2, [5, 15]],
  [66, "Shadow stage 影子舞台", "Place a 1 m puppet between point light and parallel screen 6 m from light. Move puppet along axis.", "light to puppet m", [2, 3], "shadow height m", x => 6/x, [3, 2]],
  [67, "Polarizer wheels 偏振片", "Rotate the second ideal polarizer. Measure transmission relative to light after the first.", "axis angle deg", [0, 60], "transmitted %", x => 100*cos(x*rad)**2, [100, 25]],
  [68, "Double slit 双缝干涉", "Spread two coherent slits with 500 nm light and a screen 2 m away. Measure near-axis spacing.", "separation mm", [0.25, 0.5], "spacing mm", x => 1/x, [4, 2]],
  [69, "Rainbow grating 光栅彩虹", "Illuminate a 1000 nm period grating normally. Select colour and locate first order.", "wavelength nm", [500, 600], "angle deg", x => asin(x/1000)/rad, [30, 36.869898]],
  [70, "Glass race 玻璃光赛道", "Compare monochromatic phase fronts in ideal nondispersive blocks. Slow time visibly. Use c≈300 Mm/s.", "index", [1.5, 2], "phase speed Mm/s", x => 300/x, [200, 150]],
  // 08 Circuit atelier 电路工坊
  [71, "Ohm bridge 欧姆定律", "Slide a virtual 100 Ω resistor across a regulated supply. Read series current with a meter.", "voltage V", [2, 5], "current mA", x => 10*x, [20, 50]],
  [72, "Series train 串联列车", "Add resistance in series with 100 Ω. Mark the loop current at two points with a 6 V supply.", "added Ω", [100, 200], "current mA", x => 6000/(100+x), [30, 20]],
  [73, "Parallel lanes 并联车道", "Clip another branch beside 120 Ω. Show split currents and equivalent resistance.", "branch Ω", [120, 60], "equivalent Ω", x => 120*x/(120+x), [60, 40]],
  [74, "Divider tower 分压塔", "Probe an unloaded 6 V divider with a 1 kΩ upper resistor. Swap lower resistors.", "lower kΩ", [1, 2], "output V", x => 6*x/(1+x), [3, 4]],
  [75, "Resistor glow 电阻功率", "Map dissipation in a fixed 200 Ω resistor to a false-colour overlay. Show power separately from temperature.", "voltage V", [2, 4], "power mW", x => 5*x*x, [20, 80]],
  [76, "Charge counter 电荷计数器", "Integrate constant 2 mA current through a wire. Count charge passing a plane.", "time s", [3, 10], "charge mC", x => 2*x, [6, 20]],
  [77, "Capacitor plates 电容极板", "Separate ideal large parallel plates in vacuum with area 0.01 m². Ignore fringing and use rounded permittivity.", "gap mm", [1, 2], "capacitance pF", x => 88.54/x, [88.54, 44.27]],
  [78, "RC sunrise 电容充电", "Close a 5 V step into 10 kΩ and 100 µF initially empty. Scrub the rising trace.", "time s", [1, 3], "capacitor V", x => 5*(1-exp(-x)), [3.160603, 4.751065]],
  [79, "RC sunset 电容放电", "Discharge a 4 V capacitor through 2 kΩ with 500 µF. Compare half-life and time constant.", "time s", [0, 2], "remaining V", x => 4*exp(-x), [4, 0.541341]],
  [80, "Filter mixer 低通滤波", "Feed a 1 V peak sine into a first-order RC low-pass measured across C. Sweep relative to cutoff in steady state.", "frequency over cutoff", [1, 10], "gain", x => 1/sqrt(1+x*x), [0.707107, 0.099504]],
  // 09 Magnet and motor hall 电磁动力馆
  [81, "Compass ring 导线磁场", "Move a compass around an ideal long wire carrying 2 A. Ignore background field. Show field direction.", "radius cm", [1, 4], "field µT", x => 40/x, [40, 10]],
  [82, "Coil core 长螺线管", "Vary current in a long air coil of 1000 turns/m. Sample the central field.", "current A", [0.5, 2], "field mT", x => 0.4*pi*x, [0.628319, 2.513274]],
  [83, "Sliding wire 通电导线受力", "Suspend 0.2 m of wire perpendicular to a uniform 0.5 T field. Reverse signed current.", "current A", [-2, 3], "signed force N", x => 0.1*x, [-0.2, 0.3]],
  [84, "Flux window 磁通窗口", "Tilt a 0.2 m² loop in 0.5 T. Show the surface normal and projected area.", "normal angle deg", [0, 60], "flux Wb", x => 0.1*cos(x*rad), [0.1, 0.05]],
  [85, "Magnet plunge 磁铁入线圈", "Guide a magnet along a calibrated path causing 0.002 Wb flux increase per turn through 100 turns. Integrate the pulse.", "duration s", [0.1, 0.4], "mean emf magnitude V", x => 0.2/x, [2, 0.5]],
  [86, "Rotor lab 电机转矩", "Rotate a 50-turn 0.01 m² coil carrying 2 A in 0.2 T. Freeze at the chosen normal-to-field angle.", "angle deg", [30, 90], "torque N·m", x => 0.2*sin(x*rad), [0.1, 0.2]],
  [87, "Hand generator 手摇发电机", "Spin a 100-turn 0.01 m² coil uniformly in 0.2 T. Match peak sine voltage to crank rate.", "angular speed rad/s", [5, 20], "peak V", x => 0.2*x, [1, 4]],
  [88, "Transformer twins 变压器", "Switch secondary taps in an ideal transformer with 100 primary turns and 4 V RMS AC.", "secondary turns", [50, 150], "output V RMS", x => 4*x/100, [2, 6]],
  [89, "Inductor vault 电感储能", "Raise current in an ideal linear 0.2 H coil. Visualize stored magnetic energy.", "current A", [1, 3], "energy J", x => 0.1*x*x, [0.1, 0.9]],
  [90, "LC exchange 电磁振荡", "Start with a charged capacitor and 10 mH inductance. Exchange energy in a lossless loop.", "capacitance µF", [100, 400], "frequency Hz", x => 1/(2*pi*sqrt(0.01*x*1e-6)), [159.154943, 79.577472]],
  // 10 Thermal dome 热力穹顶
  [91, "Water warming 水温变化", "Deliver 4180 J to insulated water initially at 20°C. Use c=4180 J/(kg·K).", "mass kg", [0.5, 2], "rise K", x => 1/x, [2, 0.5]],
  [92, "Ice shelf 冰块融化", "Supply heat to melting ice at 0°C. Use latent heat 334 kJ/kg with excess ice.", "energy kJ", [33.4, 167], "melted kg", x => x/334, [0.1, 0.5]],
  [93, "Mixing pools 冷热水混合", "Mix water at 80°C with 1 kg at 20°C. Insulate and neglect container heat capacity.", "hot mass kg", [1, 2], "final °C", x => (80*x+20)/(1+x), [50, 60]],
  [94, "Bridge gap 桥梁伸缩", "Heat a free 10 m bar with linear expansion coefficient 12 ppm/K. Zoom the gap with scale tag.", "rise K", [10, 50], "growth mm", x => 0.12*x, [1.2, 6]],
  [95, "Wall cutaway 墙体导热", "Slide insulation thickness for a 1 m² slab with k=0.04 W/(m·K) and 20 K surface difference. Read steady heat rate.", "thickness cm", [4, 8], "rate W", x => 80/x, [20, 10]],
  [96, "Balloon piston 等温活塞", "Compress an ideal gas slowly at fixed temperature from 2 L and 100 kPa absolute.", "volume L", [1, 4], "pressure kPa", x => 200/x, [200, 50]],
  [97, "Floating piston 等压膨胀", "Warm a fixed amount of ideal gas from 300 K and 3 L under constant pressure. Read piston volume.", "temperature K", [350, 450], "volume L", x => x/100, [3.5, 4.5]],
  [98, "Cooling mug 冷却杯", "Watch a drink cool from 80°C in 20°C air with a prescribed 10 min exponential time constant.", "elapsed min", [10, 20], "temperature °C", x => 20+60*exp(-x/10), [42.072766, 28.120117]],
  [99, "Radiant tile 热辐射板", "Heat an ideal black surface. Compare gross emission per area relative to 300 K with a false-colour legend.", "temperature K", [300, 600], "ratio", x => (x/300)**4, [1, 16]],
  [100, "Engine ceiling 热机效率上限", "Turn an ideal reversible engine between a 300 K sink and adjustable hot reservoir. Split heat and work arrows.", "hot K", [400, 600], "max efficiency %", x => 100*(1-300/x), [25, 50]],
];
function checkReference(){
 const titles=new Set();
 let pairs=0,samples=0;
 if(cases.length!==100)throw Error('Expected 100 rows');
 for(const [j,[id,name,scene,input,[a,b],output,f,expected]] of cases.entries()){
  if(id!==j+1||titles.has(name)||!/[一-鿿]/.test(name)||!scene||!input||!output||a===b||expected.length!==2)throw Error('Invalid row '+id);
  titles.add(name);
  for(const [k,x] of [a,b].entries()){
   const actual=f(x);
   if(!Number.isFinite(actual)||!Number.isFinite(expected[k])||abs(actual-expected[k])>0.00001)throw Error([id,x,actual,expected[k]].join(' '));
   pairs++;
  }
  for(let n=0;n<=20;n++){
   const x=a+(b-a)*n/20;
   if((id===39||id===88)&&!Number.isInteger(x))continue;
   if(!Number.isFinite(f(x)))throw Error('Nonfinite '+id);
   samples++;
  }
 }
 return {uniqueCases:titles.size,matchedReadings:pairs,finiteSamples:samples};
}
console.log(checkReference());
if(typeof module!=='undefined') module.exports={cases,checkReference};
