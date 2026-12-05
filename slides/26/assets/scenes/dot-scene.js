/* MISSION patches: (1) align:'bottom' + padTop/padBottom/padSide — fits the visible dots (bounding box) into the area under the title, bottom-aligned; (2) pointer coords are mapped through the canvas's real on-screen box (works inside a CSS-scaled slide). Original: canvas px = CSS px × dpr. */
/*! Point Studio · DotScene 1.0 */
(()=>{var C={cols:0,size:.9,detail:.45,compensate:!0,grid:"hex",bg:"#000000",transparent:!1,shapeOn:!0,shape:.6,wave:!0,waveStrength:.3,waveSpeed:.45,waveInterval:7,hover:!0,hoverRadius:170,hoverForce:.45,hoverSoft:.75,hoverDrag:1.1,hoverReturn:3.5,cursorRing:!0,clickOn:!0,clickType:"wave",clickStrength:1,clickRadius:280,clickDur:1.2,disperse:!0,disperseAngle:0,disperseStrength:.25,trackers:!0,trackerCount:6,trackerRate:.6,trackerLinks:!0,parallax:.5,sway:.35,edge:.14,scatter:.7,intro:"sweep",duration:2.4,twinkle:.08,effects:!0,quality:"light"},D={none:-1,random:0,sweep:1,center:2,rise:3};function X(h,e){let t=Math.PI*h*h/4*(e?1.1547005434251698:1);return Math.min(1.8,Math.max(1,1/t))}var z=`#version 300 es
precision highp float;
precision highp int;
uniform sampler2D uColors;
uniform highp usampler2D uPos;
uniform int uTW;
uniform vec2 uQ, uCanvas, uImg, uPar;
uniform float uS0, uStab, uWaveW, uRadCap;
uniform vec4 uWave;
uniform vec3 uView;
uniform vec4 uHov[16];
uniform vec4 uHovV[16];
uniform vec4 uDisp;
uniform int uHovN;
uniform float uHoverDrag, uSize, uGain, uTime, uIntro, uIntroMode, uTwinkle, uHoverR, uHoverForce;
uniform float uParallax, uSway, uEdge, uScatter, uMaxPt, uHoverSoft;
uniform vec4 uClk[4];
uniform vec4 uClkP;
uniform int uClkN;
out float vR; out float vHs; out vec4 vCol;
// integer hash: exact on every GPU. (The usual fract(sin(x)\xB743758) hash loses precision for large
// dot ids on some GPUs, e.g. Apple, so many dots got the same "random" value and animated in sync.)
float hu(uint x) { x ^= x >> 16u; x *= 0x7feb352du; x ^= x >> 15u; x *= 0x846ca68bu; x ^= x >> 16u; return float(x >> 8u) / 16777216.0; }
void main() {
  int id = gl_VertexID;
  ivec2 tc = ivec2(id % uTW, id / uTW);
  vec4 col = texelFetch(uColors, tc, 0);
  uvec4 q = texelFetch(uPos, tc, 0);
  vec2 p = vec2(float(q.x), float(q.y)) * uQ;
  float k = max(1.0, float(q.z >> 8u));
  float edgeW = float(q.z & 255u) / 255.0;
  float hold = 1.0 - uStab * edgeW;           // dots on important contours move less
  uint uid = uint(id);
  float h = hu(uid), h2 = hu(uid ^ 0x9e3779b9u), h3 = hu(uid ^ 0x85ebca6bu);
  float sub = uS0 / k;
  float rad = uSize * sub * 0.5;
  // no oversized discs: a dot is never larger than at the base step of full quality; a dot that owns a
  // larger cell (flat area, or a coarser preview layout) is drawn at that size and brightened instead
  if (uRadCap > 0.0 && rad > uRadCap) { float g = rad / uRadCap; col.rgb *= min(g * g, 4.0); rad = uRadCap; }
  float alpha = col.a;
  float lum = dot(col.rgb, vec3(0.2126, 0.7152, 0.0722));
  // depth estimate for parallax/sway: lower in frame = nearer (ground perspective), brighter = slightly nearer
  float depth = clamp(p.y / uImg.y, 0.0, 1.0) * 0.85 + lum * 0.15 - 0.5;

  // edge dissipation: thinner, scattered outwards, fading into the background
  if (uEdge > 0.0) {
    float zone = uEdge * min(uImg.x, uImg.y);
    float m = min(min(p.x, uImg.x - p.x), min(p.y, uImg.y - p.y)) / zone;
    float e = 1.0 - smoothstep(0.0, 1.0, m);
    if (e > 0.0) {
      if (h > 1.0 - 0.93 * pow(e, 1.4)) alpha = 0.0;
      vec2 dir = normalize(normalize(p - uImg * 0.5 + 0.001) + (vec2(h2, h3) - 0.5) * 1.4);
      p += dir * e * e * uScatter * zone * (0.25 + 1.25 * h3);
      p += vec2(sin(uTime * 0.4 + h * 6.283), cos(uTime * 0.31 + h2 * 6.283)) * e * zone * 0.025 * uScatter;
      alpha *= 1.0 - 0.85 * pow(e, 1.2);
      rad *= mix(1.0, 0.65, e);
    }
  }
  // directional dispersion: some dots continuously stream off along uDisp.xy and fade out
  if (uDisp.w > 0.0) {
    float h5 = hu(uid ^ 0xc2b2ae35u), h6 = hu(uid ^ 0x27d4eb2fu);
    if (h6 < uDisp.w * (1.0 - 0.85 * uStab * edgeW)) {
      float rr = fract(h5 + uTime * 0.05 * (0.6 + h));
      vec2 dd = uDisp.xy + vec2(-uDisp.y, uDisp.x) * (h2 - 0.5) * 0.35;
      p += dd * uDisp.z * rr * rr;
      alpha *= pow(1.0 - rr * rr, 1.2);   // fades mostly towards the end of the trail
      rad *= mix(1.0, 0.55, rr);
    }
  }
  // intro
  if (uIntroMode > -0.5) {
    float d = uIntroMode < 0.5 ? h
      : uIntroMode < 1.5 ? p.x / uImg.x
      : uIntroMode < 2.5 ? length(p - uImg * 0.5) / length(uImg * 0.5)
      : 1.0 - p.y / uImg.y;
    if (uIntroMode > 0.5) d = d * 0.85 + h * 0.15;
    float lp = smoothstep(d * 0.75, d * 0.75 + 0.25, uIntro);
    rad *= mix(0.1, 1.0, lp); alpha *= lp; p.y += (1.0 - lp) * sub * 8.0;
  }
  // parallax (cursor) + slow sway: near and far parts move by different amounts
  vec2 off = uPar * uParallax * depth * 0.03 * uImg.x;
  off += vec2(sin(uTime * 0.35), 0.5 * sin(uTime * 0.27 + 1.3)) * uSway * depth * 0.018 * uImg.x;
  // wave: a soft front crosses the frame; dots shift briefly and settle back (light vibration)
  if (uWave.w > 0.0) {
    vec2 wd = uWave.yz; float l = (dot(p, wd) - uWave.x) / uWaveW;
    float env = exp(-l * l);
    off += (wd * sin(l * 3.14159) + vec2(-wd.y, wd.x) * 0.35 * sin(uTime * 37.0 + h * 6.283)) * env * uWave.w;
  }
  off *= hold;
  col.rgb *= 1.0 - uTwinkle * 0.6 * (0.5 + 0.5 * sin(uTime * 2.2 + h * 6.2831));
  vec2 dev = (p + off) * uView.x + uView.yz;
  // cursor: push away in all directions from recent cursor positions (screen space, so it
  // always lines up with what is visible); each position fades out \u2192 smooth return
  // soft opening: centre dots move furthest, so they pile up into a slightly brighter rim
  vec2 push = vec2(0.0);
  for (int i = 0; i < 16; i++) {
    if (i >= uHovN) break;
    vec2 v = dev - uHov[i].xy; float dd = length(v);
    if (dd < uHoverR && dd > 0.001) {
      // strongest at the cursor, eases to exactly zero at the radius: no visible circular border.
      // softness widens the gradual part (0 = flat core with a short smooth edge, 1 = smooth all the way)
      float q = dd / uHoverR, core = (1.0 - uHoverSoft) * 0.65;
      float f = 1.0 - smoothstep(core, 1.0, q);
      f *= f * (3.0 - 2.0 * f) * 0.5 + 0.5 * f;
      float jit = 0.75 + 0.5 * h3;   // per-dot variation breaks moir\xE9 on regular grids
      push += v / dd * f * uHoverR * 0.5 * uHoverForce * uHov[i].z * jit;
      // carried along with the cursor's motion \u2192 short soft trail behind it
      push += uHovV[i].xy * f * uHoverDrag * 9.0 * uHov[i].z * (0.7 + 0.6 * h2);
    }
  }
  float pl = length(push), mx = uHoverR * (0.6 * min(uHoverForce, 1.6) + 0.9 * uHoverDrag);
  if (pl > mx) { push *= mx / pl; pl = mx; }
  dev += push * hold;
  float rim = clamp(pl / max(uHoverR * 0.6, 0.001), 0.0, 1.0) * (1.0 - 0.6 * uHoverSoft);
  // click effects (screen space, from the click point; each fades out completely)
  vec2 cp = vec2(0.0); float cb = 0.0;
  for (int i = 0; i < 4; i++) {
    if (i >= uClkN) break;
    vec2 v = dev - uClk[i].xy; float dd = length(v) + 0.001; vec2 dir = v / dd;
    float t = uClk[i].z, R = uClkP.z, A = uClkP.y, env = (1.0 - t) * (1.0 - t);
    if (uClkP.x < 0.5) {            // wave: a soft ring travels outwards and dies away
      float w = R * 0.14 + 6.0, l = (dd - t * R) / w;
      float g = exp(-l * l) * env * (1.0 - smoothstep(0.8 * R, 1.1 * R, dd));
      cp += dir * g * A * R * 0.085; cb += g;
    } else if (uClkP.x < 1.5) {     // pulse: one short push out and back
      float g = exp(-2.2 * (dd / R) * (dd / R)) * sin(3.14159 * min(1.0, t * 1.7)) * (1.0 - t * 0.6);
      cp += dir * g * A * R * 0.1; cb += max(g, 0.0) * 0.7;
    } else {                        // scatter: dots fly apart in slightly random directions and gather back
      float g = exp(-1.6 * (dd / R) * (dd / R)), a = 6.2831 * h3;
      vec2 rd = normalize(dir * 1.2 + vec2(cos(a), sin(a)) * 0.9);
      float tp = smoothstep(0.0, 0.15, t) * (1.0 - smoothstep(0.15, 1.0, t));
      cp += rd * g * tp * A * R * (0.12 + 0.3 * h); cb += g * tp * 0.5;
    }
  }
  dev += cp;
  col.rgb = mix(col.rgb, min(col.rgb * 1.6 + 0.06, vec3(1.0)), clamp(cb, 0.0, 1.0) * 0.45);
  col.rgb = mix(col.rgb, min(col.rgb * 1.9 + 0.08, vec3(1.0)), rim * 0.8);
  rad *= 1.0 + rim * 0.25;
  float rp = rad * uView.x;
  gl_PointSize = min((max(rp, 0.5) + 1.0) * 2.0, uMaxPt);
  vHs = gl_PointSize * 0.5; vR = min(rp, vHs - 1.0);
  vCol = vec4(min(col.rgb * uGain, vec3(1.0)), alpha);
  gl_Position = alpha <= 0.002 ? vec4(2.0, 2.0, 2.0, 1.0)
    : vec4(dev.x / uCanvas.x * 2.0 - 1.0, 1.0 - dev.y / uCanvas.y * 2.0, 0.0, 1.0);
}`,G=`#version 300 es
precision highp float;
in float vR; in float vHs; in vec4 vCol;
out vec4 o;
void main() {
  float d = length((gl_PointCoord - 0.5) * 2.0 * vHs);
  // large dots: crisp antialiased disc; sub-pixel dots: area-preserving splat
  float a = vR >= 0.8 ? clamp(vR - d + 0.5, 0.0, 1.0) : min(1.0, 3.0 * vR * vR * max(0.0, 1.0 - d));
  a *= vCol.a;
  if (a <= 0.002) discard;
  o = vec4(vCol.rgb * a, a);
}`,O=`#version 300 es
uniform vec2 uCanvas, uImg; uniform vec3 uView;
out vec2 vUv;
const vec2 Q[4] = vec2[4](vec2(0.0, 0.0), vec2(1.0, 0.0), vec2(0.0, 1.0), vec2(1.0, 1.0));
void main() { vec2 q = Q[gl_VertexID]; vUv = q; vec2 pos = q * uImg * uView.x + uView.yz;
  gl_Position = vec4(pos.x / uCanvas.x * 2.0 - 1.0, 1.0 - pos.y / uCanvas.y * 2.0, 0.0, 1.0); }`,V=`#version 300 es
precision highp float;
uniform sampler2D uTex; in vec2 vUv; out vec4 o;
void main() { vec4 c = texture(uTex, vUv); o = vec4(c.rgb * c.a, c.a); }`;function U(h,e,t){let i=h.createProgram();for(let[n,r]of[[h.VERTEX_SHADER,e],[h.FRAGMENT_SHADER,t]]){let c=h.createShader(n);if(h.shaderSource(c,r),h.compileShader(c),!h.getShaderParameter(c,h.COMPILE_STATUS))throw new Error(h.getShaderInfoLog(c));h.attachShader(i,c)}if(h.linkProgram(i),!h.getProgramParameter(i,h.LINK_STATUS))throw new Error(h.getProgramInfoLog(i));let s={},o=h.getProgramParameter(i,h.ACTIVE_UNIFORMS);for(let n=0;n<o;n++){let r=h.getActiveUniform(i,n).name.replace(/\[0\]$/,"");s[r]=h.getUniformLocation(i,r)}return{p:i,u:s}}function B(h){let e=parseInt(h.slice(1),16);return[(e>>16&255)/255,(e>>8&255)/255,(e&255)/255]}var I=class{constructor(e,{preserve:t=!1}={}){if(this.canvas=e,!(this.gl=e.getContext("webgl2",{alpha:!0,premultipliedAlpha:!0,antialias:!1,preserveDrawingBuffer:t})))throw new Error("WebGL2 \u043D\u0435\u0434\u043E\u0441\u0442\u0443\u043F\u043D\u0438\u0439 \u0443 \u0446\u044C\u043E\u043C\u0443 \u0431\u0440\u0430\u0443\u0437\u0435\u0440\u0456 / WebGL2 is not available");e.addEventListener("webglcontextlost",s=>{s.preventDefault(),this.lost=!0}),e.addEventListener("webglcontextrestored",()=>{this.lost=!1,this._init(),this.colTex=null,this.imgTex=null,this.dots&&this.setDots(this.dots),this._img&&this.setImage(...this._img),this.onRestore&&this.onRestore()}),this._init()}_init(){let e=this.gl;this.dot=U(e,z,G),this.img=U(e,O,V),this.vao=e.createVertexArray(),this.maxTex=e.getParameter(e.MAX_TEXTURE_SIZE),this.maxPt=e.getParameter(e.ALIASED_POINT_SIZE_RANGE)[1]||64}setDots(e){let t=this.gl;if(this.dots=e,this.lost)return;t.pixelStorei(t.UNPACK_ALIGNMENT,1);let i=e.colors.subarray(0,e.tw*e.th*4),s=e.pos.subarray(0,e.tw*e.th*3);if(this.colTex&&this._tw===e.tw&&this._th===e.th){t.bindTexture(t.TEXTURE_2D,this.colTex),t.texSubImage2D(t.TEXTURE_2D,0,0,0,e.tw,e.th,t.RGBA,t.UNSIGNED_BYTE,i),t.bindTexture(t.TEXTURE_2D,this.posTex),t.texSubImage2D(t.TEXTURE_2D,0,0,0,e.tw,e.th,t.RGB_INTEGER,t.UNSIGNED_SHORT,s);return}this.colTex&&(t.deleteTexture(this.colTex),t.deleteTexture(this.posTex)),this._tw=e.tw,this._th=e.th,this.colTex=t.createTexture(),t.bindTexture(t.TEXTURE_2D,this.colTex),t.texImage2D(t.TEXTURE_2D,0,t.RGBA8,e.tw,e.th,0,t.RGBA,t.UNSIGNED_BYTE,i);for(let o of[t.TEXTURE_MIN_FILTER,t.TEXTURE_MAG_FILTER])t.texParameteri(t.TEXTURE_2D,o,t.NEAREST);this.posTex=t.createTexture(),t.bindTexture(t.TEXTURE_2D,this.posTex),t.texImage2D(t.TEXTURE_2D,0,t.RGB16UI,e.tw,e.th,0,t.RGB_INTEGER,t.UNSIGNED_SHORT,s);for(let o of[t.TEXTURE_MIN_FILTER,t.TEXTURE_MAG_FILTER])t.texParameteri(t.TEXTURE_2D,o,t.NEAREST)}updateColors(e){let t=this.gl,i=this.dots;i&&(i.colors=e,!(this.lost||!this.colTex)&&(t.pixelStorei(t.UNPACK_ALIGNMENT,1),t.bindTexture(t.TEXTURE_2D,this.colTex),t.texSubImage2D(t.TEXTURE_2D,0,0,0,i.tw,i.th,t.RGBA,t.UNSIGNED_BYTE,e.subarray(0,i.tw*i.th*4))))}setImage(e,t,i){let s=this.gl;this._img=[e,t,i],!this.lost&&(this.imgTex&&s.deleteTexture(this.imgTex),this.imgTex=s.createTexture(),this.imgW=t,this.imgH=i,s.bindTexture(s.TEXTURE_2D,this.imgTex),s.pixelStorei(s.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),s.texImage2D(s.TEXTURE_2D,0,s.RGBA8,s.RGBA,s.UNSIGNED_BYTE,e),s.generateMipmap(s.TEXTURE_2D),s.texParameteri(s.TEXTURE_2D,s.TEXTURE_MIN_FILTER,s.LINEAR_MIPMAP_LINEAR),s.texParameteri(s.TEXTURE_2D,s.TEXTURE_MAG_FILTER,s.LINEAR),s.texParameteri(s.TEXTURE_2D,s.TEXTURE_WRAP_S,s.CLAMP_TO_EDGE),s.texParameteri(s.TEXTURE_2D,s.TEXTURE_WRAP_T,s.CLAMP_TO_EDGE))}render(e){let t=this.gl,i=this.canvas,s=this.dots;if(this.lost||t.isContextLost())return;t.viewport(0,0,i.width,i.height);let o=B(e.bg||"#000000");if(e.transparent?t.clearColor(0,0,0,0):t.clearColor(o[0],o[1],o[2],1),t.clear(t.COLOR_BUFFER_BIT),t.enable(t.BLEND),t.blendFunc(t.ONE,t.ONE_MINUS_SRC_ALPHA),t.bindVertexArray(this.vao),e.original&&this.imgTex){let{p:c,u}=this.img;t.useProgram(c),t.activeTexture(t.TEXTURE0),t.bindTexture(t.TEXTURE_2D,this.imgTex),t.uniform1i(u.uTex,0),t.uniform2f(u.uCanvas,i.width,i.height),t.uniform2f(u.uImg,s?s.W:this.imgW,s?s.H:this.imgH),t.uniform3f(u.uView,e.scale,e.ox,e.oy),t.drawArrays(t.TRIANGLE_STRIP,0,4);return}if(!s)return;let{p:n,u:r}=this.dot;t.useProgram(n),t.activeTexture(t.TEXTURE0),t.bindTexture(t.TEXTURE_2D,this.colTex),t.uniform1i(r.uColors,0),t.activeTexture(t.TEXTURE1),t.bindTexture(t.TEXTURE_2D,this.posTex),t.uniform1i(r.uPos,1),t.uniform1i(r.uTW,s.tw),t.uniform2f(r.uQ,s.W/65535,s.H/65535),t.uniform1f(r.uS0,s.s0),t.uniform1f(r.uStab,e.stab||0),t.uniform1f(r.uRadCap,e.radCap||0),t.uniform4f(r.uWave,e.wave?e.wave[0]:0,e.wave?e.wave[1]:1,e.wave?e.wave[2]:0,e.wave?e.wave[3]:0),t.uniform1f(r.uWaveW,e.waveW||1),t.uniform2f(r.uImg,s.W,s.H),t.uniform2f(r.uCanvas,i.width,i.height),t.uniform3f(r.uView,e.scale,e.ox,e.oy),t.uniform1f(r.uSize,e.size),t.uniform1f(r.uGain,e.gain||1),t.uniform1f(r.uTime,e.time||0),t.uniform1f(r.uIntro,e.intro===void 0?1:e.intro),t.uniform1f(r.uIntroMode,e.introMode===void 0?-1:e.introMode),t.uniform1f(r.uTwinkle,e.twinkle||0),t.uniform1f(r.uHoverR,Math.max(1,e.hoverR||1)),t.uniform1f(r.uHoverForce,e.hoverForce||0),t.uniform1i(r.uHovN,e.hovN||0),t.uniform4fv(r.uHov,e.hov||new Float32Array(64)),t.uniform4fv(r.uHovV,e.hovV||new Float32Array(64)),t.uniform1f(r.uHoverDrag,e.hoverDrag||0),t.uniform4f(r.uDisp,e.disp?e.disp[0]:1,e.disp?e.disp[1]:0,e.disp?e.disp[2]:0,e.disp?e.disp[3]:0),t.uniform2f(r.uPar,e.par?e.par[0]:0,e.par?e.par[1]:0),t.uniform1f(r.uParallax,e.parallax||0),t.uniform1f(r.uSway,e.sway||0),t.uniform1f(r.uEdge,e.edge||0),t.uniform1f(r.uScatter,e.scatter||0),t.uniform1f(r.uHoverSoft,e.hoverSoft===void 0?.75:e.hoverSoft),t.uniform1i(r.uClkN,e.clkN||0),e.clkN&&(t.uniform4fv(r.uClk,e.clk),t.uniform4f(r.uClkP,e.clkP[0],e.clkP[1],e.clkP[2],e.clkP[3])),t.uniform1f(r.uMaxPt,this.maxPt),t.drawArrays(t.POINTS,0,s.n)}dispose(){let e=this.gl;this.colTex&&(e.deleteTexture(this.colTex),e.deleteTexture(this.posTex)),this.imgTex&&e.deleteTexture(this.imgTex),e.deleteProgram(this.dot.p),e.deleteProgram(this.img.p);let t=e.getExtension("WEBGL_lose_context");t&&t.loseContext()}};function L(h,e,t){return h.edge>0?h.edge*Math.min(e,t)*(h.scatter*1.6+.1):0}function F(h,e=40){if(!h||!h.n)return[];let t=9,i=6,s=new Array(t*i).fill(null);for(let r=0;r<h.n;r+=3){let c=h.pos[r*3]/65535,u=h.pos[r*3+1]/65535;if(c<.08||c>.92||u<.1||u>.9)continue;let a=(h.pos[r*3+2]&255)/255,d=h.colors,l=(.2126*d[r*4]+.7152*d[r*4+1]+.0722*d[r*4+2])/255,m=a*.65+l*.35,v=Math.min(i-1,u*i|0)*t+Math.min(t-1,c*t|0);(!s[v]||m>s[v].s)&&(s[v]={x:c,y:u,l,e:a,s:m})}let o=s.filter(r=>r&&r.s>.12);if(!o.length)return[];o.sort((r,c)=>c.s-r.s);let n=[o.shift()];for(;n.length<e&&o.length;){let r=0,c=-1;o.forEach((u,a)=>{let d=1/0;for(let m of n)d=Math.min(d,(u.x-m.x)**2*(h.W/h.H)**2+(u.y-m.y)**2);let l=d*(.6+u.s);l>c&&(c=l,r=a)}),n.push(o.splice(r,1)[0])}return n.map(r=>({x:+r.x.toFixed(5),y:+r.y.toFixed(5),l:+r.l.toFixed(3),e:+r.e.toFixed(3)}))}var P=h=>(h>=0?"+":"\u2212")+Math.abs(h).toFixed(2),A=class{constructor(e,{dprCap:t=2,overlay:i=null}={}){this.r=e,this.dprCap=t,this.overlay=i,this.s=Object.assign({},C),this.view={scale:1,ox:0,oy:0},this.mouse=null,this.vel=[0,0],this.par=[0,0],this.parT=[0,0],this.trail=[],this.hov=new Float32Array(64),this.hovV=new Float32Array(64),this.clicks=[],this.clk=new Float32Array(16),this.trackers=[],this.intro=1,this.introMode=-1,this.t0=0,this.time=0,this.last=0,this.raf=0,this.paused=!1,this.waveClock=-1.5,this.waveIdx=0,this.onFrame=null,this.override=null,this._tick=this._tick.bind(this),this._wake=()=>{document.hidden||(this.last=0,this.restart())},document.addEventListener("visibilitychange",this._wake),window.addEventListener("pageshow",this._wake),window.addEventListener("focus",this._wake),this._watch=setInterval(()=>{!this.paused&&!document.hidden&&this.dots&&this.raf&&performance.now()-this._reqAt>500&&this.restart()},500)}restart(){this.raf&&cancelAnimationFrame(this.raf),this.raf=0,this.kick()}setDots(e){this.r.setDots(e),this.dots=e,this.kick()}setSettings(e){this.s=Object.assign({},C,e),this.kick()}setTrackers(e){this.trackers=e||[];let t=this.trackers.length,i=[...Array(t).keys()],s=7;for(let o=t-1;o>0;o--){s=s*1103515245+12345>>>0;let n=s%(o+1);[i[o],i[n]]=[i[n],i[o]]}this.perm=i,this.kick()}activeTrackers(){let e=this.s,t=this.trackers,i=t.length;if(!e.trackers||!i||!(e.trackerCount>0))return[];let s=Math.min(e.trackerCount,Math.max(1,i>>1)),o=Math.max(.05,e.trackerRate||.6),n=s/o,r=[];for(let c=0;c<s;c++){let u=this.time+c*n/s+.35*n,a=Math.floor(u/n),d=u/n-a,l=d<.12?d/.12:d<.72?1:d<.9?1-(d-.72)/.18:0;if(l<=0)continue;let m=this.perm[((a*s+c)%i+i)%i];r.push({t:t[m],idx:m,v:l*l*(3-2*l),grow:d<.12?1-d/.12:0})}return r}live(){return this.s.effects!==!1&&!this.reduce}pointer(e,t){let i=performance.now();if(this.mouse&&this._pt){let o=Math.max(4,i-this._pt)/16.67,n=(e-this.mouse[0])/o,r=(t-this.mouse[1])/o;this.vel[0]+=(n-this.vel[0])*.5,this.vel[1]+=(r-this.vel[1])*.5}this._pt=i,this.mouse=[e,t];let s=this.r.canvas;this.parT=[Math.max(-1,Math.min(1,e/s.width*2-1)),Math.max(-1,Math.min(1,t/s.height*2-1))],this.kick()}leave(){this.mouse=null,this.parT=[0,0],this.kick()}click(e,t){!this.s.clickOn||this.reduce||(this.clicks.push({x:e,y:t,t0:performance.now()}),this.clicks.length>4&&this.clicks.shift(),this.kick())}play(e,t){if(!this.reduce){if(this.introMode=e!==void 0?D[e]??-1:D[this.s.intro]??-1,t&&(this.s.duration=t),this.introMode<0){this.intro=1,this.kick();return}this.intro=0,this.t0=0,this.kick()}}kick(){this.paused||(this.raf&&performance.now()-this._reqAt>300&&(cancelAnimationFrame(this.raf),this.raf=0),this.raf||(this._reqAt=performance.now(),this.raf=requestAnimationFrame(this._tick)))}_active(){let e=this.s,t=this.live();return this.intro<1||t&&(e.sway>0||e.twinkle>0||e.edge>0&&e.scatter>0||e.wave||e.disperse&&e.disperseStrength>0||e.trackers&&this.trackers.length>0||this.trail.length||this.clicks.length||Math.abs(this.par[0]-this.parT[0])+Math.abs(this.par[1]-this.parT[1])>.001)}_tick(e){this.raf=0;let t=this.last?Math.min(.1,(e-this.last)/1e3):.016;this.last=e;let i=this.s,s=this.live();if(s&&(this.time+=t,i.wave&&(this.waveClock+=t,this.waveClock>Math.max(i.waveInterval,1/Math.max(.05,i.waveSpeed))&&(this.waveClock=0,this.waveIdx++))),this.intro<1&&(this.t0||(this.t0=e),this.intro=Math.min(1,(e-this.t0)/1e3/Math.max(.1,i.duration))),this._pt&&e-this._pt>40){let u=Math.exp(-t*10);this.vel[0]*=u,this.vel[1]*=u}let o=Math.exp(-t*i.hoverReturn);for(let u of this.trail)u.z*=o;if(s&&i.hover&&this.mouse){let u=i.hoverRadius*this.dpr(),a=this.trail[this.trail.length-1],d=Math.max(-40,Math.min(40,this.vel[0])),l=Math.max(-40,Math.min(40,this.vel[1]));a&&Math.hypot(a.x-this.mouse[0],a.y-this.mouse[1])<u*.08?(a.x=this.mouse[0],a.y=this.mouse[1],a.z=1,a.vx=d,a.vy=l):(this.trail.push({x:this.mouse[0],y:this.mouse[1],z:1,vx:d,vy:l}),this.trail.length>16&&this.trail.shift())}this.trail=this.trail.filter(u=>u.z>.01),this.trail.forEach((u,a)=>{this.hov[a*4]=u.x,this.hov[a*4+1]=u.y,this.hov[a*4+2]=u.z,this.hovV[a*4]=u.vx,this.hovV[a*4+1]=u.vy});let n=Math.max(.2,i.clickDur||1.2)*1e3;this.clicks=this.clicks.filter(u=>e-u.t0<n),this.clicks.forEach((u,a)=>{this.clk[a*4]=u.x,this.clk[a*4+1]=u.y,this.clk[a*4+2]=Math.max(0,e-u.t0)/n});let r=1-Math.exp(-t*3);this.par[0]+=(this.parT[0]-this.par[0])*r,this.par[1]+=(this.parT[1]-this.par[1])*r;let c=this.uniforms();this.r.render(c),this.drawOverlay(c),this.onFrame&&this.onFrame(),this._active()&&this.kick()}dpr(){return Math.min(window.devicePixelRatio||1,this.dprCap)}waveUniform(){let e=this.s,t=this.dots;if(!this.live()||!e.wave||!t||this.waveClock<0)return null;let i=1/Math.max(.05,e.waveSpeed),s=this.waveClock/i;if(s>1)return null;let o=this.waveIdx*.6180339%1*Math.PI*2+.6,n=Math.cos(o),r=Math.sin(o),c=.07*Math.hypot(t.W,t.H),u=[0,t.W*n,t.H*r,t.W*n+t.H*r],a=Math.min(...u)-2.5*c,d=Math.max(...u)+2.5*c;return{wave:[a+(d-a)*s,n,r,e.waveStrength*.006*t.W],waveW:c}}dispUniform(){let e=this.s,t=this.dots;if(!e.disperse||!(e.disperseStrength>0)||!t)return null;let i=(e.disperseAngle||0)*Math.PI/180,s=e.disperseStrength;return[Math.cos(i),Math.sin(i),s*.4*Math.min(t.W,t.H),Math.min(.85,.05+.45*s)]}uniforms(e){let t=this.s,i=this.live();return Object.assign({stab:t.shapeOn?.7:0,radCap:this.capStep?t.size*this.capStep*.5*1.6:0,wave:null,waveW:1,scale:this.view.scale,ox:this.view.ox,oy:this.view.oy,size:t.size,gain:t.compensate?X(t.size,t.grid==="hex"&&!(t.shapeOn&&t.shape>0)):1,bg:t.bg,transparent:!0,time:this.time,intro:this.intro,introMode:this.intro<1?this.introMode:-1,twinkle:i?t.twinkle:0,hoverR:t.hoverRadius*this.dpr(),hoverForce:t.hover?t.hoverForce:0,hoverDrag:t.hover?t.hoverDrag:0,hov:this.hov,hovV:this.hovV,hovN:i&&t.hover?this.trail.length:0,hoverSoft:t.hoverSoft??.75,clk:this.clk,clkN:i?this.clicks.length:0,clkP:[{wave:0,pulse:1,scatter:2}[t.clickType]??0,t.clickStrength??1,(t.clickRadius||280)*this.dpr(),0],par:this.par,parallax:i?t.parallax:0,sway:i?t.sway:0,edge:t.edge,scatter:t.scatter,disp:this.dispUniform()},this.waveUniform(),this.override,e)}project(e,t){let i=this.dots;if(!i)return null;let s=e.x*i.W,o=e.y*i.H,n=Math.min(1,Math.max(0,e.y))*.85+e.l*.15-.5,r=(t.par?t.par[0]:0)*(t.parallax||0)*n*.03*i.W,c=(t.par?t.par[1]:0)*(t.parallax||0)*n*.03*i.W;if(r+=Math.sin(t.time*.35)*(t.sway||0)*n*.018*i.W,c+=.5*Math.sin(t.time*.27+1.3)*(t.sway||0)*n*.018*i.W,t.wave&&t.wave[3]>0){let a=(s*t.wave[1]+o*t.wave[2]-t.wave[0])/t.waveW,d=Math.exp(-a*a),l=Math.sin(a*Math.PI);r+=t.wave[1]*l*d*t.wave[3],c+=t.wave[2]*l*d*t.wave[3]}let u=1-(t.stab||0)*e.e;return{x:(s+r*u)*t.scale+t.ox,y:(o+c*u)*t.scale+t.oy,nx:(s+r)/i.W*2-1,ny:1-(o+c)/i.H*2,nz:n*2}}drawOverlay(e){let t=this.overlay;if(!t)return;let i=t.getContext("2d"),s=this.s,o=this.dpr();if((t.width!==this.r.canvas.width||t.height!==this.r.canvas.height)&&(t.width=this.r.canvas.width,t.height=this.r.canvas.height),i.clearRect(0,0,t.width,t.height),e.original)return this.drawCursor(i,o);let n=this.intro>=1?1:Math.max(0,(this.intro-.6)/.4),r=n>0?this.activeTrackers():[];if(r.length){let c=r.map(l=>Object.assign(this.project(l.t,e),{v:l.v*n,idx:l.idx,grow:l.grow}));if(i.save(),s.trackerLinks&&c.length>1){i.lineWidth=o;for(let l=1;l<c.length;l++){let m=0,v=1/0;for(let p=0;p<l;p++){let w=(c[p].x-c[l].x)**2+(c[p].y-c[l].y)**2;w<v&&(v=w,m=p)}i.strokeStyle=`rgba(255,255,255,${(.16*Math.min(c[l].v,c[m].v)).toFixed(3)})`,i.beginPath(),i.moveTo(c[l].x,c[l].y),i.lineTo(c[m].x,c[m].y),i.stroke()}}let u=5*o;i.lineWidth=Math.max(1,1.2*o),i.font=`${10.5*o}px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace`,i.textBaseline="middle",i.shadowColor="rgba(0,0,0,0.85)",i.shadowBlur=3*o;let a=[],d=(l,m,v,p)=>l>=0&&m>=0&&l+v<=t.width&&m+p<=t.height&&!a.some(w=>l<w[0]+w[2]&&l+v>w[0]&&m<w[1]+w[3]&&m+p>w[1]);c.forEach(l=>a.push([l.x-13*o,l.y-13*o,26*o,26*o])),c.forEach(l=>{let m=13*o*(1+.6*l.grow),v=Math.round(l.x)+.5,p=Math.round(l.y)+.5;i.globalAlpha=l.v,i.strokeStyle="rgba(255,255,255,0.9)",i.fillStyle="rgba(255,255,255,0.85)",i.beginPath();for(let[M,f]of[[-1,-1],[1,-1],[-1,1],[1,1]])i.moveTo(v+M*m,p+f*(m-u)),i.lineTo(v+M*m,p+f*m),i.lineTo(v+M*(m-u),p+f*m);i.moveTo(v-3*o,p),i.lineTo(v+3*o,p),i.moveTo(v,p-3*o),i.lineTo(v,p+3*o),i.stroke();let w=`${String(l.idx+1).padStart(2,"0")}  ${P(l.nx)} ${P(l.ny)} ${P(l.nz)}`,b=i.measureText(w).width,E=13*o,R=6*o,y=13*o;for(let[M,f]of[[v+y+R,p-y-2*o],[v+y+R,p+y-E+2*o],[v-y-R-b,p-y-2*o],[v-y-R-b,p+y-E+2*o]])if(d(M,f,b,E)){i.fillText(w,M,f+E/2),a.push([M,f,b,E]);break}}),i.restore()}this.drawCursor(i,o)}drawCursor(e,t){if(!this.s.cursorRing||!this.mouse)return;let[i,s]=this.mouse;e.save(),e.strokeStyle="rgba(255,255,255,0.9)",e.lineWidth=1.2*t,e.beginPath(),e.arc(i,s,13*t,0,Math.PI*2),e.stroke(),e.fillStyle="#F6E7C8",e.beginPath(),e.arc(i,s,3*t,0,Math.PI*2),e.fill(),e.restore()}draw(){this.kick()}stop(){cancelAnimationFrame(this.raf),this.raf=0}dispose(){this.stop(),clearInterval(this._watch),document.removeEventListener("visibilitychange",this._wake),window.removeEventListener("pageshow",this._wake),window.removeEventListener("focus",this._wake)}};var H={},_=[];function N(h){let e=atob(h),t=new Uint8Array(e.length);for(let i=0;i<e.length;i++)t[i]=e.charCodeAt(i);return t}function q(h,e){return H[h]=e,e}function j(h,e,t={}){let i=typeof h=="string"?document.querySelector(h):h;if(!i)return console.error(`[DotScene] Container "${h}" not found.`),null;let s=typeof e=="string"?H[e]:e;if(!s)return console.error(`[DotScene] Scene "${e}" is not registered. Include data/${e}.js first.`),null;getComputedStyle(i).position==="static"&&(i.style.position="relative"),i.clientHeight||(i.style.minHeight="320px");let o=Object.assign({fit:"contain",playOnVisible:!0},s.settings,t,{effects:!0}),n=document.createElement("canvas");n.style.cssText="position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:pan-y",i.appendChild(n);let r=document.createElement("canvas");r.style.cssText="position:absolute;inset:0;width:100%;height:100%;display:block;pointer-events:none",i.appendChild(r),o.transparent||(i.style.background=o.bg),n.style.cursor=o.cursorRing?"none":"";let c=new I(n),u=s.n,a=new A(c,{dprCap:s.web?1.25:u>5e5?1.5:2,overlay:r});if(a.capStep=s.su||0,a.reduce=matchMedia("(prefers-reduced-motion: reduce)").matches,!s._dots){let f=N(s.pos),x=new Uint16Array(s.tw*s.th*3);x.set(new Uint16Array(f.buffer,0,f.length>>1));let g=new Uint8Array(s.tw*s.th*4),k=N(s.colors);if(s.rgb)for(let T=0,S=0;T<s.n;T++,S+=3)g[T*4]=k[S],g[T*4+1]=k[S+1],g[T*4+2]=k[S+2],g[T*4+3]=255;else g.set(k);s._dots={n:s.n,tw:s.tw,th:s.th,W:s.W,H:s.H,s0:s.s0,pos:x,colors:g}}let d=s._dots;a.setSettings(o),a.setDots(d),a.setTrackers(s.trackers||F(d));function l(){let f=a.dpr(),x=i.clientWidth,g=i.clientHeight;n.width=Math.max(1,Math.round(x*f)),n.height=Math.max(1,Math.round(g*f));let k=o.fit==="cover"?0:L(o,s.W,s.H),T=(o.fit==="cover"?Math.max:Math.min)(n.width/(s.W+k*2),n.height/(s.H+k*2));a.view={scale:T,ox:(n.width-s.W*T)/2,oy:(n.height-s.H*T)/2};if(o.align==="bottom"){let B=s._bbox||(s._bbox=(()=>{let P=d.pos,C=d.colors,x0=1/0,y0=1/0,x1=-1/0,y1=-1/0;for(let q=0;q<d.n;q++){let A=C[q*4+3],Y=.2126*C[q*4]+.7152*C[q*4+1]+.0722*C[q*4+2];if(A<40||Y*A/255<(o.fitLum||150))continue;let X=P[q*3]/65535*s.W,Z=P[q*3+1]/65535*s.H;X<x0&&(x0=X),X>x1&&(x1=X),Z<y0&&(y0=Z),Z>y1&&(y1=Z)}return x0<x1?[x0,y0,x1,y1]:[0,0,s.W,s.H]})()),r=n.width/Math.max(1,x),pt=(o.padTop||0)*r,pb=(o.padBottom||0)*r,ps=(o.padSide||0)*r,bw=B[2]-B[0]+k*2,bh=B[3]-B[1]+k*2,S=Math.min((n.width-ps*2)/bw,(n.height-pt-pb)/bh);a.view={scale:S,ox:(n.width-(B[2]-B[0])*S)/2-B[0]*S,oy:n.height-pb-k*S-B[3]*S}}a.draw()}let m=o.intro&&o.intro!=="none";a.paused=!!o.playOnVisible;let v=!1,p=()=>{v||(v=!0,m?a.play(o.intro,o.duration):a.draw())},w=new ResizeObserver(l);w.observe(i);let b=!1,E=()=>{let f=b&&!document.hidden;a.paused=!f,f?(a.last=0,a.kick()):a.stop()},R=new IntersectionObserver(f=>{b=f[f.length-1].isIntersecting,b&&o.playOnVisible&&p(),E()},{threshold:.2});R.observe(i),document.addEventListener("visibilitychange",E),c.onRestore=()=>{l(),a.kick()},n.addEventListener("pointermove",f=>{let x=n.getBoundingClientRect(),g=n.width/Math.max(1,x.width);a.pointer((f.clientX-x.left)*g,(f.clientY-x.top)*g)}),n.addEventListener("pointerleave",()=>a.leave());let y=null;n.addEventListener("pointerdown",f=>{y=[f.clientX,f.clientY]}),n.addEventListener("pointerup",f=>{if(!y||Math.hypot(f.clientX-y[0],f.clientY-y[1])>6)return;y=null;let x=n.getBoundingClientRect(),g=n.width/Math.max(1,x.width);a.click((f.clientX-x.left)*g,(f.clientY-x.top)*g)}),l(),o.playOnVisible||(a.paused=!1,p());let M={el:i,name:s.name,count:u,player:a,play(f,x){return v=!0,a.play(f||o.intro||"sweep",x),M},setOptions(f){return Object.assign(o,f),a.setSettings(o),n.style.cursor=o.cursorRing?"none":"",l(),M},get options(){return Object.assign({},o)},getDot(f){let x=f*3,g=f*4,k=d.colors,T=d.pos;return{x:T[x]/65535*s.W,y:T[x+1]/65535*s.H,size:s.s0/(T[x+2]>>8),contour:(T[x+2]&255)/255,r:k[g],g:k[g+1],b:k[g+2],a:k[g+3]}},destroy(){a.dispose(),w.disconnect(),R.disconnect(),document.removeEventListener("visibilitychange",E),c.dispose(),n.remove(),_.splice(_.indexOf(M),1)}};return _.push(M),M}window.DotScene={version:"1.1.0",register:q,mount:j,instances:_,get:h=>_.find(e=>e.el===(typeof h=="string"?document.querySelector(h):h))};})();
