/* MISSION · Revenue streams
 * Стани: intro → A0 → auto (01→04, один раз) → final (відеоцикл) ↔ hover (рядок 01–04)
 * Правила скасування: кожна зміна стану збільшує epoch, очищає таймери, знімає обробник
 * завершення ролика й ставить усі ролики на паузу. Запізніла подія нічого не перемикає.
 */
(function () {
  "use strict";

  var SLIDE_ID = "revenue-streams";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  var stage = $("#stage"), slide = $("#" + SLIDE_ID), introTitle = $("#introTitle");
  var rows = $$(".row"), videos = $$("#media video");
  var sign = $("#sign"), bL = $("#bL"), bR = $("#bR"), pH = $("#pH"), pV = $("#pV");
  var reduced = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduced) document.documentElement.classList.add("rm");

  /* ---------- масштаб сцени 16:9 ---------- */
  function fit() {
    var s = Math.min(innerWidth / 1920, innerHeight / 1080);
    stage.style.setProperty("--scale", s);
  }
  addEventListener("resize", fit); fit();

  /* ---------- easing: cubic-bezier(.2,.7,.2,1) ---------- */
  function bez(x1, y1, x2, y2) {
    function cx(t) { return 3 * x1 * t * (1 - t) * (1 - t) + 3 * x2 * t * t * (1 - t) + t * t * t; }
    function cy(t) { return 3 * y1 * t * (1 - t) * (1 - t) + 3 * y2 * t * t * (1 - t) + t * t * t; }
    return function (x) {
      if (x <= 0) return 0; if (x >= 1) return 1;
      var lo = 0, hi = 1, t = x;
      for (var i = 0; i < 24; i++) { t = (lo + hi) / 2; if (cx(t) < x) lo = t; else hi = t; }
      return cy(t);
    };
  }
  var ease = bez(.2, .7, .2, 1);

  /* ---------- знак: дужки + плюс ---------- */
  // p: lx/rx — лівий край лівої/правої дужки, y — верх, w/h — розмір, a — ширина «хребта», b — висота «полиць»
  var S_START  = { lx: 726, rx: 960,  y: 346.5,  w: 234,  h: 386,  a: 100,   b: 81.016, px: 960.5, py: 540,    ps: 0, po: 0, bo: 0 };
  var S_SPREAD = { lx: 286, rx: 1400, y: 346.5,  w: 234,  h: 386,  a: 100,   b: 81.016, px: 960.5, py: 540,    ps: 0, po: 0, bo: 1 };
  var S_CENTER = { lx: 860, rx: 992.5, y: 496.25, w: 67.5, h: 87.5, a: 28.84, b: 23.47,  px: 960.5, py: 540.25, ps: 0, po: 0, bo: 1 };
  var S_PLUS   = { lx: 860, rx: 992.5, y: 496.25, w: 67.5, h: 87.5, a: 28.84, b: 23.47,  px: 960.5, py: 540.25, ps: 1, po: 1, bo: 1 };
  var S_CORNER = { lx: 100, rx: 232.5, y: 911.25, w: 67.5, h: 87.5, a: 28.84, b: 23.47,  px: 200.5, py: 955.25, ps: 1, po: 1, bo: 1 };
  var cur = {};
  function copy(o) { var r = {}; for (var k in o) r[k] = o[k]; return r; }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function mix(a, b, t) { var r = {}; for (var k in a) r[k] = lerp(a[k], b[k], t); return r; }

  function render(p) {
    cur = p;
    var L = "M" + p.lx + " " + p.y + "H" + (p.lx + p.w) + "V" + (p.y + p.b) + "H" + (p.lx + p.a) +
            "V" + (p.y + p.h - p.b) + "H" + (p.lx + p.w) + "V" + (p.y + p.h) + "H" + p.lx + "Z";
    var R = "M" + (p.rx + p.w) + " " + p.y + "H" + p.rx + "V" + (p.y + p.b) + "H" + (p.rx + p.w - p.a) +
            "V" + (p.y + p.h - p.b) + "H" + p.rx + "V" + (p.y + p.h) + "H" + (p.rx + p.w) + "Z";
    bL.setAttribute("d", L); bR.setAttribute("d", R);
    bL.style.opacity = bR.style.opacity = p.bo;
    var s = p.ps, len = 50 * s, th = 5 * s;
    pH.setAttribute("x", p.px - len / 2); pH.setAttribute("y", p.py - th / 2); pH.setAttribute("width", len); pH.setAttribute("height", th);
    pV.setAttribute("x", p.px - th / 2); pV.setAttribute("y", p.py - len / 2); pV.setAttribute("width", th); pV.setAttribute("height", len);
    pH.style.opacity = pV.style.opacity = p.po;
  }

  /* ---------- керування часом ---------- */
  var runId = 0;          // версія входу в слайд (вступ)
  var epoch = 0;          // версія стану після вступу
  var timers = [];
  var endBinding = null;  // { v, h }
  var mode = "idle";      // idle | intro | auto | final | hover
  var hoverIdx = -1;
  var interactive = false;
  var rafIds = [];

  function later(fn, ms, run) {
    var id = setTimeout(function () { if (run === undefined || run === runId) fn(); }, ms);
    timers.push(id); return id;
  }
  function clearTimers() { timers.forEach(clearTimeout); timers = []; rafIds.forEach(cancelAnimationFrame); rafIds = []; }
  function unbindEnd() { if (endBinding) { endBinding.v.removeEventListener("ended", endBinding.h); endBinding = null; } }
  function pauseAll() { videos.forEach(function (v) { try { v.pause(); } catch (e) {} }); }

  /** Перехід у новий стан: скасовує таймери, обробник завершення й усі ролики. */
  function begin() { epoch++; clearTimers(); unbindEnd(); pauseAll(); return epoch; }

  function tween(dur, fn, run) {
    return new Promise(function (res) {
      var t0 = performance.now();
      (function step(now) {
        if (run !== runId) return res(false);
        var t = Math.min(1, (now - t0) / dur);
        fn(t);
        if (t < 1) rafIds.push(requestAnimationFrame(step)); else res(true);
      })(t0);
    });
  }
  function wait(ms, run) {
    return new Promise(function (res) { later(function () { res(run === runId); }, ms, run); });
  }

  /* ---------- відео ---------- */
  var signHidden = false;
  function hideSign() { if (signHidden) return; signHidden = true; sign.style.visibility = "hidden"; }
  function showVideo(i, onEnd, cut) {
    var token = epoch;
    videos.forEach(function (v, k) { v.classList.remove("cut"); v.classList.toggle("on", k === i); if (k !== i) { try { v.pause(); } catch (e) {} } });
    var v = videos[i]; if (cut) v.classList.add("cut");
    try { v.currentTime = 0; } catch (e) {}
    unbindEnd();
    var fired = false;
    var h = function () { if (fired || token !== epoch) return; fired = true; if (onEnd) onEnd(); };
    v.addEventListener("ended", h, { once: true });
    endBinding = { v: v, h: h };
    var p = v.play();
    var started = function () {
      if (!cut) return hideSign();
      // перехресне згасання: дужки [+] 1→0 і поява ролика 0→1 одночасно (.22 с)
      signHidden = true; sign.style.transition = "opacity .22s linear"; sign.style.opacity = 0;
      setTimeout(function () { sign.style.visibility = "hidden"; }, 260);
    };
    if (p && p.then) {
      p.then(started, function (err) {
        if (token !== epoch) return;
        if (err && err.name === "AbortError") return;
        started();
        // автозапуск заблоковано: тримаємо темп сценарію за тривалістю ролика
        later(function () { if (token === epoch) h(); }, ((v.duration || 12) * 1000) + 300);
      });
    } else started();
  }

  function setRows(kind, k) {
    var sEl = document.getElementById("streams"); if (sEl) { sEl.dataset.k = kind; sEl.dataset.m = mode; sEl.dataset.run = "0"; }
    rows.forEach(function (r, i) {
      var s = kind === "final" ? "final" : (i === k ? "open" : "closed");
      r.dataset.s = s;
      r.setAttribute("aria-expanded", s === "closed" ? "false" : "true");
    });
  }

  /* ---------- стани ---------- */
  function loopFrom(i) {
    showVideo(i, function () { loopFrom((i + 1) % 4); });
  }
  function toFinal() {
    begin(); mode = "final"; hoverIdx = -1; anchor = null;
    setRows("final");
    loopFrom(0);
  }
  var AUTO_MS = 6000;   // перший автоплей: кожен пункт 6 с
  document.documentElement.style.setProperty("--auto", AUTO_MS + "ms");

  // Цільова форма дужок першого кадру ролика 01 (виміряно: дужка 221×285, хребет 93, полиця 74 з 1920 px;
  // ролик 986 px завширшки, left −93, top 577) — тож перетворення [+] → відео без шва
  var T_V1 = { lx: 110.9, rx: 574.1, y: 781.4, w: 113.5, h: 146.4, a: 47.8, b: 38.0, px: 399.3, py: 854.6, ps: 1, po: 0, bo: 1 };
  function morphToVideo() {
    var run = runId, from = copy(cur);
    return tween(450, function (t) { var p = mix(from, T_V1, ease(t)); p.po = 1 - Math.min(1, t / 0.5); render(p); }, run);
  }
  function whenReady(v, cb) {
    if (v.readyState >= 2) return cb();
    var done = false, f = function () { if (done) return; done = true; cb(); };
    v.addEventListener("loadeddata", f, { once: true }); later(f, 800);
  }
  function autoStep(k) {
    begin(); mode = "auto"; hoverIdx = k;
    setRows("open", k);
    var token = epoch, sEl = document.getElementById("streams");
    var w = rows[k].querySelector(".num span").offsetWidth || 40;   // разом з padding, на який розширено область заливки
    rows[k].style.setProperty("--nd", Math.round(w / 980 * AUTO_MS) + "ms");   // лінія долає ширину номера
    var next = function () { if (k < 3) autoStep(k + 1); else toFinal(); };
    var go = function () {
      if (token !== epoch) return;
      sEl.dataset.run = "1";            // старт таймлайна синхронно з роликом
      showVideo(k, next, k === 0);
      later(next, AUTO_MS);             // begin() наступного стану скасує і таймер, і ended
    };
    if (k === 0 && !signHidden) {
      // [+] перетворюється на дужки першого кадру ролика 01, далі ролик підхоплює без шва
      videos[0].preload = "auto";
      morphToVideo().then(function (ok) {
        if (token !== epoch || ok === false) return;
        whenReady(videos[0], function () { if (token === epoch) go(); });
      });
    } else go();
  }
  function toHover(k) {
    if (!interactive) return;
    if (mode === "hover" && hoverIdx === k) return;
    begin(); mode = "hover"; hoverIdx = k;
    setRows("open", k);
    showVideo(k, null);   // після завершення лишається останній кадр
  }
  function leaveHover() {
    if (!interactive || mode !== "hover") return;
    toFinal();
  }

  /* ---------- наведення ---------- */
  // Пункт визначається за геометрією ПОТОЧНОГО стану (відкритий рядок 191,3 px, інші 115,3 px),
  // тож заголовок будь-якого пункту (01–04) завжди дає саме свій пункт. Під час переходу
  // Final → hover курсор, що не рухається (або зсунувся менше ніж на 24 px), пункт не міняє.
  var zonesEl = $("#zones"), streamsEl = $("#streams");
  var ZONE_H = 828, anchor = null, lastPt = null;
  function localY(cy) { var r = zonesEl.getBoundingClientRect(); return (cy - r.top) * (ZONE_H / r.height); }
  function rowAt(y, k) {
    var t = 1.3;
    for (var i = 0; i < 4; i++) {
      var last = i === 3, h = i === k ? (last ? 190 : 191.3) : (last ? 114 : 115.3);
      if (y < t + h) return i; t += h;
    }
    return -1;
  }
  function bandF(y) { return Math.max(0, Math.min(3, Math.floor(y / 207))); }
  function resolve(cx, cy, touch) {
    if (!interactive) return;
    var y = localY(cy);
    if (mode === "final") { toHover(bandF(y)); anchor = touch ? null : { x: cx, y: cy }; return; }
    if (mode === "hover" || mode === "auto") {
      if (anchor && Math.hypot(cx - anchor.x, cy - anchor.y) < 24) return;
      anchor = null;
      var j = rowAt(y, hoverIdx); if (j < 0) j = bandF(y);
      toHover(j);
    }
  }
  addEventListener("pointermove", function (e) { lastPt = { x: e.clientX, y: e.clientY }; }, true);
  ["pointerenter", "pointermove"].forEach(function (t) {
    zonesEl.addEventListener(t, function (e) { if (e.pointerType !== "touch") resolve(e.clientX, e.clientY, false); });
  });
  zonesEl.addEventListener("pointerdown", function (e) { if (e.pointerType === "touch") resolve(e.clientX, e.clientY, true); });
  zonesEl.addEventListener("pointerleave", function (e) { if (e.pointerType !== "touch") leaveHover(); });
  document.addEventListener("pointerdown", function (e) {
    if (e.pointerType === "touch" && interactive && !e.target.closest("#zones, .player") && mode === "hover") toFinal();
  });
  rows.forEach(function (r, i) {
    r.addEventListener("focus", function () { if (r.matches(":focus-visible")) toHover(i); });
    r.addEventListener("blur", function (e) {
      if (!e.relatedTarget || !e.relatedTarget.classList || !e.relatedTarget.classList.contains("row")) {
        if (mode === "hover" && r.matches(":focus-visible")) leaveHover();
      }
    });
  });
  function pickUnderPointer() {
    if (!lastPt) return;
    var r = zonesEl.getBoundingClientRect();
    if (lastPt.x >= r.left && lastPt.x <= r.right && lastPt.y >= r.top && lastPt.y <= r.bottom) resolve(lastPt.x, lastPt.y, false);
  }

  /* ---------- вступ ---------- */
  function resetDom() {
    slide.classList.remove("ui-on", "interactive");
    introTitle.style.transition = "none"; introTitle.style.opacity = 0;
    sign.style.visibility = "visible"; sign.style.transition = "none"; sign.style.opacity = 1; signHidden = false;
    setRows("closed", -1);
    rows.forEach(function (r) { r.dataset.s = "closed"; r.setAttribute("aria-expanded", "false"); });
    videos.forEach(function (v) { v.classList.remove("on"); try { v.pause(); v.currentTime = 0; } catch (e) {} });
    render(copy(S_START));
    interactive = false; hoverIdx = -1;
  }

  function enter() {
    runId++; var run = runId;
    begin(); resetDom(); mode = "intro";
    // force reflow so ui-on transitions restart
    void slide.offsetWidth;

    if (reduced) {                       // без вступу: одразу Final
      render(copy(S_CORNER)); sign.style.visibility = "hidden"; signHidden = true;
      slide.classList.add("ui-on", "interactive"); interactive = true;
      setRows("final"); mode = "final";
      videos[0].classList.add("on");
      return;
    }

    (async function () {
      // 1. Вступ: дужки з центру роз'їжджаються, проявляється заголовок
      introTitle.style.transition = "opacity 400ms cubic-bezier(.2,.7,.2,1)";
      later(function () { introTitle.style.opacity = 1; }, 120, run);
      await tween(600, function (t) {
        var e = ease(t), p = mix(S_START, S_SPREAD, e);
        p.bo = Math.min(1, t / 0.3);
        render(p);
      }, run);
      if (!(await wait(500, run))) return;

      // 2. A0: дужки сходяться, заголовок зникає, з'являється плюс
      introTitle.style.transition = "opacity 300ms cubic-bezier(.2,.7,.2,1)";
      introTitle.style.opacity = 0;
      await tween(600, function (t) {
        var p = mix(S_SPREAD, S_CENTER, ease(t));
        var q = Math.max(0, (t - 0.6) / 0.4), qe = ease(q);
        p.ps = lerp(0.6, 1, qe) * (q > 0 ? 1 : 0); p.po = qe;
        render(p);
      }, run);
      render(copy(S_PLUS));
      

      // 3. Знак їде в лівий кут; одночасно проявляється інтерфейс
      slide.classList.add("ui-on");
      await tween(800, function (t) { render(mix(S_PLUS, S_CORNER, ease(t))); }, run);
      render(copy(S_CORNER));
      if (!(await wait(500, run))) return;   // дочекатися завершення проявлення рядків

      // 4. Перший автоплей 01 → 04
      slide.classList.add("interactive"); interactive = true;
      autoStep(0);
      pickUnderPointer();                    // курсор міг стояти над списком
    })();
  }

  function exit() {
    runId++;           // скасовує вступ
    begin();           // скасовує таймери й обробник ролика, пауза
    mode = "idle"; interactive = false; hoverIdx = -1;
    slide.classList.remove("interactive");
    videos.forEach(function (v) { try { v.currentTime = 0; } catch (e) {} });
    slide.setAttribute("aria-hidden", "true");
  }

  /* ---------- навігація за стандартом MISSION ---------- */
  var player = $("#player");
  var embedded = false;
  try { embedded = window.parent !== window || !!window.MISSION_DECK || /[?&]deck=1/.test(location.search); } catch (e) { embedded = true; }
  if (embedded) player.classList.add("hidden");

  function fire(type) {
    window.dispatchEvent(new CustomEvent(type));
    try { if (window.parent !== window) window.parent.postMessage({ type: type, slide: SLIDE_ID }, "*"); } catch (e) {}
  }
  $("#btnNext").addEventListener("click", function () { fire("deck:next"); });
  $("#btnBack").addEventListener("click", function () { fire("deck:prev"); });
  function toggleFs() {
    var d = document;
    if (!d.fullscreenElement) { (d.documentElement.requestFullscreen || function () {}).call(d.documentElement); }
    else { d.exitFullscreen(); }
  }
  $("#btnFs").addEventListener("click", toggleFs);
  addEventListener("keydown", function (e) {
    var t = e.target; if (t && /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)) return;
    if (e.key === "ArrowRight" || e.key === "PageDown") { fire("deck:next"); }
    else if (e.key === "ArrowLeft" || e.key === "PageUp") { fire("deck:prev"); }
    else if (e.key === "f" || e.key === "F") { toggleFs(); }
  });
  var sx = null;
  addEventListener("touchstart", function (e) { sx = e.touches[0].clientX; }, { passive: true });
  addEventListener("touchend", function (e) {
    if (sx === null) return; var dx = e.changedTouches[0].clientX - sx; sx = null;
    if (Math.abs(dx) >= 60) fire(dx < 0 ? "deck:next" : "deck:prev");
  });
  var idleT;
  function wake() { player.classList.remove("idle"); clearTimeout(idleT); idleT = setTimeout(function () { player.classList.add("idle"); }, 2000); }
  addEventListener("pointermove", wake); wake();

  /* ---------- життєвий цикл ---------- */
  addEventListener("message", function (e) {
    var d = e.data || {};
    if (d.slide && d.slide !== SLIDE_ID) return;
    if (d.type === "slide:enter") { slide.setAttribute("aria-hidden", "false"); enter(); }
    else if (d.type === "slide:exit") exit();
  });
  window.addEventListener("slide:enter", function () { slide.setAttribute("aria-hidden", "false"); enter(); });
  window.addEventListener("slide:exit", exit);
  addEventListener("pagehide", exit);
  window.RevenueStreams = { enter: enter, exit: exit, get state() { return { mode: mode, hover: hoverIdx, epoch: epoch }; } };

  enter();
})();
