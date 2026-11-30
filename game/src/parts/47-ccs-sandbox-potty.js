  // v181: กระบะทรายสำหรับขับถ่าย 🏖️ — ขี้เป็นที่เป็นทาง ชาวเมืองชม ได้รางวัล · อึสะสมในกระบะได้ 10 ก้อน (ตักทิ้งได้)
  //   โมเดล: "Sandbox" โดย Hene (sketchfab.com/Hene) และ "Playground Sandbox" โดย 3DLandskap.no (sketchfab.com/3dlandskap) — สัญญาอนุญาต CC-BY 4.0
  var CCS_BOX_MAX = 10,
    CCS_BOXES = [
      { id: "home", name: "หน้าบ้าน", x: -84, z: 54, m: "sandbox", w: 2.3, rot: 0.3 },
      { id: "park", name: "สวนกลางเมือง", x: -12, z: 47, m: "sandbox", w: 2.3, rot: -0.2 },
      { id: "fountain", name: "ลานน้ำพุ", x: -64, z: 46, m: "sandbox2", w: 2.4, rot: 0.6, top: 0.17 },
    ],
    CCS_BOX_MILE = [
      [5, 100, "🥉 ขี้เป็นที่ครบ 5 ครั้ง! ชาวเมืองฝากรางวัล +100💰"],
      [15, 250, "🥈 ครบ 15 ครั้ง! น้องมีมารยาทมาก +250💰"],
      [30, 600, "🥇 ครบ 30 ครั้ง! ได้ฉายา “น้องมารยาทงาม” +600💰"],
      [60, 1200, "🏆 ครบ 60 ครั้ง! ทูตความสะอาดประจำเมือง +1200💰"],
    ],
    ccsBoxObjs = null,
    ccsBoxBusy = !1;
  function ccsBoxSave() {
    let s = (z.sbox ??= { n: {}, uses: 0, streak: 0, best: 0, manner: 50, mile: 0 });
    s.n ??= {};
    s.manner ??= 50;
    return s;
  }
  function ccsBoxInit() {
    if (ccsBoxObjs) return;
    ccsBoxObjs = [];
    let packs = {};
    for (let b of CCS_BOXES) {
      let o = { def: b, g: new J(), piles: new J(), meshes: [], top: 0.16, ready: !1 };
      o.g.position.set(b.x, Math.max(0, Cr ? Cr.heightAt(b.x, b.z) : 0), b.z);
      o.g.rotation.y = b.rot;
      (o.g.add(o.piles), K.add(o.g), ccsBoxObjs.push(o));
      (packs[b.m] ??= Po(Zt(b.m)).catch((e) => (console.warn("sandbox", e), null))).then((gl) => {
        if (!gl) return;
        let s = gl.scene.clone(!0);
        s.updateMatrixWorld(!0);
        let bb = new mt().setFromObject(s), sz = bb.getSize(new H()), c = bb.getCenter(new H()), k = b.w / Math.max(sz.x, sz.z);
        (s.position.set(-c.x * k, (b.top ?? 0.15) - bb.max.y * k, -c.z * k), s.scale.multiplyScalar(k));   // ฝังกระบะลงดิน ให้ขอบสูงพอดีก้าวข้าม (~15 ซม.)
        s.traverse((m) => {
          if (!m.isMesh) return;
          ((m.castShadow = !0), (m.receiveShadow = !0), o.meshes.push(m));
          for (let mt2 of Array.isArray(m.material) ? m.material : [m.material]) mt2 && ((mt2.transparent = !1), mt2.envMapIntensity !== void 0 && (mt2.envMapIntensity = 0.6));
        });
        (o.g.add(s), o.g.updateMatrixWorld(!0), (o.ready = !0), (o.top = ccsBoxSand(o, 0, 0) ?? sz.y * k), ccsBoxPiles(o), (ccsGndN = -1), ccsBoxClearGrass(o));
      });
    }
  }
  // ไม่ให้หญ้า/ดอกไม้ขึ้นในกระบะ (ซ่อนต้นที่อยู่ในกรอบกระบะ)
  function ccsBoxClearGrass(o) {
    try {
      let M = new Oe(), Z = new Oe().makeScale(0, 0, 0), P = new H(), r = o.def.w * 0.5 + 0.35, c = Math.cos(-o.def.rot), sn = Math.sin(-o.def.rot);
      K.traverse((m) => {
        if (!m.isInstancedMesh || o.g.getObjectById(m.id)) return;
        m.updateMatrixWorld();
        let ch = 0;
        for (let i = 0; i < m.count; i++) {
          m.getMatrixAt(i, M);
          P.setFromMatrixPosition(M).applyMatrix4(m.matrixWorld);
          let dx = P.x - o.def.x, dz = P.z - o.def.z, lx = dx * c - dz * sn, lz = dx * sn + dz * c;
          Math.abs(lx) < r && Math.abs(lz) < r && P.y < 1.5 && (m.setMatrixAt(i, Z), (ch = 1));
        }
        ch && (m.instanceMatrix.needsUpdate = !0);
      });
    } catch (e) {}
  }
  // ระดับผิวทรายในกระบะ (ยิงเส้นลงที่ตำแหน่งในกระบะ) — พิกัดภายในกระบะ (เมตร)
  var ccsBoxRC = null;
  function ccsBoxSand(o, lx, lz) {
    if (!o.ready) return null;
    ccsBoxRC ??= { ray: { origin: new H(), direction: new H(0, -1, 0) }, near: 0, far: 3, layers: { test: () => !0 }, params: { Mesh: {}, Line: { threshold: 0.1 }, Points: { threshold: 0.1 }, LOD: {}, Sprite: {} }, camera: null };
    let p = new H(lx, 0, lz).applyAxisAngle(new H(0, 1, 0), o.g.rotation.y).add(o.g.position);
    ccsBoxRC.ray.origin.set(p.x, p.y + 1.5, p.z);
    let best = null, h = [];
    for (let m of o.meshes) { h.length = 0; m.raycast(ccsBoxRC, h); for (let q of h) (best === null || q.point.y > best) && (best = q.point.y); }
    return best === null ? null : best - o.g.position.y;
  }
  // จุดวางอึในกระบะ (คงที่ตามลำดับ ไม่ทับกัน)
  function ccsBoxSpot(o, i) {
    let a = i * 2.39996 + 0.7, r = o.def.w * 0.31 * Math.sqrt((i + 0.6) / CCS_BOX_MAX);
    return [Math.cos(a) * r, Math.sin(a) * r];
  }
  function ccsBoxPiles(o) {
    for (let c of [...o.piles.children]) o.piles.remove(c);
    let n = ccsBoxSave().n[o.def.id] ?? 0;
    for (let i = 0; i < n; i++) {
      let [lx, lz] = ccsBoxSpot(o, i), p = l3();
      p.scale.setScalar(0.5 + ((i * 7) % 3) * 0.06);
      p.position.set(lx, (ccsBoxSand(o, lx, lz) ?? o.top) - 0.02, lz);   // จมทรายนิด ๆ
      p.rotation.y = i * 1.7;
      o.piles.add(p);
    }
  }
  function ccsBoxNear(p, r = 2.4) {
    if (!ccsBoxObjs) return null;
    let best = null, bd = r;
    for (let o of ccsBoxObjs) { let d = Math.hypot(p.x - o.def.x, p.z - o.def.z); d < bd && ((bd = d), (best = o)); }
    return best;
  }
  function ccsMannerTxt(m) {
    return m >= 85 ? "มารยาทงาม ✨" : m >= 65 ? "มารยาทดี 👍" : m >= 40 ? "ปกติ" : "ชาวเมืองเริ่มบ่น 😤";
  }
  function ccsMannerAdd(v) {
    let s = ccsBoxSave();
    s.manner = Math.max(0, Math.min(100, s.manner + v));
    return s.manner;
  }
  var CCS_BOX_PRAISE = ["👏 เก่งมาก ขี้เป็นที่เป็นทาง!", "😊 น้องมีมารยาทจัง", "🌸 เมืองเราสะอาดเพราะน้องเลย", "💯 แบบนี้แหละเด็กดี!", "🥰 ชาวเมืองชอบน้องมาก"];
  // ใช้กระบะ: เดินเข้ากลางกระบะ นั่งยอง ๆ แล้วอึ ได้รางวัล
  function ccsBoxUse(o) {
    let dog = Le[0], s = ccsBoxSave(), n = s.n[o.def.id] ?? 0;
    if (!dog || ccsBoxBusy) return;
    if (n >= CCS_BOX_MAX) return (De("🏖️ กระบะนี้เต็มแล้ว (10/10) ตักอึทิ้งก่อน หรือไปกระบะอื่นนะ", 2600), ke("nope"));
    if ((z.potty ?? 0) < 30) return (De("ยังไม่ปวดอึเลย ไว้ปวดแล้วค่อยมานะ 🏖️", 1800), ke("nope"));
    ccsBoxBusy = !0;
    let [lx, lz] = ccsBoxSpot(o, n), w = new H(lx * 0.6, 0, lz * 0.6).applyAxisAngle(new H(0, 1, 0), o.g.rotation.y).add(o.g.position);
    (dog.pos.set(w.x, dog.pos.y, w.z), (dog.spd = 0), Io(dog.rig, "sit"), rt("🏖️ ...", w.clone().setY(1.3), "cool"));
    setTimeout(() => {
      (s.n[o.def.id] = n + 1), (z.potty = 0), (s.uses += 1), (s.streak += 1), (s.best = Math.max(s.best, s.streak));
      let m0 = s.manner, man = ccsMannerAdd(8), coin = 15 + (man >= 80 ? 10 : 0) + Math.min(10, Math.floor(s.streak / 3) * 2);
      ((z.money += coin), (j.score += 8), ke("coin"), ccsBoxPiles(o));
      rt(`💩✨ +${coin}💰`, w.clone().setY(1.4), "cool");
      setTimeout(() => rt(CCS_BOX_PRAISE[Math.floor(Math.random() * CCS_BOX_PRAISE.length)], o.g.position.clone().add(new H(0.8, 0, 0.6)), ""), 700);
      let mile = CCS_BOX_MILE.find((q) => q[0] === s.uses);
      if (mile) ((z.money += mile[1]), (s.mile = s.uses), setTimeout(() => (De(mile[2], 3600), ke("quest"), typeof ccsSparkle == "function" && ccsSparkle(dog.pos, 16)), 1300));
      else
        De(
          `🏖️ ขี้เป็นที่! +${coin}💰 · มารยาท ${man}/100 (${ccsMannerTxt(man)})${man >= 80 && m0 < 80 ? " · ตอนนี้ชาวเมืองให้โบนัส +10💰 ทุกครั้ง!" : ""} · กระบะ ${n + 1}/${CCS_BOX_MAX}`,
          3200,
        );
      (Io(dog.rig, "none"), Ei(), _t(z), (ccsBoxBusy = !1));
    }, 1500);
  }
  // ตักอึทิ้ง (ทำความสะอาดกระบะ)
  function ccsBoxClean(o) {
    let s = ccsBoxSave(), n = s.n[o.def.id] ?? 0;
    if (!n) return;
    let coin = n * 3;
    ((s.n[o.def.id] = 0), (z.money += coin), ccsMannerAdd(2), ccsBoxPiles(o), ke("pop"), rt(`🧹 สะอาด! +${coin}💰`, o.g.position.clone(), "cool"), De(`🧹 ตักอึทิ้ง ${n} ก้อน กระบะ${o.def.name}สะอาดแล้ว +${coin}💰`, 2400), Ei(), _t(z));
  }
  // ปุ่มบริบทเมื่ออยู่ใกล้กระบะ — คืนค่า true ถ้าตั้งปุ่มแล้ว
  function ccsBoxCtx(p) {
    ccsBoxInit();
    let o = ccsBoxNear(p);
    if (!o) return !1;
    let s = ccsBoxSave(), n = s.n[o.def.id] ?? 0;
    if (ccsBoxBusy) return (nt("🏖️ กำลังทำธุระ…", null, !0), !0);
    if ((z.potty ?? 0) >= 30 && n < CCS_BOX_MAX) return (nt(`💩 อึในกระบะทราย (${n}/${CCS_BOX_MAX})`, () => ccsBoxUse(o)), !0);
    if (n > 0) return (nt(`🧹 ตักอึทิ้ง ${n}/${CCS_BOX_MAX} (+${n * 3}💰)`, () => ccsBoxClean(o)), !0);
    return (nt(`🏖️ กระบะทรายสะอาด · มารยาท ${s.manner}/100`, null, !0), !0);
  }
  // อึนอกกระบะ: บนถนน/ลานเมือง = ชาวเมืองบ่น มารยาทลด · บนหญ้าทั่วไป = ไม่เสียแต่ไม่ได้รางวัล
  function ccsBoxOutside(onRoad, forced) {
    let s = ccsBoxSave();
    s.streak = 0;
    if (onRoad) {
      let m = ccsMannerAdd(forced ? -10 : -15);
      setTimeout(() => De(`😤 ชาวเมืองบ่น: “ใครปล่อยอึกลางทางเนี่ย!” มารยาท ${m}/100 · ไปกระบะทราย 🏖️ คราวหน้านะ`, 3200), 2500);
    } else if (forced) ccsMannerAdd(-3);
  }
  function ccsBoxMap(V, t) {
    if (!ccsBoxObjs) return;
    for (let o of ccsBoxObjs) {
      let n = ccsBoxSave().n[o.def.id] ?? 0;
      ((V.fillStyle = n >= CCS_BOX_MAX ? "#B07040" : "#F2D28B"), V.fillRect((o.def.x - 1.4) * t, (o.def.z - 1.4) * t, 2.8 * t, 2.8 * t), (V.strokeStyle = "#7A4A1E"), (V.lineWidth = 1.4), V.strokeRect((o.def.x - 1.4) * t, (o.def.z - 1.4) * t, 2.8 * t, 2.8 * t));
    }
  }
