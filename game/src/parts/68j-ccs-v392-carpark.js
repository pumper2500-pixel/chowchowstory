  // ===== v392: ลานจอดรถสาธารณะ — คนที่ขับมาจอดสุ่มไม่ซ้ำหน้า ทั้งคน รถ สี เวลามา จอดนานแค่ไหน และไปทำอะไร (เดิมมีแค่ 4 คนเดิม เวลาเดิมทุกวัน) =====
  //   ช่องคนขับ (RSD.A ที่ out) มี 4 ช่อง · ทุกครั้งที่ขับออกนอกเมืองไปแล้ว ช่องนั้นเปลี่ยนเป็นคนใหม่จากกลุ่ม 12 คน
  const VPK = { L: null, mk: 0, D: [   // ชื่อ, หน้าตา, สูง, รถ, สีรถ, เล่นยิม
    ["พี่ก้อง", 2003, 1.42, 4, [0xf9c41f, 0x202226], 1], ["พี่เมย์", 2011, 1.40, 3, [0x3d6e58, 0xfff1d6], 1], ["ครูพล", 2021, 1.42, 2, [0xe07a5a, 0xfffaf0]], ["น้ำหวาน", 2026, 1.38, 5, [0x8fb8d8, 0xf1e8d2]],
    ["พี่ฝน", 2045, 1.38, 0, [0xb7a3dc, 0xf7f2ff]], ["ลุงแดง", 2047, 1.42, 7, [0x5d7d52, 0x5d7d52]], ["พี่บอส", 2087, 1.44, 1, [0x23262c, 0x23262c]], ["มินนี่", 2059, 1.36, 0, [0xf3a6b6, 0xfff4f0]],
    ["เฮียเล้ง", 2066, 1.42, 6, [0x2c5d8a, 0xf3efe4]], ["พี่เก๋", 2098, 1.39, 1, [0xb5372f, 0xb5372f]], ["น้าโจ", 2093, 1.43, 5, [0xd9c08a, 0x4a3a2a]], ["พี่ปุ้ย", 2075, 1.38, 2, [0x86c5a4, 0xfffaf0]],
    ["พี่เมฆ", 2007, 1.43, 11, [0x2b57a8, 0x0e1013]], ["น้องพลอย", 2031, 1.38, 10, [0xc4de5c, 0x101215]], ["พี่ภู", 2153, 1.43, 12, [0xeef0ee, 0x121417]], ["พี่วิน", 2167, 1.44, 14, [0xff5a24, 0x0d0f12], 1], ["เฮียทุ่ง", 2171, 1.43, 13, [0xb4622f, 0x15171a]], ["พี่ฝ้าย", 2183, 1.38, 10, [0xf2a8b8, 0x101215]], ["พี่หมอก", 2197, 1.42, 12, [0x3c5a4c, 0x121417]],
  ] };
  const vpKeep = ["name", "seed", "h", "gym", "cf", "col", "no", "car", "door", "rig", "K1", "B0", "hb", "h0", "sq", "rs", "look", "tg", "pre"];
  function vpSave(A) { const v = A.vp; if (v) for (const k of vpKeep) v[k] = A[k]; }
  function vpWear(A, v) {   // เปลี่ยนตัวคนขับกับรถของช่องนี้
    if (A.vp === v) return; const n0 = A.car; A.tg && cafDrop(A); vpSave(A); if (A.vp) A.vp.by = null; if (n0) { const i = cl.indexOf(n0); i >= 0 && cl.splice(i, 1); n0.o.visible = !1; n0.pos.set(9999, 0, 9999); n0.o.position.copy(n0.pos); A.door && (A.door.a = A.door.to = 0, A.door.g.rotation.y = 0); if (A.rig && A.rig.root.parent === K) A.rig.root.visible = !1; }
    for (const k of vpKeep) A[k] = v[k]; A.vp = v; v.by = A; A.v0 = undefined; A.v = 1.35 + (v.seed % 7) * .03; A.ph = v.seed % 9; A.bl = A.C = null; A.pr = null; A.say = 4;
    if (!A.car) { ccsSafe(() => rsdCar(A, A.cf)); VPK.mk++; } else { A.car.res = A; cl.push(A.car); }
    const n = A.car; if (!n) return; Object.assign(n, { m: "away", want: "edge", v: 0, rt: null, hp: null, folk: [], by: 0, byT: 0, dir: 1 }); n.o.visible = !1; n.pos.set(9999, 0, 9999); n.o.position.copy(n.pos); A.at = "away"; A.park = 0; vpSave(A);
  }
  const vpAt = (A, h) => { let w = ["in"]; for (const e of A.plan) if (h >= e[0]) w = e.slice(1); return w; };
  function vpTaken(A, k, i, a, b) {   // มีคนอื่นใช้ที่นี่ช่วงเวลานั้นไหม
    for (const B of RSD.A) { if (B === A) continue; if (B.out) { let t = B.rv?.t0 ?? 0; for (const e of B.rv?.acts ?? []) { if (e[1] === k && (k === "ride" || k === "togo" || e[2] === i) && t < b && e[0] > a) return !0; t = e[0]; } } else for (let t = a; t <= b; t += .25 / 24) { const w = vpAt(B, t % 1 * 24); if (w[0] === k && w[1] === i) return !0; } } return !1;
  }
  function vpNext(A, blt) {   // คนถัดไป: ไม่ใช่คนที่เพิ่งมา
    const L = VPK.L ??= VPK.D.map(([name, seed, h, cf, col, gym], i) => ({ name, seed, h, cf, col, gym, no: 30 + i, rs: 1, last: -9 + i * .01 }));
    let f = L.filter((v) => !v.by && v !== A.vp); if (blt) { const q = f.filter((v) => v.car); q.length && (f = q); } f.sort((a, b) => a.last - b.last); return f[Math.random() * Math.min(5, f.length) | 0] ?? A.vp ?? L[0];
  }
  function vpRoll(A, mid, nv) {   // เปลี่ยนคน + แผนเที่ยวรอบใหม่ (mid = เปิดเกม/ข้ามเวลา ให้บางคนมาถึงแล้ว)
    const R = Math.random, now = j.time, H1 = 1 / 24, v = nv ?? vpNext(A, VPK.mk > 5); v.last = now + R() * .01; vpWear(A, v);
    const h = now % 1 * 24, open = h > 6.5 && h < 20.5, D = (2.2 + R() * 2.6) * H1; let t0; if (open && mid && R() < .62) t0 = now - R() * D * .5; else { t0 = now + (.1 + R() * .9) * H1; const q = t0 % 1 * 24; if (q > 19.6) t0 = Math.floor(t0) + 1 + (6.2 + R() * 3) * H1; else if (q < 6.2) t0 = Math.floor(t0) + (6.2 + R() * 3) * H1; }
    A.rv = { t0, D, in: t0 < now ? 1 : 0 }; vpActs(A);
  }
  function vpActs(A) {   // เลือกที่ไปเที่ยวให้ตรงช่วงเวลา ไม่ชนกับคนอื่น
    const V = A.rv, R = Math.random, a0 = V.t0, D = V.D, n = D > 3.2 / 24 ? 2 : 1, O = [["cafe", 4], ["cafe", 1], ["cafe", 2], ["cafe", 8], ["cafe", 7], ["shop", 0], ["shop", 1], ["beach", 0], ["beach", 1], ["ride", 0], ["ride", 1], ["togo", 1]]; if (A.gym) for (const i of [0, 3, 4, 5, 7, 9]) O.push(["gym", i]);
    const pick = (a, b, pv) => { for (let q = 0; q < 16; q++) { const [k, i] = O[R() * O.length | 0]; if (k === pv || k === "togo" && n < 2 || k === "beach" && (a % 1 * 24 < 8.5 || b % 1 * 24 > 18.6) || vpTaken(A, k, i, a, b)) continue; return [k, i]; } return ["shop", R() * 2 | 0]; };
    V.t1 = a0 + D; V.acts = []; let t = a0, pv = null; for (let i = 0; i < n; i++) { const e = i === n - 1 ? V.t1 : a0 + D * (.42 + R() * .16), w = pick(t, e, pv); V.acts.push([e, ...w]); pv = w[0]; t = e; }
  }
  function vpIn(A) { const V = A.rv; if (!V || V.in) return; V.in = 1; V.t0 = j.time; V.D = Math.min(V.D, Math.max(.8 / 24, (22.6 / 24 - j.time % 1))); vpActs(A); }   // จอดเสร็จค่อยเริ่มนับเวลาเที่ยว (ระหว่างขับหาที่จอดใช้เวลาไม่แน่นอน)
  function vpPlan(A, rain) { const V = A.rv, t = j.time; if (!V?.acts || rain || t < V.t0) return ["work"]; if (!V.in) return A.at === "away" && t % 1 * 24 > 21 ? ["work"] : V.acts[0].slice(1); for (const e of V.acts) if (t < e[0]) return e.slice(1); return ["work"]; }
  function vpTick(A) { const V = A.rv, n = A.car; if (n?.m !== "away" || A.st !== "car" || n.want === "lot") return; if (!V || V.in || j.time > V.t0 + .3) {
    let v = A.nv ??= vpNext(A); A.nt = (A.nt ?? 0) + 1; if (!v.car) { if (A.nt > 2400) v = vpNext(A, 1); else if (!ccsIdle78(400)) return; else if (!v.pre) { v.pre = rsdCarMk(v, v.cf); return; } else if (!v.pre.cut) { rsdCarCut(v.pre, v.cf); return; } }   // ประกอบรถคันใหม่ทีละขั้นตอนน้องหยุดเดิน ภาพไม่สะดุด
    A.nv = null; A.nt = 0; vpRoll(A, 0, v.by ? null : v); rsdSeatIn(A); A.st = "car"; } }   // ออกนอกเมืองไปแล้ว → รอบหน้าเป็นคนอื่น
  // ชาวหมู่บ้านที่มีรถก็ไม่ได้เข้าเมืองทุกวัน
  const vpHome = (A) => ((A.seed * 7919 + Math.floor(gameT()) * 104729) >>> 0) % 100 < 42;
