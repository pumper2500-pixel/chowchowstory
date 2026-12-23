  // v331: ฝนตก → ชาวเมืองทุกคนที่อยู่กลางแจ้งกางร่ม (ยกแขนขวาถือร่ม) · ฝนหยุด/เข้าที่มีหลังคา → หุบร่มเก็บ
  var CCS_UMB331 = { ik: [-0.4, -0.45, 0.66], off: [0, 0, 0], on: 0.15 },
    ccsUmbCols = [[0xd8433b, 0xf4efe6], [0x2f6fd0, 0x2f6fd0], [0xf2c230, 0xf2c230], [0x3b9a5a, 0xf4efe6], [0x8a4fc4, 0x8a4fc4], [0x222428, 0x222428], [0xf07aa8, 0xffffff], [0x18a7b5, 0xf6e7b0]],
    ccsUmbRigs = new Set();
  function ccsUmbMake(k) {
    let c = ccsUmbCols[k % ccsUmbCols.length], g = new J(), R0 = 0.98, h = 0.39;   // v352: ร่มคันใหญ่ คลุมทั้งหัวและไหล่
    let { geo } = ccsUmbrellaCanopyGeo(R0, h, 8, c[0], c[1]);
    let can = new R(geo, ccsUmbMake.mat || (ccsUmbMake.mat = new X({ vertexColors: !0, side: Ke, roughness: 0.75 })));
    can.castShadow = !0;
    let top = new J(); top.position.y = 0.92; g.add(top); can.position.y = -h + 0.02; top.add(can);
    let metal = ccsUmbMake.mm || (ccsUmbMake.mm = new X({ color: 0x3a3a3e, metalness: 0.5, roughness: 0.4 }));
    let shaft = new R(ccsUmbMake.sg || (ccsUmbMake.sg = new re(0.013, 0.013, 1.0, 10)), metal); shaft.position.y = 0.46; g.add(shaft);
    let tip = new R(ccsUmbMake.tg || (ccsUmbMake.tg = new yt(0.018, 0.10, 10)), metal); tip.position.y = 0.97; g.add(tip);
    let hdl = new R(ccsUmbMake.hg || (ccsUmbMake.hg = new vt(0.045, 0.017, 10, 18, Math.PI)), new X({ color: c[0] === 0x222428 ? 0x7a4a2a : 0x5a3420, roughness: 0.6 }));
    hdl.position.set(0.045, -0.05, 0); hdl.rotation.z = Math.PI; g.add(hdl);
    // ซี่ร่มและก้านค้ำใต้ผ้า (เห็นตอนมองจากข้างล่าง)
    const rb = ccsUmbMake.rb ??= (() => { const P = [], N = [], I = [], add = (a, b, r) => { const g0 = new re(r, r, a.distanceTo(b), 5, 1), q = new At().setFromUnitVectors(new H(0, 1, 0), b.clone().sub(a).normalize()), m = a.clone().add(b).multiplyScalar(.5), p = g0.attributes.position, n = g0.attributes.normal, o = P.length / 3, v = new H(); for (let e = 0; e < p.count; e++) { v.fromBufferAttribute(p, e).applyQuaternion(q).add(m); P.push(v.x, v.y, v.z); v.fromBufferAttribute(n, e).applyQuaternion(q); N.push(v.x, v.y, v.z); } for (let e = 0; e < g0.index.count; e++) I.push(o + g0.index.getX(e)); };
      const S = (r, a) => new H(Math.cos(a) * r, h * (1 - Math.pow(r / R0, 1.45)) - (r / R0) ** 2 * .05 - .012, Math.sin(a) * r); for (let e = 0; e < 8; e++) { const a = e / 8 * Math.PI * 2; for (let q = 0; q < 5; q++) add(S(R0 * q / 5 + .001, a), S(R0 * (q + 1) / 5, a), .0055); add(new H(0, h - .34, 0), S(R0 * .5, a), .005); }
      const ge = new qe(); ge.setAttribute("position", new Fe(P, 3)); ge.setAttribute("normal", new Fe(N, 3)); ge.setIndex(I); return ge; })();
    const ribs = new R(rb, metal); ribs.position.copy(can.position); top.add(ribs);
    g.userData.top = top; g.userData.shaft = shaft; g.userData.tip = tip;
    g.traverse((o) => o.isMesh && (o.raycast = ccsUmbNoHit));   // ร่มไม่นับเป็นหลังคาของคนอื่น
    return g;
  }
  function ccsUmbHand(i) {
    if (i.umbHand !== void 0) return i.umbHand;
    let b = null;
    i.body.traverse((o) => { !b && o.isBone && /RightHand$/.test(o.name) && (b = o); });
    return (i.umbHand = b);
  }
  var ccsUmbV = null, ccsUmbQ = null, ccsUmbUp = new H(0, 1, 0);
  function ccsUmbHold(i, dt) {
    if (i.quad || !i.bones?.RightArm) return;   // เฉพาะคน (สัตว์/ม้า/สัตว์ประหลาดไม่ถือร่ม)
    let bn = i.bones, u = i.umb ?? (i.umb = { k: 0, id: (Math.random() * 1e3) | 0 }), wet = CCS_UMB331.force ?? (typeof co != "undefined" ? co.cur.r : 0);
    ccsUmbRigs.add(i);
    let want = wet > CCS_UMB331.on && !i.noUmb && !i.sit?.on && !i.ccsHeld && !(typeof ccsRainRoof == "function" && ccsRainRoofAt(i.root.position)) && !ccsUmbRoof(i, u);
    u.k += ((want ? 1 : 0) - u.k) * Math.min(1, dt * (want ? 2.2 : 3));
    if (u.k < 0.01) { u.m && (u.m.visible = !1); return; }
    if (!bn?.RightArm || !bn.RightForeArm) return;
    let cam = typeof Lt != "undefined" ? Lt.position : null;
    let dc = cam ? i.root.position.distanceToSquared(cam) : 0;
    if (dc > 6400) { u.m && (u.m.visible = !1); return; }   // ไกลเกิน 80 ม. ไม่ต้องวาด
    if (u.m?.visible && u.k > 0.99 && i.mixK !== 0) return;   // เฟรมที่อนิเมชันไม่ได้อัปเดต (คนไกล) ท่าเดิมยังอยู่ ไม่ต้องคำนวณซ้ำ
    // ท่าถือร่ม: จากท่าที่อนิเมชันวางไว้ ค่อย ๆ ยกแขนขวาขึ้นหน้าอก (ผสมตาม k)
    // ท่าถือร่ม: IK 2 ท่อน (ต้นแขน-ปลายแขน) ดึงมือขวามาไว้หน้าอก ทุกเฟรมจากตำแหน่งไหล่จริงของอนิเมชัน
    //   (ท่าเดิน/วิ่งขยับไหล่-ลำตัว ถ้าตั้งมุมตายตัวแขนจะจมเข้าตัว จึงต้องเล็งจากตำแหน่งจริง)
    let hb = ccsUmbHand(i), ab = bn.RightArm.b, fb = bn.RightForeArm.b, s = u.k * u.k * (3 - 2 * u.k);
    if (hb) ccsUmbIK(i, u, ab, fb, hb, s);
    if (!u.m) { u.m = ccsUmbMake(u.id); i.root.add(u.m); }
    ccsUmbV ??= new H();
    if (hb) { hb.updateWorldMatrix(!0, !1); hb.getWorldPosition(ccsUmbV); i.root.worldToLocal(ccsUmbV); }
    else ccsUmbV.set(-0.22, i.height * 0.62, 0.22);
    let O = CCS_UMB331.off, sc = i.height / 1.5 / (i.root.scale.x || 1), Hh = i.height / (i.root.scale.x || 1);
    u.m.position.set(ccsUmbV.x + O[0], ccsUmbV.y + O[1], ccsUmbV.z + O[2]);
    // ก้านร่มจากมือชี้ขึ้นไปเหนือหัว (เอียงเข้าหากลางหัวนิดหน่อย) ผ้าร่มอยู่สูงกว่าหัว/หมวก
    let hr = Math.max(.001, Math.hypot(u.m.position.x, u.m.position.z)), of = .76, tx = u.m.position.x * of, ty = ccsUmbTop(i) + 0.36 * sc, tz = u.m.position.z * of + Math.sin(i.t * 0.7 + u.id) * 0.02;   // ก้านตั้งเกือบตรง อยู่หน้า-ข้างหัว ไม่ทะลุหัว
    ccsUmbQ ??= new H();
    ccsUmbQ.set(tx - u.m.position.x, ty - u.m.position.y, tz - u.m.position.z);
    let L = Math.max(0.3, ccsUmbQ.length());
    u.m.quaternion.setFromUnitVectors(ccsUmbUp, ccsUmbQ.divideScalar(L));
    u.m.scale.setScalar(sc);
    let top = u.m.userData.top, sh = u.m.userData.shaft, Ls = L / sc, op = Math.max(0.08, Math.min(1, (u.k - 0.25) / 0.6));   // กางร่ม: ผ้าบานออกตาม k
    top.position.y = Ls; sh.scale.y = Ls; sh.position.y = Ls / 2; u.m.userData.tip.position.y = Ls + 0.05;
    top.scale.set(op, 0.6 + 0.4 * op, op);
    u.m.visible = !0;
  }
  var ccsIKv = null;
  function ccsUmbIK(i, u, ab, fb, hb, s) {
    let v = ccsIKv ?? (ccsIKv = { S: new H(), E: new H(), W: new H(), T: new H(), P: new H(), n: new H(), d: new H(), c: new H(), q: new At(), q2: new At(), qp: new At(), qd: new At() });
    ab.parent.updateWorldMatrix(!0, !1); ab.updateMatrixWorld(!0);
    ab.getWorldPosition(v.S); fb.getWorldPosition(v.E); hb.getWorldPosition(v.W);
    let L1 = u.L1 ?? (u.L1 = v.S.distanceTo(v.E)), L2 = u.L2 ?? (u.L2 = v.E.distanceTo(v.W)), O = CCS_UMB331.ik;
    // เป้ามือ: หน้าอกค่อนขวา ต่ำกว่าไหล่เล็กน้อย (กรอบตัวคน)
    v.T.copy(v.S); i.root.worldToLocal(v.T);
    let sc = i.root.scale.x || 1, k1 = (L1 + L2) / sc;
    v.T.set(v.T.x + O[0] * k1, v.T.y + O[1] * k1, v.T.z + O[2] * k1); i.root.localToWorld(v.T);
    v.d.subVectors(v.T, v.S); let d = Math.min(v.d.length(), (L1 + L2) * 0.97); v.n.copy(v.d).normalize(); v.T.copy(v.S).addScaledVector(v.n, d);
    // ศอกชี้ลงและออกด้านข้างขวา
    v.P.set(-0.8, -1, -0.15).transformDirection(i.root.matrixWorld); v.P.addScaledVector(v.n, -v.P.dot(v.n)).normalize();
    let a = (L1 * L1 - L2 * L2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, L1 * L1 - a * a));
    v.c.copy(v.S).addScaledVector(v.n, a).addScaledVector(v.P, h);   // ตำแหน่งศอกที่ต้องการ
    let aim = (b, from, cur, to) => {   // หมุนกระดูก b ให้ทิศ from→cur ชี้ไป from→to (คิดในโลก แล้วแปลงเป็นค่ากระดูก)
      v.d.subVectors(cur, from).normalize(); v.n.subVectors(to, from).normalize();
      v.qd.setFromUnitVectors(v.d, v.n);
      b.getWorldQuaternion(v.q); v.q.premultiply(v.qd);
      b.parent.getWorldQuaternion(v.qp).invert(); v.q.premultiply(v.qp);
      b.quaternion.slerp(v.q, s); b.updateMatrixWorld(!0);
    };
    aim(ab, v.S, v.E, v.c);
    fb.getWorldPosition(v.E); hb.getWorldPosition(v.W);
    aim(fb, v.E, v.W, v.T);
  }
  // ความสูงหัว+ผม+หมวกของแต่ละคน (วัดครั้งเดียว) ให้ผ้าร่มอยู่เหนือหัวพอดี ไม่ทะลุผมทรงสูง/หมวก
  function ccsUmbTop(i) {
    if (i.umbTopY !== void 0) return i.umbTopY;
    let m = i.umb?.m, v = m?.visible; m && (m.visible = !1);
    i.root.updateMatrixWorld(!0);
    let b = new mt().setFromObject(i.body), p = i.root.getWorldPosition(new H());
    m && (m.visible = v);
    let top = isFinite(b.max.y) ? (b.max.y - p.y) / (i.root.scale.y || 1) : i.height * 1.05, hd = i.bones?.Head?.b;
    if (hd) { let hy = (hd.getWorldPosition(new H()).y - p.y) / (i.root.scale.y || 1); top = Math.min(hy + 1.0, Math.max(hy + 0.74, top)); }   // กันค่ากล่องเพี้ยน (นั่ง/ซ่อนชิ้น) ให้อยู่ช่วงหัวจริง
    return (i.umbTopY = top);
  }
  function ccsUmbNoHit() {}
  // ใต้หลังคา/กันสาด/ซุ้ม (แม่ค้า คนในซุ้ม ศาลา): ยิงเส้นตรงขึ้นจากเหนือหัว จำผลไว้ต่อช่อง 1.2 ม. (ฉากไม่ขยับ)
  //   ยิงไม่เกิน 1 เส้นต่อเฟรมทั้งเมือง · ช่องที่ยังไม่รู้ใช้ผลเดิมของคนนั้นไปก่อน
  var CCS_UMB_RAYS = [[0, 0], [0.45, 0.3], [0.8, 0.3]],
    ccsUmbCell = new Map(), ccsUmbRc = null, ccsUmbRayT = 0, ccsUmbList = null, ccsUmbListT = 0;
  // รายชื่อ "ของที่อาจเป็นหลังคา" (สูง 1.7–7 ม. ไม่ใช่คน/ต้นไม้แบบ instanced) ทำใหม่ทุก 20 วินาที
  //   ยิงเส้นทดสอบเฉพาะชิ้นที่อยู่เหนือจุดนั้นจริง ๆ แทนการไล่ทั้งฉาก (ไล่ทั้งฉากกินเวลา ~5 ms ต่อเส้น)
  function ccsUmbBuild() {
    let L = [], c = new H();
    K.updateMatrixWorld();
    let walk = (o) => {
      if (o.isSkinnedMesh || o.isPoints || o.isSprite || o.isLight) return;   // นับของที่ซ่อนตามระยะด้วย (หลังคาที่ซ่อนอยู่ก็ยังเป็นหลังคา)
      if (o.isMesh && !o.isInstancedMesh && o.geometry?.attributes?.position && o.raycast !== ccsUmbNoHit) {
        let g = o.geometry; g.boundingSphere || g.computeBoundingSphere();
        let bs = g.boundingSphere, sx = o.matrixWorld.getMaxScaleOnAxis(), r = bs.radius * sx;
        c.copy(bs.center).applyMatrix4(o.matrixWorld);
        r < 14 && c.y - r < 7 && c.y + r > 1.7 && L.push([o, c.x, c.z, r]);
      }
      if (o.userData?.rig || o.userData?.noRoof) return;
      for (let k of o.children) walk(k);
    };
    walk(K);
    ccsUmbList = L; ccsUmbListT = performance.now();
  }
  function ccsUmbRoof(i, u) {
    let p = i.root.position, qd = Math.round(i.yaw / (Math.PI / 4)) & 7, key = (Math.round(p.x / 1.2) * 100003 + Math.round(p.z / 1.2)) * 8 + qd, v = ccsUmbCell.get(key);
    if (v === void 0) {
      let now = performance.now();
      if (now - ccsUmbRayT < 40) return u.roof ?? !1;
      ccsUmbRayT = now;
      if (!ccsUmbList || now - ccsUmbListT > 2e4) { ccsUmbBuild(); ccsUmbCell.clear(); }   // ซุ้ม/ร้านที่สร้างทีหลัง เข้ารายชื่อทุก 20 วิ
      if (!ccsUmbRc) { ccsUmbRc = new Ls(); ccsUmbRc.far = 7; ccsUmbRc.camera = Lt; }
      // ยิง 3 เส้น: ตรงหัว + ข้างหน้า 0.45/0.8 ม. (แม่ค้ายืนหลังเคาน์เตอร์หันออก กันสาดยื่นอยู่ข้างหน้า) · คนยืนหันหลังให้ร้านยังกางร่ม
      let hits = [], y0 = p.y + Math.max(1.85, ccsUmbTop(i) + 0.08);
      v = !1;
      let fx = Math.sin(i.yaw), fz = Math.cos(i.yaw);   // ทิศที่หันหน้า
      for (let [f, rmin] of CCS_UMB_RAYS) {
        let qx = p.x + fx * f, qz = p.z + fz * f;
        ccsUmbRc.ray.origin.set(qx, y0, qz); ccsUmbRc.ray.direction.set(0, 1, 0);
        for (let [o, x, z, r] of ccsUmbList) {
          if (r < rmin || (x - qx) * (x - qx) + (z - qz) * (z - qz) > r * r) continue;
          hits.length = 0;
          try { o.raycast(ccsUmbRc, hits); } catch (e) {}
          if (hits.length) { v = !0; break; }
        }
        if (v) break;
      }
      ccsUmbCell.set(key, v);
    }
    return (u.roof = v);
  }
  // ที่มีหลังคา (ไม่นับว่าน้องขึ้นเครื่องเล่นอยู่ ซึ่ง ccsRainRoof เดิมนับรวม)
  function ccsRainRoofAt(p) {
    let save = typeof ccsRide != "undefined" ? ccsRide : null;
    if (!save) return ccsRainRoof(p);
    ccsRide = null; let r = ccsRainRoof(p); ccsRide = save; return r;
  }
