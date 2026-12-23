  // ===== v322: ครัวเตาถ่าน (ท่าเรือ) เมนูเนื้อใหม่ 3 อย่าง + แก้วน้ำปั่นร้านมะพร้าวที่น้องดูดผ่านหลอด =====
  // โมเดลเนื้อย่างถ่าน — แต่ละเมนูมีภาชนะ/รูปทรงของตัวเอง ไม่ซ้ำกับสเต็กริบอาย (เขียง) หรือเนื้อกระทะร้อน (กระทะเหล็ก)
  const ccsGrillCache = new Map();
  function ccsSearTex(seed) {
    return ccsTexC(128, 128, (g, w, h) => {
      let gr = g.createLinearGradient(0, 0, w, h);
      (gr.addColorStop(0, "#7a3f22"), gr.addColorStop(0.5, "#8f4b2a"), gr.addColorStop(1, "#5e2f1a"), (g.fillStyle = gr), g.fillRect(0, 0, w, h));
      ccsNoiseDots(g, w, h, 600, ["rgba(40,18,8,.35)", "rgba(190,110,60,.3)", "rgba(230,160,100,.18)"]);
      if (seed) {
        // รอยตะแกรงถ่านไขว้
        ((g.strokeStyle = "rgba(28,12,5,.85)"), (g.lineWidth = 7));
        for (let q = -2; q < 7; q++) (g.beginPath(), g.moveTo(q * 26, 0), g.lineTo(q * 26 + 50, h), g.stroke());
        if (seed > 1) for (let q = -2; q < 7; q++) (g.beginPath(), g.moveTo(q * 26 + 50, 0), g.lineTo(q * 26, h), g.stroke());
      }
    });
  }
  // หน้าตัดวากิว: แดงอมชมพู มีเส้นไขมันขาวลายหินอ่อน
  function ccsMarbleTex() {
    return ccsTexC(128, 128, (g, w, h) => {
      ((g.fillStyle = "#c2454a"), g.fillRect(0, 0, w, h));
      ccsNoiseDots(g, w, h, 300, ["rgba(150,30,40,.35)", "rgba(230,120,120,.3)"]);
      ((g.strokeStyle = "rgba(255,236,230,.8)"), (g.lineWidth = 2));
      for (let q = 0; q < 9; q++) {
        g.beginPath();
        let y = (q * 37) % h;
        g.moveTo(0, y);
        for (let x = 16; x <= w; x += 16) g.lineTo(x, y + Math.sin(x * 0.09 + q) * 6 + ((x * q) % 7) - 3);
        g.stroke();
      }
      ((g.strokeStyle = "#5e2f1a"), (g.lineWidth = 10), g.strokeRect(0, 0, w, h));
    });
  }
  function ccsGrillBeef(key) {
    if (ccsGrillCache.has(key)) return ccsGrillCache.get(key).clone(true);
    const o = new J(),
      put = (geo, mat, x = 0, y = 0, z = 0) => {
        const m = new R(geo, mat);
        return (m.position.set(x, y, z), (m.castShadow = !0), o.add(m), m);
      };
    const carrot = Ae(0xf08a2c, 0.55),
      green = Ae(0x3f8a32, 0.6);
    if (key === "dk:beefcube") {
      // เนื้อเต๋าย่างถ่าน (ตามภาพตัวอย่าง): เขียงไม้วงรี เนื้อลูกเต๋าผิวเกรียม หน้าตัดลายหินอ่อนชมพู + บร็อกโคลี กระเทียม ซอสหยด
      const board = put(new re(0.3, 0.3, 0.04, 32), Ae(0xb07a45, 0.8), 0, 0.02, 0);
      board.scale.set(1.3, 1, 0.92);
      const lip = put(new vt(0.3, 0.012, 6, 32), Ae(0x7d5230, 0.8), 0, 0.04, 0);
      (lip.rotation.x = Math.PI / 2), lip.scale.set(1.3, 0.92, 1);
      const sear = new X({ map: (ccsGrillTex.cube ??= ccsSearTex(0)), roughness: 0.6 }),
        marble = new X({ map: (ccsGrillTex.marble ??= ccsMarbleTex()), roughness: 0.55 });
      const cubes = [[-0.17, -0.06], [-0.07, -0.1], [0.04, -0.09], [0.15, -0.05], [-0.13, 0.05], [-0.02, 0.03], [0.09, 0.05], [0.2, 0.06], [-0.06, 0.13], [0.05, 0.14]];
      cubes.forEach(([x, z2], n) => {
        const s = 0.08 + ((n * 37) % 5) * 0.004,
          m = put(new Dc(s, s, s, 2, 0.014), n % 3 === 1 ? [sear, sear, marble, sear, marble, sear] : sear, x, 0.04 + s / 2, z2);
        m.rotation.y = n * 0.55;
        n % 3 === 1 && (m.rotation.x = 0.25);
      });
      // ซอสหยดบนเขียง
      for (const [x, z2, r] of [[-0.1, 0.02, 0.05], [0.12, -0.02, 0.04], [0.0, 0.17, 0.035]]) put(new re(r, r, 0.004, 14), Ae(0x6a2c12, 0.3), x, 0.042, z2);
      for (const [x, z2] of [[-0.3, 0.06], [0.31, -0.02], [0.22, 0.16]]) {
        put(new re(0.012, 0.016, 0.05, 8), Ae(0x7fae54, 0.6), x, 0.065, z2);
        for (let q = 0; q < 4; q++) put(new we(0.026, 8, 6), green, x + Math.cos(q * 1.6) * 0.022, 0.1, z2 + Math.sin(q * 1.6) * 0.022);
      }
      // กลีบกระเทียมย่าง
      for (const [x, z2, a] of [[-0.25, 0.14, 0.4], [0.27, 0.1, 1.2], [-0.27, -0.1, 2.2]]) {
        const g2 = put(new we(0.025, 10, 8), Ae(0xf3e6c8, 0.5), x, 0.055, z2);
        (g2.scale.set(1.5, 0.7, 0.9), (g2.rotation.y = a));
      }
      for (const [x, z2] of [[0.0, -0.16], [-0.2, 0.16]]) put(new we(0.008, 6, 4), Ae(0xd23a2a, 0.5), x, 0.045, z2);
    } else if (key === "dk:ribeye") {
      // v334: สเต็กริบอายวากิว — เขียงไม้ยาวลายเสี้ยนเข้ม · สเต็กหนาทรงไม่เรียบ มีขอบไขมันสีอ่อน รอยตะแกรงไขว้ · ชิ้นที่หั่นแล้ววางพิงโชว์หน้าตัดลายหินอ่อน · กิ่งโรสแมรี่ · เนยก้อน · มะเขือเทศเชอร์รี่ย่าง
      const board = put(new Dc(0.66, 0.04, 0.38, 3, 0.018), new X({ map: ccsGrillWood(), roughness: 0.75 }), 0, 0.02, 0);
      put(new re(0.03, 0.03, 0.041, 16), Ae(0x3a2412, 0.8), 0.29, 0.021, 0).scale.set(1, 1, 1);   // รูแขวนเขียง
      const sear = new X({ map: (ccsGrillTex.steak ??= ccsSearTex(2)), roughness: 0.5 }),
        side = Ae(0x4e2410, 0.6), fat = Ae(0xe9c9a0, 0.45), marble = new X({ map: (ccsGrillTex.marble ??= ccsMarbleTex()), roughness: 0.55 });
      const steakShape = new mn();
      const sp = [[-0.17, -0.01], [-0.14, -0.1], [-0.02, -0.135], [0.11, -0.1], [0.165, 0.0], [0.12, 0.1], [0.0, 0.125], [-0.12, 0.09]];
      steakShape.moveTo(...sp[0]);
      for (let i = 0; i < sp.length; i++) { const a2 = sp[i], b2 = sp[(i + 1) % sp.length]; steakShape.quadraticCurveTo(a2[0] * 1.08, a2[1] * 1.08, (a2[0] + b2[0]) / 2, (a2[1] + b2[1]) / 2); }   // ขอบโค้งมนแบบสเต็กจริง
      const stk = new yi(steakShape, { depth: 0.05, bevelEnabled: !0, bevelThickness: 0.016, bevelSize: 0.016, bevelSegments: 4, curveSegments: 10 });
      stk.rotateX(-Math.PI / 2); stk.computeVertexNormals();
      { const uv = stk.attributes.uv; for (let q = 0; q < uv.count; q++) uv.setXY(q, uv.getX(q) * 2.6 + 0.5, uv.getY(q) * 2.6 + 0.5); }   // UV ของรูปทรงอัดเป็นหน่วยเมตร (เล็กมาก) → ขยายให้เห็นรอยตะแกรงเต็มชิ้น
      put(stk, [sear, side], -0.07, 0.056, 0.01);
      const fatG = new Yi(new Xi([new H(-0.235, 0.085, 0.07), new H(-0.255, 0.085, 0.0), new H(-0.235, 0.085, -0.08), new H(-0.18, 0.085, -0.13)]), 20, 0.022, 8, !1);
      put(fatG, fat, 0, 0, 0).scale.set(1, 0.75, 1);   // ขอบมันริบอายตามขอบชิ้น
      put(new re(0.032, 0.032, 0.008, 16), fat, -0.09, 0.129, 0.02).scale.set(1.3, 1, 0.8);   // ตาไขมันกลางชิ้น
      for (let q = 0; q < 3; q++) {   // ชิ้นที่หั่นแล้ว เรียงเอียงโชว์หน้าตัด
        const sl = put(new Dc(0.03, 0.075, 0.12, 2, 0.008), [marble, marble, sear, sear, marble, marble], 0.14 + q * 0.04, 0.075, -0.02 + q * 0.01);
        sl.rotation.set(0, 0.15, -0.5);
      }
      const butter = put(new Dc(0.045, 0.022, 0.035, 2, 0.006), Ae(0xffe7a0, 0.35), -0.06, 0.135, -0.02); butter.rotation.y = 0.4;
      const stem = new Yi(new Xi([new H(-0.24, 0.135, 0.05), new H(-0.12, 0.15, 0.03), new H(0.0, 0.142, -0.02)]), 12, 0.004, 5, !1);
      put(stem, Ae(0x5d4a2a, 0.7), 0, 0, 0);
      const needle = Ae(0x2f6b2a, 0.6);
      for (let q = 0; q < 30; q++) { const u = q / 29, x = -0.24 + u * 0.24, y = 0.14 + Math.sin(u * 3) * 0.008, zq = 0.05 - u * 0.07; for (const sd of [-1, 1]) { const n = put(new re(0.002, 0.0035, 0.022, 4), needle, x, y + 0.006, zq + sd * 0.007); n.rotation.set(sd * 0.9, (q % 3) * 0.5, 0.6 + (q % 2) * 0.3); } }
      for (const [x, zq] of [[0.22, 0.12], [0.26, 0.07]]) { put(new we(0.026, 14, 10), Ae(0xc8331f, 0.3), x, 0.066, zq); put(new re(0.006, 0.003, 0.012, 5), Ae(0x3f7a2a, 0.6), x, 0.093, zq); }
      for (const [x, zq] of [[-0.24, -0.13], [-0.2, -0.15], [0.05, 0.15]]) put(new we(0.006, 5, 4), Ae(0x2a1a10, 0.5), x, 0.043, zq);   // พริกไทยดำเกล็ด (โรยบนเขียง ไม่ใส่ในเนื้อ)
    } else if (key === "dk:panbeef") {
      // v334: เนื้อย่างกระทะร้อน — กระทะเหล็กหล่อสีดำรูปวงรีมีหูจับ วางบนถาดไม้ · เนื้อหั่นชิ้นเรียงพัด ขอบเกรียมหน้าตัดชมพู · หอมใหญ่วง · ต้นหอม · ซอสเดือดเป็นฟอง · ไอร้อนลอยขึ้น
      const wood = put(new re(0.33, 0.33, 0.035, 36), new X({ map: ccsGrillWood(), roughness: 0.75 }), 0, 0.018, 0); wood.scale.set(1.25, 1, 0.9);
      const iron = new X({ color: 0x1e1e20, roughness: 0.45, metalness: 0.6 });
      const pts = [[0, 0], [0.26, 0], [0.285, 0.012], [0.3, 0.04], [0.292, 0.048], [0.27, 0.022], [0, 0.02]].map((v) => new me(...v));
      const pan = put(new ks(pts, 40), iron, 0, 0.036, 0); pan.scale.set(1.18, 1, 0.86); pan.material.side = Ke;
      const hd = put(new Dc(0.16, 0.022, 0.05, 2, 0.01), iron, 0.42, 0.065, 0); hd.rotation.z = 0.12;
      put(new Dc(0.11, 0.03, 0.06, 2, 0.012), Ae(0x7a4a26, 0.7), 0.5, 0.075, 0).rotation.z = 0.12;   // ปลอกไม้หูจับ
      put(new re(0.26, 0.26, 0.004, 32), Ae(0x5a2410, 0.2), 0, 0.058, 0).scale.set(1.12, 1, 0.8);   // ซอสเคลือบก้นกระทะ
      for (let q = 0; q < 14; q++) { const a = q * 2.3, r2 = 0.08 + (q % 5) * 0.035; put(new we(0.007 + (q % 3) * 0.003, 6, 4), Ae(0x8a3a1a, 0.15), Math.cos(a) * r2 * 1.1, 0.061, Math.sin(a) * r2 * 0.75); }   // ฟองซอสเดือด
      const sear = new X({ map: (ccsGrillTex.pan ??= ccsSearTex(1)), roughness: 0.5 }), pink = new X({ map: (ccsGrillTex.marble ??= ccsMarbleTex()), roughness: 0.55 });
      for (let q = 0; q < 7; q++) {   // เนื้อหั่นเรียงเป็นพัด
        const a = -0.6 + q * 0.2, sl = put(new Dc(0.22, 0.04, 0.062, 2, 0.014), [sear, sear, sear, sear, pink, pink], Math.cos(a) * 0.05 - 0.05, 0.082 + q * 0.004, Math.sin(a) * 0.15);
        sl.rotation.set(0.08, -a, 0.06);
      }
      for (const [x, zq, r] of [[0.19, -0.12, 0.03], [0.22, 0.0, 0.027], [0.18, 0.11, 0.032], [0.25, 0.07, 0.022]]) { const on = put(new vt(r, 0.006, 6, 20), Ae(0xe9d39a, 0.35), x, 0.066, zq); on.rotation.set(Math.PI / 2 - 0.2, 0, 0); }   // หอมใหญ่ย่างเป็นวง
      for (let q = 0; q < 10; q++) put(new re(0.007, 0.007, 0.012, 8), Ae(0x4f9a3a, 0.5), -0.08 + (q % 5) * 0.04, 0.1, -0.06 + Math.floor(q / 5) * 0.1).rotation.x = Math.PI / 2;   // ต้นหอมซอย
      const steam = new X({ color: 0xffffff, transparent: !0, opacity: 0.14, roughness: 1, depthWrite: !1 });
      for (const [x, zq, y, r] of [[-0.05, 0.02, 0.16, 0.04], [0.02, -0.04, 0.22, 0.032], [-0.06, -0.02, 0.27, 0.026]]) { const st = put(new we(r, 10, 8), steam, x, y, zq); st.castShadow = !1; st.scale.set(1, 1.6, 1); }   // ไอร้อน
    } else if (key === "dk:hamburg") {
      // แฮมเบิร์กเนื้อย่างถ่าน (หน้าตาตามภาพตัวอย่าง): จานขาวขอบน้ำเงิน ก้อนเนื้อวงรีหนาลายตะแกรงไขว้ ซอสรอบชิ้น แครอทแว่น ผักชีฝรั่ง
      put(new re(0.3, 0.26, 0.03, 36), Ae(0xfbf8f2, 0.35), 0, 0.015, 0);
      put(new vt(0.285, 0.013, 6, 36), Ae(0x2f5ea8, 0.4), 0, 0.031, 0).rotation.x = Math.PI / 2;
      put(new vt(0.24, 0.005, 4, 36), Ae(0x2f5ea8, 0.4), 0, 0.031, 0).rotation.x = Math.PI / 2;
      const sauce = put(new re(0.17, 0.17, 0.004, 24), Ae(0x6a2c12, 0.3), -0.04, 0.034, 0.02);
      sauce.scale.set(1.15, 1, 0.9);
      const side = Ae(0x5a2a14, 0.65),
        top = new X({ map: (ccsGrillTex.steak ??= ccsSearTex(2)), roughness: 0.55 }),
        steak = put(new re(0.15, 0.155, 0.065, 30), [side, top, side], -0.05, 0.07, 0);
      steak.scale.set(1.15, 1, 0.88);
      for (const [x, z2] of [[0.17, -0.1], [0.2, -0.03], [0.21, 0.04], [0.18, 0.11], [0.12, 0.15]]) {
        const c = put(new re(0.036, 0.036, 0.016, 14), carrot, x, 0.04, z2);
        c.rotation.x = 0.15;
        put(new re(0.018, 0.018, 0.017, 10), Ae(0xffb25a, 0.5), x, 0.041, z2).rotation.x = 0.15;
      }
      for (const [x, z2] of [[0.15, -0.16], [0.2, -0.14], [0.17, -0.19]]) put(new we(0.022, 8, 6), green, x, 0.05, z2).scale.set(1.3, 0.45, 1);
    } else {
      // เนื้อตุ๋นหม้อดิน (ตามภาพตัวอย่าง): หม้อดินเผาสีอิฐ หูจับสองข้าง น้ำซุปสีน้ำตาลแดง เนื้อเปื่อยชิ้นโต แครอท ผักชีฝรั่ง
      const clay = Ae(0xa2532f, 0.85);
      const pts = [[0, 0], [0.16, 0], [0.21, 0.04], [0.235, 0.1], [0.23, 0.16], [0.215, 0.2], [0.225, 0.215], [0.2, 0.215], [0.19, 0.19], [0.2, 0.12], [0.17, 0.04], [0, 0.03]].map((v) => new me(...v));
      put(new ks(pts, 30), clay, 0, 0, 0).material.side = Ke;
      put(new vt(0.215, 0.012, 6, 30), Ae(0x5a2a16, 0.8), 0, 0.212, 0).rotation.x = Math.PI / 2;
      for (const s of [-1, 1]) {
        const h = put(new vt(0.045, 0.014, 6, 12, Math.PI), clay, s * 0.245, 0.17, 0);
        h.rotation.y = s > 0 ? -Math.PI / 2 : Math.PI / 2;
      }
      put(new re(0.197, 0.197, 0.006, 28), Ae(0x8a3d1c, 0.25), 0, 0.175, 0);
      const stew = new X({ map: (ccsGrillTex.stew ??= ccsSearTex(0)), roughness: 0.55 });
      for (let q = 0; q < 7; q++) {
        const a = q * 0.9 + 0.3,
          r2 = q ? 0.09 + (q % 2) * 0.03 : 0,
          m = put(new Dc(0.075, 0.055, 0.065, 2, 0.018), stew, Math.cos(a) * r2, 0.183, Math.sin(a) * r2);
        m.rotation.set(0.15 * (q % 2), a, 0.12);
      }
      for (const [x, z2] of [[0.13, 0.06], [-0.13, -0.05], [0.03, -0.15], [-0.06, 0.15]]) {
        put(new re(0.03, 0.03, 0.018, 12), carrot, x, 0.185, z2);
        put(new re(0.015, 0.015, 0.019, 8), Ae(0xffb25a, 0.5), x, 0.186, z2);
      }
      for (const [x, z2] of [[0.0, 0.0], [0.03, 0.03], [-0.02, 0.035]]) put(new we(0.024, 8, 6), green, x, 0.22, z2).scale.set(1.3, 0.45, 1);
      for (const [x, z2] of [[-0.08, 0.09], [0.1, -0.1]]) put(new we(0.01, 6, 4), Ae(0x6dbb4a, 0.6), x, 0.18, z2);
    }
    return (ccsGrillCache.set(key, o), o.clone(true));
  }
  var ccsGrillTex = {};
  function ccsGrillWood() {   // ลายไม้เขียง/ถาด: เสี้ยนไม้สีน้ำตาลอุ่นเข้ม-อ่อน
    return (ccsGrillTex.wood ??= ccsTexC(128, 128, (g, w, h) => {
      ((g.fillStyle = "#9a6a3c"), g.fillRect(0, 0, w, h));
      for (let y = 0; y < h; y += 3) { g.fillStyle = `rgba(${90 + ((y * 37) % 40)},${55 + ((y * 17) % 25)},${28},${0.25 + ((y * 13) % 10) / 40})`; g.fillRect(0, y, w, 2); }
      ccsNoiseDots(g, w, h, 160, ["rgba(60,35,15,.3)", "rgba(200,150,95,.25)"]);
    }));
  }
  for (const k of ["dk:beefcube", "dk:hamburg", "dk:beefpot"]) ccsMarketRecipes[k] = "grill";
  // รูปเมนู/รูปในเป้ ใช้ภาพที่ตัดจากภาพตัวอย่าง
  Object.assign(CCS_SHOP_PIC, { "dk:beefcube": "harbor-beef-0", "dk:hamburg": "harbor-beef-1", "dk:beefpot": "harbor-beef-2" });

  // ===== แก้วน้ำปั่น: แก้วใส + น้ำปั่น (ชื่อ ccsLiq ไว้ลดระดับตอนดูด) + หลอด (ccsStraw) + ของแต่งตามเมนู =====
  const ccsCupCache = new Map();
  const CCS_HARBOR_DRINK = [
    // [id รูปเมนู, ชื่อ, ราคา, +💧, ไอคอน, คำบรรยายตลก]
    [0, "น้ำมะพร้าวสด", 15, 30, "🥥", "มะพร้าวทั้งลูกเจาะเสียบหลอดให้ น้องดูดจนแก้มบุ๋ม เสียงซู้ดดังไปถึงปลายท่าเรือ"],
    [1, "มะม่วงปั่น", 25, 50, "🥭", "มะม่วงสุกปั่นเนียนเหลืองอร่าม ดูดแล้วน้องตาเยิ้มเหมือนได้ดื่มแสงแดดตอนเย็น"],
    [2, "น้ำแตงโมปั่น", 20, 40, "🍉", "แตงโมฉ่ำปั่นกับน้ำแข็งเกล็ด เย็นจนหูน้องตั้งเอง ไม่ต้องคายเมล็ดเพราะคัดออกให้หมดแล้ว"],
    [3, "มะพร้าวปั่นนมสด", 30, 60, "🥛", "มะพร้าวอ่อนปั่นนุ่ม ๆ เสิร์ฟในกะลา ดูดเสร็จมีหนวดขาวทุกรอบ ต้องเช็ดปากให้ด้วย"],
    [4, "น้ำสับปะรดปั่น", 25, 50, "🍍", "สับปะรดปั่นเปรี้ยวจี๊ด ดูดคำแรกหน้าย่น คำต่อไปดูดต่อแบบไม่ลังเลเลย"],
    [5, "น้ำผลไม้รวมปั่น", 35, 70, "🍓", "กีวี ส้ม สตรอว์เบอร์รี เรียงเป็นชั้นสวยเหมือนสายรุ้ง ดูดทีเดียวได้ครบสามรสในหลอดเดียว"],
  ];
  function harborCup(id) {
    if (ccsCupCache.has(id)) return ccsCupCache.get(id).clone(true);
    const o = new J(),
      put = (geo, mat, x = 0, y = 0, z = 0, p = o) => {
        const m = new R(geo, mat);
        return (m.position.set(x, y, z), (m.castShadow = !0), p.add(m), m);
      };
    const strawCols = [0xff6fa6, 0xffd23c, 0x4cc4ff, 0xffffff, 0xff8a2a, 0x7bd657];
    const straw = (x, y, z, h, tilt) => {
      const g = new J();
      g.name = "ccsStraw";
      put(new re(0.011, 0.011, h, 10), Ae(strawCols[id], 0.4), 0, h / 2, 0, g);
      for (let q = 1; q < 6; q++) put(new re(0.0115, 0.0115, 0.018, 10), Ae(0xffffff, 0.4), 0, (h * q) / 6, 0, g);
      return (g.position.set(x, y, z), (g.rotation.z = tilt), (g.rotation.x = 0.12), o.add(g), g);
    };
    // ช้อนสแตนเลสด้ามยาว (ตามภาพตัวอย่าง)
    const spoon = (x, y, z, tilt, named) => {
      const g = new J(),
        steel = Ae(0xd9dee3, 0.22, { metalness: 0.85 });
      named && (g.name = "ccsStraw");
      put(new ee(0.012, 0.24, 0.005), steel, 0, 0.12, 0, g);
      put(new we(0.026, 12, 8), steel, 0, -0.005, 0, g).scale.set(1, 1.4, 0.35);
      return (g.position.set(x, y, z), (g.rotation.z = tilt), (g.rotation.x = -0.15), o.add(g), g);
    };
    if (id === 0 || id === 3) {
      const coconut = id === 0;
      if (coconut) {
        // มะพร้าวทั้งลูก เปลือกเขียว เจาะฝาด้านบน + ดอกชบา
        const shell = put(new we(0.16, 22, 16), Ae(0x7fb542, 0.6), 0, 0.15, 0);
        shell.scale.set(1, 0.95, 1);
        put(new re(0.07, 0.085, 0.03, 18), Ae(0xf3ecd2, 0.6), 0, 0.29, 0);
        const liq = put(new re(0.06, 0.06, 0.004, 18), new X({ color: 0xe9f2ef, roughness: 0.1, transparent: !0, opacity: 0.8 }), 0, 0.306, 0);
        liq.name = "ccsLiq";
        const pink = Ae(0xff5d8f, 0.55);
        for (let q = 0; q < 5; q++) {
          const a = (q / 5) * Math.PI * 2,
            p = put(new we(0.03, 10, 8), pink, -0.1 + Math.cos(a) * 0.03, 0.27, 0.08 + Math.sin(a) * 0.03);
          p.scale.set(1.2, 0.35, 0.8);
          p.rotation.y = -a;
        }
        put(new we(0.012, 8, 6), Ae(0xffd23c, 0.5), -0.1, 0.28, 0.08);
        straw(0.02, 0.27, 0, 0.26, -0.28);
        spoon(-0.02, 0.28, -0.03, 0.42);
      } else {
        // กะลามะพร้าวครึ่งซีก ขนน้ำตาล ใส่มะพร้าวปั่นนมสด โปะเนื้อมะพร้าวขูด
        const shell = put(new we(0.17, 22, 12, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), Ae(0x6b4022, 0.92), 0, 0.17, 0);
        shell.rotation.x = 0;
        shell.material.side = Ke;
        put(new vt(0.165, 0.012, 6, 28), Ae(0xf6efe0, 0.6), 0, 0.17, 0).rotation.x = Math.PI / 2;
        const liq = put(new we(0.155, 22, 10, 0, Math.PI * 2, 0, Math.PI / 2), Ae(0xfbf7ee, 0.45), 0, 0.165, 0);
        liq.scale.set(1, 0.42, 1);
        liq.name = "ccsLiq";
        const flake = Ae(0xffffff, 0.7);
        // วิปครีมมะพร้าวเป็นยอดแหลม + มะพร้าวขูด
        for (let q = 0; q < 7; q++) {
          const a = q * 0.9, r2 = q ? 0.07 : 0;
          put(new we(0.05, 12, 8), Ae(0xfffdf6, 0.6), Math.cos(a) * r2, 0.235, Math.sin(a) * r2).scale.set(1, 0.75, 1);
          put(new yt(0.028, 0.05, 10), Ae(0xfffdf6, 0.6), Math.cos(a) * r2, 0.285, Math.sin(a) * r2).rotation.y = q;
        }
        for (let q = 0; q < 9; q++) put(new ee(0.03, 0.006, 0.012), flake, Math.cos(q * 2.1) * 0.07, 0.27, Math.sin(q * 2.1) * 0.07).rotation.set(0.4, q, 0.3);
        spoon(0.05, 0.22, -0.02, -0.45, !0);
      }
    } else {
      // แก้วใส ทรงสูง ก้นหนา
      const glass = new X({ color: 0xffffff, roughness: 0.06, transparent: !0, opacity: 0.3, depthWrite: !1 });
      const pts = [[0, 0], [0.105, 0], [0.11, 0.02], [0.128, 0.32], [0.122, 0.32], [0.104, 0.03], [0, 0.03]].map((v) => new me(...v));
      put(new ks(pts, 28), glass, 0, 0, 0).material.side = Ke;
      const liq = new J();
      liq.name = "ccsLiq";
      liq.position.y = 0.03;
      o.add(liq);
      const fill = (y0, h, col) => {
        const r0 = 0.104 + (0.02 * y0) / 0.29,
          r1 = 0.104 + (0.02 * (y0 + h)) / 0.29,
          m = put(new re(r1, r0, h, 24), Ae(col, 0.5), 0, y0 + h / 2, 0, liq);
        return m;
      };
      if (id === 5) (fill(0, 0.09, 0x8cc63f), fill(0.09, 0.09, 0xff9b2f), fill(0.18, 0.08, 0xe8384f));
      else fill(0, 0.26, [0, 0xffc21a, 0xff5a64, 0, 0xffe36b][id]);
      if (id === 1)
        for (let q = 0; q < 6; q++) put(new Dc(0.04, 0.04, 0.04, 2, 0.008), Ae(0xffa51f, 0.45), Math.cos(q) * 0.05, 0.33, Math.sin(q * 1.7) * 0.05).rotation.y = q;
      if (id === 2) {
        const w = put(new re(0.075, 0.075, 0.025, 16, 1, !1, 0, Math.PI), Ae(0xff4d5d, 0.5), 0.1, 0.33, 0);
        (w.rotation.x = Math.PI / 2), (w.rotation.z = 0.5);
        const rind = put(new vt(0.075, 0.01, 6, 16, Math.PI), Ae(0x3f9a3a, 0.5), 0.1, 0.33, 0);
        rind.rotation.z = 0.5 + Math.PI;
        for (const [x, z2] of [[-0.04, 0.03], [-0.01, -0.04]]) put(new we(0.02, 8, 6), Ae(0x48a947, 0.55), x, 0.31, z2).scale.set(1.4, 0.35, 0.8);
        const ice = new X({ color: 0xeaf6ff, roughness: 0.05, transparent: !0, opacity: 0.6 });
        for (const [x, z2, a] of [[-0.05, -0.02, 0.3], [0.03, 0.04, 1.1], [0.0, -0.06, 2]]) put(new Dc(0.04, 0.04, 0.04, 2, 0.008), ice, x, 0.3, z2).rotation.set(a, a, 0.4);
      }
      if (id === 4) {
        const wedge = put(new yt(0.05, 0.1, 3), Ae(0xffd84a, 0.5), 0.12, 0.33, 0);
        wedge.rotation.z = -1.2;
        for (let q = 0; q < 3; q++) put(new yt(0.012, 0.06, 5), Ae(0x3f9a3a, 0.5), 0.15 + q * 0.008, 0.38, -0.01 + q * 0.01).rotation.z = -0.3 + q * 0.3;
        // ร่มกระดาษจิ๋ว
        const um = put(new re(0.004, 0.004, 0.2, 6), Ae(0xf5e7c8, 0.6), -0.05, 0.38, 0.03);
        um.rotation.z = 0.35;
        put(new yt(0.07, 0.04, 8), Ae(0xff7aa8, 0.5), -0.085, 0.475, 0.03).rotation.z = 0.35;
      }
      if (id === 5) {
        const slice = put(new re(0.06, 0.06, 0.012, 18), Ae(0xff9b2f, 0.5), 0.11, 0.32, 0);
        (slice.rotation.x = Math.PI / 2), (slice.rotation.y = 0.5);
        const st = put(new yt(0.035, 0.06, 12), Ae(0xe8384f, 0.45), -0.04, 0.35, 0.03);
        st.rotation.z = Math.PI;
        put(new yt(0.03, 0.015, 6), Ae(0x48a947, 0.6), -0.04, 0.385, 0.03);
        put(new re(0.035, 0.035, 0.01, 14), Ae(0x8cc63f, 0.5), 0.02, 0.33, -0.07).rotation.x = 1.2;
      }
      straw(0.035, 0.05, 0.01, 0.42, -0.22);
    }
    if (id !== 3) {
      // ที่รองแก้วไม้กลม (ตามภาพตัวอย่าง)
      for (const c of o.children) c.position.y += 0.022;
      put(new re(0.15, 0.15, 0.022, 28), Ae(0xa9733f, 0.75), 0, 0.011, 0).name = "ccsCoaster";
      put(new re(0.125, 0.125, 0.002, 28), Ae(0xc28d57, 0.8), 0, 0.023, 0).name = "ccsCoaster";
    }
    return (ccsCupCache.set(id, o), o.clone(true));
  }
  for (const [id, name] of CCS_HARBOR_DRINK) CCS_FOODMAP.push([new RegExp("^st:" + name + "$"), () => harborCup(id)]);
  for (const [id, name, , , , note] of CCS_HARBOR_DRINK) (CCS_DESC["st:" + name] = note), (CCS_STALL_PIC[name] = "harbor-drink-" + id);
  // ดูด 1 ที: น้ำปั่นลดระดับ หลอดสั่นนิด ๆ (ไม่มีเศษอาหารร่วง)
  function ccsSip(w, h) {
    const n = (h.nb = (h.nb ?? 0) + 1),
      liq = h.liq;
    if (liq) liq.scale.y = Math.max(0.06, h.liqS * (1 - n * 0.155));
    const st = h.straw;
    st && (st.rotation.x = 0.12 + (n % 2 ? 0.09 : -0.05));
    n % 2 && ke("water");
  }
  for (const [key, , , , note] of harborFoods.slice(2)) CCS_DESC[key] = note;
