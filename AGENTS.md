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

## Roadmap
V0.5 multi-reel engine: preserve LED bails; independent 12-second 120 vs 160 km/h engineering demo; registries, cricket bat, physics and Asset Lab. V0.6 reusable camera/impact/waveform scenes. V0.7 narration, sound, captions and export quality. Publish LED bails after approval, then UltraEdge. Build once, reuse repeatedly.
