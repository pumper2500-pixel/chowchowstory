  // ===== v333: ⚡ ประสิทธิภาพบน PC =====
  //  1) ของที่ไม่ขยับ (บ้าน ร้าน ต้นไม้ รั้ว ของตกแต่ง ~1 หมื่นชิ้น) ไม่ต้องคำนวณตำแหน่งใหม่ทุกเฟรม
  //     เดิม: ทุกเฟรม three.js คำนวณเมทริกซ์ทุกชิ้นในฉากใหม่หมด (ฉากหลักสั่งคำนวณลูกทั้งหมดซ้ำ)
  //     ใหม่: ชิ้นที่นิ่งเกิน 6 วิ "แช่" ไว้ · เช็กแบบเบา ๆ วนทีละช่วงว่าชิ้นที่แช่ถูกขยับไหม ถ้าขยับคืนให้คำนวณปกติ
  //  2) ของชิ้นเล็กที่อยู่ไกลจนมองแทบไม่เห็น ไม่ต้องวาด (ลดจำนวนครั้งที่สั่งวาด) — ใช้ layer ซ่อน ไม่ไปยุ่งกับ visible ของเกม
  var ccsPF = { on: !0, t: 0, snap: null, fo: [], fv: [], top: [], tv: [], fset: new Set(), keep: new WeakSet(), next: 8, wi: 0, cull: [], ci: 0, stats: { frozen: 0, thawed: 0 } };
  function ccsPFSkip(o) { return o.isBone || o.isCamera || o.isLight || o.isPoints || o.isSprite || o.isLine; }
  // เก็บค่าตำแหน่ง/หมุน/ขนาด ของทุกชิ้นที่ยังคำนวณอยู่ (ไม่รวมกระดูก — กระดูกจัดการแยกใน ccsMixLod)
  //   ไม่แช่ตัวคน/สัตว์ทั้งตัว (ราก → โมเดล) เพราะยืนนิ่งแล้วเดินต่อบ่อย · ไม่แช่ชิ้นที่เคยขยับแล้ว
  function ccsPFSnap() {
    let L = [];
    K.traverse((o) => { o.isSkinnedMesh && o.traverseAncestors((p) => ccsPF.keep.add(p)); });
    let walk = (o) => {
      if (ccsPFSkip(o)) return;
      if (o !== K && o.matrixAutoUpdate && !ccsPF.fset.has(o) && !ccsPF.keep.has(o)) { let p = o.position, q = o.quaternion, sc = o.scale; L.push(o, p.x, p.y, p.z, q.x, q.y, q.z, q.w, sc.x, sc.y, sc.z); }
      for (let c of o.children) walk(c);
    };
    walk(K);
    return L;
  }
  function ccsPFSame(o, v, i) {
    let p = o.position, q = o.quaternion, sc = o.scale;
    return p.x === v[i] && p.y === v[i + 1] && p.z === v[i + 2] && q.x === v[i + 3] && q.y === v[i + 4] && q.z === v[i + 5] && q.w === v[i + 6] && sc.x === v[i + 7] && sc.y === v[i + 8] && sc.z === v[i + 9];
  }
  function ccsPFFreeze() {
    let S = ccsPF.snap, n = 0;
    for (let k = 0; k < S.length; k += 11) {
      let o = S[k];
      if (!o.parent || !o.matrixAutoUpdate || !ccsPFSame(o, S, k + 1)) continue;
      o.updateMatrix(); o.matrixAutoUpdate = !1;
      if (o.parent === K) { ccsPF.top.push(o); for (let q = 1; q < 11; q++) ccsPF.tv.push(S[k + q]); }   // ชิ้นบนสุดของฉาก (ลูกบอล ของที่หยิบได้) เช็กทุกเฟรม ขยับแล้วตามทันที
      else { ccsPF.fo.push(o); for (let q = 1; q < 11; q++) ccsPF.fv.push(S[k + q]); }
      ccsPF.fset.add(o); n++;
      // ชิ้นเล็กที่นิ่ง: เข้าคิวซ่อนตามระยะ
      if (o.isMesh && !o.isInstancedMesh && !o.isSkinnedMesh && o.geometry) {
        let g = o.geometry; g.boundingSphere || g.computeBoundingSphere();
        let bs = g.boundingSphere;
        if (bs && isFinite(bs.radius)) {
          o.updateWorldMatrix(!0, !1);
          let r = bs.radius * o.matrixWorld.getMaxScaleOnAxis(), c = bs.center.clone().applyMatrix4(o.matrixWorld);
          let d = r < 0.12 ? 28 : r < 0.3 ? 42 : r < 0.7 ? 62 : r < 1.5 ? 95 : 0;
          r < 0.1 && o.castShadow && ((o.castShadow = !1), (ccsPF.stats.noShadow = (ccsPF.stats.noShadow ?? 0) + 1));   // ของจิ๋ว (<20 ซม.) เงาแทบมองไม่เห็น ไม่ต้องวาดลงแผนที่เงา
          d && ccsPF.cull.push([o, c.x, c.y, c.z, d * d, 0, r < 0.3 && o.castShadow ? 1 : 0, 0]);   // [6]=เงาจางตามระยะ [7]=ปิดเงาอยู่
        }
      }
    }
    ccsPF.stats.frozen += n;
    ccsPF.snap = null;
  }
  function ccsPFThaw(k) {   // ชิ้นที่แช่ไว้ถูกขยับ → คำนวณใหม่ทันที แล้วให้คำนวณปกติตลอดไป
    let o = ccsPF.fo[k];
    o.matrixAutoUpdate = !0; o.updateMatrix(); o.matrixWorldNeedsUpdate = !0;
    ccsPF.fset.delete(o); ccsPF.keep.add(o); ccsPF.stats.thawed++;
    let last = ccsPF.fo.length - 1;   // ย้ายตัวสุดท้ายมาแทนที่
    ccsPF.fo[k] = ccsPF.fo[last]; ccsPF.fo.length = last;
    for (let q = 0; q < 10; q++) ccsPF.fv[k * 10 + q] = ccsPF.fv[last * 10 + q];
    ccsPF.fv.length = last * 10;
    let ci = ccsPF.cull.findIndex((c) => c[0] === o);
    if (ci >= 0) { ccsPF.cull[ci][5] && o.layers.enable(0); ccsPF.cull.splice(ci, 1); }
  }
  function ccsPFTick(dt) {
    if (!ccsPF.on || typeof K == "undefined") return;
    ccsPF.t += dt;
    if (K.matrixAutoUpdate) { K.updateMatrix(); K.matrixAutoUpdate = !1; K.updateMatrixWorld(!0); }   // ฉากหลักไม่ขยับ → ไม่ต้องบังคับคำนวณลูกทั้งหมดใหม่
    ccsPF.t > 4 && !ccsPF.warm && ccsPFWarm();
    // วนรอบ: เก็บค่า → 6 วิต่อมา ชิ้นไหนไม่เปลี่ยนก็แช่ · ทำซ้ำทุก 45 วิ เผื่อของที่สร้างใหม่
    if (!ccsPF.snap && ccsPF.t > ccsPF.next) { ccsPF.snap = ccsPFSnap(); ccsPF.snapT = ccsPF.t; }
    else if (ccsPF.snap && ccsPF.t - ccsPF.snapT > 6) { ccsPFFreeze(); ccsPF.next = ccsPF.t + 45; }
    // ชิ้นบนสุด: เช็กครบทุกเฟรม
    { let T = ccsPF.top, TV = ccsPF.tv, w = 0;
      for (let k = 0; k < T.length; k++) {
        let o = T[k];
        if (!o.matrixAutoUpdate && ccsPFSame(o, TV, k * 10)) { if (w !== k) { T[w] = o; for (let q = 0; q < 10; q++) TV[w * 10 + q] = TV[k * 10 + q]; } w++; continue; }
        o.matrixAutoUpdate = !0; o.updateMatrix(); o.matrixWorldNeedsUpdate = !0; ccsPF.fset.delete(o); ccsPF.keep.add(o); ccsPF.stats.thawed++;
      }
      T.length = w; TV.length = w * 10; }
    // เช็กชิ้นที่แช่ทีละช่วง (~1,200 ชิ้นต่อเฟรม ครบรอบใน ~8 เฟรม)
    let F = ccsPF.fo, V = ccsPF.fv, n = F.length, N = Math.min(n, 1200);
    for (let c = 0; c < N && F.length; c++) {
      let k = ccsPF.wi = (ccsPF.wi + 1) % F.length, o = F[k];
      if (o.matrixAutoUpdate || !ccsPFSame(o, V, k * 10)) ccsPFThaw(k);
    }
    // ซ่อนชิ้นเล็กที่ไกล (ตรวจทีละช่วง ~800 ชิ้นต่อเฟรม)
    let C = ccsPF.cull, cam = Lt.position, M = Math.min(C.length, 800);
    for (let k = 0; k < M; k++) {
      ccsPF.ci = (ccsPF.ci + 1) % C.length;
      let c = C[ccsPF.ci], o = c[0];
      if (o.layers.mask !== 1 && !c[5]) continue;   // เกมใช้ layer อื่นกับชิ้นนี้อยู่ ไม่ยุ่ง
      let dx = c[1] - cam.x, dy = c[2] - cam.y, dz = c[3] - cam.z, far = dx * dx + dy * dy + dz * dz > c[4];
      if (far && !c[5]) { o.layers.disable(0); c[5] = 1; }
      else if (!far && c[5]) { o.layers.enable(0); c[5] = 0; }
      if (c[6]) {   // ของเล็ก (<60 ซม.) ไกลจากน้องเกิน 14 ม.: เงาเล็กมากบนแผนที่เงา ไม่ต้องวาดเงา
        let P = Le?.[0]?.pos ?? cam, ex = c[1] - P.x, ez = c[3] - P.z, off = ex * ex + ez * ez > 196;
        if (off !== !!c[7]) { o.castShadow = !off; c[7] = off ? 1 : 0; }
      }
    }
  }
  // 3) คอมไพล์ shader ล่วงหน้าตอนเริ่มเกม (รวมของที่ซ่อนอยู่ เช่น ในร้าน/ในบ้าน)
  //    เดิม: เดินเข้าที่ใหม่ครั้งแรกแล้วกระตุกสั้น ๆ เพราะต้องคอมไพล์ shader ของสิ่งที่เพิ่งเห็น (ทั้งเกมมี ~500 แบบ)
  function ccsPFWarm() {
    if (ccsPF.warm || typeof dn == "undefined" || !dn.compileAsync) return;
    ccsPF.warm = 1;
    let hid = [], t0 = performance.now(), n0 = dn.info.programs?.length ?? 0;
    K.traverse((o) => { o.visible || (hid.push(o), (o.visible = !0)); });
    let p;
    try { p = dn.compileAsync(K, Lt); } catch (e) {}
    for (let o of hid) o.visible = !1;   // คืนค่าทันทีในเฟรมเดียวกัน (ยังไม่มีการวาด)
    ccsPF.stats.warm = { sync: Math.round(performance.now() - t0), before: n0 };
    p?.then?.(() => { ccsPF.stats.warm.after = dn.info.programs?.length ?? 0; ccsPF.stats.warm.total = Math.round(performance.now() - t0); });
  }
