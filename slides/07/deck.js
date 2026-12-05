/* MISSION · Four domains — сценарій секції
   Кроки: intro (тези, одна автоматична анімація) → AIR → LAND → SEA → CYBER & COGNITIVE → фінал.
   Next/клік/10 с — наступний блок; Back — те саме у зворотний бік (відео задом наперед). */
{
/* ============ ДАНІ (дослівно з Figma) ============ */
const DOM = {
  air:{tag:'AIR',bg:'bgAir',cards:[['shaheds','Shaheds'],['ballistic','Ballistic missiles'],['patriot','Patriot'],['f16','F-16'],['interceptor','Interceptor drones'],['mobilefire','Mobile fire groups']],
       chips:['Jet drones','Cruise missiles','Glide bombs','IRIS-T','NASAMS','Old-fashioned air defense','Radars','EW','Acoustic sensors']},
  land:{tag:'LAND',bg:'bgLand',cards:[['fpv','FPV drones'],['fiber','Fiber-optic drones'],['robots','Ground robots'],['himars','HIMARS'],['artillery','Artillery'],['tanks','Tanks']],
       chips:['Infantry assaults','Bomber drones','Javelin','Mines','EW','Starlink']},
  sea:{tag:'SEA',bg:'bgSea',cards:[['warships','Warships'],['naval','Naval drones'],['neptune','Neptune'],['underwater','Underwater drones'],['seamines','Sea mines'],['coastal','Coastal radars']],chips:[]},
  cyber:{tag:'CYBER & COGNITIVE',bg:'bgCyber',groups:[
       ['Cyber',[['cyberattacks','Cyberattacks'],['gps','GPS spoofing'],['infra','Infrastructure hacks']],['AI agents','Ransomware','Data theft','Cyber defense']],
       ['Cognitive',[['disinfo','Disinformation'],['deepfakes','Deepfakes'],['botfarms','Bot farms']],['Propaganda','Psyops']]]}
};
const FINAL = [
  ['AIR',null,['Shaheds','Jet drones','Ballistic missiles','Cruise missiles','Glide bombs','Patriot','IRIS-T','NASAMS','Old-fashioned air defense','F-16','Mobile fire groups','Interceptor drones','Radars','Acoustic sensors','EW'],'flex:1;padding-right:30px'],
  ['LAND',null,['Infantry assaults','Tanks','Artillery','HIMARS','FPV drones','Fiber-optic drones','Bomber drones','Ground robots','Javelin','Mines','EW','Starlink'],'width:361px;padding:0 30px'],
  ['SEA',null,['Warships','Sea mines','Naval drones','Underwater drones','Neptune','Coastal radars'],'width:303px;padding-left:30px'],
  ['CYBER & COGNITIVE',[['Cyber',['Cyberattacks','AI agents','Ransomware','GPS spoofing','Data theft','Infrastructure hacks','Cyber defense']],['Cognitive',['Disinformation','Deepfakes','Bot farms','Propaganda','Psyops']]],null,'flex:1;padding-left:30px']
];
const STEPS = ['intro','air','land','sea','cyber','final'];
const BGOF  = {intro:'bgScene', air:'bgAir', land:'bgLand', sea:'bgSea', cyber:'bgCyber', final:'bgFinal'};
/* відео-перехід ДО кроку i (зворотний — той самий файл задом наперед) */
const VIDEO = {air:'four-domains-to-air', land:'air-to-land', sea:'land-to-sea', cyber:'sea-to-cyber', final:'cyber-to-final'};
const AUTO_MS = (+new URLSearchParams(location.search).get('auto') || 10) * 1000;
const INTRO_HOLD_MS = 1500; // після тез — пауза на прочитання, далі AIR сам
/* easing і тривалості — гайд §9.6.2 */
/* криві й тривалості — motionmaxxing (виміряні на професійних роботах): поява гальмує, вихід розганяється */
const SOFT='cubic-bezier(.33,1,.68,1)', SNAP='cubic-bezier(.16,1,.3,1)', INOUT='cubic-bezier(.65,0,.35,1)', EXIT='cubic-bezier(.55,0,1,.45)';
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ============ РОЗМІТКА ============ */
const $ = s => document.querySelector(s), $$ = (s,r=document) => [...r.querySelectorAll(s)];
const esc = s => s.replace(/&/g,'&amp;').replace(/</g,'&lt;');
const cardH = (k,[id,t]) => `<div class="card"><div class="ph"><img src="img/cards/${k}_${id}.jpg" alt=""></div><p class="kr">${esc(t)}</p></div>`;
const chipsH = arr => `<div class="chips">${arr.map(c=>`<span class="chip kr trim">${esc(c)}</span>`).join('')}</div>`;
$('#blocks').innerHTML = Object.entries(DOM).map(([k,d]) => `
  <div class="abs block o ${k}" id="blk-${k}">
    <i class="ln lnL"></i><i class="ln lnB"></i>
    <span class="tag wb trim">${esc(d.tag)}</span>
    ${d.groups ? d.groups.map(([h,c,t]) => `<div class="grp"><h3 class="kd">${h}</h3><div class="cards">${c.map(x=>cardH(k,x)).join('')}</div>${chipsH(t)}</div>`).join('')
               : `<div class="cards">${d.cards.map(x=>cardH(k,x)).join('')}</div>${d.chips.length?chipsH(d.chips):''}`}
  </div>`).join('');
$('#panel').innerHTML = FINAL.map(([tag,groups,chips,st],i) => (i?'<i class="div"></i>':'') + `
  <div class="col" style="${st}"><span class="tag wb trim">${esc(tag)}</span>
   ${groups ? groups.map(([h,c]) => `<h3 class="kd trim" style="--pt:0px">${h}</h3>${chipsH(c)}`).join('') : chipsH(chips)}</div>`).join('');
/* текст інтро й заголовка — Lottie-анімації від дизайнерки (TEXTS і TEXT) */
const lotOpts = (id,data) => ({container:document.getElementById(id), renderer:'svg', loop:false, autoplay:false, animationData:data,
  rendererSettings:{preserveAspectRatio:'xMidYMid meet'}});
const LOT = { intro: lottie.loadAnimation(lotOpts('lotIntro', window.FD_TEXTS)),
              head:  lottie.loadAnimation(lotOpts('headline', window.FD_TEXT)) };
// кадри: інтро — тези збираються в кут (0→340), гаснуть (340→362); заголовок — абзац збирається (0→75)
const F = { introHold:340, introOut:362, headIn:0, headHold:75 };

/* відео: по одному елементу на файл, усі завантажуються одразу */
const mp4ok = document.createElement('video').canPlayType('video/mp4; codecs="avc1.42E01E"');
const VID = {};
Object.values(VIDEO).forEach(n => [n, n+'-reverse'].forEach(f => {
  const v = document.createElement('video');
  Object.assign(v, {muted:true, playsInline:true, preload:'auto', className:'vid'});
  v.src = `video/${f}.${mp4ok ? 'mp4' : 'webm'}`;
  v.ok = null; v.onloadeddata = () => v.ok = true; v.onerror = () => v.ok = false;
  $('#vids').appendChild(v); VID[f] = v;
}));

/* масштаб сцени */
const stage = $('#stage'); let S = 1;
function fit(){ S = Math.min(innerWidth/1920, innerHeight/1080);
  stage.style.transform = `translate(${(innerWidth-1920*S)/2}px,${(innerHeight-1080*S)/2}px) scale(${S})`; }
addEventListener('resize', fit); fit();

/* ============ СТАНИ ============ */
const visibleSet = id =>
  id==='intro' ? ['bgScene','dim','lotIntro'] :
  id==='final' ? ['bgFinal','dim','header','finalHead','panel'] :
                 [BGOF[id],'header','headline','blk-'+id];
const ALL = [...Object.values(BGOF),'dim','lotIntro','header','headline','finalHead','panel',...Object.keys(DOM).map(k=>'blk-'+k)];
const el = id => document.getElementById(id);
const show = id => el(id).classList.add('show');
const hide = id => el(id).classList.remove('show');
function applyState(i){
  document.getAnimations().forEach(a => a.cancel());
  const vis = new Set(i>=0 ? visibleSet(STEPS[i]) : []);
  ALL.forEach(id => el(id).classList.toggle('show', vis.has(id)));
  $$('#lotIntro,#headline,#finalHead').forEach(e => e.style.opacity='');
  lotTok++; LOT.intro.goToAndStop(F.introHold, true); LOT.head.goToAndStop(F.headHold, true);
  Object.values(VID).forEach(v => { v.pause(); v.onended=null; v.style.visibility='hidden'; v.style.opacity='0'; });
}

/* ============ ПОМІЧНИКИ ============ */
let lotTok = 0;
function lotSeg(a, from, to, t){
  const my = ++lotTok, dur = Math.abs(to-from)/60*1000, t0 = performance.now();
  a.goToAndStop(from, true);
  return new Promise(res => { const step = now => {
    if(my!==lotTok || (t!==undefined && t!==token)) return res();
    const p = Math.min(1,(now-t0)/dur); a.goToAndStop(from+(to-from)*p, true);
    p<1 ? requestAnimationFrame(step) : res(); }; requestAnimationFrame(step); });
}

let token = 0;
const sleep = (ms,t) => new Promise((res,rej) => setTimeout(() => t===token ? res() : rej('stop'), ms));
const anim = (e, kf, o) => e.animate(kf, {fill:'both', easing:SOFT, ...o});
const done = a => (Array.isArray(a) ? Promise.all(a.map(x=>x.finished.catch(()=>{}))) : a.finished.catch(()=>{}));
const vis = (e, on) => { e.style.opacity = on ? '' : '0'; };

/* слова виходять з-під маски: зсув + розмиття, прозорість лише як помічник; інтервали нерівні, як у мовленні */
function wordsIn(e, delay=0){
  e.classList.add('show');
  const onset=[0,170,300,420,560,670];
  return $$('.wi', e).map((w,i) =>
    anim(w, [{transform:'translateY(62%)',filter:'blur(6px)',opacity:0,offset:0},{opacity:1,offset:.3},{transform:'none',filter:'blur(0)',opacity:1}],
         {duration:480, delay:delay+(onset[i]??i*120), easing:SOFT}));
}

/* опорна точка тексту: лівий край і верх рядка (для inline — перший фрагмент) */
function anchor(e){
  const cs=getComputedStyle(e), fs=parseFloat(cs.fontSize);
  if(cs.display==='inline'){ const r=e.getClientRects()[0]; return {x:r.left, y:r.top, fs}; }
  const m=e.querySelector('.wi')||e, r=m.getBoundingClientRect(), lh=parseFloat(getComputedStyle(m).lineHeight)||fs;
  return {x:r.left, y:r.top+(lh-1.23*fs)/2*S, fs};
}
/* миттєва підміна з коротким «осіданням» */
function swapIn(e){
  e.classList.add('show'); e.style.opacity='';
  return anim(e, [{filter:'blur(2px)',opacity:.85},{filter:'blur(0)',opacity:1}], {duration:220, easing:SNAP});
}
/* текст їде одним шаром у нове місце, на фініші миттєво стає новим текстом (без накладання двох версій) */
function travel(src, dst, {dur=560, delay=0, ease=INOUT}={}){
  const a=anchor(src), b=anchor(dst), box=src.getBoundingClientRect();
  const k=b.fs/a.fs, dx=(b.x-a.x)/S, dy=(b.y-a.y)/S;
  src.style.transformOrigin = `${(a.x-box.left)/S}px ${(a.y-box.top)/S}px`;
  const A = anim(src, [{transform:'none'},{transform:`translate(${dx}px,${dy}px) scale(${k})`}], {duration:dur, delay, easing:ease});
  return A.finished.then(() => { swapIn(dst); vis(src,false); }).catch(()=>{});
}
/* блок цілим (з тегом): приходить рухом знизу з розмиттям; іде вгору з розгоном */
const blockIn  = (id, delay=0) => { show(id); return anim(el(id), [{transform:'translateY(64px)',filter:'blur(8px)',opacity:0,offset:0},{opacity:1,offset:.3},{transform:'none',filter:'blur(0)',opacity:1}], {duration:520, delay, easing:SOFT}); };
const blockOut = (id, delay=0) => anim(el(id), [{transform:'none',filter:'blur(0)',opacity:1,offset:0},{opacity:1,offset:.4},{transform:'translateY(-48px)',filter:'blur(6px)',opacity:0}], {duration:320, delay, easing:EXIT});

/* «живий» кадр, поки блок стоїть: фон дуже повільно наїжджає */
function startCreep(id){ anim(el(id), [{transform:'none'},{transform:'scale(1.018)'}], {duration:AUTO_MS+2000, easing:'linear'}); }
const bgTransform = id => getComputedStyle(el(id)).transform;

/* відео-перехід: підхоплює масштаб фону, грає; за lead мс до кінця викликає nearEnd (наступний блок уже летить) */
async function playVideo(name, fromBg, toBg, t, {onStart, nearEnd, lead=260}={}){
  const v = VID[name];
  const ok = v && !reduced && await new Promise(r => { if(v.readyState>=2) return r(true); if(v.ok===false) return r(false);
    const to=setTimeout(()=>r(v.readyState>=2),2500); v.addEventListener('loadeddata',()=>{clearTimeout(to);r(true)},{once:true}); v.addEventListener('error',()=>{clearTimeout(to);r(false)},{once:true}); });
  if(t!==token) throw 'stop';
  if(!ok){
    onStart?.(1400); show(toBg);
    anim(el(toBg), [{opacity:0,transform:'scale(1.06)'},{opacity:1,transform:'none'}], {duration:1400, easing:INOUT});
    setTimeout(()=>{ if(t===token) nearEnd?.(); }, 1400-lead);
    await sleep(1400,t); hide(fromBg); return;
  }
  const m = bgTransform(fromBg);
  v.currentTime = 0; v.style.opacity='1'; v.style.visibility='visible';
  if(m && m!=='none') anim(v, [{transform:m},{transform:'none'}], {duration:600, easing:INOUT});
  const ended = new Promise(r => v.onended = r);
  await v.play().catch(()=>{});
  // різка статика (2x) ↔ м'якше відео: м'яка склейка замість стрибка
  await v.animate([{opacity:0},{opacity:1}], {duration:280, easing:SOFT}).finished.catch(()=>{});
  hide(fromBg);
  const ms = (v.duration||2)*1000;
  onStart?.(ms);
  if(nearEnd) setTimeout(()=>{ if(t===token) nearEnd(); }, Math.max(0, ms-lead));
  await ended; if(t!==token) throw 'stop';
  show(toBg);
  await v.animate([{opacity:1},{opacity:0}], {duration:420, easing:SOFT}).finished.catch(()=>{});
  v.style.visibility='hidden';
}

/* ============ СЦЕНАРІЇ ============ */
/* тези: одна безперервна дія, фон стоїть; наступна теза стартує, поки попередня ще їде (склейка на русі) */
async function playIntro(t){
  applyState(-1);
  show('bgScene'); show('dim'); show('lotIntro');
  anim(el('bgScene'), [{opacity:0,transform:'scale(1.06)'},{opacity:1,transform:'none'}], {duration:1800, easing:SOFT});
  await lotSeg(LOT.intro, 0, F.introHold, t);
  if(t!==token) throw 'stop';
}

const headerIn = () => { show('header');
  anim(el('lab'), [{clipPath:'inset(0 100% 0 0)'},{clipPath:'inset(0 0 0 0)'}], {duration:420, easing:SNAP});
  anim(el('logo'), [{transform:'translateY(-14px)',filter:'blur(4px)',opacity:0,offset:0},{opacity:1,offset:.3},{transform:'none',filter:'blur(0)',opacity:1}], {duration:460, delay:80}); };

async function forward(i, t){
  const from = STEPS[i-1], to = STEPS[i];
  if(from==='intro'){
    // камера злітає, а тези в той самий момент їдуть у заголовок унизу ліворуч
    anim(el('dim'), [{opacity:1},{opacity:0}], {duration:500});
    let landed = Promise.resolve();
    await playVideo(VIDEO.air, 'bgScene', 'bgAir', t, {
      // тези гаснуть, і одразу абзац-заголовок збирається внизу ліворуч (як у Lottie)
      onStart: () => { landed = lotSeg(LOT.intro, F.introHold, F.introOut, t)
                         .then(() => { hide('lotIntro'); show('headline'); return lotSeg(LOT.head, F.headIn, F.headHold, t); }); },
      nearEnd: () => { headerIn(); blockIn('blk-air'); }
    });
    await landed; await sleep(520,t);
  }
  else if(to==='final'){
    blockOut('blk-cyber'); blockOut('headline');
    await sleep(140,t);
    await playVideo(VIDEO.final, 'bgCyber', 'bgFinal', t, {
      nearEnd: () => { show('dim'); anim(el('dim'), [{opacity:0},{opacity:1}], {duration:500});
                       blockIn('finalHead'); blockIn('panel', 140); }
    });
    await sleep(520,t);
  }
  else {
    blockOut('blk-'+from);
    await sleep(140,t);
    await playVideo(VIDEO[to], BGOF[from], BGOF[to], t, { nearEnd: () => blockIn('blk-'+to) });
    await sleep(320,t);
  }
}

async function backward(i, t){ // з кроку i+1 на i
  const from = STEPS[i+1], to = STEPS[i];
  if(to==='intro'){
    blockOut('blk-air');
    anim(el('header'), [{opacity:1},{opacity:0}], {duration:300, easing:EXIT});
    await sleep(140,t);
    show('dim');
    await playVideo(VIDEO.air+'-reverse', 'bgAir', 'bgScene', t, {
      onStart: ms => {
        anim(el('dim'), [{opacity:0},{opacity:1}], {duration:600, delay:Math.max(0,ms-700)});
        // абзац розбирається у зворотному порядку, тези повертаються в кут
        lotSeg(LOT.head, F.headHold, F.headIn, t)
          .then(() => { hide('headline'); show('lotIntro'); return lotSeg(LOT.intro, F.introOut, F.introHold, t); });
      }
    });
    hide('header'); hide('blk-air');
    await sleep(300,t);
  }
  else if(from==='final'){
    blockOut('panel'); blockOut('finalHead');
    anim(el('dim'), [{opacity:1},{opacity:0}], {duration:320});
    await sleep(140,t);
    await playVideo(VIDEO.final+'-reverse', 'bgFinal', 'bgCyber', t, {
      nearEnd: () => { blockIn('headline'); blockIn('blk-cyber', 100); }
    });
    await sleep(420,t);
  }
  else {
    blockOut('blk-'+from);
    await sleep(140,t);
    await playVideo(VIDEO[from]+'-reverse', BGOF[from], BGOF[to], t, { nearEnd: () => blockIn('blk-'+to) });
    await sleep(320,t);
  }
}

/* ============ КЕРУВАННЯ ============ */
let cur = 0, busy = false, raf = 0;
const bar = $('#bar');
function ui(){ $('#count').textContent = `${cur+1} / ${STEPS.length}`; $('#back').disabled = cur===0; $('#next').disabled = cur===STEPS.length-1;
  try{ history.replaceState(null,'','#'+STEPS[cur]); }catch(e){} }
function stopAll(){ token++; cancelAnimationFrame(raf); bar.style.width='0'; }
function startAuto(ms=AUTO_MS){
  if(cur>=STEPS.length-1) return; const t=token, t0=performance.now();
  const tick = now => { if(t!==token) return; const p=Math.min(1,(now-t0)/ms); bar.style.width=p*100+'%'; if(p>=1) return next(); raf=requestAnimationFrame(tick); };
  raf = requestAnimationFrame(tick);
}
async function run(fn, autoMs){
  stopAll(); const t=token; busy=true;
  try{ if(reduced) throw 'reduced'; await fn(t); } catch(e){ if(t!==token) return; }
  if(t!==token) return;
  applyState(cur); busy=false; startCreep(BGOF[STEPS[cur]]); startAuto(autoMs);
}
function finishNow(){ stopAll(); applyState(cur); busy=false; startCreep(BGOF[STEPS[cur]]); }
function next(){
  if(busy){ finishNow(); startAuto(cur===0 ? INTRO_HOLD_MS : AUTO_MS); return; }          // клік посеред анімації — одразу кінцевий стан
  if(cur>=STEPS.length-1) return;
  cur++; ui(); const i=cur; run(t => forward(i,t));
}
function back(){
  if(busy) finishNow();
  if(cur===0) return;
  cur--; ui(); const i=cur; run(t => backward(i,t));
}
function go(i){ stopAll(); busy=false; cur=i; ui(); applyState(i); startCreep(BGOF[STEPS[i]]); startAuto(); }
function restart(){ cur=0; ui(); run(t => playIntro(t), INTRO_HOLD_MS); }
function fullscreen(){ document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.().catch(()=>{}); }

$('#next').onclick = e => { e.stopPropagation(); next(); };
$('#back').onclick = e => { e.stopPropagation(); back(); };
$('#restart').onclick = e => { e.stopPropagation(); restart(); };
$('#fs').onclick = e => { e.stopPropagation(); fullscreen(); };
$('#nav').onclick = e => e.stopPropagation();
stage.addEventListener('click', next);
addEventListener('keydown', e => {
  if(['ArrowRight','PageDown',' '].includes(e.key)){ e.preventDefault(); next(); }
  else if(['ArrowLeft','PageUp'].includes(e.key)){ e.preventDefault(); back(); }
  else if(e.key==='Home') restart(); else if(e.key==='End') go(STEPS.length-1);
  else if(e.key==='f'||e.key==='F') fullscreen();
});
let sx=null; stage.addEventListener('touchstart',e=>sx=e.touches[0].clientX,{passive:true});
stage.addEventListener('touchend',e=>{ if(sx===null) return; const dx=e.changedTouches[0].clientX-sx; sx=null; if(Math.abs(dx)>60){ dx<0?next():back(); } });
addEventListener('hashchange',()=>{ const i=STEPS.indexOf(location.hash.slice(1)); if(i>=0&&i!==cur) go(i); });

window.__deck = {go, next, back, get cur(){return cur}, get busy(){return busy}};
const start = STEPS.indexOf(location.hash.slice(1));
document.fonts.ready.then(() => { if(start>0) go(start); else restart(); });
}
