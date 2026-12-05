/* MISSION · The threat — живий слайд: 3D-глобус (UCDP GED 2025) + три плашки-регіони.
   Розкадровка: Figma 1:2384 (00 Rise → 01 Intro → 02 WORLD → 03 EUROPE → 04 MIDDLE EAST).
   Глобус — з прототипу «The threat — глобус і плашки»; текст — живий HTML (Cy Grotesk Std). */
import * as THREE from 'three';
import { LineSegments2 } from 'three/examples/jsm/lines/LineSegments2.js';
import { LineSegmentsGeometry } from 'three/examples/jsm/lines/LineSegmentsGeometry.js';
import { LineMaterial } from 'three/examples/jsm/lines/LineMaterial.js';
import { G } from './globe-data.js';

const SOFT='cubic-bezier(.33,1,.68,1)', SNAP='cubic-bezier(.16,1,.3,1)', INOUT='cubic-bezier(.65,0,.35,1)';
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const $=(s,r)=>(r||document).querySelector(s), $$ = (s,r=document) => [...r.querySelectorAll(s)];
const anim = (e,kf,o) => reduced ? null : e.animate(kf,{fill:'both',easing:SOFT,...o});

/* ---------- сцена 1920×1080 ---------- */
const stage = $('#stage');
function fit(){ const s=Math.min(innerWidth/1920, innerHeight/1080);
  stage.style.transform=`translate(${(innerWidth-1920*s)/2}px,${(innerHeight-1080*s)/2}px) scale(${s})`; }
addEventListener('resize', fit); fit();

/* ================= 3D-ГЛОБУС ================= */
const dec16=s=>{const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return new Int16Array(u.buffer);};
const decF=s=>{const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return new Float32Array(u.buffer);};
const D=Math.PI/180;
const ll=(lon,lat,r)=>[r*Math.cos(lat*D)*Math.sin(lon*D), r*Math.sin(lat*D), r*Math.cos(lat*D)*Math.cos(lon*D)];
const cv=$('#gl');
const DPR=Math.min(2,window.devicePixelRatio||1);
const renderer=new THREE.WebGLRenderer({canvas:cv,antialias:true,alpha:false});
renderer.setPixelRatio(DPR);renderer.setSize(1920,1080,false);renderer.setClearColor(0x000000,1);
const scene=new THREE.Scene();
const cam=new THREE.PerspectiveCamera(30,1920/1080,0.01,100);
const earth=new THREE.Group();scene.add(earth);
const U={uEU:{value:0},uME:{value:0},uR:{value:700},uDPR:{value:1},uMask:{value:null}};

async function buildGlobe(){
  const maskImg=new Image();maskImg.src='data:image/png;base64,'+G.mask;await maskImg.decode();
  const mtex=new THREE.Texture(maskImg);mtex.needsUpdate=true;mtex.minFilter=THREE.LinearFilter;mtex.generateMipmaps=false;U.uMask.value=mtex;
  const mc=document.createElement('canvas');mc.width=maskImg.width;mc.height=maskImg.height;const mx=mc.getContext('2d');mx.drawImage(maskImg,0,0);const md=mx.getImageData(0,0,mc.width,mc.height).data;
  const maskAt=(lon,lat)=>{const x=Math.min(mc.width-1,Math.max(0,Math.floor((lon+180)/360*mc.width))),y=Math.min(mc.height-1,Math.max(0,Math.floor((90-lat)/180*mc.height)));const i=(y*mc.width+x)*4;return [md[i],md[i+1],md[i+2]];};
  // поверхня: сітка точок на суші + підсвітка регіону
  earth.add(new THREE.Mesh(new THREE.SphereGeometry(1,160,120),new THREE.ShaderMaterial({uniforms:U,
   vertexShader:`varying vec3 vP;varying vec3 vN;varying vec3 vV;void main(){vP=position;vec4 mv=modelViewMatrix*vec4(position,1.);vN=normalize(normalMatrix*position);vV=normalize(-mv.xyz);gl_Position=projectionMatrix*mv;}`,
   fragmentShader:`uniform sampler2D uMask;uniform float uEU,uME,uR,uDPR;varying vec3 vP;varying vec3 vN;varying vec3 vV;
   #define PI 3.14159265
   void main(){vec3 p=normalize(vP);float lat=asin(p.y);float lon=atan(p.x,p.z);
    vec3 m=texture2D(uMask,vec2(lon/(2.*PI)+.5,.5+lat/PI)).rgb;
    float L=log2(max(uR,300.)/700.);float li=floor(L);float lt=fract(L);
    float sp0=.013*exp2(-li);
    vec2 q=vec2(lon*cos(lat),lat);
    vec2 g0=q/sp0;vec2 f0=fract(g0+.5)-.5;float px0=length(fwidth(g0));float k0=1.-smoothstep(.55,1.35,length(f0)/px0/uDPR);
    vec2 g1=q/(sp0*.5);vec2 f1=fract(g1+.5)-.5;float px1=length(fwidth(g1));float k1=1.-smoothstep(.55,1.35,length(f1)/px1/uDPR);
    float dotm=max(k0,k1*smoothstep(.25,1.,lt));
    float facing=clamp(dot(vN,vV),0.,1.);
    float reg=max(m.g*uEU,m.b*uME);
    vec3 col=vec3(.004,.004,.016)+m.r*dotm*vec3(.74,.76,1.)*(.16+.16*facing+.14*reg);
    col+=vec3(.22,.23,.9)*reg*.09*smoothstep(.2,.6,m.r);
    col+=vec3(.12,.12,.45)*pow(1.-facing,3.)*.8;
    gl_FragColor=vec4(col,1.);}`,extensions:{derivatives:true}})));
  // контури країн: решта / Європа / Близький Схід
  const BL={rest:[],eu:[],me:[]};
  {const s=dec16(G.bor),n=s.length/4;for(let i=0;i<n;i++){const a=[s[4*i]/100,s[4*i+1]/100],b=[s[4*i+2]/100,s[4*i+3]/100];
   const mm=maskAt((a[0]+b[0])/2,(a[1]+b[1])/2);const key=mm[1]>60?'eu':mm[2]>60?'me':'rest';
   BL[key].push(...ll(a[0],a[1],1.0015),...ll(b[0],b[1],1.0015));}}
  mkLines([...BL.rest,...BL.eu,...BL.me],0x4a4cff,.12,4);mkLines(BL.rest,0x5f61ff,.85,1.2);
  mEU=mkLines(BL.eu,0x5f61ff,.85,1.2);mME=mkLines(BL.me,0x5f61ff,.85,1.2);
  // гарячі точки UCDP GED 2025 (червоні — 13 війн, жовті — інше)
  {const h=decF(G.hot),n=h.length/4,p=new Float32Array(n*3),ty=new Float32Array(n),sz=new Float32Array(n);
   for(let i=0;i<n;i++){p.set(ll(h[4*i],h[4*i+1],1.003),3*i);ty[i]=h[4*i+2];sz[i]=h[4*i+3];}
   const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('aType',new THREE.BufferAttribute(ty,1));g.setAttribute('aSz',new THREE.BufferAttribute(sz,1));
   const hp=new THREE.Points(g,hotMat);hp.renderOrder=3;earth.add(hp);}
}
const res=new THREE.Vector2(1920*DPR,1080*DPR);U.uDPR.value=DPR;
const mkLines=(arr,color,op,w)=>{const g=new LineSegmentsGeometry();g.setPositions(arr);const m=new LineMaterial({color,linewidth:w,transparent:true,opacity:op,depthWrite:false});m.resolution.copy(res);const l=new LineSegments2(g,m);l.renderOrder=2;earth.add(l);return m;};
let mEU=null,mME=null;
const hotMat=new THREE.ShaderMaterial({transparent:true,depthWrite:false,depthTest:false,blending:THREE.AdditiveBlending,uniforms:{uT:{value:0},uPx:{value:1},uDim:{value:0}},
 vertexShader:`attribute float aType;attribute float aSz;uniform float uT,uPx;varying vec3 vC;varying float vA;
 float h(vec3 p){return fract(sin(dot(p,vec3(12.9898,78.233,37.719)))*43758.5453);}
 void main(){vec4 mv=modelViewMatrix*vec4(position,1.);vec3 n=normalize(normalMatrix*position);float f=clamp(dot(n,normalize(-mv.xyz)),0.,1.);
  float ph=h(position);float tw=.75+.25*sin(uT*1.6+ph*30.);
  vC=mix(vec3(1.,.62,.3),vec3(1.,.2,.24),aType);vA=f*tw;gl_PointSize=uPx*(12.+46.*aSz*aSz)*(.5+.6*f);gl_Position=projectionMatrix*mv;}`,
 fragmentShader:`uniform float uDim;varying vec3 vC;varying float vA;void main(){vec2 c=gl_PointCoord-.5;float d=dot(c,c);if(d>.25)discard;float core=exp(-d*90.);float halo=exp(-d*9.)*.45;vec3 cc=vC*halo+mix(vC,vec3(1.,.8,.75),.25)*core;float k=core+halo;gl_FragColor=vec4(cc*vA*1.4*(1.-uDim*.35),k*vA);}`});
// обідок атмосфери
scene.add(new THREE.Mesh(new THREE.SphereGeometry(1.025,96,64),new THREE.ShaderMaterial({transparent:true,side:THREE.BackSide,depthWrite:false,blending:THREE.AdditiveBlending,
 vertexShader:`varying vec3 vN;varying vec3 vV;void main(){vec4 mv=modelViewMatrix*vec4(position,1.);vN=normalize(normalMatrix*normal);vV=normalize(-mv.xyz);gl_Position=projectionMatrix*mv;}`,
 fragmentShader:`varying vec3 vN;varying vec3 vV;void main(){float r=pow(clamp(1.-abs(dot(vN,vV)),0.,1.),2.5);float a=smoothstep(.0,.5,r)*smoothstep(1.,.8,r);gl_FragColor=vec4(vec3(.28,.29,1.)*a*.5,a*.5);}`})));
// дуги між точками конфліктів
const arcs=[];
{let sd=11;const rnd=()=>(sd=(sd*16807)%2147483647)/2147483647;
 const HUBS=[[30.5,50.4],[37.6,48],[34.4,31.4],[32.5,15.6],[44.2,15.4],[96,21],[13,11.5],[-1.5,13],[29.2,-1.6],[45,2],[70,33],[36.2,35],[-72.3,18.6],[10.4,51.2],[44,36.2]];
 const COLS=[0x5fd3c9,0xc24bd6,0x6fe07a,0x8b8dff,0xffffff];
 const V=(lon,lat)=>new THREE.Vector3(...ll(lon,lat,1));
 const endDots=[];
 for(let i=0;i<30;i++){
  const a=HUBS[Math.floor(rnd()*HUBS.length)];let b;
  if(rnd()<.55)b=HUBS[Math.floor(rnd()*HUBS.length)];else b=[a[0]+(rnd()-.5)*160,Math.max(-60,Math.min(72,a[1]+(rnd()-.5)*90))];
  const A=V(a[0],a[1]),B=V(b[0],b[1]);const ang=A.angleTo(B);if(ang<.12)continue;
  const h=.05+ang*(.22+rnd()*.35);const N=96,p=[];
  const q=new THREE.Quaternion().setFromUnitVectors(A,B);
  for(let k=0;k<=N;k++){const s=k/N;const vv=A.clone().applyQuaternion(new THREE.Quaternion().slerp(q,s));vv.multiplyScalar(1.004+h*Math.sin(Math.PI*s));p.push(vv);}
  const col=COLS[Math.floor(rnd()*COLS.length)];
  if(col===0xffffff){
   const pts=[];for(let k=0;k<p.length;k+=2)pts.push(p[k].x,p[k].y,p[k].z);
   const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pts,3));
   const o=new THREE.Points(g,new THREE.PointsMaterial({color:0xffffff,size:2*DPR,sizeAttenuation:false,transparent:true,opacity:.45,depthWrite:false}));earth.add(o);arcs.push({g,n:pts.length/3,kind:'p',d:rnd()*1.2});
  }else{
   const pos=[];for(let k=0;k<N;k++)pos.push(p[k].x,p[k].y,p[k].z,p[k+1].x,p[k+1].y,p[k+1].z);
   const g=new LineSegmentsGeometry();g.setPositions(pos);
   const m=new LineMaterial({color:col,linewidth:1.1,transparent:true,opacity:.45,depthWrite:false});m.resolution.copy(res);
   earth.add(new LineSegments2(g,m));arcs.push({g,n:N,kind:'l',d:rnd()*1.2});
  }
  endDots.push(A.x*1.004,A.y*1.004,A.z*1.004,B.x*1.004,B.y*1.004,B.z*1.004);
 }
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(endDots,3));
 earth.add(new THREE.Points(g,new THREE.PointsMaterial({color:0xffffff,size:3.5*DPR,sizeAttenuation:false,transparent:true,opacity:.6,depthWrite:false})));
}
let arcT0=-1;
const drawArcs=n=>{const tt=arcT0<0?0:(n-arcT0)/1000;
 arcs.forEach(a=>{const p=Math.max(0,Math.min(1,(tt-a.d)/1.4));const e=1-Math.pow(1-p,3);const k=Math.floor(a.n*e);
  if(a.kind==='l')a.g.instanceCount=k;else a.g.setDrawRange(0,k);});};
drawArcs(0);

// камера: центр (cx,cy) і радіус глобуса в пікселях кадру
const T=Math.tan(15*D);
const frame=(cx,cy,rPx)=>{const ang=Math.atan(rPx/540*T);const d=1/Math.sin(ang);cam.position.set(0,0,d);cam.lookAt(0,0,0);
 cam.setViewOffset(1920,1080,960-cx,540-cy,1920,1080);cam.updateProjectionMatrix();hotMat.uniforms.uPx.value=DPR*Math.max(.8,Math.min(1.3,rPx/900));U.uR.value=rPx;};
const S={intro:{cx:960,cy:770,r:720,lon:40,lat:20},w:{cx:1240,cy:600,r:880,lon:22,lat:4},e:{cx:1300,cy:560,r:1250,lon:15,lat:50},m:{cx:1330,cy:360,r:1250,lon:44,lat:34}};
const qOf=(lon,lat)=>new THREE.Quaternion().setFromEuler(new THREE.Euler(lat*D,-lon*D,0,'XYZ'));
let riseT0=-1, spin=true, spinLon=S.intro.lon, from=null, to=null, tT0=0, tDur=1, eTo=0, mTo=0, gKey=null;
let cur={cx:S.intro.cx,cy:S.intro.cy+1300,r:S.intro.r,q:qOf(S.intro.lon,S.intro.lat)};
const setGlobe=(key,dur)=>{if(key===gKey&&!spin)return;gKey=key;const s=S[key];spin=false;from={...cur,q:cur.q.clone()};to={cx:s.cx,cy:s.cy,r:s.r,q:qOf(s.lon,s.lat)};tT0=performance.now();tDur=dur*1000;eTo=key==='e'?1:0;mTo=key==='m'?1:0;};
const eio=p=>p<.5?4*p*p*p:1-Math.pow(-2*p+2,3)/2;
const blue=new THREE.Color(0x5f61ff),bright=new THREE.Color(0x9a9cff);
let last=performance.now();
const loop=n=>{const dt=Math.min(.05,(n-last)/1000);last=n;
 if(spin){spinLon+=dt*9;cur.q=qOf(spinLon,S.intro.lat);if(riseT0>=0){const p=Math.min(1,(n-riseT0)/1400),e=1-Math.pow(1-p,3);cur.cy=S.intro.cy+(1-e)*1300;cur.r=S.intro.r*(.86+.14*e);}}
 else if(to){const p=Math.min(1,(n-tT0)/tDur),e=eio(p);
  cur.cx=from.cx+(to.cx-from.cx)*e;cur.cy=from.cy+(to.cy-from.cy)*e;
  cur.r=(from.r+(to.r-from.r)*e)*(1-0.22*Math.sin(Math.PI*p));cur.q=from.q.clone().slerp(to.q,e);}
 const drift=spin?0:Math.sin(n/3200)*1.2;
 earth.quaternion.copy(cur.q).multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0),-drift*D));
 const k=Math.min(1,dt*2.5);U.uEU.value+=(eTo-U.uEU.value)*k;U.uME.value+=(mTo-U.uME.value)*k;
 if(mEU){mEU.color.copy(blue).lerp(bright,U.uEU.value);mEU.linewidth=1.2+.5*U.uEU.value;mME.color.copy(blue).lerp(bright,U.uME.value);mME.linewidth=1.2+.5*U.uME.value;}
 hotMat.uniforms.uT.value=n/1000;
 drawArcs(n);frame(cur.cx,cur.cy,cur.r);renderer.render(scene,cam);requestAnimationFrame(loop);};

/* ================= ТЕКСТ І ПЛАШКИ ================= */
const tiles=$$('.tile'), KEYS=['w','e','m'];
const INTERVAL=6000, IDLE=10000;
let active=-1, timers=[], autoT=null, idleT=null, progT0=0, auto=true;
const at=(ms,f)=>timers.push(setTimeout(f,ms));
const clearAll=()=>{timers.forEach(clearTimeout);timers=[];clearTimeout(autoT);clearTimeout(idleT);};

function activate(i,fromAuto){
  active=i;
  tiles.forEach((t,k)=>{t.classList.toggle('on',k===i);t.setAttribute('aria-pressed',k===i);$('.prog',t).style.transform=k===i&&!fromAuto?'none':'scaleX(0)';});
  setGlobe(KEYS[i],1.5);
  if(auto&&fromAuto){progT0=performance.now();clearTimeout(autoT);autoT=setTimeout(()=>activate((i+1)%3,true),INTERVAL);}
}
let progDur=0;
const prog=()=>{if(active>=0&&(auto||progDur)){const p=Math.min(1,(performance.now()-progT0)/(auto?INTERVAL:progDur));$('.prog',tiles[active]).style.transform=`scaleX(${p})`;}requestAnimationFrame(prog);};
requestAnimationFrame(prog);
tiles.forEach((t,i)=>t.addEventListener('click',()=>{
  if(!stage.classList.contains('live'))return;
  auto=false;clearTimeout(autoT);activate(i,false);$('.prog',tiles[i]).style.transform='scaleX(0)';progT0=performance.now();progDur=IDLE;clearTimeout(idleT);
  idleT=setTimeout(()=>{auto=true;progDur=0;activate((active+1)%3,true);},IDLE);}));

// поява тексту (motionmaxxing: поява гальмує; рядки — з-під маски цілими)
let hides=[];
function textIn(){
  hides.forEach(a=>a&&a.cancel());hides=[];
  anim($('#lab'),[{clipPath:'inset(0 100% 0 0)'},{clipPath:'inset(0 0 0 0)'}],{duration:420,easing:SNAP});
  anim($('#logo'),[{transform:'translateY(-14px)',filter:'blur(4px)',opacity:0,offset:0},{opacity:1,offset:.3},{transform:'none',filter:'blur(0)',opacity:1}],{duration:460,delay:80});
  $$('#headline .li').forEach((l,i)=>anim(l,[{transform:'translateY(118%)'},{transform:'none'}],{duration:760,delay:200+i*170,easing:SNAP}));
  tiles.forEach((t,i)=>{
    anim(t,[{transform:'translateY(64px)',filter:'blur(8px)',opacity:0,offset:0},{opacity:1,offset:.3},{transform:'none',filter:'blur(0)',opacity:1}],{duration:560,delay:600+i*150});
    anim($('.bar',t),[{transform:'scaleX(0)'},{transform:'none'}],{duration:700,delay:640+i*150,easing:INOUT});
  });
}
function hideText(){
  document.getAnimations().filter(a=>a.effect&&a.effect.target&&a.effect.target.closest&&a.effect.target.closest('#stage')).forEach(a=>a.cancel());
  hides=[$('#lab'),$('#logo'),...$$('#headline .li'),...tiles].map(e=>anim(e,[{opacity:0},{opacity:0}],{duration:1}));
}

function start(){
  clearAll();auto=true;active=-1;stage.classList.remove('live');
  tiles.forEach(t=>{t.classList.remove('on');$('.prog',t).style.transform='scaleX(0)';});
  spin=true;to=null;eTo=0;mTo=0;gKey=null;
  cur={cx:S.intro.cx,cy:S.intro.cy+1300,r:S.intro.r,q:qOf(spinLon,S.intro.lat)};
  riseT0=performance.now();arcT0=performance.now()+700;
  if(reduced){arcT0=-1e9;setGlobe('w',0.01);stage.classList.add('live');activate(0,false);return;}
  hideText();
  at(2300,()=>setGlobe('w',2));       // 0–1.4 с: виїжджає знизу; 0.7–2.3 с дуги; 2.3–4.3 с поворот до Африки
  at(3500,textIn);                     // 3.5 хедер → 3.7 заголовок → 4.1/4.25/4.4 плашки
  at(4700,()=>{stage.classList.add('live');activate(0,true);});
}

/* ================= ПАНЕЛЬ ================= */
const panel=$('#panel');let idle;
addEventListener('mousemove',()=>{panel.classList.add('awake');clearTimeout(idle);idle=setTimeout(()=>panel.classList.remove('awake'),2000);});
const fullscreen=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen?.().catch(()=>{});
$('#fs').onclick=fullscreen;
$('#replay').onclick=start;
$('#next').onclick=()=>dispatchEvent(new CustomEvent('deck:next'));
addEventListener('keydown',e=>{
  if(e.key==='f'||e.key==='F')fullscreen();
  else if(e.key==='ArrowRight'||e.key==='PageDown')dispatchEvent(new CustomEvent('deck:next'));
  else if(['1','2','3'].includes(e.key)&&stage.classList.contains('live'))tiles[+e.key-1].click();
});

/* старт: шрифти + глобус зібраний і скомпільований → 2 кадри → поїхали */
hideText();
(async()=>{
  await Promise.all([document.fonts.ready,buildGlobe()]);
  renderer.compile(scene,cam);
  requestAnimationFrame(loop);
  const kick=()=>requestAnimationFrame(()=>requestAnimationFrame(start));
  if(document.visibilityState==='visible')kick();
  else document.addEventListener('visibilitychange',function v(){if(document.visibilityState==='visible'){document.removeEventListener('visibilitychange',v);kick();}});
})();
