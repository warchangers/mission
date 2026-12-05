# MISSION · FIRST ACQUISITION

Figma frame «26 · First acquisition» (196:248, layout of 04.12). Slide ID: `first-acquisition`.

## Run
```
python3 -m http.server 8080
```
in this folder, then open http://localhost:8080. Relative paths — works from a GitHub Pages subfolder as is.
Or double-click `index.html` / `26 · First acquisition.html` (single file, everything inlined).

## Behaviour
- Intro ≈4 s: label and logo → intro text → `$300M`, `500+`, `R&D` with dividers → front-line text → PRODUCTS (nav row of 7 names with bars, big name, scene 01) → RESULTS (header, lines, `110,178`, 12 numbers). Numbers count up (guide 9.6.2).
- The slide always opens on **01 / 07**; the timer stands at zero until the intro is over.
- Autoplay: 6 s per product, 01 → 07 → 01. One timer drives the active nav name (violet), the bar under it (violet fill 0 → 100 % in 6 s; passed bars light grey, next ones dark grey; reset on 07 → 01), the big name top-left (Wide Heavy 50, a 2nd line grows down); nav row with the PRODUCTS label at the bottom of the stage; stage 1160×511, stroke left only, name and nav at x44; results categories x562, 6 cells × 193 and the scene.
- Click a product: it opens at once with a fresh 6 s, then autoplay continues from the next one.
- MISSION logo is **static** on this slide (client rule 04.12): `CFG.logo.animate = false`, no Lottie. To animate it, set `true` and add the Lottie player + `assets/anim/MISSION.js` scripts to index.html.
- Scenes: the canvas fills the whole right area; the visible object is exported at the exact stage size (2320×1040 = 2× 1160×520) and shown 1:1 (`fit: cover`, no extra offset or scale) and bottom-aligned on one line for all 7 (`dot-scene.js` patch, `align: "bottom"`).

## Point Studio scenes (`assets/scenes/`)
| Product | Folder | Scene (from ZIP) |
|---|---|---|
| 01 Strike multicopters | `01-strike-multicopters` | STRIKE_MULTICOPTERS · dots-1 |
| 02 FPV drones | `02-fpv-drones` | FPV_DRONES · dots-4 |
| 03 Reconnaissance & multi-role platforms | `03-reconnaissance-multi-role-platforms` | RECONNAISSANCE__MULTI-ROLE_PLATFORMS · dots-5 |
| 04 Interceptor drones | `04-interceptor-drones` | INTERCEPTOR_DRONES · dots-2 |
| 05 Ground robotic systems | `05-ground-robotic-systems` | Ground_robotic_systems · dots-6 |
| 06 Unmanned Surface Vessel (USV) | `06-unmanned-surface-vessel-usv` | Unmanned_Surface_Vessel_USV · dots-7 |
| 07 11 Types of software | `07-11-types-of-software` | 11_Types_of_software · dots-3 |

The engine `dot-scene.js` is identical in all 7 exports, so it is shipped once. One patch (marked at the top of the file): pointer coordinates are mapped through the canvas's real on-screen box, so the cursor effects work inside the CSS-scaled slide. Each scene keeps all settings of its export (start view, fit, background, dot size and colours, intro, wave, cursor, depth, edges); `README-point-studio.md` in each folder is the original export note. All scenes are mounted in advance; only the active one is inside the clipped scene box and renders. Each activation replays the scene's own intro.

## Files
- `assets/js/slide.js` — timeline, autoplay timer, scene switching (`CFG` at the top). Service messages go to the console.
- `assets/css/slide.css` — layout from Figma.
- In the shared deck: `firstAcquisition.activate()` on enter, `firstAcquisition.deactivate()` on leave.
