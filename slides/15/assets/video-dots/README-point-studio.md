# Відео з кольорових точок «12fe2499 Ec77 429f 83f2 B52d50ac261f»

152 кадрів (30 fps), 52 818 точок, кадр 569×318. Вага даних: 4.7 МБ.

## Ключові кадри
—

## Вставка на сторінку
```html
<div id="video-dots" style="width:100%;aspect-ratio:569/318"></div>
<script src="video-dots-12fe2499-ec77-429f-83f2-b52d50ac261f/video-dots.js"></script>
<script src="video-dots-12fe2499-ec77-429f-83f2-b52d50ac261f/scenes/12fe2499-ec77-429f-83f2-b52d50ac261f.js"></script>
<script>VideoDots.mount('#video-dots', '12fe2499-ec77-429f-83f2-b52d50ac261f');</script>
```
Усі прив’язки (кнопки, зони, курсор, повзунок, наведення, скрол, автоплей) уже в даних сцени.
Кнопки сайту з прив’язки «CSS-селектор» підхоплюються автоматично, якщо вони є на сторінці на момент `mount`.

## Керування з JS
- `VideoDots.get('#video-dots').goTo('Назва')` — програти до кадру (назад, якщо він раніше) і зупинитися;
- `.goTo('Назва', 'jump')` — перейти одразу; `.goTo(24)` — за номером кадру (від 0);
- `.play()` / `.pause()`, `.frame`, `.keyframes`, `.onFrame(fn)`.
Клік під час руху змінює ціль із поточної позиції, без повернення на початок.

## Через iframe
```js
iframe.contentWindow.postMessage({ pointStudio: 'goTo', target: 'Назва', mode: 'play' }, '*');
```
Приклади: `site-example.html`, `iframe-example.html`.

Рендер зупиняється поза екраном. Потрібен браузер із WebGL2 і DecompressionStream (Chrome 80+, Safari 16.4+, Firefox 113+).
