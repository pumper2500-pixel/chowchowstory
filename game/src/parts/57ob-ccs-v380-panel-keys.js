  // ===== v380: Esc ปิดได้ทุกหน้าต่าง (เท่ากับกด ✕ หรือ Ⓑ) =====
  // เดิมมีแต่ร้าน/ตู้เสื้อผ้าแบบเต็มจอที่รับ Esc (57oa) หน้าต่างธรรมดาทุกบาน เช่น ภารกิจรายวัน อัลบั้ม บอร์ดงาน ไม่มีใครรับปุ่มนี้
  addEventListener("keydown", (e) => {
    if (e.key !== "Escape" || !j.started || ccsArc || ccsMini || ringRun || ho?.tr) return;   // มินิเกม/เวทีประกวด/สนามฝึก รับ Esc เอง
    const panel = C0(); if (!panel && !ccsMoreOpen()) return;
    e.preventDefault(); e.stopImmediatePropagation();   // ไม่ให้ Esc ครั้งเดียวกันไปวางของที่ถืออยู่ด้วย
    if (e.repeat) return;
    ke("pop"); panel ? it("pclose").click() : ccsMoreClose();
  }, !0);
  // หน้าต่างหรือเมนู ☰ เปิดอยู่ = ปุ่มเดิน/หมุนกล้องใช้กับเมนู น้องต้องยืนรอ (เรียกจาก 70 ทุกเฟรม)
  const ccsUiHold = () => C0() || ccsMoreOpen();
