  // ===== v361: ข้ามกลุ่มวัตถุที่อยู่นอกจอทั้งก้อน =====
  // เดิมทุกเฟรมต้องไล่ดูวัตถุราว 14,000 ชิ้น 3 รอบ (คำนวณตำแหน่ง · เลือกของที่จะวาด · เงา) ทั้งที่เห็นจริงแค่บางส่วน ซีพียูเลยถ่วงเฟรมเรต
  // ตอนนี้เช็กทรงกลมครอบกลุ่มครั้งเดียว ถ้าไม่อยู่ในมุมกล้องและไม่อยู่ในเขตเงา ก็ข้ามทั้งก้อน · ใช้เฉพาะรอบวาดหลักของเมือง กล้องอื่น (รูปถ่าย ฝน แผนที่) เห็นครบเหมือนเดิม
  // ตัวกลุ่มเองยังอยู่ที่เดิมไหม (ดวงไฟ/ของที่ถูกย้ายทั้งก้อนต้องตามทันทีในเฟรมนั้น)
  const same78 = (o) => { const c = o.__c78, p = o.position, q = o.quaternion, k = o.scale; return !!c && o.children.length > 0 && c[0] === p.x && c[1] === p.y && c[2] === p.z && c[3] === q._x && c[4] === q._y && c[5] === q._z && c[6] === q._w && c[7] === k.x && c[8] === k.y && c[9] === k.z; };
  const SKP = { on: 0, L: [], i: 0, n: 0, v: new H(), c: new H(), t: new H(), s: new Sn(), base: null };
  function skpInit() {
    SKP.L = E1.filter((e) => e.o.parent === K && !e.keep); SKP.i = 0;
    for (const e of SKP.L) {
      e.pad = 1.5; e.ok = !0;
      for (const m of e.meshes) {
        if (m.isInstancedMesh && m.instanceMatrix.usage === 35048) e.ok = !1;
        if (m.isPoints || m.isSprite || (!m.frustumCulled && !(m.isInstancedMesh && !m.material.isShaderMaterial))) e.pad = 7;   // ควัน ไอน้ำ ประกาย ลอยออกนอกทรงกลมได้
      }
      skpCheck(e);
    }
    if (!SKP.base) {
      SKP.base = K.updateMatrixWorld;
      K.updateMatrixWorld = function (f) {
        if (!SKP.on) return SKP.base.call(this, f);
        this.matrixAutoUpdate && this.updateMatrix(); this.matrixWorldNeedsUpdate && (this.matrixWorld.copy(this.matrix), this.matrixWorldNeedsUpdate = !1);
        // v378: กลุ่มที่อยู่นิ่งมานาน (ตึก รั้ว ป้าย) ตรวจสลับกันทุก 6 เฟรม — ถ้าเริ่มขยับ กลับมาคำนวณทุกเฟรมทันที
        const c = this.children, F = SKP.f = (SKP.f ?? 0) + 1; MV78.on = !0;
        try { for (let i = 0; i < c.length; i++) { const o = c[i]; if (o.__sc === !0 && o.__ss === !0 || !f && o.__st78 > 240 && (i + F) % 6 && same78(o)) continue; const n = MV78.n, h = MV78.h; o.updateMatrixWorld(f); o.__st78 = MV78.n === n && MV78.h === h ? (o.__st78 | 0) + 1 : 0; } } finally { MV78.on = !1; }
      };
    }
  }
  function skpCheck(e) {   // ลูกในกลุ่มยังอยู่ในทรงกลมไหม (สัตว์ที่บิน/ว่ายออกไปไกลจากจุดตั้งต้นของกลุ่ม จะไม่ถูกข้าม)
    const c = SKP.c.copy(e.o.position).add(e.d); e.o.updateMatrixWorld(); let ok = !0;
    for (const m of e.meshes) {
      const g = m.isInstancedMesh ? m : m.geometry; if (!g || !m.matrixWorld) continue; g.boundingSphere || g.computeBoundingSphere?.(); const b = g.boundingSphere; if (!b || !isFinite(b.radius)) continue;
      SKP.s.copy(b).applyMatrix4(m.matrixWorld); if (SKP.s.center.distanceTo(c) + (m.isSkinnedMesh ? 0 : SKP.s.radius) > e.r * 1.02 + e.pad) { ok = !1; break; }
    }
    e.fit = ok;
  }
  function skpOn(shadow) {
    if (!SKP.L.length || window.__noskip) return;
    for (let k = 0; k < 5; k++) { const e = SKP.L[SKP.i++ % SKP.L.length]; e.ok && e.o.parent === K && skpCheck(e); }
    const T = SKP.t.copy(ii.position).sub(ii.target.position).normalize(), tp = ii.target.position; let n = 0;
    for (const e of SKP.L) {
      const o = e.o; if (!e.ok || !e.fit || !o.visible || o.parent !== K) continue;
      if (e.off) { o.__sc = o.__ss = !0; n++; continue; }
      const r = e.r * 1.02 + e.pad; SKP.s.center.copy(o.position).add(e.d); SKP.s.radius = r;
      o.__sc = !cityFrustum.intersectsSphere(SKP.s);
      if (!shadow) o.__ss = !0; else { const v = SKP.v.copy(SKP.s.center).sub(tp), a = v.dot(T); o.__ss = Math.sqrt(Math.max(0, v.lengthSq() - a * a)) > 38 + r; }
      o.__sc && o.__ss && n++;
    }
    SKP.n = n; SKP.on = 1;
  }
  // v378: โมเดลหินบนเกาะประภาคาร 1 ล้านสามเหลี่ยม ถูกวาดเต็มแม้ยืนอยู่ในเมือง 100+ เมตร → ไกลเกินระยะ สลับเป็นรูปทรงเดียวกันแบบเบา
  var far78L = [];
  function far78(o, geo, d) { far78L.push({ o, near: o.geometry, far: geo, d }); }
  function far78Tick() { const c = Lt.position; for (const f of far78L) { const s = f.o.boundingSphere ?? f.o.geometry.boundingSphere, k = SKP.v.copy(s.center).applyMatrix4(f.o.matrixWorld).distanceTo(c) - s.radius > f.d * (f.k ? .94 : 1); if (k !== f.k) { f.k = k; f.o.geometry = k ? f.far : f.near; } } }
  function skpOff() { if (!SKP.on) return; SKP.on = 0; for (const e of SKP.L) e.o.__sc = e.o.__ss = !1; }
