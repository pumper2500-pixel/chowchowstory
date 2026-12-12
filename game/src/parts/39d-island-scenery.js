  // v264: ฉากบนเกาะให้สวยสมจริง — พื้นผิวละเอียด (หญ้า/หินปูนเป็นชั้น/ทราย) · ทางเดินดิน · ป่ามะพร้าว ต้นไม้ พุ่มไม้ หญ้า ดอกไม้ ก้อนหิน
  //   สถานที่ให้เดินสำรวจ: ท่าเทียบเรืออ่าวพระจันทร์ · ค่ายนักสำรวจ · ดงมะพร้าว · ทุ่งดอกไม้ · สันเขา · จุดชมวิวยอดเขา
  //   ระเบียงชมน้ำตก · ซากวิหารโบราณ · ซากเรืออับปาง · ประภาคารเก่า · แอ่งน้ำขึ้นน้ำลง
  const ISLE_JETTY = { x0: 67.2, x1: 69.2, z0: 8.2, z1: 16.8, y: .66 };
  const ISLE_TRAILS = [
    [[68.2, 16.6], [70, 19], [66, 25], [75, 30], [82, 40], [70, 52], [60, 60]],
    [[70, 19], [55, 18.5], [38, 17]],
    [[70, 19], [90, 19.5], [108, 18]],
    [[75, 30], [100, 34], [125, 40]],
    [[60, 60], [30, 56], [0, 50]],
    [[0, 50], [-8, 38], [-12, 27]],
    [[-12, 27], [-20, 33], [-35, 27], [-45, 12], [-50, -1]],
    [[0, 50], [-35, 53], [-70, 48]],
    [[-70, 48], [-100, 36], [-130, 20]],
    [[-12, 27], [2, 20], [8, 0], [8, -18], [5, -35]],
  ];
  const ISLE_BLOCKS = [];
  let ccsIsleDecor = null, ccsIsleCanopyMesh = null;
  const ccsIsleGrassTime = { value: 0 };

  // ---------- พื้นผิว (วาดบน canvas แบบต่อกันได้ไม่มีรอยต่อ) ----------
  function ccsIsleTile(size, draw, alpha = false) {
    const cv = document.createElement("canvas"); cv.width = cv.height = size;
    const g = cv.getContext("2d");
    const wrap = (fn) => { for (const dx of [-size, 0, size]) for (const dy of [-size, 0, size]) { g.save(); g.translate(dx, dy); fn(g); g.restore(); } };
    draw(g, size, wrap);
    const t = new ut(cv); t.colorSpace = Ye; t.wrapS = t.wrapT = gn; t.anisotropy = 8;
    return t;
  }
  let ccsIsleRnd = 7;
  const iRand = () => (ccsIsleRnd = (ccsIsleRnd * 16807) % 2147483647) / 2147483647;
  function ccsIsleTexGrass() {
    return ccsIsleTile(512, (g, s, wrap) => {
      g.fillStyle = "#4f7a2e"; g.fillRect(0, 0, s, s);
      for (let i = 0; i < 260; i++) { const x = iRand() * s, y = iRand() * s, r = 10 + iRand() * 40, c = iRand();
        wrap(q => { q.fillStyle = c < .5 ? "rgba(98,140,52,.28)" : c < .8 ? "rgba(58,92,34,.3)" : "rgba(140,150,70,.22)"; q.beginPath(); q.arc(x, y, r, 0, 7); q.fill(); }); }
      for (let i = 0; i < 9000; i++) { const x = iRand() * s, y = iRand() * s, l = 3 + iRand() * 9, a = -1.9 + iRand() * .8, c = iRand();
        const col = c < .4 ? "#6f9d3c" : c < .7 ? "#3f6726" : c < .9 ? "#8fb352" : "#a7a35a";
        wrap(q => { q.strokeStyle = col; q.lineWidth = .8 + iRand() * .9; q.beginPath(); q.moveTo(x, y); q.lineTo(x + Math.cos(a) * l * .35, y + Math.sin(a) * l); q.stroke(); }); }
      for (let i = 0; i < 160; i++) { const x = iRand() * s, y = iRand() * s; wrap(q => { q.fillStyle = "rgba(92,74,44,.35)"; q.fillRect(x, y, 2 + iRand() * 3, 2); }); }
    });
  }
  function ccsIsleTexRock() {
    return ccsIsleTile(512, (g, s, wrap) => {
      const grad = g.createLinearGradient(0, 0, 0, s);
      for (let k = 0; k <= 12; k++) { const v = 168 + Math.round(30 * Math.sin(k * 2.3) + 12 * Math.sin(k * 5.1)); grad.addColorStop(k / 12, `rgb(${v},${v - 8},${v - 22})`); }
      g.fillStyle = grad; g.fillRect(0, 0, s, s);
      for (let k = 0; k < 22; k++) {   // ชั้นหินปูน
        const y = iRand() * s, th = 1 + iRand() * 4, dark = iRand() < .6;
        g.fillStyle = dark ? "rgba(90,82,66,.35)" : "rgba(235,228,205,.3)";
        g.beginPath(); g.moveTo(0, y);
        for (let x = 0; x <= s; x += 16) g.lineTo(x, y + 3 * Math.sin(x * .02 + k) + 2 * Math.sin(x * .07 + k * 3));
        for (let x = s; x >= 0; x -= 16) g.lineTo(x, y + th + 3 * Math.sin(x * .02 + k) + 2 * Math.sin(x * .07 + k * 3));
        g.fill();
      }
      for (let i = 0; i < 70; i++) { const x = iRand() * s, y = iRand() * s;   // รอยแตก
        wrap(q => { q.strokeStyle = "rgba(60,52,40,.5)"; q.lineWidth = .8 + iRand(); q.beginPath(); q.moveTo(x, y);
          let px = x, py = y; for (let n = 0; n < 5; n++) { px += (iRand() - .5) * 14; py += 4 + iRand() * 12; q.lineTo(px, py); } q.stroke(); }); }
      for (let i = 0; i < 5000; i++) { const x = iRand() * s, y = iRand() * s, c = iRand(); g.fillStyle = c < .5 ? "rgba(70,64,52,.25)" : "rgba(255,250,235,.22)"; g.fillRect(x, y, 1.5, 1.5); }
      for (let i = 0; i < 90; i++) { const x = iRand() * s, y = iRand() * s; wrap(q => { q.fillStyle = "rgba(78,104,52,.28)"; q.beginPath(); q.arc(x, y, 3 + iRand() * 9, 0, 7); q.fill(); }); }   // ตะไคร่
    });
  }
  function ccsIsleTexSand() {
    return ccsIsleTile(512, (g, s, wrap) => {
      g.fillStyle = "#dcc79a"; g.fillRect(0, 0, s, s);
      for (let k = 0; k < 16; k++) { const y = k * s / 16; g.fillStyle = k % 2 ? "rgba(255,245,215,.16)" : "rgba(170,140,95,.14)";
        g.beginPath(); g.moveTo(0, y); for (let x = 0; x <= s; x += 8) g.lineTo(x, y + 5 * Math.sin(x / s * Math.PI * 4 + k)); g.lineTo(s, y + 12); g.lineTo(0, y + 12); g.fill(); }
      for (let i = 0; i < 22000; i++) { const c = iRand(); g.fillStyle = c < .45 ? "rgba(150,120,80,.35)" : c < .9 ? "rgba(255,248,225,.4)" : "rgba(90,80,70,.4)"; g.fillRect(iRand() * s, iRand() * s, 1, 1); }
      for (let i = 0; i < 40; i++) { const x = iRand() * s, y = iRand() * s; wrap(q => { q.fillStyle = "rgba(245,235,215,.8)"; q.beginPath(); q.ellipse(x, y, 2 + iRand() * 2, 1.4, iRand() * 3, 0, 7); q.fill(); }); }
    });
  }
  function ccsIsleTexDirt() {
    const cv = document.createElement("canvas"); cv.width = 128; cv.height = 512;
    const g = cv.getContext("2d");
    const gr = g.createLinearGradient(0, 0, 128, 0);
    gr.addColorStop(0, "rgba(120,92,58,0)"); gr.addColorStop(.18, "rgba(128,98,62,.85)"); gr.addColorStop(.5, "rgba(138,106,68,1)"); gr.addColorStop(.82, "rgba(128,98,62,.85)"); gr.addColorStop(1, "rgba(120,92,58,0)");
    g.fillStyle = gr; g.fillRect(0, 0, 128, 512);
    g.globalCompositeOperation = "source-atop";
    for (let i = 0; i < 2600; i++) { const c = iRand(); g.fillStyle = c < .5 ? "rgba(80,60,38,.5)" : c < .85 ? "rgba(190,165,125,.5)" : "rgba(110,110,105,.7)"; const r = c > .85 ? 1.5 + iRand() * 2.5 : 1; g.beginPath(); g.arc(iRand() * 128, iRand() * 512, r, 0, 7); g.fill(); }
    for (let i = 0; i < 30; i++) { g.strokeStyle = "rgba(85,64,40,.35)"; g.lineWidth = 2; const x = 30 + iRand() * 68; g.beginPath(); g.moveTo(x, 0); g.lineTo(x + (iRand() - .5) * 8, 512); g.stroke(); }
    const t = new ut(cv); t.colorSpace = Ye; t.wrapS = t.wrapT = gn; t.anisotropy = 8;
    return t;
  }
  function ccsIsleTexBlade() {   // ภาพกอหญ้า (ขอบโปร่ง) สำหรับหญ้าสามมิติ
    const cv = document.createElement("canvas"); cv.width = 128; cv.height = 128; const g = cv.getContext("2d");
    for (let i = 0; i < 46; i++) {
      const x = 10 + iRand() * 108, h = 55 + iRand() * 70, bend = (iRand() - .5) * 40, c = iRand();
      g.strokeStyle = c < .35 ? "#6fa23d" : c < .7 ? "#4f7f2c" : c < .9 ? "#93b955" : "#b7b36a"; g.lineWidth = 2.5 + iRand() * 2.5; g.lineCap = "round";
      g.beginPath(); g.moveTo(x, 128); g.quadraticCurveTo(x + bend * .3, 128 - h * .6, x + bend, 128 - h); g.stroke();
    }
    const t = new ut(cv); t.colorSpace = Ye; return t;
  }
  function ccsIsleTexFlower() {
    const cv = document.createElement("canvas"); cv.width = 128; cv.height = 128; const g = cv.getContext("2d");
    for (let i = 0; i < 12; i++) { const x = 12 + iRand() * 104, h = 40 + iRand() * 60; g.strokeStyle = "#4e7d2c"; g.lineWidth = 2; g.beginPath(); g.moveTo(x, 128); g.lineTo(x + (iRand() - .5) * 10, 128 - h); g.stroke();
      const cols = ["#ffffff", "#ffd84d", "#ff7eb0", "#b48cff", "#ff8a3d"], col = cols[Math.floor(iRand() * cols.length)];
      for (let p = 0; p < 6; p++) { const a = p / 6 * 6.28; g.fillStyle = col; g.beginPath(); g.ellipse(x + Math.cos(a) * 6, 128 - h + Math.sin(a) * 6, 5, 3, a, 0, 7); g.fill(); }
      g.fillStyle = "#ffcf33"; g.beginPath(); g.arc(x, 128 - h, 3.5, 0, 7); g.fill(); }
    const t = new ut(cv); t.colorSpace = Ye; return t;
  }

  // ---------- วัสดุพื้นเกาะ: ผสมหญ้า หิน ทราย ตามความชันและความสูง ----------
  function ccsIsleTerrainMat() {
    const tGrass = { value: ccsIsleTexGrass() }, tRock = { value: ccsIsleTexRock() }, tSand = { value: ccsIsleTexSand() };
    const m = new bt({ vertexColors: true, fog: false });
    m.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, { tGrass, tRock, tSand });
      shader.vertexShader = "varying vec3 coastPoint; varying vec3 coastN;\n" + shader.vertexShader
        .replace("#include <beginnormal_vertex>", "#include <beginnormal_vertex>\ncoastN=objectNormal;")
        .replace("#include <begin_vertex>", "#include <begin_vertex>\ncoastPoint=position;");
      shader.fragmentShader = `varying vec3 coastPoint; varying vec3 coastN;
        uniform sampler2D tGrass, tRock, tSand;
        float iHash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
        float iNoise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
          return mix(mix(iHash(i),iHash(i+vec2(1,0)),f.x),mix(iHash(i+vec2(0,1)),iHash(i+vec2(1,1)),f.x),f.y);}
        ` + shader.fragmentShader.replace("#include <color_fragment>", `#include <color_fragment>
          vec3 baked=diffuseColor.rgb;
          vec3 P=coastPoint, N=normalize(coastN);
          vec3 tw=pow(abs(N),vec3(5.)); tw/=tw.x+tw.y+tw.z;
          float macro=iNoise(P.xz*.045)*.65+iNoise(P.xz*.17)*.35;
          vec3 rock=texture2D(tRock,P.zy*vec2(.13,.2)).rgb*tw.x+texture2D(tRock,P.xz*.13).rgb*tw.y+texture2D(tRock,P.xy*vec2(.13,.2)).rgb*tw.z;
          rock*=mix(vec3(1.),clamp(baked*1.55,0.,1.2),.42);
          vec3 grass=mix(texture2D(tGrass,P.xz*.24).rgb,texture2D(tGrass,P.xz*.041+.37).rgb,.4);
          grass*=mix(vec3(.80,.92,.72),vec3(1.12,1.05,.86),smoothstep(.25,.8,macro));
          vec3 sand=texture2D(tSand,P.xz*.3).rgb;
          float up=smoothstep(.52,.8,N.y+(macro-.5)*.16);
          float shore=1.-smoothstep(1.,2.3,P.y+(macro-.5)*1.5);
          vec3 ground=mix(grass,sand*mix(.86,1.,smoothstep(.0,.6,P.y)),shore);
          vec3 col=mix(rock,ground,up);
          col*=mix(.58,1.,smoothstep(-.5,.3,P.y));
          diffuseColor.rgb=col;`);
    };
    return m;
  }
  function ccsIsleCanopy(mesh) { ccsIsleCanopyMesh = mesh; }

  // ---------- ช่วยวางของ ----------
  const isleH = (lx, lz) => Math.max(0, ccsIsleLocalH(lx, lz));
  function ccsIslePut(group, obj, lx, lz, opt = {}) {
    obj.position.set(lx, (opt.y ?? isleH(lx, lz)) + (opt.dy ?? 0), lz);
    if (opt.ry !== undefined) obj.rotation.y = opt.ry;
    if (opt.block) ISLE_BLOCKS.push({ x: lx, z: lz, r: opt.block });
    group.add(obj); return obj;
  }
  function ccsIsleDistTrail(lx, lz) {
    let best = 1e9;
    for (const tr of ISLE_TRAILS) for (let i = 0; i < tr.length - 1; i++) {
      const [ax, az] = tr[i], [bx, bz] = tr[i + 1], dx = bx - ax, dz = bz - az, L2 = dx * dx + dz * dz;
      const t = Math.max(0, Math.min(1, ((lx - ax) * dx + (lz - az) * dz) / L2));
      best = Math.min(best, Math.hypot(lx - ax - dx * t, lz - az - dz * t));
    }
    return best;
  }
  function ccsIsleSlope(lx, lz) {
    return Math.hypot(ccsIsleLocalH(lx + .6, lz) - ccsIsleLocalH(lx - .6, lz), ccsIsleLocalH(lx, lz + .6) - ccsIsleLocalH(lx, lz - .6)) / 1.2;
  }
  function ccsIsleSign(text, sub = "", w = 1.6) {
    const cv = document.createElement("canvas"); cv.width = 512; cv.height = sub ? 220 : 160; const g = cv.getContext("2d");
    g.fillStyle = "#8a5a32"; g.fillRect(0, 0, cv.width, cv.height);
    for (let k = 0; k < 5; k++) { g.fillStyle = k % 2 ? "rgba(0,0,0,.08)" : "rgba(255,255,255,.06)"; g.fillRect(0, k * cv.height / 5, cv.width, cv.height / 5); }
    g.strokeStyle = "#5a3618"; g.lineWidth = 10; g.strokeRect(5, 5, cv.width - 10, cv.height - 10);
    g.fillStyle = "#fff6e0"; g.textAlign = "center"; g.textBaseline = "middle";
    g.font = "bold 58px sans-serif"; g.fillText(text, 256, sub ? 78 : 82);
    if (sub) { g.font = "40px sans-serif"; g.fillStyle = "#ffe0a8"; g.fillText(sub, 256, 160); }
    const t = new ut(cv); t.colorSpace = Ye; t.anisotropy = 4;
    const grp = new J(), hgt = w * cv.height / 512;
    const board = new R(new ee(w, hgt, .06), [new bt({ color: 0x6b4222 }), new bt({ color: 0x6b4222 }), new bt({ color: 0x6b4222 }), new bt({ color: 0x6b4222 }), new bt({ map: t }), new bt({ map: t })]);
    board.position.y = 1.25 + hgt / 2; grp.add(board);
    for (const x of [-w * .42, w * .42]) { const post = new R(new re(.05, .06, 1.35 + hgt, 6), new bt({ color: 0x5a3a20 })); post.position.set(x, (1.35 + hgt) / 2, -.05); grp.add(post); }
    grp.traverse(o => { if (o.isMesh) o.castShadow = true; });
    return grp;
  }

  // ---------- ทางเดินดิน ----------
  function ccsIsleTrailMesh(dirt) {
    const verts = [], uvs = [], idx = [];
    let base = 0;
    for (const tr of ISLE_TRAILS) {
      const pts = [];
      for (let i = 0; i < tr.length - 1; i++) {
        const [ax, az] = tr[i], [bx, bz] = tr[i + 1], n = Math.max(1, Math.ceil(Math.hypot(bx - ax, bz - az) / .9));
        for (let k = 0; k < n; k++) pts.push([ax + (bx - ax) * k / n, az + (bz - az) * k / n]);
      }
      pts.push(tr[tr.length - 1]);
      // ทำให้โค้งนุ่มขึ้นเล็กน้อย + ส่ายไปมาเหมือนทางเดินจริง
      const sm = pts.map((p, i) => { const a = pts[Math.max(0, i - 2)], b = pts[Math.min(pts.length - 1, i + 2)];
        return [(a[0] + 2 * p[0] + b[0]) / 4 + .6 * Math.sin(i * .21), (a[1] + 2 * p[1] + b[1]) / 4 + .6 * Math.cos(i * .17)]; });
      let along = 0;
      sm.forEach((p, i) => {
        const q = sm[Math.min(sm.length - 1, i + 1)], o = sm[Math.max(0, i - 1)];
        let dx = q[0] - o[0], dz = q[1] - o[1]; const L = Math.hypot(dx, dz) || 1; dx /= L; dz /= L;
        if (i) along += Math.hypot(p[0] - sm[i - 1][0], p[1] - sm[i - 1][1]);
        const half = .78 + .18 * Math.sin(i * .5);
        for (const side of [-1, 1]) {
          const x = p[0] - dz * half * side, zz = p[1] + dx * half * side;
          verts.push(x, isleH(x, zz) + .07, zz); uvs.push(side < 0 ? 0 : 1, along / 2.4);
        }
        if (i < sm.length - 1) { const a = base + i * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
      });
      base += sm.length * 2;
    }
    const geo = new qe();
    geo.setAttribute("position", new Fe(verts, 3)); geo.setAttribute("uv", new Fe(uvs, 2)); geo.setIndex(idx); geo.computeVertexNormals();
    const mesh = new R(geo, new bt({ map: dirt, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, fog: false }));
    mesh.renderOrder = 2; mesh.receiveShadow = true;
    return mesh;
  }

  // ---------- หญ้า ดอกไม้ ก้อนหิน พุ่มไม้ (instanced) ----------
  function ccsIsleScatter(n, test, maxTry = n * 12) {
    const out = [];
    for (let k = 0; k < maxTry && out.length < n; k++) {
      const lx = -145 + iRand() * 300, lz = -60 + iRand() * 140;
      const r = test(lx, lz); if (r) out.push([lx, lz, r]);
    }
    return out;
  }
  function ccsIsleGrassField(group) {
    const blade = ccsIsleTexBlade(), flower = ccsIsleTexFlower();
    const cross = (w, h) => { const a = new Te(w, h), b = new Te(w, h); b.rotateY(Math.PI / 2); a.translate(0, h / 2, 0); b.translate(0, h / 2, 0);
      const g = new qe(); const pa = [...a.getAttribute("position").array, ...b.getAttribute("position").array], ua = [...a.getAttribute("uv").array, ...b.getAttribute("uv").array];
      const ia = [...a.index.array, ...[...b.index.array].map(v => v + 4)]; g.setAttribute("position", new Fe(pa, 3)); g.setAttribute("uv", new Fe(ua, 2)); g.setIndex(ia); g.computeVertexNormals();
      g.setAttribute("normal", new Fe(new Array(pa.length / 3).fill(0).flatMap(() => [0, 1, 0]), 3)); return g; };
    const sway = (m) => { m.onBeforeCompile = (sh) => { sh.uniforms.gTime = ccsIsleGrassTime;
      sh.vertexShader = "uniform float gTime;\n" + sh.vertexShader.replace("#include <begin_vertex>", `#include <begin_vertex>
        vec4 ip=instanceMatrix[3]; float bend=uv.y*uv.y;
        transformed.x+=bend*.12*sin(gTime*1.7+ip.x*.4+ip.z*.3); transformed.z+=bend*.08*sin(gTime*1.3+ip.z*.5);`); }; return m; };
    const spots = ccsIsleScatter(2600, (lx, lz) => {
      const h = ccsIsleLocalH(lx, lz); if (h < 2.2) return 0;
      if (ccsIsleSlope(lx, lz) > .75) return 0;
      const d = ccsIsleDistTrail(lx, lz); if (d < 1.1 || d > 22) return 0;
      return iRand() < (1.25 - d / 22) ? 1 : 0;
    }, 30000);
    const gm = sway(new bt({ map: blade, alphaTest: .45, side: Ke, fog: false }));
    const grass = new di(cross(.9, .62), gm, spots.length), T = new J();
    spots.forEach(([lx, lz], i) => { T.position.set(lx, isleH(lx, lz) - .03, lz); T.rotation.set(0, iRand() * 6.28, 0); const s = .7 + iRand() * .7; T.scale.set(s, s * (.8 + iRand() * .5), s); T.updateMatrix(); grass.setMatrixAt(i, T.matrix);
      grass.setColorAt(i, new ae().setHSL(.23 + iRand() * .05, .45, .42 + iRand() * .16)); });
    grass.computeBoundingSphere(); group.add(grass);
    const fl = ccsIsleScatter(520, (lx, lz) => {
      const h = ccsIsleLocalH(lx, lz); if (h < 3) return 0;
      const meadow = Math.hypot(lx - 60, lz - 60) < 22 || Math.hypot(lx - 30, lz - 55) < 12;
      const d = ccsIsleDistTrail(lx, lz); if (d < 1.2) return 0;
      return meadow || (d < 9 && iRand() < .25) ? 1 : 0;
    }, 20000);
    const flowers = new di(cross(.6, .5), sway(new bt({ map: flower, alphaTest: .5, side: Ke, fog: false })), fl.length);
    fl.forEach(([lx, lz], i) => { T.position.set(lx, isleH(lx, lz) - .02, lz); T.rotation.set(0, iRand() * 6.28, 0); T.scale.setScalar(.7 + iRand() * .6); T.updateMatrix(); flowers.setMatrixAt(i, T.matrix); });
    flowers.computeBoundingSphere(); group.add(flowers);
    // ก้อนหินตามเนินและชายหาด
    const rockGeo = new Ps(1, 1), rp = rockGeo.getAttribute("position");
    for (let i = 0; i < rp.count; i++) { const v = new H().fromBufferAttribute(rp, i), n = 1 + .22 * Math.sin(v.x * 4.1 + v.y * 2.3) + .15 * Math.sin(v.z * 5.7); rp.setXYZ(i, v.x * n, v.y * n * .7, v.z * n); }
    rockGeo.computeVertexNormals();
    const rocks = ccsIsleScatter(150, (lx, lz) => {
      const h = ccsIsleLocalH(lx, lz); if (h < .5) return 0;
      const d = ccsIsleDistTrail(lx, lz); if (d < 2 || d > 28) return 0;
      const sl = ccsIsleSlope(lx, lz); return (sl > .35 && sl < 1.2) || (h < 2 && iRand() < .3) ? 1 : 0;
    }, 20000);
    const rockMesh = new di(rockGeo, new bt({ color: 0xb9ae98, fog: false }), rocks.length);
    rocks.forEach(([lx, lz], i) => { const s = .35 + Math.pow(iRand(), 2) * 1.6; T.position.set(lx, isleH(lx, lz) - s * .25, lz); T.rotation.set(iRand(), iRand() * 6.28, iRand() * .4); T.scale.set(s, s, s * (.7 + iRand() * .6)); T.updateMatrix(); rockMesh.setMatrixAt(i, T.matrix);
      rockMesh.setColorAt(i, new ae().setHSL(.1, .12, .55 + iRand() * .18)); });
    rockMesh.castShadow = rockMesh.receiveShadow = true; rockMesh.computeBoundingSphere(); group.add(rockMesh);
    // พุ่มไม้เขียวเข้ม
    const bushGeo = new Ps(1, 2), bp = bushGeo.getAttribute("position");
    for (let i = 0; i < bp.count; i++) { const v = new H().fromBufferAttribute(bp, i), n = 1 + .16 * Math.sin(v.x * 6 + v.z * 4) + .1 * Math.sin(v.y * 9); bp.setXYZ(i, v.x * n, v.y * n * .75, v.z * n); }
    bushGeo.computeVertexNormals();
    const bushes = ccsIsleScatter(170, (lx, lz) => { const h = ccsIsleLocalH(lx, lz); if (h < 2.6) return 0; const d = ccsIsleDistTrail(lx, lz); return d > 2.2 && d < 26 && ccsIsleSlope(lx, lz) < .9 ? 1 : 0; }, 20000);
    const bushMesh = new di(bushGeo, new bt({ color: 0xffffff, fog: false }), bushes.length);
    bushes.forEach(([lx, lz], i) => { const s = .6 + iRand() * 1.1; T.position.set(lx, isleH(lx, lz) + s * .35, lz); T.rotation.set(0, iRand() * 6.28, 0); T.scale.set(s * (1 + iRand() * .4), s, s); T.updateMatrix(); bushMesh.setMatrixAt(i, T.matrix);
      bushMesh.setColorAt(i, new ae().setHSL(.25 + iRand() * .07, .5, .22 + iRand() * .1)); });
    bushMesh.castShadow = true; bushMesh.computeBoundingSphere(); group.add(bushMesh);
  }

  // ---------- สถานที่สำคัญ ----------
  function ccsIsleJetty(group, wood) {
    const J0 = ISLE_JETTY, j = new J(), len = J0.z1 - J0.z0, w = J0.x1 - J0.x0;
    for (let k = 0; k < Math.round(len / .32); k++) {
      const plank = new R(new ee(w, .07, .28), wood); plank.position.set(0, J0.y - .04, J0.z0 + .16 + k * .32 - (J0.z0 + J0.z1) / 2); plank.rotation.z = (iRand() - .5) * .03; plank.castShadow = plank.receiveShadow = true; j.add(plank);
    }
    for (const x of [-w / 2 + .1, w / 2 - .1]) for (let zz = -len / 2 + .3; zz <= len / 2; zz += 1.9) {
      const post = new R(new re(.11, .13, 2.6, 8), wood); post.position.set(x, J0.y - 1.2, zz); post.castShadow = true; j.add(post);
    }
    const rope = new R(new re(.03, .03, len - .4, 6), new bt({ color: 0xd9c08a })); rope.rotation.x = Math.PI / 2; rope.position.set(w / 2 - .1, J0.y + .55, 0); j.add(rope);
    for (let zz = -len / 2 + .3; zz <= len / 2; zz += 1.9) { const bollard = new R(new re(.07, .08, .6, 8), wood); bollard.position.set(w / 2 - .1, J0.y + .28, zz); j.add(bollard); }
    j.position.set((J0.x0 + J0.x1) / 2, 0, (J0.z0 + J0.z1) / 2); group.add(j);
  }
  function ccsIsleRuins(group, lx, lz, stone) {
    const ring = new J();
    for (let k = 0; k < 9; k++) {
      const a = k / 9 * 6.28 + .2, r = 4.6, x = lx + Math.cos(a) * r, zz = lz + Math.sin(a) * r;
      if (k === 2 || k === 6) continue;   // ช่องทางเข้า
      const hgt = k % 3 === 0 ? 1.1 + iRand() * .6 : 2.8 + iRand() * .5;
      const col = new R(new re(.34, .4, hgt, 10), stone); col.position.set(x, isleH(x, zz) + hgt / 2 - .1, zz); col.rotation.z = (iRand() - .5) * .08; col.castShadow = true; ring.add(col);
      const cap = new R(new ee(.95, .22, .95), stone); cap.position.set(x, isleH(x, zz) + hgt, zz); if (hgt > 2) ring.add(cap);
      ISLE_BLOCKS.push({ x, z: zz, r: .55 });
    }
    const beam = new R(new ee(4.2, .38, .7), stone); const bx = lx + Math.cos(.2 + 6.28 * 4 / 9) * 4.6, bz = lz + Math.sin(.2 + 6.28 * 4 / 9) * 4.6;
    beam.position.set(bx, isleH(bx, bz) + .2, bz); beam.rotation.set(.1, .6, .25); beam.castShadow = true; ring.add(beam);
    const floor = new R(new re(3.6, 3.8, .2, 28), stone); floor.position.set(lx, isleH(lx, lz) - .02, lz); floor.receiveShadow = true; ring.add(floor);
    group.add(ring);
  }
  function ccsIsleWreck(group, lx, lz) {
    const hull = typeof ccsIsleMakeBoat === "function" ? ccsIsleMakeBoat() : null; if (!hull) return;
    hull.traverse(o => { if (o.isMesh && o.material) { o.material = o.material.clone?.() ?? o.material; if (o.material.color) o.material.color.multiplyScalar(.5); } });
    hull.userData.motor.visible = false; hull.userData.garland.visible = false; hull.userData.ribbons.forEach(r => r.visible = false); hull.userData.roof.visible = false; hull.userData.poles.forEach(p => p.visible = p.position.z > 0 && p.position.x < 0);
    hull.scale.setScalar(1.9); hull.rotation.set(.18, 2.2, .55);
    hull.position.set(lx, isleH(lx, lz) - .35, lz); group.add(hull);
    ISLE_BLOCKS.push({ x: lx, z: lz, r: 3.6 });
    const mast = new R(new re(.12, .14, 5, 8), new bt({ color: 0x4a3626 })); mast.position.set(lx + 2.5, isleH(lx + 2.5, lz + 1) + 1.6, lz + 1); mast.rotation.set(.9, .3, .4); mast.castShadow = true; group.add(mast);
  }
  function ccsIsleCairn(group, lx, lz, stone) {
    let y = isleH(lx, lz);
    for (let k = 0; k < 5; k++) { const s = .42 - k * .06, st = new R(new we(s, 8, 6), stone); st.scale.y = .55; y += s * .5; st.position.set(lx + (iRand() - .5) * .08, y, lz); st.castShadow = true; group.add(st); y += s * .45; }
  }
  function ccsIsleFlag(group, lx, lz, col = 0xff5d5d) {
    const pole = new R(new re(.05, .06, 4.2, 8), new bt({ color: 0xdedede })); pole.position.set(lx, isleH(lx, lz) + 2.1, lz); group.add(pole);
    const flag = new R(new Te(1.2, .7, 6, 1), new bt({ color: col, side: Ke })); flag.geometry.translate(.6, 0, 0); flag.position.set(lx + .05, isleH(lx, lz) + 3.8, lz); group.add(flag);
    return flag;
  }
  function ccsIsleStar(group, lx, lz, col) {
    const s = new J(), m = new bt({ color: col });
    for (let k = 0; k < 5; k++) { const arm = new R(new ee(.07, .035, .22), m); arm.position.set(Math.cos(k * 1.2566) * .1, 0, Math.sin(k * 1.2566) * .1); arm.rotation.y = -k * 1.2566 + Math.PI / 2; s.add(arm); }
    s.position.set(lx, isleH(lx, lz) + .03, lz); s.rotation.y = iRand() * 6; group.add(s);
  }

  function ccsIsleBuildDecor() {
    if (ccsIsleDecor || !ccsIsleHM || !ze("coconut_palm")) return;
    const group = new J(); group.position.set(ISLE.ox, Ph, ISLE.oz); group.name = "Island scenery";
    ccsIsleRnd = 7;
    const wood = new X({ map: typeof ccsIsleWoodTex === "function" ? ccsIsleWoodTex() : null, color: 0xb88a5c, roughness: .8 });
    if (wood.map) { wood.map.wrapS = wood.map.wrapT = gn; wood.map.repeat.set(.4, .6); }
    const stoneTex = ccsIsleTexRock(); stoneTex.repeat.set(.5, .5);
    const stone = new bt({ map: stoneTex, color: 0xd8cfbd });
    ccsIsleJetty(group, wood);
    group.add(ccsIsleTrailMesh(ccsIsleTexDirt()));
    ccsIsleGrassField(group);
    const put = (name, size, lx, lz, opt = {}) => { if (!ze(name)) return null; const o = je(name, size); o.traverse(m => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } }); return ccsIslePut(group, o, lx, lz, opt); };
    const tree = (name, size, lx, lz) => { if (!ze(name)) return; const t = Zp(name, size); t.rotation.y = iRand() * 6.28; ccsIslePut(group, t, lx, lz, { dy: -.05 }); };
    // ป่ามะพร้าวริมอ่าว และดงมะพร้าว
    for (let k = 0; k < 18; k++) { const t = k / 17, lx = 40 + t * 66, lz = 21 + 3.5 * Math.sin(t * 3.1) + (iRand() - .5) * 3; if (Math.abs(lx - 70) < 4 || ccsIsleDistTrail(lx, lz) < 1.6) continue; tree("coconut_palm", 6.5 + iRand() * 3, lx, lz); }
    for (let k = 0; k < 11; k++) { const a = k * 2.4, r = 3 + (k % 4) * 2.2, lx = 76 + Math.cos(a) * r, lz = 32 + Math.sin(a) * r; if (ccsIsleDistTrail(lx, lz) < 1.6) continue; tree("coconut_palm", 7 + iRand() * 3, lx, lz); }
    // ต้นไม้ตามทางเดินขึ้นเขา
    const kinds = ["tree_r1", "tree_r2", "tree_r3", "tree_r4", "tree_r5", "lptree_1", "lptree_2"];
    const tspots = ccsIsleScatter(46, (lx, lz) => { const h = ccsIsleLocalH(lx, lz); if (h < 4) return 0; const d = ccsIsleDistTrail(lx, lz); return d > 3 && d < 14 && ccsIsleSlope(lx, lz) < .7 ? 1 : 0; }, 20000);
    tspots.forEach(([lx, lz]) => tree(kinds[Math.floor(iRand() * kinds.length)], 5 + iRand() * 3.5, lx, lz));
    // ท่าเทียบเรือ + ป้ายต้อนรับ
    ccsIslePut(group, ccsIsleSign("อ่าวพระจันทร์", "ท่าเรือลุงทะเล ⚓", 2), 71.2, 18.6, { ry: Math.PI });
    // ค่ายนักสำรวจ
    put("b_cabin", 5.2, 52, 31, { ry: .5, block: 2.6 });
    put("b_campfire", 1.3, 60, 26.5);
    put("b_hammock", 3.4, 46, 24.5, { ry: .3 });
    put("b_chalkboard", 1.7, 63.8, 23.2, { ry: Math.PI - .4 });
    put("barrel_001", .95, 55.6, 28.2); put("barrel_001", .9, 56.4, 27.4, { ry: 1 }); put("box_001", .85, 49.2, 28.6, { ry: .4 }); put("box_002", .75, 49.6, 27.6);
    put("b_coolbox", .9, 61.5, 24.6); put("tiki_torch", 1.9, 58, 24); put("tiki_torch", 1.9, 63, 28.5);
    ccsIslePut(group, ccsIsleSign("ค่ายนักสำรวจ", "พักเหนื่อยตรงนี้ได้", 1.7), 64.5, 27.8, { ry: Math.PI + .4 });
    // ป้ายบอกทางตามแยก
    ccsIslePut(group, ccsIsleSign("⬆ ดงมะพร้าว · ทุ่งดอกไม้", "➡ แอ่งน้ำ  ⬅ ขอนไม้", 2), 68.3, 21.4, { ry: Math.PI });
    ccsIslePut(group, ccsIsleSign("⬆ ทุ่งดอกไม้", "➡ สันเขาตะวันออก", 1.8), 77.2, 28, { ry: Math.PI + .3 });
    ccsIslePut(group, ccsIsleSign("⬅ ยอดเขา  ⬇ วิหารโบราณ", "➡ ทุ่งดอกไม้", 2.1), 2.4, 48, { ry: Math.PI / 2 });
    ccsIslePut(group, ccsIsleSign("⬅ ระเบียงน้ำตก", "⬇ ประภาคารเก่า", 1.9), -8, 30.5, { ry: 2.4 });
    ccsIslePut(group, ccsIsleSign("⬅ ซากเรืออับปาง", "จุดชมวิวยอดเขา 29 ม.", 1.9), -66, 50.5, { ry: 2 });
    // ทุ่งดอกไม้ฝั่งเหนือ: โต๊ะปิกนิก + ร่ม
    put("table_bench", 2, 63, 63, { ry: .6 }); put("b_umbrella", 2.6, 64.5, 64.2);
    ccsIslePut(group, ccsIsleSign("ทุ่งดอกไม้ฝั่งเหนือ", "", 1.6), 57, 57.5, { ry: Math.PI });
    // สันเขาตะวันออก: ต้นไม้ใหญ่ + กองหิน + ม้านั่ง
    tree("tree_r4", 9, 128, 43); ccsIsleCairn(group, 124, 37.5, stone); put("table_bench", 2, 121, 41, { ry: 2.6 });
    // จุดชมวิวยอดเขา
    const flag = ccsIsleFlag(group, -71, 46, 0xff5d5d); ccsIsleCairn(group, -68.5, 49.5, stone); put("table_bench", 2, -73.5, 50, { ry: 1.2 });
    // ระเบียงชมน้ำตกบนหน้าผา
    const deck = new R(new ee(4.2, .16, 3), wood); ccsIslePut(group, deck, -49, 1.2, { dy: .08, ry: .1 }); deck.receiveShadow = true;
    for (const [dx, ry] of [[-1.8, 0], [0, 0], [1.8, 0]]) put("fence_seg", 1.9, -49 + dx, -.3, { ry: Math.PI / 2 + ry, dy: .15 });
    put("table_bench", 1.9, -46.5, 2.8, { ry: Math.PI });
    ccsIslePut(group, ccsIsleSign("ระเบียงชมน้ำตก", "ระวังขอบผานะ", 1.7), -52.5, 3.6, { ry: Math.PI + .2 });
    // ซากวิหารโบราณรอบหลุมยุบ
    ccsIsleRuins(group, -12, 27, stone);
    ccsIslePut(group, ccsIsleSign("ซากวิหารโบราณ", "มีหีบล็อกอยู่ข้างใน…", 1.8), -6.4, 31.6, { ry: Math.PI + .9 });
    // ซากเรืออับปางแหลมตะวันตก
    ccsIsleWreck(group, -137, 15); put("barrel_001", .9, -131.5, 16.5, { ry: .3 }); put("log_001", 2.6, -127, 22, { ry: 1.1 });
    // ประภาคารเก่าแหลมใต้
    put("lighthouse", 9, 7.5, -41.5, { block: 2.2 });
    // ขอนไม้ลอยมาเกยหาด + เปลือกหอย
    put("log_003", 3.2, 36.5, 16.2, { ry: .4 }); put("log_001", 2.4, 40.5, 15.4, { ry: 2.1 }); put("k_shells", .8, 42, 17.6);
    // แอ่งน้ำขึ้นน้ำลง: หินล้อม + ดาวทะเล
    for (let k = 0; k < 9; k++) { const a = k / 9 * 6.28, lx = 108 + Math.cos(a) * 2.2, lz = 18 + Math.sin(a) * 1.6; const rk = new R(new Ps(.45 + iRand() * .35, 1), new bt({ color: 0xa9a08c })); rk.scale.y = .55; ccsIslePut(group, rk, lx, lz, { dy: .05 }); }
    const pool = new R(new re(1.8, 1.8, .05, 24), new X({ color: 0x3aa7b5, transparent: true, opacity: .75, roughness: .1 })); pool.scale.z = .75; ccsIslePut(group, pool, 108, 18, { dy: .06 });
    ccsIsleStar(group, 107.2, 18.4, 0xff7a3d); ccsIsleStar(group, 108.9, 17.6, 0xff5b8a); put("k_shells", .7, 106, 16.6);
    group.traverse(o => { if (o.isMesh && o.material && "fog" in o.material) o.material.fog = false; });
    group.userData.flag = flag;
    K.add(group);
    ccsIsleDecor = group;
  }

  function ccsIsleSceneryTick(dt) {
    if (!ccsIsleHM) return;
    if (!ccsIsleDecor) { if (j.started) ccsIsleBuildDecor(); return; }
    const p = Le[0]?.pos; if (!p) return;
    const d = Math.hypot(p.x - (ISLE.ox + 40), p.z - (ISLE.oz + 10));
    const near = d < 215 || !!ccsIsleBoat?.riding;
    ccsIsleDecor.visible = near;
    if (ccsIsleCanopyMesh) ccsIsleCanopyMesh.visible = !near;
    ccsIsleGrassTime.value += dt;
    const f = ccsIsleDecor.userData.flag; if (f) f.rotation.y = .3 * Math.sin(ccsIsleGrassTime.value * 1.3);
  }
