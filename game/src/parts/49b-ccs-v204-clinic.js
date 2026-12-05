  // ===== v204: คลินิกหมอหมา — โลโก้ + กาชาดแดง · โต๊ะตรวจสุขภาพ (ขึ้นโต๊ะให้คุณหมอตรวจ) · เครื่องชั่งน้ำหนัก ·
  //   ตู้ไฟดูฟิล์มเอกซเรย์ · ป้ายวัดสายตาแบบอุ้งเท้า · ตู้ยากาชาด · เครื่องวัดชีพจร · เสาน้ำเกลือ =====
  var ccsClinic = null,
    ccsExam = null,
    ccsClinTex = {};
  function ccsCvTex(w, h, draw) {
    let cv = document.createElement("canvas");
    ((cv.width = w), (cv.height = h));
    let g = cv.getContext("2d");
    draw(g, w, h);
    let t = new ut(cv);
    return ((t.colorSpace = Ye), (t.anisotropy = 4), (t.userData.cv = cv), (t.userData.g = g), t);
  }
  // กากบาทแดงแบบกาชาด
  function ccsRedCross(g, cx, cy, s, col = "#e3262f") {
    ((g.fillStyle = col), g.fillRect(cx - s * 0.18, cy - s * 0.5, s * 0.36, s), g.fillRect(cx - s * 0.5, cy - s * 0.18, s, s * 0.36));
  }
  function ccsPawDraw(g, cx, cy, s, col) {
    g.fillStyle = col;
    (g.beginPath(), g.ellipse(cx, cy + s * 0.18, s * 0.3, s * 0.24, 0, 0, 7), g.fill());
    for (let [dx, dy, r] of [[-0.3, -0.12, 0.11], [-0.11, -0.3, 0.12], [0.11, -0.3, 0.12], [0.3, -0.12, 0.11]]) (g.beginPath(), g.ellipse(cx + dx * s, cy + dy * s, r * s, r * s * 1.2, 0, 0, 7), g.fill());
  }
  // โลโก้คลินิก: วงกลมขาวขอบแดง + กาชาด + อุ้งเท้าขาวกลางกากบาท + ชื่อคลินิก
  function ccsClinicLogoTex() {
    return ((ccsClinTex ||= {}).logo ??= ccsCvTex(512, 512, (g, w, h) => {
      g.clearRect(0, 0, w, h);
      ((g.fillStyle = "#ffffff"), g.beginPath(), g.arc(256, 256, 250, 0, 7), g.fill());
      ((g.strokeStyle = "#e3262f"), (g.lineWidth = 26), g.beginPath(), g.arc(256, 256, 232, 0, 7), g.stroke());
      ((g.strokeStyle = "#1a9fd6"), (g.lineWidth = 6), g.beginPath(), g.arc(256, 256, 212, 0, 7), g.stroke());
      ccsRedCross(g, 256, 214, 230);
      ccsPawDraw(g, 256, 214, 76, "#ffffff");
      ((g.fillStyle = "#1a6fa6"), (g.font = "bold 50px 'Mitr','Kanit',sans-serif"), (g.textAlign = "center"), (g.textBaseline = "middle"), g.fillText("คลินิกหมอหมา", 256, 384));
      ((g.fillStyle = "#e3262f"), (g.font = "bold 30px sans-serif"), g.fillText("PET CLINIC", 256, 428));
    }));
  }
  function ccsXrayTex() {
    return ((ccsClinTex ||= {}).xray ??= ccsCvTex(512, 320, (g, w, h) => {
      let gr = g.createRadialGradient(256, 160, 20, 256, 160, 300);
      (gr.addColorStop(0, "#2b4f73"), gr.addColorStop(1, "#0c1a2b"), (g.fillStyle = gr), g.fillRect(0, 0, w, h));
      ((g.strokeStyle = "rgba(235,248,255,.92)"), (g.fillStyle = "rgba(235,248,255,.92)"), (g.lineCap = "round"));
      // กะโหลก + ขากรรไกร
      (g.beginPath(), g.ellipse(400, 108, 46, 34, -0.2, 0, 7), g.fill());
      ((g.lineWidth = 14), g.beginPath(), g.moveTo(420, 120), g.lineTo(468, 132), g.stroke());
      ((g.fillStyle = "#1b3550"), g.beginPath(), g.arc(410, 98, 9, 0, 7), g.fill(), (g.fillStyle = "rgba(235,248,255,.92)"));
      // กระดูกสันหลัง
      for (let k = 0; k < 16; k++) (g.beginPath(), g.ellipse(352 - k * 16, 132 + Math.sin(k * 0.3) * 6, 7, 9, 0, 0, 7), g.fill());
      // ซี่โครง
      g.lineWidth = 6;
      for (let k = 0; k < 8; k++) (g.beginPath(), g.ellipse(310 - k * 14, 168, 10, 40 - k * 1.5, 0, -1.3, 1.6), g.stroke());
      // ขา
      g.lineWidth = 10;
      for (let [x0, x1] of [[318, 330], [296, 288], [150, 140], [126, 118]]) (g.beginPath(), g.moveTo(x0, 172), g.lineTo((x0 + x1) / 2 + 6, 232), g.lineTo(x1, 286), g.lineTo(x1 + 18, 290), g.stroke());
      // หางม้วน (ของเชาเชา)
      ((g.lineWidth = 8), g.beginPath(), g.arc(100, 104, 30, 0.4, 4.2), g.stroke());
      ((g.fillStyle = "rgba(255,255,255,.7)"), (g.font = "bold 22px sans-serif"), g.fillText("CHOW CHOW · OK ✓", 20, 300));
    }));
  }
  function ccsEyeChartTex() {
    return ((ccsClinTex ||= {}).eye ??= ccsCvTex(256, 384, (g, w, h) => {
      ((g.fillStyle = "#fbfbf6"), g.fillRect(0, 0, w, h), (g.strokeStyle = "#1a6fa6"), (g.lineWidth = 8), g.strokeRect(4, 4, w - 8, h - 8));
      ((g.fillStyle = "#1a6fa6"), (g.font = "bold 26px sans-serif"), (g.textAlign = "center"), g.fillText("วัดสายตาน้องหมา", 128, 40));
      let rows = [[1, 70], [2, 46], [3, 32], [4, 24], [5, 18], [6, 13]],
        y = 70;
      for (let [n, s] of rows) {
        y += s + 10;
        for (let k = 0; k < n; k++) ccsPawDraw(g, 128 + (k - (n - 1) / 2) * s * 1.25, y - s / 2, s, k % 2 ? "#3a3a3a" : "#e3262f");
      }
    }));
  }
  function ccsCrossTex(bg = "#ffffff") {
    return ((ccsClinTex ||= {})["x" + bg] ??= ccsCvTex(128, 128, (g, w, h) => {
      ((g.fillStyle = bg), g.fillRect(0, 0, w, h));
      ccsRedCross(g, 64, 64, 92);
    }));
  }
  function ccsMonTex() {
    return ((ccsClinTex ||= {}).mon ??= ccsCvTex(256, 128, (g, w, h) => ccsMonDraw(g, 0)));
  }
  function ccsMonDraw(g, ph, bpm = 92) {
    ((g.fillStyle = "#061512"), g.fillRect(0, 0, 256, 128));
    ((g.strokeStyle = "rgba(60,255,160,.25)"), (g.lineWidth = 1));
    for (let x = 0; x < 256; x += 32) (g.beginPath(), g.moveTo(x, 0), g.lineTo(x, 128), g.stroke());
    ((g.strokeStyle = "#3dff9b"), (g.lineWidth = 3), g.beginPath());
    for (let x = 0; x <= 256; x += 2) {
      let u = ((x + ph) % 128) / 128,
        y = 70 - (u > 0.42 && u < 0.46 ? (u - 0.42) * 1500 : u > 0.46 && u < 0.5 ? (0.5 - u) * 1500 - 24 : u > 0.6 && u < 0.7 ? Math.sin((u - 0.6) * 31) * 8 : 0);
      x ? g.lineTo(x, y) : g.moveTo(x, y);
    }
    g.stroke();
    ((g.fillStyle = "#3dff9b"), (g.font = "bold 22px monospace"), g.fillText("♥ " + bpm, 176, 26));
  }
  function ccsScaleTex() {
    return ((ccsClinTex ||= {}).scale ??= ccsCvTex(256, 96, (g) => ccsScaleDraw(g, "-- kg")));
  }
  function ccsScaleDraw(g, txt) {
    ((g.fillStyle = "#0b1d12"), g.fillRect(0, 0, 256, 96), (g.fillStyle = "#7dffb0"), (g.font = "bold 54px monospace"), (g.textAlign = "center"), (g.textBaseline = "middle"), g.fillText(txt, 128, 50));
  }
  function ccsClinicDecor(a) {
    if (!a?.group || ccsClinic) return;
    let G = new J(),
      W = s3 / 2,
      D = o3 / 2,
      mt2 = (c, r = 0.5, o = {}) => new X({ color: c, roughness: r, ...o }),
      steel = mt2(13687518, 0.25, { metalness: 0.85 }),
      white = mt2(16316664, 0.45),
      bm = (t, o = {}) => new be({ map: t, transparent: !0, ...o }),
      box = (w, h, d, m, x, y, z2) => {
        let o = new R(new ee(w, h, d), m);
        return (o.position.set(x, y, z2), (o.castShadow = !0), (o.receiveShadow = !0), G.add(o), o);
      },
      cyl = (r, h, m, x, y, z2, rt2 = r) => {
        let o = new R(new re(rt2, r, h, 14), m);
        return (o.position.set(x, y, z2), (o.castShadow = !0), G.add(o), o);
      },
      plane = (w, h, m, x, y, z2, ry = 0) => {
        let o = new R(new Te(w, h), m);
        return (o.position.set(x, y, z2), (o.rotation.y = ry), G.add(o), o);
      };
    // ---- ผนังหลัง: โลโก้คลินิกเหนือเคาน์เตอร์ + ตู้ยากาชาด ----
    plane(1.35, 1.35, bm(ccsClinicLogoTex()), -2.45, 3.0, -D + 0.07);
    box(0.95, 1.05, 0.28, white, -1.25, 1.65, -D + 0.16);
    plane(0.5, 0.5, bm(ccsCrossTex()), -1.25, 1.7, -D + 0.305);
    box(0.06, 0.18, 0.04, steel, -0.9, 1.6, -D + 0.32);
    // ---- ผนังซ้าย: ตู้ไฟดูฟิล์มเอกซเรย์ (เปิดไฟตอนตรวจ) · ผนังขวา: ป้ายวัดสายตาแบบอุ้งเท้า ----
    box(0.08, 1.05, 1.62, mt2(15790320, 0.4), -W + 0.06, 3.15, 0.9);
    let xr = plane(1.5, 0.94, new be({ map: ccsXrayTex(), color: 9474192 }), -W + 0.11, 3.15, 0.9, Math.PI / 2);
    plane(0.8, 1.2, bm(ccsEyeChartTex()), W - 0.09, 3.1, 0.9, -Math.PI / 2);
    // ---- โต๊ะตรวจ (สแตนเลส) + เบาะฟ้ามีกาชาด ----
    let tx = -4.3,
      tz = 1.3,
      th = 0.72;
    box(1.45, 0.06, 0.82, steel, tx, th - 0.03, tz);
    box(1.38, 0.05, 0.75, mt2(5089495, 0.6), tx, th + 0.02, tz);
    plane(0.42, 0.42, bm(ccsCrossTex("#4da9d7")), tx, th + 0.047, tz).rotation.set(-Math.PI / 2, 0, 0);
    for (let [dx, dz] of [[-0.62, -0.32], [0.62, -0.32], [-0.62, 0.32], [0.62, 0.32]]) cyl(0.03, th - 0.06, steel, tx + dx, (th - 0.06) / 2, tz + dz);
    box(1.3, 0.03, 0.66, steel, tx, 0.22, tz);
    // บันไดเล็กให้น้องปีนขึ้นโต๊ะ
    box(0.5, 0.3, 0.42, mt2(5089495, 0.6), tx + 0.35, 0.15, tz + 0.66);
    // ---- เครื่องวัดชีพจร (บนรถเข็น) + เสาน้ำเกลือ + โคมไฟตรวจ ----
    let mx = tx - 1.15;
    box(0.5, 0.06, 0.45, steel, mx, 0.95, tz - 0.1);
    cyl(0.025, 0.95, steel, mx, 0.475, tz - 0.1);
    box(0.55, 0.36, 0.3, mt2(15263976, 0.4), mx, 1.16, tz - 0.12);
    let monT = ccsMonTex(),
      mon = plane(0.46, 0.24, new be({ map: monT }), mx, 1.17, tz + 0.035);
    let ix = tx + 1.0,
      iz = tz - 0.55;
    cyl(0.018, 1.9, steel, ix, 0.95, iz);
    box(0.5, 0.02, 0.02, steel, ix, 1.88, iz);
    let bag = new R(new ee(0.16, 0.24, 0.05), new X({ color: 13691135, roughness: 0.1, transparent: !0, opacity: 0.6 }));
    (bag.position.set(ix + 0.2, 1.72, iz), G.add(bag));
    for (let k = 0; k < 4; k++) cyl(0.012, 0.32, steel, ix + Math.cos(k * 1.57) * 0.16, 0.05, iz + Math.sin(k * 1.57) * 0.16).rotation.set(Math.sin(k * 1.57) * 1.4, 0, -Math.cos(k * 1.57) * 1.4);
    cyl(0.02, 1.7, steel, tx - 0.55, 0.85, tz - 0.55);
    let arm = new R(new re(0.018, 0.018, 0.75, 8), steel);
    (arm.position.set(tx - 0.3, 1.72, tz - 0.32), (arm.rotation.z = -1.0), (arm.rotation.y = -0.6), G.add(arm));
    let lampM = new X({ color: 16777215, emissive: new ae(16773340), emissiveIntensity: 0.3, roughness: 0.3 }),
      lamp = new R(new we(0.14, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), lampM);
    (lamp.position.set(tx - 0.05, 1.98, tz - 0.12), (lamp.rotation.x = Math.PI), G.add(lamp));
    // ---- เครื่องชั่งน้ำหนักหมา (ยืนบนแท่นแล้วตัวเลขขึ้นจอ) ----
    let sx = 4.2,
      sz = -1.4;
    box(1.0, 0.07, 0.75, mt2(6976146, 0.5, { metalness: 0.4 }), sx, 0.035, sz);
    box(0.94, 0.012, 0.69, mt2(2763306, 0.9), sx, 0.076, sz);
    plane(0.5, 0.5, bm(ccsCvTex(128, 128, (g) => ccsPawDraw(g, 64, 64, 90, "rgba(255,255,255,.55)"))), sx, 0.084, sz).rotation.set(-Math.PI / 2, 0, 0);
    cyl(0.04, 1.05, steel, sx, 0.55, sz - 0.42);
    box(0.5, 0.26, 0.12, mt2(15263976, 0.4), sx, 1.18, sz - 0.42);
    let scT = ccsScaleTex(),
      scD = plane(0.42, 0.16, new be({ map: scT }), sx, 1.19, sz - 0.355);
    let lab = ccsCvTex(256, 64, (g) => {
      ((g.fillStyle = "#e3262f"), g.fillRect(0, 0, 256, 64), (g.fillStyle = "#fff"), (g.font = "bold 34px sans-serif"), (g.textAlign = "center"), (g.textBaseline = "middle"), g.fillText("⚖️ ชั่งน้ำหนัก", 128, 34));
    });
    plane(0.5, 0.125, bm(lab), sx, 1.4, sz - 0.355);
    // ---- ป้ายกาชาดบนพื้นหน้าประตู ----
    G.traverse((o) => ((o.userData.noMerge = !0), o.isMesh && (o.userData.noOcc = !0)));
    a.group.add(G);
    let O = a.origin;
    (a.solids.push({ x: O.x + tx, z: O.z + tz, hw: 0.78, hd: 0.46 }), a.solids.push({ x: O.x + mx, z: O.z + tz - 0.1, hw: 0.3, hd: 0.28 }), a.solids.push({ x: O.x + ix, z: O.z + iz, hw: 0.12, hd: 0.12 }));
    ccsClinic = {
      a,
      G,
      xr,
      lampM,
      mon,
      monT,
      scD,
      scT,
      table: new H(O.x + tx, th + 0.045, O.z + tz),
      tableFront: new H(O.x + tx + 0.35, 0, O.z + tz + 1.05),
      scale: new H(O.x + sx, 0, O.z + sz),
      on: 0,
      shown: 0,
    };
  }
  function ccsInClinic() {
    return !!(ccsClinic && Se && Se === ccsClinic.a);
  }
  function ccsDogKg() {
    let r = Le[0]?.rig,
      s = ((r?.root.scale.x || 0.8) / 0.8) * (r?.ccsAgeS ?? 1);
    return Math.max(2.5, 21.5 * s * s * s + ((z.hunger ?? 60) - 60) * 0.012);
  }
  // ปุ่มเหลืองในคลินิก
  function ccsClinicAction(d) {
    if (!ccsInClinic() || ccsExam) return null;
    let C = ccsClinic;
    if (Math.hypot(d.pos.x - C.tableFront.x, d.pos.z - C.tableFront.z) < 1.5 || Math.hypot(d.pos.x - C.table.x, d.pos.z - C.table.z) < 1.25)
      return [z.examDay === z.day ? "🩺 ขึ้นโต๊ะให้คุณหมอตรวจอีกรอบ" : "🩺 ขึ้นโต๊ะตรวจสุขภาพกับคุณหมอ (ฟรีวันละครั้ง)", () => ccsExamStart()];
    return null;
  }
  function ccsExamStart() {
    let C = ccsClinic,
      d = Le[0];
    if (!C || !d?.rig || ccsExam) return;
    (qs?.(), (ccsExam = { t: 0, dur: 7.2, at: C.table.clone(), back: C.tableFront.clone(), step: -1, kg: ccsDogKg() }), Io(d.rig, "none"), ke("pop"));
  }
  var CCS_EXAM_STEPS = [
    [0.9, "🩺 คุณหมอฟังเสียงหัวใจ… ตุบ ตุบ", "heart"],
    [2.2, "👀 ส่องตา ส่องหู สะอาดดี", "pop"],
    [3.4, "🦷 เปิดดูฟัน ลิ้นม่วงสวยแบบเชาเชาแท้!", "pop"],
    [4.6, "🦴 ดูฟิล์มเอกซเรย์ กระดูกแข็งแรง", "sparkle"],
    [5.8, "💉 วัคซีนครบ ไม่เจ็บเลย", "heart"],
  ];
  function ccsClinicTick(e) {
    let C = ccsClinic;
    if (!C) return;
    let inC = ccsInClinic(),
      d = Le[0];
    // เครื่องวัดชีพจร: กราฟหัวใจวิ่ง (เร็วขึ้นตอนตรวจ)
    if (inC) {
      ((C.ph = (C.ph ?? 0) + e * (ccsExam ? 150 : 90)), (C.mt = (C.mt ?? 0) - e));
      C.mt < 0 && ((C.mt = 0.08), ccsMonDraw(C.monT.userData.g, C.ph, ccsExam ? 118 : 92), (C.monT.needsUpdate = !0));
      // เครื่องชั่ง: ยืนนิ่งบนแท่น ~0.6 วิ → ตัวเลขขึ้นจอ + บอกผล
      let on = d && !ccsExam && Math.abs(d.pos.x - C.scale.x) < 0.55 && Math.abs(d.pos.z - C.scale.z) < 0.45;
      if (on) {
        C.on += e;
        let kg = ccsDogKg(),
          shown = C.on < 0.6 ? (kg * Math.min(1, C.on / 0.6) * (0.9 + Math.random() * 0.1)).toFixed(1) : kg.toFixed(1);
        ((C.st = (C.st ?? 0) - e), C.st < 0 && ((C.st = 0.07), ccsScaleDraw(C.scT.userData.g, shown + " kg"), (C.scT.needsUpdate = !0)));
        if (C.on > 0.6 && !C.shown) {
          C.shown = 1;
          let h = z.hunger ?? 60,
            msg = h > 92 ? "อิ่มแปล้เลย พุงกลม ๆ 😆" : h < 30 ? "หิวแล้วนะ ไปกินข้าวกัน 🍖" : "หุ่นกำลังดี แข็งแรงมาก 💪";
          (rt(`⚖️ หนัก ${kg.toFixed(1)} กก. · ${msg}`, d.pos.clone().setY(1.5), "big"), ke("coin"), (z.lastKg = +kg.toFixed(1)), _t(z));
        }
      } else if (C.on) ((C.on = 0), (C.shown = 0), ccsScaleDraw(C.scT.userData.g, "-- kg"), (C.scT.needsUpdate = !0));
    }
    let x = ccsExam;
    (C.xr.material.color.setScalar(x && x.t > 4.2 ? 1 : 0.55), (C.lampM.emissiveIntensity = x ? 1.4 : 0.3));
    if (!x) return;
    x.t += e;
    (c0.set(0, 0, 0), (Ed = !1));
    let up = Math.min(1, x.t / 0.45),
      jy = x.t < x.dur ? x.at.y * (up < 1 ? Math.sin((up * Math.PI) / 2) : 1) + (up < 1 ? Math.sin(up * Math.PI) * 0.35 : 0) : 0,
      yw = Math.atan2(1.6, 2.4);
    if (x.t < x.dur) {
      (d.pos.set(x.at.x, 0, x.at.z), (j.jy = jy), (j.vy = 0), (d.dir = yw), (d.rig.yaw = yw), (d.spd = 0));
      x.t > 0.5 && !x.sat && ((x.sat = 1), ccsActPose("sit", x.dur - 0.5), ke("pop"));
      for (let k = 0; k < CCS_EXAM_STEPS.length; k++) {
        let [t0, msg, snd] = CCS_EXAM_STEPS[k];
        x.t >= t0 && x.step < k && ((x.step = k), rt(msg, d.pos.clone().setY(1.9), "cool"), ke(snd));
      }
      x.step >= 0 && x.step < 1 && x.t % 0.75 < e && ke("heart");
    } else {
      ((j.jy = 0), d.pos.copy(x.back), Io(d.rig, "none"), (ccsExam = null));
      let first = z.examDay !== z.day;
      first && ((z.examDay = z.day), (z.vetBook = (z.vetBook ?? 0) + 1), (z.energy = Math.min(100, (z.energy ?? 0) + 20)), (z.clean = Math.min(100, (z.clean ?? 100) + 5)));
      (ccsSparkle?.(d.pos, 14), ke("sparkle"), ccsDogSay?.("happy"), ccsExamReport(first, x.kg), _t(z), Ei?.());
    }
  }
  function ccsExamReport(first, kg) {
    let bar = (n, v, tip) => {
        v = Math.round(Math.max(0, Math.min(100, v ?? 100)));
        let c = v > 65 ? "#2fb36b" : v > 35 ? "#f0a23a" : "#e3262f";
        return `<div style="margin:6px 0"><b>${n}</b> <span style="float:right">${v}%</span><div style="height:10px;border-radius:6px;background:#eee;overflow:hidden"><div style="width:${v}%;height:100%;background:${c}"></div></div>${v <= 35 ? `<small style="color:#c0392b">${tip}</small>` : ""}</div>`;
      },
      nm = z.name || z.dogName || "น้อง";
    Gi(
      "ผลตรวจสุขภาพ 🩺",
      `<div style="text-align:center"><div style="font-size:42px">🏥</div><b>${nm}</b> แข็งแรงดีมาก!<br><small>⚖️ ${kg.toFixed(1)} กก. · ♥ 92 ครั้ง/นาที · 🌡 38.5°C</small></div>` +
        bar("🍖 ความอิ่ม", z.hunger, "หิวแล้ว ไปหาอะไรกินนะ") +
        bar("💧 น้ำ", z.thirst, "ดื่มน้ำหน่อยนะ") +
        bar("⚡ พลัง", z.energy, "พักผ่อน/นอนหลับเติมพลัง") +
        bar("🫧 ความสะอาด", z.clean, "ไปอาบน้ำที่ร้านอาบน้ำตัดขนนะ") +
        `<p class="note">📒 สมุดสุขภาพ: ตรวจแล้ว ${z.vetBook ?? 0} ครั้ง${first ? " · 🎁 ตรวจวันนี้ได้ +20⚡" : " · วันนี้ตรวจไปแล้ว (โบนัสวันละครั้ง)"}</p><button class="btn" id="examOk">เยี่ยมเลย 🐾</button>`,
    );
    it?.("examOk")?.addEventListener("click", qs);
  }
  // กล้องตอนตรวจ: มองจากหน้าโต๊ะเฉียง ๆ เห็นน้องนั่งบนโต๊ะกับตู้เอกซเรย์ด้านหลัง
  function ccsExamCam(e) {
    let x = ccsExam;
    if (!x) return !1;
    let a = x.at;
    ((x.cam ??= new H(a.x + 1.6, 1.95, a.z + 2.4)), Lt.position.copy(x.cam), Lt.lookAt(a.x - 0.2, 1.0, a.z - 0.1));
    return !0;
  }
