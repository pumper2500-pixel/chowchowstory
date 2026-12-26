  // ===== v282: มินิเกมร้านถูกจัง! — 🧺 รับผักผลไม้ (รับของกินได้ หลบของห้ามกิน) · 📦 ช่วยจัดของขึ้นชั้น =====
  //   เล่นได้ทุกอุปกรณ์: คีย์บอร์ด (◀▶▲▼ / A D W S) · จอย (สติ๊ก / D-pad · Ⓑ ออก) · จอสัมผัส (ลาก / แตะ)
  var ccsMini = null,
    CCS_MINI_PAY_PER_DAY = 3,
    CCS_CATCH_GOOD = [
      ["mart_apple", "แอปเปิ้ล"], ["mart_banana", "กล้วย"], ["shop_melon", "แตงโม"], ["shop_pumpkin", "ฟักทอง"], ["nx_00", "มะเขือเทศสุก"],
      ["shop_egg", "ไข่ต้ม"], ["nx_01", "โยเกิร์ต"], ["mart_fruit", "ผลไม้รวม"], ["nx_02", "เห็ดแชมปิญอง"], ["mart_chew", "กระดูกแทะ"],
    ],
    CCS_CATCH_BAD = [
      ["bad_grape", "องุ่น", "ทำให้ไตวายได้", "🍇"], ["bad_onion", "หัวหอม", "ทำลายเม็ดเลือดแดง", "🧅"], ["bad_garlic", "กระเทียม", "ทำลายเม็ดเลือดแดง", "🧄"],
      ["bad_avocado", "อะโวคาโด", "มีสารเพอร์ซิน", "🥑"], ["bad_choco", "ช็อกโกแลต", "มีสารธีโอโบรมีน อันตรายมาก", "🍫"], ["bad_cherry", "เชอร์รี", "เมล็ดมีไซยาไนด์", "🍒"],
    ],
    CCS_SORT_SHELF = [
      { k: "veg", ic: "🥦", n: "ผักผลไม้", key: "left" },
      { k: "drink", ic: "🥤", n: "เครื่องดื่ม/นม", key: "up" },
      { k: "meat", ic: "🥩", n: "เนื้อ/อาหารทะเล", key: "right" },
      { k: "snack", ic: "🍪", n: "ขนม/ของว่าง", key: "down" },
    ],
    CCS_SORT_ITEMS = [
      ["mart_apple", "veg"], ["mart_banana", "veg"], ["mart_fruit", "veg"], ["shop_melon", "veg"], ["shop_pumpkin", "veg"], ["nx_00", "veg"], ["nx_02", "veg"],
      ["mart_water", "drink"], ["mart_milk", "drink"], ["shop_juice", "drink"], ["shop_coffee", "drink"], ["nx_01", "drink"],
      ["mart_beefpk", "meat"], ["mart_salmonpk", "meat"], ["mart_ribeye", "meat"], ["mart_sausage", "meat"], ["mart_drum", "meat"], ["mart_sashimi", "meat"], ["mart_seafood", "meat"],
      ["mart_chips", "snack"], ["mart_cookie", "snack"], ["mart_kitkat", "snack"], ["mart_icecream", "snack"], ["mart_melonpan", "snack"], ["mart_snack", "snack"], ["mart_cereal", "snack"],
    ];
  function ccsMiniImg(n) {
    let m = (ccsMiniImg.c ??= {});
    if (!m[n]) ((m[n] = new Image()), (m[n].src = ccsUiPic(n)));
    return m[n];
  }
  function ccsMiniPlays(id) {
    let d = (z.miniDay ??= {});
    d.day !== I0() && ((d.day = I0()), (d.n = {}));
    return d.n[id] ?? 0;
  }
  function ccsMiniStart(id) {
    if (ccsMini) return;
    qs?.();
    let wrap = document.createElement("div");
    wrap.id = "miniGame";
    wrap.innerHTML = `<canvas></canvas><div class="mgTop"><b class="mgT"></b><span class="mgS"></span><button class="mgX" aria-label="ออก">✕</button></div><div class="mgHelp"></div>`;
    document.body.appendChild(wrap);
    let cv = wrap.querySelector("canvas"), M = { id, wrap, cv, g: cv.getContext("2d"), t: 0, dur: id === "catch" ? 45 : 60 + 2 * ccsPw7("det"), score: 0, done: !1, keys: new Set(), padPrev: {}, last: performance.now() };
    ccsMini = M;
    document.body.classList.add("minigame");
    let fit = () => {
      let r = devicePixelRatio > 1.5 ? 1.5 : devicePixelRatio || 1;
      ((cv.width = innerWidth * r), (cv.height = innerHeight * r), (M.sc = r));
    };
    (fit(), (M.onR = fit), addEventListener("resize", fit));
    M.onK = (e) => {
      let k = e.key.toLowerCase();
      if (!["arrowleft", "arrowright", "arrowup", "arrowdown", "a", "d", "w", "s", "escape", " ", "enter"].includes(k)) return;
      (e.preventDefault(), e.stopImmediatePropagation());
      if (e.type === "keyup") return void M.keys.delete(k);
      if (k === "escape") return void ccsMiniEnd(!0);
      if (M.done) return void ((k === " " || k === "enter") && ccsMiniEnd());
      M.keys.has(k) || (M.keys.add(k), M.press?.(k));
    };
    (addEventListener("keydown", M.onK, !0), addEventListener("keyup", M.onK, !0));
    wrap.querySelector(".mgX").addEventListener("click", () => ccsMiniEnd(!M.done));
    id === "catch" ? ccsCatchInit(M) : ccsSortInit(M);
    ccsChip7(id, wrap);
    ke("pop");
    let loop = (now) => {
      if (ccsMini !== M) return;
      let dt = Math.min(0.05, (now - M.last) / 1e3);
      M.last = now;
      ccsMiniPad(M);
      M.done || ((M.t += dt), M.step(dt), M.t >= M.dur && ccsMiniFinish(M));
      M.draw();
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  }
  // จอย: สติ๊ก/D-pad ส่งเป็นปุ่มทิศ · Ⓑ ออก · Ⓐ ปิดหน้าผลคะแนน
  function ccsMiniPad(M) {
    let gp = Array.from(navigator.getGamepads?.() ?? []).find((p) => p && p.connected);
    if (!gp) return;
    let b = (i) => !!gp.buttons[i]?.pressed, ax = gp.axes[0] ?? 0, ay = gp.axes[1] ?? 0,
      st = { left: b(14) || ax < -0.5, right: b(15) || ax > 0.5, up: b(12) || ay < -0.5, down: b(13) || ay > 0.5, A: b(0), B: b(1) || b(9) };
    M.padAx = Math.abs(ax) > 0.18 ? ax : b(14) ? -1 : b(15) ? 1 : 0;
    for (let k of Object.keys(st)) {
      if (st[k] && !M.padPrev[k]) {
        if (k === "B") return void ccsMiniEnd(!M.done);
        if (k === "A") M.done ? ccsMiniEnd() : M.press?.(" ");
        else M.done || M.press?.("arrow" + k);
      }
      M.padPrev[k] = st[k];
    }
  }
  function ccsMiniFinish(M) {
    M.done = !0;
    let id = M.id, plays = ccsMiniPlays(id), paid = plays < CCS_MINI_PAY_PER_DAY,
      pay = paid ? (id === "catch" ? Math.min(150, Math.round(M.score / 10) * 3) : Math.min(150, M.score * 4)) : 0,
      best = (z.miniBest ??= {}), nb = M.score > (best[id] ?? 0);
    (z.miniDay.n[id] = plays + 1), nb && (best[id] = M.score);
    let px = 0;
    pay > 0 && ((z.money += pay), (px = ccsPay7(id, pay, 2)), Ei());
    (ke(pay > 0 ? "coin" : "pop"), _t(z));
    M.result = { pay, nb, paid, left: Math.max(0, CCS_MINI_PAY_PER_DAY - plays - 1) };
    M.wrap.querySelector(".mgHelp").innerHTML = `<div class="mgEnd"><b>${M.endTitle?.() ?? "หมดเวลา!"}</b><p>คะแนน <em>${M.score}</em>${nb ? " · 🏆 สถิติใหม่!" : ` · สถิติ ${best[id] ?? 0}`}</p><p>${paid ? `ได้ ${pay}💰 (วันนี้ได้เงินอีก ${M.result.left} รอบ)` : "วันนี้ได้เงินครบ 3 รอบแล้ว · เล่นเอาสนุกได้"}</p>${ccsPayTake7().map((q) => `<p class="pw7">${q}</p>`).join("")}<button class="mgOk">ตกลง</button></div>`;
    M.wrap.querySelector(".mgOk").addEventListener("click", () => ccsMiniEnd());
  }
  function ccsMiniEnd(quit) {
    let M = ccsMini;
    if (!M) return;
    ccsMini = null;
    (removeEventListener("keydown", M.onK, !0), removeEventListener("keyup", M.onK, !0), removeEventListener("resize", M.onR));
    (M.wrap.remove(), document.body.classList.remove("minigame"));
    quit && !M.done && De("ออกจากมินิเกมแล้ว", 1500);
  }
  // ---------- 🧺 รับผักผลไม้ ----------
  function ccsCatchInit(M) {
    Object.assign(M, { x: 0.5, items: [], spawn: 0.6, hearts: 3, pop: [], tx: null });
    M.wrap.querySelector(".mgT").textContent = "🧺 รับผักผลไม้ให้น้อง";
    M.wrap.querySelector(".mgHelp").innerHTML = `<div class="mgTip">${kyOne("lr")} เลื่อนน้อง · รับของกินได้ · หลบของห้ามกิน (องุ่น หัวหอม กระเทียม ช็อกโกแลต ฯลฯ)!</div>`;
    setTimeout(() => M.wrap.querySelector(".mgTip")?.classList.add("fade"), 3500);
    let tp = (e) => {
      let t = e.touches?.[0] ?? e;
      t && (M.tx = t.clientX / innerWidth);
    };
    (M.cv.addEventListener("pointerdown", tp), M.cv.addEventListener("pointermove", (e) => (e.buttons || e.pointerType === "touch") && tp(e)), M.cv.addEventListener("pointerup", () => (M.tx = null)));
    M.dog = ccsMiniImg("nm_108");
    M.endTitle = () => (M.hearts <= 0 ? "หัวใจหมดแล้ว 💔" : "หมดเวลา! 🎉");
    M.step = (dt) => {
      let kx = (M.keys.has("arrowleft") || M.keys.has("a") ? -1 : 0) + (M.keys.has("arrowright") || M.keys.has("d") ? 1 : 0) || M.padAx || 0;
      M.tx != null ? (M.x += (M.tx - M.x) * Math.min(1, dt * 12)) : (M.x += kx * dt * 0.95 * (1 + 0.04 * ccsPw7("speed")));
      M.x = Math.max(0.06, Math.min(0.94, M.x));
      let lv = M.t / M.dur;
      if ((M.spawn -= dt) <= 0) {
        M.spawn = 0.85 - lv * 0.45 + Math.random() * 0.25;
        let bad = Math.random() < 0.24 + lv * 0.14,
          it = bad ? CCS_CATCH_BAD[Math.floor(Math.random() * CCS_CATCH_BAD.length)] : CCS_CATCH_GOOD[Math.floor(Math.random() * CCS_CATCH_GOOD.length)];
        M.items.push({ bad, it, x: 0.07 + Math.random() * 0.86, y: -0.08, v: 0.22 + lv * 0.28 + Math.random() * 0.1, r: Math.random() * 6.28 });
      }
      let H0 = innerHeight, W0 = innerWidth, dy = 0.86, size = Math.min(W0, H0) * 0.09;
      for (let o of M.items) {
        ((o.y += o.v * dt), (o.r += dt * 1.5));
        if (!o.hit && Math.abs(o.y - dy) < 0.05 && Math.abs((o.x - M.x) * W0) < size * 1.1 * (o.bad ? 1 : 1 + 0.04 * ccsPw7("nose"))) {
          o.hit = 1;
          if (o.bad) {
            (M.hearts--, ke("nope"), M.pop.push({ x: o.x, y: dy - 0.08, t: 0, s: `❌ ${o.it[1]}ห้ามกิน! ${o.it[2]}`, c: "#e53935" }));
            M.hearts <= 0 && ccsMiniFinish(M);
          } else ((M.score += 10), ke("pop"), M.pop.push({ x: o.x, y: dy - 0.08, t: 0, s: `+10 ${o.it[1]}`, c: "#2e8b3a" }));
        }
      }
      M.items = M.items.filter((o) => !o.hit && o.y < 1.1);
      M.pop.forEach((p) => (p.t += dt));
      M.pop = M.pop.filter((p) => p.t < 1.6);
    };
    M.draw = () => {
      let g = M.g, W = M.cv.width, Hh = M.cv.height, s = M.sc, size = Math.min(innerWidth, innerHeight) * 0.09 * s;
      let gr = g.createLinearGradient(0, 0, 0, Hh);
      (gr.addColorStop(0, "#bfe8ff"), gr.addColorStop(0.75, "#fff6dc"), gr.addColorStop(1, "#f2d6a2"), (g.fillStyle = gr), g.fillRect(0, 0, W, Hh));
      // ชั้นวางร้านจาง ๆ ด้านหลัง
      g.fillStyle = "rgba(176,122,69,.18)";
      for (let i = 1; i < 4; i++) g.fillRect(0, Hh * (0.2 * i), W, 10 * s);
      for (let o of M.items) {
        let x = o.x * W, y = o.y * Hh;
        g.save(), g.translate(x, y), g.rotate(Math.sin(o.r) * 0.25);
        if (o.bad) {
          let bi = ccsMiniImg(o.it[0]);
          bi.complete && bi.naturalWidth && g.drawImage(bi, -size * 0.5, -size * 0.5, size, size);
          ((g.strokeStyle = "#e53935"), (g.lineWidth = 4 * s), g.beginPath(), g.arc(0, 0, size * 0.62, 0, 6.28), g.moveTo(-size * 0.44, -size * 0.44), g.lineTo(size * 0.44, size * 0.44), g.stroke());
        } else {
          let im = ccsMiniImg(o.it[0]);
          im.complete && im.naturalWidth && g.drawImage(im, -size * 0.6, -size * 0.6, size * 1.2, size * 1.2);
        }
        g.restore();
      }
      // น้อง
      let dx = M.x * W, dy = 0.86 * Hh, ds = size * 1.9;
      ((g.fillStyle = "rgba(0,0,0,.15)"), g.beginPath(), g.ellipse(dx, dy + ds * 0.42, ds * 0.42, ds * 0.1, 0, 0, 6.28), g.fill());
      M.dog.complete && M.dog.naturalWidth && g.drawImage(M.dog, dx - ds / 2, dy - ds / 2, ds, ds);
      g.textAlign = "center";
      for (let p of M.pop) ((g.globalAlpha = 1 - p.t / 1.6), (g.fillStyle = p.c), (g.font = `700 ${18 * s}px Mitr, sans-serif`), g.fillText(p.s, p.x * W, (p.y - p.t * 0.06) * Hh));
      g.globalAlpha = 1;
      M.wrap.querySelector(".mgS").textContent = `${"❤️".repeat(Math.max(0, M.hearts))}${"🤍".repeat(Math.max(0, 3 - M.hearts))} · ⭐ ${M.score} · ⏱ ${Math.max(0, Math.ceil(M.dur - M.t))}`;
    };
  }
  // ---------- 📦 ช่วยจัดของขึ้นชั้น ----------
  function ccsSortInit(M) {
    Object.assign(M, { cur: null, combo: 0, fx: null, pen: 0 });
    M.wrap.querySelector(".mgT").textContent = "📦 ช่วยป้าจัดของขึ้นชั้น";
    let sh = document.createElement("div");
    sh.className = "mgShelves";
    sh.innerHTML = CCS_SORT_SHELF.map((s) => `<button class="mgShelf ${s.key}" data-sh="${s.k}"><span>${s.ic}</span>${s.n}<small>${{ left: "◀", up: "▲", right: "▶", down: "▼" }[s.key]}</small></button>`).join("");
    M.wrap.appendChild(sh);
    sh.querySelectorAll("[data-sh]").forEach((b) => b.addEventListener("click", () => M.done || M.put(b.dataset.sh)));
    M.wrap.querySelector(".mgHelp").innerHTML = `<div class="mgTip">วางของให้ถูกชั้น · ${kyOne("arrows")} หรือคลิกที่ชั้น · ผิด เสียเวลา 3 วินาที</div>`;
    setTimeout(() => M.wrap.querySelector(".mgTip")?.classList.add("fade"), 3500);
    let next = () => {
      let it;
      do it = CCS_SORT_ITEMS[Math.floor(Math.random() * CCS_SORT_ITEMS.length)];
      while (M.cur && it[0] === M.cur[0]);
      ((M.cur = it), ccsMiniImg(it[0]));
    };
    next();
    M.put = (k) => {
      let ok = M.cur[1] === k;
      ok ? ((M.score++, M.combo++), ke("pop"), M.combo % 5 === 0 && ((M.t = Math.max(0, M.t - 2)), ke("coin"))) : ((M.combo = 0), (M.t += 3 * (1 - 0.05 * ccsPw7("stam"))), ke("nope"));
      M.fx = { ok, k, t: 0, combo: M.combo };
      let b = M.wrap.querySelector(`[data-sh="${k}"]`);
      b && (b.classList.remove("ok", "ng"), void b.offsetWidth, b.classList.add(ok ? "ok" : "ng"));
      next();
    };
    M.press = (k) => {
      let s = CCS_SORT_SHELF.find((q) => "arrow" + q.key === k || { a: "left", w: "up", d: "right", s: "down" }[k] === q.key);
      s && M.put(s.k);
    };
    M.endTitle = () => "หมดเวลา! ป้าขอบใจมาก 🙏";
    M.step = (dt) => {
      M.fx && (M.fx.t += dt) > 0.9 && (M.fx = null);
    };
    M.draw = () => {
      let g = M.g, W = M.cv.width, Hh = M.cv.height, s = M.sc, size = Math.min(innerWidth, innerHeight) * 0.22 * s;
      let gr = g.createLinearGradient(0, 0, 0, Hh);
      (gr.addColorStop(0, "#fff3d6"), gr.addColorStop(1, "#f6d9a6"), (g.fillStyle = gr), g.fillRect(0, 0, W, Hh));
      let im = ccsMiniImg(M.cur[0]), bob = Math.sin(M.t * 4) * 4 * s;
      ((g.fillStyle = "rgba(255,255,255,.85)"), g.beginPath(), g.arc(W / 2, Hh / 2, size * 0.72, 0, 6.28), g.fill());
      im.complete && im.naturalWidth && g.drawImage(im, W / 2 - size / 2, Hh / 2 - size / 2 + bob, size, size);
      if (M.fx) {
        ((g.globalAlpha = 1 - M.fx.t / 0.9), (g.textAlign = "center"), (g.font = `800 ${26 * s}px Mitr, sans-serif`), (g.fillStyle = M.fx.ok ? "#2e8b3a" : "#e53935"));
        g.fillText(M.fx.ok ? (M.fx.combo >= 5 && M.fx.combo % 5 === 0 ? `ถูก! คอมโบ ${M.fx.combo} ⏱+2` : "ถูก! ✓") : "ผิดชั้น ⏱-3", W / 2, Hh / 2 + size * 0.95);
        g.globalAlpha = 1;
      }
      M.wrap.querySelector(".mgS").textContent = `📦 ${M.score} ชิ้น · 🔥 ${M.combo} · ⏱ ${Math.max(0, Math.ceil(M.dur - M.t))}`;
    };
  }
  function ccsMiniRowsHTML() {
    let r = (id, ic, n, d) => {
      let left = Math.max(0, CCS_MINI_PAY_PER_DAY - ccsMiniPlays(id)), best = z.miniBest?.[id] ?? 0;
      let pic = { catch: "bz_mini_fruit", sort: "bz_mini_shelf" }[id];   // v335: ไอคอนวาดใหม่
      return `<div class="row" data-dk="mini:${id}"><span class="ic">${pic ? `<img class="shoppic" src="ui/${pic}.webp" alt="">` : `<span class="emo">${ic}</span>`}</span><div><b>${n}</b><small>${d} · สถิติ ${best} · วันนี้ได้เงินอีก ${left} รอบ</small></div><button data-mini="${id}">เล่น</button></div>`;
    };
    return (
      r("catch", "🧺", "มินิเกม: รับผักผลไม้ให้น้อง", "45 วิ · รับของที่น้องกินได้ หลบองุ่น หัวหอม ช็อกโกแลต · ได้สูงสุด 150💰") +
      r("sort", "📦", "ช่วยป้าจัดของขึ้นชั้น", "60 วิ · วางของให้ถูกชั้น ชิ้นละ 4💰 · ได้สูงสุด 150💰")
    );
  }
