/* MISSION · THE ROUND (Figma frame «28», 216:667)
   Plays by itself right after opening: intro → Use of proceeds (bars + counters) → We are working with; then stays fully open.
   Entrances from the guide (9.6.2): fade, fade-up, mask-up, draw-line, bar-grow, count-up, stagger. Logo static.
   No click steps: next() always dispatches deck:next. Classic script — works from file:// too. */
(function () {
  'use strict';

  const CFG = {
    auto: [   // { a, type, at, dur, stagger } — data-a="…"
      { a: 'label',    type: 'fade',   at: 0.0,  dur: 0.5 },
      { a: 'raising',  type: 'fadeUp', at: 0.2,  dur: 0.6 },
      { a: 'big',      type: 'maskUp', at: 0.5,  dur: 0.8 },       // $1B rises through the mask, final size from the start
      { a: 'topline',  type: 'drawY',  at: 1.1,  dur: 0.7, stagger: 0.1 },
      { a: 'lead',     type: 'fadeUp', at: 1.2,  dur: 0.6 },
      { a: 'palantir', type: 'fade',   at: 1.45, dur: 0.7 },
      { a: 'plate',    type: 'wipe',   at: 1.95, dur: 0.6 },
      { a: 'ms',       type: 'fadeUp', at: 2.2,  dur: 0.6 },
      { a: 'msbox',    type: 'fadeUp', at: 2.35, dur: 0.6, stagger: 0.15 }   // top → bottom
    ],
    step1: [
      { a: 's1title', type: 'fadeUp', at: 0.0,  dur: 0.6 },
      { a: 'line1',   type: 'drawY',  at: 0.1,  dur: 0.7, stagger: 0.08 },
      { a: 'col',     type: 'fadeUp', at: 0.2,  dur: 0.6, stagger: 0.06 }   // 3 columns × (amount, title, description)
    ],
    gap: 0.4,   // pause between the stages (s)
    bars: { at: 1.05, dur: 1.2, stagger: 0.15 },   // grow after the text is readable; short offset → one pass; % count on the same curve
    step2: [
      { a: 's2title', type: 'fadeUp', at: 0.0,  dur: 0.6 },
      { a: 'hline',   type: 'drawX',  at: 0.15, dur: 0.8 },
      { a: 'pline',   type: 'drawY',  at: 0.3,  dur: 0.6, stagger: 0.1 },
      { a: 'partner', type: 'fadeUp', at: 0.35, dur: 0.6, stagger: 0.06 }  // 5 columns × (logo, caption), left → right
    ]
  };

  const stage = document.getElementById('stage'), viewport = document.getElementById('viewport');
  function fit() { stage.style.setProperty('--s', Math.min(viewport.clientWidth / 1920, viewport.clientHeight / 1080)); }
  window.addEventListener('resize', fit); fit();
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const ease = 'cubic-bezier(.2,.7,.2,1)';
  const KF = {
    fade:   [{ opacity: 0 }, { opacity: 1 }],
    fadeUp: [{ opacity: 0, transform: 'translateY(24px)' }, { opacity: 1, transform: 'none' }],
    maskUp: [{ transform: 'translateY(100%)' }, { transform: 'none' }],
    wipe:   [{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0 0 0)' }],
    drawX:  [{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }],
    drawY:  [{ transform: 'scaleY(0)' }, { transform: 'scaleY(1)' }],
    grow:   [{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }]
  };
  let anims = [];
  const els = (a, root) => Array.from((root || document).querySelectorAll('[data-a="' + a + '"]'));
  function run(list, root) {   // returns the end time (s)
    let end = 0;
    list.forEach((s) => els(s.a, root).forEach((el, k) => {
      const at = s.at + k * (s.stagger || 0);
      anims.push(el.animate(KF[s.type], { duration: s.dur * 1000, delay: at * 1000, easing: ease, fill: 'backwards' }));
      end = Math.max(end, at + s.dur);
    }));
    return end;
  }

  /* bars 4:3:3 + percent count-up driven by the bar's own eased progress (always in sync) */
  const bars = Array.from(document.querySelectorAll('.bar'));
  const pcts = Array.from(document.querySelectorAll('.pct b'));
  const smalls = Array.from(document.querySelectorAll('.pct small'));
  function runBars() {
    const B = CFG.bars;
    bars.forEach((bar, k) => {
      const at = B.at + k * B.stagger, to = +pcts[k].dataset.to;
      pcts[k].textContent = '0%';
      const a = bar.animate(KF.grow, { duration: B.dur * 1000, delay: at * 1000, easing: ease, fill: 'both' });
      anims.push(a);
      anims.push(pcts[k].parentNode.animate(KF.fade, { duration: 300, delay: at * 1000, fill: 'backwards' }));
      (function tick() {
        if (a.playState === 'idle') return;   // cancelled (replay)
        const p = a.effect.getComputedTiming().progress;
        if (p !== null) pcts[k].textContent = Math.round(to * p) + '%';
        if (a.playState === 'finished') { pcts[k].textContent = to + '%'; return; }
        requestAnimationFrame(tick);
      })();
    });
    return B.at + (bars.length - 1) * B.stagger + B.dur;
  }

  /* ---------------- step machine ---------------- */
  const step1 = document.getElementById('step1'), step2 = document.getElementById('step2');
  const ctr = document.getElementById('ctr');
  const S = { step: 0, log: [] };
  let t0 = 0;
  function show(n) {
    S.step = n; 
    S.log.push({ step: n, at: Math.round(performance.now() - t0) });
  }
  let seqT = [];
  function playAuto() {
    seqT.forEach(clearTimeout); seqT = [];
    anims.forEach((a) => a.cancel()); anims = [];
    step1.classList.remove('on'); step2.classList.remove('on');
    bars.forEach((b) => (b.style.transform = 'scaleX(0)'));
    t0 = performance.now(); S.log = []; show(0);
    if (reduce) { step1.classList.add('on'); step2.classList.add('on'); bars.forEach((b) => (b.style.transform = 'none')); show(2); return; }
    // whole sequence plays by itself: intro → Use of proceeds → We are working with
    const a = run(CFG.auto);
    seqT.push(setTimeout(() => {
      const b = playStep1();
      seqT.push(setTimeout(playStep2, (b + CFG.gap) * 1000));
    }, (a + CFG.gap) * 1000));
  }
  function playStep1() {
    step1.classList.add('on'); show(1);
    return Math.max(run(CFG.step1, step1), runBars());
  }
  function playStep2() {
    step2.classList.add('on'); show(2);
    run(CFG.step2, step2);
  }
  function hasNextStep() { return false; }          // no click steps: the slide plays to the end by itself
  function next() {
    window.dispatchEvent(new CustomEvent('deck:next', { detail: { from: 'the-round' } }));   // final state → normal navigation
    return false;
  }
  function prev() { window.dispatchEvent(new CustomEvent('deck:prev', { detail: { from: 'the-round' } })); }

  (document.fonts ? document.fonts.ready : Promise.resolve()).then(playAuto);

  /* input: click on the slide, Next button, → / Space / PageDown */
  document.getElementById('next').addEventListener('click', next);
  document.getElementById('prev').addEventListener('click', prev);
  document.getElementById('replay').addEventListener('click', playAuto);
  function toggleFs() { document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen && document.documentElement.requestFullscreen(); }
  document.getElementById('fs').addEventListener('click', toggleFs);
  document.addEventListener('fullscreenchange', fit);
  document.addEventListener('keydown', (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey || e.repeat) return;
    if (e.key === 'ArrowRight' || e.key === 'PageDown' || e.key === ' ') { e.preventDefault(); next(); }
    if (e.key === 'ArrowLeft' || e.key === 'PageUp') prev();
    if (e.key === 'f' || e.key === 'F') toggleFs();
    if (e.key === 'r' || e.key === 'R') playAuto();
  });
  let uiT; document.addEventListener('mousemove', () => { document.body.classList.add('show-ui'); clearTimeout(uiT); uiT = setTimeout(() => document.body.classList.remove('show-ui'), 2000); });
  if (new URLSearchParams(location.search).has('clean')) document.body.classList.add('clean');
  // shared deck: activate() on enter, deactivate() on leave; next() / hasNextStep() for step-by-step navigation
  window.theRound = { activate: playAuto, deactivate() { seqT.forEach(clearTimeout); seqT = []; anims.forEach((a) => a.cancel()); anims = []; }, next, prev, hasNextStep, CFG, S };
})();
