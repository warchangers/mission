/* MISSION · People on a Mission — Figma Section 3 (1:2118).
   Одна шкала часу (с):
   0–3.75   Lottie, частина 1: знак [M] → «People on a Mission» → знак [M] (кадри 0–225)
   3.33–5.9 сфера: 16 карток вилітають з дужок знака і крутяться навколо нього; Lottie тримає кадр 225
   5.93→    Lottie, частина 2: знак стискається у вордмарк [MISSION] (кадри 225–330, центральна клітинка);
            одночасно 8 карток злітають зі сфери у свої клітинки й стають фото, решта гасне до центру
   ~7.1→    лінії сітки, тексти людей, шапка (фрейм 84). Механіка сфери — з прототипу «People on a Mission — сфера». */
{
const $ = (s,r=document) => r.querySelector(s), $$ = (s,r=document) => [...r.querySelectorAll(s)];
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const stage = $('#stage'), scene = $('#scene');
function fit(){ const s=Math.min(innerWidth/1920, innerHeight/1080);
  stage.style.transform=`translate(${(innerWidth-1920*s)/2}px,${(innerHeight-1080*s)/2}px) scale(${s})`; }
addEventListener('resize', fit); fit();

/* ---------- шкала ---------- */
const FPS = 60, HOLD_F = 225, LAND_F = 330, LAST_F = 424;
const S0 = 200/FPS;                 // знак закривається — картки починають вилітати
const SPIN = 2.55;                  // оберт сфери
const FLY0 = S0 + 2.6;              // картки летять у сітку; Lottie продовжує
const RESUME = FLY0;
const LINES0 = FLY0 + 1.15, TEXT0 = FLY0 + 1.45, HEAD0 = FLY0 + 1.9;
const T_END = FLY0 + 2.7;

const cl=x=>Math.max(0,Math.min(1,x)), seg=(t,a,b)=>cl((t-a)/(b-a));
const eo=p=>1-Math.pow(1-p,3), eio=p=>p<.5?4*p*p*p:1-Math.pow(-2*p+2,3)/2, lerp=(a,b,p)=>a+(b-a)*p;

/* ---------- Lottie (анімація лого й тексту) ---------- */
const lot = lottie.loadAnimation({container:$('#lottie'), renderer:'svg', loop:false, autoplay:false,
  animationData: window.PEOPLE_LOGO_ANIM, rendererSettings:{preserveAspectRatio:'xMidYMid meet'}});
const lotFrame = t => t < RESUME ? Math.min(HOLD_F, t*FPS) : Math.min(LAST_F, HOLD_F + (t-RESUME)*FPS);
let lastF = -1;
const drawLottie = t => { const f = Math.round(lotFrame(t)*2)/2; if(f!==lastF){ lot.goToAndStop(f, true); lastF=f; } };

/* ---------- сітка (фрейм 84) ---------- */
const ROWS=[173,449,722], RH=[276,273,279], COLS=[100,680.33,1260.67];
const SLOTS=[[0,0],[0,1],[0,2],[1,0],[1,2],[2,0],[2,1],[2,2]];
const cellOf=i=>{const [r,c]=SLOTS[i];return {x:COLS[c],y:ROWS[r],h:RH[r]};};
const cells = SLOTS.map((_,i)=>$(`.cell[data-i="${i+1}"]`));

/* ---------- сфера (з прототипу) ---------- */
const BR = {L:[627,397,230,285], R:[1064,397,230,285]};      // дужки знака в кадрі 225
const N=16, CW=386*0.38, CH=518*0.38, R0=560, CX=960, CY=540;
const mk=(cls,html)=>{const d=document.createElement('div');d.className=cls;d.innerHTML=html;scene.appendChild(d);return d;};
const sph=[]; for(let k=0;k<N;k++) sph.push(mk('sc',''));
const fly=[]; for(let i=0;i<8;i++) fly.push(mk('fl',`<img alt="" src="img/m${i+1}.webp"><img alt="" src="img/c${i}.webp">`));
const gold=Math.PI*(3-Math.sqrt(5));
const pts=[];for(let k=0;k<N;k++){const y=1-(k+0.5)/N*2,r=Math.sqrt(1-y*y),a=k*gold;pts.push([Math.cos(a)*r,y,Math.sin(a)*r]);}
const rotY=(v,a)=>[v[0]*Math.cos(a)+v[2]*Math.sin(a),v[1],-v[0]*Math.sin(a)+v[2]*Math.cos(a)];
const rotX=(v,a)=>[v[0],v[1]*Math.cos(a)-v[2]*Math.sin(a),v[1]*Math.sin(a)+v[2]*Math.cos(a)];
const world=(v,Y,P)=>rotX(rotY(v,Y),P);
// кінцева поза: CEO (Fedorov) спереду по центру, Tskhakaya і Yelizarov — наступні найближчі
const fIdx=[...pts.keys()].sort((i,j)=>Math.abs(pts[i][1]+0.3)-Math.abs(pts[j][1]+0.3))[0];
const f=pts[fIdx], YE=-Math.atan2(f[0],f[2]), f1=rotY(f,YE), PE=Math.atan2(f1[1],f1[2])-Math.asin(-0.5);
const endW=pts.map(v=>world(v,YE,PE));
const owner=new Array(N).fill(-1), primary=new Array(8);
owner[fIdx]=0; primary[0]=fIdx;
const near=[...pts.keys()].filter(i=>i!==fIdx).sort((i,j)=>endW[j][2]-endW[i][2]);
const two=near.slice(0,2).sort((i,j)=>endW[i][0]-endW[j][0]);
owner[two[0]]=1;primary[1]=two[0];owner[two[1]]=2;primary[2]=two[1];
const rest=near.slice(2);
[3,4,5,6,7].forEach((p,n)=>{owner[rest[n]]=p;primary[p]=rest[n];});
rest.slice(5).forEach((i,n)=>{owner[i]=n%8;});
sph.forEach((d,k)=>{d.innerHTML=`<img alt="" src="img/c${owner[k]}.webp">`;});

const pose=(k,t)=>{
  const sp=eo(seg(t,S0,S0+SPIN));
  const Y=YE-Math.PI*2*0.9*(1-sp), P=PE+0.25*(1-sp);
  const v=world(pts[k],Y,P);
  const st=S0+(k%8)*0.07+(k>=8?0.12:0), e=eo(seg(t,st,st+0.95));
  const side=world(pts[k],YE,PE)[0]<0?'L':'R', b=BR[side];
  const ox=b[0]+b[2]/2, oy=b[1]+b[3]/2;
  const sx=CX+R0*v[0], sy=CY+R0*v[1], sz=R0*v[2];
  const yaw=Math.atan2(v[0],v[2])*180/Math.PI, pitch=-Math.asin(cl((v[1]+1)/2)*2-1)*180/Math.PI;
  const face=v[2], o=(0.28+0.72*cl((face+0.15)/0.4))*seg(t,st,st+0.25);
  return {x:lerp(ox,sx,e),y:lerp(oy,sy,e),z:lerp(0,sz,e),yaw:yaw*e,pitch:pitch*e,o,b:0.45+0.55*Math.max(0,face),s:0.3+0.7*e};
};
const put=(d,p,w,h)=>{d.style.width=w+'px';d.style.height=h+'px';
  d.style.transform=`translate3d(${p.x-w/2}px,${p.y-h/2}px,${p.z}px) rotateY(${p.yaw}deg) rotateX(${p.pitch}deg)`;
  d.style.opacity=p.o; d.style.filter=`brightness(${p.b})`;};
function drawSphere(t){
  for(let k=0;k<N;k++){
    const p=pose(k,t), o=owner[k], isP=primary[o]===k;
    if(isP){
      const st=FLY0+o*0.06, ff=eo(seg(t,st,st+1.0)), ph=$('.ph',cells[o]);
      if(ff<=0){ put(sph[k],p,CW*p.s,CH*p.s); fly[o].style.opacity=0; ph.style.opacity=0; }
      else if(ff<1){
        sph[k].style.opacity=0; ph.style.opacity=0;
        const c=cellOf(o), w=lerp(CW*p.s,200,ff), h=lerp(CH*p.s,c.h,ff);
        put(fly[o],{x:lerp(p.x,c.x+100,ff),y:lerp(p.y,c.y+c.h/2,ff),z:lerp(p.z,0,ff),yaw:lerp(p.yaw,0,ff),pitch:lerp(p.pitch,0,ff),o:lerp(p.o,1,ff),b:lerp(p.b,1,ff)},w,h);
        fly[o].children[1].style.opacity=1-eo(seg(ff,0.35,0.85));
      } else { sph[k].style.opacity=0; fly[o].style.opacity=0; ph.style.opacity=1; }
    } else {
      const g=eio(seg(t,FLY0-0.1,FLY0+0.5));
      put(sph[k],{...p,x:lerp(p.x,CX,g*0.6),y:lerp(p.y,CY,g*0.6),z:lerp(p.z,-200,g),o:p.o*(1-g)},CW*p.s*(1-0.5*g),CH*p.s*(1-0.5*g));
    }
  }
}

/* ---------- лінії, тексти, шапка ---------- */
const hLines=$$('.ln.h'), vLines=$$('.ln.v');
const ORDER=[3,4,1,6,0,2,5,7];                     // від центру до кутів
const up=(e,p,dy=20)=>{ e.style.opacity=cl(p*2.4); e.style.transform=`translateY(${(1-p)*dy}px)`; e.style.filter=p<1?`blur(${(1-p)*6}px)`:''; };
function drawGrid(t){
  hLines.forEach((l,i)=>l.style.transform=`scaleX(${eio(seg(t,LINES0+i*0.07,LINES0+0.9+i*0.07))})`);
  vLines.forEach((l,i)=>l.style.transform=`scaleY(${eio(seg(t,LINES0+0.06+i*0.07,LINES0+0.96+i*0.07))})`);
  ORDER.forEach((i,k)=>{ const c=cells[i], d=TEXT0+k*0.08;
    up($('.nm',c),eo(seg(t,d,d+0.56))); up($('.o',c),eo(seg(t,d+0.08,d+0.64))); });
  const pl=eo(seg(t,HEAD0,HEAD0+0.45));
  $('#lab').style.clipPath=`inset(0 ${(1-pl)*100}% 0 0)`;
  up($('#logo'),eo(seg(t,HEAD0+0.08,HEAD0+0.55)),-14);
}

function draw(t){ drawLottie(t); drawSphere(t); drawGrid(t); }

/* ---------- плеєр ---------- */
let t0=0, playing=false;
const loop=n=>{ if(playing){ const t=Math.min(T_END,(n-t0)/1000); draw(t); if(t>=T_END) playing=false; } requestAnimationFrame(loop); };
function play(){ stage.classList.remove('pre'); if(reduced){ playing=false; draw(T_END); return; } t0=performance.now(); playing=true; }
requestAnimationFrame(loop);

/* панель */
const panel=$('#panel'); let idle;
addEventListener('mousemove',()=>{ panel.classList.add('awake'); clearTimeout(idle); idle=setTimeout(()=>panel.classList.remove('awake'),2000); });
const fullscreen=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen?.().catch(()=>{});
$('#fs').onclick=fullscreen;
$('#replay').onclick=play;
$('#next').onclick=()=>dispatchEvent(new CustomEvent('deck:next'));
addEventListener('keydown',e=>{
  if(e.key==='f'||e.key==='F') fullscreen();
  else if(['ArrowRight','PageDown',' '].includes(e.key)){ e.preventDefault(); dispatchEvent(new CustomEvent('deck:next')); }
});
// тест: ?t=5.2 — зупинитись на секунді
const qt=new URLSearchParams(location.search).get('t');
const ready=()=>Promise.all([document.fonts.ready, ...$$('img').map(i=>i.decode().catch(()=>{}))]);
draw(0);
lot.addEventListener('DOMLoaded',()=>ready().then(()=>{ if(qt!==null){ stage.classList.remove('pre'); draw(+qt); } else requestAnimationFrame(()=>requestAnimationFrame(play)); }));
}
