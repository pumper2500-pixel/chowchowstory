  // ===== v351: ผ้ากันเปื้อนผ้าจริง — จำลองผืนผ้า (แรงโน้มถ่วง แรงเหวี่ยงตามการเดิน/กระโดด ลม) มีความหนา ขอบกุ๊น ตะเข็บ ลายปักนูน สายริบบิ้นผูกโบว์หลังคอ =====
  var BIB_FX = 45, BIB_FY = 37, BIB_T = .0085, bibTex351 = null, bibW351 = {};
  function bibHW351(k) { const t = Math.max(0, (k - .62) / .38); return .95 + .05 * Math.min(1, k / .3) - .40 * (1 - Math.sqrt(Math.max(0, 1 - t * t * .96))); }   // ครึ่งกว้างตามแถว: มุมล่างโค้งมน
  function bibClothMat351() {
    if (!bibTex351) { const im = new Image(), t = bibTex351 = new ut(im); t.colorSpace = Ye; t.anisotropy = 16; t.wrapS = 1000; im.onload = () => { t.needsUpdate = !0; }; im.src = "tex/bib_sticker.webp"; }
    const m = new X({ map: bibTex351, roughness: .92 });
    m.onBeforeCompile = (sh) => {
      sh.fragmentShader = sh.fragmentShader.replace("#include <map_fragment>", `
        float back351=step(1.5,vMapUv.x);vec2 q351=vec2(vMapUv.x-2.*back351,vMapUv.y);vec4 tx351=texture2D(map,vec2(q351.x,q351.y));
        float em351=(tx351.a-.5)*2.*(1.-back351);float kk=1.-q351.y,tt=max(0.,(kk-.62)/.38),hw=.95+.05*min(1.,kk/.3)-.40*(1.-sqrt(max(0.,1.-tt*tt*.96)));
        float nr351=1.-smoothstep(1.6,4.6,length(vViewPosition));
        vec2 th=q351*vec2(150.,132.);float wv=(sin(th.x*6.2832)*.5+.5)*step(.5,fract(floor(th.y)*.5))+(sin(th.y*6.2832)*.5+.5)*(1.-step(.5,fract(floor(th.y)*.5)));
        float sat=sin((q351.x*.8+q351.y)*620.)*.5+.5;                                      // ด้ายปักเฉียงเงา
        diffuseColor.rgb*=mix(vec3(.93,.91,.87),tx351.rgb,1.-back351);
        diffuseColor.rgb*=mix(1.,mix(.90+.13*wv,.955+.07*sat,em351),nr351);
        float ex=(hw-abs(q351.x-.5)*2.)*.205,ey=min(q351.y,1.-q351.y)*.35,ed=min(ex,ey),al=ex<ey?q351.y*.35:q351.x*.41;
        float ln=smoothstep(.0022,.0012,abs(ed-.0215)),ds=smoothstep(.0,.08,fract(al*70.)-.30)*smoothstep(.0,.08,1.-fract(al*70.));float st351=ln*ds*(1.-back351);
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.055,.085,.22),st351);diffuseColor.rgb*=1.-.22*smoothstep(.022,.008,ed)-.10*ln*(1.-ds);
        float h351=(em351*.0032+em351*sat*.0006*nr351+(1.-em351)*wv*.0007*nr351+st351*.0016-ln*(1.-ds)*.0012);`)
        .replace("#include <normal_fragment_maps>", `{vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition);vec3 r1=cross(sy,normal),r2=cross(normal,sx);float dt=dot(sx,r1)*faceDirection;normal=normalize(abs(dt)*normal-sign(dt)*(dFdx(h351)*r1+dFdy(h351)*r2)*.85);}`)
        .replace("#include <roughnessmap_fragment>", "float roughnessFactor=mix(.93,.62,em351);")
        .replace("#include <lights_fragment_end>", "#include <lights_fragment_end>\nreflectedLight.directDiffuse+=diffuseColor.rgb*.03;");
    };
    m.customProgramCacheKey = () => "bib351c";
    return m;
  }
  function bibNavy351(rib) {
    const m = new X({ color: 0x18244f, roughness: .82 });
    m.onBeforeCompile = (sh) => {
      sh.fragmentShader = "varying vec3 vBP;\n" + sh.fragmentShader.replace("#include <color_fragment>", `#include <color_fragment>
        float g351=sin(vBP.x*900.+vBP.y*900.)*sin(vBP.y*900.-vBP.z*900.);diffuseColor.rgb*=.88+.20*g351*(1.-smoothstep(1.2,3.6,length(vViewPosition)));`);
      sh.vertexShader = "varying vec3 vBP;\n" + sh.vertexShader.replace(/void\s+main\s*\(\s*\)\s*\{/, "void main(){\n vBP=position;");
    };
    m.customProgramCacheKey = () => "bib351n";
    return m;
  }
  // น้ำหนัก Catmull-Rom จากตาข่ายหยาบ → ละเอียด
  function bibUp351(n, N) {
    return bibW351[n + "_" + N] ??= Array.from({ length: N }, (_, i) => {
      const x = i / (N - 1) * (n - 1), b = Math.min(n - 2, Math.floor(x)), t = x - b, c = (k) => Math.max(0, Math.min(n - 1, k)), t2 = t * t, t3 = t2 * t;
      return [c(b - 1), b, b + 1, c(b + 2), -.5 * t3 + t2 - .5 * t, 1.5 * t3 - 2.5 * t2 + 1, -1.5 * t3 + 2 * t2 + .5 * t, .5 * t3 - .5 * t2];
    });
  }
  // เขียนรูปทรงผืนผ้า (สองหน้า) และขอบกุ๊น จากตาข่ายจำลอง
  function bibWrite351(P, cols, rows, cloth, hem) {
    const X0 = BIB_FX, Y0 = BIB_FY, wx = bibUp351(cols, X0), wy = bibUp351(rows, Y0), S = bibWrite351.s ??= new Float32Array(X0 * Y0 * 3), N = bibWrite351.n ??= new Float32Array(X0 * Y0 * 3), T = bibWrite351.t ??= new Float32Array(X0 * 64 * 3);
    for (let j = 0; j < rows; j++) for (let i = 0; i < X0; i++) { const w = wx[i]; for (let k = 0; k < 3; k++) T[(j * X0 + i) * 3 + k] = P[(j * cols + w[0]) * 3 + k] * w[4] + P[(j * cols + w[1]) * 3 + k] * w[5] + P[(j * cols + w[2]) * 3 + k] * w[6] + P[(j * cols + w[3]) * 3 + k] * w[7]; }
    for (let j = 0; j < Y0; j++) { const w = wy[j]; for (let i = 0; i < X0 * 3; i++) S[j * X0 * 3 + i] = T[w[0] * X0 * 3 + i] * w[4] + T[w[1] * X0 * 3 + i] * w[5] + T[w[2] * X0 * 3 + i] * w[6] + T[w[3] * X0 * 3 + i] * w[7]; }
    for (let j = 0; j < Y0; j++) for (let i = 0; i < X0; i++) {
      const a = (j * X0 + Math.min(X0 - 1, i + 1)) * 3, b = (j * X0 + Math.max(0, i - 1)) * 3, c = (Math.max(0, j - 1) * X0 + i) * 3, d = (Math.min(Y0 - 1, j + 1) * X0 + i) * 3;
      const ux = S[a] - S[b], uy = S[a + 1] - S[b + 1], uz = S[a + 2] - S[b + 2], vx = S[c] - S[d], vy = S[c + 1] - S[d + 1], vz = S[c + 2] - S[d + 2];
      let x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx; const l = Math.hypot(x, y, z) || 1, q = (j * X0 + i) * 3; N[q] = x / l; N[q + 1] = y / l; N[q + 2] = z / l;
    }
    const p = cloth.attributes.position, n = cloth.attributes.normal, A = p.array, B = n.array, M = X0 * Y0 * 3, h = BIB_T / 2;
    for (let i = 0; i < M; i++) { A[i] = S[i] + N[i] * h; B[i] = N[i]; A[M + i] = S[i] - N[i] * h; B[M + i] = -N[i]; }
    p.needsUpdate = n.needsUpdate = !0;
    if (hem) {
      const hp = hem.attributes.position, hn = hem.attributes.normal, C = hp.array, D = hn.array, L = hem.userData.loop, R8 = 9; let o = 0;
      for (let q = 0; q < L.length; q++) {
        const a = L[q] * 3, e = L[(q + 1) % L.length] * 3, b = L[(q + L.length - 1) % L.length] * 3; let tx = S[e] - S[b], ty = S[e + 1] - S[b + 1], tz = S[e + 2] - S[b + 2]; const l = Math.hypot(tx, ty, tz) || 1; tx /= l; ty /= l; tz /= l;
        const nx = N[a], ny = N[a + 1], nz = N[a + 2], bx = ny * tz - nz * ty, by = nz * tx - nx * tz, bz = nx * ty - ny * tx;
        for (let k = 0; k < R8; k++) { const an = k / (R8 - 1) * 6.28318, cs = Math.cos(an), sn = Math.sin(an), dx = nx * cs + bx * sn, dy = ny * cs + by * sn, dz = nz * cs + bz * sn; C[o] = S[a] + nx * cs * .0088 + bx * sn * .0098; C[o + 1] = S[a + 1] + ny * cs * .0088 + by * sn * .0098; C[o + 2] = S[a + 2] + nz * cs * .0088 + bz * sn * .0098; D[o] = dx; D[o + 1] = dy; D[o + 2] = dz; o += 3; }
      }
      hp.needsUpdate = hn.needsUpdate = !0;
    }
  }
  function bibGeo351(P, cols, rows) {
    const X0 = BIB_FX, Y0 = BIB_FY, n = X0 * Y0, g = new qe(), uv = new Float32Array(n * 4), ix = [];
    for (let j = 0; j < Y0; j++) for (let i = 0; i < X0; i++) { const q = j * X0 + i, k = j / (Y0 - 1), u = .5 + (i / (X0 - 1) - .5) * bibHW351(k); uv[q * 2] = u; uv[q * 2 + 1] = 1 - k; uv[(n + q) * 2] = u + 2; uv[(n + q) * 2 + 1] = 1 - k; if (i && j) { const a = q - X0 - 1, b = q - X0, c = q - 1; ix.push(a, c, b, b, c, q, n + a, n + b, n + c, n + b, n + q, n + c); } }
    g.setAttribute("position", new Je(new Float32Array(n * 6), 3)); g.setAttribute("normal", new Je(new Float32Array(n * 6), 3)); g.setAttribute("uv", new Je(uv, 2)); g.setIndex(ix);
    const loop = []; for (let i = 0; i < X0; i++) loop.push(i); for (let j = 1; j < Y0; j++) loop.push(j * X0 + X0 - 1); for (let i = X0 - 2; i >= 0; i--) loop.push((Y0 - 1) * X0 + i); for (let j = Y0 - 2; j > 0; j--) loop.push(j * X0);
    const h = new qe(), R8 = 9, m = loop.length * R8, hi = []; h.userData.loop = loop;
    h.setAttribute("position", new Je(new Float32Array(m * 3), 3)); h.setAttribute("normal", new Je(new Float32Array(m * 3), 3));
    for (let q = 0; q < loop.length; q++) for (let k = 0; k < R8 - 1; k++) { const a = q * R8 + k, b = ((q + 1) % loop.length) * R8 + k; hi.push(a, b, a + 1, a + 1, b, b + 1); }
    h.setIndex(hi); bibWrite351(P, cols, rows, g, h);
    return [g, h];
  }
  // สายริบบิ้นแบน (มีความหนา) ตามเส้นโค้ง
  function bibRibbon351(pts, c, w = .019, t = .0065, lift = .007, seg = 90, axis = null) {
    const cv = new Xi(pts, !1, "centripetal"), g = new qe(), pos = [], ix = [], R12 = 14, p = new H(), T = new H(), O = new H(), W = new H();
    for (let i = 0; i <= seg; i++) {
      cv.getPoint(i / seg, p); cv.getTangent(i / seg, T); axis ? O.copy(axis).addScaledVector(T, -axis.dot(T)).normalize() : O.copy(p).sub(c).addScaledVector(T, -O.copy(p).sub(c).dot(T)).normalize(); axis || O.copy(p).sub(c).addScaledVector(T, -(p.clone().sub(c).dot(T))).normalize(); W.crossVectors(T, O);
      for (let k = 0; k < R12; k++) { const a = k / R12 * 6.28318, cs = Math.cos(a), sn = Math.sin(a), x = Math.sign(cs) * Math.abs(cs) ** .55 * w, y = Math.sign(sn) * Math.abs(sn) ** .8 * t; pos.push(p.x + W.x * x + O.x * (y + lift), p.y + W.y * x + O.y * (y + lift), p.z + W.z * x + O.z * (y + lift)); if (i) { const b = i * R12 + k, d = i * R12 + (k + 1) % R12; ix.push(b - R12, d - R12, b, b, d - R12, d); } }
    }
    g.setAttribute("position", new Fe(pos, 3)); g.setIndex(ix); g.computeVertexNormals();
    return g;
  }
  function bibBow351(at, out, up, s = 1) {   // โบว์: ห่วงสองข้าง ปม และชายสองเส้น
    const side = new H().crossVectors(up, out).normalize(), P = (x, y, z) => at.clone().addScaledVector(side, x * s).addScaledVector(up, y * s).addScaledVector(out, z * s), G = [];
    for (const k of [-1, 1]) {
      G.push(bibRibbon351([P(0, 0, .008), P(k * .030, .024, .030), P(k * .078, .030, .034), P(k * .092, .002, .022), P(k * .070, -.018, .012), P(k * .028, -.010, .008), P(0, 0, .008)], at, .015 * s, .004 * s, 0, 40, up.clone().multiplyScalar(.35).add(out)));
      G.push(bibRibbon351([P(0, 0, .010), P(k * .020, -.030, .020), P(k * .034, -.072, .022), P(k * .052, -.112, .016)], at, .014 * s, .0036 * s, 0, 24, out));
    }
    G.push(bibRibbon351([P(0, .017, .006), P(0, .010, .024), P(0, -.010, .024), P(0, -.017, .006)], at, .014 * s, .005 * s, 0, 12, side));
    return G;
  }
  function bibWear351(e) {
    const g = new J(), b = e.bib350, c = b.strap.reduce((a, p) => a.add(p), new H()).divideScalar(b.strap.length), mid = b.edge[b.edge.length >> 1];
    const at = { c: new H(c.x, mid.y, c.z), hinge: mid.clone(), low: new H().fromArray(b.pos, b.pos.length - 3 * (b.cols + 1 >> 1)) };
    const cm = bibClothMat351(), nv = bibNavy351(); cm.userData.bib350 = nv.userData.bib350 = at;
    const [cg, hg] = bibGeo351(b.pos, b.cols, b.rows), cloth = new R(cg, cm), hem = new R(hg, nv);
    cloth.userData.bib351 = { cloth: 1, pos: b.pos, cols: b.cols, rows: b.rows }; hem.userData.bib351 = { hem: 1 };
    g.add(cloth, hem, new R(bibRibbon351(b.strap, c), nv));
    const bk = b.strap[b.strap.length >> 1], out = bk.clone().sub(c).normalize(), T = b.strap[(b.strap.length >> 1) + 1].clone().sub(b.strap[(b.strap.length >> 1) - 1]).normalize(), up = new H().crossVectors(T, out).normalize(); up.y < 0 && up.negate();
    for (const G of bibBow351(bk.clone().addScaledVector(out, .012), out, up, 1.05)) g.add(new R(G, nv));
    return g;
  }
  function bibFlat351() {   // แบบวางโชว์ในร้าน: ผ้าแขวนมีรอยพับจริง
    const g = new J(), cols = 21, rows = 17, P = new Float32Array(cols * rows * 3), W = .31, Hh2 = .54;
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) { const k = j / (rows - 1), s = i / (cols - 1) * 2 - 1, x = s * W * bibHW351(k), q = (j * cols + i) * 3; P[q] = x; P[q + 1] = -k * Hh2 + .035 * s * s * (1 - k); P[q + 2] = -.55 * x * x + (.006 + .022 * k) * Math.sin(x * 17 + .7) + .02 * k * k; }
    const [a, b] = bibGeo351(P, cols, rows), nv = bibNavy351(); a.userData.flat = 1;
    g.add(new R(a, bibClothMat351()), new R(b, nv)); const st = []; for (let i = 0; i <= 12; i++) { const t = i / 12 * Math.PI; st.push(new H(Math.cos(t) * W * .95, Math.sin(t) * .25 + .03, -.05 - .05 * Math.sin(t))); }
    g.add(new R(bibRibbon351(st, new H(0, 0, -.05), .022, .008), nv)); g.position.y = 0;
    return g;
  }
  // ---------- จำลองผืนผ้า ----------
  function bibSimInit351(rig, hold, cloth, hem, info, M) {
    const { cols, rows } = info, n = cols * rows, r = new Float32Array(info.pos), v = new H();
    for (let i = 0; i < n; i++) { v.fromArray(r, i * 3).applyMatrix4(M).toArray(r, i * 3); }
    // ชุด/เครื่องประดับอื่นที่อยู่ตรงอก → ยกผ้าให้พาดอยู่ด้านนอก
    const pm = hold.parent;
    for (const H0 of pm.children) if (/^ccsAccHold/.test(H0.name)) for (const m of H0.children) {
      if (m.userData.bib351 || m.userData.bibPart) continue; const p = m.geometry.attributes.position; if (!p || p.count > 60000) continue;
      for (let q = 0; q < p.count; q++) { const x = p.getX(q), y = p.getY(q), z = p.getZ(q); for (let i = cols; i < n; i++) { const k = i * 3; if (Math.abs(r[k] - x) < .024 && Math.abs(r[k + 1] - y) < .024 && z > r[k + 2] - .03 && z < r[k + 2] + .05) r[k + 2] = Math.max(r[k + 2], z + .014); } }
    }
    const N = new Float32Array(n * 3); for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) { const g = (a, b) => (Math.max(0, Math.min(rows - 1, a)) * cols + Math.max(0, Math.min(cols - 1, b))) * 3, a = g(j, i + 1), b = g(j, i - 1), c = g(j - 1, i), d = g(j + 1, i), ux = r[a] - r[b], uy = r[a + 1] - r[b + 1], uz = r[a + 2] - r[b + 2], vx = r[c] - r[d], vy = r[c + 1] - r[d + 1], vz = r[c + 2] - r[d + 2]; let x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx; const l = Math.hypot(x, y, z) || 1; N.set([x / l, y / l, z / l], (j * cols + i) * 3); }
    const C = [], D = (a, b, f = 1, k = 1) => { const d = Math.hypot(r[a * 3] - r[b * 3], r[a * 3 + 1] - r[b * 3 + 1], r[a * 3 + 2] - r[b * 3 + 2]); C.push(a, b, d * f, k); };
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) { const q = j * cols + i, e = 1 + .040 * Math.min(1, j / 5); i < cols - 1 && D(q, q + 1, j ? e : 1); j < rows - 1 && D(q, q + cols); if (i < cols - 1 && j < rows - 1) { D(q, q + cols + 1, 1, .5); D(q + 1, q + cols, 1, .5); } i < cols - 2 && D(q, q + 2, e, .16); j < rows - 2 && D(q, q + 2 * cols, 1, .20); }
    const hi = new H().fromArray(r, (cols >> 1) * 3);
    return { rig, pm, cloth, hem, cols, rows, n, r, N, C: new Float32Array(C), P: r.slice(), O: r.slice(), hi, w: null, vw: new H(), t: Math.random() * 50, acc: 0, a: new H() };
  }
  function bibTick351(rig, dt) {
    const S = rig.bib351; if (!S || !(dt > 0)) return; if (S.cloth.parent === null) { rig.bib351 = null; return; }
    const pm = S.pm, e = Math.min(dt, .05), u = rig.uni, A = bibTick351, q = A.q ??= new At(), qi = A.qi ??= new At(), ps = A.p ??= new H(), sc = A.s ??= new H(), w = A.w ??= new H(), a = A.a ??= new H(), g = A.g ??= new H(), wi2 = A.wi ??= new H(), vl = A.v ??= new H();
    pm.updateWorldMatrix(!0, !1); pm.matrixWorld.decompose(ps, q, sc); qi.copy(q).invert();
    // ตำแหน่งอกจริงในโลก + การเด้งตามจังหวะก้าว
    w.copy(S.hi); const am = Math.min(1.3, u?.uAmp?.value ?? 0), ph = u?.uPhase?.value ?? 0; w.y += .030 * am * Math.cos(2 * ph); w.x += .020 * am * Math.sin(ph); w.applyMatrix4(pm.matrixWorld);
    if (!S.w || w.distanceTo(S.w) > 1.2) { S.w = w.clone(); S.vw.set(0, 0, 0); S.a.set(0, 0, 0); }
    vl.copy(w).sub(S.w).divideScalar(e); a.copy(vl).sub(S.vw).divideScalar(e); a.clampLength(0, 60); S.a.lerp(a, .45); S.vw.copy(vl); S.w.copy(w); S.t += e;
    const k = 1 / (sc.y || 1), out = !Se && rig.root.parent === K, W = out ? ccsWindNow() : null, gust = out ? .55 + .45 * Math.sin(S.t * .7) * Math.sin(S.t * 1.9 + 1) : 0;
    wi2.set(0, 0, 0); W && wi2.set(W.x, 0, W.z).multiplyScalar(gust * .75); wi2.sub(S.vw).applyQuaternion(qi);
    g.set(0, -9.8, 0).applyQuaternion(qi); a.copy(S.a).applyQuaternion(qi).multiplyScalar(.85);
    const air = wi2.length(), lie = Math.min(1, (u?.uFlop?.value ?? 0) + (u?.uStand350?.value ?? 0) * .35), P = S.P, O = S.O, r = S.r, N = S.N, C = S.C, cols = S.cols, n = S.n;
    let steps = Math.max(1, Math.min(6, Math.round(e * 120))); const h = e / steps, h2 = h * h, damp = Math.exp(-h * 2.6);
    for (let s = 0; s < steps; s++) {
      const tm = S.t + s * h;
      for (let i = cols; i < n; i++) {
        const b = i * 3, row = (i / cols | 0) / (S.rows - 1), col = i % cols / (cols - 1) * 2 - 1, nx = N[b], ny = N[b + 1], nz = N[b + 2], vx = (P[b] - O[b]) * damp, vy = (P[b + 1] - O[b + 1]) * damp, vz = (P[b + 2] - O[b + 2]) * damp;
        const tb = Math.sin(tm * 9.1 + row * 5.2 - col * 2.3) * .5 + Math.sin(tm * 15.7 - row * 8.1 + col * 4.1) * .32 + Math.sin(tm * 23 + col * 7) * .18;
        const rel = (wi2.x - vx / h) * nx + (wi2.y - vy / h) * ny + (wi2.z - vz / h) * nz, f = rel * 1.5 + tb * air * air * .42 * (.25 + row) + tb * am * 2.4 * row;
        O[b] = P[b]; O[b + 1] = P[b + 1]; O[b + 2] = P[b + 2];
        P[b] += vx + (g.x - a.x + nx * f) * k * h2; P[b + 1] += vy + (g.y - a.y + ny * f) * k * h2; P[b + 2] += vz + (g.z - a.z + nz * f) * k * h2;
      }
      for (let it = 0; it < 7; it++) {
        for (let c = 0; c < C.length; c += 4) { const x = C[c] * 3, y = C[c + 1] * 3, dx = P[y] - P[x], dy = P[y + 1] - P[x + 1], dz = P[y + 2] - P[x + 2], d = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1e-6, wa = C[c] < cols ? 0 : 1, wb = C[c + 1] < cols ? 0 : 1; if (!(wa + wb)) continue; const m = (d - C[c + 2]) / d * C[c + 3] / (wa + wb); if (wa) { P[x] += dx * m; P[x + 1] += dy * m; P[x + 2] += dz * m; } if (wb) { P[y] -= dx * m; P[y + 1] -= dy * m; P[y + 2] -= dz * m; } }
        // อกน้องอยู่ด้านหลังผ้า: ทะลุเข้าไปไม่ได้ · กันสะบัดเลยไปโดนหน้า
        for (let i = cols; i < n; i++) { const b = i * 3, dx = P[b] - r[b], dy = P[b + 1] - r[b + 1], dz = P[b + 2] - r[b + 2], s2 = dx * N[b] + dy * N[b + 1] + dz * N[b + 2], mx = .16 * (i / cols | 0) / S.rows + .004; if (s2 < 0) { P[b] -= N[b] * s2; P[b + 1] -= N[b + 1] * s2; P[b + 2] -= N[b + 2] * s2; O[b] += (P[b] - O[b]) * .08; O[b + 1] += (P[b + 1] - O[b + 1]) * .08; } else if (s2 > mx) { const q2 = (s2 - mx) * .5; P[b] -= N[b] * q2; P[b + 1] -= N[b + 1] * q2; P[b + 2] -= N[b + 2] * q2; } }
      }
      if (lie > .01) for (let i = cols * 3; i < n * 3; i++) { const q2 = (r[i] - P[i]) * lie * .25; P[i] += q2; O[i] += q2; }
    }
    if (!Number.isFinite(P[n * 3 - 1])) { P.set(r); O.set(r); }
    if (rig.root.visible === !1) return;
    bibWrite351(P, cols, S.rows, S.cloth.geometry, S.hem?.geometry);
  }
