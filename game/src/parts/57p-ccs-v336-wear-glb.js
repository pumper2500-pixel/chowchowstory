  // ===== v336: หมวกอุนจิ 3 แบบ + หมวกเกมเมอร์ RGB + ชุดเกมเมอร์ RGB ใช้โมเดล GLB ที่ส่งมา (public/farm/wear) =====
  //   ไฟล์ออกแบบรอบจุดกลางหัว/กลางลำตัว · 1 หน่วยในไฟล์ = รัศมีหัวออกแบบ (R ของหมวกเดิม)
  //   หมวก: ใช้ตำแหน่ง/มุม/รัศมีจากตัวสร้างเดิม แล้ววางโมเดลไฟล์แทน → ระบบวัดหัวเดิม (แนบหัว/วางบนยอด ตัดขน) ทำงานต่อได้
  //   ชุด: ตัวเสื้อวัดจากลำตัวน้องจริง (กว้าง สูง ยาว) · ปลายแขนเสื้อติดกับขาหน้า ขยับตามขาตอนเดิน
  //   โหลดไม่เสร็จ/โหลดไม่ได้ → ใช้แบบเดิมไปก่อน
  var CCS_WEAR336 = {}, ccsWear336Req = null, CCS_WEAR336_HATS = ["Hat_Poop", "Hat_Poop_Gold", "Hat_Poop_Pink", "Hat_RGB_Gamer"];
  function ccsWear336Load() {
    if (ccsWear336Req || typeof Po != "function") return;
    ccsWear336Req = Promise.all([...CCS_WEAR336_HATS, "rgb_gamer"].map((n) =>
      Po(`/farm/wear/${n}.glb`).then((g) => {
        let s = g.scene;
        s.traverse((o) => o.isMesh && ccsWear336Float(o.geometry));
        s.updateMatrixWorld(!0);
        n === "Hat_RGB_Gamer" && ccs339GamerHat(s);   // v339: ไมค์ลงระดับปาก + ไฟ RGB เปลี่ยนเอฟเฟกต์ได้
        CCS_WEAR336[n] = s;
      }).catch((e) => console.warn("wear336", n, e)),
    )).then(() => {
      // ใส่อยู่ตอนโหลดเสร็จ → แต่งตัวใหม่ด้วยโมเดลไฟล์
      try {
        let o = typeof Ar == "function" ? Ar() : null, ks = o ? Object.values(o) : [];
        ks.some((k) => /Hat_Poop|Hat_RGB_Gamer|rgb_gamer/.test(k)) && Le[0]?.rig && qk(Le[0].rig, o);
      } catch (e) {}
    });
  }
  setTimeout(ccsWear336Load, 2500);
  // ไฟล์บีบอัดเก็บพิกัดเป็นจำนวนเต็ม (-1..1) → แปลงเป็นทศนิยมก่อน ไม่งั้นตอนบีบหมวกตามหัว/ย้ายพิกัดเสื้อ ค่าจะถูกตัดจนพัง (ดำ + เส้นยาว)
  function ccsWear336Float(geo) {
    for (let nm in geo.attributes) {
      let A = geo.attributes[nm];
      if (A.array instanceof Float32Array && !A.normalized) continue;
      let s = A.itemSize, out = new Float32Array(A.count * s), get = [(k) => A.getX(k), (k) => A.getY(k), (k) => A.getZ(k), (k) => A.getW(k)];
      for (let k = 0; k < A.count; k++) for (let c = 0; c < s; c++) out[k * s + c] = get[c](k);
      geo.setAttribute(nm, new Je(out, s, !1));
    }
  }
  // หมวก: ห่อตัวสร้างเดิม
  (() => {
    if (typeof CCS_HAT327 == "undefined") return;
    for (let n of CCS_WEAR336_HATS) {
      let old = CCS_HAT327[n];
      if (!old) continue;
      CCS_HAT327[n] = function (i, nn) {
        ccsWear336Load();
        let g0 = old(i, nn), T = CCS_WEAR336[n];
        if (!T || !g0) return g0;
        let R = g0.userData?.R ?? 0.4 * ccs323Sc(i), g = new J(), m = T.clone(!0);
        (g.position.copy(g0.position), g.quaternion.copy(g0.quaternion), g.scale.copy(g0.scale));
        m.scale.setScalar(R);
        m.traverse((o) => o.isMesh && ((o.castShadow = !0), (o.frustumCulled = !1)));
        // หมวกนางฟ้า: วัดการวางบนหัวจากก้อนเมฆสีครีม (สายห้อยคาง/ปีกไม่นับ) → เมฆแนบหัว ไม่ลอย
        n === "Hat_Poop_Gold" && m.traverse((o) => o.isMesh && /fff1d4/i.test(o.material?.name ?? "") && (o.userData.seat = 1));
        g.add(m);
        n === "Hat_RGB_Gamer" && typeof ccs331Live == "function" && ccs331Live(m);   // v339: ไฟบนหมวกวิ่งตามเอฟเฟกต์ที่เลือก
        g.userData.R = R;   // ไม่มี post (สายรัดคาง/หูฟังอยู่ในโมเดลแล้ว)
        return g;
      };
    }
  })();
  // ชุดเกมเมอร์ RGB: วัดลำตัวน้องจากจุดบนผิวจริง (ท่ายืนตั้งต้น)
  function ccsWear336Body(i) {
    let P = i.poseMesh?.geometry?.attributes?.position, G = i.poseMesh?.userData?.ccsG;
    if (!P || !G || typeof ccs327Skin != "function") return null;
    let hip = G.hip ?? 0.41 * G.H, back = (G.zB ?? -0.5 * G.L) + 0.05 * G.L, front = i.slots?.neck?.userData.b0?.z ?? (G.zF ?? 0.4 * G.L) * 0.7;
    if (!(front > back)) return null;
    let zc = back + (front - back) * 0.5, v = new H(), W = 0, y0 = 1e9, y1 = -1e9;
    for (let k = 0; k < P.count; k += 2) {
      ccs327Skin(i, P, k, v);
      if (Math.abs(v.z - zc) > (front - back) * 0.16 || v.y < hip * 0.5) continue;
      W = Math.max(W, Math.abs(v.x));
      y0 = Math.min(y0, v.y);
      y1 = Math.max(y1, v.y);
    }
    if (!(W > 0) || !(y1 > y0)) return null;
    let fur = 1.1;   // ขนฟูรอบตัว → เสื้ออยู่นอกขน
    return { sx: (W * fur) / 0.93, sy: ((y1 - y0) / 2) * fur / 0.75, sz: (front - back) / 1.96, cx: 0, cy: (y0 + y1) / 2 - 0.04 * (((y1 - y0) / 2) * fur / 0.75), cz: back + 1.035 * ((front - back) / 1.96) };
  }
  // v336: แขนเสื้อในไฟล์เป็นท่อแข็งยาวถึงพื้น ใหญ่กว่าขา → จัดใหม่ให้หุ้มรอบแกนขาหน้าจริง
  // (ปลายแขนเหนืออุ้งเท้า ต้นแขนสอดเข้าใต้ตัวเสื้อ ขนาดเท่าขาที่มีขน)
  function ccsWear336Sleeve(i, s, paw, q) {
    let L = i.ud?.uLegA?.value ?? i.uni?.uLegA?.value, G = i.poseMesh?.userData?.ccsG, A = L?.[q];
    if (!A || !G) return;
    let hip = G.hip ?? 0.41 * G.H, bx = [1e9, -1e9], by = [1e9, -1e9], bz = [1e9, -1e9];
    s.traverse((o) => { if (!o.isMesh) return; let P = o.geometry.attributes.position;
      for (let k = 0; k < P.count; k++) { let x = P.getX(k), y = P.getY(k), z = P.getZ(k);
        bx[0] = Math.min(bx[0], x); bx[1] = Math.max(bx[1], x); by[0] = Math.min(by[0], y); by[1] = Math.max(by[1], y); bz[0] = Math.min(bz[0], z); bz[1] = Math.max(bz[1], z); } });
    if (!(by[1] > by[0])) return;
    // ศูนย์กลาง/ขนาดท่อแขนจากค่าในไฟล์ (ไม่รวมเม็ดตกแต่งที่ยื่นออกข้าง)
    let fm = s.userData.fm, sd = Math.sign(paw.x ?? paw.side ?? 1) || 1, e = fm?.elements;
    let yb = hip * 0.27, yt = hip * 0.86, rx = paw.w * 0.98, rz = paw.w * 1.05,
      c0 = fm ? new H(sd * 0.632, -0.47, 0.491).applyMatrix4(fm) : new H((bx[0] + bx[1]) / 2, 0, (bz[0] + bz[1]) / 2),
      cx = c0.x, cz = c0.z,
      hx = fm ? 0.37 * Math.hypot(e[0], e[1], e[2]) : Math.max(1e-4, (bx[1] - bx[0]) / 2), hz = fm ? 0.37 * Math.hypot(e[8], e[9], e[10]) : Math.max(1e-4, (bz[1] - bz[0]) / 2), hy = by[1] - by[0],
      axis = (y) => { let t = Math.min(1, Math.max(0, (y - hip * 0.12) / (hip * 0.48))); return [A.x + (A.z - A.x) * t, A.y + (A.w - A.y) * t]; },
      kx = rx / hx, ky = (yt - yb) / hy, kz = rz / hz;
    s.traverse((o) => { if (!o.isMesh) return; let g = o.geometry, P = g.attributes.position, N = g.attributes.normal;
      for (let k = 0; k < P.count; k++) {
        let ny = yb + (P.getY(k) - by[0]) * ky, [ax, az] = axis(ny);
        P.setXYZ(k, ax + (P.getX(k) - cx) * kx, ny, az + (P.getZ(k) - cz) * kz);
        if (N) { let nx = N.getX(k) / kx, nn = N.getY(k) / ky, nz = N.getZ(k) / kz, l = Math.hypot(nx, nn, nz) || 1; N.setXYZ(k, nx / l, nn / l, nz / l); }
      }
      P.needsUpdate = !0; N && (N.needsUpdate = !0); g.computeBoundingSphere(); });
  }
  // อบโมเดลเป็นพิกัดโมเดลน้อง แล้วแยกส่วนปลายแขน (ต่ำกว่าท้อง) ซ้าย/ขวา ไปติดขาหน้า
  function ccsWear336Dress(i, t) {
    let T = CCS_WEAR336.rgb_gamer, f = T && ccsWear336Body(i);
    if (!f || !t.back) return !1;
    let M = new Oe().compose(new H(f.cx, f.cy, f.cz), new At(), new H(f.sx, f.sy, f.sz)), body = new J(), sl = [new J(), new J()], a = new H(), b = new H(), c = new H();
    T.updateMatrixWorld(!0);
    T.traverse((o) => {
      if (!o.isMesh) return;
      // v336: แยกแขนเสื้อทั้งท่อ (เดิมตัดเฉพาะขอบล่าง y < -0.8 → ท่อแขนที่เหลือติดตัวเสื้อแข็ง ๆ ยาวถึงพื้น)
      // ใช้ชิ้นที่ต่อกัน (connected component) แล้วดูจุดกลาง: ใกล้แกนแขนในไฟล์ (x ±0.632, z 0.491) และต่ำกว่ากลางตัว
      let ix = o.geometry.index, P0 = o.geometry.attributes.position, nV = P0.count, par = new Int32Array(nV).map((_, q) => q),
        fd = (q) => { for (; par[q] !== q; ) q = par[q] = par[par[q]]; return q; };
      if (ix) for (let k = 0; k < ix.count; k += 3) { let r0 = fd(ix.getX(k)); par[fd(ix.getX(k + 1))] = r0; par[fd(ix.getX(k + 2))] = fd(r0); }
      let cs = new Map();
      for (let q = 0; q < nV; q++) { let r0 = fd(q), e = cs.get(r0) ?? [0, 0, 0, 0]; a.fromBufferAttribute(P0, q).applyMatrix4(o.matrixWorld); e[0] += a.x; e[1] += a.y; e[2] += a.z; e[3]++; cs.set(r0, e); }
      let side = (q) => { let e = cs.get(fd(q)), x = e[0] / e[3], y = e[1] / e[3], z = e[2] / e[3]; return y < -0.3 && Math.hypot(Math.abs(x) - 0.632, z - 0.491) < 0.4 ? (x < 0 ? 1 : 2) : 0; };
      let geo = ix ? o.geometry.toNonIndexed() : o.geometry.clone(), Pp = geo.attributes.position;
      geo.applyMatrix4(new Oe().multiplyMatrices(M, o.matrixWorld));
      sl[0].userData.fm ??= new Oe().multiplyMatrices(M, o.matrixWorld); sl[1].userData.fm ??= sl[0].userData.fm;
      let parts = [[], [], []];
      for (let k = 0; k < Pp.count; k += 3) parts[ix ? side(ix.getX(k)) : 0].push(k);
      parts.forEach((L, w) => {
        if (!L.length) return;
        let g2 = new qe(), names = Object.keys(geo.attributes);
        for (let nm of names) {
          let A = geo.attributes[nm], s = A.itemSize, out = new Float32Array(L.length * 3 * s);
          L.forEach((k, q) => out.set(A.array.subarray(k * s, (k + 3) * s), q * 3 * s));
          g2.setAttribute(nm, new Je(out, s, A.normalized));
        }
        g2.computeBoundingSphere();
        let ms = new R(g2, o.material);
        ((ms.castShadow = !0), (ms.frustumCulled = !1), (w ? sl[w - 1] : body).add(ms));
      });
    });
    t.back.add(body);
    // ปลายแขน → ช่องขาหน้าด้านเดียวกัน (ขยับตามขา) · ไม่มีช่องขา → ติดกับตัวเสื้อ
    let fr = (i.paws ?? []).map((p, q) => [p, q]).filter(([p]) => p.front);
    sl.forEach((s, j) => {
      if (!s.children.length) return;
      let want = j === 0 ? -1 : 1, hit = fr.find(([p]) => Math.sign(p.x ?? p.side ?? 0) === want);
      hit && ccsWear336Sleeve(i, s, hit[0], hit[1]);
      hit && i.pawSlots?.[hit[1]] ? i.pawSlots[hit[1]].add(s) : body.add(s);
    });
    return !0;
  }

  // v339: หมวกเกมเมอร์ RGB (ไฟล์ GLB)
  //   1) ก้านไมค์ + หัวไมค์: หาชิ้นจากโครงสร้างจริง (ชิ้นสีดำที่อยู่ใต้ระดับหู พุ่งไปข้างหน้า) แล้วงอปลายลงมาระดับปาก
  //      โคนก้านที่หูฟังไม่ขยับ น้ำหนักการงอเพิ่มตามระยะไปข้างหน้า → ก้านโค้งต่อเนื่อง ไม่ขาด
  //   2) แถบไฟ 8 สีในไฟล์ (สีตายตัว) → ใช้วัสดุไฟ RGB ตัวเดียวกับชุดเกมเมอร์ เปลี่ยนเอฟเฟกต์ 20 แบบ/สีได้ในตู้เสื้อผ้า
  var CCS339_LIGHT = ["ff338c", "ff914c", "ffe366", "43ffa3", "39eaff", "588cff", "c76bff", "ff55cf"];
  function ccs339Parts(g) {
    let P = g.attributes.position, I = g.index, n = P.count, par = new Int32Array(n).map((_, k) => k), key = new Map();
    let f = (a) => { while (par[a] !== a) a = par[a] = par[par[a]]; return a; }, un = (a, b) => { a = f(a); b = f(b); a !== b && (par[b] = a); };
    if (I) for (let k = 0; k < I.count; k += 3) (un(I.getX(k), I.getX(k + 1)), un(I.getX(k), I.getX(k + 2)));
    for (let k = 0; k < n; k++) { let q = P.getX(k).toFixed(4) + "," + P.getY(k).toFixed(4) + "," + P.getZ(k).toFixed(4), o = key.get(q); o == null ? key.set(q, k) : un(o, k); }
    let parts = new Map();
    for (let k = 0; k < n; k++) { let r = f(k), b = parts.get(r); b || parts.set(r, (b = { v: [], lo: new H(1e9, 1e9, 1e9), hi: new H(-1e9, -1e9, -1e9) })); b.v.push(k); b.lo.min(ccs339V.fromBufferAttribute(P, k)); b.hi.max(ccs339V); }
    return [...parts.values()];
  }
  var ccs339V = new H();
  function ccs339GamerHat(s) {
    let sm = (a, b, x) => { let t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
    s.traverse((o) => {
      if (!o.isMesh) return;
      let nm = (o.material?.name ?? "").toLowerCase(), g = o.geometry, P = g.attributes.position;
      if (nm === "16172a" || CCS339_LIGHT.includes(nm)) {   // ก้านไมค์ (ใต้ระดับหู ยื่นไปหน้า) + หัวไมค์ + ไฟ LED ที่หัวไมค์
        let mic = ccs339Parts(g).filter((b) => b.hi.y < (nm === "16172a" ? 0 : -0.25) && b.lo.z > -0.1 && b.hi.z > 0.5);   // ไฟ: เอาเฉพาะ LED หัวไมค์ (ต่ำกว่าปีกหมวกมาก) ไม่แตะแถบไฟขอบปีก
        for (let b of mic) for (let k of b.v) {
          let z = P.getZ(k), w = sm(0.08, 0.72, z);
          P.setY(k, P.getY(k) - 0.3 * w);   // ลงมาระดับปาก
          P.setZ(k, z + 0.05 * w);          // ยื่นออกหน้านิดนึง ไม่จมขนปาก
          P.setX(k, P.getX(k) - 0.03 * w);
        }
        mic.length && ((P.needsUpdate = !0), g.computeVertexNormals(), g.computeBoundingSphere());
        if (nm === "16172a") return;
      }
      let li = CCS339_LIGHT.indexOf(nm);
      if (li < 0 || typeof ccsRgbGlowMat != "function") return;
      let n = P.count, U = new Float32Array(n), C = new Float32Array(n * 3);
      for (let k = 0; k < n; k++) U[k] = (li + 0.5) / CCS339_LIGHT.length;   // 8 ช่องไฟเรียงตามสีเดิมในไฟล์
      g.setAttribute("rgbU", new Je(U, 1));
      g.setAttribute("color", new Je(C, 3));
      g.userData.rgbFx = "gen";
      g.userData.rgbKey = "gamer";
      o.material = ccsRgbGlowMat("hat339", { k: 1.5, dim: 1118481 });
    });
  }
