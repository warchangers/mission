/* MISSION · FIRST ACQUISITION (Figma "26 · First acquisition", 184:4392)
   Intro: entrances from the guide (9.6.2: fade, fade-up, draw-line, count-up, stagger) in reading order, ≈4 s.
   Product showcase: 7 live Point Studio scenes; after the intro, autoplay 6 s per product 01 → 07 → 01.
   ONE timer drives switching, the active nav name, the big name, the scene and the progress bar under the name.
   Full MISSION logo: Lottie MISSION.json — reveals in the intro, replays every 15 s while the slide is active.
   Classic script (no modules, no fetch): works on localhost, GitHub Pages (any subfolder) and from file://. */
(function () {
  'use strict';

  /* ---------------- configuration (seconds) ---------------- */
  const CFG = {
    steps: [   // { sel, type, at, dur, stagger } — data-in="…" in the markup
      { sel: 'label',    type: 'fade',   at: 0.0,  dur: 0.5 },
      { sel: 'intro',    type: 'fadeUp', at: 0.2,  dur: 0.6 },
      { sel: 'kpi',      type: 'fadeUp', at: 0.45, dur: 0.6 },
      { sel: 'hr',       type: 'drawX',  at: 0.7,  dur: 0.7 },
      { sel: 'vr',       type: 'drawY',  at: 0.85, dur: 0.6 },
      { sel: 'kpi2',     type: 'fadeUp', at: 0.8,  dur: 0.6, stagger: 0.12 },
      { sel: 'front',    type: 'fadeUp', at: 1.05, dur: 0.6 },
      { sel: 'showcase', type: 'fade',   at: 0.9,  dur: 0.5 },
      { sel: 'item',     type: 'fadeUp', at: 1.0,  dur: 0.6, stagger: 0.06 },   // 7 nav cells
            { sel: 'pname',    type: 'fadeUp', at: 1.45, dur: 0.6 },
      { sel: 'scene',    type: 'fade',   at: 1.55, dur: 0.5 },
      { sel: 'reshead',  type: 'fadeUp', at: 1.7,  dur: 0.6 },
      { sel: 'resline',  type: 'drawX',  at: 1.85, dur: 0.7, stagger: 0.1 },
      { sel: 'total',    type: 'fadeUp', at: 1.95, dur: 0.6 },
      { sel: 'cell',     type: 'fadeUp', at: 2.05, dur: 0.6, stagger: 0.06 }
    ],
    count: { dur: 1.2 },          // count-up: starts with its block's entrance
    firstScene: 1.55,             // scene 01 is put on screen (its own Point Studio intro plays) with the "scene" step
    product: { seconds: 6 },
    // scenes are exported at the exact stage size (2320×1040 = 2× 1160×520): fill the stage 1:1, no extra offset or scale
    sceneFit: { fit: 'cover' },
    // logo per slide: false = static, finished logo from the first frame (no reveal, no JSON, no repeats) — client rule 04.12
    logo: { animate: false, revealAt: 0.1, repeatEvery: 15, fps: 30 }
  };

  /* ---------------- stage scaling ---------------- */
  const stage = document.getElementById('stage'), viewport = document.getElementById('viewport');
  function fit() { stage.style.setProperty('--s', Math.min(viewport.clientWidth / 1920, viewport.clientHeight / 1080)); }
  window.addEventListener('resize', fit); fit();
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const ease = 'cubic-bezier(.2,.7,.2,1)';

  /* ---------------- entrances ---------------- */
  const KF = {
    fade:   [{ opacity: 0 }, { opacity: 1 }],
    fadeUp: [{ opacity: 0, transform: 'translateY(24px)' }, { opacity: 1, transform: 'none' }],
    drawX:  [{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }],
    drawY:  [{ transform: 'scaleY(0)' }, { transform: 'scaleY(1)' }]
  };
  const els = (s) => Array.from(document.querySelectorAll('[data-in="' + s + '"]'));
  let anims = [], timers = [];
  const introEnd = Math.max(...CFG.steps.map((s) => s.at + (els(s.sel).length - 1) * (s.stagger || 0) + s.dur + (s.sel === 'kpi' || s.sel === 'kpi2' || s.sel === 'total' || s.sel === 'cell' ? CFG.count.dur : 0)));

  /* count-up (guide 9.6.2): "$300M", "500+", "110,178" → number counts from 0, prefix/suffix kept */
  const counters = Array.from(document.querySelectorAll('[data-count]')).map((el) => {
    const m = el.dataset.count.match(/^([^0-9]*)([0-9,]+)(.*)$/);
    return { el, pre: m[1], val: +m[2].replace(/,/g, ''), suf: m[3], fmt: m[2].includes(','), final: el.dataset.count };
  });
  const fmt = (c, v) => c.pre + (c.fmt ? Math.round(v).toLocaleString('en-US') : Math.round(v)) + c.suf;
  function runCount(c, delay) {
    c.el.textContent = fmt(c, 0);
    timers.push(setTimeout(() => {
      const t0 = performance.now(), D = CFG.count.dur * 1000;
      (function step(now) {
        const p = Math.min(1, (now - t0) / D), e = 1 - Math.pow(1 - p, 3);
        c.el.textContent = p >= 1 ? c.final : fmt(c, c.val * e);
        if (p < 1) c.raf = requestAnimationFrame(step);
      })(t0);
    }, delay * 1000));
  }
  function resetIntro() {
    anims.forEach((a) => a.cancel()); anims = [];
    timers.forEach(clearTimeout); timers = [];
    counters.forEach((c) => { cancelAnimationFrame(c.raf); c.el.textContent = c.final; });
  }
  function playIntro() {
    resetIntro();
    CFG.steps.forEach((s) => els(s.sel).forEach((el, i) => {
      const at = s.at + i * (s.stagger || 0);
      const a = el.animate(KF[s.type], { duration: s.dur * 1000, delay: at * 1000, easing: ease, fill: 'backwards' });
      anims.push(a);
      el.querySelectorAll('[data-count]').forEach((n) => runCount(counters.find((c) => c.el === n), at));
    }));
  }

  /* ---------------- Lottie logo ---------------- */
  const logoEl = document.getElementById('logoAnim');
  let logoAnim = null, lastLogoFrame = -1, logoT0 = null;
  if (CFG.logo.animate) try {
    const data = window.MISSION_ANIM && window.MISSION_ANIM.MISSION;
    logoAnim = window.lottie.loadAnimation(Object.assign({ container: logoEl, renderer: 'svg', loop: false, autoplay: false,
      rendererSettings: { preserveAspectRatio: 'xMidYMid meet' } }, data ? { animationData: data } : { path: 'assets/anim/MISSION.json' }));
  } catch (e) { console.error(e); }
  if (!logoAnim) document.body.classList.add('no-lottie');   // static SVG logo
  function logoFrame(f) {
    if (!logoAnim) return;
    f = Math.max(0, Math.min(logoAnim.totalFrames - 1, Math.floor(f)));
    if (f !== lastLogoFrame) { lastLogoFrame = f; logoAnim.goToAndStop(f, true); }
  }

  /* ---------------- products & Point Studio scenes ---------------- */
  const items = Array.from(document.querySelectorAll('.item'));
  const segs = Array.from(document.querySelectorAll('.seg'));
  const fills = segs.map((s) => s.querySelector('i'));
  const counterEl = document.getElementById('counter'), nameEl = document.getElementById('pname');
  const names = items.map((b) => b.dataset.title);   // big name with explicit breaks (03, 05, 06 on two lines)
  const N = items.length;
  const pad = (n) => String(n).padStart(2, '0');

  // Mount every scene up front (data decoded, GPU textures uploaded) so a switch never shows an empty frame.
  // Inactive scenes sit outside the clipped image zone → their IntersectionObserver pauses rendering.
  // Settings come from each export (data/*.js): start view, fit, background, dot colours & size, intro, wave, cursor, depth, edges…
  const sceneEls = Array.from(document.querySelectorAll('.scene'));
  const scenes = sceneEls.map((el) => {
    let inst = null;
    try { inst = window.DotScene && window.DotScene.mount(el, el.dataset.scene, CFG.sceneFit); } catch (e) { console.error('[MISSION] scene', el.dataset.scene, e); }
    if (!inst) console.error('[MISSION] scene missing:', pad(+el.dataset.i + 1), el.dataset.scene);
    return { el, inst, hideT: 0 };
  });
  let shown = -1;
  function showScene(i) {
    if (i === shown) { const s = scenes[i]; s.inst && s.inst.play(); return; }
    const prev = shown >= 0 ? scenes[shown] : null, next = scenes[i];
    shown = i;
    clearTimeout(next.hideT);
    next.el.classList.add('in');
    next.inst && next.inst.play();                       // replays this scene's own intro from the export
    requestAnimationFrame(() => requestAnimationFrame(() => next.el.classList.add('show')));
    if (prev) {
      prev.el.classList.remove('show');
      prev.hideT = setTimeout(() => prev.el.classList.remove('in'), 460);   // out of the zone → stops rendering
    }
  }
  function hideAllScenes() { scenes.forEach((s) => { clearTimeout(s.hideT); s.el.classList.remove('show', 'in'); }); shown = -1; }

  /* ---------------- ONE timer: autoplay + progress ---------------- */
  const T = { i: 0, start: 0, running: false, pausedAt: 0 };
  let swapT = 0;
  function select(i, opts = {}) {
    T.i = (i + N) % N;
    T.start = performance.now();                         // every activation gets a fresh, full 6 s
    items.forEach((b, k) => { b.classList.toggle('on', k === T.i); b.setAttribute('aria-pressed', k === T.i); });
    if (counterEl) counterEl.textContent = pad(T.i + 1) + ' / ' + pad(N);
    segs.forEach((s, k) => s.classList.toggle('done', k < T.i));   // 07 → 01 resets the cycle
    fills.forEach((f, k) => (f.style.transform = 'scaleX(0)'));
    clearTimeout(swapT);
    if (opts.instant) { nameEl.innerHTML = names[T.i]; nameEl.classList.remove('swap'); }
    else { nameEl.classList.add('swap'); swapT = setTimeout(() => { nameEl.innerHTML = names[T.i]; nameEl.classList.remove('swap'); }, 160); }
    if (opts.scene !== false) showScene(T.i);
  }
  items.forEach((b, k) => b.addEventListener('click', () => select(k)));   // manual pick: open now, new full 6 s, then continue

  let t0 = 0, playing = false, active = true;
  const logoEvents = [], switchLog = [];
  function frame(now) {
    requestAnimationFrame(frame);
    if (!active) return;
    const t = (now - t0) / 1000;
    if (playing) {
      if (shown < 0 && t >= CFG.firstScene) showScene(T.i);
      if (logoAnim && logoT0 === null && t >= CFG.logo.revealAt) { logoT0 = t0 + CFG.logo.revealAt * 1000; logoEvents.push(Math.round(logoT0)); }
      if (logoT0 === null) logoFrame(0);
      if (t >= introEnd) { playing = false; T.running = true; T.start = now; switchLog.push({ i: T.i, at: Math.round(now - t0) }); }
    }
    if (logoT0 !== null) {
      if (now - logoT0 >= CFG.logo.repeatEvery * 1000) { logoT0 += CFG.logo.repeatEvery * 1000; logoEvents.push(Math.round(logoT0)); }
      logoFrame(((now - logoT0) / 1000) * CFG.logo.fps);
    }
    if (T.running) {
      const p = (now - T.start) / (CFG.product.seconds * 1000);
      if (p >= 1) { select(T.i + 1); switchLog.push({ i: T.i, at: Math.round(now - t0) }); }
      else fills[T.i].style.transform = 'scaleX(' + p.toFixed(4) + ')';
    }
  }
  // a hidden tab does not eat the product's time
  document.addEventListener('visibilitychange', () => {
    const now = performance.now();
    if (document.hidden) T.pausedAt = now;
    else if (T.pausedAt) { T.start += now - T.pausedAt; if (logoT0 !== null) logoT0 += now - T.pausedAt; if (playing) t0 += now - T.pausedAt; T.pausedAt = 0; }
  });

  function play() {
    active = true; T.running = false; logoT0 = null; hideAllScenes();
    select(0, { instant: true, scene: false });          // intro starts at 01 / 07, progress at the start
    if (reduce) { resetIntro(); logoFrame(1e9); showScene(0); T.running = true; T.start = performance.now(); return; }
    playIntro(); logoFrame(0);
    t0 = performance.now(); playing = true;
  }
  // For the shared deck: call on slide enter / leave
  function activate() { play(); }
  function deactivate() { active = false; playing = false; T.running = false; resetIntro(); hideAllScenes(); }

  requestAnimationFrame(frame);
  (document.fonts ? document.fonts.ready : Promise.resolve()).then(play);
  console.info('[MISSION] scenes:', scenes.map((s, k) => pad(k + 1) + ' ' + s.el.dataset.scene + (s.inst ? ' ok' : ' MISSING')).join(' | '),
    '| logo:', CFG.logo.animate ? (logoAnim ? 'animated' : 'JSON missing') : 'static', '| intro ends at', introEnd.toFixed(2) + ' s');

  /* ---------------- navigation ---------------- */
  document.getElementById('prev').addEventListener('click', () => window.dispatchEvent(new CustomEvent('deck:prev', { detail: { from: 'first-acquisition' } })));
  document.getElementById('next').addEventListener('click', () => window.dispatchEvent(new CustomEvent('deck:next', { detail: { from: 'first-acquisition' } })));
  document.getElementById('replay').addEventListener('click', play);
  function toggleFs() { document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen && document.documentElement.requestFullscreen(); }
  document.getElementById('fs').addEventListener('click', toggleFs);
  document.addEventListener('fullscreenchange', fit);
  document.addEventListener('keydown', (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.key === 'f' || e.key === 'F') toggleFs();
    if (e.key === 'r' || e.key === 'R') play();
    if (e.key === 'ArrowRight' || e.key === 'PageDown') document.getElementById('next').click();
    if (e.key === 'ArrowLeft' || e.key === 'PageUp') document.getElementById('prev').click();
  });
  let uiT; document.addEventListener('mousemove', () => { document.body.classList.add('show-ui'); clearTimeout(uiT); uiT = setTimeout(() => document.body.classList.remove('show-ui'), 2000); });
  if (new URLSearchParams(location.search).has('clean')) document.body.classList.add('clean');
  window.firstAcquisition = { play, activate, deactivate, select, CFG, T, introEnd, switchLog, logoEvents, scenes, get shown() { return shown; } };
})();
