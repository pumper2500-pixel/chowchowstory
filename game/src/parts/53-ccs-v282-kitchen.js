  // ===== v282: 🍳 ครัวน้องหมา — ซื้อวัตถุดิบจากร้านถูกจัง! เก็บเข้าตู้กับข้าว แล้วมาผสมเป็นเมนูพิเศษที่บ้าน =====
  var CCS_KITCHEN_ING = {
      "dk:pumpkin": "🎃 ฟักทองนึ่ง", "dk:egg": "🥚 ไข่ต้ม", "dk:yogurt": "🫙 โยเกิร์ต", "dk:banana": "🍌 กล้วยหอม",
      "dk:congee": "🍲 ข้าวต้มหมูจืด", "dk:salmonpk": "🐟 แซลมอนแพ็ก", "dk:melon": "🍉 แตงโม", "dk:apple": "🍎 แอปเปิ้ล",
      "dk:beefpk": "🥩 เนื้อวัวแพ็ก", "dk:mushroom": "🍄 เห็ดแชมปิญอง", "dk:cake": "🎂 เค้กน้องหมา", "dk:tomato": "🍅 มะเขือเทศ",
    },
    // st = [อิ่ม, น้ำ, พลัง] · b = บัฟ 15 นาที (สูตรละ 1 อย่าง ใช้ได้ทีละบัฟ)
    CCS_RECIPES = [
      { id: "pudding", ic: "🍮", n: "พุดดิ้งฟักทองไข่", c: { "dk:pumpkin": 1, "dk:egg": 1 }, st: [55, 0, 25], b: "stam", bd: "วิ่งใช้พลังน้อยลง 35%" },
      { id: "smoothie", ic: "🥤", n: "สมูทตี้โยเกิร์ตกล้วย", c: { "dk:yogurt": 1, "dk:banana": 1 }, st: [25, 45, 10], b: "cool", bd: "หิวน้ำช้าลงครึ่งหนึ่ง" },
      { id: "salmoncongee", ic: "🍲", n: "ข้าวต้มปลาแซลมอน", c: { "dk:congee": 1, "dk:salmonpk": 1 }, st: [100, 25, 10], b: "swim", bd: "ว่ายน้ำเร็วขึ้น 25%" },
      { id: "fruitsalad", ic: "🥗", n: "สลัดผลไม้รวมเย็น ๆ", c: { "dk:melon": 1, "dk:apple": 1, "dk:banana": 1 }, st: [30, 70, 15], b: "cool", bd: "หิวน้ำช้าลงครึ่งหนึ่ง" },
      { id: "steak", ic: "🥩", n: "สเต๊กเห็ดฉ่ำ ๆ", c: { "dk:beefpk": 1, "dk:mushroom": 1 }, st: [100, 10, 30], b: "speed", bd: "เดิน/วิ่งเร็วขึ้น 15%" },
      { id: "tomatoegg", ic: "🥚", n: "ไข่คนมะเขือเทศ", c: { "dk:egg": 1, "dk:tomato": 1 }, st: [45, 10, 20], b: "pk", bd: "ช่องเขียวตอนยิงจุดโทษกว้างขึ้น" },
      { id: "partycake", ic: "🎂", n: "เค้กปาร์ตี้ผลไม้", c: { "dk:cake": 1, "dk:yogurt": 1, "dk:apple": 1 }, st: [70, 20, 50], b: "speed", bd: "เดิน/วิ่งเร็วขึ้น 15% · ผูกพัน +5" },
    ],
    CCS_KITCHEN_POS = { x: 1e6, z: 0 },   // v351: หน้าเตาในบ้าน (homeKit.at)

    ccsKitchen = null;
  // v284: วัตถุดิบอยู่ในเป้ใบเดียว (ไม่มีตู้กับข้าวแยกแล้ว) — นับ/หยิบจากเป้ตรง ๆ
  var ccsBuyHow = null;
  function ccsRecipesUsing(k) {
    let r = CCS_RECIPES.filter((q) => q.c[k]).map((q) => q.n);
    return r.length ? r.slice(0, 2).join(", ") + (r.length > 2 ? " ฯลฯ" : "") : "";
  }
  function ccsPackCount(k) {
    return ccsPack().filter((it) => it.k === k).length;
  }
  // ย้ายของในตู้กับข้าวเดิม (v282) เข้าเป้ · เป้เต็ม → คืนเงินชิ้นละ 25💰
  function ccsPantryMigrate() {
    let old = z.pantry;
    if (!old || typeof old != "object") return;
    delete z.pantry;
    delete z.pantryMode;
    let p = ccsPack(), moved = 0, refund = 0;
    for (let [k, n] of Object.entries(old))
      for (let i = 0; i < (n | 0); i++)
        CCS_KITCHEN_ING[k] && ccsBagRoom("pk", k) ? (p.push({ k, l: CCS_KITCHEN_ING[k] }), moved++) : (refund += 25);
    refund && (z.money += refund);
    (moved || refund) && (ccsPackUI(), ccsPackVis(), _t(z), setTimeout(() => De(`🎒 ย้ายวัตถุดิบในตู้กับข้าวเข้าเป้แล้ว ${moved} ชิ้น${refund ? ` · เป้เต็ม คืนเงิน ${refund}💰` : ""}`, 4200), 2500));
  }
  // รูปของลอยเข้าปุ่มเมนู (เป้อยู่ในเมนู ☰) ให้เห็นว่าของไปไหน
  function ccsPackFly(k) {
    if (ccsMulti79) return;
    try {
      let to = document.getElementById("moreBtn")?.getBoundingClientRect(), src = ccsShopPic(k);
      if (!to || !src) return;
      let im = document.createElement("img");
      ((im.src = src), (im.className = "packfly"), document.body.appendChild(im));
      let x0 = innerWidth / 2, y0 = innerHeight / 2, x1 = to.left + to.width / 2, y1 = to.top + to.height / 2;
      im.animate([{ transform: `translate(${x0 - 32}px,${y0 - 32}px) scale(1.1)`, opacity: 1 }, { transform: `translate(${(x0 + x1) / 2 - 32}px,${Math.min(y0, y1) - 90}px) scale(.9)`, opacity: 1 }, { transform: `translate(${x1 - 32}px,${y1 - 32}px) scale(.3)`, opacity: 0.2 }], { duration: 750, easing: "ease-in" }).onfinish = () => {
        im.remove();
        document.getElementById("moreBtn")?.animate([{ transform: "scale(1)" }, { transform: "scale(1.25)" }, { transform: "scale(1)" }], { duration: 320 });
      };
    } catch (e) {}
  }
  function ccsKitchenMake() {
    if (ccsKitchen) return;
    if (!homeKit.g) return;
    const g = homeKit.g, lid = homeKit.lid;   // v351: ครัวย้ายเข้ามาในบ้าน (60b) — หม้ออยู่บนเตา
    // ไอน้ำตอนทำอาหาร
    let steamT = ss(64, 64, (c) => {
      let gr = c.createRadialGradient(32, 32, 2, 32, 32, 30);
      (gr.addColorStop(0, "rgba(255,255,255,.95)"), gr.addColorStop(1, "rgba(255,255,255,0)"), (c.fillStyle = gr), c.fillRect(0, 0, 64, 64));
    });
    let steam = [];
    for (let i = 0; i < 6; i++) {
      let s = new zi(new vi({ map: steamT, transparent: !0, depthWrite: !1, opacity: 0 }));
      (s.scale.setScalar(0.4), s.position.set(-0.5, 1.4, 0), g.add(s), steam.push(s));
    }
    CCS_KITCHEN_POS = homeKit.at;
    ccsKitchen = { g, steam, lid, cook: null, front: homeKit.at };
  }
  function ccsKitchenNear(p) {
    return !!ccsKitchen && !!Rn && Se === Rn && Math.abs(p.x - CCS_KITCHEN_POS.x) < 1.15 && Math.abs(p.z - CCS_KITCHEN_POS.z) < 1.35;
  }
  function ccsRecipeHave(r) {
    return Object.entries(r.c).every(([k, n]) => ccsPackCount(k) >= n);
  }
  function ccsIngChip(k, need) {
    let have = ccsPackCount(k), pic = ccsShopPic(k) ?? ({ "dk:tomato": ccsUiPic("nx_00"), "dk:yogurt": ccsUiPic("nx_01"), "dk:mushroom": ccsUiPic("nx_02") })[k], nm = CCS_KITCHEN_ING[k] ?? k;
    return `<span class="kch${have >= need ? " ok" : ""}">${pic ? `<img src="${pic}" alt="">` : ""}${nm.replace(/^\S+\s/, "")} ${have}/${need}</span>`;
  }
  // v353: เมนูครัวหน้าใหญ่เต็มจอแบบเดียวกับร้านค้า/ตู้เสื้อผ้า (ซ้ายเลือกเมนู · ขวาหมุนดูจานจริง 3D)
  function ccsKitchenMenu(tab = "all") {
    let book = (z.recipeBook ??= {}),
      buff = ccsBuffOn(z.buff?.k) ? `✨ บัฟตอนนี้: <b>${z.buff.n}</b> เหลือ ${Math.ceil((z.buff.until - Date.now()) / 6e4)} นาที` : "✨ ตอนนี้ยังไม่มีบัฟ",
      ready = CCS_RECIPES.filter(ccsRecipeHave), busy = !!ccsKitchen?.cook, html;
    const dish = (r) => {
      let ok = ccsRecipeHave(r), seen = book[r.id];
      return `<div class="row ckrow${ok ? " ckok" : ""}" data-dk="ck:${r.id}"><span class="ic"><img class="shoppic" src="${ccsUiPic("ck_" + r.id)}" alt="${r.ic}"></span><div><b>${r.n}${seen ? ` <em class="jtag">ทำแล้ว ${seen}</em>` : ""}</b><small>${r.st.map((v, i) => (v ? `+${v}${"🍖 💧 💪".split(" ")[i]} ` : "")).join("")}· ${r.bd.replace(/^[^·]+?(?=\s*·|$)/, "$& นาน 15 นาที")}</small><div class="kchs">${Object.entries(r.c).map(([k, n]) => ccsIngChip(k, n)).join("")}</div></div><button data-cook="${r.id}" ${ok && !busy ? "" : "disabled"}>${ok ? "ทำเลย" : "ของไม่ครบ"}</button></div>`;
    };
    if (tab === "ing")
      html = `<p class="note">🎒 วัตถุดิบซื้อได้ที่ร้านถูกจัง! กด 🎒 เข้าเป้ ตรงของที่มีป้าย <img class="ckic" src="ui/ck_tomatoegg.webp" alt=""></p>` + Object.entries(CCS_KITCHEN_ING).map(([k, n]) => {
        let c = ccsPackCount(k), pic = ccsShopPic(k) ?? ({ "dk:tomato": ccsUiPic("nx_00"), "dk:yogurt": ccsUiPic("nx_01"), "dk:mushroom": ccsUiPic("nx_02") })[k];
        return `<div class="row ckrow${c ? " ckok" : ""}" data-dk="${k}"><span class="ic">${pic ? `<img class="shoppic" src="${pic}" alt="">` : n.split(" ")[0]}</span><div><b>${n.replace(/^\S+\s/, "")}</b><small>ใช้ทำ ${CCS_RECIPES.filter((r) => r.c[k]).map((r) => r.n).join(", ")}</small></div><span class="ckn">ในเป้ ${c}</span></div>`;
      }).join("");
    else {
      let L = tab === "ok" ? ready : CCS_RECIPES;
      html = `<p class="note">${buff} · 📖 สมุดสูตร ${Object.keys(book).length}/${CCS_RECIPES.length} · ทำเมนูใหม่ครั้งแรกได้ความผูกพัน +3</p>` + (L.length ? L.map(dish).join("") : `<p class="note ckempty">ยังไม่มีเมนูที่ของครบ ลองดูแท็บวัตถุดิบว่าขาดอะไร แล้วไปซื้อที่ร้านถูกจัง!</p>`);
    }
    ccsBzNext = { links: [["all", "ทุกเมนู", ccsBzT("human")], ["ok", `ทำได้ตอนนี้ (${ready.length})`, `<img class="bztimg" src="${ccsUiPic("ck_tomatoegg")}" alt="">`], ["ing", "วัตถุดิบ", ccsBzT("other")]].map(([id, l, ic]) => ({ l, ic, on: id === tab, go: () => ccsKitchenMenu(id) })) };
    Gi("🍲 ครัวน้องหมา", html);
    document.querySelectorAll("[data-cook]").forEach((b) => b.addEventListener("click", () => ccsKitchenCook(b.dataset.cook)));
  }
  function ccsKitchenCook(id) {
    let r = CCS_RECIPES.find((q) => q.id === id), K0 = ccsKitchen;
    if (!r || !K0 || K0.cook) return;
    if (!ccsRecipeHave(r)) return void (ke("nope"), De("วัตถุดิบไม่พอ", 1600));
    let p = ccsPack();
    for (let [k, n] of Object.entries(r.c)) for (let j = 0; j < n; j++) { let ix = p.findIndex((it) => it.k === k); ix >= 0 && p.splice(ix, 1); }
    (ccsPackUI(), ccsPackVis());
    (qs(), ke("pop"), (K0.cook = { r, t: 0 }), _t(z), De(`🍲 กำลังทำ${r.n}... รอแป๊บนะ`, 2600), ccsActPose("sniff", 2.6));
  }
  function ccsKitchenTick(dt) {
    ccsKitchen || (ccsKitchenMake(), ccsPantryMigrate());
    if (!ccsKitchen) return;
    let K0 = ccsKitchen, c = K0.cook;
    K0.steam.forEach((s, i) => {
      if (!c) return void (s.material.opacity = Math.max(0, s.material.opacity - dt * 2));
      let ph = (c.t * 0.9 + i / K0.steam.length) % 1;
      (s.position.set(-0.5 + Math.sin(i * 2.1 + c.t) * 0.08, 1.42 + ph * 0.9, Math.cos(i * 1.7) * 0.06), s.scale.setScalar(0.25 + ph * 0.45), (s.material.opacity = Math.sin(ph * Math.PI) * 0.8));
    });
    if (!c) return void (K0.lid.position.y = 1.35);
    c.t += dt;
    K0.lid.position.y = 1.35 + Math.abs(Math.sin(c.t * 18)) * 0.03;
    if (c.t < 3.2) return;
    K0.cook = null;
    let r = c.r, book = (z.recipeBook ??= {}), first = !book[r.id];
    book[r.id] = (book[r.id] ?? 0) + 1;
    mi(r.st[0], r.st[1]);
    z.energy = Math.min(100, (z.energy ?? 100) + r.st[2]);
    z.buff = { k: r.b, n: `${r.ic} ${r.n}`, until: Date.now() + 15 * 60 * 1e3 };
    (first || r.id === "partycake") && typeof ccsBondAdd == "function" && ccsBondAdd(r.id === "partycake" ? 5 : 3, "cook");
    (ccsDogSay?.("chomp"), ke("sparkle"), ccsSparkle(Le[0].pos, 14), ccsActPose("happy", 2.2), Ei(), _t(z));
    rt(`${r.ic} อร่อย!`, Le[0].pos.clone().setY(1.8), "big");
    De(`${r.ic} น้องกิน${r.n}แล้ว! +${r.st[0]}🍖 +${r.st[1]}💧 +${r.st[2]}💪 · ✨ ${r.bd} 15 นาที${first ? " · 📖 สูตรใหม่! ผูกพัน +3" : ""}`, 4200);
    first && Object.keys(book).length === CCS_RECIPES.length && ((z.money += 300), ke("heart"), setTimeout(() => De("🏆 สมุดสูตรครบทุกเมนู! ได้ 300💰", 4000), 4400));
  }
