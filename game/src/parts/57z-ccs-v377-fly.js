  // v377: หมวกใบพัดบินได้จริง · ชุดผึ้งน้อยปีกใหญ่กระพือพาลอย — กดกระโดดค้างกลางอากาศเพื่อบิน ปล่อยแล้วร่อนลงนุ่ม ๆ
  var ccsFly377 = { on: 0, t: 0, end: 0, touch: 0, lv: 0, u: { value: 0 }, w: 0, last: 0 };
  { const b = document.getElementById("jumpBtn"), off = () => (ccsFly377.touch = 0); b?.addEventListener("pointerdown", () => (ccsFly377.touch = 1)); for (const e of ["pointerup", "pointercancel"]) addEventListener(e, off); addEventListener("blur", off); }
  function ccsFlyKind() { const p = ccsHG("prop"), b = Ar().body === "dw:folk_bee"; return p && b ? { h: 5.2, t: 16, up: 3.4, dn: -1.3 } : p ? { h: 4.2, t: 11, up: 3.2, dn: -1.5 } : b ? { h: 2.6, t: 8, up: 2.6, dn: -1.3 } : null; }
  function ccsFlyHold() { if (ts.has(" ") || ts.has("j") || ccsFly377.touch) return !0; for (const q of navigator.getGamepads?.() ?? []) if (q?.connected && q.buttons[2]?.pressed) return !0; return !1; }
  // คืน true = ก้าวนี้คุมความสูงเองแล้ว (ไม่ใช้แรงโน้มถ่วงปกติ)
  function ccsFlyStep(e) {
    const F = ccsFly377; if (j.jy <= .001 && j.vy <= 0) { F.on = 0; F.t = 0; F.end = 0; return !1; }
    const k = !Se && !j.sleeping && !ccsActing() && !ccsOnStage() ? ccsFlyKind() : null; if (!k) { F.on = 0; return !1; }
    const hold = ccsFlyHold() && j.jt > .16 && F.t < k.t; if (hold && !F.on) { F.on = 1; rt("🚁", Le[0].pos.clone().setY(j.gy + j.jy + 1.4), "big"); } if (!F.on) return !1;
    if (hold) { F.t += e; const v = Math.max(-k.up, Math.min(k.up, (k.h - j.jy) * 2.4)) + .22 * Math.sin(F.t * 3.1); j.vy += (v - j.vy) * Math.min(1, e * 6); F.lv = 1; }
    else { if (F.t >= k.t && !F.end) { F.end = 1; De("🍃 หมดแรงบินแล้ว ค่อย ๆ ร่อนลง แตะพื้นแล้วบินใหม่ได้เลย", 2200); } j.vy += (k.dn - j.vy) * Math.min(1, e * 4); F.lv = .5; }
    j.jy = Math.max(0, j.jy + j.vy * e); j.jt += e; if (j.jy === 0) { j.vy = 0; F.on = 0; F.t = 0; F.end = 0; } return !0;
  }
  // รอบใบพัด/ปีก: เดินจังหวะสะสมเอง เร่งตอนบินโดยไม่กระตุก
  function ccsFlyTick() {
    const F = ccsFly377, n = performance.now() / 1000, d = Math.min(.1, Math.max(0, n - F.last)); F.last = n; const g = F.on ? 1 : 0; F.w += (g - F.w) * Math.min(1, d * 5); const r = Math.min(1, (Le[0]?.spd ?? 0) / 6); F.u.value = (F.u.value + d * (1 + .7 * r + 1.8 * F.w)) % 1256.637; ccsFlyHum(F.w);
  }
  function ccsFlyHum(w) {   // เสียงหึ่ง ๆ เบา ๆ เฉพาะตอนบิน
    let h = ccsFly377.hum; if (!h) { if (w < .05) return; const c = _i(); if (!c) return; const o = c.createOscillator(), o2 = c.createOscillator(), l = c.createBiquadFilter(), g = c.createGain(), m = c.createOscillator(), mg = c.createGain(), v = c.createGain(); o.type = "sawtooth"; o.frequency.value = 96; o2.type = "triangle"; o2.frequency.value = 145; l.type = "lowpass"; l.frequency.value = 420; m.frequency.value = 17; mg.gain.value = .35; v.gain.value = .65; g.gain.value = 0; m.connect(mg); mg.connect(v.gain); o.connect(l); o2.connect(l); l.connect(v); v.connect(g); g.connect(c.destination); for (const q of [o, o2, m]) q.start(); h = ccsFly377.hum = { c, g, o, o2 }; }
    const a = w > .03 ? w * .045 : 0; h.g.gain.setTargetAtTime(a, h.c.currentTime, .06); h.o.frequency.setTargetAtTime(90 + 26 * w, h.c.currentTime, .1); h.o2.frequency.setTargetAtTime(136 + 34 * w, h.c.currentTime, .1);
  }
  if (typeof CCS_DESC != "undefined") Object.assign(CCS_DESC, {
    "cc:Hat_20": "หมวกใบพัดหมุนติ้ว บินได้จริงแล้ว! กระโดดแล้วกดค้างไว้เพื่อบินขึ้น ปล่อยเมื่อไหร่ก็ร่อนลงนุ่ม ๆ เท้าไม่กระแทก",
    "dw:folk_bee": "ชุดผึ้งน้อยลายเหลืองดำ ปีกใสคู่ใหญ่กระพือได้จริง กระโดดแล้วกดค้างไว้เพื่อบินหึ่ง ๆ ใส่คู่หมวกใบพัดบินได้สูงและนานขึ้น",
  });
