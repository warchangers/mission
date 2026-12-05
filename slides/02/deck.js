/* MISSION · Our history — Section 2 (Figma 1:1098).
   Стадії: 0 = 2.0b (текст + кільце), 1–5 = картки 01–05 (колонка з табами).
   2.0b → 01: Next або авто 10 с; кільце доводить 01 у центр → картка розростається в колонку.
   01 ↔ 05: «барабан» (Next/Back/таби), автоперемикання немає. 05 → Next = наступний слайд. */
{
const SOFT='cubic-bezier(.33,1,.68,1)', SNAP='cubic-bezier(.16,1,.3,1)', EXIT='cubic-bezier(.55,0,1,.45)', INOUT='cubic-bezier(.65,0,.35,1)',
      FIG='cubic-bezier(.2,.7,.2,1)', GROW='cubic-bezier(.65,0,.2,1)';
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = (s,r=document) => r.querySelector(s), $$ = (s,r=document) => [...r.querySelectorAll(s)];
const anim = (e,kf,o) => e.animate(kf,{fill:'both',easing:SOFT,...o});
const wait = ms => new Promise(r=>setTimeout(r,ms));
const AUTO_MS = +(new URLSearchParams(location.search).get('auto')||6000);
const CARD_MS = +(new URLSearchParams(location.search).get('card')||6000); // автоплей карток 01–05, мс (?card=0 — вимкнути)

/* ============ КОНТЕНТ (дослівно з Figma) ============ */
// rest — фото в колонці (координати колонки 982×823); card — фото в картці каруселі 340×470
const CARDS = [
  {no:'01', name:'ARMY OF DRONES', year:'2022', before:'7', now:'700+', desc:'drone manufacturers in Ukraine', img:'img/p1.webp?v=1558',
   rest:[11.5,260.6,1030.5,554.4], card:[-108,161.9,731.7,388.5], nmW:228.4},
  {no:'02', name:'BRAVE1', year:'2023', before:'0', now:'2,500+', desc:'defense tech companies', prod:['5,000+','products'], img:'img/p2.webp?v=1558',
   rest:[431,94,520,774], card:[43,90.5,254.65,379.6], nmW:228.4},
  {no:'03', name:'GROUND ROBOTS', before:'0', now:'280', img:'img/p3.webp?v=1558',
   rest:[171,164,878,659], card:[-39,94.5,461.8,346.3], nmW:281.4},
  {no:'04', name:'ELECTRONIC WARFARE', before:'2', now:'300+', desc:'EW systems', img:'img/p4.webp?v=1558',
   rest:[159,183,853,640], card:[-10,106.5,421.9,316.4], nmW:281.4},
  {no:'05', name:'MISSILES', before:'0', now:'50+', img:'img/p5.webp?v=1558',
   rest:[61,177,1021,600], card:[-24,114.7,454,266.8], nmW:281.4},
];
const NB = t => t.replace(/\b(a|an|the|in|on|of|to|and|for|at|by|is|our|its) /gi,'$1\u00a0');
CARDS.forEach(c=>{ if(c.desc) c.desc=NB(c.desc); });
const TAB_W = [198,147.5,195,243,147.5];

/* ============ РОЗМІТКА ============ */
const stage = $('#stage');
function fit(){ const s=Math.min(innerWidth/1920, innerHeight/1080);
  stage.style.transform=`translate(${(innerWidth-1920*s)/2}px,${(innerHeight-1080*s)/2}px) scale(${s})`; }
addEventListener('resize', fit); fit();

const imgTag = (c,r,cls='ph') => `<img class="${cls}" alt="" src="${c.img}" style="left:${r[0]}px;top:${r[1]}px;width:${r[2]}px;height:${r[3]}px">`;
const cardInner = c => `${imgTag(c,c.card,'')}<span class="nm kd${c.nmW>230?' full':''}">${c.name}</span>${c.year?`<span class="yr kr">${c.year}</span>`:''}`;
// кільце: 20 карток (01–05 × 4) по 18°
const ring = $('#ring'), R_RADIUS = 1300, R_Z = 880, STEP = 18;
for(let j=0;j<20;j++){ const c=CARDS[j%5];
  ring.insertAdjacentHTML('beforeend', `<div class="tileR" data-j="${j}" style="transform:rotateY(${-j*STEP}deg) translateZ(-${R_RADIUS}px)">
    <div class="idx"><b>${c.no}</b><i></i></div><div class="card">${cardInner(c)}</div></div>`); }
const tilesR = $$('.tileR');
// таби
$('#tabs').innerHTML = CARDS.map((c,i)=>`<button class="tab" data-i="${i}" style="width:${TAB_W[i]}px" aria-label="${c.name}"><span class="no">${c.no}</span><span class="tn">${c.name}</span></button>`).join('') + '<i id="ind"></i>';
const tabX = i => TAB_W.slice(0,i).reduce((a,b)=>a+b,0);
// плаский стан картки
function flatHTML(c){
  return `${imgTag(c,c.rest)}<div class="content">
    <div class="title"><span class="n kd">${c.name}</span>${c.year?`<span class="y kr">${c.year}</span>`:''}</div>
    <div class="stats"><div class="bn"><div><span class="cap kr">Before</span><span class="val b wh">${c.before}</span></div>
      <div><span class="cap kr">Now</span><span class="val n wh">${c.now}</span></div></div>
      ${c.desc?`<span class="desc kr">${c.desc}</span>`:''}
      ${c.prod?`<div class="prod"><span class="pv wh">${c.prod[0]}</span><span class="pc kr">${c.prod[1]}</span></div>`:''}</div></div>`;
}
// грань барабана: фото + назва, без цифр
function faceHTML(c){ return `${imgTag(c,c.rest)}<div class="content"><div class="title"><span class="n kd">${c.name}</span>${c.year?`<span class="y kr">${c.year}</span>`:''}</div></div>`; }

/* ============ СТАН ============ */
let manual = false; // спікер перемкнув вручну → автоплей вимкнено до Replay
let stageNo = 0, busy = false, autoT = null, ringAngle = 0, spinning = false, ringTween = null, lastT = 0;
const panelCount = $('#count');
const setCount = () => { panelCount.textContent = `${stageNo+1} / 6`; $('#back').disabled = stageNo===0; };

/* кільце: безперервне обертання ~9°/с */
function ringLoop(t){
  const dt = lastT ? Math.min(.05,(t-lastT)/1000) : 0; lastT = t;
  if(ringTween){ const u=Math.min(1,(t-ringTween.t0)/ringTween.dur); ringAngle = ringTween.a0 + ringTween.d*ringTween.ease(u); if(u>=1){ const f=ringTween.done; ringTween=null; f&&f(); } }
  else if(spinning && !reduced) ringAngle += 9*dt;
  ring.style.transform = `translateZ(${R_Z}px) rotateY(${ringAngle}deg)`;
  requestAnimationFrame(ringLoop);
}
requestAnimationFrame(ringLoop);
// cubic-bezier(.33,.1,.25,1) як функція
function bez(x1,y1,x2,y2){ const cx=3*x1,bx=3*(x2-x1)-cx,ax=1-cx-bx,cy=3*y1,by=3*(y2-y1)-cy,ay=1-cy-by;
  const X=t=>((ax*t+bx)*t+cx)*t, Y=t=>((ay*t+by)*t+cy)*t, dX=t=>(3*ax*t+2*bx)*t+cx;
  return x=>{ let t=x; for(let i=0;i<8;i++){ const d=dX(t); if(Math.abs(d)<1e-6)break; t-= (X(t)-x)/d; } return Y(Math.max(0,Math.min(1,t))); }; }
const RING_EASE = bez(.33,.1,.25,1);

/* ============ 2.0b ВСТУП ============ */
function resetAll(){
  document.getAnimations().forEach(a=>a.cancel());
  clearTimeout(autoT); tlA=null; tlStop(false); busy=false; stageNo=0; setCount();
  $('#intro').classList.remove('hide'); $('#ringScene').classList.remove('hide');
  $('#story').classList.add('hide'); $('#col').classList.add('hide'); $('#exp').style.display='none'; $('#drum').style.display='none';
  tilesR.forEach(t=>t.style.opacity='');
  spinning = true; ringTween=null;
}
const fadeUp = (e,dy,dur,delay,o={}) => anim(e,[{transform:`translateY(${dy}px)`,filter:'blur(6px)',opacity:0,offset:0},{opacity:1,offset:.35},{transform:'none',filter:'blur(0)',opacity:1}],{duration:dur,delay,...o});
function introIn(){
  resetAll();
  if(reduced){ armAuto(); return; }
  anim($('#lab'),[{clipPath:'inset(0 100% 0 0)'},{clipPath:'inset(0 0 0 0)'}],{duration:420,easing:SNAP});
  anim($('#logo'),[{transform:'translateY(-14px)',filter:'blur(4px)',opacity:0,offset:0},{opacity:1,offset:.3},{transform:'none',filter:'blur(0)',opacity:1}],{duration:460,delay:80});
  fadeUp($('#intro .hl'),30,640,180); fadeUp($('#intro .cta'),30,640,180);
  fadeUp($('#intro .body'),30,640,380);
  anim($('#ringScene'),[{transform:'translateY(60px)',filter:'blur(8px)',opacity:0,offset:0},{opacity:1,offset:.35},{transform:'none',filter:'blur(0)',opacity:1}],{duration:800,delay:1000});
  armAuto();
}
/* автоплей карток: через CARD_MS після прибуття на 01–04 → наступна; на 05 зупиняється; будь-яка ручна дія скидає таймер */
const tl = $('#tl'); let tlA = null;
function tlStop(fade=true){
  if(tlA){ const p=Math.min(1,(tlA.currentTime||0)/CARD_MS); tl.style.transform=`scaleX(${p})`; tlA.cancel(); tlA=null; }
  tl.style.transition = fade ? 'opacity .22s' : 'none'; tl.style.opacity='0';
}
function tlStart(){
  if(tlA){ tlA.cancel(); tlA=null; }
  tl.style.transition='none'; tl.style.transform='scaleX(0)'; tl.style.opacity='1';
  tlA = tl.animate([{transform:'scaleX(0)'},{transform:'scaleX(1)'}],{duration:CARD_MS,easing:'linear',fill:'both'});
}
function armCardAuto(){ clearTimeout(autoT);
  if(manual||!CARD_MS||stageNo<1){ tlStop(); return; }
  tlStart();
  autoT = setTimeout(()=>{ if(stageNo>=1 && !busy) next(); }, CARD_MS); } // на 05 next() = подія deck:next (наступний слайд)
function armAuto(){ clearTimeout(autoT); if(manual) return; autoT = setTimeout(()=>{ if(stageNo===0 && !busy) next(); }, AUTO_MS + 1800); }

/* ============ 2.0b → 01: кільце доводить 01, картка розростається ============ */
const sc = () => stage.getBoundingClientRect().width/1920;
function stageRect(el){ const r=el.getBoundingClientRect(), s=stage.getBoundingClientRect(), k=sc();
  return {x:(r.left-s.left)/k, y:(r.top-s.top)/k, w:r.width/k, h:r.height/k}; }

async function toCard1(){
  busy = true; clearTimeout(autoT);
  const intro = $('#intro');
  // текст іде вгору й зникає
  [[$('#intro .hl'),$('#intro .cta')],[$('#intro .body')]].forEach((g,i)=>g.forEach(e=>anim(e,[{transform:'none',opacity:1},{transform:'translateY(-24px)',opacity:0}],{duration:420,delay:i*60,easing:EXIT})));
  // найближча 01 попереду за напрямком обертання → у центр за 1,2 с
  spinning = false;
  let best=null;
  for(let j=0;j<20;j+=5){ let t=j*STEP; while(t < ringAngle+20) t+=360; while(t-360 >= ringAngle+20) t-=360; const d=t-ringAngle; if(!best||d<best.d) best={j,d}; }
  const front = tilesR[best.j];
  tilesR.forEach(t=>{ if(t!==front) anim(t,[{opacity:1},{opacity:0}],{duration:600,delay:250,easing:EXIT}); });
  anim($('.idx',front),[{opacity:1},{opacity:0}],{duration:300,delay:900,easing:EXIT});
  await new Promise(res=>{ ringTween={t0:performance.now(),a0:ringAngle,d:best.d,dur:reduced?1:1200,ease:RING_EASE,done:res}; });
  await expand(front, 0, 1);
}

// розростання (dir=1) або згортання (dir=-1) картки i між центральною карткою каруселі й колонкою
async function expand(tile, i, dir){
  const c = CARDS[i], card = $('.card',tile);
  const r0 = stageRect(card), k = r0.w/340;
  const r1 = {x:838,y:177,w:982,h:823};
  const exp = $('#exp');
  exp.innerHTML = `<div class="clip">${imgTag(c,c.rest)}</div><i class="e eT"></i><i class="e eR"></i><i class="e eB"></i><i class="e eL"></i>
    <div class="cardTitle" style="transform:scale(${k})">${cardInner(c).replace(/<img[^>]*>/,'')}</div>`;
  exp.style.display='block';
  const ph = $('.ph',exp), clip=$('.clip',exp), tt=$('.cardTitle',exp);
  const A = {box:[r0.x,r0.y,r0.w,r0.h], ph:c.card.map(v=>v*k), clip:'inset(0px 0px 0px 0px)'};
  const B = {box:[r1.x,r1.y,r1.w,r1.h], ph:c.rest, clip:'inset(-400px -1200px -400px -400px)'};
  const [F,T] = dir>0 ? [A,B] : [B,A];
  const box = b => ({left:b[0]+'px',top:b[1]+'px',width:b[2]+'px',height:b[3]+'px'});
  const D = reduced ? 1 : 900;
  tile.style.opacity='0';
  if(dir>0) $('#ringScene').classList.add('hide');
  if(dir<0){ $('#col').classList.add('hide'); }
  const a1 = anim(exp,[box(F.box),box(T.box)],{duration:D,easing:GROW});
  anim(ph,[box(F.ph),box(T.ph)],{duration:D,easing:GROW});
  anim(clip, dir>0 ? [{clipPath:F.clip,offset:0},{clipPath:'inset(0px 0px 0px 0px)',offset:.9},{clipPath:T.clip,offset:1}]
                  : [{clipPath:F.clip,offset:0},{clipPath:'inset(0px 0px 0px 0px)',offset:.1},{clipPath:T.clip,offset:1}],{duration:D,easing:'linear'});
  // верх і право тоншають 1,3→0 (0,3–0,9 с), ліво/низ лягають на лінії колонки
  const eT=$('.eT',exp), eR=$('.eR',exp);
  const TL0={left:'0px',top:'0px'}, TL1={left:'51.3px',top:'0px'};
  anim(eT, dir>0?[TL0,TL1]:[TL1,TL0], {duration:D,easing:GROW});
  if(dir>0) anim(eR,[{transform:'scaleY(1)',offset:0},{transform:'scaleY(1)',offset:.25},{transform:'scaleY(0)'}],{duration:D,easing:INOUT});
  else      anim(eR,[{transform:'scaleY(0)'},{transform:'scaleY(1)',offset:.75},{transform:'scaleY(1)'}],{duration:D,easing:INOUT});
  // назва з картки: зникає 0–0,25 с (при згортанні — з'являється наприкінці)
  if(dir>0) anim(tt,[{opacity:1},{opacity:0}],{duration:250,easing:SOFT});
  else anim(tt,[{opacity:0},{opacity:1}],{duration:250,delay:D-250,easing:SOFT});
  if(dir>0){
    // 0,4–1,0 лівий текст; 0,6–1,2 таби, назва, цифри
    setTimeout(()=>showStory(), reduced?0:400);
    setTimeout(()=>showColumn(i,true), reduced?0:600);
    await a1.finished.catch(()=>{});
    $$('#col .ln').forEach(l=>l.style.visibility='');
    $('#tabs').classList.remove('nolines');
    anim($('#ind'),[{transform:`translateX(${tabX(0)}px) scaleX(0)`},{transform:`translateX(${tabX(0)}px) scaleX(1)`}],{duration:420,easing:SNAP});
    exp.style.display='none';
    stageNo = 1; setCount(); busy=false; armCardAuto();
  } else {
    await a1.finished.catch(()=>{});
    exp.style.display='none';
  }
}

function showStory(){
  const st = $('#story'); st.classList.remove('hide');
  if(reduced) return;
  fadeUp($('#story .hl'),24,600,0);
  fadeUp($('#story .bc'),24,600,140);
}
// колонка з табами; first=true — після розростання (фото вже на місці)
function showColumn(i, first){
  const col = $('#col'); col.classList.remove('hide');
  renderFlat(i);
  setTab(i, false);
  if(first){ $$('#col .ln').forEach(l=>l.style.visibility='hidden'); $('#tabs').classList.add('nolines'); }
  if(reduced) return;
  $$('#tabs .no, #tabs .tn').forEach(e=>anim(e,[{opacity:0},{opacity:1}],{duration:600,easing:SOFT}));
  anim($('.flat .title'),[{transform:'translateY(16px)',opacity:0},{transform:'none',opacity:1}],{duration:600,delay:50});
  numbersIn(150);
}
function renderFlat(i){ $('#flat').innerHTML = flatHTML(CARDS[i]); }
// цифри: Before сірим одразу, Now нараховується 1200 мс
function numbersIn(delay=0){
  const stats = $('.flat .stats'); if(!stats) return;
  if(reduced) return;
  fadeUp(stats,24,600,delay);
  const v = $('.flat .val.n'), txt=v.textContent, m=txt.match(/^([\d,]+)(.*)$/);
  if(!m) return;
  const target = +m[1].replace(/,/g,''), suf=m[2], t0=performance.now()+delay+150;
  v.style.minWidth = v.getBoundingClientRect().width/sc()+'px';
  const fmt = n => n.toLocaleString('en-US');
  const tick = t => { const u=Math.max(0,Math.min(1,(t-t0)/1200)); const e=1-Math.pow(1-u,3);
    v.textContent = fmt(Math.round(target*e)) + (u>=1?suf:suf);
    if(u<1) requestAnimationFrame(tick); else { v.textContent = txt; v.style.minWidth=''; } };
  v.textContent = '0'+suf; requestAnimationFrame(tick);
}
function setTab(i, animate){
  $$('.tab').forEach((t,k)=>t.classList.toggle('on',k===i));
  const ind=$('#ind'), x=tabX(i), w=TAB_W[i];
  if(!animate || reduced){ ind.style.transform=`translateX(${x}px)`; ind.style.width=w+'px'; return; }
}

/* ============ БАРАБАН між картками ============ */
const DR = 1900, DSTEP = 30;
async function drum(from, to){
  busy = true; clearTimeout(autoT); tlStop();
  const dir = Math.sign(to-from), n = Math.abs(to-from);
  // таби: індикатор їде й змінює ширину 0,15–0,95; кольори зі зсувом 0,35 с
  const ind=$('#ind');
  anim(ind,[{transform:`translateX(${tabX(from)}px)`,width:TAB_W[from]+'px'},{transform:`translateX(${tabX(to)}px)`,width:TAB_W[to]+'px'}],{duration:reduced?1:800,delay:reduced?0:150,easing:INOUT});
  const tabs=$$('.tab');
  setTimeout(()=>tabs[from].classList.remove('on'), reduced?0:150);
  setTimeout(()=>tabs[to].classList.add('on'), reduced?0:500);
  if(reduced){
    const f=$('#flat'); await anim(f,[{opacity:1},{opacity:0}],{duration:100,easing:'linear'}).finished;
    renderFlat(to); await anim(f,[{opacity:0},{opacity:1}],{duration:100,easing:'linear'}).finished;
    stageNo=to+1; setCount(); busy=false; armCardAuto(); return;
  }
  // грані: від поточної до цільової ± сусіди
  const lo=Math.max(0,Math.min(from,to)-1), hi=Math.min(4,Math.max(from,to)+1);
  const dz=$('#drumZ'), dr=$('#drumR');
  dr.innerHTML='';
  for(let k=lo;k<=hi;k++) dr.insertAdjacentHTML('beforeend',`<div class="face" style="transform:rotateY(${(k-from)*DSTEP}deg) translateZ(${DR}px)">${faceHTML(CARDS[k])}</div>`);
  const drumEl=$('#drum'); drumEl.style.display='block';
  $('#flat').style.visibility='hidden';
  const total = 1100 + (n-1)*250, rotDur = 800 + (n-1)*250;
  // лінії колонки ховаються 0–0,15 і повертаються 0,95–1,1
  const lines=$$('#col .ln');
  lines.forEach(l=>anim(l,[{opacity:1,offset:0},{opacity:0,offset:.14},{opacity:0,offset:.86},{opacity:1,offset:1}],{duration:1100,easing:'linear'}));
  const p0 = 350/total, p1 = (total-450)/total;
  anim(dz,[{transform:`translateZ(-${DR}px)`,offset:0,easing:FIG},{transform:`translateZ(-${DR+520}px)`,offset:p0},{transform:`translateZ(-${DR+520}px)`,offset:p1,easing:FIG},{transform:`translateZ(-${DR}px)`,offset:1}],{duration:total,easing:'linear'});
  const rot = anim(dr,[{transform:'rotateY(0deg)'},{transform:`rotateY(${-(to-from)*DSTEP}deg)`}],{duration:rotDur,delay:150,easing:INOUT});
  // фото на гранях: паралакс ±90 px і motion blur 0 → 6 → 0
  $$('.face .ph',dr).forEach(p=>anim(p,[{transform:'none',filter:'blur(0)'},{transform:`translateX(${-90*dir}px)`,filter:'blur(6px)',offset:.5},{transform:'none',filter:'blur(0)'}],{duration:rotDur,delay:150,easing:INOUT}));
  await wait(total);
  // підміна грані плоским кадром наступної картки
  renderFlat(to);
  $('#flat').style.visibility='';
  drumEl.style.display='none';
  dz.getAnimations().forEach(a=>a.cancel()); rot.cancel();
  numbersIn(0);
  stageNo = to+1; setCount(); busy=false; armCardAuto();
}

/* ============ 01 → 2.0b (Back) ============ */
async function backToRing(){
  busy=true; clearTimeout(autoT); tlStop();
  // лівий текст і таби йдуть, колонка згортається в картку каруселі
  anim($('#story .hl'),[{transform:'none',opacity:1},{transform:'translateY(-24px)',opacity:0}],{duration:380,easing:EXIT});
  anim($('#story .bc'),[{transform:'none',opacity:1},{transform:'translateY(-24px)',opacity:0}],{duration:380,easing:EXIT});
  anim($('#tabs'),[{opacity:1},{opacity:0}],{duration:300,easing:EXIT});
  await anim($('.flat .content'),[{opacity:1},{opacity:0}],{duration:250,easing:EXIT}).finished.catch(()=>{});
  // кільце з 01 по центру
  ringAngle = Math.round(ringAngle/90)*90; const jj = (((ringAngle/STEP)%20)+20)%20; const front = tilesR[jj];
  ring.style.transform = `translateZ(${R_Z}px) rotateY(${ringAngle}deg)`;
  $('#ringScene').classList.remove('hide'); tilesR.forEach(t=>{ t.getAnimations().forEach(a=>a.cancel()); t.style.opacity='0'; });
  $('#col').classList.add('hide'); $('#story').classList.add('hide');
  await expand(front,0,-1);
  front.style.opacity='';
  tilesR.forEach(t=>{ if(t!==front){ t.style.opacity=''; anim(t,[{opacity:0},{opacity:1}],{duration:600,easing:SOFT}); } });
  $$('.idx',front).forEach(e=>e.getAnimations().forEach(a=>a.cancel()));
  // текст 2.0b повертається
  [$('#intro .hl'),$('#intro .cta'),$('#intro .body')].forEach(e=>e.getAnimations().forEach(a=>a.cancel()));
  fadeUp($('#intro .hl'),30,560,0); fadeUp($('#intro .cta'),30,560,0); fadeUp($('#intro .body'),30,560,160);
  spinning=true; stageNo=0; setCount(); busy=false; armAuto();
}

/* ============ НАВІГАЦІЯ ============ */
function next(){
  if(busy) return;
  if(stageNo===0) return toCard1();
  if(stageNo<5) return drum(stageNo-1, stageNo);
  dispatchEvent(new CustomEvent('deck:next'));
}
function back(){
  if(busy) return;
  if(stageNo===1) return backToRing();
  if(stageNo>1) return drum(stageNo-1, stageNo-2);
}
$$('.tab').forEach(t=>t.addEventListener('click',()=>{ takeControl(); const i=+t.dataset.i; if(busy||stageNo===0||i===stageNo-1) return; drum(stageNo-1,i); }));
// будь-яка ручна навігація (Next/Back/таб/клавіші) назавжди вимикає автоплей; Replay вмикає знову
function takeControl(){ manual = true; clearTimeout(autoT); tlStop(); }
$('#next').onclick = () => { takeControl(); next(); };
$('#back').onclick = () => { if(stageNo>0) takeControl(); back(); };
const panel = $('#panel'); let idle;
addEventListener('mousemove',()=>{ panel.classList.add('awake'); clearTimeout(idle); idle=setTimeout(()=>panel.classList.remove('awake'),2000); });
const fullscreen = () => document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.().catch(()=>{});
$('#fs').onclick = fullscreen;
$('#replay').onclick = () => { manual = false; introIn(); };
addEventListener('keydown', e => {
  if(e.key==='f'||e.key==='F') fullscreen();
  else if(['ArrowRight','PageDown',' '].includes(e.key)){ e.preventDefault(); takeControl(); next(); }
  else if(['ArrowLeft','PageUp'].includes(e.key)){ if(stageNo>0) takeControl(); back(); }
});
// тест: ?stage=N — одразу на картку N (1–5)
const st = +(new URLSearchParams(location.search).get('stage')||0);
Promise.all([document.fonts.ready, ...$$('img').map(i=>i.decode().catch(()=>{}))]).then(()=>{
  if(st>0){ resetAll(); spinning=false; $('#intro').classList.add('hide'); $('#ringScene').classList.add('hide'); showStory(); showColumn(st-1); stageNo=st; setCount(); armCardAuto(); }
  else introIn();
});
}
