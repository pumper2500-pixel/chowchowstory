  // ===== v282: ⚽ ซุ้มพี่บอล — ข้างสนาม ChowChowStory FC ตรงกลาง (ด้านป้ายคะแนน) =====
  //   คุยกับพี่บอลแล้วเลือก: ดวลจุดโทษ หรือ แข่ง 2 vs 2 (เด็กน้อย / เด็กโข่ง / เด็กเสี่ยว)
  var ccsFB = null;
  function ccsFBBase() {
    // หลังป้ายโฆษณาฝั่งไกล ขวาของป้ายคะแนน
    return new H(xt.x + 4.6, 0, xt.z - (td / 2 + 1.2) - 0.95);
  }
  function ccsFBKeepSpot() {
    return ccsFBBase().add(new H(0, 0, -0.62));
  }
  function ccsFBMake() {
    if (ccsFB || !fo) return;
    let B = ccsFBBase(), g = new J();
    g.position.copy(B);
    let wood = new X({ color: 0x8a5a2b, roughness: 0.85 }), white = new X({ color: 0xfaf6ea, roughness: 0.7 }), blue = new X({ color: 0x1a7fa6, roughness: 0.6 });
    // เคาน์เตอร์ (หน้าเคาน์เตอร์ลายป้ายทีม)
    let front = ss(512, 128, (c) => {
      ((c.fillStyle = "#1a7fa6"), c.fillRect(0, 0, 512, 128), (c.fillStyle = "#ffe100"), c.fillRect(0, 100, 512, 28), (c.fillStyle = "#fff"),
        (c.font = "800 54px Mitr, sans-serif"), (c.textAlign = "center"), (c.textBaseline = "middle"), c.fillText("⚽ ซุ้มพี่บอล", 256, 52));
    });
    let counter = new R(new ee(2.4, 0.95, 0.55), [wood, wood, white, wood, new be({ map: front }), wood]);
    counter.position.set(0, 0.475, 0);
    g.add(counter);
    // เสา 4 ต้น + หลังคาทรงจั่วลายทาง
    for (let [x, zz] of [[-1.2, 0.28], [1.2, 0.28], [-1.2, -1.15], [1.2, -1.15]]) {
      let pole = new R(new re(0.05, 0.05, 2.3, 8), white);
      (pole.position.set(x, 1.15, zz), g.add(pole));
    }
    let stripe = ss(256, 64, (c) => {
      for (let i = 0; i < 8; i++) ((c.fillStyle = i % 2 ? "#ffffff" : "#e60012"), c.fillRect(i * 32, 0, 32, 64));
    });
    let roofM = new X({ map: stripe, roughness: 0.8, side: 2 });
    let roof = new R(new re(0.01, 1.95, 0.75, 4, 1, !0), roofM);
    (roof.rotation.y = Math.PI / 4), roof.scale.set(1, 1, 0.62), roof.position.set(0, 2.68, -0.44);
    g.add(roof);
    // ระบายหลังคา
    let val = ss(256, 32, (c) => {
      for (let i = 0; i < 8; i++) ((c.fillStyle = i % 2 ? "#ffffff" : "#e60012"), c.beginPath(), c.moveTo(i * 32, 0), c.lineTo(i * 32 + 32, 0), c.lineTo(i * 32 + 16, 30), c.fill());
    });
    let valM = new be({ map: val, transparent: !0, side: 2 });
    let v1 = new R(new Te(2.75, 0.28), valM);
    (v1.position.set(0, 2.2, 0.46), g.add(v1));
    // ป้ายบนหลังคา
    let sign = ss(512, 128, (c) => {
      ((c.fillStyle = "#ffe100"), c.fillRect(0, 0, 512, 128), (c.strokeStyle = "#111"), (c.lineWidth = 10), c.strokeRect(5, 5, 502, 118), (c.fillStyle = "#111"),
        (c.font = "800 50px Mitr, sans-serif"), (c.textAlign = "center"), (c.textBaseline = "middle"), c.fillText("จุดโทษ · 2 vs 2", 256, 66));
    });
    let sg = new R(new Te(1.9, 0.48), new be({ map: sign }));
    (sg.position.set(0, 3.25, 0.05), g.add(sg));
    // ลูกบอลประดับบนเคาน์เตอร์ + ถ้วยรางวัล
    if (ze("football")) {
      let ball = je("football", 0.42);
      (ball.position.set(-0.8, 1.13, 0.02), g.add(ball));
    }
    let cup = new J(), gold = new X({ color: 0xffc83d, metalness: 0.6, roughness: 0.3 });
    let bowl = new R(new re(0.17, 0.08, 0.22, 16), gold), stem = new R(new re(0.03, 0.03, 0.14, 8), gold), base = new R(new ee(0.2, 0.06, 0.2), blue);
    (bowl.position.y = 0.33), (stem.position.y = 0.15), (base.position.y = 0.03), cup.add(bowl, stem, base), cup.position.set(0.78, 0.95, 0.02), g.add(cup);
    g.traverse((o) => o.isMesh && ((o.castShadow = !0), (o.receiveShadow = !0)));
    K.add(g);
    pt.push({ x: B.x, z: B.z, hw: 1.25, hd: 0.3 });
    ccsFB = { g, B, front: new H(B.x, 0, xt.z - (td / 2 + 1.2) + 0.45) };
  }
  // ใกล้ซุ้ม: จากในสนาม (หน้าป้าย) หรือจากด้านนอกหน้าเคาน์เตอร์
  function ccsFBNear(p) {
    if (!ccsFB) return !1;
    let B = ccsFB.B;
    return Math.abs(p.x - B.x) < 1.7 && p.z > B.z - 0.2 && p.z < ccsFB.front.z + 1.3;
  }
  // v285: ของบำรุงนักเตะ — ซื้อก่อนแข่ง ใช้กับแมตช์ 2 vs 2 ถัดไป 1 แมตช์
  var CCS_FB_SHOP = [
    { k: "spd", ic: "🥤", n: "เกลือแร่สปอร์ต", p: 40, d: "วิ่งเร็วขึ้น 15% ทั้งแมตช์ · เติมน้ำ +20💧", give: { spd: 1 } },
    { k: "kick", ic: "👟", n: "สตั๊ดอุ้งเท้า", p: 70, d: "เตะแรงขึ้น 30% ยิงไกลถึงประตูง่ายขึ้น", give: { kick: 1 } },
    { k: "stam", ic: "🍌", n: "กล้วยพลังงาน", p: 25, d: "พลังไม่ลดเลยทั้งแมตช์ (วิ่งได้ไม่เหนื่อย) · เติมพลัง +30💪", give: { stam: 1 } },
    { k: "all", ic: "🏆", n: "แพ็กแชมป์ (ครบ 3 อย่าง)", p: 115, d: "เกลือแร่ + สตั๊ด + กล้วย ถูกกว่าซื้อแยก 20💰", give: { spd: 1, kick: 1, stam: 1 } },
  ];
  function ccsFBBuy(k) {
    let it = CCS_FB_SHOP.find((q) => q.k === k), b = (z.socBoost ??= {});
    if (!it) return;
    if (Object.keys(it.give).every((g) => b[g])) return void (ke("nope"), De("มีของชิ้นนี้รอใช้แมตช์หน้าแล้ว", 1800));
    if (z.money < it.p) return void (ke("nope"), De("เงินไม่พอ", 1500));
    ((z.money -= it.p), Object.assign(b, it.give));
    it.give.spd && mi(0, 20);
    it.give.stam && (z.energy = Math.min(100, (z.energy ?? 0) + 30));
    (ke("coin"), Ei(), _t(z), De(`${it.ic} ได้${it.n}แล้ว · ใช้กับแมตช์ 2 vs 2 ถัดไป`, 2400));
    ccsFBMenu();
  }
  function ccsFBBoostTxt(b) {
    return b ? [b.spd && "🥤 วิ่งเร็ว", b.kick && "👟 เตะแรง", b.stam && "🍌 ไม่เหนื่อย"].filter(Boolean).join(" · ") : "";
  }
  function ccsFBMenu() {
    if (!fo) return;
    let L = ccsLife(), pk = ccsPKFoe(), pkDone = z.pkWin?.[pk.n] === z.day, st = (L.soc.lv ??= {});
    let rows = CCS_SOC_LV.map((v, k) => {
      let s = st[v.id] ?? { w: 0, d: 0, l: 0 };
      return `<div class="row"><span class="ic"><img class="shoppic" src="${ccsUiPic("fb_" + v.id)}" alt="${v.ic}"></span><div><b>2 vs 2 · ระดับ${v.n} (${v.en})</b><small>${v.d}</small><small><img class="fbmi" src="${ccsUiPic("fb_bag")}" alt="">ชนะได้ ${v.pay}💰${v.id === "hard" ? ` + <img class="fbmi" src="${ccsUiPic("fb_cup")}" alt="">ฉายา “เจ้าแห่งสนาม”` : ""} · สถิติ ชนะ ${s.w} เสมอ ${s.d} แพ้ ${s.l}</small></div><button data-fbsoc="${k}">แข่ง</button></div>`;
    }).join("");
    Gi(
      "⚽ ซุ้มพี่บอล",
      `<div class="fbhead"><img src="${ccsUiPic("fb_sign")}" alt=""><img src="${ccsUiPic("fb_ball")}" alt=""></div><p class="note">ทีมเรา 🔵 น้อง (ผู้ใหญ่) + ลูกเชาครีม (เด็กเล็ก) · ใครยิงได้ 3 ลูกก่อน หรือนำตอนหมดเวลา 2 นาทีชนะ${L.soc.king ? `<br><img class="fbmi" src="${ccsUiPic("fb_cup")}" alt="👑">ฉายา: เจ้าแห่งสนาม` : ""}</p>` +
        `<div class="row"><span class="ic"><img class="shoppic" src="${ccsUiPic("fb_pk")}" alt="🥅"></span><div><b>ดวลจุดโทษกับพี่บอล</b><small>ยิงคนละ 5 ลูก สลับกันยิง/รับ · ${pkDone ? "วันนี้ชนะไปแล้ว (เล่นได้แต่ไม่ได้เงิน)" : `ชนะได้ ${pk.pay}💰 (วันละครั้ง)`}</small></div><button data-fbpk="1">ดวล</button></div>` +
        rows +
        `<h4 class="qh">🛒 ของบำรุงนักเตะ <small>(ใช้กับแมตช์ 2 vs 2 ถัดไป 1 แมตช์)</small></h4>${ccsFBBoostTxt(z.socBoost) ? `<p class="note fbboost">⚡ พร้อมใช้แมตช์หน้า: ${ccsFBBoostTxt(z.socBoost)}</p>` : ""}` +
        CCS_FB_SHOP.map((it) => {
          let have = Object.keys(it.give).every((g) => z.socBoost?.[g]);
          return `<div class="row" data-dk="fb:${it.k}"><span class="ic"><img class="shoppic" src="${ccsUiPic("fb_" + it.k)}" alt="${it.ic}"></span><div><b>${it.n}</b><small>${it.p} 💰 · ${it.d}</small></div><button data-fbbuy="${it.k}" ${have || z.money < it.p ? "disabled" : ""}>${have ? "มีแล้ว" : "ซื้อ"}</button></div>`;
        }).join(""),
    );
    document.querySelectorAll("[data-fbbuy]").forEach((b) => b.addEventListener("click", () => ccsFBBuy(b.dataset.fbbuy)));
    document.querySelector("[data-fbpk]")?.addEventListener("click", () => (qs(), ke("pop"), setTimeout(ccsPKStart, 60)));
    document.querySelectorAll("[data-fbsoc]").forEach((b) => b.addEventListener("click", () => (qs(), ke("pop"), setTimeout(() => ccsSocStart(+b.dataset.fbsoc), 60))));
  }
  // ===== v285: 👏 กองเชียร์ชาวเมือง 20 คนยืนหลังป้ายตอนแข่ง (ซ้ายบน/ขวาบน/ซ้ายล่าง/ขวาล่าง กลุ่มละ 5) =====
  //   ยิงเข้า → กระโดดเชียร์ + เสียงปรบมือ · จบเกม → ปรบมือให้ทีมที่ชนะ (เสมอ = ปรบให้ทั้งสองทีม)
  var ccsCrowd = null;
  function ccsCrowdMake() {
    if (ccsCrowd || !fo) return;
    let n = typeof ccsIsPhone == "function" && ccsIsPhone() ? 3 : 5, out = [], s = td / 2 + 1.2, k = 0;
    for (let side of [-1, 1])
      for (let half of [-1, 1])
        for (let i = 0; i < n; i++) {
          let x = xt.x + half * (9.2 + i * 2.05 + (side > 0 ? 0.4 : 0)), zz = xt.z + side * (s + 1.0 + (i % 2) * 0.35),
            rig = mr() ? Zr(Hh(600 + k * 11)) : Ic(Sh[k % Sh.length]);
          rig.root.position.set(x, 0, zz);
          rig.root.visible = !1;
          rig.root.traverse((o) => o.isMesh && (o.castShadow = !0));
          K.add(rig.root);
          out.push({ rig, x, z: zz, yaw: side < 0 ? 0 : Math.PI, ph: Math.random() * 6, cheer: 0, team: half < 0 ? 0 : 1 });
          k++;
        }
    ccsCrowd = { list: out, on: !1 };
  }
  function ccsCrowdCheer(sec = 2.4, who = -1) {
    if (!ccsCrowd) return;
    for (let c of ccsCrowd.list) (who < 0 || Math.random() < 0.85) && ((c.cheer = sec * (0.8 + Math.random() * 0.4)), Ah(c.rig, "happy"));
    ccsApplause(sec + 0.6, who < 0 ? 1 : 0.8);
  }
  function ccsCrowdTick(dt) {
    let on = !!ccsSoc;
    if (on && !ccsCrowd) ccsCrowdMake();
    if (!ccsCrowd) return;
    if (ccsCrowd.on !== on) {
      ccsCrowd.on = on;
      ccsCrowd.list.forEach((c) => ((c.rig.root.visible = on), (c.cheer = 0), Ah(c.rig, "idle")));
    }
    if (!on) return;
    let b = fo?.ball?.pos;
    for (let c of ccsCrowd.list) {
      c.ph += dt;
      let y = 0;
      if (c.cheer > 0) {
        c.cheer -= dt;
        y = Math.abs(Math.sin(c.ph * 9)) * 0.32;
        c.cheer <= 0 && Ah(c.rig, "idle");
      }
      c.rig.root.position.set(c.x, y, c.z);
      Qi(c.rig, dt, 0, b ? Math.atan2(b.x - c.x, b.z - c.z) : c.yaw);
    }
  }
  // เสียงปรบมือสังเคราะห์ (เสียงตบมือสั้น ๆ หลายร้อยครั้งซ้อนกัน)
  function ccsApplause(sec = 2.5, vol = 1) {
    let a = _i();
    if (!a || z.sound === !1) return;
    let len = Math.floor(a.sampleRate * 0.045);
    if (!ccsApplause.buf) {
      let bf = a.createBuffer(1, len, a.sampleRate), d = bf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 7);
      ccsApplause.buf = bf;
    }
    let t0 = a.currentTime + 0.03, out = a.createGain(), n = Math.floor(sec * 46);
    ((out.gain.value = 0.2 * vol), out.connect(a.destination));
    for (let i = 0; i < n; i++) {
      let tt = Math.random() * sec, env = Math.pow(Math.sin(Math.PI * Math.min(1, tt / sec)), 0.6), src = a.createBufferSource(), bp = a.createBiquadFilter(), g = a.createGain();
      ((src.buffer = ccsApplause.buf), (bp.type = "bandpass"), (bp.frequency.value = 800 + Math.random() * 1900), (bp.Q.value = 0.9), (g.gain.value = (0.35 + Math.random() * 0.65) * env));
      (src.connect(bp), bp.connect(g), g.connect(out), src.start(t0 + tt));
    }
  }
