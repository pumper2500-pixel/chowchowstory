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
    return d ? d[2] + (NW_TOOL[k]?.[4] > 1 ? ` · เหลือ ${nwLeft(k)} แผ่น` : "") : "";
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
    return `<span class="emo${c.k.startsWith("seed") ? " duo" : ""}">${zE(c.k)}${c.k.startsWith("seed") ? (so(c.k.split(":")[1])?.icon ?? "") : ""}</span>`;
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
      return (s1[c.k] ? "อาหารของคน น้องกินไม่ได้ · หยิบแล้วเดินไปให้ชาวเมือง" : food ? "ของกิน · น้องคาบออกมาวาง แล้วก้มกินทีละคำ" : "ของเล่น · น้องคาบออกมาโยน สะบัด กัดเล่น") + (ck ? `<br><img class='ckic' src='ui/ck_tomatoegg.webp' alt=''> ใช้ทำ ${ck} ที่ครัวข้างบ้าน` : "");
    }
    if (c.src === "tool") {
      let on = ccsTool(c.k), how = c.k === "towel" ? "กด “เช็ดตัว” ตอนตัวเปียก" : NW_TOOL[c.k] && c.k !== "compass" ? "กดปุ่มด้านล่างเพื่อใช้ได้เลย" : c.k === "shovel" ? "กด “ใช้” แล้วไปที่หาดทราย จะมีปุ่มขุดทราย (วันละ 3 ครั้ง)" : c.k === "torch" ? "กด “ใช้” แล้วกลางคืนจะมีแสงรอบตัวน้อง" : "กด “ใช้” เพื่อเปิด · กด “เลิกใช้” เพื่อปิด";
      return `ของใช้ติดตัว · ${ccsGearDesc(c.k)}<br>${on ? "✅ ใช้อยู่ตอนนี้" : how}`;
    }
    if (c.src === "ing") return "ของจากชายหาด · เอาไปขายที่แผงปลาลุงทะเลริมหาด";
    return Fn === c.k ? "✋ กำลังถืออยู่ · เดินไปที่ลังส่งของ/เพื่อน/แปลงผัก แล้วกดปุ่มใช้" : c.k.startsWith("seed") ? "เมล็ดพันธุ์ · ถือไปปลูกที่แปลงผัก" : "ของสะสม/ของขาย · ถือไปส่งขายที่ลังส่งของ หรือให้เพื่อน";
  }
  // ===== v388: หน้าเป้ใหม่ — เห็นชื่อของทุกช่อง แยกหมวด ปุ่มใช้อยู่ข้าง ๆ เสมอ (ไม่ต้องเลื่อนหา) · แตะซ้ำ/ดับเบิลคลิก/Enter = ใช้เลย =====
  const BAG9 = { cat: "all", key: "", del: 0, side: "bag" }, BAG9_CAT = [["all", "ทั้งหมด", "🎒"], ["food", "ของกิน", "🍖"], ["toy", "ของเล่น", "🎾"], ["tool", "ของใช้", "🧰"], ["sell", "ขาย · ปลูก", "💰"]];
  const bag9Cat = (c) => c.src === "pk" ? ccsItemKind(c.k) === "food" ? "food" : "toy" : c.src === "tool" ? "tool" : "sell", bag9Key = (c) => c.src + ":" + c.k;
  const bag9Sort = (st) => { const o = { food: 0, toy: 1, tool: 2, sell: 3 }; return st.map((c, i) => [o[bag9Cat(c)], c.k.startsWith("seed") ? 1 : 0, i, c]).sort((a, b) => a[0] - b[0] || a[1] - b[1] || a[2] - b[2]).map((e) => e[3]); };
  function bag9Eff(k) {   // ค่าที่ได้จากของกิน/ของเล่น อ่านจากตารางเดียวกับร้านค้า
    const t = o6[k]; if (t) return [["🍖", t[0]], ["💧", t[1]], ["💪", t[2]]].filter((e) => e[1]).map((e) => "+" + e[1] + e[0]); const M = bag9Eff.m ??= (() => { const m = {}; for (const id of ["grocery", "petshop"]) for (const w of ccsSafe(g4, id) || []) { const q = /\(([^)]*\+\d[^)]*)\)/.exec(w.label ?? ""); if (q) m[w.key] = q[1].split(/\s+(?=\+)/); } return m; })(); return M[k] ?? [];
  }
  function bag9Stat(c) {   // ป้ายสั้น ๆ: ได้อะไร ขายได้เท่าไร
    const L = []; if (c.src === "pk") { s1[c.k] ? L.push("🎁 ของฝากชาวเมือง") : L.push(...bag9Eff(c.k)); if (!L.length) L.push(bag9Cat(c) === "food" ? "ของกิน" : "ของเล่น"); ccsRecipesUsing(c.k) && L.push("🍳 ทำอาหารได้"); }
    else if (c.src === "tool") L.push(ccsTool(c.k) ? "✅ ใช้อยู่" : "ของใช้ติดตัว"); else if (c.src === "inv") { const s = ti(c.k)?.sell; c.k.startsWith("seed") ? L.push("🌱 เอาไปปลูก") : s > 0 && L.push(`ขายได้ ${s} 💰`, `รวม ${s * c.n} 💰`); } else L.push("🐚 จากชายหาด", "ขายที่แผงลุงทะเล"); return L.map((e) => `<i>${e}</i>`).join("");
  }
  function bag9Main(c) {   // ปุ่มหลักของแต่ละอย่าง: [ข้อความ, ทำอะไร]
    if (c.src === "pk") return [s1[c.k] ? "🎁 หยิบเป็นของฝาก" : bag9Cat(c) === "food" ? "🍽️ ให้น้องกิน" : "🎾 เอาออกมาเล่น", () => { if (ccsHold) return De("น้องคาบของอยู่ รอให้กิน/เล่นเสร็จก่อนนะ", 1800); const it = ccsPack().splice(c.ix[0], 1)[0]; it && (qs(), ccsPackUI(), _t(z), ccsHoldStart(it.k, it.l, !0, it)); }];
    if (c.src === "tool") return [c.k === "towel" ? "🧺 เช็ดตัว" : NW_TOOL[c.k] && c.k !== "compass" ? { wipes: "🧻 เช็ดตัว", whistle: "📣 เป่านกหวีด", ticket: "🎫 กลับบ้านเลย", salts: "🧴 ดื่มเลย" }[c.k] ?? "ใช้เลย" : ccsTool(c.k) ? "⏹ เลิกใช้" : "✅ ใช้", () => ccsGearUse(c.k)];
    if (c.src === "inv") return [Fn === c.k ? "✋ เลิกถือ" : c.k.startsWith("seed") ? "🌱 ถือไปปลูก" : "✋ ถือไปขาย / ให้เพื่อน", () => { Fn = Fn === c.k ? "" : c.k; Ei(); ke("pop"); Fn ? (qs(), De(`${zE(c.k)} ถือ${e4(c.k)} ×${z.inv[c.k]} · ${c.k.startsWith("seed") ? "เดินไปที่แปลงผัก แล้วกดปลูก" : "เดินไปที่ลังส่งของหรือเพื่อน แล้วกดปุ่มใช้"}`, 2600)) : ccsPackMenu(); }];
    return null;
  }
  function bag9Drop(c, all) {
    const n = all ? c.n : 1; if (c.src === "pk") [...c.ix].sort((a, b) => b - a).slice(0, n).forEach((i) => ccsPack().splice(i, 1)); else if (c.src !== "tool") { const o = z[c.src]; o[c.k] -= n; o[c.k] > 0 || (delete o[c.k], Fn === c.k && (Fn = "")); } BAG9.del = 0; ke("pop"); ccsPackUI(); Ei(); _t(z); ccsPackMenu();
  }
  const bag9Cell = (c, i, sel, side = "bag") => `<button class="b9c${sel ? " sel" : ""} k-${bag9Cat(c)}" data-b9="${i}" data-side="${side}"><span class="pc">${ccsPackCell(c)}</span><em>${ccsStackName(c)}</em></button>`;
  const bag9Bar = (n, cap) => `<div class="b9bar${n >= cap ? " full" : ""}"><span><u style="width:${Math.min(100, n / cap * 100)}%"></u></span><b>${n}/${cap} ช่อง${n > cap ? " · ล้น" : n === cap ? " · เต็ม" : ""}</b></div>`;
  function bag9Near(L, i, d, box) {   // เลื่อนช่องที่เลือกตามทิศจริงบนจอ
    const E = [...box.querySelectorAll("[data-b9]")], a = E[i]?.getBoundingClientRect(); if (!a) return 0; let b = i, bd = 1e9; const cx = a.x + a.width / 2, cy = a.y + a.height / 2; E.forEach((e, q) => { if (q === i) return; const r = e.getBoundingClientRect(), x = r.x + r.width / 2 - cx, y = r.y + r.height / 2 - cy, f = d === "left" ? -x : d === "right" ? x : d === "up" ? -y : y, s = Math.abs(d === "left" || d === "right" ? y : x); if (f > 8 && f + s * 2.6 < bd) { bd = f + s * 2.6; b = q; } }); return b;
  }
  function bag9Wire(o) {   // จอย + คีย์บอร์ดชุดเดียวกันทั้งเป้และกล่อง
    js.classList.add("bag9"); Ea.__bzTab = o.tab; Ea.__bzMove = (d) => o.move(d === 1 ? "down" : d === -1 ? "up" : d); Ea.__bzOk = o.ok; Ea.__bzX = o.x ?? (() => {}); Ea.__bzY = o.y ?? (() => {}); Ea.__bzQty = () => {}; bag9Wire.o = o;
    Ea.querySelector(".b9c.sel")?.scrollIntoView({ block: "nearest" });
  }
  addEventListener("keydown", (e) => {
    if (!C0() || !js.classList.contains("bag9") || !bag9Wire.o || e.ctrlKey || e.metaKey || e.altKey) return; const o = bag9Wire.o, k = e.key.toLowerCase(), d = { arrowleft: "left", arrowright: "right", arrowup: "up", arrowdown: "down", a: "left", d: "right", w: "up", s: "down" }[k];
    if (d) o.move(d); else if (k === "enter" || k === " " || k === "f") { if (e.repeat) return; o.ok(); } else if (k === "x" || k === "delete") o.x?.(); else if (k === "q" || k === "e" || k === "tab") o.tab(k === "q" || e.shiftKey && k === "tab" ? -1 : 1); else if (k === "b" || k === "escape") qs(); else return; e.preventDefault(); e.stopImmediatePropagation();
  }, !0);
  function ccsPackMenu(sel) {
    ccsBagMigrate(); const all = bag9Sort(ccsPackStacks()), cap = ccsBagCap(), cnt = (id) => id === "all" ? all.length : all.filter((c) => bag9Cat(c) === id).length; if (typeof sel === "number" && all[sel]) BAG9.key = bag9Key(all[sel]); if (BAG9.cat !== "all" && !cnt(BAG9.cat)) BAG9.cat = "all";
    const L = BAG9.cat === "all" ? all : all.filter((c) => bag9Cat(c) === BAG9.cat); let i = L.findIndex((c) => bag9Key(c) === BAG9.key); if (i < 0) i = Math.max(0, Math.min(L.length - 1, BAG9.i ?? 0)); BAG9.i = i; const c = L[i]; BAG9.key = c ? bag9Key(c) : ""; const M = c && bag9Main(c), home = ccsAtHome(), big = !!z.tools?.bigpack;
    Gi("🎒 กระเป๋าเป้น้อง", `<div class="b9top"><div class="b9tabs">${BAG9_CAT.map(([id, n, ic]) => `<button data-b9t="${id}" class="${BAG9.cat === id ? "on" : ""}" ${cnt(id) ? "" : "disabled"}><span class="emo">${ic}</span>${n}<b>${cnt(id)}</b></button>`).join("")}</div>${bag9Bar(all.length, cap)}</div>
      <div class="b9main"><div class="b9grid">${L.map((q, n) => bag9Cell(q, n, n === i)).join("")}${BAG9.cat === "all" ? '<div class="b9c blank"></div>'.repeat(Math.max(0, cap - all.length)) : ""}${all.length ? "" : '<p class="b9empty">เป้ยังว่างอยู่<br><small>ซื้อของแล้วกด “เข้าเป้” จับแมลง หรือเก็บไข่ไก่ ของจะมาอยู่ตรงนี้</small></p>'}</div>
      <div class="b9info">${c ? `<div class="b9pic">${ccsStackIcon(c)}</div><div class="b9tx"><h3>${ccsStackName(c)}${c.n > 1 ? ` <small>×${c.n}</small>` : ""}</h3><div class="b9st">${bag9Stat(c)}</div><p>${ccsStackDesc(c)}</p></div><div class="b9act">${M ? `<button class="go" data-b9go>${M[0]}</button>` : ""}${c.src === "tool" && c.k === "ring" ? '<button class="sub" data-ringrgb="1">🎨 เปลี่ยนไฟห่วงยาง</button>' : ""}${home ? '<button class="sub" data-b9box>📦 ฝากเข้ากล่อง</button>' : ""}${c.src !== "tool" ? `<button class="sub del" data-b9x="1">${BAG9.del === 1 ? "แตะอีกครั้งเพื่อทิ้ง" : "🗑️ ทิ้ง 1"}</button>${c.n > 1 ? `<button class="sub del" data-b9x="2">${BAG9.del === 2 ? "แตะอีกครั้ง ทิ้งหมด" : "ทิ้งทั้ง " + c.n}</button>` : ""}` : ""}</div>` : ""}</div></div>
      <div class="b9foot">${c ? "[[dir]] เลือก · [[ok]] ใช้เลย · [[x]] ทิ้ง · [[cat]] เปลี่ยนหมวด · แตะซ้ำที่ของ = ใช้เลย" : ""}${big ? "" : " · ซื้อเป้ใบใหญ่ที่ร้านถูกจัง ได้ 12 ช่อง"}</div>`);
    const pick = (n) => { BAG9.key = bag9Key(L[n]); BAG9.i = n; BAG9.del = 0; ke("pop"); ccsPackMenu(); }, go = () => { M && M[1](); }, drop = (m) => { if (!c || c.src === "tool") return; if (BAG9.del === m) return bag9Drop(c, m === 2); BAG9.del = m; ke("nope"); ccsPackMenu(); }, tab = (d) => { const A = BAG9_CAT.map((q) => q[0]).filter(cnt), q = A.indexOf(BAG9.cat); if (A.length < 2) return; BAG9.cat = A[(q + d + A.length) % A.length]; BAG9.key = ""; BAG9.i = 0; BAG9.del = 0; ke("pop"); ccsPackMenu(); };
    Ea.querySelectorAll("[data-b9]").forEach((b) => (b.onclick = () => (+b.dataset.b9 === i ? go() : pick(+b.dataset.b9)))); Ea.querySelectorAll("[data-b9t]").forEach((b) => (b.onclick = () => { BAG9.cat = b.dataset.b9t; BAG9.key = ""; BAG9.i = 0; BAG9.del = 0; ke("pop"); ccsPackMenu(); })); const q1 = Ea.querySelector("[data-b9go]"); q1 && (q1.onclick = go); Ea.querySelectorAll("[data-b9x]").forEach((b) => (b.onclick = () => drop(+b.dataset.b9x))); const q2 = Ea.querySelector("[data-ringrgb]"); q2 && (q2.onclick = () => { ke("pop"); Kh = "rgb"; ccsW329Open(); });
    const q3 = Ea.querySelector("[data-b9box]"); q3 && (q3.onclick = () => { const xs = ccsBoxStacks(); if (!xs.some((s) => s.src === c.src && s.k === c.k) && xs.length >= CCS_BOX_MAX) return ke("nope"), De(`📦 กล่องเต็ม (${CCS_BOX_MAX} ช่อง)`, 1800); ccsStackMove(c, "bag"); ke("pop"); De(`📦 ฝาก${ccsStackName(c)}เข้ากล่องแล้ว`, 1500); ccsPackMenu(); });
    bag9Wire({ tab, ok: go, x: () => drop(1), move: (d) => { if (!L.length) return; const n = bag9Near(L, i, d, Ea.querySelector(".b9grid")); n !== i && pick(n); } });
  }
  // กดใช้ของใช้ติดตัวจากในเป้
  function ccsGearUse(k, quiet) {
    let d = CCS_V280_TOOLS[k];
    if (!d || !z.tools?.[k]) return;
    if (nwUse(k)) return;   // v382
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
  function ccsBoxMenu(side, i) {   // v388: เป้ซ้าย กล่องขวา แตะซ้ำ = ย้ายเลย
    ccsBagMigrate(); side && (ccsBoxSel = { side, i: i ?? 0 }); const bs = bag9Sort(ccsPackStacks()), xs = bag9Sort(ccsBoxStacks()), cap = ccsBagCap(); let S = ccsBoxSel; if (!(S.side === "bag" ? bs : xs).length && (S.side === "bag" ? xs : bs).length) S = ccsBoxSel = { side: S.side === "bag" ? "box" : "bag", i: 0 }; const L = S.side === "bag" ? bs : xs; S.i = Math.max(0, Math.min(L.length - 1, S.i)); const c = L[S.i];
    const col = (id, t, st, max) => `<div class="b9col"><div class="b9h"><b>${t}</b>${bag9Bar(st.length, max)}</div><div class="b9grid">${st.map((q, n) => bag9Cell(q, n, S.side === id && n === S.i, id)).join("")}${'<div class="b9c blank"></div>'.repeat(Math.max(0, max - st.length))}</div></div>`;
    Gi("📦 กล่องเก็บของ", `<div class="b9main two">${col("bag", "🎒 ในเป้", bs, cap)}${col("box", "📦 ในกล่อง", xs, CCS_BOX_MAX)}</div><div class="b9info strip">${c ? `<div class="b9pic">${ccsStackIcon(c)}</div><div class="b9tx"><h3>${ccsStackName(c)}${c.n > 1 ? ` <small>×${c.n}</small>` : ""}</h3><div class="b9st">${bag9Stat(c)}</div></div><div class="b9act"><button class="go" data-b9go>${S.side === "bag" ? "ฝากเข้ากล่อง ➜" : "⬅ หยิบใส่เป้"}</button></div>` : '<p class="b9empty">ยังไม่มีของให้ย้าย</p>'}</div><div class="b9foot">[[dir]] เลือก · [[ok]] ย้าย · [[cat]] สลับเป้กับกล่อง · แตะซ้ำที่ของ = ย้ายเลย</div>`);
    js.classList.add("boxm"); ccsBoxLid(!0);   // v371: ฝาหีบเปิดระหว่างดูของ
    const mv = () => { if (!c) return; if (S.side === "bag") { if (!xs.some((s) => s.src === c.src && s.k === c.k) && xs.length >= CCS_BOX_MAX) return ke("nope"), De(`📦 กล่องเต็ม (${CCS_BOX_MAX} ช่อง)`, 1800); if (c.src === "tool" && c.k === "ring" && ccsTool("ring") && j.wade > .3) return ke("nope"), De("🛟 ขึ้นจากน้ำก่อนค่อยเก็บห่วงยางนะ", 1800); } else if (!ccsBagRoom(c.src, c.k)) return ccsBagFullMsg(!0); ccsStackMove(c, S.side); ke("pop"); ccsBoxMenu(); };
    const E = [...Ea.querySelectorAll("[data-b9]")], cur = E.findIndex((b) => b.dataset.side === S.side && +b.dataset.b9 === S.i); E.forEach((b) => (b.onclick = () => { if (b === E[cur]) return mv(); ke("pop"); ccsBoxMenu(b.dataset.side, +b.dataset.b9); })); const g = Ea.querySelector("[data-b9go]"); g && (g.onclick = mv);
    bag9Wire({ tab: () => { const o = S.side === "bag" ? "box" : "bag"; (o === "bag" ? bs : xs).length && (ke("pop"), ccsBoxMenu(o, 0)); }, ok: mv, move: (d) => { if (cur < 0) return; const n = bag9Near(E, cur, d, Ea); n !== cur && (ke("pop"), ccsBoxMenu(E[n].dataset.side, +E[n].dataset.b9)); } });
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
