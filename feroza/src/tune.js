    /* ===== Примірка: диски, шини, ліфт, бампери, кольори =====
       Кріплення F300: 5x139,7, отвір 108, різьба M12x1.5. Площина прилягання диска лишається на маточині, решту дає виліт ET. */
    let ZM = 6.64, RB0 = 1.905, TK = 740 / 733, TW0 = 2.46, IN = 0.254,
      FACT = 689, /* діаметр заводської шини 195 R15, мм */
      WHS = [
        { k: "15x6", D: 15, W: 6, ET: 19, n: "заводський" }, { k: "15x7", D: 15, W: 7, ET: 0, n: "стоїть зараз" }, { k: "15x8", D: 15, W: 8, ET: -19 }, { k: "15x10", D: 15, W: 10, ET: -44 },
        { k: "16x7", D: 16, W: 7, ET: 10 }, { k: "16x8", D: 16, W: 8, ET: 0 }, { k: "17x7", D: 17, W: 7, ET: 15 }, { k: "17x8", D: 17, W: 8, ET: 0 }, { k: "18x8", D: 18, W: 8, ET: 0 }, { k: "20x9", D: 20, W: 9, ET: 0 },
      ],
      TYS = { 15: [["195 R15", 689, 198], ["215/75 R15", 703, 216], ["235/75 R15", 733, 246], ["30x9.5 R15", 750, 240], ["31x10.5 R15", 775, 267], ["32x11.5 R15", 805, 290], ["33x12.5 R15", 826, 315]], 16: [["235/65 R16", 712, 240], ["225/75 R16", 744, 223], ["245/75 R16", 774, 248], ["265/75 R16", 804, 267], ["285/75 R16", 834, 285]], 17: [["235/60 R17", 714, 240], ["235/65 R17", 738, 240], ["245/70 R17", 775, 248], ["265/70 R17", 803, 272], ["285/70 R17", 831, 292]], 18: [["235/60 R18", 739, 240], ["265/60 R18", 775, 272], ["275/65 R18", 815, 279]], 20: [["245/50 R20", 753, 253], ["275/55 R20", 811, 284]] },
      DSN = { now: "Твій чорний", soft: "Круглі отвори", dhole: "D-отвори", five: "П'ять спиць", slot: "Овальні щілини", ten: "Десять спиць" },
      RFIN = { chrome: ["Хром", "rimchrome"], silver: ["Срібло", "rimsilver"], black: ["Чорний", "rim"], own: ["Свій", "rimsilver"] },
      TU = { lift: 0, blift: 0, ds: "now", wh: "15x7", ty: 2, fin: "chrome", rimc: "#b8bcc2", paint: "", gloss: "own", fb: "now", kg: "", rb: "now", bfin: "chrome", bc: "#c8162b", slider: 0, snorkel: 0, rack: 0, lamps: 0, stripes: 1, dirt: 1, night: 0 }, TU0 = { ...TU },
      BFRAME = new Set(["frame", "engine", "head", "crank", "clutch", "gearbox", "transfer", "propshafts", "timing", "lube", "intake", "exhaust", "electrics", "fuel", "front_axle", "front_hub", "front_susp", "rear_axle", "rear_susp", "wheels", "steering", "bumper_front", "cooling"]),
      LIFTB = (P) => (P.tune === "slider" ? 1 : /^(bumper_rear|towball|tune_rb|steering_column|steering_shaft)/.test(P.id) ? 0 : BFRAME.has(P.m.id) ? 0 : 1),
      whOf = (q = TU) => WHS.find((e) => e.k === q.wh), tyOf = (q = TU) => TYS[whOf(q).D][Math.min(q.ty, TYS[whOf(q).D].length - 1)],
      SIDES = ["FL", "FR", "RL", "RR", "SP"],
      axm = { L: (a, b0, t) => [a, b0, t], R: (a, b0, t) => [a, b0, -t], S: (a, b0, t) => [t, b0, -a] }, axi = { L: (X0, Y0, Z0) => [X0, Y0, Z0], R: (X0, Y0, Z0) => [X0, Y0, -Z0], S: (X0, Y0, Z0) => [-Z0, Y0, X0] },
      sdK = (s) => (s === "SP" ? "S" : s[1]),
      /* ----- геометрія диска: обід точений, середина з вікнами заданої форми ----- */
      SHP = {
        soft: { n: 8, win: (R0) => ({ m: 1.0 + (R0 - 1.0) * 0.56, h: (R0 - 1.0) * 0.27, a: (r0) => ((R0 - 1.0) * 0.3) / r0, p: 2 }), z: (u) => 0.07 + 0.3 * Math.sin(Math.min(1, u * 1.15) * Math.PI) * (u < 0.87 ? 1 : 1) - 0.1 * u, th: 0.05, lip: 0.05 },
        dhole: { n: 8, win: (R0) => ({ m: 1.02 + (R0 - 1.02) * 0.54, h: (R0 - 1.02) * 0.34, a: (r0) => Math.PI / 8 - 0.17 / r0, p: 3.4 }), z: (u) => 0.07 + 0.36 * Math.sin(Math.min(1, u * 1.1) * Math.PI) - 0.08 * u, th: 0.05, lip: 0.055 },
        five: { n: 5, win: (R0) => ({ m: 1.0 + (R0 - 1.0) * 0.56, h: (R0 - 1.0) * 0.4, a: (r0) => Math.PI / 5 - (0.3 + 0.1 * (r0 - 1)) / r0, p: 4 }), z: (u) => 0.16 + 0.42 * u * u * 0.9 + 0.06 * u, th: 0.3, lip: 0.09 },
        slot: { n: 5, win: (R0) => ({ m: 1.0 + (R0 - 1.0) * 0.55, h: (R0 - 1.0) * 0.27, a: (r0) => 0.43, p: 2.6 }), z: (u) => 0.12 + 0.34 * u, th: 0.24, lip: 0.1 },
        ten: { n: 10, win: (R0) => ({ m: 1.0 + (R0 - 1.0) * 0.52, h: (R0 - 1.0) * 0.44, a: (r0) => Math.PI / 10 - (0.105 + 0.03 * (r0 - 1)) / r0, p: 4.5 }), z: (u) => 0.14 + 0.5 * u * u, th: 0.2, lip: 0.05 },
      },
      rimGeo = (kind, w) => {
        let S = SHP[kind], Rb = (w.D * IN) / 2, hw = (w.W * IN) / 2, c0 = ZM - 6.625 - w.ET / 100, e0 = w.ET / 100, P0 = [], C0 = [], I0 = [], V0 = (r0, a, t, ao) => { P0.push(r0 * Math.cos(a), r0 * Math.sin(a), t); C0.push(ao, 12, 225, 255); return P0.length / 3 - 1; };
        let ring = (pr, n0, ao) => { let o = P0.length / 3, m0 = pr.length; for (let j = 0; j <= n0; j++) for (let k = 0; k < m0; k++) V0(pr[k][0], (j / n0) * 2 * Math.PI, c0 + pr[k][1], ao(k)); for (let j = 0; j < n0; j++) for (let k = 0; k < m0 - 1; k++) { let a = o + j * m0 + k; I0.push(a, a + 1, a + m0, a + 1, a + m0 + 1, a + m0); } };
        let Rf = Rb + 0.175, bd = Rb - 0.25, dp = kind === "five" || kind === "ten" || kind === "slot" ? 0.1 : 0.07;
        /* видима сторона обода: губа, полиця, рівчак, задня полиця */
        let rnd2 = (pts) => { let o = [pts[0]]; for (let k = 1; k < pts.length - 1; k++) { let [a, b0, c] = [pts[k - 1], pts[k], pts[k + 1]], l1 = Math.hypot(a[0] - b0[0], a[1] - b0[1]), l2 = Math.hypot(c[0] - b0[0], c[1] - b0[1]), q = Math.min(0.045, l1 * 0.4, l2 * 0.4); for (let s = 0; s <= 3; s++) { let t = s / 3, p1 = [b0[0] + ((a[0] - b0[0]) * q) / l1, b0[1] + ((a[1] - b0[1]) * q) / l1], p2 = [b0[0] + ((c[0] - b0[0]) * q) / l2, b0[1] + ((c[1] - b0[1]) * q) / l2]; o.push([0, 1].map((d0) => (1 - t) * (1 - t) * p1[d0] + 2 * t * (1 - t) * b0[d0] + t * t * p2[d0])); } } o.push(pts.at(-1)); return o; };
        let seat = e0 + S.z(1); ring(rnd2([[Rf - 0.02, hw - 0.03], [Rf + 0.015, hw + 0.06], [Rf - 0.045, hw + 0.115], [Rf - 0.12, hw + 0.05], [Rb - 0.06, hw - 0.16], [Rb - dp, Math.min(hw - 0.2, Math.max(seat + 0.1, hw * 0.4))], [Rb - dp - 0.03, Math.max(-hw * 0.42, Math.min(hw * 0.1, seat - 0.55))], [bd, Math.max(-hw * 0.52, Math.min(-0.05, seat - 0.72))], [bd, -hw * 0.6], [Rb - 0.1, -hw * 0.78], [Rb - 0.08, -hw + 0.03], [Rf - 0.02, -hw - 0.05], [Rf, -hw + 0.02]]), 72, (k) => (k < 24 ? 236 : 150));
        ring([[Rf - 0.02, hw - 0.03], [Rb + 0.0, hw - 0.12], [Rb - 0.02, hw * 0.45], [bd + 0.06, 0.0], [bd + 0.06, -hw * 0.45], [Rb, -hw * 0.68], [Rb, -hw + 0.06], [Rf, -hw + 0.02]].reverse(), 72, () => 120);
        /* середина */
        let Ro = Rb - dp - 0.015, W0 = S.win(Ro), n0 = S.n, NA = 56, NS = 8, zf = (r0) => { let u = li((r0 - 0.98) / (Ro - 0.98)); return c0 + e0 + (r0 < 0.98 ? 0.075 + (S.z(0) - 0.075) * Ia(li((r0 - 0.86) / 0.12)) : S.z(u)); };
        let ri = 0.98, face = (back) => { for (let s = 0; s < n0; s++) { let am = ((s + 0.5) / n0) * 2 * Math.PI, o = P0.length / 3; for (let j = 0; j <= NA; j++) { let f = (j / NA) * 2 * Math.PI, cu = Math.cos(f), sv = Math.sin(f), q = Math.pow(Math.pow(Math.abs(cu), W0.p) + Math.pow(Math.abs(sv), W0.p), -1 / W0.p), g0 = 1 / Math.max(Math.abs(cu), Math.abs(sv)); for (let k = 0; k <= NS; k++) { let t = k / NS, tt = t * t * 0.45 + t * 0.55, r1 = W0.m + W0.h * q * cu, r2 = us(ri, Ro, (g0 * cu + 1) / 2), r0 = us(r1, r2, tt), a = us(W0.a(r1) * q * sv, (g0 * sv * Math.PI) / n0, tt), dz = k === 0 ? S.lip : k === 1 ? S.lip * 0.18 : 0; V0(r0, am + a, back ? zf(r0) - S.th : zf(r0) - dz, back ? 110 : 238); } } for (let j = 0; j < NA; j++) for (let k = 0; k < NS; k++) { let a = o + j * (NS + 1) + k, b0 = a + NS + 1; back ? I0.push(a, b0, a + 1, a + 1, b0, b0 + 1) : I0.push(a, a + 1, b0, a + 1, b0 + 1, b0); } } };
        face(0); face(1);
        /* стінка вікна */
        for (let s = 0; s < n0; s++) { let am = ((s + 0.5) / n0) * 2 * Math.PI, o = P0.length / 3; for (let j = 0; j <= NA; j++) { let f = (j / NA) * 2 * Math.PI, cu = Math.cos(f), sv = Math.sin(f), q = Math.pow(Math.pow(Math.abs(cu), W0.p) + Math.pow(Math.abs(sv), W0.p), -1 / W0.p), r1 = W0.m + W0.h * q * cu, a = W0.a(r1) * q * sv; V0(r1, am + a, zf(r1) - S.lip, 200); V0(r1, am + a, zf(r1) - S.th, 130); } for (let j = 0; j < NA; j++) { let a = o + j * 2; I0.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); } }
        /* площина під гайки й отвір під маточину */
        ring([[0.545, zf(0.6) - c0 - 0.075], [0.545, zf(0.6) - c0 - 0.02], [0.565, zf(0.6) - c0], [0.7, zf(0.7) - c0], [0.86, zf(0.86) - c0], [0.9, zf(0.9) - c0], [0.94, zf(0.94) - c0], [0.98, zf(0.98) - c0]], 72, () => 236);
        return { P0, C0, I0 };
      },
      putGeo = (P, D0, s) => {
        let k = sdK(s), po = new Float32Array(D0.P0.length), ix = D0.I0.slice(), nb = 0;
        for (let q = 0; q < po.length; q += 3) po.set(axm[k](D0.P0[q], D0.P0[q + 1], D0.P0[q + 2]), q);
        let G0 = new On(); G0.setAttribute("position", new qe(po, 3)); G0.setIndex(new qe(new Uint32Array(ix), 1)); G0.computeVertexNormals();
        /* лицьова сторона назовні: перевіряємо за площиною гайок */
        let nn = G0.attributes.normal.array, ref = axm[k](0, 0, 1), e1 = nn.length - 9 * 8 * 3, sg = 0; for (let q = nn.length - 3 * 4; q < nn.length; q += 3) sg += nn[q] * ref[0] + nn[q + 1] * ref[1] + nn[q + 2] * ref[2];
        let fl = sg < 0 ? -1 : 1; if (fl < 0) { let a = G0.index.array; for (let q = 0; q < a.length; q += 3) { let t = a[q + 1]; a[q + 1] = a[q + 2]; a[q + 2] = t; } }
        let n8 = new Int8Array((nn.length / 3) * 4); for (let q = 0; q < nn.length / 3; q++) for (let d0 = 0; d0 < 3; d0++) n8[q * 4 + d0] = Math.round(nn[q * 3 + d0] * fl * 127);
        G0.setAttribute("normal", new qe(n8, 4, !0)); G0.setAttribute("aAO", new qe(new Uint8Array(D0.C0), 4, !0)); G0.computeBoundingBox();
        P.g0 ||= P.mesh.geometry; let old = P.mesh.geometry; P.mesh.geometry = G0; P.xm && (P.xm.geometry = G0); P.bb = G0.boundingBox; old !== P.g0 && old.dispose();
      },
      setMat = (P, k) => {
        if (P.mkk === k) return; P.mts ||= { [P.mk]: P.mesh.material }; let old = P.u, M0 = (P.mts[k] ||= w1(k, m)), u = M0.userData.u; for (let q of ["uP0", "uDk", "uDf", "uCrk"]) u[q].value = old[q].value; for (let q of ["uFade", "uHover", "uOpen"]) u[q].value = old[q].value; P.u = u; P.ga = M0.userData.a; P.mesh.material = M0; P.mkk = k; P.c0 = null;
      },
      /* шина: той самий протектор, інші посадковий діаметр, ширина й виліт */
      tyreGeo = (P, s, w, ty) => {
        let a = P.mesh.geometry.attributes.position; P.o0 ||= a.array.slice(); let o = P.o0, n0 = a.array, k = sdK(s), Rb = (w.D * IN) / 2, R1 = (ty[1] * TK) / 200, ks = ty[2] / 100 / TW0, dz = ZM - 6.625 - w.ET / 100, kr = (R1 - Rb) / (WR - RB0);
        /* літери стоять окремою деталлю з іншим центром по осі */
        let zc = k === "S" ? P.p0.x - SPX : (Math.abs(P.p0.z) - 6.625);
        for (let q = 0; q < o.length; q += 3) { let [u, v0, t] = axi[k](o[q], o[q + 1], o[q + 2]); v0 += P.p0.y - (k === "S" ? SPY : 3.48); let r0 = Math.hypot(u, v0) || 1e-6, r2 = Rb + (r0 - RB0) * kr, f = r2 / r0, t2 = (t + zc) * ks + dz - zc; n0.set(axm[k](u * f, v0 * f - (P.p0.y - (k === "S" ? SPY : 3.48)), t2), q); }
        a.needsUpdate = !0; P.mesh.geometry.boundingSphere = null; P.mesh.geometry.computeBoundingBox(); P.bb = P.mesh.geometry.boundingBox;
      },
      SPX = 0, SPY = 0,
      setWheels = () => {
        let w = whOf(), ty = tyOf(); SPX = p.tyre_SP.p0.x; SPY = p.tyre_SP.p0.y;
        let same = TU.wh === "15x7" && TU.ty === 2, D0 = TU.ds !== "now" ? rimGeo(TU.ds, w) : null;
        for (let s of SIDES) {
          let R2 = p["rim_" + s]; if (!R2) continue;
          for (let k of ["tyre_", "tyre_letters_"]) { let P = p[k + s]; P && (P.o0 || !same) && tyreGeo(P, s, w, ty); }
          if (D0) putGeo(R2, D0, s);
          else { if (R2.g0) { R2.mesh.geometry = R2.g0; R2.xm && (R2.xm.geometry = R2.g0); R2.bb = R2.g0.boundingBox; } let sm = TU.wh === "15x7"; if (!sm || R2.o0) { let a = R2.mesh.geometry.attributes.position; R2.o0 ||= a.array.slice(); let k = sdK(s), Rb = (w.D * IN) / 2, kw = w.W / 7, dz = ZM - 6.625 - w.ET / 100; for (let q = 0; q < R2.o0.length; q += 3) { let [u, v0, t] = axi[k](R2.o0[q], R2.o0[q + 1], R2.o0[q + 2]), r0 = Math.hypot(u, v0) || 1e-6, e1 = Ia(li((r0 - 1.05) / 0.6)), f = (r0 + (Rb - RB0) * e1) / r0; a.array.set(axm[k](u * f, v0 * f, us(t, t * kw + dz, e1)), q); } a.needsUpdate = !0; R2.mesh.geometry.boundingSphere = null; } }
          let fin = TU.ds === "now" && TU.fin === "chrome" && !TU.fset ? "black" : TU.fin; setMat(R2, RFIN[fin][1]); R2.u.uDk.value = TU.ds === "now" && fin === "black" ? 1 : 0.3; tintMat(R2, fin === "own" ? TU.rimc : null);
          let vl = p["wheel_valve_" + s]; vl && (vl.gone = TU.ds !== "now" || TU.wh !== "15x7" ? 1 : 0);
        }
        x.tyre = (ty[1] * TK) / 200 / WR; A++;
      },
      hexc = (h) => new Wt(h),
      tintMat = (P, hex) => { let M0 = P.mesh.material; M0.userData.c0 ||= M0.color.clone(); let c = hex ? hexc(hex) : M0.userData.c0; Qe.to(M0.color, { r: c.r, g: c.g, b: c.b, duration: 0.6 * Hi, onUpdate: () => A++ }); },
      GLOSS = { own: "Як є", gloss: "Глянець", met: "Металік", matt: "Мат" },
      setPaint = () => {
        for (let P of g) if (P.mk === "paint") { tintMat(P, TU.paint || null); let M0 = P.mesh.material; M0.userData.f0 ||= [M0.metalness, M0.roughness, M0.clearcoat, M0.clearcoatRoughness]; let f = { own: M0.userData.f0, gloss: [0.05, 0.42, 1, 0.03], met: [0.72, 0.34, 1, 0.04], matt: [0.12, 0.62, 0.0, 0.5] }[TU.gloss]; [M0.metalness, M0.roughness, M0.clearcoat, M0.clearcoatRoughness] = f; f[2] === 0 && (M0.clearcoat = 0.001); }
        A++;
      },
      setBump = () => { for (let P of g) if (/^tune_(fbtube|kga|kgf|rbtube)$/.test(P.id) || /^tune_(fbangle|slider_[LR])$/.test(P.id)) { let bar = /tube|kg/.test(P.id), k = TU.bfin === "chrome" ? (bar ? "chrome" : "coat") : TU.bfin === "black" ? "coat" : "rimsilver"; setMat(P, k); tintMat(P, TU.bfin === "own" ? TU.bc : null); } A++; },
      VAR = { fb: ["now", "stock", "tube", "angle"], rb: ["now", "stock", "tube"], kg: ["a", "f"] },
      setTu = (k, v0, quiet) => {
        TU[k] = v0; let D1 = 0.9 * Hi, go = (q, t) => x[q] !== t && Qe.to(x, { [q]: t, duration: D1, ease: "power2.inOut", overwrite: "auto" });
        if (k === "wh") { TU.ty = Math.min(TU.ty, TYS[whOf().D].length - 1); }
        if (k === "fin" || k === "rimc") TU.fset = 1; k === "rimc" && (TU.fin = "own"); k === "bc" && (TU.bfin = "own");
        /^(ds|wh|ty|fin|rimc)$/.test(k) && setWheels();
        /^(paint|gloss)$/.test(k) && setPaint(); /^(bfin|bc)$/.test(k) && setBump();
        if (/^(fb|rb|kg)$/.test(k)) { for (let q of VAR[k]) go(k + q, TU[k] === q ? 1 : 0); plateTo(); }
        k === "stripes" && go("stripes", v0 ? 1 : 0);
        k === "dirt" && Qe.to(DEF.uDst, { value: v0, duration: D1, onUpdate: () => A++ });
        /^(lift|blift|rack|lamps|night|slider|snorkel)$/.test(k) && go(k, +v0);
        k === "night" && togJ(JT.light, v0 ? 1 : 0);
        k === "lamps" && v0 && !TU.rack && setTu("rack", 1, 1); k === "rack" && !v0 && TU.lamps && setTu("lamps", 0, 1);
        FITC = null; quiet || E();
      },
      plateTo = () => { let kg = TU.kg, d0 = kg === "a" ? [-0.72, -0.62] : kg === "f" ? [-0.98, -0.1] : TU.fb === "tube" ? [-0.42, -0.95] : TU.fb === "angle" ? [-0.45, -0.55] : [0, 0]; Qe.to(x, { plx: d0[0], plz: d0[1], duration: 0.9 * Hi, overwrite: "auto" }); },
      allTu = (q) => { for (let k in TU0) JSON.stringify(TU[k]) !== JSON.stringify(q[k]) && (TU[k] = q[k]); TU.fset = q.fset; setWheels(); setPaint(); setBump(); for (let k of ["fb", "rb", "kg", "stripes", "dirt", "lift", "blift", "rack", "lamps", "night", "slider", "snorkel"]) setTu(k, TU[k], 1); FITC = null; },
      /* ----- чи стане колесо: точки кузова проти циліндра шини на повному викруті й стиску ----- */
      OBS = null, FITC = null, FITB = null,
      obsInit = () => {
        OBS = { F: [], R: [] };
        for (let P of g) {
          let fr = /^(fender_|mudliner|bumper_steel|sill_|door_outer|door_panel|door_skin|front_panel|inner_fender|frame_rail|stabilizer$|firewall|floor|tune_fb|tune_slider)/.test(P.id), re2 = /^(quarter_|inner_quarter|wheelhouse|frame_rail|leaf1|bumper_rear|sill_|tune_rb|tune_slider)/.test(P.id); if (!fr && !re2 || /_R$/.test(P.id)) continue;
          let a = P.mesh.geometry.attributes.position.array, w = LIFTB(P), pts = [[], []];
          for (let q = 0; q < a.length; q += 3) { let X0 = a[q] + P.p0.x, Y0 = a[q + 1] + P.p0.y, Z0 = a[q + 2] + P.p0.z; if (Z0 < 2.8) continue; fr && Math.abs(X0) < 6.2 && Y0 < 9.6 && pts[0].push(X0, Y0, Z0); re2 && Math.abs(X0 - 21.75) < 6.2 && Y0 < 9.6 && pts[1].push(X0, Y0, Z0); }
          ["F", "R"].forEach((k, n0) => pts[n0].length && OBS[k].push({ P, w, a: new Float32Array(pts[n0]) }));
        }
      },
      hitT = (ax, R1, W1, zc, lift, blift, q) => {
        /* повертає глибину заходу для кожної деталі, мм */
        let o = {}, cx = ax === "F" ? 0 : 21.75, hw = W1 / 2, poses = ax === "F" ? [[0, 0.72], [32, 0.1], [-30, 0.1], [32, 0.42], [-30, 0.42]] : [[0, 0.72], [0, 0]];
        for (let e of OBS[ax]) {
          let P = e.P; if (P.tune ? !q["" + P.tune] : (P.tn0 === "fbnow" && q.fb !== "now") || (P.tn0 === "rbnow" && q.rb !== "now")) continue;
          let dy = lift + (e.w ? blift : 0), mx = 0;
          for (let [an, bump] of poses) {
            let c = Math.cos((an * Math.PI) / 180), s = Math.sin((an * Math.PI) / 180), a = e.a;
            for (let k = 0; k < a.length; k += 3) { let y0 = a[k + 1] + dy - 3.48 - bump, z1 = a[k + 2] - 5.6, x1 = a[k] - cx, X1 = x1 * c - z1 * s, Z1 = x1 * s + z1 * c + 5.6 - zc, t = Math.abs(Z1); if (t > hw) continue; let r2 = X1 * X1 + y0 * y0; if (r2 > R1 * R1) continue; let u = t / hw, Re = R1 - 0.32 * u * u * u * u * u * u, d0 = Math.min(Re - Math.sqrt(r2), hw - t + 0.02); d0 > mx && (mx = d0); }
          }
          mx > 0 && (o[P.b] = Math.max(o[P.b] || 0, mx * 100));
        }
        return o;
      },
      fitAt = (q, extra = 0) => {
        let w = whOf(q), ty = tyOf(q), zc = ZM - w.ET / 100, R1 = (ty[1] * TK) / 200, W1 = ty[2] / 100, sl = q.lift, bl = q.blift + extra, qq = { ...q, fbstock: q.fb === "stock", fbtube: q.fb === "tube", fbangle: q.fb === "angle", rbstock: q.rb === "stock", rbtube: q.rb === "tube" };
        let o = { F: hitT("F", R1, W1, zc, sl, bl, qq), R: hitT("R", R1, W1, zc, sl, bl, qq) }; if (FITB) for (let a of ["F", "R"]) for (let k in o[a]) { o[a][k] -= (FITB[a][k] || 0) + 4; o[a][k] <= 0 && delete o[a][k]; } return o;
      },
      fitCheck = () => {
        if (FITC) return FITC; OBS || obsInit(); if (!FITB) { FITB = null; FITB = fitAt(TU0); }
        let w = whOf(), ty = tyOf(), r0 = fitAt(TU), worst = Math.max(0, ...Object.values(r0.F), ...Object.values(r0.R)), list = [["спереду", r0.F], ["ззаду", r0.R]].flatMap(([t, o]) => Object.entries(o).sort((a, b0) => b0[1] - a[1]).slice(0, 2).map(([k, d0]) => `${(vi[k]?.n || k).toLowerCase()} ${t}: ${Math.max(1, Math.round(d0))} мм`)), need = 0;
        if (worst > 0) for (let e of [0.25, 0.5, 0.75, 1]) { let r2 = fitAt(TU, e), w2 = Math.max(0, ...Object.values(r2.F), ...Object.values(r2.R)); if (w2 <= 0) { need = e; break; } }
        /* суппорт і важелі всередині обода */
        let inner = w.D < 15 ? "Диск зачепить супорт." : "", back = w.W * 12.7 + w.ET + 9, bs = back > 118 ? "Диск заходить далеко всередину: перевір зазор до рульової тяги." : "", rw = (ty[2] / 25.4) * 0.62, rx = (ty[2] / 25.4) * 0.96, tw = w.W < rw ? "Диск вузький для цієї шини." : w.W > rx ? "Диск широкий для цієї шини." : "", out = -(w.ET) + (ty[2] - 246) / 2;
        let nb = [...Object.keys(r0.F), ...Object.keys(r0.R)]; return (FITC = { bmp: nb.length > 0 && nb.every((k) => /bumper|tune_[fr]b/.test(k)), ok: worst <= 0 ? 2 : worst < 18 ? 1 : 0, list, need, warn: [inner, bs, tw].filter(Boolean), out: Math.round(out), sp: Math.round((ty[1] / FACT - 1) * 100), gc: Math.round((ty[1] - 733) / 2) });
      },
      FITT = [["Не стане", "bad"], ["Стане, але тертиме", "near"], ["Стає без переробок", "good"]],
      cTune = (z) => {
        let F0 = fitCheck(), w = whOf(), ty = tyOf(), sec = secOf(z), col = (k, lab) => rt("label", { cls: "clr" }, rt("input", { type: "color", value: TU[k] || "#6b0f22", "aria-label": lab, oninput: (e1) => { TU[k] = e1.target.value; setTu(k, e1.target.value, 1); } }), rt("span", {}, lab));
        z(head("Тюнінг"));
        z(rt("div", { cls: "fit " + FITT[F0.ok][1], "aria-live": "polite" }, rt("b", {}, FITT[F0.ok][0]), rt("span", {}, `${w.k.replace("x", "×")} ET${w.ET < 0 ? "−" + -w.ET : w.ET}, ${ty[0]}`), ...F0.list.map((t) => rt("span", {}, "Чіпляє " + t)), F0.ok < 2 && rt("span", {}, F0.bmp ? "Заважає бампер: візьми інший або підріж кути." : F0.need ? `Допоможе підняти кузов ще на ${Math.round(F0.need * 100)} мм.` : "Ліфт до 100 мм не рятує: треба різати арки або брати інший розмір."), ...F0.warn.map((t) => rt("span", {}, t))));
        sec("wheels", "Диски й шини",
          rt("h3", {}, "Малюнок"), chips(...Object.keys(DSN).map((k) => chip(DSN[k], TU.ds === k, () => setTu("ds", k)))),
          rt("h3", {}, "Колір диска"), chips(...Object.keys(RFIN).filter((k) => k !== "own").map((k) => chip(RFIN[k][0], (TU.ds === "now" && !TU.fset ? "black" : TU.fin) === k, () => setTu("fin", k)))), col("rimc", "Свій колір"),
          rt("h3", {}, "Розмір диска"), chips(...WHS.map((e) => chip(e.k.replace("x", "×") + " ET" + (e.ET < 0 ? "−" + -e.ET : e.ET), TU.wh === e.k, () => setTu("wh", e.k)))), w.n && rt("p", { cls: "pg" }, "Цей розмір: " + w.n + "."),
          rt("h3", {}, "Шина"), chips(...TYS[w.D].map((e, k) => chip(e[0], TU.ty === k, () => setTu("ty", k)))),
          rt("dl", {}, rt("dt", {}, "Кріплення"), rt("dd", {}, "5×139,7, отвір 108"), rt("dt", {}, "Діаметр шини"), rt("dd", {}, ty[1] + " мм"), rt("dt", {}, "Просвіт проти теперішнього"), rt("dd", {}, (F0.gc > 0 ? "+" : F0.gc < 0 ? "−" : "") + Math.abs(F0.gc) + " мм"), rt("dt", {}, "Колесо назовні"), rt("dd", {}, (F0.out > 0 ? "+" : F0.out < 0 ? "−" : "") + Math.abs(F0.out) + " мм"), rt("dt", {}, "Спідометр занижує"), rt("dd", {}, "≈ " + Math.max(0, F0.sp) + "%")),
          rt("p", { cls: "pg" }, "Зазори пораховано за цією моделлю: повний викрут і повний стиск. Перед купівлею перевір на машині."));
        sec("lift", "Ліфт", rt("h3", {}, "Підвіска"), chips(...[[0, "Штатна"], [0.4, "+40 мм"], [0.8, "+80 мм"]].map(([v0, t]) => chip(t, TU.lift === v0, () => setTu("lift", v0)))), rt("h3", {}, "Кузов на проставках"), chips(...[[0, "Без"], [0.25, "+25 мм"], [0.5, "+50 мм"], [0.75, "+75 мм"]].map(([v0, t]) => chip(t, TU.blift === v0, () => setTu("blift", v0)))), rt("p", { cls: "pg" }, "Для F300 продають підвіску на +40 мм і проставки кузова на 25, 50 та 75 мм. Решта для примірки."));
        sec("bump", "Бампери й захист", rt("h3", {}, "Передній бампер"), chips(...[["now", "Твій із лебідкою"], ["stock", "Рідний"], ["tube", "Трубчастий"], ["angle", "Силовий"]].map(([k, t]) => chip(t, TU.fb === k, () => setTu("fb", k)))), rt("h3", {}, "Кенгурятник"), chips(...[["", "Без"], ["a", "Малий"], ["f", "Повний"]].map(([k, t]) => chip(t, TU.kg === k, () => setTu("kg", k)))), rt("h3", {}, "Задній бампер"), chips(...[["now", "Твій"], ["stock", "Рідний"], ["tube", "Трубчастий"]].map(([k, t]) => chip(t, TU.rb === k, () => setTu("rb", k)))), rt("h3", {}, "Колір захисту"), chips(chip("Хром", TU.bfin === "chrome", () => setTu("bfin", "chrome")), chip("Чорний", TU.bfin === "black", () => setTu("bfin", "black"))), col("bc", "Свій колір"));
        sec("paint", "Колір кузова", rt("div", { cls: "sw" }, ...[["", "Рідний", "#5a0c1f"], ["#0b0c0d", "Чорний"], ["#e9e8e2", "Білий"], ["#1f3b2b", "Зелений"], ["#a58b62", "Пісок"], ["#16335e", "Синій"], ["#7d8388", "Сірий"], ["#c2571a", "Помаранчевий"]].map(([h0, t, c]) => rt("button", { "aria-label": t, title: t, "aria-pressed": String(TU.paint === h0), style: "--c:" + (c || h0), onclick: () => setTu("paint", h0) }))), col("paint", "Будь-який колір"), rt("h3", {}, "Покриття"), chips(...Object.keys(GLOSS).map((k) => chip(GLOSS[k], TU.gloss === k, () => setTu("gloss", k)))), chips(chip("Смуги й троянда", TU.stripes, () => setTu("stripes", TU.stripes ? 0 : 1))), rt("h3", {}, "Бруд"), chips(...[[0, "Помита"], [1, "З дороги"], [2.4, "Після болота"]].map(([v0, t]) => chip(t, TU.dirt === v0, () => setTu("dirt", v0)))));
        sec("extra", "Додатково", chips(chip("Силові пороги", TU.slider, () => setTu("slider", TU.slider ? 0 : 1)), chip("Шноркель", TU.snorkel, () => setTu("snorkel", TU.snorkel ? 0 : 1)), chip("Багажник", TU.rack, () => setTu("rack", TU.rack ? 0 : 1)), chip("Фари на дах", TU.lamps, () => setTu("lamps", TU.lamps ? 0 : 1))));
        z(rt("div", { cls: "acts" }, btn("Повернути як було", () => { allTu({ ...TU0 }); E(); })));
      },
      SEC = { open: 1, wheels: 1 },
      secOf = (z) => (k, t, ...c) => { let on = !!SEC[k]; z(rt("section", { cls: "acc" + (on ? " on" : "") }, btn(t, () => { SEC[k] = on ? 0 : 1; E(); }, { cls: "sn", "aria-expanded": String(on) }), on && rt("div", {}, ...c.filter(Boolean)))); };
