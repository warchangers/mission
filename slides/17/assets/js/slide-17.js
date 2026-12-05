/* =========================================================================
   MISSION — slide 17 · 3D map you can rotate (task 03.12)
   The map is a plane in 3D, seen at an angle like the "UAV Search" reference, with a lit rocky relief
   and a fine wireframe (WebGL) under the markings (the markings themselves are unchanged). The relief follows the
   real terrain of the area (see heightAt). Drag with the mouse
   (or a finger) to rotate it: left/right turns the map, up/down changes the tilt. On release it keeps
   a little inertia; when idle it sways slowly like a drone camera. The yellow sensors and all labels
   stand vertical (perpendicular to the ground, turned towards the viewer) when the camera is low and
   lie flat on the map when it looks from above; ping rings, zone and lines stay on the ground. Double-click returns to the start view.
   Loaded BEFORE deck.js (listens to slide:enter / slide:leave).
   ========================================================================= */
(function () {
  const HOME = { rx: 38, rz: -14, s: 1.15 };          // start 3D view: tilt, turn, scale
  const VIEW2 = { rx: 46, rz: -2, s: 1.36, delay: 3, dur: 2.6 };   // 3 s after entry the camera moves smoothly to this view and stays there (client ref 05.12)
  let sc = HOME.s, v2 = false;
  const RX_MIN = 0, RX_MAX = 55;
  const STAND_FROM = 12, STAND_TO = 34;   // tilt (deg): below 12° labels lie on the map, above 34° they stand fully
  let cams = [], pins = [], labels = [], panel, cv, kpx = 1, raf = 0, reduced = false;
  let rx = HOME.rx, rz = HOME.rz, vx = 0, vz = 0, drag = null, homing = false, t0 = 0;

  /* ---- 3D relief (reference: UAV search): lit rocky terrain with a fine wireframe, rendered in WebGL
     with exactly the same camera maths as the CSS planes, so the markings sit on it ---- */
  const PW = 1011, PH = 1080, OX = PW * .5, OY = PH * .52;          // plane size, transform-origin of .s17-cam
  const PD = 1400, POX = PW * .5, POY = PH * .30;                   // perspective of .s17-world
  const NX = 84, NY = 90, HMAX = 250;   // cells over the map itself (≈12 px) → visible sharp facets
  const EXT = 1700, CELL = 20;                                      // the relief also continues beyond the map (frame always filled)
  const GX0 = -EXT, GY0 = -EXT, GNX = Math.round((PW + 2*EXT) / CELL), GNY = Math.round((PH + 2*EXT) / CELL);                             // mesh resolution, max height (px)
  const REVEAL_AT = 0, REVEAL_DUR = 600;     // relief is there from the first frame (fades in with the map)
  const hash = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
  const sm = (t) => t * t * (3 - 2 * t);
  function vnoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    const u = sm(xf), v = sm(yf);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  /* Real relief of this part of the map (Google Maps terrain): flat Podlasie & Polesie lowlands in the
     north, the gentle Lublin Upland around Lublin, the Roztocze ridge running south-east from Lublin
     towards Lviv, the Volhynian and Podolian uplands on the Ukrainian side, and the Carpathians
     (Beskids, Bieszczady, Ukrainian Carpathians) along the southern edge. Panel coordinates, px. */
  const g2 = (x, y, cx, cy, sx, sy) => Math.exp(-(((x - cx) / sx) ** 2 + ((y - cy) / sy) ** 2));
  function segDist(x, y, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay, t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy)));
    return Math.hypot(x - ax - dx * t, y - ay - dy * t);
  }
  const fbm = (x, y, f, oct) => { let n = 0, amp = 1, tot = 0; for (let o = 0; o < oct; o++) { n += vnoise(x * f + 3.1, y * f + 7.7) * amp; tot += amp; amp *= .5; f *= 2; } return n / tot; };
  const ridged = (x, y) => { let n = 0, amp = 1, f = .012, tot = 0; for (let o = 0; o < 5; o++) { const r = 1 - Math.abs(vnoise(x * f + 11, y * f + 5) * 2 - 1); n += r * r * r * amp; tot += amp; amp *= .55; f *= 2.1; } return Math.pow(n / tot, .8); };   // sharp crests
  /* northern foot of the Carpathians: follows the Polish–Slovak border on the map, then turns into
     Ukraine south of Przemyśl and Lviv (panel px) */
  const CARP = [[0,740],[100,800],[200,830],[330,820],[430,840],[490,880],[600,960],[800,1000],[1011,1030]];
  const carpY = (x) => { for (let i = 1; i < CARP.length; i++) if (x <= CARP[i][0]) { const [x0,y0] = CARP[i-1], [x1,y1] = CARP[i]; return y0 + (y1-y0) * (x-x0) / (x1-x0); } return CARP[CARP.length-1][1]; };
  /* heights relative to the Carpathians (≈ 1200 m = 1): lowlands ≈ 150 m, Lublin Upland ≈ 250 m,
     Roztocze ≈ 350 m, Volhynian Upland ≈ 250 m, Lviv / Podolian hills ≈ 400 m */
  function heightAt(x, y, soft) {
    const R = soft ? (u, v) => fbm(u, v, .009, 3) : ridged;                                // soft = rounded hills, no sharp crests
    let h = .02 * fbm(x, y, .014, 4) + .035 * (soft ? fbm(x * 2.4 + 300, y * 2.4 + 200, .009, 3) : ridged(x * 2.4 + 300, y * 2.4 + 200));  // slight unevenness everywhere
    h += .14 * g2(x, y, 300, 620, 200, 120) * (.55 + .6 * fbm(x, y, .022, 3));            // Lublin Upland (around Lublin)
    h += .24 * Math.exp(-((segDist(x, y, 190, 640, 640, 870) / 38) ** 2)) * (.45 + .8 * R(x * 1.6, y * 1.6));  // Roztocze: Kraśnik → Zamość → Lviv
    h += .10 * g2(x, y, 800, 620, 220, 130) * (.55 + .6 * fbm(x, y, .022, 3));            // Volhynian Upland (Ukraine)
    h += .22 * g2(x, y, 690, 905, 200, 80) * (.55 + .6 * fbm(x, y, .028, 3));             // Lviv / Podolian hills
    const d = y - carpY(x), foot = Math.max(0, Math.min(1, (d + 30) / 170));
    const svk = Math.max(0, Math.min(1, (y - lerpTab(PL_S, x)) / 60 + .5)) * Math.max(0, Math.min(1, (520 - x) / 60));   // Slovakia corner (south-west)
    h += foot * foot * (3 - 2 * foot) * (.18 + .62 * R(x, y)) * (1 - .6 * svk);              // Carpathians — sharp crests, much lower in the Slovak corner
    return h;
  }


  /* Poland on the map: west of the border with Belarus/Ukraine and north of the border with Slovakia.
     (used to find the Slovak corner, where the Carpathians are kept much lower). */
  const PL_E = [[0,570],[129,570],[258,605],[390,563],[549,597],[649,615],[744,513],[895,485],[960,500],[1080,520]];   // [y, x] of the eastern border
  const PL_S = [[0,790],[100,870],[200,900],[330,885],[430,905],[490,945],[1011,1300]];                         // [x, y] of the southern border
  const lerpTab = (tab, v) => { for (let i = 1; i < tab.length; i++) if (v <= tab[i][0]) { const [a0,b0] = tab[i-1], [a1,b1] = tab[i]; return b0 + (b1-b0) * (v-a0) / (a1-a0); } return tab[tab.length-1][1]; };
  function inPoland(x, y) {
    const inE = Math.max(0, Math.min(1, (lerpTab(PL_E, y) - x) / 40 + .5));   // 1 = west of the eastern border
    const inS = Math.max(0, Math.min(1, (lerpTab(PL_S, x) - y) / 40 + .5));   // 1 = north of the southern border
    return inE * inS;
  }
  const reliefAt = (x, y) => heightAt(x, y, false);   // all mountains sharp

  let gl = null, prog, uni = {}, nIdx = 0, tvao = null;
  function sizeCanvas() {
    if (!cv) return;
    const r = panel.getBoundingClientRect();
    kpx = Math.max(.75, Math.min(1.5, (r.width / PW) * (window.devicePixelRatio || 1)));   // capped: relief detail stays sharp, fill cost drops
    cv.width = Math.round(PW * kpx); cv.height = Math.round(PH * kpx);
    if (gl) gl.viewport(0, 0, cv.width, cv.height);
  }
  const VS = `#version 300 es
  in vec2 aP; in float aH; in vec3 aN;
  uniform float uCx, uSx, uCz, uSz, uS, uPD; uniform vec2 uO, uPO, uSize;
  out vec2 vP; out float vH; out vec3 vN;
  void main(){
    float x = aP.x - uO.x, y = aP.y - uO.y, z = aH;
    float x1 = x*uCz - y*uSz, y1 = x*uSz + y*uCz;                 // rotateZ
    float y2 = y1*uCx - z*uSx, z2 = y1*uSx + z*uCx;               // rotateX
    vec2 S = uO + vec2(x1, y2) * uS;                               // scale
    float w = (uPD - z2) / uPD;                                    // perspective as a homogeneous w → the GPU clips what is behind the camera
    vec2 c0 = vec2(uPO.x / uSize.x * 2.0 - 1.0, 1.0 - uPO.y / uSize.y * 2.0);
    vec2 d = (S - uPO) * vec2(2.0 / uSize.x, -2.0 / uSize.y);
    gl_Position = vec4(c0 * w + d, -z2 / 4000.0 * w, w);
    vP = aP; vH = aH; vN = aN;
  }`;
  const FS = `#version 300 es
  precision highp float;
  in vec2 vP; in float vH; in vec3 vN;
  uniform float uA, uHmax; out vec4 o;
  uniform sampler2D uNoise;                                        /* rock texture baked once into a tileable texture (was computed per pixel) */
  void main(){
    vec3 Pp = vec3(vP, vH);
    vec3 N = normalize(cross(dFdx(Pp), dFdy(Pp)));
    if (N.z < 0.0) N = -N;
    vec3 L = normalize(vec3(-.55, -.65, .7));                      // light from the north-west, above
    float diff = max(dot(N, L), 0.0);
    diff = pow(diff, 1.25);                                         // crisper light / shadow split
    float rel = clamp(vH / uHmax, 0.0, 1.0);
    float tex = texture(uNoise, vP * (.045 / 64.0)).r * .55 + texture(uNoise, vP * (.22 / 64.0) + .37).r * .45;   // rock texture
    vec3 rock = mix(vec3(.24, .26, .23), vec3(.66, .66, .62), tex);
    rock = mix(rock, vec3(.83, .84, .86), smoothstep(.55, .95, rel) * .45);   // lighter peaks
    vec3 col = rock * (.18 + 1.05 * diff);
    float cover = smoothstep(.10, .34, rel);                        // plains and low bumps stay the flat map colour, only real hills are shaded
    vec2 g = vP / 11.0, gd = abs(fract(g - .5) - .5) / fwidth(g);
    float line = 1.0 - min(min(gd.x, gd.y), 1.0);                  // fine wireframe over the terrain
    float la = line * (.10 + .42 * rel) * mix(.8, .45 + .7 * diff, smoothstep(.10, .34, rel));
    col = mix(col, vec3(1.0), la);
    float a = clamp(cover * .93 + la, 0.0, 1.0) * uA;
    o = vec4(col * a, a);
  }`;
  function initGL() {
    gl = cv.getContext("webgl2", { premultipliedAlpha: true, antialias: true, alpha: true });
    if (!gl) return false;
    const sh = (t, src) => { const x = gl.createShader(t); gl.shaderSource(x, src); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x)); return x; };
    prog = gl.createProgram(); gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(prog);
    gl.useProgram(prog);
    ["uCx","uSx","uCz","uSz","uS","uPD","uO","uPO","uSize","uA","uHmax"].forEach((n) => { uni[n] = gl.getUniformLocation(prog, n); });

    /* tileable fbm rock texture: 64 lattice cells over 1024 px, 5 octaves (same look as the old per-pixel noise) */
    { const N = 1024, P = 64, data = new Uint8Array(N * N), lat = (o) => { const n = P << o, a = new Float32Array(n * n); for (let i = 0; i < a.length; i++) a[i] = hash(i % n + o * 977, Math.floor(i / n) + o * 131); return a; };
      const L = [0, 1, 2, 3, 4].map(lat);
      for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
        let v = 0, amp = .5;
        for (let o = 0; o < 5; o++) {
          const n = P << o, fx = x / N * n, fy = y / N * n, ix = Math.floor(fx), iy = Math.floor(fy), tx = fx - ix, ty = fy - iy;
          const ux = tx * tx * (3 - 2 * tx), uy = ty * ty * (3 - 2 * ty), g = L[o], x1 = (ix + 1) % n, y1 = (iy + 1) % n;
          v += amp * ((g[iy*n+ix] * (1-ux) + g[iy*n+x1] * ux) * (1-uy) + (g[y1*n+ix] * (1-ux) + g[y1*n+x1] * ux) * uy); amp *= .5;
        }
        data[y * N + x] = Math.max(0, Math.min(255, Math.round(v * 255)));
      }
      const tx = gl.createTexture(); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tx);
      gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, N, N, 0, gl.RED, gl.UNSIGNED_BYTE, data); gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.REPEAT);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.uniform1i(gl.getUniformLocation(prog, "uNoise"), 0); }
    /* mesh: positions, heights, normals */
    const MX = GNX, MY = GNY, W = MX + 1, Hh = MY + 1, pos = new Float32Array(W * Hh * 2), hgt = new Float32Array(W * Hh), nrm = new Float32Array(W * Hh * 3);
    const SX = (PW + 2*EXT) / MX, SY = (PH + 2*EXT) / MY;
    for (let j = 0; j < Hh; j++) for (let i = 0; i < W; i++) {
      const q = j * W + i, x = GX0 + i * SX, y = GY0 + j * SY;
      const edge = sm(Math.min(1, i / 10, (MX - i) / 10, j / 10, (MY - j) / 10));
      pos[q*2] = x; pos[q*2+1] = y; hgt[q] = Math.min(1.15, reliefAt(x, y)) * HMAX * edge;
    }
    const dx = SX, dy = SY;
    for (let j = 0; j < Hh; j++) for (let i = 0; i < W; i++) {
      const q = j * W + i, hl = hgt[j*W + Math.max(0, i-1)], hr = hgt[j*W + Math.min(MX, i+1)], hu = hgt[Math.max(0, j-1)*W + i], hd = hgt[Math.min(MY, j+1)*W + i];
      const nx = -(hr - hl) / (2*dx), ny = -(hd - hu) / (2*dy), l = Math.hypot(nx, ny, 1);
      nrm[q*3] = nx / l; nrm[q*3+1] = ny / l; nrm[q*3+2] = 1 / l;
    }
    const idx = new Uint32Array(MX * MY * 6); let k = 0;
    for (let j = 0; j < MY; j++) for (let i = 0; i < MX; i++) { const a = j*W + i, b = a + 1, c = a + W, d = c + 1; idx.set([a, c, b, b, c, d], k); k += 6; }
    nIdx = idx.length;
    const buf = (loc, data, size) => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW); const L = gl.getAttribLocation(prog, loc); gl.enableVertexAttribArray(L); gl.vertexAttribPointer(L, size, gl.FLOAT, false, 0, 0); };
    const vao = gl.createVertexArray(); gl.bindVertexArray(vao); tvao = vao;
    buf("aP", pos, 2); buf("aH", hgt, 1); buf("aN", nrm, 3);
    const ib = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, idx, gl.STATIC_DRAW);
    gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.uniform2f(uni.uO, OX, OY); gl.uniform2f(uni.uPO, POX, POY); gl.uniform1f(uni.uPD, PD); gl.uniform2f(uni.uSize, PW, PH); gl.uniform1f(uni.uHmax, HMAX);
    gl.viewport(0, 0, cv.width, cv.height);
    try { initWall(); } catch (err) { console.warn("zone wall:", err); }
    gl.bindVertexArray(tvao);
    return true;
  }
  /* ---- the red restricted zone also rises up: a translucent vertical wall along its outline ---- */
  const WALL_H = 125;
  const VS_W = VS.replace("out vec2 vP; out float vH; out vec3 vN;", "out vec2 vP; out float vH; out vec3 vN; out float vT;")
                 .replace("vP = aP; vH = aH; vN = aN;", "vP = aP; vH = aH; vN = aN; vT = aN.x;");
  const FS_W = `#version 300 es
  precision highp float;
  in vec2 vP; in float vH; in vec3 vN; in float vT;
  uniform float uA, uTime; out vec4 o;
  void main(){
    float fade = pow(1.0 - vT, 1.6);                                  // strong at the ground, fading upwards
    float rings = smoothstep(.35, .5, abs(fract(vT * 9.0 - uTime * .35) - .5) * 2.0);   // rising red rings
    float edge = smoothstep(.0, .05, vT) * (1.0 - smoothstep(.0, .03, vT)) ;
    float a = (.16 * fade + .30 * rings * fade + .5 * (1.0 - smoothstep(0.0, .025, vT))) * uA;
    o = vec4(vec3(.898, .282, .302) * a, a);
  }`;
  let wprog, wvao, wuni = {}, wCount = 0;
  function zoneOutline() {
    const el = document.querySelector(".s17-zone .zf"); if (!el) return [];
    const m = /translate\(([-\d.]+)[ ,]+([-\d.]+)\)/.exec(el.getAttribute("transform") || "") || [0, 0, 0];
    const tx = +m[1], ty = +m[2], tok = el.getAttribute("d").match(/[MLHVZmlhvz]|-?[\d.]+(?:e-?\d+)?/g);
    const pts = []; let x = 0, y = 0, cmd = "M", i = 0;
    while (i < tok.length) {
      const t = tok[i];
      if (/[A-Za-z]/.test(t)) { cmd = t; i++; if (cmd === "Z" || cmd === "z") { pts.push(pts[0]); } continue; }
      if (cmd === "M" || cmd === "L") { x = +tok[i]; y = +tok[i+1]; i += 2; }
      else if (cmd === "H") { x = +tok[i]; i++; }
      else if (cmd === "V") { y = +tok[i]; i++; }
      else { i++; continue; }
      pts.push([x + tx, y + ty]);
    }
    return pts;
  }
  function initWall() {
    const sh = (t, src) => { const x = gl.createShader(t); gl.shaderSource(x, src); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x)); return x; };
    wprog = gl.createProgram(); gl.attachShader(wprog, sh(gl.VERTEX_SHADER, VS_W)); gl.attachShader(wprog, sh(gl.FRAGMENT_SHADER, FS_W)); gl.linkProgram(wprog);
    ["uCx","uSx","uCz","uSz","uS","uPD","uO","uPO","uSize","uA","uTime"].forEach((n) => { wuni[n] = gl.getUniformLocation(wprog, n); });
    const P = zoneOutline(); if (P.length < 2) return;
    const pos = [], hgt = [], nrm = [];
    P.forEach(([x, y]) => { pos.push(x, y, x, y); hgt.push(0, WALL_H); nrm.push(0, 0, 1, 1, 0, 1); });   // aN.x carries the height fraction
    wCount = P.length * 2;
    wvao = gl.createVertexArray(); gl.bindVertexArray(wvao);
    const buf = (loc, data, size) => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.STATIC_DRAW); const L = gl.getAttribLocation(wprog, loc); gl.enableVertexAttribArray(L); gl.vertexAttribPointer(L, size, gl.FLOAT, false, 0, 0); };
    buf("aP", pos, 2); buf("aH", hgt, 1); buf("aN", nrm, 3);
    gl.useProgram(wprog);
    gl.uniform2f(wuni.uO, OX, OY); gl.uniform2f(wuni.uPO, POX, POY); gl.uniform1f(wuni.uPD, PD); gl.uniform2f(wuni.uSize, PW, PH);
    gl.bindVertexArray(null); gl.useProgram(prog);
  }

  function drawTerrain(ax, az, now) {
    if (!gl) return;
    const t = now - t0, a = reduced ? 1 : Math.max(0, Math.min(1, (t - REVEAL_AT) / REVEAL_DUR));
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    if (a <= 0) return;
    const rX = ax * Math.PI / 180, rZ = az * Math.PI / 180;
    gl.uniform1f(uni.uCx, Math.cos(rX)); gl.uniform1f(uni.uSx, Math.sin(rX)); gl.uniform1f(uni.uCz, Math.cos(rZ)); gl.uniform1f(uni.uSz, Math.sin(rZ));
    gl.uniform1f(uni.uS, sc); gl.uniform1f(uni.uA, a);
    gl.drawElements(gl.TRIANGLES, nIdx, gl.UNSIGNED_INT, 0);
    if (wvao && wCount) {                                              // red zone wall, hidden behind mountains, no depth write
      gl.useProgram(wprog); gl.bindVertexArray(wvao); gl.depthMask(false);
      gl.uniform1f(wuni.uCx, Math.cos(rX)); gl.uniform1f(wuni.uSx, Math.sin(rX)); gl.uniform1f(wuni.uCz, Math.cos(rZ)); gl.uniform1f(wuni.uSz, Math.sin(rZ));
      const wa = reduced ? 1 : Math.max(0, Math.min(1, (t - 1500) / 1300));   // wall rises with the zone (zone wipes in at 1.3–2.8 s)
      gl.uniform1f(wuni.uS, sc); gl.uniform1f(wuni.uA, wa); gl.uniform1f(wuni.uTime, reduced ? 0 : t / 1000);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, wCount);
      gl.depthMask(true); gl.bindVertexArray(tvao); gl.useProgram(prog);
    }
  }


  /* links stay attached: every frame the endpoints are read from the projected 3D positions of the
     plaque corners and the sensor feet, and each line is cut at the edge of the plaque it touches */
  let lk = null;
  function linkSetup() {
    const svg = document.querySelector(".s17-links");
    lk = { svg, w: svg.querySelector(".s17-cw"), cn: [...svg.querySelectorAll(".s17-cn")],
      m: [...document.querySelectorAll(".s17-m .cn4")], pl: [...document.querySelectorAll(".s17-wa .cn4")],
      sn: [...document.querySelectorAll(".s17-sn .anc")] };
  }
  function quad(els, o, k) { return els.map((e) => { const r = e.getBoundingClientRect(); return [(r.left - o.left) / k, (r.top - o.top) / k]; }); }
  function edgeHit(q, to) {                       // where the ray from the quad centre to `to` leaves the quad
    const c = [(q[0][0] + q[1][0] + q[2][0] + q[3][0]) / 4, (q[0][1] + q[1][1] + q[2][1] + q[3][1]) / 4];
    const dx = to[0] - c[0], dy = to[1] - c[1]; let best = 1;
    for (let i = 0; i < 4; i++) {
      const a = q[i], b = q[(i + 1) % 4], ex = b[0] - a[0], ey = b[1] - a[1];
      const den = dx * ey - dy * ex; if (Math.abs(den) < 1e-9) continue;
      const t = ((a[0] - c[0]) * ey - (a[1] - c[1]) * ex) / den, u = ((a[0] - c[0]) * dy - (a[1] - c[1]) * dx) / den;
      if (t > 0 && t < best && u >= 0 && u <= 1) best = t;
    }
    return [c[0] + dx * best, c[1] + dy * best, c];
  }
  function setLine(l, a, b) { l.setAttribute("x1", a[0].toFixed(1)); l.setAttribute("y1", a[1].toFixed(1)); l.setAttribute("x2", b[0].toFixed(1)); l.setAttribute("y2", b[1].toFixed(1)); }
  function updateLinks() {
    if (!lk) return;
    const o = lk.svg.getBoundingClientRect(), k = o.width / 1011 || 1;
    const qm = quad(lk.m, o, k), qp = quad(lk.pl, o, k);
    const cm = qm.reduce((s, p) => [s[0] + p[0] / 4, s[1] + p[1] / 4], [0, 0]), cp = qp.reduce((s, p) => [s[0] + p[0] / 4, s[1] + p[1] / 4], [0, 0]);
    setLine(lk.w, edgeHit(qm, cp), edgeHit(qp, cm));
    lk.sn.forEach((a, i) => {
      if (!lk.cn[i]) return;
      const r = a.getBoundingClientRect(), p = [(r.left - o.left) / k, (r.top - o.top) / k];
      setLine(lk.cn[i], edgeHit(qm, p), p);
    });
  }

  function apply(now) {
    const t = (now - t0) / 1000;
    const sway = drag || reduced ? 0 : 1;            // idle camera sway on top of the user's angle
    const ax = rx + Math.sin(t * .45) * 2.2 * sway, az = rz + Math.sin(t * .31 + 1) * 3 * sway;
    const tf = `scale(${sc.toFixed(4)}) rotateX(${ax.toFixed(3)}deg) rotateZ(${az.toFixed(3)}deg)`;
    cams.forEach((c) => { c.style.transform = tf; });
    /* truly vertical: perpendicular to the ground (rotateX −90°), turned around the vertical axis to face
       the viewer (rotateZ −az). Pins stand at once; labels rise smoothly after their entrance. */
    /* seen from above everything lies flat on the map; the lower the camera, the more it stands up */
    const st0 = Math.max(0, Math.min(1, (ax - STAND_FROM) / (STAND_TO - STAND_FROM))), stand = st0 * st0 * (3 - 2 * st0);
    const up = `rotateZ(${(-az * stand).toFixed(3)}deg) rotateX(${(-90 * stand).toFixed(3)}deg)`;
    pins.forEach((p) => { p.style.transform = up; });
    const f = released ? Math.min(1, (now - releasedAt) / 700) : 0, e = f * f * (3 - 2 * f) * stand;
    const upL = `rotateZ(${(-az * e).toFixed(3)}deg) rotateX(${(-90 * e).toFixed(3)}deg)`;
    labels.forEach((l) => { l.style.transform = upL; });
    drawTerrain(ax, az, now);
    updateLinks();
  }

  /* the entrance pop of a sensor keeps a filled opacity animation, which makes the browser flatten its
     3D children; drop finished entrance animations so the pins can really stand up */
  function release3D() {
    document.querySelectorAll(".s17-sn, .s17-marks [data-a]").forEach((el) => el.getAnimations().forEach((a) => { if (a.playState === "finished") a.cancel(); }));
  }
  let released = false, releasedAt = 0, lastRelease = 0;
  const LABELS = ".s17-rg, .s17-ct, .s17-rz, .s17-cp, .s17-wa, .s17-m";   // labels + the black [M] and purple Warsaw plaques

  function loop(now) {
    const tv = (now - t0) / 1000 - VIEW2.delay;     // scheduled move to VIEW2 (runs only while this slide's loop runs → cancelled on leave)
    if (!v2 && tv >= 0 && !drag) {
      const f = Math.min(1, tv / VIEW2.dur), e = f * f * f * (f * (f * 6 - 15) + 10);
      if (!loop.from) loop.from = { rx, rz, s: sc };
      rx = loop.from.rx + (VIEW2.rx - loop.from.rx) * e; rz = loop.from.rz + (VIEW2.rz - loop.from.rz) * e; sc = loop.from.s + (VIEW2.s - loop.from.s) * e;
      vx = vz = 0;
      if (f >= 1) { v2 = true; HOME.rx = VIEW2.rx; HOME.rz = VIEW2.rz; }   // fixed: double-click / homing now return here
    } else if (!drag) {
      if (homing) {                                  // ease back to the start view
        rx += (HOME.rx - rx) * .08; rz += (HOME.rz - rz) * .08;
        if (Math.abs(HOME.rx - rx) < .05 && Math.abs(HOME.rz - rz) < .05) homing = false;
      } else {                                       // inertia after release
        rz += vz; rx = Math.max(RX_MIN, Math.min(RX_MAX, rx + vx));
        vz *= .94; vx *= .9;
      }
    }
    if (!released && now - t0 > 3700) { release3D(); released = true; releasedAt = now; }
    else if (released && now - lastRelease > 500) { release3D(); lastRelease = now; }   // catch entrance animations that finished late (slow devices)
    apply(now);
    raf = requestAnimationFrame(loop);
  }

  function bind() {
    if (panel.dataset.bound) return; panel.dataset.bound = "1";
    const scale = () => panel.getBoundingClientRect().width / 1011;   // screen px → slide px
    const noSel = (e) => e.preventDefault();
    panel.addEventListener("selectstart", noSel);
    panel.addEventListener("dragstart", noSel);
    panel.addEventListener("mousedown", noSel);       // also stops double-click word selection
    panel.addEventListener("pointerdown", (e) => {
      const sel = window.getSelection && window.getSelection(); if (sel && sel.rangeCount) sel.removeAllRanges();
      if (reduced) return;
      drag = { x: e.clientX, y: e.clientY }; vx = vz = 0; homing = false; if (!v2 && loop.from) { v2 = true; HOME.rx = VIEW2.rx; HOME.rz = VIEW2.rz; }
      panel.classList.add("drag"); panel.setPointerCapture(e.pointerId);
    });
    panel.addEventListener("pointermove", (e) => {
      if (!drag) return;
      const k = scale(), dx = (e.clientX - drag.x) / k, dy = (e.clientY - drag.y) / k;
      drag.x = e.clientX; drag.y = e.clientY;
      vz = dx * .22; vx = -dy * .16;
      rz += vz; rx = Math.max(RX_MIN, Math.min(RX_MAX, rx + vx));
    });
    const end = (e) => { if (!drag) return; drag = null; panel.classList.remove("drag"); try { panel.releasePointerCapture(e.pointerId); } catch (_) {} };
    panel.addEventListener("pointerup", end);
    panel.addEventListener("pointercancel", end);
    panel.addEventListener("dblclick", () => { if (!reduced) { homing = true; vx = vz = 0; } });
  }

  function start(isReduced) {
    stop();
    cams = [...document.querySelectorAll(".s17-cam")]; panel = document.getElementById("s17-panel");
    pins = [...document.querySelectorAll(".s17-sn .pin")];
    labels = [...document.querySelectorAll(LABELS)]; labels.forEach((l) => { l.style.transform = ""; });
    cv = document.getElementById("s17-terrain"); linkSetup();
    if (!gl) { sizeCanvas(); try { initGL(); } catch (err) { gl = null; console.warn("terrain:", err); } } else sizeCanvas();
    released = false;
    HOME.rx = 38; HOME.rz = -14; sc = HOME.s; v2 = false; loop.from = null;
    reduced = isReduced; rx = HOME.rx; rz = HOME.rz; vx = vz = 0; drag = null; homing = false;
    t0 = performance.now();
    bind();
    window.addEventListener("resize", sizeCanvas);
    if (reduced) { release3D(); released = true; releasedAt = t0 - 1000; apply(t0); return; }
    raf = requestAnimationFrame(loop);
  }
  function stop() { cancelAnimationFrame(raf); raf = 0; }

  window.addEventListener("slide:enter", (e) => { if (e.detail.id === "poland") start(!!e.detail.reduced); });
  window.addEventListener("slide:leave", (e) => { if (e.detail.id === "poland") stop(); });
})();
