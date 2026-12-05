/* MISSION · Слайд 25 · THE BUSINESS · Revenue forecast
   Класичний скрипт (без модулів і fetch) — відкривається і з localhost, і з file://.
   Автоплей: один прохід 0 → 11, зупинка на кадрі 11. Усі таймінги — в блоці TIMELINE. */
(function () {
  'use strict';

  var EASE = 'cubic-bezier(.2,.7,.2,1)';      // easing усієї бібліотеки ефектів (9.6.2)
  var EASE_IO = 'cubic-bezier(.65,0,.2,1)';   // перебудова композиції (кадр 7)
  var TOTAL = 15550;   // was 19000: the 0→9-zero stage (3450 ms) removed, client 05.12
                            // повна тривалість, мс
  var anims = [];
  var playing = false;

  function $(s) { return document.querySelector(s); }
  function A(el, frames, opt) { var a = el.animate(frames, opt); a.pause(); anims.push(a); return a; }
  function assign(o) { for (var i = 1; i < arguments.length; i++) { for (var k in arguments[i]) o[k] = arguments[i][k]; } return o; }

  /* трек з абсолютними часами: stops = [{t, p:{css}, e:easing сегмента, що починається тут}] */
  function track(el, stops) {
    var fr = [], first = stops[0], last = stops[stops.length - 1];
    if (first.t > 0) fr.push(assign({ offset: 0 }, first.p, { easing: 'linear' }));
    stops.forEach(function (s) { fr.push(assign({ offset: s.t / TOTAL }, s.p, { easing: s.e || 'linear' })); });
    if (last.t < TOTAL) fr.push(assign({ offset: 1 }, last.p, { easing: 'linear' }));
    return A(el, fr, { duration: TOTAL, fill: 'both' });
  }
  function tween(el, t0, t1, from, to, ease) { return track(el, [{ t: t0, p: from, e: ease || EASE }, { t: t1, p: to }]); }
  function fade(el, t0, d) { return tween(el, t0, t0 + (d || 500), { opacity: 0 }, { opacity: 1 }); }
  function fadeUp(el, t0, d) {
    return tween(el, t0, t0 + (d || 600), { opacity: 0, transform: 'translateY(24px)' }, { opacity: 1, transform: 'translateY(0px)' });
  }
  function drawX(el, t0, d) { return tween(el, t0, t0 + (d || 700), { transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }); }
  function drawY(el, t0, d) { return tween(el, t0, t0 + (d || 700), { transform: 'scaleY(0)' }, { transform: 'scaleY(1)' }); }
  function grow(el, t0, d) { return tween(el, t0, t0 + (d || 700), { transform: 'scaleY(0)' }, { transform: 'scaleY(1)' }); }

  /* ---------------- сітка 47 × 18 (кадр 0) ---------------- */
  var COLS = 47, ROWS = 18, CELL = 26.219512939453125, PITCH = 36.707317;
  function buildGrid() {
    var grid = $('#grid'), cells = [], r, c, cell;
    for (r = 0; r < ROWS; r++) {
      for (c = 0; c < COLS; c++) {
        cell = document.createElement('div');
        cell.className = 'cell';
        cell.style.left = (c * PITCH).toFixed(3) + 'px';
        cell.style.top = (r * PITCH).toFixed(3) + 'px';
        grid.appendChild(cell);
        cells.push({ el: cell, r: r, c: c });
      }
    }
    return cells;
  }

  /* детермінований «випадковий» шум, щоб хвилі були однаковими при кожному запуску */
  var seed = 7;
  function rnd() { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }

  /* ---------------- побудова таймлайну ---------------- */
  function build() {
    var cells = buildGrid();

    /* TIMELINE, мс (кадри розкадровки в дужках) */
    var T = {
      fallEnd: 2450,                       // (0) квадратики сіли
      header: 2450,                        // (1) хедер
      violet: 2780, blink: 300,            // (1) фіолетова клітинка тричі блимає (синя–сіра ×3), на 4-й раз іде в лінію
      line: 3800, lineEnd: 4300,           // (2) клітинка → коротка лінія
      dollar: 4400, dollarEnd: 5050,       // (3) знак $
      digit1: 5100, digit1D: 480,          // (4) «$1B» розкривається цілком (нулі, що прилітали справа, прибрані 05.12)
      zero1: 5550, zero1D: 430,            // (4) перший «0» виїжджає справа
      zeroDur: [340, 290, 245, 205, 170, 140, 115, 95], // (4) нулі 2…9 виїжджають з-за попереднього, дедалі швидше
      squeeze: 7650, squeezeD: 900,        // (5) нулі згортаються в B справа наліво
      rebuild: 5750, rebuildEnd: 6950,    // (6–7) пауза на $1B, перебудова композиції
      pause: 500,                          // пауза, коли верхній блок зафіксувався (після лінії-виноски)
      baseline: 7750, baselineD: 550,     // (8) базова лінія
      bar1: 8100, barD: 650,              // (8) перший стовпчик росте з лінії
      textD: 600, nextGap: 350,            // (9–10) цифра+підпис+бокова лінія; наступний стовпчик стартує через 350 мс
      ebLabelGap: 700, countD: 1300        // (11) підпис EBITDA, потім ~20% нараховується 0 → 20
    };

    /* (0) падіння квадратиків хвилями знизу вгору */
    cells.forEach(function (o) {
      o.rb = ROWS - 1 - o.r;
    });
    var cluster = {};
    cells.forEach(function (o) {
      var key = o.rb + ':' + Math.floor(o.c / 6);
      if (cluster[key] === undefined) cluster[key] = rnd() * 200;
      var delay = o.rb * 100 + cluster[key] + rnd() * 30;
      var fallH = 214.878 + o.r * PITCH + 70;
      var dur = 380 + Math.min(180, fallH * 0.17);
      A(o.el, [{ transform: 'translateY(-' + fallH.toFixed(1) + 'px)' }, { transform: 'translateY(0px)' }],
        { delay: delay, duration: dur, fill: 'both', easing: 'cubic-bezier(.45,.05,.95,.5)' });
    });

    /* (7) сітка стискається у верхній правий блок: 1720 × 650 → 656 × 248, клітинка 26,2 → 10 */
    var S = 14 / PITCH;
    track($('#grid'), [
      { t: 0, p: { opacity: 0.5, transform: 'translate(0px,0px) scale(1)' } },
      { t: T.rebuild, p: { opacity: 0.5, transform: 'translate(0px,0px) scale(1)' }, e: EASE_IO },
      { t: T.rebuildEnd, p: { opacity: 1, transform: 'translate(1064px,44.122px) scale(' + S + ')' } }
    ]);
    /* клітинка, що стає синьою в нижньому лівому куті малої сітки (col 0, row 17) */
    var blueCell = cells[(ROWS - 1) * COLS].el;
    tween(blueCell, T.rebuild + 900, T.rebuild + 1300, { backgroundColor: '#404040' }, { backgroundColor: '#4849FF' }, 'ease-out');

    /* (1) хедер */
    fade($('#header'), T.header, 500);

    /* (1–2) фіолетова клітинка: синя–сіра ×3, на 4-й раз — риска, далі знак $ */
    var VT = 'translate(246.83px,692.073px) scale(1,1)', VL = 'translate(246.83px,692.073px) scale(3.8,1)';
    var vst = [{ t: 0, p: { opacity: 0, transform: VT } }], bt = T.violet, k;
    for (k = 0; k < 3; k++) {                               // синя 150 мс → сіра 150 мс
      vst.push({ t: bt, p: { opacity: 0, transform: VT }, e: 'steps(1,end)' });
      vst.push({ t: bt + 1, p: { opacity: 1, transform: VT }, e: 'steps(1,end)' });
      vst.push({ t: bt + T.blink / 2, p: { opacity: 0, transform: VT }, e: 'steps(1,end)' });
      bt += T.blink;
    }
    vst.push({ t: bt, p: { opacity: 0, transform: VT }, e: 'steps(1,end)' });
    vst.push({ t: bt + 1, p: { opacity: 1, transform: VT } });            // 4-й раз: лишається синьою
    vst.push({ t: T.line, p: { opacity: 1, transform: VT }, e: EASE });
    vst.push({ t: T.lineEnd, p: { opacity: 1, transform: VL } });
    vst.push({ t: T.dollarEnd - 250, p: { opacity: 1, transform: VL }, e: 'ease-out' });
    vst.push({ t: T.dollarEnd, p: { opacity: 0, transform: VL } });
    track($('#violet'), vst);

    /* (3–6) лічильник */
    var big = $('#big'), gD = $('#gD'), g1 = $('#g1'), gB = $('#gB'), tail = $('#tail');
    var chars = ' 000 000 000'.split('');
    var spans = chars.map(function (ch, i) {
      var s = document.createElement('span'); s.className = 'c'; s.textContent = ch;
      s.style.position = 'relative'; s.style.zIndex = String(50 - i);   // кожен наступний нуль лежить позаду попереднього
      tail.appendChild(s); return s;
    });
    tail.style.left = gB.offsetLeft + 'px';
    var BW = big.offsetWidth, BH = big.offsetHeight, dW = gD.offsetWidth;
    var K = 350 / 314.4166564941406;                       // 1,1131: розмір 350 → 314,4
    var X3 = 148.816, Y3 = 406, X5 = 139.851, Y5 = 391.89;  // позиції з кадрів 3–4 і 5–6
    var tr3 = 'translate(' + (X3 - 100) + 'px,' + (Y3 - 257) + 'px) scale(' + K + ')';
    var tr5 = tr3;                                           // «$» не рухається, коли з’являються цифри; «1» і нулі підлаштовуються під нього
    var trF = 'translate(0px,0px) scale(1)';
    var d1End = T.digit1 + T.digit1D;
    track(big, [
      { t: 0, p: { opacity: 0, transform: tr3 } },
      { t: T.dollar - 1, p: { opacity: 0, transform: tr3 } },
      { t: T.dollar, p: { opacity: 1, transform: tr3 } },
      { t: T.digit1, p: { opacity: 1, transform: tr3 }, e: EASE },
      { t: d1End, p: { opacity: 1, transform: tr5 } },
      { t: T.rebuild, p: { opacity: 1, transform: tr5 }, e: EASE_IO },
      { t: T.rebuildEnd, p: { opacity: 1, transform: trF } }
    ]);
    /* clip: клітинка-лінія → $ (розкриття з тієї самої точки); далі clip знімається, а рядок обрізає межа кадру */
    var lx1 = (246.83 - X3) / K, lx2 = (346.46 - X3) / K, ly1 = (692.073 - Y3) / K, ly2 = (718.293 - Y3) / K;
    function ins(t, r, b, l) { return 'inset(' + t + 'px ' + r + 'px ' + b + 'px ' + l + 'px)'; }
    var clipLine = ins(ly1.toFixed(1), (BW - lx2).toFixed(1), (BH - ly2).toFixed(1), lx1.toFixed(1));
    var clipDollar = ins(-90, (BW - dW - 12).toFixed(1), -90, -30);
    var clipAll = ins(-90, -30, -90, -30);
    track(big, [
      { t: 0, p: { clipPath: clipLine } },
      { t: T.dollar, p: { clipPath: clipLine }, e: EASE },
      { t: T.dollarEnd, p: { clipPath: clipAll } }      // one mask for the whole «$1B»: opens from the line as one word (05.12)
    ]);

    /* (4) «1» виїжджає справа */
    var slotX = X3 + g1.offsetLeft * K;                    // де «1» стоїть у координатах сцени
    var from1 = (1960 - slotX) / K;
    // «1» і «B» стоять на місцях від початку: їх відкриває та сама маска, що й «$» → «$1B» розкривається як один напис
    g1.style.opacity = '1'; gB.style.opacity = '1';
    spans.forEach(function (sp) { sp.style.opacity = '0'; });   // нулі не показуються

    /* (7) тексти верхнього блока */
    fadeUp($('#kicker'), T.rebuild + 200);
    fadeUp($('#tForecast'), T.rebuild + 400);
    fadeUp($('#tJust'), T.rebuild + 550);
    fadeUp($('#tCell'), T.rebuild + 700);
    drawX($('#connector'), T.rebuild + 1000, 500);

    /* (7→8) пауза, поки верхній блок зафіксувався → базова лінія → стовпчик росте з неї;
       цифра з підписом + бокова лінія з’являються разом, і лише потім росте наступний стовпчик */
    drawX($('#baseline'), T.baseline, T.baselineD);
    var blocks = [
      { bar: '#bar1', line: '#vd2', val: '#val1', lab: '#lab1' },
      { bar: '#bar2', line: '#vd3', val: '#val2', lab: '#lab2', desc: '#desc2' },
      { bar: '#bar3', line: '#vd4', val: '#val3', lab: '#lab3' },
      { bar: '#bar4', line: '#vd5', val: '#val4', lab: '#lab4' },
      { bar: '#bar5', line: '#vd6', val: '#val5', lab: '#lab5', desc: '#desc5' }
    ];
    var tb = T.bar1, tText = 0;
    blocks.forEach(function (b, i) {
      grow($(b.bar), tb, T.barD);
      tText = tb + T.barD;                                  // стовпчик досяг висоти → цифра, підпис і бокова лінія разом
      fadeUp($(b.val), tText, T.textD);
      fadeUp($(b.lab), tText + 100, T.textD);
      if (b.desc) fadeUp($(b.desc), tText + 200, T.textD);
      drawY($(b.line), tText, 500);
      if (i === 0) drawX($('#ruleTop'), tText, 700);
      tb = tText + T.nextGap;                                // наступний стовпчик — вже після появи тексту
    });

    /* (11) останній блок: підпис, потім ~20% нараховується від 0 до 20 */
    var tEb = tText + T.ebLabelGap;
    fadeUp($('#ebLabel'), tEb, 600);
    fadeUp($('#ebValue'), tEb + 350, 600);
    T.countStart = tEb + 350;
    countEl = $('#ebValue');
    countEl.textContent = '~0%';
    ref = document.documentElement.animate([{ opacity: 1 }, { opacity: 1 }], { duration: TOTAL, fill: 'both' });
    ref.pause(); anims.push(ref);
    TC = T;
  }

  /* ~20%: нарахування від 0 до 20 за годинником таймлайна (працює і при seek) */
  var countEl, ref, TC;
  function syncCount() {
    if (!countEl || !TC) return;
    var p = (ref.currentTime - TC.countStart) / TC.countD;
    p = Math.max(0, Math.min(1, p));
    var v = Math.round(20 * (1 - Math.pow(1 - p, 3)));
    var txt = '~' + v + '%';
    if (countEl.textContent !== txt) countEl.textContent = txt;
  }
  function tick() { syncCount(); if (playing && ref.currentTime < TOTAL + 200) requestAnimationFrame(tick); }

  /* ---------------- керування ---------------- */
  function seek(ms) { playing = false; anims.forEach(function (a) { a.pause(); a.currentTime = ms; }); syncCount(); }
  function play() { playing = true; anims.forEach(function (a) { a.currentTime = 0; a.play(); }); syncCount(); requestAnimationFrame(tick); }
  function activate() {
    if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) { seek(TOTAL); return; }
    play();
  }
  function deactivate() { seek(0); }
  window.MissionSlide25 = { activate: activate, deactivate: deactivate, seek: seek, total: TOTAL };

  function fit() {
    var st = $('#stage'), w = window.innerWidth, h = window.innerHeight;
    var s = Math.min(w / 1920, h / 1080);
    st.style.transform = 'translate(' + ((w - 1920 * s) / 2) + 'px,' + ((h - 1080 * s) / 2) + 'px) scale(' + s + ')';
  }
  window.addEventListener('resize', fit);
  fit();

  /* ---------------- плеєр ---------------- */
  var player = $('#player'), idle;
  function wake() { player.classList.add('active'); clearTimeout(idle); idle = setTimeout(function () { player.classList.remove('active'); }, 2000); }
  document.addEventListener('mousemove', wake);
  function fullscreen() {
    if (document.fullscreenElement) { document.exitFullscreen(); }
    else if (document.documentElement.requestFullscreen) { document.documentElement.requestFullscreen(); }
  }
  $('#btnFull').addEventListener('click', fullscreen);
  $('#btnNext').addEventListener('click', function () { document.dispatchEvent(new CustomEvent('deck:next')); });
  document.addEventListener('keydown', function (e) {
    var t = e.target && e.target.tagName;
    if (t === 'INPUT' || t === 'TEXTAREA') return;
    if (e.key === 'f' || e.key === 'F') { fullscreen(); }
  });

  /* ---------------- старт ---------------- */
  function loadFonts() {
    if (!document.fonts || !document.fonts.load) return Promise.resolve();
    return Promise.all([
      document.fonts.load('400 18px "Cy Grotesk Key"'), document.fonts.load('600 22px "Cy Grotesk Key"'),
      document.fonts.load('800 30px "Cy Grotesk Wide"'), document.fonts.load('700 16px "Cy Grotesk Wide"')
    ]).then(function () { return document.fonts.ready; }).catch(function () {});
  }
  loadFonts().then(function () {
    build();
    $('#stage').classList.add('ready');
    var m = /[?&]seek=(\d+)/.exec(location.search);
    if (m) { seek(parseInt(m[1], 10)); return; }
    requestAnimationFrame(activate);
  });
})();
