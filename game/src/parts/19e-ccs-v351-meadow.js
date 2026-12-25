  // v351: ของในทุ่ง — ดอกไม้เล็กเป็นหย่อม ก้อนหินมีเหลี่ยม พุ่มไม้ริมต้นไม้ และผีเสื้อบินเล่น
  function folFlowerGeo() {   // ดอก 5 กลีบ (สวนสายรุ้ง) กลีบย้อมสีได้ เกสรเหลือง
    if (folFlowerGeo.g) return folFlowerGeo.g; const G = new FolGeo(); folPetals(G, folV(0, 0, 0), folV(0, 1, 0), 1, .1); const g = G.done(), a = G.a, c = []; for (let i = 0; i < a.length; i += 4) { const k = a[i + 1] > 1.5; c.push(k ? .75 : a[i], k ? .42 : a[i], k ? .06 : a[i]); } g.setAttribute("color", new Fe(c, 3)); g.deleteAttribute("fA"); return (folFlowerGeo.g = g);
  }
  function folCropGeo() {   // ใบผักโค้ง สองหน้า
    if (folCropGeo.g) return folCropGeo.g; const p = [], n = [], I = [], P = [[0, .03, 0], [.25, .26, .10], [.55, .30, .16], [.82, .18, .12], [1, .01, .02]]; for (const s of [1, -1]) { const b = p.length / 3; for (const [x, w, y] of P) for (const k of [-1, 0, 1]) { p.push(x - .28, y + Math.abs(k) * w * .28, k * w); const v = folV(-.15, 1, -k * .5).normalize().multiplyScalar(s); n.push(v.x, v.y, v.z); } for (let i = 0; i < 4; i++) for (let k = 0; k < 2; k++) { const o = b + i * 3 + k; s > 0 ? I.push(o, o + 1, o + 3, o + 1, o + 4, o + 3) : I.push(o, o + 3, o + 1, o + 1, o + 3, o + 4); } }
    const g = new qe(); g.setAttribute("position", new Fe(p, 3)); g.setAttribute("normal", new Fe(n, 3)); g.setAttribute("uv", new Fe(new Float32Array(p.length / 3 * 2), 2)); g.setIndex(I); return (folCropGeo.g = g);
  }
  // ---------- ดอกไม้เล็กในสนาม (ปูตามกล้องแบบเดียวกับหญ้า) ----------
  const FL_VS = () => GRS_VS().replace("vec3 grN;", "attribute float aK; varying float vK; varying vec3 vC; vec3 grN;").replace(/vec3 grass\(\)\{[\s\S]*$/, `
    vec3 flower(){
      vec2 q = aB.xy - .5; if (iT.z > 1.5) q = -q; if (mod(iT.z,2.) > .5) q = vec2(-q.y, q.x);
      vec2 w = iT.xy + (q + .5)*${grs.T.toFixed(1)}; w += (vec2(gHs(floor(w)), gHs(floor(w) + 9.)) - .5)*.7;
      float d = distance(w, gCam.xz), rnd = fract(aB.z + gHs(floor(w*1.7))), keep = min(1., pow(13./max(d,.01), 1.1)), live = smoothstep(0., .1, keep - aB.w)*(1. - smoothstep(30., 40., d));
      float pt = gVn(w*.105 + 31.)*.72 + gVn(w*.34 + 5.)*.28; live *= smoothstep(.555, .64, pt + (aB.w - .5)*.05);
      vec2 muv = vec2((w.x - ${grs.X0.toFixed(1)})/${(grs.X1 - grs.X0).toFixed(1)}, (w.y - ${grs.Z0.toFixed(1)})/${(grs.Z1 - grs.Z0).toFixed(1)});
      vec2 m1 = textureLod(gM1, muv, 0.).rg, m2 = textureLod(gM2, muv, 0.).rg; float y0 = .008 + (m1.r > m2.r ? m1.g : m2.g > m1.g ? m2.g : m1.g)*.5; live *= step(.7, max(m1.r, m2.r)); live *= smoothstep(2.2, 3.2, gShore(w.x) - w.y);
      grN = vec3(0.,1.,0.); vG = vec4(0.); vK = aK; vC = vec3(1.); vGp = vec3(w.x,-5.,w.y); if (live < .05) return vGp;
      float hue = gHs(floor(w*.085 + gVn(w*.2)*1.2) + 3.), pick = fract(hue + step(.82, rnd)*.37);
      vC = pick < .30 ? vec3(.95,.95,.92) : pick < .50 ? vec3(.13,.28,.82) : pick < .68 ? vec3(1.,.42,.05) : pick < .84 ? vec3(1.,.72,.08) : vec3(.92,.24,.46);
      float ang = rnd*40., hgt = (.105 + .075*rnd)*min(1., live*1.5), s = (.030 + .016*fract(rnd*5.3))*live*(1. + .035*d);
      float fr = dot(w, treeWindHeading.xz), wave = .5 + .5*sin(treeClock*1.75 - fr*.62 + rnd*2.); vec2 off = vec2(cos(ang), sin(ang))*.28 + treeWindHeading.xz*(.10 + .55*wave*min(1.5, treeGust*.7)) + .06*vec2(sin(treeClock*4.1 + ang), cos(treeClock*3.7 + ang));
      float fl_ = 0.; if (d < 30.) for (int i = 0; i < ${grs.P}; i++) { if (i >= gPn) break; vec2 v = w - gP[i].xy; float l = length(v), k = (1. - smoothstep(gP[i].z*.40, gP[i].z, l))*gP[i].w; off += v/max(l,.03)*k*1.4; fl_ = max(fl_, k); }
      float lo = length(off); off *= min(1., lo)/max(lo,.001); hgt *= 1. - .72*fl_;
      float ca = cos(ang), sa = sin(ang); vec3 L = position; L.xz = mat2(ca, sa, -sa, ca)*L.xz; vec3 top = vec3(w.x + off.x*hgt, y0 + hgt*(1. - .3*min(1., lo)), w.y + off.y*hgt), up = normalize(vec3(off.x*.8, 1., off.y*.8)), sx = normalize(cross(vec3(0.,0.,1.), up)), sz = cross(sx, up)*-1.;
      vec3 p; if (aK < .5) { vec2 cs = normalize(gCam.xz - w + 1e-4); p = mix(vec3(w.x, y0, w.y), top, position.y); p.xz += vec2(-cs.y, cs.x)*position.x*.0035*(1. + .05*d); } else p = top + (sx*L.x + up*L.y + sz*L.z)*s;
      grN = up; vG = vec4(aK < .5 ? position.y : 1., gVn(w*.019)*.6 + gVn(w*.061)*.4, rnd, length(position.xz)); vGp = p; return p;
    }`);
  function flGeo(N) {
    const P = new FolGeo(); folPetals(P, folV(0, 0, 0), folV(0, 1, 0), 1, 0); const pv = P.p.length / 3, n = pv + 3, r = folRnd(611), A = new Float32Array(N * n * 3), B = new Float32Array(N * n * 4), Kk = new Float32Array(N * n), I = []; const g2 = 1.32471795724, a1 = 1 / g2, a2 = 1 / (g2 * g2);
    for (let i = 0; i < N; i++) { const o = i * n, x = (.5 + a1 * i + (r() - .5) * .05 + 1) % 1, z = (.5 + a2 * i + (r() - .5) * .05 + 1) % 1, q = r(); for (let k = 0; k < n; k++) { const v = o + k; if (k < 3) { A.set([[-1, 0, 0], [1, 0, 0], [0, 1, 0]][k], v * 3); Kk[v] = 0; } else { A.set(P.p.slice((k - 3) * 3, (k - 3) * 3 + 3), v * 3); Kk[v] = P.a[(k - 3) * 4 + 1] > 1.5 ? 2 : 1; } B.set([x, z, q, (i + .5) / N], v * 4); } I.push(o, o + 1, o + 2); for (const t of P.i) I.push(o + 3 + t); }
    return { A: new Je(A, 3), B: new Je(B, 4), K: new Je(Kk, 1), I: new Je(new Uint32Array(I), 1), per: 3 + P.i.length };
  }
  function flMat() {
    const m = new bt({ color: 0xffffff, side: Ke }); m.onBeforeCompile = (sh) => {
      Object.assign(sh.uniforms, grU, { treeClock: ccsTreeClock, treeWindHeading: h0.windHeading, treeGust: ccsTreeGust });
      sh.vertexShader = FL_VS() + "\n" + sh.vertexShader.replace("#include <beginnormal_vertex>", "vec3 grP = flower(); vec3 objectNormal = grN;").replace("#include <begin_vertex>", "vec3 transformed = grP;");
      sh.fragmentShader = "#define CCS_NOWET\nvarying vec4 vG; varying vec3 vGp; varying float vK; varying vec3 vC;\n" + sh.fragmentShader.replace("#include <map_fragment>", "diffuseColor.rgb = vK < .5 ? vec3(.10,.26,.035) : vK > 1.5 ? vec3(.95,.52,.04) : vC*mix(.62, 1.08, smoothstep(.1,.8,vG.w));").replace("#include <normal_fragment_begin>", "vec3 normal = normalize(vNormal); vec3 nonPerturbedNormal = normal;");
    }; m.customProgramCacheKey = () => "flower351"; m.name = "flower351"; return m;
  }
  function flBuild() {
    if (v3() === "low") return; const N = 190, G = flGeo(N), M = flMat(), cap = 460;
    for (const [d0, k] of [[0, 1], [18, .74], [26, .5]]) { const g = new zu(); g.setAttribute("position", G.A); g.setAttribute("normal", G.A); g.setAttribute("aB", G.B); g.setAttribute("aK", G.K); g.setIndex(G.I); const it = new eo(new Float32Array(cap * 3), 3); it.setUsage(35048); g.setAttribute("iT", it); g.instanceCount = 0; g.setDrawRange(0, Math.ceil(N * k) * G.per); const o = new R(g, M); o.frustumCulled = !1; o.receiveShadow = !0; o.matrixAutoUpdate = !1; Object.assign(o.userData, { noOcc: !0, noCull: !0, noMerge: !0, grass: 1 }); o.name = "flower351"; o.visible = !1; K.add(o); (grs.fl ??= []).push({ o, g, it, d0, n: 0 }); }
  }
  // ---------- ก้อนหินและพุ่มไม้ประปราย (อ่านแผนที่สนามก่อน จะได้ไม่ทับทางเดิน) ----------
  function grLawn(x, z, rad) { const m = grs.cpu; if (!m) return !1; for (const [a, b] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1], [.7, .7], [-.7, .7], [.7, -.7], [-.7, -.7]]) { const u = Math.round((x + a * rad - grs.X0) / (grs.X1 - grs.X0) * m.w), v = Math.round((z + b * rad - grs.Z0) / (grs.Z1 - grs.Z0) * m.h); if (u < 0 || v < 0 || u >= m.w || v >= m.h || m.d[(v * m.w + u) * 2] < 200) return !1; } return !0; }
  function grReadMask() { const t = grs.rt[(grs.k + 1) % 2], b = new Uint8Array(t.width * t.height * 4); dn.readRenderTargetPixels(t, 0, 0, t.width, t.height, b); grs.cpu = { w: t.width, h: t.height, d: b }; }
  function meadowSpot(r, rad, tries = 40) { for (let i = 0; i < tries; i++) { const x = -142 + r() * 284, z = -128 + r() * 188; if (Math.abs(z) < Mt + 2.5 || z > Rt - 14 || !grLawn(x, z, rad) || ccsCoasterLand(x, z)) continue; const p = folV(x, 0, z); if (marketReserve(p) || inGarden(p, 3) || !ccsFree(x, z, rad, !0)) continue; return p; } return null; }
  function meadowBuild() {
    const r = folRnd(4242), M = new Oe(), Q = new At(), E = new Yn(), S = new H(), geo = [0, 1, 2].map((k) => isleBoulder(231 + k * 13, 22, { rx: 1, ry: .82 + .12 * k, rz: .86, sharp: 9 + k * 2, planes: 12 + k * 2, strata: k === 1 ? 1.2 : 0 })), sets = [[], [], []];
    for (let i = 0; i < 46; i++) { const big = i < 20, s = big ? .62 + r() * .62 : .26 + r() * .26, p = meadowSpot(r, s * 1.5 + .5); if (!p) continue; const n = big ? 2 + (r() * 3 | 0) : 1; for (let k = 0; k < n; k++) { const q = k ? s * (.28 + .3 * r()) : s, a = r() * 6.283, d = k ? s * .95 + q * .55 : 0, x = p.x + Math.cos(a) * d, z = p.z + Math.sin(a) * d; Q.setFromEuler(E.set((r() - .5) * .35, r() * 6.283, (r() - .5) * .35)); sets[(i + k) % 3].push(M.clone().compose(folV(x, q * .22, z), Q, S.set(q * (1 + .25 * r()), q * (.72 + .3 * r()), q))); q > .3 ? pt.push({ x, z, hw: q * .72, hd: q * .72 }) : (qt.soft ??= []).push({ x, z, r: q * .9 }); } }
    const mat = isleMat("land"); sets.forEach((L, k) => { if (!L.length) return; const o = new di(geo[k], mat, L.length); L.forEach((m, i) => o.setMatrixAt(i, m)); o.castShadow = o.receiveShadow = !0; o.computeBoundingSphere(); o.name = "rock351"; Object.assign(o.userData, { noOcc: !0, noMerge: !0, noCull: !0 }); K.add(o); });
    const FL = [["f_white", "f_yellow"], ["f_pink", "f_white"], ["f_orange", "f_yellow"], ["f_blue", "f_white"], ["f_lilac", "f_pink"], null, null]; const near = lo.filter((p) => Math.abs(p.z) > Mt + 5 && p.z < Rt - 18);
    for (let i = 0; i < 64; i++) { let p = null; if (i < 40 && near.length) for (let k = 0; k < 10 && !p; k++) { const t = near[(r() * near.length) | 0], a = r() * 6.283, d = 1.3 + r() * 1.6, x = t.x + Math.cos(a) * d, z = t.z + Math.sin(a) * d; grLawn(x, z, .9) && ccsFree(x, z, .7, !0) && !marketReserve(folV(x, 0, z)) && !inGarden(folV(x, 0, z), 2) && !ccsCoasterLand(x, z) && (p = folV(x, 0, z)); } else p = meadowSpot(r, 1.2); if (!p) continue; const s = .75 + r() * .75; folBushAt(K, p.x, 0, p.z, s, FL[(r() * FL.length) | 0]); pt.push({ x: p.x, z: p.z, hw: s * .34, hd: s * .34 }); }
  }
  // ---------- ผีเสื้อ (กลางวัน ฝนไม่ตก) ----------
  const bfly = { list: [], o: null, t: 0 };
  function bflyBuild() {
    const p = [], c = [], w = [], I = [], wing = (s) => { const b = p.length / 3, P = [[0, 0, 0, 1], [.10, .62, .42, .95], [.42, 1.02, .62, .12], [.78, .92, .30, .10], [.80, .50, .10, .80], [.46, .10, -.06, 1], [.62, .22, -.42, .75], [.44, .18, -.88, .10], [.10, .12, -.66, .55]]; for (const [x, , z, k] of P) { p.push(x * s, 0, z); c.push(k, k, k); w.push(s); } for (let i = 1; i < P.length - 1; i++) s > 0 ? I.push(b, b + i, b + i + 1) : I.push(b, b + i + 1, b + i); }; wing(1); wing(-1); const b = p.length / 3; for (const [x, y, z] of [[-.05, 0, .42], [.05, 0, .42], [.04, .05, -.42], [-.04, .05, -.42]]) { p.push(x, y, z); c.push(.06, .05, .05); w.push(0); } I.push(b, b + 1, b + 2, b, b + 2, b + 3);
    const g = new qe(); g.setAttribute("position", new Fe(p, 3)); g.setAttribute("color", new Fe(c, 3)); g.setAttribute("aW", new Fe(w, 1)); g.setIndex(I); g.computeVertexNormals(); const N = 18, ph = new Float32Array(N); for (let i = 0; i < N; i++) ph[i] = i * 1.7; g.setAttribute("aP", new eo(ph, 1)); const m = new bt({ vertexColors: !0, side: Ke }); m.onBeforeCompile = (sh) => { sh.uniforms.treeClock = ccsTreeClock; sh.vertexShader = "attribute float aW,aP; uniform float treeClock;\n" + sh.vertexShader.replace("#include <begin_vertex>", "vec3 transformed = position; { float f = .25 + 1.05*sin(treeClock*(17. + 3.*sin(aP)) + aP*5.)*(.72 + .28*sin(treeClock*1.3 + aP)); float x = abs(position.x); if (abs(aW) > .5) { transformed.x = sign(aW)*x*cos(f); transformed.y = x*sin(f); } }"); sh.fragmentShader = "#define CCS_NOWET\n" + sh.fragmentShader; }; m.customProgramCacheKey = () => "bfly351";
    const o = new di(g, m, N); o.count = 0; o.frustumCulled = !1; Object.assign(o.userData, { noOcc: !0, noCull: !0, noMerge: !0, noChunk: !0, grassOK: 1 }); o.name = "butterfly351"; const col = [0xffffff, 0xffb02e, 0x5fa8ff, 0xffe45c, 0xff8a5c, 0xc79bff], C = new ae(); for (let i = 0; i < N; i++) o.setColorAt(i, C.setHex(col[i % col.length])); K.add(o); bfly.o = o; bfly.d = new J(); for (let i = 0; i < N; i++) bfly.list.push({ p: new H(1e4, 0, 0), v: new H(), g: new H(), t: 0, y: 0 });
  }
  function bflyTick(now) {
    const o = bfly.o; if (!o) return; const dt = Math.min(.05, Math.max(0, now - bfly.t)); bfly.t = now; const me2 = Le[0]?.pos, day = h0.daylight.value > .45 && h0.storm.value < .25; o.visible = !Se && day && !!me2; if (!o.visible) { o.count = 0; return; }
    let n = 0; for (const b of bfly.list) { if (Math.hypot(b.p.x - me2.x, b.p.z - me2.z) > 20) { const a = Math.random() * 6.283, d = 6 + Math.random() * 12; b.p.set(me2.x + Math.cos(a) * d, .4 + Math.random(), me2.z + Math.sin(a) * d); b.t = 0; b.ok = grLawn(b.p.x, b.p.z, .4); if (!b.ok) { b.p.x = 1e4; continue; } } b.t -= dt; if (b.t <= 0) { b.t = .7 + Math.random() * 1.6; const a = Math.random() * 6.283, d = 1 + Math.random() * 3; b.g.set(b.p.x + Math.cos(a) * d, .22 + Math.random() * 1.15, b.p.z + Math.sin(a) * d); grLawn(b.g.x, b.g.z, .3) || b.g.set(b.p.x, .8, b.p.z); const q = Math.hypot(b.p.x - me2.x, b.p.z - me2.z); q < 1.2 && b.g.set(b.p.x + (b.p.x - me2.x) * 2, 1.5, b.p.z + (b.p.z - me2.z) * 2); }
      b.v.x += (b.g.x - b.p.x) * dt * 1.6 - b.v.x * dt * 1.5; b.v.y += (b.g.y - b.p.y) * dt * 3 - b.v.y * dt * 2 + Math.sin(now * 9 + b.y * 9) * dt * 1.6; b.v.z += (b.g.z - b.p.z) * dt * 1.6 - b.v.z * dt * 1.5; b.p.addScaledVector(b.v, dt); b.p.y = Math.max(.16, b.p.y); const T = Math.atan2(b.v.x, b.v.z); b.y += Math.atan2(Math.sin(T - b.y), Math.cos(T - b.y)) * Math.min(1, dt * 5); const D = bfly.d; D.position.copy(b.p); D.rotation.set(-.35, b.y, Math.sin(now * 3 + b.t) * .2); D.scale.setScalar(.085); D.updateMatrix(); o.setMatrixAt(n++, D.matrix); }
    o.count = n; if (n) o.instanceMatrix.needsUpdate = !0;
  }
  // ---------- จัดการทั้งหมดตอนโหลดเมือง ----------
  function natureInit() {
    ccsSafe(grBuild); ccsSafe(() => { grBakeAll(); grReadMask(); grs.first = 1; grs.next = 0; }); ccsSafe(meadowBuild); ccsSafe(flBuild); ccsSafe(bflyBuild); folGroveBuild(folBorder());
  }
  // กลีบดอก/หิ่งห้อยในสวน: มีรูปร่างจริง ไม่เป็นสี่เหลี่ยม
  function folDotTex(glow) {
    return ccsTexC(64, 64, (c) => { c.clearRect(0, 0, 64, 64); if (glow) { const g = c.createRadialGradient(32, 32, 1, 32, 32, 31); g.addColorStop(0, "#fff"); g.addColorStop(.25, "rgba(255,255,255,.75)"); g.addColorStop(1, "rgba(255,255,255,0)"); c.fillStyle = g; c.fillRect(0, 0, 64, 64); return; } c.translate(32, 32); c.rotate(.6); const g = c.createLinearGradient(0, -26, 0, 26); g.addColorStop(0, "#fff"); g.addColorStop(1, "#ffc4d6"); c.fillStyle = g; c.beginPath(); c.moveTo(0, 26); c.bezierCurveTo(-22, 8, -18, -22, -4, -26); c.quadraticCurveTo(0, -20, 4, -26); c.bezierCurveTo(18, -22, 22, 8, 0, 26); c.fill(); });
  }
