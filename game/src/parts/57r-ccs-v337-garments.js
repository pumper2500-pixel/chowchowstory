  // ===== v337: ชุด 3D จากไฟล์ GLB ที่ "ขยับตามตัวน้อง" จริง =====
  //   ปัญหาเดิม (ชุดเกมเมอร์ v336): ชุดเป็นโมเดลแข็งติดกับลำตัว แต่ตัวน้องขยับด้วยเชดเดอร์ (หัว/คอหันก้ม หายใจ ขาก้าว นั่ง หมอบ)
  //     → ขนคอ/อกที่ขยับตามหัวโผล่ทะลุชุด ชุดดูจมหายเป็นช่วง ๆ
  //   วิธีใหม่:
  //     1) จัดรูปชุดให้แนบตัวน้อง "ท่ายืนตั้งต้น" (ก่อนพองขน): ตัวเสื้อ = ฉายจากแกนลำตัวไปหาผิวทุกทิศ · ขาเสื้อ = หุ้มรอบแกนขาแต่ละข้าง
  //     2) ใช้เชดเดอร์ขยับตัวเดียวกับตัวน้อง (พองขน หันหัว ก้าวขา พับขาตอนหมอบ) → ชุดกับตัวขยับไปด้วยกันทุกท่า
  //     3) ซ่อนชั้นขนที่อยู่ใต้ชุด (uGarm) → ขนไม่ทะลุชุด · ขนนอกชุด (หัว แผงคออก ก้น หาง อุ้งเท้า) ยังฟูเหมือนเดิม
  var CCS_GARM337 = {
    rgb_gamer: { f: "wear/rgb_gamer" },
    folk_santa: { f: "wear337/santa_coat", hat: "Hat_Santa337", beard: "wear337/santa_whiskers" },
    folk_pirate: { f: "wear337/captain_coat", hat: "Hat_Tricorn337" },
    folk_puffer: { f: "wear337/glacier_puffer" },
    lifeguard: { f: "wear337/lifeguard" },
    folk_rocker: { f: "wear337/rocker_leather" },
    stripe_navy: { f: "wear337/sailor_stripe" },
  };
  var CCS_GARM_T = {};
  function ccsGarmGet(path) {
    if (path in CCS_GARM_T) return CCS_GARM_T[path];
    CCS_GARM_T[path] = null;
    typeof Po == "function" && Po(`/farm/${path}.glb`).then((g) => {
      let s = g.scene;
      s.traverse((o) => o.isMesh && ccsWear336Float(o.geometry));
      s.updateMatrixWorld(!0);
      CCS_GARM_T[path] = s;
      // ใส่อยู่ตอนโหลดเสร็จ → แต่งตัวใหม่ · หน้าร้าน/ตู้เสื้อผ้าเปิดอยู่ → วาดหุ่นใหม่
      try {
        let o = Ar(), k = o.body?.replace(/^dw:/, "");
        (CCS_GARM337[k] || Object.values(o).some((v) => /Santa337|Tricorn337/.test(v ?? ""))) && Le[0]?.rig && (clearTimeout(ccsGarmGet.rd), (ccsGarmGet.rd = setTimeout(() => qk(Le[0].rig, Ar()), 120)));   // ชิ้นใดโหลดเสร็จ (ชุด หมวก หนวด) → แต่งใหม่
        typeof ccsBzV != "undefined" && ccsBzV && ((ccsBzV.key = null), Ea.__bzRefresh?.());
      } catch (e) {}
    }).catch((e) => (console.warn("garm337", path, e), delete CCS_GARM_T[path]));
    return null;
  }
  setTimeout(() => { for (let k in CCS_GARM337) { ccsGarmGet(CCS_GARM337[k].f); CCS_GARM337[k].beard && ccsGarmGet(CCS_GARM337[k].beard); } ccsGarmGet("wear337/santa_hat"); ccsGarmGet("wear337/captain_tricorn"); }, 5000);

  // ---------- 1) โต๊ะรัศมีผิวตัวน้อง (ท่ายืน ก่อนพองขน) ----------
  var CCS_GNZ = 28, CCS_GNA = 40;
  function ccsGarmDog(i) {
    let pm = i.poseMesh, P = pm?.geometry?.attributes?.position, G = pm?.userData?.ccsG;
    if (!P || !G) return null;
    if (pm.userData.garm337 && pm.userData.garm337.P === P) return pm.userData.garm337;
    let hip = G.hip ?? 0.41 * G.H, nk = i.slots?.neck?.userData?.b0, zN = Math.min(G.zF * 0.82, (nk?.z ?? 0.33 * G.H / 1.15) - 0.1 * G.L), zR = 9;
    for (let k = 0; k < P.count; k += 2) P.getY(k) > hip * 0.75 && Math.abs(P.getX(k)) < 0.1 * G.H && (zR = Math.min(zR, P.getZ(k)));
    zR += 0.07 * G.L;   // ก้นฟูโผล่หลังชุดนิดหนึ่งเหมือนเสื้อหมาจริง
    let NZ = CCS_GNZ, NA = CCS_GNA, top = new Float32Array(NZ).fill(-9), bel = new Float32Array(NZ).fill(9), dz = (zN - zR) / (NZ - 1);
    for (let k = 0; k < P.count; k++) {
      let z = P.getZ(k), b = Math.round((z - zR) / dz);
      if (b < 0 || b >= NZ) continue;
      let y = P.getY(k);
      top[b] = Math.max(top[b], y);
      Math.abs(P.getX(k)) < 0.05 * G.H && y > hip * 0.35 && (bel[b] = Math.min(bel[b], y));
    }
    for (let b = 0; b < NZ; b++) bel[b] > 8 && (bel[b] = hip * 0.75);
    let cy = new Float32Array(NZ), rad = new Float32Array(NZ * NA).fill(-1);
    for (let b = 0; b < NZ; b++) cy[b] = (top[b] + bel[b]) / 2;
    for (let k = 0; k < P.count; k++) {
      let z = P.getZ(k), b = Math.round((z - zR) / dz);
      if (b < 0 || b >= NZ) continue;
      let x = P.getX(k), y = P.getY(k) - cy[b];
      if (P.getY(k) < Math.min(bel[b] - 0.02 * G.H, hip * 0.45)) continue;   // ต่ำกว่านี้ = ขา (ไม่นับเป็นลำตัว) · ไหล่/สะโพกที่ป่องลงมานับรวม (ไม่โผล่ทะลุข้างชุด)
      let a = ((Math.atan2(y, x) / (Math.PI * 2)) + 1) % 1, ai = Math.round(a * NA) % NA, r = Math.hypot(x, y);
      r > rad[b * NA + ai] && (rad[b * NA + ai] = r);
    }
    // เติมช่องว่าง (เวียนรอบ) แล้วเกลี่ยให้เนียน
    for (let b = 0; b < NZ; b++) for (let a = 0; a < NA; a++) if (rad[b * NA + a] < 0) {
      for (let d = 1; d < NA / 2; d++) { let l = rad[b * NA + ((a - d + NA) % NA)], r = rad[b * NA + ((a + d) % NA)]; if (l > 0 || r > 0) { rad[b * NA + a] = l > 0 && r > 0 ? (l + r) / 2 : Math.max(l, r); break; } }
      rad[b * NA + a] < 0 && (rad[b * NA + a] = 0.3 * G.H);
    }
    for (let it = 0; it < 2; it++) {
      let o = rad.slice();
      for (let b = 0; b < NZ; b++) for (let a = 0; a < NA; a++) {
        let s = 0, n = 0;
        for (let db = -1; db <= 1; db++) for (let da = -1; da <= 1; da++) { let bb = b + db; if (bb < 0 || bb >= NZ) continue; s += o[bb * NA + ((a + da + NA) % NA)]; n++; }
        rad[b * NA + a] = Math.max(o[b * NA + a], s / n);   // ไม่ให้ยุบเข้าในผิว
      }
    }
    // รัศมีขาจริงแต่ละข้าง (ก่อนพองขน) วัดรอบแกนขาช่วงกลางขา
    let LA = i.ud?.uLegA?.value ?? i.uni?.uLegA?.value, legR = [0, 0, 0, 0];
    if (LA) for (let q = 0; q < 4; q++) {
      let A = LA[q], ds = [];
      for (let k = 0; k < P.count; k += 2) {
        let y = P.getY(k); if (y < hip * 0.28 || y > hip * 0.55) continue;
        let t = Math.min(1, Math.max(0, (y - hip * 0.12) / (hip * 0.48))), ax = A.x + (A.z - A.x) * t, az = A.y + (A.w - A.y) * t, d = Math.hypot(P.getX(k) - ax, P.getZ(k) - az);
        d < 0.17 * G.H && ds.push(d);
      }
      ds.sort((a, b) => a - b);
      legR[q] = ds.length ? ds[Math.floor(ds.length * 0.9)] : 0.08 * G.H;
    }
    let T = { P, zR, zN, NZ, NA, dz, cy, rad, bel, hip, G, legR };
    T.at = (z, a) => {   // รัศมีผิว + จุดกลาง ที่ z และมุม a (เรเดียน) แบบ bilinear
      let fb = Math.min(NZ - 1.001, Math.max(0, (z - zR) / dz)), b0 = Math.floor(fb), tb = fb - b0,
        fa = ((((a / (Math.PI * 2)) % 1) + 1) % 1) * NA, a0 = Math.floor(fa) % NA, a1 = (a0 + 1) % NA, ta = fa - Math.floor(fa),
        r0 = rad[b0 * NA + a0] * (1 - ta) + rad[b0 * NA + a1] * ta, r1 = rad[(b0 + 1) * NA + a0] * (1 - ta) + rad[(b0 + 1) * NA + a1] * ta;
      return [r0 * (1 - tb) + r1 * tb, cy[b0] * (1 - tb) + cy[b0 + 1] * tb];
    };
    pm.userData.garm337 = T;
    return T;
  }

  // ---------- 2) รูปทรงชุดในไฟล์: ลำตัวทรงรี + ขาเสื้อแต่ละข้าง ----------
  function ccsGarmShape(S) {
    if (S.userData.garmShape) return S.userData.garmShape;
    let V = [], v = new H();
    S.updateMatrixWorld(!0);
    S.traverse((o) => { if (!o.isMesh) return; let P = o.geometry.attributes.position; for (let k = 0; k < P.count; k += 1) (v.fromBufferAttribute(P, k).applyMatrix4(o.matrixWorld), V.push(v.x, v.y, v.z)); });
    let n = V.length / 3, maxY = -9, minX = 9, maxX = -9;
    for (let k = 0; k < n; k++) (maxY = Math.max(maxY, V[k * 3 + 1]), (minX = Math.min(minX, V[k * 3])), (maxX = Math.max(maxX, V[k * 3])));
    let wid = maxX - minX, midMin = 9;
    for (let k = 0; k < n; k++) Math.abs(V[k * 3]) < 0.08 * wid && (midMin = Math.min(midMin, V[k * 3 + 1]));
    let cy = (maxY + midMin) / 2, ry = (maxY - midMin) / 2, rx = 0;
    for (let k = 0; k < n; k++) Math.abs(V[k * 3 + 1] - cy) < 0.15 * ry && (rx = Math.max(rx, Math.abs(V[k * 3])));
    let isLeg = (x, y) => { let e = 1 - (x / rx) ** 2; return e > 0 && y < cy - ry * Math.sqrt(e) - 0.03 * ry; };
    let z0 = 9, z1 = -9;
    for (let k = 0; k < n; k++) isLeg(V[k * 3], V[k * 3 + 1]) || ((z0 = Math.min(z0, V[k * 3 + 2])), (z1 = Math.max(z1, V[k * 3 + 2])));
    let zc = (z0 + z1) / 2, q4 = [0, 1, 2, 3].map(() => ({ x: 0, z: 0, n: 0, yb: 9, r: 0 }));
    for (let k = 0; k < n; k++) {
      let x = V[k * 3], y = V[k * 3 + 1], z = V[k * 3 + 2];
      if (!isLeg(x, y)) continue;
      let q = q4[(z > zc ? 0 : 2) + (x > 0 ? 1 : 0)];
      ((q.x += x), (q.z += z), q.n++, (q.yb = Math.min(q.yb, y)));
    }
    for (let q of q4) q.n && ((q.x /= q.n), (q.z /= q.n));
    for (let k = 0; k < n; k++) { let x = V[k * 3], y = V[k * 3 + 1], z = V[k * 3 + 2]; if (!isLeg(x, y)) continue; let q = q4[(z > zc ? 0 : 2) + (x > 0 ? 1 : 0)]; q.r = Math.max(q.r, Math.hypot(x - q.x, z - q.z) * 0.92); }
    for (let q of q4) q.yt = cy - ry * Math.sqrt(Math.max(0.05, 1 - (q.x / rx) ** 2));
    // เปลือกนอกลำตัวทุกทิศ (เปอร์เซ็นไทล์ 85 ของรัศมีในแต่ละช่อง → ไม่นับกระดุม/เข็มขัดที่นูนออก)
    let NZ = 18, NA = 32, bins = Array.from({ length: NZ * NA }, () => []);
    for (let k = 0; k < n; k++) {
      let x = V[k * 3], y = V[k * 3 + 1], z = V[k * 3 + 2];
      if (isLeg(x, y)) continue;
      let t = Math.min(NZ - 1, Math.max(0, Math.round(((z - z0) / (z1 - z0)) * (NZ - 1)))), a = Math.round(((((Math.atan2((y - cy) / ry, x / rx) / (Math.PI * 2)) % 1) + 1) % 1) * NA) % NA;
      bins[t * NA + a].push(Math.hypot(x / rx, (y - cy) / ry));
    }
    let sh = new Float32Array(NZ * NA);
    for (let b = 0; b < NZ * NA; b++) { let L = bins[b].sort((p, q) => p - q); sh[b] = L.length ? L[Math.min(L.length - 1, Math.floor(L.length * 0.85))] : -1; }
    for (let b = 0; b < NZ * NA; b++) if (sh[b] < 0) { let t = Math.floor(b / NA), a = b % NA; for (let d = 1; d < NA; d++) { let w = sh[t * NA + ((a + d) % NA)]; if (w > 0) { sh[b] = w; break; } } sh[b] < 0 && (sh[b] = 1); }
    let shell = (t, a) => {   // a = มุมในพิกัดปรับทรงรีแล้ว
      let ft = Math.min(NZ - 1.001, Math.max(0, t * (NZ - 1))), t0 = Math.floor(ft), tt = ft - t0, fa = ((((a / (Math.PI * 2)) % 1) + 1) % 1) * NA, a0 = Math.floor(fa) % NA, a1 = (a0 + 1) % NA, ta = fa - Math.floor(fa);
      return (sh[t0 * NA + a0] * (1 - ta) + sh[t0 * NA + a1] * ta) * (1 - tt) + (sh[(t0 + 1) * NA + a0] * (1 - ta) + sh[(t0 + 1) * NA + a1] * ta) * tt;
    };
    let R = { cy, ry, rx, z0, z1, zc, q4, isLeg, shell };
    S.userData.garmShape = R;
    return R;
  }

  // ---------- 3) วัสดุชุด: ใช้เชดเดอร์ขยับตัวของน้อง (ส่วน vertex) + สีผ้าของชุดเอง ----------
  function ccsGarmMat(i, m0) {
    let dm = i.poseMesh.material;
    if (!dm?.onBeforeCompile) return m0;
    let c = m0.clone();
    c.onBeforeCompile = (sh, r) => {
      let f = { uniforms: {}, vertexShader: sh.vertexShader, fragmentShader: sh.fragmentShader, defines: {} };
      dm.onBeforeCompile(f, r);
      Object.assign(sh.uniforms, f.uniforms);
      sh.vertexShader = f.vertexShader;
    };
    c.customProgramCacheKey = () => "ccsGarm337:" + (m0.type || "") + (m0.map ? "m" : "") + (m0.normalMap ? "n" : "");
    return c;
  }

  // ---------- 4) จัดรูปชุดลงตัวน้อง ----------
  function ccsGarmFit(i, S, key) {
    let D = ccsGarmDog(i), F = ccsGarmShape(S), L = i.ud?.uLegA?.value ?? i.uni?.uLegA?.value, paws = i.paws;
    if (!D || !L || !paws) return null;
    let G = D.G, hip = D.hip, mB = 0.022 * G.H, mL = 0.026 * G.H, yb = hip * 0.2, yt = hip * 0.82,
      legAx = (q, y) => { let A = L[q], t = Math.min(1, Math.max(0, (y - hip * 0.12) / (hip * 0.48))); return [A.x + (A.z - A.x) * t, A.y + (A.w - A.y) * t]; },
      zOf = (zg) => D.zR + ((zg - F.z0) / (F.z1 - F.z0)) * (D.zN - D.zR),
      bodyMap = (x, y, z, out) => {
        let t = (z - F.z0) / (F.z1 - F.z0), nx = x / F.rx, ny = (y - F.cy) / F.ry, a = Math.atan2(ny, nx), q = Math.hypot(nx, ny) / Math.max(0.2, F.shell(t, a)),
          zd = zOf(z), [Rd, cyd] = D.at(zd, a), y0 = cyd + Math.sin(a) * Rd,
          lo = 1 - Math.min(1, Math.max(0, (y0 - hip * 0.55) / (hip * 0.7))),   // ช่วงล่าง (ไหล่/สะโพกใกล้ขา) ตัวน้องป่องออกตอนขยับ → เผื่อระยะมากขึ้น ไม่ให้ขนโผล่
          rr = (Rd + mB + 0.04 * G.H * lo * lo) * q;
        return out.set(Math.cos(a) * rr, cyd + Math.sin(a) * rr, zd);
      },
      legMap = (x, y, z, qi, out) => {
        let g = F.q4[qi], u = (y - g.yb) / Math.max(1e-4, g.yt - g.yb), yd = yb + u * (yt - yb), [ax, az] = legAx(qi, yd), uc = Math.min(1, Math.max(0, u)), s = ((D.legR[qi] || paws[qi].w * 0.5) * (1 + 0.75 * uc * uc) + mL) / Math.max(1e-4, g.r);   // ต้นขาบานออกคลุมไหล่/สะโพก
        return out.set(ax + (x - g.x) * s, yd, az + (z - g.z) * s * 1.08);
      },
      grp = new J(), v = new H(), b = new H(), l = new H();
    grp.name = "ccsGarm337";
    let legs = [0, 0, 0, 0];
    S.traverse((o) => {
      if (!o.isMesh) return;
      let geo = o.geometry.clone(), P = geo.attributes.position, mw = o.matrixWorld;
      for (let k = 0; k < P.count; k++) {
        v.fromBufferAttribute(P, k).applyMatrix4(mw);
        if (F.isLeg(v.x, v.y)) {
          let qi = (v.z > F.zc ? 0 : 2) + (v.x > 0 ? 1 : 0), g = F.q4[qi];
          if (!g.n) { bodyMap(v.x, v.y, v.z, b); P.setXYZ(k, b.x, b.y, b.z); continue; }
          legs[qi] = 1;
          legMap(v.x, v.y, v.z, qi, l);
          // ช่วงบานต่อจากรูแขนบนตัวเสื้อ → ค่อย ๆ ไล่จากผิวลำตัวลงมาเป็นท่อขา (ไม่เกิดช่องโหว่ระหว่างรูแขนกับขาเสื้อ)
          let e2 = 1 - (v.x / F.rx) ** 2, eb = F.cy - F.ry * Math.sqrt(Math.max(0, e2)), dy = (eb - v.y) / F.ry, w = 1 - Math.min(1, Math.max(0, dy / 0.32));
          w > 0 ? (bodyMap(v.x, v.y, v.z, b), l.lerp(b, w * w * (3 - 2 * w))) : 0;
          P.setXYZ(k, l.x, l.y, l.z);
        } else (bodyMap(v.x, v.y, v.z, b), P.setXYZ(k, b.x, b.y, b.z));
      }
      geo.computeVertexNormals();
      geo.computeBoundingSphere();
      let mats = Array.isArray(o.material) ? o.material.map((m) => ccsGarmMat(i, m)) : ccsGarmMat(i, o.material), ms = new R(geo, mats);
      ((ms.frustumCulled = !1), (ms.castShadow = !1), (ms.receiveShadow = !0), (ms.userData.noWL = 1), (ms.userData.noOcc = !0), (ms.renderOrder = 2));
      grp.add(ms);
    });
    grp.userData.legs = legs;
    return grp;
  }

  // ---------- 5) หนวดซานต้า (ใต้จมูก ติดไปกับหัว) ----------
  function ccsGarmBeard(i, t, path) {
    let S = ccsGarmGet(path), fn = i.faceI?.n, hd = t.head;
    if (!S || !fn || !hd || !i.chowF) return;
    let G = i.poseMesh.userData.ccsG, P = i.poseMesh.geometry.attributes.position, best = -1, bd = 1e9, p = new H();
    for (let k = 0; k < P.count; k += 2) { let d = (P.getX(k) - fn[0]) ** 2 + (P.getY(k) - fn[1]) ** 2 + (P.getZ(k) - fn[2]) ** 2; d < bd && ((bd = d), (best = k)); }
    best >= 0 ? ccs327Skin(i, P, best, p) : p.set(...fn);
    let m = S.clone(!0), w = new J(), k = (0.36 * G.H) / 1.3;
    m.scale.setScalar(k);
    w.add(m);
    w.position.set(p.x, p.y - 0.035 * G.H, p.z - 0.02 * G.H);
    w.updateMatrix();
    hd.updateMatrix();
    w.applyMatrix4(new Oe().copy(hd.matrix).invert());
    w.traverse((o) => o.isMesh && ((o.castShadow = !0), (o.userData.noWL = 1)));
    hd.add(w);
  }
  // หมวกซานต้า / หมวกสามมุมกัปตัน: วางบนยอดหัวด้วยระบบหมวกเดิม (วัดผิวหัวจริง ตัดขนใต้หมวก)
  if (typeof CCS_HAT327 != "undefined") {
    for (let [nm, path, rot, k] of [["Hat_Santa337", "wear337/santa_hat", 0, 1.2], ["Hat_Tricorn337", "wear337/captain_tricorn", 0, 1.2]]) {
      CCS_HAT327[nm] = function (i, n) {
        let R = 0.4 * ccs323Sc(i), g = new J(), T = ccsGarmGet(path);
        if (!T) return g;
        let m = T.clone(!0);
        m.scale.setScalar(R * k);   // ใหญ่พอสวมครอบหัวฟู (ไม่เกาะบนยอดขน)
        m.rotation.y = rot;
        m.traverse((o) => o.isMesh && ((o.castShadow = !0), (o.frustumCulled = !1)));
        g.add(m);
        g.userData.R = R;
        return ccs327Place(i, n, g, 0.16, -0.05, -0.4);   // ตั้งบนหัวตามมุมหัวก่อน แล้วระบบวางหมวกกดลงจนแนบผิวหัว
      };
      typeof CCS_HAT327_FIT != "undefined" && (CCS_HAT327_FIT[nm] = ["s", 0.06]);
    }
  }

  // ---------- 6) ใส่ชุด (เรียกจาก qk) ----------
  function ccsGarm337Dress(i, a) {
    let { s, e, t, n } = a, C = s && CCS_GARM337[s.key];
    if (!C || !i.chowF || !t.back || !i.poseMesh) return !1;
    let S = ccsGarmGet(C.f);
    if (!S) return !1;   // ยังโหลดไม่เสร็จ → ใช้แบบเดิมไปก่อน (โหลดเสร็จแล้วแต่งใหม่เอง)
    let g = ccsGarmFit(i, S, s.key);
    if (!g) return !1;
    t.back.add(g);
    let D = ccsGarmDog(i), lg = g.userData.legs, ud = i.ud;
    if (ud?.uGarm) {
      ud.uGarm.value.set(D.zR + 0.02 * D.G.L, D.zN - 0.015 * D.G.L, lg.some(Boolean) ? D.hip * 0.2 + 0.01 : D.hip * 0.62, 1);
      ud.uGarmB.value.set(lg[2] || lg[3] ? 1 : 0, lg[0] || lg[1] ? 1 : 0, D.hip * 0.7, i.M?.zMid ?? 0);
      let cuff = lg.some(Boolean) ? D.hip * 0.2 + 0.01 : D.hip * 0.62;
      ud.uGarmC?.value.set(D.zR + 0.12 * D.G.L, D.zN - 0.035 * D.G.L, cuff + 0.035 * D.G.H, 1);
    }
    ud?.uPat && ((ud.uPat.value = 0), ud.uDeco && (ud.uDeco.value = 0));   // ไม่ทาลายเสื้อบนขนซ้ำใต้ชุด 3D
    if (!e.head && t.head && C.hat && typeof ccsHat327 == "function") { let h = ccsHat327(i, C.hat, n); h && t.head.add(h); }
    C.beard && !e.face && ccsGarmBeard(i, t, C.beard);
    return !0;
  }
  function ccsGarm337Has(k) { return !!CCS_GARM337[k]; }
