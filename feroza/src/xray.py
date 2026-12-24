# Прозорий режим: друга, скляна копія матеріалу, хвиля переходу, живі вузли, системи
JS_CORE = r'''
    /* ===== Прозорий режим =====
       Кожна деталь має дочірню сітку зі скляним шейдером. xv: 1 скло, 0 суцільна. Хвиля uSweep іде вздовж машини. */
    let XSYS = {
        drive: { t: "Двигун і привід", re: /^(crankshaft|main_bearings|piston|rod|flywheel|ring_gear|clutch_(disc|cover)|pressure_plate|diaphragm|camshaft|valve|rocker|cam_pulley|crank_(pulley|timing)|timing_belt|counter_shaft|gears_output|input_shaft|output_shaft|synchro|transfer_(chain|front_shaft|rear_shaft|sprockets)|prop_|cv_|driveshaft|[fr]diff_(carrier|pinion|ring_gear|flange)|axle_shaft|axle_hub|free_hub|spark_plugs|v_belt|alternator|fan$|fuel_(lines|filter|pump|rail))/ },
        fuel: { t: "Пальне", re: /^(fuel_(tank$|lines|filter|filler|pump|sender|rail)|injectors|throttle|air_filter|piston|valve|spark_plugs)/ },
        brakes: { t: "Гальма", re: /^(brake_|caliper|master_cylinder|wheel_cylinder|shoe_springs|handbrake|pedals|backing_plate)/ },
        cool: { t: "Охолодження", re: /^(radiator_|hose_|water_pump|thermostat|fan|v_belt|coolant|crank_pulley|water_outlet|heater_(core|hoses)|temp_)/ },
        exhaust: { t: "Випуск", re: /^(exhaust_|catalyst|lambda|muffler|tail_pipe|valves_ex|piston)/ },
        steer: { t: "Кермо й підвіска", re: /^(steering_|idler|pitman|relay_rod|tie_rod|knuckle|lower_|upper_|shock_|torsion_bar|stabilizer|anchor_arm|leaf|shackle_rear|ubolt|spring_bush)/ },
        power: { t: "Електрика", re: /^(battery|alternator|starter|distributor|ignition|spark_plugs|headlamp|taillamp|turnlamp|v_belt|crank_pulley|wire_|door_(wire|motor)|cable_|fus|relay_box|ecu|flasher|earth_|temp_|oil_switch|throttle_sensor|map_sensor|horn|wiper_motor|blower|fuel_pump|fuel_sender)/ },
      },
      XFLOW = [
        [/^fuel_(lines|rail)/, [0.85, 0.3, 0.012], 1],
        [/^brake_lines/, [1, 0.05, 0.03], -1],
        [/^(hose_upper|heater_hoses)/, [1, 0.2, 0.04], 1],
        [/^(wire_|door_wire|cable_)/, [0.2, 0.5, 1], -1],
        [/^hose_lower/, [0.08, 0.4, 1], -1],
        [/^(exhaust_front_pipe|exhaust_manifold|catalyst|muffler|tail_pipe)/, [1, 0.26, 0.05], -1],
        [/^(ignition_leads|spark_plugs|battery_terminals)/, [0.25, 0.55, 1], 1],
      ],
      /* обертання: швидкість щодо колінвала, вісь, центр (без центра деталь крутиться навколо себе) */
      XROT = [
        [/^prop_rear_(yokes|slip)/, 1, [0.967, -0.255, 0]],
        [/^prop_rear_spiders/, 1, [0.977, -0.215, 0]],
        [/^prop_rear_tube/, 1, [0.981, -0.194, 0]],
        [/^prop_front_(yokes|slip|spiders)/, 1, [0.985, 0.128, -0.119]],
        [/^prop_front_tube/, 1, [0.997, 0.047, -0.057]],
        [/^(gears_output|input_shaft|output_shaft|synchro|transfer_(front|rear)_shaft|[fr]diff_(pinion|flange))/, 1, [1, 0, 0]],
        [/^counter_shaft/, -0.8, [1, 0, 0]],
        [/^[fr]diff_(ring_gear|carrier)/, 0.19, [0, 0, 1]],
        [/_(FL|FR)$|^(driveshaft|cv_|axle_hub|brake_disc|free_hub|hub_bearing)/, 0.19, [0, 0, 1], [0, 3.48]],
        [/_(RL|RR)$|^(axle_shaft|brake_drum|rear_hub_cap)/, 0.19, [0, 0, 1], [21.75, 3.48]],
      ],
      XDIM = (P) =>
        P.ga ? 0.5 : /^(tyre_letters|stripes|badge|rose|dice|tapes|freshener|seatbelt|belt_buckle|wheel_nuts|sill_screws)/.test(P.id) ? 0.1 : P.m.id === "interior" ? (/^(steering|dashboard|cluster$)/.test(P.id) ? 0.42 : 0.16) : P.m.id === "tub" ? 0.24 : P.m.id === "rollbar" ? 0.3 : /liner|lining|inner|fabric|carpet|speaker/.test(P.id) ? 0.14 : P.m.id === "front" || P.m.id === "bumper_front" ? (/panel|frame|support|steel|headlamp_(bezel|glass)|bumper/.test(P.id) ? 0.6 : 0.2) : P.m.def.g === "body" ? 1 : P.m.id === "wheels" || P.m.id === "spare" ? 0.7 : P.m.id === "frame" ? 0.4 : P.m.def.g === "engine" ? 0.3 : 0.32,
      XU = { uSweep: { value: -1e3 }, uT: { value: 0 } },
      XR = { to: 0, sys: "drive", ready: !1, t: 0 },
      XVS = `attribute vec4 aAO; varying vec3 vN,vP,vA; varying float vX;
        void main(){ vec4 w=modelMatrix*vec4(position,1.0); vX=w.x; vec4 e=viewMatrix*w; vP=-e.xyz; vN=normalMatrix*normal; vA=aAO.xyz; gl_Position=projectionMatrix*e; }`,
      XFS = `uniform float uSweep,uT,uK,uHover; varying vec3 vN,vP,vA; varying float vX;
        void main(){ if(vX>uSweep) discard; vec3 n=normalize(vN), v=normalize(vP); float d=abs(dot(n,v)); if(dot(n,v)<0.0) n=-n; vec3 r=reflect(-v,n);
          float rim=pow(1.0-d,4.6), edge=vA.y, top=smoothstep(0.35,0.95,r.y)*0.018, l1=exp(-pow((r.y-0.62)/0.07,2.0)), l2=exp(-pow((r.x+0.72)/0.05,2.0))*step(0.0,r.y);
          float a=0.006+rim*0.6+edge*0.15+top+l1*0.075+l2*0.07; float s=exp(-pow((uSweep-vX)/0.4,2.0)); a=a*uK+s*0.55*min(1.0,uK*1.6)+uHover*(0.05+rim*0.3);
          vec3 c=mix(vec3(0.50,0.60,0.76),vec3(1.0,1.0,1.02),clamp(rim*1.3+edge+l1,0.0,1.0)); c=mix(c,vec3(0.35,0.72,1.35)*1.6,clamp(s+uHover*0.6,0.0,1.0)); gl_FragColor=vec4(c*1.15,clamp(a,0.0,0.96)); }`,
      xInit = () => {
        XR.ready = !0;
        for (let P of g) {
          P.xd = XDIM(P);
          P.xu = { ...XU, uK: { value: 0 }, uHover: { value: 0 } };
          let z = new De({ uniforms: P.xu, vertexShader: XVS, fragmentShader: XFS, transparent: !0, depthWrite: !1, side: ti });
          z.toneMapped = !1;
          P.xm = new pn(P.mesh.geometry, z);
          P.xm.visible = !1;
          P.xm.renderOrder = 2;
          P.mesh.add(P.xm);
        }
      },
      xSolid = (P) => XSYS[XR.sys].re.test(P.id),
      xApply = (dur) => {
        for (let P of g) {
          let to = xSolid(P) ? 0 : 1;
          P.xs = !to;
          dur ? Qe.to(P, { xv: to, duration: dur * Hi, overwrite: !1 }) : (P.xv = to);
        }
        A++;
      },
      setXr = (on, sys) => {
        XR.ready || xInit();
        let ch = sys && sys !== XR.sys;
        sys && (XR.sys = sys);
        if (on && (!XR.to || ch)) xApply(XR.to && x.xr > 0.99 ? 0.7 : 0);
        if (on !== XR.to) {
          XR.to = on;
          if (on && (y.mod || y.grp)) nt({ grp: null, mod: null, part: null, gk: 0 }, 1.4);
          Qe.to(x, { xr: on, duration: 2.4 * Hi, ease: "power1.inOut", overwrite: "auto" });
          Qe.killTweensOf(x, "xw");
          /* колеса докочуються до вихідного положення */
          on || Qe.to(x, { xw: (Math.ceil((v * 0.19) / (2 * Math.PI) + 0.15) * 2 * Math.PI) / 0.19, duration: 2.35 * Hi, ease: "power2.out" });
          if (!on && !D) {
            let k = { t: v };
            Qe.to(k, { t: Math.ceil(v / (4 * Math.PI)) * 4 * Math.PI, duration: 2.2 * Hi, ease: "power2.out", onUpdate: () => { !D && !XR.to && ((v = k.t), A++); } });
          }
        }
        lastJ = null;
        H();
      },
      xTick = (P) => {
        if (!(x.xr > 0)) return (XU.uSweep.value = -1e3);
        XR.t += P;
        XU.uT.value = XR.t;
        XU.uSweep.value = x.xr >= 1 ? 1e3 : us(us(-7, -26, x.ex), us(32.6, 58, x.ex), x.xr);
        XR.to && Hi === 1 && !(x.run > 0.001) && (v += P * 4.2 * x.xr);
        A++;
      },
      xq = r.quaternion.clone(),
      xa = M(),
      /* обертання вузла навколо його осі, до петель; повертає чи крутилось */
      xSpin = (P, pos) => {
        P.xt === void 0 && (P.xt = XROT.find((z) => z[0].test(P.id)) || null);
        if (!P.xt || !x.xw) return !1;
        let z = P.xt;
        xq.setFromAxisAngle(xa.set(...z[2]), (x.xw * z[1]) % (2 * Math.PI));
        if (z[3]) {
          let ox = z[3][0] - P.p0.x, oy = z[3][1] - P.p0.y;
          xa.set(-ox, -oy, 0).applyQuaternion(xq);
          pos.x += ox + xa.x;
          pos.y += oy + xa.y;
        }
        return !0;
      },
      xCard = () =>
        rt(
          "section",
          { cls: "rig" },
          rt("h3", {}, "Прозорий режим: що підсвітити"),
          rt("div", { cls: "chips" }, ...Object.keys(XSYS).map((P) => rt("button", { "aria-pressed": String(XR.sys === P), onclick: () => setXr(1, P) }, XSYS[P].t))),
          rt("div", { cls: "acts" }, rt("button", { onclick: () => setXr(0) }, "Звичайний вигляд")),
        );
'''
def apply(s, one):
    s = one(s, 'let x = { ex: 0,', 'let x = { xr: 0, xw: 0, ex: 0,')
    s = one(s, '    let jv = (P) => (P.d.of ? JT[P.d.of] : P),', JS_CORE + '    let jv = (P) => (P.d.of ? JT[P.d.of] : P),')
    # стан деталей
    s = one(s, '            rig(at, de, "v", shut * (j.pop ? 1 : 1 - j.k));\n            at.js && (at.mesh.quaternion.copy(at.q), at.mesh.scale.set(1, at.sy, at.sy));',
      '            let xsp = xSpin(at, de), xg = x.xr * (1 - x.foc);\n            rig(at, de, "v", shut * (j.pop ? 1 : 1 - j.k));\n            xsp && at.q.multiply(xq);\n            (at.js || xsp || at.xz) && (at.mesh.quaternion.copy(at.q), at.mesh.scale.set(1, at.sy, at.sy));\n            at.xz = xsp;')
    s = one(s, '            at.ghost && x.run && !JT.hood.v && (tn', '            at.ghost && x.run && !JT.hood.v && !XR.to && (tn')
    s = one(s, 'at.cabin ? cab : 0, at.bay ? bay : 0));', 'at.cabin ? cab : 0, at.bay ? bay : 0, x.xr * 1.6));\n            let xv = x.xr > 0 ? at.xv ?? 1 : 0, xf = tn;\n            at.u.uCut.value = xv > 0.5 && x.xr < 1 && !x.foc ? XU.uSweep.value : -1e3;\n            x.xr >= 1 && (tn *= us(1 - xv, 1, x.foc));\n            at.mesh.renderOrder = xg > 0.02 && xv < 0.5 ? 3 : 0;\n            xv < 0.5 && xg > 0 && (tn *= 1 - 0.1 * xg);\n            at.xf === void 0 && (at.xf = XFLOW.find((z) => z[0].test(at.id)) || null);\n            at.xf && (at.u.uFlow.value.set(...at.xf[1]).multiplyScalar(xg * (1 - xv)), (at.u.uDir.value = at.xf[2]), (at.u.uT.value = XR.t));\n            at.u.uXs.value = xg * (1 - xv);\n            at.xm && ((at.xu.uK.value = at.xd * xv * xf * (1 - x.foc)), (at.xu.uHover.value = at.hv * xv * 0.8), (at.xm.visible = x.xr > 0 && at.xu.uK.value > 0.004));')
    s = one(s, '((Mn.visible = tn > 0.004 && !(at.hid && P && j.k < 0.02 && !y.mod && !y.grp)),',
      '((Mn.material.visible = tn > 0.004), (Mn.visible = (tn > 0.004 || (at.xm && at.xm.visible)) && !(at.hid && P && j.k < 0.02 && !y.mod && !y.grp && !(x.xr > 0))),')
    s = one(s, '(Mn.castShadow = tn > 0.6 && !at.ga));', '(Mn.castShadow = tn > 0.6 && !at.ga && !(xv > 0.5 && x.xr > 0.5)));')
    # GTAO не чіпає скляні деталі
    s = one(s, '(j.userData.part.ga || j.userData.part.u.uFade.value < 0.6) && (j.visible = !1);', '(j.userData.part.ga || j.userData.part.u.uFade.value < 0.6 || (x.xr > 0 && !x.foc && (j.userData.part.xv ?? 1) > 0.5)) && (j.visible = !1), j.userData.part.xm && j.visible && ((j.userData.part.xm.visible = !1), xBack.push(j.userData.part.xm));')
    s = one(s, '        z = Vt.setSize.bind(Vt);', '        z = Vt.setSize.bind(Vt),\n        xBack = [],\n        xRest = Vt.restoreVisibility.bind(Vt);\n      Vt.restoreVisibility = () => { xRest(); for (let j of xBack) j.visible = !0; xBack.length = 0; };')
    # кадр
    s = one(s, '        Gt && st && (x.spin -=', '        xTick(P), x.xr > 0 ? XR.to && (x.xw = v) : (x.xw = 0),\n        Gt && st && (x.spin -=')
    s = one(s, 'let Lt = [x.ex, x.all,', 'let Lt = [x.xr, x.ex, x.all,')
    s = one(s, '(le.uniforms.uAll.value = x.all),', '(le.uniforms.uAll.value = x.all), (le.uniforms.uXr.value = x.xr * (1 - x.foc)),')
    # тло
    s = one(s, 'uRes: { value: new Nt(1, 1) }, uAll: { value: 1 } }', 'uRes: { value: new Nt(1, 1) }, uAll: { value: 1 }, uXr: { value: 0 } }')
    s = one(s, 'uniform vec2 uRes; uniform float uAll; varying vec2 vUv;', 'uniform vec2 uRes; uniform float uAll,uXr; varying vec2 vUv;')
    s = one(s, 'mix(e,vec3(0.0),smoothstep(0.46,0.72,d)); return q/255.0; }', 'mix(e,vec3(0.0),smoothstep(0.46,0.72,d)); if(uXr>0.0){ float g=length((u-vec2(0.5,0.42))*vec2(1.0,1.15)); vec3 k=mix(vec3(44.0,47.0,54.0),vec3(17.0,24.0,37.0),smoothstep(0.05,0.8,u.y)); q=mix(q,k*(1.0-0.92*smoothstep(0.22,0.72,g)),uXr); } return q/255.0; }')
    # матеріал: зріз хвилею і пульс у трубках
    s = one(s, '      uGlass: { value: e.a || 1 },', '      uGlass: { value: e.a || 1 },\n      uCut: { value: -1e3 },\n      uFlow: { value: new V(0, 0, 0) },\n      uDir: { value: 1 },\n      uXs: { value: 0 },\n      uT: { value: 0 },')
    s = one(s, 'attribute vec4 aAO; centroid varying vec3 vAO; centroid varying vec3 vOP, vON;`', 'attribute vec4 aAO; centroid varying vec3 vAO; centroid varying vec3 vOP, vON; varying float vWX;`')
    s = one(s, 'vAO=aAO.xyz; vOP=position; vON=normal;`', 'vAO=aAO.xyz; vOP=position; vON=normal; vWX=(modelMatrix*vec4(position,1.0)).x;`')
    s = one(s, 'uniform float uFade,uHover,uOpen,uGlass; uniform vec3 uLit;', 'uniform float uFade,uHover,uOpen,uGlass,uCut,uDir,uT,uXs; varying float vWX; uniform vec3 uLit,uFlow;')
    s = one(s, '              `detailMap(); float roughnessFactor', '              `if(vWX<uCut) discard; detailMap(); float roughnessFactor')
    s = one(s, 'outgoingLight+=uLit*(0.35+0.65*ndv);', 'outgoingLight+=uLit*(0.35+0.65*ndv); outgoingLight=outgoingLight*(1.0+0.9*uXs)+uXs*vec3(0.30,0.36,0.46)*fr*0.55; if(uFlow.r+uFlow.b>0.001){ float ph=fract(vWX*0.085*uDir+uT*0.42); outgoingLight=mix(outgoingLight,uFlow*(0.25+0.6*ndv),min(1.0,max(uFlow.r,uFlow.b)*1.2)); outgoingLight+=mix(uFlow,vec3(1.0),0.5)*max(uFlow.r,uFlow.b)*2.4*smoothstep(0.0,0.03,ph)*exp(-ph*7.0); }')
    # вказівник: у прозорому режимі спершу суцільні деталі
    s = one(s, '        let k = L.intersectObjects(\n            d.filter((at) => at.visible && at.userData.part.u.uFade.value > 0.5),',
      '        let k = L.intersectObjects(\n            d.filter((at) => at.visible && (x.xr > 0.5 && !x.foc ? at.userData.part.xs : at.userData.part.u.uFade.value > 0.5)),')
    s = one(s, 'bt.textContent = y.mod ? kt(Et) : calm()', 'bt.textContent = y.mod || XR.to ? kt(Et) : calm()')
    s = one(s, 'let j = (k) => (y.mod ? [k] : calm()', 'let j = (k) => (y.mod || XR.to ? [k] : calm()')
    s = one(s, 'z && calm() && j && (j.jc || SHOW) ? click3d(j)', 'z && XR.to && calm() ? j && !SHOW && ut(j.m.id, j.id) : z && calm() && j && (j.jc || SHOW) ? click3d(j)')
    # запуск двигуна в прозорому режимі не змінює ракурс
    s = one(s, '        P &&\n          (!y.grp || y.grp !== "engine") &&', '        P &&\n          !XR.to &&\n          (!y.grp || y.grp !== "engine") &&')
    s = one(s, '          if (!D) {\n            let k = { t: v },', '          if (!D && !XR.to) {\n            let k = { t: v },')
    # керування
    s = one(s, 'y.ex < 0.02 && rigCard(),', 'XR.to ? xCard() : y.ex < 0.02 && rigCard(),')
    s = one(s, '        Qt("#dimb").setAttribute("aria-pressed", String(b)),', '        Qt("#dimb").setAttribute("aria-pressed", String(b)),\n        [Qt("#xrb"), Qt("#xri")].forEach((k) => k && k.setAttribute("aria-pressed", String(!!XR.to))),')
    s = one(s, '    ((Qt("#runb").onclick = () => Z(!D)),', '    [Qt("#xrb"), Qt("#xri")].forEach((P) => P && (P.onclick = () => setXr(XR.to ? 0 : 1)));\n    ((Qt("#runb").onclick = () => Z(!D)),')
    s = one(s, '<div class="wide"><button id="runb"', '<div class="wide"><button id="xrb" aria-pressed="false">Прозорість</button><button id="runb"')
    s = one(s, '<button id="explode">Розібрати</button></div>', '<button id="explode">Розібрати</button><button id="xri" aria-label="Прозорий режим" aria-pressed="false"><svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><path d="M12 3l8 4.5v9L12 21l-8-4.5v-9z"/><path d="M4 7.5l8 4.5 8-4.5M12 12v9" stroke-dasharray="2 2.4"/></svg></button></div>')
    s = one(s, '@media(max-width:1180px) and (min-width:901px){', '@media(max-width:1300px) and (min-width:901px){#mid{flex:1 0 330px}#bar .wide{min-width:0;overflow-x:auto;scrollbar-width:none}}\n@media(max-width:1180px) and (min-width:901px){')
    s = one(s, '#exit{display:none}\n', '#exit,#xri{display:none}\n.clean #bar #xri{display:grid;place-items:center;width:44px;padding:0;flex:none}\n')
    s = one(s, '        toggle: togJ,\n', '        toggle: togJ,\n        xray: setXr,\n        XR,\n')
    s = one(s, '            (x.cab = P.cab || 0),\n', '            (x.cab = P.cab || 0),\n            P.xr != null && ((v = P.th || 0), XR.ready || xInit(), P.sys && (XR.sys = P.sys), xApply(0), (XR.to = P.xr ? 1 : 0), (x.xr = P.xr), (XR.t = P.xt || 1.1), (x.xw = v)),\n')
    return s
