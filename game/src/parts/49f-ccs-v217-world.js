  // ===== v217: โลกที่มีชีวิต =====
  //   🐚 ของหายากตามเวลา/อากาศ เก็บลงสมุดสะสม · 🐈🐦🐢 สัตว์ในเมือง (แมว นางนวลขโมยขนม เต่าทะเล)
  //   ⚽ ฟุตบอล 2v2 กับเพื่อนเชาที่สนาม ChowChowStory FC · 🏮 ปฏิทินเทศกาล (ของตกแต่ง + ของสะสมเฉพาะเทศกาล)
  var CCS_RARE = [
      { id: "shell", ic: "🐚", n: "เปลือกหอยสีชมพู", h: "ชายหาดตอนเช้า", beach: 1, ok: (t) => t > 0.22 && t < 0.45 },
      { id: "starfish", ic: "⭐", n: "ปลาดาวสีส้ม", h: "ชายหาดตอนเย็น", beach: 1, ok: (t) => t > 0.66 && t < 0.8 },
      { id: "seaglass", ic: "🔷", n: "แก้วทะเล", h: "ชายหาด (หายากมาก) · ทักทายเต่าทะเลก็อาจได้", beach: 1, ok: () => Math.random() < 0.25 },
      { id: "firefly", ic: "✨", n: "หิ่งห้อย", h: "สนามหญ้าตอนกลางคืน", ok: (t) => t > 0.8 || t < 0.17 },
      { id: "dew", ic: "💧", n: "หยดน้ำค้างแก้ว", h: "ใบหญ้าตอนรุ่งสาง", ok: (t) => t > 0.19 && t < 0.3 },
      { id: "rainbow", ic: "🌈", n: "เศษสายรุ้ง", h: "หลังฝนตอนมีรุ้งกินน้ำ", ok: () => (co?.cur?.rb ?? 0) > 0.3 },
      { id: "mushroom", ic: "🍄", n: "เห็ดหลังฝน", h: "สนามหญ้าตอนฝนตก/หลังฝน", ok: () => (co?.cur?.r ?? 0) > 0.2 || ccsRainAgo < 240 },
      { id: "star", ic: "🌠", n: "เศษดาวตก", h: "กลางคืน รอดูดาวตกแล้ววิ่งไปเก็บ", ev: 1 },
      { id: "feather", ic: "🪶", n: "ขนนกนางนวล", h: "ไล่นางนวลขี้ขโมยเอาขนมคืน", ev: 1 },
    ],
    ccsRareObj = [],
    ccsRareT = 12,
    ccsRainAgo = 999,
    ccsWorldLastT = null,
    ccsAnim = null,
    ccsSoc = null,
    ccsFestDeco = null,
    ccsFestTok = null;
  function ccsRareMat(c, em) {
    return new X({ color: c, roughness: 0.45, emissive: em ?? c, emissiveIntensity: em === 0 ? 0 : 0.35 });
  }
  function ccsRareMesh(id) {
    let g = new J();
    if (id === "shell") {
      let m = new R(new we(0.13, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), ccsRareMat(0xff9ec4));
      (m.scale.set(1, 0.5, 0.9), g.add(m));
      for (let k = -2; k <= 2; k++) {
        let r = new R(new ee(0.012, 0.03, 0.2), ccsRareMat(0xffd6e6));
        ((r.rotation.y = k * 0.32), (r.position.y = 0.035), g.add(r));
      }
    } else if (id === "starfish") {
      for (let k = 0; k < 5; k++) {
        let a = new R(new re(0.012, 0.05, 0.17, 6), ccsRareMat(0xff8a2a));
        ((a.rotation.z = Math.PI / 2), (a.rotation.y = (k / 5) * Math.PI * 2), (a.position.set(Math.cos((k / 5) * Math.PI * 2) * 0.08, 0.02, -Math.sin((k / 5) * Math.PI * 2) * 0.08)), g.add(a));
      }
    } else if (id === "seaglass") g.add(new R(new we(0.08, 5, 3), new X({ color: 0x5fe0d0, roughness: 0.15, transparent: !0, opacity: 0.8, emissive: 0x2aa89a, emissiveIntensity: 0.4 })));
    else if (id === "firefly") {
      for (let k = 0; k < 6; k++) {
        let f = new R(new we(0.035, 8, 6), new be({ color: 0xeaff6a }));
        ((f.userData.ph = k * 1.7), g.add(f));
      }
      g.userData.ff = 1;
    } else if (id === "dew") {
      let l = new R(new we(0.16, 10, 6), ccsRareMat(0x3fae3a, 0));
      (l.scale.set(0.5, 0.06, 1), g.add(l));
      let d = new R(new we(0.06, 14, 10), new X({ color: 0xcff4ff, roughness: 0.05, transparent: !0, opacity: 0.75, emissive: 0x7fd8ff, emissiveIntensity: 0.5 }));
      ((d.position.y = 0.05), g.add(d));
    } else if (id === "rainbow") {
      [0xff4a4a, 0xffa830, 0xffe94a, 0x4ad66a, 0x4aa8ff, 0x8a5cff].forEach((c, k) => {
        let b = new R(new ee(0.05, 0.22, 0.03), new be({ color: c }));
        ((b.position.x = (k - 2.5) * 0.045), (b.rotation.z = 0.2), g.add(b));
      });
      g.userData.float = 0.35;
    } else if (id === "mushroom") {
      let s = new R(new re(0.035, 0.045, 0.12, 10), ccsRareMat(0xf5ecd8, 0));
      s.position.y = 0.06;
      let c = new R(new we(0.1, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), ccsRareMat(0xe0322b));
      ((c.position.y = 0.11), g.add(s), g.add(c));
      for (let k = 0; k < 5; k++) {
        let d = new R(new we(0.018, 6, 4), new be({ color: 0xffffff }));
        (d.position.set(Math.cos(k * 1.3) * 0.06, 0.17, Math.sin(k * 1.3) * 0.06), g.add(d));
      }
    } else if (id === "star") {
      let s = new R(new we(0.11, 4, 2), new be({ color: 0xffe36a }));
      g.add(s);
      g.userData.float = 0.3;
    } else {
      let f = new R(new ee(0.05, 0.006, 0.26), ccsRareMat(0xf4f4f4, 0));
      ((f.rotation.y = 0.6), g.add(f));
    }
    let ring = new R(new Te(0.9, 0.9), new be({ map: ccsSoft(), color: 0xfff3a0, transparent: !0, opacity: 0.55, depthWrite: !1 }));
    ((ring.rotation.x = -Math.PI / 2), (ring.position.y = 0.02), (g.userData.ring = ring), g.add(ring));
    return g;
  }
  function ccsRareSpot(beach, near = 8, far = 16) {
    let d = Le[0].pos;
    for (let k = 0; k < 30; k++) {
      let a = Math.random() * Math.PI * 2, r = near + Math.random() * (far - near),
        x = beach ? d.x + (Math.random() - 0.5) * 30 : d.x + Math.cos(a) * r,
        zq = beach ? 63.5 + Math.random() * 5.5 : d.z + Math.sin(a) * r;
      if (!beach && (zq > Rt - 12 || Math.abs(zq) < (Mt ?? 4) + 1)) continue;
      if (typeof ccsFree == "function" && !ccsFree(x, zq, 0.5)) continue;
      return new H(x, 0, zq);
    }
    return null;
  }
  function ccsRareSpawn(D, at) {
    let p = at ?? ccsRareSpot(D.beach);
    if (!p) return null;
    let g = ccsRareMesh(D.id);
    (g.position.copy(p), (g.position.y = g.userData.float ?? 0.05), K.add(g));
    let o = { D, g, p: p.clone(), t: 0, life: D.ev ? 120 : 100 };
    ccsRareObj.push(o);
    return o;
  }
  function ccsRareTick(dt, time) {
    let d = Le[0];
    co?.cur?.r > 0.2 ? (ccsRainAgo = 0) : (ccsRainAgo += dt);
    for (let k = ccsRareObj.length - 1; k >= 0; k--) {
      let o = ccsRareObj[k];
      o.t += dt;
      let g = o.g, near = o.p.distanceTo(d.pos);
      g.visible = !Se;
      if (g.userData.ff) g.children.forEach((f, q) => f.userData.ph !== undefined && f.position.set(Math.sin(time * 0.9 + f.userData.ph) * 0.35, 0.45 + Math.sin(time * 2.1 + f.userData.ph) * 0.18, Math.cos(time * 0.7 + f.userData.ph * 1.3) * 0.35));
      else g.children[0] && (g.rotation.y += dt * 0.8);
      g.userData.float && (g.position.y = g.userData.float + Math.sin(time * 2.4) * 0.06);
      g.userData.ring && (g.userData.ring.material.opacity = 0.35 + Math.sin(time * 3) * 0.2 + (cn?.on ? 0.3 : 0));
      (o.sp = (o.sp ?? 0) - dt) < 0 && near < 30 && !Se && ((o.sp = cn?.on ? 0.6 : 1.8), ccsSparkle(o.p.clone().setY(0.3), 2));
      o.t > o.life && near > 6 && (K.remove(g), ccsRareObj.splice(k, 1));
    }
    if (Se || !j.started) return;
    if ((ccsRareT -= dt) > 0) return;
    ccsRareT = 18 + Math.random() * 14;
    if (ccsRareObj.filter((o) => !o.D.ev).length >= 2) return;
    let tm = j.time, mul = (ccsLife().pers === "curious" ? 1.5 : 1) * (ccsSetOn("bee") ? 2 : 1),
      onBeach = d.pos.z > 52,
      cand = CCS_RARE.filter((D) => !D.ev && D.ok(tm) && (!D.beach || onBeach));
    if (!cand.length || Math.random() > 0.34 * mul) return;
    let D = cand[Math.floor(Math.random() * cand.length)];
    ccsRareSpawn(D) && cn?.on && De(`👃 ได้กลิ่น${D.n}อยู่แถวนี้!`, 1800);
    // ดาวตกกลางคืน
  }
  var ccsStarT = 90;
  function ccsStarTick(dt) {
    if (Se || !(j.time > 0.82 || j.time < 0.16)) return;
    if ((ccsStarT -= dt * (ccsSetOn("bee") ? 2 : 1)) > 0) return;
    ccsStarT = 150 + Math.random() * 140;
    let p = ccsRareSpot(0, 10, 20);
    if (!p) return;
    // ลากเส้นดาวตกจากฟ้าลงมาจุดที่ตก
    let tr = new R(new re(0.05, 0.005, 6, 6), new be({ color: 0xfff6c0, transparent: !0, opacity: 0.9 }));
    (tr.position.set(p.x - 9, 14, p.z - 4), tr.lookAt(p.x, 0, p.z), tr.rotateX(Math.PI / 2), K.add(tr));
    let o = { tr, p, t: 0 };
    ccsStarFx.push(o);
    (ke("sparkle"), De("🌠 ดาวตก! ดูสิ ตกลงแถวนี้ วิ่งไปเก็บเร็ว", 2600));
  }
  var ccsStarFx = [];
  function ccsStarFxTick(dt) {
    for (let k = ccsStarFx.length - 1; k >= 0; k--) {
      let o = ccsStarFx[k];
      o.t += dt;
      let u = Math.min(1, o.t / 1.1);
      (o.tr.position.set(o.p.x - 9 * (1 - u), 14 * (1 - u) + 0.5, o.p.z - 4 * (1 - u)), (o.tr.material.opacity = 0.9 * (1 - u * 0.6)));
      if (u >= 1) (K.remove(o.tr), ccsStarFx.splice(k, 1), ccsSparkle(o.p.clone().setY(0.4), 16), ccsRareSpawn(CCS_RARE.find((D) => D.id === "star"), o.p));
    }
  }
  function ccsRareGot(id, at) {
    let L = ccsLife(), D = CCS_RARE.find((q) => q.id === id), first = !L.rare[id];
    if (!D) return;
    L.rare[id] = (L.rare[id] ?? 0) + 1;
    let m = first ? 50 : 10;
    ((z.money += m), Ei(), ke(first ? "quest" : "coin"), ccsSparkle(at ?? Le[0].pos, first ? 16 : 8), rt(`${D.ic} ${D.n}${first ? " (ใหม่!)" : ""} +${m}💰`, (at ?? Le[0].pos).clone().setY(1.5), "big"));
    first && De(`📖 สมุดของหายาก: ได้ ${D.ic} ${D.n} ครั้งแรก! (${Object.keys(L.rare).filter((k) => CCS_RARE.some((q) => q.id === k)).length}/${CCS_RARE.length}) · ดูที่ 🐚`, 3000);
    if (first && CCS_RARE.every((q) => L.rare[q.id]) && !L.rareAll) ((L.rareAll = 1), (z.money += 500), Ei(), ke("heart"), De("🏆 สะสมของหายากครบทุกชิ้น! ได้ 500💰 และฉายา \"นักสะสมแห่งเมือง\"", 4200));
    ccsDailyEv("rare");
    _t(z);
  }
  function ccsRarePanel() {
    let L = ccsLife(), n = CCS_RARE.filter((q) => L.rare[q.id]).length,
      F = ccsFestList(),
      fs = F.map((f) => {
        let s = L.fest[f.id] ?? {};
        return `<div class="rcell${s.done ? " got" : ""}"><b>${s.done ? f.ic : "❔"}</b><small>${f.n}</small><small>${s.done ? "✅ ครบแล้ว" : `${s.days ?? 0}/3 วัน`}</small></div>`;
      }).join("");
    Gi(
      "🐚 สมุดของหายาก",
      `<p class="note">ของหายากโผล่ตามเวลาและอากาศ มีประกายวิบวับให้เห็น · เปิด 👃 ดมกลิ่นจะเห็นชัดขึ้น · เก็บครั้งแรก 50💰 ครบทุกชิ้น 500💰</p>
      <h4 class="qh">ของหายาก ${n}/${CCS_RARE.length}</h4><div class="rgrid">${CCS_RARE.map((q) => `<div class="rcell${L.rare[q.id] ? " got" : ""}"><b>${L.rare[q.id] ? q.ic : "❔"}</b><small>${L.rare[q.id] ? q.n : "???"}</small><small>${L.rare[q.id] ? `×${L.rare[q.id]}` : q.h}</small></div>`).join("")}</div>
      <h4 class="qh">🏮 ของเทศกาล (เก็บครบ 3 วันในช่วงเทศกาล)</h4><div class="rgrid">${fs}</div>`,
    );
  }
  // ---------- 🐈🐦🐢 สัตว์ในเมือง ----------
  function ccsGullMesh() {
    let g = new J(), W = new X({ color: 0xf8f8f8, roughness: 0.7 }), G = new X({ color: 0x9aa3ad, roughness: 0.7 }), Y = new X({ color: 0xf2b21b, roughness: 0.5 });
    let b = new R(new we(0.13, 12, 8), W);
    (b.scale.set(0.9, 0.85, 1.6), (b.position.y = 0.26), g.add(b));
    let h = new R(new we(0.075, 10, 8), W);
    (h.position.set(0, 0.38, 0.2), g.add(h));
    let k = new R(new re(0.001, 0.022, 0.09, 6), Y);
    ((k.rotation.x = Math.PI / 2), k.position.set(0, 0.37, 0.3), g.add(k));
    for (let e of [-1, 1]) {
      let eye = new R(new we(0.012, 6, 4), new be({ color: 0x111111 }));
      (eye.position.set(e * 0.045, 0.4, 0.25), g.add(eye));
      let pv = new J();
      (pv.position.set(e * 0.09, 0.3, 0), g.add(pv));
      let w = new R(new ee(0.3, 0.015, 0.16), G);
      (w.position.x = e * 0.15), pv.add(w);
      let tip = new R(new ee(0.08, 0.016, 0.1), new X({ color: 0x2b2b2b }));
      (tip.position.x = e * 0.3), pv.add(tip);
      g.userData["w" + (e < 0 ? "l" : "r")] = pv;
      let leg = new R(new re(0.01, 0.01, 0.16, 5), Y);
      (leg.position.set(e * 0.04, 0.08, 0), g.add(leg));
    }
    let t = new R(new ee(0.1, 0.02, 0.12), G);
    (t.position.set(0, 0.27, -0.22), g.add(t));
    return g;
  }
  function ccsTurtleMesh() {
    let g = new J(),
      sh = new R(new we(0.42, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), new X({ color: 0x6b7a3a, roughness: 0.6 })),
      rim = new R(new re(0.43, 0.43, 0.05, 18), new X({ color: 0x8a8a52, roughness: 0.7 })),
      sk = new X({ color: 0x8fa58a, roughness: 0.8 });
    (sh.scale.set(1, 0.48, 1.18), (sh.position.y = 0.1), (rim.scale.z = 1.18), (rim.position.y = 0.1), g.add(sh), g.add(rim));
    // ลายกระดอง
    for (let k = 0; k < 6; k++) {
      let p = new R(new we(0.1, 8, 5, 0, Math.PI * 2, 0, Math.PI / 2), new X({ color: 0x4f5c28, roughness: 0.6 }));
      (p.scale.set(1, 0.3, 1), p.position.set(Math.cos(k * 1.05) * 0.2, 0.25, Math.sin(k * 1.05) * 0.25), g.add(p));
    }
    let hd = new R(new we(0.11, 12, 8), sk);
    (hd.scale.set(0.9, 0.8, 1.2), hd.position.set(0, 0.13, 0.55), g.add(hd), (g.userData.head = hd));
    for (let e of [-1, 1]) {
      let eye = new R(new we(0.014, 6, 4), new be({ color: 0x111111 }));
      (eye.position.set(e * 0.06, 0.17, 0.64), g.add(eye));
      for (let f of [1, -1]) {
        let fl = new R(new ee(0.28, 0.03, 0.12), sk);
        (fl.position.set(e * 0.42, 0.06, f * 0.28), (fl.rotation.y = e * f * 0.4), g.add(fl));
        (g.userData.fl ??= []).push(fl);
      }
    }
    g.scale.setScalar(1.15);
    return g;
  }
  function ccsCatMake(k) {
    let def = typeof T1 != "undefined" ? T1.find((q) => q.key === "cat") : null, rig = null;
    try {
      typeof vp != "undefined" && vp.pet_cat && (rig = def?.make?.());
    } catch (e) {}
    if (rig?.root) return (rig.root.scale.multiplyScalar(1.6), { rig });
    // แมวทำเอง (กรณีโมเดลยังไม่โหลด)
    let col = [0xf0a040, 0x8a8a8a, 0x2a2a2a][k % 3], M = new X({ color: col, roughness: 0.85 }), g = new J();
    let b = new R(new we(0.16, 12, 8), M);
    (b.scale.set(0.85, 0.8, 1.6), (b.position.y = 0.24), g.add(b));
    let h = new R(new we(0.12, 12, 8), M);
    (h.position.set(0, 0.38, 0.26), g.add(h));
    for (let e of [-1, 1]) {
      let ear = new R(new re(0.001, 0.05, 0.09, 4), M);
      (ear.position.set(e * 0.065, 0.5, 0.25), g.add(ear));
      let eye = new R(new we(0.016, 6, 4), new be({ color: 0x2a8a2a }));
      (eye.position.set(e * 0.045, 0.4, 0.36), g.add(eye));
      for (let f of [1, -1]) {
        let lg = new R(new re(0.03, 0.03, 0.2, 6), M);
        (lg.position.set(e * 0.07, 0.1, f * 0.14), g.add(lg));
      }
    }
    let t = new R(new re(0.022, 0.016, 0.38, 6), M);
    ((t.position.set(0, 0.36, -0.32), (t.rotation.x = -0.7)), g.add(t), (g.userData.tail = t));
    return { g };
  }
  var CCS_CATN = ["ส้มจี๊ด", "เทาเทา", "นิลนิล"], CCS_TURN = ["คุณยายเต่า", "เต่าน้อยโชกุน"];
  function ccsAnimInit() {
    if (ccsAnim) return;
    ccsAnim = { cats: [], gulls: [], turt: [], thief: null, theftCD: 60 };
    let doors = typeof zn != "undefined" ? zn.map((s) => s.door) : [];
    for (let k = 0; k < 3 && doors.length; k++) {
      let dr = doors[(k * 2 + 1) % doors.length], C = ccsCatMake(k), o = C.rig?.root ?? C.g;
      let p = new H(dr.x + (Math.random() - 0.5) * 4, 0, dr.z + 1.4 + Math.random() * 1.5);
      (o.position.copy(p), o.traverse((q) => q.isMesh && (q.castShadow = !0)), K.add(o));
      C.rig && !(C.rig.uni && C.rig.M) && typeof ccsLifeOn == "function" && ccsLifeOn(C.rig);
      ccsAnim.cats.push({ ...C, o, p, home: dr.clone(), tg: null, t: Math.random() * 4, dir: Math.random() * 6, n: CCS_CATN[k], st: "idle", spd: 0 });
    }
    for (let k = 0; k < 4; k++) {
      let g = ccsGullMesh(), p = new H(-20 + k * 9 + Math.random() * 3, 0, 66 + Math.random() * 2.5);
      g.scale.setScalar(1.3);
      (g.position.copy(p), K.add(g));
      ccsAnim.gulls.push({ g, p, st: "stand", t: Math.random() * 3, dir: Math.random() * 6, h: 0, v: new H(), tg: null });
    }
    for (let k = 0; k < 2; k++) {
      let g = ccsTurtleMesh(), p = new H(12 + k * 18, 0, 66.5 + k);
      (g.position.copy(p), K.add(g));
      ccsAnim.turt.push({ g, p, t: 0, dir: Math.PI * (k ? 0.2 : 1.2), n: CCS_TURN[k], st: "crawl", fol: 0 });
    }
  }
  function ccsAnimTick(dt, time) {
    ccsAnimInit();
    let A = ccsAnim, d = Le[0], out = !Se;
    // แมว: เดินเล่นหน้าร้าน นั่งเลียขน · น้องวิ่งเข้าใส่ = ตกใจกระโดดหนี
    for (let c of A.cats) {
      c.o.visible = out;
      if (!out) continue;
      c.t -= dt;
      let q = Math.hypot(d.pos.x - c.p.x, d.pos.z - c.p.z);
      if (q < 2.2 && (d.spd ?? 0) > 5 && c.st !== "flee") ((c.st = "flee"), (c.t = 1.6), (c.dir = Math.atan2(c.p.x - d.pos.x, c.p.z - d.pos.z)), rt("🙀 ฟ่อ!", c.p.clone().setY(0.9), "cool"), ke("nope"));
      if (c.st === "flee") {
        let nx = c.p.x + Math.sin(c.dir) * 5 * dt, nz = c.p.z + Math.cos(c.dir) * 5 * dt;
        ccsFree(nx, nz, 0.25) ? c.p.set(nx, 0, nz) : (c.dir += 1.4);
        c.spd = 5;
        c.t < 0 && ((c.st = "idle"), (c.t = 3));
      } else if (c.st === "walk" && c.tg) {
        let dx = c.tg.x - c.p.x, dz = c.tg.z - c.p.z, L = Math.hypot(dx, dz);
        if (L < 0.2 || c.t < 0) ((c.st = "idle"), (c.t = 3 + Math.random() * 6), (c.spd = 0), c.rig?.uni && c.rig?.M && Io(c.rig, ["sit", "lie", "sit"][Math.floor(Math.random() * 3)]));
        else ((c.dir = Math.atan2(dx, dz)), (c.spd = 0.9), c.p.set(c.p.x + (dx / L) * 0.9 * dt, 0, c.p.z + (dz / L) * 0.9 * dt));
      } else if (c.t < 0) {
        let tg = new H(c.home.x + (Math.random() - 0.5) * 7, 0, c.home.z + 1.2 + Math.random() * 2.2);
        ccsFree(tg.x, tg.z, 0.3) && ((c.tg = tg), (c.st = "walk"), (c.t = 9), c.rig?.uni && c.rig?.M && Io(c.rig, "none"));
        c.t < 0 && (c.t = 1);
      }
      c.greet > 0 && ((c.greet -= dt), (c.dir = Math.atan2(d.pos.x - c.p.x, d.pos.z - c.p.z)));
      c.o.position.set(c.p.x, 0, c.p.z);
      c.rig ? Qi(c.rig, dt, c.spd, c.dir) : ((c.o.rotation.y = c.dir), c.g.userData.tail && (c.g.userData.tail.rotation.z = Math.sin(time * 2) * 0.4), (c.o.position.y = c.spd > 0.5 ? Math.abs(Math.sin(time * 12)) * 0.03 : 0));
    }
    // นางนวล: ยืนบนหาด น้องวิ่งเข้าใกล้ = บินหนี · ถือขนมเดินบนหาด = โฉบมาแย่ง
    A.theftCD -= dt;
    for (let g of A.gulls) {
      g.g.visible = out;
      if (!out) continue;
      g.t -= dt;
      let q = Math.hypot(d.pos.x - g.p.x, d.pos.z - g.p.z), wl = g.g.userData.wl, wr = g.g.userData.wr;
      if (g.st === "stand") {
        (wl.rotation.z = 0.15), (wr.rotation.z = -0.15);
        g.t < 0 && ((g.t = 1 + Math.random() * 3), (g.dir += (Math.random() - 0.5) * 1.5));
        g.g.position.set(g.p.x, Math.abs(Math.sin(time * 3 + g.dir)) * 0.01, g.p.z);
        g.g.rotation.y = g.dir;
        q < ((d.spd ?? 0) > 3 ? 4.5 : 1.6) && g !== A.thief?.g && ccsGullFly(g, 16 + Math.random() * 10);
        // ขโมยขนม
        let H0 = typeof ccsHold != "undefined" ? ccsHold : null;
        if (!A.thief && A.theftCD < 0 && H0?.kind === "food" && H0.ph === "carry" && d.pos.z > 55 && !ccsSetOn("beach") && q < 18 && Math.random() < dt * 0.5) ((A.thief = { g, ph: "dive", t: 0 }), (g.st = "dive"), De("🐦 ระวัง! นางนวลบินมาแย่งขนม!", 1800), ke("nope"));
      } else if (g.st === "fly" || g.st === "dive" || g.st === "away") {
        let flap = Math.sin(time * 16) * 0.8;
        ((wl.rotation.z = 0.2 + flap), (wr.rotation.z = -0.2 - flap));
        let tg = g.st === "dive" ? d.pos.clone().setY(0.9) : g.tg, dx = tg.x - g.p.x, dz = tg.z - g.p.z, dy = (g.st === "dive" ? 0.9 : tg.y) - g.h, L = Math.hypot(dx, dz);
        let sp = g.st === "dive" ? 8 : 6;
        (g.dir = Math.atan2(dx, dz)), g.p.set(g.p.x + (dx / (L || 1)) * Math.min(L, sp * dt), 0, g.p.z + (dz / (L || 1)) * Math.min(L, sp * dt));
        let arc = g.st === "fly" ? Math.min(4, L * 0.35) : 0;
        g.h += (Math.max(dy + g.h, 0) + arc - g.h) * Math.min(1, dt * 3);
        g.g.position.set(g.p.x, g.h, g.p.z);
        g.g.rotation.y = g.dir;
        if (g.st === "dive" && L < 0.6) ccsGullSteal(g);
        else if (L < 0.2 && g.st !== "dive") ((g.st = "stand"), (g.h = 0), (g.t = 2));
      }
    }
    // โจรนางนวลถือขนมไปยืนรอ → น้องวิ่งไปถึง = ได้ขนมคืน + ขนนก
    let T = A.thief;
    if (T && T.ph === "hold") {
      T.t += dt;
      let q = Math.hypot(d.pos.x - T.g.p.x, d.pos.z - T.g.p.z);
      if (q < 1.7 && T.g.st === "stand") ccsGullRecover();
      else if (T.t > 40) (T.food && T.g.g.remove(T.food), (A.thief = null), (A.theftCD = 150), De("😢 นางนวลกินขนมไปแล้ว… คราวหน้าใส่ชุดเที่ยวทะเล 🏖️ จะไม่โดนแย่งนะ", 3000));
    }
    // เต่าทะเล: คลานช้า ๆ บนหาด ไปกลับระหว่างทรายกับน้ำ
    for (let t of A.turt) {
      t.g.visible = out;
      if (!out) continue;
      t.t += dt;
      let fl = t.g.userData.fl ?? [];
      if (t.fol > 0) {
        t.fol -= dt;
        let dx = d.pos.x - t.p.x, dz = d.pos.z - t.p.z, L = Math.hypot(dx, dz);
        L > 1.6 && ((t.dir = Math.atan2(dx, dz)), t.p.set(t.p.x + (dx / L) * 0.9 * dt, 0, Math.max(64, Math.min(70.5, t.p.z + (dz / L) * 0.9 * dt))));
      } else if (t.st === "crawl") {
        let nx = t.p.x + Math.sin(t.dir) * 0.35 * dt, nz = t.p.z + Math.cos(t.dir) * 0.35 * dt;
        nz < 65 || nz > 70.8 || Math.abs(nx) > 80 || !ccsFree(nx, nz, 0.4) ? (t.dir += Math.PI * (0.6 + Math.random() * 0.4)) : t.p.set(nx, 0, nz);
        t.t > 14 && ((t.st = "rest"), (t.t = 0));
      } else t.t > 6 && ((t.st = "crawl"), (t.t = 0), (t.dir += (Math.random() - 0.5) * 1.2));
      let mv = t.st === "crawl" || t.fol > 0;
      fl.forEach((f, k) => (f.rotation.x = mv ? Math.sin(time * 3 + k * 1.6) * 0.35 : 0));
      t.g.userData.head.position.z = 0.55 + (t.greet > 0 ? 0.08 : 0) + Math.sin(time * 1.3) * 0.02;
      t.greet > 0 && (t.greet -= dt);
      (t.g.position.set(t.p.x, (j.wade && t.p.z > 70 ? 0 : 0) + 0.01, t.p.z), (t.g.rotation.y = t.dir));
    }
  }
  function ccsGullFly(g, dist) {
    let a = Math.random() * Math.PI * 2;
    for (let k = 0; k < 12; k++) {
      let x = g.p.x + Math.cos(a + k) * dist, zq = 64 + Math.random() * 5;
      if (Math.abs(x) < 70 && ccsFree(x, zq, 0.3)) return void ((g.tg = new H(x, 0, zq)), (g.st = "fly"), ke("pop"));
    }
  }
  function ccsGullSteal(g) {
    let A = ccsAnim, T = A.thief, h = typeof ccsHold != "undefined" ? ccsHold : null, r = Le[0].rig;
    if (!h || h.kind !== "food" || h.gift) return void ((A.thief = null), ccsGullFly(g, 14));
    let food = h.g;
    // ยึดขนมจากปากน้อง (ไม่นับว่ากิน)
    (ccsHold = null), r.ccsCarryM === food && (r.ccsCarryM = null);
    food?.parent?.remove(food);
    h.w && K.remove(h.w);
    if (food) (g.g.add(food), food.position.set(0, 0.34, 0.32), food.rotation.set(0, 0, 0));
    ((T.ph = "hold"), (T.food = food), (T.k = h.k), (T.ex = h.ex), (T.fx = h.fx), (T.t = 0), (A.theftCD = 180));
    ccsGullFly(g, 12 + Math.random() * 6);
    (ccsActPose("scared", 1.2), rt("🐦 นางนวลแย่งขนมไปแล้ว!", Le[0].pos.clone().setY(1.6), "big"), De("🐦 นางนวลคาบขนมไป! วิ่งตามไปเอาคืนเร็ว (มีเวลา 40 วิ)", 3000));
  }
  function ccsGullRecover() {
    let A = ccsAnim, T = A.thief, g = T.g, d = Le[0];
    (T.food && g.g.remove(T.food), (A.thief = null));
    ccsGullFly(g, 20);
    T.k && T.fx && typeof ccsItemFxX == "function" && ccsItemFxX(T.k, T.ex);
    (ccsActPose("happy", 1.8), ke("heart"), rt("😤 เอาคืนมาได้! อร่อย~", d.pos.clone().setY(1.6), "big"));
    ccsRareGot("feather", g.p.clone());
    ccsDailyEv("animal");
    _t(z);
  }
  function ccsAnimAct(d) {
    let A = ccsAnim;
    if (!A || Se) return !1;
    let L = ccsLife(), today = ccsDayKey(), gd = (L.agift?.d === today ? L.agift : (L.agift = { d: today })),
      mul = ccsSetOn("dino") ? 2 : 1;
    for (let c of A.cats) {
      if (Math.hypot(d.pos.x - c.p.x, d.pos.z - c.p.z) > 1.5 || c.st === "flee") continue;
      return (
        nt(`🐈 ทักทายแมว${c.n}`, () => {
          ((c.greet = 2.5), c.rig?.uni && c.rig?.M && Io(c.rig, "happy"), ccsActPose(["tilt", "bow", "happy"][Math.floor(Math.random() * 3)], 2), ke("pop"));
          let k = "c" + c.n, first = !gd[k];
          gd[k] = 1;
          let m = first ? 15 * mul : 0;
          (m && ((z.money += m), Ei()), rt(`🐈 เมี้ยว~${m ? ` ของฝาก +${m}💰` : ""}`, c.p.clone().setY(0.9), "cool"));
          first && ccsDailyEv("animal");
          _t(z);
        }),
        !0
      );
    }
    for (let t of A.turt) {
      if (Math.hypot(d.pos.x - t.p.x, d.pos.z - t.p.z) > 1.8) continue;
      return (
        nt(`🐢 ทักทาย${t.n}`, () => {
          ((t.greet = 3), (t.st = "rest"), (t.t = 0), ccsActPose("bow", 2), ke("pop"));
          ccsSetOn("dino") && ((t.fol = 25), De(`🦖 ${t.n}ชอบชุดไดโน! เดินตามน้องสักพัก`, 2200));
          let k = "t" + t.n, first = !gd[k];
          gd[k] = 1;
          rt("🐢 สวัสดีจ้าเจ้าหนู~", t.p.clone().setY(0.9), "cool");
          if (first) {
            ccsDailyEv("animal");
            Math.random() < 0.3 * mul ? ccsRareGot("seaglass", t.p.clone()) : ((z.money += 15 * mul), Ei(), rt(`🎁 +${15 * mul}💰`, t.p.clone().setY(1.2), "big"));
          }
          _t(z);
        }),
        !0
      );
    }
    let T = A.thief;
    if (T?.ph === "hold" && Math.hypot(d.pos.x - T.g.p.x, d.pos.z - T.g.p.z) < 2.6) return (nt("🐾 ไล่นางนวล เอาขนมคืน!", ccsGullRecover), !0);
    return !1;
  }
  // ---------- ⚽ ฟุตบอล 2v2 ----------
  function ccsSocOnPitch(p, m = 0) {
    return typeof xt != "undefined" && Math.abs(p.x - xt.x) < Yc + m && Math.abs(p.z - xt.z) < ccsZH + m;
  }
  function ccsSocRing(c) {
    let m = new R(new Te(1.1, 1.1), new be({ map: ccsSoft(), color: c, transparent: !0, opacity: 0.85, depthWrite: !1 }));
    return ((m.rotation.x = -Math.PI / 2), m);
  }
  function ccsSocStart() {
    if (ccsSoc || !fo || (typeof ccsPK != "undefined" && ccsPK)) return;
    let d = Le[0], L = ccsLife(), pl2 = [], sideline = [];
    let mk = (color, sc, name, team) => {
      let rig = ui(color, sc);
      (K.add(rig.root), rig.root.traverse((o) => o.isMesh && (o.castShadow = !0)), !(rig.uni && rig.M) && typeof ccsLifeOn == "function" && ccsLifeOn(rig));
      return { rig, pos: new H(), dir: 0, spd: 0, team, temp: 1, name };
    };
    let mate = null;
    Pr.forEach((t, n) => {
      if (ccsCompMode(n) === "h") return;
      if (!mate) return void (mate = { rig: t.rig, pos: t.pos, dir: 0, spd: 0, team: 0, comp: t, name: t.sale?.name ?? "เพื่อน" });
      sideline.push(t);
    });
    mate ??= mk("cream", 0.62, "เพื่อนเชาครีม", 0);
    let lv = Math.min(5, L.soc.w ?? 0);
    pl2.push(mate, mk("black", 0.66, "ดำดุ", 1), mk("orange", 0.62, "ส้มซ่า", 1));
    pl2.forEach((p) => {
      p.ring = ccsSocRing(p.team ? 0xff4040 : 0x3f8cff);
      K.add(p.ring);
      p.max = p.team ? 5.4 + lv * 0.25 : 5.8;
      p.kcd = 0;
      p.comp && (p.comp.fun = { k: "soc", t: 0 });
    });
    sideline.forEach((t, k) => {
      (t.pos.set(xt.x - 6 + k * 1.4, 0, xt.z + ccsZH + 2.2), (t.fun = { k: "stay", t: 0, dur: 1e9, yw: Math.PI }), ccsCompPose(t.rig, "sit", 9));
    });
    let me = { rig: d.rig, pos: d.pos, team: 0, me: 1, ring: ccsSocRing(0x3f8cff) };
    K.add(me.ring);
    ccsSoc = { pl: [me, ...pl2], side: sideline, t: 0, dur: 120, sc: [0, 0], ph: "ko", kt: 0 };
    ((fo.score = [0, 0]), P4());
    ccsSocKick();
    (ke("pop"), ccsWhistle?.("goal"), De(`⚽ แมตช์ 2v2 เริ่ม! ทีมเชาเชา 🔵 (น้อง + ${mate.name}) ยิงประตูฝั่ง ➡ · 2 นาที หรือใครได้ 3 ประตูก่อนชนะ · วิ่งชนบอลเลี้ยงได้ กด ⚽ เตะ`, 4200));
  }
  function ccsSocKick() {
    let S = ccsSoc, d = Le[0], b = fo.ball;
    (b.pos.copy(xt), b.vel.set(0, 0, 0), (b.vy = 0), (b.y = 0), (fo.cool = 0), (fo.dead = null));
    let spots = [[-2.2, 0], [-7, 3.5], [3.2, 0.6], [8, -3.2]];
    S.pl.forEach((p, k) => {
      let [ox, oz] = spots[k] ?? [0, 0];
      p.pos.set(xt.x + ox, 0, xt.z + oz);
      p.me ? ((d.dir = Math.PI / 2), (d.rig.yaw = Math.PI / 2), (j.yaw = -Math.PI / 2 + 0.0001)) : ((p.dir = p.team ? -Math.PI / 2 : Math.PI / 2), (p.spd = 0), p.rig && Io(p.rig, "none"));
    });
    ((S.ph = "ko"), (S.kt = 1.2));
  }
  function ccsSocGoal(r) {
    let S = ccsSoc;
    if (!S) return;
    S.sc[r]++;
    let d = Le[0];
    r === 0 ? (ccsActPose("happy", 2.4), ccsSparkle(d.pos, 18)) : ccsActPose("lie", 1.6);
    S.pl.forEach((p) => p.rig && !p.me && (p.comp ? ccsCompPose(p.rig, p.team === r ? "lie" : "happy", 1.8) : Io(p.rig, p.team === r ? "lie" : "happy")));
    ((S.ph = "goal"), (S.kt = 2.4));
    S.sc[r] >= 3 && (S.kt = 1.6);
  }
  function ccsSocAI(p, dt) {
    let S = ccsSoc, b = fo.ball.pos, s = p.team ? -1 : 1,
      gA = new H(xt.x + s * (Yc + 0.5), 0, xt.z), gO = new H(xt.x - s * (Yc + 0.5), 0, xt.z);
    let mates = S.pl.filter((q) => q.team === p.team), chase = mates.reduce((a, q) => (q.pos.distanceTo(b) < a.pos.distanceTo(b) ? q : a), mates[0]);
    let tg, run = p.max;
    if (S.ph !== "play") tg = p.pos.clone();
    else if (chase === p || (p.team === 1 && p.pos.distanceTo(b) < 3)) {
      let u = gA.clone().sub(b).setY(0).normalize(), behind = b.clone().addScaledVector(u, -0.75), rel = p.pos.clone().sub(b),
        ahead = rel.dot(u) > -0.25;
      if (ahead) {
        let perp = new H(-u.z, 0, u.x), sg = Math.sign(rel.dot(perp)) || 1;
        tg = b.clone().addScaledVector(u, -1).addScaledVector(perp, sg * 1.1);
      } else tg = p.pos.distanceTo(behind) < 0.5 ? b.clone().addScaledVector(u, 1.5) : behind;
      // เตะเมื่ออยู่หลังบอลและหันหน้าเข้าประตู
      if ((p.kcd -= dt) < 0 && !ahead && p.pos.distanceTo(b) < 0.95 && fo.ball.y < 0.3) {
        let dg = b.distanceTo(gA), pw = dg < 14 ? 8.5 + Math.random() * 2 : 5.5;
        (fo.ball.vel.x = u.x * pw + (Math.random() - 0.5) * 1.6), (fo.ball.vel.z = u.z * pw + (Math.random() - 0.5) * 1.6 * (dg < 14 ? 1.4 : 1)), (fo.ball.vy = dg < 14 ? 1.2 + Math.random() * 1.6 : 0.6);
        p.kcd = 1.1 + Math.random() * 0.6;
        p.rig && (p.rig.ccsHit = { k: "kick", t: 0.45, d: 0.45, side: 1 });
        ke("pop");
      }
    } else {
      tg = gO.clone().lerp(b, p.team ? 0.42 : 0.5);
      tg.z += (p.team ? -1 : 1) * 1.2;
      run *= 0.8;
    }
    let dx = tg.x - p.pos.x, dz = tg.z - p.pos.z, L = Math.hypot(dx, dz), sp = Math.min(run, L * 3);
    // แยกกันไม่ให้ทับตัว
    for (let q of S.pl) {
      if (q === p) continue;
      let ex = p.pos.x - q.pos.x, ez = p.pos.z - q.pos.z, e2 = Math.hypot(ex, ez);
      e2 < 0.75 && e2 > 1e-3 && ((dx += (ex / e2) * 0.9), (dz += (ez / e2) * 0.9));
    }
    L = Math.hypot(dx, dz);
    if (L > 0.05 && sp > 0.05) {
      p.pos.x += (dx / L) * sp * dt;
      p.pos.z += (dz / L) * sp * dt;
      p.dir = Math.atan2(dx, dz);
    }
    p.spd = L > 0.05 ? sp : 0;
    (p.pos.x = Math.max(xt.x - Yc - 1, Math.min(xt.x + Yc + 1, p.pos.x))), (p.pos.z = Math.max(xt.z - ccsZH + 0.3, Math.min(xt.z + ccsZH - 0.3, p.pos.z)));
    S.ph !== "play" && (p.dir = Math.atan2(b.x - p.pos.x, b.z - p.pos.z));
  }
  function ccsSocComp(t, dt) {
    let S = ccsSoc, p = S?.pl.find((q) => q.comp === t);
    if (!p) return ((t.fun = null), !1);
    (t.rig.root.position.set(t.pos.x, 0, t.pos.z), Qi(t.rig, dt, p.spd, p.dir));
    return !0;
  }
  function ccsSocTick(dt) {
    let S = ccsSoc;
    if (!S) return;
    let d = Le[0];
    S.ph === "play" && (S.t += dt);
    if (S.ph !== "play" && (S.kt -= dt) < 0) {
      if (S.ph === "goal") {
        if (S.sc[0] >= 3 || S.sc[1] >= 3) return ccsSocEnd();
        ccsSocKick();
      } else ((S.ph = "play"), ke("pop"));
    }
    for (let p of S.pl) {
      if (!p.me) ccsSocAI(p, dt);
      p.ring.position.set(p.pos.x, 0.05, p.pos.z);
      p.temp && (p.rig.root.position.set(p.pos.x, 0, p.pos.z), Qi(p.rig, dt, p.spd, p.dir));
    }
    S.ph === "ko" && d.pos.copy(S.pl[0].pos.set(xt.x - 2.2, 0, xt.z));
    // ป้ายคะแนนบนจอ
    let e = document.getElementById("socHud");
    e || ((e = document.createElement("div")), (e.id = "socHud"), document.body.appendChild(e));
    let left = Math.max(0, S.dur - S.t), h = `<span class="b">🔵 ทีมเชาเชา</span><b>${S.sc[0]} : ${S.sc[1]}</b><span class="r">ทีมเมือง 🔴</span><small>⏱ ${Math.floor(left / 60)}:${String(Math.floor(left % 60)).padStart(2, "0")}${S.ph === "ko" ? " · เตรียมเตะ!" : ""}</small>`;
    e.dataset.h !== h && ((e.dataset.h = h), (e.innerHTML = h));
    // ออกนอกสนามนานเกิน = ยกเลิก
    ccsSocOnPitch(d.pos, 4) ? (S.out = 0) : (S.out = (S.out ?? 0) + dt) > 3 && ccsSocEnd(1);
    left <= 0 && S.ph === "play" && ccsSocEnd();
  }
  function ccsSocKickMe() {
    let S = ccsSoc, d = Le[0], b = fo.ball;
    if (!S || S.ph !== "play") return;
    let fx = Math.sin(d.dir ?? 0), fz = Math.cos(d.dir ?? 0), gx = xt.x + Yc + 0.5 - b.pos.x, gz = xt.z - b.pos.z, gl = Math.hypot(gx, gz) || 1;
    // ช่วยเล็งนิดหน่อยถ้าหันไปทางประตูอยู่แล้ว
    let dot = (fx * gx + fz * gz) / gl, k = dot > 0.3 ? 0.4 : 0;
    let ux = fx * (1 - k) + (gx / gl) * k, uz = fz * (1 - k) + (gz / gl) * k, ul = Math.hypot(ux, uz) || 1,
      pw = 10.5 * (ccsSetOn("striker") ? 1.3 : 1);
    ((b.vel.x = (ux / ul) * pw), (b.vel.z = (uz / ul) * pw), (b.vy = 1.4 + Math.random()), (b.spin = 0));
    (d.rig.ccsHit = { k: "kick", t: 0.45, d: 0.45, side: 1 }), ke("pop");
  }
  function ccsSocEnd(quit) {
    let S = ccsSoc;
    if (!S) return;
    ccsSoc = null;
    document.getElementById("socHud")?.remove();
    for (let p of S.pl) {
      K.remove(p.ring);
      if (p.temp) {
        K.remove(p.rig.root);
      }
      p.comp && (p.comp.fun = null);
    }
    for (let t of S.side) t.fun?.k === "stay" && (t.fun = null);
    if (quit) return void De("⚽ ออกจากสนาม ยกเลิกแมตช์แล้ว", 2000);
    let L = ccsLife(), [a, b] = S.sc, w = a > b, dr = a === b, m = w ? 150 : dr ? 80 : 40;
    (w ? L.soc.w++ : dr ? L.soc.d++ : L.soc.l++), (z.money += m), Ei(), Rs(w ? 30 : 15, Le[0]);
    ccsDailyEv("soccer");
    (ccsWhistle?.("end"), ke(w ? "heart" : "coin"), ccsActPose(w ? "dance" : dr ? "happy" : "tilt", 3));
    w && (ccsSparkle(Le[0].pos, 24), typeof ccsSnapSoon == "function" && ccsSnapSoon(`⚽ ชนะฟุตบอล 2v2 ${a}:${b}`, 1));
    De(`⚽ จบเกม ${a} : ${b} · ${w ? "🏆 ทีมเชาเชาชนะ!" : dr ? "🤝 เสมอ!" : "😅 แพ้ไปนิดเดียว"} ได้ ${m}💰 (สถิติ ชนะ ${L.soc.w} เสมอ ${L.soc.d} แพ้ ${L.soc.l})`, 4200);
    _t(z);
  }
  // ---------- 🏮 ปฏิทินเทศกาล ----------
  var CCS_FEST = [
      { id: "newyear", ic: "🎆", n: "ปีใหม่", a: "12-28", b: "01-05", g: ["#141a4a", "#3d2a7d"], deco: "🎆", tok: "🎊", tn: "ประทัดนำโชค", say: "🎊 สวัสดีปีใหม่", d: "พลุกลางคืนทุกคืน · อวยพรปีใหม่ชาวเมือง" },
      { id: "cny", ic: "🧧", n: "ตรุษจีน", lunar: ["2026-02-17", "2027-02-06", "2028-01-26", "2029-02-13", "2030-02-03"], pre: 3, post: 7, g: ["#c8102e", "#6e0a19"], deco: "🏮", tok: "🧧", tn: "อั่งเปา", say: "🧧 ซินเจียยู่อี่", d: "โคมแดงทั่วเมือง · อวยพรรับอั่งเปา" },
      { id: "valentine", ic: "💝", n: "วาเลนไทน์", a: "02-10", b: "02-15", g: ["#ffd6e6", "#ff6f9f"], deco: "💝", tok: "💌", tn: "การ์ดหัวใจ", say: "💌 ให้การ์ดหัวใจ", d: "ลูกโป่งหัวใจ · ส่งการ์ดให้ชาวเมือง" },
      { id: "songkran", ic: "💦", n: "สงกรานต์", a: "04-10", b: "04-17", g: ["#c9efff", "#2f96e0"], deco: "💦", tok: "🌼", tn: "พวงมาลัย", say: "💦 สาดน้ำสงกรานต์", d: "สาดน้ำคลายร้อนกับชาวเมือง" },
      { id: "halloween", ic: "🎃", n: "ฮาโลวีน", a: "10-20", b: "11-01", g: ["#2b1740", "#ff7a1a"], deco: "🦇", tok: "🍬", tn: "ลูกอม", say: "🍬 Trick or treat!", d: "ฟักทองเรืองแสง · ขอขนมชาวเมือง" },
      { id: "loy", ic: "🪷", n: "ลอยกระทง", lunar: ["2026-11-24", "2027-11-13", "2028-11-01", "2029-11-20", "2030-11-09"], pre: 5, post: 3, g: ["#0b1d4a", "#d79a2a"], deco: "🪷", tok: "🪷", tn: "กลีบบัว", say: "🪷 ลอยกระทง", d: "กระทงลอยในทะเล · ลอยกระทงที่ชายหาดขอพร" },
      { id: "xmas", ic: "🎄", n: "คริสต์มาส", a: "12-01", b: "12-27", g: ["#1f6b3a", "#0c3a20"], deco: "❄️", tok: "🎁", tn: "กล่องของขวัญ", say: "🎄 สุขสันต์วันคริสต์มาส", d: "ต้นคริสต์มาสกลางเมือง หิมะโปรย · อวยพรชาวเมือง" },
    ];
  function ccsFestRange(F, now = new Date()) {
    let y = now.getFullYear(), mk = (yy, md) => new Date(yy, +md.slice(0, 2) - 1, +md.slice(3, 5));
    if (F.lunar) {
      for (let s of F.lunar) {
        let d = new Date(+s.slice(0, 4), +s.slice(5, 7) - 1, +s.slice(8, 10)), a = new Date(d), b = new Date(d);
        (a.setDate(a.getDate() - F.pre), b.setDate(b.getDate() + F.post), b.setHours(23, 59, 59));
        if (b >= new Date(now.getFullYear(), now.getMonth(), now.getDate()) - 0) return [a, b];
      }
      return null;
    }
    let a = mk(y, F.a), b = mk(y, F.b);
    b < a && (now.getMonth() < 6 ? a.setFullYear(y - 1) : b.setFullYear(y + 1));
    b.setHours(23, 59, 59);
    if (b < now) ((a = mk(y + 1, F.a)), (b = mk(y + (F.b < F.a ? 2 : 1), F.b)), b.setHours(23, 59, 59));
    return [a, b];
  }
  function ccsFestList() {
    let now = new Date(), pv = (location.search.match(/[?&]fest=(\w+)/) ?? [])[1];
    return CCS_FEST.map((F) => {
      let r = ccsFestRange(F, now), on = pv ? pv === F.id : !!r && r[0] <= now && now <= r[1];
      return { ...F, r, now: on };
    });
  }
  var ccsFestC = null, ccsFestCT = 0;
  function ccsFestNow() {
    let t = performance.now();
    if (t - ccsFestCT > 30000 || ccsFestC === null) ((ccsFestCT = t), (ccsFestC = ccsFestList().find((f) => f.now) ?? 0));
    return ccsFestC || null;
  }
  function ccsFestState(F) {
    let L = ccsLife(), s = (L.fest[F.id] ??= { days: 0 }), today = ccsDayKey();
    s.day !== today && ((s.day = today), (s.got = 0), (s.greet = {}), (s.loy = 0), (s.cnt = 0));
    return s;
  }
  function ccsFestPanel() {
    let F = ccsFestNow(), list = ccsFestList(), L = ccsLife(),
      fmt = (d) => d?.toLocaleDateString("th-TH", { day: "numeric", month: "short" }) ?? "-",
      cur = F ? ccsFestState(F) : null;
    Gi(
      "🏮 ปฏิทินเทศกาล",
      `${F ? `<div class="festnow" style="background:linear-gradient(135deg,${F.g.join(",")})"><b>${F.ic} ตอนนี้: เทศกาล${F.n}</b><small>${F.d}</small><small>วันนี้เก็บ ${F.tok} ${F.tn} ${cur.got}/5 · สะสมแล้ว ${cur.days}/3 วัน${cur.done ? " ✅ ครบแล้ว" : ""}</small></div>
      <p class="note">ตามหา ${F.tok} ${F.tn} 5 ชิ้นที่ซ่อนอยู่ในเมืองทุกวัน (มีประกายสีทอง) · ${F.say} ชาวเมืองได้ของขวัญ · เก็บครบ 3 วันได้ฉากและกรอบรูป ${F.ic} ในสตูดิโอ 📷 ถาวร + 300💰</p>` : `<p class="note">ตอนนี้ยังไม่มีเทศกาล เทศกาลถัดไปดูได้ด้านล่าง (ตามวันที่จริง)</p>`}
      ${list
        .sort((a, b) => (a.r?.[0] ?? 0) - (b.r?.[0] ?? 0))
        .map((f) => `<div class="row lrow${f.now ? " done" : ""}"><span class="ic">${f.ic}</span><div class="nm"><b>${f.n}${f.now ? " · กำลังจัด!" : ""}</b><small>${fmt(f.r?.[0])} – ${fmt(f.r?.[1])} · ${f.d}</small></div><span class="ptag">${L.fest[f.id]?.done ? "✅" : `${L.fest[f.id]?.days ?? 0}/3`}</span></div>`)
        .join("")}`,
    );
  }
  function ccsFestTokSpawn(F) {
    let s = ccsFestState(F);
    ccsFestTok?.items?.forEach((o) => K.remove(o.g));
    ccsFestTok = { id: F.id, day: s.day, items: [] };
    let seed = ccsHash(s.day + F.id);
    for (let k = 0; k < 5 - s.got; k++) {
      let p = null;
      for (let q = 0; q < 40 && !p; q++) {
        seed = Math.imul(seed ^ (seed >>> 15), 2246822519) >>> 0;
        let a = (seed % 6283) / 1000, r = 8 + ((seed >>> 12) % 46), x = Math.cos(a) * r, zq = Math.sin(a) * r;
        Math.abs(zq) > (Mt ?? 4) + 1.5 && ccsFree(x, zq, 0.6) && (p = new H(x, 0, zq));
      }
      if (!p) continue;
      let g = new J(), c = document.createElement("canvas");
      ((c.width = c.height = 128), (c.getContext("2d").font = "100px sans-serif"), (c.getContext("2d").textAlign = "center"), c.getContext("2d").fillText(F.tok, 64, 104));
      let tx = new ut(c);
      tx.colorSpace = Ye;
      let sp = new R(new Te(0.8, 0.8), new be({ map: tx, transparent: !0, side: Ke, depthWrite: !1 }));
      ((sp.position.y = 0.6), g.add(sp));
      let ring = new R(new Te(1.1, 1.1), new be({ map: ccsSoft(), color: 0xffd35a, transparent: !0, opacity: 0.6, depthWrite: !1 }));
      ((ring.rotation.x = -Math.PI / 2), (ring.position.y = 0.03), g.add(ring));
      (g.position.copy(p), K.add(g), ccsFestTok.items.push({ g, p, sp }));
    }
  }
  function ccsFestDecoBuild(F) {
    ccsFestDeco && (ccsFestDeco.g.parent?.remove(ccsFestDeco.g), ccsFestDeco.snow && K.remove(ccsFestDeco.snow), ccsFestDeco.extra?.forEach((o) => K.remove(o)), ccsFestDeco.sol && pt.includes(ccsFestDeco.sol) && pt.splice(pt.indexOf(ccsFestDeco.sol), 1));
    let g = new J(), D = { id: F.id, g, lights: [], fx: [] };
    // จุดตั้งของตกแต่งหลัก: สนามหญ้าโล่งระหว่างเมืองกับชายหาด (ทางเดินไปทะเล)
    let c = new H(-17, 0, 53.5);
    for (let q = 0; q < 12 && !ccsFree(c.x, c.z, 2.2); q++) c.x += 1.5;
    let add = (m, x, y, zq) => (m.position.set(c.x + x, y, c.z + zq), g.add(m), m);
    if (F.id === "xmas") {
      let gm = new X({ color: 0x1d6b33, roughness: 0.8 });
      for (let k = 0; k < 4; k++) add(new R(new re(0.01, 1.7 - k * 0.36, 1.5, 14), gm), 0, 1.0 + k * 0.85, 0);
      add(new R(new re(0.22, 0.26, 0.6, 10), new X({ color: 0x6a4024 })), 0, 0.3, 0);
      let st = add(new R(new we(0.28, 5, 2), new be({ color: 0xffe14a })), 0, 4.4, 0);
      D.fx.push((t) => (st.rotation.y = t));
      let cols = [0xff4040, 0xffd040, 0x40a0ff, 0xff60d0, 0x60ff80];
      for (let k = 0; k < 34; k++) {
        let h = 0.6 + (k / 34) * 3.3, r = (1.65 - (h - 0.4) * 0.4) * 0.92, a = k * 2.4;
        let b = add(new R(new we(0.07, 8, 6), new be({ color: cols[k % 5] })), Math.cos(a) * r, h, Math.sin(a) * r);
        D.lights.push(b);
      }
      for (let k = 0; k < 6; k++) {
        let bx = add(new R(new ee(0.45, 0.4, 0.45), new X({ color: cols[k % 5], roughness: 0.6 })), Math.cos(k) * 2.2, 0.2, Math.sin(k) * 2.2);
        bx.rotation.y = k;
        add(new R(new ee(0.47, 0.08, 0.1), new X({ color: 0xffffff })), Math.cos(k) * 2.2, 0.41, Math.sin(k) * 2.2).rotation.y = k;
      }
      pt.push((D.sol = { x: c.x, z: c.z, hw: 1.5, hd: 1.5 }));
      // หิมะโปรยรอบกล้อง
      let N = 700, pos = new Float32Array(N * 3);
      for (let k = 0; k < N; k++) ((pos[k * 3] = (Math.random() - 0.5) * 40), (pos[k * 3 + 1] = Math.random() * 14), (pos[k * 3 + 2] = (Math.random() - 0.5) * 40));
      let geo = new qe();
      geo.setAttribute("position", new Je(pos, 3));
      let sn = new bs(geo, new ls({ color: 0xffffff, size: 0.09, transparent: !0, opacity: 0.85, depthWrite: !1 }));
      ((sn.frustumCulled = !1), K.add(sn), (D.snow = sn));
    } else if (F.id === "halloween") {
      for (let k = 0; k < 7; k++) {
        let a = (k / 7) * Math.PI * 2, p = add(new R(new we(0.4, 14, 10), new X({ color: 0xff7a1a, roughness: 0.6, emissive: 0xff5a00, emissiveIntensity: 0.5 })), Math.cos(a) * 2.6, 0.32, Math.sin(a) * 2.6);
        p.scale.set(1, 0.8, 1);
        add(new R(new re(0.04, 0.05, 0.18, 6), new X({ color: 0x3a6b1a })), Math.cos(a) * 2.6, 0.7, Math.sin(a) * 2.6);
        D.lights.push(p);
      }
    } else if (F.id === "loy" || F.id === "songkran" || F.id === "valentine" || F.id === "cny" || F.id === "newyear") {
      let col = { loy: 0xffd36a, songkran: 0x4ab8ff, valentine: 0xff5a8f, cny: 0xe0202a, newyear: 0xffd84a }[F.id];
      for (let k = 0; k < 8; k++) {
        let a = (k / 8) * Math.PI * 2, h = 2.2 + (k % 2) * 0.5;
        let s = add(new R(new re(0.012, 0.012, h, 4), new X({ color: 0xdddddd })), Math.cos(a) * 2.4, h / 2, Math.sin(a) * 2.4);
        let bl = add(new R(F.id === "cny" ? new re(0.28, 0.28, 0.42, 12) : new we(0.32, 14, 10), new X({ color: col, roughness: 0.4, emissive: col, emissiveIntensity: 0.35 })), Math.cos(a) * 2.4, h + 0.25, Math.sin(a) * 2.4);
        D.lights.push(bl);
        D.fx.push((t) => (bl.position.y = h + 0.25 + Math.sin(t * 1.5 + k) * 0.08));
      }
      if (F.id === "loy") {
        // กระทงลอยในทะเลหน้าสะพาน
        for (let k = 0; k < 9; k++) {
          let kg = new J(), base = new R(new re(0.28, 0.22, 0.12, 10), new X({ color: 0x5aa040, roughness: 0.7 }));
          kg.add(base);
          for (let q = 0; q < 6; q++) {
            let pt2 = new R(new re(0.001, 0.09, 0.2, 4), new X({ color: 0xffb0d0, roughness: 0.6 }));
            (pt2.position.set(Math.cos(q) * 0.14, 0.14, Math.sin(q) * 0.14), kg.add(pt2));
          }
          let fl = new R(new we(0.04, 6, 4), new be({ color: 0xffe08a }));
          ((fl.position.y = 0.3), kg.add(fl));
          kg.position.set(-8 + k * 2.2 + Math.random(), Ph + 0.02, Rt + 2 + Math.random() * 6);
          K.add(kg);
          D.fx.push((t) => ((kg.position.x += Math.sin(t * 0.3 + k) * 0.002), (kg.position.y = Ph + 0.04 + Math.sin(t * 1.2 + k) * 0.03)));
          (D.extra ??= []).push(kg);
        }
      }
    }
    g.traverse((o) => o.isMesh && (o.castShadow = !0));
    K.add(g);
    ccsFestDeco = D;
  }
  function ccsFireworkTick(dt) {
    let F = ccsFestNow();
    if (!F || (F.id !== "newyear" && F.id !== "cny") || Se || !(j.time > 0.8 || j.time < 0.15)) return;
    ccsFWT = (ccsFWT ?? 3) - dt;
    if (ccsFWT < 0) {
      ccsFWT = 1.2 + Math.random() * 2.2;
      let d = Le[0], N = 60, pos = new Float32Array(N * 3), vel = [], c = [0xff4a4a, 0xffd84a, 0x4aa8ff, 0x7aff6a, 0xff6af0][Math.floor(Math.random() * 5)],
        o = new H(d.pos.x + (Math.random() - 0.5) * 40, 14 + Math.random() * 8, d.pos.z - 20 - Math.random() * 25);
      for (let k = 0; k < N; k++) {
        let a = Math.random() * Math.PI * 2, b = Math.acos(Math.random() * 2 - 1), s = 5 + Math.random() * 2;
        (vel.push(new H(Math.sin(b) * Math.cos(a) * s, Math.cos(b) * s, Math.sin(b) * Math.sin(a) * s)), pos.set([o.x, o.y, o.z], k * 3));
      }
      let geo = new qe();
      geo.setAttribute("position", new Je(pos, 3));
      let p = new bs(geo, new ls({ color: c, size: 0.35, transparent: !0, opacity: 1, depthWrite: !1, fog: !1 }));
      ((p.frustumCulled = !1), K.add(p), (ccsFWL ??= []).push({ p, vel, t: 0 }));
      ke("pop");
    }
  }
  var ccsFWT = 3, ccsFWL = null;
  function ccsFireworkFx(dt) {
    if (!ccsFWL) return;
    for (let k = ccsFWL.length - 1; k >= 0; k--) {
      let f = ccsFWL[k], a = f.p.geometry.attributes.position;
      f.t += dt;
      for (let q = 0; q < f.vel.length; q++) {
        let v = f.vel[q];
        ((v.y -= 3 * dt), v.multiplyScalar(Math.pow(0.4, dt)), (a.array[q * 3] += v.x * dt), (a.array[q * 3 + 1] += v.y * dt), (a.array[q * 3 + 2] += v.z * dt));
      }
      ((a.needsUpdate = !0), (f.p.material.opacity = Math.max(0, 1 - f.t / 2.2)));
      f.t > 2.2 && (K.remove(f.p), f.p.geometry.dispose(), ccsFWL.splice(k, 1));
    }
  }
  function ccsFestTick(dt, time) {
    let F = ccsFestNow();
    if (!F) {
      ccsFestDeco && (ccsFestDeco.g.parent?.remove(ccsFestDeco.g), ccsFestDeco.snow && K.remove(ccsFestDeco.snow), ccsFestDeco.extra?.forEach((o) => K.remove(o)), ccsFestDeco.sol && pt.includes(ccsFestDeco.sol) && pt.splice(pt.indexOf(ccsFestDeco.sol), 1), (ccsFestDeco = null));
      ccsFestTok && (ccsFestTok.items.forEach((o) => K.remove(o.g)), (ccsFestTok = null));
      return;
    }
    ccsFestDeco?.id !== F.id && ccsFestDecoBuild(F);
    let s = ccsFestState(F);
    (!ccsFestTok || ccsFestTok.id !== F.id || ccsFestTok.day !== s.day) && ccsFestTokSpawn(F);
    let D = ccsFestDeco, out = !Se;
    D.g.visible = out;
    D.fx.forEach((f) => f(time));
    D.lights.forEach((b, k) => b.material.color && D.id === "xmas" && (b.visible = Math.sin(time * 3 + k * 1.7) > -0.4));
    if (D.snow) {
      D.snow.visible = out;
      let a = D.snow.geometry.attributes.position, cp = Lt.position;
      for (let k = 0; k < a.count; k++) {
        let y = a.array[k * 3 + 1] - dt * (0.8 + (k % 5) * 0.12);
        y < 0 && (y += 14);
        a.array[k * 3 + 1] = y;
        a.array[k * 3] += Math.sin(time + k) * dt * 0.15;
      }
      a.needsUpdate = !0;
      D.snow.position.set(Math.round(cp.x / 20) * 20, 0, Math.round(cp.z / 20) * 20);
    }
    for (let o of ccsFestTok?.items ?? []) ((o.g.visible = out), (o.sp.rotation.y = time * 1.6), (o.sp.position.y = 0.6 + Math.sin(time * 2.4 + o.p.x) * 0.08));
    ccsFireworkTick(dt);
    ccsFireworkFx(dt);
  }
  function ccsFestAct(d) {
    let F = ccsFestNow();
    if (!F || Se) return !1;
    let s = ccsFestState(F), mul = ccsSetOn("winter") ? 1.5 : 1;
    // เก็บของเทศกาล
    for (let o of ccsFestTok?.items ?? []) {
      if (o.p.distanceTo(d.pos) > 1.3) continue;
      return (
        nt(`${F.tok} เก็บ${F.tn}`, () => {
          (K.remove(o.g), ccsFestTok.items.splice(ccsFestTok.items.indexOf(o), 1), (s.got = Math.min(5, s.got + 1)));
          let m = Math.round(15 * mul);
          ((z.money += m), Ei(), ke("coin"), ccsSparkle(o.p, 10), rt(`${F.tok} ${s.got}/5 +${m}💰`, o.p.clone().setY(1.3), "big"), ccsDailyEv("fest"));
          if (s.got >= 5) {
            let b = Math.round(60 * mul);
            ((z.money += b), Ei(), (s.days = Math.min(3, (s.days ?? 0) + 1)), ke("heart"));
            let fin = s.days >= 3 && !s.done;
            fin && ((s.done = 1), (z.money += Math.round(300 * mul)), Ei());
            De(fin ? `🏆 เก็บ${F.tn}ครบ 3 วัน! ได้ฉาก+กรอบรูป ${F.ic} ในสตูดิโอถาวร และ ${Math.round(300 * mul)}💰` : `${F.ic} เก็บ${F.tn}ครบ 5 ชิ้นวันนี้! +${b}💰 (สะสม ${s.days}/3 วัน)`, 3800);
          }
          _t(z);
        }),
        !0
      );
    }
    // ลอยกระทงที่ชายหาด (วันละครั้ง)
    if (F.id === "loy" && !s.loy && d.pos.z > Rt - 4.5 && d.pos.z < Rt + 1)
      return (
        nt("🪷 ลอยกระทงขอพร", () => {
          s.loy = 1;
          let kg = new J(), base = new R(new re(0.24, 0.2, 0.1, 10), new X({ color: 0x5aa040 })), fl = new R(new we(0.04, 6, 4), new be({ color: 0xffe08a }));
          ((fl.position.y = 0.2), kg.add(base), kg.add(fl), kg.position.set(d.pos.x, Ph + 0.04, Rt + 0.5), K.add(kg), Yp.push({ o: kg, t: 30 }));
          (ccsFestDeco.fx.push((t) => (kg.position.z += 0.004)), ccsActPose("bow", 2.4), ke("sparkle"), ccsSparkle(kg.position, 12));
          let m = Math.round(50 * mul);
          ((z.money += m), Ei(), rt(`🪷 ขอให้มีความสุข +${m}💰`, d.pos.clone().setY(1.6), "big"), ccsDailyEv("fest"), _t(z));
        }),
        !0
      );
    // อวยพรชาวเมือง (คนละครั้งต่อวัน)
    let best = null, bd = 2.4;
    for (let w of typeof wi != "undefined" ? wi : []) {
      let q = Math.hypot(w.pos.x - d.pos.x, w.pos.z - d.pos.z);
      q < bd && ((bd = q), (best = w));
    }
    if (best) {
      let k = wi.indexOf(best);
      if ((s.greet ??= {})[k]) return !1;
      return (
        nt(`${F.say} ${es[k]?.name ?? "ชาวเมือง"}`, () => {
          s.greet[k] = 1;
          let m = Math.round((10 + Math.random() * 15) * mul);
          ((z.money += m), Ei(), ke("heart"), ccsActPose(F.id === "songkran" ? "shake" : "happy", 1.8), rt(`${F.ic} ขอบใจจ้า! +${m}💰`, best.pos.clone().setY(2), "big"), ccsDailyEv("fest"), ccsDailyEv("greet"), _t(z));
          F.id === "songkran" && typeof tl != "undefined" && tl.burst?.(best.pos.clone().setY(1.2), dE(best.pos), 0.8);
        }),
        !0
      );
    }
    return !1;
  }
  // ---------- รวม ----------
  function ccsWorldTick(dt, time) {
    if (!Le[0]) return;
    ccsRareTick(dt, time);
    ccsStarTick(dt);
    ccsStarFxTick(dt);
    ccsAnimTick(dt, time);
    ccsSocTick(dt);
    ccsFestTick(dt, time);
  }
  function ccsWorldAct(d) {
    if (Se) return !1;
    for (let o of ccsRareObj) {
      if (o.p.distanceTo(d.pos) > 1.4) continue;
      return (
        nt(`${o.D.ic} เก็บ${o.D.n}`, () => {
          let k = ccsRareObj.indexOf(o);
          (k >= 0 && ccsRareObj.splice(k, 1), K.remove(o.g), ccsActPose("sniff", 1.2), ccsRareGot(o.D.id, o.p.clone()));
        }),
        !0
      );
    }
    if (ccsAnimAct(d)) return !0;
    if (ccsFestAct(d)) return !0;
    if (!ccsSoc && fo && !(typeof ccsPK != "undefined" && ccsPK) && ccsSocOnPitch(d.pos, -1.5) && d.pos.distanceTo(fo.ball.pos) > 1.2)
      return (nt("⚽ แข่งฟุตบอล 2v2 กับเพื่อนเชา (2 นาที)", ccsSocStart), !0);
    return !1;
  }
  function ccsSocAct() {
    let S = ccsSoc, d = Le[0];
    if (!S) return !1;
    S.ph === "play" && fo.ball.pos.distanceTo(d.pos) < 1.75 && fo.ball.y < 0.6 ? nt("⚽ เตะ!", ccsSocKickMe) : nt("", null);
    return !0;
  }
