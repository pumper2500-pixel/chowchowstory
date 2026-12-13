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
  function ccsWxRow(w, label) {
    const tag = w.coldSnap ? " · ❄️ ลมหนาว" : w.hi >= 35 ? " · 🥵 ร้อนจัด" : "";
    return `<div class="row"><span class="ic">${w.ic}</span><div><b>${label}</b><small>${w.n}${tag}</small></div><span class="hearts" style="color:#333;white-space:nowrap">🌡️ ${w.lo}–${w.hi}° · ☔ ${w.rainPct}%</span></div>`;
  }
  function ccsWxPanel() {
    const days = ["วันนี้", "พรุ่งนี้", "มะรืน", "อีก 3 วัน"];
    const rows = days.map((d, k) => ccsWxRow(ccsWxFor(k), d)).join("");
    const moon = typeof ccsMoonPhase == "function" ? ccsMoonPhaseName(ccsMoonPhase()) : "";
    Gi("พยากรณ์อากาศ 🌦️", `<p class="note" style="margin-top:0">ตอนนี้ ${(ccsWxNow ?? ccsWxToday()).ic} ${ccsTempNow()}°C · ${Us[z.season].icon} ${Us[z.season].name}</p>${rows}<p class="note">🌙 คืนนี้: ${moon}<br>ฝน/พายุทำให้คลื่นสูงขึ้น · วันลมแรงคลื่นกระแทกหินแรงกว่าปกติ</p>`);
  }
  // v273: ไอคอนอากาศ+อุณหภูมิเล็ก ๆ กลางบนจอ (แทนเข็มทิศ) · แตะเพื่อดูพยากรณ์
  var ccsWxEl = null, ccsWxT = 0;
  function ccsWxHud() {
    const now = performance.now();
    if (ccsWxEl && now - ccsWxT < 1000) return;
    ccsWxT = now;
    ccsAdminBtn();
    if (!ccsWxEl) {
      ccsWxEl = document.createElement("button");
      ccsWxEl.id = "ccsWx"; ccsWxEl.type = "button"; ccsWxEl.title = "พยากรณ์อากาศ"; ccsWxEl.setAttribute("aria-label", "พยากรณ์อากาศ");
      ccsWxEl.addEventListener("click", (e) => { e.stopPropagation(); ccsWxPanel(); });
      document.body.appendChild(ccsWxEl);
    }
    const w = ccsWxNow ?? ccsWxToday();
    const html = `<span class="wi">${w.ic}</span><b>${Math.round(ccsTempNow())}°</b>`;
    ccsWxEl.innerHTML !== html && (ccsWxEl.innerHTML = html);
    ccsWxEl.classList.toggle("off", !!(typeof ccsBusy == "function" && ccsBusy()) || (typeof C0 == "function" && C0()));
  }


  // ===== v273: แผงแอดมิน (เฉพาะเครื่องที่เปิด ?admin=1) — ปรับเวลา/อากาศ/ข้างขึ้นข้างแรม ไว้ทดสอบเกม =====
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
    Gi("🛠️ แอดมิน · เวลาและอากาศ", `<p class="note" style="margin-top:0">ใช้ทดสอบเกมเท่านั้น (เห็นเฉพาะเครื่องแอดมิน)</p>
      <div class="row" style="display:block"><b>🕒 เวลา <span id="admT">${hh(j.time)}</span></b>
        <input id="admTime" type="range" min="0" max="1439" step="5" value="${Math.round(j.time * 1440) % 1440}" style="width:100%;margin:6px 0">
        <div>${[["05:45", .2396], ["07:00", .2917], ["12:00", .5], ["17:30", .7292], ["18:15", .7604], ["20:00", .8333], ["00:00", 0]].map(([l, v]) => btn("data-adt", v, l)).join("")}</div>
        <div>${btn("data-adh", 1, ccsTimeHold ? "▶️ ให้เวลาเดินต่อ" : "⏸️ หยุดเวลา", ccsTimeHold)}</div></div>
      <div class="row" style="display:block"><b>🌦️ อากาศวันนี้</b><div>${Object.entries(CCS_WX).map(([k, w]) => btn("data-adw", k, w.ic + " " + w.n.split(" ")[0], ccsWxForce && cur.type === k)).join("")}${btn("data-adw", "auto", "🔄 ตามพยากรณ์", !ccsWxForce)}</div></div>
      <div class="row" style="display:block"><b>🌙 ดวงจันทร์</b><div>${[["🌑 ดับ", 0], ["🌒 เสี้ยว", .13], ["🌓 ครึ่ง", .25], ["🌔 เกือบเต็ม", .38], ["🌕 เต็มดวง", .5], ["🌗 แรมครึ่ง", .75]].map(([l, v]) => btn("data-adm", v, l, mp === v)).join("")}${btn("data-adm", "auto", "🔄 ตามจริง", mp === null)}</div></div>`);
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
    b.className = "chip btn"; b.id = "adminBtn"; b.textContent = "🛠️ แอดมิน: เวลา/อากาศ";
    b.addEventListener("click", () => ccsAdminPanel());
    more.insertBefore(b, more.firstChild);
  }
  // ===== v274: รูปหน้าน้องจริงในวงแหวนแถบสถานะ — ถ่ายจากโมเดลในเกม (ชุด/หมวก/ขนตามจริง) ทุก ~1.5 วิ =====
  var ccsFaceP = { t: -1e9, rt: null, cam: null, buf: null, img: null, cv: null };
  function ccsFacePortrait() {
    const now = performance.now(), P = ccsFaceP;
    if (now - P.t < (GE ? 3000 : 1500)) return;
    P.t = now;
    const d = Le?.[0], r = d?.rig, f = r?.slots?.face;
    if (!d || !f || !j.started) return;
    P.cv ??= document.getElementById("nFace");
    if (!P.cv || P.cv.offsetParent === null) return;
    const S = 112;
    if (!P.rt) {
      P.rt = new qn(S, S); P.rt.texture.colorSpace = Ye; P.rt.samples = 4;
      P.cam = new Tn(30, 1, 0.03, 6);
      P.buf = new Uint8Array(S * S * 4);
      P.img = P.cv.getContext("2d").createImageData(S, S);
    }
    try {
      r.root.updateMatrixWorld(!0);
      const fp = f.getWorldPosition(new H()), sc = (r.root.scale.x || 0.8) / 0.8, yaw = r.yaw ?? 0;
      const fwd = new H(Math.sin(yaw), 0, Math.cos(yaw)), side = new H(Math.cos(yaw), 0, -Math.sin(yaw));
      const tgt = fp.clone().addScaledVector(fwd, -0.1 * sc).add(new H(0, 0.09 * sc, 0));
      P.cam.position.copy(tgt).addScaledVector(fwd, 0.98 * sc).addScaledVector(side, 0.26 * sc).add(new H(0, 0.12 * sc, 0));
      P.cam.lookAt(tgt); P.cam.updateProjectionMatrix();
      const cc = new ae(), ca = dn.getClearAlpha(), au = dn.shadowMap.autoUpdate;
      dn.getClearColor(cc);
      dn.setClearColor(0xfbe9c8, 1); dn.shadowMap.autoUpdate = !1;
      dn.setRenderTarget(P.rt); dn.clear(); dn.render(K, P.cam);
      dn.readRenderTargetPixels(P.rt, 0, 0, S, S, P.buf);
      dn.setRenderTarget(null); dn.setClearColor(cc, ca); dn.shadowMap.autoUpdate = au;
      for (let y = 0; y < S; y++) P.img.data.set(P.buf.subarray((S - 1 - y) * S * 4, (S - y) * S * 4), y * S * 4);
      // ปรับแสงอัตโนมัติ: กลางคืน/ในร่มหน้าน้องยังสว่างพอให้เห็นชัด
      const D = P.img.data; let sum = 0, n = 0;
      for (let y = 28; y < 84; y += 2) for (let x = 28; x < 84; x += 2) { const i = (y * S + x) * 4; sum += D[i] * .3 + D[i + 1] * .59 + D[i + 2] * .11; n++; }
      const g = Math.max(1, Math.min(3.2, 120 / Math.max(1, sum / n)));
      if (g > 1.05) for (let i = 0; i < D.length; i += 4) { D[i] = Math.min(255, D[i] * g); D[i + 1] = Math.min(255, D[i + 1] * g); D[i + 2] = Math.min(255, D[i + 2] * g); }
      P.cv.getContext("2d").putImageData(P.img, 0, 0);
    } catch (e) { P.t = now + 10000; }
  }
