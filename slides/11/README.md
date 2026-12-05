# Слайд 11 · Mission centre

Окремий HTML-слайд MISSION 16:9 (1920×1080) за затвердженим фреймом Figma
`WxzAsoZQ8CmHBqvVZWXG76`, node `117:3047`. Стандарт — `presentation-design-guide-v2.md`, розділ 9.

## Прев'ю
```
cd "Слайд 11" && python3 -m http.server 8080
```
→ http://localhost:8080 (слайд також відкривається напряму з `index.html`, але сервер — стандарт проєкту).

## Склад
| Файл | Що в ньому |
|---|---|
| `index.html` | розмітка слайда `<section id="mission-centre">` + панель Back / лічильник / Next / Full Screen |
| `assets/css/deck.css` | спільні токени, шрифти, сцена 16:9, перехід, панель (зі спільної деки) |
| `assets/css/slide-11.css` | стилі цього слайда, координати з Figma |
| `assets/js/config.js` | таймлайн вступу й налаштування відео |
| `assets/js/deck.js` | спільний плеєр деки + доповнення `S11` (ефект `openL/openR`, режим окремого слайда) |
| `assets/fonts/` | Cy Grotesk Std: Wide Heavy, Wide Bold, Key Demi, Key Regular |
| `assets/img/logo.svg` | логотип з Figma (117:3049) |
| `assets/video/mission-centre.mp4` | відео замість фото, обрізане під рамку фото |
| `assets/video/mission-centre-poster.jpg` | перший кадр (постер до завантаження відео) |

## Відео
- Джерело 1080×1920 (HEVC 10-bit) обрізано під пропорцію рамки фото 642×784: кадр 1080×1318, зріз з y = 292 (як кадрування фото в Figma). Роздільність не зменшувалась.
- Перекодовано в H.264 High, CRF 13 (візуально без втрат), щоб відео відтворювалось у всіх браузерах: HEVC не підтримують Firefox і частина Chrome.
- Автозапуск при вході без звуку, повтор. Звукова доріжка джерела тиха (−91 dB), тому кнопки звуку немає.

## Анімація вступу (≈2,9 с)
0 мс лейбл `fade` + заголовок `fade-up` → 300 підзаголовок `fade-up`; сітка на відео `draw-line` (крок 50/40), вузька → 500 відео `fade` → 700 дужки `[ ]` роз'їжджаються до позицій Figma (`openL/openR`, 700 мс), а сітка одночасно розширюється разом з ними (`widen`, 521 → 641 px, той самий easing) → 1300 розділювачі опор `draw-line` (крок 250) → 1400 назви опор / 1550 описи `fade-up` (крок 250) → 2300 плашка «HOW IT WORKS IN UKRAINE» `fade-up`.
Фінальний кадр = фрейм Figma. `prefers-reduced-motion` одразу показує фінал.

## Навігація
В окремому слайді Back / Next (кнопки, ← →, свайп) надсилають події `deck:prev` / `deck:next`
(`window` + `postMessage` батьківському вікну, якщо слайд в iframe). `F` або ⛶ — повний екран.

## Як додати в спільну деку
1. Скопіювати `<section id="mission-centre">…</section>` в `index.html` деки.
2. Об'єкт слайда з `assets/js/config.js` додати в `DECK_CONFIG.slides` (без `standalone`).
3. `slide-11.css` підключити або дописати в `deck.css`; відео — в `assets/video/`.
4. У спільний `deck.js` додати ключі `openL` / `openR` / `widen` у `KEYFRAMES` і `DUR` (позначено `S11`).
