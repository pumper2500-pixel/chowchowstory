  // ===== v182: เอฟเฟกต์น้ำระดับละเอียด (GPU) =====
  //   หยดน้ำทุกเม็ดคำนวณตำแหน่งบนการ์ดจอจากสูตรโปรเจกไทล์ (ไม่มีลูปต่อเม็ดบน CPU)
  //   kind 0 = หยดน้ำยืดตามความเร็ว (motion blur) · 1 = ละอองฝอย · 2 = วงระลอกบนผิวน้ำ · 3 = ฟองขาวบนน้ำ · 4 = รอยเปียกบนพื้น
  var ccsW = null,
    ccsWT = 0,
    ccsWQ = [],
    ccsWHold = null;   // ดีบัก: ตรึงเวลาอนุภาคไว้ถ่ายภาพ
  function ccsWLvl() {
    return typeof si == "undefined" ? 1 : si === "high" ? 1 : si === "low" ? 0.4 : pa ? 0.55 : 0.8;
  }
  function ccsWInit() {
    if (ccsW) return ccsW;
    let N = pa ? 4096 : 8192,
      g = new zu(),
      q = new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]);
    (g.setAttribute("position", new Je(q, 3)), g.setIndex([0, 1, 2, 0, 2, 3]));
    let at = {};
    for (let k of ["iA", "iB", "iC", "iD"]) {
      let a = new eo(new Float32Array(N * 4), 4);
      (a.setUsage(35048), g.setAttribute(k, a), (at[k] = a));
    }
    for (let i = 0; i < N; i++) ((at.iA.array[i * 4 + 3] = -1e4), (at.iB.array[i * 4 + 3] = 0));
    g.instanceCount = N;
    let m = new Qt({
      transparent: !0,
      depthWrite: !1,
      uniforms: { uT: { value: 0 }, uNight: { value: 0 }, uSunD: { value: new me(0.55, 0.35) } },
      vertexShader: `uniform float uT; attribute vec4 iA, iB, iC, iD;
varying vec2 vUv; varying float vA, vK, vS, vSeed, vTh;
void main(){
  float t = uT - iA.w, life = iB.w;
  vK = iD.x; vSeed = iD.y; vUv = position.xy; vTh = 0.0;
  if (t < 0.0 || t > life || life <= 0.0) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); vA = 0.0; return; }
  float s = t / life; vS = s;
  vec3 v0 = iB.xyz; float sz = iC.x, k = iC.y, gs = iC.z;
  vec3 p, v;
  if (k > 0.001) { float e = exp(-k * t); p = iA.xyz + v0 * (1.0 - e) / k; v = v0 * e; }
  else { p = iA.xyz + v0 * t; v = v0; }
  p.y -= 4.905 * gs * t * t; v.y -= 9.81 * gs * t;
  float a = iD.z;
  if (vK < 0.5) {
    // หยดน้ำ: บิลบอร์ดยืดตามทิศความเร็วบนจอ (หัวกลมนำ หางเรียวตาม)
    vec4 c = modelViewMatrix * vec4(p, 1.0);
    vec3 vv = mat3(modelViewMatrix) * v;
    float sp = length(vv.xy);
    vec2 dv = vec2(0.0, 1.0);
    if (sp > 1e-4) dv = vv.xy / sp;
    float L = sz + sp * iD.w;
    vTh = clamp(sz / L, 0.0, 1.0);
    c.xy += dv * (position.y * L) + vec2(dv.y, -dv.x) * (position.x * sz);   // ตั้งฉากแบบไม่กลับด้านหน้า (กันโดน backface cull)
    vA = a * (1.0 - smoothstep(0.85, 1.0, s));
    gl_Position = projectionMatrix * c;
  } else if (vK < 1.5) {
    // ละอองฝอย: ก้อนนุ่ม ขยายตัว หมุนช้า ๆ
    float r = sz * (1.0 + iD.w * s);
    vec4 c = modelViewMatrix * vec4(p, 1.0);
    float an = vSeed * 6.2832 + t * (vSeed - 0.5) * 0.8;
    c.xy += mat2(cos(an), sin(an), -sin(an), cos(an)) * position.xy * r;
    vA = a * smoothstep(0.0, 0.15, s) * (1.0 - s) * (1.0 - s);
    gl_Position = projectionMatrix * c;
  } else {
    // แผ่นแบนบนผิว: วงระลอก / ฟอง / รอยเปียก
    float r = vK < 2.5 ? sz * (0.12 + iD.w * sqrt(s)) : sz * (1.0 + iD.w * s);
    float an = vSeed * 6.2832;
    vec2 o = mat2(cos(an), sin(an), -sin(an), cos(an)) * position.xy * r;
    vA = a * (vK < 2.5 ? (1.0 - s) * (1.0 - s) : vK < 3.5 ? smoothstep(0.0, 0.08, s) * (1.0 - s) : (1.0 - s * s));
    gl_Position = projectionMatrix * modelViewMatrix * vec4(iA.x + o.x, iA.y, iA.z + o.y, 1.0);
  }
}`,
      fragmentShader: `uniform float uNight; uniform vec2 uSunD;
varying vec2 vUv; varying float vA, vK, vS, vSeed, vTh;
float h1(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float n2(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(h1(i), h1(i + vec2(1, 0)), f.x), mix(h1(i + vec2(0, 1)), h1(i + vec2(1, 1)), f.x), f.y); }
void main(){
  if (vA < 0.003) discard;
  vec2 q = vUv; float a; vec3 col;
  vec3 hi = mix(vec3(1.0), vec3(0.62, 0.7, 0.85), uNight), body = mix(vec3(0.72, 0.86, 0.94), vec3(0.2, 0.27, 0.36), uNight);
  if (vK < 0.5) {
    // หัวหยด (ด้านหน้า +y) กลม · หางเรียวโปร่ง · ขอบหักเหแสงเข้ม ไฮไลต์จุดเล็กสะท้อนฟ้า
    float y = q.y, w = mix(0.55, 1.0, smoothstep(-1.0, 1.0 - vTh * 1.6, y));
    float hd = 1.0 - smoothstep(1.0 - vTh * 2.0, 1.0, y);
    float d = abs(q.x) / w;
    a = (1.0 - smoothstep(0.55, 1.0, d)) * hd * smoothstep(-1.0, -0.6, y);
    float rim = smoothstep(0.35, 0.9, d);
    float sp = exp(-dot(q - vec2(-0.25, 0.55), q - vec2(-0.25, 0.55)) * 9.0);
    col = mix(body, hi, clamp(0.85 + rim * 0.2 + sp, 0.0, 1.0));
    a *= (0.5 + 0.35 * rim + 0.5 * sp + 0.25 * smoothstep(0.0, 1.0, y)) * mix(0.05, 1.0, smoothstep(-1.0, 0.7, y));
  } else if (vK < 1.5) {
    float n = n2(q * 2.2 + vSeed * 17.0) * 0.6 + n2(q * 4.7 - vSeed * 9.0) * 0.4;
    a = exp(-dot(q, q) * 2.6) * (0.55 + 0.75 * n);
    col = mix(hi, body, 0.25) * mix(1.0, 0.22, uNight);   // v273: ละอองน้ำตอนกลางคืนไม่เรืองขาว
    a *= mix(1.0, 0.6, uNight);
  } else if (vK < 2.5) {
    // วงระลอก: สันคลื่นด้านรับแดดสว่าง ด้านหลังเงาน้ำเข้ม + วงในจาง ๆ
    float r = length(q) + (n2(q * 3.0 + vSeed * 7.0) - 0.5) * 0.06;
    float b1 = exp(-pow((r - 0.86) / 0.055, 2.0)), b2 = exp(-pow((r - 0.62) / 0.05, 2.0)) * 0.45 * (1.0 - vS);
    float lit = dot(normalize(q + 1e-4), uSunD);
    float sl = (b1 + b2) * (0.55 + 0.45 * lit);
    col = lit > -0.2 ? hi : vec3(0.05, 0.2, 0.26);
    a = abs(sl) * 0.55 * smoothstep(1.0, 0.92, r);
  } else if (vK < 3.5) {
    float r = length(q), n = n2(q * 3.2 + vSeed * 31.0) * 0.65 + n2(q * 7.0 + vSeed * 5.0) * 0.35;
    a = smoothstep(0.42, 0.72, n) * (1.0 - smoothstep(0.55, 1.0, r));
    col = hi;
  } else {
    float r = length(q), n = n2(q * 2.5 + vSeed * 13.0);
    a = (1.0 - smoothstep(0.45 + 0.3 * n, 1.0, r));
    col = vec3(0.05, 0.04, 0.03);
  }
  a *= vA;
  if (a < 0.004) discard;
  gl_FragColor = vec4(col, a);
}`,
    });
    let wm = new R(g, m);
    ((wm.frustumCulled = !1), (wm.renderOrder = 6), (wm.userData.noOcc = !0), (wm.userData.noChunk = !0), (wm.name = "ccsWaterFx"), K.add(wm));
    return (ccsW = { me: wm, g, at, N, k: 0, lo: 1e9, hi: -1, wrap: !1 });
  }
  // ปล่อยอนุภาค 1 ตัว (delay = หน่วงเวลาเกิด วินาที — ให้การ์ดจอซ่อนไว้จนถึงเวลา)
  function ccsWEmit(kind, x, y, z, vx, vy, vz, life, size, drag, grav, alpha, str, delay = 0) {
    let W = ccsW ?? ccsWInit(),
      i = W.k,
      o = i * 4,
      A = W.at;
    W.k = (i + 1) % W.N;
    W.k === 0 && (W.wrap = !0);
    ((A.iA.array[o] = x), (A.iA.array[o + 1] = y), (A.iA.array[o + 2] = z), (A.iA.array[o + 3] = ccsWT + delay));
    ((A.iB.array[o] = vx), (A.iB.array[o + 1] = vy), (A.iB.array[o + 2] = vz), (A.iB.array[o + 3] = life));
    ((A.iC.array[o] = size), (A.iC.array[o + 1] = drag), (A.iC.array[o + 2] = grav));
    ((A.iD.array[o] = kind), (A.iD.array[o + 1] = Math.random()), (A.iD.array[o + 2] = alpha), (A.iD.array[o + 3] = str));
    (i < W.lo && (W.lo = i), i > W.hi && (W.hi = i));
  }
  // เวลาที่หยดตกถึงระดับ fy (โปรเจกไทล์ล้วน)
  function ccsWHit(y, vy, fy, gs = 1) {
    let g = 9.81 * gs,
      d = vy * vy + 2 * g * (y - fy);
    return d < 0 ? 0.05 : (vy + Math.sqrt(d)) / g;
  }
  // ระดับผิวใต้จุดนี้: น้ำ (บ่อ/ทะเล) หรือพื้น
  function ccsWFloor(x, z, gy) {
    try {
      if (go(x, z) > 0.015) return { y: dE({ x, z }), w: 1 };
    } catch (e) {}
    return { y: gy, w: 0 };
  }
  // หยดน้ำ 1 เม็ดแบบสมบูรณ์: บินตามโปรเจกไทล์ ตกถึงผิวแล้วทิ้งวงระลอก/ฟอง (บนน้ำ) หรือรอยเปียก (บนพื้น)
  function ccsWDrop(x, y, z, vx, vy, vz, size, fy, water, delay = 0, alpha = 0.9, mark = 0.3, blur = 0.03) {
    let th = Math.min(3, ccsWHit(y, vy, fy));
    ccsWEmit(0, x, y, z, vx, vy, vz, th, size, 0, 1, alpha, blur, delay);
    if (Math.random() < mark) {
      let hx = x + vx * th,
        hz = z + vz * th;
      water
        ? Math.random() < 0.65
          ? ccsWEmit(2, hx, fy + 0.012, hz, 0, 0, 0, 0.9 + Math.random() * 0.5, 0.18 + size * 4, 0, 0, 0.8, 1, delay + th)
          : ccsWEmit(3, hx, fy + 0.014, hz, 0, 0, 0, 1.4 + Math.random(), 0.07 + size * 2.5, 0, 0, 0.55, 0.8, delay + th)
        : ccsWEmit(4, hx, fy + 0.018, hz, 0, 0, 0, 7 + Math.random() * 5, 0.035 + size * 1.6, 0, 0, 0.2, 0.25, delay + th);
    }
  }
  function ccsWTick(dt) {
    ccsWT += Math.min(0.1, dt);
    if (!ccsW) return;
    let W = ccsW,
      u = W.me.material.uniforms;
    u.uT.value = ccsWHold ?? ccsWT;
    typeof yE == "number" && (u.uNight.value = yE);
    for (let i = ccsWQ.length - 1; i >= 0; i--) if (ccsWQ[i].t <= ccsWT) { try { ccsRipDrop(ccsWQ[i].x, ccsWQ[i].z, ccsWQ[i].r, ccsWQ[i].a); } catch (e) {} ccsWQ.splice(i, 1); }
    if (W.hi < 0) return;
    for (let k in W.at) {
      let a = W.at[k];
      W.wrap ? a.addUpdateRange(0, W.N * 4) : a.addUpdateRange(W.lo * 4, (W.hi - W.lo + 1) * 4);
      a.needsUpdate = !0;
    }
    ((W.lo = 1e9), (W.hi = -1), (W.wrap = !1));
  }
  // ===== สะบัดตัว: น้ำกระจายออกตามแนวหมุนลำตัว (หมุนรอบแกนหัว-หาง) =====
  function ccsWShake(p, h, yaw = 0) {
    let L = ccsWLvl(),
      fx = Math.sin(yaw),
      fz = Math.cos(yaw),
      sx = fz,
      sz = -fx,
      gy = p.y,
      cy = p.y + h * 0.62,
      bl = h * 0.62,
      rr = h * 0.3,
      n = Math.round(320 * L);
    for (let i = 0; i < n; i++) {
      // คลื่นสะบัด: หัว → ตัว → หาง (ไล่เวลา) ตรงกับท่าสะบัด ~1.1 วิ
      let u = Math.random() * 2 - 1,
        dl = 0.08 + (0.5 - u * 0.5) * 0.35 + Math.random() * 0.55,
        th = Math.random() * Math.PI * 2,
        c = Math.cos(th),
        s = Math.sin(th);
      if (s < -0.55) continue; // ใต้ท้องสะบัดลงพื้นไม่ค่อยเห็น
      let ox = sx * c * rr,
        oz = sz * c * rr,
        oy = s * rr * 0.85,
        dir = Math.random() < 0.5 ? 1 : -1,
        sp = 2.2 + Math.random() * 3.2,
        tx = (-sx * s) * dir,
        tz = (-sz * s) * dir,
        ty = c * dir,
        rad = 0.55 + Math.random() * 0.6,
        x = p.x + fx * u * bl + ox,
        y = cy + oy,
        z = p.z + fz * u * bl + oz,
        vx = (tx + c * sx * rad) * sp + fx * (Math.random() - 0.5) * 0.8,
        vy = (ty * 0.8 + Math.max(0, s) * rad) * sp * 0.75 + 0.9,
        vz = (tz + c * sz * rad) * sp + fz * (Math.random() - 0.5) * 0.8,
        f = ccsWFloor(x + vx * 0.35, z + vz * 0.35, gy),
        big = Math.random() < 0.12;
      ccsWDrop(x, y, z, vx, vy, vz, big ? 0.03 + Math.random() * 0.02 : 0.011 + Math.random() * 0.016, f.y, f.w, dl, 0.85, f.w ? 0.25 : 0.32);
    }
    // ละอองฝอยรอบตัว
    for (let i = 0; i < 26 * L; i++) {
      let u = Math.random() * 2 - 1,
        th = Math.random() * Math.PI * 2;
      ccsWEmit(1, p.x + fx * u * bl + Math.cos(th) * rr * 1.2, cy + Math.random() * rr, p.z + fz * u * bl + Math.sin(th) * rr * 1.2, Math.cos(th) * 1.6, 0.5 + Math.random() * 0.6, Math.sin(th) * 1.6, 1 + Math.random() * 0.7, 0.12 + Math.random() * 0.12, 1.8, 0.03, 0.2, 2.4, 0.1 + Math.random() * 0.7);
    }
  }
  // ===== หยดน้ำย้อยจากขน/ท้องตอนตัวเปียก =====
  var ccsWDripA = 0;
  function ccsWDrip(dt, p, h, wet, yaw = 0, spd = 0) {
    if (wet < 0.12 || !p) return;
    ccsWDripA += dt * (4 + 20 * wet) * ccsWLvl();
    let fx = Math.sin(yaw),
      fz = Math.cos(yaw);
    for (; ccsWDripA > 1; ccsWDripA--) {
      let u = Math.random() * 2 - 1,
        sd = (Math.random() - 0.5) * h * 0.5,
        x = p.x + fx * u * h * 0.6 + fz * sd,
        z = p.z + fz * u * h * 0.6 - fx * sd,
        y = p.y + h * (0.22 + Math.random() * 0.2),
        f = ccsWFloor(x, z, p.y);
      ccsWDrop(x, y, z, fx * spd * 0.9, -0.2 - Math.random() * 0.3, fz * spd * 0.9, 0.009 + Math.random() * 0.01, f.y, f.w, 0, 0.75, f.w ? 0.5 : 0.45);
    }
  }
  // ===== น้ำกระเซ็นในบ่อ/ทะเล (เดินลุย กระโดดลง คลื่นซัด) =====
  function ccsWSplash(p, wy, e = 1) {
    let L = ccsWLvl(),
      v = Math.sqrt(2 * 9.81 * Math.max(0.12, 0.3 * e)),
      n = Math.round((40 + 95 * Math.min(1.8, e)) * L);
    // มงกุฎน้ำ (crown): ม่านหยดยกตัวเป็นวงรอบจุดกระแทก
    for (let i = 0; i < n; i++) {
      let a = Math.random() * Math.PI * 2,
        el = (48 + Math.random() * 34) * (Math.PI / 180),
        sp = v * (0.5 + Math.random() * 0.75),
        r0 = 0.12 + Math.random() * 0.22 * Math.min(1.5, e),
        x = p.x + Math.cos(a) * r0,
        z = p.z + Math.sin(a) * r0;
      ccsWDrop(x, wy + 0.03, z, Math.cos(a) * Math.cos(el) * sp, Math.sin(el) * sp, Math.sin(a) * Math.cos(el) * sp, 0.013 + Math.random() * 0.026 * Math.min(1.5, 0.6 + e), wy, 1, Math.random() * 0.06, 0.9, 0.3);
    }
    // เสาน้ำกลาง (Worthington jet) ตอนกระโดดลงแรง
    if (e > 0.8)
      for (let i = 0; i < 18 * e * L; i++)
        ccsWDrop(p.x + (Math.random() - 0.5) * 0.12, wy + 0.05, p.z + (Math.random() - 0.5) * 0.12, (Math.random() - 0.5) * 0.7, v * (1 + Math.random() * 0.45), (Math.random() - 0.5) * 0.7, 0.016 + Math.random() * 0.022, wy, 1, 0.12 + Math.random() * 0.1, 0.9, 0.25);
    // ละอองฟุ้ง
    for (let i = 0; i < (3 + 6 * e) * L; i++) {
      let a = Math.random() * Math.PI * 2;
      ccsWEmit(1, p.x + Math.cos(a) * 0.3, wy + 0.15 + Math.random() * 0.3 * e, p.z + Math.sin(a) * 0.3, Math.cos(a) * 1.2 * e, 0.6 + Math.random() * 0.8 * e, Math.sin(a) * 1.2 * e, 0.9 + Math.random() * 0.6, 0.14 + 0.12 * e, 2, 0.03, 0.16, 2.2, Math.random() * 0.08);
    }
    // หยดที่ตกกลับลงใกล้ตัว → ระลอกจริงบนผิวน้ำ (heightfield) ตามเวลาที่ตก
    for (let i = 0; i < 4; i++) {
      let a = Math.random() * Math.PI * 2,
        r = 0.5 + Math.random() * 0.6 * e;
      ccsWQ.length < 40 && ccsWQ.push({ t: ccsWT + 0.3 + Math.random() * 0.35, x: p.x + Math.cos(a) * r, z: p.z + Math.sin(a) * r, r: 0.09, a: 0.025 + 0.02 * e });
    }
    // วงระลอกซ้อน 3 วง + ฟองขาวแตกกระจาย
    for (let i = 0; i < 3; i++) ccsWEmit(2, p.x, wy + 0.012, p.z, 0, 0, 0, 1.3 + i * 0.35 + e * 0.4, 0.6 + e * 0.8 + i * 0.25, 0, 0, 0.9 - i * 0.2, 1, i * 0.14);
    for (let i = 0; i < (4 + 6 * e) * L; i++) {
      let a = Math.random() * Math.PI * 2,
        r = Math.random() * 0.45 * (0.6 + e);
      ccsWEmit(3, p.x + Math.cos(a) * r, wy + 0.014, p.z + Math.sin(a) * r, 0, 0, 0, 1.6 + Math.random() * 1.4, 0.14 + Math.random() * 0.2 * e, 0, 0, 0.7, 1.2, Math.random() * 0.1);
    }
  }
  // ===== น้ำพุ: สายน้ำโปร่งใสไหลต่อเนื่อง (streakline ของหยดที่พุ่งออกจริงตามเวลา) =====
  //   ทุกจุดบนสายน้ำ = น้ำที่พุ่งออกเมื่อ tt วินาทีก่อน ด้วยแรงพุ่ง ณ ตอนนั้น → สายน้ำโค้งพลิ้วตรงกับหยดน้ำ GPU ทุกเม็ด
  var ccsFtnTube = null;
  function ccsFtnTubeT(grp, E, T, B, fy) {
    let tb = ccsFtnTube;
    if (!tb || tb.grp !== grp || tb.n !== E.length || tb.fy !== fy) {
      tb && (tb.mesh.parent?.remove(tb.mesh), tb.mesh.geometry.dispose());
      let SG = 44,
        RG = 9,
        pos = [],
        idx = [];
      for (let i = 0; i <= SG; i++) for (let k = 0; k <= RG; k++) pos.push(k / RG, 0, i / SG);
      for (let i = 0; i < SG; i++)
        for (let k = 0; k < RG; k++) {
          let a = i * (RG + 1) + k,
            b = a + RG + 1;
          idx.push(a, b, a + 1, a + 1, b, b + 1);
        }
      let g = new zu();
      (g.setAttribute("position", new Je(new Float32Array(pos), 3)), g.setIndex(idx));
      // หัวพ่นที่ซ้อนตำแหน่งเดียวกัน (เสากลาง 6 หัว) → สายน้ำเดียว ไม่ให้ทึบเป็นเสาขาว
      let seen = new Set(),
        U = E.filter((W) => {
          let k = [W.x, W.y, W.z].map((v) => v.toFixed(2)).join();
          return seen.has(k) ? !1 : (seen.add(k), !0);
        }),
        jA = new Float32Array(U.length * 4),
        jB = new Float32Array(U.length * 4);
      U.forEach((W, i) => {
        jA.set([W.x, W.y, W.z, W.ph ?? 0], i * 4);
        jB.set([W.ring ? 1 : 0, W.hm ?? 1, W.inw ?? 0.12, fy], i * 4);
      });
      (g.setAttribute("jA", new eo(jA, 4)), g.setAttribute("jB", new eo(jB, 4)), (g.instanceCount = U.length));
      let m = new Qt({
        transparent: !0,
        depthWrite: !1,
        uniforms: { uT: { value: 0 }, uB: { value: 1 }, uNight: { value: 0 }, uR: { value: 1 } },
        vertexShader: `uniform float uT, uB, uR; attribute vec4 jA, jB;
varying float vS, vF, vR; varying vec3 vN, vV; varying vec2 vQ;
float jQ(float t){ float Q = jB.x > 0.5 ? 0.9 + 0.7*max(0.0, sin(t*1.1 + jA.w)) + 0.15*sin(t*3.1 + jA.w)
  : 2.4 + 1.6*sin(t*0.7)*sin(t*0.23 + 1.0) + 0.5*sin(t*2.2); return Q * jB.y * uB; }
vec3 jP(float tt){ float vy = sqrt(2.0*9.8*max(0.3, jQ(uT - tt)))*0.97; vec2 vh = jB.x > 0.5 ? -jA.xz*jB.z : vec2(0.0);
  return vec3(jA.x + vh.x*tt, jA.y + vy*tt - 4.9*tt*tt, jA.z + vh.y*tt); }
void main(){
  float vy0 = sqrt(2.0*9.8*max(0.3, jQ(uT)))*0.97;
  float Tf = (vy0 + sqrt(vy0*vy0 + 2.0*9.8*max(0.0, jA.y - jB.w))) / 9.8;
  float s = position.z, tt = s * Tf * 1.08;
  vec3 c = jP(tt), c2 = jP(tt + 0.012);
  vec3 T = normalize(c2 - c + vec3(0.0, 1e-5, 0.0));
  vec3 up = abs(T.y) > 0.9 ? vec3(1.0, 0.0, 0.0) : vec3(0.0, 1.0, 0.0);
  vec3 B1 = normalize(cross(T, up)), B2 = cross(T, B1);
  float an = position.x * 6.2832;
  vec3 N = B1*cos(an) + B2*sin(an);
  float r = uR * (jB.x > 0.5 ? 0.022 : 0.04) * (1.0 + 1.9*s) * (0.9 + 0.2*sin(an*3.0 + (uT - tt)*23.0));
  vec4 wp = modelMatrix * vec4(c + N*r, 1.0);
  vN = normalize(mat3(modelMatrix) * N); vV = cameraPosition - wp.xyz;
  vS = s; vR = jB.x; vF = c.y > jB.w + 0.02 ? 1.0 : 0.0; vQ = vec2(position.x, (uT - tt));
  gl_Position = projectionMatrix * viewMatrix * wp;
}`,
        fragmentShader: `uniform float uT, uNight; varying float vS, vF, vR; varying vec3 vN, vV; varying vec2 vQ;
float h1(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float n2(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0 - 2.0*f);
  return mix(mix(h1(i), h1(i + vec2(1, 0)), f.x), mix(h1(i + vec2(0, 1)), h1(i + vec2(1, 1)), f.x), f.y); }
void main(){
  if (vF < 0.5) discard;
  // สายน้ำแตกเป็นสาย ๆ ตอนตก (ปลายสาย) · ลายน้ำไหลไปพร้อมเนื้อน้ำ
  float flow = n2(vec2(vQ.x*7.0, vQ.y*26.0)), fl2 = n2(vec2(vQ.x*13.0 + 3.0, vQ.y*61.0));
  float brk = smoothstep(0.28, 0.95, vS);
  if (flow*0.75 + fl2*0.25 < brk*0.85) discard;
  float fr = pow(1.0 - abs(dot(normalize(vN), normalize(vV))), 2.2);
  float st = smoothstep(0.62, 0.9, fl2) + smoothstep(0.7, 0.95, flow)*0.6;
  vec3 hi = mix(vec3(1.0), vec3(0.6, 0.68, 0.84), uNight), body = mix(vec3(0.7, 0.85, 0.93), vec3(0.18, 0.25, 0.34), uNight);
  vec3 col = mix(body, hi, clamp(0.6 + fr*0.6 + st*0.5, 0.0, 1.0));
  float a = (0.16 + 0.55*fr + 0.32*st) * (1.0 - smoothstep(0.7, 1.0, vS)) * smoothstep(0.0, 0.04, vS) * mix(0.55, 1.0, vR);
  gl_FragColor = vec4(col, a);
}`,
      });
      let me2 = new R(g, m);
      ((me2.frustumCulled = !1), (me2.renderOrder = 5), (me2.userData.noOcc = !0), (me2.userData.noChunk = !0), (me2.name = "ccsFtnStreams"), grp.add(me2));
      tb = ccsFtnTube = { grp, n: E.length, fy, mesh: me2 };
    }
    let u = tb.mesh.material.uniforms;
    ((u.uT.value = T), (u.uB.value = B), typeof yE == "number" && (u.uNight.value = yE));
  }
  // ===== v183: ผิวน้ำในอ่างน้ำพุ (แทนลายสแกนภาพถ่ายที่มีรอยต่อหยัก/แผ่นสีฟ้าแบน) =====
  //   หาขอบในของขอบอ่างจากเรขาคณิตของโมเดลเอง (มุมละ 2°) แล้วปูผิวน้ำเรียบเต็มอ่าง ใต้ขอบหินพอดี
  var ccsFtnWaterM = null;
  function ccsFtnWater(model, cx, cz, wy, rimY) {
    try {
      ccsFtnWaterM && (ccsFtnWaterM.parent?.remove(ccsFtnWaterM), ccsFtnWaterM.geometry.dispose());
      model.updateWorldMatrix(!0, !0);   // รวม transform ของกลุ่มแม่ด้วย (ตอนโหลดยังไม่เคย render)
      let NB = 180,
        rin = new Float32Array(NB).fill(99),
        a = new H(),
        b = new H(),
        c = new H();
      model.traverse((m) => {
        if (!m.isMesh || !m.geometry?.attributes?.position) return;
        let P = m.geometry.attributes.position;
        // ใช้จุดยอด (ไม่ใช่สามเหลี่ยม) — ขอบในของขอบอ่าง = จุดแรกนอกร่องน้ำที่สูงกว่าระดับน้ำ
        for (let i = 0; i < P.count; i++) {
          a.fromBufferAttribute(P, i).applyMatrix4(m.matrixWorld);
          if (a.y < rimY) continue;
          let dx = a.x - cx,
            dz = a.z - cz,
            r = Math.hypot(dx, dz);
          if (r < 2.85 || r > 5) continue; // ข้ามอ่างกลางยกสูง และของไกล
          let k = Math.floor(((Math.atan2(dz, dx) + Math.PI) / (Math.PI * 2)) * NB) % NB;
          r < rin[k] && (rin[k] = r);
        }
      });
      // เติมช่องที่ไม่มีข้อมูล + เกลี่ยให้โค้งนุ่ม
      for (let k = 0; k < NB; k++) if (rin[k] > 90) rin[k] = rin[(k + NB - 1) % NB] < 90 ? rin[(k + NB - 1) % NB] : 3.4;
      let sm = new Float32Array(NB);
      for (let k = 0; k < NB; k++) {
        let m = 99;
        for (let o = -2; o <= 2; o++) m = Math.min(m, rin[(k + o + NB) % NB]);
        sm[k] = m;
      }
      let pos = [0, 0, 0],
        idx = [];
      for (let k = 0; k < NB; k++) {
        let an = ((k + 0.5) / NB) * Math.PI * 2 - Math.PI,
          r = sm[k] + 0.06; // ซ่อนขอบไว้ใต้ผนังขอบอ่าง
        pos.push(Math.cos(an) * r, 0, Math.sin(an) * r);
        idx.push(0, 1 + k, 1 + ((k + 1) % NB));
      }
      let g = new qe();
      (g.setAttribute("position", new Je(new Float32Array(pos), 3)), g.setIndex(idx), g.computeBoundingSphere());
      let u = Y7();
      rM.push(u);
      let mat = new Qt({
        transparent: !0,
        depthWrite: !1,
        side: Ke,
        uniforms: u,
        vertexShader: `varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
        fragmentShader: `uniform float uT, uNight; uniform vec3 uSun, uSky, uFog, uCam; varying vec3 vW;
float h1(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float n2(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0 - 2.0*f);
  return mix(mix(h1(i), h1(i + vec2(1, 0)), f.x), mix(h1(i + vec2(0, 1)), h1(i + vec2(1, 1)), f.x), f.y); }
float hgt(vec2 p){
  // ระลอกเล็กจากน้ำที่ตกลงอ่างตลอดเวลา: คลื่นสั้นหลายทิศ + noise ไหลช้า ๆ
  float h = sin(dot(p, vec2(7.1, 3.3)) + uT*3.1)*0.25 + sin(dot(p, vec2(-4.2, 8.4)) - uT*2.6)*0.22 + sin(dot(p, vec2(9.7, -6.1)) + uT*3.9)*0.12;
  h += (n2(p*3.0 + vec2(uT*0.6, -uT*0.4)) + n2(p*6.5 - vec2(uT*0.9, uT*0.7))*0.5)*0.7;
  return h;
}
void main(){
  vec2 p = vW.xz;
  float e = 0.03, h0 = hgt(p);
  vec3 N = normalize(vec3(-(hgt(p + vec2(e, 0.0)) - h0) / e * 0.035, 1.0, -(hgt(p + vec2(0.0, e)) - h0) / e * 0.035));
  vec3 V = normalize(uCam - vW), L = normalize(uSun);
  float fr = 0.03 + 0.97 * pow(1.0 - max(dot(N, V), 0.0), 5.0);
  vec3 R = reflect(-V, N);
  vec3 sky = mix(uFog, uSky, clamp(R.y * 1.4, 0.0, 1.0));
  // สีน้ำใสในอ่างหิน: ฟ้าอมเขียวใส + ลาย caustic แสงหักเหที่พื้นอ่าง
  vec2 q = p * 2.2;
  float ca = pow(1.0 - abs(n2(q*1.6 + vec2(uT*0.35, uT*0.2)) - n2(q*2.1 - vec2(uT*0.3, -uT*0.25))), 9.0);
  vec3 deep = vec3(0.09, 0.42, 0.5), shal = vec3(0.32, 0.72, 0.74);
  vec3 base = mix(deep, shal, 0.35 + 0.3 * n2(p*0.8)) + ca * vec3(0.16, 0.2, 0.18) * (1.0 - uNight*0.8);
  vec3 col = mix(base, sky, fr * 0.85);
  float sp = pow(max(dot(R, L), 0.0), 180.0) * 3.0 * (1.0 - uNight) + pow(max(dot(R, L), 0.0), 18.0) * 0.12 * (1.0 - uNight);
  col += vec3(1.0, 0.97, 0.9) * sp;
  col *= mix(1.0, 0.32, uNight);
  gl_FragColor = vec4(col, 0.9);
}`,
      });
      let m = new R(g, mat);
      (m.position.set(cx, wy, cz), (m.renderOrder = 2), (m.userData.noOcc = !0), (m.name = "ccsFtnWater"), K.add(m));
      ccsFtnWaterM = m;
      // หินอ่างจากภาพสแกน: รอยต่อ texture (สีฟ้าพื้นหลัง atlas / เส้นน้ำตาลหยัก) → กลืนเป็นเนื้อหินครีมเรียบ
      // สายน้ำแข็ง ๆ ที่ติดมากับโมเดล (ชิ้นไม่มี texture: โค้งสีเทา/หนามโผล่จากน้ำ) → ซ่อน ใช้สายน้ำ/หยดน้ำจริงของเกมแทน
      model.traverse((o) => o.isMesh && !o.material?.map && ((o.visible = !1), (o.userData.ccsFtnJet = 1)));
      model.traverse((o) => {
        if (!o.isMesh || !o.material?.map || o.material.userData.ccsFtnFix) return;
        let mt = o.material;
        mt.userData.ccsFtnFix = 1;
        mt.onBeforeCompile = (sh) => {
          sh.uniforms.uFtnC = { value: new me(cx, cz) };
          sh.uniforms.uFtnY = { value: wy };
          sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vFtnW;").replace("#include <worldpos_vertex>", "#include <worldpos_vertex>\nvFtnW = (modelMatrix * vec4(transformed, 1.0)).xyz;");
          sh.fragmentShader = sh.fragmentShader
            .replace("#include <common>", "#include <common>\nvarying vec3 vFtnW; uniform vec2 uFtnC; uniform float uFtnY;\nfloat ftnH(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }\nfloat ftnN(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f); return mix(mix(ftnH(i), ftnH(i+vec2(1,0)), f.x), mix(ftnH(i+vec2(0,1)), ftnH(i+vec2(1,1)), f.x), f.y); }")
            .replace(
              "#include <map_fragment>",
              `#include <map_fragment>
  {
    float rr = length(vFtnW.xz - uFtnC);
    if (rr > 1.25 && rr < 5.0 && vFtnW.y > uFtnY - 0.02) {
      vec3 st = vec3(0.8, 0.72, 0.6) * (0.9 + 0.2 * ftnN(vFtnW.xz * 6.0) + 0.06 * ftnN(vFtnW.xz * 23.0 + vFtnW.y * 9.0));
      float blu = smoothstep(-0.02, 0.1, diffuseColor.b - diffuseColor.r);
      float lum = dot(diffuseColor.rgb, vec3(0.3, 0.59, 0.11));
      float drk = smoothstep(0.4, 0.22, lum);
      diffuseColor.rgb = mix(diffuseColor.rgb, st, max(blu, drk * 0.8));
    }
  }`,
            );
        };
        mt.customProgramCacheKey = () => "ccsFtnFix";
        mt.needsUpdate = !0;
      });
    } catch (e) {
      console.warn("ccsFtnWater", e);
    }
  }
