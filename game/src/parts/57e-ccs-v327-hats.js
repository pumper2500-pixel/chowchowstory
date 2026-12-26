  var CCS_FACE_OP = [0.74, 0.74, -0.1];   // v327: ช่องหน้าฮู้ด (ครึ่งกว้าง ครึ่งสูง กลาง) — ขอบบนเหนือคิ้ว ไม่บังตา
  // ===== v327: หมวก 16 แบบสร้างใหม่ให้ละเอียดตามภาพต้นแบบ =====
  //   เดิมเป็นโมเดลโพลีต่ำ (400–2000 จุด) สีจากแผ่นพาเลตเดียว → ทำใหม่เป็นโมเดลโค้งเนียน วัสดุตามจริง
  //   ผ้าตุ๊กตา (sheen นุ่ม) · หนัง · พลาสติกเคลือบเงา (clearcoat) · ทองเหลือง · กระดาษลัง · ฟักทอง
  //   ทุกใบวางรอบหัวด้วยกลางหัวฟู (ccs323HeadAt) หน่วย R = รัศมีหัวฟู · ใช้กับน้องเชาเชาเท่านั้น หมาพันธุ์อื่นยังใช้โมเดลเดิม
  var ccs327h = { tx: {} };
  function ccs327Tex(k, w, h, f, rep) {
    if (ccs327h.tx[k]) return ccs327h.tx[k];
    let cv = document.createElement("canvas");
    ((cv.width = w), (cv.height = h), f(cv.getContext("2d"), w, h));
    let t = new ut(cv);
    ((t.colorSpace = "srgb"), (t.anisotropy = 4));
    rep && ((t.wrapS = t.wrapT = 1e3), t.repeat.set(rep[0], rep[1]));
    return (ccs327h.tx[k] = t);
  }
  function ccs327M(k, o, phys) {   // วัสดุใช้ซ้ำ · noWL = ไม่ใส่รอยยับผ้าทับ (เราทำผิวเองแล้ว)
    let m = ccs323.m["h7" + k];
    if (m) return m;
    m = phys ? new Kn(Object.assign({ roughness: 0.8 }, o)) : new X(Object.assign({ roughness: 0.8 }, o));
    m.userData.noWL = 1;
    return (ccs323.m["h7" + k] = m);
  }
  function ccs327Plush(col, sh) {   // ผ้าตุ๊กตา/ผ้าสักหลาด: ขอบรับแสงนุ่มแบบขนสั้น
    return ccs327M("pl" + col, { color: col, roughness: 0.92, sheen: 1, sheenRoughness: 0.55, sheenColor: new ae(sh ?? 16777215).multiplyScalar(0.55), normalMap: ccs327FeltN(), normalScale: new me(0.35, 0.35) }, 1);
  }
  function ccs327FeltN() {   // ผิวผ้าละเอียด (normal map จาก noise) ไม่เป็นลายวกวน
    return ccs327Tex("feltN", 128, 128, (g, w, h) => {
      let d = g.createImageData(w, h);
      for (let k = 0; k < w * h; k++) {
        let x = k % w, y = (k / w) | 0, n = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453;
        n -= Math.floor(n);
        let m = Math.sin(x * 4.1 + y * 1.7) * Math.cos(y * 3.3 - x * 0.9) * 0.15;
        (d.data[k * 4] = 128 + (n - 0.5) * 70 + m * 80), (d.data[k * 4 + 1] = 128 + (Math.sin(n * 40) * 0.5) * 70), (d.data[k * 4 + 2] = 255), (d.data[k * 4 + 3] = 255);
      }
      g.putImageData(d, 0, 0);
    }, [6, 6]);
  }
  function ccs327Gloss(col, cc) {   // พลาสติกเคลือบเงา
    return ccs327M("gl" + col + (cc ?? 1), { color: col, roughness: 0.35, metalness: 0.05, clearcoat: cc ?? 1, clearcoatRoughness: 0.08 }, 1);
  }
  function ccs327Leather(col) {
    return ccs327M("le" + col, { color: col, roughness: 0.62, metalness: 0, normalMap: ccs327FeltN(), normalScale: new me(0.6, 0.6), clearcoat: 0.25, clearcoatRoughness: 0.5 }, 1);
  }
  function ccs327Brass() { return ccs327M("brass", { color: 13144398, roughness: 0.28, metalness: 0.95 }); }
  function ccs327Steel() { return ccs327M("steel", { color: 13685986, roughness: 0.22, metalness: 0.95 }); }
  function ccs327Glass(col) { return ccs327M("glass" + col, { color: col, roughness: 0.05, metalness: 0.3, transparent: !0, opacity: 0.55, clearcoat: 1 }, 1); }
  // ---------- รูปทรงพื้นฐาน ----------
  function ccs327Sph(r, ws, hs, ps, pl, ts, tl) { return new we(r, ws, hs, ps ?? 0, pl ?? Math.PI * 2, ts ?? 0, tl ?? Math.PI); }
  function ccs327Lathe(pts, seg) { return new ks(pts.map((p) => new me(p[0], p[1])), seg); }
  function ccs327Eye(R, white, iris, size) {   // ตากลมมีไฮไลต์
    let g = new J(), w = new RMesh_(ccs323Geo("e7w", () => ccs327Sph(1, 20, 14)), ccs327M("eyeW" + white, { color: white, roughness: 0.25 }, 1)),
      p = new RMesh_(ccs323Geo("e7p", () => ccs327Sph(1, 16, 12)), ccs327M("eyeP" + iris, { color: iris, roughness: 0.15 }, 1)),
      hl = new RMesh_(ccs323Geo("e7h", () => ccs327Sph(1, 8, 6)), ccs327M("eyeH", { color: 16777215, emissive: 16777215, emissiveIntensity: 0.6, roughness: 0.1 }));
    (w.scale.setScalar(R * size), p.scale.setScalar(R * size * 0.55), p.position.z = R * size * 0.6, hl.scale.setScalar(R * size * 0.16), hl.position.set(R * size * 0.18, R * size * 0.22, R * size * 0.98));
    return (g.add(w, p, hl), g);
  }
  var RMesh_ = R;
  // v377: ตาหลับพริ้ม — เส้นด้ายโค้งลงกับขนตาสามเส้น (หมวกสัตว์ทุกใบใช้แทนตาโต)
  function ccs377Nap(R, size, side = 1, col = 0x2a2424, cv = .42) {
    const g = new J(), s = R * Math.max(.080, size), m = ccs327M("nap" + col, { color: col, roughness: .75 }), z = (x) => R * .012 - x * x * cv / R;
    const y = (x) => -s * .50 * (1 - (x / s) ** 2) + s * .12, pt = []; for (let k = 0; k <= 10; k++) { const x = (k / 5 - 1) * s; pt.push(new H(x, y(x), z(x))); }
    g.add(new RMesh_(new Yi(new Xi(pt), 20, R * .0145, 7, !1), m)); const cap = ccs323Geo("napCap", () => ccs327Sph(1, 8, 6)); for (const k of [0, 10]) { const c = new RMesh_(cap, m); c.scale.setScalar(R * .0145); c.position.copy(pt[k]); g.add(c); }
    for (const [f, l, a] of [[.98, .42, .30], [.66, .44, -.25], [.28, .38, -.85]]) { const x = side * f * s, p = new H(x, y(x), z(x)), q = new H(x + side * Math.cos(a) * s * l, p.y + Math.sin(a) * s * l, 0); q.z = z(q.x) + R * .010; const o = new RMesh_(new Yi(new Xi([p, p.clone().lerp(q, .5).add(new H(0, -s * .04, R * .004)), q]), 5, R * .0085, 5, !1), m); g.add(o); }
    return g;
  }
  // ฮู้ดตุ๊กตาสัตว์: โดมคลุมหัวเว้นช่องหน้า + ขอบช่องหน้าพองนุ่ม (สีขอบแยกได้)
  function ccs327AnimalHood(i, n, col, rimCol, o = {}) {
    let g = new J(), lo = ccs323Lo(), R = 0.4 * ccs323Sc(i), gap = o.gap ?? 1.5, th = o.th ?? Math.PI * 0.8,
      m = ccs327Plush(col, o.sh), mi = ccs327Plush(o.lin ?? rimCol),
      geo = ccs323Geo("ah7" + lo + gap + th, () => ccs327HoodGeo(lo, 1, gap, th)),
      out = new RMesh_(geo, m), inn = new RMesh_(geo, mi);
    (out.scale.setScalar(R), inn.scale.setScalar(R * 0.965), (inn.material = mi), g.add(out, inn));
    let pts = ccs327OvalRim(CCS_FACE_OP, th, R * 1.01);
    let rim = new RMesh_(new Yi(new Xi(pts, !0, "centripetal"), 64, R * (o.rimW ?? 0.045), 10, !0), ccs327Plush(rimCol));
    g.add(rim);
    g.userData.R = R;
    return g;
  }
  function ccs327Place(i, n, g, up, fwd, tilt) {
    (g.position.copy(ccs323HeadAt(i, n, up ?? 0, fwd ?? -0.04)), (g.rotation.x = tilt ?? -0.18));
    return g;
  }
  // จุดบนโดมหัว (ทิศมุม phi รอบแกน y: 0=หน้า, +=ขวาของน้อง · theta จากยอด)
  function ccs327On(R, phi, theta, k) {
    return new H(Math.sin(phi) * Math.sin(theta), Math.cos(theta), Math.cos(phi) * Math.sin(theta)).multiplyScalar(R * (k ?? 1));
  }
  // หมวกกันน็อก/หมวกหนัง: เปลือกโดมคลุมหัว ลงข้างแก้ม เว้นหน้า
  function ccs327Shell(i, mat, o = {}) {
    let lo = ccs323Lo(), R = 0.4 * ccs323Sc(i) * (o.k ?? 1.03), gap = o.gap ?? 1.9, th = o.th ?? Math.PI * 0.8,
      op = o.op ?? [0.78, 0.76, -0.1], geo = ccs323Geo("sh7" + lo + op.join() + th, () => ccs327OvalGeo(lo, op, th, 0)),
      g = new J(), s = new RMesh_(geo, mat);
    (s.scale.set(R, R * (o.sy ?? 0.98), R * 1.04), g.add(s));
    let pts = ccs327OvalRim(op, th, R, o.sy ?? 0.98, 1.04);
    let edge = new RMesh_(new Yi(new Xi(pts, !0, "centripetal"), 64, R * (o.ew ?? 0.04), 8, !0), o.edge ?? mat);
    g.add(edge);
    return ((g.userData.R = R), g);
  }
  function ccs327Strap(R, mat, w, low) {   // สายรัดคาง · low = [ข้าง, ใต้คาง] ในกรอบของหมวก (v340: หมวกที่เอียงมาก ส่งจุดใต้คางเอง)
    let [a, b] = low ?? [[0.45, -0.62, 0.25], [0, -0.72, 0.32]],
      pts = [ccs327On(R, -1.45, 1.75), new H(-R * a[0], R * a[1], R * a[2]), new H(R * b[0], R * b[1], R * b[2]), new H(R * a[0], R * a[1], R * a[2]), ccs327On(R, 1.45, 1.75)];
    return new RMesh_(new Yi(new Xi(pts), 24, R * (w ?? 0.025), 6, !1), mat);
  }
  // แว่นนักบิน: กรอบทองเหลือง 2 เลนส์ สะพานหนัง สายรัดรอบหัว
  function ccs327Goggles(R, lensCol, frame) {
    let g = new J(), fm = frame ?? ccs327Brass(), gm = ccs327Glass(lensCol ?? 6987720), lm = ccs327Leather(4337692);
    for (let s2 of [-1, 1]) {
      let c = new J();
      let rim = new RMesh_(ccs323Geo("gogRim", () => new vt(1, 0.2, 10, 28)), fm);
      rim.scale.setScalar(R * 0.17);
      let cup = new RMesh_(ccs323Geo("gogCup", () => new re(1, 0.92, 0.6, 24, 1, !0)), lm);
      (cup.scale.set(R * 0.17, R * 0.17, R * 0.17), (cup.rotation.x = Math.PI / 2), (cup.position.z = -R * 0.05));
      let lens = new RMesh_(ccs323Geo("gogLens", () => ccs327Sph(1, 18, 10, 0, Math.PI * 2, 0, Math.PI * 0.35)), gm);
      (lens.scale.set(R * 0.17, R * 0.17, R * 0.08), (lens.rotation.x = Math.PI / 2), (lens.position.z = R * 0.005));
      (c.add(rim, cup, lens), c.position.set(s2 * R * 0.21, 0, 0), (c.rotation.y = s2 * 0.18), g.add(c));
    }
    let br = new RMesh_(ccs323Geo("gogBr", () => new re(1, 1, 1, 8)), lm);
    (br.scale.set(R * 0.03, R * 0.1, R * 0.03), (br.rotation.z = Math.PI / 2), g.add(br));
    return g;
  }
  // ---------- หมวกแต่ละแบบ ----------
  var CCS_HAT327 = {
    // กบหมวกบักเก็ต: ผ้าสักหลาดเขียว ทรงกลมปีกลาด ตากบโตบนยอด ปากยิ้ม แก้มชมพู เชือกคาง
    Hat_44(i, n) {
      let R = 0.4 * ccs323Sc(i), g = new J(), m = ccs327Plush(8964942), lo = ccs323Lo();
      let crown = new RMesh_(ccs323Geo("frogCr" + lo, () => ccs327Lathe([[0.0, 0.62], [0.42, 0.6], [0.66, 0.5], [0.8, 0.3], [0.86, 0.08], [0.9, 0.0], [1.1, -0.1], [1.15, -0.14], [1.12, -0.16], [0.9, -0.05], [0.84, 0.0]], lo ? 28 : 48)), m);
      (crown.scale.setScalar(R), (crown.material.side = Ke), g.add(crown));
      let st = new RMesh_(ccs323Geo("frogSt", () => new vt(1, 0.012, 6, 48)), ccs327M("frogSt", { color: 5733413, roughness: 0.9 }));
      ((st.rotation.x = Math.PI / 2), st.scale.setScalar(R * 1.0), (st.position.y = -R * 0.115), g.add(st));
      for (let s2 of [-1, 1]) {
        let bump = new RMesh_(ccs323Geo("frogB", () => ccs327Sph(1, 20, 14)), m);
        (bump.scale.setScalar(R * 0.24), bump.position.set(s2 * R * 0.34, R * 0.62, R * 0.28), g.add(bump));
        let e2 = ccs377Nap(R, 0.12, s2);
        (e2.position.set(s2 * R * 0.36, R * 0.7, R * 0.43), g.add(e2));
        let ck = new RMesh_(ccs323Geo("frogCk", () => ccs327Sph(1, 12, 8)), ccs327Plush(16099242));
        (ck.scale.set(R * 0.1, R * 0.06, R * 0.03), ck.position.set(s2 * R * 0.5, R * 0.3, R * 0.66), (ck.rotation.y = s2 * 0.6), g.add(ck));
      }
      let mo = new RMesh_(new Yi(new Xi([new H(-R * 0.22, R * 0.36, R * 0.72), new H(0, R * 0.28, R * 0.8), new H(R * 0.22, R * 0.36, R * 0.72)]), 16, R * 0.012, 6), ccs327M("frogMo", { color: 2763306, roughness: 0.7 }));
      g.add(mo);
      g.add(ccs327Strap(R * 1.05, ccs327M("frogCord", { color: 4683302, roughness: 0.85 }), 0.016));
      return ccs327Place(i, n, g, 0.18, -0.06, -0.42);
    },
    // นักบินโบราณ: หมวกหนังน้ำตาลเย็บเป็นแผง ที่ปิดหูห้อย สายคาง แว่นทองเหลืองบนหน้าผาก
    Hat_52(i, n) {
      let lm = ccs327Leather(7027242), g = ccs327Shell(i, lm, { gap: 1.7, th: Math.PI * 0.8, ew: 0.035, edge: ccs327Plush(13940365) }), R = g.userData.R;
      for (let k = 0; k < 4; k++) {   // ตะเข็บแผงหนัง
        let a = -0.75 + k * 0.5, pts = [];
        for (let t2 = 0.05; t2 <= 1.6; t2 += 0.1) pts.push(ccs327On(R, a + Math.PI, t2, 1.005));
        g.add(new RMesh_(new Yi(new Xi(pts), 20, R * 0.008, 4, !1), ccs327Leather(4864537)));
      }
      for (let s2 of [-1, 1]) {   // ที่ปิดหูบุขนแกะ
        let fl = new RMesh_(ccs323Geo("avFlap", () => ccs327Sph(1, 18, 12)), lm);
        (fl.scale.set(R * 0.07, R * 0.24, R * 0.2), fl.position.set(s2 * R * 0.97, -R * 0.42, R * 0.18), g.add(fl));
        let fu = new RMesh_(ccs323Geo("avFur", () => ccs327Sph(1, 14, 10)), ccs327Plush(15462079));
        (fu.scale.set(R * 0.04, R * 0.22, R * 0.18), fu.position.set(s2 * R * 0.93, -R * 0.42, R * 0.19), g.add(fu));
      }
      g.add(ccs327Strap(R, ccs327Leather(4864537), 0.028));
      let gg = ccs327Goggles(R, 9349068);
      (gg.position.copy(ccs327On(R, 0, 0.7, 1.06)), gg.lookAt(gg.position.clone().multiplyScalar(2)), g.add(gg));
      // สายแว่นแนบไปกับหมวก (ไม่ทำเป็นห่วงลอย)
      return ccs327Place(i, n, g, 0.04, -0.02, -0.3);
    },
    // หมวกขนนกน้ำเงิน: หมวกบักเก็ตกำมะหยี่น้ำเงิน ขนนกเป็นเส้น ๆ ปักบนยอด ตาโปน
    Hat_45(i, n) {
      let R = 0.4 * ccs323Sc(i), g = new J(), lo = ccs323Lo(), m = ccs327Plush(2902220, 9091583);
      let cr = new RMesh_(ccs323Geo("fthCr" + lo, () => ccs327Lathe([[0, 0.55], [0.5, 0.52], [0.76, 0.36], [0.84, 0.06], [0.95, -0.02], [0.97, -0.05], [0.84, 0.0]], lo ? 28 : 44)), m);
      (cr.scale.setScalar(R), g.add(cr));
      let ft = ccs327Tex("feather", 64, 256, (c, w, h) => {
        c.clearRect(0, 0, w, h);
        let gr = c.createLinearGradient(0, h, 0, 0);
        (gr.addColorStop(0, "#1a2a9a"), gr.addColorStop(0.6, "#3b55e6"), gr.addColorStop(1, "#7fd0ff"));
        c.fillStyle = gr;
        for (let y = 8; y < h; y += 3) { let hw = Math.sin((y / h) * Math.PI) * w * 0.46; c.fillRect(w / 2 - hw, y, hw * 2, 2); }
        c.fillStyle = "#e8f2ff"; c.fillRect(w / 2 - 1, 6, 2, h - 6);
      });
      let fm = ccs327M("feath", { map: ft, transparent: !0, alphaTest: 0.25, side: Ke, roughness: 0.6 });
      for (let k = 0; k < 7; k++) {
        let a = -0.9 + k * 0.3, f = new RMesh_(ccs323Geo("fthP", () => { let q = new Te(1, 1, 1, 6); q.translate(0, 0.5, 0); let P = q.attributes.position; for (let j = 0; j < P.count; j++) P.setZ(j, Math.pow(P.getY(j), 2) * 0.35); return (q.computeVertexNormals(), q); }), fm);
        (f.scale.set(R * 0.2, R * (0.62 + 0.12 * Math.cos(k)), R * 0.6), f.position.set(Math.sin(a) * R * 0.2, R * 0.46, -R * 0.05 + Math.cos(a) * R * 0.05), (f.rotation.z = -a * 0.9), (f.rotation.x = -0.35), g.add(f));
      }
      for (let s2 of [-1, 1]) { let e2 = ccs327Eye(R, 16645626, 1118481, 0.13); e2.position.set(s2 * R * 0.3, R * 0.42, R * 0.52); g.add(e2); }
      return ccs327Place(i, n, g, 0.2, -0.07, -0.4);
    },
    // ฟักทองแกะสลัก: ลูกกลมมีพู ผิวไล่สี หน้าแกะเรืองแสง ขั้วเขียวโค้ง ใบและเถาม้วน
    Hat_53(i, n) {
      let R = 0.4 * ccs323Sc(i), g = new J(), lo = ccs323Lo();
      let tex = ccs327Tex("pumpk", 512, 256, (c, w, h) => {
        let gr = c.createLinearGradient(0, 0, 0, h);
        (gr.addColorStop(0, "#c0480c"), gr.addColorStop(0.45, "#f07a1a"), gr.addColorStop(1, "#b9440e"));
        c.fillStyle = gr; c.fillRect(0, 0, w, h);
        for (let k = 0; k < 10; k++) { let x = (k / 10) * w; let g2 = c.createLinearGradient(x, 0, x + w / 10, 0); g2.addColorStop(0, "rgba(90,25,0,.35)"); g2.addColorStop(0.5, "rgba(255,190,90,.12)"); g2.addColorStop(1, "rgba(90,25,0,.35)"); c.fillStyle = g2; c.fillRect(x, 0, w / 10, h); }
      });
      let face = ccs327Tex("pumpkF", 512, 256, (c, w, h) => {   // ชั้นหน้าแกะ: สีดำ = ไม่มี · เหลืองส้ม = แสงเทียนข้างใน
        c.fillStyle = "#000"; c.fillRect(0, 0, w, h);
        let cx = w * 0.25, gl = "#ffcf4a";
        c.fillStyle = gl;
        for (let s2 of [-1, 1]) { c.beginPath(); c.moveTo(cx + s2 * 40, h * 0.26); c.lineTo(cx + s2 * 70, h * 0.42); c.lineTo(cx + s2 * 14, h * 0.42); c.closePath(); c.fill(); }
        c.beginPath(); c.moveTo(cx, h * 0.44); c.lineTo(cx + 11, h * 0.52); c.lineTo(cx - 11, h * 0.52); c.fill();
        c.beginPath(); c.moveTo(cx - 84, h * 0.54);
        for (let k = 0; k <= 8; k++) c.lineTo(cx - 84 + k * 21, h * 0.54 + (1 - Math.pow((k - 4) / 4, 2)) * 26 + (k % 2 ? 7 : 0));
        for (let k = 8; k >= 0; k--) c.lineTo(cx - 84 + k * 21, h * 0.6 + (1 - Math.pow((k - 4) / 4, 2)) * 40 - (k % 2 ? 0 : 7));
        c.fill();
      });
      let geo = ccs323Geo("pumpG" + lo, () => {
        let q = ccs327Sph(1, lo ? 40 : 64, lo ? 24 : 36), P = q.attributes.position, v = new H();
        for (let k = 0; k < P.count; k++) {
          v.fromBufferAttribute(P, k);
          let a = Math.atan2(v.z, v.x), rib = 1 - 0.07 * Math.pow(Math.abs(Math.cos(a * 5)), 0.6) * Math.sqrt(Math.max(0, 1 - v.y * v.y));
          (v.x *= rib), (v.z *= rib), (v.y *= 0.82 - 0.06 * (1 - Math.abs(v.y)));
          v.y < -0.75 && (v.y = -0.75 + (v.y + 0.75) * 0.3);
          P.setXYZ(k, v.x, v.y, v.z);
        }
        return (q.computeVertexNormals(), q);
      });
      let pk = new RMesh_(geo, ccs327M("pump", { map: tex, roughness: 0.55, emissiveMap: face, emissive: 16760384, emissiveIntensity: 1.4, clearcoat: 0.3, clearcoatRoughness: 0.4 }, 1));
      (pk.scale.set(R * 0.95, R * 0.95, R * 0.95), (pk.position.y = R * 0.32), g.add(pk));
      let stem = new RMesh_(new Yi(new Xi([new H(0, R * 0.98, 0), new H(R * 0.04, R * 1.14, 0), new H(R * 0.12, R * 1.24, -R * 0.03)]), 12, R * 0.06, 8, !1), ccs327M("pStem", { color: 5916458, roughness: 0.85 }));
      g.add(stem);
      let vine = [];
      for (let k = 0; k < 18; k++) { let a = k * 0.6; vine.push(new H(Math.cos(a) * R * (0.12 + k * 0.006), R * (1.0 + k * 0.006), Math.sin(a) * R * (0.12 + k * 0.006))); }
      g.add(new RMesh_(new Yi(new Xi(vine), 60, R * 0.012, 5, !1), ccs327M("pVine", { color: 6127915, roughness: 0.7 })));
      let leaf = new RMesh_(ccs323Geo("pLeaf", () => { let q = ccs327Sph(1, 14, 8); q.scale(1, 0.12, 0.7); return q; }), ccs327M("pLeafM", { color: 4363570, roughness: 0.6, side: Ke }));
      (leaf.scale.setScalar(R * 0.22), leaf.position.set(-R * 0.18, R * 1.06, R * 0.05), (leaf.rotation.z = 0.4), g.add(leaf));
      return ccs327Place(i, n, g, 0.12, -0.03, -0.12);
    },
    // ใบไม้ต้นอ่อน: หมวกแก๊ปผ้าทวีดน้ำตาล 8 แผงมีกระดุมยอด ปีกหน้าโค้ง ต้นอ่อน 2 ใบงอกจากยอด
    Hat_46(i, n) {
      let R = 0.4 * ccs323Sc(i), g = new J(), lo = ccs323Lo(),
        tw = ccs327Tex("tweed", 128, 128, (c, w, h) => { c.fillStyle = "#8a6440"; c.fillRect(0, 0, w, h); for (let k = 0; k < 900; k++) { c.fillStyle = ["#6e4d2e", "#a47a50", "#5c3f24", "#b88d60"][k % 4]; c.fillRect(Math.random() * w, Math.random() * h, 3, 1); } }, [4, 4]),
        m = ccs327M("tweedM", { map: tw, roughness: 0.95, sheen: 0.6, sheenColor: new ae(10514524), sheenRoughness: 0.7, normalMap: ccs327FeltN(), normalScale: new me(0.4, 0.4) }, 1);
      let cr = new RMesh_(ccs323Geo("capCr" + lo, () => { let q = ccs327Sph(1, lo ? 32 : 48, 16, 0, Math.PI * 2, 0, Math.PI * 0.5); q.scale(0.98, 0.74, 1.02); let P = q.attributes.position; for (let k = 0; k < P.count; k++) { let z = P.getZ(k); z > 0 && P.setY(k, P.getY(k) - z * 0.12); } return (q.computeVertexNormals(), q); }), m);
      (cr.scale.setScalar(R * 0.86), (cr.position.y = R * 0.1), g.add(cr));
      let btn = new RMesh_(ccs323Geo("capBtn", () => ccs327Sph(1, 12, 8)), m);
      (btn.scale.set(R * 0.08, R * 0.04, R * 0.08), (btn.position.y = R * 0.82), g.add(btn));
      let vis = new RMesh_(ccs323Geo("capVis" + lo, () => { let q = new re(1, 1, 0.04, 28, 1, !1, -1.05, 2.1); q.scale(1, 1, 0.62); return q; }), m);
      (vis.scale.set(R * 0.6, R, R * 0.6), vis.position.set(0, R * 0.12, R * 0.62), (vis.rotation.x = 0.18), g.add(vis));
      let sm = ccs327M("sprS", { color: 7385646, roughness: 0.6 }), lm = ccs327M("sprL", { color: 7329079, roughness: 0.5, side: Ke, clearcoat: 0.4 }, 1);
      g.add(new RMesh_(new Yi(new Xi([new H(0, R * 0.82, 0), new H(R * 0.02, R * 0.96, 0), new H(-R * 0.01, R * 1.08, 0)]), 10, R * 0.022, 6, !1), sm));
      for (let s2 of [-1, 1]) {
        let lf = new RMesh_(ccs323Geo("sprLf", () => { let q = ccs327Sph(1, 16, 10); q.scale(1, 0.1, 0.55); q.translate(1, 0, 0); return q; }), lm);
        (lf.scale.setScalar(R * 0.17), lf.position.set(0, R * 1.08, 0), (lf.rotation.y = s2 > 0 ? 0 : Math.PI), (lf.rotation.z = 0.45), g.add(lf));
        let vn = new RMesh_(new Yi(new Xi([new H(0, R * 1.08, 0), new H(s2 * R * 0.18, R * 1.16, 0), new H(s2 * R * 0.32, R * 1.23, 0)]), 8, R * 0.004, 3, !1), ccs327M("sprV", { color: 10474855, roughness: 0.6 }));
        g.add(vn);
      }
      return ccs327Place(i, n, g, 0.04, -0.03, -0.16);
    },
    // กล่องกระดาษลัง: ลังน้ำตาลลอนลูกฟูก ฝาพับเปิด เทปกาว ฉลากพัสดุ ช่องหน้าเจาะ
    Hat_54(i, n) {
      let R = 0.4 * ccs323Sc(i), g = new J(),
        cb = ccs327Tex("card", 256, 256, (c, w, h) => {
          c.fillStyle = "#b8895a"; c.fillRect(0, 0, w, h);
          for (let k = 0; k < 2500; k++) { c.fillStyle = `rgba(${90 + Math.random() * 60},${60 + Math.random() * 40},${30},.12)`; c.fillRect(Math.random() * w, Math.random() * h, 2, 2); }
          c.fillStyle = "rgba(255,240,210,.18)"; for (let y = 0; y < h; y += 9) c.fillRect(0, y, w, 2);
        }),
        lab = ccs327Tex("cardL", 256, 256, (c, w, h) => {
          c.drawImage(cb.image, 0, 0);
          c.fillStyle = "rgba(205,170,120,.85)"; c.fillRect(0, h * 0.44, w, h * 0.12);   // เทปกาว
          c.fillStyle = "#f6f1e4"; c.fillRect(w * 0.08, h * 0.08, w * 0.34, h * 0.24);
          c.fillStyle = "#222"; for (let k = 0; k < 9; k++) c.fillRect(w * 0.11 + k * 8, h * 0.11, k % 3 ? 3 : 5, h * 0.09);
          c.fillRect(w * 0.11, h * 0.23, w * 0.25, 3); c.fillRect(w * 0.11, h * 0.27, w * 0.18, 3);
          c.strokeStyle = "#3a2a1a"; c.lineWidth = 5;
          for (let s2 of [0, 1]) { let x = w * (0.66 + s2 * 0.14); c.beginPath(); c.moveTo(x, h * 0.3); c.lineTo(x, h * 0.12); c.moveTo(x - 10, h * 0.2); c.lineTo(x, h * 0.1); c.lineTo(x + 10, h * 0.2); c.stroke(); }
          c.fillStyle = "#3a2a1a"; c.beginPath(); c.moveTo(w * 0.62, h * 0.82); c.lineTo(w * 0.7, h * 0.66); c.lineTo(w * 0.78, h * 0.82); c.fill();
        }),
        m = ccs327M("cardM", { map: cb, roughness: 0.95 }), ml = ccs327M("cardLM", { map: lab, roughness: 0.95 }),
        W = R * 1.0, Hh = R * 1.15, T = R * 0.03, y0 = -R * 0.12,
        wall = (w2, h2, x, y, z, ry, mat) => { let b = new RMesh_(new ee(w2, h2, T), mat); return (b.position.set(x, y, z), (b.rotation.y = ry), g.add(b), b); };
      wall(W * 2, Hh, 0, y0 + Hh / 2, -W, 0, ml);
      wall(W * 2, Hh, -W, y0 + Hh / 2, 0, Math.PI / 2, m);
      wall(W * 2, Hh, W, y0 + Hh / 2, 0, Math.PI / 2, ml);
      // หน้า: เจาะช่องเห็นหน้าน้อง
      wall(W * 2, Hh * 0.16, 0, y0 + Hh * 0.92, W, 0, m);
      wall(W * 0.4, Hh * 0.84, -W * 0.8, y0 + Hh * 0.42, W, 0, m);
      wall(W * 0.4, Hh * 0.84, W * 0.8, y0 + Hh * 0.42, W, 0, m);
      let top = new RMesh_(new ee(W * 2, T, W * 2), ml);
      (top.position.y = y0 + Hh, g.add(top));
      for (let [x, z, ry, rz] of [[0, W, 0, 1], [0, -W, Math.PI, 1], [W, 0, -Math.PI / 2, 1], [-W, 0, Math.PI / 2, 1]]) {   // ฝาพับเปิดอ้า
        let p = new J(), f = new RMesh_(new ee(W * (x ? 1.9 : 1.96), T, W * 0.55), m);
        (f.position.z = W * 0.27, p.add(f), p.position.set(x, y0 + Hh, z), (p.rotation.y = ry), (p.rotation.x = -0.55 - 0.15 * Math.abs(x) / W), g.add(p));
      }
      return ccs327Place(i, n, g, -0.02, -0.04, -0.12);
    },
    // จิ้งจอก: ฮู้ดส้มขอบหน้าขาวครีม หูตั้งปลายดำในหูครีม จมูกแหลมบนหน้าผาก ตาโต
    Hat_47(i, n) {
      let g = ccs327AnimalHood(i, n, 15288877, 16315095), R = g.userData.R;
      for (let s2 of [-1, 1]) {
        let ear = new J(), o = new RMesh_(ccs323Geo("foxEar", () => { let q = new yt(1, 1.6, 24, 1); q.scale(1, 1, 0.45); return q; }), ccs327Plush(15288877)),
          tip = new RMesh_(ccs323Geo("foxTip", () => { let q = new yt(1, 1, 18); q.scale(1, 1, 0.47); q.translate(0, 0.3, 0); return q; }), ccs327Plush(2697510)),
          inn = new RMesh_(ccs323Geo("foxIn", () => { let q = new yt(0.62, 1.1, 18); q.scale(1, 1, 0.3); return q; }), ccs327Plush(16312792));
        (tip.scale.setScalar(0.56), (tip.position.y = 0.55), (inn.position.set(0, -0.12, 0.2)), ear.add(o, tip, inn));
        (ear.scale.setScalar(R * 0.34), ear.position.copy(ccs327On(R, s2 * 0.62, 0.55, 1.16)), (ear.rotation.z = -s2 * 0.42), (ear.rotation.x = -0.15), g.add(ear));
      }
      let sn = new RMesh_(ccs323Geo("foxSn", () => { let q = ccs327Sph(1, 22, 14); q.scale(0.7, 0.45, 1); return q; }), ccs327Plush(16315095));
      (sn.scale.setScalar(R * 0.3), sn.position.copy(ccs327On(R, 0, 0.62, 1.0)), (sn.rotation.x = 0.35), g.add(sn));
      let ns = new RMesh_(ccs323Geo("e7p", () => ccs327Sph(1, 16, 12)), ccs327Gloss(1118481));
      (ns.scale.set(R * 0.07, R * 0.05, R * 0.06), ns.position.copy(ccs327On(R, 0, 0.86, 1.22)), g.add(ns));
      for (let s2 of [-1, 1]) { let e2 = ccs327Eye(R, 16645626, 1118481, 0.11); e2.position.copy(ccs327On(R, s2 * 0.42, 0.42, 1.02)); e2.lookAt(e2.position.clone().multiplyScalar(2)); g.add(e2); }
      return ccs327Place(i, n, g, 0, 0.0, -0.2);
    },
    // ฉลาม: ฮู้ดฟ้าท้องขาว ปากฉลามรอบหน้าเหงือกแดง ฟันขาวแหลมสองแถว ครีบหลัง เหงือกข้าง ตาดำ
    Hat_55(i, n) {
      let g = ccs327AnimalHood(i, n, 4752084, 14175803, { rimW: 0.05, lin: 14175803 }), R = g.userData.R, tm = ccs327Gloss(16777210, 0.6);
      let rp = ccs327OvalRim(CCS_FACE_OP, Math.PI * 0.8, R * 1.0);
      for (let k = 2; k < rp.length - 2; k += 2) {   // ฟันเรียงรอบปากฉลาม ชี้เข้าหาหน้า
        let p0 = rp[k], t = new RMesh_(ccs323Geo("shTooth", () => { let q = new yt(1, 1, 4); q.scale(1, 1, 0.5); return q; }), tm),
          c0 = new H(0, -0.12 * R, 0.8 * R), dir = c0.clone().sub(p0).setZ(0).normalize();
        (t.scale.set(R * 0.045, R * 0.1, R * 0.045), t.position.copy(p0).addScaledVector(dir, R * 0.06), t.quaternion.setFromUnitVectors(new H(0, 1, 0), dir), g.add(t));
      }
      let fin = new RMesh_(ccs323Geo("shFin", () => { let q = new yt(1, 1.6, 20); q.scale(0.28, 1, 1); q.translate(0, 0.8, -0.2); return q; }), ccs327Plush(4752084));
      (fin.scale.setScalar(R * 0.32), fin.position.copy(ccs327On(R, Math.PI, 0.35, 0.9)), (fin.rotation.x = -0.5), g.add(fin));
      for (let s2 of [-1, 1]) {
        let e2 = ccs377Nap(R, 0.10, s2);
        (e2.position.copy(ccs327On(R, s2 * 0.95, 0.75, 1.0)), e2.lookAt(e2.position.clone().multiplyScalar(2)), g.add(e2));
        for (let k = 0; k < 3; k++) {
          let gl = new RMesh_(ccs323Geo("shGill", () => new vt(1, 0.08, 4, 16, Math.PI * 0.7)), ccs327Plush(3229091));
          (gl.scale.setScalar(R * 0.12), gl.position.copy(ccs327On(R, s2 * (1.75 + k * 0.16), 1.25, 1.01)), gl.lookAt(gl.position.clone().multiplyScalar(2)), g.add(gl));
        }
      }
      return ccs327Place(i, n, g, 0, 0.0, -0.2);
    },
    // ไก่ (Hat_48): ใช้หัวไก่โมเดลเดิมตามที่ขอ
    // สตีมพังก์: หมวกหนังน้ำตาลเข้ม หมุดทองเหลือง แว่นสามชั้นมีเฟือง ที่ปิดหู
    Hat_56(i, n) {
      let lm = ccs327Leather(5126689), g = ccs327Shell(i, lm, { gap: 1.75, th: Math.PI * 0.8, ew: 0.045, edge: ccs327Leather(3418644) }), R = g.userData.R, br = ccs327Brass();
      for (let k = 0; k < 14; k++) {   // หมุดรอบขอบ
        let a = Math.PI * 0.55 + (k / 13) * Math.PI * 0.9 * 2 - Math.PI * 0.9, r2 = new RMesh_(ccs323Geo("rivet", () => ccs327Sph(1, 8, 6, 0, Math.PI * 2, 0, Math.PI / 2)), br);
        (r2.scale.setScalar(R * 0.035), r2.position.copy(ccs327On(R, a + Math.PI, 1.38, 1.01)), r2.lookAt(r2.position.clone().multiplyScalar(2)), r2.rotateX(Math.PI / 2), g.add(r2));
      }
      for (let s2 of [-1, 1]) {
        let fl = new RMesh_(ccs323Geo("avFlap", () => ccs327Sph(1, 18, 12)), lm);
        (fl.scale.set(R * 0.07, R * 0.24, R * 0.2), fl.position.set(s2 * R * 0.97, -R * 0.4, R * 0.16), g.add(fl));
        let gear = new J(), ring = new RMesh_(ccs323Geo("gearR", () => new vt(1, 0.18, 6, 24)), br);
        gear.add(ring);
        for (let k = 0; k < 10; k++) { let tth = new RMesh_(ccs323Geo("gearT", () => new ee(0.3, 0.3, 0.25)), br); tth.position.set(Math.cos((k / 10) * 6.283) * 1.2, Math.sin((k / 10) * 6.283) * 1.2, 0); tth.rotation.z = (k / 10) * 6.283; gear.add(tth); }
        (gear.scale.setScalar(R * 0.08), gear.position.set(s2 * R * 1.05, -R * 0.36, R * 0.16), (gear.rotation.y = Math.PI / 2), g.add(gear));
      }
      let gg = ccs327Goggles(R, 15240279);
      for (let s2 of [-1, 1]) { let ex = new RMesh_(ccs323Geo("gogRim", () => new vt(1, 0.2, 10, 28)), br); ex.scale.setScalar(R * 0.1); ex.position.set(s2 * R * 0.21, 0, R * 0.06); gg.add(ex); }
      (gg.position.copy(ccs327On(R, 0, 0.7, 1.06)), gg.lookAt(gg.position.clone().multiplyScalar(2)), g.add(gg));
      // สายแว่นแนบไปกับหมวก (ไม่ทำเป็นห่วงลอย)
      return ccs327Place(i, n, g, 0.04, -0.02, -0.3);
    },
    // โคอาล่า: ฮู้ดเทาขนนุ่ม หูกลมใหญ่ขนขาวฟู จมูกดำมันใหญ่ ตาเล็ก
    Hat_49(i, n) {
      let g = ccs327AnimalHood(i, n, 10528170, 14540253, { sh: 15658734 }), R = g.userData.R;
      for (let s2 of [-1, 1]) {
        let e = new RMesh_(ccs323Geo("koEar", () => { let q = ccs327Sph(1, 22, 14); q.scale(1, 1, 0.42); return q; }), ccs327Plush(10528170, 15658734));
        (e.scale.setScalar(R * 0.34), e.position.copy(ccs327On(R, s2 * 0.95, 0.5, 1.0)), (e.rotation.y = s2 * 0.9), g.add(e));
        let fz = new RMesh_(ccs323Geo("koFz", () => { let q = ccs327Sph(1, 18, 12); q.scale(1, 1, 0.4); return q; }), ccs327Plush(16250871));
        (fz.scale.setScalar(R * 0.22), fz.position.copy(e.position).add(new H(s2 * -R * 0.03, 0, R * 0.09)), (fz.rotation.y = s2 * 0.9), g.add(fz));
        let e2 = ccs327Eye(R, 1118481, 1118481, 0.06); e2.position.copy(ccs327On(R, s2 * 0.3, 0.62, 1.02)); e2.lookAt(e2.position.clone().multiplyScalar(2)); g.add(e2);
      }
      let ns = new RMesh_(ccs323Geo("koNs", () => { let q = ccs327Sph(1, 18, 12); q.scale(0.8, 1, 0.6); return q; }), ccs327Gloss(2302755, 0.7));
      (ns.scale.setScalar(R * 0.15), ns.position.copy(ccs327On(R, 0, 0.8, 1.06)), g.add(ns));
      return ccs327Place(i, n, g, 0, 0.0, -0.2);
    },
    // หมวกกันน็อกจักรยาน: เปลือกโดมเคลือบเงาฟ้า ช่องระบายอากาศเจาะทะลุ ลายกราฟิกขาวดำ สายคาง ปีกบังแดด
    Hat_57(i, n) {
      let R = 0.4 * ccs323Sc(i), lo = ccs323Lo(), g = new J(),
        tex = ccs327Tex("bike", 512, 256, (c, w, h) => {
          c.fillStyle = "#1f6fd1"; c.fillRect(0, 0, w, h);
          c.fillStyle = "#f4f7fb"; for (let k = 0; k < 6; k++) { c.beginPath(); let x = k * w / 6 + 20; c.moveTo(x, 0); c.lineTo(x + 26, 0); c.lineTo(x + 60, h); c.lineTo(x + 30, h); c.fill(); }
          c.fillStyle = "#14243b"; c.fillRect(0, h * 0.86, w, h * 0.14);
        }),
        vent = ccs327Tex("bikeV", 512, 256, (c, w, h) => {   // alpha: ช่องระบายอากาศ
          c.fillStyle = "#fff"; c.fillRect(0, 0, w, h);
          c.fillStyle = "#000";
          for (let k = 0; k < 8; k++) for (let r2 = 0; r2 < 2; r2++) { let x = (k + 0.5) * w / 8, y = h * (0.18 + r2 * 0.28); c.beginPath(); c.ellipse(x, y, 11, 26, 0, 0, Math.PI * 2); c.fill(); }
        }),
        m = ccs327M("bikeM", { map: tex, alphaMap: vent, alphaTest: 0.5, side: Ke, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.05 }, 1),
        sh = new RMesh_(ccs323Geo("bikeS" + lo, () => { let q = ccs327Sph(1, lo ? 32 : 56, lo ? 16 : 26, 0, Math.PI * 2, 0, Math.PI * 0.47); q.scale(1.05, 0.82, 1.18); let P = q.attributes.position; for (let k = 0; k < P.count; k++) { let z = P.getZ(k); z < 0 && P.setZ(k, z * 1.12 - Math.pow(Math.max(0, P.getY(k)), 2) * 0.08); } return (q.computeVertexNormals(), q); }), m);
      (sh.scale.setScalar(R * 1.02), g.add(sh));
      let liner = new RMesh_(ccs323Geo("bikeL" + lo, () => { let q = ccs327Sph(1, lo ? 28 : 44, 14, 0, Math.PI * 2, 0, Math.PI * 0.47); q.scale(1.0, 0.78, 1.13); return q; }), ccs327M("bikeLn", { color: 2236962, roughness: 0.9, side: Ke }));
      (liner.scale.setScalar(R * 1.0), g.add(liner));
      let visor = new RMesh_(ccs323Geo("bikeVi", () => { let q = new re(1, 1, 0.05, 24, 1, !1, -0.8, 1.6); q.scale(1, 1, 0.45); return q; }), ccs327Gloss(1316379));
      (visor.scale.set(R * 0.85, R, R * 0.9), visor.position.set(0, R * 0.04, R * 0.95), (visor.rotation.x = 0.25), g.add(visor));
      g.add(ccs327Strap(R, ccs327M("bikeSt", { color: 1316379, roughness: 0.7 }), 0.02));
      return ccs327Place(i, n, g, 0.06, -0.06, -0.5);
    },
    // แมวดำ: ฮู้ดดำ หูสามเหลี่ยมในหูชมพู ตาเขียว ปากขาวจมูกชมพู หนวด
    Hat_50(i, n) {
      let g = ccs327AnimalHood(i, n, 1907997, 2894892, { sh: 9211020 }), R = g.userData.R;
      for (let s2 of [-1, 1]) {
        let ear = new J(), o = new RMesh_(ccs323Geo("catEar", () => { let q = new yt(1, 1.3, 3, 1); q.scale(1, 1, 0.45); return q; }), ccs327Plush(1907997, 9211020)),
          inn = new RMesh_(ccs323Geo("catIn", () => { let q = new yt(0.62, 0.9, 3); q.scale(1, 1, 0.25); return q; }), ccs327Plush(15968688));
        (inn.position.set(0, -0.12, 0.18), ear.add(o, inn), ear.scale.setScalar(R * 0.32), ear.position.copy(ccs327On(R, s2 * 0.58, 0.55, 1.14)), (ear.rotation.z = -s2 * 0.35), g.add(ear));
        let e2 = ccs327Eye(R, 10546994, 1118481, 0.1); e2.position.copy(ccs327On(R, s2 * 0.34, 0.6, 1.02)); e2.lookAt(e2.position.clone().multiplyScalar(2)); g.add(e2);
        for (let k = 0; k < 3; k++) {
          let w = new RMesh_(new Yi(new Xi([ccs327On(R, s2 * 0.12, 0.8, 1.1), ccs327On(R, s2 * 0.4, 0.75 + k * 0.08, 1.15)]), 4, R * 0.005, 3, !1), ccs327M("whisk", { color: 15790320, roughness: 0.5 }));
          g.add(w);
        }
      }
      let mz = new RMesh_(ccs323Geo("catMz", () => { let q = ccs327Sph(1, 18, 12); q.scale(1, 0.6, 0.5); return q; }), ccs327Plush(16250871));
      (mz.scale.setScalar(R * 0.2), mz.position.copy(ccs327On(R, 0, 0.82, 1.04)), g.add(mz));
      let ns = new RMesh_(ccs323Geo("catNs", () => { let q = new yt(1, 1, 3); q.rotateX(Math.PI); return q; }), ccs327Gloss(15824297, 0.5));
      (ns.scale.set(R * 0.05, R * 0.04, R * 0.03), ns.position.copy(ccs327On(R, 0, 0.76, 1.13)), g.add(ns));
      return ccs327Place(i, n, g, 0, 0.0, -0.2);
    },
    // กันน็อกดำเปิดหน้า: เปลือกเคลือบเงาดำลงข้างแก้ม ขอบยางดำ ปุ่มแป๊กชิลด์ สายคางหนัง
    Hat_58(i, n) {
      let g = ccs327Shell(i, ccs327Gloss(1118481), { gap: 1.95, th: Math.PI * 0.8, ew: 0.055, edge: ccs327M("rubber", { color: 2236962, roughness: 0.85 }) }), R = g.userData.R;
      for (let s2 of [-1, 1]) { let sn = new RMesh_(ccs323Geo("snap", () => new re(1, 1, 0.5, 14)), ccs327Steel()); sn.scale.set(R * 0.04, R * 0.04, R * 0.04); sn.position.copy(ccs327On(R, s2 * 1.05, 1.25, 1.03)); sn.lookAt(sn.position.clone().multiplyScalar(2)); sn.rotateX(Math.PI / 2); g.add(sn); }
      g.add(ccs327Strap(R, ccs327Leather(2759441), 0.026));
      return ccs327Place(i, n, g, 0.04, -0.02, -0.3);
    },
    // วินเทจเปิดหน้า: เปลือกดำเงา แถบขาวกลางหัว ขอบหนังน้ำตาลรอบหน้า หมุดเงิน สายคาง
    Hat_51(i, n) {
      let tex = ccs327Tex("vint", 512, 256, (c, w, h) => { c.fillStyle = "#151515"; c.fillRect(0, 0, w, h); c.fillStyle = "#f2f0ea"; for (let x of [0.64, 0.86]) c.fillRect(w * x, 0, w * 0.045, h); c.fillRect(w * 0.73, 0, w * 0.035, h); }),
        g = ccs327Shell(i, ccs327M("vintM", { map: tex, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.06 }, 1), { gap: 1.95, th: Math.PI * 0.8, ew: 0.06, edge: ccs327Leather(7027242) }), R = g.userData.R;
      for (let s2 of [-1, 1]) for (let k = 0; k < 3; k++) { let sn = new RMesh_(ccs323Geo("rivet", () => ccs327Sph(1, 8, 6, 0, Math.PI * 2, 0, Math.PI / 2)), ccs327Steel()); sn.scale.setScalar(R * 0.03); sn.position.copy(ccs327On(R, s2 * (1.02 + k * 0.1), 1.3 - k * 0.1, 1.02)); sn.lookAt(sn.position.clone().multiplyScalar(2)); sn.rotateX(Math.PI / 2); g.add(sn); }
      g.add(ccs327Strap(R, ccs327Leather(4864537), 0.026));
      return ccs327Place(i, n, g, 0.04, -0.02, -0.3);
    },
    // เจสเตอร์: แถบคาดหัวทองลายข้าวหลามตัดประดับพลอย ชายผ้า 3 แฉกโค้งตก สลับแดง น้ำเงิน เหลือง ปลายกระดิ่งทอง
    Hat_59(i, n) {
      let R = 0.4 * ccs323Sc(i), g = new J(), lo = ccs323Lo(),
        bt = ccs327Tex("jBand", 256, 32, (c, w, h) => { c.fillStyle = "#e8b53a"; c.fillRect(0, 0, w, h); c.fillStyle = "#b07a18"; for (let x = 0; x < w; x += 32) { c.beginPath(); c.moveTo(x, h / 2); c.lineTo(x + 16, 2); c.lineTo(x + 32, h / 2); c.lineTo(x + 16, h - 2); c.fill(); } }, [1, 1]),
        band = new RMesh_(ccs323Geo("jBandG" + lo, () => new re(1, 1.04, 0.24, lo ? 32 : 56, 1, !0)), ccs327M("jBandM", { map: bt, roughness: 0.35, metalness: 0.6, side: Ke }));
      (band.scale.set(R * 0.86, R, R * 0.92), (band.position.y = R * 0.42), g.add(band));
      for (let k = 0; k < 5; k++) { let j = new RMesh_(ccs323Geo("jGem", () => new Ps(1, 0)), ccs327M("gem" + k, { color: [14423100, 3381759, 16768350, 4251717, 14423100][k], roughness: 0.08, metalness: 0.2, clearcoat: 1 }, 1)); j.scale.setScalar(R * 0.045); j.position.copy(ccs327On(R * 0.88, -0.9 + k * 0.45, 1.05, 1.06)).setY(R * 0.42); g.add(j); }
      let cols = [14423100, 2771421, 16233785], dirs = [[-1.1, 0.2], [0, -0.35], [1.1, 0.2]], bm = ccs327Brass();
      dirs.forEach(([sx, sz], k) => {   // ชายผ้าเรียวโค้งตก (ท่อเรียว) + กระดิ่ง
        let pts = [new H(sx * R * 0.3, R * 0.5, sz * R * 0.3), new H(sx * R * 0.55, R * 1.05, sz * R * 0.55), new H(sx * R * 0.95, R * 1.05, sz * R * 0.9), new H(sx * R * 1.08, R * 0.68, sz * R * 1.02)],
          cv = new Xi(pts), seg = lo ? 16 : 28, rs = lo ? 10 : 16, geo = new Yi(cv, seg, 1, rs, !1), P = geo.attributes.position, v = new H(), cp = new H();
        for (let j = 0; j < P.count; j++) { let t2 = Math.floor(j / (rs + 1)) / seg; cv.getPointAt(Math.min(1, t2), cp); v.fromBufferAttribute(P, j).sub(cp).setLength(R * (0.3 * Math.pow(1 - t2, 1.2) + 0.03)).add(cp); P.setXYZ(j, v.x, v.y, v.z); }
        geo.computeVertexNormals();
        g.add(new RMesh_(geo, ccs327Plush(cols[k])));
        let bell = new RMesh_(ccs323Geo("jBell2", () => ccs327Sph(1, 14, 10)), bm);
        (bell.scale.setScalar(R * 0.085), bell.position.copy(pts[3]).add(new H(0, -R * 0.06, 0)), g.add(bell));
      });
      let top = new RMesh_(ccs323Geo("jTop", () => ccs327Sph(1, 22, 12, 0, Math.PI * 2, 0, Math.PI / 2)), ccs327Plush(cols[0]));
      (top.scale.set(R * 0.86, R * 0.36, R * 0.92), (top.position.y = R * 0.52), g.add(top));
      return ccs327Place(i, n, g, 0.04, -0.03, -0.16);
    },
    // หูฟังไร้สายสีขาว: ก้านคาดหัวโค้งพลาสติกเงา บุฟองนุ่มด้านใน ก้านปรับความยาวโลหะ ครอบหูกลมบุหนังเทียม ไฟ LED เล็ก
    Headphones_02(i, n) {
      let R = 0.4 * ccs323Sc(i), g = new J(), lo = ccs323Lo(), wm = ccs327Gloss(15987699, 0.8), pad = ccs327Leather(14540253), dark = ccs327M("hpIn", { color: 3355443, roughness: 0.9 }),
        Rb = R * 1.1, seg = lo ? 28 : 48;
      let arc = new RMesh_(ccs323Geo("hpBand" + lo, () => { let q = new vt(1, 0.07, 10, seg, Math.PI); q.scale(1, 1, 1.6); return q; }), wm);
      (arc.scale.setScalar(Rb), (arc.position.y = R * 0.05), g.add(arc));
      let cush = new RMesh_(ccs323Geo("hpCush" + lo, () => { let q = new vt(1, 0.05, 8, seg, Math.PI * 0.5); q.rotateZ(Math.PI * 0.25); return q; }), pad);
      (cush.scale.setScalar(Rb * 0.95), (cush.position.y = R * 0.05), g.add(cush));
      for (let s2 of [-1, 1]) {
        let slid = new RMesh_(ccs323Geo("hpSlide", () => new re(1, 1, 1, 10)), ccs327Steel());
        (slid.scale.set(R * 0.025, R * 0.16, R * 0.025), slid.position.set(s2 * Rb, R * 0.04, 0), g.add(slid));
        let cup = new J();
        let shell = new RMesh_(ccs323Geo("hpCup" + lo, () => { let q = new re(1, 0.92, 0.55, lo ? 20 : 32); q.rotateZ(Math.PI / 2); return q; }), wm);
        shell.scale.setScalar(R * 0.3);
        let cap = new RMesh_(ccs323Geo("hpCap" + lo, () => { let q = ccs327Sph(1, lo ? 18 : 28, 10, 0, Math.PI * 2, 0, Math.PI * 0.35); q.rotateZ(-Math.PI / 2); return q; }), wm);
        (cap.scale.set(R * 0.12, R * 0.27, R * 0.27), (cap.position.x = R * 0.08), cup.add(cap));
        let ring = new RMesh_(ccs323Geo("hpRing" + lo, () => { let q = new vt(1, 0.32, 10, lo ? 20 : 32); q.rotateY(Math.PI / 2); return q; }), pad);
        (ring.scale.setScalar(R * 0.24), (ring.position.x = -R * 0.09), cup.add(ring));
        let inner = new RMesh_(ccs323Geo("hpInner", () => { let q = new gt(1, 24); q.rotateY(-Math.PI / 2); return q; }), dark);
        (inner.scale.setScalar(R * 0.2), (inner.position.x = -R * 0.1), cup.add(inner));
        let led = new RMesh_(ccs323Geo("hpLed", () => ccs327Sph(1, 8, 6)), ccs327M("hpLed", { color: 6750054, emissive: 6750054, emissiveIntensity: 1.5 }));
        (led.scale.setScalar(R * 0.016), led.position.set(R * 0.1, -R * 0.15, R * 0.12), cup.add(led));
        cup.add(shell);
        (cup.position.set(s2 * R * 1.06, -R * 0.06, R * 0.02), s2 < 0 && (cup.rotation.y = Math.PI), g.add(cup));
      }
      return ccs327Place(i, n, g, 0.0, -0.02, -0.12);
    },
  };
  // ---------- พอดีหัวจริง ----------
  //   วัดผิวหัวจริงของน้อง (poseMesh ท่าปัจจุบันของโมเดล) เป็นแผนที่รัศมีรอบกลางหัวตามทิศ 32×16 ช่อง
  //   แล้วบีบ/ขยายหมวกตามทิศให้แนบหัว (ไม่ลอย ไม่จม) — ฮู้ดและหมวกกันน็อกแนบทุกด้าน · หมวกบนยอดเลื่อนลงให้ฐานแตะหัว
  var ccsHMc = new Map();
  function ccs327HeadMap(i) {   // v377: หัวทรงเดียวกันวัดครั้งเดียว ใช้ซ้ำทุกหมวก
    const G = i.poseMesh?.userData?.ccsG, t = i.slots?.head, b = t?.userData.b0, q = t?.userData.q0, nk = (i.uni?.uNeck ?? i.ud?.uNeck)?.value;
    if (!i.chowF || !G || !b || !q || !nk) return ccs327HeadMap0(i);
    const k = [i.poseMesh.geometry.attributes.position.count, G.H, G.L, G.noseZ, G.headX, (i.uni?.uPuff ?? i.ud?.uPuff)?.value, nk.y, nk.z, ccs323Sc(i), b.x, b.y, b.z, q.x, q.y, q.z, q.w].map((v) => (+v || 0).toFixed(5)).join();
    let m = ccsHMc.get(k); m || ((m = ccs327HeadMap0(i)), ccsHMc.size > 12 && ccsHMc.clear(), m && ccsHMc.set(k, m)); return m;
  }
  function ccs327HeadMap0(i) {
    let pm = i.poseMesh, P = pm?.geometry?.attributes?.position, t = i.slots?.head, b0 = t?.userData.b0;
    if (!i.chowF || !P || !b0 || !t.userData.q0 || typeof ccs327Skin != "function") return null;
    let sc = ccs323Sc(i), C = new H(CCS_HC[0] * sc, CCS_HC[1] * sc, CCS_HC[2] * sc), NA = 32, NT = 16, rad = new Float32Array(NA * NT).fill(-1), v = new H(), lim = 0.55 * sc;
    for (let k = 0; k < P.count; k++) {
      ccs327Skin(i, P, k, v).sub(C);
      let r = v.length();
      if (r > lim || r < 1e-4) continue;
      let th = Math.acos(Math.max(-1, Math.min(1, v.y / r))), ph = Math.atan2(v.x, v.z),
        a = Math.floor(((ph + Math.PI) / (2 * Math.PI)) * NA) % NA, b = Math.min(NT - 1, Math.floor((th / Math.PI) * NT)), j = b * NA + a;
      r > rad[j] && (rad[j] = r);
    }
    for (let pass = 0; pass < 8; pass++) for (let j = 0; j < NA * NT; j++) if (rad[j] < 0) {   // ช่องว่าง (ใต้คาง/คอ) เติมจากเพื่อนบ้าน
      let a = j % NA, b = (j / NA) | 0, sum = 0, c = 0;
      for (let [da, db] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { let bb = b + db; if (bb < 0 || bb >= NT) continue; let q = rad[bb * NA + ((a + da + NA) % NA)]; q > 0 && ((sum += q), c++); }
      c && (rad[j] = sum / c);
    }
    let sm = new Float32Array(rad);
    for (let j = 0; j < NA * NT; j++) {   // เกลี่ยไม่ให้หยักตามรอยพับ (เอาค่ามากไว้ ไม่ยุบเข้าหัว)
      let a = j % NA, b = (j / NA) | 0, sum = rad[j] * 4, c = 4;
      for (let [da, db] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { let bb = b + db; if (bb < 0 || bb >= NT) continue; sum += rad[bb * NA + ((a + da + NA) % NA)]; c++; }
      sm[j] = Math.max(rad[j], sum / c);
    }
    let Ms = new Oe().compose(b0, t.userData.q0, new H(1, 1, 1)),
      at = (d) => {   // รัศมีผิวหัวในทิศ d (พิกัดโมเดล) แบบเกลี่ยสองแกน
        let r = d.length(), th = Math.acos(Math.max(-1, Math.min(1, d.y / r))), ph = Math.atan2(d.x, d.z),
          fa = ((ph + Math.PI) / (2 * Math.PI)) * NA - 0.5, fb = Math.min(NT - 1.001, Math.max(0, (th / Math.PI) * NT - 0.5)),
          a0 = Math.floor(fa), b0_ = Math.floor(fb), ta = fa - a0, tb = fb - b0_, A = (x, y) => sm[Math.min(NT - 1, y) * NA + ((x % NA) + NA) % NA];
        return (A(a0, b0_) * (1 - ta) + A(a0 + 1, b0_) * ta) * (1 - tb) + (A(a0, b0_ + 1) * (1 - ta) + A(a0 + 1, b0_ + 1) * ta) * tb;
      };
    let cap = 0.4 * sc, at2 = (d) => { let r = at(d), th = Math.acos(Math.max(-1, Math.min(1, d.y / d.length()))); return Math.min(r, th > Math.PI * 0.45 || d.z < 0 ? cap : 0.43 * sc); };
    return { C, Ms, at: at2, sc };
  }
  // บีบหมวกตามผิวหัว: จุดที่ระยะ R (รัศมีออกแบบ) → ผิวหัว + off · จุดไกลกว่า/ใกล้กว่าขยับตามสัดส่วน (ความหนา หู ตา ฟันไปด้วย)
  function ccs327Conform(g, hm, R, off) {
    g.updateMatrixWorld(!0);
    let v = new H(), d = new H(), M = new Oe(), Mi = new Oe();
    g.traverse((o) => {
      if (!o.isMesh) return;
      o.geometry = o.geometry.clone();
      let P = o.geometry.attributes.position;
      (M.multiplyMatrices(hm.Ms, o.matrixWorld), Mi.copy(M).invert());
      for (let k = 0; k < P.count; k++) {
        v.fromBufferAttribute(P, k).applyMatrix4(M);
        d.copy(v).sub(hm.C);
        let r = d.length();
        if (r < 1e-5) continue;
        let s2 = (hm.at(d) + off) / R;
        v.copy(hm.C).addScaledVector(d, s2).applyMatrix4(Mi);
        P.setXYZ(k, v.x, v.y, v.z);
      }
      (o.geometry.computeVertexNormals(), o.geometry.computeBoundingSphere());
    });
  }
  // หมวกบนยอด: เลื่อนลงจนฐานแตะผิวหัวพอดี (วัดจากจุดล่างสุดของตัวหมวกในแนวตั้งเหนือหัว)
  function ccs327Seat(g, hm, sink) {
    g.updateMatrixWorld(!0);
    let v = new H(), d = new H(), gap = 1e9, M = new Oe(), only = !1;
    g.traverse((o) => o.isMesh && o.userData.seat && (only = !0));   // มีชิ้นฐานที่ระบุ → วัดจากชิ้นนั้นเท่านั้น (ชายผ้า/ของห้อยจมขนได้)
    g.traverse((o) => {
      if (!o.isMesh || o.userData.noSeat || (only && !o.userData.seat)) return;
      let P = o.geometry.attributes.position;
      M.multiplyMatrices(hm.Ms, o.matrixWorld);
      for (let k = 0; k < P.count; k += 2) {
        v.fromBufferAttribute(P, k).applyMatrix4(M);
        d.copy(v).sub(hm.C);
        let r = d.length(), cosT = d.y / Math.max(r, 1e-5);
        if (cosT < 0.35) continue;   // เฉพาะส่วนที่อยู่เหนือหัว
        gap = Math.min(gap, r - hm.at(d));
      }
    });
    if (gap < 1e8) {
      let up = new H(0, 1, 0).applyQuaternion(new At().setFromRotationMatrix(new Oe().extractRotation(hm.Ms)).invert());
      g.position.addScaledVector(up, -(gap - (sink ?? 0.0)));
    }
  }
  var CCS_HAT327_FIT = {   // c = แนบหัวทุกด้าน (ระยะเหนือผิวหัว) · s = วางบนยอด (จมลงในขนเท่าไร)
    Hat_44: ["s", 0.0], Hat_45: ["s", 0.035], Hat_46: ["s", 0.03], Hat_53: ["s", 0.03], Hat_59: ["s", 0.03], 
    Hat_52: ["c", 0.03], Hat_56: ["c", 0.03], Hat_58: ["c", 0.035], Hat_51: ["c", 0.035], Hat_57: ["c", 0.05],
    Hat_47: ["c", 0.04], Hat_49: ["c", 0.045], Hat_50: ["c", 0.04], Hat_55: ["p", 0], Headphones_02: ["c", -0.005],
  };
  // ฮู้ดสัตว์ → ตัดขนในฮู้ดเว้นหน้า · หมวกอื่นใช้การวัดขอบหมวกอัตโนมัติ (ccsHatSec)
  var CCS_HAT327_HOOD = { Hat_47: 1, Hat_55: 1, Hat_49: 1, Hat_50: 1 };
  function fit377(k) { return CCS_HAT327_FIT[k]?.[0] === "p"; }
  function ccsHat327(i, k, n) {
    let f = CCS_HAT327[k];
    if (!f || !i.chowF || !i.slots?.head?.userData?.b0) return null;
    i.ccsTgHood = fit377(k) && CCS_HAT327_HOOD[k] ? 1 : 0;   // ฮู้ดคลุมคาง: ลิ้นไม่ห้อยทะลุผ้า
    let g = f(i, n), fit = CCS_HAT327_FIT[k], hm = fit && ccs327HeadMap(i);
    if (hm) {
      try { fit[0] === "p" ? 0 : fit[0] === "c" ? ccs327Conform(g, hm, 0.4 * hm.sc, fit[1] * hm.sc) : ccs327Seat(g, hm, fit[1] * hm.sc); } catch (er) { console.error("[ccs hat fit]", er); }
      g.userData.post && ccsSafe(g.userData.post, g, hm);   // v330: ชิ้นที่ต้องวางหลังวัดหัว (สายรัดคางหมวกอุนจิ)
    }
    if (!hm && fit?.[0] === "p") ccsSafe(g.userData.post, g, null);
    fit?.[0] === "p" && g.traverse((o) => { if (o.isMesh) o.material = ccsNoJaw(o.material); });   // ฮู้ดทรงแข็ง ไม่ยืดตามขากรรไกร
    g.traverse((o) => o.isMesh && ((o.castShadow = !0), (o.userData.noWL = 1)));
    if (CCS_HAT327_HOOD[k] || CCS_HAT7_OPT[k]?.box) ccs327HoodCut(i);   // v377: หัวอยู่ในกล่อง/ทีวี
    else if (k === "Headphones_02" || CCS_HAT7_OPT[k]?.nc) ((i.ccsNC7 = 1), i.ud?.uHatCut && (i.ud.uHatCut.value.set(0, 1, 0, 2), (i.ud.uHatHole.value = 2)), (i.ccsHatEar = 0.6));   // หูฟังวางบนขนฟู ไม่ตัดขน
    else ccs323HatCut(i, -0.1);
    return g;
  }
