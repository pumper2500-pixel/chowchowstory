  // ===== v373: ฉากบริการนิ่งและลื่น =====
  // ท่าของน้องระหว่างฉาก: คืนชื่อท่าที่ฉากต้องการ หรือ null = เล่นตามปกติ (นิสัยอยู่เฉยทำงานได้)
  function ccsScenePose() { if (SV.on) return "none"; if (ccsExam?.vet) return "none"; if (ccsBath?.spa) return ccsBath.pose ?? "none"; if (ccsArc?.sp) return ccsArc.sp; return null; }
  // น้องยืนบนโต๊ะหรือในอ่าง: ความสูงมาจากฉาก ไม่ใช่การกระโดด (เดิมแรงโน้มถ่วงดึงลงแล้วฉากดึงกลับ ตัวเลยสั่นทุกเฟรม)
  const ccsOnStage = () => !!(ccsExam || ccsBath);
  // ภาพไม่ค้างรอการ์ดจอ: ระหว่างวาดเมือง ของที่ shader ยังไม่เสร็จจะโผล่เมื่อพร้อม (ตัวจัดการอยู่ใน renderBufferDirect ส่วน 00) · slot = ชุดไฟของกล้อง (0 เมือง · 3 กล้องหน้าน้อง)
  function ccsSoftOn(slot) { const s = dn.soft; if (!s) return; s.on = !!j.started && !window.__ccsSync; s.scene = K; s.slot = slot; s.spent = 0; s.asks = 0; s.budget = 5; s.now = performance.now(); }
  function ccsPlayTarget(f) { const t = dn.getRenderTarget(); try { dn.setRenderTarget(rE ? VE : null); return f(); } finally { dn.setRenderTarget(t); } }   // คอมไพล์ให้ตรงชุดที่ใช้ตอนเล่น
  function ccsSoftOff() { const s = dn.soft; s && (s.on = !1, s.slot = 0); }
  // คอมไพล์ล่วงหน้าเบื้องหลัง ด้วยชุดไฟและเป้าวาดเดียวกับตอนเล่นจริง · คืน () => พร้อมหรือยัง
  function ccsWarm(o) {
    const tg = dn.getRenderTarget(); let set = null; const ps = dn.properties;
    try { rE && dn.setRenderTarget(VE); set = dn.compile(o, Lt, K); } catch (e) { console.warn("warm", e); } finally { dn.setRenderTarget(tg); }
    const tx = []; o.traverse((m) => { for (const M of [].concat(m.material ?? [])) for (const k in M) { const T = M[k]; T?.isTexture && T.image && !tx.includes(T) && tx.push(T); } });
    return () => { if (tx.length) { const t = performance.now(); while (tx.length && performance.now() - t < 4) try { dn.initTexture(tx.pop()); } catch {} return !1; } if (set) for (const m of set) if (ps.get(m).currentProgram?.isReady() ?? !0) set.delete(m); return !set || !set.size; };
  }
