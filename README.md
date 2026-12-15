# Third Man Talks Studio — V0.5

Browser-first Three.js cricket explainer production studio.

## Preview
Import the development branch into StackBlitz or run npm install and npm run dev in an approved environment. Select LED bails (30 s) or bowling speed (12 s) in the production dropdown. Selection reloads the page with a reel query parameter to isolate scenes and GPU resources. Open /ball-preview.html for the Asset Lab (ball, bat, wicket).

## Architecture
main.js handles generic rendering, playback, captions and MediaRecorder export. engine/reelRegistry.js registers independent definitions in reels/. Each definition creates its own scene and returns timeline, captions, headingAt and optional updateEnvironment. Assets live in assets/ and engine/assetRegistry.js. Reusable motions live in scenes/; physics and timeline are independent of rendering. Add new reels by registering definitions, not editing main.js.

## Acceptance
- Both reels open without console errors; durations 30 and 12 seconds.
- Pause, seek backwards and forwards, resume and loop; verify LED cutaway headings and lights.
- Bowling demo: 18 m at constant speed; 540 vs 405 ms, difference 135 ms; 10x slowed comparison. Ignores drag, bounce and speed loss; not batter reaction time.
- Asset Lab: switch ball/bat/wicket, orbit, zoom and reset.
- Export both reels with active browser tab; verify vertical 1080x1920, approx 30 fps, captions, correct duration and filename. MP4 when supported, WebM fallback. No audio yet.
- Review actual video before merging; no automatic publication. LED electronics remain illustrative; technical claims require verification before publishing.

See AGENTS.md for development and visual standards. Preserve led-stumps-backup.js.
