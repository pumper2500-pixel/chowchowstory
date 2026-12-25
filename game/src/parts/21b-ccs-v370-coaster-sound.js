  // ===== v370: เสียงรถไฟเหาะจากไฟล์จริง — ล้อคำรามบนรางเหล็ก โซ่ลากขึ้นเนินแคล็ก ๆ ลมปะทะหู เบรกลมฟู่ และชาวเมืองกรี๊ดทั้งขบวน (ใช้ทั้ง THE FALL และ SKY HOWL) =====
  const CST_SND = ["rc_roll", "rc_chain", "rc_wind", "rc_brake", "rc_scream1", "rc_scream2", "rc_scream3", "rc_solo1", "rc_solo2", "rc_solo3"];
  function cstOpen(level = 1) {
    const c = _i(); if (!c || z.sound === !1) return null; for (const n of CST_SND) ccsSfxBuf(n); const g = c.createGain(); g.gain.value = 0; g.gain.setTargetAtTime(level, c.currentTime, .35); const k = c.createDynamicsCompressor(); k.threshold.value = -12; k.ratio.value = 4; g.connect(k).connect(c.destination); return { c, g, k, L: {}, sc: 0, lift: !1 };
  }
  function cstTick(a, v, o = {}) {   // v = ม./วินาที · o.lift กำลังถูกโซ่ลาก · o.launch แม่เหล็กยิง · o.brake เบรก · o.lv ความดังรวม
    if (!a) return; const t = a.c.currentTime, S = (n, vol, r) => { const s = a.L[n] ?? (vol > .004 ? (a.L[n] = ccsSfx(n, { v: 0, loop: !0, out: a.g }) ?? void 0) : null); if (!s) return; s.gain.setTargetAtTime(vol, t, .09); s.rate.setTargetAtTime(r, t, .10); };
    S("rc_roll", v < .2 ? 0 : Math.min(.95, .10 + v * .026), Math.min(1.7, .55 + v * .030)); S("rc_wind", Math.min(.85, Math.max(0, v - 3) ** 1.5 * .0052), Math.min(1.5, .8 + v * .014)); S("rc_chain", o.lift ? .85 : 0, Math.min(1.5, Math.max(.55, v / 4.6)));
    if (o.launch) S("rc_wind", .9, 1.6); if (a.lift && !o.lift) ccsSfx("rc_brake", { v: .30, r: 1.25, out: a.g }); a.lift = !!o.lift; if (o.brake && !a.br) ccsSfx("rc_brake", { v: .8, out: a.g }); a.br = !!o.brake; if (o.lv != null) a.g.gain.setTargetAtTime(o.lv, t, .15);
  }
  function cstScream(a, big = 1) {
    if (!a || a.sc > a.c.currentTime) return; a.sc = a.c.currentTime + 1.7; const n = 1 + (a.n = ((a.n ?? Math.random() * 3 | 0) + 1) % 3), r = () => .94 + Math.random() * .13; ccsSfx("rc_scream" + n, { v: .62 * big, r: r(), out: a.g }); const s = Math.random() < .5 ? -1 : 1; ccsSfx("rc_solo" + (1 + (Math.random() * 3 | 0)), { v: .34 * big, r: r(), pan: s * .7, at: .15 + Math.random() * .4, out: a.g }); big > .8 && ccsSfx("rc_solo" + (1 + (Math.random() * 3 | 0)), { v: .28 * big, r: r() * .97, pan: -s * .6, at: .5 + Math.random() * .7, out: a.g });
  }
  function cstClose(a) { if (!a) return; const t = a.c.currentTime; a.g.gain.setTargetAtTime(0, t, .12); for (const n in a.L) a.L[n]?.stop(.6); setTimeout(() => { try { a.g.disconnect(); a.k.disconnect(); } catch {} }, 1800); }
