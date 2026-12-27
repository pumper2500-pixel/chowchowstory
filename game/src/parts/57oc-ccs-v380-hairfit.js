  // ===== v380: ผมอยู่ใต้หมวกจริง =====
  // เดิมผมกับหมวกสุ่มมาคนละชิ้นแล้วสวมทับกันตรง ๆ ผมทรงฟูโตกว่าหมวก เลยทะลุเป็นปื้นทั่วใบ
  // ตอนนี้: วัดผิวในของหมวกรอบทิศจากกลางหัว แล้วกดผมส่วนที่อยู่ใต้หมวกให้แนบใต้ผิวนั้น ผมนอกขอบหมวกค่อย ๆ ฟูออก · หมวกคลุมทั้งหัวซ่อนผมไปเลย · คำนวณครั้งเดียวต่อคู่
  function ccsHeadPts(name, step) {   // จุดบนผิวชิ้นส่วน (พิกัดเทียบกลางหัว) + เมทริกซ์แปลงจุดดิบ
    const cc = (ccsHeadPts.c ??= {}); if (cc[name + step]) return cc[name + step]; let m = null; ko.traverse((o) => { !m && o.isSkinnedMesh && (o.name === name || o.parent?.name === name) && (m = o); }); if (!m) return null; ko.updateMatrixWorld(!0);
    const hi = m.skeleton.bones.findIndex((b) => b.name === "Head"); if (hi < 0) return null; const M = new Oe().makeTranslation(0, -.87, .02).multiply(m.matrixWorld).multiply(m.bindMatrixInverse).multiply(m.skeleton.bones[hi].matrixWorld).multiply(m.skeleton.boneInverses[hi]).multiply(m.bindMatrix);
    const p = m.geometry.attributes.position, V = Array.from({ length: p.count }, (_, i) => new H().fromBufferAttribute(p, i).applyMatrix4(M)), P = [];
    if (!step) P.push(...V); else { const ix = m.geometry.index, n = ix ? ix.count : p.count, q = (i) => V[ix ? ix.getX(i) : i]; for (let i = 0; i < n; i += 3) { const a = q(i), b = q(i + 1), c = q(i + 2), k = Math.max(1, Math.ceil(Math.max(a.distanceTo(b), b.distanceTo(c), c.distanceTo(a)) / step)); for (let u = 0; u <= k; u++) for (let v = 0; v <= k - u; v++) P.push(new H().addScaledVector(a, 1 - (u + v) / k).addScaledVector(b, u / k).addScaledVector(c, v / k)); } }
    return (cc[name + step] = { m, M, P, V });
  }
  function ccsHatShell(hat) {   // ผิวในของหมวก: ทิศละจุด (ละเอียดราว 2.5°) เก็บระยะใกล้สุดที่อยู่นอกหนังหัว
    const cc = (ccsHatShell.c ??= {}); if (cc[hat]) return cc[hat]; const A = ccsHeadPts(hat, .012), B = ccsHeadPts("Body_10", .022); if (!A || !B) return null; const cell = (x, y, zz) => { const la = Math.round(Math.acos(Math.max(-1, Math.min(1, y))) / .044), s = Math.max(1, Math.round(6.2832 * Math.sin(la * .044) / .044)); return la * 200 + (Math.round((Math.atan2(x, zz) + 3.1416) / 6.2832 * s) % s); };
    const HD = B.P.filter((p) => p.y > -.27).map((p) => { const r = p.length(); return [p.x / r, p.y / r, p.z / r, r]; }), G = new Map(), headR = (x, y, zz) => { let b = -2, r = .29; for (const h of HD) { const d = h[0] * x + h[1] * y + h[2] * zz; d > b && ((b = d), (r = h[3])); } return b > .97 ? r : 0; };
    for (const p of A.P) { const r = p.length(); if (r < .2) continue; const x = p.x / r, y = p.y / r, zz = p.z / r, k = cell(x, y, zz), g = G.get(k); if (g) { r > g[4] && (g[4] = r); if (g[3] <= r) continue; } if (r < headR(x, y, zz) - .012) continue; G.set(k, [x, y, zz, r, Math.max(r, g ? g[4] : 0)]); }
    return (cc[hat] = { L: [...G.values()], headR });
  }
  function ccsHairFit(hair, hat) {   // → เรขาคณิตผมที่กดแล้ว · 0 = ไม่ต้องมีผม · null = ใช้ของเดิม
    const cc = (ccsHairFit.c ??= {}), id = hair + "|" + hat; if (id in cc) return cc[id]; const S = ccsHatShell(hat), A = ccsHeadPts(hair, 0); if (!S || !A) return (cc[id] = null);
    const n = A.V.length, out = new Float32Array(n * 3), inv = A.M.clone().invert(), v = new H(), C0a = Math.cos(.05), CR = Math.cos(.42); let cov = 0, ch = 0;
    for (let i = 0; i < n; i++) {
      v.copy(A.V[i]); const r = v.length(), x = v.x / r, y = v.y / r, zz = v.z / r; let lim = 9, on = !1, top = 0; for (const h of S.L) { const d = h[0] * x + h[1] * y + h[2] * zz; if (d < CR) continue; const l = d >= C0a ? (h[3] < .60 && (on = !0), h[4] > top && (top = h[4]), h[3] - .014) : h[3] - .014 + .42 * (Math.acos(d) - .05); l < lim && (lim = l); }
      on && cov++; if (r > lim) { const hr2 = S.headR(x, y, zz), f = Math.max(lim, on ? Math.min(hr2 + .006, top - .005) : hr2 + .009);   /* ไม่กดจนจมหนังหัว ไม่งั้นเห็นหนังหัวโผล่ใต้ขอบหมวก */ if (f < r) { v.multiplyScalar(f / r); ch++; } } v.applyMatrix4(inv).toArray(out, i * 3);
    }
    if (cov > n * .86) return (cc[id] = 0); if (!ch) return (cc[id] = null); const g0 = A.m.geometry, g = new qe(); for (const k in g0.attributes) g.setAttribute(k, g0.attributes[k]); g.setIndex(g0.index); for (const q of g0.groups) g.addGroup(q.start, q.count, q.materialIndex); g.setAttribute("position", new Je(out, 3)); return (cc[id] = g);
  }
  function ccsHairUnder(root, parts) {   // ใช้กับตัวละครที่เพิ่งประกอบ
    const hair = parts.find((k) => k.startsWith("Hairstyle_")), hat = parts.find((k) => /^(Hat|Headphones)_/.test(k)); if (!hair || !hat) return; const g = ccsHairFit(hair, hat); if (g === null) return; const L = []; root.traverse((o) => { o.isMesh && (o.name === hair || o.parent?.name === hair) && L.push(o); }); for (const o of L) g ? (o.geometry = g) : o.removeFromParent();
  }
  // ---------- ตัวในเสื้อผ้า: เนื้อขา/หลัง/แขนอวบกว่าผ้า ทะลุเป็นรู ๆ → ยุบผิวเฉพาะจุดที่มีผ้าคลุมอยู่ ----------
  function ccsRestPart(name) {   // จุดท่าตั้งต้น ผิวแนบ และเมทริกซ์ของแต่ละจุด
    const cc = (ccsRestPart.c ??= {}); if (cc[name] !== undefined) return cc[name]; let m = null; ko.traverse((o) => { !m && o.isSkinnedMesh && (o.name === name || o.parent?.name === name) && (m = o); }); if (!m) return (cc[name] = null); ko.updateMatrixWorld(!0);
    const g = m.geometry, p = g.attributes.position, nr = g.attributes.normal, si = g.attributes.skinIndex, sw = g.attributes.skinWeight, sk = m.skeleton, pre = new Oe().multiplyMatrices(m.matrixWorld, m.bindMatrixInverse), BM = sk.bones.map((b, i) => new Oe().multiplyMatrices(pre, b.matrixWorld).multiply(sk.boneInverses[i]).multiply(m.bindMatrix)), V = [], N = [], D = []; let lo = 9;
    const mat = (i) => { const M = new Oe(), E = M.elements; E.fill(0); let s = 0; for (let k = 0; k < 4; k++) s += sw.getComponent(i, k); for (let k = 0; k < 4; k++) { const w = sw.getComponent(i, k) / (s || 1), B = BM[si.getComponent(i, k)].elements; if (w) for (let e = 0; e < 16; e++) E[e] += B[e] * w; } return M; };
    for (let i = 0; i < p.count; i++) { const M = mat(i), v = new H().fromBufferAttribute(p, i).applyMatrix4(M); V.push(v); lo = Math.min(lo, v.y); N.push(new H().fromBufferAttribute(nr, i).transformDirection(M)); let hd = 0, lg = 0, ex = 0; for (let k = 0; k < 4; k++) { const b = sk.bones[si.getComponent(i, k)].name, w = sw.getComponent(i, k); /^(Head|Neck)$/.test(b) ? (hd += w) : /UpLeg|(Left|Right)Leg$|Hips/.test(b) ? (lg += w) : /Hand|Foot|Toe/.test(b) && (ex += w); } D.push(hd > .4 ? 0 : ex > .5 ? .007 : lg > .5 ? .036 : .014); }
    return (cc[name] = { m, V, N, D, mat, lo });
  }
  function ccsClothPts(name) {   // จุดถี่ ๆ บนผิวผ้า จัดลงช่องตาราง 3 ซม.
    const A = ccsRestPart(name); if (!A) return null; if (A.G) return A.G; const ix = A.m.geometry.index, G = (A.G = new Map()), n = ix ? ix.count : A.V.length, q = (i) => A.V[ix ? ix.getX(i) : i]; for (let i = 0; i < n; i += 3) { const a = q(i), b = q(i + 1), c = q(i + 2), k = Math.max(1, Math.ceil(Math.max(a.distanceTo(b), b.distanceTo(c), c.distanceTo(a)) / .014)); for (let u = 0; u <= k; u++) for (let v = 0; v <= k - u; v++) { const p = new H().addScaledVector(a, 1 - (u + v) / k).addScaledVector(b, u / k).addScaledVector(c, v / k), id = Math.floor(p.x / .03) + "," + Math.floor(p.y / .03) + "," + Math.floor(p.z / .03); (G.get(id) ?? G.set(id, []).get(id)).push(p); } } return G;
  }
  function ccsClothCover(body, cloth) {   // จุดไหนของตัวอยู่ใต้ผ้าชิ้นนี้ (0–1)
    const cc = (ccsClothCover.c ??= {}), A = ccsRestPart(body), id = A.V.length + cloth; if (cc[id]) return cc[id]; const G = ccsClothPts(cloth), K1 = new Float32Array(A.V.length); if (G) A.V.forEach((v, i) => { if (!A.D[i]) return; let d = 9; const x = Math.floor(v.x / .03), y = Math.floor(v.y / .03), zz = Math.floor(v.z / .03); for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) for (let c = -1; c < 2; c++) { const L = G.get(x + a + "," + (y + b) + "," + (zz + c)); if (L) for (const p of L) d = Math.min(d, p.distanceToSquared(v)); } d = Math.sqrt(d); K1[i] = Math.max(0, Math.min(1, (.032 - d) / .010)); }); return (cc[id] = K1);
  }
  function ccsBodyIn(root, parts) {
    const b = parts.find((k) => k.startsWith("Body_")); if (!b) return;
    if (parts.some((k) => k.startsWith("Costume_") && ccsRestPart(k)?.lo < .03)) { const sh = parts.filter((k) => /^Shoe_/.test(k)), L = []; root.traverse((o) => { o.isMesh && (sh.includes(o.name) || sh.includes(o.parent?.name)) && L.push(o); }); for (const o of L) o.removeFromParent(); parts = parts.filter((k) => !sh.includes(k)); }   // ชุดที่มีเท้าในตัว ไม่ต้องใส่รองเท้าซ้อน
    const cl = parts.filter((k) => /^(Pants|Shorts|Outfit|Outwear|Costume|Socks|Shoe|Gloves)_/.test(k)); if (!cl.length) return; const cc = (ccsBodyIn.c ??= new Map()), id = b + cl.join(); let g = cc.get(id);
    if (!g) { const A = ccsRestPart(b); if (!A) return; const C = cl.map((k) => ccsClothCover(b, k)), n = A.V.length, out = new Float32Array(n * 3), v = new H(), p0 = A.m.geometry.attributes.position; for (let i = 0; i < n; i++) { let k = 0; for (const c of C) k = Math.max(k, c[i]); if (k) v.copy(A.V[i]).addScaledVector(A.N[i], -A.D[i] * k).applyMatrix4(A.mat(i).invert()); else v.fromBufferAttribute(p0, i); v.toArray(out, i * 3); } const g0 = A.m.geometry; g = new qe(); for (const k in g0.attributes) g.setAttribute(k, g0.attributes[k]); g.setIndex(g0.index); for (const o of g0.groups) g.addGroup(o.start, o.count, o.materialIndex); g.setAttribute("position", new Je(out, 3)); cc.set(id, g); }
    root.traverse((o) => { o.isMesh && (o.name === b || o.parent?.name === b) && (o.geometry = g); });
  }
