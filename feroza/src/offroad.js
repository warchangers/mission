    /* ===== Офроуд: рельєф, кузов на пружинах і кінематика підвіски =====
       Кожне колесо стоїть на рельєфі h(x, z). Кузов рахується як тіло з трьома рухами: вгору, вперед-назад, з боку на бік.
       Спереду два поперечні важелі й торсіон, ззаду нерозрізний міст на ресорах. Одиниця 100 мм. */
    let OR = { to: 0, ready: !1, view: "car", land: "wave", V: 12, v0: 0, s: 0, mix: [1, 0, 0], d: [0, 0, 0, 0], c: [3.48, 3.48, 3.48, 3.48], b: [0, 0, 0], bv: [0, 0, 0], camber: [0, 0], air: [0, 0, 0, 0], set: null, t: 0 },
      CAR = new hr(),
      OW = [[0, 6.625], [0, -6.625], [21.75, 6.625], [21.75, -6.625]],
      WR = 3.7,
      ROCKS = [[4, 6.4, 2.6, 0.95], [15, -6.9, 3.1, 1.15], [27, 7.2, 2.3, 0.8], [33, -5.8, 2.4, 0.85], [44, 6.2, 3.4, 1.25], [52, -7.0, 2.2, 0.75], [61, -6.3, 3.0, 1.1], [68, 6.8, 2.7, 0.95], [79, 0.6, 3.6, 0.9], [86, -6.6, 2.5, 0.9], [22, -14, 4.2, 1.5], [57, 14.5, 4.6, 1.6], [9, 15.5, 3.4, 1.2], [73, -15.5, 4.4, 1.6], [38, 0.4, 3.0, 0.6], [48, -21, 5, 1.9], [82, 21, 5.2, 1.9], [30, 22, 4.6, 1.7]],
      RP = 90,
      wavH = (W, z) => 0.62 * Math.sin(W * 0.21 + 0.7 * Math.sin(z * 0.13)) + 0.4 * Math.sin(W * 0.37 + z * 0.19 + 1.3) + 0.26 * Math.sin(W * 0.66 - z * 0.27) + 0.07 * Math.sin(W * 1.35 + z * 0.8),
      facet = (a, c, R0, H0, id) => { let m = 0; for (let k = 0; k < 6; k++) { let t = k * 1.0472 + id * 1.7, u = 0.82 + 0.2 * Math.sin(id * 3.1 + k * 2.3); m = Math.max(m, (a * Math.cos(t) + c * Math.sin(t)) / (R0 * u)); } return Math.max(0, Math.min(H0 * 2.1 * (1 - m), H0 * (1 + 0.13 * Math.sin(id) * (a / R0) + 0.15 * Math.cos(id * 2) * (c / R0)))); },
      rokH = (W, z) => {
        let h = 0, w = W - RP * Math.floor(W / RP);
        for (let q of ROCKS) {
          let a = Math.abs(w - q[0]); a = Math.min(a, RP - a);
          if (a < q[2] * 1.3 && Math.abs(z - q[1]) < q[2] * 1.3) h = Math.max(h, facet(w - q[0] - RP * Math.round((w - q[0]) / RP), z - q[1], q[2], q[3], q[0]));
        }
        return h;
      },
      land = (x0, z) => {
        let W = x0 - OR.s, [a, b0, c] = OR.mix;
        return a * wavH(W, z) + (b0 > 0.001 ? b0 * (0.3 * wavH(W, z) + rokH(W, z)) : 0) + c * (1.3 * Math.sin(W * 0.14444) * (z / Math.sqrt(z * z + 10)) + 0.18 * wavH(W, z));
      },
      /* сітка рельєфу: темні шаруваті скелі, світло лише навколо машини */
      OG = (() => {
        let n0 = 300, ps = new Float32Array((n0 + 1) * (n0 + 1) * 3), ix = new Uint32Array(n0 * n0 * 6), w0 = (i0) => { let u = (i0 / n0) * 2 - 1; return Math.sign(u) * Math.pow(Math.abs(u), 1.6) * 135; }, q0 = 0;
        for (let i0 = 0; i0 <= n0; i0++) for (let j = 0; j <= n0; j++) { let a = i0 * (n0 + 1) + j, k = a * 3; ps[k] = w0(i0); ps[k + 2] = w0(j); if (i0 < n0 && j < n0) { let b0 = a + n0 + 1; ix.set([a, a + 1, b0, a + 1, b0 + 1, b0], q0); q0 += 6; } }
        let G0 = new On(); G0.setAttribute("position", new qe(ps, 3)); G0.setIndex(new qe(ix, 1));
        let U0 = { uS: { value: 0 }, uK: { value: 0 }, uA: { value: 0 }, uM: { value: new V(1, 0, 0) }, uN: { value: 0 }, uR: { value: ROCKS.map((q) => new Ce(...q)) }, uW: { value: OW.map(() => new V()) }, uC: { value: new Ce(10.9, 0, 1, 0) }, uH: { value: 0 }, uCam: { value: new V(0, 0, 1) }, uO: { value: Array.from({ length: 12 }, () => new Ce(0, 0, 0, 99)) }, uRut: { value: 1 }, uTx: { value: 0 }, uGv: { value: 0 }, tRk: { value: null } };
        let NZ = `float hs(vec2 p){ vec3 q=fract(vec3(p.xyx)*0.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
          float vn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.0-2.0*f); return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y); }`;
        let H0 = `uniform float uS,uK,uA; uniform vec3 uM,uCam; uniform vec4 uR[${ROCKS.length}],uC;
          float wavH(float W,float z){ return 0.62*sin(W*0.21+0.7*sin(z*0.13))+0.4*sin(W*0.37+z*0.19+1.3)+0.26*sin(W*0.66-z*0.27)+0.07*sin(W*1.35+z*0.8); }
          float facet(float a,float c,float R,float H,float id){ float m=0.0; for(int k=0;k<6;k++){ float t=float(k)*1.0472+id*1.7,u=0.82+0.2*sin(id*3.1+float(k)*2.3); m=max(m,(a*cos(t)+c*sin(t))/(R*u)); } return max(0.0,min(H*2.1*(1.0-m),H*(1.0+0.13*sin(id)*(a/R)+0.15*cos(id*2.0)*(c/R)))); }
          float rokH(float W,float z){ float h=0.0,w=W-${RP}.0*floor(W/${RP}.0); for(int i=0;i<${ROCKS.length};i++){ vec4 q=uR[i]; float a=w-q.x; a-=${RP}.0*floor(a/${RP}.0+0.5); if(abs(a)<q.z*1.3&&abs(z-q.y)<q.z*1.3) h=max(h,facet(a,z-q.y,q.z,q.w,q.x)); } return h; }
          float land(float x,float z){ float W=x-uS,w=wavH(W,z); return uM.x*w+(uM.y>0.001?uM.y*(0.3*w+rokH(W,z)):0.0)+uM.z*(1.3*sin(W*0.14444)*(z/sqrt(z*z+10.0))+0.18*w); }
          float cliff(vec2 p){ vec2 c=uC.xy, o=p-c; float d=abs(p.y)-mix(12.5,57.0,uA); if(d<=0.0) return 0.0; vec2 q=vec2(p.x-uS,p.y);
            float n=vn(q*0.045)*0.6+vn(q*0.11+7.0)*0.27+vn(q*0.27+3.0)*0.13; float far=smoothstep(0.0,34.0,d); float face=dot(normalize(o),uCam.xz); float low=1.0-smoothstep(-0.35,0.25,face);
            float tall=smoothstep(0.42,0.78,vn(q*0.019+40.0)); float h=far*max(0.0,n-0.2)*mix(6.0,11.0+40.0*tall,low); float s=1.3+0.045*length(o)+0.8*vn(q*0.05+11.0); float k=h/s; h=s*(floor(k)+smoothstep(0.2,1.0,fract(k)))*0.72+h*0.28;
            return (h+smoothstep(0.0,8.0,d)*(vn(q*0.62)*0.9*vn(q*0.17+5.0)))*smoothstep(131.0,98.0,max(abs(o.x),abs(p.y))); }`;
        let mt = new De({
          uniforms: U0,
          vertexShader: NZ + H0 + ` varying vec3 vW,vE; varying vec2 vG; varying float vC; void main(){ vec3 p=position; p.x+=floor(uC.x/3.0)*3.0; float e=0.2; vG=vec2(land(p.x+e,p.z)-land(p.x-e,p.z),land(p.x,p.z+e)-land(p.x,p.z-e))/(2.0*e); vC=cliff(p.xz); p.y=${"" + GROUND}+land(p.x,p.z)+vC; vW=p; vE=cameraPosition-p; gl_Position=projectionMatrix*viewMatrix*vec4(p,1.0); }`,
          fragmentShader: NZ + `uniform float uS,uK,uN,uH,uRut,uTx,uGv; uniform highp sampler2D tRk; uniform vec4 uC,uO[12]; uniform vec3 uW[4]; varying vec3 vW,vE; varying vec2 vG; varying float vC;
            float rut(vec2 p){ float a=0.0; for(int k=0;k<2;k++){ float z=abs(p.y-(k==0?6.625:-6.625)); float m=smoothstep(1.24,1.0,z)*smoothstep(0.0,2.0,p.x); float t=sin((p.x-uS)*5.2+z*3.6); a-=m*(0.07+0.03*smoothstep(-0.2,0.5,t)); a+=0.045*smoothstep(1.7,1.32,z)*smoothstep(1.1,1.3,z)*smoothstep(0.0,2.0,p.x); } return a*uRut; }
            /* знімок справжньої скали: xy нахил, z світлота, w висота */
            vec4 rk(vec2 u){ vec4 t=texture2D(tRk,u); return vec4(t.xy*2.0-1.0,t.zw); }
            mat2 R2=mat2(0.82,0.57,-0.57,0.82);
            vec4 top(vec2 q){ vec4 a=rk(q*0.041); vec4 b=rk(R2*q*0.113+0.37); vec4 c=rk(R2*R2*q*0.0117+0.61); vec2 nb=transpose(R2)*b.xy, nc=transpose(R2*R2)*c.xy; return vec4(a.xy+nb*0.75+nc*0.9,a.z*0.5+b.z*0.3+c.z*0.2,a.w*0.5+b.w*0.2+c.w*0.3); }
            void main(){ vec2 p=vW.xz, q=vec2(p.x-uS,p.y); float e=0.06, dist=length(vE), cl=smoothstep(0.02,0.9,vC); vec3 v=normalize(vE);
              float tr=1.0-0.75*smoothstep(1.35,1.1,abs(abs(p.y)-6.625))*smoothstep(0.0,2.0,p.x)*uRut;
              vec4 tg=top(q); vec2 gr=(vG+vec2(rut(p+vec2(e,0.0))-rut(p-vec2(e,0.0)),rut(p+vec2(0.0,e))-rut(p-vec2(0.0,e)))/(2.0*e)); vec3 n=normalize(vec3(-gr.x+tg.x*0.62*tr,1.0,-gr.y-tg.y*0.62*tr)); float lum=tg.z, ht=tg.w;
              if(cl>0.001){ vec3 fn=normalize(cross(dFdx(vW),dFdy(vW))); if(fn.y<0.0) fn=-fn; vec3 w=pow(abs(fn),vec3(3.0)); w/=w.x+w.y+w.z; vec3 P=vec3(q.x,vW.y,q.y); float wb=vn(q*0.05)*0.5;
                vec4 X1=rk(P.zy*0.052+wb), X2=rk(P.zy*0.0135+0.3), Z1=rk(P.xy*0.052+wb+0.5), Z2=rk(P.xy*0.0135+0.7), X3=rk(P.zy*0.17), Z3=rk(P.xy*0.17+0.2);
                vec2 xn=X1.xy*0.9+X2.xy*1.25+X3.xy*0.5, zn=Z1.xy*0.9+Z2.xy*1.25+Z3.xy*0.5; vec3 cn=normalize(fn+w.x*vec3(0.0,xn.y,xn.x)*0.95+w.z*vec3(zn.x,zn.y,0.0)*0.95+w.y*vec3(tg.x,0.0,-tg.y)*0.6);
                float cz=w.x*(X1.z*0.5+X2.z*0.3+X3.z*0.2)+w.z*(Z1.z*0.5+Z2.z*0.3+Z3.z*0.2)+w.y*tg.z, cw=w.x*(X1.w*0.5+X2.w*0.5)+w.z*(Z1.w*0.5+Z2.w*0.5)+w.y*tg.w; n=normalize(mix(n,cn,cl)); lum=mix(lum,cz,cl); ht=mix(ht,cw,cl); }
              vec3 L=normalize(vec3(0.55,0.50,0.62)), Hh=normalize(L+v); float l=max(0.0,dot(n,L)), nv=max(0.02,dot(n,v)), sky=0.5+0.5*n.y;
              vec2 c=p-uC.xy; vec2 b=vec2(c.x*uC.z+c.y*uC.w,-c.x*uC.w+c.y*uC.z); float hh=1.0/(1.0+uH*0.16), sf=1.0+uH*0.05;
              vec2 a1=abs(vec2(b.x-0.7,b.y)/vec2(16.6,7.4)); float box=smoothstep(1.16*sf,0.72/sf,a1.x)*smoothstep(1.35*sf,0.55/sf,a1.y)*hh; vec2 so=c+L.xz/L.y*(5.0+uH); so=vec2(so.x*uC.z+so.y*uC.w,-so.x*uC.w+so.y*uC.z); vec2 a2=abs(vec2(so.x-1.1,so.y)/vec2(16.0,7.0)); float sh=smoothstep(1.12*sf,0.88/sf,a2.x)*smoothstep(1.2*sf,0.82/sf,a2.y)*mix(1.0,hh,0.4);
              float ao=1.0-0.82*box; for(int i=0;i<4;i++){ vec2 d=(p-uW[i].xz)/vec2(2.3,1.75); ao*=1.0-0.8*exp(-dot(d,d)*1.6)/(1.0+max(0.0,uW[i].y)*3.0); }
              float ls=1.0-0.9*sh; for(int i=0;i<12;i++){ vec4 o=uO[i]; if(o.w>90.0) continue; vec2 d=(p-o.xy)/(o.z*(1.0+o.w*0.06)); vec2 d2=(p+L.xz/L.y*(o.w+o.z)-o.xy)/(o.z*(1.0+o.w*0.05)); ao*=1.0-0.8*exp(-dot(d,d)*1.5)/(1.0+o.w*0.5); ls*=1.0-0.7*smoothstep(1.25,0.6,length(d2)); }
              float cav=smoothstep(0.12,0.6,ht); vec3 base=vec3(0.030,0.0315,0.034)*(0.35+1.5*lum*lum)*(0.45+0.55*cav);
              float r=length(c/vec2(1.2,1.0)); float pool=smoothstep(30.0,5.0,r); pool*=pool;
              /* ключове світло біля машини, холодний відблиск неба далі */
              float nh=max(0.0,dot(n,Hh)); float sp=pow(nh,22.0)*(0.25+0.9*pow(1.0-max(0.0,dot(v,Hh)),4.0))*cav; vec3 K=vec3(1.0,0.985,0.96);
              vec3 o=(base*l*4.2+vec3(0.030)*sp*(0.4+lum)*l*3.0)*K*pool*ls+base*sky*pool*0.55*ao;
              vec3 S=normalize(vec3(-v.x*0.9,0.42,-v.z*0.9)); float ls2=max(0.0,dot(n,S)); float gz=pow(1.0-nv,3.0); vec3 T=vec3(0.30,0.56,0.64);
              o+=(base*ls2*0.95+vec3(0.022)*pow(max(0.0,dot(n,normalize(S+v))),14.0)*cav*(0.35+lum))*T*(0.30+1.05*cl)*ao; o+=T*gz*(0.010+0.03*cl)*(0.3+lum)*ao*max(0.0,n.y*0.6+0.5); o*=mix(1.0,ao,0.5);
              o=mix(o,vec3(0.0075,0.0135,0.0165),smoothstep(48.0,116.0,length(c))*mix(1.0,0.72,cl)); o*=1.0-0.72*uN;
              gl_FragColor=vec4(o,uGv*smoothstep(130.0,112.0,max(abs(c.x),abs(p.y)))); }`,
          transparent: !0,
        });
        mt.toneMapped = !1;
        let q = new pn(G0, mt); q.visible = !1; q.renderOrder = -1; q.frustumCulled = !1; i.add(q); q.U = U0; return q;
      })(),
      /* скільки пилу бере деталь */
      DUST = (P) => P.m.def.g === "interior" || P.ga || /inner|liner|lining|fabric|carpet|speaker|switch|armrest|windshield_(inner|glass)|glass|lamp(?!_bezel)|rose/.test(P.id) || P.m.id === "tub" ? 0 : P.m.def.g === "engine" ? 0.35 : P.m.id === "badges" ? 0.5 : 1,
      ENV = { s: i.environment, r: null },
      envRock = (() => {
        let el = Qt("#ev"), im = new Image(); if (!el) return;
        im.onload = () => {
          let C = document.createElement("canvas"); C.width = 512; C.height = 256; let X0 = C.getContext("2d", { willReadFrequently: !0 }); X0.drawImage(im, 0, 0, 512, 256); let D0 = X0.getImageData(0, 0, 512, 256).data, S0 = M1(), o = S0.image.data;
          for (let k = 0; k < o.length; k += 4) for (let c = 0; c < 3; c++) o[k + c] = o[k + c] * 0.6 + Math.min(5, Math.pow(2, (D0[k + c] / 255) * 14 - 8) * 0.2);
          S0.needsUpdate = !0; ENV.r = a.fromEquirectangular(S0).texture; S0.dispose(); A++;
        };
        im.src = "data:image/jpeg;base64," + el.textContent.trim(); el.remove();
      })(),
      rockTex = (() => {
        let T = new Ni(new Uint8Array([128, 128, 120, 150]), 1, 1, sn, 1009); T.needsUpdate = !0; OG.U.tRk.value = T; DEF.tRk.value = T;
        for (let P of g) { P.u.uP0.value.copy(P.p0); P.u.uDk.value = DUST(P); }
        let im = new Image(), el = Qt("#rk"); if (!el) return;
        im.onload = () => {
          let W = im.width, C = document.createElement("canvas"); C.width = W; C.height = W * 4; let X0 = C.getContext("2d", { willReadFrequently: !0 }); X0.drawImage(im, 0, 0); let D0 = X0.getImageData(0, 0, W, W * 4).data, o = new Uint8Array(W * W * 4);
          for (let y0 = 0; y0 < W; y0++) for (let c = 0; c < 4; c++) { let s = (c * W + (W - 1 - y0)) * W * 4, t0 = y0 * W * 4 + c; for (let a = 0; a < W; a++) o[t0 + a * 4] = D0[s + a * 4]; }
          let N0 = new Ni(o, W, W, sn, 1009); N0.wrapS = N0.wrapT = 1e3; N0.magFilter = 1006; N0.minFilter = 1008; N0.generateMipmaps = !0; N0.anisotropy = Math.min(8, e.capabilities.getMaxAnisotropy()); N0.needsUpdate = !0; OG.U.tRk.value = N0; DEF.tRk.value = N0; DEF.uDst.value = 1; T.dispose(); A++;
        };
        im.src = "data:image/jpeg;base64," + el.textContent.trim(); el.remove();
      })(),
      /* пунктир розвалу: вертикаль і площина колеса */
      OL = [0, 1].map((k) => {
        let G0 = new On(); G0.setAttribute("position", new qe(new Float32Array([0, -5.6, -0.03, 0, 6.6, -0.03, 0, -5.6, 0.03, 0, 6.6, 0.03]), 3)); G0.setIndex([0, 2, 1, 2, 3, 1]);
        let mt = new De({ uniforms: { uA: { value: 0 } }, vertexShader: "varying float vY; void main(){ vY=position.y; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }", fragmentShader: `uniform float uA; varying float vY; void main(){ if(fract(vY*1.35)>0.58) discard; gl_FragColor=vec4(${k ? "vec3(1.0,0.62,0.2)" : "vec3(0.86,0.9,0.96)"},uA); }`, transparent: !0, depthTest: !1, depthWrite: !1, side: ti });
        mt.toneMapped = !1; let q = new pn(G0, mt); q.visible = !1; q.renderOrder = 9; q.frustumCulled = !1; CAR.add(q); return q;
      }),
      /* ----- кінематика ----- */
      JL = [3.25, 2.45], JU = [5.44, 3.35], BL = [2.78, 5.56], BU = [5.35, 5.27], WC = [3.48, 6.625],
      rt2 = (c, a, p0) => { let y0 = p0[0] - c[0], z0 = p0[1] - c[1], C0 = Math.cos(a), S0 = Math.sin(a); return [c[0] + y0 * C0 + z0 * S0, c[1] - y0 * S0 + z0 * C0]; },
      /* кути додатні, коли колесо йде вгору; розв'язок для лівого боку, правий дзеркальний */
      arms = (a) => {
        let lb = rt2(JL, a, BL), R0 = Math.hypot(BU[0] - JU[0], BU[1] - JU[1]), K0 = Math.hypot(BU[0] - BL[0], BU[1] - BL[1]), dx = lb[0] - JU[0], dz = lb[1] - JU[1], D0 = Math.hypot(dx, dz), m = (R0 * R0 - K0 * K0 + D0 * D0) / (2 * D0), h = Math.sqrt(Math.max(0, R0 * R0 - m * m)), px = JU[0] + (dx * m) / D0, pz = JU[1] + (dz * m) / D0;
        let u1 = [px + (dz * h) / D0, pz - (dx * h) / D0], u2 = [px - (dz * h) / D0, pz + (dx * h) / D0], ub = u1[1] > u2[1] ? u1 : u2;
        let ang = (p0, q0, p1, q1) => { let A0 = Math.atan2(q0[0] - p0[0], q0[1] - p0[1]), A1 = Math.atan2(q1[0] - p1[0], q1[1] - p1[1]); return A1 - A0; };
        let k = ang(BL, BU, lb, ub), w0 = rt2([0, 0], k, [WC[0] - BL[0], WC[1] - BL[1]]);
        return { a, b: ang(JU, BU, JU, ub), k, lb, wc: [lb[0] + w0[0], lb[1] + w0[1]] };
      },
      solveF = (d) => { let a = d / 3.1; for (let i = 0; i < 5; i++) { let e = arms(a).wc[0] - WC[0] - d, s = (arms(a + 0.01).wc[0] - arms(a).wc[0]) / 0.01; a -= e / s; } return arms(a); },
      kq = () => r.quaternion.clone().identity(),
      XAX = new V(1, 0, 0), OT = M(), OQ = kq(),
      /* жорсткий рух: обертання q навколо c, потім зсув t */
      TF = () => ({ q: kq(), c: M(), t: M() }),
      TS = { LA_L: TF(), LA_R: TF(), UA_L: TF(), UA_R: TF(), KN_L: TF(), KN_R: TF(), AX: TF(), SH_L: TF(), SH_R: TF(), TR_L: TF(), TR_R: TF(), SF_L: TF(), SF_R: TF(), SR_L: TF(), SR_R: TF(), PR: TF(), SK: TF() },
      tfp = (T, p0, o) => o.copy(p0).sub(T.c).applyQuaternion(T.q).add(T.c).add(T.t),
      A0 = M(), B0 = M(),
      /* тяга від точки I до O, кінець O прийшов у O1 */
      aim = (T, I, O, O1) => { A0.copy(O).sub(I); B0.copy(O1).sub(I); T.dl = B0.length() - A0.length(); T.q.setFromUnitVectors(A0.normalize(), B0.normalize()); T.c.copy(I); T.t.set(0, 0, 0); T.dir = (T.dir || M()).copy(B0); },
      OJ = (s) => ({ shI: M(0.09, 3.72, s > 0 ? 2.28 : -3.43), shO: M(0.012, 3.515, 5.6 * s), trI: M(-0.9, 4.41, 2.23 * s), trO: M(1.7, 3.53, 5.2 * s), sfT: M(-0.75, 6.8, 4.02 * s), sfB: M(-0.57, 3.09, 4.72 * s), srT: M(s > 0 ? 20.26 : 23.24, 6.58, 3.42 * s), srB: M(s > 0 ? 20.95 : 22.55, 2.52, 3.82 * s) }),
      JJ = { L: OJ(1), R: OJ(-1) }, PJ = M(11.4, 5.86, 0), PO = M(19.6, 3.48, 0),
      orClass = (P) => {
        let n0 = P.id, s = /_FL$|_RL$|_L$/.test(n0) ? "L" : "R", m = P.m.id;
        if (/_SP$/.test(n0)) return null;
        if (/_F[LR]$/.test(n0) || m === "front_hub" || /^(knuckle|cv_outer)/.test(n0)) return "KN_" + s;
        if (/^lower_(arm|ball)_[LR]/.test(n0)) return "LA_" + s;
        if (/^upper_(arm|ball)_[LR]/.test(n0)) return "UA_" + s;
        if (/^(driveshaft|cv_boot)/.test(n0)) return "SH_" + s;
        if (/^tie_rod/.test(n0)) return "TR_" + s;
        if (/^shock_front/.test(n0)) return "SF_" + s;
        if (/^shock_rear/.test(n0)) return "SR_" + s;
        if (/_R[LR]$/.test(n0) || m === "rear_axle" || /^ubolt/.test(n0)) return "AX";
        if (/^prop_rear/.test(n0)) return "PR";
        if (/^shackle_rear/.test(n0)) return "SK";
        return null;
      },
      /* гнучкі деталі: зсув вершин на процесорі, їх лише дванадцять */
      leafW = (x0) => { let u = x0 < 21.75 ? li((21.3 - x0) / 5) : li((x0 - 22.2) / 5.35); return 1 - (u * u * (3 - u)) / 2; },
      FLEX = [
        [/^(leaf\d|spring_bush)_/, (o, s) => { let w = leafW(o.x), dy = OR.ax.dy + OR.ax.r * 4.55 * s; o.y += dy * w + OR.ax.r * (o.z - 4.55 * s) * w; o.x += OR.ax.eye[s > 0 ? 0 : 1] * li((o.x - 16.3) / 11.25); }],
        [/^stabilizer$/, (o) => { let s = o.z > 0 ? "L" : "R", w = li((o.x + 3.3) / 2.9) * li((Math.abs(o.z) - 3.4) / 0.8); w > 0 && (tfp(TS["LA_" + s], B0.set(-0.4, 2.8, s === "L" ? 5.2 : -5.2), A0), (o.y += (A0.y - B0.y) * w), (o.z += (A0.z - B0.z) * w)); }],
        [/^brake_lines$/, (o) => {
          if (o.x < 2.2 && o.y < 6.5 && Math.abs(o.z) > 3.5) { let s = o.z > 0 ? 1 : -1, w = Ia((Math.abs(o.z) - 3.5) / 2.1); tfp(TS[s > 0 ? "KN_L" : "KN_R"], B0.set(1.3, 4.4, 5.6 * s), A0); o.y += (A0.y - B0.y) * w; o.z += (A0.z - B0.z) * w; }
          else if (o.x > 20.2 && o.x < 21.5 && o.y < 5.5) { let w = li((5.3 - o.y) / 0.95); tfp(TS.AX, B0.copy(o), A0); o.x += (A0.x - B0.x) * w; o.y += (A0.y - B0.y) * w; o.z += (A0.z - B0.z) * w; }
        }],
        [/^bump_stop_rear/, (o, s) => { let top = 4.02 + OR.ax.dy + OR.ax.r * 4.5 * s, k = Math.min(1, Math.max(0.25, (5 - top) / 0.82)); o.y = 5 - (5 - o.y) * k; }],
      ],
      /* амортизатор: нижня частина ковзає у верхню */
      SHK = (P, T, J, B1, cut) => {
        let a = P.mesh.geometry.attributes.position, o = P.ov, n0 = a.array;
        A0.copy(J[0]).sub(J[1]).normalize();
        for (let k = 0; k < o.length; k += 3) { let y0 = o[k + 1] + P.p0.y < cut ? -T.dl : 0; n0[k] = o[k] + A0.x * y0; n0[k + 1] = o[k + 1] + A0.y * y0; n0[k + 2] = o[k + 2] + A0.z * y0; }
        a.needsUpdate = !0;
      },
      flexTo = (P, on) => {
        let a = P.mesh.geometry.attributes.position;
        P.ov ||= a.array.slice();
        if (!on) { a.array.set(P.ov); a.needsUpdate = !0; return; }
        let o = P.ov, n0 = a.array, s = /_L$/.test(P.id) ? 1 : -1, f = P.ofx, q = OT;
        for (let k = 0; k < o.length; k += 3) { q.set(o[k] + P.p0.x, o[k + 1] + P.p0.y, o[k + 2] + P.p0.z); f(q, s); n0[k] = q.x - P.p0.x; n0[k + 1] = q.y - P.p0.y; n0[k + 2] = q.z - P.p0.z; }
        a.needsUpdate = !0;
      },
      RODS = [],
      orInit = () => {
        OR.ready = !0;
        i.add(CAR);
        for (let P of g) { CAR.add(P.mesh); P.ot = orClass(P); let f = FLEX.find((q) => q[0].test(P.id)); f && (P.ofx = f[1]); P.osk = /^shock_/.test(P.id); (f || P.osk) && P.mesh.geometry.attributes.position && (P.ov = P.mesh.geometry.attributes.position.array.slice()); P.oload = /^(torsion_bar|leaf\d|shock_)/.test(P.id); }
        for (let k of ["h", "r"]) for (let q of BEAMS[k]) CAR.add(q);
        /* штоки амортизаторів видно, коли підвіска розтягнута */
        for (let k of ["SF_L", "SF_R", "SR_L", "SR_R"]) {
          let n0 = 14, ps = [], ns = [], ix = [];
          for (let j = 0; j <= n0; j++) { let a = (j / n0) * 2 * Math.PI, c = Math.cos(a), s = Math.sin(a); ps.push(c * 0.1, 0, s * 0.1, c * 0.1, 1, s * 0.1); ns.push(c, 0, s, c, 0, s); j < n0 && ix.push(2 * j, 2 * j + 1, 2 * j + 2, 2 * j + 1, 2 * j + 3, 2 * j + 2); }
          let G0 = new On(); G0.setAttribute("position", new qe(new Float32Array(ps), 3)); G0.setAttribute("normal", new qe(new Float32Array(ns), 3)); G0.setIndex(ix);
          let q = new pn(G0, new la({ color: 0xb9bec6, metalness: 0.9, roughness: 0.2, side: ti, transparent: !0 })); q.visible = !1; q.frustumCulled = !1; q.k = k; CAR.add(q); RODS.push(q);
        }
      },
      springS = (dy) => { let f = (s) => (8 * s * s) / (3 * 11.25), s0 = 0.95; return f(s0) - f(s0 - dy); },
      /* висота центра колеса над рельєфом з урахуванням форми шини */
      wheelY = (k) => { let [x0, z0] = OW[k], R1 = WR * x.tyre, m = -9; for (let a = -4; a <= 4; a++) for (let b0 = -1; b0 <= 1; b0++) { let t = a * 0.22, h = land(x0 + R1 * Math.sin(t), z0 + b0 * 0.75) + R1 * Math.cos(t); h > m && (m = h); } return GROUND + m; },
      orTick = (dt) => {
        if (!(x.or > 0)) return;
        if (PH.on) { OR.t += dt; dt > 0 && (phTick(dt), phCam(dt)); A++; return; }
        let want = OR.to && Hi === 1 ? OR.V : 0;
        OR.v0 += (want - OR.v0) * Math.min(1, dt * 1.8);
        OR.t += dt;
        dt > 0 && orStep(dt);
        A++;
      },
      UPB = 0.72, DNB = -0.95,
      orStep = (dt) => {
        let ds = OR.v0 * dt; OR.s += ds;
        let da = ds / (WR * x.tyre) / 0.19; FX.ar = (FX.ar || 0) + da; FX.af = (FX.af || 0) + (FX.dm === "2h" ? 0 : da); FX.aw = (FX.aw || 0) + da;
        let c0 = OR.c.slice(), n0 = Math.max(1, Math.ceil(dt * 300)), h = dt / n0, B1 = OR.b, Bv = OR.bv;
        for (let k = 0; k < 4; k++) OR.c[k] = wheelY(k);
        for (let i0 = 1; i0 <= n0; i0++) {
          let F = [0, 0, 0];
          for (let k = 0; k < 4; k++) {
            let c = us(c0[k], OR.c[k], i0 / n0) - 3.48, cv = dt > 0 ? (OR.c[k] - c0[k]) / dt : 0, X0 = OW[k][0] - 10.9, Z0 = k < 2 ? OW[k][1] : OW[k][1] * 0.8;
            let d = c - (B1[0] + B1[1] * X0 + B1[2] * Z0), dv = cv - (Bv[0] + Bv[1] * X0 + Bv[2] * Z0);
            let f = d < DNB ? 0 : Math.max(0, 22 * (d + 1.114) + 2.1 * li(dv, -14, 14) + (d > 0.45 ? 120 * (d - 0.45) : 0));
            F[0] += f; F[1] += (f * X0) / 92; F[2] += (f * Z0) / 34;
          }
          Bv[0] += (F[0] - 98.03) * h; Bv[1] += F[1] * h; Bv[2] += F[2] * h;
          for (let q = 0; q < 3; q++) { Bv[q] *= 1 - 0.5 * h; B1[q] += Bv[q] * h; }
          for (let k = 0; k < 4; k++) { let X0 = OW[k][0] - 10.9, d = OR.c[k] - 3.48 - (B1[0] + B1[1] * X0 + B1[2] * OW[k][1]); d > UPB && ((B1[0] += (d - UPB) * 0.3), Bv[0] < 0 && (Bv[0] *= 0.6)); }
        }
      },
      orPose = () => {
        let K = x.or, on = K > 0;
        if (!on) { CAR.position.set(0, (x.tyre - 1) * WR, 0); if (OR.on) { OR.on = !1; CAR.quaternion.identity(); OG.visible = !1; for (let P of g) { (P.ofx || P.osk) && flexTo(P, !1); P.ot && P.mesh.quaternion.identity(); } for (let q of RODS) q.visible = !1; for (let q of OL) q.visible = !1; x.xw = x.xr > 0 ? 1 : 0; } return; }
        OR.on = !0; x.xw = 1;
        let B1 = OR.b, d = OR.d;
        for (let k = 0; k < 4; k++) { let q = OR.c[k] - 3.48 - (B1[0] + B1[1] * (OW[k][0] - 10.9) + B1[2] * OW[k][1]); OR.air[k] = q < DNB - 0.02 ? DNB - q : 0; d[k] = li(q, DNB, UPB + 0.08) * K; PH.on && ((d[k] = PH.d[k] * K), (OR.air[k] = PH.air[k] > 0 ? PH.air[k] : 0)); }
        /* перед: ліва й права сторони незалежні */
        for (let k = 0; k < 2; k++) {
          let s = k ? -1 : 1, S = k ? "R" : "L", q = solveF(d[k]), st0 = (T, a, cy, cz) => { T.q.setFromAxisAngle(XAX, -a * s); T.c.set(0, cy, cz * s); T.t.set(0, 0, 0); };
          st0(TS["LA_" + S], q.a, JL[0], JL[1]); st0(TS["UA_" + S], q.b, JU[0], JU[1]); st0(TS["KN_" + S], q.k, BL[0], BL[1]); TS["KN_" + S].t.set(0, q.lb[0] - BL[0], (q.lb[1] - BL[1]) * s);
          OR.camber[k] = (-q.k * 180) / Math.PI;
          let J = JJ[S];
          tfp(TS["KN_" + S], J.shO, OT); aim(TS["SH_" + S], J.shI, J.shO, OT.clone());
          tfp(TS["KN_" + S], J.trO, OT); aim(TS["TR_" + S], J.trI, J.trO, OT.clone());
          tfp(TS["LA_" + S], J.sfB, OT); aim(TS["SF_" + S], J.sfT, J.sfB, OT.clone());
        }
        /* зад: міст один на два колеса */
        let dy = (d[2] + d[3]) / 2, r0 = (d[2] - d[3]) / (2 * 6.625), eL = springS(dy + r0 * 4.55), eR = springS(dy - r0 * 4.55);
        OR.ax = { dy, r: r0, eye: [eL, eR] };
        TS.AX.q.setFromAxisAngle(XAX, -Math.atan(r0)); TS.AX.c.set(21.75, 3.48, 0); TS.AX.t.set((eL + eR) * 0.24, dy, 0);
        for (let S of ["L", "R"]) { let J = JJ[S]; tfp(TS.AX, J.srB, OT); aim(TS["SR_" + S], J.srT, J.srB, OT.clone()); }
        tfp(TS.AX, PO, OT); aim(TS.PR, PJ, PO, OT.clone());
        /* кузов; у вигляді одного вузла він нерухомий, рухається підвіска */
        let bk = K * (1 - x.only);
        OQ.setFromAxisAngle(OT.set(0, 0, 1), Math.atan(B1[1]) * bk); CAR.quaternion.setFromAxisAngle(XAX, -Math.atan(B1[2]) * bk).premultiply(OQ);
        OT.set(10.9, 3.48, 0); CAR.position.copy(OT).applyQuaternion(CAR.quaternion).negate().add(OT); CAR.position.y += B1[0] * bk + (x.tyre - 1) * WR * (1 - K);
        PH.on && phPose();
        for (let P of g) if (P.mesh.visible || P.ofx) {
          if (P.osk) { let S = P.id.slice(-1), f = /front/.test(P.id); SHK(P, TS[P.ot], f ? [JJ[S].sfT, JJ[S].sfB] : [JJ[S].srT, JJ[S].srB], 0, f ? 5.12 : 4.9); }
          else P.ofx && flexTo(P, !0);
        }
        for (let q of RODS) { let T = TS[q.k], J = JJ[q.k.slice(-1)], f = q.k[1] === "F", a = f ? J.sfT : J.srT, P = p[(f ? "shock_front_" : "shock_rear_") + q.k.slice(-1)]; q.visible = !!P.mesh.visible && P.u.uFade.value > 0.5; q.position.copy(a).addScaledVector(T.dir, 0.6); q.quaternion.setFromUnitVectors(OT.set(0, 1, 0), T.dir); q.scale.set(1, 2.3 + T.dl * 0.5, 1); }
        let la0 = x.only * K * (OR.view === "front" ? 1 : 0);
        OL.forEach((q, k) => { q.visible = la0 > 0.02; q.material.uniforms.uA.value = la0 * (k ? 0.95 : 0.6); let T = TS.KN_L; tfp(T, OT.set(-3.75, 3.48, 6.625), A0); q.position.copy(A0); q.quaternion.identity(); k && q.quaternion.copy(T.q); });
        if (OR.t > 0.12 && OR.el?.isConnected) { OR.t = 0; orNums(); }
      },
      groundPose = () => {
        /* рельєф */
        let U0 = OG.U, still0 = x.sc * (1 - li(x.ex * 5)) * (1 - li(x.gf * 2)) * (1 - x.foc) * (1 - li(x.xr * 1.4)), gv = Math.max(x.or * (1 - x.only), still0 * (1 - x.only)), K = x.or; OG.gv = gv; { let E1 = gv > 0.5 && ENV.r ? ENV.r : ENV.s; i.environment !== E1 && ((i.environment = E1), A++); } OG.visible = gv > 0.003; if (!OG.visible) return;
        U0.uGv.value = gv;
        U0.uS.value = OR.s; U0.uK.value = 1;  U0.uM.value.set(...OR.mix).multiplyScalar(K); U0.uN.value = x.night;
        A0.copy(r.position).sub(gt.target).setY(0).normalize(); U0.uCam.value.copy(A0);
        for (let k = 0; k < 4; k++) U0.uW.value[k].set(OW[k][0], OR.air[k], OW[k][1]);
        OT.set(1, 0, 0).applyQuaternion(CAR.quaternion).setY(0).normalize(); A0.set(10.9, 3.48, 0).applyQuaternion(CAR.quaternion).add(CAR.position); U0.uC.value.set(PH.on ? A0.x : 10.9, PH.on ? A0.z : 0, PH.on ? OT.x : 1, PH.on ? OT.z : 0); U0.uH.value = PH.on ? Math.max(0, A0.y - 5) : 0;
        if (PH.on) { for (let k = 0; k < 4; k++) { OT.set(OW[k][0], 0, OW[k][1]).applyQuaternion(CAR.quaternion).add(CAR.position); U0.uW.value[k].set(OT.x, OR.air[k], OT.z); } }
        for (let k = 0; k < 12; k++) { let e = PH.on ? PH.items[k] || PH.det[k - PH.items.length] : null, b0 = e && (e.B || e.B1); b0 ? U0.uO.value[k].set(b0.position.x * 10, b0.position.z * 10, e.B ? e.r : li(b0.boundingRadius * 6, 1.4, 7), Math.max(0, b0.position.y * 10 - (e.B ? e.r : 1.5))) : (U0.uO.value[k].w = 99); }
      },
      /* рух однієї деталі поверх усіх інших рухів */
      orPart = (P, pos) => {
        if (!P.ot) return;
        let T = P.ot === "SK" ? TS.SK : TS[P.ot], m = P.mesh;
        if (P.ot === "SK") { let e = OR.ax.eye[/_L$/.test(P.id) ? 0 : 1]; T.q.setFromAxisAngle(OT.set(0, 0, 1), li(e / 0.92, -0.7, 0.7)); T.c.set(27.65, 4.8, 0); T.t.set(0, 0, 0); }
        OQ.copy(P.js || P.xz ? P.q : r.quaternion.clone().identity());
        pos.sub(T.c).applyQuaternion(T.q).add(T.c).add(T.t);
        if (T.dl && !P.osk && T.dir) pos.addScaledVector(T.dir, T.dl * li(A0.copy(P.p0).sub(T.c).length() / (P.ot[0] === "S" ? 3.3 : P.ot === "PR" ? 8.5 : 4)));
        m.quaternion.copy(T.q).multiply(OQ);
      },
      orLoad = (P) => {
        if (!P.oload) return;
        let S = P.id.slice(-1), k = (/^(torsion|shock_front)/.test(P.id) ? 0 : 2) + (S === "R" ? 1 : 0), q = k < 2 ? OR.d[k] : OR.ax.dy + OR.ax.r * 4.55 * (S === "R" ? -1 : 1), a = li(Math.abs(q) / 0.8) * 0.85 * Math.max(x.xr, x.only) * x.or;
        P.u.uTint.value.set(...(q > 0 ? [1, 0.42, 0.06] : [0.12, 0.5, 1])); P.u.uTa.value = a;
      },
      ONLY = {
        front: (P) => (P.m.id === "front_susp" || P.m.id === "front_hub") && /_L$/.test(P.id) || /_FL$/.test(P.id) || /^(cv_.*|driveshaft|tie_rod.*)_L$|^fdiff_(axle_tube|case|cover|carrier|flange|pinion)/.test(P.id),
        rear: (P) => P.m.id === "rear_axle" || P.m.id === "rear_susp" || /_R[LR]$/.test(P.id) || /^prop_rear/.test(P.id),
      },
      GHOST = (P) => P.m.id === "front_susp" || P.m.id === "rear_susp" || P.m.id === "rear_axle" || P.m.id === "front_hub" || /^(cv_|driveshaft|tie_rod|relay_rod|idler|pitman|prop_|fdiff_|rim_)/.test(P.id) && !/_SP$/.test(P.id),
      OCAM = {
        car: () => { let m = oe({ y: 128, e: 6 }); return { y: 128, e: 6, fix: { ...m, ty: m.ty - 0.6, d: m.d * 1.04 } }; },
        ghost: () => { let m = oe({ y: 137, e: 6 }); return { y: 137, e: 6, fix: { ...m, ty: m.ty - 1.6, d: m.d * 0.92 } }; },
        front: () => { let v0 = { y: 207, e: 10 }, m = oe(v0, g.filter((P) => ONLY.front(P) && !/^(torsion|anchor)/.test(P.id))); return { ...v0, fix: { ...m, d: m.d * 1.16 } }; },
        rear: () => { let v0 = { y: 28, e: 9 }, m = oe(v0, g.filter((P) => ONLY.rear(P) && !/^prop/.test(P.id))); return { ...v0, fix: { ...m, d: m.d * 1.1 } }; },
      },
      orView = (k) => {
        OR.view = k;
        let one = ONLY[k];
        if (one) { OR.set = new Set(g.filter(one).map((P) => P.id)); }
        Qe.to(x, { only: one ? 1 : 0, duration: 1.1 * Hi, ease: "power2.inOut", overwrite: !1 });
        FX.tint = new Map(); xGone(new Set());
        if (k === "ghost") { FX.sol = new Set(g.filter(GHOST).map((P) => P.id)); XR.to ? xApply(0.6) : setXr(1); }
        else { FX.sol = null; XR.to && setXr(0); }
        x.spin = 0; wt = OCAM[k](); we(1.6); H();
      },
      setOr = (on, k = "car") => {
        OR.ready || orInit();
        if (on && PH.on) { wipe(); PH.on = 0; PH.base = null; OG.U.uA.value = 0; OG.U.uRut.value = 1; Vt.enabled = Me.slow < 25; OR.to = 0; }
        if (on) {
          if (y.mod || y.grp || y.ex) nt({ ex: 0, grp: null, mod: null, part: null, gk: 0 }, 0.8);
          closeAll(); b && Qt("#dimb").onclick();
          if (!OR.to) { OR.mix = [...LANDS[OR.land][1]]; OR.to = 1; OR.v0 = 0; OR.b = [0, 0, 0]; OR.bv = [0, 0, 0]; OR.c = [3.48, 3.48, 3.48, 3.48]; Qe.killTweensOf(FX, "ar,af,aw"); orStep(0.0001); settle(); Qe.to(x, { or: 1, duration: 1.8 * Hi, ease: "power2.inOut", overwrite: !1 }); }
          FX.oh = 0; vn = "road"; orView(k);
        } else if (OR.to) {
          OR.to = 0; vn === "road" && (vn = "tree"); FX.sol = null; XR.to && setXr(0);
          Qe.to(x, { or: 0, only: 0, duration: 1.4 * Hi, ease: "power2.inOut", overwrite: !1 });
          Qe.to(FX, { ar: (Math.ceil(((FX.ar || 0) * 0.19) / (2 * Math.PI) + 0.1) * 2 * Math.PI) / 0.19, af: (Math.ceil(((FX.af || 0) * 0.19) / (2 * Math.PI)) * 2 * Math.PI) / 0.19, aw: (Math.ceil(((FX.aw || 0) * 0.19) / (2 * Math.PI)) * 2 * Math.PI) / 0.19, duration: 1.35 * Hi, ease: "power2.out" });
          home(); H();
        }
      },
      /* знайти рівновагу перед першим кадром */
      settle = () => { let v1 = OR.v0; OR.v0 = 0; for (let k = 0; k < 90; k++) orStep(1 / 60); OR.v0 = v1; },
      LANDS = { wave: ["Хвилі", [1, 0, 0]], rock: ["Каміння", [0, 1, 0]], cross: ["Перекоси", [0, 0, 1]] },
      setLand = (k) => { OR.land = k; let to = LANDS[k][1]; Qe.to(OR.mix, { 0: to[0], 1: to[1], 2: to[2], duration: 1.6 * Hi, ease: "power1.inOut" }); E(); },
      WN = ["Переднє ліве", "Переднє праве", "Заднє ліве", "Заднє праве"],
      orNums = () => { [...OR.el.children].forEach((q, k) => { let d = OR.d[k], a = q.querySelector("i"), up = d >= 0; a.style.cssText = `left:${up ? 50 : 50 + (d / 0.95) * 50}%;width:${(Math.abs(d) / 0.95) * 50}%;background:${up ? "#ffb057" : "#6fb0f5"}`; q.querySelector("b").textContent = OR.air[k] > 0.05 ? "у повітрі" : (Math.round(d * 100) > 0 ? "+" : Math.round(d * 100) < 0 ? "−" : "") + Math.abs(Math.round(d * 100)) + " мм"; }); OR.cm && (OR.cm.textContent = OR.camber[0].toFixed(1).replace("-", "−").replace(".", ",") + "°"); },
      cRoad = (z) => {
        z(rt("header", {}, rt("h2", {}, "Офроуд"), rt("button", { cls: "x", "aria-label": "Сховати панель", onclick: () => { vn = "tree"; E(); } })),
          rt("h3", {}, "Показати"), chips(...[["car", "Машина"], ["ghost", "Крізь кузов"], ["front", "Переднє колесо"], ["rear", "Задній міст"]].map(([k, t]) => chip(t, OR.view === k, () => orView(k)))),
          rt("h3", {}, "Дорога"), chips(...Object.keys(LANDS).map((k) => chip(LANDS[k][0], OR.land === k, () => setLand(k)))),
          rt("h3", {}, "Швидкість"), chips(...[[0, "Стоп"], [12, "4 км/год"], [28, "10 км/год"]].map(([k, t]) => chip(t, OR.V === k, () => { OR.V = k; E(); }))),
          rt("h3", {}, "Хід підвіски"), (OR.el = rt("div", { cls: "trv" }, ...WN.map((t) => rt("div", {}, rt("span", {}, t), rt("b", {}, "0 мм"), rt("em", {}, rt("i", {})))))),
          OR.view === "front" && rt("dl", {}, rt("dt", {}, "Зміна розвалу"), (OR.cm = rt("dd", {}, "0°"))),
          OR.view !== "car" && rt("p", { cls: "pg" }, "Помаранчеве стиснуто, блакитне розтягнуто."),
          rt("div", { cls: "acts" }, btn("Зупинити", () => setOr(0), { cls: "main" })));
        orNums();
      };
    let orStat = (l, V, T = 60) => { OR.ready || orInit(); x.or = 1; OR.mix = [...LANDS[l][1]]; OR.v0 = OR.V = V; let mn = [9, 9, 9, 9], mx = [-9, -9, -9, -9], air = 0, cm = [9, -9], n0 = 0, bm = [0, 0, 0]; for (let t = 0; t < T; t += 1 / 60) { orStep(1 / 60); OR.on = !0; orPose(); for (let k = 0; k < 4; k++) { mn[k] = Math.min(mn[k], OR.d[k]); mx[k] = Math.max(mx[k], OR.d[k]); OR.air[k] > 0.05 && air++; } cm[0] = Math.min(cm[0], OR.camber[0]); cm[1] = Math.max(cm[1], OR.camber[0]); for (let q = 0; q < 3; q++) bm[q] = Math.max(bm[q], Math.abs(OR.b[q])); n0 += 4; } return [l, V, mn.map((q) => q.toFixed(2)), mx.map((q) => q.toFixed(2)), 'air% ' + ((100 * air) / n0).toFixed(1), 'camber ' + cm.map((q) => q.toFixed(2)), 'body ' + bm.map((q, i0) => (i0 ? ((q * 180) / Math.PI).toFixed(1) + '°' : q.toFixed(2)))].join(' '); },
      orStill = (o) => {
      OR.ready || orInit();
      Object.assign(x, { or: 1, only: ONLY[o.view] ? 1 : 0 }); OR.view = o.view || "car"; OR.mix = [...LANDS[o.land || "wave"][1]];
      ONLY[o.view] && (OR.set = new Set(g.filter(ONLY[o.view]).map((P) => P.id)));
      if (o.view === "ghost") { XR.ready || xInit(); FX.sol = new Set(g.filter(GHOST).map((P) => P.id)); xApply(0); XR.to = 1; x.xr = 1; } else { FX.sol = null; XR.to = 0; x.xr = 0; }
      OR.s = (o.s || 0) - 40; OR.v0 = o.V || 12; for (let k = 0; k < (40 / OR.v0) * 60; k++) orStep(1 / 60);
      OR.v0 = 0; OR.hold = 1;
      o.d && (OR.force = o.d);
      wt = OCAM[OR.view]();
    };
    let stopSim = () => { OR.to && setOr(0); PH.on && setPh(!1); };
