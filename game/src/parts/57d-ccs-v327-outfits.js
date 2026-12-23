  // ===== v327: ชุดเดิมสมจริงขึ้นตามภาพต้นแบบ =====
  //   ฮู้ดคลุมหัว (ฮู้ดดี้ เสื้อกันฝน) · เชือกฮู้ด · ขนเฟอร์ฟูรอบคอ (ซานต้า ไวกิ้ง) · ปกระบายจีบ (เจสเตอร์)
  //   ไดโนเสาร์: ฮู้ดหัวไดโนมีฟัน หนามใหญ่ตามแนวหลัง หางไดโน · ลายพิมพ์บนชุด (เลขเสื้อ ตัวหนังสือมวยไทย) ผ่าน uDeco
  //   ของที่ใส่บนหัวโผล่เฉพาะตอนไม่ได้ใส่หมวกอื่น (เหมือนหมวกเชฟ)
  var ccs327 = { tx: {} };
  // ลายพิมพ์จาก canvas: 1 = เลขเสื้อ 7 · 4 = "มวยไทย" — ตำแหน่ง (กลาง z, กลาง y, ครึ่งกว้าง, ครึ่งสูง) หน่วยเดียวกับ side ใน shader
  var CCS_DECO_R = { 1: [0.03, 0.02, 0.075, 0.075], 4: [-0.19, -0.01, 0.066, 0.027] };
  function ccsDecoTex(k) {
    if (ccs327.tx[k]) return ccs327.tx[k];
    let cv = document.createElement("canvas"), g = cv.getContext("2d");
    if (k === 1) {   // เลขเสื้อกีฬา: ตัวเลขขาวขอบน้ำเงินเข้ม + แถบดาวเล็กด้านบน
      ((cv.width = 256), (cv.height = 256));
      g.textAlign = "center"; g.textBaseline = "middle";
      g.font = "900 200px 'Arial Black', Impact, Mitr,sans-serif";
      g.lineJoin = "round"; g.lineWidth = 26; g.strokeStyle = "#14204a"; g.strokeText("7", 128, 140);
      g.fillStyle = "#fbfaf4"; g.fillText("7", 128, 140);
      g.font = "900 34px Mitr,sans-serif"; g.fillStyle = "#fbfaf4"; g.fillText("★ ★ ★", 128, 22);
    } else if (k === 4) {   // ตัวหนังสือ "มวยไทย" สีทอง ขอบแดงเข้ม แบบกางเกงมวยจริง
      ((cv.width = 512), (cv.height = 204));
      g.textAlign = "center"; g.textBaseline = "middle";
      g.font = "800 150px 'Kanit', 'Prompt', 'Sarabun', 'Leelawadee UI', Tahoma, Mitr,sans-serif";
      g.lineJoin = "round"; g.lineWidth = 22; g.strokeStyle = "#5a0710"; g.strokeText("มวยไทย", 256, 112);
      let gr = g.createLinearGradient(0, 40, 0, 180);
      (gr.addColorStop(0, "#fff1a8"), gr.addColorStop(0.5, "#f3c33f"), gr.addColorStop(1, "#b9831c"));
      g.fillStyle = gr; g.fillText("มวยไทย", 256, 112);
    }
    let t = new ut(cv);
    return (ccs327.tx[k] = t);
  }
  function ccsDecoSet(d, k) {
    let r = CCS_DECO_R[k];
    if (!r || !d.uDecoTx) return;
    (d.uDecoTx.value = ccsDecoTex(k)), d.uDecoR.value.set(r[0], r[1], r[2], r[3]);
  }
  // ---------- ฮู้ด ----------
  //   โดมคลุมหัวเว้นช่องหน้า (ผ้าสองชั้น: ด้านนอกสีชุด ด้านในซับ) + ขอบช่องหน้าพับหนา + รอยย่นผ้า
  // v327: โดมคลุมหัวเจาะช่องหน้าเป็นวงรี (ตรงหน้าน้อง) — ไม่ผ่ากลางยอดหัวแบบเดิม จึงคลุมหน้าผากถึงท้ายทอยเต็ม
  //   op = [ครึ่งกว้าง, ครึ่งสูง, กลางแนวตั้ง] ในพิกัดทรงกลมหน่วย · th = ขอบล่างของโดม (มุมจากยอด)
  function ccs327OvalIn(v, op) { return v.z > 0 && Math.pow(v.x / op[0], 2) + Math.pow((v.y - op[2]) / op[1], 2) < 1; }
  function ccs327OvalGeo(lo, op, th, amp) {
    let q = new we(1, lo ? 36 : 56, lo ? 22 : 34, 0, Math.PI * 2, 0, th), P = q.attributes.position, I = q.index.array, keep = [], v = new H();
    for (let k = 0; k < I.length; k += 3) {
      let cx = 0, cy = 0, cz = 0;
      for (let j = 0; j < 3; j++) (v.fromBufferAttribute(P, I[k + j]), (cx += v.x / 3), (cy += v.y / 3), (cz += v.z / 3));
      ccs327OvalIn(v.set(cx, cy, cz), op) || keep.push(I[k], I[k + 1], I[k + 2]);
    }
    q.setIndex(keep);
    return amp ? ccs323Crumple(q, amp, 7, 11) : (q.computeVertexNormals(), q);
  }
  function ccs327OvalRim(op, th, R, sy, sz) {   // จุดตามขอบช่องหน้า (ตัดกับขอบล่างของโดม)
    let pts = [], yMin = Math.cos(th);
    for (let k = 0; k <= 40; k++) {
      let a = Math.PI * 0.5 + (k / 40) * Math.PI * 2, x = Math.cos(a) * op[0], y = Math.max(yMin + 0.02, op[2] + Math.sin(a) * op[1]), z = Math.sqrt(Math.max(0.0001, 1 - x * x - y * y));
      pts.push(new H(x * R, y * R * (sy ?? 1), z * R * (sz ?? 1)));
    }
    return pts;
  }
  function ccs327HoodGeo(lo, r, gap, th) {
    return ccs327OvalGeo(lo, [0.74, 0.74, -0.1], th, 0.035);
  }
  function ccs327Hood(i, n, col, lining, opt = {}) {
    let g = new J(), lo = ccs323Lo(), sc = ccs323Sc(i), R0h = 0.4 * sc,
      gap = opt.gap ?? 1.55, th = opt.th ?? Math.PI * 0.8,
      m = ccs323Mat("hood" + col, { color: col, roughness: opt.rough ?? 0.88, side: Ke }),
      mi = ccs323Mat("hoodIn" + lining, { color: lining, roughness: 0.95, side: Ke }),
      out = new R(ccs323Geo("hoodO" + lo + gap, () => ccs327HoodGeo(lo, 1, gap, th)), m),
      inn = new R(ccs323Geo("hoodI" + lo + gap, () => ccs327HoodGeo(lo, 0.965, gap, th)), mi);
    (out.scale.setScalar(R0h), inn.scale.setScalar(R0h * 0.955), g.add(out), g.add(inn));
    // ขอบช่องหน้า: ท่อผ้าพับรอบช่องวงรี
    let pts = ccs327OvalRim([0.74, 0.74, -0.1], th, R0h * 1.0);
    let rim = new R(new Yi(new Xi(pts, !0, "centripetal"), 64, R0h * 0.04, 8, !0), m);
    g.add(rim);
    if (opt.brim) {   // เสื้อกันฝน: ปีกหน้าฮู้ดยื่นกันฝน
      let b = new R(ccs323Geo("hoodBrim2" + lo, () => { let q = new we(1, lo ? 20 : 32, 6, Math.PI / 2 - 0.85, 1.7, 0, Math.PI / 2); q.scale(1, 0.12, 1); return q; }), m);
      (b.scale.set(R0h * 0.78, R0h, R0h * 0.6), b.position.set(0, R0h * 0.6, R0h * 0.55), (b.rotation.x = 0.35), g.add(b));
    }
    if (opt.ears) {   // ฮู้ดหูหมี (ฮู้ดดี้) — หูผ้าเล็กสองข้าง
      for (let s2 of [-1, 1]) {
        let e2 = new R(ccs323Geo("hoodEar", () => ccs323Crumple(new we(1, 14, 10), 0.03, 4, 3)), m);
        (e2.scale.set(R0h * 0.2, R0h * 0.2, R0h * 0.1), e2.position.set(s2 * R0h * 0.6, R0h * 0.78, -R0h * 0.05), (e2.rotation.z = -s2 * 0.5), g.add(e2));
      }
    }
    let p = ccs323HeadAt(i, n, opt.up ?? 0.0, opt.fwd ?? 0.0);
    (g.position.copy(p), (g.rotation.x = opt.tilt ?? -0.18));
    return g;
  }
  // ฮู้ดคลุมหัว → ตัดขนในฮู้ด แต่เว้นขนหน้า (hd.z ด้านหน้า) — แบบเดียวกับหมวกคลุมหัว
  function ccs327HoodCut(i) {
    let u = i.ud;
    if (!u?.uHatCut || !i.chowF) return;
    (u.uHatCut.value.set(0, 0.98, -0.2, -0.3), (u.uHatHole.value = 0.42), (i.ccsHatEar = 0.85));
  }
  // เชือกฮู้ดสองเส้นห้อยหน้าอก ปลายมีหัวพลาสติก
  function ccs327Strings(n, col) {
    let g = new J(), m = ccs323Mat("hoodStr" + col, { color: col, roughness: 0.8 }), am = ccs323Mat("aglet", { color: 14277081, roughness: 0.3, metalness: 0.6 });
    let f = n.ring[36].clone().setLength(n.ring[36].length() + 0.03),
      dn = n.chest ? n.chest.clone().sub(f).normalize() : new H(0, -1, 0.3).normalize();
    for (let s2 of [-1, 1]) {
      let a = f.clone().add(new H(s2 * 0.045, 0.01, 0)), b = a.clone().addScaledVector(dn, 0.07).add(new H(s2 * 0.006, 0, 0.012)), c = a.clone().addScaledVector(dn, 0.14).add(new H(s2 * 0.004, 0, 0.018));
      let cv = new Xi([a, b, c]), tb = new R(new Yi(cv, 12, 0.0055, 6, !1), m);
      g.add(tb);
      let ag = new R(ccs323Geo("aglet", () => new re(0.0075, 0.0068, 0.026, 8)), am);
      (ag.position.copy(c).addScaledVector(dn, 0.012), ag.quaternion.setFromUnitVectors(new H(0, 1, 0), dn), g.add(ag));
    }
    return g;
  }
  // ---------- ขนเฟอร์ฟูรอบคอ (ซานต้า ไวกิ้ง) ----------
  //   ท่อนุ่มตามวงคอ + ปอยขนเล็กเรียงรอบ (instanced) ชี้ออกหลายทิศ → ดูเป็นขนสัตว์ ไม่ใช่ท่อเรียบ
  function ccs327FurRing(n, col, off, rad, tufts) {
    let g = new J(), lo = ccs323Lo(), m = ccs323Mat("furR" + col, { color: col, roughness: 1 });
    g.add(mb(n, off, rad, m));
    let cnt = lo ? Math.round(tufts * 0.5) : tufts, base = ccs323Geo("furTuft", () => { let q = new we(1, 6, 5); q.scale(0.55, 1, 0.55); q.translate(0, 0.7, 0); return q; }),
      M4 = new Oe(), q4 = new At(), up = new H(0, 1, 0), sv = new H(), rnd = 0.5, parts = [];
    for (let k = 0; k < cnt; k++) {
      rnd = (rnd * 9301 + 49297) % 233280;
      let r1 = rnd / 233280, idx = (k / cnt) * 48, i0 = Math.floor(idx) % 48, i1 = (i0 + 1) % 48,
        p = n.ring[i0].clone().lerp(n.ring[i1], idx - Math.floor(idx)), o = p.clone().normalize();
      p.setLength(p.length() + off);
      rnd = (rnd * 9301 + 49297) % 233280;
      let r2 = rnd / 233280, tang = n.ring[i1].clone().sub(n.ring[i0]).normalize(), axn = new H().crossVectors(o, tang).normalize();
      let dir = o.clone().multiplyScalar(0.35).addScaledVector(axn, (r1 - 0.5) * 1.4).addScaledVector(tang, (r2 - 0.5) * 1.4).normalize();
      p.addScaledVector(axn, (r2 - 0.5) * rad * 1.2);
      q4.setFromUnitVectors(up, dir);
      let s3 = rad * (0.55 + 0.5 * r1);
      (sv.set(s3 * 1.1, s3 * 0.9, s3 * 1.1), M4.compose(p, q4, sv), parts.push(base.clone().applyMatrix4(M4)));
    }
    return (g.add(new R(ccs327Merge(parts), m)), g);
  }
  // รวมหลายชิ้นเป็นเรขาคณิตเดียว (position/normal/index) — วาดครั้งเดียว
  function ccs327Merge(list) {
    let pos = [], nor = [], idx = [], off = 0;
    for (let q of list) {
      let P = q.attributes.position, N = q.attributes.normal, I = q.index;
      for (let k = 0; k < P.count; k++) (pos.push(P.getX(k), P.getY(k), P.getZ(k)), nor.push(N.getX(k), N.getY(k), N.getZ(k)));
      if (I) for (let k = 0; k < I.count; k++) idx.push(I.getX(k) + off);
      else for (let k = 0; k < P.count; k++) idx.push(k + off);
      off += P.count;
    }
    let g = new qe();
    return (g.setAttribute("position", new Je(new Float32Array(pos), 3)), g.setAttribute("normal", new Je(new Float32Array(nor), 3)), g.setIndex(idx), g);
  }
  // ---------- ปกระบายจีบตัวตลก ----------
  function ccs327Ruff(n) {
    let lo = ccs323Lo(), N = lo ? 48 : 96, pos = [], col = [], idxs = [],
      cols = [new ae(14359080), new ae(1744456), new ae(16765440)], tip = new ae(16769400),
      a0 = n.ring[0], a1 = n.ring[12], axn = new H().crossVectors(a0, a1).normalize();
    if (axn.y < 0) axn.negate();
    for (let k = 0; k <= N; k++) {
      let t2 = (k % N) / N * 48, i0 = Math.floor(t2) % 48, i1 = (i0 + 1) % 48,
        p = n.ring[i0].clone().lerp(n.ring[i1], t2 - Math.floor(t2)), o = p.clone().normalize(),
        z = (k % 2 ? 1 : -1) * 0.022, c = cols[Math.floor(k / (N / 12)) % 3];
      let inn = p.clone().addScaledVector(o, 0.045), outer = p.clone().addScaledVector(o, 0.13).addScaledVector(axn, z * 1.5 - 0.02);
      pos.push(inn.x, inn.y, inn.z, outer.x, outer.y, outer.z);
      col.push(c.r, c.g, c.b, c.r * 0.6 + tip.r * 0.4, c.g * 0.6 + tip.g * 0.4, c.b * 0.6 + tip.b * 0.4);
      if (k < N) { let b = k * 2; idxs.push(b, b + 1, b + 2, b + 1, b + 3, b + 2); }
    }
    let geo = new qe();
    (geo.setAttribute("position", new Je(new Float32Array(pos), 3)), geo.setAttribute("color", new Je(new Float32Array(col), 3)), geo.setIndex(idxs), geo.computeVertexNormals());
    let m = ccs323Mat("ruff", { vertexColors: !0, roughness: 0.6, side: Ke }), g = new J(), r2 = new R(geo, m);
    g.add(r2);
    // กระดิ่งทองเล็กที่ปลายจีบ (ทุก 8 จีบ)
    let bm = ccs323Mat("bellG", { color: 15912006, roughness: 0.25, metalness: 0.9 });
    for (let k = 0; k < 12; k++) {
      let t2 = (k / 12) * 48 + 2, i0 = Math.floor(t2) % 48, p = n.ring[i0].clone(), o = p.clone().normalize(),
        b = new R(ccs323Geo("jBell", () => new we(0.012, 10, 8)), bm);
      (b.position.copy(p).addScaledVector(o, 0.14).addScaledVector(axn, -0.03), g.add(b));
    }
    return g;
  }
  // ---------- ไดโนเสาร์ ----------
  //   ฮู้ดหัวไดโน: โดมเขียวมีจมูกยื่น ฟันขาวสามเหลี่ยมรอบขอบช่องหน้า ตากลมบนหัว รูจมูก
  function ccs327DinoHood(i, n) {
    let lo = ccs323Lo(), sc = ccs323Sc(i), R0h = 0.4 * sc,
      g = ccs327Hood(i, n, 3383368, 15132320, { gap: 1.45, th: Math.PI * 0.8, rough: 0.8, tilt: -0.22 }),
      gm = ccs323Mat("hood3383368", { color: 3383368, roughness: 0.8, side: Ke }),
      tm = ccs323Mat("dinoTooth", { color: 16316658, roughness: 0.45 }),
      em = ccs323Mat("dinoEyeW", { color: 16645629, roughness: 0.3 }), pm = ccs323Mat("dinoEyeP", { color: 1118481, roughness: 0.2 });
    // จมูก/ปากบนยื่นเหนือหน้าผาก
    let snout = new R(ccs323Geo("dinoSnout" + lo, () => { let q = new we(1, lo ? 18 : 28, lo ? 12 : 18, 0, Math.PI * 2, 0, Math.PI * 0.55); return ccs323Crumple(q, 0.02, 5, 7); }), gm);
    (snout.scale.set(R0h * 0.62, R0h * 0.42, R0h * 0.7), snout.position.set(0, R0h * 0.8, R0h * 0.3), (snout.rotation.x = 0.05), g.add(snout));
    for (let s2 of [-1, 1]) {   // รูจมูก + ตาโต
      let ns = new R(ccs323Geo("dinoNos", () => new we(1, 8, 6)), pm);
      (ns.scale.set(R0h * 0.04, R0h * 0.025, R0h * 0.03), ns.position.set(s2 * R0h * 0.16, R0h * 1.0, R0h * 0.86), g.add(ns));
      let ew = new R(ccs323Geo("dinoEye", () => new we(1, 14, 10)), em);
      (ew.scale.setScalar(R0h * 0.15), ew.position.set(s2 * R0h * 0.42, R0h * 1.06, R0h * 0.08), g.add(ew));
      let ep = new R(ccs323Geo("dinoEye", () => new we(1, 14, 10)), pm);
      (ep.scale.setScalar(R0h * 0.075), ep.position.set(s2 * R0h * 0.46, R0h * 1.1, R0h * 0.2), g.add(ep));
    }
    // ฟันบน: ใต้ขอบจมูก · ฟันข้าง: ตามขอบช่องหน้า
    let tg = ccs323Geo("dinoToothG", () => new yt(1, 1, 4));
    for (let k = 0; k < 7; k++) {
      let a = (k / 6 - 0.5) * 2.0, t3 = new R(tg, tm);
      (t3.scale.set(R0h * 0.05, R0h * 0.12, R0h * 0.05), t3.position.set(Math.sin(a) * R0h * 0.55, R0h * 0.55, R0h * 0.3 + Math.cos(a) * R0h * 0.6), (t3.rotation.x = Math.PI), g.add(t3));
    }
    for (let s2 of [-1, 1]) for (let k = 0; k < 4; k++) {
      let theta = 1.15 + k * 0.3, phi = Math.PI / 2 + s2 * 0.73, t3 = new R(tg, tm),
        pp = new H(-Math.cos(phi) * Math.sin(theta), Math.cos(theta), Math.sin(phi) * Math.sin(theta)).multiplyScalar(R0h * 1.02);
      (t3.scale.set(R0h * 0.045, R0h * 0.1, R0h * 0.045), t3.position.copy(pp), t3.lookAt(0, pp.y, R0h * 2), t3.rotateX(Math.PI / 2), t3.rotateZ(s2 * -1.2), g.add(t3));
    }
    return g;
  }
  // หนามหลังไดโน: แผ่นโค้งมน เรียงจากต้นคอถึงสะโพก ใหญ่ตรงกลาง สีเหลืองอมส้ม
  function ccs327DinoSpikes(i) {
    let g = new J(), back = i.backY, M = i.M, lo = ccs323Lo();
    if (!back || !M) return g;
    let m = ccs323Mat("dinoSpike", { color: 16100938, roughness: 0.55 }),
      geo = ccs323Geo("dinoPlate" + lo, () => { let q = new we(1, lo ? 10 : 16, lo ? 8 : 12, 0, Math.PI * 2, 0, Math.PI / 2); q.scale(0.32, 1, 1); return q; });
    let z0 = M.zF - 0.02, z1 = M.zB + 0.2, cnt = 6;
    for (let k = 0; k < cnt; k++) {
      let f = k / (cnt - 1), z = z0 + (z1 - z0) * f, sz = 0.1 + 0.05 * Math.sin(f * Math.PI), p = new R(geo, m);
      (p.scale.set(sz, sz * 1.9, sz * 1.05), p.position.set(0, back(z) + 0.035, z), (p.rotation.x = -0.15), g.add(p));
    }
    return g;
  }
  // หางไดโน: กรวยโค้งเรียวยาวจากก้นลงพื้น เขียวท้องเหลือง หนามเล็กบนหาง
  function ccs327DinoTail(i) {
    let g = new J(), back = i.backY, M = i.M, lo = ccs323Lo();
    if (!back || !M) return g;
    let sc = ccs323Sc(i), z = M.zB - 0.04, y = (M.hip ?? 0.41) * 1.2,
      pts = [new H(0, y, z + 0.08), new H(0, y - 0.02 * sc, z - 0.22 * sc), new H(0, y - 0.14 * sc, z - 0.46 * sc), new H(0.04, Math.max(0.07, y - 0.34 * sc), z - 0.7 * sc)],
      cv = new Xi(pts), seg = lo ? 16 : 28, geo = new Yi(cv, seg, 1, lo ? 8 : 14, !1),
      P = geo.attributes.position, v = new H(), cp = new H();
    for (let k = 0; k < P.count; k++) {   // เรียวจากโคนถึงปลาย
      let t2 = Math.floor(k / ((lo ? 8 : 14) + 1)) / seg;
      cv.getPointAt(Math.min(1, t2), cp); v.fromBufferAttribute(P, k).sub(cp);
      let r = (0.13 * Math.pow(1 - t2, 0.8) + 0.014) * sc; v.setLength(r).add(cp); P.setXYZ(k, v.x, v.y, v.z);
    }
    geo.computeVertexNormals();
    let m = ccs323Mat("dinoTail", { color: 3383368, roughness: 0.8 }), t = new R(geo, m);
    g.add(t);
    let sm = ccs323Mat("dinoSpike", { color: 16100938, roughness: 0.55 });
    for (let k = 1; k < 5; k++) {
      let f = k / 5, p = cv.getPointAt(f), tg = cv.getTangentAt(f), r = (0.11 * Math.pow(1 - f, 0.8) + 0.012) * sc,
        s3 = new R(ccs323Geo("dinoPlate" + lo, () => { let q = new we(1, lo ? 10 : 16, lo ? 8 : 12, 0, Math.PI * 2, 0, Math.PI / 2); q.scale(0.32, 1, 1); return q; }), sm);
      (s3.scale.set(0.05 * (1 - f * 0.6), 0.07 * (1 - f * 0.6), 0.05), s3.position.copy(p).add(new H(0, r * 0.85, 0)), (s3.rotation.x = Math.atan2(-tg.y, -tg.z) * 0.5), g.add(s3));
    }
    return g;
  }
  // ---------- ตัวเลือกตามชุด (เรียกหลัง ccsOutfit323) ----------
  function ccsOutfit327(i, a) {
    let { s, e, t, n } = a, k = s?.key;
    if (!k) return;
    let free = !e.head && t.head,
      fitH = (h) => { let hm = typeof ccs327HeadMap == "function" && ccs327HeadMap(i); if (hm) try { ccs327Conform(h, hm, 0.4 * hm.sc, 0.04 * hm.sc); } catch (er) {} return h; };   // ฮู้ดแนบหัวจริง
    if (k === "hoodie") {
      free && (t.head.add(fitH(ccs327Hood(i, n, 8378548, 15724527, { ears: !0 }))), ccs327HoodCut(i));
      !e.neck && t.neck && n && t.neck.add(ccs327Strings(n, 15724527));
    }
    if (k === "raincoat") {
      free && (t.head.add(fitH(ccs327Hood(i, n, 16107290, 15921906, { brim: !0, rough: 0.35, gap: 1.7 }))), ccs327HoodCut(i));
    }
    if (k === "folk_santa" && !e.neck && t.neck && n) (t.neck.add(ccs327FurRing(n, 16316404, 0.05, 0.034, 190)), ccsColBand(i, 0.05));
    if (k === "folk_viking" && !e.neck && t.neck && n) (t.neck.add(ccs327FurRing(n, 8410176, 0.052, 0.036, 190)), ccsColBand(i, 0.052));
    if (k === "folk_jester" && !e.neck && t.neck && n) (t.neck.add(ccs327Ruff(n)), ccsColBand(i, 0.05));
    if (k === "folk_dino") {
      free && (t.head.add(fitH(ccs327DinoHood(i, n))), ccs327HoodCut(i));
      if (t.back) (t.back.add(ccs327DinoSpikes(i)), t.back.add(ccs327DinoTail(i)));
    }
  }
