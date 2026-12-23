  // ===== v272: สภาพอากาศรายวัน + พยากรณ์อากาศ =====
  // แต่ละวันมีประเภทอากาศ อุณหภูมิสูง/ต่ำ ตามฤดู (ร้อน/ฝน/หนาว) คำนวณแบบกำหนดแน่นอนจากเลขวัน → พยากรณ์ล่วงหน้าตรงกับที่เกิดจริง
  const CCS_WX = {
    sunny: { ic: "☀️", n: "แดดจ้า ฟ้าใส", o: 0, cl: .97, wind: .85, rain: !1, dT: 1.2 },
    partly: { ic: "🌤️", n: "มีเมฆบางส่วน", o: .07, cl: .86, wind: 1, rain: !1, dT: .4 },
    cloudy: { ic: "☁️", n: "เมฆมาก ฟ้าครึ้ม", o: .4, cl: .5, wind: 1.05, rain: !1, dT: -1.2 },
    rain: { ic: "🌧️", n: "ฝนตก", o: .5, cl: .34, wind: 1.2, rain: !0, peak: .5, dT: -2.6 },
    thunder: { ic: "⛈️", n: "พายุฝนฟ้าคะนอง", o: 1, cl: .25, wind: 1.6, rain: !0, peak: 1, dT: -3.4 },
    windy: { ic: "🌬️", n: "ลมแรง คลื่นสูง", o: .2, cl: .78, wind: 1.75, rain: !1, dT: -.8 },
  };
  // โอกาสของแต่ละแบบตามฤดู + ช่วงอุณหภูมิ (°C)
  const CCS_WX_SEASON = [
    { p: { sunny: .44, partly: .3, cloudy: .1, rain: .04, thunder: .07, windy: .05 }, hi: [33, 37], lo: [26, 28] },   // ร้อน
    { p: { sunny: .1, partly: .2, cloudy: .16, rain: .28, thunder: .2, windy: .06 }, hi: [29, 32], lo: [24, 26] },     // ฝน
    { p: { sunny: .42, partly: .3, cloudy: .1, rain: .04, thunder: .02, windy: .12 }, hi: [26, 30], lo: [16, 21] },    // หนาว
  ];
  function ccsWxHash(n, k) { const s = Math.sin(n * 127.1 + k * 311.7) * 43758.5453; return s - Math.floor(s); }
  // dayOffset: 0 = วันนี้, 1 = พรุ่งนี้ ...
  var ccsWxForce = null;   // v273: แอดมินบังคับอากาศวันนี้ { type, day }
  function ccsWxFor(dayOffset = 0) {
    let year = z.year ?? 1, season = z.season ?? 0, day = (z.day ?? 1) + dayOffset;
    while (day > PM) { day -= PM; season = (season + 1) % 3; season === 0 && year++; }
    const idx = (year * 3 + season) * PM + day, S = CCS_WX_SEASON[season];
    let r = ccsWxHash(idx, 1), type = "partly";
    for (const [k, v] of Object.entries(S.p)) { if ((r -= v) <= 0) { type = k; break; } }
    if (dayOffset === 0 && ccsWxForce && ccsWxForce.day === I0() && CCS_WX[ccsWxForce.type]) type = ccsWxForce.type;
    const w = CCS_WX[type];
    // บางวันในฤดูหนาวมีลมหนาวพัดลงมา (อุณหภูมิต่ำกว่าปกติ)
    const coldSnap = season === 2 && ccsWxHash(idx, 7) < .25 ? -3.5 : 0;
    const hi = Math.round(S.hi[0] + (S.hi[1] - S.hi[0]) * ccsWxHash(idx, 2) + w.dT + coldSnap * .6);
    const lo = Math.round(S.lo[0] + (S.lo[1] - S.lo[0]) * ccsWxHash(idx, 3) + Math.min(0, w.dT * .4) + coldSnap);
    const rainPct = w.rain ? Math.round(70 + 25 * ccsWxHash(idx, 4)) : type === "cloudy" ? Math.round(20 + 20 * ccsWxHash(idx, 4)) : Math.round(3 + 12 * ccsWxHash(idx, 4));
    return { type, ...w, hi, lo: Math.min(lo, hi - 4), rainPct, coldSnap: coldSnap < 0, season, day, seed: ccsWxHash(idx, 5) };
  }
  var ccsWxNow = null;
  function ccsWxToday() { return (ccsWxNow = ccsWxFor(0)); }
  // อุณหภูมิตอนนี้: ต่ำสุดราวตี 5 สูงสุดราวบ่าย 2 · ฝนที่ตกอยู่ทำให้เย็นลง
  function ccsTempNow() {
    const w = ccsWxNow ?? ccsWxToday(), t = j.time ?? .5;
    let k;
    if (t >= .21 && t <= .58) k = .5 - .5 * Math.cos(Math.PI * (t - .21) / .37);
    else { const u = (t > .58 ? t - .58 : t + .42) / .63; k = .5 + .5 * Math.cos(Math.PI * u); }
    return Math.round((w.lo + (w.hi - w.lo) * k - 3 * (co?.cur?.r ?? 0)) * 10) / 10;
  }
  // ใช้กับระบบเมฆ/ฝนเดิม (co) หลังจัดตารางวันใหม่
  function ccsWxApplyPlan(w) {
    if (!co?.plan) return;
    co.plan.light = w.rain ? 0 : w.o;
    co.plan.peak = w.rain ? w.peak : 1;
    // พายุฝนฟ้าคะนองมักเกิดช่วงบ่าย ฝนธรรมดาเกิดได้ทั้งวัน
    if (w.type === "thunder") { co.plan.t0 = .55 + w.seed * .15; co.plan.t1 = co.plan.t0 + .1 + w.seed * .06; }
  }
  // v278: ไอคอนอากาศ "ตอนนี้" — กลางคืนฟ้าใสแสดงดวงจันทร์ตามเฟสจริงแทนดวงอาทิตย์
  function ccsWxIcNow(w = ccsWxNow ?? ccsWxToday()) {
    if (ccsLiveWx) return ccsLiveWx;   // v279: อากาศสดตอนนี้ (ฝนกำลังตก/เมฆครึ้ม/รุ้ง)
    const t = j.time ?? .5, night = t < .23 || t > .77;
    if (night && (w.type === "sunny" || w.type === "partly")) return [..."🌑🌒🌓🌔🌕🌖🌗🌘"][Math.round(ccsMoonPhase() * 8) % 8];
    return w.ic;
  }
  function ccsWxRow(w, label) {
    const tag = w.coldSnap ? " · ❄️ ลมหนาว" : w.hi >= 35 ? " · 🥵 ร้อนจัด" : "";
    return `<div class="row"><span class="ic">${w.ic}</span><div><b>${label}</b><small>${w.n}${tag}</small></div><span class="hearts" style="color:#333;white-space:nowrap">🌡️ ${w.lo}–${w.hi}° · ☔ ${w.rainPct}%</span></div>`;
  }
  function ccsWxPanel() {
    const days = ["วันนี้", "พรุ่งนี้", "มะรืน", "อีก 3 วัน"];
    const rows = days.map((d, k) => ccsWxRow(ccsWxFor(k), d)).join("");
    const moon = typeof ccsMoonPhase == "function" ? ccsMoonPhaseName(ccsMoonPhase()) : "";
    Gi("พยากรณ์อากาศ 🌦️", `<p class="note" style="margin-top:0">ตอนนี้ ${ccsWxIcNow()} ${ccsTempNow()}°C · ${Us[z.season].icon} ${Us[z.season].name}</p>${rows}<p class="note">🌙 คืนนี้: ${moon}<br>ฝน/พายุทำให้คลื่นสูงขึ้น · วันลมแรงคลื่นกระแทกหินแรงกว่าปกติ</p>`);
  }
  // v273: ไอคอนอากาศ+อุณหภูมิเล็ก ๆ กลางบนจอ (แทนเข็มทิศ) · แตะเพื่อดูพยากรณ์
  var ccsWxEl = null, ccsWxT = 0;
  function ccsWxHud() {
    const now = performance.now();
    if (ccsWxEl && now - ccsWxT < 1000) return;
    ccsWxT = now;
    ccsAdminBtn();
    ccsWxEl ??= document.getElementById("wxIn");
    if (!ccsWxEl) return;
    if (!ccsWxEl.dataset.on) { const bear = document.querySelector("#needsCard .nbear"); bear && (bear.innerHTML = emoHTML("🐻")); }
    if (!ccsWxEl.dataset.on) { ccsWxEl.dataset.on = 1; ccsWxEl.title = "แตะเพื่อดูพยากรณ์อากาศ"; ccsWxEl.addEventListener("click", (e) => { e.stopPropagation(); ccsWxPanel(); }); }
    const w = ccsWxNow ?? ccsWxToday();
    const html = emoHTML(`· ${ccsWxIcNow(w)} ${Math.round(ccsTempNow())}°C`);
    ccsWxEl.dataset.h !== html && ((ccsWxEl.dataset.h = html), (ccsWxEl.innerHTML = html), ccsIcoDOM(ccsWxEl));
  }


  // ===== v273: แผงแอดมิน (เฉพาะเมื่อเปิดโหมดทดสอบ) — ปรับเวลา/อากาศ/ข้างขึ้นข้างแรม ไว้ทดสอบเกม =====
  var ccsTimeHold = !1;
  function ccsAdminWx(type) {
    if (type === "auto") ccsWxForce = null;
    else ccsWxForce = { type, day: I0() };
    const w = ccsWxToday();
    z.rainToday = w.rain;
    co.schedule(w.rain, w.seed);
    ccsWxApplyPlan(w);
    if (ccsWxForce && w.rain) { co.plan.t0 = j.time - .03; co.plan.t1 = Math.min(.99, j.time + .18); }
    ccsClarT = w.cl; ccsClar = w.cl * (w.rain ? .4 : 1);
    { const L = co.levels(j.time); Object.assign(co.cur, { o: L.o, r: L.r, rb: L.rb }); }   // เปลี่ยนทันที ไม่ต้องรอค่อย ๆ ครึ้ม
    ccsWxT = 0; ccsWxHud();
  }
  function ccsAdminPanel() {
    if (!WA) return;
    const hh = (t) => { const m = Math.round(((t + 1) % 1) * 1440) % 1440; return String(Math.floor(m / 60)).padStart(2, "0") + ":" + String(m % 60).padStart(2, "0"); };
    const cur = ccsWxNow ?? ccsWxToday(), mp = typeof window.__moonP === "number" ? window.__moonP : null;
    const btn = (attr, v, label, on) => `<button class="buy" ${attr}="${v}" style="margin:2px;${on ? "outline:3px solid #e0457b" : ""}">${label}</button>`;
    Gi("🛠️ แอดมิน", `<p class="note" style="margin-top:0">ใช้ทดสอบเกมเท่านั้น (เห็นเฉพาะเครื่องแอดมิน)</p>
      <section id="chowAdminFace"></section>
      <div class="row" style="display:block"><b>🕒 เวลา <span id="admT">${hh(j.time)}</span></b>
        <input id="admTime" type="range" min="0" max="1439" step="5" value="${Math.round(j.time * 1440) % 1440}" style="width:100%;margin:6px 0">
        <div>${[["05:45", .2396], ["07:00", .2917], ["12:00", .5], ["17:30", .7292], ["18:15", .7604], ["20:00", .8333], ["00:00", 0]].map(([l, v]) => btn("data-adt", v, l)).join("")}</div>
        <div>${btn("data-adh", 1, ccsTimeHold ? "▶️ ให้เวลาเดินต่อ" : "⏸️ หยุดเวลา", ccsTimeHold)}</div></div>
      <div class="row" style="display:block"><b>🌦️ อากาศวันนี้</b><div>${Object.entries(CCS_WX).map(([k, w]) => btn("data-adw", k, w.ic + " " + w.n.split(" ")[0], ccsWxForce && cur.type === k)).join("")}${btn("data-adw", "auto", "🔄 ตามพยากรณ์", !ccsWxForce)}</div></div>
      <div class="row" style="display:block"><b>🌙 ดวงจันทร์</b><div>${[["🌑 ดับ", 0], ["🌒 เสี้ยว", .13], ["🌓 ครึ่ง", .25], ["🌔 เกือบเต็ม", .38], ["🌕 เต็มดวง", .5], ["🌗 แรมครึ่ง", .75]].map(([l, v]) => btn("data-adm", v, l, mp === v)).join("")}${btn("data-adm", "auto", "🔄 ตามจริง", mp === null)}</div></div>`);
    chowPicker(document.getElementById("chowAdminFace"));
    ccsPadRefocus();
    const t = document.getElementById("admTime"), tl = document.getElementById("admT");
    t?.addEventListener("input", () => { j.time = +t.value / 1440; tl.textContent = hh(j.time); });
    document.querySelectorAll("[data-adt]").forEach((b) => b.addEventListener("click", () => { j.time = +b.dataset.adt; ccsAdminPanel(); }));
    document.querySelectorAll("[data-adh]").forEach((b) => b.addEventListener("click", () => { ccsTimeHold = !ccsTimeHold; ccsAdminPanel(); }));
    document.querySelectorAll("[data-adw]").forEach((b) => b.addEventListener("click", () => { ccsAdminWx(b.dataset.adw); ccsAdminPanel(); }));
    document.querySelectorAll("[data-adm]").forEach((b) => b.addEventListener("click", () => { b.dataset.adm === "auto" ? delete window.__moonP : (window.__moonP = +b.dataset.adm); ccsAdminPanel(); }));
  }
  function ccsAdminBtn() {
    if (!WA || document.getElementById("adminBtn")) return;
    const more = document.getElementById("more");
    if (!more) return;
    const b = document.createElement("button");
    b.className = "chip btn"; b.id = "adminBtn"; b.textContent = "🛠️ แอดมิน · ใบหน้า / เวลา / อากาศ";
    b.addEventListener("click", () => ccsAdminPanel());
    more.insertBefore(b, more.firstChild);
  }
  // ===== v277: หน้าน้องในวงแหวนแบบเรียลไทม์ — วาดตัวน้องจริง (เฉพาะหัว ไม่มีฉากหลัง) ลงจอทุกเฟรม ตรงช่องวงกลมของการ์ด =====
  // การ์ดเจาะรูวงกลม (mask) แล้ววาดน้องด้วยกล้องแยกที่เห็นเฉพาะเลเยอร์ 5 (ตัวน้อง + ไฟสตูดิโอ) จึงขยับตรงกับตัวจริงทุกเฟรม
  var ccsFaceP = { t: -1e9, cam: null, rect: null, card: null, el: null, lights: null, root: null, ok: !1 };
  const CCS_FACE_LAYER = 5;
  function ccsFacePortrait() {
    const now = performance.now(), P = ccsFaceP;
    if (now - P.t < 500) return;
    P.t = now;
    const d = Le?.[0], r = d?.rig;
    P.card ??= document.getElementById("needsCard");
    P.el ??= document.getElementById("nFace");
    if (!r?.root || !P.card || !P.el) return void (P.ok = !1);
    ccsFaceLights();
    // ทุกชิ้นของตัวน้อง (รวมหมวก/ชุดที่เพิ่งใส่) ให้กล้องหน้าน้องเห็นด้วย
    r.root.traverse((o) => o.layers.enable(CCS_FACE_LAYER));
    const cr = P.card.getBoundingClientRect(), fr = P.el.getBoundingClientRect(), cv = dn.domElement.getBoundingClientRect();
    const vis = j.started && P.card.style.display !== "none" && fr.width > 4 && !document.body.classList.contains("calm") && document.body.classList.contains("playing") && getComputedStyle(P.card).opacity > .5;
    P.ok = vis;
    if (!vis) return;
    P.rect = { x: fr.left - cv.left, y: cv.bottom - fr.bottom, w: fr.width, h: fr.height };
    const cx = fr.left + fr.width / 2 - cr.left, cy = fr.top + fr.height / 2 - cr.top, rad = fr.width / 2;
    const m = `radial-gradient(circle at ${cx.toFixed(1)}px ${cy.toFixed(1)}px, transparent ${(rad - .5).toFixed(1)}px, #000 ${(rad + .5).toFixed(1)}px)`;
    if (P.card.dataset.m !== m) { P.card.dataset.m = m; P.card.style.webkitMaskImage = P.card.style.maskImage = m; }
  }
  // v341: แยกการสร้างกล้อง/ไฟหน้าน้องออกมา ให้เตรียม shader ภาพหน้าร้านเรียกใช้ก่อนได้ (ccsWarmSnapProgs ใน 70)
  function ccsFaceLights() {
    const P = ccsFaceP;
    if (P.cam) return;
    P.cam = new Tn(28, 1, 0.05, 8);
    P.cam.layers.set(CCS_FACE_LAYER);
    const hemi = new Tc(16777215, 9070160, 1.5), key = new hr(16775388, 2.1), fill = new hr(13427967, .7);
    for (const l of [hemi, key, fill]) { l.layers.set(CCS_FACE_LAYER); K.add(l); }
    P.lights = { hemi, key, fill };
  }
  function ccsFaceRT() {
    if (ccsArc || ccsBzCover()) return;
    const P = ccsFaceP, d = Le?.[0], r = d?.rig, f = r?.slots?.face;
    if (!P.ok || !P.rect || !f) return;
    const sc = (r.root.scale.x || 0.8) / 0.8, yaw = r.yaw ?? 0;
    const fp = f.getWorldPosition(ccsFaceV1);
    const fwd = ccsFaceV2.set(Math.sin(yaw), 0, Math.cos(yaw)), side = ccsFaceV3.set(Math.cos(yaw), 0, -Math.sin(yaw));
    const tgt = fp.addScaledVector(fwd, -0.12 * sc); tgt.y += 0.1 * sc;
    P.cam.position.copy(tgt).addScaledVector(fwd, 1.05 * sc).addScaledVector(side, 0.24 * sc); P.cam.position.y += 0.1 * sc;
    P.cam.lookAt(tgt); P.cam.updateMatrixWorld();
    const L = P.lights;
    L.hemi.position.copy(P.cam.position).y += 2;
    L.key.position.copy(P.cam.position).addScaledVector(side, 1.2); L.key.position.y += 1.4; L.key.target.position.copy(tgt); L.key.target.updateMatrixWorld();
    L.fill.position.copy(P.cam.position).addScaledVector(side, -1.4); L.fill.target.position.copy(tgt); L.fill.target.updateMatrixWorld();
    const { x, y, w, h } = P.rect, cc = ccsFaceC, ca = dn.getClearAlpha(), au = dn.shadowMap.autoUpdate;
    dn.getClearColor(cc);
    dn.shadowMap.autoUpdate = !1;
    dn.setScissorTest(!0); dn.setScissor(x, y, w, h); dn.setViewport(x, y, w, h);
    dn.setClearColor(16443848, 1); dn.clear(!0, !0, !1);
    const bg = K.background, fog = K.fog; K.background = null; K.fog = null;
    // v341: กล้องหน้าน้องเห็นแค่เลเยอร์ CCS_FACE_LAYER (ตัวน้อง + ไฟ 3 ดวง) แต่เดิม three.js ยังไล่ทั้งเมือง ~13,000 ชิ้น
    //   และคำนวณตำแหน่งทุกชิ้นซ้ำอีกรอบทุกเฟรม (~8 ms) → ซ่อนกลุ่มบนสุดที่ไม่มีตัวน้องชั่วคราว + ใช้ตำแหน่งที่ภาพหลักเพิ่งคำนวณ
    //   ภาพเหมือนเดิมทุกพิกเซล (ของที่ซ่อนอยู่นอกเลเยอร์หน้าน้องอยู่แล้ว)
    let top = r.root;
    while (top.parent && top.parent !== K) top = top.parent;
    const hid = ccsFaceHid, kids = K.children, mau = K.matrixWorldAutoUpdate;
    for (let k = 0; k < kids.length; k++) {
      const c = kids[k];
      c.visible && c !== top && c !== L.hemi && c !== L.key && c !== L.fill && (hid.push(c), (c.visible = !1));
    }
    try {
      if (top.parent === K) {
        r.root.updateMatrixWorld();
        L.hemi.updateMatrixWorld(); L.key.updateMatrixWorld(); L.fill.updateMatrixWorld();
        K.matrixWorldAutoUpdate = !1;
      }
      dn.render(K, P.cam);
    } finally {
      K.matrixWorldAutoUpdate = mau;
      for (let k = 0; k < hid.length; k++) hid[k].visible = !0;
      hid.length = 0;
    }
    K.background = bg; K.fog = fog;
    dn.setScissorTest(!1);
    const sz = dn.getSize(ccsFaceS); dn.setViewport(0, 0, sz.x, sz.y);
    dn.setClearColor(cc, ca); dn.shadowMap.autoUpdate = au;
  }
  var ccsFaceHid = [];
  var ccsFaceV1 = new H(), ccsFaceV2 = new H(), ccsFaceV3 = new H(), ccsFaceC = new ae(), ccsFaceS = new me();
