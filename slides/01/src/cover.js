/* MISSION · Slide 01 (cover): 5-second intro, then a live globe you can turn with the mouse or a finger.
   Figma: storyboard 136:3573 / 136:3595 / 136:3609, final 136:3550.
   Sign [M]: Lottie assets/anim/M.json (plays once). Full logo: Lottie assets/anim/MISSION.json
   (reveals during the move to the final frame, then replays every 15 s while the slide is active). */
import { createGlobe } from './globe.js';
/* Source file. The page runs assets/js/cover.bundle.js — rebuild after edits (see README). */

/* ---------------- configuration (seconds, slide px) ---------------- */
const INTRO = {
  duration: 5,
  // Camera: ONE continuous pull-back from the surface to the final frame (no keyframe stops).
  // Globe centre stays at the final height (cy 672) the whole time; radius shrinks on a log scale, x moves left.
  camera: {
    from: { cx: 960, cy: 672, r: 3200 },   // start: close to the surface, the planet's outline is far outside the frame
    to:   { cx: 622, cy: 672, r: 548 },    // final frame 136:3550 (cropped by the bottom edge)
    end: 5.0                                // starts together with the M transformation (see sign), ends at 5 s
  },
  // Sign: M.json (60 fps, 252 frames): appears ≈0.15–0.5 s of file time, then deforms, closes by ≈4 s.
  sign: {
    start: 0.0,             // M.json starts on a black screen
    speed: 1.12,            // closes by ≈3.6 s, before the title arrives
    transformFrame: 30,     // first frame of the transformation — the camera starts here
    scaleFrom: 0.88,        // ≈ 696×296 like storyboard frame 01
    scaleTo: 0.40,          // compact, like frame 02 — follows the camera pull-back
    fadeOut: [3.45, 3.85]   // safety fade so the sign never overlaps the texts
  },
  // Reveal wave: starts at the surface point under the sign, lights dots and arcs as it passes, bound to the globe.
  wave: { duration: 2.8, reachPx: 1700, widthPx: 220, originX: 960, originY: 760 },   // origin: the surface point just below the sign
  // Full logo: MISSION.json (30 fps, 151 frames); [M] → [MISSION] by frame 40, holds to 150.
  logo: { revealAt: 3.5, repeatEvery: 15, fps: 30 },
  // Final texts — approved entrance from the guide (9.6.2: fade-up, draw-line), all done by 5 s.
  texts: [
    { sel: '[data-in="eyebrow"]', type: 'fadeUp', at: 3.6,  dur: 0.6 },
    { sel: '[data-in="title"]',   type: 'fadeUp', at: 3.75, dur: 0.7 },
    { sel: '[data-in="gridH"]',   type: 'drawX',  at: 3.9,  dur: 0.7 },
    { sel: '[data-in="gridV"]',   type: 'drawY',  at: 4.05, dur: 0.6, stagger: 0.1 },
    { sel: '[data-in="tag"]',     type: 'fadeUp', at: 4.1,  dur: 0.5, stagger: 0.12 },
    { sel: '[data-in="text"]',    type: 'fadeUp', at: 4.2,  dur: 0.55, stagger: 0.12 }
  ],
  globeConfig: { startLon: 24, startLat: -6 }   // which side of the Earth faces us at 5 s
};

/* ---------------- stage scaling ---------------- */
const stage = document.getElementById('stage'), viewport = document.getElementById('viewport');
let scale = 1, globe = null;
function fit() {
  scale = Math.min(viewport.clientWidth / 1920, viewport.clientHeight / 1080);
  stage.style.setProperty('--s', scale);
  globe && globe.resize();
}
window.addEventListener('resize', fit);
fit();

/* ---------------- Lottie ---------------- */
const signEl = document.getElementById('sign'), logoEl = document.getElementById('logoAnim');
// Animation data comes from assets/anim/*.js (classic scripts, so the build also works from file://).
// The same data is shipped as assets/anim/*.json; it is fetched only if the .js wrapper is missing.
function loadLottie(container, name) {
  return new Promise((ok, bad) => {
    if (!window.lottie) return bad(new Error('lottie not loaded'));
    const data = window.MISSION_ANIM && window.MISSION_ANIM[name];
    const src = data ? { animationData: data } : { path: 'assets/anim/' + name + '.json' };
    const a = window.lottie.loadAnimation(Object.assign({ container, renderer: 'svg', loop: false, autoplay: false, rendererSettings: { preserveAspectRatio: 'xMidYMid meet' } }, src));
    a.addEventListener('DOMLoaded', () => ok(a));
    a.addEventListener('data_failed', () => bad(new Error('failed: ' + name)));
  });
}
let signAnim = null, logoAnim = null;
const lastFrame = new WeakMap();
function show(anim, f) {
  if (!anim) return;
  f = Math.max(0, Math.min(anim.totalFrames - 1, f));
  if (lastFrame.get(anim) === f) return;
  lastFrame.set(anim, f); anim.goToAndStop(f, true);
}

/* ---------------- text entrances (guide 9.6.2) ---------------- */
const KF = {
  fade:   [{ opacity: 0 }, { opacity: 1 }],
  fadeUp: [{ opacity: 0, transform: 'translateY(24px)' }, { opacity: 1, transform: 'none' }],
  drawX:  [{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }],
  drawY:  [{ transform: 'scaleY(0)' }, { transform: 'scaleY(1)' }]
};
let anims = [];
function hideTexts() {
  anims.forEach((a) => a.cancel()); anims = [];
  INTRO.texts.forEach((s) => document.querySelectorAll(s.sel).forEach((el) => Object.assign(el.style, KF[s.type][0])));
}
function showTexts(final) {
  INTRO.texts.forEach((s) => document.querySelectorAll(s.sel).forEach((el, i) => {
    if (final) { el.style.opacity = ''; el.style.transform = ''; return; }
    const a = el.animate(KF[s.type], { duration: s.dur * 1000, delay: (s.at + i * (s.stagger || 0)) * 1000, easing: 'cubic-bezier(.2,.7,.2,1)', fill: 'both' });
    a.onfinish = () => { el.style.opacity = ''; el.style.transform = ''; };
    anims.push(a);
  }));
}

/* ---------------- timeline ---------------- */
const host = document.getElementById('globeHost');
const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
globe = createGlobe(host, { introSeconds: reduce ? 0 : INTRO.duration, config: INTRO.globeConfig, getScale: () => scale });

let t0 = 0, playing = false, freezeT = null, active = true;
let logoT0 = null;                 // performance.now() of the current logo run
const logoEvents = [];             // log of logo runs (for checking)

function startLogoRun(at) { logoT0 = at; logoEvents.push(Math.round(at)); }
function finalState() {
  playing = false;
  const g = INTRO.camera.to;
  globe.setFrame(g.cx, g.cy, g.r);              // same values as the last intro frame → no jump
  globe.setWave(null, 10); globe.setFlash(0, 0);
  signEl.style.opacity = 0;
  globe.setInteractive(true); host.classList.add('ready');
}

const clamp01 = (x) => Math.max(0, Math.min(1, x));
const easeInOut = (x) => -(Math.cos(Math.PI * x) - 1) / 2;   // soft start, soft landing, no hold
const easeOut = (x) => 1 - Math.pow(1 - x, 3);
const tCam = () => INTRO.sign.start + INTRO.sign.transformFrame / (60 * INTRO.sign.speed);
let waveOrigin = null;
function cameraAt(t) {
  const c = INTRO.camera, p = easeInOut(clamp01((t - tCam()) / (c.end - tCam())));
  return {
    p,
    cx: c.from.cx + (c.to.cx - c.from.cx) * p,
    cy: c.to.cy,                                                        // fixed height: no vertical drift
    r: Math.exp(Math.log(c.from.r) + (Math.log(c.to.r) - Math.log(c.from.r)) * p)
  };
}

globe.onFrame(() => {
  const now = performance.now();
  if (playing) {
    const t = freezeT ?? (now - t0) / 1000;
    const cam = cameraAt(t);
    globe.setFrame(cam.cx, cam.cy, cam.r);
    // reveal wave + violet origin point
    const tw = t - tCam(), W = INTRO.wave;
    if (tw < 0) { globe.setWave(null, -1); globe.setFlash(0, 0); }
    else {
      if (!waveOrigin) waveOrigin = globe.surfaceAt(INTRO.wave.originX, INTRO.wave.originY);
      // front measured on screen: travels W.reachPx (slide px) at the current globe radius → visible at any camera height
      const u = clamp01(tw / W.duration);
      globe.setWaveWidth(Math.min(1.2, W.widthPx / cam.r));
      globe.setWave(waveOrigin, u >= 1 ? 10 : (easeOut(u) * W.reachPx) / cam.r + (u > 0.85 ? (u - 0.85) / 0.15 * Math.PI : 0));
      const size = tw < 0.12 ? 150 * (tw / 0.12) : 150 - 120 * easeOut(clamp01((tw - 0.12) / 0.8));
      globe.setFlash(size, 1 - clamp01((tw - 1.0) / 1.0));
    }
    // sign [M]: M.json frames synced to the intro clock; scale follows the camera
    const sf = (t - INTRO.sign.start) * 60 * INTRO.sign.speed;
    const fo = INTRO.sign.fadeOut, fade = 1 - clamp01((t - fo[0]) / (fo[1] - fo[0]));
    signEl.style.opacity = sf >= 0 && sf < (signAnim ? signAnim.totalFrames : 252) ? fade : 0;
    signEl.style.transform = `scale(${INTRO.sign.scaleFrom + (INTRO.sign.scaleTo - INTRO.sign.scaleFrom) * clamp01(cam.p * 1.6)})`;
    show(signAnim, sf);
    // full logo: first reveal starts at INTRO.logo.revealAt
    if (freezeT !== null) show(logoAnim, (t - INTRO.logo.revealAt) * INTRO.logo.fps);
    else if (logoT0 === null && t >= INTRO.logo.revealAt) startLogoRun(t0 + INTRO.logo.revealAt * 1000);
    if (t >= INTRO.duration && freezeT === null) finalState();
  }
  // logo runs on its own clock: never touches camera, globe or texts
  if (logoT0 !== null && freezeT === null && active) {
    if (now - logoT0 >= INTRO.logo.repeatEvery * 1000) startLogoRun(logoT0 + INTRO.logo.repeatEvery * 1000);
    show(logoAnim, Math.floor(((now - logoT0) / 1000) * INTRO.logo.fps));
  }
});

function play() {
  active = true; logoT0 = null; waveOrigin = null;
  if (reduce || !signAnim) { hideTexts(); showTexts(true); show(logoAnim, logoAnim ? logoAnim.totalFrames - 1 : 0); finalState(); return; }
  globe.setInteractive(false); globe.resetView(); host.classList.remove('ready');
  hideTexts(); showTexts(false);
  show(logoAnim, 0);
  t0 = performance.now(); playing = true; freezeT = null;
}
// Hold the intro at a given second (to compare with the storyboard): ?t=2.5 or cover.freeze(2.5)
function freeze(t) {
  if (!playing) { hideTexts(); showTexts(false); }
  playing = true; freezeT = t; globe.setInteractive(false); if (t < tCam()) waveOrigin = null;
  anims.forEach((a) => { a.pause(); a.currentTime = t * 1000; });
}
// For the shared deck: call when the slide is entered / left.
function activate() { globe.start(); play(); }
function deactivate() { active = false; playing = false; logoT0 = null; globe.stop(); }

hideTexts();
globe.start();
const qT = new URLSearchParams(location.search).get('t');
Promise.allSettled([
  document.fonts.ready,
  loadLottie(signEl, 'M').then((a) => (signAnim = a)),
  loadLottie(logoEl, 'MISSION').then((a) => (logoAnim = a))
]).then((res) => {
  if (!logoAnim) document.body.classList.add('no-lottie');   // static SVG logo as fallback
  res.filter((r) => r.status === 'rejected').forEach((r) => console.error(r.reason));
  qT !== null ? freeze(+qT) : play();
});

/* ---------------- navigation & helpers ---------------- */
document.getElementById('next').addEventListener('click', () => window.dispatchEvent(new CustomEvent('deck:next', { detail: { from: 'cover' } })));
document.getElementById('replay').addEventListener('click', play);
function toggleFs() { document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen && document.documentElement.requestFullscreen(); }
document.getElementById('fs').addEventListener('click', toggleFs);
document.addEventListener('fullscreenchange', fit);
document.addEventListener('keydown', (e) => {
  if (e.metaKey || e.ctrlKey || e.altKey) return;
  if (e.key === 'f' || e.key === 'F') toggleFs();
  if (e.key === 'r' || e.key === 'R') play();
  if (e.key === 'ArrowRight' || e.key === 'PageDown') document.getElementById('next').click();
});
let uiT; document.addEventListener('mousemove', () => { document.body.classList.add('show-ui'); clearTimeout(uiT); uiT = setTimeout(() => document.body.classList.remove('show-ui'), 2000); });
if (new URLSearchParams(location.search).has('clean')) document.body.classList.add('clean');
window.cover = { play, freeze, activate, deactivate, globe, INTRO, logoEvents, get logoFrame() { return logoAnim && lastFrame.get(logoAnim); } };
