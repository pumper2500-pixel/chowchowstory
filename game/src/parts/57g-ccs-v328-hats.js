  // ===== v328: หมวกล็อตแรก 13 ใบทำใหม่ให้เหมือนไอคอนใหม่ =====
  //   หมวกฟาง · หมวกไหมพรม · หมวกปาร์ตี้ · มงกุฎทอง · โบว์ชมพู · ไหมพรมน้ำตาล · ผ้าคาดหัวญี่ปุ่น
  //   กบบักเก็ต · ขนนกน้ำเงิน (ที่คาดผม) · แก๊ปต้นอ่อน · ฮู้ดจิ้งจอก · ฮู้ดโคอาล่า · ฮู้ดแมวดำ
  //   ฮู้ดสัตว์คลุมทั้งหัวและรอบหน้า ลงใต้คาง (เห็นตา จมูก ปากเต็มในช่องหน้า) · ทุกใบวัดจากหัวจริงด้วยระบบ v327
  var CCS_HOOD_TH = Math.PI * 0.92;   // ฮู้ดสัตว์: ปิดใต้คาง เป็นวงรอบหน้า
  function ccs328Knit(col, k) {   // ผ้าถักไหมพรม: ลายเปียถักนูน (normal map) + ลายสีตามร่อง
    let t = ccs327Tex("knitN", 128, 128, (g, w, h) => {
      let d = g.createImageData(w, h);
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        let u = (x / w) * 4, v = (y / h) * 6, cable = Math.sin((u % 1) * Math.PI * 2 + Math.sin(v * Math.PI * 2) * 1.2), rib = Math.sin(u * Math.PI * 8),
          o = (y * w + x) * 4;
        (d.data[o] = 128 + cable * 60 + rib * 25), (d.data[o + 1] = 128 + Math.cos(v * Math.PI * 4 + u * 3) * 50), (d.data[o + 2] = 255), (d.data[o + 3] = 255);
      }
      g.putImageData(d, 0, 0);
    }, [k ?? 3, k ?? 3]);
    return ccs327M("knit" + col + (k ?? 3), { color: col, roughness: 0.95, sheen: 0.8, sheenRoughness: 0.6, sheenColor: new ae(col).multiplyScalar(0.6), normalMap: t, normalScale: new me(0.9, 0.9) }, 1);
  }
  function ccs328Straw() {   // สานฟาง: ลายสานขัดสีทอง
    let t = ccs327Tex("strawT", 256, 256, (g, w, h) => {
      g.fillStyle = "#d9b866"; g.fillRect(0, 0, w, h);
      for (let y = 0; y < h; y += 8) for (let x = 0; x < w; x += 16) {
        let o = ((y / 8) % 2) * 8;
        g.fillStyle = (x / 16 + y / 8) % 2 ? "#c9a24e" : "#e8cc80"; g.fillRect(x + o, y, 14, 6);
        g.fillStyle = "rgba(120,80,20,.25)"; g.fillRect(x + o, y + 6, 14, 2);
      }
    }, [6, 6]);
    return ccs327M("straw8", { map: t, roughness: 0.85, sheen: 0.4, sheenColor: new ae(16773296) }, 1);
  }
  function ccs328Pompom(R, col) {   // ปอมปอมขนฟู: ก้อนกลม + ปอยขนรอบตัว (รวมเป็นชิ้นเดียว)
    let base = ccs323Geo("pomT", () => { let q = new we(1, 6, 5); q.scale(0.5, 1, 0.5); q.translate(0, 0.6, 0); return q; }), parts = [ccs327Sph(1, 14, 10)], M4 = new Oe(), q4 = new At(), up = new H(0, 1, 0), rnd = 0.37;
    for (let k = 0; k < 110; k++) {
      rnd = (rnd * 9301 + 49297) % 233280; let a = (rnd / 233280) * Math.PI * 2;
      rnd = (rnd * 9301 + 49297) % 233280; let c2 = (rnd / 233280) * 2 - 1, s2 = Math.sqrt(1 - c2 * c2), d = new H(Math.cos(a) * s2, c2, Math.sin(a) * s2);
      (q4.setFromUnitVectors(up, d), M4.compose(d.clone().multiplyScalar(0.62), q4, new H(0.6, 0.5, 0.6)), parts.push(base.clone().applyMatrix4(M4)));
    }
    let m = new RMesh_(ccs327Merge(parts), ccs327Plush(col));
    return (m.scale.setScalar(R), m);
  }
  function ccs328Beanie(i, n, col, pom) {   // หมวกไหมพรม: ทรงโดมลายเปีย + ขอบพับหนาลายริบ + ปอมปอม
    let R = 0.4 * ccs323Sc(i), g = new J(), lo = ccs323Lo();
    let dome = new RMesh_(ccs323Geo("bnD" + lo, () => { let q = ccs327Sph(1, lo ? 32 : 48, 20, 0, Math.PI * 2, 0, Math.PI * 0.52); q.scale(1, 1.08, 1); return q; }), ccs328Knit(col, 3));
    (dome.scale.setScalar(R * 1.0), g.add(dome));
    let cuff = new RMesh_(ccs323Geo("bnC" + lo, () => new re(1.04, 1.06, 0.3, lo ? 32 : 48, 1, !0)), ccs328Knit(new ae(col).multiplyScalar(0.92).getHex(), 8));
    (cuff.scale.setScalar(R), (cuff.position.y = -R * 0.02), (cuff.material.side = Ke), g.add(cuff));
    let roll = new RMesh_(ccs323Geo("bnR" + lo, () => new vt(1.05, 0.06, 8, lo ? 32 : 48)), ccs328Knit(col, 8));
    ((roll.rotation.x = Math.PI / 2), roll.scale.setScalar(R), (roll.position.y = R * 0.13), g.add(roll));
    let pp = ccs328Pompom(R * 0.2, pom);
    (pp.position.y = R * 1.16), g.add(pp);
    return ccs327Place(i, n, g, 0.06, -0.03, -0.32);
  }
  Object.assign(CCS_HAT327, {
    // หมวกฟาง: ปีกกว้างสานฟาง ทรงกระบอกมน คาดผ้าแดง
    straw(i, n) {
      let R = 0.4 * ccs323Sc(i), g = new J(), lo = ccs323Lo(), m = ccs328Straw();
      let hat = new RMesh_(ccs323Geo("strawH" + lo, () => ccs327Lathe([[0, 0.48], [0.4, 0.47], [0.62, 0.42], [0.7, 0.3], [0.72, 0.06], [0.76, 0.0], [1.15, -0.07], [1.3, -0.13], [1.32, -0.16], [1.28, -0.16], [1.12, -0.09], [0.76, -0.03], [0.7, 0.02]], lo ? 32 : 56)), m);
      (hat.material.side = Ke, hat.scale.setScalar(R * 0.92), (hat.userData.seat = 1), g.add(hat));
      let band = new RMesh_(ccs323Geo("strawB" + lo, () => new re(0.705, 0.725, 0.14, lo ? 32 : 56, 1, !0)), ccs327M("strawBand", { color: 12732974, roughness: 0.7, side: Ke }));
      (band.scale.setScalar(R * 0.92), (band.position.y = R * 0.92 * 0.12), g.add(band));
      return ccs327Place(i, n, g, 0.17, -0.03, -0.18);
    },
    beanie(i, n) { return ccs328Beanie(i, n, 6533535, 16316664); },          // ไหมพรมฟ้าอมเขียว ปอมขาว
    Hat_05(i, n) { return ccs328Beanie(i, n, 12224114, 14205583); },        // ไหมพรมน้ำตาลอ่อน ปอมครีม
    // หมวกปาร์ตี้: กรวยลายเกลียวพาสเทล ปอมทองบนยอด ขอบล่างมีระบาย
    party(i, n) {
      let R = 0.4 * ccs323Sc(i), g = new J(), lo = ccs323Lo(),
        t = ccs327Tex("partyT", 256, 256, (c, w, h) => {
          c.fillStyle = "#fdf6e8"; c.fillRect(0, 0, w, h);
          let cols = ["#f6a6b8", "#9fd6e6", "#f6d77a", "#b9e3a8"];
          for (let k = -8; k < 16; k++) { c.fillStyle = cols[(k + 16) % 4]; c.beginPath(); c.moveTo(k * 32, h); c.lineTo(k * 32 + 14, h); c.lineTo(k * 32 + 14 + 90, 0); c.lineTo(k * 32 + 90, 0); c.fill(); }
          c.fillStyle = "rgba(255,255,255,.8)"; for (let k = 0; k < 40; k++) c.fillRect(Math.random() * w, Math.random() * h, 3, 3);
        }),
        cone = new RMesh_(ccs323Geo("partyC" + lo, () => new yt(0.42, 1.25, lo ? 24 : 40, 1, !0)), ccs327M("partyM", { map: t, roughness: 0.55, side: Ke, clearcoat: 0.3 }, 1));
      (cone.scale.setScalar(R), (cone.position.y = R * 0.62), (cone.userData.seat = 1), g.add(cone));
      let pp = ccs328Pompom(R * 0.12, 15910220);
      (pp.position.y = R * 1.28), g.add(pp);
      let fr = new RMesh_(ccs323Geo("partyF", () => new vt(0.43, 0.035, 6, 32)), ccs327M("partyFr", { color: 16303064, roughness: 0.6 }));
      ((fr.rotation.x = Math.PI / 2), fr.scale.setScalar(R), (fr.position.y = R * 0.0), g.add(fr));
      return ccs327Place(i, n, g, 0.22, -0.02, -0.12);
    },
    // มงกุฎทอง: ห่วงทองแกะลาย หยักแหลม 8 ยอด ประดับพลอยแดง/ฟ้า/เขียว ไข่มุกบนยอด หมวกกำมะหยี่แดงด้านใน กางเขนบนยอด
    crown(i, n) {
      let R = 0.4 * ccs323Sc(i), g = new J(), lo = ccs323Lo(), au = ccs327M("gold8", { color: 15910705, roughness: 0.3, metalness: 0.45, emissive: 4007184, emissiveIntensity: 0.35, clearcoat: 0.6 }, 1),
        vel = ccs327M("velvet", { color: 9443372, roughness: 0.9, sheen: 1, sheenColor: new ae(14423100), sheenRoughness: 0.4 }, 1);
      let ring = new RMesh_(ccs323Geo("crR" + lo, () => new re(0.62, 0.6, 0.22, lo ? 32 : 56, 1, !0)), au);
      (ring.material.side = Ke, ring.scale.setScalar(R), (ring.userData.seat = 1), g.add(ring));
      let cap = new RMesh_(ccs323Geo("crV" + lo, () => { let q = ccs327Sph(0.6, lo ? 24 : 40, 14, 0, Math.PI * 2, 0, Math.PI / 2); q.scale(1, 0.8, 1); return q; }), vel);
      (cap.scale.setScalar(R), (cap.position.y = R * 0.08), g.add(cap));
      for (let k = 0; k < 8; k++) {
        let a = (k / 8) * Math.PI * 2, sp = new RMesh_(ccs323Geo("crS", () => { let q = new yt(0.11, 0.34, 4); q.scale(1, 1, 0.35); return q; }), au);
        (sp.scale.setScalar(R), sp.position.set(Math.sin(a) * R * 0.61, R * 0.27, Math.cos(a) * R * 0.61), (sp.rotation.y = a), g.add(sp));
        let pr = new RMesh_(ccs323Geo("crP", () => ccs327Sph(0.045, 10, 8)), ccs327M("pearl", { color: 16775408, roughness: 0.2, metalness: 0.1, clearcoat: 1 }, 1));
        (pr.scale.setScalar(R), pr.position.set(Math.sin(a) * R * 0.61, R * 0.46, Math.cos(a) * R * 0.61), g.add(pr));
        let gm = new RMesh_(ccs323Geo("jGem", () => new Ps(1, 0)), ccs327M("gem" + (k % 3), { color: [14423100, 3381759, 4251717][k % 3], roughness: 0.08, metalness: 0.2, clearcoat: 1 }, 1));
        (gm.scale.setScalar(R * 0.055), gm.position.set(Math.sin(a + 0.39) * R * 0.63, 0, Math.cos(a + 0.39) * R * 0.63), g.add(gm));
      }
      let orb = new RMesh_(ccs323Geo("crO", () => ccs327Sph(0.07, 14, 10)), au);
      (orb.scale.setScalar(R), (orb.position.y = R * 0.58), g.add(orb));
      for (let [w2, h2] of [[0.03, 0.2], [0.13, 0.03]]) { let cr = new RMesh_(new ee(w2 * R, h2 * R, 0.03 * R), au); cr.position.y = R * 0.72; g.add(cr); }
      return ccs327Place(i, n, g, 0.2, -0.03, -0.14);
    },
    // โบว์ชมพู: ผ้าซาตินสองปีกพับจีบ ปมกลางมีไข่มุก ชายผ้าห้อย — ติดข้างบนหัว
    ribbon(i, n) {
      let R = 0.4 * ccs323Sc(i), g = new J(), m = ccs327M("satinPink", { color: 16099546, roughness: 0.35, sheen: 1, sheenColor: new ae(16777215), sheenRoughness: 0.3, clearcoat: 0.4, side: Ke }, 1);
      for (let s2 of [-1, 1]) {
        let w = new RMesh_(ccs323Geo("bowW", () => { let q = ccs327Sph(1, 24, 16); q.scale(1, 0.62, 0.3); let P = q.attributes.position; for (let k = 0; k < P.count; k++) { let x = P.getX(k); P.setY(k, P.getY(k) * (0.55 + 0.45 * Math.abs(x))); P.setZ(k, P.getZ(k) + Math.sin(P.getY(k) * 9) * 0.03); } q.translate(1, 0, 0); return (q.computeVertexNormals(), q); }), m);
        (w.scale.setScalar(R * 0.3), (w.rotation.y = s2 > 0 ? 0 : Math.PI), (w.rotation.z = s2 * 0.15), g.add(w));
        let tl = new RMesh_(ccs323Geo("bowT", () => { let q = new ee(0.35, 1, 0.06); q.translate(0, -0.5, 0); return q; }), m);
        (tl.scale.setScalar(R * 0.28), tl.position.set(s2 * R * 0.05, -R * 0.03, -R * 0.02), (tl.rotation.z = s2 * 0.35), g.add(tl));
      }
      let knot = new RMesh_(ccs323Geo("bowK", () => { let q = ccs327Sph(1, 16, 12); q.scale(0.8, 1, 0.6); return q; }), m);
      (knot.scale.setScalar(R * 0.1), (knot.userData.seat = 1), g.add(knot));
      let pr = new RMesh_(ccs323Geo("bowP", () => ccs327Sph(1, 14, 10)), ccs327M("pearl", { color: 16775408, roughness: 0.2, metalness: 0.1, clearcoat: 1 }, 1));
      (pr.scale.setScalar(R * 0.07), (pr.position.z = R * 0.06), g.add(pr));
      g.position.copy(ccs327On(R, 0.55, 0.42, 1.0));
      let w2 = new J(); w2.add(g); (g.rotation.y = 0.5), (g.rotation.x = -0.4);
      return ccs327Place(i, n, w2, 0.04, -0.02, -0.18);
    },
    // ผ้าคาดหัวญี่ปุ่น (ฮาจิมากิ): ผ้าขาวพับคาดหน้าผาก วงกลมแดงกลางหน้า ปมผูกท้ายทอย ชายผ้าสองเส้นปลิว
    Hat_09(i, n) {
      let R = 0.4 * ccs323Sc(i), g = new J(), lo = ccs323Lo(),
        t = ccs327Tex("hachi", 512, 64, (c, w, h) => { c.fillStyle = "#fbfaf6"; c.fillRect(0, 0, w, h); c.fillStyle = "#d8262c"; c.beginPath(); c.arc(w * 0.25, h / 2, h * 0.36, 0, Math.PI * 2); c.fill(); c.fillStyle = "rgba(0,0,0,.06)"; for (let y = 0; y < h; y += 6) c.fillRect(0, y, w, 1); }),
        m = ccs327M("hachiM", { map: t, roughness: 0.85, side: Ke, sheen: 0.4, sheenColor: new ae(16777215) }, 1),
        band = new RMesh_(ccs323Geo("hachiB" + lo, () => { let q = new re(1, 1, 0.24, lo ? 40 : 64, 2, !0); let P = q.attributes.position; for (let k = 0; k < P.count; k++) { let a = Math.atan2(P.getX(k), P.getZ(k)); P.setX(k, P.getX(k) * (1 + 0.015 * Math.sin(a * 9))); } return (q.computeVertexNormals(), q); }), m);
      (band.scale.setScalar(R * 1.0), (band.position.y = R * 0.2), (band.rotation.y = -Math.PI / 2), g.add(band));
      let wm = ccs327M("hachiW", { color: 16514806, roughness: 0.85, side: Ke });
      let kn = new RMesh_(ccs323Geo("hachiK", () => ccs323Crumple(ccs327Sph(1, 12, 8), 0.12, 4, 2)), wm);
      (kn.scale.set(R * 0.1, R * 0.08, R * 0.08), kn.position.set(0, R * 0.2, -R * 1.02), g.add(kn));
      for (let s2 of [-1, 1]) {
        let tl = new RMesh_(ccs323Geo("hachiT", () => { let q = new Te(0.2, 1, 1, 6); q.translate(0, -0.5, 0); let P = q.attributes.position; for (let k = 0; k < P.count; k++) P.setZ(k, Math.sin(P.getY(k) * 4) * 0.08); return (q.computeVertexNormals(), q); }), wm);
        (tl.scale.setScalar(R * 0.45), tl.position.set(s2 * R * 0.06, R * 0.18, -R * 1.05), (tl.rotation.z = s2 * 0.5), (tl.rotation.x = 0.5), g.add(tl));
        ccs323AddSway(tl, i, 0.25, "x", s2);
      }
      return ccs327Place(i, n, g, 0.0, -0.02, -0.25);
    },
    // กบบักเก็ต: ผ้าสักหลาดเขียว ปีกลาด ตาโตบนยอด แก้มชมพู ยิ้ม · เชือกคล้องคางผูกโบว์ใต้คาง
    Hat_44(i, n) {
      let R = 0.4 * ccs323Sc(i), g = new J(), m = ccs327Plush(8569931), lo = ccs323Lo();
      let crown = new RMesh_(ccs323Geo("frogCr8" + lo, () => ccs327Lathe([[0.0, 0.66], [0.42, 0.64], [0.68, 0.52], [0.8, 0.3], [0.84, 0.06], [0.88, 0.0], [1.02, -0.12], [1.06, -0.17], [1.03, -0.19], [0.88, -0.05], [0.82, 0.0]], lo ? 28 : 48)), m);
      (crown.material.side = Ke, crown.scale.setScalar(R), (crown.userData.seat = 1), g.add(crown));
      let st = new RMesh_(ccs323Geo("frogSt8", () => new vt(1, 0.014, 6, 48)), ccs327M("frogSt", { color: 5733413, roughness: 0.9 }));
      ((st.rotation.x = Math.PI / 2), st.scale.setScalar(R * 0.98), (st.position.y = -R * 0.13), g.add(st));
      for (let s2 of [-1, 1]) {
        let bump = new RMesh_(ccs323Geo("frogB", () => ccs327Sph(1, 20, 14)), m);
        (bump.scale.setScalar(R * 0.25), bump.position.set(s2 * R * 0.34, R * 0.66, R * 0.3), g.add(bump));
        let e2 = ccs377Nap(R, 0.12, s2, 0x24331d, 1.7);
        (e2.position.set(s2 * R * 0.35, R * (0.66 - 0.25 * 0.30), R * (0.3 + 0.25 * 0.955)), (e2.rotation.x = 0.30), g.add(e2));
        let ck = new RMesh_(ccs323Geo("frogCk", () => ccs327Sph(1, 12, 8)), ccs327Plush(16099242));
        (ck.scale.set(R * 0.11, R * 0.065, R * 0.03), ck.position.set(s2 * R * 0.52, R * 0.32, R * 0.66), (ck.rotation.y = s2 * 0.6), g.add(ck));
      }
      g.add(new RMesh_(new Yi(new Xi([new H(-R * 0.24, R * 0.38, R * 0.74), new H(0, R * 0.29, R * 0.82), new H(R * 0.24, R * 0.38, R * 0.74)]), 16, R * 0.014, 6), ccs327M("frogMo", { color: 2763306, roughness: 0.7 })));
      let cm = ccs327M("frogCord", { color: 5733413, roughness: 0.85 });   // เชือกคล้องคาง + โบว์
      // v340: เชือกลงมาผูกใต้คาง (เดิมปลายเชือก+โบว์อยู่ระดับจมูก เพราะหมวกเอียงไปข้างหลัง จุดที่ตั้งไว้ในกรอบหมวกเลยถูกหมุนขึ้นมาข้างหน้า)
      //   จุดใหม่คิดย้อนมุมเอียงของหมวกแล้ว → ข้างแก้ม แล้วโค้งลงใต้ปาก
      for (let s2 of [-1, 1]) g.add(new RMesh_(new Yi(new Xi([new H(s2 * R * 0.86, -R * 0.06, R * 0.05), new H(s2 * R * 0.84, -R * 0.8, R * 0.075), new H(s2 * R * 0.14, -R * 1.345, R * 0.165)]), 16, R * 0.02, 6, !1), cm));
      let bw = new J();
      for (let s2 of [-1, 1]) { let l = new RMesh_(ccs323Geo("frogBw", () => { let q = ccs327Sph(1, 12, 8); q.scale(1, 0.55, 0.3); q.translate(0.9, 0, 0); return q; }), cm); l.scale.setScalar(R * 0.09); l.rotation.y = s2 > 0 ? 0 : Math.PI; bw.add(l); }
      (bw.position.set(0, -R * 1.37, R * 0.18), g.add(bw));
      return ccs327Place(i, n, g, 0.2, -0.07, -0.5);
    },
    // ขนนกน้ำเงิน: ที่คาดผมผ้าน้ำเงินลายฟันปลาสีฟ้า ขนนกน้ำเงินไล่สีเป็นพัดสองข้าง โบว์ริบบิ้นห้อยสองข้าง
    Hat_45(i, n) {
      let R = 0.4 * ccs323Sc(i), g = new J(), lo = ccs323Lo(),
        bt = ccs327Tex("fthBand", 256, 32, (c, w, h) => { c.fillStyle = "#2f4fc4"; c.fillRect(0, 0, w, h); c.strokeStyle = "#8fd0ff"; c.lineWidth = 3; c.beginPath(); for (let x = 0; x <= w; x += 16) c.lineTo(x, x % 32 ? 10 : 22); c.stroke(); }),
        band = new RMesh_(ccs323Geo("fthB" + lo, () => new re(1, 1, 0.2, lo ? 40 : 64, 1, !0)), ccs327M("fthBandM", { map: bt, roughness: 0.5, side: Ke, clearcoat: 0.3 }, 1));
      (band.scale.setScalar(R), (band.position.y = R * 0.42), g.add(band));
      let ft = ccs327Tex("feather2", 64, 256, (c, w, h) => {
        c.clearRect(0, 0, w, h);
        for (let y = 10; y < h; y += 2) { let t2 = y / h, hw = Math.sin(t2 * Math.PI) * w * 0.47; let col = `rgb(${30 + t2 * 30},${50 + t2 * 70},${170 + t2 * 70})`; c.fillStyle = col; c.fillRect(w / 2 - hw, y, hw, 1.6); c.fillStyle = `rgb(${50 + t2 * 30},${80 + t2 * 70},${200 + t2 * 50})`; c.fillRect(w / 2, y + 1, hw, 1.6); }
        c.fillStyle = "#dbe8ff"; c.fillRect(w / 2 - 1, 8, 2, h - 8);
      });
      let fm = ccs327M("feath2", { map: ft, transparent: !0, alphaTest: 0.25, side: Ke, roughness: 0.6, sheen: 0.6, sheenColor: new ae(10079487) }, 1);
      for (let s2 of [-1, 1]) for (let k = 0; k < 6; k++) {   // พัดขนนกสองกอ เอนออกข้าง
        let f = new RMesh_(ccs323Geo("fthP2", () => { let q = new Te(1, 1, 1, 6); q.translate(0, 0.5, 0); let P = q.attributes.position; for (let j = 0; j < P.count; j++) P.setZ(j, Math.pow(P.getY(j), 2) * 0.3); return (q.computeVertexNormals(), q); }), fm);
        let a = s2 * (0.15 + k * 0.17);
        (f.scale.set(R * 0.36, R * (1.25 - Math.abs(k - 2) * 0.08), R * 0.6), f.position.set(s2 * R * 0.2, R * 0.5, R * 0.62), (f.rotation.z = -a), (f.rotation.y = s2 * 0.4), (f.rotation.x = -0.25), g.add(f));
      }
      let rm = ccs327M("ribBlue", { color: 3164365, roughness: 0.35, sheen: 1, sheenColor: new ae(10079487), side: Ke }, 1);
      for (let s2 of [-1, 1]) {
        let bw = new RMesh_(ccs323Geo("bowW2", () => { let q = ccs327Sph(1, 14, 10); q.scale(1, 0.6, 0.25); q.translate(0.9, 0, 0); return q; }), rm);
        (bw.scale.setScalar(R * 0.12), bw.position.set(s2 * R * 1.0, R * 0.42, R * 0.05), (bw.rotation.y = s2 > 0 ? -1.2 : Math.PI + 1.2), g.add(bw));
        for (let t2 of [-1, 1]) { let tl = new RMesh_(ccs323Geo("ribT", () => { let q = new ee(0.25, 1, 0.04); q.translate(0, -0.5, 0); return q; }), rm); tl.scale.setScalar(R * 0.3); tl.position.set(s2 * R * 1.01, R * 0.4, R * 0.05 + t2 * R * 0.03); tl.rotation.z = s2 * 0.15 * t2; tl.rotation.y = s2 * 1.4; g.add(tl); }
      }
      return ccs327Place(i, n, g, 0.0, -0.02, -0.25);
    },
    // แก๊ปต้นอ่อน (นิวส์บอย): ทรงพองแบ่ง 8 แผง ปีกหน้าสั้นโค้ง กระดุมยอด หนังนุ่มน้ำตาล ต้นอ่อนสองใบบนยอด
    Hat_46(i, n) {
      let R = 0.4 * ccs323Sc(i), g = new J(), lo = ccs323Lo(), m = ccs327Leather(9072957);
      let cr = new RMesh_(ccs323Geo("nbC" + lo, () => { let q = ccs327Sph(1, lo ? 32 : 56, 18, 0, Math.PI * 2, 0, Math.PI * 0.5); let P = q.attributes.position; for (let k = 0; k < P.count; k++) { let x = P.getX(k), y = P.getY(k), z = P.getZ(k), a = Math.atan2(x, z), puff = 1 + 0.025 * Math.cos(a * 8) * Math.sin(Math.acos(Math.min(1, y)) ); P.setXYZ(k, x * puff, y * puff, z * puff); } return (q.computeVertexNormals(), q); }), m);
      (cr.scale.setScalar(R), (cr.position.y = R * 0.06), g.add(cr));
      let btn = new RMesh_(ccs323Geo("capBtn", () => ccs327Sph(1, 12, 8)), m);
      (btn.scale.set(R * 0.07, R * 0.035, R * 0.07), (btn.position.y = R * 0.78), g.add(btn));
      let vis = new RMesh_(ccs323Geo("nbV" + lo, () => { let q = new re(1, 1, 0.035, 28, 1, !1, -1.1, 2.2); q.scale(1, 1, 0.5); return q; }), m);
      (vis.scale.set(R * 0.92, R, R * 0.92), vis.position.set(0, R * 0.08, R * 0.56), (vis.rotation.x = 0.28), g.add(vis));
      let sm = ccs327M("sprS", { color: 7385646, roughness: 0.6 }), lm = ccs327M("sprL8", { color: 8180541, roughness: 0.45, side: Ke, clearcoat: 0.4 }, 1);
      g.add(new RMesh_(new Yi(new Xi([new H(0, R * 0.78, 0), new H(R * 0.01, R * 0.9, 0), new H(0, R * 1.0, 0)]), 10, R * 0.02, 6, !1), sm));
      for (let s2 of [-1, 1]) {
        let lf = new RMesh_(ccs323Geo("sprLf", () => { let q = ccs327Sph(1, 16, 10); q.scale(1, 0.1, 0.55); q.translate(1, 0, 0); return q; }), lm);
        (lf.scale.setScalar(R * 0.16), lf.position.set(0, R * 1.0, 0), (lf.rotation.y = s2 > 0 ? 0 : Math.PI), (lf.rotation.z = 0.5), g.add(lf));
      }
      return ccs327Place(i, n, g, 0.08, -0.03, -0.25);
    },
    // ฮู้ดจิ้งจอก: หัวจิ้งจอกส้มขนฟู ช่องหน้าคือปากจิ้งจอกที่อ้า (ขอบขาวรอบปาก) ตายิ้มหลับสองข้าง จมูกดำ หูตั้งปลายเข้มในหูขาว
    Hat_47(i, n) {
      let g = ccs327AnimalHood(i, n, 15422764, 16316404, { th: CCS_HOOD_TH, rimW: 0.08, lin: 14432567 }), R = g.userData.R, wm = ccs327Plush(16316404), dk = ccs327Plush(3811096);
      for (let s2 of [-1, 1]) {
        let ear = new J(), o = new RMesh_(ccs323Geo("foxEar", () => { let q = new yt(1, 1.6, 24, 1); q.scale(1, 1, 0.45); return q; }), ccs327Plush(15422764)),
          tip = new RMesh_(ccs323Geo("foxTip", () => { let q = new yt(1, 1, 18); q.scale(1, 1, 0.47); q.translate(0, 0.3, 0); return q; }), dk),
          inn = new RMesh_(ccs323Geo("foxIn", () => { let q = new yt(0.62, 1.1, 18); q.scale(1, 1, 0.3); return q; }), wm);
        (tip.scale.setScalar(0.56), (tip.position.y = 0.55), inn.position.set(0, -0.12, 0.2), ear.add(o, tip, inn));
        (ear.scale.setScalar(R * 0.38), ear.position.copy(ccs327On(R, s2 * 0.6, 0.52, 1.16)), (ear.rotation.z = -s2 * 0.38), (ear.rotation.x = -0.1), g.add(ear));
        // ตายิ้มหลับ: เส้นโค้งดำ
        let pts = [-1, -0.5, 0, 0.5, 1].map((t) => ccs327On(R, s2 * 0.36 + t * 0.12, 0.62 - (1 - t * t) * 0.05, 1.04));
        g.add(new RMesh_(new Yi(new Xi(pts), 10, R * 0.022, 6, !1), dk));
      }
      let ns = new RMesh_(ccs323Geo("foxNs", () => { let q = ccs327Sph(1, 16, 12); q.scale(1.2, 0.8, 0.9); return q; }), ccs327Gloss(1316379, 0.6));
      (ns.scale.setScalar(R * 0.07), ns.position.copy(ccs327On(R, 0, 0.86, 1.06)), g.add(ns));
      return ccs327Place(i, n, g, 0, 0.0, -0.2);
    },
    // ฮู้ดโคอาล่า: ขนเทาฟูนุ่ม หูกลมใหญ่ขนขาวฟูด้านใน จมูกดำมันทรงรีบนหน้าผาก ตาดำเล็ก ขอบช่องหน้าขาวนุ่ม
    Hat_49(i, n) {
      let g = ccs327AnimalHood(i, n, 10920104, 14935011, { th: CCS_HOOD_TH, rimW: 0.07, sh: 16119285 }), R = g.userData.R;
      for (let s2 of [-1, 1]) {
        let e = new RMesh_(ccs323Geo("koEar", () => { let q = ccs327Sph(1, 22, 14); q.scale(1, 1, 0.42); return q; }), ccs327Plush(10920104, 16119285));
        (e.scale.setScalar(R * 0.4), e.position.copy(ccs327On(R, s2 * 0.95, 0.5, 1.08)), (e.rotation.y = s2 * 0.9), g.add(e));
        let fz = ccs328Pompom(R * 0.22, 16250871);
        (fz.scale.z *= 0.45), fz.position.copy(e.position).add(new H(s2 * -R * 0.05, 0, R * 0.1)), (fz.rotation.y = s2 * 0.9), g.add(fz);
        let e2 = ccs377Nap(R, 0.095, s2); e2.position.copy(ccs327On(R, s2 * 0.3, 0.62, 1.03)); e2.lookAt(e2.position.clone().multiplyScalar(2)); g.add(e2);
      }
      let ns = new RMesh_(ccs323Geo("koNs", () => { let q = ccs327Sph(1, 18, 12); q.scale(0.8, 1, 0.6); return q; }), ccs327Gloss(2302755, 0.7));
      (ns.scale.setScalar(R * 0.17), ns.position.copy(ccs327On(R, 0, 0.8, 1.07)), g.add(ns));
      return ccs327Place(i, n, g, 0, 0.0, -0.2);
    },
    // ฮู้ดแมวดำ: ขนดำนุ่ม หูสามเหลี่ยมในหูชมพู ตาเหลืองโตรูม่านตาดำ จมูกชมพู ปากโค้ง หนวดขาว
    Hat_50(i, n) {
      let g = ccs327AnimalHood(i, n, 1907997, 2894892, { th: CCS_HOOD_TH, rimW: 0.06, sh: 9211020 }), R = g.userData.R;
      for (let s2 of [-1, 1]) {
        let ear = new J(), o = new RMesh_(ccs323Geo("catEar", () => { let q = new yt(1, 1.3, 3, 1); q.scale(1, 1, 0.45); return q; }), ccs327Plush(1907997, 9211020)),
          inn = new RMesh_(ccs323Geo("catIn", () => { let q = new yt(0.62, 0.9, 3); q.scale(1, 1, 0.25); return q; }), ccs327Plush(15968688));
        (inn.position.set(0, -0.12, 0.18), ear.add(o, inn), ear.scale.setScalar(R * 0.36), ear.position.copy(ccs327On(R, s2 * 0.6, 0.52, 1.14)), (ear.rotation.z = -s2 * 0.32), g.add(ear));
        let e2 = ccs377Nap(R, 0.105, s2, 0xf2c94c); e2.position.copy(ccs327On(R, s2 * 0.34, 0.62, 1.02)); e2.lookAt(e2.position.clone().multiplyScalar(2)); g.add(e2);
        for (let k = 0; k < 3; k++) g.add(new RMesh_(new Yi(new Xi([ccs327On(R, s2 * 0.16, 0.84, 1.1), ccs327On(R, s2 * 0.5, 0.78 + k * 0.07, 1.14)]), 4, R * 0.005, 3, !1), ccs327M("whisk", { color: 15790320, roughness: 0.5 })));
      }
      let ns = new RMesh_(ccs323Geo("catNs", () => { let q = new yt(1, 1, 3); q.rotateX(Math.PI); return q; }), ccs327Gloss(15824297, 0.5));
      (ns.scale.set(R * 0.05, R * 0.04, R * 0.03), ns.position.copy(ccs327On(R, 0, 0.82, 1.08)), g.add(ns));
      return ccs327Place(i, n, g, 0, 0.0, -0.2);
    },
  });
  Object.assign(CCS_HAT327_FIT, { straw: ["s", 0.035], beanie: ["c", 0.03], Hat_05: ["c", 0.03], party: ["s", 0.02], crown: ["s", 0.02], ribbon: ["s", 0.0], Hat_09: ["c", 0.012], Hat_44: ["s", 0.0], Hat_45: ["c", 0.012], Hat_46: ["c", 0.03], Hat_59: ["s", 0.03] });
  // ===== v328 ล็อตสอง: กันน็อกวินเทจ นักบิน ฟักทอง ฉลาม สตีมพังก์ กันน็อกจักรยาน กันน็อกดำ เจสเตอร์ =====
  function ccs328Goggles(R, lens) {   // แว่นนักบินบนหน้าผาก: กรอบทองเหลืองหนา เลนส์เทาอมฟ้า สายหนังรัดรอบหมวก
    let gg = ccs327Goggles(R * 1.15, lens ?? 9349068);
    return gg;
  }
  var ccsNoJawM = new Map();
  function ccsNoJaw(m) { let c = ccsNoJawM.get(m.uuid); if (!c) { c = m.clone(); c.onBeforeCompile = m.onBeforeCompile; c.customProgramCacheKey = m.customProgramCacheKey; c.userData = { ...m.userData, noJaw: 1 }; ccsNoJawM.set(m.uuid, c); } return c; }
  function ccsShark376(g, hm, i) {
    let lo = ccs323Lo(), sc = ccs323Sc(i), R = .4 * sc, off = .050 * sc, P9 = Math.PI, Mi = new Oe(), C = new H(); g.updateMatrixWorld(!0);
    if (hm) { Mi.multiplyMatrices(hm.Ms, g.matrixWorld).invert(); C.copy(hm.C); }
    // ทิศ (phi รอบหัว 0=หน้า, theta จากยอด) → ผิวฮู้ด: ตามหัวจริงแบบเกลี่ยนุ่ม + จมูกป่องเหนือหน้าผาก
    let D = (p, t) => new H(Math.sin(p) * Math.sin(t), Math.cos(t), Math.cos(p) * Math.sin(t)), rad = (p, t) => { let r = 0, w = 0; if (hm) for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) { let k = Math.exp(-(a * a + b * b) * .28); r += hm.at(D(p + a * .16 / Math.max(.35, Math.sin(t)), Math.max(.02, Math.min(3.1, t + b * .13)))) * k; w += k; } r = hm ? r / w : R; { let q = Math.atan2(Math.sin(p), Math.cos(p)), k = Math.max(0, Math.min(1, (Math.abs(q) - .75) / .95)), L = (.392 + .008 * k * k * (3 - 2 * k)) * sc, u = Math.max(0, Math.min(1, (t - 1.45) / .45)); if (hm) r += (L - r) * u * u * (3 - 2 * u); } let e = Math.exp(-(p * p) / .30 - (t - .86) * (t - .86) / .075); { let u = Math.max(0, Math.min(1, (t - 2.25) / .26)); { let q9 = Math.atan2(Math.sin(p), Math.cos(p)); r -= (.045 + .06 * Math.exp(-q9 * q9 * 4)) * sc * u * u * (3 - 2 * u); } } return r + off + R * .13 * e; };
    let at = (p, t, k = 0) => C.clone().addScaledVector(D(p, t), rad(p, t) + R * k).applyMatrix4(hm ? Mi : new Oe()), nrm = (p, t) => { let a = at(p + .05, t), b = at(p - .05, t), c = at(p, t + .05), d = at(p, t - .05); return c.sub(d).cross(a.sub(b)).normalize(); };
    // ช่องหน้า: วงรีมน · ชายฮู้ด
    let TC = 1.64, PX = Math.cos(TC), PW = Math.atan2(.735, Math.sqrt(1 - .735 ** 2 - PX * PX)), low = Array.from({ length: 41 }, (_, k) => { let a = k / 40 * P9 / 2, x = .735 * Math.cos(a), y = PX - .54 * Math.sin(a); return [Math.atan2(x, Math.sqrt(1 - x * x - y * y)), Math.acos(y)]; }), lowT = (p) => { p = Math.abs(p); if (p >= PW) return TC; for (let k = 1; k <= 40; k++) if (low[k][0] <= p) { let [a, b] = low[k - 1], [c, d] = low[k]; return b + (d - b) * (a - p) / Math.max(1e-6, a - c); } return low[40][1]; }, HU = .66, end = (p) => 2.60 - .16 * (1 - Math.cos(p)) / 2 + .03 * Math.sin(p * 6), op = (p) => Math.abs(p) >= PW ? 0 : Math.sqrt(1 - (p / PW) ** 2), nI = lo ? 18 : 26, nO = lo ? 22 : 34, ph = []; for (let k = 0; k <= nI; k++) ph.push(PW * Math.sin((k / nI - .5) * P9)); for (let k = 1; k <= nO; k++) ph.push(PW + (2 * P9 - 2 * PW) * k / nO);
    let pos = [], uv = [], idx = [], n1 = lo ? 12 : 18, n2 = lo ? 6 : 9, patch = (f0, f1, nv) => { let b = pos.length / 3, m = ph.length; for (let v = 0; v <= nv; v++) for (let u = 0; u < m; u++) { let p = ph[u], q = p > P9 ? p - 2 * P9 : p, t = f0(q) + (f1(q) - f0(q)) * v / nv, a = at(q, Math.max(.0001, t)); pos.push(a.x, a.y, a.z); uv.push((p + P9 / 2) / (2 * P9), 1 - t / P9); } for (let v = 0; v < nv; v++) for (let u = 0; u < m - 1; u++) { let o = b + v * m + u; idx.push(o, o + m, o + 1, o + 1, o + m, o + m + 1); } };
    patch(() => 0, (p) => TC - HU * op(p), n1); patch(lowT, end, n2);
    let geo = new qe(); geo.setAttribute("position", new Fe(pos, 3)); geo.setAttribute("uv", new Fe(uv, 2)); geo.setIndex(idx); geo.computeVertexNormals(); { let N = geo.attributes.normal, m = ph.length, fix = (a, b) => { let v = new H().fromBufferAttribute(N, a).add(new H().fromBufferAttribute(N, b)).normalize(); N.setXYZ(a, v.x, v.y, v.z); N.setXYZ(b, v.x, v.y, v.z); }; for (let v = 0; v <= n1; v++) fix(v * m, v * m + m - 1); let b2 = (n1 + 1) * m; for (let v = 0; v <= n2; v++) fix(b2 + v * m, b2 + v * m + m - 1); for (let u = nI; u < m; u++) fix(n1 * m + u, b2 + u); let q = nrm(0, .05); for (let u = 0; u < m; u++) N.setXYZ(u, q.x, q.y, q.z); }
    let tex = ccs327Tex("shark376", 1024, 512, (c, w, h) => { let X1 = (p) => ((p + P9 / 2) / (2 * P9) % 1) * w, Y1 = (t) => t / P9 * h; let gr = c.createLinearGradient(0, 0, 0, h * .62); gr.addColorStop(0, "#5fa6d3"); gr.addColorStop(1, "#86c5e6"); c.fillStyle = gr; c.fillRect(0, 0, w, h); let rn = (k) => { let x = Math.sin(k * 77.1) * 43758.5; return x - Math.floor(x); };
      c.fillStyle = "rgba(255,255,255,.34)"; for (let k = 0; k < 26; k++) { let x = rn(k) * w, y = h * (.05 + rn(k + 40) * .32), r = 4 + rn(k + 80) * 8; c.beginPath(); c.ellipse(x, y, r * (1.2 / Math.max(.35, Math.sin(y / h * P9))), r, 0, 0, 7); c.fill(); }
      let wave = (x) => Y1(1.80) + 13 * Math.sin(x / w * P9 * 2 * 7) + 5 * Math.sin(x / w * P9 * 2 * 3 + 1); c.fillStyle = "#fff8ec"; c.beginPath(); c.moveTo(0, h); for (let x = 0; x <= w; x += 6) c.lineTo(x, wave(x)); c.lineTo(w, h); c.fill(); c.strokeStyle = "#ffffff"; c.lineWidth = 7; c.beginPath(); for (let x = 0; x <= w; x += 6) x ? c.lineTo(x, wave(x)) : c.moveTo(x, wave(x)); c.stroke(); c.setLineDash([9, 8]); c.strokeStyle = "rgba(70,130,170,.55)"; c.lineWidth = 2.4; c.beginPath(); for (let x = 0; x <= w; x += 6) x ? c.lineTo(x, wave(x) - 11) : c.moveTo(x, wave(x) - 11); c.stroke(); c.setLineDash([]);
      for (let s2 of [-1, 1]) { let bx = X1(s2 * 1.02), by = Y1(1.12), g2 = c.createRadialGradient(bx, by, 2, bx, by, 34); g2.addColorStop(0, "rgba(255,128,150,.85)"); g2.addColorStop(.6, "rgba(255,140,160,.55)"); g2.addColorStop(1, "rgba(255,150,170,0)"); c.fillStyle = g2; c.beginPath(); c.ellipse(bx, by, 36, 25, 0, 0, 7); c.fill(); c.strokeStyle = "#3f83b0"; c.lineCap = "round"; c.lineWidth = 7; for (let k = 0; k < 3; k++) { let x = X1(s2 * (1.62 + k * .15)), y = Y1(1.36); c.beginPath(); c.moveTo(x, y - 19 + k * 3); c.quadraticCurveTo(x + s2 * 9, y, x, y + 19 - k * 3); c.stroke(); } c.fillStyle = "#3f83b0"; c.beginPath(); c.ellipse(X1(s2 * .13), Y1(.70), 5, 3.6, 0, 0, 7); c.fill(); }
    }, [1, 1]);
    let mt9 = ccs327M("shark376", { map: tex, roughness: .92, sheen: 1, sheenRoughness: .55, sheenColor: new ae(0x8ea4b4), normalMap: ccs327FeltN(), normalScale: new me(.35, .35) }, 1), lin = ccs327M("shark376in", { color: 0xf08a8c, roughness: .95, side: 1 }), blue = ccs327Plush(0x6fb2da), cream = ccs327Plush(0xfff6e8), pink = ccs327Plush(0xf58f95), tooth = ccs327Plush(0xffffff), add = (q, m) => { let o = new RMesh_(q, m); g.add(o); return o; };
    add(geo, mt9); add(geo, lin);
    let rimP = (a) => { if (Math.sin(a) > 0) return [PW * Math.cos(a), TC - HU * Math.sin(a)]; let x = .735 * Math.cos(a), y = PX + .54 * Math.sin(a); return [Math.atan2(x, Math.sqrt(1 - x * x - y * y)), Math.acos(y)]; }, loop = []; for (let k = 0; k < 48; k++) { let [p, t] = rimP(k / 48 * P9 * 2); loop.push(at(p, t, .005)); } add(new Yi(new Xi(loop, !0, "centripetal"), lo ? 60 : 96, R * .072, 12, !0), pink);
    { let hem = []; for (let k = 0; k < 40; k++) { let p = -P9 + k / 40 * P9 * 2; hem.push(at(p, end(p), .012)); } add(new Yi(new Xi(hem, !0, "centripetal"), lo ? 48 : 80, R * .034, 10, !0), cream); }
    // ฟันผ้ามนนุ่ม
    let puff = (k, pts, d) => ccs323Geo(k, () => { let cv = new Xi(pts.map((q) => new H(q[0], q[1], 0)), !0, "centripetal"), O = cv.getSpacedPoints(36), c0 = new H(); O.pop(); O.forEach((q) => c0.addScaledVector(q, 1 / O.length)); let G2 = [1, -1].map((z9) => FRZ.surf(36, 9, (u, v) => { let q = O[Math.round((z9 > 0 ? u : 1 - u) * 36) % 36], e = 1 - v; return [c0.x + (q.x - c0.x) * e, c0.y + (q.y - c0.y) * e, z9 * d * Math.pow(1 - Math.pow(e, 2.6), .5)]; }, !1)); for (let [z8, q] of G2.entries()) { let p = q.attributes.position, N = q.attributes.normal, s8 = z8 ? -1 : 1; if (N.getZ(5 * 37 + 9) * s8 < 0) { for (let u = 0; u < N.count; u++) N.setXYZ(u, -N.getX(u), -N.getY(u), -N.getZ(u)); let I = q.index.array; for (let u = 0; u < I.length; u += 3) { let t9 = I[u + 1]; I[u + 1] = I[u + 2]; I[u + 2] = t9; } } for (let u = 0; u <= 36; u++) { let x = p.getX(u) - c0.x, y = p.getY(u) - c0.y, l = Math.hypot(x, y) || 1; N.setXYZ(u, x / l, y / l, 0); } for (let v = 0; v <= 9; v++) { let a = v * 37, b = a + 36, n9 = new H().fromBufferAttribute(N, a).add(new H().fromBufferAttribute(N, b)).normalize(); N.setXYZ(a, n9.x, n9.y, n9.z); N.setXYZ(b, n9.x, n9.y, n9.z); } for (let u = 0; u <= 36; u++) N.setXYZ(9 * 37 + u, 0, 0, s8); } return ccs327Merge(G2); }), tg = puff("shT376", [[-.42, 0], [-.37, .42], [-.20, .76], [0, .90], [.20, .76], [.37, .42], [.42, 0], [0, -.14]], .24), mid = at(0, TC + .02), basis = new Oe();
    for (let [a0, a1, k9, s9] of [[.34, P9 - .34, 8, 1], [P9 + .52, 2 * P9 - .52, 6, .86]]) for (let k = 0; k < k9; k++) { let a = a0 + (a1 - a0) * (k + .5) / k9, [p, t] = rimP(a), b = at(p, t, -.005), N = nrm(p, t), up = mid.clone().sub(b); up.addScaledVector(N, -up.dot(N)).normalize(); let x9 = new H().crossVectors(up, N).normalize(), m = add(tg, tooth); basis.makeBasis(x9, up, N); m.quaternion.setFromRotationMatrix(basis); m.position.copy(b).addScaledVector(up, R * .045).addScaledVector(N, R * .012); m.scale.set(R * .128 * s9, R * .140 * s9, R * .128 * s9); }
    // ตากลมใส มีประกายสองจุด
    for (let s2 of [-1, 1]) { let p = s2 * .60, t = .76, c9 = at(p, t, .02), N = nrm(p, t), e = new J(); e.position.copy(c9); basis.lookAt(N, new H(), new H(0, 1, 0)); e.quaternion.setFromRotationMatrix(basis); let ball = (r, x, y, z1, m, fl = .55) => { let o = new RMesh_(ccs323Geo("e376", () => ccs327Sph(1, 26, 18)), m); o.scale.set(R * r, R * r, R * r * fl); o.position.set(R * x, R * y, R * z1); e.add(o); }; ball(.094, 0, 0, -.010, cream, .42); ball(.080, 0, 0, .004, ccs327M("shEye376", { color: 0x15181f, roughness: .06, clearcoat: 1, clearcoatRoughness: .04, envMapIntensity: .8 }, 1), .60); let hl = ccs327M("eyeH", { color: 16777215, emissive: 16777215, emissiveIntensity: .6, roughness: .1 }); ball(.025, -.026, .031, .043, hl, .5); ball(.012, .030, -.022, .045, hl, .5); g.add(e); }
    // ครีบหลังโค้งป่อง และครีบข้างสองข้าง
    let place = (geo9, p, t, k, dir, s9, m) => { let o = add(geo9, m), N = nrm(p, t), y9 = dir.clone().addScaledVector(N, .0).normalize(), z9 = N.clone().addScaledVector(y9, -N.dot(y9)).normalize(), x9 = new H().crossVectors(y9, z9); basis.makeBasis(x9, y9, z9); o.quaternion.setFromRotationMatrix(basis); o.position.copy(at(p, t, k)); o.scale.setScalar(R * s9); return o; };
    { let fg = puff("shF376", [[-.55, -.15], [-.36, .40], [.06, .80], [.44, .98], [.50, .80], [.32, .38], [.50, -.15], [0, -.25]], .24), o = add(fg, blue), N = nrm(P9, .16), x9 = nrm(P9, 1.0); x9.addScaledVector(N, -x9.dot(N)).normalize(); basis.makeBasis(x9, N, new H().crossVectors(x9, N)); o.quaternion.setFromRotationMatrix(basis); o.position.copy(at(P9, .20, -.02)); o.scale.set(R * .58, R * .50, R * .60); }
    { let pg = puff("shP376", [[-.30, -.10], [-.52, .45], [-.20, .92], [0, 1.10], [.24, .86], [.40, .40], [.26, -.10], [0, -.18]], .22); for (let s2 of [-1, 1]) { let p = s2 * 1.72, t = 1.92, N = nrm(p, t), dn9 = new H(0, -1, .12).addScaledVector(N, .85).normalize(); place(pg, p, t, -.02, dn9, .44, blue).userData.fl = s2; } }
    // ปลาน้อยห้อยใต้คาง
    { let a = at(0, lowT(0) + .10, .07), f9 = new J(), or = ccs327Plush(0xffa23c), q = new RMesh_(ccs323Geo("shFb376", () => { let e = ccs327Sph(1, 22, 14); e.scale(1.25, .86, .55); return e; }), or), tl = new RMesh_(puff("shFt376", [[0, 0], [.5, .55], [.95, .62], [.70, .25], [.72, 0], [.70, -.25], [.95, -.62], [.5, -.55]], .16), or); q.scale.setScalar(R * .092); tl.scale.setScalar(R * .085); tl.position.x = R * .085; f9.add(q, tl); for (let s2 of [-1, 1]) { let e = new RMesh_(ccs323Geo("e376", () => ccs327Sph(1, 26, 18)), ccs327M("shEye376", {})); e.scale.setScalar(R * .017); e.position.set(-R * .055, R * .018, s2 * R * .040); f9.add(e); } let st = new RMesh_(ccs323Geo("shSt376", () => new vt(1, .22, 8, 20)), ccs327M("shStr376", { color: 0xf2c24b, roughness: .35, metalness: .6 })); st.scale.setScalar(R * .030); st.position.y = R * .095; f9.add(st); let N = nrm(0, lowT(0)); f9.position.copy(a).addScaledVector(N, R * .02); f9.position.y -= R * .13; f9.name = "sharkFish"; g.add(f9); }
    g.traverse((o) => { if (o.isMesh) o.material = ccsNoJaw(o.material); });
  }
  Object.assign(CCS_HAT327, {
    // กันน็อกวินเทจ: หนังเคลือบน้ำตาลเข้มเกือบดำ ขอบครีมบุนุ่มรอบหน้า แว่นนักบินบนยอด สายคางหนัง หมุดทอง
    Hat_51(i, n) {
      let g = ccs327Shell(i, ccs327M("vint8", { color: 3812890, roughness: 0.32, clearcoat: 0.9, clearcoatRoughness: 0.12 }, 1), { th: Math.PI * 0.8, ew: 0.035, edge: ccs327Leather(15127748) }), R = g.userData.R;
      let gg = ccs328Goggles(R); (gg.position.copy(ccs327On(R, 0, 0.5, 1.06)), gg.lookAt(gg.position.clone().multiplyScalar(2)), g.add(gg));
      for (let s2 of [-1, 1]) { let sn = new RMesh_(ccs323Geo("rivet", () => ccs327Sph(1, 8, 6, 0, Math.PI * 2, 0, Math.PI / 2)), ccs327Brass()); sn.scale.setScalar(R * 0.035); sn.position.copy(ccs327On(R, s2 * 1.15, 1.35, 1.02)); sn.lookAt(sn.position.clone().multiplyScalar(2)); sn.rotateX(Math.PI / 2); g.add(sn); }
      g.add(ccs327Strap(R, ccs327Leather(4864537), 0.026));
      return ccs327Place(i, n, g, 0.04, -0.02, -0.3);
    },
    // กันน็อกดำ: เปลือกพลาสติกดำเงาเปิดหน้า ขอบในบุหนังน้ำตาล ปุ่มแป๊กโครเมียม สายคาง
    Hat_58(i, n) {
      let g = ccs327Shell(i, ccs327Gloss(1118481), { th: Math.PI * 0.8, ew: 0.04, edge: ccs327Leather(8013626) }), R = g.userData.R;
      for (let s2 of [-1, 1]) { let sn = new RMesh_(ccs323Geo("snap", () => new re(1, 1, 0.5, 14)), ccs327Steel()); sn.scale.setScalar(R * 0.045); sn.position.copy(ccs327On(R, s2 * 1.1, 1.3, 1.03)); sn.lookAt(sn.position.clone().multiplyScalar(2)); sn.rotateX(Math.PI / 2); g.add(sn); }
      g.add(ccs327Strap(R, ccs327Leather(2759441), 0.026));
      return ccs327Place(i, n, g, 0.04, -0.02, -0.3);
    },
    // v376: ฮู้ดลูกฉลามใหม่ — ผ้านุ่มฟ้าท้องครีม จมูกป่อง ตากลมวิบวับ แก้มชมพู ปากขอบนุ่มกับฟันผ้ามน ๆ ครีบป่อง และปลาน้อยห้อยคาง
    Hat_55(i, n) { let g = new J(); g.userData.post = (gg, hm) => ccsShark376(gg, hm, i); return ccs327Place(i, n, g, 0, 0, 0); },
    // เจสเตอร์: หมวกผ้าคลุมยอดหัว ชายผ้า 3 แฉกใหญ่โค้งตก แดง น้ำเงิน เหลือง ปลายกระดิ่งทอง ขอบทองหยักเป็นมงกุฎ
    Hat_59(i, n) {
      let R = 0.4 * ccs323Sc(i), g = new J(), lo = ccs323Lo(), au = ccs327M("gold8", { color: 15910705, roughness: 0.3, metalness: 0.45, emissive: 4007184, emissiveIntensity: 0.35, clearcoat: 0.6 }, 1), cols = [14423100, 2771421, 16233785], bm = ccs327Brass();
      let cap = new RMesh_(ccs323Geo("jCap" + lo, () => ccs327Sph(1, lo ? 28 : 44, 16, 0, Math.PI * 2, 0, Math.PI * 0.5)), ccs327Plush(cols[1]));
      (cap.scale.set(R * 0.95, R * 0.6, R * 1.0), (cap.position.y = R * 0.32), (cap.userData.seat = 1), g.add(cap));
      let band = new RMesh_(ccs323Geo("jZig" + lo, () => { let q = new re(1, 1, 0.3, lo ? 48 : 96, 1, !0); let P = q.attributes.position; for (let k = 0; k < P.count; k++) if (P.getY(k) > 0) { let a = Math.atan2(P.getX(k), P.getZ(k)); P.setY(k, 0.15 + 0.12 * Math.abs(((a / (Math.PI * 2)) * 16 % 1) * 2 - 1)); } return (q.computeVertexNormals(), q); }), au);
      (band.material.side = Ke, band.scale.set(R * 0.97, R, R * 1.02), (band.position.y = R * 0.32), g.add(band));
      [[-1.15, 0.15], [0, -0.3], [1.15, 0.15]].forEach(([sx, sz], k) => {
        let pts = [new H(sx * R * 0.25, R * 0.62, sz * R * 0.25), new H(sx * R * 0.6, R * 1.15, sz * R * 0.6), new H(sx * R * 1.0, R * 1.08, sz * R * 0.95), new H(sx * R * 1.15, R * 0.7, sz * R * 1.08)],
          cv = new Xi(pts), seg = lo ? 16 : 28, rs = lo ? 10 : 16, geo = new Yi(cv, seg, 1, rs, !1), P = geo.attributes.position, v = new H(), cp = new H();
        for (let j = 0; j < P.count; j++) { let t2 = Math.floor(j / (rs + 1)) / seg; cv.getPointAt(Math.min(1, t2), cp); v.fromBufferAttribute(P, j).sub(cp).setLength(R * (0.36 * Math.pow(1 - t2, 1.1) + 0.035)).add(cp); P.setXYZ(j, v.x, v.y, v.z); }
        geo.computeVertexNormals();
        g.add(new RMesh_(geo, ccs327Plush(cols[[0, 1, 2][k]])));
        let bell = new RMesh_(ccs323Geo("jBell2", () => ccs327Sph(1, 14, 10)), bm);
        (bell.scale.setScalar(R * 0.1), bell.position.copy(pts[3]).add(new H(0, -R * 0.08, 0)), g.add(bell));
      });
      return ccs327Place(i, n, g, 0.06, -0.03, -0.16);
    },
    // กันน็อกจักรยาน: เดิม + สายรัดคางสีดำสองข้างแบบ Y
    Hat_57: ((f) => function (i, n) { let g = f(i, n), R = 0.4 * ccs323Sc(i), sm = ccs327M("bikeSt", { color: 1316379, roughness: 0.7 }); for (let s2 of [-1, 1]) for (let z of [0.4, -0.2]) g.children[0] && g.add(new RMesh_(new Yi(new Xi([new H(s2 * R * 0.95, R * 0.05, z * R), new H(s2 * R * 0.85, -R * 0.4, R * 0.25), new H(s2 * R * 0.5, -R * 0.75, R * 0.4)]), 12, R * 0.018, 5, !1), sm)); return g; })(CCS_HAT327.Hat_57),
  });
  // ===== v328: ปีกกระพือ · ใบพัดหมุน =====
  //   ใบพัด (หมวกใบพัด Hat_20): แยกใบพัดออกจากตัวหมวก แล้วหมุนรอบแกนใน vertex shader ก่อนดัดตามหัว (ccsSkinAcc) → หมุนจริงและหันตามหัว
  //   ปีกผึ้ง (ชุดผึ้งน้อย): แยกปีกซ้าย/ขวา กระพือสลับขึ้นลงเร็ว ๆ ตลอดเวลา
  var ccs328 = { flap: new Set() };
  function ccs328Split(o, test) {   // แยกสามเหลี่ยมของ mesh ตามเงื่อนไขจุดกึ่งกลาง → [ส่วนที่ผ่าน, ส่วนที่เหลือ]
    let g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone(), names = Object.keys(g.attributes), A = [], B = [], P = g.attributes.position, v = new H();
    for (let t = 0; t < P.count; t += 3) {
      v.set(0, 0, 0);
      for (let j = 0; j < 3; j++) v.x += P.getX(t + j) / 3, v.y += P.getY(t + j) / 3, v.z += P.getZ(t + j) / 3;
      (test(v, t / 3) ? A : B).push(t);
    }
    let mk = (L) => {
      if (!L.length) return null;
      let q = new qe();
      for (let nm of names) {
        let src = g.attributes[nm], sz = src.itemSize, arr = new Float32Array(L.length * 3 * sz);
        let gt2 = [(i2) => src.getX(i2), (i2) => src.getY(i2), (i2) => src.getZ(i2), (i2) => src.getW(i2)];   // อ่านผ่าน getX (รองรับค่าบีบอัด/normalized ของ GLB)
        L.forEach((t, k) => { for (let j = 0; j < 3; j++) for (let c = 0; c < sz; c++) arr[(k * 3 + j) * sz + c] = gt2[c](t + j); });
        q.setAttribute(nm, new Je(arr, sz));
      }
      return q;
    };
    return [mk(A), mk(B)];
  }
  function ccs328Propeller(fit) {
    let mesh = null;
    fit.traverse((o) => o.isMesh && !mesh && (mesh = o));
    if (!mesh) return;
    mesh.geometry.computeBoundingBox();
    // v339: แยกใบพัดตามชิ้นจริงในโมเดล (ใบซ้าย ใบขวา ดุมกลาง = ชิ้นที่ไม่ต่อกับตัวหมวก และอยู่สูงทั้งชิ้น)
    //   เดิมตัดเอา 16% บนสุดของความสูง → ได้แผ่นผ้ายอดหมวกสี่เหลี่ยมไปหมุนแทน ส่วนใบพัดสีน้ำเงินที่วางต่ำกว่าเส้นตัดไม่หมุน
    let bb = mesh.geometry.boundingBox, g0 = mesh.geometry, P0 = g0.attributes.position, I0 = g0.index, n0 = P0.count, par = new Int32Array(n0).map((_, k) => k);
    let fd = (a) => { while (par[a] !== a) a = par[a] = par[par[a]]; return a; }, un = (a, b) => { a = fd(a); b = fd(b); a !== b && (par[b] = a); };
    let tri = (t, j) => (I0 ? I0.getX(t * 3 + j) : t * 3 + j), nt = I0 ? I0.count / 3 : n0 / 3;
    for (let t = 0; t < nt; t++) (un(tri(t, 0), tri(t, 1)), un(tri(t, 0), tri(t, 2)));
    let lo = new Map(), cutY = bb.min.y + (bb.max.y - bb.min.y) * 0.6;
    for (let k = 0; k < n0; k++) { let r = fd(k), y = P0.getY(k); lo.set(r, Math.min(lo.get(r) ?? 1e9, y)); }
    let isTop = (t) => lo.get(fd(tri(t, 0))) > cutY,
      [top, rest] = ccs328Split(mesh, (v, t) => isTop(t));
    if (!top || !rest) return;
    let pm = new R(top, mesh.material);
    (pm.position.copy(mesh.position), pm.quaternion.copy(mesh.quaternion), pm.scale.copy(mesh.scale), (mesh.geometry = rest), mesh.parent.add(pm));
    top.computeBoundingBox();
    let c = top.boundingBox.getCenter(new H());
    pm.userData.spin = { p: c, a: new H(0, 1, 0), w: 14, amp: 0, f: 0 };
  }
  function ccs328BeeWings(h) {   // h = กลุ่มปีกผึ้ง (Costume_2_04) บนหลัง
    let mesh = null;
    h.traverse((o) => o.isMesh && !mesh && (mesh = o));
    if (!mesh) return;
    let [L, Rr] = ccs328Split(mesh, (v) => v.x < 0);
    if (!L || !Rr) return;
    mesh.visible = !1;
    for (let [geo, s2] of [[L, -1], [Rr, 1]]) {
      let piv = new J(), w = new R(geo, mesh.material);
      (w.position.copy(mesh.position), w.quaternion.copy(mesh.quaternion), w.scale.copy(mesh.scale), piv.add(w), mesh.parent.add(piv));
      (piv.userData.ccsFlap = { s: s2, amp: 0.55, f: 26, r0: piv.rotation.clone() }), ccs328.flap.add(piv);
    }
  }
  function ccs328FlapTick() {
    if (!ccs328.flap.size) return;
    let t = typeof ccsFly377 != "undefined" ? ccsFly377.u.value : performance.now() / 1000;
    for (let o of ccs328.flap) {
      let f = o.userData.ccsFlap;
      if (!o.parent || !f) { ccs328.flap.delete(o); continue; }
      (o.rotation.copy(f.r0), (o.rotation.z += f.s * f.amp * (0.5 + 0.5 * Math.sin(t * f.f))));
    }
  }
  // ใช้ใน ccsAccMat: หมุน/กระพือชิ้นส่วนก่อนดัดรูปทรงตามตัวน้อง (pivot/แกน อยู่ในพิกัดตัวน้องแล้ว)
  var CCS_SPIN_GLSL = `
{ vec3 q = transformed - uSpP; float an = uSpW * uSpT + uSpA * sin(uSpT * uSpF); vec3 k = uSpK; float c = cos(an), s = sin(an);
  q = q * c + cross(k, q) * s + k * dot(k, q) * (1.0 - c); transformed = uSpP + q; }
`;
