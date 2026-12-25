  // v181: กระบะทรายสำหรับขับถ่าย 🏖️ — ขี้เป็นที่เป็นทาง ชาวเมืองชม ได้รางวัล · อึสะสมในกระบะได้ 10 ก้อน (ตักทิ้งได้)
  //   โมเดล: "Sandbox" โดย Hene (sketchfab.com/Hene) — สัญญาอนุญาต CC-BY 4.0
  var CCS_SAND_MAX = 10,
    CCS_BOXES = [
      { id: "home", name: "หน้าบ้าน", x: -84, z: 54, m: "sandbox", w: 2.3, rot: 0.3 },
      { id: "park", name: "สวนกลางเมือง", x: -12, z: 47, m: "sandbox", w: 2.3, rot: -0.2 },
      { id: "fountain", name: "ลานน้ำพุ", x: -64, z: 46, m: "sandbox", w: 2.3, rot: 0.6 },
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
        (o.g.add(s), o.g.updateMatrixWorld(!0), (o.ready = !0), (o.top = ccsBoxSand(o, 0, 0) ?? sz.y * k), ccsBoxPiles(o), (ccsGndN = -1), ccsBoxClearPlants(o));
      });
    }
  }
  // ไม่ให้ต้นไม้หรือดอกไม้ซ้อนกับกระบะ (ซ่อนต้นที่อยู่ในกรอบกระบะ)
  function ccsBoxClearPlants(o) {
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
    let a = i * 2.39996 + 0.7, r = o.def.w * 0.31 * Math.sqrt((i + 0.6) / CCS_SAND_MAX);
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
  function ccsSandNear(p, r = 2.4) {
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
    if (n >= CCS_SAND_MAX) return (De("🏖️ กระบะนี้เต็มแล้ว (10/10) ตักอึทิ้งก่อน หรือไปกระบะอื่นนะ", 2600), ke("nope"));
    if ((z.potty ?? 0) < 30) return (De("ยังไม่ปวดอึเลย ไว้ปวดแล้วค่อยมานะ 🏖️", 1800), ke("nope"));
    ccsBoxBusy = !0;
    let [lx, lz] = ccsBoxSpot(o, n), w = new H(lx * 0.6, 0, lz * 0.6).applyAxisAngle(new H(0, 1, 0), o.g.rotation.y).add(o.g.position);
    (dog.pos.set(w.x, dog.pos.y, w.z), (dog.spd = 0), ccsActPose("search", 1.1, "potty", 1.9), rt("🏖️ ...", w.clone().setY(1.3), "cool"));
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
          `🏖️ ขี้เป็นที่! +${coin}💰 · มารยาท ${man}/100 (${ccsMannerTxt(man)})${man >= 80 && m0 < 80 ? " · ตอนนี้ชาวเมืองให้โบนัส +10💰 ทุกครั้ง!" : ""} · กระบะ ${n + 1}/${CCS_SAND_MAX}`,
          3200,
        );
      (Io(dog.rig, "none"), Ei(), _t(z), (ccsBoxBusy = !1));
    }, 2700);   // v191: เดินวนดมหาที่ก่อน แล้วค่อยย่อตัว
  }
  // ตักอึทิ้ง (ทำความสะอาดกระบะ)
  function ccsBoxClean(o) {
    let s = ccsBoxSave(), n = s.n[o.def.id] ?? 0;
    if (!n) return;
    let coin = n * 3;
    ((s.n[o.def.id] = 0), (z.money += coin), ccsMannerAdd(2), ccsBoxPiles(o), ke("pop"), rt(`🧹 สะอาด! +${coin}💰`, o.g.position.clone(), "cool"), De(`🧹 ตักอึทิ้ง ${n} ก้อน กระบะ${o.def.name}สะอาดแล้ว +${coin}💰`, 2400), Ei(), _t(z));
  }
  // ปุ่มบริบทเมื่ออยู่ใกล้กระบะ — คืนค่า true ถ้าตั้งปุ่มแล้ว
  var ccsPerfT = 0, ccsChunkNext = 2.5, ccsChunkRuns = 0;
  function ccsBoxCtx(p) {
    ccsBoxInit();
    let o = ccsSandNear(p);
    if (!o) return !1;
    let s = ccsBoxSave(), n = s.n[o.def.id] ?? 0;
    if (ccsBoxBusy) return (nt("🏖️ กำลังทำธุระ…", null, !0), !0);
    if ((z.potty ?? 0) >= 30 && n < CCS_SAND_MAX) return (nt(`💩 อึในกระบะทราย (${n}/${CCS_SAND_MAX})`, () => ccsBoxUse(o)), !0);
    if (n > 0) return (nt(`🧹 ตักอึทิ้ง ${n}/${CCS_SAND_MAX} (+${n * 3}💰)`, () => ccsBoxClean(o)), !0);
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
      ((V.fillStyle = n >= CCS_SAND_MAX ? "#B07040" : "#F2D28B"), V.fillRect((o.def.x - 1.4) * t, (o.def.z - 1.4) * t, 2.8 * t, 2.8 * t), (V.strokeStyle = "#7A4A1E"), (V.lineWidth = 1.4), V.strokeRect((o.def.x - 1.4) * t, (o.def.z - 1.4) * t, 2.8 * t, 2.8 * t));
    }
  }
  // ===== v182: ประสิทธิภาพ — แบ่ง InstancedMesh ที่กระจายทั้งเมือง (ต้นไม้ พุ่มไม้ ของประดับซ้ำ ๆ) เป็นก้อนตามพื้นที่ 32 ม.
  //   เดิมทั้งก้อนถูกวาดทุกเฟรม (รวมเงา) แม้อยู่หลังกล้อง → ตอนนี้วาดเฉพาะก้อนที่อยู่ในมุมกล้อง/เงาจริง
  var ccsChunked = !1;
  function ccsChunkInst() {
    // v330: เรียกซ้ำได้ — ต้นไม้/พุ่มไม้ที่โหลดทีหลัง (หลังเริ่มเกม) เดิมไม่ถูกแบ่งก้อนเลย ทั้งเมืองถูกวาดทุกเฟรม (~3 ล้านสามเหลี่ยม)
    ccsChunked = !0;
    if (ccsChunkRuns++ === 0) try {   // v187: โมเดลที่โหลดหลังเริ่มเกม (หมา ม้า ฯลฯ) ก็ย่อภาพผิวบนมือถือด้วย
      let n = YC([K, ...(typeof _r != "undefined" ? _r : [])]);
      n && console.log(`[perf] มือถือ: ย่อภาพผิวเพิ่ม ${n} ภาพ`);
    } catch (e) {}
    let list = [], M = new Oe(), P = new H(), cell = 32, made = 0, before = 0;
    K.updateMatrixWorld(!0);
    K.traverse((o) => o.isInstancedMesh && o.frustumCulled && o.count >= 8 && o.parent && o.instanceMatrix.usage !== 35048 && !o.userData.noChunk && o.userData.ccsChunkSeen !== o.count && !(o.userData.instRoots ?? []).some((r) => r?.userData?.occProxy) && list.push(o));
    for (let im of list) {
      im.userData.ccsChunkSeen = im.count;
      let cells = new Map(), mn = [1e9, 1e9], mx = [-1e9, -1e9];
      for (let i = 0; i < im.count; i++) {
        im.getMatrixAt(i, M);
        if (M.elements[0] === 0 && M.elements[5] === 0 && M.elements[10] === 0) continue;   // ตัวที่ซ่อนไว้ (สเกล 0)
        P.setFromMatrixPosition(M).applyMatrix4(im.matrixWorld);
        ((mn[0] = Math.min(mn[0], P.x)), (mn[1] = Math.min(mn[1], P.z)), (mx[0] = Math.max(mx[0], P.x)), (mx[1] = Math.max(mx[1], P.z)));
        let k = Math.floor(P.x / cell) + "," + Math.floor(P.z / cell);
        (cells.get(k) ?? cells.set(k, []).get(k)).push(i);
      }
      if (Math.max(mx[0] - mn[0], mx[1] - mn[1]) < cell * 1.5 || cells.size < 2) continue;
      before++;
      let roots = im.userData.instRoots, C = im.instanceColor;
      for (let idx of cells.values()) {
        let ch = new di(im.geometry, im.material, idx.length), nr = roots ? [] : null;
        idx.forEach((i, j) => {
          (im.getMatrixAt(i, M), ch.setMatrixAt(j, M));
          if (C) { let c3 = new ae(); (im.getColorAt(i, c3), ch.setColorAt(j, c3)); }
          if (roots && roots[i]) {
            nr.push(roots[i]);
            for (let e of roots[i].userData.inst ?? []) e.im === im && e.i === i && ((e.im = ch), (e.i = j));
          }
        });
        ((ch.castShadow = im.castShadow), (ch.receiveShadow = im.receiveShadow), (ch.renderOrder = im.renderOrder), (ch.name = im.name), Object.assign(ch.userData, im.userData), nr && (ch.userData.instRoots = nr));
        (ch.position.copy(im.position), ch.quaternion.copy(im.quaternion), ch.scale.copy(im.scale), (ch.matrixAutoUpdate = im.matrixAutoUpdate), ch.updateMatrix());
        (ch.instanceMatrix.needsUpdate = !0), C && (ch.instanceColor.needsUpdate = !0);
        (ch.userData.ccsChunkSeen = ch.count, ch.computeBoundingSphere(), ch.computeBoundingBox?.(), im.parent.add(ch), made++);
      }
      im.parent.remove(im);
    }
    console.log("ccsChunkInst", before, "→", made);
  }
  // v186: ต่อจอยแล้วบอกให้รู้ (ปุ่มทุกปุ่มใช้จอยได้)
  try {
    window.addEventListener("gamepadconnected", (e) => {
      try {
        typeof De == "function" && De("🎮 เชื่อมต่อจอยแล้ว · ปุ่มบนจอเปลี่ยนเป็นปุ่มจอยให้แล้ว", 2600);
      } catch (_) {}
    });
  } catch (_) {}
