  // ===== v204: ชีวิตประจำวันของเพื่อนหมา (ตัวเล็ก) — ในบ้านเล่นของเล่นเอง · เดินไปกินข้าว/ดื่มน้ำที่ชาม ·
  //   ปวดอึ → ไปอึบนแผ่นรองซับมุมบ้าน (ผู้เล่นเก็บได้) · เดินมาอ้อนน้อง · ตัวที่เดินตามก็เข้าบ้านด้วย/อึข้างทางได้
  //   + เมนูสั่งเพื่อน (วิ่งเล่น · เดินตาม · เฝ้าบ้าน) =====
  var ccsPad = null;
  function ccsCompNeeds(t, i) {
    let nd = (t.nd ??= { potty: Math.random() * 45, food: 55 + Math.random() * 40, water: 50 + Math.random() * 45 });
    ((nd.potty = Math.min(100, nd.potty + i * 0.32)), (nd.food = Math.max(0, nd.food - i * 0.11 * (t.rig.chowMood?.food??1))), (nd.water = Math.max(0, nd.water - i * 0.16)));
    return nd;
  }
  // แผ่นรองซับขับถ่ายมุมบ้าน (มุมซ้ายล่าง ห่างเบาะ/ชาม/ประตู)
  function ccsPadGet() {
    if (typeof Rn == "undefined" || !Rn) return null;
    if (ccsPad && ccsPad.home === Rn) return ccsPad;
    let B = Rn.bounds,
      p = new H(B.x0 + 2.1, 0, B.z1 - 1.6);
    for (let q = 0; q < 12 && ri(p, 0.45); q++) p.x += 0.35;
    let g = new J(),
      tx = ccsCvTex(256, 200, (c) => {
        ((c.fillStyle = "#ffffff"), c.fillRect(0, 0, 256, 200), (c.fillStyle = "#cfe9f7"), c.fillRect(10, 10, 236, 180));
        c.strokeStyle = "rgba(255,255,255,.9)";
        c.lineWidth = 3;
        for (let k = -200; k < 256; k += 22) (c.beginPath(), c.moveTo(k, 10), c.lineTo(k + 180, 190), c.stroke());
        ((c.strokeStyle = "#4da9d7"), (c.lineWidth = 8), c.strokeRect(14, 14, 228, 172));
        ccsPawDraw(c, 128, 100, 70, "rgba(77,169,215,.55)");
      }),
      m = new R(new Te(0.95, 0.75), new X({ map: tx, roughness: 0.9 }));
    ((m.rotation.x = -Math.PI / 2), (m.position.y = 0.012), (m.receiveShadow = !0), g.add(m));
    let piles = new J();
    (g.add(piles), g.position.copy(p), (g.rotation.y = 0.15), K.add(g));
    ccsPad = { home: Rn, g, piles, p };
    ccsPadPiles();
    return ccsPad;
  }
  function ccsPadPiles() {
    let P = ccsPad;
    if (!P) return;
    for (let c of [...P.piles.children]) P.piles.remove(c);
    let n = Math.min(6, z.padN ?? 0);
    for (let k = 0; k < n; k++) {
      let o = l3();
      (o.scale.setScalar(0.42 + (k % 3) * 0.05), o.position.set(Math.cos(k * 2.4) * 0.18 * Math.sqrt(k + 0.5), 0.01, Math.sin(k * 2.4) * 0.14 * Math.sqrt(k + 0.5)), (o.rotation.y = k * 1.3), P.piles.add(o));
    }
  }
  function ccsPadAction(d) {
    if (!ccsAtHome?.() || !(z.padN > 0)) return null;
    let P = ccsPadGet();
    if (!P || Math.hypot(d.pos.x - P.p.x, d.pos.z - P.p.z) > 1.3) return null;
    return [`🧻 เก็บอึของเพื่อนบนแผ่นรองซับ (${z.padN} ก้อน)`, () => {
      let n = z.padN;
      ((z.padN = 0), ccsPadPiles(), (z.money += n * 5), (j.score += n * 2), ke("coin"), rt(`🧻 สะอาดแล้ว! +${n * 5}💰`, P.p.clone().setY(1.2), "cool"), Ei(), _t(z));
    }];
  }
  // เดินไปหาเป้าหมาย (ชนของ → ยกเลิก) · คืนระยะที่เหลือ
  function ccsCompWalk(t, tg, i, sp = 1.7) {   // v214: เดินตามเส้นทางอ้อมของ + หลบสิ่งกีดขวางเอง
    return ccsPathWalk(t, tg, sp*(t.rig.chowMood?.pace??1), i);
  }
  // เลือกกิจกรรมถัดไปของเพื่อนในบ้าน
  function ccsCompPick(t, n) {
    let nd = t.nd, d = Le[0], P = ccsPadGet(), toys = (ccsHomeToys ?? []).filter((q) => q.w && !q.busy);
    if (nd.potty > 78 && P) return { k: "potty", tg: P.p.clone().add(new H((Math.random() - 0.5) * 0.3, 0, (Math.random() - 0.5) * 0.2)) };
    if (nd.water < 35) return { k: "water", tg: Rn.bowls.clone().add(new H(0.45, 0, 0.62)), face: Rn.bowls.clone().add(new H(0.45, 0, 0)) };
    if (nd.food < 35) return { k: "food", tg: Rn.bowls.clone().add(new H(-0.45, 0, 0.62)), face: Rn.bowls.clone().add(new H(-0.45, 0, 0)) };
    let r = Math.random();
    const mood=t.rig.chowMood;
    if(mood&&r>1-mood.nap)return {k:"nap",tg:t.pos.clone(),dur:mood.rest};
    if (r < (mood?.toy??.34) && toys.length) {
      let y = toys[Math.floor(Math.random() * toys.length)];
      if (y.rad === void 0) {   // v205: ขนาด/รูปทรงของเล่น (ทรงกลม = ดุนให้กลิ้ง)
        let s2 = new mt().setFromObject(y.w).getSize(new H());
        ((y.rad = Math.max(s2.x, s2.z) / 2), (y.ball = Math.min(s2.x, s2.y, s2.z) / Math.max(s2.x, s2.y, s2.z, 1e-4) > 0.68 || /ball|บอล|tennis/i.test((y.k ?? "") + (y.l ?? ""))));
      }
      return { k: "toy", y, tg: y.w.position.clone().setY(0), n: 2 + Math.floor(Math.random() * 3) };
    }
    if (r < (mood?.greet??.5) && d && !j.sleeping) return { k: "greet", tg: d.pos.clone() };
    if (r < (mood?mood.greet+.08:.58)) return { k: "water", tg: Rn.bowls.clone().add(new H(0.45, 0, 0.62)), face: Rn.bowls.clone().add(new H(0.45, 0, 0)) };
    return null;
  }
  // คืน true = กิจกรรมคุมตำแหน่ง/ท่าแล้วในเฟรมนี้
  function ccsCompLife(t, n, i) {
    let nd = ccsCompNeeds(t, i), a = t.act, d = Le[0];
    if (!a) {
      if (j.sleeping || (t.ac = (t.ac ?? 2 + Math.random() * 4) - i) > 0) return !1;
      t.ac = 5 + Math.random() * 8;
      a = t.act = ccsCompPick(t, n);
      if (!a) return !1;
      ((a.ph = "go"), (a.t = 0), a.y && (a.y.busy = t));
    }
    a.t += i;
    let fin = (msg) => {
      (a.y && (a.y.busy = null), (t.act = null), (t.spd = 0), msg && rt(msg, t.pos.clone().setY(1.1), "cool"));
      return !0;
    };
    if (a.ph === "go") {
      a.k === "greet" && a.tg.copy(d.pos);
      a.k === "toy" && a.tg.copy(a.y.w.position).setY(0);   // ตามลูกบอลที่ยังกลิ้งอยู่
      let csc = (t.rig.root.scale.x || 0.5) / 0.8,
        stop = a.k === "greet" ? 1.05 : a.k === "toy" ? (a.y.rad ?? 0.12) + 0.3 * csc : 0.12,   // v205: หยุดห่างพอดีปาก (หัวไม่จมในของเล่น)
        L = ccsCompWalk(t, a.tg, i, a.k === "greet" ? 2.4 : 1.7);
      if ((t.blk ?? 0) > 1.2 || a.t > 14) return ((t.blk = 0), fin());
      if (L <= stop) {
        ((a.ph = "do"), (a.t = 0), (t.spd = 0));
        let fc = a.face ?? (a.k === "toy" ? a.y.w.position : a.k === "greet" ? d.pos : null);
        fc && (t.dir = Math.atan2(fc.x - t.pos.x, fc.z - t.pos.z));
        if (a.k === "potty") (ccsCompPose(t.rig, "search", 1.1), (a.dur = 3.2));
        else if (a.k === "water") (ccsCompPose(t.rig, "drink", 3.2), (a.dur = 3.2), ke("water"));
        else if (a.k === "food") (ccsCompPose(t.rig, "eat", 3.4), (a.dur = 3.4));
        else if (a.k === "toy" && a.y.ball) (ccsCompPose(t.rig, Math.random() < 0.5 ? "bow" : "search", 0.7), (a.dur = 0.55));   // ลูกบอล: เอาจมูกดุน/ตะปบให้กลิ้งแล้ววิ่งไล่
        else if (a.k === "toy") (ccsCompPose(t.rig, "chewtoy", 2.6), (a.dur = 2.6), (a.n = 1 + Math.floor(Math.random() * 2)), ke("pop"));
        else if(a.k==="nap")ccsCompPose(t.rig,Math.random()<.5?"chin":"sleep",a.dur);
        else if (a.k === "greet") (ccsCompPose(t.rig, t.rig.chowMood?.hello??(Math.random() < 0.5 ? "bow" : "happy"), 2), (a.dur = 2), rt("💕", t.pos.clone().setY(1.05), "cool"), ccsDogSay?.("happy"));
      }
    } else if (a.ph === "do") {
      if (a.k === "potty" && !a.sq && a.t > 1.1) ((a.sq = 1), ccsCompPose(t.rig, "potty", 2.1));
      if (a.k === "water" && (a.ft = (a.ft ?? 0) - i) < 0 && typeof ccsWEmit == "function") ((a.ft = 0.55), ccsWEmit(2, a.face.x, 0.12, a.face.z, 0, 0, 0, 0.5, 0.08, 0, 0, 0.6, 1));
      if (a.k === "food" && (a.ft = (a.ft ?? 0) - i) < 0) ((a.ft = 0.6), ccsDogSay?.("chomp"), ccsCrumbsAt?.(a.face, { src: new J() }, 2));
      if (a.k === "toy" && a.y.ball) {
        if (a.t > a.dur) {
          if (a.n-- > 0) {
            let yw = (t.dir ?? 0) + (Math.random() - 0.5) * 0.7, sp = 1.3 + Math.random() * 1.1;
            (ccsRollAdd(a.y.w, Math.sin(yw) * sp, Math.cos(yw) * sp), ke("pop"), ccsCompPose(t.rig, "happy", 0.6), (a.ph = "go"), (a.t = 0));
          } else return (fin("🐾"), !0);
        }
        return ((t.rig.root.position.set(t.pos.x, 0, t.pos.z)), Qi(t.rig, i, 0, t.dir), !0);
      }
      if (a.k === "toy") {
        let w = a.y.w, q = a.t;
        if (a.fly) {
          // โยนของเล่นลอยไปแล้ววิ่งตามไปเก็บ
          let f = Math.min(1, (a.t - a.fly.t0) / 0.6);
          (w.position.lerpVectors(a.fly.a, a.fly.b, f), (w.position.y = a.y.y + Math.sin(f * Math.PI) * 0.55), (w.rotation.x += i * 12));
          if (f >= 1) ((w.rotation.x = 0), (w.position.y = a.y.y), (a.fly = null), (a.ph = "go"), (a.t = 0), (a.tg = w.position.clone().setY(0)), (a.y.x = w.position.x), (a.y.z = w.position.z), ccsHomeToySave?.(a.y));
          return ((t.rig.root.position.set(t.pos.x, 0, t.pos.z)), Qi(t.rig, i, 0, t.dir), !0);
        }
        ((w.rotation.z = Math.sin(q * 9) * 0.35), (w.position.y = a.y.y + Math.abs(Math.sin(q * 6)) * 0.03));
        if (a.t > a.dur && a.n-- > 0) {
          // สะบัดโยนไปข้างหน้า 1–1.6 ม. (ไม่ชนผนัง/ของ)
          let yw = t.dir ?? 0, L = 1 + Math.random() * 0.6, b = new H(w.position.x + Math.sin(yw + (Math.random() - 0.5)) * L, 0, w.position.z + Math.cos(yw + (Math.random() - 0.5)) * L);
          if (!ri(b, 0.3)) return ((a.fly = { t0: a.t, a: w.position.clone(), b: b.setY(a.y.y) }), ccsCompPose(t.rig, "happy", 0.8), ke("pop"), (t.rig.root.position.set(t.pos.x, 0, t.pos.z)), Qi(t.rig, i, 0, t.dir), !0);
          a.t = 0;
        }
      }
      if (a.t > (a.dur ?? 2)) {
        if (a.k === "potty") ((nd.potty = 0), (z.padN = Math.min(6, (z.padN ?? 0) + 1)), ccsPadPiles(), ke("pop"), _t(z), De(`💩 ${t.sale?.name ?? "เพื่อน"} อึบนแผ่นรองซับเป็นที่เป็นทาง เก่งมาก! (เดินไปกดเก็บได้)`, 2600));
        if (a.k === "water") nd.water = 100;
        if (a.k === "food") nd.food = 100;
        a.k === "toy" && ((a.y.w.rotation.z = 0), (a.y.w.position.y = a.y.y));
        return fin(a.k === "potty" ? "💩" : a.k === "water" ? "💧" : a.k === "food" ? "😋" : a.k === "toy" ? "🐾" : null);
      }
    }
    (t.rig.root.position.set(t.pos.x, 0, t.pos.z), a.ph === "go" && hT(t.rig, i, t.spd > 0.3, !1, !1), Qi(t.rig, i, t.spd, t.dir));
    return !0;
  }
  // ข้างนอก (เดินตาม): ปวดอึแล้วน้องหยุดเดิน → เพื่อนย่อตัวอึข้างทาง (หายไปเองภายหลัง)
  function ccsCompOutTick(t, n, i) {
    let nd = ccsCompNeeds(t, i), a = t.act;
    t.homeP = null;
    if (a && a.k !== "opotty") (a.y && (a.y.busy = null), (t.act = a = null));
    if (!a) {
      if (nd.potty < 88 || (t.spd ?? 0) > 0.2 || (Le[0].spd ?? 0) > 0.2 || go(t.pos.x, t.pos.z) > 0.05) return !1;
      ((a = t.act = { k: "opotty", t: 0 }), ccsCompPose(t.rig, "search", 1), (t.spd = 0));
    }
    a.t += i;
    a.t > 1 && !a.sq && ((a.sq = 1), ccsCompPose(t.rig, "potty", 2));
    if (a.t > 3) {
      let e = l3();
      (e.scale.setScalar(0.85), e.position.set(t.pos.x - Math.sin(t.dir ?? 0) * 0.45, t.rig.root.position.y, t.pos.z - Math.cos(t.dir ?? 0) * 0.45), K.add(e), Yp.push({ o: e, t: 90 }));
      ((nd.potty = 0), (t.act = null), rt("💩", t.pos.clone().setY(1.1), "cool"), ke("pop"));
      return !1;
    }
    (Qi(t.rig, i, 0, t.dir));
    return !0;
  }
  function ccsHomeToySave(y) {
    let rec = (z.homeToys ?? [])[(ccsHomeToys ?? []).indexOf(y)];   // สองรายการเรียงคู่กัน
    rec && rec.k === y.k && ((rec.x = +y.w.position.x.toFixed(3)), (rec.z = +y.w.position.z.toFixed(3)), _t(z));
  }
  // เมนูสั่งเพื่อน (ปุ่มเหลืองตอนอยู่ใกล้เพื่อน)
  function ccsCompMenu(c) {
    let t = c.t, n = c.n, nm = t.sale?.name ?? "เพื่อน", m = ccsCompMode(n), atHome = ccsAtHome();
    Gi(
      `${t.sale?.icon ?? "🐶"} ${nm}`,
      `<p class="note">ตอนนี้: ${m === "h" ? "🏠 อยู่เฝ้าบ้าน" : "🐾 เดินตามน้อง"} · ความสนิท 💕 ${z.compLove ?? 0}</p>` +
        `<button class="bigbtn" data-cx="play">🐾 ชวน${nm}วิ่งเล่น</button>` +
        (m === "h" ? `<button class="bigbtn" data-cx="f">🐾 ตามมาเดินเล่นด้วยกัน</button>` : `<button class="bigbtn" data-cx="h">🏠 ${atHome ? "อยู่เฝ้าบ้านนะ" : "กลับไปเฝ้าบ้าน"}</button>`) +
        `<button class="bigbtn" data-cx="pet">✋ ลูบหัว${nm}</button>`,
    );
    document.querySelectorAll("[data-cx]").forEach((b) =>
      b.addEventListener("click", () => {
        let k = b.dataset.cx;
        qs();
        k === "play" ? ccsCompPlay(c) : k === "pet" ? ccsPatStart(c) : ccsCompSet(n, k);
      }),
    );
  }

  // ===== v205: ลูบหัวเพื่อน — น้องเดินเข้าไปหาเพื่อนเอง หันหน้าเข้าหา แล้วยกขาหน้า (จากท่าขอมือ) ลูบหัวเพื่อน =====
  var ccsPat = null;
  // ระยะจากกลางตัวถึงปลายจมูก (แนวราบ) ของหมาตัวนี้ — ใช้วางระยะให้หน้าชนกันพอดี
  var ccsNoseV = null;
  function ccsNoseF(r, def) {
    try {
      let M = r?.M, pm = r?.poseMesh;
      if (!M || !pm || M.noseZ === void 0) return def;
      r.root.updateMatrixWorld(!0);
      let v = (ccsNoseV ??= new H()).set(0, M.noseY ?? 0, M.noseZ);
      pm.localToWorld(v);
      let f = Math.hypot(v.x - r.root.position.x, v.z - r.root.position.z);
      return Number.isFinite(f) && f > 0.05 && f < 2 ? f : def;
    } catch (e) { return def; }
  }
  function ccsPatStart(c) {
    let t = c.t;
    (t.act && (t.act.y && (t.act.y.busy = null), (t.act = null)), (t.ac = 6), (ccsPat = { c, t: 0, ph: "go", gt: 0 }));
  }
  function ccsPatMove(d, s, o) {
    let P = ccsPat;
    if (!P) return null;
    if (Math.hypot(s, o) > 0.15) return ((ccsPat = null), null);   // ผู้เล่นกดเดินเอง → ยกเลิก
    if (P.ph !== "go") return [0, 0];
    let t = P.c.t,
      sc = (d.rig.root.scale.x || 0.8) / 0.8,
      dx = d.pos.x - t.pos.x, dz = d.pos.z - t.pos.z,
      L0 = Math.hypot(dx, dz) || 1,
      want = P.want ?? (P.want = ccsNoseF(d.rig, 0.42 * sc) + ccsNoseF(t.rig, 0.27) - 0.07),   // v214: ห่างพอให้ปลายจมูกชนกันพอดี (เดิม 0.66 ชิดจนหัวจมเข้าหากัน)
      ex = t.pos.x + (dx / L0) * want - d.pos.x,
      ez = t.pos.z + (dz / L0) * want - d.pos.z,
      L = Math.hypot(ex, ez);
    if (L < 0.1 || L0 < want + 0.05) return ((P.ph = "pat"), (P.t = 0), [0, 0]);
    if ((P.gt += 1 / 60) > 7) return ((ccsPat = null), null);
    let k = Math.min(1, 0.3 + L * 0.9), yw = j.yaw ?? 0;
    ((ex /= L), (ez /= L));
    return [(ex * Math.cos(yw) - ez * Math.sin(yw)) * k, -(-ex * Math.sin(yw) - ez * Math.cos(yw)) * k];
  }
  function ccsPatTick(e) {
    let P = ccsPat;
    if (!P || P.ph !== "pat") return;
    let d = Le[0], t = P.c.t;
    if (!d?.rig || !t?.rig?.root.visible) return void (ccsPat = null);
    let yw = Math.atan2(t.pos.x - d.pos.x, t.pos.z - d.pos.z);
    ((d.dir = yw), (d.rig.yaw = yw), (d.spd = 0));
    if (P.want) {   // v214: คงระยะให้ปลายจมูกชนกันพอดี (แรงเดินค้างไม่ให้ไถลเข้าไปชิด)
      let q = Math.hypot(t.pos.x - d.pos.x, t.pos.z - d.pos.z), dd = q - P.want;
      Math.abs(dd) > 0.01 && ((d.pos.x += Math.sin(yw) * dd * Math.min(1, e * 8)), (d.pos.z += Math.cos(yw) * dd * Math.min(1, e * 8)));
    }
    if (!P.t) (ccsCompPose(t.rig, "petted", 2.9), (t.dir = yw + Math.PI), (t.spd = 0), ke("heart"));
    P.t < 2.6 && gp(d.rig) !== "tilt" && ccsActPose("tilt", 2.8 - P.t);   // ยืนยันท่า (เฟรมแรกยังมีแรงเดินค้าง)
    P.t += e;
    (P.ht = (P.ht ?? 0) - e) < 0 && ((P.ht = 0.7), rt("💕", t.pos.clone().setY(1.05), "cool"));
    if (P.t > 2.8) {
      (typeof ccsDailyEv == "function" && ccsDailyEv("pat"), chowBond(t), (z.compLove = (z.compLove ?? 0) + 1), _t(z), (ccsPat = null), ccsDogSay?.("happy"), rt(`😊 ${t.sale?.name ?? "เพื่อน"} ชอบมาก! ความสนิท 💕 ${z.compLove}`, t.pos.clone().setY(1.3), "cool"));
    }
  }
  // ===== v214: AI เดินหลบสิ่งกีดขวางเอง (เพื่อนเดินตาม / ในบ้าน / ไล่จับ) =====
  //   1) มองไปข้างหน้าเป็นพัด ±150° เลือกทางที่ว่างใกล้ทิศที่อยากไปที่สุด (หลบซ้ายหรือขวาแล้วยึดข้างเดิมไว้สักพัก ไม่ส่ายไปมา)
  //   2) ในบ้าน/ในร้าน: วางเส้นทางบนตาราง (BFS) อ้อมเฟอร์นิเจอร์ ไปถึงจุดหมายจริง ไม่เดินชนแล้วค้าง
  //   3) ข้างนอก: ถ้ามองไม่เห็นน้องตรง ๆ (มีของบัง) เดินตามรอยทางที่น้องเพิ่งเดินผ่าน (ทางนั้นเดินได้แน่นอน)
  var ccsFreeV = null;
  function ccsFree(x, z, r = 0.3, out = !1) {
    let v = (ccsFreeV ??= new H()).set(x, 0, z);
    return out ? !ri(v, r, !1, !0) : !ri(v, r);
  }
  function ccsLOS(ax, az, bx, bz, r = 0.3, out = !1, step = 0.3) {
    let L = Math.hypot(bx - ax, bz - az), k = Math.ceil(L / step);
    for (let q = 1; q <= k; q++) if (!ccsFree(ax + ((bx - ax) * q) / k, az + ((bz - az) * q) / k, r, out)) return !1;
    return !0;
  }
  function ccsSteerMove(t, ux, uz, sp, i, r = 0.3, out = !1, allowed = null) {
    let st = sp * i;
    if (!(st > 1e-5)) return !0;
    let p = t.pos, a0 = Math.atan2(ux, uz), side = t.stSide ?? (Math.random() < 0.5 ? 1 : -1), look = Math.max(0.42, st * 3);
    (t.stT = (t.stT ?? 0) - i) < 0 && (t.stSide = void 0);
    let here = ccsFree(p.x, p.z, r, out), OF = [0, 0.35, 0.7, 1.05, 1.4, 1.8, 2.2, 2.6],
      ok = (a, pass) => {
        let x = p.x + Math.sin(a) * st, zq = p.z + Math.cos(a) * st;
        if (allowed && !allowed(x,zq)) return !1;
        if (here && !ccsFree(x, zq, r, out)) return !1;
        return pass || ccsFree(p.x + Math.sin(a) * look, p.z + Math.cos(a) * look, r, out);
      };
    for (let pass = 0; pass < 2; pass++) {
      // ยึดข้างที่เลี่ยงอยู่ (เดินเลียบกำแพงไปทางเดิมจนพ้น) · ยังไม่มีข้าง → เลือกข้างที่ต้องเลี้ยวน้อยกว่า
      let best = null;
      for (let sg of t.stSide ? [side] : [1, -1])
        for (let o of OF) if (ok(a0 + o * sg, pass)) { (!best || o < best[0]) && (best = [o, sg]); break; }
      if (!best && t.stSide) for (let o of OF) if (ok(a0 - o * side, pass)) { best = [o, -side]; break; }
      if (!best) continue;
      let a = a0 + best[0] * best[1];
      ((p.x += Math.sin(a) * st), (p.z += Math.cos(a) * st), (t.stA = a));
      best[0] > 0.01 && ((t.stSide = best[1]), (t.stT = 1.2));
      return !0;
    }
    return !1;
  }
  // ทางหนีตอนไล่จับ: ออกห่างจากฝ่ายไล่ เลี่ยงของขวาง ไม่ออกนอกวงเล่น
  function ccsTagFlee(p, from, ctr, f, key) {
    let base = Math.atan2(p.x - from.x, p.z - from.z), prev = f[key], best = -1e9, ba = base, R = Se ? 2.4 : 5.5, out = !Se;
    for (let k = 0; k < 17; k++) {
      let a = base + ((k - 8) / 8) * 2.3, ux = Math.sin(a), uz = Math.cos(a), sc = Math.cos(a - base);
      ccsFree(p.x + ux * 0.7, p.z + uz * 0.7, 0.3, out) ? ccsFree(p.x + ux * 1.5, p.z + uz * 1.5, 0.3, out) || (sc -= 2) : (sc -= 6);
      let dc = Math.hypot(p.x + ux * 1.2 - ctr.x, p.z + uz * 1.2 - ctr.z);
      dc > R && (sc -= (dc - R) * 1.3);
      prev !== void 0 && (sc += Math.cos(a - prev) * 0.7);
      sc > best && ((best = sc), (ba = a));
    }
    return (f[key] = ba);
  }
  function ccsTagMove(n, s, o) {
    if (typeof Pr == "undefined") return null;
    let t = Pr.find((q) => q.fun?.k === "tag" && q.rig.root.visible);
    if (!t) return null;
    let f = t.fun;
    if (Math.hypot(s, o) > 0.15) return ((t.fun = null), rt("🐾 เลิกเล่นไล่จับ", n.pos.clone().setY(1.4), "cool"), null);   // ผู้เล่นกดเดินเอง → เลิกเล่น
    if (f.hold > 0 && f.it === "d") return [0, 0];   // น้องเป็นฝ่ายไล่ → รอให้เพื่อนหนีก่อนแป๊บหนึ่ง
    let dx, dz, k;
    if (f.it === "d") {   // น้องไล่ · ใกล้ถึงตัวค่อยชะลอ · มีของขวาง → เลี้ยวหาทางว่างที่ใกล้ทิศเพื่อนที่สุด
      ((dx = t.pos.x - n.pos.x), (dz = t.pos.z - n.pos.z), (k = Math.max(0, Math.min(1, (Math.hypot(dx, dz) - 0.5) * 4))));
      let a0 = Math.atan2(dx, dz), out = !Se, sd = f.mSide ?? 1, pick = null;
      for (let o of [0, 0.35, 0.7, 1.05, 1.4, 1.8, 2.3]) {
        for (let sg of o ? [sd, -sd] : [1]) {
          let a = a0 + o * sg;
          if (ccsFree(n.pos.x + Math.sin(a) * 0.45, n.pos.z + Math.cos(a) * 0.45, 0.35, out) && ccsFree(n.pos.x + Math.sin(a) * 0.9, n.pos.z + Math.cos(a) * 0.9, 0.35, out)) { pick = a; o && (f.mSide = sg); break; }
        }
        if (pick !== null) break;
      }
      pick !== null && ((dx = Math.sin(pick)), (dz = Math.cos(pick)));
    }
    else {
      let a = ccsTagFlee(n.pos, t.pos, f.c, f, "dd");
      ((dx = Math.sin(a)), (dz = Math.cos(a)), (k = 0.7));
    }
    let L = Math.hypot(dx, dz) || 1, yw = j.yaw ?? 0;
    ((dx /= L), (dz /= L));
    return [(dx * Math.cos(yw) - dz * Math.sin(yw)) * k, -(-dx * Math.sin(yw) - dz * Math.cos(yw)) * k];
  }
  // ตารางทางเดินในห้อง (สร้างครั้งเดียวต่อห้อง)
  function ccsGrid() {
    if (!Se) return null;
    let B = Se.bounds, key = Se.solids.length + ":" + B.x0 + ":" + B.z0, G = Se.ccsGrid;
    if (G && G.key === key) return G;
    let cs = 0.25, nx = Math.max(1, Math.ceil((B.x1 - B.x0) / cs)), nz = Math.max(1, Math.ceil((B.z1 - B.z0) / cs)), fr = new Uint8Array(nx * nz);
    for (let a = 0; a < nx; a++) for (let b = 0; b < nz; b++) fr[b * nx + a] = ccsFree(B.x0 + (a + 0.5) * cs, B.z0 + (b + 0.5) * cs, 0.3) ? 1 : 0;
    return (Se.ccsGrid = { key, cs, nx, nz, fr, x0: B.x0, z0: B.z0 });
  }
  function ccsGridPath(a, b) {
    let G = ccsGrid();
    return G ? ccsBFS(G, a, b, !1) : null;
  }
  // v214: ข้างนอก — ติดของบังนาน ๆ (เช่นรั้วล้อมระเบียง) → วางเส้นทางบนตารางรอบ ๆ ตัว (ไม่เกิน 44×44 ม.) อ้อมไปหาทางเข้า
  function ccsGridPathW(a, b, mg = 9) {
    let cs = 0.5, x0 = Math.min(a.x, b.x) - mg, z0 = Math.min(a.z, b.z) - mg, x1 = Math.max(a.x, b.x) + mg, z1 = Math.max(a.z, b.z) + mg;
    if (x1 - x0 > 52 || z1 - z0 > 52) return null;
    let nx = Math.ceil((x1 - x0) / cs), nz = Math.ceil((z1 - z0) / cs), fr = new Uint8Array(nx * nz);
    for (let q = 0; q < nx; q++) for (let r = 0; r < nz; r++) fr[r * nx + q] = ccsFree(x0 + (q + 0.5) * cs, z0 + (r + 0.5) * cs, 0.32, !0) ? 1 : 0;
    return ccsBFS({ cs, nx, nz, fr, x0, z0 }, a, b, !0);
  }
  function ccsBFS(G, a, b, out) {
    let { cs, nx, nz, fr, x0, z0 } = G,
      cl = (p) => [Math.max(0, Math.min(nx - 1, Math.floor((p.x - x0) / cs))), Math.max(0, Math.min(nz - 1, Math.floor((p.z - z0) / cs)))],
      near = ([cx, cz]) => {
        if (fr[cz * nx + cx]) return cz * nx + cx;
        for (let r = 1; r < 12; r++) for (let dx = -r; dx <= r; dx++) for (let dz = -r; dz <= r; dz++) {
          if (Math.max(Math.abs(dx), Math.abs(dz)) !== r) continue;
          let x = cx + dx, zq = cz + dz;
          if (x >= 0 && x < nx && zq >= 0 && zq < nz && fr[zq * nx + x]) return zq * nx + x;
        }
        return -1;
      },
      s0 = near(cl(a)), g0 = near(cl(b));
    if (s0 < 0 || g0 < 0) return null;
    let prev = new Int32Array(nx * nz).fill(-1), Q = [s0];
    prev[s0] = s0;
    for (let h = 0; h < Q.length && prev[g0] < 0; h++) {
      let c = Q[h], cx = c % nx, cz = (c / nx) | 0;
      for (let [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) {
        let x = cx + dx, zq = cz + dz;
        if (x < 0 || x >= nx || zq < 0 || zq >= nz) continue;
        let q = zq * nx + x;
        if (prev[q] >= 0 || !fr[q]) continue;
        if (dx && dz && (!fr[cz * nx + x] || !fr[zq * nx + cx])) continue;   // ไม่ตัดมุมโต๊ะ
        ((prev[q] = c), Q.push(q));
      }
    }
    if (prev[g0] < 0) return null;
    let cells = [];
    for (let c = g0; c !== s0; c = prev[c]) cells.push(c);
    cells.reverse();
    let pts = cells.map((c) => new H(x0 + ((c % nx) + 0.5) * cs, 0, z0 + (((c / nx) | 0) + 0.5) * cs));
    ccsFree(b.x, b.z, 0.3, out) && pts.length && pts[pts.length - 1].set(b.x, 0, b.z);
    // ดึงเส้นให้ตรง: ข้ามจุดที่มองเห็นกันได้
    let res = [], cur = a;
    for (let k = 0; k < pts.length; ) {
      let far = k;
      for (let m = Math.min(pts.length - 1, k + 40); m > k; m--) if (ccsLOS(cur.x, cur.z, pts[m].x, pts[m].z, 0.28, out, out ? 0.3 : 0.15)) { far = m; break; }
      (res.push(pts[far]), (cur = pts[far]), (k = far + 1));
    }
    return res;
  }
  // เดินไปจุดหมาย: ในห้องใช้เส้นทาง · ทุกที่หลบของเองด้วยพัดมอง
  function ccsPathWalk(t, tg, sp, i, stopL = 0.06) {
    let dx = tg.x - t.pos.x, dz = tg.z - t.pos.z, L = Math.hypot(dx, dz);
    if (L <= stopL) return ((t.spd = 0), L);
    let w = tg;
    if (Se) {
      ((!t.path || !t.pathTo || Math.hypot(t.pathTo.x - tg.x, t.pathTo.z - tg.z) > 0.3 || (t.blk ?? 0) > 0.5) && ((t.path = ccsGridPath(t.pos, tg)), (t.pathTo = tg.clone()), (t.blk = 0)));
      for (; t.path?.length && Math.hypot(t.path[0].x - t.pos.x, t.path[0].z - t.pos.z) < 0.2 && t.path.length > 1; ) t.path.shift();
      t.path?.length && (w = t.path[0]);
    }
    let wx = w.x - t.pos.x, wz = w.z - t.pos.z, wl = Math.hypot(wx, wz) || 1, s = Math.min(sp, L * 2.4), ox = t.pos.x, oz = t.pos.z;
    ccsSteerMove(t, wx / wl, wz / wl, s, i, 0.3, !Se) ? (t.blk = Math.max(0, (t.blk ?? 0) - i)) : (t.blk = (t.blk ?? 0) + i);
    let mv = Math.hypot(t.pos.x - ox, t.pos.z - oz);
    ((t.spd = mv / Math.max(i, 1e-3)), mv > 1e-4 ? (t.dir = Math.atan2(t.pos.x - ox, t.pos.z - oz)) : (t.dir = Math.atan2(dx, dz)));
    mv < s * i * 0.3 && (t.blk = (t.blk ?? 0) + i);
    return L;
  }
  // ข้างนอก: เป้าหมายที่เดินไปได้จริง (มองเห็นตรง ๆ หรือรอยทางของน้อง)
  function ccsTrailTarget(t, s, n, i) {
    {   // เดินตามเส้นทางอ้อมที่วางไว้ (ถ้ามี)
      let P = t.opath;
      if (P) {
        for (; P.length && Math.hypot(P[0].x - t.pos.x, P[0].z - t.pos.z) < 0.45; ) P.shift();
        if (!P.length || (t.opT = (t.opT ?? 0) + i) > 9 || Math.hypot(P[P.length - 1].x - s.x, P[P.length - 1].z - s.z) > 4) t.opath = null;
        else return P[0];
      }
      // ไม่คืบหน้าเข้าหาเป้า 1.3 วิ (เดินเลียบรั้วไปมา) → วางเส้นทางอ้อม
      let dq = Math.hypot(s.x - t.pos.x, s.z - t.pos.z);
      (t.opCD = (t.opCD ?? 0) - i), t.pgP ??= t.pos.clone();
      dq < (t.pgB ?? 1e9) - 0.35 ? ((t.pgB = dq), (t.pgT = 0), t.pgP.copy(t.pos)) : (t.pgT = (t.pgT ?? 0) + i);
      // v217: วางเส้นทางเฉพาะตอน "ติดจริง" (ตัวเองแทบไม่ได้ขยับ + มองไม่เห็นเป้า) · ไม่ใช่แค่น้องเดินหนีไปเรื่อย ๆ — เดิมคำนวณถี่จนเกมกระตุก
      if (t.pgT > 1.3 && dq > 1.6 && Math.hypot(t.pos.x - t.pgP.x, t.pos.z - t.pgP.z) > 1.4) ((t.pgT = 0), (t.pgB = dq), t.pgP.copy(t.pos));
      if (t.pgT > 1.3 && dq > 1.6 && t.opCD <= 0 && !ccsLOS(t.pos.x, t.pos.z, s.x, s.z, 0.28, !0, 0.4)) {
        ((t.pgT = 0), (t.pgB = dq), (t.opT = 0), (t.opCD = 3.5), t.pgP.copy(t.pos));
        let pth = ccsGridPathW(t.pos, s, (t.opMg = t.opMg === 9 ? 18 : 9));   // หาไม่เจอในวงแคบ → ครั้งถัดไปขยายวง
        if (pth?.length) return (t.opath = pth), pth[0];
      }
    }
    if ((t.trT = (t.trT ?? 0) - i) > 0) return t.trP ?? s;
    t.trT = 0.3;
    if (ccsLOS(t.pos.x, t.pos.z, s.x, s.z, 0.28, !0, 0.35)) return (t.trP = null), s;
    let k0 = Math.min(Vs.length - 1, 4 + n * 4), best = null, bd = 1e9;
    for (let k = Math.max(1, k0 - 3), c = 0; k < Vs.length && c < 14; k += 2, c++) {
      let v = Vs[k];
      if (ccsLOS(t.pos.x, t.pos.z, v.x, v.z, 0.28, !0, 0.35)) return (t.trP = v);
      let d2 = Math.hypot(v.x - t.pos.x, v.z - t.pos.z);
      d2 < bd && ((bd = d2), (best = v));
    }
    return (t.trP = best ?? s);
  }
