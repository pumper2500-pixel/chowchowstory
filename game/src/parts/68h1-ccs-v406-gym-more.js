  // ===== v406: ยิมใช้ได้ครบทุกชิ้น + เวทีเต้นแอโรบิคข้างยิม 17:00–20:00 + กระดานหกในสนามเด็กเล่น =====
  function gyBall(q, r, m) { q.ball(r, m, 0, 0, 0, { n: 36 }); for (let i = 0; i < 5; i++) { const a = (i - 2) * .30; q.tor(r * Math.cos(a) * 1.001, .0035, m, 0, r * Math.sin(a), 0, { r: [Math.PI / 2, 0, 0], n: 40 }); } q.cyl(.012, .006, "whtP", 0, r, 0, { n: 12 }); }
  // บาร์โหนระดับพอดีตัวชาวเมือง ยื่นออกนอกโครงเดิม (แขนสั้น หัวโต → บาร์อยู่หน้าใบหน้า)
  const GPB = { x: -6.25, y: 1.80 };
  function gyPullBar(k, x1, z0, z1) { for (const z9 of [z0, z1]) { k.box(.30, .045, .06, "org", (x1 + GPB.x) / 2, GPB.y, z9, { b: .008 }); k.tube([[x1 + .03, GPB.y - .34, z9], [GPB.x, GPB.y - .02, z9]], .016, "black", { n: 3, k: 8 }); } k.cyl(.019, z1 - z0 + .10, "steel", GPB.x, GPB.y, (z0 + z1) / 2, { n: 16, r: [Math.PI / 2, 0, 0] }); for (const s of [-1, 1]) k.cyl(.0225, .16, "black", GPB.x, GPB.y, .45 + s * .20, { n: 16, r: [Math.PI / 2, 0, 0] }); k.box(.60, .03, .90, "rubber", -5.95, .016, .45, { b: .006 }); }
  // ลูกบอล/โฟม: กลิ้งจากที่เก็บมาหาคน (ไม่วาร์ป)
  const gyRoll = (id, p, dt, q) => { const O = GYM.O[id]; O.fr = GYM.fr; const o = O.o, a = o.position.clone(); o.position.lerp(p, a.distanceToSquared(p) > .02 && !O.in ? 1 - Math.exp(-dt * 5) : 1); if (a.distanceToSquared(p) < .004) O.in = 1; if (q) o.quaternion.copy(q); };
  const gyW = (A, x, y, z1) => { const c = Math.cos(A.yaw), s = Math.sin(A.yaw); return gyV(A.x + x * c + z1 * s, GYM.y + y, A.z - x * s + z1 * c); };
  const GYM_X = {
    // โหนบาร์ ดึงข้อ
    pull(A, { q, dt, dy, hs, HR, HL }) {
      const T = 2.3, n = 6, s0 = 1.5, s1 = s0 + n * T + .9, C = s1 + 6.5, u = q % C, cr = gySm(u, .30, .62) * (1 - gySm(u, .66, .82)) + Math.sin(Math.PI * gySm(u, s1 + .28, s1 + .85)), up = gySm(u, .68, 1.02) * (1 - gySm(u, s1, s1 + .32)), g = gySm(u, .56, .95) * (1 - gySm(u, s1 - .02, s1 + .18)), re9 = u > s0 && u < s0 + n * T ? (u - s0) % T / T : 0, dn9 = re9 < .44 ? gySm(re9, 0, .44) : 1 - gySm(re9, .52, .96), hang = GPB.y - .44 - .232, hy = hs - .12 * cr + (hang + .335 * dn9 - hs) * up, sw = .035 * Math.sin(q * 2.1) * up * (1 - dn9 * .6), bx = gyV(.19, GPB.y, .33);
      const ft = (s) => up > .02 ? [s * .085, Math.max(.032, hy - .335 + .02 * s * Math.sin(q * 2.1)), -.13 * up + sw, .7 * up] : [s * .105, .032, -.01];
      gyPose(A, dt, { hip: [0, hy, sw * .5], pitch: .10 * cr - .06 * up + .10 * dn9 * up, look: [(1 - g) * dy, -.22 * g - .12 * dn9], br: 2.6, fL: ft(1), fR: ft(-1), R: gyMix(HR, bx.clone().setX(-bx.x), g), L: gyMix(HL, bx, g), aR: gyV(1, 0, 0), aL: gyV(1, 0, 0), nR: g > .5 ? gyV(0, 0, 1) : gyV(.6, 0, -.8), nL: g > .5 ? gyV(0, 0, 1) : gyV(-.6, 0, -.8), gR: g, gL: g, pR: gyV(-.75, -.75, -.1), pL: gyV(.75, -.75, -.1) });
    },
    // ห่วง: กระโดดจับ แกว่งตัว ยกเข่าค้าง
    rings(A, { q, dt, dy, hs, HR, HL }) {
      const T = 2.6, n = 6, s0 = 1.6, s1 = s0 + n * T + .8, C = s1 + 6, u = q % C, cr = gySm(u, .30, .62) * (1 - gySm(u, .66, .82)) + Math.sin(Math.PI * gySm(u, s1 + .25, s1 + .8)), up = gySm(u, .68, 1.0) * (1 - gySm(u, s1, s1 + .30)), g = gySm(u, .56, .95) * (1 - gySm(u, s1 - .02, s1 + .18)), re9 = u > s0 && u < s0 + n * T ? (u - s0) % T / T : 0, kn = re9 < .34 ? gySm(re9, 0, .34) : 1 - gySm(re9, .60, .95), Y9 = 1.455, hy = hs - .12 * cr + (Y9 - .36 - .232 - hs) * up, sw = .06 * Math.sin(q * 2.42) * up * (1 - .6 * kn), H9 = gyV(.20, Y9, .32);
      const ft = (s) => up > .02 ? [s * .09, Math.max(.032, hy - .365 + .275 * kn), (-.02 - sw) * (1 - kn) + .275 * kn * up, .35 * up - .2 * kn] : [s * .105, .032, -.01];
      gyPose(A, dt, { hip: [0, hy, sw], pitch: -.10 * up - .16 * kn * up, look: [(1 - g) * dy, -.10 * g + .18 * kn], br: 2.6, fL: ft(1), fR: ft(-1), R: gyMix(HR, H9.clone().setX(-.20), g), L: gyMix(HL, H9, g), aR: gyV(0, 0, 1), aL: gyV(0, 0, 1), nR: g > .5 ? gyV(1, 0, .2) : gyV(.6, 0, -.8), nL: g > .5 ? gyV(-1, 0, .2) : gyV(-.6, 0, -.8), gR: g, gL: g, pR: gyV(-.9, -.55, -.1), pL: gyV(.9, -.55, -.1) });
    },
    // ครันช์บนลูกบอล: หลังพิงบอล บอลยุบและกลิ้งตามตัว
    ballc(A, { q, dt, dy }) {
      const T = 2.3, n = 10, s0 = 1.6, s1 = s0 + n * T, C = s1 + 6, u = q % C, on = gySm(u, .3, s0) * (1 - gySm(u, s1, s1 + .9)), re9 = u > s0 && u < s1 ? (u - s0) % T / T : 0, e = re9 < .42 ? gySm(re9, 0, .42) : 1 - gySm(re9, .50, .96), pit = -.16 - 1.02 * on + .72 * e * on, hy = .285 - .03 * on, hz = .11 + .05 * on, c = Math.cos(pit), s = Math.sin(pit), Q = (x, y1, z9) => gyV(x, hy + y1 * c - z9 * s, hz + y1 * s + z9 * c);
      gyPose(A, dt, { hip: [0, hy, hz], pitch: pit, look: [(1 - on) * dy, .10 + .14 * e], br: 2.6, fL: [.15, .032, .46], fR: [-.15, .032, .46], R: gyMix(gyV(-.16, .37, .30), Q(-.34, .455, .10), on), L: gyMix(gyV(.16, .37, .30), Q(.34, .455, .10), on), nR: on > .5 ? gyV(1, 0, .1) : gyV(0, -1, 0), nL: on > .5 ? gyV(-1, 0, .1) : gyV(0, -1, 0), gR: .15, gL: .15, pR: gyV(-1, .2, .1), pL: gyV(1, .2, .1) });
      gyRoll("bm", gyW(A, 0, .215, -.10 - .05 * on + .035 * e), dt, gyT.q.setFromEuler(new Yn(.5 * e, A.yaw, 0, "YXZ"))); GYM.O.bm.o.scale.set(1.04, .955, 1.04);
    },
    // ถือลูกบอล: ก้มหยิบ ย่อแล้วดันออกหน้า บิดตัวซ้ายขวา
    balls(A, { q, dt, dy, hs, HR, HL }) {
      const Ts = 2.5, ns = 6, s0 = 2.6, s1 = s0 + ns * Ts, Tw = 1.9, nw = 7, s2 = s1 + nw * Tw, C = s2 + 5.5, u = q % C, g = gySm(u, .5, 1.1) * (1 - gySm(u, s2 + 1.2, s2 + 1.7)), bd = gySm(u, .35, 1.1) * (1 - gySm(u, 1.3, 2.2)) + gySm(u, s2 + .3, s2 + 1.2) * (1 - gySm(u, s2 + 1.6, s2 + 2.5)), re9 = u > s0 && u < s1 ? (u - s0) % Ts / Ts : 0, sq = re9 < .45 ? gySm(re9, 0, .45) : 1 - gySm(re9, .52, .95), tw = u > s1 && u < s2 ? Math.sin((u - s1) / Tw * Math.PI * 2 / 1) * gySm(u, s1, s1 + .5) * (1 - gySm(u, s2 - .5, s2)) : 0, r = .232;
      const low = gyV(0, .24, .34), ch = gyV(0, .545 - .12 * sq, .335 + .10 * sq), B9 = gyMix(ch, low, bd), a = tw * .85, c = Math.cos(a), s = Math.sin(a), cz = B9.z, B8 = gyV(cz * s * (1 - bd), B9.y, cz * c + cz * (1 - c) * .15), sd = (q9) => gyV(B8.x + q9 * r * c, B8.y - .02, B8.z - q9 * r * s);
      gyPose(A, dt, { hip: [.02 * tw, hs - .135 * bd - .15 * sq, -.11 * bd - .10 * sq], pitch: .74 * bd + .16 * sq, tw: .55 * tw, look: [(1 - g) * dy + .45 * tw, -.45 * bd], br: 2.8, fL: [.15, .032, .0], fR: [-.15, .032, .0], R: gyMix(HR, sd(-1), g), L: gyMix(HL, sd(1), g), nR: g > .5 ? gyV(c, 0, -s) : gyV(.6, 0, -.8), nL: g > .5 ? gyV(-c, 0, s) : gyV(-.6, 0, -.8), gR: .12, gL: .12, pR: gyV(-.8, -.6, -.2), pL: gyV(.8, -.6, -.2) });
      gyRoll("bp", g > .85 ? gyW(A, B8.x, B8.y, B8.z) : gyW(A, 0, .24, .34), dt, gyT.q.setFromEuler(new Yn(0, A.yaw + a, 0)));
    },
    // โฟมโรลเลอร์: เอนหลังทับ ไถไปมา โฟมหมุนตามจริง
    foam(A, { q, dt, dy }) {
      const on = gySm(q, .4, 1.6), m = Math.sin(q * 1.25), sl = .10 * m * on, pit = -.18 - .92 * on, hy = .135 + .055 * on, hz = .05 + sl, c = Math.cos(pit), s = Math.sin(pit), Q = (x, y1, z9) => gyV(x, hy + y1 * c - z9 * s, hz + y1 * s + z9 * c);
      gyPose(A, dt, { hip: [0, hy, hz], pitch: pit, look: [(1 - on) * dy, .16], br: 1.5, fL: [.13, .032, .40], fR: [-.13, .032, .40], R: gyMix(gyV(-.14, .30, .25), Q(.05, .235, .205), on), L: gyMix(gyV(.14, .30, .25), Q(-.05, .215, .215), on), nR: on > .5 ? gyV(0, -.4, -1) : gyV(0, -1, 0), nL: on > .5 ? gyV(0, -.4, -1) : gyV(0, -1, 0), gR: .1, gL: .1, pR: gyV(-1, .1, .3), pL: gyV(1, .1, .3) });
      gyRoll("fm", gyW(A, 0, .066, -.135 + sl * .5), dt, gyT.q.setFromEuler(new Yn(sl * .5 / .066, A.yaw, 0, "YXZ")));
    },
    aero: (A, o) => aerDance(A, o),
  };
  // ตารางยิมใหม่: แบ่งเครื่องเป็น 6 กลุ่ม แต่ละช่วง 48 นาทีในเกมทุกคนเวียนคนละกลุ่ม → กระสอบ บาร์โหน ห่วง ลูกบอล มีคนใช้เกือบตลอดเวลาเปิด
  (() => {
    const G9 = [[12], [19], [20], [21, 22], [1, 2, 23, 13], [6, 8, 10, 11, 14, 15]], N9 = ["พี่เจมส์", "พี่นุ่น", "เฮียตง", "มิว", "พี่โอม", "พี่แพรว"], t0 = 5.8, W9 = .8, n = 22;
    N9.forEach((nm, p) => { const r = RSD_H.find((q) => q[1] === nm); if (!r) return; const P = []; let was = ""; for (let s = 0; s < n; s++) { const rest = (s + p * 4) % 12 < 3, g = G9[(s + p) % 6], e = rest ? ["in"] : ["gym", g[(s + p) % g.length]], k = e.join(); if (k !== was) P.push([+(t0 + s * W9).toFixed(2), ...e]); was = k; } P.push([23.7, "in"]); r[4] = P; });
  })();

  // ---------- เวทีแอโรบิค: ลานข้างยิมฝั่งถนน (ข้างต้นไม้สีเหลือง) ----------
  const AER = { x: 42.6, z: -42.2, sz: -46.6, y: .10, sy: .46, n: 0, BPM: 126, day: -1, L: [], P: [[0, 0]], dz: [] };
  const AER_S = [[0, 0], [-2.35, -1.75], [0, -1.55], [2.35, -1.75], [-2.35, .75], [0, .95], [2.35, .75]];   // 0 = ครูบนเวที
  const AER_POOL = ["คุณแม่พลอย", "เชฟหมี", "คุณมะลิ", "พี่แนน", "ลุงหนวด", "คุณจูน", "พี่กันต์", "ป้าอร", "ลุงชัย", "คุณตาบุญ", "คุณยายดา"];
  const AER_SAY = { t: ["หนึ่ง สอง สาม สี่! เปลี่ยน!", "ยกเข่าสูง ๆ อีกนิด!", "ยิ้มด้วยนะคะทุกคน!", "เจ้าขนฟูมาเต้นด้วยกันสิ!"], s: ["สนุกจัง เหงื่อท่วมเลย", "ครูขา ช้าหน่อย…", "วันนี้เผาไปกี่แคลแล้วนะ", "มาเต้นด้วยกันสิเจ้าขนฟู"] };
  // สุ่มคนเต้นใหม่ทุกวัน 5–6 คน
  function aerSlot(A, h, rain) {
    if (h < 16.55 || h >= 20 || (rain && AER.g)) return -1; if (A.name === "ครูแอน") return 0; if (A.kid || A.car || A.out) return -1;
    const day = Math.floor(gameT()); if (AER.day !== day) { AER.day = day; const rn = arRnd(day * 37 + 11), L = [...AER_POOL]; for (let i = L.length - 1; i > 0; i--) { const q = rn() * (i + 1) | 0; [L[i], L[q]] = [L[q], L[i]]; } AER.L = L.slice(0, 5 + (rn() * 2 | 0)); }
    const i = AER.L.indexOf(A.name); return i < 0 || h < 16.62 + i * .03 ? -1 : i + 1;
  }
  function aerSpot(i) { const S = AER_S[i]; if (!S || !AER.g) return null; const t = i === 0; return { gym: "aero", gi: i, x: AER.x + S[0], z: t ? AER.sz + .15 : AER.z + S[1], y: t ? AER.sy : AER.y, yaw: t ? 0 : Math.PI, front: t ? [AER.x + 3.55, AER.sz + .2] : [AER.x + S[0], AER.z + S[1] + .9], fy: t ? 0 : AER.y, says: AER_SAY[t ? "t" : "s"] }; }
  // ท่าเต้น 8 ท่า ท่าละ 16 จังหวะ ทุกคนนับจังหวะเดียวกับเพลง · ครูหันหน้าเข้าหาคนเต้น ทำด้านเดียวกันแบบกระจก
  function aerDance(A, { S, i, dt, t, near, dy, hs, HR, HL }) {
    const P = Math.PI, h = j.time % 1 * 24, lead = i === 0, late = lead ? 0 : [0, .05, .10, .03, .14, .07, .18][i], b = t * AER.BPM / 60 - late, yo = S.y - GYM.y, sd = lead ? -1 : 1, amp = lead ? 1.05 : .82 + (A.seed % 5) * .05, on = h >= 17 && h < 19.96, off = !lead && A.seed % 7 === 2 && Math.floor(b / 16) % 3 === 1 ? -1 : 1;   // บางคนหมุนผิดข้างบ้าง
    AER.n = 1; AER.last = t; A.q += 0; const V = gyV, m = on ? Math.floor(b / 16) % 8 : 8, w = b % 16, s1 = Math.sin(P * b), s2 = Math.sin(P * b / 2), bn = .5 - .5 * Math.cos(2 * P * b), dir = sd * off;
    let hip = [0, hs - .018 * bn, 0], pit = .02, tw = 0, lk = [0, .02], fL = [.105, .032, -.01], fR = [-.105, .032, -.01], R1 = V(-.24, .46, .10), L1 = V(.24, .46, .10), nR = V(1, 0, 0), nL = V(-1, 0, 0), g = .3;
    const lift = (f, k, z1 = .07) => { f[1] += .15 * k * amp; f[2] += z1 * k * amp; f[3] = .35 * k; };
    if (m === 8) { const a = Math.sin(t * .9) * .9; hip[0] = .05 * a; tw = .12 * a; const u = gySm(Math.abs(a), .2, .8), R8 = a > 0 ? u : 0, L8 = a < 0 ? u : 0; R1 = gyMix(HR, V(-.20, 1.02, .16), R8); L1 = gyMix(HL, V(.20, 1.02, .16), L8); lk = [near ? dy : 0, -.05]; g = .05; }   // ยืดเส้นรอเริ่ม
    else if (m === 0) { lift(fL, Math.max(0, s1)); lift(fR, Math.max(0, -s1)); R1.set(-.20, .58 + .10 * s1, .16 + .16 * s1); L1.set(.20, .58 - .10 * s1, .16 - .16 * s1); tw = .10 * s1; g = .8; }
    else if (m === 1) { const x = .17 * s2 * dir * amp, c = Math.abs(s2); hip[0] = x; fL[0] += Math.max(0, x) * 1.3; fR[0] += Math.min(0, x) * 1.3; const o = c; R1.set(-.18 - .22 * o, .66 + .26 * o, .26 - .16 * o); L1.set(.18 + .22 * o, .66 + .26 * o, .26 - .16 * o); tw = .06 * s2; }
    else if (m === 2) { const q = .5 - .5 * Math.cos(P * b), hop = .055 * Math.abs(Math.sin(P * b)) * amp; hip[1] += hop; fL = [.095 + .13 * q, .032 + hop, 0]; fR = [-.095 - .13 * q, .032 + hop, 0]; R1 = gyMix(V(-.27, .40, .06), V(-.24, 1.05, .14), q); L1 = gyMix(V(.27, .40, .06), V(.24, 1.05, .14), q); g = .05; }
    else if (m === 3) { const a = Math.max(0, s1), c = Math.max(0, -s1); R1 = gyMix(V(-.14, .60, .22), V(.02, .80, .44), a); L1 = gyMix(V(.14, .60, .22), V(-.02, .80, .44), c); tw = .30 * (a - c); hip[1] -= .04; fL[0] = .15; fR[0] = -.15; fR[3] = .4 * a; fL[3] = .4 * c; g = 1; }
    else if (m === 4) { const q = .5 - .5 * Math.cos(P * b / 1), dn9 = q * amp; hip = [0, hs - .14 * dn9, -.09 * dn9]; pit = .20 * dn9; fL[0] = .17; fR[0] = -.17; const cl = .05 + .15 * q; R1.set(-cl, .70 - .08 * q, .32); L1.set(cl, .70 - .08 * q, .32); g = .02; if (near && lead && q < .04 && (A.cb ?? -9) < b - 1) { A.cb = b; gySnd("clap", .35); } }
    else if (m === 5) { const a = Math.max(0, s1), c = Math.max(0, -s1); lift(fL, a, .12); lift(fR, c, .12); fL[0] += .05 * a; fR[0] -= .05 * c; const k = a + c; R1 = gyMix(V(-.24, 1.02, .14), V(-.17, .62, .26), k); L1 = gyMix(V(.24, 1.02, .14), V(.17, .62, .26), k); pit = .06 * k; g = .8; }
    else if (m === 6) { const u = w % 8, e = u < 4 ? gySm(u, .2, 3.6) : 1 - gySm(u, 4.2, 7.6), x = (-.34 + .68 * e) * dir * amp; hip[0] = x; const st = Math.sin(P * b); fL = [x + .105 + .05 * s1, .032 + .06 * Math.max(0, st), -.01]; fR = [x - .105 + .05 * s1, .032 + .06 * Math.max(0, -st), -.01]; const wv = Math.sin(P * b / 2); R1.set(x - .30, .80 + .18 * wv, .14); L1.set(x + .30, .80 - .18 * wv, .14); tw = .12 * dir * (u < 4 ? 1 : -1); g = .05; }
    else { hip[0] = .055 * s1 * amp; tw = .16 * s1; fL[3] = .25 * Math.max(0, s1); fR[3] = .25 * Math.max(0, -s1); const a = .5 + .5 * s1; R1.set(-.18 - .06 * a, .72 + .32 * a, .20); L1.set(.18 + .06 * (1 - a), .72 + .32 * (1 - a), .20); g = .05; lk[0] = .12 * s1; }
    if (lead && near && on) lk[0] += dy * .5; hip[1] += yo; for (const f of [fL, fR]) f[1] += yo; R1 = R1.clone(); L1 = L1.clone(); R1.y += yo; L1.y += yo;
    gyPose(A, dt, { hip, pitch: pit, tw, look: lk, br: on ? 3.2 : 1.6, fL, fR, R: R1, L: L1, nR, nL, gR: g, gL: g, pR: V(-.8, -.55, -.25), pL: V(.8, -.55, -.25) });
  }
  function aerBuild() {
    if (AER.g) return; const g = AER.g = new J(), k = hsKit(g), { x: X0, z: Z0, sz, sy, y: Y } = AER, P = Math.PI; K.add(g); TWN.hid.push(g); g.userData.noMerge = !0; g.name = "aerobic"; AER.led = new X({ color: 0x1a1014, emissive: 0xff6fb0, emissiveIntensity: .4, defines: { CCS_NOWET: "" } }); AER.led2 = new X({ color: 0x10181a, emissive: 0x5fe0e6, emissiveIntensity: .4, defines: { CCS_NOWET: "" } });
    // ลานพื้นยางนิ่ม แผ่นจิ๊กซอว์สลับสี
    { const W = 7.6, D = 5.6, t = ccsArcTex(1024, 768, (c, w, h) => { const C = ["#f7c9d6", "#fbe3b4", "#bfe6dc", "#cfd6f4"], nx = 8, ny = 6, a = w / nx; for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) { c.fillStyle = C[(x + y * 2) % 4]; c.fillRect(x * a, y * a, a + 1, a + 1); } c.strokeStyle = "rgba(120,80,90,.22)"; c.lineWidth = 3; for (let y = 0; y <= ny; y++) { c.beginPath(); for (let q = 0; q <= w; q += 8) c.lineTo(q, y * a + (Math.sin(q / a * P * 6) > .2 ? 7 : -7) * (y % ny ? 1 : 0)); c.stroke(); } for (let x = 0; x <= nx; x++) { c.beginPath(); for (let q = 0; q <= h; q += 8) c.lineTo(x * a + (Math.sin(q / a * P * 6) > .2 ? 7 : -7) * (x % nx ? 1 : 0), q); c.stroke(); } for (const [x, z1] of AER_S.slice(1)) skPaw(c, w / 2 + x / W * w, h * .5 + (z1 + .45) / D * h, 40, "rgba(255,255,255,.75)"); const r = arRnd(4); for (let i = 0; i < 2600; i++) { c.fillStyle = `rgba(${r() > .5 ? "255,255,255" : "120,90,90"},${r() * .12})`; c.fillRect(r() * w, r() * h, 2, 2); } }); k.box(W + .16, Y - .004, D + .16, "concrete", X0, (Y - .004) / 2, Z0 - .45, { b: .02 }); const f = new R(new Te(W, D).rotateX(-P / 2), new X({ map: t, roughness: .86 })); f.position.set(X0, Y, Z0 - .45); f.receiveShadow = !0; f.userData.noMerge = f.userData.noOcc = !0; g.add(f); }
    // เวที: พื้นไม้ ขอบไฟ บันไดข้าง
    k.on(k.grp(X0, 0, sz), () => {
      k.box(5.6, sy - .05, 2.5, "char", 0, (sy - .05) / 2, 0, { b: .03 }); k.box(5.7, .05, 2.6, "deck", 0, sy - .025, 0, { b: .012 }); for (const y of [.12, sy - .085]) k.box(5.64, .028, .02, AER.led, 0, y, 1.262, { b: 0, ns: !0 }); for (let i = 0; i < 14; i++) k.box(.25, .16, .012, i & 1 ? "pink" : "mint", -2.6 + i * .4, .255, 1.258, { b: .003 });
      for (const [i, y] of [[0, .15], [1, .30]]) k.box(.34, y, 1.1, "deck", 3.28 - i * .32, y / 2, .1, { b: .012 });
      // ฉากหลังโค้ง: วงรุ้งไฟสามชั้น + ป้าย
      const arc = (r, m, z9, th = .05) => k.tube(Array.from({ length: 25 }, (_, i) => { const a = i / 24 * P; return [Math.cos(a) * r * 1.28, sy + .05 + Math.sin(a) * r, z9]; }), th, m, { n: 60, k: 10 }); arc(2.02, "whtP", -1.02, .075); arc(1.86, AER.led, -1.0, .034); arc(1.70, AER.led2, -.99, .030); arc(1.54, "yel", -.98, .034);
      const back = new mn(); back.moveTo(-1.88, 0); for (let i = 0; i <= 30; i++) { const a = P - i / 30 * P; back.lineTo(Math.cos(a) * 1.88, Math.sin(a) * 1.46); } const bg = new yi(back, { depth: .05, bevelEnabled: !1, curveSegments: 24 }); k.put(bg, "sky", 0, sy + .05, -1.06, { keep: !0 });
      k.sign(2.9, .92, (c, w, h) => { const q = c.createLinearGradient(0, 0, w, 0); q.addColorStop(0, "#ff7fb2"); q.addColorStop(1, "#ffb25e"); c.fillStyle = q; c.beginPath(); c.roundRect(4, 4, w - 8, h - 8, h * .22); c.fill(); skPaw(c, w * .10, h * .50, h * .24, "#fff"); skTxt(c, "CHOW AEROBIC", w * .57, h * .38, h * .36, "#fff", { w: 700, max: w * .76 }); skTxt(c, "เต้นด้วยกันทุกเย็น 17:00 – 20:00", w * .57, h * .74, h * .20, "#fff7ec", { w: 600, max: w * .76 }); }, 0, sy + .86, -.975, { px: 1024, glow: .5 });
      // ลำโพงสองข้าง + ไฟสปอต + แถบเสียงเต้นตามจังหวะ
      for (const s of [-1, 1]) { k.box(.56, 1.16, .46, "black", s * 2.42, sy + .58, -.62, { b: .03 }); for (const [y, r] of [[.34, .20], [.82, .145]]) { k.cyl(r + .03, .03, "steel", s * 2.42, sy + y, -.385, { n: 30, r: [P / 2, 0, 0] }); k.cyl(r, .032, "char", s * 2.42, sy + y, -.380, { n: 30, r: [P / 2, 0, 0] }); k.ball(r * .42, "black", s * 2.42, sy + y, -.372, { n: 18, s: [1, 1, .5] }); } k.box(.12, .12, .2, "black", s * 2.42, sy + 1.28, -.52, { b: .02, r: [.5, -s * .5, 0] }); }
      k.cyl(.012, .5, "steel", 2.05, sy + .25, .75, { n: 8 }); k.lathe([[0, 0], [.09, 0], [.09, .02], [0, .02]], "black", 2.05, sy, .75, { n: 20 }); for (let i = 0; i < 3; i++) k.cyl(.032, .17, ["sky", "mint", "pink"][i], -2.0 + i * .11, sy + .085, .82, { n: 14 });
    });
    { const I = AER.eq = new di(new ee(.13, 1, .03).translate(0, .5, 0), AER.led2, 18); I.userData.noMerge = I.userData.noOcc = !0; I.frustumCulled = !1; g.add(I); AER.m = new Oe(); for (let i = 0; i < 18; i++) I.setMatrixAt(i, AER.m.makeScale(1, .1, 1).setPosition(X0 - 1.445 + i * .17, sy + .07, sz - .965)); }
    // ราวธงสามเหลี่ยม เสาสองมุม ม้านั่งวางกระเป๋า กระถาง
    for (const s of [-1, 1]) { k.cyl(.045, 2.5, "whtP", X0 + s * 3.95, 1.25, Z0 + 2.15, { n: 14 }); k.ball(.07, "pink", X0 + s * 3.95, 2.54, Z0 + 2.15); pt.push({ x: X0 + s * 3.95, z: Z0 + 2.15, hw: .07, hd: .07 }); const a = [X0 + s * 3.95, 2.46, Z0 + 2.15], b = [X0 + s * 2.55, sy + 1.75, sz - 1.0]; k.tube([a, [(a[0] + b[0]) / 2, 1.95, (a[2] + b[2]) / 2], b], .008, "whtP", { n: 24, k: 5 }); for (let i = 1; i < 12; i++) { const u = i / 12, y = (1 - u) ** 2 * a[1] + 2 * u * (1 - u) * 1.95 + u * u * b[1] + .0, px = a[0] + (b[0] - a[0]) * u, pz = a[2] + (b[2] - a[2]) * u; const T = new mn(); T.moveTo(-.09, 0); T.lineTo(.09, 0); T.lineTo(0, -.19); k.put(new yi(T, { depth: .006, bevelEnabled: !1 }), ["pink", "yel", "mint", "sky"][i % 4], px, y - .005 + .03 * Math.sin(u * P), pz, { keep: !0, r: [0, Math.atan2(b[0] - a[0], b[2] - a[2]) + P / 2, 0] }); } }
    for (const s of [-1, 1]) { k.box(.62, .34, .62, "whtP", X0 + s * 4.35, .17, sz + .9, { b: .03 }); skBush(g, X0 + s * 4.35, .32, sz + .9, .36, s > 0 ? ["f_yellow", "f_white"] : ["f_white", "f_yellow"]); pt.push({ x: X0 + s * 4.35, z: sz + .9, hw: .33, hd: .33 }); }
    k.done(); pt.push({ x: X0, z: sz - .1, hw: 2.82, hd: 1.28 }, { x: X0 + 3.15, z: sz + .1, hw: .35, hd: .55, low: !0 }); twLampSet([[X0 - 4.3, Z0 + 1.0, P / 2], [X0 + 4.3, Z0 + 1.0, -P / 2]], 3.1);
  }
  // เพลงสั้นวนเบา ๆ จากลำโพง ดังตามระยะ (สังเคราะห์สด ไม่โหลดไฟล์)
  function aerBeat(vol) {
    const c = _i(), o = c && ccsSfxOut(); if (!o || c.state !== "running") return; const T = 60 / AER.BPM / 2; AER.nx = Math.max(AER.nx ?? 0, c.currentTime + .05); const R9 = [0, 0, 7, 0, 5, 5, 3, 2], M9 = [12, 15, 19, 22, 19, 15, 17, 10];
    while (AER.nx < c.currentTime + .22) { const t = AER.nx, s = AER.st = ((AER.st ?? -1) + 1) % 64, tone = (f, d, v, ty, f2) => { const q = c.createOscillator(), g = c.createGain(); q.type = ty; q.frequency.setValueAtTime(f, t); f2 && q.frequency.exponentialRampToValueAtTime(f2, t + d * .7); g.gain.setValueAtTime(v * vol, t); g.gain.exponentialRampToValueAtTime(.0008, t + d); q.connect(g).connect(o); q.start(t); q.stop(t + d + .02); }, bar = Math.floor(s / 8) % 8, root = 55 * Math.pow(2, R9[bar] / 12); if (s % 2 === 0) tone(130, .16, .5, "sine", 48); else tone(6800, .035, .05, "square"); if (s % 4 === 2) gySnd("clap", .22 * vol); tone(root * (s % 2 ? 2 : 1), .17, .16, "triangle"); if (s % 8 === 0 || s % 8 === 3 || s % 8 === 6) tone(220 * Math.pow(2, (M9[(s >> 1) % 8] + R9[bar] - 12) / 12), .22, .075, "sawtooth"); AER.nx += T; }
  }
  function aerTick(t, dt) {
    if (!AER.g) return; const d = Le[0]; if (!d) return; const D = Math.hypot(d.pos.x - AER.x, d.pos.z - AER.z); AER.g.visible = !Se && D < 120; if (Se) return; const h = j.time % 1 * 24, n = TWN.nt ?? 0, on = h >= 17 && h < 19.96 && t - (AER.last ?? -9) < 1.5, b = t * AER.BPM / 60, pu = on ? Math.pow(1 - b % 1, 2) : 0; AER.on = on; if (D > 60) return;
    AER.led.emissiveIntensity = .35 + 1.5 * n + 1.1 * pu; AER.led2.emissiveIntensity = .35 + 1.5 * n + .9 * pu; if ((AER.fk = (AER.fk ?? 0) + 1) % 2 === 0 && (on || AER.was)) { for (let i = 0; i < 18; i++) { const v = on ? .07 + .34 * Math.abs(Math.sin(b * 1.9 + i * 1.7) * Math.sin(b * .73 + i * .6)) * (.45 + .55 * pu + .2) : .05; AER.eq.setMatrixAt(i, AER.m.makeScale(1, v, 1).setPosition(AER.x - 1.445 + i * .17, AER.sy + .07, AER.sz - .965)); } AER.eq.instanceMatrix.needsUpdate = !0; AER.was = on; }
    if (on && D < 26 && j.started && !ccsArc && !ccsRide && !SV.on) ccsSafe(aerBeat, .55 * Math.pow(1 - D / 26, 1.4));
  }
  // น้องเต้นด้วยได้
  const aerAction = (d) => AER.on && !Se && !ccsArc && Math.abs(d.pos.x - AER.x) < 3.9 && d.pos.z > AER.z - 3.3 && d.pos.z < AER.z + 2.6 ? ["🎵 เต้นแอโรบิคกับชาวเมือง", () => {
    d.dir = d.rig.yaw = Math.PI; ccsActPose("dance", 7); ccsDogSay?.("happy"); const S = z.aero406 ??= { day: -1, n: 0 }, day = Math.floor(gameT()); S.n++; if (S.day !== day) { S.day = day; z.money += 40; Ei(); ke("coin"); rt("🎵 เต้นเก่งมาก! +40💰", d.pos.clone().setY(1.7), "big"); De("🎵 ครูแอนให้ค่าขนม 40💰 สำหรับลูกศิษย์ขนฟูดีเด่นประจำวัน (เต้นต่อได้เรื่อย ๆ)", 3600); _t(z); } else rt("🎵", d.pos.clone().setY(1.6), "cool"); }] : null;

  // ---------- กระดานหก: เด็กสองคนผลัดกันถีบขึ้นลง ----------
  function seeSpot(i) { const q = PKP.see, a = q.rotation.y, s = i ? 1 : -1, c = Math.cos(a), n = Math.sin(a), p = q.position; return { kid: "see", ki: i, x: p.x + s * 1.02 * c, z: p.z - s * 1.02 * n, y: .06, yaw: a + Math.PI / 2 + (i ? Math.PI : 0), front: [p.x + s * 1.08 * c + n * .85, p.z - s * 1.08 * n + c * .85] }; }
  function seeRide(k, t, dt) {
    const q = PKP.see, i = k.spot.ki, s = i ? 1 : -1, O = PKP.seeW ??= [-9, -9]; O[i] = t; const both = t - O[1 - i] < 1.5; if (PKP.seeTm !== t) { PKP.seeTm = t; const w = Math.sin(t * 2.0), to = both ? .165 * Math.sign(w) * Math.pow(Math.abs(w), .62) : -s * .165; PKP.seeA = (PKP.seeA ?? q.rotation.z) + (to - (PKP.seeA ?? q.rotation.z)) * (1 - Math.exp(-dt * 7)); PKP.seeT = PKP.seeA; } q.rotation.z = PKP.seeA; q.updateMatrixWorld(!0);
    const at = (x, y, z1) => q.localToWorld(new H(x, y, z1)), yw = q.rotation.y + Math.PI / 2 + (i ? Math.PI : 0), hi = gySm(s * PKP.seeA, -.165, .165), e = s * PKP.seeA; rsdSeat(k.rig, at(s * 1.06, .155, 0), e * .9, yw, -1.22 + .25 * (1 - hi), 1.15 - .55 * hi, at(s * .80, .285, s * .075), at(s * .80, .285, -s * .075), dt, .1 * Math.sin(t * .8 + i), -.12 * hi);
  }
