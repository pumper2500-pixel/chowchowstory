  // ===== v389: 🏄 เพื่อนชาวเมืองมาโต้คลื่นด้วยในอ่าวคลื่นใหญ่ — สุ่มมารอบละ 2 คน ขี่คลื่นลูกเดียวกับน้อง เลาะหน้าคลื่น เลี้ยว กระโดด ทักทายและเชียร์ =====
  //   ตำแหน่งคิดเทียบกับลูกคลื่น (l = ระยะจากสันคลื่น) แล้วอ่านความสูงจาก seaAt ตัวเดียวกับน้อง เท้าจึงแนบผิวน้ำเสมอ
  const WV_WHO = [
    { n: "พี่คลื่น", h: 1.56, b: 0, look: "Body_12 Ears_12 Male_Emotion_Happy_02 Hairstyle_Male_04 Outwear_25 Shorts_01" },
    { n: "น้องมายด์", h: 1.46, b: 1, look: "Body_10 Ears_10 Female_Emotion_Happy_01 Hairstyle_Female_05 Outwear_19 Shorts_02" },
    { n: "โค้ชบีช", h: 1.60, b: 2, look: "Body_11 Ears_11 Male_Emotion_Happy_01 Hairstyle_Male_09 Outwear_45 Shorts_03" },
    { n: "พี่ไอซ์", h: 1.50, b: 3, look: "Body_09 Ears_09 Female_Emotion_Happy_02 Hairstyle_Female_08 Outwear_30 Shorts_01" },
  ];
  const WV_HI = ["มาแล้วเหรอ รอตั้งนาน ลุยกันเลย!", "คลื่นวันนี้สวยมาก ไปกัน!"], WV_YAY = ["โห สุดยอด!", "เท่มากเลย!", "เอาอีก ๆ!", "ทำได้ไงเนี่ย!"], WV_AW = ["ไม่เป็นไร เอาใหม่!", "ล้มบ่อย ๆ เดี๋ยวก็เก่ง!"], WV_ME = ["วู้ฮู้ว!", "ดูนี่ ๆ!", "ลอยเลย!"], WV_CH = ["ลมกำลังดีเลย", "ลูกนี้ยาวจัง", "เกาะหน้าคลื่นไว้นะ", "เดี๋ยวไปกินน้ำมะพร้าวกัน", "ทะเลวันนี้ใสมาก"];
  function wvBoard(kind) {
    const P = [["#ffffff", "#ff6b57", "#ffd15a"], ["#ffe3ee", "#f2679a", "#7fd3e0"], ["#fff0c9", "#2f9d8f", "#f39a3c"], ["#dff3ff", "#4b7fe0", "#ffffff"]][kind], g = new J();
    const tx = ccsArcTex(256, 1024, (q, w, h) => { q.fillStyle = P[0]; q.fillRect(0, 0, w, h); q.fillStyle = P[1]; q.beginPath(); q.moveTo(0, h * .62); q.bezierCurveTo(w * .3, h * .52, w * .6, h * .74, w, h * .60); q.lineTo(w, h); q.lineTo(0, h); q.fill(); q.fillStyle = P[2]; q.beginPath(); q.moveTo(0, h * .58); q.bezierCurveTo(w * .3, h * .48, w * .6, h * .70, w, h * .56); q.lineTo(w, h * .60); q.bezierCurveTo(w * .6, h * .74, w * .3, h * .52, 0, h * .62); q.fill(); q.beginPath(); q.arc(w / 2, h * .22, w * .17, 0, 7); q.fill(); q.fillStyle = "#5a4632"; q.fillRect(w * .494, 0, w * .012, h); });
    const geo = new we(1, 40, 40), p = geo.attributes.position, uv = geo.attributes.uv; for (let i = 0; i < p.count; i++) { const a = p.getZ(i), x = p.getX(i) * .285 * (1 - .10 * a), v = p.getY(i); p.setXYZ(i, x, (Math.sign(v) * Math.pow(Math.abs(v), .2) - 1) * .036 + .15 * Math.pow(Math.max(0, a - .5) / .5, 2), a * 1.10); uv.setXY(i, x / .6 + .5, (1 + a) / 2); } geo.computeVertexNormals();
    g.add(new R(geo, new X({ map: tx, roughness: .36 }))); const fm = new X({ color: 0x1d3f52, roughness: .5 }); for (const x of [-.13, 0, .13]) { const f = new R(new we(1, 10, 8), fm); f.scale.set(.012, .13, .10); f.position.set(x, -.11, x ? -.76 : -.92); f.rotation.x = .5; g.add(f); } return g;
  }
  function wvInit(A) {
    A.pals = []; const L = WV_WHO.slice().sort(() => Math.random() - .5).slice(0, 2);
    L.forEach((who, k) => {
      const rig = Zr(who.look.split(" "), who.h); rig.person.set("idle", 0); rig.person.mixer.update(.4); const B = ccsBandFind(rig), K1 = {}; for (const n of ["LeftArm", "LeftForeArm", "RightArm", "RightForeArm", "LeftUpLeg", "LeftLeg", "RightUpLeg", "RightLeg", "Head", "Neck", "Spine1"]) B[n] && (K1[n] = B[n].quaternion.clone()); ccsHeadK(rig, K1);
      const C = { rig, K1, x: 0, z: 0, yaw: -Math.PI / 2, q: k * 3, h: who.h }; rig.root.traverse((o) => { if (o.isBone && o.name === "Hips") { C.hb = o; C.h0 = o.position.clone(); } if (o.isMesh) { o.castShadow = o.receiveShadow = !1; o.frustumCulled = !1; } }); rig.root.userData.ccsPeople = 1;
      const g = new J(), bd = wvBoard(who.b); g.add(rig.root); A.scene.add(g, bd); const el = document.createElement("div"); el.className = "wvSay"; el.hidden = !0; A.wrap.append(el);
      A.pals.push({ who, C, g, bd, el, k, wk: seaWakeNew(A, 46), p: new H(), v: new H(), i: null, ph: k * 2.4 + 1, vl: 0, air: 0, spin: 0, jT: 5 + k * 4, sayT: 0, cheer: 0, dead: 0, g1: 1, turn: 0, sp: 0, hop: 0, quat: new At(), lean: 0, o: {}, off: k ? 16 : 8 });
    });
  }
  function wvSay(P, txt, s = 2.6) { P.el.textContent = P.who.n + ": " + txt; P.sayT = s; }
  function wvEnd(A) { A.pals = null; }
  function wvPlace(A, P, tx) {   // เข้าประจำหน้าคลื่น
    const W = A.W, zc = W.ct - P.i * SEA.L; P.p.set(tx, 0, zc + seaBend(tx) + 2); P.l = 2; P.vl = 0; P.v.set(W.vx, 0, 0); P.air = 0; P.cut = 1; P.wk.h.length = 0; P.vis = 0;
  }
  function wvTick(A, dt0) {
    if (!A.pals) return; const W = A.W, r = A.r, dt = Math.min(dt0, .05) * (A.slow > 0 ? .45 : 1), pl = r.o ?? {}, T = wvTick.t ??= { f: new H(), u: new H(), x: new H(), m: new Oe(), q: new At(), q2: new At(), y: new H(0, 1, 0), w: new H(), w4: new At() };
    if (A.b && A.b.trick !== A.wvN) { if (A.wvN !== undefined && A.b.trick > A.wvN) { const P = A.pals[Math.random() * A.pals.length | 0]; P.cheer = 1.7; wvSay(P, WV_YAY[Math.random() * WV_YAY.length | 0]); } A.wvN = A.b.trick; }
    if (r.dead && !A.wvD) { const P = A.pals[0]; wvSay(P, WV_AW[Math.random() * 2 | 0]); } A.wvD = !!r.dead;
    if (A.clock > 5 && !A.wvH) { A.wvH = 1; wvSay(A.pals[0], WV_HI[Math.random() * 2 | 0], 3.4); A.pals[0].cheer = 1.6; } if (A.done && !A.wvE) { A.wvE = 1; A.pals.forEach((P) => (P.cheer = 3)); wvSay(A.pals[0], "สนุกมาก ไว้มาเล่นด้วยกันอีกนะ!", 5); }
    if ((A.wvC = (A.wvC ?? 17) - dt) < 0) { A.wvC = 15 + Math.random() * 12; A.pals.some((P) => P.sayT > 0) || wvSay(A.pals[Math.random() * 2 | 0], WV_CH[Math.random() * WV_CH.length | 0]); }
    for (const P of A.pals) {
      // ลูกคลื่นที่จะขี่: ลูกเดียวกับน้อง (ถ้าใกล้ฝั่งเกินไปแล้วย้ายไปลูกถัดไป)
      let wi = pl.i ?? 0; if (r.g && pl.zl < -16) wi++; if (W.D - (W.ct - wi * SEA.L - W.pz) < 130) wi++; if (P.i === null) { P.i = wi; } else if (P.i !== wi) { P.sw = (P.sw ?? 0) + dt; if (P.sw > 1.2 && !P.air) { P.i = wi; P.sw = 0; } } else P.sw = 0;
      const w = seaSlot(W, P.i); if (!w || w.i !== P.i) { P.i = null; continue; } const zc = W.ct - P.i * SEA.L;
      // ระยะตามสันคลื่น: นำหน้าน้องไปทางไหล่คลื่น ห่างจากหัวม้วนพอให้ขี่สบาย
      const sdOf = (x) => { const d = x - w.xp; return d - SEA.P * Math.round(d / SEA.P) >= 0 ? 1 : -1; }, side = sdOf(r.p.x), own = P.p.lengthSq() ? sdOf(P.p.x) : side, sg = Math.abs(W.vx) > 3 ? Math.sign(W.vx) : P.sg ?? side; P.sg ??= sg; if (P.sg !== sg) { P.sT = (P.sT ?? 0) + dt; if (P.sT > 1.5) { P.sg = sg; P.sT = 0; } } else P.sT = 0;
      let tx = r.p.x + P.sg * (P.off + 3.5 * Math.sin(A.clock * (.31 + P.k * .09) + P.k * 2)); { const s1 = seaS(w, tx); if (s1 < 36 || sdOf(tx) !== side) tx = r.p.x + side * Math.max(P.off, 36 - seaS(w, r.p.x) + P.off * .6); }
      if (P.p.lengthSq() === 0 || Math.abs(P.p.x - r.p.x) > 150 || Math.abs(P.p.z - r.p.z) > 210) wvPlace(A, P, tx);
      // น้องข้ามไปคลื่นลูกใหม่แล้วเพื่อนยังอยู่ไกล: พอพ้นสายตา ให้ไปโผล่หลังสันคลื่นลูกที่น้องอยู่ แล้วไหลลงมาหา
      if (Math.hypot(P.p.x - r.p.x, P.p.z - r.p.z) > 42 && !r.dead) { P.far = (P.far ?? 0) + dt; if (P.far > .6 && !P.air) { const hid = (x, z1) => { T.w.set(x - r.p.x, 2, z1 - r.p.z).project(A.cam); return T.w.z > 1 || Math.abs(T.w.x) > 1.08 || Math.abs(T.w.y) > 1.1; }; const z2 = zc + seaBend(tx) - 13; if (Math.hypot(tx - r.p.x, z2 - r.p.z) < Math.hypot(P.p.x - r.p.x, P.p.z - r.p.z) - 22 && (hid(P.p.x, P.p.z) || P.far > 3)) { wvPlace(A, P, tx); P.p.z = z2; P.ph = Math.PI * 1.35; P.far = 0; } } } else P.far = 0;
      const l0 = P.p.z - seaBend(P.p.x) - zc, dx = P.p.x - r.p.x, dz = P.p.z - r.p.z, near = Math.hypot(dx, dz, P.p.y - r.p.y); let vx = W.vx * .85 + (tx - P.p.x) * .75; if (near < 5.5) vx += Math.sign(dx || P.sg) * (5.5 - near) * 4; for (const Q of A.pals) if (Q !== P && Math.hypot(Q.p.x - P.p.x, Q.p.z - P.p.z) < 5) vx += (P.p.x > Q.p.x || P.p.x === Q.p.x && P.k ? 1 : -1) * 5;
      const sN = seaS(w, P.p.x); if (sN < 34 && l0 < 30 && l0 > -9) vx = own * Math.max(own * vx, 10 + (34 - sN) * .9);   // หัวม้วนไล่มา: หนีออกไหล่คลื่นก่อนเสมอ ไม่เข้าไปในฟอง
      vx = Math.max(-25, Math.min(25, vx)); const vx0 = P.v.x; P.v.x += (vx - P.v.x) * (1 - Math.exp(-dt * 1.7)); P.p.x += P.v.x * dt; const l = P.p.z - seaBend(P.p.x) - zc; P.l = l;
      const s = seaS(w, P.p.x), a = seaAmp(W, w, P.p.x, zc), top = seaZs(seaTab(s, SEA_RC, 0), a), bot = seaZs(seaTab(s, SEA_RT - 1, 0), a);
      // ขี่ขึ้นลงหน้าคลื่นเป็นตัว S · คลื่นยังมาไม่ถึง = รออยู่กับที่
      let vl; if (P.air) vl = P.vl; else if (l > 30) vl = -SEA.C - (dz > 25 ? 13 : -1.5); else { P.ph += dt * (1.45 + .25 * Math.sin(P.k * 5 + A.clock * .2)); const c = .47 + .34 * Math.sin(P.ph); vl = Math.max(-10, Math.min(11, (top + (bot - top) * c - l) * 2.6)); } P.vl += (vl - P.vl) * (1 - Math.exp(-dt * 5)); P.p.z += (SEA.C + P.vl) * dt + seaBend(P.p.x) - seaBend(P.p.x - P.v.x * dt);
      const o = seaAt(W, P.p.x, P.p.z, P.o); P.jT -= dt;
      if (!P.air) {
        const y0 = P.p.y; P.p.y = o.y; P.vy = P.cut ? 0 : (o.y - y0) / Math.max(dt, .001); P.hop = Math.max(0, P.hop - dt * 2.2);
        if (P.jT < 0 && !o.back && o.y > 5 && P.vl < -1.5 && Math.cos(P.ph) < 0 && s > 30) { P.air = .001; P.vy = 7.4 + Math.random() * 2.2; P.vl = 1.2 + Math.random(); P.spin = 0; P.tr = Math.random() < .55 ? 1 : 0; P.T = P.vy / 5.5 + .9; P.jT = 8 + Math.random() * 9; Math.random() < .5 && P.sayT <= 0 && wvSay(P, WV_ME[Math.random() * WV_ME.length | 0], 1.8); }
      } else { P.air += dt; P.vy -= 11 * dt; P.p.y += P.vy * dt; if (P.tr) P.spin = P.sg * Math.PI * 2 * seaSm(.08, .82, P.air / P.T); if (P.p.y <= o.y && P.air > .3) { P.p.y = o.y; P.air = 0; P.hop = 1; P.spin = 0; const c = (P.l - top) / Math.max(1, bot - top); P.ph = Math.asin(Math.max(-1, Math.min(1, (c - .47) / .34))); if (near < 70) for (let n = 0; n < 34; n++) { const e = Math.random() * 6.283; bayDrop(A, T.w.set(dx + Math.cos(e) * .5, P.p.y + .05, dz + Math.sin(e) * .5), Math.cos(e) * 3 + P.v.x * .3, 2 + Math.random() * 3, Math.sin(e) * 3 + 4, .4 + Math.random() * .6, .3 + Math.random() * .3); } } }
      // ทิศบอร์ด: ตามความเร็วเทียบกับคลื่น แล้วแนบผิวน้ำ
      const fc = l > 30 || o.back ? 0 : seaSm(.012, .09, 1 - o.ny); T.f.set(P.v.x, P.air ? Math.max(-7, Math.min(8, P.vy)) * .5 : 0, P.vl + SEA.C * (1 - Math.max(fc, P.air ? 1 : 0))); if (Math.hypot(T.f.x, T.f.z) < 1.2) T.f.x = P.sg * 1.2;
      if (P.air) T.u.set(0, 1, 0); else T.u.set(o.nx, o.ny, o.nz); T.f.normalize(); T.u.addScaledVector(T.f, -T.u.dot(T.f)); if (!P.air) { T.u.set(o.nx, o.ny, o.nz); T.f.addScaledVector(T.u, -T.f.dot(T.u)); } T.f.normalize(); T.u.normalize(); T.x.crossVectors(T.u, T.f).normalize(); T.u.crossVectors(T.f, T.x);
      const yw = Math.atan2(T.f.x, T.f.z), tr = P.cut ? 0 : Math.max(-3, Math.min(3, ccsWrapA(yw - (P.yw ?? yw)) / Math.max(dt, .004))); P.yw = yw; P.turn += (-tr - P.turn) * (1 - Math.exp(-dt * 6)); P.lean += (Math.max(-.5, Math.min(.5, P.turn * .34)) - P.lean) * (1 - Math.exp(-dt * 6));
      T.u.addScaledVector(T.x, P.lean * .55).normalize(); T.x.crossVectors(T.u, T.f).normalize(); T.m.makeBasis(T.x, T.u, T.f); T.q.setFromRotationMatrix(T.m); if (P.cut) P.quat.copy(T.q); else P.quat.slerp(T.q, 1 - Math.exp(-dt * (P.air ? 6 : 12))); T.q2.copy(P.quat); if (P.spin) T.q2.multiply(T.w4.setFromAxisAngle(T.y, P.spin)); P.cut = 0;
      T.u.set(0, 1, 0).applyQuaternion(P.quat); P.bd.position.set(P.p.x - r.p.x, P.p.y, P.p.z - r.p.z).addScaledVector(T.u, .085); P.bd.quaternion.copy(T.q2); P.sp = Math.hypot(P.v.x, P.vl); P.cheer = Math.max(0, P.cheer - dt);
      const see = near < 190; P.g.visible = P.bd.visible = see; if (see && near < 90) wvPose(P, dt, l > 30); P.g.position.copy(P.bd.position); P.g.quaternion.copy(P.bd.quaternion);
      T.f.set(0, 0, 1).applyQuaternion(P.quat); if (near < 80) { if (!P.air && l < 30) { const cut = Math.min(1.4, Math.abs(P.turn) * .5); P.em = (P.em ?? 0) + (12 + 60 * cut) * dt; T.x.set(1, 0, 0).applyQuaternion(P.quat); const sd = Math.sign(P.turn) || 1; for (; P.em > 1; P.em--) bayDrop(A, T.w.set(dx, P.p.y + .05, dz).addScaledVector(T.f, -.8).addScaledVector(T.x, sd * .14), T.x.x * sd * (1 + 3 * cut * Math.random()) + P.v.x * .2, 1 + 3.6 * cut * Math.random(), T.x.z * sd * (1 + 3 * cut) + (SEA.C + P.vl) * .2, .4 + .6 * Math.random(), .28 + .8 * cut * Math.random()); } } seaWake(A, dt, T.f, P.wk, { p: P.p, dead: 0, g: !P.air, turn: P.turn, sp: P.sp });
      // ป้ายคำพูดลอยเหนือหัว
      P.sayT -= dt0; const on = P.sayT > 0 && near < 75; if (on) { T.w.set(0, P.who.h + .45, 0).applyQuaternion(P.g.quaternion).add(P.g.position).project(A.cam); const ok = T.w.z < 1 && Math.abs(T.w.x) < 1 && Math.abs(T.w.y) < .95; P.el.hidden = !ok; if (ok) { const wd = A.wrap.clientWidth || innerWidth, hw = P.el.offsetWidth / 2 + 8, px = (T.w.x * .5 + .5) * wd, qx = Math.max(hw, Math.min(wd - hw, px)); P.el.style.left = qx.toFixed(1) + "px"; P.el.style.setProperty("--t", Math.max(-hw + 22, Math.min(hw - 22, px - qx)).toFixed(1) + "px"); P.el.style.top = (50 - T.w.y * 50).toFixed(2) + "%"; } } else P.el.hidden = !0;
    }
  }
  function wvPose(P, dt, wait) {   // ยืนตะแคงบนบอร์ด ย่อเข่า กางแขนทรงตัว · เชียร์ = ชูมือ · กลางอากาศ = ย่อจับขอบบอร์ด
    const C = P.C, k = P.who.h / 1.5, G = gyRig(C); C.q += dt; const e = (n, v, s = 6) => (P[n] = (P[n] ?? v) + (v - (P[n] ?? v)) * (1 - Math.exp(-dt * s))), air = e("aA", P.air > .12 ? 1 : 0, 7), ch = e("aC", P.cheer > 0 ? 1 : 0, 7), cr = e("aK", (wait ? .10 : .20) + .13 * P.hop + .14 * (P.air ? 1 : 0) + .05 * Math.min(1.5, Math.abs(P.turn)), 8), ln = P.lean, b = Math.sin(C.q * 2.1 + P.k), y0 = G.hy * (1 - cr), mix = (a, b2, w) => a.map((v, i) => v + (b2[i] - v) * w), gr = P.tr ? 0 : air;
    P.g.position.set(0, 0, 0); P.g.quaternion.identity(); P.g.updateMatrixWorld(!0); const L = [.58 * k, (.80 + .05 * b + .12 * ln) * k - cr * .25, .05 * k], R9 = [-.58 * k, (.88 - .05 * b - .12 * ln) * k - cr * .25, -.02 * k]; const Rh = mix(mix(R9, [-.10 * k, .16, .30], gr), [-.30 * k, (1.42 + .05 * Math.sin(C.q * 11)) * k - cr * .2, .06], ch * (1 - gr)), Lh = mix(L, [.40 * k, 1.12 * k, .02], ch * .35 + gr * .8);
    bkAt({ y: 0 }, () => gyPose(C, dt, { hip: [.06 + .02 * b, y0, -.05 - .10 * cr], pitch: .12 + .55 * cr + .25 * gr, look: [.95 - .2 * ch, -.10 - .3 * cr], br: 2, fL: [.24 * k, G.Left.a.y, .02, 0], fR: [-.24 * k, G.Right.a.y, .02, 0], R: gyV(...Rh), L: gyV(...Lh), aR: gyV(0, 0, 1), aL: gyV(0, 0, 1), nR: gyV(0, -1, 0), nL: gyV(0, -1, 0), gR: .12 + .7 * gr, gL: .12, pR: gyV(-.5, -.7, -.5), pL: gyV(.5, -.7, -.5) }));
  }
