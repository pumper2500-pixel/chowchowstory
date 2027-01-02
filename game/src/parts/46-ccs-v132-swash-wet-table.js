  // ===== v132: คลื่นซัดหาดมีผลกับน้อง — ขนเปียก (เข้มขึ้นตามระดับน้ำ แล้วค่อย ๆ แห้ง) · น้ำกระเซ็นตอนหัวคลื่นถึงตัว · ขึ้นจากน้ำแล้วสะบัดตัว =====
  // สูตรระยะซัดขึ้นหาดเหมือนใน shader ของ ccsOceanSwashGL (hash แบบไม่ใช้ sin จึงได้ค่าเดียวกันทั้ง CPU/GPU)
  var ccsFr = (v) => v - Math.floor(v);
  function ccsHs2(x, y) {
    let a = ccsFr(x * 0.1031),
      b = ccsFr(y * 0.1031),
      c = a,
      d = a * (b + 33.33) + b * (c + 33.33) + c * (a + 33.33);
    return ccsFr((a + d + (b + d)) * (c + d));
  }
  function ccsVn2(x, y) {
    let i = Math.floor(x),
      j = Math.floor(y),
      f = x - i,
      g = y - j,
      u = f * f * (3 - 2 * f),
      v = g * g * (3 - 2 * g),
      a = ccsHs2(i, j),
      b = ccsHs2(i + 1, j),
      c = ccsHs2(i, j + 1),
      d = ccsHs2(i + 1, j + 1);
    return a + (b - a) * u + (c + (d - c) * u - (a + (b - a) * u)) * v;
  }
  function ccsSwEdge(x, n) { return (ccsVn2(x*.64,n)-.5)*.78+(ccsVn2(x*1.7,n+7)-.5)*.26+(ccsVn2(x*3.9,n+19)-.5)*.09; }   // รูปขอบน้ำ (สูตรเดียวกับ swEdge ใน shader)
  function ccsFb2(x, y) {
    let a = 0.5,
      s = 0;
    for (let i = 0; i < 3; i++) ((s += a * ccsVn2(x, y)), (x *= 2.03), (y *= 2.03), (a *= 0.5));
    return s;
  }
  function ccsReach(x, t) {
    let st = Math.max(0, Math.min(1, (ccsSeaV - 0.75) / 1.1)),
      ph = t - x*ccsOceanWaves[0][0]/(2*Math.PI) + .042*Math.sin(x*.143)+.012*Math.sin(x*.39+.8),
      k = Math.floor(ph), u = ph-k,
      big = ccsSwellBank.values[((k%64)+64)%64],
      lobe = .84+.22*Math.sin(x*.54+k*1.3)+.13*Math.sin(x*.91-k*.7),
      run = u < 0.32 ? 1 - Math.pow(1 - u / 0.32, 2.05) : 1 - ccsOceanSmooth(.32,1,u);
    return { R: (3.18 + 1.25 * st) * big * (.48+.52*big) * lobe * Math.max(run, 0), u, big, k };
  }
  // คืนค่าว่าจุด (x,z) อยู่ใต้แผ่นน้ำคลื่นซัดไหม: in=0..1 (ลึกแค่ไหนจากหัวน้ำ), up=กำลังซัดขึ้น, big=ขนาดลูก, k=ลำดับลูก
  function ccsSwashAt(x, z) {
    const wave = ccsReach(x,ccsSwPh);
    const dz = z-(Rt+.85-9*clubTide.value-wave.R+ccsSwEdge(x,wave.k+ccsOceanSmooth(0,.32,wave.u)));
    return {in:ccsOceanSmooth(-.11,.21,dz),up:wave.u<.32,big:wave.big,k:wave.k,dz};
  }
  var ccsWet = { flat: 0, v: 0, y: 0, src: 0, prevIn: 0, k: -1, msgT: 0, hopT: 0, outT: 0, shakes: 0, shakeT: 0, applied: -1, appliedY: -1 },
    ccsShakeFx = null;
  // v368: ทุกครั้งที่ "ท่าสะบัด" เริ่ม ไม่ว่ามาจากระบบไหน (ขึ้นจากน้ำ ท่าว่าง ปุ่มท่า) ถ้าตัวยังเปียกต้องมีน้ำกระเด็น
  //   เดิมน้ำผูกกับคำสั่งสะบัดหลังขึ้นจากน้ำอย่างเดียว ท่าสะบัดที่น้องสุ่มทำเองเลยแห้ง
  function ccsShakeStart(rig) {
    const p = rig.pose, on = p?.want === "shake" || rig.life?.act === "shake", t = p?.want === "shake" ? p.t ?? 0 : 0, was = rig.shk368;
    rig.shk368 = on ? { t } : null;
    return on && (!was || t < was.t - .05);
  }
  function ccsShakeDrops(p, h, yaw, amt = 1) {
    ccsWShake(p, h, yaw ?? 0, amt);   // v182: หยดน้ำ GPU (ลูกกลม low-poly แบบเดิมถูกลบแล้ว)
  }
  function ccsShakeFxTick(e) {}
  // A water contact arms one exit. Keep it separate from the timed rain shakes.
  function wetContact403(level) {
    const w=ccsWet;
    w.exitWet=Math.max(w.exitWet||0,Math.min(1,level));
    w.outT=0;
    w.lockWet=0;
  }
  function soak403(){
    wetContact403(1);
    ccsWet.v=ccsWet.flat=1;
    ccsWet.y=1.25;
  }
  function wetBusy403(r){
    return j.sleeping || j.restOutside343 || r.restCmd343 || uo || ccsActing() || ccsScenePose()!==null;
  }
  function ccsWetTick(e, n) {
    if (!n || !n.rig) return;
    ccsShakeFxTick(e);
    let w = ccsWet,
      rg = n.rig,
      hgt = Math.max(0.3, rg.height ?? 0.8),
      lvl = 0,
      sw = null;
    w.lockWet=Math.max(0,(w.lockWet||0)-e);
    if (!j.started) { w.exitWet=w.lockWet=0; }
    ((w.msgT -= e), (w.hopT -= e), (w.shakeT -= e));
    if (j.started) {
      // 1) คลื่นซัดหาด (เฉพาะบนทรายริมทะเล ไม่ใช่บนท่าเรือ)
      if (!j.sleeping && !Se && n.pos.z > Rt - 9 && n.pos.z < Rt + 2 && ba(n.pos.x, n.pos.z) === null && Rd(n.pos.x, n.pos.z) === null && j.jy < 0.15) {
        sw = ccsSwashAt(n.pos.x, n.pos.z);
        if (sw.in > 0) {
          lvl = 0.16 + 0.18 * sw.in * Math.min(1.3, sw.big);
          // หัวคลื่นเพิ่งถึงตัว (ตอนซัดขึ้น) → น้ำกระเซ็น + เสียง
          if (w.prevIn <= 0 && sw.up && w.k !== sw.k) {
            w.k = sw.k;
            let s = 0.35 + 0.35 * Math.min(1.4, sw.big);
            (tl.burst(n.pos.clone(), Lc(n.pos.z) + 0.02, s), kp(_i(), s * 0.6));
            sw.big > 1.05 && w.hopT < 0 && n.spd < 0.2 && j.jy <= 0.001 && ((j.vy = 3.4), (w.hopT = 8), ccsDogSay("happy"));
            sw.big > 0.95 && w.msgT < 0 && ((w.msgT = 30), rt("💦 คลื่นซัดถึงตัว!", n.pos.clone().setY(1.4)));
          }
          // แรงน้ำ: ซัดขึ้นดันเข้าฝั่ง ไหลกลับดึงลงทะเลเบา ๆ (ทะเลแรงดันแรงขึ้น)
          let st = Math.max(0, Math.min(1, (ccsSeaV - 0.6) / 1.2)),
            f = (sw.up ? -0.55 : 0.22) * sw.in * (0.35 + st) * Math.min(1.3, sw.big),
            c = n.pos.clone();
          ((c.z += f * e), ri(c, 0.3) || n.pos.copy(c));
        }
        w.prevIn = sw.in;
      } else w.prevIn = 0;
      // 2) ลุยน้ำ/ว่ายน้ำ
      !Se && j.wade > 0.03 && (lvl = Math.max(lvl, Math.min(1.25, j.wade / hgt + 0.18 + (j.wade > 0.32 ? 0.6 : 0))));
      // Rain builds on the coat outdoors. Shelter stops exposure and lets it dry.
      const rainStrength = Se || ccsRainRoof(n.pos) || ccsSetOn("rain") || ccsHG("rain") || ccsTool("umbrella") ? 0 : co.cur.r;
      const rain = rainStrength > .12;
      if(rain){
        w.y = 1.25;
        w.v = Math.min(1,w.v + e * (.035 + .075 * rainStrength));
        if(w.v>.34)w.flat=Math.max(w.flat,w.v);
      }
      if (lvl > 0) {
        wetContact403(lvl);
        ((w.y = Math.max(w.y, lvl)), (w.v = Math.min(1, w.v + e * 3)), (w.src = lvl), (w.outT = 0));
        lvl > 0.3 && (w.flat = 1);   // v144: ลงน้ำถึงตัว → ขนลีบ (จนกว่าจะสะบัดตัว)
        w.y > 0.45 && (w.shakes = 0);
      } else {
        // ขึ้นจากน้ำ: แห้งช้า ๆ (แดดแรงแห้งเร็ว กลางคืน/ฝนแห้งช้า)
        let hr = ((j.time ?? 0.5) % 1) * 24,
          dry = (rain ? 0 : 1) * (hr >= 7 && hr < 18 ? 1 / 55 : 1 / 110);
        ((w.v = Math.max(0, w.v - e * dry)), (w.outT += e), !rain && w.v < 0.03 && ((w.y = 0), (w.v = 0)), w.v < 0.15 && (w.flat = 0));
        // v182: น้ำหยดติ๋ง ๆ จากขน/ท้องตอนตัวยังเปียก (หลังสะบัดก็ยังหยดอยู่บ้าง)
        w.y > 0.2 && ccsWDrip(e, rg.root.position, hgt, w.v * Math.min(1, w.y), rg.yaw ?? n.dir ?? 0, n.spd ?? 0);
        // เปียกมาก (ลงน้ำถึงตัว) → หยุดยืนแล้วสะบัดตัว 1-2 ครั้ง ไล่น้ำ
        // v332: เปียกฝนแล้วเข้าที่ร่ม/หลังคา/ในบ้าน → หยุดสะบัดขนไล่น้ำ 1 ครั้ง
        w.wasRain && !rain && w.v > .2 && (w.shelterShake = 1);
        w.wasRain = rain;
        // Wait for continuous dry ground to ignore brief gaps in shore foam.
        // A new exit must work even while running or inside the prior cooldown.
        if(w.exitWet && w.outT>=.18 && j.jy<=.001 && !Se && !wetBusy403(rg)){
          w.v=Math.max(w.v,.25+.65*w.exitWet);
          w.y=Math.max(w.y,w.exitWet);
          w.exitWet=0;
          w.lockWet=1.12;
          n.spd=0;
          ccsDoShake(n);
          w.shelterShake=0;
          if(rain)w.shakeT=15;
        }else if(!w.exitWet && (rain && w.v>.52 || w.shelterShake && !rain) &&
          w.outT>.5 && w.shakeT<0 && n.spd<.25 && j.jy<=.001 && !wetBusy403(rg)){
          ccsDoShake(n);w.shelterShake=0;if(rain)w.shakeT=15;
        }
      }
    } else w.prevIn = 0;
    const startedShake=ccsShakeStart(rg);
    if (startedShake && w.v>0 && j.wade<=.1) {
      if(lvl===0 && w.exitWet && j.jy<=.001){w.exitWet=0;w.lockWet=1.12;}
      ccsShakeDrops(rg.root.position, hgt, rg.yaw, Math.min(1, .4 + .75 * w.v)); kp(_i(), .12 + .16 * w.v); w.v *= .62; w.flat = 0;
    }
    let vv = Math.round(w.v * 50) / 50,
      yy = Math.round(w.y * 25) / 25;
    (vv !== w.applied || yy !== w.appliedY) && rg.setWet && (rg.setWet(vv, yy), (w.applied = vv), (w.appliedY = yy));
    rg.setFurFlat && rg.setFurFlat(w.flat);
    // เพื่อนที่เดินตาม: ขึ้นจากน้ำแล้วสะบัดตัวเหมือนกัน
    for (let c of Pr) {
      if (!c.rig) continue;
      ((c.wetP = Math.max(c.wetP ?? 0, c.wade ?? 0)), (c.shT = (c.shT ?? 0) - e), (c.wetV = (c.wade ?? 0) > .15 ? 1 : Math.max(0, (c.wetV ?? 0) - e / 70)));
      (c.wade ?? 0) < 0.02 && c.wetP > 0.15 && (c.spd ?? 0) < 0.1 && c.shT < 0 && ((c.wetP = 0), (c.shT = 4), Io(c.rig, "shake"), c.rig.pose && (c.rig.pose.t = 0));
      if (ccsShakeStart(c.rig) && c.wetV > .05 && (c.wade ?? 0) < .1) { ccsShakeDrops(c.rig.root.position, c.rig.height ?? .6, c.rig.yaw, .35 + .65 * c.wetV); c.wetV *= .55; }
    }
  }
  function ccsDoShake(n) {
    let w = ccsWet;
    ((w.shakes++), (w.shakeT = 2.6), Io(n.rig, "shake"), n.rig.pose && (n.rig.pose.t = 0), (n.rig.shk368 = null));   // v144: สะบัดแล้วขนฟูกลับมา
    let o = B6.get(n.rig);
    if(!o)B6.set(n.rig,o={it:0,end:1.25,next:4});
    o && ((o.it = 0), (o.end = 1.25));
    w.shakes === 1 && w.msgT < 0 && ((w.msgT = 30), rt("🐕💦 สะบัดน้ำ!", n.pos.clone().setY(1.4)));
  }
  // ===== v132: ด่าน "โต๊ะนั่งคอย" แบบท้าทาย (เรียกจาก ccsTRTick/ccsTRInput/HUD ในไฟล์ 40) =====
  //   sit = เข็มแกว่งไปมา กด ⤴ ตอนอยู่แถบเขียว · dis = สิ่งล่อใจมาจากซ้าย/ขวา กดทิศนั้น ("ไม่!") ตอนเข็มเข้าแถบเขียว ห้ามกด ⤴
  //   rel = เรียกลงจากโต๊ะ กด ⤴ ตอนเขียว · ถ้าปล่อยเข็มสุดแถบ น้องวิ่งตามของล่อใจลงโต๊ะไปเลย (ด่านที่เหลือพลาดหมด)
  function ccsTBZone(n) {
    let gw = ccsTRL().pw * (n.k === "sit" ? 0.7 : 0.9) + ccsSt("obey") * 0.0008;
    return n.k === "sit" ? { g0: 0.5 - gw, g1: 0.5 + gw, y0: 0.5 - gw * 2.2, y1: 0.5 + gw * 2.2 } : { g0: 0.62, g1: Math.min(0.97, 0.62 + gw * 2), y0: 0.45, y1: Math.min(0.99, 0.62 + gw * 2 + 0.12) };
  }
  function ccsTBP(n) {
    return n.k === "sit" ? ccsTRPow(n.sg ?? 0) : (n.p ?? 0);
  }
  function ccsTBLeave(t, dog) {
    ((t.left = 1), (t.tbOn = !1));
    for (let x of t.ev) (x.k === "dis" || x.k === "rel" || x.k === "sit") && x.res === null && (x.res = 0);
    (Io(dog.rig, "none"), ccsDogSay("happy"));
  }
  function ccsTBSit(dog) {
    Io(dog.rig, "sit");
    let o = B6.get(dog.rig);
    o && ((o.it = 0), (o.end = 99));
  }
  function ccsTBGrade(n, okTxt) {
    let p = ccsTBP(n),
      Z = ccsTBZone(n);
    return p >= Z.g0 && p <= Z.g1 ? [1, okTxt] : p >= Z.y0 && p <= Z.y1 ? [0.75, "👍 ผ่าน (จังหวะเกือบเป๊ะ)"] : [0, p < Z.g0 ? "⏩ เร็วไป!" : "🐢 ช้าไป!"];
  }
  function ccsTBTick(n, t, e, dog) {
    let sp = ccsTRL().spd,
      o6 = B6.get(dog.rig);
    ((t.tbOn = !t.left), o6 && (o6.it = 0)); // ค้างท่าปัจจุบันไว้ (ไม่สุ่มท่าเล่นเองบนโต๊ะ)
    if (n.k === "sit") {
      n.sg = (n.sg ?? 0) + e * 0.85 * sp;
      n.sg > 4.6 && (ccsTRRes(n, !1, "😜 ไม่ยอมนั่ง!"), ccsTBSit(dog));
    } else if (n.k === "dis") {
      if (n.w === void 0) n.w = 0.9 + Math.random() * 1.4;
      if (!n.on) {
        (n.w -= e) <= 0 && ((n.on = 1), (n.p = 0), ke("pop"), ccsTBShow(n, dog));
        return;
      }
      ((n.p += (e * sp) / 1.5), (n.fxT = (n.fxT ?? 0) - e) < 0 && ((n.fxT = 0.45), ccsTBShow(n, dog)));
      n.p >= 1 && (ccsTRRes(n, !1, `${n.ic} วิ่งตาม${n.nm}ลงโต๊ะไปแล้ว!`), ccsTBLeave(t, dog));
    } else if (n.k === "rel") {
      if (n.w === void 0) n.w = 0.7 + Math.random() * 0.9;
      if ((n.w -= e) > 0) return;
      n.on || ((n.on = 1), (n.p = 0), ke("pop"));
      ((n.p += (e * sp) / 1.6), n.p >= 1 && (ccsTRRes(n, !1, "🐢 เรียกช้าไป!"), Io(dog.rig, "none"), (t.tbOn = !1)));
    }
  }
  function ccsTBShow(n, dog) {
    // ของล่อใจลอยมาจากด้านข้างของจอ (ตามมุมกล้อง) เข้าหาน้อง
    let r = new H().setFromMatrixColumn(Lt.matrixWorld, 0).setY(0).normalize(),
      k = 2.6 - Math.min(1, n.p ?? 0) * 1.6;
    rt(n.ic, dog.pos.clone().addScaledVector(r, n.side === "L" ? -k : k).setY(1.1), "big");
  }
  function ccsTBInput(n, i, up, t) {
    if (up) return;
    let dog = Le[0];
    if (n.k === "sit") {
      if (i !== "A") return;
      let [q, m] = ccsTBGrade(n, "🐕 นั่งสวย!");
      (ccsTRRes(n, q > 0, q > 0 ? m : "😜 ไม่ยอมนั่ง (" + m.replace(/^\S+\s/, "") + ")", q || 1), ccsTBSit(dog));
    } else if (n.k === "dis") {
      if (i === "A") return void (ccsTRRes(n, !1, "🙈 สั่งลุกก่อนเวลา!"), ccsTBLeave(t, dog));
      if (!n.on) return void ccsTRRes(n, !1, "⏩ ยังไม่มีอะไรมาเลย น้องงง");
      if (i !== n.side) return void ccsTRRes(n, !1, "❌ ผิดทาง!");
      let [q, m] = ccsTBGrade(n, "🙅 ไม่! น้องนั่งนิ่งเลย");
      q === 0 && (n.p ?? 0) < ccsTBZone(n).y0 && ((q = 0.5), (m = "👍 ห้ามเร็วไปนิด"));
      ccsTRRes(n, q > 0, m, q || 1);
    } else if (n.k === "rel") {
      if (i !== "A") return;
      if (!n.on) return void (ccsTRRes(n, !1, "⏩ ยังไม่ถึงเวลาเรียก!"), Io(dog.rig, "none"), (t.tbOn = !1));
      let [q, m] = ccsTBGrade(n, "🏅 นั่งคอยเก่งมาก! ลงมา!");
      (ccsTRRes(n, q > 0, m, q || 1), Io(dog.rig, "none"), (t.tbOn = !1));
    }
  }
  function ccsTBHud(u, t, l, h, f, g) {
    let Z = ccsTBZone(u),
      p = ccsTBP(u),
      c = t.ev.filter((x) => x.res !== null).length + 1,
      P = (x) => `${Math.max(0, Math.min(100, x * 100))}%`,
      bar = () => ((h.style.left = P(p)), (f.style.cssText = `left:${P(Z.y0)};width:${P(Z.y1 - Z.y0)}`), (g.style.cssText = `left:${P(Z.g0)};width:${P(Z.g1 - Z.g0)}`)),
      off = () => ((h.style.left = "0%"), (f.style.cssText = "display:none"), (g.style.cssText = "display:none"));
    if (u.k === "sit") ((l.textContent = `${c}/${t.ev.length} · 🪑 สั่งนั่ง! กด ⤴ ตอนน้องหันมามอง (แถบเขียว)`), bar());
    else if (u.k === "dis") u.on ? ((l.textContent = `${c}/${t.ev.length} · ${u.ic} ${u.nm}มาทาง${u.side === "L" ? " ⬅ ซ้าย" : "ขวา ➡"}! กด ${u.side === "L" ? "⬅" : "➡"} บอก "ไม่!" ตอนเขียว`), bar()) : ((l.textContent = `${c}/${t.ev.length} · 🐕 คอย… ห้ามกดอะไร! ระวังของล่อใจ`), off());
    else u.on ? ((l.textContent = `${c}/${t.ev.length} · 📣 เรียกลง! กด ⤴ ตอนแถบเขียว`), bar()) : ((l.textContent = `${c}/${t.ev.length} · 🐕 คอยอีกนิด… ห้ามกด!`), off());
    (ccsTRHud.classList.remove("bal"), ccsTRHud.classList.toggle("hot", (u.k === "sit" || u.on) && p >= Z.g0 && p <= Z.g1));
  }
  // ===== v136: ขายของเกยตื้น (เปลือกหอย/สาหร่าย/ไข่มุก) ที่แผงปลาลุงทะเล (แทนชามผสมขนมที่เอาออกไป) =====
  var ccsBeachPrice = { shell: 15, kelp: 10, pearl: 80 };
  function ccsBeachSellHTML() {
    let have = Object.keys(ccsBeachPrice).map((k) => z.ing?.[k] ?? 0),
      tot = Object.keys(ccsBeachPrice).reduce((s, k, i) => s + have[i] * ccsBeachPrice[k], 0);
    return (
      `<p class="note">🐚 รับซื้อของเกยตื้นริมหาด (เก็บได้ทุกเช้าและหลังฝนหยุด)</p>` +
      Object.keys(ccsBeachPrice)
        .map((k, i) => `<div class="row" data-dk="sell:ing:${k}"><span class="ic">${(typeof ccsStallPic == "function" && ccsStallPic("@" + k) && `<img class="shoppic" src="${ccsStallPic("@" + k)}" alt="">`) || ccsLootDef[k].ic}</span><div><b>ขาย${ccsLootDef[k].n}</b><small>ชิ้นละ ${ccsBeachPrice[k]} 💰 · มี ${have[i]} ชิ้น</small></div><button class="buy" data-bsell="${k}" ${have[i] > 0 ? "" : "disabled"}>ขาย 1</button></div>`)
        .join("") +
      `<button class="buy wide" data-bsell="all" ${tot > 0 ? "" : "disabled"}>💰 ขายทั้งหมด (+${tot} 💰)</button>`
    );
  }
  function ccsBeachSellBind(redo, pos) {
    document.querySelectorAll("[data-bsell]").forEach((b) =>
      b.addEventListener("click", () => {
        if(!seaShopOpen())return qs();
        z.ing ??= { shell: 0, kelp: 0, pearl: 0 };
        let ks = b.dataset.bsell === "all" ? Object.keys(ccsBeachPrice) : [b.dataset.bsell],
          got = 0,
          n = 0;
        for (let k of ks) {
          let c = b.dataset.bsell === "all" ? z.ing[k] ?? 0 : Math.min(1, z.ing[k] ?? 0);
          ((z.ing[k] = (z.ing[k] ?? 0) - c), (got += c * ccsBeachPrice[k]), (n += c));
        }
        if (!n) return void ke("nope");
        ((z.money += got), ke("coin"), Ei(), _t(z), rt(`+${got} 💰`, Le[0].pos.clone().setY(1.5), "big"));
        Ln(pos, ["ของสวยดีนี่ ลุงรับไว้ทำของที่ระลึก", "ไข่มุกเม็ดนี้งามจริง ๆ", "สาหร่ายสดเอาไปทำอาหารได้ ขอบใจนะ"][Math.floor(Math.random() * 3)]);
        redo();
      }),
    );
  }
  // ===== v140 (ร่าง): ขนฟูแบบชั้นเปลือก (shell fur) ให้น้องเชาเชา — ใช้เรขาคณิตเดียวกับตัว + วัสดุชุดเดียวกัน (ท่าทางขยับตามกัน) =====
  var ccsFurList = [];

  // v145b: หูเชาเชา — (1) หาจุดกลางหูทั้งสองข้างจากรูปทรง (ผิวบนหัวที่ไม่ได้หันออกจากกลางหัว = แผ่นหู)
  //   (2) เกลี่ยผิวรอบหูให้มน (หูเดิมเป็นสันบาง ปลายแหลมงอ) → หูกลมเล็ก ๆ แบบตุ๊กตาหมี
  //   (3) ค่า aEar 0..1 เป็นทรงกลมรอบหู → ไม่มีขนชั้นนอกบนหูเลย
  function ccsEarMask(g, H, L, hx) {
    let P = g.getAttribute("position"), N = g.getAttribute("normal"), n = P.count, I = g.index,
      sc = H / 1.15, ny = 0.71 * sc, nz = 0.33 * sc,
      cx = hx, cy = ny + 0.19 * H, cz = nz + 0.07 * L,
      ear = new Float32Array(n), ss = (a, b, x) => { let t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
    // (1) จุดกลางหู: เฉลี่ยตำแหน่งผิวที่ไม่หันออกจากกลางหัว แยกซ้าย/ขวา
    let acc = [[0, 0, 0, 0], [0, 0, 0, 0]];
    for (let i = 0; i < n; i++) {
      let x = P.getX(i), y = P.getY(i), z = P.getZ(i);
      if (y < cy + 0.12 * H || z < nz - 0.12 * L || z > cz + 0.12 * L) continue;
      let dx = x - cx, dy = y - cy, dz = z - cz, dl = Math.hypot(dx, dy, dz) || 1;
      if ((N.getX(i) * dx + N.getY(i) * dy + N.getZ(i) * dz) / dl > 0.3) continue;
      let k = acc[x < cx ? 0 : 1]; ((k[0] += x), (k[1] += y), (k[2] += z), k[3]++);
    }
    let C = acc.filter((k) => k[3] > 8).map((k) => [k[0] / k[3], k[1] / k[3], k[2] / k[3]]);
    g.userData.ccsEarC = acc.map((k) => (k[3] > 8 ? [k[0] / k[3], k[1] / k[3], k[2] / k[3]] : [0, -9, 0]));   // v188: จุดกลางหูซ้าย/ขวา (ใช้กระดิกหู)
    if (!C.length) return;
    let dist = (i) => Math.min(...C.map((c) => Math.hypot(P.getX(i) - c[0], P.getY(i) - c[1], P.getZ(i) - c[2])));
    // (2) เกลี่ยให้มน: รวมจุดซ้ำ (ตะเข็บ UV) แล้วเฉลี่ยกับเพื่อนบ้านหลายรอบ เฉพาะรอบหู
    let key = new Map(), w = new Int32Array(n), wt = new Float32Array(n), adj = new Map();
    for (let i = 0; i < n; i++) {
      let d = dist(i);
      if (d > 0.11 * sc) { w[i] = -1; continue; }
      let k = Math.round(P.getX(i) * 1e4) + "," + Math.round(P.getY(i) * 1e4) + "," + Math.round(P.getZ(i) * 1e4);
      key.has(k) || key.set(k, i); w[i] = key.get(k); wt[w[i]] = 1 - ss(0.04 * sc, 0.09 * sc, d);
      ear[i] = 1 - ss(0.04 * sc, 0.1 * sc, d);   // ไล่ความยาวขนช้า ๆ รอบหู (เปลี่ยนเร็วจะเกิดเส้นขนโด่เป็นแท่ง)
    }
    if (I) for (let t = 0; t < I.count; t += 3) {
      let v = [w[I.getX(t)], w[I.getX(t + 1)], w[I.getX(t + 2)]];
      if (v[0] < 0 || v[1] < 0 || v[2] < 0) continue;
      for (let j = 0; j < 3; j++) { let a = v[j], b = v[(j + 1) % 3]; a !== b && ((adj.get(a) ?? adj.set(a, new Set()).get(a)).add(b), (adj.get(b) ?? adj.set(b, new Set()).get(b)).add(a)); }
    }
    let ids = [...adj.keys()], Q = new Map(ids.map((i) => [i, [P.getX(i), P.getY(i), P.getZ(i)]]));
    for (let it = 0; it < 25; it++) {
      let R = new Map();
      for (let i of ids) {
        let q = Q.get(i), s = [0, 0, 0], c = 0;
        for (let j of adj.get(i)) { let o = Q.get(j); ((s[0] += o[0]), (s[1] += o[1]), (s[2] += o[2]), c++); }
        let k = wt[i] * 0.5 / c;
        R.set(i, [q[0] + (s[0] - q[0] * c) * k, q[1] + (s[1] - q[1] * c) * k, q[2] + (s[2] - q[2] * c) * k]);
      }
      Q = R;
    }
    let touched = [];
    for (let i = 0; i < n; i++) if (w[i] >= 0 && Q.has(w[i])) { let q = Q.get(w[i]); P.setXYZ(i, q[0], q[1], q[2]); touched.push(i); }
    P.needsUpdate = !0;
    // ทิศผิวใหม่เฉพาะจุดที่ขยับ (รวมจากหน้าสามเหลี่ยมรอบ ๆ ใช้ค่าเดียวกันทุกจุดซ้ำ → ไม่เห็นตะเข็บ)
    let acN = new Map();
    if (I) for (let t = 0; t < I.count; t += 3) {
      let a = I.getX(t), b = I.getX(t + 1), c = I.getX(t + 2);
      if (w[a] < 0 && w[b] < 0 && w[c] < 0) continue;
      let ux = P.getX(b) - P.getX(a), uy = P.getY(b) - P.getY(a), uz = P.getZ(b) - P.getZ(a),
        vx = P.getX(c) - P.getX(a), vy = P.getY(c) - P.getY(a), vz = P.getZ(c) - P.getZ(a),
        fn = [uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx];
      for (let v of [a, b, c]) if (w[v] >= 0) { let m = acN.get(w[v]) ?? acN.set(w[v], [0, 0, 0]).get(w[v]); ((m[0] += fn[0]), (m[1] += fn[1]), (m[2] += fn[2])); }
    }
    for (let i of touched) {
      let m = acN.get(w[i]); if (!m) continue;
      let l = Math.hypot(m[0], m[1], m[2]); if (!l) continue;
      let k = wt[w[i]], ox = N.getX(i), oy = N.getY(i), oz = N.getZ(i), nx = ox + (m[0] / l - ox) * k, ny2 = oy + (m[1] / l - oy) * k, nz2 = oz + (m[2] / l - oz) * k, l2 = Math.hypot(nx, ny2, nz2) || 1;
      N.setXYZ(i, nx / l2, ny2 / l2, nz2 / l2);
    }
    N.needsUpdate = !0;
    g.setAttribute("aEar", new Je(ear, 1));
    g.userData.ccsEars = C;
  }

  // v147: หางเชาเชาแยกชิ้น — หางในโมเดลติดเป็นผืนเดียวกับแผ่นหลัง (ทั้งโคนและปลาย) ขยับแล้วผิวหลังยืดตาม
  //   (1) หาส่วนหางจากรูปทรง (ผิวที่อยู่สูงกว่าแผ่นหลัง) แล้ว "รีด" ให้แนบเป็นแผ่นหลังเรียบ ๆ สีเดียวกับขนหลัง
  //   (2) สร้างหางใหม่เป็นพวงกลมฟู ม้วนขึ้นมาบนหลังแล้วพาดไปด้านข้าง (ตำแหน่งเดียวกับหางเดิม ใช้สีจากหางเดิม)
  //   หางใหม่หมุนรอบโคนหางได้อิสระ → ส่ายแล้วปลายหางยกหลุดจากหลังตามธรรมชาติ
  // v171: ความสูงผิวพื้นจริงใต้ตัวน้อง (ถนน/ทางเท้า/ลานปูสูงกว่าพื้นดิน 1–7 ซม.) — ใช้ตอนนอนหมอบไม่ให้ตัวจมลงในผิวถนน
  var ccsGndList = null, ccsGndRC = null;
  var ccsGndN = -1, ccsSurfC = new Map(), ccsSurfV = null;
  // v180: ความสูงผิวทางเท้า/ถนน/ลานปู ที่ตำแหน่ง x,z (เก็บแคชเป็นช่อง 25 ซม.) — น้องเดินบนผิวจริง ไม่จมเท้าลงในทางเท้า
  function ccsSurfY(x, z) {
    try {
      // v217: เดิมทุกครั้งที่จำนวนของในฉากเปลี่ยน (ละอองน้ำ ตัวหนังสือลอย รอยเท้า ขยะ ฯลฯ) จะสแกนทั้งฉากใหม่ + ล้างแคช → เกมกระตุกเป็นพัก ๆ
      //   ตอนนี้สแกนเฉพาะของที่เพิ่งเข้าฉาก และล้างแคชเฉพาะตอนมีพื้นผิวใหม่/พื้นผิวถูกเอาออกจริง
      if (K.children.length !== ccsGndN) (ccsGndN === -1 || !ccsGndList ? ((ccsGndList = null), ccsSurfC.clear()) : ccsGndInc(), (ccsGndN = K.children.length));
      let key = Math.round(x * 4) + "," + Math.round(z * 4), v = ccsSurfC.get(key);
      if (v !== void 0) return v;
      ccsSurfV ??= new H();
      v = Math.max(0, ccsGroundUnder(ccsSurfV.set(Math.round(x * 4) / 4, -0.05, Math.round(z * 4) / 4)));
      v = v > 0.2 ? 0 : v;
      ccsSurfC.size > 20000 && ccsSurfC.clear();
      ccsSurfC.set(key, v);
      return v;
    } catch (e) { return 0; }
  }
  var ccsGndSeen = new WeakSet(), groundCells=null;
  // Static floor meshes can span several 8 m cells. Index their world bounds once.
  function nearbyFloors(p){
    if(!groundCells){
      groundCells=new Map();
      const box=new mt();
      for(const mesh of ccsGndList){
        box.copy(mesh.geometry.boundingBox).applyMatrix4(mesh.matrixWorld);
        for(let x=Math.floor(box.min.x/8);x<=Math.floor(box.max.x/8);x++)
          for(let z=Math.floor(box.min.z/8);z<=Math.floor(box.max.z/8);z++){
            const id=x*65536+z;
            if(!groundCells.has(id))groundCells.set(id,[]);
            groundCells.get(id).push(mesh);
          }
      }
    }
    return groundCells.get(Math.floor(p.x/8)*65536+Math.floor(p.z/8))??[];
  }
  function floorGrid78(o) {
    const G = new Map(), g = o.geometry, P = g.attributes.position, I = g.index, M = o.matrixWorld, n = I ? I.count : P.count, a = new H(), b = new H(), c = new H(), mats = Array.isArray(o.material) ? null : o.material, side = mats?.side ?? Ke, flip = M.determinant() < 0 ? -1 : 1;
    for (let k = 0; k + 2 < n; k += 3) {
      const i0 = I ? I.getX(k) : k, i1 = I ? I.getX(k + 1) : k + 1, i2 = I ? I.getX(k + 2) : k + 2; a.fromBufferAttribute(P, i0).applyMatrix4(M); b.fromBufferAttribute(P, i1).applyMatrix4(M).sub(a); c.fromBufferAttribute(P, i2).applyMatrix4(M).sub(a);
      const d = b.x * c.z - c.x * b.z; if (Math.abs(d) < 1e-9) continue; const up = -d * flip; if (side === ji && up <= 0 || side === Wn && up >= 0) continue;
      const x0 = Math.floor(a.x + Math.min(0, b.x, c.x) - 1e-4), x1 = Math.floor(a.x + Math.max(0, b.x, c.x) + 1e-4), z0 = Math.floor(a.z + Math.min(0, b.z, c.z) - 1e-4), z1 = Math.floor(a.z + Math.max(0, b.z, c.z) + 1e-4); if ((x1 - x0) * (z1 - z0) > 400) { (G.big ??= []).push(a.x, a.y, a.z, b.x, b.y, b.z, c.x, c.y, c.z); continue; }
      for (let x = x0; x <= x1; x++) for (let z = z0; z <= z1; z++) { const id = x * 65536 + z; let L = G.get(id); L || G.set(id, L = []); L.push(a.x, a.y, a.z, b.x, b.y, b.z, c.x, c.y, c.z); }
    }
    return G;
  }
  function ccsGndOk(o, bb, b2) {
    if (!o.isMesh || o.isInstancedMesh || o.isSkinnedMesh || !o.geometry?.attributes?.position) return !1;
    let m = Array.isArray(o.material) ? o.material[0] : o.material;
    if (!m || m.transparent || m.isShaderMaterial || m.isMeshBasicMaterial) return !1;
    o.geometry.boundingBox || o.geometry.computeBoundingBox();
    let g = o.geometry.boundingBox;
    (bb.copy(g.min).applyMatrix4(o.matrixWorld), b2.copy(g.max).applyMatrix4(o.matrixWorld));
    let lo = Math.min(bb.y, b2.y), hi = Math.max(bb.y, b2.y);
    return hi < 0.25 && lo > -0.3 && Math.max(Math.abs(b2.x - bb.x), Math.abs(b2.z - bb.z)) > 0.8;
  }
  function ccsGndInc() {   // สแกนเฉพาะลูกของฉากที่ยังไม่เคยเห็น + ตัดพื้นที่ถูกเอาออกจากฉากแล้ว
    let bb = new H(), b2 = new H(), changed = !1;
    for (let c of K.children) {
      if (ccsGndSeen.has(c)) continue;
      ccsGndSeen.add(c);
      if (c.isPoints || c.isSprite || c.isLine) continue;
      c.updateMatrixWorld(!0);
      c.traverse((o) => { ccsGndOk(o, bb, b2) && (ccsGndList.push(o), (changed = !0)); });
    }
    let n0 = ccsGndList.length;
    ccsGndList = ccsGndList.filter((o) => { let q = o; for (; q.parent; ) q = q.parent; return q === K; });
    if(changed||ccsGndList.length!==n0){groundCells=null;ccsSurfC.clear()}
  }
  function ccsGroundUnder(p) {
    try {
      if (!ccsGndList) {
        ccsGndList = [];groundCells=null;
        let bb = new p.constructor(), b2 = new p.constructor();
        K.updateMatrixWorld(!0);
        for (let c of K.children) ccsGndSeen.add(c);
        K.traverse((o) => { ccsGndOk(o, bb, b2) && ccsGndList.push(o); });
        ccsGndRC = { ray: { origin: new p.constructor(), direction: new p.constructor(0, -1, 0) }, near: 0, far: 3, layers: { test: () => !0 }, params: { Mesh: {}, Line: { threshold: 0.1 }, Points: { threshold: 0.1 }, LOD: {}, Sprite: {} }, camera: null };
      }
      // v378: เดิมยิงเส้นไล่ทุกสามเหลี่ยมของพื้นทั้งผืน (พื้นที่รวมชิ้นแล้วมีหลายหมื่นสามเหลี่ยม) ทุกครั้งที่ใครก้าวเข้าช่องใหม่ → ตอนนี้เปิดดัชนีช่องละ 1 เมตร
      let best = -9; const hi = Math.min(p.y + 0.3, p.y + 0.5), lo = p.y - 2.5;
      for (let o of nearbyFloors(p)) {
        if (!o.visible) continue; const G = (o.fg78 ??= floorGrid78(o)), T0 = G.get(Math.floor(p.x) * 65536 + Math.floor(p.z));
        for (const T of [T0, G.big]) if (T) for (let k = 0; k < T.length; k += 9) {
          const ax = T[k], ay = T[k + 1], az = T[k + 2], x1 = T[k + 3], y1 = T[k + 4], z1 = T[k + 5], x2 = T[k + 6], y2 = T[k + 7], z2 = T[k + 8], d = x1 * z2 - x2 * z1, px = p.x - ax, pz = p.z - az, u = (px * z2 - x2 * pz) / d, v = (x1 * pz - px * z1) / d;
          if (u < -1e-6 || v < -1e-6 || u + v > 1.000001) continue; const y = ay + u * y1 + v * y2; y < hi && y > lo && y > best && (best = y);
        }
      }
      return best > -9 ? best : p.y;
    } catch (e) { return p.y; }
  }
  // v164: หางเดิมของโมเดล (พวงม้วนแบบ farm-v143) ตัดออกมาเป็นชิ้นแยก แกว่งเป็นอิสระ ยกลอยจากหลังตอนสะบัด
  //   ใต้หางรีดให้เรียบเป็นแผ่นหลัง ใช้สีขนหลังรอบ ๆ · ไม่ทาสีสะโพกขวาจากฝั่งซ้ายแล้ว (เคยทำให้ก้นเป็นปื้นเข้ม)
  var CCS_TAIL143 = !0;
  function ccsTailPrep(g, H, L, map, eyes) {
    try {
      let P = g.getAttribute("position"), N = g.getAttribute("normal"), UV = g.getAttribute("uv"), I = g.index, n = P.count, sc = H / 1.15;
      if (!I || !UV) return null;
      let yb = (x, z) => { let s0 = Math.min(1, Math.max(0, (-z / sc - 0.5) / 0.15)); return (0.895 - 2.3 * (x / sc) ** 2 - 0.2 * s0 * s0) * sc; },
        cand = new Uint8Array(n), key = new Map(), w = new Int32Array(n).fill(-1);
      for (let i = 0; i < n; i++) {
        let x = P.getX(i), y = P.getY(i), z = P.getZ(i);
        if (z > -0.66 * sc && z < -0.1 * sc && y > 0.8 * sc && y > yb(x, z) + 0.025 * sc) {
          cand[i] = 1;
          let k = Math.round(x * 1e4) + "," + Math.round(y * 1e4) + "," + Math.round(z * 1e4);
          key.has(k) || key.set(k, i); w[i] = key.get(k);
        }
      }
      let adj = new Map();
      for (let t = 0; t < I.count; t += 3) {
        let a = I.getX(t), b = I.getX(t + 1), c = I.getX(t + 2);
        if (!cand[a] || !cand[b] || !cand[c]) continue;
        for (let [u, v] of [[w[a], w[b]], [w[b], w[c]], [w[a], w[c]]]) if (u !== v) { (adj.get(u) ?? adj.set(u, []).get(u)).push(v); (adj.get(v) ?? adj.set(v, []).get(v)).push(u); }
      }
      let top = -1, ty = -9;
      for (let i of adj.keys()) P.getY(i) > ty && ((ty = P.getY(i)), (top = i));
      if (top < 0) return null;
      let comp = new Set([top]), st = [top];
      while (st.length) { let u = st.pop(); for (let v of adj.get(u) ?? []) comp.has(v) || (comp.add(v), st.push(v)); }
      if (comp.size < 300) return null;
      // เก็บตำแหน่ง/UV หางเดิมไว้ให้หางใหม่ใช้สี
      let src = [];
      for (let i of comp) src.push([P.getX(i), P.getY(i), P.getZ(i), UV.getX(i), UV.getY(i)]);
      // UV ขนหลัง (ใช้ระบายแผ่นที่รีดแล้วให้เป็นสีเดียว ไม่มีลายกระพริบ)
      // ผิวหลังรอบ ๆ (ไม่ใช่หาง ไม่ใช่รอยเท้าหาง) ไว้หยิบสีมาใช้
      let g2c = 0.03 * sc, g2 = new Map(), fpk = new Set();
      for (let i of comp) fpk.add(Math.floor(P.getX(i) / (0.025 * sc)) + "," + Math.floor(P.getZ(i) / (0.025 * sc)));
      for (let i = 0; i < n; i++) {
        if (cand[i]) continue;
        let x = P.getX(i), y = P.getY(i), z = P.getZ(i);
        if (z > -0.05 * sc || z < -0.72 * sc || Math.abs(y - yb(x, z)) > 0.04 * sc) continue;
        let k3 = Math.floor(x / (0.025 * sc)), k4 = Math.floor(z / (0.025 * sc)), near = !1;
        for (let a2 = -3; a2 <= 3 && !near; a2++) for (let b2 = -3; b2 <= 3 && !near; b2++) fpk.has(k3 + a2 + "," + (k4 + b2)) && (near = !0);
        if (near) continue;
        let kk = Math.floor(x / g2c) + "," + Math.floor(z / g2c);
        (g2.get(kk) ?? g2.set(kk, []).get(kk)).push(i);
      }
      let bu = 0, bv = 0, bd = 1e9, bx = 0, bz = -0.3 * sc, byy = yb(bx, bz);
      for (let i = 0; i < n; i++) { if (cand[i]) continue; let d = (P.getX(i) - bx) ** 2 + (P.getY(i) - byy) ** 2 + (P.getZ(i) - bz) ** 2; d < bd && ((bd = d), (bu = UV.getX(i)), (bv = UV.getY(i))); }
      // v156: รีดรอยเท้าหางเดิมให้เรียบ — น้ำหนักไล่ตามระยะจริง (ไม่เป็นช่องสี่เหลี่ยม) · UV เดิมไม่แตะ
      //   สีบริเวณนั้นคำนวณจากสีขนหลังรอบ ๆ แบบเฉลี่ยถ่วงระยะ (เนียนต่อเนื่อง ไม่เป็นปื้น/ขอบเหลี่ยม) → ใส่ไว้ใน aFixC / aFixW
      let fc = 0.03 * sc, fg = new Map();
      for (let i of comp) { let kk = Math.floor(P.getX(i) / fc) + "," + Math.floor(P.getZ(i) / fc); (fg.get(kk) ?? fg.set(kk, []).get(kk)).push(i); }
      let dFp = (x, z) => { let gx = Math.floor(x / fc), gz = Math.floor(z / fc), m = 1e9; for (let a2 = -3; a2 <= 3; a2++) for (let b2 = -3; b2 <= 3; b2++) { let l2 = fg.get(gx + a2 + "," + (gz + b2)); if (l2) for (let j of l2) m = Math.min(m, (P.getX(j) - x) ** 2 + (P.getZ(j) - z) ** 2); } return Math.sqrt(m); },
        sst = (a2, b2, x) => { let t = Math.min(1, Math.max(0, (x - a2) / (b2 - a2))); return t * t * (3 - 2 * t); },
        fixI = [], fixK = [];
      // v164: ชิ้นหางเดิม (ตำแหน่ง/ผิว/UV เดิมทั้งหมด) — คัดลอกก่อนรีดหลัง
      let tailGeo = null, tailRoot = null;
      if (CCS_TAIL143) {
        let zmn = 9;
        for (let i of comp) zmn = Math.min(zmn, P.getZ(i));
        let rs = [0, 9, 0], rc = 0;
        for (let i of comp) if (P.getZ(i) < zmn + 0.07 * sc) ((rs[0] += P.getX(i)), (rs[1] = Math.min(rs[1], P.getY(i))), (rs[2] += P.getZ(i)), rc++);
        tailRoot = [rs[0] / rc, rs[1], rs[2] / rc];
        let map2 = new Map(), tp = [], tn = [], tu = [], ta = [], ti = [], dmx = 1e-6;
        for (let i of comp) dmx = Math.max(dmx, Math.hypot(P.getX(i) - tailRoot[0], P.getY(i) - tailRoot[1], P.getZ(i) - tailRoot[2]));
        let vid = (v) => {
          let j = map2.get(v);
          if (j !== void 0) return j;
          j = tp.length / 3;
          let x = P.getX(v), y = P.getY(v), z = P.getZ(v);
          (tp.push(x, y, z), tn.push(N.getX(v), N.getY(v), N.getZ(v)), tu.push(UV.getX(v), UV.getY(v)), ta.push(Math.min(1, Math.hypot(x - tailRoot[0], y - tailRoot[1], z - tailRoot[2]) / dmx)), map2.set(v, j));
          return j;
        };
        for (let t = 0; t < I.count; t += 3) {
          let a = I.getX(t), b = I.getX(t + 1), c = I.getX(t + 2);
          if (w[a] < 0 || w[b] < 0 || w[c] < 0 || !comp.has(w[a]) || !comp.has(w[b]) || !comp.has(w[c])) continue;
          ti.push(vid(a), vid(b), vid(c));
        }
        if (ti.length > 300) {
          // v165: ฐานหาง/ชายหางที่เคยแนบหลังและสะโพกเป็นแผ่นบาง (โผล่เป็นแผ่นตอนสะบัด) → ดึงทุกจุดที่ห่างแกนหางเกินรัศมีพวงหางกลับเข้ามา
          //   แกนหาง = เส้นโค้งตามแนวหางเดิม · ได้พวงหางกลมฟูรอบแกน ไม่มีแผ่น/ครีบ
          let nv = tp.length / 3, CC = [[0, 0.72, -0.53], [0, 0.9, -0.56], [0, 1.0, -0.5], [0.03, 1.05, -0.4], [0.09, 1.04, -0.3], [0.17, 0.99, -0.26], [0.24, 0.93, -0.3]].map((q) => q.map((v) => v * sc)), cv = [];
          for (let k = 0; k < CC.length - 1; k++) for (let u = 0; u < 16; u++) { let f = u / 16, A = CC[k], B = CC[k + 1]; cv.push([A[0] + (B[0] - A[0]) * f, A[1] + (B[1] - A[1]) * f, A[2] + (B[2] - A[2]) * f, (k + f) / (CC.length - 1)]); }
          cv.push([...CC[CC.length - 1], 1]);
          let np = tp.slice();
          for (let j = 0; j < nv; j++) {
            let x = tp[j * 3], y = tp[j * 3 + 1], z = tp[j * 3 + 2], bd = 1e9, bc = cv[0];
            for (let c of cv) { let e = (c[0] - x) ** 2 + (c[1] - y) ** 2 + (c[2] - z) ** 2; e < bd && ((bd = e), (bc = c)); }
            let t = bc[3], rm = 0.14 * sc * (1 + 0.5 * Math.min(1, Math.max(0, (t - 0.12) / 0.25)) * (y < bc[1] ? 1 : 0)) * (0.8 + 0.35 * Math.sin(Math.PI * Math.min(1, t * 1.1)) + 0.3 * Math.min(1, Math.max(0, (t - 0.55) / 0.3))), dist = Math.sqrt(bd);
            if (dist <= rm) continue;
            let nd = rm + (dist - rm) * 0.2, f = nd / dist;
            ((np[j * 3] = bc[0] + (x - bc[0]) * f), (np[j * 3 + 1] = bc[1] + (y - bc[1]) * f), (np[j * 3 + 2] = bc[2] + (z - bc[2]) * f));
          }
          tp = np;
          tailGeo = new qe();
          (tailGeo.setAttribute("position", new Fe(tp, 3)), tailGeo.setAttribute("normal", new Fe(tn, 3)), tailGeo.setAttribute("uv", new Fe(tu, 2)), tailGeo.setAttribute("aT", new Fe(ta, 1)), tailGeo.setIndex(ti), tailGeo.computeVertexNormals(), tailGeo.computeBoundingSphere());   // v165: ผิวใต้หางหันลงจริง (ขนงอกลงล่าง ไม่เป็นแผ่นโล้น)
        }
      }
      if (!CCS_TAIL143 || tailGeo) for (let i = 0; i < n; i++) {
        let x = P.getX(i), y = P.getY(i), z = P.getZ(i), inC = w[i] >= 0 && comp.has(w[i]);
        if (!inC && (z > -0.05 * sc || z < -0.75 * sc || y < yb(x, z) - 0.05 * sc)) continue;
        let k = inC ? 1 : 1 - sst(0.01 * sc, 0.075 * sc, dFp(x, z));
        if (k <= 0) continue;
        let s0 = Math.min(1, Math.max(0, (-z / sc - 0.5) / 0.15)), nx = 4.6 * (x / sc), nz = -2.667 * s0, l = Math.hypot(nx, 1, nz), ty = yb(x, z) + 0.012 * sc;
        P.setY(i, y + (ty - y) * k);
        let ox = N.getX(i), oy = N.getY(i), oz = N.getZ(i), mx2 = ox + (nx / l - ox) * k, my2 = oy + (1 / l - oy) * k, mz2 = oz + (nz / l - oz) * k, l2 = Math.hypot(mx2, my2, mz2) || 1;
        N.setXYZ(i, mx2 / l2, my2 / l2, mz2 / l2);
        (fixI.push(i), fixK.push(Math.min(1, k * 1.25)));
      }
      // สีจากภาพผิวจริงของขนหลังรอบ ๆ
      let tailCol = null;
      try {
        let img = map?.image, cv = img && document.createElement("canvas");
        if (cv && img.width) {
          ((cv.width = img.width), (cv.height = img.height));
          let cx = cv.getContext("2d", { willReadFrequently: !0 });
          cx.drawImage(img, 0, 0);
          let px = cx.getImageData(0, 0, cv.width, cv.height).data, Wd = cv.width, Hd = cv.height,
            smp = (j) => { let u = ((UV.getX(j) % 1) + 1) % 1, v = ((UV.getY(j) % 1) + 1) % 1, o2 = (Math.min(Hd - 1, (v * Hd) | 0) * Wd + Math.min(Wd - 1, (u * Wd) | 0)) * 4; return [px[o2], px[o2 + 1], px[o2 + 2]].map((c) => Math.pow(c / 255, 2.2)); },
            srcs = [];
          tailCol = (u0, v0) => {   // v168: สีขนหางเดิม (เบลอ) สำหรับพวงหางใหม่
            let u = ((u0 % 1) + 1) % 1, v = ((v0 % 1) + 1) % 1, cx0 = (u * Wd) | 0, cy0 = (v * Hd) | 0, acc = [0, 0, 0], cn = 0, rp = Math.max(4, Math.round(Wd / 200));
            for (let a2 = -rp; a2 <= rp; a2 += 2) for (let b2 = -rp; b2 <= rp; b2 += 2) { let xx = Math.min(Wd - 1, Math.max(0, cx0 + a2)), yy = Math.min(Hd - 1, Math.max(0, cy0 + b2)), o2 = (yy * Wd + xx) * 4; ((acc[0] += Math.pow(px[o2] / 255, 2.2)), (acc[1] += Math.pow(px[o2 + 1] / 255, 2.2)), (acc[2] += Math.pow(px[o2 + 2] / 255, 2.2)), cn++); }
            return acc.map((c) => c / cn);
          };
          // v157: ครึ่งหลังของตัวฝั่งขวา (ที่หางเดิมพาดลงมา) ภาพผิวมีลายครีม/เส้นแปลก ๆ → ใช้สีจากฝั่งซ้ายแบบกระจกทั้งหมด (ก่อนนำไปเฉลี่ยด้วย)
          let gc = 0.03 * sc, g3 = new Map(), k3 = (x, y, z) => Math.floor(x / gc) + "," + Math.floor(y / gc) + "," + Math.floor(z / gc);
          for (let j = 0; j < n; j++) { let x = P.getX(j), z = P.getZ(j); if (x < 0.005 * sc && z < 0.05 * sc && !cand[j]) { let kk = k3(x, P.getY(j), z); (g3.get(kk) ?? g3.set(kk, []).get(kk)).push(j); } }
          // v166: สีจากฝั่งซ้ายแบบกระจก ใช้เฉพาะสะโพกขวาช่วงบนที่หางเดิมเคยพาดทับ (ภาพผิวตรงนั้นเป็นลายครีมใต้หาง) · สุ่มสีแบบเบลอ (ไม่เป็นจุดด่าง)
          let smpB = (j) => {
              let u = ((UV.getX(j) % 1) + 1) % 1, v = ((UV.getY(j) % 1) + 1) % 1, cx0 = (u * Wd) | 0, cy0 = (v * Hd) | 0, acc = [0, 0, 0], cn = 0, rp = Math.max(3, Math.round(Wd / 256));
              for (let a2 = -rp; a2 <= rp; a2 += 2) for (let b2 = -rp; b2 <= rp; b2 += 2) { let xx = Math.min(Wd - 1, Math.max(0, cx0 + a2)), yy = Math.min(Hd - 1, Math.max(0, cy0 + b2)), o2 = (yy * Wd + xx) * 4; ((acc[0] += Math.pow(px[o2] / 255, 2.2)), (acc[1] += Math.pow(px[o2 + 1] / 255, 2.2)), (acc[2] += Math.pow(px[o2 + 2] / 255, 2.2)), cn++); }
              return acc.map((c) => c / cn);
            },
            mirW = CCS_TAIL143 ? (x, y, z) => sst(0.02 * sc, 0.06 * sc, x) * sst(-0.05 * sc, -0.15 * sc, z) * sst(0.55 * sc, 0.7 * sc, y) : (x, y, z) => sst(0.0, 0.02 * sc, x) * sst(0.0, -0.1 * sc, z) * sst(0.25 * sc, 0.38 * sc, y),
            mirC = (x, y, z) => {
              let best = -1, bd3 = 1e9, mx = -x, gx = Math.floor(mx / gc), gy = Math.floor(y / gc), gz = Math.floor(z / gc);
              for (let rr = 1; rr <= 4 && best < 0; rr++)   // ตัวโมเดลไม่สมมาตรเป๊ะ → ขยายรัศมีค้นหาจนเจอ
                for (let a2 = -rr; a2 <= rr; a2++) for (let b2 = -rr; b2 <= rr; b2++) for (let c2 = -rr; c2 <= rr; c2++) { let l3 = g3.get(gx + a2 + "," + (gy + b2) + "," + (gz + c2)); if (l3) for (let j of l3) { let e = (P.getX(j) - mx) ** 2 + (P.getY(j) - y) ** 2 + (P.getZ(j) - z) ** 2; e < bd3 && ((bd3 = e), (best = j)); } }
              return best < 0 ? null : CCS_TAIL143 ? smpB(best) : smp(best);
            },
            col = (j) => { let x = P.getX(j), y = P.getY(j), z = P.getZ(j), m = mirW(x, y, z), c0 = smp(j); if (m <= 0) return c0; let c1 = mirC(x, y, z); return c1 ? c0.map((v, q) => v + (c1[q] - v) * m) : c0; };
          for (let lst of g2.values()) for (let j of lst) srcs.push([P.getX(j), P.getZ(j), col(j)]);
          let FC = new Float32Array(n * 3), FW = new Float32Array(n), R2 = (0.09 * sc) ** 2;
          fixI.forEach((i, q) => {
            let x = P.getX(i), z = P.getZ(i), acc = [0, 0, 0], ws = 0;
            for (let sr of srcs) { let e = (sr[0] - x) ** 2 + (sr[1] - z) ** 2, wt = 1 / (e + R2 * 0.15) ** 2; ((acc[0] += sr[2][0] * wt), (acc[1] += sr[2][1] * wt), (acc[2] += sr[2][2] * wt), (ws += wt)); }
            ws > 0 && (FC.set([acc[0] / ws, acc[1] / ws, acc[2] / ws], i * 3), (FW[i] = fixK[q]));
          });
          for (let i = 0; i < n; i++) {
            let x = P.getX(i), y = P.getY(i), z = P.getZ(i), m = mirW(x, y, z);
            if (m <= 0 || cand[i] && w[i] >= 0 && comp.has(w[i])) continue;
            let c1 = mirC(x, y, z); if (!c1) continue;
            let ow = FW[i], nw = Math.max(ow, m);
            FC.set([0, 1, 2].map((q) => (FC[i * 3 + q] * ow + c1[q] * (nw - ow)) / nw), i * 3);
            FW[i] = nw;
          }
          // v160: จุดสีอ่อนในภาพผิวเหนือตา (โผล่บนสันคิ้วที่ลงมาใกล้ตา) → ใช้สีขนหน้าผากเหนือขึ้นไปแทน
          if (eyes && eyes.length === 2) {
            for (let ey of eyes) {
              let acc = [0, 0, 0], ws = 0;
              for (let j = 0; j < n; j++) {
                let dx = P.getX(j) - ey[0], dy = P.getY(j) - ey[1], dz = P.getZ(j) - ey[2];
                if (Math.abs(dx) < 0.06 * H && dy > 0.085 * H && dy < 0.12 * H && Math.abs(dz) < 0.08 * H) { let c3 = smp(j); ((acc[0] += c3[0]), (acc[1] += c3[1]), (acc[2] += c3[2]), ws++); }
              }
              if (!ws) continue;
              let fc3 = acc.map((v) => v / ws);
              for (let i = 0; i < n; i++) {
                let dx = (P.getX(i) - ey[0]) / (0.07 * H), dy = (P.getY(i) - ey[1] - 0.035 * H) / (0.032 * H), dz = P.getZ(i) - ey[2];
                if (Math.abs(dz) > 0.08 * H) continue;
                let wb = Math.exp(-(dx * dx + dy * dy) * 1.2) * (P.getY(i) > ey[1] + 0.012 * H ? 1 : 0);
                if (wb < 0.02) continue;
                let ow = FW[i], nw = Math.max(ow, wb);
                FC.set([0, 1, 2].map((q) => (FC[i * 3 + q] * ow + fc3[q] * (nw - ow)) / nw), i * 3);
                FW[i] = nw;
              }
            }
          }
          (g.setAttribute("aFixC", new Je(FC, 3)), g.setAttribute("aFixW", new Je(FW, 1)));
        }
      } catch (e) { console.warn("backfix", e); }
      ((P.needsUpdate = !0), (N.needsUpdate = !0), (UV.needsUpdate = !0));
      // v168: พวงหางใหม่ทรงเดียวกับหางเดิม (ม้วนแบบ v143) แต่เป็นผิวเรียบสะอาดชิ้นเดียว อ้วนกลม วางแนบหลังตลอดแนวม้วน
      //   (หางเดิมของโมเดลมีผิวพับซ้อน/ฐานแบน → เห็นเป็นแผ่น ๆ และช่องโหว่ตอนสะบัด) · สีไล่ตามสีขนหางเดิมแต่ละช่วง
      let C = [[0, 0.74, -0.55], [0, 0.88, -0.565], [0, 0.97, -0.53], [0.015, 1.01, -0.47], [0.035, 1.0, -0.42]].map((p) => p.map((v) => v * sc)),   // v170: ตัดปลายม้วนที่ห้อยลงข้างสะโพกออก (เหลือพวงเดียวบนหลัง) ปลายมนวางบนหลัง
        cr = (t) => {
          let f = t * (C.length - 1), k = Math.min(C.length - 2, Math.floor(f)), u = f - k,
            p0 = C[Math.max(0, k - 1)], p1 = C[k], p2 = C[k + 1], p3 = C[Math.min(C.length - 1, k + 2)];
          return [0, 1, 2].map((j) => 0.5 * (2 * p1[j] + (-p0[j] + p2[j]) * u + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * u * u + (-p0[j] + 3 * p1[j] - 3 * p2[j] + p3[j]) * u * u * u));
        },
        NS = 64, NR = 24, pos = [], nor = [], uv = [], at = [], idx = [], tcol = [], tw = [],
        sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], crs = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
        nrm = (a) => { let l = Math.hypot(...a) || 1; return a.map((v) => v / l); }, dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
      let pts = [], tuv = [0, 0], tyy = -9;
      for (let s2 of src) s2[1] > tyy && ((tyy = s2[1]), (tuv = [s2[3], s2[4]]));
      for (let k = 0; k <= NS; k++) pts.push(cr(k / NS));
      let sL = [0]; for (let k = 1; k <= NS; k++) sL.push(sL[k - 1] + Math.hypot(...sub(pts[k], pts[k - 1])));
      let Ltot = sL[NS], rEnd = 0.112 * sc * 1.3, cS = Ltot - rEnd;   // v180: ปลายหางเป็นครึ่งทรงกลมจริง (ยาวเท่ารัศมี) → ขอบมนกลม ไม่เหลี่ยม
      let T0 = nrm(sub(pts[1], pts[0])), U = nrm(crs(T0, [1, 0, 0])), V;
      for (let k = 0; k <= NS; k++) {
        let t = k / NS, T = nrm(sub(pts[Math.min(NS, k + 1)], pts[Math.max(0, k - 1)]));
        U = nrm(sub(U, T.map((v) => v * dot(U, T)))); V = crs(T, U);
        let r = 0.112 * sc * (0.85 + 0.3 * Math.min(1, t / 0.4) + 0.15 * Math.min(1, Math.max(0, (t - 0.4) / 0.3))), cx = Math.max(0, (sL[k] - cS) / rEnd), cap = sL[k] > cS ? Math.sqrt(Math.max(0, 1 - cx * cx)) : 1;   // v170: พวงเดียวกลมบนหลัง   // v169: พวงเล็กลงสมส่วนแบบหางเดิม ปลายมนกลม
        r *= Math.max(cap, 0.02);
        for (let j = 0; j <= NR; j++) {
          let an = (j / NR) * Math.PI * 2, d = [0, 1, 2].map((q) => U[q] * Math.cos(an) + V[q] * Math.sin(an)),
            p = [0, 1, 2].map((q) => pts[k][q] + d[q] * r),
            nn = sL[k] > cS ? nrm([0, 1, 2].map((q) => d[q] * cap + T[q] * cx)) : d;
          pos.push(...p); nor.push(...nn); at.push(t);
          uv.push(tuv[0], tuv[1]);
          if (tailCol && src.length) {   // สีจากหางเดิมจุดที่ใกล้ที่สุด 8 จุด (เฉลี่ยให้เนียน)
            let bs = [];
            for (let s3 of src) { let e = (s3[0] - p[0]) ** 2 + (s3[1] - p[1]) ** 2 + (s3[2] - p[2]) ** 2; if (bs.length < 8 || e < bs[bs.length - 1][0]) { bs.push([e, s3]); bs.sort((a, b) => a[0] - b[0]); bs.length > 8 && bs.pop(); } }
            let cc = [0, 0, 0];
            for (let [, s3] of bs) { let c3 = tailCol(s3[3], s3[4]); ((cc[0] += c3[0]), (cc[1] += c3[1]), (cc[2] += c3[2])); }
            (tcol.push(cc[0] / bs.length, cc[1] / bs.length, cc[2] / bs.length), tw.push(1));
          }
        }
      }
      for (let k = 0; k < NS; k++) for (let j = 0; j < NR; j++) { let a = k * (NR + 1) + j, b = a + NR + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); }
      let tg = new qe();
      (tg.setAttribute("position", new Fe(pos, 3)), tg.setAttribute("normal", new Fe(nor, 3)), tg.setAttribute("uv", new Fe(uv, 2)), tg.setAttribute("aT", new Fe(at, 1)), tg.setIndex(idx), tg.computeBoundingSphere());
      if (tw.length === at.length) (tg.setAttribute("aFixC", new Fe(tcol, 3)), tg.setAttribute("aFixW", new Fe(tw, 1)));
      return { geo: tg, root: C[0] };
    } catch (e) { console.warn("tail", e); return null; }
  }
  // ติดหางใหม่ให้น้องเชาเชา (ใช้วัสดุเดียวกับตัว + คำสั่งหมุนหางของตัวเอง) พร้อมชั้นขนฟู
  function ccsTailAttach(s, u, d, p) {
    if (!s.tail) return null;
    let tm = u.clone();
    ((tm.color = u.color),
      (tm.onBeforeCompile = (v, r) => {
        (u.onBeforeCompile(v, r), (v.vertexShader = "#define CCS_TAIL\n" + v.vertexShader), (v.fragmentShader = "#define CCS_TAIL\n" + v.fragmentShader));
      }),
      (tm.customProgramCacheKey = () => "ccsTail"));
    let m = new R(s.tail.geo, tm);
    ((m.castShadow = !0), (m.receiveShadow = !0), p.add(m), ccsFurShells(m, tm, d, 16));   // v165: หางขนยาวฟู ใช้ชั้นขนถี่ขึ้น (ไม่เห็นเป็นชั้น ๆ)
    return m;
  }

  // v148: โมเดลเชาเชาต้นฉบับ "หันหน้าไปทางซ้ายราว 33°" (หัวบิดอยู่ในท่าพัก) → มองด้านข้างแล้วหน้าแบน
  //   หาลูกตาสองข้าง (ชิ้นเล็ก ๆ แยกจากตัว) แล้วหมุนหัวกลับให้ตาอยู่แนวเดียวกัน หน้าตรงกลางลำตัว · คอค่อย ๆ บิดตาม
  function ccsHeadStraight(g, H, L) {
    try {
      let P = g.getAttribute("position"), N = g.getAttribute("normal"), I = g.index, n = P.count;
      if (!I) return null;
      let key = new Map(), w = new Int32Array(n), par = new Int32Array(n);
      for (let i = 0; i < n; i++) {
        let k = Math.round(P.getX(i) * 1e4) + "," + Math.round(P.getY(i) * 1e4) + "," + Math.round(P.getZ(i) * 1e4);
        key.has(k) || key.set(k, i); w[i] = key.get(k); par[i] = i;
      }
      let fd = (a) => { while (par[a] !== a) ((par[a] = par[par[a]]), (a = par[a])); return a; };
      for (let t = 0; t < I.count; t += 3) {
        let a = fd(w[I.getX(t)]), b = fd(w[I.getX(t + 1)]), c = fd(w[I.getX(t + 2)]);
        a !== b && (par[a] = b); b = fd(b); c !== b && (par[c] = b);
      }
      let cm = new Map();
      for (let i = 0; i < n; i++) {
        let r = fd(w[i]), q = cm.get(r) ?? cm.set(r, [0, 0, 0, 0, 9, -9, 9, -9, 9, -9]).get(r), x = P.getX(i), y = P.getY(i), z = P.getZ(i);
        ((q[0] += x), (q[1] += y), (q[2] += z), q[3]++, (q[4] = Math.min(q[4], x)), (q[5] = Math.max(q[5], x)), (q[6] = Math.min(q[6], y)), (q[7] = Math.max(q[7], y)), (q[8] = Math.min(q[8], z)), (q[9] = Math.max(q[9], z)));
      }
      let eyes = [...cm.values()].filter((q) => q[3] >= 60 && q[3] <= 1500 && Math.max(q[5] - q[4], q[7] - q[6], q[9] - q[8]) < 0.09 * H && q[1] / q[3] > 0.76 * H && q[2] / q[3] > 0)
        .map((q) => [q[0] / q[3], q[1] / q[3], q[2] / q[3]]).sort((a, b) => a[0] - b[0]);
      if (eyes.length !== 2) return null;
      let dx = eyes[1][0] - eyes[0][0], dz = eyes[1][2] - eyes[0][2], ph = Math.atan2(dz, dx);
      if (Math.abs(ph) < 0.05 || Math.abs(ph) > 0.9) return null;
      let mx = (eyes[0][0] + eyes[1][0]) / 2, mz = (eyes[0][2] + eyes[1][2]) / 2,
        sc = H / 1.15, ny = 0.71 * sc, nz = 0.33 * sc,
        pz = Math.min(nz + 0.05 * sc, Math.max(nz - 0.25 * sc, mz + (mx * Math.cos(ph)) / Math.sin(ph))),
        ss = (a, b, x) => { let t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
      let fix = { ph, pz, ny, nz, H, L };
      fix.eyes = eyes.map((e) => { let qz = e[2] - pz, c = Math.cos(ph), s2 = Math.sin(ph); return [e[0] * c + qz * s2, e[1], pz - e[0] * s2 + qz * c]; });   // ตำแหน่งตาหลังหมุนหัวตรง
      for (let i = 0; i < n; i++) {
        let x = P.getX(i), y = P.getY(i), z = P.getZ(i), k = ccsHeadFixK(fix, y, z);
        if (k <= 0) continue;
        let a = ph * k, c = Math.cos(a), s2 = Math.sin(a), qx = x, qz = z - pz;
        P.setXYZ(i, qx * c + qz * s2, y, pz - qx * s2 + qz * c);
        let ox = N.getX(i), oz = N.getZ(i);
        N.setXYZ(i, ox * c + oz * s2, N.getY(i), -ox * s2 + oz * c);
      }
      ((P.needsUpdate = !0), (N.needsUpdate = !0), g.computeBoundingBox(), g.computeBoundingSphere());
      // v152: ชิ้นในปาก (ลิ้น ฟัน เหงือก = ชิ้นเล็กแยกจากตัว ใต้ตา กลางหน้า) → aMouth = 1 ใช้ย้อมม่วงดำทั้งปาก
      let em = [(fix.eyes[0][0] + fix.eyes[1][0]) / 2, (fix.eyes[0][1] + fix.eyes[1][1]) / 2, (fix.eyes[0][2] + fix.eyes[1][2]) / 2],
        mouthR = new Set(), am = new Float32Array(n);
      for (let [r, q] of cm) {
        if (q[3] < 100 || q[3] > 3000) continue;
        let cx = q[0] / q[3], cy = q[1] / q[3], cz = q[2] / q[3], k = ccsHeadFixK(fix, cy, cz), a2 = ph * k, qz = cz - pz,
          rx = cx * Math.cos(a2) + qz * Math.sin(a2), rz = pz - cx * Math.sin(a2) + qz * Math.cos(a2);
        Math.abs(rx) < 0.12 * H && cy < em[1] - 0.06 * H && cy > em[1] - 0.3 * H && rz > em[2] - 0.2 * H && mouthR.add(r);
      }
      for (let i = 0; i < n; i++) mouthR.has(fd(w[i])) && (am[i] = 1);
      g.setAttribute("aMouth", new Je(am, 1));
      fix.mouth = mouthR.size;
      return fix;
    } catch (e) { console.warn("head", e); return null; }
  }
  function ccsHeadFixK(f, y, z) {
    let ss = (a, b, x) => { let t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
    return ss(-0.1 * f.H, 0.08 * f.H, 0.8 * (y - (f.ny + 0.08 * f.H)) + 0.6 * (z - (f.nz - 0.04 * f.L))) * ss(f.ny - 0.3 * f.H, f.ny, y);
  }
  // ย้ายจุดติดของ (หมวก/แว่น/หน้ากาก) ตามหัวที่หมุนตรงแล้ว
  // v188: ใบหน้ามีชีวิต — กะพริบตาเป็นจังหวะ (บางทีกะพริบสองที) · หรี่ตาตอนดีใจ/หาว · หลับตาตอนนอน
  //   หู: ลู่ไปหลังตอนดีใจ/วิ่ง/กลัว · ตั้งชี้หน้าตอนสนใจ · สะบัดหูทีละข้างเป็นพัก ๆ · ใส่หมวกหูพับเก็บใต้หมวก
  function ccsFaceTick(n, a, e) {
    let u = n.ud, F = n.ccsFace ?? (n.ccsFace = { bl: 1.5 + Math.random() * 3, bk: 0, lid: 0, tw: 2 + Math.random() * 4, tws: 0, twk: 0, twd: 1, ea: [0, 0] });
    if (!u.uBlink) return;
    let w = a.want, sleep = w === "sleep" || !!n.ccsSleep;
    F.bl -= e;
    // v214: กลับไปกะพริบแบบ v202-203 (เปลือกตาเลื่อนลงปิดตาดำนุ่ม ๆ)
    F.bl < 0 && ((F.bk = 0.17), (F.bl = Math.random() < 0.2 ? 0.28 : 2.2 + Math.random() * 4.5));
    let bl = 0;
    F.bk > 0 && ((F.bk -= e), (bl = Math.sin(Math.min(1, Math.max(0, 1 - F.bk / 0.17)) * Math.PI)));
    { const ed = ccsEyeDrip351(n, e); ed > bl && (bl = ed); }   // v351: ฝนหยดเข้าตา
    let sq = w === "happy" || w === "roll" || w === "bellyup" ? 0.5 : w === "yawn" ? chowYawn(a.t).blink : w === "stretch" ? (a.t > 0.35 && a.t < 1.5 ? 0.85 : 0.2) : w === "howl" ? (a.t > 0.6 && a.t < 3.6 ? 0.7 : 0) : w === "beg" || w === "paw" || w === "groom" || w === "sad" ? 0.3 : w === "avert" ? 0.4 : w === "eat" || w === "drink" || w === "dig" || w === "eatfloor" ? 0.22 : w === "chewtoy" ? 0.3 : w === "bark" ? 0.12 : 0,
      tg = sleep ? 1 : w === "chin" ? Math.max(bl, 0.3 + 0.62 * chowEase(0.8, 4.5, a.t) - 0.4 * Math.max(0, Math.sin(a.t * 0.61 + 1.3)) ** 6) : Math.max(bl, sq);   // v336: คางเกย ตาปรือค่อย ๆ ปิด ลืมตาขึ้นนิดเป็นพัก
    ((F.lid += (tg - F.lid) * Math.min(1, e * (bl > 0.05 ? 45 : sleep || w === "chin" ? 2.5 : 9))), (u.uBlink.value = F.lid));
    let g = n.gait, run = g ? Math.min(1, (g.amp ?? 0) * 2.2) : 0,
      p = w === "happy" || w === "roll" || w === "beg" || w === "bellyup" || w === "paw" ? 0.5 : w === "scared" ? 0.75 : w === "sad" ? 0.65 : w === "howl" ? 0.55 : w === "alert" || w === "look" || w === "tilt" || w === "sniff" || w === "bark" ? -0.16 : sleep || w === "lie" || w === "chin" || w === "stretch" || w === "yawn" ? 0.32 : w === "dig" || w === "eat" || w === "drink" || w === "groom" || w === "eatfloor" ? 0.15 : w === "chewtoy" ? 0.4 : 0;
    n.ccsA?.sw > 0.3 && (p = 0.42);   // v190: ว่ายน้ำ หูลู่
    ((p = n.ccsHatEar ? n.ccsHatEar : p + 0.28 * run),   // v189: ใส่หมวกแล้วหูอยู่มุมคงที่ใต้หมวก (เดิมบวกท่าทางเพิ่ม → ท่านอนหูพับเกินจนโผล่ทะลุหลังหมวก)
     (F.ea[0] += (p - F.ea[0]) * Math.min(1, e * 6)), (F.ea[1] = F.ea[0]));
    F.tw -= e;
    F.tw < 0 && !sleep && ((F.tws = Math.random() < 0.5 ? 0 : 1), (F.twk = 0.24), (F.twd = Math.random() < 0.65 ? 1 : -0.6), (F.tw = Math.random() < 0.25 ? 0.4 : 2.5 + Math.random() * 5.5));
    let tw = 0;
    F.twk > 0 && ((F.twk -= e), (tw = Math.sin(Math.min(1, Math.max(0, 1 - F.twk / 0.24)) * Math.PI)));
    let t0 = F.tws === 0 ? tw : 0, t1 = F.tws === 1 ? tw : 0, hk = n.ccsHatEar ? 0.2 : 1;
    u.uEarA.value.set(F.ea[0] + 0.32 * t0 * F.twd * hk, 0.38 * t0 * hk, F.ea[1] + 0.32 * t1 * F.twd * hk, 0.38 * t1 * hk);
  }
  function ccsHeadFixObj(f, o) {
    if (!f) return;
    let x = o.position.x, y = o.position.y, z = o.position.z, a = f.ph * ccsHeadFixK(f, y, z), c = Math.cos(a), s2 = Math.sin(a), qz = z - f.pz;
    (o.position.set(x * c + qz * s2, y, f.pz - x * s2 + qz * c), (o.rotation.y = 0));
  }
  function ccsFurShells(p, u, d, n = 8) {
    let base = u.onBeforeCompile,
      list = [],
      a2c = !1;
    try { a2c = !!dn?.getContextAttributes?.()?.antialias; } catch (e) {}   // v145: มี MSAA → ขอบขนนุ่ม
    const make = (k, near) => {
      let sm = u.clone();
      ((sm.color = u.color),
        (sm.onBeforeCompile = (v, r) => {
          let df = "#define FUR_SHELL\n" + (a2c ? "#define FUR_A2C\n" : "");
          (base(v, r), (v.uniforms.uShellK = { value: k }), (v.vertexShader = df + v.vertexShader), (v.fragmentShader = df + v.fragmentShader));
        }),
        (sm.alphaToCoverage = a2c),
        a2c && ((sm.blending = 5), (sm.blendSrc = 201), (sm.blendDst = 200), (sm.blendSrcAlpha = 201), (sm.blendDstAlpha = 205)),   // v339: เขียน alpha ของเส้นขนด้วย — เดิมไม่เขียน บนจอพื้นหลังใส (ตู้เสื้อผ้า/ร้าน) ขนรอบตัวกลายเป็นขอบขาวเรืองแสง
          // สีทับปกติ แต่ไม่เขียนค่า alpha ลงจอ (ไม่ให้พื้นหลังหน้าเว็บโผล่ทะลุขน)
        (sm.customProgramCacheKey = () => "ccsFur" + (a2c ? "A" : "") + (u.customProgramCacheKey?.() === "ccsTail" ? "T" : "")));
      let m = new R(p.geometry, sm);
      ((m.castShadow = !1), (m.receiveShadow = !0), (m.visible = !0), (m.userData.noOcc = !0), (m.userData.ccsShell = !near), p.add(m));
      near && ((m.userData.ccsNear = !0), (m.visible = !1));
      return m;
    };
    for (let i = 0; i < n; i++) list.push(make((i + 1) / n));
    // v374: กล้องจ่อใกล้ (ตู้สติกเกอร์ คลินิก รับของกิน) เพิ่มชั้นขนแทรกระหว่างชั้นเดิม ขอบขนต่อเนื่องเป็นเส้น ไม่เป็นจุด ๆ
    ccsFurList.push({ list, d, p, last: null, on: 0, near: null, mk: n === 8 ? () => Array.from({ length: 8 }, (_, i) => make((i + .5) / 8, !0)) : null });
  }
  // ทุกเฟรม: เปิดชั้นขนเฉพาะน้องเชาเชาที่อยู่ใกล้กล้อง (คอม 8 ชั้น ≤ 5 ตัว · มือถือ 4 ชั้น ≤ 3 ตัว) · คำนวณความเร็วให้ขนลู่ตามการวิ่ง
  var ccsFurMobile = /Android|iPhone|iPad|Mobi/i.test(navigator.userAgent),
    ccsFurOff = !1,
    ccsFurV = new H(),
    ccsFurW = new H();
  var ccsNoTransT = 0;
  function ccsNoTrans() {
    K.traverse((o) => {
      if (!o.isMesh) return;
      for (let m of Array.isArray(o.material) ? o.material : [o.material])
        m && m.transmission > 0 && ((m.transmission = 0), (m.transparent = !0), (m.opacity = Math.min(m.opacity ?? 1, 0.45)), (m.depthWrite = !1), (m.needsUpdate = !0));
    });
  }
  function ccsFurTick(e) {
    typeof ccsChunked != "undefined" && j.started && (ccsPerfT += e) > ccsChunkNext && (ccsIdle78(700) || ccsPerfT > ccsChunkNext + 45) && ((ccsChunkNext = ccsChunkNext < 40 ? ccsChunkNext * 2 : ccsChunkNext + 60), ccsChunkInst());   // v330: แบ่งก้อนซ้ำที่ 2.5/5/10/20/40 วิ แล้วทุกนาที (ของที่โหลดทีหลัง)
    j.started && (ccsNoTransT -= e) <= 0 && ((ccsNoTransT = 4), ccsNoTrans());   // v330: วัสดุโปร่งแสงแบบหักเห (transmission) ทำให้ทั้งฉากถูกวาดซ้ำอีกรอบทุกเฟรม → เปลี่ยนเป็นโปร่งใสธรรมดา   // v182: 2.5 วิหลังเริ่มเดิน (โลกโหลดครบแล้ว)
    if (!ccsFurList.length) return;
    let cam = Lt.position;
    for (let f of ccsFurList) try {
      // v151: หมาที่ไม่ได้อยู่ในฉาก (เช่นรูปตัวอย่างในร้าน) ข้ามไป
      let top = f.p;
      while (top.parent) top = top.parent;
      if (!top.isScene) continue;
      if (top !== K) { const pv = !!f.mk && !ccsFurMobile && f.d.uPov?.value > 0; if (pv !== !!f.nr) { f.nr = pv; if (pv) f.near ??= f.mk(); for (const m of f.near ?? []) m.visible = pv; } if (f.vis !== true) { for (const shell of f.list) shell.visible = !0; f.vis = !0; } continue; }   // v338: หุ่นในหน้าร้าน/ตู้เสื้อผ้า (ฉากแยก) ขนฟูเต็มเสมอ · เดิมวัดระยะจากกล้องเกม → ไกลมาก → ปิดชั้นขน หัวเลยเล็กลีบ หมวกดูลอย
      f.p.getWorldPosition(ccsFurW);
      let vis = !ccsFurOff;
      for (let o = f.p; o && vis; o = o.parent) o.visible || (vis = !1);
      const dd=ccsFurW.distanceTo(cam);
      if(!vis){
        if(f.vis!==false)for(const shell of f.list)shell.visible=false;
        if(f.nr){f.nr=!1;for(const m of f.near??[])m.visible=!1;}
        f.vis=false;f.last=null;
        continue;
      }
      // ความเร็วในแกนของตัวหมา (ให้ปลายขนลู่ไปทางตรงข้าม)
      if (f.last && e > 0) {
        ccsFurV.subVectors(ccsFurW, f.last).divideScalar(Math.max(e, 0.001));
        let q = f.p.getWorldQuaternion(ccsFurQ).invert(),
          sc = f.p.getWorldScale(ccsFurS).x || 1;
        (ccsFurV.applyQuaternion(q).divideScalar(sc * 6).clampLength(0, 1), f.d.uFurVel.value.lerp(ccsFurV, Math.min(1, e * 6)));
      }
      ((f.last = (f.last ?? new H()).copy(ccsFurW)), (f.d.uFurT.value += e));
      let me = !1, puppy = !1;
      for (let o = f.p; o; o = o.parent) {
        if(o===Le[0]?.rig?.root)me=!0;
        if(o.userData.puppyFur)puppy=!0;
      }
      // v151: เชาเชาทุกตัว (ตัวเล็ก/ในคอก/ตามเมือง) มีขนฟูตลอด เหมือนตัวหลัก — ไม่มีจำกัดจำนวนแล้ว (เดิมสลับกันติด ๆ ดับ ๆ)
      //   ไกลมาก ๆ ใช้ชั้นขนครึ่งเดียว (ขนยังอยู่ ทรงเท่าเดิม) จะได้ไม่หนักเครื่อง · กันกระพริบด้วยช่วงระยะสองค่า
      // v182: ลดชั้นขนตามระยะ (ใกล้ครบทุกชั้น · กลาง ½ · ไกล ¼ · ไกลมาก ไม่มีชั้นขน) · ชั้นขนไม่ทำเงา (ตัวหลักทำเงาแทน) — เดิมชั้นขนทุกชั้นทำเงาด้วย หนักมาก
      // v212: เชาเชาตัวอื่น (เพื่อน/ลูกหมาในร้าน/ในบ้าน) ที่อยู่ใกล้ ขนฟูเท่าตัวหลักทุกอย่าง
      // v213: เชาเชาทุกตัวที่อยู่ในระยะมองเห็นชัด ได้ชั้นขนเท่าตัวหลักเป๊ะ (เดิมมือถือ/แท็บเล็ตห่าง 12 ม. ก็เหลือขนครึ่งเดียว → ดูตัวเกลี้ยง)
      //   ไกลมากค่อยลดเหลือ ½ แล้ว ¼ · ไม่ใช้ระดับ ⅛ แล้ว (เหลือชั้นนอกสุดชั้นเดียว ขนบางจนดูเหมือนไม่มีขน)
      let base = ccsFurMobile ? 2 : 1,
        lv = me || (puppy && dd<34) ? base : dd < (ccsFurMobile ? 26 : 34) ? base : dd < (ccsFurMobile ? 38 : 50) ? base * 2 : dd < (ccsFurMobile ? 50 : 70) ? 4 : 0;
      lv && f.list.length < 8 && (lv = Math.max(1, Math.round((lv * f.list.length) / 8)));
      if (f.lv !== lv || f.vis !== vis) {
        ((f.lv = lv), (f.vis = vis));
        f.list.forEach((m, i) => (m.visible = vis && lv > 0 && (i + 1) % lv === 0));
      }
      const nr = !1;   // v376: ขนกลับเป็นแบบเดิม (v373) ทุกระยะ · ชั้นแทรกใช้เฉพาะมุมสายตาน้องบนรถไฟเหาะ
      if (nr !== !!f.nr) { f.nr = nr; if (nr) f.near ??= f.mk(); for (const m of f.near ?? []) m.visible = nr; }
      for (let m of f.list) m.castShadow = !1;
    } catch (e) {}   // v213: ตัวไหนพัง ไม่ทำให้ตัวถัดไปไม่ได้ขน
  }
  var ccsFurQ = new At(),
    ccsFurS = new H();
  // ดีบัก: puff = ความอ้วน (สัดส่วนความสูงตัว), shells = เปิด/ปิดชั้นขน, len = ความยาวขน
  function ccsFluff(puff = 0.075, shells = !0, len = 0.03) {
    ccsFurOff = !shells;
    for (let f of ccsFurList) ((f.d.uPuff.value = puff), (f.d.uFurLen.value = len));
    return { puff, shells, len, dogs: ccsFurList.length, mobile: ccsFurMobile };
  }
