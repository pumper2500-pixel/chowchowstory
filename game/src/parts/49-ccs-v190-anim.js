  // ===== v190: ท่าทางใหม่ตามสเปก Animation =====
  // บิดขี้เกียจ · นอนหงาย · ขอมือ · กิน · ดื่ม · เห่า · หอน · กระโดด/ลงพื้น · ขุด · ว่ายน้ำ · เลียตัว
  // + ลิ้นม่วงดำแยกชิ้น (หอบหลังวิ่ง · เลียปาก · เลียน้ำ) · หันมองกล้องตอนยืนว่าง · ยกขาหน้าตามข้อไหล่/ข้อมือ
  var ccsAnimV = null,
    ccsTgM = null;
  function ccsAV() {
    return ccsAnimV ?? (ccsAnimV = { a: new Oe(), b: new Oe(), m: new Oe(), v: new H(), w: new H(), q: new H() });
  }
  // รองเท้า/ของที่เท้าหน้า ยกตามขาเหมือนใน shader (หมุนข้อมือ แล้วหมุนข้อไหล่ + กางออกข้าง)
  function ccsPawLiftM(i, m, lp) {
    let n = i.uni,
      s = i.M,
      pl = n?.uPawLift?.value;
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
    let y0 = s.hip * 0.95;
    V.a.makeTranslation(sx, y0, sz).multiply(V.b.makeRotationZ(pl.w * lf * sd)).multiply(V.m.makeRotationX(-1.25 * lf));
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
  // ลิ้นม่วงดำแยกชิ้น — สร้างในพิกัดโมเดลดิบที่ปาก แล้วให้ shader ตัวน้องดัดตาม (ฟูหัว หันหัว อ้าปาก) เหมือนเครื่องประดับ
  function ccsTongue(i, out, droop, side, curl) {
    let pm = i.poseMesh,
      T = i.ccsTg;
    if (!i.chowF || !pm?.material?.onBeforeCompile || typeof ccsAccMat != "function") return;
    if (!T) {
      if (out < 0.02) return;
      let NU = 12,
        NV = 10,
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
      ccsTgM ?? (ccsTgM = new X({ color: 2890555, roughness: 0.38, metalness: 0, side: 2 }));
      let m = new R(g, ccsAccMat(ccsTgM, pm)),
        M = i.M,
        fe = i.faceI?.e;
      ((m.name = "ccsTongue"), (m.frustumCulled = !1), (m.castShadow = !1), pm.add(m));
      T = i.ccsTg = { m, g, NU, NV, k: "", x0: fe ? (fe[0][0] + fe[1][0]) / 2 : 0, y0: M.noseY - 0.101 * M.H, z0: M.noseZ - 0.157 * M.L, L: M.L };
    }
    T.m.visible = out > 0.02;
    let k = [out, droop, side, curl].map((v) => Math.round(v * 150)).join();
    if (!T.m.visible || k === T.k) return;
    T.k = k;
    let A = T.g.attributes.position.array,
      L = T.L,
      NU = T.NU,
      NV = T.NV,
      len = L * (0.11 + 0.085 * out),
      ds = len / (NU - 1),
      zl = T.z0 + (droop < 0 ? 0.17 : 0.09) * L,
      kb = ds / (0.0223 * L),
      x = T.x0,
      y = T.y0,
      z = T.z0,
      ph = 0.06,
      ps = 0,
      dx = 0,
      dy = 0,
      dz = 1;
    for (let u = 0; u < NU; u++) {
      let f = u / (NU - 1);
      ((dx = Math.sin(ps) * Math.cos(ph)), (dy = -Math.sin(ph)), (dz = Math.cos(ps) * Math.cos(ph)));
      let X0 = 1 - dx * dx,
        X1 = -dx * dy,
        X2 = -dx * dz,
        xl = Math.hypot(X0, X1, X2) || 1;
      ((X0 /= xl), (X1 /= xl), (X2 /= xl));
      let Y0 = dy * X2 - dz * X1,
        Y1 = dz * X0 - dx * X2,
        Y2 = dx * X1 - dy * X0,
        w = 0.033 * L * (1 - 0.1 * f) * (f > 0.75 ? Math.sqrt(Math.max(0.06, 1 - ((f - 0.75) / 0.25) ** 2)) : 1),
        h = 0.009 * L * (1 - 0.35 * f);
      for (let v = 0; v < NV; v++) {
        let a = (v / NV) * Math.PI * 2,
          ca = Math.cos(a),
          sa = Math.sin(a),
          cup = sa > 0 ? -0.45 * h * (1 - ca * ca) : 0,   // ร่องกลางลิ้นด้านบน
          o = (u * NV + v) * 3;
        ((A[o] = x + X0 * w * ca + Y0 * (h * sa + cup)), (A[o + 1] = y + X1 * w * ca + Y1 * (h * sa + cup)), (A[o + 2] = z + X2 * w * ca + Y2 * (h * sa + cup)));
      }
      if (u < NU - 1) {
        ((x += dx * ds), (y += dy * ds), (z += dz * ds));
        if (z > zl) ((ph += droop * 0.16 * kb + (f > 0.55 ? curl * 0.3 * kb : 0)), (ps += side * 0.2 * kb));
      }
    }
    let o = NU * NV * 3;
    ((A[o] = x + dx * ds * 0.3), (A[o + 1] = y + dy * ds * 0.3), (A[o + 2] = z + dz * ds * 0.3));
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
    t && g ? (S.pant = Math.min(1, S.pant + e * (g.amp > 0.7 ? 0.08 : 0.025))) : (S.pant = Math.max(0, S.pant - e * 0.03));
    if (S.pant > 0.2 && (calm || w === "happy")) {
      let k = Math.min(1, (S.pant - 0.2) * 2);
      ((c.jaw = Math.max(c.jaw, 0.85 + Math.abs(Math.sin(i.t * 11)) * 0.25 * k)), (c.tng = Math.max(c.tng, 0.85 * k)), (c.tdroop = 0.7));
    } else t && S.pant > 0.35 && (c.tng = Math.max(c.tng, 0.55 * S.pant));
    // เลียปาก/จมูกเป็นพัก ๆ ตอนอยู่เฉย
    calm && S.pant < 0.3 && !i.ccsSleep && (S.lk -= e) < 0 && ((S.lkT = 0.7), (S.lk = 6 + Math.random() * 10), (S.lkS = Math.random() < 0.5 ? -1 : 1));
    if (S.lkT > 0) {
      S.lkT -= e;
      let k = 1 - Math.max(0, S.lkT) / 0.7,
        b = Math.sin(k * Math.PI);
      ((c.tng = Math.max(c.tng, 1.7 * b)), (c.tdroop = -3.4), (c.tside = Math.sin(k * Math.PI * 2) * 0.9 * S.lkS), (c.jaw = Math.max(c.jaw, 0.35 + 0.4 * b)));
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
    if (S.land > 0) {
      S.land -= e;
      let q = Math.sin(Math.sqrt(1 - Math.max(0, S.land) / 0.32) * Math.PI);
      ((b.scale.y *= 1 - 0.14 * q), (b.scale.x *= 1 + 0.07 * q), (b.scale.z *= 1 + 0.05 * q), (b.position.y -= 0.025 * q));
    }
    // ลิ้น
    l.tng > 0.02 && (s.uJaw.value = Math.max(s.uJaw.value, Math.min(0.95, 0.3 + 0.55 * l.tng)));
    ((S.td += ((c.tdroop ?? 1) - S.td) * Math.min(1, e * 10)), (S.ts += ((c.tside ?? 0) - S.ts) * Math.min(1, e * 14)));
    i.chowF && ccsTongue(i, l.tng ?? 0, S.td, S.ts, c.tcurl ?? 0);
    // เสียง (เฉพาะน้องของผู้เล่น)
    if (P && typeof ccsDogSay == "function") {
      let w = a.want;
      if (w === "bark" && c.bark > 0.5) {
        let n = Math.floor(a.t / 0.55);
        n !== S.bk && ((S.bk = n), ccsDogSay("bark"));
      } else w !== "bark" && (S.bk = -1);
      (w !== S.w0 && ((S.w0 = w), (S.one = 0)), !S.one && w === "howl" && a.t > 0.6 && ((S.one = 1), ccsDogSay("howl")));
      w === "eat" && a.t > 0.2 && ccsDogSay("chomp");
      w === "drink" && a.t > 0.3 && ccsDogSay("lap");
    }
  }
