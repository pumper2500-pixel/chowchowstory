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
    // v298: รูปวาดใหม่ของสมุดของหายาก (ui/rare_<id>.webp)
    ccsRarePic = (q) => `<img class="rarepic" src="ui/rare_${q.id}.webp" alt="${q.ic}">`,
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
      g.add(ccsScallop(.16,0xdb8fa5));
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
      <h4 class="qh">ของหายาก ${n}/${CCS_RARE.length}</h4><div class="rgrid">${CCS_RARE.map((q) => `<div class="rcell${L.rare[q.id] ? " got" : ""}"><b>${L.rare[q.id] ? ccsRarePic(q) : "❔"}</b><small>${L.rare[q.id] ? q.n : "???"}</small><small>${L.rare[q.id] ? `×${L.rare[q.id]}` : q.h}</small></div>`).join("")}</div>
      <h4 class="qh">🏮 ของเทศกาล (เก็บครบ 3 วันในช่วงเทศกาล)</h4><div class="rgrid">${fs}</div>`,
    );
  }
  // ---------- 🐈🐦🐢 สัตว์ในเมือง ----------
  // v380: แมวในเมือง 3 ตัว 3 สี: ส้ม · เทาลาย · ดำถุงเท้าขาว (เดิมใช้โมเดลส้มตัวเดียวกันหมด ดูเหมือนแมวซ้ำ) — ย้อมเฉพาะขนส้ม ตา จมูก และขนขาวคงเดิม
  const ccsCatTex = {};
  function ccsCatDye(rig, k) {
    if (!(k % 3)) return;
    rig.root.traverse((m) => {
      if (!m.isMesh || !m.material?.map?.image) return;
      const src = m.material.map, key = src.uuid + k;
      if (!ccsCatTex[key]) {
        const cv = document.createElement("canvas"), w = (cv.width = src.image.width), h = (cv.height = src.image.height), g = cv.getContext("2d", { willReadFrequently: !0 });
        g.drawImage(src.image, 0, 0); const D = g.getImageData(0, 0, w, h), d = D.data;
        for (let i = 0; i < d.length; i += 4) {
          const r = d[i], q = d[i + 1], b = d[i + 2], f = r >= q && q >= b - 6 ? Math.max(0, Math.min(1, (r - b - 24) / 34)) : 0; if (!f) continue;
          const L = .3 * r + .59 * q + .11 * b, v = k % 3 === 1 ? 128 + (L - 138) * 1.75 : 34 + (L - 120) * .32, c = k % 3 === 1 ? [v * .97, v * .99, v * 1.05] : [v * 1.04, v, v * 1.02];
          d[i] = r + (c[0] - r) * f; d[i + 1] = q + (c[1] - q) * f; d[i + 2] = b + (c[2] - b) * f;
        }
        g.putImageData(D, 0, 0); const t = new ut(cv); t.flipY = src.flipY; t.colorSpace = src.colorSpace; t.wrapS = src.wrapS; t.wrapT = src.wrapT; t.anisotropy = src.anisotropy; t.channel = src.channel; ccsCatTex[key] = t;
      }
      m.material.map = ccsCatTex[key]; m.material.needsUpdate = !0;
    });
  }
  // แมวแต่ละตัวมีย่านของตัวเอง: เลือกปลายทางที่ห่างแมวตัวอื่นอย่างน้อย 16 ม.
  function ccsCatRoam(c) {
    for (let n = 0; n < 6; n++) {
      ccsPickRoam(c, c.p); const e = c.roam231.at(-1) ?? c.p;
      if (ccsAnim.cats.every((q) => q === c || Math.hypot(e.x - (q.roam231?.at(-1) ?? q.p).x, e.z - (q.roam231?.at(-1) ?? q.p).z) > 16)) return;
    }
  }
  function ccsCatMake(k) {
    let def = typeof T1 != "undefined" ? T1.find((q) => q.key === "cat") : null, rig = null;
    try {
      typeof vp != "undefined" && vp.pet_cat && (rig = def?.make?.());
    } catch (e) {}
    if (rig?.root) return (rig.root.scale.multiplyScalar(1.6), ccsSafe(ccsCatDye, rig, k), { rig });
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
      ccsAnim.gulls.push({ g, p, st: "stand", t: Math.random() * 3, dir: Math.random() * 6, h: 0, seed: k*2.1+1, bank:0, yaw:0, tg: null });
    }
    for (let k = 0; k < 2; k++) {
      let g=ccsTurtleMesh(),p=new H(9.8+k*18,0,65.85+k*.55);
      for(let j=0;j<10&&!ccsFree(p.x,p.z,.51);j++)p.x+=.73;
      (g.position.copy(p), K.add(g));
      ccsAnim.turt.push({ g, p, t: 0, dir: Math.PI * (k ? 0.2 : 1.2), n: CCS_TURN[k], stage:"shore", shoreX:p.x, fol: 0, seed:k*2.8, yaw:Math.PI*(k?.2:1.2) });
    }
    d7("/farm/sea_turtle_low_poly.glb").then(asset=>{
      for(const t of ccsAnim.turt){
        const rig=ccsUploadedTurtle(asset);
        if(!rig.userData.uploadedTurtle.limbs.length)throw Error("Sea turtle flipper geometry unavailable");
        rig.position.copy(t.g.position);rig.rotation.copy(t.g.rotation);rig.visible=t.g.visible;
        K.remove(t.g);t.g=rig;K.add(rig);
      }
    }).catch(error=>console.warn("Sea turtle asset",error));
  }
  function ccsAnimTick(dt, time) {
    ccsAnimInit();
    let A = ccsAnim, d = Le[0], out = !Se;
    // แมว: เดินเล่นหน้าร้าน นั่งเลียขน · น้องวิ่งเข้าใส่ = ตกใจกระโดดหนี
    for (let c of A.cats) {
      c.o.visible = out;
      if (!out) continue;
      if(!c.crossWait&&Math.abs(c.p.z)>=vn+.12)c.t -= dt;
      let q = Math.hypot(d.pos.x - c.p.x, d.pos.z - c.p.z);
      if (q < 2.2 && (d.spd ?? 0) > 5 && Math.abs(c.p.z)>=vn+.12 && c.st !== "flee") ((c.st = "flee"), (c.t = 1.6), (c.dir = Math.atan2(c.p.x - d.pos.x, c.p.z - d.pos.z)), rt("🙀 ฟ่อ!", c.p.clone().setY(0.9), "cool"), ke("nope"));
      if (c.st === "flee") {
        let nx = c.p.x + Math.sin(c.dir) * 5 * dt, nz = c.p.z + Math.cos(c.dir) * 5 * dt;
        Math.abs(nz)>=vn+.12 && ccsFree(nx, nz, 0.25) ? c.p.set(nx, 0, nz) : (c.dir += 1.4);
        c.spd = 5;
        c.t < 0 && ((c.st = "idle"), (c.t = 3));
      } else {
        if(c.t<=0||!c.roam231){
          c.t=12+Math.random()*19;
          if(c.st==="walk"){
            c.st="idle";c.spd=0;c.t=2+Math.random()*4;
            if(c.rig?.uni&&c.rig?.M)Io(c.rig,["sit","lie","groom","yawn"][Math.random()*4|0]);
          }else{
            c.st="walk";ccsCatRoam(c);
            if(c.rig?.uni&&c.rig?.M)Io(c.rig,"none");
          }
        }
        if(c.st==="walk"){
          c.spd=ccsRoamStep(c,c.p,1.45,dt,.34)?1.45:0;
          c.dir=c.stA??c.dir;
          if(!c.roam231.length){c.crossWait=false;c.t=0;}
        }
      }
      c.greet > 0 && ((c.greet -= dt), (c.dir = Math.atan2(d.pos.x - c.p.x, d.pos.z - c.p.z)));
      c.o.position.set(c.p.x,b4(c.p.x,c.p.z),c.p.z);
      c.rig ? Qi(c.rig, dt, c.spd, c.dir) : ((c.o.rotation.y = c.dir), c.g.userData.tail && (c.g.userData.tail.rotation.z = Math.sin(time * 2) * 0.4), (c.o.position.y += c.spd > 0.5 ? Math.abs(Math.sin(time * 12))*.03 : 0));
    }
    // นางนวล: ยืนบนหาด น้องวิ่งเข้าใกล้ = บินหนี · ถือขนมเดินบนหาด = โฉบมาแย่ง
    A.theftCD -= dt;
    for (let g of A.gulls) {
      g.g.visible = out;
      if (!out) continue;
      g.t -= dt;
      let q = Math.hypot(d.pos.x - g.p.x, d.pos.z - g.p.z), pace=0;
      if (g.st === "stand") {
        if(g.t<0){
          g.t=1.4+Math.random()*4;
          g.dir+=(Math.random()-.5)*1.85;
          g.walk=g.t*(.25+Math.random()*.38);
        }
        if((g.walk??0)>0 && g!==A.thief?.g){
          g.walk-=dt;
          const x=g.p.x+Math.sin(g.dir)*dt*.56,z1=g.p.z+Math.cos(g.dir)*dt*.56;
          if(z1>64&&z1<70&&ccsFree(x,z1,.16)){g.p.set(x,0,z1);pace=1;}else g.walk=0;
        }
        g.g.position.set(g.p.x, Math.max(0,b4(g.p.x,g.p.z)),g.p.z);
        q < ((d.spd ?? 0) > 3 ? 4.5 : 1.6) && g !== A.thief?.g && ccsGullFly(g, 16 + Math.random() * 10);
        // ขโมยขนม
        let H0 = typeof ccsHold != "undefined" ? ccsHold : null;
        if (!A.thief && A.theftCD < 0 && H0?.kind === "food" && H0.ph === "carry" && d.pos.z > 55 && !ccsSetOn("beach") && q < 18 && Math.random() < dt * 0.5) ((A.thief = { g, ph: "dive", t: 0 }), (g.st = "dive"), De("🐦 ระวัง! นางนวลบินมาแย่งขนม!", 1800), ke("nope"));
      } else if (g.st === "fly" || g.st === "dive" || g.st === "away") {
        const target=g.st==="dive"?d.pos:g.tg;
        const dx=target.x-g.p.x,dz=target.z-g.p.z,dist=Math.hypot(dx,dz);
        const sp=g.st==="dive"?8:2.5+3.6*Math.min(1,dist/5);
        g.dir=dist>.03?Math.atan2(dx,dz):g.dir;
        const step=Math.min(dist,sp*dt);
        if(dist>.001)g.p.set(g.p.x+dx/dist*step,0,g.p.z+dz/dist*step);
        const height=g.st==="dive"?.72:Math.min(3.8,dist*.36);
        g.h+=(height-g.h)*Math.min(1,dt*(dist<1.4?5.8:3.3));
        g.g.position.set(g.p.x,g.h+Math.max(0,b4(g.p.x,g.p.z)),g.p.z);
        const L=dist;
        if (g.st === "dive" && L < 0.6) ccsGullSteal(g);
        else if (L < 0.2 && g.h<.11 && g.st !== "dive") ((g.st = "stand"), (g.h = 0), (g.t = 2));
      }
      const turn=Math.atan2(Math.sin(g.dir-g.yaw),Math.cos(g.dir-g.yaw));
      g.bank+=(Math.max(-1,Math.min(1,turn*1.6))-g.bank)*Math.min(1,dt*6);
      g.yaw+=turn*Math.min(1,dt*6);
      g.g.rotation.y=g.yaw;
      ccsGullPose(g,dt,time,pace);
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
      const targetZ = t.stage==="enter" ? Rt+2.7 : t.stage==="swim" ? Rt+3.25 : t.stage==="return" ? Rt-5.2 : null;
      const travel=(x,z,speed)=>{
        const dx=x-t.p.x,dz=z-t.p.z,length=Math.hypot(dx,dz);
        if(length<.05)return true;
        t.dir=Math.atan2(dx,dz);
        const target=new H(x,0,z);
        if(Math.abs((t.lastGoalDistance??Infinity)-length)>.15){
          t.lastGoalDistance=length;t.blockedTime=0;
        }else t.blockedTime=(t.blockedTime??0)+dt;
        if(t.blockedTime>2.1){t.detour=null;t.blockedTime=0;t.stSide=undefined;}
        if(!ccsLOS(t.p.x,t.p.z,x,z,.62,true,.45)){
          if(!t.detour||t.p.distanceTo(t.detour)<.6||t.detour.distanceTo(target)>14){
            t.detour=ccsTurtleDetour(t.p,target);
          }
          if(t.detour)target.copy(t.detour);
        }else t.detour=null;
        const offset=target.sub(t.p).normalize();
        t.pos=t.p;
        ccsSteerMove(t,offset.x,offset.z,speed,dt,.60,true);
        t.p.z=Math.max(Rt-9,Math.min(Rt+5,t.p.z));
        t.dir=t.stA??t.dir;
        return false;
      };
      let moving=false;
      if(targetZ!==null){
        const swim=t.stage==="swim";
        const targetX=t.stage==="enter" ? t.shoreX : swim ? t.shoreX+4.8 : t.shoreX+2.1;
        const arrived=travel(targetX,targetZ,swim?.95:.64);
        moving=!arrived;
        if(arrived||t.t>36){
          t.stage=t.stage==="enter"?"swim":swim?"return":"shore";
          t.t=0;
        }
      }else if(t.fol>0){
        t.fol-=dt;
        if(Math.hypot(d.pos.x-t.p.x,d.pos.z-t.p.z)>1.6)moving=!travel(d.pos.x,Math.max(Rt-8,Math.min(Rt-3,d.pos.z)),.87);
      }else if(t.t>16+t.seed){
        t.stage="enter";t.t=0;t.shoreX=t.p.x;
      }else if(t.t<10){
        moving=!travel(t.shoreX+Math.sin(time*.26+t.seed)*1.65,Rt-5.2,.32);
      }
      const wet=t.p.z>Rt+.85;
      ccsTurtlePose(t,dt,time,moving,wet);
      t.greet > 0 && (t.greet -= dt);
      const turn=Math.atan2(Math.sin(t.dir-t.yaw),Math.cos(t.dir-t.yaw));
      t.yaw+=turn*Math.min(1,dt*3);
      const ground=(x,z)=>Math.max(0,ccsSurfY(x,z));
      const x=t.p.x,z=t.p.z,dx=Math.sin(t.yaw)*.35,dz=Math.cos(t.yaw)*.35;
      const front=ground(x+dx,z+dz),back=ground(x-dx,z-dz);
      const left=ground(x-dz,z+dx),right=ground(x+dz,z-dx);
      const level=Math.max(ground(x,z),(front+back)*.5,(left+right)*.5);
      const swim=Math.max(0,Math.min(1,(z-71.65)/1.2));
      t.g.position.set(x,level+(1-swim)*.016+swim*(Ph-level-.095+.044*Math.sin(time*2.6+t.seed)),z);
      t.g.rotation.set(-Math.atan2(front-back,.70),t.yaw,Math.atan2(right-left,.70),"YXZ");
    }
  }
  function ccsGullFly(g, dist) {
    let a = Math.random() * Math.PI * 2;
    for (let k = 0; k < 12; k++) {
      let x = g.p.x + Math.cos(a + k) * dist, zq = 64 + Math.random() * 5;
      if (Math.abs(x) < 70 && ccsFree(x, zq, 0.3)) return void ((g.tg = new H(x, 0, zq)), (g.st = "fly"), ke("pop"));
    }
    g.tg=new H(g.p.x,0,Math.min(69,g.p.z));
    g.st="fly";
  }
  function ccsGullSteal(g) {
    let A = ccsAnim, T = A.thief, h = typeof ccsHold != "undefined" ? ccsHold : null, r = Le[0].rig;
    if (!h || h.ph !== "carry" || !h.g || h.kind !== "food" || h.gift) return void ((A.thief = null), ccsGullFly(g, 14));
    let food = h.g;
    // ยึดขนมจากปากน้อง (ไม่นับว่ากิน)
    (ccsHold = null), r.ccsCarryM === food && (r.ccsCarryM = null);
    food?.parent?.remove(food);
    h.w && K.remove(h.w);
    if (food) (food.traverse(o => o.isMesh && o.geometry.dispose()), food = h.src,
      food.scale.multiplyScalar(.21 / Math.max(...new mt().setFromObject(food).getSize(new H()).toArray(), .001)),
      g.g.add(food), food.position.set(0,.37,.34));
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
        nt(`🐈 คุยหรือให้อาหารแมว${c.n}`, () => ccsCatFeedMenu(c, () => {
          ((c.greet = 2.5), c.rig?.uni && c.rig?.M && Io(c.rig, "happy"), ccsActPose(["tilt", "bow", "happy"][Math.floor(Math.random() * 3)], 2), ke("pop"));
          let k = "c" + c.n, first = !gd[k];
          gd[k] = 1;
          let m = first ? 15 * mul : 0;
          (m && ((z.money += m), Ei()), rt(`🐈 เมี้ยว~${m ? ` ของฝาก +${m}💰` : ""}`, c.p.clone().setY(0.9), "cool"));
          first && ccsDailyEv("animal");
          _t(z);
        })),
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
  // v282: ระดับแข่ง 2v2 (เลือกที่ซุ้มพี่บอล) · ฝั่งเรา = น้อง (ผู้ใหญ่) + ลูกเชา 1 ตัว
  //   foes: [ชื่อ, สี, ขนาด(เด็กเล็ก .42 / เด็กโต .62 / ผู้ใหญ่ .8 = เท่าน้อง), ความเร็ว]
  //   react = หน่วงก่อนเปลี่ยนเป้าวิ่ง · noise = ยิงเบี้ยว · pw = แรงเตะ · kcd = พักเท้าระหว่างเตะ
  //   tackle = เข้าแย่งบอลจากเท้าน้อง · keeper = ตัวที่ไม่ได้ไล่บอลไปยืนเฝ้าประตู · pass = ส่งบอลหากัน · corner = เล็งมุมประตู
  var CCS_SOC_LV = [
    { id: "easy", n: "เด็กน้อย", ic: "🍼", en: "Easy", pay: 60, foes: [["ลูกเชาดำ", "black", 0.42, 4.6], ["ลูกเชาส้ม", "orange", 0.42, 4.6]],
      react: 0.5, noise: 2.6, pw: 0.7, kcd: [1.8, 2.6], tackle: 0, keeper: 0, pass: 0, corner: 0, range: 10,
      d: "เด็กเล็ก 2 ตัว · วิ่งช้ากว่าน้อง · คิดช้า · เตะเบาและเบี้ยวบ่อย · ไม่แย่งบอลจากเท้า" },
    { id: "normal", n: "เด็กโข่ง", ic: "🧢", en: "Normal", pay: 120, foes: [["เชาวัยรุ่นส้ม", "orange", 0.62, 5.8], ["ดำดุ", "black", 0.8, 6.2]],
      react: 0.2, noise: 1.2, pw: 1, kcd: [1.1, 1.7], tackle: 1, keeper: 1, pass: 0, corner: 0, range: 14,
      d: "เด็กโต 1 + ผู้ใหญ่ 1 · เร็วเท่าน้อง · ยิงตรงขึ้น · มีตัวคอยกันหน้าประตู" },
    { id: "hard", n: "เด็กเสี่ยว", ic: "😎", en: "Hard", pay: 250, foes: [["ดำดุ", "black", 0.8, 6.8], ["ส้มซ่า", "orange", 0.8, 6.8]],
      react: 0, noise: 0.5, pw: 1.15, kcd: [0.8, 1.2], tackle: 1, keeper: 2, pass: 1, corner: 1, range: 19,
      d: "ผู้ใหญ่ 2 ตัว (ตัวเท่าน้อง) · เร็วกว่าน้อง · ส่งบอลหากัน · ยิงไกลเล็งมุม · ไล่แย่งบอล · ผู้รักษาประตูรับเก่ง" },
  ];
  var CCS_SOC_MATE = { react: 0.15, noise: 1.3, pw: 0.95, kcd: [1.1, 1.6], tackle: 1, keeper: 0, pass: 0, corner: 0, range: 14 };
  // v377: นักเตะคู่แข่งสร้างครั้งเดียว ใช้ซ้ำทุกแมตช์ และเตรียมไว้ตั้งแต่เปิดเมนูพี่บอล (เดิมสร้างใหม่ทุกแมตช์ → กระตุกตอนเริ่ม)
  var ccsSocPool = new Map(), ccsSocGo = [], ccsSocQ = null;
  function ccsSocRig(color, sc) {
    const L = ccsSocPool.get(color + sc) ?? []; ccsSocPool.set(color + sc, L); let r = L.find((q) => !q.root.visible); if (r) return r;
    r = ui(color, sc); r.root.traverse((o) => o.isMesh && (o.castShadow = !0)); !(r.uni && r.M) && typeof ccsLifeOn == "function" && ccsLifeOn(r); r.root.visible = !1; r.root.position.set(xt.x, -60, xt.z); K.add(r.root); L.push(r); return r;
  }
  function ccsSocWarm() {
    if (ccsSocQ) return; const L = [["cream", .42]]; for (const v of CCS_SOC_LV) for (const f of v.foes) L.push([f[1], f[2]]);
    const need = new Map(); for (const v of CCS_SOC_LV) { const n = new Map(); for (const f of v.foes) n.set(f[1] + f[2], (n.get(f[1] + f[2]) ?? 0) + 1); n.forEach((c, k) => need.set(k, Math.max(c, need.get(k) ?? 0))); }
    ccsSocQ = L.filter((q, i) => L.findIndex((p) => p[0] + p[1] === q[0] + q[1]) === i).flatMap((q) => Array.from({ length: need.get(q[0] + q[1]) ?? 1 }, () => q));
    const step = () => { const q = ccsSocQ.shift(); if (!q) return; const L = ccsSocPool.get(q[0] + q[1]) ?? [], n = L.length; if (n < (need.get(q[0] + q[1]) ?? 1)) { const r = ui(q[0], q[1]); r.root.traverse((o) => o.isMesh && (o.castShadow = !0)); !(r.uni && r.M) && ccsLifeOn?.(r); r.root.visible = !1; K.add(r.root); L.push(r); ccsSocPool.set(q[0] + q[1], L); const w = ccsWarm(r.root), t = () => w() ? setTimeout(step, 30) : requestAnimationFrame(t); return void t(); } setTimeout(step, 0); };
    setTimeout(step, 120);
  }
  // หลังคำนับ: นักเตะวิ่งเหยาะออกทางซุ้มประตูสนาม พ้นสายตาแล้วค่อยเก็บ (เดิมค่อย ๆ จางหาย → การ์ดจอต้องสร้างขนโปร่งใสใหม่ทั้งตัว ภาพค้าง)
  function ccsSocLeave(dt) {
    for (let i = ccsSocGo.length - 1; i >= 0; i--) {
      const q = ccsSocGo[i], r = q.rig; q.t += dt; if (q.t < q.w) { r.root.position.set(q.pos.x, 0, q.pos.z); Qi(r, dt, 0, q.dir); continue; }
      q.t - dt < q.w && Io(r, "none"); const p = q.path[0]; let dx = p ? p[0] - q.pos.x : 0, dz = p ? p[1] - q.pos.z : 0, L = Math.hypot(dx, dz); if (p && L < .5) q.path.shift(); q.spd += ((p ? 3.4 : 0) - q.spd) * Math.min(1, dt * 4);
      if (L > 1e-3) { const a = Math.atan2(dx, dz), e = Math.atan2(Math.sin(a - q.dir), Math.cos(a - q.dir)); q.dir += e * Math.min(1, dt * 6); q.pos.x += Math.sin(q.dir) * q.spd * dt; q.pos.z += Math.cos(q.dir) * q.spd * dt; }
      r.root.position.set(q.pos.x, 0, q.pos.z); Qi(r, dt, q.spd, q.dir);
      const S = ccsSocLeave.s ??= new Sn(), F = ccsSocLeave.f ??= new sr(), M = ccsSocLeave.m ??= new Oe(); S.center.copy(q.pos).setY(.5); S.radius = 1; F.setFromProjectionMatrix(M.multiplyMatrices(Lt.projectionMatrix, Lt.matrixWorldInverse));
      if (!p || q.t > 40 || (q.path.length < 2 && !F.intersectsSphere(S))) { r.root.visible = !1; r.root.position.y = -60; ccsSocGo.splice(i, 1); }
    }
  }
  function ccsSocStart(lvl = 1) {
    if (ccsSoc || !fo || (typeof ccsPK != "undefined" && ccsPK)) return;
    let LV = CCS_SOC_LV[lvl] ?? CCS_SOC_LV[1];
    let d = Le[0], L = ccsLife(), pl2 = [], sideline = [];
    ccsSocGo.splice(0).forEach((q) => (q.rig.root.visible = !1));
    let mk = (color, sc, name, team) => {
      let rig = ccsSocRig(color, sc); rig.root.visible = !0; Io(rig, "none");
      return { rig, pos: new H(), dir: 0, spd: 0, team, temp: 1, name };
    };
    // เพื่อนที่เดินตามอยู่ไปนั่งเชียร์ข้างสนาม · ทีมเราได้ลูกเชาครีม 1 ตัว
    Pr.forEach((t, n) => { ccsCompMode(n) !== "h" && sideline.push(t); });
    let mate = mk("cream", 0.42, "ลูกเชาครีม", 0);
    ((mate.max = 5.6), (mate.lv = CCS_SOC_MATE));
    pl2.push(mate);
    LV.foes.forEach(([nm, col, sc, sp]) => { let f = mk(col, sc, nm, 1); ((f.max = sp), (f.lv = LV), pl2.push(f)); });
    pl2.forEach((p) => {
      p.ring = ccsSocRing(p.team ? 0xff4040 : 0x3f8cff);
      K.add(p.ring);
      p.kcd = 0;
      p.rt = 0;
    });
    sideline.forEach((t, k) => {
      (t.pos.set(xt.x - 6 + k * 1.4, 0, xt.z + ccsZH + 1.2), (t.fun = { k: "stay", t: 0, dur: 1e9, yw: Math.PI }), ccsCompPose(t.rig, "sit", 9));
    });
    let me = { rig: d.rig, pos: d.pos, team: 0, me: 1, ring: ccsSocRing(0x3f8cff) };
    K.add(me.ring);
    ccsSoc = { pl: [me, ...pl2], side: sideline, t: 0, dur: 120, sc: [0, 0], ph: "ko", kt: 0, lvl, LV, boost: z.socBoost ?? null, e0: z.energy ?? 0 };
    z.socBoost = null; // v285: ของบำรุงจากซุ้มพี่บอล ใช้ได้แมตช์เดียว
    ((fo.score = [0, 0]), P4());
    ccsSocKick();
    ccsChip7("soccer");
    (ke("pop"), ccsWhistle?.("goal"), De(`⚽ แมตช์ 2v2 ระดับ${LV.n} ${LV.ic} เริ่ม! ทีมเชาเชา 🔵 (น้อง + ${mate.name}) ยิงประตูฝั่ง ➡ · 2 นาที หรือใครได้ 3 ประตูก่อนชนะ · วิ่งชนบอลเลี้ยงได้ กดปุ่มทำเพื่อเตะ${ccsSoc?.boost ? ` · ⚡ ${ccsFBBoostTxt(ccsSoc.boost)}` : ""}`, 5200));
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
    ccsCrowdCheer(2.4, r); // v285: กองเชียร์
  }
  function ccsSocAI(p, dt) {
    let S = ccsSoc, b = fo.ball.pos, s = p.team ? -1 : 1, P = p.lv ?? CCS_SOC_MATE, me = Le[0],
      gA = new H(xt.x + s * (Yc + 0.5), 0, xt.z), gO = new H(xt.x - s * (Yc + 0.5), 0, xt.z);
    let mates = S.pl.filter((q) => q.team === p.team), chase = mates.reduce((a, q) => (q.pos.distanceTo(b) < a.pos.distanceTo(b) ? q : a), mates[0]);
    let tg, run = p.max, roleKeep = P.keeper && p.team === 1 && chase !== p && b.distanceTo(gO) > 3.2;
    // ไม่แย่งบอล: ถ้าน้องคุมบอลอยู่ (ใกล้บอลกว่า 1.3) ระดับง่ายจะยืนรอห่าง ๆ
    let meHas = me.pos.distanceTo(b) < 1.3 && fo.ball.y < 0.4;
    if (S.ph !== "play") tg = p.pos.clone();
    else if (roleKeep) {
      // ผู้รักษาประตู: ยืนบนเส้นประตูของตัวเอง ขยับตามแนวบอล (ระดับยากขยับไว/ออกมาปิดมุม)
      let k = P.keeper > 1 ? 0.9 : 0.6, gz = xt.z + Math.max(-1.7, Math.min(1.7, (b.z - xt.z) * 0.45)),
        out = P.keeper > 1 ? Math.min(2.2, Math.max(0.8, 6 - b.distanceTo(gO) * 0.25)) : 0.9;
      tg = new H(gO.x + s * out, 0, gz);
      run *= k + 0.4;
      // บอลเข้าใกล้ประตูมาก → พุ่งไปเคลียร์
      b.distanceTo(gO) < (P.keeper > 1 ? 5.5 : 4) && (tg = b.clone());
    } else if (chase === p || (p.team === 1 && p.pos.distanceTo(b) < 3)) {
      if (!P.tackle && meHas && p.team === 1) {
        tg = b.clone().add(p.pos.clone().sub(b).setY(0).normalize().multiplyScalar(1.8));
        run *= 0.6;
      } else {
        let aimG = gA.clone();
        // เล็งมุม: เลือกเสาฝั่งที่ไกลจากผู้รักษาประตูฝ่ายตรงข้าม
        if (P.corner) {
          let gk = S.pl.filter((q) => q.team !== p.team).reduce((a, q) => (q.pos.distanceTo(gA) < a.pos.distanceTo(gA) ? q : a));
          aimG.z += (gk.pos.z > xt.z ? -1 : 1) * 1.35;
        }
        let u = aimG.clone().sub(b).setY(0).normalize(), behind = b.clone().addScaledVector(u, -0.75), rel = p.pos.clone().sub(b),
          ahead = rel.dot(u) > -0.25;
        if (ahead) {
          let perp = new H(-u.z, 0, u.x), sg = Math.sign(rel.dot(perp)) || 1;
          tg = b.clone().addScaledVector(u, -1).addScaledVector(perp, sg * 1.1);
        } else tg = p.pos.distanceTo(behind) < 0.5 ? b.clone().addScaledVector(u, 1.5) : behind;
        if ((p.kcd -= dt) < 0 && !ahead && p.pos.distanceTo(b) < 0.95 && fo.ball.y < 0.3) {
          let dg = b.distanceTo(gA), shoot = dg < P.range, ku = u.clone();
          // ส่งบอล: เพื่อนร่วมทีมอยู่ใกล้ประตูกว่าและไม่มีใครประกบ
          if (P.pass && !shoot) {
            let fr = mates.find((q) => q !== p && q.pos.distanceTo(gA) < dg - 3 && S.pl.every((o) => o.team === p.team || o.pos.distanceTo(q.pos) > 2.2));
            fr && (ku = fr.pos.clone().addScaledVector(gA.clone().sub(fr.pos).setY(0).normalize(), 1.2).sub(b).setY(0).normalize());
          }
          let pw = (shoot ? 8.5 + Math.random() * 2 : 5.5) * P.pw, nz = (Math.random() - 0.5) * 1.6 * P.noise;
          fo.ball.vel.x = ku.x * pw + nz * Math.abs(ku.z);
          fo.ball.vel.z = ku.z * pw + nz * (shoot ? 1.4 : 1);
          fo.ball.vy = shoot ? (1.2 + Math.random() * 1.6) * (P.corner ? 0.8 : 1) : 0.6;
          p.kcd = P.kcd[0] + Math.random() * (P.kcd[1] - P.kcd[0]);
          p.rig && (p.rig.ccsHit = { k: "kick", t: 0.45, d: 0.45, side: 1 });
          ke("pop");
        }
      }
    } else {
      tg = gO.clone().lerp(b, p.team ? 0.42 : 0.5);
      tg.z += (p.team ? -1 : 1) * 1.2;
      run *= 0.8;
    }
    // คิดช้า: ระดับง่ายเปลี่ยนเป้าหมายทุก ๆ react วินาที
    if (P.react > 0) {
      ((p.rt -= dt) <= 0 || !p.tg) ? ((p.rt = P.react), (p.tg = tg.clone())) : (tg = p.tg);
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
    ccsSocGo.length && ccsSocLeave(dt);
    if (!S) return;
    let d = Le[0];
    ccsCrowdTick(dt); // v285: กองเชียร์
    if (S.ph === "cer") return ccsSocCeremony(S, dt);
    S.boost?.stam && (z.energy = Math.max(z.energy ?? 0, S.e0 ?? 0)); // v285: กล้วยพลังงาน → พลังไม่ลดทั้งแมตช์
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
      pw = 10.5 * (ccsSetOn("striker") ? 1.3 : 1) * (S.boost?.kick ? 1.3 : 1) * (1 + 0.03 * ccsPw7("stam")); // v285: สตั๊ดอุ้งเท้า เตะแรงขึ้น
    ((b.vel.x = (ux / ul) * pw), (b.vel.z = (uz / ul) * pw), (b.vy = 1.4 + Math.random()), (b.spin = 0));
    (d.rig.ccsHit = { k: "kick", t: 0.45, d: 0.45, side: 1 }), ke("pop");
  }
  // v285: จบเกม → เป่านกหวีด นักเตะทั้ง 2 ทีมมาเข้าแถวกลางสนาม หันหน้าเข้าหากันแล้วโค้งคำนับ (ไม่ว่าแพ้ชนะ) แล้วคู่แข่งค่อย ๆ จางหายไป
  function ccsSocCleanup(S) {
    document.getElementById("socHud")?.remove();
    for (let p of S.pl) {
      K.remove(p.ring);
      p.temp && !p.go && ((p.rig.root.visible = !1), (p.rig.root.position.y = -60));
      p.comp && (p.comp.fun = null);
    }
    for (let t of S.side) t.fun?.k === "stay" && (t.fun = null);
  }
  function ccsSocEnd(quit) {
    let S = ccsSoc;
    if (!S || S.ph === "cer") return;
    if (quit) return void ((ccsSoc = null), ccsSocCleanup(S), ccsCrowdTick(0), De("⚽ ออกจากสนาม ยกเลิกแมตช์แล้ว", 2000));
    ((S.ph = "cer"), (S.ct = 0), (S.boost = null));
    setTimeout(() => ccsCrowdCheer(4, -1), 1400); // จบเกม ปรบมือให้ผู้ชนะ (ทั้งสนาม)
    // ตำแหน่งเข้าแถว: ทีมเราฝั่งซ้ายเส้นกลาง ทีมเมืองฝั่งขวา หันหน้าเข้าหากัน
    let ours = S.pl.filter((p) => p.team === 0), theirs = S.pl.filter((p) => p.team === 1);
    ours.forEach((p, i) => (p.cer = { x: xt.x - 1.25, z: xt.z + (i - (ours.length - 1) / 2) * 1.6, dir: Math.PI / 2 }));
    theirs.forEach((p, i) => (p.cer = { x: xt.x + 1.25, z: xt.z + (i - (theirs.length - 1) / 2) * 1.6, dir: -Math.PI / 2 }));
    fo?.ball && (fo.ball.vel.set(0, 0, 0), (fo.ball.vy = 0), fo.ball.pos.set(xt.x, fo.ball.pos.y, xt.z + 3.6)); // เก็บบอลออกจากแถว
    let L = ccsLife(), [a, b] = S.sc, w = a > b, dr = a === b, LV = S.LV ?? CCS_SOC_LV[1], m = w ? LV.pay : dr ? Math.round(LV.pay * 0.4) : 20;
    (L.soc.lv ??= {})[LV.id] ??= { w: 0, d: 0, l: 0 };
    (w ? L.soc.lv[LV.id].w++ : dr ? L.soc.lv[LV.id].d++ : L.soc.lv[LV.id].l++);
    let king = w && LV.id === "hard" && !L.soc.king;
    king && ((L.soc.king = 1), setTimeout(() => (ke("heart"), De("👑 ได้ฉายา “เจ้าแห่งสนาม”! ชนะทีมเด็กเสี่ยวครั้งแรก", 5200)), 4600));
    (w ? L.soc.w++ : dr ? L.soc.d++ : L.soc.l++), (z.money += m), Ei(), Rs(w ? 30 : 15, Le[0]), ccsPay7("soccer", m);
    ccsDailyEv("soccer");
    (ccsWhistle?.("end"), ke(w ? "heart" : "coin"), ccsActPose(w || dr ? "happy" : "tilt", 3));
    w && (ccsSparkle(Le[0].pos, 24), typeof ccsSnapSoon == "function" && ccsSnapSoon(`⚽ ชนะฟุตบอล 2v2 ${a}:${b}`, 1));
    De(`⚽ จบเกมระดับ${LV.n} ${a} : ${b} · ${w ? "🏆 ทีมเชาเชาชนะ!" : dr ? "🤝 เสมอ!" : "😅 แพ้ไปนิดเดียว"} ได้ ${m}💰 · เข้าแถวทำความเคารพกันกลางสนาม 🤝`, 4200);
    _t(z);
  }
  // พิธีหลังเกม: เดินเข้าแถว (0–3 วิ) → โค้งคำนับ 2 ครั้ง (3–6 วิ) → คู่แข่งจางหาย (6–8 วิ)
  function ccsSocCeremony(S, dt) {
    let d = Le[0], t = (S.ct += dt);
    for (let p of S.pl) {
      let c = p.cer;
      if (!c) continue;
      let dx = c.x - p.pos.x, dz = c.z - p.pos.z, L = Math.hypot(dx, dz), sp = t < 3.2 && L > 0.05 ? Math.min(11, Math.max(2.5, L / Math.max(0.2, 3.2 - t))) : 0;
      t >= 3.2 && L > 0.05 && ((p.pos.x = c.x), (p.pos.z = c.z));
      sp > 0 && ((p.pos.x += (dx / L) * sp * dt), (p.pos.z += (dz / L) * sp * dt));
      p.dir = sp > 0 ? Math.atan2(dx, dz) : c.dir;
      p.spd = sp;
      if (p.me) {
        d.pos.set(p.pos.x, d.pos.y, p.pos.z);
        ((d.dir = p.dir), (d.spd = sp));
      } else p.rig.root.position.set(p.pos.x, 0, p.pos.z), Qi(p.rig, dt, sp, p.dir);
      p.ring.position.set(p.pos.x, 0.05, p.pos.z);
      // โค้งคำนับ (ท่า play bow ของน้องหมา) สองรอบ
      if (t >= 3.3 && !p.bow1) ((p.bow1 = 1), Io(p.rig, "stretch"));
      if (t >= 4.4 && !p.up1) ((p.up1 = 1), Io(p.rig, "none"));
      if (t >= 4.8 && !p.bow2) ((p.bow2 = 1), Io(p.rig, "stretch"));
      if (t >= 5.9 && !p.up2) ((p.up2 = 1), Io(p.rig, p.team === 0 ? "happy" : "sit"));
      p.ring.material.opacity = 0.6 * Math.max(0, Math.min(1, 6.6 - t));
    }
    t > 3.3 && !S.cerSaid && ((S.cerSaid = 1), ke("pop"), rt("🤝 ขอบคุณสำหรับเกมดี ๆ", d.pos.clone().setY(1.9), "big"));
    t > 5.9 && !S.cerClap && ((S.cerClap = 1), ke("heart"), ccsSparkle(new H(xt.x, 0, xt.z), 18), ccsCrowdCheer(2.6, -1));
    if (t >= 6.8) {   // ปล่อยให้น้องเดินได้เลย นักเตะทยอยวิ่งออกไปเอง
      let n = 0; for (const p of S.pl) if (p.temp) { p.go = 1; const s9 = p.team ? 1 : -1, x9 = xt.x + s9 * .7; ccsSocGo.push({ rig: p.rig, pos: p.pos.clone(), dir: p.cer?.dir ?? 0, spd: 0, t: 0, w: .25 + .55 * n++, path: [[x9, xt.z + 9], [x9, -58.2], [x9, -55.6], [xt.x + s9 * 26, -55.6]] }); }
    }
    if (t >= 6.8) ((ccsSoc = null), ccsSocCleanup(S), Io(d.rig, "none"), ccsCrowdTick(0));
  }
  // ---------- 🏮 ปฏิทินเทศกาล ----------
  var CCS_FEST = [
      { id: "newyear", ic: "🎆", n: "ปีใหม่", a: "12-31", b: "01-05", g: ["#141a4a", "#3d2a7d"], deco: "🎆", tok: "🎊", tn: "ประทัดนำโชค", say: "🎊 สวัสดีปีใหม่", d: "พลุคืน 31 ธ.ค. และ 1 ม.ค. · อวยพรปีใหม่ชาวเมือง" },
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
      <p class="note">ตามหา ${F.tok} ${F.tn} 5 ชิ้นที่ซ่อนอยู่ในเมืองทุกวัน (มีประกายสีทอง) · ${F.say} ชาวเมืองได้ของขวัญ · เก็บครบ 3 วันได้ฉาก ${F.ic} ที่ตู้สติกเกอร์ถาวร + 300💰</p>` : `<p class="note">ตอนนี้ยังไม่มีเทศกาล เทศกาลถัดไปดูได้ด้านล่าง (ตามวันที่จริง)</p>`}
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
      ((c.width = c.height = 128), (c.getContext("2d").font = "100px Mitr,sans-serif"), (c.getContext("2d").textAlign = "center"), c.getContext("2d").fillText(F.tok, 64, 104));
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
    ccsFestDeco && (ccsDisposeChristmas(ccsFestDeco), ccsFestDeco.g.parent?.remove(ccsFestDeco.g), ccsFestDeco.snow && K.remove(ccsFestDeco.snow), ccsFestDeco.extra?.forEach((o) => K.remove(o)), ccsFestDeco.sol && pt.includes(ccsFestDeco.sol) && pt.splice(pt.indexOf(ccsFestDeco.sol), 1));
    let g = new J(), D = { id: F.id, g, lights: [], fx: [] };
    // จุดตั้งของตกแต่งหลัก: สนามหญ้าโล่งระหว่างเมืองกับชายหาด (ทางเดินไปทะเล)
    let c = new H(-17, 0, 53.5);
    for (let q = 0; q < 12 && !ccsFree(c.x, c.z, 2.2); q++) c.x += 1.5;
    let add = (m, x, y, zq) => (m.position.set(c.x + x, y, c.z + zq), g.add(m), m);
    if (F.id === "xmas") {
      ccsBuildChristmasTree(D, c);
      ccsBuildChristmasSnow(D);
      D.artCenter=c.clone();
      ccsWinterProps(D);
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
    g.traverse((o) => o.isMesh && !o.userData.noFestivalShadow && (o.castShadow = !0));
    K.add(g);
    ccsFestDeco = D;
  }
  // v332: พลุชุดใหม่อยู่ใน 57m (ccsFW*) · ตรงนี้แค่จัดตารางยิง
  function ccsFireworkTick(dt) {
    typeof ccsFWShowTick == "function" && ccsFWShowTick(dt);
  }
  function ccsFireworkFx(dt) {}
  function ccsFestTick(dt, time) {
    let F = ccsFestNow();
    if (!F) {
      ccsFestDeco && (ccsDisposeChristmas(ccsFestDeco), ccsFestDeco.g.parent?.remove(ccsFestDeco.g), ccsFestDeco.snow && K.remove(ccsFestDeco.snow), ccsFestDeco.extra?.forEach((o) => K.remove(o)), ccsFestDeco.sol && pt.includes(ccsFestDeco.sol) && pt.splice(pt.indexOf(ccsFestDeco.sol), 1), (ccsFestDeco = null));
      ccsFestTok && (ccsFestTok.items.forEach((o) => K.remove(o.g)), (ccsFestTok = null));
      return;
    }
    ccsFestDeco?.id !== F.id && ccsFestDecoBuild(F);
    let s = ccsFestState(F);
    (!ccsFestTok || ccsFestTok.id !== F.id || ccsFestTok.day !== s.day) && ccsFestTokSpawn(F);
    let D = ccsFestDeco, out = !Se;
    D.g.visible = out;
    D.fx.forEach((f) => f(time));
    if (D.snow) ccsChristmasSnowTick(D, dt, time, out);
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
            De(fin ? `🏆 เก็บ${F.tn}ครบ 3 วัน! ได้ฉาก ${F.ic} ที่ตู้สติกเกอร์ถาวร และ ${Math.round(300 * mul)}💰` : `${F.ic} เก็บ${F.tn}ครบ 5 ชิ้นวันนี้! +${b}💰 (สะสม ${s.days}/3 วัน)`, 3800);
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
    typeof ccsRainLifeTick == "function" && ccsRainLifeTick(dt, time);   // v332: แอ่งน้ำ กบ หอยทาก ภารกิจหน้าฝน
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
    if (typeof ccsRainAct == "function" && ccsRainAct(d)) return !0;
    // v282: แข่ง 2v2 เลือกได้ที่ซุ้มพี่บอล (ข้างสนามกลาง) แทนกดบนสนาม
    return !1;
  }
  function ccsSocAct() {
    let S = ccsSoc, d = Le[0];
    if (!S) return !1;
    S.ph === "play" && fo.ball.pos.distanceTo(d.pos) < 1.75 && fo.ball.y < 0.6 ? nt("⚽ เตะ!", ccsSocKickMe) : nt("", null);
    return !0;
  }
