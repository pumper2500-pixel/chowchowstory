  // ================= v351: ไอเท็มลับจากสนามแข่ง + ตู้โชว์ถ้วยในบ้าน =================
  // 🎀 โบว์แชมเปี้ยน = ทองรุ่นระดับสูง · 🏅 เหรียญทองมาสเตอร์ = ทองรุ่นมาสเตอร์ · 👑 ปลอกคอราชันทองคำ = ทองครบ 8 รุ่น (เดินแล้วมีรอยเท้าทองระยิบ)
  const AR_WIN = {
    rosette: { n: "โบว์แชมเปี้ยน", ic: "🎀", hint: "ได้เหรียญทองรุ่นระดับสูง (รายการใดก็ได้)", ok: () => arGold("ag", 2) || arGold("sw", 2) },
    medal: { n: "เหรียญทองมาสเตอร์", ic: "🏅", hint: "ได้เหรียญทองรุ่นมาสเตอร์ (รายการใดก็ได้)", ok: () => arGold("ag", 3) || arGold("sw", 3) },
    collar: { n: "ปลอกคอราชันทองคำ", ic: "👑", hint: "ได้เหรียญทองครบทั้ง 8 รุ่น", ok: () => [0, 1, 2, 3].every((c) => arGold("ag", c) && arGold("sw", c)) },
  };
  function arGold(ev, c) { return (z?.arena?.[ev]?.[c]?.m?.[0] ?? 0) > 0; }
  function arHasWin(k) { return !!z?.arena?.win?.[k]; }
  // เช็กปลดล็อกหลังรับเหรียญ → ข้อความในหน้าผลแข่ง
  function arUnlock() {
    const out = [], w = (z.arena ??= {}).win ??= {};
    for (const k in AR_WIN) if (!w[k] && AR_WIN[k].ok()) { w[k] = 1; out.push('<span class="arGift"><img src="ui/win_' + k + '.webp" alt=""><span>🎁 ได้ไอเท็มลับ <b>' + AR_WIN[k].n + "</b><small>ใส่ได้ที่ตู้เสื้อผ้า › ปลอกคอ</small></span></span>"); }
    if (out.length) _t(z); arCaseSync(); return out;
  }

  // ---------- ของใส่ที่คอ ----------
  function arNeck(n, off, ht, hh) {
    const { c, n: ax } = Nk(n), pts = new Xi(n.ring.map((o) => o.clone().setLength(o.length() + off)), !0, "centripetal").getSpacedPoints(FAIR_M), band = fairBandGeo(pts, c, ax, ht, hh), m4 = new Oe();
    const at = (f, out = 0, dn = 0) => { const i = Math.round(f * FAIR_M) % FAIR_M, p = pts[i].clone().addScaledVector(band.rad[i], ht + out), t = pts[(i + 1) % FAIR_M].clone().sub(pts[(i + FAIR_M - 1) % FAIR_M]).normalize(), zz = band.rad[i].clone(), x = new H().crossVectors(ax, zz).normalize(), y = new H().crossVectors(zz, x); if (y.y < 0) { y.negate(); x.negate(); } void t; return { p: p.addScaledVector(y, -dn), q: new At().setFromRotationMatrix(m4.makeBasis(x, y, zz)), x, y, z: zz }; };
    // แขวนตั้งตรงหน้าอก: แกนตั้ง/หน้าอิงตัวน้องจริง (ไม่ใช่ระนาบสายที่เอียง) อกข้างใต้สายหดเข้า ของห้อยจึงไม่จมขน
    const qi = (n.q0 ?? new At()).clone().invert(), up = new H(0, 1, 0).applyQuaternion(qi), fw = new H(0, 0, 1).applyQuaternion(qi), chest = (dist, out, lean = .10) => { const z0 = fw.clone().addScaledVector(up, lean).normalize(), x = new H().crossVectors(up, z0).normalize(), y = new H().crossVectors(z0, x); return { p: at(.75).p.addScaledVector(y, -dist).addScaledVector(z0, out), q: new At().setFromRotationMatrix(m4.makeBasis(x, y, z0)), x, y, z: z0, anc: at(.75).p }; };
    return { pts, band, at, chest };
  }
  // แถบผ้า/โลหะรอบคอ: ระบายสีเป็นริ้วตามความกว้าง
  function arBandCol(geo, pick) { const n = geo.attributes.position.count, C = new Float32Array(n * 3), q = new ae(); for (let i = 0; i < n; i++) { const k = i % FAIR_K, v = Math.sin(k / FAIR_K * Math.PI * 2); q.set(pick(v, Math.floor(i / FAIR_K))); C.set([q.r, q.g, q.b], i * 3); } geo.setAttribute("color", new Fe(C, 3)); geo.computeVertexNormals(); return geo; }
  const arWinM = {};
  function arWM(k, f) { return arWinM[k] ??= f(); }
  function arGoldM(k = "g", col = 0xffc34a, r = .16) { return arWM(k, () => new X({ color: col, metalness: 1, roughness: r, envMap: arCupEnv(), envMapIntensity: 1.05 })); }
  function arSatin(k, o) { return arWM("s" + k, () => new X({ roughness: .52, metalness: 0, side: Ke, envMap: arCupEnv(), envMapIntensity: .16, ...o })); }
  // จีบผ้ากลม: รอบวงพับเป็นจีบคม ขอบทอง
  function arRuffle(r0, r1, folds, dep, lean) { return arSurf((u, v, o) => { const a = u * Math.PI * 2, w = Math.asin(Math.sin(a * folds)) / (Math.PI / 2), r = r0 + (r1 - r0) * v, s = Math.pow(v, .7); o.set(Math.cos(a + w * .018 * s) * r, Math.sin(a + w * .018 * s) * r, w * dep * s + lean * v * v); }, folds * 12, 10); }
  function arPawG(g, m, s, zz, th = .34) { const e = (x, y, rx, ry, rot = 0) => { const o = new R(new we(1, 20, 14), m); o.position.set(x * s, y * s, zz); o.scale.set(rx * s, ry * s, Math.min(rx, ry) * s * th); o.rotation.z = rot; g.add(o); }; e(0, -.18, .36, .29); e(-.25, -.33, .16, .14, .5); e(.25, -.33, .16, .14, -.5); e(-.47, .14, .145, .195, .42); e(-.18, .42, .145, .20, .12); e(.18, .42, .145, .20, -.12); e(.47, .14, .145, .195, -.42); }
  function arRosetteG() {   // โบว์ประกวดแบบของจริง: จีบ 2 ชั้น + ชายริบบิ้นปลายแฉก 3 เส้น + เหรียญกลาง
    const g = new J(), edge = (w0, c1, c2) => { const t = ccsArcTex(16, 256, (q, w, h) => { q.fillStyle = c1; q.fillRect(0, 0, w, h); q.fillStyle = c2; q.fillRect(0, 0, w, h * w0); q.fillStyle = "rgba(255,255,255,.35)"; q.fillRect(0, h * w0, w, 3); }); return t; };
    const A1 = new R(arRuffle(.022, .078, 30, .0062, -.004), arSatin("r1", { map: edge(.13, "#4d129a", "#ffc02e") })), A2 = new R(arRuffle(.016, .055, 24, .0050, .004), arSatin("r2", { map: edge(.14, "#fff4dc", "#ffcb4d") })); A2.position.z = .010; g.add(A1, A2);
    const tail = (x0, ang, len, w, key, c1, zz, text) => { const G = arSurf((u, v, o) => { const s = v * len, cut = v > .985 ? 0 : 0; void cut; const notch = Math.max(0, v - .86) / .14 * (1 - Math.abs(u - .5) * 2) * .020; o.set((u - .5) * w * (1 + .10 * v), -(s - notch), .0055 * Math.sin(v * 7 + x0 * 40) * v + .0016 * Math.cos((u - .5) * 6)); }, 10, 40), m = arSatin("t" + key, { map: ccsArcTex(128, 640, (q, W, h) => { q.fillStyle = c1; q.fillRect(0, 0, W, h); q.fillStyle = "#ffcb4d"; q.fillRect(0, 0, 11, h); q.fillRect(W - 11, 0, 11, h); if (text) { q.save(); q.translate(W / 2, h * .54); q.rotate(Math.PI / 2); q.fillStyle = "#ffe29a"; q.font = "800 62px Mitr,sans-serif"; q.textAlign = "center"; q.textBaseline = "middle"; q.fillText(text, 0, 4); q.restore(); } }) }), o = new R(G, m); { const U = G.attributes.uv; for (let i = 0; i < U.count; i++) U.setY(i, 1 - U.getY(i)); } o.position.set(x0, -.045, zz); o.rotation.z = ang; g.add(o); };
    tail(-.018, -.20, .105, .040, "a", "#5b1f9e", -.008, "CHAMPION"); tail(.018, .20, .105, .040, "b", "#5b1f9e", -.009, "CHAMPION"); tail(0, 0, .090, .036, "c", "#fff4dc", -.013, "");
    const M = arGoldM(), d = new R(arTurn([[.0001, .006], [.020, .006], [.028, .0052], [.0305, .008], [.033, .0072], [.0345, .003], [.033, -.004], [.001, -.004]].reverse(), 64, 40), M); d.rotation.x = Math.PI / 2; d.position.z = .014; g.add(d);
    const en = new R(new gt(.0272, 48), arWM("en", () => new X({ color: 0x5b1f9e, roughness: .18, metalness: .25, envMap: arCupEnv(), envMapIntensity: .7 }))); en.position.z = .0205; g.add(en); arPawG(g, M, .024, .0208); return g;
  }
  function arMedalG() {   // เหรียญทองหนา ขอบเฟืองกลม ช่อลอเรลล้อมอุ้งเท้านูน
    const g = new J(), M = arGoldM(), D = arGoldM("d", 0xd99a2b, .36), r = .050; const b = new R(arTurn([[.0005, .0046], [r * .80, .0046], [r * .84, .0052], [r * .87, .0072], [r * .95, .0076], [r, .0050], [r, -.0050], [r * .95, -.0072], [.0005, -.0066]].reverse(), 96, 60), M); b.rotation.x = Math.PI / 2; g.add(b);
    const f = new R(new gt(r * .82, 64), D); f.position.z = .0049; g.add(f); arPawG(g, M, .034, .0058, .30);
    for (const s of [-1, 1]) for (let i = 0; i < 9; i++) for (const k of [0, 1]) { const a = -1.36 + i / 8 * 2.35, q = (k ? .036 : .0315), o = new R(new we(1, 12, 8), M); o.position.set(s * Math.cos(a) * q, Math.sin(a) * q, .0056); o.scale.set(.0017, .0046, .0014); o.rotation.z = s * (a - (k ? .5 : -.4)); g.add(o); }
    const lp = new R(new vt(.0085, .0024, 12, 28), M); lp.position.y = r + .0065; g.add(lp); const st = new R(new we(.0042, 14, 10), arWM("ru", () => new X({ color: 0xc4122f, roughness: .06, metalness: .15, envMap: arCupEnv(), envMapIntensity: 1.3 }))); st.position.set(0, -.0335, .007); st.scale.z = .7; g.add(st); return g;
  }
  function arGem(s, col) {   // พลอยเจียระไนในกระเปาะทอง
    const g = new J(), P = [], N = 8, ring = (r, y, o = 0) => Array.from({ length: N }, (_, i) => { const a = (i + o) / N * Math.PI * 2; return [Math.cos(a) * r, Math.sin(a) * r, y]; }), T = ring(.55, .42), G2 = ring(1, .10, .5), B = [0, 0, -.45], C = [0, 0, .42], tri = (a, b, c) => P.push(...a, ...b, ...c);
    for (let i = 0; i < N; i++) { const j = (i + 1) % N; tri(C, T[i], T[j]); tri(T[i], G2[i], T[j]); tri(T[j], G2[i], G2[j]); tri(G2[j], G2[i], B); } const G = new qe(); G.setAttribute("position", new Fe(P.map((v) => v * s), 3)); G.computeVertexNormals();
    g.add(new R(G, arWM("gem" + col, () => new X({ color: col, roughness: .04, metalness: .35, flatShading: !1, envMap: arCupEnv(), envMapIntensity: 1.7, emissive: col, emissiveIntensity: .10 })))); const b = new R(new vt(s * 1.04, s * .17, 12, 32), arGoldM()); g.add(b); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + Math.PI / 4, c = new R(new we(s * .17, 10, 8), arGoldM()); c.position.set(Math.cos(a) * s * .95, Math.sin(a) * s * .95, s * .22); g.add(c); } return g;
  }
  function arWinMake(k, n) {
    const g = new J(), put = (o, a) => { o.position.copy(a.p); o.quaternion.copy(a.q); o.userData.rigid = 1; a.anc && (o.userData.anc = a.anc); g.add(o); return o; };
    if (k === "rosette") {
      const N = arNeck(n, .004, .005, .021); g.add(new R(arBandCol(N.band.geo, (v) => Math.abs(v) > .80 ? "#ffcb4d" : "#5b1f9e"), arWM("bandR", () => new X({ vertexColors: !0, roughness: .38, metalness: .1, envMap: arCupEnv(), envMapIntensity: .4 })))); put(arRosetteG(), N.chest(.062, .042)).scale.setScalar(1.55);
    } else if (k === "medal") {
      const N = arNeck(n, .004, .004, .018), col = (v) => Math.abs(v) < .34 ? "#ffd052" : Math.abs(v) < .74 ? "#a8142f" : "#fff1d2"; g.add(new R(arBandCol(N.band.geo, col), arWM("bandM", () => new X({ vertexColors: !0, roughness: .42, metalness: .05, envMap: arCupEnv(), envMapIntensity: .35 }))));
      const a = N.chest(.150, .016), top = a.p.clone().addScaledVector(a.y, .084), mt2 = arSatin("mr", { map: ccsArcTex(128, 32, (q, w, h) => { [["#fff1d2", 0, 17], ["#a8142f", 17, 25], ["#ffd052", 42, 44], ["#a8142f", 86, 25], ["#fff1d2", 111, 17]].forEach(([c, x, W]) => { q.fillStyle = c; q.fillRect(x, 0, W, h); }); }) });
      for (const s of [-1, 1]) { const b = N.at(.75 + s * .055, .002, .010), p0 = b.p, w = .034, dir = top.clone().sub(p0), sd = new H().crossVectors(dir, a.z).normalize(), G = arSurf((u, v, o) => { o.copy(p0).addScaledVector(dir, v).addScaledVector(a.z, .016 * Math.sin(v * Math.PI) + s * .0012).addScaledVector(sd, (u - .5) * w); }, 8, 20); g.add(new R(G, mt2)); }
      put(arMedalG(), a).scale.setScalar(1.45);
    } else {
      const N = arNeck(n, .008, .009, .030), gold = arGoldM("cg", 0xffc34a, .20); g.add(new R(N.band.geo, gold)); for (const s of [-1, 1]) { const pts = N.pts.slice(0, FAIR_M).map((p, i) => p.clone().addScaledVector(N.at(i / FAIR_M).y, s * .027).addScaledVector(N.band.rad[i], .010)); g.add(new R(new Yi(new Xi(pts, !0), 160, .0042, 10, !0), arGoldM("cg2", 0xffe09a, .14))); }
      const cs = [0xb80f2e, 0x1450c8, 0x0f8f55]; for (let i = 0; i < 18; i++) { const f = i / 18; if (Math.abs(((f - .75 + 1.5) % 1) - .5) < .04) continue; put(arGem(i % 2 ? .0125 : .0195, i % 2 ? 0xeaf6ff : cs[(i / 2) % 3 | 0]), N.at(f, .003)); }
      // จี้มงกุฎอุ้งเท้า
      const a = N.chest(.098, .022), p = new J(), M = arGoldM(); const b = new R(arTurn([[.0005, .0050], [.030, .0050], [.034, .0078], [.038, .0078], [.041, .0040], [.040, -.0046], [.0005, -.0056]].reverse(), 80, 50), M); b.rotation.x = Math.PI / 2; p.add(b); const e = new R(new gt(.0315, 56), arWM("en2", () => new X({ color: 0xa8142f, roughness: .14, metalness: .3, envMap: arCupEnv(), envMapIntensity: .8 }))); e.position.z = .0056; p.add(e); arPawG(p, M, .030, .0062, .36);
      const cr = new J(); for (let i = 0; i < 5; i++) { const x = (i - 2) * .0125, h = i % 2 ? .012 : .020 - Math.abs(i - 2) * .002, t = new R(new yt(.0058, h, 18), M); t.position.set(x, h / 2 + .003, 0); t.scale.z = .55; const o = new R(new we(.0030, 12, 10), i === 2 ? arWM("ru", () => new X({ color: 0xc4122f, roughness: .06, metalness: .15, envMap: arCupEnv(), envMapIntensity: 1.3 })) : M); o.position.set(x, h + .004, 0); cr.add(t, o); } const bs2 = new R(new Dc(.062, .007, .009, 3, .003), M); cr.add(bs2); cr.position.set(0, .043, .002); p.add(cr); for (const s2 of [-1, 1]) { const l = new R(new vt(.0075, .0022, 10, 22), M); l.position.set(s2 * .019, .040, -.002); l.rotation.y = Math.PI / 2; p.add(l); } put(p, a).scale.setScalar(1.8);
    }
    g.traverse((o) => { if (o.isMesh) o.castShadow = !0; }); return g;
  }
  function arWinDemo(k) { const ring = []; for (let i = 0; i < 48; i++) { const a = i / 48 * Math.PI * 2; ring.push(new H(Math.cos(a) * .15, 0, -Math.sin(a) * .13)); } return arWinMake(k, { ring, chest: new H(0, -.4, .2) }); }

  // ---------- รอยเท้าทองระยิบ (ใส่ปลอกคอราชันทองคำ) ----------
  const arSparks = [];
  function arGoldOn() { return z?.outfit?.neck === "win:collar"; }
  function arGoldPrint(m, yaw) {
    m.material.color.setHex(0xffb21c); m.material.emissive.setHex(0xe07a00); m.material.emissiveIntensity = .75; m.position.y += .022; m.scale.multiplyScalar(1.12); m.material.metalness = .3; m.material.roughness = .35; void yaw;
    for (let i = 0; i < 6; i++) { const s = new zi(new vi({ map: CC, color: i ? 0xffd970 : 0xfff3cf, transparent: !0, blending: $i, depthWrite: !1 })), b = .07 + Math.random() * .10; s.position.copy(m.position).add(new H((Math.random() - .5) * .18, .03, (Math.random() - .5) * .18)); s.scale.setScalar(b); s.userData.noOcc = !0; K.add(s); arSparks.push({ s, b, t: -Math.random() * .25, l: 1.3 + Math.random() * 1.2, v: .10 + Math.random() * .20 }); }
    for (; arSparks.length > 220;) { const q = arSparks.shift(); K.remove(q.s); q.s.material.dispose(); }
  }
  function arSparkTick(e) { for (let i = arSparks.length - 1; i >= 0; i--) { const q = arSparks[i]; q.t += e; const u = Math.max(0, q.t / q.l); if (u >= 1) { K.remove(q.s); q.s.material.dispose(); arSparks.splice(i, 1); continue; } q.s.position.y += q.v * e * (1 - u); q.s.material.opacity = Math.sin(u * Math.PI) * (.65 + .35 * Math.sin(q.t * 34 + i)); q.s.scale.setScalar(q.b * (1 - .4 * u)); } }

  // ---------- ตู้โชว์ถ้วยในบ้าน: ผนังหลังด้านขวา 8 ช่อง ----------
  const AR_CASE = { x: 5.15, z: -5.60, w: 2.86, d: .62, h0: .20, h1: 1.06, h2: .66 };
  function arCaseBuild(group, origin, solids) {
    const C = AR_CASE, g = new J(); g.position.set(C.x, 0, C.z); group.add(g); solids.push({ x: origin.x + C.x, z: origin.z + C.z, hw: C.w / 2, hd: C.d / 2 + .06 });
    const wood = new X({ map: ccsArcTex(512, 512, (q, w, h) => { q.fillStyle = "#7d4a2a"; q.fillRect(0, 0, w, h); for (let i = 0; i < 260; i++) { const x = Math.random() * w, k = Math.random(); q.strokeStyle = k < .5 ? "rgba(52,24,10," + (.10 + k * .26) + ")" : "rgba(214,142,88," + (.04 + (k - .5) * .24) + ")"; q.lineWidth = .6 + Math.random() * 2.2; q.beginPath(); q.moveTo(x, 0); const a = 3 + Math.random() * 6, p = Math.random() * 6; for (let y = 0; y <= h; y += 16) q.lineTo(x + a * Math.sin(y / h * Math.PI * 2 + p), y); q.stroke(); } }), roughness: .46 }), brass = new X({ color: 0xe0a93c, metalness: .35, roughness: .30 }), H0 = C.h0 + C.h1 + C.h2 + .10, B = (w, h, d, x, y, zz, m = wood, r = .012) => { const o = new R(new Dc(w, h, d, 2, Math.min(r, h * .45, d * .45, w * .45)), m); o.position.set(x, y, zz); o.castShadow = o.receiveShadow = !0; g.add(o); return o; };
    B(C.w + .08, C.h0, C.d + .06, 0, C.h0 / 2, 0); B(C.w + .02, .03, C.d + .02, 0, C.h0 + .012, 0, brass, .006); for (const s of [-1, 1]) B(.07, H0 - C.h0, C.d, s * (C.w / 2 - .035), (H0 + C.h0) / 2, 0); B(C.w + .10, .10, C.d + .08, 0, H0 + .05, 0); B(C.w + .16, .035, C.d + .13, 0, H0 + .115, 0); B(C.w - .12, .045, C.d - .05, 0, C.h0 + C.h1, 0);
    // ผนังหลังกำมะหยี่ + แสงไฟไล่จากด้านบน
    const velvet = ccsArcTex(512, 512, (q, w, h) => { const l = q.createLinearGradient(0, 0, 0, h); l.addColorStop(0, "#5a3a92"); l.addColorStop(.35, "#3a2368"); l.addColorStop(1, "#1d1138"); q.fillStyle = l; q.fillRect(0, 0, w, h); for (let i = 0; i < 9000; i++) { q.fillStyle = Math.random() < .5 ? "rgba(255,255,255,.028)" : "rgba(0,0,0,.05)"; q.fillRect(Math.random() * w, Math.random() * h, 1.4, 2.4); } for (let i = 0; i < 4; i++) { const x = w * (i + .5) / 4, r = q.createRadialGradient(x, 0, 4, x, h * .1, h * .75); r.addColorStop(0, "rgba(255,226,170,.55)"); r.addColorStop(1, "rgba(255,226,170,0)"); q.fillStyle = r; q.fillRect(0, 0, w, h); } });
    const vm = new X({ map: velvet, roughness: .95, emissive: 0xffffff, emissiveMap: velvet, emissiveIntensity: .45 }); for (const [y, h] of [[C.h0, C.h1], [C.h0 + C.h1, C.h2 + .08]]) { const p = new R(new Te(C.w - .13, h), vm); p.position.set(0, y + h / 2, -C.d / 2 + .035); p.receiveShadow = !0; g.add(p); const led = new R(new ee(C.w - .22, .014, .020), new X({ color: 0xfff0cf, emissive: 0xffe2a8, emissiveIntensity: 2.4 })); led.position.set(0, y + h - .035, C.d / 2 - .075); g.add(led); }
    // แท่นและป้ายชื่อแต่ละช่อง (เห็นตั้งแต่ยังไม่ได้ถ้วย)
    AR_CASE.slot = []; const pad = new X({ color: 0x5b2196, roughness: .92 }); for (let r = 0; r < 2; r++) for (let i = 0; i < 4; i++) { const ev = i < 2 ? "ag" : "sw", c = (r ? 0 : 2) + i % 2, x = (i - 1.5) * (C.w - .16) / 4, y = r ? C.h0 + C.h1 + .024 : C.h0 + .028; const p = new R(new re(.205, .215, .022, 48), pad); p.position.set(x, y + .011, -.02); p.receiveShadow = !0; g.add(p); const t = ccsArcTex(384, 96, (q, w, h) => { const l = q.createLinearGradient(0, 0, w, h); l.addColorStop(0, "#c9983f"); l.addColorStop(.5, "#ffeab5"); l.addColorStop(1, "#c08f38"); q.fillStyle = l; q.fillRect(0, 0, w, h); q.fillStyle = "#3d2305"; q.textAlign = "center"; q.textBaseline = "middle"; q.font = "700 38px Mitr,sans-serif"; q.fillText(ev === "ag" ? "AGILITY" : "SWIMMING", w / 2, 32); q.font = "600 32px Mitr,sans-serif"; q.fillText(AR_CLASS[c][0], w / 2, 70); }), pl = new R(new Te(.30, .075), new X({ map: t, metalness: .12, roughness: .40 })); pl.position.set(x, y + .048, C.d / 2 - .035); pl.rotation.x = -.32; g.add(pl); AR_CASE.slot.push({ ev, c, x, y: y + .022, r }); }
    // บานกระจกกรอบทองเหลือง
    const glass = new X({ color: 0xdfeefc, transparent: !0, opacity: .10, roughness: .04, metalness: .1, depthWrite: !1 }); for (const s of [-1, 1]) { const w = (C.w - .15) / 2, gl = new R(new Te(w, H0 - C.h0 - .03), glass); gl.position.set(s * w / 2, (H0 + C.h0) / 2, C.d / 2 + .004); gl.renderOrder = 3; g.add(gl); for (const x of [s * .006, s * (w - .004)]) B(.014, H0 - C.h0 - .02, .018, x, (H0 + C.h0) / 2, C.d / 2 + .004, brass, .005); B(.016, .17, .028, s * .038, 1.02, C.d / 2 + .026, brass, .007); }
    const sg = ccsArcTex(1024, 128, (q, w, h) => { const l = q.createLinearGradient(0, 0, 0, h); l.addColorStop(0, "#3a1d5e"); l.addColorStop(1, "#24103f"); q.fillStyle = l; q.fillRect(0, 0, w, h); q.strokeStyle = "#e8bd5a"; q.lineWidth = 7; q.strokeRect(8, 8, w - 16, h - 16); q.fillStyle = "#ffe29a"; q.font = "800 60px Mitr,sans-serif"; q.textAlign = "center"; q.textBaseline = "middle"; q.fillText("🏆  หอเกียรติยศแชมเปี้ยน  🏆", w / 2, h / 2 + 4); }), sp = new R(new Te(1.72, .215), new X({ map: sg, roughness: .5, emissive: 0xffffff, emissiveMap: sg, emissiveIntensity: .35 })); sp.position.set(0, H0 + .262, .335); g.add(sp); B(1.76, .25, .03, 0, H0 + .262, .315);
    AR_CASE.root = group; AR_CASE.sig = "";
  }
  function arCaseSync() {   // วางถ้วยทองที่ได้จริงลงตู้ (เรียกตอนเข้าบ้านและหลังรับรางวัล)
    const C = AR_CASE; if (!C.root || !C.slot || !Le[0]?.rig?.poseMesh) return; const all = typeof WA != "undefined" && WA, won = C.slot.filter((s) => all || arGold(s.ev, s.c)), sig = won.map((s) => s.ev + s.c).join(); if (sig === C.sig) return; C.sig = sig; C.cups ??= {};
    C.hold ??= (() => { const h = new J(); h.position.set(C.x, 0, C.z); C.root.add(h); return h; })(); C.hold.clear(); arSurf.q = .55; try { for (const s of won) { const k = s.ev + s.c, cup = C.cups[k] ??= arCup(s.ev, s.c, 1); cup.scale.setScalar([.88, .84, .76, .75][s.c]); cup.position.set(s.x, s.y, -.02); C.hold.add(cup); } } finally { arSurf.q = 1; }
  }

  // ---------- หน้าตู้ถ้วย + ไอเท็มลับในศูนย์ประกวด ----------
  function arTrophyHtml() {
    const n = ["ag", "sw"].reduce((t, e) => t + [0, 1, 2, 3].filter((c) => arGold(e, c)).length, 0);
    return '<section class="arEv arHall"><div class="arEvT"><b>🏆 ตู้ถ้วยของน้อง</b><small>ถ้วยทอง ' + n + "/8 ใบ · ตั้งโชว์ในตู้กระจกที่บ้าน</small></div><div class=\"arCups\">" + ["ag", "sw"].map((e) => [0, 1, 2, 3].map((c) => { const g = arGold(e, c); return '<div class="arCupI' + (g ? "" : " off") + '"><img src="ui/cup_' + e + c + '.webp" alt=""><small>' + (e === "ag" ? "อุปสรรค" : "ว่ายน้ำ") + "<br>" + AR_CLASS[c][0] + "</small></div>"; }).join("")).join("") + '</div></section><section class="arEv arHall"><div class="arEvT"><b>🎁 ไอเท็มลับ</b><small>ใส่ได้จริง หาซื้อที่ไหนไม่ได้ ได้จากฝีมือเท่านั้น</small></div><div class="arSec">' + Object.entries(AR_WIN).map(([k, v]) => { const g = arHasWin(k) || (typeof WA != "undefined" && WA); return '<div class="arSecI' + (g ? "" : " off") + '"><img src="ui/win_' + k + '.webp" alt=""><div><b>' + (g ? v.ic + " " + v.n : "❓ ไอเท็มลับ") + "</b><small>" + (g ? (CCS_DESC["win:" + k] ?? "") : "วิธีได้: " + v.hint) + "</small>" + (g ? '<button data-arw="' + k + '">' + (Ar().neck === "win:" + k ? "ถอด" : "ใส่เลย") + "</button>" : "") + "</div></div>"; }).join("") + "</div></section>";
  }
  function arTrophyBind(redo) { Ea.querySelectorAll("[data-arw]").forEach((b) => (b.onclick = () => { const k = "win:" + b.dataset.arw; Ar().neck === k ? delete Ar().neck : (Ar().neck = k); x1(); _t(z); ke("heart"); redo(); })); }
