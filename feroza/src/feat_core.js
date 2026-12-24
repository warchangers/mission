    /* ===== Стан додаткових режимів: підсвітка, зняті деталі, привід, тюнінг, ніч ===== */
    let FX = { tint: new Map(), sol: null, gone: new Set(), ready: !1, dm: "4h", key: "" },
      FRONTD = /^(prop_front|fdiff_|driveshaft|cv_|transfer_(front_shaft|chain|sprockets))/,
      LIFT0 = (P) => /_(FL|FR|RL|RR)$/.test(P.id) || /^(front_hub|rear_axle|wheels)$/.test(P.m.id) ? 0 : /^knuckle|_ball|tie_rod_out/.test(P.id) ? 0.1 : P.m.id === "rear_susp" ? (/^leaf|ubolt/.test(P.id) ? 0.25 : 0.6) : P.m.id === "front_susp" || /^(cv_|driveshaft|tie_rod)/.test(P.id) ? 0.5 : /^prop_rear/.test(P.id) ? 0.5 : 1,
      RIMP = (P) => /^rim_/.test(P.id),
      TYRE = (P) => /^tyre/.test(P.id) && !/SP$/.test(P.id),
      NIGHTL = (P) => /^(gauge_scale|gauge_needles|gauge_pod_scale|gauge_pod_needles|damper_switch_text)$/.test(P.id);
