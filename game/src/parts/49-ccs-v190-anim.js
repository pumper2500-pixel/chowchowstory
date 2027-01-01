  // ===== v190: ท่าทางใหม่ตามสเปก Animation =====
  // บิดขี้เกียจ · นอนหงาย · ขอมือ · กิน · ดื่ม · เห่า · หอน · กระโดด/ลงพื้น · ขุด · ว่ายน้ำ · เลียตัว
  // + ลิ้นม่วงดำแยกชิ้น (หอบหลังวิ่ง · เลียปาก · เลียน้ำ) · หันมองกล้องตอนยืนว่าง · ยกขาหน้าตามข้อไหล่/ข้อมือ
  var CCS_LICK = [1.45, -5, 0.6, 0.25, 0.148],   // v191: เลียจมูก [ยาวสุด, งอขึ้น, ส่าย, อ้าปาก, จุดเริ่มงอ×L]
    ccsAnimV = null,
    ccsTgM = null;
  // v394: หน้าแก้มอูม (G–J) ลิ้นยื่นพ้นริมฝีปากบนก่อนแล้วค่อยงอขึ้นเลียจมูก (เดิมงอขึ้นตรงแนวจมูก ซึ่งยังอยู่ในเนื้อแก้มย้อย ลิ้นจึงทะลุแก้ม)
  var CCS_LICK_F = [1.5, .155];
  function ccsLickZ(i) { return (i.uni?.uChowFold?.value ?? 0) > .5 ? CCS_LICK_F[1] : CCS_LICK[4]; }
  function ccsAV() {
    return ccsAnimV ?? (ccsAnimV = { a: new Oe(), b: new Oe(), m: new Oe(), v: new H(), w: new H(), q: new H() });
  }
  // รองเท้า/ของที่เท้าหน้า ยกตามขาเหมือนใน shader (หมุนข้อมือ แล้วหมุนข้อไหล่ + กางออกข้าง)
  function ccsPawLiftM(i, m, lp) {
    let n = i.uni,
      s = i.M,
      pl = n?.uPawLift?.value;
    if (!m.front) {   // v191: ขาหลังยกฉี่ (เหมือนใน shader)
      let hl = n?.uHindLift?.value,
        sd = m.x > 0 ? 1 : -1,
        lf = hl ? (sd > 0 ? hl.y : hl.x) : 0;
      if (lf < 0.001 || (n.uFlop?.value ?? 0) > 0.01) return;
      let V = ccsAV(),
        la = i.chowF ? n.uLegA?.value?.[sd > 0 ? 3 : 2] : null,
        sx = la ? la.z : sd * 0.09 * s.H,
        sz = la ? la.w : s.zB,
        y0 = s.hip * 0.9;
      if (i.chowF && la) {
        const around=(p,angle,axis)=>lp.premultiply(V.a.makeTranslation(p.x,p.y,p.z).multiply(axis==="x"?V.b.makeRotationX(angle):V.b.makeRotationZ(angle)).multiply(V.m.makeTranslation(-p.x,-p.y,-p.z)));
        const pivot=(mix,y,zoff)=>{
          V.v.set(la.x+(la.z-la.x)*mix,y,la.y+(la.w-la.y)*mix+zoff);
          const f=(n.uFootOn?.value??0)*(1-Math.max(0,Math.min(1,(y-s.hip*.1)/(s.hip*.95))));
          V.w.copy(V.v).applyMatrix4(n.uFootM.value); return V.v.lerp(V.w,f);
        };
        around(pivot(.25,s.hip*.24,0),.36*lf,"x");
        around(V.v,-.53*lf*sd,"z");
        around(pivot(.78,s.hip*.55,.035*s.H),-.72*lf,"x");
        V.v.set(sx,y0,sz); around(V.v,.98*lf*sd,"z"); around(V.v,-.18*lf,"x");
      } else {
        V.a.makeTranslation(sx, y0, sz).multiply(V.b.makeRotationX(-0.3 * lf)).multiply(V.m.makeRotationZ(1.15 * lf * sd));
        lp.premultiply(V.a.multiply(V.m.makeTranslation(-sx, -y0, -sz)));
      }
      return;
    }
    if (i.chowF && Math.abs(n.uGreeting?.value??0)>.0001 && m.x*n.uGreeting.value>0 && n.uFlop.value<.01) {lp.copy(n.uArmBones.value[2]);return;}
    if (!pl || (n.uFlop?.value ?? 0) > 0.01) return;
    let sd = m.x > 0 ? 1 : -1,
      lf = sd > 0 ? pl.y : pl.x;
    if (lf < 0.001) return;
    let V = ccsAV(),
      la = i.chowF ? n.uLegA?.value?.[sd > 0 ? 1 : 0] : null,
      wx = la ? la.x : sd * 0.09 * s.H,
      wz = la ? la.y : s.zF,
      sx = la ? la.z : wx,
      sz = la ? la.w : s.zF,
      f = (n.uFootOn?.value ?? 0) * 0.874;
    V.v.set(wx, s.hip * 0.22, wz);
    n.uFootM && V.w.copy(V.v).applyMatrix4(n.uFootM.value);
    (V.v.lerp(V.w, f), (V.v.z += (n.uPawF?.value ?? 0) * f));
    let P = V.v;
    lp.premultiply(V.a.makeTranslation(P.x, P.y, P.z).multiply(V.b.makeRotationX(pl.z * lf)).multiply(V.m.makeTranslation(-P.x, -P.y, -P.z)));
    let ex = wx + (sx - wx) * 0.79,
      ez = wz + (sz - wz) * 0.79,
      fe = (n.uFootOn?.value ?? 0) * 0.58;
    V.w.set(ex, s.hip * 0.5, ez);
    V.q.copy(V.w);
    n.uFootM && V.q.applyMatrix4(n.uFootM.value);
    (V.w.lerp(V.q, fe), (V.w.z += (n.uPawF?.value ?? 0) * fe));
    let E2 = V.w;
    lp.premultiply(V.a.makeTranslation(E2.x, E2.y, E2.z).multiply(V.b.makeRotationX(-0.85 * lf)).multiply(V.m.makeTranslation(-E2.x, -E2.y, -E2.z)));
    let y0 = s.hip * 0.95;
    V.a.makeTranslation(sx, y0, sz).multiply(V.b.makeRotationZ(pl.w * lf * sd)).multiply(V.m.makeRotationX(-0.45 * lf));
    lp.premultiply(V.a.multiply(V.m.makeTranslation(-sx, -y0, -sz)));
  }
  // สั่งท่าชั่วคราวให้น้อง (กิน/ดื่ม/ขุด) แล้วกลับท่าปกติเอง · p2 = ท่าถัดไป
  function ccsActPose(p, d, p2, d2) {
    let r = Le[0]?.rig;
    if (!r) return;
    if(poseGroup345(p)===1&&!autoAllowed345(p))p="happy";
    (Io(r, p), (r.ccsNext = p2 ? [p2, d2, p] : null));
    let o = B6.get(r);
    if(!o)B6.set(r,o={next:idleDelay345()});
    o && ((o.it = 0), (o.end = d), (o.auto377 = 0));
  }
  // v191: คาบของ (กระดูก) — ชิ้นกระดูกงับไว้ในปาก ขยับตามหัว/ขากรรไกร แล้ววางลงพื้นเมื่อครบเวลา
  var ccsBoneMat = null;
  function ccsBoneParts(cb) {
    ccsBoneMat ?? (ccsBoneMat = new X({ color: 15985368, roughness: 0.75 }));
    let c = new re(0.022, 0.022, 0.2, 10, 1);
    (c.rotateZ(Math.PI / 2), cb(c));
    for (let sx of [-1, 1]) for (let sz of [-1, 1]) { let b = new we(0.026, 10, 8); (b.translate(sx * 0.105, 0, sz * 0.018), cb(b)); }
  }
  function ccsCarry(dur = 4) {
    let r = Le[0]?.rig,
      pm = r?.poseMesh;
    if (!r?.chowF || !pm?.material?.onBeforeCompile || typeof ccsAccMat != "function" || ccsHold) return;
    ccsCarryDrop(r, !0);
    let src = new J();
    ccsBoneParts((geo) => src.add(new R(geo, ccsBoneMat)));
    let g = ccsBakeMouth(r, src, 0.27);
    ((r.ccsCarryM = g), (r.ccsCarryT = dur));
  }
  function ccsCarryDrop(r, quiet) {
    let g = r.ccsCarryM;
    if (!g) return;
    (g.parent?.remove(g), g.traverse((o) => o.isMesh && o.geometry.dispose()), (r.ccsCarryM = null));
    if (quiet) return;
    let d = Le[0],
      w = new J();
    ccsBoneParts((geo) => w.add(new R(geo, ccsBoneMat)));
    let yaw = r.yaw ?? 0;
    (w.scale.setScalar(r.root.scale.x || 0.8), w.position.set(d.pos.x + Math.sin(yaw) * 0.55, r.root.position.y + 0.32, d.pos.z + Math.cos(yaw) * 0.55), (w.rotation.y = yaw), K.add(w));
    ccsDropped.push({ g: w, vy: 0, t: 3, y0: r.root.position.y + 0.03 });
  }
  var ccsDropped = [];
  function ccsCarryTick(r, e) {
    if (r.ccsCarryM && (r.ccsCarryT -= e) < 0) {
      (r.ccsCarryT = 9), ccsActPose("drop", 0.9);
      setTimeout(() => ccsCarryDrop(r), 420);
    }
    for (let k = ccsDropped.length - 1; k >= 0; k--) {
      let o = ccsDropped[k];
      ((o.vy -= 9.8 * e), (o.g.position.y = Math.max(o.y0, o.g.position.y + o.vy * e)), (o.t -= e));
      o.t < 0.6 && o.g.scale.multiplyScalar(Math.max(0.6, 1 - e * 3));
      o.t < 0 && (K.remove(o.g), ccsDropped.splice(k, 1));
    }
  }
  // ลิ้นม่วงดำแยกชิ้น — สร้างในพิกัดโมเดลดิบที่ปาก แล้วให้ shader ตัวน้องดัดตาม (ฟูหัว หันหัว อ้าปาก) เหมือนเครื่องประดับ
  // v376: ผิวลิ้นจริง — ปุ่มลิ้นละเอียด ร่องกลาง ด่างน้ำเงินเทา–ม่วงอมชมพูแบบเชาเชา ชุ่มน้ำลาย (ของเดิมสีม่วงเรียบสีเดียว)
  let ccsTgTx = null;
  function ccsTgTex() {
    if (ccsTgTx) return ccsTgTx;
    const N = 256, D = new Uint8Array(N * N * 4), rn = (x, y, k) => { let q = Math.sin(x * 127.1 + y * 311.7 + k * 74.7) * 43758.5453; return q - Math.floor(q); },
      cell = (n, k, rad) => { const P = []; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) P.push([x + .15 + .7 * rn(x, y, k), y + .15 + .7 * rn(x, y, k + 9), .6 + .4 * rn(x, y, k + 5)]); return (u, v) => { let X = u * n, Y = v * n, cx = Math.floor(X), cy = Math.floor(Y), b = 0; for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { let gx = cx + i, gy = cy + j, q = P[((gy % n + n) % n) * n + (gx % n + n) % n], dx = X - q[0] - (gx - (gx % n + n) % n), dy = Y - q[1] - (gy - (gy % n + n) % n), d = 1 - (dx * dx + dy * dy) / (rad * rad * q[2]); d > b && (b = d); } return Math.sqrt(b); }; },
      val = (n, k) => (u, v) => { let X = u * n, Y = v * n, a = Math.floor(X), b = Math.floor(Y), s = X - a, t = Y - b; s = s * s * (3 - 2 * s); t = t * t * (3 - 2 * t); let g = (i, j) => rn((a + i) % n, (b + j) % n, k); return (g(0, 0) * (1 - s) + g(1, 0) * s) * (1 - t) + (g(0, 1) * (1 - s) + g(1, 1) * s) * t; },
      fil = cell(22, 1, .72), fun = cell(5, 2, .20), v1 = val(4, 3), v2 = val(9, 4), v3 = val(21, 6), w1 = val(3, 7), w2 = val(7, 8);
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { let u = x / N, v = y / N, o = (y * N + x) * 4; D[o] = 255 * fil(u, v); D[o + 1] = 255 * (v1(u, v) * .55 + v2(u, v) * .30 + v3(u, v) * .15); D[o + 2] = 255 * fun(u, v); D[o + 3] = 255 * (w1(u, v) * .65 + w2(u, v) * .35); }
    const t = new Hs(D, N, N); t.wrapS = t.wrapT = gn; t.magFilter = 1006; t.minFilter = 1008; t.generateMipmaps = !0; t.anisotropy = 8; t.needsUpdate = !0;
    return (ccsTgTx = t);
  }
  function ccsTgMat() {
    const m = new Kn({ color: 0xffffff, roughness: .46, metalness: 0, side: 2, clearcoat: .22, clearcoatRoughness: .34, envMapIntensity: .6, specularIntensity: .6 });
    m.onBeforeCompile = (sh) => {
      sh.uniforms.uTgT = { value: ccsTgTex() };
      sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nattribute vec4 aTg; varying vec4 vTg;").replace("#include <uv_vertex>", "#include <uv_vertex>\nvTg = aTg;");
      sh.fragmentShader = sh.fragmentShader.replace("#include <common>", "#include <common>\nuniform sampler2D uTgT; varying vec4 vTg; float tgH, tgTop, tgWet;")
        .replace("#include <color_fragment>", `#include <color_fragment>
        { // vTg: ข้าง (หดตามปลาย), ยาว 0–1, มุมรอบหน้าตัด, บน/ล่าง
          vec2 p = vec2(vTg.x, vTg.y * 4.6); float e = abs(vTg.z), f = vTg.y;
          vec4 A = texture2D(uTgT, p * 1.05), B = texture2D(uTgT, p.yx * 2.3 + .37), M = texture2D(uTgT, p * .115 + .21), M2 = texture2D(uTgT, p.yx * .16 + .63);
          tgTop = smoothstep(-.10, .30, vTg.w);
          float mid = exp(-pow(vTg.x * 11., 2.)) * smoothstep(1., .82, f), pap = A.r * .55 + B.r * .45, fung = A.b * smoothstep(.12, .3, abs(vTg.x)) * smoothstep(.40, .62, M2.g + .25 * (B.g - .5)) * .8;
          vec3 c = mix(vec3(.092, .086, .140), vec3(.215, .142, .190), smoothstep(.28, .74, M.g) * .72);
          c = mix(c, vec3(.040, .042, .082), smoothstep(.50, .74, M2.a) * .62);                     // ด่างน้ำเงินหมึก
          c = mix(c, vec3(.285, .176, .232), smoothstep(.72, 1., e) * .42 + smoothstep(.86, 1., f) * .22);   // ขอบบาง เลือดฝาด
          c *= (.80 + .30 * pap) * (.90 + .2 * A.g); c = mix(c, vec3(.285, .180, .225), fung * .38);
          c *= 1. - .40 * mid; c *= 1. - .55 * exp(-pow(vTg.x * 34., 2.)) * smoothstep(.96, .80, f); c *= mix(.20, 1., smoothstep(.10, .52, f));
          vec3 un = mix(vec3(.205, .122, .165), vec3(.105, .088, .145), exp(-pow((abs(vTg.x) - .32 - .30 * (M2.a - .5) - .07 * sin(f * 9.)) * 6., 2.)) * .24 * smoothstep(1., .75, f)); un *= .86 + .28 * A.g; un = mix(un, un * 1.18, exp(-pow(vTg.x * 9., 2.)));
          diffuseColor.rgb *= mix(un, c, tgTop);
          tgH = (pap * .72 + fung * .9) * tgTop + A.g * .3; tgWet = smoothstep(.40, .66, M2.g) * .8 + mid * .3;
        }`)
        .replace("#include <roughnessmap_fragment>", "#include <roughnessmap_fragment>\nroughnessFactor = mix(.62, .40, clamp(tgWet, 0., 1.)) + .06 * tgH * tgTop;")
        .replace("#include <normal_fragment_maps>", `#include <normal_fragment_maps>
        { vec3 sx = dFdx(vViewPosition), sy = dFdy(vViewPosition); vec3 R1 = cross(sy, normal), R2 = cross(normal, sx); float dt = dot(sx, R1);
          float k = .00060 * (1. - smoothstep(.10, .34, max(fwidth(vTg.x), fwidth(vTg.y * 4.6)) * 22.)); vec3 g = sign(dt) * (dFdx(tgH) * R1 + dFdy(tgH) * R2) * k; normal = normalize(abs(dt) * normal - g); }`);
    };
    m.customProgramCacheKey = () => "ccsTg376f"; m.name = "ccsTongue";
    return m;
  }
  const ccsTgSec = (ca, sa, h, tq) => sa > 0 ? h * (Math.pow(sa, .72) - .62 * Math.exp(-46 * ca * ca) * tq * sa - .20 * (1 - ca * ca) * tq * sa) : h * (sa * .92 - .20 * Math.exp(-60 * ca * ca) * -sa);   // หน้าตัดลิ้น: หลังลิ้นโค้งมีร่องกลาง ใต้ลิ้นมีสันเอ็น
  // Head-space path for G. Lip clearance, upward roll, then a soft sweep across the nose.
  function ccsLickG(k, sign) {
    const b=chowEase(.10,.49,k)*(1-chowEase(.54,.87,k));
    return {phase:k,jaw:.52*chowEase(0,.28,k)*(1-chowEase(.62,1,k)),
            out:CCS_LICK_F[0]*b, side:sign*(.94-1.64*chowEase(.36,.70,k))};
  }
  function ccsCurveG(i,T,out,side,pant) {
    const A=T.g.attributes.position.array, {NU,NV}=T, [nx,ny,nz]=i.faceI.n;
    const reach=Math.min(1,out/CCS_LICK_F[0]), L=pant ? .118+.182*out : .056+.332*reach;
    let tx,ty,tz;
    const slope=(a,b,t)=>{const h=Math.min(1,Math.max(0,(t-a)/(b-a)));return 2*h*(1-h)/(b-a)};
    for(let u=0;u<NU;u++){
      const f=1-Math.pow(1-u/(NU-1),1.55), d=L*f;
      // Cubic centreline follows the lower lip, rounds the muzzle and rolls back onto the nose.
      // Sample the same path in reverse while retracting, preserving the local cross section.
      const t=f*(.083+.917*reach), b=1-t, pathT=t;
      const lower=chowEase(.04,.32,t)*(1-chowEase(.41,.83,t));
      const cy=pant ? -.175-.091*chowEase(.158,.292,d)
                    : -.174*b*b*b - .181*3*b*b*t - .105*3*b*t*t + .034*t*t*t - .018*lower;
      const cz=pant ? -.157+d-.045*chowEase(.156,.314,d)
                    : -.143*b*b*b + .064*3*b*b*t + .086*3*b*t*t + .032*t*t*t - .003*lower - .011*chowEase(.44,.92,t);
      const bend=slope(.04,.32,t)-slope(.41,.83,t);
      const dy=-.007*b*b+.152*b*t+.139*t*t-.018*bend;
      const dz=.207*b*b+.044*b*t-.054*t*t-.003*bend-.011*slope(.44,.92,t);
      const a=pant ? -1.34*chowEase(.131,.266,d) : Math.atan2(dy,dz);
      const cx=pant ? .011*chowEase(.14,.28,d) : .022*side*chowEase(.30,.99,t);
      const roll=chowEase(.10,.225,d);
      const rim=pant ? Math.max(0,1-(L-d)/Math.min(L*.42,.059))
                     : Math.max(0,1-(1-f)*(.083+.917*reach)/.183);
      const tip=Math.sqrt(Math.max(.0001,1-rim*rim));
      // Reduce the lick cross section only. Keep both lip and nose contacts fixed.
      const sectionScale=pant ? 1 : .80;
      const w=sectionScale*(pant ? .050+.018*roll : .049+.039*chowEase(.04,.30,t))*tip;
      const thick=sectionScale*(pant ? .0215 : .024)*(1-.20*f)*tip;
      tx=nx+cx;ty=ny+cy;tz=nz+cz;
      for(let v=0;v<NV;v++){
        const t=v*2*Math.PI/NV,c=Math.cos(t),s=Math.sin(t),o=3*(u*NV+v);
        const height=ccsTgSec(c,s,thick,tip*.60)+.16*thick*c*c
                     +(pant ? 0 : .012*sectionScale*tip*c*c*chowEase(.58,.92,pathT));
        A[o]=tx+w*c;A[o+1]=ty+height*Math.cos(a)-(pant ? .004*c*c*tip : .013*lower*c*c*tip);A[o+2]=tz-height*Math.sin(a);
      }
    }
    A.set([tx,ty,tz],NU*NV*3);
    T.g.attributes.position.needsUpdate=true;
    T.g.computeVertexNormals();
  }
  function ccsTongue(i, out, droop, side, curl, zq, reach=0, pantG=false) {
    if (i.ccsTgHood && (droop > 0 || reach > 0)) (droop = .12), (out = Math.min(out, .3)), (reach = 0);
    const lift = reach;
    let pm = i.poseMesh,
      T = i.ccsTg;
    if (!i.chowF || !pm?.material?.onBeforeCompile || typeof ccsAccMat != "function") return;
    if (!T) {
      if (out < 0.02) return;
      let NU = 40,
        NV = 28,
        g = new qe(),
        pos = new Float32Array((NU * NV + 1) * 3),
        ix = [];
      for (let u = 0; u < NU - 1; u++)
        for (let v = 0; v < NV; v++) {
          let a = u * NV + v,
            b = u * NV + ((v + 1) % NV);
          ix.push(a, b, a + NV, b, b + NV, a + NV);
        }
      for (let v = 0; v < NV; v++) ix.push((NU - 1) * NV + v, (NU - 1) * NV + ((v + 1) % NV), NU * NV);
      (g.setAttribute("position", new Je(pos, 3)), g.setAttribute("normal", new Je(new Float32Array(pos.length), 3)), g.setIndex(ix));
      { const q = new Float32Array((NU * NV + 1) * 4); for (let u = 0; u < NU; u++) { const f = 1 - Math.pow(1 - u / (NU - 1), 1.55), tq = f > .8 ? Math.sqrt(Math.max(0, 1 - ((f - .8) / .2) ** 2)) : 1; for (let v = 0; v < NV; v++) { const a = v / NV * Math.PI * 2, c9 = Math.cos(a), o = (u * NV + v) * 4; q[o] = c9 * tq; q[o + 1] = f; q[o + 2] = c9; q[o + 3] = Math.sin(a); } } q[NU * NV * 4 + 1] = 1; g.setAttribute("aTg", new Je(q, 4)); }
      ccsTgM ?? (ccsTgM = ccsTgMat());
      const tongueMat=ccsAccMat(ccsTgM,pm);
      tongueMat.defines={...tongueMat.defines,CCS_SOFT_TONGUE:1};delete tongueMat.defines.CCS_ACC;
      let m = new R(g, tongueMat),
        M = i.M,
        fe = i.faceI?.e;
      ((m.name = "ccsTongue"), (m.frustumCulled = !1), (m.castShadow = !1), pm.add(m));
      T = i.ccsTg = { m, g, NU, NV, k: "", x0: fe ? (fe[0][0] + fe[1][0]) / 2 : 0, y0: M.noseY - 0.101 * M.H, z0: M.noseZ - 0.157 * M.L, L: M.L };
    }
    T.m.visible = out > 0.02;
    i.uni.uTgLick && (i.uni.uTgLick.value = (droop < -3 || pantG) ? 1 : 0);
    const lickG = (droop < -3 || pantG) && i.uni.uChowFold?.value > .5 && i.faceI?.n;
    let k = [out, droop, side, curl, zq ?? -1,reach,lift,lickG ? (pantG ? 2 : 1) : 0].map((v) => Math.round(v * 150)).join();
    if (!T.m.visible || k === T.k) return;
    T.k = k;
    T.m.material.color.setScalar(1 - .22 * lift);   // หาว: ลิ้นอยู่ในเงาปาก
    if (lickG) return ccsCurveG(i,T,out,side,pantG);
    let A = T.g.attributes.position.array,
      L = T.L,
      NU = T.NU,
      NV = T.NV,
      hang = Math.max(0, Math.min(1, droop / .7)) * (1 - reach),   // ห้อย (หอบ)
      lip = zq ?? (droop < 0 ? 0.17 : 0.09), l0 = 0.11 + 0.085 * out + .079*reach,
      len = L * (Math.min(l0, lip) + (droop < -3 ? 1.16 : .7) * Math.max(0, l0 - lip)),   // v376: ส่วนที่พ้นปากสั้นกว่าลิ้นเดิม 30% (โคนลิ้นในปากยังลึกเท่าเดิม)
      ds = len / (NU - 1),
      zl = T.z0 + lip * L,
      kb = ds / (0.0223 * L),
      x = T.x0,
      y = T.y0,
      z = T.z0,
      ph = droop < -3 ? T.ph0 ?? -0.2 : 0.06,   // v192: เลีย — ลิ้นออกระหว่างริมฝีปากแล้วชิดขึ้นไปหาจมูก
      ps = 0,
      dx = 0,
      dy = 0,
      dz = 1;
    // v192: ลิ้นแบน กว้าง ปลายมนครึ่งวงกลมแบบลิ้นจริง (วงแหวนถี่ขึ้นที่ปลาย)
    let W = (.034+.005*reach) * L,
      RT = Math.min(W * 1.05, len * 0.45),
      fu = (u) => 1 - Math.pow(1 - u / (NU - 1), 1.55);
    for (let u = 0; u < NU; u++) {
      let f = fu(u),
        sA = f * len;
      ((dx = Math.sin(ps) * Math.cos(ph)), (dy = -Math.sin(ph)), (dz = Math.cos(ps) * Math.cos(ph)));
      let X0 = 1 - dx * dx,
        X1 = -dx * dy,
        X2 = -dx * dz,
        xl = Math.hypot(X0, X1, X2) || 1;
      ((X0 /= xl), (X1 /= xl), (X2 /= xl));
      let Y0 = dy * X2 - dz * X1,
        Y1 = dz * X0 - dx * X2,
        Y2 = dx * X1 - dy * X0,
        tq = sA > len - RT ? Math.sqrt(Math.max(0, 1 - ((sA - (len - RT)) / RT) ** 2)) : 1,
        w = W * (0.86 + 0.20 * f * f * (3 - 2 * f)) * Math.max(0.02, tq) * (droop < -3 ? 1.02 - .30 * f * f : 1),
        h = (.0122+.0016*reach) * L * (1 - 0.34 * f) * Math.max(0.12, Math.pow(tq, .62)), rip = Math.sin(f * 19 + 1.3) * .6 + Math.sin(f * 37) * .4;
      for (let v = 0; v < NV; v++) {
        let a = (v / NV) * Math.PI * 2,
          ca = Math.cos(a),
          sa = Math.sin(a),
          pw = w * ca * (1 + .022 * rip * ca * ca * f),
          ph9 = ccsTgSec(ca, sa, h, tq) + h * ca * ca * ca * ca * (.42 * f + .22 * rip * f),   // ขอบงอนขึ้นเป็นช้อน มีรอยหยักนุ่มไม่เท่ากัน
          o = (u * NV + v) * 3;
        ((A[o] = x + X0 * pw + Y0 * ph9), (A[o + 1] = y + X1 * pw + Y1 * ph9), (A[o + 2] = z + X2 * pw + Y2 * ph9));
      }
      // Lift the middle away from the lower jaw, then let the rounded tip fall over the lip.
      if(reach>0){
        const rise=L*reach*(.026*chowEase(0,.58,f)-.031*chowEase(.69,1,f));
        for(let v=0;v<NV;v++)A[(u*NV+v)*3+1]+=rise;
      }
      // Support the blade above the jaw, rolling the cross-section around the lip.
      if(lift>0){
        const bend=chowEase(.55,1,f), theta=1.24*bend,
          cy=T.y0+L*(.031*Math.sin(Math.PI*f)-.024*bend),
          cz=T.z0+L*(.185*f-.018*bend);
        for(let v=0;v<NV;v++){
          const j=(u*NV+v)*3, angle=2*Math.PI*v/NV, c=Math.cos(angle), b=Math.sin(angle),
            height=.72*ccsTgSec(c,b,h,tq)+.2*h*c*c*c*c*f;
          A[j]+=lift*(T.x0+.72*w*c-A[j]);
          A[j+1]+=lift*(cy+height*Math.cos(theta)-A[j+1]);
          A[j+2]+=lift*(cz+height*Math.sin(theta)-A[j+2]);
        }
      }
      if (u < NU - 1) {
        let dsu = (fu(u + 1) - f) * len,
          kbu = dsu / (0.0223 * L);
        ((x += dx * dsu), (y += dy * dsu), (z += dz * dsu));
        if (z > zl) ((ph = Math.min(2.5, Math.max(droop < -3 ? -1.76 - .5 * chowEase(.86, 1, f) : droop < 0 ? -2.45 : -2.1, ph + droop * (droop > 0 ? .16 + .15 * hang : .16) * kbu + (f > 0.55 ? curl * 0.3 * kbu : 0)))), (ps += side * 0.2 * kbu));   // งอขึ้นไปแนบจมูก (เลีย) / ห้อยลง (หอบ)
      }
    }
    let o = NU * NV * 3;
    ((A[o] = x + dx * ds * 0.05), (A[o + 1] = y + dy * ds * 0.05 - .005*L*reach), (A[o + 2] = z + dz * ds * 0.05));
    A[o]+=lift*(T.x0-A[o]);
    A[o+1]+=lift*(T.y0-.025*L-A[o+1]);
    A[o+2]+=lift*(T.z0+.167*L-A[o+2]);
    ((T.g.attributes.position.needsUpdate = !0), T.g.computeVertexNormals());
  }
  // ก่อนผสมท่า: ปรับเป้าหมายของช่องท่าทาง
  function ccsAnimPre(i, a, c, e, t) {
    let S = i.ccsA ?? (i.ccsA = { pant: 0, lk: 5 + Math.random() * 8, lkT: 0, lkS: 1, look: 0, lookT: 2, lookOn: !1, land: 0, air: 0, pk: 0, sw: 0, swP: 0, bk: -1, td: 1, ts: 0 }),
      w = a.want,
      g = i.gait,
      P = Le[0]?.rig === i,
      calm = !t && (w === "none" || w === "sit" || w === "sitrest" || w === "lie" || w === "chin" || w === "look" || w === "wary" || w === "alert");
    ((c.tdroop = c.tdroop ?? 1), (c.tside = 0));
    // หอบ: วิ่งมานาน ๆ แล้วหยุด → อ้าปากหอบ แลบลิ้นม่วง (ค่อย ๆ หายเหนื่อย)
    t && g && (g.gal ?? 0) > 0.25 ? (S.pant = Math.min(1, S.pant + e * 0.07 * g.gal)) : (S.pant = Math.max(0, S.pant - e * (t ? 0.02 : 0.04)));   // v193: หอบเฉพาะหลังวิ่งเร็ว · เดิน/ยืนเฉย ๆ ปากปิด ไม่แลบลิ้น
    S.pantG=false;
    if (S.pant > 0.2 && (calm || w === "happy")) {
      S.pantG=(i.uni?.uChowFold?.value??0)>.5;
      let k = Math.min(1, (S.pant - 0.2) * 2);
      ((c.jaw = Math.max(c.jaw, 0.76 + (.12+.12*Math.sin(i.t*10.4+.18*Math.sin(i.t*2.1))) * k)), (c.tng = Math.max(c.tng, 0.85 * k)), (c.tdroop = 0.7));
    } else t && S.pant > 0.35 && (c.tng = Math.max(c.tng, 0.55 * S.pant));
    // เลียปาก/จมูกเป็นพัก ๆ ตอนอยู่เฉย
    calm && S.pant < 0.3 && !i.ccsSleep && !(P && ccsScenePose() !== null) && (S.lk -= e) < 0 && ((S.lkT = (i.uni?.uChowFold?.value ?? 0) > .5 ? .89 : 0.9), (S.lk = 6 + Math.random() * 10), (S.lkS = Math.random() < 0.5 ? -1 : 1));
    if (S.lkT > 0) {
      S.lkT -= e;
      // v395: หน้า A–F เลียจมูกแบบ v386 (ลิ้นกับปากขยับพร้อมกัน ปากอ้าน้อย) ตามที่พี่ปั๊มเลือก · หน้า G ใช้แบบ v392
      const fd9=(i.uni?.uChowFold?.value??0)>.5;
      const k=1-Math.max(0,S.lkT)/(fd9 ? .89 : .9);
      const b=Math.sin(k*Math.PI);
      const pose=fd9 ? ccsLickG(k,S.lkS) : {jaw:CCS_LICK[3]*b, out:CCS_LICK[0]*b, side:Math.sin(k*Math.PI*2)*CCS_LICK[2]*S.lkS};
      c.tng=Math.max(c.tng,pose.out);
      c.tdroop=CCS_LICK[1]; c.tside=pose.side;
      c.jaw=Math.max(c.jaw,pose.jaw); S.lkJ=pose.jaw;
      S.lickG=fd9?pose:null;
      if (fd9) { S.pantG=false; if(S.lkT<=0){ S.td=.7; S.ts=0; } }
    }
    // หันมองกล้อง (น้องของผู้เล่น ตอนยืนว่าง) เป็นพัก ๆ
    if (P && w === "none" && !t && typeof Lt != "undefined" && Lt) {
      (S.lookT -= e) < 0 && ((S.lookOn = !S.lookOn), (S.lookT = S.lookOn ? 2.2 + Math.random() * 2.5 : 3.5 + Math.random() * 5));
      let V = ccsAV().q.copy(Lt.position);
      i.root.worldToLocal(V);
      let an = Math.atan2(V.x, V.z),
        tg = S.lookOn && Math.abs(an) < 2 ? Math.max(-0.75, Math.min(0.75, an)) : 0;
      S.look += ((ccsScenePose() !== null ? 0 : tg) - S.look) * Math.min(1, e * 3);
    } else S.look += (0 - S.look) * Math.min(1, e * 4);
    ((c.hy += S.look), Math.abs(S.look) > 0.05 && (c.hx -= 0.08 * Math.min(1, Math.abs(S.look) * 3)));
    // เลี้ยว: หัวหันนำไปทางที่จะเลี้ยวก่อนตัว · เบรกจากการวิ่ง: ตัวเอนหลังรับแรง
    let yr = typeof ccsWrapA == "function" ? ccsWrapA(i.yaw - (S.yaw0 ?? i.yaw)) / Math.max(e, 1e-3) : 0;
    ((S.yaw0 = i.yaw), (S.turn = (S.turn ?? 0) + (Math.max(-0.45, Math.min(0.45, yr * 0.16)) - (S.turn ?? 0)) * Math.min(1, e * 6)), (c.hy += S.turn));
    let am = g?.amp ?? 0;
    (S.amp0 ?? 0) > 0.55 && (S.amp0 - am) / Math.max(e, 1e-3) > 1.6 && !(S.brake > 0) && (S.brake = 0.4);
    S.amp0 = am;
    if (P) {   // v191: สะดุด — ตั้งใจวิ่งเร็วแต่ตัวแทบไม่ขยับ (ชนของ) → เสียหลักแล้วทรงตัว
      let rp = i.root.position,
        vv = S.px === void 0 ? 0 : Math.hypot(rp.x - S.px, rp.z - S.pz) / Math.max(e, 1e-3);
      ((S.px = rp.x), (S.pz = rp.z), (S.stCd = (S.stCd ?? 0) - e));
      t && (g?.amp ?? 0) > 0.75 && vv < 0.9 && (i.ccsJy ?? 0) < 0.02 ? (S.stB = (S.stB ?? 0) + e) : (S.stB = 0);
      S.stB > 0.12 && S.stCd < 0 && ((S.stum = 0.45), (S.stCd = 2.5), (S.stB = 0));
    }
    // v191: ดันบอล — เดินช้าใช้จมูกดุน · วิ่งใช้ขาหน้าปัด
    let HB = i.ccsHit;
    if (HB) {
      HB.t -= e;
      let q = Math.sin((Math.max(0, HB.t) / HB.d) * Math.PI);
      if (HB.k === "nose") ((c.hx += 0.5 * q), (c.bow = Math.max(c.bow, 0.25 * q)));
      else {   // v203: เตะบอล — ยกขาหน้าขึ้นสูงเหยียดเตะไปข้างหน้า (ง้างนิดหนึ่งก่อนเตะ) ก้มมองลูก ตัวเอนรับน้ำหนัก
        let u = 1 - Math.max(0, HB.t) / HB.d,
          lift = u < 0.3 ? 0.35 * (u / 0.3) : Math.min(1.1, 0.35 + 0.75 * Math.sin(((u - 0.3) / 0.7) * Math.PI));
        (HB.side > 0 ? (c.pr = Math.max(c.pr, lift)) : (c.pl = Math.max(c.pl, lift)), (c.curl = u < 0.3 ? 0.5 : 0.1), (c.hx += 0.22 * q), (c.hz += -0.1 * HB.side * q), (c.crouch = Math.max(c.crouch, 0.15 * q)));
      }
      HB.t <= 0 && (i.ccsHit = null);
    }
    // v191: ขึ้น/ลงเนิน ก้มหัวสู้เนินตอนขึ้น · สะดุด → หัวทิ่มแล้วทรงตัว · คาบของ → ปากงับไว้
    ((c.hx += Math.max(-0.4, Math.min(0.4, i.ccsSlope ?? 0)) * 0.35), (S.stum ?? 0) > 0 && (c.hx += 0.3 * Math.sin((S.stum / 0.45) * Math.PI)));
    i.ccsCarryM && ((c.jaw = i.ccsCarryJ ?? 0.5), (c.tng = 0), (S.lkT = 0));
    if (i.ccsSleepSide && a.want === "sleep" && !i.chowF) {   // v202: นอนในบ้าน — นอนตะแคงขดตัวในเบาะ หันหัวออกทางประตู กอดตุ๊กตา
      a.side = -1;
      for (let C of ["sit", "lie", "bow", "crouch", "raise", "reach", "paddle"]) c[C] = 0;
      ((c.roll = 1), (c.rollA = 1.45), (c.hx = 0.3 + Math.sin(i.t * 0.9) * 0.015), (c.hy = 0), (c.hz = -0.12), (c.jaw = 0), (c.tng = 0), (c.wag = 0), (c.curl = 0.9), (c.pl = i.ccsHugOn ? 0.55 : 0.3), (c.pr = 0.32), (c.hl = 0.25), (c.hr = 0.2));
    }
    let PL = i.ccsPlayFx;   // v198: เล่นของเล่น — สะบัดหัวแรง ๆ / สะบัดโยน / มองตามของที่ลอย / นอนเคี้ยว
    if (PL) {
      if(ccsPlay?.ph==="biteSwing"){
        const t=ccsPlay.pt,dir=PL.swingSide;
        const q=chowEase(.27,.43,t)*(1-chowEase(.99,1.16,t));
        const load=chowEase(.98,1.18,t),snap=chowEase(1.18,1.43,t);
        c.hy=dir*(q*.8*Math.sin(19*(t-.27))-.78*load+1.8*snap);
        c.hz=-c.hy*.32;c.hx=.24*(1-snap)-.54*snap;c.wag=12;c.crouch=.16*(1-snap);
      }
      if (PL.shake > 0) {
        PL.shake -= e;
        let k = Math.min(1, PL.shake * 4, (1.3 - PL.shake) * 6);
        ((c.hy += Math.sin(i.t * 23) * 0.62 * k), (c.hz += Math.sin(i.t * 23 + 1.2) * 0.22 * k), (c.hx = Math.min(c.hx, 0.06)), (c.wag = Math.max(c.wag, 14)));
      }
      if (PL.flick > 0) {
        PL.flick -= e;
        let q = 1 - Math.max(0, PL.flick) / PL.fd;
        c.hx += q < 0.45 ? 0.35 * Math.sin((q / 0.45) * Math.PI * 0.5) : 0.35 - 1.0 * Math.sin(((q - 0.45) / 0.55) * Math.PI * 0.5);   // ก้มเหวี่ยงลงแล้วสะบัดเงยขึ้นปล่อยของ
      }
      if (PL.look) {
        let w = PL.look.position, rp = i.root.position,
          rel = typeof ccsWrapA == "function" ? ccsWrapA(Math.atan2(w.x - rp.x, w.z - rp.z) - (i.yaw ?? 0)) : 0,
          dist = Math.hypot(w.x - rp.x, w.z - rp.z), el = Math.atan2(w.y - (rp.y + 0.55 * (i.root.scale.y || 0.8)), Math.max(0.2, dist - 0.25));
        ((c.hy = Math.max(-0.95, Math.min(0.95, rel))), (c.hx = Math.max(-0.75, Math.min(0.55, -el * 0.95))), (c.wag = Math.max(c.wag, 12)));
      }
      PL.chomp > 0 && ((PL.chomp -= e), (c.hx = Math.min(c.hx, 0.1)));
    }
    {   // ลงน้ำ/ขึ้นจากน้ำ
      let dw = i.ccsSwimD ?? 0;
      (dw > 0.08 && (S.d0 ?? 0) <= 0.08 && (S.wen = 0.7), dw < 0.05 && (S.d0 ?? 0) >= 0.05 && (S.wex = 0.6), (S.d0 = dw));
      (S.wen ?? 0) > 0 && ((S.wen -= e), (c.hx -= 0.25 * Math.sin((S.wen / 0.7) * Math.PI)));
      (S.wex ?? 0) > 0 && ((S.wex -= e), (c.hx += 0.12 * Math.sin((S.wex / 0.6) * Math.PI)));
    }
    // กระโดด: จำความสูงสูงสุด → ตอนแตะพื้นยุบตัวรับแรง
    let jy = i.ccsJy ?? 0;
    jy > 0.02
      ? ((S.air = Math.min(1, S.air + e * 9)), (S.pk = Math.max(S.pk, jy)))
      : (S.air > 0.4 && S.pk > 0.2 && (S.land = 0.32), (S.air = Math.max(0, S.air - e * 12)), (S.pk = 0));
    // ว่ายน้ำ: น้ำลึกกว่าตัว → ลอยตัว เงยหน้า ตีขา
    let d = i.ccsSwimD ?? 0,
      qz = Math.max(0.4, (i.root.scale.y || 0.8) / 0.8),   // v214: ตัวเล็กลอยตัวว่ายน้ำเร็วกว่า (น้ำตื้นกว่าก็ท่วมหัวแล้ว)
      sw = Math.min(1, Math.max(0, (d - 0.3 * qz) / (0.16 * qz)));
    if(P&&surf343.active)S.sw=0;else S.sw += (sw - S.sw) * Math.min(1, e * 4);
    if (S.sw > 0.02) {
      let k = S.sw;
      let dr = a.want === "drink";   // v202: กดดื่มน้ำตอนลอยน้ำ → ก้มหน้าแตะผิวน้ำ เอาลิ้นตวัดน้ำ (ไม่ถูกท่าว่ายทับ)
      for (let C of ["sit", "lie", "bow", "crouch", "roll", "raise", "pl", "pr", "reach", "hl", "hr", "balance", "salute"]) c[C] *= 1 - k;
      let surf = P && typeof ccsTool == "function" && ccsTool("surf") && ccsV280?.surf?.visible;   // v338: ยืนบนกระดาน → หัวตรงปกติ (ไม่เชิดหัวพ้นน้ำแบบตอนว่าย)
      surf ? 0 : dr ? ((c.hx = c.hx * (1 - k) + 0.3 * k), (c.nk = 0.6)) : ((c.hx = c.hx * (1 - k) - 0.34 * k), (c.jaw = 0), (c.tng *= 1 - k));   // v202: ว่ายน้ำหุบปาก (หัวพ้นน้ำแบบหมาจริง)
      c.wag = 1.5;
    }
    void P;
  }
  // หลังวางท่าตัว: ลอยน้ำ/กระโดด/ยุบตัว + ลิ้น + เสียง
  function ccsAnimPost(i, a, l, c, e, t) {
    let S = i.ccsA,
      s = i.uni,
      b = i.body;
    if (!S || !s) return;
    let rs = i.root.scale.y || 1,
      P = Le[0]?.rig === i;
    if (S.sw > 0.02) {
      let k = S.sw,
        d = i.ccsSwimD ?? 0;
      let sea = typeof dE == "function" && dE(i.root.position) < 0,
        sf = sea ? CCS_SEA_SINK : 0;
      if (sea) {
        const wearingRing = P && ccsTool("ring") && !ccsTool("surf");
        const surfaceHeight = P ? ccsFloatHeight : ccsSeaH;
        if(P && (wearingRing || ccsTool("surf"))){
          const gear=ccsTool("surf")?ccsV280?.surf:ccsV280?.ring;
          if(gear?.visible){
            const turn=ccsTool("surf")?0:i.root.rotation.y;
            b.rotation.x+=k*.6*(gear.rotation.x*Math.cos(turn)-gear.rotation.z*Math.sin(turn));
            b.rotation.z+=k*.6*(gear.rotation.z*Math.cos(turn)+gear.rotation.x*Math.sin(turn));
          }
        }
        if (wearingRing) sf -= .24;
        if(P && ccsTool("surf")) sf = -.15;
        const waterline=wearingRing?ccsTubePose(Le[0].pos).y:surfaceHeight(i.root.position.x,i.root.position.z);
        b.position.y += (waterline-Ph)*k/rs;
      }
      let qz = Math.max(0.4, rs / 0.8);
      // v338: ยืนบนกระดานโต้คลื่น — ยกตัวจากพื้นทะเลขึ้นมาให้อุ้งเท้าแตะผิวบนของกระดานพอดี
      //   (เดิมใช้สูตรว่ายน้ำ: ตัวจมใต้ผิวน้ำ 0.42 แล้วยกเพิ่มแค่ 0.15 → ขาจมทะลุกระดาน และน้ำตื้นยิ่งจมลึก)
      let surfOn = sea && P && ccsTool("surf") && ccsV280?.surf?.visible;
      if (surfOn) ((b.position.y += ((d + 0.06) / rs) * k + Math.sin(i.t * 2.2) * 0.004 * k), (b.rotation.x += 0.16 * k));
      ((b.position.y += surfOn ? 0 : (Math.min(1.5, Math.max(0, d - 0.42 * qz) / rs) - (sf * qz * Math.min(1, Math.max(0, (d - 0.42 * qz) / (0.14 * qz)))) / rs) * k + Math.sin(i.t * 2.2) * 0.012 * k), (b.rotation.x -= 0.16 * k), (S.swP += e * (t ? 7.5 : 4)));
      (s.uGal && (s.uGal.value *= 1 - k), k > 0.5 && (s.uPhase.value = S.swP), (s.uAmp.value = s.uAmp.value * (1 - k) + (surfOn ? 0.04 : t ? 0.55 : 0.32) * k));   // บนกระดานไม่ตะกุยขาว่ายน้ำ
    }
    if (S.air > 0.3 && S.sw < 0.5) {
      let k = Math.max(-1, Math.min(1, (i.ccsJv ?? 0) / 5)),
        q = S.air;
      (s.uGal && (s.uGal.value = 1), (s.uPhase.value = (-Math.PI / 2) * k), (s.uAmp.value = s.uAmp.value * (1 - q) + 0.45 * q), (b.rotation.x -= 0.2 * k * q));
    }
    if (S.brake > 0) {
      S.brake -= e;
      let q = Math.sin(Math.max(0, S.brake / 0.4) * Math.PI);
      ((b.rotation.x -= 0.1 * q), (b.position.y -= 0.012 * q));
    }
    // v191: เอียงตัวเข้าโค้งตอนเลี้ยว · เนิน · ก้าวขึ้นขั้น · สะดุด · ขาออกจากน้ำ
    t && (b.rotation.z -= (S.turn ?? 0) * 0.22);
    S.sw < 0.5 && (b.rotation.x -= Math.atan(Math.max(-0.6, Math.min(0.6, i.ccsSlope ?? 0))) * 0.8);
    if ((i.ccsStepT ?? 0) > 0) {
      i.ccsStepT -= e;
      let q = Math.sin((Math.max(0, i.ccsStepT) / 0.3) * Math.PI);
      ((b.rotation.x -= 0.22 * q), (b.position.y += 0.02 * q));
    }
    if ((S.stum ?? 0) > 0) {
      S.stum -= e;
      let q = Math.sin((Math.max(0, S.stum) / 0.45) * Math.PI);
      ((b.rotation.x += 0.2 * q), (b.position.y -= 0.03 * q), (b.rotation.z += Math.sin(i.t * 30) * 0.03 * q));
    }
    (S.wex ?? 0) > 0 && (b.rotation.x -= 0.14 * Math.sin((S.wex / 0.6) * Math.PI));
    if (i.chowF) {
      // Lean into the supporting legs. hT builds the foot-lock matrix after this step.
      const hind=l.balance??0;
      const front=l.salute??0;
      const shift=hind*.075+front*.075;
      b.rotation.z+=shift; b.position.x-=shift*i.M.H*.62;
      // Small forward weight transfer for the three-legged rear-paw stance.
      b.position.z+=Math.abs(hind)*i.M.H*.022;
    } else if (a.want === "pee") b.rotation.z -= .07*a.side*Math.min(1,a.t/.5)*(a.t>2.2?0:1);
    P && (ccsCarryTick(i, e), ccsHoldTick(i, e));
    if (S.land > 0) {
      S.land -= e;
      let q = Math.sin(Math.sqrt(1 - Math.max(0, S.land) / 0.32) * Math.PI);
      ((b.scale.y *= 1 - 0.14 * q), (b.scale.x *= 1 + 0.07 * q), (b.scale.z *= 1 + 0.05 * q), (b.position.y -= 0.025 * q));
    }
    // ลิ้น
    a.want!=="yawn" && l.tng > 0.02 && (s.uJaw.value = S.lkT > 0 ? Math.max(s.uJaw.value * 0.5, S.lkJ ?? 0.3) : Math.max(s.uJaw.value, Math.min(0.95, 0.3 + 0.55 * l.tng)));
    ((S.td += ((c.tdroop ?? 1) - S.td) * Math.min(1, e * 10)), (S.ts += ((c.tside ?? 0) - S.ts) * Math.min(1, e * 14)));
    let dbg = i.ccsTgDbg;   // [ยาว, งอ, ข้าง, อ้าปาก, จุดเริ่มงอ] สำหรับปรับลิ้น
    dbg ? ((s.uJaw.value = dbg[3]), ccsTongue(i, dbg[0], dbg[1], dbg[2], 0, dbg[4])) : i.chowF && (S.lkT>0||i.ccsCarryM) && (S.lkT>0 && S.lickG && s.uChowFold?.value>.5
      ? ccsTongue(i,S.lickG.out,CCS_LICK[1],S.lickG.side,0,ccsLickZ(i))
      : ccsTongue(i, l.tng ?? 0, S.td, S.ts, c.tcurl ?? 0, S.lkT > 0 ? ccsLickZ(i) : void 0));
    if (s.uBite) { const b = i.ccsCarryM?.userData.bite; b ? (s.uBite.value.copy(b), (s.uBiteC.value = i.ccsCarryM.userData.biteC ?? 0)) : (s.uBite.value.z = 0); }   // v351: ริมฝีปากบนวางทับของที่คาบ
    i.ccsCarryM && (s.uJaw.value = (i.ccsCarryJ ?? 0.5) + ((i.ccsPlayFx?.chomp ?? 0) > 0 ? 0.28 * Math.max(0, Math.sin(i.t * 8.5)) : 0));   // v198: นอนเคี้ยวของเล่น (งับ ๆ) · v196: คาบอยู่ → งับค้างไว้ (เดิน/วิ่งก็ไม่อ้าหุบ)
    // เสียง (เฉพาะน้องของผู้เล่น)
    if (P && typeof ccsDogSay == "function") {
      let w = a.want;
      if (w === "bark" && c.bark > 0.5) {
        let n = Math.floor(a.t / 0.55);
        n !== S.bk && ((S.bk = n), ccsDogSay("bark"));
      } else w !== "bark" && (S.bk = -1);
      (w !== S.w0 && ((S.w0 = w), (S.one = 0)), !S.one && w === "howl" && a.t > 0.6 && ((S.one = 1), ccsDogSay("howl")), !S.one && w === "yawn" && a.t > 0.35 && ((S.one = 1), ccsDogSay("yawn")));
      (w === "eat" || w === "eatfloor") && a.t > 0.2 && ccsDogSay("eat");   // v202: เสียงกินจริงทั้งชุด
      w === "chewtoy" && a.t > 0.3 && Math.sin(a.t * 6) > 0.9 && ccsDogSay("chomp");
      w === "drink" && a.t > 0.3 && ccsDogSay("lap");
      if (w === "drink") {   // v194: ลิ้นตวัดน้ำ → หยดน้ำกระเด็น + วงน้ำ
        let lp = c.lap ?? 0;
        lp > 0.9 && !S.lapOn && ((S.lapOn = 1), ccsDrinkFx(i));
        lp < 0.4 && (S.lapOn = 0);
      }
    }
  }
  // ===== v194/v195: ของกิน/ของเล่น — น้องคาบออกมา วางที่พื้น แล้วก้มกินทีละคำ / กัดเล่น · กระเป๋าเป้ 8 ช่อง · ของเล่นคาบกลับบ้านได้ =====
  var CCS_FOOD = ["snack", "kibble", "treat", "beef", "chicken", "salmon", "can", "water", "fruit", "vitamin"],
    CCS_PACK_MAX = 8,
    CCS_HOMETOY_MAX = 8,
    ccsHold = null,
    ccsCardTex = new Map(),
    ccsCrumbs = [],
    ccsHomeToys = null;
  function ccsItemKind(k) {
    return /^(plush|toy):/.test(k) || k === "chew" ? "toy" : k.startsWith("st:") || CCS_FOOD.includes(k) || (typeof o6 != "undefined" && o6[k]) ? "food" : null;
  }
  function ccsPack() {
    let p = Array.isArray(z.pack) ? z.pack : (z.pack = []);
    z.ck379 || ((z.ck379 = 1), [z.pack, z.box?.pk].forEach((L) => Array.isArray(L) && L.forEach((it) => it && it.k === "st:ชีสเค้กสูตรน้องหมา" && ((it.k = "st:ฮอกไกโดชีสซอฟต์เค้ก"), (it.l = "ฮอกไกโดชีสซอฟต์เค้ก 🍰")))));   // v379: เปลี่ยนชื่อชีสเค้ก ของเก่าในเป้ตามไปด้วย
    return (z.tb321 || ccsTboneFix(), p);
  }
  // v321: เซฟเก่า — สเต๊กเนื้อแพ็กถาด (dk:tbone) เลิกขายแล้ว · ของที่ค้างในเป้/กล่อง → เนื้อย่างกระทะร้อน (ค่าอิ่มเท่าเดิม +90🍖)
  function ccsTboneFix() {
    z.tb321 = 1;
    let fix = (L) => Array.isArray(L) && L.forEach((it) => it && it.k === "dk:tbone" && ((it.k = "dk:panbeef"), (it.l = "เนื้อย่างกระทะร้อน")));
    (fix(z.pack), fix(z.box?.pk));
  }
  function ccsItemIcon(l) {
    let m = (l ?? "").match(/\p{Extended_Pictographic}(?:️|‍\p{Extended_Pictographic})*/u);
    return m ? m[0] : "🎁";
  }
  function ccsItemName(l) {
    return (l ?? "").replace(/\s*\(.*\)\s*$/, "").replace(/\s*\p{Extended_Pictographic}[\s\S]*$/u, "").trim() || "ของ";
  }
  function ccsPackFind(k) {
    for (let id of ["grocery", "petshop", "clinic", "groom"])
      try {
        let w = g4(id).find((x) => x.key === k);
        if (w) return w;
      } catch (e) {}
    return null;
  }
  // รูปที่เมนูใช้แสดงของชิ้นนี้ (ของที่คาบ/วางต้องเหมือนรูปนี้เป๊ะ): รูปภาพร้าน → emoji เมนู → โมเดล 3D ที่ใช้ทำรูปเมนู
  function ccsMenuLook(k, ex, menu) {
    if(k===CCS_CAT_PACK)return {t:"model",f:ccsCatCarryModel,w:{label:"อาหารแมว"}};
    const ff = !menu || ccsHasMarketFood(k) ? ccsFoodFn(k) : null;
    if (ff) return { t: "model", f: ff, w: ccsPackFind(k) ?? { label: ex?.l } };   // v196: อาหารจริงเป็นโมเดล 3D
    if (ex?.pic) return { t: "img", v: ex.pic };
    if (k.startsWith("st:")) return { t: "emo", v: ex?.icon ?? "🍖" };
    let emo = typeof ccsMartEmo != "undefined" && ccsMartEmo[k];
    if (emo && (menu || !ccsItemKind(k))) return { t: "emo", v: emo };
    let w = ccsPackFind(k);
    return w && (w.thumb || w.make) ? { t: "model", f: w.thumb || w.make, w } : { t: "emo", v: ccsItemIcon(w?.label ?? ex?.l ?? "") };
  }
  function ccsLookHTML(k, ex) {
    if (typeof ccsStallPic == "function" && k.startsWith("st:") && ccsStallPic(k.slice(3))) return `<img src="${ccsStallPic(k.slice(3))}" alt="" style="width:40px;height:40px;object-fit:contain">`;
    if (typeof ccsShopPic == "function" && ccsShopPic(k)) return `<img src="${ccsShopPic(k)}" alt="" style="width:40px;height:40px;object-fit:contain;border-radius:8px">`;   // v280
    let L = ccsMenuLook(k, ex, !0);
    if (L.t === "img") return `<img src="${RT(L.v)}" alt="" style="width:40px;height:40px;object-fit:contain">`;
    if (L.t === "model") return (typeof ccsThumb == "function" && ccsThumb("w:" + k, L.f)) || ccsItemIcon(L.w?.label);
    return L.v;
  }
  // การ์ดรูปเมนู (emoji/รูปอาหาร) หนา 4 ชั้น ปลายตัดตามรูป · alphaMap แยกต่อชิ้นไว้ทำรอยกัด
  function ccsCard(t, v) {
    let key = t + ":" + v,
      T = ccsCardTex.get(key);
    if (!T) {
      let cv = document.createElement("canvas");
      cv.width = cv.height = 256;
      let g = cv.getContext("2d");
      ((T = new ut(cv)), (T.colorSpace = Ye));
      let draw = (img) => {
        g.clearRect(0, 0, 256, 256);
        if (img) {
          let s2 = Math.min(236 / img.width, 236 / img.height);
          g.drawImage(img, 128 - (img.width * s2) / 2, 128 - (img.height * s2) / 2, img.width * s2, img.height * s2);
        } else ((g.font = "196px 'Apple Color Emoji','Segoe UI Emoji','Noto Color Emoji',sans-serif"), (g.textAlign = "center"), (g.textBaseline = "middle"), g.fillText(v, 128, 142));
        ((T.needsUpdate = !0), (T.userData.cv = cv));
      };
      if (t === "img") {
        let im = new Image();
        ((im.onload = () => draw(im)), (im.src = RT(v)));
      } else draw(null);
      ccsCardTex.set(key, T);
    }
    let am = document.createElement("canvas");
    am.width = am.height = 64;
    let ag = am.getContext("2d");
    ((ag.fillStyle = "#fff"), ag.fillRect(0, 0, 64, 64));
    let A = new ut(am),
      mat = new X({ map: T, alphaMap: A, alphaTest: 0.45, side: 2, roughness: 0.85 }),
      grp = new J();
    for (let dz of [-0.018, -0.006, 0.006, 0.018]) {
      let m = new R(new Te(1, 1), mat);
      ((m.position.z = dz), grp.add(m));
    }
    return ((grp.userData.card = { mat, A, ag, tex: T, bites: 0 }), grp);
  }
  // v351: ของที่น้องคาบ/วางกิน ใช้โมเดลไฟล์เดียวกับที่โชว์ในร้าน (เดิมหน้าร้านสวยแต่ตอนคาบยังเรียกโมเดลเก่าที่ปั้นจากโค้ด)
  function ccsShopModel(k) {
    if (k === "st:popcorn") return cinTub(1);   // v370: ถังป๊อปคอร์นหน้าโรงหนัง
    if (CCS_FRESH351[k]) return ccsFresh351(k);
    const n = CCS_BZ_GLB[k], c = n && ccsBzGlbC.get(n);
    if (!c?.scene) return null;
    const o = c.scene.clone(!0); o.userData = { ...o.userData, shop351: 1 }; return o;
  }
  function ccsShopModelLoad(k) {
    const n = CCS_BZ_GLB[k]; if (!n) return Promise.resolve();
    let c = ccsBzGlbC.get(n); if (c?.scene) return Promise.resolve();
    if (c?.p) return c.p;
    if (!c) ccsBzGlbC.set(n, (c = {}));
    return (c.p = Po(`/farm/${n}.glb`).then((g) => { if (c.scene) return; const s = g.scene; s.getObjectByName("Pedestal")?.removeFromParent(); c.scene = s; c.wait?.(); }).catch(() => { ccsBzGlbC.delete(n); }));
  }
  // หลังเข้าเกมสักพัก โหลดโมเดลของกินไว้ล่วงหน้าทีละชิ้นตอนเครื่องว่าง
  async function ccsShopModelWarm() {
    for (const n of new Set(Array.isArray(z.plush) ? z.plush : [])) { const k = "plush:" + n; while (ccsFreshPend(k) && !ccsFreshStep(k, 4)) await new Promise((r) => (window.requestIdleCallback ?? setTimeout)(r, { timeout: 900 })); }   // v379: ตุ๊กตาที่มีแล้วปั้นไว้ก่อน เข้าบ้านไม่สะดุด
    for (const k of [...Object.keys(CCS_FRESH351), ...Object.keys(CCS_BZ_GLB)]) if (ccsItemKind(k) && (!CCS_IK379.has(k) || ccsPack().some((p) => p.k === k))) {   // v379: ชิ้นที่ปั้นในเครื่องสร้างตอนเปิดร้าน ไม่แย่งแรงเครื่องตอนเดินเล่น (ยกเว้นที่มีในเป้)
      const nap = () => new Promise((r) => (window.requestIdleCallback ?? setTimeout)(r, { timeout: 900 })); while (ccsFreshPend(k) && !ccsFreshStep(k, 4)) await nap();
      for (let w = 0; w < 40 && !ccsIdle78(400); w++) await new Promise((r) => setTimeout(r, 250));   /* v381: รอจังหวะน้องหยุดเดิน ค่อยปั้นของในร้าน */ CCS_FRESH351[k] ? ccsFresh351(k) : await ccsShopModelLoad(k); await new Promise((r) => (window.requestIdleCallback ?? setTimeout)(r, { timeout: 600 })); }
  }
  // ท่าคาบของแต่ละชิ้น: กล่อง/กระป๋อง/แก้วมีฝา = คาบขวาง · จาน/ถ้วย/แก้วเปิด = คาบขอบ ตั้งตรง · ขนมปัง/ตุ๊กตา = เนื้อนิ่ม ฟันจมได้
  const CCS_CAN_RIM = .452;
  function ccsGripOf(k) {
    if (/^(dk:(soda|orsoda|cola|milk|cereal|coffee|juice|banana)|water|snack|sardine|dk:sardine)$/.test(k)) return "lay";
    if (/^(dk:(salmonpk|beefcube|hamburg|beefpot|panbeef|cake|shabu|porkpk|chkpk|wholechk|melonpan)|st:(popcorn|เรือ|ข้าวอบ|น้ำ|มะม่วงปั่น|มะพร้าวปั่น))/.test(k)) return "up";
    return "";
  }
  function ccsItemSrc(k, ex) {
    const o = ccsItemSrc0(k, ex), g = ccsGripOf(k);
    if (o && k === "dk:sashimi") { const q = new mt().setFromObject(o).getSize(new H()); q.y < Math.max(q.x, q.z) * .8 && (o.userData.grip = "up"); }
    if (o && k === "can" && !o.userData.cut351) {   // กระป๋องเปิดฝาออกแล้ว: ตอนคาบ/วางกินไม่มีฝาตั้งบังหน้าน้อง (ตัดเฉพาะส่วนที่สูงเกินขอบกระป๋อง)
      o.userData.cut351 = 1; o.updateMatrixWorld(!0); const b = new mt().setFromObject(o), lim = b.min.y + (b.max.y - b.min.y) * CCS_CAN_RIM, v = new H();
      o.traverse((m) => { if (!m.isMesh) return; const G = m.geometry.clone(), p = G.attributes.position, ix = G.index?.array; if (!ix) return; const hi = new Uint8Array(p.count); for (let i = 0; i < p.count; i++) hi[i] = v.fromBufferAttribute(p, i).applyMatrix4(m.matrixWorld).y > lim ? 1 : 0; const out = []; for (let i = 0; i < ix.length; i += 3) hi[ix[i]] || hi[ix[i + 1]] || hi[ix[i + 2]] || out.push(ix[i], ix[i + 1], ix[i + 2]); if (!out.length) return void (m.visible = !1, m.scale.setScalar(1e-4)); const np = p.clone(), c0 = out[0]; for (let i = 0; i < p.count; i++) hi[i] && np.setXYZ(i, p.getX(c0), p.getY(c0), p.getZ(c0)); G.setIndex(out); G.setAttribute("position", np); G.boundingBox = G.boundingSphere = null; m.geometry = G; });
    }
    if (o && k === "snack" && o.children.length > 2) { const q = new J(), L = [...o.children]; L.forEach((c, i) => { c.removeFromParent(); i < 2 && q.add(c); }); q.quaternion.setFromEuler(new Yn(-.42, -.25, -.26)).invert(); o.add(q); }   // v392: คาบแค่ซองขนม (สองชิ้นแรก) ตั้งตรง ไม่มีขนมชิ้นลอยอยู่ข้างซอง
    if (o && o.getObjectByName?.("ccsCoaster")) { const q = []; o.traverse((m) => m.name === "ccsCoaster" && q.push(m)); q.forEach((m) => m.removeFromParent()); } if (o && !o.userData.card) { g && (o.userData.grip = g); /^dk:(apple|tomato|banana)$/.test(k) && (o.userData.round = 1); /ขนมปัง|^dk:(bread|melonpan|sandw|cookie|apple|banana)$|^(plush|toy):|^chew$/.test(k) && (o.userData.soft = 1); }
    return o;
  }
  function ccsItemSrc0(k, ex) {
    const sm = ccsShopModel(k); if (sm) return sm;
    let L = ccsMenuLook(k, ex);
    if (L.t !== "model" && ccsItemKind(k) === "toy") return ccsBone(0.32);   // v203: ของเล่นที่ไม่มีโมเดล → กระดูกแทะ (ไม่เป็นแผ่นการ์ดแบน ๆ บนพื้น)
    if (L.t !== "model") return ccsCard(L.t, L.v);
    let o = null;
    try {
      o = L.f() ?? null;
    } catch (e) {}
    return (o && (o.root ?? o)) || ccsCard("emo", ccsItemIcon(L.w?.label));
  }
  // ซื้อจากร้าน (ร้านขายของ/เพ็ทช็อป/คลินิก): ใช้ทันที (คาบออกมา) หรือเก็บเข้าเป้
  function ccsDogItemBuy(k, l, ex) {
    let kind = ccsItemKind(k),
      r = Le[0]?.rig;
    if (!kind || !r?.chowF) return !1;
    if (svTry(k, l, ex)) return !0;   // v370: ให้เห็นคนขายทำก่อน แล้วค่อยรับของ
    let pl = k.startsWith("plush:"),
      p = ccsPack();
    let jb = typeof ccsJobHas == "function" && ccsJobHas();   // v216: คาบงานอยู่ → ของใหม่เก็บเข้าเป้แทน
    // v284: เลือกจากปุ่มในร้าน (กินเลย / เข้าเป้) ชนะโหมดเป้
    let how = typeof ccsBuyHow != "undefined" ? ccsBuyHow : null, useNow = how ? how === "eat" : !0;   // v293: ร้านริมทางคาบออกมากินเลย (เลือกเข้าเป้ได้ที่ร้านถูกจัง!)
    if (how === "eat" && (ccsHold || jb)) {
      if (ccsBagRoom("pk", k)) return (p.push({ k, l, ...(ex ?? {}) }), ccsPackUI(), _t(z), De(`น้องคาบของอยู่ · เก็บ ${ccsItemName(l)} เข้าเป้ให้ก่อน (${ccsBagUsed()}/${ccsBagCap()} ช่อง)`, 2400), !0);
    }
    if (useNow && !ccsHold && !jb) return (pl && ccsItemFx(k), ccsHoldStart(k, l, !pl, { ...(ex ?? {}), buy: 1 }), !0);
    if (pl) return !1;
    if (ccsBagRoom("pk", k))
      return (p.push({ k, l, ...(ex ?? {}) }), ccsPackUI(), ccsPackFly(k), _t(z), De(`🎒 เก็บ ${ccsItemIcon(l)} ${ccsItemName(l)} ใส่เป้แล้ว (${ccsBagUsed()}/${ccsBagCap()} ช่อง)${ccsRecipesUsing(k) ? " · 🍲 เอาไปทำอาหารที่ครัวได้" : ""} · เปิดเป้: [[bag]]`, 2600), !0);
    if (!ccsHold && !jb) return (ccsHoldStart(k, l, !0, { ...(ex ?? {}), buy: 1 }), !0);
    return (ccsBagFullMsg(!0), !1);
  }
  // v195: ร้านริมทาง (ไก่ย่าง ขนมปัง ปลา) ก็คาบออกมากิน · คืน true = จัดการแล้ว (ยังไม่เพิ่มค่าอิ่ม)
  function ccsStallBuy(a) {
    if (!Le[0]?.rig?.chowF || a.bait) return !1;
    let ex = { pic: a.pic, icon: a.icon, food: a.food ?? 0, drink: a.drink ?? 0, energy: a.energy ?? 0 };
    return ccsDogItemBuy("st:" + a.name, `${a.name} ${a.icon}`, ex);
  }
  // ย้ายโมเดลของไปไว้ในปาก (พิกัดโมเดลดิบที่ปาก) ให้ shader ตัวน้องดัดตามหัว/ขากรรไกร
  // v196: คาบจริง — หมุนของให้ด้านยาวขวางปาก ด้านบางอยู่ระหว่างฟันบน-ล่าง ส่วนหลังอยู่ในปาก ส่วนหน้ายื่นออกมา
  //   ของติดไปกับขากรรไกรล่าง (shader CCS_CARRY) แล้วอ้าปากพอดีความหนาของชิ้นนั้น
  var ccsCarryMats = new Map();
  function ccsCarryMat(m0, pm) {
    let k = m0.uuid + pm.material.uuid,
      c = ccsCarryMats.get(k);
    if (c) return c;
    let dm = pm.material,
      hook = dm.onBeforeCompile,
      own = m0.onBeforeCompile;
    c = m0.clone();
    ((c.onBeforeCompile = (sh, r) => {
      own && own.call(m0, sh, r);
      let fs = sh.fragmentShader, keep = { ...sh.uniforms };
      (hook.call(dm, sh, r), (sh.fragmentShader = fs), (sh.vertexShader = "#define CCS_CARRY\n" + sh.vertexShader));
      // v351: ของที่คาบเป็นชิ้นแข็ง → ใช้ค่าน้ำหนักการดัดของจุดที่ฟันงับจุดเดียวทั้งชิ้น (เดิมปลายชาม/ถาดงอตามขนคอ)
      if (dm.userData.ccsBiteAt && sh.vertexShader.includes("#include <begin_vertex>")) {
        sh.uniforms.uBiteAt = { value: dm.userData.ccsBiteAt };
        sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nuniform vec3 uBiteAt;").replace("#include <begin_vertex>", "vec3 transformed = vec3(position);\nvec3 ccsWp = uBiteAt;\n#define position ccsWp\n");
      }
      // v214: ตัวน้องเอายูนิฟอร์มของตัวเอง (รวมรูปขน "map") ทับของที่คาบ → ขนมปัง/ของที่มีลายกลายเป็นลายขนน้องเลอะ ๆ หรือดำ
      //   คืนค่ายูนิฟอร์มมาตรฐานของตัวของเอง (สี/รูป/ความเงา) ให้ใช้ลายของมันเอง
      for (let q in keep) sh.uniforms[q] !== keep[q] && (sh.uniforms[q] = keep[q]);
    }),
      (c.customProgramCacheKey = () => "ccsCarry" + (dm.customProgramCacheKey?.() ?? "") + (m0.customProgramCacheKey?.() ?? "") + (own ? "o" : "")));
    return (ccsCarryMats.set(k, c), c);
  }
  // v351: คาบจริง — วัดรูปทรงจริงของชิ้นตรงขอบที่จะงับ แล้วหาท่าที่สอดเข้าปากได้พอดี
  //   ริมฝีปากล่างรับใต้ชิ้น · ริมฝีปากบนวางทับผิวบน (uBite ดันแก้มย้อยขึ้นตามผิวของ) · อ้าปากเท่าความหนาตรงที่งับ
  //   ตัวเลขวัดจากปากของโมเดลจริง (หน่วยของโมเดล สูง 1.15) เทียบกับปลายจมูก
  const CCS_BITE = { lipY: -.1535, lipZ: -.022, flewY: -.141, maxY: -.090, frontZ: .030, chestZ: -.085, jRest: 0, fixY: .0301, fixZ: -.0219 };   // fix = ชดเชยที่ตัวน้องพองขนออกจากโครง
  // แยกว่าผิวไหนเป็นริมฝีปากบน/แก้มย้อย ผิวไหนเป็นคางล่าง: วัดระยะเดินบนผิวจากปลายจมูกเทียบกับปลายคาง (ทำครั้งเดียวต่อโมเดล)
  function ccsLipAttr(r) {
    const G = r.poseMesh.geometry; if (G.attributes.aLip || !G.attributes.aMouth) return; const p = G.attributes.position, am = G.attributes.aMouth, ix = G.index?.array, q = r.M.H / 1.15, nY = r.M.noseY, nZ = r.M.noseZ, N = p.count, lip = new Float32Array(N), id = new Int32Array(N).fill(-1), map = new Map(), V = [];
    if (ix && am) {
      for (let i = 0; i < N; i++) { const x = p.getX(i), y = p.getY(i), z1 = p.getZ(i); if (z1 < nZ - .44 * q || y < nY - .39 * q || y > nY + .09 * q || Math.abs(x) > .34 * q) continue; const k = Math.round(x * 5e3) + "," + Math.round(y * 5e3) + "," + Math.round(z1 * 5e3); let v = map.get(k); if (v === undefined) { map.set(k, v = V.length); V.push([x, y, z1, am.getX(i)]); } id[i] = v; }
      const adj = V.map(() => new Set()); for (let t = 0; t < ix.length; t += 3) { const a = id[ix[t]], b = id[ix[t + 1]], c = id[ix[t + 2]]; if (a < 0 || b < 0 || c < 0) continue; adj[a].add(b).add(c); adj[b].add(a).add(c); adj[c].add(a).add(b); }
      const near = (y, z1) => { let bi = 0, bd = 9; V.forEach((v, i) => { const d = Math.hypot(v[0], v[1] - y, v[2] - z1); if (v[3] < .5 && d < bd) { bd = d; bi = i; } }); return bi; };
      const walk = (s) => { const d = new Float64Array(V.length).fill(1e9), h = [[0, s]]; d[s] = 0; while (h.length) { let m = 0; for (let i = 1; i < h.length; i++) if (h[i][0] < h[m][0]) m = i; const [w0, i] = h[m]; h[m] = h[h.length - 1]; h.pop(); if (w0 > d[i] + 1e-9) continue; for (const k of adj[i]) { if (V[k][3] > .5) continue; const w = w0 + Math.hypot(V[i][0] - V[k][0], V[i][1] - V[k][1], V[i][2] - V[k][2]); if (w < d[k] - 1e-7 && w < .7 * q) { d[k] = w; h.push([w, k]); } } } return d; };
      const d1 = walk(near(nY, nZ)), d2 = walk(near(nY - .165 * q, nZ - .055 * q)); for (let i = 0; i < N; i++) { const v = id[i]; if (v < 0) continue; if (V[v][3] > .5) { lip[i] = V[v][1] > nY - .076 * q ? 1 : 0; continue; } const t = Math.max(0, Math.min(1, (d2[v] + .055 * q - d1[v]) / (.05 * q) + .5)); lip[i] = d1[v] > 1e8 ? 0 : t * t * (3 - 2 * t); }
    }
    G.setAttribute("aLip", new Je(lip, 1));
  }
  function ccsBitePts(src) {   // จุดกระจายทั่วผิวทุกชิ้น (ไม่ใช่แค่มุมของรูปทรง)
    const out = [], a = new H(), b = new H(), c = new H(), q = new H(), n = new H(), tri = []; let sum = 0;
    src.traverse((o) => {
      if (!o.isMesh || !o.geometry || o.isInstancedMesh || o.material?.opacity < .3) return; const p = o.geometry.attributes.position, ix = o.geometry.index, N = ix ? ix.count : p.count, st = Math.max(1, Math.floor(N / 3 / 6000));
      for (let i = 0; i + 2 < N; i += 3 * st) { const g = (k) => (ix ? ix.getX(i + k) : i + k), nb = o.userData.nb || o.name === "ccsStraw" || o.parent?.name === "ccsStraw" ? 1 : 0; a.fromBufferAttribute(p, g(0)).applyMatrix4(o.matrixWorld); b.fromBufferAttribute(p, g(1)).applyMatrix4(o.matrixWorld); c.fromBufferAttribute(p, g(2)).applyMatrix4(o.matrixWorld); const A = n.crossVectors(q.subVectors(b, a), c.clone().sub(a)).length() * st; tri.push([a.clone(), b.clone(), c.clone(), A, nb]); sum += A; }
    });
    let h = 0; const N = 5200; for (const [A, B, C, w, nb] of tri) { h += w / sum * N; A.nb = nb; tri.length < 9000 && w / sum * N > .15 && out.push(A); while (h >= 1) { h--; const u = Math.random(), v = Math.random(), k = u + v > 1, x = k ? 1 - u : u, y = k ? 1 - v : v; const Q = new H().copy(A).multiplyScalar(1 - x - y).addScaledVector(B, x).addScaledVector(C, y); Q.nb = nb; out.push(Q); } }
    return out;
  }
  function ccsBiteFit(r, src, size) {
    const M = r.M, q = M.H / 1.15, C = CCS_BITE, nY = M.noseY, nZ = M.noseZ, pvY = nY - .06 * M.H, pvZ = nZ - .24 * M.L, y0 = nY + C.lipY * q - pvY, z0 = nZ + C.lipZ * q - pvZ;
    const lip = (J1) => { const d = (J1 - C.jRest) * .285, c = Math.cos(d), s = Math.sin(d); return [pvY + y0 * c - z0 * s, pvZ + y0 * s + z0 * c]; };
    const bb = new mt().setFromObject(src), sz = bb.getSize(new H()), c = bb.getCenter(new H()), grip = src.userData.grip ?? (src.userData.shop351 || src.getObjectByName?.("ccsStraw") ? "up" : ""), E = new Yn();
    // ท่าตั้งต้น: up = ตั้งตรง · lay = คาบขวางทั้งกระป๋อง/กล่อง · อื่น ๆ = ด้านยาวขวางปาก ด้านบางตั้ง
    const base = new Oe();
    if (grip !== "up") { const d = [["x", 0, sz.x], ["y", 1, sz.y], ["z", 2, sz.z]].sort((a, b) => b[2] - a[2]), e = base.elements; e.fill(0); e[15] = 1; e[d[0][1] * 4] = 1; e[d[1][1] * 4 + 2] = 1; e[d[2][1] * 4 + 1] = 1; base.determinant() < 0 && (e[d[1][1] * 4 + 2] = -1); }
    let k = size * (grip === "lay" ? .92 : 1) / Math.max(sz.x, sz.y, sz.z, 1e-3);
    const P0 = ccsBitePts(src), rot = new Oe(), v = new H(), hw = .15 * q, yaws = grip === "up" ? [0, Math.PI / 2, Math.PI, -Math.PI / 2] : [0, Math.PI], soft = src.userData.soft || !grip && !src.userData.shop351, tilts = grip === "up" && !src.userData.soft ? [0, .18, .36, .55] : [0];
    let best = null;
    for (const rl of grip === "up" ? [0] : [0, Math.PI]) for (const yw of yaws) for (const tl of tilts) {
      rot.makeRotationFromEuler(E.set(-tl, 0, 0)).multiply(new Oe().makeRotationZ(rl)).multiply(new Oe().makeRotationY(yw)).multiply(base); const X1 = [], Y1 = [], Z1 = []; let zm = 9, xa = 0, za = -9;
      for (const p of P0) { v.copy(p).sub(c).applyMatrix4(rot).multiplyScalar(k); X1.push(v.x); Y1.push(v.y); Z1.push(v.z); zm = Math.min(zm, v.z); za = Math.max(za, v.z); xa = Math.max(xa, Math.abs(v.x)); }
      // ขอบหลังตรงกลางปาก (ไม่ใช่มุมที่ยื่นออกข้าง)
      // (ข้ามหลอด ช้อน ฝาฟอยล์ ที่เป็นเส้น/แผ่นบาง ไม่ใช่ตัวที่งับ)
      const cz = []; for (let i = 0; i < X1.length; i++) if (!P0[i].nb && Math.abs(X1[i]) < .055 * q) cz.push(Z1[i]); cz.sort((a, b) => a - b); const zc = cz.length > 20 ? cz[Math.floor(cz.length * .02)] : zm;
      for (const s0 of soft || src.userData.round ? [.06, .075, .09, .11, .13] : [.045, .06, .075, .09]) {
        const s = Math.min(s0 * q, (za - zm) * .62), front = s + (C.frontZ - C.lipZ) * q, BN = 10, b1 = new Array(BN).fill(-9), b2 = new Array(BN).fill(-9); let bot = 9, wx = 0; for (let i = 0; i < X1.length; i++) { if (P0[i].nb) continue; const z1 = Z1[i] - zc, ax = Math.abs(X1[i]); if (z1 < front && ax < hw) { const k = Math.min(BN - 1, Math.floor((X1[i] / hw + 1) / 2 * BN)), B = z1 < front * .5 ? b1 : b2; B[k] = Math.max(B[k], Y1[i]); wx = Math.max(wx, ax); } if (z1 < s + .004 && ax < .095 * q) bot = Math.min(bot, Y1[i]); }
        // ความสูงผิวบน: ดูทีละช่องตามแนวกว้าง แล้วใช้ช่องที่สูงเกือบสุด (ยอดแหลมเดี่ยว ๆ ให้ริมฝีปากโอบ ไม่ยกทั้งปาก)
        const hi = (B) => { const v = B.filter((y) => y > -8).sort((a, b) => b - a); return v.length ? v[Math.min(v.length - 1, Math.floor(v.length * .25))] : -9; }, t1 = hi(b1), t2 = hi(b2), top = Math.max(t1, t2);
        if (top < -8 || bot > 8) continue; const t = top - bot, yt = nY + Math.min(C.maxY, C.flewY + .30 * t / q) * q; let J1 = .22; while (J1 < 1.02 && lip(J1)[0] > yt - t) J1 += .01;
        const L = lip(J1), over = Math.max(0, L[0] - (yt - t)) / q; let hit = 0; const dy = Math.min(L[0], yt - t) - bot, dz = L[1] - s - zc; for (let i = 0; i < X1.length; i += 3) { const y1 = Y1[i] + dy, z1 = Z1[i] + dz; if (y1 < L[0] - .045 * q && z1 < nZ + C.chestZ * q) hit++; if (y1 > nY - .075 * q && z1 < nZ + .22 * q) hit += z1 < nZ + .05 * q ? 3 : 1; }
        const score = over * 26 + tl * .16 + Math.abs(s0 - (soft || src.userData.round ? .10 : .07)) * 2 + J1 * .16 + hit / X1.length * 6 + Math.max(0, (za - zm) / Math.max(xa * 2, .01) - 1.05) * .45 + (yw ? .035 : 0) + (yw === Math.PI ? .015 : 0) + (rl ? .02 : 0) + Math.max(0, top - Math.max(...b1.slice(3, 7), ...b2.slice(3, 7))) / q * 4;
        if (!best || score < best.score) best = { pf: b1.map((y, i) => Math.max(y, b2[i])), hw, score, over, rot: rot.clone(), t, bot, zc, s, J: J1, yt, t1: t1 < -8 ? top : t1, t2: t2 < -8 ? top : t2, wx, top, front, tl, yw, hit };
      }
    }
    if (!best) return { T: new Oe().makeTranslation(0, r.M.noseY - .1 * r.M.H, r.M.noseZ - .04 * r.M.L).multiply(new Oe().makeScale(...[0, 1, 2].map(() => size / Math.max(sz.x, sz.y, sz.z, .02)))), J: .4, lip: new Kt(0, 0, 0, 0), fit: null };   // ไม่มีผิวให้วัด (โมเดลยังไม่มา): ไม่ให้เกมหยุด
    if (best.over > .006 && !soft && !src.userData.small351) { const f = Math.max(.62, (best.t - best.over * q) / best.t); src.userData.small351 = 1; const o = ccsBiteFit(r, src, size * f); delete src.userData.small351; return o; }   // ชิ้นหนาเกินปาก → ย่อให้งับได้จริง
    const J1 = best.J, L = lip(J1), dy = Math.min(L[0], best.yt - best.t) - best.bot, dz = L[1] - best.s - best.zc, a = -J1 * .285;
    // ตอนวาด ของจะหมุนไปกับขากรรไกรล่าง → หมุนกลับไว้ก่อน ให้ลงตำแหน่งที่คำนวณพอดี
    const T = new Oe().makeTranslation(0, pvY + C.fixY * q, pvZ + C.fixZ * q).multiply(new Oe().makeRotationX(a)).multiply(new Oe().makeTranslation(0, dy - pvY, dz - pvZ)).multiply(best.rot).multiply(new Oe().makeTranslation(-c.x * 0, 0, 0)).multiply(new Oe().makeScale(k, k, k)).multiply(new Oe().makeTranslation(-c.x, -c.y, -c.z));
    const zb = dz + best.zc, sl = Math.max(-.4, Math.min(1.6, (best.t2 - best.t1) / (best.front * .5)));
    return { T, J: J1, lip: new Kt(best.t1 + dy - .003, sl, best.wx, zb + best.front * .25), fit: best, C: ccsBiteArc(best) };
  }
  // v391: ผิวบนของชิ้นที่คาบลาดลงข้างแค่ไหน (ขนมปังกลมลาดมาก แท่งยาวแทบไม่ลาด) → ริมฝีปากบนโค้งตาม ไม่เป็นขอบตรงสี่เหลี่ยม
  function ccsBiteArc(b) { const n = b.pf.length, c = Math.max(...b.pf.slice(n / 2 - 1, n / 2 + 1)); let d = 0, m = 0; b.pf.forEach((y, i) => { const x = Math.abs((i + .5) / n * 2 - 1) * b.hw; if (y < -8 || x < b.wx * .55 || x > b.wx) return; d += Math.max(0, c - y) / (x / b.wx) ** 2; m++; }); return Math.max(.018, Math.min(.085, m ? d / m : .03)); }
  function ccsBakeMouth(r, src, size) {
    let pm = r.poseMesh,
      M = r.M,
      fe = r.faceI?.e,
      x0 = fe ? (fe[0][0] + fe[1][0]) / 2 : 0,
      g = new J();
    src.updateMatrixWorld(!0);
    pm.material.userData.ccsBiteAt ??= new H(x0, M.noseY - 0.09 * M.H, M.noseZ - 0.06 * M.L);
    ccsLipAttr(r);
    const B = ccsBiteFit(r, src, size), T = B.T.premultiply(new Oe().makeTranslation(x0, 0, 0));
    src.traverse((o) => {
      if (!o.isMesh || !o.geometry || o.isInstancedMesh) return;
      let geo = o.geometry.clone();
      for (const n of ["position", "normal"]) {   // โมเดลบางตัวเก็บพิกัดแบบบีบอัด (int16 normalized) → แปลงเป็น float ก่อนย้าย ไม่งั้นค่าถูกตัดที่ ±1 (ยืดเป็นแท่ง)
        let at = geo.attributes[n];
        if (!at || (!at.normalized && !at.isInterleavedBufferAttribute && at.array instanceof Float32Array)) continue;
        let f = new Float32Array(at.count * 3);
        for (let i = 0; i < at.count; i++) ((f[i * 3] = at.getX(i)), (f[i * 3 + 1] = at.getY(i)), (f[i * 3 + 2] = at.getZ(i)));
        geo.setAttribute(n, new Je(f, 3));
      }
      geo.attributes.normal || geo.computeVertexNormals();   // โมเดลที่ไม่มีทิศผิว (เช่นพิซซ่าของเล่น) เดิมคาบแล้วเป็นก้อนดำ
      geo.applyMatrix4(new Oe().multiplyMatrices(T, o.matrixWorld));
      let m0 = Array.isArray(o.material) ? o.material[0] : o.material,
        sm = m0?.isMeshStandardMaterial ? m0 : new X({ color: m0?.color ?? 16777215, map: m0?.map ?? null, roughness: 0.7 }),
        m = new R(geo, ccsCarryMat(sm, pm));
      ((m.frustumCulled = !1), (m.castShadow = !1), g.add(m));
    });
    r.ccsCarryJ = B.J; g.userData.bite = B.lip; g.userData.biteC = B.C ?? 0;
    return ((g.name = "ccsCarry"), pm.add(g), g);
  }
  function ccsHoldStart(k, l, fx, ex) {
    if (typeof ccsJobHas == "function" && ccsJobHas()) return void De("🐾 คาบของงานอยู่ ส่งให้เสร็จก่อนนะ", 1800);
    let r = Le[0]?.rig,
      pm = r?.poseMesh;
    if (!r?.chowF || !pm?.material?.onBeforeCompile || typeof ccsAccMat != "function") return void (fx && ccsItemFxX(k, ex));
    if (CCS_BZ_GLB[k] && !CCS_FRESH351[k] && !ccsBzGlbC.get(CCS_BZ_GLB[k])?.scene && ccsHoldStart.w !== 2) {   // v351: โมเดลยังโหลดไม่เสร็จ → รอแป๊บเดียวแล้วคาบ
      const go = () => { ccsHoldStart.w = 2; try { ccsHold || ccsHoldStart(k, l, fx, ex); } finally { ccsHoldStart.w = 0; } };
      if (!ccsHoldStart.w) { ccsHoldStart.w = 1; Promise.race([ccsShopModelLoad(k), new Promise((q) => setTimeout(q, 4000))]).then(go); }
      return;
    }
    ccsCarryDrop(r, !0);
    const pre = ccsPreTake(k, r);   // v373: ฉากทำอาหารเตรียมชิ้นที่คาบไว้ให้แล้ว → ใส่ปากได้ทันทีไม่กระตุก
    let kind = ccsItemKind(k),
      big = ccsHoldBig(k, l),
      src = pre ? pre.src : ccsItemSrc(k, ex),
      g = pre ? pre.g : ccsBakeMouth(r, src, (src.userData.card ? 0.17 : 0.21) * big);
    ((ccsHold = { k, l, fx, ex, kind, big, src, g, ph: "carry", t: 0, still: 0, pt: 0, walk: 0, need: ex?.buy ? 3.2 : 0 }), (r.ccsCarryM = g), (r.ccsCarryT = 1e9), ke("pop"));
    if(k===CCS_CAT_PACK){De("🐱 คาบอาหารแมวอยู่ เดินไปหาแมวแล้วกดให้อาหาร",3200);return;}
    let nm = ccsItemName(l), wk = ex?.buy ? "พาเดินไปสักพักแล้วหยุด" : "หยุดเดินตรงที่อยากให้วาง";
    De(
      kind === "food"
        ? src.getObjectByName?.("ccsStraw") ? `${ccsItemIcon(l)} น้องคาบแก้ว${nm}แล้ว · ${wk} แล้วน้องจะก้มดูดหลอด` : Se ? `${ccsItemIcon(l)} น้องคาบ${nm}แล้ว · เดินออกจากร้านไปสักพักแล้วหยุด น้องจะวางลงพื้นแล้วกิน` : `${ccsItemIcon(l)} น้องคาบ${nm}แล้ว · ${wk} น้องจะวางลงกินเอง`
        : `${ccsItemIcon(l)} น้องคาบ${nm}แล้ว · กดปุ่มเหลือง "วางตรงนี้" ตรงไหนก็ได้ หรือคาบกลับบ้านแล้วหยุด จะวางไว้ในบ้านให้กัดเล่นได้ตลอด`,
      3200,
    );
  }
  function ccsHoldBig(k, l) { const kind = ccsItemKind(k); return kind === "toy" ? 1.38 : /ขนมปัง/.test(l ?? k) ? 1.6 : /เรือซาชิมิ/.test(k + (l ?? "")) || k === "dk:sashimi" ? 1.3 * 1.6 : 1.3; }
  // v373: ปั้นชิ้นที่จะคาบล่วงหน้า (วัดปาก + ย้ายพิกัด + เตรียม shader) ระหว่างที่คนขายกำลังทำ
  var ccsPre = null;
  function ccsPreMake(k, l, ex) {
    const r = Le[0]?.rig; if (!r?.poseMesh || typeof ccsAccMat != "function" || ccsPre?.k === k && ccsPre.r === r) return; ccsPreDrop();
    const J0 = r.ccsCarryJ, src = ccsItemSrc(k, ex); if (!src) return; const g = ccsBakeMouth(r, src, (src.userData.card ? 0.17 : 0.21) * ccsHoldBig(k, l)), J1 = r.ccsCarryJ; g.removeFromParent(); r.ccsCarryJ = J0; ccsPre = { k, r, src, g, J: J1, ok: ccsWarm(g) };
  }
  function ccsPreDrop() { ccsPre?.g.traverse((o) => o.isMesh && o.geometry.dispose()); ccsPre = null; }
  function ccsPreTake(k, r) { const P = ccsPre; if (!P) return null; if (P.k !== k || P.r !== r) { ccsPreDrop(); return null; } ccsPre = null; r.poseMesh.add(P.g); r.ccsCarryJ = P.J; return P; }
  function ccsAtHome() {
    return !!(typeof Rn != "undefined" && Rn && Se === Rn);
  }
  // ปุ่มเหลือง: วางของเล่นตรงนี้ · ในบ้านใกล้ของเล่นที่วางไว้ → กัดเล่น
  function ccsHoldAction(d) {
    let cA = onsAction(d) ?? ftnAction(d) ?? frmAction(d) ?? glfAction(d) ?? gymAction(d) ?? cafAction(d) ?? hpAction(d) ?? alyAction(d) ?? cmpAction(d) ?? (typeof ccsClinicAction == "function" ? ccsClinicAction(d) : null) ?? (typeof ccsPadAction == "function" ? ccsPadAction(d) : null) ?? (typeof ccsCompAction == "function" ? ccsCompAction(d) : null);
    if (cA) return cA;
    let h = ccsHold;
    if(h?.k===CCS_CAT_PACK){
      const cat=ccsNearbyFeedCat(d.pos);
      return cat ? [`🐱 ป้อนอาหารให้${cat.n}`,()=>ccsDeliverCatFood(cat)] : null;
    }
    if (h && h.ph === "carry" && h.kind === "toy" && h.free) return [`🎾 กัดสะบัดแล้วเหวี่ยง ${ccsItemName(h.l)}`, () => ccsHoldToss()];   // v205: คาบอยู่ → โยนเล่นได้ทุกที่
    if (h && h.ph === "carry" && h.kind === "toy" && (!Se || ccsAtHome())) return [`🐾 วาง${ccsItemName(h.l)}ตรงนี้ ให้น้องกัดเล่น`, () => ccsHoldPlace()];
    if (ccsPlay) return null;
    if (!h && ccsAtHome() && ccsHomeToys) {
      let best = null, bd = 1.15;
      for (let t of ccsHomeToys) {
        let q = Math.hypot(t.w.position.x - d.pos.x, t.w.position.z - d.pos.z);
        q < bd && !t.busy && ((bd = q), (best = t));
      }
      if (best) return [`🐾 คาบ${ccsItemName(best.l)} (พาไปไหนก็ได้ แล้วกดโยนเล่น)`, () => ccsHomeToyCarry(best)];   // v205: คาบอย่างเดียว ดึงออกจากมุมอับได้
    }
    return null;
  }
  function ccsHoldPlace() {
    let h = ccsHold;
    h && h.k!==CCS_CAT_PACK && h.ph === "carry" && ((h.ph = "drop"), (h.pt = 0), ccsActPose("drop", 1.1));   // v321: ท่าวางยาวกว่าช่วงวาง (0.95 วิ) ไม่ให้เงยหัวแว้บก่อนเริ่มกิน
  }
  function ccsGroundY(r) {
    return r.root.position.y;
  }
  function ccsHoldTick(r, e) {
    ccsCrumbTick(e);
    ccsPlayTick(r, e);
    ccsPrintsTick(r, e);
    ccsSleepTick(r, e);
    ccsPickTick(e);
    ccsSeaTick(r, e);
    ccsHomeToysTick(r, e);
    ccsRollTick(e);
    let h = ccsHold;
    if (!h||h.k===CCS_CAT_PACK) return;
    h.t += e;
    let d = Le[0];
    if (h.ph === "carry") {
      let mv = (d.spd ?? 0) > 0.3 || (j.jy ?? 0) > 0.01,
        okHere = h.kind === "food" ? !Se : ccsAtHome();
      // v373: ของที่เพิ่งซื้อ คาบไว้จนผู้เล่นพาเดินสักพัก (รวม ~3 วินาที) แล้วพอหยุดเดินค่อยวางลงกินเอง
      mv && okHere && !Ed && (h.walk = (h.walk ?? 0) + e);
      if (h.kind === "food" && h.need && (h.walk ?? 0) < h.need) { h.still = 0; return; }
      h.free || ((h.still = mv || !okHere || j.sleeping ? 0 : h.still + e), (h.still > (h.kind === "food" ? 0.6 : 0.9) || (h.t > (h.kind === "food" ? 25 : 90) && !mv && !(Se && !ccsAtHome()))) && ccsHoldPlace());
    } else if (h.ph === "drop") {
      h.pt += e;
      if (h.pt > 0.42 && h.g) {
        (h.g.parent?.remove(h.g), h.g.traverse((o) => o.isMesh && o.geometry.dispose()), r.ccsCarryM === h.g && (r.ccsCarryM = null), (h.g = null));
        let w = ccsPlaceWorld(r, h.src, h.big, h.kind === "food" ? .58 : .38);
        ((h.w = w), (h.ws = w.scale.x), (h.wy = w.position.y), (h.wr = w.rotation.y), (h.home = ccsAtHome()), ke("pop"));
      }
      h.pt > 0.95 &&
        (h.kind !== "food" && h.w && ccsPlayStart({ w: h.w, k: h.k, l: h.l, ex: h.ex, hold: h })
          ? (h.ph = "play")   // v198: ของเล่น → คาบขึ้นมาเล่น (สะบัด/โยนแล้ววิ่งไปเก็บ/เคี้ยว) ไม่ก้มหัวทับของบนพื้น
          : ((h.ph = "use"), (h.pt = 0), (h.bt = 0.25), h.w && ((h.straw = h.w.getObjectByName("ccsStraw") ?? null), (h.liq = h.w.getObjectByName("ccsLiq") ?? null), (h.liqS = h.liq?.scale.y ?? 1)), ccsActPose(h.kind === "food" ? "eatfloor" : "chewtoy", h.kind === "food" ? 99 : 3.6)));   // v321: ก้มกินค้างไว้จนอาหารหมดจริง (ปล่อยท่าใน ccsHoldEnd)
    } else if (h.ph === "use") {
      let w = h.w,
        dur = h.kind === "food" ? 3.4 : 3.6;
      // v321: ถ้าเดินออก (โยกจอย/กดเดิน) ระหว่างกิน → หยุดนับเวลาและคำ อาหารรออยู่บนพื้น · หยุดใกล้ ๆ แล้วน้องหันกลับมาก้มกินต่อจนหมด
      if (w && h.kind === "food" && ccsEatAway(r, h, w, d, e)) return;
      h.pt += e;
      if (w && h.kind === "food") {
        // v195: กินทีละคำตามจังหวะงับ — รอยกัดแหว่งจากขอบ + เศษร่วง (ไม่หายวับ)
        (h.nb ?? 0) < 6 && (h.bt -= e) < 0 && ((h.bt = 0.5), h.straw ? ccsSip(w, h) : ccsBite(w, h));   // v322: แก้วน้ำปั่น → ก้มดูดหลอด น้ำลดลงทีละอึก
        ccsFaceCam(w, h);
      } else if (w) ((w.rotation.z = Math.sin(h.pt * 9) * 0.35), (w.rotation.y = h.wr + Math.sin(h.pt * 3) * 0.5), (w.position.y = h.wy + Math.abs(Math.sin(h.pt * 6)) * 0.035));
      h.pt > dur && ccsHoldEnd();
    }
  }
  // v321: เลิกท่าก้มกิน (ตอนอาหารหมดแล้ว) → hT คืนท่าปกติเองเฟรมถัดไป
  function ccsEatPoseOff(r) {
    let o = r && B6.get(r);
    r && gp(r) === "eatfloor" && o && ((o.it = 0), (o.end = 0), (r.ccsNext = null));
  }
  // v321: น้องเดินออกตอนกินยังไม่หมด → รอ (ไม่นับเวลา/ไม่กัด) · หยุดใกล้อาหาร → หันกลับมาก้มกินต่อ · เดินไปไกลมาก → ทิ้งไว้ไม่ได้ กินให้จบเลย
  function ccsEatAway(r, h, w, d, e) {
    let mv = (d.spd ?? 0) > 0.3 || (j.jy ?? 0) > 0.01,
      sc = (r.root.scale.x || 0.8) / 0.8,
      dx = w.position.x - d.pos.x,
      dz = w.position.z - d.pos.z,
      far = Math.hypot(dx, dz);
    // v390: คำสุดท้ายหมดจานแล้ว เดินต่อได้เลย (เดิมยังนับเวลาต่ออีก .65 วิ พอหยุดเดินน้องโดนดึงกลับไปก้มกินจานเปล่า หันกลับ 180 องศาในเฟรมเดียว)
    if ((h.nb ?? 0) >= 6) { if (mv || h.away) return (ccsHoldEnd(), !0); return !1; }
    if (h.back) {   // v390: เดินกลับมาหาจานเอง (ccsAutoMove พาเดิน) แล้วค่อย ๆ หันหน้าเข้าจาน
      h.back.t += e;
      const B = h.back, L = Math.hypot(B.x - d.pos.x, B.z - d.pos.z), yw = Math.atan2(dx, dz);
      if (L > .14 && B.t < 1.8) return !0;
      const df = ccsWrapA(yw - (r.yaw ?? 0)), st = Math.max(-e * 7, Math.min(e * 7, df));
      B.on = 1; d.spd = 0; d.dir = r.yaw = (r.yaw ?? 0) + st;
      const k = Math.min(1, e * 10); d.pos.x += (B.x - d.pos.x) * k; d.pos.z += (B.z - d.pos.z) * k;
      if (Math.abs(df) > .06 || L > .03 && B.t < 3) return !0;
      h.back = null; h.away = 0; ccsActPose("eatfloor", 99);
      return !0;
    }
    if (mv || gp(r) !== "eatfloor") {
      if (!h.away) ((h.away = 1), (h.awayT = 0));
      h.awayT += e;
      if (mv) return ((h.stopT = 0), !0);
      if (far > 4 * sc) return (ccsHoldEnd(), !0);
      if (far > 1.1 * sc) return (h.awayT > 1.2 && !h.awayMsg && ((h.awayMsg = 1), De("🍽️ น้องยังกินไม่หมด · เดินกลับไปหยุดข้างอาหาร น้องจะกินต่อจนหมดจาน", 2400)), !0);
      if ((h.stopT = (h.stopT ?? 0) + e) < .3) return !0;
      const L = Math.max(far, .05), fw = .58 * sc;
      h.back = { x: w.position.x - dx / L * fw, z: w.position.z - dz / L * fw, t: 0 };
      return !0;
    }
    return !1;
  }
  function ccsPlaceWorld(r, src, big = 1, fw = 0.38) {
    let rr = r.root,
      yaw = r.yaw ?? 0,
      sc = (rr.scale.x || 0.8) / 0.8,
      d = Le[0];
    src.updateMatrixWorld(!0);
    let bb = new mt().setFromObject(src),
      sz = bb.getSize(new H()),
      c = bb.getCenter(new H()),
      k = (0.24 * big * sc) / Math.max(sz.x, sz.y, sz.z, 1e-3),
      w = new J();
    (src.position.sub(c), w.add(src), w.scale.setScalar(k));
    const x = d.pos.x + Math.sin(yaw) * fw * sc, z = d.pos.z + Math.cos(yaw) * fw * sc;
    w.userData.floorY = (Se ? ccsGroundY(r) : b4(x,z)) + .008;
    w.userData.halfHeight = sz.y * .5;
    (w.position.set(x, w.userData.floorY + w.userData.halfHeight * k, z), (w.rotation.y = yaw + (src.userData.card ? Math.PI : 0.4)));
    return (w.traverse((o) => o.isMesh && ((o.castShadow = !0), (o.userData.noOcc = !0))), K.add(w), (w.userData.src = src), w);
  }
  function ccsFaceCam(w, h) {
    if (!h.src.userData.card || typeof Lt == "undefined") return;
    w.rotation.y = Math.atan2(Lt.position.x - w.position.x, Lt.position.z - w.position.z);
  }
  // กัด 1 คำ: การ์ด = ลบวงรอยฟันจากขอบบนลงมา · โมเดล 3D = เล็กลงทีละคำ + บิดนิด ๆ
  function ccsBite(w, h) {
    let cd = h.src.userData.card,
      n = (h.nb = (h.nb ?? 0) + 1),
      last = n >= 6;
    if (cd) {
      let g = cd.ag;
      g.fillStyle = "#000";
      let y = 4 + (n - 1) * 11.5;
      for (let q = 0; q < 3; q++) (g.beginPath(), g.arc(8 + Math.random() * 48, y + Math.random() * 6, 9 + Math.random() * 6, 0, 7), g.fill());
      last && g.fillRect(0, 0, 64, 64);
      cd.A.needsUpdate = !0;
    } else {
      w.scale.setScalar(h.ws * Math.max(.20, 1 - n * .135));
      last && (w.visible = !1);   // v321: คำสุดท้าย = หมดจาน (เดิมเหลือชิ้น 20% ค้างบนพื้นตอนน้องเงยหน้า)
      if (w.userData.floorY !== undefined) w.position.y = w.userData.floorY + w.scale.y * w.userData.halfHeight;
      w.rotation.y += (Math.random() - .5) * .22;
    }
    ccsCrumbsAt(w.parent === K ? w.position : w.getWorldPosition(new H()), h, last ? 7 : 4);
  }
  function ccsCrumbColor(h) {
    if (h.cc) return h.cc;
    let col = new ae(13404230),
      cd = h.src.userData.card;
    try {
      if (cd?.tex?.userData?.cv) {
        let dt = cd.tex.userData.cv.getContext("2d").getImageData(64, 64, 128, 128).data, r = 0, g = 0, b = 0, n = 0;
        for (let q = 0; q < dt.length; q += 64) dt[q + 3] > 128 && ((r += dt[q]), (g += dt[q + 1]), (b += dt[q + 2]), n++);
        n && col.setRGB(r / n / 255, g / n / 255, b / n / 255, Ye);
      } else h.src.traverse((o) => {
        if (!o.isMesh || !o.material?.color) return;
        col.copy(o.material.color); const im = o.material.map?.image, uv = o.geometry.attributes.uv, ps = o.geometry.attributes.position;   // v351: โมเดลร้านเก็บสีในภาพ → อ่านสีผิวด้านบนของอาหาร
        if (!im || !uv) return; let bi = 0; for (let i = 0; i < ps.count; i += 7) ps.getY(i) > ps.getY(bi) && (bi = i);
        const cv = document.createElement("canvas"); cv.width = cv.height = 1; const g = cv.getContext("2d"), u = uv.getX(bi) - Math.floor(uv.getX(bi)), v = uv.getY(bi) - Math.floor(uv.getY(bi));
        g.drawImage(im, Math.min(im.width - 1, u * im.width), Math.min(im.height - 1, (o.material.map.flipY ? 1 - v : v) * im.height), 1, 1, 0, 0, 1, 1); const d = g.getImageData(0, 0, 1, 1).data; d[3] && col.setRGB(d[0] / 255, d[1] / 255, d[2] / 255, Ye);
      });
    } catch (e) {}
    return (h.cc = new X({ color: col, roughness: 0.9 }));
  }
  function ccsCrumbsAt(p, h, n) {
    let m = ccsCrumbColor(h);
    for (let q = 0; q < n; q++) {
      let c = new R(new ee(1, 1, 1), m),
        s2 = 0.012 + Math.random() * 0.014;
      (c.scale.set(s2, s2 * 0.7, s2), c.position.set(p.x + (Math.random() - 0.5) * 0.12, p.y + 0.05, p.z + (Math.random() - 0.5) * 0.12), K.add(c));
      ccsCrumbs.push({ c, vx: (Math.random() - 0.5) * 0.8, vy: 0.6 + Math.random() * 0.8, vz: (Math.random() - 0.5) * 0.8, y0: ccsGroundY(Le[0].rig) + s2 * 0.35, t: 2 + Math.random() });
    }
  }
  function ccsCrumbTick(e) {
    for (let k = ccsCrumbs.length - 1; k >= 0; k--) {
      let o = ccsCrumbs[k],
        c = o.c;
      ((o.vy -= 9.8 * e), (c.position.x += o.vx * e), (c.position.z += o.vz * e), (c.position.y = Math.max(o.y0, c.position.y + o.vy * e)));
      c.position.y <= o.y0 && ((o.vx *= 0.6), (o.vz *= 0.6), (o.vy = 0));
      ((o.t -= e), o.t < 0.5 && c.scale.multiplyScalar(Math.max(0.5, 1 - e * 4)));
      o.t < 0 && (K.remove(c), c.geometry.dispose(), ccsCrumbs.splice(k, 1));
    }
  }
  function ccsHoldEnd() {
    let h = ccsHold,
      r = Le[0]?.rig;
    if (!h) return;
    ccsHold = null;
    h.kind === "food" && ccsEatPoseOff(r);   // v321
    (h.g && (h.g.parent?.remove(h.g), h.g.traverse((o) => o.isMesh && o.geometry.dispose())), r && r.ccsCarryM === h.g && (r.ccsCarryM = null));
    if(h.k===CCS_CAT_PACK)return;
    if (h.w)
      if (h.kind === "food") K.remove(h.w);
      else if (h.home) ((h.w.rotation.z = 0), (h.w.position.y = h.wy), ccsHomeToyAdd(h.k, h.l, h.w, h.ex));   // ของเล่นในบ้าน → วางทิ้งไว้ กัดเล่นได้ตลอด
      else ccsDropped.push({ g: h.w, vy: 0, t: 1.4, y0: h.wy });
    (h.fx && ccsItemFxX(h.k, h.ex), rt(h.kind === "food" ? (h.straw ? "🥤 ชื่นใจ!" : "😋 อร่อย!") : "🐾 สนุกจัง!", Le[0].pos.clone().setY(1.4), "cool"), ccsDogSay?.("happy"), Ei(), _t(z));
    h.kind === "food" && r?.ccsA && ((r.ccsA.lk = 0.6));   // กินเสร็จเลียปาก
    h.kind === "food" && typeof ccsDailyEv == "function" && (ccsDailyEv("eat"), z.life?.pers === "foodie" && mi(8, 0));   // v217
  }
  function ccsItemFxX(k, ex) {
    if (k.startsWith("st:")) return void (mi(ex?.food ?? 0, ex?.drink ?? 0), ex?.energy && (z.energy = Math.min(100, (z.energy ?? 0) + ex.energy)));
    ccsItemFx(k);
  }
  // ---- ของเล่นที่วางไว้ในบ้าน (บันทึกในเซฟ) ----
  function ccsHomeToyAdd(k, l, w, ex) {
    let L = ccsHomeToys ?? (ccsHomeToys = []),
      list = z.homeToys ?? (z.homeToys = []);
    for (; L.length >= CCS_HOMETOY_MAX; ) {
      let o = L.shift();
      (K.remove(o.w), list.shift());
    }
    let rec = { k, l, x: +w.position.x.toFixed(3), y: +w.position.y.toFixed(3), z: +w.position.z.toFixed(3), r: +w.rotation.y.toFixed(2), s: +w.scale.x.toFixed(4), ...(CCS_BZ_GLB[k] ? { g: 1 } : {}) };
    (list.push(rec), L.push({ ...rec, w, cd: 0 }), _t(z));
  }
  function ccsHomeToysTick(r, e) {
    if (!ccsHomeToys) {
      if (typeof Rn == "undefined" || !Rn) return;
      const need = (z.homeToys ?? []).filter((rec) => CCS_BZ_GLB[rec.k] && !ccsBzGlbC.get(CCS_BZ_GLB[rec.k])?.scene);   // v351: รอโมเดลร้านของชิ้นที่วางไว้ในบ้าน
      if (need.length && !(ccsHomeToysTick.w > 400)) { ccsHomeToysTick.w = (ccsHomeToysTick.w ?? 0) + 1; for (const rec of need) ccsShopModelLoad(rec.k); return; }
      ccsHomeToys = [];
      z.homeToys = (z.homeToys ?? []).filter((rec) => ccsMenuLook(rec.k, rec).t === "model" || /^(plush:|toy:|chew$|cab:)/.test(rec.k));   // v203: ของที่เคยวางเป็นแผ่นการ์ด (ไม่มีโมเดล) เอาออก
      for (let rec of z.homeToys) {
        let src = ccsItemSrc(rec.k, rec);
        src.updateMatrixWorld(!0);
        let bx = new mt().setFromObject(src), c = bx.getCenter(new H()),
          w = new J();
        // v390: คิดขนาดจากโมเดลปัจจุบันทุกครั้งที่เข้าเกม (เดิมใช้ตัวคูณที่เซฟไว้ตอนยังเป็นโมเดลเก่า พอเปลี่ยนโมเดลแล้วลูกบอลกลายเป็นยักษ์คับบ้าน)
        { const q = bx.getSize(new H()); rec.s = +((0.24 * 1.15 * ccsHoldBig(rec.k, rec.l)) / Math.max(q.x, q.y, q.z, 1e-3)).toFixed(4); rec.y = +(q.y * .5 * rec.s + .008).toFixed(3); rec.s15 = rec.g = 1; }
        (src.position.sub(c), w.add(src), w.scale.setScalar(rec.s), w.position.set(rec.x, rec.y, rec.z), (w.rotation.y = rec.r), w.traverse((o) => o.isMesh && ((o.castShadow = !0), (o.userData.noOcc = !0))), K.add(w));
        ccsHomeToys.push({ ...rec, w, cd: 0 });
      }
    }
    for (let t of ccsHomeToys) {
      t.cd > 0 && (t.cd -= e);
      if (t.play > 0) {
        t.play -= e;
        let q = 3.6 - t.play;
        ((t.w.rotation.z = t.play > 0 ? Math.sin(q * 9) * 0.35 : 0), (t.w.position.y = t.y + (t.play > 0 ? Math.abs(Math.sin(q * 6)) * 0.035 : 0)));
      }
    }
  }
  // v205: คาบของเล่นในบ้านขึ้นมาอย่างเดียว (ไม่เริ่มเล่นเอง) — พาเดินออกจากมุมอับได้อิสระ
  function ccsHomeToyCarry(t) {
    let i = ccsHomeToys.indexOf(t);
    if (i < 0) return;
    (ccsHomeToys.splice(i, 1), z.homeToys?.splice(i, 1), K.remove(t.w), _t(z));
    ccsActPose("eatfloor", 0.5);
    ccsHoldStart(t.k, t.l, !1, t);
    ccsHold && ((ccsHold.free = 1), De(`🐾 คาบ${ccsItemName(t.l)}แล้ว · พาเดินไปไหนก็ได้ กดปุ่มเหลืองเมื่ออยากโยนเล่น`, 2600));
  }
  // โยนของที่คาบอยู่ → เข้าโหมดเล่น (ลอยไป/กลิ้ง → วิ่งไปเก็บ สะบัด กัด) · จบแล้ววางไว้ตรงนั้น (ในบ้าน = เก็บเป็นของเล่นในบ้าน)
  function ccsHoldToss() {
    let h = ccsHold, r = Le[0]?.rig;
    if (!h || !r || h.ph !== "carry") return;
    let w = ccsPlaceWorld(r, h.src, h.big, h.kind === "food" ? .58 : .38);
    w.visible = !1;
    ((h.w = w), (h.ws = w.scale.x), (h.wy = w.position.y), (h.wr = w.rotation.y), (h.home = ccsAtHome()));
    if (!ccsPlayStart({ w, k: h.k, l: h.l, ex: h.ex, hold: h })) return void ((w.visible = !0), ccsHoldEnd());
    let o = ccsPlay;
    ((h.ph = "play"), (h.g = null), (o.inM = !0), (o.first = !1), (o.force = "biteSwing"), (o.n += 1), ccsPlayNext(r, o));
    ke("pop");
  }
  function ccsHomeToyPlay(t) {
    let d = Le[0];
    if (!ccsPlayStart({ w: t.w, k: t.k, l: t.l, ex: t, home: t })) return;
    ke("pop");
    t.cd <= 0 && ((t.cd = 60), (z.energy = Math.min(100, (z.energy ?? 0) + 8)), rt("🐾 สนุกจัง! +8💪", d.pos.clone().setY(1.4), "cool"), Ei(), _t(z));
  }
  // v205: ลูกบอลกลิ้งบนพื้น — หมุนรอบแกนตั้งฉากทิศกลิ้ง (มุม = ระยะ/รัศมี) · แรงเสียดทานค่อย ๆ ช้าลง · ชนผนัง/ของเด้งกลับ · คืน true = ยังกลิ้งอยู่
  var ccsRollAx = null,
    ccsRollers = [];
  // ลูกบอลที่ยังกลิ้งค้างหลังเลิกเล่น / เพื่อนเอาจมูกดุน → กลิ้งต่อจนหยุดเอง แล้วบันทึกตำแหน่งของเล่นในบ้าน
  function ccsRollAdd(w, vx, vz) {
    let bb = new mt().setFromObject(w), s = bb.getSize(new H()), rad = Math.max(s.x, s.y, s.z) / 2;
    ccsRollers = ccsRollers.filter((q) => q.w !== w);
    ccsRollers.push({ w, v: new H(vx, 0, vz), rad, hh: s.y / 2 });
  }
  function ccsRollTick(e) {
    for (let k = ccsRollers.length - 1; k >= 0; k--) {
      let q = ccsRollers[k];
      if (!q.w.parent || ccsPlay?.w === q.w || ccsBallRoll(q.w, q.v, q.rad, q.hh, e)) continue;
      ccsRollers.splice(k, 1);
      let i = (ccsHomeToys ?? []).findIndex((t) => t.w === q.w);
      if (i >= 0) {
        let t = ccsHomeToys[i], rec = z.homeToys?.[i];
        ((t.x = +q.w.position.x.toFixed(3)), (t.z = +q.w.position.z.toFixed(3)), rec && ((rec.x = t.x), (rec.z = t.z)), _t(z));
      }
    }
  }
  function ccsBallRoll(w, v, rad, hh, e) {
    let sp = Math.hypot(v.x, v.z);
    if (sp < 0.04) return (v.set(0, 0, 0), !1);
    let nx = w.position.x + v.x * e, nz = w.position.z + v.z * e;
    let B = Se?.bounds, m = Math.max(0.2, rad);
    if (B) ((nx < B.x0 + m || nx > B.x1 - m) && ((v.x = -v.x * 0.6), (nx = w.position.x)), (nz < B.z0 + m || nz > B.z1 - m) && ((v.z = -v.z * 0.6), (nz = w.position.z)));
    if (typeof ri == "function" && ri(new H(nx, 0, nz), m * 0.8)) {
      let hx = ri(new H(nx, 0, w.position.z), m * 0.8), hz = ri(new H(w.position.x, 0, nz), m * 0.8);
      (hx && (v.x = -v.x * 0.55), hz && (v.z = -v.z * 0.55), !hx && !hz && ((v.x *= -0.55), (v.z *= -0.55)), (nx = w.position.x), (nz = w.position.z), ke("pop"));
    }
    ((w.position.x = nx), (w.position.z = nz), (w.position.y = ccsFloorAt(nx, nz) + hh));
    let ang = (sp * e) / Math.max(0.02, rad);
    (ccsRollAx ??= new H()).set(v.z, 0, -v.x).normalize();
    w.rotateOnWorldAxis(ccsRollAx, ang);
    let f = Math.max(0, sp - 0.85 * e) / sp;   // แรงเสียดทานกลิ้ง
    return (v.x *= f, v.z *= f, sp * f > 0.04);
  }
  // ===== v198: เล่นของเล่นแบบหมาจริง =====
  //   เดินไปคาบ → กัดสะบัดหัว → สะบัดโยนไปไกลแล้ววิ่งไปเก็บ / โยนขึ้นฟ้าแล้วงับกลางอากาศ / หมอบโก่งก้นชวนเล่นแล้วกระโจนตะครุบ / นอนเคี้ยว
  //   ของอยู่ในปากจริง (ไม่ก้มหัวจมลงไปในของ → ไม่มีภาพซ้อนกับขน) · ผู้เล่นกดเดินเมื่อไหร่ น้องวางของแล้วเลิกเล่นทันที
  var ccsPlay = null;
  function ccsFloorAt(x, zz) {
    if (Se) return 0;
    try { let y = typeof b4 == "function" ? b4(x, zz) : 0; return Number.isFinite(y) ? y : 0; } catch (e) { return 0; }
  }
  function ccsPlayStart(o) {
    let d = Le[0],
      r = d?.rig;
    if (!r?.chowF || !o.w || !r.poseMesh?.material?.onBeforeCompile) return !1;
    ccsPlay && ccsPlayFinish();
    o.w.updateMatrixWorld(!0);
    let bb = new mt().setFromObject(o.w);
    let bs = bb.getSize(new H());
    ((o.ball = Math.min(bs.x, bs.y, bs.z) / Math.max(bs.x, bs.y, bs.z, 1e-4) > 0.68 || /ball|บอล|tennis/i.test((o.k ?? "") + (o.l ?? ""))), (o.rad = Math.max(bs.x, bs.y, bs.z) / 2), (o.roll = !1));   // v205: ของเล่นทรงกลม → กลิ้งจริง
    ((o.hh = Math.max(0.012, (bb.max.y - bb.min.y) / 2)), (o.ph = "go"), (o.pt = 0), (o.n = 3 + Math.floor(Math.random() * 3)), (o.vel = new H()), (o.spin = new H()), (o.fly = !1), (o.last = ""), (o.first = !0), (o.gt = 0));
    r.ccsPlayFx = { shake: 0, flick: 0, fd: 0.4, chomp: 0, look: null };
    ccsPlay = o;
    return !0;
  }
  function ccsPlayMouth(r) {
    let d = Le[0],
      p = new H(),
      sc = (r.root.scale.x || 0.8) / 0.8,
      yw = r.yaw ?? 0;
    r.slots?.eyes ? r.slots.eyes.getWorldPosition(p) : p.copy(d.pos).setY(r.root.position.y + 0.55 * sc);
    return p.add(new H(Math.sin(yw) * 0.15 * sc, -0.13 * sc, Math.cos(yw) * 0.15 * sc));
  }
  function ccsPlayGrab(r, o) {
    let src = ccsItemSrc(o.k, o.ex ?? o),
      g = ccsBakeMouth(r, src, (src.userData.card ? 0.17 : 0.21) * 1.38);
    biteSound344(o.k);
    ((r.ccsCarryM = g), (r.ccsCarryT = 1e9), (o.w.visible = !1), (o.inM = !0), (r.ccsPlayFx.look = null), (o.roll = !1), o.vel.set(0, 0, 0));
  }
  function ccsPlayRelease(r, o, fwd, vy, side = 0) {
    let yw = r.yaw ?? 0,
      p = ccsPlayMouth(r);
    (ccsCarryDrop(r, !0), (o.inM = !1));
    (o.w.position.copy(p), (o.w.visible = !0), (o.fly = !0), o.vel.set(Math.sin(yw) * fwd + Math.cos(yw) * side, vy, Math.cos(yw) * fwd - Math.sin(yw) * side));
    o.spin.set((Math.random() - 0.5) * 14, (Math.random() - 0.5) * 10, (Math.random() - 0.5) * 14).multiplyScalar(Math.min(1, (Math.abs(fwd) + vy) / 3));
  }
  function ccsPlayPhys(o, e) {
    let w = o.w,
      v = o.vel;
    if (!o.fly) {   // วางนิ่ง → ค่อย ๆ ตั้งตรง · v205: ลูกบอลกลิ้งต่อจนหยุดเอง
      if (o.ball) return void (o.roll && !o.inM && (o.roll = ccsBallRoll(w, v, o.rad, o.hh, e)));
      ((w.rotation.x *= Math.max(0, 1 - e * 8)), (w.rotation.z *= Math.max(0, 1 - e * 8)));
      return;
    }
    ((v.y -= 9.8 * e), w.position.addScaledVector(v, e), (w.rotation.x += o.spin.x * e), (w.rotation.y += o.spin.y * e), (w.rotation.z += o.spin.z * e));
    let B = Se?.bounds;
    if (B) {
      let m = 0.35;
      (w.position.x < B.x0 + m && ((w.position.x = B.x0 + m), (v.x = Math.abs(v.x) * 0.5)), w.position.x > B.x1 - m && ((w.position.x = B.x1 - m), (v.x = -Math.abs(v.x) * 0.5)));
      (w.position.z < B.z0 + m && ((w.position.z = B.z0 + m), (v.z = Math.abs(v.z) * 0.5)), w.position.z > B.z1 - m && ((w.position.z = B.z1 - m), (v.z = -Math.abs(v.z) * 0.5)));
    }
    let fy = ccsFloorAt(w.position.x, w.position.z) + o.hh;
    if (w.position.y <= fy && v.y < 0) {
      w.position.y = fy;
      if (o.ball) {   // v205: ลูกบอลเด้งหลายครั้ง แล้วกลิ้งต่อ (หมุนตามทางกลิ้งจริง)
        if (v.y < -0.7) ((v.y = -v.y * 0.58), (v.x *= 0.85), (v.z *= 0.85), ke("pop"));
        else ((o.fly = !1), (v.y = 0), (o.roll = Math.hypot(v.x, v.z) > 0.05));
      } else if (v.y < -1.3) ((v.y = -v.y * 0.38), (v.x *= 0.62), (v.z *= 0.62), o.spin.multiplyScalar(0.5), ke("pop"));
      else ((o.fly = !1), v.set(0, 0, 0));
    }
  }
  function ccsPlayNext(r, o) {
    let PL = r.ccsPlayFx;
    o.pt = 0;
    if (o.abort || o.n <= 0) return void ((o.ph = "settle"), ccsPlayRelease(r, o, 0.35, 0.6));
    o.n--;
    let a = o.force ?? (o.first ? "biteSwing" : null);
    o.force = null;
    if (!a) {
      let L = ["shake", "toss", "biteSwing", "tossup", "chew", "pounce"].filter((q) => q !== o.last);
      a = L[Math.floor(Math.random() * L.length)];
    }
    ((o.first = !1), (o.last = a), (o.ph = a));
    typeof ccsToySfx == "function" && ccsToySfx(o.k, a==="biteSwing"?"shake":a);   // v288: ของเล่นมีเสียง/ยางกัดแทะ
    if(a==="biteSwing"){
      PL.chomp=.39;PL.look=null;PL.swingSide=Math.random()<.5?-1:1;
      ccsActPose("none",1.65);ccsDogSay?.("chomp");
    }
    else if (a === "shake") ((PL.shake = 1.3), ccsActPose("none", 1.3), ccsDogSay?.("happy"), ke("pop"));
    else if (a === "toss" || a === "tossup") ((PL.flick = PL.fd = a === "toss" ? 0.42 : 0.36), ccsActPose("none", 0.5));
    else if (a === "chew") ((PL.chomp = 3.2), ccsActPose("lie", 3.4));
    else if (a === "pounce") ccsPlayRelease(r, o, 1.3, 1.1, (Math.random() - 0.5) * 0.6);
  }
  function ccsPlayTick(r, e) {
    let o = ccsPlay;
    if (!o) return;
    let d = Le[0],
      PL = r.ccsPlayFx;
    if (!PL || d?.rig !== r || !o.w.parent) return void ccsPlayFinish();
    ((o.pt += e), ccsPlayPhys(o, e));
    let w = o.w,
      sc = (r.root.scale.x || 0.8) / 0.8;
    if (o.abort && !o.inM) return void (!o.fly && ccsPlayFinish());
    switch (o.ph) {
      case "go": {   // เดิน/วิ่งไปหาของ (ccsAutoMove พาเดิน)
        PL.look = w;
        let dist = Math.hypot(w.position.x - d.pos.x, w.position.z - d.pos.z);
        o.gt += e;
        if (!o.fly && (dist < 0.62 * sc || (o.gt > 7 && dist < 1.6))) {
          let yw = Math.atan2(w.position.x - d.pos.x, w.position.z - d.pos.z);
          ((r.yaw = yw), (d.dir = yw), (o.ph = "pick"), (o.pt = 0), (o.gt = 0), ccsActPose("eatfloor", 0.62));
        } else o.gt > 9 && ccsPlayFinish();
        break;
      }
      case "pick":
        o.pt > 0.3 && !o.inM && ccsPlayGrab(r, o);
        o.pt > 0.66 && ccsPlayNext(r, o);
        break;
      case "biteSwing":
        if(o.abort&&o.inM){ccsPlayRelease(r,o,.25,.3);o.ph="settle";break}
        if(o.pt>=1.395&&o.inM){
          ccsPlayRelease(r,o,2.95,2.65,PL.swingSide*2.35);
          o.spin.y=PL.swingSide*12;o.spin.z=7;
          PL.chomp=0;PL.look=w;o.ph="fly";o.pt=0;ke("pop");
        }
        break;
      case "shake":
      case "chew":
        o.ph === "chew" && o.pt > 0.5 && (o.ct = (o.ct ?? 0) - e) < 0 && ((o.ct = 0.74), biteSound344(o.k), ccsDogSay?.("chomp"));   // เสียงงับ ๆ
        o.pt > (o.ph === "chew" ? 3.4 : 1.3) && ccsPlayNext(r, o);
        break;
      case "toss":
      case "tossup":
        if (o.inM && o.pt > PL.fd * 0.62) {
          o.ph === "toss" ? ccsPlayRelease(r, o, 2.4 + Math.random() * 1.1, 2.3, (Math.random() - 0.5) * 1.4) : ccsPlayRelease(r, o, 0.22, 3.5);
          ((o.ph = o.ph === "toss" ? "fly" : "air"), (o.pt = 0), (PL.look = w), ke("pop"));
        }
        break;
      case "air": {   // โยนขึ้นฟ้า → งับกลางอากาศตอนตกลงมาถึงปาก
        let m = ccsPlayMouth(r);
        if (o.fly && o.vel.y < 0 && w.position.y < m.y + 0.06 && Math.hypot(w.position.x - m.x, w.position.z - m.z) < 0.4 * sc) {
          (ccsPlayGrab(r, o), (o.fly = !1), ke("pop"), rt("🐾 งับได้!", d.pos.clone().setY(1.4), "cool"), ccsDogSay?.("happy"), (o.ph = "caught"), (o.pt = 0));
        } else if (!o.fly) ((o.ph = "fly"), (o.pt = 0));   // งับพลาด → วิ่งไปเก็บ
        break;
      }
      case "caught":
        o.pt > 0.4 && ccsPlayNext(r, o);
        break;
      case "fly":   // มองตามของที่ลอย/กลิ้ง แล้ววิ่งไปเก็บ
        !o.fly && o.pt > 0.25 && ((o.ph = "go"), (o.gt = 0));
        break;
      case "pounce":   // ปล่อยของลงพื้นข้างหน้า → หมอบโก่งก้นชวนเล่น → กระโจนตะครุบ
        PL.look = w;
        !o.fly && !o.bowT && ((o.bowT = 1), (o.pt = 0), ccsActPose("bow", 1.0), ccsDogSay?.("bark"));
        o.bowT && o.pt > 1.0 && ((o.bowT = 0), (o.ph = "go"), (o.gt = 0), (j.jy ?? 0) < 0.01 && ((j.vy = 4.3), (j.jt = 0)));
        break;
      case "settle":
        PL.look = null;
        !o.fly && o.pt > 0.3 && ccsPlayFinish();
        break;
    }
  }
  function ccsPlayFinish() {
    let o = ccsPlay,
      r = Le[0]?.rig;
    if (!o) return;
    ccsPlay = null;
    r && (o.inM && ccsCarryDrop(r, !0), (r.ccsPlayFx = null));
    o.ball && o.roll && !o.inM && ccsRollAdd(o.w, o.vel.x, o.vel.z);   // v205: เลิกเล่นตอนบอลยังกลิ้ง → กลิ้งต่อจนหยุดเอง
    let w = o.w;
    (o.inM || !w.visible) && r && (w.position.copy(ccsPlayMouth(r)).setY(ccsFloorAt(w.position.x, w.position.z) + o.hh), (w.visible = !0));
    o.ball || ((w.rotation.x = 0), (w.rotation.z = 0));
    w.position.y = ccsFloorAt(w.position.x, w.position.z) + o.hh;
    if (o.home) {
      let t = o.home,
        i = ccsHomeToys?.indexOf(t) ?? -1,
        rec = i >= 0 ? z.homeToys?.[i] : null;
      ((t.x = +w.position.x.toFixed(3)), (t.y = +w.position.y.toFixed(3)), (t.z = +w.position.z.toFixed(3)), (t.r = +w.rotation.y.toFixed(2)));
      rec && Object.assign(rec, { x: t.x, y: t.y, z: t.z, r: t.r });
      _t(z);
    }
    if(o.k==="fairKoi")w.removeFromParent();
    if (o.hold && ccsHold === o.hold) {
      let h = o.hold;
      ((h.w = w), (h.wy = w.position.y), (h.wr = w.rotation.y), (h.home = ccsAtHome()), ccsHoldEnd());
    }
  }
  // ผู้เล่นไม่ได้กดเดิน + กำลังวิ่งไปเก็บของเล่น → พาน้องเดินไปหาของเอง · ผู้เล่นกดเดิน → เลิกเล่น (วางของ)
  function ccsAutoMove(n, s, o) {
    if (typeof ccsPK != "undefined" && ccsPK) return [0, 0];   // v203
    let lf = typeof ccsLifeMove == "function" ? ccsLifeMove(n, s, o) : null;   // v217: สตูดิโอ/บทเรียน/น้องเดินมาอ้อน
    if (lf) return lf;
    let pa = typeof ccsPatMove == "function" ? ccsPatMove(n, s, o) : null;   // v205: เดินไปลูบหัวเพื่อน
    if (pa) return pa;
    let tg = typeof ccsTagMove == "function" ? ccsTagMove(n, s, o) : null;   // v214: ไล่จับกับเพื่อน — น้องวิ่งเอง
    if (tg) return tg;   // v203: ดวลจุดโทษ — กดทิศทางไว้เล็ง/เลือกทางรับเท่านั้น ตัวน้องไม่เดิน/ไม่หันตาม
    const hb = ccsHold?.back;   // v390: เดินกลับไปกินต่อ · ผู้เล่นกดเดินเมื่อไหร่ก็เลิกทันที
    if (hb) {
      if (Math.hypot(s, o) > .15) return ((ccsHold.back = null), null);
      const dx = hb.x - n.pos.x, dz = hb.z - n.pos.z, L = Math.hypot(dx, dz); if (hb.on || L < .14) return [0, 0];
      const k = Math.min(.55, .2 + L * .5), yw = j.yaw ?? 0; return [(dx * Math.cos(yw) - dz * Math.sin(yw)) / L * k, -(-dx * Math.sin(yw) - dz * Math.cos(yw)) / L * k];
    }
    let p = ccsPlay;
    if (!p) return null;
    if (Math.hypot(s, o) > 0.15) {
      if (!p.abort) ((p.abort = !0), p.inM && Le[0]?.rig && ((p.ph = "settle"), ccsPlayRelease(Le[0].rig, p, 0.3, 0.4)));
      return null;
    }
    if (p.ph !== "go" || p.fly) return [0, 0];
    let dx = p.w.position.x - n.pos.x,
      dz = p.w.position.z - n.pos.z,
      L = Math.hypot(dx, dz);
    if (L < 0.5) return [0, 0];
    let k = Math.min(1, 0.45 + L * 0.5);
    ((dx /= L), (dz /= L));
    let yw = j.yaw ?? 0;
    return [(dx * Math.cos(yw) - dz * Math.sin(yw)) * k, -(-dx * Math.sin(yw) - dz * Math.cos(yw)) * k];
  }
  // ===== v198: รอยเท้าเล็ก ๆ ตามทางเดิน แล้วค่อย ๆ จางหายไป =====
  var ccsPrints = [],
    ccsPrintGeo = null,
    ccsPrintTex = null,
    ccsPrintAcc = 0,
    ccsPrintSide = 1,
    ccsPrintSe = void 0,
    ccsPrintLast = null;
  function ccsPrintTexture() {   // v202: รอยเท้าจากไฟล์ที่ปั๊มส่งมา (paw_print.png) · ทำเป็นสีขาว+alpha แล้วย้อมสีตามพื้น
    if (ccsPrintTex) return ccsPrintTex;
    let cv = document.createElement("canvas");
    ((cv.width = 96), (cv.height = 96));
    ccsPrintTex = new ut(cv);
    let im = new Image();
    im.onload = () => {
      let g = cv.getContext("2d");
      g.drawImage(im, 0, 0, 96, 96);
      let d = g.getImageData(0, 0, 96, 96);
      for (let q = 0; q < d.data.length; q += 4) ((d.data[q] = d.data[q + 1] = d.data[q + 2] = 255), (d.data[q + 3] = Math.min(255, d.data[q + 3] * 1.15)));
      (g.putImageData(d, 0, 0), (ccsPrintTex.needsUpdate = !0));
    };
    im.src = window.__IMG?.paw_print ?? "";
    return ccsPrintTex;
  }
  function ccsPrintsTick(r, e) {
    arSparks.length && Le[0]?.rig === r && arSparkTick(e);
    for (let k = ccsPrints.length - 1; k >= 0; k--) {
      let p = ccsPrints[k];
      p.t += e;
      const keep = p.sand ? 55 : 6;   // v350: บนทรายอยู่นานจนกว่าคลื่นจะซัดมาลบ
      let a = p.t < 0.25 ? p.t / 0.25 : p.t < keep ? 1 : Math.max(0, 1 - (p.t - keep) / (p.sand ? 9 : 3.5));
      if (p.sand && !p.wash && ccsSwashAt(p.m.position.x, p.m.position.z).in > .6) p.wash = 1e-3;
      if (p.wash) { p.wash += e; a *= Math.max(0, 1 - p.wash / .7); const w = 1 + .35 * Math.min(1, p.wash / .7); p.m.scale.set(p.s0 * w, p.s0, p.s0 * w); }   // น้ำพาทรายมากลบ รอยเลือนแล้วหาย
      p.m.material.opacity = (p.gold ? 0.95 : p.sand ? 0.55 : 0.42) * a;
      a <= 0 && (K.remove(p.m), p.m.material.dispose(), ccsPrints.splice(k, 1));
    }
    let d = Le[0];
    if (ccsPrintSe !== Se) {   // เปลี่ยนฉาก → ล้างรอยเท้าเดิม
      ccsPrintSe = Se;
      for (let p of ccsPrints) (K.remove(p.m), p.m.material.dispose());
      ((ccsPrints.length = 0), (ccsPrintLast = null));
    }
    if (!d || d.rig !== r || typeof j == "undefined") return;
    let pos = d.pos,
      sc = (r.root.scale.x || 0.8) / 0.8;
    if (!ccsPrintLast) return void (ccsPrintLast = pos.clone());
    let ox = ccsPrintLast.x,
      oz = ccsPrintLast.z,
      mv = Math.hypot(pos.x - ox, pos.z - oz);
    ccsPrintLast.copy(pos);
    if (mv > 3 || (j.jy ?? 0) > 0.02 || (r.ccsSwimD ?? 0) > 0.04 || (j.wade ?? 0) > 0.04 || j.sleeping || (typeof ho != "undefined" && ho) || (typeof ccsRide != "undefined" && ccsRide) || (Se && (j.gy ?? 0) > 0.05)) return void (ccsPrintAcc = 0);
    let st = 0.3 * sc,
      yw = d.dir ?? r.yaw ?? 0,
      fx = Math.sin(yw),
      fz = Math.cos(yw);
    ccsPrintGeo ?? ((ccsPrintGeo = new Te(1, 1)), ccsPrintGeo.rotateX(-Math.PI / 2));
    for (let u = st - ccsPrintAcc; u <= mv; u += st) {   // เฟรมช้าก็ยังเว้นระยะรอยเท้าเท่า ๆ กัน
      let q = u / Math.max(mv, 1e-4),
        px = ox + (pos.x - ox) * q,
        pz = oz + (pos.z - oz) * q;
      ccsPrintSide = -ccsPrintSide;
      let lat = 0.1 * sc * ccsPrintSide,
        m = new R(ccsPrintGeo, new X({ color: Se ? 5913898 : 4734764, map: ccsPrintTexture(), transparent: !0, opacity: 0, depthWrite: !1, roughness: 1, polygonOffset: !0, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
      (m.scale.setScalar(0.16 * sc), m.position.set(px + fx * 0.18 * sc + fz * lat, (j.gy ?? 0) + 0.004, pz + fz * 0.18 * sc - fx * lat), (m.rotation.y = yw + Math.PI), (m.renderOrder = 1), (m.userData.noOcc = !0), K.add(m));
      const sand = !Se && pz > Rt - 6.5 && (j.gy ?? 0) < .12;
      if (sand) {   // v350: วางบนผิวทรายจริง (ทรายนูนกว่าพื้นหญ้าและลาดลงทะเล) รอยไม่จมหาย
        const q = m.position.z, S = ccsOceanSmooth;
        m.position.y = Lc(q) + (.010 + .025 * S(Rt - 3.25, Rt - 2.3, q)) * (1 - S(Rt - 3, Rt - .9, q)) + .012;
        m.rotation.set(Math.atan((Lc(q - .1) - Lc(q + .1)) / .2), yw + Math.PI, 0);
      }
      const gold = arGoldOn(); gold && arGoldPrint(m, yw);   // v351: ปลอกคอราชันทองคำ
      ccsPrints.push({ m, t: 0, s0: m.scale.x, sand, gold });
    }
    ccsPrintAcc = (ccsPrintAcc + mv) % st;
    for (; ccsPrints.length > 420; ) {
      let p = ccsPrints.shift();
      (K.remove(p.m), p.m.material.dispose());
    }
  }
  // ===== v202: นอนในบ้าน — หันหัวออกทางประตูเสมอ · มีตุ๊กตาในบ้าน → เอามากอดตอนนอน (ตื่นแล้ววางคืนที่เดิม) =====
  var ccsHug = null,
    CCS_HUG_SIDE = -1;
  function ccsSleepTick(r, e) {
    let d = Le[0];
    if (!d || d.rig !== r) return;
    let home = typeof Rn != "undefined" && Rn && Se === Rn && Rn.bed && Rn.exit;
    if (j.sleeping && home) {
      let br = Rn.bedRect ?? { x: Rn.bed.x, z: Rn.bed.z, hw: 1, hd: 1 },
        b = r.ccsSleepFix ? { x: br.x, z: br.z } : Rn.bed,
        ex = Rn.exit,
        alongX = br.hw >= br.hd,   // v203: นอนตามแนวยาวของเบาะ (ตรงพอดีเบาะ ไม่เฉียง) หันหัวไปฝั่งประตู
        yw = alongX ? (ex.x >= br.x ? Math.PI / 2 : -Math.PI / 2) : ex.z >= br.z ? 0 : Math.PI,
        sc = (r.root.scale.x || 0.8) / 0.8;
      ((d.dir = yw), (r.yaw = yw), (r.ccsSleepSide = 1));
      r.ccsSleepT = (r.ccsSleepT ?? 0) + e;
      if (!r.ccsSleepFix && r.ccsSleepT > 1.2) {   // จัดตัวให้อยู่กลางเบาะพอดี (วัดจากขอบเขตตัวจริงหลังนอนตะแคงแล้ว)
        r.root.updateMatrixWorld(!0);
        let bb = new mt().setFromObject(r.root, !0), c2 = bb.getCenter(new H());
        (d.pos.x += br.x - c2.x, d.pos.z += br.z - c2.z, (r.ccsSleepFix = 1));
      }
      restPose343(r,j.bedPose345??=restPick343());r.ccsSleep=1;
      if (!ccsHug && ccsHomeToys?.length) {
        let t = ccsHomeToys.find((q) => /^plush:/.test(q.k)) ?? ccsHomeToys.find((q) => /^toy:/.test(q.k) || q.k === "chew");
        t && t.w && (ccsHug = { t, p0: t.w.position.clone(), r0: t.w.rotation.y, s0: t.w.scale.x });
      }
      if (ccsHug) {   // ตุ๊กตาอยู่ระหว่างขาหน้า ชิดอกใต้คาง (ฝั่งท้อง)
        let w = ccsHug.t.w,
          fx = Math.sin(yw),
          fz = Math.cos(yw),
          side = CCS_HUG_SIDE,
          rx = Math.cos(yw) * side,
          rz = -Math.sin(yw) * side,
          k = ccsHug.s0 * 0.85;
        w.scale.setScalar(k);
        w.updateMatrixWorld(!0);
        let bb = new mt().setFromObject(w);
        (w.position.set(b.x + fx * 0.22 * sc + rx * 0.36 * sc, w.position.y + (Rn.bedY + 0.02 - bb.min.y), b.z + fz * 0.22 * sc + rz * 0.36 * sc), (w.rotation.y = yw + Math.PI * 0.5), (w.rotation.z = 0.25), (r.ccsHugOn = 1));
      }
    } else if (r.ccsSleepSide) {
      ((r.ccsSleepSide = 0), (r.ccsHugOn = 0), (r.ccsSleep = 0), (r.ccsSleepT = 0), (r.ccsSleepFix = 0));
      if (ccsHug) {
        let w = ccsHug.t.w;
        (w.position.copy(ccsHug.p0), (w.rotation.y = ccsHug.r0), (w.rotation.z = 0), w.scale.setScalar(ccsHug.s0), (ccsHug = null));
      }
    }
  }
  // ===== v202: กิจกรรมในทะเล — ของลอยน้ำให้ว่ายไปเก็บ (ปลาดาว เปลือกหอย เป็ดยาง ขวดจดหมาย) =====
  var CCS_SEA_SINK = 0.48;
  var ccsSea = null,
    CCS_SEA_ITEMS = [
      { k: "star", n: "ปลาดาว ⭐", c: 8, w: 4 },
      { k: "shell", n: "เปลือกหอย 🐚", c: 5, w: 5 },
      { k: "duck", n: "เป็ดยาง 🦆", c: 10, w: 3 },
      { k: "bottle", n: "ขวดจดหมาย 🍾", c: 25, w: 1 },
    ],
    CCS_BOTTLE_MSG = ["“ใครเจอขวดนี้ ขอให้มีแต่วันสดใส” 🌞", "“ชาวประมงฝากบอก: ปลาเยอะช่วงเช้า” 🎣", "“ขอบคุณที่ช่วยเก็บขยะทะเลนะ” 💙", "“ที่ปลายสะพานมีวาฬแวะมาเล่นบ่อย ๆ” 🐋", "“เชาเชาว่ายน้ำเก่งที่สุดในเมือง!” 🐾"];
  function ccsSeaMesh(k) {
    let g = new J(),
      M = (geo, col, ro = 0.6) => {
        let m = new R(geo, new X({ color: col, roughness: ro }));
        return ((m.castShadow = !1), g.add(m), m);
      };
    if (k === "star") {
      let geo = new re(0.16, 0.16, 0.05, 10, 1),
        p = geo.attributes.position;
      for (let q = 0; q < p.count; q++) {
        let x = p.getX(q), z = p.getZ(q), a = Math.atan2(z, x), r = Math.hypot(x, z);
        if (r < 1e-3) continue;
        let seg = Math.round(((a + Math.PI) / (2 * Math.PI)) * 10) % 2, rr = seg ? 0.16 : 0.065;
        p.setXYZ(q, Math.cos(a) * rr, p.getY(q), Math.sin(a) * rr);
      }
      (geo.computeVertexNormals(), M(geo, 16742451, 0.8));
      for (let q = 0; q < 5; q++) { let b = M(new we(0.012, 6, 4), 16772829); let a = (q / 5) * Math.PI * 2 + Math.PI / 10; b.position.set(Math.cos(a) * 0.07, 0.03, Math.sin(a) * 0.07); }
    } else if (k === "shell") {
      g.add(ccsScallop(.14,0xe5aa8f));
    } else if (k === "duck") {
      let b = M(new we(0.12, 14, 10), 16766976, 0.4); b.scale.set(1, 0.75, 1.25);
      let h = M(new we(0.075, 12, 9), 16766976, 0.4); h.position.set(0, 0.12, 0.1);
      let bk = M(new re(0, 0.035, 0.06, 8), 16743936, 0.5); ((bk.rotation.x = Math.PI / 2), bk.position.set(0, 0.11, 0.19));
      for (let s2 of [-1, 1]) { let ey = M(new we(0.013, 6, 5), 1118481, 0.3); ey.position.set(s2 * 0.035, 0.14, 0.16); }
    } else {
      let bt = M(new re(0.05, 0.05, 0.2, 12), 6741176, 0.15);
      (bt.material.transparent = !0), (bt.material.opacity = 0.75), (bt.rotation.z = Math.PI / 2 - 0.25);
      let nk = M(new re(0.022, 0.045, 0.07, 10), 6741176, 0.15); ((nk.material.transparent = !0), (nk.material.opacity = 0.75), (nk.rotation.z = Math.PI / 2 - 0.25), nk.position.set(0.125, 0.03, 0));
      let ck = M(new re(0.02, 0.02, 0.04, 8), 10052154, 0.9); ((ck.rotation.z = Math.PI / 2 - 0.25), ck.position.set(0.175, 0.045, 0));
      let pp = M(new re(0.03, 0.03, 0.13, 8), 16774620, 0.9); ((pp.rotation.z = Math.PI / 2 - 0.25), pp.position.set(-0.01, 0, 0));
    }
    return g;
  }
  function ccsSeaPick() {
    let tot = CCS_SEA_ITEMS.reduce((a, b) => a + b.w, 0), r = Math.random() * tot;
    for (let t of CCS_SEA_ITEMS) if ((r -= t.w) < 0) return t;
    return CCS_SEA_ITEMS[0];
  }
  function ccsSeaSpawn(o) {
    let x;
    do x = (Math.random() - 0.5) * 30; while (Math.abs(x) < 2.8);
    let t = ccsSeaPick();
    o.g && (K.remove(o.g), o.g.traverse((q) => q.geometry?.dispose()));
    ((o.t = t), (o.g = ccsSeaMesh(t.k)), o.g.position.set(x, -0.1, Rt + 3.5 + Math.random() * 17.5), (o.g.rotation.y = Math.random() * 6.3), (o.ph = Math.random() * 6.3), (o.wait = 0), (o.g.userData.noOcc = !0), K.add(o.g));
  }
  function ccsSeaTick(r, e) {
    if (typeof Rt == "undefined" || typeof K == "undefined") return;
    let d = Le[0];
    if (!d || d.rig !== r) return;
    if (!ccsSea) {
      ccsSea = [];
      for (let q = 0; q < 6; q++) { let o = {}; (ccsSeaSpawn(o), ccsSea.push(o)); }
    }
    let near = !Se && d.pos.z > Rt - 25 && Math.abs(d.pos.x) < 45;
    for (let o of ccsSea) {
      if (o.wait > 0) { (o.wait -= e) <= 0 && ccsSeaSpawn(o); continue; }
      o.g.visible = !Se;
      if (!near) continue;
      let g = o.g, sy = ccsSeaH(g.position.x, g.position.z);
      const pitch = (ccsSeaH(g.position.x, g.position.z + .35) - sy) / .35;
      const roll = (ccsSeaH(g.position.x + .35, g.position.z) - sy) / .35;
      g.position.y += (sy + .02 - g.position.y) * Math.min(1, e * 10);
      g.rotation.set(Math.atan(pitch), g.rotation.y + e * .15, -Math.atan(roll), "YXZ");
      if (Math.hypot(g.position.x - d.pos.x, g.position.z - d.pos.z) < 0.75 * ((r.root.scale.x || 0.8) / 0.8)) {
        let t = o.t;
        ((z.money = (z.money ?? 0) + t.c), ke("pop"), rt(`${t.n.split(" ").pop()} +${t.c} 🪙`, d.pos.clone().setY(1.3), "cool"), Ei(), _t(z));
        typeof tl != "undefined" && tl.burst && tl.burst(g.position.clone(), typeof dE == "function" ? dE(g.position) : -0.12, 0.5);
        t.k === "bottle" ? De(`🍾 เจอขวดจดหมาย! ${CCS_BOTTLE_MSG[Math.floor(Math.random() * CCS_BOTTLE_MSG.length)]} (+${t.c} 🪙)`, 3600) : De(`🌊 น้องว่ายไปเก็บ${t.n.split(" ")[0]}มาได้! +${t.c} 🪙`, 1800);
        ((z.seaN = (z.seaN ?? 0) + 1), ccsDogSay?.("happy"));
        ((g.visible = !1), (o.wait = 18 + Math.random() * 25));
      }
    }
  }
  // ===== v203: เพื่อนหมา — เดินตาม / อยู่เฝ้าบ้าน · คาบของกินไปเป็นของขวัญ · ชวนวิ่งเล่น =====
  function ccsCompMode(n) {
    return (z.compMode ?? [])[n] === "h" ? "h" : "f";
  }
  function ccsCompCanAppear(index){
    return Se ? ccsAtHome() : ccsCompMode(index)==="f";
  }
  function ccsCompSet(n, m) {
    let t = Pr[n];
    (((z.compMode ??= [])[n] = m), _t(z), t && ((t.folGo = false), (t.fun = null)));
    if(t&&!ccsCompCanAppear(n))t.rig.root.visible=false;
    De(m === "h" ? `🏠 ${t?.sale?.name ?? "เพื่อน"} กลับไปเฝ้าบ้านแล้ว · เข้าบ้านไปเล่นด้วยกันได้นะ` : `🐾 ${t?.sale?.name ?? "เพื่อน"} จะเดินตามไปทุกที่`, 2600);
  }
  function ccsCompChoose(n) {   // เลือกตอนรับเลี้ยง: เดินตาม / เฝ้าบ้าน
    let t = Pr[n];
    if (!t || typeof Gi != "function") return;
    Gi(`${t.sale?.icon ?? "🐶"} ${t.sale?.name ?? "เพื่อนใหม่"}`, `<p class="note">อยากให้${t.sale?.name ?? "เพื่อน"}ทำอะไร? เปลี่ยนได้ทีหลังที่ร้านสัตว์เลี้ยง</p><button class="bigbtn" data-cm="f">🐾 เดินตามไปด้วยกัน</button><button class="bigbtn" data-cm="h">🏠 อยู่เฝ้าบ้าน</button>`);
    document.querySelectorAll("[data-cm]").forEach((b) => b.addEventListener("click", () => (ccsCompSet(n, b.dataset.cm), qs())));
  }
  function ccsCompNear(d, r = 1.45) {
    let best = null;
    for (let n = 0; n < Pr.length; n++) {
      let t = Pr[n];
      if (!t.rig.root.visible) continue;
      let q = Math.hypot(t.pos.x - d.pos.x, t.pos.z - d.pos.z);
      q < r && (!best || q < best.q) && (best = { t, n, q });
    }
    return best;
  }
  function ccsCompAction(d) {
    let c = typeof Pr != "undefined" && ccsCompNear(d);
    if (!c || c.t.fun) return null;
    let nm = c.t.sale?.name ?? "เพื่อน", h = ccsHold;
    if (h && h.kind === "food" && h.ph === "carry") return [`🎁 ให้${ccsItemName(h.l)}กับ${nm}`, () => ccsCompGift(c)];
    if (!h && !ccsPlay) return [`🐶 ${nm}: วิ่งเล่น · เดินตาม · เฝ้าบ้าน`, () => (typeof ccsCompMenu == "function" ? ccsCompMenu(c) : ccsCompPlay(c))];   // v204: เมนูสั่งเพื่อน
    return null;
  }
  function ccsCompPose(rig, p, dur) {
    Io(rig, p);
    let o = B6.get(rig);
    o && ((o.it = 0), (o.end = dur));
  }
  function ccsCompGift(c) {   // วางของกินตรงหน้าเพื่อน → เพื่อนก้มกินทีละคำ ดีใจ
    let h = ccsHold, t = c.t, r = Le[0].rig;
    if (!h) return;
    (h.g && (h.g.parent?.remove(h.g), h.g.traverse((o) => o.isMesh && o.geometry.dispose())), r.ccsCarryM === h.g && (r.ccsCarryM = null), (ccsHold = null));
    let src = ccsItemSrc(h.k, h.ex);
    src.updateMatrixWorld(!0);
    let bb = new mt().setFromObject(src), sz = bb.getSize(new H()), ce = bb.getCenter(new H()),
      k = (0.2 * ((t.rig.root.scale.x || 0.5) / 0.6)) / Math.max(sz.x, sz.y, sz.z, 1e-3), w = new J(),
      yw = Math.atan2(Le[0].pos.x - t.pos.x, Le[0].pos.z - t.pos.z);
    (src.position.sub(new H(ce.x, bb.min.y, ce.z)), w.add(src), w.scale.setScalar(k));
    (w.position.set(t.pos.x + Math.sin(yw) * 0.32, (t.rig.root.position.y || 0) + 0.005, t.pos.z + Math.cos(yw) * 0.32), w.traverse((o) => o.isMesh && (o.userData.noOcc = !0)), K.add(w));
    ((t.fun = { k: "eat", t: 0, dur: 3.6, w, ws: k, yw, bt: 0.4, src }), ccsCompPose(t.rig, "eatfloor", 3.6), ccsActPose("happy", 1.6), ke("pop"));
    (rt(`🎁 ${t.sale?.name ?? "เพื่อน"} ได้ของขวัญ!`, t.pos.clone().setY(1.2), "cool"), ccsDogSay?.("happy"));
    ((z.compLove = (z.compLove ?? 0) + 1), _t(z));
  }
  function ccsCompPlay(c) {   // วิ่งเล่นด้วยกัน: เพื่อนโค้งชวนเล่น แล้ววิ่งวนรอบน้องเป็นวงกลม (zoomies) แล้วกระโดดดีใจ
    let t = c.t, d = Le[0];
    // v214: ไล่จับกัน (เดิมตัวเล็กวิ่งวนรอบน้องเป็นวงกลม) — เพื่อนเป็นฝ่ายไล่ก่อน น้องวิ่งหนี · แตะโดนแล้วสลับกันไล่ · เล่นราว 15 วิ
    ((t.fun = { k: "tag", t: 0, dur: 15, it: "c", sw: 0, hold: 1.3, c: d.pos.clone(), tags: 0 }), ccsCompPose(t.rig, "bow", 1.1), ke("pop"), ccsDogSay?.("bark"));
    rt("🐾 ไล่จับกัน! เพื่อนไล่ก่อน", d.pos.clone().setY(1.4), "cool");
  }
  function ccsCompFunTick(t, i) {   // คืนค่า true = จัดการตำแหน่ง/ท่าของเพื่อนตัวนี้ในเฟรมนี้แล้ว
    let f = t.fun, d = Le[0];
    if (typeof ccsPat != "undefined" && ccsPat?.c?.t === t) {   // v205: น้องกำลังเดินมาลูบหัว → เพื่อนยืนรออยู่กับที่
      ((t.spd = 0), t.rig.root.position.set(t.pos.x, t.rig.root.position.y, t.pos.z), Qi(t.rig, i, 0, t.dir));
      return !0;
    }
    if (!f) return !1;
    f.t += i;
    if (f.k === "stay") {   // v217: ยืน/นั่งโพสอยู่กับที่ (สตูดิโอถ่ายรูป)
      ((t.spd = 0), (t.rig.root.position.x = t.pos.x), (t.rig.root.position.z = t.pos.z), Qi(t.rig, i, 0, f.yw));
      f.t > f.dur && (t.fun = null);
      return !0;
    }
    if (f.k === "soc") return typeof ccsSocComp == "function" ? ccsSocComp(t, i) : ((t.fun = null), !1);   // v217: ฟุตบอลชายหาด
    if (f.k === "eat") {
      let w = f.w;
      (f.bt -= i) < 0 && f.t < f.dur - 0.4 && ((f.bt = 0.55), w.scale.setScalar(f.ws * Math.max(0.08, 1 - f.t / f.dur)), ccsDogSay?.("chomp"), ccsCrumbsAt(w.position, { src: f.src }, 3));
      ((t.spd = 0), (t.rig.root.position.x = t.pos.x), (t.rig.root.position.z = t.pos.z), Qi(t.rig, i, 0, f.yw));
      if (f.t > f.dur) {
        (K.remove(w), (t.fun = null), ccsCompPose(t.rig, "happy", 2), rt("💕", t.pos.clone().setY(1.1), "cool"), ke("heart"));
        De(`💕 ${t.sale?.name ?? "เพื่อน"} อิ่มแล้ว ดีใจมาก! (สนิทกันขึ้น)`, 2200);
      }
      return !0;
    }
    if (f.k === "tag") {
      f.hold -= i;
      let dx = d.pos.x - t.pos.x, dz = d.pos.z - t.pos.z, q = Math.hypot(dx, dz) || 1e-3;
      if (f.hold > 0 && f.it === "c") {   // ฝ่ายไล่นับหนึ่งถึงสามก่อน (ฝ่ายหนีออกตัวไปก่อน)
        ((t.spd = 0), (t.rig.root.position.x = t.pos.x), (t.rig.root.position.z = t.pos.z), Qi(t.rig, i, 0, Math.atan2(dx, dz)));
        return !0;
      }
      f.sw += i;
      let ux, uz, sp;
      if (f.it === "c") {   // เพื่อนไล่ (เร็วกว่าน้องที่วิ่งหนีนิดหน่อย) · ถึงตัวแล้วไม่ชนทะลุ · มีของบัง → ตามรอยทางที่น้องวิ่งผ่าน
        let tg2 = !Se && typeof ccsTrailTarget == "function" ? ccsTrailTarget(t, d.pos, 0, i) : d.pos, gx = tg2.x - t.pos.x, gz = tg2.z - t.pos.z, gl = Math.hypot(gx, gz) || 1;
        ((ux = gx / gl), (uz = gz / gl), (sp = q < 0.8 ? 0 : q > 3 ? 7.4 : 5.6));
        Se && typeof ccsGridPath == "function" && ((t.tagPT = (t.tagPT ?? 0) - i) < 0 || !t.tagP?.length) && ((t.tagPT = 0.4), (t.tagP = ccsGridPath(t.pos, d.pos)));
        if (Se && t.tagP?.length) {
          for (; t.tagP.length > 1 && Math.hypot(t.tagP[0].x - t.pos.x, t.tagP[0].z - t.pos.z) < 0.25; ) t.tagP.shift();
          let w = t.tagP[0], wl = Math.hypot(w.x - t.pos.x, w.z - t.pos.z) || 1;
          ((ux = (w.x - t.pos.x) / wl), (uz = (w.z - t.pos.z) / wl));
        }
      }
      else {   // เพื่อนวิ่งหนี: หนีออกจากน้อง เลี้ยวหลบสิ่งกีดขวาง ไม่ออกไกลจากจุดเริ่มเล่น
        let a = ccsTagFlee(t.pos, d.pos, f.c, f, "cd");
        ((ux = Math.sin(a)), (uz = Math.cos(a)), (sp = 4));
      }
      let ox = t.pos.x, oz = t.pos.z;
      typeof ccsSteerMove == "function" ? ccsSteerMove(t, ux, uz, sp, i, 0.3, !Se) : ((t.pos.x += ux * sp * i), (t.pos.z += uz * sp * i));
      let mv = Math.hypot(t.pos.x - ox, t.pos.z - oz);
      ((t.spd = mv / Math.max(i, 1e-3)), mv > 1e-4 && (t.dir = Math.atan2(t.pos.x - ox, t.pos.z - oz)));
      ((t.rig.root.position.x = t.pos.x), (t.rig.root.position.z = t.pos.z), Qi(t.rig, i, t.spd, t.spd > 0.3 ? t.dir : null));
      {   // ไม่ซ้อนทับกัน
        let qx = t.pos.x - d.pos.x, qz2 = t.pos.z - d.pos.z, qq = Math.hypot(qx, qz2);
        qq < 0.66 && qq > 1e-3 && ((t.pos.x = d.pos.x + (qx / qq) * 0.66), (t.pos.z = d.pos.z + (qz2 / qq) * 0.66), (t.rig.root.position.x = t.pos.x), (t.rig.root.position.z = t.pos.z));
      }
      // แตะโดน → สลับฝ่าย (ฝ่ายไล่ใหม่รอแป๊บหนึ่งให้อีกฝ่ายหนีก่อน)
      if (q < 0.85 && f.hold <= 0 && f.sw > 0.3) {
        ((f.it = f.it === "c" ? "d" : "c"), (f.sw = 0), (f.hold = 0.9), f.tags++);
        (ke("pop"), ccsDogSay?.("bark"), rt(f.it === "d" ? "🐾 แปะ! น้องไล่บ้าง" : "🐾 จับได้! เพื่อนไล่บ้าง", t.pos.clone().setY(1.1), "cool"));
        f.it === "c" && ccsCompPose(t.rig, "bow", 0.8);
      }
      Math.random() < i * 0.6 && ccsDogSay?.("happy");
      if (f.t > f.dur) {
        ((t.fun = null), (t.spd = 0), ccsCompPose(t.rig, "happy", 2.2), ccsActPose("happy", 2), rt("💕 สนุกจัง!", t.pos.clone().setY(1.1), "cool"), ke("heart"));
        ((z.energy = Math.max(0, (z.energy ?? 100) - 4)), (z.compLove = (z.compLove ?? 0) + 1 + Math.min(2, f.tags >> 1)), _t(z));
        typeof ccsDailyEv == "function" && ccsDailyEv("tag");
      }
      return !0;
    }
    if (f.k === "zoom") {
      let rr = 1.9 + 0.3 * Math.sin(f.t * 1.7);
      f.t > 1.1 && (f.a += f.dirA * i * 2.6);
      let tx = d.pos.x + Math.cos(f.a) * rr, tz = d.pos.z + Math.sin(f.a) * rr, dx = tx - t.pos.x, dz = tz - t.pos.z, L = Math.hypot(dx, dz);
      if (f.t > 1.1 && L > 0.05) {
        let sp = Math.min(L / i, 5.2), nx = t.pos.x + (dx / L) * sp * i, nz = t.pos.z + (dz / L) * sp * i, np = new H(nx, 0, nz);
        (typeof ri == "function" && ri(np, 0.3, !1, !0)) || (t.pos.x = nx, t.pos.z = nz);
        ((t.spd = sp), (t.dir = Math.atan2(dx, dz)));
      } else t.spd = 0;
      ((t.rig.root.position.x = t.pos.x), (t.rig.root.position.z = t.pos.z), Qi(t.rig, i, t.spd, t.spd > 0.3 ? t.dir : Math.atan2(d.pos.x - t.pos.x, d.pos.z - t.pos.z)));
      Math.random() < i * 0.8 && ccsDogSay?.("happy");
      if (f.t > f.dur) {
        ((t.fun = null), (t.spd = 0), ccsCompPose(t.rig, "happy", 2.2), ccsActPose("happy", 2), rt("💕 สนุกจัง!", t.pos.clone().setY(1.1), "cool"), ke("heart"));
        ((z.energy = Math.max(0, (z.energy ?? 100) - 3)), (z.compLove = (z.compLove ?? 0) + 1), _t(z));
      }
      return !0;
    }
    return !1;
  }
  function ccsCompLeaveHome(companion){
    if(!companion.homeP)return;
    if(companion.act?.y)companion.act.y.busy=null;
    companion.act=null;
    companion.homeP=null;
    companion.path=null;
    companion.folGo=false;
    companion.spd=0;
    companion.vel?.set(0,0,0);
  }
  function ccsCompHomeTick(t,n,dt){
    if(!ccsAtHome())return;
    const rig=t.rig, player=Le[0], bounds=Rn.bounds;
    const follows=ccsCompMode(n)!=="h", sleeping=!!j.sleeping, margin=.8;
    rig.root.visible=true;
    const free=point=>point.x>=bounds.x0+margin&&point.x<=bounds.x1-margin&&
      point.z>=bounds.z0+margin&&point.z<=bounds.z1-margin&&!ri(point,.35);
    const roomPoint=()=>new H(
      bounds.x0+margin+Math.random()*(bounds.x1-bounds.x0-2*margin),0,
      bounds.z0+margin+Math.random()*(bounds.z1-bounds.z0-2*margin)
    );
    if(!t.homeP){
      const p=player.pos.clone().setY(0);
      for(let attempt=0;attempt<24;attempt++){
        const angle=n*2.1+attempt;
        const candidate=follows&&attempt<12
          ?player.pos.clone().setY(0).add(new H(1.25*Math.sin(angle),0,1.25*Math.cos(angle)))
          :roomPoint();
        if(free(candidate)){p.copy(candidate);break;}
      }
      t.homeP=p.clone();t.pos.copy(p);t.hw=2+Math.random()*2;
      t.path=null;t.blk=0;t.spd=0;t.wade=0;
      rig.ccsSwimD=0;rig.ccsJy=0;
      if(rig.ccsA){rig.ccsA.sw=0;rig.ccsA.d0=0;rig.ccsA.wen=0;rig.ccsA.wex=0;}
      if(!t.fun){rig.pose=Gy();B6.delete(rig);}
      rig.root.position.copy(p);
    }
    const stopActivity=()=>{
      if(t.act?.k==="nap"){Io(rig,"none");const state=B6.get(rig);if(state)state.end=0}
      if(t.act?.y)t.act.y.busy=null;
      t.act=null;
    };
    if(t.fun||sleeping)stopActivity();
    if(ccsCompFunTick(t,dt))return;
    const dx=player.pos.x-t.pos.x,dz=player.pos.z-t.pos.z;
    const playerDistance=Math.hypot(dx,dz);
    const wasFollowing=t.folGo;
    t.folGo=follows&&!sleeping&&((player.spd>.4&&playerDistance>2.4)||(wasFollowing&&playerDistance>1.55));
    if(t.folGo){
      stopActivity();
      const goal=new H(player.pos.x-dx/playerDistance*1.3,0,player.pos.z-dz/playerDistance*1.3);
      if(free(goal))t.homeP.copy(goal);
      t.hw=2;
    }else if(wasFollowing){
      t.homeP.copy(t.pos);t.hw=2;
    }
    if(!sleeping&&!t.folGo&&ccsCompLife(t,n,dt))return;
    if(sleeping){
      const bed=Rn.bedRect??{x:Rn.bed.x,z:Rn.bed.z,hw:.8};
      t.homeP.set(bed.x+(n%2?1:-1)*(bed.hw+.5),0,bed.z+(n-1)*.6);
    }else if(!t.folGo&&t.pos.distanceToSquared(t.homeP)<.1&&(t.hw-=dt)<=0){
      t.hw=3+Math.random()*4;
      for(let attempt=0;attempt<12;attempt++){
        const candidate=roomPoint();
        if(candidate.distanceToSquared(t.pos)>1&&free(candidate)){t.homeP.copy(candidate);break;}
      }
    }
    const remaining=ccsPathWalk(t,t.homeP,(t.folGo?2.6:1.6)*(rig.chowMood?.pace??1),dt,.25);
    if(t.blk>1.6){
      t.homeP.copy(t.pos);t.hw=1.5;t.blk=0;t.path=null;
    }
    rig.root.position.copy(t.pos).setY(0);
    hT(rig,dt,t.spd>.3,sleeping&&remaining<.4,false);
    Qi(rig,dt,t.spd,t.spd>.3?t.dir:null);
  }
  function ccsDrinkFx(r) {
    if (typeof ccsWEmit != "function") return;
    let d = Le[0],
      yaw = r.yaw ?? 0,
      sc = (r.root.scale.x || 0.8) / 0.8,
      x = d.pos.x + Math.sin(yaw) * 0.4 * sc,
      z2 = d.pos.z + Math.cos(yaw) * 0.4 * sc,
      y = r.root.position.y + 0.1;
    ccsWEmit(2, x, y, z2, 0, 0, 0, 0.7, 0.1, 0, 0, 0.6, 1);
    for (let k = 0; k < 4; k++) ccsWEmit(0, x, y + 0.03, z2, (Math.random() - 0.5) * 0.6, 0.9 + Math.random() * 0.8, (Math.random() - 0.5) * 0.6, 0.35, 0.01, 0, 1, 0.55, 0.03);
  }
  // ---- กระเป๋าเป้ ----
  function ccsPackUI() {
    let n = document.getElementById("packN"), m = document.getElementById("packM");
    n && (n.textContent = ccsBagUsed());
    m && (m.textContent = ccsBagCap());
  }
  function ccsMakePack() {
    let g = new J(),
      red = new X({ color: 14701373, roughness: 0.78 }),
      yel = new X({ color: 16762172, roughness: 0.7 }),
      dk = new X({ color: 5913130, roughness: 0.8 });
    g.name = "ccsPackG";
    let b = new R(new we(0.13, 20, 14), red);
    (b.scale.set(1.05, 0.6, 1.12), g.add(b));
    let f = new R(new we(0.135, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), yel);
    (f.scale.set(0.98, 0.42, 0.78), f.position.set(0, 0.03, 0.035), g.add(f));
    let p = new R(new re(0.055, 0.055, 0.045, 18), yel);
    ((p.rotation.x = Math.PI / 2), p.position.set(0, 0.0, -0.14), g.add(p));
    let bk = new R(new ee(0.04, 0.022, 0.012), dk);
    (bk.position.set(0, 0.04, 0.135), g.add(bk));
    for (let s of [-1, 1]) {
      let st = new R(new re(0.011, 0.011, 0.2, 8), dk);
      ((st.rotation.z = s * 0.35), st.position.set(s * 0.12, -0.05, 0.03), g.add(st));
    }
    return (g.scale.setScalar(1.25), g.traverse((o) => o.isMesh && (o.castShadow = !0)), g);
  }
  function ccsPackVis(r) {
    // v293: ไม่แสดงเป้บนหลังน้องแล้ว (ดูรูปเป้ได้ในหน้ากระเป๋าเป้แทน)
    r = r ?? Le[0]?.rig;
    r?.ccsPackG?.parent?.remove(r.ccsPackG);
  }
  var CCS_PACKY = 0.15;
  // v284: เป้ใบเดียวแบบ Harvest Moon — ของกิน/ของเล่น + ของสะสม/ของขาย/เมล็ด อยู่ในตารางช่องเดียวกัน
  //   ของชนิดเดียวกันซ้อนในช่องเดียว (×จำนวน) · แตะช่อง → ดูรายละเอียด + ปุ่มใช้ด้านล่าง · จอยใช้ D-pad เลื่อนช่อง Ⓐ เลือก
  var ccsPackSel = 0;
  function ccsInvPic(k, it) {
    let base = k.replace(/^food:/, ""), pic = ccsShopPic(base) || (k.startsWith("st:") && ccsStallPic(k.slice(3)));
    if (!pic && typeof ccsNamePics == "function") {
      ccsNamePics.map || (ccsNamePics.map = Object.fromEntries(Object.entries(CCS_NAME_PIC).map(([kk, v]) => [ccsNameKey(kk), v])));
      let nm = it ? ccsItemName(it.l) : e4(k), q = ccsNamePics.map[ccsNameKey(nm)];
      q && (pic = ccsUiPic(q));
    }
    return pic;
  }
  // v293: ccsPackStacks / ccsPackCell / ccsPackMenu ย้ายไปที่ 56-ccs-v293-bag.js (เป้นับช่องจริง + กล่องเก็บของ)
  // v280: ของสะสม/ของขาย (แมลง ไข่ เมล็ด ของกินที่ซื้อ) อยู่ในเป้ — เลือก "ถือ" แล้วไปใช้ที่ลังส่งของ/เพื่อน/แปลงผัก
  function ccsInvSection() {
    let L = Object.entries(z.inv ?? {}).filter(([, n]) => n > 0);
    return `<h4 class="qh">🧺 ของสะสม · ของขาย · เมล็ด (${L.length})</h4><div class="invgrid">${
      L.length
        ? L.map(([k, n]) => `<div class="row"><div class="ic">${zE(k)}${k.startsWith("seed") ? so(k.split(":")[1]).icon : ""}</div><div class="nm"><b>${e4(k)} ×${n}</b><small>${Fn === k ? "✋ กำลังถืออยู่" : "ถือไปใช้ที่ลังส่งของ / ให้เพื่อน / ปลูก"}</small></div><button data-inv="${k}">${Fn === k ? "เลิกถือ" : "ถือ"}</button></div>`).join("")
        : '<div class="empty">ยังไม่มี · จับแมลง เก็บไข่ไก่ แล้วเอาไปส่งขาย</div>'
    }</div><p class="note">[[item]] เลือกของที่ถือได้เร็ว · [[itemx]] เลิกถือ</p>`;
  }
  // v195: ของเล่นเชือกขัดฟัน — เชือกถักโค้งตัว U สองสี ปมใหญ่สองข้าง
  function ccsRopeToy() {
    let g = new J(),
      pts = [];
    for (let q = 0; q <= 12; q++) {
      let a = (q / 12) * Math.PI * 1.15 - 0.075 * Math.PI;
      pts.push(new H(Math.cos(a) * 0.22, 0, Math.sin(a) * 0.14));
    }
    let cv = new Xi(pts, !1, "centripetal"),
      blue = new X({ color: 3112906, roughness: 0.9 }),
      wht = new X({ color: 15790320, roughness: 0.9 });
    g.add(new R(new Yi(cv, 60, 0.035, 10, !1), blue));
    for (let q = 0; q < 6; q++) {   // ลายเกลียวสีขาว
      let p = cv.getPoint((q + 0.5) / 6),
        b = new R(new we(0.037, 10, 6), wht);
      (b.scale.set(1, 1, 0.45), b.position.copy(p), g.add(b));
    }
    for (let e of [0, 1]) {
      let p = cv.getPoint(e),
        k = new R(new we(0.07, 14, 10), wht);
      (k.position.copy(p), g.add(k));
      let f = new R(new re(0.03, 0.008, 0.09, 8), blue);
      (f.position.copy(p).add(new H(0, 0, e ? 0.08 : -0.08)), (f.rotation.x = Math.PI / 2), g.add(f));
    }
    return (g.traverse((o) => o.isMesh && (o.castShadow = !0)), g);
  }

  // ===== v196: อาหารของจริงเป็นโมเดล 3D ทุกเมนู (รูปเมนูเรนเดอร์จากโมเดลเดียวกัน → คาบ/วาง/เมนูตรงกันเสมอ) =====
  function ccsM(n, tint, amt = 0.55) {
    if (!ze(n)) return null;
    let o = je(n, 1);
    tint !== void 0 &&
      o.traverse((q) => {
        if (!q.isMesh) return;
        let ms = (Array.isArray(q.material) ? q.material : [q.material]).map((m) => {
          let c = m.clone();
          return (amt >= 1 ? ((c.map = null), c.color?.set(tint)) : (c.color && c.color.lerp(new ae(tint), amt), c.map && amt > 0.7 && c.color.multiplyScalar(1.15)), (c.needsUpdate = !0), c);
        });
        q.material = Array.isArray(q.material) ? ms : ms[0];
      });
    return o;
  }
  function ccsBowlFood(kind) {
    let g = new J(),
      b = kind === "soup" ? ccsM("Bowl") : ccsM("dogbowl2");
    if (!b) return null;
    g.add(b);
    let bb = new mt().setFromObject(b),
      h = bb.max.y,
      r = Math.min(bb.max.x - bb.min.x, bb.max.z - bb.min.z) * 0.36;
    if (kind === "soup") {
      let d = new R(new re(r * 1.05, r * 0.95, 0.02, 28), new X({ color: 14256698, roughness: 0.35 }));
      (d.position.y = h * 0.78, g.add(d));
      let wm = new X({ color: 16118511, roughness: 0.6 });
      for (let q = 0; q < 6; q++) {
        let p = new R(new ee(0.09, 0.05, 0.07), wm);
        (p.position.set((Math.random() - 0.5) * r * 1.2, h * 0.8, (Math.random() - 0.5) * r * 1.2), (p.rotation.y = Math.random() * 3), g.add(p));
      }
    } else {
      let km = [new X({ color: 8079908, roughness: 0.8 }), new X({ color: 10120260, roughness: 0.8 })];
      for (let q = 0; q < 46; q++) {
        let a = Math.random() * 6.283,
          rr = Math.sqrt(Math.random()) * r,
          p = new R(new we(0.045, 8, 6), km[q % 2]);
        (p.scale.set(1, 0.7, 1), p.position.set(Math.cos(a) * rr, h * 0.5 + (r - rr) * 0.5 + Math.random() * 0.04, Math.sin(a) * rr), g.add(p));
      }
    }
    return g;
  }
  function ccsSkewer() {
    let g = new J(),
      st = new R(new re(0.018, 0.018, 1.1, 8), new X({ color: 14204044, roughness: 0.8 }));
    ((st.rotation.z = Math.PI / 2), g.add(st));
    let lm = new X({ color: 6043418, roughness: 0.65 });
    for (let q = 0; q < 4; q++) {
      let p = new R(new we(0.11, 12, 8), lm);
      (p.scale.set(0.85, 0.75 + Math.random() * 0.2, 1.05), p.position.set(-0.33 + q * 0.22, 0, 0), (p.rotation.set(Math.random(), Math.random(), 0)), g.add(p));
    }
    return g;
  }
  function ccsPretzel() {
    let P2 = [[-0.3, -0.42], [-0.12, -0.12], [-0.42, 0.02], [-0.5, 0.3], [-0.25, 0.46], [0, 0.26], [0.25, 0.46], [0.5, 0.3], [0.42, 0.02], [0.12, -0.12], [0.3, -0.42], [0.1, -0.32], [0, -0.05], [-0.1, -0.32]].map(([x, y], q) => new H(x, y, q === 1 || q === 12 ? 0.05 : 0)),
      g = new J(),
      m = new X({ color: 11887914, roughness: 0.55 });
    g.add(new R(new Yi(new Xi(P2, !0, "centripetal"), 90, 0.075, 10, !0), m));
    let sm = new X({ color: 16777215, roughness: 0.4 });
    for (let q = 0; q < 14; q++) {
      let p = new R(new ee(0.025, 0.025, 0.025), sm),
        v = P2[q % P2.length];
      (p.position.set(v.x + (Math.random() - 0.5) * 0.05, v.y + (Math.random() - 0.5) * 0.05, 0.07), g.add(p));
    }
    return g;
  }
  function ccsWaffle() {
    let g = new J(),
      m = new X({ color: 14262853, roughness: 0.6 }),
      d = new X({ color: 11954220, roughness: 0.6 });
    g.add(new R(new ee(1, 0.12, 1), m));
    for (let q = -2; q <= 2; q++) {
      let a = new R(new ee(1, 0.06, 0.05), d),
        b = new R(new ee(0.05, 0.06, 1), d);
      (a.position.set(0, 0.08, q * 0.2), b.position.set(q * 0.2, 0.08, 0), g.add(a, b));
    }
    let bt = new R(new ee(0.2, 0.08, 0.2), new X({ color: 16772479, roughness: 0.3 }));
    (bt.position.set(0.05, 0.16, -0.05), (bt.rotation.y = 0.5), g.add(bt));
    return g;
  }
  var CCS_FOODMAP = [
    [/^kibble$/, () => ccsBowlFood("kib")],
    [/^can$/, () => ccsM("dk_fc_37")],
    [/^beef$/, () => ccsM("deli_31")],   // v203: ของจริงจากไฟล์โมเดลในเกม
    [/^chicken$/, () => ccsM("leg_0")],
    [/^salmon$/, ccsSteamedSalmon],
    [/^snack$/, () => ccsM("cookie_7")],
    [/^water$/, () => ccsM("dk_fc_36")],
    [/^fruit$/, () => ccsM("dk_apple")],
    [/^treat$/, () => ccsM("cookie_9")],
    [/^st:ไก่ย่างต้นตำรับ/, () => ccsM("roast")],   // v203: ไก่ทั้งตัวจากตู้ย่าง
    [/^st:น่องไก่/, () => ccsM("leg_0")],
    [/^st:สะโพกไก่/, () => ccsM("food_thigh")],
    [/^st:ปีก/, () => ccsM("food_wing")],
    [/^st:ตับไก่/, ccsSkewer],
    [/^st:ข้าวอบไก่/, () => ccsRiceDish(.33)],
    [/^st:อกไก่/, ccsBreastModel],
    [/^st:เรือซาชิมิ/, () => ccsM("sashimi_boat")],
    [/^st:ปลาทู/, () => ccsFishModel("mackerel")],
    [/^st:แซลมอนย่าง/, ccsGrilledSalmon],
    [/^st:ปลานิล/, () => ccsFishModel("tilapia")],
    [/^st:กุ้ง/, ccsPoachedPrawns],
    [/^st:ซุปปลา/, ccsFishSoup],
    [/^st:พาย/, ccsPieModel],
  ];
  // ===== v204: ขนมปังจากโมเดลชั้นวางขนมปังจริง (สแกน 3D) — ตัดเฉพาะก้อนที่เลือก แล้วห่อผิวใหม่ให้ปิดรอบตัว ใช้เท็กซ์เจอร์จริงของก้อนนั้น =====
  var CCS_RACKBREAD = {
    seed: { b: [-0.25, 0.815, -0.145, 0.08, 1.01, 0.14] },   // ก้อนกลมโรยธัญพืช (ชั้นบนกลาง)
    oval: { b: [-0.13, 0.54, -0.19, 0.25, 0.712, 0.06] },    // ก้อนรีบั้งเฉียง (ชั้นกลาง)
    bag: { b: [-0.12, 0.228, -0.08, 0.31, 0.42, 0.43], one: 1 },   // บาแก็ต (ชั้นล่างซ้าย · เอาแท่งหน้า)
  };
  function ccsRackBread(k) {
    if (typeof ze != "function" || !ze("bread_rack") || !CCS_RACKBREAD[k]) return null;
    let C = (ccsRackBread.c ??= {});
    if (C[k] === void 0) {
      try {
        C[k] = ccsRackWrap(CCS_RACKBREAD[k]);
      } catch (e) {
        C[k] = null;
      }
    }
    if (!C[k]) return null;
    let g = new J(),
      m = new R(C[k].geo, C[k].mat);
    return ((m.castShadow = !0), g.add(m), g);
  }
  function ccsRackWrap(def) {
    let o = je("bread_rack", 1),
      src = null;
    o.traverse((q) => q.isMesh && !src && (src = q));
    let G = src?.geometry,
      P = G?.attributes.position,
      U = G?.attributes.uv,
      I = G?.index?.array;
    if (!P || !U || !I) return null;
    let b = def.b,
      inb = (v) => {
        let x = P.getX(v), y = P.getY(v), z2 = P.getZ(v);
        return x >= b[0] && x <= b[3] && y >= b[1] && y <= b[4] && z2 >= b[2] && z2 <= b[5];
      },
      T = [];
    for (let t = 0; t < I.length; t += 3) if (inb(I[t]) && inb(I[t + 1]) && inb(I[t + 2])) T.push([I[t], I[t + 1], I[t + 2]]);
    if (T.length < 20) return null;
    let pv = (v) => [P.getX(v), P.getY(v), P.getZ(v)],
      pca = (tris) => {
        let pts = [];
        for (let t of tris) for (let v of t) pts.push(pv(v));
        let c = [0, 0, 0];
        for (let p of pts) for (let a = 0; a < 3; a++) c[a] += p[a] / pts.length;
        let M = [[0, 0, 0], [0, 0, 0], [0, 0, 0]];
        for (let p of pts) for (let a = 0; a < 3; a++) for (let q = 0; q < 3; q++) M[a][q] += (p[a] - c[a]) * (p[q] - c[q]);
        // แกนหลักด้วย power iteration + deflation
        let E = [];
        for (let n = 0; n < 2; n++) {
          let v = n ? [0, 1, 0.3] : [1, 0.2, 0.7];
          for (let it = 0; it < 60; it++) {
            let w = [0, 1, 2].map((a) => M[a][0] * v[0] + M[a][1] * v[1] + M[a][2] * v[2]);
            for (let e of E) {
              let d = w[0] * e[0] + w[1] * e[1] + w[2] * e[2];
              for (let a = 0; a < 3; a++) w[a] -= d * e[a];
            }
            let L = Math.hypot(...w) || 1;
            v = w.map((x) => x / L);
          }
          E.push(v);
        }
        let e0 = E[0], e1 = E[1];
        E.push([e0[1] * e1[2] - e0[2] * e1[1], e0[2] * e1[0] - e0[0] * e1[2], e0[0] * e1[1] - e0[1] * e1[0]]);
        return { c, E, pts };
      },
      F = pca(T);
    if (def.one) {
      // สองแท่งวางคู่กัน → แบ่งกลุ่ม (k-means 2 กลุ่ม ในระนาบตั้งฉากแกนยาว) เอาแท่งที่อยู่ด้านหน้า (x มากกว่า)
      let e1 = F.E[1], e2 = F.E[2],
        cp = T.map((t) => {
          let m3 = [0, 1, 2].map((a) => (P.getComponent(t[0], a) + P.getComponent(t[1], a) + P.getComponent(t[2], a)) / 3 - F.c[a]);
          return [m3[0] * e1[0] + m3[1] * e1[1] + m3[2] * e1[2], m3[0] * e2[0] + m3[1] * e2[1] + m3[2] * e2[2]];
        }),
        ks = [cp.reduce((a, p2) => (p2[0] > a[0] ? p2 : a)).slice(), cp.reduce((a, p2) => (p2[0] < a[0] ? p2 : a)).slice()],
        lab = new Uint8Array(cp.length);
      for (let it = 0; it < 20; it++) {
        cp.forEach((p2, i) => (lab[i] = (p2[0] - ks[0][0]) ** 2 + (p2[1] - ks[0][1]) ** 2 < (p2[0] - ks[1][0]) ** 2 + (p2[1] - ks[1][1]) ** 2 ? 0 : 1));
        for (let k2 = 0; k2 < 2; k2++) {
          let L2 = cp.filter((_, i) => lab[i] === k2);
          L2.length && (ks[k2] = [L2.reduce((s2, p2) => s2 + p2[0], 0) / L2.length, L2.reduce((s2, p2) => s2 + p2[1], 0) / L2.length]);
        }
      }
      let A = T.filter((_, i) => lab[i] === 0),
        B2 = T.filter((_, i) => lab[i] === 1),
        mx = (L) => L.reduce((s2, t) => s2 + P.getX(t[0]), 0) / Math.max(1, L.length);
      T = mx(A) > mx(B2) ? A : B2;
      if (T.length < 20) return null;
      F = pca(T);
    }
    // กรอบของก้อน: ช่วงค่าตามแต่ละแกน (ตัดปลายแหลม 3%)
    let E = F.E,
      lo = [], hi = [];
    for (let a = 0; a < 3; a++) {
      let pr = F.pts.map((p) => (p[0] - F.c[0]) * E[a][0] + (p[1] - F.c[1]) * E[a][1] + (p[2] - F.c[2]) * E[a][2]).sort((x, y) => x - y);
      ((lo[a] = pr[Math.floor(pr.length * 0.06)] * 1.06), (hi[a] = pr[Math.floor(pr.length * 0.94)] * 1.06));
    }
    let rad = [0, 1, 2].map((a) => Math.max(0.015, (hi[a] - lo[a]) / 2));
    def.one && (rad[1] = Math.min(rad[1], rad[2] * 1.25));   // บาแก็ต: หน้าตัดเกือบกลม
    let
      cen = [0, 1, 2].map((q) => F.c[q] + [0, 1, 2].reduce((s2, a) => s2 + ((lo[a] + hi[a]) / 2) * E[a][q], 0));
    // ล่างก้อนไม่มีในสแกน (วางบนถาด) → ศูนย์กลางต่ำลงนิด ให้ครึ่งล่างเป็นโค้งก้นขนมปัง
    let ups = E.map((e) => Math.abs(e[1])),
      ua = ups.indexOf(Math.max(...ups));
    ((cen[1] -= rad[ua] * 0.25), (rad[ua] *= 1.2));
    // ยิงรังสีจากศูนย์กลางออกไปหาผิวสแกน
    let tv = T.map((t) => t.map(pv)),
      ray = (o2, d) => {
        let best = null;
        for (let i = 0; i < tv.length; i++) {
          let [A0, B0, C0] = tv[i],
            e1 = [B0[0] - A0[0], B0[1] - A0[1], B0[2] - A0[2]],
            e2 = [C0[0] - A0[0], C0[1] - A0[1], C0[2] - A0[2]],
            pq = [d[1] * e2[2] - d[2] * e2[1], d[2] * e2[0] - d[0] * e2[2], d[0] * e2[1] - d[1] * e2[0]],
            det = e1[0] * pq[0] + e1[1] * pq[1] + e1[2] * pq[2];
          if (Math.abs(det) < 1e-12) continue;
          let iv = 1 / det,
            tq = [o2[0] - A0[0], o2[1] - A0[1], o2[2] - A0[2]],
            u = (tq[0] * pq[0] + tq[1] * pq[1] + tq[2] * pq[2]) * iv;
          if (u < -0.02 || u > 1.02) continue;
          let qq = [tq[1] * e1[2] - tq[2] * e1[1], tq[2] * e1[0] - tq[0] * e1[2], tq[0] * e1[1] - tq[1] * e1[0]],
            v = (d[0] * qq[0] + d[1] * qq[1] + d[2] * qq[2]) * iv;
          if (v < -0.02 || u + v > 1.02) continue;
          let t = (e2[0] * qq[0] + e2[1] * qq[1] + e2[2] * qq[2]) * iv;
          t > 0 && (!best || t > best.t) && (best = { t, i, u, v });
        }
        return best;
      },
      uvAt = (h) => {
        let t = T[h.i], w = 1 - h.u - h.v;
        return [U.getX(t[0]) * w + U.getX(t[1]) * h.u + U.getX(t[2]) * h.v, U.getY(t[0]) * w + U.getY(t[1]) * h.u + U.getY(t[2]) * h.v];
      };
    // v214: ผิวขนมปังใช้ "สีจริงจากสแกน" ฝังลงจุดยอด (vertex color) แทนการแปะเท็กซ์เจอร์ข้ามเกาะ UV
    //   เดิมมุมสามเหลี่ยมคร่อมเกาะเท็กซ์เจอร์ → ลายเลอะเป็นริ้ว และเวลาขยับ/ไกล-ใกล้ mipmap ตรงรอยต่อกระพริบ
    let SEGW = 56, SEGH = 36,
      S = new we(1, SEGW, SEGH),
      SP = S.attributes.position,
      n = SP.count,
      W = SEGW + 1,
      dist = new Float32Array(n),
      ok = new Uint8Array(n),
      dirs = [],
      hits = [];
    for (let i = 0; i < n; i++) {
      let u3 = [SP.getX(i), SP.getY(i), SP.getZ(i)],
        q = [0, 1, 2].map((a) => [0, 1, 2].reduce((s2, b2) => s2 + E[b2][a] * u3[b2] * rad[b2], 0)),
        L = Math.hypot(...q) || 1e-4,
        d = q.map((x) => x / L),
        h = ray(cen, d);
      dirs.push(d);
      h && h.t < L * 1.35 && h.t > L * 0.45 ? ((dist[i] = h.t), (ok[i] = 1), (hits[i] = h)) : ((dist[i] = L * (d[1] < 0 ? 0.92 : 1)), (hits[i] = null));
    }
    let nb = (i) => {
      let r2 = Math.floor(i / W), c2 = i % W, L2 = [];
      for (let [dr, dc] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) {
        let rr = r2 + dr, cc = (c2 + dc + W) % W;
        rr >= 0 && rr <= SEGH && L2.push(rr * W + cc);
      }
      return L2;
    };
    // สีที่จุดโดนผิวสแกน (อ่านจากรูปเท็กซ์เจอร์ย่อ 256 = เฉลี่ยลายละเอียดให้นุ่มในตัว)
    let img = src.material?.map?.image, px = null, PW = 256;
    try {
      if (img) {
        let cv = document.createElement("canvas");
        ((cv.width = PW), (cv.height = PW));
        let g2 = cv.getContext("2d", { willReadFrequently: !0 });
        (g2.drawImage(img, 0, 0, PW, PW), (px = g2.getImageData(0, 0, PW, PW).data));
        let sm = 0;
        for (let q = 0; q < px.length; q += 397) sm += px[q];
        sm / (px.length / 397) < 8 && (px = null);   // รูปในเครื่องถูกปิดไปแล้วหลังส่งขึ้นการ์ดจอ → อ่านจากการ์ดจอแทน
      }
    } catch (e) { px = null; }
    if (!px && src.material?.map && typeof dn != "undefined") {
      try {
        let rtg = new qn(PW, PW), sc2 = new pc(), cam2 = new Ro(-1, 1, 1, -1, 0, 2), pm2 = new be({ map: src.material.map, toneMapped: !1 }), q2 = new R(new Te(2, 2), pm2), prv = dn.getRenderTarget(), buf = new Uint8Array(PW * PW * 4);
        ((q2.position.z = -1), sc2.add(q2), dn.setRenderTarget(rtg), dn.render(sc2, cam2), dn.readRenderTargetPixels(rtg, 0, 0, PW, PW, buf), dn.setRenderTarget(prv));
        (rtg.dispose(), q2.geometry.dispose(), pm2.dispose());
        // ค่าที่อ่านได้เป็นสีเชิงเส้น → แปลงกลับเป็น sRGB · แถว 0 ของบัฟเฟอร์ = uv v=0
        for (let q = 0; q < buf.length; q += 4) for (let a = 0; a < 3; a++) buf[q + a] = Math.round(255 * Math.pow(buf[q + a] / 255, 1 / 2.2));
        let sm = 0;
        for (let q = 0; q < buf.length; q += 397) sm += buf[q];
        sm / (buf.length / 397) >= 8 && (px = buf);
      } catch (e) {}
    }
    let col = new Float32Array(n * 3),
      samp = (uu, vv) => {
        uu -= Math.floor(uu); vv -= Math.floor(vv);
        let x = uu * (PW - 1), y = vv * (PW - 1), x0 = Math.floor(x), y0 = Math.floor(y), fx = x - x0, fy = y - y0, out = [0, 0, 0];
        for (let [dx, dy, w] of [[0, 0, (1 - fx) * (1 - fy)], [1, 0, fx * (1 - fy)], [0, 1, (1 - fx) * fy], [1, 1, fx * fy]]) {
          let o = (Math.min(PW - 1, y0 + dy) * PW + Math.min(PW - 1, x0 + dx)) * 4;
          for (let a = 0; a < 3; a++) out[a] += (px[o + a] / 255) * w;
        }
        return out;
      };
    for (let i = 0; i < n; i++) {
      if (!ok[i]) continue;
      let c3;
      if (px) { let uv = uvAt(hits[i]); c3 = samp(uv[0], uv[1]); }
      else {   // สีขนมปังอบ: ด้านบนเหลืองทองเข้ม ข้างล่างอ่อนลง + จุดลายเล็กน้อย
        let up = dirs[i][1], nz = Math.sin(dirs[i][0] * 37.1 + dirs[i][2] * 23.7) * Math.sin(dirs[i][1] * 41.3 + dirs[i][0] * 11.9);
        c3 = [0.74 + 0.12 * (1 - up) * 0.5 + 0.04 * nz, 0.46 + 0.16 * (1 - up) * 0.5 + 0.03 * nz, 0.2 + 0.14 * (1 - up) * 0.5];
      }
      ((col[i * 3] = c3[0]), (col[i * 3 + 1] = c3[1]), (col[i * 3 + 2] = c3[2]));
    }
    // จุดที่ยิงไม่โดน (ก้นก้อน) เติมสีจากเพื่อนบ้าน แล้วทำให้ทั้งรูปทรงและสีเนียน
    for (let pass = 0; pass < 80; pass++) {
      let any = 0;
      for (let i = 0; i < n; i++)
        if (!ok[i]) {
          let f = nb(i).find((q) => ok[q] === 1 || ok[q] === 2);
          f !== void 0 && ((col[i * 3] = col[f * 3] * 0.97), (col[i * 3 + 1] = col[f * 3 + 1] * 0.97), (col[i * 3 + 2] = col[f * 3 + 2] * 0.97), (ok[i] = 3), (any = 1));
        }
      for (let i = 0; i < n; i++) ok[i] === 3 && (ok[i] = 2);
      if (!any) break;
    }
    for (let i = 0; i < n; i++) {
      let u3 = [SP.getX(i), SP.getY(i), SP.getZ(i)],
        L = Math.hypot(...[0, 1, 2].map((a) => [0, 1, 2].reduce((s2, b2) => s2 + E[b2][a] * u3[b2] * rad[b2], 0)));
      dist[i] = Math.max(L * 0.8, Math.min(L * 1.12, dist[i]));
    }
    for (let it = 0; it < 5; it++) {
      let nd = Float32Array.from(dist);
      for (let i = 0; i < n; i++) {
        let L2 = nb(i), m2 = L2.reduce((s2, q) => s2 + dist[q], 0) / L2.length;
        nd[i] = dist[i] * 0.5 + m2 * 0.5;
      }
      dist = nd;
    }
    for (let it = 0; it < 2; it++) {   // สีนุ่มขึ้นนิดหน่อย (ไม่มีจุดแตก) แต่ยังเห็นลายเมล็ด/รอยบั้ง
      let nc = Float32Array.from(col);
      for (let i = 0; i < n; i++) {
        let L2 = nb(i);
        for (let a = 0; a < 3; a++) nc[i * 3 + a] = col[i * 3 + a] * 0.6 + (L2.reduce((s2, q) => s2 + col[q * 3 + a], 0) / L2.length) * 0.4;
      }
      col = nc;
    }
    for (let i = 0; i < n; i++) SP.setXYZ(i, dirs[i][0] * dist[i], dirs[i][1] * dist[i], dirs[i][2] * dist[i]);
    // สีต่อจุดยอด → รูปเล็ก ๆ หนึ่งพิกเซลต่อหนึ่งจุด (แผนที่ละติจูด/ลองจิจูดของทรงกลมเอง ไม่มีรอยต่อเกาะ)
    //   ใช้รูปแทน vertex color เพราะตอนคาบ ชิ้นของถูกวาดด้วยเชดเดอร์ตัวน้อง (ไม่รองรับสีจุดยอด → เคยออกมาดำ)
    let TH = SEGH + 1, cv2 = document.createElement("canvas");
    ((cv2.width = W), (cv2.height = TH));
    let g3 = cv2.getContext("2d"), id = g3.createImageData(W, TH), SU = S.attributes.uv;
    for (let i = 0; i < n; i++) {
      for (let a = 0; a < 3; a++) id.data[i * 4 + a] = Math.max(0, Math.min(255, Math.round(col[i * 3 + a] * 255)));
      id.data[i * 4 + 3] = 255;
      SU.setXY(i, ((i % W) + 0.5) / W, 1 - (Math.floor(i / W) + 0.5) / TH);
    }
    g3.putImageData(id, 0, 0);
    let cv3 = document.createElement("canvas");   // ขยายเป็นรูปขนาดมาตรฐาน 128×64 (บางเครื่อง/บางเชดเดอร์อ่านรูปขนาดแปลก ๆ ไม่มี mipmap ไม่ได้ → ดำ)
    ((cv3.width = 128), (cv3.height = 64));
    let g4 = cv3.getContext("2d");
    ((g4.imageSmoothingEnabled = !0), g4.drawImage(cv2, 0, 0, 128, 64));
    let tex = new ut(cv3);
    ((tex.colorSpace = Ye), (tex.wrapS = tex.wrapT = 1001), (SU.needsUpdate = !0));
    S.computeVertexNormals();
    let mat = new X({ map: tex, roughness: 0.72, metalness: 0, side: Ke });   // สองหน้า: ตอนคาบ ชิ้นของอาจถูกกลับด้านตามแกนปาก
    return { geo: S, mat };
  }
  // ===== v203: อาหารที่ไม่มีโมเดลจริงในเกม → ปั้นใหม่ให้ดูเป็นธรรมชาติ (ผิวจาก canvas) =====
  function ccsTexC(w, h, draw) {
    let cv = document.createElement("canvas");
    ((cv.width = w), (cv.height = h), draw(cv.getContext("2d"), w, h));
    let t = new ut(cv);
    return ((t.colorSpace = Ye), t);
  }
  function ccsNoiseDots(g, w, h, n, cols) {
    for (let q = 0; q < n; q++) ((g.fillStyle = cols[q % cols.length]), g.beginPath(), g.arc(Math.random() * w, Math.random() * h, 0.6 + Math.random() * 2.2, 0, 7), g.fill());
  }
  var ccsFoodTex = {};
  function ccsBreastModel() {   // อกไก่ย่าง: ชิ้นอกนูน ผิวเหลืองทอง รอยตะแกรงไหม้
    let tx = (ccsFoodTex.breast ??= ccsTexC(256, 128, (g, w, h) => {
      let gr = g.createLinearGradient(0, 0, 0, h);
      (gr.addColorStop(0, "#e8b36a"), gr.addColorStop(0.5, "#d69a50"), gr.addColorStop(1, "#c98a45"), (g.fillStyle = gr), g.fillRect(0, 0, w, h));
      ccsNoiseDots(g, w, h, 700, ["rgba(140,80,30,.25)", "rgba(255,225,170,.3)"]);
      ((g.strokeStyle = "rgba(70,35,12,.75)"), (g.lineWidth = 7), (g.lineCap = "round"));
      for (let q = 0; q < 6; q++) (g.beginPath(), g.moveTo(20 + q * 44, 6), g.lineTo(-10 + q * 44, h - 6), g.stroke());
    }));
    let o = new J(), m = new R(new we(1, 28, 18), new X({ map: tx, roughness: 0.55 }));
    (m.scale.set(0.17, 0.055, 0.1), (m.position.y = 0.04), o.add(m));
    let t2 = new R(new we(1, 18, 12), new X({ map: tx, roughness: 0.55 }));
    (t2.scale.set(0.08, 0.045, 0.06), t2.position.set(0.13, 0.035, 0.02), o.add(t2));
    return o;
  }
  function ccsBodyGeo(L, Hh, W, prof, NU = 26, NV = 18) {   // ตัวปลา/ชิ้นเนื้อ: วงรีตามแนวยาว x (รัศมีตาม prof(u)) · uv: u ตามยาว v รอบตัว
    let P = [], U = [], I = [];
    for (let a = 0; a <= NU; a++) {
      let u = a / NU, r = prof(u), x = (u - 0.5) * L;
      for (let b = 0; b <= NV; b++) {
        let v = b / NV, t = v * Math.PI * 2;
        (P.push(x, Math.cos(t) * Hh * r, Math.sin(t) * W * r), U.push(u, 0.5 + 0.5 * Math.cos(t)));
      }
    }
    for (let a = 0; a < NU; a++) for (let b = 0; b < NV; b++) { let p = a * (NV + 1) + b, q = p + NV + 1; I.push(p, q, p + 1, q, q + 1, p + 1); }
    let g = new qe();
    (g.setAttribute("position", new Je(new Float32Array(P), 3)), g.setAttribute("uv", new Je(new Float32Array(U), 2)), g.setIndex(I), g.computeVertexNormals());
    return g;
  }
  function ccsSalmonModel() {   // แซลมอนย่าง: ชิ้นเนื้อส้มโค้งมน มีลายไขมันขาวเฉียง ขอบเกรียมนิด ๆ หนังเงินด้านล่าง
    let tx = (ccsFoodTex.salmon2 ??= ccsTexC(256, 128, (g, w, h) => {
      let gr = g.createLinearGradient(0, 0, 0, h);
      (gr.addColorStop(0, "#c96a3c"), gr.addColorStop(0.25, "#f2925f"), gr.addColorStop(0.75, "#f6a072"), gr.addColorStop(1, "#cfd6d8"), (g.fillStyle = gr), g.fillRect(0, 0, w, h));
      ((g.strokeStyle = "rgba(255,238,222,.8)"), (g.lineWidth = 2.5));
      for (let q = -6; q < 22; q++) (g.beginPath(), g.moveTo(q * 14, h * 0.15), g.quadraticCurveTo(q * 14 + 12, h * 0.5, q * 14 + 2, h * 0.82), g.stroke());
      ccsNoiseDots(g, w, h, 500, ["rgba(190,90,45,.25)", "rgba(255,200,160,.3)"]);
      g.fillStyle = "rgba(110,50,20,.35)";
      for (let q = 0; q < 4; q++) g.fillRect(30 + q * 55, 0, 9, h * 0.3);
    }));
    let o = new J(),
      m = new R(ccsBodyGeo(0.3, 0.05, 0.085, (u) => Math.pow(Math.sin(Math.PI * Math.min(1, Math.max(0, u * 0.94 + 0.03))), 0.45)), new X({ map: tx, roughness: 0.45 }));
    ((m.position.y = 0.045), m.scale.set(1, 0.85, 1), o.add(m));
    return o;
  }
  // v321: แซลมอนนึ่ง (ร้านถูกจัง) — ชิ้นแซลมอนหนาบนเขียงหินสีเข้ม + มะนาวฝาน + ใบผักชีฝรั่ง (ตรงกับรูปเมนู mart_salmon)
  function ccsSteamedSalmon() {
    if (ccsSteamedSalmon.src) return ccsSteamedSalmon.src.clone(true);
    let tx = (ccsFoodTex.salmon3 ??= ccsTexC(256, 128, (g, w, h) => {
      let gr = g.createLinearGradient(0, 0, 0, h);
      (gr.addColorStop(0, "#f08a5d"), gr.addColorStop(0.45, "#f7a173"), gr.addColorStop(0.8, "#f29468"), gr.addColorStop(1, "#e7d6cf"), (g.fillStyle = gr), g.fillRect(0, 0, w, h));
      ((g.strokeStyle = "rgba(255,236,220,.85)"), (g.lineWidth = 3));
      for (let q = -6; q < 22; q++) (g.beginPath(), g.moveTo(q * 15, h * 0.08), g.quadraticCurveTo(q * 15 + 14, h * 0.5, q * 15 + 3, h * 0.9), g.stroke());
      ccsNoiseDots(g, w, h, 380, ["rgba(225,110,60,.25)", "rgba(255,215,185,.35)"]);
    }));
    let o = new J(),
      board = new R(new Dc(0.56, 0.036, 0.34, 2, 0.016), Ae(0x4b3427, 0.82));
    ((board.position.y = 0.018), o.add(board));
    let f = new R(ccsBodyGeo(0.32, 0.075, 0.12, (u) => Math.pow(Math.sin(Math.PI * Math.min(1, Math.max(0, u * 0.94 + 0.03))), 0.3)), new X({ map: tx, roughness: 0.5 }));
    (f.scale.set(1, 0.8, 1), f.position.set(-0.04, 0.036 + 0.075 * 0.8 * 0.92, -0.01), (f.rotation.y = 0.12), o.add(f));
    let lem = new R(new re(0.07, 0.07, 0.03, 18, 1, !1, 0, Math.PI), Ae(0xf6d64a, 0.45)),
      pith = new R(new re(0.058, 0.058, 0.032, 18, 1, !1, 0, Math.PI), Ae(0xfff3b8, 0.6));
    let lg = new J();
    (lem.rotation.x = Math.PI / 2, pith.rotation.x = Math.PI / 2, lg.add(lem), lg.add(pith));
    (lg.position.set(0.17, 0.036, 0.06), (lg.rotation.y = -0.6), o.add(lg));
    let leaf = Ae(0x4f8a2e, 0.6);
    for (let [x, z2, r2] of [[-0.06, -0.02, 0], [-0.02, -0.05, 1.3], [-0.09, -0.06, 2.4], [-0.05, 0.01, 3.6]]) {
      let l2 = new R(new we(1, 10, 8), leaf);
      (l2.scale.set(0.028, 0.008, 0.018), l2.position.set(x, 0.036 + 0.075 * 0.8 * 1.84, z2), (l2.rotation.y = r2), o.add(l2));
    }
    ccsSteamedSalmon.src = o;
    return o.clone(true);
  }
  // v321: ของเล่นบีบเสียงรูปกระดูก — ยางสีเหลืองเงา มีจุดบุ๋มกลางแท่ง (ตรงกับรูปเมนู shop_squeak · คนละโมเดลกับกระดูกแทะสีครีม)
  function ccsSqueakBone(i = 0.3) {
    let e = new J(),
      t = new X({ color: 0xf2bd45, roughness: 0.32, metalness: 0.02 }),
      d = new X({ color: 0xc98a1f, roughness: 0.5 }),
      n = new R(new re(0.1, 0.1, 0.56, 16), t);
    ((n.rotation.z = Math.PI / 2), n.scale.set(1, 1, 0.82), e.add(n));
    for (let o of [-0.31, 0.31]) for (let r of [-0.085, 0.085]) {
      let a = new R(new we(0.13, 16, 12), t);
      (a.scale.set(1, 0.85, 1), a.position.set(o, 0, r), e.add(a));
    }
    for (let q = 0; q < 7; q++) {
      let dot = new R(new we(0.014, 8, 6), d);
      (dot.scale.set(1, 0.35, 1), dot.position.set(-0.12 + q * 0.04, 0.084, (q % 2 ? 0.03 : -0.02)), e.add(dot));
    }
    let s = new J();
    return ((e.position.y = 0.11), (e.rotation.y = 0.5), s.add(e), s.scale.setScalar(i / 0.9), s);
  }
  function ccsFishModel(kind) {   // ปลาทูนึ่ง (ตัวเรียว หลังเขียวคล้ำลายหยัก ท้องเงิน) / ปลานิลนึ่ง (ตัวป้อม ลายพาดจาง ๆ) · ครีบหลัง ครีบหาง ตา
    let mk = kind === "mackerel",
      tx = (ccsFoodTex[kind + "2"] ??= ccsTexC(256, 128, (g, w, h) => {
        let gr = g.createLinearGradient(0, 0, 0, h);
        mk ? (gr.addColorStop(0, "#f2f1ea"), gr.addColorStop(0.45, "#c9d0cc"), gr.addColorStop(0.62, "#6f8f90"), gr.addColorStop(1, "#2d4448")) : (gr.addColorStop(0, "#ecebe3"), gr.addColorStop(0.5, "#a7aaa0"), gr.addColorStop(1, "#4d554f"));
        ((g.fillStyle = gr), g.fillRect(0, 0, w, h));
        if (mk) { (g.strokeStyle = "rgba(25,40,42,.75)"), (g.lineWidth = 2.5); for (let q = 0; q < 26; q++) (g.beginPath(), g.moveTo(q * 10, h * 0.66), g.quadraticCurveTo(q * 10 + 6, h * 0.82, q * 10 - 2, h), g.stroke()); }
        else { g.fillStyle = "rgba(40,45,40,.2)"; for (let q = 0; q < 9; q++) g.fillRect(20 + q * 25, h * 0.45, 9, h * 0.55); }
        ccsNoiseDots(g, w, h, 700, ["rgba(255,255,255,.22)", "rgba(0,0,0,.08)"]);
        g.fillStyle = "rgba(60,40,30,.35)";   // นึ่งแล้ว: หนังย่นเป็นจุดคล้ำเล็กน้อย
        for (let q = 0; q < 30; q++) g.fillRect(Math.random() * w, Math.random() * h * 0.6, 3, 1.5);
      })),
      mt3 = new X({ map: tx, roughness: 0.32, metalness: 0.12 }),
      fin = new X({ color: mk ? 6979450 : 7895160, roughness: 0.5, side: Ke, transparent: !0, opacity: 0.85 }),
      L = mk ? 0.42 : 0.36, Hh = mk ? 0.055 : 0.085, W = mk ? 0.03 : 0.035,
      o = new J(),
      b = new R(ccsBodyGeo(L, Hh, W, (u) => (u < 0.08 ? 0.25 + u * 4 : 1) * Math.pow(Math.sin(Math.PI * (0.12 + u * 0.8)), 0.65) * (u > 0.9 ? 1 - (u - 0.9) * 6 : 1) + 0.02), mt3);
    ((b.position.y = Hh + 0.005), (b.rotation.x = 0), o.add(b));
    let tail = new qe(), tl0 = -L / 2 + 0.02;   // ครีบหางแฉก
    (tail.setAttribute("position", new Je(new Float32Array([tl0, 0, 0, tl0 - 0.09, 0.06, 0, tl0 - 0.06, 0, 0, tl0, 0, 0, tl0 - 0.06, 0, 0, tl0 - 0.09, -0.06, 0]), 3)), tail.computeVertexNormals());
    let tm = new R(tail, fin);
    ((tm.position.y = Hh + 0.005), o.add(tm));
    let dg = new qe();   // ครีบหลัง
    (dg.setAttribute("position", new Je(new Float32Array([-0.08, 0, 0, 0.06, 0, 0, -0.04, 0.05, 0]), 3)), dg.computeVertexNormals());
    let dm = new R(dg, fin);
    (dm.position.set(0, Hh * 2 - 0.006, 0), o.add(dm));
    for (let sg of [-1, 1]) { let ey = new R(new we(0.011, 10, 8), new X({ color: 14540253, roughness: 0.15 })); ey.position.set(L / 2 - 0.045, Hh * 1.25, sg * W * 0.75); o.add(ey); let pu = new R(new we(0.006, 8, 6), new X({ color: 1118481 })); pu.position.set(L / 2 - 0.042, Hh * 1.25, sg * W * 0.95); o.add(pu); }
    return o;
  }
  function ccsPieModel() {   // พายไก่: แป้งพายสีทอง ขอบจีบ หน้าตาข่ายไขว้
    let tx = (ccsFoodTex.pie ??= ccsTexC(256, 256, (g, w, h) => {
      ((g.fillStyle = "#8a4a1e"), g.fillRect(0, 0, w, h));
      g.fillStyle = "#e2a85c";
      for (let q = 0; q < 6; q++) (g.fillRect(16 + q * 40, 0, 22, h), g.fillRect(0, 16 + q * 40, w, 22));
      ccsNoiseDots(g, w, h, 600, ["rgba(170,95,35,.35)", "rgba(255,225,160,.35)"]);
    }));
    let o = new J(),
      crust = new X({ color: 14524250, roughness: 0.6 }),
      body = new R(new re(0.15, 0.13, 0.07, 32), crust);
    ((body.position.y = 0.035), o.add(body));
    let top = new R(new re(0.145, 0.145, 0.006, 32), [new X({ color: 14524250 }), new X({ map: tx, roughness: 0.55 }), crust]);
    ((top.position.y = 0.072), o.add(top));
    for (let q = 0; q < 22; q++) { let a = (q / 22) * Math.PI * 2, k2 = new R(new we(0.018, 8, 6), crust); k2.scale.set(1, 0.7, 1.2); k2.position.set(Math.cos(a) * 0.15, 0.07, Math.sin(a) * 0.15); o.add(k2); }
    return o;
  }
  // ของกินที่เก็บได้ในฉาก → โมเดลจริงในเกม (ไม่มีก็ปั้นใหม่)
  var CCS_PICKREAL = { "ปลาย่าง": () => ccsFishModel("mackerel"), "น่องไก่": () => ccsM("leg_0"), "สเต๊กติดกระดูก": () => ccsM("deli_35"), "ไส้กรอก": () => ccsM("sasuage_003"), "ปลาแซลมอนย่าง": ccsSalmonModel, "ไข่ต้ม": () => ccsM("egg_001"), "ข้าวไข่": () => ccsM("dk_bento"), "ฟักทองนึ่ง": () => ccsM("Pumpkin_Quarter"), "แอปเปิ้ล": () => ccsM("dk_apple"), "แตงโม": () => ccsM("watermelon_003"), "ช็อกโกแลต": () => ccsM("bar_001") },
    ccsPickSz = {},
    ccsPickT = 0;
  function ccsPickModel(t) {
    let f = CCS_PICKREAL[t.name];
    if (!f) return null;
    let o = null;
    try { o = f(); } catch (e) {}
    if (!o) return null;
    let sz = (ccsPickSz[t.name] ??= (() => { let q = t.ccsMake0 ? t.ccsMake0() : null; if (!q) return 0.35; q.updateMatrixWorld(!0); let s2 = new mt().setFromObject(q).getSize(new H()); return Math.max(s2.x, s2.y, s2.z) || 0.35; })());
    o.updateMatrixWorld(!0);
    let bb = new mt().setFromObject(o), s3 = bb.getSize(new H()), c = bb.getCenter(new H()), k = (sz * 1.15) / Math.max(s3.x, s3.y, s3.z, 1e-3), g = new J();
    (o.position.sub(new H(c.x, bb.min.y, c.z)), g.add(o), (o.parent.scale.setScalar(k)));
    let w = new J();
    return (w.add(g), (w.userData.real = 1), w);
  }
  function ccsPickTick(e) {   // เปลี่ยนโมเดลของกินในฉากเป็นของจริงเมื่อโหลดโมเดลเสร็จ
    if ((ccsPickT -= e) > 0 || typeof z4 == "undefined" || typeof pi == "undefined") return;
    ccsPickT = 2;
    // v203: หมาตัวอื่น (เพื่อน/หมาในเมือง/ในร้าน) วาดหลังเงาเอ็กซเรย์ของน้อง → ยืนบังกันแล้วไม่ขึ้นเงาสีส้มซ้อนทับตัวเพื่อน
    for (let L of [typeof Pr != "undefined" ? Pr : [], typeof El != "undefined" ? El : [], typeof wT != "undefined" ? wT : []])
      for (let q of L) q.rig?.root && !q.rig.ro3 && ((q.rig.ro3 = 1), q.rig.root.traverse((m) => m.isMesh && (m.renderOrder = 3)));
    for (let t of pi) if (!t.ccsMake0) ((t.ccsMake0 = t.make), (t.make = () => ccsPickModel(t) ?? t.ccsMake0()));
    for (let b of z4) {
      if (b.kind !== "food" || b.sp.userData.real) continue;
      let n = ccsPickModel(pi[b.food]);
      if (!n) continue;
      (n.scale.setScalar(1.5), n.position.copy(b.sp.position), (n.rotation.y = b.sp.rotation.y), (n.visible = b.sp.visible), K.remove(b.sp), K.add(n), (b.sp = n));
    }
  }
  // คืนฟังก์ชันสร้างโมเดลอาหารจริงของเมนูนี้ (ไม่มี → null)
  function ccsFoodFn(k) {
    k === "dk:ribeyebd" && (k = "dk:ribeye"); k === "dk:orsoda" && (k = "dk:soda");   // v379: คีย์แยกของโมเดลร้านตลาด/ตู้กดน้ำ
    if(k==="dk:ribeye"||k==="dk:panbeef"){   // v321: dk:tbone ถูกตัดออกแล้ว · เนื้อย่างกระทะร้อนที่ท่าเรือใช้คีย์ dk:panbeef
      return ()=>ccsGrillBeef(k);   // v334: ริบอาย = เขียงไม้+โรสแมรี่ · กระทะร้อน = กระทะเหล็กบนถาดไม้ (เดิมใช้โมเดลสเต็กสำเร็จรูป 2 แบบที่หน้าตาคล้ายกันมาก)
    }
    if(k==="dk:salmonpk")return ()=>ccsBoardwalkModels.has("salmon-steak")?ccsFitBoardwalkArt(ccsBoardwalkModels.get("salmon-steak"),.42):ccsMarketFood(k,true);   // v323: โมเดลแซลมอนที่ส่งมา (ยังโหลดไม่เสร็จ → เนื้อปลาเดิม)   // v322: แซลมอนสดแพ็ก ตอนคาบ/กิน = เนื้อปลาส้มหนาแบบเดิม ไม่ใช่ถาดแพ็ก (ชั้นวาง/รูปเมนูยังเป็นแพ็ก)
    if (ccsHasMarketFood(k)) return () => ccsMarketFood(k);
    const pastry = ccsPastryKind(k);
    if (pastry) return () => ccsPastryModel(pastry);
    for (let [re2, f] of CCS_FOODMAP)
      if (re2.test(k)) {
        let o = null;
        try {
          o = f();
        } catch (e) {}
        return o ? () => f() ?? new J() : null;
      }
    return null;
  }
  function ccsFoodThumb(k) {
    let f = ccsFoodFn(k);
    return f && typeof ccsThumb == "function" ? ccsThumb("f:" + k, f) : "";
  }
