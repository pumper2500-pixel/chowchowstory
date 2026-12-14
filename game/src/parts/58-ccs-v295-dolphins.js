  // ===== v295: ฝูงโลมาปากขวด (โมเดลใหม่มีท่าว่ายในตัว) แทนโลมาตัวเก่าที่กระโดดวนอย่างเดียว =====
  //   อยู่ในระบบเดียวกับปลาวาฬ (ccsWh pods): ว่ายเป็นครอบครัว 3 ตัว (พ่อ แม่ ลูก) · โผล่หายใจถี่ ๆ มีละอองพ่นเล็ก ๆ
  //   ท่าธรรมชาติ: ว่ายเร็วกระโดดโค้ง (porpoising) · กระโดดหมุนตัว · ตีลังกา · ตบหาง · ยืนบนหางเดินถอยหลัง · โผล่หัวคุย
  //   น้องว่ายออกทะเลใกล้ ๆ → ฝูงโลมาเข้ามาว่ายเล่นข้างน้อง · ให้ปลาซาร์ดีน (แผงลุงทะเล) ที่ปลายท่าเรือ → มาวนใกล้ ๆ กดเล่นได้
  function ccsSardineBait() {
    let g = new J(),
      skin = new X({ color: 12634329, roughness: 0.28, metalness: 0.55 }),
      back = new X({ color: 3361888, roughness: 0.35, metalness: 0.35 });
    for (let i = 0; i < 3; i++) {
      let f = new J(),
        b = new R(new we(0.06, 12, 8), skin);
      (b.scale.set(0.55, 0.75, 2.4), f.add(b));
      let top = new R(new we(0.06, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), back);
      (top.scale.set(0.5, 0.5, 2.3), (top.position.y = 0.006), f.add(top));
      let t = new R(new re(0.0, 0.05, 0.07, 4), skin);
      ((t.rotation.x = Math.PI / 2), t.scale.set(0.2, 1, 1), (t.position.z = -0.17), f.add(t));
      (f.position.set((i - 1) * 0.07, i * 0.03, (i % 2) * 0.05), (f.rotation.y = (i - 1) * 0.35), g.add(f));
    }
    return (g.traverse((o) => o.isMesh && (o.castShadow = !0)), g);
  }
  // เสียงโลมา: ผิวปากเสียงสูงขึ้น-ลง + เสียงคลิกรัว ๆ
  function ccsDolChirp(n = 2) {
    let c = _i();
    if (!c) return;
    let t0 = c.currentTime + 0.02,
      out = c.createGain();
    ((out.gain.value = 0.09), out.connect(c.destination));
    for (let k = 0; k < n; k++) {
      let t = t0 + k * 0.32 + Math.random() * 0.05,
        o = c.createOscillator(),
        g = c.createGain(),
        f0 = 1500 + Math.random() * 500;
      o.type = "sine";
      (o.frequency.setValueAtTime(f0, t), o.frequency.linearRampToValueAtTime(f0 * 1.9, t + 0.12), o.frequency.linearRampToValueAtTime(f0 * 1.2, t + 0.22));
      (g.gain.setValueAtTime(0.0001, t), g.gain.exponentialRampToValueAtTime(1, t + 0.02), g.gain.exponentialRampToValueAtTime(0.0001, t + 0.24));
      (o.connect(g), g.connect(out), o.start(t), o.stop(t + 0.26));
    }
    for (let k = 0; k < 10; k++) {   // คลิก
      let t = t0 + n * 0.32 + k * 0.035,
        o = c.createOscillator(),
        g = c.createGain();
      ((o.type = "square"), (o.frequency.value = 2800 + k * 40));
      (g.gain.setValueAtTime(0.0001, t), g.gain.exponentialRampToValueAtTime(0.5, t + 0.003), g.gain.exponentialRampToValueAtTime(0.0001, t + 0.018));
      (o.connect(g), g.connect(out), o.start(t), o.stop(t + 0.02));
    }
  }
  function ccsDolSwimDog() {
    let d = Le[0];
    return d && !Se && j.wade > 0.3 && d.pos.z > Rt + 8 ? d : null;
  }
  // สมองฝูงโลมา: ทุกเฟรมต่อฝูง
  function ccsDolBrain(t, n, s, dt) {
    let d = ccsDolSwimDog();
    t.esc = (t.esc ?? 20) - dt;
    if (t.mode === "roam" && d && t.esc < 0 && n.pos.distanceTo(d.pos) < 24) {
      ((t.mode = "escort"), (t.lt = 16 + Math.random() * 10), (t.side = Math.random() < 0.5 ? -1 : 1));
      (ccsDolChirp(3), De("🐬 ฝูงโลมาปากขวดว่ายเข้ามาเล่นข้าง ๆ น้อง!", 2600));
      typeof ccsSnapSoon == "function" && ccsSnapSoon("🐬 ว่ายเล่นกับโลมา", 1.5, "dolphin");
    }
    let play = t.mode === "linger" || t.mode === "escort";
    for (let o of t.m) {
      o.nx = (o.nx ?? 2 + Math.random() * 4) - dt;
      if (o.act || o.nx > 0) continue;
      let r = Math.random(), adult = o.size > 2;
      if (play) {
        // ตอนเล่นใกล้น้อง: กระโดดโชว์บ่อย
        r < 0.38 ? ccsWhAct(o, "porp", 1.0) : r < 0.62 ? ccsWhAct(o, "spin", 1.7) : r < 0.74 ? ccsWhAct(o, "flip", 1.8) : r < 0.84 && adult ? ccsWhAct(o, "tailwalk", 3.2) : ccsWhAct(o, "slap", 1.3);
        o.nx = 2.5 + Math.random() * 4;
      } else {
        // ว่ายปกติ: กระโดดโค้งต่ำ ๆ ตามจังหวะว่ายเร็ว · นาน ๆ ทีกระโดดหมุนตัว/ตบหาง
        r < 0.7 ? ccsWhAct(o, "porp", 1.0) : r < 0.86 ? ccsWhAct(o, "spin", 1.7) : ccsWhAct(o, "slap", 1.3);
        o.nx = 5 + Math.random() * 9;
      }
      o.act && (o.act.sp = 0);
    }
  }
  // ว่ายคู่ขนานข้างน้อง (คล้ายโลมาขี่คลื่นหัวเรือ)
  function ccsDolEscort(t, n, s, dt) {
    let d = ccsDolSwimDog();
    t.lt -= dt;
    if (!d || t.lt < 0 || n.pos.distanceTo(d.pos) > 40) {
      ((t.mode = "roam"), (t.esc = 45 + Math.random() * 45), ccsWhRand(t));
      d && (((z.whale ??= {}).dolphin = (z.whale.dolphin ?? 0) + 0.5), _t(z));
      return;
    }
    let yaw = d.rig?.yaw ?? d.dir ?? 0,
      fx = Math.sin(yaw), fz = Math.cos(yaw),
      side = (t.side ?? 1) * (2.6 + 0.6 * Math.sin(ccsWhT * 0.5)),
      tx = d.pos.x + fx * 3.2 + fz * side,
      tz = Math.max(Rt + 10, d.pos.z + fz * 3.2 - fx * side),
      dist = Math.hypot(tx - n.pos.x, tz - n.pos.z);
    ccsWhStep(n, dt, tx, tz, Math.max(1.1, Math.min(s.spd * 1.5, dist * 0.9)));
    (t.sw = (t.sw ?? 6) - dt) < 0 && ((t.sw = 6 + Math.random() * 6), (t.side = -(t.side ?? 1)));   // สลับข้างเป็นระยะ
  }
  // ท่าพิเศษ: คืนค่า [ก้มเงย, ตะแคง, ลดความเร็วท่าว่าย]
  function ccsDolAct(o, d, u, s) {
    let up = 1.15 + o.size * 0.28;
    if (d.k === "spin") {
      // กระโดดสูงพ้นน้ำ หมุนตัวรอบแกน 1–2 รอบ แล้วพุ่งหัวลงน้ำ
      d.turns ??= Math.random() < 0.4 ? 2 : 1;
      o.y = s.y[0] - 0.35 + (up + 0.35) * 4 * u * (1 - u);
      d.sp === 0 && u > 0.08 && ((d.sp = 1), ccsSplashW(o.pos.clone(), Ph, 0.7), ke("splash"), d.turns > 1 && ccsDolChirp(1));
      d.sp === 1 && u > 0.86 && ((d.sp = 2), ccsSplashW(o.pos.clone(), Ph, 0.9), ke("splash"));
      return [(1 - 2 * u) * 1.05, ccsWhEase(u / 0.9) * Math.PI * 2 * d.turns, 0.35];
    }
    if (d.k === "flip") {
      // ตีลังกาหลังกลางอากาศ
      o.y = s.y[0] - 0.3 + (up + 0.5) * 4 * u * (1 - u);
      d.sp === 0 && u > 0.08 && ((d.sp = 1), ccsSplashW(o.pos.clone(), Ph, 0.7), ke("splash"));
      d.sp === 1 && u > 0.88 && ((d.sp = 2), ccsSplashW(o.pos.clone(), Ph, 1), ke("splash"));
      if (u >= 1) return ((o.pitch -= Math.PI * 2), [0, 0, 0.3]);
      return [0.9 + ccsWhEase(u) * (Math.PI * 2 - 0.9), 0, 0.3];
    }
    // tailwalk: ยืดตัวตั้งพ้นน้ำ ตีหางรัว ๆ เดินถอยหลังบนผิวน้ำ
    let rise = u < 0.18 ? ccsWhEase(u / 0.18) : u > 0.84 ? 1 - ccsWhEase((u - 0.84) / 0.16) : 1,
      du = u - (d.pu ?? 0);
    d.pu = u;
    o.y = s.y[0] + rise * o.size * 0.46;
    let back = du * d.dur * 1.7 * rise;
    ((o.pos.x -= Math.sin(o.yaw) * back), (o.pos.z -= Math.cos(o.yaw) * back));
    (d.sx = (d.sx ?? 0) - du * d.dur) < 0 && rise > 0.6 && ((d.sx = 0.14), ccsSplashW(o.pos.clone(), Ph, 0.35));
    d.sp === 0 && u > 0.2 && ((d.sp = 1), ccsDolChirp(2));
    return [1.42 * rise, Math.sin(u * 22) * 0.06 * rise, -0.7 * rise];
  }
  function ccsDolPod() {
    return ccsWh?.pods.find((p) => p.k === "dolphin");
  }
  function ccsDolCanPlay() {
    let p = ccsDolPod();
    return !!p && (p.mode === "linger" || p.mode === "escort");
  }
  var ccsDolCd = 0;
  function ccsDolphinPlay() {
    let p = ccsDolPod();
    if (!p || !ccsDolCanPlay() || performance.now() < ccsDolCd) return;
    ccsDolCd = performance.now() + 2600;
    p.lt = Math.max(p.lt ?? 0, 22);
    let r = Math.floor(Math.random() * 5),
      adults = p.m.filter((o) => o.size > 2),
      one = adults[Math.floor(Math.random() * adults.length)] ?? p.m[0],
      calf = p.m.find((o) => o.size <= 2) ?? one;
    p.m.forEach((o) => (o.nx = 4));
    if (r === 0) {
      p.m.forEach((o, i) => setTimeout(() => ((o.act = null), ccsWhAct(o, "spin", 1.7), (o.act.turns = 2)), i * 260));
      De("🐬 โลมากระโดดหมุนตัวพร้อมกันทั้งครอบครัว!", 2200);
    } else if (r === 1) {
      ((one.act = null), ccsWhAct(one, "tailwalk", 3.4), De("🐬 โลมายืนบนหาง เดินถอยหลังโชว์บนผิวน้ำ!", 2400));
    } else if (r === 2) {
      ((calf.act = null), ccsWhAct(calf, "flip", 1.8), De("🐬 ลูกโลมาตีลังกากลางอากาศ เก่งมาก!", 2200));
    } else if (r === 3) {
      ((one.act = null), ccsWhAct(one, "slap", 1.4), (one.act.wet = 1), De("🐬 โลมาตบหางสาดน้ำใส่น้อง!", 2000));
    } else {
      ((one.act = null), ccsWhAct(one, "spy", 3), ccsDolChirp(4), De("🐬 โลมาโผล่หัวคุยกับน้อง ก๊ิก ๆ ๆ 💬", 2200));
    }
    ccsDolChirp(2);
    typeof ccsDogSay == "function" && ccsDogSay("happy");
    let w = (z.whale ??= {});
    ((w.dolphin = (w.dolphin ?? 0) + 0.5), Number.isInteger(w.dolphin) && w.dolphin % 5 === 0 && setTimeout(() => ccsWhGift("dolphin"), 2500), _t(z));
  }
