  // ===== v380: ผมอยู่ใต้หมวกจริง ตัวอยู่ในเสื้อผ้าจริง =====
  // เดิมผมกับหมวกสุ่มมาคนละชิ้นแล้วสวมทับกันตรง ๆ ผมทรงฟูโตกว่าหมวก เลยทะลุเป็นปื้นทั่วใบ
  // ตอนนี้: วัดผิวในของหมวกรอบทิศจากกลางหัว แล้วกดผมส่วนที่อยู่ใต้หมวกให้แนบใต้ผิวนั้น ผมนอกขอบหมวกค่อย ๆ ฟูออก · หมวกคลุมทั้งหัวซ่อนผมไปเลย · คำนวณครั้งเดียวต่อคู่
  // v381: ค้นเฉพาะช่องใกล้เคียงในตารางทิศ/ตารางพื้นที่ ไม่ไล่ทุกจุดคูณทุกจุด (เดิมชาวเมืองคนใหม่หนึ่งคนกินได้ถึงครึ่งวินาที เดินเข้าสวนเชาเชาจึงกระตุกยาว)
  function ccsPart380(name) {   // ชื่อชิ้นส่วน → เมช (จดไว้ครั้งเดียว ไม่ไล่ทั้งต้นไม้ทุกครั้ง)
    let M = ccsPart380.m; if (!M || ccsPart380.k !== ko) { M = ccsPart380.m = new Map(); ccsPart380.k = ko; ko.updateMatrixWorld(!0); ko.traverse((o) => { if (!o.isSkinnedMesh) return; for (const n of [o.name, o.parent?.name]) n && !M.has(n) && M.set(n, o); }); } return M.get(name) ?? null;
  }
  function ccsTriPts(P, ix, step, f) {   // เดินจุดถี่ ๆ บนผิว (P = [x,y,z,…]) เรียก f(x,y,z)
    const n = ix ? ix.count : P.length / 3; for (let i = 0; i < n; i += 3) { const a = (ix ? ix.getX(i) : i) * 3, b = (ix ? ix.getX(i + 1) : i + 1) * 3, c = (ix ? ix.getX(i + 2) : i + 2) * 3, L = (p, q) => Math.hypot(P[p] - P[q], P[p + 1] - P[q + 1], P[p + 2] - P[q + 2]), k = Math.max(1, Math.ceil(Math.max(L(a, b), L(b, c), L(c, a)) / step)); for (let u = 0; u <= k; u++) for (let v = 0; v <= k - u; v++) { const r = u / k, s = v / k, q = 1 - r - s; f(P[a] * q + P[b] * r + P[c] * s, P[a + 1] * q + P[b + 1] * r + P[c + 1] * s, P[a + 2] * q + P[b + 2] * r + P[c + 2] * s); } }
  }
  function ccsHeadPts(name) {   // จุดของชิ้นส่วนบนหัว (เทียบกลางหัว) + เมทริกซ์แปลงจุดดิบ
    const cc = (ccsHeadPts.c ??= {}); if (cc[name] !== undefined) return cc[name]; const m = ccsPart380(name); if (!m) return (cc[name] = null); const hi = m.skeleton.bones.findIndex((b) => b.name === "Head"); if (hi < 0) return (cc[name] = null);
    const M = new Oe().makeTranslation(0, -.87, .02).multiply(m.matrixWorld).multiply(m.bindMatrixInverse).multiply(m.skeleton.bones[hi].matrixWorld).multiply(m.skeleton.boneInverses[hi]).multiply(m.bindMatrix), p = m.geometry.attributes.position, V = new Float32Array(p.count * 3), v = new H(); for (let i = 0; i < p.count; i++) v.fromBufferAttribute(p, i).applyMatrix4(M).toArray(V, i * 3); return (cc[name] = { m, M, V });
  }
  // ตารางทิศรอบหัว ช่องละราว 2.5°
  const DR3 = { d: .044, n: 72, w: (la) => Math.max(1, Math.round(6.2832 * Math.sin(la * .044) / .044)) }; DR3.s = Array.from({ length: DR3.n }, (_, la) => DR3.w(la));
  function dr3Near(G, x, y, zz, ang, f) {   // เรียก f กับช่องที่มีข้อมูลในระยะมุม ang (เผื่อขอบเล็กน้อย)
    const th = Math.acos(Math.max(-1, Math.min(1, y))), la = Math.round(th / DR3.d), k = Math.ceil(ang / DR3.d) + 1, az = Math.atan2(x, zz) + 3.1416, sa = Math.sin(ang + .03); for (let r = Math.max(0, la - k); r <= Math.min(DR3.n - 1, la + k); r++) { const R = G[r]; if (!R) continue; const s = DR3.s[r], sr = Math.sin(r * DR3.d), h = sr <= sa || Math.sin(th) <= sa ? s : Math.ceil(Math.asin(Math.min(1, sa / Math.min(sr, Math.sin(th)))) / 6.2832 * s) + 1; if (h * 2 + 1 >= s) { for (let j = 0; j < s; j++) R[j] && f(R[j]); } else { const c = Math.round(az / 6.2832 * s); for (let j = c - h; j <= c + h; j++) { const e = R[(j % s + s) % s]; e && f(e); } } }
  }
  function ccsHeadR(x, y, zz) {   // รัศมีหนังหัวในทิศนั้น (0 = ไม่มีหัวทิศนี้)
    let G = ccsHeadR.g; if (!G) { G = ccsHeadR.g = []; const B = ccsHeadPts("Body_10"); ccsTriPts(B.V, B.m.geometry.index, .022, (px, py, pz) => { if (py <= -.27) return; const r = Math.hypot(px, py, pz); if (r < .05) return; const la = Math.min(DR3.n - 1, Math.round(Math.acos(py / r) / DR3.d)), s = DR3.s[la], j = Math.round((Math.atan2(px, pz) + 3.1416) / 6.2832 * s) % s, R = (G[la] ??= new Array(s)); (!R[j] || R[j][3] < r) && (R[j] = [px / r, py / r, pz / r, r]); }); }
    let b = -2, r = 0; dr3Near(G, x, y, zz, .10, (h) => { const d = h[0] * x + h[1] * y + h[2] * zz; d > b && ((b = d), (r = h[3])); }); if (b < .97) dr3Near(G, x, y, zz, .25, (h) => { const d = h[0] * x + h[1] * y + h[2] * zz; d > b && ((b = d), (r = h[3])); }); return b > .97 ? r : 0;
  }
  function ccsHatShell(hat) {   // ผิวในของหมวก: ทิศละจุด เก็บระยะใกล้สุดที่อยู่นอกหนังหัว และระยะนอกสุด
    const cc = (ccsHatShell.c ??= {}); if (cc[hat] !== undefined) return cc[hat]; const A = ccsHeadPts(hat); if (!A || !ccsHeadPts("Body_10")) return (cc[hat] = null); const G = [], HR = [];
    ccsTriPts(A.V, A.m.geometry.index, .016, (px, py, pz) => { const r = Math.sqrt(px * px + py * py + pz * pz); if (r < .2) return; const la = Math.min(DR3.n - 1, Math.round(Math.acos(py / r) / DR3.d)), s = DR3.s[la], j = Math.round((Math.atan2(px, pz) + 3.1416) / 6.2832 * s) % s, R = (G[la] ??= new Array(s)), H1 = (HR[la] ??= new Float32Array(s).fill(-1)), g = R[j]; if (g) { r > g[4] && (g[4] = r); if (g[3] <= r) return; } if (H1[j] < 0) H1[j] = ccsHeadR(px / r, py / r, pz / r); if (r < H1[j] - .012) return; R[j] = [px / r, py / r, pz / r, r, Math.max(r, g ? g[4] : 0)]; });
    return (cc[hat] = G);
  }
  function ccsGeoPos(g0, out) { const g = new qe(); for (const k in g0.attributes) g.setAttribute(k, g0.attributes[k]); g.setIndex(g0.index); for (const q of g0.groups) g.addGroup(q.start, q.count, q.materialIndex); g.setAttribute("position", new Je(out, 3)); return g; }
  function ccsHairFit(hair, hat) {   // → เรขาคณิตผมที่กดแล้ว · 0 = ไม่ต้องมีผม · null = ใช้ของเดิม
    const cc = (ccsHairFit.c ??= {}), id = hair + "|" + hat; if (id in cc) return cc[id]; const S = ccsHatShell(hat), A = ccsHeadPts(hair); if (!S || !A) return (cc[id] = null);
    const n = A.V.length / 3, out = new Float32Array(n * 3), inv = A.M.clone().invert(), v = new H(), C0a = Math.cos(.05), CR = Math.cos(.42); let cov = 0, ch = 0;
    for (let i = 0; i < n; i++) {
      v.fromArray(A.V, i * 3); const r = v.length(), x = v.x / r, y = v.y / r, zz = v.z / r; let lim = 9, on = !1, top = 0; dr3Near(S, x, y, zz, .42, (h) => { const d = h[0] * x + h[1] * y + h[2] * zz; if (d < CR) return; const l = d >= C0a ? (h[3] < .60 && (on = !0), h[4] > top && (top = h[4]), h[3] - .014) : h[3] - .014 + .42 * (Math.acos(d) - .05); l < lim && (lim = l); });
      on && cov++; if (r > lim) { const hr2 = ccsHeadR(x, y, zz), f = Math.max(lim, on ? Math.min(hr2 + .006, top - .005) : hr2 + .009);   /* ไม่กดจนจมหนังหัว ไม่งั้นเห็นหนังหัวโผล่ใต้ขอบหมวก */ if (f < r) { v.multiplyScalar(f / r); ch++; } } v.applyMatrix4(inv).toArray(out, i * 3);
    }
    return (cc[id] = cov > n * .86 ? 0 : ch ? ccsGeoPos(A.m.geometry, out) : null);
  }
  function ccsHairUnder(root, parts) {   // ใช้กับตัวละครที่เพิ่งประกอบ
    const hair = parts.find((k) => k.startsWith("Hairstyle_")), hat = parts.find((k) => /^(Hat|Headphones)_/.test(k)); if (!hair || !hat) return; const g = ccsHairFit(hair, hat); if (g === null) return; const L = []; root.traverse((o) => { o.isMesh && (o.name === hair || o.parent?.name === hair) && L.push(o); }); for (const o of L) g ? (o.geometry = g) : o.removeFromParent();
  }
  // ---------- ตัวในเสื้อผ้า: เนื้อขา/หลัง/แขนอวบกว่าผ้า ทะลุเป็นรู ๆ → ยุบผิวเฉพาะจุดที่มีผ้าคลุมอยู่ ----------
  function ccsRestPart(name, full) {   // จุดท่าตั้งต้น · full = ผิวแนบและเมทริกซ์แปลงกลับของแต่ละจุดด้วย (ใช้กับลำตัว)
    const cc = (ccsRestPart.c ??= {}), id = name + (full ? "*" : ""); if (cc[id] !== undefined) return cc[id]; const m = ccsPart380(name); if (!m) return (cc[id] = null);
    const g = m.geometry, p = g.attributes.position, nr = g.attributes.normal, si = g.attributes.skinIndex, sw = g.attributes.skinWeight, sk = m.skeleton, pre = new Oe().multiplyMatrices(m.matrixWorld, m.bindMatrixInverse), BM = [], n = p.count, V = new Float32Array(n * 3), N = full && new Float32Array(n * 3), IV = full && [], D = full && new Float32Array(n), M = new Oe(), E = M.elements, v = new H(); let lo = 9;
    const bm = (j) => BM[j] ??= new Oe().multiplyMatrices(pre, sk.bones[j].matrixWorld).multiply(sk.boneInverses[j]).multiply(m.bindMatrix).elements;
    for (let i = 0; i < n; i++) { E.fill(0); let s = 0; for (let k = 0; k < 4; k++) s += sw.getComponent(i, k); for (let k = 0; k < 4; k++) { const w = sw.getComponent(i, k) / (s || 1); if (w) { const B = bm(si.getComponent(i, k)); for (let e = 0; e < 16; e++) E[e] += B[e] * w; } } v.fromBufferAttribute(p, i).applyMatrix4(M).toArray(V, i * 3); lo = Math.min(lo, v.y); if (!full) continue;
      v.fromBufferAttribute(nr, i).transformDirection(M).toArray(N, i * 3); IV.push(M.clone().invert()); let hd = 0, lg = 0, ex = 0; for (let k = 0; k < 4; k++) { const b = sk.bones[si.getComponent(i, k)].name, w = sw.getComponent(i, k); /^(Head|Neck)$/.test(b) ? (hd += w) : /UpLeg|(Left|Right)Leg$|Hips/.test(b) ? (lg += w) : /Hand|Foot|Toe/.test(b) && (ex += w); } D[i] = hd > .4 ? 0 : ex > .5 ? .007 : lg > .5 ? .036 : .014; }
    return (cc[id] = { m, V, N, D, IV, lo });
  }
  function ccsClothCover(body, cloth) {   // จุดไหนของตัวอยู่ใต้ผ้าชิ้นนี้ (0–1)
    const cc = (ccsClothCover.c ??= {}), A = ccsRestPart(body, 1), n = A.V.length / 3, id = n + cloth; if (cc[id]) return cc[id]; const K1 = new Float32Array(n), C = ccsRestPart(cloth); if (!C) return (cc[id] = K1); const S = .032, q = (v) => Math.floor(v / S) + 64, HS = (ccsClothCover.h ??= {});
    const T = HS[n] ??= (() => { const T = new Map(); for (let i = 0; i < n; i++) { if (!A.D[i]) continue; const x = q(A.V[i * 3]), y = q(A.V[i * 3 + 1]), z1 = q(A.V[i * 3 + 2]); for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) for (let c = -1; c < 2; c++) { const k = (x + a) * 16384 + (y + b) * 128 + z1 + c, L = T.get(k); L ? L.push(i) : T.set(k, [i]); } } return T; })(), D2 = new Float32Array(n).fill(9), V = A.V;
    ccsTriPts(C.V, C.m.geometry.index, .016, (x, y, zz) => { const L = T.get(q(x) * 16384 + q(y) * 128 + q(zz)); if (!L) return; for (let e = 0; e < L.length; e++) { const i = L[e], a = V[i * 3] - x, b = V[i * 3 + 1] - y, c = V[i * 3 + 2] - zz, d = a * a + b * b + c * c; d < D2[i] && (D2[i] = d); } });
    for (let i = 0; i < n; i++) K1[i] = Math.max(0, Math.min(1, (.032 - Math.sqrt(D2[i])) / .010)); return (cc[id] = K1);
  }
  function ccsBodyIn(root, parts) {
    const b = parts.find((k) => k.startsWith("Body_")); if (!b) return;
    if (parts.some((k) => k.startsWith("Costume_") && ccsRestPart(k)?.lo < .03)) { const sh = parts.filter((k) => /^Shoe_/.test(k)), L = []; root.traverse((o) => { o.isMesh && (sh.includes(o.name) || sh.includes(o.parent?.name)) && L.push(o); }); for (const o of L) o.removeFromParent(); parts = parts.filter((k) => !sh.includes(k)); }   // ชุดที่มีเท้าในตัว ไม่ต้องใส่รองเท้าซ้อน
    const cl = parts.filter((k) => /^(Pants|Shorts|Outfit|Outwear|Costume|Socks|Shoe|Gloves)_/.test(k)); if (!cl.length) return; const cc = (ccsBodyIn.c ??= new Map()), id = b + cl.join(); let g = cc.get(id);
    if (!g) { const A = ccsRestPart(b, 1); if (!A) return; const C = cl.map((k) => ccsClothCover(b, k)), n = A.D.length, out = new Float32Array(n * 3), v = new H(), p0 = A.m.geometry.attributes.position; for (let i = 0; i < n; i++) { let k = 0; for (const c of C) k = Math.max(k, c[i]); if (k) { const s = -A.D[i] * k, j = i * 3; v.set(A.V[j] + A.N[j] * s, A.V[j + 1] + A.N[j + 1] * s, A.V[j + 2] + A.N[j + 2] * s).applyMatrix4(A.IV[i]); } else v.fromBufferAttribute(p0, i); v.toArray(out, i * 3); } g = ccsGeoPos(A.m.geometry, out); cc.set(id, g); }
    root.traverse((o) => { o.isMesh && (o.name === b || o.parent?.name === b) && (o.geometry = g); });
  }
