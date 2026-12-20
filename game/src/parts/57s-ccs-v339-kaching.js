  // ===== v339: เสียง "กริ๊ง!" เครื่องคิดเงิน ทุกครั้งที่เสียเงิน (ซื้อของ ค่าบริการ ค่าเรียน ฯลฯ) =====
  //   ดูยอดเงินทุกเฟรม: ถ้าลดลงจากเฟรมก่อน (เซฟเดิม ไม่ใช่โหลดเซฟใหม่) → เล่นเสียงจากไฟล์ที่ผู้เล่นส่งมา
  //   เสียง "coin" แบบสังเคราะห์เดิมที่ดังพร้อมตอนจ่ายเงิน → ข้าม เพื่อไม่ให้ดังซ้อนกัน (ตอนได้เงินยังดังเหมือนเดิม)
  var ccsKaBuf = null, ccsKaLd = !1, ccsKaLast = null, ccsKaSave = null, ccsKaAt = 0;
  function ccsKaLoad() {
    let t = typeof _i == "function" ? _i() : null;
    if (!t || ccsKaLd) return;
    ccsKaLd = !0;
    (async () => {
      try {
        ccsKaBuf = await t.decodeAudioData(await (await fetch(nb("cashier_kaching.mp3"))).arrayBuffer());
      } catch (e) {
        (console.warn("kaching", e), setTimeout(() => (ccsKaLd = !1), 15e3));   // โหลดไม่ได้ → ลองใหม่ทุก 15 วิ ไม่ยิงทุกเฟรม
      }
    })();
  }
  function ccsKaPlay() {
    let t = typeof _i == "function" ? _i() : null, now = performance.now();
    if (!t || now - ccsKaAt < 120) return;   // จ่ายหลายรายการในเฟรมติดกัน → ดังครั้งเดียว
    ccsKaAt = now;
    if (!ccsKaBuf) return ccsKaLoad();
    t.state === "suspended" && t.resume?.();
    let s = t.createBufferSource(), g = t.createGain();
    s.buffer = ccsKaBuf;
    g.gain.value = 0.85;
    s.connect(g).connect(t.destination);
    s.start();
  }
  // เงินลดลงตั้งแต่เฟรมก่อนหรือยัง (ให้ ke("coin") รู้ว่ากำลังจ่ายเงิน)
  function ccsKaSpent() { return typeof z != "undefined" && z === ccsKaSave && ccsKaLast != null && (z.money ?? 0) < ccsKaLast; }
  function ccsKaTick() {
    if (typeof z == "undefined" || !z) return;
    let m = z.money ?? 0;
    if (z !== ccsKaSave) { ccsKaSave = z; ccsKaLast = m; return; }   // โหลดเซฟ/เริ่มเกมใหม่ ไม่นับเป็นการจ่าย
    if (m < ccsKaLast - 1e-6) ccsKaPlay();
    ccsKaLast = m;
    ccsKaBuf || ccsKaLd || ccsKaLoad();
  }
  // วนเช็กเองทุกเฟรม (ไม่พึ่งลูปเกม เพราะตอนเปิดเมนูร้านลูปบางส่วนหยุด → เสียงต้องดังทันทีที่กดซื้อ)
  (function ccsKaLoop() { try { ccsKaTick(); } catch (e) {} requestAnimationFrame(ccsKaLoop); })();
