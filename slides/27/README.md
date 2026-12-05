# MISSION · NEXT IN THE PIPELINE

Figma section «27» (206:137). One 16:9 slide with six states: 01–05 (frames «27 · 01…05», showcase «Layout=Wide») and «27 фінал». Slide ID: `next-in-the-pipeline`.

## Run
```
python3 -m http.server 8080
```
in this folder → http://localhost:8080. Relative paths — works from a GitHub Pages subfolder as is.
Or double-click `27.html` (single file, everything inlined).

## Sequence
- Intro (guide 9.6.2): label → «5 companies» → nav → photo reveal → text panel of 01 → CTA and NDA note (≈2.3 s).
- 01 → 02 → 03 → 04 → 05: each product is fully visible **7 s**, counted after its entrance has finished. Photo, text panel and the active nav item change together.
- After the full 7 s of 05 the final layout «27 фінал» opens (five companies at once). Autoplay stops; it stays until the slide changes.
- Click a nav item: that product opens at once with a fresh 7 s, then the sequence continues from it.
- Time indicator (guide 9.6.5): the thin bar above the active name fills violet 0 → 100 % over the 7 s, from the same clock as the switching; stops on the final.
- MISSION logo: static on this slide.

## Files
- `assets/js/slide.js` — timeline and the single clock (`CFG.holdSeconds = 7`).
- `assets/css/slide.css` — layout from Figma.
- `assets/img/01…05-*.jpg` — the original images of the Figma fills (full frame, up to 2400 px wide); wide state = cover crop as in Figma, final cards = the image boxes from «27 фінал».
- In the shared deck: `pipeline.activate()` on enter, `pipeline.deactivate()` on leave.
