# MISSION · THE BUSINESS (cover)

Figma frame 178:3995. Slide ID: `the-business`. Built to the photo-cover standard (guide 9.7.5), same as THE SOLUTION.

Intro (≈3.2 s): black screen → the globe scene opens through a mask from a 2-px horizontal line to the full frame in 1.8 s (only the mask moves) → grid and content appear near the end → parallax switches on. Full MISSION logo (assets/anim/MISSION.json) reveals in the intro and replays every 15 s while the slide is active.

Parallax, three layers top to bottom: 1) content — tiles with their black field and dividers (1 px inside stroke, white 16 %), title, tagline, MISSION logo; 2) grid — under all content; 3) globe — bottom, smallest shift. When the cursor leaves the slide, everything softly returns.

## Run on localhost
```
cd slide-04-business && python3 -m http.server 8080
```
then open http://localhost:8080. Relative paths — also works from a GitHub Pages subfolder. Or double-click `index.html` / `MISSION-business-standalone.html`.

## Globe
Bottom layer = the live globe of the MISSION cover (src/globe.js, same code and resources). Framing in `CFG.globe` (src/business.js): centre, radius, start view. Drag to rotate after the intro; dots and arcs keep moving. Parallax moves the globe inside the scene; while dragging, parallax holds still.

## Files
- `src/business.js` → `assets/js/business.bundle.js` (rebuild: `sh tools/build.sh`) — timeline, mask reveal, parallax, logo (`CFG` at the top). Service messages go to the browser console.
- `assets/css/business.css` — layout from Figma.
- `assets/fonts/`, `assets/anim/`, `vendor/` — fonts, logo JSON, Lottie player, Three.js.
- In the shared deck call `business.activate()` on enter and `business.deactivate()` on leave.

