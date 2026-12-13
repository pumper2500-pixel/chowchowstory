  // ===== v271: แนวปะการังจริงใต้ทะเลน้ำตื้น (จุดดำน้ำตื้น/สน็อกเกิล) =====
  // โมเดล 5 แบบ (Sketchfab CC-BY 4.0 · ย่อแล้ว) วางเป็นกลุ่มตามจุดต่าง ๆ บนพื้นทราย ยอดต่ำกว่าผิวน้ำเสมอ
  const CCS_CORAL_KINDS = [
    { id: "coral_rainbow", w: [1.4, 2.6], weight: 3 },
    { id: "coral_aurora", w: [1.6, 2.8], weight: 3 },
    { id: "coral_brain", w: [.55, 1.2], weight: 4 },
    { id: "coral_okinawa", w: [1.1, 2.2], weight: 3 },
    { id: "coral_reef", w: [1.6, 3.2], weight: 2 },
  ];
  // แนวปะการัง: x, ระยะจากชายฝั่ง, รัศมี, จำนวน — แนวใหญ่หนาแน่น (high density reef) สลับหย่อมเล็กกระจาย · เลี่ยงแนวสะพานกลางหาด
  const CCS_CORAL_SPOTS = [
    // แนวใหญ่
    [-30, 32, 15, 38], [27, 37, 14, 34], [-70, 38, 16, 36], [66, 42, 15, 32], [-8, 50, 12, 26], [-112, 34, 13, 24], [104, 32, 12, 22],
    // หย่อมเล็ก
    [-18, 18, 5, 8], [13, 22, 4, 6], [-50, 20, 5, 7], [47, 22, 4, 6], [-88, 52, 6, 9], [86, 56, 6, 8], [-46, 54, 5, 7],
    [42, 58, 5, 7], [12, 60, 4, 5], [-130, 46, 5, 6], [128, 48, 5, 6], [-92, 22, 4, 5], [90, 18, 4, 5], [-22, 60, 4, 5],
  ];
  function ccsCoralRand(seed) {
    let x = seed;
    return () => ((x = Math.imul(x ^ (x >>> 15), 2246822507) ^ Math.imul(x ^ (x >>> 13), 3266489909)) >>> 0) / 4294967296;
  }
  async function ccsCorals() {
    const kinds = [];
    for (const k of CCS_CORAL_KINDS) {
      try {
        const gltf = await Po(Zt(k.id));
        let geo = null, mat = null, hRatio = 1;
        gltf.scene.updateMatrixWorld(!0);
        gltf.scene.traverse((o) => {
          if (!o.isMesh || geo) return;
          geo = o.geometry.clone().applyMatrix4(o.matrixWorld);
          mat = o.material;
        });
        if (!geo) continue;
        geo.computeBoundingBox();
        hRatio = geo.boundingBox.max.y;
        mat.metalness = 0; mat.roughness = .85;
        kinds.push({ ...k, geo, mat, hRatio, list: [] });
      } catch (e) { console.warn("coral", k.id, e); }
    }
    if (!kinds.length) return;
    const total = kinds.reduce((a, k) => a + k.weight, 0), rnd = ccsCoralRand(271);
    const pick = () => { let r = rnd() * total; for (const k of kinds) if ((r -= k.weight) <= 0) return k; return kinds[0]; };
    for (const [sx, sd, sr, n] of CCS_CORAL_SPOTS) {
      const clumps = Array.from({ length: Math.max(1, Math.round(n / 7)) }, () => {
        const a = rnd() * Math.PI * 2, r = Math.sqrt(rnd()) * sr * .75;
        return [Math.cos(a) * r, Math.sin(a) * r];
      });
      const count = Math.round(n * .86 * (GE ? .6 : 1));   // v272: +20%
      for (let i = 0; i < count; i++) {
        const [cx, cz] = clumps[i % clumps.length], ca = rnd() * Math.PI * 2, cr = Math.sqrt(rnd()) * Math.max(2.2, sr * .32);
        const ox = cx + Math.cos(ca) * cr, oz = cz + Math.sin(ca) * cr;
        const a = Math.atan2(oz, ox), r = Math.min(sr, Math.hypot(ox, oz));
        const x = sx + Math.cos(a) * r, z = Rt + sd + Math.sin(a) * r * .8;
        if (Math.abs(x) < 4.5 && z < Rt + 26) continue;   // ทางเดิน/ว่ายรอบสะพาน
        const bed = Lc(z), depth = Ph - bed;
        const k = pick();
        // ใกล้กลางกลุ่มก้อนใหญ่ ขอบกลุ่มก้อนเล็ก · ยอดต้องจมใต้ผิวน้ำ (≥ 45 ซม.)
        let w = k.w[0] + (k.w[1] - k.w[0]) * rnd() * (1 - .45 * r / sr);
        w = Math.min(w, Math.max(.3, (depth - .45) / Math.max(.15, k.hRatio)));
        if (w < .3) continue;
        k.list.push({ x, z, y: bed - .06 * w, w, yaw: rnd() * Math.PI * 2, tilt: (rnd() - .5) * .16 });
      }
    }
    const m = new Oe(), q = new At(), e = new Yn(), sc = new H();
    for (const k of kinds) {
      if (!k.list.length) continue;
      const inst = new di(k.geo, k.mat, k.list.length);
      k.list.forEach((c, i) => {
        e.set(c.tilt, c.yaw, c.tilt * .7); q.setFromEuler(e); sc.setScalar(c.w);
        m.compose(new H(c.x, c.y, c.z), q, sc); inst.setMatrixAt(i, m);
      });
      inst.computeBoundingSphere();
      inst.userData.noOcc = !0;
      inst.receiveShadow = !1; inst.castShadow = !1;
      K.add(inst);
    }
  }
