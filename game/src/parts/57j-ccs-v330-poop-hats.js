  // v330: หมวกอุนจิ 3 แบบ (คลาสสิก · ทอง · ชมพูพาสเทล) ตามภาพแบบ — วิปครีมเกลียว 3 ชั้น หน้ายิ้ม แก้มชมพู สายรัดคาง
  if (typeof KE != "undefined") KE.push(["Hat_Poop", "หมวกอุนจิคลาสสิก", "💩", 120], ["Hat_Poop_Gold", "หมวกอุนจิสีทอง", "💩", 260], ["Hat_Poop_Pink", "หมวกอุนจิชมพูพาสเทล", "💩", 180]);
  var CCS_POOP330 = {
    "cc:Hat_Poop": ["v7_hat_poop", "หมวกอุนจิคลาสสิก"],
    "cc:Hat_Poop_Gold": ["v7_hat_poop_gold", "หมวกอุนจิสีทอง"],
    "cc:Hat_Poop_Pink": ["v7_hat_poop_pink", "หมวกอุนจิชมพูพาสเทล"],
  };
  if (typeof CCS_ICON327 != "undefined") for (let k in CCS_POOP330) CCS_ICON327[k] = CCS_POOP330[k];
  if (typeof CCS_NAME_PIC != "undefined") for (let k in CCS_POOP330) CCS_NAME_PIC[CCS_POOP330[k][1]] = CCS_POOP330[k][0];
  if (typeof CCS_STAT327 != "undefined") Object.assign(CCS_STAT327, { "cc:Hat_Poop": { charm: 2, nose: 1 }, "cc:Hat_Poop_Gold": { luck: 3, charm: 2 }, "cc:Hat_Poop_Pink": { charm: 3, stam: 1 } });
  if (typeof CCS_DESC != "undefined") Object.assign(CCS_DESC, {
    "cc:Hat_Poop": "หมวกอุนจิสีน้ำตาลเกลียว 3 ชั้น หน้ายิ้มแก้มชมพู สายรัดคางหนัง ใส่แล้วทุกคนยิ้มตาม",
    "cc:Hat_Poop_Gold": "หมวกอุนจิสีทองเงาวิบวับ มีประกายดาว ของหายากนำโชค",
    "cc:Hat_Poop_Pink": "หมวกอุนจิชมพูพาสเทลโรยเม็ดสีเหมือนไอศกรีม หน้ายิ้มน่ารัก",
  });
  var Mp_ = R;
  function ccs330Poop(i, n, kind) {
    let R0 = 0.4 * ccs323Sc(i), g = new J(), lo = ccs323Lo(),
      mat = kind === "gold" ? ccs327M("poopGold", { color: 16105530, roughness: 0.24, metalness: 0.45, emissive: 5913088, emissiveIntensity: 0.4, clearcoat: 1, clearcoatRoughness: 0.08 }, 1)
        : kind === "pink" ? ccs327M("poopPink", { color: 16168648, roughness: 0.5, clearcoat: 0.45, clearcoatRoughness: 0.3, sheen: 0.6, sheenColor: new ae(16777215) }, 1)
        : ccs327M("poopBr", { color: 8080938, roughness: 0.5, clearcoat: 0.45, clearcoatRoughness: 0.3 }, 1);
    // v330b: ทรงกลมป่องน่ารัก — 3 ชั้นกลมซ้อนกัน (ล่างใหญ่ บนเล็ก) ปลายยอดม้วนกลม ไม่เป็นเกลียวแบน
    let tiers = [[0.8, 0.46, 0.24], [0.62, 0.42, 0.64], [0.42, 0.36, 0.98]].map(([rw, rh, y]) => [rw * R0, rh * R0, y * R0]),
      sph = ccs323Geo("poopTier" + lo, () => ccs327Sph(1, lo ? 28 : 44, lo ? 18 : 28));
    tiers.forEach(([rw, rh, y], k) => { let m = new Mp_(sph, mat); (m.scale.set(rw, rh, rw), (m.position.y = y), k === 0 && (m.userData.seat = 1), g.add(m)); });
    let curl = [], ct = tiers[2];
    for (let k = 0; k <= 20; k++) { let t = k / 20, an = t * Math.PI * 1.35; curl.push(new H(Math.sin(an) * R0 * 0.12 * (1 - t * 0.5), ct[2] + ct[1] * 0.62 + R0 * 0.2 * Math.sin(t * Math.PI * 0.6), Math.cos(an) * R0 * 0.12 * (1 - t * 0.5) - R0 * 0.02)); }
    let cg = new Yi(new Xi(curl), 40, 1, 14, !1), CP = cg.attributes.position, cc = new Xi(curl), v2 = new H(), cp2 = new H();
    for (let j2 = 0; j2 < CP.count; j2++) { let t = Math.min(1, Math.floor(j2 / 15) / 40); cc.getPointAt(t, cp2); v2.fromBufferAttribute(CP, j2).sub(cp2).setLength(R0 * (0.19 - 0.13 * t)).add(cp2); CP.setXYZ(j2, v2.x, v2.y, v2.z); }
    cg.computeVertexNormals();
    g.add(new Mp_(cg, mat));
    let tipB = new Mp_(sph, mat); (tipB.scale.setScalar(R0 * 0.06), tipB.position.copy(curl[20]), g.add(tipB));
    // จุดผิวด้านหน้า (ทรงรีชั้นที่ยื่นออกมากที่สุด ณ x, y)
    let front = (x, y) => { let best = -1e9; for (let [rw, rh, cy] of tiers) { let k2 = 1 - (x / rw) ** 2 - ((y - cy) / rh) ** 2; k2 > 0 && (best = Math.max(best, rw * Math.sqrt(k2))); } return new H(x, y, best > -1e8 ? best : R0 * 0.9); };
    let P = { count: 0 };
    let dark = ccs327M("poopEye", { color: kind === "gold" ? 5384960 : 3809815, roughness: 0.2, clearcoat: 1 }, 1), wht = ccs327M("poopHi", { color: 16777215, emissive: 16777215, emissiveIntensity: 0.6, roughness: 0.1 }),
      blushM = ccs327M("poopBlush" + kind, { color: kind === "pink" ? 15562152 : 15702151, roughness: 0.8, transparent: !0, opacity: 0.85 }), mouthM = ccs327M("poopMouth", { color: 5576995, roughness: 0.6 }), tongue = ccs327M("poopTongue", { color: 15233152, roughness: 0.6 });
    for (let s2 of [-1, 1]) {
      let p = front(s2 * R0 * 0.22, R0 * 0.34), e = new Mp_(ccs323Geo("poopEyeG", () => ccs327Sph(1, 16, 12)), dark);
      (e.scale.set(R0 * 0.07, R0 * 0.1, R0 * 0.04), e.position.copy(p).add(new H(0, 0, -R0 * 0.008)), g.add(e));
      let h = new Mp_(ccs323Geo("poopHiG", () => ccs327Sph(1, 8, 6)), wht); (h.scale.setScalar(R0 * 0.022), h.position.copy(p).add(new H(R0 * 0.018, R0 * 0.03, R0 * 0.022)), g.add(h));
      let b = front(s2 * R0 * 0.42, R0 * 0.2), bl = new Mp_(ccs323Geo("poopEyeG", () => ccs327Sph(1, 16, 12)), blushM); (bl.scale.set(R0 * 0.07, R0 * 0.04, R0 * 0.02), bl.position.copy(b), bl.lookAt(b.clone().multiplyScalar(2).setY(b.y)), g.add(bl));
    }
    let mp = front(0, R0 * 0.18), sm = new Mp_(ccs323Geo("poopSmile", () => new vt(1, 0.22, 8, 20, Math.PI)), mouthM);
    (sm.scale.setScalar(R0 * 0.085), sm.position.copy(mp).add(new H(0, R0 * 0.03, -R0 * 0.01)), (sm.rotation.z = Math.PI), g.add(sm));
    let tg = new Mp_(ccs323Geo("poopEyeG", () => ccs327Sph(1, 16, 12)), tongue); (tg.scale.set(R0 * 0.045, R0 * 0.03, R0 * 0.02), tg.position.copy(mp).add(new H(0, -R0 * 0.035, R0 * 0.004)), g.add(tg));
    // ประกายดาว (คลาสสิก 1 · ทอง 3) และเม็ดสีโรยหน้า (ชมพู)
    let star = (p, s) => { let st = new J(), sm2 = ccs327M("poopStar", { color: 16767334, emissive: 16760576, emissiveIntensity: 0.9, roughness: 0.3 }); for (let a of [0, Math.PI / 2]) { let q = new Mp_(ccs323Geo("poopStarG", () => { let o = new Ps(1, 0); o.scale(0.28, 1, 0.12); return o; }), sm2); (q.rotation.z = a), st.add(q); } (st.scale.setScalar(R0 * s), st.position.copy(p), g.add(st)); };
    kind !== "pink" && star(front(R0 * 0.62, R0 * 0.1).add(new H(0, 0, R0 * 0.02)), 0.07);
    kind === "gold" && (star(new H(R0 * 0.75, R0 * 0.9, R0 * 0.3), 0.1), star(new H(-R0 * 0.55, R0 * 0.55, R0 * 0.75), 0.06));
    if (kind === "pink") {
      let cols = [11393254, 16770229, 16777215, 13151487, 10741235], rnd = (k) => { let x = Math.sin(k * 91.7) * 43758.5; return x - Math.floor(x); };
      let sg = ccs323Geo("poopSpr", () => new re(1, 1, 4, 8)), cnt = 0;
      for (let k = 0; cnt < (lo ? 26 : 46) && k < 4000; k++) {
        let [rw, rh, cy] = tiers[Math.floor(rnd(k + 1) * 3)], th = Math.acos(1 - 2 * rnd(k + 5) * 0.62), ph = rnd(k + 9) * Math.PI * 2;
        let nn = new H(Math.sin(th) * Math.sin(ph), Math.cos(th), Math.sin(th) * Math.cos(ph)), p = new H(nn.x * rw, cy + nn.y * rh, nn.z * rw);
        if (p.z > R0 * 0.45 && p.y < R0 * 0.45 && Math.abs(p.x) < R0 * 0.55) continue;   // เว้นหน้า
        let m = new Mp_(sg, ccs327M("spr" + cols[cnt % 5], { color: cols[cnt % 5], roughness: 0.4 }));
        nn.set(nn.x / rw, nn.y / rh, nn.z / rw).normalize();
        (m.scale.setScalar(R0 * 0.013), m.position.copy(p).addScaledVector(nn, R0 * 0.006), m.quaternion.setFromUnitVectors(new H(0, 1, 0), new H(rnd(k) - 0.5, rnd(k + 7) - 0.5, rnd(k + 11) - 0.5).normalize().cross(nn).normalize()), g.add(m), cnt++);
      }
    }
    g.userData.strapMat = kind === "gold" ? mat : ccs327Leather(kind === "pink" ? 15044520 : 7029286);
    g.userData.post = ccs330PoopStrap;
    return ccs327Place(i, n, g, 0.06, -0.03, -0.12);
  }
  // สายรัดคาง: จากข้างหมวกลงแนบแก้มไปใต้คาง (แนบผิวขนด้วยแผนที่หัว)
  function ccs330PoopStrap(g, hm) {
    let sc = hm.sc ?? 1, M = new Oe().multiplyMatrices(hm.Ms, g.matrixWorld), Mi = M.clone().invert(), pts = [];
    for (let k = 0; k <= 24; k++) {
      let u = k / 24, s2 = u < 0.5 ? -1 : 1, w = Math.abs(u - 0.5) * 2, ph = s2 * 1.12 * Math.pow(w, 0.6), th = 2.9 - 1.55 * Math.pow(w, 1.1);
      pts.push(new H(Math.sin(ph) * Math.sin(th), Math.cos(th), Math.cos(ph) * Math.sin(th)).multiplyScalar(0.4 * sc).add(hm.C).applyMatrix4(Mi));
    }
    let sg = new J(), st = new Mp_(new Yi(new Xi(pts), 64, 0.011 * sc, 8, !1), g.userData.strapMat);
    (st.userData.noSeat = 1), sg.add(st), g.add(sg);
    try { ccs327Conform(sg, hm, 0.4 * sc, 0.018 * sc); } catch (er) {}
  }
  if (typeof CCS_HAT327 != "undefined") {
    CCS_HAT327.Hat_Poop = (i, n) => ccs330Poop(i, n, "br");
    CCS_HAT327.Hat_Poop_Gold = (i, n) => ccs330Poop(i, n, "gold");
    CCS_HAT327.Hat_Poop_Pink = (i, n) => ccs330Poop(i, n, "pink");
    Object.assign(CCS_HAT327_FIT, { Hat_Poop: ["s", 0.03], Hat_Poop_Gold: ["s", 0.03], Hat_Poop_Pink: ["s", 0.03] });
  }
