  // ================= v351: ต้นไม้ ใบไม้เปลี่ยนสี มะพร้าว พุ่มไม้ (ปั้นด้วยโค้ดทั้งหมด) =================
  // ลำต้น+กิ่งเป็นท่อเรียวโค้งจริง · ใบเป็นการ์ดช่อใบวางเป็น "ชั้นเมฆ" แบน ๆ ตามปลายกิ่ง (ไม่ใช่ลูกกลม) · ไหวตามลมของเกม (ทั้งต้นเอน กิ่งโยก ใบสั่น)
  function folRnd(s) { let a = (s * 7919 + 131) | 0; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  // ---------- ภาพใบ 1024: [ใบเบิร์ช | ใบเมเปิล] / [กิ่งสน | ทางมะพร้าว] เก็บเป็นความสว่าง แล้วค่อยย้อมสีในเชดเดอร์ ----------
  function folAtlas() {
    if (folAtlas.t) return folAtlas.t;
    const S = 1024, h = S / 2, cv = document.createElement("canvas"), al = document.createElement("canvas"); cv.width = cv.height = al.width = al.height = S;
    const c = cv.getContext("2d"), a = al.getContext("2d"), r = folRnd(5); c.fillStyle = "#8c8c8c"; c.fillRect(0, 0, S, S); a.fillStyle = "#000"; a.fillRect(0, 0, S, S);
    const g = (v) => { v = Math.max(0, Math.min(255, v | 0)); return "rgb(" + v + "," + v + "," + v + ")"; };
    const both = (f) => { f(c, 0); f(a, 1); };
    const clip = (x, y, f) => { for (const q of [c, a]) { q.save(); q.beginPath(); q.rect(x + 3, y + 3, h - 6, h - 6); q.clip(); } f(); c.restore(); a.restore(); };
    // ใบรูปไข่ปลายแหลม ขอบหยักนิด มีเส้นกลางใบ
    const oval = (x, y, len, w, ang, lum) => both((q, m) => {
      q.save(); q.translate(x, y); q.rotate(ang); q.beginPath(); q.moveTo(0, 0); q.bezierCurveTo(len * .18, -w * .95, len * .62, -w * .72, len, 0); q.bezierCurveTo(len * .62, w * .72, len * .18, w * .95, 0, 0);
      if (m) { q.fillStyle = "#fff"; q.fill(); } else { const l = q.createLinearGradient(0, -w * .7, 0, w * .7); l.addColorStop(0, g(lum + 20)); l.addColorStop(.49, g(lum + 4)); l.addColorStop(.52, g(lum - 26)); l.addColorStop(1, g(lum - 8)); q.fillStyle = l; q.fill(); q.strokeStyle = g(lum - 58); q.lineWidth = 1.1; q.stroke(); q.strokeStyle = g(lum + 44); q.lineWidth = 1.7; q.beginPath(); q.moveTo(0, 0); q.lineTo(len * .92, 0); q.stroke(); q.lineWidth = .8; for (let i = 1; i < 5; i++) for (const s of [-1, 1]) { q.beginPath(); q.moveTo(len * i * .17, 0); q.lineTo(len * (i * .17 + .15), s * w * .42 * (1 - Math.abs(i - 2) * .16)); q.stroke(); } }
      q.restore();
    });
    const twig = (x0, y0, x1, y1, w) => both((q, m) => { q.strokeStyle = m ? "#fff" : g(58); q.lineWidth = w; q.lineCap = "round"; q.beginPath(); q.moveTo(x0, y0); q.quadraticCurveTo((x0 + x1) / 2 + (y1 - y0) * .08, (y0 + y1) / 2 - (x1 - x0) * .08, x1, y1); q.stroke(); });
    clip(0, 0, () => { const L = []; for (let i = 0; i < 8; i++) { const t = i / 8 * 6.283 + r() * .4, R0 = 120 + r() * 70, x = h / 2 + Math.cos(t) * R0, y = h / 2 + Math.sin(t) * R0; twig(h / 2, h / 2, x, y, 3); } for (let i = 0; i < 92; i++) { const k = i / 92, t = i * 2.39996 + r() * .5, d = (1 - k) * 176 + r() * 16, len = 58 + r() * 24, w = 19 + r() * 7; L.push([h / 2 + Math.cos(t) * d - Math.cos(t) * len * .35, h / 2 + Math.sin(t) * d - Math.sin(t) * len * .35, len, w, t + (r() - .5) * 1.1, 92 + k * 74 + r() * 44]); } for (const l of L) oval(...l); });
    // เมเปิล: ใบ 5 แฉก
    const maple = (x, y, s, ang, lum) => both((q, m) => {
      const T = [[-2.35, .62], [-1.18, .95], [0, 1.12], [1.18, .95], [2.35, .62]]; q.save(); q.translate(x, y); q.rotate(ang + Math.PI / 2); q.beginPath(); q.moveTo(0, s * .30);
      const pt2 = (an, l) => [Math.sin(an) * l * s, -Math.cos(an) * l * s]; q.moveTo(...pt2(-2.9, .24)); T.forEach(([an, l], i) => { const lo = pt2(an - .34, l * .60), sh = pt2(an - .20, l * .70), tp = pt2(an, l), sh2 = pt2(an + .20, l * .70), hi = pt2(an + .34, l * .60); q.lineTo(...lo); q.lineTo(...pt2(an - .26, l * .74)); q.lineTo(...sh); q.lineTo(...tp); q.lineTo(...sh2); q.lineTo(...pt2(an + .26, l * .74)); q.lineTo(...hi); if (i < 4) q.lineTo(...pt2((an + T[i + 1][0]) / 2, .36)); }); q.lineTo(...pt2(2.9, .24)); q.closePath();
      if (m) { q.fillStyle = "#fff"; q.fill(); } else { const l = q.createRadialGradient(0, 0, 2, 0, 0, s); l.addColorStop(0, g(lum + 22)); l.addColorStop(1, g(lum - 14)); q.fillStyle = l; q.fill(); q.strokeStyle = g(lum - 52); q.lineWidth = 1.1; q.stroke(); q.strokeStyle = g(lum + 48); q.lineWidth = 1.5; for (const [an, l2] of T) { q.beginPath(); q.moveTo(0, s * .1); q.lineTo(...pt2(an, l2 * .86)); q.stroke(); } }
      q.restore();
    });
    clip(h, 0, () => { for (let i = 0; i < 7; i++) { const t = i / 7 * 6.283 + r() * .4, R0 = 120 + r() * 60; twig(h * 1.5, h / 2, h * 1.5 + Math.cos(t) * R0, h / 2 + Math.sin(t) * R0, 3); } for (let i = 0; i < 64; i++) { const k = i / 64, t = i * 2.39996 + r() * .5, d = (1 - k) * 178 + r() * 14; maple(h * 1.5 + Math.cos(t) * d, h / 2 + Math.sin(t) * d, 34 + r() * 13, t + (r() - .5) * 1.0, 90 + k * 78 + r() * 44); } });
    // กิ่งสน: แกนกลาง + กิ่งย่อย + เข็มถี่
    clip(0, h, () => { const nd = (x, y, an, len, lum, w) => both((q, m) => { q.strokeStyle = m ? "#fff" : g(lum); q.lineWidth = w; q.lineCap = "round"; q.beginPath(); q.moveTo(x, y); q.lineTo(x + Math.cos(an) * len, y + Math.sin(an) * len); q.stroke(); }); const br = (x, y, an, len, w0) => { const n = len / 2.7 | 0; nd(x, y, an, len, 54, 3.6); for (let i = 0; i < n; i++) { const t = i / n, px = x + Math.cos(an) * len * t, py = y + Math.sin(an) * len * t, l = w0 * Math.min(1, .55 + t * 2) * (1 - t * .38) * (.75 + .5 * r()); for (const s of [-1, 1]) nd(px, py, an + s * (.50 + .42 * r()), l, 66 + 78 * r() + t * 74, 2.1); } nd(x + Math.cos(an) * len, y + Math.sin(an) * len, an, w0 * .6, 190, 2.2); }; const y0 = h * 1.5; for (let i = 0; i < 9; i++) { const t = i / 9, x = 26 + t * (h - 120), len = (212 - 140 * t) * (.80 + .3 * r()); for (const s of [-1, 1]) { const x2 = x + (s > 0 ? 20 : 0), an = s * (.92 - .24 * t), L2 = len * (.9 + .2 * r()); br(x2, y0, an, L2, 25); if (i < 7) br(x2 + Math.cos(an) * L2 * .45, y0 + Math.sin(an) * L2 * .45, an - s * .62, L2 * .36, 19); } } br(10, y0, 0, h - 38, 26); });
    // ทางมะพร้าวครึ่งซีก: แกนอยู่ขอบบน ใบย่อยเรียวห้อยลงไปทางปลาย
    clip(h, h, () => { const n = 54; for (let pass = 0; pass < 2; pass++) for (let i = 0; i < n; i++) { const t = (i + (pass ? .5 : 0)) / n, x = h + 10 + t * (h - 40), L = (h - 60) * Math.pow(Math.sin(Math.PI * (.10 + .86 * t)), .62) * (.90 + .14 * r()), an = 1.30 - .92 * t + (r() - .5) * .07, w = 5.4 * (1 - .35 * t), lum = (pass ? 128 : 92) + r() * 56, ex = x + Math.cos(an) * L * .80, ey = h + 12 + Math.sin(an) * L, mx = x + Math.cos(an) * L * .5 + 8, my = h + 12 + Math.sin(an) * L * .46; both((q, m) => { q.beginPath(); q.moveTo(x - w * .5, h + 8); q.quadraticCurveTo(mx - w, my, ex, ey); q.quadraticCurveTo(mx + w, my, x + w * .8, h + 8); q.closePath(); if (m) { q.fillStyle = "#fff"; q.fill(); } else { const l = q.createLinearGradient(x, h, ex, ey); l.addColorStop(0, g(lum - 26)); l.addColorStop(.7, g(lum + 14)); l.addColorStop(1, g(lum + 36)); q.fillStyle = l; q.fill(); q.strokeStyle = g(lum + 48); q.lineWidth = 1; q.beginPath(); q.moveTo(x, h + 8); q.quadraticCurveTo(mx, my, ex, ey); q.stroke(); } }); } both((q, m) => { q.fillStyle = m ? "#fff" : g(176); q.beginPath(); q.moveTo(h + 4, h + 3); q.lineTo(S - 22, h + 3); q.lineTo(S - 22, h + 6); q.lineTo(h + 4, h + 16); q.fill(); }); });
    const D = c.getImageData(0, 0, S, S), A = a.getImageData(0, 0, S, S).data; for (let i = 0; i < A.length; i += 4) D.data[i + 3] = A[i];
    const t = new Hs(new Uint8Array(D.data.buffer), S, S); t.generateMipmaps = !0; t.minFilter = 1008; t.magFilter = 1006; t.anisotropy = 8; t.needsUpdate = !0; return (folAtlas.t = t);   // แถวบนสุด = v 0
  }

  // ---------- เปลือกไม้ ----------
  function folBark(kind) {
    const W = 256, H2 = 512, r = folRnd(kind.length * 7 + 3);
    return (folBark[kind] ??= ccsTexC(W, H2, (c) => {
      if (kind === "birch") {
        const l = c.createLinearGradient(0, 0, W, 0); l.addColorStop(0, "#cfcdc6"); l.addColorStop(.5, "#efede6"); l.addColorStop(1, "#cfcdc6"); c.fillStyle = l; c.fillRect(0, 0, W, H2);
        for (let i = 0; i < 700; i++) { c.fillStyle = r() < .5 ? "rgba(255,255,255,.10)" : "rgba(120,112,100,.08)"; c.fillRect(r() * W, r() * H2, 10 + r() * 50, 1 + r() * 2); }
        for (let i = 0; i < 95; i++) { const x = r() * W, y = r() * H2, w = 8 + r() * 46, k = r(); c.fillStyle = "rgba(38,33,30," + (.45 + k * .45) + ")"; for (const o of [-W, 0, W]) { c.beginPath(); c.ellipse(x + o, y, w * .5, .9 + r() * 2.1, 0, 0, 7); c.fill(); } }
        for (let i = 0; i < 9; i++) { const x = r() * W, y = r() * H2, w = 22 + r() * 22; for (const o of [-W, 0, W]) { c.fillStyle = "rgba(30,26,24,.88)"; c.beginPath(); c.moveTo(x + o - w, y + 5); c.quadraticCurveTo(x + o, y - 26, x + o + w, y + 5); c.quadraticCurveTo(x + o, y - 6, x + o - w, y + 5); c.fill(); c.beginPath(); c.ellipse(x + o, y - 2, w * .30, 5, 0, 0, 7); c.fill(); } }
      } else if (kind === "oak") {
        c.fillStyle = "#5a4636"; c.fillRect(0, 0, W, H2); for (let i = 0; i < 520; i++) { const x = r() * W, y = r() * H2, h = 30 + r() * 110, k = r(); c.strokeStyle = k < .55 ? "rgba(28,19,14," + (.25 + r() * .5) + ")" : "rgba(150,122,96," + (.16 + r() * .34) + ")"; c.lineWidth = 1 + r() * 4.5; for (const oy of [-H2, 0, H2]) for (const ox of [-W, 0, W]) { c.beginPath(); c.moveTo(x + ox, y + oy); c.bezierCurveTo(x + ox + (r() - .5) * 12, y + oy + h * .3, x + ox + (r() - .5) * 12, y + oy + h * .7, x + ox + (r() - .5) * 8, y + oy + h); c.stroke(); } }
      } else if (kind === "pine") {
        c.fillStyle = "#6a4432"; c.fillRect(0, 0, W, H2); for (let i = 0; i < 330; i++) { const x = r() * W, y = r() * H2, w = 14 + r() * 24, h = 18 + r() * 38, k = r(); for (const oy of [-H2, 0, H2]) for (const ox of [-W, 0, W]) { c.fillStyle = "rgba(" + (92 + k * 62 | 0) + "," + (56 + k * 40 | 0) + "," + (40 + k * 28 | 0) + ",.82)"; c.beginPath(); c.roundRect(x + ox, y + oy, w, h, 6); c.fill(); c.strokeStyle = "rgba(26,15,10,.72)"; c.lineWidth = 2.4; c.stroke(); } }
      } else {   // มะพร้าว: ปล้องวงรอบต้น
        c.fillStyle = "#8d7a62"; c.fillRect(0, 0, W, H2); for (let i = 0; i < 1100; i++) { c.fillStyle = r() < .5 ? "rgba(60,46,34,.16)" : "rgba(196,178,150,.14)"; c.fillRect(r() * W, r() * H2, 1 + r() * 2.5, 8 + r() * 34); } for (let i = 0; i < 12; i++) { const y = (i + .5) / 12 * H2; c.beginPath(); for (let x = 0; x <= W; x += 8) { const yy = y + 5 * Math.sin(x / W * 6.283 * 2 + i) + 2 * Math.sin(x / W * 6.283 * 5 + i * 2); x ? c.lineTo(x, yy) : c.moveTo(x, yy); } c.strokeStyle = "rgba(46,34,24,.85)"; c.lineWidth = 5; c.stroke(); c.strokeStyle = "rgba(208,190,160,.55)"; c.lineWidth = 3; c.translate(0, 6); c.stroke(); c.translate(0, -6); }
      }
    }));
  }
  // ---------- ลม: ใช้ชุดเดียวกันทั้งลำต้น ใบ และเงา ----------
  const FOL_WIND = `
    uniform vec3 treeWindHeading; uniform float treeClock, treeGust; attribute vec4 fA;
    vec3 folSway(vec3 p, mat4 F){
      vec3 o = F[3].xyz, W = treeWindHeading; float sc = max(.001, length(F[0].xyz));
      vec3 lw = vec3(dot(W,F[0].xyz), 0., dot(W,F[2].xyz)) / (sc*sc);
      float ph = dot(o.xz, vec2(.13,.17)), fr = dot(o, W);
      float g = .55 + .30*sin(treeClock*.95 - fr*.16) + .15*sin(treeClock*1.9 - fr*.31 + 1.7);
      float hh = max(0., p.y)*sc, bend = treeGust * g * hh*hh * .0011;
      vec3 r = p; r += lw*bend; r.y -= bend*bend*.12/sc;
      float b = fA.w * treeGust;                         // กิ่งโยก
      r += (lw*(.055*sin(treeClock*1.55 + fA.z*6.283 + ph)) + vec3(0.,.042*sin(treeClock*1.9 + fA.z*9.1 + ph),0.)/sc) * b;
      r += vec3(sin(treeClock*5.1 + p.x*4.1 + fA.z*20.), sin(treeClock*6.3 + p.z*3.7 + fA.z*13.), cos(treeClock*4.6 + p.y*4.3 + fA.z*17.)) * (.010*b*(.35 + g))/sc;   // ใบสั่น
      return r;
    }`;
  const FOL_BEGIN = `mat4 folF = modelMatrix;
    #ifdef USE_INSTANCING
    folF = modelMatrix*instanceMatrix;
    #endif
    vec3 transformed = folSway(position, folF);`;
  function folWindU(sh) { sh.uniforms.treeClock = ccsTreeClock; sh.uniforms.treeWindHeading = h0.windHeading; sh.uniforms.treeGust = ccsTreeGust; sh.vertexShader = FOL_WIND + "\n" + sh.vertexShader.replace("#include <begin_vertex>", FOL_BEGIN); }
  // สีใบ: เงาในพุ่ม → ยอดโดนแดด (โทนเย็นไล่ไปโทนอุ่น)
  const FOL_COL = {
    green: ["#0f3a22", "#6fae34"], deep: ["#0c3326", "#4f9440"], lime: ["#2a5a1c", "#a9cf45"], yellow: ["#a5570c", "#ffd23c"], orange: ["#8a2b0c", "#ff9a30"], red: ["#5c0f17", "#ee4a2c"], crimson: ["#4a0c1c", "#d62f3a"], pine: ["#0b3230", "#5a9a45"], pineblue: ["#0c3540", "#5f9f7c"], palm: ["#1d4a1a", "#9cc443"], palmdry: ["#6d4a1c", "#d0a552"], bush: ["#143f1d", "#7dba3c"], sage: ["#23492e", "#92b86a"],
    sakura: ["#b9577e", "#ffc9dc"], f_white: ["#cfd6e6", "#ffffff"], f_blue: ["#3558c8", "#7fb0ff"], f_orange: ["#d9541a", "#ffab3d"], f_yellow: ["#d99a10", "#ffe35a"], f_pink: ["#d8467c", "#ff9cc0"], f_lilac: ["#7a4cc4", "#c7a2ff"], f_ivory: ["#d9c79a", "#fff3d2"], f_red: ["#b3202c", "#ff5a4a"],
  };
  const folMats = {};
  function folLeafMat(key) {   // key = "*" → สีมาจากแต่ละต้น (วาดรวดเดียวทั้งเมือง)
    if (folMats[key]) return folMats[key]; const inst = key === "*", [lo, hi] = FOL_COL[inst ? "green" : key], m = new bt({ color: 0xffffff, map: folAtlas(), alphaTest: .40, side: Ke }), u = { fLo: { value: new ae(lo) }, fHi: { value: new ae(hi) }, fSun: h0.sunDir };
    try { m.alphaToCoverage = !!dn?.getContextAttributes?.()?.antialias; } catch (e) {}
    m.onBeforeCompile = (sh) => {
      Object.assign(sh.uniforms, u); folWindU(sh); sh.vertexShader = "uniform vec3 fLo,fHi; varying vec3 vLo,vHi; varying vec4 vFA; varying vec3 vFP; varying float vFI;\n" + (inst ? "attribute vec3 cLo,cHi;\n" : "") + sh.vertexShader.replace("#include <project_vertex>", "#include <project_vertex>\nvLo=" + (inst ? "cLo; vHi=cHi;" : "fLo; vHi=fHi;") + " vFA=fA; vFP=(folF*vec4(transformed,1.)).xyz; vFI=fract(sin(dot(floor(folF[3].xz*3.),vec2(12.99,78.23)))*4375.85);");
      sh.fragmentShader = "#define CCS_NOWET\nuniform vec3 fSun; varying vec3 vLo,vHi; varying vec4 vFA; varying vec3 vFP; varying float vFI;\n" + sh.fragmentShader
        .replace("#include <map_fragment>", `
          vec4 fx = texture2D(map, vMapUv);
          vec2 ts = vMapUv*1024.; float ml = max(0., .5*log2(max(dot(dFdx(ts),dFdx(ts)), dot(dFdy(ts),dFdy(ts))))); fx.a *= 1. + ml*.30;   // ระยะไกลใบไม่บางหาย
          float fl = fx.r, k = clamp(fl*.95 - .16 + vFA.y*.34 + (vFA.x-.5)*.62 + (vFI-.5)*.10 + (fract(vFA.z*7.3)-.5)*.16, 0., 1.);
          vec3 fc = mix(vLo, vHi, k); fc = mix(fc, fc*vec3(1.16,.96,.72), (fract(vFA.z*3.7+vFI)-.5)*.5);
          if (vFA.y > 1.5) fc = vec3(.90,.50,.05); diffuseColor.rgb = fc * mix(.42, 1.06, vFA.x) * (.70 + .52*fl); diffuseColor.a = fx.a;`)
        .replace("#include <normal_fragment_begin>", "vec3 normal = normalize(vNormal); vec3 nonPerturbedNormal = normal;")
        .replace("#include <lights_fragment_end>", `#include <lights_fragment_end>
          { vec3 V = normalize(cameraPosition - vFP); float bk = pow(max(dot(-V, normalize(fSun)), 0.), 3.); reflectedLight.directDiffuse += reflectedLight.directDiffuse*bk*.9 + diffuseColor.rgb*reflectedLight.directDiffuse*.18; }`);
    };
    m.customProgramCacheKey = () => "folLeaf351" + (inst ? "i" : ""); m.name = "fol_" + key; return (folMats[key] = m);
  }
  function folBarkMat(kind) {
    const k = "bark_" + kind; if (folMats[k]) return folMats[k]; const t = folBark(kind); t.wrapS = t.wrapT = gn; t.anisotropy = 4; const m = new bt({ map: t, bumpMap: t, bumpScale: kind === "birch" ? 1.2 : 3 });
    m.onBeforeCompile = (sh) => { folWindU(sh); sh.vertexShader = "varying float vAO;\n" + sh.vertexShader.replace("#include <project_vertex>", "#include <project_vertex>\nvAO=fA.x;"); sh.fragmentShader = "#define CCS_NOWET\nvarying float vAO;\n" + sh.fragmentShader.replace("#include <color_fragment>", "#include <color_fragment>\ndiffuseColor.rgb *= vAO;"); };
    m.customProgramCacheKey = () => "folBark351"; m.name = "fol_" + k; return (folMats[k] = m);
  }
  function folDepth() {   // เงาไหวตรงกับใบ
    if (folDepth.m) return folDepth.m; const m = new th({ depthPacking: 3201, map: folAtlas(), alphaTest: .40, side: Ke }); m.onBeforeCompile = (sh) => folWindU(sh); m.customProgramCacheKey = () => "folDepth351"; return (folDepth.m = m);
  }
  // ---------- เครื่องมือปั้น ----------
  class FolGeo {
    constructor() { this.tb = []; this.cd = []; this.p = []; this.n = []; this.u = []; this.a = []; this.i = []; }
    v(p, n, u, v, a) { this.p.push(p.x, p.y, p.z); this.n.push(n.x, n.y, n.z); this.u.push(u, v); this.a.push(...a); return this.p.length / 3 - 1; }
    done() { const g = new qe(); g.setAttribute("position", new Fe(this.p, 3)); g.setAttribute("normal", new Fe(this.n, 3)); g.setAttribute("uv", new Fe(this.u, 2)); g.setAttribute("fA", new Fe(this.a, 4)); g.setIndex(this.i); g.computeBoundingSphere(); g.computeBoundingBox(); return g; }
    // ท่อเรียวตามเส้นโค้ง · rad(t) · ph/sw = จังหวะ/แรงโยกของกิ่ง
    tube(pts, rad, seg, sides, vs, ph = 0, sw = null, flare = 0) {
      const i0 = this.i.length;
      const c = new Xi(pts, !1, "centripetal"), up = new H(0, 0, 1), T = new H(), N = new H(), B = new H(), P = new H(), n = new H(), q = new H(), base = this.p.length / 3; let len = 0, last = null;
      for (let j = 0; j <= seg; j++) { const t = j / seg; c.getPoint(t, P); c.getTangent(t, T); N.crossVectors(up, T); N.lengthSq() < 1e-4 && N.set(1, 0, 0); N.normalize(); B.crossVectors(T, N); up.copy(B); last && (len += last.distanceTo(P)); last = P.clone(); const r = rad(t);
        for (let i = 0; i <= sides; i++) { const a = i / sides * Math.PI * 2, f = 1 + (flare ? flare * Math.pow(Math.max(0, 1 - t * 7), 2) * (.55 + .45 * Math.cos(a * 5 + 1)) : 0); n.copy(N).multiplyScalar(Math.cos(a)).addScaledVector(B, Math.sin(a)); q.copy(P).addScaledVector(n, r * f); this.v(q, n, i / sides, len * vs, [flare ? Math.min(1, .55 + t * 6) : .92, 0, ph, sw ? sw(t) : 0]); } }
      for (let j = 0; j < seg; j++) for (let i = 0; i < sides; i++) { const o = base + j * (sides + 1) + i, k = o + sides + 1; this.i.push(o, o + 1, k, o + 1, k + 1, k); }
      this.tb.push([i0, this.i.length, rad(0)]);
    }
    // การ์ดใบ (แอ่นเล็กน้อย) cell = [u0,v0] ของภาพ
    card(c, x, y, nrm, cell, ao, hn, ph, sw, bow = 0, U = [0, 1], V = [0, 1]) {
      const b = this.p.length / 3, q = new H(), z0 = new H().crossVectors(x, y).normalize(), cols = bow ? 2 : 1;
      for (let j = 0; j < 2; j++) for (let i = 0; i <= cols; i++) { const s = i / cols * 2 - 1, t = j * 2 - 1; q.copy(c).addScaledVector(x, s).addScaledVector(y, t).addScaledVector(z0, bow * (1 - s * s)); this.v(q, nrm(q), cell[0] + (.006 + .988 * (U[0] + (U[1] - U[0]) * (s * .5 + .5))) * .5, cell[1] + (.006 + .988 * (V[0] + (V[1] - V[0]) * (t * .5 + .5))) * .5, [ao, hn, ph, sw]); }
      for (let i = 0; i < cols; i++) { const o = b + i, k = o + cols + 1; this.i.push(o, o + 1, k, o + 1, k + 1, k); }
      this.cd.push([b, (cols + 1) * 2, c.x, c.y, c.z]);
    }
    // รุ่นระยะไกล: ใบน้อยลงแต่ใหญ่ขึ้น / กิ่งเล็กที่มองไม่เห็นไม่ต้องวาด
    far(step, grow, rmin) {
      const g = new FolGeo(); if (this.cd.length) { this.cd.forEach(([b, n, x, y, z], k) => { if (k % step) return; const o = g.p.length / 3; for (let q = b; q < b + n; q++) { g.p.push(x + (this.p[q * 3] - x) * grow, y + (this.p[q * 3 + 1] - y) * grow, z + (this.p[q * 3 + 2] - z) * grow); g.n.push(this.n[q * 3], this.n[q * 3 + 1], this.n[q * 3 + 2]); g.u.push(this.u[q * 2], this.u[q * 2 + 1]); g.a.push(...this.a.slice(q * 4, q * 4 + 4)); } const c = n / 2; for (let i = 0; i < c - 1; i++) g.i.push(o + i, o + i + 1, o + i + c, o + i + 1, o + i + c + 1, o + i + c); }); return g.done(); }
      const full = this.done(); g.i = []; for (const [a, b, r] of this.tb) if (r >= rmin) for (let k = a; k < b; k++) g.i.push(this.i[k]); full.setIndex(g.i); return full;
    }
  }
  // ช่อใบเป็นชั้นเมฆแบน: ด้านบนแน่นและสว่าง ใต้ชั้นโปร่งและมืด
  function folPad(G, r, C, rx, ry, n, cell, H3, ph, size) {
    const nv = (q) => new H((q.x - C.x) / rx, (q.y - C.y) / ry * .9 + .42, (q.z - C.z) / rx).normalize(), d = new H(), c = new H(), x = new H(), y = new H(), Q = new At(), z1 = new H(0, 0, 1);
    for (let k = 0; k < n; k++) {
      const a = k * 2.39996 + r() * .7, u = Math.pow((k + .5) / n, .58), up = r() < .80, h = up ? Math.sqrt(Math.max(0, 1 - u * u)) : -.36 * (1 - u * u) - .06; d.set(Math.cos(a) * u, h, Math.sin(a) * u); const e = .72 + .28 * r(); c.set(C.x + d.x * rx * e, C.y + d.y * ry * e, C.z + d.z * rx * e);
      x.set(d.x, d.y * 1.2 + .35, d.z).normalize(); x.x += (r() - .5) * .9; x.y += (r() - .5) * .7; x.z += (r() - .5) * .9; Q.setFromUnitVectors(z1, x.normalize()); const s = size * (.78 + .44 * r()), sp = r() * 6.283; x.set(Math.cos(sp), Math.sin(sp), 0).applyQuaternion(Q).multiplyScalar(s); y.set(-Math.sin(sp), Math.cos(sp), 0).applyQuaternion(Q).multiplyScalar(s);
      const ao = Math.max(.12, Math.min(1, .34 + .46 * (c.y - C.y) / ry + .26 * u + (up ? .06 : -.16))); G.card(c, x, y, nv, cell, ao, Math.min(1, c.y / H3), (ph + r() * .06) % 1, 1, s * .16);
    }
  }
  // ---------- ชนิดต้นไม้ (ปั้นที่ความสูง 8 หน่วย แล้วย่อขยาย) ----------
  const FOL_CELL = { birch: [0, 0], maple: [.5, 0], pine: [0, .5], palm: [.5, .5] };
  const folV = (x, y, z) => new H(x, y, z);
  function folBirch(seed) {   // ลำต้นขาวเพรียว ชั้นใบซ้อนกันเป็นขั้น เห็นกิ่งระหว่างชั้น
    const r = folRnd(seed), T = new FolGeo(), L = new FolGeo(), H3 = 8, bx = (r() - .5) * .9, bz = (r() - .5) * .9, cv = new Xi([folV(0, -.12, 0), folV(bx * .22, 1.7, bz * .1), folV(bx * .9, 3.9, bz * .7), folV(bx * .7, 5.8, bz * 1.1), folV(bx * 1.15, 7.45, bz * 1.0)], !1, "centripetal"), R0 = .165;
    T.tube(cv.points, (t) => R0 * (1 - .86 * Math.pow(t, .85)), 22, 12, .42, 0, null, .55);
    const n = 9 + (r() * 3 | 0), P = new H(), T2 = new H(); let az = r() * 6.28; const cell = FOL_CELL.birch;
    for (let i = 0; i < n; i++) {
      const t = .30 + .60 * (i + r() * .4) / n; az += 2.2 + r() * .7; cv.getPoint(t, P); cv.getTangent(t, T2); const k = (t - .30) / .60, len = (2.05 - 1.15 * k) * (.78 + .44 * r()), rise = .34 + .42 * k + r() * .18, ph = (i * .37 + r() * .1) % 1, dx = Math.cos(az), dz = Math.sin(az);
      const mid = P.clone().add(folV(dx * len * .5, len * rise * .42, dz * len * .5)), tip = P.clone().add(folV(dx * len, len * rise, dz * len)); T.tube([P.clone(), mid, tip], (q) => R0 * (.42 - .16 * k) * (1 - .78 * q), 7, 6, .42, ph, (q) => q);
      if (len > 1.2) { const a2 = az + (r() < .5 ? .75 : -.75), l2 = len * .55, t2 = mid.clone().add(folV(Math.cos(a2) * l2, l2 * .5, Math.sin(a2) * l2)); T.tube([mid.clone(), mid.clone().lerp(t2, .5).add(folV(0, -.05, 0)), t2], (q) => R0 * .20 * (1 - .75 * q), 5, 5, .42, ph, (q) => .6 + q * .4); folPad(L, r, t2.clone().add(folV(0, .12, 0)), .62 + r() * .18, .36 + r() * .08, 24, cell, H3, ph, .40); }
      const rx = (1.02 - .34 * k) * (.84 + .34 * r()); folPad(L, r, tip.clone().add(folV(-dx * .16, .16, -dz * .16)), rx, rx * (.46 + .12 * r()), 46, cell, H3, ph, .46);
    }
    cv.getPoint(1, P); folPad(L, r, P.clone().add(folV(0, .10, 0)), .80, .56, 40, cell, H3, .5, .44); folPad(L, r, P.clone().add(folV(.42 * Math.cos(az), -.62, .42 * Math.sin(az))), .74, .42, 30, cell, H3, .7, .42);
    return { trunk: T.done(), leaf: L.done(), trunkF: T.far(1, 1, .06), leafF: L.far(3, 1.66), bark: "birch" };
  }
  function folMaple(seed) {   // ต้นใหญ่แตกง่ามกว้าง ชั้นใบเหลื่อมกัน ทรงร่มไม่เท่ากัน
    const r = folRnd(seed + 50), T = new FolGeo(), L = new FolGeo(), H3 = 8, fk = folV((r() - .5) * .5, 2.15 + r() * .4, (r() - .5) * .5), R0 = .27, cell = FOL_CELL.maple; T.tube([folV(0, -.12, 0), folV(fk.x * .2, .9, fk.z * .3), fk.clone()], (t) => R0 * (1 - .32 * t), 9, 14, .34, 0, null, .75);
    const m = 4 + (r() * 2 | 0); let a0 = r() * 6.28;
    for (let i = 0; i < m; i++) {
      const up = i === 0, a = a0 + i * 6.283 / (m - 1) + (r() - .5) * .5, out = up ? .35 : 1.75 + r() * .75, hh = up ? 4.4 + r() * .5 : 2.5 + r() * 1.6, ph = (i * .29) % 1, e = fk.clone().add(folV(Math.cos(a) * out, hh, Math.sin(a) * out)), mid = fk.clone().add(folV(Math.cos(a) * out * .62, hh * .42, Math.sin(a) * out * .62)), lim = new Xi([fk.clone().add(folV(0, -.18, 0)), mid, e], !1, "centripetal"); T.tube(lim.points, (t) => R0 * .62 * (1 - .74 * t), 10, 9, .34, ph * .2, (t) => t * .4);
      const S = up ? 4 : 5, P = new H(); for (let s = 0; s < S; s++) { const t = .42 + .52 * (s + r() * .5) / S; lim.getPoint(t, P); const a2 = a + (s % 2 ? 1 : -1) * (.6 + r() * .8) + (up ? s * 1.6 : 0), l = (1.42 - .5 * t) * (.75 + .5 * r()), q = P.clone().add(folV(Math.cos(a2) * l, l * (.24 + .36 * r()), Math.sin(a2) * l)), ph2 = (ph + s * .17) % 1; T.tube([P.clone(), P.clone().lerp(q, .5).add(folV(0, -.07, 0)), q], (t2) => R0 * .24 * (1 - .74 * t2), 6, 6, .34, ph2, (t2) => .4 + t2 * .6); const rx = .80 + r() * .34; folPad(L, r, q.add(folV(0, .14, 0)), rx, rx * (.42 + .12 * r()), 36, cell, H3, ph2, .47); }
      const rx = up ? 1.02 : .92 + r() * .28; folPad(L, r, e.add(folV(0, .16, 0)), rx, rx * .50, 46, cell, H3, ph, .48);
    }
    return { trunk: T.done(), leaf: L.done(), trunkF: T.far(1, 1, .10), leafF: L.far(3, 1.66), bark: "oak" };
  }
  function folPine(seed) {   // สน: กิ่งเป็นชั้นยื่นออก ปลายโน้มลงแล้วเชิดขึ้น
    const r = folRnd(seed + 90), T = new FolGeo(), L = new FolGeo(), H3 = 8, bend = (r() - .5) * .5, tr = new Xi([folV(0, -.12, 0), folV(bend * .4, 3, 0), folV(bend * .8, 5.6, bend * .3), folV(bend, 7.9, bend * .4)], !1, "centripetal"), R0 = .20, cell = FOL_CELL.pine; T.tube(tr.points, (t) => R0 * (1 - .92 * t), 20, 11, .40, 0, null, .5);
    const lv = 15, P = new H(); let a0 = r() * 6; for (let i = 0; i < lv; i++) {
      const k = i / (lv - 1), t = .17 + .81 * Math.pow(k, .92); tr.getPoint(t, P); const nb = k > .85 ? 4 : 6, len0 = 2.35 * Math.pow(1 - k, .82) + .24; a0 += .52 + r() * .4;
      for (let b = 0; b < nb; b++) { if (k < .10 && r() < .35) continue; const a = a0 + b / nb * 6.283 + (r() - .5) * .35, len = len0 * (.76 + .42 * r()), dx = Math.cos(a), dz = Math.sin(a), dr = -.20 - .10 * r() + k * .5, ph = r(), o = P.clone(), m = o.clone().add(folV(dx * len * .55, len * dr * .62, dz * len * .55)), e = o.clone().add(folV(dx * len, len * (dr + .14), dz * len)); T.tube([o, m, e], (q) => R0 * .22 * (1 - .8 * q) * (1.1 - k * .6), 5, 5, .4, ph, (q) => q);
        const dir = e.clone().sub(o).normalize(), sd = new H().crossVectors(dir, folV(0, 1, 0)).normalize(), up = new H().crossVectors(sd, dir).normalize(), c = o.clone().addScaledVector(dir, len * .60).add(folV(0, len * dr * .10, 0)), w = Math.min(.95, .30 + len * .34), ao = .52 + .30 * k + .14 * r();
        for (const [rot, w2, lift] of [[0, 1, 0], [.62, .80, .03], [-.62, .80, .03]]) { const y = sd.clone().multiplyScalar(Math.cos(rot)).addScaledVector(up, Math.sin(rot)).multiplyScalar(w * w2), cc = c.clone().addScaledVector(up, lift), nn = (q) => folV((q.x - P.x) * .55, .80, (q.z - P.z) * .55).normalize(); L.card(cc, dir.clone().multiplyScalar(len * .56), y, nn, cell, ao, Math.min(1, c.y / H3), ph, .75, .05 * len); } }
    }
    tr.getPoint(1, P); for (let b = 0; b < 3; b++) { const a = b / 3 * Math.PI, y = folV(Math.cos(a), 0, Math.sin(a)).multiplyScalar(.24); L.card(P.clone().add(folV(0, .10, 0)), folV(0, .42, 0), y, (q) => folV((q.x - P.x) * 2, .7, (q.z - P.z) * 2).normalize(), cell, .95, 1, .3, .6); }
    return { trunk: T.done(), leaf: L.done(), trunkF: T.far(1, 1, .10), leafF: L.far(1, 1), bark: "pine" };
  }
  function folPalm(seed) {   // มะพร้าว: ลำต้นโค้งมีปล้อง ทางใบโค้งห้อย ใบย่อยพับสองข้างแกน มีลูกและทางแห้ง
    const r = folRnd(seed + 130), T = new FolGeo(), L = new FolGeo(), D = new FolGeo(), N = new FolGeo(), H3 = 8, a = r() * 6.28, ln = .9 + r() * 1.3, top = folV(Math.cos(a) * ln, 6.55, Math.sin(a) * ln), tr = [folV(0, -.12, 0), folV(top.x * .10, 1.5, top.z * .10), folV(top.x * .42, 3.7, top.z * .42), top.clone()]; T.tube(tr, (t) => .155 * (1 - .34 * t) + .15 * Math.pow(Math.max(0, 1 - t * 5.5), 2) + .035 * Math.pow(Math.max(0, t * 6 - 5), 2), 26, 12, .30, 0, null, .12);
    const cell = FOL_CELL.palm, frond = (G, az, el, len, droop, w, ph, ao, sw) => {
      const pts = [], dx = Math.cos(az), dz = Math.sin(az), sg = 11; let p = top.clone().add(folV(dx * .07, .10, dz * .07)), e = el; for (let i = 0; i <= sg; i++) { pts.push(p.clone()); const st = len / sg; p = p.clone().add(folV(dx * Math.cos(e) * st, Math.sin(e) * st, dz * Math.cos(e) * st)); e -= droop / sg * (1 + 1.1 * i / sg); }
      const sd = folV(-dz, 0, dx); T.tube(pts, (t) => .036 * (1 - .84 * t), 11, 5, .5, ph, (t) => t * sw);
      for (const s of [-1, 1]) { const b = G.p.length / 3; for (let i = 0; i <= sg; i++) { const t = i / sg, q = pts[i], tan = (pts[i + 1] ?? pts[i]).clone().sub(pts[i - 1] ?? pts[i]).normalize(), up = new H().crossVectors(sd, tan).normalize(); up.y < 0 && up.negate(); const fold = .30 + .62 * t + .12 * Math.sin(i * 2.1 + ph * 9), wd = w * Math.min(1, .55 + t * 3) * (1 - .84 * Math.pow(t, 2.8)), out = sd.clone().multiplyScalar(s * Math.cos(fold)).addScaledVector(up, -Math.sin(fold)); for (let m = 0; m < 3; m++) { const k = m / 2, n = up.clone().addScaledVector(sd, s * (.45 + .6 * k)).addScaledVector(folV(dx, 0, dz), .2 * k).normalize(), c = q.clone().addScaledVector(out, k * wd).addScaledVector(tan, k * wd * .10); c.y -= k * k * wd * (.22 + .16 * t); G.v(c, n, cell[0] + (.02 + .95 * t) * .5, cell[1] + (.012 + .97 * k) * .5, [ao * (.74 + .26 * t) * (m ? 1 : .84), Math.min(1, q.y / H3), ph, sw * (.25 + t * 1.5)]); } } for (let i = 0; i < sg; i++) for (let m = 0; m < 2; m++) { const o = b + i * 3 + m; G.i.push(o, o + 1, o + 3, o + 1, o + 4, o + 3); } }
    };
    const n = 24; for (let i = 0; i < n; i++) { const k = i / (n - 1), az = i * 2.39996 + r() * .3; frond(L, az, 1.24 - 1.50 * k + (r() - .5) * .18, (2.75 + .80 * Math.sin(k * 3)) * (.88 + .22 * r()), .86 + .30 * Math.sin(k * 3.1) + r() * .28, .50 + .14 * Math.sin(k * 3), (i * .31) % 1, 1.0 - .40 * k, 1); }
    for (let i = 0; i < 4; i++) frond(D, i * 1.7 + r(), -.95 - r() * .3, 1.7 + r() * .5, .40, .34, r(), .82, .6);
    // ลูกมะพร้าว + ใยหุ้มยอด
    const ball = (c, s, hue) => { const b = N.p.length / 3, W = 14, Q = 10; for (let j = 0; j <= Q; j++) for (let i = 0; i <= W; i++) { const u = i / W * 6.283, v = j / Q * Math.PI, nn = folV(Math.sin(v) * Math.cos(u), Math.cos(v), Math.sin(v) * Math.sin(u)), tr3 = 1 + .06 * Math.cos(u * 3) * Math.sin(v); N.v(folV(c.x + nn.x * s * tr3, c.y + nn.y * s * 1.22, c.z + nn.z * s * tr3), nn, hue, j / Q, [1, 0, .5, 0]); } for (let j = 0; j < Q; j++) for (let i = 0; i < W; i++) { const o = b + j * (W + 1) + i, k = o + W + 1; N.i.push(o, o + 1, k, o + 1, k + 1, k); } };
    for (let i = 0; i < 7; i++) { const q = i * 1.05 + r() * .4; ball(folV(top.x + Math.cos(q) * .30, top.y - .16 - r() * .22, top.z + Math.sin(q) * .30), .15 + r() * .03, r() < .72 ? .2 : .8); }
    return { trunk: T.done(), leaf: L.done(), dry: D.done(), nut: N.done(), bark: "palm" };
  }
  // ดอกไม้ 5 กลีบ เกสรเหลือง
  function folPetals(G, C, dir, sz, ph) {
    const Q = new At().setFromUnitVectors(folV(0, 1, 0), dir), e = new H(), put = (x, y, z, ao, hn) => { e.set(x, y, z).multiplyScalar(sz).applyQuaternion(Q).add(C); return G.v(e, dir, .25, .25, [ao, hn, ph, .5]); };
    for (let k = 0; k < 5; k++) { const a = k * 1.2566 + ph * 6, c = Math.cos(a), s = Math.sin(a), o = put(c * .12, 0, s * .12, .72, .3); put(c * .58 - s * .33, .13, s * .58 + c * .33, 1, .8); put(c * 1.0 - s * .13, .10, s * 1.0 + c * .13, 1.05, 1); put(c * 1.0 + s * .13, .10, s * 1.0 - c * .13, 1.05, 1); put(c * .58 + s * .33, .13, s * .58 - c * .33, 1, .8); G.i.push(o, o + 1, o + 2, o, o + 2, o + 3, o, o + 3, o + 4); }
    const o = put(0, .20, 0, 1.05, 2); for (let k = 0; k < 6; k++) { const a = k * 1.0472; put(Math.cos(a) * .24, .10, Math.sin(a) * .24, .85, 2); } for (let k = 0; k < 6; k++) G.i.push(o, o + 1 + (k + 1) % 6, o + 1 + k);
  }
  function folBush(seed) {   // พุ่มเตี้ย: ช่อใบหลายชั้นไม่เท่ากัน มีกิ่งโผล่ และมีดอกแทรก
    const r = folRnd(seed + 170), T = new FolGeo(), L = new FolGeo(), F = [new FolGeo(), new FolGeo()], n = 7 + (r() * 3 | 0), D = new H(), P = new H(); for (let i = 0; i < n; i++) { const a = i * 2.39996 + r() * .6, d = i ? .30 + r() * .40 : 0, h = i ? .22 + r() * .32 : .58, c = folV(Math.cos(a) * d, h, Math.sin(a) * d), ph = r(), rx = .36 + r() * .14, ry = .24 + r() * .10; T.tube([folV(0, -.05, 0), c.clone().multiplyScalar(.55), c], (t) => .028 * (1 - .7 * t), 5, 5, .4, ph, (t) => t * .5); folPad(L, r, c, rx, ry, 40, FOL_CELL.birch, 1.1, ph, .165);
      for (let q = 0; q < 5; q++) { const b = r() * 6.283, u = Math.sqrt(r()) * .9; D.set(Math.cos(b) * u, Math.sqrt(1 - u * u) * .9 + .1, Math.sin(b) * u); P.set(c.x + D.x * rx * 1.12, c.y + D.y * ry * 1.22, c.z + D.z * rx * 1.12); D.y += .5; folPetals(F[(i + q) & 1], P, D.normalize(), .062 + r() * .022, r()); } }
    return { trunk: T.done(), leaf: L.done(), trunkF: null, leafF: L.far(2, 1.4), bloom: F.map((q) => q.done()), bark: "oak" };
  }
  // ---------- คลังรูปทรง (ปั้นครั้งเดียว ใช้ซ้ำทั้งเมือง) ----------
  const folLib = {}, FOL_GEN = { birch: [folBirch, 4], maple: [folMaple, 4], pine: [folPine, 3], palm: [folPalm, 4], bush: [folBush, 4], blooma: [(s) => ({ leaf: folShape("bush", (s - 3) / 17).bloom[0] }), 4], bloomb: [(s) => ({ leaf: folShape("bush", (s - 3) / 17).bloom[1] }), 4] };
  function folShape(sp, v) { const k = sp + v; if (!folLib[k]) { const g = FOL_GEN[sp][0](v * 17 + 3); folLib[k] = g; } return folLib[k]; }
  function folNutMat() { if (folMats.nut) return folMats.nut; const t = ccsTexC(64, 64, (c) => { for (const [x, a, b, d] of [[0, "#8fae3c", "#5d7f24", "#39541a"], [32, "#a9793f", "#7a4f26", "#4d2f17"]]) { const l = c.createLinearGradient(0, 0, 0, 64); l.addColorStop(0, a); l.addColorStop(.6, b); l.addColorStop(1, d); c.fillStyle = l; c.fillRect(x, 0, 32, 64); } }); const m = new bt({ map: t }); m.onBeforeCompile = (sh) => { folWindU(sh); }; m.customProgramCacheKey = () => "folNut351"; m.name = "fol_nut"; return (folMats.nut = m); }
  function folGroup(sp, v, color, h) {
    const s = folShape(sp, v), g = new J(), k = h / (sp === "bush" ? 1 : 8), add = (G, m, cast) => { const o = new R(G, m); o.castShadow = cast; o.receiveShadow = !0; o.userData.fol = o.userData.noMerge = o.userData.noOcc = 1; g.add(o); return o; };
    add(s.trunk, folBarkMat(s.bark), !0); const l = add(s.leaf, folLeafMat(color), !0); l.customDepthMaterial = folDepth(); if (s.dry) add(s.dry, folLeafMat("palmdry"), !1); if (s.nut) add(s.nut, folNutMat(), !1); g.scale.setScalar(k); return g;
  }

  // ใบเดี่ยว (ใบไม้ร่วง / ใบบนพื้น): แผ่นใบรูปไข่พับกลาง
  function folLeafCard(G, C, rot, s, n0, ph) {
    const e = new H(), Q = rot, b = G.p.length / 3, P = [[0, 0], [.34, .30], [.70, .24], [1, 0]]; for (const [x, w] of P) for (const k of [-1, 0, 1]) { e.set(x - .5, Math.abs(k) * w * .35 - .10 * x * x, k * w).multiplyScalar(s).applyQuaternion(Q).add(C); G.v(e, n0, .25 + (x - .5) * .012, .25 + k * w * .012, [.95, .5, ph, 0]); }
    for (let i = 0; i < 3; i++) for (let k = 0; k < 2; k++) { const o = b + i * 3 + k; G.i.push(o, o + 1, o + 3, o + 1, o + 4, o + 3); }
  }
  function folLitter(seed) { const r = folRnd(seed + 210), L = new FolGeo(), Q = new At(), e = new Yn(); for (let i = 0; i < 90; i++) { const a = r() * 6.283, d = .3 + Math.pow(r(), .75) * 2.6; e.set((r() - .5) * .7, r() * 6.283, (r() - .5) * .7); Q.setFromEuler(e); folLeafCard(L, folV(Math.cos(a) * d, .035 + r() * .07, Math.sin(a) * d), Q, .13 + r() * .07, folV((r() - .5) * .5, 1, (r() - .5) * .5).normalize(), r()); } return { leaf: L.done() }; }
  FOL_GEN.litter = [folLitter, 3];
  // ---------- ชื่อต้นไม้เดิม → ชนิดใหม่ (เขียวเป็นหลัก แซมเหลือง ส้ม แดง และสน) ----------
  const FOL_MIX = {
    lptree_1: [["birch", "green"], ["maple", "green"], ["pine", "pine"], ["birch", "lime"], ["maple", "deep"]], lptree_2: [["maple", "deep"], ["birch", "green"], ["maple", "green"], ["pine", "pineblue"], ["birch", "lime"]],
    tree_r1: [["birch", "yellow"], ["maple", "red"], ["birch", "green"], ["maple", "orange"]], tree_r2: [["maple", "red"], ["birch", "yellow"], ["maple", "crimson"]], tree_r3: [["birch", "orange"], ["maple", "yellow"], ["birch", "yellow"]], tree_r4: [["maple", "orange"], ["birch", "red"], ["maple", "green"]],
    tree_001: [["birch", "green"], ["maple", "green"]], fir_001: [["pine", "pine"], ["pine", "pineblue"]], fabulous_tree_001: [["maple", "orange"]], big_fabulous_tree_001: [["maple", "red"]], coconut_palm: [["palm", "palm"]], bush: [["bush", "bush"], ["bush", "green"], ["bush", "sage"], ["bush", "lime"]],
  }, folCnt = {}, FOL_WARM = /yellow|orange|red|crimson/;
  // พุ่มไม้ดอก วางแทนพุ่มทรงกลมเดิม · s = ขนาด (1 ≈ สูง 0.9 กว้าง 1.6 ม.)
  var folBushN = 0;
  function folBushAt(p, x, y, z, s, fl = null, col = null) { const n = folBushN++, t = folSpec("bush", n, col ?? ["bush", "green", "sage", "bush", "deep"][n % 5], s); t.userData.fol.fl = fl; t.position.set(x, y, z); t.rotation.y = n * 2.39996; p.add(t); return t; }
  function folSpec(sp, v, col, h) { const t = new J(); t.add(folGroup(sp, v % FOL_GEN[sp][1], col, h)); t.userData.fol = { sp, v: v % FOL_GEN[sp][1], col, h }; return t; }
  function folMake(name, h) {
    const mix = FOL_MIX[name] ?? FOL_MIX.lptree_1, n = (folCnt[name] = (folCnt[name] ?? -1) + 1), [sp, col] = mix[n % mix.length], t = folSpec(sp, n + (n / 3 | 0), col, h);
    t.userData.tree = !0; ccsCrowns.push({ root: t, height: h, palm: sp === "palm", autumn: FOL_WARM.test(col), leaf: FOL_COL[col] }); return t;
  }
  // ---------- ป่าทั้งเมืองวาดรวดเดียว: ตัดต้นนอกกล้อง ใกล้ = ละเอียดเต็ม ไกล = รุ่นเบา ----------
  const folGrove = { on: !1, sets: [], n: 0 };
  function folGroveBuild(extra = []) {
    const by = new Map(), roots = []; K.updateMatrixWorld(!0); const inn = new Set(zn.map((n) => n.inside?.group)); Rn && inn.add(Rn.group); const walk = (o) => { if (inn.has(o)) return; o.userData.fol?.sp && o.children.length && roots.push(o); for (const c of o.children) walk(c); }; walk(K);
    const put = (sp, v, col, m, seed) => { const k = sp + v; let s = by.get(k); if (!s) by.set(k, s = { sp, v, it: [], nearOnly: sp === "litter" || /^bloom/.test(sp) }); const lo = new ae(FOL_COL[col][0]), hi = new ae(FOL_COL[col][1]), r = folRnd(seed), a = (r() - .5) * .05, b = (r() - .5) * .10; lo.offsetHSL(a * .5, 0, b * .3); hi.offsetHSL(a, 0, b); const p = new H().setFromMatrixPosition(m), sc = new H().setFromMatrixScale(m).y; s.it.push({ m: m.clone(), lo, hi, p, h: sc * (sp === "bush" || s.nearOnly ? 1.2 : 8) }); };
    let q = 0; const M = new Oe(); for (const o of roots) { const f = o.userData.fol, g = o.children[0]; g.updateWorldMatrix(!0, !1); put(f.sp, f.v, f.col, g.matrixWorld, ++q); if (FOL_WARM.test(f.col) && f.sp !== "bush" && Math.abs(g.matrixWorld.elements[13]) < .4) { M.makeRotationY(q * 1.7).scale(folV(f.h / 7.5, 1, f.h / 7.5)).setPosition(g.matrixWorld.elements[12], g.matrixWorld.elements[13], g.matrixWorld.elements[14]); put("litter", q % 3, f.col, M, q); } if (f.fl) { put("blooma", f.v, f.fl[0], g.matrixWorld, q); put("bloomb", f.v, f.fl[1] ?? f.fl[0], g.matrixWorld, q); } o.remove(g); o.userData.folGrove = 1; }
    for (const e of extra) put(...e, ++q);
    const mk = (G, inst, N, cast) => { const g = new qe(); for (const k in G.attributes) g.setAttribute(k, G.attributes[k]); g.setIndex(G.index); g.setAttribute("cLo", inst.lo); g.setAttribute("cHi", inst.hi); return g; };
    for (const s of by.values()) {
      const sh = folShape(s.sp, s.v), N = s.it.length; s.lod = [0, 1].map((far) => {
        const im = new eo(new Float32Array(N * 16), 16), lo = new eo(new Float32Array(N * 3), 3), hi = new eo(new Float32Array(N * 3), 3); for (const a of [im, lo, hi]) a.setUsage(35048); const L = { im, lo, hi, vis: 0, all: 0, ms: [] };
        const add = (G, mat, dep, cast) => { if (!G) return; const o = new di(mk(G, L, N), mat, N); o.instanceMatrix = im; o.count = 0; o.frustumCulled = !1; o.castShadow = cast && !far; o.receiveShadow = !0; dep && (o.customDepthMaterial = dep); Object.assign(o.userData, { noOcc: !0, noCull: !0, noChunk: !0, noMerge: !0, folG: 1 }); o.name = "fol351 " + s.sp; o.onBeforeShadow = () => { o.count = L.all; }; o.onBeforeRender = (r2, sc, cam) => { o.count = cam === Lt ? L.vis : L.all; }; L.ms.push(o); K.add(o); };
        if (s.nearOnly) { !far && add(sh.leaf, folLeafMat("*"), null, !1); return L; }
        add(far ? sh.trunkF : sh.trunk, folBarkMat(sh.bark), null, !0); add(far ? sh.leafF ?? sh.leaf : sh.leaf, folLeafMat("*"), folDepth(), !0); if (sh.dry && !far) add(sh.dry, folLeafMat("palmdry"), null, !1); if (sh.nut && !far) add(sh.nut, folNutMat(), null, !1); return L;
      }); folGrove.sets.push(s); folGrove.n += N;
    }
    folGrove.on = !0; folGroveTick(!0);
  }
  const folFr = new sr(), folVP = new Oe(), folSp = new Sn(), folBuf = [[], [], [], []];
  function folGroveTick(force, view) {   // view = กล้องอื่น (วิวนอกหน้าต่างบ้าน/ร้าน)
    const cam = view ?? Lt; if (!folGrove.on) return; const C = cam.position, me2 = view ? null : Le[0]?.pos, on = view || !Se; cam.updateMatrixWorld(); folVP.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse); folFr.setFromProjectionMatrix(folVP); const near = v3() === "low" ? 34 : 62;
    for (const s of folGrove.sets) {
      const [a, b, c, d] = folBuf; a.length = b.length = c.length = d.length = 0;
      for (const t of s.it) { if (t.p.z < -203 && t.p.y > .25 && !SLD.on) continue; const dx = t.p.x - C.x, dz = t.p.z - C.z, d2 = Math.hypot(dx, dz), dm = me2 ? Math.hypot(t.p.x - me2.x, t.p.z - me2.z) : d2, nr = d2 < near || dm < 34; if (s.nearOnly && d2 > 46) continue; if (s.sp === "bush" && d2 > 110) continue; folSp.center.set(t.p.x, t.p.y + t.h * .5, t.p.z); folSp.radius = t.h * .72 + .6; const v = folFr.intersectsSphere(folSp); (nr ? (v ? a : b) : v ? c : d).push(t); }
      s.lod.forEach((L, k) => { const V = k ? c : a, W = k ? d : b, n = V.length + W.length; for (let i = 0; i < n; i++) { const t = i < V.length ? V[i] : W[i - V.length]; t.m.toArray(L.im.array, i * 16); t.lo.toArray(L.lo.array, i * 3); t.hi.toArray(L.hi.array, i * 3); } L.vis = V.length; L.all = n; if (n) for (const q of [L.im, L.lo, L.hi]) { q.clearUpdateRanges(); q.addUpdateRange(0, n * q.itemSize); q.needsUpdate = !0; } for (const o of L.ms) { o.visible = on && n > 0; o.count = n; } });
    }
  }
  // แนวป่ารอบนอกเมือง (นอกเขตเดิน) ให้ขอบฟ้าไม่โล่ง
  function folBorder() {
    const r = folRnd(77), out = [], M = new Oe(), Q = new At(), up = folV(0, 1, 0), S = new H(), P = new H(), mix = [["birch", "green"], ["maple", "green"], ["pine", "pine"], ["birch", "yellow"], ["maple", "deep"], ["maple", "red"], ["pine", "pineblue"], ["birch", "lime"], ["maple", "orange"], ["pine", "pine"], ["birch", "orange"]];
    for (let g = 0; g < 1400 && out.length < 250; g++) { const x = -232 + r() * 464, z = -214 + r() * 264; if (!(z < -154 || Math.abs(x) > 156) || Math.abs(z) < 16 || z > 44) continue; if (out.some((o) => Math.hypot(o[3].elements[12] - x, o[3].elements[14] - z) < 5.2)) continue; const [sp, c] = mix[(r() * mix.length) | 0], h = 7.5 + r() * 5; Q.setFromAxisAngle(up, r() * 6.283); out.push([sp, (r() * FOL_GEN[sp][1]) | 0, c, M.clone().compose(P.set(x, 0, z), Q, S.setScalar(h / 8))]); }
    return out;
  }
  function folFallGeo() { const G = new FolGeo(); folLeafCard(G, folV(0, 0, 0), new At(), 1, folV(0, 1, 0), 0); return G.done(); }
