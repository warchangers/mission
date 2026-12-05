/* MISSION · The new war — Figma 1:904. Автоматично: шапка → заголовок (одним блоком) →
   по черзі SEA → LAND → AIR: відео виїжджає з-під маски знизу й одразу грає, потім тег; лінії-розділювачі між блоками. */
{
const SOFT='cubic-bezier(.33,1,.68,1)', SNAP='cubic-bezier(.16,1,.3,1)', INOUT='cubic-bezier(.65,0,.35,1)';
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = (s,r=document) => r.querySelector(s), $$ = (s,r=document) => [...r.querySelectorAll(s)];
const anim = (e,kf,o) => e.animate(kf,{fill:'both',easing:SOFT,...o});
const stage = $('#stage');
function fit(){ const s=Math.min(innerWidth/1920, innerHeight/1080);
  stage.style.transform=`translate(${(innerWidth-1920*s)/2}px,${(innerHeight-1080*s)/2}px) scale(${s})`; }
addEventListener('resize', fit); fit();
const doms=$$('.dom'), divs=$$('.div'), vids=$$('video');
let timers=[];
const at=(ms,f)=>timers.push(setTimeout(f,ms));
function play(){
  timers.forEach(clearTimeout); timers=[];
  document.getAnimations().forEach(a=>a.cancel());
  vids.forEach(v=>{ v.pause(); try{ v.currentTime=0; }catch(e){} });
  stage.classList.remove('pre');
  if(reduced){ vids.forEach(v=>v.play().catch(()=>{})); return; }
  anim($('#lab'),[{clipPath:'inset(0 100% 0 0)'},{clipPath:'inset(0 0 0 0)'}],{duration:420,easing:SNAP});
  anim($('#logo'),[{transform:'translateY(-14px)',filter:'blur(4px)',opacity:0,offset:0},{opacity:1,offset:.3},{transform:'none',filter:'blur(0)',opacity:1}],{duration:460,delay:80});
  anim($('#headline'),[{transform:'translateY(30px)',filter:'blur(6px)',opacity:0,offset:0},{opacity:1,offset:.35},{transform:'none',filter:'blur(0)',opacity:1}],{duration:700,delay:200});
  const T0=1100, STEP=520;
  doms.forEach((d,i)=>{
    const t=T0+i*STEP, box=$('.vid',d), v=$('video',d);
    anim(box,[{clipPath:'inset(100% 0 0 0)'},{clipPath:'inset(0 0 0 0)'}],{duration:900,delay:t,easing:SNAP});
    anim(v,[{transform:'scale(1.12) translateY(24px)'},{transform:'none'}],{duration:1300,delay:t,easing:SNAP});
    anim($('.tag',d),[{clipPath:'inset(0 100% 0 0)'},{clipPath:'inset(0 0 0 0)'}],{duration:380,delay:t+520,easing:SNAP});
    at(t, ()=>v.play().catch(()=>{}));
    if(i>0) anim(divs[i-1],[{transform:'scaleY(0)'},{transform:'none'}],{duration:700,delay:t-120,easing:INOUT});
  });
}
const panel=$('#panel'); let idle;
addEventListener('mousemove',()=>{ panel.classList.add('awake'); clearTimeout(idle); idle=setTimeout(()=>panel.classList.remove('awake'),2000); });
const fullscreen=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen?.().catch(()=>{});
$('#fs').onclick=fullscreen; $('#replay').onclick=play;
$('#next').onclick=()=>dispatchEvent(new CustomEvent('deck:next'));
addEventListener('keydown',e=>{
  if(e.key==='f'||e.key==='F') fullscreen();
  else if(['ArrowRight','PageDown',' '].includes(e.key)){ e.preventDefault(); dispatchEvent(new CustomEvent('deck:next')); }
});
document.fonts.ready.then(()=>requestAnimationFrame(()=>requestAnimationFrame(play)));
}
