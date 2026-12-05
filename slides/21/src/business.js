/* MISSION · THE BUSINESS cover (Figma 178:3995) — photo-cover standard (guide 9.7.5) with the live globe of the MISSION cover as the bottom layer.
   Black → the globe scene opens through a mask (2-px line → full frame, 1.8 s; only the mask moves) → grid, title, tagline, tiles → parallax + drag-to-rotate.
   Full MISSION logo: Lottie MISSION.json, reveals once in the intro, then replays every 15 s while the slide is active.
   Source file. The page runs assets/js/business.bundle.js — rebuild after edits: sh tools/build.sh */
import { createGlobe } from './globe.js';
(function () {
  'use strict';

  /* ---------------- configuration (seconds, slide px) ---------------- */
  const CFG = {
    reveal: { start: 0.4, duration: 1.8,      // first 2-px line → full frame: 1.8 s (max 2 s)
              // mask = clip-path inset in % of the globe layer (1920×1080): starts as a 2-px horizontal line
              from: { top: (1080 - 2) / 2 / 1080 * 100, side: 31 }, widthLead: 0.2 },
    grid:   { at: 1.6, dur: 0.7 },
    texts: [
      { sel: '[data-in="title"]',   type: 'fadeUp', at: 1.75, dur: 0.7 },
      { sel: '[data-in="tagline"]', type: 'fadeUp', at: 1.95, dur: 0.6 },
      { sel: '[data-in="agenda"]',  type: 'fade',   at: 2.0,  dur: 0.5 },
      { sel: '[data-in="item"]',    type: 'fadeUp', at: 2.05, dur: 0.5, stagger: 0.06 }
    ],
    logo: { revealAt: 1.75, repeatEvery: 15, fps: 30 },
    // globe: final framing in slide px (Figma layer 178:3996) and which side of the Earth faces us
    globe: { cx: 1566, cy: 905, r: 750, config: { startLon: 50, startLat: 8, rotationSpeed: 0 } },
    parallax: {
      enableAt: 3.2,                 // after all elements are in place
      // max offset in slide px at the slide edge (x, y): 1 globe (smallest), 2 grid, 3 content
      depth: { 1: [10, 6], 2: [18, 11], 3: [28, 17] },
      ease: 0.08                     // smoothing per frame (60 fps)
    }
  };

  /* ---------------- stage scaling ---------------- */
  const stage = document.getElementById('stage'), viewport = document.getElementById('viewport');
  let scale = 1;
  let globe = null;
  function fit() { scale = Math.min(viewport.clientWidth / 1920, viewport.clientHeight / 1080); stage.style.setProperty('--s', scale); globe && globe.resize(); }
  window.addEventListener('resize', fit); fit();

  const clamp01 = (x) => Math.max(0, Math.min(1, x));
  const easeInOut = (x) => -(Math.cos(Math.PI * x) - 1) / 2;
  const smoother = (x) => x * x * x * (x * (6 * x - 15) + 10);   // zero speed AND acceleration at both ends → no jolt on landing
  const easeOut = (x) => 1 - Math.pow(1 - x, 3);

  /* ---------------- elements ---------------- */
  const reveal = document.getElementById('globeReveal');
  const host = document.getElementById('globeHost');
  const grid = document.getElementById('grid');
  const layers = Array.from(document.querySelectorAll('.layer:not(.l-globe)')).map((el) => ({ el, d: CFG.parallax.depth[el.dataset.depth] }));
  const logoEl = document.getElementById('logoAnim');
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------------- globe (code and resources of the MISSION cover) ---------------- */
  const G = CFG.globe;
  globe = createGlobe(host, { introSeconds: 1, config: G.config, getScale: () => scale });   // not interactive until the intro ends
  globe.setFrame(G.cx, G.cy, G.r);    // final view from the first frame: during the reveal only the mask moves
  globe.start();

  /* ---------------- Lottie logo ---------------- */
  let logoAnim = null, lastLogoFrame = -1;
  try {
    const data = window.MISSION_ANIM && window.MISSION_ANIM.MISSION;
    logoAnim = window.lottie.loadAnimation(Object.assign({ container: logoEl, renderer: 'svg', loop: false, autoplay: false,
      rendererSettings: { preserveAspectRatio: 'xMidYMid meet' } }, data ? { animationData: data } : { path: 'assets/anim/MISSION.json' }));
  } catch (e) { console.error(e); }
  if (!logoAnim) document.body.classList.add('no-lottie');
  function logoFrame(f) {
    if (!logoAnim) return;
    f = Math.max(0, Math.min(logoAnim.totalFrames - 1, Math.floor(f)));
    if (f !== lastLogoFrame) { lastLogoFrame = f; logoAnim.goToAndStop(f, true); }
  }

  /* ---------------- text entrances (guide 9.6.2) ---------------- */
  const KF = { fade: [{ opacity: 0 }, { opacity: 1 }], fadeUp: [{ opacity: 0, transform: 'translateY(24px)' }, { opacity: 1, transform: 'none' }] };
  let anims = [];
  function hideTexts() { anims.forEach((a) => a.cancel()); anims = []; CFG.texts.forEach((s) => document.querySelectorAll(s.sel).forEach((el) => Object.assign(el.style, KF[s.type][0]))); }
  function showTexts(final) {
    CFG.texts.forEach((s) => document.querySelectorAll(s.sel).forEach((el, i) => {
      if (final) { el.style.opacity = ''; el.style.transform = ''; return; }
      const a = el.animate(KF[s.type], { duration: s.dur * 1000, delay: (s.at + i * (s.stagger || 0)) * 1000, easing: 'cubic-bezier(.2,.7,.2,1)', fill: 'both' });
      a.onfinish = () => { el.style.opacity = ''; el.style.transform = ''; };
      anims.push(a);
    }));
  }

  /* ---------------- parallax ---------------- */
  const target = { x: 0, y: 0 }, cur = { x: 0, y: 0 };
  let parallaxOn = false, parallaxW = 0;            // weight 0→1: parallax fades in from zero offset
  stage.addEventListener('pointermove', (e) => {
    if (host.classList.contains('dragging')) return;   // rotating the globe: parallax holds still, so the scene never jerks
    const r = stage.getBoundingClientRect();
    target.x = clamp01((e.clientX - r.left) / r.width) * 2 - 1;
    target.y = clamp01((e.clientY - r.top) / r.height) * 2 - 1;
  });
  stage.addEventListener('pointerleave', () => { if (!host.classList.contains('dragging')) { target.x = 0; target.y = 0; } });   // soft return to the start position
  document.addEventListener('mouseleave', () => { target.x = 0; target.y = 0; });
  function applyParallax(dt) {
    const k = 1 - Math.pow(1 - CFG.parallax.ease, dt * 60);
    parallaxW = parallaxOn ? Math.min(1, parallaxW + dt / 1.2) : 0;   // 1.2 s ramp after the intro
    const w = smoother(parallaxW);
    const tx = target.x * w, ty = target.y * w;
    cur.x += (tx - cur.x) * k; cur.y += (ty - cur.y) * k;
    // layers move against the cursor; only translate, so the logo's own Lottie animation keeps running inside
    const d = CFG.parallax.depth[1];   // globe: shifted inside the scene → no canvas edge, brackets stay on their points
    globe.setFrame(G.cx - cur.x * d[0], G.cy - cur.y * d[1], G.r);
    for (const L of layers) L.el.style.transform = `translate3d(${(-cur.x * L.d[0]).toFixed(2)}px, ${(-cur.y * L.d[1]).toFixed(2)}px, 0)`;
  }

  /* ---------------- timeline ---------------- */
  let t0 = 0, playing = false, freezeT = null, active = true, logoT0 = null, last = performance.now();
  const logoEvents = [];
  function setReveal(p) {
    const R = CFG.reveal.from, lead = CFG.reveal.widthLead;
    const pw = smoother(clamp01(p / (1 - lead * 0.5)));             // width opens first
    const ph = smoother(clamp01((p - lead) / (1 - lead)));           // then height, soft landing at p = 1
    const side = R.side * (1 - pw), top = R.top * (1 - ph);
    reveal.style.clipPath = `inset(${top.toFixed(3)}% ${side.toFixed(3)}% ${top.toFixed(3)}% ${side.toFixed(3)}%)`;
  }
  function setGrid(p) { grid.style.opacity = easeOut(p); }
  // service messages go to the console, never onto the slide
  console.info('[MISSION] globe: running | logo JSON:', logoAnim ? 'loaded' : 'missing', '| fonts:', document.fonts ? document.fonts.status : 'n/a');

  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (playing) {
      const t = freezeT ?? (now - t0) / 1000;
      setReveal(clamp01((t - CFG.reveal.start) / CFG.reveal.duration));
      setGrid(clamp01((t - CFG.grid.at) / CFG.grid.dur));
      if (freezeT !== null) logoFrame((t - CFG.logo.revealAt) * CFG.logo.fps);
      else if (logoT0 === null && t >= CFG.logo.revealAt) { logoT0 = t0 + CFG.logo.revealAt * 1000; logoEvents.push(Math.round(logoT0)); }
      if (t < CFG.logo.revealAt) logoFrame(0);
      if (t >= CFG.reveal.start + CFG.reveal.duration && freezeT === null) enableDrag();
      if (t >= CFG.parallax.enableAt && freezeT === null) { playing = false; parallaxOn = true; }
    }
    if (logoT0 !== null && freezeT === null && active) {
      if (now - logoT0 >= CFG.logo.repeatEvery * 1000) { logoT0 += CFG.logo.repeatEvery * 1000; logoEvents.push(Math.round(logoT0)); }
      logoFrame(((now - logoT0) / 1000) * CFG.logo.fps);                 // only the logo replays; nothing else is reset
    }
    applyParallax(dt);
  }

  function enableDrag() { if (!host.classList.contains('ready')) { globe.setInteractive(true); host.classList.add('ready'); } }
  function play() {
    globe.setInteractive(false); host.classList.remove('ready'); globe.resetView(); globe.start();
    active = true; logoT0 = null; parallaxOn = false; target.x = target.y = 0;
    parallaxW = 0; cur.x = cur.y = 0;
    if (reduce) { setReveal(1); setGrid(1); hideTexts(); showTexts(true); logoFrame(1e9); enableDrag(); parallaxOn = true; return; }
    hideTexts(); showTexts(false); setReveal(0); setGrid(0); logoFrame(0);
    t0 = performance.now(); playing = true; freezeT = null;
  }
  // ?t=2 or business.freeze(2): hold the intro at a given second (for review)
  function freeze(t) { if (!playing) { hideTexts(); showTexts(false); } playing = true; freezeT = t; anims.forEach((a) => { a.pause(); a.currentTime = t * 1000; }); }
  // For the shared deck: call on slide enter / leave
  function activate() { play(); }
  function deactivate() { globe.stop(); active = false; playing = false; parallaxOn = false; logoT0 = null; }

  hideTexts(); setReveal(0); setGrid(0);
  requestAnimationFrame(frame);
  const qT = new URLSearchParams(location.search).get('t');
  (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => (qT !== null ? freeze(+qT) : play()));

  /* ---------------- navigation ---------------- */
  document.getElementById('prev').addEventListener('click', () => window.dispatchEvent(new CustomEvent('deck:prev', { detail: { from: 'the-business' } })));
  document.getElementById('next').addEventListener('click', () => window.dispatchEvent(new CustomEvent('deck:next', { detail: { from: 'the-business' } })));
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
  window.business = { play, freeze, activate, deactivate, CFG, logoEvents, globe };
})();
