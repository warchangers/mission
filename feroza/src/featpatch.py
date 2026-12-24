import re
def apply(s,one,clean):
    core=open('feat_core.js').read(); diag=open('diag.js').read(); feat=open('feat.js').read()+open('offroad.js').read()+open('tune.js').read()+open('crash1.js').read()+open('crash2.js').read()+open('ui.js').read()
    s=one(s,'  var T1 = {\n',open('crash0.js').read()+'  var T1 = {\n')
    s=one(s,'<script>(()=>{var Ps=','<script type="text/plain" id="ev">'+__import__('base64').b64encode(open('env.jpg','rb').read()).decode()+'</script>\n<script type="text/plain" id="rk">'+__import__('base64').b64encode(open('rock.jpg','rb').read()).decode()+'</script>\n<script>(()=>{var Ps=')
    s=one(s,'<script>(()=>{var Ps=','<script>/* cannon-es 0.20.0, MIT License, (c) 2015 cannon.js Authors, https://github.com/pmndrs/cannon-es */\n'+open('cn.js').read()+'</script>\n<script>(()=>{var Ps=')
    s=one(s,'      uTa: { value: 0 },\n','      uTa: { value: 0 },\n      uP0: { value: new V(0, 0, 0) },\n      uDf: { value: 0 },\n      uDk: { value: 0 },\n      uCrk: { value: new Ce(0, 0, 0, 0) },\n') if '      uTa: { value: 0 },\n' in s else s
    s=one(s,'    let XSYS = {',core+'    let XSYS = {')
    s=one(s,'    let Z = (P) => {',diag+feat+'    let Z = (P) => {')
    s=one(s,'    function E() {\n      let P = Qt("#card"),\n        z = (...k)','    function E0() {\n      let P = Qt("#card"),\n        z = (...k)')
    s=one(s,'{ xr: 0, xw: 0, ex: 0,','{ xr: 0, xw: 0, sc: 1, or: 0, only: 0, lift: 0, blift: 0, tyre: 1, rack: 0, lamps: 0, slider: 0, snorkel: 0, fbnow: 1, fbstock: 0, fbtube: 0, fbangle: 0, kga: 0, kgf: 0, rbnow: 1, rbstock: 0, rbtube: 0, stripes: 1, plx: 0, plz: 0, night: 0, ex: 0,')
    s=one(s,'        hid: P.h,','        hid: P.h,\n        mk: P.k,\n        tune: (P.n.match(/^tune_(rack|lamps|fbstock|fbtube|fbangle|kga|kgf|rbstock|rbtube|slider|snorkel)/) || [])[1] || (P.m === "bumper_front" && !/^(plate_|tune_)/.test(P.n) ? "fbnow" : /^bumper_rear/.test(P.n) ? "rbnow" : P.m === "badges" && !/^badge/.test(P.n) || /^(stripes|tailgate_stripes)/.test(P.n) ? "stripes" : null),\n        tn0: P.m === "bumper_front" ? "fbnow" : /^bumper_rear/.test(P.n) ? "rbnow" : "",')
    # стан деталей
    s=one(s,'let tn = j.f * (at.hide ? 0 : 1);','let tn = j.f * (at.hide ? 0 : 1) * (1 - (at.rm || 0)) * (at.tune ? x[at.tune] : 1) * (at.gone ? 0 : 1) * (x.only && OR.set && !OR.set.has(at.id) ? 1 - x.only : 1);')
    s=one(s,'            de.add(at.off);\n            let tn','            de.add(at.off);\n            at.rm && de.addScaledVector(at.c, at.rm * 0.45);\n            x.lift && ((at.lw ??= LIFT0(at)), (de.y += x.lift * at.lw * (1 - x.ex)));\n            (x.plx || x.plz) && (at.pl0 ??= /^plate_front/.test(at.id)) && ((de.x += x.plx * (1 - x.ex)), (de.y += x.plz * (1 - x.ex)));\n            x.blift && LIFTB(at) && (de.y += x.blift * (1 - x.ex));\n            x.or > 0 && orPart(at, de);\n            PH.on && phPart(at, de);\n            let tn')
    s=one(s,'at.u.uXs.value = xg * (1 - xv);','at.u.uXs.value = xg * (1 - xv);\n            let tt0 = FX.tint.size && FX.sol && FX.tint.get(at.id);\n            tt0 ? (at.u.uTint.value.set(tt0[0], tt0[1], tt0[2]), (at.u.uTa.value = xg * tt0[3] * (tt0[3] > 0.8 ? 0.84 + 0.16 * Math.sin(XR.t * 3.2) : 1))) : (at.u.uTa.value = 0);\n            { let am = !!tt0 && tt0[3] === 0.6 && xg > 0.5; am && (tn *= 0.5); at.am !== am && ((at.am = am), (at.mesh.material.depthWrite = !am && !at.ga)); tt0 && tt0[3] > 0.8 && xg > 0.02 && (at.mesh.renderOrder = 4); }\n            x.or > 0 && orLoad(at);\n            (at.nl ??= NIGHTL(at)) && at.u.uLit.value.setScalar(0).add(xa.set(0.9, 0.62, 0.25).multiplyScalar(x.night * (at.b === "damper_switch_text" ? 0.4 : 0.8)));')
    s=one(s,'      uXs: { value: 0 },','      uXs: { value: 0 },\n      uTint: { value: new V(0, 0, 0) },\n      uTa: { value: 0 },')
    s=one(s,'uDir,uT,uXs; varying float vWX; uniform vec3 uLit,uFlow;','uDir,uT,uXs,uTa; varying float vWX; uniform vec3 uLit,uFlow,uTint;')
    s=one(s,'+uXs*vec3(0.30,0.36,0.46)*fr*0.55;','+uXs*vec3(0.30,0.36,0.46)*fr*0.55; if(uTa>0.0){ float lu=dot(outgoingLight,vec3(0.3,0.5,0.2)); outgoingLight=mix(outgoingLight,uTint*(0.22+1.5*lu+0.4*fr),uTa); }')
    s=one(s,'xSolid = (P) => XSYS[XR.sys].re.test(P.id)','xSolid = (P) => (FX.sol ? FX.sol.has(P.id) : XSYS[XR.sys].re.test(P.id) && !(XR.sys === "drive" && FX.dm === "2h" && FRONTD.test(P.id)))')
    s=one(s,'        P.ga ? 0.5 :','        P.m.id === "wiring" ? 0.12 : P.ga ? 0.5 :')
    s=one(s,'(at.xu.uK.value = at.xd * xv * xf * (1 - x.foc))','(at.xu.uK.value = at.xd * xv * xf * (1 - x.foc) * (1 - 0.62 * x.or))')
    s=one(s,'let qt = { y: 140, e: 14 }','let qt = { y: 132, e: 5 }')
    # вм'ятини й тріщини
    if 'uCrk: {' not in s: s=one(s,'      uTa: { value: 0 },\n','      uTa: { value: 0 },\n      uP0: { value: new V(0, 0, 0) },\n      uDf: { value: 0 },\n      uDk: { value: 0 },\n      uCrk: { value: new Ce(0, 0, 0, 0) },\n')
    s=one(s,'        Object.assign(a.uniforms, r);\n','        Object.assign(a.uniforms, r, DEF);\n')
    s=one(s,'centroid varying vec3 vOP, vON; varying float vWX;`','centroid varying vec3 vOP, vON; varying float vWX;` + GLDEF')
    s=one(s,'''              "#include <begin_vertex>",
              `#include <begin_vertex>
vAO=''','''              "#include <beginnormal_vertex>",
              "#include <beginnormal_vertex>\\nvec3 dfp=position; dfm(dfp,objectNormal);",
            )
            .replace(
              "#include <begin_vertex>",
              `#include <begin_vertex>
transformed=dfp; vAO=''')
    s=one(s,'uniform float uFade,uHover,uOpen,','uniform sampler2D tRk; uniform float uDk,uDst; varying vec3 vBP; float gDust; uniform vec4 uCrk; uniform float uFade,uHover,uOpen,')
    s=one(s,'varying float vWX;` + GLDEF','varying float vWX; varying vec3 vBP;` + GLDEF')
    s=one(s,'transformed=dfp; vAO=','transformed=dfp; vBP=position+uP0; vAO=')
    s=one(s,'            .replace("#include <color_fragment>", `diffuseColor.rgb*=','''            .replace("#include <metalnessmap_fragment>", "#include <metalnessmap_fragment>\\nmetalnessFactor*=1.0-gDust;")
            .replace("#include <lights_physical_fragment>", "#include <lights_physical_fragment>\\n#ifdef USE_CLEARCOAT\\nmaterial.clearcoat*=1.0-gDust; material.clearcoatRoughness=clamp(material.clearcoatRoughness+gDust*0.6,0.0,1.0);\\n#endif")
            .replace("#include <clearcoat_normal_fragment_begin>", "#include <clearcoat_normal_fragment_begin>\\n#ifdef USE_CLEARCOAT\\n{ vec3 op=vec3(sin(vOP.x*9.1+sin(vOP.y*7.3)*1.7),sin(vOP.y*8.7+sin(vOP.z*6.9)*1.9),sin(vOP.z*9.7+sin(vOP.x*7.7)*1.6)); clearcoatNormal=normalize(clearcoatNormal+normalMatrix*op*0.0014); }\\n#endif")
            .replace("#include <color_fragment>", `gDust=0.0; if(uDk*uDst>0.001){ vec3 dw=pow(abs(normalize(vON)),vec3(4.0)); dw/=dw.x+dw.y+dw.z; vec4 d1=texture2D(tRk,vBP.zy*0.083)*dw.x+texture2D(tRk,vBP.xz*0.083+0.3)*dw.y+texture2D(tRk,vBP.xy*0.083+0.6)*dw.z; vec4 d2=texture2D(tRk,vBP.zy*0.37)*dw.x+texture2D(tRk,vBP.xz*0.37+0.3)*dw.y+texture2D(tRk,vBP.xy*0.37+0.6)*dw.z;
              float lo=smoothstep(9.8,3.0,vBP.y), wh=exp(-pow((vBP.x-4.2)/2.6,2.0))+exp(-pow((vBP.x-26.2)/2.8,2.0)); lo*=0.55+0.65*wh; float cv=1.0-vAO.x; gDust=lo*lo*(0.12+1.5*d2.z*d1.z*1.6)+cv*0.34*lo*d2.w+smoothstep(0.55,0.95,normalize(vON).y)*0.085*(0.25+1.6*d1.z*d2.z); gDust=clamp(gDust*uDk*uDst,0.0,0.82); } vec3 dCol=vec3(0.074,0.067,0.058); diffuseColor.rgb*=''')
    s=one(s,'${e.w ? b1 : ""}`)','${e.w ? b1 : ""} diffuseColor.rgb=mix(diffuseColor.rgb,dCol,gDust);`)')
    s=one(s,'+pow(1.0-ndv,4.0)*0.5+dot(outgoingLight,vec3(0.33))*0.35,0.0,1.0);','+pow(1.0-ndv,4.0)*0.5+dot(outgoingLight,vec3(0.33))*0.35,0.0,1.0); if(uCrk.w>0.5){ vec3 q=vOP-uCrk.xyz; vec2 k=vec2(q.z,length(q.xy)*sign(q.y+0.001)); float r=length(k), an=atan(k.y,k.x)*3.5, ia=floor(an), jt=fract(sin(ia*91.7)*437.5); float wd=0.016+0.02*exp(-r*0.6); float rad=smoothstep(wd*2.2,wd*0.6,abs(fract(an)-0.5-0.22*sin(r*1.3+jt*6.0))*r*0.29)*smoothstep(7.5+5.0*jt,2.0,r); float rr=r*(0.95+0.1*jt)+0.25*sin(an*3.1416); float ring=smoothstep(0.05,0.015,abs(fract(rr*0.8)-0.5)*1.2)*step(0.35,fract(sin((ia+floor(rr*0.8)*13.0)*12.98)*4375.5))*smoothstep(7.0,1.0,r); float ck=clamp(max(rad,ring)+exp(-r*2.4),0.0,1.0); outgoingLight+=ck*vec3(0.5,0.53,0.56); ga2=min(1.0,ga2+ck*0.75); }')
    s=one(s,'(i.environmentRotation.y = We)','(i.environmentRotation.y = We)')
    s=one(s,'M(us(12.5, Q.x, 0.5), us(7, Q.y, 0.5), 0)','PH.on ? M(PH.C.position.x * 10, PH.C.position.y * 10 + 1, PH.C.position.z * 10) : M(us(12.5, Q.x, 0.5), us(7, Q.y, 0.5), 0)')
    s=one(s,'        X.dirty && !X.down &&','        X.dirty && !PH.on && !X.down &&')
    # обертання: передні й задні вали мають свої кути
    s=one(s,'(x.xw * z[1]) % (2 * Math.PI)','((P.xf0 ??= FRONTD.test(P.id) ? "af" : /shaft|gears_|synchro/.test(P.id) && !/^(axle|drive|transfer)/.test(P.id) ? "ae" : "ar"), (FX[P.xf0 === "ar" && /_F[LR]$|^(axle_hub|brake_disc|free_hub|hub_bearing)/.test(P.id) ? "aw" : P.xf0] || 0) * z[1]) % (2 * Math.PI)')
    s=one(s,'        XR.to && Hi === 1 && !(x.run > 0.001) && (v += P * 4.2 * x.xr);','        let v0 = v;\n        XR.to && Hi === 1 && !(x.run > 0.001) && (v += P * 4.2 * x.xr);\n        if (XR.to && !OR.to) { let dv = v - (FX.vp ?? v0); dv > 0 && dv < 2 && ((FX.ar = (FX.ar || 0) + dv * (FX.rr ?? 1)), (FX.af = (FX.af || 0) + dv * (FX.rf ?? 1)), (FX.aw = (FX.aw || 0) + dv * (FX.rf ?? 1)), (FX.ae = v)); FX.vp = v; }')
    s=one(s,'x.xr > 0 ? XR.to && (x.xw = v) : (x.xw = 0),','orTick(P), orPose(), groundPose(), x.xr > 0 || x.or > 0 ? (x.xw = 1) : x.xw && ((x.xw = 0), (FX.ar = FX.af = FX.aw = FX.ae = 0), (FX.vp = null)), beams(),')
    s=one(s,'          Qe.killTweensOf(x, "xw");\n','          Qe.killTweensOf(FX, "ar,af,aw");\n')
    s=one(s,'          on || Qe.to(x, { xw: (Math.ceil((v * 0.19) / (2 * Math.PI) + 0.15) * 2 * Math.PI) / 0.19, duration: 2.35 * Hi, ease: "power2.out" });','          on || Qe.to(FX, { ar: (Math.ceil(((FX.ar || 0) * 0.19) / (2 * Math.PI) + 0.15) * 2 * Math.PI) / 0.19, af: (Math.ceil(((FX.af || 0) * 0.19) / (2 * Math.PI)) * 2 * Math.PI) / 0.19, aw: (Math.ceil(((FX.aw || 0) * 0.19) / (2 * Math.PI)) * 2 * Math.PI) / 0.19, duration: 2.35 * Hi, ease: "power2.out" });')
    s=one(s,'(XR.t = P.xt || 1.1), (x.xw = v))','(XR.t = P.xt || 1.1), (x.xw = 1), (FX.ar = FX.af = FX.aw = FX.ae = v)), P.tu && Object.assign(x, P.tu)')
    s=one(s,'          for (let z = 0; z < (P.n || 10); z++) ue(0);','          P.or ? (orStill(P.or), P.v && (wt = P.v), (Mt = oe(wt))) : ((x.or = 0), (x.only = 0));\n          for (let z = 0; z < (P.n || 10); z++) ue(0);')
    s=one(s,'!(x.xr > 0))),\n','!(x.xr > 0 || x.or > 0))),\n')
    s=one(s,'own * 0.85,','own * 0.85, x.only,')
    s=one(s,'        for (let j of d) (j.userData.part.ga ||','        for (let q of [OG, ...OL, ...RODS]) q.visible && ((q.visible = !1), xBack.push(q));\n        for (let j of d) (j.userData.part.ga ||')
    s=one(s,'          z = ot();\n        ((y[z] = P),','          z = ot();\n        stopSim();\n        ((y[z] = P),')
    s=one(s,'(v += P * 7.5 * x.run), A++)','(v += P * 7.5 * x.run * hear(P)), A++)')
    # камера й список змін
    s=one(s,'let Lt = [x.xr, x.ex,','let Lt = [x.xr, x.sc, OG.gv || 0, x.lift, x.blift, x.tyre, x.rack, x.lamps, x.slider, x.snorkel, x.fbnow, x.fbstock, x.fbtube, x.fbangle, x.kga, x.kgf, x.rbnow, x.rbstock, x.rbtube, x.stripes, x.plx, x.plz, x.night, x.ex,')
    s=one(s,'          (!B(ve.m) || ve.hide ||','          (!B(ve.m) || ve.hide || (ve.tune && !x[ve.tune]) ||')
    s=one(s,'k = j && !SHOW ? Qt("#side").offsetWidth + 24 : 0,','k = j && !SHOW && Qt("#side").offsetWidth ? Qt("#side").offsetWidth + 24 : 0,')
    s=one(s,'Q = j && !SHOW ? Qt("#card").offsetWidth + 24 : 0,','Q = j && !SHOW && Qt("#card").offsetWidth ? Qt("#card").offsetWidth + 24 : 0,')
    s=one(s,'(j ? 0 : z * 0.3)','(j || Qt("#card").hidden ? 0 : z * 0.42)')
    # ніч
    s=one(s,'(le.uniforms.uXr.value = x.xr * (1 - x.foc)),','(le.uniforms.uXr.value = x.xr * (1 - x.foc)), (le.uniforms.uNt.value = x.night), (le.uniforms.uOr.value = OG.gv || 0), (l.intensity = us(0.85, 0.05, x.night)), (u.intensity = us(3.1, 0.35, x.night)), (h.intensity = us(0.5, 0.06, x.night)), (c.intensity = us(0.35, 0.5, x.night)), (i.environmentIntensity = us(1, 0.2, x.night)),')
    s=one(s,'uXr: { value: 0 } }','uXr: { value: 0 }, uNt: { value: 0 }, uOr: { value: 0 }, uHz: { value: 0.5 }, uYw: { value: new Nt(0, 1) } }')
    s=one(s,'      r.setViewOffset(z, j, -$.x * j + de / Me.dpr, $.y * j + tn / Me.dpr, z, j);','      r.setViewOffset(z, j, -$.x * j + de / Me.dpr, $.y * j + tn / Me.dpr, z, j);\n      if (OG.gv > 0) { let q = M(Q.x - k.x, 0, Q.z - k.z).normalize().multiplyScalar(4e3).add(k); q.y = k.y; r.updateMatrixWorld(); q.project(r); le.uniforms.uHz.value = q.y * 0.5 + 0.5; let tf = 2 * Math.tan((r.fov * Math.PI) / 360); le.uniforms.uYw.value.set(Math.atan2(Q.z - k.z, Q.x - k.x) * 14, tf * 14); }')
    s=one(s,'(r.far = qs + 75)','(r.far = qs + (OG.gv > 0 ? 210 : 75))')
    s=one(s,'uniform float uAll,uXr;','uniform float uAll,uXr,uNt,uOr,uHz; uniform vec2 uYw;')
    s=one(s,'uXr); } return q/255.0; }','uXr); } if(uOr>0.0){ float t=clamp((u.y-uHz)/0.75,0.0,1.0); vec3 s=mix(vec3(74.0,152.0,171.0),mix(vec3(35.0,94.0,109.0),vec3(17.0,49.0,60.0),smoothstep(0.35,1.0,t)),pow(min(1.0,t*2.2),0.62)); s*=1.0-0.3*smoothstep(0.25,0.95,length((u-vec2(0.56,uHz+0.22))*vec2(0.9,1.1))); s*=mix(1.0,0.16,uNt)*(1.0-0.55*uXr); float az=uYw.x+(u.x-0.5)*uRes.x/uRes.y*uYw.y, rg=0.0, am=0.034, fq=0.35; for(int k=0;k<5;k++){ float i0=floor(az*fq),f0=fract(az*fq); rg+=am*mix(h(vec2(i0,float(k))),h(vec2(i0+1.0,float(k))),f0); am*=0.52; fq*=2.3; } s=mix(vec3(6.0,11.0,13.5),s,smoothstep(0.0,0.003,u.y-uHz-rg+0.004)); q=mix(q,s,uOr); } return q*(1.0-0.55*uNt)/255.0; }')
    # натискання
    s=one(s,'z && XR.to && calm() ? j && !SHOW && ut(j.m.id, j.id)','z && XR.to && calm() ? j && !SHOW && !FX.sol && ut(j.m.id, j.id)')
    s=one(s,'(Object.assign(y, P), y.mod || (y.part = null));','((P.mod || P.grp) && stopSim(), Object.assign(y, P), y.mod || (y.part = null));\n      if (P.mod || P.grp) { vn = "tree"; FX.sol && xDrop(FX.xb); }')
    s=one(s,'vn === "order" ? ((vn = "tree"), H()) : y.part','vn !== "tree" ? pan("tree") : y.part')
    s=one(s,'        P && (vn = "tree");\n','        P && vn !== "tree" && pan("tree");\n        P && document.body.classList.remove("list");\n')
    s=one(s,'(P.onclick = () => setXr(XR.to ? 0 : 1))','(P.onclick = () => { PH.on && setPh(!1); if (OR.to) return orView(OR.view === "ghost" ? "car" : "ghost"); let to = FX.sol ? 1 : XR.to ? 0 : 1; FX.sol && home(); FX.sol && ((FX.sol = null), (FX.tint = new Map()), xGone(new Set()), xApply(0.6)); vn = "tree"; FX.xh = 0; document.body.classList.remove("list"); setXr(to); to && H(); })')
    s=one(s,'cXr = (z) => z(head("Прозорий режим"),','cXr = (z) => z(rt("header", {}, rt("h2", {}, "Прозорий режим"), rt("button", { cls: "x", "aria-label": "Вийти з прозорого режиму", onclick: () => setXr(0) })),')
    s=one(s,'        XR.to ? xCard() : y.ex < 0.02 && rigCard(),\n','')
    s=one(s,'(Qt("#listb").onclick = () => document.body.classList.toggle("list")),','(Qt("#listb").onclick = () => { show0(); document.body.classList.toggle("list"); document.body.classList.contains("list") && innerWidth > 900 && Qt("#find").focus(); E(); }),\n      [["#diagb", "diag"], ["#garb", "garage"], ["#tuneb", "tune"]].forEach(([k, q]) => Qt(k) && (Qt(k).onclick = () => { show0(); pan(vn === q ? "tree" : q); })),\n      (Qt("#roadb").onclick = () => { show0(); OR.to ? (vn === "road" ? setOr(0) : pan("road")) : setOr(1); }), (Qt("#crashb").onclick = () => { show0(); PH.on ? (vn === "crash" ? setPh(!1) : pan("crash")) : setPh(!0); }),\n      (Qt("#moreb").onclick = () => { let idle = vn === "tree" && !y.mod && !y.grp && !XR.to; if (HIDE) return show0(), E(); innerWidth < 901 && idle ? (FX.menu = FX.menu ? 0 : 1) : (FX.menu = 1); vn !== "tree" ? pan("tree") : (y.mod || y.grp) ? whole() : XR.to ? setXr(0) : 0; E(); }),')
    s=one(s,'    (Qt("#load").classList.add("off"),','    ((FX.ready = !0), lay(), Qt("#load").classList.add("off"),')
    s=one(s,'    ((Qt("#runb").onclick = () => Z(!D)),','    Qt("#ori") && (Qt("#ori").onclick = () => setOr(OR.to ? 0 : 1));\n    Qt("#phi") && (Qt("#phi").onclick = () => setPh(!PH.on));\n    ((Qt("#runb").onclick = () => Z(!D)),')
    s=one(s,'        XR,\n','        XR,\n        FX,\n        OR,\n        road: setOr,\n        PH,\n        TU,\n        fitCheck,\n        undo,\n        resetAll,\n        levelUp,\n        spot,\n        setSc,\n        UND: () => UND.length,\n        crash: setPh,\n        hurl,\n        dropCar,\n        ram,\n        phTick,\n        smash,\n        DETS,\n        detach,\n        restore,\n        roadStat: orStat,\n        RODS,\n        roadView: orView,\n        roadLand: setLand,\n        x,\n        pan,\n        tune: setTu,\n        dm: setDm,\n        guide: openGuide,\n        diag: DG,\n        garage: () => GA,\n        E,\n')
    s=s.replace('document.body.classList.remove("list"), (vn = "tree"))','innerWidth < 901 && document.body.classList.remove("list"), (vn = "tree"))')
    s=one(s,'(Qt("#where").textContent =','(Qt("#where").hidden = !y.mod && !y.grp),\n        (Qt("#where").textContent =')
    # розмітка
    i=s.index('<div id="bar">'); j=s.index('\n</div>\n',i)+8
    ico=re.search(r'<button id="xri".*?</button>',s,re.S)[0]+'<button id="ori" aria-label="Офроуд" aria-pressed="false"><svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="9.5" r="5.5"/><circle cx="9" cy="9.5" r="1.6"/><path d="M2 18.5c3-3.4 6-3.4 9 0s7 1.5 11-3"/></svg></button><button id="phi" aria-label="Краш-тест" aria-pressed="false"><svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l2 5 5-2-2 5 5 2-5 2 2 5-5-2-2 4-2-4-5 2 2-5-5-2 5-2-2-5 5 2z"/></svg></button>'
    s=s[:i]+f'''<div id="nav"></div>
<div id="bar">
  <div id="mid"><label><span class="rl">Розібрати</span><input id="range" type="range" min="0" max="100" value="0" step="1" aria-label="Ступінь розбирання, відсотки"><span id="pct">0%</span></label>{ico}</div>
  <div class="nav"><button id="listb" aria-pressed="false">Деталі</button><button id="xrb" aria-pressed="false">Прозорість</button><button id="tuneb" aria-pressed="false">Тюнінг</button><button id="roadb" aria-pressed="false">Офроуд</button><button id="crashb" aria-pressed="false">Краш-тест</button><button id="diagb" aria-pressed="false">Що болить</button><button id="garb" aria-pressed="false">Гараж<b id="ordn"></b></button><button id="moreb" aria-pressed="false">Меню</button></div>
  <div hidden><button id="back"></button><button id="ordb"></button><button id="assemble"></button><button id="explode"></button><button id="runb"></button><button id="topb"></button><button id="dimb"></button><button id="cleanb"></button><button id="auto"></button><button id="reset"></button></div>
</div>
'''+s[j:]
    css='''
/* спрощений інтерфейс */
body:not(.list) #side{display:none}#bar #listb{display:block}
@media(min-width:901px){#card,#side{background:rgba(9,13,20,.86);border-radius:14px;padding:16px;top:16px;bottom:auto;max-height:calc(100% - 112px)}#card{right:16px}#side{left:16px;width:250px;bottom:96px}}
#card header{margin-bottom:8px}#card header h2{margin:0}.tabs{flex-wrap:nowrap;margin-bottom:10px}#card .tabs button{flex:1;text-align:center;padding:0 6px}
.acc{border-radius:10px;margin:6px 0;background:rgba(140,170,210,.07);padding:0 12px}.acc.on{padding-bottom:14px}.acc h3{margin:12px 0 4px}.acc .sn::after{content:"";position:absolute;right:4px;top:15px;width:7px;height:7px;border:solid #7f8b9b;border-width:0 1.5px 1.5px 0;transform:rotate(45deg)}.acc.on .sn::after{transform:rotate(-135deg);top:19px}.acc .chips+.chips,.acc .chips+.pg{margin-top:8px!important}
#bar{justify-content:center;gap:26px}#bar #mid{flex:0 1 340px;margin:0}#bar .nav{display:flex;gap:4px}#bar .nav button{min-width:0}
#bar .nav button[aria-pressed=true]{background:rgba(143,196,245,.16);color:#cfe6fb}
#ordb b,#garb b{display:inline-block;min-width:20px;height:20px;line-height:20px;border-radius:10px;background:#d8a24a;color:#160e02;text-align:center;font-size:13px;margin-left:8px;padding:0 5px}#garb b:empty{display:none}
.rl{color:#b9c4d2;white-space:nowrap}#card{width:320px}#card h3+.chips{margin-top:2px}#card .chips+.chips,#card .sw+.chips{margin-top:6px}
#card textarea,#card input:not([type=file]){width:100%;border:0;border-radius:8px;background:rgba(140,170,210,.10);color:#eef3f9;padding:10px 12px;font:inherit;resize:vertical;color-scheme:dark}
#card textarea::placeholder,#card input::placeholder{color:#7f8b9b}#card textarea:focus-visible{outline:2px solid #6fb0f5;outline-offset:1px}
.fld{display:block;margin-top:10px}.fld span{display:block;color:#94a1b1;font-size:13px;margin-bottom:4px}.fld input[type=file]{font-size:13px;color:#b9c4d2;max-width:100%}
.ask{font-size:17px;line-height:1.4;color:#f4f7fb;margin:10px 0 12px!important}
.sus{border-radius:10px;margin:6px 0;background:rgba(140,170,210,.07);padding:0 12px}.sus.on{padding-bottom:12px;background:rgba(140,170,210,.11)}
.sn{display:block;width:100%;padding:11px 0;color:#eef3f9;position:relative}.sus .sn::before{content:"";display:inline-block;width:8px;height:8px;border-radius:50%;background:#e2a33c;margin-right:10px}.sus.top .sn::before,.sn[data-s="3"]::before{background:#ff4b3e!important}.sn[data-s="1"]::before{background:#3ecb7a!important}
.stop{color:#ff8d80}.st button[data-s="3"][aria-pressed=true]{background:#ff5a4c;color:#1d0402}.st button[data-s="2"][aria-pressed=true]{background:#e2a33c;color:#1c1002}.st button[data-s="1"][aria-pressed=true]{background:#3ecb7a;color:#03180c}
.prog{height:3px;border-radius:2px;background:rgba(160,185,215,.2);overflow:hidden;margin:8px 0}.prog i{display:block;height:100%;background:#8fc4f5}
.ent{border-bottom:1px solid rgba(150,175,205,.11);padding-bottom:8px}.ent img,#card>img{width:100%;border-radius:8px;margin-top:6px}.ent .sn{padding:10px 0 2px}
dd.bad{color:#ff8d80}dd.near{color:#e2b054}dd.dimm{color:#8290a0}.acts.col{flex-direction:column}
.sw{display:flex;gap:8px;margin:4px 0 8px}.sw button{width:36px;height:36px;border-radius:50%;background:var(--c);box-shadow:inset 0 0 0 1px rgba(255,255,255,.16)}.sw button[aria-pressed=true]{outline:2px solid #8fc4f5;outline-offset:2px}
@media(max-width:900px){#card:not([hidden])~#bar{background:rgba(2,4,8,.93);box-shadow:0 0 0 10px rgba(2,4,8,.93)}.clean #bar{background:none!important;box-shadow:none!important}}
.clean #bar .nav,.clean .rl{display:none!important}#ori,#phi{display:none}.clean #bar #ori,.clean #bar #phi{display:grid;place-items:center;width:44px;padding:0;flex:none}.clean #ori[aria-pressed=true],.clean #phi[aria-pressed=true]{color:#8fc4f5}
.trv>div{display:grid;grid-template-columns:1fr auto;gap:2px 10px;margin:8px 0;font-size:13px;color:#aab6c5}.trv b{font-weight:500;color:#eef3f9;font-variant-numeric:tabular-nums}.trv em{grid-column:1/3;position:relative;height:4px;border-radius:2px;background:rgba(160,185,215,.16);overflow:hidden}.trv em::after{content:"";position:absolute;left:50%;top:0;width:1px;height:4px;background:#dfe5ee}.trv i{position:absolute;top:0;height:4px}
.go{display:block;width:100%;min-height:44px;border-radius:10px;background:rgba(143,196,245,.16);color:#cfe6fb;text-align:center;margin:0 0 8px}.clean #bar #mid{flex:1}
@media(max-width:900px){#card{height:42vh;width:auto;background:linear-gradient(transparent,rgba(2,4,8,.93) 20px)}#bar{gap:0}#bar #mid{flex:1 0 100%}#bar .nav{width:100%;justify-content:space-between;gap:0}#bar .nav button{padding:0 8px;height:42px;font-size:14px}body:not(.list) #side{display:flex}.clean #side{display:none!important}}

/* навігація й видимі панелі */
#nav{position:fixed;top:16px;left:50%;transform:translateX(-50%);display:flex;gap:6px;z-index:5;max-width:calc(100vw - 24px)}#nav button{min-height:38px;padding:0 14px;border-radius:19px;background:rgba(9,13,20,.78);color:#dfe8f2;white-space:nowrap;font-size:14px}#nav button:hover{background:rgba(28,40,56,.92)}#nav .up1{background:#8fc4f5;color:#07111c;font-weight:500}#nav .up1:hover{background:#b4d9fa}#nav .hd{color:#a9b7c7}.clean #nav{display:none}
.nohud #side,.nohud #card{display:none!important}#where{display:none!important}
.fit{border-radius:10px;padding:12px 14px;margin:4px 0 10px;background:rgba(140,170,210,.09);display:grid;gap:3px;font-size:13px;color:#c3cfdd}.fit b{font-size:16px;font-weight:500}.fit.good b{color:#5fdc95}.fit.near b{color:#f0b95a}.fit.bad b{color:#ff8d80}
.clr{display:flex;align-items:center;gap:10px;margin-top:10px;color:#c3cfdd;cursor:pointer}#card .clr input{width:44px;height:32px;padding:2px;border-radius:8px;flex:none;cursor:pointer}
@media(min-width:901px){#bar{width:max-content;max-width:calc(100vw - 24px);left:50%;right:auto;transform:translateX(-50%);background:rgba(9,13,20,.78);border-radius:16px;padding:4px 14px;bottom:14px}#side,#card{top:16px;max-height:calc(100% - 104px)}#side{bottom:88px}#bar #mid{flex:0 1 250px}#bar .nav button{padding:0 11px}}
@media(min-width:901px) and (max-width:1240px){#nav{top:auto;bottom:84px}#bar .rl,#bar #pct{display:none}#bar #mid{flex:0 1 130px}#bar .nav button{padding:0 8px;font-size:13px}}
@media(max-width:900px){#nav{left:8px;right:8px;top:8px;transform:none;overflow-x:auto;scrollbar-width:none;max-width:none}#nav button{min-height:36px;padding:0 12px;flex:none;font-size:13px}#bar .nav{overflow-x:auto;scrollbar-width:none}#bar .nav button{flex:none;padding:0 10px}#moreb{order:-1}}
'''
    s=one(s,'</style>\n<noscript>',css+'</style>\n<noscript>')
    s=s.replace('bottom:calc(142px + env(safe-area-inset-bottom));height:30vh','bottom:calc(100px + env(safe-area-inset-bottom));height:30vh')
    s=one(s,'.clean #bar>div:not(#mid){display:none!important}','.clean #bar>div:not(#mid){display:none!important}') 
    s=re.sub(r'<meta name="claude:search" content="[^"]*"','<meta name="claude:search" content="Інтерактивна 3D-модель позашляховика Daihatsu Feroza F300 українською. Розбирається на деталі, має прозорий режим, симуляцію їзди по офроуду з роботою підвіски, краш-тест із фізикою, діагностику несправностей, проводку й запобіжники, покроковий ремонт, журнал обслуговування, стан деталей, тюнінг і нічну сцену."',s) if not clean else s
    return s
