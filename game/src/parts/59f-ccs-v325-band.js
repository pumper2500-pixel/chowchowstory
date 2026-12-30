  // v325: วงคลื่นคราม — เครื่องดนตรีโมเดลใหม่แบบสมจริง (กีตาร์โปร่งซันเบิร์สต์ · คีย์บอร์ดบนขาตั้ง X · ไมค์บนขาตั้ง · กลองชุดสีแดง)
  // + นักดนตรี 4 คนเล่นตามจังหวะเพลงที่เปิดอยู่จริง (ดึงจังหวะจากนาฬิกาเสียงของวง) · มือจับเครื่องดนตรีด้วย IK สองข้อต่อ
  // ประหยัดมือถือ: ชิ้นนิ่งรวมเป็นรูปทรงเดียวต่อวัสดุ (สีลงที่จุด) · คีย์เปียโนเป็น InstancedMesh · ท่าเล่นคำนวณเฉพาะตอนผู้เล่นอยู่ใกล้
  var ccsBand = { m: {}, st: { pos: 0, live: 0 }, on: !1 };
  function ccsBandMat(k) {
    let o = {
      gloss: { roughness: 0.3 },
      satin: { roughness: 0.55 },
      matte: { roughness: 0.86 },
      chrome: { roughness: 0.26, metalness: 0.55 },
      brass: { roughness: 0.34, metalness: 0.5 },
      lcd: { roughness: 0.35, emissive: 2969855, emissiveIntensity: 0.75 },
    }[k];
    return ccsBand.m[k] ?? (ccsBand.m[k] = new X(Object.assign({ vertexColors: !0, roughness: 0.6, metalness: 0 }, o)));
  }
  function ccsBandC(h, f = 1) {
    let c = new ae(h);
    return f === 1 ? c : c.multiplyScalar(f);
  }
  // รวมชิ้นส่วนหลายรูปทรงเป็นรูปทรงเดียว (สีต่อจุด) — col เป็นสี, ฟังก์ชัน (ตำแหน่งในชิ้น) → สี, หรือ null = ใช้สีที่ติดมากับรูปทรง
  function ccsBandMerge(list) {
    let n = 0;
    for (let it of list) ((it.q = it.g.index ? it.g.toNonIndexed() : it.g), (n += it.q.attributes.position.count));
    let P = new Float32Array(n * 3), N = new Float32Array(n * 3), Q = new Float32Array(n * 3), v = new H(), lv = new H(), nm = new Ht(), t = new ae(), o = 0;
    for (let { q, m, c } of list) {
      let pa = q.attributes.position, na = q.attributes.normal, ca = q.attributes.color;
      nm.getNormalMatrix(m);
      for (let k = 0; k < pa.count; k++, o += 3) {
        (lv.fromBufferAttribute(pa, k), v.copy(lv).applyMatrix4(m), (P[o] = v.x), (P[o + 1] = v.y), (P[o + 2] = v.z));
        (v.fromBufferAttribute(na, k).applyMatrix3(nm).normalize(), (N[o] = v.x), (N[o + 1] = v.y), (N[o + 2] = v.z));
        let col = typeof c == "function" ? c(lv, t) : (c ?? (ca ? t.fromBufferAttribute(ca, k) : t.setRGB(1, 1, 1)));
        ((Q[o] = col.r), (Q[o + 1] = col.g), (Q[o + 2] = col.b));
      }
    }
    let g = new qe();
    return (g.setAttribute("position", new Fe(P, 3)), g.setAttribute("normal", new Fe(N, 3)), g.setAttribute("color", new Fe(Q, 3)), g.computeBoundingSphere(), g);
  }
  // ตัวช่วยประกอบชิ้น: add(วัสดุ, รูปทรง, สี, ตำแหน่ง, หมุน, สเกล) · base = เมทริกซ์ฐานของกลุ่มชิ้น (เช่น กลองแต่ละใบ)
  function ccsBandParts() {
    let L = {}, E = new Yn(), Q = new At(), S = new H(), P = new H(), Y = new H(0, 1, 0), D = new H();
    let api = {
      base: new Oe(),
      addM(mat, geo, col, m) {
        return ((L[mat] ?? (L[mat] = [])).push({ g: geo, m: api.base.clone().multiply(m), c: col }), api);
      },
      add(mat, geo, col, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) {
        return api.addM(mat, geo, col, new Oe().compose(P.set(x, y, z), Q.setFromEuler(E.set(rx, ry, rz)), S.set(sx, sy, sz)));
      },
      // ท่อ/แท่งกลมจากจุด a ไปจุด b
      seg(mat, a, b, r, col, n = 8, r2 = r) {
        D.subVectors(b, a);
        let len = D.length();
        if (len < 1e-5) return api;
        return api.addM(mat, new re(r2, r, len, n), col, new Oe().compose(P.addVectors(a, b).multiplyScalar(0.5), Q.setFromUnitVectors(Y, D.normalize()), S.set(1, 1, 1)));
      },
      mesh(group, shadow = !0) {
        let out = {};
        for (let k in L) {
          let o = new R(ccsBandMerge(L[k]), ccsBandMat(k));
          ((o.castShadow = shadow), (o.receiveShadow = !0), group.add(o), (out[k] = o));
        }
        return out;
      },
    };
    return api;
  }
  var ccsBandV = (x, y, z) => new H(x, y, z);

  // ───────── กีตาร์โปร่ง (แกน x = ทางคอกีตาร์, y = กว้าง ฝั่ง +y คือสายเบส, z = หน้าไม้ด้านบน) ─────────
  function ccsGtrHalf(x) {   // ความกว้างครึ่งหนึ่งของบอดี้ตามแนวยาว (ทรงเดรดนอต: ส่วนล่างกว้าง เอวคอด ส่วนบนเล็กกว่า)
    let s = Math.min(1, Math.max(0, (x + 0.1) / 0.23));
    return 0.152 - 0.046 * Math.exp(-(((x - 0.025) / 0.045) ** 2)) - 0.02 * s * s * (3 - 2 * s);
  }
  function ccsGtrOutline(n) {
    let pts = [];
    for (let k = 0; k < n; k++) {
      let t = (k / n) * Math.PI * 2, x = -0.025 - 0.155 * Math.cos(t), y = Math.sin(t) * ccsGtrHalf(x);
      if (y < 0) {   // คัตอะเวย์ฝั่งสายแหลม: เว้าส่วนบนให้มือซ้ายเอื้อมเฟร็ตสูงได้
        let s = Math.min(1, Math.max(0, (x - 0.03) / 0.075));
        y *= 1 - 0.6 * s * s * (3 - 2 * s);
      }
      pts.push([x, y]);
    }
    return pts;
  }
  // หน้าไม้/แผ่นหลัง: วงซ้อนจากจุดกลางไปขอบ (ทำสีไล่ซันเบิร์สต์ได้)
  function ccsGtrFan(out, cx, z, up, colAt) {
    let K = 5, n = out.length, pos = [], nor = [], col = [], idx = [], t = new ae();
    for (let r = 0; r <= K; r++) {
      let s = r / K;
      for (let k = 0; k < (r ? n : 1); k++) {
        let x = r ? cx + (out[k][0] - cx) * s : cx, y = r ? out[k][1] * s : 0;
        (pos.push(x, y, z), nor.push(0, 0, up ? 1 : -1), colAt(s, x, y, t), col.push(t.r, t.g, t.b));
      }
    }
    let ring = (r, k) => (r ? 1 + (r - 1) * n + (k % n) : 0);
    for (let r = 0; r < K; r++)
      for (let k = 0; k < n; k++) {
        let a = ring(r, k), b = ring(r, k + 1), c = ring(r + 1, k), d = ring(r + 1, k + 1);
        r ? (up ? idx.push(a, c, d, a, d, b) : idx.push(a, d, c, a, b, d)) : up ? idx.push(0, c, d) : idx.push(0, d, c);
      }
    let g = new qe();
    return (g.setAttribute("position", new Fe(pos, 3)), g.setAttribute("normal", new Fe(nor, 3)), g.setAttribute("color", new Fe(col, 3)), g.setIndex(idx), g);
  }
  function ccsGtrSide(out, d) {   // ข้างกล่องเสียง
    let n = out.length, pos = [], nor = [], idx = [];
    for (let k = 0; k < n; k++) {
      let a = out[(k + n - 1) % n], b = out[(k + 1) % n], tx = b[0] - a[0], ty = b[1] - a[1], l = Math.hypot(tx, ty) || 1;
      for (let z of [0, -d]) (pos.push(out[k][0], out[k][1], z), nor.push(ty / l, -tx / l, 0));
    }
    for (let k = 0; k < n; k++) {
      let a = k * 2, b = ((k + 1) % n) * 2;
      idx.push(a, a + 1, b + 1, a, b + 1, b);
    }
    let g = new qe();
    return (g.setAttribute("position", new Fe(pos, 3)), g.setAttribute("normal", new Fe(nor, 3)), g.setIndex(idx), g);
  }
  function ccsBandGuitar() {
    let B = ccsBandParts(), g = new J(), out = ccsGtrOutline(72), D = 0.068, V = ccsBandV,
      amber = ccsBandC(15835192), burst = ccsBandC(11810844), edge = ccsBandC(2756613), maho = ccsBandC(7029025), rose = ccsBandC(2492941),
      cream = ccsBandC(15985869), chrome = ccsBandC(14079708), pearl = ccsBandC(15527140);
    // หน้าไม้สปรูซ สีซันเบิร์สต์ + ลายเสี้ยนไม้ตามยาว
    B.add("gloss", ccsGtrFan(out, -0.03, 0, !0, (s, x, y, t) => {
      (s < 0.55 ? t.copy(amber) : s < 0.86 ? t.copy(amber).lerp(burst, (s - 0.55) / 0.31) : t.copy(burst).lerp(edge, Math.min(1, (s - 0.86) / 0.12)));
      t.multiplyScalar(0.93 + 0.07 * Math.sin(y * 260 + Math.sin(x * 37) * 2));
    }), null);
    B.add("gloss", ccsGtrFan(out, -0.03, -D, !1, (s, x, y, t) => t.copy(maho).multiplyScalar(0.85 + 0.15 * Math.sin(y * 90 + x * 20))), null);
    B.add("gloss", ccsGtrSide(out, D), maho);
    let rim = (z) => new Yi(new Xi(out.map(([x, y]) => new H(x, y, z)), !0), 72, 0.0034, 4, !0);
    (B.add("gloss", rim(-0.0012), cream), B.add("gloss", rim(-D + 0.0012), cream));
    // ปากเสียง + โรเซตต์ + ปิ๊กการ์ดลายกระ
    B.add("matte", new re(0.035, 0.035, 0.0012, 32), ccsBandC(659202), 0.048, 0, 0.0004, Math.PI / 2);
    for (let [r, w, c] of [[0.042, 0.0034, cream], [0.048, 0.0018, ccsBandC(5269168)], [0.052, 0.0016, cream]]) B.add("gloss", new vt(r, w, 3, 32), c, 0.048, 0, 0.0006);
    let pg = new mn();
    pg.absellipse(0, 0, 0.052, 0.027, 0, Math.PI * 2, !1, 0);
    B.add("gloss", new Is(pg, 24), (p, t) => t.setRGB(0.12, 0.035, 0.012).multiplyScalar(0.75 + 0.5 * Math.abs(Math.sin(p.x * 210 + Math.cos(p.y * 260) * 1.6))), 0.028, -0.062, 0.0009, 0, 0, -0.55);
    // สะพานสาย + หย่อง + หมุดสาย
    (B.add("satin", new ee(0.02, 0.09, 0.007), rose, -0.087, 0, 0.0035), B.add("gloss", new ee(0.0028, 0.072, 0.0045), cream, -0.081, 0, 0.0088));
    for (let k = 0; k < 6; k++) B.add("gloss", new re(0.0026, 0.0026, 0.006, 6), pearl, -0.092, (k - 2.5) * 0.0118, 0.0078, Math.PI / 2);
    // คอ + ฟิงเกอร์บอร์ด + เฟร็ต + มุก
    (B.add("satin", new re(0.0175, 0.0175, 0.29, 12), maho, 0.27, 0, -0.002, 0, 0, Math.PI / 2, 1, 1, 0.62), B.add("satin", new ee(0.034, 0.033, 0.05), maho, 0.13, 0, -0.026));
    B.add("satin", new ee(0.29, 0.038, 0.006), rose, 0.265, 0, 0.0135);
    let fx = (n) => 0.405 - 0.485 * (1 - 2 ** (-n / 12));
    for (let n = 1; n <= 15; n++) B.add("chrome", new ee(0.0016, 0.038, 0.0024), chrome, fx(n), 0, 0.0172);
    for (let n of [3, 5, 7, 9, 15]) B.add("gloss", new re(0.0034, 0.0034, 0.001, 8), pearl, (fx(n - 1) + fx(n)) / 2, 0, 0.0167, Math.PI / 2);
    for (let y of [-0.009, 0.009]) B.add("gloss", new re(0.0034, 0.0034, 0.001, 8), pearl, (fx(11) + fx(12)) / 2, y, 0.0167, Math.PI / 2);
    B.add("gloss", new ee(0.004, 0.038, 0.0075), cream, 0.408, 0, 0.0155);
    // หัวกีตาร์เอียงไปหลัง + ลูกบิด 3+3
    let hb = new Oe().compose(V(0.41, 0, 0.012), new At().setFromEuler(new Yn(0, 0.2, 0)), V(1, 1, 1));
    B.base.copy(hb);
    (B.add("satin", new ee(0.095, 0.05, 0.012), maho, 0.048, 0, -0.004), B.add("gloss", new ee(0.093, 0.048, 0.0016), ccsBandC(526344), 0.048, 0, 0.0024));
    B.add("gloss", new ee(0.022, 0.006, 0.0006), cream, 0.07, 0, 0.0034);
    for (let k = 0; k < 3; k++)
      for (let s of [-1, 1]) {
        let x = 0.022 + k * 0.024;
        (B.add("chrome", new re(0.0032, 0.0032, 0.012, 6), chrome, x, s * 0.016, 0.004, Math.PI / 2), B.add("chrome", new re(0.0036, 0.0036, 0.018, 6), chrome, x, s * 0.032, -0.004));
        B.add("gloss", new we(0.0075, 8, 6), pearl, x, s * 0.044, -0.004, 0, 0, 0, 1, 0.5, 0.45);
      }
    B.base.identity();
    // สาย 6 เส้น (เส้นเบส 4 เส้นสีทองเหลือง)
    let nutT = new H(0.41, 0, 0.0195).applyMatrix4(new Oe().makeTranslation(0, 0, 0));
    for (let k = 0; k < 6; k++) {
      let ys = (2.5 - k) * 0.0088, yn = (2.5 - k) * 0.0057, c = k < 4 ? ccsBandC(13147734) : ccsBandC(15198183);
      B.seg("chrome", V(-0.081, ys, 0.0114), V(nutT.x, yn, nutT.z), k < 4 ? 0.0011 : 0.0008, c, 4);
      let post = V(0.022 + (k < 3 ? k : 5 - k) * 0.024, k < 3 ? 0.016 : -0.016, 0.009).applyMatrix4(hb);
      B.seg("chrome", V(nutT.x, yn, nutT.z), post, 0.0008, c, 3);
    }
    // ปรีแอมป์ข้างบอดี้ + หมุดสายสะพาย
    let px = 0.058, py = ccsGtrHalf(px) * Math.sin(Math.acos(Math.min(1, Math.max(-1, -(px + 0.025) / 0.155))));
    B.add("satin", new ee(0.048, 0.004, 0.026), ccsBandC(1052688), px, py + 0.0015, -0.032);
    for (let k = 0; k < 3; k++) B.add("chrome", new re(0.0028, 0.0028, 0.004, 8), chrome, px - 0.014 + k * 0.014, py + 0.004, -0.032);
    (B.add("chrome", new re(0.0045, 0.0045, 0.008, 8), chrome, -0.183, 0, -0.034, 0, 0, Math.PI / 2), B.add("chrome", new re(0.0045, 0.0045, 0.008, 8), chrome, 0.13, 0.02, -0.04, Math.PI / 2));
    B.mesh(g);
    // ตำแหน่งที่มือใช้: ช่องดีดสาย และตำแหน่งเฟร็ต
    g.userData = { fx, strum: V(0.012, 0, 0.03), tail: V(-0.183, 0, -0.034), heel: V(0.13, 0.024, -0.04) };
    return g;
  }

  // ───────── คีย์บอร์ด 37 คีย์ (x = ตามยาว เสียงต่ำอยู่ +x ฝั่งมือซ้ายผู้เล่น, ผู้เล่นยืนฝั่ง -z) ─────────
  function ccsBandKeyboard(stageY) {
    let B = ccsBandParts(), g = new J(), V = ccsBandV, blk = ccsBandC(855568), dk = ccsBandC(1579038), chrome = ccsBandC(13424087), floor = -(stageY);
    (B.add("satin", new ee(0.64, 0.035, 0.155), blk, 0, 0, 0), B.add("gloss", new ee(0.02, 0.047, 0.162), ccsBandC(1118481), 0.33, 0.004, 0), B.add("gloss", new ee(0.02, 0.047, 0.162), ccsBandC(1118481), -0.33, 0.004, 0));
    B.add("gloss", new ee(0.64, 0.004, 0.006), ccsBandC(9145227), 0, 0.016, -0.078);
    // แผงหน้าปัด: จอฟ้า ปุ่มหมุน ปุ่มกด ลำโพง
    (B.add("satin", new ee(0.1, 0.004, 0.038), ccsBandC(1052688), 0, 0.0185, 0.046), B.add("lcd", new ee(0.088, 0.003, 0.03), ccsBandC(2124031, 0.55), 0, 0.0205, 0.046));
    for (let k = 0; k < 2; k++) {
      B.add("satin", new re(0.0085, 0.0095, 0.008, 14), ccsBandC(2368548), 0.09 + k * 0.03, 0.022, 0.046);
      B.add("gloss", new ee(0.0015, 0.0012, 0.007), ccsBandC(16777215), 0.09 + k * 0.03, 0.0262, 0.042);
    }
    for (let k = 0; k < 8; k++) B.add("gloss", new ee(0.012, 0.004, 0.008), [ccsBandC(14239288), ccsBandC(15658734), ccsBandC(8355711), ccsBandC(3381759)][k % 4], -0.075 - k * 0.017, 0.0195, 0.034 + (k % 2) * 0.016);
    for (let s of [-1, 1]) {
      B.add("matte", new ee(0.085, 0.002, 0.04), ccsBandC(1710618), s * 0.245, 0.0178, 0.046);
      for (let r = 0; r < 4; r++) B.add("satin", new ee(0.078, 0.0012, 0.0024), ccsBandC(4210752), s * 0.245, 0.019, 0.032 + r * 0.009);
    }
    // ล้อ pitch/mod
    for (let k = 0; k < 2; k++) B.add("satin", new re(0.009, 0.009, 0.007, 12), ccsBandC(3355443), 0.3 - k * 0.0, 0.022, 0.034 + k * 0.022, 0, 0, Math.PI / 2);
    // ขาตั้ง X: กากบาท 2 ชุด หน้า-หลัง + เท้า + แขนรับ + น็อตกลาง
    let tub = ccsBandC(1645860), w = 0.2, top = -0.03;
    for (let z of [-0.045, 0.045])
      for (let s of [-1, 1]) B.seg("satin", V(s * w, floor + 0.012, z), V(-s * w, top, z), 0.0085, tub, 8);
    B.seg("chrome", V(0, (floor + top) / 2, -0.06), V(0, (floor + top) / 2, 0.06), 0.009, chrome, 10);
    for (let s of [-1, 1]) {
      B.seg("satin", V(s * w, floor + 0.012, -0.11), V(s * w, floor + 0.012, 0.11), 0.01, tub, 8);
      for (let z of [-0.11, 0.11]) B.add("matte", new re(0.012, 0.012, 0.018, 8), ccsBandC(1052688), s * w, floor + 0.012, z, Math.PI / 2);
      B.seg("satin", V(s * w, top, -0.075), V(s * w, top, 0.075), 0.008, tub, 8);
      for (let z of [-0.075, 0.075]) B.add("matte", new re(0.011, 0.011, 0.016, 8), ccsBandC(1052688), s * w, top + 0.005, z, Math.PI / 2);
    }
    B.mesh(g);
    // คีย์: ขาว 22 + ดำ 15 (InstancedMesh) หมุนรอบบานพับท้ายคีย์ตอนกด
    let kw = 0.6 / 22, wg = new ee(kw - 0.0018, 0.012, 0.094), bg = new ee(0.0145, 0.012, 0.058);
    (wg.translate(0, 0, -0.047), bg.translate(0, 0, -0.029));
    let wm = new di(wg, new X({ color: 16250864, roughness: 0.42 }), 22), bm = new di(bg, new X({ color: 1118481, roughness: 0.3 }), 15), keys = [], wi = 0, bi = 0, m = new Oe();
    for (let n = 0; n < 37; n++) {
      let black = [1, 3, 6, 8, 10].includes(n % 12), x = black ? 0.3 - wi * kw : 0.3 - (wi + 0.5) * kw;
      keys.push({ black, i: black ? bi++ : wi++, x, y: black ? 0.0305 : 0.0235, z: 0.02 - (black ? 0.0 : 0), a: 0 });
    }
    for (let k of keys) (m.makeTranslation(k.x, k.y - 0.006, k.z), (k.black ? bm : wm).setMatrixAt(k.i, m));
    for (let o of [wm, bm]) ((o.castShadow = !0), (o.receiveShadow = !0), g.add(o));
    g.userData = { keys, wm, bm, kw };
    return g;
  }
  function ccsBandKeySet(kb, n, a) {
    let k = kb.userData.keys[n];
    if (!k || Math.abs(k.a - a) < 0.004) return;
    k.a = a;
    let m = (ccsBand._km ?? (ccsBand._km = new Oe())).makeRotationX(-a);
    (m.setPosition(k.x, k.y - 0.006, k.z), (k.black ? kb.userData.bm : kb.userData.wm).setMatrixAt(k.i, m));
    (k.black ? kb.userData.bm : kb.userData.wm).instanceMatrix.needsUpdate = !0;
  }

  // ───────── ไมค์ + ขาตั้งตรง (พิกัดเวที) ─────────
  function ccsBandMic(B, at, clipY, grille) {
    let V = ccsBandV, blk = ccsBandC(1184274), chrome = ccsBandC(13950175);
    // ฐานกลมหล่อเหล็ก + ท่อสองท่อน + ข้อล็อก
    B.add("satin", new ks([new me(0, 0.022), new me(0.03, 0.021), new me(0.07, 0.012), new me(0.085, 0.004), new me(0.085, 0), new me(0, 0)].reverse(), 28), blk, at.x, at.y, at.z);
    B.seg("satin", V(at.x, at.y + 0.02, at.z), V(at.x, clipY - 0.2, at.z), 0.0085, blk, 10);
    B.add("chrome", new re(0.0135, 0.0135, 0.03, 12), chrome, at.x, clipY - 0.2, at.z);
    B.seg("chrome", V(at.x, clipY - 0.2, at.z), V(at.x, clipY, at.z), 0.0058, chrome, 8);
    // คอห่าน/คลิปจับไมค์เอียงหาปาก
    let c = V(at.x, clipY, at.z), dir = grille.clone().sub(c).normalize(), q = new At().setFromUnitVectors(V(0, 1, 0), dir), hEnd = grille.clone().addScaledVector(dir, -0.15);
    B.addM("satin", new re(0.012, 0.012, 0.03, 10, 1, !0), blk, new Oe().compose(c.clone().addScaledVector(dir, 0.012), q, V(1, 1, 1)));
    B.seg("satin", hEnd, grille.clone().addScaledVector(dir, -0.028), 0.0165, blk, 14, 0.0115);
    B.addM("chrome", new vt(0.0188, 0.004, 6, 24), chrome, new Oe().compose(grille.clone().addScaledVector(dir, -0.024), new At().setFromUnitVectors(V(0, 0, 1), dir), V(1, 1, 1)));
    // หัวตะแกรงเงิน มีลายตาข่าย
    B.addM("chrome", new we(0.026, 24, 16), (p, t) => {
      let a = Math.atan2(p.z, p.x), b = Math.asin(Math.max(-1, Math.min(1, p.y / 0.026))), l = Math.abs(Math.sin(a * 10)) < 0.3 || Math.abs(Math.sin(b * 12)) < 0.3;
      return t.setRGB(0.78, 0.79, 0.82).multiplyScalar(l ? 0.55 : 1);
    }, new Oe().compose(grille, q, V(1, 1.1, 1)));
    // สายไมค์ลงพื้นแล้วอ้อมไปหลังเวที
    let cab = new Xi([hEnd, hEnd.clone().add(V(0.012, -0.05, 0.01)), V(at.x + 0.02, clipY - 0.25, at.z + 0.015), V(at.x + 0.03, at.y + 0.2, at.z + 0.02), V(at.x + 0.06, at.y + 0.006, at.z - 0.04), V(at.x + 0.3, at.y + 0.006, at.z - 0.35)]);
    B.add("satin", new Yi(cab, 48, 0.0045, 5, !1), blk);
    return { hEnd, grille, dir, grip: hEnd.clone().lerp(grille, 0.35) };
  }

  // ───────── กลองชุดสีแดง (พิกัดเวที รอบตำแหน่งคนตีกลอง D) ─────────
  function ccsBandDrum(B, m, r, d, shell, opt = {}) {   // กลอง 1 ใบ: แกน y ของเมทริกซ์ m = ทิศหน้ากลอง
    let chrome = ccsBandC(14013915), head = opt.head ?? ccsBandC(15527658);
    B.base.copy(m);
    B.add("gloss", new re(r, r, d, 28, 2, !0), (p, t) => t.copy(shell).multiplyScalar(0.86 + 0.14 * Math.sin(p.x * 90 + p.z * 70) * Math.sin(p.y * 120)));
    B.add("gloss", new re(r * 0.998, r * 0.998, d * 0.6, 28, 1, !0), shell.clone().multiplyScalar(0.45));
    for (let s of opt.front ? [-1] : [-1, 1]) B.add("satin", new re(r * 0.985, r * 0.985, 0.002, 28), s > 0 ? head : head.clone().multiplyScalar(0.88), 0, (s * d) / 2, 0);
    for (let s of [-1, 1]) B.add(opt.woodHoop ? "gloss" : "chrome", new vt(r + 0.004, opt.woodHoop ? 0.012 : 0.0055, 5, 28), opt.woodHoop ? shell.clone().multiplyScalar(0.8) : chrome, 0, (s * d) / 2, 0, Math.PI / 2);
    let n = opt.lugs ?? 8;
    for (let k = 0; k < n; k++) {
      let a = ((k + 0.5) / n) * Math.PI * 2, x = Math.cos(a), z = Math.sin(a);
      B.add("chrome", new ee(0.009, Math.min(0.05, d * 0.42), 0.011), chrome, x * (r + 0.006), 0, z * (r + 0.006), 0, -a, 0);
    }
    B.base.identity();
  }
  function ccsBandCymbal(R0) {   // ฉาบ: กลึงจากโปรไฟล์บาง มีโดมกลาง + เส้นกลึงวงรอบ
    let p = [[0, 0.013], [0.016, 0.012], [0.024, 0.0052], [0.04, 0.003], [R0, -0.0032], [R0, -0.0046], [0.04, 0.0015], [0.024, 0.0036], [0.016, 0.0105], [0, 0.0115]].map(([x, y]) => new me(x, y));
    let g = new ks(p, 28), c = new Float32Array(g.attributes.position.count * 3), P = g.attributes.position;
    for (let k = 0; k < P.count; k++) {
      let r = Math.hypot(P.getX(k), P.getZ(k)), f = 0.86 + 0.14 * Math.sin(r * 820);
      ((c[k * 3] = 0.82 * f), (c[k * 3 + 1] = 0.56 * f), (c[k * 3 + 2] = 0.2 * f));
    }
    return (g.setAttribute("color", new Fe(c, 3)), g);
  }
  function ccsBandStand(B, foot, topY, spread = 0.1) {   // ขาตั้งสามขา + เสาตั้ง
    let V = ccsBandV, chrome = ccsBandC(13424087), y0 = foot.y;
    B.seg("chrome", V(foot.x, y0 + 0.06, foot.z), V(foot.x, topY, foot.z), 0.006, chrome, 8);
    for (let k = 0; k < 3; k++) {
      let a = (k / 3) * Math.PI * 2 + 0.5;
      B.seg("chrome", V(foot.x, y0 + 0.075, foot.z), V(foot.x + Math.cos(a) * spread, y0 + 0.004, foot.z + Math.sin(a) * spread), 0.0045, chrome, 6);
      B.add("matte", new we(0.007, 6, 4), ccsBandC(1052688), foot.x + Math.cos(a) * spread, y0 + 0.004, foot.z + Math.sin(a) * spread);
    }
  }
  function ccsBandDrums(g, D, stageY) {
    let B = ccsBandParts(), V = ccsBandV, red = ccsBandC(12193557), chrome = ccsBandC(13424087), Y = stageY, Q = new At(), E = new Yn(), M = (p, rx = 0, ry = 0, rz = 0) => new Oe().compose(p, Q.setFromEuler(E.set(rx, ry, rz)).clone(), V(1, 1, 1));
    let kit = {};
    // กลองเบส: หน้ากลองหันหาคนดู (หน้าหน้ามีลายวงเป็นภาพแยก)
    let K = (kit.K = V(D.x, Y + 0.2, D.z + 0.4));
    ccsBandDrum(B, M(K, Math.PI / 2), 0.19, 0.26, red, { front: 1, lugs: 10, woodHoop: 1 });
    for (let s of [-1, 1]) B.seg("chrome", V(K.x + s * 0.16, K.y - 0.07, K.z + 0.08), V(K.x + s * 0.25, Y + 0.004, K.z + 0.13), 0.0055, chrome, 6);
    // แป้นเหยียบกระเดื่อง
    let pd = (kit.pedal = V(K.x + 0.03, Y, K.z - 0.13));
    (B.add("satin", new ee(0.055, 0.008, 0.16), ccsBandC(2763306), pd.x, Y + 0.004, pd.z - 0.08), B.add("chrome", new ee(0.042, 0.006, 0.12), chrome, pd.x, Y + 0.03, pd.z - 0.085, 0.2));
    for (let s of [-1, 1]) B.seg("chrome", V(pd.x + s * 0.025, Y, pd.z - 0.01), V(pd.x + s * 0.025, Y + 0.1, pd.z - 0.01), 0.0035, chrome, 5);
    // ทอมแขวน 2 ใบบนกลองเบส + เสาแขวน
    kit.t1 = V(K.x - 0.1, K.y + 0.25, K.z - 0.07);
    kit.t2 = V(K.x + 0.1, K.y + 0.25, K.z - 0.07);
    B.seg("chrome", V(K.x, K.y + 0.185, K.z - 0.02), V(K.x, K.y + 0.22, K.z - 0.03), 0.009, chrome, 8);
    for (let [p, s] of [[kit.t1, -1], [kit.t2, 1]]) {
      ccsBandDrum(B, M(p, -0.55, 0, s * 0.18), 0.085, 0.075, red, { lugs: 6 });
      B.seg("chrome", V(K.x, K.y + 0.22, K.z - 0.03), p.clone().add(V(-s * 0.04, -0.035, 0.03)), 0.005, chrome, 6);
    }
    // ฟลอร์ทอม (ขวามือคนตี = -x) มีขา 3 ขา
    let ft = (kit.ft = V(D.x - 0.3, Y + 0.31, D.z + 0.12));
    ccsBandDrum(B, M(ft), 0.105, 0.15, red, { lugs: 8 });
    for (let k = 0; k < 3; k++) {
      let a = (k / 3) * Math.PI * 2 + 0.9;
      B.seg("chrome", V(ft.x + Math.cos(a) * 0.115, ft.y + 0.02, ft.z + Math.sin(a) * 0.115), V(ft.x + Math.cos(a) * 0.15, Y + 0.004, ft.z + Math.sin(a) * 0.15), 0.004, chrome, 6);
    }
    // สแนร์บนขาตั้ง (ซ้ายมือคนตี = +x)
    let sn = (kit.sn = V(D.x + 0.17, Y + 0.31, D.z + 0.21));
    ccsBandDrum(B, M(sn, -0.12, 0, 0.1), 0.085, 0.055, ccsBandC(14013915, 0.92), { lugs: 8 });
    ccsBandStand(B, V(sn.x + 0.01, Y, sn.z + 0.01), sn.y - 0.05, 0.09);
    for (let k = 0; k < 3; k++) {
      let a = (k / 3) * Math.PI * 2;
      B.seg("chrome", V(sn.x + 0.01, sn.y - 0.06, sn.z + 0.01), V(sn.x + Math.cos(a) * 0.07, sn.y - 0.03, sn.z + Math.sin(a) * 0.07), 0.003, chrome, 5);
    }
    // ไฮแฮต (ขวามือคนตี) + ฉาบแคร้ช (ซ้ายสูง) + ฉาบไรด์ (ขวาสูง) บนบูมสแตนด์
    let hh = (kit.hh = V(D.x - 0.24, Y + 0.38, D.z + 0.17));
    ccsBandStand(B, V(hh.x, Y, hh.z), hh.y + 0.045, 0.1);
    (B.seg("chrome", V(hh.x, Y + 0.004, hh.z), V(hh.x + 0.04, Y + 0.004, hh.z - 0.13), 0.003, chrome, 4), B.add("satin", new ee(0.045, 0.008, 0.12), ccsBandC(2763306), hh.x + 0.03, Y + 0.012, hh.z - 0.13, 0.12, -0.3));
    let cr = (kit.cr = V(D.x + 0.27, Y + 0.68, D.z + 0.33)), rd = (kit.rd = V(D.x - 0.33, Y + 0.6, D.z + 0.33));
    for (let [p, s] of [[cr, 1], [rd, -1]]) {
      let f = V(p.x + s * 0.12, Y, p.z + 0.06), top = V(f.x, p.y - 0.12, f.z);
      (ccsBandStand(B, f, top.y, 0.11), B.seg("chrome", top, p.clone().add(V(0, -0.02, 0)), 0.005, chrome, 6));
      B.add("satin", new re(0.01, 0.01, 0.014, 8), ccsBandC(1052688), top.x, top.y, top.z);
    }
    // เก้าอี้กลอง
    let th = V(D.x, Y, D.z - 0.03);
    (B.add("satin", new re(0.1, 0.095, 0.045, 24), ccsBandC(1447446), th.x, Y + 0.345, th.z), B.add("chrome", new re(0.03, 0.03, 0.02, 12), chrome, th.x, Y + 0.315, th.z));
    ccsBandStand(B, th, Y + 0.31, 0.12);
    let parts = B.mesh(g);
    // หน้ากลองเบสลายชื่อวง (ภาพ ui/band-kick.webp)
    let fm = new X({ color: 16777215, roughness: 0.6 }), fg = new re(0.186, 0.186, 0.002, 40), fu = fg.attributes.uv, fp = fg.attributes.position;
    for (let k = 0; k < fu.count; k++) fu.setXY(k, 0.5 + fp.getX(k) / 0.372, 0.5 - fp.getZ(k) / 0.372);   // ภาพตั้งตรง ไม่กลับด้าน เมื่อหันหน้าหาคนดู
    let front = new R(fg, fm);
    (front.position.set(K.x, K.y, K.z + 0.131), (front.rotation.x = Math.PI / 2), g.add(front));
    try {
      new jr().load("ui/band-kick.webp", (t) => ((t.colorSpace = Ye), (t.anisotropy = 4), (fm.map = t), (fm.needsUpdate = !0)));
    } catch {}
    kit.front = front;
    // ชิ้นที่ขยับ: ฉาบ 4 ใบ, ไม้กระเดื่อง, ไม้กลอง 2 อัน
    let bm = ccsBandMat("brass");
    let cym = (p, r0, rx, rz) => {
      let o = new R(ccsBandCymbal(r0), bm);
      return (o.position.copy(p), o.rotation.set(rx, 0, rz), (o.castShadow = !0), g.add(o), { o, rx, rz, w: 0 });
    };
    kit.cymCr = cym(cr, 0.125, -0.32, -0.22);
    kit.cymRd = cym(rd, 0.14, -0.22, 0.2);
    kit.hhB = cym(V(hh.x, hh.y - 0.012, hh.z), 0.078, 0, 0);
    kit.hhT = cym(V(hh.x, hh.y, hh.z), 0.078, Math.PI, 0);
    let beater = (kit.beater = new J()), BB = ccsBandParts();
    (BB.seg("chrome", V(0, 0, 0), V(0, 0.15, 0), 0.0028, chrome, 5), BB.add("satin", new re(0.019, 0.019, 0.03, 12), ccsBandC(15658734), 0, 0.15, 0, 0, 0, Math.PI / 2));
    (BB.mesh(beater), beater.position.set(pd.x, Y + 0.1, pd.z - 0.01), g.add(beater));
    kit.sticks = [0, 1].map(() => {
      let s = new J(), SB = ccsBandParts();
      (SB.seg("satin", V(0, -0.03, 0), V(0, 0.2, 0), 0.0055, ccsBandC(14592887), 6, 0.0034), SB.add("satin", new we(0.0048, 6, 5), ccsBandC(15327417), 0, 0.2, 0, 0, 0, 0, 1, 1.4, 1));
      return (SB.mesh(s), g.add(s), s);
    });
    return kit;
  }

  // ───────── ประกอบทั้งวง (เรียกจาก harborInit แทนเครื่องดนตรีชุดเดิม) ─────────
  function ccsBandBuild(g, harbor) {
    let V = ccsBandV, Y = 0.19, n = harbor.notes, b = (ccsBand.b = { g, harbor });
    ((b.singer = n[2]), (b.kp = n[3]), (b.dr = n[4]), (b.gt = n[5]));
    b.dr.root.position.z = -0.24;
    // กีตาร์บนตัวมือกีตาร์ (พิกัดตัวละคร) + สายสะพายอ้อมหลังข้ามไหล่ซ้าย
    let gtr = (b.guitar = harbor.guitar = ccsBandGuitar());
    (gtr.position.set(-0.05, 0.37, 0.215), gtr.rotation.set(-0.16, 0.18, 0.5), b.gt.body.add(gtr), gtr.updateMatrix());
    let gm = gtr.matrix, tail = gtr.userData.tail.clone().applyMatrix4(gm), heel = gtr.userData.heel.clone().applyMatrix4(gm);
    let strap = new Xi([tail, V(-0.19, 0.4, 0.08), V(-0.17, 0.5, -0.12), V(-0.04, 0.66, -0.16), V(0.13, 0.73, -0.07), V(0.17, 0.7, 0.07), heel]);
    let sm = new R(new Yi(strap, 40, 0.009, 5, !1), new X({ color: 5911324, roughness: 0.8 }));
    (sm.scale.set(1, 1, 1), (sm.castShadow = !0), b.gt.body.add(sm));
    // คีย์บอร์ดหน้าคนคีย์บอร์ด
    let kb = (b.kb = ccsBandKeyboard(0.425));
    (kb.position.set(b.kp.root.position.x, Y + 0.425, b.kp.root.position.z + 0.27), g.add(kb));
    let SB = ccsBandParts(), kx = kb.position.x, kz = kb.position.z;
    (SB.add("satin", new ee(0.06, 0.014, 0.1), ccsBandC(1184274), kx - 0.08, Y + 0.008, kz - 0.17, 0.1), SB.add("gloss", new ee(0.05, 0.004, 0.06), ccsBandC(3355443), kx - 0.08, Y + 0.017, kz - 0.18, 0.12));
    SB.add("satin", new Yi(new Xi([V(kx - 0.08, Y + 0.008, kz - 0.12), V(kx - 0.1, Y + 0.004, kz - 0.02), V(kx - 0.15, Y + 0.05, kz + 0.06), V(kx - 0.12, Y + 0.4, kz + 0.07)]), 24, 0.0035, 4, !1), ccsBandC(1184274));
    // ไมค์บนขาตั้งหน้านักร้อง
    let sr = b.singer.root.position;
    b.mic = ccsBandMic(SB, V(sr.x, Y, sr.z + 0.4), Y + 0.8, V(sr.x, Y + 0.93, sr.z + 0.318));   // v327: ถอยไมค์ออกจากหน้าอีก 5.6 ซม. ให้มีช่องว่างตอนโยกตัว
    SB.mesh(g);
    // กลองชุด
    b.kit = ccsBandDrums(g, b.dr.root.position.clone().setY(Y), Y);
    // v327: จำท่ายืนตั้งต้นของกระดูกทุกชิ้น ไว้คืนค่าก่อนจัดท่าทุกเฟรม (กันการหมุนสะสมจนขาแกว่ง/หัวทิ่ม)
    for (let r of [b.singer, b.kp, b.dr, b.gt]) {
      let a = [];
      r.root.traverse((x) => x.isBone && a.push([x, x.quaternion.clone()]));
      r.ccsRest = a;
    }
    ccsBand.on = !0;
    return b;
  }

  // ───────── จังหวะเพลง: ตำแหน่งจังหวะ (หน่วย = 1 ช่องโน้ตเขบ็ต 1 ชั้น) ตรงกับเสียงที่วงเล่นอยู่ ─────────
  function ccsBandClock(dt) {
    let st = ccsBand.st, band = harbor.band, tr = harborTracks[harbor.song] ?? harborTracks[0];
    if (band && band.ctx && band.next != null && band.step > 0) {
      let sl = 30 / tr.bpm, now = band.ctx.currentTime - (band.ctx.outputLatency || band.ctx.baseLatency || 0);
      ((st.pos = band.step - (band.next - now) / sl), (st.live = Math.min(1, st.live + dt * 3)));
    } else ((st.pos += dt / (30 / 96)), (st.live = Math.max(0, st.live - dt * 2)));
    st.k = harbor.song;
    return st;
  }
  var ccsBandIM = (b, n) => ((b % n) + n) % n;
  // ยกมือ/ไม้ขึ้นระหว่างจังหวะตี: 0 ตอนกระทบ · สูงสุดระหว่างกลาง
  function ccsBandLift(p, hits) {
    let b = Math.floor(p), prev = -99, next = 99;
    for (let k = 0; k <= 8; k++) if (hits(b - k)) { prev = b - k; break; }
    for (let k = 1; k <= 8; k++) if (hits(b + k)) { next = b + k; break; }
    let dp = p - prev, dn = next - p, s = (x) => (x >= 1 ? 1 : x * x * (3 - 2 * x));
    return { l: s(Math.min(1, dp / 0.32)) * s(Math.min(1, dn / 0.62)), dp, dn, prev, next };
  }
  // ───────── IK สองข้อต่อ (ไหล่-ศอก-มือ / สะโพก-เข่า-เท้า) พร้อมทิศงอ (pole) ─────────
  var ccsBandT = { v: [0, 1, 2, 3, 4, 5, 6].map(() => new H()), q: new At(), q2: new At(), q3: new At(), q4: new At(), q5: new At() };
  function ccsBandRot(bone, from, to) {
    let T = ccsBandT;
    if (from.lengthSq() < 1e-12 || to.lengthSq() < 1e-12) return;
    (T.q.setFromUnitVectors(from.normalize(), to.normalize()), bone.parent.getWorldQuaternion(T.q2), T.q3.copy(T.q2).invert().multiply(T.q).multiply(T.q2), bone.quaternion.premultiply(T.q3));
  }
  function ccsBandIK(up, lo, eff, target, pole, w = 1) {
    if (!up || !lo || !eff || w <= 0) return;
    let T = ccsBandT, [S, E, W, Dv, n, p, E2] = T.v;
    (T.q4.copy(up.quaternion), T.q5.copy(lo.quaternion));
    (up.getWorldPosition(S), lo.getWorldPosition(E), eff.getWorldPosition(W));
    let a = S.distanceTo(E), b2 = E.distanceTo(W), d = Dv.subVectors(target, S).length();
    d = Math.min(Math.max(d, Math.abs(a - b2) + 1e-3), (a + b2) * 0.995);
    (n.copy(Dv).normalize(), Dv.copy(n).multiplyScalar(d));
    let x = (a * a - b2 * b2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, a * a - x * x));
    (p.copy(pole).addScaledVector(n, -pole.dot(n)), p.lengthSq() < 1e-8 && p.set(0, -1, 0).addScaledVector(n, -n.y), p.normalize());
    E2.copy(S).addScaledVector(n, x).addScaledVector(p, h);
    ccsBandRot(up, E.sub(S), E2.clone().sub(S));
    (lo.getWorldPosition(E), eff.getWorldPosition(W));
    ccsBandRot(lo, W.sub(E), S.clone().add(Dv).sub(E));
    w < 1 && (up.quaternion.slerpQuaternions(T.q4, up.quaternion.clone(), w), lo.quaternion.slerpQuaternions(T.q5, lo.quaternion.clone(), w));
  }
  function ccsBandMs(rig, name, axis, ang) {   // หมุนกระดูกรอบแกนในพื้นที่ตัวละคร (แบบเดียวกับท่านั่งของเกม)
    let B = rig.bones?.[name], T = ccsBandT;
    !B || !ang || (T.q.setFromAxisAngle(axis, ang), B.b.quaternion.premultiply(T.q3.copy(B.pqi).multiply(T.q).multiply(B.pq)));
  }
  var ccsIdleC = {};
  function ccsIdleQ(n) { if (n in ccsIdleC) return ccsIdleC[n]; const t = xy.idle?.t?.[n + ".quaternion"]; return (ccsIdleC[n] = t ? new At().fromArray(t[1], 0) : null); }
  function ccsHeadK(rig, k, keep) {   // v360: ท่าตั้งต้นของหัว/คอ/อก เอาจากท่ามาตรฐานของโครงกระดูก — เดิมจับจากท่ายืนเล่นตอนนั้น ถ้าตรงจังหวะหันข้างพอดี หน้าจะเบี้ยวค้างทั้งวัน
    const B = ccsBandFind(rig), a = new Oe(), q = new At(), p = new H(), s = new H(); let sk = null; rig.root.traverse((o) => { if (!sk && o.isSkinnedMesh && o.skeleton.bones.includes(B.Head)) sk = o.skeleton; }); if (!sk) return;
    const up = []; for (let b = B.Head; b && b.isBone; b = b.parent) up.push(b.name), B[b.name] ??= b;   // รวมกระดูกสันหลังทุกข้อ ลำตัวจะได้ไม่บิดตามท่ายืนเล่น
    for (const n of up) { const b = B[n]; if (!b) continue; const i = sk.bones.indexOf(b), j1 = sk.bones.indexOf(b.parent); if (i < 0 || j1 < 0) continue; a.copy(sk.boneInverses[i]).invert().premultiply(sk.boneInverses[j1]).decompose(p, q, s); isFinite(q.x) && (k[n] ??= new At()).copy(q); }
    if (!keep) for (const n in k) { const q9 = ccsIdleQ(n); q9 && /Arm|Leg/.test(n) && k[n].copy(q9); }   // v391: แขนขาตั้งต้นเอาจากท่ายืนปกติเสมอ — เดิมจำจากท่าที่ทำอยู่ตอนเริ่มงานพอดี ถ้ากำลังกระโดดดีใจ ขาจะค้างดีดขึ้นมาทั้งวัน
  }
  function ccsBandFind(rig) {
    if (rig.ccsB) return rig.ccsB;
    let o = {};
    rig.root.traverse((x) => x.isBone && /^(Left|Right)(Hand|HandProp|Foot|Arm|ForeArm|UpLeg|Leg)$|^(Spine1|Neck|Head)$/.test(x.name) && !o[x.name] && (o[x.name] = x));
    return (rig.ccsB = o);
  }
  var ccsBandAX = new H(1, 0, 0), ccsBandAY = new H(0, 1, 0), ccsBandAZ = new H(0, 0, 1);
  function ccsBandArm(rig, side, target, pole, w = 1) {
    let o = ccsBandFind(rig);
    ccsBandIK(o[side + "Arm"], o[side + "ForeArm"], o[side + "HandProp"] ?? o[side + "Hand"], target, pole, w);
  }
  function ccsBandReset(rig) {   // v327: คืนกระดูกเป็นท่าตั้งต้นก่อนจัดท่า (แอนิเมชันของตัวละครเขียนทับเฉพาะตอนค่าเปลี่ยน ทำให้ท่าที่ซ้อนเพิ่มสะสมทุกเฟรม)
    if (rig.ccsRest) for (let [x, q] of rig.ccsRest) x.quaternion.copy(q);
  }
  function ccsBandFoot(rig, side, ang) {   // v327: กระดกข้อเท้ารอบแกนข้างตัว (เหยียบแป้นเบา ๆ)
    let f = ccsBandFind(rig)[side + "Foot"], T = ccsBandT;
    if (!f || !ang) return;
    (rig.root.getWorldQuaternion(T.q2), T.v[6].copy(ccsBandAX).applyQuaternion(T.q2), T.q.setFromAxisAngle(T.v[6], ang), f.parent.getWorldQuaternion(T.q2), T.q3.copy(T.q2).invert().multiply(T.q).multiply(T.q2), f.quaternion.premultiply(T.q3));
  }
  // v351: นักดนตรีแต่ละคนมีนิสัยของตัวเอง — จังหวะโยกไม่ตรงกัน แรงบ้างเบาบ้าง หยุดบ้าง หันมองมือ มองเพื่อน มองคนดู คนละเวลา
  //   lag = ช้า/เร็วกว่าจังหวะ (ช่อง) · every = พยักทุกกี่ช่อง · nod/sway/rock = พยัก/โยกข้าง/โยกหน้าหลัง · look = จุดที่ชอบมอง [หันซ้าย+ , ก้ม+ , เอียง , น้ำหนัก]
  var CCS_BAND_LIFE = {
    singer: { seed: 3.1, lag: .9, every: 8, nod: .035, sway: .075, swayT: 16, rock: .02, hold: [1.6, 4.2], look: [[0, -.04, 0, 4], [.26, -.02, .06, 3], [-.28, -.03, -.05, 3], [.10, -.16, .10, 2], [-.06, .10, -.08, 1.5]] },
    guitar: { seed: 11.7, lag: -.35, every: 4, nod: .085, sway: .035, swayT: 12, rock: .075, hold: [1.2, 5], look: [[.34, .30, .05, 5], [-.12, .26, -.04, 3], [-.42, .02, 0, 2], [.05, -.05, .03, 2], [.20, .06, .10, 1.5]] },
    keys: { seed: 23.9, lag: .45, every: 8, nod: .055, sway: .095, swayT: 32, rock: .03, hold: [2, 5.5], look: [[.16, .32, .03, 4], [-.18, .32, -.04, 4], [.44, .03, .02, 2], [0, -.12, .09, 2], [-.10, .05, -.10, 1.5]] },
    drum: { seed: 37.3, lag: .12, every: 4, off: 2, nod: .13, sway: .03, swayT: 8, rock: .045, hold: [.9, 3.4], look: [[-.30, .16, 0, 4], [.22, .20, .03, 3], [0, -.02, 0, 3], [-.05, .05, .08, 2], [.48, .02, 0, 1.5]] },
  };
  function ccsBandNoise(x) { const i = Math.floor(x), f = x - i, h = (n) => { const v = Math.sin(n * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); }; return h(i) + (h(i + 1) - h(i)) * f * f * (3 - 2 * f); }
  function ccsBandBob(rig, p, amp, who, dt = .016, bias = null) {
    const C = CCS_BAND_LIFE[who], L = rig.ccsLife351 ?? (rig.ccsLife351 = { t: C.seed, w: .5, y: 0, x: 0, z: 0, vy: 0, vx: 0, vz: 0, tg: C.look[0], nod: 0 });
    dt = Math.min(dt, .05); L.t += dt; L.w -= dt;
    if (L.w <= 0) { let r = Math.random() * C.look.reduce((a, l) => a + l[3], 0), k = 0; while ((r -= C.look[k][3]) > 0) k++; L.tg = C.look[k]; L.w = C.hold[0] + Math.random() ** 1.6 * (C.hold[1] - C.hold[0]); }
    const tg = bias ?? L.tg, dr = 1 + .25 * Math.sin(L.t * .37 + C.seed), wob = (k, q) => (ccsBandNoise(L.t * q + k * 31 + C.seed) - .5) * 2;
    // สปริงหันคอ: ออกตัวเร็วแล้วค่อย ๆ หยุด ไม่กระตุก
    for (const [k, v, g] of [["y", "vy", tg[0] * dr + .05 * wob(1, .45)], ["x", "vx", tg[1] + .035 * wob(2, .6)], ["z", "vz", tg[2] + .045 * wob(3, .33)]]) { L[v] += ((g - L[k]) * 42 - L[v] * 11.5) * dt; L[k] += L[v] * dt; }
    const mood = Math.max(0, Math.min(1.25, 1.55 * ccsBandNoise(L.t * .16 + C.seed * 2) - .12)), mood2 = .35 + .9 * ccsBandNoise(L.t * .11 + C.seed * 5);   // บางช่วงอินมาก บางช่วงเกือบนิ่ง
    const q = (((p + C.lag + .22 * wob(5, .7) - (C.off ?? 0)) % C.every) + C.every) % C.every / C.every, hit = Math.exp(-(((q > .5 ? q - 1 : q) * C.every / .95) ** 2)), pre = Math.exp(-((((q > .5 ? q - 1 : q) * C.every + 1.3) / .9) ** 2));
    const sw = Math.sin((p + C.lag * 2) / C.swayT * Math.PI * 2 + .5 * wob(6, .2)), rk = Math.sin(p / C.every * Math.PI * 2 + C.seed);
    ccsBandMs(rig, "Spine", ccsBandAX, amp * (C.rock * rk * mood2 * .6 + .02 * wob(7, .5)) + amp * .02);
    ccsBandMs(rig, "Spine", ccsBandAZ, amp * (C.sway * sw * mood2 + .02 * wob(8, .4)));
    ccsBandMs(rig, "Spine", ccsBandAY, amp * .07 * wob(9, .28) + L.y * .16);
    ccsBandMs(rig, "Neck", ccsBandAY, L.y * .35); ccsBandMs(rig, "Neck", ccsBandAX, L.x * .30);
    ccsBandMs(rig, "Head", ccsBandAY, L.y * .62);
    ccsBandMs(rig, "Head", ccsBandAZ, L.z - amp * C.sway * sw * mood2 * .75);   // คอทรงตัวสวนกับลำตัว
    ccsBandMs(rig, "Head", ccsBandAX, L.x * .72 + amp * C.nod * (1.5 * hit - .45 * pre) * mood);
  }

  // ───────── ท่าเล่นทุกเฟรม ─────────
  function ccsBandTick(dt, time) {
    let b = ccsBand.b;
    if (!b || !ccsBand.on) return;
    let st = ccsBandClock(dt), p = st.pos, k = st.k, amp = 0.55 + 0.45 * st.live, g = b.g, V = ccsBandV, pl = Le[0]?.pos;
    let near = !pl || pl.distanceTo(b.harbor.base) < 30;
    for (let s of b.kit.sticks) s.visible = b.dr.root.visible;
    if (!near) return;
    g.updateWorldMatrix(!0, !1);
    // v382: มือจับของจริงทุกนิ้ว (กำไมค์ · โอบคอกีตาร์/หนีบปิ๊ก · นิ้วโค้งบนคีย์ · กำไม้กลอง)
    let HB = (rig, L) => ccsHands(rig, dt, L, { max: 0, base: rig.root.position.clone(), st: 1.08 }), dirOf = (o, x, y, z) => V(x, y, z).transformDirection(o.matrixWorld);
    let W = (x, y, z) => g.localToWorld(V(x, y, z)), tr = harborTracks[k] ?? harborTracks[0];
    // นักร้อง: มือขวากุมไมค์ มือซ้ายวาดตามทำนอง ปากขยับตามโน้ต
    let r = b.singer;
    if (r.root.visible && r.bones) {
      ccsBandReset(r);
      let bi = Math.floor(p), tone = tr.melody[ccsBandIM(bi, 32)], fr = p - bi, sing = st.live > 0.5 && tone != null && fr < 0.8;
      // v327: ระยะหัวกับไมค์ตอนยืนตรง → โยกตัว/ผงกหัวเบา ๆ → ถ้าหัวเข้าใกล้ไมค์เกิน 2.5 ซม. จากท่ายืน ดึงลำตัวกลับทันที (ตรวจทุกเฟรม)
      let hd = ccsBandFind(r).Head, gw = g.localToWorld(b.mic.grille.clone()), hw = V(0, 0, 0), d0 = hd ? hd.getWorldPosition(hw).distanceTo(gw) : 0;
      ccsBandBob(r, p, amp * .9, "singer", dt, sing && tone >= 12 ? [0, -.13, .05] : null);   // เสียงสูงเงยหน้าหลับตาร้อง
      for (let it = 0; hd && it < 3; it++) {
        let d = hd.getWorldPosition(hw).distanceTo(gw), lack = d0 - 0.025 - d;
        if (lack <= 0) break;
        ccsBandMs(r, "Spine", ccsBandAX, -Math.min(0.2, lack / 0.38 + 0.004));
      }
      let ph = p * Math.PI * 0.25, up = tone != null ? Math.min(1, Math.max(0, (tone + 3) / 22)) : 0.2, sp = r.root.position;
      HB(r, [{ s: "Right", t: g.localToWorld(b.mic.grip.clone().add(V(-0.012, -0.01, -0.012))), p: dirOf(g, -0.6, -0.6, -0.2), ax: b.mic.grille.clone().sub(b.mic.grip).normalize().transformDirection(g.matrixWorld), g: 1, r: .017 }, { s: "Left", t: W(sp.x + 0.25 + 0.04 * Math.sin(ph), 0.19 + 0.5 + 0.13 * up * st.live + 0.03 * Math.sin(ph * 2), sp.z + 0.2), p: dirOf(g, 0.4, -0.7, -0.4), n: dirOf(g, -.35, .55 + .35 * up, .55), g: .10 }]);
      let f = r.face;
      if (f) {
        f.ccsPre == null && (f.ccsPre = (f.of || "").slice(0, (f.of || "").indexOf("_Emotion_") + 9));
        if (sing) ((f.talk = 0.6), (f.nx = 9), (f.open = !0), f.ccsPre && (f.of = f.ccsPre + (tone >= 12 ? "Surpriced_01" : "Happy_02")));
        else if (f.nx > 1) ((f.open = !1), (f.nx = 0), (f.talk = Math.min(f.talk, 0.2)));
      }
    }
    // มือกีตาร์: มือขวาดีดลง-ขึ้นตามโน้ตเขบ็ต มือซ้ายย้ายตำแหน่งคอร์ดตามรากคอร์ดของห้อง
    r = b.gt;
    if (r.root.visible && r.bones) {
      ccsBandReset(r);
      let gt = b.guitar, slow = k < 2 || k === 5, ph = slow ? p / 2 : p, sy = 0.045 * Math.cos(Math.PI * (ph + 0.5)) * amp;
      gt.rotation.z = 0.5 + 0.02 * Math.sin(p * Math.PI * 0.5);
      gt.updateWorldMatrix(!0, !1);
      ccsBandBob(r, p, amp, "guitar", dt, p / 8 % 1 > .88 ? [.38, .32, .06] : null);   // ก่อนเปลี่ยนคอร์ดก้มมองมือซ้าย
      let sp = gt.userData.strum;
let Rg = { s: "Right", t: gt.localToWorld(V(sp.x - 0.015 * Math.abs(sy) * 10, sp.y + sy, sp.z + 0.022 + 0.01 * Math.sin(Math.PI * ph))), p: dirOf(gt, 0, 0.4, -0.6), n: dirOf(gt, 0, 0, -1), g: .5, f: "pin" };
      let bar = Math.floor(p / 8), fr = p / 8 - bar, frets = [2, 5, 3, 7, 4, 8, 1, 6, 3, 5, 2, 7], fx = gt.userData.fx;
      let fOf = (bb) => frets[ccsBandIM(tr.roots[ccsBandIM(bb, 4)], 12)], a = fOf(bar), c = fOf(bar + 1), mv = Math.min(1, Math.max(0, (fr - 0.93) / 0.07)), xA = (fx(a - 1) + fx(a)) / 2, xC = (fx(c - 1) + fx(c)) / 2;
      let x = xA + (xC - xA) * mv * mv * (3 - 2 * mv);
      HB(r, [Rg, { s: "Left", t: gt.localToWorld(V(x, -0.014, 0.004 + 0.012 * Math.sin(Math.PI * mv))), p: dirOf(gt, -0.3, -0.5, -0.5), ax: dirOf(gt, 1, 0, 0), n: dirOf(gt, 0, .95, -.3), g: 1, r: .024 + .010 * Math.sin(Math.PI * mv) }]);
    }
    // คนคีย์บอร์ด: มือซ้ายกดคอร์ดเสียงต่ำทุก 2 ช่อง มือขวาตามทำนอง คีย์ที่กดยุบลงจริง
    r = b.kp;
    if (r.root.visible && r.bones) {
      ccsBandReset(r);
      let kb = b.kb, keys = kb.userData.keys, bi = Math.floor(p);
      kb.updateWorldMatrix(!0, !1);
      ccsBandBob(r, p, amp, "keys", dt);
      let mel = (bb) => tr.melody[ccsBandIM(bb, 32)], rootK = (bb) => 5 + ccsBandIM(tr.roots[ccsBandIM(Math.floor(bb / 8), 4)] + 3, 12) - 3;
      let Lr = ccsBandLift(p, (bb) => bb % 2 === 0), Rr = ccsBandLift(p, (bb) => mel(bb) != null && (mel(bb) !== mel(bb - 1) || bb % 2 === 0));
      let lk = rootK(Lr.next < 99 && Lr.dn < 0.35 ? Lr.next : bi), rt = mel(Rr.next < 99 && Rr.dn < 0.35 ? Rr.next : Rr.prev) ?? 7, rk = Math.max(0, Math.min(36, 15 + rt));
      let pressL = Lr.dp < 0.7 ? rootK(Lr.prev) : -1, pressR = Rr.dp < 0.55 && mel(Rr.prev) != null ? Math.max(0, Math.min(36, 15 + mel(Rr.prev))) : -1;
      for (let n = 0; n < 37; n++) ccsBandKeySet(kb, n, n === pressR || (pressL >= 0 && (n === pressL || n === pressL + 4 || n === pressL + 7)) ? 0.075 : 0);
      let kx = (n) => keys[Math.max(0, Math.min(36, n))].x, ky = 0.034;
      HB(r, [{ s: "Left", t: kb.localToWorld(V(kx(lk + 3), ky + 0.012 + 0.045 * Lr.l * amp, -0.05)), p: V(0.5, -0.6, -0.3).normalize(), n: dirOf(kb, 0, -1, .10), g: .3, f: "key" }, { s: "Right", t: kb.localToWorld(V(kx(rk), ky + 0.012 + 0.04 * Rr.l * amp, -0.045)), p: V(-0.5, -0.6, -0.3).normalize(), n: dirOf(kb, 0, -1, .10), g: .3, f: "key" }]);
    }
    // มือกลอง: นั่งเก้าอี้ เท้าซ้ายเหยียบกระเดื่อง มือขวาไฮแฮต/ไรด์ มือซ้ายสแนร์ · ทุก 8 ห้องมีฟิลทอม แล้วฟาดแคร้ช
    r = b.dr;
    if (r.root.visible && r.bones) {
      ccsBandReset(r);
      let kit = b.kit, dz = r.root.position;
      r.body.position.y = -0.15;
      (ccsBandMs(r, "LeftUpLeg", ccsBandAX, -1.5), ccsBandMs(r, "RightUpLeg", ccsBandAX, -1.5));
      let kick = (bb) => (k < 5 ? bb % 4 === 0 || (k === 2 && bb % 8 === 5) : bb % 8 === 0 || (k === 5 && bb % 8 === 6)), kl = ccsBandLift(p, kick);
      // v327: นั่งนิ่ง เท้าซ้ายกดกระเดื่องเบา ๆ (ส้นยก-ปลายเท้ากด) เท้าขวาแตะไฮแฮตตามจังหวะ 2 กับ 4
      let hp = ccsBandLift(p, (bb) => ccsBandIM(bb, 4) === 2);
      (ccsBandMs(r, "LeftLeg", ccsBandAX, 1.25 - 0.05 * kl.l * amp), ccsBandMs(r, "RightLeg", ccsBandAX, 1.3 - 0.03 * hp.l * amp));
      (ccsBandFoot(r, "Left", 0.16 * kl.l * amp), ccsBandFoot(r, "Right", 0.1 * hp.l * amp));
      kit.beater.rotation.x = -0.55 * kl.l * amp - 0.05;
      const fl351 = k >= 2 && k < 5 && ccsBandIM(Math.floor(p / 8), 4) === 3 && ccsBandIM(p, 8) >= 3.4;
      ccsBandBob(r, p, amp, "drum", dt, fl351 ? [-.05 + .3 * Math.sin(p * 1.6), .24, 0] : null);   // ช่วงรัวกลองมองตามกลองที่ตี
      let fill = (bb) => k >= 2 && k < 5 && ccsBandIM(Math.floor(bb / 8), 4) === 3 && ccsBandIM(bb, 8) >= 4, crash = (bb) => k >= 2 && k < 5 && ccsBandIM(bb, 32) === 0;
      let RMesh_ = (bb) => (fill(bb) ? (ccsBandIM(bb, 8) === 4 ? "t1" : ccsBandIM(bb, 8) === 6 ? "ft" : null) : crash(bb) ? "cr" : k < 2 ? (bb % 2 === 0 ? "rd" : null) : k === 6 ? (bb % 2 === 0 || ccsBandIM(bb, 4) === 3 ? "rd" : null) : "hh");
      let L_ = (bb) => (fill(bb) ? (ccsBandIM(bb, 8) === 5 ? "t2" : ccsBandIM(bb, 8) === 7 ? "sn" : null) : k === 5 ? ([0, 3, 6, 10, 12].includes(ccsBandIM(bb, 16)) ? "sn" : null) : k === 6 ? (ccsBandIM(bb, 8) === 4 ? "sn" : null) : ccsBandIM(bb, 4) === 2 ? "sn" : null);
      let pt = { hh: kit.hh.clone().add(V(0.02, 0.012, -0.05)), sn: kit.sn.clone().add(V(-0.01, 0.03, -0.035)), t1: kit.t1.clone().add(V(0, 0.03, -0.03)), t2: kit.t2.clone().add(V(0, 0.03, -0.03)), ft: kit.ft.clone().add(V(0.02, 0.078, -0.03)), cr: kit.cr.clone().add(V(-0.05, -0.01, -0.09)), rd: kit.rd.clone().add(V(0.05, 0.0, -0.08)) };
      let sh = { Right: V(dz.x - 0.13, 0.19 + 0.51, dz.z), Left: V(dz.x + 0.13, 0.19 + 0.51, dz.z) };
      const DL = [];
      for (let [side, fn, si] of [["Right", RMesh_, 0], ["Left", L_, 1]]) {
        let lf = ccsBandLift(p, (bb) => !!fn(bb)), tgt = fn(lf.dn < lf.dp && lf.dn < 1.5 ? lf.next : lf.prev) ?? (side === "Right" ? (k < 2 || k === 6 ? "rd" : "hh") : "sn"), S = pt[tgt];
        let back = sh[side].clone().sub(S).setY(0).normalize(), lift = (0.03 + 0.12 * lf.l) * amp, hand = S.clone().addScaledVector(back, 0.13).add(V(0, 0.045 + lift * 0.55, 0)), tip = S.clone().add(V(0, lift * 1.25, 0));
        const stick = kit.sticks[si]; DL.push({ s: side, t: g.localToWorld(hand.clone()), p: V(side === "Right" ? -0.6 : 0.6, -0.7, -0.2).normalize(), ax: tip.clone().sub(hand).normalize().transformDirection(g.matrixWorld), n: dirOf(g, side === "Right" ? .35 : -.35, -.94, 0), g: 1, r: .0125, stick, tip });
        if (lf.dp < 0.05 && lf.prev !== (stick.userData.last ?? -1)) {
          stick.userData.last = lf.prev;
          let t = fn(lf.prev);
          t === "cr" && (kit.cymCr.w = 1);
          t === "rd" && (kit.cymRd.w = Math.max(kit.cymRd.w, 0.35));
          t === "hh" && (kit.hhT.w = Math.max(kit.hhT.w, 0.5));
        }
      }
      { const pm = HB(r, DL); for (const q of DL) { const hp = g.worldToLocal(pm[q.s].clone()); q.stick.position.copy(hp); q.stick.quaternion.setFromUnitVectors(ccsBandAY, q.tip.sub(hp).normalize()); } }   // ไม้กลองยึดกับฝ่ามือจริง แล้วชี้ไปยังจุดตี
      for (let c of [kit.cymCr, kit.cymRd, kit.hhT]) {
        c.w *= Math.exp(-dt * (c === kit.cymCr ? 3 : 7));
        c.o.rotation.x = c.rx + c.w * 0.16 * Math.sin(time * 19);
        c.o.rotation.z = c.rz + c.w * 0.1 * Math.cos(time * 15);
      }
      kit.hhT.o.position.y = kit.hhB.o.position.y + 0.012 + kit.hhT.w * 0.004;
    }
  }
