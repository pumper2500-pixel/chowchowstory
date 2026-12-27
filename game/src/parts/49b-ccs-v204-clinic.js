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
      ((g.fillStyle = "#e3262f"), (g.font = "bold 30px Mitr,sans-serif"), g.fillText("PET CLINIC", 256, 428));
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
      ((g.fillStyle = "rgba(255,255,255,.7)"), (g.font = "bold 22px Mitr,sans-serif"), g.fillText("CHOW CHOW · OK ✓", 20, 300));
    }));
  }
  function ccsEyeChartTex() {
    return ((ccsClinTex ||= {}).eye ??= ccsCvTex(256, 384, (g, w, h) => {
      ((g.fillStyle = "#fbfbf6"), g.fillRect(0, 0, w, h), (g.strokeStyle = "#1a6fa6"), (g.lineWidth = 8), g.strokeRect(4, 4, w - 8, h - 8));
      ((g.fillStyle = "#1a6fa6"), (g.font = "bold 26px Mitr,sans-serif"), (g.textAlign = "center"), g.fillText("วัดสายตาน้องหมา", 128, 40));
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
    ((g.fillStyle = "#3dff9b"), (g.font = "bold 22px Mitr,sans-serif"), g.fillText("♥ " + bpm, 176, 26));
  }
  function ccsScaleTex() {
    return ((ccsClinTex ||= {}).scale ??= ccsCvTex(768, 288, (g) => ccsScaleDraw(g, "-- kg")));
  }
  function ccsScaleDraw(g, txt) {
    // v368: หน้าจอชั่งแบบคลินิก — ตัวเลขใหญ่อ่านจากไกล หน่วยเล็ก แถบสเกลด้านล่าง
    const W = 768, Q = 288, n = parseFloat(txt), on = !isNaN(n), G = g.createLinearGradient(0, 0, 0, Q); G.addColorStop(0, "#0d241b"); G.addColorStop(1, "#06130e"); g.fillStyle = G; g.fillRect(0, 0, W, Q); g.textBaseline = "alphabetic"; g.textAlign = "left"; g.font = "600 34px Mitr,sans-serif"; g.fillStyle = "#6fb894"; g.fillText(on ? "น้ำหนักน้อง" : "ให้น้องยืนบนแท่น", 34, 52);
    g.textAlign = "right"; g.font = "700 158px Mitr,sans-serif"; g.fillStyle = on ? "#8dffbf" : "#3f7f62"; g.fillText(on ? n.toFixed(1) : "0.0", 590, 204); g.textAlign = "left"; g.font = "600 66px Mitr,sans-serif"; g.fillText("กก.", 616, 204);
    for (let i = 0; i <= 40; i++) { const x = 34 + i * 17.5; g.fillStyle = on && i <= n ? (i > 32 ? "#ffd36a" : "#5df0a0") : "#1d4636"; g.fillRect(x, 240, 9, i % 10 ? 18 : 30); }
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
        let o = new R(new Dc(w,h,d,1,Math.min(w,h,d)*.25), m);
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
    box(0.95, 1.05, 0.28, white, -2.05, 1.84, -D + 0.16);
    plane(0.5, 0.5, bm(ccsCrossTex()), -2.05, 1.89, -D + 0.305);
    box(0.06, 0.18, 0.04, steel, -1.70, 1.79, -D + 0.32);
    // ---- ผนังซ้าย: ตู้ไฟดูฟิล์มเอกซเรย์ (เปิดไฟตอนตรวจ) · ผนังขวา: ป้ายวัดสายตาแบบอุ้งเท้า ----
    box(0.08, 1.05, 1.62, mt2(15790320, 0.4), -W + 0.06, 3.15, 0.9);
    let xr = plane(1.5, 0.94, new be({ map: ccsXrayTex(), color: 9474192 }), -W + 0.11, 3.15, 0.9, Math.PI / 2);
    plane(0.8, 1.2, bm(ccsEyeChartTex()), W - 0.09, 3.1, 0.9, -Math.PI / 2);
    // ---- โต๊ะตรวจ (สแตนเลส) + เบาะฟ้ามีกาชาด ----
    let tx = -4.3,
      tz = 1.3,
      th = 0.72;
    box(1.45, 0.06, 0.82, steel, tx, th - 0.03, tz);
    box(1.38, 0.05, 0.75, mt2(0x79b9a6, 0.6), tx, th + 0.02, tz);
    plane(0.42, 0.42, bm(ccsCrossTex("#79b9a6")), tx, th + 0.047, tz).rotation.set(-Math.PI / 2, 0, 0);
    for (let [dx, dz] of [[-0.62, -0.32], [0.62, -0.32], [-0.62, 0.32], [0.62, 0.32]]) cyl(0.03, th - 0.06, steel, tx + dx, (th - 0.06) / 2, tz + dz);
    box(1.3,.055,.66,steel,tx,.22,tz);
    box(1.40,.10,.78,mt2(0x5d8c8c,.73),tx,th-.056,tz);
    for(const x of [-.61,.61])for(const z of [-.30,.30])cyl(.066,.046,mt2(0x526466,.64),tx+x,.036,tz+z);
    // บันไดเล็กให้น้องปีนขึ้นโต๊ะ
    box(0.5, 0.3, 0.42, mt2(0x79b9a6, 0.6), tx + 0.35, 0.15, tz + 0.66);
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
    const teal=mt2(0x146563), mint=mt2(0x64cbb7,.72), shell=mt2(0xfff6dc,.32);
    const deck=new J();
    G.add(deck);
    box(1.68,.078,1.23,teal,sx,.039,sz);
    box(1.47,.09,1.02,steel,sx,.105,sz);
    deck.add(box(1.64,.082,1.19,shell,sx,.176,sz),
             box(1.55,.024,1.1,mint,sx,.223,sz));
    const pad=ccsCvTex(512,356,g=>{
      g.fillStyle="rgba(22,94,94,.23)";
      for(let y=12;y<350;y+=16)for(let x=14;x<504;x+=16){
        if(Math.hypot(x-256,y-178)<97)continue;
        g.beginPath();g.arc(x,y,2.4,0,Math.PI*2);g.fill();
      }
      ccsPawDraw(g,256,178,150,"#fff9e4");
    });
    const print=plane(1.51,1.055,bm(pad),sx,.237,sz);
    print.rotation.x=-Math.PI/2;deck.add(print);
    box(.36,.09,.19,teal,sx,.05,sz-.68);
    cyl(.055,1.36,steel,sx,.74,sz-.69);
    cyl(.073,.21,mint,sx,.19,sz-.69);
    box(.97,.54,.16,teal,sx,1.56,sz-.69);
    box(.92,.5,.08,shell,sx,1.56,sz-.625);
    let scT=ccsScaleTex(),scD=plane(.76,.285,new be({map:scT}),sx,1.49,sz-.581);
    let lab=ccsCvTex(512,84,g=>{
      g.fillStyle="#146563";g.font="bold 56px Mitr,sans-serif";
      g.textAlign="center";g.textBaseline="middle";g.fillText("ชั่งน้ำหนัก",256,44);
    });
    plane(.76,.125,bm(lab),sx,1.712,sz-.58);
    // ---- v205: แท่นวางสมุดวัคซีน (ข้างเคาน์เตอร์) ----
    box(0.5, 0.9, 0.4, mt2(12884085, 0.6), -1.9, 0.45, -2.5);
    let bk = box(0.42, 0.04, 0.32, mt2(14829119, 0.5), -1.9, 0.93, -2.5);
    bk.rotation.x = -0.25;
    plane(0.34, 0.24, bm(ccsCvTex(128, 96, (g) => { (g.fillStyle = "#fff"), g.fillRect(0, 0, 128, 96), (g.fillStyle = "#e3262f"), (g.font = "bold 20px Mitr,sans-serif"), (g.textAlign = "center"), g.fillText("สมุดวัคซีน", 64, 34), (g.font = "40px Mitr,sans-serif"), g.fillText("💉📒", 64, 78); })), -1.9, 0.96, -2.5).rotation.set(-Math.PI / 2 - 0.25, 0, 0);
    // ---- ป้ายกาชาดบนพื้นหน้าประตู ----
    G.traverse((o) => ((o.userData.noMerge = !0), o.isMesh && (o.userData.noOcc = !0)));
    a.group.add(G);
    let O = a.origin;
    (a.solids.push({ x: O.x - 1.9, z: O.z - 2.5, hw: 0.27, hd: 0.22 }), a.solids.push({ x: O.x + tx, z: O.z + tz, hw: 0.78, hd: 0.46 }), a.solids.push({ x: O.x + mx, z: O.z + tz - 0.1, hw: 0.3, hd: 0.28 }), a.solids.push({ x: O.x + ix, z: O.z + iz, hw: 0.12, hd: 0.12 }));
    setTimeout(() => ccsWaitRoom(a), 0);
    ccsClinic = {
      a,
      G,
      xr,
      lampM,
      mon,
      monT,
      scD,
      scT,deck,load:0,
      table: new H(O.x + tx, th + 0.045, O.z + tz),
      tableFront: new H(O.x + tx + 0.35, 0, O.z + tz + 1.05),
      scale: new H(O.x + sx, 0, O.z + sz),
      book: new H(O.x - 1.9, 0, O.z - 2.0),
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
    if (ccsInClinic() && ccsExam?.vet) return ["⏩ ข้าม", vetSkip];
    if (!ccsInClinic() || ccsExam) return null;
    let C = ccsClinic;
    let wa = ccsWaitAction(d);
    if (wa) return wa;
    if (C.book && Math.hypot(d.pos.x - C.book.x, d.pos.z - C.book.z) < 1.2) return [`📒 สมุดวัคซีน (ตราประทับ ${ccsVacc().s.length}/${CCS_VACC_N})`, () => ccsVaccBook()];
    if (Math.hypot(d.pos.x - C.tableFront.x, d.pos.z - C.tableFront.z) < 1.5 || Math.hypot(d.pos.x - C.table.x, d.pos.z - C.table.z) < 1.25)
      return ["🩺 โต๊ะคุณหมอ · ตรวจสุขภาพ / DNA", chowClinicDesk];
    return null;
  }
  function ccsExamStart() {
    let C = ccsClinic,
      d = Le[0];
    if (!C || !d?.rig || ccsExam) return;
    if (ccsSafe(vetStart)) return;   // v370: คุณหมอเดินมาตรวจจริง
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
    ccsWaitTick(e);
    if(ccsInClinic())vetBreathe(C.a,e);
    let inC = ccsInClinic(),
      d = Le[0];
    // เครื่องวัดชีพจร: กราฟหัวใจวิ่ง (เร็วขึ้นตอนตรวจ)
    const dx=d?Math.abs(d.pos.x-C.scale.x):99,dz=d?Math.abs(d.pos.z-C.scale.z):99;
    const contact=inC&&!ccsExam&&j.jy<.02?Math.max(0,Math.min(1,(.86-dx)/.21,(.64-dz)/.2)):0;
    const target=contact?contact*Math.min(.068,.00195*ccsDogKg()):0;
    C.load+=(target-C.load)*(1-Math.exp(-e*(contact?14:9)));
    C.deck.position.y=-C.load;
    if (!inC && C.on) {
      C.on=C.shown=0;ccsScaleDraw(C.scT.userData.g,"-- kg");C.scT.needsUpdate=true;
    }
    if (inC) {
      ((C.ph = (C.ph ?? 0) + e * (ccsExam ? 150 : 90)), (C.mt = (C.mt ?? 0) - e));
      C.mt < 0 && ((C.mt = 0.08), ccsMonDraw(C.monT.userData.g, C.ph, ccsExam ? 118 : 92), (C.monT.needsUpdate = !0));
      // เครื่องชั่ง: ยืนนิ่งบนแท่น ~0.6 วิ → ตัวเลขขึ้นจอ + บอกผล
      let on = contact>.65;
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
      yw = x.vet ? VET.DY : Math.atan2(1.6, 2.4);
    if (x.t < x.dur) {
      (d.pos.set(x.at.x, 0, x.at.z), (j.jy = jy), (j.vy = 0), (d.dir = yw), (d.rig.yaw = yw), (d.spd = 0));
      x.t > 0.5 && !x.sat && ((x.sat = 1), x.vet ? Io(d.rig, "none") : ccsActPose("sit", x.dur - 0.5), ke("pop"));
      if (x.vet) ccsSafe(vetTick, e); else for (let k = 0; k < CCS_EXAM_STEPS.length; k++) {
        let [t0, msg, snd] = CCS_EXAM_STEPS[k];
        x.t >= t0 && x.step < k && ((x.step = k), rt(msg, d.pos.clone().setY(1.9), "cool"), ke(snd));
      }
      x.step >= 0 && x.step < 1 && x.t % 0.75 < e && ke("heart");
    } else {
      const vm = x.vet ? x.mode : null; x.vet && ccsSafe(vetEnd);
      ((j.jy = 0), d.pos.copy(x.back), Io(d.rig, "none"), (ccsExam = null));
      if (vm === "shot") return void (ccsSparkle?.(d.pos, 14), ke("sparkle"), ccsDogSay?.("happy"), ccsVaccStamp("💉 วัคซีน"));
      let first = z.examDay !== z.day;
      first && ((z.examDay = z.day), (z.vetBook = (z.vetBook ?? 0) + 1), (z.energy = Math.min(100, (z.energy ?? 0) + 20)), (z.clean = Math.min(100, (z.clean ?? 100) + 5)));
      let si = first ? ccsVaccStamp("🩺 ตรวจสุขภาพ", !1) : -1;   // v205: ตรวจครั้งแรกของวัน = ได้ตราประทับในสมุดวัคซีน
      (ccsSparkle?.(d.pos, 14), ke("sparkle"), ccsDogSay?.("happy"), ccsExamReport(first, x.kg, si), _t(z), Ei?.());
      ccsClinic && (ccsClinic.qn = (ccsClinic.qn ?? 7) + 1, ccsQueueDraw());
    }
  }
  function ccsExamReport(first, kg, si = -1) {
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
        bar("💪 พลัง", z.energy, "พักผ่อน/นอนหลับเติมพลัง") +
        bar("🫧 ความสะอาด", z.clean, "ไปอาบน้ำที่ร้านอาบน้ำตัดขนนะ") +
        `<p class="note">📒 สมุดสุขภาพ: ตรวจแล้ว ${z.vetBook ?? 0} ครั้ง${first ? " · 🎁 ตรวจวันนี้ได้ +20💪" : " · วันนี้ตรวจไปแล้ว (โบนัสวันละครั้ง)"}</p>${si >= 0 ? `<p class="note">📒 ได้ตราประทับในสมุดวัคซีน ดวงที่ ${si + 1}/${CCS_VACC_N}!</p>` : ""}<button class="btn" id="examOk">เยี่ยมเลย 🐾</button> <button class="btn" id="examBook">📒 สมุดวัคซีน</button>`,
    );
    it?.("examOk")?.addEventListener("click", qs);
    it?.("examBook")?.addEventListener("click", () => ccsVaccBook(si));
  }
  // กล้องตอนตรวจ: มองจากหน้าโต๊ะเฉียง ๆ เห็นน้องนั่งบนโต๊ะกับตู้เอกซเรย์ด้านหลัง
  function ccsExamCam(e) {
    let x = ccsExam;
    if (!x) return !1;
    if (x.vet) return vetCam(x, e);
    let a = x.at;
    ((x.cam ??= new H(a.x + 1.6, 1.95, a.z + 2.4)), Lt.position.copy(x.cam), Lt.lookAt(a.x - 0.2, 1.0, a.z - 0.1));
    return !0;
  }

  // ===== v205: สมุดวัคซีน — สะสมตราประทับ (ตรวจสุขภาพครั้งแรกของวัน / ฉีดวัคซีนวันละครั้ง) ครบแล้วรับของรางวัล =====
  var CCS_VACC_N = 10,
    CCS_VACC_RW = [
      [3, 150, "🦴 ขนมขัดฟัน + 150💰"],
      [6, 300, "🧸 300💰 + ความสนิทกับเพื่อน +3"],
      [10, 800, "🏅 เหรียญสุขภาพดีเด่น + 800💰"],
    ];
  function ccsVacc() {
    let v = (z.vacc ??= { s: [], got: [], vol: 1 });
    return v;
  }
  function ccsVaccStamp(src, show = !0) {
    let v = ccsVacc();
    if (v.s.length >= CCS_VACC_N) return (show && ccsVaccBook(), -1);
    (v.s.push({ d: z.day, src }), _t(z), ke("coin"));
    show && ccsVaccBook(v.s.length - 1);
    return v.s.length - 1;
  }
  // v380: ซื้อที่เคาน์เตอร์ → ตัดไปห้องตรวจทันที ไม่ต้องเดินไปเอง · เสร็จแล้วกลับมายืนที่เดิมหน้าเคาน์เตอร์
  const CCS_SERVICE380 = /^(bath|checkup|vaccine)$/;   // บริการ ซื้อได้ทีละครั้ง
  function ccsVetFromShop(mode) {
    if (!ccsInClinic() || ccsExam) return !1;
    const p = Le[0].pos.clone(), ok = ccsSafe(vetStart, mode);
    if (ok && ccsExam) ccsExam.back = p;
    return !!ok;
  }
  function ccsVaccShot() {
    if (z.vaccDay === z.day) return void De("💉 วันนี้ฉีดวัคซีนไปแล้ว พรุ่งนี้มาใหม่นะ (คืนเงินให้แล้ว)", 2400), (z.money += 60);
    z.vaccDay = z.day;
    let d = Le[0];
    if (ccsVetFromShop("shot")) return;
    (ccsActPose("sit", 2.2), rt("💉 ฉีดวัคซีนเรียบร้อย ไม่เจ็บเลย เก่งมาก!", d.pos.clone().setY(1.5), "cool"), ke("heart"));
    setTimeout(() => ccsVaccStamp("💉 วัคซีน"), 700);
  }
  function ccsVaccBook(fresh = -1) {
    let v = ccsVacc(),
      n = v.s.length,
      slot = (i) => {
        let s = v.s[i], rw = CCS_VACC_RW.find((q) => q[0] === i + 1);
        return `<div class="vst${s ? " on" : ""}${i === fresh ? " new" : ""}" style="position:relative;width:52px;height:52px;box-sizing:border-box;border-radius:50%;display:flex;flex-direction:column;align-items:center;justify-content:center;font-size:11px;line-height:1.1;${s ? "background:#fff0f0;border:3px solid #e3262f;color:#c0392b;transform:rotate(" + ((i * 37) % 24 - 12) + "deg)" : "border:3px dashed #d8c7a8;color:#b9a888"}">${s ? `<b style="font-size:17px">${s.src.split(" ")[0]}</b>วันที่ ${s.d}` : `<b style="font-size:18px">${i + 1}</b>`}${rw ? `<span style="position:absolute;bottom:-9px;right:-6px;font-size:16px">${v.got.includes(rw[0]) ? "✅" : "🎁"}</span>` : ""}</div>`;
      },
      rws = CCS_VACC_RW.map(([k, c, t]) => {
        let got = v.got.includes(k), can = n >= k && !got;
        return `<button class="bigbtn" data-vrw="${k}" ${can ? "" : "disabled"} style="${can ? "" : "opacity:.55"}">${got ? "✅ รับแล้ว" : can ? "🎁 รับรางวัล" : "🔒 ครบ " + k + " ดวง"} · ${t}</button>`;
      }).join("");
    Gi(
      "📒 สมุดวัคซีนของน้อง",
      `<style>.vst.new{animation:vstamp .5s ease-out}@keyframes vstamp{0%{transform:scale(2.4) rotate(-20deg);opacity:0}70%{transform:scale(.9)}100%{transform:scale(1)}}</style>
      <p class="note">เล่มที่ ${v.vol} · ตราประทับ ${n}/${CCS_VACC_N} · ได้ตราจากการ "ตรวจสุขภาพครั้งแรกของวัน" และ "ฉีดวัคซีน" (วันละครั้ง)</p>
      <div style="display:grid;grid-template-columns:repeat(5,52px);gap:12px 7px;justify-content:center;margin:10px 0 16px">${Array.from({ length: CCS_VACC_N }, (_, i) => slot(i)).join("")}</div>
      ${rws}${n >= CCS_VACC_N && v.got.length >= CCS_VACC_RW.length ? '<button class="bigbtn" data-vnew>📗 เริ่มสมุดเล่มใหม่</button>' : ""}`,
    );
    fresh >= 0 && ke("pop");
    document.querySelectorAll("[data-vrw]").forEach((b) =>
      b.addEventListener("click", () => {
        let k = +b.dataset.vrw, rw = CCS_VACC_RW.find((q) => q[0] === k);
        if (!rw || v.got.includes(k) || v.s.length < k) return;
        (v.got.push(k), (z.money += rw[1]), ke("coin"), ccsSparkle?.(Le[0].pos, 18));
        k === 3 && mi(20, 0);
        k === 6 && (z.compLove = (z.compLove ?? 0) + 3);
        k === 10 && ((z.vaccMedal = (z.vaccMedal ?? 0) + 1), ccsDogSay?.("happy"));
        (rt(`🎁 ${rw[2]}`, Le[0].pos.clone().setY(1.6), "big"), Ei(), _t(z), ccsVaccBook());
      }),
    );
    document.querySelector("[data-vnew]")?.addEventListener("click", () => ((z.vacc = { s: [], got: [], vol: v.vol + 1 }), _t(z), ccsVaccBook()));
  }
  // ===== v205: ห้องรอตรวจ — ม้านั่งยาว · หมา/แมวตัวอื่นนั่งรอคิว · กล่องใส่แมว · จอเรียกคิว =====
  function ccsQueueTex() {
    return ((ccsClinTex ||= {}).queue ??= ccsCvTex(512, 256, (g) => ccsQueueDrawG(g, 7)));
  }
  function ccsQueueDrawG(g, q) {
    ((g.fillStyle = "#0e2236"), g.fillRect(0, 0, 512, 256), (g.fillStyle = "#e3262f"), g.fillRect(0, 0, 512, 56));
    ((g.fillStyle = "#fff"), (g.font = "bold 34px Mitr,sans-serif"), (g.textAlign = "center"), (g.textBaseline = "middle"), g.fillText("🏥 เรียกคิวห้องตรวจ", 256, 30));
    ((g.fillStyle = "#ffd54a"), (g.font = "bold 92px Mitr,sans-serif"), g.fillText(String(q).padStart(2, "0"), 150, 150));
    ((g.fillStyle = "#9fe7ff"), (g.font = "bold 26px Mitr,sans-serif"), g.fillText("กำลังตรวจ", 150, 222));
    ((g.fillStyle = "#cfe3f2"), (g.font = "bold 24px Mitr,sans-serif"), g.fillText("รอคิวถัดไป", 390, 86));
    for (let k = 1; k <= 3; k++) ((g.fillStyle = k === 1 ? "#ffffff" : "#8fb3cf"), (g.font = "bold 40px Mitr,sans-serif"), g.fillText(String(q + k).padStart(2, "0"), 390, 92 + k * 46));
  }
  function ccsQueueDraw() {
    let t = ccsQueueTex();
    (ccsQueueDrawG(t.userData.g, ccsClinic?.qn ?? 7), (t.needsUpdate = !0));
  }
  function ccsWaitRoom(a) {
    let C = ccsClinic;
    if (!C || C.wr) return;
    let O = a.origin, G = C.G, D = o3 / 2, W = s3 / 2;
    // ม้านั่งรอ (ไม้+เบาะฟ้า) ชิดผนังขวา
    let wood = new X({ color: 12884085, roughness: 0.7 }), cush = new X({ color: 0x79b9a6, roughness: 0.8 }), steel = new X({ color: 13687518, roughness: 0.3, metalness: 0.8 });
    let bx = W - 1.25, bz0 = 0.9, bL = 3.2;
    let add = (o, x, y, zz) => (o.position.set(x, y, zz), (o.castShadow = !0), (o.receiveShadow = !0), G.add(o), o);
    add(new R(new Dc(.62,.08,bL,2,.038), wood), bx, 0.44, bz0 + bL / 2);
    add(new R(new Dc(.56,.06,bL-.10,2,.029), cush), bx, 0.5, bz0 + bL / 2);
    add(new R(new Dc(.10,.5,bL,2,.044), wood), bx + 0.3, 0.72, bz0 + bL / 2);
    for (let q of [0.15, bL / 2, bL - 0.15]) add(new R(new re(0.03, 0.03, 0.42, 8), steel), bx - 0.2, 0.21, bz0 + q), add(new R(new re(0.03, 0.03, 0.42, 8), steel), bx + 0.22, 0.21, bz0 + q);
    // กล่องใส่แมว (มีลูกกรงหน้า + ป้ายชื่อ) วางบนม้านั่ง
    let car = new J(), cm = new X({ color: 16745596, roughness: 0.5 });
    let at = (o, x, y, zz) => (o.position.set(x, y, zz), o);
    (car.add(new R(new Dc(.46,.34,.36,2,.085), cm)), car.add(at(new R(new Dc(.48,.05,.38,2,.022), new X({ color: 15724527, roughness: 0.5 })), 0, 0.19, 0)));
    for (let k = -2; k <= 2; k++) car.add(at(new R(new re(0.008, 0.008, 0.26, 4), steel), -0.235, 0, k * 0.06));
    let face = new R(new Te(0.22, 0.2), new be({ map: ccsCvTex(128, 128, (g) => { (g.fillStyle = "#2b2219"), g.fillRect(0, 0, 128, 128), (g.font = "84px Mitr,sans-serif"), (g.textAlign = "center"), (g.textBaseline = "middle"), g.fillText("🐱", 64, 70); }) }));
    ((face.position.set(-0.226, -0.01, 0)), (face.rotation.y = -Math.PI / 2), car.add(face));
    add(car, bx - 0.02, 0.7, bz0 + 2.75);
    // จอเรียกคิวบนผนังขวา
    let qs2 = new R(new Te(1.2, 0.6), new be({ map: ccsQueueTex() }));
    ((qs2.rotation.y = -Math.PI / 2), add(qs2, W - 0.1, 3.15, 3.1));
    add(new R(new ee(0.06, 0.66, 1.28), new X({ color: 2236962, roughness: 0.4 })), W - 0.06, 3.15, 3.1);
    // ตู้กดบัตรคิว
    add(new R(new ee(0.4, 1.1, 0.35), new X({ color: 15263976, roughness: 0.4 })), W - 1.0, 0.55, bz0 - 0.55);
    add(new R(new Te(0.28, 0.2), new be({ map: ccsCvTex(128, 96, (g) => { (g.fillStyle = "#1a6fa6"), g.fillRect(0, 0, 128, 96), (g.fillStyle = "#fff"), (g.font = "bold 22px Mitr,sans-serif"), (g.textAlign = "center"), g.fillText("กดบัตรคิว", 64, 40), g.fillText("🎫", 64, 76); }) })), W - 1.0, 0.85, bz0 - 0.37);
    G.traverse((o) => ((o.userData.noMerge = !0), o.isMesh && (o.userData.noOcc = !0)));
    a.solids.push({ x: O.x + bx, z: O.z + bz0 + bL / 2, hw: 0.36, hd: bL / 2 }, { x: O.x + W - 1.0, z: O.z + bz0 - 0.55, hw: 0.22, hd: 0.2 });
    C.bench = { x: bx, z0: bz0, y: 0.53 };
    C.wr = [];
    ccsQueueDraw();
  }
  // สัตว์ที่มารอคิว (สร้างตอนเข้าคลินิกและโมเดลโหลดแล้ว) — นั่ง/นอน/มองไปมา ทำท่าตามสมองท่าว่าง
  var CCS_WAITERS = [
    ["labrador", -0.75, 0.0, 1.25, "🐕 บัดดี้ · มาฉีดวัคซีน"],
    ["cat", 0.0, 1, 1.45, "🐈 ส้มโอ · ตรวจฟัน", 1.45],
    ["chihuahua", 0.0, 1, 2.2, "🐶 จิ๋ว · มาตัดเล็บ", 1.3],
    ["poodle", -0.95, 0.0, 3.0, "🐩 โมจิ · ตรวจหู"],
    ["bulldogpup", -1.6, 0.0, 2.05, "🐶 ตุ้บ · มาชั่งน้ำหนัก"],
  ];
  function ccsWaitSpawn() {
    let C = ccsClinic;
    if (!C?.wr || C.wr.length || typeof T1 == "undefined") return;
    let O = C.a.origin, B = C.bench;
    for (let [key, dx, onB, zz, tag, ks] of CCS_WAITERS) {
      let def = T1.find((q) => q.key === key), rig = null;
      try { rig = def?.make?.(); } catch (e) {}
      if (!rig?.root) continue;
      let p = new H(O.x + B.x + dx, onB ? B.y : 0, O.z + B.z0 + zz);
      ks && rig.root.scale.multiplyScalar(ks);
      (rig.root.position.copy(p), K.add(rig.root), rig.root.traverse((o) => o.isMesh && ((o.castShadow = !0), (o.renderOrder = 3))));
      rig.uni && rig.M ? 0 : ccsLifeOn?.(rig);
      C.wr.push({ rig, p, dir: -Math.PI / 2 + (Math.random() - 0.5) * 0.6, tag, sat: 0, lt: 2 + Math.random() * 5 });
    }
  }
  function ccsWaitTick(e) {
    let C = ccsClinic;
    if (!C?.wr) return;
    let inC = ccsInClinic();
    inC && !C.wr.length && (C.spT = (C.spT ?? 0) + e) > 0.5 && ((C.spT = -8), ccsWaitSpawn());
    for (let w of C.wr) {
      w.rig.root.visible = inC;
      if (!inC) continue;
      w.rig.root.position.copy(w.p);
      if (w.rig.uni && w.rig.M) {
        (w.sat || ((w.sat = 1), Io(w.rig, "sit")), (w.lt -= e) < 0 && ((w.lt = 4 + Math.random() * 6), Io(w.rig, ["sit", "lie", "sit", "tilt", "sniff"][Math.floor(Math.random() * 5)] ?? "sit")));
      }
      Qi(w.rig, e, 0, w.dir);
    }
  }
  // ปุ่มเหลืองใกล้ม้านั่ง → คุยกับสัตว์ที่รอคิว · ใกล้เคาน์เตอร์ → สมุดวัคซีน
  function ccsWaitAction(d) {
    let C = ccsClinic;
    if (!C?.wr?.length || !ccsInClinic()) return null;
    let best = null, bd = 1.3;
    for (let w of C.wr) {
      let q = Math.hypot(d.pos.x - w.p.x, d.pos.z - w.p.z);
      q < bd && ((bd = q), (best = w));
    }
    return best ? [`👋 ทักทาย ${best.tag.split(" · ")[0]}`, () => {
      let lines = ["รอคิวนานจัง แต่ไม่กลัวหมอนะ!", "ได้บัตรคิวที่ " + ((C.qn ?? 7) + 1 + C.wr.indexOf(best)) + " แหละ", "หมอใจดีมาก ฉีดยาไม่เจ็บเลย", "เดี๋ยวตรวจเสร็จจะได้ขนมนะ 😋"];
      (rt(`${best.tag} : ${lines[Math.floor(Math.random() * lines.length)]}`, best.p.clone().setY(1.25), "cool"), ke("pop"), ccsActPose("happy", 1.4), best.rig.uni && best.rig.M && Io(best.rig, "happy"));
    }] : null;
  }
