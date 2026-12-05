/* =========================================================================
   MISSION — slide 18 · Capabilities: living polygon scheme (task 03.12)
   • Straight lines float back and forth (reference 3): the corners drift by ~12–22 px in slow,
    independent loops and the straight lines follow them, changing their angles.
  • [M] stays fixed in the centre; each text block is attached to its corner (data-node)
     and follows it at 40 %, so the text moves minimally.
  • Hover: a text block is smoothly pushed away from the pointer (up to 46 px); its corner and lines
    follow it, and everything eases back when the pointer moves away.
   • Only the Figma lines are drawn — no extra lines and no fills: the lines of each face of the scheme
     brighten in turn, softly. No floating background points.
   • Purple impulses run from the text blocks along the lines to [M]; on arrival [M] (staying white)
    gives a catch pulse (+9 %) with a soft glow behind it.
   Geometry = Figma vector 117:3382 (grey web), in slide pixels. The static blue arrows are hidden in
   the layout (group 232:292), so only the moving impulses are blue.
   Loaded BEFORE deck.js (listens to slide:enter / slide:leave).
   ========================================================================= */
(function () {
  const W = 1920, H = 1080, BLUE = "72,73,255";
  const REVEAL_AT = 1400, REVEAL_DUR = 1300, PULSE_AT = 2900, PULSE_EVERY = 650, SPEED = 0.28; // px per ms — calm, slow flow of impulses

  /* corners of the scheme (index 1 = [M], fixed) */
  const BASE = [[374.3,285],[960,615.5],[960,400],[1401.2,315.6],[1249.2,566.2],[552.9,670.8],[327.3,550.2],[854.5,889],[288.3,844.7],[1470.3,855.7]];
  const EDGES = [[0,1],[1,2],[1,3],[1,4],[1,5],[1,6],[1,7],[7,8],[8,5],[6,5],[1,9],[4,7],[2,3],[4,3],[2,0],[0,6],[4,9],[7,9]];
  /* impulse routes: block corner → [M] (Robots go via Components) */
  const ROUTES = { 0:[0,1], 2:[2,1], 3:[3,1], 4:[4,1], 5:[5,1], 6:[6,1], 7:[7,1], 8:[8,5,1], 9:[9,1] };
  const SOURCES = Object.keys(ROUTES).map(Number);
  const BLOCK_FOLLOW = .4;   // text blocks follow their corner by 40 % — they stay attached but move minimally

  /* corners float back and forth like the reference plexus (px); [M] does not move */
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const DRIFT = BASE.map((_, i) => i === 1 ? null : { ax: 14 + rnd()*8, ay: 12 + rnd()*8, wx: .0006 + rnd()*.0004, wy: .00055 + rnd()*.0004, px: rnd()*6.28, py: rnd()*6.28 });

  /* lines stay straight (no joints): they only follow their floating corners */
  const BENDS = EDGES.map(() => []);

  /* faces of the scheme: every triangle closed by its own lines */
  const ADJ = BASE.map(() => new Set()); EDGES.forEach(([a, b]) => { ADJ[a].add(b); ADJ[b].add(a); });
  const FACES = [];
  for (let i = 0; i < BASE.length; i++) for (const j of ADJ[i]) if (j > i) for (const m of ADJ[j]) if (m > j && ADJ[i].has(m))
    FACES.push({ v: [i, j, m], per: 4200 + rnd()*3800, ph: rnd()*6.28 });
  FACES.push({ v: [1, 5, 8, 7], per: 5200, ph: rnd()*6.28 });             // the four-sided face Components–Robots–New platforms
  const EDGE_FACES = EDGES.map(([a, b]) => FACES.filter((f) => f.v.includes(a) && f.v.includes(b)));
  const flash = (now, per, ph, sharp) => Math.pow(Math.max(0, Math.sin(now / per * 6.283 + ph)), sharp);

  let cv, ctx, blocks = [], raf = 0, t0 = 0, reduced = false, pulses = [], nextPulse = 0, glow = 0, k = 1;
  /* hover: a text block is pushed away from the pointer (its corner and lines go with it) */
  const PUSH = 46, REACH = 90;                 // max push, px; how far around the block the pointer acts
  let vt = 0, last = 0, speed = 1, mMain, env = 0, cursor = null;

  function size() {
    const r = cv.getBoundingClientRect();
    k = Math.max(1, Math.min(2, (r.width / W) * (window.devicePixelRatio || 1)));
    cv.width = Math.round(W * k); cv.height = Math.round(H * k);
  }

  const ease = (x) => x < 0 ? 0 : x > 1 ? 1 : 1 - Math.pow(1 - x, 3);

  function posAt(t) {
    return BASE.map((p, i) => {
      const d = DRIFT[i]; if (!d || reduced) return [p[0], p[1]];
      return [p[0] + Math.sin(t*d.wx + d.px)*d.ax, p[1] + Math.cos(t*d.wy + d.py)*d.ay];
    });
  }

  /* current polyline of every edge (ends on the corners, bent joints in between) */
  function polylines(P, now) {
    return EDGES.map(([a, b], e) => {
      const A = P[a], B = P[b], dx = B[0]-A[0], dy = B[1]-A[1], L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L;
      const pts = [A];
      BENDS[e].forEach((j) => {
        const sn = reduced ? 0 : Math.sin(now*j.wn + j.pn) * j.an, st = reduced ? 0 : Math.sin(now*j.wt + j.pt) * j.at / L;
        const u = j.t + st;
        pts.push([A[0] + dx*u + nx*sn, A[1] + dy*u + ny*sn]);
      });
      pts.push(B);
      return pts;
    });
  }
  const EIDX = new Map(EDGES.map(([a, b], i) => [a + "-" + b, i]));
  function path(LN, a, b) {                                              // polyline from corner a to corner b
    const i = EIDX.get(a + "-" + b); if (i !== undefined) return LN[i];
    return LN[EIDX.get(b + "-" + a)].slice().reverse();
  }
  function partial(pts, u) {                                             // first fraction u of a polyline (by length)
    const L = routeLen(pts), out = [pts[0]]; let s = L * u;
    for (let i = 1; i < pts.length; i++) {
      const l = Math.hypot(pts[i][0]-pts[i-1][0], pts[i][1]-pts[i-1][1]);
      if (s <= l) { const f = s / (l || 1); out.push([pts[i-1][0] + (pts[i][0]-pts[i-1][0])*f, pts[i-1][1] + (pts[i][1]-pts[i-1][1])*f]); return out; }
      out.push(pts[i]); s -= l;
    }
    return out;
  }
  function stroke(pts) { ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.stroke(); }

  function routeLen(pts) { let L = 0; for (let i = 1; i < pts.length; i++) L += Math.hypot(pts[i][0]-pts[i-1][0], pts[i][1]-pts[i-1][1]); return L; }
  function along(pts, s) {
    for (let i = 1; i < pts.length; i++) {
      const a = pts[i-1], b = pts[i], l = Math.hypot(b[0]-a[0], b[1]-a[1]);
      if (s <= l) { const u = s / l; return [a[0] + (b[0]-a[0])*u, a[1] + (b[1]-a[1])*u]; }
      s -= l;
    }
    return pts[pts.length-1];
  }

  function draw(now) {
    const t = now - t0;
    const dt = last ? Math.min(100, now - last) : 0; last = now;
    vt += dt * speed;
    const P = posAt(vt);
    /* repel: ease each block's push towards its target (away from the pointer) */
    if (!reduced) blocks.forEach((b) => {
      let tx = 0, ty = 0;
      if (cursor) {
        const r = b.rect, cx = Math.max(r.x, Math.min(cursor[0], r.x + r.w)), cy = Math.max(r.y, Math.min(cursor[1], r.y + r.h));
        const edge = Math.hypot(cursor[0] - cx, cursor[1] - cy);          // 0 when the pointer is over the block
        if (edge < REACH) {
          let dx = (r.x + r.w/2) - cursor[0], dy = (r.y + r.h/2) - cursor[1]; const d = Math.hypot(dx, dy) || 1;
          const f = 1 - edge / REACH, m = PUSH * f * f * (3 - 2*f);         // smoothstep falloff
          tx = dx / d * m; ty = dy / d * m;
        }
      }
      const e = Math.min(1, dt / 180); b.px += (tx - b.px) * e; b.py += (ty - b.py) * e;
      P[b.n] = [P[b.n][0] + b.px, P[b.n][1] + b.py];                       // the corner (and its lines) follow the block
    });
    const rev = reduced ? 1 : ease((t - REVEAL_AT) / REVEAL_DUR);
    ctx.setTransform(k, 0, 0, k, 0, 0);
    ctx.clearRect(0, 0, W, H);
    if (rev <= 0) { raf = requestAnimationFrame(draw); return; }

    /* each face of the scheme has its own slow rhythm; its lines brighten with it (no fill) */
    const LN = polylines(P, now);
    const lit = FACES.map((f) => (reduced ? .25 : flash(vt, f.per, f.ph, 3)) * rev);
    /* grey polygon web, drawn out from each corner during the reveal; lines brighten with their lit faces */
    ctx.globalAlpha = 1;
    ctx.strokeStyle = "#444"; ctx.lineWidth = 2;
    EDGES.forEach(([a, b], n) => {
      const u = reduced ? 1 : ease((t - REVEAL_AT - n*35) / (REVEAL_DUR*.7));
      if (u <= 0) return;
      const seg = u >= 1 ? LN[n] : partial(LN[n], u);
      stroke(seg);
      const hl = Math.max(0, ...EDGE_FACES[n].map((f) => lit[FACES.indexOf(f)]));
      if (hl > .02) {
        ctx.strokeStyle = `rgba(150,165,255,${.75*hl})`;
        stroke(seg);
        ctx.strokeStyle = "#444";
      }
    });
    /* corner points with a soft halo */
    P.forEach((p, i) => {
      if (i === 1) return;
      const g = ctx.createRadialGradient(p[0], p[1], 0, p[0], p[1], 10);
      g.addColorStop(0, `rgba(225,228,255,${.9*rev})`); g.addColorStop(.35, `rgba(150,160,255,${.45*rev})`); g.addColorStop(1, `rgba(${BLUE},0)`);
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(p[0], p[1], 10, 0, 6.283); ctx.fill();
    });

    /* impulses: block corner → [M] */
    if (!reduced && t > PULSE_AT) {
      if (now >= nextPulse) {
        const src = SOURCES[Math.floor(Math.random()*SOURCES.length)];
        pulses.push({ route: ROUTES[src], born: now });
        nextPulse = now + PULSE_EVERY * (.6 + Math.random()*.8);
      }
      ctx.globalCompositeOperation = "lighter";
      pulses = pulses.filter((pl) => {
        const pts = []; for (let r = 0; r < pl.route.length - 1; r++) path(LN, pl.route[r], pl.route[r+1]).forEach((p, i) => { if (r === 0 || i > 0) pts.push(p); });
        pl.s = (pl.s || 0) + dt * SPEED * speed; const L = routeLen(pts), s = pl.s;
        if (s > L) { glow = 1; return false; }
        for (let q = 9; q >= 0; q--) {                       // fading trail
          const sp = s - q*9; if (sp < 0) continue;
          const [x, y] = along(pts, sp), a = (1 - q/10);
          ctx.fillStyle = `rgba(${BLUE},${.55*a})`;
          ctx.beginPath(); ctx.arc(x, y, 2.2 + 2.6*a, 0, 6.283); ctx.fill();
        }
        const [hx, hy] = along(pts, s);
        const g = ctx.createRadialGradient(hx, hy, 0, hx, hy, 16);
        g.addColorStop(0, "rgba(235,236,255,1)"); g.addColorStop(.25, `rgba(${BLUE},.9)`); g.addColorStop(1, `rgba(${BLUE},0)`);
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(hx, hy, 16, 0, 6.283); ctx.fill();
        return true;
      });
      /* [M] receives the impulse smoothly: a gentle catch pulse (stays white) */
      env += (glow - env) * Math.min(1, dt / 160);                  // eased rise and fall, no jumps
      mMain.style.scale = (1 + .09 * env).toFixed(4);
      /* soft glow behind [M] when an impulse arrives */
      if (glow > .01) {
        const c = P[1], g = ctx.createRadialGradient(c[0], c[1]-6, 20, c[0], c[1]-6, 150);
        g.addColorStop(0, `rgba(${BLUE},${.3*env})`); g.addColorStop(1, `rgba(${BLUE},0)`);
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(c[0], c[1]-6, 150, 0, 6.283); ctx.fill();
        glow *= Math.pow(.5, dt / 380);                                // half-life ≈ 0.4 s
      }
      ctx.globalCompositeOperation = "source-over";
    }

    /* text blocks follow their corners */
    if (!reduced) blocks.forEach(({ el, n, px, py }) => {
      const dx = (P[n][0] - px - BASE[n][0]) * BLOCK_FOLLOW + px, dy = (P[n][1] - py - BASE[n][1]) * BLOCK_FOLLOW + py;
      el.style.translate = `${dx.toFixed(2)}px ${dy.toFixed(2)}px`;
    });

    if (!reduced) raf = requestAnimationFrame(draw);
  }

  function start(isReduced) {
    stop();
    cv = document.getElementById("s18-net"); ctx = cv.getContext("2d");
    blocks = [...document.querySelectorAll(".s18-blk")].map((el) => ({ el, n: +el.dataset.node, px: 0, py: 0,
      rect: { x: el.offsetLeft, y: el.offsetTop, w: el.offsetWidth, h: el.offsetHeight } }));
    mMain = document.querySelector(".s18-m"); mMain.style.scale = "";
    reduced = isReduced; pulses = []; glow = 0; env = 0; vt = performance.now(); last = 0; cursor = null;
    const sec = document.getElementById("capabilities");
    if (!sec.dataset.hoverBound) {
      sec.dataset.hoverBound = "1";
      sec.addEventListener("pointermove", (e) => {
        const r = cv.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * W, y = (e.clientY - r.top) / r.height * H;
        cursor = [x, y];
      });
      sec.addEventListener("pointerleave", () => { cursor = null; });
    }
    size();
    t0 = performance.now(); nextPulse = t0 + PULSE_AT;
    raf = requestAnimationFrame(draw);
  }
  function stop() { cancelAnimationFrame(raf); raf = 0; }

  window.addEventListener("resize", () => { if (cv) { size(); if (reduced) requestAnimationFrame(draw); } });
  window.addEventListener("slide:enter", (e) => { if (e.detail.id === "capabilities") start(!!e.detail.reduced); });
  window.addEventListener("slide:leave", (e) => { if (e.detail.id === "capabilities") stop(); });
})();
