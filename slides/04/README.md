# MISSION · THE PROBLEM (cover)

Figma frame 175:3925. Slide ID: `the-problem`. Built to the photo-cover standard (guide 9.7.5), same as THE SOLUTION.

Intro (≈3.2 s): black screen → the photo opens through a mask from a 2-px horizontal line to the full frame in 1.8 s (the photo itself does not move) → grid and content appear near the end → parallax switches on. Full MISSION logo (assets/anim/MISSION.json) reveals in the intro and replays every 15 s while the slide is active.

Parallax, three layers top to bottom: 1) content — tiles with their black field and dividers (1 px inside stroke, white 16 %), title, tagline, MISSION logo; 2) grid — under all content; 3) photo — bottom, smallest shift, margin for parallax. When the cursor leaves the slide, everything softly returns.

## Run on localhost
```
cd slide-03-problem && python3 -m http.server 8080
```
then open http://localhost:8080. Relative paths — also works from a GitHub Pages subfolder. Or double-click `index.html` / `MISSION-problem-standalone.html`.

## Photo
`assets/img/problem-photo.jpg` — the client's photo (3958×2210, same image as the Image fill of Figma layer 175:3926). Placed exactly like the Figma layer: x−29, y−13, 1979×1105, fill/cover; its bleed is the parallax margin.

## Files
- `assets/js/problem.js` — timeline, mask reveal, parallax, logo (`CFG` at the top). Service messages go to the browser console.
- `assets/css/problem.css` — layout from Figma.
- `assets/fonts/`, `assets/anim/`, `vendor/lottie/` — fonts, logo JSON, Lottie player.
- In the shared deck call `problem.activate()` on enter and `problem.deactivate()` on leave.
