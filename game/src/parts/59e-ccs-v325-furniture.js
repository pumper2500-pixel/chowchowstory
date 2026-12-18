  // ===== v325: โต๊ะปิกนิก ม้านั่ง และร่มสนามแบบสมจริง (แทนกล่องเหลี่ยม ๆ) =====
  //   ไม้เป็นแผ่น ๆ มีลายเสี้ยน ขอบมน เว้นร่องระหว่างแผ่น มีน็อต · ร่มผ้าโค้ง มีซี่ร่ม ระบายขอบหยัก มือหมุน เสาและฐาน
  //   ตำแหน่งที่นั่งของตัวละครเท่าเดิมทุกจุด
  var ccsWoodMats = {};
  function ccsWoodTex() {
    if (ccsWoodTex.t) return ccsWoodTex.t;
    const cv = document.createElement("canvas"); cv.width = 512; cv.height = 128;
    const x = cv.getContext("2d");
    x.fillStyle = "#c08a5c"; x.fillRect(0, 0, 512, 128);
    let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < 70; i++) {                  // เสี้ยนไม้ยาวตามแผ่น เป็นคลื่นเบา ๆ
      const y0 = rnd() * 128, a = 1 + rnd() * 3, f = .004 + rnd() * .01, dark = rnd() < .6;
      x.strokeStyle = dark ? `rgba(80,44,22,${.08 + rnd() * .16})` : `rgba(255,225,180,${.05 + rnd() * .08})`;
      x.lineWidth = .6 + rnd() * 1.8;
      x.beginPath();
      for (let u = 0; u <= 512; u += 8) x.lineTo(u, y0 + Math.sin(u * f + i) * a);
      x.stroke();
    }
    for (let i = 0; i < 3; i++) {                   // ปุ่มตาไม้
      const cx = rnd() * 512, cy = 20 + rnd() * 88;
      for (let r = 9; r > 1; r -= 2) { x.strokeStyle = `rgba(70,36,18,${.12 + (9 - r) * .03})`; x.beginPath(); x.ellipse(cx, cy, r * 2.2, r * .7, 0, 0, Math.PI * 2); x.stroke(); }
    }
    for (let i = 0; i < 2500; i++) { x.fillStyle = rnd() < .5 ? "rgba(60,30,10,.05)" : "rgba(255,240,210,.05)"; x.fillRect(rnd() * 512, rnd() * 128, 2, 1); }
    const t = new ut(cv); t.colorSpace = Ye; t.wrapS = t.wrapT = gn; t.anisotropy = 4;
    return (ccsWoodTex.t = t);
  }
  function ccsWoodMat(hex) {
    return (ccsWoodMats[hex] ??= new X({ color: hex, map: ccsWoodTex(), roughness: .82 }));
  }
  // แผ่นไม้ขอบมน ยาวตามแกน x (หมุนด้วย ry)
  function ccsPlank(g, len, th, wid, mat, x, y, z, ry = 0) {
    const m = new R(new Dc(len, th, wid, 2, Math.min(th, wid) * .32), mat);
    m.position.set(x, y, z); m.rotation.y = ry; m.castShadow = m.receiveShadow = true; g.add(m); return m;
  }
  function ccsRod(g, a, b, r, mat, seg = 8) {
    const d = new H().subVectors(b, a), m = new R(new re(r, r, d.length(), seg), mat);
    m.position.copy(a).addScaledVector(d, .5);
    m.quaternion.setFromUnitVectors(new H(0, 1, 0), d.normalize());
    m.castShadow = true; g.add(m); return m;
  }
  const ccsBoltMat = () => (ccsBoltMat.m ??= new X({ color: 0x3a3632, metalness: .7, roughness: .38 }));
  function ccsBolt(g, x, y, z, axis) {         // หัวน็อตกลม หันออกตามแกน
    const m = new R(ccsBolt.geo ??= new re(.016, .016, .012, 10), ccsBoltMat());
    m.position.set(x, y, z);
    if (axis === "z") m.rotation.x = Math.PI / 2; else if (axis === "x") m.rotation.z = Math.PI / 2;
    g.add(m); return m;
  }
  // ผ้าร่ม: แบ่งเป็นแผงตามซี่ ผ้าหย่อนระหว่างซี่ โค้งลงที่ขอบ + ระบายขอบหยัก
  function ccsUmbrellaCanopyGeo(R0, h, ribs, colA, colB) {
    const pos = [], col = [], idx = [], A = new ae(colA), B = new ae(colB), segA = 6, segR = 9;
    const surf = (r, a, f) => {
      const t = r / R0, sag = Math.sin(Math.PI * f) * t * R0 * .055;
      const y = h * (1 - Math.pow(t, 1.45)) - sag * .6 - t * t * .05;
      const rr = r - sag * .35;
      return [Math.cos(a) * rr, y, Math.sin(a) * rr];
    };
    for (let p = 0; p < ribs; p++) {
      const c = p % 2 ? B : A, base = pos.length / 3;
      for (let i = 0; i <= segR; i++) for (let j = 0; j <= segA; j++) {
        const f = j / segA, a = (p + f) / ribs * Math.PI * 2;
        pos.push(...surf(R0 * i / segR, a, f)); col.push(c.r, c.g, c.b);
      }
      for (let i = 0; i < segR; i++) for (let j = 0; j < segA; j++) {
        const q = base + i * (segA + 1) + j;
        idx.push(q, q + 1, q + segA + 1, q + 1, q + segA + 2, q + segA + 1);
      }
      // ระบาย: ผ้าห้อยลงจากขอบ ปลายหยักเป็นครึ่งวงกลม 2 ลอนต่อแผง
      const vb = pos.length / 3, n = 12;
      for (let j = 0; j <= n; j++) {
        const f = j / n, a = (p + f) / ribs * Math.PI * 2, top = surf(R0, a, f);
        const drop = .085 + .055 * Math.abs(Math.sin(Math.PI * f * 2));
        pos.push(...top, top[0] * 1.004, top[1] - drop, top[2] * 1.004);
        col.push(c.r, c.g, c.b, c.r * .92, c.g * .92, c.b * .92);
      }
      for (let j = 0; j < n; j++) { const q = vb + j * 2; idx.push(q, q + 2, q + 1, q + 1, q + 2, q + 3); }
    }
    const g = new qe();
    g.setAttribute("position", new Fe(pos, 3)); g.setAttribute("color", new Fe(col, 3)); g.setIndex(idx);
    g.computeVertexNormals();
    return { geo: g, surf };
  }
  // ร่มสนาม: เสายาวถึงพื้น ฐานถ่วง มือหมุน ซี่ร่มและก้านค้ำใต้ผ้า ยอดกลม
  function ccsParasol(g, x, z, top, R0, colA, colB) {
    const ribs = 8, h = .5, pole = ccsWoodMat(0x6b3d24), metal = new X({ color: 0xd9d6cf, metalness: .55, roughness: .35 });
    const { geo, surf } = ccsUmbrellaCanopyGeo(R0, h, ribs, colA, colB);
    const canopy = new R(geo, new X({ vertexColors: true, side: Ke, roughness: .88 }));
    canopy.position.set(x, top - h, z); canopy.castShadow = true; g.add(canopy);
    const y0 = top - h;
    ccsRod(g, new H(x, .05, z), new H(x, top + .05, z), .025, pole, 12);
    const base = new R(new re(.24, .28, .06, 20), new X({ color: 0x4a4b4d, metalness: .3, roughness: .6 }));
    base.position.set(x, .03, z); g.add(base);
    ccsRod(g, new H(x, .06, z), new H(x, .15, z), .045, metal, 12);
    const fin = new R(new we(.055, 12, 8), pole); fin.position.set(x, top + .07, z); g.add(fin);
    const hub = new R(new re(.05, .05, .07, 12), metal); hub.position.set(x, top - .02, z); g.add(hub);
    const runner = new R(new re(.042, .042, .09, 12), metal); runner.position.set(x, top - .62, z); g.add(runner);
    for (let k = 0; k < ribs; k++) {
      const a = k / ribs * Math.PI * 2, pts = [];
      for (let s = 0; s <= 5; s++) {
        const r = .05 + (R0 - .07) * s / 5, p = surf(r, a, 0);
        pts.push([x + p[0], y0 + p[1] - .018, z + p[2]]);
      }
      ccsDesignTube(g, pts, .009, metal);
      const mid = surf(R0 * .48, a, 0);
      ccsRod(g, new H(x, top - .6, z), new H(x + mid[0], y0 + mid[1] - .02, z + mid[2]), .007, metal, 5);
      const tip = new R(new we(.014, 6, 4), metal); const e = surf(R0, a, 0);
      tip.position.set(x + e[0], y0 + e[1] - .02, z + e[2]); g.add(tip);
    }
    // มือหมุนกางร่ม
    const crank = new J(); crank.position.set(x, 1.32, z); g.add(crank);
    const box = new R(new Dc(.07, .12, .07, 2, .015), metal); crank.add(box);
    ccsRod(crank, new H(0, 0, .035), new H(0, 0, .1), .008, metal, 6);
    ccsRod(crank, new H(0, 0, .1), new H(.09, -.03, .1), .007, metal, 6);
    const knob = new R(new re(.012, .012, .045, 8), pole); knob.position.set(.09, -.03, .125); knob.rotation.x = Math.PI / 2; crank.add(knob);
  }
  // โต๊ะปิกนิก + ม้านั่ง 2 ฝั่ง + ร่ม (พิกัดโลก, ด้านยาวตามแกน x)
  function ccsPicnicSet(g, x, z, canopyColor, wood = 0xb8774a) {
    const top = ccsWoodMat(wood), frame = ccsWoodMat(0x7a4a2c);
    // หน้าโต๊ะ 5 แผ่น เว้นร่อง · ผิวบนสูง .776 เท่าเดิม
    for (let k = 0; k < 5; k++) {
      ccsPlank(g, 2.38, .05, .178, top, x, .751, z + (k - 2) * .192);
    }
    for (const dx of [-.92, 0, .92]) {
      ccsPlank(g, .9, .045, .06, frame, x + dx, .703, z, Math.PI / 2);     // คานรองใต้โต๊ะ
      for (let k = 0; k < 5; k++) ccsBolt(g, x + dx, .778, z + (k - 2) * .192);
    }
    // ขาโต๊ะไขว้ทรง A ปลายสองข้าง + คานยึดกลาง
    for (const s of [-1, 1]) {
      const lx = x + s * .86;
      for (const side of [-1, 1]) {
        const a = new H(lx, 0, z + side * .38), b = new H(lx, .69, z + side * .1);
        const len = a.distanceTo(b), p = ccsPlank(g, .085, len, .055, frame, lx, len / 2, z + side * .24);
        p.position.copy(a).add(b).multiplyScalar(.5); p.rotation.set(-side * Math.atan2(.28, .69), 0, 0);
      }
      ccsPlank(g, .07, .05, .62, frame, lx, .34, z);
      ccsBolt(g, lx + .045, .34, z - .2, "x"); ccsBolt(g, lx + .045, .34, z + .2, "x");
    }
    ccsPlank(g, 1.66, .05, .07, frame, x, .32, z);
    // ม้านั่ง 2 ฝั่ง: แผ่นนั่ง 2 แผ่น ผิวบนสูง .393 เท่าเดิม (ที่นั่งตัวละครตรงเดิม)
    for (const s of [-1, 1]) {
      const bz = z + s * .949;
      for (const k of [-1, 1]) ccsPlank(g, 2.34, .045, .205, top, x, .371, bz + k * .112);
      for (const dx of [-.86, .86]) {
        ccsPlank(g, .07, .04, .44, frame, x + dx, .33, bz);
        for (const k of [-1, 1]) {
          const p = ccsPlank(g, .07, .33, .06, frame, x + dx, .165, bz + k * .15);
          p.rotation.x = -k * .12;
        }
        ccsBolt(g, x + dx, .395, bz - .112); ccsBolt(g, x + dx, .395, bz + .112);
      }
      ccsPlank(g, 1.6, .045, .06, frame, x, .2, bz);
    }
    ccsParasol(g, x, z, 2.72, 1.72, canopyColor, 0xfff1d8);
  }
  // ม้านั่งสวน: ขาเหล็กหล่อโค้ง แผ่นนั่ง 4 แผ่น พนักพิงเอน ที่วางแขน (พิกัดในกลุ่ม: ยาวตาม x หันหน้า +z)
  function ccsParkBench(seatTop = .43, len = 2.2) {
    const g = new J(), wood = ccsWoodMat(0xb37a4e), iron = new X({ color: 0x2e3431, metalness: .55, roughness: .45 });
    for (let k = 0; k < 4; k++) ccsPlank(g, len, .04, .095, wood, 0, seatTop - .02, .27 - k * .11);
    for (let k = 0; k < 3; k++) {
      const p = ccsPlank(g, len, .095, .035, wood, 0, seatTop + .17 + k * .135, -.13 - k * .035);
      p.rotation.x = -.22;
    }
    for (const sx of [-len / 2 + .13, len / 2 - .13]) {
      // ขาหน้า ขาหลัง (เอนพนัก) และแขนโค้ง
      ccsDesignTube(g, [[sx, 0, .3], [sx, seatTop * .55, .3], [sx, seatTop - .05, .28]], .022, iron);
      ccsDesignTube(g, [[sx, 0, -.16], [sx, seatTop * .5, -.12], [sx, seatTop, -.1], [sx, seatTop + .32, -.17], [sx, seatTop + .5, -.23]], .022, iron);
      ccsDesignTube(g, [[sx, seatTop - .05, .3], [sx, seatTop - .05, .1], [sx, seatTop - .06, -.12]], .018, iron);
      ccsDesignTube(g, [[sx, seatTop + .02, .33], [sx, seatTop + .2, .3], [sx, seatTop + .24, .1], [sx, seatTop + .26, -.12]], .02, iron);
      const foot = new R(new Dc(.07, .025, .1, 1, .01), iron); foot.position.set(sx, .012, .3); g.add(foot);
      const foot2 = foot.clone(); foot2.position.z = -.16; g.add(foot2);
      for (let k = 0; k < 4; k++) ccsBolt(g, sx, seatTop + .002, .27 - k * .11);
    }
    g.traverse(o => o.isMesh && (o.castShadow = true));
    return g;
  }
