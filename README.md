# Third Man Talks Studio — V0.8 (capability registry foundation)

Browser-first cinematic cricket production studio. V0.7 adds an external-ChatGPT director workflow on top of V0.6 JSON-driven production.

## Run
Import this branch in StackBlitz, or run `npm install` and `npm run dev`. Open Production Studio from the preview controls or visit `/studio.html`. The Asset Lab is at `/ball-preview.html`. `npm test` runs pure engine and storyboard tests; `npm run build` should emit all five HTML entries.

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
- JSON download/import round trip works. Verify all 42 Node tests and five production HTML outputs.
- Keep tab active during real-time video recording. No audio, remote AI generation, automatic asset creation or visual QA yet; ChatGPT acts as director and human approval remains required. Electronics remain illustrative and facts must be verified before publication.
- Stages are pre-created for deterministic seeking; memory/performance with long or asset-heavy storyboards needs browser testing.

See AGENTS.md for system-first roadmap. Preserve led-stumps-backup.js.

## AI Director (V0.7)
Open AI Director from Production Studio or visit /director.html. Enter a topic, duration (25–45 integer seconds), and language. Generate and copy the director prompt into ChatGPT with web research enabled; paste its returned JSON packet back into the director page. This is a deliberate manual transfer, not a remote API integration. The prompt includes the live capability catalog from the runtime resolvers.
The packet contains the brief, source-linked claims, timed narration and visual beats. Each beat includes a supported scene or null plus explicit gaps. Analyze the packet to see missing capabilities, source links, narration-length warnings, and timing. A structurally valid packet can still be blocked from rendering. No silent visual substitutions.
Review every source and visual intent, resolve unverified claims and missing capabilities, then check the human-review box. Send to Production Studio in the same tab or download production JSON. The separate director packet download retains research and narration for later audio work. V0.7.1 saves the brief and raw packet locally in this browser (including invalid draft text); approval is never persisted. Download packets for portable backup. Source links are syntax-checked, not independently fact-checked by the browser. Manual review remains mandatory; the direct V0.6 editor remains available for engineering tests.
Catalog, prompt generation and planner live under director/. Add future adapters through the runtime resolvers and keep parameter metadata synchronized. Do not build speculative topic-specific assets. V0.7 adds no audio synthesis, external AI API, autonomous research or automated asset creation.
### Director acceptance
- Generate a prompt and confirm it includes the current brief and capability catalog.
- Paste a supported packet; review narration and claims, approve, transfer to Studio, preview and export.
- Paste a blocked packet with null scene and a required capability; confirm no production handoff.
- Confirm missing or incompatible scenes and unverified claims block handoff; malformed JSON is reported.
- Confirm packet and catalog downloads, and production JSON import into Studio.
- Run npm test (42 expected) and npm run build (5 HTML pages).

### V0.7.1 — Director usability and handoff
- Paste/import or Analyze a structurally valid packet with an empty topic to populate the topic, duration and language. An existing topic defines an active brief: differing fields block analysis/handoff until explicitly adopting the packet brief or editing the form. Defaults are placeholders when no topic exists.
- Brief and raw packet persist in localStorage per browser origin. Refresh restores text but requires fresh analysis and human review; storage failures are reported. Clear draft explicitly resets the saved draft. Do not store sensitive material in the editor.
- Load supported test packet replaces the draft only after confirmation if nonempty. It is a 25s engineering fixture with ball, bat and wicket reveals and no factual claims. Analyze, manually approve the visual plan, Send to Production Studio, preview and export; this does not produce a publication-ready reel.
- Download gap requirements for a structurally valid blocked packet. The versioned JSON groups by kind and identifier, retains beat, duration, reason and visual intent, and flags legacy assets needing investigation as adapters. This is input for V0.8, not an automatic implementation queue.
- Browser acceptance: paste into empty brief, import into conflicting brief, cancel/accept the proposed brief explicitly, refresh and confirm review is reset, verify invalid draft text survives, clear draft, test supported handoff and 25s export, and download grouped gaps from a blocked packet. Run npm test and npm run build; keep main unchanged until approval.

## V0.8 — Capability registry foundation
Open Capability Registry from AI Director or /capabilities.html. Import a V0.7.1 gap report or click Add gaps to registry after analyzing a structurally valid blocked director packet. No new rendering capabilities are added.
- One report per normalized topic/title/duration/language brief. Exact duplicate imports are no-ops; changed reports for the same brief require confirmation. Distinct topic count is normalized for case and whitespace; aliases are not inferred.
- Rank by distinct topics, then productions, then occurrences. This measures observed demand, not complexity or implementation priority alone. Classification is recomputed from the live catalog: existing legacy asset, registered identifier requiring review, or needs investigation. Registered does not mean compatible or resolved.
- Expand evidence to inspect every affected beat and download a versioned development brief with generic acceptance criteria. Dependencies are intentionally unset pending engineering review.
- Local browser registry (40 reports, 1.5 million serialized characters max). Import/export registry snapshots for backup or migration. Invalid imports do not mutate the registry; clear or remove requires confirmation. Browser storage may be unavailable.
- Acceptance: import the actual Doosra report (7 groups, 13 occurrences), reimport with no count inflation, import another distinct topic with overlapping requirements, check ranking and evidence, download a development brief, refresh, export and reimport a registry backup, test conflicting replacement and malformed input. Check Add gaps to registry from Director. Run npm test (42 expected) and npm run build (5 HTML entries).
- Next increments: explicit dependency tracking, engineering status/effort, archived director packet revalidation and guided scene remapping. Gap reports alone do not contain complete scripts or scene definitions; retain original director packets separately. No autonomous implementation or automatic resolution.
