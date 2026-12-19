  // v328: ปลอกคอ 3 แบบ + หูกระต่าย + บูต 2 แบบ ทำใหม่ตามภาพแบบ (ไอคอน v7_acc_*)
  var CCS_ACC328 = {
    bowtie: ["v7_acc_bowtie", "หูกระต่าย"],
    "dw:col_sniff": ["v7_acc_col_sniff", "ปลอกคอนักดม"],
    "dw:col_gold": ["v7_acc_col_gold", "ปลอกคอกระดิ่งทอง"],
    "dw:col_crown": ["v7_acc_col_crown", "ปลอกคอราชาแห่งเมือง"],
    "dw:kick_santa": ["v7_acc_kick_santa", "บูตซานต้า"],
    "dw:kick_viking": ["v7_acc_kick_viking", "บูตไวกิ้ง"],
  };
  if (typeof CCS_ICON327 != "undefined") for (let k in CCS_ACC328) CCS_ICON327[k] = CCS_ACC328[k];
  if (typeof CCS_NAME_PIC != "undefined") for (let k in CCS_ACC328) CCS_NAME_PIC[CCS_ACC328[k][1]] = CCS_ACC328[k][0];

  var ccs328AM = {};
  function ccs328Mat(key, o, phys) { return ccs328AM[key] || (ccs328AM[key] = phys ? new Kn(o) : new X(o)); }
  var ccs328Gold = () => ccs328Mat("gold", { color: 14723386, roughness: 0.3, metalness: 0.45, emissive: 5913088, emissiveIntensity: 0.35 });
  var ccs328Leath = (c, k) => ccs328Mat("lea" + c, { color: c, roughness: k ?? 0.5, clearcoat: 0.35, clearcoatRoughness: 0.35 }, 1);

  // แถบสายแบน (หน้าตัดสี่เหลี่ยมมุมลบ) วิ่งรอบวงคอ — W กว้างตามแกนคอ, T หนาออกนอก
  function ccs328Curve(e, off, sh, n) {
    return new Xi(e.ring.map((p) => p.clone().setLength(p.length() + off).addScaledVector(n, sh)), !0, "centripetal");
  }
  function ccs328Band(e, n, off, W, T, mat, sh = 0) {
    let C = ccs328Curve(e, off, sh, n), cen = Nk(e).c, seg = 144, b = Math.min(T, W) * 0.35,
      prof = [[-W / 2, b], [-W / 2 + b, 0], [W / 2 - b, 0], [W / 2, b], [W / 2, T - b], [W / 2 - b, T], [-W / 2 + b, T], [-W / 2, T - b]],
      P = prof.length, pos = new Float32Array((seg + 1) * P * 3), idx = [];
    for (let s = 0; s <= seg; s++) {
      let u = (s % seg) / seg, p = C.getPoint(u), tg = C.getTangent(u), out = new H().crossVectors(tg, n).normalize();
      out.dot(p.clone().sub(cen)) < 0 && out.negate();
      prof.forEach(([a, r], k) => { let q = p.clone().addScaledVector(n, a).addScaledVector(out, r); pos.set([q.x, q.y, q.z], (s * P + k) * 3); });
    }
    for (let s = 0; s < seg; s++) for (let k = 0; k < P; k++) {
      let a = s * P + k, b2 = s * P + ((k + 1) % P), c = (s + 1) * P + k, d = (s + 1) * P + ((k + 1) % P);
      idx.push(a, c, b2, b2, c, d);
    }
    let g = new qe();
    (g.setAttribute("position", new Je(pos, 3)), g.setIndex(idx), g.computeVertexNormals());
    return new R(g, mat);
  }
  // จุดบนผิวสาย ณ ตำแหน่ง k (0..48) → วางชิ้นส่วน: x ตามสาย, y ตามแกนคอ (ชี้ขึ้นหัว), z ออกนอก
  function ccs328On(e, n, k, off, obj, sh = 0) {
    let C = ccs328Curve(e, off, sh, n), u = (((k / e.ring.length) % 1) + 1) % 1, p = C.getPoint(u), tg = C.getTangent(u),
      up = n.clone(), out;
    up.dot(new H(0, 1, 0.35)) < 0 && up.negate();
    out = new H().crossVectors(tg, up).normalize();
    out.dot(p.clone().sub(Nk(e).c)) < 0 && (out.negate(), tg.negate());
    let x = new H().crossVectors(up, out).normalize();
    obj.quaternion.setFromRotationMatrix(new Oe().makeBasis(x, up, out));
    obj.position.copy(p);
    return obj;
  }
  function ccs328Buckle(mat, w, h) {   // หัวเข็มขัดสี่เหลี่ยม + เข็ม
    let g = new J(), t = 0.0055;
    for (let s of [-1, 1]) {
      let a = new R(new ee(w, t, t * 1.3), mat); (a.position.y = (s * h) / 2, g.add(a));
      let b = new R(new ee(t, h + t, t * 1.3), mat); (b.position.x = (s * w) / 2, g.add(b));
    }
    let pr = new R(new ee(w * 0.62, t * 0.7, t), mat); (pr.position.x = w * 0.18, pr.position.z = t * 0.5, g.add(pr));
    return g;
  }
  function ccs328Keeper(e, n, k, off, W, T, mat) {   // หูร้อยปลายสาย
    let g = new R(new ee(0.012, W * 1.12, T * 1.9), mat);
    return ccs328On(e, n, k, off + T * 0.5, g);
  }
  function ccs328Frame(e) {
    let r = s4(e, 36, 0.035),
      a = e.chest ? e.chest.clone().sub(r).normalize() : new H(0, -Math.cos(0.69), Math.sin(0.69)).applyAxisAngle(new H(1, 0, 0), CCS_COLTILT);
    let c = e.chest ? e.chestN.clone() : r.clone().normalize();
    return { r, a, c };
  }
  function ccs328Bell(gold) {   // กระดิ่งกลม: ร่องคาด ร่องผ่า ลูกตุ้ม ห่วงบน
    let g = new J(), R0b = 0.03;
    g.add(new R(new we(R0b, 22, 16), gold));
    let rim = new R(new vt(R0b * 0.99, 0.0035, 8, 32), gold); (rim.rotation.x = Math.PI / 2, rim.position.y = -R0b * 0.15, g.add(rim));
    let dk = ccs328Mat("bellSlot", { color: 2430994, roughness: 0.7 });
    let sl = new R(new ee(0.006, R0b * 0.75, 0.01), dk); (sl.position.set(0, -R0b * 0.62, R0b * 0.72), sl.rotation.x = -0.75, g.add(sl));
    let hl = new R(new we(0.0075, 10, 8), dk); (hl.position.set(0, -R0b * 0.42, R0b * 0.9), g.add(hl));
    let lp = new R(new vt(0.009, 0.0032, 8, 16), gold); (lp.position.y = R0b + 0.007, g.add(lp));
    return g;
  }
  function ccs328Collar(key, e) {
    if (!["col_sniff", "col_gold", "col_crown"].includes(key)) return null;
    let g = new J(), { n } = Nk(e), gold = ccs328Gold(), off = 0.022, W = key === "col_crown" ? 0.066 : 0.06, T = 0.016,
      col = { col_sniff: 9067766, col_gold: 12988457, col_crown: 6964384 }[key], band = ccs328Leath(col, key === "col_gold" ? 0.42 : 0.5);
    g.add(ccs328Band(e, n, off, W, T, band));
    // หัวเข็มขัดด้านหลังคอ + ปลายสายซ้อน + หูร้อย
    let bk = ccs328Buckle(gold, 0.03, W * 0.95);
    g.add(ccs328On(e, n, 12, off + T + 0.002, bk));
    g.add(ccs328Keeper(e, n, 16.5, off, W, T, band));
    if (key === "col_gold") {
      for (let k = 0; k < 48; k += 2.4) {
        if (Math.abs(k - 12) < 3 || Math.abs(k - 36) < 1.5) continue;
        let st = new R(new we(0.0105, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), gold);
        st.rotation.x = Math.PI / 2;
        let h = new J(); (h.add(st), g.add(ccs328On(e, n, k, off + T, h)));
      }
      let { a, c: cN } = ccs328Frame(e), ring = new R(new vt(0.011, 0.0035, 8, 18), gold), bell = ccs328Bell(gold),
        base = ccs328Curve(e, off + T * 0.5, 0, n).getPoint(36 / 48);
      ring.position.copy(base).addScaledVector(a, W * 0.55).addScaledVector(cN, 0.02);
      ring.lookAt(ring.position.clone().add(new H().crossVectors(a, n)));
      bell.position.copy(base).addScaledVector(a, W * 0.55 + 0.045).addScaledVector(cN, 0.045);
      bell.quaternion.setFromUnitVectors(new H(0, 1, 0), a.clone().negate());
      (bell.scale.setScalar(1.45), ring.scale.setScalar(1.3), bell.position.addScaledVector(a, 0.014));
      (g.add(ring), g.add(bell));
    } else if (key === "col_crown") {
      for (let s of [-1, 1]) g.add(ccs328Band(e, n, off + 0.0005, 0.0065, T + 0.0015, gold, (s * (W - 0.007)) / 2));
      let gem = ccs328Mat("crownGem", { color: 13153000, roughness: 0.15, metalness: 0.1, clearcoat: 1, emissive: 4600960, emissiveIntensity: 0.25 }, 1);
      let i2 = 0;
      for (let k = 20; k <= 52; k += 4, i2++) {
        let h = new J();
        if (i2 % 2 === 0) {   // มงกุฎทองแบน
          let bs = new R(new ee(0.03, 0.008, 0.004), gold); (bs.position.y = -0.008, h.add(bs));
          [[-0.012, 0.012], [0, 0.017], [0.012, 0.012]].forEach(([x, hh]) => {
            let sp = new R(new yt(0.0055, hh, 4), gold); (sp.scale.z = 0.4, sp.position.set(x, -0.004 + hh / 2, 0), h.add(sp));
            let bl = new R(new we(0.0028, 8, 6), gold); (bl.position.set(x, -0.003 + hh, 0), h.add(bl));
          });
          let jw = new R(new we(0.003, 8, 6), ccs328Mat("crownJew", { color: 13379910, roughness: 0.2, emissive: 6684672, emissiveIntensity: 0.4 })); (jw.position.set(0, -0.008, 0.003), h.add(jw));
          h.position.z = 0.001;
        } else {
          let gm = new R(new we(0.0065, 12, 10), gem); (gm.scale.z = 0.55, h.add(gm));
        }
        h.scale.setScalar(2.1);
        g.add(ccs328On(e, n, k % 48, off + T, h));
      }
    } else {   // col_sniff: เครื่องดมกลิ่นทองครีม จอ ไฟเขียวแดง เลนส์กลม
      let dev = new J(), fr = ccs328Mat("snfFr", { color: 13348218, roughness: 0.32, metalness: 0.4, emissive: 3811328, emissiveIntensity: 0.2 }),
        face = ccs328Mat("snfFace", { color: 15589562, roughness: 0.45 }),
        scr = ccs328Mat("snfScr", { color: 1656370, roughness: 0.2, emissive: 1194538, emissiveIntensity: 0.5 });
      let bx = new R(new ee(0.088, 0.058, 0.02), fr); dev.add(bx);
      for (let sx of [-1, 1]) for (let sy of [-1, 1]) { let cc = new R(new re(0.006, 0.006, 0.02, 10), fr); (cc.rotation.x = Math.PI / 2, cc.position.set(sx * 0.044, sy * 0.029, 0), dev.add(cc)); }
      let fp = new R(new ee(0.078, 0.048, 0.004), face); (fp.position.z = 0.011, dev.add(fp));
      let sc = new R(new ee(0.024, 0.034, 0.003), scr); (sc.position.set(-0.024, -0.001, 0.0135), dev.add(sc));
      let rb = new R(new ee(0.004, 0.012, 0.002), ccs328Mat("snfRed", { color: 15547700, emissive: 15547700, emissiveIntensity: 0.6 })); (rb.position.set(-0.03, 0.004, 0.0155), dev.add(rb));
      [[15547700, 0.003], [3066993, 0.016]].forEach(([c, x]) => {
        let l = new R(new ee(0.009, 0.005, 0.003), ccs328Mat("snfL" + c, { color: c, emissive: c, emissiveIntensity: 0.7, roughness: 0.3 })); (l.position.set(x, 0.017, 0.0135), dev.add(l));
      });
      let ln = new R(new re(0.0145, 0.0145, 0.006, 24), ccs328Mat("snfSteel", { color: 12636616, roughness: 0.25, metalness: 0.6 })); (ln.rotation.x = Math.PI / 2, ln.position.set(0.02, -0.005, 0.014), dev.add(ln));
      let gl = new R(new we(0.0105, 16, 12), ccs328Mat("snfLens", { color: 14478575, roughness: 0.08, metalness: 0.2, clearcoat: 1, emissive: 3359829, emissiveIntensity: 0.3 }, 1)); (gl.scale.z = 0.55, gl.position.set(0.02, -0.005, 0.017), dev.add(gl));
      dev.position.z = 0.012;
      dev.scale.setScalar(1.9);
      let h = new J(); (h.add(dev), g.add(ccs328On(e, n, 36, off + T, h)));
      g.add(ccs328Keeper(e, n, 31.5, off, W, T, gold));
      g.add(ccs328Keeper(e, n, 40.5, off, W, T, gold));
    }
    return g;
  }
  function ccs328Bowtie(e) {
    if (!e?.ring) return null;
    let g = new J(), { n } = Nk(e), off = 0.02, W = 0.03, T = 0.011,
      sat = ccs328Mat("satinBk", { color: 1776418, roughness: 0.32, sheen: 1, sheenRoughness: 0.3, sheenColor: new ae(6316128), clearcoat: 0.3, clearcoatRoughness: 0.4 }, 1);
    g.add(ccs328Band(e, n, off, W, T, sat));
    g.add(ccs328On(e, n, 12, off + T + 0.002, ccs328Buckle(ccs328Gold(), 0.026, W * 1.05)));
    let bow = new J();
    for (let s of [-1, 1]) {   // ปีกโบว์: กรวยแบนบานออก ขอบมน พับจีบ
      let wg = new R(new yt(0.047, 0.075, 28, 1, !0), sat);
      (wg.rotation.z = (s * Math.PI) / 2, wg.scale.set(1, 1, 0.42), wg.position.x = s * 0.04, bow.add(wg));
      let cap = new R(new we(0.047, 20, 14), sat); (cap.scale.set(0.24, 1, 0.42), cap.position.x = s * 0.0775, bow.add(cap));
    }
    let kn = new R(new we(0.017, 16, 12), sat); (kn.scale.set(0.85, 1.25, 0.8), kn.position.z = 0.006, bow.add(kn));
    bow.position.z = T + 0.016;
    bow.scale.setScalar(1.75);
    let h = new J(); (h.add(bow), g.add(ccs328On(e, n, 36, off, h)));
    return g;
  }
  // บูต: พื้นยาง ตัวรองเท้า ข้อบูต ขนบุข้อ สายคาดหัวทอง/สายหนังหมุด — สร้างในพิกัดช่องอุ้งเท้า
  function ccs328Boot(key, c, i, q) {
    if (key !== "kick_santa" && key !== "kick_viking") return null;
    let sant = key === "kick_santa", G = i.poseMesh?.userData?.ccsG, hip = G?.hip ?? 0.47, L = (i.uni?.uLegA ?? i.ud?.uLegA)?.value?.[q],
      g = new J(), fw = c.w * 0.66, fd = c.d * 0.62, yTop = hip * 0.44,
      ax = L ? [L.x - c.x, L.y - c.z] : [0, -c.d * 0.1],
      body = sant ? ccs328Mat("bootRed", { color: 13181487, roughness: 0.28, clearcoat: 1, clearcoatRoughness: 0.12 }, 1) : ccs328Leath(8016942, 0.62),
      sole = ccs328Mat(sant ? "soleBk" : "soleDk", { color: sant ? 1973790 : 3352088, roughness: 0.7 }),
      fur = sant ? ccs328Mat("santaFur", { color: 16777215, roughness: 0.95, sheen: 1, sheenColor: new ae(16777215), emissive: 5263440, emissiveIntensity: 0.6 }, 1) : ccs327Plush(10255701, 13606020);
    let so = new R(new re(1, 1, 1, 28), sole); (so.scale.set(fw * 1.06, 0.02, fd * 1.18), so.position.set(0, 0.01, 0), g.add(so));
    let ft = new R(new we(1, 26, 16, 0, Math.PI * 2, 0, Math.PI / 2), body); (ft.scale.set(fw, 0.066, fd * 1.12), ft.position.set(0, 0.02, c.d * 0.0), g.add(ft));   // v328: ยาวคลุมถึงส้น ไม่แหว่งด้านหลัง
    // ข้อบูตเอียงตามแกนขาจริง (ขาหน้า/หลังเฉียง) ไม่ตั้งตรง — ขนขาไม่โผล่ทะลุด้านหลังบูต
    let rs = c.w * 0.74, A = L ? new H(L.x - c.x, hip * 0.12, L.y - c.z) : new H(0, hip * 0.12, -c.d * 0.1),
      B = L ? new H(L.z - c.x, hip * 0.6, L.w - c.z) : new H(0, hip * 0.6, -c.d * 0.2),
      at = (y) => A.clone().lerp(B, (y - A.y) / (B.y - A.y)),
      y0s = 0.03, P0 = at(y0s), P1 = at(yTop), dir = P1.clone().sub(P0), len = dir.length();
    dir.normalize();
    let qB = new At().setFromUnitVectors(new H(0, 1, 0), dir), qz = new At().setFromUnitVectors(new H(0, 0, 1), dir),
      fwd = new H(1, 0, 0).cross(dir).normalize(), side = new H().crossVectors(dir, fwd).normalize(),
      ring = (t) => P0.clone().addScaledVector(dir, len * t);
    P0.x *= 0.8; P0.z *= 0.85;   // ฐานข้อบูตเกือบตรงแกนขา ครอบขาทั้งท่อน
    dir.copy(P1).sub(P0); len = dir.length(); dir.normalize();
    qB.setFromUnitVectors(new H(0, 1, 0), dir); qz.setFromUnitVectors(new H(0, 0, 1), dir);
    fwd.copy(new H(1, 0, 0).cross(dir).normalize()); side.crossVectors(dir, fwd).normalize();
    let sh = new R(new re(rs * 1.05, rs * 1.02, len, 26, 1, !0), body);
    (sh.position.copy(ring(0.5)), sh.quaternion.copy(qB), g.add(sh));
    let heel = new R(new we(1, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), body);   // ส้นบูตด้านหลัง ปิดช่องระหว่างตัวรองเท้ากับข้อบูต
    (heel.scale.set(rs * 1.1, 0.085, rs * 1.15), heel.position.set(P0.x, 0.02, P0.z - rs * 0.12), g.add(heel));
    let cuffG = new vt(rs * 1.1, sant ? 0.04 : 0.034, 12, 36);
    typeof ccs323Crumple == "function" && ccs323Crumple(cuffG, 0.005, 9, sant ? 3 : 5);
    let cN = new H(0, 1, 0).lerp(dir, 0.3).normalize(),   // v328: ขนบุข้อเอียงน้อยกว่าแกนขา ขยับมาด้านหน้า → เห็นขนขาวรอบข้อชัด
      cf = new R(cuffG, fur);
    (cf.quaternion.setFromUnitVectors(new H(0, 0, 1), cN), cf.scale.z = sant ? 1.35 : 1.1, cf.position.copy(P1).addScaledVector(fwd, rs * 0.3), (cf.position.y -= 0.006), g.add(cf));
    let gold = ccs328Gold(), band = (t, h, m) => { let b = new R(new re(rs * 1.07, rs * 1.07, h, 26, 1, !0), m); (b.position.copy(ring(t)), b.quaternion.copy(qB), g.add(b)); return ring(t); };
    if (sant) {   // สายดำคาดข้อเท้า + หัวเข็มขัดทองด้านหน้า
      let p = band(0.38, 0.02, ccs328Mat("santaStrap", { color: 1513239, roughness: 0.45 }));
      let bk = ccs328Buckle(gold, 0.034, 0.03); (bk.position.copy(p).addScaledVector(fwd, rs * 1.09), bk.quaternion.setFromRotationMatrix(new Oe().makeBasis(side.clone().negate(), dir, fwd)), g.add(bk));
    } else {   // ไวกิ้ง: สายหนังติดหมุด 2 เส้น + เชือกไขว้ด้านหน้า
      let strap = ccs328Leath(5122838, 0.55), stud = ccs328Mat("vkStud", { color: 10132122, roughness: 0.3, metalness: 0.6 });
      for (let t of [0.3, 0.68]) {
        let p = band(t, 0.014, strap);
        for (let k = 0; k < 7; k++) { let a = (k / 7) * Math.PI * 2, s2 = new R(new we(0.0045, 8, 6), stud); (s2.position.copy(p).addScaledVector(fwd, Math.cos(a) * rs * 1.1).addScaledVector(side, Math.sin(a) * rs * 1.1), g.add(s2)); }
      }
      let mid = ring(0.49).addScaledVector(fwd, rs * 1.06);
      for (let sgn of [-1, 1]) {
        let lc = new R(new ee(0.006, len * 0.42, 0.004), strap);
        (lc.position.copy(mid), lc.quaternion.setFromRotationMatrix(new Oe().makeBasis(side.clone().negate(), dir, fwd)), lc.rotateZ(sgn * 0.6), g.add(lc));
      }
      let tw = new R(new we(1, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), strap); (tw.scale.set(fw * 0.55, 0.03, fd * 0.4), tw.position.set(0, 0.045, c.d * 0.28), g.add(tw));
    }
    g.position.set(c.x, c.y0 - 0.004, c.z);
    return g;
  }
