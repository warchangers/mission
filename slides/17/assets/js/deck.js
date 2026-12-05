/* MISSION deck engine: navigation, entrance timelines, counters, tiles, video. No dependencies.
   Copy of warchangers/mission assets/js/deck.js + additions for slides 11–20 (marked "S11" … "S20", S17). */
(function () {
  "use strict";
  const CFG = window.DECK_CONFIG;
  const stage = document.getElementById("stage");
  const viewport = document.getElementById("viewport");
  const counter = document.getElementById("counter");
  const btnPrev = document.getElementById("prev");
  const btnNext = document.getElementById("next");
  const btnFs = document.getElementById("fs");
  const mqReduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  const reduced = () => mqReduce.matches;

  const slides = CFG.slides
    .map((s) => ({ cfg: s, el: document.getElementById(s.id) }))
    .filter((s) => s.el);
  let current = -1;
  let timers = [];      // pending timeouts of the active slide
  let anims = [];       // running Web Animations of the active slide
  let rafs = [];        // running counters

  /* ---------- scale 16:9 ---------- */
  function fit() {
    const s = Math.min(window.innerWidth / 1920, window.innerHeight / 1080);
    stage.style.setProperty("--s", s);
  }
  window.addEventListener("resize", fit);
  fit();

  /* ---------- helpers ---------- */
  const later = (fn, ms) => { const t = setTimeout(fn, ms); timers.push(t); return t; };
  const fmt = (n) => n.toLocaleString("en-US");
  const targets = (slide, a) => Array.from(slide.querySelectorAll(`[data-a="${a}"]`));
  const countEls = (el) => (el.hasAttribute("data-count") ? [el] : Array.from(el.querySelectorAll("[data-count]")));

  function finalText(el) {
    const v = +el.dataset.count;
    return fmt(v) + (el.dataset.suffix || "");
  }

  function runCount(el, dur) {
    const to = +el.dataset.count;
    const suffix = el.dataset.suffix || "";
    const late = el.hasAttribute("data-suffix-late");
    const t0 = performance.now();
    const step = (now) => {
      const p = Math.min(1, (now - t0) / dur);
      const e = 1 - Math.pow(1 - p, 3);                 // ease-out
      const v = Math.round(to * e);
      el.textContent = fmt(v) + (late && p < 1 ? "" : suffix);
      if (p < 1) rafs.push(requestAnimationFrame(step));
    };
    rafs.push(requestAnimationFrame(step));
  }

  const KEYFRAMES = {
    fadeUp: [{ opacity: 0, transform: "translateY(24px)" }, { opacity: 1, transform: "none" }],
    fade:   [{ opacity: 0 }, { opacity: 1 }],
    count:  [{ opacity: 0, transform: "translateY(12px)" }, { opacity: 1, transform: "none" }],
    drawX:  [{ transform: "scaleX(0)" }, { transform: "scaleX(1)" }],
    drawY:  [{ transform: "scaleY(0)" }, { transform: "scaleY(1)" }],
    /* S11: brand brackets [ ] open outward to their Figma positions (guide §9.6.3) */
    openL:  [{ opacity: 0, transform: "translateX(60px)" }, { opacity: 1, transform: "none" }],
    openR:  [{ opacity: 0, transform: "translateX(-60px)" }, { opacity: 1, transform: "none" }],
    /* S11: grid inside the brackets starts narrow (641 − 2×60 = 521 px) and widens with them */
    widen:  [{ transform: "scaleX(0.8128)" }, { transform: "none" }],
    /* S12: tablet enters from beyond the right edge of the slide */
    slideIn:[{ transform: "translateX(1300px)" }, { transform: "none" }],
    /* S13: brackets start together in the middle of the slide and open out to their Figma positions */
    centerOpenL:[{ transform: "translateX(750px)", opacity: 0 }, { opacity: 1, offset: 0.12 }, { transform: "none", opacity: 1 }],
    centerOpenR:[{ transform: "translateX(-750px)", opacity: 0 }, { opacity: 1, offset: 0.12 }, { transform: "none", opacity: 1 }],
    /* S15: background dives in from the depth of a perspective; brackets open from the middle of the
       white card; the card widens from a narrow strip */
    diveIn: [{ transform: "translate3d(0, 140px, -900px) rotateX(24deg)", opacity: 0, filter: "blur(6px)" }, { opacity: 1, offset: 0.35 }, { transform: "none", opacity: 1, filter: "blur(0px)" }],
    openL15:[{ transform: "translateX(248px)", opacity: 0 }, { opacity: 1, offset: 0.15 }, { transform: "none", opacity: 1 }],
    openR15:[{ transform: "translateX(-248px)", opacity: 0 }, { opacity: 1, offset: 0.15 }, { transform: "none", opacity: 1 }],
    widenX: [{ transform: "scaleX(0.04)", opacity: 0 }, { transform: "scaleX(0.04)", opacity: 1, offset: 0.12 }, { transform: "none", opacity: 1 }],
    /* S16: timeline node pops in when the line reaches it */
    pop:    [{ transform: "scale(0)", opacity: 0 }, { transform: "scale(1.35)", opacity: 1, offset: 0.6 }, { transform: "none", opacity: 1 }],
    /* S19: cycle quadrant grows out of the circle centre */
    grow:   [{ transform: "scale(.6)", opacity: 0 }, { transform: "none", opacity: 1 }],
    /* S20: element is revealed like a ribbon, left → right */
    wipeX:  [{ clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0 0% 0 0)" }],
    /* S17: map dives in from a tilted 3D camera; zone revealed north → south */
    tiltIn: [{ transform: "rotateX(58deg) scale(1.35) translateY(140px)", opacity: 0 }, { opacity: 1, offset: .3 }, { transform: "none", opacity: 1 }],
    wipeY:  [{ clipPath: "inset(0 0 100% 0)" }, { clipPath: "inset(0 0 0% 0)" }]
  };
  const DUR = { fadeUp: 600, fade: 500, count: 500, drawX: 700, drawY: 700, openL: 700, openR: 700, widen: 700, slideIn: 1400, centerOpenL: 1100, centerOpenR: 1100, diveIn: 1800, openL15: 800, openR15: 800, widenX: 800, pop: 450, grow: 800, wipeX: 800, tiltIn: 2200, wipeY: 1200 };

  /* ---------- reset / finalize ---------- */
  function cancelAll() {
    timers.forEach(clearTimeout); timers = [];
    anims.forEach((a) => a.cancel()); anims = [];
    rafs.forEach(cancelAnimationFrame); rafs = [];
  }

  function setInitial(slideObj) {
    const el = slideObj.el;
    (slideObj.cfg.intro || []).forEach((st) => {
      targets(el, st.a).forEach((t) => {
        if (st.type === "light") t.querySelectorAll(".hl").forEach((h) => h.classList.remove("is-lit"));
        else if (st.type === "drawPath") {   // S13: SVG path is drawn from its start to its end
          const L = t.getTotalLength(); t.style.strokeDasharray = L; t.style.strokeDashoffset = L;
        }
        else if (KEYFRAMES[st.type]) {
          const k = KEYFRAMES[st.type][0];
          Object.assign(t.style, { opacity: k.opacity ?? "", transform: k.transform ?? "", clipPath: k.clipPath ?? "" });   // S20: clipPath
        }
        if (st.type === "count") countEls(t).forEach((c) => (c.textContent = "0"));
      });
    });
  }

  function finalize(slideObj) {
    const el = slideObj.el;
    el.querySelectorAll("[data-a]").forEach((t) => { t.style.opacity = ""; t.style.transform = ""; t.style.clipPath = ""; if (t.style.strokeDasharray) t.style.strokeDashoffset = "0"; });
    el.querySelectorAll(".hl").forEach((h) => h.classList.add("is-lit"));
    el.querySelectorAll("[data-count]").forEach((c) => (c.textContent = finalText(c)));
  }

  /* ---------- entrance timeline ---------- */
  function playIntro(slideObj) {
    const el = slideObj.el;
    (slideObj.cfg.intro || []).forEach((st) => {
      targets(el, st.a).forEach((t, i) => {
        const at = st.at + i * (st.stagger || 0);
        later(() => {
          if (st.type === "light") { t.querySelectorAll(".hl").forEach((h) => h.classList.add("is-lit")); return; }
          if (st.type === "drawPath") {   // S13
            const L = t.getTotalLength();
            const a = t.animate([{ strokeDashoffset: L }, { strokeDashoffset: 0 }], { duration: st.dur || 700, easing: st.easing || "cubic-bezier(.2,.7,.2,1)", fill: "forwards" });   // S19: st.easing
            anims.push(a); a.onfinish = () => { t.style.strokeDashoffset = "0"; };
            return;
          }
          const kf = KEYFRAMES[st.type];
          const a = t.animate(kf, { duration: st.dur || DUR[st.type], easing: st.easing || "cubic-bezier(.2,.7,.2,1)", fill: "forwards" });   // S16: st.easing
          anims.push(a);
          a.onfinish = () => { t.style.opacity = ""; t.style.transform = ""; t.style.clipPath = ""; };
          if (st.type === "count") countEls(t).forEach((c) => runCount(c, CFG.countDurMs));
        }, at);
      });
    });
  }

  /* ---------- interactive tiles (slide 02) ---------- */
  function tilesSetup(slideObj) {
    const root = slideObj.el.querySelector("[data-tiles]");
    if (!root) return null;
    const tiles = Array.from(root.querySelectorAll("[data-tile]"));
    let tileTimers = [];
    let active = null;

    const sync = () => tiles.forEach((t) => t.querySelector(".tile-btn").setAttribute("aria-expanded", String(!t.classList.contains("is-closed"))));
    const openAll = () => { tiles.forEach((t) => t.classList.remove("is-closed", "is-active", "is-dim")); active = null; sync(); };
    const stopAuto = () => { tileTimers.forEach(clearTimeout); tileTimers = []; };

    function select(tile) {
      stopAuto();
      if (active === tile) { openAll(); return; }
      active = tile;
      tiles.forEach((t) => {
        const on = t === tile;
        t.classList.toggle("is-active", on);
        t.classList.toggle("is-dim", !on);
        t.classList.toggle("is-closed", !on);
      });
      sync();
    }
    tiles.forEach((t) => t.querySelector(".tile-btn").addEventListener("click", (e) => { e.stopPropagation(); select(t); }));

    return {
      reset() { stopAuto(); active = null; tiles.forEach((t) => { t.classList.remove("is-active", "is-dim"); t.classList.add("is-closed"); }); sync(); },
      play(conf) {
        tiles.forEach((t, i) => {
          const id = setTimeout(() => { t.classList.remove("is-closed"); sync(); }, conf.startMs + i * conf.intervalMs);
          tileTimers.push(id); timers.push(id);
        });
      },
      final: openAll,
      stop: stopAuto
    };
  }
  slides.forEach((s) => (s.tiles = tilesSetup(s)));

  /* ---------- video ---------- */
  function videosEnter(slideObj) {
    const list = slideObj.cfg.videos || [];
    const byId = {};
    list.forEach((v) => {
      const el = slideObj.el.querySelector(`[data-video="${v.id}"]`);
      if (!el) return;
      byId[v.id] = el;
      el.style.objectFit = v.fit || "cover";
      el.style.objectPosition = v.position || "50% 50%";
      el.loop = !!v.loop;
      el.muted = v.trigger !== "click" ? true : !!v.muted;  // autoplay = muted
      el.playsInline = true;
      const play = () => {
        try { el.currentTime = v.start || 0; } catch (e) {}
        const p = el.play();
        if (p && p.catch) p.catch(() => showPlayBtn(el, v));
      };
      if (v.end != null) el.ontimeupdate = () => { if (el.currentTime >= v.end) { el.pause(); el.dispatchEvent(new Event("ended")); } };
      if (v.trigger === "enter") play();
      else if (v.trigger === "delay") later(play, v.delayMs || 0);
      else if (v.trigger === "click") showPlayBtn(el, v);
      else if (v.trigger === "after" && v.after) {
        later(() => { const prev = byId[v.after]; if (prev) prev.addEventListener("ended", play, { once: true }); }, 0);
      }
    });
  }
  function showPlayBtn(el, v) {
    if (el._btn) { el._btn.hidden = false; return; }
    const b = document.createElement("button");
    b.className = "ctl video-play"; b.textContent = "▶ Play"; b.setAttribute("aria-label", "Play video");
    Object.assign(b.style, { position: "absolute", left: "50%", top: "50%", transform: "translate(-50%,-50%)" });
    if (getComputedStyle(el.parentElement).position === "static") el.parentElement.style.position = "relative";   // S13: keep absolute frames
    el.parentElement.appendChild(b); el._btn = b;
    b.addEventListener("click", (e) => { e.stopPropagation(); el.muted = !!v.muted; try { el.currentTime = v.start || 0; } catch (x) {} el.play(); b.hidden = true; });
  }
  function videosLeave(slideObj) {
    slideObj.el.querySelectorAll("video").forEach((v) => v.pause());
  }

  /* ---------- navigation ---------- */
  function go(index, fromHash) {
    index = Math.max(0, Math.min(slides.length - 1, index));
    if (index === current) return;
    const dir = index > current ? 1 : -1;
    const prev = slides[current];
    cancelAll();
    if (prev) {
      prev.el.style.setProperty("--dir", dir);
      prev.el.classList.remove("is-active");
      prev.el.classList.add("is-leaving");
      prev.el.setAttribute("aria-hidden", "true");
      videosLeave(prev);
      window.dispatchEvent(new CustomEvent("slide:leave", { detail: { id: prev.cfg.id } }));   // S12
      if (prev.tiles) prev.tiles.stop();
      setTimeout(() => prev.el.classList.remove("is-leaving"), CFG.transitionMs);
    }
    const next = slides[index];
    current = index;
    slides.forEach((s) => { if (s !== next && s !== prev) s.el.setAttribute("aria-hidden", "true"); });
    next.el.style.setProperty("--dir", dir);
    next.el.removeAttribute("aria-hidden");

    window.dispatchEvent(new CustomEvent("slide:enter", { detail: { id: next.cfg.id, reduced: reduced() } }));   // S12
    if (reduced()) { finalize(next); if (next.tiles) next.tiles.final(); }
    else { setInitial(next); if (next.tiles) next.tiles.reset(); }
    next.el.classList.add("is-active");
    if (!reduced()) {
      playIntro(next);
      if (next.tiles && next.cfg.tiles) next.tiles.play(next.cfg.tiles);
    }
    videosEnter(next);

    counter.textContent = `${index + 1} / ${slides.length}`;
    btnPrev.disabled = index === 0 && !standalone;
    btnNext.disabled = index === slides.length - 1 && !standalone;
    const hash = "#" + next.cfg.id;
    if (!fromHash && location.hash !== hash) history.replaceState(null, "", hash);
  }
  const indexFromHash = () => { const id = location.hash.slice(1); const i = slides.findIndex((s) => s.cfg.id === id); return i < 0 ? 0 : i; };

  /* S11: a standalone slide reports Back/Next to the host player (guide §9.4) */
  const standalone = !!CFG.standalone && slides.length === 1;
  const emit = (name) => {
    const ev = new CustomEvent(name, { detail: { slide: slides[0] && slides[0].cfg.id } });
    window.dispatchEvent(ev);
    if (window.parent !== window) window.parent.postMessage({ type: name, slide: ev.detail.slide }, "*");
  };
  function step(d) {
    if (standalone) { emit(d > 0 ? "deck:next" : "deck:prev"); return; }
    go(current + d);
  }
  btnPrev.addEventListener("click", () => step(-1));
  btnNext.addEventListener("click", () => step(1));
  window.addEventListener("hashchange", () => go(indexFromHash(), true));

  /* keyboard */
  document.addEventListener("keydown", (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    const k = e.key;
    if (e.target && e.target.closest && e.target.closest("input,textarea,select,[contenteditable]")) return;
    if (k === "ArrowRight" || k === "PageDown") { e.preventDefault(); step(1); }
    else if (k === "ArrowLeft" || k === "PageUp") { e.preventDefault(); step(-1); }
    else if (k === "Home") go(0);
    else if (k === "End") go(slides.length - 1);
    else if (k === "f" || k === "F") toggleFs();
  });

  /* touch swipe */
  let tx = null, ty = null;
  viewport.addEventListener("touchstart", (e) => { tx = e.touches[0].clientX; ty = e.touches[0].clientY; }, { passive: true });
  viewport.addEventListener("touchend", (e) => {
    if (tx == null) return;
    const dx = e.changedTouches[0].clientX - tx, dy = e.changedTouches[0].clientY - ty;
    if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5) step(dx < 0 ? 1 : -1);
    tx = ty = null;
  });

  /* fullscreen */
  function toggleFs() {
    if (!document.fullscreenElement) (document.documentElement.requestFullscreen || function () {}).call(document.documentElement);
    else document.exitFullscreen();
  }
  btnFs.addEventListener("click", toggleFs);
  document.addEventListener("fullscreenchange", fit);

  /* show controls on mouse move */
  let uiT;
  document.addEventListener("mousemove", () => { document.body.classList.add("show-ui"); clearTimeout(uiT); uiT = setTimeout(() => document.body.classList.remove("show-ui"), 2000); });

  /* reduced-motion change at runtime → show final state */
  mqReduce.addEventListener && mqReduce.addEventListener("change", () => { if (reduced() && slides[current]) { cancelAll(); finalize(slides[current]); slides[current].tiles && slides[current].tiles.final(); } });

  go(indexFromHash(), true);
})();
