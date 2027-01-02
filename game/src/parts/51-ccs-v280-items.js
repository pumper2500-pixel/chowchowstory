  // ===== v280: ของใหม่ร้านถูกจัง! มาร์ท 22 อย่าง (ของใช้ติดตัว · ของกินน้อง · ของฝาก · ของเล่น · นิตยสาร) + เกร็ดความรู้ =====
  //   ของใช้ติดตัวเก็บใน z.tools (ซื้อครั้งเดียว) · ของกินน้องใช้ระบบคาบ/กินเดิม (o6) · ของฝากใช้ระบบให้ของชาวเมืองเดิม (s1/Ip)
  //   รูปในเมนูเรนเดอร์จากโมเดลที่มีในเกมทุกชิ้น
  var CCS_V280_TOOLS = {
      ring: ["ห่วงยาง RGB", "🛟", "ว่ายได้ไกลถึงเกาะประภาคาร · ว่ายน้ำประหยัดพลัง 70% · ไฟ RGB 20 แบบ ปรับสีได้", 1200, "k_ring", 0.42],
      surf: ["กระดานโต้คลื่น", "🏄", "เลี้ยวตามคลื่น · กระโดดบนสันคลื่นเพื่อหมุนตัว", 900, "k_surf", 0.5],
      umbrella: ["ร่มกันฝน", "☂️", "ฝนตก/พายุ น้องไม่เปียก ขนไม่สกปรก", 300, "k_umbrella", 0.5],
      towel: ["ผ้าขนหนู", "🧺", "ขึ้นจากน้ำแล้วเช็ดตัวแห้งทันที", 120, "b_towel", 0.4],
      torch: ["คบไฟพกพา", "🔥", "กลางคืนมีแสงส่องรอบตัวน้อง", 250, "b_torch", 0.5],
      shovel: ["พลั่วขุดทราย", "⛏️", "ขุดหาของบนหาดทราย วันละ 3 ครั้ง", 300, "b_shovel", 0.45],
      bigpack: ["เป้ใบใหญ่", "🎒", "กระเป๋าเป้ 8 → 12 ช่อง", 600, "bag_001", 0.4],
      cooler: ["กระติกน้ำแข็ง", "🧊", "วันร้อน 33°C ขึ้นไป ความกระหายลดช้าลงครึ่งหนึ่ง", 350, "b_coolbox", 0.4],
    },
    // ของกินน้อง: [ชื่อ, emoji, ราคา, โมเดล, ขนาดรูป, [อิ่ม, น้ำ, พลัง], ป้ายผล]
    CCS_V280_FOOD = {
      "dk:congee": ["ข้าวต้มหมูจืด", "🍲", 45, "bowl_001", 0.34, [70, 20, 10], "+70🍖 +20💧 +10💪 ผูกพัน +2"],
      "dk:melon": ["แตงโมเย็นไม่มีเมล็ด", "🍉", 25, "Watermelon_Slice_1", 0.3, [10, 45, 0], "+45💧 วันร้อนได้อีก +35💧"],
      "dk:pumpkin": ["ฟักทองนึ่ง", "🎃", 30, "Pumpkin_Quarter", 0.3, [30, 0, 10], "+30🍖 +10💪 ขนสวย 🫧+10"],
      "dk:tomato": ["มะเขือเทศสุกสีแดง", "🍅", 15, "Tomato", 0.22, [12, 10, 8], "+12🍖 +10💧 +8💪 แคลอรีต่ำ"],
      "dk:egg": ["ไข่ต้มสุก", "🥚", 12, "egg_001", 0.2, [30, 0, 5], "+30🍖 +5💪 ขนเงา 🫧+5"],
      "dk:cake": ["เค้กวันเกิดสูตรน้องหมา", "🎂", 120, "cheesecake_001", 0.32, [40, 0, 30], "+40🍖 +30💪 ฉลอง! ผูกพัน +10 (วันละครั้ง)"],
      "dk:yogurt": ["โยเกิร์ตรสธรรมชาติ", "🫙", 30, "yogurt_002", 0.24, [15, 15, 0], "+15🍖 +15💧 ช่วยย่อย 💩 ขึ้นช้าลงครึ่งวัน"],
      "dk:mushroom": ["เห็ดแชมปิญองนึ่ง", "🍄", 20, "Champignon_Mushroom", 0.22, [15, 5, 5], "+15🍖 +5💧 +5💪"],
    },
    // ของฝากชาวเมือง (หมากินไม่ได้): [ชื่อ, emoji, ราคา, โมเดล, ขนาด, เหตุผล]
    CCS_V280_GIFT = {
      "dk:coffee": ["กาแฟแก้วโต", "☕", 35, "Coffee_Cup_To_Go", 0.26, "กาแฟมีคาเฟอีน ทำให้หมาใจสั่น กระสับกระส่าย เป็นพิษได้"],
      "dk:juice": ["น้ำผลไม้กล่อง", "🧃", 20, "Juice_Box", 0.22, "น้ำผลไม้กล่องหวานจัด และบางรสทำจากองุ่น ซึ่งทำให้ไตหมาวายได้"],
      "dk:plant": ["กระถางต้นไม้", "🪴", 60, "Plants_05", 0.42, "ต้นไม้ประดับหลายชนิดเป็นพิษถ้าหมากัดกิน เก็บไว้เป็นของขวัญดีกว่า"],
    },
    CCS_V280_TIPS = {
      "dk:congee": "ข้าวต้มให้น้องต้องต้มจืด ไม่ใส่หอม กระเทียม หรือเกลือ — หอมทำลายเม็ดเลือดแดงของหมาได้",
      "dk:melon": "แตงโมช่วยให้สดชื่นในวันร้อน แต่ต้องเอาเมล็ดออกก่อน เมล็ดอาจไปอุดตันลำไส้",
      "dk:pumpkin": "ฟักทอง แครอท มันหวาน มีวิตามินเอ ช่วยภูมิคุ้มกัน ผิว และขนให้แข็งแรง (นึ่งสุก ไม่ปรุงรส)",
      "dk:tomato": "ให้เฉพาะมะเขือเทศสุกสีแดง แคลอรีต่ำและมีไลโคปีน · ส่วนสีเขียว (ใบ ก้าน ลูกดิบ) มีโซลานีน ห้ามให้",
      "dk:egg": "ไข่ต้มสุกเป็นโปรตีนดี ไม่ควรให้ไข่ดิบ",
      "dk:cake": "เค้กของคนมีน้ำตาลกับเนยเยอะ บางสูตรใส่ช็อกโกแลตหรือลูกเกดที่อันตรายมาก ใช้สูตรน้องหมาเท่านั้น",
      "dk:yogurt": "ให้โยเกิร์ตรสธรรมชาติทีละน้อย ห้ามแบบที่ใส่ไซลิทอล (สารให้ความหวาน) เพราะเป็นพิษร้ายแรงต่อหมา",
      "dk:mushroom": "เห็ดที่ปลูกขายในร้าน (เช่น แชมปิญอง) ให้ได้ · เห็ดป่าห้ามเด็ดขาด เสี่ยงเป็นพิษ",
      sardine: "ปลาซาร์ดีนให้แมวต้องเป็นแบบไม่ใส่เกลือ/ซอส",
    },
    ccsMagOpen = !1,
    ccsV280 = { init: !1, pl: null, glow: null, flame: null, umb: null, ring: null, surf: null, onIsle: !1, packM: -1, dryT: 0 };
  // ลงทะเบียนของใหม่ในตารางเดิม (เมนู/คาบ/กิน/ให้ของ ใช้ได้ทันที)
  for (let [k, d] of Object.entries(CCS_V280_FOOD)) ((o6[k] = d[5]), (s6[k] = CCS_V280_TIPS[k].split(" — ")[0].split(" · ")[0]), (ccsMarketRecipes[k] = "fruit"));
  // ข้าวต้ม: ใช้ชามข้าวต้มหมูที่วาดในเกม (ชามเปล่าในโมเดลดูไม่ออก)
  for (let [k, d] of Object.entries(CCS_V280_GIFT)) ((s1[k] = d[5]), (Ip["food:" + k] = { name: d[0], icon: d[1], sell: 0, giftable: !0 }));

  function ccsV280Wares() {
    let w = [];
    // รูปเมนู: ของแบน/ของยาวเอียงเข้าหากล้องให้เห็นเต็มชิ้น
    let tilt = { ring: [1.15, 0, 0], surf: [0, 0.35, 0], torch: [0, 0, 0.75], shovel: [0, 0, 0.75], towel: [0.55, 0.3, 0] },
      shot = (k, n, sc) => () => {
        let o = je(n, sc),
          t = tilt[k];
        if (!t) return o;
        let g = new J();
        (o.rotation.set(t[0], t[1], t[2]), g.add(o));
        return g;
      };
    for (let [k, d] of Object.entries(CCS_V280_TOOLS)) w.push({ key: "tool:" + k, label: `${d[0]} ${d[1]} (ของใช้ติดตัว · ${d[2]})`, price: d[3], make: d[4] ? shot(k, d[4], d[5]) : () => ccsFresh351("tool:" + k) });
    for (let [k, d] of Object.entries(CCS_V280_FOOD)) w.push({ key: k, label: `${d[0]} ${d[1]} (${d[6]})`, price: d[2], make: k === "dk:congee" ? ccsCongee : () => d[3] ? je(d[3], d[4]) : ccsFresh351(k) });
    w.push({ key: "toy:squeak", label: "ของเล่นบีบเสียงรูปกระดูก 🦴 (+15💪 ผูกพัน +3)", price: 90, make: () => ccsSqueakBone(0.3) });   // v321: โมเดลยางเหลืองของตัวเอง ไม่ซ้ำกระดูกแทะ
    for (let [k, d] of Object.entries(CCS_V280_GIFT)) w.push({ key: k, label: `${d[0]} ${d[1]} (ของคน · ซื้อเป็นของฝาก 🎁)`, price: d[2], make: () => je(d[3], d[4]) });
    w.push({ key: "sardine", label: "ปลาซาร์ดีนไม่ปรุงรส 🐠 (ให้แมวในเมือง ความรักเพิ่ม)", price: 25, make: () => je("Sardine", 0.26) });
    w.push({ key: "mag", label: "นิตยสารเมืองฉบับวันนี้ 📰 (ของหายาก · เทศกาล · พยากรณ์ 7 วัน)", price: 30, make: () => je("b_magazine", 0.36) });
    return w;
  }
  // รูปเมนูร้าน (ภาพวาดที่พี่ปั๊มส่งมา) · ของที่ไม่มีภาพใช้รูปเรนเดอร์จากโมเดลเหมือนเดิม
  var CCS_SHOP_PIC = {
    "tool:ring": "fair_ring", "tool:surf": "shop_surf", "tool:umbrella": "shop_umbrella", "tool:towel": "shop_towel", "tool:torch": "shop_torch",
    "tool:shovel": "shop_shovel", "tool:bigpack": "shop_bigpack", "tool:cooler": "shop_cooler", "dk:congee": "shop_congee", "dk:melon": "shop_melon",
    "dk:pumpkin": "shop_pumpkin", "dk:egg": "shop_egg", "dk:cake": "shop_cake", "dk:coffee": "shop_coffee",
    "dk:juice": "shop_juice", "dk:mushroom": "mart_mushroom", "dk:tomato": "mart_tomato", "dk:yogurt": "mart_yogurt", sardine: "shop_sardine", "dk:plant": "shop_plant", "toy:squeak": "shop_squeak", mag: "shop_mag",
    // v288: ของเล่นใหม่ 4 ชิ้นในร้านเพ็ทช็อป (ภาพวาดชุดใหม่)
    "toy:spike": "shop_spike", "toy:croc": "shop_croc", "toy:kong": "shop_kong", "toy:pizza": "shop_pizza",
    // ของเดิมในร้าน (ภาพวาดชุดที่ 2) · น้ำอัดลม/โคล่ายังใช้รูปเดิม (ภาพที่ส่งมามีโลโก้แบรนด์จริง)
    kibble: "mart_kibble", can: "mart_can", salmon: "mart_salmon", snack: "mart_snack", water: "mart_water", fruit: "mart_fruit",
    chew: "mart_chew", chick: "mart_chick", "dk:bento": "mart_bento", "dk:ramen": "mart_ramen", "dk:nuggets": "mart_nuggets",
    "dk:chips": "mart_chips", "dk:bread": "mart_bread", "dk:milk": "mart_milk", "dk:cereal": "mart_cereal", "dk:banana": "mart_banana",
    "dk:apple": "mart_apple", "dk:sushi": "mart_sushi", "dk:beefpk": "mart_beefpk", "dk:icecream": "mart_icecream", "dk:sandw": "mart_sandw",
    "dk:melonpan": "mart_melonpan", "dk:cookie": "mart_cookie", "dk:sashimi": "mart_sashimi", "dk:seafood": "mart_seafood",
    "dk:kitkat": "mart_kitkat", "dk:ribeye": "mart_ribeye", "dk:ribeyebd": "market-steak-0", "dk:panbeef": "market-steak-1", "dk:salmonpk": "mart_salmonpk",
    "dk:sausage": "mart_sausage", eggfresh: "mart_eggfresh",
    // ไก่ในถูกจังใช้ภาพชุดไก่ย่างป้าอู้ด
    "dk:drum": "chk_drum", "dk:roastchk": "chk_whole",
  };
  // รูปเมนูร้านริมทาง (ป้าอู้ด · ลุงปั้ม Bakery) — เปลี่ยนเฉพาะรูปในเมนู โมเดล 3D/การ์ดที่คาบยังเป็นแบบเดิม
  var CCS_STALL_PIC = {
    "ไก่ย่างต้นตำรับ": "chk_whole", "น่องไก่ย่าง": "chk_drum", "สะโพกไก่ย่าง": "chk_thigh", "ปีกกลางย่าง": "chk_wing",
    "ตับไก่ย่าง": "chk_liver", "ข้าวอบไก่ย่าง": "chk_rice", "อกไก่ย่าง": "chk_breast",
    "ขนมปังแถว": "bak_loaf", "เพรทเซลเนยสด": "bak_pretzel", "ฮอกไกโดชีสซอฟต์เค้ก": "bak_softcake", "ชีสเค้กสูตรน้องหมา": "bak_softcake", "วาฟเฟิล": "bak_waffle", "พายไก่": "bak_pie",
    "ชีสโทสต์": "bak_cheesetoast", "พิซซ่าฮาวายเอี้ยน": "bak_pizza", "ช็อกปังลาวา": "bak_lavabun", "ชิกเก้นโรล": "bak_chickenroll", "ขนมปังมันฝรั่ง": "bak_potatobread",
    "หญ้าทะเลสด": "sea_seagrass", "แซลมอนทั้งตัว (เหยื่อออร์กา)": "sea_salmonbait", "ปลาหมึกสด (เหยื่อวาฬนำร่อง)": "sea_squid",
    "หมึกยักษ์ (เหยื่อวาฬสเปิร์ม)": "sea_giant", "ปลาซาร์ดีนสด (เหยื่อโลมา)": "sea_sardine", "เรือซาชิมิ (ลวกสุกให้น้อง)": "sea_sashimi", "ปลาทูนึ่ง (แกะก้าง)": "sea_mackerel",
    "แซลมอนย่าง": "sea_grillsalmon", "ปลานิลนึ่ง": "sea_tilapia", "กุ้งลวก": "sea_shrimp", "ซุปปลา": "sea_soup",
    "ราเมงไก่ต้มใส": "rmn_chicken", "ราเมงหมูชาชูนุ่ม": "rmn_chashu", "ราเมงซีฟู้ดคลื่นคราม": "rmn_seafood", "ราเมงผักรวมโรงเจ": "rmn_veg",   // v381: ไอคอนชุดโคมแดงของพี่ปั๊ม
    // ของเกยตื้นที่ขายให้ลุงทะเล
    "@shell": "ing_shell", "@kelp": "ing_kelp", "@pearl": "ing_pearl",   // v336: ไอคอนใหม่ตามโมเดล 3D ชุดใหม่
  };
  function ccsStallPic(name) {
    let n = CCS_STALL_PIC[name];
    return n ? ccsUiPic(n) : null;
  }
  function ccsShopPic(k) {
    let n = CCS_SHOP_PIC[k];
    return n ? ccsUiPic(n) : null;
  }
  // รูปเมนูทั้งหมดเป็นไฟล์แยกใน /farm/ui/ (โหลดตอนเปิดเมนู ไม่ทำให้ไฟล์เกมหลักใหญ่ขึ้น)
  function ccsUiPic(n) {
    return `ui/${n}.webp`;
  }
  // ข้าวต้มหมูจืด: ชามจากโมเดล + ข้าวต้มขาว + หมูสับชิ้นเล็ก (ไม่ใส่ต้นหอม — หอมไม่ดีต่อหมา)
  function ccsCongee() {
    let g = new J(),
      b = je("bowl_001", 1);
    g.add(b);
    let rice = new R(new we(0.43, 24, 12), Ae(0xf4ecd8, 0.55));
    (rice.scale.set(1, 0.16, 1), rice.position.y = 0.37, g.add(rice));
    let pork = Ae(0xc99a7f, 0.7);
    for (let i = 0; i < 9; i++) {
      let a = i * 2.4, r = 0.08 + (i % 3) * 0.09, m = new R(new we(0.045, 8, 6), pork);
      (m.scale.set(1.3, 0.6, 1), m.position.set(Math.cos(a) * r, 0.43, Math.sin(a) * r), g.add(m));
    }
    let o = new J();
    return (g.scale.setScalar(0.34), o.add(g), o);
  }
  // หลังซื้อ: บอกวิธีใช้ของใหม่ + เกร็ดความรู้ครั้งแรก
  function ccsV280After(k) {
    let seen = (z.tipSeen ??= {});
    if (k.startsWith("tool:") && CCS_V280_TOOLS[k.slice(5)]) {
      let d = CCS_V280_TOOLS[k.slice(5)];
      NW_TOOL[k.slice(5)]?.[4] && ((z.toolN ??= {})[k.slice(5)] = NW_TOOL[k.slice(5)][4]);   // v382: ของใช้แล้วหมด นับจำนวนครั้ง
      k === "tool:bigpack" && ccsV280Pack();
      return void De(k === "tool:bigpack" ? `${d[1]} ได้${d[0]}แล้ว! เป้มี 12 ช่อง` : `${d[1]} ได้${d[0]}แล้ว! อยู่ในเป้ · เปิดเป้ [[bag]] แล้วกด “${k === "tool:towel" ? "เช็ดตัว" : "ใช้"}” เมื่ออยากใช้`, 3800);
    }
    if (k === "sardine") return ((z.catFood = (z.catFood ?? 0) + 1), _t(z), De(`🐠 ได้ปลาซาร์ดีน (อาหารแมว ×${z.catFood}) · เดินไปหาแมวในเมืองแล้วกดให้อาหาร`, 3000), ccsV280Tip(k));
    if (k === "mag") return void (ccsMagOpen = !0);
    // v282: ไม่แสดงเกร็ดความรู้แล้ว
  }
  function ccsV280Tip(k) {
    let seen = (z.tipSeen ??= {});
    if (seen[k]) return;
    seen[k] = 1;
    _t(z);
    setTimeout(() => De(`💡 เกร็ดความรู้: ${CCS_V280_TIPS[k]}`, 6500), 2600);
  }
  // ผลพิเศษตอนน้องกินจริง
  function ccsV280Eat(k) {
    let p = Le[0]?.pos.clone().setY(1.4) ?? new H();
    nwEat(k);
    if (k === "dk:congee") ccsBondAdd(2, "food");
    else if (k === "dk:melon" && ccsTempNow() >= 33) (mi(0, 35), rt("🍉 สดชื่นคลายร้อน +35💧", p, "cool"));
    else if (k === "dk:pumpkin") ((z.clean = Math.min(100, (z.clean ?? 100) + 10)), rt("✨ ขนสวย 🫧+10", p, "cool"));
    else if (k === "dk:egg") ((z.clean = Math.min(100, (z.clean ?? 100) + 5)), rt("✨ ขนเงา 🫧+5", p, "cool"));
    else if (k === "dk:yogurt") ((z.yogS = 450), rt("🫙 ท้องสบาย ช่วยย่อย", p, "cool"));
    else if (k === "dk:cake") {
      if (z.cakeDay === I0()) return void rt("🎂 อร่อย! (ฉลองไปแล้ววันนี้)", p);
      z.cakeDay = I0();
      (ccsBondAdd(10, "cake"), ke("heart"), rt("🎉 สุขสันต์วันเกิดนะ ข้าวต้ม! 💕", p, "big"), typeof ccsSnapSoon == "function" && ccsSnapSoon("🎂 ปาร์ตี้วันเกิดของน้อง", 1.4, "cake"));
    }
    _t(z);
  }
  // 📖 เกร็ดความรู้ ผักผลไม้ที่น้องกินได้ / ไม่ได้
  function ccsTipsBook(back) {
    let ok = [
        ["🥕", "แครอท มันหวาน ฟักทอง", "วิตามินเอ ดีต่อภูมิคุ้มกัน ผิว และขน"],
        ["🍌", "กล้วย", "แคลอรีต่ำ ช่วยย่อย แต่หวาน ให้พอประมาณ"],
        ["🫐", "เบอร์รี (บลูเบอร์รี ราสเบอร์รี สตรอว์เบอร์รี แครนเบอร์รี แบล็กเบอร์รี)", "สารต้านอนุมูลอิสระ เคี้ยวง่าย"],
        ["🫘", "ถั่วดำ ถั่วแระ", "ไฟเบอร์และโปรตีน ช่วยคุมน้ำตาลในเลือด"],
        ["🥦", "บร็อกโคลี กะหล่ำดาว เคล", "ไฟเบอร์สูง แต่บางตัวอาจระคายท้อง ให้ทีละน้อย"],
        ["🍉", "แตงโม เมลอน", "ให้น้ำในวันร้อน · เอาเมล็ดออกก่อน"],
        ["🍄", "เห็ดที่ปลูกขายในร้าน", "แชมปิญอง ชิตาเกะ ให้ได้"],
        ["🍅", "มะเขือเทศสุกสีแดง", "แคลอรีต่ำ มีไลโคปีน · ห้ามส่วนสีเขียว"],
      ],
      no = [
        ["🥑", "อะโวคาโด", "เปลือกและเมล็ดมีสารเพอร์ซิน ทำให้อาเจียน ท้องเสีย"],
        ["🧅", "หอม หัวหอม", "อาเจียน ปวดท้อง และทำลายเม็ดเลือดแดง"],
        ["🍄‍🟫", "เห็ดป่า", "เสี่ยงเป็นพิษ"],
        ["🍇", "องุ่น ลูกเกด", "ไตวายเฉียบพลันได้ภายใน 12–24 ชั่วโมง"],
        ["🍒", "ผลไม้มีเมล็ดแข็ง (เชอร์รี แอปริคอต พลัม)", "เมล็ดอุดตันลำไส้ · เมล็ดและก้านเชอร์รีมีไซยาไนด์"],
        ["🌰", "แมคคาเดเมีย", "อ่อนแรง ตัวร้อน อาเจียน ตัวสั่น"],
      ],
      row = ([ic, n, d]) => `<div class="row"><span class="ic">${ic}</span><div class="nm"><b>${n}</b><small>${d}</small></div></div>`;
    Gi(
      "📖 เกร็ดความรู้ของกินน้องหมา",
      `<h4 class="qh">✅ กินได้ (ล้าง ปอก หั่นชิ้นเล็ก ไม่ปรุงรส)</h4>${ok.map(row).join("")}<h4 class="qh">⛔ ห้ามให้</h4>${no.map(row).join("")}<p class="note">ของกินใหม่ในร้านจะบอกเกร็ดครั้งแรกที่ซื้อ · ที่มา: vivuspets.com (Fruits and vegetables dogs can and can't eat) · ถ้าน้องกินของต้องห้ามเข้าไป รีบพาไปหาสัตวแพทย์</p><button class="bigbtn" id="tipsBack">⬅ กลับไปที่ร้าน</button>`,
    );
    document.getElementById("tipsBack")?.addEventListener("click", () => (ke("pop"), back ? back() : qs()));
  }
  // 📰 นิตยสารเมือง
  function ccsMagPanel(back) {
    let t = j.time % 1,
      rare = CCS_RARE.filter((r) => !r.ev).map((r) => {
        let now = !1;
        try {
          now = !!r.ok?.(t);
        } catch (e) {}
        return `<div class="row"><span class="ic">${ccsRarePic(r)}</span><div class="nm"><b>${r.n}${now ? " · ✨ ตอนนี้มีโอกาสเจอ!" : ""}</b><small>${r.h}</small></div></div>`;
      }),
      F = typeof ccsFestNow == "function" ? ccsFestNow() : null,
      days = ["วันนี้", "พรุ่งนี้", "มะรืน", "อีก 3 วัน", "อีก 4 วัน", "อีก 5 วัน", "อีก 6 วัน"];
    Gi(
      "📰 นิตยสารเมือง ฉบับวันนี้",
      `<p class="note" style="margin-top:0">🏮 เทศกาล: ${F ? `${F.ic ?? "🎉"} ${F.n ?? F.name ?? "มีเทศกาลอยู่ตอนนี้"} กำลังจัดอยู่!` : "วันนี้ไม่มีเทศกาล · ดูปฏิทินเทศกาลได้ในเมนู ☰"}</p><h4 class="qh">🐚 ของหายากในเมือง</h4>${rare.join("")}<h4 class="qh">🌦️ พยากรณ์ 7 วัน</h4>${days.map((d, k) => ccsWxRow(ccsWxFor(k), d)).join("")}${back ? '<button class="bigbtn" id="magBack">⬅ กลับไปที่ร้าน</button>' : ""}`,
    );
    document.getElementById("magBack")?.addEventListener("click", () => (ke("pop"), back()));
  }
  // ---------- เกาะประภาคาร: เดินบนเกาะได้ (ทรายรอบเกาะ + เนินหญ้า) ----------
  var CCS_ISLE = { x: 41, z: Rt + 94 };
  function ccsIslandRadius(angle) {
    return 8.8 + .55*Math.sin(3*angle+.7) + .38*Math.cos(5*angle) + .16*Math.sin(9*angle);
  }
  function ccsIslandHeight(r, angle) {
    const edge = ccsIslandRadius(angle);
    const slope = ccsOceanSmooth(4.15, edge-.85, r);
    const ripple = Math.sin(4*angle+r)*.11 + Math.sin(9*angle-r)*.06;
    return 1.6 - 1.27*slope + ripple*slope*(1-slope)*4 - .28*ccsOceanSmooth(edge-1,edge,r);
  }
  function ccsIsleY(x, zz) {
    const dx=x-CCS_ISLE.x, dz=zz-CCS_ISLE.z;
    const deck=islandPierHeight(dx,dz);if(deck!==null)return deck;
    if(Math.abs(dx)>10 || Math.abs(dz)>10)return null;
    const r=Math.hypot(dx,dz), angle=Math.atan2(dz,dx);
    if(r>ccsIslandRadius(angle))return null;
    const ground=ccsIslandHeight(r,angle);
    if(Math.abs(dx)<.78 && dz< -3 && dz> -7.28)
      return ccsIslandHeight(-dz,-Math.PI/2)+.06;
    return ground;
  }
  function ccsSwimTube() {
    const tube=new vt(.52,.125,16,80);
    tube.rotateX(-Math.PI/2);
    const colors=[], tint=new ae(), uv=tube.attributes.uv;
    for(let i=0;i<uv.count;i++){
      const panel=Math.cos(uv.getX(i)*Math.PI*12);
      tint.setHex(panel>.50 ? 0xfff7db : 0xab63e6);
      colors.push(tint.r,tint.g,tint.b);
    }
    tube.setAttribute("color",new Fe(colors,3));
    const ring=new R(tube,new X({vertexColors:true,roughness:.29}));
    ring.visible=false;ring.scale.setScalar(1.10);   // v356: ห่วงใหญ่ขึ้นนิด รูห่วงพอดีตัว
    ring.userData.noOcc=ring.userData.noCull=true;
    K.add(ring);
    return ring;
  }
  // One waterline per frame for both the wearer and the tube. Average the
  // footprint so a sharp ridge under one side cannot lift the entire ring.
  const ccsTubeSample={time:-1};
  function ccsTubePose(p){
    const q=ccsTubeSample, x=p.x, z=p.z;
    if(q.time===ccsSeaT && q.x===x && q.z===z)return q;
    const fore=ccsFloatHeight(x,z-.5), aft=ccsFloatHeight(x,z+.5);
    const right=ccsFloatHeight(x+.5,z), left=ccsFloatHeight(x-.5,z);
    q.time=ccsSeaT;q.x=x;q.z=z;
    q.y=.6*ccsFloatHeight(x,z)+.1*(fore+aft+right+left);
    q.pitch=Math.atan(fore-aft);
    q.roll=Math.atan(right-left);
    return q;
  }
  function ccsFloatTube(ring,p,dt) {
    const sea=dE(p)<0;
    const {y,pitch,roll}=sea?ccsTubePose(p):{y:dE(p),pitch:0,roll:0};
    const follow=ring.visible ? -Math.expm1(-9*dt) : 1;
    ring.position.set(p.x,y+.085,p.z);
    ring.rotation.x+=(Math.max(-.24,Math.min(.24,pitch))-ring.rotation.x)*follow;
    ring.rotation.z+=(Math.max(-.24,Math.min(.24,roll))-ring.rotation.z)*follow;
    ring.visible=true;
  }
  ba = (x, zz) => ccsIsleY(x, zz);
  // Deck at local y=0. Feet share the board's coordinate system, even during a cutback.
  function surfDeck343(board){
    const canvas=document.createElement("canvas");canvas.width=512;canvas.height=1024;
    const c=canvas.getContext("2d");
    c.fillStyle="#fff2cf";c.fillRect(0,0,512,1024);
    for(const x of [65,415,250]){
      c.fillStyle=x===250?"#cf8842":"#0ba7aa";c.fillRect(x,0,x===250?12:32,1024);
    }
    for(const y of [0,790]){
      c.fillStyle="#fe6545";c.beginPath();c.moveTo(0,y);c.lineTo(256,y+116);c.lineTo(512,y);
      c.lineTo(512,y+57);c.lineTo(256,y+173);c.lineTo(0,y+57);c.fill();
    }
    for(const y of [341,677])for(const x of [149,363]){
      c.fillStyle="#145063";c.beginPath();c.roundRect(x-74,y-104,148,208,42);c.fill();
      c.fillStyle="#23747b";for(let i=-8;i<=8;i++)c.fillRect(x-57,y+i*10,114,4);
    }
    const tex=new ut(canvas);tex.colorSpace=Ye;
    const geo=new we(1,72,48),pos=geo.attributes.position,uv=geo.attributes.uv;
    for(let i=0;i<pos.count;i++){
      const z=pos.getZ(i),x=pos.getX(i)*.48*(1-.11*z),v=pos.getY(i);
      pos.setXYZ(i,x,(Math.sign(v)*Math.pow(Math.abs(v),.18)-1)*.057+.14*Math.pow(Math.max(0,z-.56)/.44,2),z*1.14);
      uv.setXY(i,x+.5,(1-z)/2);
    }
    geo.computeVertexNormals();
    const deck=new R(geo,new X({map:tex,roughness:.43}));deck.receiveShadow=true;board.add(deck);
    for(const x of [-.16,.16]){
      const fin=new R(new we(1,16,10),new X({color:0x15506a}));
      fin.scale.set(.016,.15,.13);fin.position.set(x,-.115,-.74);fin.rotation.x=.56;board.add(fin);
    }
    board.userData.noCull=true;board.traverse(o=>o.userData.noOcc=true);board.visible=false;K.add(board);
  }
  function surfReady343(p){
    return j.started&&!Se&&!ho&&!ccsRide&&!ccsCoaster?.riding&&!j.sleeping&&j.wade>.30&&
      ccsTool("surf")&&pierFloor(p.x,p.z)===null&&p.z>Rt-1.4;
  }
  const surf343={sign:1,duration:1,pop:0,launchY:0,trick:false,big:false,cut:false,speed:0,turn:0,air:0,trail:0,active:false,load:0};
  function surfDrive343(d,dt,input,vel,target,jump){
    const p=d.pos,r=surf343;
    if(!surfReady343(p)){
      r.speed=r.turn=r.air=r.load=0;r.active=false;return false;
    }
    if(!r.active){
      r.trick=r.big=r.cut=false;r.sign=1;r.active=true;r.yaw=Number.isFinite(d.rig.yaw)?d.rig.yaw:(d.dir||0);r.speed=Math.min(6,vel.length());
      De("🏄 บังคับทิศเพื่อเลี้ยว · กระโดดบนคลื่นสูง · เลี้ยวพร้อมกระโดดเพื่อปัดท้าย",3300);
    }
    const sin=Math.sin(r.yaw),cos=Math.cos(r.yaw),h=ccsFloatHeight;
    const back=h(p.x-.8*sin,p.z-.8*cos),front=h(p.x+.8*sin,p.z+.8*cos),mid=h(p.x,p.z);
    const slope=(back-front)/1.6,crest=mid-(front+back)*.5;
    const delta=input?ccsWrapA(Math.atan2(target.x,target.z)-r.yaw):0;
    const rate=Math.max(-1,Math.min(1,delta*1.6));
    r.turn+=(rate-r.turn)*(1-Math.exp(-dt*9));
    r.yaw+=Math.sign(delta)*Math.min(Math.abs(delta),dt*(3.35-.11*r.speed));
    const drive=input?Math.min(9.5,Math.max(3,target.length())+Math.max(0,slope)*5):0;
    r.speed+=(drive-r.speed)*(1-Math.exp(-dt*(input?3.2:1.85)));
    r.speed=Math.max(0,Math.min(11,r.speed+dt*(slope*8-Math.abs(r.turn)*.8)));
    vel.set(Math.sin(r.yaw)*r.speed,0,Math.cos(r.yaw)*r.speed);
    // Sample across the crest even when travelling parallel to shore.
    let rise=0;
    if(jump&&!r.air&&r.speed>1.5){
      rise=mid-Math.min(h(p.x,p.z-3.6),h(p.x,p.z+3.6),h(p.x-2.6,p.z),h(p.x+2.6,p.z));
      r.big=rise>.51&&r.speed>3.1;
      r.cut=r.big&&Math.abs(r.turn)>.39;
      r.launchY=mid;
      r.pop=r.big?Math.min(1.86,1.05+rise*.49):0;
      r.trick=r.big||crest>.035||Math.abs(slope)>.12;
      r.sign=r.turn<0?-1:1;r.duration=r.big?1.07:r.trick?.82:.57;r.air=r.duration;
      ke("pop");if(r.trick)rt(r.big?(r.cut?"🏄 หมุนปัดท้าย · Air Reverse":"🏄 ยกหัวกระดาน · Aerial 360"):"🏄 หมุนบนยอดคลื่น",p.clone().setY(mid+1.45),"cool");
    }
    if(r.air>0){
      r.air=Math.max(0,r.air-dt);
      if(!r.air){tl.burst(p.clone(),mid,.85);r.load=1}
    }
    r.load*=Math.exp(-dt*7);
    return true;
  }
  // Gear owns its materials. Keep the rider and physics independent of opacity.
  function waterFade345(obj,on,dt){
    const prev=obj.userData.waterMix345||0;
    const t=Se?0:Math.max(0,Math.min(1,prev+dt*(on?1/.42:-1/.52)));
    obj.visible=t>0;
    if(prev===t)return;
    obj.userData.waterMix345=t;
    const alpha=t*t*(3-2*t);
    obj.traverse(mesh=>{
      if(!mesh.isMesh)return;
      const mat=mesh.material;
      // v352: จำค่าเดิมของแต่ละวัสดุ — เดิมบังคับทุกชิ้นให้ทึบตอนโผล่เต็ม แผ่นแสงโปร่งของห่วงยาง RGB เลยกลายเป็นแผ่นทึบบังผิวน้ำ
      const base=mat.userData.fade345??={transparent:mat.transparent,depth:mat.depthWrite,opacity:mat.opacity};
      const see=base.transparent||t<1;
      if(mat.transparent!==see){mat.transparent=see;mat.needsUpdate=true}
      mat.depthWrite=base.depth&&t===1;
      mat.opacity=base.opacity*alpha;
      if(mat.uniforms?.uFade)mat.uniforms.uFade.value=alpha;
    });
  }
  function surfPlace343(d,board,dt){
    const r=surf343,dog=d.rig,p=d.pos;
    if(!r.active||!surfReady343(p)){waterFade345(board,false,dt);return}
    const sin=Math.sin(r.yaw),cos=Math.cos(r.yaw);
    const h=(z,x)=>ccsFloatHeight(p.x+sin*z+cos*x,p.z+cos*z-sin*x);
    const a=h(.86,0),b=h(-.86,0),l=h(0,-.36),m=h(0,.36),y=h(0,0);
    const k=board.visible?1-Math.exp(-12*dt):1;
    const u=r.air?1-r.air/r.duration:0,arc=4*u*(1-u);
    const spin=r.trick?r.sign*Math.PI*2*u*u*(3-2*u):0;
    const flight=r.big?arc:0;
    const pitch=(Math.atan2(b-a,1.72)-.032)*(1-flight)-(.28+.24*flight)*Math.sin(u*2*Math.PI);
    const roll=(Math.atan2(m-l,.72)-.25*r.turn)*(1-flight)+flight*r.sign*(r.cut?.78:.32);
    board.rotation.order="YXZ";board.rotation.y=r.yaw+spin;
    board.rotation.x+=(Math.max(-.53,Math.min(.53,pitch))-board.rotation.x)*k;
    board.rotation.z+=(Math.max(-.84,Math.min(.84,roll))-board.rotation.z)*k;
    const dz=-Math.sin(board.rotation.x),dx=Math.sin(board.rotation.z)*Math.cos(board.rotation.x);
    const surface=Math.max(y,a-.86*dz,b+.86*dz,l+.36*dx,m-.36*dx);
    const deckY=surface+.09+arc*(r.big?r.pop+Math.max(0,r.launchY-surface)*(1-u):r.trick?.85:.43);
    board.position.set(p.x,deckY,p.z);waterFade345(board,true,dt);
    dog.root.position.copy(board.position);dog.root.quaternion.copy(board.quaternion);
    dog.surfing343=true;dog.yaw=d.dir=r.yaw;
    dog.body.position.set(0,0,0);dog.body.rotation.set(0,0,0);dog.body.scale.set(1,1,1);
    const v=dog.uni;v.uSeat345.value=0;
    for(const key of ["uAmp","uFootOn","uGal","uFlop","uPawF","uGreeting"])if(v[key])v[key].value=0;
    v.uPawLift.value.set(0,0,0,0);v.uHindLift.value.set(0,0,0,0);
    v.uGnd.value.set(0,dog.poseMesh.scale.y,0,0);
    v.uHeadX.value=-.06-.46*board.rotation.x;v.uHeadZ.value=-.55*board.rotation.z;v.uHeadY.value=.38*r.turn;
    v.uDeck343.value.set(r.turn-(flight?r.sign*flight*.65:0),.03+.07*flight+.08*r.load+.05*Math.abs(r.turn)+.045*arc);
    if(!r.air&&r.speed>3&&(r.trail-=dt)<=0){
      r.trail=.17;tl.burst(new H(p.x-sin*.93,0,p.z-cos*.93),b,.16+Math.abs(r.turn)*.14);
    }
  }
  function ccsV280Init() {
    if (ccsV280.init) return;
    ccsV280.init = !0;
    // ฐานประภาคาร + ต้นมะพร้าวบนเกาะ เดินทะลุไม่ได้
    pt.push({ x: CCS_ISLE.x, z: CCS_ISLE.z, hw: 2.6, hd: 2.6 }, { x: CCS_ISLE.x - 3.2, z: CCS_ISLE.z + 2.4, hw: 0.35, hd: 0.35 }, { x: CCS_ISLE.x + 3.4, z: CCS_ISLE.z - 2.2, hw: 0.35, hd: 0.35 });
    // แสงคบไฟ: วงแสงบนพื้น (บวกสี) + เปลวไฟเล็ก ๆ — ไม่เพิ่มไฟจริงในฉาก (ไม่ทำให้ทุกวัสดุช้าลง)
    let c = document.createElement("canvas");
    ((c.width = c.height = 128), (() => {
      let g = c.getContext("2d"),
        rg = g.createRadialGradient(64, 64, 0, 64, 64, 64);
      (rg.addColorStop(0, "rgba(255,200,120,0.9)"), rg.addColorStop(0.45, "rgba(255,160,70,0.35)"), rg.addColorStop(1, "rgba(255,140,60,0)"), (g.fillStyle = rg), g.fillRect(0, 0, 128, 128));
    })());
    let tx = new ut(c);
    tx.needsUpdate = !0;
    let gm = new be({ map: tx, transparent: !0, opacity: 0.32, depthWrite: !1, blending: $i, fog: !1 });   // v293: วงแสงพื้นอ่อนลง ไม่จ้า

    gm.toneMapped = !1;
    ccsV280.glow = new R(new rr(0.001, 3.4, 40), gm);
    ((ccsV280.glow.rotation.x = -Math.PI / 2), (ccsV280.glow.renderOrder = 3), (ccsV280.glow.visible = !1), (ccsV280.glow.userData.noOcc = !0), K.add(ccsV280.glow));
    let fm = new vi({ map: tx, color: 16767648, transparent: !0, depthWrite: !1, blending: $i, fog: !1 });
    fm.toneMapped = !1;
    ((ccsV280.flame = new zi(fm)), ccsV280.flame.scale.setScalar(0.9), (ccsV280.flame.visible = !1), (ccsV280.flame.userData.noOcc = !0), K.add(ccsV280.flame));
    // ร่ม / ห่วงยาง / กระดานโต้คลื่น ตามตัวน้อง
    let mk = (n, s) => {
      let o = je(n, s);
      return ((o.visible = !1), o.traverse((q) => q.isMesh && ((q.castShadow = !1), (q.userData.noOcc = !0))), (o.userData.noCull = !0), K.add(o), o);
    };
    ((ccsV280.umb = ccsUmb379()), (ccsV280.ring = ccsSwimTube()), (ccsV280.surf = new J()));
    surfDeck343(ccsV280.surf);
  }
  function ccsV280Pack() {
    let m = z.tools?.bigpack ? 12 : 8;
    if (ccsV280.packM === m) return;
    ((ccsV280.packM = m), (CCS_PACK_MAX = m));
    let e = document.getElementById("packM");
    e && (e.textContent = m);
  }
  function ccsV280Tick(dt) {
    if (!j.started) return;
    // 📱 มือถือ: บอกครั้งเดียวว่าตั้งภาพต่ำให้แล้ว และแนะนำให้เล่นบนคอม
    if (!ccsV280.tip) {
      ccsV280.tip = 1;
      let seen = 0;
      try { seen = localStorage.getItem("ccs-mtip"); } catch (e) {}
      typeof ccsIsPhone == "function" && ccsIsPhone() && !seen && (setTimeout(() => De("📱 บนมือถือตั้งภาพต่ำให้อัตโนมัติแล้ว · เล่นบนคอมจะลื่นและสวยที่สุด (ปรับภาพได้ที่ ☰ → ✨)", 6000), 4000), (() => { try { localStorage.setItem("ccs-mtip", "1"); } catch (e) {} })());
    }
    ccsV280Init();
    ccsV280Pack();
    ccsBagTick();   // v293: เป้นับช่องจริง + กล่องเก็บของในบ้าน
    // เงินบนแถบสถานะ แสดงแบบมีจุลภาค 13,309
    { let mt = ccsMoneyTxt(); fa.money.textContent !== mt && (fa.money.textContent = mt); }
    (z.yogS ?? 0) > 0 && (z.yogS = Math.max(0, z.yogS - dt));
    let d = Le[0],
      T = ccsToolsOn();   // v293: ของใช้ติดตัวทำงานเฉพาะตอนกด "ใช้" ในเป้
    if (!d) return;
    let p = d.pos,
      out = !Se,
      t = j.time % 1,
      night = t < 0.23 || t > 0.77,
      yaw = d.rig?.yaw ?? d.dir ?? 0;
    // 🔥 คบไฟ
    let lit = out && night && !!T.torch;
    // ไฟจริง 1 ดวง (สร้างครั้งเดียวเมื่อมีคบไฟ) ให้ตัวน้องสว่างด้วย ไม่ใช่แค่พื้น · กลางวันปิดความสว่างเป็น 0
    T.torch && !ccsV280.pl && ((ccsV280.pl = new En(16757350, 0, 5.5, 1.8)), (ccsV280.pl.castShadow = !1), K.add(ccsV280.pl));
    ccsV280.pl && ((ccsV280.pl.intensity = lit ? 2.2 + Math.sin(performance.now() / 110) * 0.2 : 0), lit && ccsV280.pl.position.set(p.x + Math.sin(yaw) * 0.7, (d.rig?.root.position.y ?? 0) + 1.3, p.z + Math.cos(yaw) * 0.7));
    ((ccsV280.glow.visible = ccsV280.flame.visible = lit), lit && (ccsV280.glow.position.set(p.x, b4(p.x, p.z) + 0.05, p.z), ccsV280.flame.position.set(p.x + Math.sin(yaw) * 0.35, (d.rig?.root.position.y ?? 0) + 1.05, p.z + Math.cos(yaw) * 0.35), ccsV280.flame.material.opacity = 0.75 + 0.25 * Math.sin(performance.now() / 90)));
    // ☂️ ร่มลอยเหนือหัวตอนฝนตกข้างนอก
    let rain = out && T.umbrella && co.cur.r > 0.12 && !ccsRainRoof(p);
    ((ccsV280.umb.visible = !!rain), rain && ccsV280.umb.position.set(p.x, (d.rig?.root.position.y ?? 0) + 0.55, p.z));
    // 🛟 / 🏄 ในน้ำลึก
    const deep=out && pierFloor(p.x,p.z)===null && j.wade>.3, board=ccsV280.surf;
    surfPlace343(d,board,dt);
    const tubeOn=deep && T.ring && !T.surf && go(p.x,p.z)>.3;
    if(tubeOn)ccsFloatTube(ccsV280.ring,p,dt);
    {const q=d.rig?.uni?.uTube356?.value,g=ccsV280.ring;if(q){const k=Math.min(1,Math.max(0,q.w+(tubeOn?dt*3:-dt*3)));q.set(g.position.x,g.position.y,g.position.z,k);
      d.rig.uni.uTubeT356.value.set(Math.sin(g.rotation.z),-Math.sin(g.rotation.x));}}
    waterFade345(ccsV280.ring,tubeOn,dt);
    // v293: 🧺 ผ้าขนหนูกด "เช็ดตัว" เองในเป้ (ccsGearUse)
    ccsV280.dryT > 0 && j.wade > 0.1 && (ccsV280.dryT = 0);
    // 🏝️ ถึงเกาะประภาคาร
    let isle = out && ccsIsleY(p.x, p.z) !== null;
    isle && !ccsV280.onIsle && (rt("🏝️ ถึงเกาะประภาคารแล้ว!", p.clone().setY(1.8), "big"), ke("heart"), z.isleVisit || ((z.isleVisit = 1), ccsBondAdd(5, "isle"), typeof ccsSnapSoon == "function" && ccsSnapSoon("🏝️ ขึ้นเกาะประภาคารครั้งแรก", 1.2, "isle"), _t(z)));
    ccsV280.onIsle = isle;
  }
  // ปุ่มทำ: ขุดทรายบนหาด / บนเกาะ
  function ccsV280Act(dog) {
    if (Se || !ccsTool("shovel") || j.wade > 0.05 || j.sleeping) return null;
    let p = dog.pos,
      sand = (p.z > Rt - 10 && p.z < Rt - 0.8 && Math.abs(p.x) > 2.4 && Math.abs(p.x) < 140) || (ccsIsleY(p.x, p.z) ?? 9) < 1;
    if (!sand) return null;
    z.digDay !== I0() && ((z.digDay = I0()), (z.digN = 0));
    let left = 3 - (z.digN ?? 0);
    return left > 0
      ? [`⛏️ ขุดทราย (วันนี้อีก ${left})`, () => ccsV280Dig(dog)]
      : null;
  }
  function ccsV280Dig(dog) {
    z.digDay !== I0() && ((z.digDay = I0()), (z.digN = 0));
    if ((z.digN ?? 0) >= 3) return;
    z.digN = (z.digN ?? 0) + 1;
    (ke("dig"), Ai("dig"), ccsActPose("dig", 1.8));
    let r = Math.random(),
      k = r < 0.18 ? "pearl" : r < 0.7 ? "shell" : "kelp",
      yaw = dog.rig?.yaw ?? dog.dir ?? 0;
    setTimeout(() => {
      let g = ccsLootMesh(k),
        x = dog.pos.x + Math.sin(yaw) * 0.5,
        zz = dog.pos.z + Math.cos(yaw) * 0.5;
      (g.position.set(x, b4(x, zz) + 0.02, zz), K.add(g), ccsWea.drops.push({ g, k, p: g.position }));
      rt(k === "pearl" ? "✨ เจอไข่มุก!" : "⛏️ ขุดเจออะไรบางอย่าง!", dog.pos.clone().setY(1.4), k === "pearl" ? "big" : "cool");
      _t(z);
    }, 1500);
  }

  // ===== v280: รูปเมนูตามชื่อสินค้า (ร้านอาบน้ำตัดขน · แคตตาล็อกแต่งตัว · ร้านสัตว์เลี้ยง · อาหารแมว · คลินิก) =====
  //   เปลี่ยนเฉพาะรูปในหน้าต่างเมนู — โมเดล 3D ของที่ใส่/สัตว์ในเกมยังเป็นแบบเดิม
  var CCS_NAME_PIC = {
    "มะเขือเทศสุกสีแดง": "nx_00",
    "โยเกิร์ตรสธรรมชาติ": "nx_01",
    "เห็ดแชมปิญองนึ่ง": "nx_02",
    "น้ำอัดลมเย็น ๆ": "nx_03",
    "โคล่ากระป๋องเย็น": "nx_04",
    "สลิปเปอร์ปอมปอม": "nx_05",
    "รองเท้ารัดส้นส้ม": "nx_06",
    "ผ้าใบสเก็ต": "nx_07",
    "บูตหนังผูกเชือก": "nx_08",
    "ผ้าใบแดงสายซิ่ง": "nx_09",
    "รองเท้าวิ่งชมพู": "nx_10",
    "หนวดเท่ ๆ แบบที่ 1": "nx_11",
    "หนวดเท่ ๆ แบบที่ 2": "nx_12",
    "หนวดเท่ ๆ แบบที่ 3": "nx_13",
    "หนวดเท่ ๆ แบบที่ 4": "nx_14",
    "หนวดเท่ ๆ แบบที่ 5": "nx_15",
    "หนวดเท่ ๆ แบบที่ 6": "nx_16",
    "หนวดเท่ ๆ แบบที่ 7": "nx_17",
    "หนวดเท่ ๆ แบบที่ 8": "nx_18",
    "หนวดเท่ ๆ แบบที่ 9": "nx_19",
    "หนวดเท่ ๆ แบบที่ 10": "nx_20",
    "หนวดเท่ ๆ แบบที่ 11": "nx_21",
    "หนวดเท่ ๆ แบบที่ 12": "nx_22",
    "หนวดเท่ ๆ แบบที่ 13": "nx_23",
    "หนวดเท่ ๆ แบบที่ 14": "nx_24",
    "หนวดเท่ ๆ แบบที่ 15": "nx_25",
    "เคราปุยแบบที่ 1": "nx_26",
    "เคราปุยแบบที่ 2": "nx_27",
    "เคราปุยแบบที่ 3": "nx_28",
    "จมูกตัวตลก": "nx_29",
    "จุกนมน้องเล็ก": "nx_30",
    "หน้ากากอนามัยฟ้า": "nx_31",
    "หน้ากากดำเท่ ๆ": "nx_32",
    "ผ้าปิดตาโจรสลัด": "nx_33",
    "หูฟังสีขาว": "nx_34",
    "เอาไข่3ฟองแลกขนมปังอบใหม่": "bak_tradeegg",
    "อาบน้ำหอมๆในอ่าง": "nm_000",
    "แปรงขนฟู": "nm_001",
    "หมวกฟาง": "nm_002",
    "หมวกไหมพรม": "nm_003",
    "หมวกปาร์ตี้": "nm_004",
    "มงกุฎทอง": "nm_005",
    "โบว์ชมพู": "nm_006",
    "ผ้าพันคอแดง": "nm_007",
    "หูกระต่ายสุดหล่อ": "nm_008",
    "ผ้าพันคอลายทาง": "nm_009",
    "แว่นกันแดด": "nm_010",
    "แว่นหัวใจ": "nm_011",
    "หมวกบักเก็ตฟ้า": "nm_012",
    "หมวกกบตาโต": "nm_013",
    "หมวกร่มสีรุ้ง": "nm_014",
    "ผ้าคาดหัวญี่ปุ่น": "nm_015",
    "หมวกปีกส้ม": "nm_016",
    "มงกุฎราชา": "nm_017",
    "หมวกตำรวจ": "nm_018",
    "หมวกกะลาสี": "nm_019",
    "หมวกใบพัด": "nm_020",
    "หมวกหูแมว": "nm_021",
    "ที่คาดหูกระต่ายชมพู": "nm_022",
    "หมวกนักสืบ": "nm_023",
    "หมวกซอมเบรโร": "nm_024",
    "หมวกหน้ายิ้ม": "nm_025",
    "หมวกเห็ดแดง": "nm_026",
    "ห่วงยางเป็ด": "nm_027",
    "หมวกรับปริญญา": "nm_028",
    "หมวกสานกันแดด": "nm_029",
    "หมวกซานต้า": "nm_030",
    "หมวกตากบ": "nm_031",
    "หมวกหมาจิ้งจอก": "nm_032",
    "หมวกลูกไก่": "nm_033",
    "หมวกโคอาล่า": "nm_034",
    "หมวกแมวดำ": "nm_035",
    "แว่นกันแดดขาว": "nm_036",
    "แว่นกรอบแดง": "nm_037",
    "แว่นกลมสีฟ้า": "nm_038",
    "แว่นกันแดดดำ": "nm_039",
    "แว่นกลมเขียวน้ำทะเล": "nm_040",
    "แว่นเลนส์ฟ้ากรอบแดง": "nm_041",
    "แว่นขยายนักสืบ": "nm_042",
    "แว่นริ้วม่านสีแดง": "nm_043",
    "แว่นกันแดดสีส้ม": "nm_044",
    "เสื้อยืดแดง": "nm_045",
    "เสื้อลายขวางกะลาสี": "nm_046",
    "เสื้อลายจุดชมพู": "nm_047",
    "เสื้อลายสก๊อตน้ำตาล": "nm_048",
    "ชุดผึ้งน้อย": "nm_049",
    "เสื้อกันฝนเหลือง": "nm_050",
    "ฮู้ดดี้เขียวมิ้นต์": "nm_051",
    "ชุดโจรสลัด": "nm_052",
    "เสื้อลายจุดฟ้า": "nm_053",
    "ชุดซานต้า": "nm_054",
    "ชุดเอี๊ยมยีนส์": "nm_055",
    "เชิ้ตสก็อตคนตัดไม้": "nm_056",
    "เสื้อขนเป็ดพองลม": "nm_057",
    "แจ็กเก็ตหนังร็อกเกอร์": "nm_058",
    "ปลอกคอแดงป้ายทอง": "nm_059",
    "ปลอกคอฟ้ามีกระดิ่ง": "nm_060",
    "ปลอกคอชมพูจี้หัวใจ": "nm_061",
    "ปลอกคอหนังหมุดเท่": "nm_062",
    "ปลอกคอเขียวป้ายชื่อ": "nm_063",
    "รองเท้าผ้าใบแดง": "nm_064",
    "รองเท้าผ้าใบฟ้า": "nm_065",
    "บูทกันฝนเหลือง": "nm_066",
    "รองเท้าชมพูหวาน": "nm_067",
    "รองเท้าหนังดำ": "nm_068",
    "สลิปเปอร์กบน้อย": "nm_069",
    "หมวกลายธงชาติ": "nm_070",
    "หมวกไหมพรมน้ำตาล": "nm_071",
    "หมวกที่ปั๊มชักโครก": "nm_072",
    "หูฟังชมพู": "nm_073",
    "หมวกแก๊ปขาว": "nm_074",
    "ที่คาดหูกระต่ายเทา": "nm_075",
    "หมวกบีนนี่แดง": "nm_076",
    "หมวกเขาวัวส้ม": "nm_077",
    "หมวกดื่มน้ำ": "nm_078",
    "หมวกไวกิ้ง": "nm_079",
    "หมวกทรงสูง": "nm_080",
    "หมวกเบเร่ต์แดง": "nm_081",
    "หมวกแฟนซี": "nm_082",
    "หมวกนักขุดเหมือง": "nm_083",
    "หมวกโรบินฮู้ด": "nm_084",
    "หมวกโบว์เลอร์": "nm_085",
    "หมวกแฟนซีพิเศษ": "nm_086",
    "หมวกมือกอดหัว": "nm_087",
    "กรวยจราจร": "nm_088",
    "หมวกตัวตลกสีรุ้ง": "nm_089",
    "หมวกเขากวาง": "nm_090",
    "หมวกปีกลายส้ม": "nm_091",
    "หมวกไหมพรมเทา": "nm_092",
    "หมวกกระดองเต่า": "nm_093",
    "หมวกแฟนซีลายเท่": "nm_094",
    "หมวกจิ๋วสีเขียว": "nm_095",
    "หมวกกันน็อก": "nm_096",
    "หมวกแฟนซีสีหวาน": "nm_097",
    "หมวกฟักทอง": "nm_098",
    "หน้ากากกล่องกระดาษ": "nm_099",
    "หมวกฉลาม": "nm_100",
    "หมวกแฟนซีใหญ่": "nm_101",
    "หมวกแฟนซีสีสด": "nm_102",
    "หมวกแฟนซีลายจุด": "nm_103",
    "หมวกตัวตลก": "nm_104",
    "วิตามินน้องหมา": "nm_105",
    "ฉีดวัคซีน": "nm_106",
    "ตรวจสุขภาพ": "nm_107",
    "ลูกเชาเชาสีส้มแดง": "nm_108",
    "ลูกเชาเชาสีครีม": "nm_109",
    "ลูกเชาเชาสีดำ": "nm_110",
    "เชาเชาเด็กเล็กสีส้มแดง": "nm_108",
    "เชาเชาเด็กเล็กสีครีม": "nm_109",
    "เชาเชาเด็กเล็กสีดำ": "nm_110",
    "เชาเชาวัยผู้ใหญ่สีส้มแดง": "nm_108",
    "เชาเชาวัยผู้ใหญ่สีครีม": "nm_109",
    "เชาเชาวัยผู้ใหญ่สีดำ": "nm_110",
    "พุดเดิ้ล": "nm_111",
    "บูลด็อก": "nm_112",
    "ชิวาวา": "nm_113",
    "พิทบูล": "nm_114",
    "ลาบราดอร์": "nm_115",
    "ชาไป่": "nm_116",
    "ฟาโรห์ฮาวด์": "nm_117",
    "ลูกบูลด็อก": "nm_118",
    "แมวส้ม": "nm_119",
    "ร็อตไวเลอร์": "nm_120",
    "โดเบอร์แมน": "nm_121",
    "อาหารแมวสูตรปลา": "nm_122",
    "น้ำดื่มญี่ปุ่น": "nm_123",
    "นมสดกล่อง": "nm_124",
    "น้ำอัดลมส้ม": "nm_125",
    "ตู้โชว์ตุ๊กตาใบที่2": "nm_126",
    "ตุ๊กตาหมานุ่มนิ่ม": "nm_127",
    "ตุ๊กตาแมว": "nm_128",
    "ตุ๊กตายูนิคอร์น": "nm_129",
    "ตุ๊กตาแพนด้า": "nm_130",
    "ตุ๊กตาชิบะ": "nm_131",
    "ตุ๊กตาบีเวอร์ฟันโต": "nm_132",
    "ตุ๊กตาเพนกวินซานต้า": "nm_133",
    "ตุ๊กตาบาสเซ็ตฮาวนด์": "nm_134",
    "ตุ๊กตาฉลามน้อยกุระ": "nm_135",
    "ตุ๊กตาฮิปโปนุ่มนิ่ม": "nm_136",
    "ตุ๊กตาฉลามฟ้ายิ้มกว้าง": "nm_137",
    "ตุ๊กตาเครื่องบินตาโต": "nm_138",
    "ตุ๊กตาหมาปั๊กหน้าย่น": "nm_139",
    "ตุ๊กตารถดั๊มพ์ขนหิน": "nm_140",
    "ตุ๊กตารถตำรวจจิ๋ว": "nm_141",
    "ตุ๊กตาชาไป่ย่นนุ่ม": "nm_142",
    "ตุ๊กตาไดโนเสาร์ม่วง": "nm_143",
    "ลูกบอลยางกัดเล่น": "nm_144",
    "เชือกขัดฟัน": "nm_145",
    "ขนมขัดฟัน": "nm_146",
    "ตู้โชว์ตุ๊กตาใบที่3": "nm_126",
  };
  function ccsNameKey(t) {
    return (t ?? "").replace(/×\s*\d+/g, "").replace(/\p{Extended_Pictographic}|\uFE0F|\u200D/gu, "").replace(/\s+/g, "");
  }
  // v380: ชื่อนี้มีรูปวาดแล้วหรือยัง — มีแล้วไม่ต้องปั้นโมเดลมาถ่ายรูปย่อ (เดิมร้านสัตว์เลี้ยงปั้นหมาครบ 20 พันธุ์ตอนกดคุยครั้งแรก = ค้าง 3 วิ แล้วรูปก็ไม่ได้ใช้)
  function ccsNamePicOf(name) {
    ccsNamePics.map || (ccsNamePics.map = Object.fromEntries(Object.entries(CCS_NAME_PIC).map(([kk, v]) => [ccsNameKey(kk), v])));
    const k = ccsNamePics.map[ccsNameKey(name)]; return k && ccsUiPic(k);
  }
  function ccsNamePics(root) {
    if (!root) return;
    for (let row of root.querySelectorAll(".row")) {
      let ic = row.querySelector(".ic"), b = row.querySelector("b");
      if (!ic || !b || ic.querySelector("img.shoppic")) continue;
      ccsNamePics.map || (ccsNamePics.map = Object.fromEntries(Object.entries(CCS_NAME_PIC).map(([kk, v]) => [ccsNameKey(kk), v])));
      let k = ccsNamePics.map[ccsNameKey(b.textContent)], src = k && ccsUiPic(k);
      src && (ic.innerHTML = `<img class="shoppic" src="${src}" alt="">`);
    }
  }

  // v281: เงินแสดงแบบเดียวทุกที่ (มีลูกน้ำ) ไม่สลับ 13020 ↔ 13,020
  var ccsMoneyC = [NaN, ""];
  function ccsMoneyTxt() { let m = Math.floor(Number(z?.money ?? 0)); return m === ccsMoneyC[0] ? ccsMoneyC[1] : ((ccsMoneyC[0] = m), (ccsMoneyC[1] = m.toLocaleString("en-US"))); }   // v330: จำผลไว้ (เดิมจัดรูปตัวเลขใหม่ทุกเฟรม)
