  // ===== v293: เป้ใบเดียวนับช่องจริง (แบบ Doraemon Story of Seasons) + กล่องเก็บของในบ้าน + ของใช้ติดตัวกดใช้เอง =====
  //   ทุกอย่างอยู่ในเป้: ของกิน/ของเล่น (z.pack) · ของสะสม/ของขาย/เมล็ด (z.inv) · ของจากชายหาด (z.ing) · ของใช้ติดตัว (z.tools)
  //   ของชนิดเดียวกัน = 1 ช่อง · เป้ 8 ช่อง → เป้ใบใหญ่ 12 ช่อง · เต็มแล้วเก็บของชนิดใหม่ไม่ได้
  //   กล่องเก็บของในบ้าน 20 ช่อง ย้ายของไปมาได้ · ของใช้ติดตัวต้องกด "ใช้" ในเป้เอง (ไม่เปิดเองอัตโนมัติ)
  var CCS_GEAR = ["ring", "surf", "umbrella", "towel", "torch", "shovel", "cooler"],
    CCS_BOX_MAX = 20,
    CCS_BOX_POS = { x: -7.2, z: 1.2 },   // ชิดผนังซ้ายในบ้าน (ระหว่างเตียงกับหน้าต่าง)
    ccsBagSel = 0,
    ccsBoxSel = { side: "bag", i: 0 },
    ccsBagToastT = 0;
  function ccsBox() {
    let b = z.box;
    (!b || typeof b != "object") && (b = z.box = {});
    (Array.isArray(b.pk) || (b.pk = []), b.inv ?? (b.inv = {}), b.ing ?? (b.ing = {}), Array.isArray(b.tools) || (b.tools = []));
    z.tb321 || ccsTboneFix();   // v321
    return b;
  }
  // ของใช้ติดตัวทำงานเฉพาะตอนอยู่ในเป้และกด "ใช้" ไว้
  function ccsTool(k) {
    if(k==="ring")return !!((z.tools?.ring||z.fair?.ring)&&z.toolOn?.ring);   // v364: ห่วงยางเหลืออันเดียว สวิตช์เดียวทั้งเป้และตู้เสื้อผ้า
    return !!(z.tools?.[k] && z.toolOn?.[k] && !ccsBox().tools.includes(k));
  }
  function ccsToolsOn() {
    let o = {};
    for (let k of CCS_GEAR) ccsTool(k) && (o[k] = !0);
    return o;
  }
  function ccsStacksOf(pk, inv, ing, tools) {
    let st = [];
    pk.forEach((it, i) => {
      let s = st.find((q) => q.src === "pk" && q.k === it.k);
      s ? (s.ix.push(i), s.n++) : st.push({ src: "pk", k: it.k, it, ix: [i], n: 1 });
    });
    for (let [k, n] of Object.entries(inv ?? {})) n > 0 && st.push({ src: "inv", k, n });
    for (let [k, n] of Object.entries(ing ?? {})) n > 0 && typeof ccsLootDef != "undefined" && ccsLootDef[k] && st.push({ src: "ing", k, n });
    for (let k of tools) st.push({ src: "tool", k, n: 1 });
    return st;
  }
  function ccsBagTools() {
    let b = ccsBox();
    return CCS_GEAR.filter((k) => z.tools?.[k] && !b.tools.includes(k));
  }
  function ccsPackStacks() {
    return ccsStacksOf(ccsPack(), z.inv, z.ing, ccsBagTools());
  }
  function ccsBoxStacks() {
    let b = ccsBox();
    return ccsStacksOf(b.pk, b.inv, b.ing, b.tools);
  }
  function ccsBagCap() {
    return z.tools?.bigpack ? 12 : 8;
  }
  function ccsBagUsed() {
    return ccsPackStacks().length;
  }
  // มีที่ให้ของชนิดนี้ไหม (ชนิดเดิมซ้อนในช่องเดิมได้เสมอ)
  function ccsBagRoom(src, k) {
    let st = ccsPackStacks();
    return st.some((s) => s.src === src && s.k === k) || st.length < ccsBagCap();
  }
  function ccsBagFullMsg(force) {
    let t = performance.now();
    if (!force && t - ccsBagToastT < 2500) return;
    ccsBagToastT = t;
    (ke("nope"), De(`🎒 เป้เต็ม (${ccsBagUsed()}/${ccsBagCap()} ช่อง) · ใช้/ทิ้ง หรือย้ายไปกล่องเก็บของในบ้านก่อนนะ`, 2600));
  }
  // เพิ่มของสะสม/ของขาย/เมล็ด เข้าเป้ · เต็ม → false
  function ccsInvAdd(k, n = 1) {
    if (!ccsBagRoom("inv", k)) return (ccsBagFullMsg(), !1);
    return ((z.inv[k] = (z.inv[k] ?? 0) + n), !0);
  }
  // ก่อนจ่ายเงินในร้าน: ของที่จะเข้าเป้ต้องมีช่องว่าง
  function ccsBuyRoomOK(key) {
    let ok = !0;
    if (key.startsWith("tool:") && CCS_GEAR.includes(key.slice(5))) ok = ccsBagRoom("tool", key.slice(5));
    else if (key.startsWith("seed:")) ok = ccsBagRoom("inv", key);
    else if (typeof ccsBuyHow != "undefined" && ccsBuyHow === "pack" && ccsItemKind(key) && !key.startsWith("plush:")) ok = ccsBagRoom("pk", key);
    return (ok || ccsBagFullMsg(!0), ok);
  }
  // เซฟเก่า: ของเกินช่อง → ย้ายไปกล่องเก็บของในบ้านให้อัตโนมัติ (ครั้งเดียว)
  function ccsBagMigrate() {
    if (z.bagV === 293) return;
    z.bagV = 293;
    z.toolOn ?? (z.toolOn = {});
    delete z.packMode;
    let b = ccsBox(), moved = 0;
    for (let guard = 0; guard < 80; guard++) {
      let st = ccsPackStacks();
      if (st.length <= ccsBagCap() || ccsBoxStacks().length >= CCS_BOX_MAX) break;
      let s = st.find((q) => q.src === "tool") ?? st.find((q) => q.src === "ing") ?? st.find((q) => q.src === "inv" && q.k !== Fn) ?? st[st.length - 1];
      ccsStackMove(s, "bag"), moved++;
    }
    moved && setTimeout(() => De(`📦 เป้มี ${ccsBagCap()} ช่องแล้ว · ย้ายของที่เกิน ${moved} ช่องไปไว้ในกล่องเก็บของในบ้านให้แล้ว`, 5000), 3500);
    _t(z);
  }
  // ย้ายทั้งช่อง เป้ ↔ กล่อง
  function ccsStackMove(s, from) {
    let b = ccsBox(), toBox = from === "bag";
    (z.inv ??= {}), (z.ing ??= {});
    if (s.src === "pk") {
      let a = toBox ? ccsPack() : b.pk, d = toBox ? b.pk : ccsPack();
      for (let i of [...s.ix].sort((x, y) => y - x)) d.push(a.splice(i, 1)[0]);
    } else if (s.src === "inv" || s.src === "ing") {
      let a = toBox ? z[s.src] : b[s.src], d = toBox ? b[s.src] : z[s.src];
      ((d[s.k] = (d[s.k] ?? 0) + s.n), (a[s.k] = 0), delete a[s.k]);
      toBox && Fn === s.k && ((Fn = ""), Ei());
    } else toBox ? (b.tools.push(s.k), z.toolOn && (z.toolOn[s.k] = 0)) : (b.tools = b.tools.filter((q) => q !== s.k));
    (ccsPackUI(), _t(z));
  }
  function ccsGearDesc(k) {
    let d = CCS_V280_TOOLS[k];
    return d ? d[2] : "";
  }
  function ccsStackName(c) {
    return c.src === "pk" ? ccsItemName(c.it.l) : c.src === "tool" ? CCS_V280_TOOLS[c.k][0] : c.src === "ing" ? ccsLootDef[c.k].n : e4(c.k);
  }
  // v336: ไอคอนวาดใหม่แทนอีโมจิในเป้/กล่อง
  var CCS_INV_PIC = { egg: "inv_egg", "crop:tomato": "nx_00", "crop:melon": "shop_melon", "crop:pumpkin": "shop_pumpkin" };
  function ccsStackPic(c) {
    if (c.src === "tool") return ccsShopPic("tool:" + c.k) || "";
    if (c.src === "ing") return (typeof ccsStallPic == "function" && ccsStallPic("@" + c.k)) || "";
    if (CCS_INV_PIC[c.k]) return ccsUiPic(CCS_INV_PIC[c.k]);
    return ccsInvPic(c.k, c.it) || "";
  }
  function ccsStackIcon(c) {
    let pic = ccsStackPic(c);
    if (pic) return `<img src="${pic}" alt="">`;
    if (c.src === "pk") return ccsLookHTML(c.k, c.it);
    if (c.src === "tool") return `<span class="emo">${CCS_V280_TOOLS[c.k][1]}</span>`;
    if (c.src === "ing") return `<span class="emo">${ccsLootDef[c.k].ic}</span>`;
    return `<span class="emo">${zE(c.k)}${c.k.startsWith("seed") ? (so(c.k.split(":")[1])?.icon ?? "") : ""}</span>`;
  }
  function ccsPackCell(c) {
    return (
      ccsStackIcon(c) +
      (c.n > 1 ? `<b class="cnt">${c.n}</b>` : "") +
      (c.src === "pk" && ccsRecipesUsing(c.k) ? '<i class="ckb"><img src="ui/ck_tomatoegg.webp" alt=""></i>' : "") +
      (c.src === "inv" && Fn === c.k ? '<i class="hold">✋</i>' : "") +
      (c.src === "tool" && ccsTool(c.k) ? '<i class="on">ใช้อยู่</i>' : "")
    );
  }
  // คำอธิบายแบบกล่องข้อความใต้ตาราง
  function ccsStackDesc(c) {
    // v294: คำบรรยายตลก ๆ ขึ้นก่อน แล้วตามด้วยวิธีใช้ตัวเล็ก
    let dk = c.src === "tool" ? "tool:" + c.k : c.src === "ing" ? "ing:" + c.k : c.k, fun = typeof ccsDescOf == "function" ? ccsDescOf(dk) : "";
    return fun ? `<span class="fun">${fun}</span><span class="how">${ccsStackHow(c)}</span>` : ccsStackHow(c);
  }
  function ccsStackHow(c) {
    if (c.src === "pk") {
      let food = ccsItemKind(c.k) === "food", ck = ccsRecipesUsing(c.k);
      return (food ? "ของกิน · น้องคาบออกมาวาง แล้วก้มกินทีละคำ" : "ของเล่น · น้องคาบออกมาโยน สะบัด กัดเล่น") + (ck ? `<br><img class='ckic' src='ui/ck_tomatoegg.webp' alt=''> ใช้ทำ ${ck} ที่ครัวข้างบ้าน` : "");
    }
    if (c.src === "tool") {
      let on = ccsTool(c.k), how = c.k === "towel" ? "กด “เช็ดตัว” ตอนตัวเปียก" : c.k === "shovel" ? "กด “ใช้” แล้วไปที่หาดทราย จะมีปุ่มขุดทราย (วันละ 3 ครั้ง)" : c.k === "torch" ? "กด “ใช้” แล้วกลางคืนจะมีแสงรอบตัวน้อง" : "กด “ใช้” เพื่อเปิด · กด “เลิกใช้” เพื่อปิด";
      return `ของใช้ติดตัว · ${ccsGearDesc(c.k)}<br>${on ? "✅ ใช้อยู่ตอนนี้" : how}`;
    }
    if (c.src === "ing") return "ของจากชายหาด · เอาไปขายที่แผงปลาลุงทะเลริมหาด";
    return Fn === c.k ? "✋ กำลังถืออยู่ · เดินไปที่ลังส่งของ/เพื่อน/แปลงผัก แล้วกดปุ่มใช้" : c.k.startsWith("seed") ? "เมล็ดพันธุ์ · ถือไปปลูกที่แปลงผัก" : "ของสะสม/ของขาย · ถือไปส่งขายที่ลังส่งของ หรือให้เพื่อน";
  }
  function ccsStackActs(c) {
    if (c.src === "pk") return `<button data-pku="1">${ccsItemKind(c.k) === "food" ? "🍽️ ให้กิน" : "🎾 ให้เล่น"}</button><button class="ghost" data-pkx="1">🗑️ ทิ้ง 1</button>`;
    if (c.src === "tool") return c.k === "towel" ? `<button data-gear="towel">🧺 เช็ดตัว</button>` : `<button data-gear="${c.k}">${ccsTool(c.k) ? "⏹️ เลิกใช้" : "✅ ใช้"}</button>${c.k === "ring" ? '<button class="ghost" data-ringrgb="1">💡 ปรับไฟ RGB</button>' : ""}`;
    if (c.src === "ing") return `<button class="ghost" data-ingx="${c.k}">🗑️ ทิ้ง 1</button>`;
    return `<button data-inv="${c.k}">${Fn === c.k ? "✋ เลิกถือ" : "✋ ถือ"}</button><button class="ghost" data-invx="${c.k}">🗑️ ทิ้ง 1</button>`;
  }
  function ccsBagHead() {
    let big = !!z.tools?.bigpack;
    return `<div class="baghead"><img src="ui/${big ? "bag_big" : "bag_small"}.webp" alt=""><div><b>${big ? "เป้ใบใหญ่" : "กระเป๋าเป้"}</b><small>ใช้ไป ${ccsBagUsed()}/${ccsBagCap()} ช่อง${big ? "" : " · ซื้อเป้ใบใหญ่ที่ร้านถูกจัง! ได้ 12 ช่อง"}</small></div></div>`;
  }
  function ccsGridHTML(st, cap, sel, side) {
    let total = Math.max(cap, st.length);
    return Array.from({ length: total }, (_, i) =>
      st[i]
        ? `<button class="slot2${i === sel ? " sel" : ""}${i >= cap ? " over" : ""}" data-sl="${i}" data-side="${side}" aria-label="${ccsStackName(st[i])}">${ccsPackCell(st[i])}</button>`
        : '<div class="slot2 blank"></div>',
    ).join("");
  }
  function ccsInfoHTML(c, acts) {
    if (!c) return "";
    let n = c.n > 1 ? ` ×${c.n}` : "";
    return `<div class="pkinfo"><div class="big">${ccsStackIcon(c)}</div><div><b>${ccsStackName(c)}${n}</b><small>${ccsStackDesc(c)}</small><div class="acts">${acts}</div></div></div>`;
  }
  function ccsPackMenu(sel) {
    ccsBagMigrate();
    let p = ccsPack(), st = ccsPackStacks(), cap = ccsBagCap();
    sel !== void 0 && (ccsBagSel = sel);
    ccsBagSel = Math.max(0, Math.min(st.length - 1, ccsBagSel));
    let c = st[ccsBagSel];
    Gi(
      "🎒 กระเป๋าเป้น้อง",
      ccsBagHead() +
        `<div class="packgrid c4">${ccsGridHTML(st, cap, ccsBagSel, "bag")}</div>` +
        (c ? ccsInfoHTML(c, ccsStackActs(c)) : '<div class="empty">เป้ว่าง · ซื้อของแล้วกด 🎒 เข้าเป้ จับแมลง หรือเก็บไข่ไก่</div>') +
        `<p class="note">[[item]] เลือกของที่ถือได้เร็ว · [[itemx]] เลิกถือ · 📦 ฝากของได้ที่กล่องเก็บของในบ้าน</p>`,
    );
    document.querySelectorAll("[data-sl]").forEach((b) => b.addEventListener("click", () => (ke("pop"), ccsPackMenu(+b.dataset.sl), document.querySelector(`[data-sl="${ccsBagSel}"]`)?.focus())));
    document.querySelector("[data-pku]")?.addEventListener("click", () => {
      if (ccsHold) return void De("น้องคาบของอยู่ รอให้กิน/เล่นเสร็จก่อนนะ", 1800);
      let it = c && p.splice(c.ix[0], 1)[0];
      it && (qs(), ccsPackUI(), _t(z), ccsHoldStart(it.k, it.l, !0, it));
    });
    document.querySelector("[data-pkx]")?.addEventListener("click", () => {
      c && (p.splice(c.ix[0], 1), ke("pop"), ccsPackUI(), _t(z), ccsPackMenu());
    });
    document.querySelector("[data-invx]")?.addEventListener("click", (e) => {
      let k = e.currentTarget.dataset.invx;
      z.inv[k] > 0 && ((z.inv[k] -= 1), z.inv[k] || (delete z.inv[k], Fn === k && (Fn = "")), ke("pop"), Ei(), _t(z), ccsPackMenu());
    });
    document.querySelector("[data-ingx]")?.addEventListener("click", (e) => {
      let k = e.currentTarget.dataset.ingx;
      z.ing[k] > 0 && ((z.ing[k] -= 1), z.ing[k] || delete z.ing[k], ke("pop"), _t(z), ccsPackMenu());
    });
    document.querySelector("[data-gear]")?.addEventListener("click", (e) => ccsGearUse(e.currentTarget.dataset.gear));
    document.querySelector("[data-ringrgb]")?.addEventListener("click", () => { ke("pop"); Kh = "rgb"; ccsW329Open(); });
    document.querySelectorAll("[data-inv]").forEach((b) =>
      b.addEventListener("click", () => {
        let k = b.dataset.inv;
        ((Fn = Fn === k ? "" : k), Ei(), ke("pop"));
        Fn ? (qs(), De(`${zE(k)} ถือ${e4(k)} ×${z.inv[k]} · เดินไปที่ลังส่งของ/เพื่อน/แปลงผัก แล้วกดปุ่มใช้`, 2400)) : ccsPackMenu();
      }),
    );
  }
  // กดใช้ของใช้ติดตัวจากในเป้
  function ccsGearUse(k, quiet) {
    let d = CCS_V280_TOOLS[k];
    if (!d || !z.tools?.[k]) return;
    if (k === "towel") {
      let w = typeof ccsWet != "undefined" ? ccsWet : null;
      if (!w || w.v < 0.08) return void (ke("nope"), De("🧺 ตัวน้องแห้งอยู่แล้ว ไว้ขึ้นจากน้ำค่อยเช็ดนะ", 1800));
      if (j.wade > 0.05) return void (ke("nope"), De("🧺 ขึ้นจากน้ำก่อนแล้วค่อยเช็ดตัวนะ", 1800));
      ((w.v = 0), (w.y = 0), (w.flat = 0), ke("pop"), rt("🧺 เช็ดตัวแห้งแล้ว ขนฟู!", Le[0].pos.clone().setY(1.4), "cool"), qs());
      return;
    }
    let on = (z.toolOn ??= {});
    if ((k === "ring" || k === "surf") && ccsTool("ring") && Le[0].pos.z > Rt + CCS_SEA_Z - .6) return void (ke("nope"), De("🛟 น้องอยู่กลางทะเลไกลจากหาด ว่ายกลับเข้ามาใกล้หาดก่อนค่อยถอดห่วงยางนะ", 2600));
    on[k] = on[k] ? 0 : 1;
    // ห่วงยางกับกระดานใช้พร้อมกันไม่ได้
    on[k] && k === "ring" && (on.surf = 0);
    on[k] && k === "surf" && (on.ring = 0);
    (ke("pop"), _t(z), De(`${d[1]} ${on[k] ? "ใช้" : "เลิกใช้"}${d[0]}แล้ว${on[k] && k === "torch" ? " · กลางคืนจะมีแสงรอบตัวน้อง" : on[k] && k === "shovel" ? " · ไปที่หาดทรายแล้วกดขุด" : ""}`, 2000), quiet || ccsPackMenu());
  }
  // ---- 📦 กล่องเก็บของในบ้าน ----
  function ccsBoxMake() {
    let g = new J(),
      wood = new X({ color: 10119991, roughness: 0.75 }),
      dark = new X({ color: 6044190, roughness: 0.8 }),
      gold = new X({ color: 14075485, roughness: 0.4, metalness: 0.5 }),
      w = 1.5, d = 0.8, h = 0.62;
    let body = new R(new ee(w, h, d), wood);
    (body.position.y = h / 2, g.add(body));
    let lid = new R(new re(d / 2, d / 2, w, 20, 1, !1, 0, Math.PI), wood);
    ((lid.rotation.z = Math.PI / 2), lid.scale.set(0.55, 1, 1), (lid.position.y = h), g.add(lid));
    for (let x of [-w / 2 + 0.1, w / 2 - 0.1]) {
      let band = new R(new ee(0.08, h + 0.01, d + 0.02), dark);
      (band.position.set(x, h / 2, 0), g.add(band));
      let lb = new R(new re(d / 2 + 0.01, d / 2 + 0.01, 0.08, 20, 1, !1, 0, Math.PI), dark);
      ((lb.rotation.z = Math.PI / 2), lb.scale.set(0.57, 1, 1), lb.position.set(x, h, 0), g.add(lb));
    }
    let lock = new R(new ee(0.16, 0.2, 0.05), gold);
    (lock.position.set(0, h - 0.02, d / 2 + 0.02), g.add(lock));
    return (g.traverse((o) => o.isMesh && ((o.castShadow = !0), (o.receiveShadow = !0))), g);
  }
  function ccsBoxEnsure() {
    if (typeof Rn == "undefined" || !Rn || Rn.ccsBox || !Rn.group) return;
    let g = ccsBoxMake();
    // หันหน้ากล่อง (ฝั่งกุญแจ) เข้ากลางห้อง
    ((g.rotation.y = Math.PI / 2), g.position.set(CCS_BOX_POS.x, 0, CCS_BOX_POS.z), Rn.group.add(g));
    let wp = g.getWorldPosition(new H());
    Rn.ccsBox = { g, pos: wp };
    Rn.solids?.push({ x: wp.x, z: wp.z, hw: 0.45, hd: 0.8 });
  }
  function ccsBoxNear(e) {
    return Rn?.ccsBox && Math.hypot(e.x - (Rn.ccsBox.pos.x + 0.9), e.z - Rn.ccsBox.pos.z) < 1.3;
  }
  function ccsBoxMenu(side, i) {
    ccsBagMigrate();
    side && (ccsBoxSel = { side, i: i ?? 0 });
    let bs = ccsPackStacks(), xs = ccsBoxStacks(), cap = ccsBagCap(),
      L = ccsBoxSel.side === "bag" ? bs : xs;
    ccsBoxSel.i = Math.max(0, Math.min(L.length - 1, ccsBoxSel.i));
    let c = L[ccsBoxSel.i],
      act = !c ? "" : ccsBoxSel.side === "bag"
        ? `<button data-mv="1">📦 เก็บเข้ากล่อง</button>`
        : `<button data-mv="1">🎒 หยิบใส่เป้</button>`;
    Gi(
      "📦 กล่องเก็บของ",
      ccsBagHead() +
        `<div class="packgrid c4">${ccsGridHTML(bs, cap, ccsBoxSel.side === "bag" ? ccsBoxSel.i : -1, "bag")}</div>` +
        `<div class="baghead box"><span class="emo">📦</span><div><b>กล่องเก็บของในบ้าน</b><small>ใช้ไป ${xs.length}/${CCS_BOX_MAX} ช่อง · แตะของแล้วกดย้ายทั้งช่อง</small></div></div>` +
        `<div class="packgrid c5">${ccsGridHTML(xs, CCS_BOX_MAX, ccsBoxSel.side === "box" ? ccsBoxSel.i : -1, "box")}</div>` +
        (c ? ccsInfoHTML(c, act) : '<div class="empty">แตะของในเป้หรือในกล่องเพื่อย้าย</div>'),
    );
    document.querySelectorAll("[data-sl]").forEach((b) => b.addEventListener("click", () => (ke("pop"), ccsBoxMenu(b.dataset.side, +b.dataset.sl), document.querySelector(`[data-side="${ccsBoxSel.side}"][data-sl="${ccsBoxSel.i}"]`)?.focus())));
    document.querySelector("[data-mv]")?.addEventListener("click", () => {
      if (!c) return;
      if (ccsBoxSel.side === "bag") {
        let has = xs.some((s) => s.src === c.src && s.k === c.k);
        if (!has && xs.length >= CCS_BOX_MAX) return void (ke("nope"), De(`📦 กล่องเต็ม (${CCS_BOX_MAX} ช่อง)`, 1800));
        if (c.src === "tool" && c.k === "ring" && ccsTool("ring") && j.wade > 0.3) return void (ke("nope"), De("🛟 ขึ้นจากน้ำก่อนค่อยเก็บห่วงยางนะ", 1800));
      } else if (!ccsBagRoom(c.src, c.k)) return void ccsBagFullMsg(!0);
      (ccsStackMove(c, ccsBoxSel.side), ke("pop"), ccsBoxMenu());
    });
  }
  // v364: ห่วงยางวิเศษ (ถูกจังมาร์ท) + ห่วงยางเรืองแสง (งานวัด) = ชิ้นเดียวกัน "ห่วงยาง RGB" · ใครมีอันไหนอยู่แล้วได้อันใหม่เลย
  function ccsRingOne() {
    if (!z.tools?.ring && !z.fair?.ring) return;
    const T = (z.tools ??= {}), F = (z.fair ??= {}), on = (z.toolOn ??= {});
    if (!z.ring364) { z.ring364 = 1; F.ring?.on && !on.surf && (on.ring = 1); if (!T.ring) { T.ring = 1; !ccsBox().tools.includes("ring") && ccsPackStacks().length > ccsBagCap() && ccsBox().tools.push("ring"); } _t(z); }
    T.ring || (T.ring = 1); F.ring ??= {}; F.ring.on = ccsTool("ring");
  }
  function ccsBagTick() {
    ccsBagMigrate();
    ccsRingOne();
    ccsBoxEnsure();
    ccsPoseShadowTick();   // v294
  }
