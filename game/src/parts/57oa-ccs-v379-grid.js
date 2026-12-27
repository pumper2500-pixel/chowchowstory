  // ===== v379: เมนูร้าน/ตู้เสื้อผ้าแบบช่องไอคอน =====
  //   ของทุกชิ้นเป็นช่องไอคอนเรียงกัน เดินได้ 4 ทิศ (ปุ่มทิศ/สติ๊กซ้าย · ลูกศร/WASD · เมาส์/นิ้ว) กรองและเรียงได้
  //   แถวเดิม (.row) กับปุ่มของแต่ละร้านยังอยู่ครบ ตรรกะซื้อ/ใส่จึงไม่เปลี่ยน แค่แต่งหน้าตาเป็นช่อง
  //   แถวที่ไม่ใช่ของ (มินิเกม ขายไข่ รับของฟรี งาน คอร์สฝึก) ยังเป็นแถวเต็มความกว้าง
  const CCS_IK379 = new Set();   // คีย์ของที่ปั้นในเครื่อง (59w/59x)
  const BZ9_SVG = {
    "🧣": '<svg class="bzi" viewBox="0 0 32 32"><path d="M6 8c0-3 20-3 20 0v5c0 3-20 3-20 0z" fill="#e0564f"/><path d="M6 10c4 3 16 3 20 0" stroke="#ffd9cf" stroke-width="2" fill="none"/><path d="M17 13l8 1-2 14-7-1z" fill="#c9433d"/><path d="M17 19l7 1M16.6 23l7 1" stroke="#ffd9cf" stroke-width="2"/></svg>',
    "🕵": '<svg class="bzi" viewBox="0 0 32 32"><path d="M20 20l8 8" stroke="#8a5a2b" stroke-width="5" stroke-linecap="round"/><circle cx="13" cy="13" r="9" fill="#cdeeff" stroke="#4a5a72" stroke-width="3"/><path d="M8 11c1-3 4-4 6-4" stroke="#fff" stroke-width="2.4" fill="none" stroke-linecap="round"/></svg>',
    "💞": '<svg class="bzi" viewBox="0 0 32 32"><path d="M12 25C2 17 3 7 9 7c3 0 4 3 4 3s1-3 4-3c6 0 6 10-5 18z" fill="#ff7fa8"/><path d="M22 28c-8-6-7-13-3-13 2 0 3 2 3 2s1-2 3-2c5 0 5 7-3 13z" fill="#e8447c"/></svg>',
  };
  function bz9Ic(ic) { ic = String(ic).replace(/\uFE0F/g, ""); return BZ9_SVG[ic] ?? (CCS_BZ_STATPIC[ic] ? ccsBzI(CCS_BZ_STATPIC[ic]) : ic); }
  const BZ9_CK = '<i class="bzck"><svg viewBox="0 0 16 16"><path d="M3 8.5l3.4 3.4L13 5" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg></i>';
  // จำการเรียง/ตัวกรอง/จำนวนไว้ระหว่างที่หน้าต่างวาดใหม่
  var bz9Mem = { sort: {}, chip: {}, top: {}, qk: "", q: 1 }, ccsBzN = 1, ccsMulti79 = 0, bz9New = null;
  // คีย์ของสวมใส่ของแถวนี้ (ไม่ใช่ของสวมใส่ → null)
  function bz9Wear(k) { if (!k || k.startsWith("wear:none:")) return null; for (const p of ["wear:", "hat:"]) if (k.startsWith(p)) { k = k.slice(p.length); break; } return _n[k] ? k : null; }
  // ชุดที่น้องจะใส่ถ้าเลือกชิ้นนี้ (กติกาเดียวกับตอนกดใส่จริง: ชุดเต็มตัวกับหมวกใส่พร้อมกันไม่ได้)
  function bz9Outfit(dk) {
    const o = { ...Ar() }, own = ccsOwnWear(), put = (k) => { const s = _n[k]?.slot; if (!s) return; s === "head" && ccsIsFull(o.body) && delete o.body; ccsIsFull(k) && delete o.head; o[s] = k; };
    if (dk.startsWith("wear:none:")) delete o[dk.slice(10)];
    else if (dk.startsWith("wearset:")) {
      const e = ccsSets.find((x) => x.id === dk.slice(8));
      for (const p of e?.need ?? []) { let k = Array.isArray(p) ? p.find((x) => own.includes(x)) ?? p[0] : p; if (!own.includes(k)) { const fb = Object.entries(CCS_FULL_HEAD329).find(([bd, h]) => h === k && own.includes(bd)); if (fb) continue; } put(k); }
      ccsIsFull(o.body) && CCS_FULL_HEAD329[o.body] && delete o.head;
    } else { const k = bz9Wear(dk); k && put(k); }
    return o;
  }
  function bz9Sum(o) {
    const r = {}, add = (s) => { for (const k in s) r[k] = (r[k] ?? 0) + (s[k] ?? 0); };
    for (const k of Object.values(o)) k && add(oT(k)); for (const e of ccsSets) ccsSetHas(e, o) === e.need.length && add(e.st); return r;
  }
  // ช่องขวาของของสวมใส่: ค่าพลังรวม ก่อน → หลัง · ความคืบหน้าของเซ็ต
  function bz9WearInfo(dk) {
    const cur = Ar(), k = bz9Wear(dk), sig = (o) => Object.keys(o).filter((s) => o[s]).sort().map((s) => o[s]).join("|"), nx = bz9Outfit(dk), on = sig(nx) === sig(cur);
    let a = bz9Sum(cur), b = bz9Sum(nx); if (on && k) { const w = { ...cur }; delete w[_n[k].slot]; a = bz9Sum(w); }
    const L = TC.filter((s) => a[s] || b[s]).sort((p, q) => ((a[q] ?? 0) !== (b[q] ?? 0)) - ((a[p] ?? 0) !== (b[p] ?? 0)) || (b[q] ?? 0) - (b[p] ?? 0));
    let h = L.length ? `<div class="bzcmp">${L.map((s) => { const x = a[s] ?? 0, y = b[s] ?? 0, d = y - x; return `<div class="${d ? "" : "eq"}"><p>${bz9Ic(rl[s].ic)}<b>${rl[s].n}</b>${on && d ? `<u>ชิ้นนี้ +${d}</u>` : d ? `<u>${x} →</u>` : ""}<s class="${d > 0 ? "up" : d < 0 ? "dn" : ""}">${y}</s></p><small>${y > 0 ? ccsFx7(s, y) : "ไม่ได้ผลนี้แล้ว"}</small></div>`; }).join("")}</div>` : "";
    const sid = dk.startsWith("wearset:") ? dk.slice(8) : null, own = ccsOwnWear(), S = (sid ? ccsSets.filter((e) => e.id === sid) : k ? ccsSets.filter((e) => e.need.some((p) => [].concat(p).includes(k))) : []).map((e) => [ccsSetHas(e, nx), e]).sort((p, q) => q[0] / q[1].need.length - p[0] / p[1].need.length)[0];
    if (S) {
      const [hv, e] = S, worn = Object.values(nx); !nx.head && CCS_FULL_HEAD329[nx.body] && worn.push(CCS_FULL_HEAD329[nx.body]);
      h += `<div class="bzset${hv === e.need.length ? " ok" : ""}"><span>${e.need.map((p) => { const L2 = [].concat(p), q = L2.find((x) => worn.includes(x)), m = q ?? L2.find((x) => own.includes(x)) ?? L2[0]; return `<i class="${q ? "on" : own.includes(m) ? "" : "no"}" title="${_n[m]?.name ?? ""}">${ccsW329Pic(m, "w9img")}</i>`; }).join("")}</span><p><b>${hv === e.need.length ? "ครบเซ็ต" : "เซ็ต"}${e.n.replace(/^เซ็ต/, "")} ${hv}/${e.need.length}</b><small>${e.d}</small></p></div>`;
    }
    return { h, on };
  }
  // หลอดก่อน → หลังกิน
  function bz9Gauge(ic, n, a, add) { a = Math.round(Math.max(0, Math.min(100, a ?? 100))); const b = Math.min(100, a + add); return `<div class="bzga"><span>${bz9Ic(ic)} ${n} +${add}</span><p><i class="a" style="width:${b}%"></i><i style="width:${a}%"></i></p><b>${a} → ${b}</b></div>`; }
  function bz9Disc(r, p) { return r.dataset.bzrc ? Math.floor(p * RC()) : 0; }
  // ซื้อหลายชิ้นรวดเดียว: เรียกการซื้อเดิมทีละชิ้น (เงิน/ช่องเป้/เงื่อนไขเดิมครบ) เสียงและข้อความขึ้นครั้งเดียว
  function bz9Multi(n, one) { let k = 0; ccsMulti79 = 1; try { for (; k < n; k++) { const m = z.money; one(); if (z.money >= m) break; } } finally { ccsMulti79 = 0; } return k; }
  function bz9Bought(k, n, nm) { k && ke("coin"); De(k ? `🎒 ได้ ${nm} ×${k} แล้ว${k < n ? " (เป้เต็มหรือเงินไม่พอสำหรับที่เหลือ)" : ""}` : "ซื้อไม่ได้ เป้เต็มหรือเงินไม่พอ", 2400); }

  function ccsBzWire(root, cfg) {
    let title = yk.textContent.replace(/\s*🛍\s*$/, ""), links = (cfg.links ?? []).filter(Boolean), wear = cfg.wear ?? null;
    js.classList.add("bazaar"); js.classList.remove("hasdesc");
    // ปุ่มลิงก์เดิมของร้าน (ไปหน้าอาหารแมว/ของเล่น/แคตตาล็อก) กลายเป็นแท็บด้านบนแทน
    links.length && (root.querySelectorAll(".catbtn,.wtabs").forEach((b) => b.remove()), root.querySelectorAll("#catShopBack").forEach((b) => (b.style.display = "none")));   // ปุ่มย้อนกลับที่โค้ดร้านผูกไว้ → ซ่อน (ไม่ลบ)
    const el = (c, t = "div") => { const e = document.createElement(t); e.className = c; return e; };
    let L = el("bzleft"), list = el("bzlist"), tabs = el("bztabs"), bar = el("bzbar");
    while (root.firstChild) list.appendChild(root.firstChild);
    // บรรทัดบอกเงินเดิม (ย้ายไปมุมขวาบนแล้ว) → เอาออก · ถ้ามีข้อความอื่นต่อท้ายคงไว้แค่ข้อความนั้น
    list.querySelectorAll(":scope > p.note").forEach((p) => {
      let f = p.firstChild;
      if (f?.nodeType !== 3 || !/💰\s*[\d,]+|[\d,]+\s*💰\s*$/.test(f.data)) return;
      f.data = f.data.replace(/^\s*💰\s*[\d,]+\s*(\xB7\s*)?/, "").replace(/\s*(\xB7\s*)?💰\s*[\d,]+\s*$/, "").replace(/\s*\xB7\s*[\d,]+\s*💰\s*$/, "");
      p.textContent.trim() || p.remove();
    });
    let rows = [...list.querySelectorAll(".row")];
    const num = (s) => +String(s ?? 0).replace(/,/g, ""), fmt = (n) => (+n).toLocaleString("en-US");
    for (let r of rows) {
      let sm = r.querySelector("small"), old = sm?.querySelector(":scope > s");
      sm?.normalize();   // ไอคอน 3D แยกข้อความเป็นหลายท่อน → รวมก่อนตัดราคาออก
      old && ((r.dataset.bzold = old.textContent.trim()), old.remove(), sm.normalize());   // ราคาลด: ราคาเดิมที่ขีดฆ่าไม่ปนกับราคาจริง
      let tx = ccsBzTxt(sm), m = tx.match(/^\s*(\d[\d,]*)\s*💰/), btn = r.querySelector("button");   // ราคา = ตัวเลขแรกของบรรทัด (ไม่ใช่ "ได้สูงสุด 150💰")
      r.dataset.bzcat = ccsBzCatOf(r);
      if (m && !r.querySelector(".bzprice")) {
        let p = el("bzprice", "span");
        p.innerHTML = `${fmt(num(m[1]))}${ccsBzI("coin")}`;
        btn ? r.insertBefore(p, btn) : r.appendChild(p);
        r.dataset.bzprice = m[1];
        let f = sm?.firstChild;
        f?.nodeType === 3 && /^\s*\d[\d,]*\s*💰/.test(f.data) && (f.data = f.data.replace(/^\s*\d[\d,]*\s*💰\s*(\xB7\s*)?/, ""));
      }
      r.querySelector(".ic") || r.prepend(el("ic", "span"));
    }
    // ---------- แถวไหนเป็น "ของ" → ช่องไอคอน ----------
    const isTile = (r) => !cfg.list && !r.nextElementSibling?.matches(".w9rgb") && !!r.dataset.dk && !r.matches(".free78") && !/^(mini|sell)$/.test(r.dataset.bzcat) && !/^(act7:|wearrgb:|pal:|job:|mini:)/.test(r.dataset.dk) && !r.querySelector("[data-mini],[data-egg],[data-bsell]");
    const T = rows.filter(isTile), parse = (r) => {   // ค่าพลังของชิ้นนี้ [[ไอคอน, แต้ม]] · w = ของสวมใส่
      const wk = bz9Wear(r.dataset.dk); if (wk) return { w: 1, L: Object.entries(oT(wk)).map(([k, v]) => [rl[k].ic.replace("\uFE0F", ""), v]) };
      return { w: 0, L: [...ccsBzTxt(r.querySelector("small")).matchAll(/\+(\d+)\s*(🍖|💧|💪|⚡)/gu)].map((m) => [m[2] === "⚡" ? "💪" : m[2], +m[1]]) };
    };
    for (const r of T) {
      const s = parse(r), dk = r.dataset.dk, btn = r.querySelector("button"), price = r.dataset.bzprice != null ? num(r.dataset.bzprice) : null, sm = ccsBzTxt(r.querySelector("small")), wk = bz9Wear(dk);
      r.bz9 = { s: Object.fromEntries(s.L), sum: s.L.reduce((t, q) => t + q[1], 0), price, wk, name: ccsBzTxt(r.querySelector("b")).trim(), i: T.indexOf(r) };
      r.classList.add("tile");
      const pill = el("bzpill", "i"), own = !wear && /มีแล้ว|แลกแล้ว/.test(sm);
      if (wear) {
        r.bz9.on = r.classList.contains("w9won"); r.bz9.on && r.insertAdjacentHTML("beforeend", BZ9_CK);
        wk && bz9New?.has(wk) && r.insertAdjacentHTML("beforeend", '<i class="bznew">ใหม่</i>');
        const top = s.L.slice().sort((a, b) => b[1] - a[1])[0]; top && (pill.innerHTML = bz9Ic(top[0]) + top[1]);
        dk.startsWith("wearset:") && (pill.textContent = /✅/.test(r.bz9.name) ? "ครบ" : r.bz9.name.match(/\((\d+\/\d+)\)/)?.[1] ?? "");
        r.querySelector(".bzprice.bztk,[data-fair][disabled]") && (r.classList.add("no"), (pill.textContent = r.querySelector("[data-fair]").textContent));
      } else if (own) (pill.textContent = r.classList.contains("w9won") ? "ใส่อยู่" : "มีแล้ว"), pill.classList.add("o"), (r.bz9.own = 1);
      else if (price != null) (pill.innerHTML = ccsBzI("coin") + fmt(price)), btn?.disabled && r.classList.add("no");
      else if (r.querySelector(".bztk")) (pill.textContent = r.querySelector(".bztk").textContent), btn?.disabled && r.classList.add("no");
      else if (r.matches(".ckrow")) { const n = r.querySelector(".ckn"); r.matches(".ckok") && !n && pill.classList.add("o"); pill.textContent = n ? n.textContent.replace("ในเป้ ", "มี ") : r.matches(".ckok") ? "ทำได้" : "ของไม่ครบ"; r.matches(".ckok") || r.classList.add("no"); }
      r.bz9.can = !btn?.disabled;
      pill.innerHTML && r.append(pill);
      const tot = r.bz9.sum; wk && r.classList.add(tot >= 5 ? "g3" : tot === 4 ? "g2" : "g1");
      if (!wear && !wk) { const c = +(ccsDescCount(dk).match(/มีในเป้ (\d+)/)?.[1] ?? 0); c && r.insertAdjacentHTML("beforeend", `<i class="bzbagn" title="มีในเป้">×${c}</i>`); }
    }
    // ช่วงของช่องที่ติดกัน = เรียงใหม่ได้ภายในช่วง (หัวข้อคั่นอยู่ที่เดิม)
    const runs = []; if (T.length) { let R = null; for (const e of [...T[0].parentNode.children]) { if (e.matches("h4,.qh")) R = null; else if (e.classList.contains("tile")) R ? R.L.push(e) : runs.push((R = { L: [e] })); } }
    for (const R1_ of runs) R1_.L.at(-1).after((R1_.end = document.createComment("")));
    // แท็บ: ลิงก์หน้าของร้าน (ถ้ามี) หรือแบ่งหมวดอัตโนมัติจากสินค้า
    let mode = links.length ? "link" : "cat", cats = cfg.nocat ? ["*"] : [...new Set(rows.map((r) => r.dataset.bzcat))],
      items = mode === "link" ? links.map((x) => ({ l: x.l, ic: x.ic, on: !!x.on, go: x.go })) : [];
    if (mode === "cat") {
      items.push({ l: "ทั้งหมด", ic: ccsBzT("all"), id: "*" });
      if (cats.length > 1) for (let [id, l] of CCS_BZ_CAT) cats.includes(id) && items.push({ l, ic: ccsBzT(CCS_BZ_CATPIC[id] ?? "other"), id });
      (items.find((x) => x.id === ccsBzTabMem[title]) ?? items[0]).on = !0;
    }
    items.some((x) => x.on) || (items[0].on = !0);
    tabs.innerHTML = `<span class="bzkey">${kyOne("lb")}</span>${items.map((x, i) => `<div class="bztab${x.on ? " on" : ""}" data-bzt="${i}" title="${x.l}"><span class="bzti">${x.ic}</span><span class="bztl">${x.l.replace(" · ผ้า", "<br>ผ้า")}</span></div>`).join("")}<span class="bzkey">${kyOne("rb")}</span>`;
    items.length <= 1 && (tabs.style.display = "none");   // v337: มีหมวดเดียว → ไม่ต้องโชว์แถบหมวด
    L.append(tabs, bar, list);
    const act = () => items.find((x) => x.on), memK = () => title + "|" + act().l.replace(/\s*\(.*$/, "");
    // ฝั่งขวา
    let Rp = el("bzright");
    Rp.innerHTML = `<div class="bzstage"><div class="bzpic"></div>${wear ? wear.slots : ""}<span class="bzdrag">${kyOne("rot")} หมุนดู</span></div><div class="bzname"></div><div class="bzinfo"></div><div class="bzdesc"></div>`;
    wear && Rp.classList.add("wr");
    let foot = el("bzfoot"), grid = T.length > 0;
    foot.innerHTML = `<span class="bzhint">${kyOne(grid ? "dir" : "ud")} เลือก${items.length > 1 ? ` · ${kyOne("cat")} เปลี่ยนหมวด` : ""}${wear ? ` · ${kyOne("page")} เลื่อนทีละหน้า` : T.some((r) => r.dataset.bzq) ? ` · ${kyOne("qty")} จำนวน` : ""}</span><div class="bzbtn bzx" style="display:none">${kyOne("off")} <span></span></div><div class="bzbtn bzquit">${kyOne("esc")} ปิด</div><div class="bzbtn bzok">${kyOne("ok")} <span class="bzokt">ซื้อ</span></div>`;
    let wrap = el("bzwrap"); wrap.append(L, Rp); root.append(wrap, foot);
    let stage = Rp.querySelector(".bzstage"), V = ccsBzView(); stage.prepend(V.cv); V.key = null;
    let money = el("bzmoney", "span"); money.innerHTML = `${ccsBzI("coin")}${ccsMoneyTxt()}`;
    yk.innerHTML = `<span class="bzbag">${ccsBzI("sign")}</span>${title}`;
    yk.parentElement.querySelector(".bzmoney")?.remove(); yk.after(money); ccsIcoDOM(tabs);
    if (grid) { list.classList.add("bzgrid", wear ? "wear9" : "shop9"); const P = T[0].parentNode; [...P.children].slice(0, [...P.children].indexOf(T[0])).filter((e) => e.matches("p.note")).forEach((e) => P.append(e)); }   // คำแนะนำไปอยู่ท้ายรายการ ของขึ้นก่อน
    !grid && rows.length > 8 && rows.every((r) => r.dataset.dk?.startsWith("act7:")) && list.classList.add("bztwo");   // จัดชุดเล่นกิจกรรม: แถวสองคอลัมน์
    // v337: ปุ่มที่ไม่ได้อยู่ในแถว (ลงทะเบียนประกวด · เลือกระดับ · ไฟ RGB ฯลฯ) เลือกได้เหมือนกัน
    list.querySelectorAll("button").forEach((b) => b.closest(".row") || b.classList.add("bzfree"));
    const nav = () => [...bar.querySelectorAll(".bzchip"), ...list.querySelectorAll(".row,button.bzfree")], vis = () => nav().filter((r) => r.offsetParent !== null && !r.disabled), catOf = (id) => (r) => id == null || (id === "*" ? !grid || !/^(mini|sell)$/.test(r.dataset.bzcat) : r.dataset.bzcat === id);
    let cur = null, colX = null, tN = 0, cols = 1;
    // ---------- แถบกรอง + เรียง ----------
    const isW = wear || T.some((r) => r.bz9.wk), SORT = wear ? [["new", "มาใหม่"], ["pow", "พลังมากสุด"], ["name", "ชื่อ"]] : [["def", isW ? "ตามร้าน" : "ตามหมวด"], ["lo", "ราคาถูกก่อน"], ["pow", "พลังมากสุด"]];
    const inTab = () => { const x = act(); return T.filter(catOf(mode === "cat" ? x.id : null)); }, isNone = (r) => r.dataset.dk.startsWith("wear:none:"), catI = (r) => CCS_BZ_CAT.findIndex((c) => c[0] === r.dataset.bzcat);
    const drawBar = () => {
      const all = inTab().filter((r) => !isNone(r)), n = all.length, k = memK(), so = (bz9Mem.sort[k] ??= 0), ch = bz9Mem.chip[k] ?? "";
      bar.style.display = grid && (n >= 7 || wear) ? "" : "none"; if (!grid || (n < 7 && !wear)) return;
      const st = {}; for (const r of all) for (const s in r.bz9.s) st[s] = (st[s] ?? 0) + 1;
      const nw = wear ? all.filter((r) => r.querySelector(".bznew")).length : 0, ord = isW ? TC.map((q) => rl[q].ic.replace("\uFE0F", "")) : ["🍖", "💧", "💪"], C = [];
      if (n >= 7) { C.push(["", "ทั้งหมด"]); nw && C.push(["new", `ใหม่ ${nw}`]); !wear && all.some((r) => r.bz9.price != null) && all.some((r) => !r.bz9.can) && C.push(["buy", "ซื้อไหว"]); !wear && all.some((r) => r.bz9.own) && C.push(["not", "ยังไม่มี"]); for (const s of ord) st[s] && st[s] < n && C.push(["s" + s, bz9Ic(s), isW ? Object.values(rl).find((q) => q.ic.replace("\uFE0F", "") === s)?.n : { "🍖": "อิ่ม", "💧": "น้ำ", "💪": "พลังงาน" }[s]]); }
      C.some((c) => c[0] === ch) || delete bz9Mem.chip[k];
      bar.innerHTML = `${wear ? "" : `<b>${act().l === "ทั้งหมด" ? "สินค้าทั้งหมด" : act().l.replace(/\s*\(.*$/, "")}</b>`}<em>${n} ${T[0]?.dataset.bzcat === "dog" ? "ตัว" : isW ? "ชิ้น" : "อย่าง"}</em><span class="bzchips">${C.map(([id, l, t]) => `<i class="bzchip${(bz9Mem.chip[k] ?? "") === id ? " on" : ""}${id[0] === "s" ? " q" : ""}" data-ch="${id}" title="${t ?? ""}">${l}</i>`).join("")}</span>${n >= 7 ? `<i class="bzchip so" data-so="1">${kyOne("sort")} เรียง: ${SORT[so % SORT.length][1]}</i>` : ""}${wear ? '<i class="bzchip clr" data-w9clear="1">ถอดทั้งหมด</i>' : ""}`;
      bar.querySelectorAll("[data-ch]").forEach((c) => c.addEventListener("click", () => { ke("pop"); bz9Mem.chip[k] = c.dataset.ch; const id = c.dataset.ch; arrange(); cur?.matches(".bzchip") && mark(bar.querySelector(`[data-ch="${CSS.escape(id)}"]`)); }));
      bar.querySelector("[data-so]")?.addEventListener("click", () => { const was = cur?.matches(".bzchip"); root.__bzY(); was && mark(bar.querySelector("[data-so]")); });
      wear && bar.querySelector("[data-w9clear]").addEventListener("click", wear.clear);
    };
    // ---------- จัดเรียง/ซ่อนตามหมวดและตัวกรอง ----------
    const arrange = (first) => {
      drawBar(); const x = act(), k = memK(), ch = bz9Mem.chip[k] ?? "", so = SORT[(bz9Mem.sort[k] ?? 0) % SORT.length][0], ok = catOf(mode === "cat" ? x.id : null), sk = ch[0] === "s" ? ch.slice(1) : null;
      const pow = (r) => (sk ? (r.bz9.s[sk] ?? 0) * 100 : 0) + r.bz9.sum, cmp = { new: (a, b) => !!b.querySelector(".bznew,.bzwasnew") - !!a.querySelector(".bznew,.bzwasnew"), pow: (a, b) => pow(b) - pow(a), name: (a, b) => a.bz9.name.localeCompare(b.bz9.name, "th"), def: (a, b) => (isW ? 0 : catI(a) - catI(b)), lo: (a, b) => (a.bz9.price ?? 1e9) - (b.bz9.price ?? 1e9) }[so];
      for (const R of runs) { const S = R.L.slice().sort((a, b) => isNone(b) - isNone(a) || (sk && so !== "lo" ? (b.bz9.s[sk] ?? 0) - (a.bz9.s[sk] ?? 0) : 0) || cmp(a, b) || a.bz9.i - b.bz9.i); let e = R.end; for (let i = S.length; i--;) { if (S[i].nextSibling !== e) e.parentNode.insertBefore(S[i], e); e = S[i]; } }
      rows.forEach((r) => { let v = ok(r); v && ch && T.includes(r) && !isNone(r) && (v = ch === "new" ? !!r.querySelector(".bznew,.bzwasnew") : ch === "buy" ? r.bz9.can && !r.bz9.own : ch === "not" ? !r.bz9.own : (r.bz9.s[sk] ?? 0) > 0); r.style.display = v ? "" : "none";
        if (wear && r.bz9?.wk) { const p = r.querySelector(".bzpill"), t = sk && r.bz9.s[sk] ? [sk, r.bz9.s[sk]] : Object.entries(r.bz9.s).sort((a, b) => b[1] - a[1])[0]; p && t && !r.matches(".no") && (p.innerHTML = bz9Ic(t[0]) + t[1]); } });
      if (mode === "cat") list.querySelectorAll(":scope > :not(.row)").forEach((e2) => (e2.style.display = x.id === "*" || !e2.matches(".note,.catbtn,p") || e2.matches(".note") ? "" : "none"));
      if (mode === "cat" && grid) list.querySelectorAll(":scope > [data-bsell]").forEach((e2) => (e2.style.display = x.id === "sell" ? "" : "none"));   // ปุ่ม "ขายทั้งหมด" อยู่ในแท็บขายเท่านั้น
      list.querySelector(".bzempty")?.remove(); grid && inTab().length && !inTab().some((r) => r.style.display !== "none" && !isNone(r)) && list.insertAdjacentHTML("afterbegin", '<p class="bzempty">ไม่มีของที่ตรงกับตัวกรองนี้</p>');
      tN = inTab().length; fit(); first || (list.scrollTop = 0); const v = vis(); (v.includes(cur) && !cur.matches(".bzchip")) || sel(v.find((r) => r.matches(".row")) ?? v[0], !0);
    };
    // ขนาดช่อง: ใหญ่ที่สุดที่ยังเห็นครบทุกชิ้นโดยไม่ต้องเลื่อน (5–10 ช่องต่อแถว) · ช่องใหญ่พอมีชื่อใต้รูป
    const fit = () => {
      if (!grid) return; const W = (list.clientWidth || 800) - 23, H9 = (list.clientHeight || 600) - 26, G = 9, mx = Math.max(3, Math.min(10, Math.floor((W + G) / 62))); let c = mx, big = !1, h = 0;
      const at = (n) => { const w = (W - (n - 1) * G) / n, bg = w >= 100; return { w, bg, h: Math.round(bg ? w * .8 + 78 : w * (wear ? 1 : 1.16)) }; };
      for (let n = Math.min(tN <= 4 ? 4 : 5, mx); n <= mx; n++) { const q = at(n); if (Math.ceil(tN / n) * (q.h + G) <= H9 || n === mx) { c = n; ({ bg: big, h } = q); break; } }
      cols = c; list.style.setProperty("--bzc", c); list.style.setProperty("--bzh", h + "px"); list.classList.toggle("big", big); };
    // ---------- เลือกชิ้น ----------
    const mark = (r) => { cur = r; nav().forEach((q) => q.classList.toggle("dsel", q === r)); };
    const qMax = (r) => { if (!r?.dataset.bzq || !r.bz9?.price) return 1; const p = r.bz9.price; return Math.max(1, Math.min(20, Math.floor(z.money / p))); };
    const sel = (r, keep) => {
      if (!r) return; bz9Mem.mv = performance.now(); mark(r); if (r.matches(".bzchip")) return void (foot.querySelector(".bzok").classList.remove("off"), (foot.querySelector(".bzokt").textContent = "เลือก"));
      let rg = r.matches("button") && r.closest("[data-rgbprev]"),   // v340: ปุ่มไฟ RGB → จอขวาค้างที่กลุ่มไฟนั้น
        fr = r.matches("button") && !rg, k = rg ? rg.dataset.rgbprev : fr ? "" : r.dataset.dk ?? "", B = r.bz9, wk = !fr && !rg ? bz9Wear(k) : null,
        nm = rg ? "💡 " + (rg.dataset.rgbname ?? "") : fr ? (r.dataset.bzn ?? r.querySelector("b,.trch")?.textContent ?? r.textContent).trim().slice(0, 40) : ccsBzTxt(r.querySelector("b")).trim(),
        sm = fr || rg ? "" : ccsBzTxt(r.querySelector("small")), btn = fr || rg ? r : r.querySelector("button"), desc = fr ? r.dataset.bzd ?? r.title ?? "" : ccsDescOf(k), cnt = k ? ccsDescCount(k) : "", stats = [], rest = sm;
      const tryOn = B && (wk || /^wear(set|:none):/.test(k)), W = tryOn ? bz9WearInfo(k) : null;
      // ค่าพลังของกิน: "+40🍖 +20💪" · ค่าสถานะชุดแต่งตัว: "💪+2 ❄️+1" (ไอคอนนำหน้า)
      rest = /(🍀|⚡|💪|💖|❄|👃|⛏|🕵|💞|🧣)\uFE0F?\+\d/u.test(rest) ? rest.replace(/(🍀|⚡|💪|💖|❄|👃|⛏|🕵|💞|🧣)\uFE0F?\s?([+\-]\d+)/gu, "") : rest.replace(/[+\-]\d+\s*(🍖|💧|💪|⚡|♥|❤|💖|EXP|🎟)/gu, (all, ic) => (stats.push([all.match(/[+\-]\d+/)[0], ic]), ""));
      rest = rest.replace(/✅?\s*(มีแล้ว|ใส่อยู่|แลกแล้ว)\s*(·\s*)?/g, "").replace(/^\s*\d+ ตั๋ว\s*·/, "").replace(/\(\s*\)/g, "").replace(/(\s*\xB7\s*)+/g, " · ").replace(/^\s*·\s*|\s*·\s*$/g, "").trim();
      const cat = CCS_BZ_CAT.find((c) => c[0] === r.dataset.bzcat), tag = !B || (cat?.[0] === "other" && !tryOn) ? "" : tryOn ? (W.on ? "ใส่อยู่" : /^wear:none/.test(k) ? "" : "กำลังลอง") : cat?.[1] ?? "";
      Rp.querySelector(".bzname").innerHTML = `<span></span>${tag ? `<em class="${W?.on ? "on" : ""}">${tag}</em>` : ""}`; Rp.querySelector(".bzname span").textContent = k.startsWith("wear:none:") ? "ไม่ใส่อะไรในช่องนี้" : nm.replace(/\s*(✅|\(\d+\/\d+\))\s*$/, "");
      ccsBzAsk(tryOn && wk ? "wear:" + wk : k, (has) => {   // v350: ข้อความขึ้นทันที โมเดลตามมาในเฟรมถัดไป · กดเลื่อนรัว ๆ จะสร้างเฉพาะชิ้นสุดท้าย
        if (!stage.isConnected) return; stage.classList.toggle("nomodel", !has);
        Rp.querySelector(".bzpic").innerHTML = has ? "" : r.querySelector(".ic")?.innerHTML ?? "";
      });
      let H9 = [], price = r.dataset.bzprice != null ? num(r.dataset.bzprice) : null;
      if (price != null && !B?.own) {
        const mx = qMax(r); (bz9Mem.qk !== title + k || !B) && ((bz9Mem.qk = title + k), (bz9Mem.q = 1)); const q = (bz9Mem.q = Math.max(1, Math.min(mx, bz9Mem.q))), dc = bz9Disc(r, price), sum = q * (price - dc), left = z.money - q * price + q * dc, no = z.money < price, bag = cnt.match(/มีในเป้ (\d+)/)?.[1];
        H9.push(`<div class="bzbuy">${mx > 1 || (r.dataset.bzq && !no) ? `<div class="bzqty">${kyOne("qm")}<a data-q="-1" class="${q <= 1 ? "off" : ""}">−</a><b>${q}</b><a data-q="1" class="${q >= mx ? "off" : ""}">+</a>${kyOne("qp")}</div>` : ""}<div class="bztot${no ? " no" : ""}"><span>${mx > 1 ? "รวม" : "ราคา"} ${r.dataset.bzold ? `<s>${r.dataset.bzold}</s> ` : ""}<b>${fmt(sum)}</b>${ccsBzI("coin")}${dc ? `<small>เสน่ห์ลดให้ ${fmt(q * dc)}</small>` : ""}</span><em>${no ? `เงินยังขาดอีก ${fmt(price - z.money)}` : `ซื้อแล้วเหลือเงิน ${fmt(left)}`}${bag != null ? ` · ในเป้มี ${bag}` : ""}</em></div></div>`);
      }
      if (tryOn) H9.push(W.h);
      const g = { "🍖": ["ความอิ่ม", z.hunger], "💧": ["น้ำ", z.thirst], "💪": ["พลังงาน", z.energy], "⚡": ["พลังงาน", z.energy] };
      !tryOn && stats.forEach(([v, ic]) => g[ic] && +v > 0 && r.dataset.bzcat !== "mini" && r.dataset.bzcat !== "sell" && H9.push(bz9Gauge(ic === "⚡" ? "💪" : ic, ...g[ic], +v)));
      const oth = stats.filter(([v, ic]) => !(g[ic] && +v > 0) || /^(mini|sell)$/.test(r.dataset.bzcat)); oth.length && !tryOn && H9.push(`<div><span>${ccsBzI("spark")} ค่าพลังที่ได้</span><b class="bzstats">${oth.map(([v, ic]) => `<em>${bz9Ic(ic)} ${(CCS_BZ_STAT.find((s) => s[0] === ic) ?? ["", ""])[1]} ${v}</em>`).join("")}</b></div>`);
      k.startsWith("act7:") && ((rest = ""), H9.push(ccsActInfo7(k.slice(5))));
      cnt && !(price != null && /มีในเป้/.test(cnt)) && H9.push(`<div><span>${ccsBzI("bag")} มีอยู่</span><b>${cnt.replace(/^🎒\s*/, "")}</b></div>`);
      { const kc = r.querySelector(".kchs"); kc && H9.push(`<div class="bzneed"><span>${ccsBzI("bag")} วัตถุดิบ</span><b>${kc.innerHTML}</b></div>`); }   // v353: เมนูครัว
      { const c = r.querySelector("small.ckuse"); c && H9.push(`<div class="bznote"><span>${ccsBzI("pin")} ทำอาหารได้</span><b>${ccsBzTxt(c).replace(/^\s*ใช้ทำ:\s*/, "")}</b></div>`); }
      rest && !k.startsWith("wearset:") && !k.startsWith("wear:none:") && rest.replace(/\s/g, "") !== desc.replace(/\s/g, "") && H9.push(`<div class="bznote"><span>${ccsBzI("pin")} ${tryOn ? "พิเศษ" : "รายละเอียด"}</span><b>${rest}</b></div>`);
      let inf = Rp.querySelector(".bzinfo"); inf.innerHTML = H9.join(""); ccsIcoDOM(inf);
      inf.querySelectorAll("[data-q]").forEach((a) => a.addEventListener("click", () => root.__bzQty(+a.dataset.q)));
      let ds = Rp.querySelector(".bzdesc"); const dt = k.startsWith("wearset:") ? "" : desc; ds.textContent = dt || ""; ds.style.display = dt ? "" : "none";
      let ok = foot.querySelector(".bzok"); ok.classList.toggle("off", !btn || btn.disabled);
      const q = bz9Mem.q; foot.querySelector(".bzokt").textContent = fr || rg ? r.dataset.bzok ?? "เลือก" : btn ? (btn.textContent.trim() || "ซื้อ") + (price != null && q > 1 && r.dataset.bzq ? ` ${q} ชิ้น` : "") : "—";
      if (wear) { const s = k.startsWith("wear:none:") ? null : wk ? _n[wk].slot : null, w = s && Ar()[s], x = foot.querySelector(".bzx"), show = w && w !== wk; x.style.display = show ? "" : "none"; show && (x.querySelector(":scope > span").textContent = "ถอด" + _n[w].name); root.__bzXs = show ? s : null;
        if (wk && bz9New?.has(wk) && r.querySelector(".bznew")) { r.querySelector(".bznew").className = "bzwasnew"; bz9Seen(wk); } }
      keep || (ccsDescSel[title] = k); ccsBzKick();
    };
    // ---------- เดิน 4 ทิศตามตำแหน่งบนจอจริง ----------
    const go4 = (d) => {
      let v = vis(); if (!v.length) return; if (!cur || !v.includes(cur)) return void sel(v.find((r) => r.matches(".row")) ?? v[0]);
      const box = (e) => { const b = e.getBoundingClientRect(); return { e, x: b.left + b.width / 2, y: b.top + b.height / 2, w: b.width, h: b.height, l: b.left, r: b.right }; }, c = box(cur), A = v.filter((e) => e !== cur).map(box); let t = null;
      if (d === "up" || d === "down") {
        const s = d === "down" ? 1 : -1; colX ??= c.x; const F = A.filter((q) => (q.y - c.y) * s > Math.min(q.h, c.h) * .4); if (F.length) { const m = Math.min(...F.map((q) => (q.y - c.y) * s)), R = F.filter((q) => (q.y - c.y) * s < m + Math.min(...F.map((f) => f.h)) * .5); t = R.sort((p, q) => Math.max(0, p.l - colX, colX - p.r) - Math.max(0, q.l - colX, colX - q.r) || Math.abs(p.x - colX) - Math.abs(q.x - colX))[0].e; }
        else return void list.scrollBy({ top: s * list.clientHeight * .6, behavior: "smooth" });
      } else {
        const s = d === "right" ? 1 : -1; colX = null; const F = A.filter((q) => (q.x - c.x) * s > 4 && Math.abs(q.y - c.y) < Math.min(q.h, c.h) * .55); if (F.length) t = F.sort((p, q) => (p.x - q.x) * s)[0].e;
        else if (cur.matches(".row") && grid) { const o = v.filter((e) => e.matches(".row")); t = o[o.indexOf(cur) + s]; }   // สุดแถว → ขึ้นแถวถัดไป/ก่อนหน้า
        else if (!grid && !list.matches(".bztwo") && !cur.matches(".bzfree")) return void root.__bzTab(s);
      }
      if (!t) return; const kx = colX; sel(t); colX = kx; ke("pop");
      t.scrollIntoView({ block: "nearest" }); t.matches(".row") && list.querySelector(".row:not([style*='none'])") === t && (list.scrollTop = 0);
    };
    const tabGo = (i) => {
      let x = items[i]; if (!x || x.on) return; ke("pop"); bz9Mem.top[memK()] = list.scrollTop;
      if (mode === "link") return void x.go?.();
      items.forEach((y) => (y.on = y === x)); tabs.querySelectorAll(".bztab").forEach((t, k) => t.classList.toggle("on", k === i)); ccsBzTabMem[title] = x.id; cur = null; arrange();
    };
    tabs.querySelectorAll("[data-bzt]").forEach((t) => t.addEventListener("click", () => tabGo(+t.dataset.bzt)));
    root.__bzTab = (d) => { let i = items.findIndex((x) => x.on); items.length > 1 && tabGo((i + d + items.length) % items.length); };
    root.__bzMove = (d) => go4(d === 1 ? "down" : d === -1 ? "up" : d);
    root.__bzRefresh = () => cur && !cur.matches(".bzchip") && sel(cur, !0);
    root.__bzPage = (s) => {   // เลื่อนทีละหน้า แล้วเลือกช่องแรกที่เห็น
      const v = vis().filter((r) => r.matches(".row")); if (!v.length) return; const b = list.getBoundingClientRect(), c = cur?.matches(".row") ? cur : v[0], x = c.getBoundingClientRect(), y = x.top + s * (b.height - x.height * 1.2), t = v.map((e) => [e, e.getBoundingClientRect()]).sort((p, q) => Math.abs(p[1].top - y) - Math.abs(q[1].top - y) || Math.abs(p[1].left - x.left) - Math.abs(q[1].left - x.left))[0][0]; sel(t); t.scrollIntoView({ block: "nearest" }); ke("pop"); };
    root.__bzQty = (s) => { if (!cur?.dataset.bzq || qMax(cur) < 2) return void (grid && root.__bzPage(s)); const q = bz9Mem.q + s; if (q < 1 || q > qMax(cur)) return void ke("nope"); bz9Mem.q = q; ke("pop"); sel(cur, !0); };
    root.__bzY = () => { if (!bar.querySelector("[data-so]")) return; const k = memK(); bz9Mem.sort[k] = ((bz9Mem.sort[k] ?? 0) + 1) % SORT.length; ke("pop"); const c = cur; cur = null; arrange(); c && vis().includes(c) && c.matches(".row") && (sel(c, !0), c.scrollIntoView({ block: "nearest" })); };
    root.__bzX = () => (wear && root.__bzXs ? wear.off(root.__bzXs) : 0);
    root.__bzOk = () => {
      if (cur?.matches(".bzchip")) return void cur.click(); let b = cur?.matches?.("button") ? cur : cur?.querySelector("button");
      if (!b || b.disabled) return void ke("nope"); bz9Mem.top[memK()] = list.scrollTop; ccsBzN = cur.dataset.bzq ? bz9Mem.q : 1; try { b.click(); } finally { ccsBzN = 1; }
    };
    foot.querySelector(".bzok").addEventListener("click", root.__bzOk);
    foot.querySelector(".bzx").addEventListener("click", root.__bzX);
    foot.querySelector(".bzquit").addEventListener("click", () => (ke("pop"), qs()));
    root.__descShow = null;
    // เมาส์/นิ้ว: คลิกครั้งแรก = เลือกดู · คลิกซ้ำที่ชิ้นเดิม = ซื้อ/ใส่ · ชี้เฉย ๆ ขึ้นแค่ชื่อ (เดินเมาส์ไปกดปุ่มได้โดยชิ้นที่เลือกไม่เปลี่ยน)
    const tip = el("bztip"); wrap.append(tip);
    let pick = null;   // ชิ้นที่ผู้เล่นคลิกเลือกเอง — ชิ้นที่เมนูเลือกไว้ให้ตอนเปิด ต้องคลิกเลือกก่อนหนึ่งครั้งเสมอ ไม่ซื้อทันที
    for (let r of rows) {
      const tile = r.matches(".tile");
      r.addEventListener("click", (e) => { if (e.target.closest("button")) return void (tile || sel(r)); colX = null; if (tile && cur === r && pick === r) return void root.__bzOk(); pick = r; ke("pop"); sel(r); });
      tile ? (r.addEventListener("pointerenter", (e) => { if (e.pointerType !== "mouse" || list.matches(".big")) return; const b = r.getBoundingClientRect(), w = wrap.getBoundingClientRect(); tip.textContent = r.bz9.name; tip.classList.add("on"); const h = tip.offsetWidth / 2; tip.style.left = Math.max(h + 8, b.left + b.width / 2 - w.left) + "px"; tip.style.top = b.top - w.top - 6 + "px"; }), r.addEventListener("pointerleave", () => tip.classList.remove("on")))
        : r.addEventListener("pointerenter", (e) => e.pointerType === "mouse" && !grid && sel(r));
    }
    list.addEventListener("scroll", () => tip.classList.remove("on"), { passive: !0 });
    // v340: ปุ่มไฟ RGB (แท็บไฟ RGB ในตู้เสื้อผ้า) → กด/ชี้แล้วจอขวาโชว์น้องใส่ชุดไฟกลุ่มนั้น
    list.querySelectorAll("[data-rgbprev] button").forEach((b) => { b.addEventListener("click", () => sel(b, !0)); b.addEventListener("pointerenter", (e) => e.pointerType === "mouse" && cur !== b && sel(b, !0)); });
    ccsBzPrefetch(rows.map((r) => r.dataset.dk));
    arrange(!0);
    const ro = new ResizeObserver(() => (list.isConnected ? fit() : ro.disconnect())); ro.observe(list);
    let mem = ccsDescSel[title], v = vis().filter((r) => r.matches(".row,button")), at = v.find((r) => r.dataset.dk && r.dataset.dk === mem);
    sel(at ?? v.find((r) => r.matches(".w9won")) ?? v.find((r) => r.matches(".row")) ?? v[0] ?? rows[0], !0);   // เปิดหน้า → ชิ้นที่เลือกค้างไว้ หรือชิ้นที่ใส่อยู่
    at && bz9Mem.top[memK()] && (list.scrollTop = bz9Mem.top[memK()]); cur?.scrollIntoView?.({ block: "nearest" });
    ccsBzKick();
  }
  // ---------- ป้าย "ใหม่" ในตู้เสื้อผ้า: ของที่ยังไม่เคยเลือกดู ----------
  function bz9NewOpen() {   // เปิดตู้: จำว่าชิ้นไหนใหม่ ณ ตอนเปิด (ลำดับไม่กระโดดระหว่างดู)
    const own = ccsOwnWear(); if (!z.wSeen) z.wSeen = own.filter((k) => !/v37[78]_/.test(ccsWearPic(k) ?? "") || WA && !/dugong|hippo/i.test(k)); const S = new Set(z.wSeen); bz9New = new Set(own.filter((k) => !S.has(k)));
  }
  function bz9Seen(k) { z.wSeen ??= []; z.wSeen.includes(k) || z.wSeen.push(k); _t(z); }
  // คีย์บอร์ดตอนเปิดเมนูเต็มจอ: ลูกศร/WASD เลือก · Q E หมวด · R เรียง · X ถอด · − + จำนวน · PgUp PgDn เลื่อนหน้า · Enter/Space ตกลง · Esc ปิด
  addEventListener("keydown", (e) => {
    if (!js.classList.contains("on") || !js.classList.contains("bazaar") || !Ea.__bzTab) return;
    if (e.target?.tagName === "INPUT" || e.target?.tagName === "TEXTAREA" || e.target?.tagName === "SELECT" || e.ctrlKey || e.metaKey || e.altKey) return;
    const c = e.code, k = e.key, f = { ArrowUp: ["__bzMove", "up"], KeyW: ["__bzMove", "up"], ArrowDown: ["__bzMove", "down"], KeyS: ["__bzMove", "down"], ArrowLeft: ["__bzMove", "left"], KeyA: ["__bzMove", "left"], ArrowRight: ["__bzMove", "right"], KeyD: ["__bzMove", "right"], KeyQ: ["__bzTab", -1], KeyE: ["__bzTab", 1], KeyR: ["__bzY"], KeyX: ["__bzX"], PageUp: ["__bzPage", -1], PageDown: ["__bzPage", 1], Minus: ["__bzQty", -1], NumpadSubtract: ["__bzQty", -1], Equal: ["__bzQty", 1], NumpadAdd: ["__bzQty", 1], Enter: ["__bzOk"], NumpadEnter: ["__bzOk"], Space: ["__bzOk"] }[c];
    if (f) { e.preventDefault(); e.stopImmediatePropagation(); if (e.repeat && /Ok|Tab|X|Y$/.test(f[0])) return; return void Ea[f[0]]?.(f[1]); }
    if (k === "Escape") { e.preventDefault(); e.stopImmediatePropagation(); ke("pop"); qs(); }
  }, !0);
