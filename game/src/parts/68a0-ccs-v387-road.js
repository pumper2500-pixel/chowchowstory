  // ===== v387: ถนนเมนหลักปูใหม่ — ยางมะตอยเข้มสะอาด เส้นจราจรคมทุกระยะ (คำนวณในเชดเดอร์ ไม่ใช้ภาพยืด) + ฟุตบาทกระเบื้องแปดเหลี่ยม แถบดินเผา แถบเบรลล์ คันหินแกรนิต =====
  const RD = { M: 2.664, night: { value: 0 } };   // M = ขนาดจริงของลายกระเบื้อง 8×8 แผ่น (แผ่นละ 33.3 ซม.)
  // เส้นจราจรถนนใหญ่: x ตามยาว z ข้ามถนน · เลนกลางเลน ±1.55 ±4.65 · ปากซอย x=-92, 31.5 (ฝั่ง z ลบ)
  const RD_GLSL = `
uniform float uRdN; varying vec2 vRd;
float rdBx(float p,float a,float b,float w){return clamp((min(p+.5*w,b)-max(p-.5*w,a))/w,0.,1.);}
float rdPl(float p,float per,float len,float w){float a=(p-.5*w)/per,b=(p+.5*w)/per,d=len/per;return clamp(((floor(b)*d+min(fract(b),d))-(floor(a)*d+min(fract(a),d)))/(b-a),0.,1.);}
vec3 rdMark(vec2 p){   // x = สีขาว, y = สีเหลือง, z = หมุดสะท้อนแสง
  float x=p.x,z=p.y,wx=max(fwidth(x),1e-3),wz=max(fwidth(z),1e-3),ax=abs(x),az=abs(z),W=0.,Y=0.;
  float jd=min(abs(x+92.),abs(x-31.5)),jn=rdBx(jd,-1.,5.9,wx),far=1.-rdBx(ax,-1.,4.,wx);
  float ed=rdBx(az,5.76,5.90,wz)*(1.-rdBx(ax,-1.,2.9,wx)); W=max(W,ed*(z<0.?mix(1.,rdPl(x,1.2,.6,wx),jn):1.));
  float sol=rdBx(ax,4.,25.,wx); W=max(W,rdBx(az,3.035,3.165,wz)*far*mix(rdPl(x,6.,3.,wx),1.,sol));
  Y=rdBx(az,.075,.205,wz)*far*mix(1.,rdPl(x,1.5,.75,wx),jn);
  W=max(W,rdPl(z+.225,.9,.45,wz)*rdBx(az,-1.,5.66,wz)*rdBx(ax,-1.,2.4,wx));
  W=max(W,rdBx(ax,3.55,3.95,wx)*(x*z<0.?1.:0.)*rdBx(az,.32,5.66,wz));
  float sx=rdPl(x+1.5+.06,6.,.12,wx)*step(5.,ax),st=max(rdBx(az,-1.,.045,wz)*rdPl(x+.06,3.,.12,wx)*step(5.,ax)*(1.-jn),rdBx(az,3.04,3.16,wz)*sx*(1.-sol));
  return vec3(W,Y,st);
}
`;
  // ผิวยางมะตอยใหม่: เม็ดหินละเอียดสม่ำเสมอ ไม่มีรอยล้อ รอยแตก รอยปะ
  function rdAsTex() {
    return RD.at ??= skTex(1024, (c, h, S) => { const r = arRnd(387); c.fillStyle = "#64676d"; c.fillRect(0, 0, S, S);
      for (let i = 0; i < 60000; i++) { const x = r() * S, y = r() * S, v = r(), s = 1 + r() * 1.9; c.fillStyle = v < .55 ? `rgba(40,42,48,${.10 + v * .34})` : `rgba(176,179,186,${(v - .5) * .46})`; c.fillRect(x, y, s, s); const g = v * 255 | 0; h.fillStyle = `rgba(${g},${g},${g},.45)`; h.fillRect(x, y, s + .5, s + .5); } }, 1.0, 1024).map((t) => (t.repeat.set(2, 2), t));
  }
  function rdAsMat() { return RD.am ??= (() => { const [t, n] = rdAsTex(), m = new X({ map: t, normalMap: n, normalScale: new me(.55, .55), roughness: .9, metalness: 0, emissive: 0x2c3444, emissiveIntensity: 0 }); m.name = "rdAsphalt"; return m; })(); }
  function rdRoadMat() {
    return RD.rm ??= (() => { const m = rdAsMat().clone(); m.name = "rdRoad"; m.onBeforeCompile = (s) => { s.uniforms.uRdN = RD.night; s.vertexShader = "varying vec2 vRd;\n" + s.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\nvRd=(modelMatrix*vec4(position,1.)).xz;");
      s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\n" + RD_GLSL).replace("#include <map_fragment>", "#include <map_fragment>\nvec3 rdK=rdMark(vRd);float rdP=max(rdK.x,rdK.y);{vec3 g9=diffuseColor.rgb/.135;diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(.86,.86,.83),vec3(.95,.52,.025),step(rdK.x,rdK.y))*mix(1.,clamp(g9.g,.8,1.15),.35),rdP);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.80,.78,.70),rdK.z);}")
        .replace("#include <roughnessmap_fragment>", "#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.62,rdP);").replace("#include <normal_fragment_maps>", "#include <normal_fragment_maps>\nnormal=normalize(mix(normal,nonPerturbedNormal,rdP*.65));")
        .replace("#include <emissivemap_fragment>", "#include <emissivemap_fragment>\ntotalEmissiveRadiance+=rdK.z*uRdN*vec3(3.4,2.7,1.3)+rdP*uRdN*diffuseColor.rgb*.16;"); }; m.customProgramCacheKey = () => "rdRoad387"; return m; })();
  }
  // กระเบื้องแปดเหลี่ยมสีครีม + เม็ดสี่เหลี่ยมสีดินเผา/เขียวหยก · หนึ่งแผ่นในทุก 8×8 เป็นลายอุ้งเท้า
  function rdTileMat() {
    return RD.tm ??= (() => { const T = skTex(2048, (c, h, S) => { const r = arRnd(3871), N = 8, q = S / N, g = q * .022, k = q * .205; c.fillStyle = "#8b8478"; c.fillRect(0, 0, S, S); h.fillStyle = "#3c3c3c"; h.fillRect(0, 0, S, S);
      const poly = (P) => { for (const e of [c, h]) { e.beginPath(); P.forEach((p, i) => i ? e.lineTo(...p) : e.moveTo(...p)); e.closePath(); } };
      for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const x = i * q, y = j * q, a = g, b = q - g, d = k + g * .7, v = .955 + r() * .075, w = (r() - .5) * 7, paw = i === 3 && j === 5; poly([[x + d, y + a], [x + q - d, y + a], [x + b, y + d], [x + b, y + q - d], [x + q - d, y + b], [x + d, y + b], [x + a, y + q - d], [x + a, y + d]]); c.fillStyle = paw ? "#b9694a" : skRgb(205 + w, 192 + w * .6, 168 - w * .4, v); c.fill(); h.fillStyle = "#c8c8c8"; h.fill();
        c.save(); c.clip(); for (let n = 0; n < 150; n++) { const o = r(); c.fillStyle = o < .5 ? "rgba(120,104,84,.13)" : "rgba(255,250,238,.20)"; const s = 1 + r() * 4; c.fillRect(x + r() * q, y + r() * q, s, s); } if (paw) skPaw(c, x + q / 2, y + q * .53, q * .30, "#f1e4cc"); c.lineWidth = 5; c.strokeStyle = "rgba(255,250,238,.35)"; c.stroke(); c.restore(); }
      for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) { const x = i * q, y = j * q, d = k - g * .7; poly([[x, y - d], [x + d, y], [x, y + d], [x - d, y]]); c.fillStyle = (i % N + j % N) % 2 ? "#5f8f86" : "#b9694a"; c.fill(); h.fillStyle = "#c8c8c8"; h.fill(); c.lineWidth = 3; c.strokeStyle = "rgba(255,250,238,.22)"; c.stroke(); }
    }, 1.7, 1024), m = new X({ map: T[0], normalMap: T[1], normalScale: new me(.7, .7), roughness: .58, metalness: 0 }); m.name = "rdTile"; return m; })();
  }
  // แถบขอบ: กระเบื้องดินเผาแผ่นยาวสลับเม็ดครีม (u ตามยาว 1.332 ม. · v เต็มความกว้างแถบ)
  function rdBandMat() {
    return RD.bm ??= (() => { const T = skTex(512, (c, h, S) => { const r = arRnd(71); c.fillStyle = "#6e5a4c"; c.fillRect(0, 0, S, S); h.fillStyle = "#3c3c3c"; h.fillRect(0, 0, S, S); const w = S / 4; for (let i = 0; i < 4; i++) { const v = .94 + r() * .1; for (const [a, b, col] of [[i * w + 3, w * .72, [170, 92, 64]], [i * w + w * .72 + 9, w * .28 - 12, [214, 201, 176]]]) { c.fillStyle = skRgb(...col, v); c.fillRect(a, 12, b, S - 24); h.fillStyle = "#c8c8c8"; h.fillRect(a, 12, b, S - 24); } } for (let i = 0; i < 1600; i++) { c.fillStyle = r() < .5 ? "rgba(90,44,30,.12)" : "rgba(255,236,214,.14)"; c.fillRect(r() * S, r() * S, 2, 3); } }, 1.4), m = new X({ map: T[0], normalMap: T[1], normalScale: new me(.6, .6), roughness: .62, metalness: 0 }); m.name = "rdBand";
    for(const t of [T[0],T[1]])if(t){t.generateMipmaps=true;t.minFilter=1008;t.anisotropy=8;t.needsUpdate=true;}
    m.normalScale.set(.16,.16); m.roughness=.93;
    m.polygonOffset=true;m.polygonOffsetFactor=-1;m.polygonOffsetUnits=-2; return m; })();
  }
  // แผ่นนำทางสีเหลือง: ปุ่มยาวตามทางเดิน (ช่องบน) กับปุ่มกลมเตือนหยุด (ช่องล่าง)
  function rdTactMat() {
    return RD.gm ??= (() => { const T = skTex(1024, (c, h, S) => { c.fillStyle = "#9c7a22"; c.fillRect(0, 0, S, S); h.fillStyle = "#3c3c3c"; h.fillRect(0, 0, S, S); const q = S / 2; for (const [x, y, dot] of [[0, 0, 0], [q, 0, 0], [0, q, 1], [q, q, 1]]) { c.fillStyle = "#dca92c"; h.fillStyle = "#808080"; for (const e of [c, h]) e.fillRect(x + 6, y + 6, q - 12, q - 12); c.fillStyle = "#efc252"; h.fillStyle = "#ffffff"; if (dot) for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) for (const e of [c, h]) { e.beginPath(); e.arc(x + (i + .5) * q / 5, y + (j + .5) * q / 5, q * .052, 0, 7); e.fill(); } else for (let j = 0; j < 4; j++) for (const e of [c, h]) { e.beginPath(); e.roundRect(x + 34, y + (j + .5) * q / 4 - 22, q - 68, 44, 22); e.fill(); } } }, 1.6, 1024), m = new X({ map: T[0], normalMap: T[1], normalScale: new me(.8, .8), roughness: .6, metalness: 0 }); m.name = "rdTact"; return m; })();
  }
  // คันหินแกรนิต: v 0–.4 รางน้ำปูนขัด · .4–1 แกรนิต (หน้า+บน) · รอยต่อทุก 1 ม. · แบบทาสีขาวแดงใช้ใกล้ทางม้าลาย
  function rdKerbMat(red) {
    return RD[red ? "k2" : "k1"] ??= (() => { const T = skTex(1024, (c, h, S) => { const r = arRnd(red ? 12 : 11), g = S * .4, w = S / 4; c.fillStyle = "#a7a8a8"; c.fillRect(0, 0, S, S); for (let i = 0; i < 4; i++) { const v = .97 + r() * .05; c.fillStyle = skRgb(158, 160, 161, v); c.fillRect(i * w, S - g, w, g); c.fillStyle = red ? (i % 2 ? "#c93a30" : "#efece4") : skRgb(206, 204, 199, v); c.fillRect(i * w, 0, w, S - g); }
      for (let i = 0; i < 16000; i++) { const x = r() * S, y = r() * S, v = r(); c.fillStyle = v < .4 ? `rgba(70,72,76,${red && y < S - g ? .06 : .20})` : `rgba(255,255,255,${red ? .08 : .22})`; const s = 1 + r() * 3; c.fillRect(x, y, s, s); }
      for (let i = 0; i <= 4; i++) { c.fillStyle = "rgba(60,60,62,.75)"; h.fillStyle = "#202020"; for (const e of [c, h]) e.fillRect(i * w - 3, 0, 6, S); } c.fillStyle = "rgba(60,60,62,.55)"; c.fillRect(0, S - g - 3, S, 6); }, 1.2), m = new X({ map: T[0], normalMap: T[1], normalScale: new me(.5, .5), roughness: .7, metalness: 0 }); m.name = "rdKerb"; return m; })();
  }
  const rdV = (v) => .01 + v * .98;
  // แถบราบ/ตั้งยาวตามแกน x: z0→z1 (ด้าน d = ±1) · u = x/ul
  function rdStrip(B, a, b, d, z0, y0, v0, z1, y1, v1, ul) { const l = Math.hypot(z1 - z0, y1 - y0), ny = (z1 - z0) / l, nz = -(y1 - y0) / l * d, k = B.p.length / 3; for (const [x, z2, y, v] of [[a, z0, y0, v0], [b, z0, y0, v0], [b, z1, y1, v1], [a, z1, y1, v1]]) { B.p.push(x, y, z2 * d); B.n.push(0, ny, nz); B.u.push(x / ul, v); } d > 0 ? B.i.push(k, k + 2, k + 1, k, k + 3, k + 2) : B.i.push(k, k + 1, k + 2, k, k + 2, k + 3); }
  const rdBag = () => ({ p: [], n: [], u: [], i: [] });
  function rdGeo(B) { const g = new qe(); g.setAttribute("position", new Fe(B.p, 3)); g.setAttribute("normal", new Fe(B.n, 3)); g.setAttribute("uv", new Fe(B.u, 2)); g.setIndex(B.i); return g; }
  // หน้าตัดคันหิน (z วัดจากขอบรางน้ำ): รางน้ำ → หน้าคันหิน → ลบมุม → ผิวบน
  const RD_KP = [[0, .030, .02], [.30, .034, .385], [.30, .058, .52], [.325, .068, .60], [.52, .068, .98]];
  const RD_T0 = .72, RD_TU = (z) => (z - 6.92) / RD.M;   // กระเบื้องเริ่มที่ 6.92 ม. จากกลางถนน
  function rdBuild() {
    if (RD.g) return 1; const g = RD.g = new J(); g.userData.noMerge = !0; g.name = "rdMain"; const add = (geo, mat, ro = 0) => { geo.computeBoundingSphere(); const m = new R(geo, mat); m.receiveShadow = !0; m.renderOrder = ro; m.userData.noOcc = m.userData.noMerge = !0; g.add(m); return m; };
    // ผิวถนน
    { const B = rdBag(); rdStrip(B, -170, 170, 1, -vn, .03, 0, vn, .03, 0, 5.24); for (let i = 0; i < 4; i++) { B.u[i * 2 + 1] = B.p[i * 3 + 2] / 5.24; } add(rdGeo(B), rdRoadMat()); }
    // ฟุตบาท
    const kb = rdBag(), kr = rdBag(), tl = rdBag(), bd = rdBag(), tc = rdBag(), W = vn + Xc + .05, LN = [];
    for (const [d, a, b] of [[1, -170, 170], [-1, -170, -97.9], [-1, -86.1, 25.6], [-1, 37.4, 170]]) {
      const cut = [a, ...[-12, -2.4, 2.4, 12].filter((x) => x > a && x < b), b]; for (let i = 0; i < cut.length - 1; i++) { const m = (cut[i] + cut[i + 1]) / 2, R2 = Math.abs(m) > 2.4 && Math.abs(m) < 12 ? kr : kb; for (let q = 0; q < RD_KP.length - 1; q++) { const [z0, y0, v0] = RD_KP[q], [z1, y1, v1] = RD_KP[q + 1]; rdStrip(R2, cut[i], cut[i + 1], d, vn + z0, y0, v0, vn + z1, y1, v1, 4); } }
      rdStrip(bd, a, b, d, 6.72, .066, .01, 6.92, .066, .99, 1.332); rdStrip(bd, a, b, d, W - .2, .066, .01, W - .014, .066, .97, 1.332); rdStrip(bd, a, b, d, W - .014, .066, .97, W, .056, .90, 1.332); rdStrip(bd, a, b, d, W, .056, .90, W + .022, -.02, .60, 1.332);   // v391: ขอบนอกลบมุมกว้างขึ้น ไม่มีร่องดำบางกว่าพิกเซลที่ระยิบตอนเดิน
      const t0 = 8.60, t1 = 8.933, cx9 = [a, ...[-2.664, 2.664].filter((x) => x > a && x < b), b];   // v389: ริมถนนเป็นเลนจักรยาน 1.3 ม. แถบนำทางขยับเข้ามาฝั่งคนเดิน
      for (let i = 0; i < cx9.length - 1; i++) { const x0 = cx9[i], x1 = cx9[i + 1], zb = Math.abs((x0 + x1) / 2) < 2 ? (rdStrip(tl, x0, x1, d, 6.92, .066, 0, 8.22, .066, RD_TU(8.22), RD.M), 1) : (LN.push([x0, x1, d]), 0); void zb; } rdStrip(tl, a, b, d, 8.22, .066, RD_TU(8.22), t0, .066, RD_TU(t0), RD.M); rdStrip(tl, a, b, d, t1, .066, RD_TU(t1), W - .2, .066, RD_TU(W - .2), RD.M);
      // แถบเบรลล์: ตรงทางม้าลายเป็นปุ่มกลม
      const ct = [a, ...[-2.664, 2.664].filter((x) => x > a && x < b), b]; for (let i = 0; i < ct.length - 1; i++) { const dot = Math.abs((ct[i] + ct[i + 1]) / 2) < 2; rdStrip(tc, ct[i], ct[i + 1], d, t0, .0665, dot ? .004 : .504, t1, .0665, dot ? .496 : .996, .666); }
    }
    for (const s of [1, -1]) { rdStrip(tc, -2.664, 2.664, s, 6.92, .0668, .004, 7.253, .0668, .496, .666); for (let i = 0; i < 4; i++) rdStrip(tc, -.333, .333, s, 7.253 + i * .3367, .0668, .504, 7.253 + (i + 1) * .3367, .0668, .996, .666); }
    ccsSafe(bkLane, LN, add);
    RD.B = { kb, tl, bd }; add(rdGeo(kb), rdKerbMat()); add(rdGeo(kr), rdKerbMat(1)); add(rdGeo(tl), rdTileMat()); add(rdGeo(bd), rdBandMat()); add(rdGeo(tc), rdTactMat());
    // ลูกศรบอกทิศ: ตรง / ตรง+เลี้ยวขวา / ตรง+เลี้ยวซ้าย
    { const T = ccsArcTex(1024, 1024, (c, w, h) => { c.clearRect(0, 0, w, h); c.fillStyle = "#f1f1ec"; const A = (P) => { c.beginPath(); P.forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.closePath(); c.fill(); }; for (const [o, t] of [[0, 0], [512, 1]]) { const m = o + (t ? 190 : 256); A([[m - 34, 1000], [m - 34, 330], [m - 104, 330], [m, 24], [m + 104, 330], [m + 34, 330], [m + 34, 1000]]); if (t) { A([[m + 20, 800], [m + 20, 690], [m + 150, 560], [m + 150, 455], [m + 300, 610], [m + 150, 765], [m + 150, 672]]); } } }); T.anisotropy = 8;
      const m = new X({ map: T, transparent: !0, roughness: .62, depthWrite: !1, polygonOffset: !0, polygonOffsetFactor: -2, polygonOffsetUnits: -4 }); m.name = "rdArrow"; const B = rdBag(), put = (x, z, dir, k) => { const L = 1.9, H9 = .92, b = B.p.length / 3; for (const [f, s] of [[1, -1], [1, 1], [-1, 1], [-1, -1]]) { B.p.push(x + dir * f * L, .036, z + dir * s * H9); B.n.push(0, 1, 0); const sx = k < 0 ? -s : s; B.u.push((k ? .5 : 0) + (sx * .5 + .5) * .5, f * .5 + .5); } B.i.push(b, b + 2, b + 1, b, b + 3, b + 2); };
      for (const [x, k] of [[9, 0], [20, 0], [46, 1], [78, 0], [120, 0], [-34, 0], [-58, 0], [-78, 1], [-122, 0]]) { put(x, -1.55, -1, 0); put(x, -4.65, -1, k); }
      for (const [x, k] of [[-9, 0], [-20, 0], [-50, 0], [-76, 0], [-108, -1], [-138, 0], [18, 9], [52, 0], [90, 0], [130, 0]]) if (k !== 9) { put(x, 1.55, 1, k); put(x, 4.65, 1, 0); }
      const q = add(rdGeo(B), m, 1); q.material.side = Ke; }
    K.add(g); for (const o of ccsOldSW ?? []) o.visible = !1; return 1;
  }
  const rdTick = () => { const k = RD.night.value = Math.max(0, Math.min(1, ccsNightS)); for (const m of [RD.am, RD.rm]) if (m) { m.emissiveIntensity = k * .85; const w = ccsRL.wet; m.roughness = .9 - .52 * w; m.color.setScalar(1 - .30 * w); } };   // กลางคืนยกความสว่างผิวถนนให้ยังเห็นน้องกับเลนชัด
  // ---------- ฟุตบาทถนนวน ใช้กระเบื้องชุดเดียวกัน ----------
  function rdLoop(A, sw) {   // แถบตามแนวถนนวนสองข้าง: รางน้ำ+คันหิน · แถบดินเผา · กระเบื้องสองแถว
    for (const s of [1, -1]) { for (let q = 0; q < RD_KP.length - 1; q++) sw.kb.push(twRib(A, [RD_KP[q], RD_KP[q + 1]].map(([z, y, v]) => [2.6 + z, y, v]), s, .25)); sw.bd.push(twRib(A, [[3.12, .066, .01], [3.24, .066, .99]], s, .7508), twRib(A, [[3.906, .066, .01], [3.988, .066, .95], [4.0, .056, .90], [4.02, -.02, .60]], s, .7508)); sw.tl.push(twRib(A, [[3.24, .066, 0], [3.906, .066, .25]], s, 1 / RD.M)); }
  }
  function rdMouth(x, za, mr, sw) {   // มุมโค้งปากซอย: กระเบื้องลายต่อเนื่องกับฟุตบาทใหญ่ (คิดลายจากพิกัดจริง)
    for (const s of [1, -1]) {
      const cx = x + s * (2.9 + mr), C = twLine([["a", cx, za, mr, Math.PI / 2, s > 0 ? Math.PI : 0]], .3), q = Math.sign(C[0].nz * (za - C[0].z)) || 1; for (let i = 0; i < RD_KP.length - 1; i++) sw.kb.push(twRib(C, [RD_KP[i], RD_KP[i + 1]].map(([z, y, v]) => [z - .3, y + (z < .2 ? .005 : 0), v]), q, .25)); sw.bd.push(twRib(C, [[.22, .066, .01], [.42, .066, .99]], q, .7508));
      const r = mr - .42, P = []; for (let i = 0; i <= 14; i++) { const a = Math.PI / 2 * i / 14; P.push([cx - s * Math.sin(a) * r, za + Math.cos(a) * r]); } const Z1 = -(vn + Xc + .05 - .2); P.push([x + s * 3.32, Z1], [cx, Z1]); const G = twPoly(P, .066, 1), p = G.attributes.position, u = G.attributes.uv; for (let i = 0; i < p.count; i++) u.setXY(i, p.getX(i) / RD.M, RD_TU(-p.getZ(i))); sw.tl.push(G);
      const R1 = twLine([["l", x + s * 3.12, Z1, cx, Z1]], 1), q2 = Math.sign(R1[0].nz * -1) || 1; sw.bd.push(twRib(R1, [[0, .066, .01], [.186, .066, .97], [.2, .056, .90], [.222, -.02, .60]], q2, .7508));
      const R2 = twLine([["l", x + s * 3.22, za, x + s * 3.22, Z1]], .5), q3 = Math.sign(R2[0].nx * s) || 1; sw.bd.push(twRib(R2, [[-.1, .066, .01], [.1, .066, .99]], q3, .7508));
    }
  }
