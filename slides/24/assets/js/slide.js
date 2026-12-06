/* MISSION · Слайд 24 · CUSTOMER PIPELINE — autoplay timeline, map hover/legend filter, standalone player */
(function(){
  'use strict';
  var $=function(s,r){return (r||document).querySelector(s)}, $$=function(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))};
  var stage=$('#stage'), viewport=$('#viewport');

  /* ---------- 16:9 stage scaling ---------- */
  function fit(){
    var k=Math.min(window.innerWidth/1920,window.innerHeight/1080);
    stage.style.transform='scale('+k+')';
    stage.style.left=((window.innerWidth-1920*k)/2)+'px';
    stage.style.top=((window.innerHeight-1080*k)/2)+'px';
  }
  window.addEventListener('resize',fit); document.addEventListener('fullscreenchange',fit); fit();

  /* ---------- autoplay timeline (ms) ---------- */
  var D=4000; // map opens 1 s earlier (06.12) // globe intro (ms) before the slide content starts
  var T={ label:D+900, logo:D+900, headline:D+1450, highlight:D+2400, shimmer:D+4200, zoom:D+3900, line:D+4800, panel:D+5600, euTag:D+5600,
          g1:D+7200, g2:D+9800, g3:D+10800, item4:D+12400, step:220, ready:D+13000 };
  function add(el){ if(el) el.classList.add('in'); }
  function pin(iso){ return $('.pin[data-name="'+iso+'"]'); }
  var timers=[]; function at(ms,fn){ timers.push(setTimeout(fn,ms)); }
  var G1=['NOR','EST','LVA','LTU','CHE','ITA','ARE','AGO'], G2=['UKR'], G3=['USA','CAN','DEU','POL'];
  var items=$$('.li');

  function finalState(){
    ['#label','#logo','#headline','#legend','#zf','#conn','#panel','#brk-l','#brk-r','#eu-tag'].forEach(function(s){add($(s))});
    $$('.pin').forEach(add); items.forEach(add);
    stage.classList.add('hl-on','is-ready');
  }
  function ready(){ stage.classList.add('is-ready'); }

  /* ---------- globe intro: monochrome dot/line globe spins, then unrolls into the flat map ----------
     The globe is drawn from the SAME data as the SVG map (dots + coast/border meshes read straight from the DOM),
     each vertex pinned to lon/lat; the unroll interpolates every vertex to its exact flat-map position,
     so the last frame equals the interactive map and the hand-off does not jump. */
  var DEG=Math.PI/180, LV=8;
  function ease(u){return u<0?0:u>1?1:u*u*(3-2*u)}
  function globeIntro(total){
    var cv=$('#globe'), K=2; cv.width=1920*K; cv.height=1080*K;
    var cx=cv.getContext('2d'); cx.scale(K,K);
    // look: keep in sync with .dots / .mb / .mc in slide.css
    var CL=[{s:'#a3a6a9',a:.17,r:.5},{s:'#b8bbbe',a:.32,r:.7},{s:'#e2e4e6',a:.72,r:.95},{s:'#ffffff',a:.95,r:1.3}];
    var LN=[{s:'150,155,160',a:.34,w:.6},{s:'196,200,204',a:.58,w:.9}]; // borders, coast
    function mk(n){return {n:n,x:new Float32Array(n),y:new Float32Array(n),lon:new Float32Array(n),sl:new Float32Array(n),cl:new Float32Array(n),sx:new Float32Array(n),sy:new Float32Array(n),v:new Float32Array(n),c:new Uint8Array(n)}}
    function setLL(o,i,x,y){o.x[i]=x;o.y[i]=y;var lo=(x-890)/4.9*DEG, la=(36-(y-492)/5.72)*DEG; o.lon[i]=lo;o.sl[i]=Math.sin(la);o.cl[i]=Math.cos(la)}
    // dots
    var dp=[]; $$('.dots-world path').forEach(function(pa){
      var ci=+pa.getAttribute('class').charAt(1)-1, re=/M([\d.\-]+) ([\d.\-]+)/g, m, d=pa.getAttribute('d');
      while((m=re.exec(d))) dp.push([+m[1],+m[2],ci]);
    });
    var D0=mk(dp.length); dp.forEach(function(q,i){setLL(D0,i,q[0],q[1]);D0.c[i]=q[2]});
    // lines (subdivided so that they bend along the sphere)
    function meshOf(id){
      var d=$('#'+id).getAttribute('d'), re=/([ML])([\d.\-]+),([\d.\-]+)/g, m, pts=[], st=[], px=0, py=0;
      while((m=re.exec(d))){
        var x=+m[2], y=+m[3];
        if(m[1]==='M'){ pts.push([x,y]); st.push(1); }
        else{
          var n=Math.max(1,Math.ceil(Math.max(Math.abs(x-px)/4.9,Math.abs(y-py)/5.72)/1.2));
          for(var k=1;k<=n;k++){ pts.push([px+(x-px)*k/n,py+(y-py)*k/n]); st.push(0); }
        }
        px=x;py=y;
      }
      var o=mk(pts.length); o.st=st; pts.forEach(function(q,i){setLL(o,i,q[0],q[1])}); return o;
    }
    var LB=meshOf('mesh-borders'), LC=meshOf('mesh-coast');
    var ymin=1e9, ymax=-1e9; for(var iy=0;iy<LC.n;iy++){ if(LC.y[iy]<ymin) ymin=LC.y[iy]; if(LC.y[iy]>ymax) ymax=LC.y[iy]; }
    // globe poles sit on the northern- and southernmost points of the map: size and centre follow from that
    var N=D0.n, R=(ymax-ymin)/2, GX=949, GY=(ymax+ymin)/2, gyc=GY, /* centre meridian = lon 12 -> x 949 */ L0=12*DEG, TILT=0;
    var tROT=3300, tMORPH=2500, mDur=1700, t0=null, done=false;
    function project(o,spin,sp,co,u){
      for(var k=0;k<o.n;k++){
        var dl=o.lon[k]-spin, cd=Math.cos(dl), sd=Math.sin(dl), cl=o.cl[k], sl=o.sl[k];
        var gx=GX+R*cl*sd, gy=gyc-R*(co*sl-sp*cl*cd), z=sp*sl+co*cl*cd;
        var d=Math.min(1,Math.abs(o.lon[k]-L0)/Math.PI), e=ease(u*1.7-.7*d);
        o.sx[k]=gx+(o.x[k]-gx)*e; o.sy[k]=gy+(o.y[k]-gy)*e;
        var l=(z+.02)/.34; l=l<0?0:l>1?1:l; l=l*l*(3-2*l);
        o.v[k]=l>e?l:e;
      }
    }
    function frame(now){
      if(done) return;
      var l,k,q,c; if(t0===null) t0=now; var t=now-t0;
      var fade=1, u=Math.max(0,Math.min(1,(t-tMORPH)/mDur));
      var pr=Math.min(1,t/tROT), r0=.5-.5*Math.cos(Math.PI*pr), spin=L0-(1-r0)*Math.PI; // slow, smooth half turn
      var fl=1-ease(u), bob=Math.sin(t/1000*1.15)*5*fl; gyc=GY+bob; // gentle levitation, settles before the unroll ends
      var tilt=(Math.sin(t/1000*.8)*2.4*DEG)*fl, sp=Math.sin(tilt), co=Math.cos(tilt), gm=1+.45*(1-ease(u));
      cx.clearRect(0,0,1920,1080);
      var rim=(1-ease(u*1.6))*fade;
      if(rim>0){
        var g=cx.createRadialGradient(GX,gyc,R*.94,GX,gyc,R*1.1);
        g.addColorStop(0,'rgba(200,205,210,0)'); g.addColorStop(.5,'rgba(200,205,210,'+(.10*rim)+')'); g.addColorStop(1,'rgba(200,205,210,0)');
        cx.fillStyle=g; cx.beginPath(); cx.arc(GX,gyc,R*1.1,0,6.2832); cx.fill();
        cx.strokeStyle='rgba(190,196,202,'+(.22*rim)+')'; cx.lineWidth=1; cx.beginPath(); cx.arc(GX,gyc,R,0,6.2832); cx.stroke();
      }
      project(D0,spin,sp,co,u); project(LB,spin,sp,co,u); project(LC,spin,sp,co,u);
      // lines
      [[LB,LN[0]],[LC,LN[1]]].forEach(function(pr){
        var o=pr[0], st=pr[1], bk=[]; for(var l=0;l<LV;l++) bk.push([]);
        for(var k=1;k<o.n;k++){ if(o.st[k]) continue; var v=(o.v[k]+o.v[k-1])*.5; if(v<.04) continue; bk[Math.min(LV-1,Math.floor(v*LV))].push(k); }
        cx.lineWidth=st.w; cx.lineCap='round';
        for(l=0;l<LV;l++){ var a=bk[l]; if(!a.length) continue;
          cx.strokeStyle='rgba('+st.s+','+Math.min(1,st.a*((l+.5)/LV)*fade*(1+.25*(1-ease(u))))+')'; cx.beginPath();
          for(var q=0;q<a.length;q++){ var kk=a[q]; cx.moveTo(o.sx[kk-1],o.sy[kk-1]); cx.lineTo(o.sx[kk],o.sy[kk]); }
          cx.stroke(); }
      });
      // dots
      var B=[[],[],[],[]]; for(c=0;c<4;c++) for(l=0;l<LV;l++) B[c].push([]);
      for(k=0;k<N;k++){ var vv=D0.v[k]; if(vv<.04) continue; B[D0.c[k]][Math.min(LV-1,Math.floor(vv*LV))].push(k); }
      for(c=0;c<4;c++) for(l=0;l<LV;l++){ var ar=B[c][l]; if(!ar.length) continue;
        cx.globalAlpha=Math.min(1,CL[c].a*gm*((l+.5)/LV)*fade); cx.fillStyle=CL[c].s; cx.beginPath();
        var rr=CL[c].r; for(q=0;q<ar.length;q++){ var kd=ar[q]; cx.moveTo(D0.sx[kd]+rr,D0.sy[kd]); cx.arc(D0.sx[kd],D0.sy[kd],rr,0,6.2832); }
        cx.fill(); }
      cx.globalAlpha=1;
      if(t>=tMORPH+mDur){ // identical frame as the SVG map: swap layers in one paint (no crossfade, no jump)
        done=true; stage.classList.add('map-on','outlined'); cv.style.display='none'; return; }
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  var reduce=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(reduce){ finalState(); stage.classList.add('map-on','outlined'); }
  else{
    globeIntro(D);
    at(T.label,function(){add($('#label'))});
    at(T.logo,function(){add($('#logo'))});
    at(T.headline,function(){add($('#headline'))});
    at(T.highlight,function(){stage.classList.add('hl-on')});
    at(T.shimmer,function(){stage.classList.add('shimmer')});
    at(T.zoom,function(){add($('#zf'))});
    at(T.line,function(){add($('#conn'))});                        // square reached full size -> line is drawn
    at(T.panel,function(){add($('#panel'));add($('#brk-l'));add($('#brk-r'))}); // line reached the block -> brackets open, Europe appears
    at(T.euTag,function(){add($('#eu-tag'))});
    at(T.g1,function(){add($('#legend'));add(items[0])});
    G1.forEach(function(i,k){at(T.g1+100+k*T.step,function(){add(pin(i))})});
    at(T.g2,function(){add(items[1])});
    G2.forEach(function(i,k){at(T.g2+100+k*T.step,function(){add(pin(i))})});
    at(T.g3,function(){add(items[2])});
    G3.forEach(function(i,k){at(T.g3+100+k*T.step,function(){add(pin(i))})});
    at(T.item4,function(){add(items[3])});
    at(T.ready,ready);
  }

  /* ---------- hover logic (active only after autoplay; never restarts the intro) ---------- */
  var CAT={}; $$('.hl',$('#hl-world')).forEach(function(u){CAT[u.getAttribute('data-iso')]=+u.getAttribute('data-cat')});
  var clearT=null, cur=null;
  function apply(cat,src){
    cur=cat?{cat:cat,src:src}:null;
    items.forEach(function(li){ li.classList.toggle('is-dim',!!cat && +li.getAttribute('data-cat')!==cat); });
    $$('.pin').forEach(function(p){
      var off=false;
      if(cat && src==='legend'){ off=(cat===4)||(+p.getAttribute('data-cat')!==cat); }
      p.classList.toggle('is-off',off);
    });
    $$('.hl').forEach(function(u){ u.classList.toggle('is-hover', !!cat && (src==='map'||src==='pin') && u.getAttribute('data-iso')===apply.iso); });
    // hover on a country or its name tag: every other country is muted
    var foc=!!cat && (src==='map'||src==='pin') && !!apply.iso;
    stage.classList.toggle('hl-focus',foc);
    $$('.dots [data-hl]').forEach(function(d){ var m=/^d[we]-([A-Z]+)-/.exec(d.id); d.classList.toggle('is-hot',foc && !!m && m[1]===apply.iso); });
    $$('.pin').forEach(function(p){ p.classList.toggle('is-hot',foc && p.getAttribute('data-name')===apply.iso); });
  }
  function enter(cat,src,iso){
    if(!stage.classList.contains('is-ready')) return;
    clearTimeout(clearT); apply.iso=iso||null; apply(cat,src);
  }
  function leave(){ clearTimeout(clearT); clearT=setTimeout(function(){apply.iso=null;apply(0)},70); } // short grace: no flicker between neighbours
  ['#hl-world','#hl-europe'].forEach(function(s){
    var g=$(s);
    g.addEventListener('pointerover',function(e){var u=e.target.closest('.hl'); if(u) enter(+u.getAttribute('data-cat'),'map',u.getAttribute('data-iso'))});
    g.addEventListener('pointerout',function(e){ if(e.target.closest('.hl')) leave(); });
  });
  // hovering a country name or its icon highlights the matching legend item (and the country itself)
  $$('.pin').forEach(function(p){
    var c=+p.getAttribute('data-cat'), iso=p.getAttribute('data-name');
    p.addEventListener('pointerenter',function(){enter(c,'pin',iso)});
    p.addEventListener('pointerleave',leave);
  });
  items.forEach(function(li){
    var c=+li.getAttribute('data-cat');
    li.addEventListener('pointerenter',function(){enter(c,'legend')});
    li.addEventListener('pointerleave',leave);
    li.addEventListener('focus',function(){enter(c,'legend')});
    li.addEventListener('blur',leave);
  });

  /* ---------- player: Back / Next / Full Screen ---------- */
  var back=$('#btn-back'), next=$('#btn-next'), full=$('#btn-full'), player=$('#player');
  function goNext(){ window.dispatchEvent(new CustomEvent('deck:next',{detail:{slide:'customer-pipeline'}})); }
  function goBack(){ window.dispatchEvent(new CustomEvent('deck:back',{detail:{slide:'customer-pipeline'}})); }
  function toggleFull(){
    var d=document, el=d.documentElement;
    if(d.fullscreenElement||d.webkitFullscreenElement){ (d.exitFullscreen||d.webkitExitFullscreen).call(d); }
    else{ var f=el.requestFullscreen||el.webkitRequestFullscreen; if(f) f.call(el); }
  }
  next.addEventListener('click',goNext); back.addEventListener('click',goBack); full.addEventListener('click',toggleFull);
  document.addEventListener('keydown',function(e){
    var t=e.target&&e.target.tagName; if(t==='INPUT'||t==='TEXTAREA'||t==='SELECT') return;
    if(e.key==='ArrowRight'||e.key==='PageDown'){goNext()}
    else if(e.key==='ArrowLeft'||e.key==='PageUp'){goBack()}
    else if(e.key==='f'||e.key==='F'){toggleFull()}
  });
  var idle=null; function wake(){ player.classList.remove('idle'); player.classList.add('awake'); clearTimeout(idle); idle=setTimeout(function(){player.classList.remove('awake');player.classList.add('idle')},2000); }
  ['mousemove','pointerdown','keydown','touchstart'].forEach(function(ev){document.addEventListener(ev,wake,{passive:true})}); wake();
  var sx=null; document.addEventListener('touchstart',function(e){sx=e.touches[0].clientX},{passive:true});
  document.addEventListener('touchend',function(e){ if(sx===null) return; var dx=e.changedTouches[0].clientX-sx; sx=null; if(Math.abs(dx)>60){ dx<0?goNext():goBack(); } },{passive:true});
  window.__pipeline={finalState:finalState,timers:timers};
})();
