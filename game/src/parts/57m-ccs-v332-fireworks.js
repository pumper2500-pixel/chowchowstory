  // Keep owned hats renderable. No festival scheduling, sound or fireworks.
  function ccsFWShowTick(){}
  function ccsFWSnd(){}
  function ccsFWYear(){const d=new Date();return String(d.getFullYear()+Number(d.getMonth()>=6))}
  if (typeof KE != "undefined") KE.push(["Hat_NY_Party", "หมวกปาร์ตี้ปีใหม่", "🎉", 0]);
  var CCS_NOSHOP = new Set(["Hat_NY_Party"]);
  if (typeof CCS_STAT327 != "undefined") CCS_STAT327["cc:Hat_NY_Party"] = { charm: 3, det: 1 };
  if (typeof CCS_DESC != "undefined") CCS_DESC["cc:Hat_NY_Party"] = "หมวกกรวยปาร์ตี้ปีใหม่ทองวิบวับ ใส่แล้วนับถอยหลังได้ทุกวัน 3…2…1… กินข้าว! · ของสะสมเดิม (ไม่มีขายในร้าน)";
  if (typeof CCS_ICON327 != "undefined") CCS_ICON327["cc:Hat_NY_Party"] = ["v7_hat_ny_party", "หมวกปาร์ตี้ปีใหม่"];
  if (typeof CCS_NAME_PIC != "undefined") CCS_NAME_PIC["หมวกปาร์ตี้ปีใหม่"] = "v7_hat_ny_party";
  function ccsNYTex() {   // ลายทางเฉียงทอง-กรมท่า มีดาวและตัวเลขปี
    if (ccsNYTex.t) return ccsNYTex.t;
    let c = document.createElement("canvas"); c.width = 512; c.height = 256;
    let g = c.getContext("2d"); g.fillStyle = "#1b2a6b"; g.fillRect(0, 0, 512, 256);
    for (let k = -8; k < 16; k++) { g.save(); g.translate(k * 64, 0); g.transform(1, 0, 0.6, 1, 0, 0); let gr = g.createLinearGradient(0, 0, 30, 0); gr.addColorStop(0, "#f7d36a"); gr.addColorStop(0.5, "#fff2b0"); gr.addColorStop(1, "#d9a531"); g.fillStyle = gr; g.fillRect(0, 0, 30, 256); g.restore(); }
    for (let k = 0; k < 260; k++) { g.fillStyle = Math.random() < 0.5 ? "rgba(255,255,255,.85)" : "rgba(255,220,120,.9)"; g.fillRect(Math.random() * 512, Math.random() * 256, 1.6, 1.6); }   // กากเพชร
    g.fillStyle = "#fff"; for (let k = 0; k < 14; k++) { let x = (k * 97) % 512, y = 30 + ((k * 53) % 190); g.font = "18px Mitr,sans-serif"; g.fillText("★", x, y); }
    let t = new ut(c); t.colorSpace = Ye; t.wrapS = t.wrapT = 1000; t.anisotropy = 4;
    return (ccsNYTex.t = t);
  }
  function ccsNYBandTex() {
    if (ccsNYBandTex.t) return ccsNYBandTex.t;
    let c = document.createElement("canvas"); c.width = 512; c.height = 64;
    let g = c.getContext("2d"), gr = g.createLinearGradient(0, 0, 0, 64); gr.addColorStop(0, "#ffe58a"); gr.addColorStop(0.5, "#e0a72a"); gr.addColorStop(1, "#ffe58a");
    g.fillStyle = gr; g.fillRect(0, 0, 512, 64); g.fillStyle = "#7a1b1b"; g.font = "900 40px Mitr, Arial, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
    for (let k = 0; k < 4; k++) g.fillText((k % 2 ? "HAPPY " : "") + ccsFWYear(), 64 + k * 128, 34);
    let t = new ut(c); t.colorSpace = Ye; t.wrapS = 1000;
    return (ccsNYBandTex.t = t);
  }
  function ccsHatNY(i, n) {
    let R0 = 0.4 * ccs323Sc(i), g = new J(), h = R0 * 1.55, r = R0 * 0.5,
      shell = ccs327M("nyCone", { map: ccsNYTex(), roughness: 0.35, metalness: 0.35, clearcoat: 0.6, sheen: 0.3, sheenColor: new ae(16777164) }, 1);
    let cone = new R(ccs323Geo("nyCone", () => { let q = new yt(1, 1, 48, 8, !0); q.translate(0, 0.5, 0); return q; }), shell);
    cone.scale.set(r, h, r); cone.material.side = Ke; cone.userData.seat = 1; g.add(cone);
    let band = new R(ccs323Geo("nyBand", () => new re(1.02, 1, 0.2, 48, 1, !0)), ccs327M("nyBand", { map: ccsNYBandTex(), roughness: 0.3, metalness: 0.55 }));
    band.scale.set(r, h * 0.55, r); band.position.y = h * 0.055; g.add(band);
    let rim = new R(ccs323Geo("nyRim", () => new vt(1, 0.06, 8, 48)), ccs327Plush(16777215)); rim.rotation.x = Math.PI / 2; rim.scale.setScalar(r * 1.03); rim.position.y = 0.004; g.add(rim);   // ขอบขนฟูขาว
    let pom = new R(ccs323Geo("nyPom", () => new Ps(1, 3)), ccs327Plush(16766287)); pom.scale.setScalar(R0 * 0.2); pom.position.y = h + R0 * 0.1; g.add(pom);
    // ริบบิ้นม้วน 3 เส้นห้อยจากยอด
    [[0xff4a8a, 0.4], [0x3ad4ff, 2.5], [0xfff06a, 4.4]].forEach(([col, a0], k) => {
      let pts = [];
      for (let q = 0; q <= 30; q++) { let u = q / 30, a = a0 + u * 9, rr = R0 * (0.05 + 0.07 * u); pts.push(new H(Math.cos(a0) * R0 * 0.35 * u + Math.cos(a) * rr, h + R0 * 0.05 - u * R0 * (0.9 + k * 0.12), Math.sin(a0) * R0 * 0.35 * u + Math.sin(a) * rr)); }
      g.add(new R(new Yi(new Xi(pts), 80, R0 * 0.012, 5, !1), ccs327M("nyRib" + k, { color: col, roughness: 0.25, metalness: 0.4 })));
    });
    g.rotation.z = -0.14;
    return ccs327Place(i, n, g, 0.05, -0.03, -0.12);
  }
  if (typeof CCS_HAT327 != "undefined") { CCS_HAT327.Hat_NY_Party = ccsHatNY; CCS_HAT327_FIT.Hat_NY_Party = ["s", 0.03]; }
