  // v325: แว่นทุกแบบสร้างใหม่ให้เหมือนแว่นจริง และวางตรงตาน้องทีละข้าง
  //   เดิมโมเดลแว่นที่มีขาในตัว (ริ้วม่านแดง แว่นดำ เลนส์ฟ้ากรอบแดง) ถูกจัดกึ่งกลางที่กลางขาแว่น → กรอบหน้ายื่นลอยออกไปหน้าหน้าน้อง
  //   ตอนนี้: เลนส์แต่ละข้างวางหน้าตาจริง (ตำแหน่งตาจากโมเดล) · กรอบหนามีขอบมน · เลนส์โค้งนูนไล่สีเข้มด้านบน · สะพานจมูกโค้ง
  //   แป้นรองจมูก (กรอบโลหะ) · บานพับ · ขาแว่นยาวเลียบข้างหัวงอลงตรงหู (จมในขนเหมือนแว่นจริงบนหมา)
  //   ทั้งชุดอยู่ในช่องตาที่หมุนตามหัวทุกท่า (หันมอง ก้มกิน วิ่ง นอน) → ไม่หลุดไม่ลอย
  var CCS_GL325 = {
    "cc:Glasses_01": { s: "way", f: 0xf1f0ec, l: 0x1d2830, o: 0.9, fr: 0.3, fm: 0.04 },     // แว่นกันแดดขาว ทรงเวย์ฟาเรอร์ เลนส์ดำ
    "cc:Glasses_03": { s: "rect", f: 0xc81f24, l: 0xe4f1f6, o: 0.2, fr: 0.28, fm: 0.04 },   // แว่นกรอบแดง เลนส์ใส
    "cc:Glasses_04": { s: "mono", f: 0xd6aa4c, l: 0xeaf6ff, o: 0.22, fr: 0.22, fm: 0.9 },   // แว่นขยายนักสืบ (โมโนเคิลทอง + สร้อย)
    "cc:Glasses_08": { s: "round", f: 0x2f7fe0, l: 0x8fd0ff, o: 0.42, fr: 0.25, fm: 0.75, thin: 1 },   // แว่นกลมสีฟ้า วินเทจกรอบโลหะ
    "cc:Glasses_11": { s: "shut", f: 0xe0262b, fr: 0.32, fm: 0.04 },                        // แว่นริ้วม่านสีแดง
    "cc:Glasses_18": { s: "wrap", f: 0x141414, l: 0x0c0e11, o: 0.94, fr: 0.22, fm: 0.2 },   // แว่นกันแดดดำ ทรงโอบหน้า
    "cc:Glasses_19": { s: "avi", f: 0xd8a443, l: 0xff8a2a, o: 0.62, fr: 0.22, fm: 0.9, thin: 1 },   // แว่นกันแดดสีส้ม ทรงนักบิน
    "cc:Glasses_20": { s: "round", f: 0x15707c, l: 0x2cc3ad, o: 0.58, fr: 0.28, fm: 0.2 },  // แว่นกลมเลนส์เขียวน้ำทะเล
    "cc:Glasses_21": { s: "rect", f: 0xc81f24, l: 0x3a9cff, o: 0.6, fr: 0.28, fm: 0.04 },   // แว่นเลนส์ฟ้ากรอบแดง
    sunglasses: { s: "round", f: 0x232323, l: 0x131416, o: 0.93, fr: 0.3, fm: 0.35 },
    heartglasses: { s: "heart", f: 0xe4475f, l: 0xff4d8b, o: 0.8, fr: 0.3, fm: 0.2 },
  };
  // เส้นขอบเลนส์ข้างขวา (s=1, ด้านนอก = +x) · s=-1 กลับด้าน · w,h = ครึ่งกว้าง/ครึ่งสูง
  function ccsGlOut(st, w, h, s, n) {
    let p = [], se = (c, k) => Math.sign(c) * Math.pow(Math.abs(c), 2 / k);
    for (let j = 0; j < n; j++) {
      let t = (j / n) * Math.PI * 2, c = Math.cos(t), si2 = Math.sin(t), x, y;
      if (st === "heart") {
        let hx = 16 * Math.pow(Math.sin(t), 3), hy = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t);
        ((x = (hx / 16) * w), (y = ((hy + 2.5) / 14.5) * h));
      } else if (st === "rect") ((x = w * se(c, 4.2)), (y = h * se(si2, 4.2)));
      else if (st === "shut") ((x = w * se(c, 5)), (y = h * se(si2, 5)));
      else if (st === "way") {
        ((x = w * se(c, 3.6) * (si2 > 0 ? 1.04 : 0.9)), (y = h * se(si2, 3.6)));
        y += 0.16 * h * Math.max(0, c) * Math.max(0, si2);   // มุมบนด้านนอกยกขึ้น (ทรงเวย์ฟาเรอร์)
      } else if (st === "wrap") ((x = w * se(c, 5) * (c > 0 ? 1 : 0.94)), (y = h * se(si2, 5) * (c > 0 ? 0.86 + 0.14 * (1 - c) : 1)));
      else if (st === "avi") ((x = w * c), (y = si2 > 0 ? 0.72 * h * si2 : h * si2 * (1 + 0.32 * Math.max(0, -c))));   // หยดน้ำ ลึกลงฝั่งจมูก
      else ((x = w * c), (y = h * si2));
      p.push([x * s, y]);
    }
    return p;
  }
  // เลนส์: ตาข่ายวงแหวนจากกลางไปขอบ → โค้งนูนได้จริง + สีไล่เข้มด้านบน (แบบเลนส์กันแดดจริง)
  function ccsGlLens(pts, w, h, bul, grad) {
    let rings = 3, n = pts.length, pos = [0, 0, bul], col = [], idx = [], g2 = (y) => (grad ? 1.12 - 0.34 * (0.5 + 0.5 * y / h) : 1);
    col.push(g2(0), g2(0), g2(0));
    for (let r = 1; r <= rings; r++) {
      let f = r / rings;
      for (let [x, y] of pts) {
        let X2 = x * f, Y2 = y * f, z = bul * (1 - f * f), m = g2(Y2);
        (pos.push(X2, Y2, z), col.push(m, m, m));
      }
    }
    for (let j = 0; j < n; j++) idx.push(0, 1 + j, 1 + ((j + 1) % n));
    for (let r = 1; r < rings; r++) {
      let a = 1 + (r - 1) * n, b = 1 + r * n;
      for (let j = 0; j < n; j++) {
        let j1 = (j + 1) % n;
        idx.push(a + j, b + j, b + j1, a + j, b + j1, a + j1);
      }
    }
    let g = new qe();
    (g.setAttribute("position", new Fe(pos, 3)), g.setAttribute("color", new Fe(col, 3)), g.setIndex(idx), g.computeVertexNormals());
    return g;
  }
  function ccsGlass325(i, k, b0, gz) {
    let D = CCS_GL325[k];
    if (!D) return null;
    let sc = (i.M?.H ?? 1.15) / 1.15,
      lo = typeof si != "undefined" && si === "low",
      e = i.chowF ? i.faceI?.e : null,
      A, B;
    if (e?.[0] && e?.[1] && b0) {
      let p = e[0][0] < e[1][0] ? e[0] : e[1], q = p === e[0] ? e[1] : e[0];
      ((A = new H(p[0] - b0.x, p[1] - b0.y, p[2] - b0.z)), (B = new H(q[0] - b0.x, q[1] - b0.y, q[2] - b0.z)));
    } else {
      let z = (gz ?? 0.02) - 0.03 * sc;   // สายพันธุ์อื่น: ช่องตาอยู่กลางระหว่างตา
      ((A = new H(-0.085 * sc, 0.01, z)), (B = new H(0.085 * sc, 0.01, z)));
    }
    let st = D.s,
      N = lo ? 28 : 56,
      rim = 0.0105 * sc * (D.thin ? 0.6 : 1) * (st === "shut" || st === "wrap" ? 1.25 : 1),
      dz = (D.fm > 0.5 ? 0.006 : 0.0095) * sc,
      dx = B.x - A.x,
      asp = { round: 1, mono: 1, rect: 0.74, way: 0.72, avi: 0.86, wrap: 0.64, heart: 0.92, shut: 0.7 }[st] ?? 0.8,
      w = Math.min(Math.max(dx * 0.45, 0.05 * sc), 0.085 * sc) * (st === "mono" ? 1.12 : 1),
      ww = w * (st === "wrap" ? 1.14 : 1),
      h = w * asp,
      off = Math.max(0.012 * sc, (2 * (ww + rim) + 0.024 * sc - dx) / 2),   // ตาชิดกัน → ขยับเลนส์ออกนอก ให้มีที่สำหรับสะพานจมูก
      zf = Math.max(Math.max(A.z, B.z) + 0.05 * sc, gz != null ? gz + 0.03 * sc : -9),   // หน้าเลนส์อยู่หน้าผิวหน้า/ขนจริง
      wrapA = st === "wrap" ? 0.34 : st === "mono" ? 0.08 : 0.16,
      fmat = new X({ color: D.f, roughness: D.fr, metalness: D.fm }),
      lmat = D.l != null ? new X({ color: D.l, roughness: 0.05, metalness: 0.3, transparent: !0, opacity: D.o, side: Ke, depthWrite: D.o > 0.85, vertexColors: !0 }) : null,
      pmat = new X({ color: 0xf2f2f2, roughness: 0.15, metalness: 0, transparent: !0, opacity: 0.7 }),
      g = new J(),
      add = (m, p) => ((m.renderOrder = 2), p.add(m), m),
      tube = (pts, r, seg = 14) => new Yi(new Xi(pts), seg, r, lo ? 4 : 6, !1),
      side = {};
    for (let [E, s] of [[A, -1], [B, 1]]) {
      if (st === "mono" && s < 0) continue;
      let pts = ccsGlOut(st, ww, h, s, N), lg = new J(),
        ox = 1 + rim / ww, oy = 1 + rim / h,
        outer = new mn(pts.map(([x, y]) => new me(x * ox, y * oy)));
      outer.holes.push(new So(pts.map(([x, y]) => new me(x, y))));
      let fg = new yi(outer, { depth: dz, bevelEnabled: !0, bevelThickness: dz * 0.35, bevelSize: rim * 0.3, bevelSegments: lo ? 1 : 2, curveSegments: 4, steps: 1 });
      fg.translate(0, 0, -dz / 2);
      add(new R(fg, fmat), lg).castShadow = !0;
      if (st === "shut") {   // ริ้วม่านแนวนอน 5 ซี่ (ไม่มีเลนส์)
        for (let j = 0; j < 5; j++) {
          let y = -h * 0.72 + j * ((h * 1.44) / 4), xe = ww * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(y / h), 5)), 0.2) * 1.02;
          let sl = add(new R(new ee(xe * 2, h * 0.17, dz * 0.8), fmat), lg);
          (sl.position.set(0, y, 0), (sl.rotation.x = -0.35), (sl.castShadow = !0));
        }
      } else if (lmat) {
        let lm = add(new R(ccsGlLens(pts.map(([x, y]) => [x * 1.03, y * 1.03]), ww, h, (st === "mono" ? 0.009 : 0.005) * sc, D.o > 0.5), lmat), lg);
        lm.position.z = -dz * 0.2;
      }
      (lg.position.set(E.x + s * off, E.y + 0.01 * sc, zf), lg.rotation.set(-0.05, s * wrapA, 0), g.add(lg), lg.updateMatrix());
      let at = (x, y, z = 0) => new H(x, y, z).applyMatrix4(lg.matrix),
        ex = s * ww * ox;
      side[s] = { lg, inn: at(-s * ww * ox * 0.97, h * 0.26), end: at(ex, h * 0.42, -dz * 0.4) };
      // บานพับปลายกรอบ
      let hb = add(new R(new ee(rim * 1.5, rim * 2.6 + h * 0.12, dz * 2.4), fmat), lg);
      (hb.position.set(ex - s * rim * 0.4, h * 0.42, -dz * 0.9), (hb.castShadow = !0));
      // แป้นรองจมูก (กรอบโลหะ)
      if (D.fm > 0.5 && st !== "mono") {
        let pd = add(new R(new we(0.0105 * sc, lo ? 6 : 10, lo ? 4 : 8), pmat), lg);
        (pd.scale.set(0.55, 1, 0.35), pd.position.set(-s * ww * 0.8, -h * 0.42, -0.014 * sc));
        add(new R(tube([new H(-s * ww * 0.93, -h * 0.05, -dz * 0.4), new H(-s * ww * 0.88, -h * 0.28, -0.009 * sc), new H(-s * ww * 0.8, -h * 0.38, -0.013 * sc)], 0.0022 * sc, 6), fmat), lg);
      }
      // ขาแว่น: ยาวเลียบข้างหัวไปหลัง แล้วงอลงตรงหู
      if (st !== "mono") {
        let p0 = side[s].end.clone().add(new H(0, 0, -dz * 0.6)),
          tr = rim * (st === "shut" || st === "wrap" ? 0.62 : 0.5),
          p3 = p0.clone().add(new H(-s * 0.008 * sc, -0.032 * sc, -0.215 * sc)),
          tw = tube([p0, p0.clone().add(new H(s * 0.004 * sc, 0.002 * sc, -0.08 * sc)), p0.clone().add(new H(0, 0, -0.16 * sc)), p3], tr);
        add(new R(tw, fmat), g).castShadow = !0;
        add(new R(new we(tr * 1.25, 8, 6), fmat), g).position.copy(p3);   // ปลายขาแว่นมน (ตรงหู)
      }
    }
    if (st === "mono") {   // สร้อยโมโนเคิลห้อยลงข้างแก้ม
      let L = side[1].lg, p0 = new H(ww * 0.62, -h * 0.82, -dz).applyMatrix4(L.matrix);
      add(new R(tube([p0, p0.clone().add(new H(0.022 * sc, -0.05 * sc, -0.03 * sc)), p0.clone().add(new H(0.036 * sc, -0.1 * sc, -0.08 * sc)), p0.clone().add(new H(0.04 * sc, -0.13 * sc, -0.15 * sc))], 0.0028 * sc, 24), fmat), g);
      let ring = add(new R(new vt(0.006 * sc, 0.0018 * sc, 6, 12), fmat), g);
      ring.position.copy(p0);
    } else {
      // สะพานจมูกโค้ง (+ คานบนสำหรับทรงนักบิน)
      let a = side[-1].inn, b = side[1].inn, m = a.clone().add(b).multiplyScalar(0.5);
      m.y += h * (st === "shut" || st === "wrap" ? 0.12 : 0.3);
      m.z += 0.004 * sc;
      add(new R(new Yi(new ah(a, m, b), 12, rim * (st === "shut" || st === "wrap" ? 0.85 : 0.5), lo ? 4 : 6, !1), fmat), g).castShadow = !0;
      if (st === "avi") {
        let a2 = new H(ww * 0.45, h * 0.66, 0).applyMatrix4(side[-1].lg.matrix), b2 = new H(-ww * 0.45, h * 0.66, 0).applyMatrix4(side[1].lg.matrix);
        let m2 = a2.clone().add(b2).multiplyScalar(0.5);
        m2.y += h * 0.04;
        add(new R(new Yi(new ah(a2, m2, b2), 12, rim * 0.45, lo ? 4 : 6, !1), fmat), g);
      }
    }
    g.userData.ccsGl = 1;
    return g;
  }
