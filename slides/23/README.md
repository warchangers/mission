# Слайд 23 — Defense budgets are rising — and will keep rising

Окремий HTML-слайд MISSION (16:9, сцена 1920×1080). Навігація за стандартом MISSION: Back, Next, Full Screen, лічильник `1 / 1`, клавіші `→`, `PageDown`, `F`. Next подає подію `deck:next`; для вбудови у спільну деку є `deck:enter` / `deck:leave` і `window.MissionSlide.activate()/deactivate()`.

## Як відкрити
`cd "Слайд 23" && python3 -m http.server 8080` → http://localhost:8080
Також працює подвійним кліком по `index.html` (без модулів і fetch). Файл `Слайд 23 (standalone).html` має всі ресурси всередині.

## Таймінги
Усі в об'єкті `T` на початку `assets/js/slide.js`: перестановка блоків 840 мс, стовпчик 1000 мс (затримки між стовпчиками 300 і 200 мс), таймлайн 2025–2035 2000 мс (без змін), один блок в автоплеї 10000 мс від початку до зміни (вступ одразу завершується розкладкою з USA в main). Нижня синя лінія-таймлайн заповнюється до 1260 px за ці 10 с і є лише в автоплеї.

Ручний режим: клік по блоку бічної панелі розгортає його, клік поза графіком повертає огляд усіх чотирьох блоків.

## Шрифти — потрібні файли
У проєкті немає файлів Cy Grotesk Std. Покладіть у `assets/fonts/` (woff2):
`CyGroteskStd-WideHeavy.woff2`, `CyGroteskStd-WideBold.woff2`, `CyGroteskStd-KeyDemi.woff2`, `CyGroteskStd-KeyRegular.woff2`.
`@font-face` уже підключені в `assets/css/fonts.css`. Поки файлів немає, діє запасний Inter/Arial, а в Network є 404 саме на ці чотири файли.
