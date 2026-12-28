  // ===== v335: เมนูร้านเต็มจอแบบ Grand Bazaar (ใช้ทุกร้านในเมือง 4 ร้าน + ร้านในตลาดทุกร้าน) =====
  //   ซ้าย = แถบหมวด (LB/RB · Q/E) + รายการสินค้า (ไอคอน ชื่อ ราคา ปุ่มซื้อ)
  //   ขวา = โมเดล 3D ของจริงในเกมของชิ้นที่เลือก หมุนได้ + ราคา ค่าพลัง ที่มีอยู่ คำบรรยาย
  //   วิธีใช้: ตั้ง ccsBzNext = {links:[{l,ic,on,go}]} ก่อนเรียก Gi() · Gi เห็นค่านี้แล้วแปลงหน้าต่างเป็นแบบเต็มจอ
  //   แถว/ปุ่มเดิมของแต่ละร้านยังอยู่ครบ (ตรรกะการซื้อเดิมไม่เปลี่ยน) แค่จัดหน้าใหม่
  var ccsBzNext = null,
    CCS_BZ_MK = {},   // ร้านที่ไม่มีคีย์สินค้ากลาง (ตลาดท่าเรือ) ลงทะเบียนตัวสร้างโมเดลไว้ที่นี่: data-dk → () => Object3D
    ccsBzTabMem = {};
  // หมวดของแถว (ใช้แบ่งแท็บในร้านที่ไม่มีลิงก์หมวดของตัวเอง)
  // v335: ไอคอนวาดใหม่ของเมนูร้าน (ui/bzt_*.webp แท็บ · ui/bzi_*.webp ไอคอนเล็ก)
  function ccsBzT(n) { return `<img class="bztimg" src="ui/bzt_${n}.webp" alt="">`; }
  function ccsBzI(n) { return `<img class="bzi" src="ui/${n.includes("/") ? n.slice(1) : "bzi_" + n}.webp" alt="">`; }
  var CCS_BZ_CATPIC = { "*": "all", sell: "sell", mini: "mini", dog: "dog", seed: "seed", tool: "tool", wear: "hat", plush: "plush", toy: "toy", pet: "pet", human: "human", drink: "drink", care: "service", bait: "other", fun: "mini", other: "other" };
  var CCS_BZ_STATPIC = { "🍖": "food", "💧": "water", "💪": "muscle", "⚡": "bolt", "♥": "heart", "❤": "heart", "💖": "heart", "🍀": "luck", "❄": "cold", "👃": "/ux_sniff", "⛏": "/shop_shovel", EXP: "spark", "🎟": "spark" };
  var CCS_BZ_CAT = [
    ["sell", "ขาย / แลก", "💰"], ["mini", "มินิเกม", "🎮"], ["dog", "รับเลี้ยง", "🐶"], ["seed", "เมล็ดพันธุ์", "🌱"], ["tool", "อุปกรณ์", "🧰"],
    ["wear", "แต่งตัว", "🎩"], ["plush", "ตุ๊กตา", "🧸"], ["toy", "ของเล่น ขนม", "🦴"], ["pet", "อาหารน้อง", "🥣"], ["human", "ของฝากคน", "🍱"],
    ["drink", "เครื่องดื่ม", "🥤"], ["care", "บริการ", "✨"], ["bait", "เหยื่อ ของฝากเพื่อนทะเล", "🐟"], ["fun", "เกมงานวัด", "🎟"], ["other", "อื่น ๆ", "🛒"],
  ];
  function ccsBzCatOf(row) {
    let k = row.dataset.dk ?? "";
    if (row.querySelector("[data-mini]")) return "mini";
    if (/^(sell|trade|beach)/.test(k) || row.querySelector("[data-egg],[data-bsell]")) return "sell";
    if (k.startsWith("dog:") || k.startsWith("pal:")) return "dog";
    if (k.startsWith("seed:")) return "seed";
    if (k.startsWith("tool:") || k.startsWith("cab:")) return "tool";
    if (/^(hat:|cc:|dw:)/.test(k)) return "wear";
    if (k.startsWith("plush:")) return "plush";
    if (k.startsWith("toy:") || k === "treat" || k === "chew" || k === "snack") return "toy";
    if (/^(bath|brush|vaccine|checkup|vitamin)$/.test(k)) return "care";
    // v379: ของร้านริมทาง/ตลาด (st: market: vm:) น้องเป็นคนกิน → อาหารน้อง · เหยื่อแยกหมวด · "ขนมปัง" ไม่ใช่เครื่องดื่ม ("นม" ในคำว่าขนม)
    const dr = /^[^\u0E00-\u0E7FA-Za-z]*(น้ำ|ชา(?![มช])|กาแฟ|นม|โซดา|โกโก้|โคล่า|มะพร้าว)|ปั่น/.test(ccsBzTxt(row.querySelector("b")));
    if (k === "catfood") return "other";
    if (/เหยื่อ|หญ้าทะเลสด/.test(k)) return "bait";
    if (k === "water" || k.startsWith("vm:") || k.startsWith("market:3:")) return "drink";
    if (/^(mag|dk:plant)$/.test(k)) return "other";
    if (k.startsWith("market:1:")) return "fun";
    if (k.startsWith("dk:")) return dr ? "drink" : typeof s1 != "undefined" && s1[k] ? "human" : "pet";   // ของคน (หมากินไม่ได้ เป็นของฝาก) แยกจากของที่น้องกินได้
    if (k.startsWith("st:") || k.startsWith("market:")) return dr ? "drink" : "pet";
    if (k) return "pet";
    return "other";
  }
  // ข้อความในโหนด (ไอคอน 3D ที่แทนอีโมจิไว้ใช้ aria-label กลับเป็นอีโมจิ)
  function ccsBzTxt(el) {
    if (!el) return "";
    let s = "";
    for (let n of el.childNodes) s += n.nodeType === 3 ? n.data : n.nodeType === 1 ? (n.matches("i.e3w") ? n.getAttribute("aria-label") ?? "" : n.matches("img") ? "" : ccsBzTxt(n)) : "";
    return s;
  }
  // v335: โมเดล GLB ชุด m335 ที่พี่ปั๊มส่งมา (18 ชิ้นที่เดิมไม่มีโมเดล) · โหลดตอนเลือกครั้งแรก แล้วเก็บไว้ใช้ซ้ำ
  //   ในไฟล์มีฐานกลมของตัวเอง (โหนด Pedestal) → เอาออก ใช้ฐานของหน้าร้านแทน
  var CCS_BZ_GLB = {
    "st:หญ้าทะเลสด": 1, "st:แซลมอนทั้งตัว (เหยื่อออร์กา)": 2, "st:ปลาหมึกสด (เหยื่อวาฬนำร่อง)": 3, "st:ปลาซาร์ดีนสด (เหยื่อโลมา)": 4,
    "st:หมึกยักษ์ (เหยื่อวาฬสเปิร์ม)": 5, "sell:ing:shell": 6, "sell:ing:kelp": 7, "sell:ing:pearl": 8, vaccine: 9, checkup: 10, bath: 11,
    "mini:catch": 12, "mini:sort": 13, "sell:egg": 14, "trade:egg": 15, "market:1:0": 16, "market:1:1": 17, "market:1:2": 18,
  };
  for (let k in CCS_BZ_GLB) CCS_BZ_GLB[k] = "m335/m335_" + String(CCS_BZ_GLB[k]).padStart(2, "0");
  // v335: ชุด 57 โมเดลที่ทำใหม่แทนโมเดลที่ปั้นจากโค้ด (ไฟล์ c57/c57_NN.glb เรียงตาม Catalog.csv)
  [
    "kibble", "can", "salmon", "chew", "chick", "dk:congee", "toy:squeak", "dk:bento", "dk:ramen", "dk:chips", "dk:bread", "dk:sushi", "dk:icecream", "dk:sandw",
    "dk:cookie", "dk:seafood", "dk:kitkat", "dk:sausage", "cab:2", "toy:rope", "brush", "hat:straw", "hat:beanie", "hat:party", "hat:crown", "hat:ribbon",
    "hat:bandana", "hat:bowtie", "hat:scarf", "hat:heartglasses", "dw:col_red", "dw:col_blue", "dw:col_pink", "dw:col_black", "dw:col_green",
    "st:ตับไก่ย่าง", "st:อกไก่ย่าง", "st:เพรทเซลเนยสด", "st:ฮอกไกโดชีสซอฟต์เค้ก", "st:วาฟเฟิล", "st:พายไก่", "st:ปลาทูนึ่ง (แกะก้าง)", "st:แซลมอนย่าง", "st:ปลานิลนึ่ง",
    "st:กุ้งลวก", "st:ซุปปลา", "market:0:0", "market:0:1", "market:0:2", "market:0:3", "market:0:4", "market:3:0", "market:3:1", "market:3:2", "market:3:3", "market:3:4", "market:3:5",
  ].forEach((k, i) => (CCS_BZ_GLB[k] = "c57/c57_" + String(i + 1).padStart(2, "0")));
  // ของที่ใช้โมเดลชิ้นเดียวกัน
  Object.assign(CCS_BZ_GLB, { "crs:hurdle": "agility/hurdle", "crs:tire": "agility/tire", "crs:broad": "agility/longjump", "crs:hoops": "agility/triplehoop", "crs:weave": "agility/weave", "crs:tunnel": "agility/tunnel", "crs:beam": "agility/dogwalk", "crs:seesaw": "agility/seesaw", "crs:aframe": "agility/aframe", "crs:steps": "agility/steps", "crs:table": "agility/waittable" });   // v337: อุปกรณ์สนามฝึก 11 ชิ้น
  Object.assign(CCS_BZ_GLB, { "job:deliver": "job/parcel", "job:litter": "job/recycle", "job:letter": "job/letter" });   // v337: บอร์ดงาน
  Object.assign(CCS_BZ_GLB, { "cab:3": CCS_BZ_GLB["cab:2"], "st:ขนมปังแถว": CCS_BZ_GLB["dk:bread"], "dk:ribeye": CCS_BZ_GLB["market:0:0"] });
  delete CCS_BZ_GLB["st:ปลานิลนึ่ง"];   // v351: เดิมใช้ปลาตัวเดียวกับปลาทู
  var ccsBzGlbC = new Map();
  function ccsBzGlb(n, dk) {   // n = "m335/m335_01" หรือ "c57/c57_01"
    let c = ccsBzGlbC.get(n);
    if (c?.scene) return c.scene.clone(!0);
    if (c) c.wait = () => ccsBzV && ccsBzV.key === dk && ((ccsBzV.key = null), Ea.__bzRefresh?.());   // กำลังโหลดล่วงหน้าอยู่ → เสร็จแล้ววาดใหม่
    if (!c) {
      c = {};
      ccsBzGlbC.set(n, c);
      Po(`/farm/${n}.glb`)
        .then((g) => {
          let s = g.scene;
          s.getObjectByName("Pedestal")?.removeFromParent();
          c.scene = s;
          // ยังเลือกชิ้นนี้อยู่ → วาดใหม่ด้วยโมเดลจริง
          ccsBzV && ccsBzV.key === dk && ((ccsBzV.key = null), Ea.__bzRefresh?.());
        })
        .catch((e) => (console.warn("m335", n, e), ccsBzGlbC.delete(n)));
    }
    return null;   // ระหว่างโหลดแสดงรูปไอคอนไปก่อน
  }
  // ตัวสร้างโมเดล 3D ของจริงในเกมของคีย์นี้ (ตัวเดียวกับที่น้องคาบ/วาง/สวม)
  function ccsBzMake(dk) {
    if (!dk) return null;
    dk = CCS_FRESH_SAME[dk] ?? dk;
    if (dk.startsWith("vm:") && !CCS_FRESH351[dk]) dk = dk.slice(3);   // v379: ของตู้กดน้ำใช้โมเดลเดียวกับที่น้องคาบ
    if (CCS_FRESH351[dk]) return () => ccsFresh351(dk);   // v351: ของสดปั้นใหม่
    if (CCS_BZ_GLB[dk]) return () => ccsBzGlb(CCS_BZ_GLB[dk], dk);   // โมเดลไฟล์ที่ทำใหม่มาก่อนโมเดลจากโค้ด
    if (CCS_BZ_MK[dk]) return CCS_BZ_MK[dk];
    if (dk.startsWith("vm:")) dk = dk.slice(3);   // ตู้กดน้ำ: คีย์เดียวกับของที่น้องคาบ
    try {
      if (dk.startsWith("dog:") || dk.startsWith("pal:")) {
        let d = T1.find((x) => x.key === dk.slice(4));
        return d?.make ?? null;
      }
      if (dk.startsWith("wear:") || dk.startsWith("wearset:") || dk.startsWith("wearrgb:") || dk.startsWith("act7:")) return () => ccsBzOutfit(dk);   // v336: ตู้เสื้อผ้า → น้องใส่ชุดปัจจุบัน + ชิ้นที่เลือก
      // v336: ของสวมที่ในเกมสร้างบนตัวน้อง → สร้างแบบเดียวกันบนหุ่นน้องที่ซ่อนไว้
      let cn = dk.startsWith("cc:") ? dk.slice(3) : dk.startsWith("hat:cc:") ? dk.slice(7) : null;
      if (cn && typeof CCS_HAT327 != "undefined" && CCS_HAT327[cn]) return () => { let r = ccsBzDummy(), g = null; try { g = r && ccsHat327(r, cn, Jg(r)); } catch (e) { console.warn("bz hat", cn, e); } return g || r0(cn, Ok(cn), "center"); };
      if (dk === "hat:sunglasses" && typeof _n != "undefined" && _n.sunglasses) return () => ccsBzDressed(_n.sunglasses.slot, "sunglasses");   // แว่นใส่บนหน้าน้องแบบในเกม
      if (dk.startsWith("dw:")) {
        let w = R0.find((a) => a.key === dk.slice(3));
        if (w && (w.slot === "body" || w.slot === "feet")) return () => ccsBzDressed(w.slot, dk);   // เสื้อ/รองเท้าเป็นลายบนตัวน้อง → โชว์น้องใส่
      }
      let cc = dk.startsWith("hat:cc:") ? dk.slice(7) : dk.startsWith("cc:") ? dk.slice(3) : null;
      if (cc) return () => r0(cc, Ok(cc), "center");
      if (dk.startsWith("dw:")) {
        let w = R0.find((a) => a.key === dk.slice(3));
        return w?.bib ? () => ccsBzDressed("neck", dk) : w?.slot === "neck" ? () => Bk(w) : null;
      }
      let f = ccsFoodFn(dk);
      if (f) return f;
      let w = ccsPackFind(dk);
      if (w) return w.thumb && w.make ? () => w.thumb() ?? w.make() : w.thumb || w.make || null;   // thumb ว่าง (เช่นแว่นกันแดด) → ใช้โมเดลจริง
      let L = ccsMenuLook(dk, null, !0);
      if (L?.t === "model") return L.f;
    } catch (e) {}
    return null;
  }
  // v336: หุ่นน้องสำหรับสร้างของสวม (ไม่แสดง ใช้วัดหัว/คอ) และน้องใส่เสื้อ/รองเท้าสำหรับโชว์
  var ccsBzDum = null;
  function ccsBzDummy() {
    if (!ccsBzDum) try { ccsBzDum = ui("orange", 0.8); } catch (e) { return null; }
    ccsBzDum.root?.updateMatrixWorld(!0);
    return ccsBzDum;
  }
  // v377: หุ่นน้องสองตัวสลับกัน — ตัวที่โชว์อยู่ยังหมุนต่อ ระหว่างอีกตัวแต่งชุดใหม่เสร็จแล้วค่อยสลับ (เดิมหุ่นตัวเดียว ต้องหยุดภาพรอทุกครั้งที่เลื่อน)
  var ccsBzMans = [], ccsBzManCoat = "";
  function ccsBzMannequin() {
    const coat = z?.coat && o0[z.coat] ? z.coat : "orange", V = ccsBzV;
    if (ccsBzManCoat !== coat) { ccsBzMans = []; ccsBzManCoat = coat; }
    const busy = (m) => { let o = m?.root; while (o) { if (o === V?.obj) return !0; o = o.parent; } return !1; }, n = busy(ccsBzMans[0]) ? 1 : 0;
    const m = (ccsBzMans[n] ??= ui(coat, 0.8)), o = m.root; o.removeFromParent(); o.position.set(0, 0, 0); o.updateMatrixWorld(!0);
    if (V && !V.dogBox) { try { qk(m, {}); } catch (e) {} o.updateMatrixWorld(!0); V.dogBox = ccsBzDogBox(o); }   // v379: วัดตัวน้องตอนไม่ใส่อะไร (เดิมวัดจากชุดแรกที่เปิด ชุดผึ้งมีปีก น้องเลยตัวเล็กไปทั้งเมนู)
    return m;
  }
  function ccsBzDressed(slot, key) {
    let r = ccsBzMannequin();
    try { qk(r, { [slot]: key }); } catch (e) { console.warn("bz dress", e); }
    return r;
  }
  function ccsBzOutfit(dk) {
    let o = { ...(typeof Ar == "function" ? Ar() : {}) };
    if (dk === "wearrgb:gamer") {   // v340: แท็บไฟ RGB → ใส่หมวก+เสื้อเกมเมอร์ที่มี ทับชุดปัจจุบัน
      let own = typeof ccsOwnWear == "function" ? ccsOwnWear() : [];
      own.includes("cc:Hat_RGB_Gamer") && (o.head = "cc:Hat_RGB_Gamer");
      own.includes("dw:rgb_gamer") && (o.body = "dw:rgb_gamer");
    } else if (dk === "wearrgb:collar") o.neck = "fair:collar";
    else if (dk === "act7:back") o = { ...(z.wearPrev7 ?? o) };
    else if (dk.startsWith("act7:")) o = ccsBest7(dk.slice(5)).out;   // v377: โชว์น้องใส่ชุดที่จัดให้
    else o = bz9Outfit(dk);   // v379: กติกาเดียวกับตอนกดใส่จริง
    ccsBzRgb = /rgb|fair:(collar|ring)|RGB/i.test(dk + JSON.stringify(o));
    let r = ccsBzMannequin();
    try { qk(r, o); } catch (e) { console.warn("bz outfit", e); }
    return r;
  }
  // ขนาดน้องตามวัย: ใช้สเกลเดียวกันทุกตัว (ตัวโตเชาเชา = สูง 1.25 บนแท่น) ไม่ขยายให้เท่ากัน
  var ccsBzDogK = 0;
  function ccsBzDogScale() {
    if (ccsBzDogK) return ccsBzDogK;
    try {
      let r = ui("orange", 0.8), o = r.root ?? r;
      o.updateMatrixWorld(!0);
      let h = new mt().setFromObject(o).getSize(new H()).y;
      ccsBzDogK = 1.25 / Math.max(0.05, h);
    } catch (e) { ccsBzDogK = 1; }
    return ccsBzDogK;
  }
  // ---- จอ 3D ฝั่งขวา (WebGL แยกตัวเล็ก ๆ หนึ่งตัว ใช้ซ้ำทุกร้าน) ----
  var ccsBzV = null, ccsBzRgb = !1;   // ccsBzRgb: ชิ้นที่โชว์มีไฟ RGB → ไฟวิ่งต่อ ตัวโมเดลนิ่ง
  function ccsBzView() {
    if (ccsBzV) return ccsBzV;
    let cv = document.createElement("canvas");
    cv.className = "bzcv";
    let ren = new ih({ canvas: cv, antialias: !0, alpha: !0, powerPreference: "high-performance" });
    ren.setPixelRatio(Math.min(2, Math.max(1.5, devicePixelRatio || 1)));   // v379: ภาพนิ่ง วาดครั้งเดียว จึงใช้ความละเอียดสูงขึ้นได้
    ren.outputColorSpace = Ye;
    ren.debug.checkShaderErrors = !1;
    ren.toneMapping = 7;   // v379: โทนแบบภาพสินค้า สีตรงกับไอคอน (โทนฟิล์มของฉากเมืองทำสีครีม/เหลืองซีดเป็นขาว)
    ren.toneMappingExposure = 1;
    ren.setClearColor(0, 0);
    let sc = new pc(), cam = new Tn(30, 1, 0.01, 60);
    // แสงสตูดิโอ + ห้องสะท้อนแสงนุ่ม ๆ (โลหะ/มงกุฎไม่ดำ)
    try {
      let room = new pc(), box = new R(new ee(10, 6, 10), new be({ color: 0x8a7866, side: 1 }));
      box.position.y = 2;
      room.add(box);
      for (let [x, y, z, w, h, c] of [[0, 4.9, 0, 6, 6, 0xfff4e0], [-4.9, 2, 1, 4, 3, 0xffe2b8], [4.9, 2.4, -1, 4, 3, 0xdcecff], [0, 2, 4.9, 6, 2, 0xffffff]]) {
        let p = new R(new Te(w, h), new be({ color: c, side: 2 }));
        p.position.set(x, y, z);
        p.lookAt(0, 1, 0);
        p.material.color.multiplyScalar(3.2);
        room.add(p);
      }
      let pm = new Ql(ren);
      sc.environment = pm.fromScene(room, 0.035).texture;
      pm.dispose();
    } catch (e) {}
    sc.environmentIntensity = 0.62;   // v379: แสงเดิมจ้าไป สีซีดกว่ารูปไอคอน
    sc.add(new Tc(0xfff8ee, 0x8a705a, 0.72));
    let key = new hr(0xfffaf2, 2.15);
    key.position.set(2.5, 4.5, 4);
    sc.add(key);
    let rim = new hr(0xcfe6ff, 1.2);
    rim.position.set(-3, 2.5, -3.5);
    sc.add(rim);
    // ฐานวางกลม + เงานุ่ม
    let base = new J(),
      disc = new R(new re(1.05, 1.12, 0.12, 48), new X({ color: 0xf8ead0, roughness: 0.75 })),
      rimM = new R(new vt(1.085, 0.03, 8, 64), new X({ color: 0xc89a5c, roughness: 0.5, metalness: 0.2 }));
    disc.position.y = -0.06;
    rimM.rotation.x = Math.PI / 2;
    rimM.position.y = 0.0;
    let sh = document.createElement("canvas");
    sh.width = sh.height = 128;
    let g = sh.getContext("2d"), gr2 = g.createRadialGradient(64, 64, 4, 64, 64, 62);
    gr2.addColorStop(0, "rgba(60,38,18,.42)");
    gr2.addColorStop(1, "rgba(60,38,18,0)");
    g.fillStyle = gr2;
    g.fillRect(0, 0, 128, 128);
    let st = new ut(sh);
    let shadow = new R(new Te(1.6, 1.6), new be({ map: st, transparent: !0, depthWrite: !1 }));
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.y = 0.004;
    base.add(disc, rimM, shadow);
    sc.add(base);
    let piv = new J();
    sc.add(piv);
    ccsBzV = { cv, ren, sc, cam, piv, shadow, obj: null, key: null, yaw: 0.5, vy: 0, drag: null, raf: 0, t0: 0, h: 1, w: 0, hh: 0 };
    // ลากหมุนด้วยเมาส์/นิ้ว
    cv.addEventListener("pointerdown", (e) => {
      ccsBzV.drag = { x: e.clientX, y0: ccsBzV.yaw };
      cv.setPointerCapture?.(e.pointerId);
    });
    cv.addEventListener("pointermove", (e) => ccsBzV.drag && ((ccsBzV.yaw = ccsBzV.drag.y0 + (e.clientX - ccsBzV.drag.x) * 0.012), (ccsBzV.dirty = 2)));
    let up = () => (ccsBzV.drag = null);
    cv.addEventListener("pointerup", up);
    cv.addEventListener("pointercancel", up);
    return ccsBzV;
  }
  // วางโมเดลของคีย์นี้บนฐาน (ปรับขนาดให้พอดีเท่ากันทุกชิ้น) · คืน false ถ้าไม่มีโมเดล
  function ccsBzShow(dk, done) {
    let V = ccsBzView();
    if (V.key === dk) return done?.(!!V.obj), !!V.obj;
    V.pend = null; if (ccsFreshPend(dk)) { V.pend = dk; V.obj && V.piv.remove(V.obj); V.obj = null; V.dirty = 4; done?.(!1); return !1; }   // v379: ยังปั้นไม่เสร็จ → โชว์รูปไอคอนก่อน แล้วสลับเป็นโมเดลเมื่อพร้อม
    V.key = dk; const tok = (V.tok = (V.tok ?? 0) + 1), none = () => { V.obj && V.piv.remove(V.obj); V.obj = null; done?.(!1); return !1; };
    let mk = ccsBzMake(dk), o = null;
    try {
      o = mk ? mk() : null;
    } catch (e) {
      o = null;
    }
    o = o?.root ?? o;
    if (!o || !o.isObject3D) return none();
    { const t = BZ9_TILT[dk] ?? (dk.startsWith("plush:") ? [0, -.85] : null); if (t) { const a = new J(), b = new J(), c = new J(); a.rotation.y = .5 + t[1]; b.rotation.x = t[0]; c.rotation.y = -.5; a.add(o); b.add(a); c.add(b); o = c; } }   // ของแบนราบ: เอียงเข้าหาคนดูเฉพาะในเมนู ให้เห็นหน้าของชัดแบบในไอคอน
    let holder = new J(), worn = /^wear/.test(dk) || ccsBzMans.some((m) => m.root === o);
    holder.add(o);
    holder.updateMatrixWorld(!0);
    let b = worn ? (V.dogBox ??= ccsBzDogBox(o)).clone() : new mt().setFromObject(holder), s3 = b.getSize(new H()), c = b.getCenter(new H());
    if (!isFinite(s3.x) || s3.length() < 1e-4) return none();
    let top = worn ? ccsBzTop(o, b.max.y) : b.max.y, sy = top - b.min.y, s = Math.min(1.5 / Math.max(s3.x, s3.z, 1e-3), 1.3 / Math.max(s3.y, 1e-3));   // กว้างไม่เกินฐาน สูงไม่ล้นจอ
    if (dk.startsWith("dog:")) s = Math.min(s * 1.15, ccsBzDogScale());   // v336: น้องเล็ก/กลาง/ใหญ่ตามจริง
    o.position.sub(new H(c.x, b.min.y, c.z));
    holder.scale.setScalar(s);
    o.traverse((m) => {
      m.frustumCulled = !1;
      m.castShadow = m.receiveShadow = !1;
    });
    const swap = () => {
      if (V.tok !== tok) return;
      const had = !!V.obj; V.obj && V.piv.remove(V.obj);
      V.piv.add(holder); V.obj = holder; V.h = sy * s;
      V.shadow.scale.setScalar(Math.min(1.3, Math.max(0.55, (Math.max(s3.x, s3.z) * s) / 1.2)));
      had && worn && V.worn || (V.yaw = 0.5); V.worn = worn;   // v379: ภาพนิ่ง มุมเฉียงหน้า · ลองชุดต่อกันใช้มุมที่พี่หมุนค้างไว้
      V.zoom = worn ? BZ9_ZOOM[_n[dk.slice(5)]?.slot] ?? null : null; V.dirty = 4; done?.(!0);
    };
    // ยังไม่เคยใช้ shader ชุดนี้ → เตรียมเบื้องหลัง ภาพเดิมอยู่ต่อ แล้วค่อยสลับตอนพร้อม
    ccsBzPrep(holder).then(swap, swap);
    return !0;
  }
  function ccsBzDogBox(o) {   // กรอบเฉพาะตัวน้อง ไม่รวมของสวม วัดครั้งเดียว → น้องไม่ขยับขึ้นลงตามขนาดหมวก
    const B = new mt(), b = new mt(); (function walk(n) { if (/^ccsAccHold/.test(n.name)) return; if (n.isMesh && n.geometry?.attributes?.position && !n.userData.noWL) { n.geometry.boundingBox || n.geometry.computeBoundingBox(); B.union(b.copy(n.geometry.boundingBox).applyMatrix4(n.matrixWorld)); } n.children.forEach(walk); })(o); return B;
  }
  function ccsBzTop(o, y) { const b = new mt(); for (const n of ["ccsAccHoldHead"]) { const h = o.getObjectByName(n); if (!h) continue; for (const m of h.children) { m.geometry.boundingBox || m.geometry.computeBoundingBox(); b.copy(m.geometry.boundingBox).applyMatrix4(m.matrixWorld); y = Math.max(y, b.max.y); } } return y; }
  async function ccsBzPrep(root) {
    const V = ccsBzV, tx = [], seen = V.txs ??= new WeakSet();
    root.traverse((m) => { for (const M of [].concat(m.material ?? [])) for (const k in M) { const T = M[k]; T?.isTexture && T.image && !T.isRenderTargetTexture && !seen.has(T) && (seen.add(T), tx.push(T)); } });
    const n0 = V.ren.info.programs.length; let set; try { set = V.ren.compile(root, V.cam, V.sc); } catch { return; }
    while (tx.length) { const t = performance.now(); while (tx.length && performance.now() - t < 4) try { V.ren.initTexture(tx.pop()); } catch {} tx.length && (await new Promise((r) => requestAnimationFrame(r))); }
    if (V.ren.info.programs.length === n0) return;
    const ps = V.ren.properties, t0 = performance.now();
    for (;;) { for (const m of set) (ps.get(m).currentProgram?.isReady() ?? !0) && set.delete(m); if (!set.size || performance.now() - t0 > 4000) return; await new Promise((r) => setTimeout(r, 12)); }
  }
  var ccsBzWant = null;
  function ccsBzAsk(k, cb) {
    ccsBzWant = { k, cb, t: performance.now() };
    if (ccsBzV?.key === k) (cb(!!ccsBzV.obj), (ccsBzWant = null));
  }
  // หน้าร้าน/ตู้เสื้อผ้าเต็มจอกำลังบังฉากอยู่
  function ccsBzCover() { return !SV.on && !!ccsBzV?.raf && js.classList.contains("bazaar") && js.classList.contains("on"); }
  // โหลดไฟล์โมเดลของสินค้าในหน้านี้ไว้ก่อนทีละชิ้นตอนเครื่องว่าง → กดดูแล้วขึ้นเลย
  function ccsBzPrefetch(keys) {
    const q = [...new Set(keys.map((k) => CCS_BZ_GLB[k]).filter((n) => n && !ccsBzGlbC.has(n)))], id = (ccsBzPrefetch.id = (ccsBzPrefetch.id ?? 0) + 1);
    const next = () => {
      const n = q.shift();
      if (!n || id !== ccsBzPrefetch.id || !js.classList.contains("on")) return;
      if (ccsBzGlbC.has(n)) return next();
      const c = {}; ccsBzGlbC.set(n, c);
      Po(`/farm/${n}.glb`).then(async (g) => {
        const s = g.scene; s.getObjectByName("Pedestal")?.removeFromParent(); c.scene = s;
        await ccsBzReady(s);
        c.wait?.(); (window.requestIdleCallback ?? setTimeout)(next, { timeout: 400 });
      }).catch(() => { ccsBzGlbC.delete(n); next(); });
    };
    setTimeout(next, 350);
    // v379: ชิ้นที่ปั้นในเครื่อง ทยอยปั้นตอนที่ผู้เล่นหยุดเลือกเกินครึ่งวินาที
    ccsBzOwn = [...new Set(keys)].filter(ccsFreshPend);
  }
  // ปั้นทีละนิดทุกเฟรมขณะเปิดเมนู: ชิ้นที่กำลังเลือกก่อน แล้วค่อยชิ้นอื่นในร้าน
  var ccsBzOwn = [];
  function ccsBzPump() {
    const V = ccsBzV, p = V?.pend; if (p) { if (ccsFreshStep(p, 9)) { V.pend = null; V.key = null; Ea.__bzRefresh?.(); } return; }
    if (ccsBzOwn.length && performance.now() - (bz9Mem.mv ?? 0) > 180 && ccsFreshStep(ccsBzOwn[0], 4)) ccsBzOwn.shift();
  }
  // เตรียม shader + ภาพของโมเดลให้จอเล็กทีละนิด ก่อนโชว์จริง
  async function ccsBzReady(root) { ccsBzV && (await ccsBzPrep(root)); }
  // ตอนหน้าโหลดเกม: เปิดจอโมเดลและคอมไพล์ชุดทุกแบบไว้ก่อน เปิดตู้เสื้อผ้า/ร้านครั้งแรกจึงไม่ค้าง
  async function ccsBzWarm(frame) {
    const V = ccsBzView(), seen = {};
    V.ren.setSize(64, 64, !1); V.w = 0;
    const list = [null];
    for (const w of R0) { const g = w.slot + "|" + (w.slot === "body" ? w.deco ?? w.pat ?? "" : w.slot === "feet" ? (w.shoe ? "s" + w.key : w.pat ?? "") : w.bib ? "bib" : "c"); seen[g] || ((seen[g] = 1), list.push(["body", "feet", "neck"].includes(w.slot) ? [w.slot, "dw:" + w.key] : null)); }
    list.push(["head", "cc:Hat_Dugong"], ["head", "crown"], ["head", "cc:Hat_51"], ["eyes", "cc:Glasses_18"]);   // v377: เนื้อผ้าขนนุ่ม ทอง หนังเคลือบ เลนส์แว่น — เลื่อนดูหมวกและแว่นครั้งแรกไม่สะดุด
    for (const it of list) {
      const r = it ? ccsBzDressed(it[0], it[1]) : ccsBzDressed("neck", undefined);
      V.piv.add(r.root);
      try { V.ren.compile(V.sc, V.cam); } catch (e) {}
      if (it === null || it[0] === "neck") { r.root.traverse((m) => (m.frustumCulled = !1)); V.cam.position.set(0, 1, 5); V.cam.lookAt(0, .6, 0); V.ren.render(V.sc, V.cam); }
      V.piv.remove(r.root);
      await frame();
    }
    V.key = null; V.obj = null;
  }
  function ccsBzLoop() {
    let V = ccsBzV;
    if (!V) return;
    ccsBzPump();
    if (ccsBzWant && (performance.now() - ccsBzWant.t > 45 || !V.obj)) { const w = ccsBzWant; ccsBzWant = null; ccsBzShow(w.k, w.cb); }
    if (!js.classList.contains("on") || !js.classList.contains("bazaar") || !V.cv.isConnected) return void (V.raf = 0);
    V.raf = requestAnimationFrame(ccsBzLoop);
    let box = V.cv.parentElement, w = box.clientWidth, h = box.clientHeight;
    if (w < 8 || h < 8) return;
    (w !== V.w || h !== V.hh) && ((V.w = w), (V.hh = h), V.ren.setSize(w, h, !1), (V.cam.aspect = w / h), V.cam.updateProjectionMatrix(), (V.dirty = 2));
    // v379: ภาพนิ่ง — ไม่หมุนเอง ไม่ลอยขึ้นลง · วาดเฉพาะตอนเปลี่ยนชิ้น หมุนเอง (ลาก/สติ๊กขวา) หรือไฟ RGB วิ่ง · วาดเผื่อภาพโหลดช้าทุกครึ่งวินาที
    const t = performance.now(); if (!(V.dirty > 0) && t - V.t0 < (ccsBzRgb && V.worn || /^fair:(ring|collar)/.test(V.key ?? "") ? 30 : 500)) return; V.dirty > 0 && V.dirty--; V.t0 = t;
    V.piv.rotation.y = V.yaw; V.piv.scale.setScalar(1); V.piv.position.y = 0.02;
    const Z = V.zoom, zm = Z?.[0] ?? 1, ty = Math.max(0.35, V.h * 0.5), side = (box.querySelector(".bzslots")?.offsetWidth ?? 0) * 2.1, dist = Math.max(4.1, V.h * 3.1) / Math.min(1, ((w - side) / h) * (side ? 1.8 : 0.95)) / zm, ly = Z ? V.h * Z[1] : ty * 0.92;
    V.cam.position.set(0, ly + dist * (Z ? 0.12 : V.worn || (V.key ?? "").startsWith("dog:") ? 0.27 : 0.42), dist); V.cam.lookAt(0, ly, 0);
    V.ren.render(V.sc, V.cam);
  }
  const BZ9_TILT = { "st:อกไก่ย่าง": [.62, 0], "st:ฮอกไกโดชีสซอฟต์เค้ก": [.36, -.3], "st:กุ้งลวก": [.85, -.3], "dk:cookie": [.42, -.2], "dk:ribeye": [.30, 0], "dk:salmonpk": [.30, 0] };   // [เอียง, หันหน้า]
  const BZ9_ZOOM = { eyes: [1.28, .58], face: [1.28, .56], head: [1.05, .54], neck: [1.15, .52] };   // ของชิ้นเล็กบนหน้า/คอ ขยับกล้องเข้าใกล้ให้เห็นชัด
  function ccsBzKick() {
    if (!ccsBzV) return; ccsBzV.dirty = Math.max(ccsBzV.dirty ?? 0, 2); ccsBzV.raf || (ccsBzV.raf = requestAnimationFrame(ccsBzLoop));
  }
  // ---- แปลงหน้าต่างร้านเป็นแบบเต็มจอ ----
  var CCS_BZ_WSTAT = [["🍀", "โชคดี"], ["⚡", "ขาไว"], ["💪", "อึดทน"], ["💖", "เสน่ห์"], ["❄", "ทนร้อน"], ["👃", "จมูกไว"], ["⛏", "ขุดเก่ง"], ["🕵", "นักสืบ"], ["💞", "ความผูกพัน"], ["🧣", "ความอบอุ่น"]];   // v337: เพิ่ม จมูก/ขุด/นักสืบ (เดิมตกไปอยู่แถวรายละเอียด)
  var CCS_BZ_STAT = [["🍖", "อิ่ม"], ["💧", "น้ำ"], ["💪", "พลัง"], ["⚡", "พลัง"], ["♥", "ใจ"], ["❤", "ใจ"], ["💖", "ใจ"], ["EXP", "EXP"], ["🎟", "ตั๋ว"]];
  // v379: ccsBzWire (ช่องไอคอน) + คีย์บอร์ด อยู่ที่ 57oa-ccs-v379-grid.js
  // ลิงก์หน้าของร้านสัตว์เลี้ยง / อาบน้ำตัดขน (หน้าเดิมแยกกัน → รวมเป็นแท็บเดียวกันด้านบน)
  function ccsBzShop(id) {
    return zn.find((s) => s.def.id === id);
  }
  function ccsBzPetLinks(on) {
    let sh = ccsBzShop("petshop");
    return sh ? [
      { l: "รับเลี้ยง", ic: ccsBzT("dog"), on: on === "adopt", go: () => gb(sh) },
      { l: "ของเล่น ตุ๊กตา ขนม", ic: ccsBzT("plushtoy"), on: on === "toys", go: () => v1(sh, !0) },
      { l: "อาหารแมว", ic: ccsBzT("cat"), on: on === "cat", go: () => ccsCatFoodShop(() => gb(sh)) },
    ] : [];
  }
  function ccsBzGroomLinks(on) {
    let sh = ccsBzShop("groom");
    if (!sh) return [];
    let L = [{ l: "บริการ & ขายดี", ic: ccsBzT("care"), on: on === "shop", go: () => v1(sh) }];
    if (typeof mr == "function" && mr())
      for (let [c, l, p] of [["Hat", "หมวก", "hat"], ["Glasses", "แว่น", "glasses"], ["face", "หน้า", "face"], ["neck", "ปลอกคอ · ผ้ากันเปื้อน", "neck"], ["body", "เสื้อ", "body"], ["feet", "รองเท้า", "feet"]])
        L.push({ l, ic: ccsBzT(p), on: on === c, go: () => ((qc = c), OE()) });
    return L;
  }
