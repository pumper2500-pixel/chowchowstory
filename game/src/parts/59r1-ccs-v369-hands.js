  // ===== v369: มือคนขายจับของจริง =====
  // เดิม: โค้ดสั่งให้ "มือ" กับ "เครื่องมือ" ไปที่จุดเดียวกันแยกกัน แต่แขนตัวละครยาวแค่ 42 ซม. จุดที่สั่งอยู่ไกล 50–80 ซม. มือเลยไปไม่ถึง เครื่องมือลอยอยู่เอง
  // ตอนนี้: ลำตัวก้าวเข้าหางาน แขนเหยียดตาม ข้อมือหมุนให้ด้ามอยู่ในอุ้งมือ นิ้วกำ แล้วค่อยวางเครื่องมือลงที่ "อุ้งมือจริง" ของเฟรมนั้น
  function ccsHandKit(rig) {
    if (rig.ccsHK) return rig.ccsHK; const B = ccsBandFind(rig), K = rig.ccsHK = { base: rig.root.position.clone(), sh: new H(), side: {}, palm: { Right: new H(), Left: new H() } };
    for (const s of ["Right", "Left"]) {
      const h = B[s + "Hand"], f = B[s + "ForeArm"], a = B[s + "Arm"], p = B[s + "HandProp"]; if (!h || !f || !a || !p) continue; const by = (n) => { let r; h.traverse((o) => { o.isBone && o.name === s + "Hand" + n && (r = o); }); return r; };
      const i1 = by("Index1"), m1 = by("Middle1"), k1 = by("Pinky1"); if (!i1 || !m1 || !k1) continue;
      const kn = k1.position.clone().sub(i1.position).normalize(), fd = m1.position.clone().normalize(); fd.addScaledVector(kn, -fd.dot(kn)).normalize(); const nm = p.position.clone(); nm.addScaledVector(fd, -nm.dot(fd)).addScaledVector(kn, -nm.dot(kn)).normalize();
      const S = K.side[s] = { a, f, h, p, pf: f.position.clone(), qf: f.quaternion.clone(), ph: h.position.clone(), qh: h.quaternion.clone(), kn, fd, nm, g: 0, fg: [] }, ax = new H().crossVectors(fd, nm).normalize(), qi = new At();
      for (const n of ["Index", "Middle", "Ring", "Pinky", "Thumb"]) { const b1 = by(n + "1"), b2 = by(n + "2"); if (!b1) continue; const th = n === "Thumb", q1 = b1.quaternion.clone(), c1 = new At().setFromAxisAngle(ax, th ? .45 : 1.0).multiply(q1); if (th) c1.premultiply(qi.setFromAxisAngle(fd, (new H().crossVectors(fd, kn).dot(nm) > 0 ? 1 : -1) * -.55)); const w = { b1, b2, q1, c1, th, ax: ax.clone(), fd: fd.clone(), sg: new H().crossVectors(fd, kn).dot(nm) > 0 ? 1 : -1, nm: nm.clone(), cur: null, i: S.fg.length, A2: ax.clone().applyQuaternion(q1.clone().invert()), q20: b2?.quaternion.clone() }; if (b2) { const A = ax.clone().applyQuaternion(q1.clone().invert()); w.q2 = b2.quaternion.clone(); w.c2 = new At().setFromAxisAngle(A, th ? .6 : 1.25).multiply(w.q2); } S.fg.push(w); }
    }
    return K;
  }
  // v382: ข้อมือตามสรีระ — การหมุนฝ่ามือเกิดที่แขนท่อนล่าง (คว่ำ/หงายมือ) ข้อมือพับหน้า–หลังได้ราว 65° เอียงซ้าย–ขวาได้ราว 25°
  const CCS_WR = { d: new At(), t: new At(), s: new At(), v: new H(), ax: new H() };
  // วางแกนมือ [ข้อนิ้ว kn · ปลายนิ้ว fd · ฝ่ามือ nm] ให้ตรงงาน แล้วใช้องศาที่เหลือให้ปลายนิ้วเป็นแนวเดียวกับแขน
  function ccsAim(S, q, T) {
    const W = CCS_WR, F = W.f ??= new H(), a = W.a ??= new H(), b = W.b ??= new H(), c = W.c ??= new H(); S.f.getWorldPosition(F); S.h.getWorldPosition(W.v); F.subVectors(W.v, F).normalize(); S.hs ??= Math.sign(S.kn.dot(c.crossVectors(S.fd, S.nm))) || 1; let ok = !0; if (!q.ax) S.pc = S.pb = null;
    if (q.f === "pt" && q.n) { b.copy(q.n).normalize(); c.set(0, -1, 0).addScaledVector(b, b.y); if (c.lengthSq() < .05) c.copy(S.nm).applyQuaternion(T.q).addScaledVector(b, -c.dot(b)); c.normalize(); a.crossVectors(b, c).multiplyScalar(S.hs); }
    else if (q.ax) {   // กำด้าม: แนวข้อนิ้วขนานด้าม
      a.copy(q.ax).normalize(); if (q.n) { c.copy(q.n).addScaledVector(a, -a.dot(q.n)); if (c.lengthSq() < .02) q.n0 = 1; } if (!q.n || c.lengthSq() < .02) { b.copy(F).addScaledVector(a, -a.dot(F)).normalize(); c.crossVectors(a, b).multiplyScalar(S.hs); const nx = W.x ??= new H(); nx.copy(S.nm).applyQuaternion(T.q); let k9 = nx.dot(c); if (!W.nh) { { k9 = S.hg.dot(c) * (q.s === "Right" ? -1 : 1); if (S.pc && Math.abs(k9) < .35) k9 = S.pc.dot(c); } }   /* ฝ่ามือหันได้แค่ครึ่งวงจากแนวพับข้อศอก: เลือกด้านที่แขนคนทำได้จริง และจำไว้ถ้าก้ำกึ่ง */ if (k9 < 0) { a.negate(); c.negate(); } }   /* v384: จำด้านที่กำไว้ ไม่พลิกไปมาทุกเฟรม (มือกระพริบตอนจับไม้ถูพื้น) */ else { c.normalize(); b.crossVectors(c, a).multiplyScalar(S.hs); if ((S.pb && !W.nh ? S.pb.dot(b) : b.dot(F)) < 0) { a.negate(); b.negate(); } }
      (S.pc ??= new H()).copy(c); (S.pb ??= new H()).copy(b);
    } else if (q.n) { c.copy(q.n).normalize(); b.copy(F).addScaledVector(c, -c.dot(F)); if (b.lengthSq() < .06) { const nx = W.x ??= new H(); nx.copy(S.fd).applyQuaternion(T.q); b.addScaledVector(nx.addScaledVector(c, -c.dot(nx)), .35); } b.normalize(); a.crossVectors(b, c).multiplyScalar(S.hs); }
    else ok = !1; if (!ok) return; const M = W.m ??= new Oe(); S.qb ??= new At().setFromRotationMatrix(new Oe().makeBasis(S.kn.clone().multiplyScalar(S.hs), S.fd, S.nm)).invert(); T.q.setFromRotationMatrix(M.makeBasis(W.k9 = (W.k9 ?? new H()).copy(a).multiplyScalar(S.hs), b, c)).multiply(S.qb);
  }
  function ccsWrist(S, side) {
    const W = CCS_WR, ax = W.ax.copy(S.ph).normalize(); W.d.copy(S.h.quaternion).multiply(W.t.copy(S.qh).invert()); if (W.d.w < 0) W.d.set(-W.d.x, -W.d.y, -W.d.z, -W.d.w); const p = W.d.x * ax.x + W.d.y * ax.y + W.d.z * ax.z; let tw = ccsWrapA(2 * Math.atan2(p, W.d.w)); W.t.setFromAxisAngle(ax, tw); W.s.copy(W.d).multiply(W.t2 = (W.t2 ?? new At()).copy(W.t).invert()); if (W.s.w < 0) W.s.set(-W.s.x, -W.s.y, -W.s.z, -W.s.w);
    const a = 2 * Math.acos(Math.min(1, W.s.w)), sn = Math.sqrt(Math.max(1e-9, 1 - W.s.w * W.s.w)), v = W.v.set(W.s.x, W.s.y, W.s.z).multiplyScalar(a / sn), fx = S.fxA ??= S.kn.clone().applyQuaternion(S.qh).normalize(), dv = S.dvA ??= S.nm.clone().applyQuaternion(S.qh).normalize(); const f = Math.max(-1.10, Math.min(1.10, v.dot(fx))), e = Math.max(-.42, Math.min(.42, v.dot(dv))); v.copy(fx).multiplyScalar(f).addScaledVector(dv, e); const l = v.length(); l > 1e-6 ? W.s.setFromAxisAngle(v.multiplyScalar(1 / l), l) : W.s.identity();
    // คว่ำ/หงายมือวัดจากแนวบานพับข้อศอกจริง: หงายสุดราว 90° คว่ำสุดราว 90° จากท่าฝ่ามือเข้าหาตัว
    const E = W.e ??= new H(), A = W.a ??= new H(), h = W.h ??= new H(), n = W.b ??= new H(), q = W.t2; S.a.getWorldPosition(A); S.f.getWorldPosition(E); S.h.getWorldPosition(h); A.subVectors(E, A).normalize(); h.sub(E).normalize(); E.crossVectors(A, h); const be = E.lengthSq(); if (be > .02 || S.hg) { if (be > .10 || !S.hg) E.normalize(); else E.copy(S.hg);   /* v384: แขนเกือบเหยียดตรง ใช้แนวพับศอกจากทิศศอกที่ตั้งไว้ ไม่เดาจากมุมที่แทบเป็นศูนย์ (มือพลิกไปมา) */ E.multiplyScalar(side === "Right" ? -1 : 1); S.f.getWorldQuaternion(q); n.copy(S.nm).applyQuaternion(S.qh).applyQuaternion(W.t).applyQuaternion(q); n.addScaledVector(h, -h.dot(n)).normalize(); const ph = Math.atan2(A.crossVectors(E, n).dot(h), E.dot(n)), k = Math.max(-1.55, Math.min(1.55, ph)) - ph; tw = ccsWrapA(tw + k); S.ex = k ? -k : 0; S.sl = 1.45 - Math.abs(ph); } else S.ex = 0, S.sl = 1;
    if (S.tw0 !== undefined && !W.nh) { const m9 = (W.dt ?? .016) * 11; tw = S.tw0 + Math.max(-m9, Math.min(m9, tw - S.tw0)); } S.tw0 = tw;   /* v384: คว่ำ/หงายมือเร็วได้เท่าคนจริง ไม่ดีดในเฟรมเดียว */
    const tf = tw * .84; S.f.quaternion.multiply(W.t.setFromAxisAngle(ax, tf)); S.h.quaternion.copy(W.d.setFromAxisAngle(ax, -tf)).multiply(W.s).multiply(W.t.setFromAxisAngle(ax, tw)).multiply(S.qh); S.f.updateMatrixWorld(!0);
  }
  const CCS_HT = { S: new H(), n: new H(), w: new H(), k: new H(), m: new H(), a: new H(), q: new At(), q2: new At(), pq: new At() };
  // L = [{ s: "Right"|"Left", t: จุดอุ้งมือ (โลก), p: ทิศศอก, ax: แกนด้ามที่กำ, n: ทิศที่ฝ่ามือหัน, g: กำมือ 0–1 }] · o.max ระยะก้าวเข้าหางาน · o.st แขนเหยียดได้สูงสุด
  function ccsHands(rig, dt, L, o = {}) {
    CCS_WR.dt = dt; const K = ccsHandKit(rig), T = CCS_HT, R0 = rig.root, base = o.base ?? K.base, mx = o.max ?? .16, st = o.st ?? 1.32, r = 1 - Math.exp(-dt * 7);
    for (const s in K.side) { const S = K.side[s]; S.f.position.copy(S.pf); S.h.position.copy(S.ph); S.h.quaternion.copy(S.qh); if (L.some((q) => q.s === s)) S.f.quaternion.copy(S.qf); }
    R0.position.x = base.x + K.sh.x; R0.position.z = base.z + K.sh.z; R0.updateMatrixWorld(!0); const want = T.w.set(0, 0, 0); let nW = 0; R0.parent?.getWorldQuaternion(T.pq);
    const shW = T.m.copy(K.sh).applyQuaternion(T.pq);
    for (const q of L) if (q.f === "pt" && q.n && K.side[q.s]) { const S = K.side[q.s]; q.pt ??= q.t; S.po ??= q.n.clone().multiplyScalar(-.075); q.t = (S.pt9 ??= new H()).copy(q.pt).add(S.po); if (q.n.y < -.5) q.p = (S.pp9 ??= new H()).copy(q.p).setY(.35); }   // v382: จิ้มด้วยปลายนิ้วชี้
    for (const q of L) { const S = K.side[q.s]; if (!S) continue; S.len ??= S.a.getWorldPosition(T.S).distanceTo(S.f.getWorldPosition(T.n)) + T.n.distanceTo(S.p.getWorldPosition(T.k)); T.n.copy(q.t).sub(S.a.getWorldPosition(T.S)).add(shW); const over = T.n.length() - S.len * 1.10; if (over > 0) { T.n.y = 0; T.n.normalize(); want.addScaledVector(T.n, over); nW++; } }
    if (nW > 1) want.multiplyScalar(.62); const wl = want.length(); wl > mx && want.multiplyScalar(mx / wl); want.applyQuaternion(T.pq.invert()); K.sh.lerp(want, r); R0.position.x = base.x + K.sh.x; R0.position.z = base.z + K.sh.z; R0.updateMatrixWorld(!0);
    for (const q of L) {
      const S = K.side[q.s]; if (!S) { ccsBandArm(rig, q.s, q.t, q.p, 1); K.palm[q.s].copy(q.t); continue; }
      const d = S.a.getWorldPosition(T.S).distanceTo(q.t), k = Math.min(st, Math.max(1, d / (S.len * .985))); S.f.position.copy(S.pf).multiplyScalar(k); S.h.position.copy(S.ph).multiplyScalar(k); S.g += ((q.g ?? 0) - S.g) * (1 - Math.exp(-dt * 14));
      { const G9 = hdGrip(q), e9 = 1 - Math.exp(-dt * 13); for (const w of S.fg) {   // v382: นิ้วโค้งตามขนาดของ (เดิมทุกนิ้วพับเท่ากันหมด)
        const u = w.th ? G9.th : G9.f[w.i] ?? G9.f[3], C = w.cur ??= [0, 0, 0], X = w.th ? u[2] * w.sg : G9.sp * (w.i - 1.5) * .10; C[0] += (u[0] - C[0]) * e9; C[1] += (u[1] - C[1]) * e9; C[2] += (X - C[2]) * e9; w.b1.quaternion.setFromAxisAngle(w.ax, C[0]).multiply(w.q1); w.b1.quaternion.premultiply(T.q2.setFromAxisAngle(w.th ? w.fd : w.nm, C[2])); w.b2 && w.b2.quaternion.setFromAxisAngle(w.A2, C[1]).multiply(w.q20); } } S.a.updateMatrixWorld(!0);
      // ฝ่ามือหมุนเกินที่แขนท่อนล่างทำได้ → หุบ/กางข้อศอกช่วย เหมือนคนจริง
      if (S.ex) S.pr = Math.max(-1.25, Math.min(1.25, (S.pr ?? 0) + S.ex * Math.min(1, dt * 9))); else if (S.pr) { const m = Math.min(Math.abs(S.pr), Math.max(0, S.sl ?? 0), dt * 1.6); S.pr -= Math.sign(S.pr) * m; } const pl = CCS_WR.pl ??= new H(); pl.copy(q.p); if (S.pr) { S.a.getWorldPosition(T.S); pl.applyQuaternion(T.q2.setFromAxisAngle(T.n.copy(q.t).sub(T.S).normalize(), S.pr)); }
      { const hg = CCS_WR.hv ??= new H(); S.a.getWorldPosition(T.S); hg.copy(pl).cross(T.n.copy(q.t).sub(T.S).normalize()); if (hg.lengthSq() > .02 || !S.hg) (S.hg ??= new H()).copy(hg).normalize(); }
      for (let it = 0; it < 3; it++) {
        ccsBandArm(rig, q.s, q.t, pl, 1); if (it === 2) break; S.a.updateMatrixWorld(!0); S.f.getWorldQuaternion(T.pq); T.q.copy(T.pq).multiply(S.qh);   // เริ่มจากข้อมือธรรมชาติของแขนท่านี้
        ccsAim(S, q, T);   // v382: เลือกทิศมือที่ข้อมือสบายที่สุดเสมอ (นิ้วชี้ตามแนวแขนเท่าที่งานยอม)
        S.f.getWorldQuaternion(T.pq); S.h.quaternion.copy(T.pq.invert()).multiply(T.q); S.h.updateMatrixWorld(!0);
      }
      ccsWrist(S, q.s); ccsBandArm(rig, q.s, q.t, pl, 1);
      if (q.pt) { const I = S.ix ??= S.fg.find((w) => w.i === 0 && !w.th); if (I) {   // จิ้มปุ่ม: ค่อย ๆ เลื่อนทั้งแขนให้ปลายนิ้วชี้แตะจุดพอดี ไม่ใช่กลางฝ่ามือ
        const u = CCS_WR.tp ??= new H(), v = CCS_WR.tq ??= new H(); S.a.updateMatrixWorld(!0); const k = S.h.getWorldScale(u).x; I.b2.getWorldPosition(u); I.b1.getWorldPosition(v); u.addScaledVector(v.subVectors(u, v).normalize(), .0345 * k); v.copy(q.pt).sub(u); S.po.addScaledVector(v, .6); S.po.length() > .28 && S.po.setLength(.28); } }
      S.a.updateMatrixWorld(!0); S.p.getWorldPosition(K.palm[q.s]);
    }
    return K.palm;
  }
  // วางเครื่องมือให้จุดจับ (grip ในพิกัดเครื่องมือ) อยู่ที่อุ้งมือพอดี · ตั้ง rotation ก่อนเรียก
  function ccsToolIn(tool, palm, grip) { const T = CCS_HT; T.S.copy(palm); tool.parent.worldToLocal(T.S); tool.position.copy(T.S).sub(T.n.copy(grip).multiply(tool.scale).applyQuaternion(tool.quaternion)); }
