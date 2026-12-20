  // v331: ชุดและหมวก RGB GAMER — หมวกแก๊ปหูแมว + หูฟังไมค์ (ไฟ RGB) · ฮู้ดดี้ดำแถบไฟ RGB · ครบเซ็ตไฟซิงก์กัน
  if (typeof KE != "undefined") KE.push(["Hat_RGB_Gamer", "หมวกเกมเมอร์ RGB", "🎧", 280]);
  var CCS_GAMER331 = { "cc:Hat_RGB_Gamer": ["v7_hat_rgb_gamer", "หมวกเกมเมอร์ RGB"], "dw:rgb_gamer": ["v7_dw_rgb_gamer", "ชุดเกมเมอร์ RGB"] };
  if (typeof CCS_ICON327 != "undefined") for (let k in CCS_GAMER331) CCS_ICON327[k] = CCS_GAMER331[k];
  if (typeof CCS_NAME_PIC != "undefined") for (let k in CCS_GAMER331) CCS_NAME_PIC[CCS_GAMER331[k][1]] = CCS_GAMER331[k][0];
  if (typeof CCS_STAT327 != "undefined") Object.assign(CCS_STAT327, { "cc:Hat_RGB_Gamer": { det: 2, charm: 2 }, "dw:rgb_gamer": { det: 2, stam: 1, heat: 1 } });
  if (typeof CCS_DESC != "undefined") Object.assign(CCS_DESC, {
    "cc:Hat_RGB_Gamer": "หมวกเกมเมอร์หูแมวไฟวิ้ง ๆ 20 แบบ ไมค์จ่อปากพร้อมพากย์ ‘เฮ้ยยย!’ ทุกครั้งที่ลูกบอลกลิ้งผ่าน · เลือกเอฟเฟกต์ไฟได้ในตู้เสื้อผ้า",
    "dw:rgb_gamer": "ฮู้ดดี้ดำ ฮู้ดพับหลังคอขอบไฟ RGB ปลายแขนไฟ และโลโก้จอยเกมเรืองแสงกลางหลัง · ใส่คู่หมวกเกมเมอร์ไฟซิงก์กันทั้งชุด",
  });
  var Mg_ = R;
  // geometry ที่มีไฟ RGB: สีต่อจุด + ตำแหน่งตามแนวไฟ (rgbU) ให้ ccsRgbTick ระบายทุกเฟรม
  function ccs331Rgb(geo, uf) {
    let P = geo.attributes.position, n = P.count, U = new Float32Array(n);
    for (let k = 0; k < n; k++) U[k] = uf(P.getX(k), P.getY(k), P.getZ(k), k, n);
    geo.setAttribute("rgbU", new Je(U, 1));
    geo.setAttribute("color", new Je(new Float32Array(n * 3).fill(0.6), 3));
    geo.userData.rgbFx = "gen";
    geo.userData.rgbKey = "gamer";
    return geo;
  }
  function ccs331Glow() { return ccs331Glow.m || (ccs331Glow.m = ccsRgbGlowMat("gamer", { dim: 2236962, k: 1.1 })); }
  function ccs331Tube(pts, r, closed, seg = 64, rs = 8) {   // ท่อไฟ (u ตามความยาว)
    let geo = new Yi(new Xi(pts, !!closed, "centripetal"), seg, r, rs, !!closed);
    return ccs331Rgb(geo, (x, y, z, k) => Math.floor(k / (rs + 1)) / seg);
  }
  function ccs331Live(o) { o.traverse((m) => m.isMesh && m.geometry.userData.rgbFx && typeof ccsRgbLive != "undefined" && ccsRgbLive.add(m)); return o; }
  // ---------- หมวกแก๊ปหูแมว + หูฟัง ----------
  function ccs331Hat(i, n) {
    let R0 = 0.4 * ccs323Sc(i), g = new J(), blk = ccs327M("gamerCap", { color: 1645860, roughness: 0.62, sheen: 0.6, sheenColor: new ae(5592405) }, 1), glow = ccs331Glow();
    let dome = new Mg_(ccs323Geo("gCapDome", () => ccs327Sph(1, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2)), blk); (dome.scale.set(R0 * 0.8, R0 * 0.72, R0 * 0.84), (dome.userData.seat = 1), g.add(dome));
    let band = new Mg_(ccs323Geo("gCapBand", () => new re(1, 1, 0.12, 40, 1, !0)), blk); (band.scale.set(R0 * 0.85, R0, R0 * 0.89), (band.position.y = R0 * 0.04), (band.material.side = Ke), g.add(band));
    let brim = new Mg_(ccs323Geo("gCapBrim", () => new re(1, 1, 0.05, 32, 1, !1, -Math.PI / 2, Math.PI)), blk); (brim.scale.set(R0 * 0.8, R0, R0 * 0.62), brim.position.set(0, R0 * 0.0, R0 * 0.5), (brim.rotation.x = 0.16), g.add(brim));
    let edge = []; for (let k = 0; k <= 32; k++) { let a = -Math.PI / 2 + (k / 32) * Math.PI; edge.push(new H(Math.sin(a) * R0 * 0.8, -Math.sin(Math.cos(a)) * 0.0, Math.cos(a) * R0 * 0.62)); }
    let eg = new Mg_(ccs331Tube(edge, R0 * 0.018, !1, 48, 6), glow); (eg.position.copy(brim.position), eg.rotation.copy(brim.rotation), g.add(eg));
    for (let s2 of [-1, 1]) {   // หูแมว + ไฟด้านใน
      let ear = new Mg_(ccs323Geo("gEar", () => { let q = new yt(1, 1.6, 4); q.translate(0, 0.8, 0); return q; }), blk); (ear.scale.set(R0 * 0.26, R0 * 0.32, R0 * 0.1), ear.position.set(s2 * R0 * 0.42, R0 * 0.5, -R0 * 0.04), (ear.rotation.z = -s2 * 0.28), (ear.rotation.y = s2 * 0.15), (ear.userData.noSeat = 1), g.add(ear));
      let tri = [new H(-0.62, 0.15, 0), new H(0, 1.1, 0), new H(0.62, 0.15, 0)].map((p) => p.clone());
      let rim = new Mg_(ccs331Tube(tri, 0.06, !0, 30, 5), glow); (rim.scale.set(R0 * 0.26, R0 * 0.32, R0 * 0.26), rim.position.copy(ear.position).add(new H(0, 0, R0 * 0.08)), rim.rotation.copy(ear.rotation), (rim.userData.noSeat = 1), g.add(rim));
    }
    // โลโก้อุ้งเท้าไฟ RGB ด้านหน้า
    let pawG = ccs331Rgb(new re(1, 1, 1, 18).rotateX(Math.PI / 2), (x, y) => 0.5 + y * 0.2), logo = new J();
    [[0, 0, 1.05, 0.86], [-0.95, 0.98, 0.42, 0.46], [-0.36, 1.38, 0.42, 0.46], [0.36, 1.38, 0.42, 0.46], [0.95, 0.98, 0.42, 0.46]].forEach(([x, y, sx, sy], k) => { let m = new Mg_(pawG, glow); m.position.set(x, y, 0); m.scale.set(sx, sy, 0.25); logo.add(m); });
    logo.scale.setScalar(R0 * 0.095); logo.position.copy(new H(0, R0 * 0.36, R0 * 0.72)); logo.lookAt(logo.position.clone().add(new H(0, 0.35, 1))); g.add(logo);
    g.userData.post = ccs331Headset;
    return ccs327Place(i, n, g, 0.06, -0.02, -0.12);
  }
  function ccs331Headset(g, hm) {
    let sc = hm.sc ?? 1, Mi = new Oe().multiplyMatrices(hm.Ms, g.matrixWorld).invert(), Rm = new Oe().extractRotation(Mi),
      at = (ph, th, off) => { let d = new H(Math.sin(ph) * Math.sin(th), Math.cos(th), Math.cos(ph) * Math.sin(th)); return d.clone().multiplyScalar(hm.at(d) + off * sc).add(hm.C).applyMatrix4(Mi); },
      dirL = (ph, th) => new H(Math.sin(ph) * Math.sin(th), Math.cos(th), Math.cos(ph) * Math.sin(th)).applyMatrix4(Rm).normalize(),
      blk = ccs327M("gamerSet", { color: 1315864, roughness: 0.4, clearcoat: 0.5 }, 1), pad = ccs327M("gamerPad", { color: 2499898, roughness: 0.85 }), glow = ccs331Glow();
    let bandPts = []; for (let k = 0; k <= 24; k++) { let u = k / 24, ph = u < 0.5 ? -Math.PI / 2 : Math.PI / 2, th = 1.35 * Math.abs(u - 0.5) * 2; bandPts.push(at(ph, Math.max(0.05, th), 0.05)); }
    for (let s2 of [-1, 1]) {
      let ph = s2 * Math.PI / 2, c = at(ph, 1.35, 0.06), d = dirL(ph, 1.35), cup = new J();
      let shell = new Mg_(ccs323Geo("gCup", () => new re(1, 0.92, 0.6, 28)), blk); shell.rotation.x = Math.PI / 2; shell.scale.set(0.085 * sc, 0.085 * sc, 0.085 * sc); cup.add(shell);
      let cush = new Mg_(ccs323Geo("gCush", () => new vt(1, 0.32, 10, 24)), pad); cush.scale.setScalar(0.07 * sc); cush.position.z = -0.03 * sc; cup.add(cush);
      let ringPts = []; for (let k = 0; k < 32; k++) { let a = (k / 32) * Math.PI * 2; ringPts.push(new H(Math.cos(a) * 0.068 * sc, Math.sin(a) * 0.068 * sc, 0.028 * sc)); }
      cup.add(new Mg_(ccs331Tube(ringPts, 0.009 * sc, !0, 48, 6), glow));
      cup.position.copy(c); cup.lookAt(c.clone().add(d)); g.add(cup);
      if (s2 > 0) {   // ไมค์บูมจากครอบหูข้างหนึ่งโค้งมาหน้าปาก
        let mp = [at(ph, 1.5, 0.08), at(1.15, 1.85, 0.08), at(0.55, 2.0, 0.08), at(0.25, 2.02, 0.07)];
        g.add(new Mg_(new Yi(new Xi(mp), 32, 0.008 * sc, 6, !1), blk));
        let mic = new Mg_(ccs323Geo("gMic", () => ccs327Sph(1, 12, 10)), blk); mic.scale.set(0.022 * sc, 0.018 * sc, 0.03 * sc); mic.position.copy(mp[3]); g.add(mic);
        let tip = new Mg_(ccs331Rgb(ccs327Sph(1, 10, 8), () => 0.3), glow); tip.scale.setScalar(0.009 * sc); tip.position.copy(mp[3]).add(dirL(0.25, 2.02).multiplyScalar(0.02 * sc)); g.add(tip);
      }
    }
  }
  if (typeof CCS_HAT327 != "undefined") { CCS_HAT327.Hat_RGB_Gamer = ccs331Hat; CCS_HAT327_FIT.Hat_RGB_Gamer = ["s", 0.03]; }
  // ---------- ฮู้ดดี้เกมเมอร์: ฮู้ดพับหลังคอ + ปลายแขนไฟ + โลโก้จอยกลางหลัง ----------
  function ccsOutfit331(i, a) {
    let { s, t, n } = a;
    if (s?.key !== "rgb_gamer") return;
    // v338: กลับไปใช้ชุดเกมเมอร์แบบ v335 (ฮู้ดดำ + แถบไฟ) ตามที่ผู้เล่นขอ
    let glow = ccs331Glow(), blk = ccs327M("gamerHood", { color: 1907999, roughness: 0.85, sheen: 0.8, sheenColor: new ae(4473924) }, 1);
    if (n && t.neck) {   // ฮู้ดพับอยู่หลังคอ + ขอบไฟ
      let { n: ax } = Nk(n), up = ax.clone(); up.dot(new H(0, 1, 0.35)) < 0 && up.negate();
      let C1 = ccs328Curve(n, 0.03, 0, ax), back = [], trim = [];
      for (let k = 0; k <= 20; k++) { let u = 0.1 + (k / 20) * 0.3, p = C1.getPoint(u); back.push(p.clone().addScaledVector(up, -0.005)); trim.push(p.clone().addScaledVector(up, 0.03)); }
      let roll = new Mg_(new Yi(new Xi(back), 40, 0.034, 10, !1), blk); t.neck.add(roll);
      t.neck.add(new Mg_(ccs331Tube(trim, 0.008, !1, 48, 6), glow));
      // (แถบซิปหน้าอกถูกขนแผงคอบังจนเหลือปลายโผล่เป็นเส้นลอย จึงไม่ใส่)
      ccsColBand(i, 0.03);
    }
    let by = i.backY, M = i.M;
    if (by && t.back && M) {   // โลโก้จอยเกมกลางหลัง (เส้นไฟรอบรูปจอย + ปุ่ม)
      let f = M.zB + (M.zF - M.zB) * 0.29, logo = new J(), pts = [];   // v339: ย้ายมากลางหลัง ระหว่างหมวกกับหาง (เดิม zMid+0.06 ชิดคอ ไปทับหมวก/ฮู้ด)
      for (let k = 0; k < 64; k++) { let a2 = (k / 64) * Math.PI * 2, x = Math.cos(a2), y = Math.sin(a2), w = 1 + 0.35 * Math.pow(Math.abs(x), 3), yy = y * (y < 0 ? 0.75 + 0.45 * Math.pow(Math.abs(x), 2) : 0.6); pts.push(new H(x * w * 0.12, yy * 0.12, 0)); }
      logo.add(new Mg_(ccs331Tube(pts, 0.007, !0, 80, 6), glow));
      for (let [x, y] of [[-0.075, 0.0], [-0.075, 0.0]]) { let dp = new Mg_(ccs331Rgb(new ee(0.05, 0.014, 0.01), () => 0.2), glow); dp.position.set(x, y, 0); logo.add(dp); let dp2 = dp.clone(); dp2.rotation.z = Math.PI / 2; logo.add(dp2); }
      [[0.07, 0.02], [0.095, -0.005], [0.07, -0.03], [0.045, -0.005]].forEach(([x, y], k) => { let b = new Mg_(ccs331Rgb(ccs327Sph(1, 8, 6), () => 0.25 * k), glow); b.scale.setScalar(0.011); b.position.set(x, y, 0); logo.add(b); });
      logo.position.set(0, by(f) + 0.057 * (M.H ?? 1.15), f); logo.rotation.x = -Math.PI / 2; logo.scale.setScalar(1.85 * Math.min(1.2, (M.H ?? 1.15) / 1.15)); logo.rotation.z = Math.PI;   // v339: แนบผิวเสื้อ (เดิม +0.17 ลอยเหนือหลัง) · ใหญ่ขึ้น ~50% เห็นชัด
      t.back.add(ccs331Live(logo));
    }
    let L = i.ud?.uLegA?.value ?? i.uni?.uLegA?.value, hip = i.poseMesh?.userData?.ccsG?.hip ?? 0.41;
    if (i.paws && i.pawSlots && L) i.paws.forEach((c, q) => {   // ปลายแขนไฟ RGB (ขาหน้า)
      if (!c.front) return;
      let A = L[q], tt = (0.36 - 0.12) / 0.48, x = A.x + (A.z - A.x) * tt, z = A.y + (A.w - A.y) * tt, rr = c.w * 0.9, ring = [];
      for (let k = 0; k < 40; k++) { let a2 = (k / 40) * Math.PI * 2; ring.push(new H(x + Math.cos(a2) * rr, hip * 0.36, z + Math.sin(a2) * rr * 1.1)); }
      i.pawSlots[q].add(ccs331Live(new Mg_(ccs331Tube(ring, 0.012, !0, 60, 6), glow)));
    });
  }
