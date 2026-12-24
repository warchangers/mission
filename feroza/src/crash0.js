  let LBN = [20, 10, 10], LBO = [-5.6, 1.6, -9], LBS = [1.98, 1.95, 2],
      DEF = { uDT: { value: null }, uDs: { value: 0 }, tRk: { value: null }, uDst: { value: 0 } },
      GLDEF = `
uniform highp sampler2D uDT; uniform float uDs,uDf; uniform vec3 uP0;
vec3 dfTri(vec3 v){ return abs(fract(v)*2.0-1.0)*2.0-1.0; }
vec3 dfLat(vec3 p,out mat3 J){ vec3 g=clamp((p-vec3(${LBO.map((q) => q.toFixed(2))}))/vec3(${LBS.map((q) => q.toFixed(3))}),vec3(0.0),vec3(${LBN.map((q) => (q - 1.001).toFixed(3))})); ivec3 i=ivec3(g); vec3 f=g-vec3(i); vec3 v[8];
  for(int q=0;q<8;q++){ ivec3 k=i+ivec3(q&1,(q>>1)&1,(q>>2)&1); v[q]=texelFetch(uDT,ivec2(k.x,k.y+${LBN[1]}*k.z),0).xyz; }
  vec3 a=mix(v[0],v[1],f.x),b=mix(v[2],v[3],f.x),c=mix(v[4],v[5],f.x),d=mix(v[6],v[7],f.x);
  J=mat3(mix(mix(v[1]-v[0],v[3]-v[2],f.y),mix(v[5]-v[4],v[7]-v[6],f.y),f.z)/${LBS[0]},mix(b-a,d-c,f.z)/${LBS[1]},(mix(c,d,f.y)-mix(a,b,f.y))/${LBS[2].toFixed(1)}); return mix(mix(a,b,f.y),mix(c,d,f.y),f.z); }
void dfm(inout vec3 pos,inout vec3 nor){ if(uDf*uDs<0.001) return; mat3 J; vec3 p=pos+uP0; vec3 D=dfLat(p,J)*uDs; float s=(length(J[0])+length(J[1])+length(J[2]))*uDs; if(s+dot(D,D)<0.0004) return;
  float A=0.22*min(s,1.3); vec3 k=dfTri(vec3(p.y*0.31+p.z*0.23+0.1*sin(p.x*1.3),p.x*0.37+p.z*0.29+p.y*0.11,p.x*0.33-p.y*0.27)); pos+=D+A*k; vec3 nn=nor-transpose(J)*uDs*nor; vec3 k2=dfTri(vec3(p.y*0.41+p.z*0.27,p.z*0.38+p.x*0.23,p.x*0.44+p.y*0.26)); nn+=k2*min(s,1.2)*0.26; nor=normalize(nn); }
`;
