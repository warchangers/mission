/* MISSION · NEXT IN THE PIPELINE (Figma section «27», 206:137)
   Intro (guide 9.6.2: fade, fade-up, draw-line, stagger) → 01 → 02 → 03 → 04 → 05 → «27 фінал».
   Each product is fully visible for 7 s; the count starts when its entrance has finished.
   After the full 7 s of 05 the final layout (five companies) opens and autoplay STOPS — it stays until the slide changes.
   The thin bar above the active name fills violet 0 → 100 % over those 7 s (same clock as the switching).
   Clicking a nav item opens that product at once with a fresh 7 s, then the sequence continues from there.
   Logo is static on this slide. Classic script: works on localhost, GitHub Pages and from file://. */
(function () {
  'use strict';

  const CFG = {
    holdSeconds: 7,            // full visibility of each product, counted after its entrance
    intro: [                   // { sel, type, at, dur, stagger } — data-in="…"
      { sel: 'label', type: 'fade',   at: 0.0,  dur: 0.5 },
      { sel: 'count', type: 'fadeUp', at: 0.2,  dur: 0.6 },
      { sel: 'nav',   type: 'fadeUp', at: 0.4,  dur: 0.6, stagger: 0.06 },
      { sel: 'photo', type: 'reveal', at: 0.7,  dur: 0.9 },
      { sel: 'cta',   type: 'fadeUp', at: 1.6,  dur: 0.6 },
      { sel: 'nda',   type: 'fade',   at: 1.75, dur: 0.5 }
    ],
    panel: { at: 0.9, step: 0.1, dur: 0.6, drawDur: 0.7 },   // text panel entrance inside the intro (s from start)
    change: { panelAt: 0.15, step: 0.07, dur: 0.5 },         // product → product: photo cross-fade 0.6 s + panel stagger
    final: { out: 0.4, cardsAt: 0.35, stagger: 0.08, dur: 0.6 }
  };

  /* ---------------- stage scaling ---------------- */
  const stage = document.getElementById('stage'), viewport = document.getElementById('viewport');
  function fit() { stage.style.setProperty('--s', Math.min(viewport.clientWidth / 1920, viewport.clientHeight / 1080)); }
  window.addEventListener('resize', fit); fit();
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const ease = 'cubic-bezier(.2,.7,.2,1)';
  const KF = {
    fade:   [{ opacity: 0 }, { opacity: 1 }],
    fadeUp: [{ opacity: 0, transform: 'translateY(24px)' }, { opacity: 1, transform: 'none' }],
    drawX:  [{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }],
    reveal: [{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)' }],
    out:    [{ opacity: 1 }, { opacity: 0 }]
  };
  let anims = [];
  const anim = (el, type, at, dur, fill = 'backwards') => { const a = el.animate(KF[type], { duration: dur * 1000, delay: at * 1000, easing: ease, fill }); anims.push(a); return a; };
  const els = (s) => Array.from(document.querySelectorAll('[data-in="' + s + '"]'));

  const navItems = Array.from(document.querySelectorAll('.nav-item'));
  const fills = navItems.map((b) => b.querySelector('.fill'));
  const setFill = (i, p) => fills.forEach((f, k) => (f.style.transform = 'scaleX(' + (k === i ? p.toFixed(4) : 0) + ')'));
  const photos = Array.from(document.querySelectorAll('.photo'));
  const panels = Array.from(document.querySelectorAll('.panel'));
  const statesEl = document.getElementById('states'), finalEl = document.getElementById('final');
  const N = panels.length;

  /* panel entrance: steps fade up, dividers draw; returns the time its entrance ends (s, relative to "at") */
  function panelIn(i, at, step, dur) {
    const p = panels[i]; let t = at, end = at;
    p.querySelectorAll('[data-step],[data-draw]').forEach((el) => {
      const draw = el.hasAttribute('data-draw');
      anim(el, draw ? 'drawX' : 'fadeUp', t, draw ? CFG.panel.drawDur : dur);
      end = Math.max(end, t + (draw ? CFG.panel.drawDur : dur)); t += step;
    });
    return end;
  }

  /* ---------------- sequence: ONE clock ---------------- */
  // phase: 'intro' | 'show' (entrance running) | 'hold' (7 s count) | 'final'
  const S = { i: 0, phase: 'intro', holdStart: 0, readyAt: 0, log: [] };
  let t0 = 0, active = true;
  function setActive(i) {
    navItems.forEach((b, k) => { b.classList.toggle('on', k === i); b.setAttribute('aria-current', k === i ? 'true' : 'false'); });
    photos.forEach((ph, k) => ph.classList.toggle('on', k === i));
    panels.forEach((p, k) => p.classList.toggle('on', k === i));
  }
  function show(i, now) {                       // product i: photo, panel and nav change together
    S.i = i; S.phase = 'show';
    setActive(i); setFill(i, 0);   // the new product's bar starts at 0 % and waits for its entrance
    const end = panelIn(i, CFG.change.panelAt, CFG.change.step, CFG.change.dur);
    S.readyAt = now + Math.max(0.6, end) * 1000;  // entrance finished → the 7 s start
    S.log.push({ state: String(i + 1).padStart(2, '0'), at: Math.round(now - t0) });
  }
  function toFinal(now) {
    S.phase = 'final';
    S.log.push({ state: 'final', at: Math.round(now - t0) });
    anim(statesEl, 'out', 0, CFG.final.out, 'forwards').onfinish = () => (statesEl.style.visibility = 'hidden');
    finalEl.classList.add('on'); finalEl.setAttribute('aria-hidden', 'false');
    els('card').forEach((c, k) => anim(c, 'fadeUp', CFG.final.cardsAt + k * CFG.final.stagger, CFG.final.dur));
    finalEl.querySelectorAll('.c-div').forEach((d, k) => anim(d, 'drawX', CFG.final.cardsAt + 0.2 + (k >> 1) * CFG.final.stagger, 0.7));
  }
  function frame(now) {
    requestAnimationFrame(frame);
    if (!active) return;
    if ((S.phase === 'intro' || S.phase === 'show') && now >= S.readyAt) { S.phase = 'hold'; S.holdStart = now; S.log.push({ hold: String(S.i + 1).padStart(2, '0'), at: Math.round(now - t0) }); }
    if (S.phase === 'hold') {
      const p = (now - S.holdStart) / (CFG.holdSeconds * 1000);   // ONE clock: bar fill and switching
      setFill(S.i, Math.min(1, p));
      if (p >= 1) { if (S.i < N - 1) show(S.i + 1, now); else toFinal(now); }   // 100 % → next; after 05 → final, timer stops
    }
  }
  navItems.forEach((b, k) => b.addEventListener('click', () => { if (S.phase !== 'final') show(k, performance.now()); }));

  // a hidden tab does not eat a product's time
  let hiddenAt = 0;
  document.addEventListener('visibilitychange', () => {
    const now = performance.now();
    if (document.hidden) hiddenAt = now;
    else if (hiddenAt) { const d = now - hiddenAt; S.holdStart += d; S.readyAt += d; hiddenAt = 0; }
  });

  function play() {
    anims.forEach((a) => a.cancel()); anims = [];
    active = true; S.log = [];
    statesEl.style.visibility = ''; finalEl.classList.remove('on'); finalEl.setAttribute('aria-hidden', 'true');
    setActive(0); setFill(0, 0);
    t0 = performance.now(); S.i = 0; S.phase = 'intro';
    if (reduce) { S.readyAt = t0; return; }
    let end = 0;
    CFG.intro.forEach((s) => els(s.sel).forEach((el, k) => { const at = s.at + k * (s.stagger || 0); anim(el, s.type, at, s.dur); end = Math.max(end, at + s.dur); }));
    end = Math.max(end, panelIn(0, CFG.panel.at, CFG.panel.step, CFG.panel.dur));
    S.readyAt = t0 + end * 1000;                // 01 counts its 7 s only after the whole intro
    S.log.push({ state: '01', at: 0 });
  }
  function activate() { play(); }
  function deactivate() { active = false; anims.forEach((a) => a.cancel()); anims = []; }

  requestAnimationFrame(frame);
  (document.fonts ? document.fonts.ready : Promise.resolve()).then(play);

  /* ---------------- navigation ---------------- */
  document.getElementById('prev').addEventListener('click', () => window.dispatchEvent(new CustomEvent('deck:prev', { detail: { from: 'next-in-the-pipeline' } })));
  document.getElementById('next').addEventListener('click', () => window.dispatchEvent(new CustomEvent('deck:next', { detail: { from: 'next-in-the-pipeline' } })));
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
  window.pipeline = { play, activate, deactivate, CFG, S };
})();
