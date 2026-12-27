  // v351: หญ้าใบจริงทั้งเมือง — ใบทีละใบ พลิ้วตามลมชุดเดียวกับต้นไม้/ทะเล แหวกตอนน้องและคนเดินผ่าน
  //   แผ่นละ 4×4 ม. ปูตามกล้อง: ใกล้ถี่เต็ม ไกลใบน้อยลงแต่กว้างขึ้นอย่างเนียน (ไม่มีเส้นแบ่ง) · ไม่ขึ้นบนถนน ทางเดิน ลาน หรือใต้ของ
  const grs = { T: 4, X0: -152, X1: 152, Z0: -152, Z1: 74, W: 3072, H: 2304, P: 30, on: !1, k: 0, step: -1, next: 0, trail: [], lod: [], maps: [] };
  const grU = { gM1: { value: null }, gM2: { value: null }, gCam: { value: new H() }, gFar: { value: 60 }, gNear: { value: 9 }, gP: { value: Array.from({ length: grs.P }, () => new Kt(0, 0, 0, 0)) }, gPn: { value: 0 }, gTall: { value: 1 } };
  function grGeo(N, T3) {   // ใบเรียงตามลำดับความสำคัญ → วาดแค่ N ตัวแรกก็ยังกระจายทั่วแผ่น
    const r = folRnd(907), rows = T3 ? [[-1, 0], [1, 0], [0, 1]] : [[-1, 0], [1, 0], [-.72, .5], [.72, .5], [0, 1]], tri = T3 ? [0, 1, 2] : [0, 1, 2, 1, 3, 2, 2, 3, 4], n = rows.length, A = new Float32Array(N * n * 3), B = new Float32Array(N * n * 4), I = new Uint32Array(N * tri.length), g2 = 1.32471795724, a1 = 1 / g2, a2 = 1 / (g2 * g2);
    for (let i = 0; i < N; i++) { const x = (.5 + a1 * i + (r() - .5) * .012) % 1, z = (.5 + a2 * i + (r() - .5) * .012) % 1, q = r(), pr = (i + .5) / N; for (let k = 0; k < n; k++) { const o = i * n + k; A[o * 3] = rows[k][0]; A[o * 3 + 1] = rows[k][1]; A[o * 3 + 2] = 0; B[o * 4] = x; B[o * 4 + 1] = z; B[o * 4 + 2] = q; B[o * 4 + 3] = pr; } for (let k = 0; k < tri.length; k++) I[i * tri.length + k] = i * n + tri[k]; }
    return { A: new Je(A, 3), B: new Je(B, 4), I: new Je(I, 1), per: tri.length };
  }
  const GRS_VS = () => `
    attribute vec4 aB; attribute vec3 iT; uniform sampler2D gM1,gM2; uniform vec3 gCam; uniform float gFar,gNear,gTall; uniform vec4 gP[${grs.P}]; uniform int gPn;
    uniform vec3 treeWindHeading; uniform float treeClock,treeGust; varying vec4 vG; varying vec3 vGp;
    float gHs(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453); }
    float gVn(vec2 p){ vec2 i=floor(p), f=fract(p); vec2 u=f*f*(3.0-2.0*f); return mix(mix(gHs(i),gHs(i+vec2(1,0)),u.x), mix(gHs(i+vec2(0,1)),gHs(i+vec2(1,1)),u.x), u.y); }
    float gShore(float x){ return min(${Rt.toFixed(1)}-7.0-2.0*sin(x*.07)-1.2*sin(x*.19+1.7)-.7*sin(x*.53+.4)-.35*sin(x*1.3), ${(Rt - 3.25).toFixed(2)}); }
    vec3 grN;
    vec3 grass(){
      vec2 q = aB.xy - .5; if (iT.z > 1.5) q = -q; if (mod(iT.z,2.) > .5) q = vec2(-q.y, q.x);
      vec2 w = iT.xy + (q + .5)*${grs.T.toFixed(1)};
      float d = distance(w, gCam.xz), rnd = fract(aB.z + gHs(floor(w*2.3))*.6), t = position.y;
      float keep = min(1., pow(gNear/max(d,.01), 1.28)), live = smoothstep(0., .16*keep + .004, keep - aB.w)*(1. - smoothstep(gFar*.74, gFar, d));
      vec2 muv = vec2((w.x - ${grs.X0.toFixed(1)})/${(grs.X1 - grs.X0).toFixed(1)}, (w.y - ${grs.Z0.toFixed(1)})/${(grs.Z1 - grs.Z0).toFixed(1)});
      vec2 m1 = textureLod(gM1, muv, 0.).rg, m2 = textureLod(gM2, muv, 0.).rg; float m = max(m1.r, m2.r), y0 = .008 + (m1.r > m2.r ? m1.g : m2.r > m1.r ? m2.g : max(m1.g, m2.g))*.5*step(m1.r + m2.r - m, 1.5); m = smoothstep(.45, .95, m);
      m *= smoothstep(.5, 2.6, gShore(w.x) - w.y + (gVn(w*1.3) - .5)*1.6);
      float patchy = gVn(w*.21), tuft = smoothstep(.60, .86, gVn(w*.63 + 7.))*smoothstep(.35, .7, patchy);
      float hgt = (.060 + .062*rnd + .036*patchy + .075*tuft*rnd)*gTall*live*m, wd = .0058*(1. + .5*rnd)*pow(keep, -.72)*min(1., live*2.5);
      if (hgt < .004) { grN = vec3(0.,1.,0.); vG = vec4(0.); vGp = vec3(w.x,-5.,w.y); return vec3(w.x, -5., w.y); }
      float ang = rnd*6.283*5. + aB.z*6.283, ln = .30 + .55*fract(rnd*7.7); vec2 ld = vec2(cos(ang), sin(ang));
      float fr = dot(w, treeWindHeading.xz), wave = .5 + .5*sin(treeClock*1.75 - fr*.62 + 1.9*gVn(w*.12 + treeClock*.05)); wave *= .55 + .45*sin(treeClock*.63 - fr*.17 + 2.); wave = clamp(wave, 0., 1.)*min(1.6, treeGust*.72);
      vec2 off = ld*ln*.55 + treeWindHeading.xz*(.16 + .95*wave) + .075*treeGust*vec2(sin(treeClock*5.3 + ang*3.), cos(treeClock*4.7 + ang*2.));
      float flat_ = 0.; if (d < 30.) for (int i = 0; i < ${grs.P}; i++) { if (i >= gPn) break; vec2 v = w - gP[i].xy; float l = length(v), k = (1. - smoothstep(gP[i].z*.40, gP[i].z, l))*gP[i].w; off += v/max(l,.03)*k*1.5; flat_ = max(flat_, k); }
      float cur = t*t, lo = length(off), bend = min(1., lo), up = hgt*(1. - .80*flat_);
      vec2 cs = normalize(gCam.xz - w + 1e-4), sd = normalize(mix(vec2(-ld.y, ld.x), vec2(-cs.y, cs.x)*sign(dot(vec2(-ld.y,ld.x), vec2(-cs.y,cs.x)) + .0001), .62));
      vec3 p = vec3(w.x, y0, w.y); p.xz += off/max(lo,.001)*bend*hgt*cur*1.05 + sd*position.x*wd*(1. - .25*t); p.y += up*(t - .30*bend*cur);
      vec2 fn = vec2(sd.y, -sd.x); fn *= sign(dot(fn, cs) + .0001); grN = normalize(vec3(fn.x*.34 + off.x*.18*t, 1., fn.y*.34 + off.y*.18*t));
      vG = vec4(t*(1. - .45*flat_), gVn(w*.019)*.6 + gVn(w*.061)*.4, rnd, wave*t); vGp = p; return p;
    }`;
  function grMat() {
    if (grs.mat) return grs.mat; const m = new bt({ color: 0xffffff, side: Ke });
    m.onBeforeCompile = (sh) => {
      Object.assign(sh.uniforms, grU, { treeClock: ccsTreeClock, treeWindHeading: h0.windHeading, treeGust: ccsTreeGust, fSun: h0.sunDir });
      sh.vertexShader = GRS_VS() + "\n" + sh.vertexShader.replace("#include <beginnormal_vertex>", "vec3 grP = grass(); vec3 objectNormal = grN;").replace("#include <begin_vertex>", "vec3 transformed = grP;");
      sh.fragmentShader = "#define CCS_NOWET\nuniform vec3 fSun; varying vec4 vG; varying vec3 vGp;\n" + sh.fragmentShader
        .replace("#include <map_fragment>", `
          vec3 gb = ${CCS_GRASS_AVG}*mix(vec3(.86,.96,.82), vec3(1.62,1.34,.92), smoothstep(.24,.76,vG.y))*1.35;
          float gt = vG.x; vec3 gc = gb*mix(.60, 1.72, gt); gc *= mix(vec3(1.), vec3(1.22,1.04,.74), gt*(.35 + .65*vG.z)); gc *= 1. + .30*vG.w; gc = mix(gc, gc*vec3(1.35,1.10,.55), step(.93, vG.z)*gt*.7);
          diffuseColor.rgb = gc;`)
        .replace("#include <normal_fragment_begin>", "vec3 normal = normalize(vNormal); vec3 nonPerturbedNormal = normal;")
        .replace("#include <lights_fragment_end>", `#include <lights_fragment_end>
          { vec3 V = normalize(cameraPosition - vGp); float bk = pow(max(dot(-V, normalize(fSun)), 0.), 4.); reflectedLight.directDiffuse *= 1. + bk*1.1*vG.x; }`);
    };
    m.customProgramCacheKey = () => "grass351"; m.name = "grass351"; return (grs.mat = m);
  }
  function grBuild() {
    if (grs.on) return; const q = v3(), lite = q === "low" || ccsGroundLite(), N = lite ? 1500 : q === "mid" ? 3600 : 6400, far = lite ? 30 : q === "mid" ? 48 : 64; grU.gFar.value = far; grU.gNear.value = lite ? 6 : 9; grs.far = grs.far0 = far; grs.near0 = grU.gNear.value; grs.N = N;
    const near = grGeo(N, !1), thin = grGeo(N, !0), cap = Math.pow(far * 2 / grs.T + 3, 2) | 0, kp = (d) => Math.min(1, Math.pow(grU.gNear.value / d, 1.28));
    for (const [d0, G] of [[0, near], [8, near], [16, near], [26, thin], [40, thin]]) {
      if (d0 >= far) continue; const g = new zu(); g.setAttribute("position", G.A); g.setAttribute("normal", G.A); g.setAttribute("aB", G.B); g.setIndex(G.I); const it = new eo(new Float32Array(cap * 3), 3); it.setUsage(35048); g.setAttribute("iT", it); g.instanceCount = 0; g.setDrawRange(0, Math.min(N, Math.ceil(N * kp(Math.max(.1, d0)) * 1.02)) * G.per);
      const o = new R(g, grMat()); o.frustumCulled = !1; o.castShadow = !1; o.receiveShadow = !0; o.matrixAutoUpdate = !1; Object.assign(o.userData, { noOcc: !0, noCull: !0, noMerge: !0, grass: 1 }); o.name = "grass351"; o.visible = !1; K.add(o); grs.lod.push({ o, g, it, d0, n: 0, per: G.per });
    }
    grs.rt = [0, 1].map(() => { const t = new qn(lite ? 1536 : grs.W, lite ? 1152 : grs.H, { format: 1030, type: 1009, depthBuffer: !0, minFilter: 1006, magFilter: 1006, generateMipmaps: !1 }); return t; });
    grU.gM1.value = grs.rt[0].texture; grU.gM2.value = grs.rt[1].texture; grs.on = !0; grs.next = 0; grs.step = 0;
  }
  // แผนที่ "ตรงไหนเป็นสนาม": ถ่ายจากด้านบนที่ความสูง 0.9 ม. — มีอะไรวางอยู่ = ไม่มีหญ้า (ทำทีละแถบ ไม่กระตุก)
  const GRS_STRIPS = 6;
  function grSkip(o) {
    if (o.isSprite || o.isPoints || o.isLine || o.isSkinnedMesh || o.userData.folG || o.userData.fol || o.userData.grass || o.userData.ccsLawn || o.userData.grassOK) return !0; if (!o.isMesh) return !1; const m = Array.isArray(o.material) ? o.material[0] : o.material; if (!m || m.visible === !1) return !0;
    return m.transparent && (!m.depthWrite || m.isMeshBasicMaterial || m.isShaderMaterial || m.opacity < .6);
  }
  function grBake(i) {
    const rt = grs.rt[grs.k % 2], hid = [], cam = (grs.cam ??= new Ro(-1, 1, 1, -1, .01, 1)), w = (grs.X1 - grs.X0) / GRS_STRIPS, xc = grs.X0 + w * (i + .5), h2 = (grs.Z1 - grs.Z0) / 2; grs.black ??= Object.assign(new be({ color: 0, side: Ke, fog: !1 }), { userData: { now: 1 } });
    cam.left = -w / 2; cam.right = w / 2; cam.top = h2; cam.bottom = -h2; cam.near = .001; cam.far = .8883; cam.position.set(xc, .9, (grs.Z0 + grs.Z1) / 2); cam.up.set(0, 0, 1); cam.lookAt(xc, 0, cam.position.z); cam.layers.enableAll(); cam.updateProjectionMatrix(); cam.updateMatrixWorld();   // แกน +z ของโลก = v เพิ่ม, x กลับด้านแก้ด้วยการสลับซ้าย-ขวา
    cam.left = w / 2; cam.right = -w / 2; cam.updateProjectionMatrix();
    const mv = new Set(); for (const l of [Le, wi, Nn, El, Pr, ml]) for (const n of l) n?.rig?.root && mv.add(n.rig.root); for (const n of cl) n?.o && mv.add(n.o); for (const n of gl) n?.c?.group && mv.add(n.c.group); for (const n of _d) { const s = n.mesh ?? n.o; s && mv.add(s); }
    const walk = (o) => { if (!o.visible) return; if (mv.has(o) || grSkip(o)) { o.visible = !1; hid.push(o); if (mv.has(o)) return; if (!o.children.length) return; } for (const c of o.children) walk(c); };
    const gv = wn.g?.visible; wn.g && (wn.g.visible = !0); const fv = [FRM.g, GLF.g, ALY.g, CMP.g, HPF.g, ...TWN.hid].filter((o) => o && !o.visible); for (const o of fv) o.visible = !0; walk(K); /* v360: สถานที่ใหม่ที่ซ่อนตอนอยู่ไกล ต้องนับว่ามีของวางอยู่ */  const R0 = dn.getRenderTarget(), bg = K.background, om = K.overrideMaterial, fog = K.fog, au = dn.shadowMap.autoUpdate, cc = new ae(), ca = dn.getClearAlpha(), ac = dn.autoClear; dn.getClearColor(cc);
    try { K.background = null; K.fog = null; K.overrideMaterial = grs.black; dn.shadowMap.autoUpdate = !1; const sw = rt.width / GRS_STRIPS; rt.viewport.set(sw * i, 0, sw, rt.height); rt.scissor.set(sw * i, 0, sw, rt.height); rt.scissorTest = !0; dn.setRenderTarget(rt); dn.setClearColor(0xff0000, 1); dn.autoClear = !0; dn.clear(); dn.render(K, cam); K.overrideMaterial = null; dn.autoClear = !1; for (const [o, m] of grs.maps) { if (!o.parent) continue; const q = o.material, v = []; for (let p = o; p && p !== K; p = p.parent) if (!p.visible) { v.push(p); p.visible = !0; } o.material = m; try { dn.render(o, cam); } finally { o.material = q; for (const p of v) p.visible = !1; } } } catch (e) { console.warn("grass mask", e); } finally {
      rt.scissorTest = !1; rt.viewport.set(0, 0, rt.width, rt.height); rt.scissor.set(0, 0, rt.width, rt.height); K.background = bg; K.fog = fog; K.overrideMaterial = om; dn.shadowMap.autoUpdate = au; dn.setClearColor(cc, ca); dn.autoClear = ac; dn.setRenderTarget(R0); for (const o of hid) o.visible = !0; wn.g && (wn.g.visible = gv); for (const o of fv) o.visible = !1; }
  }
  // พื้นที่ไม่ใช่สนามใหญ่แต่ควรมีหญ้า: ลานฝึก (อ่านสีจากลาย เว้นทางดิน) และพื้นเขียวในสวนสายรุ้ง
  function grSoft(o, vc) {
    const m = new Qt({ side: Ke, polygonOffset: !0, polygonOffsetFactor: -1, polygonOffsetUnits: -4, uniforms: { map: { value: o.material.map ?? null } }, vertexShader: (vc ? "attribute vec3 color;" : "") + "varying vec3 c; varying vec2 u; varying float ny,wy; void main(){ u = uv; wy = (modelMatrix*vec4(position,1.)).y*2.; ny = normal.y; c = " + (vc ? "color" : "vec3(0.)") + "; vec4 mvPosition = modelViewMatrix*vec4(position,1.); gl_Position = projectionMatrix*mvPosition; }", fragmentShader: "uniform sampler2D map; varying vec3 c; varying vec2 u; varying float ny,wy; void main(){ " + (vc ? "if (distance(c, vec3(.13,.28,.045)) > .03) discard; gl_FragColor = vec4(1.,wy,0.,1.);" : "vec3 t = texture2D(map, u).rgb; gl_FragColor = vec4(smoothstep(1.05, 1.45, t.g/max(t.r,.001)), wy, 0., 1.);") + " }" });
    grs.maps.push([o, m]);
  }
  function grBakeAll() { for (let i = 0; i < GRS_STRIPS; i++) grBake(i); grs.k++; }
  // เครื่องไม่ไหว (ต่ำกว่า ~52 เฟรมต่อเนื่อง) → ลดความถี่และระยะหญ้าเองทีละขั้น ภาพยังเต็มสนาม
  const grQ = { q: 1, t: 0, n: 0, a: 0 };
  function grPace(now) {
    const d = now - grQ.t; grQ.t = now; if (!j.started || d > .25 || document.hidden) { grQ.n = grQ.a = 0; return; } grQ.n++; grQ.a += d; if (grQ.a < 4) return; const f = grQ.n / grQ.a; grQ.n = grQ.a = 0; grQ.bad = f < 52 ? (grQ.bad ?? 0) + 1 : 0; if (grQ.bad >= 2 && grQ.q > .3) { grQ.bad = 0; grSet(grQ.q * .68); }
  }
  function grSet(q) { grQ.q = q; const n = (grU.gNear.value = grs.near0 * Math.sqrt(q)); grs.far = grU.gFar.value = Math.max(26, grs.far0 * (.5 + .5 * q)); for (const L of grs.lod) L.g.setDrawRange(0, Math.min(grs.N, Math.ceil(grs.N * Math.min(1, Math.pow(n / Math.max(.1, L.d0), 1.28)) * 1.02)) * L.per); }
  function grTick(view) {
    if (!grs.on) return; const on = view || !Se, C = (view ?? Lt).position; if (!on) { for (const l of [grs.lod, grs.fl ?? []]) for (const L of l) L.o.visible = !1; if (bfly.o) bfly.o.visible = !1; return; }
    const now = performance.now() / 1e3; if (view) { grU.gPn.value = 0; grU.gCam.value.copy(C); return grTiles(C); } bflyTick(now); if (!grs.next) grs.next = now + 14; else if (now > grs.next && j.started && grs.k < 3 && (G6 && ccsIdle78(1200) || now > grs.next + 90)) { grBake(grs.step++); grs.next = now + .35; if (grs.step >= GRS_STRIPS) { grs.step = 0; grs.k++; grs.next = now + 20; } }   // ถ่ายซ้ำช่วงแรกเผื่อของที่โหลดทีหลัง
    grPace(now);
    // คน/หมา/ลูกบอลที่เหยียบหญ้า + รอยที่น้องเพิ่งเดินผ่าน (ค่อย ๆ ตั้งขึ้น)
    const P = grU.gP.value, me2 = Le[0]?.pos; let n = 0; const put = (x, z, r, k) => { n < grs.P && P[n++].set(x, z, r, k); };
    if (me2) { const y = Le[0].rig?.root?.position.y ?? 0; if (me2.y < .35 && y < .5) { put(me2.x, me2.z, .40, 1); const L = grs.trail[grs.trail.length - 1]; if (!L || Math.hypot(L.x - me2.x, L.z - me2.z) > .26) { grs.trail.push({ x: me2.x, z: me2.z, t: now }); grs.trail.length > 16 && grs.trail.shift(); } } while (grs.trail.length && now - grs.trail[0].t > 5) grs.trail.shift(); for (const q of grs.trail) put(q.x, q.z, .27, .85 * Math.min(1, (5 - (now - q.t)) / 3.5)); }
    for (const l of [Le, wi, Nn]) for (let i = l === Le ? 1 : 0; i < l.length && n < grs.P; i++) { const p = l[i].rig?.root, q = p?.position; p?.visible && q.y < .4 && Math.hypot(q.x - C.x, q.z - C.z) < 24 && put(q.x, q.z, .36, 1); } grU.gPn.value = n; grU.gCam.value.copy(C);
    grTiles(C);
  }
  function grTiles(C) {   // แผ่นที่กล้องเห็น แบ่งตามระยะ
    const AL = grs.fl ? grs.lod.concat(grs.fl) : grs.lod; for (const L of AL) L.n = 0; const T = grs.T, R2 = grs.far, i0 = Math.floor((C.x - R2) / T), i1 = Math.floor((C.x + R2) / T), k0 = Math.floor((C.z - R2) / T), k1 = Math.min(Math.floor((C.z + R2) / T), 17), hi = Math.max(0, C.y - 1); if (hi < R2) { folSp.radius = T * .75;
      for (let i = i0; i <= i1; i++) for (let k = k0; k <= k1; k++) { const x = (i + .5) * T, z = (k + .5) * T, d = Math.max(0, Math.hypot(x - C.x, z - C.z) - T * .71); if (d > R2 || (Math.abs(z) < vn - 2.4)) continue; folSp.center.set(x, .1, z); if (!folFr.intersectsSphere(folSp)) continue; let L = grs.lod[0]; for (const q of grs.lod) if (d >= q.d0) L = q; const h = (i * 73856093 ^ k * 19349663) >>> 3; if (grs.fl && d < 40) { let F = grs.fl[0]; for (const q of grs.fl) if (d >= q.d0) F = q; if (F.n < 460) { F.it.array.set([i * T, k * T, h & 3], F.n * 3); F.n++; } } L.it.array.set([i * T, k * T, h & 3], L.n * 3); L.n++; } }
    for (const L of AL) { L.g.instanceCount = L.n; L.o.visible = L.n > 0; if (L.n) { L.it.clearUpdateRanges(); L.it.addUpdateRange(0, L.n * 3); L.it.needsUpdate = !0; } }
  }
