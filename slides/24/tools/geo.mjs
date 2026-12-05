import fs from 'fs';
import {feature,mesh} from 'topojson-client';
import {geoPath, geoEquirectangular} from 'd3-geo';
import iso from 'i18n-iso-countries';
const topo=JSON.parse(fs.readFileSync('node_modules/world-atlas/countries-50m.json','utf8'));
const fc=feature(topo,topo.objects.countries);
// world projection: stretched equirectangular fitted to the approved layout
const WX=+process.env.WX||4.9, WX0=+process.env.WX0||890, WY=+process.env.WY||5.72, WY0=+process.env.WY0||492;
// d3's equirectangular (with antimeridian clipping) -> affine into the approved slide layout
const eq=geoEquirectangular().scale(180/Math.PI).translate([0,0]).precision(0.2);
const proj={stream:s=>eq.stream({point(x,y){s.point(WX0+WX*x, WY0+WY*(y+36));},lineStart(){s.lineStart()},lineEnd(){s.lineEnd()},polygonStart(){s.polygonStart()},polygonEnd(){s.polygonEnd()},sphere(){}})};
const path=geoPath(proj).digits(1);

// Crimea belongs to Ukraine (internationally recognised borders): move the Crimean polygon from the Russia feature
const ukF=fc.features.find(f=>f.id==='804'), ruF=fc.features.find(f=>f.id==='643');
const bb=p=>{let a=[1e9,1e9,-1e9,-1e9];for(const [x,y] of p[0]){a[0]=Math.min(a[0],x);a[1]=Math.min(a[1],y);a[2]=Math.max(a[2],x);a[3]=Math.max(a[3],y);}return a;};
const keep=[];let crimea=null;
for(const p of ruF.geometry.coordinates){const b=bb(p); if(b[0]>32&&b[2]<37.2&&b[1]>44&&b[3]<46.3&&!crimea){crimea=p;} else keep.push(p);}
console.log('crimea moved:',!!crimea);
if(crimea){ruF.geometry.coordinates=keep; if(ukF.geometry.type==='Polygon'){ukF.geometry={type:'MultiPolygon',coordinates:[ukF.geometry.coordinates]};} ukF.geometry.coordinates.push(crimea);}
// drop tiny islands (< 0.3 deg both ways)
for(const f of fc.features){ if(f.geometry.type==='MultiPolygon'){const ps=f.geometry.coordinates.filter(p=>{const b=bb(p);return (b[2]-b[0])>0.12||(b[3]-b[1])>0.12;}); if(ps.length) f.geometry.coordinates=ps;}}
const out=[]; const meta={};
for(const f of fc.features){
  if(f.id==='010') continue;
  const a3=iso.numericToAlpha3(f.id)|| ('X'+f.id);
  const d=path(f); if(!d) continue;
  meta[a3]=f.properties.name;
  out.push(`<path id="geo-${a3}" data-name="${f.properties.name.replace(/"/g,'')}" d="${d}"/>`);
}
fs.writeFileSync('geo-paths.svgfrag',out.join('\n'));
fs.writeFileSync('geo-meta.json',JSON.stringify(meta));
console.log(out.length,'paths',(out.join('\n').length/1024|0)+'KB');

// ---- one set of coast + border lines (no duplicates) for both globe and flat map ----
{
  const geoms=topo.objects.countries.geometries.filter(g=>g.id!=='010');
  const col={type:'GeometryCollection',geometries:geoms};
  const clean=(m)=>{ // drop tiny islands and the artificial seam lines at +-180
    const outL=[];
    for(const line of m.coordinates){
      let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9; for(const [x,y] of line){x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y);}
      if(line.length<30 && (x1-x0)<0.12 && (y1-y0)<0.12) continue;
      let cur=[line[0]];
      for(let i=1;i<line.length;i++){
        const a=line[i-1],b=line[i];
        if(Math.abs(Math.abs(a[0])-180)<0.01 && Math.abs(Math.abs(b[0])-180)<0.01){ if(cur.length>1) outL.push(cur); cur=[b]; }
        else cur.push(b);
      }
      if(cur.length>1) outL.push(cur);
    }
    return {type:'MultiLineString',coordinates:outL};
  };
  const coast=clean(mesh(topo,col,(a,b)=>a===b));
  const borders=clean(mesh(topo,col,(a,b)=>a!==b));
  const dC=geoPath(proj).digits(1)(coast), dB=geoPath(proj).digits(1)(borders);
  fs.appendFileSync('geo-paths.svgfrag',`\n<path id="mesh-coast" d="${dC}"/>\n<path id="mesh-borders" d="${dB}"/>`);
  console.log('mesh coast',(dC.length/1024|0)+'KB','borders',(dB.length/1024|0)+'KB');
}
// Crimea check: Ukraine bbox
import {geoBounds} from 'd3-geo';
const ua=fc.features.find(f=>f.id==='804'); console.log('UKR bounds',geoBounds(ua));
const ru=fc.features.find(f=>f.id==='643'); console.log('RUS polys',ru.geometry.type, ru.geometry.coordinates.length);

// ================= dot textures (clusters of light points inside every country) =================
const HLISO=new Set(['CAN','USA','DEU','POL','UKR','NOR','EST','LVA','LTU','CHE','ITA','ARE','AGO']);
function rng(seed){return ()=>{seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function ringsOf(f,xf){
  const rings=[]; let cur=null;
  const ctx={beginPath(){},moveTo(x,y){cur=[];rings.push(cur);cur.push(xf(x,y))},lineTo(x,y){cur.push(xf(x,y))},closePath(){},arc(){},rect(){}};
  geoPath(proj,ctx)(f); return rings;
}
function sample(rings,spacing,bounds,rand,keepFn){
  // bbox of all rings
  let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;
  const rb=rings.map(r=>{let a=1e9,b=1e9,c=-1e9,d=-1e9;for(const [x,y] of r){if(x<a)a=x;if(x>c)c=x;if(y<b)b=y;if(y>d)d=y}
    if(a<x0)x0=a;if(c>x1)x1=c;if(b<y0)y0=b;if(d>y1)y1=d;return [a,b,c,d]});
  x0=Math.max(x0,bounds[0]);y0=Math.max(y0,bounds[1]);x1=Math.min(x1,bounds[2]);y1=Math.min(y1,bounds[3]);
  const pts=[]; if(x1<=x0||y1<=y0) return pts;
  const dy=spacing*0.866; let row=0;
  for(let y=y0;y<=y1;y+=dy,row++){
    for(let x=x0+(row%2?spacing/2:0);x<=x1;x+=spacing){
      const px=x+(rand()-.5)*spacing*.55, py=y+(rand()-.5)*spacing*.55;
      if(px<bounds[0]||px>bounds[2]||py<bounds[1]||py>bounds[3]) continue;
      // even-odd containment
      let inside=false;
      for(let i=0;i<rings.length;i++){const b=rb[i]; if(px<b[0]||px>b[2]||py<b[1]||py>b[3]) continue;
        const r=rings[i]; let c=false;
        for(let j=0,k=r.length-1;j<r.length;k=j++){const xi=r[j][0],yi=r[j][1],xk=r[k][0],yk=r[k][1];
          if(((yi>py)!==(yk>py))&&(px<(xk-xi)*(py-yi)/(yk-yi)+xi)) c=!c;}
        if(c) inside=!inside;}
      if(inside) pts.push([px,py]);
    }
  }
  return pts;
}
const CITIES=`-74,40.7,1.5;-118.2,34,1.3;-87.6,41.9,1.1;-99.1,19.4,1.3;-80.2,25.8,.8;-95.4,29.8,.9;-79.4,43.7,.9;-123.1,49.3,.6;-84.4,33.7,.8;-96.8,32.8,.9;-122.3,47.6,.6;-105,39.7,.6;-73.6,45.5,.6;-82.4,23.1,.6;-150,61.2,.3;-74.1,4.7,1;-77,-12,1;-46.6,-23.5,1.4;-43.2,-22.9,1;-58.4,-34.6,1.2;-70.6,-33.4,.9;-66.9,10.5,.8;-47.9,-15.8,.7;-78.5,-.2,.6;-68.1,-16.5,.5;-0.1,51.5,1.5;2.3,48.9,1.3;-3.7,40.4,.9;13.4,52.5,1;12.5,41.9,.9;37.6,55.8,1.3;30.5,50.4,.7;29,41,1.1;21,52.2,.7;18,59.3,.6;25,60.2,.5;10.7,59.9,.5;16.4,48.2,.6;23.7,38,.6;-9.1,38.7,.6;27.6,53.9,.5;4.9,52.4,.8;7,51.4,1;31.2,30,1.3;3.4,6.5,1.3;15.3,-4.3,.8;28,-26.2,1;36.8,-1.3,.7;38.7,9,.6;3,36.8,.6;-7.6,33.6,.6;-.2,5.6,.6;13.2,-8.8,.5;39.3,-6.8,.5;32.5,15.6,.6;51.4,35.7,1.1;46.7,24.7,.8;55.3,25.2,.7;44.4,33.3,.8;69.3,41.3,.5;76.9,43.2,.5;82.9,55,.4;49.9,40.4,.5;72.9,19,1.5;77.2,28.6,1.5;88.4,22.6,1.2;77.6,13,1;67,24.9,1;90.4,23.8,1.1;69.2,34.5,.5;79.9,6.9,.5;100.5,13.8,1;106.8,-6.2,1.4;121,14.6,1;106.7,10.8,.8;103.8,1.35,.8;101.7,3.1,.7;96.2,16.8,.5;116.4,39.9,1.4;121.5,31.2,1.5;113.3,23.1,1.3;114.2,22.3,.9;104,30.7,.9;114.3,30.6,.9;127,37.6,1.2;139.7,35.7,1.6;135.5,34.7,1;121.5,25,.8;131.9,43.1,.3;151.2,-33.9,.8;145,-37.8,.6;115.9,-32,.4;174.8,-36.8,.4;116.9,-1.2,.2;110.4,-7.8,1`.split(';').map(t=>t.split(',').map(Number)).map(([lo,la,w])=>[890+4.9*lo,492+5.72*(36-la),w]);
function influence(x,y){let m=0;for(const [cx,cy,w] of CITIES){const d2=(x-cx)**2+(y-cy)**2,sg=5+7*w;if(d2>9*sg*sg)continue;const v=Math.exp(-d2/(2*sg*sg))*Math.min(1,.55+.45*w);if(v>m)m=v;}return m;}
function emit(a3,pts,rand,prefix,hl,toW){
  const cls=[[],[],[],[]];
  for(const [x,y] of pts){
    const [wx,wy]=toW?toW(x,y):[x,y]; const s=influence(wx,wy), r=rand();
    const pH=.28*s*s, pB=pH+.012+.62*s, pM=pB+.26;
    const k=r<pH?3:r<pB?2:r<pM?1:0;
    cls[k].push(`M${x.toFixed(1)} ${y.toFixed(1)}h.01`);
  }
  return cls.map((c,i)=>c.length?`<path id="${prefix}-${a3}-${i+1}" class="d${i+1}"${hl?' data-hl="1"':''} d="${c.join('')}"/>`:'').join('');
}
const WORLD=[0,190,1920,1080], PANEL=[0,0,655,831];
const AX=2.1886, AY=2.5685, BX=-658.6-1196, BY=-400.3-191;
const rW=rng(7), rE=rng(11);
let dotsW='', dotsE='', nW=0, nE=0; const allW=[], allE=[];
for(const f of fc.features){
  if(f.id==='010') continue; const a3=iso.numericToAlpha3(f.id)||('X'+f.id);
  const hl=HLISO.has(a3);
  const ringsW=ringsOf(f,(x,y)=>[x,y]);
  const ptsW=sample(ringsW,4.7,WORLD,rW);
  if(ptsW.length){dotsW+=emit(a3,ptsW,rW,'dw',hl); nW+=ptsW.length; for(const p of ptsW) allW.push(p);}
  const ringsE=ringsW.map(r=>r.map(([x,y])=>[AX*x+BX,AY*y+BY]));
  const ptsE=sample(ringsE,5.6,PANEL,rE);
  if(ptsE.length){dotsE+=emit(a3,ptsE,rE,'de',hl,(x,y)=>[(x-BX)/AX,(y-BY)/AY]); nE+=ptsE.length; for(const p of ptsE) allE.push(p);}
}
// sparse single-point twinkles scattered over the whole world (very subtle)
function twinkle(all,groups,per,prefix,rand){
  let out='';
  for(let g=0;g<groups;g++){
    const d=[];
    for(let k=0;k<per;k++){const p=all[Math.floor(rand()*all.length)]; d.push(`M${p[0].toFixed(1)} ${p[1].toFixed(1)}h.01`);}
    const dur=(4.2+rand()*4.5).toFixed(2), del=(-rand()*9).toFixed(2);
    out+=`<g class="tw" style="--dur:${dur}s;--del:${del}s"><path class="tw-halo" d="${d.join('')}"/><path class="tw-core" d="${d.join('')}"/></g>`;
  }
  return out;
}
const twW=twinkle(allW,16,5,'tw',rng(21));
const twE=twinkle(allE,6,4,'te',rng(31));
fs.writeFileSync('dots-world.frag',dotsW); fs.writeFileSync('dots-europe.frag',dotsE);
fs.writeFileSync('tw-world.frag',twW); fs.writeFileSync('tw-europe.frag',twE);
console.log('dots world',nW,(dotsW.length/1024|0)+'KB','europe',nE,(dotsE.length/1024|0)+'KB','tw',(twW.length/1024|0)+'KB');
