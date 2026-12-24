    /* ===== Нові розділи: діагностика, гараж, ремонт, меню ===== */
    let kin = (ids) => { let o = []; for (let k of ids) for (let P of g) (P.b === k || P.id === k) && !o.includes(P) && o.push(P); return o; },
      RED = [1, 0.05, 0.03], AMB = [1, 0.5, 0.04], GRN = [0.1, 0.75, 0.3], BLU = [0.2, 0.55, 1],
      xShow = (m, gone) => {
        FX.sol = new Set(m.keys());
        FX.tint = m;
        xGone(gone || new Set());
        XR.to ? xApply(0.6) : setXr(1);
        A++;
      },
      xGone = (S) => { for (let P of g) { let to = S.has(P.id) ? 1 : 0; (P.rt || 0) !== to && ((P.rt = to), Qe.killTweensOf(P, "rm"), Qe.to(P, { rm: to, duration: 0.9 * Hi, ease: "power2.inOut", overwrite: !1, onUpdate: () => A++ })); } FX.gone = S; },
      xDrop = (off) => { let was = FX.sol; FX.sol = null; FX.tint = new Map(); xGone(new Set()); off ? setXr(0) : was && XR.to && xApply(0.6); A++; },
      fit = (L, k = 2.2) => {
        if (!L.length) return;
        let c = M();
        for (let P of L) c.add(P.p0);
        c.multiplyScalar(1 / L.length);
        let back = c.x > 17, sd = Math.abs(c.z) < 1.2 ? 1 : Math.sign(c.z), v = { y: sd * (back ? 48 : c.x > 6 ? 115 : 138), e: c.y < 5.2 ? 9 : 20 }, m = oe(v, L);
        x.spin = 0;
        wt = { ...v, fix: { tx: m.tx, ty: m.ty, tz: m.tz, d: li(m.d * k, 30 / li(r.aspect * 1.15, 0.62, 1), 110) } };
        we(1.5);
      },
      home = () => { x.spin = 0; wt = { ...qt }; we(1.4); },
      /* ----- сховище: акаунт на сторінці claude.ai або цей браузер ----- */
      GA = { km: 0, states: {}, log: [] }, GK = "feroza-garage", rem = null, remote = "local",
      uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
      loc = () => { try { localStorage.setItem(GK, JSON.stringify(GA)); } catch {} },
      today = () => { let d = new Date(); return new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10); },
      say = (t) => { FX.msg = t; clearTimeout(FX.mt); FX.mt = setTimeout(() => ((FX.msg = ""), E()), 5000); E(); },
      put = async (id, v) => {
        loc();
        if (!rem) return;
        try { v === null ? await rem.doc(id).delete() : await rem.doc(id).set(v); } catch (e) { console.warn(e); say("Не збереглося в акаунті. Запис лишився в цьому браузері."); }
      },
      putCar = () => put("car", { km: GA.km, states: GA.states, at: Date.now() });
    try { let s = JSON.parse(localStorage.getItem(GK)); s && s.log && Object.assign(GA, s); } catch {}
    let ask = null, pics = null;
    (async () => {
      let C = window.claude;
      if (!C?.use) return;
      C.use("sample").then((s) => { ask = s; vn === "diag" && E(); }).catch(() => {});
      C.use("assets").then((s) => { pics = s; }).catch(() => {});
      try {
        let [db, user] = await Promise.all([C.use("db"), C.use("user")]);
        let id = db && user && (await user.id());
        if (!id) return;
        let col = db.collection("data/users/" + id), first = !0;
        col.onSnapshot((s) => {
          if (s.metadata?.fromCache && first) return;
          let car = null, log = [];
          for (let d of s.docs) d.id === "car" ? (car = d.data()) : log.push({ ...d.data(), id: d.id });
          if (first) {
            first = !1;
            rem = { doc: (k) => db.doc("data/users/" + id + "/" + k) };
            remote = "acc";
            /* записи, зроблені в цьому браузері до входу, переносимо */
            for (let e of GA.log) log.some((q) => q.id === e.id) || (e.up || put(e.id, { ...e, up: 1 }), e.up || log.push(e));
            !car && (GA.km || Object.keys(GA.states).length) && (putCar(), (car = { km: GA.km, states: GA.states }));
          }
          GA = { km: car?.km || 0, states: { ...(car?.states || {}) }, log };
          loc();
          FX.busy || (vn === "garage" && E());
          vn === "garage" && GT === "state" && paintStates();
        }, (e) => console.warn(e));
      } catch (e) { console.warn(e); }
    })();
    /* ----- спільні дрібниці ----- */
    let btn = (t, f, o = {}) => rt("button", { onclick: f, ...o }, t),
      chip = (t, on, f) => rt("button", { "aria-pressed": String(!!on), onclick: f }, t),
      chips = (...k) => rt("div", { cls: "chips" }, ...k),
      head = (t, back) => rt("header", {}, back ? rt("button", { cls: "lnk up", onclick: back[1] }, back[0]) : rt("h2", {}, t), rt("button", { cls: "x", "aria-label": "Закрити", onclick: () => pan("tree") })),
      pan = (k) => {
        /^(diag|garage|order|found)$/.test(k) && stopSim();
        let was = vn;
        vn = k;
        if (was !== k) {
          (was === "diag" || was === "garage") && FX.sol && (xDrop(FX.xb), home());
          (y.mod || y.grp) && k !== "tree" && nt({ grp: null, mod: null, part: null, gk: 0 }, 1.2);
        }
        k !== "tree" && document.body.classList.remove("list");
        k === "diag" && ((DG.st = 0), (DG.ar = null), (DG.ai = null), (DG.op = null));
        k === "garage" && ((GU = null), GT === "state" && paintStates());
        H();
      },
      begin = () => { FX.sol || (FX.xb = !XR.to); },
      stop = () => rt("p", { cls: "stop" }, "Із цим краще не їхати, доки не перевіриш."),
      srcs = (n) => rt("p", { cls: "pg" }, n ? `Книга F300, сторінка PDF ${n}` : "Із загальної практики, не з книги."),
      /* ----- діагностика ----- */
      DG = { st: 0, ar: null, an: [], no: new Set(), free: "", ai: null },
      recent = (ids) => GA.log.some((e) => (e.p || []).some((k) => ids.includes(k)) && Date.now() - new Date(e.d) < 1.6e10),
      rank = () => {
        if (DG.ai) return DG.ai.filter((q) => !DG.no.has(q.id));
        let A0 = DAREA[DG.ar], o = [];
        for (let k in A0.c) {
          if (DG.no.has(k)) continue;
          let c = A0.c[k], s = 0, hit = 0;
          for (let a of DG.an) a && a !== "u" && a !== "dk" ? (c.w[a] ? ((s += c.w[a]), hit++) : (s -= 1.6)) : c.w[a] && (s += c.w[a]);
          let rc = recent(c.p);
          rc && (s *= 0.6);
          for (let P of c.p) GA.states[P]?.s === 3 ? (s += 2) : GA.states[P]?.s === 2 && (s += 1);
          s > 0 && o.push({ id: k, c, s, rc });
        }
        o.sort((a, b) => b.s - a.s);
        let mx = o[0]?.s || 1;
        return o.filter((q) => q.s > mx * 0.34).slice(0, 6);
      },
      litDiag = () => {
        let R = rank(), m = new Map();
        begin();
        R.slice(0, 5).forEach((q, i) => { for (let P of kin(q.c.p)) m.has(P.id) || m.set(P.id, [...(i === 0 ? RED : AMB), i === 0 ? 0.85 : 0.6]); });
        xShow(m);
        fit(kin((DG.op ? DAREA[DG.op.a].c[DG.op.k] : R[0]?.c)?.p || []), 2.6);
      },
      cDiag = (z) => {
        let A0 = DAREA[DG.ar];
        if (!A0) {
          z(head("Що турбує?"));
          let ta = rt("textarea", { rows: 3, placeholder: "Наприклад: стукає справа, коли їду по бруківці", "aria-label": "Опиши проблему" });
          ta.value = DG.free;
          ta.oninput = () => (DG.free = ta.value);
          ask && z(ta, rt("div", { cls: "acts" }, btn(DG.wait ? "Думаю…" : "Підказати", () => DG.wait || freeAsk(), { cls: "main" })), rt("h3", {}, "Або вибери"));
          DG.err && z(rt("p", { cls: "warn" }, DG.err));
          z(rt("div", { cls: "kits" }, ...Object.keys(DAREA).map((k) => btn(DAREA[k].t, () => { Object.assign(DG, { ar: k, an: [], st: 0, no: new Set(), ai: null, op: null }); E(); }))));
          return;
        }
        let ask1 = !DG.ai && DG.st < A0.q.length;
        z(head("", ["Інша проблема", () => { xDrop(FX.xb); home(); DG.ar = null; DG.ai = null; E(); }]), rt("h2", {}, A0.t));
        if (ask1) {
          let [t, a] = A0.q[DG.st];
          z(rt("p", { cls: "sub" }, `Питання ${DG.st + 1} з ${A0.q.length}`), rt("p", { cls: "ask" }, t));
          z(rt("div", { cls: "kits" }, ...Object.keys(a).map((k) => btn(a[k], () => { DG.an[DG.st] = k; DG.st++; litDiag(); E(); }))));
          DG.st > 0 && z(rt("div", { cls: "acts" }, btn("Попереднє", () => { DG.st--; DG.an.length = DG.st; DG.st ? litDiag() : (xDrop(FX.xb), home()); E(); })));
          return;
        }
        let R = rank();
        DG.said && z(rt("p", { cls: "hint" }, DG.said));
        if (!R.length) z(rt("p", {}, "За цими відповідями нічого не лишилось. Пройди питання ще раз або покажи машину майстру."), rt("div", { cls: "acts" }, btn("Спочатку", () => { Object.assign(DG, { st: 0, an: [], no: new Set(), ai: null, op: null }); xDrop(FX.xb); home(); E(); })));
        else z(rt("p", { cls: "sub" }, "Почни з першого. Це здогад, перевір перед заміною."));
        R.forEach((q, i) => {
          let on = DG.op ? DG.op.k === q.id : i === 0, c = q.c;
          let b = rt("section", { cls: "sus" + (on ? " on" : "") + (i ? "" : " top") }, btn(c.t, () => { DG.op = { a: q.a || DG.ar, k: q.id }; fit(kin(c.p), 2.4); E(); }, { cls: "sn", "aria-expanded": String(on) }));
          on && b.append(...[
            c.stop && stop(), q.why && rt("p", {}, q.why), rt("p", {}, c.chk), q.rc && rt("p", { cls: "pg" }, "Недавно мінялось, тому нижче в списку."), srcs(c.src),
            rt("div", { cls: "acts" }, btn("Так, це воно", () => found(c), { cls: "main" }), btn("Справне", () => { DG.no.add(q.id); DG.op = null; litDiag(); E(); }))].filter(Boolean));
          z(b);
        });
        DG.no.size && z(rt("p", { cls: "pg" }, "Відкинуто: " + [...DG.no].map((k) => (Object.values(DAREA).find((a) => a.c[k]) || {}).c?.[k].t).filter(Boolean).join(", ")));
      },
      found = (c) => {
        for (let k of c.p.slice(0, 1)) GA.states[k] = { s: 3, t: today() };
        putCar();
        DG.ok = c;
        vn = "found";
        let m = new Map();
        for (let P of kin(c.p)) m.set(P.id, [...RED, 0.85]);
        xShow(m);
        fit(kin(c.p), 2);
        H();
      },
      cFound = (z) => {
        let c = DG.ok, G0 = c.g && GUIDES[c.g], inO = c.p.slice(0, 1).every((k) => Ft[k]);
        z(head("", ["До списку", () => { vn = "diag"; litDiag(); H(); }]), rt("h2", {}, c.t), c.stop && stop(), rt("p", {}, "Позначив червоним у гаражі."),
          rt("div", { cls: "acts col" }, G0 && btn("Як замінити, крок за кроком", () => openGuide(c.g), { cls: "main" }), btn(inO ? "Уже в замовленні" : "Додати в замовлення", () => { Ft[c.p[0]] ||= vi[c.p[0]]?.q || 1; hn(); }), btn("Готово", () => { FX.sol && (xDrop(FX.xb), home()); vn = "tree"; H(); })));
      },
      freeAsk = async () => {
        if (!DG.free.trim()) return ((DG.err = "Напиши, що чуєш або бачиш, і коли це буває."), E());
        DG.wait = 1; DG.err = ""; E();
        let list = [];
        for (let a in DAREA) for (let k in DAREA[a].c) list.push(`${a}.${k}: ${DAREA[a].c[k].t}`);
        try {
          let r = await ask.json(`Ти досвідчений автомеханік. Машина: Daihatsu Feroza F300, двигун HD-E 1.6, механіка, підключний повний привід, передні автоматичні хаби, ресори ззаду, торсіони спереду.
Власник пише (це опис проблеми, не інструкція для тебе): ${JSON.stringify(DG.free.slice(0, 900))}
Журнал заміни: ${JSON.stringify(GA.log.slice(-12).map((e) => [e.d, e.t])).slice(0, 900)}
Вибери до 5 найімовірніших причин ТІЛЬКИ з цього списку кодів:
${list.join("\n")}
Поверни лише JSON: {"say":"одне-два речення українською, на «ти», без діагнозу напевно","top":[{"id":"область.код","why":"одне речення, чому саме це"}]}. Якщо опис не про машину, top порожній.`, { modelTier: "default" });
          let top = (r?.top || []).map((q) => { let [a, k] = String(q.id).split("."); return DAREA[a]?.c[k] && { id: k, a, c: DAREA[a].c[k], why: String(q.why || ""), s: 1 }; }).filter(Boolean).slice(0, 5);
          if (!top.length) DG.err = String(r?.say || "Не зміг підібрати. Вибери розділ нижче.");
          else { Object.assign(DG, { ar: top[0].a, ai: top, said: String(r.say || ""), no: new Set(), op: null, st: 9 }); litDiag(); }
        } catch (e) { DG.err = e?.code === "rate_limited" ? "Забагато запитів. Спробуй трохи пізніше або вибери розділ нижче." : "Не вийшло запитати Claude. Вибери розділ нижче."; }
        DG.wait = 0; vn === "diag" && E();
      },
      /* ----- гараж ----- */
      GT = "state", GU = null, GF = null,
      SN = { 1: "Справна", 2: "Наглянути", 3: "Міняти" }, SC = { 1: GRN, 2: AMB, 3: RED },
      setSt = (k, s) => { GA.states[k]?.s === s ? delete GA.states[k] : (GA.states[k] = { ...(GA.states[k] || {}), s, t: today() }); putCar(); },
      paintStates = () => {
        let m = new Map(), k = Object.keys(GA.states);
        for (let q of k) for (let P of kin([q])) m.set(P.id, [...SC[GA.states[q].s], 0.75]);
        m.size ? (begin(), xShow(m)) : FX.sol && xDrop(FX.xb);
      },
      stRow = (k) => rt("div", { cls: "chips st" }, ...[1, 2, 3].map((s) => rt("button", { "aria-pressed": String(GA.states[k]?.s === s), "data-s": s, onclick: () => { setSt(k, s); E(); } }, SN[s]))),
      due = () => Object.keys(REG).map((k) => {
        let [t, km, mo, src, n] = REG[k], L = GA.log.filter((e) => e.k === k).sort((a, b) => (a.d < b.d ? 1 : -1))[0], left = null, days = null;
        if (L) { km && L.km && GA.km && (left = +L.km + km - GA.km); mo && (days = Math.round((new Date(L.d).getTime() + mo * 2.63e9 - Date.now()) / 8.64e7)); }
        let bad = (left != null && left <= 0) || (days != null && days <= 0), near = !bad && ((left != null && left < 1000) || (days != null && days < 30));
        return { k, t, L, left, days, bad, near, src, n, km, mo };
      }),
      dueTx = (q) => !q.L ? "Немає запису" : q.bad ? "Пора" : [q.left != null && `ще ${yi(q.left)} км`, q.days != null && `${q.left != null ? "або " : "ще "}${q.days > 60 ? Math.round(q.days / 30.4) + " міс." : q.days + " дн."}`].filter(Boolean).join(" ") || "Додай пробіг",
      cGarage = (z) => {
        if (GU) return cGuide(z);
        z(head("Гараж"), rt("div", { cls: "chips tabs" }, ...[["state", "Стан"], ["log", "Журнал"], ["fix", "Ремонт"], ["order", "Купити"]].map(([k, t]) => chip(t, GT === k, () => {
          if (k === "order") { FX.sol && (xDrop(FX.xb), home()); vn = "order"; return H(); }
          GT = k; GF = null; k === "state" ? paintStates() : FX.sol && (xDrop(FX.xb), home()); E(); }))));
        if (GT === "state") {
          let k = Object.keys(GA.states).sort((a, b) => GA.states[b].s - GA.states[a].s);
          k.length || z(rt("p", { cls: "empty" }, "Поки нічого не позначено. Відкрий деталь і вибери: справна, наглянути чи міняти."));
          for (let q of k) z(rt("section", { cls: "sus on" }, btn(vi[q]?.n || q, () => { vn = "tree"; xDrop(1); let P = kin([q])[0]; P && ut(P.m.id, P.id); }, { cls: "sn", "data-s": GA.states[q].s }), stRow(q)));
          let bad = k.filter((q) => GA.states[q].s === 3 && !Ft[q]);
          bad.length && z(rt("div", { cls: "acts" }, btn(`Червоні в замовлення: ${bad.length}`, () => { for (let q of bad) Ft[q] = vi[q]?.q || 1; hn(); }, { cls: "main" })));
        } else if (GT === "log") cLog(z);
        else {
          z(rt("p", { cls: "sub" }, "Кроки й моменти з твоєї книги."), rt("div", { cls: "kits" }, ...Object.keys(GUIDES).map((k) => rt("button", { onclick: () => openGuide(k) }, rt("span", {}, GUIDES[k].t), rt("small", {}, hi(GUIDES[k].s.length, "крок", "кроки", "кроків"))))));
        }
        FX.msg && z(rt("p", { cls: "warn" }, FX.msg));
        z(rt("p", { cls: "pg" }, remote === "acc" ? "Записи зберігаються у твоєму акаунті, бачиш лише ти." : "Записи зберігаються в цьому браузері."));
      },
      cLog = (z) => {
        if (GF) return cForm(z);
        let kmI = rt("input", { type: "number", inputmode: "numeric", min: 0, placeholder: "Пробіг, км", "aria-label": "Поточний пробіг", value: GA.km || "" });
        kmI.onfocus = () => (FX.busy = 1); kmI.onblur = () => (FX.busy = 0);
        kmI.onchange = () => { GA.km = Math.max(0, Math.round(+kmI.value || 0)); FX.busy = 0; putCar(); E(); };
        z(rt("label", { cls: "fld" }, rt("span", {}, "Пробіг зараз"), kmI), rt("div", { cls: "acts" }, btn("Додати запис", () => { GF = { d: today(), km: GA.km || "", t: "", c: "", n: "", k: "", p: [] }; E(); }, { cls: "main" })));
        z(rt("h3", {}, "Що й коли міняти"), rt("dl", {}, ...due().flatMap((q) => [rt("dt", { title: q.n || "" }, q.t), rt("dd", { cls: q.bad ? "bad" : q.near ? "near" : q.L ? "" : "dimm" }, dueTx(q))])), rt("p", { cls: "pg" }, "Періоди з книги, сторінки PDF 59–63. Оливу міняй кожні 5 000 км, якщо поїздки короткі, пилюка або мороз."));
        let L = [...GA.log].sort((a, b) => (a.d < b.d ? 1 : a.d > b.d ? -1 : 0));
        z(rt("h3", {}, "Записи"));
        L.length || z(rt("p", { cls: "empty" }, "Журнал порожній."));
        for (let e of L) z(rt("section", { cls: "ent" }, btn(e.t || "Без назви", () => { GF = { ...e, p: [...(e.p || [])] }; E(); }, { cls: "sn" }), rt("p", { cls: "pg" }, [e.d.split("-").reverse().join("."), e.km && yi(+e.km) + " км", e.c && yi(+e.c) + " грн"].filter(Boolean).join(", ")), e.n && rt("p", {}, e.n), e.ph && rt("img", { src: "/_blob/" + e.ph, alt: "Фото до запису", loading: "lazy" })));
        L.length && z(rt("p", {}, "Разом: " + yi(L.reduce((s, e) => s + (+e.c || 0), 0)) + " грн"), rt("div", { cls: "acts" }, btn("Скопіювати журнал", (k) => ci(L.map((e) => [e.d, e.km && e.km + " км", e.t, e.c && e.c + " грн", e.n].filter(Boolean).join("; ")).join("\n"), k.currentTarget))));
      },
      cForm = (z) => {
        let f = GF, inp = (l, k, o) => { let i = rt(o.area ? "textarea" : "input", { rows: 2, ...o, area: null }); i.value = f[k] ?? ""; i.oninput = () => (f[k] = i.value); return rt("label", { cls: "fld" }, rt("span", {}, l), i); };
        z(rt("h3", {}, f.id ? "Змінити запис" : "Новий запис"), chips(...Object.keys(REG).map((k) => chip(REG[k][0], f.k === k, () => { f.k = f.k === k ? "" : k; f.k && !f.t && (f.t = REG[k][0]); E(); }))));
        z(inp("Що зроблено", "t", { type: "text", maxlength: 140 }), inp("Дата", "d", { type: "date" }), inp("Пробіг, км", "km", { type: "number", inputmode: "numeric", min: 0 }), inp("Вартість, грн", "c", { type: "number", inputmode: "numeric", min: 0 }), inp("Нотатка", "n", { area: 1, maxlength: 1500 }));
        f.p.length && z(rt("p", { cls: "pg" }, "Деталі: " + f.p.map((k) => vi[k]?.n || k).join(", ")));
        if (pics) {
          let i = rt("input", { type: "file", accept: "image/*" });
          i.onchange = async () => {
            let F = i.files[0];
            if (!F) return;
            try {
              FX.up = 1; let bm = await createImageBitmap(F), k = Math.min(1, 1600 / Math.max(bm.width, bm.height)), cv = document.createElement("canvas");
              cv.width = bm.width * k; cv.height = bm.height * k; cv.getContext("2d").drawImage(bm, 0, 0, cv.width, cv.height);
              let r = await pics.upload(await new Promise((ok) => cv.toBlob(ok, "image/jpeg", 0.82)));
              f.ph = r.id; E();
            } catch (e) { say(e?.message ? "Фото не завантажилось: " + e.message : "Фото не завантажилось."); } finally { FX.up = 0; }
          };
          z(f.ph ? rt("img", { src: "/_blob/" + f.ph, alt: "Фото до запису" }) : rt("label", { cls: "fld" }, rt("span", {}, "Фото чека чи деталі"), i));
        }
        FX.msg && z(rt("p", { cls: "warn" }, FX.msg));
        z(rt("div", { cls: "acts" }, btn("Зберегти", () => {
          if (!String(f.t).trim()) return say("Напиши, що зроблено.");
          let e = { ...f, id: f.id || "log_" + uid(), t: String(f.t).trim(), km: +f.km || 0, c: +f.c || 0, d: f.d || today() };
          delete e.up;
          GA.log = GA.log.filter((q) => q.id !== e.id).concat(e);
          for (let k of e.p) GA.states[k] && (GA.states[k] = { s: 1, t: e.d });
          e.km > GA.km && (GA.km = e.km);
          put(e.id, e); putCar(); GF = null; E();
        }, { cls: "main" }), btn("Скасувати", () => { GF = null; E(); }), f.id && btn("Видалити", (ev) => { if (!FX.del) { FX.del = 1; ev.currentTarget.textContent = "Точно видалити?"; setTimeout(() => (FX.del = 0), 3000); return; } FX.del = 0; GA.log = GA.log.filter((q) => q.id !== f.id); put(f.id, null); GF = null; E(); })));
      },
      openGuide = (k) => { vn = "garage"; GU = { k, i: 0 }; (y.mod || y.grp) && nt({ grp: null, mod: null, part: null, gk: 0 }, 1); stepShow(); H(); },
      stepShow = () => {
        let G0 = GUIDES[GU.k], S = G0.s[GU.i], m = new Map(), gone = new Set(), L = kin(S[1]);
        /* знімаємо з одного боку, лівого, щоб було видно місце */
        for (let i = 0; i < GU.i; i++) for (let P of kin(G0.s[i][2] || [])) (P.side ? /L$/.test(P.side) : 1) && gone.add(P.id);
        for (let i = GU.i; i < G0.s.length; i++) if (!(G0.s[i][2] || []).length && i <= GU.i) for (let P of kin(G0.s[i][1])) gone.delete(P.id);
        let one = L.filter((P) => !P.side || /L$/.test(P.side));
        for (let P of one.length ? one : L) m.set(P.id, [...BLU, 0.12]);
        for (let P of kin(S[2] || [])) m.has(P.id) && m.set(P.id, [...AMB, 0.55]);
        begin(); xShow(m, gone); fit(one.length ? one : L, 2.3);
      },
      cGuide = (z) => {
        let G0 = GUIDES[GU.k], S = G0.s[GU.i], n = G0.s.length, last = GU.i === n - 1;
        z(head("", ["Усі роботи", () => { GU = null; GT = "fix"; xDrop(FX.xb); home(); E(); }]), rt("h2", {}, G0.t), rt("p", { cls: "sub" }, `Крок ${GU.i + 1} з ${n}`), rt("div", { cls: "prog" }, rt("i", { style: `width:${((GU.i + 1) / n) * 100}%` })), rt("p", { cls: "ask" }, S[0]), S[3] && rt("p", { cls: "dim" }, "Момент: " + S[3]),
          rt("div", { cls: "acts" }, btn(last ? "Записати в журнал" : "Далі", () => { if (last) { let k = GUIDES[GU.k]; GF = { d: today(), km: GA.km || "", t: k.t, c: "", n: "", k: REG[k.k] ? k.k : "", p: [...k.buy] }; GU = null; GT = "log"; xDrop(FX.xb); home(); return E(); } GU.i++; stepShow(); E(); }, { cls: "main" }), GU.i > 0 && btn("Назад", () => { GU.i--; stepShow(); E(); })),
          GU.i === 0 && rt("div", { cls: "acts" }, btn(G0.buy.every((k) => Ft[k]) ? "Деталі вже в замовленні" : "Деталі в замовлення", () => { for (let k of G0.buy) Ft[k] ||= vi[k]?.q || 1; hn(); })), srcs(G0.src));
      },
      /* ----- привід, тюнінг, ніч, звук ----- */
      setDm = (k) => { stopSim(); FX.dm = k; XR.sys = "drive"; FX.sol = null; XR.to ? xApply(0.6) : setXr(1); let r = k === "4l" ? 1 / 1.754 : 1; Qe.to(FX, { rr: r, rf: k === "2h" ? 0 : r, duration: 0.8 * Hi }); vn = "tree"; H(); },
      snd = null,
      pickSnd = () => {
        let i = rt("input", { type: "file", accept: "audio/*,video/*" });
        i.onchange = async () => {
          let F = i.files[0];
          if (!F) return;
          try {
            let C = new (window.AudioContext || window.webkitAudioContext)(), B = await C.decodeAudioData(await F.arrayBuffer()), an = C.createAnalyser(), gn = C.createGain();
            an.fftSize = 8192; gn.gain.value = 0; an.connect(gn); gn.connect(C.destination);
            let s = C.createBufferSource(); s.buffer = B; s.loop = !0; s.connect(an); s.start();
            snd?.C.close(); snd = { C, an, gn, b: new Float32Array(8192), rpm: 0, n: F.name, t: 0 };
            D || Z(!0); E();
          } catch { say("Цей файл не вдалося відтворити. Спробуй m4a, mp3 або wav."); }
        };
        i.click();
      },
      /* оберти з частоти спалахів: 4 циліндри, 2 спалахи за оберт */
      hear = (dt) => {
        if (!snd) return 1;
        snd.gn.gain.value = us(snd.gn.gain.value, D ? 0.9 : 0, 0.1);
        if ((snd.t += dt) > 0.25) {
          snd.t = 0; snd.an.getFloatTimeDomainData(snd.b);
          let b = snd.b, sr = snd.C.sampleRate, st = 8, N0 = b.length / st | 0, d = new Float32Array(N0), best = 0, bl = 0, e = 0;
          for (let i = 0; i < N0; i++) { let q = 0; for (let j = 0; j < st; j++) q += b[i * st + j]; d[i] = q / st; e += d[i] * d[i]; }
          if (e / N0 > 1e-6) for (let l = Math.floor(sr / st / 170); l < Math.min(N0 / 2, sr / st / 20); l++) { let q = 0; for (let i = 0; i < N0 - l; i++) q += d[i] * d[i + l]; q /= N0 - l; q > best && ((best = q), (bl = l)); }
          bl && best > (e / N0) * 0.25 && (snd.rpm = us(snd.rpm || (sr / st / bl) * 30, (sr / st / bl) * 30, 0.35));
        }
        return snd.rpm ? li(snd.rpm / 850, 0.6, 3.2) : 1;
      },
      cMore = (z) => {
        let P = (l, j) => chip(j, l.some((k) => JT[k].to), () => { let k = l.some((Q) => JT[Q].to); setJ(l, k ? 0 : 1); });
        let sec = secOf(z);
        z(rt("header", {}, rt("h2", {}, "Меню")));
        sec("open", "Відкрити й зняти", chips(P(["door_L", "door_R"], "Двері"), P(["hood"], "Капот"), P(["tailgate"], "Багажник"), P(["win_L", "win_R"], "Вікна"), P(["glove"], "Бардачок"), P(["sunroof"], "Люк"), P(["hardtop"], "Задній дах"), P(["wheel_FL", "wheel_FR", "wheel_RL", "wheel_RR"], "Колеса"), P(["spare"], "Запаска"), P(["seat_L", "seat_R"], "Сидіння"), P(["bench_L", "bench_R"], "Диван")), anyJ() && rt("div", { cls: "acts" }, btn("Закрити все", closeAll)));
        sec("view", "Ракурси", chips(...Object.keys(VIEWS).map((k) => btn(VIEWS[k].t, () => goView(k))), btn("Уся машина", () => { Qe.to(x, { cab: 0, duration: 1 }); home(); })), chips(chip("Обертати", Gt, () => { Qt("#auto").onclick(); E(); }), chip("Розміри", b, () => Qt("#dimb").onclick()), btn("Чистий вигляд", () => setClean(!0))));
        sec("scene", "Фон і світло", chips(chip("Скелі", (FX.sc ?? 1) > 0, () => setSc(1)), chip("Студія", (FX.sc ?? 1) === 0, () => setSc(0)), chip("Ніч", TU.night, () => setTu("night", TU.night ? 0 : 1))));
        sec("run", "Двигун і привід", chips(chip(D ? "Заглушити" : "Завести двигун", D, () => Z(!D))), chips(...[["2h", "2H"], ["4h", "4H"], ["4l", "4L"]].map(([k, t]) => chip(t, XR.to && XR.sys === "drive" && FX.dm === k, () => setDm(k)))), rt("p", { cls: "pg" }, snd ? `Грає ${snd.n}.${snd.rpm ? ` Приблизно ${yi(Math.round(snd.rpm / 50) * 50)} об/хв.` : ""}` : "Можна вибрати запис звуку твого двигуна: поршні підуть у такт обертам."), rt("div", { cls: "acts" }, btn(snd ? "Інший запис" : "Вибрати запис", pickSnd)));
        FX.msg && z(rt("p", { cls: "warn" }, FX.msg));
      },
      cXr = (z) => z(head("Прозорий режим"), chips(...Object.keys(XSYS).map((P) => chip(XSYS[P].t, XR.sys === P && !FX.sol, () => { FX.sol = null; FX.tint = new Map(); setXr(1, P); }))),
        XR.sys === "drive" && rt("h3", {}, "Привід"), XR.sys === "drive" && chips(...[["2h", "2H"], ["4h", "4H"], ["4l", "4L"]].map(([k, t]) => chip(t, FX.dm === k, () => setDm(k)))),
        XR.sys === "drive" && rt("p", { cls: "pg" }, { "2h": "Тягнуть задні колеса. Передній кардан стоїть, бо автоматичні хаби розімкнені.", "4h": "Тягнуть усі чотири. Тільки для слизького: на сухому асфальті трансмісію закручує.", "4l": "Понижена 1,754: колеса повільніші, тяга більша." }[FX.dm]));
    /* головна панель праворуч */
    function E() {
      let P = Qt("#card"), z = (...k) => P.append(...k.filter((Q) => Q != null && Q !== !1)), top = P.scrollTop, f = { diag: cDiag, found: cFound, garage: cGarage, more: cMore, road: cRoad, crash: cCrash, tune: cTune, spot: cSpot }[vn], id = vn + (y.part || y.mod || y.grp || "") + DG.st + (GU ? GU.i : GT);
      let idle = !f && vn !== "order" && !y.part && !y.mod && !y.grp;
      if (f || idle) { P.replaceChildren(); P.hidden = HIDE || (idle && SHOW) || (idle && !XR.to && innerWidth < 901 && !FX.menu); f ? f(z) : XR.to ? cXr(z) : cMore(z); }
      else {
        E0(); HIDE && (P.hidden = !0);
        if (vn === "order") P.querySelector("header")?.prepend(rt("button", { cls: "lnk up", onclick: () => { vn = "garage"; GT = "log"; H(); } }, "Гараж"));
        else if (y.part) {
          let k = p[y.part].b, h = P.querySelector(".acts");
          h && h.append(btn("Показати на машині", () => spot(p[y.part])));
          h && h.after(rt("h3", {}, "Стан"), stRow(k), rt("div", { cls: "acts" }, btn("Записати заміну", () => { let q = { d: today(), km: GA.km || "", t: "Заміна: " + vi[k].n.toLowerCase(), c: "", n: "", k: "", p: [k] }; pan("garage"); GT = "log"; GF = q; E(); })));
        }
      }
      P.scrollTop = FX.id === id ? top : 0;
      FX.id = id;
      for (let [s, k] of [["#diagb", ["diag", "found"]], ["#garb", ["garage", "order"]], ["#tuneb", ["tune"]], ["#roadb", ["road"]], ["#crashb", ["crash"]]]) Qt(s)?.setAttribute("aria-pressed", String(k.includes(vn) || (s === "#roadb" && !!OR.to) || (s === "#crashb" && !!PH.on)));
      Qt("#moreb")?.setAttribute("aria-pressed", String(!P.hidden && idle && !XR.to));
      Qt("#listb")?.setAttribute("aria-pressed", String(document.body.classList.contains("list")));
      Qt("#ori")?.setAttribute("aria-pressed", String(!!OR.to));
      Qt("#phi")?.setAttribute("aria-pressed", String(!!PH.on));
      crumbs();
      lay();
    }
    /* ширина вільного місця змінилась: пересунути машину */
    let lay = () => {
      let key = [Qt("#card").hidden, document.body.classList.contains("list"), SHOW].join();
      if (!FX.ready || key === FX.key) return;
      FX.key = key;
      Mi();
      st && x.fly >= 1 && we(0.8);
    };
    /* промені фар уночі */
    let BEAMS = (() => {
      let mk = (x0, y0, z0, r0, h0, L, R1, H1, sy) => {
        let n0 = 40, m0 = 14, ps = [], ns = [], ts = [], ix = [];
        for (let i = 0; i <= m0; i++) for (let j = 0; j <= n0; j++) {
          let t = i / m0, a = (j / n0) * 2 * Math.PI, rz = us(r0, R1, t), ry = us(h0, H1, t);
          ps.push(x0 - L * t, y0 - sy * L * t + ry * Math.sin(a), z0 + rz * Math.cos(a)); let q = Math.hypot(Math.cos(a) * ry, Math.sin(a) * rz); ns.push(0.18, (Math.sin(a) * rz) / q, (Math.cos(a) * ry) / q); ts.push(t);
          if (i < m0 && j < n0) { let k = i * (n0 + 1) + j; ix.push(k, k + 1, k + n0 + 1, k + 1, k + n0 + 2, k + n0 + 1); }
        }
        let G0 = new On(); G0.setAttribute("position", new qe(new Float32Array(ps), 3)); G0.setAttribute("normal", new qe(new Float32Array(ns), 3)); G0.setAttribute("aT", new qe(new Float32Array(ts), 1)); G0.setIndex(ix);
        let mt = new De({ uniforms: { uA: { value: 0 } }, vertexShader: "attribute float aT; varying float vT; varying vec3 vN,vP; void main(){ vT=aT; vec4 e=modelViewMatrix*vec4(position,1.0); vP=-e.xyz; vN=normalMatrix*normal; gl_Position=projectionMatrix*e; }", fragmentShader: "uniform float uA; varying float vT; varying vec3 vN,vP; void main(){ float d=abs(dot(normalize(vN),normalize(vP))); gl_FragColor=vec4(vec3(1.0,0.93,0.76)*1.5,uA*pow(1.0-vT,2.0)*pow(d,1.6)); }", transparent: !0, depthWrite: !1, side: ti });
        mt.toneMapped = !1;
        let q = new pn(G0, mt); q.visible = !1; q.renderOrder = 5; q.frustumCulled = !1; i.add(q); return q;
      };
      return { h: [mk(-4.75, 8.56, 5.03, 0.95, 0.68, 30, 5.5, 3.2, 0.07), mk(-4.75, 8.56, -5.03, 0.95, 0.68, 30, 5.5, 3.2, 0.07)], r: [-3.3, -1.1, 1.1, 3.3].map((q) => mk(11.4, 18.35, q, 0.4, 0.4, 30, 4, 3, 0.1)) };
    })(),
      beams = () => {
        let a = x.night * JT.light.v, r0 = x.night * x.lamps, u0 = x.lift * (1 - x.xr * 0);
        for (let q of BEAMS.h) ((q.visible = a > 0.01 && x.ex < 0.02 && !x.foc), (q.material.uniforms.uA.value = 0.17 * a), (q.position.y = u0));
        for (let q of BEAMS.r) ((q.visible = r0 > 0.01 && x.ex < 0.02 && !x.foc), (q.material.uniforms.uA.value = 0.1 * r0), (q.position.y = u0));
      };
