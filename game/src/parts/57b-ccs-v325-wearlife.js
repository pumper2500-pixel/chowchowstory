  // v325: ของสวมใส่ทุกชิ้น (หมวก ผ้าพันคอ ปลอกคอ หูกระต่าย รองเท้า แว่น ของประกอบชุด) ได้รายละเอียดตามเนื้อวัสดุ
  //   ผ้า/หนัง: รอยยับย่นเป็นริ้วตามธรรมชาติ ร่องยับมืดลง เส้นใยผ้า + ชายผ้า/ปลายหมวกพลิ้วตามจังหวะก้าว (กราฟิกสูง)
  //   ของแข็ง (โลหะ ป้ายชื่อ กระดิ่ง หัวเข็มขัด มงกุฎ แว่น): รอยขนแมวละเอียดบนผิว ความเงาไม่เรียบเท่ากันทั้งชิ้น
  //   ทำที่วัสดุ (onBeforeCompile ต่อจากของเดิม) → ใช้ได้กับโมเดลหมวก/รองเท้าทุกแบบ ไม่ต้องแก้ทีละชิ้น
  //   กราฟิกต่ำ (มือถือรุ่นเล็ก) ไม่เปลี่ยนอะไร · กราฟิกกลางมีรอยยับแต่ไม่ขยับ · ของรางวัลงานวัดไม่แตะ (ใส่หลังจากนี้)
  var ccsWL = { m: new Map(), id: new WeakMap(), n: 0, uT: { value: 0 }, va: new H(), vb: new H() };
  var ccsWLDecl = `
uniform float uWLs, uWLa, uWLph, uWLam;
varying vec3 vWLp;
float wlH3(vec3 p) { p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float wlN(vec3 x) {
  vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(wlH3(i), wlH3(i + vec3(1.0, 0.0, 0.0)), f.x), mix(wlH3(i + vec3(0.0, 1.0, 0.0)), wlH3(i + vec3(1.0, 1.0, 0.0)), f.x), f.y),
             mix(mix(wlH3(i + vec3(0.0, 0.0, 1.0)), wlH3(i + vec3(1.0, 0.0, 1.0)), f.x), mix(wlH3(i + vec3(0.0, 1.0, 1.0)), wlH3(i + vec3(1.0, 1.0, 1.0)), f.x), f.y), f.z);
}
float wlHt = 0.0, wlCr = 0.0;
`;
  // ผ้า: ริ้วยับสองทิศบิดตาม noise (ผ้าจริงไม่เป็นเส้นตรง) · ริ้วหลักขยับตามก้าวนิด ๆ · ร่องลึกมืดลง · เส้นใยละเอียด (จางเมื่อไกลกันกระพริบ)
  var ccsWLFab = `
{ vec3 q = vWLp * uWLs / 0.03;
  float k = min(uWLam * 2.2, 1.0);
  float n1 = wlN(q * 0.55), n2 = wlN(q * 1.3 + 7.0);
  float f1 = q.x * 0.9 + q.z * 0.7 + n1 * 2.4 + 0.25 * sin(uWLph * 2.0 + q.y * 0.6) * k;
  float f2 = (q.x - q.z) * 0.6 + q.y * 0.9 + n2 * 2.0;
  float t1 = abs(fract(f1) - 0.5) * 2.0, t2 = abs(fract(f2) - 0.5) * 2.0;
  float a1 = 1.0 - smoothstep(0.3, 1.0, fwidth(f1)), a2 = 1.0 - smoothstep(0.3, 1.0, fwidth(f2));
  wlHt = t1 * t1 * a1 * 0.65 + t2 * t2 * a2 * 0.35 * n1;
  wlCr = (pow(1.0 - t1, 6.0) * a1 + 0.6 * pow(1.0 - t2, 6.0) * a2 * n1) * uWLa;
  float wv = wlN(q * 9.0), aw = 1.0 - smoothstep(0.2, 0.8, fwidth(q.x * 9.0));
  diffuseColor.rgb *= (1.0 - 0.22 * wlCr) * (0.96 + 0.08 * wv * aw);
  wlHt += 0.06 * wv * aw; }
`;
  var ccsWLHard = `
{ vec3 q = vWLp * uWLs / 0.004;
  float sc = wlN(vec3(q.x * 0.15, q.y * 3.0, q.z * 0.15)), aw = 1.0 - smoothstep(0.2, 0.8, fwidth(q.y * 3.0));
  roughnessFactor = clamp(roughnessFactor + (0.12 * sc - 0.05) * aw + 0.05 * wlN(q * 0.08), 0.03, 1.0);
  wlHt = 0.15 * sc * aw; }
`;
  function ccsWLBump(amp) {
    return `
{ vec3 wp = -vViewPosition, dpx = dFdx(wp), dpy = dFdy(wp);
  float h = wlHt * ${amp} * uWLa;
  vec3 r1 = cross(dpy, normal), r2 = cross(normal, dpx); float det = dot(dpx, r1);
  vec3 g = sign(det) * (dFdx(h) * r1 + dFdy(h) * r2);
  normal = normalize(abs(det) * normal - g); }
`;
  }
  // ชายผ้า/ปลายหมวก (ส่วนที่ไกลจากกลางชิ้น) โบกเข้าออกตามจังหวะก้าว + ลมเบา ๆ ตอนยืน
  var ccsWLSway = `
{ float w = smoothstep(0.3, 1.0, length(position - uWLc) / uWLr);
  float k = min(uWLam * 2.2, 1.0), q = dot(position, vec3(3.1, 2.3, 1.7)) / uWLr;
  float s = sin(uWLph * 2.0 + q) * k + 0.4 * sin(uWLt * 1.7 + q * 1.3) * (1.0 - 0.6 * k);
  transformed += normalize(objectNormal) * (0.022 * uWLr * uWLa) * w * s; }
`;
  function ccsWLMat(m0, o, i, slot, baked, root, lo) {
    if (!m0?.isMeshStandardMaterial || m0.userData.ccsWL || m0.userData.noWL) return m0;
    if (m0.transparent && m0.opacity < 0.9) return m0;   // แก้วใส (หมวกนักบินอวกาศ) คงเดิม
    let hard = m0.metalness > 0.45 || m0.roughness < 0.3 || slot === "eyes",
      sway = !lo && !hard && !baked && (slot === "back" || slot === "face"),   // v339: หมวกไม่พลิ้ว/ไม่แกว่ง (นิ่ง)
      g = o.geometry,
      s = 1;
    if (!baked) {
      (o.getWorldScale(ccsWL.va), root.getWorldScale(ccsWL.vb));
      s = ccsWL.va.x / Math.max(ccsWL.vb.x, 1e-6);
    }
    s /= (i.M?.H ?? 1.15) / 1.15;
    let did = ccsWL.id.get(i.uni ?? i) ?? (ccsWL.id.set(i.uni ?? i, ++ccsWL.n), ccsWL.n),
      key = m0.uuid + "|" + g.uuid + "|" + did + "|" + s.toFixed(3) + (sway ? "s" : "") + (baked ? "b" : ""),
      c = ccsWL.m.get(key);
    if (c) return c;
    g.boundingSphere || g.computeBoundingSphere();
    let bs = g.boundingSphere,
      amp = slot === "feet" ? 0.55 : slot === "neck" ? 0.8 : slot === "face" ? 0.6 : 1,
      u = {
        uWLs: { value: s },
        uWLa: { value: amp },
        uWLph: i.uni?.uPhase ?? { value: 0 },
        uWLam: i.uni?.uAmp ?? { value: 0 },
        uWLt: ccsWL.uT,
        uWLc: { value: bs.center.clone() },
        uWLr: { value: Math.max(bs.radius, 1e-4) },
      },
      own = m0.onBeforeCompile;
    c = m0.clone();
    c.userData = Object.assign({}, m0.userData, { ccsWL: 1 });
    c.onBeforeCompile = (sh, r) => {
      own && own.call(m0, sh, r);
      for (let k in u) sh.uniforms[k] = u[k];
      sh.vertexShader = sh.vertexShader
        .replace("#include <common>", "#include <common>\nvarying vec3 vWLp;" + (sway ? "\nuniform vec3 uWLc; uniform float uWLr, uWLa, uWLph, uWLam, uWLt;" : ""))
        .replace("#include <begin_vertex>", "#include <begin_vertex>\nvWLp = position;" + (sway ? ccsWLSway : ""));
      sh.fragmentShader = sh.fragmentShader
        .replace("#include <common>", "#include <common>\n" + ccsWLDecl)
        .replace("#include <color_fragment>", "#include <color_fragment>\n" + (hard ? "" : ccsWLFab))
        .replace("#include <roughnessmap_fragment>", "#include <roughnessmap_fragment>\n" + (hard ? ccsWLHard : "roughnessFactor = clamp(roughnessFactor + 0.06 * (wlHt - 0.4), 0.04, 1.0);"))
        .replace("#include <normal_fragment_maps>", "#include <normal_fragment_maps>\n" + ccsWLBump(hard ? "0.0006" : "0.0045"));
    };
    let ok = m0.customProgramCacheKey?.bind(m0);
    c.customProgramCacheKey = () => "ccsWL" + (hard ? "h" : "f") + (sway ? "s" : "") + (own ? "o" : "") + (ok?.() ?? "");
    ccsWL.m.set(key, c);
    return c;
  }
  function ccsWearLife(i) {
    let t = i.slots;
    if (!t || (typeof si != "undefined" && si === "low")) return;
    let lo = ccs323Lo(),
      go = (root, slot) => {
        if (!root) return;
        let baked = slot === "neck" && i.chowF && !!root.userData.q0;
        root.updateWorldMatrix(!0, !0);
        root.traverse((o) => {
          if (!o.isMesh || !o.material || o.userData.noWL) return;
          o.material = Array.isArray(o.material) ? o.material.map((m) => ccsWLMat(m, o, i, slot, baked, root, lo)) : ccsWLMat(o.material, o, i, slot, baked, root, lo);
        });
      };
    for (let r in t) go(t[r], r);
    i.pawSlots?.forEach((p) => go(p, "feet"));
  }
