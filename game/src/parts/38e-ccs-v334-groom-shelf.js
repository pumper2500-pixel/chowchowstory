  // ===== v334: ชั้นวางร้านอาบน้ำตัดขน — สินค้าเต็มทุกชั้น ขนาดเท่า ๆ กัน · บนหลังตู้เป็นของร้านจริง (กล่องหมวก ผ้าขนหนู ขวดแชมพู) =====
  //  เดิม: ช่องวางคำนวณจากจำนวนสินค้า ชั้นล่างจึงโหรงครึ่งชั้น · ขนาดโมเดลต่างกันมาก (มงกุฎใหญ่ โบว์/แว่นเล็กจนแทบมองไม่เห็น)
  //        บนหลังตู้สุ่มวางแก้วกาแฟ ชาม ขวดเหล้า ซึ่งไม่ใช่ของร้านอาบน้ำ
  function ccsGroomStock(retail, n) {
    let wear = retail.filter((k) => String(k.key).startsWith("hat:")), other = retail.filter((k) => !String(k.key).startsWith("hat:"));
    let hats = wear.filter((k) => !/Glasses|glasses/.test(k.key)), specs = wear.filter((k) => /Glasses|glasses/.test(k.key));
    let L = [...hats, ...other, ...specs];   // ครบทุกชิ้นที่ขายก่อน
    for (let k = 0; L.length < n && wear.length; k++) L.push(wear[k % wear.length]);   // ช่องที่เหลือ: วางชิ้นซ้ำ (เหมือนร้านจริงที่มีหลายชิ้นต่อแบบ) ให้เต็มชั้น
    return L.slice(0, n);
  }
  var ccsGroomBox = null;
  function ccsGroomFit(te, itemY) {
    te.updateMatrixWorld(!0);
    let b = (ccsGroomBox ??= new mt()).setFromObject(te), sx = b.max.x - b.min.x, sy = b.max.y - b.min.y, sz = b.max.z - b.min.z;
    if (!isFinite(sx) || sx <= 0) { te.position.y = itemY; return; }   // โมเดลยังไม่โหลด: วางระดับเดิม
    let big = Math.max(sx, sz), s = Math.min(0.36 / big, 0.44 / sy);
    s = Math.max(s, 0.24 / Math.max(big, sy));   // ชิ้นเล็ก (โบว์ แว่น) ขยายให้เห็นชัด
    te.scale.multiplyScalar(s);
    te.updateMatrixWorld(!0);
    b.setFromObject(te);
    te.position.y = itemY - 0.1 + 0.045 - b.min.y;   // วางแนบพื้นชั้น (พื้นชั้นสูงกว่าระดับช่อง 0.1 ลบ 4.5 ซม.)
  }
  function ccsGroomDecor(e) {
    let g = e.group, O = e.origin, k = 0,
      stripe = (a, b) => new X({ map: ccsTexC(64, 64, (c, w, h) => { c.fillStyle = a; c.fillRect(0, 0, w, h); c.fillStyle = b; for (let x = 0; x < w; x += 16) c.fillRect(x, 0, 8, h); }), roughness: 0.7 }),
      boxes = [stripe("#f6c3cf", "#ffffff"), stripe("#bfe0ea", "#ffffff"), stripe("#f3b23e", "#fff6e0")],
      lidM = [new X({ color: 0xe58fa4, roughness: 0.6 }), new X({ color: 0x5aa9d6, roughness: 0.6 }), new X({ color: 0xd08a2a, roughness: 0.6 })],
      towel = [0xfff1e6, 0xf6c3cf, 0xbfe0ea, 0xd9c6f0].map((c) => new X({ color: c, roughness: 0.95 })),
      bottle = [0xe79aab, 0x9ad3e0, 0xfbefe3].map((c) => new X({ color: c, roughness: 0.35 })),
      cap = new X({ color: 0xf7f7f7, roughness: 0.4 });
    for (let s of e.decor) {
      let p = s.pos.clone().sub(O), t = new J(), kind = k++ % 3;
      t.position.copy(p); t.rotation.y = s.ry + (k % 2 ? 0.15 : -0.12);
      if (kind === 0) {   // กล่องหมวกทรงกลมลายทาง + ฝา + ริบบิ้น
        let c = k % 3, body = new R(new re(0.16, 0.16, 0.2, 24), boxes[c]); body.position.y = 0.1; t.add(body);
        let lid = new R(new re(0.17, 0.17, 0.045, 24), lidM[c]); lid.position.y = 0.215; t.add(lid);
        let bow = new R(new vt(0.045, 0.012, 6, 14), lidM[(c + 1) % 3]); bow.rotation.x = Math.PI / 2; bow.position.y = 0.245; t.add(bow);
      } else if (kind === 1) {   // ผ้าขนหนูพับซ้อน 3 ผืน
        for (let q = 0; q < 3; q++) { let tw = ccsRoundedMesh(t, 0.3, 0.06, 0.22, 0.025, towel[(k + q) % 4], 0, 0.03 + q * 0.062, 0); tw.rotation.y = (q - 1) * 0.06; }
      } else {   // ขวดแชมพูหัวปั๊ม 2 ขวด
        for (let q = 0; q < 2; q++) {
          let bt = new R(new re(0.045, 0.05, 0.2, 14), bottle[(k + q) % 3]); bt.position.set(q * 0.12 - 0.06, 0.1, 0); t.add(bt);
          let pm = new R(new re(0.018, 0.022, 0.05, 10), cap); pm.position.set(q * 0.12 - 0.06, 0.225, 0); t.add(pm);
          let nz = new R(new ee(0.05, 0.014, 0.016), cap); nz.position.set(q * 0.12 - 0.04, 0.255, 0); t.add(nz);
        }
      }
      t.traverse((o) => o.isMesh && (o.castShadow = !0));
      g.add(t);
    }
  }
