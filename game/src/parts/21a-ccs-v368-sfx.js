  // ===== v368: เสียงจากไฟล์บันทึกจริง (public/farm/snd/*.mp3 · ทุกไฟล์ CC0) — โหลดครั้งเดียว เล่นซ้ำได้ ปรับดัง/ระดับเสียง/ซ้ายขวา/วนได้ =====
  function ccsSfxBuf(n) {
    const M = (ccsSfxBuf.m ??= new Map()), c = _i(); if (!c) return null; let e = M.get(n);
    if (!e) { M.set(n, (e = { b: null })); fetch("snd/" + n + ".mp3").then((r) => { if (!r.ok) throw Error(r.status); return r.arrayBuffer(); }).then((b) => c.decodeAudioData(b)).then((b) => (e.b = b)).catch(() => { M.delete(n); }); }
    return e.b;
  }
  function ccsSfxOut() { const c = _i(); if (!c) return null; if (!ccsSfxOut.o) { const k = c.createDynamicsCompressor(); k.threshold.value = -10; k.ratio.value = 5; k.attack.value = .003; k.release.value = .18; k.connect(c.destination); ccsSfxOut.o = k; } return ccsSfxOut.o; }
  // คืน { gain, src, stop } หรือ null ถ้าปิดเสียง/ยังโหลดไม่เสร็จ
  function ccsSfx(n, { v = 1, r = 1, loop = !1, pan = 0, lp = 0, at = 0, off = 0, out = null } = {}) {
    if (z.sound === !1) return null; const c = _i(), b = ccsSfxBuf(n); if (!c || !b) return null;
    const s = c.createBufferSource(), g = c.createGain(); s.buffer = b; s.playbackRate.value = r; s.loop = loop; g.gain.value = v; let q = s; if (lp) { const f = c.createBiquadFilter(); f.type = "lowpass"; f.frequency.value = lp; q.connect(f); q = f; } if (pan && c.createStereoPanner) { const p = c.createStereoPanner(); p.pan.value = Math.max(-1, Math.min(1, pan)); q.connect(p); q = p; }
    q.connect(g).connect(out ?? ccsSfxOut()); s.start(c.currentTime + at, off); s.onended = () => { try { g.disconnect(); } catch {} };
    return { gain: g.gain, rate: s.playbackRate, src: s, stop(d = .12) { const t = c.currentTime; g.gain.cancelScheduledValues(t); g.gain.setTargetAtTime(0, t, d / 3); try { s.stop(t + d * 1.6); } catch {} } };
  }
