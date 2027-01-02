  // ===== v375: ผังเมืองใหม่ฝั่งเหนือ — ถนนวนเส้นเดียวรอบสวน หมู่บ้าน อพาร์ตเมนต์ · รถเลี้ยวเข้าออกจริง หยุดให้คนข้าม =====
  // แกนถนน: ขึ้นที่ x=-92 → เลี้ยวตามแนว z=-53 → ลงที่ x=31.5 · ผิวถนนกว้าง 5.8 ม. ทางเท้าสองข้างรวมขอบ 8 ม.
  const TWN = { xl: -92, xr: 31.5, zt: -53, r: 7, za: -9.5, mr: 3, lt: [], hid: [], X: [{ a: "z", x: -44.5, z: -53 }, { a: "z", x: -13, z: -53 }, { a: "x", x: 31.5, z: -30.5 }, { a: "m", x: -92, z: -8.3 }, { a: "m", x: 31.5, z: -8.3 }], B: [] };
  // ระยะห่างจากแกนถนน (ลบ = ด้านในวง)
  function twD(x, z) { const cx = -30.25, qx = Math.abs(x - cx) - 61.75 + 7, qz = -46 - z; return Math.min(Math.max(qx, qz), 0) + Math.hypot(Math.max(qx, 0), Math.max(qz, 0)) - 7; }
  function twCross(x, z, m = 0) { return (z < -46 && (Math.abs(x + 44.5) < 1.6 + m || Math.abs(x + 13) < 1.6 + m)) || (x > 24 && Math.abs(z + 30.5) < 1.6 + m); }
  function twRoad(x, z) { return z < -10.6 && z > -60 && x > -99 && x < 38 && Math.abs(twD(x, z)) < 3.0 && !twCross(x, z, -.25); }
  // ที่ดินผังใหม่ทั้งหมด: ไม่ปลูกต้นไม้สุ่ม ไม่วางหิน/พุ่มไม้สุ่มทับ
  function twLand(x, z) {
    if (z > -10 || z < -96 || x < -110 || x > 88) return !1; if (z > -60 && x > -99 && x < 39 && Math.abs(twD(x, z)) < 5.2) return !0;
    if (x > 35.6 && x < 60.4 && z > -29.6 && z < -11.2) return !0;   // v407: ลานจอดที่ขยายแล้ว
    if (x > 37.4 && x < 48 && z > -49.6 && z < -34.4) return !0;   // v406: ลานเต้นแอโรบิค
    return (x > -88.5 && x < -43 && z > -49.5) || (x > -90.5 && x < -42 && z > -70.5 && z < -56) || (x > -39.5 && x < 9 && z > -70.5 && z < -56) || (x > -44 && x < -4.6 && z > -50 && z < -17.6) || (x > -9.4 && x < 6.2 && z > -30) || (x > 4.5 && x < 27.4 && z > -28.6 && z < -18.2) || (x > 6 && x < 56 && z > -95 && z < -56) || (x > 33 && Math.abs(z + 30.5) < 2.2) || (x < -96 && x > -109 && z > -17.5) || (x > 35 && x < 53 && z > -25 && z < -10.8) || (x > 47.6 && x < 74.4 && z > -51 && z < -32) || (x > 58 && x < 82 && z > -30 && z < -10.8);
  }
  // ---------- แถบผิวตามแนวถนน: prof = [[ระยะจากแกน, สูง, v], ...] ----------
  function twRib(C, prof, sg, us, o = {}) {
    const p = [], n = [], u = [], I = []; for (let q = 0; q < prof.length - 1; q++) {
      const [a, ya, va] = prof[q], [b, yb, vb] = prof[q + 1], dx = b - a, dy = yb - ya, l = Math.hypot(dx, dy) || 1, nh = -dy / l, ny = dx / l, b0 = p.length / 3;
      for (const c of C) { for (const [f, y, v] of [[a, ya, va], [b, yb, vb]]) { p.push(c.x + c.nx * f * sg, y, c.z + c.nz * f * sg); n.push(c.nx * nh * sg, ny, c.nz * nh * sg); u.push(...(o.sw ? [v, c.s * us] : [c.s * us, v])); } }
      for (let i = 0; i < C.length - 1; i++) { const e = b0 + i * 2; sg > 0 ? I.push(e, e + 1, e + 2, e + 1, e + 3, e + 2) : I.push(e, e + 2, e + 1, e + 1, e + 2, e + 3); }
    }
    const g = new qe(); g.setAttribute("position", new Fe(p, 3)); g.setAttribute("normal", new Fe(n, 3)); g.setAttribute("uv", new Fe(u, 2)); g.setIndex(I); { const P = g.attributes.position, v = (i) => new H().fromBufferAttribute(P, i), k = I.length / 2 - I.length / 2 % 3, t = v(I[k + 1]).sub(v(I[k])).cross(v(I[k + 2]).sub(v(I[k]))), N3 = new H().fromBufferAttribute(g.attributes.normal, I[k]); if (t.dot(N3) < 0) { for (let i = 0; i < I.length; i += 3) [I[i + 1], I[i + 2]] = [I[i + 2], I[i + 1]]; g.setIndex(I); } } return g;
  }
  // จุดตามแนวเส้น: ท่อนตรง ["l",x0,z0,x1,z1] · โค้ง ["a",cx,cz,r,มุมเริ่ม,มุมจบ] → n ชี้ไปทางซ้ายของทิศเดิน
  function twLine(segs, st = 3) {
    const P = []; let s = 0; const add = (x, z, tx, tz) => { const l = P[P.length - 1]; if (l) { const d = Math.hypot(x - l.x, z - l.z); if (d < 1e-4) return; s += d; } P.push({ x, z, tx, tz, nx: tz, nz: -tx, s }); };
    for (const q of segs) { if (q[0] === "c") { const V = new Xi(q[1].map(([x, z]) => new H(x, 0, z)), !1, "centripetal"), n = Math.ceil(V.getLength() / Math.min(st, .6)); for (let i = 0; i <= n; i++) { const p = V.getPointAt(i / n), t = V.getTangentAt(i / n), l = Math.hypot(t.x, t.z); add(p.x, p.z, t.x / l, t.z / l); } } else if (q[0] === "l") { const [, a, b, c, d] = q, L = Math.hypot(c - a, d - b), n = Math.max(1, Math.round(L / st)), tx = (c - a) / L, tz = (d - b) / L; for (let i = 0; i <= n; i++) add(a + (c - a) * i / n, b + (d - b) * i / n, tx, tz); } else { const [, cx, cz, r, a, b] = q, n = Math.max(4, Math.ceil(Math.abs(b - a) * r / Math.min(st, .55))), g = Math.sign(b - a); for (let i = 0; i <= n; i++) { const w = a + (b - a) * i / n; add(cx + Math.cos(w) * r, cz + Math.sin(w) * r, -Math.sin(w) * g, Math.cos(w) * g); } } }
    P.L = s; return P;
  }
  function twAt(P, s, o = {}) { s = Math.max(0, Math.min(P.L - 1e-3, s)); let a = 0, b = P.length - 1; while (b - a > 1) { const m = a + b >> 1; P[m].s <= s ? (a = m) : (b = m); } const A = P[a], B = P[b], t = (s - A.s) / Math.max(1e-6, B.s - A.s); o.x = A.x + (B.x - A.x) * t; o.z = A.z + (B.z - A.z) * t; o.tx = A.tx + (B.tx - A.tx) * t; o.tz = A.tz + (B.tz - A.tz) * t; return o; }
  const twAxis = () => { const { xl, xr, zt, r, za } = TWN; return twLine([["l", xr, za, xr, zt + r], ["a", xr - r, zt + r, r, 0, -Math.PI / 2], ["l", xr - r, zt, xl + r, zt], ["a", xl + r, zt + r, r, -Math.PI / 2, -Math.PI], ["l", xl, zt + r, xl, za]], 2.5); };
  // ---------- ผิวยางมะตอย: เม็ดหิน รอยล้อ รอยปะ รอยแตก ----------
  const twAsphalt = () => rdAsMat();   // v387: ยางมะตอยปูใหม่ ไม่มีรอยล้อ/รอยแตก
  const twPaint = (y) => SK.m[y ? "twPy" : "twPt"] ??= new X({ color: y ? 0xf6b52a : 0xf1f1ec, roughness: .62, polygonOffset: !0, polygonOffsetFactor: -2, polygonOffsetUnits: -4 });
  function twQuad(L) { const p = [], n = [], u = [], I = []; for (const [x, z, w, d, ry = 0, y = .037] of L) { const c = Math.cos(ry), s = Math.sin(ry), b = p.length / 3; for (const [a, e] of [[-.5, -.5], [.5, -.5], [.5, .5], [-.5, .5]]) { const X1 = a * w, Z1 = e * d; p.push(x + X1 * c + Z1 * s, y, z - X1 * s + Z1 * c); n.push(0, 1, 0); u.push(X1 / 2 + x * .37, Z1 / 2 + z * .31); } I.push(b, b + 2, b + 1, b, b + 3, b + 2); } const g = new qe(); g.setAttribute("position", new Fe(p, 3)); g.setAttribute("normal", new Fe(n, 3)); g.setAttribute("uv", new Fe(u, 2)); g.setIndex(I); return g; }
  // รวมหลายก้อน (มี position normal uv index) เป็นก้อนเดียว
  function twMerge(L) { const p = [], n = [], u = [], I = []; for (const g of L) { const b = p.length / 3; for (const [A, k] of [[p, "position"], [n, "normal"], [u, "uv"]]) for (const v of g.attributes[k].array) A.push(v); if (g.index) for (const i of g.index.array) I.push(i + b); else for (let i = 0; i < g.attributes.position.count; i++) I.push(i + b); } const g = new qe(); g.setAttribute("position", new Fe(p, 3)); g.setAttribute("normal", new Fe(n, 3)); g.setAttribute("uv", new Fe(u, 2)); g.setIndex(I); g.computeBoundingSphere(); return g; }
  const twFlat = (geo, mat, ro = 0) => { const m = new R(geo, mat); m.receiveShadow = !0; m.renderOrder = ro; m.userData.noOcc = !0; TWN.g.add(m); return m; };
  // พื้นรูปหลายเหลี่ยมราบ (จุดเป็น [x,z]) ลายปูตามเมตรจริง
  function twPoly(P, y, s, holes = []) { const f = (L, q) => { L.forEach(([a, b], i) => i ? q.lineTo(a, -b) : q.moveTo(a, -b)); q.closePath(); return q; }, S = f(P, new mn()); for (const h of holes) S.holes.push(f(h, new mn())); const g = new Is(S, 24); g.rotateX(-Math.PI / 2); g.translate(0, y, 0); const p = g.attributes.position, u = g.attributes.uv; for (let i = 0; i < p.count; i++) u.setXY(i, p.getX(i) * s, p.getZ(i) * s); return g; }
  // ---------- สร้างถนน ----------
  function twnBuild() {
    if (TWN.g) return; const g = TWN.g = new J(); g.userData.noMerge = !0; K.add(g); SK.m.twIron ??= new X({ color: 0x23272b, roughness: .5, metalness: .55, envMap: arCupEnv(), envMapIntensity: .6 }); const { xl, xr, za, mr } = TWN, A = twAxis(); TWN.A = A; const as = [];
    // ผิวรถวิ่ง (u ข้ามถนน v ตามยาว ให้รอยล้ออยู่ในเลน)
    as.push(twRib(A, [[-2.62, .03, 0], [2.62, .03, 1]], 1, 1 / 5.24, { sw: 1 }));
    const sw = { kb: [], tl: [], bd: [] }; rdLoop(A, sw);   // v387: ฟุตบาทกระเบื้องชุดเดียวกับถนนใหญ่
    // ปากทาง: ถนนผายออก ขอบโค้งรัศมี 3 ม. ทางเท้าใหญ่เว้นช่องให้
    for (const x of [xl, xr]) {
      const L = [], ar = (sx, rev) => { const q = []; for (let i = 0; i <= 14; i++) { const a = i / 14 * Math.PI / 2; q.push([x + sx * (2.9 + mr - Math.sin(a) * (mr + .28)), za + Math.cos(a) * (mr + .28)]); } return rev ? q.reverse() : q; }; L.push([x - 5.9, -vn], ...ar(-1), ...ar(1, 1), [x + 5.9, -vn]); const G = twPoly(L, .0325, 1);   // v376: ปากทางสูงกว่าถนน 2.5 มม. ร่องน้ำโค้งสูงกว่าอีกนิด ไม่ทับระดับเดียวกัน
      { const p = G.attributes.position, u = G.attributes.uv; for (let i = 0; i < p.count; i++) u.setXY(i, (p.getX(i) - x) / 5.24 + .5, p.getZ(i) / 5.24); } as.push(G);
      rdMouth(x, za, mr, sw);
    }
    twFlat(twMerge(as), twAsphalt()); twFlat(twMerge(sw.kb), rdKerbMat()); twFlat(twMerge(sw.tl), rdTileMat()); twFlat(twMerge(sw.bd), rdBandMat());
    // เส้นสี: เส้นประกลางถนน ทางม้าลาย เส้นหยุด
    const Q = [], Qy = [], o = {}; for (let s = 2.2; s < A.L - 2; s += 3.6) { twAt(A, s + .8, o); if (TWN.X.some((c) => c.a !== "m" && Math.hypot(c.x - o.x, c.z - o.z) < 4.3)) continue; Qy.push([o.x, o.z, .12, 1.8, Math.atan2(o.tx, o.tz)]); }
    { const E = []; for (const s of [1, -1]) { let R9 = []; const cut = () => { R9.length > 1 && E.push(twRib(R9, [[2.38, .037, 0], [2.48, .037, 1]], s, 1)); R9 = []; }; for (let q = .3; q < A.L - .3; q += .25) { const p = twAt(A, q, {}); if (TWN.X.some((c) => c.a !== "m" && Math.hypot(c.x - p.x, c.z - p.z) < 1.6)) { cut(); continue; } R9.push({ x: p.x, z: p.z, nx: p.tz, nz: -p.tx, s: q }); } cut(); } twFlat(twMerge(E), twPaint(), 1); }   // v387: เส้นขอบทางสองข้าง เว้นทางม้าลาย
    for (const c of TWN.X) for (let i = 0; i < 7; i++) { const e = -2.34 + i * .78; c.a === "x" ? Q.push([c.x + e, c.z, .42, 2.5]) : c.a === "m" ? Q.push([c.x + e, c.z, .42, 1.9]) : Q.push([c.x, c.z + e, 2.5, .42]); }
    const ln = 1.35; for (const c of TWN.X) if (c.a === "x") { Q.push([c.x + ln, c.z + 2.1, 2.3, .28], [c.x - ln, c.z - 2.1, 2.3, .28]); } else if (c.a === "z") { Q.push([c.x + 2.1, c.z - ln, .28, 2.3], [c.x - 2.1, c.z + ln, .28, 2.3]); } else Q.push([c.x - ln, c.z - 1.75, 2.3, .28]);
    twFlat(twQuad(Q), twPaint(), 1); twFlat(twQuad(Qy), twPaint(1), 1);
    // v381: เอารอยปะถนนออก (ดูเหมือนแผ่นเทาลอยเป็นบั๊ก และทับตัวหนังสือบนถนน)
    // คำบนถนน "ช้า ๆ มีน้อง" ก่อนถึงเขตบ้าน
    { const T = ccsArcTex(512, 1024, (c, w, h) => { c.clearRect(0, 0, w, h); skTxt(c, "ช้า ๆ", w / 2, h * .22, 250, "#f3f2ec", { w: 700, max: w * .94 }); skTxt(c, "มีน้อง", w / 2, h * .52, 210, "#f3f2ec", { w: 700, max: w * .94 }); skPaw(c, w / 2, h * .82, w * .30, "#f3f2ec"); }), m = new X({ map: T, transparent: !0, roughness: .8, depthWrite: !1, polygonOffset: !0, polygonOffsetFactor: -3, polygonOffsetUnits: -6 }); for (const [x, z1, ry] of [[xr + ln, -18.5, 0], [xl + ln, -18.5, 0], [-28, TWN.zt - ln, Math.PI / 2], [-29, TWN.zt + ln, -Math.PI / 2]]) { const q = new R(new Te(1.9, 3.8), m); q.rotation.set(-Math.PI / 2, 0, ry); q.position.set(x, .038, z1); q.renderOrder = 2; q.receiveShadow = !0; g.add(q); } }
    twPaths(); ccsSafe(pkBuild); ccsSafe(vlgBuild); ccsSafe(apBuild); ccsSafe(gymBuild); ccsSafe(aerBuild); ccsSafe(cafBuild); ccsSafe(cafPlans); twLamps(); twSigns(); for (const x of [xl, xr]) for (const s of [-1, 1]) void s; TWN.R = twRoutes(); ccsSafe(rsdBuild); TWN.ready = 1;
  }
  // ---------- ทางเดินเท้าปูหินเชื่อมถนนใหญ่ หมู่บ้าน สวน ฟาร์ม สนามบอล ----------
  const twPave = () => SK.m.twPv ??= (() => { const [t, n] = skTex(1024, (c, h, S) => { const r = arRnd(88), C = [[214, 200, 176], [203, 187, 160], [222, 210, 190], [193, 178, 154], [209, 192, 168]]; c.fillStyle = "#8c8474"; c.fillRect(0, 0, S, S); h.fillStyle = "#101010"; h.fillRect(0, 0, S, S); const u = S / 8, put = (x, y, w, d) => { const b = C[r() * 5 | 0], k = .92 + r() * .14, g = 4; for (const ox of [0, -S]) for (const oy of [0, -S]) { const X1 = x + ox + g / 2, Y1 = y + oy + g / 2; c.fillStyle = skRgb(...b, k); c.beginPath(); c.roundRect(X1, Y1, w - g, d - g, 9); c.fill(); c.fillStyle = "rgba(255,255,255,.13)"; c.fillRect(X1 + 5, Y1 + 4, w - g - 10, 3); c.fillStyle = "rgba(60,48,34,.13)"; c.fillRect(X1 + 5, Y1 + d - g - 7, w - g - 10, 4); h.fillStyle = "#b8b8b8"; h.beginPath(); h.roundRect(X1 + 2, Y1 + 2, w - g - 4, d - g - 4, 9); h.fill(); } };
    for (let y = 0; y < 8; y += 2) for (let x = 0; x < 8; x += 2) { const f = (x + y) / 2 & 1; f ? (put(x * u, y * u, u * 2, u), put(x * u, (y + 1) * u, u * 2, u)) : (put(x * u, y * u, u, u * 2), put((x + 1) * u, y * u, u, u * 2)); } for (let i = 0; i < 16000; i++) { const x = r() * S, y = r() * S, v = r(); c.fillStyle = v < .5 ? "rgba(70,56,40,.16)" : "rgba(255,250,240,.15)"; c.fillRect(x, y, 2, 2); const g = v * 255 | 0; h.fillStyle = `rgba(${g},${g},${g},.25)`; h.fillRect(x, y, 2.4, 2.4); } }, 1.8), m = new X({ map: t, normalMap: n, roughness: .92 }); m.name = "twPave"; m.userData.s = 1 / 2.0; return m; })();
  function twPath(segs, w, o = {}) {   // ทางเดินกว้าง w พร้อมขอบหิน
    const C = twLine(segs, 1.2), e = w / 2; for (const c of C) c.s0 = c.s; TWN.B.push({ C, e, o, segs }); return C;
  }
  // v376: ปูทางเดินทั้งหมดทีเดียว — ทางที่ตัดกันวางคนละชั้น (ห่าง 5 มม.) ไม่ซ้อนระดับเดียวกันจนกระพริบ และตัดขอบหินที่พาดกลางทางแยกออก
  function twPave9() {
    const B = TWN.B, near = (P, x, z) => { let m = 1e9; for (let i = 0; i < P.C.length - 1; i++) { const a = P.C[i], b = P.C[i + 1], dx = b.x - a.x, dz = b.z - a.z, t = Math.max(0, Math.min(1, ((x - a.x) * dx + (z - a.z) * dz) / (dx * dx + dz * dz || 1))); m = Math.min(m, Math.hypot(a.x + dx * t - x, a.z + dz * t - z)); } return m; }, ends = (P, x, z) => { const a = P.C[0], b = P.C[1], c = P.C[P.C.length - 1], d = P.C[P.C.length - 2]; return ((x - a.x) * (b.x - a.x) + (z - a.z) * (b.z - a.z)) > -.02 && ((x - c.x) * (d.x - c.x) + (z - c.z) * (d.z - c.z)) > -.02; }, inP = (P, x, z, m = 0) => near(P, x, z) < P.e - m && ends(P, x, z);
    B.forEach((P, i) => { const F = twLine(P.segs, .3); P.lv = 0; for (let j = 0; j < i; j++) { const Q = B[j]; let hit = !1; for (const c of F) { for (const f of [-1, -.5, 0, .5, 1]) if (inP(Q, c.x + c.nx * P.e * f, c.z + c.nz * P.e * f)) { hit = !0; break; } if (hit) break; } hit && (P.lv = Math.max(P.lv, Q.lv + 1)); }
      const e = P.e, y = .046 + P.lv * .005 + (P.o.edge === 0 ? -.002 : 0), s = .5; P.y = y; TWN.pv.push(twRib(P.C, [[-e, y, -e * s], [e, y, e * s]], 1, s)); if (P.o.edge === 0) return;
      for (const g of [1, -1]) { const G = twRib(F, [[e, y - .02, 0], [e, y + .035, .05], [e + .13, y + .035, .18], [e + .13, -.02, .27]], g, 1), I = G.index.array, p = G.attributes.position.array, K1 = []; for (let q = 0; q < I.length; q += 3) { const x = (p[I[q] * 3] + p[I[q + 1] * 3] + p[I[q + 2] * 3]) / 3, z = (p[I[q] * 3 + 2] + p[I[q + 1] * 3 + 2] + p[I[q + 2] * 3 + 2]) / 3; if (!B.some((Q) => Q !== P && inP(Q, x, z, -.02))) K1.push(I[q], I[q + 1], I[q + 2]); } G.setIndex(K1); TWN.cb.push(G); } });
  }
  function twPaths() {
    TWN.pv = []; TWN.cb = []; pkPaths(); vlgPaths(); twPath([["l", -44.5, -10.35, -44.5, -49.05]], 2.3); twPath([["l", 35.45, -30.5, 83.1, -30.5], ["a", 83.1, -29.3, 1.2, -Math.PI / 2, 0], ["l", 84.3, -29.3, 84.3, -10.45]], 2.0); twPath([["l", 61, -30.8, 61, -35.42]], 2.5);   // v376: ทางเข้ายิม
   
    twPath([["l", 27.55, -30.5, 26.2, -30.5]], 2.0, { edge: 0 }); twPath([["l", -35.03, ACA.AZ, 3.6, ACA.AZ]], 2.5); hpkPaths(); twPath([["l", ACA.GX, 10.45, ACA.GX, 16.78]], 2.9);   // v383: ทางหินผ่าสนามฝึก เชื่อมทางเดินริมหาดกับสวนสัตว์
     twPath([["l", CAF.x, CAF.z + CAF.D + .05, CAF.x, -10.55]], 3.2); twPath([["l", 60.8, -30.8, 60.8, -19.12]], 2.0); twPath([["l", 60.8, -20.1, CAF.x - CAF.W - .1, -20.1]], 1.9); /* v382: ทางเข้า Chow Cafe จากถนนใหญ่และจากทางยิม */ twPave9(); twFlat(twMerge(TWN.pv), twPave()); const m = skMat("concrete"); twFlat(twMerge(TWN.cb), m).castShadow = !1;
  }
  // ---------- เสาไฟซอย: เสาเหล็กโค้งโคมแก้ว (ชุดเดียวทำซ้ำด้วย instance) ----------
  function twLampSet(L, h = 3.1) {   // L = [x, z, หมุน]
    // v406: ห้ามมีเสาไฟบนทางรถเข้าออกลานจอด (เดิมระยะห่างเสาตามถนนมาลงกลางปากทางพอดี)
    L = L.filter(([x, z1]) => !(x > 33 && x < 39 && z1 > -23.9 && z1 < -16.3));
    const g = new J(), k = skKit(g); k.lathe([[.19, 0], [.19, .06], [.13, .12], [.12, .34], [.075, .44], [.055, .6], [.045, h - .35], [.07, h - .30], [.045, h - .24], [.04, h]], "twIron", 0, 0, 0, { n: 14 }); k.tor(.07, .014, "brass", 0, .46, 0, { r: [Math.PI / 2, 0, 0], n: 18 }); k.tube([[0, h - .02, 0], [0, h + .22, .02], [0, h + .34, .22], [0, h + .26, .46], [0, h + .14, .50]], .022, "twIron", { n: 18, k: 6 }); k.tube([[0, h - .42, .03], [0, h - .20, .24], [0, h + .06, .30], [0, h + .20, .22]], .012, "twIron", { n: 14, k: 5 });
    k.lathe([[.03, .16], [.06, .13], [.20, .02], [.205, 0], [.17, .0], [.05, .10]], "twIron", 0, h - .02, .50, { n: 18 }); k.lathe([[0, -.30], [.07, -.285], [.125, -.20], [.15, -.08], [.155, .01]], twBulb(), 0, h - .02, .50, { n: 16 }); k.tor(.156, .012, "brass", 0, h - .03, .50, { r: [Math.PI / 2, 0, 0], n: 18 }); const q = k.done(); g.updateMatrixWorld(!0); q.traverse((o) => { if (!o.isMesh) return; const M = o.geometry.clone().applyMatrix4(o.matrixWorld); const I = rcInst(TWN.g, M, o.material, L.map(([x, z1, ry]) => [new H(x, 0, z1), new At().setFromEuler(new Yn(0, ry, 0)), new H(1, 1, 1)])); I.name = "twLamp"; });
    for (const [x, z1, ry] of L) { const X1 = x + Math.sin(ry) * .5, Z1 = z1 + Math.cos(ry) * .5; pt.push({ x, z: z1, hw: .15, hd: .15 }); pd(X1, Z1, 3.1, .85); const l = new En(0xffdca6, 0, 10, 1.4); l.position.set(X1, h - .5, Z1); K.add(l); H0.push({ l, on: 13 }); TWN.lt.push([x, z1]); }
  }
  const twBulb = () => SK.m.twBulb ??= new X({ color: 0xfff6e2, emissive: 0xffd9a0, emissiveIntensity: .1, roughness: .35 });
  function twLamps() {
    const L = [], A = TWN.A, o = {}; let i = 0; for (let s = 11; s < A.L - 8; s += 14.2) { twAt(A, s, o); let sd = i++ & 1 ? 1 : -1; let x = o.x + o.tz * sd * 3.72, z1 = o.z - o.tx * sd * 3.72; if (TWN.X.some((c) => Math.hypot(c.x - o.x, c.z - o.z) < 4.6) || (z1 < -56 && Math.abs(x - 31) < 3.4)) { twAt(A, s += 4.4, o); x = o.x + o.tz * sd * 3.72; z1 = o.z - o.tx * sd * 3.72; } L.push([x, z1, Math.atan2(o.x - x, o.z - z1)]); } const P = Math.PI; for (const a of [22, 47, 142, 213, 287]) { const w = a * P / 180, x = kn.x + Math.cos(w) * 11.62, z1 = kn.z + Math.sin(w) * 11.62; L.push([x, z1, Math.atan2(-Math.cos(w), -Math.sin(w))]); }
    L.push([-4.35, -15.2, P / 2], [.62, -20.6, -P / 2], [-35.6, -36.2, 0], [-36.8, -47.4, 0], [-36.2, -19.5, P], [-40.6, -31.8, .8], [-45.95, -24.5, P / 2], [-43.02, -40, -P / 2], [-84, -32.4, 0], [-77.3, -32.4, 0], [-65.4, -32.4, 0], [-55.6, -32.4, 0], [44, -31.85, 0], [58, -31.85, 0], [72, -31.85, 0]); twLampSet(L);
  }
  // ---------- ป้ายชื่อซอย ป้ายจำกัดความเร็ว ----------
  function twSigns() {
    const g = new J(), k = skKit(g); K.add(g); TWN.sg = g; const post = (x, z1, h) => { k.cyl(.034, h, "steel", x, h / 2, z1, { n: 12 }); k.lathe([[.07, 0], [.07, .05], [.04, .09]], "char", x, .06, z1, { n: 14 }); pt.push({ x, z: z1, hw: .1, hd: .1 }); };
    for (const [x, t, e] of [[TWN.xr, "ซอยเชาเชา 1", 1], [TWN.xl, "ซอยเชาเชา 2", 1]]) { const px = x + 3.55 * e, pz = -10.75; post(px, pz, 2.75); for (const ry of [0, Math.PI]) k.sign(1.25, .30, (c, w, h) => { c.fillStyle = "#1d5b46"; c.fillRect(0, 0, w, h); c.strokeStyle = "#f7f3e6"; c.lineWidth = 9; c.strokeRect(12, 12, w - 24, h - 24); skTxt(c, t, w / 2, h * .54, h * .56, "#fffbea", { w: 700, max: w * .86 }); }, px, 2.52, pz + (ry ? -.024 : .024), { px: 768, ry, glow: .22 }); k.box(1.29, .34, .034, "char", px, 2.52, pz, { b: .01 }); const sx = x + 3.55, sz = -13.4; post(sx, sz, 2.2); k.cyl(.27, .02, "steel", sx, 2.0, sz + .012, { n: 32, r: [Math.PI / 2, 0, 0] }); k.sign(.52, .52, (c, w) => { c.clearRect(0, 0, w, w); c.fillStyle = "#fff"; c.beginPath(); c.arc(w / 2, w / 2, w * .49, 0, 7); c.fill(); c.strokeStyle = "#d3202a"; c.lineWidth = w * .11; c.beginPath(); c.arc(w / 2, w / 2, w * .43, 0, 7); c.stroke(); skTxt(c, "20", w / 2, w * .53, w * .46, "#17181b", { w: 700 }); }, sx, 2.0, sz + .026, { px: 256, al: !0, glow: .22 }); } k.done();
  }
  // ---------- เส้นทางรถ: เข้า-ออกถนนวนสองทิศ (ชิดขวา) ----------
  function twRoutes() {
    const { xl, xr, zt, r } = TWN, l = 1.35, P = Math.PI / 2, W0 = -4.65, E0 = 1.55, mk = (S) => { const Q = twLine(S, .5); Q.X = TWN.X.map((c, i) => { let b = 1e9, s = 0; for (const p of Q) { const d = Math.hypot(p.x - c.x, p.z - c.z); d < b && ((b = d), (s = p.s)); } return { s, c, i }; }).filter((e) => Math.abs(e.s) > 0).sort((a, b) => a.s - b.s); return Q; };
    const up = (x, e) => [["l", x, e, x, zt + r]], cw = r + l, cc = r - l;   // วงนอก/วงใน
    // จากขาขวา (รถวิ่งไปทางซ้าย เลี้ยวขวาเข้า) → วิ่งเลนนอก → ออกขาซ้าย
    const R0 = 4.3, inR = [["a", xr + l + R0, W0 - R0, R0, P, Math.PI], ["l", xr + l, W0 - R0, xr + l, zt + r], ["a", xr - r, zt + r, cw, 0, -P], ["l", xr - r, zt - l, xl + r, zt - l], ["a", xl + r, zt + r, cw, -P, -Math.PI]];
    const a1 = [...inR, ["l", xl - l, zt + r, xl - l, W0 - R0], ["a", xl - l - R0, W0 - R0, R0, 0, P]], RL = 7.6, a2 = [...inR, ["l", xl - l, zt + r, xl - l, E0 - RL], ["a", xl - l + RL, E0 - RL, RL, Math.PI, P]];
    // จากขาซ้าย (รถวิ่งไปทางขวา เลี้ยวซ้ายตัดหน้า) → วิ่งเลนใน → ออกขาขวา
    const inL = [["a", xl + l - RL, E0 - RL, RL, P, 0], ["l", xl + l, E0 - RL, xl + l, zt + r], ["a", xl + r, zt + r, cc, -Math.PI, -P], ["l", xl + r, zt + l, xr - r, zt + l], ["a", xr - r, zt + r, cc, -P, 0]];
    const b1 = [...inL, ["l", xr - l, zt + r, xr - l, W0 - R0], ["a", xr - l - R0, W0 - R0, R0, 0, P]], b2 = [...inL, ["l", xr - l, zt + r, xr - l, E0 - RL], ["a", xr - l + RL, E0 - RL, RL, Math.PI, P]];
    return { a: [{ P: mk(a1), dir: -1, z: W0 }, { P: mk(a2), dir: 1, z: E0, lf: 1 }], b: [{ P: mk(b1), dir: -1, z: W0 }, { P: mk(b2), dir: 1, z: E0, lf: 1 }] };
  }
  // v389: จองปากซอย — คันที่รอเลี้ยวนานขอทาง รถบนถนนใหญ่หยุดก่อนถึงปากซอย ไม่จอดขวาง (เดิมสองคันโผล่มาจ่อกันกลางแยก ต่างคนต่างรอ ติดทั้งเมือง)
  const twIx = (x) => (Math.abs(x - TWN.xl) < 8 ? 0 : 1), twRq = (n, i, e) => { const q = (TWN.rq ??= [null, null])[i]; if (q && q.n !== n && TWN.ck - q.t < .4) return !1; TWN.rq[i] = { n, e, t: TWN.ck }; return !0; };
  function twYield(n) {   // ความเร็วที่ยอมให้ก่อนถึงปากซอย
    let l = 99; if (!TWN.R) return l; for (let i = 0; i < 2; i++) { const x = i ? TWN.xr : TWN.xl, d = (x - n.dir * (7.2 + n.hl) - n.pos.x) * n.dir; if (d < -.6 || d > 16) continue; const q = TWN.rq?.[i]; let b = q && q.n !== n && TWN.ck - q.t < .4 && (n.dir < 0 || q.e) ? q.n : null; b ??= cl.find((h) => h !== n && h.o.visible && !h.rt && h.dir === n.dir && Math.abs(h.pos.z - n.pos.z) < 1 && h.v < .4 && (h.pos.x - x) * n.dir > -5 && (h.pos.x - x) * n.dir < 11 + n.hl); if (b && (d > 1.2 || n.v < 1.6) && !(n.ghT > 0)) { l = Math.min(l, Math.max(0, d * .6)); d < 1 && (n.bk = b); } } return l;
  }
  // รถรอกันเป็นวง (ก รอ ข, ข รอ ก) → ให้คันเดียวไปก่อน
  function twJam(n, dt) {
    n.ghT > 0 && (n.ghT -= dt); let h = n.bk; if (h && n.v < .06) { let c = 0, lo = cl.indexOf(n), me9 = lo, g = n.ghT > 0; while (h && h !== n && c++ < 16 && h.v < .06) { lo = Math.min(lo, cl.indexOf(h)); g ||= h.ghT > 0; h = h.bk; } if (h === n && me9 === lo && !g) { if ((n.jt = (n.jt ?? 0) + dt) > 2.5) { n.jt = 0; n.ghT = 5; TWN.jam = (TWN.jam ?? 0) + 1; } } else n.jt = 0; } else n.jt = 0; n.bk = null;
  }
  const twBusy = (n, x, west, east) => cl.find((h) => h !== n && h.o.visible && Math.abs(h.pos.z) < vn && (h.dir < 0 ? west && h.pos.x > x - 5 && h.pos.x < x + west : east && h.pos.z < 3 && h.pos.x < x + 5 && h.pos.x > x - east));
  // ผ่านจุดเลี้ยวพอดี → ตัดสินใจเข้าซอย
  function twEnter(n, x0) {
    if (!TWN.R || n.rt) return; const { xl, xr } = TWN, x1 = n.pos.x, hit = (q) => (x0 - q) * (x1 - q) <= 0 && x0 !== x1; let k = null, X0 = 0;
    if (n.dir < 0 && Math.abs(n.pos.z + 4.65) < .2 && hit(X0 = xr + 1.35 + 4.3)) k = "a"; else if (n.dir > 0 && Math.abs(n.pos.z - 1.55) < .2 && hit(X0 = xl + 1.35 - 7.6)) k = "b"; if (!k) return; if (n.res) { if (!(n.want === "lot" && k === "a" || n.want === "home" && n.k === k)) return; } else if (n.twT > 0 || cl.filter((h) => h.rt).length > 4 || Math.random() > .55) return;
    const R1 = TWN.R[k][Math.random() < .5 ? 0 : 1]; n.rt = R1; n.rs = 0; n.rk = k; n.hold = 0;
  }
  // v389: คนเดินติดรถ รถก็รอคน → คนก้าวหลบออกข้างทางรถช้า ๆ
  function twAside(n, p, o, dt) { if (!(n.as > 0)) n.as = 3; n.as -= dt; const sd = (p.x - o.x) * o.tz - (p.z - o.z) * o.tx >= 0 ? 1 : -1, v = twAside.v ??= new H(); for (const g of [sd, -sd]) { v.set(p.x + o.tz * g * .8 * dt, p.y, p.z - o.tx * g * .8 * dt); if (!ri(v, .25, !0, !0)) { p.copy(v); return; } } }
  function twDrive(n, dt, e, T) {
    const { P, X: _x } = n.rt, X1 = P.X, o = TWN.o ??= {}, q = TWN.q ??= {}, L = P.L, s = n.rs; let v = s < 9 || s > L - 9 ? 2.6 : 4.0; twAt(P, s + 4, o); const bend = 1 - (o.tx * Math.sin(n.yaw) + o.tz * Math.cos(n.yaw)); bend > .06 && (v = Math.min(v, 2.5)); let stop = 1e9, ped = !1;
    // คน/สัตว์/รถที่อยู่บนเส้นทางข้างหน้า
    for (let u = n.hl + .7; u < n.hl + 6.6; u += .8) { if (s + u > L) break; twAt(P, s + u, o); let hit = !1; for (const p of T) { if (p.o === n) continue; const dx = p.x - o.x, dz = p.z - o.z; if (dx * dx + dz * dz < (n.hw + .42) ** 2) { hit = !0; ped = p === e.pos ? 2 : 1; n.pq = 1; if (ped === 1 && p.isVector3 && ((n.pw ?? 0) > 5 && (TWN.sl?.get(p)?.t ?? 0) > 2 || n.as > 0)) twAside(n, p, o, dt); break; } } if (!hit) for (const h of cl) { if (h === n || !h.o.visible || h.bike && h.m !== "ride" || h.rt && h.rk !== n.rk && s > 20 && s < L - 20 && !/back|out/.test(h.m ?? "")) continue; /* v381: รถสวนเลนบนถนนวนไม่ใช่สิ่งกีดขวาง (ตรงโค้งเคยนับผิด ติดลากกันสองเลน) */ const dx = h.pos.x - o.x, dz = h.pos.z - o.z; if (dx * dx + dz * dz < (h.bike ? 2.2 : 4.4) && !(n.ghT > 0) && Math.sin(h.yaw) * o.tx + Math.cos(h.yaw) * o.tz > -.35) { hit = !0; n.bk = h; break; } } if (hit) { stop = Math.min(stop, u - n.hl - .9); break; } }
    n.pw = n.v < .1 && n.pq ? (n.pw ?? 0) + dt : n.v > 1.2 ? 0 : n.pw ?? 0; n.pq = 0;
    // ทางม้าลาย: มีคนบนทางข้ามหรือกำลังก้าวลง → หยุดที่เส้น
    for (const { s: S, c } of X1) { const d = S - 2.35 - n.hl - s; if (d < -1.2 || d > 11) continue; for (const [p, V] of TWN.pd ?? []) { const a = c.a === "z" ? p.z - c.z : p.x - c.x, b = c.a === "z" ? p.x - c.x : p.z - c.z, w = c.a === "z" ? V?.z ?? 0 : V?.x ?? 0; if (Math.abs(b) > 1.9 || Math.abs(a) > 5) continue; if ((n.pw ?? 0) > 5 && (TWN.sl?.get(p)?.t ?? 0) > 2 && Math.abs(a) > n.hw + .75 && p !== e.pos) continue; /* v389: คนยืนรอรถ รถก็รอคน → ให้รถไปก่อน */ if (Math.abs(a) < 3.1 || -a * w > .12) { n.pq = 1; stop = Math.min(stop, Math.max(0, d)); break; } } }
    // จุดให้ทางรถบนถนนใหญ่
    s > 20 && s < L - 30 && (n.hold = 0); const wait = (at, x, w, es) => { const d = at - n.hl - s, i9 = twIx(x); if (d < -.4) { twRq(n, i9, es); return; } if (d > 9) return; const q = TWN.rq?.[i9], ot = q && q.n !== n && TWN.ck - q.t < .4 ? q.n : null, mine = !ot && n.hold > 5 && twRq(n, i9, es), bz = ot ?? (mine ? twBusy(n, x, 7, es && 7) : twBusy(n, x, w, es)); if (bz && !(n.ghT > 0)) { stop = Math.min(stop, Math.max(0, d)); d < .6 && ((n.hold += dt), (n.bk = bz)); } }; if (n.rk === "b" && s < 13) wait(n.hl + 2.2, TWN.xl, 27, 0); { const xe = n.rk === "a" ? TWN.xl : TWN.xr; n.rt.lf ? wait(L - 16.5, xe, 30, 28) : wait(L - 9.9, xe - 5, 27, 0); }
    if (n.res) { const d9 = rsdRoad(n); if (!n.rt) return !0; if (d9 != null) stop = Math.min(stop, Math.max(0, d9 + .05)); }
    if (stop < 1e8) v = Math.min(v, stop < .35 ? 0 : stop * .8); n.v += (v - n.v) * Math.min(1, dt * (v < n.v ? 4.2 : 1.1)); v === 0 && n.v < .05 && (n.v = 0); if (ped === 2 && n.v < .3 && (n.honkT -= dt) < 0) { n.honkT = 7; ke("nope"); Ln(n.pos.clone().setY(2.2), "ปี๊น ๆ 🚗 ขอทางหน่อยจ้า"); }
    n.rs = s + n.v * dt; if (n.rs >= L - .05) { n.pos.set(P[P.length - 1].x, 0, n.rt.z); n.dir = n.rt.dir; n.yaw = n.dir * Math.PI / 2; n.rt = null; n.twT = 30; }
    else { twAt(P, n.rs, o); n.pos.set(o.x, 0, o.z); const b = Math.min(1.25, n.hl * .62); twAt(P, n.rs + b, o); twAt(P, n.rs - b, q); const y = n.rs < b || n.rs > L - b ? Math.atan2(o.x - q.x + (n.rs < b ? 0 : 0), o.z - q.z) : Math.atan2(o.x - q.x, o.z - q.z); let D = y - n.yaw; D = Math.atan2(Math.sin(D), Math.cos(D)); n.yaw += D * Math.min(1, dt * 7); }
    n.o.position.x = n.pos.x; n.o.position.z = n.pos.z; n.o.rotation.y = n.yaw; ga(n.o, 1); if (n.wheels) for (const h of n.wheels) h.rotation.x += n.v * dt / (n.wr ?? .35); return !0;
  }
  // แผนที่ย่อ
  function twMap(c, t) { c.save(); c.strokeStyle = "#F3E3C8"; c.lineWidth = 6 * t; c.lineJoin = "round"; c.beginPath(); (TWN.A ?? []).forEach((p, i) => i ? c.lineTo(p.x * t, p.z * t) : c.moveTo(p.x * t, p.z * t)); c.stroke(); c.lineWidth = 2.2 * t; c.strokeStyle = "#E6D3AE"; for (const { C } of TWN.B) { c.beginPath(); C.forEach((p, i) => i ? c.lineTo(p.x * t, p.z * t) : c.moveTo(p.x * t, p.z * t)); c.stroke(); } c.restore(); }
  // บนทางเดิน/ทางเท้าใหม่ไหม (ใช้เลือกจุดที่ชาวเมืองเดินเล่น)
  function twWalk(x, z) { if (z > -11 || !TWN.A) return !1; const d = Math.abs(twD(x, z)); if (z > -60 && d > 3.1 && d < 4) return !0; for (const { C, e } of TWN.B) { for (let i = 0; i < C.length - 1; i++) { const a = C[i], b = C[i + 1], dx = b.x - a.x, dz = b.z - a.z, l = dx * dx + dz * dz, t = Math.max(0, Math.min(1, ((x - a.x) * dx + (z - a.z) * dz) / l)); if (Math.hypot(a.x + dx * t - x, a.z + dz * t - z) < e) return !0; } } return !1; }
  function twnTick(t, dt) { if (!TWN.ready) return; clubFishOut(); const n = yE; TWN.nt = (TWN.nt ?? n) + (n - (TWN.nt ?? n)) * Math.min(1, dt * .8); twBulb().emissiveIntensity = .08 + 2.5 * TWN.nt; TWN.pd = [...wi, ...Nn, ...El, ...Pr, ...rsdPeople()].map((p) => [p.pos, p.vel]); Le[0] && !Se && TWN.pd.push([Le[0].pos, null]); const M = TWN.sl ??= new WeakMap(); for (const [p] of TWN.pd) { let q = M.get(p); if (!q) M.set(p, q = { x: p.x, z: p.z, t: 0 }); if (Math.abs(p.x - q.x) + Math.abs(p.z - q.z) > .12) { q.x = p.x; q.z = p.z; q.t = 0; } else q.t += dt; } }
