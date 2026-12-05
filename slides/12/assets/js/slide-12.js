/* MISSION slide 12 · One tablet — Normal ⇄ Crisis cycle, shahed flights, tablet parallax.
   Loaded before deck.js; listens to the deck's "slide:enter" / "slide:leave" events. */
(function () {
  "use strict";
  const ID = "one-tablet";
  const C = window.S12_CONFIG;
  const $ = (s) => document.querySelector(s);
  const slide = document.getElementById(ID);
  if (!slide || !C) return;

  const map = $("#s12-map");
  const btn = $("#s12-crisis");
  const peace = $("#s12-peace");
  const status = $("#s12-status");
  const units = $("#s12-units");
  const sites = $("#s12-sites");
  const ai = $("#s12-ai");
  const tracks = Array.from(slide.querySelectorAll(".trk"));
  const shaheds = Array.from(slide.querySelectorAll(".shahed"));
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");

  let timers = [], anims = [], rafs = [], crisis = false, active = false;
  const later = (fn, ms) => { const t = setTimeout(fn, ms); timers.push(t); };
  const fmt = (n) => Math.round(n).toLocaleString("en-US");
  const esc = (t) => t.replace(/&/g, "&amp;").replace(/</g, "&lt;");

  /* ---------- number tween (old → new) ---------- */
  function tween(el, to) {
    const from = +el.dataset.count, suffix = el.dataset.suffix || "";
    el.dataset.count = String(to);
    if (mq.matches) { el.textContent = fmt(to) + suffix; return; }
    const t0 = performance.now();
    const step = (now) => {
      const p = Math.min(1, (now - t0) / C.numberTweenMs), e = 1 - Math.pow(1 - p, 3);
      el.textContent = fmt(from + (to - from) * e) + suffix;
      if (p < 1) rafs.push(requestAnimationFrame(step));
    };
    rafs.push(requestAnimationFrame(step));
    el.classList.remove("flash"); void el.offsetWidth; if (to > from) el.classList.add("flash");
  }

  function swapText(el, fn) {
    if (mq.matches) { fn(); return; }
    el.style.opacity = "0";
    later(() => { fn(); el.style.opacity = ""; }, 220);
  }

  function setState(s, instant) {
    const d = s ? C.crisis : C.normal;
    crisis = s;
    map.classList.toggle("is-crisis", s);
    btn.classList.toggle("is-on", s);
    peace.classList.toggle("is-on", !s);   // Peace is white while the map is in Peace (Figma 166:1000)
    const applyStatus = () => { status.textContent = d.status; status.classList.toggle("is-alert", s); };
    const applyAi = () => { ai.innerHTML = d.ai.map((l) => "<p>" + esc(l) + "</p>").join(""); };
    if (instant) {
      applyStatus(); applyAi();
      [[units, d.units], [sites, d.sites]].forEach(([el, v]) => { el.dataset.count = String(v); el.textContent = fmt(v) + (el.dataset.suffix || ""); });
    } else {
      swapText(status, applyStatus); swapText(ai, applyAi);
      tween(units, d.units); tween(sites, d.sites);
    }
    flights(s, instant);
  }

  /* ---------- shahed flights along their tracks ---------- */
  let fadeT = null;
  function flights(on, instant) {
    clearTimeout(fadeT);
    if (!on && !instant) {
      // Crisis ends: the crisis layer fades to 0 via CSS (0.8 s); shaheds keep flying, then stop
      fadeT = setTimeout(() => { if (!crisis) { anims.forEach((a) => a.cancel()); anims = []; } }, 850);
      timers.push(fadeT);
      return;
    }
    anims.forEach((a) => a.cancel()); anims = [];
    shaheds.forEach((el, i) => {
      const v = (k) => el.style.getPropertyValue(k).trim();
      const rs = `rotate(${v("--rot")}) scale(${v("--sc")})`;
      const start = `translate(${v("--dx")}, ${v("--dy")}) ${rs}`, end = `translate(0px, 0px) ${rs}`;
      if (!on) { el.style.opacity = ""; el.style.transform = ""; return; }
      if (mq.matches || instant) { el.style.opacity = "1"; el.style.transform = end; return; }
      // continuous flight for the whole Crisis: start → end, fade at both ends, repeat
      const a = el.animate(
        [{ transform: start, opacity: 0 }, { opacity: 1, offset: 0.1 }, { opacity: 1, offset: 0.85 }, { transform: end, opacity: 0 }],
        { duration: C.flightMs, delay: -((i * 0.37) % 1) * C.flightMs, easing: "linear", iterations: Infinity }
      );
      anims.push(a);
    });
  }

  /* ---------- running clock on the tablet (starts from the Figma time) ---------- */
  const clock = $("#s12-time");
  let clockT = null;
  function startClock() {
    clearInterval(clockT);
    const [h, m, sec] = C.clockStart.split(":").map(Number);
    const t0 = Date.now(), base = (h * 3600 + m * 60 + sec) * 1000;
    const p2 = (n) => String(n).padStart(2, "0");
    const tick = () => {
      const t = Math.floor((base + Date.now() - t0) / 1000) % 86400;
      clock.textContent = `${p2(Math.floor(t / 3600))}:${p2(Math.floor(t / 60) % 60)}:${p2(t % 60)} Kyiv`;
    };
    tick(); clockT = setInterval(tick, 250);
  }

  /* ---------- Normal ⇄ Crisis every cycleMs ---------- */
  function loop() {
    later(() => { if (!active) return; setState(!crisis, false); loop(); }, C.cycleMs);
  }

  function stopAll() {
    timers.forEach(clearTimeout); timers = [];
    rafs.forEach(cancelAnimationFrame); rafs = [];
    anims.forEach((a) => a.cancel()); anims = [];
  }

  window.addEventListener("slide:enter", (e) => {
    if (e.detail.id !== ID) return;
    stopAll(); active = true;
    setState(false, true);        // start in Normal; intro counts up to the Normal values
    startClock();
    loop();
  });
  window.addEventListener("slide:leave", (e) => {
    if (e.detail.id !== ID) return;
    active = false; stopAll(); clearInterval(clockT); setState(false, true); resetParallax();
  });

  /* ---------- parallax on the tablet ---------- */
  const P = C.parallax;
  const hit = $("#s12-tablet"), tab = $("#s12-tab");   // icons & coverage are inside the tablet and move with it
  let tx = 0, ty = 0, cx = 0, cy = 0, praf = null;
  function render() {
    cx += (tx - cx) * P.ease; cy += (ty - cy) * P.ease;
    tab.style.transform = `translate3d(${cx * P.tabletPx}px, ${cy * P.tabletPy}px, 0) rotateY(${cx * P.tiltY}deg) rotateX(${-cy * P.tiltX}deg)`;
    if (Math.abs(tx - cx) > 0.001 || Math.abs(ty - cy) > 0.001) praf = requestAnimationFrame(render);
    else praf = null;
  }
  const kick = () => { if (!praf) praf = requestAnimationFrame(render); };
  function resetParallax() { tx = ty = 0; kick(); }
  hit.addEventListener("pointermove", (e) => {
    if (mq.matches || !active) return;
    const r = hit.getBoundingClientRect();
    const vw = Math.min(r.right, window.innerWidth) - r.left;            // visible part of the tablet
    tx = Math.max(-1, Math.min(1, ((e.clientX - r.left) / vw) * 2 - 1));
    ty = Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height) * 2 - 1));
    kick();
  });
  hit.addEventListener("pointerleave", resetParallax);
})();
