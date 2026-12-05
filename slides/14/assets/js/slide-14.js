/* MISSION slide 14 · Mission Protocol — living dot sphere + systems.
   Sphere: thousands of points in 3D flow from the outer layers into the centre and back, the sphere turns
   slowly, leans towards the cursor and its points move aside around the cursor.
   Systems: one of each, placed as in Figma; they float gently, grow on hover, and their lines follow them
   (from MISSION PROTOCOL towards the centre of the picture). Impulses run from every system into
   MISSION PROTOCOL.
   Loaded before deck.js; listens to "slide:enter" / "slide:leave". Settings: S14_CONFIG in config.js. */
(function () {
  "use strict";
  const ID = "mission-protocol";
  const C = window.S14_CONFIG;
  const slide = document.getElementById(ID);
  if (!slide || !C) return;
  const NS = "http://www.w3.org/2000/svg";
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  const clamp = (v) => Math.max(0, Math.min(1, v));
  const ease = (t) => 1 - Math.pow(1 - t, 3);
  const rnd = (a, b) => a + Math.random() * (b - a);

  /* ---------------- dot sphere ---------------- */
  const S = C.sphere;
  const cv = document.getElementById("s14-sphere");
  const ctx = cv.getContext("2d");
  const N = S.points;
  const ux = new Float32Array(N), uy = new Float32Array(N), uz = new Float32Array(N);
  const ph = new Float32Array(N), sp = new Float32Array(N);
  const randDir = () => { const z = Math.random() * 2 - 1, a = Math.random() * Math.PI * 2, q = Math.sqrt(1 - z * z); return [q * Math.cos(a), q * Math.sin(a), z]; };
  const streams = Array.from({ length: S.streams }, () => {           // a stream = an arc on the surface (a, b orthonormal)
    const a = randDir(); let b = randDir();
    const dot = a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
    b = [b[0] - dot * a[0], b[1] - dot * a[1], b[2] - dot * a[2]];
    const l = Math.hypot(b[0], b[1], b[2]); b = [b[0] / l, b[1] / l, b[2] / l];
    return { a, b };
  });
  for (let i = 0; i < N; i++) {
    let d = randDir(), p0 = Math.random();
    if (Math.random() < S.streamShare) {              // band around a stream direction, moving roughly together
      const st = streams[i % S.streams], th = (Math.random() - .5) * 1.4, ct = Math.cos(th), sn = Math.sin(th), n = 0.035;
      d = [st.a[0] * ct + st.b[0] * sn + (Math.random() - .5) * n, st.a[1] * ct + st.b[1] * sn + (Math.random() - .5) * n, st.a[2] * ct + st.b[2] * sn + (Math.random() - .5) * n];
      const l = Math.hypot(d[0], d[1], d[2]); d = [d[0] / l, d[1] / l, d[2] / l];
    }
    ux[i] = d[0]; uy[i] = d[1]; uz[i] = d[2];
    ph[i] = (p0 + 1) % 1;
    sp[i] = 1 / rnd(S.cycleSec[0], S.cycleSec[1]);
  }
  // additive point buffer at 1× (976×967): many points stay cheap, overlapping points glow like in Figma
  const W = 976, H = 967;
  cv.width = W; cv.height = H;
  const acc = new Float32Array(W * H);
  const img = ctx.createImageData(W, H);
  const px32 = new Uint32Array(img.data.buffer);

  let lastRy = 0;
  const CU = C.cursor || { turn: 0, tilt: 0, follow: 1, reach: 0, push: 0 };
  const cur = { x: -1e4, y: -1e4, on: false, tx: 0, ty: 0, rx: 0, ry: 0, k: 0 };   // cursor in canvas px, smoothed turn
  function drawSphere(tSec, form) {
    acc.fill(0);
    cur.rx += (cur.tx - cur.rx) * CU.follow; cur.ry += (cur.ty - cur.ry) * CU.follow; cur.k += ((cur.on ? 1 : 0) - cur.k) * .08;
    const ry = S.spinY * tSec + cur.rx; lastRy = ry;
    const tilt = S.tiltX + cur.ry;
    const _ry = ry, cY = Math.cos(_ry), sY = Math.sin(_ry), cX = Math.cos(tilt), sX = Math.sin(tilt);
    const RE = CU.reach, RE2 = RE * RE, PU = CU.push * cur.k, mx = cur.x, my = cur.y;
    const R = S.r * form, G = S.gain;
    for (let i = 0; i < N; i++) {
      // radius: 1 on the surface, 0 in the centre; most of the time near the surface
      const f = (ph[i] + sp[i] * tSec) % 1;
      const dv = Math.pow(0.5 - 0.5 * Math.cos(2 * Math.PI * f), S.dive);
      const r = 1 - dv;
      // curl around the view axis while diving → curved streaks into the centre
      const tw = S.twist * dv, ct = Math.cos(tw), st = Math.sin(tw);
      let x = (ux[i] * ct - uy[i] * st) * r, y = (ux[i] * st + uy[i] * ct) * r, z = uz[i] * r;
      // global rotation (spin around Y, fixed tilt around X)
      const x1 = x * cY + z * sY, z1 = -x * sY + z * cY;
      const y2 = y * cX - z1 * sX, z2 = y * sX + z1 * cX;
      const k = S.focal / (S.focal - z2 * R);
      let fx = S.cx + x1 * R * k, fy = S.cy + y2 * R * k;
      if (PU > .05) {                                  // points move aside around the cursor
        const ddx = fx - mx, ddy = fy - my, d2 = ddx * ddx + ddy * ddy;
        if (d2 < RE2 && d2 > 1e-4) { const d = Math.sqrt(d2), f = (1 - d / RE); const m = PU * f * f / d; fx += ddx * m; fy += ddy * m; }
      }
      const qx = fx | 0, qy = fy | 0;
      if (qx < 0 || qy < 0 || qx >= W || qy >= H) continue;
      acc[qy * W + qx] += G * (0.4 + 0.6 * (z2 + 1) / 2);
    }
    for (let j = 0; j < acc.length; j++) {
      const v = acc[j];
      if (v === 0) { px32[j] = 0; continue; }
      const c = v > 255 ? 255 : v | 0;
      px32[j] = (c << 24) | 0x00ffffff;      // white, brightness in alpha (little-endian RGBA)
    }
    ctx.putImageData(img, 0, 0);
  }

  /* ---------------- systems ---------------- */
  const core = document.getElementById("s14-core");
  const nodesEl = document.getElementById("s14-nodes");
  const linksEl = document.getElementById("s14-links");
  const scheme = document.getElementById("s14-scheme");
  const LBL = 21.8, I = C.intro, F = C.float, P = C.pulse;
  function rectExit(cx, cy, hw, hh, tx, ty) {               // where the ray centre → target leaves a box
    const dx = tx - cx, dy = ty - cy;
    const k = Math.min(hw / Math.max(Math.abs(dx), 1e-6), hh / Math.max(Math.abs(dy), 1e-6));
    return [cx + dx * Math.min(1, k), cy + dy * Math.min(1, k)];
  }
  const nodes = C.nodes.map((n, i) => {
    const el = document.createElement("div");
    el.className = "s14-node";
    el.style.left = n.x + "px"; el.style.top = n.y + "px";
    el.style.transformOrigin = `${n.w / 2}px ${LBL + n.h / 2}px`;
    el.innerHTML = `<div class="lbl"><span></span></div><div class="pic" style="width:${n.w}px;height:${n.h}px"><img src="assets/img/nodes/${n.img}.jpg" alt=""><i class="frame"></i></div>`;
    el.querySelector("span").textContent = n.label;
    nodesEl.appendChild(el);
    const line = document.createElementNS(NS, "line"); line.setAttribute("class", "s14-link");
    linksEl.appendChild(line);
    const o = { ...n, i, el, line, pcx: n.x + n.w / 2, pcy: n.y + LBL + n.h / 2, hover: 0, hv: 0, ph: Math.random() * 6.28, ph2: Math.random() * 6.28,
      cur: [n.x + n.w / 2, n.y + LBL + n.h / 2], sc: 1, pulses: [], next: 0 };
    el.addEventListener("pointerenter", () => { o.hover = 1; });
    el.addEventListener("pointerleave", () => { o.hover = 0; });
    return o;
  });

  /* impulses — same as slide 18: a bright head (radial glow) with a fading trail of dots, drawn on a canvas
     with additive blending, running at a calm constant speed from the picture along the line into the core */
  const pcv = document.getElementById("s14-pulses"), pctx = pcv.getContext("2d");
  const BLUE = "72,73,255", SPEED = 0.28;                       // px per ms (slide 18)
  function spawnPulse(n, now) { n.pulses.push({ s: 0, last: now }); }
  let coreKick = 0;

  /* geometry of a node this frame: drift + breathing + hover zoom; its line runs from the Figma inner end
     towards the centre of the picture (drawn under the picture, so it seems to come out of it) */
  function place(n, tt) {
    n.hv += (n.hover - n.hv) * .15;
    const dx = Math.sin(tt * .00065 + n.ph) * F.amp, dy = Math.cos(tt * .00055 + n.ph2) * F.amp;
    n.sc = (1 + Math.sin(tt * .0009 + n.ph) * F.scaleAmp) * (1 + (F.hoverScale - 1) * n.hv);
    n.el.style.transform = `translate(${dx.toFixed(2)}px, ${dy.toFixed(2)}px) scale(${n.sc.toFixed(4)})`;
    n.el.style.zIndex = n.hv > .02 ? 5 : "";
    n.cur = [n.pcx + dx, n.pcy + dy];
    n.line.setAttribute("x1", n.core[0]); n.line.setAttribute("y1", n.core[1]);
    n.line.setAttribute("x2", n.cur[0].toFixed(1)); n.line.setAttribute("y2", n.cur[1].toFixed(1));
    // visible start of the line = edge of the (scaled) picture + label box
    const boxCy = n.cur[1] - LBL / 2, hw = n.w / 2 * n.sc, hh = (n.h + LBL) / 2 * n.sc;
    n.edge = rectExit(n.cur[0], boxCy, hw, hh, n.core[0], n.core[1]);
  }
  function runPulses(n, now) {
    const ex = n.edge[0], ey = n.edge[1], L = Math.hypot(n.core[0] - ex, n.core[1] - ey) || 1, ux = (n.core[0] - ex) / L, uy = (n.core[1] - ey) / L;
    for (let k = n.pulses.length - 1; k >= 0; k--) {
      const p = n.pulses[k];
      p.s += Math.min(50, now - p.last) * SPEED; p.last = now;
      if (p.s > L) { n.pulses.splice(k, 1); continue; }
      for (let q = 9; q >= 0; q--) {                              // fading trail
        const sp = p.s - q * 9; if (sp < 0) continue;
        const a = 1 - q / 10;
        pctx.fillStyle = `rgba(${BLUE},${.55 * a})`;
        pctx.beginPath(); pctx.arc(ex + ux * sp, ey + uy * sp, 2.2 + 2.6 * a, 0, 6.283); pctx.fill();
      }
      const hx = ex + ux * p.s, hy = ey + uy * p.s, g = pctx.createRadialGradient(hx, hy, 0, hx, hy, 16);
      g.addColorStop(0, "rgba(235,236,255,1)"); g.addColorStop(.25, `rgba(${BLUE},.9)`); g.addColorStop(1, `rgba(${BLUE},0)`);
      pctx.fillStyle = g; pctx.beginPath(); pctx.arc(hx, hy, 16, 0, 6.283); pctx.fill();
    }
  }

  let raf = null, t0 = 0, active = false;
  function frame(now) {
    const t = now - t0;
    drawSphere(t / 1000, ease(clamp((t - S.formAt) / S.formMs)));
    core.style.opacity = ease(clamp((t - I.coreAt) / 500));
    pctx.clearRect(0, 0, 1920, 1080); pctx.globalCompositeOperation = "lighter";
    nodes.forEach((n) => {
      const tn = t - I.nodesAt - n.i * I.stagger;
      place(n, t);
      const lp = ease(clamp(tn / I.lineMs));                    // line shoots out from MISSION PROTOCOL
      const L = Math.hypot(n.edge[0] - n.core[0], n.edge[1] - n.core[1]), full = Math.hypot(n.cur[0] - n.core[0], n.cur[1] - n.core[1]);
      if (lp < 1) { n.line.style.strokeDasharray = `${(L * lp).toFixed(1)} ${full + 10}`; n.line.style.opacity = tn > 0 ? 1 : 0; }
      else if (n.line.style.strokeDasharray) { n.line.style.strokeDasharray = ""; n.line.style.opacity = 1; }
      n.el.style.opacity = clamp((tn - I.lineMs * .6) / I.nodeFadeMs);
      if (tn > I.lineMs + I.nodeFadeMs) {
        if (!n.next) n.next = now + rnd(0, P.every[0]);
        if (now > n.next) { spawnPulse(n, now); n.next = now + rnd(P.every[0], P.every[1]); }
      }
      runPulses(n, now);
    });
    if (active) raf = requestAnimationFrame(frame);
  }

  /* cursor: the sphere leans towards it, points move aside */
  function onMove(e) {
    const r = cv.getBoundingClientRect(); if (!r.width) return;
    cur.x = (e.clientX - r.left) * (W / r.width); cur.y = (e.clientY - r.top) * (H / r.height);
    const nx = (cur.x - S.cx) / S.r, ny = (cur.y - S.cy) / S.r, inside = Math.hypot(nx, ny) < 1.25;
    cur.on = inside;
    cur.tx = inside ? Math.max(-1, Math.min(1, nx)) * CU.turn : 0; cur.ty = inside ? Math.max(-1, Math.min(1, ny)) * -CU.tilt : 0;
  }
  function onLeave() { cur.on = false; cur.tx = 0; cur.ty = 0; }
  slide.addEventListener("pointermove", onMove);
  slide.addEventListener("pointerleave", onLeave);

  function finalState() {
    drawSphere(0, 1); pctx.clearRect(0, 0, 1920, 1080);
    core.style.opacity = 1; core.style.transform = "translateX(-50%)";
    nodes.forEach((n) => {
      n.pulses = []; n.next = 0; n.hv = n.hover = 0;
      n.el.style.transform = ""; n.el.style.opacity = 1; n.cur = [n.pcx, n.pcy];
      n.line.setAttribute("x1", n.core[0]); n.line.setAttribute("y1", n.core[1]); n.line.setAttribute("x2", n.pcx); n.line.setAttribute("y2", n.pcy);
      n.line.style.strokeDasharray = ""; n.line.style.opacity = 1;
    });
  }
  function stop() { active = false; cancelAnimationFrame(raf); }

  window.addEventListener("slide:enter", (e) => {
    if (e.detail.id !== ID) return;
    stop(); finalState();
    if (mq.matches) return;
    nodes.forEach((n) => { n.el.style.opacity = 0; n.line.style.opacity = 0; });
    active = true; t0 = performance.now(); raf = requestAnimationFrame(frame);
  });
  window.addEventListener("slide:leave", (e) => { if (e.detail.id === ID) stop(); });
  mq.addEventListener && mq.addEventListener("change", () => { if (mq.matches) { stop(); finalState(); } });
  finalState();
})();
