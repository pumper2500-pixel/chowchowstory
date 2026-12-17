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
    qs?.();
    const wrap = document.createElement("div");
    wrap.id = "miniGame"; wrap.className = "arc3d";
    wrap.innerHTML = '<div class="mgTop"><b class="mgT"></b><span class="mgS"></span><button class="mgX" aria-label="ออก">✕</button></div><div class="arcAim"></div><div class="arcBar"><i></i></div><div class="mgHelp"></div>';
    document.body.appendChild(wrap);
    document.body.classList.add("minigame");
    const scene = new pc(), cam = new Tn(cfg.fov ?? 50, 1, .05, 400);
    const A = { cfg, wrap, scene, cam, t: 0, done: !1, cur: { x: 0, y: 0 }, down: !1, keys: new Set(), padPrev: {}, last: performance.now(), fx: [],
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
      if (A.done) { if (k === " " || k === "enter") A.endBtn?.click(); return; }
      if (!A.keys.has(k) && (k === " " || k === "enter") && !A.down) { A.down = !0; A.onDown?.(); }
      A.keys.add(k);
    };
    addEventListener("keydown", A.onK, !0); addEventListener("keyup", A.onK, !0);
    wrap.querySelector(".mgX").addEventListener("click", () => ccsArcEnd(!A.done));
    cfg.init(A);
    if (cfg.help) {
      wrap.querySelector(".mgHelp").innerHTML = '<div class="mgTip">' + cfg.help + '</div>';
      setTimeout(() => wrap.querySelector(".mgTip")?.classList.add("fade"), 5200);
    }
    ke("pop");
    return A;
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
      if (st.B && !A.padPrev.B) return void ccsArcEnd(!A.done);
      if (st.A && !A.padPrev.A) { if (A.done) A.endBtn?.click(); else if (!A.down) { A.down = !0; A.onDown?.(); } }
      if (!st.A && A.padPrev.A && A.down && !A.done) { A.down = !1; A.onUp?.(); }
      A.padPrev = st;
    }
    if (mx || my) {
      A.usePtr = !1;
      const sp = (A.cfg.aimSpeed ?? 1.1) * dt;
      A.cur.x = Math.max(-.97, Math.min(.97, A.cur.x + mx * sp));
      A.cur.y = Math.max(-.95, Math.min(.9, A.cur.y + my * sp));
    }
  }
  // วาดเฟรมเกมแทนโลก (เรียกจาก cityDraw)
  function ccsArcFrame() {
    const A = ccsArc;
    if (!A) return !1;
    const now = performance.now(), dt = Math.min(.05, (now - A.last) / 1e3);
    A.last = now;
    ccsArcPad(A, dt);
    if (!A.done) A.t += dt;
    A.cfg.step(A, dt);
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
    dn.setRenderTarget(null);
    dn.render(A.scene, A.cam);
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
    A.wrap.querySelector(".mgHelp").innerHTML = '<div class="mgEnd"><b>' + title + '</b>' + lines.map((l) => '<p>' + l + '</p>').join("") +
      '<div class="arcBtns">' + (again ? '<button class="mgOk arcAgain">' + again[0] + '</button>' : '') + '<button class="mgOk arcQuit">ออก</button></div><small class="arcPad">Ⓐ ' + (again ? again[0] : "ออก") + ' · Ⓑ ออก</small></div>';
    const q = A.wrap.querySelector(".arcQuit"), ag = A.wrap.querySelector(".arcAgain");
    q.onclick = () => ccsArcEnd();
    if (ag) ag.onclick = () => { ccsArcEnd(); again[1](); };
    A.endBtn = ag ?? q;
  }
  function ccsArcEnd(quit) {
    const A = ccsArc;
    if (!A) return;
    ccsArc = null;
    removeEventListener("keydown", A.onK, !0); removeEventListener("keyup", A.onK, !0);
    A.wrap.remove(); document.body.classList.remove("minigame");
    A.cfg.cleanup?.(A);
    A.scene.traverse((o) => {
      o.geometry?.dispose?.();
      for (const m of [].concat(o.material ?? [])) { m.map?.dispose?.(); m.dispose?.(); }
    });
    quit && !A.done && De("ออกจากเกมแล้ว", 1500);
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
      help: "เล็งแล้ว <b>กดค้าง</b> ให้แถบแรงขึ้น · ปล่อยตอนแรงเต็มลูกดอกไม่ตก · มือสั่นเล็กน้อย · ลมพัด " + (wind ? (wind > 0 ? "→ " : "← ") + Math.abs(wind) : "สงบ") + " · ลูกทอง 3 ใบ · ลูกดำหักตั๋ว!",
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
        const sway = .022 + (A.charging ? .012 * A.power : 0);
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
    if (fairOn("hat") && A.tickets && Math.random() < 0) A.tickets++;
    z.marketTickets = (z.marketTickets ?? 0) + A.tickets; harborCommit();
    ccsArcFinish(A, A.tickets >= 8 ? "🎉 มือแม่นสุด ๆ!" : A.tickets ? "เก่งมาก!" : "เกือบแล้ว!", [
      "ได้ตั๋ว <em>" + A.tickets + "</em> ใบ" + (all ? " (แตกเกลี้ยงโบนัส +3)" : ""),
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
      help: "เลื่อนสวิง · <b>กดค้าง</b> จุ่มลงน้ำ · <b>ปล่อย</b> ยกขึ้นตอนปลาอยู่กลางสวิง · กระดาษเปื่อยเมื่อแช่นานหรือขยับเร็ว · ปลาตัวใหญ่หนักทำกระดาษขาด!",
      init(A) {
        const sc = A.scene;
        sc.background = new ae(0x231a2e); sc.fog = new uc(0x231a2e, 6, 16);
        ccsArcLights(sc, 0xfff4e0, 0x2c2440, 1.2, 1.6, [1, 6, 3]);
        A.cam.position.set(0, 3.5, 2.9); A.cam.lookAt(0, -.25, -.15);
        // อ่างพลาสติก
        const blue = ccsArcMat(0x2f7fd6, .45);
        const tub = ccsArcMesh(sc, new re(2.25, 2.05, .75, 64, 1, !0), new X({ color: 0x2f7fd6, roughness: .45, side: Ke }), 0, -.28, 0);
        ccsArcMesh(sc, new vt(2.25, .07, 10, 64), blue, 0, .1, 0).rotation.x = Math.PI / 2;
        const bottom = ccsArcTex(512, 512, (g, w, h) => {
          g.fillStyle = "#3f8fcf"; g.fillRect(0, 0, w, h);
          for (let i = 0; i < 420; i++) {
            const r = 4 + Math.random() * 10; g.fillStyle = ["#7fa7c2", "#d9d2c2", "#a69c8c", "#5b7d99"][i % 4];
            g.beginPath(); g.ellipse(Math.random() * w, Math.random() * h, r, r * .7, Math.random() * 3, 0, 7); g.fill();
          }
        });
        A.bottom = ccsArcMesh(sc, new gt(2.08, 64), new X({ map: bottom, roughness: .9 }), 0, -.56, 0); A.bottom.rotation.x = -Math.PI / 2;
        A.caust = ccsArcTex(256, 256, (g, w, h) => {
          g.clearRect(0, 0, w, h); g.strokeStyle = "rgba(255,255,255,.55)"; g.lineWidth = 3;
          for (let i = 0; i < 26; i++) { g.beginPath(); g.ellipse(Math.random() * w, Math.random() * h, 14 + Math.random() * 30, 10 + Math.random() * 22, Math.random() * 3, 0, 7); g.stroke(); }
        });
        A.caust.wrapS = A.caust.wrapT = 1000; A.caust.repeat.set(3, 3);
        const cm = ccsArcMesh(sc, new gt(2.08, 64), new be({ map: A.caust, transparent: !0, opacity: .16, blending: $i, depthWrite: !1 }), 0, -.545, 0);
        cm.rotation.x = -Math.PI / 2;
        A.water = ccsArcMesh(sc, new gt(2.2, 64), new X({ color: 0x67c4ee, roughness: .06, metalness: .15, transparent: !0, opacity: .32, depthWrite: !1 }), 0, 0, 0);
        A.water.rotation.x = -Math.PI / 2;
        // โต๊ะ โคม และชามรับปลา
        ccsArcMesh(sc, new ee(7, .2, 5), ccsArcMat(0x6b4026, .8), 0, -.72, 0);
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
          sc.add(f.g); A.fish.push(f);
        }
        // สวิงกระดาษ
        const poi = new J(); sc.add(poi);
        ccsArcMesh(poi, new vt(.28, .025, 8, 40), ccsArcMat(0xff6fa3, .4)).rotation.x = Math.PI / 2;
        const handle = ccsArcMesh(poi, new ee(.06, .03, .55), ccsArcMat(0xff6fa3, .4), 0, .03, .55); handle.rotation.x = -.35;
        A.paperMat = new X({ color: 0xffffff, roughness: .9, transparent: !0, opacity: .9, side: Ke });
        A.paper = ccsArcMesh(poi, new gt(.27, 40), A.paperMat); A.paper.rotation.x = -Math.PI / 2;
        A.hole = ccsArcMesh(poi, new gt(.14, 24), new be({ color: 0x67c4ee, transparent: !0, opacity: .9 }), 0, .003, 0); A.hole.rotation.x = -Math.PI / 2; A.hole.visible = !1;
        A.poi = poi; A.poiY = .3; A.paperHP = 100; A.caught = []; A.tickets = 0; A.dur = 45; A.prev = new H();
        poi.position.set(0, .3, 0);
        A.onDown = () => { if (!A.torn) { A.dip = !0; ke("splash"); } };
        A.onUp = () => { if (A.dip) { A.dip = !1; ccsScoopLift(A); } };
      },
      step(A, dt) {
        const t = A.t;
        A.caust.offset.set(t * .03, t * .02);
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
          A.paperHP -= dt * (7 + Math.max(0, speed - .8) * 16);
          A.paperMat.color.setRGB(.92, .95, .97); A.paperMat.opacity = .55 + A.paperHP / 100 * .3;
          if (A.paperHP <= 0) ccsScoopTear(A);
        }
        for (const f of A.fish) {
          if (!f.alive) { if (f.fly) ccsScoopFly(A, f, dt); continue; }
          const p = f.g.position, d = Math.hypot(p.x - A.poi.position.x, p.z - A.poi.position.z);
          let want = f.dir + Math.sin(t * .7 + f.ph) * .6;
          let sp = f.T.sp * (.6 + .4 * Math.sin(t * 1.3 + f.ph));
          if (under && d < .9) { want = Math.atan2(p.z - A.poi.position.z, p.x - A.poi.position.x); sp *= 2.2 + (f.T.k === "demekin" ? 1 : 0); }
          const r = Math.hypot(p.x, p.z);
          if (r > 1.75) want = Math.atan2(-p.z, -p.x) + Math.sin(f.ph) * .5;
          let diff = ((want - f.dir + Math.PI) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2) - Math.PI;
          f.dir += diff * Math.min(1, dt * 2.4);
          p.x += Math.cos(f.dir) * sp * dt; p.z += Math.sin(f.dir) * sp * dt;
          p.y = f.depth + Math.sin(t * 1.1 + f.ph) * .05;
          f.g.rotation.y = -f.dir;
          f.tail.rotation.y = Math.sin(t * (8 + sp * 6) + f.ph) * .55;
          f.g.rotation.z = Math.sin(t * 3 + f.ph) * .05;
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
  function ccsScoopFish(T) {
    const g = new J(), s = T.size, body = ccsArcMat(T.body, .35, { emissive: T.body, emissiveIntensity: .08 }), spot = ccsArcMat(T.spot, .4);
    const b = ccsArcMesh(g, new we(.1, 18, 12), body); b.scale.set(1.5 * s, .62 * s, .72 * s);
    for (const [x, zz, r] of [[.04, .02, .05], [-.05, -.02, .045]]) { const m = ccsArcMesh(g, new we(r * s, 10, 8), spot, x * s, .04 * s, zz * s); m.scale.y = .5; }
    const tail = new J(); tail.position.x = -.14 * s; g.add(tail);
    const fin = new gt(.15 * s, 14, Math.PI - .75, 1.5), finMat = ccsArcMat(T.spot, .5, { side: Ke, transparent: !0, opacity: .8 });
    for (const e of [-1, 1]) { const m = ccsArcMesh(tail, fin, finMat, .02 * s, e * .012 * s, 0); m.rotation.set(-Math.PI / 2 + e * .25, 0, 0); }
    for (const e of [-1, 1]) { const m = ccsArcMesh(g, new gt(.06 * s, 10, -1, 1.4), finMat, 0, -.01, e * .06 * s); m.rotation.set(-Math.PI / 2, 0, e > 0 ? -2.4 : 2.4 - Math.PI); }
    for (const e of [-1, 1]) {
      const eye = ccsArcMesh(g, new we((T.eyes ? .028 : .016) * s, 10, 8), ccsArcMat(T.eyes ? 0x111111 : 0x0d0d0d, .2), .12 * s, .025 * s, e * (T.eyes ? .07 : .055) * s);
      if (T.eyes) eye.scale.set(.8, 1, 1);
    }
    return { g, tail };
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
      if (d > .17 && Math.random() < .45) { De("หลุดขอบสวิง! " + f.T.n + " ดิ้นหนีไปแล้ว", 1200); ke("splash"); f.dir += Math.PI; continue; }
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
    if (u >= 1) { f.fly = null; f.g.rotation.z = 0; f.g.scale.setScalar(.55); }
  }
  function ccsScoopTear(A) {
    if (A.torn) return;
    A.torn = !0; A.paperHP = 0; A.dip = !1;
    A.hole.visible = !0; A.paperMat.opacity = .5;
    ke("nope");
  }
  function ccsScoopEnd(A) {
    if (fairOn("hat") && A.caught.length) A.tickets++;
    z.marketTickets = (z.marketTickets ?? 0) + A.tickets; harborCommit();
    const names = {};
    for (const f of A.caught) names[f.T.n] = (names[f.T.n] ?? 0) + 1;
    ccsArcFinish(A, A.torn ? "📄 กระดาษขาดแล้ว!" : "⏱ หมดเวลา!", [
      A.caught.length ? Object.entries(names).map(([n, c]) => n + " ×" + c).join(" · ") : "ยังไม่ได้ปลาเลย ลองจุ่มให้สั้นลงนะ",
      "ได้ตั๋ว <em>" + A.tickets + "</em> ใบ" + (fairOn("hat") && A.caught.length ? " (หมวกปลาทอง +1)" : "") + " · รวม " + z.marketTickets + " ใบ"],
      z.money >= 5 ? ["เล่นอีกรอบ 5💰", () => harborPlay(!1)] : null);
  }

  // ---------- 🗼 นำเรือเข้าฝั่ง (ประภาคาร) ----------
  function ccsBeaconGame(onWin) {
    ccsArcStart({
      title: "🗼 นำเรือเข้าฝั่ง", fov: 55, aimSpeed: .75,
      help: "เรือมองเห็นทางแค่ในแสงไฟ · เลื่อนลำแสงให้เรือแล่นตาม พาหลบโขดหินเข้าท่าระหว่างทุ่น 🔴🟢 · <b>กดค้าง</b> ไฟแรงสูงช่วยดึงเรือเร็วขึ้น · พลาด 3 ลำเกมจบ",
      init(A) {
        const sc = A.scene;
        sc.background = new ae(0x08111f); sc.fog = new cu(0x0a1426, .012);
        sc.add(new Tc(0x5d79a8, 0x070b14, .55));
        const moon = new hr(0xb8cbff, .55); moon.position.set(-40, 50, -80); sc.add(moon);
        A.cam.position.set(0, 25, 22); A.cam.lookAt(0, 0, -26);
        // ทะเล
        const seaGeo = new Te(240, 200, 96, 80); seaGeo.rotateX(-Math.PI / 2); seaGeo.translate(0, 0, -60);
        A.sea = ccsArcMesh(sc, seaGeo, new X({ color: 0x123a63, roughness: .45, metalness: .1 }));
        A.seaBase = seaGeo.attributes.position.array.slice();
        // ดวงจันทร์ ดาว
        ccsArcMesh(sc, new we(5, 24, 16), new be({ color: 0xf4f0dc, fog: !1 }), -60, 55, -150);
        const starPos = [];
        for (let i = 0; i < 500; i++) starPos.push((Math.random() - .5) * 400, 20 + Math.random() * 120, -150 - Math.random() * 40);
        const sg = new qe(); sg.setAttribute("position", new Je(new Float32Array(starPos), 3));
        sc.add(new bs(sg, new ls({ color: 0xffffff, size: .7, fog: !1 })));
        // ท่าเรือและทุ่น
        const stone = ccsArcMat(0x56606b, .9);
        for (const s of [-1, 1]) {
          ccsArcMesh(sc, new ee(14, 1.4, 2.2), stone, s * 9.6, .2, 3);
          const buoy = ccsArcMesh(sc, new re(.45, .6, 1.4, 12), ccsArcMat(s < 0 ? 0xd8312d : 0x27a04a, .5), s * 2.7, .5, 1.6);
          const lamp = ccsArcMesh(sc, new we(.32, 12, 8), new be({ color: s < 0 ? 0xff4a3d : 0x3dff7a }), s * 2.7, 1.45, 1.6);
          const l = new En(s < 0 ? 0xff4a3d : 0x3dff7a, 6, 10, 1.6); l.position.copy(lamp.position); sc.add(l);
          A[s < 0 ? "lampL" : "lampR"] = lamp;
        }
        ccsArcMesh(sc, new ee(30, 1.2, 8), ccsArcMat(0x6e5a44, .9), 0, .1, 9);
        // โขดหิน
        A.rocks = [];
        const rockGeo = new we(1, 7, 5), rockMat = ccsArcMat(0x2c3038, .95, { flatShading: !0 }), foamMat = new be({ color: 0xdff4ff, transparent: !0, opacity: .35, depthWrite: !1 });
        const lanes = [[-16, -14], [12, -18], [-4, -26], [20, -34], [-22, -38], [4, -46], [-12, -56], [16, -60], [-30, -64], [30, -50], [0, -70], [-6, -12], [8, -32]];
        for (const [rx, rz] of lanes) {
          const n = 2 + Math.floor(Math.random() * 3), cl = { x: rx + (Math.random() - .5) * 4, z: rz + (Math.random() - .5) * 4, r: 1.6 + n * .55 };
          for (let k = 0; k < n; k++) {
            const m = ccsArcMesh(sc, rockGeo, rockMat, cl.x + (Math.random() - .5) * cl.r, -.3, cl.z + (Math.random() - .5) * cl.r);
            m.scale.set(.8 + Math.random() * 1.1, .7 + Math.random() * 1.3, .8 + Math.random());
            m.rotation.y = Math.random() * 6;
          }
          const foam = ccsArcMesh(sc, new vt(cl.r, .18, 6, 28), foamMat, cl.x, .05, cl.z); foam.rotation.x = Math.PI / 2;
          cl.foam = foam; A.rocks.push(cl);
        }
        // ลำแสงประภาคาร
        A.lampPos = new H(0, 24.6, 17.5);
        A.spot = new wc(0xfff2c4, 900, 140, .16, .45, 1.2); A.spot.position.copy(A.lampPos); sc.add(A.spot); sc.add(A.spot.target);
        A.cone = ccsArcMesh(sc, new yt(1, 1, 32, 1, !0), new be({ color: 0xfff0b8, transparent: !0, opacity: .09, blending: $i, depthWrite: !1, side: Ke, fog: !1 }));
        A.cone.geometry.translate(0, -.5, 0); A.cone.geometry.rotateX(-Math.PI / 2);
        A.pool = ccsArcMesh(sc, new gt(1, 40), new be({ color: 0xfff2c0, transparent: !0, opacity: .22, blending: $i, depthWrite: !1 }), 0, .12, -20);
        A.pool.rotation.x = -Math.PI / 2;
        A.aimPt = new H(0, 0, -20);
        A.ships = []; A.saved = 0; A.lives = 3; A.spawnT = 1; A.lost = 0;
        A.cur.y = -.1;
        A.onDown = () => { A.boost = !0; };
        A.onUp = () => { A.boost = !1; };
      },
      step(A, dt) {
        const t = A.t, level = Math.min(1, A.t / 150);
        // คลื่น
        const pos = A.sea.geometry.attributes.position, base = A.seaBase, amp = .32 + level * .35;
        for (let i = 0; i < pos.count; i++) {
          const x = base[i * 3], zz = base[i * 3 + 2];
          pos.setY(i, Math.sin(x * .09 + t * .9) * amp + Math.sin(zz * .13 - t * 1.25 + x * .03) * amp * .8 + Math.sin((x + zz) * .31 + t * 2.1) * .08);
        }
        pos.needsUpdate = !0; A.sea.geometry.computeVertexNormals();
        A.scene.fog.density = .011 + level * .016 + Math.max(0, Math.sin(t * .08)) * .006;
        // เล็งลำแสง
        const p = ccsArcRay(A, ccsBeaconGame.pl ??= new xo(new H(0, 1, 0), 0));
        if (p) {
          p.x = Math.max(-48, Math.min(48, p.x)); p.z = Math.max(-92, Math.min(4, p.z));
          A.aimPt.lerp(p, Math.min(1, dt * 6));
        }
        const beamR = A.boost ? 4.2 : 6.5;
        A.spot.target.position.copy(A.aimPt); A.spot.angle = Math.atan(beamR / A.lampPos.distanceTo(A.aimPt)) * 1.25;
        A.spot.intensity = A.boost ? 1500 : 900;
        const dir = A.aimPt.clone().sub(A.lampPos), len = dir.length();
        A.cone.position.copy(A.lampPos); A.cone.lookAt(A.aimPt);
        A.cone.scale.set(beamR, beamR, len);
        A.cone.material.opacity = A.boost ? .14 : .09;
        A.pool.position.set(A.aimPt.x, .35, A.aimPt.z); A.pool.scale.setScalar(beamR);
        A.pool.material.opacity = (A.boost ? .3 : .2) + Math.sin(t * 6) * .02;
        A.lampL.material.color.setHex(Math.sin(t * 3) > 0 ? 0xff4a3d : 0x5a1410);
        A.lampR.material.color.setHex(Math.sin(t * 3 + 1.5) > 0 ? 0x3dff7a : 0x0f4a22);
        for (const r of A.rocks) {
          const lit = Math.hypot(r.x - A.aimPt.x, r.z - A.aimPt.z) < beamR + r.r;
          r.foam.material.opacity = .12 + (lit ? .3 : 0) + Math.sin(t * 2 + r.x) * .05;
        }
        // เรือ
        if (!A.done && (A.spawnT -= dt) <= 0 && A.ships.length < 2 + Math.floor(level * 3)) {
          A.spawnT = 11 - level * 6 + Math.random() * 3;
          A.ships.push(ccsBeaconShip(A, level));
        }
        for (let i = A.ships.length - 1; i >= 0; i--) {
          const s = A.ships[i], g = s.g;
          if (s.sink != null) {
            s.sink += dt; g.position.y -= dt * .9; g.rotation.z += dt * .5;
            if (s.sink > 2.5) { A.scene.remove(g); A.ships.splice(i, 1); }
            continue;
          }
          if (s.dock != null) {
            s.dock += dt; g.position.z += dt * 2; g.traverse((o) => o.material && (o.material.transparent = !0, o.material.opacity = Math.max(0, 1 - s.dock / 1.5)));
            if (s.dock > 1.5) { A.scene.remove(g); A.ships.splice(i, 1); }
            continue;
          }
          const d = Math.hypot(g.position.x - A.aimPt.x, g.position.z - A.aimPt.z);
          s.lit = d < beamR;
          if (s.lit) {
            const want = Math.atan2(A.aimPt.x - g.position.x, A.aimPt.z - g.position.z);
            let diff = ((want - s.yaw + Math.PI) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2) - Math.PI;
            if (d > 1.2) s.yaw += diff * Math.min(1, dt * (A.boost ? 2.2 : 1.3));
          } else s.yaw += Math.sin(t * .4 + s.ph) * dt * .08;
          const sp = s.speed * (s.lit && A.boost ? 1.45 : 1);
          g.position.x += Math.sin(s.yaw) * sp * dt; g.position.z += Math.cos(s.yaw) * sp * dt;
          g.position.y = Math.sin(g.position.x * .09 + t * .9) * amp + Math.sin(g.position.z * .13 - t * 1.25 + g.position.x * .03) * amp * .8 + .1;
          g.rotation.y = s.yaw; g.rotation.z = Math.sin(t * 1.7 + s.ph) * .06; g.rotation.x = Math.sin(t * 1.3 + s.ph) * .05;
          s.light.material.color.setHex(s.lit ? 0xfff3b0 : 0xffb347);
          s.halo.visible = s.lit;
          const x = g.position.x, zz = g.position.z;
          let crash = A.rocks.find((r) => Math.hypot(r.x - x, r.z - zz) < r.r * .85);
          if (!crash && zz > 1.2 && zz < 4.4 && Math.abs(x) > 2.1 && Math.abs(x) < 16.8) crash = !0;
          if (crash) {
            s.sink = 0; A.lives--; ke("nope"); ccsArcBurst(A, g.position.clone().setY(.6), 0xe6f6ff, 26, 5, 1.2, .25, 7);
            De("💥 เรือชนหิน! เหลือ " + Math.max(0, A.lives) + " ❤️", 1500);
            continue;
          }
          if (zz > 1.2 && Math.abs(x) <= 2.1) { s.dock = 0; A.saved++; ke("coin"); De("⚓ เรือเข้าท่าแล้ว! " + A.saved + " ลำ", 1200); continue; }
          if (Math.abs(x) > 60 || zz > 12 || zz < -110) { A.scene.remove(g); A.ships.splice(i, 1); A.lives--; ke("nope"); De("🌫️ เรือหลงทางในความมืด เหลือ " + Math.max(0, A.lives) + " ❤️", 1500); }
        }
        A.aim.style.display = "none";
        A.status.textContent = "⚓ " + A.saved + " ลำ · " + "❤️".repeat(Math.max(0, A.lives)) + "🖤".repeat(Math.max(0, 3 - A.lives)) + " · ⏱ " + Math.floor(A.t) + " วิ";
        if (!A.done && A.lives <= 0) {
          const best = z.beaconBest ?? 0, nb = A.saved > best;
          if (nb) z.beaconBest = A.saved;
          const won = A.saved >= 5 && onWin?.(A.saved);
          _t(z);
          ccsArcFinish(A, A.saved >= 5 ? "🗼 ผู้ดูแลประภาคารตัวจริง!" : "คืนนี้ทะเลโหดมาก…", [
            "นำเรือเข้าท่า <em>" + A.saved + "</em> ลำ" + (nb ? " · 🏆 สถิติใหม่!" : " · สถิติ " + best + " ลำ"),
            won ? "ได้รางวัลวันนี้ 150💰" : A.saved >= 5 ? "วันนี้รับรางวัลไปแล้ว เล่นเอาสนุกได้" : "นำเข้าท่าให้ได้ 5 ลำเพื่อรับ 150💰 (วันละครั้ง)"],
            ["เล่นอีกรอบ", () => ccsBeaconGame(onWin)]);
        }
      },
    });
  }
  function ccsBeaconShip(A, level) {
    const g = new J(), hullC = [0xc83a2e, 0x2a5fa8, 0xe6e0cf, 0x2f7a4c][Math.floor(Math.random() * 4)];
    const hull = ccsArcMesh(g, new ee(1.4, .7, 3.6), ccsArcMat(hullC, .6), 0, .1, 0);
    const bow = ccsArcMesh(g, new yt(.99, 1.4, 4), ccsArcMat(hullC, .6), 0, .1, 2.45); bow.rotation.set(Math.PI / 2, Math.PI / 4, 0); bow.scale.set(1, 1, .5);
    ccsArcMesh(g, new ee(1, .8, 1.3), ccsArcMat(0xf4efe4, .6), 0, .85, -.5);
    ccsArcMesh(g, new re(.05, .05, 2.4, 6), ccsArcMat(0x553b28, .7), 0, 1.6, .5);
    const light = ccsArcMesh(g, new we(.3, 10, 8), new be({ color: 0xffb347, fog: !1 }), 0, 2.85, .5);
    const glow = ccsArcMesh(g, new gt(1.1, 20), new be({ color: 0xffc870, transparent: !0, opacity: .35, blending: $i, depthWrite: !1, fog: !1 }), 0, 2.85, .5);
    glow.onBeforeRender = (r, sc, cam) => glow.quaternion.copy(cam.quaternion).premultiply(g.quaternion.clone().invert());
    ccsArcMesh(g, new we(.1, 8, 6), new be({ color: 0xff3b30 }), -.72, .55, .6);
    ccsArcMesh(g, new we(.1, 8, 6), new be({ color: 0x34ff6a }), .72, .55, .6);
    const halo = ccsArcMesh(g, new gt(2.4, 24), new be({ color: 0xfff6c8, transparent: !0, opacity: .18, blending: $i, depthWrite: !1 }), 0, .02, 0);
    halo.rotation.x = -Math.PI / 2;
    const first = !A.ships.length && !A.saved && A.lives === 3 && A.t < 5;
    const x = first ? (Math.random() - .5) * 16 : (Math.random() - .5) * 80, zz = -80;
    g.position.set(x, 0, zz);
    const tx = first ? (Math.random() - .5) * 10 : (Math.random() - .5) * 70;
    const yaw = Math.atan2(tx - x, 0 - zz);
    A.scene.add(g);
    return { g, yaw, speed: 2.4 + level * 2.2 + Math.random() * .6, light, halo, ph: Math.random() * 6 };
  }
