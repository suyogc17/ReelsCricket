# Third Man Talks Studio — V0.6

Browser-first cinematic cricket production studio. V0.6 adds JSON-driven production without changing existing LED bails and bowling-speed reel definitions.

## Run
Import this branch in StackBlitz, or run `npm install` and `npm run dev`. Open Production Studio from the preview controls or visit `/studio.html`. The Asset Lab is at `/ball-preview.html`. `npm test` runs pure engine and storyboard tests; `npm run build` should emit all three HTML entries.

## JSON-driven workflow
1. Load the example, paste a specification or import a JSON file.
2. Validate: check schema, duration and compatibility, including missing assets, animations and cameras.
3. Preview and export: a same-tab navigation reuses main.js and its existing renderer, captions, transport and MediaRecorder pipeline. Return using Production Studio. Session storage preserves the editor text for the tab; Download JSON saves a portable file.
4. Edit JSON, validate and preview again. No per-production source edits for supported capabilities.

### Schema version 1
Required top-level fields: version (1), title (plain text, 1–80 characters), duration (integer seconds 1–60), scenes (1–12). Sum of scene durations must equal duration. Each scene requires asset, animation and integer duration (1–20s); camera defaults to fixed. Optional heading (48 characters), caption (120), params. Plain text excludes HTML markup, ampersands and control characters. Unknown fields rejected. Limit 30,000 characters; file import limited to 30 KB.
Supported assets: ball, bat, wicket. Supported animations: objectReveal (all three assets; no params), speedComparison (ball only; params distance 1–30 metres, speeds two values 1–250 km/h, defaults 18 and [120,160]). Speed comparison is a constant-speed illustrative model; visual scale and slow-motion time are schematic, not actual reaction time. Cameras: fixed and orbit. Pitch, stadium, electronics exist in legacy productions but need storyboard adapters. Unsupported requests are reported, not substituted.
Example:
```json
{"version":1,"title":"Capability test","duration":6,"scenes":[{"asset":"ball","animation":"objectReveal","duration":3,"camera":"orbit","caption":"Inspect the seam."},{"asset":"bat","animation":"objectReveal","duration":3,"heading":"CRICKET BAT"}]}
```

## Architecture
production/productionSchema.js defines the version, limits and sample. production/productionValidator.js validates and normalizes. assetResolver.js and sceneResolver.js expose supported capability adapters; storyboardEngine.js compiles a contiguous timeline and stages Three.js assets; studio.js handles the editor. main.js shares the existing production runtime and legacy reel registry. Complex bespoke reels remain supported through JavaScript definitions. Add reusable adapters only when required.

## Acceptance
- Legacy LED bails and bowling speed play, scrub and export unchanged. Asset Lab still works.
- Default JSON validates, previews two scenes for 6s, and exports at 1080x1920, target 30 fps (MP4/WebM according to browser).
- Edit or reorder scenes, change duration and captions; preview reflects changes; backward seeking restores the correct shot.
- Unsupported asset/animation/camera, wrong duration or invalid JSON blocks preview and shows actionable diagnostics.
- JSON download/import round trip works. Verify all 13 Node tests and three production HTML outputs.
- Keep tab active during real-time video recording. No audio, remote AI generation, automatic asset creation or visual QA yet; ChatGPT acts as director and human approval remains required. Electronics remain illustrative and facts must be verified before publication.
- Stages are pre-created for deterministic seeking; memory/performance with long or asset-heavy storyboards needs browser testing.

See AGENTS.md for system-first roadmap. Preserve led-stumps-backup.js.
