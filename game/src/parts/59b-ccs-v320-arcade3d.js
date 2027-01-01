  // ===== v320: เกม 3D แบบเต็มจอ — ปาลูกโป่ง · ตักปลา (ตลาดกลางคืน) · นำเรือเข้าฝั่ง (ประภาคาร) =====
  //   ใช้ renderer หลัก (dn) วาดฉากของเกมแทนโลกระหว่างเล่น · คีย์บอร์ด เมาส์ จอสัมผัส และจอย Xbox
  var ccsArc = null;
  function ccsArcMat(color, rough = .6, extra = {}) { return new X({ color, roughness: rough, ...extra }); }
  function ccsArcMesh(parent, geo, mat, x = 0, y = 0, zz = 0) {
    const m = new R(geo, mat); m.position.set(x, y, zz); parent.add(m); return m;
  }
  function ccsArcTex(w, h, draw) {
    const cv = document.createElement("canvas"); cv.width = w; cv.height = h;
    draw(cv.getContext("2d"), w, h);
    const t = new ut(cv); t.colorSpace = "srgb"; t.anisotropy = 4; return t;
  }
  function ccsArcStart(cfg) {
    if (ccsArc || (typeof ccsMini != "undefined" && ccsMini)) return null;
    ts.clear(); On.x = On.y = 0;   // v401: ปุ่มเดินที่กดค้างมาก่อนเข้าฉาก ฉากกลืนจังหวะปล่อยปุ่มไป เกมเลยนึกว่ายังเดินอยู่ตลอด (น้องลุกยืนทั้งที่กำลังกิน และออกมาแล้วเดินเอง)
    qs?.(); { const r = Le[0]?.rig, o = r && B6.get(r); if (r && !j.sleeping) { r.restCmd343 = null; restEnd343(r); o && ((o.auto377 = 0), (o.nap345 = !1)); } }   // v377: ตื่นเต็มตาก่อนเริ่มทุกกิจกรรม
    const wrap = document.createElement("div");
    wrap.id = "miniGame"; wrap.className = "arc3d";
    wrap.innerHTML = '<div class="mgTop"><b class="mgT"></b><span class="mgS"></span><button class="mgX" aria-label="ออก">✕</button></div><div class="arcAim"></div><div class="arcBar"><i></i></div><div class="mgHelp"></div>';
    document.body.appendChild(wrap);
    document.body.classList.add("minigame");
    const scene = new pc(), cam = new Tn(cfg.fov ?? 50, 1, .05, 400);
    const A = { cfg, wrap, scene, cam, t: 0, done: !1, cur: { x: 0, y: 0 }, down: !1, keys: new Set(), padPrev: {}, last: performance.now(), pad0: 1, fx: [],
      aim: wrap.querySelector(".arcAim"), bar: wrap.querySelector(".arcBar"), status: wrap.querySelector(".mgS") };
    wrap.querySelector(".mgT").textContent = cfg.title;
    ccsArc = A;
    const ptr = (e) => { A.cur.x = e.clientX / innerWidth * 2 - 1; A.cur.y = -(e.clientY / innerHeight) * 2 + 1; A.usePtr = !0; };
    wrap.addEventListener("pointerdown", (e) => {
      if (e.target.closest("button")) return;
      ptr(e); wrap.setPointerCapture?.(e.pointerId);
      if (A.done) return;
      A.down = !0; A.onDown?.();
    });
    wrap.addEventListener("pointermove", ptr);
    const up = () => { if (A.down) { A.down = !1; A.done || A.onUp?.(); } };
    wrap.addEventListener("pointerup", up); wrap.addEventListener("pointercancel", up);
    A.onK = (e) => {
      const k = e.key.toLowerCase();
      if (!["arrowleft", "arrowright", "arrowup", "arrowdown", "a", "d", "w", "s", "escape", " ", "enter"].includes(k)) return;
      e.preventDefault(); e.stopImmediatePropagation();
      if (e.type === "keyup") {
        A.keys.delete(k);
        if ((k === " " || k === "enter") && A.down) up();
        return;
      }
      if (k === "escape") return void ccsArcEnd(!0);
      if (A.done) { if (k === " " || k === "enter") A.endBtn?.click(); else if (!e.repeat && (k === "arrowleft" || k === "a")) ccsArcPick(A, -1); else if (!e.repeat && (k === "arrowright" || k === "d")) ccsArcPick(A, 1); return; }
      if (!A.keys.has(k) && (k === " " || k === "enter") && !A.down) { A.usePtr = !1; A.down = !0; A.onDown?.(); }
      A.keys.add(k);
    };
    addEventListener("keydown", A.onK, !0); addEventListener("keyup", A.onK, !0);
    wrap.querySelector(".mgX").addEventListener("click", () => ccsArcEnd(!A.done));
    cfg.init(A);
    if (cfg.help) {
      wrap.querySelector(".mgHelp").innerHTML = '<div class="mgTip">' + kyH(cfg.help) + '</div>';
      setTimeout(() => wrap.querySelector(".mgTip")?.classList.add("fade"), 5200);
    }
    ke("pop");
    return A;
  }
  // v364: หน้าจบเกมเลือกปุ่มได้ครบด้วยจอย/ลูกศร (เดิมจอยกดได้ปุ่มเดียว)
  function ccsArcPick(A, d) {
    const L = [...A.wrap.querySelectorAll(".arcBtns button")]; if (!L.length) return;
    let i = L.indexOf(A.endBtn); i = d ? (Math.max(0, i) + d + L.length) % L.length : Math.max(0, i);
    A.endBtn = L[i]; L.forEach((q, k) => q.classList.toggle("sel", k === i)); d && ke("pop");
    const t = A.wrap.querySelector(".arcPad"); if (t) t.innerHTML = (L.length > 1 ? kyOne("lr") + " เลือก · " : "") + kyOne("ok") + " " + L[i].textContent + " · " + kyOne("esc") + " ออก";
  }
  function ccsArcPad(A, dt) {
    const gp = Array.from(navigator.getGamepads?.() ?? []).find((p) => p && p.connected);
    let mx = (A.keys.has("arrowright") || A.keys.has("d") ? 1 : 0) - (A.keys.has("arrowleft") || A.keys.has("a") ? 1 : 0),
      my = (A.keys.has("arrowup") || A.keys.has("w") ? 1 : 0) - (A.keys.has("arrowdown") || A.keys.has("s") ? 1 : 0);
    if (gp) {
      const b = (i) => !!gp.buttons[i]?.pressed, ax = gp.axes[0] ?? 0, ay = gp.axes[1] ?? 0;
      if (Math.abs(ax) > .16) mx += ax; if (Math.abs(ay) > .16) my -= ay;
      if (b(14)) mx -= 1; if (b(15)) mx += 1; if (b(12)) my += 1; if (b(13)) my -= 1;
      const st = { A: b(0), B: b(1) || b(9) };
      if (A.pad0) { A.pad0 = 0; A.padPrev = { A: st.A, B: st.B, L: b(14) || ax < -.5, R: b(15) || ax > .5 }; }   // v364: ปุ่มที่กดค้างมาจากเมนูก่อนหน้า ไม่นับเป็นการกดในเกมนี้
      if (st.B && !A.padPrev.B) return void ccsArcEnd(!A.done);
      st.L = b(14) || ax < -.5; st.R = b(15) || ax > .5;
      if (A.done && st.L && !A.padPrev.L) ccsArcPick(A, -1); if (A.done && st.R && !A.padPrev.R) ccsArcPick(A, 1);
      if (st.A && !A.padPrev.A) { A.usePtr = !1; if (A.done) A.endBtn?.click(); else if (!A.down) { A.down = !0; A.onDown?.(); } }
      if (!st.A && A.padPrev.A && A.down && !A.done) { A.down = !1; A.onUp?.(); }
      A.padPrev = st;
    }
    A.mv = { x: Math.max(-1, Math.min(1, mx)), y: Math.max(-1, Math.min(1, my)) };   // v374: ทิศที่กดอยู่จริงตอนนี้ (จอย D-pad สติ๊ก หรือลูกศร)
    if (mx || my) {
      A.usePtr = !1;
      const sp = (A.cfg.aimSpeed ?? 1.1) * dt;
      A.cur.x = Math.max(-.97, Math.min(.97, A.cur.x + mx * sp));
      A.cur.y = Math.max(-.95, Math.min(.9, A.cur.y + my * sp));
    }
  }
  // v364: กันน้องหลุดไปอยู่นอกเขตเมือง (เดินไม่ได้) — ถ้าไม่ได้เล่นมินิเกมแต่ตำแหน่งอยู่นอกเขตเกิน 1 วินาที พากลับจุดล่าสุดที่เดินได้
  const ccsLost = { t: 0, ok: null };
  function ccsLostFix() {
    const d = Le[0]; if (!d || !j.started || ccsArc || Se || ringRun) { ccsLost.t = 0; return; }
    const out = d.pos.z < -152 || Math.abs(d.pos.x) > 152 || !isFinite(d.pos.x + d.pos.z), now = performance.now();
    if (!out) { ccsLost.t = 0; (ccsLost.ok ??= new H()).copy(d.pos); return; }
    ccsLost.t ||= now; if (now - ccsLost.t < 1000) return;
    ccsLost.t = 0; ccsLost.ok ? d.pos.copy(ccsLost.ok) : d.pos.set(-38, 0, 24); d.pos.y = 0; d.rig.root.position.copy(d.pos); d.rig.root.rotation.set(0, d.rig.yaw, 0); d.spd = 0; ccsActPose("none", .1); ccsCamSnap(); folGroveTick(!0); De("พาน้องกลับเข้าเมืองแล้ว", 2000);
  }
  // วาดเฟรมเกมแทนโลก (เรียกจาก cityDraw)
  function ccsArcFrame() {
    const A = ccsArc;
    if (!A) return !1;
    const now = performance.now(), dt = Math.min(.05, (now - A.last) / 1e3);
    A.last = now;
    ccsArcPad(A, dt);
    // v364: กดจอย "จบเกม/เล่นอีกรอบ" ทำงานกลางเฟรม → ถ้าเกมนี้ปิดไปแล้วต้องหยุดทันที ไม่งั้นขั้นตอนถัดไปลากน้องกลับไปที่สนามหลังคืนตำแหน่งแล้ว
    if (ccsArc !== A) return !!(ccsArc && !ccsArc.cfg.town);
    if (!A.done) A.t += dt;
    if (!A.c7 && A.ready !== !1 && !(A.warm > 0)) { A.c7 = 1; const p7 = ccsActOf7(A.cfg.title ?? ""); p7 && ccsChip7(p7, A.wrap); }   // v377: พอฉากพร้อม บอกว่าชุดที่ใส่ช่วยอะไร
    A.cfg.step(A, dt);
    if (ccsArc !== A) return !!(ccsArc && !ccsArc.cfg.town);
    for (let i = A.fx.length - 1; i >= 0; i--) {
      const f = A.fx[i]; f.t += dt;
      f.m.position.addScaledVector(f.v, dt); f.v.y -= (f.g ?? 6) * dt;
      f.m.rotation.x += f.spin * dt; f.m.rotation.z += f.spin * .7 * dt;
      f.m.material.opacity = Math.max(0, 1 - f.t / f.life);
      if (f.t >= f.life) { A.scene.remove(f.m); f.m.material.dispose(); A.fx.splice(i, 1); }
    }
    const el = dn.domElement, w = el.clientWidth || innerWidth, h = el.clientHeight || innerHeight;
    if (A.cam.aspect !== w / h) { A.cam.aspect = w / h; A.cam.updateProjectionMatrix(); }
    A.aim.style.left = (A.cur.x + 1) / 2 * 100 + "%"; A.aim.style.top = (1 - A.cur.y) / 2 * 100 + "%";
    if (A.cfg.town) { Lt.position.copy(A.cam.position); Lt.quaternion.copy(A.cam.quaternion); if (Math.abs(Lt.fov - A.cam.fov) > .01) { A.fov0 ??= Lt.fov; Lt.fov = A.cam.fov; Lt.updateProjectionMatrix(); } Lt.updateMatrixWorld(); return !1; }   // v358: เกมในเมืองจริง ใช้กล้องของเกมแต่วาดเมืองเต็มระบบ
    dn.setRenderTarget(null);
    const wx = ccsWx.x, wy = ccsWx.y; ccsWx.x = ccsWx.y = 0;   // v351: ในร่ม ฝนข้างนอกไม่ทำให้ฉากมินิเกมเปียก
    if (A.solo) dn.shadowMap.needsUpdate = !0;
    dn.render(A.scene, A.cam);
    ccsWx.x = wx; ccsWx.y = wy;
    return !0;
  }
  function ccsArcBurst(A, pos, color, n = 12, speed = 3, life = .7, size = .06, g = 6) {
    const geo = ccsArcBurst.geo ??= new Te(1, 1);
    for (let i = 0; i < n; i++) {
      const m = new R(geo, new be({ color, transparent: !0, side: Ke, depthWrite: !1 }));
      m.scale.setScalar(size * (.6 + Math.random() * .8)); m.position.copy(pos);
      const v = new H(Math.random() - .5, Math.random() * .8 + .1, Math.random() - .5).normalize().multiplyScalar(speed * (.5 + Math.random() * .7));
      A.scene.add(m); A.fx.push({ m, v, t: 0, life: life * (.7 + Math.random() * .5), spin: (Math.random() - .5) * 18, g });
    }
  }
  function ccsArcRay(A, plane) {
    const ray = ccsArcRay.r ??= new Ls(), out = new H();
    ray.setFromCamera({ x: A.cur.x, y: A.cur.y }, A.cam);
    return ray.ray.intersectPlane(plane, out) ? out : null;
  }
  function ccsArcFinish(A, title, lines, again) {
    A.done = !0; A.down = !1;
    A.aim.style.display = "none";
    A.wrap.querySelector(".mgHelp").innerHTML = '<div class="mgEnd"><b>' + title + '</b>' + lines.concat(ccsPayTake7()).map((l) => '<p>' + kyH(l) + '</p>').join("") +
      '<div class="arcBtns">' + (again ? '<button class="mgOk arcAgain">' + again[0] + '</button>' : '') + '<button class="mgOk arcQuit">ออก</button></div><small class="arcPad">' + kyOne("ok") + " " + (again ? again[0] : "ออก") + " · " + kyOne("esc") + ' ออก</small></div>';
    const q = A.wrap.querySelector(".arcQuit"), ag = A.wrap.querySelector(".arcAgain");
    q.onclick = () => ccsArcEnd();
    if (ag) ag.onclick = () => { ccsArcEnd(); again[1](); };
    A.endBtn = ag ?? q;
    ccsArcPick(A, 0);
  }
  function ccsArcEnd(quit) {
    const A = ccsArc;
    if (!A || quit && !A.done && A.cfg.hold?.(A)) return;   // v401: ฉากที่ยังออกไม่ได้ (น้องกำลังกิน) จำไว้แล้วออกให้เองตอนจบ
    ccsArc = null; for (let i = 0; i < 17; i++) a6[i] = !0;   // v380: ปุ่มจอยที่ยังกดค้างตอนกดออก ไม่นับเป็นกดใหม่ในเมือง (เดิมกด Ⓐ "ออก" แล้วเมนูแคมป์ไฟเด้งซ้ำ)
    removeEventListener("keydown", A.onK, !0); removeEventListener("keyup", A.onK, !0);
    A.wrap.remove(); document.body.classList.remove("minigame");
    A.cfg.cleanup?.(A); if (A.fov0) { Lt.fov = A.fov0; Lt.updateProjectionMatrix(); }
    // v351: ข้ามชาวเมือง (คนจูง กรรมการ ฯลฯ) เพราะใช้หน้า/เสื้อผ้าร่วมกับคนในเมือง — เดิมทิ้งไปด้วย ออกมาแล้วคนอื่นหน้าหาย
    const drop = (o) => {
      if (o.userData.ccsPeople) return void o.traverse((q) => q.isSkinnedMesh && q.skeleton?.dispose());   // คืนเฉพาะโครงกระดูกของคนนั้น
      o.geometry?.dispose?.();
      for (const m of [].concat(o.material ?? [])) { m.map?.dispose?.(); m.dispose?.(); }
      for (const c of o.children) drop(c);
    };
    drop(A.scene);
    quit && !A.done && De(A.byeT ?? "ออกจากเกมแล้ว", A.byeT ? 2200 : 1500);
  }
  function ccsArcLights(scene, sky, ground, hemi, dir, dirPos) {
    scene.add(new Tc(sky, ground, hemi));
    const d = new hr(0xffffff, dir); d.position.set(...dirPos); scene.add(d); scene.add(d.target);
    return d;
  }

  // ---------- 🎯 ปาลูกโป่ง ----------
  const CCS_DART_COLORS = [0xff4466, 0x3ba7ff, 0xffd23f, 0x7ee05b, 0xb36bff, 0xff8a3d];
  function ccsDartGame() {
    const wind = Math.round((Math.random() * 2 - 1) * 3);
    ccsArcStart({
      title: "🎯 ปาลูกโป่ง", fov: 42, aimSpeed: .9,
      help: "[[aim]] เล็ง แล้วกด [[hold]] ค้างให้แถบแรงขึ้น · ปล่อยตอนแรงเต็มลูกดอกไม่ตก · มือสั่นเล็กน้อย · ลมพัด " + (wind ? (wind > 0 ? "→ " : "← ") + Math.abs(wind) : "สงบ") + " · ลูกทอง 3 ใบ · ลูกดำหักตั๋ว!",
      init(A) {
        const sc = A.scene;
        sc.background = new ae(0x1a1630); sc.fog = new uc(0x1a1630, 10, 26);
        ccsArcLights(sc, 0xfff1dc, 0x40304a, 1.15, 1.3, [1.5, 5, 8]);
        A.cam.position.set(0, 1.75, 7.4); A.cam.lookAt(0, 1.85, 0);
        const wood = ccsArcMat(0x8a5a34, .7), dark = ccsArcMat(0x4d2f1d, .8), cream = ccsArcMat(0xfff3da, .6);
        const cork = ccsArcTex(512, 320, (g, w, h) => {
          g.fillStyle = "#c79a62"; g.fillRect(0, 0, w, h);
          for (let i = 0; i < 2600; i++) { g.fillStyle = ["#a77a46", "#dcb27a", "#b98950", "#e7c38b"][i % 4]; g.fillRect(Math.random() * w, Math.random() * h, 2 + Math.random() * 3, 2 + Math.random() * 3); }
        });
        ccsArcMesh(sc, new Te(6.4, 3.6), new X({ map: cork, roughness: .95 }), 0, 1.95, 0);
        for (const [x, y, w, h] of [[0, 3.8, 6.8, .2], [0, .1, 6.8, .2], [-3.3, 1.95, .2, 3.9], [3.3, 1.95, .2, 3.9]]) ccsArcMesh(sc, new ee(w, h, .25), wood, x, y, .05);
        for (const s of [-1, 1]) {
          ccsArcMesh(sc, new ee(.18, 4.8, .18), dark, s * 3.6, 2.2, 3.5);
          ccsArcMesh(sc, new ee(.25, 4.2, 3.6), ccsArcMat(0x8f2335, .8), s * 3.62, 2.1, 1.7);
          for (let k = 0; k < 3; k++) {
            const shelf = ccsArcMesh(sc, new ee(.5, .06, 2.4), wood, s * 3.3, .9 + k * .9, 2);
            for (let p = 0; p < 3; p++) {
              const toy = new J(); toy.position.set(s * 3.27, shelf.position.y + .2, 1.2 + p * .75); sc.add(toy);
              const c = CCS_DART_COLORS[(k * 3 + p + (s > 0 ? 2 : 0)) % 6], fur = ccsArcMat(c, .9);
              ccsArcMesh(toy, new we(.17, 14, 10), fur);
              ccsArcMesh(toy, new we(.12, 14, 10), fur, 0, .2, 0);
              for (const e of [-1, 1]) ccsArcMesh(toy, new we(.05, 8, 6), fur, 0, .31, e * .08);
              for (const e of [-1, 1]) ccsArcMesh(toy, new we(.018, 6, 4), ccsArcMat(0x161016, .3), -s * .11, .22, e * .045);
            }
          }
        }
        // หลังคาลายทาง
        for (let i = 0; i < 14; i++) {
          const m = ccsArcMesh(sc, new ee(.52, .05, 2.4), ccsArcMat(i % 2 ? 0xfff6ea : 0xe63a3a, .7), -3.38 + i * .52, 4.55, 2.2);
          m.rotation.x = -.32;
        }
        for (let i = 0; i < 14; i++) {
          const m = ccsArcMesh(sc, new gt(.26, 16, 0, Math.PI), ccsArcMat(i % 2 ? 0xfff6ea : 0xe63a3a, .7, { side: Ke }), -3.38 + i * .52, 4.16, 3.33);
          m.rotation.z = Math.PI;
        }
        // ไฟราว
        A.bulbs = [];
        for (let i = 0; i < 17; i++) {
          const x = -3.3 + i * .4125, y = 3.95 - Math.sin(i / 16 * Math.PI) * .32;
          const b = ccsArcMesh(sc, new we(.055, 10, 8), new be({ color: [0xffd27a, 0xff8fb1, 0x9fe3ff][i % 3] }), x, y, 3.2);
          A.bulbs.push(b);
        }
        for (const [x, c] of [[-2, 0xffc27a], [2, 0xffd9a0]]) { const l = new En(c, 6, 9, 1.6); l.position.set(x, 3.6, 3); sc.add(l); }
        // เคาน์เตอร์
        ccsArcMesh(sc, new ee(7.4, .9, .7), ccsArcMat(0xb7322e, .7), 0, .35, 5.2);
        ccsArcMesh(sc, new ee(7.6, .08, .9), wood, 0, .83, 5.2);
        for (let i = 0; i < 6; i++) ccsArcMesh(sc, new ee(.5, .5, .02), cream, -2.9 + i * 1.16, .38, 5.56);
        // ธงบอกลม
        A.flag = ccsArcMesh(sc, new Te(.7, .38, 8, 1), ccsArcMat(0xffe066, .7, { side: Ke }), 3.6 + .35, 4.55, 3.5);
        A.flag.geometry.translate(.35, 0, 0); A.flag.position.x = 3.6;
        A.flagBase = A.flag.geometry.attributes.position.array.slice();
        // ลูกโป่ง
        const bg = new we(.25, 24, 18), knot = new yt(.045, .09, 10);
        A.balloons = [];
        const gold = 1 + Math.floor(Math.random() * 22), blacks = new Set([(gold + 7) % 24, (gold + 15) % 24]);
        for (let n = 0; n < 24; n++) {
          const col = n % 6, row = Math.floor(n / 6), type = n === gold ? "gold" : blacks.has(n) ? "black" : "norm";
          const c = type === "gold" ? 0xffc83a : type === "black" ? 0x232028 : CCS_DART_COLORS[(col + row * 2) % 6];
          const g = new J(); sc.add(g);
          const mat = new X({ color: c, roughness: type === "gold" ? .22 : .16, metalness: type === "gold" ? .55 : 0, emissive: c, emissiveIntensity: type === "black" ? 0 : .12 });
          const body = ccsArcMesh(g, bg, mat); body.scale.set(1, 1.2, 1);
          const k = ccsArcMesh(g, knot, mat, 0, -.33, 0); k.rotation.x = Math.PI;
          ccsArcMesh(g, new we(.05, 8, 6), new be({ color: 0xffffff, transparent: !0, opacity: .55 }), -.09, .13, .2);
          const b = { g, type, value: type === "gold" ? 3 : type === "black" ? -2 : 1, c, bx: -2.4 + col * .96, by: 3.1 - row * .66, ph: Math.random() * 6.28, alive: !0, scale: type === "gold" ? .82 : 1 };
          g.scale.setScalar(b.scale);
          A.balloons.push(b);
        }
        A.darts = 6; A.tickets = 0; A.combo = 0; A.wind = wind; A.flying = []; A.power = 0; A.pdir = 1;
        A.dartGeo = { shaft: new re(.012, .012, .34, 6), tip: new yt(.016, .09, 6), fin: new Te(.08, .12) };
        A.dartMat = { shaft: ccsArcMat(0xf0f0f0, .4), tip: ccsArcMat(0xbfc7d0, .2, { metalness: .9 }), fin: ccsArcMat(0xff3d6e, .6, { side: Ke }) };
        A.hand = ccsArcMakeDart(A); A.hand.position.set(.55, 1.2, 6.5); sc.add(A.hand);
        A.status.textContent = "";
        A.onDown = () => { if (A.darts > 0 && !A.flying.length) { A.charging = !0; A.power = 0; A.pdir = 1; } };
        A.onUp = () => { if (A.charging) { A.charging = !1; ccsDartThrow(A); } };
      },
      step(A, dt) {
        const t = A.t;
        for (const [i, b] of A.bulbs.entries()) b.material.color.setHSL(((i % 3) * .33 + t * .05) % 1, .9, .62 + .18 * Math.sin(t * 4 + i));
        const fp = A.flag.geometry.attributes.position, base = A.flagBase;
        for (let i = 0; i < fp.count; i++) {
          const x = base[i * 3];
          fp.setXYZ(i, x * Math.sign(A.wind || 1) * (A.wind ? 1 : .3), base[i * 3 + 1] - (A.wind ? 0 : x * .9), Math.sin(t * 7 + x * 9) * .06 * x * (1 + Math.abs(A.wind)));
        }
        fp.needsUpdate = !0;
        const level = 1 + (6 - A.darts) * .18;
        for (const b of A.balloons) {
          if (!b.alive) continue;
          let x = b.bx, y = b.by + Math.sin(t * 1.6 + b.ph) * .05;
          const row = Math.round((3.1 - b.by) / .66);
          if (row === 0) x = ((b.bx + 2.9 + t * .45 * level) % 5.8 + 5.8) % 5.8 - 2.9;
          if (row === 2) x = ((b.bx + 2.9 - t * .32 * level) % 5.8 + 5.8) % 5.8 - 2.9;
          if (b.type === "gold") { x = Math.sin(t * 1.3 * level + b.ph) * 2.5; y = b.by + Math.sin(t * 2.2) * .12; }
          b.x = x; b.y = y;
          b.g.position.set(x, y, .4 + Math.sin(t + b.ph) * .03);
          b.g.rotation.z = Math.sin(t * 1.3 + b.ph) * .08;
        }
        // มือสั่นและหายใจ
        const sway = (1 - .07 * ccsPw7("det")) * (.022 + (A.charging ? .012 * A.power : 0));
        A.sx = Math.sin(t * 2.3) * sway + Math.sin(t * 5.1 + 1) * sway * .45;
        A.sy = Math.cos(t * 1.9) * sway * .8 + Math.sin(t * 4.3) * sway * .3;
        A.aim.style.translate = "calc(-50% + " + A.sx * innerWidth / 2 + "px) calc(-50% + " + -A.sy * innerHeight / 2 + "px)";
        if (A.charging) {
          A.power += A.pdir * dt * 1.35;
          if (A.power >= 1) { A.power = 1; A.pdir = -1; } else if (A.power <= 0) { A.power = 0; A.pdir = 1; }
        }
        A.bar.style.display = A.charging ? "block" : "none";
        A.bar.firstChild.style.height = A.power * 100 + "%";
        A.bar.firstChild.style.background = A.power > .88 ? "#36c25a" : A.power > .6 ? "#ffc53d" : "#ff6b5b";
        A.hand.visible = A.darts > 0 && !A.flying.length && !A.done;
        A.hand.position.set(.55 + A.cur.x * .3, 1.2 + A.cur.y * .2 - (A.charging ? A.power * .12 : 0), 6.5 + (A.charging ? A.power * .25 : 0));
        A.hand.lookAt(A.cur.x * 3, 1.9 + A.cur.y * 2, 0);
        for (let i = A.flying.length - 1; i >= 0; i--) {
          const f = A.flying[i]; f.t += dt;
          const u = Math.min(1, f.t / f.dur);
          const p = f.from.clone().lerp(f.to, u); p.y += Math.sin(u * Math.PI) * f.arc;
          f.m.lookAt(p.clone().add(f.m.position.clone().sub(p).multiplyScalar(-1)));
          f.m.position.copy(p);
          if (u >= 1) { A.flying.splice(i, 1); ccsDartLand(A, f); }
        }
        A.status.textContent = "🎟 " + A.tickets + " ใบ · 🎯 เหลือ " + A.darts + " ดอก · ลม " + (A.wind ? (A.wind > 0 ? "→" : "←") + Math.abs(A.wind) : "สงบ");
        if (!A.done && A.darts <= 0 && !A.flying.length) ccsDartEnd(A);
      },
    });
  }
  function ccsArcMakeDart(A) {
    const g = new J();
    const s = ccsArcMesh(g, A.dartGeo.shaft, A.dartMat.shaft); s.rotation.x = Math.PI / 2;
    const t = ccsArcMesh(g, A.dartGeo.tip, A.dartMat.tip, 0, 0, .21); t.rotation.x = Math.PI / 2;
    for (let k = 0; k < 3; k++) { const f = ccsArcMesh(g, A.dartGeo.fin, A.dartMat.fin, 0, 0, -.15); f.rotation.set(Math.PI / 2, 0, k * Math.PI / 3); f.position.z = -.14; }
    return g;
  }
  function ccsDartThrow(A) {
    if (A.darts <= 0) return;
    A.darts--;
    const cam = A.cam, ray = ccsArcRay.r ??= new Ls(), to = new H();
    ray.setFromCamera({ x: A.cur.x + A.sx, y: A.cur.y + A.sy }, cam);
    ray.ray.intersectPlane(ccsDartThrow.pl ??= new xo(new H(0, 0, 1), -.4), to);
    const weak = 1 - A.power;
    to.y -= weak * weak * 1.15 + weak * .15;
    to.x += A.wind * .085;
    const m = ccsArcMakeDart(A); A.scene.add(m);
    const from = A.hand.position.clone();
    m.position.copy(from);
    A.flying.push({ m, from, to, t: 0, dur: .3 + weak * .08, arc: .18 + weak * .2 });
    ke("pop");
  }
  function ccsDartLand(A, f) {
    let hit = null;
    for (const b of A.balloons) {
      if (!b.alive) continue;
      const dx = (f.to.x - b.x) / (.27 * b.scale), dy = (f.to.y - b.y) / (.32 * b.scale);
      if (dx * dx + dy * dy < 1) { hit = b; break; }
    }
    if (hit) {
      hit.alive = !1; hit.g.visible = !1;
      ccsArcBurst(A, hit.g.position, hit.c, 16, 2.6, .8, .07, 3);
      if (hit.type === "black") { A.tickets = Math.max(0, A.tickets - 2); A.combo = 0; ke("nope"); De("💥 ลูกโป่งดำ! หักตั๋ว 2 ใบ", 1400); }
      else {
        const add = hit.value + (A.combo ? 1 : 0); A.tickets += add; A.combo++;
        ke(hit.type === "gold" ? "coin" : "pop");
        De((hit.type === "gold" ? "✨ ลูกทอง! " : "💥 แตก! ") + "+" + add + " ใบ" + (A.combo > 1 ? " · คอมโบ " + A.combo : ""), 1100);
      }
      A.scene.remove(f.m);
    } else {
      A.combo = 0;
      f.m.position.copy(f.to); f.m.position.z = .36;
      if (f.to.y < .2 || Math.abs(f.to.x) > 3.2 || f.to.y > 3.75) { f.m.visible = !1; De("พลาดเป้า…", 900); }
      else ke("dig");
    }
  }
  function ccsDartEnd(A) {
    const left = A.balloons.filter((b) => b.alive && b.type !== "black").length;
    const all = left === 0;
    if (all) A.tickets += 3;
    const lkT = A.tickets && Math.random() < .08 * ccsPw7("luck") ? 2 : 0; A.tickets += lkT;
    z.marketTickets = (z.marketTickets ?? 0) + A.tickets; harborCommit();
    ccsArcFinish(A, A.tickets >= 8 ? "🎉 มือแม่นสุด ๆ!" : A.tickets ? "เก่งมาก!" : "เกือบแล้ว!", [
      "ได้ตั๋ว <em>" + A.tickets + "</em> ใบ" + (all ? " (แตกเกลี้ยงโบนัส +3)" : "") + (lkT ? " · 🍀 โชคดี ตั๋วแถม +2" : ""),
      "มีตั๋วรวม " + z.marketTickets + " ใบ · แลกของรางวัลได้ที่ซุ้ม"], z.money >= 5 ? ["เล่นอีกรอบ 5💰", () => harborPlay(!0)] : null);
  }

  // ---------- 🐟 ตักปลา ----------
  const CCS_SCOOP_FISH = [
    { k: "kohaku", n: "ปลาคาร์ปโคฮากุ", v: 1, w: 10, sp: .55, size: 1, body: 0xfff6ea, spot: 0xf2462a },
    { k: "gold", n: "ปลาทองส้ม", v: 1, w: 10, sp: .6, size: .9, body: 0xff8a1f, spot: 0xffb23f },
    { k: "demekin", n: "ปลาเดเมกิ้นดำ", v: 3, w: 16, sp: 1.05, size: .85, body: 0x1d1a22, spot: 0x3a3340, eyes: 1 },
    { k: "giant", n: "ปลาทองยักษ์", v: 5, w: 34, sp: .4, size: 1.55, body: 0xffb100, spot: 0xff6a00 },
  ];
  function ccsScoopGame() {
    ccsArcStart({
      title: "🐟 ตักปลา", fov: 46, aimSpeed: 1,
      help: "[[aim]] เลื่อนสวิง · กด [[hold]] ค้าง จุ่มลงน้ำ · <b>ปล่อย</b> ยกขึ้นตอนปลาอยู่กลางสวิง · กระดาษเปื่อยเมื่อแช่นานหรือขยับเร็ว · ปลาตัวใหญ่หนักทำกระดาษขาด!",
      init(A) {
        const sc = A.scene;
        sc.background = new ae(0x231a2e); sc.fog = new uc(0x231a2e, 6, 16);
        ccsArcLights(sc, 0xfff4e0, 0x2c2440, 1.2, 1.6, [1, 6, 3]);
        A.cam.position.set(0, 3.5, 2.9); A.cam.lookAt(0, -.25, -.15);
        // v327: อ่างพลาสติกขอบม้วน พื้นลายแม่พิมพ์ แสงใต้น้ำ 2 ชั้น ผิวน้ำมีคลื่น โต๊ะไม้
        ccsScoopTub(sc, A);
        // โต๊ะ โคม และชามรับปลา
        for (let i = 0; i < 7; i++) {
          const lan = ccsArcMesh(sc, new we(.22, 16, 12), new be({ color: i % 2 ? 0xff5a3d : 0xffb347 }), -3 + i, 2.3 + Math.sin(i) * .15, -2.6);
          lan.scale.y = 1.25;
          const l = i % 3 === 0 ? new En(0xffa060, 3, 7, 1.7) : null; if (l) { l.position.copy(lan.position); sc.add(l); }
        }
        A.bowl = ccsArcMesh(sc, new we(.42, 24, 16, 0, 6.29, .6, 2.55), new X({ color: 0xdff3ff, roughness: .05, transparent: !0, opacity: .38, side: Ke }), 2.55, -.32, 1.05);
        ccsArcMesh(sc, new gt(.34, 24), new X({ color: 0x67c4ee, transparent: !0, opacity: .55 }), 2.55, -.36, 1.05).rotation.x = -Math.PI / 2;
        // ปลา
        A.fish = [];
        const pool = [0, 0, 0, 1, 1, 1, 1, 0, 2, 2, 3, 1, 0];
        for (const [i, ti] of pool.entries()) {
          const T = CCS_SCOOP_FISH[ti], f = ccsScoopFish(T);
          const a = Math.random() * 6.28, r = Math.random() * 1.6;
          f.g.position.set(Math.cos(a) * r, -.18 - Math.random() * .25, Math.sin(a) * r);
          f.dir = Math.random() * 6.28; f.ph = Math.random() * 6; f.T = T; f.alive = !0; f.depth = f.g.position.y;
          f.sh = ccsScoopShadow(sc, T.size);
          sc.add(f.g); A.fish.push(f);
        }
        // v327: ที่ตักกระดาษแบบจริง (ขอบพลาสติก กระดาษสา ด้ามมีร่อง)
        const poi = ccsScoopPoi(sc, A);
        A.poi = poi; A.poiY = .3; A.paperHP = 100; A.caught = []; A.tickets = 0; A.dur = 45; A.prev = new H();
        poi.position.set(0, .3, 0);
        A.onDown = () => { if (!A.torn) { A.dip = !0; ke("splash"); ccsScoopRipple(A, A.poi.position.x, A.poi.position.z, 1); } };
        A.onUp = () => { if (A.dip) { A.dip = !1; ccsScoopRipple(A, A.poi.position.x, A.poi.position.z, 1.2); ccsScoopLift(A); } };
      },
      step(A, dt) {
        const t = A.t;
        ccsScoopWaterTick(A, dt);
        const target = ccsArcRay(A, ccsScoopGame.pl ??= new xo(new H(0, 1, 0), 0));
        if (target) {
          const r = Math.hypot(target.x, target.z), max = 1.92;
          if (r > max) target.multiplyScalar(max / r);
          A.poi.position.x += (target.x - A.poi.position.x) * Math.min(1, dt * 14);
          A.poi.position.z += (target.z - A.poi.position.z) * Math.min(1, dt * 14);
        }
        const wantY = A.dip ? -.24 : .3;
        A.poiY += (wantY - A.poiY) * Math.min(1, dt * (A.dip ? 9 : 7));
        A.poi.position.y = A.poiY;
        A.poi.rotation.z = Math.sin(t * 2) * .03;
        const speed = A.prev.distanceTo(A.poi.position) / Math.max(dt, 1e-3);
        A.prev.copy(A.poi.position);
        const under = A.poiY < -.05;
        if (under && !A.torn && !A.done) {
          A.paperHP -= (1 - .05 * ccsPw7("dig")) * dt * (7 + Math.max(0, speed - .8) * 16);
          if (A.paperHP <= 0) ccsScoopTear(A);
          if (speed > 1.2 && Math.random() < dt * 6) ccsScoopRipple(A, A.poi.position.x, A.poi.position.z, .6);
        }
        ccsScoopPaperTick(A, dt, under);
        for (const f of A.fish) {
          if (!f.alive) { if (f.fly) ccsScoopFly(A, f, dt); ccsScoopShadowTick(f); continue; }
          const p = f.g.position, d = Math.hypot(p.x - A.poi.position.x, p.z - A.poi.position.z);
          let want = f.dir + Math.sin(t * .7 + f.ph) * .6;
          let sp = f.T.sp * (.6 + .4 * Math.sin(t * 1.3 + f.ph));
          if (under && d < .9) { want = Math.atan2(p.z - A.poi.position.z, p.x - A.poi.position.x); sp *= 2.2 + (f.T.k === "demekin" ? 1 : 0); }
          const r = Math.hypot(p.x, p.z);
          if (r > 1.75) want = Math.atan2(-p.z, -p.x) + Math.sin(f.ph) * .5;
          let diff = ((want - f.dir + Math.PI) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2) - Math.PI;
          const turn = diff * Math.min(1, dt * 2.4);
          f.dir += turn;
          p.x += Math.cos(f.dir) * sp * dt; p.z += Math.sin(f.dir) * sp * dt;
          p.y = f.depth + Math.sin(t * 1.1 + f.ph) * .05;
          ccsScoopSwim(f, dt, sp, turn / Math.max(dt, 1e-3) * .1);
          ccsScoopShadowTick(f);
        }
        const left = Math.max(0, A.dur - A.t);
        A.status.textContent = "🎟 " + A.tickets + " ใบ · 🐟 " + A.caught.length + " ตัว · 📄 " + Math.max(0, Math.round(A.paperHP)) + "% · ⏱ " + Math.ceil(left);
        A.bar.style.display = "block"; A.bar.classList.add("hp");
        A.bar.firstChild.style.height = Math.max(0, A.paperHP) + "%";
        A.bar.firstChild.style.background = A.paperHP > 55 ? "#36c25a" : A.paperHP > 25 ? "#ffc53d" : "#ff5b4b";
        A.aim.style.display = "none";
        if (!A.done && (left <= 0 || A.torn && !A.fish.some((f) => f.fly))) ccsScoopEnd(A);
      },
    });
  }
  function ccsScoopFish(T) {   // v327: ใช้ปลาสมจริงชุดเดียวกับตู้กระจก (59g)
    return ccsScoopFishV3(T);
  }
  function ccsScoopLift(A) {
    if (A.torn || A.done) return;
    const c = A.poi.position, got = [];
    for (const f of A.fish) {
      if (!f.alive) continue;
      const d = Math.hypot(f.g.position.x - c.x, f.g.position.z - c.z);
      if (d < .25 && got.length < 2) got.push([f, d]);
    }
    if (!got.length) return;
    for (const [f, d] of got) {
      if (d > .17 && Math.random() < .45 * (1 - .07 * ccsPw7("luck"))) { De("หลุดขอบสวิง! " + f.T.n + " ดิ้นหนีไปแล้ว", 1200); ke("splash"); f.dir += Math.PI; continue; }
      A.paperHP -= f.T.w;
      if (A.paperHP <= 0) { ccsScoopTear(A); De("ฉีกขาด! " + f.T.n + " หนักเกินไป", 1500); return; }
      f.alive = !1; f.fly = { t: 0, from: f.g.position.clone() };
      A.caught.push(f); A.tickets += f.T.v;
      ke("catch");
      ccsArcBurst(A, c.clone().setY(.02), 0xbfe9ff, 10, 1.4, .5, .04, 4);
      De("🐟 ได้" + f.T.n + " +" + f.T.v + " ใบ", 1100);
    }
  }
  function ccsScoopFly(A, f, dt) {
    const fl = f.fly; fl.t += dt;
    const u = Math.min(1, fl.t / .7), to = new H(2.55 + (A.caught.indexOf(f) % 3 - 1) * .12, -.34, 1.05);
    const p = fl.from.clone().lerp(to, u); p.y += Math.sin(u * Math.PI) * .9;
    f.g.position.copy(p); f.g.rotation.z = u * 6; f.tail.rotation.y = Math.sin(fl.t * 30) * .6;
    if (f.wag) { f.wag.value += dt * 34; f.amp.value = .16 * (1 - u * .6); }   // v327: ปลาดิ้นตัวงอระหว่างถูกตักขึ้น
    if (u >= 1) { f.fly = null; f.g.rotation.z = 0; f.g.scale.setScalar(.55); }
  }
  function ccsScoopTear(A) {
    if (A.torn) return;
    A.torn = !0; A.paperHP = 0; A.dip = !1;
    A.hole.visible = !0; ccsScoopTornLook(A);
    ke("nope");
  }
  function ccsScoopEnd(A) {
    if (fairOn("hat") && A.caught.length) A.tickets++; const lkT = A.caught.length && Math.random() < .08 * ccsPw7("luck") ? 2 : 0; A.tickets += lkT;
    z.marketTickets = (z.marketTickets ?? 0) + A.tickets; harborCommit();
    const names = {};
    for (const f of A.caught) names[f.T.n] = (names[f.T.n] ?? 0) + 1;
    ccsArcFinish(A, A.torn ? "📄 กระดาษขาดแล้ว!" : "⏱ หมดเวลา!", [
      A.caught.length ? Object.entries(names).map(([n, c]) => n + " ×" + c).join(" · ") : "ยังไม่ได้ปลาเลย ลองจุ่มให้สั้นลงนะ",
      "ได้ตั๋ว <em>" + A.tickets + "</em> ใบ" + (fairOn("hat") && A.caught.length ? " (หมวกปลาทอง +1)" : "") + (lkT ? " (🍀 โชคดี +2)" : "") + " · รวม " + z.marketTickets + " ใบ"],
      z.money >= 5 ? ["เล่นอีกรอบ 5💰", () => harborPlay(!1)] : null);
  }

  // 🗼 นำเรือเข้าฝั่ง: ย้ายไปไฟล์ 59i (v351 ทำใหม่)
