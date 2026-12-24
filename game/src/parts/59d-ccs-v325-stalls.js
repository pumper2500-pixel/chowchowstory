  // ===== v325: ร้านปิดแล้วเก็บของ · ปลาว่ายจริงในอ่างซุ้มปาโป่ง • ตักปลา =====
  //   ccsHoursGoods: ของที่โชว์เฉพาะตอนร้านเปิด (หรือผ้าคลุมที่โชว์เฉพาะตอนปิด) เช็กทุกเฟรมใน marketClock
  var ccsHoursGoods = [], ccsRiceGoods = [];
  var ccsRiceGoodsReg = 0;
  function ccsAddHoursGoods(objs, open, closedOnly) {
    const e = { objs: objs.filter(Boolean), open, inv: !!closedOnly, last: null };
    ccsHoursGoods.push(e);
    return e;
  }
  function ccsHoursGoodsTick() {
    if (!ccsRiceGoodsReg && ccsRiceGoods.length) { ccsRiceGoodsReg = 1; ccsAddHoursGoods(ccsRiceGoods, grillHours); }
    for (const e of ccsHoursGoods) {
      const o = !!e.open();
      if (e.last === o) continue;
      e.last = o;
      for (const x of e.objs) x.visible = e.inv ? !o : o;
    }
  }
  // ผ้าลินินคลุมชั้นวางตอนร้านปิด (ขนมปังบนชั้นเป็นเนื้อเดียวกับโมเดล แยกออกไม่ได้)
  function ccsRackCover(box) {
    const size = box.getSize(new H()), c = box.getCenter(new H());
    const cv = document.createElement("canvas");
    cv.width = 128; cv.height = 256;
    const x = cv.getContext("2d");
    x.fillStyle = "#efe4d0"; x.fillRect(0, 0, 128, 256);
    for (let i = 0; i < 9; i++) {           // รอยพับผ้าห้อยลงเป็นริ้ว
      const px = 6 + i * 14 + Math.random() * 6, g = x.createLinearGradient(px - 7, 0, px + 7, 0);
      g.addColorStop(0, "rgba(120,95,70,0)"); g.addColorStop(.5, "rgba(120,95,70,.16)"); g.addColorStop(1, "rgba(120,95,70,0)");
      x.fillStyle = g; x.fillRect(px - 7, 30 + Math.random() * 40, 14, 226);
    }
    for (let i = 0; i < 1600; i++) { x.fillStyle = Math.random() < .5 ? "rgba(255,255,255,.08)" : "rgba(90,70,50,.06)"; x.fillRect(Math.random() * 128, Math.random() * 256, 1, 1); }
    x.fillStyle = "#b3443b"; x.fillRect(0, 232, 128, 7); x.fillRect(0, 243, 128, 3);   // แถบลายขอบผ้า
    const tex = new ut(cv); tex.colorSpace = Ye;
    const mat = new X({ map: tex, roughness: .95 });
    const g = new J(), w = size.x + .06, d = size.z + .06, h = size.y * .93;
    const top = new R(new ee(w + .04, .03, d + .04), mat); top.position.y = size.y + .015; g.add(top);
    for (const [sx, sz, rw] of [[0, 1, w], [0, -1, w], [1, 0, d], [-1, 0, d]]) {
      const p = new R(new Te(rw, h), mat);
      p.position.set(sx * (w / 2 + .01), size.y - h / 2, sz * (d / 2 + .01));
      p.rotation.y = sx ? sx * Math.PI / 2 : sz > 0 ? 0 : Math.PI;
      p.rotation.x = .025;
      g.add(p);
    }
    g.position.set(c.x, box.min.y, c.z);
    g.traverse(o => o.isMesh && (o.castShadow = o.receiveShadow = true));
    return g;
  }

  // ---------- 🐟 ปลาในอ่าง: ปลาทอง/ปลาคาร์ป มีเกล็ด ครีบ หางพลิ้ว ว่ายวนหลบกันเอง ----------
  var ccsFishTex = null;
  function ccsFishSkins() {
    if (ccsFishTex) return ccsFishTex;
    // ลายบนตัวปลา: u รอบตัว (0/1 = ท้อง, .5 = หลัง), v ตามยาว (1 = หัว)
    const kinds = [
      { base: "#f6f1e8", spots: ["#e0331f", "#e84a25"], belly: "#fffaf2" },        // โคฮากุ ขาวแดง
      { base: "#f3eee6", spots: ["#d93a1d", "#1e1a1c"], belly: "#fbf6ee" },        // ซันเก ขาวแดงดำ
      { base: "#f0a21a", spots: ["#ffcf4a"], belly: "#ffe3a0" },                   // โอกอน ทอง
      { base: "#f25a14", spots: ["#ff8a2a"], belly: "#ffc890" },                   // ปลาทองส้ม
      { base: "#262226", spots: ["#e8e2d8", "#d8431f"], belly: "#d9d2c6" },        // โชว่า ดำแดงขาว
      { base: "#fbfaf6", spots: ["#f08a1e"], belly: "#ffffff" },                   // ขาวส้ม
      { base: "#16131a", spots: ["#2b2531", "#0c0a0e"], belly: "#3a3440" },        // v327: เดเมกิ้นดำ (มินิเกมตักปลา)
    ];
    ccsFishTex = kinds.map((k, n) => {
      const cv = document.createElement("canvas"); cv.width = 256; cv.height = 128;
      const x = cv.getContext("2d");
      x.fillStyle = k.base; x.fillRect(0, 0, 256, 128);
      let seed = n * 97 + 13; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
      for (let i = 0; i < 7; i++) {                                   // ลายจุดใหญ่บนหลัง
        x.fillStyle = k.spots[i % k.spots.length];
        x.beginPath();
        const cx = 128 + (rnd() - .5) * 150, cy = 15 + rnd() * 95;
        x.ellipse(cx, cy, 18 + rnd() * 30, 10 + rnd() * 16, rnd() * 3, 0, Math.PI * 2);
        x.fill();
      }
      const bg = x.createLinearGradient(0, 0, 256, 0);                // ท้องสีอ่อน
      bg.addColorStop(0, k.belly); bg.addColorStop(.22, "rgba(255,255,255,0)"); bg.addColorStop(.78, "rgba(255,255,255,0)"); bg.addColorStop(1, k.belly);
      x.fillStyle = bg; x.fillRect(0, 0, 256, 128);
      x.strokeStyle = "rgba(60,30,15,.16)"; x.lineWidth = 1;          // เกล็ดเป็นแถวเหลื่อมกัน
      for (let r = 0; r < 18; r++) for (let c = 0; c < 34; c++) {
        const px = c * 8 + (r % 2) * 4, py = 10 + r * 6.2;
        x.beginPath(); x.arc(px, py, 4.4, .15 * Math.PI, .85 * Math.PI); x.stroke();
      }
      x.fillStyle = "rgba(255,255,255,.18)";
      for (let i = 0; i < 260; i++) x.fillRect(rnd() * 256, rnd() * 128, 1.5, 1);   // ประกายเกล็ด
      const t = new ut(cv); t.colorSpace = Ye; t.wrapS = gn;
      return { tex: t, fin: k.spots[0] };
    });
    return ccsFishTex;
  }
  function ccsFinTex() {
    if (ccsFinTex.t) return ccsFinTex.t;
    const cv = document.createElement("canvas"); cv.width = cv.height = 64;
    const x = cv.getContext("2d");
    const g = x.createLinearGradient(0, 0, 64, 0);
    g.addColorStop(0, "rgba(255,255,255,.95)"); g.addColorStop(1, "rgba(255,255,255,.35)");
    x.fillStyle = g; x.fillRect(0, 0, 64, 64);
    x.strokeStyle = "rgba(0,0,0,.22)"; x.lineWidth = 1.2;            // ก้านครีบ
    for (let i = 0; i < 12; i++) { x.beginPath(); x.moveTo(0, 32); x.lineTo(64, i * 5.8); x.stroke(); }
    const t = new ut(cv); t.colorSpace = Ye;
    return (ccsFinTex.t = t);
  }
  // หางแฉก (ปลาทอง/คาร์ป) วาดจากโคนหางที่ x=0 ยื่นไป -x
  function ccsFishTailGeo(L, flowy) {
    const s = new _shapeOf();
    const l = L * (flowy ? .55 : .38), h = L * (flowy ? .34 : .26);
    s.moveTo(0, .02 * L);
    s.bezierCurveTo(-l * .45, h * .55, -l * .8, h * .95, -l, h);
    s.quadraticCurveTo(-l * .62, h * .05, -l * .78, 0);
    s.quadraticCurveTo(-l * .62, -h * .05, -l, -h);
    s.bezierCurveTo(-l * .8, -h * .95, -l * .45, -h * .55, 0, -.02 * L);
    return ccsFinGeo(s, l, h);
  }
  function ccsFinGeo(shape, l, h) {
    const g = new _shapeGeo(shape, 10);
    const p = g.attributes.position, uv = g.attributes.uv;
    for (let i = 0; i < p.count; i++) uv.setXY(i, Math.abs(p.getX(i)) / l, .5 + p.getY(i) / (2 * h));
    return g;
  }
  var _shapeOf = null, _shapeGeo = null;
  function ccsFishCtors() { _shapeOf = mn; _shapeGeo = Is; return true; }   // THREE.Shape / ShapeGeometry (ชื่อย่อใน build)
  function ccsMakeFish(L, kind, lite, opt) {   // v327: opt = { skin, flowy, bigEyes } ใช้ในมินิเกมตักปลา
    ccsFishCtors();
    const skins = ccsFishSkins(), skin = skins[opt?.skin ?? kind % 6];
    const fish = new J(), wag = { value: 0 }, amp = { value: 0 };
    // ลำตัว: ทรงรีหัวมน ท้ายเรียวลง แล้วโค้งตัวด้วย shader ตามจังหวะว่าย
    const geo = new we(1, lite ? 14 : 22, lite ? 10 : 14);
    geo.rotateZ(Math.PI / 2);
    const p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) {
      let x = p.getX(i), y = p.getY(i), z = p.getZ(i);
      const tail = x < 0 ? 1 + x * .62 : 1 - x * x * .12;           // ท้ายเรียว
      y *= tail * (y > 0 ? 1.08 : .92); z *= tail;
      p.setXYZ(i, x * L * .5, y * L * .2, z * L * .135);
    }
    geo.computeVertexNormals();
    const mat = new X({ map: skin.tex, roughness: .36, metalness: .08 });
    if (!lite) {
      mat.onBeforeCompile = (s) => {
        s.uniforms.uWag = wag; s.uniforms.uAmp = amp; s.uniforms.uLen = { value: L };   // v327: ความยาวเป็น uniform (เดิมฝังในโค้ด shader ทำให้ปลาทุกตัวใช้ความยาวของตัวแรก)
        s.vertexShader = "uniform float uWag, uAmp, uLen;\n" + s.vertexShader.replace("#include <begin_vertex>", `#include <begin_vertex>
          { float k = clamp(.5 - transformed.x / uLen, 0.0, 1.2);   // 0 ที่หัว → 1 ที่โคนหาง
            transformed.z += sin(uWag - k * 2.4) * uAmp * k * k; }`);
      };
      mat.customProgramCacheKey = () => "ccsFish327";
    }
    const body = new R(geo, mat); body.castShadow = false; fish.add(body);
    body.userData.ccsBend = { wag, amp, L };
    const finMat = new X({ color: skin.fin, map: ccsFinTex(), transparent: true, opacity: .78, side: Ke, depthWrite: false, roughness: .5 });
    const flowy = opt?.flowy ?? (kind === 3 || kind === 5);
    // หาง: แกนหมุนที่โคนหาง ส่ายตามลำตัว
    const tailPivot = new J(); tailPivot.position.x = -L * .47; fish.add(tailPivot);
    const tail = new R(ccsFishTailGeo(L, flowy), finMat); tailPivot.add(tail);
    // ครีบหลัง
    if (!lite) {
      const ds = new _shapeOf();
      ds.moveTo(L * .16, 0); ds.quadraticCurveTo(L * .05, L * .15, -L * .16, L * .1); ds.lineTo(-L * .2, 0);
      const dorsal = new R(ccsFinGeo(ds, L * .36, L * .15), finMat); dorsal.position.y = L * .17; fish.add(dorsal);
    }
    // ครีบอก 2 ข้าง (กระพือ)
    const pecs = [];
    for (const s of [-1, 1]) {
      const ps = new _shapeOf();
      ps.moveTo(0, 0); ps.quadraticCurveTo(-L * .08, L * .09, -L * .17, L * .04); ps.quadraticCurveTo(-L * .1, -L * .01, 0, 0);
      const fin = new R(ccsFinGeo(ps, L * .17, L * .09), finMat);
      const piv = new J(); piv.position.set(L * .17, -L * .08, s * L * .1); piv.rotation.x = s * 1.1; piv.add(fin); fish.add(piv);
      pecs.push({ piv, s });
    }
    // ตา: ขาวมีประกาย + ตาดำ
    const eyeW = Ae(0xf2efe6, .3), eyeB = Ae(0x0c0b0d, .15);
    for (const s of [-1, 1]) {
      if (opt?.bigEyes) {   // v327: เดเมกิ้นตาโปนยื่นออกข้างหัว
        const st = new R(new re(L * .05, L * .06, L * .06, 10), mat); st.rotation.x = Math.PI / 2; st.position.set(L * .3, L * .05, s * L * .12); fish.add(st);
        const e = new R(new we(L * .07, 12, 10), Ae(0x1a171d, .25)); e.position.set(L * .3, L * .055, s * L * .165); fish.add(e);
        const b = new R(new we(L * .04, 10, 8), Ae(0x050405, .1)); b.position.set(L * .32, L * .06, s * L * .205); fish.add(b);
        continue;
      }
      const e = new R(new we(L * .045, 8, 6), eyeW); e.position.set(L * .37, L * .045, s * L * .088); fish.add(e);
      const b = new R(new we(L * .03, 8, 6), eyeB); b.position.set(L * .385, L * .05, s * L * .112); fish.add(b);
    }
    return { fish, wag, amp, tailPivot, pecs, L };
  }
  // อ่างปลา: กล่องในพิกัดของซุ้ม (x0..x1, y0..y1, z0..z1)
  function ccsFishTank(parent, bounds, lite) {
    if (!ccsFishCtors()) return null;
    const n = bounds.n ? (lite ? 13 : bounds.n) : lite ? 9 : 18, list = [];
    for (let i = 0; i < n; i++) {
      const L = (.13 + ((i * 37) % 10) / 10 * .07) * (bounds.k ?? 1);
      const f = ccsMakeFish(L, i, lite);
      const pos = new H(
        bounds.x0 + .15 + Math.random() * (bounds.x1 - bounds.x0 - .3),
        bounds.y0 + .05 + Math.random() * (bounds.y1 - bounds.y0 - .1),
        bounds.z0 + .08 + Math.random() * (bounds.z1 - bounds.z0 - .16));
      f.fish.position.copy(pos);
      parent.add(f.fish);
      list.push(Object.assign(f, { pos, yaw: Math.random() * 6.28, pitch: 0, speed: .12, goal: null, phase: Math.random() * 6.28, rest: 0 }));
    }
    return { list, b: bounds, lite };
  }
  function ccsFishTankTick(tank, dt, time) {
    if (!tank) return;
    dt = Math.min(dt, .05);
    const b = tank.b, L = tank.list;
    const pick = () => new H(
      b.x0 + .12 + Math.random() * (b.x1 - b.x0 - .24),
      b.y0 + .04 + Math.random() * (b.y1 - b.y0 - .08),
      b.z0 + .07 + Math.random() * (b.z1 - b.z0 - .14));
    for (let i = 0; i < L.length; i++) {
      const f = L[i];
      if (!f.goal || f.goal.distanceToSquared(f.pos) < .01 || Math.random() < dt * .08) { f.goal = pick(); f.burst = Math.random() < .25 ? 1 : 0; }
      // ทิศที่อยากไป = ไปหาเป้าหมาย + หลบผนัง + หลบปลาตัวอื่น
      let dx = f.goal.x - f.pos.x, dz = f.goal.z - f.pos.z, dy = f.goal.y - f.pos.y;
      const wall = .14;
      if (f.pos.x - b.x0 < wall) dx += (wall - (f.pos.x - b.x0)) * 9;
      if (b.x1 - f.pos.x < wall) dx -= (wall - (b.x1 - f.pos.x)) * 9;
      if (f.pos.z - b.z0 < wall) dz += (wall - (f.pos.z - b.z0)) * 9;
      if (b.z1 - f.pos.z < wall) dz -= (wall - (b.z1 - f.pos.z)) * 9;
      for (let k = 0; k < L.length; k++) {
        if (k === i) continue;
        const o = L[k], ox = f.pos.x - o.pos.x, oz = f.pos.z - o.pos.z, oy = f.pos.y - o.pos.y, d2 = ox * ox + oz * oz + oy * oy * 3;
        if (d2 < .03 && d2 > 1e-6) { const s = (.03 - d2) * 30; dx += ox * s; dz += oz * s; dy += oy * s; }
      }
      const want = Math.atan2(-dz, dx);
      let turn = ((want - f.yaw + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
      const turnRate = 1.6 + f.burst * 1.4;
      turn = Math.max(-turnRate * dt, Math.min(turnRate * dt, turn));
      f.yaw += turn;
      const target = (.1 + f.burst * .14) * (1 - Math.min(1, Math.abs(turn) / (turnRate * dt + 1e-4)) * .3);
      f.speed += (target - f.speed) * Math.min(1, dt * 2);
      f.burst = Math.max(0, f.burst - dt * .5);
      f.pitch += (Math.max(-.35, Math.min(.35, dy * 4)) - f.pitch) * Math.min(1, dt * 3);
      f.pos.x += Math.cos(f.yaw) * f.speed * dt;
      f.pos.z -= Math.sin(f.yaw) * f.speed * dt;
      f.pos.y += Math.sin(f.pitch) * f.speed * .6 * dt;
      f.pos.x = Math.max(b.x0 + .06, Math.min(b.x1 - .06, f.pos.x));
      f.pos.z = Math.max(b.z0 + .05, Math.min(b.z1 - .05, f.pos.z));
      f.pos.y = Math.max(b.y0, Math.min(b.y1, f.pos.y));
      // หางส่ายเร็วขึ้นตามความเร็ว · ตัวโค้งตามหาง · เลี้ยวแล้วตัวงอ
      f.phase += dt * (5 + f.speed * 55);
      const a = .05 + f.speed * .5 + Math.abs(turn) / dt * .01;
      f.wag.value = f.phase; f.amp.value = f.L * Math.min(.16, a * .55);
      f.tailPivot.position.z = tank.lite ? 0 : Math.sin(f.phase - 2.4) * f.amp.value;
      f.tailPivot.rotation.y = Math.sin(f.phase - 2.4) * Math.min(.75, a * 2.2) - turn / dt * .06;
      f.fish.position.copy(f.pos);
      f.fish.rotation.set(0, f.yaw + Math.sin(f.phase) * .04 * (tank.lite ? 1.6 : .6), 0);
      f.fish.rotateZ(f.pitch);
      for (const p of f.pecs) p.piv.rotation.y = p.s * (.35 + .3 * Math.sin(f.phase * .55 + p.s));
    }
  }
