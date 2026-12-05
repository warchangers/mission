# 6 — кольорові точки

53 772 точок, кадр 2320×1040. Кожна точка — окрема вершина WebGL2 зі своєю позицією, розміром і кольором; рух рахується на GPU.

## Файли
- `index.html` — сцена на весь екран
- `dot-scene.js` — рушій (без залежностей)
- `data/6.js` — сітка, колір кожної точки й усі налаштування
- `slide-example.html` — слайд 16:9

## Вставити на сайт або в HTML-презентацію
```html
<div id="dot-scene" style="position:relative;width:100%;aspect-ratio:16/9"></div>
<script src="./dots-6/dot-scene.js"></script>
<script src="./dots-6/data/6.js"></script>
<script>DotScene.mount('#dot-scene', '6');</script>
```
Або iframe: `<iframe src="./dots-6/index.html" style="width:100%;aspect-ratio:16/9;border:0"></iframe>`

## Ефекти (як у Point Studio)
- збереження форми: увімкнено (1.26) — розміщення точок уже в даних; точки на контурах рухаються менше
- хвиля: сила 1.62, швидкість 1.01, інтервал 22 с
- курсор: hoverRadius 60 px, hoverForce 0.59, hoverDrag 0.36, hoverReturn 1.9, приціл так
- розсіювання: 6°, сила 1
- трекери: вимкнено
- глибина: parallax 2, sway 2
- краї: edge 0.1, scatter 1.5
- поява: rise, 1.9 с; мерехтіння 0.08

## API
- `DotScene.get('#dot-scene').play('sweep' | 'random' | 'center' | 'rise', сек)`
- `.setOptions({ hoverRadius: 150, parallax: 0, sway: 0, edge: 0.2, scatter: 1, fit: 'cover' })`
- `.getDot(i)` → `{ x, y, size, contour, r, g, b, a }`; `.count`; `.destroy()`
- `.setOptions({ wave: true, waveStrength: 0.5, waveSpeed: 0.6, waveInterval: 5 })`

Поява стартує, коли сцена потрапляє на екран; поза екраном рендер зупиняється.
Якщо в системі ввімкнено «зменшення руху», рух вимкнено. Працює з диска й на будь-якому хостингу.
