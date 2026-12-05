# MISSION · THE ROUND

Figma frame «28» (216:667). Slide ID: `the-round`.

## Run
```
python3 -m http.server 8080
```
→ http://localhost:8080 (relative paths, GitHub Pages ready). Or double-click `28.html` (single file).

## Scenario (plays by itself)
- Intro: label → «We are raising» → `$1B` rises through a mask (final size from the start) → top dividers → Lead investor → Palantir logo → «Term sheet signed» plate → Mission structure, two boxes top to bottom. MISSION logo is static.
- Then automatically — Use of proceeds: title, dividers, three columns; the bars grow left to right with a short offset; the percentages count 0 → 40 / 30 / 30 % on the bar's own curve. Bars 4 : 3 : 3 (250 / 187.5 / 187.5 px), 33.3 px from the divider, labels 16 px right of their bar (Figma spacing).
- Then automatically — We are working with: title, grid lines, logos and captions left to right. The slide stays fully open (≈8 s in total).
- Next → normal navigation (`deck:next`).

## Shared deck
`theRound.activate()` on enter, `theRound.deactivate()` on leave, `theRound.next()` → `deck:next` (no click steps).

## Logos
Palantir and Akin — SVG exported from Figma; Skadden, Cooley, PwC — PNG rendered from Figma at 3× (originals are raster in the file); Sayenko Kharenko — text in the brand font, as in Figma.
