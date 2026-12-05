/* Слайд 23 — Defense budgets are rising — and will keep rising.
   Усі таймінги зібрані в T. Станова машина: off → intro → idle → auto → final | manual. */
(function () {
  'use strict';

  var REDUCED = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var T = {
    reorder: 840,      // перестановка блоків (мс): було 420, x2
    bar: 1000,         // побудова одного стовпчика: було 500, x2
    barStagger: 300,   // затримка між стовпчиками EU: було 150, x2
    forecastGap: 200,  // пауза між фактичним і прогнозним стовпчиком: було 100, x2
    timeline: 2000,    // промальовування таймлайна 2025–2035: без змін
    goalDelay: 200,
    goalDur: 450,
    block: 10000,      // один блок в автоплеї від початку до зміни (було 6000, потім 8000)
    introPause: 1500   // пауза на огляд після вступу
  };

  var KEYS = ['usa', 'eu', 'nato', 'cd'];
  /* Геометрія бічної панелі з Figma (кадри 1–4): [top, height] у координатах Markets (без +1.3) */
  var SIDE = {
    0: [[-0.3, 227], [226.7, 251], [477.7, 225]],
    1: [[-0.3, 244], [243.7, 243], [486.7, 216]],
    2: [[0, 239.3], [239.3, 215.3], [454.6, 247.8]],
    3: [[0, 239.3], [239.3, 215.3], [454.6, 247.8]]
  };

  var CHARTS = {
    usa: { seq: true, cols: [
      { h: 263.889 },
      { h: 380, c: { p: '+', v: 44, d: 0, s: '%' }, tag: true }] },
    eu: { seq: true, gap: 0, cols: [
      { h: 287.0925, c: { p: '€', v: 343, d: 0, s: 'B' } },
      { h: 380, c: { p: '€', v: 454, d: 0, s: 'B' } }] },
    cd: { seq: true, cols: [
      { h: 123.547, c: { p: '$', v: 6.6, d: 1, s: 'B' } },
      { h: 380, c: { p: '$', v: 20.3, d: 1, s: 'B' }, tag: true }] }
  };

  var slide = document.getElementById('defense-budgets');
  var stage = document.getElementById('stage');
  var markets = document.getElementById('markets');
  var hdr = document.getElementById('hdr');
  var title = document.getElementById('title');
  var blocks = Array.prototype.slice.call(markets.querySelectorAll('.blk'));
  var prog = document.getElementById('prog');
  var progAnim = null, progCleanup = 0;
  var lines = {
    v: Array.prototype.slice.call(markets.querySelectorAll('.gl.v')),
    top: document.getElementById('gl-top'),
    hs1: markets.querySelector('.hs1'),
    hs2: markets.querySelector('.hs2'),
    hb: markets.querySelector('.hb')
  };

  var mode = 'off';          // off | intro | idle | auto | manual | final
  var active = -1;           // індекс блока в main або -1 (огляд)
  var autoIdx = 0;
  var introTimers = [];
  var autoTimer = 0;         // наступний крок автоплею / старт автоплею
  var reorderTimer = 0;      // запуск графіка після перестановки
  var rafId = 0;             // анімація графіка
  var chartDone = false;

  /* ---------- допоміжне ---------- */
  function later(fn, ms) { var id = setTimeout(fn, ms); introTimers.push(id); return id; }
  function clamp(x) { return x < 0 ? 0 : x > 1 ? 1 : x; }
  function easeOut(p) { return 1 - Math.pow(1 - p, 3); }
  function easeInOut(p) { return 0.5 - 0.5 * Math.cos(Math.PI * p); }
  function fmt(c, p) {
    var n = c.v * p;
    return c.p + (c.d ? n.toFixed(c.d) : String(Math.round(n))) + c.s;
  }

  function cancelIntro() { introTimers.forEach(clearTimeout); introTimers = []; }
  function cancelAuto() { clearTimeout(autoTimer); autoTimer = 0; }
  function cancelReorder() { clearTimeout(reorderTimer); reorderTimer = 0; }
  function cancelChart() { if (rafId) cancelAnimationFrame(rafId); rafId = 0; }
  function stopProgress(now) {
    clearTimeout(progCleanup);
    prog.classList.remove('on');
    if (!progAnim) return;
    var a = progAnim;
    if (now) { a.cancel(); progAnim = null; return; }
    a.pause();
    progCleanup = setTimeout(function () { a.cancel(); if (progAnim === a) progAnim = null; }, 500);
  }
  function startProgress() {
    clearTimeout(progCleanup);
    if (progAnim) { progAnim.cancel(); progAnim = null; }
    if (REDUCED || !prog.animate) return;
    progAnim = prog.animate([{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }],
      { duration: T.block, easing: 'linear', fill: 'both' });
    prog.classList.add('on');
  }
  function cancelAll() { cancelIntro(); cancelAuto(); cancelReorder(); cancelChart(); stopProgress(true); }

  /* ---------- розкладка ---------- */
  function applyLayout() {
    var side = [];
    if (active >= 0) side = [0, 1, 2, 3].filter(function (i) { return i !== active; });
    blocks.forEach(function (b, i) {
      var l, t, w, h, cls;
      if (active < 0) { l = i * 430; t = 1.3; w = 430; h = 703.7; cls = 'is-ov'; }
      else if (i === active) { l = 0; t = 1.3; w = 1260; h = 702.4; cls = 'is-main'; }
      else {
        var g = SIDE[active][side.indexOf(i)];
        l = 1260; t = g[0] + 1.3; w = 460; h = g[1]; cls = 'is-side';
      }
      b.classList.remove('is-ov', 'is-main', 'is-side');
      b.classList.add(cls);
      b.style.left = l + 'px'; b.style.top = t + 'px';
      b.style.width = w + 'px'; b.style.height = h + 'px';
      b.setAttribute('aria-pressed', i === active ? 'true' : 'false');
    });
    markets.classList.toggle('x', active >= 0);
    if (active >= 0) {
      lines.hs1.style.top = (SIDE[active][1][0] + 1.3) + 'px';
      lines.hs2.style.top = (SIDE[active][2][0] + 1.3) + 'px';
    }
  }

  /* ---------- графіки розгорнутого блока ---------- */
  function fullOf(i) { return blocks[i].querySelector('.full'); }

  function resetChart(i) {
    var key = KEYS[i], f = fullOf(i);
    if (key === 'nato') {
      f.querySelector('.tl-solid').style.height = '0px';
      Array.prototype.forEach.call(f.querySelectorAll('.tl-dash'), function (d) { d.classList.remove('show'); });
      Array.prototype.forEach.call(f.querySelectorAll('.tl-row'), function (r) { r.classList.remove('show', 'goal'); });
      return;
    }
    CHARTS[key].cols.forEach(function (c, n) {
      var col = f.querySelector('.col[data-c="' + n + '"]');
      col.style.setProperty('--h', '0px');
      var bar = col.querySelector('.bar');
      if (bar.classList.contains('dash')) bar.style.opacity = '0';
      var tag = col.querySelector('.tag'); if (tag) tag.style.opacity = '0';
      var val = col.querySelector('.val'); if (val && c.c) val.textContent = fmt(c.c, 0);
      if (val && c.c) val.style.opacity = '0';
    });
  }

  function setBars(i, t) {
    var key = KEYS[i], cfg = CHARTS[key], f = fullOf(i);
    var starts, dur = T.bar, end;
    starts = [0, T.bar + (cfg.gap === undefined ? T.forecastGap : cfg.gap)];
    end = starts[1] + dur;
    cfg.cols.forEach(function (c, n) {
      var p = clamp((t - starts[n]) / dur), e = easeInOut(p);
      var col = f.querySelector('.col[data-c="' + n + '"]');
      col.style.setProperty('--h', (c.h * e).toFixed(2) + 'px');
      var bar = col.querySelector('.bar');
      if (bar.classList.contains('dash')) bar.style.opacity = p > 0 ? '1' : '0';
      var tag = col.querySelector('.tag'); if (tag) tag.style.opacity = p > 0 ? '1' : '0';
      var val = col.querySelector('.val');
      if (val && c.c) { val.textContent = fmt(c.c, e); val.style.opacity = p > 0 ? '1' : '0'; }
    });
    return end;
  }

  var FRONT0 = 24, FRONT1 = 464.4;
  function setTimeline(i, t) {
    var f = fullOf(i), p = clamp(t / T.timeline), front = FRONT0 + easeInOut(p) * (FRONT1 - FRONT0);
    var solid = f.querySelector('.tl-solid');
    solid.style.height = Math.max(0, Math.min(front, 217.7) - FRONT0).toFixed(1) + 'px';
    Array.prototype.forEach.call(f.querySelectorAll('.tl-dash'), function (d) {
      if (front >= parseFloat(d.style.top) + 4) d.classList.add('show');
    });
    var rows = f.querySelectorAll('.tl-row');
    if (t >= 0) rows[0].classList.add('show');
    if (front >= 217.7) rows[1].classList.add('show');
    if (front >= 452) rows[2].classList.add('show');
    var goalAt = T.timeline + T.goalDelay;
    if (t >= goalAt) rows[2].classList.add('goal');
    return goalAt + T.goalDur;
  }

  function showFinal(i) {
    var key = KEYS[i], f = fullOf(i);
    if (key === 'nato') { setTimeline(i, 1e6); return; }
    setBars(i, 1e6);
  }

  /* Повертає тривалість; onDone викликається, коли графік завершено. */
  function playChart(i, onDone) {
    var key = KEYS[i];
    var total = key === 'nato' ? T.timeline + T.goalDelay + T.goalDur
      : (T.bar + (CHARTS[key].gap === undefined ? T.forecastGap : CHARTS[key].gap) + T.bar);
    chartDone = false;
    if (REDUCED) { showFinal(i); chartDone = true; onDone(); return; }
    var t0 = performance.now();
    (function step(now) {
      var t = now - t0;
      if (key === 'nato') setTimeline(i, t); else setBars(i, t);
      if (t >= total) {
        showFinal(i); rafId = 0; chartDone = true; onDone(); return;
      }
      rafId = requestAnimationFrame(step);
    })(t0);
  }

  function hideChart(i) {
    blocks[i].classList.remove('chart-on');
    resetChart(i);
  }

  function startChart(i) {
    reorderTimer = 0;
    if (active !== i) return;
    resetChart(i);
    blocks[i].classList.add('chart-on');
    playChart(i, function () {});
  }

  /* ---------- перемикання ---------- */
  function activate(i) {
    cancelReorder(); cancelChart(); chartDone = false;
    if (active >= 0 && active !== i) hideChart(active);
    active = i;
    applyLayout();
    reorderTimer = setTimeout(function () { startChart(i); }, REDUCED ? 0 : T.reorder);
    if (mode === 'auto') { startProgress(); autoTimer = setTimeout(nextAuto, T.block); }
  }

  function toOverview() {
    cancelReorder(); cancelChart();
    if (active >= 0) hideChart(active);
    active = -1;
    applyLayout();
  }

  function nextAuto() {
    autoTimer = 0;
    if (mode !== 'auto') return;
    if (autoIdx < KEYS.length - 1) { autoIdx++; activate(autoIdx); }
    else { mode = 'final'; stopProgress(false); toOverview(); }
  }

  function startAuto() {
    autoTimer = 0;
    if (mode !== 'idle') return;
    mode = 'auto'; autoIdx = 0; activate(0);
  }

  /* Повертає true, якщо клік щось вибрав (тоді це не "клік поза графіком"). */
  function onSelect(i) {
    if (mode === 'off' || mode === 'intro') return true;
    if (mode === 'auto') {
      cancelAuto();                       // скасовуємо запланований автоматичний перехід
      stopProgress(false);                // таймлайн лише в автоплеї
      mode = 'manual';
      if (i !== active) activate(i);      // активний блок: лишаємо відкритим, графік дограє
      return true;
    }
    if (mode === 'idle' || mode === 'final') {
      cancelAuto(); mode = 'manual'; activate(i); return true;
    }
    if (i === active) return false;      // ручний режим: повторний клік не перезапускає графік
    activate(i); return true;
  }

  blocks.forEach(function (b, i) {
    b.addEventListener('click', function (e) { e.__sel = onSelect(i); });
    b.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onSelect(i); }
    });
  });

  /* Ручний режим: клік поза графіком повертає огляд усіх чотирьох блоків */
  document.addEventListener('click', function (e) {
    if (e.__sel || mode !== 'manual' || active < 0) return;
    if (e.target.closest('.player')) return;
    var hit = e.target.closest('.blk');
    if (hit && !hit.classList.contains('is-main')) return;   // бічний блок обробляє свій клік
    var ig = blocks[active].querySelector('.full .ig');
    if (ig) {
      var r = ig.getBoundingClientRect();
      if (e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom) return;
    }
    mode = 'final'; toOverview();
  });

  /* ---------- вступ ---------- */
  function resetToStart() {
    slide.classList.add('noanim');
    active = 0; autoIdx = 0;   // старт одразу з регіону США (кадр 1 розкадровки)
    blocks.forEach(function (b, i) { b.classList.remove('chart-on'); b.classList.add('pre'); resetChart(i); });
    hdr.classList.add('pre'); title.classList.add('pre');
    lines.v.forEach(function (l) { l.classList.remove('in'); });
    lines.top.classList.remove('in');
    [lines.hs1, lines.hs2, lines.hb].forEach(function (l) { l.classList.add('hold'); });
    applyLayout();
    void stage.offsetWidth;
    slide.classList.remove('noanim');
  }

  function intro() {
    cancelAll();
    resetToStart();
    if (REDUCED) {
      hdr.classList.remove('pre'); title.classList.remove('pre');
      lines.v.forEach(function (l) { l.classList.add('in'); }); lines.top.classList.add('in');
      blocks.forEach(function (b) { b.classList.remove('pre'); });
      [lines.hs1, lines.hs2, lines.hb].forEach(function (l) { l.classList.remove('hold'); });
      mode = 'final'; toOverview(); return;
    }
    mode = 'intro';
    later(function () { hdr.classList.remove('pre'); }, 0);
    later(function () { title.classList.remove('pre'); }, 400);
    later(function () {                                                    // усі лінії одночасно: вертикалі й горизонталі з середини, нижня — прозорістю
      lines.v.forEach(function (l) { l.classList.add('in'); });
      lines.top.classList.add('in');
      [lines.hs1, lines.hs2, lines.hb].forEach(function (l) { l.classList.remove('hold'); });
    }, 1100);
    var colStart = 2300;   // інформація — після появи ліній
    blocks.forEach(function (b, n) {                                       // USA, далі панель зверху вниз
      later(function () { b.classList.remove('pre'); }, colStart + n * 250);
    });
    later(function () {                                                    // автоплей з USA
      mode = 'auto'; autoIdx = 0; activate(0);
    }, colStart + 300);
  }

  function deactivate() {
    cancelAll();
    mode = 'off';
    slide.setAttribute('aria-hidden', 'true');
  }
  function activateSlide() {
    slide.setAttribute('aria-hidden', 'false');
    intro();
  }

  /* ---------- масштаб сцени ---------- */
  function fit() {
    var s = Math.min(window.innerWidth / 1920, window.innerHeight / 1080);
    stage.style.transform = 'translate(' + ((window.innerWidth - 1920 * s) / 2) + 'px,' + ((window.innerHeight - 1080 * s) / 2) + 'px) scale(' + s + ')';
  }
  window.addEventListener('resize', fit); fit();

  /* ---------- плеєр: Back / Next / Full Screen ---------- */
  var player = document.getElementById('player');
  var idleTimer = 0;
  function wake() {
    player.classList.remove('idle');
    clearTimeout(idleTimer);
    idleTimer = setTimeout(function () { player.classList.add('idle'); }, 2000);
  }
  ['mousemove', 'touchstart', 'keydown'].forEach(function (ev) { window.addEventListener(ev, wake, { passive: true }); });
  wake();

  function goNext() {
    var ev = new CustomEvent('deck:next', { bubbles: true });
    document.dispatchEvent(ev);
  }
  function goBack() { document.dispatchEvent(new CustomEvent('deck:back', { bubbles: true })); }
  function toggleFs() {
    if (document.fullscreenElement) document.exitFullscreen();
    else if (document.documentElement.requestFullscreen) document.documentElement.requestFullscreen();
  }
  document.getElementById('btn-next').addEventListener('click', goNext);
  document.getElementById('btn-fs').addEventListener('click', toggleFs);
  document.addEventListener('keydown', function (e) {
    var tag = (e.target && e.target.tagName) || '';
    if (tag === 'INPUT' || tag === 'TEXTAREA') return;
    if (e.key === 'ArrowRight' || e.key === 'PageDown') goNext();
    else if (e.key === 'f' || e.key === 'F') toggleFs();
  });
  document.addEventListener('deck:leave', deactivate);
  document.addEventListener('deck:enter', activateSlide);
  window.addEventListener('pagehide', deactivate);

  window.MissionSlide = {
    activate: activateSlide, deactivate: deactivate,
    state: function () { return { mode: mode, active: active, autoIdx: autoIdx, chartDone: chartDone }; },
    timings: T
  };

  var started = false;
  function boot() { if (started) return; started = true; activateSlide(); }
  if (document.fonts && document.fonts.ready) {
    Promise.race([document.fonts.ready, new Promise(function (r) { setTimeout(r, 1200); })]).then(boot);
  } else boot();
})();
