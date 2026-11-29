# MISSION — interactive web deck

Three 16:9 slides built from Figma frames (file `lRbzzhCVlOsigv0n0J49ap`):

| # | Slide ID (URL hash) | Figma frame |
|---|---|---|
| 1 | `#our-history`   | 67:2 |
| 2 | `#drone-warfare` | 68:2 |
| 3 | `#the-threat`    | 68:33 |

## Open / preview
- Locally: open `index.html` in a browser (works from file://), or run `python3 -m http.server` in this folder and go to http://localhost:8000.
- GitHub Pages: push this folder to a repo root → Settings → Pages → Deploy from branch (root). All paths are relative.

## Controls
←/→ or PageUp/PageDown, buttons «Назад/Далі», Home/End, swipe on touch, `F` or ⛶ for fullscreen. Direct link: `index.html#the-threat`.

## Structure
```
index.html              slides markup (stable section ids)
assets/css/deck.css     design tokens, layout, states
assets/js/config.js     slide order, entrance timelines, tiles autoplay, video settings
assets/js/deck.js       engine (navigation, animations, counters, tiles, video)
assets/img/logo.svg     logo exported from Figma
assets/fonts/           Cy Grotesk Std webfonts (add files, see README.txt)
assets/video/           video clips
```

## Editing
- Order of slides / timings → `assets/js/config.js` (`at`, `dur`, `stagger` in ms).
- Videos → add `<video data-video="id">` in the slide + an entry in that slide's `videos` (template in config).
- `prefers-reduced-motion`: all animations are skipped, slides show the final state, tiles are open.

## Fonts
Cy Grotesk Std (Wide Heavy, Wide Bold, Key Demi, Key Regular, Grand Demi) is bundled as woff2 in `assets/fonts/` and connected via @font-face in `deck.css`.
