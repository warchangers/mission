# MISSION · Slide 01 — Cover

Opening slide, 16:9. 5-second intro: the sign [M] on black → with the M transformation the camera starts pulling back from the surface, a violet point flashes under the sign and a light wave runs over the globe, lighting dots and arcs → one continuous pull-back with a move to the left, ending exactly in the final frame. Then the cover stays: the globe rotates slowly and turns with the mouse or a finger. The full MISSION logo reveals at 3.5 s and replays only its own animation every 15 s while the slide is active.

## Open
Quick start on localhost (exact command, from the folder where you unzipped):
```
cd slide-01-cover && python3 -m http.server 8080
```
then open http://localhost:8080 in the browser.

Three ways, all with the same result:
- **Double-click `index.html`** — works from `file://` (no server needed).
- **Double-click `MISSION-cover-standalone.html`** — one self-contained file (fonts, animations, scripts inside); good for sending or downloading as a single file.
- **Local server or GitHub Pages:** `cd slide-01-cover && python3 -m http.server 8080` → http://localhost:8080. All paths are relative, so it also works from a subfolder such as `https://<user>.github.io/<repo>/slide-01-cover/`.

Controls: `R` or ↻ intro replays the intro (`?clean` hides the button); `?t=2.5` freezes the intro at a second (http only); `F` fullscreen; Next fires a `deck:next` event for the shared deck.

## Files
- `assets/fonts/` — Cy Grotesk Std webfonts (woff2), loaded from this build: Key 400/600, Wide 700/800, Grand 600. Keep this folder in every ZIP and in the GitHub Pages build.
- `assets/anim/` — Lottie animations from the client: `M.json`, `MISSION.json`, plus the same data as `M.js`, `MISSION.js` (loaded as scripts so `file://` works). Player in `vendor/lottie/`.
- `assets/js/cover.bundle.js` — the page script: `src/cover.js` + `src/globe.js` + `src/land-mask.js` + Three.js r170 (MIT) in one classic script.
- `src/` — editable sources. After editing run `sh tools/build.sh` (rebuilds the bundle and the standalone HTML).
- `vendor/three/` — Three.js r170 module (MIT), used by `src/` when rebuilding.

## Where to tune
- `src/cover.js` → `INTRO`: globe framing per keyframe (centre and radius in slide px), sign start/speed/scale, logo reveal time and repeat interval, text timings, which side of the Earth faces you at 5 s.
- In the shared deck call `cover.activate()` when the slide is entered and `cover.deactivate()` when it is left (stops logo repeats and the globe).
- `src/globe.js` → `CONFIG`: rotation speed, number of arcs and dots, colours (from the supplied globe file).

Figma: storyboard 136:3573, 136:3595, 136:3609; final frame 136:3550.
