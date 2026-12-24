    /* ----- предмети ----- */
    let mt0 = (c, r0, m) => new la({ color: c, roughness: r0, metalness: m || 0 }),
      geoM = (list) => { let po = [], no = [], ix = []; for (let [P0, N0, I0] of list) { let o = po.length / 3; po.push(...P0); no.push(...N0); for (let k of I0) ix.push(k + o); } let G0 = new On(); G0.setAttribute("position", new qe(new Float32Array(po), 3)); G0.setAttribute("normal", new qe(new Float32Array(no), 3)); G0.setIndex(ix); return G0; },
      gBox = (cx, cy, cz, a, b0, c) => { let P0 = [], N0 = [], I0 = []; for (let ax = 0; ax < 3; ax++) for (let s of [-1, 1]) { let u = (ax + 1) % 3, w = (ax + 2) % 3, o = P0.length / 3, hh = [a / 2, b0 / 2, c / 2], cc = [cx, cy, cz]; for (let [m, n0] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { let q = [0, 0, 0], nn = [0, 0, 0]; q[ax] = cc[ax] + s * hh[ax]; q[u] = cc[u] + m * hh[u]; q[w] = cc[w] + n0 * hh[w]; nn[ax] = s; P0.push(...q); N0.push(...nn); } s > 0 ? I0.push(o, o + 1, o + 2, o, o + 2, o + 3) : I0.push(o, o + 2, o + 1, o, o + 3, o + 2); } return [P0, N0, I0]; },
      gLathe = (pr, n0) => { let P0 = [], N0 = [], I0 = [], m = pr.length; for (let j = 0; j <= n0; j++) { let a = (j / n0) * 2 * Math.PI, c = Math.cos(a), s = Math.sin(a); for (let k = 0; k < m; k++) { let [r0, y0] = pr[k], q0 = pr[Math.max(0, k - 1)], q1 = pr[Math.min(m - 1, k + 1)], dr = q1[0] - q0[0], dy = q1[1] - q0[1], L1 = Math.hypot(dr, dy) || 1; P0.push(c * r0, y0, s * r0); N0.push((c * dy) / L1, -dr / L1, (s * dy) / L1); if (j < n0 && k < m - 1) { let o = j * m + k; I0.push(o, o + 1, o + m, o + 1, o + m + 1, o + m); } } } return [P0, N0, I0]; },
      gRock = (R0, sd) => { let P0 = [], N0 = [], I0 = [], n0 = 11, m = 16, pt = (a, b0) => { let t = (a / n0) * Math.PI, f = ((b0 % m) / m) * 2 * Math.PI, d0 = [Math.sin(t) * Math.cos(f), Math.cos(t), Math.sin(t) * Math.sin(f)], r1 = 1.25; for (let k = 0; k < 13; k++) { let u = Math.cos(k * 2.4 + sd), w = 1 - (2 * k + 1) / 13, c = Math.sqrt(1 - w * w), e = d0[0] * c * u + d0[1] * w + d0[2] * c * Math.sin(k * 2.4 + sd), q = 0.8 + 0.16 * Math.sin(k * 5.1 + sd * 3); e > 0.05 && (r1 = Math.min(r1, q / e)); } return d0.map((e, k) => e * r1 * R0 * [1.08, 0.9, 1][k]); }; let tri = (a, b0, c) => { let u = b0.map((e, k) => e - a[k]), w = c.map((e, k) => e - a[k]), q = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]], L1 = Math.hypot(...q); if (L1 < 1e-6) return; if (q[0] * a[0] + q[1] * a[1] + q[2] * a[2] < 0) { [b0, c] = [c, b0]; q = q.map((e) => -e); } let o = P0.length / 3; P0.push(...a, ...b0, ...c); for (let k = 0; k < 3; k++) N0.push(...q.map((e) => e / L1)); I0.push(o, o + 1, o + 2); }; for (let a = 0; a < n0; a++) for (let b0 = 0; b0 < m; b0++) { let A1 = pt(a, b0), B2 = pt(a, b0 + 1), C1 = pt(a + 1, b0 + 1), D1 = pt(a + 1, b0); tri(A1, B2, C1); tri(A1, C1, D1); } return [P0, N0, I0]; },
      sphP = (R0, n0) => Array.from({ length: n0 + 1 }, (_e, k) => { let t = -Math.PI / 2 + (k / n0) * Math.PI; return [Math.cos(t) * R0, Math.sin(t) * R0]; }),
      OBJS = {
        ball: { t: "М'яч", m: 0.6, r: 1.2, v: 26, soft: 1, mk: () => [[geoM([gLathe(sphP(1.2, 24), 32)]), mt0(0xb8481a, 0.62)], [geoM([gLathe([[1.2, -0.03], [1.215, -0.03], [1.215, 0.03], [1.2, 0.03]], 48)]), mt0(0x0b0b0c, 0.7)]], sh: () => new CN.Sphere(0.12) },
        box: { t: "Ящик", m: 45, r: 2.6, v: 15, mk: () => { let a = [], b0 = [], s = 5; for (let k = -2; k <= 2; k++) a.push(gBox(0, k * 0.96, 0, s - 0.35, 0.9, s - 0.35)); for (let X0 of [-1, 1]) for (let Z0 of [-1, 1]) { b0.push(gBox(X0 * 2.3, 0, Z0 * 2.3, 0.5, 5.05, 0.5)); b0.push(gBox(0, X0 * 2.3, Z0 * 2.38, 4.6, 0.5, 0.32), gBox(X0 * 2.38, Z0 * 2.3, 0, 0.32, 0.5, 4.6)); } return [[geoM(a), mt0(0x6d4a28, 0.85)], [geoM(b0), mt0(0x8a6238, 0.8)]]; }, sh: () => new CN.Box(new CN.Vec3(0.25, 0.25, 0.25)) },
        barrel: { t: "Бочка", m: 160, r: 3, v: 13, mk: () => [[geoM([gLathe([[0, -4.35], [2.7, -4.35], [2.9, -4.4], [2.95, -4.2], [2.85, -4.1], [2.85, -1.7], [3, -1.5], [2.85, -1.3], [2.85, 1.3], [3, 1.5], [2.85, 1.7], [2.85, 4.1], [2.95, 4.2], [2.9, 4.4], [2.7, 4.35], [0, 4.35]], 40)]), mt0(0x1f4a7a, 0.42, 0.5)]], sh: () => new CN.Cylinder(0.29, 0.29, 0.88, 16) },
        rock: { t: "Камінь", m: 260, r: 3.2, v: 14, mk: () => [[geoM([gRock(3.4, Math.random() * 9)]), mt0(0x56565a, 0.95)]], sh: () => new CN.Sphere(0.29), damp: 0.35 },
        ball2: { t: "Куля 700 кг", m: 700, r: 2.8, v: 17, mk: () => [[geoM([gLathe(sphP(2.8, 28), 40)]), mt0(0x3a3b3f, 0.38, 0.9)]], sh: () => new CN.Sphere(0.28) },
      },
      hurl = (to) => {
        if (!PH.on || PH.restT >= 0) return;
        let k = SHOW ? ["ball", "box", "barrel", "rock", "ball2"][(Math.random() * 5) | 0] : PH.obj, O0 = OBJS[k], Gm = new hr();
        for (let [G0, m] of O0.mk()) { let q = new pn(G0, m); q.castShadow = q.receiveShadow = !0; Gm.add(q); }
        i.add(Gm);
        let B1 = new CN.Body({ mass: O0.m, shape: O0.sh(), collisionFilterGroup: 2, collisionFilterMask: 15, linearDamping: 0.02, angularDamping: O0.damp || 0.08, allowSleep: !0, sleepSpeedLimit: 0.15 });
        A0.copy(r.position).sub(to).setY(0).normalize(); let from = to.clone().addScaledVector(A0, 58); from.y = Math.max(from.y + 5, 9);
        let d0 = to.clone().sub(from).multiplyScalar(0.1), L1 = d0.length(), t = L1 / O0.v, C = PH.C; B1.position.set(from.x / 10, from.y / 10, from.z / 10);
        B1.velocity.set(d0.x / t + C.velocity.x, d0.y / t + 4.905 * t + (Math.abs(C.velocity.y) > 1 ? C.velocity.y : 0), d0.z / t + C.velocity.z); B1.angularVelocity.set((Math.random() - 0.5) * 8, (Math.random() - 0.5) * 8, (Math.random() - 0.5) * 8);
        let it = { B: B1, M: Gm, r: O0.r, soft: O0.soft, k }; B1.it = it; PH.W.addBody(B1); PH.items.push(it); PH.items.length > 12 && dropItem(PH.items[0]); PH.brake = 0.5;
      },
      /* ----- стіна ----- */
      setWall = (on) => {
        if (!on) { if (PH.wall) { PH.W.removeBody(PH.wall.B); PH.wallM.visible = !1; PH.wall = null; } return; }
        if (PH.wall) return;
        if (!PH.wallM) {
          let mt = new De({ uniforms: { uA: { value: 0 }, uN: OG.U.uN }, vertexShader: "varying vec3 vW,vN; void main(){ vec4 w=modelMatrix*vec4(position,1.0); vW=w.xyz; vN=normal; gl_Position=projectionMatrix*viewMatrix*w; }", fragmentShader: `uniform float uA,uN; varying vec3 vW,vN; float hs(vec2 p){ vec3 q=fract(vec3(p.xyx)*0.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); } float vn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.0-2.0*f); return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y); }
            void main(){ vec2 q=abs(vN.x)>0.5?vW.zy:abs(vN.y)>0.5?vW.xz:vW.xy; float s=0.55+0.35*vn(q*0.35)+0.2*vn(q*1.9)+0.12*vn(q*7.0); vec2 g=abs(fract(vec2(q.x/20.0+0.5,(q.y+0.2)/14.0))-0.5); s*=0.55+0.45*smoothstep(0.0,0.012,0.5-max(g.x,0.0)); s*=0.6+0.4*smoothstep(0.0,0.016,0.5-g.y); vec2 b=(fract(vec2(q.x/10.0,(q.y+0.2)/7.0))-0.5)*vec2(10.0,7.0); s*=0.55+0.45*smoothstep(0.22,0.3,length(b));
            vec3 L=normalize(vec3(0.55,0.62,0.56)); float l=max(0.12,dot(vN,L)); float pool=smoothstep(52.0,6.0,length((vW-vec3(-7.2,6.0,0.0))*vec3(1.0,0.9,0.8))); vec3 c=vec3(0.115,0.116,0.121)*s*(l*pool*pool*2.6+0.05); c*=0.35+0.65*smoothstep(-0.3,5.0,vW.y); gl_FragColor=vec4(c*(1.0-0.7*uN),uA); }`, transparent: !0 }); mt.toneMapped = !1;
          PH.wallM = new pn(geoM([gBox(-14.2, 20, 0, 14, 40.6, 100)]), mt); PH.wallM.renderOrder = -1; i.add(PH.wallM);
        }
        PH.wallM.visible = !0; PH.wallM.material.uniforms.uA.value = 0; Qe.to(PH.wallM.material.uniforms.uA, { value: 1, duration: 0.4 * Hi });
        let B1 = new CN.Body({ mass: 0, shape: new CN.Box(new CN.Vec3(0.7, 2.03, 5)), collisionFilterGroup: 4, collisionFilterMask: 10 }); B1.position.set(-1.42, 2, 0); PH.W.addBody(B1);
        PH.wall = { x: -0.72, y: 4.0, z: 5, B: B1 };
      },
      fresh = (f) => { PH.max > 0.05 || PH.det.length || PH.broken.length || PH.C.position.y > 0.75 || Math.abs(PH.C.position.x - 1.04) > 0.6 || Math.abs(PH.C.position.z) > 0.4 || PH.wall ? restore(f) : f(); },
      dropCar = (m) => fresh(() => { carHome(m * 10, 0, m < 3 ? [0, 0, 0] : [(Math.random() - 0.5) * 0.9, 0, (Math.random() - 0.35) * 0.9]); PH.brake = 0.5; PH.cam.set(0, 0, 0); camTo({ y: 128, e: m > 6 ? 3 : 6 }, 1.25); E(); }),
      ram = (v0) => fresh(() => { setWall(1); carHome(0, 60 + v0 * 0.9); PH.C.velocity.set(-v0 / 3.6, 0, 0); PH.brake = 0.01; settleD(); PH.cam.set(0, 0, 0); camTo({ y: 78, e: 9 }, 1.2); E(); }),
      settleD = () => { PH.d = [0, 0, 0, 0]; },
      camTo = (v0, k) => { x.spin = 0; let m = oe({ y: 128, e: 6 }); PH.base = { tx: m.tx, ty: m.ty - 0.4, tz: m.tz }; wt = { ...v0, fix: { ...m, ...PH.base, d: m.d * k } }; we(1.1); },
      /* камера йде за машиною */
      phCam = (dt) => {
        if (!PH.base) return;
        let c = PH.C.position, gx = PH.restT >= 0 ? 0 : (c.x * 10 - PC0.x) * (PH.wall ? 0.32 : 0.85), gy = PH.restT >= 0 ? 0 : Math.max(0, c.y * 10 - PC0.y - 6) * 0.9, gz = PH.restT >= 0 ? 0 : c.z * 8, k = 1 - Math.exp(-dt * 5); OT.copy(PH.cam); PH.cam.x += (gx - PH.cam.x) * k; PH.cam.y += (gy - PH.cam.y) * k; PH.cam.z += (gz - PH.cam.z) * k;
        if (st) { Mt.tx = PH.base.tx + PH.cam.x; Mt.ty = PH.base.ty + PH.cam.y; Mt.tz = PH.base.tz + PH.cam.z; } else { OT.sub(PH.cam).negate(); r.position.add(OT); gt.target.add(OT); }
      },
      /* ----- уламки, пил, іскри, звук ----- */
      FXN = 520, FP = [], fxM = null,
      fxInit = () => {
        let ps = new Float32Array(FXN * 12), cl = new Float32Array(FXN * 16), uv = new Float32Array(FXN * 8), ix = [];
        for (let k = 0; k < FXN; k++) { uv.set([-1, -1, 1, -1, 1, 1, -1, 1], k * 8); ix.push(k * 4, k * 4 + 1, k * 4 + 2, k * 4, k * 4 + 2, k * 4 + 3); FP.push({ l: 0, p: M(), v: M(), a: M(), w: M(), s: 0, k: 0, m: 1 }); }
        let G0 = new On(); G0.setAttribute("position", new qe(ps, 3)); G0.setAttribute("aC", new qe(cl, 4)); G0.setAttribute("aU", new qe(uv, 2)); G0.setIndex(ix);
        let mt = new De({ uniforms: {}, vertexShader: "attribute vec4 aC; attribute vec2 aU; varying vec4 vC; varying vec2 vU; void main(){ vC=aC; vU=aU; gl_Position=projectionMatrix*viewMatrix*vec4(position,1.0); }", fragmentShader: "varying vec4 vC; varying vec2 vU; void main(){ float a=vC.a; if(a<0.0){ float r=length(vU); a=-a*pow(max(0.0,1.0-r),1.6); } if(a<0.003) discard; gl_FragColor=vec4(vC.rgb,a); }", transparent: !0, depthWrite: !1, side: ti }); mt.toneMapped = !1;
        fxM = new pn(G0, mt); fxM.frustumCulled = !1; fxM.renderOrder = 6; fxM.visible = !1; i.add(fxM);
      },
      fxAdd = (k, P0, v0, s, m) => { let e = FP[(FP.n = ((FP.n || 0) + 1) % FXN)]; e.k = k; e.l = m; e.m = m; e.s = s; e.p.copy(P0); e.v.copy(v0); e.a.set(Math.random() * 6, Math.random() * 6, 0); e.w.set((Math.random() - 0.5) * 16, (Math.random() - 0.5) * 16, 0); },
      rnd = (k) => (Math.random() - 0.5) * k,
      shards = (P) => { let q = P.bb, c = M(), C = PH.C, w0 = M(C.velocity.x, C.velocity.y, C.velocity.z).multiplyScalar(6), n0 = /head/.test(P.id) ? 26 : 95; for (let k = 0; k < n0; k++) { c.set(us(q.min.x, q.max.x, Math.random()), us(q.min.y, q.max.y, Math.random()), us(q.min.z, q.max.z, Math.random())).add(P.p0); CAR.localToWorld(c); fxAdd(1, c, M(rnd(26), rnd(16) + 6, rnd(26)).add(w0), 0.1 + Math.random() * 0.22, 3 + Math.random() * 3); } },
      dust = (P0, n0, k) => { for (let q = 0; q < n0; q++) fxAdd(2, OT.copy(P0).add(M(rnd(6), 0.4, rnd(6))), M(rnd(26) * k, Math.random() * 7 * k, rnd(26) * k), 2 + Math.random() * 3.5, 0.9 + Math.random() * 1.3); },
      spark = (a, b0, c, v0) => { for (let q = 0; q < 2; q++) fxAdd(3, OT.set(a * 10, b0 * 10 + 0.1, c * 10), M(v0.x * 6 + rnd(18), 6 + Math.random() * 14, v0.z * 6 + rnd(18)), 0.05, 0.35 + Math.random() * 0.4); },
      hitFx = (P0, k, v0) => { let q = P0.clone().multiplyScalar(10); dust(q, li(Math.round(k * 3), 2, 14), 0.5); boom(v0 * li(k * 0.5, 0.3, 1.4)); },
      fxTick = (dt) => {
        let G0 = fxM.geometry, ps = G0.attributes.position.array, cl = G0.attributes.aC.array, any = !1, X1 = M(), Y1 = M(); r.matrixWorld.extractBasis(X1, Y1, OT); let bx = M(), by = M();
        FP.forEach((e, k) => {
          let o = k * 12, c = k * 16;
          if (e.l <= 0) { for (let q = 0; q < 12; q++) ps[o + q] = 0; return; }
          any = !0; e.l -= dt; let t = li(e.l / e.m), a = 1, rgb = [0.5, 0.5, 0.52];
          if (e.k === 2) { e.v.multiplyScalar(1 - Math.min(1, dt * 2.6)); e.p.addScaledVector(e.v, dt); let s = e.s * (1.6 - 0.8 * t); bx.copy(X1).multiplyScalar(s); by.copy(Y1).multiplyScalar(s); a = -0.2 * t * t; rgb = [0.13, 0.13, 0.135]; }
          else {
            e.v.y -= 98 * dt; e.p.addScaledVector(e.v, dt); if (e.p.y < GROUND + 0.05) { e.p.y = GROUND + 0.05; e.v.y *= -0.3; e.v.x *= 0.6; e.v.z *= 0.6; e.w.multiplyScalar(0.5); }
            if (e.k === 3) { bx.copy(e.v).normalize().multiplyScalar(0.55); by.copy(Y1).multiplyScalar(0.035); a = t; rgb = [3.2, 1.5, 0.4]; }
            else { e.a.addScaledVector(e.w, dt); let u = Math.cos(e.a.x), w = Math.sin(e.a.x), f = Math.cos(e.a.y), h = Math.sin(e.a.y); bx.set(u * f, h, w * f).multiplyScalar(e.s); by.set(-w, 0.3, u).multiplyScalar(e.s * 0.8); a = 0.75 * Math.min(1, t * 4); let gl = Math.pow(Math.abs(Math.sin(e.a.x * 2 + e.a.y)), 7); rgb = [0.13 + gl * 1.5, 0.17 + gl * 1.55, 0.18 + gl * 1.6]; }
          }
          for (let q = 0; q < 4; q++) { let sx = q === 0 || q === 3 ? -1 : 1, sy = q < 2 ? -1 : 1; e.k === 1 && q === 3 && (sx = 0.1); ps[o + q * 3] = e.p.x + bx.x * sx + by.x * sy; ps[o + q * 3 + 1] = e.p.y + bx.y * sx + by.y * sy; ps[o + q * 3 + 2] = e.p.z + bx.z * sx + by.z * sy; cl[c + q * 4] = rgb[0]; cl[c + q * 4 + 1] = rgb[1]; cl[c + q * 4 + 2] = rgb[2]; cl[c + q * 4 + 3] = a; }
        });
        fxM.visible = any; G0.attributes.position.needsUpdate = G0.attributes.aC.needsUpdate = !0;
      },
      AC = null, NB = null,
      audio = () => { try { AC ||= new (window.AudioContext || window.webkitAudioContext)(); AC.state === "suspended" && AC.resume(); if (!NB) { NB = AC.createBuffer(1, AC.sampleRate * 1.4, AC.sampleRate); let d0 = NB.getChannelData(0); for (let k = 0; k < d0.length; k++) d0[k] = Math.random() * 2 - 1; } return AC; } catch { return null; } },
      nz = (f0, q0, g0, T0, type, dl = 0) => { let C = AC, s = C.createBufferSource(), f = C.createBiquadFilter(), a = C.createGain(), t = C.currentTime + dl; s.buffer = NB; f.type = type; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(Math.max(40, f0 * 0.4), t + T0); f.Q.value = q0; a.gain.setValueAtTime(g0, t); a.gain.exponentialRampToValueAtTime(0.0008, t + T0); s.connect(f); f.connect(a); a.connect(C.destination); s.start(t, Math.random() * 0.4); s.stop(t + T0 + 0.05); },
      boom = (v0) => {
        if (PH.t - (PH.bt || -1) < 0.09) return; PH.bt = PH.t;
        let k = li(v0 / 14, 0.05, 1.1); if (PH.on && AC && AC.state === "running") { nz(180, 0.7, 0.75 * k, 0.45, "lowpass"); nz(1100, 1.2, 0.4 * k, 0.3 + 0.35 * k, "bandpass"); k > 0.3 && [420, 910, 1530, 2380].forEach((f, q) => nz(f, 22, 0.55 * k, 0.55 - q * 0.08, "bandpass", q * 0.012)); }
        let c = PH.C.position; v0 > 3 && dust(M(c.x * 10 - (PH.wall ? 14 : 0), GROUND, c.z * 10), li(Math.round(v0 * 1.6), 4, 34), li(v0 / 9, 0.4, 1.5));
      },
      clink = () => { if (AC && AC.state === "running") for (let q = 0; q < 7; q++) nz(3200 + Math.random() * 4200, 14, 0.22, 0.12 + Math.random() * 0.16, "bandpass", Math.random() * 0.22); },
      /* ----- режим ----- */
      setPh = (on) => {
        if (on === !!PH.on) return;
        if (on) {
          audio(); PH.ready || phInit();
          (y.mod || y.grp || y.ex) && nt({ ex: 0, grp: null, mod: null, part: null, gk: 0 }, 0.6); closeAll(); b && Qt("#dimb").onclick(); FX.sol = null; FX.tint = new Map(); xGone(new Set()); XR.to && setXr(0);
          OR.to = 0; Qe.killTweensOf(x, "or,only"); Qe.killTweensOf(FX, "ar,af,aw"); Qe.to(x, { or: 1, only: 0, duration: 1.2 * Hi, overwrite: !1 }); Qe.to(OR.mix, { 0: 0, 1: 0, 2: 0, duration: 0.6 * Hi }); OG.U.uRut.value = 0; Qe.to(OG.U.uA, { value: 1, duration: 1 * Hi });
          PH.on = 1; PH.last = ""; wipe(); Vt.enabled = !1; vn = "crash"; camTo({ y: 128, e: 6 }, 1.2); H();
        } else {
          PH.grab = null;
          restore(() => { PH.on = 0; PH.base = null; setTimeout(() => { E(); uLast = uSnap(); crumbs(); }, 0); OR.b = [0, 0, 0]; OR.c = [3.48, 3.48, 3.48, 3.48]; OR.v0 = 0; Vt.enabled = Me.slow < 25; Qe.to(x, { or: 0, duration: 0.9 * Hi, ease: "power2.inOut", overwrite: !1, onComplete: () => { OR.mix = [...LANDS[OR.land][1]]; OG.U.uA.value = 0; OG.U.uRut.value = 1; } }); });
          vn === "crash" && (vn = "tree"); home(); H();
        }
      },
      cCrash = (z) => {
        z(rt("header", {}, rt("h2", {}, "Краш-тест"), rt("button", { cls: "x", "aria-label": "Сховати панель", onclick: () => { vn = "tree"; E(); } })),
          rt("p", { cls: "pg" }, matchMedia("(pointer:coarse)").matches ? "Торкнись машини, і предмет полетить туди. Потягни машину пальцем, щоб підняти й жбурнути." : "Клацни по машині, і предмет полетить туди. Потягни машину мишкою, щоб підняти й жбурнути."),
          rt("h3", {}, "Чим кидати"), chips(...Object.keys(OBJS).map((k) => chip(OBJS[k].t, PH.obj === k, () => { PH.obj = k; E(); }))),
          rt("h3", {}, "Скинути з висоти"), chips(...[2, 5, 15].map((m) => btn(m + " м", () => dropCar(m)))),
          rt("h3", {}, "Розігнати об стіну"), chips(...[30, 60, 100].map((v0) => btn(v0 + " км/год", () => ram(v0)))),
          rt("h3", {}, "Час"), chips(chip("Звичайний", PH.slow === 1 && !PH.auto, () => { PH.slow = 1; PH.auto = 0; E(); }), chip("Сповільнити удар", PH.slow === 1 && !!PH.auto, () => { PH.slow = 1; PH.auto = 1; E(); }), chip("Повільно", PH.slow < 1, () => { PH.slow = 0.2; E(); })),
          (PH.el = rt("p", { cls: "ask", "aria-live": "polite" }, PH.last || "Машина ціла")),
          rt("div", { cls: "acts" }, btn("Відновити", () => { PH.last = ""; restore(() => E()); camTo({ y: 128, e: 6 }, 1.2); }, { cls: "main" }), btn("Закінчити", () => setPh(!1))));
      };
    /* вказівник: дотик кидає предмет, протягування бере машину або предмет */
    {
      let H0 = null, pl = new Ln(), pickAll = (P) => { let q = n.getBoundingClientRect(); ft.set(((P.clientX - q.left) / q.width) * 2 - 1, (-(P.clientY - q.top) / q.height) * 2 + 1); L.setFromCamera(ft, r); let ms = d.filter((e) => e.visible && e.userData.part.u.uFade.value > 0.5 && !e.userData.part.gd), im = PH.items.flatMap((e) => e.M.children.map((c) => ((c.userData.it = e), c))), dm = PH.det.flatMap((e) => e.list.map((P1) => ((P1.mesh.userData.dt = e), P1.mesh))); return L.intersectObjects([...ms, ...im, ...dm], !1)[0]; };
      t.addEventListener("pointerdown", (P) => {
        if (!PH.on || P.target !== n || P.button !== 0) return;
        audio();
        if (H0) { H0 = null; PH.grab = null; gt.enabled = !0; return; }
        let k = PH.restT >= 0 ? null : pickAll(P); if (!k) return;
        let u = k.object.userData, B1 = u.it ? u.it.B : u.part?.gd ? u.dt.B1 : PH.C;
        H0 = { id: P.pointerId, x: P.clientX, y: P.clientY, t: performance.now(), pt: k.point.clone(), B1, mv: 0 };
        P.stopPropagation(); P.preventDefault(); try { n.setPointerCapture(P.pointerId); } catch {}
      }, { capture: !0 });
      t.addEventListener("pointermove", (P) => {
        if (!PH.on || !H0 || P.pointerId !== H0.id) return;
        P.stopPropagation(); H0.mv = Math.max(H0.mv, Math.hypot(P.clientX - H0.x, P.clientY - H0.y));
        if (H0.mv > 9 && !PH.grab) { let c = H0.B1.position, q = H0.B1.quaternion; pl.setFromNormalAndCoplanarPoint(r.getWorldDirection(G).clone().setY(0).normalize(), H0.pt); PH.grab = { b: H0.B1, l: H0.pt.clone().multiplyScalar(0.1).sub(M(c.x, c.y, c.z)).applyQuaternion(kq().set(q.x, q.y, q.z, q.w).invert()), t: H0.pt.clone().multiplyScalar(0.1) }; PH.brake = 0.5; n.style.cursor = "grabbing"; }
        if (PH.grab) { let q = n.getBoundingClientRect(); ft.set(((P.clientX - q.left) / q.width) * 2 - 1, (-(P.clientY - q.top) / q.height) * 2 + 1); L.setFromCamera(ft, r); if (L.ray.intersectPlane(pl, G)) { PH.grab.t.set(G.x / 10, li(G.y / 10, 0.1, 14), li(G.z / 10, -5.4, 5.4)); } }
      }, { capture: !0 });
      let up = (P) => { if (!H0 || P.pointerId !== H0.id) return; P.stopPropagation(); if (!PH.grab && P.type === "pointerup" && performance.now() - H0.t < 600) hurl(H0.pt); PH.grab = null; H0 = null; n.style.cursor = "grab"; };
      t.addEventListener("pointerup", up, { capture: !0 }); t.addEventListener("pointercancel", up, { capture: !0 });
    }
