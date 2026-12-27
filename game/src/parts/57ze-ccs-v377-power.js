  // ===== v377: ค่าพลังของชุดใช้ได้จริงทุกกิจกรรม =====
  //   เดิมกิจกรรมทั้งหมดอ่านแต่ค่าฝึก (ccsSt) ไม่เคยอ่านค่าจากชุดเลย → ใส่อะไรก็เล่นได้เท่าเดิม
  //   ตอนนี้: 1) ทุกกิจกรรมมีค่าพลัง 2 อย่างที่ช่วยให้เล่นง่ายขึ้นจริง  2) 🍀 ลุ้นรางวัลคูณสอง · 💖 ได้เงินเพิ่ม ทุกกิจกรรม
  //           3) มีแท็บ "ชุดเล่นกิจกรรม" จัดชุดจากของที่มีให้เหมาะกับแต่ละกิจกรรม  4) กลางคืน/ฝนตก ไม่มีของอุ่น น้องหนาวสั่น
  var ccsPwC7 = { t: -1e9, v: {} };
  // แต้มรวม (ชุด + เซ็ต + แต้มความสามารถ) จำกัด 10 · จำค่าไว้ 0.25 วิ เพราะบางกิจกรรมอ่านทุกเฟรม
  function ccsPw7(k) {
    const n = performance.now(); if (n - ccsPwC7.t > 250) { ccsPwC7.t = n; const c = cb(); ccsPwC7.v = {}; for (const q of TC) ccsPwC7.v[q] = Math.max(0, Math.min(10, (c[q] ?? 0) + (xn.skills?.[q] ?? 0))); }
    return ccsPwC7.v[k] ?? 0;
  }
  const CCS_CHARM7 = (v) => Math.min(30, 3 * v), CCS_LUCK7 = (v) => Math.min(40, 4 * v), CCS_WARM7 = 2;
  // กิจกรรม: [ค่าพลัง, สิ่งที่ช่วยจริง(แต้ม)] · ตัวเลขตรงกับสูตรในไฟล์ของกิจกรรมนั้น
  var CCS_ACT7 = {
    sheep: { ic: "🐑", n: "ต้อนแกะ", at: "ฟาร์มท้ายเมือง", re: /ต้อนแกะ/, s: [["charm", (v) => `เห่าไกลขึ้น ${4 * v}% เห่าซ้ำได้ไวขึ้น ${5 * v}%`], ["speed", (v) => `วิ่งอ้อมฝูงเร็วขึ้น ${5 * v}%`]] },
    golf: { ic: "⛳", n: "มินิกอล์ฟ", at: "ฟาร์มท้ายเมือง", re: /กอล์ฟ/, s: [["luck", (v) => `ปากหลุมดูดลูกกว้างขึ้น ${8 * v}%`], ["det", (v) => `เส้นเล็งยาวขึ้น ${10 * v}%`]] },
    agility: { ic: "🏅", n: "วิ่งผ่านอุปสรรค", at: "สนามแข่ง", re: /Agility/, s: [["speed", (v) => `วิ่งเร็วขึ้น ${(1.2 * v).toFixed(0)}%`], ["stam", (v) => `แรงหมดช้าลง ${4 * v}%`]] },
    swim: { ic: "🏊", n: "แข่งว่ายน้ำ", at: "สนามแข่ง", re: /ว่ายน้ำ/, s: [["stam", (v) => `แรงหมดช้าลง ${4 * v}%`], ["speed", (v) => `ว่ายเร็วขึ้น ${(.8 * v).toFixed(0)}%`]] },
    surf: { ic: "🏄", n: "อ่าวคลื่นใหญ่", at: "ชายหาด", re: /คลื่น/, s: [["speed", (v) => `บอร์ดเร็วขึ้น ${(1.5 * v).toFixed(0)}%`], ["heat", (v) => `ทนแดดเล่นได้นานขึ้น ${3 * v} วิ`]] },
    marsh: { ic: "🍡", n: "ย่างมาร์ชเมลโลว์", at: "ลานแคมป์", re: /มาร์ชเมลโลว์/, s: [["nose", (v) => `ได้กลิ่นตอนสุกพอดี ช่วงเหลืองทองกว้างขึ้น ${Math.round(16 * v / .24) / 10}%`], ["heat", (v) => `ทนไฟ ไหม้ช้าลง ${3 * v}%`]] },
    sled: { ic: "📦", n: "สไลเดอร์เนินหญ้า", at: "ลานแคมป์", re: /สไลเดอร์/, s: [["speed", (v) => `เร่งแรงขึ้น ${3 * v}%`], ["dig", (v) => `ชนฟางมึนสั้นลง ${7 * v}% ลุยโคลนได้ดีขึ้น`]] },
    scent: { ic: "👃", n: "ดมกลิ่นหาของหาย", at: "ลานแคมป์", s: [["nose", (v) => `เห็นสายกลิ่นชัดขึ้น ${18 * v}%`], ["dig", (v) => `ขุดเร็วขึ้น ${6 * v}% ค่าขุดเพิ่ม ${5 * v}💰`]] },
    light: { ic: "🗼", n: "ส่องเรือเข้าฝั่ง", at: "ประภาคาร", re: /นำเรือเข้าฝั่ง/, s: [["det", (v) => `ลำแสงกว้างขึ้น ${3 * v}%`], ["warm", (v) => v >= 4 ? "ทนลมทะเล หัวใจเพิ่ม 1 ดวง" : `ครบ 4 แต้ม หัวใจเพิ่ม 1 ดวง (ตอนนี้ ${v})`]] },
    tread: { ic: "🏃", n: "ลู่วิ่งน้องหมา", at: "โรงยิม", re: /ลู่วิ่ง/, s: [["stam", (v) => `โซนเขียวกว้างขึ้น ${5 * v}%`], ["speed", (v) => `เร่งและผ่อนไวขึ้น ${3 * v}%`]] },
    soccer: { ic: "⚽", n: "ฟุตบอล 2v2", at: "สนามฟุตบอล", s: [["speed", (v) => `วิ่งเร็วขึ้น ${5 * v}%`], ["stam", (v) => `เตะแรงขึ้น ${3 * v}%`]] },
    pk: { ic: "🥅", n: "ดวลจุดโทษ", at: "สนามฟุตบอล", s: [["speed", (v) => `ช่องเขียวกว้างขึ้น ${(1.2 * v).toFixed(0)}% ของแถบ`], ["luck", (v) => `คู่แข่งเดาทางพลาดบ่อยขึ้น ${5 * v}%`]] },
    show: { ic: "🎀", n: "ประกวดบนเวที", at: "เวทีประกวด", s: [["charm", (v) => `ช่องเขียวกว้างขึ้น ${3 * v}% คะแนนความน่ารัก +${Math.min(5, v >> 1)}`], ["bond", (v) => `คะแนนรู้ใจกัน +${Math.min(5, v)}`]] },
    catch: { ic: "🧺", n: "รับผักผลไม้", at: "ร้านของชำ", s: [["speed", (v) => `เลื่อนไวขึ้น ${4 * v}%`], ["nose", (v) => `รับของได้กว้างขึ้น ${4 * v}%`]] },
    sort: { ic: "🗃️", n: "จัดของขึ้นชั้น", at: "ร้านของชำ", s: [["det", (v) => `มีเวลาเพิ่ม ${2 * v} วิ`], ["stam", (v) => `วางผิดชั้นเสียเวลาน้อยลง ${5 * v}%`]] },
    dart: { ic: "🎯", n: "ปาลูกโป่ง", at: "งานวัด 18–24 น.", re: /ลูกโป่ง/, s: [["det", (v) => `มือนิ่งขึ้น ${7 * v}%`], ["luck", (v) => `โอกาส ${8 * v}% ได้ตั๋วแถม 2 ใบ`]] },
    scoop: { ic: "🐟", n: "ตักปลา", at: "งานวัด 18–24 น.", re: /ตักปลา/, s: [["dig", (v) => `กระดาษเปื่อยช้าลง ${5 * v}%`], ["luck", (v) => `ปลาหลุดน้อยลง ${7 * v}% โอกาส ${8 * v}% ได้ตั๋วแถม`]] },
    claw: { ic: "🧸", n: "ตู้คีบตุ๊กตา", at: "ร้านสัตว์เลี้ยง", s: [["luck", (v) => `ตุ๊กตาหลุดจากก้ามน้อยลง ${6 * v}%`]], np: 1 },
    treasure: { ic: "💎", n: "ขุดสมบัติ", at: "ทั่วเมือง (โหมดดมกลิ่น)", s: [["nose", (v) => `ของฝังดินเพิ่ม ${Math.min(4, v)} จุดต่อวัน`], ["dig", (v) => v >= 2 ? "โอกาส 50% ได้ของแถมทุกหลุม" : "ขุดใช้พลังน้อยลง"], ["luck", (v) => `เจอ 💎 บ่อยขึ้น ${4 * v}%`]], np: 1 },
    job: { ic: "💼", n: "งานพิเศษในเมือง", at: "ป้ายรับงาน", s: [["speed", (v) => `ส่งของเร็วขึ้น ${5 * v}%`], ["stam", (v) => `พลังลดช้าลง ${Math.min(60, 8 * v)}%`]] },
  };
  // ค่าพลังของชิ้นนี้ทำอะไรได้ (แสดงใต้ของทุกชิ้นในร้านและตู้เสื้อผ้า)
  function ccsFx7(k, v) {
    switch (k) {
      case "charm": return `ลดราคาทุกร้าน ${Math.min(30, 4 * v)}% · เงินกิจกรรมและทิป +${CCS_CHARM7(v)}%`;
      case "luck": return `ทำกิจกรรมจบ มีโอกาส ${CCS_LUCK7(v)}% ได้เงินคูณสอง`;
      case "warm": return `กลางคืนและฝนตก พลังลดช้าลง ${Math.min(50, 10 * v)}%` + (v >= CCS_WARM7 ? " · น้องไม่หนาวสั่น" : "");
      case "speed": return `เดินและวิ่งเร็วขึ้น ${Math.min(50, 5 * v)}%`;
      case "stam": return `พลังลดช้าลง ${Math.min(60, 8 * v)}%`;
      case "heat": return `อุ้งเท้าร้อนช้าลง ${Math.min(100, 34 * v)}%`;
      case "nose": return `ของฝังดินเพิ่ม ${Math.min(4, v)} จุดต่อวัน · ดมได้ไกลขึ้น`;
      case "dig": return `ขุดใช้พลังน้อยลง ${Math.min(3, v)}` + (v >= 2 ? " · โอกาส 50% ได้ของแถม" : "");
      case "det": return `รางวัลไขคดี +${15 * v}💰` + (v >= 2 ? " · จับผิดได้เพิ่ม 1 ครั้ง" : "");
      case "bond": return `ความผูกพันเพิ่มเร็วขึ้น ${Math.min(80, 10 * v)}%`;
    } return "";
  }
  function ccsFor7(st) {   // กิจกรรมที่ของชิ้นนี้ช่วยมากที่สุด
    return Object.entries(CCS_ACT7).map(([id, a]) => [id, a.s.reduce((t, [k]) => t + (st[k] ?? 0), 0)]).filter((q) => q[1] > 0).sort((a, b) => b[1] - a[1]).slice(0, 4).map(([id]) => CCS_ACT7[id].ic + " " + CCS_ACT7[id].n);
  }
  function ccsFxRows7(st) {
    const L = TC.filter((k) => st[k] > 0); if (!L.length) return "";
    const f = ccsFor7(st); return `<div class="bznote fx7"><span>${ccsBzI("spark")} ใส่แล้วได้</span><b>${L.map((k) => `<i>${rl[k].ic} <u>${rl[k].n} +${st[k]}</u> ${ccsFx7(k, st[k])}</i>`).join("")}</b></div>` + (f.length ? `<div class="bznote fx7"><span>${ccsBzI("pin")} เหมาะกับ</span><b>${f.join(" · ")}</b></div>` : "");
  }
  // ---------- รางวัล: 🍀 คูณสอง · 💖 เงินเพิ่ม ----------
  var ccsPayL7 = null;
  function ccsPay7(id, pay, quiet) {
    if (!(pay > 0)) return 0;
    const ch = ccsPw7("charm"), lk = ccsPw7("luck"), L = []; let add = 0;
    if (ch) { const c = Math.max(1, Math.round(pay * CCS_CHARM7(ch) / 100)); add += c; L.push(["💖 เสน่ห์ +" + ch + " ได้เงินเพิ่ม <em>" + c + "💰</em>", "💖 +" + c + "💰"]); }
    if (lk && Math.random() * 100 < CCS_LUCK7(lk)) { add += pay; L.push(["🍀 โชคดี! เงินรางวัลคูณสอง <em>+" + pay + "💰</em>", "🍀 โชคดี ×2 +" + pay + "💰"]); }
    if (!add) return 0;
    z.money += add; Ei(); _t(z);
    if (quiet === 2) ccsPayL7 = { t: performance.now(), L: L.map((q) => q[0]) };   // หน้าสรุปผลจะหยิบไปแสดงเอง
    else L.forEach((q, i) => setTimeout(() => { const d = Le[0]; if (!d) return; const lucky = q[1].startsWith("🍀"); rt(q[1], d.pos.clone().setY(1.7 + i * .35), lucky ? "big" : "cool"); lucky && (ke("heart"), ccsSparkle(d.pos, 14)); }, 900 + i * 700));
    return add;
  }
  function ccsPayTake7() { const p = ccsPayL7; ccsPayL7 = null; return p && performance.now() - p.t < 4000 ? p.L : []; }
  // ---------- ป้าย "ชุดช่วย" ตอนเริ่มกิจกรรม ----------
  function ccsActOf7(title) { for (const id in CCS_ACT7) if (CCS_ACT7[id].re?.test(title)) return id; return null; }
  function ccsActTxt7(id) { const a = CCS_ACT7[id]; return a.s.map(([k, f]) => [k, ccsPw7(k), f]); }
  function ccsChip7(id, host) {
    const a = CCS_ACT7[id]; if (!a) return; document.getElementById("chip7")?.remove();
    const L = ccsActTxt7(id), on = L.filter((q) => q[1] > 0), e = document.createElement("div"); e.id = "chip7"; let h;
    if (on.length) { h = "<b>🎽 ชุดช่วย</b>" + on.map(([k, v, f]) => `<span>${rl[k].ic} ${rl[k].n} +${v} · ${f(v)}</span>`).join(""); }
    else { const b = ccsBest7(id); h = "<b>🎽 ชุดที่ใส่ยังไม่ช่วยกิจกรรมนี้</b><span>ใส่ของที่มี " + L.map(([k]) => rl[k].ic + " " + rl[k].n).join(" หรือ ") + (b.pt > 0 ? " · กดจัดชุดได้ที่ตู้เสื้อผ้า" : "") + "</span>"; }
    const lk = ccsPw7("luck"), ch = ccsPw7("charm"); if (!a.np && (lk || ch)) h += "<span>" + [lk && `🍀 ลุ้นเงินคูณสอง ${CCS_LUCK7(lk)}%`, ch && `💖 เงินรางวัล +${CCS_CHARM7(ch)}%`].filter(Boolean).join(" · ") + "</span>";
    e.innerHTML = h; (host ?? document.body).appendChild(e); if (host) { e.classList.add("in"); const T = host.querySelector(".mgTip"), q = T?.getBoundingClientRect(), b = e.getBoundingClientRect(); if (q && q.height && q.left < b.right + 6) e.style.top = q.bottom + 8 + "px"; }   /* v378: จอแคบ ป้ายไม่ทับคำแนะนำปุ่ม */ setTimeout(() => e.classList.add("off"), 7000); setTimeout(() => e.remove(), 7900);
  }
  // ---------- จัดชุดที่เหมาะกับกิจกรรมจากของที่มี ----------
  function ccsBest7(id) {
    const a = CCS_ACT7[id], w = {}; for (const [k] of a.s) w[k] = 1; if (!a.np) { w.luck = Math.max(w.luck ?? 0, .35); w.charm = Math.max(w.charm ?? 0, .25); }
    const own = typeof ccsOwnWear == "function" ? ccsOwnWear() : [], cur = Ar(), S7 = ["body", "head", "neck", "feet", "eyes", "face"], by = {}; for (const s of S7) by[s] = own.filter((k) => _n[k]?.slot === s);
    // แต้มเกิน 10 ไม่มีผล → ให้คะแนนจากผลรวมที่ตัดที่ 10 แล้ว (รวมโบนัสเซ็ตไม่ได้คิด เพราะเป็นของแถม) · วนปรับทีละช่องจนไม่ดีขึ้น
    const base = {}; for (const q in w) base[q] = xn.skills?.[q] ?? 0; const val = (o) => { const t = { ...base }; for (const s in o) if (o[s]) { const c = oT(o[s]) ?? {}; for (const q in c) if (q in w) t[q] += c[q]; } let v = 0; for (const q in w) v += w[q] * Math.min(10, t[q]); return v; };
    const climb = (o, L) => { for (let r = 0; r < 4; r++) { let up = 0; for (const s of L) for (const k of by[s]) { if (s === "body" && ccsIsFull(k) !== o.fl) continue; const p = o.o[s]; if (p === k) continue; o.o[s] = k; const q = val(o.o); if (q > (o.v ?? 0) + .001) { o.v = q; up = 1; } else p ? (o.o[s] = p) : delete o.o[s]; } if (!up) break; } return o; };
    const A1 = climb({ o: {}, fl: !1, v: 0 }, S7), A2 = by.body.some(ccsIsFull) ? climb({ o: {}, fl: !0, v: 0 }, S7.filter((s) => s !== "head")) : null, out = (A2 && A2.v > A1.v ? A2 : A1).o;
    let pt = 0; const sum = {}; for (const s in out) { const t = oT(out[s]) ?? {}; for (const q in t) sum[q] = (sum[q] ?? 0) + t[q]; } for (const [k] of a.s) pt += sum[k] ?? 0; return { out, sum, pt };
  }
  function ccsWear7(o) { const c = Ar(); for (const s in c) delete c[s]; Object.assign(c, o); ccsPwC7.t = -1e9; x1(); _t(z); ccsSetCheck(); }
  function ccsActTab7() {
    const cur = Ar(), sig = (o) => ["head", "eyes", "face", "neck", "body", "feet"].map((s) => o[s] ?? "").join("|"), back = z.wearPrev7;
    return `<p class="note">กด "จัดชุดให้" น้องจะใส่ของที่มีอยู่ซึ่งช่วยกิจกรรมนั้นได้มากที่สุด</p>${back ? `<div class="row" data-dk="act7:back"><span class="ic"><span class="emo">↩️</span></span><div><b>ใส่ชุดเดิมกลับ</b><small>ชุดที่ใส่ก่อนกดจัดชุด</small></div><button data-act7="back">ใส่คืน</button></div>` : ""}` + Object.entries(CCS_ACT7).map(([id, a]) => {
      const b = ccsBest7(id), on = sig(b.out) === sig(cur), now = a.s.map(([k, f]) => { const v = ccsPw7(k); return `${rl[k].ic} ${rl[k].n} +${v}`; }).join(" · ");
      return `<div class="row${on ? " w9won" : ""}" data-dk="act7:${id}"><span class="ic"><span class="emo">${a.ic}</span></span><div><b>${a.n}</b><small>${on ? "✅ ใส่ชุดนี้อยู่ · " : ""}ตอนนี้ ${now}</small></div><button data-act7="${id}" ${on || !b.pt ? "disabled" : ""}>${on ? "ใส่อยู่" : b.pt ? "จัดชุดให้" : "ยังไม่มีของ"}</button></div>`;
    }).join("");
  }
  function ccsActInfo7(id) {   // ช่องขวา: ใส่แล้วช่วยอะไร ก่อน → หลัง
    if (id === "back") return ""; const a = CCS_ACT7[id], b = ccsBest7(id); if (!a) return "";
    return `<div class="bznote fx7"><span>${ccsBzI("pin")} เล่นที่</span><b>${a.at}</b></div><div class="bznote fx7"><span>${ccsBzI("spark")} ช่วยอะไร</span><b>${a.s.map(([k, f]) => { const v = ccsPw7(k), m = Math.min(10, (b.sum[k] ?? 0) + (xn.skills?.[k] ?? 0)); return `<i>${rl[k].ic} ${rl[k].n} +${v}${m > v ? ` → <u>+${m}</u>` : ""} · ${f(Math.max(v, m))}</i>`; }).join("")}</b></div>` + (Object.keys(b.out).length ? `<div class="bznote fx7"><span>${ccsBzI("bag")} ชุดที่จัดให้</span><b>${Object.values(b.out).map((k) => _n[k].name).join(" · ")}</b></div>` : "");
  }
  function ccsActBind7(q, redo) {
    q("[data-act7]").forEach((b) => b.addEventListener("click", (ev) => { ev.stopPropagation(); const id = b.dataset.act7; if (id === "back") { const p = z.wearPrev7; if (!p) return; z.wearPrev7 = null; ccsWear7(p); } else { const n = ccsBest7(id); if (!n.pt) return; z.wearPrev7 ??= { ...Ar() }; ccsWear7(n.out); De(`${CCS_ACT7[id].ic} จัดชุดสำหรับ${CCS_ACT7[id].n}แล้ว`, 2000); } ke("heart"); redo(); }));
  }
  // ---------- 🧣 หนาวสั่น: กลางคืน/ฝนตกกลางแจ้ง แล้วของอุ่นไม่ถึง 2 แต้ม ----------
  var ccsCold7 = { t: 6, on: 0, k: 0, day: -1, a: 0 };
  function ccsIsCold7() { return !Se && j.started && !ccsArc && !j.sleeping && (yE > .4 || co.cur.r > .3) && ccsPw7("warm") < CCS_WARM7; }
  // v380: เอียงตามจังหวะสั่นเท่านั้น แล้วคืนตรงเสมอ (เดิมบวกมุมสะสมทุกเฟรมไม่เคยคืน อยู่กลางคืนนาน ๆ น้องเอียงค้างทั้งเกม)
  function ccsColdLean(d, v) { const h = d.rig.slots?.head?.parent; if (!h) return; const u = h.userData, o = u.cold80 ?? 0; if (v === o) return; h.rotation.z += v - o; u.cold80 = v; }
  function ccsColdTick7(dt, d) {
    const C = ccsCold7, cold = ccsIsCold7() && !(typeof ccsMini != "undefined" && ccsMini) && !ccsSoc && !FRM.on && !(typeof ringRun != "undefined" && ringRun); C.a += ((cold && C.on > 0 ? 1 : 0) - C.a) * (1 - Math.exp(-dt * 6));
    if (cold) {
      if (C.on > 0) { C.on -= dt; if (C.on <= 0) C.t = 7 + Math.random() * 8; }
      else if ((C.t -= dt) <= 0) { C.on = 1.7; if (C.day !== z.day) { C.day = z.day; Ln(d.pos.clone(), "บรื๋อออ หนาวจัง"); De("🧣 " + (co.cur.r > .3 ? "ฝนตก" : "กลางคืน") + "อากาศเย็น น้องหนาวสั่น พลังลดไวขึ้น · ใส่ของที่มีค่าอบอุ่นรวม 2 แต้มขึ้นไป เช่น หมวกไหมพรม ผ้าพันคอ เสื้อขนเป็ด", 5200); } }
    } else C.on = 0;
    if (C.a > .02) { C.k += dt; const r = d.rig.root, s = C.a * (d.spd > .4 ? .5 : 1), y = d.rig.yaw ?? d.dir ?? 0, q = Math.sin(C.k * 78) * .007 * s; r.position.x += Math.cos(y) * q; r.position.z -= Math.sin(y) * q; ccsColdLean(d, Math.sin(C.k * 66) * .022 * s); } else ccsColdLean(d, 0);
  }
  // ---------- ของกันหนาวเดิมมีค่า "ทนร้อน" ผิดความหมาย → เปลี่ยนเป็นอบอุ่น ----------
  if (typeof CCS_STAT327 != "undefined") {
    Object.assign(CCS_STAT327, {
      beanie: { warm: 2, charm: 1 }, "cc:Hat_05": { warm: 2, stam: 2 }, "cc:Hat_11": { warm: 2, stam: 1, charm: 1 }, "cc:Hat_42": { warm: 2, stam: 1, det: 1 }, "cc:Hat_41": { charm: 2, luck: 2, warm: 1 }, "cc:Hat_49": { stam: 3, warm: 1 }, "cc:Hat_52": { speed: 2, warm: 1, det: 1 }, "cc:Hat_17": { stam: 3, dig: 1, warm: 1 },
      scarf: { warm: 2, stam: 1 }, "cc:Beard_01": { stam: 1, warm: 2 },
      "dw:raincoat": { stam: 2, warm: 2 }, "dw:hoodie": { stam: 1, charm: 1, warm: 2 }, "dw:folk_santa": { charm: 2, luck: 2, warm: 2 }, "dw:folk_viking": { stam: 3, dig: 1, warm: 1 }, "dw:folk_flannel": { stam: 1, dig: 1, warm: 2 }, "dw:folk_puffer": { stam: 2, warm: 4 }, "dw:astro": { heat: 2, warm: 2, luck: 1 }, "dw:folk_dino": { dig: 3, stam: 1, warm: 1 },
      "dw:shoe_yellow": { dig: 1, warm: 1, stam: 1 }, "dw:kick_pompom": { charm: 1, warm: 1, luck: 1 }, "dw:kick_santa": { warm: 3, charm: 1 },
    });
    for (const k in CCS_STAT327) k.startsWith("cc:Hat_") && typeof ccsHatStat != "undefined" && (ccsHatStat[k.slice(3)] = CCS_STAT327[k]);
  }
  { const s = document.createElement("style"); s.textContent = `
#chip7{position:fixed;left:50%;top:118px;transform:translateX(-50%);z-index:60;max-width:min(560px,92vw);padding:9px 16px 10px;border-radius:16px;background:rgba(24,26,34,.80);color:#fff;font:500 14px/1.5 Mitr,sans-serif;text-align:center;pointer-events:none;transition:opacity .8s,transform .8s;box-shadow:0 6px 20px rgba(0,0,0,.25)}
#chip7 b{display:block;font-weight:600;color:#ffe08a}#chip7 span{display:block}#chip7.off{opacity:0;transform:translateX(-50%) translateY(-14px)}
#chip7.in{left:14px;top:62px;transform:none;text-align:left;max-width:min(380px,60vw)}#chip7.in.off{transform:translateX(-20px)}
@media(max-width:1000px){#chip7,#chip7.in{font-size:12px;padding:6px 11px 7px;max-width:270px}}
.fx7 b>i{display:block;font-style:normal;margin:1px 0}.fx7 b u{text-decoration:none;color:#1f9d55}
.mgEnd .pw7{font-size:.92em}`; document.head.appendChild(s); }
