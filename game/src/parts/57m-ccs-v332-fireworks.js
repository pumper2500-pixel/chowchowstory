  // ===== v332: 🎆 พลุปีใหม่แบบจริง — จรวดพุ่งจากเรือกลางทะเล แตกเป็นลายต่าง ๆ มีหางประกาย เสียงตูมตามระยะ ฟ้าสว่างวาบ =====
  //   ลาย: ดอกโบตั๋น · เบญจมาศ (หางยาว) · หลิวทอง (ห้อยย้อย) · วงแหวน · หัวใจ · อุ้งเท้าน้องเชา · ปาล์ม · ประทัดแตกระยิบ · ตัวเลขปีใหม่
  var CCS_FW_N = 14000,
    CCS_FW_COLS = [[1, 0.25, 0.3], [1, 0.82, 0.25], [0.3, 0.62, 1], [0.45, 1, 0.42], [1, 0.4, 0.95], [0.75, 0.45, 1], [1, 1, 1], [0.3, 1, 0.95], [1, 0.55, 0.15]],
    ccsFWK = null, ccsFWCam = null;
  function ccsFWInit() {
    if (ccsFWK) return ccsFWK;
    let N = CCS_FW_N, P = new Float32Array(N * 3).fill(-9999), C = new Float32Array(N * 3), S = new Float32Array(N), A = new Float32Array(N), geo = new qe();
    geo.setAttribute("position", new Je(P, 3)); geo.setAttribute("color", new Je(C, 3)); geo.setAttribute("aSize", new Je(S, 1)); geo.setAttribute("aAlpha", new Je(A, 1));
    let mat = new Qt({
      transparent: !0, depthWrite: !1, blending: $i, fog: !1,
      uniforms: { uScale: { value: 600 } },
      vertexShader: `attribute float aSize; attribute float aAlpha; attribute vec3 color; varying vec3 vC; varying float vA; uniform float uScale;
        void main(){ vC = color; vA = aAlpha; vec4 mv = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * mv; gl_PointSize = clamp(aSize * uScale / max(1.0, -mv.z), 1.0, 64.0); }`,
      fragmentShader: `varying vec3 vC; varying float vA;
        void main(){ vec2 d = gl_PointCoord - 0.5; float r = length(d) * 2.0; if (r > 1.0) discard;
          float core = exp(-r * r * 9.0), halo = exp(-r * r * 2.2) * 0.55;
          vec3 c = vC * (core * 0.9 + halo) + vec3(1.0) * core * 0.55 * vA;   // แกนกลางร้อนเป็นสีขาว ขอบเป็นสีพลุ
          gl_FragColor = vec4(c * vA * 1.7, 1.0); }`,
    });
    let pts = new bs(geo, mat);
    pts.frustumCulled = !1; pts.renderOrder = 5; K.add(pts);
    ccsFWK = {
      pts, geo, P, C, S, A, N, head: 0, live: 0,
      V: new Float32Array(N * 3), L: new Float32Array(N), ML: new Float32Array(N), G: new Float32Array(N), D: new Float32Array(N),
      T: new Float32Array(N), TT: new Float32Array(N), F: new Uint8Array(N), C0: new Float32Array(N * 3), C1: new Float32Array(N * 3), SZ: new Float32Array(N), K: new Uint8Array(N), SP: new Float32Array(N * 3),
      shells: [], flash: 0, flashC: new ae(), lights: null, t: 0,
    };
    return ccsFWK;
  }
  // จองช่องอนุภาค 1 ตัว (วนใช้ตัวที่หมดอายุแล้ว)
  function ccsFWAdd(x, y, z, vx, vy, vz, life, size, c0, c1, g = 1, drag = 0.6, flags = 0, trail = 0, kind = 0) {
    let W = ccsFWK, i = -1;
    for (let k = 0; k < 64; k++) { let q = (W.head + k) % W.N; if (W.L[q] <= 0) { i = q; break; } }
    if (i < 0) i = W.head;
    W.head = (i + 1) % W.N;
    let i3 = i * 3;
    W.P[i3] = x; W.P[i3 + 1] = y; W.P[i3 + 2] = z;
    W.V[i3] = vx; W.V[i3 + 1] = vy; W.V[i3 + 2] = vz;
    W.L[i] = W.ML[i] = life; W.SZ[i] = size; W.G[i] = g; W.D[i] = drag; W.F[i] = flags; W.T[i] = trail; W.TT[i] = Math.random() * trail; W.K[i] = kind;
    W.C0[i3] = c0[0]; W.C0[i3 + 1] = c0[1]; W.C0[i3 + 2] = c0[2];
    W.C1[i3] = c1[0]; W.C1[i3 + 1] = c1[1]; W.C1[i3 + 2] = c1[2];
    return i;
  }
  // ---------- เสียง ----------
  var ccsFWNoise = null;
  function ccsFWSnd(kind, dist = 60, big = 1) {
    let ac = typeof _i == "function" ? _i() : null;
    if (!ac || (typeof z != "undefined" && z.mute)) return;
    if (!ccsFWNoise) { let b = ac.createBuffer(1, ac.sampleRate * 1.5, ac.sampleRate), d = b.getChannelData(0); for (let k = 0; k < d.length; k++) d[k] = Math.random() * 2 - 1; ccsFWNoise = b; }
    let t0 = ac.currentTime + (kind === "boom" || kind === "crackle" ? Math.min(0.6, dist / 343) : 0), vol = Math.max(0.05, Math.min(1, 45 / Math.max(20, dist))) * big;
    if (kind === "launch") {   // จรวดขึ้น: ลมพุ่งทุ้มเบา ๆ (v384: เลิกใช้เสียงหวีดแหลม)
      let n = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
      n.buffer = ccsFWNoise; n.playbackRate.value = 0.5 + Math.random() * 0.15; f.type = "bandpass"; f.Q.value = 0.8; f.frequency.setValueAtTime(260, t0); f.frequency.exponentialRampToValueAtTime(620, t0 + 0.9);
      g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(0.05 * vol, t0 + 0.12); g.gain.exponentialRampToValueAtTime(0.0001, t0 + 1.0);
      n.connect(f).connect(g).connect(ac.destination); n.start(t0, Math.random() * 0.3, 1.05);
      return;
    }
    let s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
    s.buffer = ccsFWNoise; s.playbackRate.value = kind === "crackle" ? 1.6 : 0.6 + Math.random() * 0.2;
    if (kind === "boom") {   // ตูม: เสียงต่ำ ดังแล้วค่อย ๆ ก้องหาย
      f.type = "lowpass"; f.frequency.setValueAtTime(900, t0); f.frequency.exponentialRampToValueAtTime(120, t0 + 1.2);
      g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(0.5 * vol, t0 + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t0 + 1.4);
      s.connect(f).connect(g).connect(ac.destination); s.start(t0, Math.random() * 0.3, 1.45);
    } else {   // แตกเปรี๊ยะ ๆ
      f.type = "highpass"; f.frequency.value = 2500;
      for (let k = 0; k < 14; k++) { let tk = t0 + 0.15 + Math.random() * 0.9; g.gain.setValueAtTime(0.0001, tk); g.gain.exponentialRampToValueAtTime(0.18 * vol, tk + 0.004); g.gain.exponentialRampToValueAtTime(0.0001, tk + 0.03); }
      s.connect(f).connect(g).connect(ac.destination); s.start(t0, 0, 1.2);
    }
  }
  // ---------- ลายพลุ ----------
  function ccsFWCol(k) { return CCS_FW_COLS[(k ?? Math.floor(Math.random() * CCS_FW_COLS.length)) % CCS_FW_COLS.length]; }
  function ccsFWShape(name, txt) {   // จุดลายบนระนาบ (x,y ในช่วง -1..1)
    let pts = [];
    if (name === "heart") for (let k = 0; k < 90; k++) { let t = (k / 90) * Math.PI * 2; pts.push([16 * Math.pow(Math.sin(t), 3) / 17, (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) / 17]); }
    else if (name === "paw") {
      let blob = (cx, cy, rx, ry, n) => { for (let k = 0; k < n; k++) { let t = (k / n) * Math.PI * 2; pts.push([cx + Math.cos(t) * rx, cy + Math.sin(t) * ry]); } };
      blob(0, -0.35, 0.5, 0.4, 46); blob(-0.62, 0.3, 0.2, 0.25, 16); blob(-0.22, 0.62, 0.2, 0.25, 16); blob(0.22, 0.62, 0.2, 0.25, 16); blob(0.62, 0.3, 0.2, 0.25, 16);
    } else if (name === "text") {
      let c = document.createElement("canvas"), W = 220, Hh = 80; c.width = W; c.height = Hh;
      let g = c.getContext("2d"); g.fillStyle = "#fff"; g.font = "900 70px Mitr, Arial, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(txt, W / 2, Hh / 2 + 4);
      let d = g.getImageData(0, 0, W, Hh).data;
      for (let y = 0; y < Hh; y += 4) for (let x = 0; x < W; x += 4) d[(y * W + x) * 4 + 3] > 128 && pts.push([(x - W / 2) / (W / 2), -(y - Hh / 2) / (W / 2)]);
    }
    return pts;
  }
  function ccsFWBurst(type, o, col, col2) {
    let W = ccsFWInit(), c0 = col ?? ccsFWCol(), c1 = col2 ?? c0, dim = [c0[0] * 0.5, c0[1] * 0.2, c0[2] * 0.15], gold = [1, 0.72, 0.3], R = (a) => (Math.random() * 2 - 1) * a;
    let cam = ccsFWCam ?? Lt, right = new H(), up = new H(0, 1, 0), dist = Lt ? Lt.position.distanceTo(o) : 60;
    cam && right.setFromMatrixColumn(cam.matrixWorld, 0).setY(0).normalize();
    let sph = (n, sp, life, size, a, b, g, drag, fl, tr, kind) => {
      for (let k = 0; k < n; k++) {
        let u = Math.random() * 2 - 1, th = Math.random() * Math.PI * 2, s = Math.sqrt(1 - u * u), v = sp * (0.92 + Math.random() * 0.16);
        ccsFWAdd(o.x, o.y, o.z, s * Math.cos(th) * v, u * v, s * Math.sin(th) * v, life * (0.85 + Math.random() * 0.3), size, a, b, g, drag, fl, tr, kind);
      }
    };
    let plane = (pts, sc, life, size, a, b, g = 0.25, drag = 1.6) => {   // ลายบนระนาบหันหากล้อง: พุ่งออกจากกลางไปเป็นรูป แล้วค้างนิ่งเรือง ๆ
      for (let [x, y] of pts) {
        let tx = right.x * x * sc, tz = right.z * x * sc, ty = y * sc;
        ccsFWAdd(o.x, o.y, o.z, tx * drag * 1.05, ty * drag * 1.05, tz * drag * 1.05, life * (0.9 + Math.random() * 0.2), size, a, b, g, drag, 0, 0, 0);
      }
    };
    let big = 1;
    switch (type) {
      case "peony": sph(240, 12, 2.0, 1.0, c0, dim, 1, 0.9, 0, 0.045, 6); break;
      case "double": sph(180, 13, 2.0, 1.0, c0, dim, 1, 0.9, 0, 0.045, 6); sph(120, 6.5, 1.8, 0.9, c1, c1, 1, 0.9, 0, 0.06, 6); break;
      case "chrys": sph(180, 12, 2.3, 0.85, c0, dim, 1, 0.8, 0, 0.022, 1); break;
      case "willow": sph(150, 8, 4.2, 0.8, gold, [0.6, 0.25, 0.05], 2.4, 1.4, 0, 0.035, 2); big = 1.2; break;
      case "palm": for (let k = 0; k < 9; k++) { let a = (k / 9) * Math.PI * 2, v = 11; ccsFWAdd(o.x, o.y, o.z, Math.cos(a) * v * 0.8, 6 + R(1), Math.sin(a) * v * 0.8, 3, 1.6, gold, [0.7, 0.3, 0.05], 1.6, 0.9, 0, 0.018, 2); } sph(40, 4, 1.5, 0.45, c0, c0, 1, 1, 0, 0); break;
      case "ring": { let ax = new H(R(1), R(1), R(1)).normalize(), b1 = new H().crossVectors(ax, up).normalize(), b2 = new H().crossVectors(ax, b1);
        for (let k = 0; k < 170; k++) { let a = (k / 170) * Math.PI * 2, v = 12, d = b1.clone().multiplyScalar(Math.cos(a)).addScaledVector(b2, Math.sin(a)); ccsFWAdd(o.x, o.y, o.z, d.x * v, d.y * v, d.z * v, 2.1, 1.0, k % 2 ? c0 : c1, dim, 0.8, 0.9, 0, 0.05, 6); }
        sph(40, 3, 1.4, 0.45, [1, 1, 1], c0, 1, 1, 0, 0); break; }
      case "crackle": sph(120, 11, 0.9, 0.9, gold, [1, 0.5, 0.15], 1, 0.9, 4, 0.04, 6); ccsFWSnd("crackle", dist); break;
      case "heart": plane(ccsFWShape("heart"), 9, 2.6, 1.05, [1, 0.35, 0.55], [0.7, 0.1, 0.25]); break;
      case "paw": plane(ccsFWShape("paw"), 9, 2.8, 1.05, c0, dim); break;
      case "text": plane(ccsFWShape("text", col2 ?? "2027"), 16, 3.4, 0.9, c0, [1, 0.7, 0.3], 0.15, 1.6); big = 1.4; break;
    }
    W.flash = Math.min(1.6, W.flash + 0.55 * big); W.flashC.setRGB(c0[0], c0[1], c0[2]);
    ccsFWSnd("boom", dist, big);
  }
  // ยิงจรวด 1 ลูก: พุ่งขึ้นมีหางประกายทอง แล้วแตกที่ยอด
  function ccsFWLaunch(type, x, zq, h, col, col2) {
    let W = ccsFWInit(), y0 = (typeof Ph != "undefined" ? Ph : 0) + 0.3, tUp = 1.25 + Math.random() * 0.35, vy = (h - y0) / tUp + 0.5 * 9.8 * tUp * 0.35;
    let i = ccsFWAdd(x, y0, zq, (Math.random() - 0.5) * 1.2, vy, (Math.random() - 0.5) * 1.2, tUp, 0.45, [1, 0.85, 0.55], [1, 0.6, 0.3], 0.35, 0.05, 0, 0.018, 4);
    W.shells.push({ i, type, col, col2, t: tUp });
    let cam = Lt; ccsFWSnd("launch", cam ? cam.position.distanceTo(new H(x, h * 0.5, zq)) : 60);
  }
  function ccsFWKTick(dt) {
    let W = ccsFWK;
    if (!W) return;
    W.t += dt;
    for (let k = W.shells.length - 1; k >= 0; k--) {
      let s = W.shells[k]; s.t -= dt;
      if (s.t <= 0) { let i3 = s.i * 3; W.L[s.i] = 0; ccsFWBurst(s.type, new H(W.P[i3], W.P[i3 + 1], W.P[i3 + 2]), s.col, s.col2); W.shells.splice(k, 1); }
    }
    let { P, V, C, S, A, L, ML, G, D, T, TT, F, C0, C1, SZ, K: Kd } = W, n = W.N, live = 0, emit = [], split = [];
    for (let i = 0; i < n; i++) {
      if (L[i] <= 0) { if (A[i] !== 0) { A[i] = 0; P[i * 3 + 1] = -9999; } continue; }
      live++;
      let i3 = i * 3, dr = Math.exp(-D[i] * dt);
      V[i3] *= dr; V[i3 + 1] = V[i3 + 1] * dr - 9.8 * 0.35 * G[i] * dt; V[i3 + 2] *= dr;
      P[i3] += V[i3] * dt; P[i3 + 1] += V[i3 + 1] * dt; P[i3 + 2] += V[i3 + 2] * dt;
      L[i] -= dt;
      if (L[i] <= 0 && F[i] & 4) { W.SP[i3] = P[i3]; W.SP[i3 + 1] = P[i3 + 1]; W.SP[i3 + 2] = P[i3 + 2]; split.push(i3); F[i] = 0; }
      let f = 1 - Math.max(0, L[i]) / ML[i], cf = Math.min(1, f * 1.4);
      C[i3] = C0[i3] + (C1[i3] - C0[i3]) * cf; C[i3 + 1] = C0[i3 + 1] + (C1[i3 + 1] - C0[i3 + 1]) * cf; C[i3 + 2] = C0[i3 + 2] + (C1[i3 + 2] - C0[i3 + 2]) * cf;
      let a = f < 0.06 ? f / 0.06 : Math.pow(1 - f, 1.3);
      if (F[i] & 2) a *= Math.random() < 0.45 ? 1.6 : 0.15;   // ประทัด: กะพริบระยิบ
      A[i] = a; S[i] = SZ[i] * (0.6 + 0.4 * (1 - f));
      if (T[i] > 0 && (TT[i] -= dt) <= 0) { TT[i] = T[i]; emit.push(i); }   // หางประกาย
    }
    for (let i of emit) {
      let i3 = i * 3, f = 1 - L[i] / ML[i], kd = Kd[i];
      let tc = kd === 2 || kd === 4 ? [1, 0.6 + Math.random() * 0.2, 0.25] : [C[i3] * 0.9 + 0.1, C[i3 + 1] * 0.9 + 0.1, C[i3 + 2] * 0.9 + 0.1];
      ccsFWAdd(P[i3], P[i3 + 1], P[i3 + 2], V[i3] * 0.08 + (Math.random() - 0.5) * 0.3, V[i3 + 1] * 0.08, V[i3 + 2] * 0.08 + (Math.random() - 0.5) * 0.3, kd === 2 ? 1.3 : kd === 4 ? 0.45 : kd === 6 ? 0.3 : 0.6, SZ[i] * (kd === 4 ? 0.8 : 0.6) * (1 - f * 0.5), tc, kd === 2 ? [0.5, 0.2, 0.03] : [tc[0] * 0.4, tc[1] * 0.25, tc[2] * 0.2], kd === 2 ? 1.2 : 0.6, 2.2, 0, 0, 5);
    }
    for (let i3 of split) for (let q = 0; q < 4; q++)   // ประทัด: ประกายแตกเปรี๊ยะต่อจากลูกแม่ (กะพริบขาวทอง)
      ccsFWAdd(W.SP[i3], W.SP[i3 + 1], W.SP[i3 + 2], (Math.random() - 0.5) * 3, (Math.random() - 0.5) * 3, (Math.random() - 0.5) * 3, 0.5 + Math.random() * 0.35, 0.75, [1, 0.95, 0.75], [1, 0.75, 0.35], 0.4, 2, 2, 0, 3);
    W.live = live;
    let ga = W.geo.attributes;
    ga.position.needsUpdate = ga.color.needsUpdate = ga.aSize.needsUpdate = ga.aAlpha.needsUpdate = !0;
    W.pts.material.uniforms.uScale.value = (typeof dn != "undefined" ? dn.domElement.height : 800) * 0.9;
    W.pts.visible = live > 0 || W.shells.length > 0;
    // ฟ้าสว่างวาบตอนพลุแตก (ปรับแสงรอบ ๆ ชั่วคราว ไม่เพิ่มไฟใหม่ในฉาก)
    if (!W.lights) { W.lights = []; K.traverse((o) => (o.isHemisphereLight || o.isAmbientLight) && W.lights.push([o, o.color.clone(), o.intensity])); }
    W.flash = Math.max(0, W.flash - dt * 2.4);
    for (let [o, c, it] of W.lights) {
      if (W.flash > 0.001) { o.userData.fwOn = 1; o.color.copy(c).lerp(W.flashC, Math.min(0.5, W.flash * 0.35)); o.intensity = o.userData.fwBase0 ?? it; o.intensity += W.flash * 0.35; }
      else if (o.userData.fwOn) { o.userData.fwOn = 0; o.color.copy(c); }
    }
  }
  // ---------- ตารางยิง ----------
  var CCS_FW_TYPES = ["peony", "double", "chrys", "willow", "palm", "ring", "crackle", "heart", "paw"],
    ccsFWShow = { t: 2, cd: null, lastNight: -1 };
  function ccsFWSite() {   // จุดยิง: เรือกลางทะเลหน้าหาด
    return [(Math.random() - 0.5) * 60, (typeof Rt != "undefined" ? Rt : 72) + 26 + Math.random() * 18];
  }
  function ccsFWRandom(n = 1) {
    for (let k = 0; k < n; k++) { let [x, zq] = ccsFWSite(), t = CCS_FW_TYPES[Math.floor(Math.random() * CCS_FW_TYPES.length)]; ccsFWLaunch(t, x, zq, 24 + Math.random() * 14); }
  }
  function ccsFWYear() { let d = new Date(); return String(d.getMonth() >= 6 ? d.getFullYear() + 1 : d.getFullYear()); }
  // โชว์ใหญ่หลังนับถอยหลัง: 45 วินาที ยิงถี่ขึ้นเรื่อย ๆ มีตัวเลขปี หัวใจ อุ้งเท้า และไฟนาเล่ระเบิดพร้อมกัน
  function ccsFWFinale(dt) {
    let S = ccsFWShow, f = S.fin;
    f.t += dt; f.next -= dt;
    if (!f.text && f.t > 0.2) { f.text = 1; ccsFWLaunch("text", 0, (Rt ?? 72) + 34, 30, [1, 0.85, 0.3], ccsFWYear()); }
    if (f.t > 4 && !f.paw) { f.paw = 1; ccsFWLaunch("paw", -16, (Rt ?? 72) + 32, 27, [1, 0.6, 0.85]); ccsFWLaunch("paw", 16, (Rt ?? 72) + 32, 27, [0.5, 0.8, 1]); }
    if (f.t > 10 && !f.heart) { f.heart = 1; ccsFWLaunch("heart", 0, (Rt ?? 72) + 30, 26); }
    if (f.next <= 0) { let k = f.t < 30 ? 1 + Math.floor(f.t / 12) : 3; f.next = Math.max(0.35, 1.3 - f.t * 0.025); ccsFWRandom(k); }
    if (f.t > 38 && !f.big) { f.big = 1; for (let k = 0; k < 9; k++) { let x = -32 + k * 8; ccsFWLaunch(k % 2 ? "willow" : "chrys", x, (Rt ?? 72) + 30, 28 + (k % 3) * 3); } }
    if (f.t > 45) S.fin = null;
  }
  // ---------- นับถอยหลังเที่ยงคืน + รางวัล ----------
  function ccsFWHud(txt, cls) {
    let d = document.getElementById("fwCd");
    d || ((d = document.createElement("div")), (d.id = "fwCd"), document.body.appendChild(d));
    if (!txt) { d.className = ""; return; }
    d.innerHTML = txt; d.className = "on " + (cls ?? ""); d.style.animation = "none"; void d.offsetWidth; d.style.animation = "";
  }
  function ccsFWCheer(txt) {   // ชาวเมืองใกล้ ๆ ตะโกนนับพร้อมกัน
    if (typeof ccsUmbRigs == "undefined" || !Le?.[0]) return;
    let P = Le[0].pos, n = 0;
    for (let r of ccsUmbRigs) if (r.root.parent && r.root.visible && r.root.position.distanceTo(P) < 22 && n++ < 4) rt(txt, r.root.position.clone().setY(r.root.position.y + 2.1), "big");
  }
  function ccsFWStartCd(sec, real) {
    let S = ccsFWShow;
    S.cd = { left: sec, shown: -1, real };
    ke("pop");
  }
  function ccsFWShowTick(dt) {
    ccsFWKTick(dt);
    let S = ccsFWShow, F = typeof ccsFestNow == "function" ? ccsFestNow() : null, out = !Se;
    if (S.fin) ccsFWFinale(dt);
    // นับถอยหลังจริงตามนาฬิกาเครื่อง: 31 ธ.ค. 23:59:50
    let now = new Date(), key = "ny" + (now.getFullYear() + 1);
    if (now.getMonth() === 11 && now.getDate() === 31 && now.getHours() === 23 && now.getMinutes() === 59 && now.getSeconds() >= 50 && !S.cd && !(z.nyReal ?? {})[key]) {
      (z.nyReal ??= {})[key] = 1; ccsFWStartCd(60 - now.getSeconds() - now.getMilliseconds() / 1000, 1);
    }
    if (!F || (F.id !== "newyear" && F.id !== "cny")) { S.cd && !S.cd.real && ((S.cd = null), ccsFWHud("")); return; }
    // v384: ปีใหม่ยิงพลุเฉพาะคืน 31 ธ.ค. กับ 1 ม.ค. ตามวันที่จริง · ตรุษจีนเฉพาะวันตรุษจีน
    let md = now.getMonth() * 100 + now.getDate(), fwDay = /[?&]fest=/.test(location.search) || (F.id === "newyear" ? md === 1131 || md === 1 : F.r && Math.abs(now - F.r[0] - 3.5 * 864e5) <= 432e5);
    if (!fwDay) { S.cd && !S.cd.real && ((S.cd = null), ccsFWHud("")); if (!S.cd) return; }
    // นับถอยหลังเที่ยงคืนในเกม (เฉพาะคืนที่มีพลุ)
    if (F.id === "newyear" && !S.cd && !S.fin && j.time > 1 - 10.5 / 900 && S.cdDay !== z.day) { S.cdDay = z.day; ccsFWStartCd((1 - j.time) * 900); }
    if (S.cd) {
      let c = S.cd; c.left -= dt;
      let n = Math.ceil(c.left);
      if (n !== c.shown && n > 0 && n <= 10) { c.shown = n; ccsFWHud(`<b>${n}</b>`, "num"); ke("pop"); ccsFWCheer(`${n}!`); }
      if (c.left <= 0) {
        S.cd = null; S.fin = { t: 0, next: 0.3 };
        ccsFWHud(`🎆 สวัสดีปีใหม่ ${ccsFWYear()}! 🎆<small>Happy New Year</small>`, "hny"); setTimeout(() => ccsFWHud(""), 6500);
        ccsFWCheer("🎉 สวัสดีปีใหม่!");
        out && ccsNYReward();
      }
      return;
    }
    // คืนปกติช่วงเทศกาล: พลุสุ่มทั้งคืน
    if (!out || S.fin || !(j.time > 0.8 || j.time < 0.15)) return;
    S.t -= dt;
    if (S.t < 0) { S.t = 4 + Math.random() * 6; ccsFWRandom(Math.random() < 0.3 ? 2 : 1); }
  }
  // ดูพลุนับถอยหลังกลางแจ้ง: ได้เงิน + หมวกปาร์ตี้ปีใหม่ (ครั้งแรก) + รูปลงอัลบั้ม
  function ccsNYReward() {
    let L = (z.ny332 ??= {}), first = !L.hat;
    z.money += 150; Ei(); ke("quest");
    if (first && typeof vd == "function") { L.hat = 1; ccsNYGive?.(); }
    rt(first ? "🎉 ดูพลุปีใหม่ +150💰 · ได้หมวกปาร์ตี้ปีใหม่!" : "🎉 ดูพลุปีใหม่ +150💰", Le[0].pos.clone().setY(2.4), "big");
    typeof ccsSnapSoon == "function" && ccsSnapSoon(`🎆 ดูพลุปีใหม่ ${ccsFWYear()}`, 1.2, "ny" + ccsFWYear());
  }
  // ---------- 🎉 หมวกปาร์ตี้ปีใหม่ (ได้จากการดูพลุนับถอยหลัง ไม่ขายในร้าน) ----------
  if (typeof KE != "undefined") KE.push(["Hat_NY_Party", "หมวกปาร์ตี้ปีใหม่", "🎉", 0]);
  var CCS_NOSHOP = new Set(["Hat_NY_Party"]);
  if (typeof CCS_STAT327 != "undefined") CCS_STAT327["cc:Hat_NY_Party"] = { charm: 3, det: 1 };
  if (typeof CCS_DESC != "undefined") CCS_DESC["cc:Hat_NY_Party"] = "หมวกกรวยปาร์ตี้ปีใหม่ทองวิบวับ ใส่แล้วนับถอยหลังได้ทุกวัน 3…2…1… กินข้าว! · ได้จากการดูพลุนับถอยหลังปีใหม่ (ไม่มีขายในร้าน)";
  if (typeof CCS_ICON327 != "undefined") CCS_ICON327["cc:Hat_NY_Party"] = ["v7_hat_ny_party", "หมวกปาร์ตี้ปีใหม่"];
  if (typeof CCS_NAME_PIC != "undefined") CCS_NAME_PIC["หมวกปาร์ตี้ปีใหม่"] = "v7_hat_ny_party";
  function ccsNYGive() {
    let h = (z.hats ??= []);
    h.includes("cc:Hat_NY_Party") || h.push("cc:Hat_NY_Party");
    typeof _t == "function" && _t(z);
  }
  function ccsNYTex() {   // ลายทางเฉียงทอง-กรมท่า มีดาวและตัวเลขปี
    if (ccsNYTex.t) return ccsNYTex.t;
    let c = document.createElement("canvas"); c.width = 512; c.height = 256;
    let g = c.getContext("2d"); g.fillStyle = "#1b2a6b"; g.fillRect(0, 0, 512, 256);
    for (let k = -8; k < 16; k++) { g.save(); g.translate(k * 64, 0); g.transform(1, 0, 0.6, 1, 0, 0); let gr = g.createLinearGradient(0, 0, 30, 0); gr.addColorStop(0, "#f7d36a"); gr.addColorStop(0.5, "#fff2b0"); gr.addColorStop(1, "#d9a531"); g.fillStyle = gr; g.fillRect(0, 0, 30, 256); g.restore(); }
    for (let k = 0; k < 260; k++) { g.fillStyle = Math.random() < 0.5 ? "rgba(255,255,255,.85)" : "rgba(255,220,120,.9)"; g.fillRect(Math.random() * 512, Math.random() * 256, 1.6, 1.6); }   // กากเพชร
    g.fillStyle = "#fff"; for (let k = 0; k < 14; k++) { let x = (k * 97) % 512, y = 30 + ((k * 53) % 190); g.font = "18px Mitr,sans-serif"; g.fillText("★", x, y); }
    let t = new ut(c); t.colorSpace = Ye; t.wrapS = t.wrapT = 1000; t.anisotropy = 4;
    return (ccsNYTex.t = t);
  }
  function ccsNYBandTex() {
    if (ccsNYBandTex.t) return ccsNYBandTex.t;
    let c = document.createElement("canvas"); c.width = 512; c.height = 64;
    let g = c.getContext("2d"), gr = g.createLinearGradient(0, 0, 0, 64); gr.addColorStop(0, "#ffe58a"); gr.addColorStop(0.5, "#e0a72a"); gr.addColorStop(1, "#ffe58a");
    g.fillStyle = gr; g.fillRect(0, 0, 512, 64); g.fillStyle = "#7a1b1b"; g.font = "900 40px Mitr, Arial, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
    for (let k = 0; k < 4; k++) g.fillText((k % 2 ? "HAPPY " : "") + ccsFWYear(), 64 + k * 128, 34);
    let t = new ut(c); t.colorSpace = Ye; t.wrapS = 1000;
    return (ccsNYBandTex.t = t);
  }
  function ccsHatNY(i, n) {
    let R0 = 0.4 * ccs323Sc(i), g = new J(), h = R0 * 1.55, r = R0 * 0.5,
      shell = ccs327M("nyCone", { map: ccsNYTex(), roughness: 0.35, metalness: 0.35, clearcoat: 0.6, sheen: 0.3, sheenColor: new ae(16777164) }, 1);
    let cone = new R(ccs323Geo("nyCone", () => { let q = new yt(1, 1, 48, 8, !0); q.translate(0, 0.5, 0); return q; }), shell);
    cone.scale.set(r, h, r); cone.material.side = Ke; cone.userData.seat = 1; g.add(cone);
    let band = new R(ccs323Geo("nyBand", () => new re(1.02, 1, 0.2, 48, 1, !0)), ccs327M("nyBand", { map: ccsNYBandTex(), roughness: 0.3, metalness: 0.55 }));
    band.scale.set(r, h * 0.55, r); band.position.y = h * 0.055; g.add(band);
    let rim = new R(ccs323Geo("nyRim", () => new vt(1, 0.06, 8, 48)), ccs327Plush(16777215)); rim.rotation.x = Math.PI / 2; rim.scale.setScalar(r * 1.03); rim.position.y = 0.004; g.add(rim);   // ขอบขนฟูขาว
    let pom = new R(ccs323Geo("nyPom", () => new Ps(1, 3)), ccs327Plush(16766287)); pom.scale.setScalar(R0 * 0.2); pom.position.y = h + R0 * 0.1; g.add(pom);
    // ริบบิ้นม้วน 3 เส้นห้อยจากยอด
    [[0xff4a8a, 0.4], [0x3ad4ff, 2.5], [0xfff06a, 4.4]].forEach(([col, a0], k) => {
      let pts = [];
      for (let q = 0; q <= 30; q++) { let u = q / 30, a = a0 + u * 9, rr = R0 * (0.05 + 0.07 * u); pts.push(new H(Math.cos(a0) * R0 * 0.35 * u + Math.cos(a) * rr, h + R0 * 0.05 - u * R0 * (0.9 + k * 0.12), Math.sin(a0) * R0 * 0.35 * u + Math.sin(a) * rr)); }
      g.add(new R(new Yi(new Xi(pts), 80, R0 * 0.012, 5, !1), ccs327M("nyRib" + k, { color: col, roughness: 0.25, metalness: 0.4 })));
    });
    g.rotation.z = -0.14;
    return ccs327Place(i, n, g, 0.05, -0.03, -0.12);
  }
  if (typeof CCS_HAT327 != "undefined") { CCS_HAT327.Hat_NY_Party = ccsHatNY; CCS_HAT327_FIT.Hat_NY_Party = ["s", 0.03]; }
