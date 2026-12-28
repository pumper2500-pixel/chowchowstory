  // v325: แว่นทุกแบบสร้างใหม่ให้เหมือนแว่นจริง และวางตรงตาน้องทีละข้าง
  //   เดิมโมเดลแว่นที่มีขาในตัว (ริ้วม่านแดง แว่นดำ เลนส์ฟ้ากรอบแดง) ถูกจัดกึ่งกลางที่กลางขาแว่น → กรอบหน้ายื่นลอยออกไปหน้าหน้าน้อง
  //   ตอนนี้: เลนส์แต่ละข้างวางหน้าตาจริง (ตำแหน่งตาจากโมเดล) · กรอบหนามีขอบมน · เลนส์โค้งนูนไล่สีเข้มด้านบน · สะพานจมูกโค้ง
  //   แป้นรองจมูก (กรอบโลหะ) · บานพับ · ขาแว่นยาวเลียบข้างหัวงอลงตรงหู (จมในขนเหมือนแว่นจริงบนหมา)
  //   ทั้งชุดอยู่ในช่องตาที่หมุนตามหัวทุกท่า (หันมอง ก้มกิน วิ่ง นอน) → ไม่หลุดไม่ลอย
  var CCS_GL325 = {
    "cc:Glasses_01": { s: "way", f: 0xf7f5f0, l: 0x2a2d33, l2: 0x6d727c, o: 0.93, fr: 0.22, fm: 0 },
    "cc:Glasses_03": { s: "way", f: 0xc93a3c, l: 0xf2fafd, o: 0.16, fr: 0.22, fm: 0 },
    "cc:Glasses_04": { s: "mono", f: 0xd98a3a, l: 0xd6f0f6, o: 0.40, fr: 0.30, fm: 0 },   // v377: แว่นขยายด้ามไม้ตามไอคอน
    "cc:Glasses_08": { s: "round", f: 0x3f74b5, l: 0xc4e4f4, o: 0.38, fr: 0.22, fm: 0.1, thin: 1 },
    "cc:Glasses_11": { s: "shut", f: 0xd23c3c, fr: 0.24, fm: 0 },
    "cc:Glasses_18": { s: "way", f: 0x1f2024, l: 0x14161a, l2: 0x50555e, o: 0.95, fr: 0.18, fm: 0 },
    "cc:Glasses_19": { s: "way", f: 0xe0893a, l: 0xa14d16, l2: 0xf0a94e, o: 0.84, fr: 0.22, fm: 0 },
    "cc:Glasses_20": { s: "round", f: 0x3b9a8c, l: 0xb9ece0, o: 0.42, fr: 0.22, fm: 0.1, thin: 1 },
    "cc:Glasses_21": { s: "way", f: 0xb9343a, l: 0x86bfe8, l2: 0xd2ebfa, o: 0.72, fr: 0.22, fm: 0 },
    sunglasses: { s: "round", f: 0x232323, l: 0x131416, l2: 0x4b4f58, o: 0.93, fr: 0.2, fm: 0 },
    heartglasses: { s: "heart", f: 0xee6d97, l: 0x4d2c4a, l2: 0xb87aa0, o: 0.86, fr: 0.2, fm: 0 },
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
        ((x = w * se(c, 2.7) * (0.95 + 0.11 * se(si2, 2.7))), (y = h * se(si2, 2.7) * (si2 < 0 ? 1.06 : .96)));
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
    grad?.isColor ? col.push((1 + grad.r) / 2, (1 + grad.g) / 2, (1 + grad.b) / 2) : col.push(g2(0), g2(0), g2(0));
    for (let r = 1; r <= rings; r++) {
      let f = r / rings;
      for (let [x, y] of pts) {
        let X2 = x * f, Y2 = y * f, z = bul * (1 - f * f), m = g2(Y2), t9 = .5 - .5 * y * f / h;
        (pos.push(X2, Y2, z), grad?.isColor ? col.push(1 + (grad.r - 1) * t9, 1 + (grad.g - 1) * t9, 1 + (grad.b - 1) * t9) : col.push(m, m, m));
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
      rim = 0.0105 * sc * (D.thin ? 0.72 : 1.12) * (st === "shut" || st === "wrap" ? 1.25 : 1),
      dz = (D.fm > 0.5 ? 0.006 : 0.0095) * sc,
      dx = B.x - A.x,
      asp = { round: 1, mono: 1, rect: 0.74, way: 0.76, avi: 0.86, wrap: 0.64, heart: 0.92, shut: 0.78 }[st] ?? 0.8,
      w = Math.min(Math.max(dx * 0.56, 0.062 * sc), 0.106 * sc) * (st === "mono" ? 1.12 : 1),
      ww = w * (st === "wrap" ? 1.14 : 1),
      h = w * asp,
      off = Math.max(0.012 * sc, (2 * (ww + rim) + 0.024 * sc - dx) / 2),   // ตาชิดกัน → ขยับเลนส์ออกนอก ให้มีที่สำหรับสะพานจมูก
      zf = Math.max(Math.max(A.z, B.z) + 0.088 * sc + .6 * Math.max(0, (i.uni?.uChowShape ?? i.ud?.uChowShape)?.value?.w ?? 0) + .014 * ((i.uni?.uChowFold ?? i.ud?.uChowFold)?.value ?? 0), gz != null ? gz + 0.03 * sc : -9),   // หน้าเลนส์อยู่หน้าผิวหน้า/ขนจริง
      wrapA = st === "wrap" ? 0.34 : st === "mono" ? 0.08 : 0.16,
      fmat = new Kn({ color: D.f, roughness: D.fr, metalness: D.fm, clearcoat: 1, clearcoatRoughness: .06 }), gl9 = new X({ color: 0xffffff, transparent: !0, opacity: .30, roughness: .1, depthWrite: !1, side: Ke }),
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
      let fg = new yi(outer, { depth: dz, bevelEnabled: !0, bevelThickness: dz * 0.55, bevelSize: rim * 0.42, bevelSegments: lo ? 2 : 4, curveSegments: 4, steps: 1 });
      fg.translate(0, 0, -dz / 2);
      add(new R(fg, fmat), lg).castShadow = !0;
      if (st === "shut") {   // ริ้วม่านแนวนอน 5 ซี่ (ไม่มีเลนส์)
        for (let j = 0; j < 5; j++) {
          let y = -h * 0.72 + j * ((h * 1.44) / 4), xe = ww * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(y / h), 5)), 0.2) * 1.02;
          let sl = add(new R(new ee(xe * 2, h * 0.17, dz * 0.8), fmat), lg);
          (sl.position.set(0, y, 0), (sl.rotation.x = -0.35), (sl.castShadow = !0));
        }
      } else if (lmat) {
        let lm = add(new R(ccsGlLens(pts.map(([x, y]) => [x * 1.03, y * 1.03]), ww, h, (st === "mono" ? 0.012 : 0.007) * sc, D.l2 ? new ae(D.l2).multiply(new ae(1 / Math.max(.02, new ae(D.l).r), 1 / Math.max(.02, new ae(D.l).g), 1 / Math.max(.02, new ae(D.l).b))) : D.o > 0.5), lmat), lg);
        lm.position.z = -dz * 0.2;
        for (const [x9, w9] of [[-.36, .20], [-.02, .09]]) { const G9 = new qe(), q9 = h * .58, k9 = ww * .30, z9 = (st === "mono" ? 0.012 : 0.007) * sc + dz * .05; G9.setAttribute("position", new Fe([ww * x9 - k9, -q9, z9 * .45, ww * (x9 + w9) - k9, -q9, z9 * .45, ww * x9 + k9 * .5, q9, z9 * .45, ww * (x9 + w9) + k9 * .5, q9, z9 * .45, ww * x9 - k9 * .25, 0, z9, ww * (x9 + w9) - k9 * .25, 0, z9], 3)); G9.setIndex([0, 1, 4, 1, 5, 4, 4, 5, 2, 5, 3, 2]); G9.computeVertexNormals(); add(new R(G9, gl9), lg); }   // เงาสะท้อนเฉียงบนเลนส์
      }
      (lg.position.set(E.x + s * off, E.y + 0.030 * sc, zf), lg.rotation.set(st === "mono" ? -0.06 : -0.09, s * wrapA, 0), g.add(lg), lg.updateMatrix());
      let at = (x, y, z = 0) => new H(x, y, z).applyMatrix4(lg.matrix),
        ex = s * ww * ox * (st === "round" ? 0.93 : 1);
      side[s] = { lg, inn: at(-s * ww * ox * 0.97, h * 0.26), end: at(ex, h * 0.42, -dz * 0.4) };
      // บานพับปลายกรอบ
      if (st !== "mono") { let hb = add(new R(ccs327Sph(1, 14, 10).scale(rim * 1.1, rim * 1.1 + h * 0.06, dz * 1.7), fmat), lg);
      (hb.position.set(ex - s * rim * 0.4, h * 0.42, -dz * 0.9), (hb.castShadow = !0)); }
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
    if (st === "mono") {   // v377: ด้ามแว่นขยาย — ปลอกเงิน + ด้ามไม้มน ยื่นเฉียงลงข้างแก้ม
      const L = side[1].lg, d9 = new H(.62, -.70, .10).normalize(), a9 = d9.clone().multiplyScalar(ww * 1.10), q9 = new At().setFromUnitVectors(new H(0, 1, 0), d9), al = new X({ color: 0xc9ced6, roughness: .22, metalness: .85 }), wd = new Kn({ color: 0xd98a3a, roughness: .35, clearcoat: .8, clearcoatRoughness: .1 });
      const sl = add(new R(new re(.0105 * sc, .0105 * sc, .034 * sc, 18), al), L); sl.quaternion.copy(q9); sl.position.copy(a9).addScaledVector(d9, .012 * sc); const hd = add(new R(new ks([[0, 0], [.013, .001], [.0165, .010], [.0155, .045], [.0175, .085], [.0165, .104], [.010, .112], [0, .113]].map(([x, y]) => new me(x * sc, y * sc)), 24), wd), L); hd.quaternion.copy(q9); hd.position.copy(a9).addScaledVector(d9, .024 * sc); hd.castShadow = !0;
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
