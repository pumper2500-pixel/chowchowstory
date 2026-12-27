  // ===== v369: มือคนขายจับของจริง =====
  // เดิม: โค้ดสั่งให้ "มือ" กับ "เครื่องมือ" ไปที่จุดเดียวกันแยกกัน แต่แขนตัวละครยาวแค่ 42 ซม. จุดที่สั่งอยู่ไกล 50–80 ซม. มือเลยไปไม่ถึง เครื่องมือลอยอยู่เอง
  // ตอนนี้: ลำตัวก้าวเข้าหางาน แขนเหยียดตาม ข้อมือหมุนให้ด้ามอยู่ในอุ้งมือ นิ้วกำ แล้วค่อยวางเครื่องมือลงที่ "อุ้งมือจริง" ของเฟรมนั้น
  function ccsHandKit(rig) {
    if (rig.ccsHK) return rig.ccsHK; const B = ccsBandFind(rig), K = rig.ccsHK = { base: rig.root.position.clone(), sh: new H(), side: {}, palm: { Right: new H(), Left: new H() } };
    for (const s of ["Right", "Left"]) {
      const h = B[s + "Hand"], f = B[s + "ForeArm"], a = B[s + "Arm"], p = B[s + "HandProp"]; if (!h || !f || !a || !p) continue; const by = (n) => { let r; h.traverse((o) => { o.isBone && o.name === s + "Hand" + n && (r = o); }); return r; };
      const i1 = by("Index1"), m1 = by("Middle1"), k1 = by("Pinky1"); if (!i1 || !m1 || !k1) continue;
      const kn = k1.position.clone().sub(i1.position).normalize(), fd = m1.position.clone().normalize(); fd.addScaledVector(kn, -fd.dot(kn)).normalize(); const nm = p.position.clone(); nm.addScaledVector(fd, -nm.dot(fd)).addScaledVector(kn, -nm.dot(kn)).normalize();
      const S = K.side[s] = { a, f, h, p, pf: f.position.clone(), ph: h.position.clone(), qh: h.quaternion.clone(), kn, fd, nm, g: 0, fg: [] }, ax = new H().crossVectors(fd, nm).normalize(), qi = new At();
      for (const n of ["Index", "Middle", "Ring", "Pinky", "Thumb"]) { const b1 = by(n + "1"), b2 = by(n + "2"); if (!b1) continue; const th = n === "Thumb", q1 = b1.quaternion.clone(), c1 = new At().setFromAxisAngle(ax, th ? .45 : 1.0).multiply(q1); if (th) c1.premultiply(qi.setFromAxisAngle(fd, (new H().crossVectors(fd, kn).dot(nm) > 0 ? 1 : -1) * -.55)); const w = { b1, b2, q1, c1, th, ax: ax.clone(), fd: fd.clone(), sg: new H().crossVectors(fd, kn).dot(nm) > 0 ? 1 : -1, nm: nm.clone(), cur: null, i: S.fg.length, A2: ax.clone().applyQuaternion(q1.clone().invert()), q20: b2?.quaternion.clone() }; if (b2) { const A = ax.clone().applyQuaternion(q1.clone().invert()); w.q2 = b2.quaternion.clone(); w.c2 = new At().setFromAxisAngle(A, th ? .6 : 1.25).multiply(w.q2); } S.fg.push(w); }
    }
    return K;
  }
  const CCS_HT = { S: new H(), n: new H(), w: new H(), k: new H(), m: new H(), a: new H(), q: new At(), q2: new At(), pq: new At() };
  // L = [{ s: "Right"|"Left", t: จุดอุ้งมือ (โลก), p: ทิศศอก, ax: แกนด้ามที่กำ, n: ทิศที่ฝ่ามือหัน, g: กำมือ 0–1 }] · o.max ระยะก้าวเข้าหางาน · o.st แขนเหยียดได้สูงสุด
  function ccsHands(rig, dt, L, o = {}) {
    const K = ccsHandKit(rig), T = CCS_HT, R0 = rig.root, base = o.base ?? K.base, mx = o.max ?? .16, st = o.st ?? 1.32, r = 1 - Math.exp(-dt * 7);
    for (const s in K.side) { const S = K.side[s]; S.f.position.copy(S.pf); S.h.position.copy(S.ph); S.h.quaternion.copy(S.qh); }
    R0.position.x = base.x + K.sh.x; R0.position.z = base.z + K.sh.z; R0.updateMatrixWorld(!0); const want = T.w.set(0, 0, 0); let nW = 0; R0.parent?.getWorldQuaternion(T.pq);
    const shW = T.m.copy(K.sh).applyQuaternion(T.pq);
    for (const q of L) if (q.f === "pt" && q.n && !q.pt) { q.pt = 1; q.t = q.t.clone().addScaledVector(q.n, -.055); }   // v382: จิ้มด้วยปลายนิ้วชี้
    for (const q of L) { const S = K.side[q.s]; if (!S) continue; S.len ??= S.a.getWorldPosition(T.S).distanceTo(S.f.getWorldPosition(T.n)) + T.n.distanceTo(S.p.getWorldPosition(T.k)); T.n.copy(q.t).sub(S.a.getWorldPosition(T.S)).add(shW); const over = T.n.length() - S.len * 1.10; if (over > 0) { T.n.y = 0; T.n.normalize(); want.addScaledVector(T.n, over); nW++; } }
    if (nW > 1) want.multiplyScalar(.62); const wl = want.length(); wl > mx && want.multiplyScalar(mx / wl); want.applyQuaternion(T.pq.invert()); K.sh.lerp(want, r); R0.position.x = base.x + K.sh.x; R0.position.z = base.z + K.sh.z; R0.updateMatrixWorld(!0);
    for (const q of L) {
      const S = K.side[q.s]; if (!S) { ccsBandArm(rig, q.s, q.t, q.p, 1); K.palm[q.s].copy(q.t); continue; }
      const d = S.a.getWorldPosition(T.S).distanceTo(q.t), k = Math.min(st, Math.max(1, d / (S.len * .985))); S.f.position.copy(S.pf).multiplyScalar(k); S.h.position.copy(S.ph).multiplyScalar(k); S.g += ((q.g ?? 0) - S.g) * (1 - Math.exp(-dt * 14));
      { const G9 = hdGrip(q), e9 = 1 - Math.exp(-dt * 13); for (const w of S.fg) {   // v382: นิ้วโค้งตามขนาดของ (เดิมทุกนิ้วพับเท่ากันหมด)
        const u = w.th ? G9.th : G9.f[w.i] ?? G9.f[3], C = w.cur ??= [0, 0, 0], X = w.th ? u[2] * w.sg : G9.sp * (w.i - 1.5) * .10; C[0] += (u[0] - C[0]) * e9; C[1] += (u[1] - C[1]) * e9; C[2] += (X - C[2]) * e9; w.b1.quaternion.setFromAxisAngle(w.ax, C[0]).multiply(w.q1); w.b1.quaternion.premultiply(T.q2.setFromAxisAngle(w.th ? w.fd : w.nm, C[2])); w.b2 && w.b2.quaternion.setFromAxisAngle(w.A2, C[1]).multiply(w.q20); } } S.a.updateMatrixWorld(!0);
      for (let it = 0; it < 3; it++) {
        ccsBandArm(rig, q.s, q.t, q.p, 1); if (it === 2) break; S.a.updateMatrixWorld(!0); S.f.getWorldQuaternion(T.pq); T.q.copy(T.pq).multiply(S.qh);   // เริ่มจากข้อมือธรรมชาติของแขนท่านี้
        const kx = T.k.copy(S.kn).applyQuaternion(T.q), lim = (w, m = 1.25) => { const a = 2 * Math.acos(Math.min(1, Math.abs(w.w))); a > m && w.slerp(T.pq.set(0, 0, 0, 1), 1 - m / a); return w; };
        if (q.ax) { T.a.copy(q.ax); kx.dot(T.a) < 0 && T.a.negate(); T.q.premultiply(lim(T.q2.setFromUnitVectors(kx, T.a))); if (q.n) { T.n.copy(S.nm).applyQuaternion(T.q); T.n.addScaledVector(T.a, -T.n.dot(T.a)).normalize(); T.S.copy(q.n).addScaledVector(T.a, -T.a.dot(q.n)).normalize(); T.q.premultiply(lim(T.q2.setFromUnitVectors(T.n, T.S), 1.1)); } }
        else if (q.f === "pt" && q.n) { T.q.premultiply(lim(T.q2.setFromUnitVectors(T.n.copy(S.fd).applyQuaternion(T.q), T.S.copy(q.n)), 2.6)); T.n.copy(S.nm).applyQuaternion(T.q); T.a.copy(q.n); T.S.set(0, -1, 0).addScaledVector(T.a, q.n.y).normalize(); T.q.premultiply(lim(T.q2.setFromUnitVectors(T.n, T.S), 1.2)); }
        else if (q.n) T.q.premultiply(lim(T.q2.setFromUnitVectors(T.n.copy(S.nm).applyQuaternion(T.q), T.S.copy(q.n)), 1.35));
        S.f.getWorldQuaternion(T.pq); S.h.quaternion.copy(T.pq.invert()).multiply(T.q); S.h.updateMatrixWorld(!0);
      }
      S.a.updateMatrixWorld(!0); S.p.getWorldPosition(K.palm[q.s]);
    }
    return K.palm;
  }
  // วางเครื่องมือให้จุดจับ (grip ในพิกัดเครื่องมือ) อยู่ที่อุ้งมือพอดี · ตั้ง rotation ก่อนเรียก
  function ccsToolIn(tool, palm, grip) { const T = CCS_HT; T.S.copy(palm); tool.parent.worldToLocal(T.S); tool.position.copy(T.S).sub(T.n.copy(grip).multiply(tool.scale).applyQuaternion(tool.quaternion)); }
