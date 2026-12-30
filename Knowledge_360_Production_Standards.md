# Production Playbook & Quality Standard

# Purpose

Create original, immersive educational apps that turn learning into a playable real-world experience. Every topic follows the same production standard, while the art direction, core mechanics, curriculum and signature interaction are unique to that topic.

## Standard workflow

1. **Define** — identify the learner, topic, core learning goals, visual hook, signature mechanic and realistic scope.

2. **Prompt** — deliver a short, powerful Claude/ChatGPT/Codex prompt and a detailed technical brief when useful. Do not assume an external model has been run.

3. **Reference pack** — create original environment, object, multi-angle, close-up, cross-section and process-stage reference images as appropriate. Label each asset and map it to its future 3D object or scene. Provide a downloadable ZIP with image originals, manifest, visual gallery and prompt.

4. **Build** — create a working HTML/CSS/JS app with suitable WebGL 3D engine, original modeled environments and playable interactions. Build a polished vertical slice first, then expand modules iteratively. Reference images are art direction, not a substitute for actual 3D geometry.

5. **Test** — inspect the running app on desktop and mobile-sized screens where possible; test inputs, navigation, simulation controls, save/restore, language switching, graphics fallback and console errors. Record what is verified and unverified.

6. **Deliver** — package runnable source, assets, README, deployment instructions, learning references, known limitations and a release checklist. Publish to GitHub Pages only when requested and authorized. Update the backlog with actual status and artifact links.

## Non-negotiable quality standard

- **Immersion:** realistic scale and proportions, PBR-style materials, lighting and shadows, believable environments; first-person free exploration where appropriate (walking, running, jumping, flying, swimming or equivalent), orbit/cross-section views for objects, collision and responsive controls.

- **Meaningful interaction:** every control works; simulations respond to changes; animate relevant mechanisms and processes; include discovery missions, quizzes, experiments or decision challenges rather than decorative controls.

- **Education:** beginner-to-advanced explanations, clickable labels and glossary, diagrams, timelines, comparisons where relevant, trustworthy sources and age-appropriate content; distinguish facts, simplifications, AI-generated concept art and hypothetical scenarios.

- **UX:** phone-readable layout, fixed bottom navigation, Chinese/English/bilingual modes, dark/light themes when appropriate, touch/keyboard controls, accessibility, loading feedback, graceful fallback on unsupported devices.

- **Engineering:** reusable asset structure, optimized models/textures, performance controls, WebGL capability detection, 2D fallback, local saved progress and no unnecessary API secrets; avoid fake functionality, errors, missing files and empty sections.

- **Creator mode:** 9:16 presentation/recording-friendly mode, strong opening hook, high-quality screen capture composition, explanatory captions, and 10–30 launch-ready short-video ideas when requested.

- **Commercial readiness:** original or properly licensed assets, separate free/premium scope when requested, deployment instructions; don't promise viral performance, rights clearance, live commerce or actual publication without evidence.

## Acceptance gates (do not declare complete before applicable checks pass)

- [ ] The app loads and the primary scene is viewable; controls have visible results.

- [ ] The user can complete a meaningful learning/interactive gameplay loop.

- [ ] 3D assets are actual model geometry where required; 2D fallback is clear.

- [ ] Critical navigation, mobile controls and language switching pass functional checks.

- [ ] Educational claims have sources or clearly labeled assumptions; no fictional figures presented as fact.

- [ ] Save/restore and offline/deployment behavior are tested or limitations disclosed.

- [ ] The package opens, files resolve, and a QA note identifies device/browser checks and remaining gaps.

- [ ] Version, dates, deliverables and next steps are recorded in the topic backlog.

## Standard delivery bundle

MASTER_PROMPT.md • TECHNICAL_BRIEF.md • assets/ (original images, licensed assets, optimized meshes if built) • ASSET_MANIFEST.json • index.html and source files • README.md • QA_REPORT.md • CREATOR_IDEAS.md (when requested). For visual references only, provide images and documentation without claiming delivery of 3D meshes. For complex apps, stage releases rather than promise a full game in one pass.
