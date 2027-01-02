  // ===== v406: ชาวเมืองเอ็นดูน้อง โยนของกินให้จริง =====
  //   คนเดินถนนสุ่มหยุดหันมาเรียก → หยิบของโชว์ → น้องเห่าตอบ → โยนโค้งลงพื้น กระเด้ง กลิ้ง → กดคาบไปกิน
  //   กดตอนของยังลอย = งับกลางอากาศ (โบนัส) · ทิ้งไว้ 10 วินาที = หายไปหรือนกพิราบมาคาบ (วิ่งไล่นกได้) · นั่ง/หมอบ/หงายท้องอ้อน = ได้บ่อยขึ้น
  const TRT_K = {
    "st:บิสกิตกระดูก": { ic: "🦴", n: "บิสกิตกระดูก", food: 12, energy: 4, say: ["ไง เจ้าก้อนฟู! เอาบิสกิตไปแทะสิ", "มีกระดูกติดกระเป๋าพอดี รับนะ!"] },
    "st:ไก่เสียบไม้": { ic: "🍢", n: "ไก่เสียบไม้", food: 20, energy: 8, say: ["ไก่เสียบไม้นุ่ม ๆ ไม้เป็นขนมขัดฟัน กินได้ทั้งไม้เลย", "กลิ่นไก่ย่างใช่ไหมล่ะ เอ้า รับ!"] },
    "st:อกไก่ย่างฉีก": { ic: "🍗", n: "อกไก่ย่างฉีก", food: 18, energy: 8, say: ["อกไก่ไม่ปรุงรส ป้าฉีกไว้ให้เลยนะ", "โถ น่ารักขนาดนี้ เอาอกไก่ไปเลยลูก"] },
    "st:แครอตแท่ง": { ic: "🥕", n: "แครอตแท่ง", food: 10, energy: 6, say: ["กินผักบ้างนะเจ้าหนู แครอตกรอบ ๆ", "แครอตหวานมาก ลองดู!"] },
    "st:มันหวานอบแห้ง": { ic: "🍠", n: "มันหวานอบแห้ง", food: 14, energy: 6, say: ["มันหวานอบแห้ง แบ่งให้ชิ้นนึง", "ของว่างของฉัน แบ่งครึ่งกับเธอนะ"] },
  }, TRT = { cd: 25, cur: null, W: new Map(), b: null }, TRT_L = Object.keys(TRT_K);
  {
    const NT = {
      "st:บิสกิตกระดูก"() { const g = new J(), F = IK.boneF(.15, .215, .46, .155); IK.b(g, (x, y, w) => Math.max(F(x, w, y), Math.abs(y) - .10) - .025, [-.82, -.17, -.46, .82, .17, .46], (x, y, w, nx, ny) => { const d = Math.min(...[-.26, 0, .26].map((p) => Math.hypot(x - p, w))); return ny > .5 && d < .04 ? [150, 92, 44] : IK.mx([212, 146, 76], [240, 188, 116], FRZ.f(x * 6 + 9, w * 6 + 9, 3, 4) * 1.3 - .1); }, { n: 52, r: .7 }); return g; },
      "st:ไก่เสียบไม้"() { const g = new J(), st = IK.pl(0xe7c48c, .6); FRZ.m(g, new re(.045, .045, 2.0, 12), st, 0, 0, 0, [0, 0, Math.PI / 2]); FRZ.m(g, new we(.05, 10, 8), st, 1.0, 0, 0); FRZ.m(g, new we(.05, 10, 8), st, -1.0, 0, 0); [-.46, -.06, .34].forEach((x0, i) => IK.b(g, (x, y, w) => IK.bx(x, y, w, [0, 0, 0], [.19, .17, .19], .09) + .05 * (IK.n(x * 4 + i * 3, y * 4, w * 4, 5, 3) - .5), [-.28, -.26, -.28, .28, .26, .28], (x, y, w) => { const n = IK.n(x * 7 + i, y * 7, w * 7, 4); let c = IK.mx([206, 132, 64], [240, 184, 112], n * 1.3 - .1); return IK.mx(c, [108, 54, 24], .7 * FRZ.ss(.58, .74, IK.n(x * 9, y * 9 + i, w * 9, 9))); }, { n: 24, r: .42, at: [x0, 0, 0], rot: [i * .7, 0, 0] })); return g; },
      "st:อกไก่ย่างฉีก"() { const g = new J(); IK.b(g, (x, y, w) => IK.el(x, y, w, [0, 0, 0], [.62 + .05 * Math.sin(w * 9), .17, .33 - .10 * x]) + .025 * Math.sin(w * 30 + Math.sin(x * 4) * 1.5) * .6 + .03 * (IK.n(x * 4, y * 4, w * 4, 5, 3) - .5), [-.78, -.26, -.50, .78, .26, .50], (x, y, w, nx, ny) => { const gr = Math.abs((((x * .8 + w * .6) * 4.6) % 1 + 1) % 1 - .5); let c = IK.mx([232, 190, 138], [252, 226, 184], FRZ.f(x * 5 + 9, w * 26 + 9, 4, 4) * 1.3 - .1); if (ny > .3) c = IK.mx(c, [122, 64, 28], .8 * FRZ.ss(.13, .05, gr)); return IK.mx(c, [206, 138, 74], .5 * FRZ.ss(.7, .2, Math.abs(ny))); }, { n: 54, r: .46 }); return g; },
      "st:แครอตแท่ง"() { const g = new J(); [[0, 0, 0, .10], [.05, .02, .22, -.12], [-.03, .20, .10, .25]].forEach(([x0, y0, z0, r], i) => IK.b(g, (x, y, w) => IK.bx(x, y, w, [0, 0, 0], [.62 - .03 * i, .085, .085], .035), [-.68, -.14, -.14, .68, .14, .14], (x, y, w) => IK.mx([240, 118, 26], [255, 166, 62], FRZ.f(x * 3 + i, (y + w) * 20 + 9, 3, 4)), { n: 44, r: .34, at: [x0, y0, z0], rot: [0, r, 0] })); return g; },
      "st:มันหวานอบแห้ง"() { const g = new J(); IK.b(g, (x, y, w) => { const b = .10 * Math.sin(x * 3.2) + .06 * Math.cos(w * 5); return Math.max(IK.el(x, 0, w, [0, 0, 0], [.62, 1, .36]) * .9, Math.abs(y - b) - .055) * .8 - .018; }, [-.74, -.28, -.48, .74, .28, .48], (x, y, w) => { const e = Math.hypot(x / .62, w / .36); let c = IK.mx([240, 146, 40], [255, 190, 88], FRZ.f(x * 5 + 9, w * 5 + 9, 3, 4) * 1.3 - .1); c = IK.mx(c, [196, 96, 24], .6 * FRZ.ss(.72, .92, e)); return IK.mx(c, [132, 58, 84], .85 * FRZ.ss(.93, .99, e)); }, { n: 52, r: .36 }); return g; },
    };
    Object.assign(CCS_FRESH351, NT); for (const k in NT) { CCS_FRESH_PACK.add(k); CCS_IK379.add(k); CCS_DESC[k] ??= "ชาวเมืองใจดีโยนให้ น้องกินได้ปลอดภัย"; }
  }
  // ของชิ้นจริงในโลก: ยาวราว 40 ซม. (พอดีกับปากน้อง มองเห็นชัดจากกล้องเกม) หมุนรอบจุดกลาง
  function trtObj(k) {
    let o = TRT.W.get(k); if (o) return o; const m = ccsFresh351(k); if (!m) return null; m.updateMatrixWorld(!0); const b = new mt().setFromObject(m), s = b.getSize(new H()), c = b.getCenter(new H()), e = .40 / Math.max(s.x, s.z); o = new J(); m.position.sub(c); const q = new J(); q.add(m); q.scale.setScalar(e); o.add(q); o.userData.hh = s.y * e / 2;
    o.traverse((x) => { x.userData.noMerge = x.userData.noOcc = !0; if (x.isMesh) x.castShadow = !0; }); o.visible = !1; K.add(o); o.ok = ccsWarm(o); TRT.W.set(k, o); return o;
  }
  // วงบอกตำแหน่งบนพื้น
  function trtRing() { if (TRT.ring) return TRT.ring; const m = new R(new vt(.36, .026, 8, 44).rotateX(Math.PI / 2), new be({ color: 0xffd25a, transparent: !0, opacity: .8, depthWrite: !1 })); m.visible = !1; m.userData.noMerge = m.userData.noOcc = !0; K.add(m); return (TRT.ring = m); }
  // นกพิราบ: ใช้โครงนกเดิมของเมือง ย้อมเป็นเทาอมฟ้า ขาแดง
  function trtBird() {
    if (TRT.b) return TRT.b; const g = ccsGullMesh(), M = new Map(), cv = (m) => { let q = M.get(m); if (!q) { q = m.clone(); const c = q.color, l = (c.r + c.g + c.b) / 3, warm = c.r - c.b > .12; q.color.setHex(warm ? (c.g > .35 ? 0x3c3a42 : 0xd0604e) : l > .6 ? 0x8f99aa : l > .25 ? 0x6f7b90 : 0x3a4152); M.set(m, q); } return q; };
    g.traverse((m) => { if (m.isMesh) m.material = Array.isArray(m.material) ? m.material.map(cv) : cv(m.material); m.userData.noMerge = m.userData.noOcc = !0; }); {   // นกพิราบ: หัวเทาเข้ม คอเหลือบเขียวม่วง ตีนชมพู จะงอยปากสั้น
      const bd = g.children[0], hd = bd.children[0], M9 = hd.children.filter((m) => m.isMesh), hc = M9[2]?.material.clone(); if (hc) { hc.color.setHex(0x56627a); M9[2].material = hc; } for (const m of M9.slice(0, 2)) m.scale.set(.72, .72, .86); const ir = (h, y, z1, sx, sy, sz) => { const o = new R(new we(1, 22, 16), new X({ color: h, roughness: .38, metalness: .30, envMap: arCupEnv(), envMapIntensity: .5 })); o.position.set(0, y, z1); o.scale.set(sx, sy, sz); o.rotation.x = .5; o.castShadow = !0; hd.add(o); }; ir(0x47705f, -.028, -.012, .0715, .060, .076); ir(0x6a5a80, -.066, -.030, .080, .062, .086); const pk = new X({ color: 0xd9626a, roughness: .6 }); for (const q of bd.children) if (q.isGroup !== !1 && !q.isMesh && Math.abs(q.position.y - .19) < .03) q.traverse((m) => { if (m.isMesh) m.material = pk; }); g.traverse((m) => { m.userData.noMerge = m.userData.noOcc = !0; });
    } g.scale.setScalar(.72); g.visible = !1; K.add(g); return (TRT.b = { g, st: "fly", h: 2, seed: 1.7, bank: 0, open: 1, p: new H(), yaw: 0 });
  }
  const trtBeg = (r) => /^(sit|lie|beg|bellyup|roll|paw|bow|chin)$/.test(gp(r)), trtFree = (d) => j.started && !Se && !SV.on && !ccsArc && !ccsRide && !ccsHold && !ccsPlay && !(typeof ccsJobHas == "function" && ccsJobHas()) && !js.classList.contains("on") && d?.rig && d.pos.z < Rt - 2;
  const trtSpot = (p) => !ri(p, .30, !1, !0) && !Mr(p);
  function trtPick(d) {
    const L = [...wi, ...Nn].filter((n) => !n.trt406 && n.rig?.root.visible && !n.rsIn && !n.boardwalk && !n.beachVisit && !n.foodTrip && !n.shop && !n.leave && n.fadeOut === void 0 && !((n.fadeIn ?? 1) < 1) && !((n.sitT ?? 0) > 0) && !Mr(n.pos)); let b = null, q = 5.2;
    for (const n of L) { const e = n.pos.distanceTo(d.pos); if (e > 1.5 && e < q) { q = e; b = n; } } if (!b) return null;
    const a = Math.atan2(b.pos.x - d.pos.x, b.pos.z - d.pos.z); for (const [da, r] of [[0, .95], [.6, 1.0], [-.6, 1.0], [1.2, 1.1], [-1.2, 1.1]]) { const t = Math.min(r, q * .55), p = new H(d.pos.x + Math.sin(a + da) * t, 0, d.pos.z + Math.cos(a + da) * t); if (trtSpot(p)) return { n: b, p }; } return null;
  }
  function trtTick(dt, time) {
    const d = Le[0], T = TRT.cur; if (!d) return; dt = Math.min(dt || 0, .05);
    if (!T) {
      if (TRT.warm === undefined) { TRT.warm = 0; TRT.wt = 14; } if (TRT.warm < TRT_L.length && (TRT.wt -= dt) < 0) { const k = TRT_L[TRT.warm]; if (!ccsFreshPend(k) || ccsFreshStep(k, 3)) { trtObj(k); TRT.warm++; TRT.wt = .6; if (TRT.warm === TRT_L.length) { trtRing(); trtBird(); } } else TRT.wt = 0; }   // ปั้นไว้ก่อนทีละนิด ไม่มีจังหวะค้างตอนโยน
      if (!trtFree(d)) return; const bg = trtBeg(d.rig); TRT.cd -= dt * (bg ? 2.6 : 1); if (TRT.cd > 0 || TRT.warm < TRT_L.length) return; TRT.cd = 1.2; if ((co?.cur?.r ?? 0) > .5) return; const P = trtPick(d); if (!P || Math.random() > (bg ? .9 : .55)) return;
      const L = TRT_L.filter((k) => k !== TRT.last), k = TRT.last = L[Math.random() * L.length | 0]; trtStart(P.n, k, P.p); return;
    }
    T.t += dt; const o = T.o, R9 = trtRing();
    if (T.st === "fly") {
      T.v.y -= 9.8 * dt; o.position.addScaledVector(T.v, dt); o.rotation.x += T.w.x * dt; o.rotation.y += T.w.y * dt; o.rotation.z += T.w.z * dt; const fl = b4(o.position.x, o.position.z) + o.userData.hh + .006;
      if (o.position.y < fl) { o.position.y = fl; T.hit = (T.hit ?? 0) + 1; if (T.v.y < -.9 && T.hit < 4) { T.v.y *= -.36; T.v.x *= .42; T.v.z *= .42; T.w.multiplyScalar(.45); ke("pop"); } else { T.st = "ground"; T.g = 0; T.v.set(0, 0, 0); } }
    } else if (T.st === "ground") {
      const k = Math.min(1, dt * 12); for (const a of ["x", "z"]) { const v = Math.atan2(Math.sin(o.rotation[a]), Math.cos(o.rotation[a])); o.rotation[a] = v * (1 - k); } o.position.y += (b4(o.position.x, o.position.z) + o.userData.hh + .006 - o.position.y) * k; T.g += dt; R9.visible = !0; R9.position.set(o.position.x, b4(o.position.x, o.position.z) + .03, o.position.z); R9.scale.setScalar(1 + .10 * Math.sin(time * 5)); const lf = T.life - T.g; R9.material.opacity = lf < 3 ? .25 + .6 * (Math.sin(time * 14) > 0 ? 1 : 0) : .75; o.visible = lf > 2 || T.bd || Math.sin(time * 16) > -.35;
      if (T.bird === undefined && lf < 2.1) { T.bird = Math.random() < .5 && TRT.b ? 1 : 0; if (T.bird) trtBirdCome(T, d); } if (T.bd) trtBirdTick(T, d, dt, time); else if (lf <= 0) { rt("💨 ช้าไปนิด…", o.position.clone().setY(.5), "cool"); trtEnd(T, 0); }
    } else if (T.st === "grab") { trtGrab(T, d, dt); return; }
    else if (T.st === "gone") { T.bd && trtBirdTick(T, d, dt, time); if (T.t > 3.2) { TRT.b && (TRT.b.g.visible = !1); o.visible = !1; TRT.cur = null; } }
    if (T.st !== "hold" && T.st !== "gone" && Math.hypot(d.pos.x - o.position.x, d.pos.z - o.position.z) > 26) trtEnd(T, 0);
    if (T.st === "hold" && !T.n.trt406) trtEnd(T, 0);   // คนโยนหายไปก่อนโยน
  }
  function trtStart(n, k, p) { const o = trtObj(k); if (!o) return; const T = TRT.cur = { n, k, o, p, D: TRT_K[k], st: "hold", t: 0, life: 10, v: new H(), w: new H() }; n.trt406 = { T, t: 0, yaw: n.rig.yaw ?? n.rig.root.rotation.y }; n.vel?.set(0, 0, 0); n.talkT = Math.max(n.talkT ?? 0, 9); Ln(n.pos, T.D.say[Math.random() * T.D.say.length | 0]); ke("heart"); Ah(n.rig, "happy"); return T; }
  // คนโยน: หันหาน้อง ยื่นของให้ดู เหวี่ยงแขนโยน แล้วยืนลุ้น ปรบมือเมื่อน้องกิน
  function trtPerson(n, dt, d) {
    const A = n.trt406, T = A.T, r = n.rig; A.t += dt; const q = A.t, yw = Math.atan2(d.pos.x - n.pos.x, d.pos.z - n.pos.z); n.wait = .2; if (q < 1.55) A.yaw = yw; r.root.position.copy(n.pos); Qi(r, dt, 0, A.yaw);
    const c = Math.cos(r.yaw ?? A.yaw), s = Math.sin(r.yaw ?? A.yaw), P = (x, h, z1) => new H(n.pos.x + x * c + z1 * s, n.pos.y + h, n.pos.z - x * s + z1 * c), V = (x, y, z1) => new H(x * c + z1 * s, y, -x * s + z1 * c), M = (a, b, k) => a.clone().lerp(b, k), E = (a, b) => wkE(a, b, q);
    const rest = P(-.25, .55, .08), show = P(-.13, .78 + .02 * Math.sin(q * 7), .40), back = P(-.27, .50, -.24), fwd = P(-.12, 1.02, .46); let R1, L1 = P(.25, .55, .08), g = .55, gL = .1, nL = null; const TH0 = 1.62;
    if (q < 1.15) { R1 = M(rest, show, E(0, .35)); L1 = M(L1, P(.20, .92 + .05 * Math.sin(q * 9), .26), E(.1, .4)); nL = V(0, -.2, 1); }
    else if (q < 1.45) { R1 = M(show, back, E(1.15, 1.42)); L1 = M(P(.20, .92, .26), P(.22, .70, .26), E(1.15, 1.4)); }
    else if (q < 2.05) { R1 = M(back, fwd, E(1.45, 1.66)); g = q < TH0 ? .55 : .05; L1 = P(.22, .66, .20); }
    else if (T.won || A.cl) { A.cl ??= q; const k = Math.abs(Math.sin((q - A.cl) * 11)); R1 = P(-.03 - .09 * k, .84, .36); L1 = P(.03 + .09 * k, .84, .36); nL = V(-1, 0, .1); g = gL = .02; if (q - A.cl > 1.7) return trtFree9(n, dt); }
    else { R1 = M(fwd, P(-.16, .62, .30), E(2.05, 2.5)); L1 = P(.16, .62, .30); g = .15; if (q > 5.2 || T.st === "gone") return trtFree9(n, dt); }
    r.root.updateMatrixWorld(!0); ccsHands(r, dt, [{ s: "Right", t: R1, p: V(-.8, -.5, -.3), n: A.cl ? V(1, 0, .1) : null, ax: A.cl ? null : V(1, .1, .2), g }, { s: "Left", t: L1, p: V(.8, -.5, -.3), n: nL ?? V(-.6, 0, .6), g: gL }], { max: .10, base: n.pos.clone(), st: 1.35, sr: 16 }); r.face?.update?.(dt);
    if (T.st === "hold") {
      if (q > .35 && (d.spd ?? 0) < .3 && !trtBeg(d.rig) && d.rig.yaw !== undefined) { const y = Math.atan2(n.pos.x - d.pos.x, n.pos.z - d.pos.z), v = ccsWrapA(y - d.rig.yaw); d.dir = d.rig.yaw += Math.max(-dt * 5, Math.min(dt * 5, v)); }   // ยืนเฉยอยู่ → หันไปหาคนเรียก
      const pm = ccsHandKit(r).palm.Right, h = pm ? pm.clone() : R1.clone(); T.o.visible = q > .12; T.o.position.copy(h).addScaledVector(V(0, 0, 1), .06).addScaledVector(V(1, 0, 0), .05); T.o.rotation.set(0, A.yaw + .25, .35);
      if (q > .62 && !A.bk) { A.bk = 1; (d.spd ?? 0) < .3 && !trtBeg(d.rig) ? ccsActPose("bark", 1.1) : ccsDogSay?.("bark"); if (!z.trt406?.n) De(`${T.D.ic} มีคนจะโยน${T.D.n}ให้! กด [[act]] ตอนของลอยมา = งับกลางอากาศ หรือรอตกพื้นแล้วคาบ (มีเวลา 10 วิ)`, 4200); }
      if (q > TH0) trtThrow(T, d);
    }
  }
  function trtFree9(n, dt) { ccsSafe(() => ccsHands(n.rig, dt, [], { base: n.pos.clone() })); n.trt406 = null; n.wait = .2; Ah(n.rig, "idle"); }
  function trtThrow(T, d) {
    const o = T.o, p = T.p; if (Math.hypot(d.pos.x - p.x, d.pos.z - p.z) > 1.8) { const a = Math.atan2(T.n.pos.x - d.pos.x, T.n.pos.z - d.pos.z), t = new H(d.pos.x + Math.sin(a) * .95, 0, d.pos.z + Math.cos(a) * .95); if (t.distanceTo(T.n.pos) < 9 && trtSpot(t)) p.copy(t); }   // น้องเดินไปแล้ว → โยนตามไป
    const y = b4(p.x, p.z) + o.userData.hh, D = Math.hypot(p.x - o.position.x, p.z - o.position.z), t = T.T = .66 + D * .075; T.v.set((p.x - o.position.x) / t, (y - o.position.y + 4.9 * t * t) / t, (p.z - o.position.z) / t); T.w.set(5 + Math.random() * 4, 3 - Math.random() * 6, 4 + Math.random() * 4); T.st = "fly"; T.t = 0; try { glfSnd?.(880, .06, .02); } catch {}
    (z.trt406 ??= { n: 0, c: 0, b: 0 }).n++;
  }
  // ปุ่มของน้อง: งับกลางอากาศ / คาบจากพื้น / ไล่นก
  function trtAction(d) {
    const T = TRT.cur; if (!T || Se || ccsHold || T.st === "grab") return null; const o = T.o, q = Math.hypot(d.pos.x - o.position.x, d.pos.z - o.position.z);
    if (T.st === "fly" && !T.hit && T.v.y < 1.2 && q < 2.1) return [`${T.D.ic} งับกลางอากาศ!`, () => trtGot(T, d, 1)];
    if ((T.st === "ground" || T.st === "fly" && T.hit) && q < 1.7) return [`${T.D.ic} คาบ${T.D.n}`, () => trtGot(T, d, 0)]; return null;
  }
  function trtGot(T, d, air) {
    if (TRT.cur !== T || T.st === "grab") return; const o = T.o, S = z.trt406 ??= { n: 0, c: 0, b: 0 }; S.c++; T.won = 1; T.air = air; T.st = "grab"; T.g = 0; T.a = o.position.clone(); T.yw = Math.atan2(o.position.x - d.pos.x, o.position.z - d.pos.z); T.bd && (T.bd.m = "off", T.bd.t = 0, T.bd.s = T.bd.b.g.position.clone(), T.bd.a = T.yw); trtRing().visible = !1; o.visible = !0;
    ccsActPose(air ? "beg" : "eatfloor", air ? .55 : .62);
    if (air) { S.b++; z.money += 5; z.energy = Math.min(100, (z.energy ?? 0) + 5); rt("🌟 งับกลางอากาศ! +5💰", d.pos.clone().setY(1.7), "big"); ke("coin"); } else rt(`${T.D.ic} คาบแล้ว!`, d.pos.clone().setY(1.4), "cool");
    if (T.n.trt406) { T.n.trt406.cl = T.n.trt406.t; Ln(T.n.pos, air ? ["โอ้โห รับแม่นมาก!", "งับกลางอากาศเลย เก่งสุด ๆ"][Math.random() * 2 | 0] : ["อร่อยไหมเจ้าหนู", "เก่งมาก เด็กดี!"][Math.random() * 2 | 0]); ke("heart"); }
  }
  // น้องก้าวเข้าไปงับ: ของลอยเข้าปากพอดีจังหวะที่ก้ม/ชะเง้อ แล้วค่อยคาบ
  function trtGrab(T, d, dt) {
    T.g += dt; const o = T.o, r = d.rig, sc = (r.root.scale.x || .8) / .8, df = ccsWrapA(T.yw - (r.yaw ?? 0)), L = Math.hypot(T.a.x - d.pos.x, T.a.z - d.pos.z), mv = Math.max(0, L - .66 * sc) * Math.min(1, dt * 9); d.spd = 0; d.dir = r.yaw = (r.yaw ?? 0) + df * Math.min(1, dt * 12); d.pos.x += Math.sin(T.yw) * mv; d.pos.z += Math.cos(T.yw) * mv;
    const e = T.air ? wkE(0, .20, T.g) : wkE(.28, .44, T.g), m = new H(d.pos.x + Math.sin(T.yw) * .60 * sc, d.pos.y + (T.air ? .98 : .30) * sc, d.pos.z + Math.cos(T.yw) * .60 * sc); o.position.copy(T.a).lerp(m, e); o.rotation.y += dt * 2; T.bd && trtBirdTick(T, d, dt, T.g);
    if (T.g > (T.air ? .24 : .46)) { const D = T.D, k = T.air ? 1.5 : 1; ccsHoldStart(T.k, `${D.ic} ${D.n}`, !0, { food: Math.round(D.food * k), energy: Math.round(D.energy * k) }); o.visible = !1; trtEnd(T, 1); }
  }
  function trtEnd(T, won) { T.st = "gone"; T.t = won ? 2.2 : T.bd ? 0 : 2.4; T.bd || (T.o.visible = !1); trtRing().visible = !1; TRT.cd = (won ? 55 : 40) + Math.random() * 50; if (!won && T.n.trt406 && T.n.trt406.t < 1.6) trtFree9(T.n, .016); _t(z); }
  // ---------- นกพิราบ ----------
  function trtBirdCome(T, d) { const b = trtBird(), a = Math.atan2(T.o.position.x - d.pos.x, T.o.position.z - d.pos.z) + (Math.random() - .5) * 1.2; T.bd = { m: "in", t: 0, s: new H(T.o.position.x + Math.sin(a) * 7, 3.4, T.o.position.z + Math.cos(a) * 7), b }; b.g.visible = !0; b.st = "fly"; b.open = 1; De("🕊️ นกพิราบเล็งขนมอยู่! วิ่งไปไล่เร็ว", 2200); }
  function trtBirdTick(T, d, dt, time) {
    const B9 = T.bd, b = B9.b, o = T.o, G = b.g; B9.t += dt; const q = B9.t, near = Math.hypot(d.pos.x - o.position.x, d.pos.z - o.position.z), to = new H();
    if (B9.m === "in") {
      const u = Math.min(1, q / 1.75), k = u * u * (3 - 2 * u), fl = b4(o.position.x, o.position.z); to.copy(B9.s).lerp(new H(o.position.x + .0, fl, o.position.z), k); to.y = fl + .0 + (B9.s.y - fl) * Math.pow(1 - k, 1.6); b.h = to.y - fl; b.st = u > .97 ? "stand" : "fly"; b.yaw = Math.atan2(o.position.x - B9.s.x, o.position.z - B9.s.z); G.position.copy(to);
      if (near < 1.25 && u > .35) { B9.m = "off"; B9.t = 0; B9.s = to.clone(); B9.a = Math.atan2(to.x - d.pos.x, to.z - d.pos.z); T.life = T.g + 5; T.bird = 0; rt("🕊️ นกตกใจบินหนีไปแล้ว", o.position.clone().setY(1.1), "cool"); ccsDogSay?.("bark"); }
      else if (q > 2.15) { B9.m = "take"; B9.t = 0; B9.s = to.clone(); B9.a = b.yaw + .4; trtEnd(T, 0); rt("🕊️ นกพิราบคาบไปแล้ว!", o.position.clone().setY(1.1), "cool"); }
    } else {
      const sp = Math.min(1, q * 1.6), L = 1.2 * q + 2.4 * q * q; to.set(B9.s.x + Math.sin(B9.a) * L, B9.s.y + .5 * q + 1.1 * q * q, B9.s.z + Math.cos(B9.a) * L); b.st = "fly"; b.h = 1 + q; b.yaw = B9.a; G.position.copy(to); void sp;
      if (B9.m === "take") { o.visible = !0; o.position.set(to.x + Math.sin(b.yaw) * .24, to.y + .20, to.z + Math.cos(b.yaw) * .24); o.rotation.set(0, b.yaw + 1.57, 0); } if (q > 2.3) { G.visible = !1; if (B9.m === "off") { T.bd = null; return; } }
    }
    G.rotation.y = b.yaw; ccsGullPose(b, dt, time, 0);
  }
