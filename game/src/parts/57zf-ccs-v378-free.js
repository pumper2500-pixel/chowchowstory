  // ===== v378: หมวกแถมของกิน รับฟรีที่คนขายวันละครั้ง =====
  //   เดิมของฟรีวางอยู่ในบ้าน แต่ปุ่มกดของในบ้านทำงานจบก่อนถึงคำสั่งกินของฟรี → ปุ่มไม่เคยขึ้น กินไม่ได้ทั้ง 3 ใบ
  //   ตอนนี้: ลูกไก่ → ป้าอู้ด · ฟักทอง → ลุงปั้ม · ซานต้า → ร้านถูกจัง!มาร์ท · คนขายทำและยื่นให้จริงเหมือนซื้อเอง
  var CCS_FREE78 = {
    chick: { ic: "🍗", n: "ไก่ย่างทั้งตัว", hat: "หมวกลูกไก่", it: () => Xk[0], pic: () => ccsStallPic("ไก่ย่างต้นตำรับ"), ok: () => grillHours(), at: () => fn, y: 3.05, d: "ใส่หมวกลูกไก่ ป้าอู้ดแถมไก่ย่างทั้งตัว วันละตัว", say: ["ลูกเจี๊ยบตัวนี้น่ารักจัง ป้าแถมให้ทั้งตัวเลย!", "เจี๊ยบ ๆ มาแล้วเหรอ ไก่ของหนูป้าเตรียมไว้แล้วจ้า"], go: "ไปรับไก่ย่างฟรีที่ป้าอู้ดได้วันละตัว (10:00–22:00)" },
    pumpkin: { ic: "🥧", n: "พายฟักทอง", hat: "หมวกฟักทอง", it: () => ({ name: "พายฟักทอง", icon: "🥧", food: 60, energy: 25 }), pic: () => ccsFoodThumb("st:พายฟักทอง"), ok: () => breadHours(), at: () => ni, y: 3.05, d: "ใส่หมวกฟักทอง ลุงปั้มอบพายฟักทองให้ฟรี วันละชิ้น", say: ["ว้าก! ปีศาจฟักทอง… เอาพายไปเลย อย่าหลอกลุงนะ", "พายฟักทองอบใหม่ สำหรับเจ้าฟักทองโดยเฉพาะ"], go: "ไปรับพายฟักทองฟรีที่ลุงปั้ม Bakery ได้วันละชิ้น (07:00–18:00)" },
    santa: { ic: "🎁", n: "กล่องของขวัญซานต้า", hat: "หมวกซานต้า", ok: () => !0, at: () => (Se ? Se.keeperSpot : zn.find((q) => q.def.id === "grocery")?.door), y: 2.75, d: "ใส่หมวกซานต้า ร้านฝากกล่องของขวัญไว้ให้ วันละกล่อง ได้เงิน 30-90💰", say: ["ซานต้ามาแล้ว! มีคนฝากของขวัญไว้ให้จ้า", "โฮ่ โฮ่ โฮ่ง! กล่องนี้ของน้องเลย"], go: "ไปรับกล่องของขวัญที่ร้านถูกจัง!มาร์ทได้วันละกล่อง" },
  };
  // ใส่หมวกใบไหนที่มีของฟรีรออยู่วันนี้ (หมวกในตัวของชุดเต็มตัวนับด้วย เช่น ชุดซานต้า)
  function ccsFreeHat78(want) {
    const o = Ar(), h = o.head ?? (typeof CCS_FULL_HEAD329 != "undefined" ? CCS_FULL_HEAD329[o.body] : null), k = h?.startsWith("cc:") ? ccsHatGim[h.slice(3)]?.[0] : null;
    return CCS_FREE78[k] && (!want || want === k) && (z.hatGift ?? {})[k] !== z.day ? k : null;
  }
  function ccsFreeRow78(k) {
    if (!k || !ccsFreeHat78(k)) return ""; const F = CCS_FREE78[k], p = F.pic?.();
    return `<div class="row free78" data-dk="${k === "santa" ? "free78:santa" : "st:" + F.it().name}"><span class="ic">${p ? (/^<|^data:|\.webp/.test(p) && !p.startsWith("<") ? `<img class="shoppic" src="${p}" alt="">` : p) : `<span class="emo">${F.ic}</span>`}</span><div><b>${F.n} <em class="fr78">ฟรีวันนี้</em></b><small>${k === "santa" ? "" : `+${F.it().food}🍖 +${F.it().energy}⚡ · `}${F.d}</small></div><button ${k === "santa" ? "data-free78" : "data-food"}="free">รับฟรี</button></div>`;
  }
  function ccsFreeTake78(k, at, redo) {
    if (!ccsFreeHat78(k)) return void redo?.(); const F = CCS_FREE78[k], done = () => { (z.hatGift ??= {})[k] = z.day; _t(z); }, say = () => Ln(at, F.say[Math.random() * F.say.length | 0]);
    if (k === "santa") { const m = (30 + Math.floor(Math.random() * 61)) * (ccsSetOn("santa") ? 2 : 1); done(); z.money += m; Ei(); ke("heart"); say(); qs(); const d = Le[0]; ccsSparkle(d.pos, 14); ccsActPose("happy", 2.2); rt(`🎁 +${m}💰`, d.pos.clone().setY(1.8), "big"); De(`🎁 เปิดกล่องของขวัญซานต้า ได้ ${m}💰 · พรุ่งนี้มารับใหม่ได้`, 3200); return; }
    const a = F.it(); if ((ccsHold || (typeof ccsJobHas == "function" && ccsJobHas())) && !ccsBagRoom("pk", "st:" + a.name)) return void De("น้องคาบของอยู่และเป้เต็ม วางของก่อนแล้วมารับใหม่นะ", 2600);
    if (ccsStallBuy(a)) { done(); say(); ke("heart"); qs(); return; }
    done(); mi(a.food, 0); z.energy = Math.min(100, (z.energy ?? 0) + a.energy); say(); Ei(); rt(`${F.ic} อร่อย! +${a.food}🍖`, Le[0].pos.clone().setY(1.4), "big"); qs();
  }
  // ป้ายลอยเหนือคนขาย เห็นแต่ไกลว่ามีของฟรีรออยู่ + บอกทางครั้งเดียวต่อวันตอนใส่หมวก
  var ccsFreeS78 = { m: null, k: null, told: "" };
  function ccsFreeTag78(k) {
    const F = CCS_FREE78[k], c = document.createElement("canvas"); c.width = 512; c.height = 200; const x = c.getContext("2d"), rr = (a, b, w, h, r) => { x.beginPath(); x.roundRect(a, b, w, h, r); };
    x.shadowColor = "rgba(60,30,0,.35)"; x.shadowBlur = 14; x.shadowOffsetY = 6; rr(20, 16, 472, 128, 40); x.fillStyle = "#fff8e6"; x.fill(); x.beginPath(); x.moveTo(226, 140); x.lineTo(286, 140); x.lineTo(256, 180); x.closePath(); x.fill(); x.shadowColor = "transparent"; rr(30, 26, 452, 108, 32); x.lineWidth = 6; x.strokeStyle = "#f2a52e"; x.stroke();
    x.textBaseline = "middle"; x.font = "74px sans-serif"; x.textAlign = "center"; x.fillText(F.ic, 98, 84); x.font = "700 58px Mitr, sans-serif"; x.fillStyle = "#8a4b12"; x.fillText("ฟรีวันนี้!", 300, 84); const t = new ut(c); t.colorSpace = Ye; return t;
  }
  function ccsFreeTick78() {
    const S = ccsFreeS78, k = j.started ? ccsFreeHat78() : null, F = k && CCS_FREE78[k];
    if (k && S.told !== k + z.day && !Se && !ccsArc) { S.told = k + z.day; De(`${F.ic} ใส่${F.hat}อยู่ ${F.go}`, 4600); }
    const at = F && F.ok() && !ccsArc && (!Se || k === "santa" && Se === zn.find((q) => q.def.id === "grocery")?.inside) ? F.at() : null; if (!at) { S.m && (S.m.visible = !1); return; }
    if (S.k !== k) { S.k = k; S.m ? (S.m.material.map?.dispose(), (S.m.material.map = ccsFreeTag78(k)), (S.m.material.needsUpdate = !0)) : ((S.m = new zi(new vi({ map: ccsFreeTag78(k), transparent: !0, depthWrite: !1 }))), S.m.userData.noMerge = !0, K.add(S.m)); }
    S.m.visible = !(typeof SV != "undefined" && SV.on); S.m.scale.set(1.75, .683, 1); { const dx = Lt.position.x - at.x, dz = Lt.position.z - at.z, l = Math.hypot(dx, dz) || 1, r = Math.min(Se ? .5 : 2.1, l * .4); const w = Se ? .35 : 1.0; S.m.position.set(at.x + dx / l * r + dz / l * w, (Se ? at.y ?? 0 : 0) + F.y - .5 + Math.sin(performance.now() * .003) * .05, at.z + dz / l * r - dx / l * w); }   // ยื่นออกมาฝั่งคนดู ไม่โดนหลังคา/ป้ายร้านบัง
  }
  { const s = document.createElement("style"); s.textContent = `.free78{border-color:#f2a52e!important;background:linear-gradient(#fffbe9,#ffefc2)!important}.fr78{font-style:normal;font-size:.72em;font-weight:600;color:#fff;background:#e8622c;border-radius:999px;padding:2px 9px;margin-left:5px;vertical-align:2px}`; document.head.appendChild(s); }
