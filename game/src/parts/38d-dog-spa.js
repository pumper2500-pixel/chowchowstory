  // ===== v321: ร้านอาบน้ำตัดขน • DOG SPA & GROOMING — ภายนอก (หลังคาโค้งกระเบื้องเกล็ดชมพู) + ของตกแต่งภายใน ตามรูปตัวอย่าง =====
  //   ด้านหน้าหันไป +Z (ทางเดิน) · ตัวร้านลึกไปทาง -Z · ประตูอยู่กลาง จุดเข้าร้านเดิม (def.z+.9)
  function ccsSpaArchShape(hw, rise) {   // โค้งหลังคา (เส้นโค้งระฆัง) จาก -hw ถึง +hw สูง rise
    const s = new mn();
    s.moveTo(-hw, 0);
    s.bezierCurveTo(-hw * 0.95, rise * 4 / 3, hw * 0.95, rise * 4 / 3, hw, 0);
    return s;
  }
  function ccsSpaArchY(hw, rise, x) {   // ความสูงของโค้งหลังคาที่ตำแหน่ง x
    let best = 0, bd = 1e9;
    for (let i = 0; i <= 80; i++) {
      const t = i / 80, u = 1 - t,
        px = u * u * u * -hw + 3 * u * u * t * -hw * 0.95 + 3 * u * t * t * hw * 0.95 + t * t * t * hw,
        py = 3 * u * u * t * rise * 4 / 3 + 3 * u * t * t * rise * 4 / 3;
      Math.abs(px - x) < bd && ((bd = Math.abs(px - x)), (best = py));
    }
    return best;
  }
  function ccsSpaTileTex() {   // กระเบื้องเกล็ดปลาสีชมพู (เหลื่อมแถว)
    return (ccsSpaTileTex.t ??= (() => {
      const t = ccsTexC(256, 256, (g, w, h) => {
        g.fillStyle = "#c9707a"; g.fillRect(0, 0, w, h);
        for (let row = 0; row < 9; row++) for (let col = -1; col < 5; col++) {
          const x = col * 64 + (row % 2 ? 32 : 0) + 32, y = row * 32 - 8;
          const gr = g.createLinearGradient(0, y - 30, 0, y + 30);
          gr.addColorStop(0, "#f2a3a6"); gr.addColorStop(.75, "#e48b91"); gr.addColorStop(1, "#b9616c");
          g.fillStyle = gr; g.beginPath(); g.arc(x, y, 31, 0, Math.PI); g.lineTo(x - 31, y - 30); g.lineTo(x + 31, y - 30); g.closePath(); g.fill();
          g.strokeStyle = "rgba(120,50,60,.55)"; g.lineWidth = 2.5; g.beginPath(); g.arc(x, y, 31, 0, Math.PI); g.stroke();
          g.fillStyle = "rgba(255,225,225,.35)"; g.beginPath(); g.ellipse(x - 8, y + 10, 12, 5, -.3, 0, 7); g.fill();
        }
      });
      t.wrapS = t.wrapT = gn; t.repeat.set(1, 1);
      return t;
    })());
  }
  function ccsSpaSignTex() {   // ป้ายชื่อร้าน 2 บรรทัด
    return (ccsSpaSignTex.t ??= ccsTexC(1024, 300, (g, w, h) => {
      g.fillStyle = "#fbefdc"; g.fillRect(0, 0, w, h);
      g.strokeStyle = "#8a5638"; g.lineWidth = 10; g.strokeRect(14, 14, w - 28, h - 28);
      g.textAlign = "center"; g.textBaseline = "middle";
      g.fillStyle = "#6e3b2a"; g.font = "700 128px Mitr, sans-serif"; g.fillText("ร้านอาบน้ำตัดขน", w / 2, h * .42, w - 80);
      g.fillStyle = "#9a5a44"; g.font = "600 46px Mitr, sans-serif"; g.fillText("DOG SPA & GROOMING • SALON & BOUTIQUE", w / 2, h * .8, w - 80);
    }));
  }
  function ccsSpaPawTex(bg = "#fbefdc", fg = "#d9768a") {
    const key = bg + fg;
    ccsSpaPawTex.m ??= {};
    return (ccsSpaPawTex.m[key] ??= ccsTexC(256, 256, (g, w, h) => {
      g.fillStyle = bg; g.fillRect(0, 0, w, h);
      g.fillStyle = fg;
      g.beginPath(); g.ellipse(128, 150, 50, 42, 0, 0, 7); g.fill();
      for (const [x, y, r] of [[70, 92, 20], [108, 66, 22], [148, 66, 22], [186, 92, 20]]) (g.beginPath(), g.ellipse(x, y, r * .85, r, 0, 0, 7), g.fill());
    }));
  }
  function ccsSpaChalkTex() {
    return (ccsSpaChalkTex.t ??= ccsTexC(256, 320, (g, w, h) => {
      g.fillStyle = "#2f3833"; g.fillRect(0, 0, w, h);
      g.fillStyle = "#f6efe2"; g.textAlign = "center"; g.font = "700 64px Mitr, sans-serif";
      g.fillText("DOG", w / 2, 92); g.fillText("SPA", w / 2, 160);
      g.font = "500 26px Mitr, sans-serif"; g.fillStyle = "#f3b6c2"; g.fillText("อาบน้ำ • ตัดขน", w / 2, 218);
      g.fillStyle = "#f6efe2"; g.beginPath(); g.ellipse(128, 276, 22, 18, 0, 0, 7); g.fill();
      for (const [x, y] of [[100, 250], [116, 238], [140, 238], [156, 250]]) (g.beginPath(), g.arc(x, y, 8, 0, 7), g.fill());
    }));
  }
  function ccsSpaStripeTex() {   // ผ้ากันสาดลายทางชมพู-ขาว
    return (ccsSpaStripeTex.t ??= ccsTexC(256, 32, (g, w, h) => {
      for (let i = 0; i < 16; i++) ((g.fillStyle = i % 2 ? "#fff7f2" : "#ef9aa7"), g.fillRect(i * 16, 0, 16, h));
    }));
  }
  // หน้าต่างโค้ง (สี่เหลี่ยม + ครึ่งวงกลมด้านบน) หันหน้า +Z ในกลุ่ม p · x,y0 = กลางล่าง
  function ccsSpaArchWin(p, x, y0, wd, ht, z, glass, frame, opt = {}) {
    const r = wd / 2, s = new mn();
    s.moveTo(-r, 0); s.lineTo(r, 0); s.lineTo(r, ht); s.absarc(0, ht, r, 0, Math.PI, !1); s.lineTo(-r, 0);
    const pane = new R(new yi(s, { depth: .02, bevelEnabled: !1, curveSegments: 16 }), glass);
    pane.position.set(x, y0, z - .02); p.add(pane);
    const t = opt.t ?? .055, d = opt.d ?? .09;
    const side = (sx) => ccsRoundedMesh(p, t, ht, d, .015, frame, x + sx * r, y0 + ht / 2, z + .02);
    side(-1); side(1);
    ccsRoundedMesh(p, wd + .16, .07, d + .07, .02, frame, x, y0 - .02, z + .04);
    const top = new R(new vt(r, t / 2, 8, 24, Math.PI), frame); top.position.set(x, y0 + ht, z + .02); p.add(top);
    if (opt.bars !== !1) {
      ccsRoundedMesh(p, .03, ht + r * .92, .04, .01, frame, x, y0 + (ht + r * .92) / 2, z + .02);
      ccsRoundedMesh(p, wd, .03, .04, .01, frame, x, y0 + ht * (opt.cross ?? .55), z + .02);
      for (const a of [Math.PI / 4, Math.PI * 3 / 4]) {
        const bar = ccsRoundedMesh(p, .028, r * .95, .035, .01, frame, x + Math.cos(a) * r * .47, y0 + ht + Math.sin(a) * r * .47, z + .02);
        bar.rotation.z = a - Math.PI / 2;
      }
    }
    return pane;
  }
  function ccsSpaBush(p, x, z, s = 1, flowers = 0xf28aa5) {
    const leaf = Ae(0x5f8f4a, .85), leaf2 = Ae(0x78a85a, .85), fl = Ae(flowers, .6), fl2 = Ae(0xfff1f3, .6);
    for (let i = 0; i < 4; i++) {
      const b = new R(new we(.26 * s, 12, 9), i % 2 ? leaf : leaf2);
      b.position.set(x + Math.cos(i * 1.9) * .17 * s, .2 * s + (i % 2) * .06 * s, z + Math.sin(i * 1.9) * .12 * s); b.scale.y = .8; p.add(b);
    }
    for (let i = 0; i < 9; i++) {
      const f = new R(new we(.04 * s, 8, 6), i % 3 ? fl : fl2);
      f.position.set(x + Math.cos(i * 2.4) * .26 * s, .3 * s + (i % 4) * .04 * s, z + Math.sin(i * 2.4) * .2 * s); p.add(f);
    }
  }
  function ccsSpaFlowerBox(p, x, y, z, w) {
    ccsRoundedMesh(p, w, .2, .26, .03, Ae(0x8b5a3c, .7), x, y, z);
    const leaf = Ae(0x6d9b4f, .85), pink = Ae(0xf08aa3, .6), white = Ae(0xfff4f4, .6);
    for (let i = 0; i < 6; i++) {
      const b = new R(new we(.11, 10, 8), leaf); b.position.set(x - w / 2 + .1 + i * (w - .2) / 5, y + .14, z); b.scale.set(1.2, .8, 1); p.add(b);
    }
    for (let i = 0; i < 11; i++) {
      const f = new R(new we(.035, 8, 6), i % 3 ? pink : white); f.position.set(x - w / 2 + .08 + i * (w - .16) / 10, y + .22 + (i % 2) * .04, z + (i % 2 ? .07 : -.04)); p.add(f);
    }
  }
  // v322: รวมวัสดุที่ค่าเหมือนกันทุกอย่างให้เป็นตัวเดียว (ยกเว้นตัวที่เปลี่ยนค่าตอนเล่น เช่นไฟกลางคืน · วัสดุโปร่งใส · shader พิเศษ)
  function ccsDedupeMats(root, keep = new Set()) {
    const seen = new Map(), base = jn.prototype.onBeforeCompile;
    const one = (m) => {
      if (!m || keep.has(m) || m.transparent || m.onBeforeCompile !== base || m.userData.noDedupe || !m.isMeshStandardMaterial) return m;
      const k = [m.type, m.color?.getHex(), m.map?.uuid, m.roughness, m.metalness, m.emissive?.getHex(), m.emissiveIntensity,
        m.emissiveMap?.uuid, m.normalMap?.uuid, m.roughnessMap?.uuid, m.bumpMap?.uuid, m.alphaMap?.uuid, m.envMap?.uuid,
        m.side, m.vertexColors, m.flatShading, m.opacity, m.alphaTest, m.wireframe, m.polygonOffset, m.depthWrite].join("/");
      const hit = seen.get(k);
      return hit ?? (seen.set(k, m), m);
    };
    root.traverse((o) => {
      if (!o.isMesh || o.userData.noMerge) return;
      o.material = Array.isArray(o.material) ? o.material.map(one) : one(o.material);
    });
    return seen.size;
  }
  function ccsDogSpaFacade(def, scene) {
    const g = new J(); g.position.set(def.x, 0, def.z);
    const w = def.w, d = def.d, WH = 3.0, FW = -.42, RW = w / 2 + .38, RISE = 2.25;
    const nightM = [];
    const cream = Ae(0xf7ebda, .82), timber = new X({ map: Cn(0xa77450, "#7a4f35"), roughness: .72 }),
      dark = Ae(0x6b4430, .7), stone = Ae(0xcfc2b2, .92), stone2 = Ae(0xb9ab9a, .92),
      rose = Ae(0xd88690, .6), gold = Ae(0xd4a44c, .32, { metalness: .65 }), iron = Ae(0x3b3533, .45, { metalness: .4 });
    const glassM = new X({ color: 0xf5dcae, emissive: 0xffc77a, emissiveIntensity: .12, roughness: .28 });
    const lampM = new X({ color: 0xffe2b0, emissive: 0xffb662, emissiveIntensity: .2 });
    const box = (a, b, c, m, x, y, z, r = .02) => ccsRoundedMesh(g, a, b, c, r, m, x, y, z);
    // ฐานหิน + ผนังครีม
    box(w + .14, .45, d - .4, stone, 0, .225, -(d - .4) / 2 + FW + .02, .04);
    box(w, WH - .45, d - .52, cream, 0, .45 + (WH - .45) / 2, -(d - .52) / 2 + FW, .02);
    // หน้าจั่วโค้ง (ผนังครีมใต้หลังคา) หน้า-หลัง
    for (const [z, dep] of [[FW - .06, .08], [FW - d + .5, .08]]) {
      const gab = new R(new yi(ccsSpaArchShape(w / 2, RISE - .12), { depth: dep, bevelEnabled: !1, curveSegments: 24 }), cream);
      gab.position.set(0, WH - .05, z); g.add(gab);
    }
    // โครงไม้ (half-timber)
    for (const sx of [-1, 1]) {
      box(.16, WH - .45, .16, timber, sx * (w / 2 - .02), .45 + (WH - .45) / 2, FW + .03);
      box(.16, WH - .45, .16, timber, sx * (w / 2 - .02), .45 + (WH - .45) / 2, FW - d + .52);
      box(.12, WH - .45, .12, timber, sx * 3.0, .45 + (WH - .45) / 2, FW + .05);
      for (const z of [-1.0, -2.95, -4.9]) box(.12, WH - .45, .12, timber, sx * (w / 2 + .03), .45 + (WH - .45) / 2, FW + z + .45);
      box(.14, .1, d - .5, timber, sx * (w / 2 + .03), .53, FW - (d - .52) / 2);
      box(.14, .12, d - .5, timber, sx * (w / 2 + .03), WH - .06, FW - (d - .52) / 2);
    }
    box(w + .1, .14, .16, timber, 0, WH - .06, FW + .06);
    // เส้นโค้งไม้ใต้ชายคาหน้าจั่ว
    const ccsSpaBand = (hw, rise, t) => {
      const s = new mn(), op = ccsSpaArchShape(hw, rise).getPoints(36), ip = ccsSpaArchShape(hw - t, rise - t).getPoints(36).reverse();
      s.moveTo(op[0].x, op[0].y); for (const q of op) s.lineTo(q.x, q.y);
      for (const q of ip) s.lineTo(q.x, q.y); s.closePath(); return s;
    };
    const archTrim = new R(new yi(ccsSpaBand(w / 2 + .02, RISE - .1, .15), { depth: .1, bevelEnabled: !1 }), timber);
    archTrim.position.set(0, WH - .05, FW + .0); g.add(archTrim);
    // หลังคาโค้ง กระเบื้องเกล็ดชมพู
    const roofShape = ccsSpaBand(RW, RISE, .2);
    const roofDepth = d + .25;
    const roof = new R(new yi(roofShape, { depth: roofDepth, bevelEnabled: !1, curveSegments: 40 }), [rose, new X({ map: ccsSpaTileTex(), roughness: .6 })]);
    roof.position.set(0, WH - .12, FW - d + .32); g.add(roof);
    const eave = new R(new yi(roofShape, { depth: .07, bevelEnabled: !1 }), Ae(0xb8636e, .6));
    eave.position.set(0, WH - .12, FW - d + .32 + roofDepth); g.add(eave);
    // หน้าต่างใต้หลังคา (dormer) สองข้าง
    for (const sx of [-1, 1]) for (const z of [FW - 1.55, FW - 3.85]) {
      const dm = new J(), ax = 2.55;
      dm.position.set(sx * ax, WH - .12 + ccsSpaArchY(RW, RISE, ax) - .45, z); dm.rotation.y = sx * Math.PI / 2; g.add(dm);
      ccsRoundedMesh(dm, 1.0, 1.05, 1.3, .03, cream, 0, .52, -.55);
      for (const px of [-.47, .47]) ccsRoundedMesh(dm, .09, 1.05, .1, .02, timber, px, .52, .07);
      ccsSpaArchWin(dm, 0, .22, .5, .42, .1, glassM, timber, { cross: .5 });
      const dr = new R(new yi(ccsSpaArchShape(.62, .38), { depth: 1.45, bevelEnabled: !1, curveSegments: 16 }), [Ae(0xb8636e, .6), new X({ map: ccsSpaTileTex(), roughness: .6 })]);
      dr.position.set(0, 1.02, -1.25); dm.add(dr);
    }
    // ประตูโค้ง (บานคู่ กระจกบน) + ซุ้มไม้ + ผ้ากันสาดโดมลายทาง
    const DW = 1.46, DH = 2.0, DR = DW / 2, DY = .07;
    for (const sx of [-1, 1]) {
      const leafS = new mn(); leafS.moveTo(0, 0); leafS.lineTo(DR - .03, 0); leafS.lineTo(DR - .03, DH);
      leafS.absarc(0, DH, DR - .03, 0, Math.PI / 2, !1); leafS.lineTo(0, 0);
      const leaf = new R(new yi(leafS, { depth: .06, bevelEnabled: !1, curveSegments: 12 }), Ae(0x8c5a3d, .62));
      leaf.position.set(0, DY, FW + .05); leaf.scale.x = sx; g.add(leaf);
      const pane = new R(new Te(DR - .24, DH * .6), glassM); pane.position.set(sx * (DR / 2 + .015), DY + DH * .6, FW + .115); g.add(pane);
      box(.04, .24, .05, gold, sx * .1, DY + DH * .45, FW + .14);
      box(.18, DH + .05, .2, timber, sx * (DR + .2), DY + DH / 2, FW + .1);
    }
    const portal = new R(new vt(DR + .2, .09, 10, 30, Math.PI), timber); portal.position.set(0, DY + DH, FW + .1); g.add(portal);
    const aw = new R(new we(.95, 28, 8, 0, Math.PI, 0, Math.PI / 2), new X({ map: ccsSpaStripeTex(), roughness: .7, side: Ke }));
    aw.scale.set(1, .62, .78); aw.position.set(0, DY + DH + .55, FW + .12); g.add(aw);
    for (let i = 0; i <= 12; i++) {
      const a = i / 12 * Math.PI, sc = new R(new we(.075, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), i % 2 ? Ae(0xfff7f2, .7) : Ae(0xef9aa7, .7));
      sc.rotation.x = Math.PI; sc.scale.y = .9; sc.position.set(-Math.cos(a) * .95, DY + DH + .55, FW + .12 + Math.sin(a) * .95 * .78); g.add(sc);
    }
    // โคมไฟผนังข้างประตู
    for (const sx of [-1, 1]) {
      box(.06, .06, .22, iron, sx * 1.33, 2.15, FW + .16);
      box(.17, .26, .17, lampM, sx * 1.33, 2.0, FW + .3);
      box(.22, .035, .22, iron, sx * 1.33, 1.86, FW + .3, .01);
      for (const cx of [-.09, .09]) for (const cz of [-.09, .09]) box(.025, .28, .025, iron, sx * 1.33 + cx, 2.0, FW + .3 + cz, .008);
      const cap = new R(new yt(.16, .13, 4), iron); cap.position.set(sx * 1.33, 2.21, FW + .3); cap.rotation.y = Math.PI / 4; g.add(cap);
    }
    // หน้าต่างโค้งด้านหน้า + กระบะดอกไม้
    for (const sx of [-1, 1]) {
      ccsSpaArchWin(g, sx * 2.08, 1.0, .98, 1.12, FW + .08, glassM, timber);
      ccsSpaFlowerBox(g, sx * 2.08, .86, FW + .25, 1.1);
    }
    // หน้าต่างโค้งด้านข้าง
    for (const sx of [-1, 1]) {
      const side = new J(); side.position.set(sx * (w / 2 + .01), 0, 0); side.rotation.y = sx * Math.PI / 2; g.add(side);
      for (const z of [FW - 1.95, FW - 3.95]) {
        ccsSpaArchWin(side, -sx * z, 1.0, .9, 1.05, .06, glassM, timber);
        ccsSpaFlowerBox(side, -sx * z, .86, .22, 1.0);
      }
    }
    // ป้ายชื่อร้าน + ไฟหลอดรอบป้าย + ป้ายรอยเท้ามีฟองสบู่
    const signM = new X({ map: ccsSpaSignTex(), emissiveMap: ccsSpaSignTex(), emissive: 0xffffff, emissiveIntensity: .16, roughness: .55 });
    nightM.push({ m: signM, day: .16, night: .62 });
    box(3.5, 1.02, .1, timber, 0, 3.78, FW + .14, .05);
    const sign = new R(new Te(3.3, .9), signM); sign.position.set(0, 3.78, FW + .2); g.add(sign);
    const bulbM = new X({ color: 0xfff1cc, emissive: 0xffd27a, emissiveIntensity: .35, roughness: .3 });
    nightM.push({ m: bulbM, day: .35, night: 1.6 });
    for (let i = 0; i < 30; i++) {
      const u = i / 30, per = 2 * (3.38 + .94); let px, py, q = u * per;
      q < 3.38 ? ((px = -1.69 + q), (py = .47)) : q < 3.38 + .94 ? ((px = 1.69), (py = .47 - (q - 3.38))) : q < 6.76 + .94 ? ((px = 1.69 - (q - 4.32)), (py = -.47)) : ((px = -1.69), (py = -.47 + (q - 7.7)));
      const b = new R(new we(.034, 8, 6), bulbM); b.position.set(px, 3.78 + py, FW + .22); g.add(b);
    }
    const plaque = new R(new re(.42, .42, .07, 28), timber); plaque.rotation.x = Math.PI / 2; plaque.position.set(0, 4.62, FW + .1); g.add(plaque);
    const paw = new R(new gt(.36, 28), new X({ map: ccsSpaPawTex(), roughness: .6 })); paw.position.set(0, 4.62, FW + .14); g.add(paw);
    const bubM = new X({ color: 0xdff3ff, roughness: .1, transparent: !0, opacity: .55 });
    for (const [x, y, r] of [[.52, 4.86, .08], [.62, 4.62, .06], [-.52, 4.82, .07], [.4, 4.98, .045], [-.62, 4.58, .05]]) {
      const b = new R(new we(r, 12, 9), bubM); b.position.set(x, y, FW + .2); g.add(b);
    }
    // กังหันลมบนหลังคา: ลูกหมาในอ่างอาบน้ำ + ลูกศร
    const vane = new J(); vane.position.set(0, WH - .12 + RISE, FW - 1.0); g.add(vane);
    const pole = new R(new re(.025, .03, .75, 8), gold); pole.position.y = .37; vane.add(pole);
    const arrow = new J(); arrow.position.y = .58; arrow.rotation.y = .5; vane.add(arrow);
    ccsRoundedMesh(arrow, .9, .03, .03, .01, gold, 0, 0, 0);
    const tip = new R(new yt(.07, .16, 4), gold); tip.rotation.z = -Math.PI / 2; tip.position.x = .5; arrow.add(tip);
    ccsRoundedMesh(arrow, .02, .16, .16, .01, gold, -.42, 0, 0);
    const tubFix = new R(new re(.26, .2, .16, 18), gold); tubFix.position.y = .86; vane.add(tubFix);
    const pupHead = new R(new we(.11, 12, 9), gold); pupHead.position.set(.05, 1.02, 0); vane.add(pupHead);
    for (const ez of [-.07, .07]) { const ear = new R(new yt(.04, .07, 6), gold); ear.position.set(.05, 1.12, ez); vane.add(ear); }
    for (const [x, y] of [[-.15, 1.03], [-.07, 1.08], [.16, 1.0]]) { const b = new R(new we(.035, 8, 6), gold); b.position.set(x, y, .05); vane.add(b); }
    // ระเบียงไม้หน้าร้าน + พรมรอยเท้า + บันไดขั้นเดียว
    const deck = new X({ map: Cn(0xb58357, "#83583c"), roughness: .78 });
    box(4.4, .07, 1.18, deck, 0, .035, FW + .58, .03);
    for (let i = 0; i < 9; i++) box(.012, .075, 1.16, Ae(0x7a5035, .8), -2.0 + i * .5, .04, FW + .58, .004);
    box(2.6, .045, .34, deck, 0, .022, FW + 1.3, .02);
    const mat = new R(new Te(.95, .55), new X({ map: ccsSpaPawTex("#e6cfa6", "#a2714b"), roughness: .95 }));
    mat.rotation.x = -Math.PI / 2; mat.position.set(0, .075, FW + .5); g.add(mat);
    // ทางเดินหินกลม
    for (let i = 0; i < 5; i++) {
      const sx = (i % 2 ? .38 : -.34) + Math.sin(i * 2.3) * .12, sz = FW + 1.75 + i * .38;
      const st = new R(new re(.24 + (i % 3) * .03, .26 + (i % 3) * .03, .04, 10), i % 2 ? stone : stone2); st.position.set(sx, .02, sz); st.rotation.y = i; g.add(st);
    }
    // ป้ายกระดานดำตั้งพื้น DOG SPA
    const chalk = new J(); chalk.position.set(2.45, 0, FW + 1.15); chalk.rotation.y = -.35; g.add(chalk);
    const face = new X({ map: ccsSpaChalkTex(), roughness: .9 });
    for (const sz of [1, -1]) {
      const fr = new J(); fr.position.z = sz * .15; fr.rotation.x = sz * -.2; chalk.add(fr);
      ccsRoundedMesh(fr, .66, .86, .035, .015, timber, 0, .5, 0);
      const bd = new R(new Te(.56, .74), face); bd.position.set(0, .5, sz * .02); sz < 0 && (bd.rotation.y = Math.PI); fr.add(bd);
    }
    // อ่างล้างเท้าหินพร้อมก๊อก (มุมซ้าย) + รถเข็นผ้าขนหนู/แชมพู
    const ft = new J(); ft.position.set(-w / 2 - .75, 0, FW + .15); g.add(ft);
    ccsRoundedMesh(ft, .34, 1.05, .3, .06, stone, 0, .52, -.15);
    const basin = new R(new ks([[0, .0], [.4, .0], [.44, .05], [.42, .28], [.36, .28], [.36, .08], [0, .08]].map((v) => new me(...v)), 24), stone2);
    basin.position.set(0, .02, .12); basin.scale.z = .8; ft.add(basin);
    const water = new R(new gt(.35, 24), Ae(0x8fcbe0, .12, { transparent: !0, opacity: .8 })); water.rotation.x = -Math.PI / 2; water.scale.y = .8; water.position.set(0, .24, .12); ft.add(water);
    ccsDesignTube(ft, [[0, .9, -.02], [0, .96, .1], [0, .92, .2], [0, .82, .24]], .025, Ae(0xa9b5b8, .25, { metalness: .7 }));
    const cart = new J(); cart.position.set(-2.35, 0, FW + 1.0); cart.rotation.y = .25; g.add(cart);
    const cw = Ae(0x9c6a45, .7);
    for (const y of [.25, .62]) ccsRoundedMesh(cart, .8, .05, .42, .015, cw, 0, y, 0);
    for (const x of [-.37, .37]) for (const z of [-.18, .18]) ccsRoundedMesh(cart, .04, .7, .04, .01, cw, x, .37, z);
    for (const x of [-.37, .37]) { const wh = new R(new re(.06, .06, .03, 12), iron); wh.rotation.x = Math.PI / 2; wh.position.set(x, .06, .2); cart.add(wh); }
    for (let i = 0; i < 3; i++) ccsRoundedMesh(cart, .24, .07, .3, .03, [Ae(0xf3b3c0, .9), Ae(0xfff6ee, .9), Ae(0xbfe0e8, .9)][i], -.24 + i * .02, .31 + i * .07, 0, .03);
    for (let i = 0; i < 4; i++) {
      const bt = new R(new re(.04, .045, .2, 10), [Ae(0xf28fb0, .4), Ae(0x9ad3e0, .4), Ae(0xfff2c9, .4), Ae(0xc7a6e6, .4)][i]);
      bt.position.set(.08 + i * .08, .75, (i % 2) * .08 - .04); cart.add(bt);
    }
    // พุ่มไม้ดอกชมพูรอบร้าน
    for (const [x, z, s] of [[-w / 2 - .25, FW + .55, 1], [w / 2 + .25, FW + .45, 1.1], [-w / 2 - .2, FW - 2.9, .9], [w / 2 + .2, FW - 2.9, .9], [-3.25, FW + 1.35, .7], [3.4, FW + 1.3, .7]]) ccsSpaBush(g, x, z, s);
    Lo(g);
    // v322: วัสดุหน้าตาเหมือนกันใช้ตัวเดียวกัน → ตอนรวม mesh ร้านนี้เหลือ draw call ราว ๆ ครึ่งเดียว (ภาพเหมือนเดิม)
    ccsDedupeMats(g, new Set([glassM, lampM, ...nightM.map((n) => n.m)]));
    def.fz = def.z; def.top = WH + RISE; g.userData.prop = "shop"; scene.add(g);
    const W = (x, z, hw, hd) => ({ x: def.x + x, z: def.z + z, hw, hd });
    return {
      group: g, door: new H(def.x, 0, def.z + .9), glassM, lampM, nightM, glassF: ccsClearGlass(), vitrine: [],
      solid: { x: def.x, z: def.z - d / 2, hw: w / 2 + .3, hd: d / 2 + .35 },
      extra: [W(-w / 2 - .75, FW + .1, .42, .38), W(-2.35, FW + 1.0, .45, .3), W(2.45, FW + 1.15, .38, .26)],
    };
  }
  // ---- ภายใน: ห้องอาบน้ำ (อ่างขาตั้ง 2 อ่าง ผนังกระเบื้องชมพู) · โซนตัดขน (โต๊ะ 2 ตัว กระจกกลมไฟรอบ) · ตู้โบว์ · พรมกลม · ราวเสื้อคลุม · ที่นอน · ไฟประดับเพดานโค้ง ----
  function ccsDogSpaInterior(a) {
    const g = a.group, W = a.W / 2, D = a.D / 2, O = a.origin;
    const timber = new X({ map: Cn(0xb07c55, "#7d5236"), roughness: .7 }), pink = Ae(0xf3c6cf, .6), pink2 = Ae(0xe79aab, .6),
      cream = Ae(0xfbefe3, .6), chrome = Ae(0xc4ccd0, .22, { metalness: .7 }), brass = Ae(0xd0a45a, .3, { metalness: .6 });
    const add = (w, h, d, r, m, x, y, z) => ccsRoundedMesh(g, w, h, d, r, m, x, y, z);
    const solid = (x, z, hw, hd) => a.solids.push({ x: O.x + x, z: O.z + z, hw, hd });
    // เพดานโค้ง: ซี่ไม้โค้งพาดซ้าย-ขวา + ไฟหลอดห้อยเป็นสาย
    const H0 = 4.6;
    for (const z of [-4.6, -1.5, 1.6, 4.6]) {
      const rib = new R(new yi((() => {
        const o = ccsSpaArchShape(W, .9), s = new mn(); const op = o.getPoints(30), ip = ccsSpaArchShape(W - .16, .78).getPoints(30).reverse();
        s.moveTo(op[0].x, op[0].y); for (const q of op) s.lineTo(q.x, q.y); for (const q of ip) s.lineTo(q.x, q.y); s.closePath(); return s;
      })(), { depth: .14, bevelEnabled: !1 }), timber);
      rib.position.set(0, H0 - .95, z - .07); rib.userData.noMerge = !0; g.add(rib);
      for (const sx of [-1, 1]) add(.16, H0 - .95, .16, .03, timber, sx * (W - .1), (H0 - .95) / 2, z);
    }
    const bulbM = new X({ color: 0xfff3d1, emissive: 0xffd58a, emissiveIntensity: 1.2, roughness: .3 }), wire = Ae(0x3b3330, .6);
    for (const z of [-3.05, 3.1]) {
      const pts = [];
      for (let i = 0; i <= 14; i++) { const x = -W + .3 + i * (2 * W - .6) / 14, sag = Math.sin(i / 14 * Math.PI); pts.push([x, H0 - .55 - sag * .32, z]); }
      ccsDesignTube(g, pts, .008, wire);
      for (let i = 1; i < 14; i++) { const b = new R(new we(.045, 8, 6), bulbM); b.position.set(pts[i][0], pts[i][1] - .06, z); g.add(b); }
    }
    // หน้าต่างโค้งสูงตามผนังซ้าย-ขวา (มองเห็นท้องฟ้า)
    const sky = new X({ color: 0xcfe7f2, emissive: 0xbfe0ff, emissiveIntensity: .35, roughness: .2 });
    for (const sx of [-1, 1]) {
      const side = new J(); side.position.set(sx * (W - .02), 0, 0); side.rotation.y = -sx * Math.PI / 2; g.add(side);
      for (const z of sx < 0 ? [-3.05, .05] : [-3.05, .05, 3.1]) ccsSpaArchWin(side, sx * z, 3.0, .78, .55, .02, sky, timber, { cross: .5 });
    }
    // โซนอาบน้ำ (มุมซ้ายใน): ผนังกระเบื้องชมพู ชั้นวางผ้าขนหนู/ขวดแชมพู ก๊อกทองเหลือง อ่างขาตั้งใบที่สอง + บันไดขึ้นอ่าง
    const tile = new X({ map: ccsTexC(128, 128, (c, w, h) => { c.fillStyle = "#f6cdd5"; c.fillRect(0, 0, w, h); c.strokeStyle = "#fff6f6"; c.lineWidth = 4; for (let i = 0; i <= 4; i++) (c.beginPath(), c.moveTo(i * 32, 0), c.lineTo(i * 32, h), c.moveTo(0, i * 32), c.lineTo(w, i * 32), c.stroke()); }), roughness: .3 });
    tile.map.wrapS = tile.map.wrapT = gn; tile.map.repeat.set(4, 3);
    const tw = new R(new Te(5.4, 2.6), tile); tw.position.set(-W + .07, 1.3, 2.75); tw.rotation.y = Math.PI / 2; g.add(tw);
    add(.18, .06, 2.2, .02, timber, -W + .12, 2.2, 2.6);
    for (let i = 0; i < 5; i++) {
      const tl = add(.28, .1, .34, .04, i % 2 ? pink2 : cream, -W + .2, 2.28 + (i % 2) * .1, 1.75 + i * .42); tl.rotation.y = .1;
      const bt = new R(new re(.04, .045, .2, 10), [pink2, Ae(0x9ad3e0, .4), cream][i % 3]); bt.position.set(-W + .2, 2.39, 1.95 + i * .42); g.add(bt);
    }
    const tub2 = ccsGroomTub(); tub2.position.set(-4.7, 0, 1.55); tub2.userData.noMerge = !0; g.add(tub2);
    solid(-4.7, 1.55, 1.1, .6);
    const foam = new X({ color: 0xffffff, roughness: .3 });
    for (let i = 0; i < 9; i++) { const f = new R(new we(.13 + (i % 3) * .04, 10, 8), foam); f.position.set(-5.3 + (i % 5) * .3, .72, 1.4 + (i % 2) * .25); g.add(f); }
    for (const [x, z] of [[-3.35, 3.7], [-3.35, 1.55]]) { add(.5, .18, .42, .04, timber, x, .09, z); add(.42, .16, .32, .04, timber, x - .04, .27, z); solid(x, z, .27, .23); }
    ccsDesignTube(g, [[-W + .1, 1.55, 3.7], [-W + .55, 1.6, 3.7], [-W + .62, 1.42, 3.7]], .025, brass);
    // โซนตัดขน: โต๊ะตัวที่สอง + กระจกกลมไฟรอบ + เก้าอี้สตูลชมพู + โต๊ะเครื่องมือ
    const st = new J(); st.position.set(2.6, 0, -2.3); g.add(st);
    ccsRoundedMesh(st, 1.4, .11, .78, .05, Ae(0x5e5a66, .5), 0, .84, 0);
    ccsRoundedMesh(st, 1.32, .04, .7, .02, Ae(0x3a3443, .85), 0, .91, 0);
    const jack = new R(new re(.1, .16, .7, 18), chrome); jack.position.y = .45; st.add(jack);
    ccsRoundedMesh(st, 1.0, .1, .56, .04, chrome, 0, .07, 0);
    ccsDesignTube(st, [[.62, .8, -.28], [.62, 1.85, -.28], [.48, 2.0, -.28], [.12, 2.0, -.28]], .028, chrome);
    solid(2.6, -2.3, .74, .44);
    const ringM = new X({ color: 0xfff3d4, emissive: 0xffd590, emissiveIntensity: .9, roughness: .3 });
    for (let i = 0; i < 16; i++) { const an = i / 16 * Math.PI * 2, b = new R(new we(.045, 8, 6), ringM); b.position.set(.2 + Math.cos(an) * 1.0, 2.58 + Math.sin(an) * .75, -D + .26); g.add(b); }
    for (const [x, z] of [[1.5, -1.4], [3.7, -1.4]]) {
      const seat = new R(new re(.22, .22, .1, 20), pink2); seat.position.set(x, .62, z); g.add(seat);
      const stem = new R(new re(.03, .035, .55, 10), chrome); stem.position.set(x, .32, z); g.add(stem);
      const base = new R(new re(.2, .24, .04, 20), chrome); base.position.set(x, .03, z); g.add(base);
      solid(x, z, .24, .24);
    }
    add(1.0, .76, .42, .05, Ae(0xf7d9df, .6), 4.45, .38, -2.3); add(1.06, .05, .48, .02, cream, 4.45, .79, -2.3);
    const dryer = new R(new re(.06, .08, .22, 12), Ae(0xe58fa4, .4)); dryer.rotation.z = Math.PI / 2; dryer.position.set(4.25, .9, -2.3); g.add(dryer);
    for (let i = 0; i < 3; i++) { const b = new R(new re(.035, .04, .16, 10), [pink2, cream, Ae(0x9ad3e0, .4)][i]); b.position.set(4.6 + i * .1, .89, -2.35); g.add(b); }
    solid(4.45, -2.3, .55, .26);
    // ตู้โชว์โบว์/ปลอกคอ ยอดโค้ง (ผนังซ้ายใกล้เคาน์เตอร์)
    const cab = new J(); cab.position.set(-W + .32, 0, -1.25); cab.rotation.y = Math.PI / 2; g.add(cab);
    ccsRoundedMesh(cab, 1.3, 2.2, .4, .05, timber, 0, 1.1, -.08);
    const cabTop = new R(new yi(ccsSpaArchShape(.65, .38), { depth: .4, bevelEnabled: !1 }), timber); cabTop.position.set(0, 2.2, -.28); cab.add(cabTop);
    ccsRoundedMesh(cab, 1.12, 1.6, .03, .02, Ae(0xfbe7ea, .6), 0, 1.3, .13);
    const bowCols = [0xe0557a, 0x5aa9d6, 0xf3b23e, 0x9b6ad6, 0x56b98a, 0xf08aa3];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) {
      const m = Ae(bowCols[(r * 4 + c) % 6], .5), x = -.39 + c * .26, y = 1.85 - r * .42;
      for (const s of [-1, 1]) { const w2 = new R(new yt(.07, .12, 4), m); w2.rotation.z = s * Math.PI / 2; w2.position.set(x + s * .06, y, .17); cab.add(w2); }
      const k = new R(new we(.03, 8, 6), m); k.position.set(x, y, .19); cab.add(k);
    }
    ccsRoundedMesh(cab, 1.2, .05, .32, .01, timber, 0, .55, .05);
    for (let i = 0; i < 6; i++) { const b = new R(new re(.04, .045, .18, 10), [pink2, Ae(0x9ad3e0, .4), cream][i % 3]); b.position.set(-.45 + i * .18, .67, .08); cab.add(b); }
    solid(-W + .32, -1.25, .3, .7);
    // พรมกลมสีชมพูกลางร้าน + ราวเสื้อคลุม + ที่นอนนุ่ม + ต้นไม้ + เก้าอี้นวมรอ
    const rug = new R(new gt(1.8, 48), Ae(0xf1a7b6, .95)); rug.rotation.x = -Math.PI / 2; rug.position.set(0, .022, 2.1); g.add(rug);
    const rugIn = new R(new vt(1.35, .02, 4, 48), Ae(0xfff1f3, .9)); rugIn.rotation.x = -Math.PI / 2; rugIn.position.set(0, .024, 2.1); g.add(rugIn);
    const rugEdge = new R(new vt(1.8, .035, 6, 56), Ae(0xe58fa4, .9)); rugEdge.rotation.x = -Math.PI / 2; rugEdge.position.set(0, .025, 2.1); g.add(rugEdge);
    const rack = new J(); rack.position.set(-4.3, 0, 5.45); rack.rotation.y = Math.PI; g.add(rack);
    for (const x of [-.6, .6]) { ccsRoundedMesh(rack, .05, 1.55, .05, .01, brass, x, .78, 0); ccsRoundedMesh(rack, .4, .04, .05, .01, brass, x, .03, 0); }
    ccsRoundedMesh(rack, 1.3, .04, .04, .01, brass, 0, 1.55, 0);
    for (let i = 0; i < 5; i++) {
      const rb = new J(); rb.position.set(-.45 + i * .22, 1.5, 0); rack.add(rb);
      const hook = new R(new vt(.04, .008, 6, 12, Math.PI), brass); hook.position.y = .02; rb.add(hook);
      const robe = new R(new re(.09, .2, .62, 12), [Ae(0xf6c3cf, .85), cream, Ae(0xbfe0ea, .85), Ae(0xf3a0b4, .85), Ae(0xd9c6f0, .85)][i]); robe.position.y = -.32; robe.scale.z = .45; rb.add(robe);
    }
    solid(-4.3, 5.45, .75, .3);
    const bed = new R(new vt(.38, .14, 10, 26), Ae(0xe7b98e, .85)); bed.rotation.x = -Math.PI / 2; bed.scale.set(1.25, .9, 1); bed.position.set(5.85, .14, 5.15); g.add(bed);
    const cushion = new R(new re(.4, .42, .1, 24), Ae(0xfff1e6, .9)); cushion.scale.set(1.15, 1, .82); cushion.position.set(5.85, .08, 5.15); g.add(cushion);
    solid(5.85, 5.15, .6, .5);
    const potM = Ae(0xd9a77a, .8), leaf = Ae(0x5f8f4a, .8);
    for (const [x, z] of [[1.6, 4.9], [-6.6, 4.95]]) {
      const pot = new R(new re(.2, .15, .34, 14), potM); pot.position.set(x, .17, z); g.add(pot);
      for (let i = 0; i < 7; i++) { const l2 = new R(new we(.14, 8, 6), leaf); l2.scale.set(.6, 1.3, .35); l2.position.set(x + Math.cos(i) * .12, .5 + (i % 3) * .1, z + Math.sin(i) * .12); l2.rotation.z = Math.cos(i) * .6; g.add(l2); }
      solid(x, z, .22, .22);
    }
    const otto = new R(new re(.4, .38, .36, 28), Ae(0xf3b5c3, .85)); otto.position.set(-.9, .21, 2.6); g.add(otto);
    const ottoTop = new R(new we(.4, 28, 10, 0, Math.PI * 2, 0, Math.PI / 2), Ae(0xf6c3cf, .85)); ottoTop.scale.y = .25; ottoTop.position.set(-.9, .39, 2.6); g.add(ottoTop);
    const btn = new R(new we(.035, 8, 6), brass); btn.position.set(-.9, .49, 2.6); g.add(btn);
    for (let i = 0; i < 4; i++) { const ft2 = new R(new re(.03, .025, .05, 8), brass); ft2.position.set(-.9 + Math.cos(i * 1.57 + .78) * .3, .025, 2.6 + Math.sin(i * 1.57 + .78) * .3); g.add(ft2); }
    solid(-.9, 2.6, .4, .4);
    // โหลขนมบนเคาน์เตอร์ต้อนรับ
    const jarM = new X({ color: 0xe9f4f6, roughness: .1, transparent: !0, opacity: .5 }), treat = Ae(0xc78a52, .7);
    for (let i = 0; i < 2; i++) {
      const jx = -5.9 + i * .3, jz = -3.15;
      const jar = new R(new re(.1, .1, .22, 14), jarM); jar.position.set(jx, .83, jz); g.add(jar);
      const lid = new R(new re(.105, .105, .03, 14), pink2); lid.position.set(jx, .955, jz); g.add(lid);
      for (let k = 0; k < 4; k++) { const t = new R(new ee(.05, .03, .025), treat); t.position.set(jx + (k % 2 - .5) * .06, .76 + k * .03, jz); t.rotation.y = k; g.add(t); }
    }
  }
