/* MISSION slide 15 · Mission AI — background video with particle break-up under the cursor.
   (The first version of the effect, restored 04.12.)
   • The LiDAR flyover video (slowed down ×3 in the file, 5 s → 15 s) starts when the slide opens, fades in
     (deck timeline, data-a="bg") and loops: after the last frame it simply starts again.
   • The video is drawn into a canvas every frame. Where the cursor passes, the picture breaks up into
     fine particles that fly apart; when the cursor moves on, they drift back and the picture reassembles.
   • The particles take their colours by reading the video's pixels. When the HTML is opened straight from
     disk (file://) the browser forbids that; then the effect switches itself off and only the video plays.
   Loaded before deck.js; listens to slide:enter / slide:leave. */
(function () {
  "use strict";
  const ID = "mission-ai";
  const W = 1920, H = 1080;
  const CELL = 5;                                  // particle grid step, px (fine particles)
  const GW = W / CELL | 0, GH = H / CELL | 0;
  const REACH = 120;                               // cursor radius, px
  const FLY = 70;                                  // how far particles fly at full strength, px
  const DECAY = 0.955;                             // per frame: how fast the picture reassembles (~1 s)
  const SIZE = 2.2;                                // particle size, px

  let vid, cv, ctx, sc, sctx, raf = 0, active = false, reduced = false;
  let canRead = true;                              // false once the browser refuses to give pixels (file://)
  const E = new Float32Array(GW * GH);             // break-up strength per cell (0 = intact)
  const DX = new Float32Array(GW * GH), DY = new Float32Array(GW * GH);   // flight direction per cell
  const RND = new Float32Array(GW * GH);           // per-cell randomness (speed, wobble)
  for (let i = 0; i < RND.length; i++) RND[i] = Math.random();
  const live = new Set();                           // cells currently broken up
  const cur = { x: -1e4, y: -1e4, on: false, px: -1e4, py: -1e4 };

  function hit() {
    if (!cur.on || !canRead) return;
    // also cover the path since the last frame, so fast moves leave a continuous trail
    const steps = Math.max(1, Math.ceil(Math.hypot(cur.x - cur.px, cur.y - cur.py) / (REACH * .4)));
    for (let s = 1; s <= steps; s++) {
      const mx = cur.px < -1e3 ? cur.x : cur.px + (cur.x - cur.px) * s / steps;
      const my = cur.py < -1e3 ? cur.y : cur.py + (cur.y - cur.py) * s / steps;
      const r = REACH / CELL, cx = mx / CELL, cy = my / CELL;
      const x0 = Math.max(0, cx - r | 0), x1 = Math.min(GW - 1, cx + r | 0), y0 = Math.max(0, cy - r | 0), y1 = Math.min(GH - 1, cy + r | 0);
      for (let gy = y0; gy <= y1; gy++) for (let gx = x0; gx <= x1; gx++) {
        const dx = gx + .5 - cx, dy = gy + .5 - cy, d = Math.hypot(dx, dy) / r;
        if (d >= 1) continue;
        const i = gy * GW + gx, f = Math.pow(1 - d, 1.3);
        if (f > E[i]) {
          const a = Math.atan2(dy, dx) + (RND[i] - .5) * 1.2, k = d < .02 ? 0 : 1;
          DX[i] = k ? Math.cos(a) : Math.cos(RND[i] * 6.28); DY[i] = (k ? Math.sin(a) : Math.sin(RND[i] * 6.28)) - .25;   // apart, slightly upwards
          E[i] = f; live.add(i);
        }
      }
    }
    cur.px = cur.x; cur.py = cur.y;
  }

  function draw(now) {
    ctx.globalCompositeOperation = "source-over"; ctx.globalAlpha = 1;
    if (vid.readyState >= 2) ctx.drawImage(vid, 0, 0, W, H);
    if (!live.size || !canRead) return;
    sctx.drawImage(cv, 0, 0, GW, GH);              // one colour sample per cell (taken before the break-up is drawn)
    let px;
    try { px = sctx.getImageData(0, 0, GW, GH).data; }
    catch (err) { canRead = false; E.fill(0); live.clear(); return; }   // opened from disk: effect off, video keeps playing
    // 1) hollow out the broken areas of the picture
    ctx.fillStyle = "#05060f";
    live.forEach((i) => {
      const e = E[i]; if (e < .02) return;
      ctx.globalAlpha = Math.min(1, e * 2.2);
      ctx.fillRect((i % GW) * CELL, (i / GW | 0) * CELL, CELL, CELL);
    });
    // 2) the particles: the same colours, flown apart, with a little shimmer
    ctx.globalCompositeOperation = "lighter";
    const t = now * .002;
    live.forEach((i) => {
      const e = E[i];
      if (e < .01) { E[i] = 0; live.delete(i); return; }
      const o = i * 4, r = px[o], g = px[o + 1], b = px[o + 2];
      if (r + g + b > 60) {
        const sp = FLY * (.55 + RND[i] * .9) * Math.pow(e, 1.15);
        const x = (i % GW) * CELL + CELL / 2 + DX[i] * sp + Math.sin(t + RND[i] * 40) * 2.5 * e;
        const y = (i / GW | 0) * CELL + CELL / 2 + DY[i] * sp + Math.cos(t * 1.3 + RND[i] * 40) * 2.5 * e;
        ctx.globalAlpha = Math.min(1, .35 + e) * .95;
        ctx.fillStyle = `rgb(${Math.min(255, r * 1.35 + 20) | 0},${Math.min(255, g * 1.35 + 20) | 0},${Math.min(255, b * 1.35 + 30) | 0})`;
        const s = SIZE * (.7 + RND[i] * .6);
        ctx.fillRect(x - s / 2, y - s / 2, s, s);
      }
      E[i] = e * DECAY;
    });
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = "source-over";
  }

  function frame(now) {
    try { hit(); draw(now); } catch (err) { /* never let one bad frame stop the background */ }
    if (active) raf = requestAnimationFrame(frame);
  }

  function onMove(e) {
    const r = cv.getBoundingClientRect(); if (!r.width) return;
    cur.x = (e.clientX - r.left) * (W / r.width); cur.y = (e.clientY - r.top) * (H / r.height);
    if (!cur.on) { cur.px = cur.x; cur.py = cur.y; }
    cur.on = cur.x >= 0 && cur.y >= 0 && cur.x <= W && cur.y <= H;
  }
  function onLeave() { cur.on = false; cur.px = cur.py = -1e4; }

  function start(isReduced) {
    reduced = isReduced; E.fill(0); live.clear(); onLeave();
    cancelAnimationFrame(raf); active = true;
    if (reduced) {                                  // still frame, no particles
      vid.pause();
      const show = () => { try { vid.currentTime = Math.max(0, (vid.duration || 10) - .05); } catch (e) {} };
      vid.readyState >= 1 ? show() : vid.addEventListener("loadedmetadata", show, { once: true });
      vid.addEventListener("seeked", () => draw(0), { once: true });
      active = false; return;
    }
    try { vid.currentTime = 0; } catch (e) {}
    const p = vid.play(); if (p && p.catch) p.catch(() => {});
    raf = requestAnimationFrame(frame);
  }
  function stop() { active = false; cancelAnimationFrame(raf); vid && vid.pause(); }

  function init() {
    vid = document.getElementById("s15-vid"); cv = document.getElementById("s15-cv");
    if (!vid || !cv) return;
    ctx = cv.getContext("2d");
    sc = document.createElement("canvas"); sc.width = GW; sc.height = GH;
    sctx = sc.getContext("2d", { willReadFrequently: true });
    vid.loop = true; vid.muted = true;
    const slide = document.getElementById(ID) || document;
    slide.addEventListener("pointermove", onMove);
    slide.addEventListener("pointerleave", onLeave);
    vid.addEventListener("loadeddata", () => { if (!active) draw(0); });
  }

  init();                                          // scripts sit at the end of <body>: the elements already exist
  window.addEventListener("slide:enter", (e) => { if (e.detail.id === ID && vid) start(!!e.detail.reduced); });
  window.addEventListener("slide:leave", (e) => { if (e.detail.id === ID && vid) stop(); });
})();
