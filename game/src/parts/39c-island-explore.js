  // v263: ล่องเรือไปสำรวจเกาะ · ขุดหาของลับที่เอากลับมาใช้ได้ · ปลูกหญ้าทะเลให้ Manatee · ระดับนักสำรวจทะเล
  //   เกาะหินปูน (limestone.bin) อยู่ที่ (-60, Rt+242) · อ่าวมีหาดทรายหันหน้าเข้าสะพานพอดี
  //   พื้นเกาะคำนวณจากตาข่ายเกาะเป็น heightmap 0.5 ม. แล้วต่อเข้ากับ ba() ซึ่งเป็นช่องพื้นเดินได้ของเกม
  const ISLE = { ox: -60, oz: Rt + 242, R: .5, x0: -157, z0: -86, W: 645, H: 357 };
  const ISLE_SPOTS = [
    { id: "pool", ic: "🫧", n: "แอ่งน้ำขึ้นน้ำลง", lx: 108, lz: 18, rank: 1, first: { seed: 3 }, daily: "seed", hint: "ปลายหาดฝั่งตะวันออก" },
    { id: "drift", ic: "🪵", n: "ขอนไม้ลอยมาเกยหาด", lx: 38, lz: 17, rank: 1, first: { spyglass: 1 }, daily: "coin", hint: "ปลายหาดฝั่งตะวันตก" },
    { id: "palm", ic: "🌴", n: "ดงมะพร้าวหลังหาด", lx: 75, lz: 30, rank: 1, first: { coconut: 2 }, daily: "coconut", hint: "เดินขึ้นเนินหลังหาด" },
    { id: "cape", ic: "🌊", n: "แหลมใต้", lx: 5, lz: -35, rank: 2, first: { conch: 1 }, daily: "pearl", hint: "แหลมที่ยื่นลงทะเลทางใต้" },
    { id: "ridge", ic: "⛰️", n: "สันเขาตะวันออก", lx: 125, lz: 40, rank: 2, first: { map1: 1 }, daily: "coin", hint: "สันเขาฝั่งตะวันออก" },
    { id: "meadow", ic: "🌼", n: "ทุ่งหญ้าฝั่งเหนือ", lx: 60, lz: 60, rank: 2, first: { pearl: 1 }, daily: "seed", hint: "ทุ่งโล่งหลังเนินด้านเหนือ" },
    { id: "falls", ic: "💧", n: "ริมผาน้ำตก", lx: -50, lz: -1, rank: 3, first: { map2: 1 }, daily: "coin", hint: "บนหน้าผาตรงที่น้ำตกไหลลง" },
    { id: "west", ic: "🦴", n: "แหลมตะวันตก", lx: -130, lz: 20, rank: 3, first: { bone: 3 }, daily: "bone", hint: "สุดเกาะทางตะวันตก" },
    { id: "summit", ic: "🏔️", n: "ยอดเขาสูงสุด", lx: -70, lz: 48, rank: 4, first: { map3: 1 }, daily: "pearl", hint: "จุดสูงสุดของเกาะ" },
    { id: "vault", ic: "🏴‍☠️", n: "หลุมยุบกลางเกาะ", lx: -12, lz: 27, rank: 5, chest: true, hint: "ขอบหลุมยุบกลางเกาะ · ต้องมีแผนที่ครบ 3 ชิ้น" },
  ];
  const ISLE_ITEMS = {
    seed: { ic: "🌱", n: "เมล็ดหญ้าทะเล" }, spyglass: { ic: "🔭", n: "กล้องส่องทางไกลโบราณ" }, coconut: { ic: "🥥", n: "มะพร้าว" },
    conch: { ic: "📯", n: "สังข์ทอง" }, pearl: { ic: "🦪", n: "ไข่มุก" },
    map1: { ic: "🗺️", n: "แผนที่ชิ้นที่ 1" }, map2: { ic: "🗺️", n: "แผนที่ชิ้นที่ 2" }, map3: { ic: "🗺️", n: "แผนที่ชิ้นที่ 3" },
  };
  const ISLE_RANKS = [
    { xp: 0, t: "มือใหม่ริมหาด", u: "ล่องเรือไปเกาะได้ · จุดค้นหาริมหาด 3 จุด" },
    { xp: 40, t: "นักพายเรือ", u: "ค่าเรือฟรี · เปิดจุดค้นหาแหลมใต้ สันเขา และทุ่งหญ้า" },
    { xp: 110, t: "นักล่าขุมทรัพย์ฝึกหัด", u: "เปิดริมผาน้ำตกกับแหลมตะวันตก · แปลงปลูกหญ้าทะเลเพิ่มเป็น 8 แปลง" },
    { xp: 200, t: "นักสำรวจเกาะ", u: "เปิดยอดเขาสูงสุด" },
    { xp: 320, t: "ผู้พิทักษ์ทะเล", u: "เปิดหีบสมบัติในหลุมยุบกลางเกาะ" },
    { xp: 470, t: "กัปตันน้องหมา", u: "ของที่หาได้รายวันบนเกาะเพิ่มเป็น 2 เท่า" },
    { xp: 650, t: "ตำนานแห่งท้องทะเล", u: "ฉายาสูงสุดของนักสำรวจ" },
  ];
  const ISLE_FARE = 20, ISLE_RIDE_SPEED = 12, ISLE_STAGE_MS = 5 * 60 * 1000;
  const ISLE_PLOTS = [[-4.8, 10.2], [-6.6, 10.8], [-8.4, 11.4], [-10.2, 12], [-5.4, 12.8], [-7.2, 13.4], [-9, 14], [-10.8, 14.6]].map(([x, zz]) => new H(x, 0, Rt + zz));
  const ISLE_PIER_MOOR = new H(3.25, 0, Rt + 19.6);
  let ccsIsleData = null, ccsIsleHM = null, ccsIsleBoat = null, ccsIsleFx = null, ccsIsleOn = false, ccsIsleSeen = false;

  function ccsIsleSave() {
    z.isle ??= {};
    const s = z.isle;
    s.xp ??= 0; s.items ??= {}; s.found ??= {}; s.daily ??= {}; s.plots ??= []; s.boatAt ??= "pier";
    return s;
  }
  function ccsIsleRank(xp = ccsIsleSave().xp) {
    let r = 0; ISLE_RANKS.forEach((k, i) => { if (xp >= k.xp) r = i; }); return r + 1;
  }
  function ccsIsleXP(n, why) {
    const s = ccsIsleSave(), before = ccsIsleRank();
    s.xp += n; _t(z);
    const after = ccsIsleRank();
    rt(`🧭 +${n} นักสำรวจ`, Le[0].pos.clone().setY(2.1));
    if (after > before) {
      const r = ISLE_RANKS[after - 1];
      setTimeout(() => { De(`🎖️ ระดับนักสำรวจ ${after}: ${r.t}! ปลดล็อก ${r.u}`, 4200); ke("heart"); }, 900);
      ccsIslePlotsBuild();
    }
  }
  function ccsIsleGive(items, pos) {
    const s = ccsIsleSave(), got = [];
    for (const [k, n] of Object.entries(items)) {
      if (k === "coin") { z.money = (z.money ?? 0) + n; got.push(`💰${n}`); continue; }
      if (k === "bone") { j.bones = (j.bones ?? 0) + n; got.push(`🦴${n}`); continue; }
      s.items[k] = (s.items[k] ?? 0) + n; got.push(`${ISLE_ITEMS[k].ic}${n > 1 ? "×" + n : ""}`);
    }
    _t(z); Ei?.();
    if (pos) rt(got.join(" "), pos.clone().setY(pos.y + 1.4), "big");
    return got.join(" ");
  }

  // ---------- พื้นเกาะ ----------
  function ccsIsleBuildHM() {
    if (ccsIsleHM || !ccsIsleData) return;
    const { pos, indices } = ccsIsleData, { R, x0, z0, W, H: Hh } = ISLE, hm = new Float32Array(W * Hh).fill(-99);
    for (let t = 0; t < indices.length; t += 3) {
      const a = indices[t] * 3, b = indices[t + 1] * 3, c = indices[t + 2] * 3;
      const ax = pos[a], ay = pos[a + 1], az = pos[a + 2], bx = pos[b], by = pos[b + 1], bz = pos[b + 2], cx = pos[c], cy = pos[c + 1], cz = pos[c + 2];
      const d = (bz - cz) * (ax - cx) + (cx - bx) * (az - cz);
      if (Math.abs(d) < 1e-9) continue;
      const i0 = Math.max(0, Math.ceil((Math.min(ax, bx, cx) - x0) / R)), i1 = Math.min(W - 1, Math.floor((Math.max(ax, bx, cx) - x0) / R));
      const j0 = Math.max(0, Math.ceil((Math.min(az, bz, cz) - z0) / R)), j1 = Math.min(Hh - 1, Math.floor((Math.max(az, bz, cz) - z0) / R));
      for (let jj = j0; jj <= j1; jj++) {
        const gz = z0 + jj * R;
        for (let ii = i0; ii <= i1; ii++) {
          const gx = x0 + ii * R;
          const l1 = ((bz - cz) * (gx - cx) + (cx - bx) * (gz - cz)) / d, l2 = ((cz - az) * (gx - cx) + (ax - cx) * (gz - cz)) / d, l3 = 1 - l1 - l2;
          if (l1 < -1e-4 || l2 < -1e-4 || l3 < -1e-4) continue;
          const y = l1 * ay + l2 * by + l3 * cy, k = jj * W + ii;
          if (y > hm[k]) hm[k] = y;
        }
      }
    }
    ccsIsleHM = hm;
  }
  function ccsIsleLocalH(lx, lz) {
    const { R, x0, z0, W, H: Hh } = ISLE, fx = (lx - x0) / R, fz = (lz - z0) / R;
    const i = Math.floor(fx), jj = Math.floor(fz);
    if (i < 0 || jj < 0 || i >= W - 1 || jj >= Hh - 1) return -99;
    const u = fx - i, v = fz - jj, k = jj * W + i, hm = ccsIsleHM;
    const a = hm[k], b = hm[k + 1], c = hm[k + W], d = hm[k + W + 1];
    if (a < -50 || b < -50 || c < -50 || d < -50) return Math.max(a, b, c, d);
    return (a * (1 - u) + b * u) * (1 - v) + (c * (1 - u) + d * u) * v;
  }
  // ความสูงพื้นจริง (world y) ถ้าเป็นแผ่นดินที่เดินได้ · ทะเล/หน้าผาชันคืน null
  function ccsIsleGround(x, zz) {
    if (!ccsIsleHM) return null;
    const lx = x - ISLE.ox, lz = zz - ISLE.oz;
    if (lz < -82 || lz > 88 || lx < -150 || lx > 160) return null;
    // v264: ท่าเทียบเรือไม้ยื่นลงน้ำเดินได้ · สิ่งก่อสร้างใหญ่กันไม่ให้เดินทะลุ
    const Jt = typeof ISLE_JETTY !== "undefined" ? ISLE_JETTY : null;
    if (Jt && lx > Jt.x0 && lx < Jt.x1 && lz > Jt.z0 && lz < Jt.z1) return Ph + Jt.y;
    const h = ccsIsleLocalH(lx, lz);
    if (h < .3) return null;
    if (typeof ISLE_BLOCKS !== "undefined") for (const b of ISLE_BLOCKS) if ((lx - b.x) ** 2 + (lz - b.z) ** 2 < b.r * b.r) return null;
    const dx = ccsIsleLocalH(lx + .5, lz) - ccsIsleLocalH(lx - .5, lz), dz = ccsIsleLocalH(lx, lz + .5) - ccsIsleLocalH(lx, lz - .5);
    if (Math.hypot(dx, dz) > 1.6) return null;
    return Ph + h;
  }
  const ccsIsleWorld = (s) => new H(ISLE.ox + s.lx, Ph + ccsIsleLocalH(s.lx, s.lz), ISLE.oz + s.lz);
  function ccsIsleReady(data) {
    ccsIsleData = data;
    ccsIsleBuildHM();
    ba = ccsIsleGround;
    ccsIsleBuildWorld();
  }

  // ---------- เรือ ----------
  // v264: เรือหางยาวของลุงทะเล — หัวเรืองอนประดับผ้าสามสีกับพวงมาลัย หลังคากันแดด เครื่องยนต์หางยาว
  function ccsIsleWoodTex() {
    return ccsTexC(512, 256, (g, w, h) => {
      g.fillStyle = "#9a6a3e"; g.fillRect(0, 0, w, h);
      for (let k = 0; k < 8; k++) {   // แผ่นไม้ตามความยาวเรือ
        const y = k * h / 8, tone = 145 + ((k * 37) % 40);
        g.fillStyle = `rgb(${tone},${Math.round(tone * .68)},${Math.round(tone * .42)})`; g.fillRect(0, y, w, h / 8);
        g.fillStyle = "#4a2d17"; g.fillRect(0, y, w, 2);
        for (let q = 0; q < 26; q++) {
          g.strokeStyle = `rgba(70,40,20,${.08 + Math.random() * .14})`; g.lineWidth = 1 + Math.random();
          const yy = y + 3 + Math.random() * (h / 8 - 5), x0 = Math.random() * w;
          g.beginPath(); g.moveTo(x0, yy); g.bezierCurveTo(x0 + 60, yy + 3 * Math.random(), x0 + 120, yy - 3 * Math.random(), x0 + 200, yy); g.stroke();
        }
        g.fillStyle = "#3a2412"; for (let q = 0; q < 5; q++) g.fillRect(Math.random() * w, y + h / 16, 3, 3);   // หมุด
      }
    });
  }
  function ccsIsleMakeBoat() {
    const g = new J(), L = 6.6, N = 40, M = 12, verts = [], cols = [], uvs = [], idx = [];
    const width = t => .74 * (t < .1 ? .74 + 2.6 * t : 1) * (1 - Math.pow(Math.max(0, (t - .5) / .5), 1.9));
    const sheer = t => .56 + .22 * Math.pow(Math.max(0, (t - .55) / .45), 2) + 1.15 * Math.pow(Math.max(0, (t - .86) / .14), 2.4);
    const keel = t => -.36 * Math.pow(Math.sin(Math.PI * Math.min(1, Math.max(.06, t))), .35) - .04;
    for (let i = 0; i <= N; i++) {
      const t = i / N, zz = (t - .5) * L, w = width(t), top = sheer(t), bot = keel(t);
      for (let k = 0; k <= M; k++) {
        const a = (k / M) * Math.PI - Math.PI / 2, c = Math.cos(a);
        const y = top - (top - bot) * Math.pow(c, 1.5);
        verts.push(w * Math.sin(a) * (1 - .12 * c), y, zz + (t > .86 ? -.18 * (1 - c) * (t - .86) / .14 : 0));
        uvs.push(t * 3, k / M);
        const band = y > top - .13 ? [.12, .38, .78] : y > top - .19 ? [.96, .95, .9] : y < -.18 ? [.42, .2, .14] : [1, 1, 1];
        cols.push(...band);
        if (i < N && k < M) { const p = i * (M + 1) + k; idx.push(p, p + M + 1, p + 1, p + 1, p + M + 1, p + M + 2); }
      }
    }
    const geo = new qe();
    geo.setAttribute("position", new Fe(verts, 3)); geo.setAttribute("color", new Fe(cols, 3)); geo.setAttribute("uv", new Fe(uvs, 2));
    geo.setIndex(idx); geo.computeVertexNormals();
    const woodMap = ccsIsleWoodTex(); woodMap.wrapS = woodMap.wrapT = gn; woodMap.anisotropy = 4;
    const hull = new R(geo, new X({ map: woodMap, vertexColors: true, side: Ke, roughness: .62 }));
    hull.castShadow = hull.receiveShadow = true; g.add(hull);
    const wood = new X({ map: woodMap, color: 0xc89a6a, roughness: .7 }), dark = new X({ color: 0x3b2a1e, roughness: .8 });
    // ราวกราบเรือตามแนวโค้ง
    for (const side of [-1, 1]) {
      const pts = []; for (let i = 0; i <= 24; i++) { const t = .02 + i / 24 * .9; pts.push(new H(side * width(t) * .99, sheer(t) + .02, (t - .5) * L)); }
      const rail = new R(new Yi(new Xi(pts), 48, .045, 6, false), dark); rail.castShadow = true; g.add(rail);
    }
    const floor = new R(new ee(1.0, .04, 4.6), wood); floor.position.set(0, -.12, -.2); g.add(floor);
    for (const zz of [-2.35, -.6, 1.2]) { const seat = new R(new ee(width(.5 + zz / L) * 1.9, .07, .34), wood); seat.position.set(0, .3, zz); seat.castShadow = true; g.add(seat); }
    // หลังคากันแดดลายทาง
    const stripe = ccsTexC(256, 64, (c, w, h) => { for (let k = 0; k < 8; k++) { c.fillStyle = k % 2 ? "#f4f1e6" : "#2f7fc9"; c.fillRect(k * w / 8, 0, w / 8, h); } c.fillStyle = "#e5553b"; c.fillRect(0, h - 8, w, 8); });
    const roof = new R(new re(1.05, 1.05, 2.4, 18, 1, true, Math.PI - 1.05, 2.1), new X({ map: stripe, side: Ke, roughness: .85 }));
    roof.rotation.set(Math.PI / 2, 0, 0); roof.scale.set(.62, 1, .28); roof.position.set(0, 1.58, .35); g.add(roof);
    const poles = [];
    for (const x of [-.55, .55]) for (const zz of [-.8, 1.5]) { const pole = new R(new re(.025, .025, 1.45, 6), dark); pole.position.set(x * (zz > 0 ? .9 : 1), 1.0, zz); g.add(pole); poles.push(pole); }
    // หัวเรือ: ผ้าสามสีกับพวงมาลัย
    const tipT = .995, tip = new H(0, sheer(tipT) - .05, (tipT - .5) * L - .17);
    const ribbons = [];
    [0xff4f8b, 0xffd23f, 0x3cc47c, 0xff7a2f, 0x9b6bff].forEach((col, k) => {
      const rb = new R(new Te(.09, .75, 1, 6), new X({ color: col, side: Ke, roughness: .9 }));
      rb.geometry.translate(0, -.375, 0); rb.position.copy(tip).add(new H((k - 2) * .05, .02, -.05)); g.add(rb); ribbons.push(rb);
    });
    const garland = new J(); garland.position.copy(tip).add(new H(0, -.25, -.12));
    for (let k = 0; k < 14; k++) {
      const a = k / 14 * Math.PI * 2, f = new R(new we(.055, 7, 5), new X({ color: k % 3 ? 0xffa21a : 0xffe36e, roughness: .8 }));
      f.position.set(Math.cos(a) * .2, Math.sin(a) * .2 * .55 - .1, Math.sin(a) * .06); garland.add(f);
    }
    g.add(garland);
    // เครื่องยนต์หางยาว: ตัวเครื่องบนแกนหมุน + เพลายาวลงน้ำ + ใบพัด + คันบังคับ
    const motor = new J(); motor.position.set(0, .62, -3.15); g.add(motor);
    const red = new X({ color: 0xd8352a, roughness: .45, metalness: .25 }), steel = new X({ color: 0x9aa3ab, roughness: .35, metalness: .7 });
    const block = new R(new ee(.42, .36, .55), red); block.position.set(0, .12, 0); block.castShadow = true; motor.add(block);
    const head = new R(new re(.13, .13, .5, 12), steel); head.rotation.z = Math.PI / 2; head.position.set(0, .34, .02); motor.add(head);
    const tank = new R(new re(.12, .12, .36, 12), red); tank.rotation.x = Math.PI / 2; tank.position.set(0, .4, -.18); motor.add(tank);
    const shaft = new R(new re(.035, .035, 3.4, 8), steel); shaft.rotation.x = Math.PI / 2 - .26; shaft.position.set(0, -.38, -1.62); motor.add(shaft);
    const prop = new J(); prop.position.set(0, -.82, -3.27); motor.add(prop);
    for (let k = 0; k < 3; k++) { const blade = new R(new ee(.05, .26, .02), steel); blade.position.y = .12; const hub = new J(); hub.rotation.z = k * 2.094; hub.add(blade); prop.add(hub); }
    const tiller = new R(new re(.025, .025, 1.1, 6), dark); tiller.rotation.x = Math.PI / 2 + .35; tiller.position.set(0, .3, .62); motor.add(tiller);
    const grip = new R(new re(.04, .04, .18, 8), new X({ color: 0x222222 })); grip.rotation.x = Math.PI / 2 + .35; grip.position.set(0, .12, 1.12); motor.add(grip);
    g.traverse(o => { if (o.isMesh) o.castShadow = true; });
    g.userData = { ribbons, prop, motor, garland, roof, poles };
    return g;
  }
  // ลุงทะเล: ตัวละครชุดเดียวกับชาวเมือง หมวกกัปตัน เสื้อกั๊กกะลาสี เครางาม
  function ccsIsleMakeUncle() {
    if (typeof ko === "undefined" || !ko) return null;
    try {
      const rig = Zr(["Body_10", "Ears_10", "Male_Emotion_Happy_01", "Hat_19", "Outwear_06", "Pants_03", "Shoe_Slippers_02", "Beard_02"], 1.5);
      K.add(rig.root); return rig;
    } catch (e) { console.warn("Uncle", e); return null; }
  }
  const ISLE_UNCLE_LINES = {
    go: ["ลุงทะเล: จับให้แน่นนะข้าวต้ม ออกเรือล่ะ! ⛵", "ลุงทะเล: วันนี้คลื่นสวย ไปเกาะกันเลย 🌊", "ลุงทะเล: ระวังหมวกปลิวนะเจ้าตัวฟู!"],
    arrive: ["ลุงทะเล: ถึงอ่าวพระจันทร์แล้ว ลุงรอตรงท่าเทียบเรือนะ ⚓", "ลุงทะเล: ไปสำรวจให้สนุก กลับมาเรียกลุงได้เลย", "ลุงทะเล: ลองดมกลิ่นหาของลับดูสิ 👃"],
    back: ["ลุงทะเล: กลับบ้านกัน วันนี้ได้อะไรมาบ้าง?", "ลุงทะเล: เหนื่อยไหม นั่งพักในเรือได้เลย"],
    home: ["ลุงทะเล: ถึงท่าแล้ว ไว้ไปเกาะกันอีกนะ 👋"],
  };
  const ccsIsleSay = k => { const l = ISLE_UNCLE_LINES[k]; De(l[Math.floor(Math.random() * l.length)], 3000); };
  function ccsIsleCovePoints() {
    return { moor: new H(ISLE.ox + 70.1, 0, ISLE.oz + 7.2), land: new H(ISLE.ox + 68.2, 0, ISLE.oz + 9.6) };
  }
  function ccsIsleBuildWorld() {
    if (ccsIsleBoat) return;
    const boat = ccsIsleMakeBoat(); K.add(boat);
    ccsIsleBoat = { boat, riding: false, rider: new H(), t: 0, yaw: 0, bob: Math.random() * 6, uncle: ccsIsleMakeUncle(), seat: new H(), spin: 0 };
    ccsIsleFx = ccsIsleMakeFx();
    ccsIslePlotsBuild();
    ccsIslePlaceBoat();
  }
  function ccsIslePlaceBoat() {
    const s = ccsIsleSave(), B = ccsIsleBoat; if (!B || B.riding) return;
    const c = ccsIsleCovePoints();
    if (s.boatAt === "cove") { B.boat.position.copy(c.moor); B.yaw = Math.PI; }
    else { B.boat.position.copy(ISLE_PIER_MOOR); B.yaw = 0; }
    B.boat.rotation.set(0, B.yaw, 0);
  }
  function ccsIsleRideStart(dir) {
    const B = ccsIsleBoat, s = ccsIsleSave(); if (!B || B.riding) return;
    if (dir === "go") {
      const free = ccsIsleRank() >= 2;
      if (!free && (z.money ?? 0) < ISLE_FARE) return void De(`ค่าเรือ ${ISLE_FARE}💰 ยังไม่พอนะ`, 2200);
      if (!free) { z.money -= ISLE_FARE; Ei?.(); }
    }
    const c = ccsIsleCovePoints();
    const a = dir === "go" ? ISLE_PIER_MOOR.clone() : c.moor.clone(), d = dir === "go" ? c.moor.clone() : ISLE_PIER_MOOR.clone();
    const p1 = dir === "go" ? new H(a.x + 3, 0, a.z + 45) : new H(a.x - 2, 0, a.z - 35);
    const p2 = dir === "go" ? new H(d.x - 4, 0, d.z - 55) : new H(d.x + 3, 0, d.z + 45);
    B.path = [a, p1, p2, d]; B.dir = dir; B.t = 0; B.riding = true;
    B.len = a.distanceTo(p1) + p1.distanceTo(p2) + p2.distanceTo(d);
    j.yaw = B.yaw + Math.PI - .75; j.pitch = .42;
    qs(); ke("pop");
    ccsIsleSay(dir === "go" ? "go" : "back");
    Ai?.("boat");
  }
  function ccsIsleBezier(P, t, out) {
    const u = 1 - t;
    return out.set(0, 0, 0).addScaledVector(P[0], u * u * u).addScaledVector(P[1], 3 * u * u * t).addScaledVector(P[2], 3 * u * t * t).addScaledVector(P[3], t * t * t);
  }
  const ccsIsleTmp = new H(), ccsIsleTmp2 = new H();
  function ccsIsleBoatTick(dt) {
    const B = ccsIsleBoat; if (!B) return;
    B.bob += dt;
    const bp = B.boat.position;
    if (B.riding) {
      const dur = B.len / ISLE_RIDE_SPEED + 3;
      B.t = Math.min(1, B.t + dt / dur);
      const k = B.t < .5 ? 2 * B.t * B.t : 1 - Math.pow(-2 * B.t + 2, 2) / 2;
      ccsIsleBezier(B.path, k, bp);
      ccsIsleBezier(B.path, Math.min(1, k + .01), ccsIsleTmp);
      if (k < .995) B.yaw += Math.atan2(Math.sin(Math.atan2(ccsIsleTmp.x - bp.x, ccsIsleTmp.z - bp.z) - B.yaw), Math.cos(Math.atan2(ccsIsleTmp.x - bp.x, ccsIsleTmp.z - bp.z) - B.yaw)) * Math.min(1, dt * 2.5);
      const speed = Math.sin(Math.PI * B.t);
      if (Math.random() < dt * 22 * speed) {
        const back = ccsIsleTmp2.set(bp.x - Math.sin(B.yaw) * 2.4, 0, bp.z - Math.cos(B.yaw) * 2.4);
        try { ccsRipDrop(back.x, back.z, .7, .05 * speed); ccsWEmit(3, back.x + (Math.random() - .5) * .6, Ph + .05, back.z, 0, .2, 0, 1.4, .25, .9, 0, .5, 0); } catch (e) {}
      }
      if (Math.random() < dt * 10 * speed) {
        const side = Math.random() < .5 ? -1 : 1;
        try { ccsWDrop(bp.x + Math.sin(B.yaw) * 1.9 + Math.cos(B.yaw) * .5 * side, Ph + .2, bp.z + Math.cos(B.yaw) * 1.9 - Math.sin(B.yaw) * .5 * side, Math.cos(B.yaw) * side * 1.4, 1.2 + Math.random(), -Math.sin(B.yaw) * side * 1.4, .03, Ph, 1, 0, .8, .4); } catch (e) {}
      }
      if (B.t >= 1) ccsIsleArrive();
    }
    const sea = ccsSeaH(bp.x, bp.z);
    bp.y = sea - .06 + .05 * Math.sin(B.bob * 1.7);
    const fx = Math.sin(B.yaw), fz = Math.cos(B.yaw);
    const pitch = (ccsSeaH(bp.x - fx * 1.6, bp.z - fz * 1.6) - ccsSeaH(bp.x + fx * 1.6, bp.z + fz * 1.6)) * .25 + .04 * Math.sin(B.bob * 1.3);
    const roll = (ccsSeaH(bp.x + fz * .7, bp.z - fx * .7) - ccsSeaH(bp.x - fz * .7, bp.z + fx * .7)) * .4 + .05 * Math.sin(B.bob * 1.1 + 1);
    B.boat.rotation.set(pitch, B.yaw, roll, "YXZ");
    B.boat.updateMatrixWorld();
    B.rider.set(0, .36, .55).applyMatrix4(B.boat.matrixWorld);
    // ลุงทะเลนั่งท้ายเรือจับคันบังคับ · ใบพัด ผ้า และเครื่องยนต์ขยับตามความเร็ว
    const U = B.boat.userData, pace = B.riding ? Math.sin(Math.PI * B.t) : 0;
    B.spin += dt * (4 + 40 * pace); U.prop.rotation.z = B.spin;
    U.motor.rotation.y = B.riding ? .08 * Math.sin(B.bob * .7) : .02 * Math.sin(B.bob * .4);
    U.motor.position.y = .62 + (B.riding ? .012 * Math.sin(B.bob * 60) : 0);
    U.ribbons.forEach((rb, k) => { rb.rotation.x = -.15 - pace * .9 + .22 * Math.sin(B.bob * (5 + k) + k); rb.rotation.z = .12 * Math.sin(B.bob * 3.3 + k * 1.7); });
    U.garland.rotation.z = .1 * Math.sin(B.bob * 2.1);
    if (!B.uncle && ccsIsleBoat) B.uncle = ccsIsleMakeUncle();
    if (B.uncle) {
      B.seat.set(0, .3, -2.45).applyMatrix4(B.boat.matrixWorld);
      B.uncle.root.position.copy(B.seat);
      try { ccsGuestSeat(B.uncle, dt, B.yaw, .42); } catch (e) {}
      B.uncle.root.rotation.x = B.boat.rotation.x; B.uncle.root.rotation.z = B.boat.rotation.z;
      const d = Le[0]?.pos ? Le[0].pos.distanceTo(B.seat) : 99;
      B.uncle.root.visible = d < 160 || B.riding;
      if (!B.riding && d < 6 && Math.random() < dt * .15) B.uncle.person?.set("happy");
    }
  }
  function ccsIsleBoatStep(dog) {
    const B = ccsIsleBoat;
    dog.pos.set(B.rider.x, 0, B.rider.z);
    j.jy = 0; j.vy = 0; dog.spd = 0;
    dog.dir = B.yaw; dog.rig.yaw = B.yaw;
  }
  function ccsIsleBoatCamera() {
    const { x, y, z: zz } = ccsIsleBoat.rider, radius = 7.5, flat = Math.cos(j.pitch) * radius;
    Lt.position.set(x + Math.sin(j.yaw) * flat, y + 1.6 + Math.sin(j.pitch) * radius, zz + Math.cos(j.yaw) * flat);
    Lt.lookAt(x, y + .6, zz);
  }
  function ccsIsleArrive() {
    const B = ccsIsleBoat, s = ccsIsleSave(), dog = Le[0];
    B.riding = false;
    const toIsland = B.dir === "go";
    s.boatAt = toIsland ? "cove" : "pier"; _t(z);
    ccsIslePlaceBoat();
    const c = ccsIsleCovePoints(), land = toIsland ? c.land : new H(1.3, 0, Rt + 19.6);
    dog.pos.copy(land); j.jy = 0; j.vy = 0; j.gy = Math.max(0, b4(land.x, land.z));
    for (let r = 1; r < Le.length; r++) Le[r]?.pos && Le[r].pos.copy(land).add(new H(-1.1 * r, 0, toIsland ? .8 : -.8));
    Lt.position.add(new H(0, 0, toIsland ? 6 : -6));
    if (toIsland) {
      const first = !s.visits; s.visits = (s.visits ?? 0) + 1; _t(z);
      De(first ? "🏝️ ถึงเกาะแล้ว! กด 👃 ดมกลิ่นหาควันสีทอง แล้วไปขุดหาของลับ · เปิด 🏝️ สมุดนักสำรวจดูเป้าหมาย" : "🏝️ ถึงเกาะแล้ว! ออกสำรวจกันเลย", 4200);
      if (first) ccsIsleXP(10, "มาเกาะครั้งแรก");
      else ccsIsleSay("arrive");
    } else ccsIsleSay("home");
  }

  // ---------- จุดค้นหา · ควันกลิ่น · ลำแสงจากกล้องส่องทางไกล · หีบสมบัติ ----------
  function ccsIsleMakeFx() {
    const tex = typeof ccsSoftTex === "function" ? ccsSoftTex() : null;
    const list = ISLE_SPOTS.map(s => {
      const p = ccsIsleWorld(s);
      const puff = new zi(new vi({ map: tex, color: 0xffd86b, transparent: true, depthWrite: false, opacity: 0, blending: 2 }));
      puff.position.copy(p).setY(p.y + 1.6); puff.scale.set(1.4, 3.6, 1); K.add(puff);
      const glint = new zi(new vi({ map: tex, color: 0xffffff, transparent: true, depthWrite: false, opacity: 0, blending: 2 }));
      glint.position.copy(p).setY(p.y + .25); glint.scale.setScalar(.6); K.add(glint);
      return { s, p, puff, glint };
    });
    const beam = new R(new re(.35, .35, 60, 10, 1, true), new be({ color: 0xffe28a, transparent: true, opacity: 0, depthWrite: false, blending: 2, side: Ke }));
    beam.visible = false; K.add(beam);
    // หีบสมบัติที่หลุมยุบ
    const vault = list.find(o => o.s.chest), chest = new J();
    const woodM = new bt({ color: 0x7a4a26 }), goldM = new bt({ color: 0xe7b53a });
    const body = new R(new ee(.9, .5, .6), woodM); body.position.y = .25; chest.add(body);
    const lid = new J(); lid.position.set(0, .5, -.3); chest.add(lid);
    const lidM = new R(new re(.3, .3, .9, 10, 1, false, 0, Math.PI), woodM); lidM.rotation.z = Math.PI / 2; lidM.position.set(0, 0, .3); lid.add(lidM);
    for (const x of [-.32, .32]) { const band = new R(new ee(.08, .52, .62), goldM); band.position.set(x, .25, 0); chest.add(band); }
    const lock = new R(new ee(.16, .18, .06), goldM); lock.position.set(0, .4, .31); chest.add(lock);
    chest.position.copy(vault.p); chest.rotation.y = 2.6; K.add(chest);
    return { list, beam, beamT: 0, chest, lid, open: 0 };
  }
  function ccsIsleFxTick(dt, dog) {
    const F = ccsIsleFx; if (!F) return;
    const s = ccsIsleSave(), day = I0(), sniff = !!cn?.on, rank = ccsIsleRank(), t = performance.now() / 1000;
    for (const o of F.list) {
      const fresh = !s.found[o.s.id] || (s.daily[o.s.id] !== day && !o.s.chest);
      const open = rank >= o.s.rank && !(o.s.chest && s.chest);
      const d = dog ? dog.distanceTo(o.p) : 999;
      const showPuff = ccsIsleOn && sniff && fresh && open;
      o.puff.material.opacity += ((showPuff ? .55 : 0) - o.puff.material.opacity) * Math.min(1, dt * 3);
      o.puff.position.y = o.p.y + 1.6 + .15 * Math.sin(t * 1.3 + o.p.x);
      o.puff.scale.set(1.3 + .2 * Math.sin(t * 2 + o.p.z), 3.4 + .4 * Math.sin(t * 1.7), 1);
      const near = ccsIsleOn && fresh && open && d < 7;
      o.glint.material.opacity += ((near ? .7 + .3 * Math.sin(t * 6 + o.p.x) : 0) - o.glint.material.opacity) * Math.min(1, dt * 4);
      o.puff.visible = o.puff.material.opacity > .01; o.glint.visible = o.glint.material.opacity > .01;
    }
    if (F.beamT > 0) {
      F.beamT -= dt; F.beam.visible = true;
      F.beam.material.opacity = .32 * Math.min(1, F.beamT / 2) * (.8 + .2 * Math.sin(t * 5));
    } else F.beam.visible = false;
    if (s.chest) F.open = Math.min(1, F.open + dt * .8);
    F.lid.rotation.x = -1.9 * F.open;
  }
  function ccsIsleSpotNear(dog) {
    if (!ccsIsleFx) return null;
    let best = null, bd = 1.8;
    for (const o of ccsIsleFx.list) { const d = Math.hypot(o.p.x - dog.x, o.p.z - dog.z); if (d < bd) { bd = d; best = o; } }
    return best;
  }
  function ccsIsleDig(o) {
    const s = ccsIsleSave(), sp = o.s, day = I0();
    if (!Tr(4)) return;
    ccsActPose("dig", 1.8); ke("dig"); Ai?.("dig");
    setTimeout(() => {
      if (!s.found[sp.id]) {
        s.found[sp.id] = day; s.daily[sp.id] = day;
        const got = ccsIsleGive(sp.first, o.p);
        De(`${sp.ic} ${sp.n}: เจอของลับ ${got}! ${ccsIsleItemTip(sp.first)}`, 4200);
        ke("heart"); ccsIsleXP(25, "ค้นพบจุดใหม่");
        ccsSnapSoon?.(`🏝️ ${sp.n}`, .4, "isle-" + sp.id);
      } else {
        s.daily[sp.id] = day;
        const mult = ccsIsleRank() >= 6 ? 2 : 1, kind = sp.daily;
        const items = kind === "coin" ? { coin: (15 + Math.floor(Math.random() * 25)) * mult } : kind === "pearl" ? (Math.random() < .5 ? { pearl: mult } : { coin: 30 * mult }) : { [kind]: (kind === "seed" ? 2 : 1) * mult };
        const got = ccsIsleGive(items, o.p);
        De(`${sp.ic} ${sp.n}: วันนี้เจอ ${got}`, 2600);
        ccsIsleXP(6, "หาของรายวัน");
      }
      _t(z);
    }, 1500);
  }
  function ccsIsleItemTip(items) {
    const k = Object.keys(items)[0];
    return {
      seed: "เอาไปปลูกที่แปลงหญ้าทะเลข้างสะพาน", spyglass: "ใช้ส่องหาจุดลับที่ยังไม่เจอ (เปิดสมุดนักสำรวจ)", coconut: "ดื่มเติมน้ำและพลังให้น้อง",
      conch: "เป่าเรียก Manatee ได้จากริมทะเล หรือเรียกเรือกลับบ้านตอนอยู่บนเกาะ", pearl: "ขายได้ 90💰", bone: "เพิ่มเข้ากระดูกสะสม",
      map1: "สะสมให้ครบ 3 ชิ้น แล้วไปหาหีบสมบัติ", map2: "สะสมให้ครบ 3 ชิ้น แล้วไปหาหีบสมบัติ", map3: "สะสมให้ครบ 3 ชิ้น แล้วไปหาหีบสมบัติ",
    }[k] ?? "";
  }
  function ccsIsleOpenChest(o) {
    const s = ccsIsleSave();
    s.chest = true; ["map1", "map2", "map3"].forEach(k => s.items[k] = 0);
    z.money = (z.money ?? 0) + 600; j.bones = (j.bones ?? 0) + 5;
    _t(z); Ei?.(); ke("coin"); ke("heart"); Ai?.("treasure");
    rt("🏆 +600💰 🦴×5", o.p.clone().setY(o.p.y + 1.8), "big");
    De("🏴‍☠️ เปิดหีบสมบัติโจรสลัดสำเร็จ! ได้ 600💰 กระดูก 5 ชิ้น และฉายา 'ผู้ไขปริศนาเกาะ'", 5200);
    ccsIsleXP(120, "เปิดหีบสมบัติ");
    ccsSnapSoon?.("🏴‍☠️ หีบสมบัติบนเกาะ", .5, "isle-chest");
  }

  // ---------- แปลงปลูกหญ้าทะเล ----------
  let ccsIslePlotObjs = null;
  function ccsIslePlotCount() { return ccsIsleRank() >= 3 ? 8 : 4; }
  function ccsIslePlotStage(i) {
    const p = ccsIsleSave().plots[i]; if (!p) return 0;
    return Math.min(3, 1 + Math.floor((Date.now() - p.t) / ISLE_STAGE_MS));
  }
  function ccsIslePlotsBuild() {
    if (!ccsIsleBoat) return;
    if (!ccsIslePlotObjs) {
      const proto = typeof manateeGrass === "function" ? manateeGrass() : null;
      ccsIslePlotObjs = ISLE_PLOTS.map((p, i) => {
        const g = new J(), depth = -Lc(p.z);
        const stake = new R(new re(.05, .06, depth + .95, 6), new bt({ color: 0x8a5a34 })); stake.position.y = (depth + .95) / 2; g.add(stake);
        const tag = new R(new Te(.34, .22), new bt({ color: 0x7ed36b, side: Ke })); tag.position.set(.18, depth + .62, 0); g.add(tag);
        const tufts = [];
        if (proto) for (let k = 0; k < 4; k++) {
          const tm = new R(proto.geometry, proto.material); const a = k * 1.7 + i;
          tm.position.set(Math.cos(a) * .45, 0, Math.sin(a) * .45); tm.rotation.y = a; g.add(tm); tufts.push(tm);
        }
        g.position.set(p.x, Lc(p.z), p.z); K.add(g);
        return { g, tufts, tag };
      });
    }
    const n = ccsIslePlotCount();
    ccsIslePlotObjs.forEach((o, i) => { o.g.visible = i < n; });
  }
  function ccsIslePlotsTick(t) {
    if (!ccsIslePlotObjs) return;
    ccsIslePlotObjs.forEach((o, i) => {
      if (!o.g.visible) return;
      const st = ccsIslePlotStage(i), sc = [0, .38, .7, 1.05][st];
      o.tufts.forEach((tm, k) => { tm.visible = st > 0; tm.scale.setScalar(sc * (.85 + .15 * Math.sin(k * 2.1))); });
      o.tag.material.color.setHex(st === 3 ? 0xffd34d : st > 0 ? 0x7ed36b : 0xd9d9d9);
      o.tag.rotation.y = .3 * Math.sin(t * 2 + i);
    });
  }
  function ccsIslePlotNear(dog) {
    const n = ccsIslePlotCount();
    for (let i = 0; i < n; i++) if (Math.hypot(ISLE_PLOTS[i].x - dog.x, ISLE_PLOTS[i].z - dog.z) < 1.5) return i;
    return -1;
  }
  function ccsIslePlant(i) {
    const s = ccsIsleSave();
    if (!(s.items.seed > 0)) return void De("ไม่มีเมล็ดหญ้าทะเล 🌱 ไปหาบนเกาะก่อนนะ", 2400);
    s.items.seed--; s.plots[i] = { t: Date.now() }; _t(z);
    ke("pop"); ccsActPose("dig", 1.2);
    try { ccsRipDrop(ISLE_PLOTS[i].x, ISLE_PLOTS[i].z, .5, .05); } catch (e) {}
    De(`🌱 ปลูกหญ้าทะเลแปลงที่ ${i + 1} แล้ว · โตเต็มที่ใน ${Math.round(ISLE_STAGE_MS * 2 / 60000)} นาที`, 2800);
    ccsIsleXP(8, "ปลูกหญ้าทะเล");
  }
  function ccsIsleHarvest(i) {
    const s = ccsIsleSave();
    s.plots[i] = { t: Date.now() }; _t(z);
    ccsIsleGive({ seed: 2 }, ISLE_PLOTS[i].clone().setY(.2));
    De("🌾 เก็บเมล็ดหญ้าทะเลได้ 2 เมล็ด · แปลงนี้จะงอกขึ้นใหม่", 2600);
    ke("coin"); ccsIsleXP(12, "เก็บเมล็ด");
  }
  // Manatee เลือกมากินแปลงที่โตเต็มที่
  function ccsIslePlotFor() {
    const n = ccsIslePlotCount(), ripe = [];
    for (let i = 0; i < n; i++) if (ccsIslePlotStage(i) === 3) ripe.push(i);
    if (!ripe.length) return null;
    const i = ripe[Math.floor(Math.random() * ripe.length)];
    return { i, x: ISLE_PLOTS[i].x, z: ISLE_PLOTS[i].z };
  }
  function ccsIslePlotGrazed(i) {
    const s = ccsIsleSave(); if (!s.plots[i]) return;
    s.plots[i] = { t: Date.now() - ISLE_STAGE_MS }; _t(z);
    const dog = Le[0]?.pos;
    if (dog && dog.z > Rt - 20) { De("🦭 Manatee มากินหญ้าทะเลที่น้องปลูก! ทะเลอุดมสมบูรณ์ขึ้น", 3200); ccsIsleXP(10, "Manatee กินหญ้าที่ปลูก"); }
    else s.xp += 10;
  }

  // ---------- ปุ่มแอ็กชัน ----------
  function ccsIsleAct(dog) {
    const B = ccsIsleBoat;
    if (B?.riding) { nt(B.t > .1 && B.t < .85 ? "⏩ ข้ามไปถึงเลย" : "⛵ กำลังล่องเรือ…", B.t > .1 && B.t < .85 ? () => { B.t = .97; } : null, !(B.t > .1 && B.t < .85)); return true; }
    if (!B || Se || ho) return false;
    const s = ccsIsleSave();
    if (s.boatAt === "pier" && dog.x > .5 && Math.abs(dog.x) < 2.15 && dog.z > Rt + 17.2 && dog.z < Rt + 22.4) {
      const free = ccsIsleRank() >= 2;
      nt(`⛵ ล่องเรือไปสำรวจเกาะ ${free ? "(ฟรี)" : `${ISLE_FARE}💰`}`, () => ccsIsleRideStart("go")); return true;
    }
    if (ccsIsleOn) {
      const c = ccsIsleCovePoints();
      if (s.boatAt === "cove" && Math.hypot(dog.x - c.land.x, dog.z - c.land.z) < 2.6) { nt("⛵ ขึ้นเรือกลับท่าเรือ", () => ccsIsleRideStart("back")); return true; }
      const o = ccsIsleSpotNear(dog);
      if (o) {
        const sp = o.s, rank = ccsIsleRank(), day = I0();
        if (rank < sp.rank) { nt(`🔒 ${sp.n} · ต้องเป็นนักสำรวจระดับ ${sp.rank}`, null, true); return true; }
        if (sp.chest) {
          if (s.chest) { nt("🏴‍☠️ หีบสมบัติ (เปิดแล้ว)", null, true); return true; }
          const maps = ["map1", "map2", "map3"].filter(k => s.items[k] > 0).length;
          if (maps < 3) { nt(`🏴‍☠️ หีบสมบัติล็อกอยู่ · แผนที่ ${maps}/3`, null, true); return true; }
          nt("🏴‍☠️ เปิดหีบสมบัติด้วยแผนที่ 3 ชิ้น", () => ccsIsleOpenChest(o)); return true;
        }
        if (s.found[sp.id] && s.daily[sp.id] === day) { nt(`${sp.ic} ${sp.n} · วันนี้ขุดแล้ว มาใหม่พรุ่งนี้`, null, true); return true; }
        nt(`🐾 ขุดหา · ${s.found[sp.id] ? sp.n : "กลิ่นแปลก ๆ ตรงนี้"}`, () => ccsIsleDig(o)); return true;
      }
    }
    if (!ccsIsleOn && dog.z > Rt + 8 && dog.z < Rt + 17 && dog.x < -3.5) {
      const i = ccsIslePlotNear(dog);
      if (i >= 0) {
        const st = ccsIslePlotStage(i);
        if (st === 0) nt(`🌱 ปลูกหญ้าทะเลแปลงที่ ${i + 1} (เมล็ด ${s.items.seed ?? 0})`, () => ccsIslePlant(i), !(s.items.seed > 0));
        else if (st === 3) nt(`🌾 เก็บเมล็ดหญ้าทะเลแปลงที่ ${i + 1}`, () => ccsIsleHarvest(i));
        else { const left = Math.max(1, Math.ceil((s.plots[i].t + ISLE_STAGE_MS * 2 - Date.now()) / 60000)); nt(`🌿 แปลงที่ ${i + 1} กำลังโต · อีกราว ${left} นาที`, null, true); }
        return true;
      }
    }
    return false;
  }

  // ---------- สมุดนักสำรวจ ----------
  function ccsIsleUse(k) {
    const s = ccsIsleSave(), dog = Le[0]?.pos; if (!(s.items[k] > 0) || !dog) return;
    if (k === "coconut") {
      s.items.coconut--; mi(8, 40); z.energy = Math.min(100, (z.energy ?? 0) + 10); _t(z);
      rt("🥥 สดชื่น!", dog.clone().setY(1.8), "big"); ke("pop"); De("🥥 น้องดื่มน้ำมะพร้าว สดชื่นขึ้นเยอะ", 2200);
    } else if (k === "pearl") {
      s.items.pearl--; z.money = (z.money ?? 0) + 90; _t(z); Ei?.(); ke("coin"); De("🦪 ขายไข่มุกได้ 90💰", 2200);
    } else if (k === "conch") {
      if (ccsIsleOn) {
        if (ccsIsleBoat?.riding) return;
        const c = ccsIsleCovePoints(); ccsIsleSave().boatAt = "cove"; ccsIslePlaceBoat();
        Le[0].pos.copy(c.land); ke("pop"); De("📯 เป่าสังข์ เรือมารับแล้ว!", 2000);
        setTimeout(() => ccsIsleRideStart("back"), 600);
      } else if (dog.z > Rt - 12 && typeof manateeCall === "function") {
        manateeLoad?.();
        if (manatee && !["come", "wait"].includes(manatee.st)) { manateeCall(); De("📯 เป่าสังข์ทอง! Manatee ได้ยินแล้วว่ายมาที่สะพาน", 3000); }
        else De("📯 เป่าสังข์ทอง~ (Manatee อยู่ข้างสะพานแล้ว)", 2200);
        ke("pop");
      } else De("📯 ต้องเป่าใกล้ทะเลนะ", 2000);
    } else if (k === "spyglass") {
      if (!ccsIsleOn) return void De("🔭 ใช้ส่องหาจุดลับได้ตอนอยู่บนเกาะ", 2200);
      const rank = ccsIsleRank(), day = I0();
      const cand = ccsIsleFx.list.filter(o => rank >= o.s.rank && (!s.found[o.s.id] || (!o.s.chest && s.daily[o.s.id] !== day)) && !(o.s.chest && s.chest));
      if (!cand.length) return void De("🔭 ส่องรอบเกาะแล้ว วันนี้ไม่เหลือจุดให้ขุด", 2400);
      cand.sort((a, b) => a.p.distanceTo(dog) - b.p.distanceTo(dog));
      const o = cand[0], dx = o.p.x - dog.x, dz = o.p.z - dog.z;
      const dirs = ["เหนือ", "ตะวันออกเฉียงเหนือ", "ตะวันออก", "ตะวันออกเฉียงใต้", "ใต้", "ตะวันตกเฉียงใต้", "ตะวันตก", "ตะวันตกเฉียงเหนือ"];
      const a = Math.atan2(-dx, dz), idx = (Math.round(a / (Math.PI / 4)) + 8) % 8;
      ccsIsleFx.beam.position.copy(o.p).setY(o.p.y + 30); ccsIsleFx.beamT = 25;
      ke("pop"); De(`🔭 เห็นแสงสีทองทาง${dirs[idx]} ห่างไป ${Math.round(Math.hypot(dx, dz))} ม.`, 3600);
    }
    ccsIsleMenu();
  }
  function ccsIsleMenu() {
    const s = ccsIsleSave(), rank = ccsIsleRank(), cur = ISLE_RANKS[rank - 1], next = ISLE_RANKS[rank];
    if (!s.starter) { s.starter = 1; s.items.seed = (s.items.seed ?? 0) + 3; _t(z); De("🎁 ลุงทะเลฝากเมล็ดหญ้าทะเล 3 เมล็ดมาให้เริ่มปลูก", 2600); }
    const pct = next ? Math.round((s.xp - cur.xp) / (next.xp - cur.xp) * 100) : 100;
    const day = I0();
    const items = Object.entries(ISLE_ITEMS).filter(([k]) => s.items[k] > 0).map(([k, d]) => {
      const use = { coconut: "ดื่ม", pearl: "ขาย 90💰", conch: ccsIsleOn ? "เป่าเรียกเรือ" : "เป่าเรียก Manatee", spyglass: "ส่องหาจุดลับ" }[k];
      return `<div class="row">${d.ic} ${d.n} ×${s.items[k]} ${use ? `<button class="buy" data-isle="${k}">${use}</button>` : ""}</div>`;
    }).join("") || `<p class="note">ยังไม่มีของ · ล่องเรือจากปลายสะพานฝั่งขวาไปขุดหาบนเกาะ</p>`;
    const spots = ISLE_SPOTS.map(sp => {
      const lock = rank < sp.rank, found = sp.chest ? s.chest : s.found[sp.id];
      const state = lock ? `🔒 ระดับ ${sp.rank}` : found ? (sp.chest ? "✅ เปิดแล้ว" : s.daily[sp.id] === day ? "✅ วันนี้ขุดแล้ว" : "✨ ขุดของรายวันได้") : "❔ ยังไม่เจอ";
      return `<div class="row">${found ? sp.ic : "❔"} ${found || !lock ? sp.n : "???"} · <small>${state}${!found && !lock ? " · " + sp.hint : ""}</small></div>`;
    }).join("");
    const maps = ["map1", "map2", "map3"].map(k => (s.chest || s.items[k] > 0) ? "🗺️" : "▫️").join("");
    const plots = Array.from({ length: ccsIslePlotCount() }, (_, i) => ["🟫", "🌱", "🌿", "🌾"][ccsIslePlotStage(i)]).join("");
    Gi("🏝️ สมุดนักสำรวจเกาะ", `<p><b>ระดับ ${rank}: ${cur.t}</b> · ${s.xp} XP</p>
      <div style="height:8px;background:#ffffff22;border-radius:6px;overflow:hidden"><div style="width:${pct}%;height:100%;background:#ffd34d"></div></div>
      <p class="note">${next ? `อีก ${next.xp - s.xp} XP ถึงระดับ ${rank + 1} (${next.t}) · ปลดล็อก: ${next.u}` : "ระดับสูงสุดแล้ว!"}</p>
      <p class="note">ได้ XP จาก: ขุดเจอจุดใหม่ · ขุดของรายวัน · ปลูก/เก็บหญ้าทะเล · Manatee กินหญ้าที่ปลูก · ความคุ้นเคยกับ Manatee</p>
      <h3>🎒 ของที่เก็บได้</h3>${items}
      <h3>🗺️ แผนที่สมบัติ ${maps}</h3>
      <h3>📍 จุดค้นหาบนเกาะ</h3>${spots}
      <h3>🌊 แปลงหญ้าทะเลข้างสะพาน ${plots}</h3>
      <p class="note">ว่ายไปที่หลักไม้ปักทางซ้ายของสะพาน แล้วกดปลูก · โตเต็มที่ใน ${Math.round(ISLE_STAGE_MS * 2 / 60000)} นาที · เมล็ด ${s.items.seed ?? 0}</p>`);
    document.querySelectorAll("[data-isle]").forEach(b => b.onclick = () => ccsIsleUse(b.dataset.isle));
  }

  // ---------- ทุกเฟรม ----------
  function ccsIsleTick(dt) {
    if (!ccsIsleBoat) return;
    const dog = Le[0]?.pos, s = ccsIsleSave();
    ccsIsleOn = !!dog && !Se && ccsIsleGround(dog.x, dog.z) !== null;
    if (ccsIsleOn && !ccsIsleSeen) { ccsIsleSeen = true; }
    if (!ccsIsleOn && !ccsIsleBoat.riding && s.boatAt === "cove" && dog && dog.z < Rt + 120) { s.boatAt = "pier"; ccsIslePlaceBoat(); }
    ccsIsleBoatTick(dt);
    if (typeof ccsIsleSceneryTick === "function") ccsIsleSceneryTick(dt);
    ccsIsleFxTick(dt, dog);
    ccsIslePlotsTick(performance.now() / 1000);
  }
  document.getElementById("isleBtn")?.addEventListener("click", () => ccsIsleMenu());
  window.__ccsIsle = { save: ccsIsleSave, ground: ccsIsleGround, ride: ccsIsleRideStart, boat: () => ccsIsleBoat, menu: ccsIsleMenu, use: ccsIsleUse,
    dig: (i) => ccsIsleDig(ccsIsleFx.list[i]), fx: () => ccsIsleFx, view: (yaw, pitch) => { j.yaw = yaw; j.pitch = pitch; }, lh: (lx, lz) => ccsIsleLocalH(lx, lz), cam: () => [...Lt.position.toArray(), j.gy, j.camLift ?? 0, ccsIsleOn], rig: () => Le[0].rig.root.position.toArray(), tp: (x, zz) => { const o = new H(x - Le[0].pos.x, 0, zz - Le[0].pos.z); Le[0].pos.set(x, 0, zz); j.gy = Math.max(0, b4(x, zz)); Lt.position.add(o); }, pos: () => Le[0].pos.toArray(), on: () => ccsIsleOn, xp: ccsIsleXP, plant: ccsIslePlant, plotStage: ccsIslePlotStage, spots: ISLE_SPOTS };
