  // ===== v327: มินิเกมตักปลาแบบสมจริง =====
  //   ปลาชุดเดียวกับตู้กระจกของซุ้ม (ccsMakeFish) ว่ายตัวโค้ง หางพลิ้ว ครีบอกกระพือ มีเงาบนพื้นอ่าง
  //   ที่ตักกระดาษ (poi) ขอบพลาสติก กระดาษสาเส้นใยโปร่งแสง เปียกแล้วหย่อนลง ขาดเป็นรูขอบหยัก ด้ามมีร่องกันลื่น
  //   อ่างพลาสติกขอบม้วน ผนังด้านในเข้มขึ้นตามความลึก พื้นอ่างลายแม่พิมพ์ ลายแสงใต้น้ำ 2 ชั้น ผิวน้ำมีคลื่น วงน้ำกระเพื่อม โต๊ะไม้
  const CCS_SCOOP_KIND = { kohaku: [0, 0, 0], gold: [3, 1, 0], demekin: [6, 1, 1], giant: [2, 0, 0] };   // [ลายผิว, หางพลิ้ว, ตาโปน]
  function ccsScoopFishV3(T) {
    const [skin, flowy, eyes] = CCS_SCOOP_KIND[T.k] ?? [0, 0, 0];
    const F = ccsMakeFish(.5 * T.size, 0, !1, { skin, flowy: !!flowy, bigEyes: !!eyes });
    F.g = F.fish; F.tail = F.tailPivot; F.sw = Math.random() * 6;
    return F;
  }
  // ท่าว่าย: ความถี่การส่ายหางตามความเร็ว · ตัวโค้งตามหาง · เลี้ยวแล้วหางสะบัดออกด้านนอก
  function ccsScoopSwim(f, dt, sp, turn) {
    f.sw += dt * (6 + sp * 10);
    const a = .08 + sp * .35 + Math.min(.4, Math.abs(turn) * .8);
    f.wag.value = f.sw; f.amp.value = f.L * Math.min(.18, a * .4);
    f.tailPivot.position.z = Math.sin(f.sw - 2.4) * f.amp.value;
    f.tailPivot.rotation.y = Math.sin(f.sw - 2.4) * Math.min(.8, a * 1.6) - turn * .25;
    f.g.rotation.set(0, -f.dir + Math.sin(f.sw) * .05, Math.sin(f.sw * .5) * .03);
    for (const p of f.pecs) p.piv.rotation.y = p.s * (.35 + .3 * Math.sin(f.sw * .55 + p.s));
  }
  // เงาปลาบนพื้นอ่าง (นุ่ม เลื่อนตามมุมแสง)
  function ccsScoopShadow(sc, s) {
    const tex = ccsScoopShadow.t ??= ccsArcTex(64, 64, (g, w, h) => {
      const r = g.createRadialGradient(w / 2, h / 2, 2, w / 2, h / 2, w / 2);
      r.addColorStop(0, "rgba(0,20,40,.85)"); r.addColorStop(.55, "rgba(0,20,40,.35)"); r.addColorStop(1, "rgba(0,20,40,0)");
      g.fillStyle = r; g.fillRect(0, 0, w, h);
    });
    const m = new R(ccsScoopShadow.geo ??= new Te(1, 1), new be({ map: tex, color: 0x0b2236, transparent: !0, opacity: .38, depthWrite: !1 }));
    m.rotation.x = -Math.PI / 2; m.scale.set(.46 * s, .17 * s, 1); sc.add(m);
    return m;
  }
  function ccsScoopShadowTick(f) {
    const sh = f.sh;
    if (!sh) return;
    sh.visible = f.alive && !f.fly;
    if (!sh.visible) return;
    const p = f.g.position, h = p.y + .56;
    sh.position.set(p.x - h * .17, -.553, p.z - h * .5);
    sh.rotation.z = -f.dir;
    sh.material.opacity = .42 - h * .3;
  }

  // ---------- ที่ตักกระดาษ (poi) ----------
  function ccsScoopPaperTex() {
    return ccsArcTex(256, 256, (g, w, h) => {
      g.fillStyle = "#fbfcfd"; g.fillRect(0, 0, w, h);
      for (let i = 0; i < 520; i++) {                      // เส้นใยกระดาษสา
        const x = Math.random() * w, y = Math.random() * h, a = Math.random() * 6.28, l = 6 + Math.random() * 26;
        g.strokeStyle = Math.random() < .55 ? "rgba(255,255,255,.55)" : "rgba(170,160,140,.22)";
        g.lineWidth = .4 + Math.random() * .9;
        g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a + .6) * l * .5, y + Math.sin(a + .6) * l * .5, x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke();
      }
      for (let i = 0; i < 1400; i++) { g.fillStyle = Math.random() < .5 ? "rgba(255,255,255,.25)" : "rgba(120,110,95,.08)"; g.fillRect(Math.random() * w, Math.random() * h, 1, 1); }
      g.strokeStyle = "rgba(200,170,120,.35)"; g.lineWidth = 7;   // รอยกาวติดขอบ
      g.beginPath(); g.arc(w / 2, h / 2, w / 2 - 4, 0, 7); g.stroke();
    });
  }
  function ccsScoopTornTex() {
    return ccsArcTex(256, 256, (g, w, h) => {
      g.fillStyle = "#fff"; g.fillRect(0, 0, w, h);
      g.fillStyle = "#000"; g.beginPath();
      const cx = w * .52, cy = h * .47, n = 46;
      for (let i = 0; i <= n; i++) {                        // รูขาดขอบหยักไม่เท่ากัน
        const a = i / n * 6.283, r = 62 + 26 * Math.sin(a * 3 + 1) + 14 * Math.sin(a * 7) + Math.random() * 16;
        i ? g.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r * .86) : g.moveTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r * .86);
      }
      g.fill();
      for (let i = 0; i < 9; i++) {                         // รอยแตกลามออกจากรู
        const a = Math.random() * 6.283; g.strokeStyle = "#000"; g.lineWidth = 2 + Math.random() * 3;
        g.beginPath(); g.moveTo(cx + Math.cos(a) * 70, cy + Math.sin(a) * 60); g.lineTo(cx + Math.cos(a + .1) * (100 + Math.random() * 20), cy + Math.sin(a + .1) * (90 + Math.random() * 15)); g.stroke();
      }
    });
  }
  function ccsScoopPoi(sc, A) {
    const poi = new J(); sc.add(poi);
    const pink = new X({ color: 0xff5c93, roughness: .32, metalness: 0 }), pinkD = new X({ color: 0xe3407a, roughness: .45 });
    // กรอบวงพลาสติก: หน้าตัดมีปีกแบนด้านบน ขอบมน
    const prof = [[.262, -.006], [.262, .016], [.268, .026], [.29, .029], [.303, .021], [.306, .006], [.298, -.006], [.262, -.006]].map(([x, y]) => new me(x, y));
    const ring = new R(new ks(prof, 64), pink); poi.add(ring);
    // กระดาษ: แผ่นกลมแบ่งวงซ้อน เพื่อให้หย่อนตรงกลางตอนเปียก
    const rings = 12, seg = 56, pos = [], uv = [], idx = [];
    for (let r = 0; r <= rings; r++) for (let s = 0; s <= seg; s++) {
      const rr = r / rings * .262, a = s / seg * 6.2832;
      pos.push(Math.cos(a) * rr, -.004, Math.sin(a) * rr); uv.push(.5 + Math.cos(a) * rr / .53, .5 + Math.sin(a) * rr / .53);
    }
    for (let r = 0; r < rings; r++) for (let s = 0; s < seg; s++) {
      const a = r * (seg + 1) + s, b = a + seg + 1;
      idx.push(a, a + 1, b, a + 1, b + 1, b);
    }
    const pg = new qe(); pg.setAttribute("position", new Je(new Float32Array(pos), 3)); pg.setAttribute("uv", new Je(new Float32Array(uv), 2)); pg.setIndex(idx); pg.computeVertexNormals();
    A.paperMat = new X({ map: ccsScoopPaperTex(), roughness: .95, transparent: !0, opacity: .74, side: Ke, depthWrite: !1 });
    A.paper = new R(pg, A.paperMat); poi.add(A.paper);
    A.paperR0 = pos.slice(); A.sag = 0;
    // ด้าม: แผ่นพลาสติกเรียวยาว ปลายมน มีรูแขวน ยกขึ้นหาผู้เล่น
    const hs = new mn();
    hs.moveTo(-.034, 0); hs.lineTo(-.03, .42); hs.quadraticCurveTo(-.03, .5, 0, .5); hs.quadraticCurveTo(.03, .5, .03, .42); hs.lineTo(.034, 0); hs.lineTo(-.034, 0);
    const hole = new So(); hole.absarc(0, .44, .011, 0, 6.2832, !0); hs.holes.push(hole);
    const hg = new yi(hs, { depth: .012, bevelEnabled: !0, bevelThickness: .003, bevelSize: .003, bevelSegments: 2, curveSegments: 16 });
    hg.translate(0, 0, -.006);
    const piv = new J(); piv.position.set(0, .012, .29); piv.rotation.x = -.32; poi.add(piv);
    const handle = new R(hg, pink); handle.rotation.x = Math.PI / 2; piv.add(handle);
    for (let i = 0; i < 6; i++) { const rib = new R(new ee(.052, .004, .008), pinkD); rib.position.set(0, .01, .24 + i * .028); piv.add(rib); }   // ร่องกันลื่น
    const neck = new R(new ee(.07, .02, .05), pink); neck.position.set(0, .004, .0); piv.add(neck);   // คอต่อด้ามกับวง
    A.hole = new J(); A.hole.visible = !1; poi.add(A.hole);
    A.poi = poi;
    return poi;
  }
  // กระดาษเปียก: ซีดโปร่งขึ้น หย่อนกลางลงตามความเปื่อย
  function ccsScoopPaperTick(A, dt, under) {
    const hp = Math.max(0, A.paperHP) / 100, wet = A.wet = Math.min(1, (A.wet ?? 0) + (under ? dt * 1.5 : -dt * .05));
    A.paperMat.color.setRGB(1 - .1 * wet, 1 - .07 * wet, 1 - .05 * wet);
    A.paperMat.opacity = A.torn ? .5 : .74 - wet * (.2 + (1 - hp) * .16);
    const sag = (A.torn ? .02 : wet * (.012 + (1 - hp) * .03)) + (under ? .004 : 0);
    if (Math.abs(sag - A.sag) < 1e-4) return;
    A.sag = sag;
    const p = A.paper.geometry.attributes.position, r0 = A.paperR0;
    for (let i = 0; i < p.count; i++) {
      const x = r0[i * 3], zz = r0[i * 3 + 2], u = (x * x + zz * zz) / (.262 * .262);
      p.setY(i, -.004 - sag * (1 - u) * (1 - u * .3));
    }
    p.needsUpdate = !0; A.paper.geometry.computeVertexNormals();
  }
  function ccsScoopTornLook(A) {
    A.paperMat.alphaMap = ccsScoopTornTex(); A.paperMat.alphaTest = .5; A.paperMat.needsUpdate = !0;
  }

  // ---------- อ่าง น้ำ พื้น โต๊ะ ----------
  function ccsScoopCaustTex(seed) {
    return ccsArcTex(256, 256, (g, w, h) => {
      const pts = [];
      for (let i = 0; i < 26; i++) pts.push([Math.random() * w, Math.random() * h]);
      const id = g.createImageData(w, h);
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        let d1 = 1e9, d2 = 1e9;
        for (const [px, py] of pts) for (let ox = -w; ox <= w; ox += w) for (let oy = -h; oy <= h; oy += h) {
          const dx = x - px - ox, dy = y - py - oy, d = dx * dx + dy * dy;
          if (d < d1) { d2 = d1; d1 = d; } else if (d < d2) d2 = d;
        }
        const e = Math.sqrt(d2) - Math.sqrt(d1), v = Math.max(0, 1 - e / (5 + seed)) ** 1.6 * 255, o = (y * w + x) * 4;
        id.data[o] = id.data[o + 1] = id.data[o + 2] = v; id.data[o + 3] = 255;
      }
      g.putImageData(id, 0, 0);
    });
  }
  function ccsScoopWaterNrm() {
    return ccsArcTex(128, 128, (g, w, h) => {
      const id = g.createImageData(w, h), H_ = (x, y) => {
        const u = x / w * 6.2832, v = y / h * 6.2832;
        return Math.sin(u * 2 + Math.sin(v * 3) * .6) * .5 + Math.sin(v * 3 + u) * .35 + Math.sin(u * 5 - v * 4) * .15 + Math.sin(u * 7 + v * 6 + 1) * .08;
      };
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        const dx = H_(x + 1, y) - H_(x - 1, y), dy = H_(x, y + 1) - H_(x, y - 1), n = new H(-dx * 3, -dy * 3, 1).normalize(), o = (y * w + x) * 4;
        id.data[o] = (n.x * .5 + .5) * 255; id.data[o + 1] = (n.y * .5 + .5) * 255; id.data[o + 2] = (n.z * .5 + .5) * 255; id.data[o + 3] = 255;
      }
      g.putImageData(id, 0, 0);
    });
  }
  function ccsScoopTub(sc, A) {
    // อ่างพลาสติกสีฟ้า ขอบม้วนหนา ผนังเอียง (หน้าตัดวาดเป็นเส้นแล้วหมุนรอบแกน)
    const prof = [[2.0, -.66], [2.06, -.63], [2.25, .02], [2.29, .07], [2.33, .12], [2.335, .16], [2.31, .19], [2.26, .2], [2.22, .18], [2.2, .13], [2.19, .09], [2.04, -.56], [1.98, -.57]];
    const tg = new ks(prof.map(([x, y]) => new me(x, y)), 96), p = tg.attributes.position, col = [];
    for (let i = 0; i < p.count; i++) {
      const y = p.getY(i), r = Math.hypot(p.getX(i), p.getZ(i)), inner = r < 2.2 + (y - .13) * .03 && y < .12;
      const k = inner && y < 0 ? Math.min(1, -y / .56) : 0;   // ผนังใต้น้ำเข้มขึ้นตามความลึก
      col.push(1 - .45 * k, 1 - .22 * k, 1 - .08 * k);
    }
    tg.setAttribute("color", new Je(new Float32Array(col), 3));
    ccsArcMesh(sc, tg, new X({ color: 0x2b80d9, roughness: .28, vertexColors: !0, side: Ke }));
    // พื้นอ่าง: พลาสติกลายวงแม่พิมพ์ รอยขีดข่วน ฝุ่นจาง ๆ
    const bottom = ccsArcTex(512, 512, (g, w, h) => {
      const r = g.createRadialGradient(w / 2, h / 2, 10, w / 2, h / 2, w / 2);
      r.addColorStop(0, "#4b9be0"); r.addColorStop(.75, "#3a87cf"); r.addColorStop(1, "#22629f");
      g.fillStyle = r; g.fillRect(0, 0, w, h);
      for (const [rr, a] of [[.18, .16], [.2, .1], [.46, .12], [.49, .08], [.8, .1], [.83, .07]]) {
        g.strokeStyle = "rgba(255,255,255," + a + ")"; g.lineWidth = 3; g.beginPath(); g.arc(w / 2, h / 2, rr * w / 2, 0, 7); g.stroke();
        g.strokeStyle = "rgba(0,30,70," + a + ")"; g.beginPath(); g.arc(w / 2, h / 2, rr * w / 2 + 3, 0, 7); g.stroke();
      }
      g.font = "bold 22px Mitr,sans-serif"; g.textAlign = "center"; g.fillStyle = "rgba(255,255,255,.12)"; g.fillText("CHOW CHOW FAIR", w / 2, h / 2 + 8);
      for (let i = 0; i < 140; i++) {                         // รอยขีดข่วนบาง ๆ
        const x = Math.random() * w, y = Math.random() * h, a = Math.random() * 6.28, l = 4 + Math.random() * 18;
        g.strokeStyle = "rgba(220,240,255,.12)"; g.lineWidth = .7; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke();
      }
      for (let i = 0; i < 900; i++) { g.fillStyle = "rgba(20,40,60,.12)"; g.fillRect(Math.random() * w, Math.random() * h, 1.5, 1.5); }
    });
    A.bottom = ccsArcMesh(sc, new gt(2.05, 72), new X({ map: bottom, roughness: .5 }), 0, -.56, 0); A.bottom.rotation.x = -Math.PI / 2;
    // ลายแสงใต้น้ำ 2 ชั้น เลื่อนสวนกัน
    A.causts = [];
    for (const [s, sp, op] of [[1, [.021, .013], .13], [2, [-.016, .018], .1]]) {
      const t = ccsScoopCaustTex(s); t.wrapS = t.wrapT = 1000; t.repeat.set(4.2 + s * .9, 4.2 + s * .9);
      const m = ccsArcMesh(sc, new gt(2.05, 72), new be({ map: t, color: 0xcff6ff, transparent: !0, opacity: op, blending: $i, depthWrite: !1 }), 0, -.548 + s * .002, 0);
      m.rotation.x = -Math.PI / 2; A.causts.push({ t, sp });
    }
    A.caust = A.causts[0].t;
    // ผิวน้ำ: ใสอมฟ้า มีคลื่นเล็ก ๆ สะท้อนแสงโคม
    const nrm = ccsScoopWaterNrm(); nrm.colorSpace = ""; nrm.wrapS = nrm.wrapT = 1000; nrm.repeat.set(5, 5);
    A.waterNrm = nrm;
    A.water = ccsArcMesh(sc, new gt(2.19, 96), new X({ color: 0x5fc0ea, roughness: .05, metalness: .1, normalMap: nrm, normalScale: new me(.45, .45), transparent: !0, opacity: .3, depthWrite: !1 }), 0, 0, 0);
    A.water.rotation.x = -Math.PI / 2;
    // น้ำใต้ผิว: ฟ้าจาง ๆ ให้ดูมีความลึก
    const deep = ccsArcMesh(sc, new gt(2.12, 72), new be({ color: 0x1e6fae, transparent: !0, opacity: .12, depthWrite: !1 }), 0, -.3, 0); deep.rotation.x = -Math.PI / 2;
    // โต๊ะไม้กระดาน
    const wood = ccsArcTex(512, 256, (g, w, h) => {
      for (let i = 0; i < 6; i++) {
        const y0 = i * h / 6, base = ["#6e4326", "#77492a", "#663d22", "#734729", "#6a4124", "#7a4b2b"][i];
        g.fillStyle = base; g.fillRect(0, y0, w, h / 6);
        for (let k = 0; k < 26; k++) {
          g.strokeStyle = "rgba(40,22,10," + (.08 + Math.random() * .12) + ")"; g.lineWidth = .8 + Math.random();
          const yy = y0 + Math.random() * h / 6; g.beginPath(); g.moveTo(0, yy);
          for (let x = 0; x <= w; x += 32) g.lineTo(x, yy + Math.sin(x * .02 + k) * 2);
          g.stroke();
        }
        g.fillStyle = "rgba(20,10,4,.6)"; g.fillRect(0, y0, w, 2);
      }
    });
    wood.wrapS = wood.wrapT = 1000; wood.repeat.set(2, 2.5);
    ccsArcMesh(sc, new ee(7, .2, 5), new X({ map: wood, roughness: .75 }), 0, -.76, 0);
    A.ripples = [];
  }
  // วงน้ำกระเพื่อมตอนจุ่ม/ยก
  function ccsScoopRipple(A, x, zz, s = 1) {
    const geo = ccsScoopRipple.g ??= new vt(1, .012, 3, 64);
    const m = new R(geo, new be({ color: 0xe8f8ff, transparent: !0, opacity: .5, blending: $i, depthWrite: !1 }));
    m.rotation.x = Math.PI / 2; m.position.set(x, .004, zz); A.scene.add(m);
    A.ripples.push({ m, t: 0, s });
    if (A.ripples.length > 10) { const o = A.ripples.shift(); A.scene.remove(o.m); o.m.material.dispose(); }
  }
  function ccsScoopWaterTick(A, dt) {
    const t = A.t;
    for (const c of A.causts ?? []) c.t.offset.set(t * c.sp[0], t * c.sp[1]);
    A.waterNrm && A.waterNrm.offset.set(t * .012, -t * .009);
    for (let i = (A.ripples ?? []).length - 1; i >= 0; i--) {
      const r = A.ripples[i]; r.t += dt;
      const u = r.t / 1.4, sc = (.12 + u * .75) * r.s;
      r.m.scale.set(sc, sc, 1); r.m.material.opacity = .5 * (1 - u);
      if (u >= 1) { A.scene.remove(r.m); r.m.material.dispose(); A.ripples.splice(i, 1); }
    }
  }
