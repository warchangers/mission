# MISSION · THE SOLUTION (cover)

Figma frame 175:3797. Slide ID: `the-solution`.

Intro (≈3.2 s): black screen → the photo opens through a mask in 1.8 s (it starts as a 2-px horizontal line and grows into the full frame; the photo itself does not move) → grid and content appear near the end of the reveal → parallax switches on. The full MISSION logo (assets/anim/MISSION.json) reveals once during the intro and then replays only its own animation every 15 s while the slide is active.

Parallax (mouse, after the intro), exactly three layers, top to bottom: 1) content — tiles with their black field and dividers (1 px inside stroke, white 16 %), title, tagline and the MISSION logo together; 2) grid — one layer under all content (the tiles hide it); 3) photo — bottom, smallest shift, 40 px margin on every side. When the cursor leaves the slide, everything softly returns.

## Run on localhost
```
cd slide-02-solution && python3 -m http.server 8080
```
then open http://localhost:8080. All paths are relative, so it also works from a GitHub Pages subfolder.

Also: double-click `index.html` (works from file://) or `MISSION-solution-standalone.html` (one self-contained file).
`R` or ↻ intro replays the intro; `?t=2` freezes it at a second (http); `F` fullscreen.

## Photo
`assets/img/solution-photo.jpg` — the client's original photo (3840×2160), connected by a relative path.

## Files
- `assets/js/solution.js` — timeline, mask reveal, parallax, logo (settings in `CFG` at the top).
- `assets/css/solution.css` — layout from Figma, layers.
- `assets/fonts/` — Cy Grotesk Std woff2 (guide 9.3a). `assets/anim/` — MISSION.json (+ .js wrapper for file://). `vendor/lottie/` — Lottie player.
- Service messages (photo / JSON / fonts status) go to the browser console.
- In the shared deck call `solution.activate()` on enter and `solution.deactivate()` on leave.
