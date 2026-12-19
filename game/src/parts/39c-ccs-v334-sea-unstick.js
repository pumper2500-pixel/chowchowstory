  // ===== v334: สัตว์ทะเลทุกชนิดห้ามติดค้างกับสะพาน/เสา =====
  //  สาเหตุเดิม: เป้าหมายที่สุ่มให้ว่ายไป บางทีอยู่หลังหรือใต้สะพาน · ตัวสัตว์พยายามว่ายเข้าหา แต่ระบบกันชนดันออกทุกเฟรม → ว่ายดันอยู่ที่เดิม
  //  แก้: ถ้าถูกดันออกจากสะพานต่อเนื่องเกิน ~1 วิ หรือว่ายแทบไม่ขยับทั้งที่ยังไม่ถึงเป้า → หาเป้าใหม่ในน้ำโล่งออกห่างจากสะพาน
  function ccsSeaUnstick(a, p, pushed, dt, goal) {
    let s = a.ccsUS || (a.ccsUS = { t: 0, chk: 0, lx: p.x, lz: p.z, esc: null, escT: 0 });
    if (s.escT > 0) {
      s.escT -= dt;
      if (s.escT <= 0 || Math.hypot(s.esc.x - p.x, s.esc.z - p.z) < 2) { s.esc = null; s.escT = 0; }
      return s.esc;
    }
    s.t = Math.max(0, s.t + (pushed ? dt : -dt * 0.4));
    if ((s.chk += dt) > 4) {
      let moved = Math.hypot(p.x - s.lx, p.z - s.lz), far = goal ? Math.hypot(goal.x - p.x, goal.z - p.z) > 4 : !1;
      far && moved < 1 && (s.t += 2);
      s.chk = 0; s.lx = p.x; s.lz = p.z;
    }
    if (s.t < 1) return null;
    s.t = 0;
    // ออกห่างจากแนวสะพาน (กลางสะพาน x ≈ -1.1) ไปทางทะเลเปิด
    let side = p.x < -1.1 ? -1 : 1, rt = typeof Rt != "undefined" ? Rt : 72;
    s.esc = new H(p.x + side * (7 + Math.random() * 5), 0, Math.max(p.z, rt + 14) + 5 + Math.random() * 8);
    s.escT = 7;
    return s.esc;
  }
