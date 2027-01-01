  // ===== v401: ประตูคนขายร้านลุงปั้ม =====
  // เดิมครึ่งกำแพงกระเบื้องปิดรอบร้าน ไม่มีทางเข้าออกเลย ลุงโผล่/หายอยู่ข้างในตามเวลาเปิดปิด
  // ตอนนี้ช่วงที่ติดเตาเป็นประตูบานเปิดออก เช้าลุงเดินมาเปิดประตู เข้าไป ดึงปิด เย็นเดินออกมาปิดร้าน
  const BKD = { z0: .050, z1: -.745, L: .785, hx: 0, hr: .665, hy: .520 };   // บานพับชิดเคาน์เตอร์ มือจับชิดเสาเตา
  function bkDoorBuild(g, k, X1) {
    const { z0, z1, L } = BKD; BKD.hx = X1;
    for (const [a, b] of [[z0 + .052, .570], [-1.670, z1 - .050]]) { k.box(.09, .86, b - a, "zelW", X1, .53, (a + b) / 2, { b: .01 }); k.box(.13, .05, b - a, "walnut", X1, .98, (a + b) / 2, { b: .012 }); }
    for (const z9 of [z0 + .027, z1 - .027]) { k.box(.115, .90, .050, "oak", X1, .565, z9, { b: .010 }); k.box(.145, .050, .062, "walnut", X1, .98, z9, { b: .012 }); k.box(.135, .05, .060, "walnut", X1, .140, z9, { b: .008 }); } k.box(.150, .016, L + .01, "walnut", X1, .133, (z0 + z1) / 2, { b: .005 });
    const o = BKY.door = new J(), q = skKit(o); o.position.set(X1, 0, z0); const cz = -L / 2 - .004, B = q.box;
    for (const z9 of [-.036, -L + .030]) B(.052, .800, .064, "oak", 0, .552, z9, { b: .008 }); for (const [y, h] of [[.192, .080], [.917, .070]]) B(.050, h, L - .125, "oak", 0, y, cz, { b: .008, rot: 1 }); B(.036, .655, L - .130, "zelW", 0, .557, cz, { b: .004 }); B(.13, .05, L - .006, "walnut", 0, .98, cz, { b: .012 });
    for (const s of [-1, 1]) { B(.004, .078, L - .15, "brass", s * .0268, .190, cz, { b: .0015 }); for (const e of [-1, 1]) for (const y of [.160, .220]) q.cyl(.0042, .003, "steel", s * .0292, y, cz + e * (L / 2 - .095), { r: [0, 0, Math.PI / 2], n: 8 });
      // มือจับก้านทองเหลือง + แผ่นรอง + รูกุญแจ
      const h = -BKD.hr - .045; B(.006, .150, .040, "brass", s * .0285, BKD.hy - .020, h, { b: .003 }); q.cyl(.0105, .034, "brass", s * .044, BKD.hy, h, { r: [0, 0, Math.PI / 2], n: 16 }); q.tube([[s * .058, BKD.hy, h - .004], [s * .060, BKD.hy, h + .030], [s * .058, BKD.hy - .002, h + .098]], .0085, "brass", { n: 16 }); q.ball(.0095, "brass", s * .058, BKD.hy - .002, h + .099, { n: 12 }); q.cyl(.0050, .003, "black", s * .0325, BKD.hy - .060, h, { r: [0, 0, Math.PI / 2], n: 10 }); }
    for (const y of [.290, .820]) { q.cyl(.0095, .072, "brass", .034, y, -.002, { n: 16 }); for (const e of [-1, 1]) q.ball(.0105, "brass", .034, y + e * .039, -.002, { n: 10 }); B(.0035, .060, .042, "brass", .0275, y, -.030, { b: .001 }); } B(.010, .024, .012, "steel", 0, BKD.hy, -L + .001, { b: .003 });
    q.sign(.260, .078, (c, w, h) => { c.fillStyle = "#23483f"; c.fillRect(0, 0, w, h); c.strokeStyle = "#e8cf98"; c.lineWidth = 7; c.strokeRect(10, 10, w - 20, h - 20); skTxt(c, "เฉพาะคนขาย", w / 2, h * .54, h * .50, "#fff3d6", { w: 700, max: w * .84 }); }, .0200, .740, cz, { px: 512, glow: .12, ry: Math.PI / 2 });
    q.done(); o.traverse((m) => { m.userData.noMerge = !0; }); g.add(o); BKY.da = 0; return o;
  }
  // จุดเดิน [เวลา, x, z, หัน] พิกัดร้าน: หันหน้าไป +z = 0
  const BKD_P = Math.PI / 2, BKD_IN = [[0, 4.35, -.98, -BKD_P], [2.3, 2.16, -1.06, -BKD_P], [2.75, 2.10, -1.06, -.72], [3.45, 2.16, -1.08, -.60], [3.95, 2.10, -.66, -1.1], [4.95, 1.42, -.38, -BKD_P], [5.45, 1.40, -.40, BKD_P], [5.75, 1.43, -.42, BKD_P], [6.70, 1.17, -.42, BKD_P + .25], [7.05, 1.15, -.40, BKD_P + .25], [7.55, 1.16, -.24, -BKD_P], [8.95, 0, -.14, -BKD_P * .8], [9.35, 0, -.14, 0]],
    BKD_OUT = [[0, 0, -.14, 0], [.45, .10, -.14, BKD_P], [1.75, 1.17, -.38, BKD_P], [2.15, 1.17, -.42, BKD_P + .25], [2.95, 1.46, -.42, BKD_P], [4.05, 2.12, -.80, BKD_P + .5], [4.45, 2.14, -1.06, .5], [4.80, 2.14, -1.06, 0], [5.85, 2.10, -1.06, -.72], [6.15, 2.10, -1.06, -.72], [6.60, 2.16, -1.06, BKD_P], [8.85, 4.35, -.98, BKD_P]];
  const bkdAt = (L, q) => { let i = 0; while (i < L.length - 2 && q > L[i + 1][0]) i++; const a = L[i], b = L[i + 1], u = Math.min(1, Math.max(0, (q - a[0]) / (b[0] - a[0]))); return [wkM(a[1], b[1], u), wkM(a[2], b[2], u), a[3] + ccsWrapA(b[3] - a[3]) * wkE(0, 1, u)]; };
  // ความสูงพื้นใต้เท้า: แท่น 42 ซม. → ขั้น → พื้นร้าน → ทราย
  const bkdY = (x) => x < 1.06 ? .420 : x < 1.36 ? .2735 : x < 1.80 ? .127 : 0;
  // มือจับด้านใน/นอก ตามองศาบาน
  const bkdH = (a, s) => { const r = -BKD.hr, c = Math.cos(a), n = Math.sin(a), px = s * .062; return new H(BKD.hx + px * c + r * n, BKD.hy, BKD.z0 - px * n + r * c); };
  const bkdS = () => y0.find((s) => s.rig === md);
  function bkDoorTick(open, dt, t) {
    if (!BKY.C && BKY.w && md?.bones) ccsSafe(() => bkWork(bkdS(), .016, t, !1, null));   // ตั้งของบนโต๊ะให้เข้าที่ก่อนเปิดร้านครั้งแรก (เดิมก้อนแป้งค้างขนาดเริ่มต้น ใหญ่เท่าตัวลุง)
    dt = Math.min(dt, .05); const h = j.time, d = Le[0], first = BKY.op === undefined, jump = Math.abs(h - (BKY.hr ?? h)) > .02; BKY.hr = h;
    if (first || open !== BKY.op) { BKY.op = open; const s = bkdS(), near = d && s && Math.hypot(d.pos.x - s.at.x, d.pos.z - s.at.z) < 42; if (BKY.walk) bkDoorSnap(md); if (!first && !jump && near && !Se && md?.bones && md.person) BKY.walk = { k: open ? "in" : "out", q: 0, h: 0 }; }
    const w = BKY.walk; if (!w) { BKY.da = 0; BKY.door.rotation.y = 0; return open; }
    if (Se || jump || js.classList.contains("on") && Ea.querySelector("[data-bread]")) { bkDoorSnap(md); return open; }
    const s = bkdS(), g = BKY.g, rig = md, L = w.k === "in" ? BKD_IN : BKD_OUT, T = L[L.length - 1][0], q = w.q, E = (a, b) => wkE(a, b, q), at = bkdAt(L, q), nx = bkdAt(L, q + .5);
    if (!w.C) { if (BKY.C?.K) { const B = ccsBandFind(rig); for (const n in BKY.C.K) B[n]?.quaternion.copy(BKY.C.K[n]); } const y = w.k === "in" ? 0 : .42; w.C = wkInit(rig, g, { bx: at[0], bz: at[1], y, yaw: at[2] }); w.C.R.set(at[0] - .2, y + .45, at[1]); w.C.L.set(at[0] + .2, y + .45, at[1]); w.y = y; }
    // น้องยืนขวางทางเดิน: ลุงรอแป๊บ
    const dp = d && g.worldToLocal(d.pos.clone()), blk = dp && Math.hypot(dp.x - nx[0], dp.z - nx[1]) < .62 && nx[0] > 1.7 && w.h < 3.5; if (blk) { w.h += dt; if (!w.s) { w.s = 1; Ln(s.at, "ขอทางลุงหน่อยนะลูก"); } } else w.q += dt;
    // บานประตู: เปิดด้วยมือ → ไหลต่อ → สปริงดึงกลับมาให้จับ → ดึงปิด
    const G = w.k === "in" ? { o: [2.80, 3.40], f: 3.95, r: [5.0, 5.7], c: [5.85, 6.70], so: 1, sc: -1 } : { o: [2.15, 2.90], f: 3.35, r: [4.1, 4.75], c: [4.95, 5.85], so: -1, sc: 1 }, A1 = .78, A2 = 1.32, A3 = .80;
    const a = -(q < G.o[1] ? A1 * E(...G.o) : q < G.f ? wkM(A1, A2, wkE(G.o[1], G.f, q) * (1 - .0)) : q < G.r[0] ? A2 : q < G.c[0] ? wkM(A2, A3, E(...G.r)) : A3 * (1 - E(...G.c))); BKY.da = a; BKY.door.rotation.y = a;
    const go = q > G.o[0] - .35 && q < G.o[1] + .05, gc = q > G.c[0] - .30 && q < G.c[1] + .25, side = go ? G.so : G.sc, on = go ? E(G.o[0] - .40, G.o[0] - .12) * (1 - E(G.o[1] - .02, G.o[1] + .14)) : gc ? E(G.c[0] - .35, G.c[0] - .08) * (1 - E(G.c[1] + .02, G.c[1] + .25)) : 0, hp = bkdH(a, side);
    const C = w.C, yw = at[2], fx = Math.sin(yw), fz = Math.cos(yw), rx = -fz, rz = fx; w.y += (bkdY(at[0]) - w.y) * (1 - Math.exp(-dt * 11)); C.y = w.y; const R0 = new H(at[0] + rx * .20 + fx * .05, w.y + .42, at[1] + rz * .20 + fz * .05), L0 = new H(at[0] - rx * .20 + fx * .05, w.y + .42, at[1] - rz * .20 + fz * .05), R1 = R0.lerp(hp, on), nv = new H(-side * Math.cos(a), -.35, side * Math.sin(a)).normalize();
    wkPose(C, rig, dt, t, { R: R1, L: L0, nR: on > .3 ? nv : new H(-rx, -.2, -rz).normalize(), nL: new H(rx, -.2, rz).normalize(), aR: null, gR: .15 + .75 * on, rR: .010, gL: .15, look: [on > .2 ? -.15 : 0, on > .2 ? .22 : .04], ln: .03 + .10 * on, bx: at[0], bz: at[1], yaw: yw, bs: 26, ys: 16, hd: on > .5 ? 30 : 14, fwR: on < .15, fwL: 1, max: .12 }); rig.face?.update?.(dt);
    const near = d && Math.hypot(d.pos.x - s.at.x, d.pos.z - s.at.z) < 14, once = (n, x, f) => { if (q >= x && !w[n]) { w[n] = 1; near && f(); } }; once("a", G.o[0] - .05, () => glfSnd(900, .035, .03)); once("b", G.o[0] + .1, () => glfSnd(210, .30, .012)); once("c", G.c[1] - .03, () => glfSnd(170, .09, .06)); once("d", G.c[1] + .05, () => glfSnd(1250, .03, .03)); w.k === "in" && once("e", 1.0, () => Ln(rig.root.position.clone().setY(1.7), "อรุณสวัสดิ์ ลุงมาเปิดร้านแล้ว")); w.k === "out" && once("e", 6.4, () => Ln(rig.root.position.clone().setY(1.7), "วันนี้ขายหมดแล้ว พรุ่งนี้เจ็ดโมงเจอกันนะ"));
    if (w.q >= T) { const k9 = w.k; bkDoorSnap(rig); return k9 === "in"; } return w.k === "in" ? !0 : q < T - .95;
  }
  // ถูกสั่งของ/ข้ามเวลา: จบท่าเดินทันที ลุงอยู่ประจำที่พร้อมทำงาน
  function bkDoorSnap(rig) {
    const w = BKY.walk; if (!w || rig !== md) return; BKY.walk = null; BKY.da = 0; BKY.door && (BKY.door.rotation.y = 0); const C = w.C, s = bkdS(); if (C) { for (const n in C.K) C.B[n].quaternion.copy(C.K[n]); if (C.wOn) for (const e of C.X) { e.b.quaternion.copy(e.q); e.b.position.copy(e.p); } } if (!s) return;
    rig.root.position.set(s.at.x, s.at.y + (s.lift ?? 0), s.at.z); rig.yaw = s.yaw = BKY.C?.y0 ?? In; rig.root.rotation.set(0, rig.yaw, 0); const D = BKY.C; if (D) { D.i = 0; D.q = 0; D.f = 0; D.bx = 0; D.bz = -.14; D.wasCar = !1; }
  }
