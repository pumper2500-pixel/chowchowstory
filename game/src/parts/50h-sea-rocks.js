  // ===== v268: โขดหินกลางทะเล — คลื่นซัดกระแทก น้ำกระเซ็นขึ้นสูง ละอองฟุ้ง ฟองแผ่บนน้ำ + เสียงคลื่นแตก =====
  var ccsSeaRockList = [];
  function ccsRockNoise3(x, y, z) {
    const h = (a, b, c) => { const s = Math.sin(a * 127.1 + b * 311.7 + c * 74.7) * 43758.5453; return s - Math.floor(s); };
    const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z);
    let fx = x - xi, fy = y - yi, fz = z - zi;
    fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy); fz = fz * fz * (3 - 2 * fz);
    const l = (a, b, t) => a + (b - a) * t;
    return l(l(l(h(xi, yi, zi), h(xi + 1, yi, zi), fx), l(h(xi, yi + 1, zi), h(xi + 1, yi + 1, zi), fx), fy),
             l(l(h(xi, yi, zi + 1), h(xi + 1, yi, zi + 1), fx), l(h(xi, yi + 1, zi + 1), h(xi + 1, yi + 1, zi + 1), fx), fy), fz);
  }
  function ccsSeaRocks() {
    for (const def of CCS_SEA_ROCKS) {
      const g = new J();
      g.position.set(def.x, Ph, def.z);
      g.rotation.y = def.rot;
      isleSeaRock(def, g);   // v351: หินจริงละเอียด (ไฟล์ 50i)
      K.add(g);
      pt.push({ x: def.x, z: def.z, hw: def.r * .95, hd: def.r * .95 });
      ccsSeaRockList.push({ def, g });
    }
  }
  // ===== เสียงคลื่นแตกกระแทกหิน: ตูมทุ้ม + ซ่าคลื่นแตก + ละอองตกเปาะแปะ =====
  function ccsRockCrashSfx(strength, pos) {
    const ctx = _i();
    if (!ctx || ctx.state !== "running") return;
    const d = Lt.position.distanceTo(pos), att = 1 / (1 + Math.pow(d / 16, 1.5));
    if (att < .03) return;
    const t0 = ctx.currentTime + .02, buf = kM(ctx), out = ctx.createGain();
    out.gain.value = Math.min(1, .9 * strength) * att;
    let node = out;
    if (ctx.createStereoPanner) {
      const pan = ctx.createStereoPanner(), right = new H().setFromMatrixColumn(Lt.matrixWorld, 0);
      pan.pan.value = Math.max(-.85, Math.min(.85, right.dot(new H().subVectors(pos, Lt.position).normalize())));
      out.connect(pan); node = pan;
    }
    node.connect(ctx.destination);
    const layer = (type, f0, f1, q, a, peak, dur, delay, rate) => {
      const src = ctx.createBufferSource(), fl = ctx.createBiquadFilter(), g = ctx.createGain(), s = t0 + delay;
      src.buffer = buf; src.playbackRate.value = rate;
      fl.type = type; fl.Q.value = q;
      fl.frequency.setValueAtTime(f0, s); fl.frequency.exponentialRampToValueAtTime(f1, s + dur);
      g.gain.setValueAtTime(1e-4, s); g.gain.exponentialRampToValueAtTime(peak, s + a); g.gain.exponentialRampToValueAtTime(1e-4, s + dur);
      src.connect(fl).connect(g).connect(out);
      src.start(s, Math.random() * .8); src.stop(s + dur + .05);
    };
    layer("lowpass", 260, 70, 1.2, .025, .9, .9, 0, .7);          // ตูม
    layer("bandpass", 1500, 420, .7, .06, .75, 1.9, .03, 1);      // ซ่า
    layer("highpass", 2600, 4200, .5, .25, .22, 2.4, .2, 1.3);   // ละอองตก
  }
  // ===== v269: คลื่นกระแทกตามหลักฟิสิกส์ =====
  // ทิศคลื่น = ทิศเดินทางของคลื่นใหญ่จริง (ccsOceanWaves[0]) · ความเร็วเฟส c = ω/k
  // ความสูงที่น้ำวิ่งขึ้นหน้าหิน (run-up) ≈ ความสูงคลื่น × 1.4–2.6 (มากขึ้นเมื่อพายุ) → ความเร็วพุ่ง v = √(2gR)
  // ละอองเล็ก/หมอกน้ำโดนลมพัดไปตามทิศลมจริง (h0.windHeading) แรงตามสภาพอากาศ หยดใหญ่ไปตามโมเมนตัมคลื่นแล้วตกตามแรงโน้มถ่วง
  var ccsCrashSites = [];
  function ccsWaveDir() {
    const [kx, kz, w] = ccsOceanWaves[0], k = Math.hypot(kx, kz);
    return { x: kx / k, z: kz / k, c: w / k };
  }
  function ccsWindNow() {
    const dir = h0.windHeading?.value ?? new H(1, 0, 0), storm = h0.storm.value, rain = h0.rain.value;
    const speed = 2.5 + 3 * Math.max(0, (ccsWindSea ?? 1) - .4) + 9 * storm + 4 * rain;   // m/s
    return { x: dir.x * speed, z: dir.z * speed, speed };
  }
  function ccsRockCrash(site, waveH) {
    const wd = ccsWaveDir(), wind = ccsWindNow(), storm = h0.storm.value;
    const cx = site.x, cz = site.z, R = site.r;
    // ด้านที่หันรับคลื่น (ต้นทางคลื่น)
    const fx = cx - wd.x * R, fz = cz - wd.z * R;
    const wy = ccsSeaH(fx, fz);
    // หน้าหินชันเกือบตั้งฉาก: แรงกระแทกดันน้ำพุ่งได้ 2.2–3.4 เท่าของความสูงคลื่น (ยอด–ท้องคลื่น ≈ 2h)
    const runUp = Math.max(.3, waveH * 2) * (2.2 + 1.2 * Math.random() + 1.2 * storm) * (site.runUp ?? 1);
    const vUp = Math.min(14, Math.sqrt(2 * 9.81 * runUp));
    const s = Math.min(1.8, waveH / .38 * (1 + .5 * storm));
    const d = Lt.position.distanceTo(new H(fx, wy, fz)), L = ccsWLvl() * Math.max(.3, Math.min(1, 1.5 - d / 130));
    const big = Math.max(1, Math.min(1.8, d / 40));
    const lightF = .07 + .93 * h0.daylight.value;
    const tx = -wd.z, tz = wd.x;   // แนวขนานหน้าหิน
    const arc = Math.min(1.25, (site.arc ?? 1.1)), mass = site.mass ?? 1;
    const face = (a) => {   // จุดบนหน้าหินที่มุม a (เรเดียน) จากแนวรับคลื่น
      const ca = Math.cos(a), sa = Math.sin(a);
      const nx = -wd.x * ca + tx * sa, nz = -wd.z * ca + tz * sa;
      return { x: cx + nx * R, z: cz + nz * R, nx, nz, w: ca };
    };
    // 1) หยดน้ำ: พุ่งขึ้นตาม run-up, ไปตามโมเมนตัมคลื่น (ข้ามหิน) บางส่วนสะท้อนกลับ, หยดเล็กโดนลมพาไปมากกว่า
    const n = Math.round((150 + 220 * s) * L);
    for (let i = 0; i < n; i++) {
      const f = face((Math.random() - .5) * 2 * arc), hit = Math.max(.2, f.w);
      const size = .025 + Math.random() * .07, windK = .045 / size * .35;
      const up = vUp * hit * (.55 + Math.random() * .6);
      const carry = wd.c * (.08 + Math.random() * .28) * hit, bounce = -(.4 + Math.random() * 1.6) * (Math.random() < .4 ? 1 : 0);
      ccsWDrop(f.x - f.nx * .2, wy + Math.random() * .4, f.z - f.nz * .2,
        wd.x * carry + f.nx * bounce + tx * (Math.random() - .5) * 1.6 + wind.x * windK,
        up,
        wd.z * carry + f.nz * bounce + tz * (Math.random() - .5) * 1.6 + wind.z * windK,
        size * big, wy, 1, Math.random() * .22 * hit, .9 * lightF, .1, .04);
    }
    // 2) ก้อนน้ำขาวขุ่นที่ไต่หน้าหินขึ้นไปแล้วตกกลับ (แรงโน้มถ่วงเต็ม)
    for (let i = 0; i < (18 + 22 * s) * L * mass; i++) {
      const f = face((Math.random() - .5) * 2 * arc * .9), hit = Math.max(.25, f.w);
      ccsWEmit(1, f.x - f.nx * .3, wy + .2 + Math.random() * .5, f.z - f.nz * .3,
        wd.x * wd.c * .12 + f.nx * -.4 + wind.x * .05, vUp * hit * (.35 + Math.random() * .4), wd.z * wd.c * .12 + f.nz * -.4 + wind.z * .05,
        1 + Math.random() * .6, (.45 + Math.random() * .6) * Math.min(1.5, s + .2) * big * (.6 + .4 * mass), .3, .9, (.55 + .3 * mass) * lightF, 1.1, Math.random() * .12);
    }
    // 3) ละอองหมอก: แรงต้านอากาศสูง → ลอยไปตามลมจริง จางหายใน 2–4 วิ
    for (let i = 0; i < (5 + 7 * s) * L * (1 + storm); i++) {
      const f = face((Math.random() - .5) * 2 * arc), lift = .4 + Math.random() * runUp * .7;
      ccsWEmit(1, f.x, wy + lift, f.z, wind.x * .8, .5 + Math.random() * .8, wind.z * .8,
        2 + Math.random() * 1.8, (.6 + Math.random() * .8) * Math.min(1.6, s + .3), .12, -.01, .17 * lightF, 1.7, .15 + Math.random() * .5);
    }
    // 4) ฟองขาวแผ่บนผิวน้ำ: ไหลอ้อมหินไปด้านหลังตามทิศคลื่น
    for (let i = 0; i < (16 + 18 * s) * L * (.5 + .5 * mass); i++) {
      const f = face((Math.random() - .5) * 2 * (arc + .5)), r = .2 + Math.random() * 1.4;
      ccsWEmit(3, f.x + f.nx * r + wd.x * Math.random() * R * .6, wy + .02, f.z + f.nz * r + wd.z * Math.random() * R * .6, 0, 0, 0,
        3 + Math.random() * 3, (.6 + Math.random() * 1.1) * Math.min(1.5, s + .2), 0, 0, .75 * Math.max(.3, lightF), 1.3, .25 + Math.random() * .6);
    }
    ccsRockCrashSfx(Math.min(1.4, s), new H(fx, wy, fz));
  }
  // จุดที่คลื่นกระแทก: โขดหิน + ฐานหินประภาคาร
  function ccsCrashSitesInit() {
    if (ccsCrashSites.length) return;
    for (const rk of ccsSeaRockList) ccsCrashSites.push({ x: rk.def.x, z: rk.def.z, r: rk.def.r, arc: 1.1, next: 0 });
    ccsCrashSites.push({ x: 41.05, z: 166, r: 8.4, arc: .8, runUp: 1.1, mass: .35, next: 0 });   // ฐานประภาคารเตี้ย: คลื่นซัดขึ้นหิน/ทราย ฟองเยอะ น้ำพุ่งพอประมาณ
    window.__rockCrash = (i = 0, h = .5) => ccsCrashSites[i] && ccsRockCrash(ccsCrashSites[i], h);   // ดีบัก
    window.__crashSites = ccsCrashSites;
  }
  function ccsSeaRocksTick(dt, time) {
    ccsCrashSitesInit();
    const wd = ccsWaveDir();
    for (const st of ccsCrashSites) {
      // วัดระดับน้ำหน้าหินด้านรับคลื่น
      const h = ccsSeaH(st.x - wd.x * st.r * 1.15, st.z - wd.z * st.r * 1.15) - Ph;
      if (st.pt === undefined) { st.pt = time; st.prev = h; st.up = time; continue; }
      if (time - st.pt <= 0) continue;
      const rising = h > st.prev;
      // ยอดคลื่นมาถึง (น้ำหยุดสูงขึ้นหลังจากขึ้นมาสักพัก) → กระแทก แรงตามความสูงคลื่นลูกนั้นจริง
      if (!rising && st.wasUp && time - st.up > .5 && time > st.next && st.prev > .08) {
        ccsRockCrash(st, st.prev);
        st.next = time + 2.2 + Math.random() * 1.2;
      }
      if (rising && !st.wasUp) st.up = time;
      st.wasUp = rising;
      st.prev = h; st.pt = time;
    }
  }
