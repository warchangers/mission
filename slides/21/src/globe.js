/* MISSION — interactive network globe (Three.js), adapted from the supplied globe-slide.
   createGlobe(host, { introSeconds, config, getScale }) → controller.
   host: an element sized 1920×1080 (slide pixels) that contains <div class="markers">.
   Framing is set in slide pixels: setFrame(cx, cy, R) puts the globe centre at (cx, cy) with radius R. */
import * as THREE from '../vendor/three/three.module.min.js';
import { MASK_B64 } from './land-mask.js';

function deepMerge(a, b) { for (const k in b) a[k] = (b[k] && typeof b[k] === 'object' && !Array.isArray(b[k])) ? deepMerge(a[k] || {}, b[k]) : b[k]; return a; }

export function createGlobe(host, opts = {}) {
const getScale = opts.getScale || (() => 1);
let onFrame = null;

/* ================================================================
   SETTINGS — change here or pass opts.config
   ================================================================ */
const CONFIG = deepMerge({
  rotationSpeed: 0.035,        // рад/с автоматичного обертання (0 = стоїть)
  resumeDelay: 1.2,            // с після відпускання до відновлення обертання
  resumeEase: 1.8,             // с плавного розгону після паузи
  startLon: 18,                // початковий ракурс: довгота в центрі
  startLat: 22,                //                     широта в центрі
  arcCount: 110,               // кількість кольорових дуг
  dotCount: 5200,              // кількість синіх точок на суходолі
  pulseEvery: [2.5, 7],        // інтервал (с) між імпульсами на одній дузі: [мін, макс]
  pulseSpeed: 0.55,            // швидкість імпульсу (частка дуги за секунду)
  dottedEvery: 0.9,            // нова біла пунктирна дуга кожні N секунд (середнє)
  bracketEvery: 1.6,           // новий маркер-дужка кожні N секунд (середнє)
  maxDotted: 10,               // одночасно максимум пунктирних дуг
  maxBrackets: 4,              // одночасно максимум дужок
  colors: {
    background: '#000000',
    ocean:      '#04050a',
    land:       '#0f1626',
    dots:       '#2a62ff',
    arcs:       ['#2bd67b', '#c13cff', '#6fa3c8', '#22b8a0', '#8f7bd6'],
    pulse:      '#ffffff',
    markers:    '#ffffff',
  },
}, opts.config || {});

/* ---------- land mask ---------- */
const MW = 720, MH = 360;
const maskBytes = Uint8Array.from(atob(MASK_B64), c => c.charCodeAt(0));
const isLand = (lat, lon) => {
  let x = Math.floor((lon + 180) * 2), y = Math.floor((90 - lat) * 2);
  x = ((x % MW) + MW) % MW; y = Math.min(MH - 1, Math.max(0, y));
  const i = y * MW + x; return (maskBytes[i >> 3] >> (i & 7)) & 1;
};

/* ---------- helpers ---------- */
const D2R = Math.PI / 180;
const rand = (a, b) => a + Math.random() * (b - a);
const gauss = () => { let u = 0, v = 0; while (!u) u = Math.random(); while (!v) v = Math.random(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };
// matches THREE.SphereGeometry UV layout (lon 0 → +X, north → +Y)
const ll2v = (lat, lon, r = 1) => new THREE.Vector3(
  r * Math.cos(lat * D2R) * Math.cos(lon * D2R), r * Math.sin(lat * D2R), -r * Math.cos(lat * D2R) * Math.sin(lon * D2R));

// hubs: [lat, lon, weight] — Europe heavier, like the reference
const HUBS = [
  [51.5,-0.1,10],[48.9,2.35,9],[52.5,13.4,8],[50.1,8.7,8],[52.4,4.9,7],[41.9,12.5,6],[40.4,-3.7,6],[45.5,9.2,6],
  [48.2,16.4,5],[50.5,30.5,6],[52.2,21,5],[59.3,18.1,4],[55.7,12.6,4],[47.4,8.5,5],[50.8,4.4,5],[38.7,-9.1,3],
  [37.9,23.7,3],[41,29,5],[55.8,37.6,6],[44.4,26.1,3],[53.3,-6.3,3],[60.2,24.9,3],[46.5,6.6,3],
  [30,31.2,4],[6.5,3.4,4],[-1.3,36.8,3],[-26.2,28,4],[33.6,-7.6,3],[14.7,-17.4,2],[9,38.7,2],[5.6,-0.2,2],
  [25.2,55.3,6],[24.7,46.7,3],[32.1,34.8,3],[19.1,72.9,5],[28.6,77.2,5],[1.35,103.8,5],[22.3,114.2,5],
  [35.7,139.7,5],[31.2,121.5,4],[37.6,127],[13.7,100.5,3],[-33.9,151.2,3],
  [40.7,-74,7],[38.9,-77,4],[43.7,-79.4,4],[41.9,-87.6,4],[37.8,-122.4,4],[34,-118.2,4],[25.8,-80.2,3],
  [19.4,-99.1,3],[-23.5,-46.6,4],[-34.6,-58.4,3],[4.7,-74.1,2],[-12,-77,2],
].map(h => ({ lat: h[0], lon: h[1], w: h[2] ?? 3 }));
const hubTotal = HUBS.reduce((s, h) => s + h.w, 0);
const pickHub = () => { let r = Math.random() * hubTotal; for (const h of HUBS) if ((r -= h.w) <= 0) return h; return HUBS[0]; };
const nearHub = (spread) => { for (let k = 0; k < 30; k++) { const h = pickHub(); const lat = h.lat + gauss() * spread, lon = h.lon + gauss() * spread * 1.3; if (Math.abs(lat) < 85 && isLand(lat, lon)) return { lat, lon }; } return pickHub(); };
const randomLand = () => { for (;;) { const lat = Math.asin(rand(-0.92, 0.97)) / D2R, lon = rand(-180, 180); if (isLand(lat, lon)) return { lat, lon }; } };

/* ---------- renderer / scene ---------- */
const markersEl = host.querySelector('.markers');
const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
renderer.domElement.className = 'globe-canvas';
host.prepend(renderer.domElement);
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(30, 16 / 9, 0.004, 100);
camera.position.set(0, 0.0, 4.1);

/* ---------- reveal wave: a light pulse that runs over the surface and lights dots/arcs (bound to the globe) ---------- */
const WAVE = { uWO: { value: new THREE.Vector3(0, 0, 1) }, uWA: { value: 10 }, uWW: { value: 0.32 } };
const WAVE_GLSL = `uniform vec3 uWO; uniform float uWA; uniform float uWW;
  float waveAng(vec3 p){ return acos(clamp(dot(normalize(p), uWO), -1., 1.)); }
  float waveLit(float a){ return smoothstep(uWA, uWA - uWW, a); }
  float waveGlow(float a){ float x = (a - uWA) / (uWW * .55); return uWA > 3.6 ? 0. : exp(-x * x); }`;
const tilt = new THREE.Group();   // pitch (lat)
const globe = new THREE.Group();  // yaw (lon) — everything on the surface is a child
tilt.add(globe); scene.add(tilt);


/* earth texture from mask */
let earthMat;
function buildEarthTexture() {
  const c = document.createElement('canvas'); c.width = 2048; c.height = 1024;
  const g = c.getContext('2d');
  const m = document.createElement('canvas'); m.width = MW; m.height = MH;
  const mg = m.getContext('2d'); const img = mg.createImageData(MW, MH);
  const lc = new THREE.Color(CONFIG.colors.land);
  for (let i = 0; i < MW * MH; i++) if ((maskBytes[i >> 3] >> (i & 7)) & 1) {
    img.data[i * 4] = lc.r * 255; img.data[i * 4 + 1] = lc.g * 255; img.data[i * 4 + 2] = lc.b * 255; img.data[i * 4 + 3] = 255; }
  mg.putImageData(img, 0, 0);
  g.fillStyle = CONFIG.colors.ocean; g.fillRect(0, 0, 2048, 1024);
  g.imageSmoothingEnabled = true; g.filter = 'blur(1.5px)'; g.drawImage(m, 0, 0, 2048, 1024);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
earthMat = new THREE.ShaderMaterial({
  uniforms: Object.assign({ map: { value: buildEarthTexture() } }, WAVE),
  vertexShader: `varying vec2 vUv; varying vec3 vN; varying vec3 vV; varying vec3 vP;
    void main(){ vUv=uv; vP=position; vec4 mv=modelViewMatrix*vec4(position,1.); vN=normalize(normalMatrix*normal); vV=normalize(-mv.xyz); gl_Position=projectionMatrix*mv; }`,
  fragmentShader: `uniform sampler2D map; varying vec2 vUv; varying vec3 vN; varying vec3 vV; varying vec3 vP;
    ${WAVE_GLSL}
    void main(){ float wa=waveAng(vP); float lit=waveLit(wa); vec3 c=texture2D(map,vUv).rgb*lit; float f=dot(vN,vV);
      float shade=mix(0.35,1.0,smoothstep(0.0,0.6,f));            // darker toward the limb
      vec3 col=c*shade + vec3(0.004,0.008,0.02)*pow(1.0-f,4.0);     // faint blue rim
      gl_FragColor=vec4(col,1.);
#include <colorspace_fragment>
}`,
});
globe.add(new THREE.Mesh(new THREE.SphereGeometry(1, 128, 96), earthMat));

/* ---------- blue land dots ---------- */
const dotVS = `attribute float size; varying float vA; varying float vG; uniform float uScale; uniform float uMaxK;
  ${WAVE_GLSL}
  void main(){ vec4 mv=modelViewMatrix*vec4(position,1.); float wa=waveAng(position); vG=waveGlow(wa); vec3 n=normalize((modelViewMatrix*vec4(position,0.)).xyz);
    vA=smoothstep(-0.05,0.35,dot(n,normalize(-mv.xyz)))*max(waveLit(wa),vG);
    gl_PointSize=min(size*uScale/-mv.z, size*uScale*uMaxK); gl_Position=projectionMatrix*mv; }`;
const dotFS = `uniform vec3 color; uniform float opacity; varying float vA; varying float vG;
  void main(){ float d=length(gl_PointCoord-.5); if(d>.5) discard; gl_FragColor=vec4(mix(color,vec3(1.),vG*.7), opacity*vA*smoothstep(.5,.3,d));
#include <colorspace_fragment>
}`;
let dotsObj;
function buildDots() {
  if (dotsObj) { globe.remove(dotsObj); dotsObj.geometry.dispose(); }
  const n = CONFIG.dotCount, pos = new Float32Array(n * 3), size = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const p = Math.random() < 0.38 ? nearHub(rand(1.5, 6)) : randomLand();
    ll2v(p.lat, p.lon, 1.002).toArray(pos, i * 3);
    size[i] = rand(2.6, 4.8);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('size', new THREE.BufferAttribute(size, 1));
  dotsObj = new THREE.Points(g, new THREE.ShaderMaterial({
    uniforms: { color: { value: new THREE.Color(CONFIG.colors.dots) }, opacity: { value: 0.9 }, uScale: { value: uScaleNow }, uMaxK: { value: 1.1 }, ...WAVE },
    vertexShader: dotVS, fragmentShader: dotFS, transparent: true, depthWrite: false }));
  globe.add(dotsObj);
}

/* ---------- arc geometry ---------- */
function arcPoints(a, b, segs, heightMul = 1) {
  const va = ll2v(a.lat, a.lon), vb = ll2v(b.lat, b.lon);
  const ang = va.angleTo(vb), h = Math.min(0.55, 0.03 + ang * 0.2) * heightMul;
  const pts = [], q = new THREE.Quaternion(), axis = new THREE.Vector3().crossVectors(va, vb).normalize();
  for (let i = 0; i <= segs; i++) {
    const t = i / segs; q.setFromAxisAngle(axis, ang * t);
    pts.push(va.clone().applyQuaternion(q).multiplyScalar(1.003 + h * Math.sin(Math.PI * t)));
  }
  return pts;
}

/* ---------- colored arcs with light pulses ---------- */
const arcVS = `attribute float t; varying float vT; varying float vVis; varying float vG;
  ${WAVE_GLSL}
  void main(){ vT=t; float wa=waveAng(position); vVis=waveLit(wa); vG=waveGlow(wa); vec4 mv=modelViewMatrix*vec4(position,1.); gl_Position=projectionMatrix*mv; }`;
const arcFS = `uniform vec3 color; uniform vec3 pulseColor; uniform float head; uniform float base; uniform float len;
  varying float vT; varying float vVis; varying float vG;
  void main(){
    float d=head-vT; float p= (d>0. && d<len) ? pow(1.-d/len,2.2) : 0.;   // comet tail behind the head
    float ends=smoothstep(0.,.04,vT)*smoothstep(1.,.96,vT);
    vec3 c=mix(color,pulseColor,p*.75);
    gl_FragColor=vec4(mix(c,vec3(1.),vG*.6),(base+p*.95)*mix(.5,1.,ends)*max(vVis,vG));
#include <colorspace_fragment>
}`;
const arcs = []; const arcGroup = new THREE.Group(); globe.add(arcGroup);
let endDots;
function buildArcs() {
  arcs.forEach(a => { a.line.geometry.dispose(); a.line.material.dispose(); });
  arcs.length = 0; arcGroup.clear();
  const ends = [];
  for (let i = 0; i < CONFIG.arcCount; i++) {
    const a = Math.random() < 0.85 ? nearHub(1.5) : randomLand();
    let b; const r = Math.random();
    if (r < 0.2) b = nearHub(1.5);                                   // hub ↔ hub (long-haul)
    else if (r < 0.85) { const s = rand(4, 18); b = { lat: a.lat + gauss() * s, lon: a.lon + gauss() * s * 1.4 }; b.lat = Math.max(-80, Math.min(80, b.lat)); } // regional
    else b = randomLand();
    if (ll2v(a.lat, a.lon).angleTo(ll2v(b.lat, b.lon)) > 1.6) { i--; continue; }   // skip near-antipodal arcs
    const pts = arcPoints(a, b, 96);
    const g = new THREE.BufferGeometry().setFromPoints(pts);
    g.setAttribute('t', new THREE.BufferAttribute(Float32Array.from(pts, (_, k) => k / (pts.length - 1)), 1));
    const col = CONFIG.colors.arcs[i % CONFIG.colors.arcs.length];
    const mat = new THREE.ShaderMaterial({
      uniforms: { color: { value: new THREE.Color(col) }, pulseColor: { value: new THREE.Color(CONFIG.colors.pulse) },
        head: { value: -1 }, base: { value: rand(0.45, 0.8) }, len: { value: 0.18 }, ...WAVE },
      vertexShader: arcVS, fragmentShader: arcFS, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
    const line = new THREE.Line(g, mat); arcGroup.add(line);
    const length = pts.reduce((s, p, k) => k ? s + p.distanceTo(pts[k - 1]) : 0, 0);
    arcs.push({ line, mat, length, next: rand(0, CONFIG.pulseEvery[1]), running: false, head: -1 });
    ends.push(pts[0], pts[pts.length - 1]);
  }
  // white end markers
  if (endDots) globe.remove(endDots);
  const eg = new THREE.BufferGeometry().setFromPoints(ends);
  eg.setAttribute('size', new THREE.BufferAttribute(Float32Array.from(ends, () => rand(3.5, 5.5)), 1));
  endDots = new THREE.Points(eg, new THREE.ShaderMaterial({
    uniforms: { color: { value: new THREE.Color(CONFIG.colors.markers) }, opacity: { value: 0.95 }, uScale: { value: uScaleNow }, uMaxK: { value: 1.3 }, ...WAVE },
    vertexShader: dotVS, fragmentShader: dotFS, transparent: true, depthWrite: false }));
  globe.add(endDots);
}
function updateArcs(dt) {
  for (const a of arcs) {
    if (!a.running) { a.next -= dt; if (a.next <= 0) { a.running = true; a.head = 0; } continue; }
    a.head += dt * CONFIG.pulseSpeed * (1.6 / Math.max(0.4, a.length)) ** 0.5;
    if (a.head > 1.2) { a.running = false; a.head = -1; a.next = rand(...CONFIG.pulseEvery); }
    a.mat.uniforms.head.value = a.head;
  }
}

/* ---------- white dotted arcs (spawn → draw → hold → fade) ---------- */
const dotArcVS = `attribute float t; uniform float reveal; uniform float uScale; varying float vA;
  ${WAVE_GLSL}
  void main(){ vec4 mv=modelViewMatrix*vec4(position,1.); vA=step(t,reveal)*step(.5,waveLit(waveAng(position))); gl_PointSize=min(2.2*uScale/-mv.z, 2.2*uScale*1.4); gl_Position=projectionMatrix*mv; }`;
const dotArcFS = `uniform vec3 color; uniform float opacity; varying float vA;
  void main(){ if(vA<.5) discard; float d=length(gl_PointCoord-.5); if(d>.5) discard; gl_FragColor=vec4(color,opacity*.85);
#include <colorspace_fragment>
}`;
const dotted = []; let dottedTimer = 0.3;
function spawnDotted() {
  const front = frontLatLon();
  const a = Math.random() < 0.6 ? nearHub(2) : randomLand();
  let b; do { b = Math.random() < 0.5 ? nearHub(2) : randomLandNear(front, 70); } while (ll2v(a.lat, a.lon).angleTo(ll2v(b.lat, b.lon)) > 1.9);
  const n = Math.max(30, Math.round(ll2v(a.lat, a.lon).angleTo(ll2v(b.lat, b.lon)) * 90));
  const pts = arcPoints(a, b, n, rand(0.9, 1.5));
  const g = new THREE.BufferGeometry().setFromPoints(pts);
  g.setAttribute('t', new THREE.BufferAttribute(Float32Array.from(pts, (_, k) => k / (pts.length - 1)), 1));
  const mat = new THREE.ShaderMaterial({
    uniforms: { color: { value: new THREE.Color(CONFIG.colors.markers) }, opacity: { value: 0 }, reveal: { value: 0 }, uScale: { value: uScaleNow }, ...WAVE },
    vertexShader: dotArcVS, fragmentShader: dotArcFS, transparent: true, depthWrite: false });
  const obj = new THREE.Points(g, mat); globe.add(obj);
  dotted.push({ obj, mat, age: 0, draw: rand(1.2, 2.2), hold: rand(1.5, 4), fade: rand(1.2, 2) });
}
function updateDotted(dt) {
  dottedTimer -= dt;
  if (dottedTimer <= 0) { if (dotted.length < CONFIG.maxDotted && WAVE.uWA.value > 3.6) spawnDotted(); dottedTimer = CONFIG.dottedEvery * rand(0.4, 1.6); }
  for (let i = dotted.length - 1; i >= 0; i--) {
    const d = dotted[i]; d.age += dt; const { draw, hold, fade } = d;
    const e = x => x < .5 ? 2 * x * x : 1 - (-2 * x + 2) ** 2 / 2;
    d.mat.uniforms.reveal.value = e(Math.min(1, d.age / draw));
    d.mat.uniforms.opacity.value = d.age < draw ? Math.min(1, d.age / 0.4) : d.age < draw + hold ? 1 : Math.max(0, 1 - (d.age - draw - hold) / fade);
    d.mat.uniforms.uScale.value = uScaleNow;
    if (d.age > draw + hold + fade) { globe.remove(d.obj); d.obj.geometry.dispose(); d.mat.dispose(); dotted.splice(i, 1); }
  }
}

/* ---------- bracket markers (HTML overlay, anchored to surface points) ---------- */
const brackets = []; let bracketTimer = 0.8;
function spawnBracket() {
  const p = Math.random() < 0.55 ? nearHub(2) : randomLandNear(frontLatLon(), 75);
  const el = document.createElement('div'); el.className = 'bracket';
  el.style.setProperty('--c', CONFIG.colors.markers);
  el.querySelectorAll; markersEl.appendChild(el);
  const lift = Math.random() < 0.3 ? rand(0.1, 0.35) : 0.01;           // some float above the surface, like the reference
  brackets.push({ el, local: ll2v(p.lat, p.lon, 1 + lift), age: 0, life: rand(2.5, 5), fadeIn: 0.5, fadeOut: 1.0 });
}
const tmpV = new THREE.Vector3(), tmpN = new THREE.Vector3(), camDir = new THREE.Vector3();
function updateBrackets(dt) {
  bracketTimer -= dt;
  if (bracketTimer <= 0) { if (brackets.length < CONFIG.maxBrackets && WAVE.uWA.value > 3.6) spawnBracket(); bracketTimer = CONFIG.bracketEvery * rand(0.4, 1.6); }
  const W = 1920, H = 1080;
  for (let i = brackets.length - 1; i >= 0; i--) {
    const b = brackets[i]; b.age += dt;
    tmpV.copy(b.local).applyMatrix4(globe.matrixWorld);
    tmpN.copy(tmpV).sub(tilt.position).normalize();
    camDir.copy(camera.position).sub(tmpV).normalize();
    const facing = THREE.MathUtils.smoothstep(tmpN.dot(camDir), 0.05, 0.3);
    const life = b.age < b.fadeIn ? b.age / b.fadeIn : b.age > b.life - b.fadeOut ? (b.life - b.age) / b.fadeOut : 1;
    tmpV.project(camera);
    const s = 0.9 + 0.1 * Math.min(1, b.age / b.fadeIn);
    b.el.style.transform = `translate(${(tmpV.x * .5 + .5) * W}px,${(-tmpV.y * .5 + .5) * H}px) translate(-50%,-50%) scale(${s * W / 1600 + 0.25})`;
    b.el.style.left = b.el.style.top = '0';
    b.el.style.opacity = Math.max(0, life) * facing;
    if (b.age >= b.life) { b.el.remove(); brackets.splice(i, 1); }
  }
}
function applyMarkerColor() { document.documentElement.style.setProperty('--marker', CONFIG.colors.markers);
  document.querySelectorAll('.bracket').forEach(()=>{}); }

/* which lat/lon currently faces the camera — so new events appear where you can see them */
function frontLatLon() {
  const v = new THREE.Vector3(0, 0, 1).applyQuaternion(globe.getWorldQuaternion(new THREE.Quaternion()).invert());
  return { lat: Math.asin(v.y) / D2R, lon: Math.atan2(-v.z, v.x) / D2R };
}
function randomLandNear(c, spread) {
  for (let k = 0; k < 60; k++) { const lat = c.lat + rand(-spread, spread) * .6, lon = c.lon + rand(-spread, spread);
    if (Math.abs(lat) < 75 && isLand(lat, lon)) return { lat, lon }; }
  return randomLand();
}

/* ---------- interaction: drag to rotate, auto-rotation pauses & eases back ---------- */
let yaw = (-90 - CONFIG.startLon) * D2R, pitch = CONFIG.startLat * D2R;   // = final view; no auto-rotation during the intro
let interactive = !opts.introSeconds, autoAllowed = !opts.introSeconds;
let velYaw = 0, velPitch = 0, dragging = false, lastX = 0, lastY = 0, idle = 99, autoFactor = opts.introSeconds ? 0 : 1;
host.addEventListener('pointerdown', e => {
  if (!interactive || e.button > 0 || e.target.closest('a,button')) return;
  dragging = true; lastX = e.clientX; lastY = e.clientY; velYaw = velPitch = 0;
  host.setPointerCapture(e.pointerId); host.classList.add('dragging');
});
host.addEventListener('pointermove', e => {
  if (!dragging) return;
  const k = 3.2 / (1080 * getScale());
  const dx = (e.clientX - lastX) * k, dy = (e.clientY - lastY) * k;
  yaw += dx; pitch = THREE.MathUtils.clamp(pitch + dy, -1.2, 1.2);
  velYaw = dx * 60; velPitch = dy * 60; lastX = e.clientX; lastY = e.clientY; idle = 0;
});
const endDrag = () => { dragging = false; host.classList.remove('dragging'); };
host.addEventListener('pointerup', endDrag); host.addEventListener('pointercancel', endDrag);

/* ---------- resize: canvas lives in the 1920×1080 slide; resolution follows the on-screen scale ---------- */
let uScaleNow = 2.6;
function resize() {
  const pr = Math.min((window.devicePixelRatio || 1) * getScale(), 2.5);
  renderer.setPixelRatio(pr); renderer.setSize(1920, 1080, false);
  camera.aspect = 16 / 9; camera.updateProjectionMatrix();
  uScaleNow = pr * 2.6;
  [dotsObj, endDots].forEach(o => o && (o.material.uniforms.uScale.value = uScaleNow));
}
window.addEventListener('resize', resize);

/* ---------- build & loop ---------- */
resize(); buildDots(); buildArcs(); scene.background = new THREE.Color(CONFIG.colors.background);

const clock = new THREE.Clock();
function tick() {
  const dt = Math.min(clock.getDelta(), 0.05);
  if (!dragging) {
    idle += dt;
    yaw += velYaw * dt; pitch = THREE.MathUtils.clamp(pitch + velPitch * dt, -1.2, 1.2);
    const damp = Math.exp(-dt * 4); velYaw *= damp; velPitch *= damp;
    const target = autoAllowed && idle > CONFIG.resumeDelay ? 1 : 0;
    autoFactor += (target - autoFactor) * Math.min(1, dt / Math.max(0.05, CONFIG.resumeEase) * 2.5);
  } else autoFactor = 0;
  yaw += CONFIG.rotationSpeed * autoFactor * dt;
  globe.rotation.y = yaw; tilt.rotation.x = pitch;
  if (onFrame) onFrame(dt);
  scene.updateMatrixWorld();
  updateArcs(dt); updateDotted(dt); updateBrackets(dt);
  renderer.render(scene, camera);
}

/* ---------- framing in slide pixels ---------- */
const TAN = Math.tan(15 * D2R);                // half of the 30° vertical FOV
function setFrame(cx, cy, R) {
  // camera distance so that the sphere's silhouette radius equals R px (on a 1080-px-high view)
  const d = 1 / Math.sin(Math.atan(R * TAN / 540));
  camera.position.set(0, 0, d);
  const k = (2 * d * TAN) / 1080;               // world units per slide px at the globe centre
  tilt.position.set((cx - 960) * k, -(cy - 540) * k, 0);
}

/* ---------- origin flash: one violet point on the surface ---------- */
const flashMat = new THREE.ShaderMaterial({
  uniforms: { color: { value: new THREE.Color('#c13cff') }, uSize: { value: 0 }, uAlpha: { value: 0 } },
  vertexShader: `uniform float uSize; void main(){ vec4 mv=modelViewMatrix*vec4(position,1.); gl_PointSize=uSize; gl_Position=projectionMatrix*mv; }`,
  fragmentShader: `uniform vec3 color; uniform float uAlpha; void main(){ float d=length(gl_PointCoord-.5)*2.; if(d>1.) discard;
    float core=1.-smoothstep(.07,.12,d); float halo=exp(-d*d*9.)*.7+exp(-d*d*2.5)*.18; gl_FragColor=vec4(mix(color,vec3(1.),core*.35),uAlpha*(core+halo));
#include <colorspace_fragment>
}`,
  transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending });
const flashGeo = new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array(3), 3));
const flashObj = new THREE.Points(flashGeo, flashMat); flashObj.frustumCulled = false; globe.add(flashObj);

const raycaster = new THREE.Raycaster(), sphere = new THREE.Sphere(new THREE.Vector3(), 1), hit = new THREE.Vector3();
// surface point (globe-local, unit length) under a slide pixel; null if the ray misses the sphere
function surfaceAt(px, py) {
  scene.updateMatrixWorld(); camera.updateMatrixWorld();
  raycaster.setFromCamera(new THREE.Vector2(px / 960 - 1, 1 - py / 540), camera);
  sphere.center.copy(tilt.position);
  if (!raycaster.ray.intersectSphere(sphere, hit)) return null;
  return globe.worldToLocal(hit.clone()).normalize();
}
function setWave(origin, angle) {
  if (origin) { WAVE.uWO.value.copy(origin); flashGeo.attributes.position.array.set(origin.clone().multiplyScalar(1.004).toArray()); flashGeo.attributes.position.needsUpdate = true; }
  WAVE.uWA.value = angle;
}
function setWaveWidth(w) { WAVE.uWW.value = w; }
function setFlash(size, alpha) { flashMat.uniforms.uSize.value = size * getScale() * (window.devicePixelRatio || 1); flashMat.uniforms.uAlpha.value = alpha; }

let raf = 0, running = false;
function loop() { raf = requestAnimationFrame(loop); tick(); }
return {
  CONFIG, setFrame, surfaceAt, setWave, setWaveWidth, setFlash,
  onFrame(fn) { onFrame = fn; },
  resetView() { yaw = (-90 - CONFIG.startLon) * D2R; pitch = CONFIG.startLat * D2R; velYaw = velPitch = 0; },
  setInteractive(v) { interactive = v; autoAllowed = v; if (!v) { endDrag(); autoFactor = 0; } },
  start() { if (running) return; running = true; clock.getDelta(); loop(); },
  stop() { running = false; cancelAnimationFrame(raf); },
  resize
};
}
