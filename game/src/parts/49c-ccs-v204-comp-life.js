  // ===== v204: ชีวิตประจำวันของเพื่อนหมา (ตัวเล็ก) — ในบ้านเล่นของเล่นเอง · เดินไปกินข้าว/ดื่มน้ำที่ชาม ·
  //   ปวดอึ → ไปอึบนแผ่นรองซับมุมบ้าน (ผู้เล่นเก็บได้) · เดินมาอ้อนน้อง · ตัวที่เดินตามก็เข้าบ้านด้วย/อึข้างทางได้
  //   + เมนูสั่งเพื่อน (วิ่งเล่น · เดินตาม · เฝ้าบ้าน) =====
  var ccsPad = null;
  function ccsCompNeeds(t, i) {
    let nd = (t.nd ??= { potty: Math.random() * 45, food: 55 + Math.random() * 40, water: 50 + Math.random() * 45 });
    ((nd.potty = Math.min(100, nd.potty + i * 0.32)), (nd.food = Math.max(0, nd.food - i * 0.11)), (nd.water = Math.max(0, nd.water - i * 0.16)));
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
  function ccsCompWalk(t, tg, i, sp = 1.7) {
    let dx = tg.x - t.pos.x, dz = tg.z - t.pos.z, L = Math.hypot(dx, dz);
    if (L > 0.06) {
      let s = Math.min(sp, L * 2.4), np = new H(t.pos.x + (dx / L) * s * i, 0, t.pos.z + (dz / L) * s * i);
      if (ri(np, 0.3)) {
        let a = new H(np.x, 0, t.pos.z), b = new H(t.pos.x, 0, np.z);
        ri(a, 0.3) ? (ri(b, 0.3) ? (t.blk = (t.blk ?? 0) + i) : t.pos.copy(b)) : t.pos.copy(a);
      } else ((t.pos.copy(np)), (t.blk = 0));
      ((t.spd = s), (t.dir = Math.atan2(dx, dz)));
    } else t.spd = 0;
    return L;
  }
  // เลือกกิจกรรมถัดไปของเพื่อนในบ้าน
  function ccsCompPick(t, n) {
    let nd = t.nd, d = Le[0], P = ccsPadGet(), toys = (ccsHomeToys ?? []).filter((q) => q.w && !q.busy);
    if (nd.potty > 78 && P) return { k: "potty", tg: P.p.clone().add(new H((Math.random() - 0.5) * 0.3, 0, (Math.random() - 0.5) * 0.2)) };
    if (nd.water < 35) return { k: "water", tg: Rn.bowls.clone().add(new H(0.45, 0, 0.62)), face: Rn.bowls.clone().add(new H(0.45, 0, 0)) };
    if (nd.food < 35) return { k: "food", tg: Rn.bowls.clone().add(new H(-0.45, 0, 0.62)), face: Rn.bowls.clone().add(new H(-0.45, 0, 0)) };
    let r = Math.random();
    if (r < 0.34 && toys.length) {
      let y = toys[Math.floor(Math.random() * toys.length)];
      if (y.rad === void 0) {   // v205: ขนาด/รูปทรงของเล่น (ทรงกลม = ดุนให้กลิ้ง)
        let s2 = new mt().setFromObject(y.w).getSize(new H());
        ((y.rad = Math.max(s2.x, s2.z) / 2), (y.ball = Math.min(s2.x, s2.y, s2.z) / Math.max(s2.x, s2.y, s2.z, 1e-4) > 0.68 || /ball|บอล|tennis/i.test((y.k ?? "") + (y.l ?? ""))));
      }
      return { k: "toy", y, tg: y.w.position.clone().setY(0), n: 2 + Math.floor(Math.random() * 3) };
    }
    if (r < 0.5 && d && !j.sleeping) return { k: "greet", tg: d.pos.clone() };
    if (r < 0.58) return { k: "water", tg: Rn.bowls.clone().add(new H(0.45, 0, 0.62)), face: Rn.bowls.clone().add(new H(0.45, 0, 0)) };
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
        else if (a.k === "greet") (ccsCompPose(t.rig, Math.random() < 0.5 ? "bow" : "happy", 2), (a.dur = 2), rt("💕", t.pos.clone().setY(1.05), "cool"), ccsDogSay?.("happy"));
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
      want = 0.66 * sc,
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
    if (!P.t) (ccsCompPose(t.rig, "petted", 2.9), (t.dir = yw + Math.PI), (t.spd = 0), ke("heart"));
    P.t < 2.6 && gp(d.rig) !== "patpaw" && ccsActPose("patpaw", 2.8 - P.t);   // ยืนยันท่า (เฟรมแรกยังมีแรงเดินค้าง)
    P.t += e;
    (P.ht = (P.ht ?? 0) - e) < 0 && ((P.ht = 0.7), rt("💕", t.pos.clone().setY(1.05), "cool"));
    if (P.t > 2.8) {
      ((z.compLove = (z.compLove ?? 0) + 1), _t(z), (ccsPat = null), ccsDogSay?.("happy"), rt(`😊 ${t.sale?.name ?? "เพื่อน"} ชอบมาก! ความสนิท 💕 ${z.compLove}`, t.pos.clone().setY(1.3), "cool"));
    }
  }
