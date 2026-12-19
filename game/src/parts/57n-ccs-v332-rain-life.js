  // ===== v332: 🌧️ ฝนตกมีชีวิต — แอ่งน้ำสะท้อนฟ้ามีระลอกฝน · น้องเหยียบแล้วน้ำกระเด็น · กบและหอยทากออกมาตอนฝนตก · ภารกิจหน้าฝน =====
  var ccsRL = { wet: 0, init: !1, cx: 1e9, cz: 1e9, pud: [], crit: [], q: null, cool: 0, npcT: 0, critT: 0, hud: null },
    CCS_RL_MAXP = 48;
  function ccsRLRain() { return typeof co != "undefined" ? co.cur.r : 0; }
  function ccsRLHash(x, y) { let h = Math.imul(x * 73856093 ^ y * 19349663, 2654435761) >>> 0; return (h % 100000) / 100000; }
  // ---------- แอ่งน้ำ: InstancedMesh เดียว รูปทรงหยักตามค่าสุ่มของแต่ละแอ่ง ----------
  function ccsRLInit() {
    if (ccsRL.init) return;
    ccsRL.init = !0;
    let geo = new Te(2, 2, 1, 1); geo.rotateX(-Math.PI / 2);
    let seed = new Float32Array(CCS_RL_MAXP);
    geo.setAttribute("aSeed", new eo(seed, 1));
    let mat = new Qt({
      transparent: !0, depthWrite: !1, polygonOffset: !0, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
      uniforms: { uT: { value: 0 }, uRain: { value: 0 }, uWet: { value: 0 }, uSky: { value: new ae(0x8fa6bd) }, uDay: { value: 1 } },
      vertexShader: `attribute float aSeed; varying vec2 vUv; varying float vSeed; varying vec3 vW;
        void main(){ vUv = uv * 2.0 - 1.0; vSeed = aSeed; vec4 w = modelMatrix * instanceMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
      fragmentShader: `uniform float uT, uRain, uWet, uDay; uniform vec3 uSky; varying vec2 vUv; varying float vSeed; varying vec3 vW;
        float h1(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
        void main(){
          float a = atan(vUv.y, vUv.x), r = length(vUv);
          float edge = 0.72 + 0.12 * sin(a * 3.0 + vSeed * 6.3) + 0.07 * sin(a * 5.0 + vSeed * 17.0) + 0.04 * sin(a * 9.0 + vSeed * 31.0);
          edge *= mix(0.55, 1.0, uWet);
          float inner = 1.0 - smoothstep(edge - 0.06, edge, r), halo = 1.0 - smoothstep(edge, edge + 0.22, r);
          if (halo < 0.01) discard;
          // ระลอกฝน: แต่ละช่องมีหยดตกเป็นจังหวะ วงขยายแล้วจาง
          float rip = 0.0;
          vec2 g = vW.xz * 3.2;
          for (int k = 0; k < 2; k++) {
            vec2 c = floor(g + float(k) * 0.5), f = fract(g + float(k) * 0.5) - 0.5;
            float s = h1(c + vSeed), ph = fract(uT * (0.7 + s * 0.6) + s * 7.0);
            vec2 o = vec2(h1(c + 3.1), h1(c + 5.7)) - 0.5;
            float d = length(f - o * 0.6), rr = ph * 0.45;
            rip += (1.0 - ph) * (1.0 - ph) * smoothstep(0.022, 0.0, abs(d - rr)) * step(s, 0.7);
          }
          rip *= uRain;
          // สีสะท้อนฟ้า (มุมเฉียงสะท้อนมากขึ้น) + ไฮไลต์วาว ๆ
          vec3 V = normalize(cameraPosition - vW);
          float fr = 0.2 + 0.8 * pow(1.0 - max(V.y, 0.0), 2.2);   // มองชันเห็นพื้นเปียกเข้ม มองเฉียงสะท้อนฟ้า
          vec3 water = vec3(0.05, 0.06, 0.065);
          vec3 refl = mix(water, uSky * 1.02, fr) + rip * vec3(0.5) * (0.35 + 0.65 * uDay);
          vec3 wetGround = vec3(0.09, 0.075, 0.06);
          vec3 col = mix(wetGround, refl, inner);
          float alpha = inner * (0.62 + 0.3 * fr) + (halo - inner) * 0.28;
          gl_FragColor = vec4(col, alpha * uWet);
        }`,
    });
    let m = new di(geo, mat, CCS_RL_MAXP);
    m.count = 0; m.frustumCulled = !1; m.renderOrder = 1;
    K.add(m);
    ccsRL.mesh = m; ccsRL.seed = seed;
  }
  // จัดแอ่งน้ำรอบตัวน้องใหม่เมื่อเดินไกลออกไป (ตำแหน่งคงที่ตามช่องตาราง 6 ม.)
  function ccsRLPlace(px, pz) {
    let L = [], C = 6, R = 5;
    let gx = Math.round(px / C), gz = Math.round(pz / C);
    for (let a = -R; a <= R; a++) for (let b = -R; b <= R; b++) {
      let cx = gx + a, cz = gz + b, h = ccsRLHash(cx, cz);
      if (h > 0.42) continue;
      let x = (cx + ccsRLHash(cx + 7, cz) - 0.5) * C, zq = (cz + ccsRLHash(cx, cz + 9) - 0.5) * C, r = 0.45 + ccsRLHash(cx + 3, cz + 5) * 0.75;
      if ((x - px) ** 2 + (zq - pz) ** 2 > 32 * 32) continue;
      if (zq > (typeof Rt != "undefined" ? Rt : 72) - 9) continue;   // ทรายริมทะเลซึมน้ำ ไม่มีแอ่ง
      if (typeof ccsFree == "function" && (!ccsFree(x, zq, r * 0.9) || !ccsFree(x + r * 0.6, zq, 0.2) || !ccsFree(x - r * 0.6, zq, 0.2))) continue;
      let y = typeof b4 == "function" ? b4(x, zq) : 0;
      if (Math.abs((typeof b4 == "function" ? b4(x + r, zq) : 0) - y) > 0.05 || Math.abs((typeof b4 == "function" ? b4(x, zq + r) : 0) - y) > 0.05) continue;   // พื้นเอียง/ขั้นบันได ไม่มีแอ่ง
      L.push({ x, z: zq, y: y + 0.012, r, s: h * 7.13 % 1, cool: 0, id: cx * 10007 + cz });
      if (L.length >= CCS_RL_MAXP) break;
    }
    ccsRL.pud = L;
    let m = ccsRL.mesh, M = new Oe();
    L.forEach((p, k) => { M.makeScale(p.r, 1, p.r * (0.8 + p.s * 0.4)); M.premultiply(new Oe().makeRotationY(p.s * 6.28)); M.setPosition(p.x, p.y, p.z); m.setMatrixAt(k, M); ccsRL.seed[k] = p.s; });
    m.count = L.length; m.instanceMatrix.needsUpdate = !0; m.geometry.attributes.aSeed.needsUpdate = !0;
    ccsRL.cx = px; ccsRL.cz = pz;
  }
  function ccsRLInPud(x, zq, k = 0.85) {
    let w = Math.max(0.55, ccsRL.wet);
    for (let p of ccsRL.pud) { let rr = p.r * k * w; if ((x - p.x) ** 2 + (zq - p.z) ** 2 < rr * rr) return p; }
    return null;
  }
  // ---------- น้ำกระเด็น ----------
  function ccsRLSplash(p, big) {
    typeof ccsWSplash == "function" && ccsWSplash(new H(p.x, 0, p.z), p.y, big);
    typeof kp == "function" && kp(_i(), Math.min(0.55, 0.2 + big * 0.3));
  }
  // ---------- กบ ----------
  // ผิวกบ: สีไล่ตามตำแหน่ง (หลังเขียวเข้มมีจุด ข้างตัวเขียวอ่อน ท้องครีม) ทำเป็นสีต่อจุดบนตัวเดียว ไม่แปะชิ้นซ้อน
  function ccsRLFrogGeo(key, sx, sy, sz) {
    return ccs323Geo("rlFrog" + key, () => {
      let g = new we(1, 36, 24), P = g.attributes.position, C = [];
      let top = new ae(0x3f8a2a), side = new ae(0x8cc23c), bel = new ae(0xe9edb6), spot = new ae(0x24521a), c = new ae();
      for (let k = 0; k < P.count; k++) {
        let x = P.getX(k), y = P.getY(k), zq = P.getZ(k);
        if (y < 0) P.setY(k, y * 0.55);   // ท้องแบน
        let t = (y + 1) / 2;
        c.copy(bel).lerp(side, Math.min(1, Math.max(0, (t - 0.32) * 3.5))).lerp(top, Math.min(1, Math.max(0, (t - 0.62) * 3.2)));
        let n = Math.sin(x * 9.1 + zq * 3.7) * Math.sin(zq * 8.3 - x * 2.9) * Math.sin(y * 7.7 + 1.3);
        t > 0.6 && n > 0.32 && c.lerp(spot, 0.85);
        Math.abs(x) > 0.55 && Math.abs(x) < 0.68 && t > 0.6 && c.lerp(new ae(0xc9d96a), 0.5);   // สันข้างหลังสีอ่อน
        C.push(c.r, c.g, c.b);
      }
      g.setAttribute("color", new Fe(C, 3)); g.scale(sx, sy, sz); g.computeVertexNormals();
      return g;
    });
  }
  function ccsRLFrog() {
    let g = new J(), body = new J(); g.add(body);
    let skin = ccsRLFrog.m || (ccsRLFrog.m = new Kn({ vertexColors: !0, roughness: 0.32, clearcoat: 1, clearcoatRoughness: 0.12 })),
      leg = ccsRLFrog.l || (ccsRLFrog.l = new Kn({ color: 0x5c9e32, roughness: 0.35, clearcoat: 0.9 })),
      belly = ccsRLFrog.b || (ccsRLFrog.b = new Kn({ color: 0xe9edb6, roughness: 0.4, clearcoat: 0.7 })),
      eyeW = ccsRLFrog.e || (ccsRLFrog.e = new Kn({ color: 0xd9b23a, roughness: 0.08, clearcoat: 1 })),
      pup = ccsRLFrog.p || (ccsRLFrog.p = new Kn({ color: 0x050505, roughness: 0.05, clearcoat: 1 })),
      lid = ccsRLFrog.d || (ccsRLFrog.d = new Kn({ color: 0x3f8a2a, roughness: 0.35, clearcoat: 0.8 }));
    let sp = (r, w, s) => new we(r, w, s);
    let b = new R(ccsRLFrogGeo("b", 0.052, 0.036, 0.066), skin); b.position.set(0, 0.034, -0.008); b.rotation.x = 0.12; body.add(b);
    let hd = new R(ccsRLFrogGeo("h", 0.048, 0.03, 0.042), skin); hd.position.set(0, 0.045, 0.045); hd.rotation.x = -0.08; body.add(hd);
    let lip = new R(new vt(0.04, 0.0022, 6, 30, Math.PI * 1.05), new X({ color: 0x223a14, roughness: 0.5 })); lip.rotation.set(Math.PI / 2 + 0.12, 0, Math.PI * 0.975); lip.scale.set(1, 1.05, 1); lip.position.set(0, 0.041, 0.05); body.add(lip);
    for (let s2 of [-1, 1]) {
      let eg = new J(); eg.position.set(s2 * 0.026, 0.066, 0.056); body.add(eg);
      let e = new R(sp(1, 18, 14), eyeW); e.scale.setScalar(0.0145); eg.add(e);
      let p = new R(sp(1, 12, 8), pup); p.scale.set(0.009, 0.0055, 0.006); p.position.set(s2 * 0.006, 0.002, 0.011); eg.add(p);
      let l = new R(new we(1, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.42), lid); l.scale.setScalar(0.0158); l.rotation.x = -0.2; eg.add(l);   // เปลือกตาบน
      let ns = new R(sp(1, 6, 4), new X({ color: 0x1b2a10 })); ns.scale.setScalar(0.0018); ns.position.set(s2 * 0.009, 0.055, 0.084); body.add(ns);   // รูจมูก
      // ขาหลัง: ต้นขา แข้ง เท้ายาวมีนิ้วพังผืด 4 นิ้ว (พับข้างตัวแบบกบนั่ง)
      let th = new R(sp(1, 16, 10), leg); th.scale.set(0.017, 0.016, 0.036); th.position.set(s2 * 0.045, 0.024, -0.03); th.rotation.set(0.2, s2 * 0.5, 0); body.add(th);
      let sh = new R(sp(1, 12, 8), leg); sh.scale.set(0.01, 0.01, 0.03); sh.position.set(s2 * 0.054, 0.012, 0.0); sh.rotation.set(-0.15, -s2 * 0.35, 0); body.add(sh);
      for (let q = 0; q < 4; q++) { let a = -0.5 + q * 0.33, toe = new R(new re(0.0022, 0.0028, 0.03, 5), leg); toe.rotation.set(Math.PI / 2, 0, 0); toe.position.set(s2 * (0.06 + Math.sin(a) * 0.012), 0.004, 0.02 + Math.cos(a) * 0.016); toe.rotation.y = a * s2; body.add(toe); let tp = new R(sp(1, 6, 4), leg); tp.scale.setScalar(0.0034); tp.position.set(s2 * (0.06 + Math.sin(a) * 0.026), 0.004, 0.034 + Math.cos(a) * 0.012); body.add(tp); }
      let web = new R(new re(0.022, 0.016, 0.002, 12, 1, !1, s2 > 0 ? -0.6 : Math.PI - 0.6, 1.2), leg); web.position.set(s2 * 0.058, 0.003, 0.018); body.add(web);
      // ขาหน้าเรียว มีนิ้ว 4 นิ้วปลายกลม
      let fl = new R(new re(0.0045, 0.0055, 0.03, 8), leg); fl.position.set(s2 * 0.03, 0.017, 0.058); fl.rotation.set(0.25, 0, s2 * 0.25); body.add(fl);
      for (let q = 0; q < 4; q++) { let a = -0.6 + q * 0.4, tp = new R(sp(1, 6, 4), leg); tp.scale.set(0.0035, 0.002, 0.0035); tp.position.set(s2 * 0.034 + Math.sin(a) * 0.009, 0.002, 0.066 + Math.cos(a) * 0.009); body.add(tp); }
    }
    let sac = new R(sp(1, 14, 10), belly); sac.scale.setScalar(0.001); sac.position.set(0, 0.03, 0.07); body.add(sac);   // ถุงเสียงใต้คาง (พองตอนร้อง)
    g.traverse((o) => o.isMesh && (o.castShadow = !0));
    g.userData = { body, sac };
    g.scale.setScalar(1.6);
    return g;
  }
  function ccsRLCroak(dist) {
    let ac = typeof _i == "function" ? _i() : null;
    if (!ac || dist > 14) return;
    let t = ac.currentTime, v = 0.06 * Math.max(0.15, 1 - dist / 14);
    for (let k = 0; k < 2; k++) {
      let o = ac.createOscillator(), g = ac.createGain(), m = ac.createOscillator(), mg = ac.createGain(), t0 = t + k * 0.22;
      o.type = "sawtooth"; o.frequency.setValueAtTime(190 - k * 25, t0); o.frequency.exponentialRampToValueAtTime(140, t0 + 0.16);
      m.frequency.value = 38; mg.gain.value = 0.5; m.connect(mg).connect(g.gain);
      g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(v, t0 + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.18);
      let f = ac.createBiquadFilter(); f.type = "lowpass"; f.frequency.value = 900;
      o.connect(f).connect(g).connect(ac.destination); o.start(t0); o.stop(t0 + 0.2); m.start(t0); m.stop(t0 + 0.2);
    }
  }
  // ---------- หอยทาก: เปลือกเกลียวจริง (ท่อหมุนวนขยายขนาด) ลายทาง · ตัวนิ่มยืดหด · หนวดตา ----------
  function ccsRLShellGeo() {
    if (ccsRLShellGeo.g) return ccsRLShellGeo.g;
    let pos = [], col = [], idx = [], NU = 90, NV = 14, turns = 2.6;
    for (let i = 0; i <= NU; i++) {
      let u = i / NU, a = u * turns * Math.PI * 2, gr = Math.exp(u * 1.9) / Math.exp(1.9), R = 0.05 * gr, tr = 0.028 * gr + 0.002,
        cx = Math.cos(a) * R, cy = Math.sin(a) * R, cz = -0.02 * (1 - u), sb = Math.sin(u * turns * 6.2832 * 3.0), band = 1 - Math.min(1, Math.max(0, (sb + 0.2) * 2.5));   // แถบสีเข้มชัด 3 เส้นต่อรอบเกลียว
      for (let j = 0; j <= NV; j++) {
        let v = (j / NV) * Math.PI * 2, nx = Math.cos(a) * Math.cos(v), ny = Math.sin(a) * Math.cos(v), nz = Math.sin(v);
        pos.push(cx + nx * tr, cy + ny * tr, cz + nz * tr * 0.9);
        let line = Math.abs(Math.sin(v * 0.5 + 0.3)) > 0.97 ? 0.45 : 1, ring = 0.5 + 0.5 * Math.sin(u * 140);   // ลายทางเข้ม-อ่อน + เส้นเกลียว + ริ้วการเติบโต
        let c = [0.32 + 0.6 * band, 0.17 + 0.5 * band, 0.08 + 0.38 * band].map((q) => q * line * (0.9 + 0.1 * ring));
        col.push(c[0] * (0.7 + 0.3 * u), c[1] * (0.7 + 0.3 * u), c[2] * (0.75 + 0.25 * u));
      }
    }
    for (let i = 0; i < NU; i++) for (let j = 0; j < NV; j++) { let a = i * (NV + 1) + j, b = a + NV + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
    let g = new qe(); g.setAttribute("position", new Fe(pos, 3)); g.setAttribute("color", new Fe(col, 3)); g.setIndex(idx); g.computeVertexNormals();
    return (ccsRLShellGeo.g = g);
  }
  function ccsRLSnail() {
    let g = new J(), body = new J(); g.add(body);
    let flesh = ccsRLSnail.m || (ccsRLSnail.m = new Kn({ color: 0x9a8063, roughness: 0.28, clearcoat: 1, clearcoatRoughness: 0.15, sheen: 0.5, sheenColor: new ae(0xd9c4a5) })),
      shellM = ccsRLSnail.s || (ccsRLSnail.s = new Kn({ vertexColors: !0, roughness: 0.35, clearcoat: 0.8 })),
      dark = ccsRLSnail.d || (ccsRLSnail.d = new X({ color: 0x2a2018, roughness: 0.3 }));
    let foot = new R(new we(1, 20, 12), flesh); foot.scale.set(0.022, 0.012, 0.075); foot.position.set(0, 0.011, 0.005); body.add(foot);
    let neck = new R(new we(1, 16, 10), flesh); neck.scale.set(0.016, 0.02, 0.022); neck.position.set(0, 0.024, 0.058); body.add(neck);
    let stalks = [];
    for (let s2 of [-1, 1]) {
      let st = new J(); st.position.set(s2 * 0.007, 0.036, 0.066); st.rotation.set(0.5, 0, s2 * 0.35); body.add(st);
      let c = new R(new re(0.0022, 0.003, 0.03, 6), flesh); c.position.y = 0.015; st.add(c);
      let e = new R(new we(0.0042, 8, 6), dark); e.position.y = 0.031; st.add(e);
      stalks.push(st);
    }
    let shell = new R(ccsRLShellGeo(), shellM); shell.rotation.y = Math.PI / 2; shell.position.set(0, 0.052, -0.012); shell.scale.setScalar(0.62); g.add(shell);
    g.traverse((o) => o.isMesh && (o.castShadow = !0));
    g.userData = { body, stalks, foot, shell };
    g.scale.setScalar(1.5);
    return g;
  }
  // ---------- ปล่อย/เก็บสัตว์หน้าฝน ----------
  function ccsRLSpawnCrit(px, pz) {
    let C = ccsRL.crit, nF = C.filter((c) => c.k === "frog").length, nS = C.length - nF;
    for (let tries = 0; tries < 6 && (nF < 5 || nS < 7); tries++) {
      let frog = nF < 5 && (nS >= 7 || Math.random() < 0.45), x, zq;
      if (frog && ccsRL.pud.length) { let p = ccsRL.pud[Math.floor(Math.random() * ccsRL.pud.length)]; let a = Math.random() * 6.28; x = p.x + Math.cos(a) * (p.r + 0.3); zq = p.z + Math.sin(a) * (p.r + 0.3); }
      else { let a = Math.random() * 6.28, r = 6 + Math.random() * 14; x = px + Math.cos(a) * r; zq = pz + Math.sin(a) * r; }
      if (zq > (Rt ?? 72) - 8 || (typeof ccsFree == "function" && !ccsFree(x, zq, 0.25))) continue;
      if (Le?.[0] && Math.hypot(x - Le[0].pos.x, zq - Le[0].pos.z) < 3) continue;
      let g = frog ? ccsRLFrog() : ccsRLSnail(), y = typeof b4 == "function" ? b4(x, zq) : 0;
      g.position.set(x, y, zq); g.rotation.y = Math.random() * 6.28; K.add(g);
      C.push({ k: frog ? "frog" : "snail", g, t: Math.random() * 3, nx: 1 + Math.random() * 3, hop: null, fade: 0, hide: 0, id: Math.random() });
      frog ? nF++ : nS++;
    }
  }
  function ccsRLCritTick(dt, t) {
    let d = Le?.[0], P = d?.pos;
    for (let k = ccsRL.crit.length - 1; k >= 0; k--) {
      let c = ccsRL.crit[k], g = c.g, U = g.userData, dist = P ? Math.hypot(g.position.x - P.x, g.position.z - P.z) : 99;
      let leave = ccsRL.wet < 0.3 || dist > 42 || Se;
      c.fade = Math.max(0, Math.min(1, c.fade + (leave ? -dt * 0.8 : dt * 1.5)));
      if (leave && c.fade <= 0) { K.remove(g); ccsRL.crit.splice(k, 1); continue; }
      let sc = (c.k === "frog" ? 1.6 : 1.5) * (0.2 + 0.8 * c.fade);
      g.scale.setScalar(sc); g.visible = !Se;
      if (c.k === "frog") {
        c.t += dt;
        if (c.hop) {   // กระโดดโค้ง
          c.hop.t += dt; let f = Math.min(1, c.hop.t / c.hop.d);
          g.position.x = c.hop.a.x + (c.hop.b.x - c.hop.a.x) * f; g.position.z = c.hop.a.z + (c.hop.b.z - c.hop.a.z) * f;
          g.position.y = c.hop.a.y + (c.hop.b.y - c.hop.a.y) * f + Math.sin(f * Math.PI) * c.hop.h;
          U.body.rotation.x = -0.5 * Math.sin(f * Math.PI);
          if (f >= 1) { c.hop = null; U.body.rotation.x = 0; ccsRLInPud(g.position.x, g.position.z, 1) && ccsRLSplash({ x: g.position.x, y: g.position.y, z: g.position.z }, 0.15); }
        } else {
          let scared = dist < 1.6 && (d.spd ?? 0) > 0.3;
          if (scared || c.t > c.nx) {
            c.t = 0; c.nx = 2 + Math.random() * 4;
            let a = scared ? Math.atan2(g.position.x - P.x, g.position.z - P.z) + (Math.random() - 0.5) : g.rotation.y + (Math.random() - 0.5) * 2.2, L = scared ? 1.1 + Math.random() * 0.6 : 0.4 + Math.random() * 0.5;
            let bx = g.position.x + Math.sin(a) * L, bz = g.position.z + Math.cos(a) * L;
            if (typeof ccsFree != "function" || ccsFree(bx, bz, 0.15)) { g.rotation.y = a; c.hop = { a: g.position.clone(), b: new H(bx, typeof b4 == "function" ? b4(bx, bz) : 0, bz), t: 0, d: 0.32 + L * 0.1, h: 0.12 + L * 0.12 }; }
          }
          // ร้องอ๊บ ๆ: ถุงใต้คางพอง
          c.cr = (c.cr ?? Math.random() * 6) - dt;
          if (c.cr < 0) { c.cr = 4 + Math.random() * 7; c.sing = 0.5; ccsRLCroak(dist); }
          c.sing = Math.max(0, (c.sing ?? 0) - dt);
          let s = c.sing > 0 ? Math.abs(Math.sin(c.sing * Math.PI * 4)) : 0;
          U.sac.scale.setScalar(0.001 + s * 0.02);
          U.body.scale.y = 1 + Math.sin(t * 5 + c.id * 9) * 0.025;   // หายใจ
        }
      } else {
        // หอยทาก: คลานช้า ๆ ตัวยืดหด หนวดส่าย · น้องเข้าใกล้ → หดเข้าเปลือก
        let hideNow = dist < 0.9;
        c.hide = Math.max(0, Math.min(1, c.hide + (hideNow ? dt * 3 : -dt * 0.4)));
        let out = 1 - c.hide, wave = Math.sin(t * 2.2 + c.id * 9);
        U.body.scale.set(1, 0.3 + 0.7 * out, (0.35 + 0.65 * out) * (1 + wave * 0.06));
        U.stalks.forEach((s, q) => { s.scale.setScalar(0.05 + 0.95 * out); s.rotation.z = (q ? 1 : -1) * (0.35 + Math.sin(t * 1.3 + q * 2 + c.id) * 0.18); });
        if (out > 0.9) {
          let v = 0.012 * (1 + wave * 0.5) * dt, nx = g.position.x + Math.sin(g.rotation.y) * v, nz = g.position.z + Math.cos(g.rotation.y) * v;
          if (typeof ccsFree != "function" || ccsFree(nx, nz, 0.12)) { g.position.x = nx; g.position.z = nz; } else g.rotation.y += 1.2;
          Math.random() < dt * 0.05 && (g.rotation.y += (Math.random() - 0.5) * 0.8);
        }
      }
    }
  }
  // ---------- ภารกิจหน้าฝน ----------
  function ccsRLQ() {
    let day = z.day ?? 0, q = (z.rain332 ??= {});
    q.day !== day && ((q.day = day), (q.pud = null), (q.pudDone = 0), (q.frogs = 0), (q.snails = 0), (q.seen = 0), (q.spotDone = 0));
    return q;
  }
  function ccsRLHud() {
    let el = ccsRL.hud || (ccsRL.hud = document.getElementById("rainQ"));
    if (!el) { el = document.createElement("div"); el.id = "rainQ"; document.body.appendChild(el); ccsRL.hud = el; }
    let q = ccsRLQ(), raining = ccsRLRain() > 0.12 && !Se && ccsRL.wet > 0.25;
    if (!raining || (q.pudDone && q.spotDone)) { el.className = ""; return; }
    let pud = q.pudDone ? "💦 กระโดดแอ่งน้ำ ✅" : q.pud ? `💦 กระโดดแอ่งน้ำ <b>${q.pud.hit.length}/10</b> · ${Math.max(0, Math.ceil(q.pud.left))} วิ` : "💦 เหยียบแอ่งน้ำเพื่อเริ่มท้ากระโดด 10 แอ่ง";
    let spot = q.spotDone ? "🐸🐌 ทักทายครบ ✅" : `🐸 ${Math.min(3, q.frogs)}/3 · 🐌 ${Math.min(3, q.snails)}/3`;
    el.innerHTML = `<b>🌧️ ภารกิจหน้าฝน</b><span>${pud}</span><span>${spot}</span>`;
    el.className = "on";
  }
  function ccsRLPudHit(p) {
    let q = ccsRLQ();
    if (q.pudDone || ccsRLRain() < 0.12) return;
    if (!q.pud) { if ((q.retry ?? 0) > performance.now()) return; q.pud = { hit: [], left: 90 }; rt("💦 ท้ากระโดดแอ่งน้ำ 10 แอ่งใน 90 วิ!", Le[0].pos.clone().setY(1.6), "big"); }
    if (q.pud.hit.includes(p.id)) return;
    q.pud.hit.push(p.id);
    rt(`💦 ${q.pud.hit.length}/10`, new H(p.x, p.y + 1.1, p.z));
    if (q.pud.hit.length >= 10) {
      q.pudDone = 1; q.pud = null; z.money += 80; Ei(); ke("quest");
      rt("🏅 นักกระโดดแอ่งน้ำ! +80💰", Le[0].pos.clone().setY(2), "big");
      typeof ccsSnapSoon == "function" && ccsSnapSoon("💦 กระโดดแอ่งน้ำครบ 10 แอ่งตอนฝนตก", 0.5, "rainpud" + z.day);
    }
  }
  function ccsRLSpotDone(q) {
    if (q.spotDone || q.frogs < 3 || q.snails < 3) return;
    q.spotDone = 1; z.money += 60; Ei(); ke("quest");
    rt("🔎 นักสำรวจหน้าฝน! +60💰", Le[0].pos.clone().setY(2), "big");
    typeof ccsSnapSoon == "function" && ccsSnapSoon("🐸🐌 ทักทายกบและหอยทากหน้าฝน", 0.5, "rainspot" + z.day);
  }
  function ccsRainAct(d) {
    if (Se || !ccsRL.crit.length) return !1;
    for (let c of ccsRL.crit) {
      if (c.fade < 0.7 || c.g.position.distanceTo(d.pos) > 1.2) continue;
      let frog = c.k === "frog";
      return (
        nt(frog ? "🐸 ทักทายน้องกบ" : "🐌 ดมน้องหอยทาก", () => {
          typeof ccsActPose == "function" && ccsActPose("sniff", 1.2);
          let q = ccsRLQ(), fresh = !c.met;
          c.met = 1;
          if (frog) { c.sing = 0.6; ccsRLCroak(1); c.t = c.nx; rt("🐸 อ๊บ ๆ!", c.g.position.clone().setY(c.g.position.y + 0.6)); fresh && q.frogs++; }
          else { c.hide = 1; rt("🐌 หดเข้าเปลือกแล้ว", c.g.position.clone().setY(c.g.position.y + 0.5)); fresh && q.snails++; }
          if (fresh) { z.money += 5; Ei(); ke("coin"); }
          ccsRLSpotDone(q);
        }),
        !0
      );
    }
    return !1;
  }
  // ---------- รวม ----------
  function ccsRainLifeTick(dt, t) {
    let d = Le?.[0];
    if (!d) return;
    let r = ccsRLRain(), raining = r > 0.12;
    ccsRL.wet = Math.max(0, Math.min(1, ccsRL.wet + (raining ? dt / 40 : -dt / 150)));
    if (ccsRL.wet <= 0 && !ccsRL.init) return;
    ccsRLInit();
    let P = d.pos;
    if (Math.hypot(P.x - ccsRL.cx, P.z - ccsRL.cz) > 6) ccsRLPlace(P.x, P.z);
    let u = ccsRL.mesh.material.uniforms;
    u.uT.value = t; u.uRain.value = Math.min(1, r * 1.4); u.uWet.value = ccsRL.wet;
    K.fog && u.uSky.value.copy(K.fog.color);
    u.uDay.value = typeof j != "undefined" ? Math.max(0, Math.sin((j.time - 0.25) * Math.PI * 2)) : 1;
    ccsRL.mesh.visible = ccsRL.wet > 0.01 && !Se;
    if (Se || ccsRL.wet < 0.25) { ccsRL.crit.length && ccsRLCritTick(dt, t); ccsRLHud(); return; }
    // น้องเหยียบแอ่ง: เดิน/วิ่งผ่าน → น้ำกระเด็น · กระโดดลงแอ่ง → กระเด็นแรง (นับภารกิจ)
    let land = (ccsRL.prevJy ?? 0) > 0.18 && (j.jy ?? 0) < 0.03;
    ccsRL.prevJy = j.jy ?? 0;
    let p = (j.jy ?? 0) < 0.05 && ccsRLInPud(P.x, P.z);
    if (p && (land || ((d.spd ?? 0) > 0.6 && t - p.cool > 0.32))) {
      p.cool = t;
      ccsRLSplash(p, land ? 1.0 : 0.3 + Math.min(0.4, (d.spd ?? 0) * 0.06));
      land && rt("💦 จ๋อม!", P.clone().setY(1.2));
      !(ccsSetOn?.("rain") || ccsHG?.("rain")) && (z.clean = Math.max(0, (z.clean ?? 100) - (land ? 1.2 : 0.35)));   // โคลนกระเด็นใส่ขา (ชุดกันฝน/บูตกันได้)
      ccsRLPudHit(p);
    }
    // ชาวเมืองเดินเหยียบแอ่ง → น้ำกระเด็นเบา ๆ
    if ((ccsRL.npcT -= dt) < 0 && typeof ccsUmbRigs != "undefined") {
      ccsRL.npcT = 0.2;
      for (let rg of ccsUmbRigs) {
        if (!rg.root.parent || !rg.root.visible || (rg.mv && !rg.mv.on)) continue;
        let q = rg.root.position;
        if (Math.abs(q.x - P.x) > 18 || Math.abs(q.z - P.z) > 18) continue;
        let pp = ccsRLInPud(q.x, q.z, 0.8);
        pp && t - (rg.rlT ?? 0) > 0.6 && ((rg.rlT = t), ccsWSplash?.(new H(q.x, 0, q.z), pp.y, 0.22));
      }
    }
    // ภารกิจกระโดดแอ่ง: นับเวลา
    let q = ccsRLQ();
    if (q.pud) { q.pud.left -= dt; if (q.pud.left <= 0) { rt(`💦 หมดเวลา (${q.pud.hit.length}/10) ลองใหม่ได้`, P.clone().setY(1.8), "big"); q.pud = null; q.retry = performance.now() + 15000; } }
    // กบ/หอยทาก
    if ((ccsRL.critT -= dt) < 0) { ccsRL.critT = 1.5; ccsRL.wet > 0.45 && raining && ccsRLSpawnCrit(P.x, P.z); }
    ccsRLCritTick(dt, t);
    ccsRLHud();
  }
