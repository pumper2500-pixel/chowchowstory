  // ===== v401: แสงฉากถ่ายใกล้ (ทำอาหาร เสิร์ฟ ย่าง ตรวจร่างกาย อาบน้ำ) — เห็นอาหารและเนื้องานชัด ไม่จ้าทุกร้าน =====
  // ต้นเหตุเดิม: หลอดไฟร้านตั้งความแรงไว้ให้สว่างพอตอนมองจากถนน พอกล้องเข้าไปใกล้ ของอยู่ห่างหลอดไม่ถึงเมตร แสงตรงนั้นแรงกว่าที่ตั้งใจหลายเท่า แล้วตัวเรืองแสง (bloom) ยังเอาส่วนที่จ้าไปฟุ้งทับทั้งภาพ
  // วิธี: วัดแสงที่ตกบนของตรงกลางภาพจริงทุกเฟรม ดวงไหนเกินก็หรี่เฉพาะดวงนั้นและถอยหลอดออกให้แสงเรียบ ลดการฟุ้ง · จบหรือกดข้ามฉากแล้วทุกค่ากลับเท่าเดิมในเฟรมถัดไป
  const CINE = { on: 0, v: new H(), T: 2.5, K: { grill: 4.6 } };   // K: เตาเนื้อย่างเปิดเฉพาะกลางคืนและเนื้อสีเข้ม ใช้เป้าแสงสูงกว่าร้านอื่น
  // คลินิก: พื้นหินขัดกับผนังขาวสะท้อนแสงเกือบหมด แต่ใช้แสงห้องชุดเดียวกับร้านไม้สีเข้ม บวกไฟเพดาน 6 ดวง รวมแล้วเกินขาวสุดของจอ ส่วนเกินฟุ้งเป็นหมอก → คุมแสงห้องนี้แยกต่างหาก
  const CLN9 = { h: 1.0, s: .38, l: .55, b: .10, t: 1.0 };
  function cineFocus() {
    if (SV.on) return SV.on.cl ? [SV.on.st === "take" ? CINE.v.copy(Le[0].pos).add(new H(0, .6, 0)) : SV.on.cl, CINE.K[SV.on.kind] ?? CINE.T] : null;
    if (ccsArc?.lit) return [ccsArc.lit, ccsArc.litT ?? CINE.T];
    return null;
  }
  const cineFall = (d, L) => { const a = 1 / Math.max(Math.pow(d, L.decay), .01), q = L.distance > 0 ? Math.max(0, 1 - (d / L.distance) ** 4) : 1; return a * q * q; };
  function ccsCine() {
    const f = cineFocus(), cn = Se?.id === "clinic"; if (!f && !cn) { if (CINE.on) { CINE.on = 0; $E.strength = CINE.s0; $E.threshold = CINE.t0; } return; }
    if (!CINE.on) { CINE.on = 1; CINE.s0 = $E.strength; CINE.t0 = $E.threshold; } $E.strength = .10; $E.threshold = 1.05; if (cn) { $E.strength = CLN9.b; $E.threshold = CLN9.t; for (const l of g1?.lights ?? []) l.intensity *= CLN9.l; if (!f) return; }
    const [P, T0] = f, T = T0 + .8 * yE, L = []; for (const l of g1?.lights ?? []) { if (l.intensity <= .001) continue; const d = Math.max(.05, l.position.distanceTo(P)), e = l.intensity * cineFall(d, l); e > .002 && L.push({ l, d, e }); }
    L.sort((a, b) => a.e - b.e); let left = Math.max(T * .45, T - .55 * (x0.intensity + ii.intensity)), n = L.length, cap = 1e9; for (const q of L) { if (q.e * n <= left) { left -= q.e; n--; } else { cap = left / n; break; } }   // เฉลี่ยเพดานให้ดวงที่แรงเกินเท่านั้น ดวงอ่อนคงเดิม
    for (const q of L) { const e = Math.min(q.e, cap), d2 = Math.max(q.d, 1.7); if (e === q.e && d2 === q.d) continue; const l = q.l; l.position.sub(P).multiplyScalar(d2 / q.d).add(P); if (l.distance > 0) l.distance = Math.max(l.distance, d2 * 2.2); l.intensity = e / cineFall(d2, l); }
  }
