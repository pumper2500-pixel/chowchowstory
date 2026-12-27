  // v325: ของรางวัลงานวัดโมเดลละเอียดตามภาพตัวอย่าง: หมวกปลาทองผ้าสักหลาด · ตุ๊กตาปลาคาร์ปโคฮากุ ·
  // ปลอกคอ RGB ไฟวิ่งเป็นช่อง หัวเข็มขัดทอง ป้ายรอยเท้า · ห่วงยางสีพาสเทลเรืองแสงออโรรา
  // วัสดุ/รูปทรงสร้างครั้งเดียวแล้วใช้ซ้ำ · รวม mesh ที่ใช้วัสดุเดียวกันด้วย oo() ให้วาดน้อยครั้ง (มือถือลื่น)
  var fairPrizeCache = {};
  function fairMat(key, make) { return fairPrizeCache["m:" + key] ??= make(); }
  function fairGeo(key, make) { return fairPrizeCache["g:" + key] ??= make(); }
  function fairFelt(key, color, extra) { return fairMat(key, () => new X({ color, roughness: .93, ...extra })); }
  function fairGold() { return fairMat("gold", () => new X({ color: 0xe2ae3e, metalness: .85, roughness: .27 })); }
  // ครีบพัด: โคนที่จุดกำเนิด แผ่ขึ้นแกน +y ในระนาบ XY ขอบหยักเป็นลอน มีเส้นก้านครีบและไล่สีจากโคนถึงปลาย
  function fairFin(key, w, h, span, lobes, base, tip, ray) {
    return fairGeo("fin:" + key, () => {
      const s = new mn(), N = lobes * 10, a0 = Math.PI / 2 - span / 2;
      s.moveTo(0, 0);
      for (let i = 0; i <= N; i++) {
        const u = i / N, a = a0 + span * u, r = .84 + .16 * Math.pow(Math.abs(Math.sin(Math.PI * lobes * u)), .55);
        s.lineTo(Math.cos(a) * r * w, Math.sin(a) * r * h);
      }
      s.lineTo(0, 0);
      const geo = new yi(s, { depth: .006, bevelEnabled: true, bevelThickness: .004, bevelSize: .004, bevelSegments: 2, curveSegments: 4 });
      geo.translate(0, 0, -.003);
      const pos = geo.attributes.position, cols = [], cb = new ae(base), ct = new ae(tip), c = new ae();
      for (let i = 0; i < pos.count; i++) {
        const x = pos.getX(i) / w, y = pos.getY(i) / h, rr = Math.min(1, Math.hypot(x, y)), a = Math.atan2(y, x);
        const u = (a - a0) / span, rib = .5 + .5 * Math.cos(u * Math.PI * 2 * lobes * 2);
        c.copy(cb).lerp(ct, Math.pow(rr, 1.4)).multiplyScalar(1 - ray * rib * rr);
        cols.push(c.r, c.g, c.b);
      }
      geo.setAttribute("color", new Fe(cols, 3));
      geo.computeVertexNormals();
      return geo;
    });
  }
  function fairFinMat() { return fairMat("fin", () => new X({ vertexColors: true, roughness: .85 })); }
  // จุดบนผิวทรงรีพร้อมทิศตั้งฉาก
  function fairSurf(rx, ry, rz, x, y, out = 0) {
    const k = 1 - (x / rx) ** 2 - (y / ry) ** 2, z = rz * Math.sqrt(Math.max(0, k));
    const p = new H(x, y, z), n = new H(x / rx / rx, y / ry / ry, z / rz / rz).normalize();
    return { p: p.addScaledVector(n, out), n };
  }
  // ตะเข็บเย็บด้ายเป็นรอยประ ๆ ตามเส้นจุด (รวมเป็นรูปทรงเดียว)
  function fairStitches(pts, closed) {
    const base = fairGeo("stitch", () => new Ri(.0032, .011, 1, 4)), geos = [], m = new Oe(), q = new At(), up = new H(0, 1, 0), one = new H(1, 1, 1);
    const n = pts.length - (closed ? 0 : 1);
    for (let i = 0; i < n; i += 2) {
      const a = pts[i], b = pts[(i + 1) % pts.length], d = b.clone().sub(a);
      if (d.lengthSq() < 1e-9) continue;
      q.setFromUnitVectors(up, d.clone().normalize());
      m.compose(a.clone().lerp(b, .5), q, one);
      geos.push(fH(base, m));
    }
    return ip(geos, !1);
  }
  function fairEye(g, at, nrm, r, fwd) {
    const sph = fairGeo("sph", () => new we(1, 24, 16));
    const white = fairMat("eyeW", () => new X({ color: 0xfffaf2, roughness: .32 })),
      pupil = fairMat("pupil", () => new X({ color: 0x21161a, roughness: .18 })),
      shine = fairMat("shine", () => new be({ color: 0xffffff }));
    const dir = nrm.clone().add(new H(0, 0, fwd)).normalize(), c = at.clone().addScaledVector(nrm, -r * .12);
    const w = new R(sph, white); w.position.copy(c); w.scale.setScalar(r); g.add(w);
    const p = new R(sph, pupil); p.position.copy(c).addScaledVector(dir, r * .62); p.scale.setScalar(r * .6); g.add(p);
    const s = new R(sph, shine); s.position.copy(p.position).addScaledVector(dir, r * .48).add(new H(r * .18 * Math.sign(at.x || 1), r * .22, 0)); s.scale.setScalar(r * .17); g.add(s);
  }
  // ป้ายรอยเท้า: แผ่นนิ้วโป้ง + นิ้ว 4 นิ้ว (แกนหนาตาม z)
  function fairPaw(g, mat, at, quat, size, thick) {
    const cyl = fairGeo("pawCyl", () => new re(1, 1, 1, 18).rotateX(Math.PI / 2)), m = new Oe(), one = new H(1, 1, 1);
    const parts = [[0, 0, 1.05, .86], [-.95, .98, .42, .46], [-.36, 1.38, .42, .46], [.36, 1.38, .42, .46], [.95, .98, .42, .46]];
    for (const [x, y, sx, sy] of parts) {
      const o = new R(cyl, mat);
      o.position.set(x * size, y * size, 0).applyQuaternion(quat).add(at);
      o.quaternion.copy(quat);
      o.scale.set(sx * size, sy * size, thick);
      g.add(o);
    }
  }
  function fairDone(g) {
    g.traverse((o) => { if (o.isMesh) o.castShadow = true; });
    oo(g);
    return g;
  }

  // หมวกปลาทอง: ตัวปลาผ้าสักหลาดส้ม ปากเปิดกว้าง ตาโต ครีบหลัง/ครีบข้าง/หางพัดสามลอน ตะเข็บเย็บ เชือกห้อยจี้รอยเท้า
  function fairHat() {
    const g = new J(), RX = .175, RY = .128, RZ = .205;
    const sph = fairGeo("sph", () => new we(1, 24, 16)), bodyGeo = fairGeo("hatBody", () => new we(1, 32, 22));
    const orange = fairFelt("hatO", 0xf7861c), lip = fairFelt("hatLip", 0xff9f45), inner = fairFelt("hatIn", 0x9a3a14),
      gill = fairFelt("hatGill", 0xd9621a), thread = fairFelt("thread", 0xffe9c8), cream = fairFelt("charm", 0xf6e2c4), brown = fairFelt("charmPaw", 0x8a5a3c);
    const add = (geo, mat, x, y, z, sx = 1, sy = sx, sz = sx) => { const m = new R(geo, mat); m.position.set(x, y, z); m.scale.set(sx, sy, sz); g.add(m); return m; };
    add(bodyGeo, orange, 0, 0, 0, RX, RY, RZ);
    // ปากเปิดด้านหน้า ขอบปากนูน
    add(sph, inner, 0, -.014, .186, .074, .058, .02);
    add(fairGeo("hatLipT", () => new vt(.075, .025, 10, 34)), lip, 0, -.014, .18, 1, .8, 1);
    // ตาโตบนหน้าผากปลา
    for (const sx of [-1, 1]) {
      const e = fairSurf(RX, RY, RZ, .086 * sx, .068);
      fairEye(g, e.p, e.n, .054, .7);
      const gl = add(fairGeo("hatGillT", () => new vt(.052, .0065, 6, 18, Math.PI * .62)), gill, .158 * sx, -.004, .06);
      gl.rotation.set(0, sx > 0 ? -Math.PI / 2 : Math.PI / 2, sx > 0 ? Math.PI - Math.PI * .31 : -Math.PI * .31);
      // ครีบข้าง
      const pf = add(fairFin("hatPec", .075, .068, 1.5, 2, 0xff8a1c, 0xffb44a, .12), fairFinMat(), .163 * sx, -.042, .02);
      pf.rotation.set(-.55, 0, -sx * (Math.PI / 2 + .35));
    }
    // ครีบหลังและหาง
    const dorsal = add(fairFin("hatDorsal", .15, .088, 1.9, 3, 0xff8a1c, 0xffb44a, .12), fairFinMat(), 0, .112, -.035);
    dorsal.rotation.set(-.3, -Math.PI / 2, 0);
    const tail = add(fairFin("hatTail", .17, .165, 1.8, 3, 0xff8a1c, 0xffbc55, .15), fairFinMat(), 0, .045, -.188);
    tail.rotation.set(-(Math.PI / 2 - .5), -Math.PI / 2, 0);
    // ตะเข็บ: กลางหลังจากปากถึงหาง และรอบปาก
    const seam = [], ring = [];
    for (let i = 0; i <= 40; i++) { const a = .42 + i / 40 * 2.05; seam.push(new H(0, Math.sin(a) * (RY + .003), Math.cos(a) * (RZ + .003))); }
    for (let i = 0; i < 36; i++) {
      const a = i / 36 * Math.PI * 2, x = Math.cos(a) * .112, y = -.014 + Math.sin(a) * .09;
      ring.push(fairSurf(RX, RY, RZ, x, y, .003).p);
    }
    add(fairStitches(seam, false), thread, 0, 0, 0);
    add(fairStitches(ring, true), thread, 0, 0, 0);
    // เชือกห้อยจี้ไม้รอยเท้าใต้ปาก
    add(fairGeo("hatLoop", () => new vt(.018, .0035, 6, 16)), cream, 0, -.104, .19);
    add(fairGeo("charmDisc", () => new re(1, 1, 1, 22).rotateX(Math.PI / 2)), cream, 0, -.138, .19, .024, .024, .009);
    fairPaw(g, brown, new H(0, -.142, .1955), new At(), .0072, .003);
    return fairDone(g);
  }

  // ตุ๊กตาปลาคาร์ปโคฮากุ: ผ้าขาวนุ่ม ลายแดงส้มเป็นปื้น ตะเข็บรอบตัว ตาโต แก้มชมพู ปากจู๋ ครีบหางขาวพลิ้ว
  function fairKoi() {
    if (typeof ikKoi == "function") { const g = new J(), o = ikKoi(); o.scale.setScalar(.19); o.position.y = -.82 * .19; g.add(o); g.rotation.y = Math.PI / 2; g.traverse((m) => m.isMesh && (m.castShadow = !0)); return g; }   // v379: ตัวเดียวกับในเมนู
    const g = new J(), body = new J(), RX = .118, RY = .104, RZ = .222;
    g.add(body);
    const sph = fairGeo("sph", () => new we(1, 24, 16));
    const bodyGeo = fairGeo("koiBody", () => {
      const geo = new we(1, 48, 32), pos = geo.attributes.position, cols = [], white = new ae(0xfbf5ea), red = new ae(0xe8522c), c = new ae(), v = new H();
      const black = new ae(0x26222a), blacks = [[-.45, .85, .2, .4], [.62, .55, -.42, .38], [-.7, .45, -.6, .34], [.5, .75, .6, .26]].map(([x, y, z, r]) => [new H(x, y, z).normalize(), r]);
      const spots = [[0, .85, .5, .62], [.35, .9, -.05, .55], [-.55, .62, -.25, .55], [.15, .72, -.68, .5], [.88, .28, .25, .4], [-.8, .3, .45, .34]].map(([x, y, z, r]) => [new H(x, y, z).normalize(), r]);
      for (let i = 0; i < pos.count; i++) {
        v.fromBufferAttribute(pos, i).normalize();
        let k = 0;
        for (const [d, r] of spots) {
          const wob = r * (1 + .18 * Math.sin(v.x * 9 + v.z * 6) + .1 * Math.sin(v.y * 11 - v.z * 5));
          k = Math.max(k, Math.min(1, (wob - v.angleTo(d)) * 6));
        }
        if (v.y < -.15) k = 0;
        c.copy(white).lerp(red, Math.max(0, k));
        let kb = 0;   // v329: ลายดำแบบในไอคอน (โชวะ: ขาว แดง ดำ)
        for (const [d, r] of blacks) { const wob = r * (1 + .2 * Math.sin(v.x * 8 - v.z * 7) + .12 * Math.sin(v.y * 10 + v.x * 4)); kb = Math.max(kb, Math.min(1, (wob - v.angleTo(d)) * 7)); }
        if (v.y < -.2) kb = 0;
        c.lerp(black, Math.max(0, kb));
        cols.push(c.r, c.g, c.b);
      }
      geo.setAttribute("color", new Fe(cols, 3));
      return geo;
    });
    const plush = fairMat("koiBody", () => new X({ vertexColors: true, roughness: .95 })),
      lipM = fairFelt("koiLip", 0xf6ddd3), mouth = fairFelt("koiMouth", 0x7a3a34), cheek = fairFelt("koiCheek", 0xf7a7a0), thread = fairMat("threadGlit", () => new X({ color: 0xeeeef6, metalness: .55, roughness: .22, emissive: 0x5a5a66 }));   // v329: ตะเข็บกากเพชรระยิบแบบไอคอน
    const add = (geo, mat, x, y, z, sx = 1, sy = sx, sz = sx) => { const m = new R(geo, mat); m.position.set(x, y, z); m.scale.set(sx, sy, sz); body.add(m); return m; };
    add(bodyGeo, plush, 0, 0, 0, RX, RY, RZ);
    // หน้า: ตา แก้ม ปาก
    for (const sx of [-1, 1]) {
      const e = fairSurf(RX, RY, RZ, .07 * sx, .036);
      fairEye(body, e.p, e.n, .04, .9);
      const ck = fairSurf(RX, RY, RZ, .084 * sx, -.026, .001), m = new R(sph, cheek);
      m.position.copy(ck.p); m.lookAt(ck.p.clone().add(ck.n)); m.scale.set(.024, .015, .004); body.add(m);
      const pf = add(fairFin("koiPec", .07, .06, 1.4, 2, 0xfbf5ea, 0xf1e9de, .1), fairFinMat(), .085 * sx, -.05, .06);
      pf.rotation.set(-.85, 0, -sx * (Math.PI / 2 + .55));
    }
    add(sph, mouth, 0, -.028, .214, .02, .015, .012);
    add(fairGeo("koiLipT", () => new vt(.024, .012, 8, 22)), lipM, 0, -.028, .212, 1, .78, 1);
    // ครีบหลัง ครีบหาง
    const dorsal = add(fairFin("koiDorsal", .13, .07, 1.8, 3, 0xf7d9cb, 0xfbf5ea, .1), fairFinMat(), 0, .098, -.02);
    dorsal.rotation.set(-.35, -Math.PI / 2, 0);
    const tail = add(fairFin("koiTail", .16, .15, 2.1, 2, 0xfbf5ea, 0xf0e8dc, .14), fairFinMat(), 0, .01, -.205);
    tail.rotation.set(-Math.PI / 2, -Math.PI / 2, 0);
    // ตะเข็บรอบตัว (กลางหลัง และแนวข้างทั้งสองด้าน)
    const top = [], side = [[], []];
    for (let i = 0; i <= 40; i++) {
      const a = .35 + i / 40 * 2.4;
      top.push(new H(0, Math.sin(a) * (RY + .003), Math.cos(a) * (RZ + .003)));
      for (const [j, sx] of [[0, -1], [1, 1]]) side[j].push(new H(sx * Math.sin(a) * (RX + .003), -.01, Math.cos(a) * (RZ + .003)));
    }
    for (const pts of [top, ...side]) add(fairStitches(pts, false), thread, 0, 0, 0);
    fairDone(body);
    g.rotation.y = Math.PI / 2;
    return g;
  }

  // ปลอกคอ RGB: สายแบนขอบมน ไฟ LED 12 ช่องสีวนรอบคอ มีขีดเงินคั่น · หัวเข็มขัดทอง · ห่วง D กับป้ายรอยเท้าทอง
  const FAIR_SEG = 12, FAIR_M = 96, FAIR_K = 10;
  function fairBandGeo(pts, c, ax, ht, hh) {
    const pos = [], idx = [], rad = [];
    for (let i = 0; i < FAIR_M; i++) {
      const p = pts[i], d = p.clone().sub(c);
      d.addScaledVector(ax, -d.dot(ax)).normalize();
      rad.push(d);
      for (let k = 0; k < FAIR_K; k++) {
        const t = k / FAIR_K * Math.PI * 2, cs = Math.cos(t), sn = Math.sin(t);
        const u = ht * Math.sign(cs) * Math.pow(Math.abs(cs), .45), v = hh * Math.sign(sn) * Math.pow(Math.abs(sn), .45);
        pos.push(p.x + d.x * u + ax.x * v, p.y + d.y * u + ax.y * v, p.z + d.z * u + ax.z * v);
      }
    }
    for (let i = 0; i < FAIR_M; i++) for (let k = 0; k < FAIR_K; k++) {
      const a = i * FAIR_K + k, b = ((i + 1) % FAIR_M) * FAIR_K + k, c2 = ((i + 1) % FAIR_M) * FAIR_K + (k + 1) % FAIR_K, d = i * FAIR_K + (k + 1) % FAIR_K;
      idx.push(a, b, c2, a, c2, d);
    }
    const geo = new qe();
    geo.setAttribute("position", new Fe(pos, 3));
    geo.setIndex(idx);
    geo.computeVertexNormals();
    // ถ้าวงกลับด้าน ให้กลับลำดับสามเหลี่ยม (ผิวหันออก)
    const n0 = new H().fromBufferAttribute(geo.attributes.normal, 0);
    if (n0.dot(rad[0]) < 0) { for (let i = 0; i < idx.length; i += 3) { const t = idx[i + 1]; idx[i + 1] = idx[i + 2]; idx[i + 2] = t; } geo.setIndex(idx); geo.computeVertexNormals(); }
    geo.userData.fairOwn = true;
    return { geo, rad };
  }
  function fairCollar(n) {
    const g = new J(), { c, n: ax } = Nk(n);
    const pts = new Xi(n.ring.map((o) => o.clone().setLength(o.length() + .022)), !0, "centripetal").getSpacedPoints(FAIR_M);
    const ht = .011, hh = .025, band = fairBandGeo(pts, c, ax, ht, hh), halo = fairBandGeo(pts, c, ax, ht + .009, hh + .009);
    const col = new Fe(new Float32Array(FAIR_M * FAIR_K * 3), 3);
    band.geo.setAttribute("color", col); halo.geo.setAttribute("color", col);
    // v329: วัสดุ MeshStandard เรืองแสงจาก vertex color → ดัดตามคอน้องได้ (ก่อนหน้านี้ใส่แล้วหาย)
    const glow = fairMat("rgbBand329", () => ccsRgbGlowMat("band", { dim: 0x2a2a2a, k: .95 })),
      haloM = fairMat("rgbHalo329", () => ccsRgbGlowMat("halo", { dim: 0x000000, k: .6, extra: { transparent: true, opacity: .26, blending: $i, depthWrite: false } }));
    band.geo.userData.rgbFx = halo.geo.userData.rgbFx = "collar";
    const bm = new R(band.geo, glow), hm = new R(halo.geo, haloM);
    hm.renderOrder = 3; hm.userData.noOcc = true;
    g.add(bm, hm);
    g.userData.band = col;
    fairCollarTick(g, 0);
    const basis = (i, out) => {
      const t = pts[(i + 1) % FAIR_M].clone().sub(pts[(i + FAIR_M - 1) % FAIR_M]).normalize(), r = band.rad[i];
      const z = r.clone(), x = new H().crossVectors(ax, z).normalize(), y = new H().crossVectors(z, x);
      if (x.dot(t) < 0) x.negate();
      return out.makeBasis(x, y, z);
    };
    const m4 = new Oe(), q = new At();
    // หัวเข็มขัดทอง
    const ib = Math.round(FAIR_M * .6), buckle = new R(fairGeo("buckle", () => {
      const s = new mn(), w = .033, h = .031, r = .008, hole = new mn(), hw = .019, hh2 = .018;
      s.moveTo(-w + r, -h); s.lineTo(w - r, -h); s.quadraticCurveTo(w, -h, w, -h + r); s.lineTo(w, h - r); s.quadraticCurveTo(w, h, w - r, h);
      s.lineTo(-w + r, h); s.quadraticCurveTo(-w, h, -w, h - r); s.lineTo(-w, -h + r); s.quadraticCurveTo(-w, -h, -w + r, -h);
      hole.moveTo(-hw, -hh2); hole.lineTo(-hw, hh2); hole.lineTo(hw, hh2); hole.lineTo(hw, -hh2); hole.lineTo(-hw, -hh2);
      s.holes.push(hole);
      return new yi(s, { depth: .006, bevelEnabled: true, bevelThickness: .003, bevelSize: .0025, bevelSegments: 2, curveSegments: 4 });
    }), fairGold());
    basis(ib, m4); q.setFromRotationMatrix(m4);
    buckle.quaternion.copy(q);
    buckle.position.copy(pts[ib]).addScaledVector(band.rad[ib], ht + .002);
    g.add(buckle);
    const prong = new R(fairGeo("prong", () => new ee(.042, .0055, .006)), fairGold());
    prong.quaternion.copy(q); prong.position.copy(pts[ib]).addScaledVector(band.rad[ib], ht + .006);
    g.add(prong);
    // ห่วง D และป้ายรอยเท้าที่หน้าอก
    const it = Math.round(FAIR_M * .75), f = pts[it].clone().addScaledVector(band.rad[it], ht * .5);
    const dn = n.chest ? n.chest.clone().sub(f).normalize() : new H(0, -1, .3).normalize();
    const zt = band.rad[it].clone(), yt2 = dn.clone().negate(), xt = new H().crossVectors(yt2, zt).normalize();
    zt.crossVectors(xt, yt2).normalize();
    m4.makeBasis(xt, yt2, zt); q.setFromRotationMatrix(m4);
    const dring = new R(fairGeo("dring", () => new vt(.012, .0032, 6, 16)), fairGold());
    dring.quaternion.copy(q); dring.position.copy(f).addScaledVector(dn, hh * .9);
    g.add(dring);
    fairPaw(g, fairGold(), f.clone().addScaledVector(dn, hh + .036), q, .0105, .004);
    const dotM = fairMat("ledDot", () => new X({ color: 0x24242c, roughness: .3, metalness: .2 })), dotG = fairGeo("ledDot", () => new we(1, 10, 8));
    for (let sIdx = 0; sIdx < FAIR_SEG; sIdx++) {   // v329: จุดชิป LED ในแต่ละช่องแบบไอคอน
      const ii = Math.round((sIdx + .5) / FAIR_SEG * FAIR_M) % FAIR_M;
      if (Math.abs(ii - ib) < 5) continue;
      const d2 = new R(dotG, dotM); d2.position.copy(pts[ii]).addScaledVector(band.rad[ii], ht + .001); d2.scale.set(.0055, .0055, .0055); g.add(d2);
    }
    g.traverse((o) => { if (o.isMesh && o !== hm) o.castShadow = true; });
    return g;
  }
  const fairHue = new ae();
  function fairCollarTick(g, time) {
    const col = g.userData.band;
    if (!col) return;
    if (typeof ccsRgbPaintCollar == "function") return ccsRgbPaintCollar(col, time);   // v329
    const a = col.array;
    for (let i = 0; i < FAIR_M; i++) {
      const f = i / FAIR_M * FAIR_SEG, seg = Math.floor(f), fr = f - seg;
      if (fr < .07 || fr > .93) fairHue.setRGB(.82, .85, .9);
      else fairHue.setHSL((seg / FAIR_SEG + time * .25) % 1, .95, .56);
      for (let k = 0; k < FAIR_K; k++) {
        const o = (i * FAIR_K + k) * 3, lit = .72 + .28 * Math.cos(k / FAIR_K * Math.PI * 2);
        a[o] = fairHue.r * lit; a[o + 1] = fairHue.g * lit; a[o + 2] = fairHue.b * lit;
      }
    }
    col.needsUpdate = true;
  }
  // ใช้ทำรูปตัวอย่างเท่านั้น: วงคอสมมติ
  function fairCollarDemo() {
    const ring = [];
    for (let i = 0; i < 48; i++) { const a = i / 48 * Math.PI * 2; ring.push(new H(Math.cos(a) * .15, 0, Math.sin(a) * .13)); }
    return fairCollar({ ring, chest: new H(0, -.4, .2) });
  }

  // ห่วงยางเรืองแสง: แผงสีพาสเทลรุ้ง 8 แผง รอยต่อขาว จุกเติมลม แผ่นรอยเท้า แสงออโรราไหลวนรอบห่วง
  function fairRingParts() {
    return fairPrizeCache.ring ??= (() => {
      // v351: ไม่มีแถบขาวคั่นแผง — สีไล่ต่อเนื่องทั้งวง ไฟเรืองจากข้างใน แสงฟุ้งนุ่มรอบห่วง และแสงสะท้อนบนผิวน้ำ
      const geo = new vt(.52, .125, 40, 192);
      geo.rotateX(-Math.PI / 2);
      const n = geo.attributes.uv.count, glow = new Je(new Float32Array(n * 3), 3);
      geo.setAttribute("rgbGlow", glow);
      const lit = { value: 1 };
      const mat = new X({ color: 0xf4f1f6, roughness: .22 });
      mat.onBeforeCompile = (sh) => {
        sh.uniforms.uLit = lit;
        sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nattribute vec3 rgbGlow; varying vec3 vRgbG;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvRgbG = rgbGlow;");
        sh.fragmentShader = sh.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec3 vRgbG; uniform float uLit;")
          .replace("#include <color_fragment>", "#include <color_fragment>\n{ vec3 g = vRgbG / max(max(vRgbG.r, max(vRgbG.g, vRgbG.b)), .02); diffuseColor.rgb *= mix(vec3(.42), g, .86) * .62; }")
          .replace("#include <emissivemap_fragment>", "#include <emissivemap_fragment>\n{ float f = clamp(dot(normal, normalize(vViewPosition)), 0., 1.); totalEmissiveRadiance += vRgbG * uLit * (.34 + .95 * f * f) + vRgbG * vRgbG * uLit * pow(f, 6.) * .55; }");
      };
      mat.customProgramCacheKey = () => "ringRgb351";
      const extra = new J();
      // แสงฟุ้งรอบห่วง (จางเป็นศูนย์ที่ขอบ จึงไม่เห็นเป็นวงซ้อน)
      const hg = new vt(.52, .30, 20, 96).rotateX(-Math.PI / 2); hg.setAttribute("rgbGlow", new Je(new Float32Array(hg.attributes.uv.count * 3), 3));
      const gm = (fs, vs = "") => new Qt({ transparent: true, depthWrite: false, blending: $i, side: Ke, uniforms: { uLit: lit, uT: { value: 0 }, uFade: { value: 1 } },
        vertexShader: "attribute vec3 rgbGlow;varying vec3 c;varying vec2 p;varying float f;void main(){c=rgbGlow;p=position.xz;vec4 e=modelViewMatrix*vec4(position,1.);f=clamp(dot(normalize(normalMatrix*normal),normalize(-e.xyz)),0.,1.);gl_Position=projectionMatrix*e;}",
        fragmentShader: "uniform float uLit,uT,uFade;varying vec3 c;varying vec2 p;varying float f;void main(){" + fs + "\ngl_FragColor.rgb*=uFade;\n#include <colorspace_fragment>\n}" });
      const halo = new R(hg, gm("gl_FragColor=vec4(max(c,vec3(0.))*uLit*pow(clamp(f,0.,1.),4.2)*.13,1.);")); halo.renderOrder = 6; extra.add(halo);
      const wg = new qe(), wp = [], wu = [], wi3 = [];
      for (let r = 0; r <= 14; r++) for (let q = 0; q <= 96; q++) { const an = q / 96 * Math.PI * 2, R1 = .02 + 1.73 * r / 14; wp.push(Math.cos(an) * R1, 0, Math.sin(an) * R1); wu.push(q / 96, r / 14); if (r && q) { const e = r * 97 + q; wi3.push(e - 98, e - 1, e - 97, e - 97, e - 1, e); } }
      wg.setAttribute("position", new Fe(wp, 3)); wg.setAttribute("uv", new Fe(wu, 2)); wg.setAttribute("normal", new Fe(wp.map((_v, k) => (k % 3 === 1 ? 1 : 0)), 3)); wg.setIndex(wi3);
      wg.setAttribute("rgbGlow", new Je(new Float32Array(wg.attributes.uv.count * 3), 3));
      const pool = new R(wg, gm("float r=length(p),a=atan(p.y,p.x);float w=.72+.28*smoothstep(.25,.7,r)*sin(r*26.-uT*3.+2.*sin(a*5.+uT))*sin(a*9.-uT*1.3);float k=(r<.52?smoothstep(.0,.52,r):exp(-(r-.52)*3.1))*smoothstep(1.75,1.1,r);gl_FragColor=vec4(max(c,vec3(0.))*uLit*clamp(k,0.,1.)*w*.34*clamp(uLit*1.1-.62,.16,1.4),1.);"));
      pool.renderOrder = 3; pool.position.y = -.07; extra.add(pool);
      const grey = new X({ color: 0xd9dde4, roughness: .35, metalness: .3 }), cap = new X({ color: 0x9aa6b8, roughness: .3, metalness: .5 });
      const a = -.65, vx = Math.cos(a) * .575, vz = Math.sin(a) * .575;
      const v1 = new R(new re(.03, .036, .03, 14), grey); v1.position.set(vx, .105, vz); v1.rotation.set(Math.sin(a) * .7, 0, -Math.cos(a) * .7); extra.add(v1);
      const v2 = new R(new re(.022, .022, .03, 12), cap); v2.position.set(vx * 1.03, .125, vz * 1.03); v2.rotation.copy(v1.rotation); extra.add(v2);
      const b = .55, px = Math.cos(b) * .52, pz = Math.sin(b) * .52, top = new At().setFromUnitVectors(new H(0, 0, 1), new H(0, 1, 0));
      const patch = new R(new re(.06, .06, .005, 26).rotateX(Math.PI / 2), new X({ color: 0xfff4d8, roughness: .6 }));
      patch.position.set(px, .123, pz); patch.quaternion.copy(top); extra.add(patch);
      fairPaw(extra, new X({ color: 0xf0a43a, roughness: .55 }), new H(px - .008, .127, pz + .008), top, .015, .003);
      extra.traverse((o) => { o.userData.noOcc = o.userData.noCull = true; });
      return { geo, mat, extra, halo, pool, lit };
    })();
  }
  function fairRingLook(tube, on) {
    const u = tube.userData, P = fairRingParts();
    u.fairBase ??= { geometry: tube.geometry, material: tube.material };
    if (on) { tube.geometry = P.geo; tube.material = P.mat; tube.add(P.extra); }
    else { tube.geometry = u.fairBase.geometry; tube.material = u.fairBase.material; tube.remove(P.extra); }
    u.fairLook = on;
  }
  function fairRingTick(tube, time) {
    if (!tube.userData.fairLook) fairRingLook(tube, !0);   // v364: ห่วงยางมีแบบเดียว ไฟ RGB ติดเสมอ
    const P = fairPrizeCache.ring, L = fairRingTick.l;
    if (!tube.visible) { L && (L.intensity = 0); return; }
    fairRingFx(P, time);
    // v364: แสงจากห่วงส่องตัวน้องและผิวน้ำจริง (ใช้ดวงไฟหมุนเวียน ไม่เพิ่มภาระ)
    if (!L) { if (g1?.adopt) { const l = fairRingTick.l = new En(0xffffff, 0, 4.6, 1.3); K.add(l); g1.adopt(l, K); } return; }
    const B = P.blr, N = B.length / 3, night = 1 - h0.daylight.value; let x = 0, y = 0, w = 0; for (let i = 0; i < N; i++) { x += B[i * 3]; y += B[i * 3 + 1]; w += B[i * 3 + 2]; }
    const m = Math.max(x, y, w, .001); L.color.setRGB(.25 + .75 * x / m, .25 + .75 * y / m, .25 + .75 * w / m); L.intensity = 7 * night; const q = Le[0]?.rig.yaw ?? 0; L.position.copy(tube.position); L.position.x += Math.sin(q) * .95; L.position.z += Math.cos(q) * .95; L.position.y += .85;
  }
  // v329: ไฟ RGB 10 แบบบนห่วงยาง (ตามที่เลือกในตู้เสื้อผ้า)
  function fairRingFx(P, time) {
    const g = P.geo.attributes.rgbGlow, uv = P.geo.attributes.uv, cfg = typeof ccsRgbCfg == "function" ? ccsRgbCfg("ring") : null;
    if (!g || !cfg) return;
    // คำนวณ 96 จุดรอบวง แล้วเกลี่ยให้เนียน (ไม่เห็นเป็นแผง ๆ)
    const N = 96, S = P.smp ??= new Float32Array(N * 3), B = P.blr ??= new Float32Array(N * 3), c = new ae();
    for (let i = 0; i < N; i++) { ccsRgbAt(cfg.fx, i / N, /wave|gradient|comet|meteor|ice/.test(cfg.fx) ? N : 16, time, cfg.col, c, .25); S[i * 3] = c.r; S[i * 3 + 1] = c.g; S[i * 3 + 2] = c.b; }
    for (let i = 0; i < N; i++) for (let k = 0; k < 3; k++) { let v = 0; for (let q = -5; q <= 5; q++) v += S[((i + q + N) % N) * 3 + k] * RING_W[q + 5]; B[i * 3 + k] = v; }
    for (let i = 0; i < N; i++) { const r = B[i * 3], q = B[i * 3 + 1], b = B[i * 3 + 2], l = (r + q + b) / 3; for (let k = 0; k < 3; k++) B[i * 3 + k] = Math.max(0, l + (B[i * 3 + k] - l) * 1.18); }   // สีอิ่มขึ้น
    const put = (geo, ang) => {
      const at = geo.attributes.rgbGlow, A = at.array, U = geo.attributes.uv, Ps2 = geo.attributes.position;
      for (let i = 0; i < at.count; i++) {
        let u = ang ? Math.atan2(-Ps2.getZ(i), Ps2.getX(i)) / (Math.PI * 2) : U.getX(i); u = (u - Math.floor(u)) * N;
        const p = Math.floor(u) % N, w = u - Math.floor(u), n = (p + 1) % N;
        for (let k = 0; k < 3; k++) A[i * 3 + k] = B[p * 3 + k] * (1 - w) + B[n * 3 + k] * w;
      }
      at.needsUpdate = true;
    };
    put(P.geo); put(P.halo.geometry); put(P.pool.geometry, 1);
    const night = 1 - h0.daylight.value;
    P.lit.value = .74 + .74 * night + .25 * h0.rain.value; P.halo.material.uniforms.uT.value = P.pool.material.uniforms.uT.value = time;
    P.halo.material.uniforms.uLit = P.pool.material.uniforms.uLit = P.lit;
  }
  var RING_W = [.02, .045, .08, .12, .155, .16, .155, .12, .08, .045, .02];
  function fairRingDemo() {
    const P = fairRingParts(), g = new J(), m = new R(P.geo, P.mat);
    m.add(P.extra.clone()); g.add(m); { const L = []; m.traverse((o) => o.isShaderMaterial || o.material?.isShaderMaterial ? L.push(o) : 0); L.forEach((o) => o.removeFromParent()); }   // v379: รัศมีแสงแบบบวกสีใช้บนจอใสของเมนูไม่ได้ (ขึ้นเป็นแผ่นดำ)
    // v364: จอพรีวิว/รูปในเมนูต้องมีไฟด้วย (เดิมคำนวณไฟเฉพาะตอนห่วงอยู่ในทะเล พรีวิวเลยดำ)
    const tick = () => { const t = performance.now(); if (t - (P.tk ?? 0) > 15) { P.tk = t; fairRingFx(P, t / 1e3); P.lit.value = 1.35; } };
    tick(); m.onBeforeRender = tick; return g;
  }
