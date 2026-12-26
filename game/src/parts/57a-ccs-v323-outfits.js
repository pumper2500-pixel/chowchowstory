  // v323: ชุดใหม่ 5 ชุด — เชฟน้อย · ไลฟ์การ์ด · นักบินอวกาศ · เสื้อฮาวาย · นักมวยไทย
  //   ลายผ้า/รอยย่น/ผ้าพลิ้วอยู่ใน shader ตัวน้อง (pat 18–22) · ไฟล์นี้สร้างของประกอบชุดแบบ 3 มิติ
  //   ของที่ห้อย/ปลายผ้า (พู่หมวกเชฟ หางมงคล ห่วงยาง ถังออกซิเจน) แกว่งตามจังหวะเดินใน ccsOutfitTick
  //   วัสดุและรูปทรงสร้างครั้งเดียวแล้วใช้ซ้ำ (ไม่คอมไพล์ shader ใหม่ทุกครั้งที่เปลี่ยนชุด) · มือถือกราฟิกต่ำใช้ segment น้อยลง
  var ccs323 = { m: {}, g: {}, sway: new Set() };
  function ccs323Lo() {
    return typeof si != "undefined" && si !== "high";
  }
  function ccs323Mat(k, o) {
    return ccs323.m[k] ?? (ccs323.m[k] = new X(Object.assign({ roughness: 0.85, metalness: 0 }, o)));
  }
  function ccs323Geo(k, f) {
    return ccs323.g[k] ?? (ccs323.g[k] = f());
  }
  // รอยย่นผ้าบนรูปทรง: ดันจุดเข้าออกตามมุมรอบแกน + noise เบา ๆ (ผ้าไม่เรียบเป๊ะเหมือนพลาสติก)
  function ccs323Crumple(g, amp, folds, seed = 1) {
    let p = g.attributes.position, v = new H();
    for (let k = 0; k < p.count; k++) {
      v.fromBufferAttribute(p, k);
      let a = Math.atan2(v.z, v.x),
        w = Math.sin(a * folds + v.y * 9 + seed) * 0.6 + Math.sin(a * (folds * 2.3) - v.y * 23 + seed * 3) * 0.25 + Math.sin(v.x * 41 + v.y * 37 + v.z * 29 + seed) * 0.15,
        r = Math.hypot(v.x, v.z);
      r > 1e-4 && ((v.x += (v.x / r) * w * amp), (v.z += (v.z / r) * w * amp));
      p.setXYZ(k, v.x, v.y, v.z);
    }
    return (g.computeVertexNormals(), g);
  }
  function ccs323Sc(i) {
    return (i.M?.H ?? 1.15) / 1.15;
  }
  // ตำแหน่งบนหัว (เทียบช่องใส่หมวก) — up/fwd หน่วยเดียวกับ CCS_HATFIT (จากกลางหัวฟู)
  function ccs323HeadAt(i, n, up, fwd) {
    let t = i.slots.head, b0 = t.userData.b0, sc = ccs323Sc(i);
    if (i.chowF && b0) return new H(CCS_HC[0] * sc - b0.x, (CCS_HC[1] + up) * sc - b0.y, (CCS_HC[2] + fwd) * sc - b0.z);
    return new H(0, (n?.hatY ?? 0) + (up - 0.16) * sc * 0.8, fwd * sc * 0.8);
  }
  function ccs323HatCut(i, tilt) {
    let u = i.ud;
    if (!u?.uHatCut || !i.chowF) return;
    (u.uHatCut.value.set(0, Math.cos(tilt), Math.sin(tilt), 0.42), (u.uHatHole.value = 2), (i.ccsHatEar = 0.85));
  }
  function ccs323AddSway(o, i, amp, ax, ph, k) {
    o.userData.ccsSway = { i, amp, ax, ph, k: k ?? 1, r0: o.rotation.clone() };
    ccs323.sway.add(o);
  }
  // ทุกเฟรม: ของห้อยแกว่งตามจังหวะก้าว (uPhase/uAmp ของตัวน้อง) + ลมโชยเบา ๆ ตอนยืน
  function ccsOutfitTick() {
    let t = performance.now() / 1000;
    typeof ccsWL != "undefined" && (ccsWL.uT.value = t % 1000);   // v325: เวลาให้ผ้าพลิ้วตอนยืน
    typeof ccsFlyTick == "function" && ccsFlyTick(); typeof ccs328FlapTick == "function" && ccs328FlapTick();   // v328: ปีกกระพือ
    if (!ccs323.sway.size) return;
    for (let o of ccs323.sway) {
      let s = o.userData.ccsSway;
      if (!o.parent || !s) {
        ccs323.sway.delete(o);
        continue;
      }
      if (s.head === undefined) { s.head = !1; for (let q = o.parent; q; q = q.parent) if (q === s.i.slots?.head) { s.head = !0; break; } }
      if (s.head) { o.rotation.copy(s.r0); continue; }   // v339: ของบนหมวกนิ่ง ไม่แกว่งตามก้าวเดิน (ผู้เล่นขอให้หมวกเป็นวัตถุนิ่ง)
      let u = s.i.uni, ph = u?.uPhase?.value ?? 0, am = Math.min(1, (u?.uAmp?.value ?? 0) * 2.2),
        w = (Math.sin(ph * 2 * s.k + s.ph) * am + Math.sin(t * 1.7 + s.ph) * 0.35 * (1 - 0.6 * am)) * s.amp;
      o.rotation.copy(s.r0);
      s.ax === "x" ? (o.rotation.x += w) : s.ax === "z" ? (o.rotation.z += w) : ((o.rotation.x += w), (o.rotation.z += w * 0.6));
    }
  }
  // ---------- หมวก ----------
  function ccs323Toque(sc) {   // หมวกเชฟทรงสูง: แถบผ้าจีบรอบหัว + ยอดฟูพองเป็นก้อนเมฆ มีรอยย่น
    let g = new J(), lo = ccs323Lo(), m = ccs323Mat("toque", { color: 16316922, roughness: 0.92 }),
      band = ccs323Geo("toqueBand" + lo, () => ccs323Crumple(new re(0.3, 0.29, 0.13, lo ? 20 : 36, lo ? 3 : 6, !0), 0.006, 14, 2)),
      puff = ccs323Geo("toquePuff" + lo, () => {
        let q = new we(0.36, lo ? 20 : 36, lo ? 14 : 24);
        q.scale(1, 0.62, 1);
        return ccs323Crumple(q, 0.018, 9, 5);
      }),
      b = new R(band, m);
    b.position.y = 0.065;
    let top = new J();
    top.position.y = 0.13;
    let p = new R(puff, m);
    p.position.y = 0.17;
    top.add(p);
    for (let k = 0; k < 6; k++) {   // ก้อนพองรอบขอบ (ผ้าล้นออกจากแถบ)
      let a = (k / 6) * Math.PI * 2, s = new R(ccs323Geo("toqueBall" + lo, () => ccs323Crumple(new we(0.13, lo ? 10 : 16, lo ? 8 : 12), 0.008, 5, 7)), m);
      (s.position.set(Math.cos(a) * 0.25, 0.06, Math.sin(a) * 0.25), top.add(s));
    }
    (g.add(b), g.add(top), g.scale.setScalar(sc), (g.userData.top = top));
    return g;
  }
  function ccs323Helmet(sc) {   // หมวกแก้วนักบินอวกาศ: แก้วใส มีแสงสะท้อน ขอบล่างโลหะ
    let g = new J(), lo = ccs323Lo(),
      glass = ccs323Mat("glass", { color: 14548991, roughness: 0.04, metalness: 0.2, transparent: !0, opacity: 0.16, depthWrite: !1, side: Ke }),
      shine = ccs323.m.shine ?? (ccs323.m.shine = new be({ color: 16777215, transparent: !0, opacity: 0.32, depthWrite: !1 })),
      s = new R(ccs323Geo("bubble" + lo, () => new we(0.5, lo ? 24 : 40, lo ? 16 : 28, 0, Math.PI * 2, 0, Math.PI * 0.8)), glass);
    s.renderOrder = 4;
    g.add(s);
    let hl = new R(ccs323Geo("bubbleHL", () => new we(0.5, 12, 8, -0.5, 0.5, 0.55, 0.35)), shine);   // แสงสะท้อนบนแก้ว
    (hl.scale.setScalar(1.005), (hl.renderOrder = 5), g.add(hl));
    let rim = new R(ccs323Geo("bubbleRim" + lo, () => new vt(0.3, 0.04, lo ? 6 : 10, lo ? 24 : 40)), ccs323Mat("suitGrey", { color: 10132650, roughness: 0.4, metalness: 0.55 }));
    (rim.rotation.x = Math.PI / 2), (rim.position.y = -0.4), typeof CCS_GARB3D == "undefined" && g.add(rim);   // v377: ใช้วงคอโลหะชิ้นใหม่แทน
    g.scale.setScalar(sc);
    return g;
  }
  function ccs323Mongkol(sc) {   // มงคล: เชือกถักเกลียวแดงขาวคาดหัว + หางมงคลห้อยด้านหลัง
    let g = new J(), lo = ccs323Lo(),
      m = ccs323Mat("mongkol", { vertexColors: !0, roughness: 0.75 }),
      ring = ccs323Geo("mongkolRing" + lo, () => {
        let q = new vt(0.29, 0.036, lo ? 8 : 12, lo ? 48 : 96), p = q.attributes.position, c = [], v = new H();
        for (let k = 0; k < p.count; k++) {
          v.fromBufferAttribute(p, k);
          let a = Math.atan2(v.y, v.x), r = Math.hypot(v.x, v.y) - 0.29, b = Math.atan2(v.z, r),
            st = Math.sin(a * 22 + b * 2) > 0;   // ลายเกลียวถัก
          c.push(...(st ? [0.82, 0.07, 0.1] : [0.97, 0.95, 0.92]));
        }
        return (q.setAttribute("color", new Fe(c, 3)), q);
      }),
      r = new R(ring, m);
    ((r.rotation.x = Math.PI / 2), g.add(r));
    let tail = new J();
    tail.position.set(0, 0, -0.29);
    for (let s2 of [-1, 1]) {   // หางมงคลสองเส้นห้อยลง
      let crv = new Xi([new H(s2 * 0.02, 0, 0), new H(s2 * 0.03, -0.08, -0.06), new H(s2 * 0.04, -0.2, -0.08), new H(s2 * 0.05, -0.3, -0.06)]),
        tb = new R(new Yi(crv, lo ? 10 : 20, 0.018, lo ? 5 : 8, !1), m);
      tail.add(tb);
    }
    g.add(tail);
    g.userData.tail = tail;
    g.scale.setScalar(sc);
    return g;
  }
  // v327: มงคลวัดตามหัวจริง — หาขอบผิวหัวรอบวง (72 ทิศ) จากโมเดลตัวน้อง แล้ววางเชือกแนบผิวพอดี
  //   + แหวกขนใต้เชือกเป็นร่อง (uHbN) → เชือกเห็นรอบหัวทุกมุม ไม่จมขน · หางมงคลห้อยจากจุดหลังหัว
  // v327: ตำแหน่งผิวหัวหลังเชเดอร์ทำหัวฟูกลม (สูตรเดียวกับ vertex shader ของตัวน้อง: พองรอบแกน + ดึงเป็นลูกบอล)
  // v377: ค่าคงที่ของหัว/ตัวคิดครั้งเดียว แล้วคำนวณเป็นตัวเลขล้วน (เดิมสร้างอาเรย์ใหม่ทุกจุดทุกรอบ → เปลี่ยนหมวกแล้วภาพสะดุด)
  function ccsSkinFn(i) {
    const G = i.poseMesh.userData.ccsG, U = (n) => (i.uni?.[n] ?? i.ud?.[n])?.value, uH = G.H, uL = G.L, uHX = G.headX ?? 0, nk = U("uNeck"), uPuff = U("uPuff") ?? 0.075, uHip = G.hip ?? 0.41 * uH, uZB = G.zB ?? -0.5 * uL, uNoseZ = G.noseZ,
      hy = nk.y + 0.19 * uH, hz = nk.z + 0.07 * uL, say = uHip * 1.25, saz = uZB + 0.05 * uL, aby = nk.y - 0.02 * uH - say, abz = nk.z - 0.02 * uL - saz, ab2 = 1 / (aby * aby + abz * abz), nky = nk.y, nkz = nk.z;
    const ss = (a, b, x) => { let t = (x - a) / (b - a); t = t < 0 ? 0 : t > 1 ? 1 : t; return t * t * (3 - 2 * t); };
    return (x, y, z, aE, hood, o, q) => {
      let tt = ((y - say) * aby + (z - saz) * abz) * ab2; tt = tt < 0 ? 0 : tt > 1 ? 1 : tt;
      const spy = say + aby * tt, spz = saz + abz * tt, hw = ss(nkz - 0.06 * uL, nkz + 0.1 * uL, z) * ss(nky - 0.16 * uH, nky + 0.04 * uH, y), legM = ss(uHip * 0.15, uHip, y), mq = (z - (nkz - 0.03 * uL)) / (0.16 * uL), mane = Math.exp(-(mq * mq)) * ss(uHip * 0.6, uHip * 1.3, y),
        sBody = uPuff * (3 + 2.8 * mane) * (0.55 + 0.45 * legM), top = ss(hy - 0.02 * uH, hy + 0.2 * uH, y), front = ss(hz + 0.04 * uL, uNoseZ, z), sHead = uPuff * (1.8 + 1.4 * top * (1 - front)), f = (sBody + (sHead - sBody) * hw) * (1 - 0.45 * aE);
      let ox = (x - uHX * hw) * f, oy = (y - (spy + (hy - spy) * hw)) * f, oz = (z - (spz + (hz - spz) * hw)) * f;
      oz -= hw * front * 0.035 * uL * ss(0, 1, 1 - top); oy *= legM + (1 - legM) * hw;
      if (!hood && hw > 0) {
        const rx = x - uHX, ry = y - hy, rz = z - hz, rl = Math.max(Math.sqrt(rx * rx + ry * ry + rz * rz), 1e-4), chk = front * (1 - ss(0.07 * uL, 0.15 * uL, Math.abs(rx))), sph = hw * (1 - chk) * ss(hy - 0.24 * uH, hy, y) * 0.65, k = (0.25 * uH / rl - 1) * sph;
        ox += rx * k; oy += ry * k; oz += rz * k;
      }
      o[q] = x + ox; o[q + 1] = y + oy; o[q + 2] = z + oz;
    };
  }
  // v328: หาจุดก่อนดัด q ที่ดัดแล้วตกที่ p พอดี — หมวกที่วางไว้บนหัวท่าปกติ (หลังดัด) จึงอยู่ที่เดิมเป๊ะ และขยับตามหัวเมื่อหัน
  function ccs328Unskin(i, pos, its = 24, hood) {
    const n = pos.count, B = new Float32Array(n * 3), F = ccsSkinFn(i), v = new Float64Array(3); let mx = 0;
    for (let k = 0; k < n; k++) {
      const px = pos.getX(k), py = pos.getY(k), pz = pos.getZ(k); let qx = px, qy = py, qz = pz, bx = px, by = py, bz = pz, st = 1, e0 = 1e9;
      for (let t = 0; t < its; t++) {
        F(qx, qy, qz, 0, hood, v, 0);
        const dx = px - v[0], dy = py - v[1], dz = pz - v[2], e = dx * dx + dy * dy + dz * dz;
        if (e < e0) { e0 = e; bx = qx; by = qy; bz = qz; if (e < 1e-10) break; } else { st *= 0.5; qx = bx; qy = by; qz = bz; continue; }   // พอดีแล้วหยุด · แกว่ง → ถอยกลับ ก้าวสั้นลง
        qx += dx * st; qy += dy * st; qz += dz * st;
      }
      B[k * 3] = bx; B[k * 3 + 1] = by; B[k * 3 + 2] = bz; e0 > mx && (mx = e0);
    }
    B.maxE = Math.sqrt(mx); return B;
  }
  const ccsSkinV = new Float64Array(3);
  function ccs327Skin(i, P, k, out) {   // F เดียวกันใช้ซ้ำทั้งรอบ (คิดค่าคงที่ใหม่เมื่อเปลี่ยนตัวน้องหรือค่าความฟู)
    const c = ccs327Skin.c, pf = (i.uni?.uPuff ?? i.ud?.uPuff)?.value, nk = (i.uni?.uNeck ?? i.ud?.uNeck)?.value;
    const F = c && c.i === i && c.pf === pf && c.y === nk.y && c.z === nk.z ? c.F : (ccs327Skin.c = { i, pf, y: nk.y, z: nk.z, F: ccsSkinFn(i) }).F;
    F(P.getX(k), P.getY(k), P.getZ(k), P.ccsNoEar ? 0 : (i.poseMesh.geometry.attributes.aEar?.getX(k) ?? 0), P.ccsHood, ccsSkinV, 0);
    return out.set(ccsSkinV[0], ccsSkinV[1], ccsSkinV[2]);
  }
  function ccs327Mongkol(i, sc, up, fwd, tilt) {
    let pm = i.poseMesh, P = pm?.geometry?.attributes?.position, t = i.slots?.head, b0 = t?.userData.b0;
    if (!i.chowF || !P || !b0 || !t.userData.q0) return null;
    let C = new H(CCS_HC[0] * sc, (CCS_HC[1] + up) * sc, (CCS_HC[2] + fwd) * sc),
      N = new H(0, Math.cos(tilt), Math.sin(tilt)),
      e1 = new H(1, 0, 0), e2 = new H().crossVectors(e1, N).normalize(),
      K = 72, rad = new Float32Array(K).fill(-1), v = new H(), band = 0.02 * sc, lim = 0.5 * sc, rs0 = 0, rn0 = 0;
    for (let k = 0; k < P.count; k++) {
      ccs327Skin(i, P, k, v).sub(C);
      let d = v.dot(N);
      if (Math.abs(d) > band || v.length() > lim) continue;
      (rs0 += (P.getX(k) - C.x) * N.x + (P.getY(k) - C.y) * N.y + (P.getZ(k) - C.z) * N.z), rn0++;   // ระดับเดียวกันในโมเดลก่อนพอง (ใช้แหวกขน)
      let x = v.dot(e1), z = v.dot(e2), a = Math.floor(((Math.atan2(z, x) + Math.PI) / (2 * Math.PI)) * K) % K, r = Math.hypot(x, z);
      r > rad[a] && (rad[a] = r);
    }
    let got = 0;
    for (let k = 0; k < K; k++) rad[k] > 0 && got++;
    if (got < K * 0.4) return null;
    for (let k = 0; k < K; k++) if (rad[k] < 0) {   // ทิศที่ไม่มีจุด: เติมจากเพื่อนบ้านสองข้าง
      let a = 1, b = 1;
      while (rad[(k - a + K) % K] < 0) a++;
      while (rad[(k + b) % K] < 0) b++;
      rad[k] = (rad[(k - a + K) % K] * b + rad[(k + b) % K] * a) / (a + b);
    }
    let sm = new Float32Array(K);
    for (let p2 = 0; p2 < 2; p2++) {   // เกลี่ยให้วงเรียบ (ไม่หยักตามรอยพับขน) แต่ไม่ยุบเข้าในหัว
      for (let k = 0; k < K; k++) sm[k] = Math.max(rad[k], (rad[(k + K - 2) % K] + 2 * rad[(k + K - 1) % K] + 3 * rad[k] + 2 * rad[(k + 1) % K] + rad[(k + 2) % K]) / 9);
      rad.set(sm);
    }
    let tr = 0.026 * sc, inv = new Oe().compose(b0, t.userData.q0, new H(1, 1, 1)).invert(), pts = [];
    for (let k = 0; k < K; k += 2) {
      let a = ((k + 0.5) / K) * 2 * Math.PI - Math.PI, r = rad[k] + tr * 0.8;
      pts.push(C.clone().addScaledVector(e1, Math.cos(a) * r).addScaledVector(e2, Math.sin(a) * r).applyMatrix4(inv));
    }
    let lo = ccs323Lo(), seg = lo ? 140 : 260, rs = lo ? 7 : 10,
      geo = new Yi(new Xi(pts, !0, "centripetal"), seg, tr, rs, !0),
      Pp = geo.attributes.position, Nn = geo.attributes.normal, U = geo.attributes.uv, col = [], tw = 34;
    for (let k = 0; k < Pp.count; k++) {   // เชือกถักสองเกลียว: ร่องเกลียวนูน-เว้า + สีแดงสลับขาว
      let u = U.getX(k), w = U.getY(k), ph = (u * tw + w * 2) % 1, bump = Math.abs(Math.sin(Math.PI * 2 * (u * tw + w * 2))) - 0.6;
      (Pp.setXYZ(k, Pp.getX(k) + Nn.getX(k) * bump * tr * 0.22, Pp.getY(k) + Nn.getY(k) * bump * tr * 0.22, Pp.getZ(k) + Nn.getZ(k) * bump * tr * 0.22));
      let red = ph < 0.5, sh = 0.86 + 0.14 * Math.sin(Math.PI * ((ph * 2) % 1));
      col.push(...(red ? [0.78 * sh, 0.06 * sh, 0.09 * sh] : [0.96 * sh, 0.93 * sh, 0.88 * sh]));
    }
    (geo.setAttribute("color", new Fe(col, 3)), geo.computeVertexNormals());
    let g = new J(), m = ccs323Mat("mongkol", { vertexColors: !0, roughness: 0.72 }), ring = new R(geo, m);
    g.add(ring);
    // หางมงคล: จุดหลังสุดของวง ห้อยลงสองเส้น ปลายมีพู่เล็ก
    let ab = Math.floor(K * 0.25), bk = C.clone().addScaledVector(e2, -(rad[ab] + tr * 0.8)).applyMatrix4(inv),
      tail = new J();
    tail.position.copy(bk);
    for (let s2 of [-1, 1]) {
      let crv = new Xi([new H(s2 * 0.012 * sc, 0, 0), new H(s2 * 0.03 * sc, -0.07 * sc, -0.035 * sc), new H(s2 * 0.045 * sc, -0.17 * sc, -0.05 * sc), new H(s2 * 0.05 * sc, -0.27 * sc, -0.035 * sc)]),
        tg = new Yi(crv, lo ? 12 : 24, tr * 0.62, lo ? 5 : 8, !1), tc = [], TU = tg.attributes.uv;
      for (let k = 0; k < tg.attributes.position.count; k++) { let ph = (TU.getX(k) * 9 + TU.getY(k) * 2) % 1; tc.push(...(ph < 0.5 ? [0.78, 0.06, 0.09] : [0.96, 0.93, 0.88])); }
      tg.setAttribute("color", new Fe(tc, 3));
      tail.add(new R(tg, m));
      let knot = new R(ccs323Geo("mkKnot", () => ccs323Crumple(new we(1, 10, 8), 0.12, 5, 3)), ccs323Mat("mongkolW", { color: 15723998, roughness: 0.85 }));
      (knot.scale.setScalar(tr * 1.25), knot.position.set(s2 * 0.05 * sc, -0.275 * sc, -0.035 * sc), tail.add(knot));
    }
    let kb = new R(ccs323Geo("mkBind", () => new we(1, 10, 8)), m);   // ปมผูกตรงที่หางออกจากวง
    (kb.scale.set(tr * 1.6, tr * 1.3, tr * 1.3), tail.add(kb));
    g.add(tail);
    g.userData.tail = tail;
    let u2 = i.ud;
    u2?.uHbN && (u2.uHbN.value.set(N.x, N.y, N.z, tr * 1.45), u2.uHbC.value.copy(C).addScaledVector(N, rn0 ? rs0 / rn0 : 0));
    return g;
  }
  // ---------- ของที่คอ (ติดผิวตัวน้องผ่าน ccsSkinAcc) ----------
  function ccs323Kerchief(n) {   // ผ้าพันคอเชฟแดง ผูกปมหน้า ชายผ้าสองแฉก
    let g = new J(), m = ccs323Mat("kerchief", { color: 13840682, roughness: 0.82 });
    g.add(mb(n, 0.016, 0.03, m));
    let f = n.ring[36].clone().setLength(n.ring[36].length() + 0.035),
      dn = n.chest ? n.chest.clone().sub(f).normalize() : new H(0, -1, 0.3).normalize(),
      kn = new R(ccs323Geo("knot", () => ccs323Crumple(new we(0.034, 12, 8), 0.004, 4, 3)), m);
    (kn.position.copy(f), g.add(kn));
    for (let s2 of [-1, 1]) {
      let c = new R(ccs323Geo("kerTail", () => ccs323Crumple(new yt(0.034, 0.11, 8, 3), 0.004, 3, 9)), m);
      (c.position.copy(f).addScaledVector(dn, 0.06).add(new H(s2 * 0.022, 0, 0)), c.quaternion.setFromUnitVectors(new H(0, -1, 0), dn), c.rotateZ(s2 * 0.35), g.add(c));
    }
    return g;
  }
  function ccs323Spoon(n) {   // v325: ทัพพีไม้เสียบข้างผ้าพันคอเชฟ — ด้ามเรียว หัวทัพพีเว้า มีลายเสี้ยนไม้ (รูปทรงเดียว 1 draw call)
    let lo = ccs323Lo(), m = ccs323Mat("woodSpoon", { color: 12220500, roughness: 0.62 }),
      geo = ccs323Geo("spoon" + lo, () => {
        let h = new re(0.0075, 0.0105, 0.2, lo ? 6 : 10), b = new we(0.032, lo ? 10 : 16, lo ? 6 : 10, 0, Math.PI * 2, Math.PI * 0.42, Math.PI * 0.58);
        (b.scale(1, 0.45, 1.35), b.rotateX(Math.PI / 2), b.translate(0, 0.12, 0.004));
        let t = new Oe(), mg = ccs323Merge([{ g: h, m: t, c: new ae(12220500) }, { g: b, m: t, c: new ae(13404243) }]), P = mg.attributes.position, C = mg.attributes.color;
        for (let k = 0; k < P.count; k++) {   // เสี้ยนไม้: ริ้วเข้ม-อ่อนตามแนวยาว
          let f = 0.86 + 0.14 * Math.sin(P.getY(k) * 160 + Math.sin(P.getX(k) * 300) * 2);
          C.setXYZ(k, C.getX(k) * f, C.getY(k) * f, C.getZ(k) * f);
        }
        return mg;
      });
    m.vertexColors = !0;
    let sp = new R(geo, m), f = n.ring[36].clone().setLength(n.ring[36].length() + 0.03),
      dn = n.chest ? n.chest.clone().sub(f).normalize() : new H(0, -1, 0.3).normalize();
    (sp.position.copy(f).addScaledVector(dn, 0.07).addScaledVector(n.chestN ?? new H(0, 0, 1), 0.035).add(new H(0.07, 0, 0)), sp.quaternion.setFromUnitVectors(new H(0, 1, 0), new H(0.68, 0.62, 0.38).normalize()), sp.scale.setScalar(1.35), (sp.castShadow = !0), (sp.userData.noWL = !0));
    return sp;
  }
  function ccs323Whistle(n) {   // นกหวีดเงินคล้องเชือกเหลือง
    let g = new J(), cord = ccs323Mat("cordY", { color: 16761856, roughness: 0.7 }), steel = ccs323Mat("steel", { color: 13423572, roughness: 0.22, metalness: 0.9 });
    g.add(mb(n, 0.012, 0.007, cord));
    let s = n.ring[36].clone().setLength(n.ring[36].length() + 0.02),
      p = n.chest ? s.clone().lerp(n.chest, 0.75).addScaledVector(n.chestN, 0.03) : s.clone().add(new H(0, -0.08, 0.05)),
      w = new J();
    w.position.copy(p);
    let body = new R(ccs323Geo("whBody", () => new re(0.018, 0.018, 0.06, 12)), steel);
    ((body.rotation.z = Math.PI / 2), w.add(body));
    let ball = new R(ccs323Geo("whBall", () => new we(0.026, 12, 10)), steel);
    (ball.position.set(0.02, -0.012, 0), w.add(ball));
    let ln = new R(new Yi(new Xi([s, s.clone().lerp(p, 0.5).add(new H(0, -0.01, 0.01)), p]), 8, 0.004, 4, !1), cord);
    (g.add(ln), g.add(w));
    return g;
  }
  // รวมชิ้นเล็ก ๆ เป็นรูปทรงเดียว (สีต่อจุด) → วาดครั้งเดียว ไม่เปลือง draw call บนมือถือ
  function ccs323Merge(parts) {
    let pos = [], nor = [], col = [], v = new H(), nm = new Ht();
    for (let { g, m, c } of parts) {
      let q = g.index ? g.toNonIndexed() : g, P = q.attributes.position, N = q.attributes.normal;
      nm.getNormalMatrix(m);
      for (let k = 0; k < P.count; k++) {
        (v.fromBufferAttribute(P, k).applyMatrix4(m), pos.push(v.x, v.y, v.z));
        (v.fromBufferAttribute(N, k).applyMatrix3(nm).normalize(), nor.push(v.x, v.y, v.z));
        col.push(c.r, c.g, c.b);
      }
    }
    let g = new qe();
    return (g.setAttribute("position", new Fe(pos, 3)), g.setAttribute("normal", new Fe(nor, 3)), g.setAttribute("color", new Fe(col, 3)), g);
  }
  function ccs323Lei(n) {   // พวงมาลัยดอกไม้ฮาวาย: ดอกเล็กหลายสีเรียงรอบคอ ห้อยต่ำลงที่อก (รวมเป็นรูปทรงเดียว)
    let lo = ccs323Lo(),
      cols = [16737945, 16765000, 16774638, 16747338].map((c) => new ae(c)),
      cc = new ae(16762880),
      pet = ccs323Geo("leiPet" + lo, () => {
        let q = new we(0.022, lo ? 5 : 8, lo ? 4 : 6);
        return (q.scale(1, 0.45, 1.3), q.translate(0, 0, 0.018), q);
      }),
      ctr = ccs323Geo("leiCtr", () => new we(0.011, 6, 4)),
      cnt = lo ? 18 : 24, parts = [], m = new Oe(), fq = new At(), rq = new At(), one = new H(1, 1, 1), up = new H(0, 1, 0);
    for (let k = 0; k < cnt; k++) {
      let idx = (k / cnt) * 48, i0 = Math.floor(idx) % 48, i1 = (i0 + 1) % 48,
        p = n.ring[i0].clone().lerp(n.ring[i1], idx - Math.floor(idx)),
        out = p.clone().normalize();
      p.setLength(p.length() + 0.035);
      let fr = Math.max(0, Math.cos(((idx - 36) / 48) * Math.PI * 2));   // ด้านหน้าห้อยลงมาที่อก
      n.chest && p.lerp(n.chest.clone().addScaledVector(n.chestN, 0.03), fr * fr * 0.45);
      fq.setFromUnitVectors(up, n.chestN && fr > 0.5 ? n.chestN.clone().lerp(out, 0.5).normalize() : out);
      for (let q = 0; q < 5; q++) {
        rq.setFromAxisAngle(up, (q / 5) * Math.PI * 2 + k);
        parts.push({ g: pet, m: m.compose(p, fq.clone().multiply(rq), one).clone(), c: cols[k % 4] });
      }
      parts.push({ g: ctr, m: m.compose(p, fq, one).clone(), c: cc });
    }
    let g = new J();
    g.add(new R(ccs323Merge(parts), ccs323Mat("lei", { vertexColors: !0, roughness: 0.7 })));
    return g;
  }
  // ---------- ของบนหลัง ----------
  function ccs323Buoy(sc) {   // ห่วงยางชูชีพส้มคาดแถบขาว
    let g = new J(), lo = ccs323Lo(),
      geo = ccs323Geo("buoy" + lo, () => {
        let q = new vt(0.17, 0.055, lo ? 8 : 14, lo ? 28 : 48), p = q.attributes.position, c = [], v = new H();
        for (let k = 0; k < p.count; k++) {
          v.fromBufferAttribute(p, k);
          let a = Math.atan2(v.y, v.x), wh = Math.abs(((a / (Math.PI / 2)) % 1 + 1) % 1 - 0.5) < 0.1;
          c.push(...(wh ? [0.97, 0.96, 0.94] : [1.0, 0.42, 0.08]));
        }
        return (q.setAttribute("color", new Fe(c, 3)), q);
      }),
      r = new R(geo, ccs323Mat("buoy", { vertexColors: !0, roughness: 0.55 }));
    (r.rotation.x = Math.PI / 2), g.add(r);
    g.scale.setScalar(sc);
    return g;
  }
  function ccs323Oxygen(sc) {   // เป้ออกซิเจน: กล่องขาวโค้งมน ถังเงินสองถัง ไฟสถานะ
    let g = new J(), lo = ccs323Lo(),
      w = ccs323Mat("suitW", { color: 15460853, roughness: 0.62 }),
      steel = ccs323Mat("steel", { color: 13423572, roughness: 0.22, metalness: 0.9 }),
      box = new R(ccs323Geo("oxBox" + lo, () => new Ri(0.07, 0.16, lo ? 3 : 6, lo ? 10 : 16)), w);
    ((box.rotation.x = Math.PI / 2), box.scale.set(1.9, 1, 0.9), g.add(box));
    for (let s2 of [-1, 1]) {
      let tk = new R(ccs323Geo("oxTank" + lo, () => new Ri(0.045, 0.2, lo ? 3 : 6, lo ? 10 : 16)), steel);
      ((tk.rotation.x = Math.PI / 2), tk.position.set(s2 * 0.075, 0.075, 0), g.add(tk));
      let cap = new R(ccs323Geo("oxCap", () => new re(0.02, 0.02, 0.03, 10)), ccs323Mat("cap", { color: 2236962, roughness: 0.5 }));
      ((cap.rotation.x = Math.PI / 2), cap.position.set(s2 * 0.075, 0.075, 0.165), g.add(cap));
    }
    for (let [x, c] of [[-0.05, 16724787], [0, 3394662], [0.05, 3381759]]) {
      let l = new R(ccs323Geo("oxLed", () => new we(0.012, 8, 6)), ccs323.m["led" + c] ?? (ccs323.m["led" + c] = new be({ color: c })));
      (l.position.set(x, 0.0, -0.13), g.add(l));
    }
    g.scale.setScalar(sc);
    return g;
  }
  // ---------- ของที่เท้า ----------
  function ccs323Glove(c) {   // นวมแดงมันวาว + ข้อมือขาว
    // v327: นวมเตี้ยลง — เดิมสูงเกือบเท่าขาทั้งขา (ข้อมือขาวไปจมในขนอก) · ตอนนี้ลูกนวมกลมป้อม ข้อมือขาวอยู่ช่วงขาที่โผล่พ้นขน
    let G = { r: 0.82, sy: 0.8, cy: 1.5, ch: 0.42, cr: 0.74 },
      g = new J(), r = Math.max(c.w, c.d) * G.r,
      m = ccs323Mat("glove", { color: 13108251, roughness: 0.32 }),
      wm = ccs323Mat("cuff", { color: 16053492, roughness: 0.7 }),
      b = new R(ccs323Geo("gloveB", () => new we(1, 18, 14)), m);
    (b.scale.set(r, r * G.sy, r * 1.18), (b.position.y = r * G.sy), g.add(b));
    let th = new R(ccs323Geo("gloveT", () => new we(1, 12, 10)), m);
    (th.scale.set(r * 0.36, r * 0.36, r * 0.55), th.position.set(-c.side * r * 0.82, r * G.sy * 1.1, r * 0.35), g.add(th));
    let cf = new R(ccs323Geo("gloveC", () => new re(1, 1.05, 1, 16, 1, !0)), wm);
    (cf.scale.set(r * G.cr, r * G.ch, r * G.cr), (cf.position.y = r * G.cy), g.add(cf));
    let lc = new R(ccs323Geo("gloveL", () => new vt(1, 0.12, 6, 18)), wm);   // ขอบข้อมือพับหนา
    ((lc.rotation.x = Math.PI / 2), lc.scale.set(r * G.cr, r * G.cr, r * G.cr), (lc.position.y = r * (G.cy + G.ch * 0.5)), g.add(lc));
    g.userData.top = r * (G.cy + G.ch * 0.5);
    return g;
  }
  function ccs323Boot(c) {   // บูตดวงจันทร์: ขาว พองนุ่ม พื้นยางเทา ริ้วรอบข้อ
    let g = new J(), r = Math.max(c.w, c.d) * 0.74, lo = ccs323Lo(),
      m = ccs323Mat("suitW", { color: 15460853, roughness: 0.62 }),
      gm = ccs323Mat("sole", { color: 7368816, roughness: 0.9 }),
      b = new R(ccs323Geo("bootB" + lo, () => ccs323Crumple(new re(1, 1.08, 1, lo ? 14 : 22, 4, !1), 0.025, 7, 4)), m);
    (b.scale.set(r, r * 1.6, r * 1.2), (b.position.y = r * 0.95), g.add(b));
    let s = new R(ccs323Geo("bootS", () => new re(1, 1, 1, 18)), gm);
    (s.scale.set(r * 1.12, r * 0.28, r * 1.32), (s.position.y = r * 0.14), g.add(s));
    for (let k = 0; k < 2; k++) {
      let rg = new R(ccs323Geo("bootR", () => new vt(1, 0.08, 6, 20)), gm);
      ((rg.rotation.x = Math.PI / 2), rg.scale.set(r * 1.02, r * 1.22, r), (rg.position.y = r * (1.3 + k * 0.45)), g.add(rg));
    }
    return g;
  }
  function ccs323Band(r) {   // ประเจียด: ผ้าแดงพันต้นขา + ปลายผ้าห้อย
    let g = new J(), m = ccs323Mat("prajiad", { color: 12589598, roughness: 0.8 }),
      t = new R(ccs323Geo("prjT", () => ccs323Crumple(new vt(1, 0.2, 8, 24), 0.02, 6, 2)), m);
    ((t.rotation.x = Math.PI / 2), t.scale.setScalar(r), g.add(t));
    for (let k of [-1, 1]) {   // v327: ปลายผ้าสองชายห้อยลงข้างปม (เดิมเป็นแท่งยื่นออกข้าง)
      let tl = new R(ccs323Geo("prjTail2", () => ccs323Crumple(new ee(0.018, 0.075, 0.006, 1, 4, 1), 0.004, 3, 5)), m);
      (tl.position.set(k * 0.012, -0.038, r * 1.13), (tl.rotation.z = k * 0.22), (tl.rotation.x = 0.12), g.add(tl));
    }
    return g;
  }
  // เรียกจาก qk() หลังชุดแฟนซีเดิม: s = ชุดที่ใส่ (R0), e = ของที่ใส่ทุกช่อง, t = ช่องใส่ของ, n = ข้อมูลรอบคอ, o = รองเท้า
  function ccsOutfit323(i, a) {
    let { s, e, t, n, o } = a, k = s?.key;
    if (!k || !["chef", "lifeguard", "astro", "aloha", "muaythai"].includes(k)) return;
    let sc = ccs323Sc(i), back = i.backY, M = i.M, paws = i.paws, pawS = i.pawSlots;
    const nw7 = typeof CCS_GARB3D != "undefined" && i.chowF && n;   // v377: ปก หมวก สร้อยใหม่ใน 57y
    if (k === "chef" && !nw7) {
      if (!e.head && t.head) {
        let h = ccs323Toque(sc);
        (h.position.copy(ccs323HeadAt(i, n, 0.15, -0.03)), (h.rotation.x = -0.08), t.head.add(h), ccs323HatCut(i, -0.08));
        ccs323AddSway(h.userData.top, i, 0.05, "xz", 0.4);
      }
      !e.neck && t.neck && n && (t.neck.add(ccs323Kerchief(n)), t.neck.add(ccs323Spoon(n)), ccsColBand(i, 0.03));
    }
    if (k === "lifeguard") {
      !nw7 && !e.neck && t.neck && n && (t.neck.add(ccs323Whistle(n)), ccsColBand(i, 0.014));
      if (nw7 && typeof ccsBuoy377 == "function") ccsBuoy377(i, t);
      else if (back && t.back && M) {
        let z = M.zMid - 0.04, b = ccs323Buoy(sc), w = new J();
        (w.position.set(0, back(z) + 0.05 * sc, z), (b.rotation.z = 0.12), w.add(b), t.back.add(w));
        ccs323AddSway(b, i, 0.06, "z", 0);
      }
    }
    if (k === "astro") {
      !nw7 && !e.neck && t.neck && n && (t.neck.add(mb(n, 0.03, 0.045, ccs323Mat("suitGrey", { color: 10132650, roughness: 0.4, metalness: 0.55 }))), ccsColBand(i, 0.045));
      if (back && t.back && M) {
        let z = M.zMid + 0.04, b = ccs323Oxygen(sc), w = new J();
        (w.position.set(0, back(z) + (nw7 ? 0.150 : 0.075) * sc, z), w.add(b), t.back.add(w));
        ccs323AddSway(b, i, 0.025, "x", 1.1);
      }
      if (!o && paws && pawS) {
        (paws.forEach((c, l) => {
          let b = ccs323Boot(c);
          (b.position.set(c.x, c.y0 - 0.006, c.z + c.d * 0.02), pawS[l].add(b));
        }),
          i.ud?.uShoe3D && i.chowF && (i.ud.uShoe3D.value = 1));
      }
    }
    if (k === "aloha" && !nw7) !e.neck && t.neck && n && (t.neck.add(ccs323Lei(n)), ccsColBand(i, 0.03));
    if (k === "muaythai") {
      if (!nw7 && !e.head && t.head) {
        let h = ccs327Mongkol(i, sc, 0.05, -0.02, -0.24);
        h ? t.head.add(h) : ((h = ccs323Mongkol(sc)), h.position.copy(ccs323HeadAt(i, n, 0.05, -0.02)), (h.rotation.x = -0.16), t.head.add(h));
        ccs323AddSway(h.userData.tail, i, 0.18, "x", 0.8);
      }
      if (paws && pawS) {
        let la = i.uni?.uLegA?.value, hip = M?.hip ?? 0.41;
        paws.forEach((c, l) => {
          let gr = Math.max(c.w, c.d);
          if (!c.front) return;
          if (!o) {
            let gl = ccs323Glove(c);
            (gl.position.set(c.x, c.y0 - 0.006, c.z + c.d * 0.06), pawS[l].add(gl));
            i.ud?.uShoe3D && i.chowF && (i.ud.uShoe3D.value = 2);   // v327: ขาหน้าในนวม — อุ้งเท้าเล็กลง ขนไม่ทะลุนวม
            // v327: ประเจียดผูกทับขอบบนข้อมือนวม (เดิมอยู่สูงในขนอก มองไม่เห็น) · ปลายผ้าห้อยออกด้านนอก
            let PJ = { u: 0.0, r: 0.58 }, bd = ccs323Band(gr * PJ.r);
            (bd.position.set(c.x, c.y0 - 0.006 + gl.userData.top + gr * PJ.u, c.z + c.d * 0.06), (bd.rotation.y = c.x < 0 ? -Math.PI / 2 : Math.PI / 2), pawS[l].add(bd));
          } else if (la?.[l]) {   // ใส่รองเท้าแทนนวม: ประเจียดที่ต้นขาหน้า
            let q = la[l], f = (hip * 0.56 - hip * 0.12) / (hip * 0.48), bd = ccs323Band(gr * 0.66);
            (bd.position.set(q.x + (q.z - q.x) * f, hip * 0.56, q.y + (q.w - q.y) * f), pawS[l].add(bd));
          }
        });
      }
    }
  }
  // หมวกแก้วใส่หลังวัดขอบหมวก (ccsHatSec) — แก้วใส ไม่ต้องตัดขนหัวใต้หมวก ขนฟูเห็นอยู่ในแก้ว
  function ccsOutfit323Late(i, a) {
    let { s, e, t, n } = a;
    if (s?.key !== "astro" || e.head || !t.head) return;
    let h = ccs323Helmet(ccs323Sc(i));
    (h.position.copy(ccs323HeadAt(i, n, -0.01, 0.05)), t.head.add(h));
  }
