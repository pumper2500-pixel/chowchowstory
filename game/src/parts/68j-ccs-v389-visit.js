  // ===== v389: คนที่ขับรถมาจอดลานกลางเมือง เดินต่อไปใช้บริการ — ยิม คาเฟ่ ร้านค้า ชายหาด ชิงช้าสวรรค์ รถไฟเหาะ =====
  const RSD_FUN = [[-12, 62], [-24, 55], [19, 46], [46, 46], [25, 57], [-9.5, 63.8]];
  const rsLot = (A, w) => w[0] === "town" || w[2] === 1 || !!A.out && w[0] !== "work" && w[0] !== "in";   // กิจกรรมที่ทำได้ระหว่างรถจอดอยู่ในลาน
  function visSpot(A, k, i) {
    if (k === "shop") { const s = zn.find((q) => q.def.id === ["grocery", "petshop"][i]); return s && { m: "stand", shop: 1, x: s.door.x, z: s.door.z + .30, y: ccsSurfY(s.door.x, s.door.z + .6), yaw: Math.PI, front: [s.door.x, s.door.z + 1.0] }; }
    if (k === "ride") { const o = i ? ccsCoaster : ccsFW; if (!o) return null; const g = i ? o.gate.clone() : o.gate.clone().add(new H(0, 0, 2.8)); return { m: "stand", ride: i, x: g.x, z: g.z, y: b4(g.x, g.z), yaw: Math.PI, says: i ? ["รถไฟเหาะเร็วมาก แต่จะลองดู", "ใจเต้นแล้วเนี่ย"] : ["รอขึ้นชิงช้าสวรรค์อยู่จ้า", "ข้างบนเห็นทะเลทั้งอ่าวเลยนะ"] }; }
    if (k === "beach") {
      if (!BFK.L.length) { if (!BCH.L.length) return null; bfkInit(); } const L = BFK.L.filter((S) => !S.rig && !S.res && Math.abs(S.x - 5) < 60 && /lie|bed|sit/.test(S.s[0])).sort((a, b) => Math.abs(a.x - (i ? 37 : 18)) - Math.abs(b.x - (i ? 37 : 18)));
      for (const S of L) { const [kd, dx, y, dz, yw] = S.s, x = S.x + dx, z1 = S.z + dz, f = [[.85, .1], [-.85, .1], [0, 1.15], [1.1, .6], [-1.1, .6]].map(([a, b]) => rsW(x, z1, yw, a, b)).find(([a, b]) => ccsFree(a, b, .30, !0) && IE(a, b)); if (!f) continue; S.res = A; return { x, z: z1, y, yaw: yw, sit: [kd, 0, y, 0, yw], pr: i ? "coco" : "book", bch: S, front: f, says: ["ลมทะเลเย็นสบายจัง", "ขับรถมาเที่ยวทะเลทั้งที ต้องนอนให้คุ้ม", "จอดรถไว้ในเมืองแล้วเดินมาแป๊บเดียวเอง"] }; } return null;
    }
    return null;
  }
  const visFree = (A) => { for (const S of BFK.L) if (S.res === A && A.spot?.bch !== S) S.res = null; };   // ปล่อยที่นั่งชายหาดที่จองไว้แต่ไปไม่ถึง
  // เข้าร้าน: ค่อย ๆ จางเข้าประตู · ออกมาพร้อมถุงของ
  function visShop(A, dt) { const r = A.rig; A.sh = (A.sh ?? 0) + dt; if (A.sh < .7) { ga(r.root, Math.max(.02, 1 - A.sh / .7)); r.root.position.set(A.x, A.y, A.z); Qi(r, dt, .8, Math.PI); } else r.root.visible = !1; }
  function visBag(A) {
    const g = new J(), k = skKit(g), c = ["org", "sky", "pink", "mint"][A.seed % 4]; k.box(.21, .25, .12, "paperL", 0, -.27, 0, { b: .006 }); k.box(.212, .07, .122, c, 0, -.27, 0, { b: .004 }); k.box(.19, .004, .10, "clothN", 0, -.146, 0, { b: 0 }); for (const s of [-1, 1]) k.tube([[-.05, -.15, s * .055], [-.045, -.05, s * .02], [0, -.02, s * .004], [.045, -.05, s * .02], [.05, -.15, s * .055]], .004, c, { n: 14, k: 6 }); k.done(); g.userData.bag = 1; g.traverse((o) => { o.userData.noMerge = o.userData.noOcc = !0; if (o.isMesh) o.castShadow = !0; }); g.visible = !1; K.add(g); return g;
  }
  function visCarry(A, dt) {   // หิ้วถุงข้างตัว
    const r = A.rig, o = A.tg; o.visible = r.root.visible && A.d < 34; if (!o.visible) return; r.root.updateMatrixWorld(!0); const Mw = r.root.matrixWorld, wd = (x, y, z1) => new H(x, y, z1).transformDirection(Mw), h = A.h / 1.5, tp = r.root.localToWorld(new H()).addScaledVector(wd(1, 0, 0), -.25 * h).addScaledVector(wd(0, 0, 1), .05).add(new H(0, .47 * h + .008 * Math.sin(performance.now() * .009), 0)), pm = ccsHands(r, dt, [{ s: "Right", t: tp, p: wd(-.7, -.3, -.7), n: wd(1, 0, 0), ax: wd(0, 0, 1), g: 1 }], { max: 0, base: r.root.position.clone(), st: 1.2 }); o.position.copy(pm.Right).add(new H(0, .012, 0)); o.rotation.set(0, A.yaw + Math.PI / 2, 0);
  }
  // เครื่องเล่น: ต่อคิวหน้าทางเข้า พอว่างก็ขึ้นไปนั่งจริง (ใช้ระบบผู้โดยสารเดิม) เล่นจบแล้วเดินเที่ยวริมหาดต่อ
  function visRide(A, S, dt) {
    const o = S.ride ? ccsCoaster : ccsFW; if (!o) return !1; if (A.rg) return !0; o.resv ??= A; A.rq = (A.rq ?? 0) + dt; if (o.resv !== A || o.guest || o.riding || o.auto || A.rq < 2.5) return !1;
    const g = new H(S.x, S.y, S.z); A.rg = o; rsdRest(A); A.rig.root.position.copy(A.pos); o.guest = { rig: A.rig, npc: { rsd: A, rig: A.rig, pos: A.pos, vel: A.vel, boardwalk: !0 }, pos: A.pos, gate: g, goal: g, roam231: [], phase: "walk", elapsed: 0, walkTime: 0 }; return !0;
  }
  function visRideEnd(A, pos) { const o = A.rg; A.rg = null; A.rq = 0; if (o && o.resv === A) o.resv = null; Qg(A.rig, !1); const p = pos.clone(); rsdEnd(A); A.pos.copy(p); A.yaw = A.rig.yaw ?? 0; A.rig.root.quaternion.identity(); rsdRest(A); A.st = "roam"; A.roam = RSD_FUN; A.wp = []; A.ps = 1; A.loc = null; }
  function visJump() { for (const S of BFK.L) S.res = null; for (const o of [ccsCoaster, ccsFW]) if (o) { if (o.guest?.npc?.rsd) { Qg(o.guest.rig, !1); o.guest = null; o.guestTimer = 8; } o.resv = null; } for (const A of RSD.A) { A.rg = null; A.rq = 0; } }
