  // v329: ตู้เสื้อผ้าแบบใหม่ (น้องอยู่ซ้าย เมนูอยู่ขวา) · 1 ช่อง = 1 ชิ้น ไม่ซ้อนกัน · ชุดเต็มตัวแยกแท็บ
  //   ของรางวัลงานวัด: หมวกปลาทองอยู่ช่องหมวก ปลอกคอ RGB อยู่ช่องปลอกคอ (แทนการสวมทับ) · ไฟ RGB 10 แบบ

  // ---------- ชุดเต็มตัว: เสื้อที่มีหมวก/ฮู้ดในตัวแบบเดียวกัน ----------
  var CCS_FULL329 = ["dw:folk_santa", "dw:folk_viking", "dw:folk_jester", "dw:folk_pirate", "dw:folk_dino", "dw:hoodie", "dw:raincoat", "dw:chef", "dw:astro", "dw:muaythai"];
  var CCS_FULL_HEAD329 = { "dw:folk_santa": "cc:Hat_41", "dw:folk_viking": "cc:Hat_17", "dw:folk_jester": "cc:Hat_59", "dw:raincoat": "cc:Hat_04" };   // หมวกในตัวนับเป็นหมวกของเซ็ตโบนัส
  function ccsIsFull(k) { return CCS_FULL329.includes(k); }

  // ---------- ของรางวัลงานวัดเป็นของในช่องปกติ ----------
  function ccsFairWearDefs(n) {
    n["fair:hat"] = { slot: "head", name: "หมวกปลาทอง", icon: "🐟", img: "fair_hat" };
    for (const [k, nm, ic] of [["rosette", "โบว์แชมเปี้ยน", "🎀"], ["medal", "เหรียญทองมาสเตอร์", "🏅"], ["collar", "ปลอกคอราชันทองคำ", "👑"]]) n["win:" + k] = { slot: "neck", name: nm, icon: ic, img: "win_" + k };   // v351: ไอเท็มลับสนามแข่ง
    n["fair:collar"] = { slot: "neck", name: "ปลอกคอ RGB", icon: "🌈", img: "fair_collar" };
  }
  function ccsFairMigrate() {   // เซฟเก่า: หมวกปลาทอง/ปลอกคอ RGB ที่ "สวมทับ" → ย้ายเข้าช่องหมวก/ปลอกคอ
    let f = z?.fair, o = Ar();
    if (!f) return;
    f.hat?.on && ((o.head = "fair:hat"), (f.hat.on = !1));
    f.collar?.on && ((o.neck = "fair:collar"), (f.collar.on = !1));
  }
  function ccsOwnWear() {
    if (WA) return Object.keys(_n);
    let l = [...(z.hats ?? [])];
    z.fair?.hat && l.push("fair:hat");
    z.fair?.collar && l.push("fair:collar");
    for (const k in z.arena?.win ?? {}) l.push("win:" + k);
    return l.filter((k) => _n[k]);
  }

  // ---------- หมวกปลาทอง: ฮู้ดผ้าสักหลาด หน้าน้องลอดปากปลา ตาโต ครีบ หาง จี้รอยเท้า ----------
  if (typeof CCS_HAT327 != "undefined") {
    CCS_HAT327["fair:hat"] = function (i, n) {
      let orange = 16217882, g = ccs327AnimalHood(i, n, orange, 15888410, { th: CCS_HOOD_TH, rimW: 0.075, lin: 16749628 }), R = g.userData.R;
      // ริมฝีปากหนานูนรอบหน้า (ปากปลาที่อ้า)
      let lipPts = ccs327OvalRim(CCS_FACE_OP, CCS_HOOD_TH, R * 1.03);
      g.add(new Mh_(new Yi(new Xi(lipPts, !0, "centripetal"), 96, R * 0.085, 10, !0), ccs327Plush(15558170)));
      for (let s2 of [-1, 1]) {
        let e2 = ccs377Nap(R, 0.125, s2, 0x5a2a12); (e2.position.copy(ccs327On(R, s2 * 0.48, 0.55, 1.07)), e2.lookAt(e2.position.clone().multiplyScalar(2)), g.add(e2));
        let gl = new Mh_(ccs323Geo("fishGill", () => new vt(1, 0.07, 4, 18, Math.PI * 0.75)), ccs327Plush(14246426)); (gl.scale.setScalar(R * 0.2), gl.position.copy(ccs327On(R, s2 * 1.55, 1.25, 1.01)), gl.lookAt(gl.position.clone().multiplyScalar(2)), gl.rotateZ(s2 > 0 ? 2.3 : 0.85), g.add(gl));
        let pf = new Mh_(fairFin("fishPec", 0.075, 0.068, 1.5, 2, 16747036, 16757834, 0.12), ccs327Plush(16743450)); (pf.scale.setScalar(R / 0.3), pf.position.copy(ccs327On(R, s2 * 1.85, 2.0, 0.96)), pf.rotation.set(-0.9, s2 * 0.4, -s2 * (Math.PI / 2 + 0.7)), g.add(pf));
      }
      let mo = new Mh_(ccs323Geo("fishMouth", () => new vt(1, 0.42, 10, 22)), ccs327Plush(16749373)); (mo.scale.set(R * 0.07, R * 0.055, R * 0.07), mo.position.copy(ccs327On(R, 0, 0.8, 1.02)), mo.lookAt(mo.position.clone().multiplyScalar(2)), g.add(mo));
      let dor = new Mh_(fairFin("fishDorsal", 0.15, 0.088, 1.9, 3, 16747036, 16757834, 0.12), ccs327Plush(16743450)); (dor.scale.setScalar(R / 0.28), dor.position.copy(ccs327On(R, Math.PI, 0.25, 0.9)), dor.rotation.set(-0.15, -Math.PI / 2, 0), g.add(dor));
      let tail = new Mh_(fairFin("fishTail", 0.17, 0.165, 1.8, 3, 16747036, 16759893, 0.15), ccs327Plush(16747036)); (tail.scale.setScalar(R / 0.22), tail.position.copy(ccs327On(R, Math.PI, 0.95, 1.0)), tail.rotation.set(-(Math.PI / 2 - 0.65), -Math.PI / 2, 0), g.add(tail));
      // ตะเข็บกลางหลัง
      let seam = [];
      for (let k = 0; k <= 40; k++) seam.push(ccs327On(R, Math.PI, 0.12 + (k / 40) * 1.5, 1.012));
      g.add(new Mh_(fairStitches(seam, !1), fairFelt("thread", 16771528)));
      // เชือกห้อยจี้ไม้รอยเท้าใต้คาง
      let chin = new H(0, -R * 0.98, R * 0.42), cream = fairFelt("charm", 16179908);
      let cord = new Mh_(new Yi(new Xi([chin.clone().add(new H(0, R * 0.05, -R * 0.05)), chin.clone().add(new H(0, -R * 0.08, R * 0.04)), chin.clone().add(new H(0, -R * 0.16, R * 0.08))]), 12, R * 0.012, 6, !1), cream); g.add(cord);
      let disc = new Mh_(ccs323Geo("charmD", () => new re(1, 1, 1, 22).rotateX(Math.PI / 2)), cream); (disc.scale.set(R * 0.07, R * 0.07, R * 0.025), disc.position.copy(chin).add(new H(0, -R * 0.24, R * 0.1)), g.add(disc));
      fairPaw(g, fairFelt("charmPaw", 9067068), disc.position.clone().add(new H(0, -R * 0.01, R * 0.014)), new At(), R * 0.019, R * 0.008);
      return ccs327Place(i, n, g, 0, 0, -0.2);
    };
    CCS_HAT327_FIT["fair:hat"] = ["c", 0.04];
    CCS_HAT327_HOOD["fair:hat"] = 1;
  }
  var Mh_ = R;

  // ---------- ไฟ RGB 20 แบบ (v339 +10) ----------
  var CCS_RGB_FX = [["static", "Static", "นิ่ง"], ["breath", "Breath", "หายใจ"], ["wave", "Wave", "คลื่น"], ["ripple", "Ripple", "ระลอก"], ["gradient", "Gradient", "ไล่สี"],
    ["rainbow", "Rainbow", "สเปกตรัม"], ["comet", "Comet", "ดาวหาง"], ["sparkle", "Sparkle", "ระยิบ"], ["strobe", "Strobe", "กะพริบ"], ["dual", "Dual", "สลับสองสี"],
    // v339: เพิ่มอีก 10 แบบ รวม 20
    ["fire", "Fire", "ไฟลุก"], ["ice", "Ice", "น้ำแข็ง"], ["police", "Police", "ไซเรน"], ["heart", "Heartbeat", "ชีพจร"], ["meteor", "Meteor", "ฝนดาวตก"],
    ["candy", "Candy", "ลูกกวาด"], ["aurora", "Aurora", "แสงเหนือ"], ["neon", "Neon", "นีออนกะพริบ"], ["equal", "Equalizer", "เต้นตามเพลง"], ["chase", "Chase", "ไฟวิ่งไล่"]];
  var CCS_RGB_COL = [16722474, 16747008, 16768e3, 2285642, 58879, 3107839, 10173951, 16727483];
  var ccsRgbLive = new Set(), ccsRgbC = new ae(), ccsRgbC2 = new ae();
  function ccsRgbCfg(k) {
    let f = z?.fair?.[k] || {};
    return { fx: f.fx ?? (k === "ring" ? "gradient" : "wave"), col: f.col ?? (k === "ring" ? 58879 : 16727483) };
  }
  function ccsRgbHash(a, b) { let s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); }
  // สีของไฟ ณ ตำแหน่ง u (0..1 รอบวง) · seg = จำนวนช่องไฟ · front = ตำแหน่งหน้าอก (จุดเริ่มระลอก)
  function ccsRgbAt(fx, u, seg, t, col, out, front = 0.75) {
    let si = Math.floor(u * seg), su = (si + 0.5) / seg, base = ccsRgbC2.setHex(col), hsl = {};
    base.getHSL(hsl);
    switch (fx) {
      case "static": return out.copy(base);
      case "breath": { let b = 0.12 + 0.88 * Math.pow(0.5 + 0.5 * Math.sin(t * 2.2), 1.6); return out.copy(base).multiplyScalar(b); }
      case "wave": return out.setHSL((((su - t * 0.32) % 1) + 1) % 1, 0.95, 0.55);
      case "ripple": {
        let d = Math.abs(u - front); d = Math.min(d, 1 - d) * 2;
        let w = (((d * 2.2 - t * 0.9) % 1) + 1) % 1, k = Math.pow(Math.max(0, 1 - Math.abs(w - 0.5) * 3.2), 2);
        return out.setHSL((hsl.h + Math.floor(d * 2.2 - t * 0.9) * 0.12 + 10) % 1, 0.95, 0.1 + 0.5 * k);
      }
      case "gradient": { let m = 0.5 + 0.5 * Math.sin((u + t * 0.08) * Math.PI * 2); return out.setHSL((hsl.h + 0.33 * m) % 1, 0.9, 0.55); }
      case "rainbow": return out.setHSL((t * 0.12) % 1, 0.95, 0.55);
      case "comet": {
        let hd = (t * 0.55) % 1, d = (((hd - su) % 1) + 1) % 1, k = Math.exp(-d * 7);
        return out.setHSL((hsl.h + d * 0.25) % 1, 0.95, 0.04 + 0.62 * k);
      }
      case "sparkle": {
        let tw = ccsRgbHash(si, Math.floor(t * 7)), on = tw > 0.78;
        return on ? out.setRGB(1, 1, 1).lerp(base, 0.3) : out.copy(base).multiplyScalar(0.22);
      }
      case "strobe": return Math.floor(t * 8) % 2 ? out.copy(base) : out.setRGB(0.02, 0.02, 0.02);
      case "dual": { let sw = Math.floor(t * 1.6) % 2; return (si + sw) % 2 ? out.copy(base) : out.setHSL((hsl.h + 0.5) % 1, 0.95, 0.55); }
      case "fire": { let f = ccsRgbHash(si, Math.floor(t * 12)) * 0.5 + 0.5 * Math.sin(t * 5 + si * 1.7); return out.setHSL(0.015 + 0.09 * f, 1, 0.3 + 0.28 * f); }
      case "ice": { let g = 0.5 + 0.5 * Math.sin((su * 2 - t * 0.25) * Math.PI * 2), tw = ccsRgbHash(si, Math.floor(t * 5)) > 0.9; return tw ? out.setRGB(1, 1, 1) : out.setHSL(0.52 + 0.08 * g, 0.85, 0.45 + 0.2 * g); }
      case "police": { let ph = Math.floor(t * 6) % 4, left = su < 0.5; return (ph < 2) === left ? (ph % 2 ? out.setRGB(0.02, 0.02, 0.05) : left ? out.setRGB(1, 0.05, 0.05) : out.setRGB(0.05, 0.2, 1)) : out.setRGB(0.02, 0.02, 0.05); }
      case "heart": { let c = (t * 1.2) % 1, b = Math.exp(-Math.pow((c - 0.08) / 0.05, 2)) + 0.7 * Math.exp(-Math.pow((c - 0.3) / 0.05, 2)); return out.copy(base).multiplyScalar(0.12 + 0.95 * Math.min(1, b)); }
      case "meteor": {
        let k = 0;
        for (let j = 0; j < 3; j++) { let hd = (t * (0.4 + 0.17 * j) + j * 0.37) % 1, d = (((hd - su) % 1) + 1) % 1; k = Math.max(k, Math.exp(-d * 11)); }
        return out.setHSL((hsl.h + 0.08 * k) % 1, 0.9 - 0.6 * k * k, 0.03 + 0.7 * k);
      }
      case "candy": { let st = Math.floor(su * seg + t * 4) % 2; return st ? out.setRGB(1, 0.95, 0.97) : out.setHSL(hsl.h, 0.95, 0.55); }
      case "aurora": { let a = Math.sin(su * 6.3 + t * 0.7) + Math.sin(su * 11 - t * 1.1) * 0.5; return out.setHSL(0.33 + 0.18 * (0.5 + 0.35 * a), 0.85, 0.3 + 0.18 * (1 + a * 0.6)); }
      case "neon": { let fl = ccsRgbHash(Math.floor(t * 9), 3.7) > 0.86 ? 0.25 : 1; return out.copy(base).multiplyScalar(fl); }
      case "equal": { let lv = 0.5 + 0.5 * Math.sin(t * 7 + ccsRgbHash(si, 1) * 6) * Math.sin(t * 3.1 + si), up = 1 - Math.abs(su - 0.5) * 2; return up < 1 - lv ? out.setRGB(0.03, 0.03, 0.04) : out.setHSL((0.33 - 0.33 * up) % 1, 0.95, 0.5); }
      case "chase": { let on = (si + Math.floor(t * 10)) % 3 === 0; return on ? out.copy(base) : out.copy(base).multiplyScalar(0.08); }
    }
    return out.copy(base);
  }
  // ระบายสีแถบไฟปลอกคอ (โครงสร้าง FAIR_M × FAIR_K ใน 59c) · ขีดเงินคั่นระหว่างช่อง
  function ccsRgbPaintCollar(attr, t) {
    if (!attr) return;
    let a = attr.array, M = 96, K = 10, S = 12, cfg = ccsRgbCfg("collar");
    for (let i2 = 0; i2 < M; i2++) {
      let u = i2 / M, f = u * S, fr = f - Math.floor(f);
      fr < 0.07 || fr > 0.93 ? ccsRgbC.setRGB(0.78, 0.8, 0.86) : ccsRgbAt(cfg.fx, u, S, t, cfg.col, ccsRgbC, 0.75);
      for (let k = 0; k < K; k++) {
        let o = (i2 * K + k) * 3, lit = 0.72 + 0.28 * Math.cos((k / K) * Math.PI * 2);
        a[o] = ccsRgbC.r * lit; a[o + 1] = ccsRgbC.g * lit; a[o + 2] = ccsRgbC.b * lit;
      }
    }
    attr.needsUpdate = !0;
  }
  function ccsRgbTick(t) {
    for (let m of ccsRgbLive) {
      if (!m.parent) { ccsRgbLive.delete(m); continue; }
      let G = m.geometry;
      if (G.userData.rgbFx === "collar") { ccsRgbPaintCollar(G.attributes.color, t); continue; }
      let U = G.attributes.rgbU, C = G.attributes.color;   // v331: ไฟทั่วไป (ชุดเกมเมอร์) ระบายตามตำแหน่ง u
      if (!U || !C) continue;
      let cfg = ccsRgbCfg(G.userData.rgbKey ?? "gamer"), a = C.array, u = U.array;
      for (let k = 0; k < u.length; k++) { ccsRgbAt(cfg.fx, ((u[k] % 1) + 1) % 1, 12, t, cfg.col, ccsRgbC, 0.5); a[k * 3] = ccsRgbC.r; a[k * 3 + 1] = ccsRgbC.g; a[k * 3 + 2] = ccsRgbC.b; }
      C.needsUpdate = !0;
    }
  }
  // วัสดุไฟ: สีจาก vertex color เรืองแสงเอง (ใช้กับ MeshStandard → ดัดตามคอน้องได้)
  function ccsRgbGlowMat(key, o = {}) {
    let m = new X({ vertexColors: !0, color: o.dim ?? 3355443, roughness: 0.35, ...o.extra });
    m.onBeforeCompile = (sh) => {
      sh.fragmentShader = sh.fragmentShader.replace("#include <emissivemap_fragment>", `#include <emissivemap_fragment>\n#ifdef USE_COLOR\ntotalEmissiveRadiance += vColor.rgb * ${(o.k ?? 1.25).toFixed(2)};\n#endif`);
    };
    m.customProgramCacheKey = () => "rgbGlow" + key;
    return m;
  }

  // ---------- เมนูตู้เสื้อผ้าแบบใหม่ ----------
  var CCS_W329_TABS = [["set", "🧩 ชุดเต็มตัว"], ["head", "🎩 หมวก"], ["eyes", "👓 แว่น"], ["face", "🥸 หน้า"], ["neck", "🦮 ปลอกคอ · ผ้ากันเปื้อน"], ["body", "👕 เสื้อ"], ["feet", "👟 รองเท้า"], ["act", "🎯 จัดชุดเล่นกิจกรรม"], ["fair", "🎟 ของรางวัล"]];
  var CCS_W329_SLOT = [["head", "หมวก", "🎩"], ["eyes", "แว่น", "👓"], ["face", "หน้า", "🥸"], ["neck", "คอ", "🦮"], ["body", "เสื้อ/ชุด", "👕"], ["feet", "รองเท้า", "👟"]];
  function ccsW329Pic(k, cls = "fwi") {
    let p = ccsWearPic(k);
    return p ? `<img class="${cls}" src="${p}" alt="">` : `<span class="wem">${_n[k]?.icon ?? "❔"}</span>`;
  }
  // v336: ตู้เสื้อผ้าแบบเมนูเต็มจอ → ของแต่ละชิ้นเป็นแถว (รูป ชื่อ ค่าสถานะ ปุ่มใส่/ถอด) · ขวาโชว์น้องใส่ชิ้นที่เลือก
  function ccsW329Row(k, on, sub, attr) {
    let st = sub ?? A0(k) ?? "";
    return `<div class="row${on ? " w9won" : ""}" data-dk="wear:${k}"><span class="ic">${ccsW329Pic(k, "shoppic")}</span><div><b>${_n[k]?.name ?? k}</b><small>${on ? "✅ ใส่อยู่" : ""}${on && st ? " · " : ""}${st}</small></div><button ${attr ?? (on ? `data-w9off="${_n[k]?.slot}"` : `data-w9="${k}"`)}>${on ? "ถอด" : "ใส่"}</button></div>`;
  }
  function ccsW329Tile(k, on, sub) {
    return `<button class="wt w9t${on ? " on" : ""}" data-w9="${k}">${ccsW329Pic(k)}<small>${_n[k].name}</small>${sub ? `<em class="wst">${sub}</em>` : A0(k) ? `<em class="wst">${A0(k)}</em>` : ""}${on ? '<i class="w9on">ใส่อยู่</i>' : ""}</button>`;
  }
  function ccsW329Wearing() {
    let o = Ar(), full = ccsIsFull(o.body);
    let chips = CCS_W329_SLOT.map(([s, l, ic]) => {
      let k = o[s], inc = s === "head" && !k && full;
      return `<div class="w9chip${k ? " has" : ""}${inc ? " inc" : ""}" data-w9go="${s === "body" && full ? "set" : s}">
        <span class="w9ci">${k ? ccsW329Pic(k, "w9img") : inc ? ccsW329Pic(o.body, "w9img") : `<span class="wem dim">${ic}</span>`}</span>
        <span class="w9cl"><b>${l}</b><small>${k ? _n[k].name : inc ? "รวมในชุด" : "ว่าง"}</small></span>
        ${k ? `<button class="w9x" data-w9off="${s}" title="ถอด">✕</button>` : ""}</div>`;
    }).join("");
    let ring = z.fair?.ring?.on ? `<div class="w9chip has" data-w9go="fair"><span class="w9ci"><img class="w9img" src="${ccsUiPic("fair_ring")}" alt=""></span><span class="w9cl"><b>ห่วงยาง</b><small>ห่วงยาง RGB</small></span><button class="w9x" data-w9ring="1" title="ถอด">✕</button></div>` : "";
    return `<div class="w9wear"><div class="w9wh"><b>กำลังใส่</b><button class="w9all" data-w9clear="1">ถอดทั้งหมด</button></div><div class="w9chips">${chips}${ring}</div></div>`;
  }
  // v340: ปรับไฟ RGB แยกเป็นแท็บของตัวเอง (เดิมแผงไฟต่อท้ายรายการหมวก/เสื้อ/ปลอกคอ → เลื่อนลงมาแล้วซ้อนกับรายการ
  //   และพอกดเลือกไฟ จอขวาไปโชว์หมวก/เสื้อตัวอื่นแทน) · แต่ละกลุ่มไฟมีแถวพรีวิวของตัวเอง กดปุ่มไฟแล้วจอขวาค้างที่กลุ่มนั้น
  function ccsW329RgbGroups() {
    let own = typeof ccsOwnWear == "function" ? ccsOwnWear() : [], has = (k) => (typeof WA != "undefined" && WA) || z.fair?.[k], g = [];
    (own.includes("cc:Hat_RGB_Gamer") || own.includes("dw:rgb_gamer")) && g.push(["gamer", "ชุดเกมเมอร์ RGB", "หมวก + เสื้อเกมเมอร์ ใช้ไฟชุดเดียวกัน", "wearrgb:gamer", ccsWearPic(own.includes("cc:Hat_RGB_Gamer") ? "cc:Hat_RGB_Gamer" : "dw:rgb_gamer")]);
    has("collar") && g.push(["collar", "ปลอกคอ RGB", "ปลอกคอไฟจากงานวัด", "wearrgb:collar", ccsUiPic("fair_collar")]);
    has("ring") && g.push(["ring", "ห่วงยาง RGB", "ปรับไฟห่วงยางตอนเล่นน้ำ", "fair:ring", ccsUiPic("fair_ring")]);
    return g;
  }
  function ccsW329Tabs() { return ccsW329RgbGroups().length ? [...CCS_W329_TABS, ["rgb", "💡 ไฟ RGB"]] : CCS_W329_TABS; }
  function ccsW329RgbTab() {
    let gs = ccsW329RgbGroups(), nm = (id) => CCS_RGB_FX.find((f) => f[0] === id)?.[2] ?? id;
    typeof fairModel == "function" && typeof CCS_BZ_MK != "undefined" && (CCS_BZ_MK["fair:ring"] = () => fairModel("ring"));
    return gs.map(([k, title, sub, dk, pic]) => {
      let c = ccsRgbCfg(k);
      return `<div class="row" data-dk="${dk}"><span class="ic">${pic ? `<img class="shoppic" src="${pic}" alt="">` : "💡"}</span><div><b>💡 ${title}</b><small>${sub} · ตอนนี้: ${nm(c.fx)}</small></div></div>${ccsW329Rgb(k, title, dk)}`;
    }).join("") || '<p class="note">ยังไม่มีของที่มีไฟ RGB</p>';
  }
  function ccsW329Rgb(k, title, prev) {
    let c = ccsRgbCfg(k);
    return `<div class="w9rgb" data-rgbk="${k}"${prev ? ` data-rgbprev="${prev}" data-rgbname="${title}"` : ""}><h4 class="qh">💡 ไฟ RGB · ${title}</h4>
      <div class="w9fx">${CCS_RGB_FX.map(([id, en, th]) => `<button class="${c.fx === id ? "on" : ""}" data-rgbfx="${id}"><b>${en}</b><small>${th}</small></button>`).join("")}</div>
      <div class="w9col">${CCS_RGB_COL.map((h) => `<button class="${c.col === h ? "on" : ""}" data-rgbcol="${h}" style="background:#${h.toString(16).padStart(6, "0")}"></button>`).join("")}</div>
      <p class="note">สีหลักใช้กับ Static · Breath · Ripple · Gradient · Comet · Sparkle · Strobe · Dual · Heartbeat · Meteor · Candy · Neon · Chase</p></div>`;
  }
  function ccsW329Body() {
    let own = ccsOwnWear(), o = Ar(), tab = Kh, html = "";
    if (tab === "set") {
      let fulls = own.filter(ccsIsFull);
      html = `<p class="note">ชุดที่มีหมวก/ฮู้ดในตัว ใส่แล้วแทนทั้งหมวกและเสื้อ · เลือกหมวกอื่นจะถอดชุดนี้ออก</p>
        ${fulls.map((k) => ccsW329Row(k, o.body === k)).join("") || '<p class="note">ยังไม่มีชุดเต็มตัว · ซื้อได้ที่แคตตาล็อก</p>'}
        <h4 class="qh">🧩 เซ็ตโบนัส <small>กดเพื่อใส่ชิ้นที่มีทั้งเซ็ต</small></h4>
        ${ccsSets.map((e) => {
          let hv = ccsSetHas(e), ok = hv === e.need.length, pcs = e.need.map((s) => (Array.isArray(s) ? s.find((x) => own.includes(x)) ?? s[0] : s));
          return `<div class="row" data-dk="wearset:${e.id}"><span class="ic">${pcs[0] && _n[pcs[0]] ? ccsW329Pic(pcs[0], "shoppic") : e.ic}</span><div><b>${e.ic} ${e.n} ${ok ? "✅" : `(${hv}/${e.need.length})`}</b><small>${e.d}</small></div><button data-w9set="${e.id}">ใส่ทั้งเซ็ต</button></div>`;
          return `<button class="w9set${ok ? " ok" : ""}" data-w9set="${e.id}"><span class="w9sp">${pcs.map((p) => `<span class="${own.includes(p) || Object.entries(CCS_FULL_HEAD329).some(([b, h]) => h === p && own.includes(b)) ? "" : "miss"}">${_n[p] ? ccsW329Pic(p, "w9img") : ""}</span>`).join("")}</span>
            <span class="w9sl"><b>${e.ic} ${e.n} ${ok ? "✅" : `(${hv}/${e.need.length})`}</b><small>${e.d}</small></span></button>`;
        }).join("")}`;
    } else if (tab === "act") {
      html = ccsActTab7();   // v377: จัดชุดให้เหมาะกับกิจกรรม
    } else if (tab === "rgb") {
      html = ccsW329RgbTab();
    } else if (tab === "fair") {
      let has = (k) => WA || z.fair?.[k];
      html = `${fairCatalog.map(([k, name, cost, desc]) => {
        let owned = has(k), on = k === "hat" ? o.head === "fair:hat" : k === "collar" ? o.neck === "fair:collar" : k === "ring" ? !!z.fair?.ring?.on : !1;
        let sub = !owned ? cost + " ตั๋ว" : k === "koi" ? "เล่น" : on ? "ถอด" : "ใส่";
        typeof fairModel == "function" && (CCS_BZ_MK["fair:" + k] = () => fairModel(k));
        CCS_DESC["fair:" + k] = desc;
        return `<div class="row${on ? " w9won" : ""}" data-dk="${k === "hat" || k === "collar" ? "wear:fair:" + k : "fair:" + k}"><span class="ic"><img class="shoppic" src="${ccsUiPic("fair_" + k)}" alt=""></span><div><b>${name}</b><small>${on ? "✅ ใส่อยู่ · " : owned ? "" : "ยังไม่มี · "}${desc}</small></div><button data-fair="${k}" ${owned ? "" : "disabled"}>${sub}</button></div>`;
      }).join("")}
      <p class="note">🎟 สะสม ${z.marketTickets ?? 0} ใบ · ของที่ยังไม่มีแลกได้ที่ซุ้มเกมงานวัด 18–24 น. · หมวกปลาทองใส่แทนหมวก ปลอกคอ RGB ใส่แทนปลอกคอ</p>
      ${has("collar") || has("ring") ? '<p class="note">💡 ปรับเอฟเฟกต์ไฟปลอกคอ/ห่วงยางได้ที่แท็บ "ไฟ RGB"</p>' : ""}
      ${fairCatalog.filter((c) => has(c[0])).map((c) => `<p class="note">${c[1]}: ${c[3]}</p>`).join("")}`;
    } else {
      let list = own.filter((k) => _n[k].slot === tab && !(tab === "body" && ccsIsFull(k)));
      html = `<div class="row${o[tab] ? "" : " w9won"}" data-dk="wear:none:${tab}"><span class="ic"><span class="emo">🚫</span></span><div><b>ไม่ใส่</b><small>${o[tab] ? "ถอดของช่องนี้" : "✅ ตอนนี้ว่างอยู่"}</small></div><button data-w9none="1" ${o[tab] ? "" : "disabled"}>ถอด</button></div>${list.map((k) => ccsW329Row(k, o[tab] === k)).join("")}
        ${list.length ? "" : '<p class="note">ยังไม่มีของช่องนี้ · ซื้อได้ที่แคตตาล็อกในร้านอาบน้ำตัดขน</p>'}
        ${tab === "head" && ccsIsFull(o.body) ? `<p class="note">ตอนนี้ใส่${_n[o.body].name}อยู่ (มีหมวกในตัว) · เลือกหมวกจะถอดชุดนี้ออก</p>` : ""}
`;
    }
    let st = Object.entries(cb()).filter(([, s]) => s).map(([s, v]) => `${rl[s].ic}${rl[s].n} +${v}`).join(" · ") || "ยังไม่มี", cl = Math.round(z.clean ?? 100);
    return `${ccsW329Wearing()}
      <div class="w9body">${html}</div>
      <p class="note">🎽 พลังจากชุดที่ใส่: ${st}</p>${Object.entries(cb()).filter(([, v]) => v).map(([k, v]) => `<p class="note">${rl[k].ic} ${ccsFx7(k, v)}</p>`).join("")}<p class="note">🫧 ความสะอาด ${cl}%${cl < 60 ? " · ตัวเริ่มเหม็นแล้ว ไปอาบน้ำที่ร้านอาบน้ำตัดขนนะ" : ""}</p>`;
  }
  function ccsW329Open() {
    ccsFairMigrate();
    x1();
    let tabs9 = ccsW329Tabs();
    tabs9.some(([s]) => s === Kh) || (Kh = "head");
    let ls = Ea.querySelector?.(".bzlist")?.scrollTop ?? 0, same = js.classList.contains("on") && yk.textContent.includes("ตู้เสื้อผ้า");
    // v336: แท็บช่องแต่งตัวเป็นแถบหมวดด้านบนของเมนูเต็มจอ (LB/RB · Q/E)
    let pic = { set: "care", head: "hat", eyes: "glasses", face: "face", neck: "neck", body: "body", feet: "feet", act: "mini", fair: null }, rgbPic = ccsW329RgbGroups()[0]?.[4];
    ccsBzNext = { links: tabs9.map(([s, l]) => { let [ic, ...t] = l.split(" "); return { l: t.join(" "), ic: pic[s] ? ccsBzT(pic[s]) : `<img class="bztimg" src="${s === "rgb" && rgbPic ? rgbPic : ccsUiPic("fair_hat")}" alt="">`, on: s === Kh, go: () => ((Kh = s), ke("pop"), ccsW329Open()) }; }) };
    Gi("ตู้เสื้อผ้าน้องเชา", ccsW329Body());
    uo = !0;
    let bl = Ea.querySelector(".bzlist");
    bl && same && (bl.scrollTop = ls);
    let redo = () => ccsW329Open(), q = (s) => Ea.querySelectorAll(s);
    q("[data-wtab]").forEach((b) => b.addEventListener("click", () => { Kh = b.dataset.wtab; ke("pop"); redo(); let c2 = Ea.closest?.(".pcard"); c2 && (c2.scrollTop = 0); }));
    q("[data-w9]").forEach((b) => b.addEventListener("click", () => { vd(b.dataset.w9, !0); ke("heart"); redo(); }));
    q("[data-w9none]").forEach((b) => b.addEventListener("click", () => { delete Ar()[Kh]; x1(); _t(z); ccsSetCheck(); ke("pop"); redo(); }));
    q("[data-w9off]").forEach((b) => b.addEventListener("click", (ev) => { ev.stopPropagation(); delete Ar()[b.dataset.w9off]; x1(); _t(z); ccsSetCheck(); ke("pop"); redo(); }));
    q("[data-w9ring]").forEach((b) => b.addEventListener("click", (ev) => { ev.stopPropagation(); fairUse("ring", redo); }));
    ccsActBind7(q, redo);
    q("[data-w9go]").forEach((b) => b.addEventListener("click", () => { Kh = b.dataset.w9go; ke("pop"); redo(); }));
    q("[data-w9clear]").forEach((b) => b.addEventListener("click", () => { let o = Ar(); for (let s in o) delete o[s]; x1(); _t(z); ccsSetCheck(); ke("pop"); redo(); }));
    q("[data-w9set]").forEach((b) => b.addEventListener("click", () => {
      let e = ccsSets.find((x) => x.id === b.dataset.w9set), own = ccsOwnWear(), o = Ar(), got = 0;
      if (!e) return;
      for (let p of e.need) {
        let k = Array.isArray(p) ? p.find((x) => own.includes(x)) : own.includes(p) ? p : null;
        if (!k) { let fb = Object.entries(CCS_FULL_HEAD329).find(([bd, h]) => (Array.isArray(p) ? p.includes(h) : h === p) && own.includes(bd)); if (fb) continue; }
        k && (vd(k, !0), got++);
      }
      // เสื้อในเซ็ตเป็นชุดเต็มตัว → หมวกในตัวนับแทนหมวกเซ็ต
      ccsIsFull(o.body) && CCS_FULL_HEAD329[o.body] && delete o.head;
      x1(); _t(z); ccsSetCheck();
      got || De("ยังไม่มีชิ้นไหนของเซ็ตนี้ · ซื้อได้ที่แคตตาล็อก", 1800);
      ke("heart"); redo();
    }));
    q("[data-fair]").forEach((b) => b.addEventListener("click", (ev) => { ev.stopPropagation(); ke("pop"); fairUse(b.dataset.fair, redo); }));
    // v340: กดไฟ/สี → เปลี่ยนในที่เดิม ไม่วาดรายการใหม่ (จอขวาค้างที่น้องใส่ชุดไฟ · ตำแหน่งเลื่อนไม่เด้ง)
    let rgbSet = (b, key, val, attr) => {
      let box = b.closest("[data-rgbk]"), k = box.dataset.rgbk;
      ((z.fair ??= {})[k] ??= { on: !1 })[key] = val; _t(z); ke("pop");
      box.querySelectorAll(`[${attr}]`).forEach((x) => x.classList.toggle("on", x === b));
      let row = box.previousElementSibling, sm = row?.matches?.(".row") && row.querySelector("small"), fx = CCS_RGB_FX.find((f) => f[0] === ccsRgbCfg(k).fx);
      sm && fx && (sm.textContent = sm.textContent.replace(/ตอนนี้: .*$/, "ตอนนี้: " + fx[2]));
    };
    q("[data-rgbfx]").forEach((b) => b.addEventListener("click", () => rgbSet(b, "fx", b.dataset.rgbfx, "data-rgbfx")));
    q("[data-rgbcol]").forEach((b) => b.addEventListener("click", () => rgbSet(b, "col", +b.dataset.rgbcol, "data-rgbcol")));
  }
