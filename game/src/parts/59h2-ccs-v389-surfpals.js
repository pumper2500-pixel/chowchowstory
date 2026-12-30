  // ===== v389: 🏄 เพื่อนชาวเมืองมาโต้คลื่นด้วยในอ่าวคลื่นใหญ่ — สุ่มมารอบละ 2 คน ขี่คลื่นลูกเดียวกับน้อง เลาะหน้าคลื่น เลี้ยว กระโดด ทักทายและเชียร์ =====
  //   ตำแหน่งคิดเทียบกับลูกคลื่น (l = ระยะจากสันคลื่น) แล้วอ่านความสูงจาก seaAt ตัวเดียวกับน้อง เท้าจึงแนบผิวน้ำเสมอ
  const WV_WHO = [
    { n: "พี่คลื่น", h: 1.56, b: 0, look: "Body_12 Ears_12 Male_Emotion_Happy_02 Hairstyle_Male_04 Outwear_50 Shorts_03" },
    { n: "น้องมายด์", h: 1.46, b: 1, look: "Body_10 Ears_10 Female_Emotion_Happy_01 Hairstyle_Female_05 Outwear_45 Shorts_03" },
    { n: "โค้ชบีช", h: 1.60, b: 2, look: "Body_11 Ears_11 Male_Emotion_Happy_01 Hairstyle_Male_09 Outwear_46 Shorts_02" },
    { n: "พี่ไอซ์", h: 1.50, b: 3, look: "Body_09 Ears_09 Female_Emotion_Happy_02 Hairstyle_Female_08 Outwear_02 Shorts_03" },
  ];
  const WV_HI = ["มาแล้วเหรอ รอตั้งนาน ลุยกันเลย!", "คลื่นวันนี้สวยมาก ไปกัน!"], WV_YAY = ["โห สุดยอด!", "เท่มากเลย!", "เอาอีก ๆ!", "ทำได้ไงเนี่ย!"], WV_AW = ["ไม่เป็นไร เอาใหม่!", "ล้มบ่อย ๆ เดี๋ยวก็เก่ง!"], WV_ME = ["วู้ฮู้ว!", "เห็นไหม ๆ!", "ลงสวย!"], WV_CH = ["ลมกำลังดีเลย", "ลูกนี้ยาวจัง", "เกาะหน้าคลื่นไว้นะ", "เดี๋ยวไปกินน้ำมะพร้าวกัน", "ทะเลวันนี้ใสมาก"];
  // ท่าผาดโผน: fl รอบตีลังกา (+ หน้า − หลัง) · sp รอบหมุน · gr จับขอบบอร์ด · v แรงส่ง
  const WV_TK = [{ n: "ตีลังกาหลัง", fl: -1, sp: 0, v: 9.6 }, { n: "ตีลังกาหน้า", fl: 1, sp: 0, v: 9.8 }, { n: "หมุน 360 จับกระดาน", fl: 0, sp: 1, gr: 1, v: 8.8 }, { n: "หมุน 720", fl: 0, sp: 2, v: 10.4 }, { n: "ตีลังกาหลังจับกระดาน", fl: -1, sp: 0, gr: 1, v: 9.8 }, { n: "ตีลังกาสองรอบ", fl: -2, sp: 0, gr: 1, v: 12 }, { n: "ตีลังกาบิดตัว", fl: -1, sp: 1, v: 11 }];
  function wvBoard(kind) {
    const P = [["#ffffff", "#ff6b57", "#ffd15a"], ["#ffe3ee", "#f2679a", "#7fd3e0"], ["#fff0c9", "#2f9d8f", "#f39a3c"], ["#dff3ff", "#4b7fe0", "#ffffff"]][kind], g = new J();
    const tx = ccsArcTex(256, 1024, (q, w, h) => { q.fillStyle = P[0]; q.fillRect(0, 0, w, h); q.fillStyle = P[1]; q.beginPath(); q.moveTo(0, h * .62); q.bezierCurveTo(w * .3, h * .52, w * .6, h * .74, w, h * .60); q.lineTo(w, h); q.lineTo(0, h); q.fill(); q.fillStyle = P[2]; q.beginPath(); q.moveTo(0, h * .58); q.bezierCurveTo(w * .3, h * .48, w * .6, h * .70, w, h * .56); q.lineTo(w, h * .60); q.bezierCurveTo(w * .6, h * .74, w * .3, h * .52, 0, h * .62); q.fill(); q.beginPath(); q.arc(w / 2, h * .22, w * .17, 0, 7); q.fill(); q.fillStyle = "#5a4632"; q.fillRect(w * .494, 0, w * .012, h); });
    const geo = new we(1, 40, 40), p = geo.attributes.position, uv = geo.attributes.uv; for (let i = 0; i < p.count; i++) { const a = p.getZ(i), x = p.getX(i) * .285 * (1 - .10 * a), v = p.getY(i); p.setXYZ(i, x, (Math.sign(v) * Math.pow(Math.abs(v), .2) - 1) * .036 + .15 * Math.pow(Math.max(0, a - .5) / .5, 2), a * 1.10); uv.setXY(i, x / .6 + .5, (1 + a) / 2); } geo.computeVertexNormals();
    g.add(new R(geo, new X({ map: tx, roughness: .36 }))); const fm = new X({ color: 0x1d3f52, roughness: .5 }); for (const x of [-.13, 0, .13]) { const f = new R(new we(1, 10, 8), fm); f.scale.set(.012, .13, .10); f.position.set(x, -.11, x ? -.76 : -.92); f.rotation.x = .5; g.add(f); } return g;
  }
  // ตัวละครไม่มีจุดผิวตรงข้อพับหลังเข่าและข้อศอก (ผิวส้นเท้าต่อตรงถึงก้น) ย่อเข่าลึกแล้วผิวจึงขึงเป็นแผ่น → ตัดเพิ่มแนวข้อพับให้งอตามกระดูกจริง
  const wvKn = new Map();
  function wvJoint(rig) {
    rig.root.traverse((m) => { if (!m.isSkinnedMesh || !/^Body_/.test(m.name) && !/^Body_/.test(m.parent?.name ?? "")) return; const g0 = m.geometry; let g = wvKn.get(g0.uuid); if (!g) { g = wvCut(g0, m.skeleton.bones); wvKn.set(g0.uuid, g); wvKn.set(g.uuid, g); } m.geometry = g; });
  }
  function wvCut(g0, bones) {
    const at = g0.attributes, ks = Object.keys(at), V = []; for (let i = 0; i < at.position.count; i++) { const o = {}; for (const k of ks) { const a = at[k], v = []; for (let c = 0; c < a.itemSize; c++) v.push(a.getComponent(i, c)); o[k] = v; } V.push(o); }
    const id = (n) => bones.findIndex((b) => b.name === n), ix = g0.index ? Array.from(g0.index.array) : V.map((_, i) => i), sum = (v, re) => { let w = 0; for (let c = 0; c < 4; c++) re.test(bones[v.skinIndex[c]]?.name ?? "") && (w += v.skinWeight[c]); return w; }; let T = []; for (let i = 0; i < ix.length; i += 3) T.push([ix[i], ix[i + 1], ix[i + 2]]);
    // ตัดทีละเส้นขอบ (ไม่ใช่ทีละสามเหลี่ยม) รอยต่อข้างเคียงจึงแนบกันเสมอ
    const cut = (ax, pos, wt, ok) => {
      const E = new Map(), out = [], mid = (a, b) => {
        const key = a < b ? a + "_" + b : b + "_" + a; let r = E.get(key); if (r !== undefined) return r; const A = V[a], B = V[b], da = A.position[ax] - pos, db = B.position[ax] - pos; r = -1;
        if (da * db < 0 && Math.abs(da) > .012 && Math.abs(db) > .012 && (ok(A, B) || ok(B, A))) { const t = da / (da - db), o = {}; for (const k of ks) o[k] = A[k].map((v, c) => v + (B[k][c] - v) * t); const L = Math.hypot(...o.normal) || 1; o.normal = o.normal.map((v) => v / L); o.skinIndex = [0, 0, 0, 0]; o.skinWeight = [0, 0, 0, 0]; Object.entries(wt(o.position[0] > 0 ? "Left" : "Right")).forEach(([n, v], c) => { o.skinIndex[c] = Math.max(0, id(n)); o.skinWeight[c] = v; }); r = V.push(o) - 1; } E.set(key, r); return r;
      };
      for (const t of T) {
        const m = [mid(t[0], t[1]), mid(t[1], t[2]), mid(t[2], t[0])], n = m.filter((v) => v >= 0).length; if (!n) { out.push(t); continue; }
        if (n === 1) { const q = m.findIndex((v) => v >= 0), [a, b, c] = [t[q], t[(q + 1) % 3], t[(q + 2) % 3]]; out.push([a, m[q], c], [m[q], b, c]); continue; }
        const q = m.findIndex((v) => v < 0), [b, c, a] = [t[q], t[(q + 1) % 3], t[(q + 2) % 3]], mc = m[(q + 1) % 3], mb = m[(q + 2) % 3]; out.push([a, mb, mc], [mb, b, c], [mb, c, mc]);
      } T = out;
    };
    const low = (v) => sum(v, /(Left|Right)Leg$|Foot|Toe/) > .5, top = (v) => sum(v, /UpLeg|Hips|Spine|Arm|Shoulder/) > .5, trunk = (v) => sum(v, /Spine|Arm|Shoulder/) > .5;
    cut(1, -.60, (s) => ({ [s + "UpLeg"]: 1 }), (a, b) => low(a) && top(b)); cut(1, -.72, (s) => ({ [s + "UpLeg"]: .5, [s + "Leg"]: .5 }), (a, b) => low(a) && top(b)); cut(1, -.42, (s) => ({ Hips: .5, [s + "UpLeg"]: .5 }), (a, b) => sum(a, /Leg|Foot/) > .5 && trunk(b));
    for (const sg of [1, -1]) cut(0, sg * .385, (s) => ({ [s + "Arm"]: .5, [s + "ForeArm"]: .5 }), (a, b) => sum(a, /ForeArm|Hand/) > .5 && sum(b, /(Left|Right)Arm$|Shoulder/) > .5);
    const g = g0.clone(); for (const k of ks) { const a = at[k], C = a.array.constructor, A = new C(V.length * a.itemSize), b = new Je(A, a.itemSize, a.normalized); V.forEach((o, i) => o[k].forEach((v, c) => b.setComponent(i, c, v))); g.setAttribute(k, b); } g.setIndex(T.flat()); g.boundingSphere = null; g.boundingBox = null; return g;
  }
  function wvInit(A) {
    A.pals = []; const L = WV_WHO.slice().sort(() => Math.random() - .5).slice(0, 2);
    L.forEach((who, k) => {
      const rig = Zr(who.look.split(" "), who.h); rig.person.set("idle", 0); rig.person.mixer.update(.4); const B = ccsBandFind(rig), K1 = {}; for (const n of ["LeftArm", "LeftForeArm", "RightArm", "RightForeArm", "LeftUpLeg", "LeftLeg", "RightUpLeg", "RightLeg", "Head", "Neck", "Spine1"]) B[n] && (K1[n] = B[n].quaternion.clone()); ccsHeadK(rig, K1);
      const C = { rig, K1, x: 0, z: 0, yaw: -Math.PI / 2, q: k * 3, h: who.h }; rig.root.traverse((o) => { if (o.isBone && o.name === "Hips") { C.hb = o; C.h0 = o.position.clone(); } if (o.isMesh) { o.castShadow = o.receiveShadow = !1; o.frustumCulled = !1; } }); rig.root.userData.ccsPeople = 1; ccsSafe(wvJoint, rig);
      const g = new J(), bd = wvBoard(who.b); g.add(rig.root); A.scene.add(g, bd); const el = document.createElement("div"); el.className = "wvSay"; el.hidden = !0; A.wrap.append(el);
      A.pals.push({ who, C, g, bd, el, k, wk: seaWakeNew(A, 46), p: new H(), v: new H(), i: null, ph: k * 2.4 + 1, vl: 0, air: 0, spin: 0, fl: 0, jT: 3.5 + k * 3, sayT: 0, cheer: 0, dead: 0, g1: 1, turn: 0, sp: 0, hop: 0, quat: new At(), lean: 0, o: {}, off: k ? 16 : 8 });
    });
  }
  function wvSay(P, txt, s = 2.6) { P.el.textContent = P.who.n + ": " + txt; P.sayT = s; }
  function wvEnd(A) { A.pals = null; }
  function wvPlace(A, P, tx) {   // เข้าประจำหน้าคลื่น
    const W = A.W, zc = W.ct - P.i * SEA.L; P.p.set(tx, 0, zc + seaBend(tx) + 2); P.l = 2; P.vl = 0; P.v.set(W.vx, 0, 0); P.air = 0; P.cut = 1; P.wk.h.length = 0; P.vis = 0;
  }
  function wvTick(A, dt0) {
    if (!A.pals) return; const W = A.W, r = A.r, dt = Math.min(dt0, .05) * (A.slow > 0 ? .45 : 1), pl = r.o ?? {}, T = wvTick.t ??= { f: new H(), u: new H(), x: new H(), m: new Oe(), q: new At(), q2: new At(), y: new H(0, 1, 0), w: new H(), w4: new At(), x1: new H(1, 0, 0) };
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
      vx = Math.max(-25, Math.min(25, vx)); const vx0 = P.v.x; P.v.x += (vx - P.v.x) * (1 - Math.exp(-dt * 1.7)); P.p.x += P.v.x * dt; { const hd = Math.hypot(dx, dz); if (hd < 3.4 && near < 6) P.p.x += (Math.sign(dx) || P.sg) * (3.4 - hd) * Math.min(1, dt * 5); }   // ไม่ซ้อนทับน้อง
      const l = P.p.z - seaBend(P.p.x) - zc; P.l = l;
      const s = seaS(w, P.p.x), a = seaAmp(W, w, P.p.x, zc), top = seaZs(seaTab(s, SEA_RC, 0), a), bot = seaZs(seaTab(s, SEA_RT - 1, 0), a);
      // ขี่ขึ้นลงหน้าคลื่นเป็นตัว S · คลื่นยังมาไม่ถึง = รออยู่กับที่
      let vl; if (P.air) vl = P.vl; else if (l > 30) vl = -SEA.C - (dz > 25 ? 13 : -1.5); else { P.ph += dt * (1.45 + .25 * Math.sin(P.k * 5 + A.clock * .2)); const c = .47 + (P.jT < .9 && Math.sin(P.ph) < 0 ? .46 : .34) * Math.sin(P.ph); vl = Math.max(-10, Math.min(11, (top + (bot - top) * c - l) * 2.6)); } P.vl += (vl - P.vl) * (1 - Math.exp(-dt * 5)); P.p.z += (SEA.C + P.vl) * dt + seaBend(P.p.x) - seaBend(P.p.x - P.v.x * dt);
      const o = seaAt(W, P.p.x, P.p.z, P.o); P.jT -= dt;
      if (!P.air) {
        const y0 = P.p.y; P.p.y = o.y; P.vy = P.cut ? 0 : (o.y - y0) / Math.max(dt, .001); P.hop = Math.max(0, P.hop - dt * 2.2);
        if (P.jT < 0 && !o.back && l < 20 && (l - top) / Math.max(1, bot - top) < .34 && P.vl < -.6 && s > 24 && a > .45) {   // พุ่งถึงยอดคลื่น → ดีดตัวขึ้น
          P.ti = ((P.ti ?? Math.random() * WV_TK.length | 0) + 1 + (Math.random() * 3 | 0)) % WV_TK.length; P.K = WV_TK[P.ti]; P.air = .001; P.u = 0; P.vy = P.K.v + Math.random() * .8; P.vl = 1.4 + Math.random(); P.spin = P.fl = 0; P.jT = 5 + Math.random() * 6; if (near < 80) for (let n = 0; n < 30; n++) bayDrop(A, T.w.set(dx + (Math.random() - .5) * .8, P.p.y, dz + (Math.random() - .5) * .8), P.v.x * .3 + (Math.random() - .5) * 4, 3 + Math.random() * 6, (Math.random() - .5) * 4, .5 + Math.random() * .7, .3 + .4 * Math.random()); }
      } else { P.air += dt; P.vy -= 11 * dt; P.p.y += P.vy * dt; P.lt = (P.vy + Math.sqrt(Math.max(0, P.vy * P.vy + 22 * Math.max(0, P.p.y - o.y)))) / 11; if (P.air > .16) P.u = Math.min(1, P.u + (1 - P.u) * dt / Math.max(dt, P.lt - .22));   // หมุนจบก่อนแตะน้ำเสมอ ไม่ว่าคลื่นจะสูงแค่ไหน
        { const u = P.u * .45 + .55 * P.u * P.u * (3 - 2 * P.u); P.spin = (Math.sign(P.v.x) || 1) * P.K.sp * 6.28319 * u; P.fl = P.K.fl * 6.28319 * u; }
        if (P.p.y <= o.y && P.air > .3) { P.p.y = o.y; P.air = 0; P.hop = 1; P.spin = P.fl = 0; P.cheer = 1.3; if (near < 60 && P.sayT <= 0) wvSay(P, P.K.n + "! " + WV_ME[Math.random() * WV_ME.length | 0], 2.2); const c = (P.l - top) / Math.max(1, bot - top); P.ph = Math.asin(Math.max(-1, Math.min(1, (c - .47) / .34))); if (near < 70) for (let n = 0; n < 34; n++) { const e = Math.random() * 6.283; bayDrop(A, T.w.set(dx + Math.cos(e) * .5, P.p.y + .05, dz + Math.sin(e) * .5), Math.cos(e) * 3 + P.v.x * .3, 2 + Math.random() * 3, Math.sin(e) * 3 + 4, .4 + Math.random() * .6, .3 + Math.random() * .3); } } }
      // ทิศบอร์ด: ตามความเร็วเทียบกับคลื่น แล้วแนบผิวน้ำ
      const fc = l > 30 || o.back ? 0 : seaSm(.012, .09, 1 - o.ny); T.f.set(P.v.x, P.air ? Math.max(-7, Math.min(8, P.vy)) * .5 : 0, P.vl + SEA.C * (1 - Math.max(fc, P.air ? 1 : 0))); if (Math.hypot(T.f.x, T.f.z) < 1.2) T.f.x = P.sg * 1.2;
      if (P.air) T.u.set(0, 1, 0); else T.u.set(o.nx, o.ny, o.nz); T.f.normalize(); T.u.addScaledVector(T.f, -T.u.dot(T.f)); if (!P.air) { T.u.set(o.nx, o.ny, o.nz); T.f.addScaledVector(T.u, -T.f.dot(T.u)); } T.f.normalize(); T.u.normalize(); T.x.crossVectors(T.u, T.f).normalize(); T.u.crossVectors(T.f, T.x);
      const yw = Math.atan2(T.f.x, T.f.z), tr = P.cut ? 0 : Math.max(-3, Math.min(3, ccsWrapA(yw - (P.yw ?? yw)) / Math.max(dt, .004))); P.yw = yw; P.turn += (-tr - P.turn) * (1 - Math.exp(-dt * 6)); P.lean += (Math.max(-.5, Math.min(.5, P.turn * .34)) - P.lean) * (1 - Math.exp(-dt * 6));
      T.u.addScaledVector(T.x, P.lean * .55).normalize(); T.x.crossVectors(T.u, T.f).normalize(); T.m.makeBasis(T.x, T.u, T.f); T.q.setFromRotationMatrix(T.m); if (P.cut) P.quat.copy(T.q); else P.quat.slerp(T.q, 1 - Math.exp(-dt * (P.air ? 6 : 12))); T.q2.copy(P.quat); if (P.spin) T.q2.multiply(T.w4.setFromAxisAngle(T.y, P.spin)); if (P.fl) T.q2.multiply(T.w4.setFromAxisAngle(T.x1, P.fl)); P.cut = 0;
      T.u.set(0, 1, 0).applyQuaternion(P.quat); P.bd.position.set(P.p.x - r.p.x, P.p.y, P.p.z - r.p.z).addScaledVector(T.u, .085); P.bd.quaternion.copy(T.q2); if (P.fl) P.bd.position.addScaledVector(T.u, .42).addScaledVector(T.w.set(0, 1, 0).applyQuaternion(T.q2), -.42);   // ตีลังการอบกลางลำตัว ไม่ใช่รอบบอร์ด
      P.sp = Math.hypot(P.v.x, P.vl); P.cheer = Math.max(0, P.cheer - dt);
      const see = near < 190; P.g.visible = P.bd.visible = see; if (see && near < 90) wvPose(P, dt, l > 30); P.g.position.copy(P.bd.position); P.g.quaternion.copy(P.bd.quaternion);
      T.f.set(0, 0, 1).applyQuaternion(P.quat); if (near < 80) { if (!P.air && l < 30) { const cut = Math.min(1.4, Math.abs(P.turn) * .5); P.em = (P.em ?? 0) + (12 + 60 * cut) * dt; T.x.set(1, 0, 0).applyQuaternion(P.quat); const sd = Math.sign(P.turn) || 1; for (; P.em > 1; P.em--) bayDrop(A, T.w.set(dx, P.p.y + .05, dz).addScaledVector(T.f, -.8).addScaledVector(T.x, sd * .14), T.x.x * sd * (1 + 3 * cut * Math.random()) + P.v.x * .2, 1 + 3.6 * cut * Math.random(), T.x.z * sd * (1 + 3 * cut) + (SEA.C + P.vl) * .2, .4 + .6 * Math.random(), .28 + .8 * cut * Math.random()); } } seaWake(A, dt, T.f, P.wk, { p: P.p, dead: 0, g: !P.air, turn: P.turn, sp: P.sp });
      // ป้ายคำพูดลอยเหนือหัว
      P.sayT -= dt0; const on = P.sayT > 0 && near < 75; if (on) { T.w.set(0, P.who.h + .45, 0).applyQuaternion(P.g.quaternion).add(P.g.position).project(A.cam); const ok = T.w.z < 1 && Math.abs(T.w.x) < 1 && Math.abs(T.w.y) < .95; P.el.hidden = !ok; if (ok) { const wd = A.wrap.clientWidth || innerWidth, hw = P.el.offsetWidth / 2 + 8, px = (T.w.x * .5 + .5) * wd, qx = Math.max(hw, Math.min(wd - hw, px)); P.el.style.left = qx.toFixed(1) + "px"; P.el.style.setProperty("--t", Math.max(-hw + 22, Math.min(hw - 22, px - qx)).toFixed(1) + "px"); P.el.style.top = (50 - T.w.y * 50).toFixed(2) + "%"; } } else P.el.hidden = !0;
    }
  }
  // ท่าตัว: ยืนตะแคงย่อเข่า สะโพกต่ำ เข่าเปิดตามปลายเท้า แขนกางระดับไหล่ข้อศอกผ่อน · กลางอากาศ = จับขอบบอร์ด/เก็บตัว/กางแขน ตามท่าที่เล่น
  function wvPose(P, dt, wait) {
    const C = P.C, k = P.who.h / 1.5, G = gyRig(C), e = (n, v, s = 6) => (P[n] = (P[n] ?? v) + (v - (P[n] ?? v)) * (1 - Math.exp(-dt * s))), up = P.air > .1 && (P.lt ?? 9) > .28 ? 1 : 0, gr = e("aG", up && P.K?.gr ? 1 : 0, 8), tk = e("aT", up && P.K && !P.K.gr ? 1 : 0, 8), ch = e("aC", P.cheer > 0 && !P.air ? 1 : 0, 7), tn = e("aR", Math.max(-1, Math.min(1, P.turn * .55)), 6), cr = e("aK", (wait ? .16 : .25) + .15 * P.hop + (P.air ? (P.K?.gr ? .20 : .10) : 0) + .08 * Math.abs(tn) - .06 * ch, 8), b = Math.sin((C.q += dt) * 2.1 + P.k), mix = (a, q, w) => a.map((v, i) => v + (q[i] - v) * w);
    P.g.position.set(0, 0, 0); P.g.quaternion.identity(); P.g.updateMatrixWorld(!0); const y0 = G.hy * (1 - cr), sh = y0 + .245 * k, w1 = Math.sin(C.q * 11);
    let L = [.56 * k, sh - .03 * k + .02 * b + .10 * tn, .13 * k], R9 = [-.55 * k, sh + .05 * k - .02 * b - .10 * tn, -.01 * k], n1 = [-.05, -1, .15], n2 = [.05, -1, .15];
    R9 = mix(R9, [-.03 * k, .055, .235], gr); L = mix(L, [.38 * k, sh + .20 * k, -.04 * k], gr); R9 = mix(R9, [-.36 * k, sh - .05 * k, .26 * k], tk); L = mix(L, [.36 * k, sh - .03 * k, .26 * k], tk); R9 = mix(R9, [-.45 * k, sh + .25 * k + .02 * w1, .10 * k], ch); L = mix(L, [.44 * k, sh + .02 * k, .12], ch);
    const F9 = [["Left", .215 * k, .50], ["Right", -.235 * k, -.62]], pt9 = .16 + .42 * cr + .30 * gr, hx = .022 + .012 * b + .03 * tn;
    bkAt({ y: 0 }, () => gyPose(C, dt, { hip: [hx, y0, -.045 - .12 * cr], pitch: pt9, tw: .26 - .12 * gr, look: [.72 - .25 * ch, -.12 - .30 * cr], br: 2, fL: [.215 * k, G.Left.a.y, .02, 0], fR: [-.235 * k, G.Right.a.y, .02, 0], R: gyV(...R9), L: gyV(...L), aR: gyV(0, 0, 1), aL: gyV(0, 0, 1), nR: gyV(...n2), nL: gyV(...n1), gR: .12 + .73 * gr, gL: .12, pR: gyV(-.1, -.45, -1), pL: gyV(.1, -.45, -1) }));
    // เข่าเปิดออกตามปลายเท้า แล้ววางฝ่าเท้าให้ราบกับบอร์ด
    const B = ccsBandFind(C.rig), t = wvPose.t ??= { a: new H(), p: new H(), q: new At(), r: new At(), y: new H(0, 1, 0) }, Y = C.yaw, c = Math.cos(Y), s = Math.sin(Y), W = (o, x, y, z1) => o.set(x * c + z1 * s, y, -x * s + z1 * c);
    for (const [sd, x, to] of F9) { const f = B[sd + "Foot"], g = G.f[sd]; ccsBandIK(B[sd + "UpLeg"], B[sd + "Leg"], f, W(t.a, x, G[sd].a.y, .02), W(t.p, Math.sign(x) * .75, .1, 1), 1); B[sd + "Leg"].updateMatrixWorld(!0); f.parent.getWorldQuaternion(t.q).invert(); f.quaternion.copy(t.q).multiply(t.r.setFromAxisAngle(t.y, Y + to)).multiply(g.pq).multiply(g.q); f.updateMatrixWorld(!0); }
  }
