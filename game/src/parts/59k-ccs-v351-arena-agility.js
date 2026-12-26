  // ---------- v351: 🏆 วิ่งผ่านอุปสรรค (Agility) ----------
  // พิกัดของด่าน: หัน +z = ทิศวิ่ง · คืน { g, pts:[[x,y,z]…] แนววิ่งในด่าน, at: ระยะกลางด่าน, ... }
  function arMats() {
    const stripe = (a, b, n = 7) => { const t = ccsArcTex(16, 256, (q, w, h) => { for (let i = 0; i < n; i++) { q.fillStyle = i % 2 ? b : a; q.fillRect(0, i * h / n, w, h / n + 1); } }); return new X({ map: t, roughness: .38 }); };
    const grit = (c) => { const t = ccsArcTex(256, 256, (q, w, h) => { q.fillStyle = c; q.fillRect(0, 0, w, h); const r = arRnd(31); for (let i = 0; i < 7000; i++) { q.fillStyle = r() < .5 ? "rgba(255,255,255,.13)" : "rgba(0,0,0,.20)"; q.fillRect(r() * w, r() * h, 1.6, 1.6); } }); t.wrapS = t.wrapT = 1000; return new X({ map: t, bumpMap: t, bumpScale: .8, roughness: .92 }); };
    return { p: arMat(0xffffff, .5), m: arMat(0xffffff, .3, .82), r: arMat(0xffffff, .88), bar: [stripe("#f7f7f4", "#6b2fa0"), stripe("#f7f7f4", "#e8323f"), stripe("#ffd23f", "#2a55c4")], pole: stripe("#f7f7f4", "#6b2fa0", 6), blue: grit("#2559b8"), yel: grit("#ffc51f"), plum: grit("#6b2fa0"), brand: new X({ map: arBrandTex(), roughness: .45 }) };
  }
  const AR_OB = {
    foot(k, M, x, z0, l = .46) { k.put(arG("rbox"), M.r, 0x25282e, x, .03, z0, .07, .055, l, 0, 0, 0, 1); },
    // เสาข้างรั้วแบบมีปีก: กรอบอะลูมิเนียม ระแนงสี ป้ายสปอนเซอร์
    wing(k, g, M, sd, col, br) {
      const x0 = sd * .80, x1 = sd * 1.48, C = arG("cyl"), t = .024;
      for (const [x, h] of [[x0, 1.28], [x1, .92]]) { k.beam(C, M.m, 0xd5dbe2, [x, .03, 0], [x, h, 0], t, 1); AR_OB.foot(k, M, x, 0, .62); }
      k.beam(C, M.m, 0xd5dbe2, [x0, 1.28, 0], [x1, .92, 0], t, 1); k.beam(C, M.m, 0xd5dbe2, [x0, .16, 0], [x1, .16, 0], t * .8, 1);
      for (let i = 0; i < 4; i++) { const x = x0 + sd * (.11 + i * .148), h = 1.20 - (i * .148 + .11) * .53; k.put(arG("rbox"), M.p, i % 2 ? 0xffffff : col, x, .16 + (h - .16) / 2, 0, .085, h - .18, .022, 0, 0, 0, 1); }
      const b = new R(arBrandGeo(.62, .19, br), M.brand); b.position.set((x0 + x1) / 2, .50, -.018); b.rotation.y = Math.PI; b.castShadow = !0; g.add(b); const c = b.clone(); c.rotation.y = 0; c.position.z = .018; g.add(c);
      for (let i = 0; i < 9; i++) k.put(C, M.r, 0x25282e, x0 - sd * .012, .24 + i * .085, 0, .030, .016, .030);
    },
    bar(g, M, y, z0, i, w = 1.52) {
      const m = new R(new re(.027, .027, w, 16), M.bar[i % 3]); m.rotation.z = Math.PI / 2; m.position.set(0, y, z0); m.castShadow = m.receiveShadow = !0; g.add(m); m.userData = { y, z: z0, r0: Math.PI / 2 };
      for (const s of [-1, 1]) { const c = new R(new ee(.05, .035, .075), M.r); c.position.set(s * (w / 2 + .015), y - .035, z0); c.material = M.cup ??= arMat(0x2a2d33, .6); g.add(c); } return m;
    },
    jump(M, h, i) { const g = new J(), k = arKit(g), c = [0x6b2fa0, 0xe8323f, 0x1f7fd1, 0xffb31f][i % 4]; AR_OB.wing(k, g, M, -1, c, i % 8); AR_OB.wing(k, g, M, 1, c, (i + 3) % 8); const bars = [AR_OB.bar(g, M, h, 0, i)]; AR_OB.bar(g, M, h * .5, 0, i + 1); k.flush(); return { g, bars, pts: [[0, 0, -1.4], [0, 0, 1.4]], h, kind: "jump", name: "รั้วกระโดด", w: 0 }; },
    double(M, h, i) { const g = new J(), k = arKit(g), bars = []; for (const zz of [-.26, .26]) { const q = new J(); q.position.z = zz; g.add(q); const kk = arKit(q); AR_OB.wing(kk, q, M, -1, 0x1f7fd1, (i + 1) % 8); AR_OB.wing(kk, q, M, 1, 0x1f7fd1, (i + 5) % 8); kk.flush(); bars.push(AR_OB.bar(g, M, zz < 0 ? h * .86 : h, zz, i)); AR_OB.bar(g, M, h * .42, zz, i + 1); } k.flush(); return { g, bars, pts: [[0, 0, -1.7], [0, 0, 1.7]], h: h * 1.06, kind: "jump", name: "รั้วคู่", w: .52 }; },
    wall(M, h, i) {
      const g = new J(), k = arKit(g), tx = ccsArcTex(512, 256, (q, w, hh) => { q.fillStyle = "#cfc4b4"; q.fillRect(0, 0, w, hh); const r = arRnd(9); for (let y = 0; y < 6; y++) for (let x = -1; x < 8; x++) { const v = r() * 26; q.fillStyle = `rgb(${168 + v},${74 + v},${58 + v})`; q.fillRect(x * 73 + (y % 2) * 36 + 3, y * 43 + 3, 67, 37); q.fillStyle = "rgba(255,255,255,.08)"; q.fillRect(x * 73 + (y % 2) * 36 + 3, y * 43 + 3, 67, 6); } });
      const w = new R(new ee(1.5, h - .09, .24), new X({ map: tx, roughness: .85 })); w.position.y = (h - .09) / 2; w.castShadow = w.receiveShadow = !0; g.add(w); const bars = [];
      for (let a = 0; a < 5; a++) { const t = new R(new Dc(.29, .10, .30, 2, .035), M.tile ??= arMat(0xfaf5ea, .5)); t.position.set((a - 2) * .30, h - .04, 0); t.castShadow = !0; g.add(t); bars.push(t); }
      for (const s of [-1, 1]) { k.put(arG("rbox"), M.p, 0xf3ede2, s * .98, .58, 0, .40, 1.16, .40, 0, 0, 0, 1); k.put(arG("rbox"), M.p, 0x6b2fa0, s * .98, 1.19, 0, .48, .09, .48, 0, 0, 0, 1); k.put(arG("ball"), M.m, 0xf0c25a, s * .98, 1.35, 0, .13, .13, .13, 0, 0, 0, 1); const b = new R(arBrandGeo(.36, .13, (i + s + 1) % 8), M.brand); b.position.set(s * .98, .74, -.205); b.rotation.y = Math.PI; g.add(b); }
      k.flush(); return { g, bars, pts: [[0, 0, -1.5], [0, 0, 1.5]], h: h * 1.02, kind: "jump", name: "กำแพง", w: .2, solid: 1 };
    },
    // ห่วงยางบนกรอบอะลูมิเนียม + เสาเซนเซอร์จับเวลา
    tire(M, h, i) {
      const g = new J(), k = arKit(g), C = arG("cyl"), cy = h + .47;
      for (const s of [-1, 1]) { k.beam(C, M.m, 0xd5dbe2, [s * 1.02, .03, 0], [s * 1.02, 1.95, 0], .032, 1); AR_OB.foot(k, M, s * 1.02, 0, 1.0); k.beam(C, M.m, 0xb9c1ca, [s * 1.02, .75, 0], [s * 1.02, .06, .44], .016, 1); k.beam(C, M.m, 0xb9c1ca, [s * 1.02, .75, 0], [s * 1.02, .06, -.44], .016, 1); }
      k.beam(C, M.m, 0xd5dbe2, [-1.02, 1.95, 0], [1.02, 1.95, 0], .032, 1); k.beam(C, M.m, 0xd5dbe2, [-1.02, .10, 0], [1.02, .10, 0], .026, 1);
      const seg = 12; for (let a = 0; a < seg; a++) { const t = new R(new vt(.52, .085, 14, 10, Math.PI * 2 / seg + .01), a % 2 ? (M.tY ??= arMat(0xffc928, .55)) : (M.tP ??= arMat(0x5b2196, .55))); t.position.y = cy; t.rotation.z = a * Math.PI * 2 / seg; t.castShadow = !0; g.add(t); }
      for (const [x, y] of [[-1, 1], [1, 1], [-1, -1], [1, -1]]) k.beam(C, M.r, 0x33363c, [x * .43, cy + y * .43, 0], [x * 1.02, y > 0 ? 1.9 : .16, 0], .010);
      for (const s of [-1, 1]) AR_OB.sensor(k, M, s * 1.42, .5);
      const b = new R(arBrandGeo(1.3, .22, (i + 2) % 8), M.brand); b.position.set(0, 2.13, -.02); b.rotation.y = Math.PI; g.add(b); const b2 = b.clone(); b2.rotation.y = 0; b2.position.z = .02; g.add(b2); k.put(arG("rbox"), M.p, 0x241038, 0, 2.13, 0, 1.38, .29, .03, 0, 0, 0, 1);
      k.flush(); return { g, bars: [], pts: [[0, 0, -1.5], [0, 0, 1.5]], h: h + .04, kind: "jump", name: "ลอดห่วงยาง", w: .1, tight: .82, solid: 1 };
    },
    sensor(k, M, x, z0) { const C = arG("cyl"); for (let a = 0; a < 3; a++) k.beam(C, M.r, 0x1c1e22, [x, .42, z0], [x + Math.cos(a * 2.1) * .24, .02, z0 + Math.sin(a * 2.1) * .24], .010, 1); k.beam(C, M.r, 0x1c1e22, [x, .4, z0], [x, .82, z0], .014, 1); k.put(arG("rbox"), M.r, 0x16181c, x, .9, z0, .13, .20, .10, 0, 0, 0, 1); k.put(arG("ball"), M.p, 0xff3322, x - Math.sign(x) * .07, .93, z0, .022, .022, .022); },
    broad(M) { const g = new J(), k = arKit(g), bars = []; for (let a = 0; a < 4; a++) { const y = .10 + a * .045, m = new R(new Dc(1.46, .035, .24, 2, .012), a % 2 ? M.plum : (M.wh ??= arMat(0xf6f4ee, .5))); m.position.set(0, y, (a - 1.5) * .44); m.rotation.x = -.22; m.castShadow = !0; g.add(m); bars.push(m); for (const s of [-1, 1]) k.put(arG("rbox"), M.r, 0x25282e, s * .68, y / 2 - .01, (a - 1.5) * .44, .06, y, .2, 0, 0, 0, 1); } for (const x of [-1, 1]) for (const zz of [-1, 1]) { k.put(arG("cyl"), M.p, 0xffffff, x * .86, .55, zz * .92, .022, 1.1, .022, 0, 0, 0, 1); k.put(arG("ball"), M.p, 0xe8323f, x * .86, 1.11, zz * .92, .045, .045, .045, 0, 0, 0, 1); } k.flush(); return { g, bars, pts: [[0, 0, -2.2], [0, 0, 2.2]], h: .42, kind: "jump", name: "กระโดดไกล", w: 1.5 }; },
    // อุโมงค์ผ้าแบบจีบ
    tunnel(M, i, curve) {
      const g = new J(), k = arKit(g), n = curve ? 74 : 46, rad = 26, P = [], U = [], I = [], cv = curve ? (t) => [curve * (1 - Math.cos(t * Math.PI)), curve ? Math.abs(curve) * Math.sin(t * Math.PI) : 0] : (t) => [0, -2.4 + 4.8 * t], pts = [], Rr = .57;
      for (let a = 0; a <= n; a++) {
        const t = a / n, [x, zz] = cv(t), [x2, z2] = cv(Math.min(1, t + .002)), [x1, z1] = cv(Math.max(0, t - .002)), l = Math.hypot(x2 - x1, z2 - z1), fx = (x2 - x1) / l, fz = (z2 - z1) / l, r = Rr + (a === 0 || a === n ? .02 : .020 * (a % 2 ? 1 : -1));
        for (let b = 0; b <= rad; b++) { const th = b / rad * Math.PI * 2, c = Math.cos(th) * r, y = Math.max(.012, Rr + Math.sin(th) * r - .03); P.push(x + fz * c, y, zz - fx * c); U.push(b / rad, a / n); }
        a % 4 === 0 && pts.push([x, .02, zz]);
      }
      for (let a = 0; a < n; a++) for (let b = 0; b < rad; b++) { const o = a * (rad + 1) + b; I.push(o, o + rad + 1, o + 1, o + 1, o + rad + 1, o + rad + 2); }
      const G = new qe(); G.setAttribute("position", new Fe(P, 3)); G.setAttribute("uv", new Fe(U, 2)); G.setIndex(I); G.computeVertexNormals();
      const c0 = ["#1f5fd0", "#7a2fb8", "#d8303f"][i % 3], tx = ccsArcTex(256, 512, (q, w, h) => { q.fillStyle = c0; q.fillRect(0, 0, w, h); q.fillStyle = "#ffc928"; q.fillRect(0, 0, w, 20); q.fillRect(0, h - 20, w, 20); for (let y = 4; y < 12; y++) { q.fillStyle = "rgba(255,255,255,.07)"; q.fillRect(0, y * h / 16, w, h / 32); } q.fillStyle = "rgba(0,0,0,.18)"; q.fillRect(w * .68, 0, w * .14, h); });
      const m = new R(G, new X({ map: tx, side: Ke, roughness: .55 })); m.castShadow = m.receiveShadow = !0; g.add(m);
      for (const t of curve ? [.08, .36, .64, .92] : [.10, .5, .90]) { const [x, zz] = cv(t), [x2, z2] = cv(t + .01), a = Math.atan2(x2 - x, z2 - zz); const s = new R(new vt(Rr + .028, .022, 8, 30, Math.PI), M.strap ??= arMat(0x202329, .8)); s.position.set(x, Rr - .03, zz); s.rotation.y = a; s.scale.z = 3; g.add(s); for (const sd of [-1, 1]) { const px = x + Math.cos(a) * sd * .70, pz = zz - Math.sin(a) * sd * .70; k.put(arG("rbox"), M.r, 0x2b2f36, px, .12, pz, .24, .24, .46, 0, a, 0, 1); k.put(arG("rbox"), M.p, 0xffc928, px, .245, pz, .10, .012, .30, 0, a, 0); } }
      if (curve) for (const e of [pts[0], pts[pts.length - 1]]) void e; pts.unshift([0, 0, (curve ? 0 : -2.4) - .7]); const e = pts[pts.length - 1]; pts.push(curve ? [e[0], 0, e[2] - .7] : [0, 0, 3.1]);
      k.flush(); return { g, pts, kind: "tunnel", name: curve ? "อุโมงค์โค้ง" : "อุโมงค์" };
    },
    weave(M, n) {
      const g = new J(), k = arKit(g), D = .62, z0 = -(n - 1) * D / 2, poles = []; k.put(arG("rbox"), M.m, 0x9aa3ad, 0, .012, 0, .09, .02, (n - 1) * D + .5, 0, 0, 0, 1);
      for (let a = 0; a < n; a++) { const zz = z0 + a * D; k.put(arG("rbox"), M.m, 0x9aa3ad, 0, .012, zz, .62, .02, .05, 0, 0, 0, 1); const h = new J(), m = new R(new re(.018, .018, 1.12, 12), M.pole); m.position.y = .57; m.castShadow = !0; h.position.set(0, .02, zz); h.add(m); const c = new R(new we(.022, 10, 8), M.cap ??= arMat(0xffc928, .5)); c.position.y = 1.135; h.add(c); g.add(h); h.userData = { a: 0, v: 0 }; poles.push(h); }
      const pts = [[0, 0, z0 - 1.5]]; for (let a = 0; a < n; a++) pts.push([(a % 2 ? .27 : -.27), 0, z0 + a * D]); pts.push([0, 0, -z0 + 1.2]); k.flush(); return { g, poles, pts, kind: "weave", n, D, name: "เสาสลาลอม " + n + " ต้น" };
    },
    plank(g, M, x0, y0, x1, y1, w, zs, yel) {   // แผ่นเอียงจาก (z=x0,y0) ถึง (z=x1,y1) + โซนเหลือง
      const L = Math.hypot(x1 - x0, y1 - y0), a = -Math.atan2(y1 - y0, x1 - x0), p = (u0, u1, mat) => { const l = (u1 - u0) * L, m = new R(new Dc(w, .07, l, 2, .02), mat); const u = (u0 + u1) / 2; m.position.set(0, y0 + (y1 - y0) * u - .035, x0 + (x1 - x0) * u); m.rotation.x = a; m.castShadow = m.receiveShadow = !0; const uv = m.geometry.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * w, uv.getY(i) * l); g.add(m); };
      const yz = yel ?? 0; yz > 0 ? (p(0, yz, M.yel), p(yz, 1, M.blue)) : yz < 0 ? (p(0, 1 + yz, M.blue), p(1 + yz, 1, M.yel)) : p(0, 1, M.blue);
      const n = Math.floor(L / zs); for (let i = 1; i < n; i++) { const u = i / n, m = new R(AR_OB.slat ??= new ee(1, .016, .03), M.wh2 ??= arMat(0xf3efe2, .6)); m.scale.x = w - .05; m.position.set(0, y0 + (y1 - y0) * u + .008, x0 + (x1 - x0) * u); m.rotation.x = a; g.add(m); }
    },
    aframe(M) {
      const g = new J(), k = arKit(g), F = 2.25, H0 = 1.55, C = arG("cyl"); AR_OB.plank(g, M, -F, .06, 0, H0, 1.0, .30, .40); AR_OB.plank(g, M, 0, H0, F, .06, 1.0, .30, -.40);
      for (const s of [-1, 1]) { k.beam(C, M.m, 0xd5dbe2, [s * .46, .34, -1.75], [s * .46, .34, 1.75], .018, 1); k.beam(C, M.m, 0xd5dbe2, [s * .46, .05, -F + .1], [s * .46, H0 - .09, 0], .024, 1); k.beam(C, M.m, 0xd5dbe2, [s * .46, .05, F - .1], [s * .46, H0 - .09, 0], .024, 1); for (const e of [-1, 1]) k.put(arG("rbox"), M.r, 0x25282e, s * .42, .03, e * (F - .03), .12, .06, .16, 0, 0, 0, 1); } k.beam(C, M.m, 0xb9c1ca, [-.5, H0 - .02, 0], [.5, H0 - .02, 0], .030, 1);
      k.flush(); return { g, pts: [[0, 0, -F - .7], [0, .06, -F], [0, H0 + .01, 0], [0, .06, F], [0, 0, F + .7]], kind: "contact", name: "เนิน A-Frame", up: [-F, 0], zone: [F * .56, F], climb: .74 };
    },
    dogwalk(M) {
      const g = new J(), k = arKit(g), Rm = 2.5, T = 1.6, H0 = 1.08, C = arG("cyl"); AR_OB.plank(g, M, -T - Rm, .06, -T, H0, .42, .32, .40); AR_OB.plank(g, M, -T, H0, T, H0, .42, 9, 0); AR_OB.plank(g, M, T, H0, T + Rm, .06, .42, .32, -.40);
      for (const zz of [-T, T]) for (const s of [-1, 1]) { k.beam(C, M.m, 0xd5dbe2, [s * .14, H0 - .08, zz], [s * .42, .03, zz], .026, 1); k.beam(C, M.m, 0xb9c1ca, [s * .30, .42, zz], [-s * .30, .42, zz], .014, 1); AR_OB.foot(k, M, s * .43, zz, .34); }
      for (const s of [-1, 1]) k.beam(C, M.m, 0xb9c1ca, [s * .15, H0 - .1, -T], [s * .15, H0 - .1, T], .020, 1); const b = new R(arBrandGeo(2.2, .26, 7), M.brand); b.rotation.y = Math.PI / 2; b.position.set(.24, H0 - .26, 0); g.add(b); const c = b.clone(); c.rotation.y = -Math.PI / 2; c.position.x = -.24; g.add(c); k.put(arG("rbox"), M.p, 0x241038, 0, H0 - .26, 0, .46, .30, 2.24, 0, 0, 0, 1);
      k.flush(); return { g, pts: [[0, 0, -T - Rm - .7], [0, .06, -T - Rm], [0, H0 + .01, -T], [0, H0 + .01, T], [0, .06, T + Rm], [0, 0, T + Rm + .7]], kind: "contact", name: "สะพานสูง", up: [-T - Rm, -T], zone: [T + Rm * .56, T + Rm], climb: .85 };
    },
    seesaw(M) {
      const g = new J(), k = arKit(g), L = 1.95, py = .52, C = arG("cyl"), t = new J(); t.position.y = py; g.add(t); AR_OB.plank(t, M, -L, 0, -L * .55, 0, .40, 9, 0); t.children.slice(-1)[0].material = M.yel; AR_OB.plank(t, M, -L * .55, 0, L * .55, 0, .40, .32, 0); AR_OB.plank(t, M, L * .55, 0, L, 0, .40, 9, 0); t.children.slice(-1)[0].material = M.yel;
      for (const s of [-1, 1]) { k.beam(C, M.m, 0xd5dbe2, [s * .27, py - .05, 0], [s * .30, .03, -.34], .024, 1); k.beam(C, M.m, 0xd5dbe2, [s * .27, py - .05, 0], [s * .30, .03, .34], .024, 1); AR_OB.foot(k, M, s * .30, 0, .84); } k.beam(C, M.m, 0xe8c26a, [-.32, py - .05, 0], [.32, py - .05, 0], .030, 1);
      const A0 = Math.asin((py - .05) / L); t.rotation.x = -A0; k.flush(); return { g, tilt: t, A0, L, py, pts: [[0, 0, -L - .7], [0, .05, -L], [0, .05, L], [0, 0, L + .7]], kind: "seesaw", name: "กระดานหก", zone: [L * .56, L] };
    },
    table(M, i) {
      const g = new J(), k = arKit(g), h = .46, C = arG("cyl"), top = new R(new Dc(1.25, .09, 1.25, 2, .03), M.plum); top.position.y = h - .045; top.castShadow = top.receiveShadow = !0; g.add(top); for (const [x, zz] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) { k.beam(C, M.m, 0xd5dbe2, [x * .54, h - .08, zz * .54], [x * .58, .02, zz * .58], .028, 1); k.put(arG("rbox"), M.r, 0x25282e, x * .58, .02, zz * .58, .09, .04, .09); } for (const s of [-1, 1]) { k.beam(C, M.m, 0xb9c1ca, [-.55, .18, s * .56], [.55, .18, s * .56], .014, 1); k.beam(C, M.m, 0xb9c1ca, [s * .56, .18, -.55], [s * .56, .18, .55], .014, 1); }
      k.put(arG("rbox"), M.p, 0xffc928, 0, h - .05, 0, 1.27, .045, 1.27, 0, 0, 0, 1); k.flush(); void i; return { g, pts: [[0, 0, -2.0], [0, 0, 2.0]], kind: "table", h, name: "โต๊ะหมอบรอ" };
    },
    // ประตูจับเวลาเริ่ม/จบ
    gate(M, txt, col) {
      const g = new J(), k = arKit(g), C = arG("cyl"); for (const s of [-1, 1]) { k.beam(C, M.m, 0xd5dbe2, [s * 1.35, .02, 0], [s * 1.35, 3.5, 0], .045, 1); AR_OB.foot(k, M, s * 1.35, 0, .8); AR_OB.sensor(k, M, s * 1.05, -.05); } k.beam(C, M.m, 0xd5dbe2, [-1.35, 3.5, 0], [1.35, 3.5, 0], .045, 1);
      const t = ccsArcTex(768, 160, (q, w, h) => { q.fillStyle = col; q.fillRect(0, 0, w, h); q.strokeStyle = "#ffe9b4"; q.lineWidth = 8; q.strokeRect(8, 8, w - 16, h - 16); q.textAlign = "center"; q.textBaseline = "middle"; q.fillStyle = "#fff"; q.font = "800 96px Mitr,sans-serif"; q.fillText(txt, w / 2, h / 2 + 6, w - 60); }), m = new be({ map: t, toneMapped: !1, color: 0xdddddd }); for (const s of [0, 1]) { const p = new R(new Te(2.4, .5), m); p.position.set(0, 3.2, s ? .03 : -.03); p.rotation.y = s ? 0 : Math.PI; g.add(p); } k.put(arG("rbox"), M.p, 0x1a1026, 0, 3.2, 0, 2.5, .58, .05, 0, 0, 0, 1);
      const fl = ccsArcTex(256, 64, (q, w, h) => { for (let y = 0; y < 2; y++) for (let x = 0; x < 8; x++) { q.fillStyle = (x + y) % 2 ? "#fff" : "#1a1a1a"; q.fillRect(x * 32, y * 32, 32, 32); } }), p = new R(new Te(2.5, .4), new X({ map: fl, roughness: .9, polygonOffset: !0, polygonOffsetFactor: -3 })); p.rotation.x = -Math.PI / 2; p.position.y = .008; p.receiveShadow = !0; g.add(p); k.flush(); return g;
    },
    cone(M, n) { const g = new J(), a = new R(new yt(.13, .40, 24), M.or ??= arMat(0xff6a1f, .5)); a.position.y = .22; a.castShadow = !0; const b = new R(new Dc(.32, .035, .32, 2, .01), M.or); b.position.y = .018; const w = new R(new re(.066, .092, .08, 24), M.wh3 ??= arMat(0xffffff, .5)); w.position.y = .23; const t = ccsArcTex(128, 128, (q) => { q.fillStyle = "#fff"; q.beginPath(); q.arc(64, 64, 62, 0, 7); q.fill(); q.lineWidth = 9; q.strokeStyle = "#5b2196"; q.stroke(); q.fillStyle = "#241038"; q.textAlign = "center"; q.textBaseline = "middle"; q.font = "800 72px Mitr,sans-serif"; q.fillText(n, 64, 70); }); const s = new R(new gt(.17, 28), new X({ map: t, roughness: .5, side: Ke })); s.position.y = .52; s.rotation.y = Math.PI; const s2 = s.clone(); s2.rotation.y = 0; s.material.side = 0; g.add(a, b, w, s, s2); return g; },
  };
  // แผนผังสนามแต่ละรุ่น [ด่าน, x, z, หันองศา (90 = ไปทางขวาของจอผัง), ตัวเลือก]
  const AR_COURSE = [
    [["jump", -13, -6.6, 90], ["jump", -8.2, -6.2, 86], ["tunnel", -1.6, -6.4, 90], ["jump", 5.2, -6.6, 92], ["utunnel", 11.2, -6.0, 90, -2.9], ["aframe", 4.2, .2, -90], ["jump", -2.0, .2, -88], ["weave", -8.4, .4, -90, 6], ["jump", -11.2, 6.6, 90], ["jump", -5.6, 6.6, 90], ["tire", .4, 6.4, 90], ["jump", 6.6, 6.4, 88]],
    [["jump", -13.4, -8.4, 90], ["jump", -8.6, -8.0, 84], ["aframe", -2.0, -8.4, 92], ["tire", 4.4, -8.6, 90], ["utunnel", 11.4, -8.2, 90, -2.9], ["weave", 4.8, -2.4, -90, 6], ["jump", -1.4, -2.2, -90], ["seesaw", -7.2, -2.4, -88], ["jump", -14.6, 1.6, 20], ["jump", -9.4, 5.6, 80], ["tunnel", -2.6, 5.8, 90], ["double", 4.2, 5.8, 92], ["broad", 10.6, 5.4, 86], ["jump", 14.8, 1.0, 178]],
    [["jump", -14, -8.8, 90], ["double", -9.2, -8.4, 86], ["dogwalk", -1.4, -8.8, 90], ["jump", 6.4, -9.0, 92], ["utunnel", 12.0, -8.4, 90, -2.8], ["weave", 4.4, -2.8, -90, 12], ["wall", -3.2, -2.8, -90], ["jump", -8.2, -2.6, -84], ["utunnel", -13.0, -2.2, -90, 2.8], ["seesaw", -6.0, 3.4, 90], ["jump", -.6, 3.2, 90], ["tire", 4.6, 3.4, 88], ["broad", 10.4, 3.4, 90], ["jump", 14.8, 6.6, 0], ["table", 9.2, 9.6, -90], ["jump", 3.6, 9.4, -90], ["double", -1.8, 9.4, -90]],
    [["jump", -14.6, -9.4, 90], ["double", -10.0, -9.0, 86], ["wall", -5.0, -9.2, 92], ["aframe", 1.6, -9.4, 90], ["jump", 7.6, -9.2, 86], ["utunnel", 13.0, -8.8, 90, -2.7], ["weave", 5.2, -3.4, -90, 12], ["tire", -2.6, -3.4, -90], ["jump", -7.4, -3.2, -86], ["utunnel", -13.2, -2.8, -90, 2.7], ["dogwalk", -4.4, 2.8, 90], ["double", 3.4, 2.6, 90], ["seesaw", 9.6, 2.8, 90], ["jump", 15.2, 6.0, 0], ["table", 10.8, 9.8, -90], ["wall", 5.2, 9.6, -92], ["broad", -.6, 9.6, -90], ["jump", -6.2, 9.4, -88], ["tire", -11.4, 9.4, -90]],
  ];
  const AR_AG = [{ h: .34, base: 3.7, top: 5.3, good: .62, perf: .24, tw: .20, w0: 1.6, w1: 2.0, cut: 2.9, hold: 2, sct: 1.30, need: 85 }, { h: .40, base: 4.0, top: 5.8, good: .52, perf: .20, tw: .175, w0: 1.75, w1: 2.3, cut: 2.7, hold: 3, sct: 1.20, need: 85 }, { h: .46, base: 4.3, top: 6.3, good: .43, perf: .17, tw: .15, w0: 1.9, w1: 2.6, cut: 2.5, hold: 3, sct: 1.12, need: 85 }, { h: .52, base: 4.6, top: 6.8, good: .35, perf: .14, tw: .13, w0: 2.0, w1: 2.9, cut: 2.4, hold: 5, sct: 1.05, need: 90 }];

  // สร้างแนววิ่งทั้งสนาม: ต่อด่านด้วยโค้งนุ่ม แล้วเก็บเป็นตารางระยะทางละ 5 ซม.
  function arTrack(obs, start, finish) {
    const raw = [], push = (x, y, zz, o) => raw.push([x, y, zz, o]);
    const link = (p0, d0, p1, d1) => { const l = Math.hypot(p1[0] - p0[0], p1[2] - p0[2]), k = l * (.95 + .35 * Math.min(1, Math.max(0, .4 - (d0[0] * d1[0] + d0[1] * d1[1])))), n = Math.max(6, Math.ceil(l / .3)); for (let i = 1; i < n; i++) { const t = i / n, a = t * t * t, b = t * t, h0 = 2 * a - 3 * b + 1, h1 = a - 2 * b + t, h2 = -2 * a + 3 * b, h3 = a - b; push(h0 * p0[0] + h1 * k * d0[0] + h2 * p1[0] + h3 * k * d1[0], 0, h0 * p0[2] + h1 * k * d0[1] + h2 * p1[2] + h3 * k * d1[1], -1); } };
    const dir = (a, b) => { const x = b[0] - a[0], y = b[2] - a[2], l = Math.hypot(x, y) || 1; return [x / l, y / l]; };
    let pe = start.p, de = start.d; push(...pe, -1);
    obs.forEach((o, i) => {
      const c = Math.cos(o.yaw), s = Math.sin(o.yaw), W = o.pts.map(([x, y, zz]) => [o.x + c * x + s * zz, y, o.z - s * x + c * zz]);
      if (o.kind === "weave") { const a = W[0], b = W[W.length - 1], mid = W.slice(1, -1); link(pe, de, a, [s, c]); push(...a, i); const all = [a, ...mid, b], n = all.length; for (let k = 0; k < n - 1; k++) for (let t = 1; t <= 5; t++) { const u = t / 5, e = u * u * (3 - 2 * u); const lx = o.pts[k][0] + (o.pts[k + 1][0] - o.pts[k][0]) * e, lz = o.pts[k][2] + (o.pts[k + 1][2] - o.pts[k][2]) * u; push(o.x + c * lx + s * lz, 0, o.z - s * lx + c * lz, i); } pe = b; de = [s, c]; return; }
      const d1 = dir(W[0], W[1]); link(pe, de, W[0], d1); W.forEach((w, k) => { if (k) { const p = W[k - 1], l = Math.hypot(w[0] - p[0], w[1] - p[1], w[2] - p[2]), n = Math.ceil(l / .25); for (let t = 1; t < n; t++) push(p[0] + (w[0] - p[0]) * t / n, p[1] + (w[1] - p[1]) * t / n, p[2] + (w[2] - p[2]) * t / n, i); } push(...w, i); }); pe = W[W.length - 1]; de = dir(W[W.length - 2], pe);
    });
    link(pe, de, finish.p, finish.d); push(...finish.p, -1); for (let i = 1; i < 16; i++) push(finish.p[0] + finish.d[0] * i * .3, 0, finish.p[2] + finish.d[1] * i * .3, -1);
    // เรียงใหม่ตามระยะพื้นราบ (xz)
    const D = .05, T = { D, x: [], y: [], z: [], o: [] }; let acc = 0, next = 0;
    for (let i = 0; i < raw.length - 1; i++) { const a = raw[i], b = raw[i + 1], l = Math.hypot(b[0] - a[0], b[2] - a[2]); if (l < 1e-6) continue; while (next <= acc + l) { const u = (next - acc) / l; T.x.push(a[0] + (b[0] - a[0]) * u); T.y.push(a[1] + (b[1] - a[1]) * u); T.z.push(a[2] + (b[2] - a[2]) * u); T.o.push(b[3]); next += D; } acc += l; }
    T.n = T.x.length; T.len = (T.n - 1) * D; const sm = (a) => { for (let p = 0; p < 3; p++) for (let i = 2; i < a.length - 2; i++) a[i] = (a[i - 2] + a[i - 1] * 2 + a[i] * 2 + a[i + 1] * 2 + a[i + 2]) / 8; }; sm(T.x); sm(T.z);
    T.yaw = T.x.map((_, i) => { const a = Math.max(0, i - 3), b = Math.min(T.n - 1, i + 3); return Math.atan2(T.x[b] - T.x[a], T.z[b] - T.z[a]); }); T.k = T.yaw.map((_, i) => { const a = Math.max(0, i - 8), b = Math.min(T.n - 1, i + 8); return Math.abs(ccsWrapA(T.yaw[b] - T.yaw[a])) / ((b - a) * D); });
    obs.forEach((o, i) => { o.s0 = T.o.indexOf(i) * D; o.s1 = T.o.lastIndexOf(i) * D; o.sc = (o.s0 + o.s1) / 2; }); let bf = 1e9; T.fin = 0; for (let i = Math.floor(obs[obs.length - 1].s1 / D); i < T.n; i++) { const q = Math.hypot(T.x[i] - finish.p[0], T.z[i] - finish.p[2]); if (q < bf) { bf = q; T.fin = i * D; } }
    return T;
  }
  function arAt(T, s, out) { const f = arClamp(s / T.D, 0, T.n - 1.001), i = Math.floor(f), u = f - i, L = (a) => a[i] + (a[i + 1] - a[i]) * u; out.x = L(T.x); out.y = L(T.y); out.z = L(T.z); out.yaw = T.yaw[i] + ccsWrapA(T.yaw[i + 1] - T.yaw[i]) * u; out.k = T.k[i]; out.slope = Math.atan2(T.y[Math.min(T.n - 1, i + 3)] - T.y[Math.max(0, i - 3)], T.D * 6); return out; }

  function arenaAgility(c = 0) {
    const C = AR_AG[c];
    arenaStart("ag", "🏆 Agility · รุ่น" + AR_CLASS[c][0], "กำลังพาน้องเข้าสนามแข่ง…", (A) => {
      const own = A.own = new J(), M = A.M = arMats(), S = A.S, course = A.course = new J(); A.scene.add(own); own.add(course); A.c = c; A.C = C;
      // สลับสนามซ้าย–ขวา หน้า–หลัง ตามวัน ให้ไม่จำเจ
      const fx = z.day % 2 ? -1 : 1, fz = Math.floor(z.day / 2) % 2 ? -1 : 1, dg = (a) => { let r = a * Math.PI / 180; const x = Math.sin(r) * fx, y = Math.cos(r) * fz; return Math.atan2(x, y); };
      A.obs = AR_COURSE[c].map(([t, x, zz, a, o], i) => { const q = t === "utunnel" ? AR_OB.tunnel(M, i, -o * fx * fz) : t === "tunnel" ? AR_OB.tunnel(M, i) : t === "weave" ? AR_OB.weave(M, o) : t === "jump" || t === "double" || t === "wall" || t === "tire" ? AR_OB[t](M, C.h, i) : AR_OB[t](M, i); q.x = x * fx; q.z = zz * fz; q.yaw = dg(a); q.i = i; q.st = 0; q.g.position.set(q.x, 0, q.z); q.g.rotation.y = q.yaw; course.add(q.g); return q; });
      const f0 = A.obs[0], fl = A.obs[A.obs.length - 1], el = fl.pts[fl.pts.length - 1], cy = Math.cos(fl.yaw), sy = Math.sin(fl.yaw), ex = fl.x + cy * el[0] + sy * el[2], ez = fl.z - sy * el[0] + cy * el[2], sd = [Math.sin(f0.yaw), Math.cos(f0.yaw)];
      const st = { p: [f0.x - sd[0] * 5.0, 0, f0.z - sd[1] * 5.0], d: sd }, fi = { p: [arClamp(ex + sy * 3.0, -AR_X + 2.6, AR_X - 2.6), 0, arClamp(ez + cy * 3.0, -AR_Z + 1.6, AR_Z - 1.6)], d: [sy, cy] };
      const T = A.T = arTrack(A.obs, st, fi), P = {}; A.p = P; A.sGate = 1.7;
      const gs = AR_OB.gate(M, "START", "#1f8a4c"), gf = AR_OB.gate(M, "FINISH", "#a3173a"); arAt(T, A.sGate, P); gs.position.set(P.x, 0, P.z); gs.rotation.y = P.yaw; arAt(T, T.fin, P); gf.position.set(P.x, 0, P.z); gf.rotation.y = P.yaw; course.add(gs, gf);
      A.obs.forEach((o, i) => { arAt(T, o.s0 + (o.kind === "weave" ? .7 : .15), P); const n = AR_OB.cone(M, i + 1), sg = Math.cos(P.yaw) * P.x - Math.sin(P.yaw) * P.z > 0 ? -1 : 1, off = 1.62; n.position.set(P.x + Math.cos(P.yaw) * sg * off, 0, P.z - Math.sin(P.yaw) * sg * off); n.rotation.y = P.yaw; course.add(n); });
      // แถบจุดกระโดดบนพื้น + ลูกศรชี้ด่านถัดไป
      const zt = ccsArcTex(128, 256, (q, w, h) => { const l = q.createLinearGradient(0, 0, 0, h); for (const [a, b] of [[0, "rgba(80,255,150,0)"], [.12, "rgba(80,255,150,.55)"], [.38, "rgba(80,255,150,.8)"], [.5, "rgba(255,245,140,1)"], [.62, "rgba(80,255,150,.8)"], [.88, "rgba(80,255,150,.55)"], [1, "rgba(80,255,150,0)"]]) l.addColorStop(a, b); q.fillStyle = l; q.fillRect(8, 0, w - 16, h); q.strokeStyle = "rgba(255,255,255,.85)"; q.lineWidth = 9; q.lineJoin = "round"; for (const y of [60, 118, 176]) { q.beginPath(); q.moveTo(36, y + 22); q.lineTo(64, y - 4); q.lineTo(92, y + 22); q.stroke(); } });
      A.zone = new R(new Te(1.15, 1), new be({ map: zt, transparent: !0, depthWrite: !1, toneMapped: !1, polygonOffset: !0, polygonOffsetFactor: -4 })); A.zone.rotation.order = "YXZ"; A.zone.renderOrder = 2; own.add(A.zone);
      A.mark = new J(); const mk = new R(new yt(.12, .24, 4), new be({ color: 0xffd23f, toneMapped: !1 })); mk.rotation.x = Math.PI; A.mark.add(mk); own.add(A.mark);
      // คนจูงวิ่งข้าง ๆ + กรรมการ
      if (mr()) {
        const pt3 = (o, h) => { const r = Zr(o, h); own.add(r.root); return r; }; A.han = pt3(["Body_07", "Ears_07", "Male_Emotion_Happy_02", "Hairstyle_Male_04", "Outwear_25", "Pants_05", "Shoe_Sneakers_02"], 1.72); A.jud = pt3(["Body_10", "Ears_10", "Female_Emotion_Happy_01", "Hairstyle_Female_04", "Outfit_03", "Shoe_Sneakers_01"], 1.68);
        arAt(T, 0, P); A.hp = new H(P.x + Math.cos(P.yaw) * 1.5 * -Math.sign(P.z || 1), 0, P.z + 1.2 * -Math.sign(P.z || 1)); A.han.yaw = P.yaw; A.jp = new H(arClamp(-P.x * .1, -3, 3), 0, .0); arFree(A, A.jp, 1.7); A.jud.root.position.copy(A.jp);
      }
      // เวลามาตรฐาน + ผลของคู่แข่ง
      const r = arRnd(1 + Math.floor(Math.random() * 1e6)), est = A.obs.reduce((t, o) => t + (o.kind === "weave" ? (o.s1 - o.s0) * (1 / ((C.w0 + C.w1) / 2) - 1 / C.base) : o.kind === "table" ? C.hold + 1.3 : o.kind === "contact" ? .9 : o.kind === "seesaw" ? 1.5 : 0), (T.fin - A.sGate) / (C.base * 1.05)); A.sct = Math.round(est * C.sct);
      const names = AR_RIVALS.slice().sort(() => r() - .5).slice(0, 7); A.riv = names.map(([n], i) => { const f = r() < [.42, .5, .58, .66][c] ? 0 : r() < .7 ? 5 : 10, t = est * (.90 + .30 * r() - .015 * c); return { n, t: +t.toFixed(2), f, s: Math.max(0, 100 - f - Math.max(0, Math.ceil(t - A.sct))) }; });
      // เพื่อนที่ทำคะแนนนำ 2–3 ตัวแรก: เตรียมตัวไว้ขึ้นแท่นรับรางวัล (เฉพาะสีไม่ซ้ำกับน้องและไม่ซ้ำกันเอง)
      { const used = new Set([z.coat ?? "orange"]); A.fur = []; for (const e of A.riv.slice().sort((a, b) => b.s - a.s || a.t - b.t).slice(0, 3)) { let co = names.find((q) => q[0] === e.n)[1]; if (used.has(co)) co = AR_RIVALS.map((q) => q[1]).find((q) => !used.has(q)); used.add(co); const g = arRivalRig(A, co, own); g.root.visible = !1; (A.podRig ??= new Map()).set(e, g); } }
      A.r = { s: .25, v: 0, st: 1, fa: 0, clean: 0, perf: 0, combo: 0, next: 0, y: 0, hop: 0, slow: 0, t: 0, lat: 0, tip: 0 }; A.phase = "intro"; A.pt = 0;
      A.wrap.querySelector(".arHud").innerHTML = '<div class="arCard"><small>เวลา</small><b class="arT">0.00</b><span class="arSct">เวลามาตรฐาน ' + A.sct + ' วิ</span><div class="arF">เสียแต้ม <b>0</b></div><div class="arSt"><i></i></div><small>พลังวิ่ง</small></div><div class="arDots">' + A.obs.map((_, i) => "<i>" + (i + 1) + "</i>").join("") + '</div><div class="arAsk" hidden><div class="arKey"></div><div class="arMsg"></div><div class="arTrk"><u></u><i></i></div></div>';
      A.h = { t: A.wrap.querySelector(".arT"), f: A.wrap.querySelector(".arF b"), st: A.wrap.querySelector(".arSt i"), dots: [...A.wrap.querySelectorAll(".arDots i")], ask: A.wrap.querySelector(".arAsk"), key: A.wrap.querySelector(".arKey"), msg: A.wrap.querySelector(".arMsg"), trk: A.wrap.querySelector(".arTrk"), zn: A.wrap.querySelector(".arTrk u"), pin: A.wrap.querySelector(".arTrk i") };
      arBigArt(S, "AGILITY", "รุ่น" + AR_CLASS[c][0] + " · " + AR_CLASS[c][1], "#4a1f86", "#b0245e"); S.logo.visible = !0; arJ(A);
      bayTip(A, "[[run]] วิ่งเร็ว · [[space]] กระโดดเมื่อถึงแถบเขียว · [[brake]] เบรก/หมอบ · [[lr]] สลับซิกแซกผ่านเสา · [[cam]] สลับกล้อง", 7500); arCheer(S, .9, 3.6, .8, .6);
    }, arAgStep);
  }
  // ขยับจุดยืนคนให้พ้นด่าน
  function arFree(A, p, rad) { const v = arFree.v ??= new H(); for (let n = 0; n < 3; n++) for (const o of A.obs) { const L = Math.max(...o.pts.map((q) => Math.abs(q[2]))) - .5, c = Math.cos(o.yaw), s = Math.sin(o.yaw); let mx = 0; for (const q of o.pts) mx = Math.max(mx, Math.abs(q[0])) === Math.abs(q[0]) ? q[0] : mx; const hx = o.kind === "tunnel" && Math.abs(mx) > 1 ? Math.abs(mx) / 2 + .8 : o.kind === "jump" ? 1.65 : .85, cx = hx > 1.7 ? mx / 2 : 0, dx = p.x - o.x, dz = p.z - o.z, lx = c * dx - s * dz - cx, lz = s * dx + c * dz, ex = hx + rad * .45 - Math.abs(lx), ez = L + rad * .3 - Math.abs(lz); if (ex > 0 && ez > 0) { if (ex < ez) v.set(c, 0, -s).multiplyScalar(Math.sign(lx || 1) * ex); else v.set(s, 0, c).multiplyScalar(Math.sign(lz || 1) * ez); p.add(v); } } p.x = arClamp(p.x, -AR_X + 1, AR_X - 1); p.z = arClamp(p.z, -AR_Z + 1, AR_Z - 1); return p; }
  function arJ(A, foot) { const r = A.r; arJumbo(A.S, { name: arName(), big: r.t.toFixed(2), bigLabel: "เวลา (วินาที) · มาตรฐาน " + A.sct, left: ["เสียแต้ม", String(r.fa), r.fa ? "#ff7b7b" : "#7dffb0"], right: ["ด่าน", r.next + "/" + A.obs.length, "#ffd35c"], foot: foot ?? "AGILITY · รุ่น" + AR_CLASS[A.c][0] }); }
  function arFault(A, o, n, txt) { const r = A.r; if (o.bad) return; o.bad = 1; r.fa += n; r.combo = 0; A.h.f.textContent = r.fa; A.h.dots[o.i].className = "bad"; bayPop(A, "❌ " + txt + " −" + n); ke("nope"); A.judT = 1.3; ringCrowd(.8, .25, 0); arJ(A); }
  function arGood(A, o, perfect, txt) { const r = A.r; r.clean++; r.combo++; if (perfect) { r.perf++; r.st = Math.min(1, r.st + .10); r.v += .5; } A.h.dots[o.i].className = perfect ? "best" : "ok"; bayPop(A, (perfect ? "🌟 เป๊ะ! " : "✅ ") + txt + (r.combo > 2 ? " ×" + r.combo : ""), perfect); ke(perfect ? "heart" : "pop"); arCheer(A.S, perfect ? .85 : .55, perfect ? 1.8 : 1.1, perfect && r.combo % 3 === 0 ? .6 : .28, r.combo % 5 === 0 ? .8 : 0); }
  function arKnock(A, o) { arBarSound(); const f = A.dirv; o.bars.forEach((b, i) => { if (b.userData.fly || (o.bars.length > 2 && i % 2 && Math.random() < .5)) return; b.userData.fly = { v: new H((Math.random() - .5) * .8, 1.1 + Math.random() * .7, 1.7 + Math.random() * .9), w: new H((Math.random() - .5) * 3, (Math.random() - .5) * 4, (Math.random() - .5) * 5), t: 0 }; }); void f; }
  function arAsk(A, key, msg, trk) { const h = A.h; if (!key) { if (!h.off) { h.ask.hidden = !0; h.off = 1; } return; } h.off = 0; h.ask.hidden = !1; if (h.k !== key) { h.k = key; h.key.innerHTML = key.split("|").map((k) => kyOne({ SPACE: "space", "↑": "run", "↓": "brake", "←": "left", "→": "right" }[k] ?? k)).join(""); } if (h.m !== msg) { h.m = msg; h.msg.innerHTML = kyH(msg); } h.trk.hidden = !trk; if (trk) { h.zn.style.left = trk[0] + "%"; h.zn.style.width = trk[1] + "%"; h.pin.style.left = arClamp(trk[2], 0, 100) + "%"; h.ask.classList.toggle("hot", trk[2] >= trk[0] && trk[2] <= trk[0] + trk[1]); } else h.ask.classList.toggle("hot", !!A.hot); }
  const arHopDist = (o, v) => .62 + .18 * v + o.w * .42;

  function arAgStep(A, dt) {
    const r = A.r, C = A.C, T = A.T, P = A.p, dog = A.dog, S = A.S, pr = A.press; A.pt += dt; A.hot = 0;
    const jp = 1 + .35 * ccsSt("jump") / 100, sp = 1 + .12 * ccsSt("speed") / 100 + .012 * ccsPw7("speed"), bl = 1 + .30 * ccsSt("bal") / 100, sm = (1 - .45 * ccsSt("stam") / 100) * (1 - .04 * ccsPw7("stam"));
    let want = 0, pose = null, yawAdd = 0, lie = !1;
    if (A.phase === "intro") { if (A.pt > 4.6 || (A.pt > .5 && pr[" "])) { A.phase = "ready"; A.pt = 0; A.beep = 0; A.cut = !1; } }
    else if (A.phase === "ready") {
      const n = Math.floor(A.pt / .75); if (n > A.beep - 1 && A.beep < 3) { A.beep++; arTone(660, .16, "square", .06); bayPop(A, String(4 - A.beep), !0); }
      arAsk(A, "↑", "เตรียมตัว… กด [[run]] ค้างไว้เพื่อออกตัวแรง"); if (A.pt > 2.4) { A.phase = "run"; A.pt = 0; arHorn(); bayPop(A, "ไป!", !0); if (arHeld(A, "arrowup")) r.v = 3.2; arCheer(S, .8, 2, .55, .4); }
    } else if (A.phase === "run") {
      const o = A.obs[r.next], up = arHeld(A, "arrowup"), dn = arHeld(A, "arrowdown"); arAt(T, r.s, P);
      want = C.base * sp; if (up && r.st > .01) { want = C.top * sp; r.st = Math.max(0, r.st - dt * .17 * sm); } else r.st = Math.min(1, r.st + dt * (dn ? .12 : .055)); if (dn) want = 1.5;
      // เลี้ยวเร็วเกินจะไถล
      let k = 0; for (let a = 0; a < 1.4; a += .2) k = Math.max(k, T.k[Math.min(T.n - 1, Math.floor((r.s + a) / T.D))]); const vm = Math.sqrt(11.5 / Math.max(.06, k)); if (want > vm && !(o?.kind === "weave" && r.s > o.s0)) { if (r.v > vm * 1.10 && up && !r.hop) { r.st = Math.max(0, r.st - dt * .35); r.skid = .35; } want = vm; } r.skid = Math.max(0, (r.skid ?? 0) - dt);
      if (r.slow > 0) { r.slow -= dt; want = Math.min(want, 1.2); }
      arAsk(A, null);
      if (o) {
        const near = o.s0 - r.s;
        if (o.kind === "jump") {
          const d = o.sc - r.s, d0 = arHopDist(o, r.v), gd = C.good * jp * (o.tight ?? 1), far = 5.2; if (!o.go && d < far && d > 0) { const pc = (x) => (1 - (x - (d0 - gd * 2.2)) / (far - (d0 - gd * 2.2))) * 100, a = pc(d0 + gd); arAsk(A, "SPACE", o.name + " · กดกระโดดในแถบเขียว", [a, pc(d0 - gd) - a, pc(d)]); }
          if (pr[" "] && !r.hop && !r.slow && d < 4.2 && d > .1) { const e = d - d0; o.go = 1; o.res = Math.abs(e) <= C.perf * jp ? 2 : Math.abs(e) <= gd ? 1 : 0; o.why = e > 0 ? "กระโดดเร็วไป" : "กระโดดช้าไป"; r.hop = { t: 0, T: arClamp(2 * d0 / Math.max(2.6, r.v), .46, .95), h: o.h + (o.res === 2 ? .36 : o.res ? .28 : e > 0 ? .12 : .05), y0: 0, y1: 0 }; r.v = Math.max(r.v, 2.6); ke("pop"); }
          if (!o.go && d < .52) { o.go = 1; o.res = -1; if (o.solid) { r.v = 0; r.slow = .75; o.ref = .75; arFault(A, o, 5, "ชะงักหน้า" + o.name); } else { r.hop = { t: 0, T: .42, h: .22, y0: 0, y1: 0 }; } }
          if (o.ref > 0) { o.ref -= dt; r.v = 0; want = 0; if (o.ref <= 0) { r.hop = { t: 0, T: .62, h: o.h + .3, y0: 0, y1: 0 }; r.slow = 0; r.v = 2.6; } }
          if (r.s >= o.sc - o.w * .3 && !o.pass) { o.pass = 1; if (o.res > 0) arGood(A, o, o.res === 2, o.name); else if (!o.bad) { arKnock(A, o); arFault(A, o, 5, o.res < 0 ? "ชน" + o.name : o.why); r.slow = .45; r.v *= .5; } r.next++; arJ(A); }
        } else if (o.kind === "tunnel") {
          if (near < 3 && near > 0) arAsk(A, "↑", o.name + " · วิ่งเต็มสปีดได้เลย"); if (r.s > o.s0 + .5 && r.s < o.s1) { r.st = Math.min(1, r.st + dt * .16); r.in = 1; arAsk(A, "↑", "อยู่ในอุโมงค์ พลังวิ่งฟื้นเร็ว"); } if (r.s >= o.s1) { arGood(A, o, r.v > C.base * sp * 1.12, o.name); r.next++; r.in = 0; arJ(A); }
        } else if (o.kind === "weave") {
          const p0 = o.s0 + 1.5; o.k ??= 0; o.miss ??= 0; o.wv ??= C.w0; const tw = C.tw * bl, sk = p0 + o.k * o.D, R1 = (i) => (i % 2 === 0) !== !!A.front, key = R1(o.k) ? "arrowright" : "arrowleft";
          if (near < 2.6) { want = Math.min(want, near > .3 ? 2.6 : o.wv); if (o.k < o.n) { const dtm = (sk - r.s) / Math.max(1, r.v); A.hot = Math.abs(dtm) < tw; arAsk(A, (R1(o.k) ? "→" : "←"), "สลับ [[lr]] ให้ตรงจังหวะแต่ละเสา (" + (o.k + 1) + "/" + o.n + ")"); } }
          if (r.s > p0 - .6 && o.k < o.n) {
            r.v = Math.min(r.v, o.wv + .5); const e = (sk - r.s) / Math.max(1, r.v), L = pr.arrowleft, Rr = pr.arrowright, hit = pr[key], bad = key === "arrowleft" ? Rr : L;
            const miss = () => { o.miss++; o.wv = C.w0; o.k++; const q = o.poles[o.k - 1]?.userData; if (q) q.v += 5; arTone(200, .1, "triangle", .12); if (o.miss === 2) arFault(A, o, 5, "หลุดเสาสลาลอม"); };
            if (hit && Math.abs(e) <= tw) { o.k++; o.wv = Math.min(C.w1 * sp, o.wv + .14); const q = o.poles[o.k - 1].userData; q.v += 2.2; arTone(560 + o.k * 38, .07, "triangle", .13); } else if ((bad && Math.abs(e) < .25) || e < -tw) miss();
          } if (r.s >= p0 && r.s < o.s1 - 1) want = o.wv;
          if (r.s >= o.s1 - .5) { if (!o.bad) arGood(A, o, !o.miss, o.name); r.next++; arJ(A); }
        } else if (o.kind === "contact" || o.kind === "seesaw") {
          const c0 = o.sc, zA = c0 + o.zone[0], zB = c0 + o.zone[1]; if (o.kind === "contact" && r.s > c0 + o.up[0] && r.s < c0 + o.up[1]) want *= o.climb;
          if (o.kind === "seesaw") {
            const z1 = r.s - c0; if (z1 > -2.6 && z1 < .9 && !o.dn) { A.hot = z1 > -.8; arAsk(A, "↓", "กระดานหก · เบรกตรงกลาง รอให้กระดานลง"); }
            if (z1 > .12 && !o.dn) { o.tip = Math.min(1, (o.tip ?? 0) + dt / .62); if (o.tip >= 1) { o.dn = 1; arTone(150, .12, "triangle", .22); arNoise(.1, 300, 1, .2); } else if (z1 > o.L * .72) { o.dn = 1; o.tip = 1; arFault(A, o, 5, "กระโดดลงก่อนกระดานแตะพื้น"); r.hop = { t: 0, T: .4, h: .15, y0: r.y, y1: 0 }; } }
          }
          if (r.s > zA - 1.6 && r.s < zB && (o.kind === "contact" || o.dn)) { A.hot = r.s > zA - .7; arAsk(A, "↓", "เบรกให้เท้าแตะโซนเหลือง"); }
          if (r.s >= zA && r.s <= zB) o.mv = Math.min(o.mv ?? 99, r.v); if (r.s > zB) { if (!o.bad) { if ((o.mv ?? 99) <= C.cut * bl) arGood(A, o, o.mv < 1.9, o.name); else arFault(A, o, 5, "วิ่งเลยโซนเหลือง"); } r.next++; arJ(A); }
        } else if (o.kind === "table") {
          const c0 = o.sc, d = c0 - r.s; if (!o.up && d < 1.55) { o.up = 1; r.hop = { t: 0, T: .5, h: .34, y0: 0, y1: o.h }; } if (o.up && !o.ok) { want = Math.min(want, Math.max(0, d) * 3.2); if (d < .12) { want = 0; r.v *= Math.exp(-dt * 14); r.y = o.h; if (!r.hop) { if (dn) { lie = !0; const n0 = Math.floor(o.cn ?? 0); o.cn = (o.cn ?? 0) + dt; if (Math.floor(o.cn) > n0) { arTone(740, .1, "square", .05); bayPop(A, String(Math.floor(o.cn)), !0); } o.dwn = 1; } else { if (o.dwn && (o.cn ?? 0) > .4 && !o.warn) { o.warn = 1; bayPop(A, "ลุกเร็วไป เริ่มนับใหม่"); ke("nope"); } o.cn = 0; } arAsk(A, "↓", "กดค้างให้น้องหมอบ นับ " + C.hold + " วินาที", [0, 100, 100 * (o.cn ?? 0) / C.hold]); if (o.cn >= C.hold) { o.ok = 1; r.hop = { t: 0, T: .5, h: .22, y0: o.h, y1: 0 }; r.v = 3; arGood(A, o, !o.warn, o.name); bayPop(A, "ไปต่อ!", !0); r.next++; arJ(A); } } } }
        }
      } else arAsk(A, "↑", "เข้าเส้นชัย! เร่งสุดตัว");
      const rate = want > r.v ? 2.7 : arHeld(A, "arrowdown") ? 6.5 : 3.4; if (!(o?.kind === "table" && o.up && !o.ok && o.sc - r.s < .12)) r.v += (want - r.v) * (1 - Math.exp(-dt * rate)); r.s += r.v * dt; if (r.s > A.sGate) r.t += dt;
      if (r.s >= T.fin) { A.phase = "out"; A.pt = 0; arWhistle(); arCheer(S, 1, 4, 1.1, r.fa ? .6 : 1.4); arJ(A); arAsk(A, null); }
    } else if (A.phase === "out") { want = Math.max(0, 3.2 - A.pt * 3); r.v += (want - r.v) * (1 - Math.exp(-dt * 4)); r.s = Math.min(T.len - .1, r.s + r.v * dt); if (A.pt > 1.7) arAgEnd(A); }
    // ----- ท่าทางน้อง -----
    if (A.phase !== "podium") {
      arAt(T, r.s, P); const o = A.obs[Math.min(r.next, A.obs.length - 1)]; let y = P.y, sl = P.slope;
      for (const q of A.obs) if (q.kind === "seesaw") { const e = arEase(q.tip ?? 0), a = -q.A0 + 2 * q.A0 * e; q.tilt.rotation.x = a; if (q.dn && r.s > q.s1 + 1) q.tip = Math.max(0, q.tip - dt * .8); const zz = r.s - q.sc; if (Math.abs(zz) < q.L) { y = q.py - Math.sin(a) * zz + .015; sl = -a; } }
      let jy = 0, jv = 0; if (r.hop) { const h = r.hop; h.t += dt; const u = h.t / h.T; if (u >= 1) { y = Math.max(y, h.y1); r.hop = 0; r.y = h.y1; } else { jy = 4 * u * (1 - u) * h.h; jv = 4 * h.h * (1 - 2 * u) / h.T; y = Math.max(y, h.y0 + (h.y1 - h.y0) * u); sl = arClamp(jv * .16, -.5, .5); } } else if (o?.kind === "table" && o.up && !o.ok) y = o.h;
      r.y = y; dog.ccsJy = jy; dog.ccsJv = jv; dog.root.position.set(P.x, y + jy, P.z); A.dirv = P.yaw; r.pit = (r.pit ?? 0) + (sl - (r.pit ?? 0)) * (1 - Math.exp(-dt * 14)); r.bank = (r.bank ?? 0) + (arClamp(ccsWrapA(P.yaw - (A.py ?? P.yaw)) / Math.max(dt, .004) * .05 * Math.min(1, r.v / 4), -.22, .22) - (r.bank ?? 0)) * (1 - Math.exp(-dt * 8)); A.py = P.yaw;
      if (lie) pose = "lie"; else if (A.phase === "ready" || A.phase === "intro") pose = A.pt > 1.9 && A.phase === "ready" ? "bow" : "sit"; Io(dog, pose ?? "none"); dog.yaw = P.yaw; Qi(dog, dt, r.v * (r.hop ? .9 : 1), P.yaw); dog.root.rotation.set(-r.pit, P.yaw, r.bank); arFurVis(A, !(r.in));
    }
    // ----- ไม้ตก เสาไหว -----
    for (const o of A.obs) {
      if (o.bars) for (const b of o.bars) { const f = b.userData.fly; if (!f || f.t > 2.2) continue; f.t += dt; f.v.y -= 9.8 * dt; b.position.addScaledVector(f.v, dt); b.rotation.x += f.w.x * dt; b.rotation.y += f.w.y * dt; if (b.position.y < .035) { b.position.y = .035; if (f.v.y < -.6) { arTone(300, .06, "triangle", .08); } f.v.y *= -.32; f.v.x *= .6; f.v.z *= .6; f.w.multiplyScalar(.5); b.rotation.x *= .5; } }
      if (o.poles) for (const h of o.poles) { const q = h.userData; if (!q.v && !q.a) continue; q.v += (-q.a * 190 - q.v * 7) * dt; q.a += q.v * dt; if (Math.abs(q.v) + Math.abs(q.a) < .002) q.v = q.a = 0; h.rotation.z = q.a * (o.poles.indexOf(h) % 2 ? 1 : -1); }
    }
    // ----- แถบกระโดด + ลูกศร -----
    const nx = A.obs[r.next], run = A.phase === "run"; A.zone.visible = !1; A.mark.visible = !!nx && run; if (nx) { const q = arMark.v ??= {}; arAt(T, nx.sc, q); const hh = { jump: 1.75, tunnel: 1.75, weave: 1.75, contact: 2.3, seesaw: 1.7, table: 1.5 }[nx.kind] + (nx.name === "ลอดห่วงยาง" ? 1.1 : 0); if (nx.kind === "tunnel" || nx.kind === "weave") arAt(T, nx.s0 + .7, q); A.mark.position.set(q.x, hh + .08 * Math.sin(A.clock * 5), q.z); A.mark.rotation.y = A.clock * 2.4;
      if (nx.kind === "jump" && run && !nx.go && nx.sc - r.s < 8 && A.c < 3) { const v = Math.max(2.6, r.v), d0 = arHopDist(nx, v), g = C.good * jp * (nx.tight ?? 1); arAt(T, nx.sc - d0, q); A.zone.visible = !0; A.zone.position.set(q.x, .014, q.z); A.zone.rotation.set(-Math.PI / 2, q.yaw + Math.PI, 0); A.zone.scale.set(1, g * 2, 1); A.zone.material.opacity = arClamp((8 - (nx.sc - r.s)) / 2) * (A.c === 2 ? .55 : .95); } }
    arCrew(A, dt); if (A.phase !== "podium") arAgCam(A, dt); else arPodStep(A, dt);
    // ----- จอ -----
    A.h.t.textContent = r.t.toFixed(2); A.h.t.classList.toggle("late", r.t > A.sct); A.h.st.style.width = r.st * 100 + "%"; A.h.st.style.background = r.st < .25 ? "#ff5a4a" : "#46d17a"; for (let i = 0; i < A.obs.length; i++) if (i === r.next && !A.h.dots[i].className) A.h.dots[i].className = "now"; else if (i !== r.next && A.h.dots[i].className === "now") A.h.dots[i].className = "";
    A.status.textContent = A.phase === "run" ? (A.obs[r.next] ? "ด่าน " + (r.next + 1) + "/" + A.obs.length + " · " + A.obs[r.next].name : "🏁 เข้าเส้นชัย!") : "รุ่น" + AR_CLASS[A.c][0] + " · " + A.obs.length + " ด่าน";
    if (run && (A.jt = (A.jt ?? 0) - dt) <= 0) { A.jt = .1; arJ(A); }
  }
  function arMark() { }
  function arFurVis(A, v) { void A; void v; }
  function arCrew(A, dt) {
    if (!A.han) return; const P = arCrew.p ??= {}, r = A.r, q = arCrew.q ??= new H(), h = A.han, T = A.T;
    if (A.phase === "podium") { q.copy(A.hp); } else { arAt(T, Math.min(T.len, r.s + (A.phase === "run" ? 1.2 : 0)), P); const sd = Math.cos(P.yaw) * P.x - Math.sin(P.yaw) * P.z > 0 ? -1 : 1; q.set(P.x + Math.cos(P.yaw) * sd * 2.5, 0, P.z - Math.sin(P.yaw) * sd * 2.5); q.x *= .94; q.z *= .90; arFree(A, q, 1.3); }
    const dx = q.x - A.hp.x, dz = q.z - A.hp.z, d = Math.hypot(dx, dz), v = d > .25 ? Math.min(5.6, d * 2.4) : 0; if (v) { A.hp.x += dx / d * v * dt; A.hp.z += dz / d * v * dt; } A.phase !== "podium" && arFree(A, A.hp, .9); h.root.position.copy(A.hp); const dog = A.dog.root.position, yw = v > .8 ? Math.atan2(dx, dz) : Math.atan2(dog.x - A.hp.x, dog.z - A.hp.z); A.hv = (A.hv ?? 0) + (v - (A.hv ?? 0)) * Math.min(1, dt * 8); Qi(h, dt, A.hv, yw);
    // ชี้มือไปด่านถัดไป
    const B = ccsBandFind(h), n = A.obs[Math.min(r.next, A.obs.length - 1)]; if (B.RightArm && A.phase === "run" && n) { h.root.updateWorldMatrix(!0, !0); const t = arCrew.t ??= new H(), s = arCrew.s ??= new H(), pl = arCrew.pl ??= new H(); const sideR = Math.sin(h.yaw) * (n.z - A.hp.z) - Math.cos(h.yaw) * (n.x - A.hp.x) > 0 ? "Right" : "Left"; B[sideR + "Arm"].getWorldPosition(s); t.set(n.x - s.x, 0, n.z - s.z).normalize().multiplyScalar(.62).add(s); t.y = s.y - .02; ccsBandArm(h, sideR, t, pl.set(0, -1, 0), .85); }
    const j = A.jud; if (j) { j.root.position.copy(A.jp); Qi(j, dt, 0, Math.atan2(dog.x - A.jp.x, dog.z - A.jp.z)); A.judT = Math.max(0, (A.judT ?? 0) - dt); if (A.judT > 0) { const J2 = ccsBandFind(j); j.root.updateWorldMatrix(!0, !0); const t = arCrew.t ??= new H(), s = arCrew.s ??= new H(), pl = arCrew.pl ??= new H(), w = Math.min(1, A.judT * 4, (1.3 - A.judT) * 6); J2.RightArm.getWorldPosition(s); const rx = -Math.cos(j.yaw), rz = Math.sin(j.yaw); t.set(s.x + rx * .34, s.y + .52, s.z + rz * .34); ccsBandArm(j, "Right", t, pl.set(rx, -.2, rz), w); } }
  }
  function arAgCam(A, dt) {
    const v = arAgCam.v ??= { c: new H(), l: new H(), p: {} }, r = A.r, T = A.T, P = A.p, C = A.cam, y = A.dog.root.position.y; let k = 1 - Math.exp(-dt * 5);
    if (A.phase === "intro") { const u = arEase(A.pt / 4.6); v.c.set(P.x * (1 - u) * -.2 + 15 * (1 - u) * -Math.sign(P.x || 1), 8.2 - 4.2 * u, (10.4 - 4 * u) * (P.z > 0 ? -1 : 1)); arAt(T, 3.0, v.p); v.l.set(v.p.x * u, 2.6 * (1 - u) + .6 * u, v.p.z * u); const e = arEase((A.pt - 2.9) / 1.7); const b = v.b ??= new H(), yw = A.p.yaw; b.set(P.x - Math.sin(yw) * 4.4, 2.55, P.z - Math.cos(yw) * 4.4); v.c.lerp(b, e); k = 1; }
    else if (A.front) { arAt(T, Math.min(T.len, r.s + 3.9 + r.v * .12), v.p); const sd = Math.cos(P.yaw) * P.x - Math.sin(P.yaw) * P.z > 0 ? -1 : 1; v.c.set(v.p.x + Math.cos(P.yaw) * sd * 2.1, 1.35 + y * .5, v.p.z - Math.sin(P.yaw) * sd * 2.1); v.l.set(P.x, y + .55, P.z); }
    else { const o = A.obs[r.next], tall = r.in || (o && (o.kind === "contact" || o.kind === "tunnel") && r.s > o.s0 - 1.5) ? 1 : 0; A.tall = (A.tall ?? 0) + (tall - (A.tall ?? 0)) * Math.min(1, dt * 2.4); arAt(T, Math.max(0, r.s - 1.2), v.p); A.cy = A.cy === undefined ? v.p.yaw : A.cy + ccsWrapA(v.p.yaw - A.cy) * (1 - Math.exp(-dt * 3.4)); const d = 4.3 + .16 * r.v + .5 * A.tall; v.c.set(P.x - Math.sin(A.cy) * d, 2.55 + 1.2 * A.tall + y * .55, P.z - Math.cos(A.cy) * d); v.l.set(P.x + Math.sin(A.cy) * 1.9, .55 + y * .8, P.z + Math.cos(A.cy) * 1.9); k = 1 - Math.exp(-dt * 7); }
    v.c.x = arClamp(v.c.x, -AR_X + .5, AR_X - .5); v.c.z = arClamp(v.c.z, -AR_Z + .5, AR_Z - .5); if (A.cut) { k = 1; A.cut = !1; } A.look ??= v.l.clone(); C.position.lerp(v.c, k); A.look.lerp(v.l, k); C.lookAt(A.look); const f = 50 + arClamp((r.v - 4) * 2.6, 0, 7) + (A.phase === "intro" ? 6 : 0); if (Math.abs(C.fov - f) > .05) { C.fov += (f - C.fov) * Math.min(1, dt * 4); C.updateProjectionMatrix(); } C.updateMatrixWorld();
  }
  function arAgEnd(A) {
    const r = A.r, C = A.C, late = Math.max(0, Math.ceil(r.t - A.sct)), sc = Math.max(0, 100 - r.fa - late), me = { n: arName(), t: +r.t.toFixed(2), f: r.fa, s: sc, me: 1 }, all = [...A.riv, me].sort((a, b) => b.s - a.s || a.t - b.t), place = all.indexOf(me) + 1, q = sc >= C.need, rk = q ? place : 9;
    const extra = arAward("ag", A.c, rk, q ? me.t : 0, sc), rec = arRec("ag", A.c); if (q) rec.q++; _t(z);
    arBigArt(A.S, rk <= 3 ? ["🥇 แชมป์!", "🥈 รองแชมป์", "🥉 ที่ 3"][rk - 1] : "ผลการแข่งขัน", me.n + " · " + sc + " คะแนน · " + arTime(me.t), "#4a1f86", "#b0245e", all.map((e) => [e.n, String(e.s), arTime(e.t), e.me])); arJ(A, rk <= 3 ? "🏅 อันดับ " + rk + " รุ่น" + AR_CLASS[A.c][0] : "อันดับ " + place);
    A.podDogs = []; A.stand = [(W, xs, hs, i, win) => { if (!win) return; all.slice(0, 3).forEach((e, k) => { const g = A.podRig?.get(e); if (!g) return; g.root.visible = !0; g.root.position.copy(W(xs[k], hs[k] + .025, .02)); g.root.rotation.set(0, (A.podAt ?? [0, 0, 0, Math.PI / 2])[3], 0); g.yaw = (A.podAt ?? [0, 0, 0, Math.PI / 2])[3]; Io(g, k ? "sit" : "wave"); A.podDogs.push({ rig: g }); }); }];
    arPodium(A, rk); const tb = '<table class="arTab"><tr><th>อันดับ</th><th>ชื่อ</th><th>คะแนน</th><th>เวลา</th></tr>' + all.slice(0, 5).concat(place > 5 ? [me] : []).map((e) => '<tr class="' + (e.me ? "me" : "") + '"><td>' + (["🥇", "🥈", "🥉"][all.indexOf(e)] ?? all.indexOf(e) + 1) + "</td><td>" + e.n + "</td><td>" + e.s + "</td><td>" + arTime(e.t) + "</td></tr>").join("") + "</table>";
    ccsArcFinish(A, rk <= 3 ? ["🥇 แชมป์รุ่น", "🥈 รองแชมป์รุ่น", "🥉 อันดับ 3 รุ่น"][rk - 1] + AR_CLASS[A.c][0] : q ? "อันดับ " + place + " · วิ่งได้ดีมาก!" : "ยังไม่ผ่านเกณฑ์ ลองอีกครั้งนะ", ["<em>" + sc + "</em> คะแนน · เสียแต้ม " + r.fa + (late ? " · เกินเวลา −" + late : "") + " · 🌟 เป๊ะ " + r.perf + " ด่าน" + (q ? "" : " (ต้องได้ " + C.need + ")"), tb, ...extra], ["แข่งอีกรอบ", () => arenaAgility(A.c)]); arEndExtra(A);
  }
  function arEndExtra(A) { const b = document.createElement("button"); b.className = "mgOk arcHub"; b.textContent = "เลือกรายการ"; b.onclick = () => { ccsArcEnd(); arenaHub(); }; A.wrap.querySelector(".arcBtns").insertBefore(b, A.wrap.querySelector(".arcQuit")); }

  // ---------- แท่นรับรางวัล ----------
  function arPodium(A, place) {
    A.phase = "podium"; A.pt = 0; A.course && (A.course.visible = !1); A.mark && (A.mark.visible = A.zone.visible = !1); const M = A.M ??= arMats(), g = A.pod = new J(), at = A.podAt ?? [0, 0, 0, Math.PI / 2], win = place <= 3; g.position.set(at[0], at[1], at[2]); g.rotation.y = at[3]; (A.own ?? A.scene).add(g);
    const hs = [.62, .42, .28], xs = [0, -1.55, 1.55], cs = [0xf2b93b, 0xc9d1da, 0xc9824a]; for (let i = 0; i < 3; i++) { const b = new R(new Dc(1.5, hs[i], 1.35, 3, .03), arMat(0xf7f1e4, .4)); b.position.set(xs[i], hs[i] / 2, 0); b.castShadow = b.receiveShadow = !0; const t = new R(new Dc(1.54, .05, 1.39, 2, .02), arMat(cs[i], .25, .85)); t.position.set(xs[i], hs[i], 0); t.receiveShadow = !0; const tx = ccsArcTex(256, 256, (q) => { q.fillStyle = "#5b2196"; q.beginPath(); q.arc(128, 128, 118, 0, 7); q.fill(); q.fillStyle = "#ffe9b4"; q.font = "800 170px Mitr,sans-serif"; q.textAlign = "center"; q.textBaseline = "middle"; q.fillText(i + 1, 128, 140); }), n = new R(new gt(Math.min(.24, hs[i] * .42), 32), new X({ map: tx, roughness: .5, transparent: !0 })); n.position.set(xs[i], hs[i] / 2, .682); g.add(b, t, n); }
    const cr = new R(new Te(6.4, 3.6), new X({ color: 0x7a1433, roughness: .95 })); cr.rotation.x = -Math.PI / 2; cr.position.set(0, .012, .6); cr.receiveShadow = !0; g.add(cr);
    const c = Math.cos(at[3]), s = Math.sin(at[3]), W = (x, y, zz) => new H(at[0] + c * x + s * zz, at[1] + y, at[2] - s * x + c * zz), i = win ? place - 1 : 0; A.podP = win ? W(xs[i], hs[i] + .025, .02) : W(0, 0, 1.35); if (!win) g.visible = !1; A.podY = at[3];
    if (win) { const cup = arCup(A.sw ? "sw" : "ag", A.c, place), k = [1.22, .92, .80][place - 1]; cup.scale.setScalar(k); cup.position.set(xs[i] + (i === 1 ? -1.02 : i === 2 ? 1.02 : 1.02), .014, i ? .35 : 1.0); g.add(cup); A.cup = cup; }
    (A.stand ?? []).forEach((f) => f(W, xs, hs, i, win)); if (A.han) A.hp.copy(W(3.1, 0, .2)); if (A.jp) A.jp.copy(W(-4.4, 0, -1.4));
    // กระดาษสี
    if (win) { const n = 260, cf = A.cf = new di(new Te(.07, .11), new X({ side: Ke, roughness: .5 }), n), q = new ae(); for (let a = 0; a < n; a++) cf.setColorAt(a, q.setHex([0xffc928, 0xe8323f, 0x6b2fa0, 0x2a8fd9, 0x46d17a, 0xffffff][a % 6])); cf.frustumCulled = !1; (A.own ?? A.scene).add(cf); A.cfd = Array.from({ length: n }, () => [(Math.random() - .5) * 8, 3 + Math.random() * 7, (Math.random() - .5) * 6, Math.random() * 6, .8 + Math.random() * .9]); arCheer(A.S, 1, place === 1 ? 7 : 5, 1.5, place === 1 ? 1.6 : 1); setTimeout(() => ccsArc === A && [523, 659, 784, 1047].forEach((f, k) => arTone(f, k === 3 ? .7 : .2, "triangle", .14, k * .16)), 250); } else arCheer(A.S, .6, 2.5, .6, .2);
    arSettle(A.own ?? g); A.cut = !0;
  }
  function arPodStep(A, dt) {
    const p = A.podP, d = A.dog, C = A.cam, a = A.podY + Math.sin(A.pt * .28) * .5; d.ccsJy = d.ccsJv = 0; d.root.position.copy(p); const win = A.pod.visible; Io(d, win ? (A.pt % 9 < 3.4 ? "wave" : A.pt % 9 < 6 ? "sit" : "stand") : "sit"); d.yaw = A.podY; Qi(d, dt, 0, A.podY); d.root.rotation.set(0, A.podY, 0); for (const q of A.podDogs ?? []) { Qi(q.rig, dt, 0, A.podY); q.rig.root.rotation.set(0, A.podY, 0); }
    const di2 = 5.3, v = arPodStep.v ??= new H(), sh = innerWidth > 900 ? 1.35 : 0; C.position.set(p.x + Math.sin(a) * di2, p.y + 1.15, p.z + Math.cos(a) * di2); v.set(p.x - Math.cos(a) * sh, p.y + .50, p.z + Math.sin(a) * sh); C.lookAt(v); if (C.fov !== 44) { C.fov = 44; C.updateProjectionMatrix(); } C.updateMatrixWorld(); A.cup && (A.cup.rotation.y += dt * .7);
    if (A.cf) { const o = arPodStep.o ??= new J(); A.cfd.forEach((q, i) => { q[1] -= q[4] * dt; if (q[1] < .02 && A.pt < 9) q[1] = 7 + Math.random() * 2; const on = q[1] > .02; o.position.set(p.x + q[0] + .25 * Math.sin(A.pt * 2 + q[3]), Math.max(.02, q[1]), p.z + q[2]); o.rotation.set(on ? A.pt * 4 + q[3] : -1.57, q[3], on ? A.pt * 3 : 0); o.updateMatrix(); A.cf.setMatrixAt(i, o.matrix); }); A.cf.instanceMatrix.needsUpdate = !0; }
  }
