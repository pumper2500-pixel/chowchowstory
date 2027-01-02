  // ===== v370: ซื้อของกินแล้วเห็นคนขายทำและเสิร์ฟให้น้องจริง ทุกร้านที่มีคนขาย =====
  // กดซื้อ → กริ๊ง ปุ๊ป → ตัดภาพไปที่มือคนขาย (หลายมุมแบบหนังทำอาหาร) → ยื่นข้ามเคาน์เตอร์ → น้องรับเข้าปาก → กลับมาเล่นต่อ · กดปุ่มเดิมเพื่อข้าม
  const SV = { on: null, seen: new Map(), go: !1, g: null, day: {} };
  const SV_SAY = ["ได้แล้วจ้า ระวังร้อนนะลูก", "ของน้องข้าวต้มเสร็จแล้ว", "ทำสุดฝีมือเลยนะ อ้าปากเลย", "มา ๆ รับไป หอมไหม"];
  // [ขั้น, เริ่มวินาที, จบวินาที, กล้อง[x,y,z], มองที่[x,y,z], fov] · พิกัดเทียบเท้าคนขาย หันหน้าไป +z
  const SV_MAKE = {
    ramen: { set: (s, q, a) => { const C = RMN.w.C, i = RMW_T.findIndex((x) => x[0] === s); C.i = i; C.q = q; C.f = 0; C.jump = null; void a; }, shots: [["nest", .2, 2.2, [.95, 1.62, 1.75], [.12, .82, .50], 36], ["soup", 4.15, 6.2, [.10, 1.60, 1.65], [-.38, .78, .50], 36], ["lift", .2, 2.2, [.75, 1.30, 1.80], [.18, .92, .50], 34], ["drop", .1, 1.55, [-.15, 1.62, 1.50], [-.50, .76, .50], 32], ["top", 3.2, 7.9, [-.95, 1.66, 1.50], [-.62, .72, .50], 30]] },
    coco: { set: (s, q, a) => { const C = COCO; if (a.first) { C.id = a.id || 3; C.req = null; C.cutM.color.setHex(COCO_ID[C.id][1]); C.B.m.color.setHex(COCO_ID[C.id][0]); C.B.set(0); C.cupL.scale.y = .001; C.done1 = 0; C.srv.visible = !1; } if (s === "blend") C.B.set(.105); if (s === "pour") C.B.set(.165); C.i = COCO_T.findIndex((x) => x[0] === s); C.st = s; C.q = q; }, shots: [["pick", .2, 1.4, [.35, 1.35, 1.55], [.35, .62, .42], 40], ["cut", .3, 3.7, [.85, 1.18, 1.10], [.50, .56, .42], 34], ["fruit2", .1, 1.4, [.62, 1.15, 1.35], [.30, .68, .42], 34], ["blend", .1, 2.4, [.10, .98, 1.35], [.20, .72, .42], 32], ["pour", .1, 2.15, [-.35, .95, 1.30], [.02, .66, .44], 30]] },
    chicken: { set: (s, q) => { CHK.st = s; CHK.q = q; }, shots: [["baste", .3, 2.9, [.55, 1.10, 1.70], [-.05, .52, .30], 36], ["turn", .3, 2.5, [-.70, 1.05, 1.55], [-.10, .58, .30], 34]] },
    grill: { set: (s, q) => { GRL.st = s; GRL.q = q; }, shots: [["flip", .2, 2.7, [.70, 1.20, 1.45], [.05, .62, .42], 34], ["fan", .1, 1.7, [-.65, 1.25, 1.65], [.05, .66, .40], 38], ["flip", .4, 2.4, [.15, 1.35, 1.35], [.05, .60, .42], 30]] },
    sea: { set: (s, q) => { const C = SFB.C; C.st = s; C.q = q; }, shots: [["cut", 0, 2.4, [.65, 1.20, 1.60], [0, .62, .40], 34], ["cut", 2.4, 4.6, [-.40, 1.42, 1.30], [0, .58, .42], 28]] },
    bakery: { set: (s, q) => { const C = BKY.C; C.i = BKW_T.findIndex((x) => x[0] === s); C.q = q; C.st = null; C.f = 0; }, shots: [["knead", .2, 2.4, [.55, 1.35, 1.45], [0, .55, .40], 34], ["cut", .2, 2.0, [-.50, 1.25, 1.35], [0, .55, .40], 32], ["shape", .3, 2.2, [.50, 1.18, 1.25], [.10, .55, .40], 32], ["push", .1, 1.45, [-.75, 1.35, .9], [.70, .72, -.30], 44], ["back", .7, 1.85, [.75, 1.45, 1.75], [.45, .66, .30], 40], ["show", 0, 1.3, [.55, 1.15, 1.35], [.37, .56, .42], 30]] },
    cafe: { set: (s, q) => { const C = CAF.w.C; C.i = CAF_T.findIndex((x) => x[0] === s); C.q = q; C.f = 0; C.jump = null; C.bx = { grind: -.10, tamp: .02, brew: .30, steam: .84, pour: .34 }[s] ?? C.bx; }, shots: [["grind", .4, 2.4, [-1.35, 1.10, .62], [-.52, .70, .60], 36], ["tamp", .3, 2.1, [.36, 1.02, .46], [-.14, .60, .64], 38], ["brew", .4, 2.9, [.92, .98, .50], [.25, .68, .70], 30], ["steam", .4, 2.7, [1.60, 1.02, .42], [.82, .68, .60], 32], ["pour", .9, 3.7, [-.60, 1.16, .44], [.17, .72, .60], 34]] },
    mart: { set: (s) => { const V = SV.on; V.mw = { ...(V.mw ?? {}), s, q: 0 }; }, shots: [["put", 0, 2.95, [.03, .86, .14], [.01, .555, .80], 62], ["press", 0, 1.35, [-.44, .92, .18], [-.14, .56, .66], 34], ["spin", 0, 3.3, [.06, .74, .26], [.055, .555, .74], 40], ["out", 0, 2.35, [.10, .86, .12], [.03, .58, .78], 62]] },
    any: { set: () => {}, shots: [["", 0, 1.8, [.75, 1.25, 1.75], [0, .72, .35], 36], ["", 0, 1.6, [-.55, 1.35, 1.40], [0, .70, .38], 32]] },
  };
  // เรียกก่อนท่าทำงานประจำร้านทุกเฟรม: จดคนขายที่อยู่ใกล้ และยึดร่างไว้ตอนยื่นของ · คืน true = ฉากคุมท่าเองแล้ว
  function svHook(rig, s) { let e = SV.seen.get(rig); if (!e) { if (!rig.bones) return !1; SV.seen.set(rig, (e = { rig, s, C: wkInit(rig, K) })); } e.t = performance.now(); const S = SV.on; return !!(S && S.e === e && (S.st === "give" || S.rc && S.st === "make")); }
  const svRate = (rig, dt) => (SV.on?.e.rig === rig ? dt * SV.on.rate : dt);
  function svKind(e) { if (e.mart) return "mart"; const w = e.s?.clerk?.work, r = e.rig; return r === RMN.rig ? "ramen" : r === COCO.s ? "coco" : r === GRL.s ? "grill" : w === chickenWork ? "chicken" : w === seaWork ? "sea" : w === bkWork ? "bakery" : w === cafWork ? "cafe" : "any"; }
  function svTry(k, l, ex) {
    if (SV.go || SV.on || Se && !(NW_WARM.has(k) && [...SV.seen.values()].some((e) => e.mart?.a === Se)) || ccsArc || ccsRide || ccsBath || ccsItemKind(k) !== "food" && !/^st:/.test(k)) return !1; const d = Le[0], now = performance.now(); if (!d?.rig || (typeof ccsBuyHow != "undefined" && ccsBuyHow === "eat" && ccsHold)) return !1; let b = null, bq = Se ? 30 : 5.6; for (const e of SV.seen.values()) { if (now - e.t > 700 || !!e.mart !== !!Se) continue; const p = e.rig.root.getWorldPosition(new H()), q = Math.hypot(p.x - d.pos.x, p.z - d.pos.z); if (q < bq) { bq = q; b = e; } } if (!b) return !1;
    if (b.mart) { const C = b.mart.L[0]; C.x = NWM.x + .02; C.z = Jr.counter.z + .80; C.yaw = Math.PI; const p9 = b.mart.a.group.localToWorld(new H(C.x, C.y, C.z)), r9 = b.rig.root; r9.parent && r9.parent !== K && r9.parent.worldToLocal(p9); r9.position.copy(p9); r9.rotation.set(0, Math.PI, 0); b.rig.root.updateWorldMatrix(!0, !1); }   // v382: แคชเชียร์ไปยืนหน้าไมโครเวฟก่อนตัดภาพ
    bkDoorSnap(b.rig); const kind = svKind(b), M1 = SV_MAKE[kind], how = typeof ccsBuyHow != "undefined" ? ccsBuyHow : null, rp = b.rig.root.getWorldPosition(new H()), yw = kind === "bakery" ? BKY.C?.y0 ?? b.s?.yaw ?? 0 : (() => { const q = b.rig.root.getWorldQuaternion(new At()); return b.s?.yaw ?? 2 * Math.atan2(q.y, q.w); })(); if (kind === "bakery" && !BKY.C || kind === "ramen" && !RMN.w?.C || kind === "sea" && !SFB.C) return !1;
    if (b.s?.at && kind === "chicken") rp.set(b.s.at.x, rp.y, b.s.at.z); if (kind === "coco" && COCO.h0) b.rig.root.parent.localToWorld(rp.copy(COCO.h0)); if (kind === "grill" && GRL.h0) b.rig.root.parent.localToWorld(rp.copy(GRL.h0));   /* v401: จุดยืนตั้งต้นจริง (มือเอื้อมไกลทำให้ตัวเลื่อนอยู่) */ if (kind === "ramen") { rp.set(RMN.at.x, RMN.at.y, RMN.at.z); } if (kind === "cafe") rp.set(cfX(.2), CAF.PY, cfZ(CAF.w.cz - .92)); if (kind === "bakery" && b.s) rp.set(b.s.at.x, rp.y, b.s.at.z); const g = SV.g ??= new J(); K.add(g); g.position.copy(rp); g.rotation.set(0, yw, 0); g.updateMatrixWorld(!0);
    const S = SV.on = { p0: b.rig.root.position.clone(), r0: b.rig.root.rotation.y, y0: b.rig.yaw, e: b, kind, k, l, ex, how, i: -1, q: 0, t: 0, st: "make", rate: 1.18, g, yw, pos: d.pos.clone(), dir: d.dir, entryYaw: d.rig.yaw, player: d, sv: null, a: { first: !0, id: /^st:/.test(k) ? (CCS_HARBOR_DRINK.find((x) => "st:" + x[1] === k) ?? [0])[0] : 0 } };
    if (kind === "ramen") { const C = RMN.w.C, n = "st:" + 0, rk = RMN_K.find((x) => "st:" + x[0] === k)?.[7] ?? "chashu"; void n; S.sv = { i: C.i, q: C.q }; RMN.w.force = rmwMine(rk); } S.eat = (how ? how === "eat" : !0) && !ccsHold && !(typeof ccsJobHas == "function" && ccsJobHas()); svItem(S); ccsSafe(ckStart, S); try { ccsSfx("cine_ding", { v: .7 }) || ke("coin"); } catch {} setTimeout(() => ke("pop"), 170); svBars(1, l); d.vel?.set?.(0, 0, 0); return !0;
  }
  // โมเดลของที่สั่ง ขนาดจริงพอดีมือ
  // v384: เตรียมให้เสร็จทั้งปั้น สร้าง shader และวาดจริงทีละชิ้น (เล็กจนมองไม่เห็น) ก่อนค่อยโชว์ — เดิมโชว์ทันทีที่กดซื้อ การ์ดจอต้องเตรียมทั้งจานในเฟรมเดียว ภาพเลยค้างตอนเข้าไมโครเวฟ
  function svPrep(k, w = .30) {
    if (SV.pp?.k === k && SV.pp.w === w) return SV.pp; if (SV.pp) { SV.pp.dead = 1; SV.pp.o && K.remove(SV.pp.o); } const Q = SV.pp = { k, w, o: null, ok: 0 }, fr = () => new Promise((r) => requestAnimationFrame(r));
    (async () => {
      try {
        while (ccsFreshPend(k) && !ccsFreshStep(k, 5)) await fr(); if (!CCS_FRESH351[k]) await ccsShopModelLoad(k).catch(() => {});
        let o = null; try { o = ccsShopModel(k); if (!o) { const f = ccsFoodFn(k); o = f ? f() : null; } } catch {} if (!o) return void (Q.ok = 1); o = ckLay(k, o);
        const b = new mt().setFromObject(o), sz = b.getSize(new H()), c = b.getCenter(new H()), e = w / Math.max(sz.x, sz.y * .9, sz.z, .01), h = new J(), L = []; o.position.sub(new H(c.x, b.min.y, c.z)); h.add(o); h.visible = !1; h.traverse((m) => { m.userData.noMerge = m.userData.noOcc = !0; m.isMesh && ((m.castShadow = !0), L.push(m)); }); Q.hw = Math.min(.17, Math.max(.05, sz.x * e / 2)); Q.hh = sz.y * e; K.add(h);
        const rdy = ccsWarm(h), t0 = performance.now(); await fr(); while (!rdy() && performance.now() - t0 < 12e3) await fr();
        const vis = L.map((m) => m.visible), cu = L.map((m) => m.frustumCulled); h.scale.setScalar(1e-4); L.forEach((m) => ((m.visible = !1), (m.frustumCulled = !1))); h.position.copy(Lt.position); h.visible = !0; for (let i = 0; i < L.length; i++) { if (!vis[i]) continue; L[i].visible = !0; await fr(); await fr(); L[i].visible = !1; } h.visible = !1; L.forEach((m, i) => ((m.visible = vis[i]), (m.frustumCulled = cu[i])));
        h.scale.setScalar(e); Q.o = h; Q.ok = 1; if (Q.dead) K.remove(h);
      } catch (e) { console.warn("prep", k, e); Q.ok = 1; }
    })(); return Q;
  }
  function svItem(S) { S.P = svPrep(S.k, S.kind === "ramen" ? .33 : S.kind === "coco" ? .26 : S.kind === "cafe" ? .24 : .30); }
  function svGot(S) { if (S.item || !S.P?.ok) return !!S.P?.ok; const Q = S.P; if (Q.o) { S.item = Q.o; S.hw = Q.hw; S.hh = Q.hh; } return !0; }
  // v373: ถาดไม้เสิร์ฟ มือจับขอบถาดสองข้างจริง ของทุกชนิดวางบนถาดพอดี (เดิมมือประคองของแต่ละขนาด บางชิ้นลอยหรือจมมือ)
  const SV_OX = { ramen: -.52, coco: -.05, cafe: -1.25 };   // ยืนยกถาดตรงช่วงเคาน์เตอร์ที่ว่าง ไม่ชนหม้อ
  const SVT = { w: .215, d: .145 };
  function svTray() {
    if (SV.tray) return SV.tray; const o = SV.tray = new J(), k = skKit(o), { w, d } = SVT;
    k.box(w * 2, .012, d * 2, "hinoki", 0, .006, 0, { b: .004 }); for (const e of [-1, 1]) { k.box(w * 2, .026, .014, "walnut", 0, .015, e * (d - .003), { b: .004 }); k.box(.014, .026, d * 2, "walnut", e * (w - .003), .015, 0, { b: .004 }); }
    k.box(w * 1.62, .0016, d * 1.60, "whtP", 0, .0132, 0, { b: 0, r: [0, .07, 0] }); k.done(); o.traverse((m) => { m.userData.noMerge = m.userData.noOcc = !0; m.isMesh && (m.castShadow = m.receiveShadow = !0); }); return o;
  }
  function svBars(on, l) {
    let e = document.getElementById("svBar"); if (!e) { const s = document.createElement("style"); s.textContent = "#svBar{position:fixed;inset:0;pointer-events:none;z-index:60;display:none;font-family:Mitr,sans-serif}#svBar i{position:absolute;left:0;right:0;height:9vh;background:#0c0a10;transition:transform .35s ease}#svBar i:first-child{top:0;transform:translateY(-100%)}#svBar i:nth-child(2){bottom:0;transform:translateY(100%)}#svBar.on i{transform:none!important}#svBar b{position:absolute;left:0;right:0;bottom:2.6vh;text-align:center;color:#fff;font-weight:500;font-size:clamp(15px,2.1vh,22px)}#svBar u{position:absolute;right:26px;top:2.6vh;color:#ffffffc4;text-decoration:none;font-size:15px}body.svcut>*:not(#app):not(#svBar):not(canvas){visibility:hidden!important}body.svcut #app>*:not(canvas){visibility:hidden!important}"; document.head.appendChild(s); e = document.createElement("div"); e.id = "svBar"; e.innerHTML = "<i></i><i></i><b></b><u></u>"; document.body.appendChild(e); }
    if (on) { e.style.display = "block"; e.querySelector("b").textContent = "กำลังทำ " + ccsItemName(l ?? ""); e.querySelector("u").innerHTML = typeof kyH == "function" ? kyH("[[act]] ข้าม") : "ข้าม"; requestAnimationFrame(() => e.classList.add("on")); document.body.classList.add("svcut"); } else { e.classList.remove("on"); document.body.classList.remove("svcut"); setTimeout(() => { SV.on || (e.style.display = "none"); }, 380); }
  }
  const svSay = (s) => { const b = document.querySelector("#svBar b"); b && (b.textContent = s); };
  // เครื่องมือที่ถืออยู่ตอนทำ เก็บออกจากมือก่อนยกถาด (เดิมแปรง/ที่คีบค้างปักอยู่บนเตา)
  function svTidy(S) { if (S.hid) return; S.hid = []; const L = { chicken: () => [CHK.brush], grill: () => [GRL.tool, GRL.fan], sea: () => [SFB.kn], bakery: () => [], ramen: () => [RMN.w.ch, RMN.w.nh, RMN.w.force?.b, RMN.w.fall], coco: () => [COCO.kn, COCO.cup, COCO.B?.jar?.parent, COCO.B2?.jar?.parent] }[S.kind]?.() ?? []; for (const m of L) if (m?.visible) { m.visible = !1; S.hid.push(m); } }
  function svSkip() { const S = SV.on; if (S && S.t > .35 && S.st !== "take") { if (S.eat) { S.st = "take"; S.q = .7; S.cut = !0; } else svEnd(!1); } }
  function svGive(S) { const g = S.g; S.st = "give"; S.q = 0; S.gv = 0; if (S.kind === "coco") { const B = COCO.B; B.set(0); B.jar.position.set(0, .125, 0); B.jar.rotation.z = 0; B.lid.position.set(0, .125 + .258, 0); COCO.cup.visible = !1; COCO.pour.visible = !1; } const C = S.e.C; C.g = g; C.bx = SV_OX[S.kind] ?? 0; C.bz = 0; C.y = 0; C.yw = 0; C.R.set(C.bx - .2, .75, .34); C.L.set(C.bx + .2, .75, .34); C.hy = C.hx = C.ln = 0; svSay(SV_SAY[Math.random() * SV_SAY.length | 0]); ke("pop"); }
  // เรียกหลังกล้องปกติทุกเฟรม
  function svTick(dt) {
    const S = SV.on; if (!S) return; dt = Math.min(dt || .016, .05); const okI = svGot(S); const d = Le[0], M1 = SV_MAKE[S.kind], g = S.g, W = (a) => g.localToWorld(new H(...a)); S.t += dt; if (!d || Se && S.kind !== "mart" || S.t > 48) return svEnd(!0); c0.set(0, 0, 0); Ed = !1; d.pos.copy(S.pos); d.spd = 0; const fw = Math.atan2(g.position.x - d.pos.x, g.position.z - d.pos.z); d.dir = fw; d.rig.yaw = fw; const cam = (p, l, f, dr = 0) => { const a = W(p), b = W(l); a.lerp(b, dr); if (S.cut || !S.cp) { S.cp = a.clone(); S.cl = b.clone(); S.cut = !1; } else { const e = 1 - Math.exp(-dt * 5); S.cp.lerp(a, e); S.cl.lerp(b, e); } Lt.position.copy(S.cp); Lt.lookAt(S.cl); if (S.kind === "mart") { const hb = ccsBandFind(S.e.rig).Head; if (hb) { S.hb0 ??= hb.scale.x; hb.scale.setScalar(S.st === "make" && (S.i === 0 || S.i === 3) ? .001 : S.hb0); } }   // มุมมองจากตาแคชเชียร์: ซ่อนหัวตัวเองไม่ให้บังภาพ
      if (S.kind === "mart" && S.nr0 === undefined) { S.nr0 = Lt.near; Lt.near = .05; Lt.updateProjectionMatrix(); }   // v382: กล้องอยู่ใกล้ตัวแคชเชียร์มาก ระนาบตัดเดิม .25 ม. เฉือนต้นแขนหาย
      if (Math.abs(Lt.fov - f) > .01) { S.fov0 ??= Lt.fov; Lt.fov = f; Lt.updateProjectionMatrix(); } Lt.updateMatrixWorld(); };
    if (S.st === "make" && S.rc) { S.i = Math.max(S.i, 0); if (S.eat && S.rc.i >= 1 && !S.pm && !(CCS_BZ_GLB[S.k] && !CCS_FRESH351[S.k] && !ccsBzGlbC.get(CCS_BZ_GLB[S.k])?.scene)) { S.pm = 1; ccsSafe(() => ccsPreMake(S.k, S.l, S.ex)); } let fin = !0; try { fin = ckTick(S, dt, cam, okI); } catch (e) { console.warn("cook", S.k, e); } if (fin) { ckEnd(S); svGive(S); } }   // v401: เมนูที่มีสูตรของตัวเอง
    else if (S.st === "make") {
      if (S.i < 0 || S.q > (M1.shots[S.i][2] - M1.shots[S.i][1]) / S.rate && (S.i < M1.shots.length - 1 || okI || S.t > 16)) { S.i++; S.q = 0; S.cut = !0; if (S.i >= M1.shots.length) { svGive(S); } else { M1.set(M1.shots[S.i][0], M1.shots[S.i][1], S.a); S.a.first = !1; } }
      if (S.eat && S.i >= 1 && !S.pm && !(CCS_BZ_GLB[S.k] && !CCS_FRESH351[S.k] && !ccsBzGlbC.get(CCS_BZ_GLB[S.k])?.scene)) { S.pm = 1; ccsSafe(() => ccsPreMake(S.k, S.l, S.ex)); }   // ปั้นชิ้นที่จะคาบ + เตรียม shader ไว้ก่อนตอนตัดภาพ
      S.q += dt; const c = M1.shots[Math.min(S.i, M1.shots.length - 1)]; if (S.st === "make") cam(c[3], c[4], c[5], .05 * S.q);
    }
    const it1 = S.item;
    if (S.st === "give") { if (!okI && S.q > .4 && S.t < 16) S.q -= dt;   // v373: กล้องจ่อที่ของในมือคนขาย: ยกขึ้นจากเคาน์เตอร์แล้วยื่นออกมา ของอยู่กลางภาพตลอด มือประคองสองข้าง
      S.q += dt; const C = S.e.C, a = wkE(.05, .6, S.q), b = wkE(.55, 1.4, S.q), T = svTray(), ch = S.ch ??= g.worldToLocal((C.B.Head ?? S.e.rig.root).getWorldPosition(new H())).y, ox = SV_OX[S.kind] ?? 0, yT = S.kind === "ramen" ? .80 : S.kind === "mart" ? .84 : Math.max(.62, Math.min(.74, ch - .20 - (S.hh ?? .10))), y = wkM(yT - .10, yT, a) + .010 * Math.sin(S.t * 2.1), z1 = wkM(.36, .58, b), w = SVT.w + .012;
      if (T.parent !== K) K.add(T); T.visible = !!it1; svTidy(S);
      wkPose(C, S.e.rig, dt, S.t, { R: new H(ox - w + .030, y - .030, z1 - .01), L: new H(ox + w - .030, y - .030, z1 - .01), pR: new H(-.75, -.5, -.45).normalize(), pL: new H(.75, -.5, -.45).normalize(), nR: new H(.12, .99, 0), nL: new H(-.12, .99, 0), gR: .04, gL: .04, look: [0, .16 - .14 * b], ln: .04 + .10 * b, bx: ox, bz: .06 * b, yaw: 0, hd: 15, max: .14 }); S.e.rig.face?.update?.(dt);
      const m = C.pR.clone().add(C.pL).multiplyScalar(.5); T.position.copy(g.localToWorld(new H(m.x, m.y - .006, m.z))); { const y9 = Math.max(hdTop(S.e.rig, "Right"), hdTop(S.e.rig, "Left")); if (y9 > T.position.y - .06 && y9 < T.position.y + .12) T.position.y = y9 + .003; m.y = g.worldToLocal(T.position.clone()).y + .006; } /* v382: ถาดวางบนฝ่ามือที่หงายรับ ไม่จมมือ */ T.rotation.set(0, g.rotation.y + Math.atan2(-(C.pL.z - C.pR.z), C.pL.x - C.pR.x), 0); if (it1) { it1.visible = !0; it1.position.copy(g.localToWorld(new H(m.x, m.y + .008, m.z))); it1.rotation.set(0, g.rotation.y + .25, 0); }
      const cy = m.y + (S.hh ?? .1) * .5; cam([ox + .38, cy + .50, m.z + .92], [ox, cy + .02, m.z - .02], 31, .10 * Math.min(1, S.q / 2));
      const rd = !S.eat || S.q > 5 || (ccsPre?.k === S.k ? (S.ready ||= ccsPre.ok()) : !0); if (S.q > 2.0 && rd) { if (!S.eat) return svEnd(!1); S.st = "take"; S.q = 0; S.cut = !0; }
    }
    if (S.st === "take") { S.rc && ckEnd(S);   // ตัดภาพมาใกล้ปากน้อง: ของอยู่ในปากแล้วจริง (ชิ้นที่วัดพอดีปาก) กล้องจ่อที่ของ
      if (!S.given) { S.given = 1; if (it1) it1.visible = !1; if (SV.tray) SV.tray.visible = !1; const H1 = S.how; SV.go = !0; try { const o = ccsBuyHow; try { ccsBuyHow = H1; if(ccsDogItemBuy(S.k, S.l, S.ex))used404(S.kind); } finally { ccsBuyHow = o; } } finally { SV.go = !1; } wkS("bite", .6); ccsDogSay?.("happy"); svSay("ขอบคุณค้าบ! 🐾"); if (!ccsHold) return svEnd(!1); }
      if (S.tk === undefined) {   // v384: ในร้านมีชั้นวางของ เลือกทิศที่กล้องไม่ชนชั้นวาง (เดิมหันหาแคชเชียร์อย่างเดียว ยืนหลังชั้นแล้วกล้องไปอยู่ในกล่องขนม)
        S.tk = fw; if (Se) { const hit = (x, z, r) => { const B = Se.bounds; if (B && (x < B.x0 + .1 || x > B.x1 - .1 || z < B.z0 + .1 || z > B.z1 - .1)) return 1; for (const q of Se.solids) if (Math.abs(x - q.x) < (q.hw ?? .3) + r && Math.abs(z - q.z) < (q.hd ?? .3) + r) return 1; return 0; }; let bs = 1e9; for (let i = 0; i < 16; i++) for (const sg of [1, -1]) { const y = fw + i * Math.PI / 8, sx = Math.sin(y), cz = Math.cos(y); let n = i ? .05 + .02 * Math.min(i, 16 - i) : 0; for (const u of [.35, .7, 1]) n += hit(d.pos.x + sx * (.62 + .84 * u) - cz * sg * .84 * u, d.pos.z + cz * (.62 + .84 * u) + sx * sg * .84 * u, u > .9 ? .22 : .12); n += hit(d.pos.x + sx * .62, d.pos.z + cz * .62, .1); if (n < bs) { bs = n; S.tk = y; S.sd = sg; } } }
      }
      d.dir = S.tk; d.rig.yaw = S.tk;
      S.q += dt; const f = new H(Math.sin(S.tk), 0, Math.cos(S.tk)), free = (c, r) => { let n = 0; for (const q of Se ? Se.solids : pt) { const dx = Math.max(0, Math.abs(q.x - c.x) - (q.hw ?? .3)), dz = Math.max(0, Math.abs(q.z - c.z) - (q.hd ?? .3)); if (Math.hypot(dx, dz) < r) n++; } return n; }, sd = S.sd ??= (() => { const T = (k) => free(d.pos.clone().addScaledVector(new H(-f.z, 0, f.x), 1.2 * k).addScaledVector(f, .75), .35); return T(1) <= T(-1) ? 1 : -1; })(), rr = new H(-f.z * sd, 0, f.x * sd), hd = d.rig.slots?.head, h = S.hp ??= new H(); if (hd) { hd.updateWorldMatrix(!0, !1); hd.getWorldPosition(h); } else h.set(d.pos.x, d.pos.y + .84, d.pos.z);
      if (!S.bk) { S.bk = 1; for (const u of [.75, .55, .35, .2]) { const c = d.pos.clone().addScaledVector(f, -u); if (!free(c, .36)) { S.pos.copy(c); d.pos.copy(c); d.rig.root.position.x = c.x; d.rig.root.position.z = c.z; break; } } }   // ถอยออกจากเคาน์เตอร์นิดหนึ่ง กล้องเข้าไปถ่ายหน้าน้องกับของในปากได้เต็ม ๆ
      const k = Math.min(1, S.q / 1.7), mo = d.pos.clone().addScaledVector(f, .62).add(new H(0, .60, 0)), cp = mo.clone().addScaledVector(rr, .84 - .10 * k).addScaledVector(f, .84 - .08 * k); cp.y += .26; Lt.position.copy(cp); Lt.lookAt(mo.addScaledVector(f, -.06).add(new H(0, .03, 0))); S.fov0 ??= Lt.fov; Lt.fov = 35; Lt.updateProjectionMatrix(); Lt.updateMatrixWorld();
      for (const r of ccsUmbRigs) { const o = r.root; if (o.visible && o.parent && r !== S.e.rig && Math.hypot(o.getWorldPosition(h).x - cp.x, h.z - cp.z) < 1.15) { o.visible = !1; (S.hc ??= []).push(o); } }   // v384: ลูกค้าที่ยืนบังกล้อง ซ่อนไว้ก่อน
      if (S.q > 1.9) svEnd(!1);
    }
  }
  function svRelease402(S) {
    const d = Le[0];
    if (S.kind !== "grill" || !d || d !== S.player) return;
    const r = d.rig;
    const yaw = Number.isFinite(S.entryYaw) ? S.entryYaw : (S.dir ?? 0);
    d.dir = r.yaw = yaw;
    r.root.rotation.y = yaw;
    d.spd = 0;
    d.vel?.set?.(0,0,0);
    c0.set(0,0,0);
    r.ccsBack = false;
    r.ccsBkT = 0;
    if (r.gait) Object.assign(r.gait, {amp:0,gal:0});
    if (r.ccsA) Object.assign(r.ccsA, {yaw0:yaw,turn:0,brake:0,amp0:0,stB:0,stum:0,px:d.pos.x,pz:d.pos.z});
  }
  function svEnd(bad) {
    const S = SV.on; if (!S) return; S.rc && ckEnd(S); SV.on = null; svRelease402(S); S.over = 1; if (!S.given) { SV.go = !0; try { if(ccsDogItemBuy(S.k, S.l, S.ex))used404(S.kind); } finally { SV.go = !1; } } void bad; if (S.item) K.remove(S.item); if (S.P) { S.P.dead = 1; SV.pp = null; } SV.tray?.removeFromParent(); for (const m of S.hid ?? []) m.visible = !0; for (const o of S.hc ?? []) o.visible = !0; ccsPreDrop(); if (S.hb0) { const hb = ccsBandFind(S.e.rig).Head; hb && hb.scale.setScalar(S.hb0); } if (S.nr0 !== undefined) { Lt.near = S.nr0; Lt.updateProjectionMatrix(); } if (S.fov0) { Lt.fov = S.fov0; Lt.updateProjectionMatrix(); } { const R0 = S.e.rig.root; R0.position.copy(S.p0); R0.rotation.set(0, S.r0, 0); S.e.rig.yaw = S.y0; S.e.rig.ccsHK?.sh.set(0, 0, 0); } if (S.kind === "ramen") { const W = RMN.w; W.force && (W.force.b.visible = !1); W.force = null; W.C.i = S.sv.i; W.C.q = S.sv.q; W.C.bx = 0; } if (S.kind === "coco") { COCO.st = "idle"; COCO.idle = 3; COCO.q = 0; COCO.done1 = 0; COCO.B.set(0); COCO.srv.visible = !1; } if (S.kind === "chicken") { CHK.st = "rest"; CHK.q = 0; } if (S.kind === "grill") { GRL.st = "rest"; GRL.q = 0; } svBars(0); _t(z);
  }
