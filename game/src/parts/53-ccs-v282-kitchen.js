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
    CCS_KITCHEN_POS = { x: -102.8, z: 59.4 }, // v283: ข้างบ้าน หันหน้าออกทะเลแบบบ้าน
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
    let g = new J(), P = CCS_KITCHEN_POS, y = b4(P.x, P.z);
    g.position.set(P.x, y, P.z);
    let wood = new X({ color: 0xb07a45, roughness: 0.8 }), top = new X({ color: 0xf3efe6, roughness: 0.5 }), metal = new X({ color: 0x9aa3ad, metalness: 0.6, roughness: 0.35 }),
      red = new X({ color: 0xd9452b, roughness: 0.5 }), dark = new X({ color: 0x2b2b2b, roughness: 0.6 });
    let body = new R(new ee(2.2, 0.85, 0.8), wood);
    (body.position.y = 0.425), g.add(body);
    let slab = new R(new ee(2.3, 0.08, 0.88), top);
    (slab.position.y = 0.89), g.add(slab);
    // เตา + หม้อ
    let burner = new R(new re(0.3, 0.3, 0.06, 20), dark);
    burner.position.set(-0.5, 0.96, 0), g.add(burner);
    let pot = new R(new re(0.27, 0.23, 0.34, 20), red);
    pot.position.set(-0.5, 1.16, 0), g.add(pot);
    let lid = new R(new re(0.28, 0.28, 0.04, 20), metal);
    lid.position.set(-0.5, 1.35, 0), g.add(lid);
    let knob = new R(new we(0.05, 10, 8), dark);
    knob.position.set(-0.5, 1.4, 0), g.add(knob);
    // เขียง + ชามผสม
    let board = new R(new ee(0.5, 0.04, 0.34), new X({ color: 0xe0b77a, roughness: 0.9 }));
    board.position.set(0.45, 0.95, 0.05), g.add(board);
    let bowl = new R(new re(0.2, 0.13, 0.14, 20, 1, !0), new X({ color: 0x7fc4e8, roughness: 0.4, side: 2 }));
    bowl.position.set(0.85, 1.0, -0.1), g.add(bowl);
    // ป้าย
    let sign = ss(512, 128, (c) => {
      ((c.fillStyle = "#fff6dc"), c.fillRect(0, 0, 512, 128), (c.strokeStyle = "#8a5a2b"), (c.lineWidth = 10), c.strokeRect(5, 5, 502, 118), (c.fillStyle = "#5a3412"),
        (c.font = "800 56px Mitr, sans-serif"), (c.textAlign = "center"), (c.textBaseline = "middle"), c.fillText("🍲 ครัวน้องหมา", 256, 66));
    });
    let post = new R(new re(0.04, 0.04, 1.2, 8), wood);
    post.position.set(1.0, 1.5, 0.3), g.add(post);
    let sg = new R(new Te(1.3, 0.33), new be({ map: sign, side: 2 }));
    (sg.rotation.y = Math.PI), sg.position.set(0.4, 2.0, 0.3), g.add(sg);
    let post2 = new R(new re(0.04, 0.04, 1.2, 8), wood);
    post2.position.set(-0.2, 1.5, 0.3), g.add(post2);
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
    g.rotation.y = Math.PI; // ด้านทำอาหารหันออกทะเล
    g.traverse((o) => o.isMesh && ((o.castShadow = !0), (o.receiveShadow = !0)));
    K.add(g);
    pt.push({ x: P.x, z: P.z, hw: 1.15, hd: 0.45 });
    ccsKitchen = { g, steam, lid, cook: null, front: new H(P.x, 0, P.z + 1.1) };
  }
  function ccsKitchenNear(p) {
    return !!ccsKitchen && Math.abs(p.x - CCS_KITCHEN_POS.x) < 1.8 && Math.abs(p.z - CCS_KITCHEN_POS.z) < 1.7;
  }
  function ccsRecipeHave(r) {
    return Object.entries(r.c).every(([k, n]) => ccsPackCount(k) >= n);
  }
  function ccsIngChip(k, need) {
    let have = ccsPackCount(k), pic = ccsShopPic(k) ?? ({ "dk:tomato": ccsUiPic("nx_00"), "dk:yogurt": ccsUiPic("nx_01"), "dk:mushroom": ccsUiPic("nx_02") })[k], nm = CCS_KITCHEN_ING[k] ?? k;
    return `<span class="kch${have >= need ? " ok" : ""}">${pic ? `<img src="${pic}" alt="">` : ""}${nm.replace(/^\S+\s/, "")} ${have}/${need}</span>`;
  }
  function ccsKitchenMenu() {
    let book = (z.recipeBook ??= {}),
      buff = ccsBuffOn(z.buff?.k) ? `✨ บัฟตอนนี้: <b>${z.buff.n}</b> เหลือ ${Math.ceil((z.buff.until - Date.now()) / 6e4)} นาที` : "ยังไม่มีบัฟ",
      stock = ccsPack().filter((it) => CCS_KITCHEN_ING[it.k]);
    Gi(
      "🍲 ครัวน้องหมา",
      `<p class="note">${buff}<br>🎒 วัตถุดิบในเป้: ${stock.length ? `<span class="ckpack">${stock.map((it) => `<img src="${ccsShopPic(it.k) ?? ""}" alt="" title="${CCS_KITCHEN_ING[it.k]}">`).join("")}</span>` : "ยังไม่มี · ที่ร้านถูกจัง! กด 🎒 เข้าเป้ ตรงของที่มีป้าย <img class='ckic' src='ui/ck_tomatoegg.webp' alt=''>"}<br>📖 สมุดสูตร ${Object.keys(book).length}/${CCS_RECIPES.length} · ทำครั้งแรกได้ความผูกพัน +3</p>` +
        CCS_RECIPES.map((r) => {
          let ok = ccsRecipeHave(r), seen = book[r.id];
          return `<div class="row" data-dk="ck:${r.id}"><span class="ic"><img class="shoppic" src="${ccsUiPic("ck_" + r.id)}" alt="${r.ic}"></span><div><b>${r.n}${seen ? ` <em class="jtag">ทำแล้ว ${seen}</em>` : ""}</b><small>+${r.st[0]}🍖 +${r.st[1]}💧 +${r.st[2]}💪 · ✨ ${r.bd} (15 นาที)</small><div class="kchs">${Object.entries(r.c).map(([k, n]) => ccsIngChip(k, n)).join("")}</div></div><button data-cook="${r.id}" ${ok && !ccsKitchen?.cook ? "" : "disabled"}>ทำ</button></div>`;
        }).join(""),
    );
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
