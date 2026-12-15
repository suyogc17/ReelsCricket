# Third Man Talks Studio — agent instructions

## Mission
Build a reusable cinematic 3D cricket explainer studio, not a one-off LED bails animation or a slideshow. The existing LED bails reel is a visual and regression benchmark. Target 25–45 s vertical Hinglish reels, with manual approval before publishing.

## Engineering
- Browser-first: Vite, JavaScript, Three.js, WebGL, Canvas and MediaRecorder; corporate-approved services, no mandatory paid dependencies. Keep the lockfile and dependency versions unless a change is justified.
- Inspect actual code and imports first. Preserve led-stumps-backup.js and stable main. Develop on separate branches, commit coherent changes, open a PR, test in StackBlitz and obtain visual approval before merging.
- Separate topic-independent renderer/playback/export/captions from reel definitions; keep reusable assets, physics and scene modules independent. New reels should require a definition and registration, not changes to engine internals.
- Evaluate deterministic timelines from absolute time, including backward seeking. Prefer seeded procedural materials, efficient meshes and reliable export.
- Preserve 1080x1920, target 30 fps, MP4 when supported with WebM fallback, branding and captions. Keep the tab active for real-time recording. Audio is a later milestone.
- Test syntax, imports, pure calculations and integration; distinguish static/mock tests from WebGL, actual video and visual approval. Never claim unperformed tests.

## Visual and editorial rules
Actual 3D equipment, cinematic lighting, camera moves, impacts, trajectories and cutaways. Avoid slideshows, static AI-image zooms and primitive/toy humans. Licensed detailed human models only if needed.
Natural Hinglish, curiosity-driven hooks, verified facts and satisfying payoff. Label conceptual electronics and simplified physics; no invented proprietary hardware. Reverify technical claims before publication.
Maintain README with installation, architecture, limitations and acceptance tests. No automatic publication.

## System-first roadmap
V0.5: stable multi-reel engine. V0.6: versioned production specifications, validation, capability resolution and storyboard interpreter with browser editor and export. V0.7: AI director and storyboard generation. V0.8: intelligent capability resolution and expansion. V0.9: narration, captions and audio automation. V1.0: end-to-end prompt-to-video pipeline; V1.1: automated quality control.
Do not prioritize a particular cricket topic or prebuild speculative assets. Add a capability when needed and make it reusable. Prefer JSON-driven productions with no per-reel source edits; retain custom JavaScript definitions for advanced shots. Missing capabilities must be explicitly reported, never silently substituted. Initially ChatGPT is the director; no paid API required. Measure progress by reduction in manual production work. Keep LED bails and bowling speed as regression benchmarks, not new development targets.

## Director workflow
V0.7 uses ChatGPT as an external research/script/visual director with a browser-generated prompt and live capability catalog. Validate director packets, retain sources and narration, report all missing capabilities explicitly, and require human research and visual-plan approval before handoff. Never label supplied source links as independently verified. No API keys or automatic AI requests. Future adapters must update the catalog and validator together.

V0.7.1: retain the raw director draft locally, never persist human approval, never silently replace an active brief, and provide a supported engineering fixture and portable grouped gap requirements. Gap exports are inputs for V0.8, not topic-specific implementation mandates. Verify actual browser handoff and export before merge.

V0.8 foundation: aggregate actual gap reports across topics, deduplicate same-brief reports, rank by distinct topic demand, preserve evidence, and derive classifications from the live catalog. A registered identifier is not proof of compatibility. Keep dependencies and development authorization explicit, preserve original director packets separately for future revalidation, and do not create topic-specific assets merely to clear a report. Registry does not modify renderer support or approval gates.

V0.8.1: composition is an additive schema-v1 animation with explicit native-space transforms, bounded object count and deterministic yaw. Reuse the pitch factory; never use the huge ground bounds for camera framing. Keep old specs and legacy reels valid. Overhead must reset camera up across shot changes. Do not claim trajectory/force/airflow support from staging alone; old null scenes require remapping and validation. Verify actual rendered framing and export before approval.
