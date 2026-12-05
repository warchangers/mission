# MISSION · frame "29" (contacts cover)

Figma frame "29" (181:4076). Slide ID: `frame-29`. Built to the photo-cover standard (guide 9.7.5), same as THE SOLUTION.

Intro (≈3.2 s): black screen → the globe scene opens through a mask from a 2-px horizontal line to the full frame in 1.8 s (only the mask moves) → grid and content appear near the end → parallax switches on. Full MISSION logo (assets/anim/MISSION.json) reveals in the intro and replays every 15 s while the slide is active.

Parallax, three layers top to bottom: 1) content — title, MISSION logo, black plate with 4 contact cards (photo, name, role, email; 1 px #5E5E5E dividers); 2) grid — under all content; 3) globe — bottom, smallest shift. When the cursor leaves the slide, everything softly returns.

## Run on localhost
```
cd 29 && python3 -m http.server 8080
```
then open http://localhost:8080. Relative paths — also works from a GitHub Pages subfolder. Or double-click `index.html` / `29.html`.

## Globe
Bottom layer = the live globe of the MISSION cover (src/globe.js, same code and resources). Framing in `CFG.globe` (src/slide.js): centre, radius, start view. Drag to rotate after the intro; dots and arcs keep moving. Parallax moves the globe inside the scene; while dragging, parallax holds still.

## Files
- `src/slide.js` → `assets/js/slide.bundle.js` (rebuild: `sh tools/build.sh`) — timeline, mask reveal, parallax, logo (`CFG` at the top). Service messages go to the browser console.
- `assets/css/slide.css` — layout from Figma.
- `assets/fonts/`, `assets/anim/`, `vendor/` — fonts, logo JSON, Lottie player, Three.js.
- In the shared deck call `slide29.activate()` on enter and `slide29.deactivate()` on leave.


## Team photos
`assets/img/team-1…4.jpg` — taken from the Figma render of the cards at 1× (176×220): the original image files cannot be downloaded from Figma in this environment (www.figma.com is not allowlisted). Replace them with 2× files under the same names for a sharper result.
