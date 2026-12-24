    /* ===== Навігація: назад на рівень, уся машина, крок назад, скидання, сховати ===== */
    let HIDE = !1, UND = [], uLast = null, uLock = 0,
      uSnap = () => ({ g: y.grp, m: y.mod, p: y.part, ex: Math.round(y.ex * 100) / 100, j: Object.keys(JT).filter((k) => !JT[k].d.of && JT[k].to).map((k) => [k, JT[k].to]), t: { ...TU }, xr: XR.to ? XR.sys : "", sc: FX.sc ?? 1, dm: FX.dm, run: !!D, dims: b, vn: vn === "found" ? "diag" : vn, or: OR.to ? OR.view : "", ph: PH.on, pop: Object.keys(_).filter((k) => _[k].pop) }),
      uKey = (s) => JSON.stringify({ ...s, vn: 0 }),
      uNote = () => { if (uLock || !FX.ready) return; let s = uSnap(); if (uLast && uKey(uLast) !== uKey(s)) { UND.push(uLast); UND.length > 40 && UND.shift(); } uLast = s; crumbs(); },
      uGo = (s) => {
        uLock = 1;
        try {
          if (!s.or && OR.to) setOr(0); if (!s.ph && PH.on) setPh(!1);
          for (let k in JT) if (!JT[k].d.of) { let to = (s.j.find((q) => q[0] === k) || [0, 0])[1]; JT[k].to !== to && togJ(JT[k], to); }
          for (let k in _) if (_[k].pop && !s.pop.includes(k)) { _[k].pop = 0; Qe.to(_[k], { k: 0, duration: 0.8 * Hi }); }
          JSON.stringify(TU) !== JSON.stringify(s.t) && allTu(s.t);
          setSc(s.sc, 1); s.run !== !!D && Z(s.run); s.dims !== b && Qt("#dimb").onclick();
          FX.sol && xDrop(!1); FX.dm = s.dm; s.xr ? setXr(1, s.xr) : XR.to && setXr(0);
          vn = /^(road|crash|spot|found)$/.test(s.vn) ? "tree" : s.vn;
          (y.grp !== s.g || y.mod !== s.m || y.part !== s.p || Math.abs(y.ex - s.ex) > 0.01) && (nt({ ex: s.ex, grp: s.g, mod: s.m, part: s.p, gk: 0 }, 1.2), s.m && ut(s.m, s.p || void 0));
          s.or && setOr(1, s.or); s.ph && setPh(!0);
          s.m || s.g || s.or || s.ph || home();
        } finally { uLock = 0; }
        uLast = uSnap(); H(); crumbs();
      },
      undo = () => { let s = UND.pop(); s && uGo(s); },
      BASE0 = null,
      resetAll = () => { uNote(); let was = uSnap(); stopSim(); FX.gl = 0; for (let k in SEC) SEC[k] = k === "open" || k === "wheels" ? 1 : 0; x.cab && Qe.to(x, { cab: 0, duration: 0.8 }); uGo({ g: null, m: null, p: null, ex: 0, j: [], t: { ...TU0 }, xr: "", sc: 1, dm: "4h", run: !1, dims: !1, vn: "tree", or: "", ph: 0, pop: [] }); UND.push(was); crumbs(); },
      /* рівні: деталь, вузол, група, машина */
      levelUp = () => {
        if (vn === "spot") { let k = FX.spot; xDrop(!0); vn = "tree"; let P = p[k]; return P && ut(P.m.id, P.id); }
        if (PH.on || OR.to) return stopSim();
        if (/^(diag|found|garage|order|tune)$/.test(vn)) return pan("tree");
        if (y.part) return nt({ part: null }, 1, !1); if (y.mod) return pt(); if (y.grp) return nt({ grp: null, mod: null, part: null, gk: 0 }, 1.2);
        if (XR.to) return setXr(0); if (y.ex > 0.02) return nt({ ex: 0, grp: null, mod: null, part: null, gk: 0 }, 1); if (anyJ()) return closeAll(); home();
      },
      whole = () => { stopSim(); FX.sol && xDrop(!0); XR.to && setXr(0); vn = "tree"; nt({ ex: 0, grp: null, mod: null, part: null, gk: 0 }, 1.3); home(); H(); },
      upName = () => vn === "spot" ? "До деталі" : PH.on || OR.to ? "Зупинити" : /^(diag|found|garage|order|tune)$/.test(vn) ? "Меню" : y.part ? _[y.mod]?.def.t || "Вузол" : y.mod ? Hs[_[y.mod].def.g] || "Група" : y.grp ? "Уся машина" : XR.to ? "Звичайний вигляд" : y.ex > 0.02 ? "Зібрати" : anyJ() ? "Закрити все" : "",
      crumbs = () => {
        let P = Qt("#nav"); if (!P) return; let up = upName(), deep = !!(y.mod || y.grp || y.part || XR.to || y.ex > 0.02 || OR.to || PH.on || vn === "spot");
        P.replaceChildren(...[
          up && rt("button", { cls: "up1", onclick: () => { levelUp(); setTimeout(uNote, 60); } }, "‹ " + up),
          deep && up !== "Уся машина" && rt("button", { onclick: () => { whole(); setTimeout(uNote, 60); } }, "Уся машина"),
          UND.length > 0 && rt("button", { onclick: undo, title: "Повернути останню дію" }, "↶ Крок назад"),
          (deep || UND.length > 0) && rt("button", { onclick: resetAll }, "Скинути все"),
          rt("button", { cls: "hd", "aria-pressed": String(HIDE), onclick: () => { HIDE = !HIDE; document.body.classList.toggle("nohud", HIDE); try { localStorage.setItem("feroza-hide", HIDE ? "1" : ""); } catch {} E(); crumbs(); } }, HIDE ? "Показати панелі" : "Сховати панелі"),
        ].filter(Boolean));
      },
      /* знайдену деталь показати прямо на машині */
      spot = (P) => { FX.spot = P.id; let L1 = g.filter((q) => q.b === P.b && !q.gone); (y.mod || y.grp) && nt({ ex: 0, grp: null, mod: null, part: null, gk: 0 }, 0.8); vn = "spot"; begin(); FX.xb = !0; xShow(new Map(L1.map((q) => [q.id, [...RED, 0.92]]))); fit(L1, 3.4); H(); },
      cSpot = (z) => { let P = p[FX.spot]; z(rt("header", {}, rt("h2", {}, P.d.n), rt("button", { cls: "x", "aria-label": "Закрити", onclick: () => { xDrop(!0); vn = "tree"; home(); H(); } })), rt("p", { cls: "sub" }, P.m.def.t), rt("p", { cls: "pg" }, "Червоним показано, де деталь стоїть на машині."), rt("div", { cls: "acts" }, btn("Розібраний вузол", () => { xDrop(!0); vn = "tree"; ut(P.m.id, P.id); }, { cls: "main" }), btn("Уся машина", whole))); },
      show0 = () => { if (HIDE) { HIDE = !1; document.body.classList.remove("nohud"); try { localStorage.removeItem("feroza-hide"); } catch {} } },
      setSc = (v0, q) => { FX.sc = v0; Qe.to(x, { sc: v0, duration: 0.8 * Hi }); q || E(); };
    document.addEventListener("click", (P) => { P.target.closest?.("#card,#bar,#side,#nav,#stage") && setTimeout(uNote, 80); });
    addEventListener("keydown", (P) => { (P.metaKey || P.ctrlKey) && !P.shiftKey && P.key.toLowerCase() === "z" && !/INPUT|TEXTAREA/.test(document.activeElement?.tagName) && (P.preventDefault(), undo()); });
    try { HIDE = !!localStorage.getItem("feroza-hide"); HIDE && document.body.classList.add("nohud"); } catch {}
    innerWidth > 1379 && !SHOW && !_u && document.body.classList.add("list");
    SHOW || (FX.menu = 1);
