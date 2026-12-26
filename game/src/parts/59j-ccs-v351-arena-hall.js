  // ---------- v351: 🏟️ อารีน่าประกวดสุนัข — ฮอลล์ในร่ม อัฒจันทร์คนเต็ม ไฟเพดาน จอคะแนน (ใช้ร่วมกันทั้งวิ่งผ่านอุปสรรคและแข่งว่ายน้ำ) ----------
  const AR_X = 21, AR_Z = 12.6;                      // ครึ่งความกว้าง/ลึกของพื้นสนาม (เมตร)
  const AR_COL = { plum: 0x4a1f6e, deep: 0x241038, gold: 0xf0b84a, cream: 0xfff1d2, green: 0x2f7d43, alu: 0xc9d0d8, rub: 0x23262b, teal: 0x168c94, red: 0xd23b4a, blue: 0x2a66d9, yel: 0xffc928, white: 0xf7f7f4 };
  const arHalls = {};                                 // เก็บฮอลล์ไว้ใช้ซ้ำ เข้ารอบสองไม่ต้องสร้างใหม่
  const arRnd = (s) => () => (s = (s * 16807) % 2147483647) / 2147483647;
  const arClamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), arEase = (x) => (x = arClamp(x), x * x * (3 - 2 * x));

  // รวมชิ้นส่วนรูปทรงเดียวกันเป็นก้อนเดียว (instancing)
  function arKit(root) {
    const rows = new Map(), d = new J(); d.rotation.order = "YXZ";
    return {
      put(geo, mat, col, x, y, z, sx = 1, sy = 1, sz = 1, rx = 0, ry = 0, rz = 0, cast = 0) {
        const k = geo.uuid + mat.uuid + cast; let r = rows.get(k); r || rows.set(k, r = { geo, mat, cast, m: [], c: [] });
        d.position.set(x, y, z); d.scale.set(sx, sy, sz); d.rotation.set(rx, ry, rz); d.updateMatrix(); r.m.push(d.matrix.clone()); r.c.push(col);
      },
      beam(geo, mat, col, a, b, r, cast = 0) {   // แท่งจากจุด a ถึง b
        const k = geo.uuid + mat.uuid + cast; let q = rows.get(k); q || rows.set(k, q = { geo, mat, cast, m: [], c: [] });
        const A = new H(...a), v = new H(...b).sub(A), l = v.length(); d.position.copy(A).addScaledVector(v, .5); d.quaternion.setFromUnitVectors(new H(0, 1, 0), v.normalize()); d.scale.set(r, l, r); d.updateMatrix(); q.m.push(d.matrix.clone()); q.c.push(col); d.rotation.set(0, 0, 0);
      },
      flush() {
        const c = new ae(), out = [];
        for (const r of rows.values()) { const im = new di(r.geo, r.mat, r.m.length); r.m.forEach((m, i) => { im.setMatrixAt(i, m); im.setColorAt(i, c.setHex(r.c[i])); }); im.castShadow = !!r.cast; im.receiveShadow = !0; im.frustumCulled = !1; root.add(im); out.push(im); }
        rows.clear(); return out;
      },
    };
  }
  const arGeo = {};
  function arG(k) {
    return arGeo[k] ??= k === "box" ? new ee(1, 1, 1) : k === "rbox" ? new Dc(1, 1, 1, 2, .08) : k === "cyl" ? new re(1, 1, 1, 14) : k === "disc" ? new re(1, 1, 1, 36) : new we(1, 18, 12);
  }
  const arMat = (color, roughness = .6, metalness = 0, extra = {}) => new X({ color, roughness, metalness, ...extra });

  // ---------- ผืนผ้า/พรม/ป้าย ----------
  function arCarpet(base, seed, px = 1024) {
    return ccsArcTex(px, px, (q, w, h) => {
      q.fillStyle = base; q.fillRect(0, 0, w, h); const rn = arRnd(seed), im = q.getImageData(0, 0, w, h), D = im.data;
      for (let i = 0; i < D.length; i += 4) { const n = (rn() - .5) * 46 + (rn() < .04 ? 24 : 0); D[i] += n * .75; D[i + 1] += n; D[i + 2] += n * .7; }
      q.putImageData(im, 0, 0);
      q.lineCap = "round"; for (let i = 0; i < px * 22; i++) { const x = rn() * w, y = rn() * h, a = rn() * 6.28, l = 2 + rn() * 5; q.strokeStyle = rn() < .5 ? "rgba(255,255,220,.07)" : "rgba(0,20,0,.11)"; q.beginPath(); q.moveTo(x, y); q.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); q.stroke(); }
      for (let i = 0; i < 26; i++) { const x = rn() * w, y = rn() * h, r = 60 + rn() * 150, g = q.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, rn() < .5 ? "rgba(255,255,200,.05)" : "rgba(0,25,5,.07)"); g.addColorStop(1, "rgba(0,0,0,0)"); q.fillStyle = g; q.fillRect(x - r, y - r, r * 2, r * 2); }
    });
  }
  function arPaw(q, x, y, r, c) {
    q.fillStyle = c; q.beginPath(); q.ellipse(x, y + r * .28, r * .52, r * .42, 0, 0, 7); q.fill();
    for (const [a, b, s] of [[-.62, -.12, .2], [-.24, -.5, .22], [.24, -.5, .22], [.62, -.12, .2]]) { q.beginPath(); q.ellipse(x + a * r, y + b * r, s * r, s * r * 1.28, a * .5, 0, 7); q.fill(); }
  }
  // ตราประจำงาน: โบว์รางวัล + อุ้งเท้า (วาดเอง)
  function arRosette(q, x, y, r, c1 = "#f3bd4f", c2 = "#5b2a86") {
    q.save(); q.translate(x, y);
    q.fillStyle = c2; for (const s of [-1, 1]) { q.beginPath(); q.moveTo(s * r * .10, r * .5); q.lineTo(s * r * .62, r * 1.75); q.lineTo(s * r * .34, r * 1.58); q.lineTo(s * r * .12, r * 1.82); q.closePath(); q.fill(); }
    q.fillStyle = c1; for (let i = 0; i < 20; i++) { q.save(); q.rotate(i * Math.PI / 10); q.beginPath(); q.ellipse(0, -r * .82, r * .17, r * .24, 0, 0, 7); q.fill(); q.restore(); }
    q.fillStyle = c2; q.beginPath(); q.arc(0, 0, r * .82, 0, 7); q.fill(); q.strokeStyle = c1; q.lineWidth = r * .05; q.beginPath(); q.arc(0, 0, r * .72, 0, 7); q.stroke();
    arPaw(q, 0, 0, r * .52, "#fff3d6"); q.restore();
  }
  const AR_BRANDS = [["CHOW MART", "#d7263d", "#fff"], ["HAPPY BONE", "#ffc928", "#4a2a10"], ["PAW WATER", "#0f86c9", "#fff"], ["ชมรมเชาเชา", "#5b2a86", "#ffe3a1"], ["BIG WAVE SURF", "#0b9b9b", "#fff"], ["คลินิกน้องหมา", "#ffffff", "#167a5c"], ["FLUFFY CARE", "#ff6f91", "#fff"], ["KHAOTOM CLUB", "#1f2a52", "#ffd35c"]];
  let arBrandTx = null;
  function arBrandTex() {
    return arBrandTx ??= (() => {
      const t = ccsArcTex(2048, 1024, (q, w, h) => AR_BRANDS.forEach(([n, bg, fg], i) => {
        const x = (i % 2) * 1024, y = (i >> 1) * 256; q.save(); q.beginPath(); q.rect(x, y, 1024, 256); q.clip();
        q.fillStyle = bg; q.fillRect(x, y, 1024, 256); q.fillStyle = "rgba(255,255,255,.10)"; q.beginPath(); q.moveTo(x + 700, y); q.lineTo(x + 1024, y); q.lineTo(x + 1024, y + 256); q.lineTo(x + 560, y + 256); q.fill();
        arPaw(q, x + 130, y + 128, 84, fg); q.textAlign = "center"; q.textBaseline = "middle"; q.fillStyle = fg; q.font = "800 124px Mitr,sans-serif"; q.fillText(n, x + 600, y + 136, 760);
        q.restore();
      }));
      t.anisotropy = 8; return t;
    })();
  }
  function arBrandGeo(w, h, i) {   // แผ่นป้ายสปอนเซอร์ ตัด uv จากแผ่นรวม
    const g = new Te(w, h), uv = g.attributes.uv, u0 = (i % 2) * .5, v0 = 1 - ((i >> 1) + 1) * .25;
    for (let k = 0; k < uv.count; k++) uv.setXY(k, u0 + uv.getX(k) * .5, v0 + uv.getY(k) * .25); return g;
  }
  function arMerge(list) {   // [geometry, Matrix4] → ก้อนเดียว (position/normal/uv)
    const P = [], N = [], U = [], I = []; let o = 0; const v = new H(), nm = new Ht();
    for (const [g, m] of list) {
      const p = g.attributes.position, n = g.attributes.normal, u = g.attributes.uv; nm.getNormalMatrix(m);
      for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(m); P.push(v.x, v.y, v.z); v.fromBufferAttribute(n, i).applyMatrix3(nm).normalize(); N.push(v.x, v.y, v.z); U.push(u ? u.getX(i) : 0, u ? u.getY(i) : 0); }
      if (g.index) for (let i = 0; i < g.index.count; i++) I.push(g.index.getX(i) + o); else for (let i = 0; i < p.count; i++) I.push(i + o);
      o += p.count;
    }
    const G = new qe(); G.setAttribute("position", new Fe(P, 3)); G.setAttribute("normal", new Fe(N, 3)); G.setAttribute("uv", new Fe(U, 2)); G.setIndex(I); return G;
  }

  // ---------- ผู้ชม: อบท่านั่งของคนในเกมจริง 3 ท่า (นั่งเฉย / มือเปิด / มือปิด) แล้วให้การ์ดจอขยับปรบมือเอง ----------
  function arBakePerson(seed) {
    const rig = Zr(Hh(seed), 1.52 + (seed % 5) * .035), rn = arRnd(seed * 31 + 7); rig.person.set("idle", 0); rig.person.mixer.update(.02);
    Qg(rig, !0, 0, .44); rig.sit.k = 1; A7(rig, rig.sit, 0);
    const B = ccsBandFind(rig), arms = [B.LeftArm, B.LeftForeArm, B.RightArm, B.RightForeArm], rest = arms.map((b) => b.quaternion.clone()), head = ringHead(rig, B);
    const mesh = []; let mat = null;
    rig.root.traverse((o) => { if (!o.isMesh) return; for (let p = o; p; p = p.parent) if (!p.visible) return; mesh.push(o); mat ??= [].concat(o.material)[0]; });
    const v = new H(), bake = () => {
      rig.root.updateMatrixWorld(!0); const out = [];
      for (const o of mesh) { const p = o.geometry.attributes.position; for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); o.isSkinnedMesh && o.applyBoneTransform(i, v); v.applyMatrix4(o.matrixWorld); out.push(v.x, v.y, v.z); } }
      return out;
    };
    const pose = (op) => {
      arms.forEach((b, i) => b.quaternion.copy(rest[i])); rig.root.updateMatrixWorld(!0);
      const s = B.LeftArm.getWorldPosition(new H()), e = B.RightArm.getWorldPosition(new H()), rt = e.clone().sub(s).normalize(), c = s.clone().add(e).multiplyScalar(.5), u = new H(0, 1, 0), f = new H(0, 0, 1);
      const q = B.LeftForeArm.getWorldPosition(new H()), A = q.distanceTo(s) + (B.LeftHandProp ?? B.LeftHand).getWorldPosition(new H()).distanceTo(q), gap = A * (.05 + .42 * op), t = new H(), pl = new H();
      c.addScaledVector(f, A * .72).addScaledVector(u, A * (-.10 + (seed % 3) * .09));
      for (const sd of [-1, 1]) {
        t.copy(c).addScaledVector(rt, sd * gap * .5).addScaledVector(u, sd * gap * .1); const sh = sd < 0 ? s : e;
        for (let n = 0; n < 5; n++) { if (!ringOut(t, B, head, A * .22)) break; const d = t.distanceTo(sh); if (d > A * .97) { t.sub(sh).multiplyScalar(A * .97 / d).add(sh); t.y -= A * .1; } }
        pl.copy(rt).multiplyScalar(sd * .9).addScaledVector(u, -.85).addScaledVector(f, -.1).normalize(); ccsBandArm(rig, sd < 0 ? "Left" : "Right", t, pl, 1);
      }
    };
    const P0 = bake(); pose(1); const P1 = bake(); pose(0); const P2 = bake();
    const U = [], I = []; let o0 = 0;
    for (const o of mesh) { const g = o.geometry, u = g.attributes.uv, n = g.attributes.position.count; for (let i = 0; i < n; i++) U.push(u.getX(i), u.getY(i)); if (g.index) for (let i = 0; i < g.index.count; i++) I.push(g.index.getX(i) + o0); else for (let i = 0; i < n; i++) I.push(i + o0); o0 += n; }
    const mk = (P0, P1, P2, U, I) => { const g = new qe(); g.setAttribute("position", new Fe(P0, 3)); g.setAttribute("aO", new Fe(P1, 3)); g.setAttribute("aC", new Fe(P2, 3)); g.setAttribute("uv", new Fe(U, 2)); g.setIndex(I); g.computeVertexNormals(); return g; };
    const hi = mk(P0, P1, P2, U, I);
    // แถวไกล: ยุบจุดที่ชิดกัน (สีเดียวกัน) ให้เบาลง รูปทรงยังเหมือนเดิมเมื่อมองจากสนาม
    const map = new Map(), re2 = [], q0 = [], q1 = [], q2 = [], qu = [], J2 = [], C = .036;
    for (let i = 0; i < o0; i++) {
      const k = Math.round(P0[i * 3] / C) + "," + Math.round(P0[i * 3 + 1] / C) + "," + Math.round(P0[i * 3 + 2] / C) + "," + Math.round(U[i * 2] * 40) + "," + Math.round(U[i * 2 + 1] * 40);
      let n = map.get(k); if (n === undefined) { map.set(k, n = qu.length / 2); for (let a = 0; a < 3; a++) { q0.push(P0[i * 3 + a]); q1.push(P1[i * 3 + a]); q2.push(P2[i * 3 + a]); } qu.push(U[i * 2], U[i * 2 + 1]); } re2.push(n);
    }
    for (let i = 0; i < I.length; i += 3) { const a = re2[I[i]], b = re2[I[i + 1]], c = re2[I[i + 2]]; a !== b && b !== c && a !== c && J2.push(a, b, c); }
    rig.root.traverse((o) => o.isSkinnedMesh && o.skeleton?.dispose?.());
    return { hi, lo: mk(q0, q1, q2, qu, J2), map: mat.map };
  }
  function arCrowdMat(map, U) {
    const m = new X({ map, roughness: .82, color: 0xb9b2c6 }); m.defines = { ...m.defines, CCS_NOWET: "" };
    m.onBeforeCompile = (s) => {
      s.uniforms.uCr = U;
      s.vertexShader = s.vertexShader.replace("#include <common>", `#include <common>
        attribute vec3 aO;attribute vec3 aC;attribute vec4 aI;uniform vec4 uCr;varying float vDim;`).replace("#include <begin_vertex>", `
        float cl=smoothstep(aI.z-.10,aI.z+.06,uCr.y),bt=uCr.x*aI.y+aI.x,f=fract(bt);
        float op=f<.62?sin(f*2.5335):pow(abs(cos((f-.62)*4.1337)),1.6);
        vec3 transformed=mix(position,mix(aC,aO,op),cl);
        float up=smoothstep(.12,.7,position.y);
        transformed.x+=up*(.018*sin(uCr.x*1.3+aI.x*9.)+cl*.035*sin(uCr.x*2.6+aI.x*7.));
        transformed.y+=cl*uCr.z*aI.w*.16*abs(sin(uCr.x*5.+aI.x*11.))+.004*up*sin(uCr.x*2.+aI.x*5.);
        vDim=.62+.38*smoothstep(.2,1.25,position.y);`);
      s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nvarying float vDim;").replace("#include <map_fragment>", "#include <map_fragment>\ndiffuseColor.rgb*=vDim;");
    };
    m.customProgramCacheKey = () => "arCrowd"; return m;
  }

  // ---------- ตัวฮอลล์ ----------
  // v352: สร้างฮอลล์เป็นชิ้นเล็ก ๆ (yield คั่น) → เตรียมไว้เบื้องหลังตอนเดินในเมืองได้โดยไม่กระตุก กดแข่งแล้วเข้าได้ทันที
  const arGen = {}, arFolk = {};
  function arHallStep(kind, ms) { if (arHalls[kind]) return !0; const g = arGen[kind] ??= arHallMake(kind), t = performance.now(); do { if (g.next().done) return !0; } while (performance.now() - t < ms); return !1; }
  function arenaHall(kind) { while (!arHallStep(kind, 1e9)); return arHalls[kind]; }
  function* arHallMake(kind) {
    const g = new J(), kit = arKit(g), G = arG, S = { g, kind, U: { value: new Kt(0, 0, 0, 0) }, clapT: 0, clapL: 0, hop: 0, live: {} }, rn = arRnd(kind === "ag" ? 911 : 4177);
    const flat = arMat(0xffffff, .78), gloss = arMat(0xffffff, .34, .1), metal = arMat(0xffffff, .32, .85), glow = new be({ color: 0xffffff, toneMapped: !1 });
    const box = (c, x, y, z, w, h, d, o = {}) => kit.put(G("box"), o.m ?? flat, c, x, y, z, w, h, d, o.rx ?? 0, o.ry ?? 0, o.rz ?? 0);
    // ----- พื้น -----
    if (kind === "ag") {
      const tx = arCarpet("#2a6240", 77); tx.wrapS = tx.wrapT = 1000; tx.repeat.set(9, 5.4); tx.anisotropy = 12;
      const bm = ccsArcTex(256, 256, (q, w, h) => { const im = q.createImageData(w, h), r = arRnd(5); for (let i = 0; i < im.data.length; i += 4) { const v = 90 + r() * 150; im.data[i] = im.data[i + 1] = im.data[i + 2] = v; im.data[i + 3] = 255; } q.putImageData(im, 0, 0); }); bm.colorSpace = ""; bm.wrapS = bm.wrapT = 1000;
      const f = new R(new Te(AR_X * 2, AR_Z * 2), new X({ map: tx, bumpMap: bm, bumpScale: 1.1, roughness: .96, color: 0xd6d6d6 })); bm.repeat.set(34, 20); f.rotation.x = -Math.PI / 2; f.receiveShadow = !0; g.add(f);
      // ตะเข็บพรม + ขอบทอง + เงานุ่มริมบอร์ด
      for (let x = -AR_X + 4.2; x < AR_X; x += 4.2) box(0x27693a, x, .002, 0, .025, .003, AR_Z * 2);
      const logo = ccsArcTex(1024, 1024, (q, w, h) => { q.clearRect(0, 0, w, h); q.globalAlpha = .92; arRosette(q, w / 2, h * .40, 250); q.textAlign = "center"; q.lineJoin = "round"; q.font = "800 92px Mitr,sans-serif"; q.strokeStyle = "#1d5130"; q.lineWidth = 18; q.strokeText("GRAND DOG SHOW", w / 2, h * .955, 960); q.fillStyle = "#ffe9b4"; q.fillText("GRAND DOG SHOW", w / 2, h * .955, 960); });
      S.logo = new R(new Te(4.6, 4.6), new X({ map: logo, transparent: !0, roughness: .95, polygonOffset: !0, polygonOffsetFactor: -2 })); S.logo.rotation.x = -Math.PI / 2; S.logo.position.set(0, .006, 0); S.logo.receiveShadow = !0; g.add(S.logo);
    }
    const aoT = ccsArcTex(8, 64, (q, w, h) => { const l = q.createLinearGradient(0, 0, 0, h); l.addColorStop(0, "rgba(0,0,0,.5)"); l.addColorStop(.35, "rgba(0,0,0,.2)"); l.addColorStop(1, "rgba(0,0,0,0)"); q.fillStyle = l; q.fillRect(0, 0, w, h); }), aoM = new be({ map: aoT, transparent: !0, depthWrite: !1 });
    const ao = (x, z, w, ry) => { const m = new R(new Te(w, 1.1), aoM); m.rotation.set(-Math.PI / 2, 0, ry); m.position.set(x, .011, z); g.add(m); };
    ao(0, -AR_Z + .5, AR_X * 2, 0); ao(0, AR_Z - .5, AR_X * 2, Math.PI); ao(-AR_X + .5, 0, AR_Z * 2, Math.PI / 2); ao(AR_X - .5, 0, AR_Z * 2, -Math.PI / 2);
    if (kind === "ag") box(0x2b2433, 0, -.06, 0, 74, .1, 58); else for (const s of [-1, 1]) { box(0x2b2433, 0, -.06, s * (AR_Z + 8), 74, .1, 16.4); box(0x2b2433, s * (AR_X + 8), -.06, 0, 16.4, .1, AR_Z * 2); }   // พื้นรอบนอก
    // ----- บอร์ดรอบสนาม + ป้ายสปอนเซอร์ -----
    const brand = []; const place = (x, z, ry, i, w = 4.1) => { const m = new Oe().compose(new H(x, .5, z), new At().setFromEuler(new Yn(0, ry, 0)), new H(1, 1, 1)); brand.push([arBrandGeo(w, .80, i), m]); };
    const side = (along, fixed, axis, n, len, gapA = 9, gapB = -9) => {
      for (let i = 0; i < n; i++) {
        const c = -along + (i + .5) * len; if (c > gapB && c < gapA) continue;
        const [x, z] = axis ? [fixed, c] : [c, fixed], ry = axis ? (fixed < 0 ? Math.PI / 2 : -Math.PI / 2) : (fixed < 0 ? 0 : Math.PI);
        const nx = axis ? Math.sign(fixed) : 0, nz = axis ? 0 : Math.sign(fixed);
        box(0x2c1c40, x + nx * .06, .5, z + nz * .06, axis ? .1 : len - .03, .92, axis ? len - .03 : .1); place(x - nx * .004, z - nz * .004, ry, (i * 3 + (axis ? 2 : 0) + (fixed > 0 ? 4 : 0)) % 8, len - .08); place(x + nx * .118, z + nz * .118, ry + Math.PI, (i * 5 + 1) % 8, len - .08);
        kit.put(G("cyl"), metal, 0xe8c26a, x + nx * .06, 1.0, z + nz * .06, .045, len, .045, axis ? Math.PI / 2 : 0, 0, axis ? 0 : Math.PI / 2);
        for (const s of [-1, 1]) box(0x1a1424, x + nx * .22 + (axis ? 0 : s * len * .36), .05, z + nz * .22 + (axis ? s * len * .36 : 0), axis ? .5 : .06, .06, axis ? .06 : .5);
      }
    };
    side(AR_X, -AR_Z, 0, 10, 4.2); side(AR_X, AR_Z, 0, 10, 4.2); side(AR_Z, AR_X, 1, 6, 4.2); side(AR_Z, -AR_X, 1, 6, 4.2, 2.2, -2.2);
    const bm = new R(arMerge(brand), new X({ map: arBrandTex(), roughness: .42, emissive: 0xffffff, emissiveMap: arBrandTex(), emissiveIntensity: .16 })); bm.receiveShadow = !0; g.add(bm);
    yield;
    // ----- อัฒจันทร์ -----
    const seats = [], RISE = .47, DEEP = .96, aisle = (c, w) => { const m = ((c + 500 * w) % w + w) % w; return m < .62 || m > w - .62; };
    const stand = (axis, sign, half, rows, z0) => {
      for (let r = 0; r < rows; r++) {
        const y = .62 + r * RISE, d = z0 + r * DEEP, L = half + r * .55;
        axis ? box(r % 2 ? 0x35204c : 0x2f1c44, sign * (d + DEEP / 2), y / 2, 0, DEEP, y, L * 2) : box(r % 2 ? 0x35204c : 0x2f1c44, 0, y / 2, sign * (d + DEEP / 2), L * 2, y, DEEP);
        const e = d + .02; axis ? box(0xffc66b, sign * e, y - .03, 0, .015, .022, L * 2, { m: glow }) : box(0xffc66b, 0, y - .03, sign * e, L * 2, .022, .015, { m: glow });
        for (let c = -L + .4; c < L - .3; c += .66) {
          if (aisle(c, 10.6)) { if (Math.abs((((c + 5300) % 10.6) + 10.6) % 10.6 - .1) < .4) { const p = d + .3, h = y + .16; axis ? box(0x4b3560, sign * (d + .17), y + .11 - RISE / 2, c, .34, .24, 1.0) : box(0x4b3560, c, y + .11 - RISE / 2, sign * (d + .17), 1.0, .24, .34); void p; void h; } continue; }
          const sx = axis ? sign * (d + .58) : c, sz = axis ? c : sign * (d + .58), ry = axis ? -sign * Math.PI / 2 : sign > 0 ? Math.PI : 0, sc = rn() < .06 ? 0xe2b04a : 0x6b2fa0;
          kit.put(G("rbox"), gloss, sc, sx, y + .37, sz, .52, .10, .46, 0, ry, 0); const bx = Math.sin(ry), bz = Math.cos(ry);
          kit.put(G("rbox"), gloss, sc, sx - bx * .25, y + .68, sz - bz * .25, .52, .56, .08, -.12, ry, 0); box(0x17131d, sx, y + .17, sz, .07, .34, .07);
          rn() < .87 && seats.push([sx + bx * .06, y, sz + bz * .06, ry + (rn() - .5) * .28, r]);
        }
      }
      // ราวหน้าอัฒจันทร์
      const f = z0 - .02; axis ? box(0x3d1e5c, sign * f, .55, 0, .08, 1.1, half * 2) : box(0x3d1e5c, 0, .55, sign * f, half * 2, 1.1, .08);
      axis ? box(0xe8c26a, sign * f, 1.12, 0, .11, .05, half * 2, { m: metal }) : box(0xe8c26a, 0, 1.12, sign * f, half * 2, .05, .11, { m: metal });
    };
    const Z0 = AR_Z + 1.7, X0 = AR_X + 1.7; stand(0, -1, AR_X + .3, 10, Z0); stand(0, 1, AR_X + .3, 10, Z0); stand(1, 1, AR_Z - .3, 9, X0);
    yield;
    // ผู้ชมเต็มอัฒจันทร์
    if (mr()) {
      const V = 14, by = Array.from({ length: V * 2 }, () => []); seats.forEach((s) => by[Math.floor(rn() * V) + (s[4] > 3 ? V : 0)].push(s));
      const d = new J(); let mat = null;
      for (let v = 0; v < V; v++) {
        yield; const P = arFolk[v] ??= arBakePerson(733 + v * 17); mat ??= arCrowdMat(P.map, S.U);   // คนชุดเดียวกันใช้ได้ทั้งสองสนาม
        for (const [geo0, list] of [[P.hi, by[v]], [P.lo, by[v + V]]]) {
          if (!list.length) continue; const geo = new qe(); for (const q in geo0.attributes) geo.setAttribute(q, geo0.attributes[q]); geo.setIndex(geo0.index); geo.boundingSphere = geo0.boundingSphere; const im = new di(geo, mat, list.length), a = new Float32Array(list.length * 4);
          list.forEach((s, i) => { d.position.set(s[0], s[1], s[2]); d.rotation.set(0, s[3], 0); d.scale.setScalar(.94 + rn() * .12); d.updateMatrix(); im.setMatrixAt(i, d.matrix); a.set([rn(), 2.7 + rn() * 1.7, .08 + rn() * .86, rn()], i * 4); });
          geo.setAttribute("aI", new eo(a, 4)); im.frustumCulled = !1; im.receiveShadow = !1; g.add(im);
        }
      }
      S.people = seats.length;
    yield;
      // ป้ายเชียร์ชูในแถวหน้า ๆ
      const tx = ccsArcTex(1024, 512, (q) => [["ข้าวต้มสู้ ๆ", "#fff", "#e0356b"], ["GO! KHAOTOM", "#ffd23f", "#3a1d57"], ["เชาเชา No.1", "#7fe0ff", "#143a63"], ["❤ น้องเก่งมาก", "#ffd9e6", "#b3154f"]].forEach(([t, bg, fg], i) => { const x = (i % 2) * 512, y = (i >> 1) * 256; q.fillStyle = bg; q.fillRect(x + 6, y + 6, 500, 244); q.strokeStyle = fg; q.lineWidth = 10; q.strokeRect(x + 14, y + 14, 484, 228); q.fillStyle = fg; q.textAlign = "center"; q.textBaseline = "middle"; q.font = "800 74px Mitr,sans-serif"; q.fillText(t, x + 256, y + 134, 440); }));
      S.signs = []; const sm = new X({ map: tx, roughness: .8 }), fr = seats.filter((s) => s[4] > 0 && s[4] < 5);
      for (let i = 0; i < 26; i++) { const s = fr[Math.floor(rn() * fr.length)], ge = new Te(.92, .46), uv = ge.attributes.uv, k = i % 4; for (let a = 0; a < 4; a++) uv.setXY(a, (k % 2) * .5 + uv.getX(a) * .5, (k > 1 ? 0 : .5) + uv.getY(a) * .5); const h = new J(), m = new R(ge, sm), st = new R(G("cyl"), flat); m.position.y = .28; st.scale.set(.012, .5, .012); st.position.set(0, -.1, -.01); h.add(m, st); h.position.set(s[0] + Math.sin(s[3]) * .32, s[1] + 1.30, s[2] + Math.cos(s[3]) * .32); h.rotation.y = s[3]; h.userData = { y: h.position.y, p: rn() * 6 }; g.add(h); S.signs.push(h); }
    yield;
      // แฟลชกล้องจากผู้ชม
      const N = 90, fp = new Float32Array(N * 3), fa = new Float32Array(N); for (let i = 0; i < N; i++) { const s = seats[Math.floor(rn() * seats.length)]; fp.set([s[0] + Math.sin(s[3]) * .4, s[1] + 1.05, s[2] + Math.cos(s[3]) * .4], i * 3); fa[i] = rn() * 60; }
      const fg = new qe(); fg.setAttribute("position", new Fe(fp, 3)); fg.setAttribute("aP", new Fe(fa, 1));
      const fm = new Qt({ uniforms: { uCr: S.U }, transparent: !0, depthWrite: !1, blending: $i, vertexShader: "attribute float aP;uniform vec4 uCr;varying float vA;void main(){float t=uCr.x*(.5+uCr.y*1.6)+aP;float c=fract(t*.21+aP*.37);vA=smoothstep(.985,.992,c)*(.35+uCr.y);vec4 m=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*m;gl_PointSize=vA>.0?min(90.,900./-m.z):0.;}", fragmentShader: "varying float vA;void main(){vec2 q=gl_PointCoord-.5;float r=length(q);float s=exp(-r*r*60.)+.5*exp(-abs(q.x)*38.)*exp(-abs(q.y)*7.)+.5*exp(-abs(q.y)*38.)*exp(-abs(q.x)*7.);gl_FragColor=vec4(vec3(1.,.97,.9)*s*vA*smoothstep(.5,.3,r),1.);}" });
      const fl = new bs(fg, fm); fl.frustumCulled = !1; g.add(fl);
    }
    yield;
    // ----- ผนังหลัง ม่าน และประตูทางเข้า -----
    const WZ = Z0 + 10 * DEEP + 1.2, WX = X0 + 9 * DEEP + 1.2;
    for (const s of [-1, 1]) { box(0x1d1230, 0, 6.5, s * WZ, 70, 13, .3); for (let i = -9; i <= 9; i++) { box(0x3a2358, i * 3.4, 7, s * (WZ - .22), .5, 12, .14); box(i % 2 ? 0x8a4bff : 0xffb84d, i * 3.4, 7.2, s * (WZ - .32), .07, 9, .03, { m: glow }); } }
    box(0x1d1230, WX, 6.5, 0, .3, 13, 52); for (let i = -5; i <= 5; i++) box(i % 2 ? 0x8a4bff : 0xffb84d, WX - .2, 7.4, i * 3.6, .03, 8, .07, { m: glow });
    const EX = -AR_X - 3.4; box(0x1d1230, EX - .5, 6.5, 0, .3, 13, 52);
    const vel = arMat(0xffffff, .9); for (let i = 0; i < 74; i++) { const z = -14.8 + i * .4054, on = Math.abs(z) < 1.75; if (on) continue; kit.put(G("cyl"), vel, i % 2 ? 0x5a2488 : 0x431a69, EX, 2.6, z, .26, 5.2, .30); }
    for (let i = 0; i < 12; i++) for (const s of [-1, 1]) kit.put(G("cyl"), vel, i % 2 ? 0x8c1f3d : 0x6e1530, EX + .12 + .05 * (i % 2), 1.75, s * (1.0 + i * .085), .085, 3.5, .11, 0, 0, 0);
    box(AR_COL.gold, EX + .25, 3.62, 0, .3, .26, 4.1, { m: metal }); for (const s of [-1, 1]) box(AR_COL.gold, EX + .25, 1.8, s * 2.02, .3, 3.6, .2, { m: metal }); box(0x0c0812, EX - .1, 1.7, 0, .1, 3.4, 3.4);
    yield;
    // จอ LED ใหญ่หลังประตู
    S.bigCv = ccsArcTex(1536, 640, () => { }); S.big = S.bigCv.image.getContext("2d"); const bs2 = new R(new Te(14.4, 6), new be({ map: S.bigCv, toneMapped: !1, color: 0xd8d8d8 })); bs2.rotation.y = Math.PI / 2; bs2.position.set(EX + .34, 7.3, 0); g.add(bs2);
    box(0x0f0b16, EX + .1, 7.3, 0, .4, 6.4, 14.8); for (const s of [-1, 1]) { box(AR_COL.gold, EX + .32, 7.3 + s * 3.14, 0, .1, .1, 14.7, { m: metal }); box(AR_COL.gold, EX + .32, 7.3, s * 7.32, .1, 6.4, .1, { m: metal }); }
    yield;
    // ----- เพดาน โครงเหล็ก โคมไฟกลม -----
    const CY = 13.2; box(0x120c1c, 0, CY + .5, 0, 80, .3, 60); const tr = 0x6e7684;
    for (let i = -4; i <= 4; i++) { const x = i * 6; for (const [dy, dz] of [[0, -.3], [0, .3], [.5, 0]]) kit.put(G("cyl"), metal, tr, x + dz, CY - .9 + dy, 0, .045, 46, .045, Math.PI / 2, 0, 0); for (let k = -22; k < 22; k++) kit.beam(G("cyl"), metal, tr, [x + (k % 2 ? .3 : -.3), CY - .9, k], [x, CY - .4, k + .5], .02); }
    for (const z of [-11, 0, 11]) for (const [dy, dx] of [[0, -.3], [0, .3], [.5, 0]]) kit.put(G("cyl"), metal, tr, 0, CY - .9 + dy, z + dx, .045, 54, .045, 0, 0, Math.PI / 2);
    const halo = []; for (let i = -4; i <= 4; i++) for (const z of [-16.5, -8.2, 0, 8.2, 16.5]) { if (!z && Math.abs(i) < 1) continue; const x = i * 6; kit.put(G("ball"), glow, 0xfff3d8, x, CY - 2.0, z, .42, .42, .42); kit.put(G("cyl"), metal, 0x2a2533, x, CY - 1.55, z, .16, .22, .16); kit.put(G("cyl"), metal, 0x2a2533, x, CY - 1.2, z, .012, .6, .012); halo.push(x, CY - 2.0, z); }
    const hg = new qe(); hg.setAttribute("position", new Fe(halo, 3)); const hp = new bs(hg, new ls({ map: CC, size: 4.6, transparent: !0, depthWrite: !1, blending: $i, color: 0x6b5a3a, sizeAttenuation: !0 })); hp.frustumCulled = !1; g.add(hp); S.lamps = halo;
    yield;
    // สปอตไลต์ + ลำแสงนุ่ม
    const shaft = ccsArcTex(64, 256, (q, w, h) => { for (let y = 0; y < h; y++) { const l = q.createLinearGradient(0, 0, w, 0), a = .20 * (1 - y / h) ** 1.4; l.addColorStop(0, "rgba(255,240,205,0)"); l.addColorStop(.5, `rgba(255,240,205,${a})`); l.addColorStop(1, "rgba(255,240,205,0)"); q.fillStyle = l; q.fillRect(0, y, w, 1); } });
    const smt = new be({ map: shaft, transparent: !0, depthWrite: !1, blending: $i, side: Ke, toneMapped: !1 }); S.shafts = [];
    for (const [x, z, c] of [[-15, -11, 1], [-5, -11, 0], [5, -11, 1], [15, -11, 0], [-15, 11, 0], [-5, 11, 1], [5, 11, 0], [15, 11, 1]]) { kit.put(G("rbox"), metal, 0x1c1923, x, CY - 1.25, z, .5, .62, .5, z > 0 ? -.5 : .5, 0, 0); const m = new R(new Te(4.4, 12), smt); m.position.set(x, CY - 7, z * .78); m.userData = { x, z }; g.add(m); S.shafts.push(m); void c; }
    yield;
    // ธงผ้าแขวน
    const ft = ccsArcTex(512, 1024, (q, w, h) => { const l = q.createLinearGradient(0, 0, 0, h); l.addColorStop(0, "#6a2fa2"); l.addColorStop(1, "#371559"); q.fillStyle = l; q.fillRect(0, 0, w, h); q.strokeStyle = "#f3bd4f"; q.lineWidth = 16; q.strokeRect(22, 22, w - 44, h - 44); arRosette(q, w / 2, 330, 150, "#f3bd4f", "#8c1f3d"); q.fillStyle = "#ffe9b4"; q.textAlign = "center"; q.font = "800 84px Mitr,sans-serif"; q.fillText("CHOWCHOW", w / 2, 740, 430); q.font = "700 62px Mitr,sans-serif"; q.fillText("GRAND DOG SHOW", w / 2, 830, 430); });
    const fgE = new Te(2.2, 4.4, 10, 10), fpz = fgE.attributes.position; for (let i = 0; i < fpz.count; i++) fpz.setZ(i, .09 * Math.sin(fpz.getX(i) * 4 + fpz.getY(i) * .5) * (1 - (fpz.getY(i) + 2.2) / 5)); fgE.computeVertexNormals();
    const flags = new di(fgE, new X({ map: ft, side: Ke, roughness: .85, emissive: 0xffffff, emissiveMap: ft, emissiveIntensity: .10 }), 16), fd = new J(); let fi = 0;
    for (const s of [-1, 1]) for (let i = 0; i < 8; i++) { fd.position.set(-21 + i * 6, 9.4, s * (Z0 + 3.0)); fd.rotation.set(0, s > 0 ? Math.PI : 0, 0); fd.updateMatrix(); flags.setMatrixAt(fi++, fd.matrix); } flags.frustumCulled = !1; g.add(flags);
    yield;
    // จอคะแนนกลางเพดาน 4 ด้าน
    S.jumCv = ccsArcTex(1024, 512, () => { }); S.jum = S.jumCv.image.getContext("2d"); const jm = new be({ map: S.jumCv, toneMapped: !1, color: 0xe6e6e6 }), JY = 9.1;
    box(0x14101c, 0, JY, 0, 6.3, 3.4, 6.3); for (let i = 0; i < 4; i++) { const m = new R(new Te(5.9, 2.95), jm), a = i * Math.PI / 2; m.position.set(Math.sin(a) * 3.17, JY, Math.cos(a) * 3.17); m.rotation.y = a; g.add(m); }
    for (const dy of [-1.78, 1.78]) { box(AR_COL.gold, 0, JY + dy, 0, 6.6, .14, 6.6, { m: metal }); const t = new R(new vt(3.9, .09, 10, 72), glow.clone()); t.material.color.setHex(dy < 0 ? 0xffc66b : 0xa46bff); t.rotation.x = Math.PI / 2; t.position.set(0, JY + dy * 1.12, 0); g.add(t); }
    for (const [x, z] of [[-2.6, -2.6], [2.6, -2.6], [-2.6, 2.6], [2.6, 2.6]]) kit.put(G("cyl"), metal, 0x3a3644, x, CY - 1.4, z, .03, 3, .03);
    kit.flush();
    yield;
    // ----- แสง -----
    const he = new Tc(0xfff4e6, 0x3f5a48, 1.25), key = new hr(0xfff2dc, 2.5), fil = new hr(0xcfd8ff, .75); S.key = key; key.position.set(7, 24, 8); fil.position.set(-9, 9, -7);
    key.castShadow = !0; key.shadow.mapSize.set(4096, 4096); const sc = key.shadow.camera; sc.left = -23; sc.right = 23; sc.bottom = -17; sc.top = 17; sc.near = 4; sc.far = 46; key.shadow.bias = -.0005; key.shadow.normalBias = .025; key.shadow.radius = 3; g.add(he, key, key.target, fil, fil.target);
    yield;
    // ห้องสะท้อนแสง (โลหะ ถ้วย น้ำ)
    try {
      const rm = new pc(), wl = new R(new ee(40, 13, 28), new be({ color: 0x43305c, side: 1 })); wl.position.y = 6; rm.add(wl); const fl = new R(new Te(40, 28), new be({ color: kind === "ag" ? 0x8d927f : 0xb4bcbc })); fl.rotation.x = -Math.PI / 2; fl.position.y = -.4; rm.add(fl);
      const lb = new be({ color: 0xfff0d0 }); lb.color.multiplyScalar(9); for (let i = -2; i <= 2; i++) for (const z of [-8, 0, 8]) { const m = new R(arG("ball"), lb); m.position.set(i * 7, 11.6, z); m.scale.setScalar(.8); rm.add(m); }
      const pm = new Ql(dn); S.env = pm.fromScene(rm, .03, .1, 80).texture; pm.dispose();
    } catch (e) { }
    arSettle(g); return arHalls[kind] = S;
  }
  // วัสดุในร่มไม่ต้องเปียกฝน
  function arSettle(root) { root.traverse((o) => { for (const m of [].concat(o.material ?? [])) if ((m.isMeshStandardMaterial || m.isMeshLambertMaterial) && !m.defines?.CCS_NOWET && !m.userData.dogMat) { m.defines = { ...(m.defines ?? {}), CCS_NOWET: "" }; m.needsUpdate = !0; } }); }
  // ผู้ชมปรบมือ: ความแรง 0–1 นานกี่วินาที + เสียง
  function arCheer(S, level, sec, vol = level, cheer = 0) { S.clapL = Math.max(S.clapT > .2 ? S.clapL : 0, level); S.clapT = Math.max(S.clapT, sec); S.hop = cheer > .6 ? 1 : .25; vol && ringCrowd(sec, vol, cheer); }
  function arHallTick(S, dt, cam) {
    const u = S.U.value; u.x += dt; S.clapT -= dt; const w = S.clapT > 0 ? S.clapL : .05; u.y += (w - u.y) * Math.min(1, dt * (w > u.y ? 3.2 : 1.5)); u.z += ((S.clapT > 0 ? S.hop : 0) - u.z) * Math.min(1, dt * 3);
    for (const h of S.signs ?? []) { const q = h.userData; h.position.y = q.y + .05 * Math.sin(u.x * 2 + q.p) * (1 + 2 * u.y) + u.y * .12 * Math.abs(Math.sin(u.x * 5 + q.p)); h.rotation.z = .12 * Math.sin(u.x * (1.6 + 2.4 * u.y) + q.p); }
    for (const m of S.shafts) m.rotation.y = Math.atan2(cam.position.x - m.position.x, cam.position.z - m.position.z);
  }

  // ---------- จอ LED ----------
  function arBigArt(S, title, sub, c1, c2, rows) {
    const q = S.big, w = 1536, h = 640, l = q.createLinearGradient(0, 0, w, h); l.addColorStop(0, c1); l.addColorStop(1, c2); q.fillStyle = l; q.fillRect(0, 0, w, h);
    q.save(); q.globalAlpha = .16; for (let i = 0; i < 9; i++) { q.fillStyle = "#fff"; q.beginPath(); q.moveTo(w * .26, h * 1.15); q.arc(w * .26, h * 1.15, 1500, -Math.PI * (.08 + i * .105), -Math.PI * (.12 + i * .105), !0); q.fill(); } q.restore();
    arRosette(q, 270, 250, 165); q.textAlign = "left"; q.textBaseline = "alphabetic"; q.lineJoin = "round"; q.fillStyle = "#ffe9b4"; q.font = "700 46px Mitr,sans-serif"; q.fillText("CHOWCHOW GRAND DOG SHOW", 540, 130, 940);
    q.font = "800 118px Mitr,sans-serif"; q.lineWidth = 18; q.strokeStyle = "rgba(20,6,34,.65)"; q.strokeText(title, 540, 260, 940); q.fillStyle = "#fff"; q.fillText(title, 540, 260, 940); q.font = "700 54px Mitr,sans-serif"; q.fillStyle = "#ffd35c"; q.fillText(sub, 540, 336, 940);
    if (rows) { q.font = "700 40px Mitr,sans-serif"; rows.slice(0, 5).forEach((r, i) => { const y = 402 + i * 48; q.fillStyle = r[3] ? "rgba(255,211,92,.32)" : i % 2 ? "rgba(0,0,0,.16)" : "rgba(0,0,0,.26)"; q.fillRect(530, y - 37, 950, 46); q.fillStyle = "#fff"; q.fillText(["🥇", "🥈", "🥉", " 4", " 5"][i] + "  " + r[0], 548, y, 520); q.textAlign = "right"; q.fillText(r[1], 1240, y, 200); q.fillText(r[2], 1465, y, 210); q.textAlign = "left"; }); }
    // เส้นตารางจอ LED จาง ๆ
    q.fillStyle = "rgba(0,0,0,.10)"; for (let y = 0; y < h; y += 5) q.fillRect(0, y, w, 1); S.bigCv.needsUpdate = !0;
  }
  function arJumbo(S, o) {   // {name, big, bigLabel, left:[label,val,color], right:[…], foot}
    const q = S.jum, w = 1024, h = 512, l = q.createLinearGradient(0, 0, 0, h); l.addColorStop(0, "#241040"); l.addColorStop(1, "#0d0618"); q.fillStyle = l; q.fillRect(0, 0, w, h); q.fillStyle = "#5b2a86"; q.fillRect(0, 0, w, 96); q.textBaseline = "alphabetic"; q.textAlign = "center"; q.fillStyle = "#ffe9b4"; q.font = "800 64px Mitr,sans-serif"; q.fillText(o.name, w / 2, 70, 960);
    q.fillStyle = "#fff"; q.font = "800 190px Mitr,sans-serif"; q.fillText(o.big, w / 2, 292, 700); q.font = "600 34px Mitr,sans-serif"; q.fillStyle = "#b9a5d8"; q.fillText(o.bigLabel, w / 2, 336, 700);
    for (const [x, s] of [[190, o.left], [834, o.right]]) { if (!s) continue; q.fillStyle = "rgba(255,255,255,.08)"; q.fillRect(x - 160, 356, 320, 92); q.fillStyle = "#cdbfe6"; q.font = "600 32px Mitr,sans-serif"; q.fillText(s[0], x - 74, 414, 160); q.fillStyle = s[2]; q.font = "800 70px Mitr,sans-serif"; q.fillText(s[1], x + 72, 426, 170); }
    q.fillStyle = "#ffd35c"; q.font = "600 36px Mitr,sans-serif"; q.fillText(o.foot, w / 2, 492, 980); S.jumCv.needsUpdate = !0;
  }

  // ---------- เสียงในสนาม ----------
  function arTone(f, t = .12, type = "sine", vol = .16, when = 0, f2) {
    const a = _i(); if (!a || z.sound === !1) return; const o = a.createOscillator(), g = a.createGain(), t0 = a.currentTime + when + .01; o.type = type; o.frequency.setValueAtTime(f, t0); f2 && o.frequency.exponentialRampToValueAtTime(f2, t0 + t); g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(vol, t0 + .008); g.gain.exponentialRampToValueAtTime(.0004, t0 + t); o.connect(g); g.connect(a.destination); o.start(t0); o.stop(t0 + t + .05);
  }
  function arNoise(t = .3, f = 900, q = .8, vol = .3, when = 0, f2) {
    const a = _i(); if (!a || z.sound === !1) return; if (!arNoise.b) { const b = arNoise.b = a.createBuffer(1, a.sampleRate * 2, a.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
    const s = a.createBufferSource(), b = a.createBiquadFilter(), g = a.createGain(), t0 = a.currentTime + when + .01; s.buffer = arNoise.b; b.type = "bandpass"; b.frequency.setValueAtTime(f, t0); f2 && b.frequency.exponentialRampToValueAtTime(f2, t0 + t); b.Q.value = q; g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(vol, t0 + .012); g.gain.exponentialRampToValueAtTime(.0005, t0 + t); s.connect(b); b.connect(g); g.connect(a.destination); s.start(t0, Math.random()); s.stop(t0 + t + .05);
  }
  const arBarSound = () => { arTone(520, .09, "triangle", .2, 0, 300); arTone(410, .10, "triangle", .16, .09, 240); arNoise(.12, 2400, 1.2, .12); };
  const arWhistle = () => { arTone(2350, .30, "sine", .10); arTone(2410, .30, "square", .018); };
  const arHorn = () => { for (const f of [392, 494, 587]) arTone(f, .55, "sawtooth", .05); };
  const arSplash = (v = .5) => { arNoise(.55, 1500, .5, .34 * v, 0, 500); arNoise(.8, 420, .6, .28 * v, .03, 200); };
  function arMurmur(A, on) {   // เสียงฮอลล์คลอเบา ๆ
    const a = _i(); if (!on) { if (A.mur) { A.mur.g.gain.setTargetAtTime(0, a.currentTime, .15); A.mur.s.stop(a.currentTime + .9); A.mur = null; } return; }
    if (A.mur || !a || z.sound === !1) return; arNoise(.01, 900, 1, .0001); const s = a.createBufferSource(), b = a.createBiquadFilter(), g = a.createGain(); s.buffer = arNoise.b; s.loop = !0; s.playbackRate.value = .8; b.type = "bandpass"; b.frequency.value = 480; b.Q.value = .55; g.gain.value = 0; g.gain.setTargetAtTime(.045, a.currentTime, .8); s.connect(b); b.connect(g); g.connect(a.destination); s.start(); A.mur = { s, g };
  }

  // ---------- ยืมตัวน้องจริงมาเข้าฉาก แล้วคืนกลับเมือง ----------
  function arBorrow(A) {
    const dog = Le[0].rig, root = dog.root, sh = []; root.traverse((m) => { if (m.userData.ccsShell) { sh.push([m, m.visible]); m.visible = !0; } });
    A.dog = dog; A.home = { parent: root.parent, vis: root.visible, pos: root.position.clone(), rot: root.rotation.clone(), yaw: dog.yaw, pose: dog.pose, gait: dog.gait, jy: dog.ccsJy, jv: dog.ccsJv, sw: dog.ccsSwimD, wet: dog.ud?.uWet.value, wy: dog.ud?.uWetY.value, sh };
    dog.pose = null; dog.gait = null; dog.ccsJy = dog.ccsJv = 0; dog.ccsSwimD = 0; root.visible = !0; root.rotation.order = "YXZ"; root.rotation.set(0, 0, 0); A.scene.add(root); return dog;
  }
  function arReturn(A) {
    const h = A.home; if (!h) return; SW_CUT && (SW_CUT.constant = 1e6); const dog = A.dog, root = dog.root; A.home = null; (h.parent ?? K).add(root); root.visible = h.vis; root.position.copy(h.pos); root.rotation.order = "XYZ"; root.rotation.copy(h.rot); swUncut(root);
    dog.yaw = h.yaw; dog.pose = h.pose; dog.gait = h.gait; dog.ccsJy = h.jy; dog.ccsJv = h.jv; dog.ccsSwimD = h.sw; if (dog.ccsA) { dog.ccsA.sw = 0; dog.ccsA.air = 0; dog.ccsA.pk = 0; dog.ccsA.land = 0; } dog.setWet?.(h.wet ?? 0, h.wy ?? 1.2); for (const [m, v] of h.sh) m.visible = v;
    ts.clear();
  }
  // เตรียมสนามเบื้องหลัง: สร้างฮอลล์ทีละชิ้น → ส่งภาพขึ้นการ์ดจอ → คอมไพล์ shader ทีละวัสดุ (ไม่รอผล การ์ดจอทำขนานไปเอง)
  const arPre = { q: ["ag", "sw", "rc"], t0: 0, jobs: null, cam: null };
  function arScene(sc) { sc.background = new ae(0x0e0918); sc.fog = new uc(0x140c22, 46, 120); return sc; }
  function arPrepTick() { const t = performance.now(); arPrep78(); const d = performance.now() - t; if (!arPre.go && d > 2.5) arPre.rest = t + d * 14; }   // v378: ทำเฉพาะตอนน้องพัก และพักตามขนาดงานที่เพิ่งทำ
  function arPrep78() {
    if (!arPre.q.length || !j.started || ccsArc || Se && !arPre.go) return; const now = performance.now(); arPre.t0 ||= now; if (!arPre.go && (now - arPre.t0 < 5000 || !ccsIdle78(1500) || !G6 || now < (arPre.rest ?? 0))) return; if (!arPre.go && (arPre.n = (arPre.n ?? 0) + 1) % 2) return;
    const kind = arPre.q[0], end = now + (arPre.go ? 9 : 3);
    if (kind === "rc" && !rcT.g) { try { rcWorldStep(arPre.go ? 9 : 2); } catch (e) { console.warn("[howl prep]", e); arPre.q.shift(); } return; }
    if (kind !== "rc" && !arHalls[kind]) return void arHallStep(kind, arPre.go ? 9 : 2);
    if (!arPre.jobs) {
      const S = kind === "rc" ? { g: rcT.g, env: arCupEnv() } : arHalls[kind], sc = arPre.sc = arScene(new pc()), J2 = arPre.jobs = [], tx = new Set(), mt2 = new Set(); if (S.g.parent) return void (arPre.jobs = null); sc.add(S.g); if (S.env) { sc.environment = S.env; sc.environmentIntensity = .55; } if (kind === "rc") { const d = new hr(0xffffff, 3); d.castShadow = !0; sc.fog = new uc(RC_HAZE, 60, 1500); sc.add(new Tc(0xffffff, 0x888888, 1.5), d, d.target); } arPre.cam ??= new Tn(50, 1.7, .1, 140);
      const scan = (root) => root.traverse((o) => { if (!o.material) return; const k = [].concat(o.material).map((m) => m.uuid).join() + (o.isInstancedMesh ? "i" + !!o.instanceColor : "") + (o.isSkinnedMesh ? "s" : "") + o.receiveShadow; if (mt2.has(k)) return; mt2.add(k); for (const m of [].concat(o.material)) for (const q of ["map", "emissiveMap", "bumpMap", "normalMap", "roughnessMap"]) { const t = m[q]; if (t?.isTexture && !tx.has(t)) { tx.add(t); J2.push(() => dn.initTexture(t)); } } J2.push(() => { const p = o.parent, ch = o.children; o.children = []; try { dn.compile(o, arPre.cam, arPre.sc); } finally { o.children = ch; void p; } }); });
      scan(S.g); if (kind === "rc") { for (const k of [0, 1]) { const c = rcCarGeo(k); scan(c.base); scan(c.nose); } scan(rcRider(5).root); } const dr = Le[0]?.rig?.root; if (dr) { scan(dr); if (kind === "sw") dr.traverse((o) => { if (o.material) J2.push(() => { const ch = o.children; o.children = []; try { swWarm(o, arPre.cam, arPre.sc); } finally { o.children = ch; } }); }); } return;
    }
    const rt = dn.getRenderTarget(); dn.setRenderTarget(null); try { do { const f = arPre.jobs.shift(); if (!f) break; ccsSafe(f); } while (performance.now() < end); } finally { dn.setRenderTarget(rt); }
    if (!arPre.jobs.length) { arPre.sc.remove(kind === "rc" ? rcT.g : arHalls[kind].g); arPre.jobs = null; arPre.q.shift(); if (!arPre.q.length) arPre.go = 0; }
  }
  async function arShaders(ms) { const gl = dn.getContext(), ex = gl.getExtension("KHR_parallel_shader_compile"), t = performance.now(); if (!ex) return; for (const p of [...dn.info.programs]) while (p.program && !gl.isContextLost() && !gl.getProgramParameter(p.program, ex.COMPLETION_STATUS_KHR)) { if (performance.now() - t > ms) return; await arNext(); } }
  const arNext = () => new Promise((ok) => requestAnimationFrame(ok));
  // เปิดฉากแข่ง: โหลดฮอลล์หลังจอบังขึ้นแล้ว ไม่ให้หน้าจอค้างเฉย ๆ
  function arenaStart(kind, title, load, build, step) {
    ccsArcStart({
      title, fov: 50, aimSpeed: 0, help: "",
      init(A) {
        A.solo = !0; A.cam.near = .1; A.cam.far = 140; A.cam.position.set(0, 5, 14); A.aim.style.display = "none"; A.wrap.style.cursor = "default"; A.wrap.classList.add("bay", "arena");
        arScene(A.scene); A.status.textContent = load;
        A.wrap.insertAdjacentHTML("beforeend", '<div class="bayFade arFade"><b>' + (kind === "ag" ? "🏆" : "🏊") + "</b><span>" + load + '</span></div><div class="bayPops"></div><div class="arHud"></div>');
        const cb = document.createElement("button"); cb.className = "mgX bayCam"; cb.textContent = "📷"; cb.setAttribute("aria-label", "สลับมุมกล้อง"); cb.onclick = () => A.flip(); A.wrap.querySelector(".mgX").before(cb); A.flip = () => { A.front = !A.front; A.cut = !0; ke("pop"); };
        A.press = {};   // ปุ่มที่เพิ่งกดในเฟรมนี้
        A.onC = (e) => {
          const k = { KeyW: "arrowup", KeyA: "arrowleft", KeyS: "arrowdown", KeyD: "arrowright", ArrowUp: "arrowup", ArrowDown: "arrowdown", ArrowLeft: "arrowleft", ArrowRight: "arrowright", Space: " " }[e.code];
          if (k) { e.preventDefault(); e.stopImmediatePropagation(); if (e.type === "keydown") { if (!e.repeat) A.press[k] = 1; A.keys.add(k); } else A.keys.delete(k); if (e.type === "keydown" && !e.repeat && k === " " && A.done) A.endBtn?.click(); }
          else if (e.code === "KeyC") { e.preventDefault(); e.stopImmediatePropagation(); e.type === "keydown" && !e.repeat && A.flip(); }
        };
        addEventListener("keydown", A.onC, !0); addEventListener("keyup", A.onC, !0); A.ready = !1; A.clock = 0; A.cut = !0;
        setTimeout(async () => { if (ccsArc !== A) return; try { while (!arHallStep(kind, 22)) { await arNext(); if (ccsArc !== A) return; } arPre.sc?.remove(arHalls[kind].g); arPre.jobs = null; const S = A.S = arenaHall(kind); A.scene.add(S.g); if (S.env) { A.scene.environment = S.env; A.scene.environmentIntensity = .55; } S.clapT = 0; arBorrow(A); build(A); arSettle(A.own ?? new J()); const ac = _i(); ac && z.sound !== !1 && ringClapInit(ac); arMurmur(A, !0);
          try { dn.soft.clip = !0; dn.compile(A.scene, A.cam); } finally { dn.soft.clip = !1; } await arShaders(6000); if (ccsArc !== A) return;   // รอ shader ที่เหลือแบบไม่ค้างจอ
          A.ready = !0; A.warm = 2; } catch (err) { console.error("[arena]", err); window.__ccsLastErr = String(err?.stack || err); ccsArcEnd(); De("🏟️ เปิดสนามไม่สำเร็จ ลองใหม่อีกครั้งนะ", 2600); } }, 60);
      },
      step(A, dt) {
        if (!A.ready) return; if (A.warm > 0 && --A.warm === 0) A.wrap.querySelector(".bayFade")?.classList.add("off");
        dt = Math.min(dt, .04); A.clock += dt; arPad(A); step(A, dt); A.press = {}; arHallTick(A.S, dt, A.cam);
      },
      cleanup(A) {
        removeEventListener("keydown", A.onC, !0); removeEventListener("keyup", A.onC, !0); clearTimeout(A.tipT); arMurmur(A, !1); arReturn(A);
        if (A.fur) for (const f of A.fur) { const i = ccsFurList.indexOf(f); i >= 0 && ccsFurList.splice(i, 1); }
        for (const o of A.keep ?? []) o.removeFromParent();   // เชาเชาคู่แข่งใช้ภาพขนร่วมกับน้อง ห้ามทิ้งตามฉาก
        A.S && A.scene.remove(A.S.g); A.scene.environment = null; for (const t of A.tex ?? []) t.dispose();
      },
    });
    if (ccsArc) { const A = ccsArc; A.onDown = () => { if (A.usePtr) A.press[" "] = 1; }; }
  }
  function arPad(A) {   // จอยเกม → ปุ่มชุดเดียวกับแป้นพิมพ์
    const gp = Array.from(navigator.getGamepads?.() ?? []).find((p) => p && p.connected), b = (i) => !!gp?.buttons[i]?.pressed, st = gp ? { arrowleft: b(14) || gp.axes[0] < -.5, arrowright: b(15) || gp.axes[0] > .5, arrowup: b(12) || gp.axes[1] < -.5 || b(7) || b(5), arrowdown: b(13) || gp.axes[1] > .5 || b(6) || b(4), " ": b(0), y: b(3) } : {};
    const pv = A.padSt ??= { ...st }; for (const k in st) { if (st[k] && !pv[k]) { if (k === "y") A.flip(); else A.press[k] = 1; } pv[k] = st[k]; } A.pad = st;
  }
  const arHeld = (A, k) => A.keys.has(k) || !!A.pad?.[k];
  // สุ่มคู่แข่ง
  const AR_RIVALS = [["ซูชิ", "cream"], ["ถ่านหิน", "black"], ["คุกกี้", "cinnamon"], ["บลูเบอร์รี", "blue"], ["ฮันนี่", "honey"], ["หมอก", "silver"], ["ไลลา", "lilac"], ["หิมะ", "snow"], ["ส้มจี๊ด", "orange"], ["โมจิ", "cream"], ["แบล็กกี้", "black"], ["ชาไทย", "cinnamon"]];
  const AR_CLASS = [["มือใหม่", "Novice", "#4fb36b"], ["ระดับกลาง", "Open", "#2a8fd9"], ["ระดับสูง", "Excellent", "#9a4fd6"], ["มาสเตอร์", "Masters", "#d9932a"]];
  const AR_PRIZE = [[60, 40, 25], [110, 70, 40], [180, 120, 70], [300, 190, 110]], AR_FIRST = [200, 300, 500, 1000];
  const arName = () => z.name || z.dogName || "ข้าวต้ม";
  function arRec(ev, c) { const a = z.arena ??= {}, e = a[ev] ??= {}; return e[c] ??= { t: 0, s: 0, m: [0, 0, 0], n: 0, q: 0 }; }
  const arOpen = (ev, c) => !c || arRec(ev, c - 1).m.some(Boolean);
  const arTime = (t) => { const m = Math.floor(t / 60), s = t - m * 60; return (m ? m + ":" + (s < 10 ? "0" : "") : "") + s.toFixed(2); };
  // บันทึกผล + เงินรางวัล (อันดับ 1–3 · รายการละครั้งต่อวัน) + โบนัสเหรียญทองครั้งแรกของรุ่น
  function arAward(ev, c, place, time, score) {
    const r = arRec(ev, c), out = [], a = z.arena, first = place === 1 && !r.m[0]; r.n++; const nb = time > 0 && (!r.t || time < r.t); if (nb) r.t = +time.toFixed(2); if (score > r.s) r.s = score;
    let cash = 0; if (place <= 3) { r.m[place - 1]++; const k = ev + "D", bestToday = a[k]?.d === z.day ? a[k].c : 0, p = AR_PRIZE[c][place - 1]; cash = Math.max(0, p - bestToday); a[k] = { d: z.day, c: Math.max(p, bestToday) }; if (first) cash += AR_FIRST[c]; }
    if (cash) { z.money += cash; ccsPay7("arena", cash, 2); Ei(); ke("coin"); } _t(z);
    if (nb) out.push("⏱ สถิติใหม่ <em>" + arTime(time) + "</em> วิ"); if (place <= 3) out.push(...ccsPayTake7()), out.push(cash ? "รับเงินรางวัล <em>" + cash + "💰</em>" + (first ? " (รวมโบนัสเหรียญทองครั้งแรก " + AR_FIRST[c] + ")" : "") : "วันนี้รับเงินรางวัลรายการนี้ไปแล้ว พรุ่งนี้มาใหม่นะ");
    if (place <= 3 && c < 3 && r.m[0] + r.m[1] + r.m[2] === 1) out.push("🔓 ปลดล็อกรุ่น" + AR_CLASS[c + 1][0]); first && out.push("🏆 ถ้วยทองใบนี้ตั้งโชว์ในตู้ที่บ้านน้องแล้ว"); out.push(...arUnlock()); return out;
  }
