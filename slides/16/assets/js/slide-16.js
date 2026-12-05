/* =========================================================================
   MISSION — slide 16 · extra timeline effects (task 03.12)
   1) Node ping: as each node appears, a thin blue square ring spreads from it and fades out.
   2) Current step highlight: the step that has just appeared is bright (white description),
      previous steps dim; after step 05 everything returns to normal.
   3) Line pulse: once all steps are shown, a glowing pulse runs along the line 01 → 05 and on
      along the dashed tail every few seconds; nodes give a soft ping as it passes.
   Times match config.js: node i appears at NODE0 + i × STEP ms.
   4) Hover: the hovered step stays white, the others fade to grey (CSS); its node gives a soft ping.
   Loaded BEFORE deck.js so the slide:enter listener is registered in time.
   ========================================================================= */
(function () {
  const NODE0 = 700, STEP = 1000, N = 5;
  const ALL_DONE = NODE0 + (N - 1) * STEP + 1300;   // step 05 fully shown → un-dim
  const PULSE_START = 6300, PULSE_EVERY = 4200, PULSE_DUR = 1900;
  const X0 = 100, X1 = 1820, NODE_X = [100, 444, 788, 1132, 1476];

  let timers = [], anims = [];
  const later = (fn, ms) => timers.push(setTimeout(fn, ms));

  function stop() {
    timers.forEach(clearTimeout); timers = [];
    anims.forEach((a) => a.cancel()); anims = [];
    document.querySelectorAll(".s16-ping").forEach((e) => e.remove());
    document.querySelectorAll(".s16-step").forEach((s) => s.classList.remove("is-dim", "is-current"));
  }

  function ping(i, strong) {
    const tl = document.querySelector(".s16-tl");
    const r = document.createElement("span");
    r.className = "s16-ping";
    r.style.left = NODE_X[i] + "px";
    tl.appendChild(r);
    const a = r.animate(
      [{ transform: "scale(1)", opacity: strong ? 1 : 0.7 }, { transform: strong ? "scale(4.2)" : "scale(2.8)", opacity: 0 }],
      { duration: strong ? 1000 : 750, easing: "cubic-bezier(.2,.7,.3,1)" }
    );
    anims.push(a);
    a.onfinish = () => r.remove();
  }

  function highlight(i) {
    releaseFinished();
    document.querySelectorAll(".s16-step").forEach((s, k) => {
      s.classList.toggle("is-current", k === i);
      s.classList.toggle("is-dim", k < i);
    });
  }

  function pulse() {
    const p = document.querySelector(".s16-pulse");
    const travel = X1 - X0;
    const a = p.animate(
      [
        { transform: `translateX(${X0 - 110}px)`, opacity: 0 },
        { opacity: 1, offset: 0.06 },
        { opacity: 1, offset: 0.8 },
        { transform: `translateX(${X1 - 110}px)`, opacity: 0 }
      ],
      { duration: PULSE_DUR, easing: "linear" }
    );
    anims.push(a);
    NODE_X.forEach((x, i) => later(() => ping(i, false), ((x - X0 + 110) / travel) * PULSE_DUR));
  }

  function start() {
    stop();
    for (let i = 0; i < N; i++) {
      later(() => { ping(i, true); highlight(i); }, NODE0 + i * STEP);
    }
    later(() => document.querySelectorAll(".s16-step").forEach((s) => s.classList.remove("is-dim", "is-current")), ALL_DONE);
    later(function loop() { pulse(); later(loop, PULSE_EVERY); }, PULSE_START);
  }

  /* the engine keeps finished entrance animations (fill: forwards), which would override the CSS
     dimming; drop the finished ones so hover and highlight styles apply */
  function releaseFinished() {
    document.querySelectorAll(".s16-num, .s16-txt").forEach((el) =>
      el.getAnimations().forEach((a) => { if (a.playState === "finished") a.cancel(); })
    );
  }

  /* hover: a soft ping from the hovered step's node */
  document.querySelectorAll(".s16-step").forEach((st, i) =>
    st.addEventListener("mouseenter", () => { releaseFinished(); if (!matchMedia("(prefers-reduced-motion: reduce)").matches) ping(i, false); })
  );

  window.addEventListener("slide:enter", (e) => {
    if (e.detail.id !== "how-we-build") return;
    if (e.detail.reduced) { stop(); return; }
    start();
  });
  window.addEventListener("slide:leave", (e) => { if (e.detail.id === "how-we-build") stop(); });
})();
