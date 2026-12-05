  // ===== v190: ท่าทางใหม่ตามสเปก Animation =====
  // บิดขี้เกียจ · นอนหงาย · ขอมือ · กิน · ดื่ม · เห่า · หอน · กระโดด/ลงพื้น · ขุด · ว่ายน้ำ · เลียตัว
  // + ลิ้นม่วงดำแยกชิ้น (หอบหลังวิ่ง · เลียปาก · เลียน้ำ) · หันมองกล้องตอนยืนว่าง · ยกขาหน้าตามข้อไหล่/ข้อมือ
  var CCS_LICK = [1.45, -5, 0.6, 0.25, 0.155],   // v191: เลียจมูก [ยาวสุด, งอขึ้น, ส่าย, อ้าปาก, จุดเริ่มงอ×L]
    ccsAnimV = null,
    ccsTgM = null;
  function ccsAV() {
    return ccsAnimV ?? (ccsAnimV = { a: new Oe(), b: new Oe(), m: new Oe(), v: new H(), w: new H(), q: new H() });
  }
  // รองเท้า/ของที่เท้าหน้า ยกตามขาเหมือนใน shader (หมุนข้อมือ แล้วหมุนข้อไหล่ + กางออกข้าง)
  function ccsPawLiftM(i, m, lp) {
    let n = i.uni,
      s = i.M,
      pl = n?.uPawLift?.value;
    if (!m.front) {   // v191: ขาหลังยกฉี่ (เหมือนใน shader)
      let hl = n?.uHindLift?.value,
        sd = m.x > 0 ? 1 : -1,
        lf = hl ? (sd > 0 ? hl.y : hl.x) : 0;
      if (lf < 0.001 || (n.uFlop?.value ?? 0) > 0.01) return;
      let V = ccsAV(),
        la = i.chowF ? n.uLegA?.value?.[sd > 0 ? 3 : 2] : null,
        sx = la ? la.z : sd * 0.09 * s.H,
        sz = la ? la.w : s.zB,
        y0 = s.hip * 0.9;
      V.a.makeTranslation(sx, y0, sz).multiply(V.b.makeRotationX(-0.3 * lf)).multiply(V.m.makeRotationZ(1.15 * lf * sd));
      lp.premultiply(V.a.multiply(V.m.makeTranslation(-sx, -y0, -sz)));
      return;
    }
    if (!pl || (n.uFlop?.value ?? 0) > 0.01) return;
    let sd = m.x > 0 ? 1 : -1,
      lf = sd > 0 ? pl.y : pl.x;
    if (lf < 0.001) return;
    let V = ccsAV(),
      la = i.chowF ? n.uLegA?.value?.[sd > 0 ? 1 : 0] : null,
      wx = la ? la.x : sd * 0.09 * s.H,
      wz = la ? la.y : s.zF,
      sx = la ? la.z : wx,
      sz = la ? la.w : s.zF,
      f = (n.uFootOn?.value ?? 0) * 0.874;
    V.v.set(wx, s.hip * 0.22, wz);
    n.uFootM && V.w.copy(V.v).applyMatrix4(n.uFootM.value);
    (V.v.lerp(V.w, f), (V.v.z += (n.uPawF?.value ?? 0) * f));
    let P = V.v;
    lp.premultiply(V.a.makeTranslation(P.x, P.y, P.z).multiply(V.b.makeRotationX(pl.z * lf)).multiply(V.m.makeTranslation(-P.x, -P.y, -P.z)));
    let ex = wx + (sx - wx) * 0.79,
      ez = wz + (sz - wz) * 0.79,
      fe = (n.uFootOn?.value ?? 0) * 0.58;
    V.w.set(ex, s.hip * 0.5, ez);
    V.q.copy(V.w);
    n.uFootM && V.q.applyMatrix4(n.uFootM.value);
    (V.w.lerp(V.q, fe), (V.w.z += (n.uPawF?.value ?? 0) * fe));
    let E2 = V.w;
    lp.premultiply(V.a.makeTranslation(E2.x, E2.y, E2.z).multiply(V.b.makeRotationX(-0.85 * lf)).multiply(V.m.makeTranslation(-E2.x, -E2.y, -E2.z)));
    let y0 = s.hip * 0.95;
    V.a.makeTranslation(sx, y0, sz).multiply(V.b.makeRotationZ(pl.w * lf * sd)).multiply(V.m.makeRotationX(-0.45 * lf));
    lp.premultiply(V.a.multiply(V.m.makeTranslation(-sx, -y0, -sz)));
  }
  // สั่งท่าชั่วคราวให้น้อง (กิน/ดื่ม/ขุด) แล้วกลับท่าปกติเอง · p2 = ท่าถัดไป
  function ccsActPose(p, d, p2, d2) {
    let r = Le[0]?.rig;
    if (!r) return;
    (Io(r, p), (r.ccsNext = p2 ? [p2, d2, p] : null));
    let o = B6.get(r);
    o && ((o.it = 0), (o.end = d));
  }
  // v191: คาบของ (กระดูก) — ชิ้นกระดูกงับไว้ในปาก ขยับตามหัว/ขากรรไกร แล้ววางลงพื้นเมื่อครบเวลา
  var ccsBoneMat = null;
  function ccsBoneParts(cb) {
    ccsBoneMat ?? (ccsBoneMat = new X({ color: 15985368, roughness: 0.75 }));
    let c = new re(0.022, 0.022, 0.2, 10, 1);
    (c.rotateZ(Math.PI / 2), cb(c));
    for (let sx of [-1, 1]) for (let sz of [-1, 1]) { let b = new we(0.026, 10, 8); (b.translate(sx * 0.105, 0, sz * 0.018), cb(b)); }
  }
  function ccsCarry(dur = 4) {
    let r = Le[0]?.rig,
      pm = r?.poseMesh;
    if (!r?.chowF || !pm?.material?.onBeforeCompile || typeof ccsAccMat != "function") return;
    ccsCarryDrop(r, !0);
    let M = r.M,
      fe = r.faceI?.e,
      g = new J(),
      x0 = fe ? (fe[0][0] + fe[1][0]) / 2 : 0;
    ccsBoneParts((geo) => {
      geo.translate(x0, M.noseY - 0.098 * M.H, M.noseZ - 0.035 * M.L);
      let m = new R(geo, ccsAccMat(ccsBoneMat, pm));
      ((m.frustumCulled = !1), (m.castShadow = !1), g.add(m));
    });
    ((g.name = "ccsCarry"), pm.add(g), (r.ccsCarryM = g), (r.ccsCarryT = dur));
  }
  function ccsCarryDrop(r, quiet) {
    let g = r.ccsCarryM;
    if (!g) return;
    (g.parent?.remove(g), g.traverse((o) => o.isMesh && o.geometry.dispose()), (r.ccsCarryM = null));
    if (quiet) return;
    let d = Le[0],
      w = new J();
    ccsBoneParts((geo) => w.add(new R(geo, ccsBoneMat)));
    let yaw = r.yaw ?? 0;
    (w.scale.setScalar(r.root.scale.x || 0.8), w.position.set(d.pos.x + Math.sin(yaw) * 0.55, r.root.position.y + 0.32, d.pos.z + Math.cos(yaw) * 0.55), (w.rotation.y = yaw), K.add(w));
    ccsDropped.push({ g: w, vy: 0, t: 3, y0: r.root.position.y + 0.03 });
  }
  var ccsDropped = [];
  function ccsCarryTick(r, e) {
    if (r.ccsCarryM && (r.ccsCarryT -= e) < 0) {
      (r.ccsCarryT = 9), ccsActPose("drop", 0.9);
      setTimeout(() => ccsCarryDrop(r), 420);
    }
    for (let k = ccsDropped.length - 1; k >= 0; k--) {
      let o = ccsDropped[k];
      ((o.vy -= 9.8 * e), (o.g.position.y = Math.max(o.y0, o.g.position.y + o.vy * e)), (o.t -= e));
      o.t < 0.6 && o.g.scale.multiplyScalar(Math.max(0.6, 1 - e * 3));
      o.t < 0 && (K.remove(o.g), ccsDropped.splice(k, 1));
    }
  }
  // ลิ้นม่วงดำแยกชิ้น — สร้างในพิกัดโมเดลดิบที่ปาก แล้วให้ shader ตัวน้องดัดตาม (ฟูหัว หันหัว อ้าปาก) เหมือนเครื่องประดับ
  function ccsTongue(i, out, droop, side, curl, zq) {
    let pm = i.poseMesh,
      T = i.ccsTg;
    if (!i.chowF || !pm?.material?.onBeforeCompile || typeof ccsAccMat != "function") return;
    if (!T) {
      if (out < 0.02) return;
      let NU = 22,
        NV = 14,
        g = new qe(),
        pos = new Float32Array((NU * NV + 1) * 3),
        ix = [];
      for (let u = 0; u < NU - 1; u++)
        for (let v = 0; v < NV; v++) {
          let a = u * NV + v,
            b = u * NV + ((v + 1) % NV);
          ix.push(a, b, a + NV, b, b + NV, a + NV);
        }
      for (let v = 0; v < NV; v++) ix.push((NU - 1) * NV + v, (NU - 1) * NV + ((v + 1) % NV), NU * NV);
      (g.setAttribute("position", new Je(pos, 3)), g.setAttribute("normal", new Je(new Float32Array(pos.length), 3)), g.setIndex(ix));
      ccsTgM ?? (ccsTgM = new X({ color: 3880038, roughness: 0.5, metalness: 0, side: 2 }));   // v192: ม่วงอมน้ำเงินเข้มแบบลิ้นเชาเชาจริง
      let m = new R(g, ccsAccMat(ccsTgM, pm)),
        M = i.M,
        fe = i.faceI?.e;
      ((m.name = "ccsTongue"), (m.frustumCulled = !1), (m.castShadow = !1), pm.add(m));
      T = i.ccsTg = { m, g, NU, NV, k: "", x0: fe ? (fe[0][0] + fe[1][0]) / 2 : 0, y0: M.noseY - 0.101 * M.H, z0: M.noseZ - 0.157 * M.L, L: M.L };
    }
    T.m.visible = out > 0.02;
    let k = [out, droop, side, curl, zq ?? -1].map((v) => Math.round(v * 150)).join();
    if (!T.m.visible || k === T.k) return;
    T.k = k;
    let A = T.g.attributes.position.array,
      L = T.L,
      NU = T.NU,
      NV = T.NV,
      len = L * (0.11 + 0.085 * out),
      ds = len / (NU - 1),
      zl = T.z0 + (zq ?? (droop < 0 ? 0.17 : 0.09)) * L,
      kb = ds / (0.0223 * L),
      x = T.x0,
      y = T.y0,
      z = T.z0,
      ph = droop < -3 ? T.ph0 ?? -0.2 : 0.06,   // v192: เลีย — ลิ้นออกระหว่างริมฝีปากแล้วชิดขึ้นไปหาจมูก
      ps = 0,
      dx = 0,
      dy = 0,
      dz = 1;
    // v192: ลิ้นแบน กว้าง ปลายมนครึ่งวงกลมแบบลิ้นจริง (วงแหวนถี่ขึ้นที่ปลาย)
    let W = 0.034 * L,
      RT = Math.min(W * 1.05, len * 0.45),
      fu = (u) => 1 - Math.pow(1 - u / (NU - 1), 1.55);
    for (let u = 0; u < NU; u++) {
      let f = fu(u),
        sA = f * len;
      ((dx = Math.sin(ps) * Math.cos(ph)), (dy = -Math.sin(ph)), (dz = Math.cos(ps) * Math.cos(ph)));
      let X0 = 1 - dx * dx,
        X1 = -dx * dy,
        X2 = -dx * dz,
        xl = Math.hypot(X0, X1, X2) || 1;
      ((X0 /= xl), (X1 /= xl), (X2 /= xl));
      let Y0 = dy * X2 - dz * X1,
        Y1 = dz * X0 - dx * X2,
        Y2 = dx * X1 - dy * X0,
        tq = sA > len - RT ? Math.sqrt(Math.max(0, 1 - ((sA - (len - RT)) / RT) ** 2)) : 1,
        w = W * (0.88 + 0.14 * f) * Math.max(0.02, tq),
        h = 0.0105 * L * (1 - 0.3 * f) * Math.max(0.3, Math.sqrt(tq));
      for (let v = 0; v < NV; v++) {
        let a = (v / NV) * Math.PI * 2,
          ca = Math.cos(a),
          sa = Math.sin(a),
          cup = sa > 0 ? -0.5 * h * (1 - ca * ca) * tq : 0,   // ร่องกลางลิ้นด้านบน
          o = (u * NV + v) * 3;
        ((A[o] = x + X0 * w * ca + Y0 * (h * sa + cup)), (A[o + 1] = y + X1 * w * ca + Y1 * (h * sa + cup)), (A[o + 2] = z + X2 * w * ca + Y2 * (h * sa + cup)));
      }
      if (u < NU - 1) {
        let dsu = (fu(u + 1) - f) * len,
          kbu = dsu / (0.0223 * L);
        ((x += dx * dsu), (y += dy * dsu), (z += dz * dsu));
        if (z > zl) ((ph = Math.max(droop < 0 ? -2.45 : -2.1, ph + droop * 0.16 * kbu + (f > 0.55 ? curl * 0.3 * kbu : 0))), (ps += side * 0.2 * kbu));   // งอขึ้นไปแนบจมูก (เลีย) / ห้อยลง (หอบ)
      }
    }
    let o = NU * NV * 3;
    ((A[o] = x + dx * ds * 0.05), (A[o + 1] = y + dy * ds * 0.05), (A[o + 2] = z + dz * ds * 0.05));
    ((T.g.attributes.position.needsUpdate = !0), T.g.computeVertexNormals());
  }
  // ก่อนผสมท่า: ปรับเป้าหมายของช่องท่าทาง
  function ccsAnimPre(i, a, c, e, t) {
    let S = i.ccsA ?? (i.ccsA = { pant: 0, lk: 5 + Math.random() * 8, lkT: 0, lkS: 1, look: 0, lookT: 2, lookOn: !1, land: 0, air: 0, pk: 0, sw: 0, swP: 0, bk: -1, td: 1, ts: 0 }),
      w = a.want,
      g = i.gait,
      P = Le[0]?.rig === i,
      calm = !t && (w === "none" || w === "sit" || w === "lie" || w === "look" || w === "wary" || w === "alert");
    ((c.tdroop = c.tdroop ?? 1), (c.tside = 0));
    // หอบ: วิ่งมานาน ๆ แล้วหยุด → อ้าปากหอบ แลบลิ้นม่วง (ค่อย ๆ หายเหนื่อย)
    t && g && (g.gal ?? 0) > 0.25 ? (S.pant = Math.min(1, S.pant + e * 0.07 * g.gal)) : (S.pant = Math.max(0, S.pant - e * (t ? 0.02 : 0.04)));   // v193: หอบเฉพาะหลังวิ่งเร็ว · เดิน/ยืนเฉย ๆ ปากปิด ไม่แลบลิ้น
    if (S.pant > 0.2 && (calm || w === "happy")) {
      let k = Math.min(1, (S.pant - 0.2) * 2);
      ((c.jaw = Math.max(c.jaw, 0.85 + Math.abs(Math.sin(i.t * 11)) * 0.25 * k)), (c.tng = Math.max(c.tng, 0.85 * k)), (c.tdroop = 0.7));
    } else t && S.pant > 0.35 && (c.tng = Math.max(c.tng, 0.55 * S.pant));
    // เลียปาก/จมูกเป็นพัก ๆ ตอนอยู่เฉย
    calm && S.pant < 0.3 && !i.ccsSleep && (S.lk -= e) < 0 && ((S.lkT = 0.9), (S.lk = 6 + Math.random() * 10), (S.lkS = Math.random() < 0.5 ? -1 : 1));
    if (S.lkT > 0) {
      S.lkT -= e;
      let k = 1 - Math.max(0, S.lkT) / 0.9,
        b = Math.sin(k * Math.PI);
      ((c.tng = Math.max(c.tng, CCS_LICK[0] * b)), (c.tdroop = CCS_LICK[1]), (c.tside = Math.sin(k * Math.PI * 2) * CCS_LICK[2] * S.lkS), (c.jaw = Math.max(c.jaw, CCS_LICK[3] * b)), (S.lkJ = CCS_LICK[3] * b));
    }
    // หันมองกล้อง (น้องของผู้เล่น ตอนยืนว่าง) เป็นพัก ๆ
    if (P && w === "none" && !t && typeof Lt != "undefined" && Lt) {
      (S.lookT -= e) < 0 && ((S.lookOn = !S.lookOn), (S.lookT = S.lookOn ? 2.2 + Math.random() * 2.5 : 3.5 + Math.random() * 5));
      let V = ccsAV().q.copy(Lt.position);
      i.root.worldToLocal(V);
      let an = Math.atan2(V.x, V.z),
        tg = S.lookOn && Math.abs(an) < 2 ? Math.max(-0.75, Math.min(0.75, an)) : 0;
      S.look += (tg - S.look) * Math.min(1, e * 3);
    } else S.look += (0 - S.look) * Math.min(1, e * 4);
    ((c.hy += S.look), Math.abs(S.look) > 0.05 && (c.hx -= 0.08 * Math.min(1, Math.abs(S.look) * 3)));
    // เลี้ยว: หัวหันนำไปทางที่จะเลี้ยวก่อนตัว · เบรกจากการวิ่ง: ตัวเอนหลังรับแรง
    let yr = typeof ccsWrapA == "function" ? ccsWrapA(i.yaw - (S.yaw0 ?? i.yaw)) / Math.max(e, 1e-3) : 0;
    ((S.yaw0 = i.yaw), (S.turn = (S.turn ?? 0) + (Math.max(-0.45, Math.min(0.45, yr * 0.16)) - (S.turn ?? 0)) * Math.min(1, e * 6)), (c.hy += S.turn));
    let am = g?.amp ?? 0;
    (S.amp0 ?? 0) > 0.55 && (S.amp0 - am) / Math.max(e, 1e-3) > 1.6 && !(S.brake > 0) && (S.brake = 0.4);
    S.amp0 = am;
    if (P) {   // v191: สะดุด — ตั้งใจวิ่งเร็วแต่ตัวแทบไม่ขยับ (ชนของ) → เสียหลักแล้วทรงตัว
      let rp = i.root.position,
        vv = S.px === void 0 ? 0 : Math.hypot(rp.x - S.px, rp.z - S.pz) / Math.max(e, 1e-3);
      ((S.px = rp.x), (S.pz = rp.z), (S.stCd = (S.stCd ?? 0) - e));
      t && (g?.amp ?? 0) > 0.75 && vv < 0.9 && (i.ccsJy ?? 0) < 0.02 ? (S.stB = (S.stB ?? 0) + e) : (S.stB = 0);
      S.stB > 0.12 && S.stCd < 0 && ((S.stum = 0.45), (S.stCd = 2.5), (S.stB = 0));
    }
    // v191: ดันบอล — เดินช้าใช้จมูกดุน · วิ่งใช้ขาหน้าปัด
    let HB = i.ccsHit;
    if (HB) {
      HB.t -= e;
      let q = Math.sin((Math.max(0, HB.t) / HB.d) * Math.PI);
      HB.k === "nose" ? ((c.hx += 0.5 * q), (c.bow = Math.max(c.bow, 0.25 * q))) : (HB.side > 0 ? (c.pr = Math.max(c.pr, 0.75 * q)) : (c.pl = Math.max(c.pl, 0.75 * q)), (c.curl = Math.max(c.curl, 0.35)));
      HB.t <= 0 && (i.ccsHit = null);
    }
    // v191: ขึ้น/ลงเนิน ก้มหัวสู้เนินตอนขึ้น · สะดุด → หัวทิ่มแล้วทรงตัว · คาบของ → ปากงับไว้
    ((c.hx += Math.max(-0.4, Math.min(0.4, i.ccsSlope ?? 0)) * 0.35), (S.stum ?? 0) > 0 && (c.hx += 0.3 * Math.sin((S.stum / 0.45) * Math.PI)));
    i.ccsCarryM && ((c.jaw = 0.32), (c.tng = 0));
    {   // ลงน้ำ/ขึ้นจากน้ำ
      let dw = i.ccsSwimD ?? 0;
      (dw > 0.08 && (S.d0 ?? 0) <= 0.08 && (S.wen = 0.7), dw < 0.05 && (S.d0 ?? 0) >= 0.05 && (S.wex = 0.6), (S.d0 = dw));
      (S.wen ?? 0) > 0 && ((S.wen -= e), (c.hx -= 0.25 * Math.sin((S.wen / 0.7) * Math.PI)));
      (S.wex ?? 0) > 0 && ((S.wex -= e), (c.hx += 0.12 * Math.sin((S.wex / 0.6) * Math.PI)));
    }
    // กระโดด: จำความสูงสูงสุด → ตอนแตะพื้นยุบตัวรับแรง
    let jy = i.ccsJy ?? 0;
    jy > 0.02
      ? ((S.air = Math.min(1, S.air + e * 9)), (S.pk = Math.max(S.pk, jy)))
      : (S.air > 0.4 && S.pk > 0.2 && (S.land = 0.32), (S.air = Math.max(0, S.air - e * 12)), (S.pk = 0));
    // ว่ายน้ำ: น้ำลึกกว่าตัว → ลอยตัว เงยหน้า ตีขา
    let d = i.ccsSwimD ?? 0,
      sw = Math.min(1, Math.max(0, (d - 0.3) / 0.16));
    S.sw += (sw - S.sw) * Math.min(1, e * 4);
    if (S.sw > 0.02) {
      let k = S.sw;
      for (let C of ["sit", "lie", "bow", "crouch", "roll", "raise", "pl", "pr", "reach"]) c[C] *= 1 - k;
      ((c.hx = c.hx * (1 - k) - 0.34 * k), (c.jaw = 0.3 + Math.abs(Math.sin(i.t * 3)) * 0.1), (c.wag = 1.5), (c.tng *= 1 - k));
    }
    void P;
  }
  // หลังวางท่าตัว: ลอยน้ำ/กระโดด/ยุบตัว + ลิ้น + เสียง
  function ccsAnimPost(i, a, l, c, e, t) {
    let S = i.ccsA,
      s = i.uni,
      b = i.body;
    if (!S || !s) return;
    let rs = i.root.scale.y || 1,
      P = Le[0]?.rig === i;
    if (S.sw > 0.02) {
      let k = S.sw,
        d = i.ccsSwimD ?? 0;
      ((b.position.y += Math.min(1.5, Math.max(0, d - 0.42) / rs) * k + Math.sin(i.t * 2.2) * 0.012 * k), (b.rotation.x -= 0.16 * k), (S.swP += e * (t ? 7.5 : 4)));
      (s.uGal && (s.uGal.value *= 1 - k), k > 0.5 && (s.uPhase.value = S.swP), (s.uAmp.value = s.uAmp.value * (1 - k) + (t ? 0.55 : 0.32) * k));
    }
    if (S.air > 0.3 && S.sw < 0.5) {
      let k = Math.max(-1, Math.min(1, (i.ccsJv ?? 0) / 5)),
        q = S.air;
      (s.uGal && (s.uGal.value = 1), (s.uPhase.value = (-Math.PI / 2) * k), (s.uAmp.value = s.uAmp.value * (1 - q) + 0.45 * q), (b.rotation.x -= 0.2 * k * q));
    }
    if (S.brake > 0) {
      S.brake -= e;
      let q = Math.sin(Math.max(0, S.brake / 0.4) * Math.PI);
      ((b.rotation.x -= 0.1 * q), (b.position.y -= 0.012 * q));
    }
    // v191: เอียงตัวเข้าโค้งตอนเลี้ยว · เนิน · ก้าวขึ้นขั้น · สะดุด · ขาออกจากน้ำ
    t && (b.rotation.z -= (S.turn ?? 0) * 0.22);
    S.sw < 0.5 && (b.rotation.x -= Math.atan(Math.max(-0.6, Math.min(0.6, i.ccsSlope ?? 0))) * 0.8);
    if ((i.ccsStepT ?? 0) > 0) {
      i.ccsStepT -= e;
      let q = Math.sin((Math.max(0, i.ccsStepT) / 0.3) * Math.PI);
      ((b.rotation.x -= 0.22 * q), (b.position.y += 0.02 * q));
    }
    if ((S.stum ?? 0) > 0) {
      S.stum -= e;
      let q = Math.sin((Math.max(0, S.stum) / 0.45) * Math.PI);
      ((b.rotation.x += 0.2 * q), (b.position.y -= 0.03 * q), (b.rotation.z += Math.sin(i.t * 30) * 0.03 * q));
    }
    (S.wex ?? 0) > 0 && (b.rotation.x -= 0.14 * Math.sin((S.wex / 0.6) * Math.PI));
    a.want === "pee" && (b.rotation.z -= 0.07 * a.side * Math.min(1, a.t / 0.5) * (a.t > 2.2 ? 0 : 1));
    P && ccsCarryTick(i, e);
    if (S.land > 0) {
      S.land -= e;
      let q = Math.sin(Math.sqrt(1 - Math.max(0, S.land) / 0.32) * Math.PI);
      ((b.scale.y *= 1 - 0.14 * q), (b.scale.x *= 1 + 0.07 * q), (b.scale.z *= 1 + 0.05 * q), (b.position.y -= 0.025 * q));
    }
    // ลิ้น
    l.tng > 0.02 && (s.uJaw.value = S.lkT > 0 ? Math.max(s.uJaw.value * 0.5, S.lkJ ?? 0.3) : Math.max(s.uJaw.value, Math.min(0.95, 0.3 + 0.55 * l.tng)));
    ((S.td += ((c.tdroop ?? 1) - S.td) * Math.min(1, e * 10)), (S.ts += ((c.tside ?? 0) - S.ts) * Math.min(1, e * 14)));
    let dbg = i.ccsTgDbg;   // [ยาว, งอ, ข้าง, อ้าปาก, จุดเริ่มงอ] สำหรับปรับลิ้น
    dbg ? ((s.uJaw.value = dbg[3]), ccsTongue(i, dbg[0], dbg[1], dbg[2], 0, dbg[4])) : i.chowF && ccsTongue(i, l.tng ?? 0, S.td, S.ts, c.tcurl ?? 0, S.lkT > 0 ? CCS_LICK[4] : void 0);
    // เสียง (เฉพาะน้องของผู้เล่น)
    if (P && typeof ccsDogSay == "function") {
      let w = a.want;
      if (w === "bark" && c.bark > 0.5) {
        let n = Math.floor(a.t / 0.55);
        n !== S.bk && ((S.bk = n), ccsDogSay("bark"));
      } else w !== "bark" && (S.bk = -1);
      (w !== S.w0 && ((S.w0 = w), (S.one = 0)), !S.one && w === "howl" && a.t > 0.6 && ((S.one = 1), ccsDogSay("howl")), !S.one && w === "yawn" && a.t > 0.35 && ((S.one = 1), ccsDogSay("yawn")));
      w === "eat" && a.t > 0.2 && ccsDogSay("chomp");
      w === "drink" && a.t > 0.3 && ccsDogSay("lap");
    }
  }
