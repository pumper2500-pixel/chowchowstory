  // ===== v217: ชีวิตน้องเชา =====
  //   💕 ความผูกพัน (ระดับ 0-5) ปลดล็อกบทเรียนท่าใหม่ · ระดับ 2+ น้องเดินมาอ้อนเองตอนว่าง · ระดับ 3+ คาบของขวัญมาให้วันละครั้ง
  //   🎓 สอนท่าทีละขั้น: ดูจังหวะแล้วกด "ให้ขนม" ตอนน้องทำท่าถูก (5 รอบ ผ่าน 3 = เลื่อนขั้น · 3 ขั้น = เชี่ยวชาญ)
  //   🧬 นิสัย 5 แบบ (ขี้อ้อน ขี้เซา ซน ตะกละ ขี้สงสัย) มีผลกับท่าตอนว่าง สิ่งที่ชอบ และโบนัส
  //   📅 ภารกิจรายวัน 3 อย่าง (เปลี่ยนทุกวันจริง) + 🗓️ ล็อกอินต่อเนื่อง 7 วัน
  //   🧩 ชุดเซ็ตใหม่ที่มีผลจริง · 📷 สตูดิโอถ่ายรูป (ท่า ฉาก กรอบ แล้วแชร์)
  var CCS_BOND = [
      [0, "รู้จักกัน"],
      [40, "เพื่อนเล่น"],
      [120, "คู่หู"],
      [260, "เพื่อนรัก"],
      [480, "หัวใจเดียวกัน"],
      [800, "ตลอดไป"],
    ],
    CCS_BOND_EV = { pat: 4, tag: 5, eat: 2, care: 2, job: 3, bath: 3, trick: 1, lesson: 6, photo: 3, soccer: 6, ferris: 3, greet: 1, rare: 2, animal: 2, sleep: 3, treat: 2, whalefeed: 2, dig: 1, sniff: 0.5, fest: 2, come: 3, train: 2, walk: 0.01, swim: 0.05 },
    CCS_BOND_CAP = 150,
    CCS_TRICKS = [
      { id: "wave", ic: "👋", n: "โบกมือ", pose: "wave", lv: 1, dur: 3.2 },
      { id: "stand", ic: "🧍", n: "ยืนสองขา", pose: "stand", lv: 2, dur: 4.2 },
      { id: "dance", ic: "💃", n: "เต้นรำ", pose: "dance", lv: 3, dur: 4 },
      { id: "spin", ic: "🌀", n: "หมุนตัว", pose: "happy", lv: 4, dur: 1.6, spin: 1 },
    ],
    CCS_TRICK_LV = ["ยังไม่ได้", "พอทำได้", "ทำได้ดี", "เชี่ยวชาญ"],
    CCS_PERS = {
      cuddly: { ic: "🥰", n: "ขี้อ้อน", d: "ชอบให้ลูบหัว เดินมาอ้อนบ่อย ๆ", fx: "ลูบหัว/ทำท่าได้ความผูกพัน ×1.6 · มาอ้อนเร็วขึ้น", w: { beg: 2.6, tilt: 1.6, happy: 1.8, bellyup: 2.2, lie: 0.8, bark: 0.5, wary: 0.4 }, ev: { pat: 1.6, trick: 1.6, come: 1.5 }, say: ["ลูบหัวหน่อยน้า 🥺", "อยู่ด้วยกันนาน ๆ นะ 💕", "กอดหน่อย~"] },
      sleepy: { ic: "😴", n: "ขี้เซา", d: "ชอบนอน หาวบ่อย นอนตรงไหนก็ได้", fx: "นอนพักได้ความผูกพัน ×2 · นอนหมอบตอนว่างได้พลังคืน", w: { lie: 2.6, yawn: 2.6, stretch: 1.6, sit: 1.3, roll: 0.6, bark: 0.4, happy: 0.6, alert: 0.5 }, ev: { sleep: 2, bath: 1.3 }, say: ["ง่วงจัง… 🥱", "งีบแป๊บเดียวนะ 💤", "แดดอุ่น ๆ น่านอน"] },
      playful: { ic: "⚡", n: "ซน", d: "พลังเหลือ ชอบวิ่ง ชอบเล่นบอล", fx: "วิ่งเร็วขึ้น 5% · เล่นไล่จับ/ฟุตบอล/ว่ายน้ำได้ความผูกพัน ×1.5", w: { roll: 2.2, bow: 2.6, happy: 1.8, bark: 1.6, shake: 1.5, lie: 0.5, sit: 0.6, yawn: 0.5 }, ev: { tag: 1.5, soccer: 1.5, swim: 1.5 }, say: ["เล่นกันเถอะ! ⚡", "วิ่งแข่งไหม?", "ไปทะเลกัน!"] },
      foodie: { ic: "🍖", n: "ตะกละ", d: "ได้กลิ่นขนมไม่ได้ ชอบนั่งขอของกิน", fx: "กินขนมได้ความผูกพัน ×2 · กินแล้วอิ่มขึ้นอีกนิด", w: { beg: 3, sniff: 2, tilt: 1.3, lie: 0.8, happy: 1.2 }, ev: { eat: 2, treat: 1.5 }, say: ["หิวแล้ว 🍖", "ได้กลิ่นขนมปัง!", "ขอชิมหน่อยน้า"] },
      curious: { ic: "🔍", n: "ขี้สงสัย", d: "ชอบดม ชอบสำรวจ เจอของแปลก ๆ บ่อย", fx: "เจอของหายากบ่อยขึ้น 1.5 เท่า · ดม/ขุด/เก็บของหายากได้ความผูกพัน ×1.5", w: { sniff: 2.6, look: 2.2, tilt: 2, alert: 1.6, sit: 0.7, lie: 0.7 }, ev: { rare: 1.5, sniff: 1.5, dig: 1.5 }, say: ["ตรงนั้นมีอะไรน้า 🔍", "กลิ่นแปลก ๆ!", "ไปสำรวจกัน"] },
    },
    CCS_DAILY = [
      { id: "pat", ev: "pat", n: 2, t: "ลูบหัวเพื่อนเชาเชา", ic: "🤗", m: 50, comp: 1 },
      { id: "tag", ev: "tag", n: 1, t: "เล่นไล่จับกับเพื่อน", ic: "🏃", m: 60, comp: 1 },
      { id: "eat", ev: "eat", n: 2, t: "ซื้อขนมให้น้องกิน", ic: "🥐", m: 40 },
      { id: "job", ev: "job", n: 1, t: "ทำงานพิเศษจากบอร์ดงาน", ic: "💼", m: 60 },
      { id: "swim", ev: "swim", n: 30, t: "ว่ายน้ำทะเล (วินาที)", ic: "🌊", m: 50 },
      { id: "walk", ev: "walk", n: 400, t: "เดินเล่นรอบเมือง (เมตร)", ic: "🐾", m: 40 },
      { id: "ferris", ev: "ferris", n: 1, t: "นั่งชิงช้าสวรรค์", ic: "🎡", m: 50 },
      { id: "photo", ev: "photo", n: 1, t: "ถ่ายรูปในสตูดิโอ 📷", ic: "🖼", m: 40 },
      { id: "lesson", ev: "lesson", n: 1, t: "ฝึกท่าใหม่ 1 บทเรียน", ic: "🎓", m: 60 },
      { id: "trick", ev: "trick", n: 3, t: "โชว์ท่าพิเศษที่สอนแล้ว", ic: "👋", m: 50, trick: 1 },
      { id: "rare", ev: "rare", n: 1, t: "เก็บของหายาก", ic: "🐚", m: 60 },
      { id: "animal", ev: "animal", n: 3, t: "ทักทายสัตว์ในเมือง", ic: "🐈", m: 50 },
      { id: "soccer", ev: "soccer", n: 1, t: "เตะฟุตบอลชายหาด 2v2", ic: "⚽", m: 70 },
      { id: "sniff", ev: "sniff", n: 2, t: "เปิดโหมดดมกลิ่น", ic: "👃", m: 30 },
      { id: "dig", ev: "dig", n: 1, t: "ขุดของที่ฝังดิน", ic: "⛏", m: 40 },
      { id: "greet", ev: "greet", n: 3, t: "ทักทายชาวเมือง", ic: "👋", m: 40 },
      { id: "whale", ev: "whalefeed", n: 1, t: "ป้อนอาหารวาฬ", ic: "🐋", m: 50 },
      { id: "fest", ev: "fest", n: 3, t: "เก็บของเทศกาล", ic: "🎁", m: 70, fest: 1 },
    ],
    CCS_STREAK = [30, 50, 80, 100, 150, 200, 500],
    CCS_DLY_PIC = { tag: "dly_tag", sniff: "dly_tag", fest: "dly_fest", trick: "trick_wave", lesson: "trick_stand" },   // v298: รูปวาดภารกิจรายวัน
    ccsLes = null,
    ccsCome = null,
    ccsIdleT = 0,
    ccsComeCD = 30,
    ccsComeReady = 0,
    ccsSpinT = 0,
    ccsLifeAcc = { walk: 0, swim: 0, sleep: !1, say: 25, gift: 0, ds: 0 },
    ccsPersCache = {},
    ccsStudio = null,
    ccsLifeLastT = null;
  // ---------- ข้อมูลเซฟ ----------
  function ccsLife() {
    let L = z.life ?? (z.life = {});
    (L.bond ??= 0), (L.tricks ??= {}), L.tricks.highfive && ((L.tricks.stand = Math.max(L.tricks.stand ?? 0, L.tricks.highfive)), delete L.tricks.highfive), (L.rare ??= {}), (L.fest ??= {}), (L.soc ??= { w: 0, l: 0, d: 0 });
    if (!L.pers) {
      let k = Object.keys(CCS_PERS);
      ((L.pers = k[Math.floor(Math.random() * k.length)]), (L.persPick = 0));
    }
    return L;
  }
  function ccsDayKey(d = new Date()) {
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  }
  function ccsBondLv(b = ccsLife().bond) {
    let l = 0;
    for (let k = 0; k < CCS_BOND.length; k++) b >= CCS_BOND[k][0] && (l = k);
    return l;
  }
  function ccsPers() {
    return CCS_PERS[ccsLife().pers] ?? CCS_PERS.cuddly;
  }
  // ---------- เหตุการณ์กลาง: ภารกิจรายวัน + ความผูกพัน ----------
  function ccsDailyEv(ev, n = 1) {
    if (!z || !j?.started) return;
    let L = ccsLife();
    ccsDailyRoll();
    let D = L.daily, changed = !1;
    for (let m of D.list) {
      let def = CCS_DAILY.find((q) => q.id === m.id);
      if (!def || def.ev !== ev || m.got >= def.n) continue;
      m.got = Math.min(def.n, m.got + n);
      changed = !0;
      m.got >= def.n && (ke("quest"), De(`📅 ภารกิจวันนี้สำเร็จ: ${def.ic} ${def.t} · กด 📅 รับรางวัล`, 2600));
    }
    let b = CCS_BOND_EV[ev];
    if (b) ccsBondAdd(b * n * (ccsPers().ev?.[ev] ?? 1), ev);
    changed && _t(z);
  }
  function ccsBondAdd(v, why) {
    let L = ccsLife(), today = ccsDayKey();
    L.bt?.d !== today && (L.bt = { d: today, n: 0 });
    v *= ccsSetOn("heart") ? 1.5 : 1;
    v = Math.min(v, CCS_BOND_CAP - L.bt.n);
    if (v <= 0) return;
    let l0 = ccsBondLv();
    ((L.bond += v), (L.bt.n += v));
    let l1 = ccsBondLv();
    if (l1 > l0) {
      let T = CCS_TRICKS.find((t) => t.lv === l1),
        msg = T ? ` · ปลดล็อกบทเรียน ${T.ic} ${T.n} (กด 🎓)` : "",
        ex = l1 === 2 ? " · น้องจะเดินมาอ้อนเองตอนว่าง" : l1 === 3 ? " · น้องจะคาบของขวัญมาให้ทุกวัน" : l1 === 5 ? " · ได้กรอบรูปหัวใจทอง 📷 + 1000💰" : "";
      l1 === 5 && ((z.money += 1000), Ei());
      (ke("heart"), ccsSparkle(Le[0].pos, 20), rt(`💕 ผูกพันขึ้นระดับ ${l1}!`, Le[0].pos.clone().setY(2), "big"));
      De(`💕 ความผูกพันระดับ ${l1} "${CCS_BOND[l1][1]}"${msg}${ex}`, 4200);
      typeof ccsSnapSoon == "function" && ccsSnapSoon(`💕 ผูกพันระดับ ${l1} ${CCS_BOND[l1][1]}`, 0.6);
      _t(z);
    }
  }
  // ---------- ภารกิจรายวัน ----------
  function ccsHash(s) {
    let h = 2166136261;
    for (let k = 0; k < s.length; k++) h = Math.imul(h ^ s.charCodeAt(k), 16777619);
    return h >>> 0;
  }
  function ccsDailyRoll() {
    let L = ccsLife(), today = ccsDayKey();
    if (L.daily?.d === today) return;
    let hasComp = typeof Pr != "undefined" && Pr.length > 0,
      hasTrick = CCS_TRICKS.some((t) => (L.tricks[t.id] ?? 0) > 0),
      fest = typeof ccsFestNow == "function" && ccsFestNow(),
      pool = CCS_DAILY.filter((q) => (!q.comp || hasComp) && (!q.trick || hasTrick) && (!q.fest || fest)),
      seed = ccsHash(today + (z.name ?? "")),
      list = [];
    fest && list.push("fest");
    for (let k = 0; list.length < 3 && k < 60; k++) {
      let q = pool[(seed + k * 7919 + ((seed >>> (k % 24)) & 15)) % pool.length];
      q && !list.includes(q.id) && list.push(q.id);
    }
    L.daily = { d: today, list: list.map((id) => ({ id, got: 0, c: 0 })), all: 0 };
    ccsStreakTick(L, today);
    _t(z);
  }
  function ccsStreakTick(L, today) {
    let S = L.streak ?? (L.streak = { last: "", n: 0, c: "" });
    if (S.last === today) return;
    let y = new Date();
    y.setDate(y.getDate() - 1);
    ((S.n = S.last === ccsDayKey(y) ? S.n + 1 : 1), (S.last = today));
    ccsLifeAcc.streakNew = 1;
  }
  function ccsStreakClaim() {
    let L = ccsLife(), S = L.streak, today = ccsDayKey();
    if (!S || S.c === today) return;
    let i = (S.n - 1) % 7, m = CCS_STREAK[i];
    ((S.c = today), (z.money += m), Ei(), ke("coin"), i === 6 && (ccsBondAdd(20, "streak"), ke("heart")));
    rt(`🗓️ ล็อกอินวันที่ ${i + 1} +${m}💰`, Le[0].pos.clone().setY(2), "big");
    _t(z);
  }
  function ccsDailyClaim(k) {
    let L = ccsLife(), D = L.daily;
    if (k === "all") {
      if (D.all || !D.list.every((m) => m.c)) return;
      ((D.all = 1), (z.money += 100), Ei(), ke("heart"), ccsBondAdd(10, "daily"), ccsSparkle(Le[0].pos, 16), rt("🌟 ภารกิจครบ 3 อย่าง +100💰", Le[0].pos.clone().setY(2), "big"));
      return void _t(z);
    }
    let m = D.list[k], def = CCS_DAILY.find((q) => q.id === m?.id);
    if (!m || !def || m.c || m.got < def.n) return;
    let pay = Math.round(def.m * (ccsSetOn("winter") && def.fest ? 1.5 : 1));
    ((m.c = 1), (z.money += pay), Ei(), ke("coin"), ccsBondAdd(4, "daily"), rt(`${def.ic} +${pay}💰`, Le[0].pos.clone().setY(2), "big"), _t(z));
  }
  function ccsDailyPanel() {
    let L = ccsLife();
    ccsDailyRoll();
    let D = L.daily, S = L.streak ?? { n: 1, c: "" }, today = ccsDayKey(),
      si = (S.n - 1) % 7,
      rows = D.list
        .map((m, k) => {
          let def = CCS_DAILY.find((q) => q.id === m.id);
          if (!def) return "";
          let p = Math.min(1, m.got / def.n);
          return `<div class="row lrow${m.c ? " done" : ""}"><span class="ic">${CCS_DLY_PIC[def.id] ? `<img class="shoppic" src="ui/${CCS_DLY_PIC[def.id]}.webp" alt="${def.ic}">` : def.ic}</span><div class="nm"><b>${def.t}</b><div class="lbar"><i style="width:${(p * 100).toFixed(0)}%"></i></div><small>${Math.floor(m.got)}/${def.n} · รางวัล ${def.m}💰 +💕</small></div>${m.c ? '<button disabled>✅</button>' : `<button data-dly="${k}" ${m.got >= def.n ? "" : "disabled"}>รับ</button>`}</div>`;
        })
        .join(""),
      allOk = D.list.every((m) => m.c),
      cal = CCS_STREAK.map((m, k) => `<div class="sday${k < si || (k === si && S.c === today) ? " got" : ""}${k === si ? " now" : ""}"><small>วัน ${k + 1}</small><b><img class="dlyic" src="ui/${k === 6 ? "dly_streak" : "dly_checkin"}.webp" alt="${k === 6 ? "🎁" : "💰"}"></b><small>${m}</small></div>`).join("");
    Gi(
      "📅 ภารกิจรายวัน",
      `<p class="note">เปลี่ยนใหม่ทุกวัน (ตามวันจริง) · ทำครบ 3 อย่างรับโบนัส 100💰</p>${rows}
      <button class="bigbtn" data-dly="all" ${allOk && !D.all ? "" : "disabled"}><img class="dlybtn" src="ui/dly_bonus.webp" alt=""> ${D.all ? "✅ รับโบนัสวันนี้แล้ว" : "รับโบนัสทำครบ 3 อย่าง +100💰"}</button>
      <h4 class="qh"><img class="dlyh" src="ui/dly_streak.webp" alt="🗓️"> เข้าเล่นต่อเนื่อง ${S.n} วัน</h4><div class="scal">${cal}</div>
      <button class="bigbtn" data-stk ${S.c === today ? "disabled" : ""}>${S.c === today ? "✅ รับรางวัลเข้าเล่นวันนี้แล้ว" : `🎁 รับรางวัลวันที่ ${si + 1} (${CCS_STREAK[si]}💰)`}</button>
      <p class="note">ขาดไปวันเดียวนับใหม่ที่วันที่ 1 · วันที่ 7 ได้ 500💰 + ความผูกพัน</p>`,
    );
    document.querySelectorAll("[data-dly]").forEach((e) => e.addEventListener("click", () => (ccsDailyClaim(e.dataset.dly === "all" ? "all" : +e.dataset.dly), ccsDailyPanel())));
    document.querySelector("[data-stk]")?.addEventListener("click", () => (ccsStreakClaim(), ccsDailyPanel()));
  }
  // ---------- นิสัย: น้ำหนักท่าตอนว่าง ----------
  function ccsCompTrait(t) {
    let k = Object.keys(CCS_PERS), key = t?.sale?.key ?? t?.key ?? "";
    return k[ccsHash(key + ":" + (Pr?.indexOf?.(t) ?? 0)) % k.length];
  }
  function ccsPersIdle(rig, base, main) {
    let tr = main ? ccsLife().pers : null;
    if (!main && typeof Pr != "undefined") {
      let t = Pr.find((q) => q.rig === rig);
      tr = t ? (t.trait ??= ccsCompTrait(t)) : null;
    }
    if (!tr || !CCS_PERS[tr]) return base;
    let key = tr + (main ? "m" : "x") + base.length;
    return (ccsPersCache[key] ??= base.map((e) => [e[0], e[1] * (CCS_PERS[tr].w[e[0]] ?? 1), e[2] * (tr === "sleepy" && e[0] === "lie" ? 1.4 : 1), e[3] * (tr === "sleepy" && e[0] === "lie" ? 1.4 : 1)]));
  }
  // ---------- 💕 แผงความผูกพัน + นิสัย ----------
  function ccsBondPanel(pick) {
    let L = ccsLife(), b = L.bond, lv = ccsBondLv(), nx = CCS_BOND[lv + 1], P = ccsPers(),
      pr = nx ? (b - CCS_BOND[lv][0]) / (nx[0] - CCS_BOND[lv][0]) : 1,
      today = L.bt?.d === ccsDayKey() ? L.bt.n : 0;
    if (pick) {
      let cost = L.persPick ? 300 : 0;
      Gi(
        "🧬 เลือกนิสัยของน้อง",
        `<p class="note">${cost ? `เปลี่ยนนิสัยครั้งละ ${cost}💰` : "เลือกครั้งแรกฟรี!"} · นิสัยมีผลกับท่าตอนว่าง สิ่งที่ชอบ และโบนัส</p>${Object.entries(CCS_PERS)
          .map(([k, p]) => `<div class="row lrow${k === L.pers ? " done" : ""}"><span class="ic">${p.ic}</span><div class="nm"><b>${p.n}</b><small>${p.d}<br>⭐ ${p.fx}</small></div><button data-pers="${k}" ${k === L.pers ? "disabled" : ""}>${k === L.pers ? "ตอนนี้" : "เลือก"}</button></div>`)
          .join("")}<button class="bigbtn" data-bback>⬅ กลับ</button>`,
      );
      document.querySelectorAll("[data-pers]").forEach((e) =>
        e.addEventListener("click", () => {
          if (cost && z.money < cost) return void (De(`เงินไม่พอ ต้องใช้ ${cost}💰`, 1800), ke("nope"));
          ((z.money -= cost), Ei(), (L.pers = e.dataset.pers), (L.persPick = 1), (ccsPersCache = {}), ke("heart"), _t(z));
          let p = CCS_PERS[L.pers];
          (rt(`${p.ic} นิสัย${p.n}`, Le[0].pos.clone().setY(1.9), "big"), ccsActPose(L.pers === "sleepy" ? "yawn" : L.pers === "playful" ? "bow" : L.pers === "foodie" ? "beg" : L.pers === "curious" ? "sniff" : "happy", 2.6), ccsBondPanel());
        }),
      );
      document.querySelector("[data-bback]")?.addEventListener("click", () => ccsBondPanel());
      return;
    }
    let unl = [
        [1, "🎓 บทเรียน 👋 โบกมือ"],
        [2, "🎓 บทเรียน 🧍 ยืนสองขา · 🤗 น้องเดินมาอ้อนเองตอนว่าง"],
        [3, "🎓 บทเรียน 💃 เต้นรำ · 🎁 คาบของขวัญมาให้วันละครั้ง"],
        [4, "🎓 บทเรียน 🌀 หมุนตัว"],
        [5, "🖼 กรอบรูปหัวใจทอง + 1000💰"],
      ],
      comps = (typeof Pr != "undefined" ? Pr : []).map((t) => {
        let p = CCS_PERS[(t.trait ??= ccsCompTrait(t))];
        return `<span class="ptag">${t.sale?.icon ?? "🐶"} ${t.sale?.name ?? "เพื่อน"} · ${p.ic} ${p.n}</span>`;
      });
    Gi(
      "💕 ความผูกพัน & นิสัย",
      `<div class="bondhd"><b>💕 ระดับ ${lv} · ${CCS_BOND[lv][1]}</b><div class="lbar big"><i style="width:${(pr * 100).toFixed(0)}%"></i></div><small>${Math.floor(b)}${nx ? ` / ${nx[0]} → "${nx[1]}"` : " · สูงสุดแล้ว 💖"} · วันนี้ได้ ${Math.floor(today)}/${CCS_BOND_CAP}</small></div>
      <div class="row lrow"><span class="ic">${P.ic}</span><div class="nm"><b>นิสัย${P.n}</b><small>${P.d}<br>⭐ ${P.fx}</small></div><button data-bpick>${L.persPick ? "เปลี่ยน" : "เลือกเอง"}</button></div>
      <h4 class="qh">🔓 สิ่งที่ปลดล็อก</h4>${unl.map(([l, t]) => `<p class="${lv >= l ? "uok" : "ulk"}">${lv >= l ? "✅" : "🔒"} ระดับ ${l}: ${t}</p>`).join("")}
      ${comps.length ? `<h4 class="qh">🐾 นิสัยเพื่อน ๆ</h4><p>${comps.join(" ")}</p>` : ""}
      <p class="note">เพิ่มความผูกพัน: ลูบหัวเพื่อน 🤗 เล่นไล่จับ 🏃 ให้ขนม 🥐 ฝึกท่า 🎓 ถ่ายรูป 📷 ฟุตบอล ⚽ อาบน้ำ 🛁 ทำงาน 💼 เก็บของหายาก 🐚 (วันละไม่เกิน ${CCS_BOND_CAP})</p>`,
    );
    document.querySelector("[data-bpick]")?.addEventListener("click", () => ccsBondPanel(1));
  }
  // ---------- 🎓 สอนท่า ----------
  function ccsTeachPanel() {
    let L = ccsLife(), lv = ccsBondLv();
    Gi(
      "🎓 สอนท่าใหม่",
      `<p class="note">ดูน้องดี ๆ พอน้องทำท่าถูก กดปุ่ม 🍪 "ให้ขนม" ตอนแถบเป็นสีเขียว · 5 รอบ ถูก 3 รอบ = เลื่อนขั้น · ขั้นสูงจังหวะจะสั้นลง</p>${CCS_TRICKS.map((t) => {
        let m = L.tricks[t.id] ?? 0, lock = lv < t.lv;
        return `<div class="row lrow${m >= 3 ? " done" : ""}"><span class="ic"><img class="shoppic" src="ui/trick_${t.id}.webp" alt="${t.ic}"></span><div class="nm"><b>${t.n} ${"⭐".repeat(m)}${"☆".repeat(3 - m)}</b><small>${lock ? `🔒 ต้องความผูกพันระดับ ${t.lv} (${CCS_BOND[t.lv][1]})` : `${CCS_TRICK_LV[m]}${m ? " · สั่งได้ที่ 🐾 สั่งน้อง" : ""}`}</small></div><button data-les="${t.id}" ${lock || m >= 3 ? "disabled" : ""}>${m >= 3 ? "✅" : m ? "ฝึกต่อ" : "เริ่มสอน"}</button></div>`;
      }).join("")}<p class="note">ท่าที่สอนแล้วโชว์ให้ชาวเมืองดูได้ทิป · ยิ่งเชี่ยวชาญทิปยิ่งเยอะ</p>`,
    );
    document.querySelectorAll("[data-les]").forEach((e) => e.addEventListener("click", () => ccsLesStart(e.dataset.les)));
  }
  function ccsLesBusy() {
    return !!(ccsLes || ccsStudio || (typeof ccsSoc != "undefined" && ccsSoc) || Se || j.sleeping || (typeof ccsBath != "undefined" && ccsBath) || (typeof ccsRide != "undefined" && ccsRide) || (typeof ccsHold != "undefined" && ccsHold));
  }
  function ccsLesStart(id) {
    let T = CCS_TRICKS.find((t) => t.id === id), L = ccsLife();
    if (!T || ccsBondLv() < T.lv || (L.tricks[id] ?? 0) >= 3) return;
    if (ccsLesBusy()) return void De("🎓 ไปที่โล่ง ๆ ข้างนอก วางของที่คาบก่อน แล้วค่อยเริ่มสอนนะ", 2400);
    qs();
    let m = L.tricks[id] ?? 0;
    ccsLes = { T, m, round: 0, ok: 0, ph: "wait", t: 0, wt: 1.6, win: [1.15, 0.9, 0.7][m], w0: 0.45, res: "" };
    ccsLesBar(1);
    ccsActPose("sit", 30);
    (ke("pop"), De(`🎓 บทเรียน ${T.ic} ${T.n} ขั้น ${m + 1} · รอให้น้องทำท่า แล้วกด 🍪 ตอนแถบเขียว!`, 3200));
  }
  function ccsLesBar(on) {
    let e = document.getElementById("ccsLes");
    if (!on) return void e?.remove();
    if (!e) {
      e = document.createElement("div");
      e.id = "ccsLes";
      e.innerHTML = '<div class="lt"></div><div class="lb"><i class="lz"></i><i class="lm"></i></div>';
      document.body.appendChild(e);
    }
    return e;
  }
  function ccsLesTick(dt) {
    let S = ccsLes;
    if (!S) return;
    S.t += dt;
    let d = Le[0], e = ccsLesBar(1), T = S.T,
      dur = S.w0 + S.win + 0.5,
      lt = e.querySelector(".lt"), lz = e.querySelector(".lz"), lm = e.querySelector(".lm");
    if (S.ph === "wait" && S.t > S.wt) ((S.ph = "do"), (S.t = 0), (S.pressed = 0), ccsActPose(T.pose, dur + 0.6), T.spin && (ccsSpinT = 1.1));
    else if (S.ph === "do" && S.t > dur) S.pressed || ccsLesRes(0, "ช้าไป! น้องทำท่าแล้วนะ");
    else if (S.ph === "res" && S.t > 1.4) {
      if (S.round >= 5) return ccsLesEnd();
      ((S.ph = "wait"), (S.t = 0), (S.mark = undefined), (S.res = ""), (S.wt = 0.9 + Math.random() * 1.9), ccsActPose("sit", 30));
    }
    // แถบจังหวะ: ช่วงรอ = เทา · ช่วงน้องทำท่า = แถบเขียวคือจังหวะที่ถูก
    let at = S.ph === "wait" ? S.t : S.ph === "do" ? S.wt + S.t : 0;
    ((lz.style.left = `${((S.wt + S.w0) / (S.wt + dur)) * 100}%`), (lz.style.width = `${(S.win / (S.wt + dur)) * 100}%`));
    ((lm.style.left = `${Math.min(100, ((S.ph === "res" ? S.mark ?? 0 : at) / (S.wt + dur)) * 100)}%`), e.classList.toggle("go", S.ph === "do" && S.t > S.w0 && S.t < S.w0 + S.win));
    let dots = "";
    for (let k = 0; k < 5; k++) dots += k < S.round ? (S.hist?.[k] ? "🟢" : "🔴") : "⚪";
    lt.textContent = `${T.ic} ${T.n} · ${dots}${S.res ? ` · ${S.res}` : ""}`;
    d && (d.spd = 0);
  }
  function ccsLesPress() {
    let S = ccsLes;
    if (!S || S.ph === "res") return;
    S.mark = S.ph === "wait" ? S.t : S.wt + S.t;
    if (S.ph === "wait") return ccsLesRes(0, "เร็วไป! น้องยังไม่ได้ทำท่า");
    S.pressed = 1;
    S.t >= S.w0 && S.t <= S.w0 + S.win ? ccsLesRes(1, "เยี่ยม! 🍪") : ccsLesRes(0, S.t < S.w0 ? "เร็วไปนิด" : "ช้าไปนิด");
  }
  function ccsLesRes(ok, msg) {
    let S = ccsLes, d = Le[0];
    S.mark ??= S.wt + S.t;
    ((S.hist ??= [])[S.round] = ok), S.round++, (S.ok += ok), (S.ph = "res"), (S.t = 0), (S.res = msg);
    ok ? (ke("coin"), rt("🍪 ถูกต้อง!", d.pos.clone().setY(1.5), "cool"), ccsActPose("happy", 1.3), ccsDogSay?.("chomp")) : (ke("nope"), rt(`❌ ${msg}`, d.pos.clone().setY(1.5), "cool"), ccsActPose("tilt", 1.3));
  }
  function ccsLesEnd() {
    let S = ccsLes, L = ccsLife(), T = S.T;
    ((ccsLes = null), ccsLesBar(0));
    if (S.ok >= 3) {
      let m = (L.tricks[T.id] = Math.min(3, (L.tricks[T.id] ?? 0) + 1));
      (ke("heart"), ccsSparkle(Le[0].pos, 16), Rs(15 + m * 5, Le[0]), (z.money += 20 * m), Ei());
      De(`🎓 ${T.ic} ${T.n} ${CCS_TRICK_LV[m]}! (${S.ok}/5) ${m === 1 ? "· สั่งท่านี้ได้ที่ 🐾 สั่งน้อง" : m === 3 ? "· เชี่ยวชาญแล้ว ทิปเพิ่มเป็น 2 เท่า" : ""} +${20 * m}💰`, 3600);
      ccsActPose(T.pose, T.dur);
      T.spin && (ccsSpinT = 1.1);
    } else (ke("pop"), De(`🎓 ได้ ${S.ok}/5 รอบ ยังไม่ผ่าน ลองใหม่อีกครั้งนะ (ต้องได้ 3)`, 2800), ccsActPose("lie", 3));
    ccsDailyEv("lesson");
    _t(z);
  }
  // ---------- ท่าพิเศษในเมนูสั่งน้อง ----------
  function ccsTrickHtml() {
    const L=ccsLife();
    return CCS_TRICKS.map(t=>{
      const level=L.tricks[t.id]??0,ok=WA===true||level>0;
      const hint=level?CCS_TRICK_LV[level]:ok?"แอดมิน · สั่งได้ทันที":"🔒 สอนที่เมนูฝึกท่าพิเศษ · ผูกพัน "+t.lv;
      return `<div class="row"><div class="ic"><img class="shoppic" src="ui/trick_${t.id}.webp" alt="${t.ic}"></div><div class="nm"><b>${t.n} ${"⭐".repeat(level)}</b><small>${hint}</small></div><button class="buy" data-trick="${t.id}" ${ok?"":"disabled"}>สั่ง!</button></div>`;
    }).join("");
  }
  function ccsTrickWire() {
    document.querySelectorAll("[data-trick]").forEach((e) => e.addEventListener("click", () => ccsDoTrick(e.dataset.trick)));
  }
  function ccsDoTrick(id) {
    let T = CCS_TRICKS.find((t) => t.id === id), L = ccsLife(), m = L.tricks[id] ?? 0, d = Le[0];
    if (!T || (!m && WA!==true) || !d || j.sleeping) return;
    d.rig.restCmd343=null;
    (qs(), ccsActPose(T.pose, T.dur), T.spin && (ccsSpinT = 1.1), rt(`${T.ic} ${T.n}!`, d.pos.clone().setY(1.6), "big"), ke("pop"), ccsDailyEv("trick"));
    let s = null, o = 4;
    for (let r of y0) {
      let a = r.rig?.root?.position;
      if (!a) continue;
      let c = Math.hypot(a.x - d.pos.x, a.z - d.pos.z);
      c < o && ((o = c), (s = r));
    }
    if (!s) return;
    let tips = z.tips ?? (z.tips = {}), key = "t" + y0.indexOf(s) + ":" + id + ":" + z.day;
    if (tips[key]) return void Ln(s.rig.root.position, `${T.n}เก่งมาก! 😊`);
    tips[key] = 1;
    let c = Math.round((12 + 8 * T.lv) * (m >= 3 ? 2 : m >= 2 ? 1.4 : 1) * (ccsSetOn("jester") ? 2 : 1));
    ((z.money += c), Ei(), Ai("tip"), rt(`❤️ +${c}💰`, s.rig.root.position.clone(), "big"), ke("coin"), Ln(s.rig.root.position, `ว้าว ${T.n}ได้ด้วย! เอาทิปไปเลย`), _t(z));
  }
  // ---------- 🤗 น้องเดินมาอ้อนเอง (ระดับ 2+) ----------
  function ccsLifeMove(n, s, o) {
    if (n !== Le[0]) return null;
    if (ccsStudio) return [0, 0];
    let moving = Math.hypot(s, o) > 0.15;
    if (moving) {
      ccsIdleT = 0;
      if (ccsLes) return void (ccsLes && (ccsLesBar(0), (ccsLes = null), De("🎓 หยุดบทเรียนแล้ว (ขยับตัว)", 1600)));
      ccsCome && ((ccsCome = null), (ccsComeReady = 0));
      return null;
    }
    if (ccsLes) return [0, 0];
    let C = ccsCome;
    if (!C || C.ph !== "go") return null;
    let dx = C.x - n.pos.x, dz = C.z - n.pos.z, L = Math.hypot(dx, dz);
    if (L < 0.25 || C.t > 3) {
      C.ph = "pose";
      return [0, 0];
    }
    ((dx /= L), (dz /= L));
    let yw = j.yaw ?? 0, k = 0.42;
    return [(dx * Math.cos(yw) - dz * Math.sin(yw)) * k, -(-dx * Math.sin(yw) - dz * Math.cos(yw)) * k];
  }
  function ccsComeTick(dt) {
    let d = Le[0], P = ccsPers(), lv = ccsBondLv();
    ccsComeReady > 0 && (ccsComeReady -= dt);
    ccsComeCD > 0 && (ccsComeCD -= dt);
    let busy = !j.started || j.sleeping || (Se && !(typeof ccsAtHome == "function" && ccsAtHome())) || ccsLesBusy() || (j.wade ?? 0) > 0.1 || (typeof ccsPat != "undefined" && ccsPat) || (typeof ccsPlay != "undefined" && ccsPlay) || (typeof Ot != "undefined" && Ot) || document.getElementById("panel")?.classList.contains("on") || (d.spd ?? 0) > 0.3;
    if (busy && !ccsCome) return void (ccsIdleT = (d.spd ?? 0) > 0.3 ? 0 : ccsIdleT);
    ccsIdleT += dt;
    let C = ccsCome;
    if (!C) {
      if (lv < 2 || ccsComeCD > 0 || ccsIdleT < (ccsLife().pers === "cuddly" ? 14 : 24)) return;
      let cx = Lt.position.x - d.pos.x, cz = Lt.position.z - d.pos.z, q = Math.hypot(cx, cz) || 1;
      ((cx /= q), (cz /= q));
      let go = Math.min(1.8, Math.max(0, q - 1.6)), tx = d.pos.x + cx * go, tz = d.pos.z + cz * go;
      typeof ccsFree == "function" && !ccsFree(tx, tz, 0.3) && ((tx = d.pos.x), (tz = d.pos.z));
      ccsCome = { ph: "go", t: 0, x: tx, z: tz };
      return;
    }
    C.t += dt;
    if (C.ph === "pose") {
      if ((d.spd ?? 0) > 0.12 && C.t < 5) return;   // รอให้หยุดนิ่งก่อนค่อยโพส (ไม่งั้นท่าถูกรีเซ็ตเพราะยังเดินอยู่)
      C.ph = "wait";
      let yw = Math.atan2(Lt.position.x - d.pos.x, Lt.position.z - d.pos.z);
      ((d.dir = yw), (d.rig.yaw = yw));
      const choices=["beg","happy","tilt","sit","sitrest"].filter(autoAllowed345);
      const p=choices[Math.floor(Math.random()*choices.length)];
      (ccsActPose(p, 4.5, "sit", 6), think346(Math.random()<.5?"💕":"🥰"), ccsDogSay?.("happy"));
      ccsComeReady = 9;
      C.t = 0;
      return;
    }
    if (C.ph === "wait") {
      let yw = Math.atan2(Lt.position.x - d.pos.x, Lt.position.z - d.pos.z);
      d.dir = yw;
      C.t > 9 && ((ccsCome = null), (ccsComeCD = 45), (ccsIdleT = 0));
    }
  }
  // ---------- ทุกเฟรม ----------
  function ccsV217Tick(dt, time) {
    if (!j.started || !Le[0]) return;
    let L = ccsLife(), d = Le[0];
    (ccsLifeAcc.ds -= dt) < 0 && ((ccsLifeAcc.ds = 5), ccsDailyRoll());
    // ล็อกอินวันใหม่ → เปิดแผงรางวัลให้ (ครั้งเดียวต่อวัน ตอนไม่มีหน้าต่างอื่นเปิดอยู่)
    if (ccsLifeAcc.streakNew && (ccsLifeAcc.snT = (ccsLifeAcc.snT ?? 0) + dt) > 3.5 && !document.getElementById("panel")?.classList.contains("on") && !ccsLesBusy() && !/[?&]nopop/.test(location.search)) ((ccsLifeAcc.streakNew = 0), L.streak?.c !== ccsDayKey() && ccsDailyPanel());
    // เดิน / ว่ายน้ำ
    if (!Se && (d.spd ?? 0) > 0.3) {
      let m = d.spd * dt;
      (j.wade ?? 0) > 0.15 ? (ccsLifeAcc.swim += dt) : (ccsLifeAcc.walk += m);
      ccsLifeAcc.walk >= 10 && (ccsDailyEv("walk", Math.floor(ccsLifeAcc.walk)), (ccsLifeAcc.walk %= 1));
      ccsLifeAcc.swim >= 1 && (ccsDailyEv("swim", Math.floor(ccsLifeAcc.swim)), (ccsLifeAcc.swim %= 1));
    }
    j.sleeping && !ccsLifeAcc.sleep && ccsDailyEv("sleep");
    ccsLifeAcc.sleep = !!j.sleeping;
    // ขี้เซา: หมอบนิ่ง ๆ ได้พลังคืนช้า ๆ
    L.pers === "sleepy" && !j.sleeping && (d.spd ?? 0) < 0.1 && (gp(d.rig) === "lie" || gp(d.rig) === "chin") && (z.energy = Math.min(100, (z.energy ?? 0) + dt * 0.25));
    // หมุนตัว
    if (ccsSpinT > 0) {
      let a = Math.min(ccsSpinT, dt);
      ((ccsSpinT -= dt), (d.dir += (a * Math.PI * 2) / 1.1), (d.rig.yaw = d.dir));
    }
    ccsLesTick(dt);
    ccsComeTick(dt);
    ccsStudioTick(dt);
    // พูดตามนิสัยตอนว่าง
    if ((d.spd ?? 0) < 0.1 && !ccsLes && !j.sleeping && (ccsLifeAcc.say -= dt) < 0) {
      ccsLifeAcc.say = 50 + Math.random() * 40;
      let P = ccsPers();
      if(!thought346)think346(({"⚡":"🤪","🍖":"🤤","🔍":"🤔"})[P.ic]||P.ic);
    }
    // ระดับ 3+: คาบของขวัญมาให้วันละครั้ง
    if (ccsBondLv() >= 3 && L.gift !== ccsDayKey() && !Se && (ccsLifeAcc.gift += dt) > 70 && (d.spd ?? 0) < 0.1 && !ccsLesBusy()) {
      L.gift = ccsDayKey();
      let m = 30 + Math.floor(Math.random() * 50) + ccsBondLv() * 10;
      ((z.money += m), Ei(), ke("heart"), ccsActPose("happy", 2.4), ccsSparkle(d.pos, 12), rt(`🎁 น้องคาบของขวัญมาให้! +${m}💰`, d.pos.clone().setY(1.7), "big"), De(`🎁 ${pl?.[0]?.name ?? "น้อง"}คาบของขวัญมาให้ ได้ ${m}💰 (ความผูกพันระดับ ${ccsBondLv()})`, 3000), _t(z));
    }
  }
  // ---------- ปุ่มเหลือง (ระดับสูงสุด: บทเรียน/สตูดิโอ/น้องมาอ้อน) ----------
  function ccsLifeActTop(d) {
    if (typeof ccsSocAct == "function" && ccsSocAct()) return !0;   // ฟุตบอล 2v2
    if (ccsLes) return (nt(`🍪 ให้ขนม! (รอบ ${Math.min(5, ccsLes.round + 1)}/5)`, ccsLesPress), !0);
    if (ccsStudio) return (nt("", null), !0);
    if (ccsComeReady > 0 && ccsCome)
      return (
        nt("🤗 ลูบหัวน้องที่มาอ้อน", () => {
          let dd = Le[0];
          ((ccsComeReady = 0), (ccsCome = null), (ccsComeCD = 40), (ccsIdleT = 0), ccsActPose("happy", 2.6), ke("heart"), ccsSparkle(dd.pos, 10), rt("💕 ชอบมาก!", dd.pos.clone().setY(1.5), "big"), ccsDailyEv("come"));
        }),
        !0
      );
    return !1;
  }
  // ---------- 🧩 ชุดเซ็ตใหม่ (มีผลจริง) ----------
  typeof ccsSets != "undefined" &&
    (ccsSets.push(
      { id: "striker", ic: "⚽", n: "ชุดนักเตะ", need: ["dw:tee_red", "dw:kick_red"], st: { speed: 2, stam: 1 }, d: "วิ่งเร็วขึ้น 8% · ฟุตบอลชายหาดเตะแรงขึ้น 30%" },
      { id: "beach", ic: "🏖️", n: "ชุดเที่ยวทะเล", need: ["dw:dots_blue", "dw:kick_sandal"], st: { heat: 2, luck: 1 }, d: "ว่ายน้ำเร็วขึ้น 25% · นกนางนวลไม่กล้าแย่งขนม" },
      { id: "dino", ic: "🦖", n: "ชุดไดโนน้อย", need: ["dw:folk_dino", "dw:kick_frog"], st: { charm: 2, nose: 1 }, d: "สัตว์ในเมืองชอบมาก ของฝากจากสัตว์ ×2 · เต่าทะเลเดินตาม" },
      { id: "bee", ic: "🐝", n: "ชุดผึ้งน้อย", need: ["dw:folk_bee", "dw:shoe_yellow"], st: { luck: 2, nose: 1 }, d: "เจอของหายากบ่อยขึ้น 2 เท่า" },
      { id: "heart", ic: "🎀", n: "ชุดคู่หูหัวใจ", need: ["dw:dots_pink", "dw:shoe_pink", "dw:col_pink"], st: { charm: 3 }, d: "ได้ความผูกพัน ×1.5" },
      { id: "winter", ic: "🧥", n: "ชุดฤดูหนาว", need: ["dw:folk_puffer", "dw:kick_work"], st: { stam: 2, heat: 1 }, d: "รางวัลเทศกาลและภารกิจเทศกาล ×1.5" },
    ),
    ccsSets.forEach((s) => s.id === "sailor" && !/ว่ายน้ำ/.test(s.d) && (s.d += " · ว่ายน้ำเร็วขึ้น 20%")));
  function ccsLifeSpd() {
    let m = 1, sw = (j.wade ?? 0) > 0.15;
    ccsSetOn("striker") && !sw && (m *= 1.08);
    ccsLife().pers === "playful" && !sw && (m *= 1.05);
    sw && ccsSetOn("beach") && (m *= 1.25);
    sw && ccsSetOn("sailor") && (m *= 1.2);
    return m;
  }
  // ---------- 📷 สตูดิโอถ่ายรูป ----------
  var CCS_POSES = [
      ["sit", "🐕 นั่ง"],
      ["happy", "😄 ยิ้มกว้าง"],
      ["beg", "🙏 ขอ"],
      ["tilt", "🤔 เอียงคอ"],
      ["bow", "🙇 โค้ง"],
      ["lie", "🛌 หมอบ"],
      ["chin", "😪 คางเกย"],
      ["bellyup", "🙃 นอนหงาย"],
      ["howl", "🐺 หอน"],
    ],
    CCS_BACKS = [
      { id: "none", ic: "🏞️", n: "วิวจริง" },
      { id: "pink", ic: "💗", n: "หัวใจชมพู", g: ["#ffe0ee", "#ff9cc8"], deco: "💗" },
      { id: "sky", ic: "☁️", n: "ฟ้าใส", g: ["#d9f1ff", "#79bfff"], deco: "☁️" },
      { id: "sunset", ic: "🌅", n: "อาทิตย์ตก", g: ["#ffd27a", "#ff7a7f", "#7b4fb6"], deco: "" },
      { id: "night", ic: "🌌", n: "คืนดาวพราว", g: ["#2a2f7a", "#0f1236"], deco: "⭐" },
      { id: "white", ic: "⬜", n: "สตูดิโอขาว", g: ["#ffffff", "#e6e6ee"], deco: "" },
    ],
    CCS_FRAMES = [
      { id: "none", ic: "▫️", n: "ไม่มีกรอบ" },
      { id: "polaroid", ic: "📸", n: "โพลารอยด์" },
      { id: "hearts", ic: "💞", n: "หัวใจ" },
      { id: "stars", ic: "🌟", n: "ดวงดาว" },
      { id: "paw", ic: "🐾", n: "รอยเท้า" },
      { id: "gold", ic: "💛", n: "หัวใจทอง", bond: 5 },
    ],
    ccsStuSel = { p: "sit", b: "pink", f: "polaroid", fr: 1 };
  function ccsStudioOpts() {
    let L = ccsLife(), fest = typeof ccsFestList == "function" ? ccsFestList() : [],
      backs = [...CCS_BACKS], frames = CCS_FRAMES.filter((f) => !f.bond || ccsBondLv() >= f.bond),
      poses = [...CCS_POSES.filter(([key])=>autoAllowed345(key)), ...CCS_TRICKS.filter((t) => (WA===true||(L.tricks[t.id] ?? 0)>0) && !t.spin).map((t) => [t.pose, `${t.ic} ${t.n}`])];
    for (let F of fest) (F.now || L.fest[F.id]?.done) && (backs.push({ id: "f_" + F.id, ic: F.ic, n: F.n, g: F.g, deco: F.deco, fest: F.id }), frames.push({ id: "f_" + F.id, ic: F.ic, n: `กรอบ${F.n}`, fest: F.id, deco: F.deco }));
    return { poses, backs, frames };
  }
  function ccsStudioPanel() {
    if (ccsStudio) return;
    let O = ccsStudioOpts(), S = ccsStuSel,
      opt = (arr, key, k) => arr.map((a) => { let id = Array.isArray(a) ? a[0] : a.id, lb = Array.isArray(a) ? a[1] : `${a.ic} ${a.n}`; return `<button class="sopt${S[key] === id ? " on" : ""}" data-s${k}="${id}">${lb}</button>`; }).join(""),
      hasF = typeof Pr != "undefined" && Pr.some((t, n) => ccsCompMode(n) !== "h");
    O.poses.some((p) => p[0] === S.p) || (S.p = "sit");
    O.backs.some((b) => b.id === S.b) || (S.b = "pink");
    O.frames.some((f) => f.id === S.f) || (S.f = "polaroid");
    Gi(
      "📷 สตูดิโอถ่ายรูป",
      `<h4 class="qh">ท่าโพส</h4><div class="sopts">${opt(O.poses, "p", "p")}</div>
      <h4 class="qh">ฉากหลัง</h4><div class="sopts">${opt(O.backs, "b", "b")}</div>
      <h4 class="qh">กรอบรูป</h4><div class="sopts">${opt(O.frames, "f", "f")}</div>
      ${hasF ? `<label class="sfr"><input type="checkbox" data-sfr ${S.fr ? "checked" : ""}> 🐾 ถ่ายรวมกับเพื่อน ๆ</label>` : ""}
      <button class="bigbtn" data-sgo>📸 ถ่ายเลย! (นับ 3-2-1)</button>
      <p class="note">ฉากพิเศษ/กรอบเทศกาลมีเฉพาะช่วงเทศกาล (เก็บของเทศกาลครบ = ใช้ได้ตลอดไป) · กรอบหัวใจทองปลดล็อกที่ความผูกพันระดับ 5</p>`,
    );
    document.querySelectorAll("[data-sp]").forEach((e) => e.addEventListener("click", () => ((S.p = e.dataset.sp), ccsStudioPanel())));
    document.querySelectorAll("[data-sb]").forEach((e) => e.addEventListener("click", () => ((S.b = e.dataset.sb), ccsStudioPanel())));
    document.querySelectorAll("[data-sf]").forEach((e) => e.addEventListener("click", () => ((S.f = e.dataset.sf), ccsStudioPanel())));
    document.querySelector("[data-sfr]")?.addEventListener("change", (e) => (S.fr = e.target.checked ? 1 : 0));
    document.querySelector("[data-sgo]")?.addEventListener("click", ccsStudioStart);
  }
  function ccsBackTex(B) {
    let c = document.createElement("canvas");
    ((c.width = 512), (c.height = 384));
    let g = c.getContext("2d"), gr = g.createLinearGradient(0, 0, 0, 384);
    B.g.forEach((col, k) => gr.addColorStop(k / Math.max(1, B.g.length - 1), col));
    ((g.fillStyle = gr), g.fillRect(0, 0, 512, 384));
    if (B.id === "sunset") {
      let s = g.createRadialGradient(256, 250, 10, 256, 250, 120);
      (s.addColorStop(0, "rgba(255,250,200,1)"), s.addColorStop(1, "rgba(255,200,120,0)"), (g.fillStyle = s), g.fillRect(0, 0, 512, 384));
    }
    if (B.deco) {
      ((g.font = "34px Mitr,sans-serif"), (g.globalAlpha = 0.55), (g.textAlign = "center"));
      let r = ccsHash(B.id);
      for (let k = 0; k < 22; k++) ((r = Math.imul(r ^ (r >>> 13), 1274126177) >>> 0), g.fillText(B.deco, 20 + (r % 472), 30 + ((r >>> 9) % 330)));
      g.globalAlpha = 1;
    }
    let t = new ut(c);
    return ((t.colorSpace = Ye), t);
  }
  function ccsStudioStart() {
    if (ccsLesBusy() && !ccsStudio) {
      if (Se && !(typeof ccsAtHome == "function" && ccsAtHome())) return void De("📷 ออกไปถ่ายข้างนอกหรือในบ้านนะ", 2000);
      if (!Se) return void De("📷 ตอนนี้ยังถ่ายไม่ได้ (วางของ/จบกิจกรรมก่อน)", 2000);
    }
    qs();
    let d = Le[0], S = ccsStuSel, O = ccsStudioOpts(), B = O.backs.find((b) => b.id === S.b) ?? CCS_BACKS[0],
      cy = Math.atan2(Lt.position.x - d.pos.x, Lt.position.z - d.pos.z),
      sx = Math.sin(cy), sz = Math.cos(cy),
      st = { t: 0, cy, B, F: O.frames.find((f) => f.id === S.f) ?? CCS_FRAMES[0], pose: S.p, at: d.pos.clone(), back: null, friends: [], n: 3 };
    if (B.g) {
      let m = new R(new Te(11, 6.5), new be({ map: ccsBackTex(B), fog: !1, toneMapped: !1 }));
      (m.position.set(d.pos.x - sx * 2.2, j.gy + 2.6, d.pos.z - sz * 2.2), (m.rotation.y = cy), (m.renderOrder = -1), K.add(m), (st.back = m));
      let fl = new R(new Te(11, 7.5), new be({ color: new ae(B.g[B.g.length - 1]).lerp(new ae(0xffffff), 0.35), fog: !1, toneMapped: !1 }));
      (fl.rotation.x = -Math.PI / 2), (fl.rotation.z = cy), fl.position.set(d.pos.x + sx * 1.5, j.gy + 0.012, d.pos.z + sz * 1.5), K.add(fl), (st.floor = fl);
    }
    ((d.dir = cy), (d.rig.yaw = cy), (d.spd = 0));
    ccsActPose(S.p, 12);
    if (S.fr && typeof Pr != "undefined") {
      let k = 0;
      Pr.forEach((t, n) => {
        if (ccsCompMode(n) === "h" || k >= 4) return;
        let side = k % 2 ? -1 : 1, off = 0.85 + Math.floor(k / 2) * 0.7, back = 0.35 + Math.floor(k / 2) * 0.35;
        let px = d.pos.x + Math.cos(cy) * side * off - sx * back, pz = d.pos.z - Math.sin(cy) * side * off - sz * back;
        (t.pos.set(px, 0, pz), (t.fun = { k: "stay", t: 0, dur: 9, yw: cy }), ccsCompPose(t.rig, ["sit", "happy", "tilt", "beg"][k % 4], 9), st.friends.push(t));
        k++;
      });
    }
    ccsStudio = st;
    document.body.classList.add("studio");
    (ke("pop"), De("📷 ยิ้มหน่อย! 3…", 1000));
  }
  function ccsStudioTick(dt) {
    let S = ccsStudio;
    if (!S) return;
    S.t += dt;
    let d = Le[0];
    ((d.dir = S.cy), (d.rig.yaw = S.cy), (d.spd = 0), d.pos.copy(S.at));
    let n = 3 - Math.floor(S.t);
    n !== S.n && n > 0 && ((S.n = n), De(`📷 ยิ้มหน่อย! ${n}…`, 900), ke("pop"));
    S.t > 3.1 && !S.shot && ((S.shot = 1), (S.grab = 1));
    S.t > 14 && ccsStudioEnd();
  }
  function ccsStudioCam() {
    let S = ccsStudio;
    if (!S) return;
    let d = Le[0], h = (d.rig.height ?? 0.6) * (d.rig.root.scale.y || 1), lie = /lie|bellyup/.test(S.pose), dist = 2.35 + (S.friends.length ? 0.9 : 0) + h * 0.8;
    (Lt.position.set(S.at.x + Math.sin(S.cy) * dist, j.gy + (lie ? 0.75 : 0.95) + h * 0.3, S.at.z + Math.cos(S.cy) * dist), Lt.lookAt(S.at.x, j.gy + (lie ? 0.35 : 0.55) + h * 0.2, S.at.z));
  }
  // เรียกหลังวาดภาพในเฟรมเดียวกัน → ตัดภาพ 4:5 ใส่กรอบ ใส่ลายน้ำ
  function ccsStudioGrab() {
    let S = ccsStudio;
    if (!S?.grab) return !1;
    S.grab = 0;
    try {
      let src = dn.domElement, W = 1080, Hh = 1350, c = document.createElement("canvas");
      ((c.width = W), (c.height = Hh));
      let g = c.getContext("2d"), F = S.F,
        pad = F.id === "none" ? 0 : F.id === "polaroid" ? 54 : 64, bot = F.id === "polaroid" ? 230 : pad,
        iw = W - pad * 2, ih = Hh - pad - bot,
        sa = src.width / src.height, ta = iw / ih,
        cw = sa > ta ? src.height * ta : src.width, ch = sa > ta ? src.height : src.width / ta;
      let fill = { polaroid: "#fffdf7", hearts: "#ff8fbf", stars: "#20275e", paw: "#c98a4b", gold: "#e8b93a" }[F.id] ?? (F.fest ? "#ffffff" : "#000");
      ((g.fillStyle = fill), g.fillRect(0, 0, W, Hh));
      if (F.id === "gold") {
        let gr = g.createLinearGradient(0, 0, W, Hh);
        (gr.addColorStop(0, "#fff1b0"), gr.addColorStop(0.5, "#e0a920"), gr.addColorStop(1, "#fff3c4"), (g.fillStyle = gr), g.fillRect(0, 0, W, Hh));
      }
      if (F.fest) {
        let Fe = (typeof ccsFestList == "function" ? ccsFestList() : []).find((q) => q.id === F.fest);
        if (Fe) {
          let gr = g.createLinearGradient(0, 0, 0, Hh);
          (Fe.g.forEach((col, k) => gr.addColorStop(k / Math.max(1, Fe.g.length - 1), col)), (g.fillStyle = gr), g.fillRect(0, 0, W, Hh));
        }
      }
      g.drawImage(src, (src.width - cw) / 2, (src.height - ch) / 2, cw, ch, pad, pad, iw, ih);
      let deco = { hearts: "💗", stars: "⭐", paw: "🐾", gold: "💛" }[F.id] ?? F.deco;
      if (deco) {
        ((g.font = "50px Mitr,sans-serif"), (g.textAlign = "center"), (g.textBaseline = "middle"));
        for (let x = pad / 2; x < W; x += 92) (g.fillText(deco, x, pad / 2), g.fillText(deco, x, Hh - bot / 2 - (F.id === "polaroid" ? 0 : 0)));
        for (let y = pad / 2 + 92; y < Hh - bot; y += 92) (g.fillText(deco, pad / 2, y), g.fillText(deco, W - pad / 2, y));
      }
      if (F.id === "gold") ((g.lineWidth = 10), (g.strokeStyle = "#fff"), g.strokeRect(pad - 5, pad - 5, iw + 10, ih + 10));
      let nm = `${pl?.[0]?.name ?? "น้องเชา"}${S.friends.length ? ` & เพื่อน ๆ` : ""}`, dt = new Date().toLocaleDateString("th-TH", { day: "numeric", month: "short", year: "numeric" });
      g.textAlign = "center";
      if (F.id === "polaroid") ((g.fillStyle = "#3a2a1a"), (g.font = "bold 58px 'Mali','Sarabun',Mitr,sans-serif"), g.fillText(nm, W / 2, Hh - bot / 2 - 18), (g.font = "34px 'Mali','Sarabun',Mitr,sans-serif"), (g.fillStyle = "#8a6f55"), g.fillText(dt, W / 2, Hh - bot / 2 + 46));
      ((g.font = "bold 30px Mitr,sans-serif"), (g.textAlign = "right"), (g.fillStyle = "rgba(0,0,0,.35)"), g.fillText("🐾 ChowChowStory", W - pad - 16 + 2, Hh - bot - 18 + 2), (g.fillStyle = "#fff"), g.fillText("🐾 ChowChowStory", W - pad - 16, Hh - bot - 18));
      let url = c.toDataURL("image/jpeg", 0.9), sm = document.createElement("canvas");
      ((sm.width = 480), (sm.height = 600), sm.getContext("2d").drawImage(c, 0, 0, 480, 600));
      let r = ccsPhotos(), cap = `📷 สตูดิโอ · ${nm}`;
      r.unshift({ img: sm.toDataURL("image/jpeg", 0.75), cap, day: z.day, ts: Date.now() });
      for (; r.length > 36; ) r.pop();
      for (let a = 0; a < 5; a++)
        try {
          localStorage.setItem("ccs-photos", JSON.stringify(r));
          break;
        } catch {
          r.splice(-4);
        }
      (ke("shutter"), ccsFlash(), ccsDailyEv("photo"), typeof ccsDexOnSnap == "function" && ccsDexOnSnap());
      S.result = { url, c };
      setTimeout(() => ccsStudioResult(), 650);
    } catch (e) {
      (console.warn("studio", e), ccsStudioEnd());
    }
    return !0;
  }
  function ccsStudioResult() {
    let S = ccsStudio;
    if (!S?.result) return;
    let R0 = S.result;
    ccsStudioEnd();
    Gi(
      "📷 รูปจากสตูดิโอ",
      `<div class="stuimg"><img src="${R0.url}" alt="รูปน้องเชา"></div><p class="note">บันทึกลงอัลบั้มรูป 🖼️ แล้ว</p>
      <div class="offerBtns"><button data-sdl>⬇️ ดาวน์โหลด</button><button data-ssh>📤 แชร์</button><button data-sag>📷 ถ่ายอีก</button></div>`,
    );
    let name = `chowchow-studio-${Date.now()}.jpg`,
      dl = () => {
        let a = document.createElement("a");
        ((a.href = R0.url), (a.download = name), a.click());
      };
    document.querySelector("[data-sdl]")?.addEventListener("click", dl);
    document.querySelector("[data-sag]")?.addEventListener("click", () => ccsStudioPanel());
    document.querySelector("[data-ssh]")?.addEventListener("click", () =>
      R0.c.toBlob(async (b) => {
        try {
          let f = new File([b], name, { type: "image/jpeg" });
          if (navigator.canShare?.({ files: [f] })) return void (await navigator.share({ files: [f], title: "ChowChowStory", text: "น้องเชาของฉันในเมืองน้องเชา 🐾 chowchowstory.com" }));
          if (navigator.share) return void (await navigator.share({ title: "ChowChowStory", text: "มาเล่นเมืองน้องเชากัน 🐾", url: "https://chowchowstory.com/" }));
        } catch (e) {
          if (e?.name === "AbortError") return;
        }
        (dl(), De("📤 แชร์ตรงไม่ได้ในเบราว์เซอร์นี้ ดาวน์โหลดรูปไว้ให้แล้ว", 2400));
      }, "image/jpeg", 0.9),
    );
  }
  function ccsStudioEnd() {
    let S = ccsStudio;
    if (!S) return;
    ccsStudio = null;
    document.body.classList.remove("studio");
    S.back && (K.remove(S.back), S.back.material.map?.dispose(), S.back.geometry.dispose());
    S.floor && (K.remove(S.floor), S.floor.geometry.dispose());
    for (let t of S.friends) t.fun?.k === "stay" && (t.fun = null);
    ccsActPose("happy", 1.6);
  }
  // ---------- ปุ่มในเมนู ☰ ----------
  function ccsLifeWire() {
    let on = (id, f) => document.getElementById(id)?.addEventListener("click", f);
    on("bondBtn", () => ccsBondPanel());
    on("teachBtn", () => ccsTeachPanel());
    on("dailyBtn", () => ccsDailyPanel());
    on("studioBtn", () => ccsStudioPanel());
    on("rareBtn", () => typeof ccsRarePanel == "function" && ccsRarePanel());
    on("festBtn", () => typeof ccsFestPanel == "function" && ccsFestPanel());
  }
