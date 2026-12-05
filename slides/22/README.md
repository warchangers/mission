# Revenue streams — окремий HTML-слайд MISSION (16:9, 1920×1080)

Прев'ю: `cd revenue-streams && python3 -m http.server 8080` → http://localhost:8080

Файли: `index.html`, `assets/css/slide.css`, `assets/js/slide.js`, `assets/video/01–04.mp4`, `assets/img/logo.svg`, `assets/fonts/` (порожньо: потрібні woff2 Cy Grotesk Std).

Сценарій: вступ (дужки роз'їжджаються + заголовок) → A0 ([+] їде в лівий нижній кут, проявляється інтерфейс) → автоплей 01→04 → Final (відеоцикл 01→04) ↔ наведення на рядок.
Життєвий цикл для спільної деки: `window.RevenueStreams.enter()/exit()` або події/postMessage `slide:enter` / `slide:exit`. Next/Back повідомляють подіями `deck:next` / `deck:prev`; власна панель ховається в iframe, при `window.MISSION_DECK` або `?deck=1`.
