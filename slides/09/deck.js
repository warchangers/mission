/* MISSION · The Ukrainian lesson — Figma 1:875. Усе автоматично, один слайд:
   шапка → заголовок (рядки з-під маски) → шкала 0–100 → стрічка: 20% → 20% → 60%.
   Кожен блок розкривається зліва направо синхронно з лічильником 0 → значення; опис — після цифри. */
{
const SOFT='cubic-bezier(.33,1,.68,1)', SNAP='cubic-bezier(.16,1,.3,1)', INOUT='cubic-bezier(.65,0,.35,1)';
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = (s,r=document) => r.querySelector(s), $$ = (s,r=document) => [...r.querySelectorAll(s)];
const anim = (e,kf,o) => e.animate(kf,{fill:'both',easing:SOFT,...o});
const fadeUp = (e,dy,dur,delay) => anim(e,[{transform:`translateY(${dy}px)`,filter:'blur(6px)',opacity:0,offset:0},{opacity:1,offset:.35},{transform:'none',filter:'blur(0)',opacity:1}],{duration:dur,delay});
const wait = ms => new Promise(r=>setTimeout(r,ms));

const stage = $('#stage');
function fit(){ const s=Math.min(innerWidth/1920, innerHeight/1080);
  stage.style.transform=`translate(${(innerWidth-1920*s)/2}px,${(innerHeight-1080*s)/2}px) scale(${s})`; }
addEventListener('resize', fit); fit();

const segs = $$('.seg');
const FILL = {20:1000, 60:1700};            // тривалість заповнення ∝ частці
let run = 0;

function hideAll(){
  document.getAnimations().forEach(a=>a.cancel());
  segs.forEach(s=>{ anim(s,[{clipPath:'inset(0 100% 0 0)'},{clipPath:'inset(0 100% 0 0)'}],{duration:1});
                    anim($('.txt',s),[{opacity:0},{opacity:0}],{duration:1}); $('.n',s).textContent='0'; });
  $$('.axis .tk, .axis .ln, .axis p').forEach(e=>anim(e,[{opacity:0},{opacity:0}],{duration:1}));
}

async function play(){
  const id = ++run;
  stage.classList.remove('pre');
  if(reduced){ document.getAnimations().forEach(a=>a.cancel()); segs.forEach(s=>$('.n',s).textContent=s.dataset.v); return; }
  hideAll();
  // шапка + заголовок
  anim($('#lab'),[{clipPath:'inset(0 100% 0 0)'},{clipPath:'inset(0 0 0 0)'}],{duration:420,easing:SNAP});
  anim($('#logo'),[{transform:'translateY(-14px)',filter:'blur(4px)',opacity:0,offset:0},{opacity:1,offset:.3},{transform:'none',filter:'blur(0)',opacity:1}],{duration:460,delay:80});
  $$('#headline .li').forEach((l,i)=>anim(l,[{transform:'translateY(118%)'},{transform:'none'}],{duration:760,delay:200+i*150,easing:SNAP}));
  // шкала: лівий штрих → лінія → правий штрих, підписи
  await wait(1150); if(id!==run) return;
  const [tkL,ln,tkR] = $$('.axis .tk, .axis .ln');
  anim(tkL,[{transform:'scaleY(0)',opacity:1},{transform:'none',opacity:1}],{duration:260,easing:SNAP});
  anim(ln,[{transform:'scaleX(0)',opacity:1},{transform:'none',opacity:1}],{duration:900,delay:120,easing:INOUT});
  anim(tkR,[{transform:'scaleY(0)',opacity:1},{transform:'none',opacity:1}],{duration:260,delay:960,easing:SNAP});
  fadeUp($('.axis .a0'),14,480,180);
  fadeUp($('.axis .cap'),14,520,520);
  fadeUp($('.axis .a100'),14,480,980);
  // стрічка: блок за блоком
  await wait(1350); if(id!==run) return;
  for(const s of segs){
    const v = +s.dataset.v, dur = FILL[v], n = $('.n',s);
    const a = anim(s,[{clipPath:'inset(0 100% 0 0)'},{clipPath:'inset(0 0% 0 0)'}],{duration:dur,easing:INOUT});
    // лічильник іде рівно з заповненням (та сама крива)
    await new Promise(res=>{ const tick=()=>{ if(id!==run) return res();
      const p = a.effect.getComputedTiming().progress ?? 1; n.textContent = Math.round(v*p);
      if(a.playState==='finished'){ n.textContent=v; res(); } else requestAnimationFrame(tick); }; requestAnimationFrame(tick); });
    if(id!==run) return;
    fadeUp($('.txt',s),18,520,0);
    await wait(380); if(id!==run) return;
  }
}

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
document.fonts.ready.then(()=>requestAnimationFrame(()=>requestAnimationFrame(play)));
}
