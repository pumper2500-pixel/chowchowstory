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
        rows,
    );
    document.querySelector("[data-fbpk]")?.addEventListener("click", () => (qs(), ke("pop"), setTimeout(ccsPKStart, 60)));
    document.querySelectorAll("[data-fbsoc]").forEach((b) => b.addEventListener("click", () => (qs(), ke("pop"), setTimeout(() => ccsSocStart(+b.dataset.fbsoc), 60))));
  }
