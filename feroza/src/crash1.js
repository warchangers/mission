    /* ===== Краш-тест =====
       Машина: тверде тіло в метрах, чотири пружини з шинами і близько 400 точок кузова. Точка, що вперлась у землю чи стіну,
       тисне назад, а коли сила більша за межу міцності, метал лишається зім'ятим. Вм'ятини лежать у тривимірній сітці зсувів,
       яку читають усі матеріали кузова. Предмети рахує бібліотека cannon-es (MIT). */
    let LD = new Float32Array(LBN[0] * LBN[1] * LBN[2] * 4),
      PH = { on: 0, ready: !1, obj: "rock", items: [], det: [], broken: [], ts: 1, slow: 1, auto: 1, pts: [], wall: null, grab: null, held: null, d: [0, 0, 0, 0], dv: [0, 0, 0, 0], lost: [0, 0, 0, 0], air: [0, 0, 0, 0], last: "", quiet: 9, peak: 0, max: 0, dirty: !1, restT: -1, cam: M(), t: 0, spin: 0 },
      PC0 = M(10.4, 6.0, 0), PM = 1180, G1 = GROUND / 10,
      lix = (a, b0, c) => (a + LBN[0] * (b0 + LBN[1] * c)) * 4,
      /* зсув у точці кузова */
      defAt = (X0, Y0, Z0, o) => {
        let a = li((X0 - LBO[0]) / LBS[0], 0, LBN[0] - 1.001), b0 = li((Y0 - LBO[1]) / LBS[1], 0, LBN[1] - 1.001), c = li((Z0 - LBO[2]) / LBS[2], 0, LBN[2] - 1.001), i0 = a | 0, j0 = b0 | 0, k0 = c | 0, fa = a - i0, fb = b0 - j0, fc = c - k0, sx = 0, sy = 0, sz = 0;
        for (let q = 0; q < 8; q++) { let w = (q & 1 ? fa : 1 - fa) * (q & 2 ? fb : 1 - fb) * (q & 4 ? fc : 1 - fc), n0 = lix(i0 + (q & 1), j0 + ((q >> 1) & 1), k0 + ((q >> 2) & 1)); sx += LD[n0] * w; sy += LD[n0 + 1] * w; sz += LD[n0 + 2] * w; }
        return o.set(sx, sy, sz);
      },
      SV = M(), SW = M(), SU = M(),
      /* вм'ятина: точка s, напрям у кузов n, глибина dl; далі всередину згасає, щоб метал складався поступово */
      splat = (s, n0, dl, R0) => {
        let deep = defAt(s.x, s.y, s.z, SU).dot(n0) + dl, Li = li(deep * 1.7 + 3, 3, 15), W = 0, rg = R0 + 0.4, list = [];
        for (let pass = 0; pass < 2; pass++) {
          if (pass) { W = 0; let a = li((s.x - LBO[0]) / LBS[0], 0, LBN[0] - 1.001), b0 = li((s.y - LBO[1]) / LBS[1], 0, LBN[1] - 1.001), c = li((s.z - LBO[2]) / LBS[2], 0, LBN[2] - 1.001); for (let q = 0; q < 8; q++) { let i0 = (a | 0) + (q & 1), j0 = (b0 | 0) + ((q >> 1) & 1), k0 = (c | 0) + ((q >> 2) & 1), w = (q & 1 ? a % 1 : 1 - (a % 1)) * (q & 2 ? b0 % 1 : 1 - (b0 % 1)) * (q & 4 ? c % 1 : 1 - (c % 1)); W += w * (LW[lix(i0, j0, k0) / 4] || 0); } if (W < 0.05) W = 0.05; for (let n1 of list) { let w = (LW[n1 / 4] * dl) / W; w = Math.min(w, dl * 1.6); LD[n1] += n0.x * w; LD[n1 + 1] += n0.y * w; LD[n1 + 2] += n0.z * w; LW[n1 / 4] = 0; } break; }
          let r1 = Math.max(rg, Li), lo = [0, 1, 2].map((q) => Math.max(0, Math.floor((s.getComponent(q) - r1 * (0.25 + Math.abs(n0.getComponent(q))) - rg - LBO[q]) / LBS[q]))), hi = [0, 1, 2].map((q) => Math.min(LBN[q] - 1, Math.ceil((s.getComponent(q) + r1 * (0.25 + Math.abs(n0.getComponent(q))) + rg - LBO[q]) / LBS[q])));
          for (let c = lo[2]; c <= hi[2]; c++) for (let b0 = lo[1]; b0 <= hi[1]; b0++) for (let a = lo[0]; a <= hi[0]; a++) {
            let dx = LBO[0] + a * LBS[0] - s.x, dy = LBO[1] + b0 * LBS[1] - s.y, dz = LBO[2] + c * LBS[2] - s.z, t = dx * n0.x + dy * n0.y + dz * n0.z, q2 = dx * dx + dy * dy + dz * dz - t * t, w = Math.max(0, 1 - q2 / (rg * rg));
            w *= w; let u = t < 0 ? Math.max(0, 1 + t / 6) : Math.max(0, 1 - t / Li); w *= t < 0 ? u : u * u;
            if (w > 0.002) { let n1 = lix(a, b0, c); LW[n1 / 4] = w; list.push(n1); }
          }
        }
        PH.dirty = !0;
      },
      LW = new Float32Array(LD.length / 4),
      /* які деталі гнуться, а які лишаються цілими й зсуваються разом із вузлом */
      BENDS = new Set(["body", "interior"]),
      bends = (P) => !P.ot && !/^(steering_(box|shaft)|idler|pitman|relay)/.test(P.id) && (BENDS.has(P.m.def.g) || ["frame", "wiring", "cooling", "exhaust", "fuel", "hydraulics", "badges", "bumper_front", "front", "hood", "fenders", "quarters", "doors", "rear", "roof", "hardtop", "windshield", "tub", "rollbar", "interior", "intake"].includes(P.m.id)) && !/_SP$|^(radiator_cap|dice)/.test(P.id),
      RIGA = { eng: M(0.4, 7.4, 0), box: M(8, 5.2, 0), fl: M(0, 3.48, 6), fr: M(0, 3.48, -6), rear: M(21.75, 3.48, 0), sp: M(31, 11, 0) },
      rigOf = (P) => /_SP$/.test(P.id) ? "sp" : P.m.id === "rear_axle" || P.m.id === "rear_susp" || /_R[LR]$/.test(P.id) ? "rear" : P.m.id === "front_hub" || P.m.id === "front_susp" || /_F[LR]$|^(cv_|driveshaft|tie_rod)/.test(P.id) ? (/L$/.test(P.id) ? "fl" : "fr") : /^(gearbox|transfer|propshafts|clutch)$/.test(P.m.id) ? "box" : "eng",
      /* дрібніша сітка на великих панелях, щоб було чому гнутися */
      tess = (P, max) => {
        let G0 = P.mesh.geometry, po = Array.from(G0.attributes.position.array), no = Array.from(G0.attributes.normal.array), ao = Array.from(G0.attributes.aAO.array), ix = Array.from(G0.index.array), m2 = max * max, any = !1;
        for (let it = 0; it < 5; it++) {
          let mid = new Map(), out = [], ch = !1;
          let e2 = (a, b0) => { let u = a * 3, v0 = b0 * 3, dx = po[u] - po[v0], dy = po[u + 1] - po[v0 + 1], dz = po[u + 2] - po[v0 + 2]; return dx * dx + dy * dy + dz * dz > m2; };
          let md = (a, b0) => { let k = a < b0 ? a * 4194304 + b0 : b0 * 4194304 + a, m = mid.get(k); if (m === void 0) { m = po.length / 3; mid.set(k, m); for (let q = 0; q < 3; q++) po.push((po[a * 3 + q] + po[b0 * 3 + q]) / 2); for (let q = 0; q < 4; q++) { no.push((no[a * 4 + q] + no[b0 * 4 + q]) >> 1); ao.push((ao[a * 4 + q] + ao[b0 * 4 + q]) >> 1); } } return m; };
          for (let k = 0; k < ix.length; k += 3) {
            let a = ix[k], b0 = ix[k + 1], c = ix[k + 2], s = (e2(a, b0) ? 1 : 0) | (e2(b0, c) ? 2 : 0) | (e2(c, a) ? 4 : 0);
            if (!s) { out.push(a, b0, c); continue; }
            ch = any = !0;
            if (s === 2) [a, b0, c, s] = [b0, c, a, 1]; else if (s === 4) [a, b0, c, s] = [c, a, b0, 1]; else if (s === 6) [a, b0, c, s] = [b0, c, a, 3]; else if (s === 5) [a, b0, c, s] = [c, a, b0, 3];
            if (s === 1) { let m = md(a, b0); out.push(a, m, c, m, b0, c); }
            else if (s === 3) { let m = md(a, b0), n0 = md(b0, c); out.push(m, b0, n0, a, m, n0, a, n0, c); }
            else { let m = md(a, b0), n0 = md(b0, c), o = md(c, a); out.push(a, m, o, m, b0, n0, o, n0, c, m, n0, o); }
          }
          ix = out;
          if (!ch || po.length > 5e5) break;
        }
        if (!any) return;
        let N0 = new On(); N0.setAttribute("position", new qe(new Float32Array(po), 3)); N0.setAttribute("normal", new qe(new Int8Array(no), 4, !0)); N0.setAttribute("aAO", new qe(new Uint8Array(ao), 4, !0)); N0.setIndex(new qe(new Uint32Array(ix), 1)); N0.boundingBox = G0.boundingBox;
        P.mesh.geometry = N0; P.xm && (P.xm.geometry = N0); G0.dispose();
      },
      /* що може відлетіти: деталі, точка кріплення, межа зсуву, маса */
      DETS = [
        { n: "plate", re: /^plate_front/, a: [-5.1, 5.6, 0], th: 0.9, m: 0.5 },
        { n: "mirL", re: /^mirror(?!_inner).*_L$/, a: [7.4, 12.2, 8.2], th: 0.55, m: 0.8 }, { n: "mirR", re: /^mirror(?!_inner).*_R$/, a: [7.4, 12.2, -8.2], th: 0.55, m: 0.8 },
        { n: "bumF", re: /^(tune_(fb|kg)|bumper_steel|bumper_brackets|winch|fairlead|shackle_(mount|bolts|pin)|shackle_[LR]$)/, a: [-4.6, 5.4, 0], th: 4.2, m: 45 },
        { n: "hood", re: /^hood_(panel|frame|washers)/, a: [-2.2, 10.3, 0], th: 3.6, m: 18 },
        { n: "bumR", re: /^(tune_rb|bumper_rear|towball|plate_rear)/, a: [30.2, 5.4, 0], th: 2.2, m: 14 },
        { n: "spare", re: /_SP$/, a: [30.6, 10.6, 0], th: 1.7, m: 28 },
        { n: "flFL", re: /^fender_(flare|piping|strip)_L$/, a: [-1, 7.2, 7.8], th: 2.4, m: 1.5 }, { n: "flFR", re: /^fender_(flare|piping|strip)_R$/, a: [-1, 7.2, -7.8], th: 2.4, m: 1.5 },
        { n: "wFL", re: /_FL$/, a: [0, 3.48, 6.6], th: 4.6, m: 28, w: 0 }, { n: "wFR", re: /_FR$/, a: [0, 3.48, -6.6], th: 4.6, m: 28, w: 1 },
        { n: "wRL", re: /_RL$/, a: [21.75, 3.48, 6.6], th: 4.6, m: 28, w: 2 }, { n: "wRR", re: /_RR$/, a: [21.75, 3.48, -6.6], th: 4.6, m: 28, w: 3 },
      ],
      GLS = [["windshield_glass", [8.7, 14.4, 0], 1.1, 1], ["door_glass_L", [12.2, 14.3, 7], 0.7], ["door_glass_R", [12.2, 14.3, -7], 0.7], ["hardtop_glass_L", [22.6, 14.4, 7], 0.7], ["hardtop_glass_R", [22.6, 14.4, -7], 0.7], ["hardtop_rear_glass", [28.6, 14.4, 0], 0.7], ["headlamp_glass_L", [-4.6, 8.5, 5], 0.6], ["headlamp_glass_R", [-4.6, 8.5, -5], 0.6]],
      GLX = { hardtop_rear_glass: ["hardtop_rear_glass_border", "hardtop_rear_glass_heater", "hardtop_rear_glass_reflectors"], hardtop_glass_L: ["hardtop_border_L", "hardtop_knobs_L"], hardtop_glass_R: ["hardtop_border_R", "hardtop_knobs_R"], headlamp_glass_L: ["headlamp_ribs_L"], headlamp_glass_R: ["headlamp_ribs_R"] },
      cv = (q) => new CN.Vec3(q.x, q.y, q.z),
      phInit = () => {
        OR.ready || orInit();
        PH.ready = !0;
        let T = new Ni(LD, LBN[0], LBN[1] * LBN[2], sn, ei); T.needsUpdate = !0; DEF.uDT.value = T; PH.tex = T;
        for (let P of g) {
          P.u.uP0.value.copy(P.p0);
          P.bend = bends(P);
          P.rg = P.bend ? null : RIGA[rigOf(P)];
          if (!P.bend) continue;
          P.m.def.g !== "engine" && !P.ofx && P.mesh.geometry.attributes.position.count < 6e4 && tess(P, 1.5);
          P.u.uDf.value = 1;
          let dm = new Gc({ depthPacking: zp });
          dm.onBeforeCompile = (a) => { Object.assign(a.uniforms, DEF, { uDf: P.u.uDf, uP0: P.u.uP0 }); a.vertexShader = a.vertexShader.replace("#include <common>", "#include <common>\n" + GLDEF).replace("#include <begin_vertex>", "#include <begin_vertex>\n{ vec3 nq=vec3(0.0,1.0,0.0); dfm(transformed,nq); }"); };
          dm.customProgramCacheKey = () => "dfd";
          P.mesh.customDepthMaterial = dm;
        }
        /* точки кузова: крайні вершини, видні з шести боків */
        let best = new Map(), add = (k, s, q) => { let o = best.get(k); (!o || s > o.s) && best.set(k, { s, q }); }, cs = 2.3;
        for (let P of g) if ((P.bend && P.m.def.g !== "interior" && !/^(wire|plate|mirror|badge|stripes|rose|dice|wipers|shackle_|winch_(hook|rope)|tune_)/.test(P.id) && !P.tune) || /^(oil_pan$|gearbox_case|transfer_case)/.test(P.id)) {
          let a = P.mesh.geometry.attributes.position.array;
          for (let k = 0; k < a.length; k += 3) { let X0 = a[k] + P.p0.x, Y0 = a[k + 1] + P.p0.y, Z0 = a[k + 2] + P.p0.z, q = [X0, Y0, Z0], a1 = Math.round(X0 / cs), b1 = Math.round(Y0 / cs), c1 = Math.round(Z0 / cs); add("x" + b1 + "," + c1, X0, q); add("X" + b1 + "," + c1, -X0, q); add("y" + a1 + "," + c1, Y0, q); add("Y" + a1 + "," + c1, -Y0, q); add("z" + a1 + "," + b1, Z0, q); add("Z" + a1 + "," + b1, -Z0, q); }
        }
        let seen = new Set();
        for (let { q } of best.values()) { let k = q.map((e) => e.toFixed(1)).join(); if (seen.has(k)) continue; seen.add(k); let [X0, Y0, Z0] = q; PH.pts.push({ s: M(X0, Y0, Z0), d: M(), F: (Y0 < 4.8 ? 13 : X0 < 0 ? 7 : X0 > 28 ? 7.5 : Y0 > 14 ? 5 : 8) * 1e3 }); }
        PH.fresh = PH.pts.map(() => 0);
        /* світ предметів */
        let W = (PH.W = new CN.World({ gravity: new CN.Vec3(0, -9.81, 0), allowSleep: !0 })); W.solver.iterations = 14; W.defaultContactMaterial.friction = 0.45; W.defaultContactMaterial.restitution = 0.22; W.defaultContactMaterial.contactEquationStiffness = 2e7; W.defaultContactMaterial.contactEquationRelaxation = 4;
        let gr = new CN.Body({ mass: 0, shape: new CN.Plane(), collisionFilterGroup: 4, collisionFilterMask: 10 }); gr.quaternion.setFromEuler(-Math.PI / 2, 0, 0); gr.position.set(0, G1, 0); W.addBody(gr);
        let C = (PH.C = new CN.Body({ mass: PM, collisionFilterGroup: 1, collisionFilterMask: 2, linearDamping: 0.015, angularDamping: 0.06, allowSleep: !1 }));
        let bx = (a, b0, c, d0, e0, f0) => C.addShape(new CN.Box(new CN.Vec3((b0 - a) / 20, (d0 - c) / 20, (f0 - e0) / 20)), new CN.Vec3(((a + b0) / 2 - PC0.x) / 10, ((c + d0) / 2 - PC0.y) / 10, (e0 + f0) / 20));
        bx(-4.8, 30, 4.4, 8, -7.3, 7.3); bx(-4.4, 6.6, 8, 10.4, -7, 7); bx(6.2, 29.2, 8, 12, -7.4, 7.4);
        let hv = [[6.8, 12, -7], [29.2, 12, -7], [29.2, 12, 7], [6.8, 12, 7], [11.6, 17.4, -6.1], [27.6, 17.4, -6.1], [27.6, 17.4, 6.1], [11.6, 17.4, 6.1]].map((q) => new CN.Vec3((q[0] - PC0.x) / 10, (q[1] - PC0.y) / 10, q[2] / 10));
        C.addShape(new CN.ConvexPolyhedron({ vertices: hv, faces: [[0, 1, 2, 3], [7, 6, 5, 4], [0, 4, 5, 1], [2, 6, 7, 3], [0, 3, 7, 4], [1, 5, 6, 2]].map((q, k) => (k ? q : q.reverse())) }));
        for (let q of OW) C.addShape(new CN.Sphere(0.35), new CN.Vec3((q[0] - PC0.x) / 10, (3.48 - PC0.y) / 10, q[1] / 10));
        W.addBody(C); inert();
        C.addEventListener("collide", (e) => {
          let o = e.body, c = e.contact, vn0 = Math.abs(c.getImpactVelocityAlongNormal());
          if (!o.it || vn0 < 1.4) return;
          let isC = c.bi === C, rl = isC ? c.ri : c.rj, s = -1; /* напрям у кузов */
          let nw = M(c.ni.x, c.ni.y, c.ni.z).multiplyScalar(isC ? -1 : 1), mu = (o.mass * PM) / (o.mass + PM), E0 = 0.5 * mu * vn0 * vn0, dep = li(Math.sqrt(E0 / 9e4) * 10 * (o.it.soft ? 0.35 : 1), 0, 5.2);
          let b0 = M(rl.x, rl.y, rl.z).multiplyScalar(10).applyQuaternion(cq().invert()).add(PC0), nb = nw.clone().applyQuaternion(cq().invert());
          dep > 0.12 && PH.q.push([b0, nb, dep, o.it.r * 0.75 + 1.6]);
          hitFx(M(C.position.x + rl.x, C.position.y + rl.y, C.position.z + rl.z), Math.sqrt(E0) / 60, vn0);
          PH.q.g = [b0, vn0 * Math.sqrt(o.mass / 40), o.it.r]; note(vn0, dep / 10);
        });
        PH.q = [];
        fxInit();
      },
      /* моменти інерції позашляховика, кг·м² */
      inert = () => { let C = PH.C; C.inertia.set(480, 1650, 1500); C.invInertia.set(1 / 480, 1 / 1650, 1 / 1500); C.fixedRotation = !1; C.updateSolveMassProperties(); C.updateInertiaWorld(!0); },
      cq = () => { let q = PH.C.quaternion; return OQ.clone().set(q.x, q.y, q.z, q.w); },
      note = (v0, dep) => { let k = Math.round(v0 * 3.6); if (k > 3) { PH.last = `Удар ${k} км/год` + (dep > 0.02 ? `, вм'ятина ${Math.round(dep * 100)} см` : ""); PH.el?.isConnected && (PH.el.textContent = PH.last); } },
      carHome = (y0 = 0, x0 = 0, tilt = null) => {
        let C = PH.C; C.position.set((PC0.x + x0) / 10, (PC0.y + y0 + (x.tyre - 1) * WR) / 10, 0); C.quaternion.set(0, 0, 0, 1); tilt && C.quaternion.setFromEuler(tilt[0], tilt[1], tilt[2]); C.velocity.setZero(); C.angularVelocity.setZero(); C.force.setZero(); C.torque.setZero(); PH.d = [0, 0, 0, 0]; PH.quiet = 9; PH.peak = 0;
      },
      /* сили на кузов за один крок */
      R9 = M(), V9 = M(), F9 = M(), N9 = M(), Q9 = kq(), Q8 = kq(), TQ = M(), FF = M(),
      carStep = (h) => {
        let C = PH.C, p0 = C.position, v0 = C.velocity, w0 = C.angularVelocity, q0 = C.quaternion;
        Q9.set(q0.x, q0.y, q0.z, q0.w); Q8.copy(Q9).invert(); FF.set(0, 0, 0); TQ.set(0, 0, 0);
        let push = (r0, f) => { FF.add(f); TQ.x += r0.y * f.z - r0.z * f.y; TQ.y += r0.z * f.x - r0.x * f.z; TQ.z += r0.x * f.y - r0.y * f.x; };
        let vat = (r0, o) => o.set(v0.x + w0.y * r0.z - w0.z * r0.y, v0.y + w0.z * r0.x - w0.x * r0.z, v0.z + w0.x * r0.y - w0.y * r0.x);
        let upy = 1 - 2 * (q0.x * q0.x + q0.z * q0.z), WL = PH.wall, hits = 0, vmax = 0, soft = 0;
        /* колеса */
        for (let k = 0; k < 4; k++) {
          if (PH.lost[k]) { PH.d[k] = 0; PH.air[k] = 9; continue; }
          defAt(OW[k][0], 3.48, OW[k][1], SV);
          R9.set((OW[k][0] + SV.x - PC0.x) / 10, (3.48 + SV.y - PC0.y) / 10, (OW[k][1] + SV.z) / 10).applyQuaternion(Q9);
          let hy = p0.y + R9.y, rr = (WR * x.tyre) / 10, dd = upy > 0.25 ? ((G1 + rr - hy) / upy) * 10 : -9, od = PH.d[k];
          if (dd < DNB) { PH.air[k] = DNB - dd; PH.d[k] = Math.max(DNB, od - 9 * h * 10); }
          else {
            PH.air[k] = 0; let vd = li((dd - od) / h, -60, 60); PH.d[k] = Math.min(dd, UPB + 0.08);
            let f = Math.max(0, 22 * (dd + 1.114) + (vd > 0 ? 1.5 : 2.6) * vd + (dd > 0.45 ? 150 * (dd - 0.45) : 0)) * PM * 0.1 * (dd > 0.1 && vd < -1 ? us(0.6, 0.13, li((-vd - 1) / 12)) : 1); f = Math.min(f, 95e3);
            R9.y -= rr; vat(R9, V9); let fx = M(1, 0, 0).applyQuaternion(Q9); fx.y = 0; fx.normalize(); let sz = V9.x * -fx.z + V9.z * fx.x, sx0 = V9.x * fx.x + V9.z * fx.z, mu = 0.8 * f, fl = li((-sz * PM) / (h * 14), -mu, mu), fr = li((-sx0 * PM) / (h * 14), -mu * PH.brake, mu * PH.brake);
            F9.set(fx.x * fr - fx.z * fl, f, fx.z * fr + fx.x * fl); push(R9, F9); PH.rol[k] = -sx0;
          }
        }
        /* кузов об землю й стіну */
        let one = (i0, s0, lim, kk, plastic) => {
          let px = p0.x + R9.x, py = p0.y + R9.y, pz = p0.z + R9.z;
          for (let ob = 0; ob < 2; ob++) {
            let dep = 0, mu = 0.55;
            if (!ob) { dep = G1 - py; if (dep <= 0) continue; N9.set(0, 1, 0); }
            else {
              if (!WL || Math.abs(pz) > WL.z || py > WL.y || px > WL.x || px < WL.x - 1.4) continue;
              let front = p0.x > WL.x - 0.7, d1 = front ? WL.x - px : px - (WL.x - 1.4), d2 = WL.y - py; mu = 0.4;
              if (d2 < 0.12 && d2 < d1) { dep = d2; N9.set(0, 1, 0); } else { dep = d1; N9.set(front ? 1 : -1, 0, 0); }
            }
            vat(R9, V9); let vn0 = -V9.dot(N9), f = kk * dep + 3500 * vn0; hits++; vn0 > vmax && (vmax = vn0); vn0 < 0 && (f *= plastic === 1 ? 0.25 : 0.4);
            if (f <= 0) continue;
            if (f > lim) {
              if (plastic) { let ex = Math.min((f - lim) / kk, Math.max(0, vn0) * h * 1.02 + 0.0015, dep); if (ex > 0) { SW.copy(N9).applyQuaternion(Q8); splat(s0, SW, ex * 10, 2.5); PH.max = Math.max(PH.max, defAt(s0.x, s0.y, s0.z, SV).length()); } }
              f = lim;
            }
            F9.copy(V9).addScaledVector(N9, vn0); let vt0 = F9.length(); F9.multiplyScalar((-mu * f) / (vt0 + 0.12)).addScaledVector(N9, f); push(R9, F9);
            vt0 > 2.5 && f > 3e3 && Math.random() < 0.02 && spark(px, py, pz, V9);
          }
        };
        let nr = 3.4 + 1; if (p0.y < G1 + nr || WL) for (let i0 = 0; i0 < PH.pts.length; i0++) { let q = PH.pts[i0]; defAt(q.s.x, q.s.y, q.s.z, q.d); let hard = 1 + q.d.length() / 1.8; R9.copy(q.s).add(q.d).sub(PC0).multiplyScalar(0.1).applyQuaternion(Q9); one(i0, q.s, q.F * Math.min(hard, 6), 1.3e6, !0); }
        /* гума шин: стіна, а земля лише коли машина перекинута */
        for (let k = 0; k < 4; k++) if (!PH.lost[k]) for (let a = 0; a < 10; a++) for (let b0 = 0; b0 < 2; b0++) {
          let t = (a / 10) * 2 * Math.PI; defAt(OW[k][0], 3.48, OW[k][1], SV); SU.set(OW[k][0], 3.48, OW[k][1]);
          R9.set(OW[k][0] + SV.x + 3.6 * Math.cos(t) - PC0.x, 3.48 + SV.y + PH.d[k] + 3.6 * Math.sin(t) - PC0.y, OW[k][1] + SV.z + (b0 ? 1 : -1)).multiplyScalar(0.1).applyQuaternion(Q9);
          if (upy > 0.35 && p0.y + R9.y < G1 + 0.05 && !(WL && p0.x + R9.x < WL.x)) continue;
          one(-1, SU.clone(), 26e3, 2.2e5, 1);
        }
        /* рука */
        if (PH.grab && PH.grab.b === C) grabF(PH.grab, C, h, R9);
        C.force.x += FF.x; C.force.y += FF.y; C.force.z += FF.z; C.torque.x += TQ.x; C.torque.y += TQ.y; C.torque.z += TQ.z;
        /* межі майданчика */
        Math.abs(p0.z) > 5.6 && (C.force.z -= Math.sign(p0.z) * (Math.abs(p0.z) - 5.6) * PM * 30 + v0.z * PM * 2); p0.x > 26 && (C.force.x -= (p0.x - 26) * PM * 20 + v0.x * PM * 2); p0.x < -9 && (C.force.x -= (p0.x + 9) * PM * 20 + v0.x * PM * 2);
        if (hits) { if (PH.quiet > 0.35 && vmax > 1.5) { PH.peak = vmax; PH.m0 = PH.max; boom(vmax); PH.auto && vmax > 5 && (PH.sl = 1.5); vmax > 3 && (PH.brake = 0.6); } PH.quiet = 0; } else PH.quiet += h;
      },
      grabF = (G0, B1, h, o) => {
        let q = B1.quaternion; o.copy(G0.l).applyQuaternion(Q9.set(q.x, q.y, q.z, q.w));
        let w0 = B1.angularVelocity, v0 = B1.velocity, m = B1.mass, vx = v0.x + w0.y * o.z - w0.z * o.y, vy = v0.y + w0.z * o.x - w0.x * o.z, vz = v0.z + w0.x * o.y - w0.y * o.x, k = 120, c = 13;
        F9.set((G0.t.x - B1.position.x - o.x) * k - vx * c, (G0.t.y - B1.position.y - o.y) * k - vy * c + 9.81, (G0.t.z - B1.position.z - o.z) * k - vz * c).multiplyScalar(m); let L1 = F9.length(), mx = m * 90; L1 > mx && F9.multiplyScalar(mx / L1);
        B1.force.x += F9.x; B1.force.y += F9.y; B1.force.z += F9.z; B1.torque.x += o.y * F9.z - o.z * F9.y; B1.torque.y += o.z * F9.x - o.x * F9.z; B1.torque.z += o.x * F9.y - o.y * F9.x;
        let d0 = 1 - 2.2 * h; w0.x *= d0; w0.y *= d0; w0.z *= d0; B1.wakeUp();
      },
      /* ----- відрив деталей і скло ----- */
      detach = (D0, kick) => {
        if (PH.det.some((q) => q.D0 === D0)) return;
        let list = g.filter((P) => D0.re.test(P.id) && !P.gd); if (!list.length) return;
        let lo = M(1e9, 1e9, 1e9), hi = M(-1e9, -1e9, -1e9);
        for (let P of list) {
          let sh = M(); P.rg ? defAt(P.rg.x, P.rg.y, P.rg.z, sh) : 0;
          if (P.bend) { let a = P.mesh.geometry.attributes.position; P.bk = a.array.slice(); for (let k = 0; k < a.array.length; k += 3) { defAt(a.array[k] + P.p0.x, a.array[k + 1] + P.p0.y, a.array[k + 2] + P.p0.z, SV); a.array[k] += SV.x; a.array[k + 1] += SV.y; a.array[k + 2] += SV.z; } a.needsUpdate = !0; P.u.uDf.value = 0; P.mesh.geometry.boundingSphere = null; P.gs = M(); }
          else P.gs = sh;
          P.mesh.geometry.computeBoundingBox(); let q = P.mesh.geometry.boundingBox; lo.min(q.min.clone().add(P.p0).add(P.gs)); hi.max(q.max.clone().add(P.p0).add(P.gs)); P.gd = D0;
        }
        let c = lo.clone().add(hi).multiplyScalar(0.5), he = hi.sub(lo).multiplyScalar(0.05), q0 = cq(), W1 = c.clone().sub(PC0).multiplyScalar(0.1).applyQuaternion(q0), C = PH.C;
        let sph = D0.w != null || D0.n === "spare", B1 = new CN.Body({ mass: D0.m, collisionFilterGroup: 8, collisionFilterMask: 6, linearDamping: 0.03, angularDamping: 0.12 });
        if (sph) { let cy = new CN.Cylinder(Math.max(he.x, he.y) * 0.98, Math.max(he.x, he.y) * 0.98, D0.n === "spare" ? he.x * 1.7 : he.z * 1.8, 18), qr = new CN.Quaternion(); D0.n === "spare" ? qr.setFromEuler(0, 0, Math.PI / 2) : qr.setFromEuler(Math.PI / 2, 0, 0); D0.n === "spare" && (cy = new CN.Cylinder(he.y * 0.98, he.y * 0.98, he.x * 1.7, 18)); B1.addShape(cy, new CN.Vec3(), qr); }
        else B1.addShape(new CN.Box(new CN.Vec3(Math.max(0.02, he.x * 0.92), Math.max(0.02, he.y * 0.92), Math.max(0.02, he.z * 0.92))));
        B1.position.set(C.position.x + W1.x, Math.max(G1 + 0.05, C.position.y + W1.y), C.position.z + W1.z); B1.quaternion.copy(C.quaternion);
        C.getVelocityAtWorldPoint(B1.position, B1.velocity); let n0 = W1.normalize(); B1.velocity.x += n0.x * 1.6 + (Math.random() - 0.5) * 1.4; B1.velocity.y += 1.2 + Math.random() * 1.6; B1.velocity.z += n0.z * 2 + (Math.random() - 0.5) * 1.6; B1.angularVelocity.set((Math.random() - 0.5) * 7, (Math.random() - 0.5) * 7, (Math.random() - 0.5) * 7); kick && B1.velocity.vadd(kick, B1.velocity);
        PH.W.addBody(B1); let Gd = new hr(); i.add(Gd); for (let P of list) Gd.add(P.mesh);
        PH.det.push({ D0, B1, Gd, c, list }); D0.w != null && (PH.lost[D0.w] = 1);
      },
      attach = (q) => { for (let P of q.list) { CAR.add(P.mesh); P.gd = null; if (P.bk) { let a = P.mesh.geometry.attributes.position; a.array.set(P.bk); a.needsUpdate = !0; P.bk = null; P.u.uDf.value = 1; P.mesh.geometry.boundingSphere = null; P.mesh.geometry.computeBoundingBox(); } P.mesh.quaternion.identity(); } i.remove(q.Gd); },
      smash = (G0, at) => {
        let P = p[G0[0]]; if (!P || P.brk) return; P.brk = 1; PH.broken.push(G0[0]);
        if (G0[3]) { let q = at || M(...G0[1]); P.u.uCrk.value.set(q.x - P.p0.x, q.y - P.p0.y, q.z - P.p0.z, 1); }
        else { P.gone = 1; for (let k of GLX[G0[0]] || []) p[k] && (p[k].gone = 1); shards(P); }
        clink();
      },
      checkDamage = () => {
        for (let D0 of DETS) if (defAt(...D0.a, SV).length() > D0.th) detach(D0);
        for (let G0 of GLS) if (defAt(...G0[1], SV).length() > G0[2]) smash(G0);
      },
      /* ----- один кадр ----- */
      phTick = (dt) => {
        PH.t += dt;
        if (PH.restT >= 0) return restoreTick(dt);
        PH.sl > 0 && (PH.sl -= dt);
        let ts = PH.slow < 1 ? PH.slow : PH.sl > 0 ? us(1, 0.16, Ia(li(PH.sl / 0.5))) : 1; PH.ts = us(PH.ts, ts, ts < PH.ts ? 1 : Math.min(1, dt * 6));
        let T1 = dt * PH.ts, n0 = Math.max(1, Math.ceil(T1 * 420)), h = T1 / n0;
        PH.rol ||= [0, 0, 0, 0];
        for (let k = 0; k < n0; k++) {
          carStep(h);
          if (PH.grab && PH.grab.b !== PH.C) grabF(PH.grab, PH.grab.b, h, R9);
          PH.W.step(h);
          for (let q of PH.q.splice(0)) { q[1].normalize(); splat(q[0], q[1], q[2], q[3]); PH.max = Math.max(PH.max, defAt(q[0].x, q[0].y, q[0].z, SV).length()); }
          if (PH.q.g) { let [b0, e0, r0] = PH.q.g; PH.q.g = null; for (let G0 of GLS) { let P = p[G0[0]]; if (!P || P.brk) continue; let q = P.bb, c = M(li(b0.x, q.min.x + P.p0.x, q.max.x + P.p0.x), li(b0.y, q.min.y + P.p0.y, q.max.y + P.p0.y), li(b0.z, q.min.z + P.p0.z, q.max.z + P.p0.z)); c.distanceTo(b0) < r0 + 1.6 && e0 > 4 && smash(G0, b0); } for (let D0 of DETS) if (D0.w == null && e0 > 9 * Math.sqrt(D0.th + 0.3) && M(...D0.a).distanceTo(b0) < r0 + 3.2) detach(D0); }
        }
        if (PH.C.position.y !== PH.C.position.y) { carHome(); }
        if (PH.dirty) { PH.dirty = !1; PH.tex.needsUpdate = !0; DEF.uDs.value = 1; checkDamage(); }
        if (PH.peak && PH.quiet < 0.01 && Math.abs(PH.C.velocity.x) + Math.abs(PH.C.velocity.y) + Math.abs(PH.C.velocity.z) < PH.peak * 0.4) { note(PH.peak, Math.max(0, PH.max - (PH.m0 || 0)) / 10); PH.peak = 0; }
        let da = ((PH.rol[2] || 0) * T1 * 10) / WR / 0.19; FX.ar = (FX.ar || 0) + da; FX.af = (FX.af || 0) + da; FX.aw = (FX.aw || 0) + da;
        for (let q of [...PH.items]) { let c = q.B.position; if (Math.abs(c.z) > 9 || c.x > 34 || c.x < -20 || c.y < -3) dropItem(q); }
        fxTick(T1);
      },
      phPose = () => {
        let C = PH.C, c = C.position, q = C.quaternion;
        CAR.quaternion.set(q.x, q.y, q.z, q.w); CAR.position.set(-PC0.x, -PC0.y, 0).applyQuaternion(CAR.quaternion); CAR.position.x += c.x * 10; CAR.position.y += c.y * 10; CAR.position.z += c.z * 10;
        if (PH.restT >= 0) { let k = Ia(PH.restT); CAR.position.lerpVectors(PH.r0.p, OT.set(0, (x.tyre - 1) * WR, 0), k); CAR.quaternion.copy(PH.r0.q).slerp(Q9.identity(), k); CAR.position.y += Math.sin(k * Math.PI) * 4; }
        for (let e of PH.det) { let b0 = e.B1.position, q1 = e.B1.quaternion; e.Gd.quaternion.set(q1.x, q1.y, q1.z, q1.w); e.Gd.position.copy(e.c).negate().applyQuaternion(e.Gd.quaternion); e.Gd.position.x += b0.x * 10; e.Gd.position.y += b0.y * 10; e.Gd.position.z += b0.z * 10; if (PH.restT >= 0) { let k = Ia(li(PH.restT * 1.15)); e.Gd.position.lerp(CAR.position, k); e.Gd.quaternion.slerp(CAR.quaternion, k); } }
        for (let e of PH.items) { e.M.position.set(e.B.position.x * 10, e.B.position.y * 10, e.B.position.z * 10); e.M.quaternion.set(e.B.quaternion.x, e.B.quaternion.y, e.B.quaternion.z, e.B.quaternion.w); }
        for (let P of g) if (P.rg && !P.gd) { P.gs ||= M(); defAt(P.rg.x, P.rg.y, P.rg.z, P.gs).multiplyScalar(DEF.uDs.value); }
      },
      phPart = (P, pos) => { P.gs && P.rg && pos.add(P.gs); if (P.gd && P.ot) { pos.copy(P.p0).add(P.gs); P.mesh.quaternion.identity(); } },
      /* ----- відновлення ----- */
      restore = (then) => {
        if (PH.restT >= 0) return;
        PH.grab = null; PH.r0 = { p: CAR.position.clone(), q: CAR.quaternion.clone() }; PH.restT = 0; PH.then = then; PH.C.velocity.setZero(); PH.C.angularVelocity.setZero();
        for (let q of [...PH.items]) dropItem(q);
      },
      restoreTick = (dt) => {
        PH.restT = Math.min(1, PH.restT + dt / (Hi === 1 ? 1.15 : 0.01)); DEF.uDs.value = PH.max > 0 ? 1 - Ia(PH.restT) : 0; fxTick(dt);
        for (let k = 0; k < 4; k++) PH.d[k] *= 0.9;
        if (PH.restT >= 1) { wipe(); let f = PH.then; PH.then = null; f && f(); }
      },
      wipe = () => {
        PH.restT = -1; for (let q of PH.det) { attach(q); PH.W.removeBody(q.B1); } PH.det = []; LD.fill(0); PH.tex.needsUpdate = !0; DEF.uDs.value = 0; PH.max = 0; PH.lost = [0, 0, 0, 0]; PH.sl = 0; PH.ts = 1;
        for (let k of PH.broken) { let P = p[k]; P.brk = 0; P.gone = 0; P.u.uCrk.value.w = 0; for (let q of GLX[k] || []) p[q] && (p[q].gone = 0); } PH.broken = [];
        for (let P of g) P.gs && P.gs.set(0, 0, 0);
        PH.brake = 0.02; carHome(); setWall(0);
      },
      dropItem = (q) => { PH.W.removeBody(q.B); i.remove(q.M); PH.items = PH.items.filter((e) => e !== q); };
