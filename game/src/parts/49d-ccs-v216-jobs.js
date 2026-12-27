  // ===== v216: งานพิเศษแบบใหม่ — น้องคาบของไปส่งเองจริง ๆ =====
  //   📦 ส่งพัสดุ: คาบกล่องจากร้านหนึ่งไปวางหน้าอีกร้าน · ⏱ ด่วน = มีเวลาจำกัด · 🥚 ของแตกง่าย = ห้ามวิ่ง/กระโดด (กล่องบุบ เงินลด)
  //   🗑️ เก็บขยะ: คาบทีละชิ้นไปทิ้ง "ให้ถูกถัง" ♻️ รีไซเคิล (กระป๋อง/กล่อง) กับ 🟢 ทั่วไป (ซองขนม/แก้ว) · ทิ้งต่อเนื่องได้คอมโบ
  //   ✉️ ส่งจดหมาย: คาบซองจดหมายไปยื่นให้ชาวเมืองที่เดินไปมา · 🔍 ปริศนา = ไม่มีลูกศร ต้องกดดมกลิ่นตามหา
  //   ระดับพนักงาน ⭐ ขึ้นทุก 3 งาน → งานยากขึ้น ค่าจ้างสูงขึ้น · งานแรกของวันมีโบนัส
  var CCS_JOB_RANKS = ["มือใหม่", "ส่งไว", "มือโปร", "ดาวเด่น", "ตำนานแห่งเมือง"],
    CCS_JOB_TAG = { rush: "⏱ ด่วน", fragile: "🥚 ของแตกง่าย", mystery: "🔍 ปริศนา" },
    CCS_LITTER = [
      ["Soda_Can_1", "r", "กระป๋อง"],
      ["Chips_2", "g", "ซองขนม"],
      ["Juice_Box", "r", "กล่องน้ำผลไม้"],
      ["Coffee_Cup_To_Go", "g", "แก้วกาแฟ"],
      ["Soda_Can_2", "r", "กระป๋อง"],
      ["Chips_1", "g", "ซองขนม"],
    ],
    // v337: สีถังตามมาตรฐานไทย (กรมควบคุมมลพิษ) — รีไซเคิล = เหลือง · ทั่วไป = น้ำเงิน (เดิมรีไซเคิลฟ้า ทั่วไปเขียว ซึ่งเขียวคือถังขยะอินทรีย์)
    CCS_BIN = { r: { name: "ถังรีไซเคิล (เหลือง)", icon: "♻️", col: 0xf2c21b, lid: 0xc79a0c }, g: { name: "ถังขยะทั่วไป (น้ำเงิน)", icon: "🔵", col: 0x2563c9, lid: 0x1a4796 } },
    ccsJobOffer = null,
    ccsJobLastT = null;
  function ccsJobRank() {
    return Math.min(5, 1 + Math.floor((z.jobN ?? 0) / 3));
  }
  function ccsJobMul() {
    return 1 + 0.12 * (ccsJobRank() - 1);
  }
  function ccsJobHas() {
    return !!(typeof Ot != "undefined" && Ot && Ot.inMouth);
  }
  function ccsJobOffers() {
    let rk = ccsJobRank(),
      pick = (a) => a[Math.floor(Math.random() * a.length)];
    return {
      deliver: rk >= 3 ? pick(["n", "rush", "fragile"]) : rk >= 2 ? pick(["n", "rush"]) : "n",
      litter: rk >= 2 ? pick(["n", "rush"]) : "n",
      letter: rk >= 2 ? pick(["n", "mystery"]) : "n",
    };
  }
  // ---------- v337: โมเดลใหม่จากไฟล์ (จดหมาย · พัสดุ · ถังรีไซเคิล) ใช้ทั้งในเมนูบอร์ดงานและตอนทำงานจริง ----------
  var CCS_JOB_GLB = {};
  function ccsJobGlbLoad() {
    for (let n of ["letter", "parcel", "recycle"]) {
      if (n in CCS_JOB_GLB) continue;
      CCS_JOB_GLB[n] = null;
      Po(`/farm/job/${n}.glb`).then((g) => {
        // meshopt เก็บพิกัดแบบย่อ (Int16) → คืนเป็น Float32 ก่อน (การอบใส่ปากต้องแปลงพิกัด)
        g.scene.traverse((o) => o.isMesh && typeof ccsWear336Float == "function" && ccsWear336Float(o.geometry));
        CCS_JOB_GLB[n] = g.scene;
      }).catch((e) => (console.warn("job glb", n, e), delete CCS_JOB_GLB[n]));
    }
  }
  setTimeout(() => ccsSafe(ccsJobGlbLoad), 4000);
  // ย่อ/ย้ายจุดกลางให้อยู่กลางกล่อง (โมเดลในไฟล์ฐานอยู่ที่ y = 0)
  function ccsJobFit(n, size, axis = "x", center = !0) {
    let T = CCS_JOB_GLB[n];
    if (!T) return null;
    let s = T.clone(!0), g = new J(), bb = new mt().setFromObject(s), sz = bb.getSize(new H()), c = bb.getCenter(new H()), k = size / sz[axis];
    s.position.set(-c.x * k, center ? -c.y * k : -bb.min.y * k, -c.z * k);
    s.scale.setScalar(k);
    g.add(s);
    g.traverse((o) => o.isMesh && ((o.castShadow = !0), (o.receiveShadow = !0)));
    return g;
  }
  // ---------- โมเดลของที่คาบ ----------
  function ccsJobBox(fragile) {
    let m = ccsJobFit("parcel", 0.36);
    if (m) return m;   // กล่องใหม่มีสติกเกอร์ HANDLE WITH CARE อยู่แล้ว
    let g = new J(),
      b = new R(new ee(0.36, 0.26, 0.28), new X({ color: 0xc8925a, roughness: 0.92 })),
      t = new R(new ee(0.07, 0.265, 0.285), new X({ color: 0xe8d3a8, roughness: 0.6 }));
    (g.add(b), g.add(t));
    if (fragile) {
      let s = new R(new ee(0.13, 0.004, 0.09), new X({ color: 0xe2463f, roughness: 0.5 }));
      ((s.position.y = 0.132), (s.position.x = 0.1), g.add(s));
    }
    return g;
  }
  function ccsJobEnvelope() {
    let T = CCS_JOB_GLB.letter;
    if (T) {   // ซองในไฟล์ตั้งตรง → วางนอนราบ ด้านตราครั่งหงายขึ้น
      let s = T.clone(!0), w = new J();
      s.rotation.x = -Math.PI / 2;
      w.add(s);
      let bb = new mt().setFromObject(w), sz = bb.getSize(new H()), c = bb.getCenter(new H()), k = 0.3 / sz.x, g = new J();
      w.scale.setScalar(k); w.position.set(-c.x * k, -c.y * k, -c.z * k); g.add(w);
      g.traverse((o) => o.isMesh && (o.castShadow = !0));
      return g;
    }
    let g = new J(),
      e = new R(new ee(0.3, 0.014, 0.2), new X({ color: 0xfff4dc, roughness: 0.7 })),
      s = new R(new re(0.032, 0.032, 0.016, 16), new X({ color: 0xd8333a, roughness: 0.4 }));
    ((s.position.y = 0.012), g.add(e), g.add(s));
    return g;
  }
  function ccsJobBin(type, x, zq) {
    let B0 = CCS_BIN[type];
    if (CCS_JOB_GLB.recycle) {   // v337: ถังโลหะจากไฟล์ ย้อมสีตามประเภท · ถังทั่วไปไม่มีตรารีไซเคิลและไม่มีขวด/กระป๋องล้น
      let g = new J(), m = ccsJobFit("recycle", 0.88, "y", !1), tex = ei(`${B0.icon} ${type === "r" ? "รีไซเคิล" : "ทั่วไป"}`, 0xffffff, B0.lid, 256, 96);
      m.traverse((o) => {
        if (!o.isMesh) return;
        let n = (o.material?.name ?? "").toLowerCase();
        if (n === "9db9ce") ((o.material = o.material.clone()), o.material.color.setHex(B0.col), (o.material.metalness = 0.15), (o.material.roughness = 0.45), (o.userData.binBody = 1));
        else if (n === "139463") ((o.material = o.material.clone()), o.material.color.setHex(type === "r" ? 0x139463 : B0.lid));
        else if (type === "g" && ["e96320", "92d8ef", "2485ba", "cb8a4c", "ffffff", "fff1d4", "ffefd2"].includes(n)) o.visible = !1;
      });
      g.add(m);
      if (type === "g") {   // ถังขยะทั่วไป: ฝาปิดสีน้ำเงินที่ขอบถัง · ตัดของรีไซเคิลที่ล้นเหนือขอบออก (ห่วงกระป๋อง/ฝาขวดที่ใช้วัสดุเดียวกับตัวถัง)
        m.updateMatrixWorld(!0);
        let rim = -1, v = new H();
        m.traverse((o) => { if (!o.isMesh || (o.material?.name ?? "").toLowerCase() !== "139463") return; let P = o.geometry.attributes.position; for (let k = 0; k < P.count; k++) rim = Math.max(rim, v.fromBufferAttribute(P, k).applyMatrix4(o.matrixWorld).y); });
        rim < 0 && (rim = 0.62);
        m.traverse((o) => {
          if (!o.isMesh || !o.visible || !o.geometry.index) return;
          let g2 = o.geometry.clone(), P = g2.attributes.position, I = g2.index, keep = [];
          for (let k = 0; k < I.count; k += 3) {
            let lo = 9;
            for (let q = 0; q < 3; q++) lo = Math.min(lo, v.fromBufferAttribute(P, I.getX(k + q)).applyMatrix4(o.matrixWorld).y);
            lo <= rim + 0.004 && keep.push(I.getX(k), I.getX(k + 1), I.getX(k + 2));
          }
          g2.setIndex(keep);
          o.geometry = g2;
        });
        let lid = new R(new re(0.36, 0.36, 0.045, 28), new X({ color: B0.lid, roughness: 0.45 })), kn = new R(new re(0.07, 0.09, 0.05, 16), new X({ color: 0xdfe7f2, roughness: 0.4 }));
        lid.position.y = rim + 0.02; kn.position.y = rim + 0.065; lid.castShadow = kn.castShadow = !0;
        g.add(lid, kn);
      }
      for (let s of [1, -1]) {
        let p = new R(new Te(0.4, 0.15), new be({ map: tex }));
        (p.position.set(0, 0.3, 0.352 * s), s < 0 && (p.rotation.y = Math.PI), g.add(p));
      }
      (g.position.set(x, 0, zq), K.add(g));
      let sol = { x, z: zq, hw: 0.34, hd: 0.34 };
      pt.push(sol);
      return { type, g, sol, p: g.position };
    }
    let B = CCS_BIN[type],
      g = new J(),
      body = new R(new re(0.3, 0.26, 0.78, 20), new X({ color: B.col, roughness: 0.55 })),
      lid = new R(new re(0.34, 0.34, 0.07, 20), new X({ color: B.lid, roughness: 0.5 })),
      tex = ei(`${B.icon} ${type === "r" ? "รีไซเคิล" : "ทั่วไป"}`, 0xffffff, B.lid, 256, 96);
    ((body.position.y = 0.39), (lid.position.y = 0.81), g.add(body), g.add(lid));
    for (let s of [1, -1]) {
      let p = new R(new Te(0.44, 0.165), new be({ map: tex }));
      (p.position.set(0, 0.5, 0.292 * s), s < 0 && (p.rotation.y = Math.PI), g.add(p));
    }
    (g.position.set(x, 0, zq), g.traverse((o) => o.isMesh && ((o.castShadow = !0), (o.receiveShadow = !0))), K.add(g));
    let sol = { x, z: zq, hw: 0.32, hd: 0.32 };
    pt.push(sol);
    return { type, g, sol, p: g.position };
  }
  // ---------- คาบ / คายของในปาก ----------
  function ccsJobMouth(src, size) {
    let r = Le[0]?.rig;
    if (!r?.chowF || typeof ccsBakeMouth != "function" || !r.poseMesh) return !1;
    r.ccsCarryM && ccsCarryDrop(r, !0);
    let g = ccsBakeMouth(r, src, size);
    ((r.ccsCarryM = g), (r.ccsCarryT = 1e9), Ot && (Ot.inMouth = 1));
    return !0;
  }
  function ccsJobMouthOff() {
    let r = Le[0]?.rig;
    (r?.ccsCarryM && ccsCarryDrop(r, !0), Ot && (Ot.inMouth = 0));
  }
  function ccsJobClean() {
    if (!Ot) return;
    for (let o of Ot.items ?? []) K.remove(o.w);
    for (let b of Ot.bins ?? []) {
      K.remove(b.g);
      let k = pt.indexOf(b.sol);
      k >= 0 && pt.splice(k, 1);
    }
    ccsJobMouthOff();
  }
  // ---------- บอร์ดงาน ----------
  function ccsJobBoard() {
    if (Ot) {
      Gi("บอร์ดงานพิเศษ 💼", `<p>งานที่ทำอยู่: <b>${Ot.title}</b>${Ot.v && CCS_JOB_TAG[Ot.v] ? ` · ${CCS_JOB_TAG[Ot.v]}` : ""}</p><button data-job="cancel">ยกเลิกงานนี้</button>`);
    } else {
      let O = (ccsJobOffer ??= ccsJobOffers()),
        rk = ccsJobRank(),
        m = ccsJobMul(),
        n = z.jobN ?? 0,
        tag = (v) => (v !== "n" && CCS_JOB_TAG[v] ? ` <span class="jtag">${CCS_JOB_TAG[v]}</span>` : ""),
        dv = { n: "คาบกล่องจากร้านหนึ่งไปวางหน้าอีกร้าน", rush: "ด่วน! ส่งให้ทันเวลา ได้เงินเพิ่ม", fragile: "ห้ามวิ่ง ห้ามกระโดด ไม่งั้นกล่องบุบ" }[O.deliver],
        lt = O.litter === "rush" ? "แยกขยะให้ถูกถัง ทันเวลาได้โบนัส" : "คาบทีละชิ้น ทิ้งให้ถูกถัง ♻️ / 🟢",
        le = O.letter === "mystery" ? "ไม่มีลูกศร กดดมกลิ่น 👃 ตามหาผู้รับ" : "คาบซองไปยื่นให้ชาวเมือง 3 คน",
        nLit = rk >= 4 ? 8 : rk >= 2 ? 7 : 6;
      ccsSafe(ccsJobGlbLoad);
      ccsBzNext = { list: 1 };   // v336: บอร์ดงานเป็นเมนูเต็มจอ
      Gi(
        "บอร์ดงานพิเศษ 💼",
        `<div class="jobhead"><img class="jbig" src="ui/job_board.webp" alt="💼"><div><b><img class="jrk" src="ui/job_rank.webp" alt="⭐">${"<img class='jrk s' src='ui/job_rank.webp' alt=''>".repeat(Math.max(0, rk - 1))} ระดับ ${CCS_JOB_RANKS[rk - 1]}</b><small><img class="jsm" src="ui/job_form.webp" alt=""> ทำงานสำเร็จ ${n} ครั้ง${rk < 5 ? ` · อีก ${3 - (n % 3)} งานเลื่อนระดับ` : ""}</small>${z.jobDay !== new Date().toDateString() ? `<small><img class="jsm" src="ui/job_bonus.webp" alt=""> งานแรกของวันได้โบนัส +30<img class="jsm" src="ui/job_pay.webp" alt="💰"></small>` : ""}</div></div>
    <div class="row" data-dk="job:deliver"><span class="ic"><img class="shoppic" src="ui/job_deliver.webp" alt=""></span><div><b>ส่งพัสดุ${tag(O.deliver)}</b><small>${dv} · ${Math.round(60 * m * (O.deliver === "n" ? 1 : 1.45))}-${Math.round(100 * m * (O.deliver === "n" ? 1 : 1.45))}💰</small></div><button data-job="deliver">รับงาน</button></div>
    <div class="row" data-dk="job:litter"><span class="ic"><img class="shoppic" src="ui/job_litter.webp" alt=""></span><div><b>เก็บขยะแยกถัง${tag(O.litter)}</b><small>${lt} · ${nLit} ชิ้น · ${Math.round(3 * m)}💰/ชิ้น +คอมโบ +โบนัส ${Math.round((O.litter === "rush" ? 70 : 45) * m)}💰</small></div><button data-job="litter">รับงาน</button></div>
    <div class="row" data-dk="job:letter"><span class="ic"><img class="shoppic" src="ui/job_letter.webp" alt=""></span><div><b>ส่งจดหมาย${tag(O.letter)}</b><small>${le} · ${Math.round(25 * m * (O.letter === "n" ? 1 : 1.4))}💰/คน +โบนัส ${Math.round(25 * m)}💰</small></div><button data-job="letter">รับงาน</button></div>
    <p class="note">ฝึกที่สนามก็ได้ 10💰 ต่อรอบ · ยิ่งระดับสูง งานยิ่งท้าทาย ค่าจ้างยิ่งสูง</p>`,
      );
    }
    document.querySelectorAll("[data-job]").forEach((e) =>
      e.addEventListener("click", () => {
        (ccsJobStart(e.dataset.job), qs());
      }),
    );
  }
  // ---------- เริ่มงาน ----------
  function ccsJobStart(i) {
    if (i === "cancel") {
      (ccsJobClean(), (Ot = null), c1(), De("ยกเลิกงานแล้ว", 1400));
      return;
    }
    if (typeof ccsHold != "undefined" && ccsHold) return void De("🐾 วางของที่คาบอยู่ก่อน แล้วค่อยรับงานนะ", 2200);
    let O = (ccsJobOffer ??= ccsJobOffers()),
      m = ccsJobMul(),
      rk = ccsJobRank();
    ke("pop");
    if (i === "deliver") {
      let a = zn[Math.floor(Math.random() * zn.length)],
        b = zn[Math.floor(Math.random() * zn.length)];
      for (let q = 0; b === a && q < 20; q++) b = zn[Math.floor(Math.random() * zn.length)];
      let d = Math.hypot(a.door.x - b.door.x, a.door.z - b.door.z),
        v = O.deliver;
      Ot = {
        kind: "deliver", v, title: "ส่งพัสดุ", step: 0, t: 0, frag: 100, air: 0,
        reward: Math.round((60 + Math.min(40, d * 0.6)) * m * (v === "n" ? 1 : 1.45)),
        tLimit: v === "rush" ? Math.round(d / 4.2 + 16) : 0,
        to: b,
        stops: [
          { at: () => a.door, label: `รับพัสดุที่${a.def.name}` },
          { at: () => b.door, label: `ส่งที่${b.def.name}` },
        ],
      };
    } else if (i === "litter") {
      let av = CCS_LITTER.filter((q) => ze(q[0])),
        n = rk >= 4 ? 8 : rk >= 2 ? 7 : 6,
        items = [],
        bins = [];
      av.length || (av = [["Bowl", "g", "ขยะ"]]);
      for (let k = 0; k < n; k++) {
        let L = av[k % av.length],
          s = P0();
        Math.abs(s.z) < Mt + 0.5 && (s.z += s.z < 0 ? -(Mt + 2) : Mt + 2);
        let w = je(L[0], 0.35);
        (w.position.copy(s), w.rotation.set(Math.PI / 2, 0, Math.random() * 6), (w.position.y = 0.1), K.add(w));
        items.push({ w, name: L[0], type: L[1], label: L[2], done: 0 });
      }
      // จุดทิ้งขยะ 2 จุด (แต่ละจุดมีถังรีไซเคิลกับถังทั่วไปคู่กัน) วางห่างกันพอสมควร
      let st = [Hr.clone().add(new H(2.6, 0, 1.2))];
      for (let q = 0; q < 30 && st.length < 2; q++) {
        let p = P0();
        Math.abs(p.z) < Mt + 1 || p.distanceTo(st[0]) < 14 || st.push(p);
      }
      st.length < 2 && st.push(P0());
      for (let p of st) {
        let ax = Math.abs(p.z) < Mt + 1 ? 0 : 1;
        (bins.push(ccsJobBin("r", p.x - 0.45 * ax, p.z - 0.45 * (1 - ax))), bins.push(ccsJobBin("g", p.x + 0.45 * ax, p.z + 0.45 * (1 - ax))));
      }
      Ot = {
        kind: "litter", v: O.litter, title: "เก็บขยะแยกถัง", items, bins, carry: null, ok: 0, bad: 0, combo: 0, best: 0, lastT: -99, t: 0,
        tLimit: O.litter === "rush" ? 60 + n * 9 : 0,
        per: Math.round(3 * m),
        reward: Math.round((O.litter === "rush" ? 70 : 45) * m),
        stops: [],
      };
    } else {
      let ppl = [...wi].sort(() => Math.random() - 0.5).slice(0, 3),
        v = O.letter;
      Ot = {
        kind: "letter", v, title: "ส่งจดหมาย", step: 0, t: 0,
        per: Math.round(25 * m * (v === "n" ? 1 : 1.4)),
        reward: Math.round(25 * m),
        stops: ppl.map((t) => ({ at: () => t.pos, who: t, name: es[wi.indexOf(t)]?.name ?? "ชาวเมือง" })),
      };
      Ot.stops.forEach((s) => (s.label = `ยื่นจดหมายให้${s.name}`));
      ccsJobMouth(ccsJobEnvelope(), 0.2);
    }
    ccsJobOffer = null;
    let hint =
      Ot.kind === "deliver"
        ? Ot.v === "fragile" ? "ของแตกง่าย ห้ามวิ่ง ห้ามกระโดดนะ 🥚" : Ot.v === "rush" ? `ด่วน! มีเวลา ${Ot.tLimit} วินาทีหลังคาบกล่อง ⏱` : "ตามลูกศรสีเหลืองไปรับกล่องเลย"
        : Ot.kind === "litter"
          ? "คาบขยะทีละชิ้น ไปทิ้งให้ถูกถัง ♻️ กระป๋อง/กล่อง · 🟢 ซองขนม/แก้ว"
          : Ot.v === "mystery" ? "จดหมายปริศนา! กดดมกลิ่น 👃 แล้วลูกศรจะชี้หาผู้รับ" : "คาบซองจดหมายไปยื่นให้ชาวเมืองตามลูกศร";
    ccsChip7("job");
    (De(`💼 รับงาน "${Ot.title}"${Ot.v && CCS_JOB_TAG[Ot.v] ? ` ${CCS_JOB_TAG[Ot.v]}` : ""} · ${hint}`, 3400), c1());
  }
  // ---------- จบงาน ----------
  function ccsJobDone(pay, exp, msg, at) {
    let today = new Date().toDateString(),
      first = z.jobDay !== today,
      rk0 = ccsJobRank();
    first && ((pay += 30), (z.jobDay = today));
    ((z.money += pay), (j.score += 30), (z.jobN = (z.jobN ?? 0) + 1));
    (rt(`💼 +${pay}💰 +${exp} EXP`, at.clone().setY(2.2), "big"), Rs(exp, Le[0]));
    let rk = ccsJobRank();
    De(`🎉 ${msg} ได้ ${pay}💰${first ? " (รวมโบนัสงานแรกของวัน)" : ""}${rk > rk0 ? ` · ⭐ เลื่อนระดับเป็น "${CCS_JOB_RANKS[rk - 1]}"!` : ""}`, 3400);
    rk > rk0 && (ke("heart"), typeof ccsSparkle == "function" && ccsSparkle(Le[0].pos, 14));
    ccsPay7("job", pay);
    (ccsJobClean(), (Ot = null), (fa.money.textContent = ccsMoneyTxt()), _t(z), c1());
    typeof ccsDailyEv == "function" && ccsDailyEv("job");   // v217
  }
  // ---------- ปุ่มเหลือง (ทำงานตรงหน้า) ----------
  function ccsJobAct(p) {
    if (!Ot || Se) return !1;
    let money = (n, at, txt) => ((z.money += n), (fa.money.textContent = ccsMoneyTxt()), rt(txt ?? `+${n}💰`, at.clone().setY(1.6), "cool"));
    if (Ot.kind === "deliver") {
      let s = Ot.stops[Ot.step];
      if (!s || s.at().distanceTo(p) > 2.6) return !1;
      if (Ot.step === 0)
        return (
          nt(`📦 คาบพัสดุ${Ot.v === "fragile" ? " (แตกง่าย 🥚)" : ""}`, () => {
            (ccsJobMouth(ccsJobBox(Ot.v === "fragile"), 0.2), (Ot.step = 1), (Ot.t = 0), ke("pop"), ccsActPose?.("happy", 0.6));
            De(`👍 คาบแล้ว! ไป${Ot.stops[1].label}${Ot.tLimit ? ` ภายใน ${Ot.tLimit} วินาที ⏱` : ""}`, 2200);
            c1();
          }),
          !0
        );
      return (
        nt("📦 วางพัสดุหน้าร้าน", () => {
          let pay = Ot.reward, why = [];
          if (Ot.v === "rush") Ot.t <= Ot.tLimit ? why.push("ทันเวลา ⏱") : ((pay = Math.round(pay * 0.6)), why.push("ช้าไปหน่อย"));
          if (Ot.v === "fragile") Ot.frag <= 0 ? ((pay = Math.round(pay * 0.4)), why.push("กล่องบุบ 😢")) : Ot.frag >= 80 ? ((pay = Math.round(pay * 1.2)), why.push("สภาพสมบูรณ์ ✨")) : why.push(`สภาพ ${Math.round(Ot.frag)}%`);
          ccsActPose?.("drop", 0.9);
          let d = Le[0], yw = d.rig.yaw ?? 0, bx = ccsJobBox(Ot.v === "fragile");
          (bx.scale.setScalar(1.15), bx.position.set(d.pos.x + Math.sin(yw) * 0.6, 0.15, d.pos.z + Math.cos(yw) * 0.6), (bx.rotation.y = yw), K.add(bx), Yp.push({ o: bx, t: 25 }));
          ke("coin");
          ccsJobDone(pay, 25, `ส่งพัสดุสำเร็จ${why.length ? ` (${why.join(" · ")})` : ""}`, p);
        }),
        !0
      );
    }
    if (Ot.kind === "letter") {
      let s = Ot.stops[Ot.step];
      if (!s || s.at().distanceTo(p) > 2.4) return !1;
      return (
        nt(`✉️ ${s.label}`, () => {
          let at = s.at().clone();
          (money(Ot.per, at, `+${Ot.per}💰 ${["ขอบใจนะเจ้าตูบ!", "รอฉบับนี้อยู่พอดีเลย", "ส่งไวมาก เก่งที่สุด!", "จดหมายจากหลาน ดีใจจัง"][Math.floor(Math.random() * 4)]}`), ke("coin"), ccsActPose?.("happy", 0.9));
          Ot.step++;
          if (Ot.step >= Ot.stops.length) return void ccsJobDone(Ot.reward, 15, "ส่งจดหมายครบทุกฉบับ", p);
          (De(`👍 ฉบับต่อไป: ${Ot.stops[Ot.step].label}`, 2000), _t(z), c1());
        }),
        !0
      );
    }
    if (Ot.kind === "litter") {
      if (!Ot.carry) {
        let it2 = null, bd = 1.7;
        for (let o of Ot.items) if (!o.done && o.w.visible) { let q = o.w.position.distanceTo(p); q < bd && ((bd = q), (it2 = o)); }
        if (!it2) return !1;
        return (
          nt(`🐾 คาบ${it2.label} (${it2.type === "r" ? "♻️" : "🟢"})`, () => {
            if (ccsJobMouth(je(it2.name, 0.35), 0.2)) ((it2.w.visible = !1), (Ot.carry = it2), ke("pop"), c1());
          }),
          !0
        );
      }
      let bin = null, bd = 1.75;
      for (let b of Ot.bins) { let q = Math.hypot(b.p.x - p.x, b.p.z - p.z); q < bd && ((bd = q), (bin = b)); }
      if (!bin) return !1;
      let B = CCS_BIN[bin.type];
      return (
        nt(`${B.icon} ทิ้งลง${B.name}`, () => {
          let c = Ot.carry;
          if (bin.type !== c.type) {
            ((Ot.bad++), (Ot.combo = 0), ke("pop"));
            rt("❌ ผิดถัง!", bin.p.clone().setY(1.5), "cool");
            De(`${c.label}ต้องทิ้ง${CCS_BIN[c.type].icon} ${CCS_BIN[c.type].name}นะ`, 2200);
            return void c1();
          }
          (ccsJobMouthOff(), (c.done = 1), (Ot.carry = null), (Ot.ok++));
          Ot.combo = Ot.t - Ot.lastT < 25 ? Ot.combo + 1 : 1;
          ((Ot.lastT = Ot.t), (Ot.best = Math.max(Ot.best, Ot.combo)));
          let n = Ot.per + (Ot.combo > 1 ? Ot.combo - 1 : 0);
          (money(n, bin.p, `+${n}💰${Ot.combo > 1 ? ` 🔥คอมโบ x${Ot.combo}` : ""}`), ke("coin"), ccsActPose?.("drop", 0.7));
          if (Ot.items.every((o) => o.done)) {
            let pay = Ot.reward - Ot.bad * 8, why = [];
            Ot.v === "rush" && (Ot.t <= Ot.tLimit ? ((pay += 30), why.push("ทันเวลา ⏱")) : why.push("หมดเวลาโบนัส"));
            Ot.bad ? why.push(`ผิดถัง ${Ot.bad} ครั้ง`) : why.push("แยกขยะถูกหมด ✨");
            return void ccsJobDone(Math.max(10, pay), 25, `เก็บขยะครบแล้ว (${why.join(" · ")})`, p);
          }
          (_t(z), c1());
        }),
        !0
      );
    }
    return !1;
  }
  // ---------- ทุกเฟรม: เวลา ของแตกง่าย ลูกศร ----------
  function ccsJobTick(time) {
    let dt = ccsJobLastT === null ? 0 : Math.min(0.1, Math.max(0, time - ccsJobLastT));
    ccsJobLastT = time;
    if (!Ot) return void (jc.visible = !1);
    let d = Le[0], st = Ot.kind === "deliver" ? Ot.step >= 1 : !0;
    st && (Ot.t += dt);
    if (Ot.kind === "deliver" && Ot.step === 1 && Ot.v === "fragile" && Ot.frag > 0 && j.started) {
      let f0 = Ot.frag;
      j.running && (d.spd ?? 0) > 3 && (Ot.frag -= 24 * dt);
      j.jy > 0.22 && !Ot.air && ((Ot.air = 1), (Ot.frag -= 20));
      j.jy < 0.05 && (Ot.air = 0);
      Ot.frag = Math.max(0, Ot.frag);
      Math.floor(f0 / 25) !== Math.floor(Ot.frag / 25) && Ot.frag < f0 && (rt(Ot.frag <= 0 ? "💥 กล่องบุบ!" : "😬 ระวังกล่อง!", d.pos.clone().setY(1.6), "cool"), ke("pop"));
    }
    (Ot.chipT = (Ot.chipT ?? 0) - dt) < 0 && ((Ot.chipT = 0.25), c1());
    // ลูกศรชี้เป้า
    let tg = null;
    if (Ot.kind === "litter") {
      let bd = 1e9;
      if (Ot.carry) for (let b of Ot.bins) { if (b.type !== Ot.carry.type) continue; let q = b.p.distanceTo(d.pos); q < bd && ((bd = q), (tg = b.p)); }
      else for (let o of Ot.items) { if (o.done || !o.w.visible) continue; let q = o.w.position.distanceTo(d.pos); q < bd && ((bd = q), (tg = o.w.position)); }
    } else tg = Ot.stops[Ot.step]?.at() ?? null;
    let show = !!tg && !Se && !(Ot.kind === "letter" && Ot.v === "mystery" && !cn.on);
    jc.visible = show;
    show && (jc.position.set(tg.x, 3.2 + Math.sin(time * 3) * 0.25, tg.z), (jc.rotation.y = time * 1.5));
  }
  // ---------- ป้ายงานบนจอ ----------
  function ccsJobChipText() {
    if (!Ot) return "";
    let tl = Ot.tLimit && (Ot.kind !== "deliver" || Ot.step >= 1) ? ` ⏱${Math.max(0, Math.ceil(Ot.tLimit - Ot.t))}s` : "";
    if (Ot.kind === "deliver") return `📦 ${Ot.stops[Ot.step]?.label ?? ""}${tl}${Ot.v === "fragile" && Ot.step >= 1 ? ` 🥚${Math.round(Ot.frag)}%` : ""}`;
    if (Ot.kind === "litter") {
      let n = Ot.items.length, c = Ot.items.filter((o) => o.done).length;
      return `🗑️ ${c}/${n}${Ot.carry ? ` คาบ${Ot.carry.label} → ${CCS_BIN[Ot.carry.type].icon}` : " หาขยะ"}${Ot.combo > 1 ? ` 🔥x${Ot.combo}` : ""}${tl}`;
    }
    let s = Ot.stops[Ot.step];
    if (!s) return "";
    if (Ot.v === "mystery") {
      let best = null, bd = 1e9, wp = s.at();
      for (let sh of zn) { let q = Math.hypot(sh.door.x - wp.x, sh.door.z - wp.z); q < bd && ((bd = q), (best = sh)); }
      return `✉️ ${s.name} (${Ot.step + 1}/${Ot.stops.length}) · อยู่แถว${best?.def.name ?? "ในเมือง"} 👃`;
    }
    return `✉️ ${s.label} (${Ot.step + 1}/${Ot.stops.length})`;
  }
