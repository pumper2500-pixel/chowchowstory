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
    "cc:Hat_Poop": "ฮู้ดอุนจิเกลียวสามชั้นยิ้มแป้น ใส่แล้วคนรอบตัวหัวเราะ (บางคนแอบอุดจมูกด้วย แต่ไม่มีกลิ่นจริงนะ)",
    "cc:Hat_Poop_Gold": "อุนจินางฟ้าสีทองมีปีก ผลงานชิ้นเอกที่สวรรค์ประทานให้ ตามความเชื่อว่าเหยียบแล้วโชคดี ใส่บนหัวยิ่งโชคดีกว่า",
    "cc:Hat_Poop_Pink": "อุนจิไอศกรีมสตรอว์เบอร์รีโรยเม็ดสี หน้าตาน่ากินมาก…แต่ขอร้องอย่ากิน",
  });
  var Mp_ = R;
  // ---------- ชิ้นส่วนร่วม ----------
  function ccs330Face(g, R0, at, kind, wink) {   // ตาเงา แก้มชมพู ยิ้ม · at(phi,theta,k) = จุดบนผิว
    let dark = ccs327M("poopEye", { color: 3809815, roughness: 0.2, clearcoat: 1 }, 1), wht = ccs327M("poopHi", { color: 16777215, emissive: 16777215, emissiveIntensity: 0.6, roughness: 0.1 }),
      blushM = ccs327M("poopBlush" + kind, { color: kind === "pink" ? 15562152 : 15702151, roughness: 0.8, transparent: !0, opacity: 0.85 }), mouthM = ccs327M("poopMouth", { color: 5576995, roughness: 0.6 }), tongue = ccs327M("poopTongue", { color: 15233152, roughness: 0.6 }),
      sp = ccs323Geo("poopEyeG", () => ccs327Sph(1, 16, 12)), face = (o, p) => (o.position.copy(p), o.lookAt(p.clone().multiplyScalar(2)), g.add(o), o);
    for (let s2 of [-1, 1]) {
      if (wink && s2 > 0) { let w = new Mp_(ccs323Geo("poopWink", () => new vt(1, 0.2, 6, 14, Math.PI)), dark); w.scale.setScalar(R0 * 0.06); face(w, at(s2 * 0.3, 0.6, 1.02)); }
      else { let e = new Mp_(sp, dark); e.scale.set(R0 * 0.07, R0 * 0.095, R0 * 0.04); face(e, at(s2 * 0.3, 0.6, 1.0)); let h = new Mp_(ccs323Geo("poopHiG", () => ccs327Sph(1, 8, 6)), wht); h.scale.setScalar(R0 * 0.024); face(h, at(s2 * 0.3 + 0.04, 0.56, 1.04)); }
      let b = new Mp_(sp, blushM); b.scale.set(R0 * 0.075, R0 * 0.045, R0 * 0.02); face(b, at(s2 * 0.52, 0.72, 1.01));
    }
    let sm = new Mp_(ccs323Geo("poopSmile", () => new vt(1, 0.22, 8, 20, Math.PI)), mouthM); sm.scale.setScalar(R0 * 0.08); face(sm, at(0, 0.72, 1.02)); sm.rotateZ(Math.PI);
    let tg = new Mp_(sp, tongue); tg.scale.set(R0 * 0.045, R0 * 0.03, R0 * 0.02); face(tg, at(0, 0.77, 1.02));
  }
  function ccs330Swirl(g, R0, mat, tiers, curlY) {   // ชั้นกลมซ้อน + ยอดม้วน
    let sph = ccs323Geo("poopTier", () => ccs327Sph(1, 40, 26)), list = [];
    tiers.forEach(([rw, rh, y]) => { let m = new Mp_(sph, mat); m.scale.set(rw * R0, rh * R0, rw * R0); m.position.y = y * R0; g.add(m); list.push(m); });
    let curl = [], top = tiers[tiers.length - 1], y0 = (curlY ?? top[2] + top[1] * 0.62) * R0, cr = top[0] * 0.3;
    for (let k = 0; k <= 20; k++) { let t = k / 20, an = t * Math.PI * 1.35; curl.push(new H(Math.sin(an) * R0 * cr * (1 - t * 0.5), y0 + R0 * top[0] * 0.48 * Math.sin(t * Math.PI * 0.6), Math.cos(an) * R0 * cr * (1 - t * 0.5) - R0 * 0.02)); }
    let cv = new Xi(curl), cg = new Yi(cv, 40, 1, 14, !1), P = cg.attributes.position, v = new H(), cp = new H();
    for (let j = 0; j < P.count; j++) { let t = Math.min(1, Math.floor(j / 15) / 40); cv.getPointAt(t, cp); v.fromBufferAttribute(P, j).sub(cp).setLength(R0 * top[0] * (0.45 - 0.31 * t)).add(cp); P.setXYZ(j, v.x, v.y, v.z); }
    cg.computeVertexNormals();
    g.add(new Mp_(cg, mat));
    return list;
  }
  function ccs330Bow(mat, s) {   // โบว์: ห่วงสองข้าง ปมกลาง ชายสองเส้น
    let b = new J();
    for (let s2 of [-1, 1]) {
      let lp = new Mp_(ccs323Geo("bowLoop", () => new vt(1, 0.32, 10, 24)), mat); (lp.scale.set(s * 1.0, s * 0.62, s * 0.55), (lp.position.x = s2 * s * 0.95), (lp.rotation.z = s2 * 0.25), b.add(lp));
      let tl = new Mp_(ccs323Geo("bowTail", () => { let q = new ee(0.5, 1.6, 0.12); q.translate(0, -0.8, 0); return q; }), mat); (tl.scale.setScalar(s), (tl.position.x = s2 * s * 0.25), (tl.rotation.z = s2 * 0.35), b.add(tl));
    }
    let kn = new Mp_(ccs323Geo("bowKnot", () => ccs327Sph(1, 12, 10)), mat); (kn.scale.set(s * 0.42, s * 0.5, s * 0.36), b.add(kn));
    return b;
  }
  // สายผูกใต้คาง (ตามขอบหน้า วัดจากหัวจริง) + โบว์ที่คาง
  function ccs330Tie(g, hm, mat, thick, bowMat, bowS, top) {
    let sc = hm.sc ?? 1, M = new Oe().multiplyMatrices(hm.Ms, g.matrixWorld), Mi = M.clone().invert(), ax = new H(1, 0, 0), dirs = [[-0.8, top], [-0.79, Math.min(top, 0.22)]];
    for (let k = 0; k <= 28; k++) { let a = Math.PI + (k / 28) * Math.PI; dirs.push([Math.cos(a) * CCS_FACE_OP[0] * 1.06, CCS_FACE_OP[2] + Math.sin(a) * CCS_FACE_OP[1] * 1.04]); }
    dirs.push([0.79, Math.min(top, 0.22)], [0.8, top]);
    let ds = dirs.map(([x, y]) => { let z = Math.sqrt(Math.max(0.02, 1 - x * x - y * y)) * (y < -0.2 ? 1 - 0.45 * Math.min(1, (-0.2 - y) / 0.6) : 1); return new H(x, y, z).normalize().applyAxisAngle(ax, -0.2); });
    let rr = ds.map((d) => hm.at(d) + 0.03 * sc), raw = rr.slice();
    for (let pass = 0; pass < 14; pass++) rr = rr.map((r, k) => (k === 0 || k === rr.length - 1 ? r : (rr[k - 1] + r * 2 + rr[k + 1]) / 4));
    rr = rr.map((r, k) => Math.max(r, raw[k] - 0.012 * sc));
    for (let pass = 0; pass < 4; pass++) rr = rr.map((r, k) => (k === 0 || k === rr.length - 1 ? r : (rr[k - 1] + r * 2 + rr[k + 1]) / 4));
    let pts = ds.map((d, k) => d.clone().multiplyScalar(rr[k]).add(hm.C).applyMatrix4(Mi));
    let st = new Mp_(new Yi(new Xi(pts, !1, "centripetal"), 96, thick * sc, 8, !1), mat); (st.userData.noSeat = 1), g.add(st);
    if (bowMat) {   // โบว์ใต้คาง (จุดล่างสุดของเส้น)
      let lowK = 0; pts.forEach((p, k) => p.y < pts[lowK].y && (lowK = k));
      let bw = ccs330Bow(bowMat, bowS * sc), dn = ds[lowK].clone().applyMatrix4(new Oe().extractRotation(Mi)).normalize();
      bw.position.copy(pts[lowK]).addScaledVector(dn, 0.012 * sc);
      bw.lookAt(bw.position.clone().add(new H(0, -0.35, 1).applyMatrix4(new Oe().extractRotation(Mi))));
      g.add(bw);
    }
  }
  // ---------- 1 คลาสสิก: ฮู้ดอุนจิคลุมทั้งหัว ยอดเกลียว หน้ายิ้มบนหน้าผาก ----------
  function ccs330HatClassic(i, n) {
    let brown = 8080938, g = ccs327AnimalHood(i, n, brown, 6174752, { th: CCS_HOOD_TH, rimW: 0.045, lin: 7029286 }), R0 = g.userData.R,
      mat = ccs327M("poopBr", { color: brown, roughness: 0.5, clearcoat: 0.45, clearcoatRoughness: 0.3 }, 1);
    g.children[0].material = mat;
    let tor = (r, t, y) => { let m = new Mp_(ccs323Geo("poopRing" + r + t, () => new vt(r, t, 14, 48)), mat); (m.rotation.x = Math.PI / 2), (m.scale.setScalar(R0)), (m.position.y = y * R0); g.add(m); };
    tor(0.33, 0.15, 1.0);
    ccs330Swirl(g, R0, mat, [[0.34, 0.28, 1.17], [0.22, 0.22, 1.4]]);
    ccs330Face(g, R0 * 1.25, (ph, th, k) => ccs327On(R0, ph * 0.9, 0.72 + (th - 0.6) * 0.8, k), "br");
    return ccs327Place(i, n, g, 0, 0, -0.2);
  }
  // ---------- 2 สีทอง: อุนจินางฟ้าบนก้อนเมฆ วงแหวน ปีก ผูกเชือกโบว์ ----------
  function ccs330HatGold(i, n) {
    let R0 = 0.4 * ccs323Sc(i), g = new J(),
      gold = ccs327M("poopGold", { color: 16105530, roughness: 0.24, metalness: 0.45, emissive: 5913088, emissiveIntensity: 0.4, clearcoat: 1, clearcoatRoughness: 0.08 }, 1),
      cloud = ccs327Plush(16774102, 16777215), wingM = ccs327Plush(16777215, 16777215);
    let lump = ccs323Geo("cloudLump", () => ccs330Lumpy(ccs327Sph(1, 18, 12), 0.05, 3));
    for (let k = 0; k < 14; k++) { let a = (k / 14) * Math.PI * 2, m = new Mp_(lump, cloud); m.scale.set(R0 * 0.22, R0 * 0.17, R0 * 0.2); m.position.set(Math.sin(a) * R0 * 0.7, R0 * (0.12 + 0.03 * Math.sin(k * 2.1)), Math.cos(a) * R0 * 0.7); m.userData.seat = 1; g.add(m); }
    let cap = new Mp_(ccs323Geo("cloudCap", () => ccs327Sph(1, 28, 16, 0, Math.PI * 2, 0, Math.PI / 2)), cloud); (cap.scale.set(R0 * 0.75, R0 * 0.28, R0 * 0.75), (cap.position.y = R0 * 0.12), (cap.userData.seat = 1), g.add(cap));
    let tiers = ccs330Swirl(g, R0, gold, [[0.5, 0.3, 0.42], [0.38, 0.26, 0.66], [0.25, 0.2, 0.86]]);
    let t0 = [0.5, 0.3, 0.42], front = (ph, th, k) => { let y = (0.42 + 0.3 * Math.cos(th)) * R0, x = Math.sin(ph) * 0.5 * R0 * Math.sin(th), z = Math.cos(ph) * 0.5 * R0 * Math.sin(th); return new H(x, y, z).multiplyScalar(1).addScaledVector(new H(x, 0, z).normalize(), R0 * 0.012 * ((k ?? 1) - 1) * 10); };
    ccs330Face(g, R0 * 0.62, (ph, th, k) => front(ph * 1.05, 1.25 + (th - 0.6) * 1.4, k), "gold");
    let halo = new Mp_(ccs323Geo("halo330", () => new vt(1, 0.09, 10, 40)), ccs327M("haloGold", { color: 16769126, emissive: 16762368, emissiveIntensity: 0.9, roughness: 0.3, metalness: 0.3 }, 1));
    (halo.scale.setScalar(R0 * 0.3), (halo.rotation.x = Math.PI / 2 - 0.15), (halo.position.y = R0 * 1.3), (halo.userData.noSeat = 1), g.add(halo));
    let feather = ccs323Geo("feather330", () => { let q = ccs327Sph(1, 16, 10); q.translate(0, 0.9, 0); return q; });
    for (let s2 of [-1, 1]) {
      let wg = new J();
      [[0.0, 1.0], [0.42, 0.85], [0.82, 0.7], [1.2, 0.55]].forEach(([a, l], k) => { let f = new Mp_(feather, wingM); f.scale.set(R0 * 0.15, R0 * 0.5 * l, R0 * 0.05); f.rotation.z = -s2 * (0.35 + a * 0.55); wg.add(f); });
      (wg.position.set(s2 * R0 * 0.72, R0 * 0.42, -R0 * 0.12), (wg.rotation.y = s2 * 0.35), g.add(wg));
      wg.traverse((o) => o.isMesh && (o.userData.noSeat = 1));
    }
    g.userData.post = (gg, hm) => ccs330Tie(gg, hm, ccs327M("goldCord", { color: 15255650, roughness: 0.45, metalness: 0.2 }, 1), 0.006, ccs327M("goldCord", { color: 15255650, roughness: 0.45, metalness: 0.2 }, 1), 0.035, 0.55);
    return ccs327Place(i, n, g, 0.06, -0.03, -0.12);
  }
  // ---------- 3 ชมพู: บอนเน็ตไอศกรีม เชอร์รี ลูกไม้ โบว์ ----------
  function ccs330HatPink(i, n) {
    let pink = 16037067, g = ccs327AnimalHood(i, n, pink, 16777215, { th: CCS_HOOD_TH, rimW: 0.05, lin: 16764125 }), R0 = g.userData.R,
      mat = ccs327M("poopPink", { color: pink, roughness: 0.5, clearcoat: 0.45, clearcoatRoughness: 0.3, sheen: 0.6, sheenColor: new ae(16777215) }, 1);
    g.children[0].material = mat;
    let tor = (r, t, y) => { let m = new Mp_(ccs323Geo("poopRing" + r + t, () => new vt(r, t, 14, 48)), mat); (m.rotation.x = Math.PI / 2), (m.scale.setScalar(R0)), (m.position.y = y * R0); g.add(m); return m; };
    tor(0.34, 0.16, 1.0);
    ccs330Swirl(g, R0, mat, [[0.36, 0.3, 1.17], [0.24, 0.24, 1.42]], 1.52);
    // ลูกไม้รอบหน้า
    let lace = ccs327M("lace330", { color: 16777215, roughness: 0.7, sheen: 1, sheenColor: new ae(16777215) }, 1), rim = ccs327OvalRim(CCS_FACE_OP, CCS_HOOD_TH, R0 * 1.04), pet = ccs323Geo("lacePet", () => ccs327Sph(1, 12, 8));
    for (let k = 0; k < rim.length - 1; k++) { let p = rim[k], m = new Mp_(pet, lace); m.scale.set(R0 * 0.07, R0 * 0.07, R0 * 0.022); m.position.copy(p); m.lookAt(p.clone().multiplyScalar(2).add(new H(0, 0, R0))); g.add(m); }
    // เม็ดสีโรยหน้า
    let cols = [11393254, 16770229, 16777215, 13151487, 10741235], rnd = (k) => { let x = Math.sin(k * 91.7) * 43758.5; return x - Math.floor(x); }, sg = ccs323Geo("poopSpr", () => new re(1, 1, 4, 8));
    for (let k = 0, c = 0; c < 40 && k < 2000; k++) {
      let ph = rnd(k) * Math.PI * 2, th = rnd(k + 3) * 1.15, p = ccs327On(R0, ph, th, 1.02);
      if (Math.cos(ph) > 0.55 && th > 0.4) continue;   // เว้นหน้า
      let m = new Mp_(sg, ccs327M("spr" + cols[c % 5], { color: cols[c % 5], roughness: 0.4 })); m.scale.setScalar(R0 * 0.013); m.position.copy(p); m.quaternion.setFromUnitVectors(new H(0, 1, 0), new H(rnd(k + 5) - 0.5, rnd(k + 7) - 0.5, rnd(k + 9) - 0.5).normalize().cross(p.clone().normalize()).normalize()); g.add(m); c++;
    }
    // เชอร์รีบนยอด
    let ch = new Mp_(ccs323Geo("cherry330", () => ccs327Sph(1, 20, 14)), ccs327M("cherry330", { color: 13505588, roughness: 0.15, clearcoat: 1, clearcoatRoughness: 0.05 }, 1));
    (ch.scale.setScalar(R0 * 0.12), ch.position.set(R0 * 0.06, R0 * 1.78, R0 * 0.05), g.add(ch));
    let stem = new Mp_(new Yi(new Xi([new H(R0 * 0.06, R0 * 1.88, R0 * 0.05), new H(R0 * 0.1, R0 * 2.0, R0 * 0.02), new H(R0 * 0.18, R0 * 2.06, -R0 * 0.02)]), 10, R0 * 0.012, 6, !1), ccs327M("stem330", { color: 4881448, roughness: 0.6 }));
    g.add(stem);
    // โบว์ข้างหัว
    let bowM = ccs327M("bowCream330", { color: 16771275, roughness: 0.55, sheen: 1, sheenColor: new ae(16777215) }, 1), bw = ccs330Bow(bowM, R0 * 0.11);
    (bw.position.copy(ccs327On(R0, 0.95, 0.55, 1.08)), bw.lookAt(bw.position.clone().multiplyScalar(2)), g.add(bw));
    // ริบบิ้นผูกใต้คาง + โบว์ชมพู
    let rib = ccs327M("ribbon330", { color: 15372451, roughness: 0.5, sheen: 1, sheenColor: new ae(16777215) }, 1), chin = new H(0, -R0 * 0.9, R0 * 0.38);
    for (let s2 of [-1, 1]) g.add(new Mp_(new Yi(new Xi([new H(s2 * R0 * 0.72, -R0 * 0.45, R0 * 0.32), new H(s2 * R0 * 0.42, -R0 * 0.82, R0 * 0.42), chin.clone().add(new H(s2 * R0 * 0.05, 0, 0))]), 16, R0 * 0.022, 6, !1), rib));
    let cb = ccs330Bow(rib, R0 * 0.1); (cb.position.copy(chin).add(new H(0, -R0 * 0.02, R0 * 0.03)), (cb.rotation.x = -0.3), g.add(cb));
    ccs330Face(g, R0 * 1.25, (ph, th, k) => ccs327On(R0, ph * 0.9, 0.72 + (th - 0.6) * 0.8, k), "pink", !0);
    return ccs327Place(i, n, g, 0, 0, -0.2);
  }
  if (typeof CCS_HAT327 != "undefined") {
    CCS_HAT327.Hat_Poop = ccs330HatClassic;
    CCS_HAT327.Hat_Poop_Gold = ccs330HatGold;
    CCS_HAT327.Hat_Poop_Pink = ccs330HatPink;
    Object.assign(CCS_HAT327_FIT, { Hat_Poop: ["c", 0.04], Hat_Poop_Gold: ["s", 0.03], Hat_Poop_Pink: ["c", 0.04] });
    Object.assign(CCS_HAT327_HOOD, { Hat_Poop: 1, Hat_Poop_Pink: 1 });
  }

  // ===== v330: อึของน้องสุ่มวน 4 แบบ สีธรรมชาติ ไม่มีหน้า (ตามภาพแบบ) =====
  //   1 เกลียวคลาสสิก · 2 ก้อนยาวเรียงชั้น · 3 ก้อนกลมเล็ก · 4 กองนุ่มสองชั้น — ไม่ซ้ำแบบเดิมติดกัน · ขนาดรวมเท่าเดิม (กว้าง ~0.26)
  var CCS_POOP_KINDS = ["classic", "log", "nuggets", "mound"], ccsPoopLast = -1;
  function ccs330PoopMat(k) {
    return ccs327M("poopNat" + k, { color: [7295525, 6834719, 6177311, 7558182][k], roughness: 0.62, clearcoat: 0.25, clearcoatRoughness: 0.45 }, 1);
  }
  function ccs330Lumpy(geo, amp, seed) {   // ผิวเป็นก้อนนุ่ม ๆ ไม่เรียบเนียนเกินไป
    let P = geo.attributes.position, v = new H();
    for (let k = 0; k < P.count; k++) { v.fromBufferAttribute(P, k); let n = Math.sin(v.x * 37 + seed) * Math.sin(v.y * 41 + seed * 1.7) * Math.sin(v.z * 33 + seed * 2.3); v.multiplyScalar(1 + amp * n); P.setXYZ(k, v.x, v.y, v.z); }
    geo.computeVertexNormals();
    return geo;
  }
  // v336: โมเดลอึ 4 แบบจากไฟล์ GLB ที่ส่งมา (classic · log · nuggets · mound) โหลดล่วงหน้า · ยังโหลดไม่เสร็จใช้แบบเดิมไปก่อน
  var ccsPoopGLB = {}, ccsPoopReq = null;
  function ccsPoopLoad() {
    if (ccsPoopReq || typeof Po != "function") return;
    ccsPoopReq = Promise.all(CCS_POOP_KINDS.map((k) => Po(`/farm/poop/poop_${k}.glb`).then((gl) => {
      let s = gl.scene;
      s.traverse((m) => m.isMesh && ((m.castShadow = !0), (m.receiveShadow = !0)));
      s.updateMatrixWorld(!0);
      let b = new mt().setFromObject(s), sz = b.getSize(new H()), sc = 0.27 / Math.max(0.01, sz.x, sz.z);   // กว้างเท่าอึแบบเดิม ~27 ซม.
      s.scale.setScalar(sc);
      s.position.set((-(b.min.x + b.max.x) / 2) * sc, -b.min.y * sc, (-(b.min.z + b.max.z) / 2) * sc);
      let w = new J();
      w.add(s);
      ccsPoopGLB[k] = w;
    }).catch((e) => console.warn("poop glb", k, e))));
  }
  setTimeout(ccsPoopLoad, 3000);
  function ccs330PoopModel(kind) {
    let k = kind != null ? CCS_POOP_KINDS.indexOf(kind) : -1;
    if (k < 0) { do k = Math.floor(Math.random() * 4); while (k === ccsPoopLast); ccsPoopLast = k; }
    ccsPoopLoad();
    let G = ccsPoopGLB[CCS_POOP_KINDS[k]];
    if (G) { let o = G.clone(!0); o.rotation.y = Math.random() * Math.PI * 2; return o; }
    let g = new J(), m = ccs330PoopMat(k), add = (geo, x, y, z, sx, sy, sz, ry = 0, rz = 0) => { let o = new Mp_(geo, m); (o.position.set(x, y, z), o.scale.set(sx, sy, sz), (o.rotation.y = ry), (o.rotation.z = rz), (o.castShadow = !0), g.add(o)); return o; },
      sph = (seed) => ccs323Geo("poopNatS" + seed, () => ccs330Lumpy(ccs327Sph(1, 22, 16), 0.035, seed));
    if (k === 0) {   // เกลียวคลาสสิก: 3 ชั้นกลมซ้อน + ยอดม้วน
      [[0.13, 0.07, 0.065], [0.1, 0.06, 0.16], [0.068, 0.05, 0.235]].forEach(([rw, rh, y], j) => add(sph(j + 1), 0, y, 0, rw, rh, rw));
      let curl = [];
      for (let j = 0; j <= 14; j++) { let t = j / 14, an = t * Math.PI * 1.3; curl.push(new H(Math.sin(an) * 0.022 * (1 - t * 0.5), 0.255 + 0.05 * Math.sin(t * Math.PI * 0.6), Math.cos(an) * 0.022 * (1 - t * 0.5))); }
      let cv = new Xi(curl), cg = new Yi(cv, 24, 1, 10, !1), P = cg.attributes.position, v = new H(), cp = new H();
      for (let j = 0; j < P.count; j++) { let t = Math.min(1, Math.floor(j / 11) / 24); cv.getPointAt(t, cp); v.fromBufferAttribute(P, j).sub(cp).setLength(0.032 - 0.022 * t).add(cp); P.setXYZ(j, v.x, v.y, v.z); }
      cg.computeVertexNormals();
      add(cg, 0, 0, 0, 1, 1, 1);
    } else if (k === 1) {   // ก้อนยาวเรียงชั้น: 3 ท่อนคอดเป็นปล้อง ปลายมน วางไขว้กัน
      let log = (seed) => ccs323Geo("poopLog" + seed, () => {
        let pts = [];
        for (let j = 0; j <= 10; j++) { let t = j / 10; pts.push(new H((t - 0.5) * 0.24, 0, Math.sin(t * Math.PI + seed) * 0.014)); }
        let cv = new Xi(pts), geo = new Yi(cv, 48, 1, 12, !1), P = geo.attributes.position, v = new H(), cp = new H();
        for (let j = 0; j < P.count; j++) { let t = Math.min(1, Math.floor(j / 13) / 48); cv.getPointAt(t, cp); let r = 0.046 * Math.pow(Math.sin(Math.PI * Math.min(1, Math.max(0, t * 1.02 - 0.01))), 0.45) * (0.88 + 0.12 * Math.cos(t * Math.PI * 2 * 3.5)); v.fromBufferAttribute(P, j).sub(cp).setLength(Math.max(0.004, r)).add(cp); P.setXYZ(j, v.x, v.y, v.z); }
        geo.computeVertexNormals();
        return geo;
      });
      add(log(0), -0.02, 0.04, 0.03, 1, 1, 1, 0.5, 0.05);
      add(log(1.3), 0.035, 0.04, -0.035, 0.9, 0.95, 0.95, -0.7, -0.04);
      add(log(2.1), 0.0, 0.1, 0.0, 0.85, 0.9, 0.9, 1.9, 0.14);
    } else if (k === 2) {   // ก้อนกลมเล็ก 5 ก้อน
      [[0, 0.033, 0, 0.042], [0.06, 0.03, 0.03, 0.036], [-0.058, 0.03, 0.035, 0.038], [0.035, 0.03, -0.055, 0.035], [-0.04, 0.028, -0.05, 0.033], [0.005, 0.085, 0.0, 0.034]].forEach(([x, y, z, r], j) => add(sph(j + 4), x * 1.25, y * 1.25, z * 1.25, r * 1.3, r * 1.15, r * 1.25));
    } else {   // กองนุ่มสองชั้น: ฐานกว้างเตี้ย ยอดนุ่มป่อง
      add(sph(11), 0, 0.045, 0, 0.14, 0.06, 0.135);
      add(sph(12), 0, 0.11, 0.004, 0.095, 0.055, 0.09);
      let tip = add(ccs323Geo("poopMoundTip", () => { let q = new yt(1, 1.5, 18); q.translate(0, 0.75, 0); return ccs330Lumpy(q, 0.03, 5); }), 0.004, 0.14, 0.006, 0.05, 0.05, 0.05);
      tip.rotation.z = -0.35;
      add(sph(13), 0.004, 0.15, 0.006, 0.05, 0.035, 0.05);
    }
    g.rotation.y = Math.random() * Math.PI * 2;
    return g;
  }
