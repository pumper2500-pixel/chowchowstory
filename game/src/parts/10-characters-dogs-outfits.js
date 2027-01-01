  // v188: ขอบเขตเสื้อแบบนุ่ม (0..1) ใช้ร่วมกันทั้ง vertex/fragment/ชั้นขน — b = ความกว้างขอบไล่ (หน่วย uL)
  var ccsWearGL = `
// v325: เนื้อผ้าแต่ละชุด — k = ความลึกรอยพับ/ความพลิ้ว · r = ความด้าน (ต่ำ = มันวาว)
float ccsClothK(float t) {
  return t > 29.5 ? (t > 44.5 && t < 46.5 ? 0.35 : t > 46.5 && t < 47.5 ? 0.6 : t > 47.5 && t < 49.5 ? 0.35 : t > 40.5 && t < 41.5 ? 0.3 : t > 42.5 && t < 43.5 ? 0.45 : 0.62) : t < 1.5 ? 0.8 : t < 4.5 ? 0.85 : t < 7.5 ? 0.7 : t < 8.5 ? 0.85 : t < 9.5 ? 0.7 : t < 10.5 ? 1.0 : t < 11.5 ? 0.55 : t < 12.5 ? 0.85
       : t < 13.5 ? 0.5 : t < 14.5 ? 0.55 : t < 15.5 ? 0.85 : t < 16.5 ? 0.4 : t < 17.5 ? 0.5 : t < 18.5 ? 0.75 : t < 19.5 ? 0.6 : t < 20.5 ? 0.45 : t < 21.5 ? 1.0 : t < 22.5 ? 0.9 : 0.42;
}
float ccsClothR(float t) {
  return t > 29.5 ? (abs(t - 34.0) < 0.5 ? 0.30 : abs(t - 46.0) < 0.5 ? 0.36 : abs(t - 45.0) < 0.5 ? 0.55 : abs(t - 41.0) < 0.5 ? 0.58 : abs(t - 49.0) < 0.5 ? 0.55 : 0.86) : t > 22.5 ? 0.92 : t > 21.5 ? 0.42 : t > 19.5 && t < 20.5 ? 0.6 : t > 16.5 && t < 17.5 ? 0.5 : t > 15.5 && t < 16.5 ? 0.62 : t > 9.5 && t < 10.5 ? 0.55 : 0.86;
}
float ccsRomp377(float t) { return step(38.5, t) * max(max(step(t, 40.5), step(abs(t - 43.5), 1.0)), step(abs(t - 49.0), 0.5)); }   // ชุดหมีมีขากางเกง คลุมก้น
float ccsWearM(vec3 p, float b) {
  if (uPat < 0.5) return 0.0;
  #ifdef CCS_TAIL
  return 0.0;
  #endif
  b *= uL;
  float zFr = uZF + 0.06 * uL, zBk = uZB - 0.12 * uL, dg377 = step(22.5, uPat) * step(uPat, 29.5), wd377 = step(22.5, uPat), fu377 = max(dg377, ccsRomp377(uPat)), vs377 = max(dg377, step(abs(uPat - 41.0), 0.5) + step(abs(uPat - 48.0), 0.5));
  zFr += wd377 * 0.5 * uL; zBk -= fu377 * 0.5 * uL;   // v377: ชุดพะยูนคลุมอกถึงใต้คางและคลุมก้น
  // v189: ท้องช่วงระหว่างขาหน้า-ขาหลัง เสื้อคลุมลงมาถึงใต้ท้อง — เดิมขอบล่างเป็นระนาบ y คงที่ตัดผ่านผิวท้องที่แบนราบ
  //        → ขอบเสื้อ/ขอบยางยืดกลายเป็นแผ่นด่างเป็นเหลี่ยม ๆ ใต้ท้อง (เห็นชัดตอนนอนตะแคง/นอนหงาย)
  float bz = smoothstep(uZB + uBelly.x * uL, uZB + (uBelly.x + 0.07) * uL, p.z) * (1.0 - smoothstep(uZF - (uBelly.y + 0.07) * uL, uZF - uBelly.y * uL, p.z));
  bz = max(bz, (1.0 - smoothstep(0.035 * uL, 0.065 * uL, abs(p.x))) * smoothstep(uZB + uBelly.x * uL, uZB + (uBelly.x + 0.07) * uL, p.z));   // อกระหว่างขาหน้า
  float yLo = mix(uHip * 0.66, uHip * uBelly.z, bz);
  if (vs377 > 0.5) {   // v377: ชุดพะยูน/เสื้อกั๊กไม่มีแขน — รูขาหน้าโค้งมนสูงถึงไหล่ ขาหลังเว้าโค้งพ้นต้นขา
    float af = clamp((p.z - (uZF - 0.02 * uL)) / (0.205 * uL), -1.0, 1.0), ar = clamp((p.z - (uZB + 0.05 * uL)) / (0.290 * uL), -1.0, 1.0), sx = smoothstep(0.035 * uL, 0.140 * uL, abs(p.x));
    float ca = cos(af * 1.5708), cr = cos(ar * 1.5708);
    yLo = mix(yLo, max(yLo, uHip * (0.80 + max(0.42 * pow(ca, 0.9), 0.28 * pow(cr, 0.9)))), sx);
  }
  float torso = smoothstep(yLo - b, yLo + b, p.y) * (1.0 - smoothstep(0.97 * uH - b, 0.97 * uH + b, p.y))
    * smoothstep(zBk - b, zBk + b, p.z) * (1.0 - smoothstep(zFr - b, zFr + b, p.z));
  torso *= 1.0 - (1.0 - fu377) * (1.0 - smoothstep(uZB - 0.02 * uL - b, uZB - 0.02 * uL + b, p.z)) * smoothstep(0.6 * uH - b, 0.6 * uH + b, p.y);
  torso *= 1.0 - smoothstep(0.18, 0.32, (1.0 - smoothstep(uTailZ - 0.08, uTailZ, p.z)) * smoothstep(uTailY, uTailY1, p.y));
  torso *= 1.0 - (1.0 - wd377) * smoothstep(uZF - 0.06 * uL - b, uZF - 0.06 * uL + b, p.z) * smoothstep(0.66 * uH - b, 0.66 * uH + b, p.y);
  if (uPat > 29.5) torso *= 1.0 - smoothstep(-b, b, dot(vec2(p.y - 0.6174 * uH, p.z - 0.2870 * uH), vec2(0.5396, 0.8419)) - 0.006 * uH);   // เสื้อทุกตัว: จบพอดีใต้วงปก ขนแผงคอฟูล้นปกขึ้นมา
  else if (wd377 > 0.5) {   // คอเสื้อเอียงตามแนวปลอกคอจริง (อกคลุมถึงใต้คาง หัวไม่โดนผ้า)
    float nk = dot(vec2(p.y - 0.617 * uH, p.z - 0.287 * uH), vec2(0.636, 0.771)) - 0.055 * uH;
    torso *= 1.0 - smoothstep(-b, b, nk) * smoothstep(0.60 * uH - b, 0.60 * uH + b, p.y);
  }
  if (uPat > 21.5 && uPat < 22.5) {   // v323: กางเกงมวยไทย — คลุมแค่ครึ่งหลังของตัวถึงต้นขาหลัง (อก/ขาหน้าขนฟูตามปกติ ไม่มีแขนเสื้อ)
    float zW = uZMid - 0.02 * uL, yT = uHip * 0.42;
    float tr = smoothstep(yT - b, yT + b, p.y) * (1.0 - smoothstep(0.97 * uH - b, 0.97 * uH + b, p.y))
      * smoothstep(zBk - b, zBk + b, p.z) * (1.0 - smoothstep(zW - b, zW + b, p.z));
    tr *= 1.0 - (1.0 - smoothstep(uZB - 0.02 * uL - b, uZB - 0.02 * uL + b, p.z)) * smoothstep(0.6 * uH - b, 0.6 * uH + b, p.y);
    tr *= 1.0 - smoothstep(0.18, 0.32, (1.0 - smoothstep(uTailZ - 0.08, uTailZ, p.z)) * smoothstep(uTailY, uTailY1, p.y));
    return tr;
  }
  float sleeve = smoothstep(uHip * 0.42 - b, uHip * 0.42 + b, p.y) * (1.0 - smoothstep(uHip * 0.72 - b, uHip * 0.72 + b, p.y))
    * smoothstep(uZF - 0.15 * uL - b, uZF - 0.15 * uL + b, p.z) * (1.0 - smoothstep(uZF + 0.15 * uL - b, uZF + 0.15 * uL + b, p.z));
  if (vs377 > 0.5) return torso;   // พะยูน/ไดโน/เกราะไวกิ้ง/ชูชีพ ไม่มีแขน
  if (fu377 > 0.5) {   // ชุดหมีมีขากางเกง
    float zP = uZB + 0.10 * uL; sleeve = max(sleeve, smoothstep(uHip * 0.42 - b, uHip * 0.42 + b, p.y) * (1.0 - smoothstep(uHip * 0.80 - b, uHip * 0.80 + b, p.y)) * (1.0 - smoothstep(zP - b, zP + b, p.z)) * smoothstep(zBk - 0.06 * uL - b, zBk - 0.06 * uL + b, p.z));
  }
  return max(torso, sleeve);
}
`;
  var Qn = (i, e = 0.85) => new X({ color: i, roughness: e, metalness: 0 }),
    ky = new X({ color: 1708560, roughness: 0.15, metalness: 0 }),
    e7 = new be({ color: 16777215 }),
    Yr = new X({ color: 2759704, roughness: 0.3 }),
    t7 = new be({ color: 16752560, transparent: !0, opacity: 0.55, depthWrite: !1 });
  function Nt(i, e, t, n, s = 1, o = 1, r = 1, a = 0, c = 0, l = 0) {
    let h = i.clone();
    return (
      h.applyMatrix4(new Oe().compose(new H(e, t, n), new At().setFromEuler(new Yn(a, c, l)), new H(s, o, r))),
      h
    );
  }
  var An = (i, e) => {
    let t = new R(i, e);
    return ((t.castShadow = !0), (t.receiveShadow = !0), t);
  };
  function n7(i, e, t, n, s) {
    let o = [];
    for (let r of [-1, 1]) {
      let a = An(new we(s, 14, 10), ky);
      (a.position.set(e * r, t, n), a.scale.set(1, 1.15, 0.6));
      let c = new R(new we(s * 0.35, 8, 6), e7);
      (c.position.set(s * 0.35, s * 0.45, s * 0.7), a.add(c), i.add(a), o.push(a));
    }
    return o;
  }
  // v129: หมุนมุมให้อยู่ในช่วง -π..π แบบไม่วนลูป (ค่าใหญ่มาก/อินฟินิตี้เคยทำให้เกมค้างได้)
  function ccsWrapA(i) {
    if (!Number.isFinite(i)) return 0;
    let e = Math.PI * 2;
    return ((((i + Math.PI) % e) + e) % e) - Math.PI;
  }
  // v330: คนไกลกล้องอัปเดตท่าทางห่างขึ้น (35 ม.+ ทุก 3 เฟรม · 70 ม.+ ทุก 6 เฟรม) ลดงาน CPU ที่หนักสุดอันดับต้น ๆ
  function ccsMixLod(i, a, e) {
    let cam = typeof Lt != "undefined" ? Lt.position : null, dc = cam ? i.root.position.distanceToSquared(cam) : 0, sk = dc > 4900 ? 5 : dc > 1225 ? 2 : 0;
    i.mixAcc = (i.mixAcc ?? 0) + e;
    if ((i.mixK = (i.mixK ?? 0) + 1) > sk) { a.mixer.update(i.mixAcc); i.mixAcc = 0; i.mixK = 0; }
  }
  function Qi(i, e, t, n) {
    ((i.t += e), i.face?.update(e), i.life && ccsLifeTick(i, e, t));
    let s = t > 0.3,
      o = i.t * (s ? 6 + t * 1.1 : 1);
    if (n !== null) {
      let h = n - i.yaw;
      h = ccsWrapA(h);
      // v191: กดถอยหลังสั้น ๆ (เดินช้า) → เดินถอยหลัง ไม่หมุนตัวกลับทันที · กดค้างเกิน 0.7 วิ ค่อยหันตัว
      let bk = i.quad && i.chowF && Math.abs(h) > 2.5 && t > 0.25 && t < 6.6 && (i.ccsBkT ?? 0) < 0.7;
      (i.ccsBkT = Math.abs(h) > 2.5 && t > 0.25 ? (i.ccsBkT ?? 0) + e : 0), (i.ccsBack = bk);
      bk || (i.yaw += h * (1 - Math.exp(-e * 9)));
    } else i.ccsBack = !1;
    i.root.rotation.y = i.yaw;
    i.bib351 && bibTick351(i, e);   // v351: ผ้ากันเปื้อนพลิ้วจริง
    let r = s ? Math.min(1, t / 4) : 0,
      a = i.person,
      c = i.sit;
    if ((c?.on && ((i.yaw = c.yaw), (i.root.rotation.y = c.yaw)), a)) {
      let h = i.mv ?? (i.mv = { on: !1, t: 0 }),
        f = t > (h.on ? 0.15 : 0.35);
      (f !== h.on ? ((h.t += e), h.t > (f ? 0.08 : 0.25) && ((h.on = f), (h.t = 0))) : (h.t = 0),
        a.set(h.on && !c?.on ? "walk" : a.mood, Math.max(t, h.on ? 0.6 : 0)),
        ccsMixLod(i, a, e),
        c && A7(i, c, e),
        typeof ccsUmbHold == "function" && ccsUmbHold(i, e), i.pho && ccsSafe(phoPose, i, e));   // v331: ฝนตกกางร่ม · v384: ยกมือถือถ่ายรูป
      return;
    }
    if (i.quad) {
      let h = i.gait ?? (i.gait = { ph: 0, amp: 0, gal: 0 }),
        // v213: ตัวเล็กก้าวถี่ขึ้นตามขนาดตัว (เดิมทุกตัวก้าวจังหวะเท่าตัวหลัก → ตัวเล็กขาไม่ทันพื้น ดูลอยไถลไป)
        ks = i.chowF ? Math.max(0.7, Math.min(1.9, 0.8 / (i.root.scale.x || 0.8))) : 1,
        tk = t * ks,
        f = t > 0.25 ? Math.min(1, 0.3 + tk / 5) : 0,
        d = t > 0.25 ? Math.min(1, Math.max(0, (tk - 8.6) / 1.8)) : h.gal;
      ((h.amp += (f - h.amp) * Math.min(1, e * (f > h.amp ? 7 : 5))), (h.gal += (d - h.gal) * Math.min(1, e * 3.5)));
      let u = h.gal,
        p = h.amp,
        m = u * u * (3 - 2 * u),
        E = (5.2 + Math.min(tk, 12) * 0.85) * (1 - m) + (8.5 + Math.min(tk, 14) * 0.55) * m;
      h.ph += e * E * (p > 0.01 ? 1 : 0) * (i.ccsBack ? -0.8 : 1);   // v191: เดินถอยหลัง ขาก้าวย้อน
      let g = h.ph;
      (i.legs.forEach((x, b) => {
        x.rotation.x = Math.sin(g + (b === 0 || b === 3 ? 0 : Math.PI)) * 0.7 * p;
      }),
        (i.body.position.y = Math.abs(Math.sin(g)) * (0.028 * (1 - m) + 0.085 * m) * p + Math.sin(i.t * 2) * 0.008),
        (i.body.rotation.z = Math.sin(g) * 0.035 * (1 - m) * p),
        (i.body.rotation.x = (Math.sin(g + 0.9) * 0.075 * m - 0.03 * m) * p),
        (i.head.rotation.x = Math.sin(g * 2) * 0.05 * p + Math.sin(i.t * 0.7) * 0.04),
        (i.head.rotation.y = s ? 0 : Math.sin(i.t * 0.5) * 0.35),
        i.tail && (i.tail.rotation.z = Math.sin(i.t * (s ? 10 : 3)) * 0.25));
      let y = i.uni;
      if (y) {
        ((y.uPhase.value = g),
          (y.uAmp.value = 0.52 * p * (1 + 0.5 * m)),
          y.uGal && (y.uGal.value = m),
          (y.uWag.value = i.t * (s ? 13 : 5)),
          i.body.scale.set(1, 1 + Math.sin(i.t * 2.4) * 0.012, 1));
        let x = y.uJaw,
          b = Math.sin(i.t * 0.45 + i.yaw) > 0.55 ? 0.65 + Math.abs(Math.sin(i.t * 5)) * 0.3 : 0,
          w = s ? (m > 0.25 || (i.ccsA?.pant ?? 0) > 0.35 ? 0.4 + m * 0.3 + Math.abs(Math.sin(i.t * (9 + 4 * m))) * 0.45 : i.chowF ? CCS_JAWC : 0.25) : b;   // v193: เดินปกติปากปิด อ้าปากหอบเฉพาะตอนวิ่ง/เหนื่อย
        x.value += (w - x.value) * Math.min(1, e * 8);
        let v = i.tongue;
        if (v) {
          let _ = Math.max(0, x.value - 0.12);
          ((v.visible = _ > 0.02), v.scale.set(1, 0.4 + _ * 0.9, 0.5 + _ * 0.7), (v.rotation.x = 0.35 + _ * 0.5));
        }
      }
      if (i.puppy && !i.ccsSwimD && (i.ccsJy??0)<=.01) {
        // Keep the standing paws on the surface while leaving the adult pose rig intact.
        i.body.position.y -= i.puppy.pawFloor * i.body.scale.y;
        if(!s)i.body.position.y -= Math.sin(i.t * 2) * .008;
      }
      (i.tongue && (i.tongue.scale.y = s ? 0.75 + Math.sin(i.t * 14) * 0.2 : 0.5), L7(i, e, s));
    } else
      (i.legs.forEach((h, f) => {
        h.rotation.x = Math.sin(o + f * Math.PI) * 0.65 * r;
      }),
        i.arms.forEach((h, f) => {
          ((h.rotation.x = Math.sin(o + (f + 1) * Math.PI) * 0.55 * r),
            (h.rotation.z = (f ? -1 : 1) * (0.12 + Math.sin(i.t * 1.6) * 0.03)));
        }),
        (i.body.position.y = Math.abs(Math.sin(o)) * 0.05 * r),
        (i.body.rotation.y = Math.sin(o) * 0.08 * r),
        (i.body.scale.y = 1 + Math.sin(i.t * 2.2) * 0.012),
        (i.head.rotation.z = Math.sin(i.t * 0.9) * 0.05),
        (i.head.rotation.y = s ? 0 : Math.sin(i.t * 0.4) * 0.3),
        i.tail && (i.tail.rotation.y = Math.sin(i.t * 3) * 0.3));
    i.blink -= e;
    let l = i.blink < 0.12 ? 0.1 : 1;
    for (let h of i.eyes) h.scale.y = 1.15 * l;
    i.blink < 0 && (i.blink = 2 + Math.random() * 4);
  }
  var Di = (i, e, t) => {
      let n = (i[0] - e[0]) / t[0],
        s = (i[1] - e[1]) / t[1],
        o = (i[2] - e[2]) / t[2];
      return (Math.sqrt(n * n + s * s + o * o) - 1) * Math.min(t[0], t[1], t[2]);
    },
    Bs = (i, e, t) => {
      let n = Math.max(t - Math.abs(i - e), 0) / t;
      return Math.min(i, e) - n * n * t * 0.25;
    };
  function Gg(i, e, t) {
    let n = new rp(i, new be(), !1, !0, 16e4),
      s = n.size,
      o = s / 2;
    for (let c = 0; c < s; c++)
      for (let l = 0; l < s; l++)
        for (let h = 0; h < s; h++) {
          let f = [(h - o) / o, (l - o) / o, (c - o) / o],
            d = c * s * s + l * s + h,
            u = e(f);
          n.field[d] = 80 - u * 500;
          let [p, m] = t(f);
          ((n.palette[d * 3] = p), (n.palette[d * 3 + 1] = m), (n.palette[d * 3 + 2] = 0));
        }
    n.update();
    let r = n.count,
      a = new qe();
    return (
      a.setAttribute("position", new Je(n.positionArray.slice(0, r * 3), 3)),
      a.setAttribute("normal", new Je(n.normalArray.slice(0, r * 3), 3)),
      a.setAttribute("tone", new Je(n.colorArray.slice(0, r * 3), 3)),
      n.geometry.dispose(),
      a
    );
  }
  var i7 = 0.13,
    qg = [0, 0.36, 0.42],
    hp = [0.6, 0.56, 0.44];
  function s7(i) {
    let e = Di(i, [0, 0.06, -0.44], [0.42, 0.4, 0.34]);
    ((e = Bs(e, Di(i, [0, 0.08, -0.12], [0.43, 0.4, 0.44]), i7)),
      (e = Bs(e, Di(i, qg, hp), 0.18)),
      (e = Bs(e, Di(i, [0, 0.38, 0.7], [0.32, 0.31, 0.26]), 0.1)));
    for (let t of [-1, 1])
      ((e = Bs(e, Di(i, [t * 0.13, 0.5, 0.86], [0.14, 0.075, 0.08]), 0.04)),
        (e = Bs(e, Di(i, [t * 0.13, 0.28, 0.9], [0.14, 0.12, 0.11]), 0.05)),
        (e = Bs(e, Di(i, [t * 0.27, 0.84, 0.4], [0.11, 0.12, 0.065]), 0.05)),
        (e = Bs(e, Di(i, [t * 0.23, -0.14, 0.3], [0.16, 0.22, 0.16]), 0.1)),
        (e = Bs(e, Di(i, [t * 0.23, -0.1, -0.5], [0.18, 0.23, 0.19]), 0.1)));
    ((e = Bs(e, Di(i, [0, 0.36, 0.95], [0.11, 0.09, 0.09]), 0.05)),
      (e = Bs(e, Di(i, [0, 0.19, 0.86], [0.12, 0.07, 0.08]), 0.05)));
    for (let t of [-1, 1]) e = Math.max(e, -Di(i, [t * 0.13, 0.42, 0.97], [0.12, 0.022, 0.06]));
    return e;
  }
  function o7(i) {
    let e = Math.max(0, 1 - Math.hypot(i[0] / 0.34, (i[1] - 0.4) / 0.32, (i[2] - 0.8) / 0.24)),
      t = i[0] / hp[0],
      n = (i[1] - qg[1]) / hp[1],
      s = (i[2] - qg[2]) / hp[2],
      o = Math.max(0, 1 - Math.abs(Math.sqrt(t * t + n * n + s * s) - 1) * 4) * (i[2] > -0.1 ? 1 : 0),
      r = Math.min(1, Math.max(0, (i[1] - 0.45) * 2.5)),
      a = Math.max(0, 1 - Math.hypot(i[0] / 0.24, (i[1] - 0.28) / 0.13, (i[2] - 0.92) / 0.12)),
      c = Math.max(0, 1 - Math.hypot((Math.abs(i[0]) - 0.13) / 0.13, (i[1] - 0.52) / 0.05, (i[2] - 0.9) / 0.08)) * 0.5,
      l = Math.min(1, Math.max(0, (-0.08 - i[1]) * 3)),
      h = Math.min(1, Math.max(o * (1 - r * 0.85) * (1 - e * 1.4), a * 1.2, c, l * 0.7)),
      f = Math.min(1, Math.max(0, (i[1] - 0.25) * 1.6)) * (1 - a) * (1 - h);
    return [h, f];
  }
  function r7(i) {
    let e = Di(i, [0, 0, 0], [0.62, 0.3, 0.7]);
    return ((e = Bs(e, Di(i, [0, -0.15, 0.55], [0.4, 0.26, 0.3]), 0.2)), e);
  }
  var cp = null;
  function a7() {
    if (cp) return cp;
    let i = Gg(84, s7, o7),
      e = Gg(40, r7, (n) => [0.85 - Math.max(0, n[1]) * 0.6, 0.1]),
      t = Gg(
        30,
        (n) => Bs(Di(n, [0, 0.15, 0], [0.42, 0.75, 0.42]), Di(n, [0, -0.62, 0.12], [0.48, 0.3, 0.58]), 0.25),
        (n) => [Math.min(1, Math.max(0, (0.1 - n[1]) * 1.2)), 0],
      );
    return ((cp = { body: i, tail: e, leg: t }), cp);
  }
  function Ug(i, e, t) {
    let n = i.clone(),
      s = n.getAttribute("tone"),
      o = new ae(e),
      r = new ae(t),
      a = new Float32Array(s.count * 3),
      c = new ae();
    for (let l = 0; l < s.count; l++)
      (c
        .copy(o)
        .lerp(r, Math.min(1, s.getX(l)))
        .multiplyScalar(1 - 0.16 * s.getY(l)),
        (a[l * 3] = c.r),
        (a[l * 3 + 1] = c.g),
        (a[l * 3 + 2] = c.b));
    return (n.setAttribute("color", new Je(a, 3)), n);
  }
  var c7 = () => {
    let i = new Kn({ vertexColors: !0, roughness: 0.92, sheen: 1, sheenColor: new ae(16773340), sheenRoughness: 0.55 });
    return (
      (i.onBeforeCompile = (e) => {
        ((e.vertexShader = e.vertexShader
          .replace(
            "#include <common>",
            `#include <common>
varying vec3 vObj;`,
          )
          .replace(
            "#include <begin_vertex>",
            `#include <begin_vertex>
vObj = position;`,
          )),
          (e.fragmentShader = e.fragmentShader
            .replace(
              "#include <common>",
              `#include <common>
      varying vec3 vObj;
      float furH(vec3 p){ return sin(p.y*34.0 + sin(p.x*7.0 + p.z*6.0)*2.4 + sin(p.z*19.0)*0.9); }`,
            )
            .replace(
              "#include <normal_fragment_maps>",
              `#include <normal_fragment_maps>
      { float h = furH(vObj);
        vec3 dpx = dFdx(-vViewPosition), dpy = dFdy(-vViewPosition);
        float dhx = dFdx(h), dhy = dFdy(h);
        vec3 r1 = cross(dpy, normal), r2 = cross(normal, dpx);
        float det = dot(dpx, r1);
        vec3 grad = sign(det) * (dhx * r1 + dhy * r2);
        normal = normalize(abs(det) * normal - grad * 0.0016);
        diffuseColor.rgb *= 0.95 + 0.05 * h; }`,
            )));
      }),
      i
    );
  };
  function Py(i = 14256709, e = 15976847, t = 1) {
    let n = a7(),
      s = new J(),
      o = new J(),
      r = new J();
    s.add(o);
    let a = 0.85,
      c = new J();
    (c.scale.setScalar(a), (c.position.y = 0.62 * a), o.add(c));
    let l = c7();
    c.add(An(Ug(n.body, i, e), l));
    let h = [];
    for (let y of [-1, 1]) {
      let x = An(new we(0.03, 12, 8), ky);
      (x.position.set(y * 0.12, 0.45, 0.905), x.scale.set(1.4, 0.55, 0.6), c.add(x), h.push(x));
    }
    let f = An(new we(0.075, 18, 14), Yr);
    (f.position.set(0, 0.385, 1), f.scale.set(1.1, 0.78, 0.7), c.add(f));
    for (let y of [-1, 1]) {
      let x = new R(new we(0.016, 8, 6), new be({ color: 0 }));
      (x.position.set(y * 0.03, 0.37, 1.05), c.add(x));
    }
    let d = An(new we(0.1, 16, 10), Qn(5910560, 0.6));
    (d.position.set(0, 0.235, 0.915), d.scale.set(0.9, 0.22, 0.4), c.add(d));
    let u = An(new we(0.04, 12, 8), Qn(8018600, 0.35));
    (u.position.set(0.01, 0.215, 0.94), u.scale.set(1, 0.6, 1), c.add(u), r.position.set(0, 0.45 * a, 0.6 * a));
    let p = new J();
    p.position.set(0, (0.62 + 0.46) * a, -0.42 * a);
    let m = An(Ug(n.tail, i, e), l);
    (m.scale.set(a * 0.32, a * 0.32, a * 0.36), p.add(m), o.add(p));
    let E = [],
      g = Ug(n.leg, i, e);
    for (let [y, x] of [
      [-0.23, 0.32],
      [0.23, 0.32],
      [-0.23, -0.5],
      [0.23, -0.5],
    ]) {
      let b = new J();
      b.position.set(y * a, 0.5 * a, x * a);
      let w = An(g, l);
      (w.scale.set(0.2 * a, 0.33 * a, 0.2 * a), (w.position.y = -0.167), b.add(w), o.add(b), E.push(b));
    }
    return (
      s.scale.setScalar(t),
      {
        root: s,
        body: o,
        head: r,
        legs: E,
        arms: [],
        eyes: h,
        tail: p,
        tongue: u,
        quad: !0,
        t: Math.random() * 10,
        blink: 2,
        yaw: 0,
        height: 1.3 * t,
      }
    );
  }
  var l7 = 0;
  function Ic(i) {
    if (ko) return Zr(Hh(By++ * 7 + 3, !!i.plain));
    if (fp.length) return m7(l7++);
    if (dp) return p7(i);
    let e = new J(),
      t = new J(),
      n = new J();
    e.add(t);
    let s = Qn(i.fur, 0.9),
      o = Qn(i.belly, 0.9),
      r = Qn(i.shirt, 0.75),
      a = Qn(i.pants, 0.8),
      c = Qn(3811872, 0.5),
      l = new Ps(1, 3),
      h = An(new Ri(0.27, 0.36, 6, 16), r);
    if (((h.position.y = 0.98), h.scale.set(1, 1, 0.82), t.add(h), i.skirt)) {
      let M = An(new re(0.22, 0.4, 0.34, 18), a);
      ((M.position.y = 0.66), t.add(M));
    } else {
      let M = An(Nt(l, 0, 0.7, 0, 0.27, 0.16, 0.22), a);
      t.add(M);
    }
    let f = An(new vt(0.16, 0.035, 8, 18), Qn(16777215, 0.6));
    ((f.position.y = 1.3), (f.rotation.x = Math.PI / 2), t.add(f));
    let d = [];
    for (let M of [-1, 1]) {
      let T = new J();
      (T.position.set(M * 0.12, 0.68, 0),
        T.add(An(Nt(new Ri(0.085, 0.36, 4, 10), 0, -0.3, 0), i.skirt ? s : a)),
        T.add(An(Nt(l, 0, -0.6, 0.06, 0.1, 0.07, 0.15), c)),
        t.add(T),
        d.push(T));
    }
    let u = [];
    for (let M of [-1, 1]) {
      let T = new J();
      (T.position.set(M * 0.3, 1.18, 0),
        T.add(An(Nt(new Ri(0.07, 0.3, 4, 10), 0, -0.2, 0), r)),
        T.add(An(Nt(l, 0, -0.42, 0, 0.075, 0.075, 0.075), s)),
        t.add(T),
        u.push(T));
    }
    (n.position.set(0, 1.55, 0.02), t.add(n));
    let p = i.sp,
      m = {
        cat: [0.28, 0.25, 0.25],
        bear: [0.3, 0.28, 0.28],
        rabbit: [0.25, 0.27, 0.25],
        penguin: [0.27, 0.3, 0.27],
        elephant: [0.33, 0.3, 0.3],
        tiger: [0.3, 0.27, 0.28],
        monkey: [0.27, 0.27, 0.26],
        panda: [0.31, 0.28, 0.29],
        pig: [0.3, 0.27, 0.29],
        dog: [0.27, 0.26, 0.3],
        fox: [0.26, 0.24, 0.28],
      },
      [E, g, y] = m[p];
    n.add(An(Nt(l, 0, 0, 0, E, g, y), s));
    let x = 0.1,
      b = 0.04,
      w = 0.11,
      v = (M, T) => {
        let A = An(M, T);
        return (n.add(A), A);
      };
    switch (p) {
      case "cat":
        for (let M of [-1, 1])
          (v(Nt(new yt(0.09, 0.17, 4), M * 0.15, 0.24, 0, 1, 1, 0.6, 0, Math.PI / 4, -M * 0.25), s),
            v(Nt(new yt(0.05, 0.1, 4), M * 0.15, 0.24, 0.025, 1, 1, 0.4, 0, Math.PI / 4, -M * 0.25), Qn(16757702)));
        (v(Nt(l, 0, -0.08, 0.2, 0.12, 0.08, 0.08), o), v(Nt(l, 0, -0.04, 0.27, 0.03, 0.025, 0.02), Qn(16740241, 0.4)));
        for (let M of [-1, 1])
          for (let T of [0, 1])
            v(
              Nt(
                new re(0.004, 0.004, 0.18, 3),
                M * 0.17,
                -0.07 + T * 0.03,
                0.22,
                1,
                1,
                1,
                0,
                0,
                Math.PI / 2 + M * 0.1 * (T ? 1 : -1),
              ),
              Yr,
            );
        break;
      case "bear":
      case "panda":
        for (let M of [-1, 1]) v(Nt(l, M * 0.21, 0.22, -0.02, 0.09, 0.09, 0.05), p === "panda" ? Yr : s);
        if (
          (v(Nt(l, 0, -0.08, 0.2, 0.14, 0.1, 0.12), o), v(Nt(l, 0, -0.03, 0.31, 0.045, 0.035, 0.03), Yr), p === "panda")
        )
          for (let M of [-1, 1]) v(Nt(l, M * 0.11, 0.03, 0.22, 0.07, 0.085, 0.04, 0, 0, M * 0.4), Yr);
        ((x = 0.14), (w = 0.11));
        break;
      case "rabbit":
        for (let M of [-1, 1]) {
          let T = v(Nt(new Ri(0.055, 0.32, 4, 10), M * 0.09, 0.42, -0.02, 1, 1, 0.5, 0, 0, -M * 0.12), s);
          v(Nt(new Ri(0.03, 0.25, 4, 8), M * 0.09, 0.42, 0.005, 1, 1, 0.3, 0, 0, -M * 0.12), Qn(16757702));
        }
        (v(Nt(l, 0, -0.1, 0.18, 0.1, 0.07, 0.08), o), v(Nt(l, 0, -0.05, 0.25, 0.03, 0.02, 0.02), Qn(16740241, 0.4)));
        break;
      case "penguin":
        (v(Nt(l, 0, -0.04, 0.12, 0.2, 0.2, 0.17), o),
          v(Nt(new yt(0.05, 0.16, 8), 0, -0.04, 0.32, 1, 1, 1, Math.PI / 2, 0, 0), Qn(16756768, 0.5)));
        break;
      case "elephant": {
        for (let T of [-1, 1]) v(Nt(l, T * 0.3, 0, -0.05, 0.05, 0.22, 0.2, 0, -T * 0.4, 0), s);
        let M = new Xi([new H(0, -0.02, 0.25), new H(0, -0.15, 0.36), new H(0, -0.3, 0.38), new H(0, -0.36, 0.45)]);
        (v(new Yi(M, 12, 0.055, 10), s), (x = 0.16));
        break;
      }
      case "tiger":
        for (let M of [-1, 1]) v(Nt(l, M * 0.2, 0.22, -0.02, 0.08, 0.08, 0.05), s);
        (v(Nt(l, 0, -0.08, 0.2, 0.15, 0.09, 0.1), o), v(Nt(l, 0, -0.02, 0.3, 0.04, 0.03, 0.02), Qn(16740241, 0.4)));
        for (let [M, T, A] of [
          [0, 0.2, 0],
          [-0.06, 0.19, 0.4],
          [0.06, 0.19, -0.4],
          [-0.25, 0.05, 1.3],
          [0.25, 0.05, -1.3],
        ])
          v(Nt(new ee(0.025, 0.09, 0.02), M, T, 0.24 - Math.abs(M) * 0.3, 1, 1, 1, -0.3, 0, A), Yr);
        break;
      case "monkey":
        for (let M of [-1, 1])
          (v(Nt(l, M * 0.29, 0.01, 0, 0.09, 0.09, 0.04), s), v(Nt(l, M * 0.29, 0.01, 0.02, 0.055, 0.055, 0.03), o));
        (v(Nt(l, 0, -0.03, 0.15, 0.2, 0.19, 0.14), o), v(Nt(l, 0, -0.12, 0.25, 0.12, 0.07, 0.07), o));
        break;
      case "pig":
        for (let M of [-1, 1])
          v(Nt(new yt(0.08, 0.13, 4), M * 0.18, 0.24, 0.02, 1, 1, 0.5, 0.4, Math.PI / 4, -M * 0.5), s);
        v(Nt(new re(0.085, 0.09, 0.08, 18), 0, -0.06, 0.28, 1, 1, 1, Math.PI / 2, 0, 0), Qn(16752564, 0.5));
        for (let M of [-1, 1]) v(Nt(l, M * 0.03, -0.06, 0.325, 0.015, 0.025, 0.01), Yr);
        break;
      case "dog":
      case "fox":
        for (let M of [-1, 1])
          v(
            p === "fox"
              ? Nt(new yt(0.08, 0.2, 6), M * 0.14, 0.26, 0, 1, 1, 0.5, 0, 0, -M * 0.2)
              : Nt(l, M * 0.25, -0.02, -0.02, 0.07, 0.17, 0.09, 0, 0, M * 0.3),
            p === "fox" ? s : Qn(9067051),
          );
        (v(Nt(l, 0, -0.07, 0.22, 0.11, 0.09, 0.14), o), v(Nt(l, 0, -0.03, 0.35, 0.04, 0.03, 0.03), Yr), (x = 0.16));
        break;
    }
    let _ = n7(n, w, b, y * 0.86, 0.035);
    for (let M of [-1, 1]) {
      let T = new R(new gt(0.04, 10), t7);
      (T.position.set(M * 0.17, -0.06, y * 0.85), (T.rotation.y = M * 0.55), n.add(T));
    }
    if (i.hat !== void 0) {
      let M = An(new re(0.34, 0.34, 0.03, 24), Qn(i.hat, 0.7));
      ((M.position.y = g * 0.82), n.add(M));
      let T = An(new re(0.19, 0.22, 0.17, 20), Qn(i.hat, 0.7));
      ((T.position.y = g * 0.82 + 0.09), n.add(T));
      let A = An(new re(0.225, 0.225, 0.04, 20), Qn(14829119));
      ((A.position.y = g * 0.82 + 0.03), n.add(A));
    }
    let S;
    if (p === "cat" || p === "tiger" || p === "monkey" || p === "fox" || p === "dog") {
      ((S = new J()), S.position.set(0, 0.75, -0.2));
      let M = new Xi([new H(0, 0, 0), new H(0, 0.1, -0.2), new H(0, 0.35, -0.3), new H(0, 0.5, -0.22)]);
      (S.add(An(new Yi(M, 10, p === "fox" ? 0.08 : 0.04, 8), s)),
        p === "fox" && S.add(An(Nt(l, 0, 0.5, -0.22, 0.09, 0.09, 0.09), Qn(16777215))),
        t.add(S));
    } else
      (p === "rabbit" || p === "bear" || p === "panda" || p === "pig") &&
        t.add(An(Nt(l, 0, 0.72, -0.24, 0.07, 0.07, 0.07), p === "rabbit" ? Qn(16777215) : s));
    return (
      e.scale.setScalar(i.scale ?? 1),
      {
        root: e,
        body: t,
        head: n,
        legs: d,
        arms: u,
        eyes: _,
        tail: S,
        quad: !1,
        t: Math.random() * 10,
        blink: Math.random() * 3,
        yaw: 0,
        height: 2 * (i.scale ?? 1),
      }
    );
  }
  var Sh = [
      { sp: "cat", fur: 16769732, belly: 16774892, shirt: 16748472, pants: 6080757, skirt: !0 },
      { sp: "bear", fur: 11037240, belly: 15913641, shirt: 1943770, pants: 4147802, hat: 15254634 },
      { sp: "rabbit", fur: 16777215, belly: 16773364, shirt: 16765503, pants: 3050327, scale: 0.85 },
      { sp: "penguin", fur: 2832999, belly: 16777215, shirt: 16777215, pants: 2832999, scale: 0.9 },
      { sp: "elephant", fur: 11121864, belly: 13160670, shirt: 10255336, pants: 11875210, skirt: !0 },
      { sp: "tiger", fur: 15895592, belly: 16773590, shirt: 7127626, pants: 2366485 },
      { sp: "monkey", fur: 9065776, belly: 15910560, shirt: 15895592, pants: 4868682 },
      { sp: "panda", fur: 16777215, belly: 16777215, shirt: 6080757, pants: 13208139 },
    ],
    Iy = [
      "Body_10",
      "Ears_10",
      "Female_Emotion_Happy_02",
      "Hairstyle_Female_04",
      "Outwear_45",
      "Pants_05",
      "Shoe_Slippers_02",
    ],
    Fy = [
      "Body_11",
      "Ears_11",
      "Male_Emotion_Happy_01",
      "Hairstyle_Male_13",
      "Outwear_19",
      "Pants_03",
      "Shoe_Sneakers_09",
      "Mustache_03",
    ],
    zy = [
      { sp: "bear", fur: 9067051, belly: 15913641, shirt: 3050327, pants: 4147802 },
      { sp: "fox", fur: 15237178, belly: 16777215, shirt: 10255336, pants: 4147802 },
      { sp: "dog", fur: 15983560, belly: 16777215, shirt: 11875210, pants: 4147802 },
      { sp: "rabbit", fur: 16183551, belly: 16777215, shirt: 16777215, pants: 6080757 },
      { sp: "pig", fur: 16762837, belly: 16770026, shirt: 16748472, pants: 4147802 },
    ],
    Ly = [
      [14256709, 15976847],
      [15783592, 16773592],
      [16446438, 16777215],
      [13134127, 15381114],
      [14711338, 16171146],
      [3813420, 6969936],
    ],
    jg = {};
  async function mp(i, e = 1.15, t = "chow") {
    try {
      let n;
      if (i.startsWith("data:")) {
        let M = i.slice(i.indexOf(",") + 1),
          T = atob(M),
          A = new Uint8Array(T.length);
        for (let F = 0; F < T.length; F++) A[F] = T.charCodeAt(F);
        n = await new s0().setMeshoptDecoder(Ng).parseAsync(A.buffer, "");
      } else n = await new s0().setMeshoptDecoder(Ng).loadAsync(i);
      let s = null;
      if (
        (n.scene.updateMatrixWorld(!0),
        n.scene.traverse((M) => {
          M.isMesh && !s && (s = M);
        }),
        !s)
      )
        return !1;
      let o = s,
        r = o.geometry.clone();
      for (let M of Object.keys(r.attributes)) {
        let T = r.getAttribute(M);
        if (T.array instanceof Float32Array && !T.normalized) continue;
        let A = T.count,
          F = T.itemSize,
          C = new Float32Array(A * F);
        for (let P = 0; P < A; P++)
          ((C[P * F] = T.getX(P)),
            F > 1 && (C[P * F + 1] = T.getY(P)),
            F > 2 && (C[P * F + 2] = T.getZ(P)),
            F > 3 && (C[P * F + 3] = T.getW(P)));
        r.setAttribute(M, new Je(C, F));
      }
      if ((r.applyMatrix4(o.matrixWorld), o.matrixWorld.determinant() < 0 && r.index)) {
        let M = r.index.array;
        for (let T = 0; T < M.length; T += 3) {
          let A = M[T + 1];
          ((M[T + 1] = M[T + 2]), (M[T + 2] = A));
        }
      }
      r.computeBoundingBox();
      let a = r.boundingBox,
        c = e / (a.max.y - a.min.y);
      (r.translate(-(a.min.x + a.max.x) / 2, -a.min.y, -(a.min.z + a.max.z) / 2), r.scale(c, c, c));
      let l = r.getAttribute("position"),
        h = 0,
        f = 0;
      for (let M = 0; M < l.count; M++) l.getY(M) > e * 0.75 && ((h += l.getZ(M)), f++);
      (f && h / f < 0 && r.rotateY(Math.PI), r.computeBoundingBox(), (a = r.boundingBox));
      let hf0 = t === "chow" ? ccsHeadStraight(r, e, a.max.z - a.min.z) : null;
      (r.computeBoundingBox(), (a = r.boundingBox));   // v148: หัวหันตรง
      let d = 0,
        u = 0,
        p = 0,
        m = 0,
        E = 0,
        g = 0;
      for (let M = 0; M < l.count; M++) l.getY(M) < e * 0.12 && ((E += l.getZ(M)), g++);
      let y = g ? E / g : 0;
      for (let M = 0; M < l.count; M++)
        if (l.getY(M) < e * 0.12) {
          let T = l.getZ(M);
          T > y ? ((d += T), u++) : ((p += T), m++);
        }
      let x = 0,
        b = 0;
      for (let M = 0; M < l.count; M++)
        l.getZ(M) > (a.min.z + a.max.z) / 2 + 0.05 &&
          Math.abs(l.getX(M)) < 0.12 &&
          l.getY(M) > x &&
          ((x = l.getY(M)), (b = l.getZ(M)));
      let w = -9,
        v = 0;
      for (let M = 0; M < l.count; M++)
        l.getY(M) > e * 0.4 && Math.abs(l.getX(M)) < 0.05 && l.getZ(M) > w && ((w = l.getZ(M)), (v = l.getY(M)));
      // v92: หาตำแหน่งจมูกจริงจากสีเท็กซ์เจอร์ (จุดดำสุดที่อยู่หน้าสุดของหัว) — หน้าเชาเชาแบน แก้มยื่นพอ ๆ กับจมูก
      let N3 = [0, 0, -9];
      try {
        let M0 = o.material.map?.image,
          uvA = r.getAttribute("uv");
        if (M0 && uvA) {
          let cv = document.createElement("canvas"),
            W0 = (cv.width = Math.min(512, M0.width)),
            H0b = (cv.height = Math.min(512, M0.height)),
            cx = cv.getContext("2d", { willReadFrequently: !0 });
          cx.drawImage(M0, 0, 0, W0, H0b);
          let px = cx.getImageData(0, 0, W0, H0b).data,
            zmax = -9;
          for (let M = 0; M < l.count; M++) l.getY(M) > e * 0.45 && l.getZ(M) > zmax && (zmax = l.getZ(M));
          let sx = 0, sy = 0, sz = 0, sw = 0, fy = o.material.map.flipY;
          for (let M = 0; M < l.count; M++) {
            if (l.getY(M) < e * 0.45 || l.getZ(M) < zmax - 0.12) continue;
            let U = uvA.getX(M) % 1, V = uvA.getY(M) % 1;
            (U < 0 && (U += 1), V < 0 && (V += 1));
            let ix = Math.min(W0 - 1, (U * W0) | 0), iy = Math.min(H0b - 1, ((fy ? 1 - V : V) * H0b) | 0), k = (iy * W0 + ix) * 4,
              lum = (px[k] * 0.3 + px[k + 1] * 0.59 + px[k + 2] * 0.11) / 255;
            if (lum < 0.13) {
              let w0 = (0.13 - lum) * (1 + (l.getZ(M) - zmax + 0.12) * 20);
              ((sx += l.getX(M) * w0), (sy += l.getY(M) * w0), (sz += l.getZ(M) * w0), (sw += w0));
            }
          }
          sw > 0 && (N3 = [sx / sw, sy / sw, sz / sw]);
        }
      } catch (M) {}
      if (N3[2] < -1) for (let M = 0; M < l.count; M++) l.getY(M) > e * 0.4 && l.getZ(M) > N3[2] && (N3 = [l.getX(M), l.getY(M), l.getZ(M)]);
      window.__ccsNose = N3;
      let _ = -9;
      for (let M = 0; M < l.count; M++)
        Math.abs(Math.abs(l.getX(M)) - 0.15) < 0.03 &&
          Math.abs(l.getY(M) - (v + 0.015)) < 0.03 &&
          l.getZ(M) > _ &&
          (_ = l.getZ(M));
      _ < -1 && (_ = w - 0.05);
      let hx0 = 9, hx1 = -9;   // v145: กึ่งกลางหัวจริง (แกน x)
      for (let M = 0; M < l.count; M++) {
        let y0 = l.getY(M), z0 = l.getZ(M);
        y0 > e * 0.72 && y0 < e * 0.88 && z0 > a.min.z + (a.max.z - a.min.z) * 0.76 && ((hx0 = Math.min(hx0, l.getX(M))), (hx1 = Math.max(hx1, l.getX(M))));
      }
      let S = o.material.clone(), tl0 = null;
      return (
        S.map || (r.deleteAttribute("color"), (S = new X({ color: 14200968 }))),
        r.getAttribute("normal") || r.computeVertexNormals(),
        t === "chow" && ccsEarMask(r, e, a.max.z - a.min.z, hx1 > hx0 ? (hx0 + hx1) / 2 : 0),
        (tl0 = t === "chow" ? ccsTailPrep(r, e, a.max.z - a.min.z, S.map, hf0?.eyes) : null),
        (S.roughness = 0.9),
        (S.metalness = 0),
        (jg[t] = {
          geo: r,
          mat: S,
          H: e,
          L: a.max.z - a.min.z,
          hip: e * 0.36,
          zF: u ? d / u : 0.25,
          zB: m ? p / m : -0.25,
          zMid: y,
          ...(t === "chow"
            ? {
                tailZ: a.min.z + (a.max.z - a.min.z) * 0.45,   // v145: หางเฉพาะส่วนที่อยู่เหนือแผ่นหลัง (หลังสูงสุด ≈ 0.79H) → หางกระดิกทั้งพวง หลังไม่บิด
                tailY: e * 0.8,
                tailY1: e * 0.845,
                tailPZ: a.min.z + (a.max.z - a.min.z) * 0.17,
              }
            : {
                tailZ: a.min.z + (a.max.z - a.min.z) * 0.14,
                tailY: e * 0.5,
                tailY1: e * 0.6,
                tailPZ: a.min.z + (a.max.z - a.min.z) * 0.14,
              }),
          topY: x,
          topZ: b,
          eyeZ: _,
          noseY: v,
          noseZ: w,
          nose3: N3,
          headX: hx1 > hx0 ? (hx0 + hx1) / 2 : 0,
          tail: tl0,
          headFix: hf0,
        }),
        !0
      );
    } catch (n) {
      return (console.warn("chow model", n), !1);
    }
  }
  var Fc = (i = "chow") => !!jg[i],
    o0 = {
      orange: { name: "ส้มแดง (ต้นฉบับ)" },
      cream: {  name: "ครีม", dark: 12094040, light: 16773334 },
      black: { name: "ดำ", dark: 460294, light: 3157034 },   // v283: ดำเข้มขึ้นอีก 50% (เดิม dark 920589 light 6379604)
      cinnamon: {name:"Cinnamon",dark:0x81472e,light:0xddb48c},
      blue: {name:"Blue",dark:0x27344f,light:0x97a9ca},
      honey: {name:"Honey Gold",dark:0xb56715,light:0xffe094},
      silver: {name:"Silver Mist",dark:0x788194,light:0xe3e8f3},
      lilac: {name:"Lilac",dark:0x82567e,light:0xe2bfdc},
      snow: {name:"Snow White",dark:0xc9cbd1,light:0xffffff},

    };
  function ui(i = "orange", e = 1, t = "chow", n) {
    let s = jg[t],
      o = t === "chow",
      r = new J(),
      a = new J(),
      c = new J();
    r.add(a);
    let l = {
        uPhase: { value: 0 },
        uAmp: { value: 0 },
        uWag: { value: 0 },
        uJaw: { value: 1 }, uTgLick: { value: 0 }, uBite: { value: new Kt(0, 0, 0, 0) }, uBiteC: { value: 0 },
        uLip396: {value:0}, uBodyDNA: {value:new Kt(0,0,0,0)}, uChowShape: { value: new Kt(0,0,0,0) }, uChowJowl: { value: new Kt(0,.81,.085,0) }, uChowEyes: { value: new me(0,0) }, uChowFold: { value: 0 }, uChowA: { value: 0 }, uChowT: { value: new Kt(1,1,1,0) }, uChowU: { value: new Kt(0,1,0,0) }, uChowW: { value: new Kt(0,0,0,0) },
        uHeadY: { value: 0 },
        uHeadX: { value: 0 },
        uHeadZ: { value: 0 },
        uFrontC: { value: 0 },
        uRearC: { value: 0 },
        uScr: { value: 0 },
        uScrPh: { value: 0 },
        uNeck: { value: new H() },
        uGal: { value: 0 },
        uFootOn: { value: 0 },
        uPawF: { value: 0 },
        uFootM: { value: new Oe() },
        uLegA: { value: [new Kt(), new Kt(), new Kt(), new Kt()] },
        uFlop: { value: 0 },
        uFlopR: { value: 1.25 },
        uFlopF: { value: 0.08 },
        uFlopP: { value: new Kt(0.5, 0.5, 1, 0) },
        uGnd: { value: new Kt(0, 0, 0, 0) },
        uFlopQ: { value: new Kt(0, 0.08, 0, 0) },
        uTube356:{value:new Kt(0,0,0,0)},uTubeT356:{value:new me()},   // v356: ห่วงยาง (จุดกลางในโลก, ความแรง · ความเอียง)
        uDeck343:{value:new me(0,0)},uSide376:{value:new Kt(-.27,1.0,-.50,1.05)},uSideB376:{value:new Kt(.115,.12,-.03,-.03)},uFillF376:{value:new Kt(.35,-.11,-.375,-.13)},uFillH376:{value:new Kt(.37,-.12,-.37,-.125)},uFillW376:{value:new Kt(.17,.17,.08,1.55)},uSeat345:{value:0},uPov:{value:0},uPovB:{value:new Kt(.50,.35,.02,.40)},uPair345:{value:0},uNasal344:{value:0},uDoze344:{value:new Kt()},uGround344:{value:new Kt(0,0,0,0)},uNap344:{value:0},uRestMix:{value:0},uRestTime:{value:0},uChin: { value: 0 },
        uHeadT: { value: { x: 0, y: 0 } },
        uGreeting: {value:0}, uArmBones:{value:[new Oe(),new Oe(),new Oe()]},
        uPawLift: { value: new Kt(0, 0, 0, 0) },
        uStand350: { value: 0 },   // v350: ยืนสองขา (มุมที่ตัวตั้งขึ้น เรเดียน)
        uHindLift: { value: new Kt(0, 0, 0, 0) },   // v191: ยกขาหลังซ้าย/ขวา (ยกขาฉี่)   // v190: ยกขาหน้า ซ้าย/ขวา · งออุ้งเท้า · กางออกข้าง
      },
      h = o0[i] ?? o0.orange,
      f = {
        uChow: { value: o ? 1 : 0 },
        uRecolor: { value: h.dark !== void 0 ? 1 : 0 },
        uDark: { value: new ae(h.dark ?? 0) },
        uLight: { value: new ae(h.light ?? 16777215) },
      },
      d = {
        uPat: { value: 0 }, uDeco: { value: 0 }, uDecoR: { value: new Kt(0, 0, 0.1, 0.1) }, uDecoTx: { value: null },   // v327: ลายพิมพ์/ป้ายบนชุด (เลขเสื้อ ตัวหนังสือ)
        uShirt: { value: new ae(14829119) },
        uShirt2: { value: new ae(16777215) },
        uShoeOn: { value: 0 },
        uShoe3D: { value: 0 }, uShoA: { value: 0.2 }, uShoB: { value: 0.34 }, uShoC: { value: 0.24 }, uShoD: { value: 0.36 }, uGlvA: { value: 0.45 }, uGlvB: { value: 0.66 }, uGlvC: { value: 0.58 }, uGlvD: { value: 0.76 },   // v327: ช่วงขนสั้นลงเหนือนวม
        uMouthIn: { value: 0.85 },   // v193: หุบปากแล้วดันชิ้นในปากเข้าไป (0-1)   // v191: ใส่รองเท้า 3D → อุ้งเท้าหดอยู่ในรองเท้า ไม่มีขนทะลุ
        uShoeStyle: { value: 0 },
        uShoe: { value: new ae(14829119) },
        uDirt: { value: 0 },
        uWet: { value: 0 },
        uWetY: { value: 1.2 },
        uPuff: { value: o ? 0.075 : 0 },
        uFurLen: { value: 0.03 },
        uFurDen: { value: 150 },
        uFurT: { value: Math.random() * 50 },
        uFurFlat: { value: 0 },
        uGarm: { value: new Kt(0, 0, 0, 0) }, uGarmB: { value: new Kt(0, 0, 0, 0) }, uGarmC: { value: new Kt(0, 0, 0, 0) },   // v337: ชุด 3D คลุมตัว → ซ่อนชั้นขนใต้ชุด (ไม่ทะลุชุด)
        uFurVel: { value: new H() },
        uColN: { value: new Kt(0, 0, 1, 0) },   // v190: แหวกขนใต้ปลอกคอ/ผ้าพันคอ (แกนคอ xyz · ครึ่งความกว้าง w · 0 = ปิด)
        uColC: { value: new H() },
        uHbN: { value: new Kt(0, 1, 0, 0) },   // v327: แหวกขนใต้มงคล/ผ้าคาดหัว (แกนวง xyz · ครึ่งความกว้าง w · w=0 = ปิด)
        uHbC: { value: new H() },
        uHatCut: { value: new Kt(0, 1, 0, 2) },   // v188: ตัดขนใต้หมวก (แกนหมวก xyz · cos มุมคลุม w · w≥1.5 = ปิด)
        uHatC: { value: new H(s.headX ?? 0, 0.71 * (s.H / 1.15) + 0.19 * s.H, 0.33 * (s.H / 1.15) + 0.07 * s.L) },
        uHatHole: { value: 2 },
        uGlass: { value: 0 },   // v205: ใส่แว่นอยู่ (ขนรอบเลนส์สั้นลง)
        uMuz: { value: 0 },
        uChinF: { value: o ? 1 : 0 },   // v206: ท่าปกติหุบปาก → คางล่างเป็นขน (ไม่เห็นริมปากล่างม่วง)     // v205: ท่าปกติ → ขยายโครงจมูก-ปาก (เฉพาะตอนหุบปาก)
        uHatSec: { value: new Array(16).fill(2) },   // v191: ขอบล่างของหมวกจริงรอบหัว 16 ทิศ (ตัดขนเฉพาะใต้ตัวหมวก)
        uBlink: { value: 0 },                     // v188: เปลือกตา 0 = ลืม · 1 = หลับ
        uEyeDrop: { value: new Kt(0, 0, 0, 0) },   // v351: หยดน้ำฝนไหลผ่านตา (ข้าง, ความคืบหน้า, เปิด, เวลา)
        uLidC: { value: new ae(13140540) },
        uPigment:{value:0},uMark397:{value:1},uPattern:{value:0},uVariant: {value:-1}, uMuzzleInk: { value: new H() },
        uChinK: { value: 1 },
        uEarA: { value: new Kt(0, 0, 0, 0) },     // v188: หู (ก้ม/เอียง) ซ้าย xy · ขวา zw
        uEarC0: { value: new H(...(s.geo?.userData?.ccsEarC?.[0] ?? [0, -9, 0])) },
        uEarC1: { value: new H(...(s.geo?.userData?.ccsEarC?.[1] ?? [0, -9, 0])) },
      },
      u = s.mat.clone();
    ((u.color = new ae(16777215).multiplyScalar(h.dark !== void 0 ? 1 : 1.18)),
      o ||
        ((f.uRecolor.value = 0),
        (u.color = new ae(n ?? (s.mat.map ? 16777215 : 14200968)).multiplyScalar(s.mat.map ? 1.1 : 1))),
      (u.onBeforeCompile = (v) => {
        (Object.assign(v.uniforms, l, f, d, {
          uNoseY: { value: s.noseY },
          uNoseZ: { value: s.noseZ },
          uNose3: { value: new H(...(s.nose3 || [0, 0, -9])) },
          uWrk: { value: ccsWrkP },
          uH: { value: s.H },
          uL: { value: s.L },
          uHip: { value: s.hip },
          uZF: { value: s.zF },
          uBelly: { value: new H(0.12, 0.12, 0.25) },   // v189: เสื้อคลุมใต้ท้อง (ห่างขาหลัง, ห่างขาหน้า, ขอบล่าง×uHip)
          uZB: { value: s.zB },
          uZMid: { value: s.zMid },
          uTailZ: { value: s.tailZ },
          uTailY: { value: s.tailY },
          uTailY1: { value: s.tailY1 },
          uTailPZ: { value: s.tailPZ },
          uHX: { value: s.headX ?? 0 },
          uEyeL: { value: new H(...(s.headFix?.eyes?.[0] ?? [0, -9, 0])) },
          uEyeR: { value: new H(...(s.headFix?.eyes?.[1] ?? [0, -9, 0])) },
          uTailSep: { value: s.tail ? 1 : 0 },
          uTailRoot: { value: new H(...(s.tail?.root ?? [0, 0, 0])) },
        }),
          // v356: ใส่ห่วงยาง — ตัว ขน หาง และผ้าที่อยู่ระดับห่วงถูกรัดเข้าไปในรูห่วงจริง (เดิมก้นกับหางทะลุเนื้อห่วง)
          (v.vertexShader = v.vertexShader.replace("#include <project_vertex>", `if (uTube356.w > .001) {
        vec4 tw = modelMatrix * vec4(transformed, 1.); vec2 td = tw.xz - uTube356.xz; float tr = length(td), th = abs(tw.y - uTube356.y - dot(td, uTubeT356));
        float lim = (th < CCS_TUBE_A ? CCS_TUBE_R - sqrt(CCS_TUBE_A * CCS_TUBE_A - th * th) : CCS_TUBE_R + (th - CCS_TUBE_A) * 2.6);
        if (tr > lim) { tw.xz = uTube356.xz + td * (mix(tr, lim + .012 * (1. - exp((lim - tr) * 9.)), uTube356.w) / tr); transformed = (inverse(modelMatrix) * tw).xyz; }
      }
      #include <project_vertex>`.replace(/CCS_TUBE_A/g, "0.158").replace(/CCS_TUBE_R/g, "0.572"))),
          (v.fragmentShader =
            `#define CCS_NOWET
#ifdef FUR_SHELL
varying float vFm, vRear;
#endif
uniform float uPov; uniform vec4 uPovB; uniform vec4 uEyeDrop; uniform float uVariant,uPattern,uMark397,uPigment; uniform vec3 uMuzzleInk; uniform float uRecolor, uChow, uNoseY, uNoseZ, uH, uL, uHip, uZF, uZB, uZMid, uTailZ, uTailY, uTailY1, uPat, uShoeOn, uShoeStyle, uDirt, uWet, uWetY, uShellK, uFurDen, uFurFlat; uniform vec3 uDark, uLight, uShirt, uShirt2, uShoe, uNose3, uEyeL, uEyeR; varying float vCav; uniform vec3 uWrk; varying vec3 vPosM; varying float vMouth; varying float vLip9; varying vec4 vFix; varying float vJawS; varying vec3 vN0; varying float vFill376; float ccsMI = 0.0, ccsPadM = 0.0, ccsPadW = 0.0; vec2 ccsPadD = vec2(0.0); float browShV = 0.0;
uniform float uJaw; uniform vec4 uBite; uniform vec4 uGarm, uGarmB, uGarmC; uniform vec4 uHatCut, uColN, uHbN; uniform vec3 uHatC, uLidC, uColC, uHbC; uniform float uHatHole, uBlink, uChinK, uChinF; uniform float uHatSec[16];
uniform float uChowFold, uChowA; uniform vec4 uChowT, uChowU, uChowW; vec2 chowFD = vec2(0.); // v385: หน้า G ย่นพับแบบเชาเชาหน้าหมี — สันจมูกพับสองชั้นรอบปากกระบอกสั้น เปลือกตาอูมปิดตาครึ่งหนึ่ง (h = ความสูงผิว · cr = ร่องพับ)
//<F0>
varying vec3 vMd; float ccsLipY(float x) { return -(.080 + .066*(1. - pow(1. - min(x/.104, 1.), 1.6)) - .030*smoothstep(.110,.175,x)); }   // v392: เส้นริมฝีปากบนตอนหุบ (วัดจากปลายจมูก) ใช้ทั้งรูปทรงและสี
float cF9 = 0.;   // น้ำหนักรอยพับของจุดนี้ (หน้า H J: รอบดวงตาเป็น 0 = ใช้ตาแบบหน้า A)
float chowMid(vec3 p, vec3 n){ vec3 q = p-n; return (1.-smoothstep(.045,.105,abs(q.x)))*(1.-smoothstep(.050,.080,q.y))*smoothstep(-.034,-.006,q.y)*smoothstep(-.34,-.27,q.z); }   // v393: จมูกดำกับร่องริมฝีปากบนของหน้า G–J ใช้แบบหน้า A · ใต้ร่องลงไปแก้มอูมชิดกันเหมือนเดิม
float chowEyA(vec3 p, vec3 eL, vec3 eR){ float m = 0.; for (int e = 0; e < 2; e++) { vec3 ey = e==0 ? eL : eR; vec2 d = p.xy-ey.xy; d.x *= sign(ey.x); m = max(m, 1.-smoothstep(.62,1.12,length((d-vec2(.004,.006))/vec2(.064,.043)))); } return uChowA*m*smoothstep(.40,.46,p.z); }
float chowFoldH(vec3 p, vec3 n3, vec3 eL, vec3 eR, out float cr, out vec2 ex){
  vec2 q = p.xy - n3.xy; float ax = abs(q.x), h = 0.; cr = 0.; ex = vec2(0.);
  float fw = smoothstep(n3.z-.31, n3.z-.19, p.z), fz = smoothstep(n3.z-.215, n3.z-.12, p.z), ff = smoothstep(n3.z-.30, n3.z-.20, p.z);
  float r1 = length(vec2(q.x, q.y+.040*uChowT.y)/(vec2(.112,.112)*uChowT.xy)), r2 = length(vec2(q.x, q.y+.066*uChowT.y)/(vec2(.172,.142)*uChowT.xy));
  float lowF = smoothstep(-.150*uChowT.y,-.070*uChowT.y,q.y), topS = 1.-.55*smoothstep(.02,.06,q.y);
  float g1 = .22*uChowU.y*exp(-pow((r1-1.)/.055,2.))*lowF*fw*topS*smoothstep(.02,.06,ax), g2 = exp(-pow((r2-1.)/.085,2.))*lowF*fw*topS;
  h += fw*.046*uChowT.z*pow(max(0.,1.-r2*r2),.80) + .007*fw*topS*lowF*smoothstep(1.02,1.16,r2)*(1.-smoothstep(1.16,1.40,r2))*smoothstep(.03,.09,ax) - .0060*g1 - .006*g2; cr += .44*g1 + .30*g2;
  float cm9 = 0.;    // ใต้กระพุ้งปาก: คางไม่ป่องตาม และมีเงากระพุ้งทอดลงมา
  
  
  
  return h; }
//<F1>

vec3 ccsLidE = vec3(0.0); float ccsGarW = 0.0, ccsGarR = 0.88; vec2 ccsGarD = vec2(0.0); vec3 ccsGarS = vec3(0.0);
uniform vec3 uBelly; uniform float uPhase, uAmp; uniform float uDeco; uniform vec4 uDecoR; uniform sampler2D uDecoTx;   // v323: จังหวะก้าว → รอยพับผ้าขยับตามการเดิน
${ccsWearGL}
vec3 ccsBumpN(vec3 sp, vec3 sn, vec2 dH, float fd) {   // v188: ผิวผ้า (ย่น/ลายถัก/ขอบเย็บ) แบบ bump
  vec3 sx = normalize(dFdx(sp)), sy = normalize(dFdy(sp));
  vec3 r1 = cross(sy, sn), r2 = cross(sn, sx);
  float det = dot(sx, r1) * fd;
  return normalize(abs(det) * sn - sign(det) * (dH.x * r1 + dH.y * r2));
}
      // ลายผ้า 2 มิติ (ใช้คู่กับการฉาย 3 แกน): 0 = สีหลัก, 1 = สีรอง
      float hsh(vec3 p) { return fract(sin(dot(p, vec3(12.9898, 78.233, 37.719))) * 43758.5453); }
      float vnoise(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
        return mix(mix(mix(hsh(i), hsh(i + vec3(1,0,0)), f.x), mix(hsh(i + vec3(0,1,0)), hsh(i + vec3(1,1,0)), f.x), f.y), mix(mix(hsh(i + vec3(0,0,1)), hsh(i + vec3(1,0,1)), f.x), mix(hsh(i + vec3(0,1,1)), hsh(i + vec3(1,1,1)), f.x), f.y), f.z); }
      // ชุดชาวเมืองเวอร์ชันหมา (8-17): ทำตามชุดจริงของชาวเมือง สีและรายละเอียดตายตัว
      float pick3(vec2 a, vec2 b, vec2 c, vec3 tw, out vec2 o) { if (tw.x >= tw.y && tw.x >= tw.z) { o = a; return 0.0; } if (tw.y >= tw.z) { o = b; return 1.0; } o = c; return 2.0; }
#if !defined(FUR_SHELL) && !defined(CCS_TAIL)
${CCS_GARB_GL}
      vec3 dugWear377(vec3 p, vec3 n, float edge, float zFr) {   // v377: ผ้านุ่มเทาฟ้า แผงท้องครีมรูปไข่ ตะเข็บกลางอกและกลางหลัง
        float fn = vnoise(p * 130.0), nap = vnoise(vec3(p.x * 420.0, p.y * 420.0, p.z * 110.0));
        vec3 c = uShirt * (0.86 + 0.14 * vnoise(p * 16.0)) * (0.90 + 0.10 * fn + 0.10 * nap);
        float ax = abs(p.x) / uL, ch = clamp((0.80 * uH - p.y) / (0.52 * uH), 0.0, 1.0), wf = 0.125 * sqrt(max(0.0, 1.0 - pow(2.0 * ch - 1.05, 2.0) * 0.92));
        float un = step(p.y, uHip * 1.25), tz = smoothstep(uZB + 0.02 * uL, uZB + 0.30 * uL, p.z), fr = step(uZF - 0.02 * uL, p.z) * step(p.y, 0.80 * uH);
        float d = max(fr > 0.5 ? wf - ax : -1.0, un * tz > 0.02 && n.y < 0.35 ? 0.125 * sqrt(tz) - ax : -1.0);   // ระยะเข้าไปในแผงท้อง (หน่วย uL)
        float aa = max(fwidth(ax), 0.0015), pn = smoothstep(-aa, aa, d);
        c = mix(c, uShirt2 * (0.92 + 0.06 * fn + 0.05 * nap), pn);
        c *= 1.0 - 0.42 * exp(-pow(d / 0.0035, 2.0));
        float ds = step(0.42, fract((p.y + p.z) / (0.016 * uL))), sL = exp(-pow(ax / 0.0030, 2.0)), sD = exp(-pow((ax - 0.011) / 0.0022, 2.0)) * ds;
        float mid = max(pn, smoothstep(0.35, 0.55, n.y));
        if (uPat > 23.5) {   // ไดโน: จุดเขียวเข้มข้างตัว
          vec2 q = vec2(p.z / uL, p.y / uH) * vec2(5.2, 5.6), ce = floor(q), fq = fract(q) - 0.5 - 0.26 * (vec2(hsh(vec3(ce, 1.0)), hsh(vec3(ce, 7.0))) - 0.5) * 2.0;
          float rr = 0.12 + 0.12 * hsh(vec3(ce, 3.0)), sp = (1.0 - smoothstep(rr - 0.025, rr, length(fq))) * step(0.45, hsh(vec3(ce, 5.0) + step(0.0, p.x)));
          c = mix(c, uShirt * 0.50, sp * (1.0 - pn) * smoothstep(0.35, 0.6, abs(n.x)));
        }
        c *= 1.0 - mid * (0.34 * sL + 0.26 * sD);
        if (edge > 0.5) c = uShirt * 0.80 * (0.90 + 0.10 * fn + 0.10 * nap);
        return c;
      }
      vec3 folkWear(float st, vec3 p, vec3 n, vec3 tw, vec2 side, float isSide, float edge, float zFr, float zBk, float shade) {
        vec2 u; pick3(p.zy / uL, p.xz / uL, p.xy / uL, tw, u);
        float belt = step(abs(p.z - uZMid), 0.045 * uL) * step(uHip * 0.66, p.y);
        float buckle = isSide * belt * step(abs(p.y - 0.5 * uH), 0.055 * uL);
        float front = step(zFr - 0.17 * uL, p.z) * step(abs(p.x), 0.05 * uL);
        float fn = vnoise(p * 130.0);
        vec3 c;
        {               // v323 กางเกงมวยไทย (ชุดอื่นย้ายไป garb7): ซาตินแดงเงาวาว ขอบเอวทองลายข้าวหลามตัด แถบขาวข้าง ขอบขาทอง
          c = vec3(0.76, 0.04, 0.07) * (0.85 + 0.15 * fn);
          float sh = pow(max(0.0, 0.5 + 0.4 * n.y + 0.3 * n.x), 6.0);
          c += vec3(0.45, 0.18, 0.18) * sh * 0.35;
          float wb = (uZMid - 0.02 * uL) - p.z;
          if (wb < 0.05 * uL) {
            c = vec3(0.95, 0.72, 0.22) * (0.85 + 0.25 * fn);
            vec2 dm = vec2(fract(atan(p.x, p.y - 0.5 * uH) * 2.2) - 0.5, wb / (0.05 * uL) - 0.5);
            if (abs(dm.x) + abs(dm.y) < 0.28) c = vec3(0.72, 0.05, 0.08);
            if (wb < 0.006 * uL || abs(wb - 0.046 * uL) < 0.004 * uL) c *= 0.72;
          }
          if (isSide > 0.5 && abs(side.y + 0.02) < 0.012 && wb > 0.05 * uL) c = vec3(0.97, 0.95, 0.92) * (0.9 + 0.1 * fn);
          if (edge > 0.5) c = vec3(0.95, 0.72, 0.22) * (0.85 + 0.25 * fn);
          return c;
        }
        return c;
      }
#endif
` +
            v.fragmentShader.replace(
              "#include <map_fragment>",
              `#include <map_fragment>
      { // v156: หลังใต้หางเดิม = สีขนหลังรอบ ๆ (เนียน) · v166: ใส่ลายเส้นขนเหมือนผิวส่วนอื่น ไม่เป็นปื้นเรียบ
        vec3 fc = vFix.rgb;
        if (vPosM.z < 0.0) {
          vec3 sp = vPosM / uH;
          float st = 0.55 * vnoise(vec3(sp.x * 140.0, sp.y * 38.0, sp.z * 140.0)) + 0.3 * vnoise(vec3(sp.x * 300.0, sp.y * 80.0, sp.z * 300.0)) + 0.15 * vnoise(sp * 24.0);
          fc *= 0.8 + 0.4 * st;
        }
        diffuseColor.rgb = mix(diffuseColor.rgb, fc, clamp(vFix.a, 0.0, 1.0));
      }
      { vec3 c0 = diffuseColor.rgb;
        float l = dot(c0, vec3(0.3, 0.59, 0.11));
        // v91: ปาก/ลิ้นสะอาดทุกสีขน — ลิ้นม่วงอมดำผสมแบบนุ่ม (ไม่เป็นจุดกระดำกระด่าง), ริมฝีปาก/เส้นปากเก็บสีเข้มเดิมไว้ ไม่โดนย้อมสีขน
        vec3 mq = vPosM - uNose3;
        float muz = uChow > 0.5 ? smoothstep(-0.26 * uL, -0.2 * uL, mq.z) * (1.0 - smoothstep(0.0, 0.04 * uH, mq.y)) : 0.0;   // v103: อิงตำแหน่งจมูกจริง
        // v92: ลิ้นทั้งลิ้นม่วงอมดำ (ทุกเฉดชมพู/แดงในช่องปาก) + จมูกดำสนิทเรียบทั้งก้อน
        float pinkish = smoothstep(0.0, 0.05, c0.r - c0.g) * smoothstep(-0.07, -0.02, c0.b - c0.g) * smoothstep(0.12, 0.22, c0.r);   // v151: ชมพูแท้ (น้ำเงิน≈เขียว) — ผิว/ขนคางสีเบจ (น้ำเงินน้อยกว่าเขียวมาก) ไม่โดนย้อมดำ
        float mouthZone = uChow > 0.5 ? (1.0 - smoothstep(0.05 * uL, 0.075 * uL, abs(mq.x))) * (1.0 - smoothstep(-0.075 * uH, -0.05 * uH, mq.y)) * smoothstep(-0.22 * uH, -0.18 * uH, mq.y) * smoothstep(-0.24 * uL, -0.2 * uL, mq.z) : 0.0;
        float redish = smoothstep(0.015, 0.06, c0.r - max(c0.g, c0.b)) * smoothstep(-0.07, -0.02, c0.b - c0.g) * (1.0 - smoothstep(0.45, 0.6, l));   // แดง/ชมพูอมม่วง (ขนส้ม b<<g ไม่โดน)   // v150: ลิ้นทุกส่วน (กลางลิ้นสีแดงเข้ม/เงา) ไม่ใช่แค่ชมพู · ฟันขาวไม่โดน
        float tgw = clamp(max(pinkish * 2.5, redish * 2.5), 0.0, 1.0) * mouthZone;
        vec3 nd = (vPosM - uNose3) / vec3(0.07 * uL, 0.065 * uH, 0.07 * uL);
        float noseM = uChow > 0.5 ? (1.0 - smoothstep(0.85, 1.0, length(nd))) * smoothstep(-0.05, 0.2, nd.y) * (1.0 - smoothstep(0.14, 0.26, l)) : 0.0;
        vec3 base = c0;
        if (uRecolor > 0.5) {
          vec3 fur = mix(uDark, uLight, smoothstep(0.05, 0.7, l));
          float keep = 1.0 - smoothstep(0.012, 0.03, l);
          float lip = muz * (1.0 - smoothstep(-0.095 * uH, -0.075 * uH, mq.y));
          float philtrum = muz * smoothstep(-0.095 * uH, -0.075 * uH, mq.y);
          keep *= 1.0 - philtrum;
          float chin = muz * (1.0 - smoothstep(-0.15 * uH, -0.118 * uH, mq.y)) * uChinK;   // v188: คางใต้ริมฝีปากล่าง = ขนสีเดียวกับตัว (ไม่ดำเป็นปื้น)
          lip *= 1.0 - chin;
          keep *= 1.0 - chin;
          keep = max(keep, lip * (1.0 - smoothstep(0.07, 0.15, l)));
          base = mix(fur, uDark * 0.1 + c0 * 0.4, keep);
        }
        if (uPov > 0.0 && (vPosM.y > uPov || length(vec2(abs(vPosM.x) - 0.165, vPosM.z - 0.27)) > 0.175 || abs(vPosM.x) < 0.075) && (vPosM.z < uPovB.z || vPosM.z > uPovB.w || vPosM.y + vPosM.z * uPovB.y > uPovB.x || vPosM.y < .16)) discard;   // v374: มุมสายตาน้อง เห็นขาหน้าต่อกับแผงอกฟูของตัวเอง ไม่มีรอยตัด (ไม่วาดหัวที่บังกล้อง)
        if (uRecolor < 0.5 && uChow > 0.5) { float chin2 = muz * (1.0 - smoothstep(-0.15 * uH, -0.118 * uH, mq.y)) * (1.0 - smoothstep(0.06, 0.22, l)) * uChinK; base = mix(base, uLidC * (0.5 + 0.6 * l), chin2 * 0.75); }   // v188: คางขนส้ม ไม่ดำ
        // Original painted sole in bind space, independent of the coat palette.
        // Original painted sole in bind space, independent of the coat palette.
        if (uChow > .5 && uShoeOn < .5 && vPosM.y < .115) {
          float sole = 1.0 - smoothstep(.035,.092,vPosM.y/uHip);
          float pad0 = sole*(1.0-smoothstep(.068,.135,l));
          // v376: เติมดำให้เต็มแผ่นตามตำแหน่งอุ้งเท้าในลายเดิมของแต่ละเท้า (เดิมตัดด้วยความเข้มของลาย สีเลยแหว่งเป็นหย่อม)
          vec4 t9[4], ta, mp; float ma;
          if (vPosM.z > -.08) { if (vPosM.x < 0.) {t9[0]=vec4(-0.2271,0.2746,0.0134,0.0227);t9[1]=vec4(-0.1992,0.2833,0.0160,0.0187);t9[2]=vec4(-0.1609,0.2622,0.0167,0.0194);t9[3]=vec4(-0.2420,0.2288,0.0147,0.0207);ta=vec4(-0.244,-0.070,0.349,-0.454);mp=vec4(-0.1844,0.2071,0.0359,0.0310);ma=0.349;} else {t9[0]=vec4(0.1399,0.3227,0.0167,0.0187);t9[1]=vec4(0.1727,0.3227,0.0127,0.0227);t9[2]=vec4(0.1139,0.2861,0.0140,0.0187);t9[3]=vec4(0.2012,0.2911,0.0134,0.0214);ta=vec4(0.000,0.175,-0.384,0.314);mp=vec4(0.1572,0.2490,0.0433,0.0322);ma=0.000;} } else { if (vPosM.x < 0.) {t9[0]=vec4(-0.1797,-0.4117,0.0140,0.0201);t9[1]=vec4(-0.1500,-0.3987,0.0140,0.0187);t9[2]=vec4(-0.1091,-0.4191,0.0147,0.0181);t9[3]=vec4(-0.1983,-0.4451,0.0154,0.0221);ta=vec4(-0.244,0.000,0.244,-0.384);mp=vec4(-0.1389,-0.4723,0.0396,0.0297);ma=0.140;} else {t9[0]=vec4(0.1680,-0.3129,0.0154,0.0194);t9[1]=vec4(0.2082,-0.2980,0.0147,0.0187);t9[2]=vec4(0.2398,-0.3073,0.0127,0.0214);t9[3]=vec4(0.2584,-0.3426,0.0154,0.0214);ta=vec4(-0.209,0.000,0.209,0.384);mp=vec4(0.1977,-0.3705,0.0415,0.0297);ma=-0.105;} }
          float d = 9.;
          for (int k = 0; k < 4; k++) { vec2 p = vPosM.xz - t9[k].xy; float c9 = cos(ta[k]), s9 = sin(ta[k]); p = vec2(c9*p.x + s9*p.y, -s9*p.x + c9*p.y); d = min(d, (length(p/t9[k].zw)-1.)*t9[k].z); }
          { vec2 p = vPosM.xz - mp.xy; float c9 = cos(ma), s9 = sin(ma); p = vec2(c9*p.x + s9*p.y, -s9*p.x + c9*p.y)/mp.zw; p.x = abs(p.x);   // แผ่นใหญ่: สามเหลี่ยมมน
            float a1 = length(p-vec2(0.,.28))-.60, a2 = length(vec2(p.x*.85,p.y+.35))-.60, a3 = length(p-vec2(.60,-.52))-.40, h9 = clamp(.5+.5*(a2-a1)/.4,0.,1.); a1 = mix(a2,a1,h9)-.4*h9*(1.-h9); h9 = clamp(.5+.5*(a3-a1)/.35,0.,1.); d = min(d, (mix(a3,a1,h9)-.35*h9*(1.-h9))*mp.w); }
          float edge = .0024*(vnoise(vPosM*vec3(330.,60.,330.))-.5), down9 = 1.-smoothstep(-.35,.02,vN0.y);
          float full = (1.-smoothstep(-.0035,.0022,d+edge))*down9*(1.-smoothstep(.070,.105,vPosM.y)), pad = max(pad0*mix(1.,.25,smoothstep(.001,.008,d)), full);   // ลายดำประปรายนอกแผ่นจางลง ไม่ลามเชื่อมกันเป็นปื้น
          #ifdef FUR_SHELL
          if (pad > .28) discard;
          #endif
          base = mix(base,vec3(.012,.010,.012)+.14*min(l,.10),pad);
          ccsPadM = pad; ccsPadW = full; float hh = .0085*sqrt(clamp(-d/.013,0.,1.)); ccsPadD = vec2(dFdx(hh), dFdy(hh));
        }
        base = mix(base, vec3(0.035, 0.03, 0.035) * (0.8 + 1.2 * l), noseM);   // จมูกดำเรียบ (เงาวาวตามผิวเดิม)
        float clz = 0.0, chinExterior = 0.0;
        if (uChow > 0.5) {   // v202: หุบปาก → ริมฝีปากล่าง/ใต้ปากเป็นขนคางสีเดียวกับหน้า (ไม่เห็นแถบม่วงดำเหมือนอ้าปากค้าง)
          // v206: ท่าปกติหุบปาก (ไม่แลบลิ้น/ไม่หอบ) → ริมฝีปากล่าง+คางเป็นขนสีเดียวกับปากกระบอก เหลือเส้นปากบาง ๆ ใต้ริมฝีปากบน
          float czx = 1.0 - smoothstep(0.12 * uL, 0.17 * uL, abs(mq.x));
          float czy = (1.0 - smoothstep(-0.074 * uH, -0.062 * uH, mq.y)) * (1.0 - (1.0 - smoothstep(-0.2 * uH, -0.16 * uH, mq.y)));
          float dk = max(1.0 - smoothstep(0.12, 0.34, l), clamp(max(pinkish, redish) * 2.5, 0.0, 1.0));   // v210: เปลี่ยนเฉพาะสีม่วงเข้ม/ชมพูของริมปากล่าง → ขอบตามรูปปากจริง (ไม่เป็นเส้นตรง)   // สีเข้ม/ชมพูในปาก + ริมปากล่างทั้งแถบ (ถูกแก้มย้อยคลุมแล้ว เห็นแค่ร่องกลาง)   // เปลี่ยนเฉพาะส่วนที่เป็นสีเข้ม (ริมปากม่วง) ขนเดิมรอบ ๆ ไม่แตะ
          clz = uChinF * (1.0 - smoothstep(0.06, 0.25, uJaw)) * czx * czy * smoothstep(-0.34 * uL, -0.27 * uL, mq.z) * dk;
          clz = max(clz, uChinF * (1.0 - smoothstep(0.06, 0.25, uJaw)) * max(vMouth, (1.0 - step(0.5, float(gl_FrontFacing))) * czx * (1.0 - smoothstep(-0.07 * uH, -0.05 * uH, mq.y))));   // ด้านในปาก/ด้านหลังผิว (มองลอดร่อง) = สีขน
          float seam = uChinF * (1.0 - smoothstep(0.06, 0.25, uJaw)) * czx * (1.0 - smoothstep(-0.076 * uH, -0.07 * uH, mq.y)) * (1.0 - (1.0 - smoothstep(-0.086 * uH, -0.08 * uH, mq.y)));
          vec3 chinC = uRecolor > 0.5 ? mix(uDark, uLight, 0.65) : mix(uLidC, vec3(0.86, 0.76, 0.62), 0.45);
          chinC *= 0.66 + 0.45 * l + 0.08 * sin(vPosM.x * 900.0) * sin(vPosM.y * 700.0);
          chinC = mix(chinC, chinC * 0.9, seam);
          chinC *= mix(0.88, 1.0, smoothstep(0.012 * uL, 0.045 * uL, abs(mq.x)));   // v208: ร่องกลางใต้จมูกเป็นเงาขน กลืนกับแก้มย้อย (ไม่เป็นจุดขาว)
          tgw *= 1.0 - clz;
          base = mix(base, chinC, clz * 0.95);
          float gro = uChinF * (1.0 - smoothstep(0.06, 0.25, uJaw)) * (1.0 - smoothstep(0.035 * uL, 0.065 * uL, abs(mq.x))) * (1.0 - smoothstep(-0.06 * uH, -0.04 * uH, mq.y)) * (1.0 - (1.0 - smoothstep(-0.17 * uH, -0.14 * uH, mq.y))) * (1.0 - smoothstep(0.2, 0.45, l));
          // Closed jaw: continue the active chin coat through the lower muzzle.
          vec3 grooveCoat = uRecolor > 0.5
            ? chinC * (0.76 + 0.16 * smoothstep(0.0, 0.32, l))
            : mix(uLidC, vec3(0.8, 0.68, 0.52), 0.4) * (0.62 + 0.6 * l);
          base = mix(base, grooveCoat, gro);
          // Rest-space exterior below the lip. Never tint the separate tongue or gums.
          float rim = smoothstep(-.212*uH,-.166*uH,mq.y)
                    * (1.0-smoothstep(-.121*uH,-.096*uH,mq.y))
                    * (1.0-smoothstep(.064*uL,.101*uL,abs(mq.x)))
                    * smoothstep(-.15*uL,-.08*uL,mq.z);
          float exterior = rim * (1.0-smoothstep(.02,.35,vMouth)) * uChinF;
          chinExterior=exterior;
          float openJaw = smoothstep(.04,.32,uJaw);
          vec3 rimFur = uRecolor>.5 ? mix(uDark,uLight,.50) : mix(uLidC,vec3(.86,.76,.62),.37);
          float rimWeight = exterior * dk * mix(.96,.88,openJaw);
          base = mix(base,rimFur*(.67+.29*clamp(l,0.,1.)),rimWeight);
          tgw *= 1.0-exterior;
          clz = max(clz,exterior*(1.0-openJaw));
          tgw *= 1.0 - gro;
        }
        tgw = max(tgw, vMouth * (1.0 - clz));   // v152: ลิ้น/ฟัน/เหงือก (ชิ้นในปากทั้งหมด) ม่วงอมดำทั้งหมด
        diffuseColor.rgb = mix(base, vec3(0.034, 0.024, 0.040) * (0.7 + 0.5 * l), tgw);   // ลิ้นม่วงอมดำทั้งลิ้น
        float wall = clamp(vJawS*1.38,0.0,1.0)*(1.0-chinExterior)*(1.0-uChinF*(1.0-smoothstep(.06,.25,uJaw))) * max(smoothstep(.30,.60,vN0.y), smoothstep(.20,.50,-sign(mq.x)*vN0.x));   // เฉพาะผิวด้านใน แก้มด้านนอกยังเป็นขน
        diffuseColor.rgb = mix(diffuseColor.rgb,vec3(.066,.03,.047),wall);
        if (uChow > .5 && uJaw > .04) {   // v376: ริมปากล่างด้านนอกเป็นขนเสมอตอนอ้าปาก — แยกนอก/ในจากทิศผิว (ในปากหงายขึ้น ด้านนอกหันออกหน้า) ไม่ใช่จากปากหุบ/อ้า
          float lum9 = dot(diffuseColor.rgb, vec3(.3,.59,.11));
          float lipOut = (1.0-smoothstep(.0,.35,vMouth)) * (1.0-smoothstep(.44,.70,vN0.y)) * smoothstep(-.60,-.25,vN0.y) * smoothstep(.10,.34,vN0.z)
            * (1.0-smoothstep(-.074*uH,-.054*uH,mq.y)) * smoothstep(-.27*uH,-.21*uH,mq.y) * (1.0-smoothstep(.16*uL,.21*uL,abs(mq.x))) * smoothstep(-.37*uL,-.29*uL,mq.z) * (1.0-smoothstep(.16,.36,lum9));
          vec3 lipFur = uRecolor > .5 ? mix(uDark,uLight,.55) : mix(uLidC,vec3(.86,.76,.62),.45);
          lipFur *= .74 + .16*vnoise(vec3(vPosM.x*420.,vPosM.y*90.,vPosM.z*420.)) - .16*smoothstep(.18,.55,vN0.y);
          diffuseColor.rgb = mix(diffuseColor.rgb, lipFur, lipOut * smoothstep(.04,.12,uJaw));
          // ในปากดำสนิทแบบเชาเชาแท้ (เพดาน เหงือก พื้นปาก กระพุ้งแก้มด้านใน) ทุกสีขน — ม่วงน้ำเงินมีแค่ลิ้น
          float inUp = smoothstep(.52,.74,vN0.y) * (1.0-smoothstep(-.030*uH,-.008*uH,mq.y));
          float inSide = smoothstep(.25,.55,-sign(mq.x)*vN0.x) * (1.0-smoothstep(.12,.40,vN0.z)) * (1.0-smoothstep(-.062*uH,-.040*uH,mq.y)) * (1.0-smoothstep(.07*uL,.11*uL,abs(mq.x)));
          float inLow = smoothstep(.22,.48,-sign(mq.x)*vN0.x) * smoothstep(.02,.22,vN0.y) * (1.0-smoothstep(-.062*uH,-.040*uH,mq.y));   // ขอบในของขากรรไกรล่าง
          float inn = max(max(max(inUp,inSide),inLow), clamp(vJawS*1.38,0.,1.)*smoothstep(.45,.70,vN0.y)) * smoothstep(-.24*uH,-.19*uH,mq.y) * (1.0-smoothstep(.17*uL,.21*uL,abs(mq.x))) * smoothstep(-.42*uL,-.33*uL,mq.z);
          diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.0105,.0085,.0115) * (.8 + .5*vnoise(vPosM*160.)), max(inn, vMouth*.6) * smoothstep(.04,.12,uJaw)); ccsMI = max(inn, vMouth*.8) * smoothstep(.04,.12,uJaw);
        }
        // Feather the outer commissures of an open yawn; preserve the recessed mouth.
        if(uChow>.5 && uJaw>1.0 && vMouth<.5){
          vec3 lipPos = mq / vec3(uL,uH,uL);
          float lipX = abs(lipPos.x);
          float lipSide = smoothstep(.025,.069,lipX);
          float lipTop = 1.0-smoothstep(.055,.103,-lipPos.y);
          float border = max(lipSide,.48*lipTop);
          float zone = smoothstep(-.172,-.127,lipPos.y)*(1.0-smoothstep(-.071,-.043,lipPos.y))
                     * smoothstep(-.162,-.074,lipPos.z)*(1.0-smoothstep(.085,.119,lipX));
          float darkEdge = 1.0-smoothstep(.056,.185,dot(diffuseColor.rgb,vec3(.213,.715,.072)));
          float blendEdge = smoothstep(1.0,1.58,uJaw)*zone*border*darkEdge*(1.0-smoothstep(.0,.5,vMouth));
          vec3 edgeCoat = uRecolor>.5 ? mix(uDark,uLight,.38) : mix(uLidC,vec3(.86,.76,.62),.19);
          vec3 edgeShade = mix(vec3(.085,.057,.065),edgeCoat,.16+.35*lipSide);
          diffuseColor.rgb = mix(diffuseColor.rgb,max(diffuseColor.rgb,edgeShade),.77*blendEdge);
          // Reduce the remaining contrast at the two corners only.
          float cornerFade = .20*blendEdge*lipSide;
          diffuseColor.rgb = mix(diffuseColor.rgb,max(diffuseColor.rgb,edgeCoat),cornerFade);
          // Soften another 30% of the remaining side contrast, preserving the central cavity.
          float sideMask = smoothstep(.019,.046,lipX)*zone*darkEdge*smoothstep(1.0,1.58,uJaw)*(1.0-smoothstep(.0,.5,vMouth));
          diffuseColor.rgb = mix(diffuseColor.rgb,max(diffuseColor.rgb,edgeCoat),.30*sideMask);
        }
        cF9 = uChow > .5 && uChowFold > 0. ? uChowFold*(1.-chowEyA(vPosM, uEyeL, uEyeR)) : 0.; float cFb = cF9*(1.-uChowA*smoothstep(-.012,.016,vPosM.y-.5*(uEyeL.y+uEyeR.y)));   // เหนือตาใช้ผิวหน้าผากแบบ A ทั้งผืน
        if (uChow > 0.5 && uEyeL.y > -5.0) {   // v152: รอยย่นหน้าเชาเชา — ร่องเหนือตา, ร่องขมวดกลางหน้าผาก, รอยพับหน้าผาก, ร่องแก้มรอบปาก
          vec3 em = (uEyeL + uEyeR) * 0.5; float cr = 0.0, fr = step(em.z - 0.08 * uL, vPosM.z);
          for (int e = 0; e < 2; e++) {   // v156: ร่องใต้คิ้วโค้งตามแนวคิ้ว
            vec3 ey = e == 0 ? uEyeL : uEyeR; float sg = e == 0 ? 1.0 : -1.0;
            float uu = (vPosM.x - ey.x + sg * 0.008 * uH) * sg / (0.05 * uH);
            float uo = (vPosM.x - ey.x) * sign(ey.x - uNose3.x) / (0.05 * uH);
            float yc = ey.y + uH * (0.004 + 0.011 * uu * uu - 0.022 * uo);   // v198: ร่องคิ้วลาดลงทางหางตา (หน้าใจดี ง่วง ๆ แบบรูปตัวอย่าง) · v191: ต่ำลงใกล้ตา
            cr += 1.0 * (1.0 - smoothstep(0.4, 0.75, abs(uu))) * exp(-pow((vPosM.y - yc) / (0.009 * uH), 2.0));   // v160: ปลายคิ้วมนทื่อ (หนาเท่ากันแล้วค่อยจาง) ไม่เรียวแหลม   // v159: ร่องคิ้วนุ่ม ปลายจางแบบมน ไม่แหลม
          }
          vec2 f1 = (vPosM.xy - (em.xy + vec2(-0.012 * uH, 0.048 * uH))) / vec2(0.006 * uH, 0.017 * uH);   // v192: ขีดกลางหน้าผากสั้นลง
          vec2 f2 = (vPosM.xy - (em.xy + vec2(0.012 * uH, 0.048 * uH))) / vec2(0.006 * uH, 0.017 * uH);
          cr += 0.14 * (exp(-dot(f1, f1)) + exp(-dot(f2, f2)));   // v198: ขีดขมวดกลางหน้าผากจางลง (ไม่ดุ)   // v158: ร่องขมวดกลางหน้าผากบางลง (ไม่ให้คิ้วดูเป็นรูปตัว V)
          vec2 h1 = (vPosM.xy - (em.xy + vec2(0.0, 0.1 * uH))) / vec2(0.058 * uH, 0.007 * uH);
          vec2 h2 = (vPosM.xy - (em.xy + vec2(0.0, 0.135 * uH))) / vec2(0.05 * uH, 0.006 * uH);
          vec2 h3 = (vPosM.xy - (em.xy + vec2(0.0, 0.168 * uH))) / vec2(0.036 * uH, 0.0055 * uH);   // v191: หน้าผากย่นเพิ่มอีกเส้น
          // v192: เอารอยบากบนหัว (รอยย่นแนวขวางหน้าผาก) ออกทั้งหมด
          float rn = length(vPosM.xy - uNose3.xy), ring = (rn - 0.088 * uH) / (0.009 * uH);
          { vec3 qg = vPosM - uNose3;   // v209: ปากปิดท่าปกติ → ไม่มีเงาร่องลึก (cavity) ตรงร่องกลาง/ขอบล่างแก้มย้อย ให้เนียนเป็นขนต่อกัน
            float gM = uChinF * (1.0 - smoothstep(0.06, 0.25, uJaw)) * (1.0 - smoothstep(0.1 * uL, 0.16 * uL, abs(qg.x))) * smoothstep(-0.025 * uH, -0.05 * uH, qg.y) * (1.0 - smoothstep(-0.2 * uH, -0.24 * uH, qg.y));
            cr += 0.55 * vCav * (1.0 - 0.9 * gM); }
          { // v178: รอยย่นเหนือจมูก — เส้นโค้งบาง ๆ ต่อเนื่อง 2 ข้าง (เริ่มเหนือจมูกโค้งออกข้าง จบแถวระดับจมูก) คำนวณต่อพิกเซล
            vec3 q = vPosM - uNose3;
            vec2 wq = (q.xy - vec2(0.0, -0.005 * uH)) / vec2(uWrk.x * uH, (q.y > -0.005 * uH ? uWrk.y : uWrk.z) * uH);
            float wr = length(wq), aa = max(fwidth(wr), 1e-4);
            float eyeD = min(length((vPosM - uEyeL) * vec3(1.0, 1.3, 1.0)), length((vPosM - uEyeR) * vec3(1.0, 1.3, 1.0)));
            float dw = abs(wr - 1.0), ln = (0.75 * exp(-pow(dw / max(0.007, aa * 0.9), 2.0)) + 0.25 * exp(-pow(dw / 0.03, 2.0)))   // v179: เส้นบางมาก แกนเข้มบาง + เงานุ่มจาง ๆ รอบ ๆ (เหมือนรอยพับจริง) * smoothstep(0.02 * uH, 0.032 * uH, abs(q.x))
              * smoothstep(-0.006 * uH, 0.01 * uH, q.y) * (1.0 - smoothstep(0.045 * uH, 0.06 * uH, q.y)) * smoothstep(0.018 * uH, 0.03 * uH, eyeD)
              * smoothstep(em.z - 0.11 * uH, em.z - 0.05 * uH, vPosM.z);
            cr += (1.0 - cF9) * ln;   // v191: รอยพับเหนือจมูกชัดขึ้น
          }   // v172: เงาในร่องรอยพับรอบปากกระบอก/สันจมูก
          cr += 0.0 * exp(-ring * ring) * smoothstep(uNose3.y + 0.03 * uH, uNose3.y - 0.01 * uH, vPosM.y) * smoothstep(0.02 * uH, 0.05 * uH, abs(vPosM.x - uNose3.x)) * step(uNose3.z - 0.12 * uL, vPosM.z);
          { // v160: สันคิ้ว — ไม่มีจุดสว่าง/เงาวาว (กดสีที่สว่างเกินให้เท่าขนรอบ ๆ)
            float bz = 0.0;
            for (int e = 0; e < 2; e++) { vec3 ey = e == 0 ? uEyeL : uEyeR; vec2 q = (vPosM.xy - (ey.xy + vec2(0.012 * uH * sign(ey.x - uNose3.x), 0.016 * uH))) / vec2(0.08 * uH, 0.036 * uH); bz = max(bz, exp(-dot(q, q))); }   // v198: ตามแนวคิ้วที่ลาดลงหางตา
            float lc = dot(diffuseColor.rgb, vec3(0.3, 0.59, 0.11)), tl = min(lc, 0.21);   // v198: จุดสีอ่อนบนคิ้วของโมเดลกลืนไปกับขนรอบ ๆ
            diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * (tl / max(lc, 1e-3)), bz * fr * (1.0 - cFb));
            browShV = bz * fr * (1.0 - cFb);
          }
          diffuseColor.rgb *= 1.0 - 0.7 * (1.0 - 0.92 * cFb) * clamp(cr * fr, 0.0, 1.0);   // v191: ย่นชัดขึ้นเล็กน้อย
        }
        if (uChow > 0.5 && uEyeL.y > -5.0 && uBlink > 0.003) {   // v188: เปลือกตา — กะพริบ/หรี่ตา/หลับตาตอนนอน (เปลือกตาสีขนเลื่อนลงมาปิด + ขอบขนตาเข้ม)
          vec3 lb = uRecolor > 0.5 ? mix(uDark, uLight, 0.4) * 0.62 : uLidC;   // v279: ขนสีอ่อน (ครีม) เปลือกตาโทนเงาเดียวกับขนรอบตา
          for (int e = 0; e < 2; e++) {
            vec3 ey = e == 0 ? uEyeL : uEyeR;
            vec2 q = (vPosM.xy - ey.xy) / vec2(0.034 * uH, 0.026 * uH);
            q.x *= e == 0 ? 1.0 : -1.0;
            float inE = (1.0 - smoothstep(0.55, 0.95, length(q))) * smoothstep(ey.z - 0.06 * uH, ey.z - 0.025 * uH, vPosM.z);
            if (inE <= 0.0) continue;
            // v279: เปลือกตาปิดเฉพาะตาดำ (พิกเซลที่เข้มของลูกตา) ไม่ลามเป็นปื้นใหญ่บนขนรอบตา · ทุกสีขน/ทุกขนาดตัว
            float eyeLum = dot(diffuseColor.rgb, vec3(0.3, 0.59, 0.11));
            float eyeM = 1.0 - smoothstep(0.07, 0.2, eyeLum);
            float edge = 1.0 - 2.0 * uBlink + 0.12 * (1.0 - q.x * q.x) * (1.0 - 0.5 * uBlink) - 0.06 * q.x;
            float lid = inE * eyeM * smoothstep(edge - 0.08, edge + 0.08, q.y);
            vec3 lc = lb * (0.34 + 0.1 * smoothstep(edge, edge + 0.9, q.y)) * (0.86 + 0.24 * vnoise(vec3(vPosM.x * 320.0, vPosM.y * 70.0, vPosM.z * 320.0)));
            diffuseColor.rgb = mix(diffuseColor.rgb, lc, lid);
            float lash = inE * eyeM * exp(-pow((q.y - edge) / 0.06, 2.0)) * smoothstep(0.05, 0.25, uBlink) * (1.0 - smoothstep(0.8, 1.0, abs(q.x)));
            diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.045, 0.032, 0.028), lash * 0.55);
          }
        }
        if (uEyeDrop.z > 0.5 && uChow > 0.5 && uEyeL.y > -5.0) {   // v351: หยดน้ำใสไหลจากคิ้ว ผ่านตา ลงแก้ม ทิ้งรอยเปียก
          vec3 ey = uEyeDrop.x < 0.5 ? uEyeL : uEyeR; float sg = sign(ey.x), tt = uEyeDrop.y;
          float yy = tt < 0.24 ? mix(0.085, 0.030, tt / 0.24) : tt < 0.46 ? mix(0.030, -0.012, (tt - 0.24) / 0.22) : mix(-0.012, -0.20, pow((tt - 0.46) / 0.69, 1.3));
          float xx = (0.010 + 0.05 * smoothstep(0.0, -0.2, yy) + 0.004 * sin(vPosM.y * 90.0)) * sg;
          vec2 q = (vPosM.xy - ey.xy) / uH - vec2(xx, yy);
          float front = smoothstep(ey.z - 0.09 * uH, ey.z - 0.05 * uH, vPosM.z), rr = 0.0125 * (1.0 - 0.25 * tt);
          float dr = length(q * vec2(1.0, q.y > 0.0 ? 0.55 : 1.0)), m = smoothstep(rr, rr * 0.72, dr) * front * smoothstep(1.15, 0.95, tt);
          float tr = smoothstep(rr * 0.6, rr * 0.15, abs(q.x)) * step(0.0, q.y) * step(vPosM.y, ey.y + 0.085 * uH) * front;
          diffuseColor.rgb *= 1.0 - 0.38 * tr * (1.0 - m);
          float rim = smoothstep(0.35, 1.0, dr / rr), sp = smoothstep(0.38, 0.12, length(q / rr - vec2(-0.32, 0.36)));
          diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * 0.62 + vec3(0.17, 0.21, 0.25) * (0.35 + rim) + sp * 0.95 + vec3(0.12, 0.14, 0.16) * smoothstep(0.2, -0.9, q.y / rr), m);
        }
        float shade = 0.78 + 0.3 * smoothstep(0.03, 0.55, l);
        // เสื้อ: คลุมลำตัว + ต้นขาหน้า (แขนเสื้อ) ไม่ทับหัวและหาง \xB7 ลวดลายฉายจาก 3 แกนตามทิศผิว (ไม่ยืดเป็นเส้นตรงกลางตัว)
        vec3 nM = normalize(cross(dFdx(vPosM), dFdy(vPosM)));
        vec3 tw = pow(abs(nM), vec3(4.0)); tw /= (tw.x + tw.y + tw.z + 1e-4);
        // v188: เสื้อผ้าเหมือนจริง — ผ้าหนาคลุมทับขน (ดันออกใน vertex) · ไม่เอาลายขนมาโชว์ผ่านเสื้อ · รอยย่นตามสรีระ
        //   (ใต้รักแร้ เอว ท้อง) · ลายถักเนื้อผ้า · ขอบยางยืดปลายแขน/คอ/ชายเสื้อ + ตะเข็บ · เงาผ้านุ่ม (sheen) · ขอบเสื้อมีเงาตกบนขน
        #if defined(FUR_SHELL) || defined(CCS_TAIL)   // v377: ชั้นขนและหางไม่ต้องคิดลายผ้า (ถูกตัดทิ้งใต้เสื้ออยู่แล้ว) → เชดเดอร์สั้นลง เบาขึ้น
        if (uPat > 0.5 && ccsWearM(vPosM, 0.006) < 0.5) diffuseColor.rgb *= 1.0 - 0.22 * smoothstep(0.08, 0.5, ccsWearM(vPosM, 0.035));
        #else
        if (uPat > 0.5) {
          float zFr = uZF + 0.06 * uL, zBk = uZB - 0.12 * uL, dg377 = step(22.5, uPat) * step(uPat, 29.5); zFr += step(22.5, uPat) * 0.5 * uL; zBk -= max(dg377, ccsRomp377(uPat)) * 0.5 * uL;
          float wm = ccsWearM(vPosM, 0.006), wIn = ccsWearM(vPosM, 0.034), wOut = ccsWearM(vPosM, 0.035);
          vec3 fq = vPosM / uL;
          float arc = atan(vPosM.x, vPosM.y - 0.6 * uH) * 0.26 * uL;                       // ระยะรอบลำตัว
          float sw = 1.0 - smoothstep(uHip * 0.6, uHip * 0.72, vPosM.y);                    // ช่วงแขนเสื้อ (ขาหน้า)
          float nz = vnoise(fq * vec3(9.0, 9.0, 3.5)) + 0.5 * vnoise(fq * vec3(21.0, 21.0, 8.0));
          float ph = mix(fq.z * 10.5 + 0.55 * fq.y, fq.y * 15.0 + 0.3 * fq.z, sw) + nz * 0.85;
          float tri = abs(fract(ph) - 0.5) * 2.0;
          float crease = pow(1.0 - tri, 5.0);
          float arm = exp(-pow((vPosM.z - (uZF - 0.17 * uL)) / (0.08 * uL), 2.0)) * (1.0 - smoothstep(uHip * 1.1, uHip * 1.6, vPosM.y));
          float waist = exp(-pow((vPosM.z - (uZB + 0.1 * uL)) / (0.09 * uL), 2.0));
          float low = 1.0 - smoothstep(uHip * 0.8, uHip * 1.4, vPosM.y);
          float fA = (0.22 + 0.78 * clamp(arm + 0.7 * waist + 0.8 * low + sw, 0.0, 1.0)) * (0.45 + 0.55 * smoothstep(0.05, 0.6, abs(vPosM.x) / (0.2 * uL)) + 0.4 * sw);
          float ks = 0.0055 * uL, wa = arc / ks, co = vPosM.z / (ks * 0.8) + abs(fract(wa) - 0.5);
          float aaK = 1.0 - smoothstep(0.35, 1.1, fwidth(wa));
          float knit = (uPat > 33.5 && uPat < 34.5 || uPat > 40.5 && uPat < 41.5 || uPat > 44.5 && uPat < 46.5 || uPat > 47.5 ? 0.0 : 1.0) * (0.55 * (1.0 - pow(abs(sin(wa * 3.1416)), 0.6)) + 0.45 * (0.5 + 0.5 * sin(co * 6.2832))) * aaK * (1.0 - dg377);
          float hem = (1.0 - smoothstep(0.6, 0.93, wIn)) * smoothstep(0.45, 0.55, wm);
          float zEdge = 1.0 - smoothstep(0.03 * uL, 0.07 * uL, min(zFr - vPosM.z, vPosM.z - zBk));   // ขอบคอ/ขอบหลัง (ริ้วตามรอบตัว) vs ชายท้อง/ปลายแขน (ริ้วตามแนวยาว)
          float rib = 0.5 + 0.5 * sin(mix(vPosM.z, arc, zEdge) / (0.011 * uL) * 6.2832);
          float aaR = 1.0 - smoothstep(0.3, 0.9, fwidth(mix(vPosM.z, arc, zEdge) / (0.011 * uL)));
          float seam = exp(-pow((wIn - 0.94) / 0.018, 2.0)) * smoothstep(0.45, 0.55, wm);
          float dash = step(0.42, fract(mix(arc, vPosM.z, zEdge) / (0.009 * uL)));
          float xH = 0.0, ccsDr = 0.0, ccsLz = 0.0;   // v323: ชุดใหม่ — รอยพับผ้าห้อยใกล้ชายเสื้อที่ขยับตามก้าวเดิน + ความพองเฉพาะชุด
          if (uPat > 0.5) {   // v325: ทุกชุด (เดิม + ใหม่) มีรอยพับห้อยที่ขยับตามก้าว · ความลึกตามเนื้อผ้า
            ccsLz = ccsClothK(uPat);
            float wk = min(uAmp * 2.2, 1.0);
            float lowD = 1.0 - smoothstep(uHip * 0.7, uHip * 1.45, vPosM.y);
            float dp = arc / (0.052 * uL) + 0.9 * nz + 0.45 * sin(uPhase * 2.0 - fq.z * 9.0) * wk;
            ccsDr = pow(1.0 - abs(fract(dp) - 0.5) * 2.0, 2.5) * lowD * (1.0 - sw) * (1.0 - smoothstep(0.35, 1.2, fwidth(dp)));
            xH = ccsDr * ccsLz * 0.007;
            if (uPat > 21.5 && uPat < 22.5) xH += 0.004 * pow(1.0 - tri, 2.0) * fA;   // ผ้าซาตินพับยับนุ่ม
          }
          vec3 gC377 = vec3(0.0), gE377 = vec3(0.0); float gH377 = 0.0; if (uPat > 29.5) { gC377 = garb7(uPat, vPosM, nM, hem > 0.5 ? 1.0 : 0.0, uZF + 0.06 * uL, uZB - 0.12 * uL, sw, gH377, gE377); xH += gH377; }   // v377
          float Hc = (xH + tri * tri * fA * 0.011 + knit * 0.0011 * (1.0 - hem) + hem * (0.0035 + 0.0016 * rib * aaR) - seam * 0.0012) * uL;
          ccsGarD = vec2(dFdx(Hc), dFdy(Hc)) / vec2(max(length(dFdx(vViewPosition)), 1e-6), max(length(dFdy(vViewPosition)), 1e-6));
          if (wm > 0.45) {
            vec3 P = vPosM / uL;
            vec3 c = uShirt;
            c *= 0.95 + 0.07 * vnoise(vPosM * 260.0) + 0.04 * vnoise(vPosM * 37.0);                // เส้นใยผ้า สีไม่แบนเรียบ
            vec2 side = vec2(vPosM.z - uZMid, vPosM.y - 0.56 * uH) / uL;
            float isSide = smoothstep(0.55, 0.8, abs(nM.x)) * step(0.2 * uL, abs(vPosM.x));
            if (uPat > 29.5) { c = gC377 * (hem > 0.5 ? 0.88 + 0.16 * rib * aaR : 1.0); ccsLidE += gE377 * smoothstep(0.45, 0.55, wm); }
            else if (uPat > 22.5) c = dugWear377(vPosM, nM, hem > 0.5 ? 1.0 : 0.0, zFr);
            else if (uPat > 7.5) { c = folkWear(uPat, vPosM, nM, tw, side, isSide, hem > 0.5 ? 1.0 : 0.0, zFr, zBk, 1.0); }
            else if (hem > 0.02) c = mix(c, (uPat > 4.5 ? uShirt2 * 0.92 : uShirt2) * (0.86 + 0.18 * rib * aaR + 0.06 * (1.0 - aaR)), smoothstep(0.0, 0.25, hem));   // ขอบยางยืด
            if (uDeco > 0.5) {   // v327: ลายพิมพ์บนชุด
              float zF2 = zFr - 0.15 * uL, fr2 = step(zF2, vPosM.z) * step(0.4 * uH, vPosM.y);
              if (uDeco < 1.5 || uDeco > 3.5) {   // 1 เลขเสื้อ / 4 ตัวหนังสือ "มวยไทย": ภาพจาก canvas ฉายบนข้างตัว
                vec2 dq = (side - uDecoR.xy) / uDecoR.zw;
                float isS2 = smoothstep(0.35, 0.65, abs(nM.x));
                if (isS2 > 0.01 && abs(dq.x) < 1.0 && abs(dq.y) < 1.0) {
                  vec4 tx = texture2D(uDecoTx, vec2((vPosM.x > 0.0 ? -dq.x : dq.x) * 0.5 + 0.5, dq.y * 0.5 + 0.5));
                  c = mix(c, pow(tx.rgb, vec3(2.2)) * (0.9 + 0.12 * knit), tx.a * isS2);
                }
                if (uDeco < 1.5 && vPosM.z > zFr - 0.05 * uL && vPosM.y > 0.55 * uH) c = mix(c, uShirt2, step(0.5, hem));   // คอเสื้อขาว
              }
            }
            c *= 1.0 - 0.3 * crease * fA;                                                          // ร่องย่นมืดลง
            c *= 0.93 + 0.1 * knit;
            c = mix(c, c * 0.62, seam * dash * 0.8);                                                // ตะเข็บเย็บ
            if (uPat > 0.5) { c *= 1.0 - 0.26 * ccsDr * ccsLz; ccsGarR = ccsClothR(uPat); }   // v323: ร่องพับมืด · ซาตินมวยมันวาว · ไนลอนชุดอวกาศกึ่งเงา
            ccsGarW = smoothstep(0.45, 0.55, wm);
            ccsGarS = c * 0.45 + 0.04;
            diffuseColor.rgb = mix(diffuseColor.rgb, c, ccsGarW);
          }
          if (wm < 0.5) diffuseColor.rgb *= 1.0 - 0.22 * smoothstep(0.08, 0.5, wOut);              // ขอบเสื้อทอดเงาลงบนขนรอบ ๆ
        }
        #endif
        vec3 noseE386 = diffuseColor.rgb; // E uses the unmodified material before the G fold pass.
        if (uChow > .5 && uChowFold > 0. && vPosM.z > .36 && vPosM.y > .60) {
//<P0>
          float cr0; vec2 ex0; float h0 = chowFoldH(vPosM, uNose3, uEyeL, uEyeR, cr0, ex0); h0 *= cF9;
          chowFD = vec2(dFdx(h0), dFdy(h0)) / vec2(max(length(dFdx(vViewPosition)), 1e-6), max(length(dFdy(vViewPosition)), 1e-6));
          vec3 lid9 = (uRecolor > .5 ? mix(uDark, uLight, .40) : uLidC)*mix(vec3(.80,.74,.70), uRecolor > .5 ? vec3(.86,.86,.88) : vec3(.60,.58,.62), step(.01,uChowT.w)); browShV = max(browShV, cF9*ex0.y);
          { float l9 = dot(diffuseColor.rgb,vec3(.3,.59,.11)), t9 = dot(lid9,vec3(.3,.59,.11)); diffuseColor.rgb = mix(diffuseColor.rgb, lid9, cF9*ex0.y*(.35+.65*(1.-smoothstep(.45*t9,.95*t9,l9)))); }
          { vec3 nq = vPosM-uNose3; float jc = cF9*step(uRecolor,.5)*(1.-smoothstep(.0,.25,uJaw))*smoothstep(-.10,-.135,nq.y)*smoothstep(-.30,-.24,nq.y)*(1.-smoothstep(.15,.20,abs(nq.x)))*smoothstep(uNose3.z-.31,uNose3.z-.22,vPosM.z);
            vec3 chn = mix(uRecolor > .5 ? mix(uDark, uLight, .55) : uLidC, vec3(.86,.76,.62), .35)*.26; float l9 = dot(diffuseColor.rgb,vec3(.3,.59,.11)), t9 = dot(chn,vec3(.3,.59,.11)); diffuseColor.rgb = mix(diffuseColor.rgb, chn, jc*(1.-smoothstep(.70*t9,1.15*t9,l9))*.95); }
          diffuseColor.rgb *= mix(vec3(1.), vec3(.60,.50,.44), cF9*clamp(cr0,0.,1.));
          diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.040,.024,.020), cF9*clamp(ex0.x,0.,1.)*.94);
          
          
          
          
          float nk1 = 1.-smoothstep(.80,1.02,length((vPosM-uNose3-vec3(0.,.012,0.))/vec3(.056,.050,.075))), nl = dot(diffuseColor.rgb,vec3(.3,.59,.11));
          diffuseColor.rgb = mix(diffuseColor.rgb, mix(vec3(.17,.078,.074),vec3(.24,.112,.104),step(.01,uChowT.w))*(.40+4.*nl), 0.*cF9*nk1*(1.-smoothstep(.10,.22,nl))*.85*smoothstep(.22,.29,dot(uRecolor > .5 ? mix(uDark, uLight, .5) : uLidC, vec3(.3,.59,.11))));
             // รูจมูก และแสงบนสันจมูก
          { vec3 m9 = vPosM-uNose3; float a9 = abs(m9.x), ty9 = max(0., -.034-m9.y), d9 = a9-ty9*mix(1.15,.40+10.0*ty9,smoothstep(.022,.056,ty9)), cl9 = 1.-smoothstep(.10,.45,uJaw), up9 = cF9*smoothstep(.4,.8,vLip9)*(1.-step(.5,vMouth))*smoothstep(-.118,-.106,m9.y)*(1.-smoothstep(-.044,-.030,m9.y))*smoothstep(-.17,-.11,m9.z), l9 = dot(diffuseColor.rgb,vec3(.3,.59,.11));   // v391: ขอบในของแก้มย้อยที่แนบกันแล้ว เป็นสีเดียวกับปากกระบอก เหลือเส้นบางจาง ๆ เข้มเฉพาะปลายล่าง (เดิมทาดำกว้างทั้งแนว)
            vec3 mz9 = uRecolor > .5 ? mix(uDark, uLight, .45) : uLidC*vec3(.80,.99,1.49); float t9 = dot(mz9,vec3(.3,.59,.11));
            { float en9 = length((m9.xy-vec2(0.,.014))/vec2(.046-.034*smoothstep(.012,-.024,m9.y),.043)), sm9 = cF9*smoothstep(.4,.8,vLip9)*(1.-step(.5,vMouth))*smoothstep(.97,1.10,en9)*(1.-smoothstep(.002,.022,m9.y))*smoothstep(-.112,-.070,m9.y)*(1.-smoothstep(.070,.112,a9))*smoothstep(-.13,-.08,m9.z); diffuseColor.rgb = mix(diffuseColor.rgb, mz9, sm9*.97); l9 = mix(l9, t9, sm9);
              float r9 = length(vec2(m9.x, m9.y+.066*uChowT.y)/(vec2(.172,.142)*uChowT.xy)), wr9 = cF9*smoothstep(.4,.8,vLip9)*(1.-step(.5,vMouth))*smoothstep(.050,.085,a9)*(1.-smoothstep(1.02,1.16,r9))*(1.-smoothstep(-.012,.030,m9.y-.10*(a9-.08)))*smoothstep(-.24,-.17,m9.z); vec3 ck9 = mz9*mix(vec3(1.), vec3(.90,.84,.76), smoothstep(.09,.17,a9)); diffuseColor.rgb = mix(diffuseColor.rgb, ck9, wr9*.94); l9 = mix(l9, t9, wr9); }   // v392: รอยคล้ำอมฟ้าใต้จมูกในภาพผิวเดิม ลบออกให้เป็นสีเดียวกับปากกระบอก
            diffuseColor.rgb = mix(diffuseColor.rgb, mz9*(.72+.28*min(1.,l9/t9)), up9*(1.-smoothstep(.030,.085,d9))*(1.-smoothstep(.55*t9,1.0*t9,l9)));
            { float op9 = cF9*smoothstep(.10,.40,uJaw)*(1.-step(.5,vMouth))*smoothstep(-.20,-.14,m9.z), in9 = max(smoothstep(-.080,-.092,m9.y)*smoothstep(-.056,-.070,m9.z)*smoothstep(-.140,-.130,m9.y)*smoothstep(.02,.18,vLip9)*(1.-smoothstep(.112,.150,a9)), smoothstep(.4,.8,vLip9)*smoothstep(-.050,-.062,m9.y)*max(smoothstep(-.18,-.50,normalize(vN0).y)*(1.-smoothstep(.05,.35,normalize(vN0).z))*smoothstep(-.070,-.090,m9.y), smoothstep(.10,.40,-sign(m9.x)*normalize(vN0).x))*(1.-smoothstep(.12,.16,a9))), lo9 = (1.-smoothstep(.2,.6,vLip9))*(1.-smoothstep(-.088,-.074,m9.y))*smoothstep(-.135,-.120,m9.y)*(1.-smoothstep(.13,.16,a9))*smoothstep(-.05,.35,normalize(vN0).y); float bt9 = step(.001,uBite.z)*in9; diffuseColor.rgb = mix(diffuseColor.rgb, mix(vec3(.020,.013,.017), mz9*vec3(.50,.38,.37), bt9), op9*max(in9,lo9)*.95); }   // v392: ใต้แก้มย้อยกับขอบในปากล่างเป็นสีในปาก
            diffuseColor.rgb *= 1.-up9*exp(-pow(max(0.,d9)/.0036,2.))*mix(.26,.80,smoothstep(-.084,-.102,m9.y)); }
          // v395: หน้า G ตามรูปจริง — ปากกระบอกสีครีมเรียบสีเดียวตั้งแต่ขอบจมูกถึงแก้มอูม (ไม่มีเส้นโค้งหรือรอยต่อสีข้างจมูก ตามที่พี่ปั๊มวง) ร่องกลางใต้จมูกยังอยู่

//<P1>
        }
        // v395: หน้า A–F ใช้สีปากแบบ v386 ตามที่พี่ปั๊มเลือก (บล็อกนี้เหลือเฉพาะหน้า G)
        // G: shade only the outside coat. Preserve nose leather, lip lining and mouth interior.
        if (uChow > .5 && uChowFold > .5 && vPosM.z > .32 && vPosM.y > .49) {
            vec3 qg = vPosM-uNose3;
            float axg=abs(qg.x);
            float faceG = cF9 * (1.-smoothstep(.15,.5,vMouth)) * (1.-smoothstep(.12,.32,axg))
                         * smoothstep(-.36,-.18,qg.z) * smoothstep(-.355,-.178,qg.y) * (1.-smoothstep(-.025,.055,qg.y));
            float furG = smoothstep(.65,.95,length((qg-vec3(0.,.012,0.))/vec3(.056,.050,.074)));
            float valueG = dot(diffuseColor.rgb,vec3(.30,.59,.11));
            float chinG = (1.-smoothstep(.2,.75,vLip9)) * smoothstep(.09,.23,-qg.y);
            float outsideG = smoothstep(.035,.15,valueG) * (1.-ccsMI);
            vec3 coatG = uRecolor>.5 ? mix(uDark,uLight,.42+.09*chinG) : uLidC*vec3(.83,.97,1.38);
            float grainG = .95+.1*vnoise(vPosM*vec3(315.,125.,315.));
            vec3 shadedG = coatG*grainG*(.66+.38*smoothstep(.04,.58,valueG)+.10*chinG);
            diffuseColor.rgb = mix(diffuseColor.rgb,shadedG,faceG*furG*outsideG*.92);
          }
        if (uChow > .5 && uChowFold > .5 && vPosM.z > uNose3.z - .30*uL) {   // v392: ปากหุบมาตรฐาน — ริมฝีปากล่างเข้มใต้เส้นปาก แล้วไล่เป็นขนคางสีครีม (แทนช่องดำสามเหลี่ยมกับแผ่นสีตัน)
          float ax = abs(vMd.x), t9 = ccsLipY(ax) - vMd.y, rs9 = (1.-smoothstep(.04,.40,uJaw))*(1.-step(.5,uChowFold))*step(uBite.z,.001), dn = max(1.-smoothstep(.35,.65,vMd.z), step(.5,vMouth)), wd = 1.-smoothstep(.130,.170,ax), ct = 1.-smoothstep(.02,.11,ax);
          vec3 cn = uRecolor > .5 ? mix(uDark, uLight, .30) : mix(uLidC, vec3(.50,.42,.36), .62), lp = cn*vec3(.10,.075,.085), ck = cn*mix(.80,.58,ct);
          float lw = mix(.012,.030,ct); vec3 c9 = mix(lp, ck*mix(.70,1.,smoothstep(lw,lw+.030,t9)), smoothstep(lw*.70,lw*1.20,t9)); c9 *= 1.-.45*exp(-pow((vMd.y+.176+.9*ax*ax)/.007,2.));
          float m9 = dn*rs9*wd*smoothstep(-.205,-.183,vMd.y)*(1.-smoothstep(-.050,-.040,vMd.y)); diffuseColor.rgb = mix(diffuseColor.rgb, c9, m9);
          float e9 = (1.-dn)*rs9*wd*(smoothstep(-.050,-.006,t9)); diffuseColor.rgb = mix(diffuseColor.rgb, cn*mix(vec3(.62,.50,.50),vec3(.30,.22,.24),ct), e9*mix(.55,.85,ct));
          { float k9 = (1.-dn)*step(uBite.z,.001)*(1.-step(.5,uChowFold))*(1.-smoothstep(.10,.55,uJaw))*smoothstep(-.022,-.006,t9)*smoothstep(uNose3.z-.26,uNose3.z-.18,vPosM.z)*step(t9,.12); diffuseColor.rgb = mix(diffuseColor.rgb, lp*1.4, k9*.92*(1.-smoothstep(.115,.175,ax))); }   // ใต้ขอบแก้มเป็นเส้นริมฝีปากเข้มบาง ๆ
          if (uChowFold > .5) { float gy = -vMd.y, gw = mix(.0230,.0042,smoothstep(.028,.080,gy)), g9 = exp(-pow(max(0.,ax-.0015)/gw,2.))*smoothstep(.010,.022,gy)*(1.-smoothstep(.100,.150,gy)*.55)*max(step(.5,vMd.z)*step(vMouth,.5)*smoothstep(uNose3.z-.20,uNose3.z-.13,vPosM.z), step(gy,.074)); g9 = max(g9, (1.-step(.5,vMd.z)*step(vMouth,.5))*step(ax,.026)*smoothstep(.020,.030,gy)*(1.-smoothstep(.105,.120,gy))); vec3 gc = (uRecolor > .5 ? uDark*.18 : vec3(.026,.019,.020)); diffuseColor.rgb = mix(diffuseColor.rgb, gc, g9*.93); }   // v393: ร่องใต้จมูกของ G–J เข้มนุ่มแบบหน้า A กว้างใต้จมูกแล้วเรียวลงเป็นเส้นบาง
          { vec3 q9 = vPosM-uNose3; float u9 = dot(diffuseColor.rgb,vec3(.3,.59,.11)), z9 = step(uRecolor,.5)*(1.-smoothstep(.13,.19,abs(q9.x)))*smoothstep(-.20,-.15,q9.y)*(1.-smoothstep(-.005,.030,q9.y))*smoothstep(.0,.05,(diffuseColor.b-diffuseColor.r*.62)/max(u9,.02))*smoothstep(.05,.12,u9); diffuseColor.rgb = mix(diffuseColor.rgb, u9*vec3(1.22,.95,.76), z9*.9); }   // รอยอมฟ้าในภาพผิวเดิมรอบจมูก → โทนครีมอมม่วงแบบเชาเชาจริง
        }
        if (uChow > .5 && vMouth < .5) {   // v377: จุดโคนหนวดเล็ก ๆ บนกระพุ้งปากสองข้าง · v381: เล็กลงครึ่งหนึ่ง จางลง ขนาดและระยะไม่เท่ากัน และไม่ระบายบนผิวที่เอียงจนจุดยืดเป็นขีด
          vec3 wq = (vPosM - uNose3) / vec3(uL, uH, uL); wq.x = abs(wq.x);
          if (wq.x > .030 && wq.x < .112 && wq.y < -.030 && wq.y > -.100 && wq.z > -.115) {
            float wd = 9., wi9 = 0.; vec3 wn9 = normalize(cross(dFdx(vPosM), dFdy(vPosM)));
            for (int a = 0; a < 3; a++) for (int b = 0; b < 4; b++) { float fa = float(a), fb = float(b); float h9 = fract(sin(fa * 12.9 + fb * 78.2) * 437.5), g9 = fract(sin(fa * 39.3 + fb * 11.1) * 917.3); vec2 c9 = vec2(.044 + .0165 * fb + .006 * mod(fa, 2.) + .0052 * (h9 - .5), -.043 - .0165 * fa - .0011 * fb * fb + .0056 * (g9 - .5)); float e9 = length((wq.xy - c9) * vec2(1., 1.3)) / (.00085 + .00045 * g9 - .00010 * fb); if (e9 < wd) { wd = e9; wi9 = .26 + .20 * h9; } }
            float fw9 = max(fwidth(wd), .001); diffuseColor.rgb *= 1. - wi9 * (1. - smoothstep(.55 - .5 * min(fw9, 1.), 1.25 + fw9, wd)) * smoothstep(.42, .72, abs(wn9.z)) / (1. + .35 * fw9 * fw9);
          }
        }
        // Keep the G silhouette. Restore E's nose leather and smoky muzzle pigment.
        if (uVariant>=0. && uChow>.5 && vMouth<.5 && vPosM.z>uNose3.z-.21) {
          vec3 q=vPosM-uNose3;
          float xg=abs(q.x);
          float depth=smoothstep(-.110,-.030,q.z);
          float yn=(q.y-.019)/(uVariant<.5?.029:uVariant<1.5?.035:uVariant<2.5?.032:uVariant<3.5?.036:.027);
          float xn=xg/(uVariant<.5?.042:uVariant<1.5?.047:uVariant<2.5?.055:uVariant<3.5?.051:.051);
          xn*=1.+(uVariant<.5?.19:uVariant<1.5?.30:uVariant<2.5?.14:uVariant<3.5?.65:.045)*smoothstep(.0,.94,-yn);
          float powerG=uVariant<1.5?2.:uVariant<2.5?2.45:uVariant<3.5?2.18:3.1;
          float r=pow(pow(abs(xn),powerG)+pow(abs(yn),powerG),1./powerG);
          bool pup=uPattern<.5,rose=uPattern>.5&&uPattern<1.5;
          float leather=1.-smoothstep(.86,1.065,r);
          // Source albedo before the G fold and coat overrides. Feather at the cheek edge.
          float patchG=(1.-smoothstep(.145,.219,xg))*smoothstep(-.218,-.152,q.y)
                       *(1.-smoothstep(.025,.066,q.y))*smoothstep(-.205,-.092,q.z);
          vec3 shade=mix(diffuseColor.rgb,noseE386,patchG*(1.-ccsMI)*(1.-(1.-smoothstep(.004,.015,abs(vMd.x)))*smoothstep(.042,.070,-vMd.y)));
          // A single centreline in deformed muzzle space; soften the baked lip fork beside it.
          float gx=abs(vMd.x), gy=-vMd.y;
          float zone=smoothstep(.001,.010,-q.y)*(1.-smoothstep(.070,.104,gy))
                    *(1.-smoothstep(.012,.036,gx))*depth;
          vec3 adjacent=uRecolor>.5 ? mix(uDark,uLight,.38) : vec3(.275,.204,.165);
          vec3 fill=adjacent*(.88+.16*vnoise(vPosM*340.));
          float line=1.-smoothstep(.0025,.0095,gx);
          if(uChowFold>.5) shade=mix(shade,mix(fill,vec3(.020,.013,.011),line),zone);
          // Short pigmented hairs beside the philtrum. Rest coordinates lock grain to the coat.
          if (gx<.166 && gy>-.048 && gy<.194 && depth>0.) {
            float fall=smoothstep(.012,.162,gy);
            float strand=vnoise(vec3((q.x+.19*q.x*gy)*515.,q.y*187.,q.z*210.));
            float scatter=vnoise(q*247.);
            float width=pup?mix(.062,.047,fall):rose?mix(.097,.100,fall):mix(.091,.141,fall);
            float radial=length(vec2(gx/width,max(.006-gy,0.)/(rose?.064:.048)));
            float mask=(1.-smoothstep(rose?.40:.14,1.16,radial+.21*(scatter-.5)))
                      *(1.-smoothstep(.111,.174,gy))*(1.-(pup?.49:rose?.09:.26)*fall);
            if(uPattern>2.5){
              float edge=length(vec2(gx/(uPattern<3.5?.067:.107),max(.012-gy,0.)/.063));
              if(uPattern<3.5) mask=(1.-smoothstep(.24,1.10,edge+.15*(scatter-.5)))*(1.-smoothstep(.112,.164,gy))*.98;
              else mask=(1.-smoothstep(.22,1.16,edge+.23*(scatter-.5)))*(1.-smoothstep(.040,.127,gy))*.84;
            }
            float ink=mask*clamp((pup?.49:rose?1.04:.88)+.62*(strand-.5)+.23*(scatter-.5),.35,.97);
            vec3 charcoal=min(shade,(rose?vec3(.012,.011,.017):vec3(.023,.020,.020))+.024*shade);
            shade=mix(shade,charcoal,uMark397*ink*depth*(1.-line)*(1.-ccsMI)*(1.-leather));
          }
          float grain=vnoise(q*675.);
          float bridge=smoothstep(-.012,.049,q.y);
          vec3 upper=uPigment<.5?vec3(.059,.043,.036):uPigment<1.5?vec3(.183,.083,.069):uPigment<2.5?vec3(.026,.025,.027):uPigment<3.5?vec3(.246,.089,.052):vec3(.039,.045,.058);
          vec3 lower=uPigment<.5?vec3(.021,.014,.013):uPigment<1.5?vec3(.065,.026,.024):uPigment<2.5?vec3(.011,.010,.012):uPigment<3.5?vec3(.037,.018,.016):vec3(.014,.015,.020);
          float warmG=smoothstep(.07,.91,bridge+.13*(vnoise(q*160.)-.5));
          vec3 dye=mix(lower,upper,warmG);
          float holes=1.-smoothstep(.45,1.,length(vec2((xg-.021)/.011,(q.y-.019+.15*(xg-.021))/.010)));
          float pit=smoothstep(.004,.031,l)*(1.-holes*.89);
          vec3 leatherE=mix(vec3(.005,.003,.004),dye,.09+.91*pit)*(.82+.36*grain);
          leatherE*=1.-.48*(1.-smoothstep(.001,.004,xg))*(1.-smoothstep(.011,.035,q.y));
          leatherE*=1.-.39*smoothstep(.75,1.,r);
          shade=mix(shade,adjacent,.77*(1.-leather)*(1.-smoothstep(1.,1.5,r))*smoothstep(-.006,.012,q.y));
          // Keep A-F lip material and the inside of the mouth intact.
          float noseZone397=smoothstep(-.19,-.11,q.z);
          if(uChowFold<.5) noseZone397*=1.-smoothstep(.05,.086,-q.y);
          diffuseColor.rgb=mix(diffuseColor.rgb,mix(shade,leatherE,leather*depth),noseZone397);
        }
        // Only the original orange coat may receive the player's muzzle pigment.
        if(uChow>.5 && uRecolor<.5 && vMouth<.5 && dot(uMuzzleInk,uMuzzleInk)>0.){
          vec3 mp=(vPosM-uNose3)/vec3(uL,uH,uL);
          float front=smoothstep(-.151,-.066,mp.z);
          float nose=1.-smoothstep(.72,1.06,length(mp/vec3(.046,.041,.057)));
          float muzzle=1.-smoothstep(.57,1.08,length(vec2(mp.x/.115,(mp.y+.06)/.105)));
          float jaw=1.-smoothstep(.67,1.12,length(vec2(mp.x/.098,(mp.y+.149)/.057)));
          float low=smoothstep(.102,.134,-mp.y);
          float ink=mix(muzzle*(1.-low)*uMuzzleInk.y+jaw*low*uMuzzleInk.z,uMuzzleInk.x,nose)*front;
          vec3 charcoal=vec3(.009,.008,.009)+diffuseColor.rgb*.014;
          diffuseColor.rgb=mix(diffuseColor.rgb,charcoal,1.-pow(1.-clamp(ink,0.,1.),2.4));
        }
        // รองเท้า: 0 แบบเดิม (ปลายเท้า) \xB7 1 บูตยางกันร้อน \xB7 2 บูตหนังขุดดิน \xB7 3 ผ้าใบวิ่งสายฟ้า
        if (uShoeOn > 0.5) {
          float top = uShoeStyle > 0.5 ? uHip * 0.36 : uHip * 0.2;
          if (vPosM.y < top) {
            float y = vPosM.y / uHip; vec3 c = uShoe * shade;
            if (uShoeStyle < 0.5) c = y < 0.055 ? vec3(0.96, 0.95, 0.92) : uShoe * shade;
            else if (uShoeStyle < 1.5) {           // บูตยาง: พื้นหนามีดอกยาง \xB7 ปากบูตพับ \xB7 เส้นนูนรอบข้อ
              c = uShoe * (0.85 + 0.15 * smoothstep(0.0, 0.36, y)) * shade;
              if (y > 0.3) c = uShoe * 1.2 * shade;
              if (abs(y - 0.18) < 0.012) c *= 0.7;
              if (y < 0.075) c = vec3(0.16, 0.17, 0.2) * (0.8 + 0.4 * step(0.5, fract(vPosM.z * 90.0 + vPosM.x * 90.0)));
            } else if (uShoeStyle < 2.5) {         // บูตหนัง: หัวเหล็ก \xB7 เชือกไขว้ \xB7 พื้นหยัก
              c = uShoe * (0.8 + 0.25 * vnoise(vPosM * 220.0)) * shade;
              if (nM.z > 0.45 && y < 0.13 && y > 0.07) c = vec3(0.72, 0.74, 0.78) * shade * 1.15;
              if (nM.z > 0.35 && y > 0.13 && y < 0.33) { float l = abs(fract((vPosM.x * 1.0 + vPosM.y) * 60.0) - 0.5) * abs(fract((-vPosM.x + vPosM.y) * 60.0) - 0.5); if (l < 0.02) c = vec3(0.9, 0.8, 0.55); }
              if (y > 0.31) c = uShoe * 0.6 * shade;
              if (y < 0.075) c = vec3(0.12, 0.08, 0.05) * (0.7 + 0.6 * step(0.5, fract(vPosM.z * 70.0)));
            } else {                               // ผ้าใบ: สายฟ้าดำข้างรองเท้า \xB7 ส้นแดง \xB7 พื้นขาวหนา \xB7 เชือกขาว
              c = uShoe * shade;
              float zz = abs(fract(vPosM.z * 22.0) - 0.5);
              if (abs(nM.x) > 0.45 && abs(y - (0.17 + (zz - 0.25) * 0.28)) < 0.028) c = vec3(0.07);
              if (nM.z < -0.45 && y > 0.08 && y < 0.3) c = vec3(0.9, 0.18, 0.15) * shade;
              if (nM.z > 0.5 && y > 0.14 && y < 0.32 && fract(y * 30.0) < 0.35) c = vec3(0.98);
              if (y < 0.085) c = vec3(0.97, 0.96, 0.93) * (y < 0.03 ? 0.75 : 1.0);
            }
            diffuseColor.rgb = c;
          }
        }
        if (uChow > 0.5) {   // v330: เล็บสีเข้มกลืนกับขนอุ้งเท้า ไม่เห็นชัด
          float nb = 1.0 - smoothstep(0.02 * uHip, 0.08 * uHip, vPosM.y), lm = dot(diffuseColor.rgb, vec3(0.3, 0.59, 0.11));
          diffuseColor.rgb = mix(diffuseColor.rgb, min(diffuseColor.rgb * 2.2 + 0.05, vec3(1.0)), nb * (1.0 - smoothstep(0.08, 0.3, lm)) * 0.85 * (1.0 - ccsPadM));
        }
        if (uChow > 0.5) diffuseColor.rgb *= mix(0.8, 1.0, smoothstep(0.0, 0.09 * uHip, vPosM.y));   // v145: ใต้อุ้งเท้ามืดลง (เงาสัมผัสพื้น) · v330: อ่อนลง ไม่ทำให้ปลายเล็บดำเด่น
        // คราบสกปรก: ด่างดำตามขาและท้องก่อน แล้วลามขึ้นตัว
        if (uDirt > 0.01) {
          float n = vnoise(vPosM * 26.0) * 0.6 + vnoise(vPosM * 61.0) * 0.4;
          float low = 1.0 - smoothstep(uHip * 0.4, uHip * 2.2, vPosM.y);
          float m = smoothstep(1.0 - uDirt * (0.55 + 0.45 * low), 1.02 - uDirt * 0.2, n);
          diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.13, 0.1, 0.08), m * 0.88);
        }
        // v132: ขนเปียก — เข้มขึ้นจากระดับน้ำลงมา ขนจับกันเป็นเส้น ๆ (แห้งแล้วค่อย ๆ จางขึ้นจากด้านบน)
        if (uWet > 0.01) {
          float lv = uWetY * uH + (vnoise(vPosM * 9.0) - 0.5) * 0.08 * uH;
          float wm = uWet * (1.0 - smoothstep(lv - 0.04 * uH, lv + 0.04 * uH, vPosM.y));
          float strand = 0.82 + 0.18 * vnoise(vec3(vPosM.x * 90.0, vPosM.y * 14.0, vPosM.z * 90.0));
          diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(0.64, 0.6, 0.56) * strand, wm);   // v182: เปียกเข้มพอดี ไม่ดำ
        }
        #ifndef CCS_TAIL
        // v337: ใต้ชุด 3D ไม่วาดทั้งชั้นขนและผิว (ชุดคลุมมิดอยู่แล้ว) → ขน/ผิวที่ป่องตอนขยับไม่โผล่ทะลุชุด
        //   uGarm: z หลัง, z หน้า, y ขอบปลายขา, เปิด · uGarmB: คลุมขาหลัง, คลุมขาหน้า, y ช่วงขา, z กลาง
        //   ชั้นขนซ่อนชิดขอบชุด (uGarm) · ผิวด้านในซ่อนห่างขอบเข้ามา (uGarmC: z หลัง, z หน้า, y ขอบขา) → ขอบชุดไม่เป็นรู
        {
          #ifdef FUR_SHELL
          vec3 gb = uShellK > 0.04 ? uGarm.xyz : uGarmC.xyz;
          #else
          vec3 gb = uGarmC.xyz;
          #endif
          if (uGarm.w > 0.5 && vPosM.y > gb.z) {
            bool legZ = vPosM.y < uGarmB.z;
            bool cov = legZ ? (vPosM.z > uGarmB.w ? uGarmB.y > 0.5 : uGarmB.x > 0.5) && abs(vPosM.x) > 0.06 * uH && vPosM.z < uGarm.y + 0.1 * uL && vPosM.z > uGarm.x - 0.1 * uL : (vPosM.z > (vPosM.y > uHip * 1.1 ? gb.x : uGarm.x) && vPosM.z < (vPosM.y > uHip * 1.1 || abs(vPosM.x) < 0.08 * uH ? gb.y : uGarm.y));   // ขอบชุดด้านบน (มองเห็นได้) เว้นผิวไว้กันรู · ช่วงล่างใกล้ขาซ่อนถึงขอบชุด
            if (cov) discard;
          }
        }
        #endif
        #ifdef FUR_SHELL
        { // ขนฟู: ชั้นเปลือกขน — เส้นขนสุ่มเป็นจุด ๆ ยิ่งชั้นนอกยิ่งเหลือน้อย (ปลายขนเรียว) · ปลายขนสว่าง โคนขนมืด
          // เส้นขนกลม ปลายเรียว: แต่ละช่องมีขน 1 เส้น (ตำแหน่งสุ่ม) รัศมีเล็กลงเรื่อย ๆ ตามชั้น
          if (vFm < 0.05) discard;   // ไม่มีขน (หู/ปลายจมูก): ไม่วาดชั้นขนทับผิว
          // v152: ขนนุ่มฟูแบบปุยฝ้าย ไม่เป็นเส้นแหลม — ชั้นนอกรวมเป็นกระจุกใหญ่ขึ้น (ตารางหยาบลง) ปลายไม่เรียวแหลม + ม้วนหยักเล็กน้อยตามชั้น
          // v154: ขนเนียนเป็นธรรมชาติ — เส้นละเอียดขึ้น คมขึ้น (ไม่มัวเป็นหมอก) ปลายเรียวพอดี ไม่แหลม + โค้งพลิ้วนิด ๆ
          float den = uFurDen * 1.85 / uH * (1.0 - 0.2 * uShellK * (1.0 - vRear));
          #ifdef CCS_TAIL
          den *= 0.69;
          #endif
          vec3 q = vPosM * den + vec3(sin(uShellK * 5.0 + vPosM.y * 40.0 / uH), cos(uShellK * 4.0 + vPosM.x * 40.0 / uH), sin(uShellK * 3.0 + vPosM.z * 40.0 / uH)) * 0.18 * uShellK * (1.0 - vRear);
          vec3 ci = floor(q), cf = fract(q) - 0.5;
          vec3 jit = vec3(hsh(ci), hsh(ci + 3.1), hsh(ci + 7.7)) - 0.5;
          float r = length(cf - jit * (0.45 + 0.05 * vRear));
          float rad = mix(0.58 * (1.0 - uShellK * 0.7) * (0.8 + 0.4 * hsh(ci + 1.9)), 0.62 * (1.0 - uShellK * 0.85) * (0.75 + 0.5 * hsh(ci + 1.9)), vRear);   // v163: ก้น/หาง ปลายขนเรียวฟูแบบ v143
          #ifdef CCS_TAIL
          rad = 0.72 * (1.0 - uShellK * 0.8) * (0.8 + 0.4 * hsh(ci + 1.9));   // v165: หาง ปลายขนเรียวแหลมเป็นเส้น ๆ
          #endif   // v155: ชั้นนอกเส้นน้อยลง ขอบตัวคมขึ้น
          #ifndef CCS_TAIL
          // v391: แต่ละเส้นยาวไม่เท่ากัน โคนแน่น ปลายเรียวแหลม → ขอบตัวเป็นเส้นขนชัด ไม่เป็นฝุ่นฟุ้งรอบตัว (เดิมทุกเส้นยาวเท่ากัน ชั้นนอกเหลือเป็นจุดลอย)
          { float lh = mix(.56, 1.04, pow(hsh(ci + 5.3), 1.7)), kk = uShellK / lh; r = length(cf - jit * .46); rad = kk > 1. ? -1. : .64 * (1. - .74 * pow(kk, 2.3)) * (.84 + .30 * hsh(ci + 1.9));
            // ขอบตัว (มองเฉียงผิว): จัดเส้นขนตามแนวขอบที่ตาเห็น ให้ทุกชั้นต่อกันเป็นเส้นเดียวปลายแหลม
            vec3 v9 = normalize(vViewPosition), n9 = normalize(vN0); float f9 = clamp(abs(dot(normalize(vNormal), v9)), 0., 1.), zx9 = dFdx(vViewPosition.z), zy9 = dFdy(vViewPosition.z);
            vec3 m9 = -(dFdx(vPosM) * zx9 + dFdy(vPosM) * zy9); m9 -= n9 * dot(m9, n9); float l9 = length(m9);
            if (uFurFlat < .5 && l9 > 1e-9 && smoothstep(.30, .62, f9) < hsh(ci + 8.8)) {
              vec3 b9 = normalize(n9 * f9 + m9 / l9 * sqrt(1. - f9 * f9)), t9 = normalize(cross(n9, b9)), e9 = (vPosM - b9 * dot(vPosM, b9)) * den * .80, c9 = floor(e9);
              float h9 = mix(.50, 1.06, pow(hsh(c9 + 2.7), 1.5)), k9 = uShellK / h9; r = abs(dot(e9 - c9 - .5, t9) - (hsh(c9 + 4.9) - .5) * .5 - k9 * k9 * (hsh(c9 + 6.1) - .5) * .7); rad = .60 * (1. - k9 * k9); }
          }
          #endif
          if (uFurFlat > 0.5) {
            // v182: ขนเปียก — ไม่หายเป็นตัวเกลี้ยง แต่จับกันเป็นกระจุกแหลมแนบตัว (ชั้นในเท่านั้น) แบบหมาเพิ่งขึ้นจากน้ำ
            if (uShellK > 0.55) discard;
            vec3 qw = vPosM * den * 0.36 + vec3(0.0, uShellK * 0.35, 0.0);
            vec3 cw = floor(qw), fw = fract(qw) - 0.5;
            vec3 jw = vec3(hsh(cw), hsh(cw + 3.1), hsh(cw + 7.7)) - 0.5;
            float rw = length(fw - jw * 0.32), radw = 0.56 * (1.0 - uShellK / 0.6) * (0.7 + 0.6 * hsh(cw + 1.9));
            if (rw > radw) discard;
            r = 0.0; rad = 1.0;
          }
          #ifdef FUR_A2C
          if (rad <= 0.) discard; float aw9 = rad * .11, fa = 1.0 - smoothstep(rad - aw9, rad + aw9 * .2, r);   // ขอบเส้นคม ไม่โปร่งเป็นหมอก
          if (fa < 0.04) discard;
          diffuseColor.a = fa;
          #else
          if (rad <= 0. || r > rad) discard;
          #endif
          float fz = 1.0 - smoothstep(0.16 * uL, 0.3 * uL, distance(vPosM.yz, vec2(uNoseY, uNoseZ)));   // โซนหน้า (ตา จมูก ปาก)
          if (vPosM.y < uHip * 0.07 && vFill376 < .25) discard;
          if (vJawS > 0.15 && vN0.y > .42) discard;   // v193: ไม่มีขนบนผนังปากตอนหาว
          if (uPat > 0.5 && ccsWearM(vPosM, 0.006) > 0.5) discard;   // v188: ใต้เสื้อไม่มีขน — ส่วนที่ไม่ได้ใส่เสื้อ (หัว ขา หาง แผงคอ) ขนฟูครบเหมือนตอนไม่ใส่
          #ifndef CCS_TAIL
          if (uColN.w > 0.0) { vec3 cv = vPosM - uColC; float ax = dot(cv, uColN.xyz); if (abs(ax) < uColN.w && length(cv - ax * uColN.xyz) < 0.6 * uH) discard; }   // v190: ขนแหวกใต้ปลอกคอ เห็นปลอกคอชัด
          if (uHbN.w > 0.0) { vec3 bv = vPosM - uHbC; float bx = dot(bv, uHbN.xyz); if (abs(bx) < uHbN.w * (0.35 + 0.65 * uShellK) && length(bv - bx * uHbN.xyz) < 0.55 * uH) discard; }   // v327: ขนแหวกเป็นร่องใต้เชือกมงคล (เชือกแนบหัวจริง ไม่จมขน)
          if (uHatCut.w < 1.5) { vec3 hv = vPosM - uHatC, hd = normalize(hv); if (length(hv) < 0.33 * uH) {
            if (uHatHole < 1.5) { if (dot(hd, uHatCut.xyz) > uHatCut.w && hd.z < uHatHole) discard; }
            else { float sf = (atan(hd.z, hd.x) + 3.14159265) / 6.2831853 * 16.0; int s0 = int(floor(sf)) - (int(floor(sf)) / 16) * 16, s1 = s0 + 1 - ((s0 + 1) / 16) * 16;
              float th = mix(uHatSec[s0], uHatSec[s1], fract(sf));   // v191: ตัดขนตามขอบหมวกจริงทุกทิศ (หมวกทุกแบบ ไม่ซ้อนขน)
              if (hd.y > th - 0.04) discard; }
          } }   // v189: ตัดขนเฉพาะในหมวก (ระยะไม่เกินขนาดหัว) — เดิมไม่จำกัดระยะ ขนหลัง/ก้น/หางหายด้วย
          #endif
             // v188: ขนใต้หมวกถูกหมวกกดลง (หมวกแนบหัว)   // v150: ตา/จมูก/ปาก ตัดตามตำแหน่งแล้ว (ใน vertex) ไม่ตัดตามสีเข้ม → กระหม่อมขนเต็ม   // v144: ใส่เสื้อ/ตัวเปียกโชก/อุ้งเท้า/ตา-จมูก-ปาก: ไม่มีขนฟู · ส่วนอื่นสีเข้มก็มีขน
          diffuseColor.rgb *= mix(mix(0.82, 1.1, uShellK), mix(0.9, 1.12, uShellK), vRear);   // โคนเข้ม ปลายสว่าง → เห็นเป็นเส้นขนมีมิติ
        }
        #endif
      }`,
            ).replace(
              "#include <roughnessmap_fragment>",
              `#include <roughnessmap_fragment>
      roughnessFactor = mix(roughnessFactor, 0.58, ccsPadM);   // ฝ่าเท้าด้านนิด ๆ แบบหนัง
      roughnessFactor = mix(roughnessFactor, 1.0, browShV);   // v160: สันคิ้วไม่เงาวาว
      if (uWet > 0.01) { float lv2 = uWetY * uH; roughnessFactor = mix(roughnessFactor, 0.38, 0.8 * uWet * (1.0 - smoothstep(lv2 - 0.04 * uH, lv2 + 0.04 * uH, vPosM.y))); }
      roughnessFactor = mix(roughnessFactor, ccsGarR, ccsGarW);`,
            ).replace(
              "#include <emissivemap_fragment>",
              `#include <emissivemap_fragment>
      totalEmissiveRadiance += ccsLidE;`,
            ).replace("#include <opaque_fragment>", `outgoingLight *= mix(1.0, .20, clamp(ccsMI, 0.0, 1.0));   // ในช่องปาก: แสงสะท้อนเข้าไม่ถึง
// G: shading belongs to the oral cavity only. Keep the normal coat lighting below the jaw.
{ vec3 g8 = vPosM-uNose3; float k8 = uChowFold*(1.-smoothstep(.10,.30,uJaw))*step(uBite.z,.001)*(1.-smoothstep(.4,.6,vLip9))*(1.-smoothstep(.06,.12,abs(g8.x)))*smoothstep(-.228,-.182,g8.y)*(1.-smoothstep(-.06,-.035,g8.y)); outgoingLight = mix(outgoingLight, vec3(.030,.022,.020), k8);   /* v395: หน้า G หุบ ริมปากล่างใต้ซุ้มเป็นสีปากเข้มแบบเชาเชาจริง ช่องใต้ซุ้มจึงมืดเรียบเหมือนหน้า A */
  float w8 = uChowFold*smoothstep(.4,.6,vLip9)*smoothstep(-.42,-.34,g8.z)*(1.-smoothstep(.20,.26,abs(g8.x)))*smoothstep(-.232,-.177,g8.y)*(1.-smoothstep(.0,.04,g8.y))*max(smoothstep(-.25,-.55,vN0.y), smoothstep(-.05,-.25,vN0.z))*max(smoothstep(-.07,-.14,g8.z), (1.-smoothstep(.04,.09,abs(g8.x)))*smoothstep(.01,-.05,g8.z));
  outgoingLight = mix(outgoingLight, vec3(.012,.009,.009), w8); }   /* v395: ด้านในริมปากบนของ G (ส่วนที่ม้วนเข้าในปาก) เดิมใช้ขนครีมแบบด้านนอก ตอนอ้าเลยเห็นเป็นผนังขนสีเทาในปาก ตอนนี้เป็นเนื้อปากสีเข้มแบบเชาเชาจริง เฉพาะบริเวณปากกระบอก */
#include <opaque_fragment>`).replace(
              "#include <normal_fragment_maps>",
              `#include <normal_fragment_maps>
      if (ccsPadW > 0.001) normal = normalize(mix(normal, ccsBumpN(-vViewPosition, normal, ccsPadD, faceDirection), ccsPadW));
      if (dot(chowFD, chowFD) > 0.) normal = normalize(ccsBumpN(-vViewPosition, normal, chowFD, faceDirection));
      if (ccsGarW > 0.001) {   // v188: ผิวผ้า + เงาผ้านุ่มตามขอบ (sheen)
        normal = normalize(mix(normal, ccsBumpN(-vViewPosition, normal, ccsGarD, faceDirection), ccsGarW));
        float nv = clamp(dot(normal, normalize(vViewPosition)), 0.0, 1.0);
        diffuseColor.rgb += ccsGarS * pow(1.0 - nv, 3.0) * 0.55 * ccsGarW;
      }`,
            )),
          (v.vertexShader =
            `varying vec3 vPosM;
attribute float aEar, aMouth, aFixW, aLip; attribute vec3 aFixC; varying float vMouth; varying float vLip9; varying vec4 vFix; varying float vJawS; varying vec3 vN0; varying float vFill376; float ccsMI = 0.0, ccsPadM = 0.0, ccsPadW = 0.0; vec2 ccsPadD = vec2(0.0);
#ifdef CCS_TAIL
attribute float aT;
#endif
#ifdef FUR_SHELL
varying float vFm, vRear;
#endif
uniform float uLip396; uniform vec4 uChowJowl; uniform vec4 uBodyDNA, uChowShape; uniform vec2 uChowEyes; uniform float uChowFold, uChowA; uniform vec4 uChowT, uChowU, uChowW;
// v385: หน้า G ย่นพับแบบเชาเชาหน้าหมี — สันจมูกพับสองชั้นรอบปากกระบอกสั้น เปลือกตาอูมปิดตาครึ่งหนึ่ง (h = ความสูงผิว · cr = ร่องพับ)
//<F0>
varying vec3 vMd; float ccsLipY(float x) { return -(.080 + .066*(1. - pow(1. - min(x/.104, 1.), 1.6)) - .030*smoothstep(.110,.175,x)); }   // v392: เส้นริมฝีปากบนตอนหุบ (วัดจากปลายจมูก) ใช้ทั้งรูปทรงและสี
float cF9 = 0.;   // น้ำหนักรอยพับของจุดนี้ (หน้า H J: รอบดวงตาเป็น 0 = ใช้ตาแบบหน้า A)
float chowMid(vec3 p, vec3 n){ vec3 q = p-n; return (1.-smoothstep(.045,.105,abs(q.x)))*(1.-smoothstep(.050,.080,q.y))*smoothstep(-.034,-.006,q.y)*smoothstep(-.34,-.27,q.z); }   // v393: จมูกดำกับร่องริมฝีปากบนของหน้า G–J ใช้แบบหน้า A · ใต้ร่องลงไปแก้มอูมชิดกันเหมือนเดิม
float chowMuzZ(vec3 q){ float a = (q.y + .045)/.175, b = q.x/.26; return -.08 + .11*sqrt(max(0., 1. - a*a - b*b)); }   // v394: ทรงรีหน้าปากกระบอก G–J (เทียบจมูก) มองข้างจมูก ปากบน คาง เป็นโค้งเดียว จมูกอยู่หน้าสุด
float chowEyA(vec3 p, vec3 eL, vec3 eR){ float m = 0.; for (int e = 0; e < 2; e++) { vec3 ey = e==0 ? eL : eR; vec2 d = p.xy-ey.xy; d.x *= sign(ey.x); m = max(m, 1.-smoothstep(.62,1.12,length((d-vec2(.004,.006))/vec2(.064,.043)))); } return uChowA*m*smoothstep(.40,.46,p.z); }
float chowFoldH(vec3 p, vec3 n3, vec3 eL, vec3 eR, out float cr, out vec2 ex){
  vec2 q = p.xy - n3.xy; float ax = abs(q.x), h = 0.; cr = 0.; ex = vec2(0.);
  float fw = smoothstep(n3.z-.31, n3.z-.19, p.z), fz = smoothstep(n3.z-.215, n3.z-.12, p.z), ff = smoothstep(n3.z-.30, n3.z-.20, p.z);
  float r1 = length(vec2(q.x, q.y+.040*uChowT.y)/(vec2(.112,.112)*uChowT.xy)), r2 = length(vec2(q.x, q.y+.066*uChowT.y)/(vec2(.172,.142)*uChowT.xy));
  float lowF = smoothstep(-.150*uChowT.y,-.070*uChowT.y,q.y), topS = 1.-.55*smoothstep(.02,.06,q.y);
  float g1 = .22*uChowU.y*exp(-pow((r1-1.)/.055,2.))*lowF*fw*topS*smoothstep(.02,.06,ax), g2 = exp(-pow((r2-1.)/.085,2.))*lowF*fw*topS;
  h += fw*.046*uChowT.z*pow(max(0.,1.-r2*r2),.80) + .007*fw*topS*lowF*smoothstep(1.02,1.16,r2)*(1.-smoothstep(1.16,1.40,r2))*smoothstep(.03,.09,ax) - .0060*g1 - .006*g2; cr += .44*g1 + .30*g2;
  float cm9 = 0.;    // ใต้กระพุ้งปาก: คางไม่ป่องตาม และมีเงากระพุ้งทอดลงมา
  
  
  
  return h; }
//<F1>
mat2 napRot(float a){float s=sin(a),c=cos(a);return mat2(c,s,-s,c);}
uniform vec4 uTube356; uniform vec2 uTubeT356; uniform float uStand350; uniform vec2 uDeck343; uniform vec4 uSide376,uSideB376,uFillF376,uFillH376,uFillW376; float ccsFl376=0.0; uniform float uSeat345,uPair345,uNasal344; uniform vec4 uDoze344,uGround344; uniform float uNap344,uRestMix,uRestTime;
uniform float uTgLick; uniform vec4 uBite; uniform float uBiteC, uChin, uChow, uPhase, uAmp, uWag, uJaw, uHip, uZF, uZB, uZMid, uTailZ, uTailY, uTailY1, uTailPZ, uNoseY, uNoseZ, uH, uL, uHeadY, uHeadX, uHeadZ, uFrontC, uRearC, uScr, uScrPh, uGal, uFootOn, uPawF, uPuff, uFurLen, uShellK, uFurT, uHX, uTailSep; uniform vec3 uNeck, uFurVel, uTailRoot, uNose3, uEyeL, uEyeR; uniform mat4 uFootM, uArmBones[3]; uniform float uGreeting; uniform vec4 uLegA[4]; uniform float uFlop, uFlopR, uFlopF; uniform vec2 uHeadT; uniform vec4 uFlopP, uGnd, uFlopQ, uPawLift, uHindLift; varying float vGndH; uniform float uShoe3D, uMouthIn; uniform vec4 uHatCut; uniform vec3 uHatC; uniform float uHatHole; uniform float uHatSec[16]; uniform float uGlass, uMuz, uChinF;
uniform float uGlvA, uGlvB, uGlvC, uGlvD, uShoA, uShoB, uShoC, uShoD;
uniform float uPat, uBlink; uniform vec4 uEarA; uniform vec3 uEarC0, uEarC1;
uniform vec3 uBelly;
${ccsWearGL}
// v162: นอนหมอบ (แพนเค้ก) — พับขาลงราบกับพื้น: ขาหน้าเหยียดไปข้างหน้า ขาหลังเหยียดไปข้างหลัง (หมุนรอบข้อศอก/ข้อเข่าของขาแต่ละข้าง)
#define CCS_CLOSE 0.0
vec3 ccsNO = vec3(0.0);   // v193: normal ของผิว (หลังรอยย่น) ใช้หมุนตามหัว
vec3 ccsHRot(vec3 q, float hw) { float a, c, s2;
  a = uHeadZ * hw; c = cos(a); s2 = sin(a); q = vec3(q.x * c - q.y * s2, q.x * s2 + q.y * c, q.z);
  a = uHeadX * hw; c = cos(a); s2 = sin(a); q = vec3(q.x, q.y * c - q.z * s2, q.y * s2 + q.z * c);
  a = uHeadY * hw; c = cos(a); s2 = sin(a); return vec3(q.x * c + q.z * s2, q.y, -q.x * s2 + q.z * c); }
float ccsFS = 1.0, ccsFX = 0.0;   // v164: ขาหลังหดเก็บเข้าใต้ตัว (สเกลเข้าหาจุดพับ)
uniform vec3 uWrk;
varying float vCav;
// v172: รอยพับหน้าแบบเชาเชาจริง — ร่องโค้งล้อมปากกระบอก (จากหัวตา ข้ามสันจมูก ลงข้างแก้มถึงมุมปาก) + ก้อนแก้มนูนนอกร่อง
//   + ปากกระบอกอวบนุ่ม + รอยพับซ้อนบนสันจมูก + สันพับแนวตั้งระหว่างคิ้ว · คืนค่าความสูงตามแนวตั้งฉากผิว (หน่วย uH) และความลึกร่อง (cav)
float ccsWrk(vec3 p, out float cav) {
  cav = 0.0;
  if (uChow > -1.0) return 0.0;   // v178: รอยพับปากกระบอกย้ายไปวาดต่อพิกเซลใน fragment (เส้นต่อเนื่อง ไม่เป็นจุดประ)
  vec3 q = p - uNose3, em = (uEyeL + uEyeR) * 0.5;
  if (uEyeL.y < -5.0 || length(q) > 0.26 * uH || p.z < em.z - 0.13 * uH) return 0.0;
  float front = smoothstep(em.z - 0.11 * uH, em.z - 0.05 * uH, p.z);
  vec2 m = (q.xy - vec2(0.0, -0.035 * uH)) / vec2(0.085 * uH, 0.09 * uH);
  float r = length(m);
  float eyeD = min(length((p - uEyeL) * vec3(1.0, 1.3, 1.0)), length((p - uEyeR) * vec3(1.0, 1.3, 1.0)));
  float fade = (1.0 - smoothstep(em.y + 0.0 * uH, em.y + 0.03 * uH, p.y)) * smoothstep(uNose3.y - 0.15 * uH, uNose3.y - 0.11 * uH, p.y) * smoothstep(0.04 * uH, 0.07 * uH, eyeD);   // ไม่ยุ่งรอบตา (ตายังลึกในขน)
  // v174: รอยพับแบบของจริง — โค้ง ( ) ล้อมขอบปากกระบอก เริ่มเหนือจมูก (ห่างรูจมูก) โค้งออกข้างแล้วลงไปจบใต้ระดับจมูก ไม่ข้ามสันจมูก
  vec2 wq = (q.xy - vec2(0.0, -0.005 * uH)) / vec2(uWrk.x * uH, (q.y > -0.005 * uH ? uWrk.y : uWrk.z) * uH);
  float wr = length(wq);
  float gi = exp(-pow((wr - 1.0) / 0.02, 2.0)) * smoothstep(0.055 * uH, 0.068 * uH, abs(q.x))   // v177: เฉพาะด้านข้างปากกระบอก ลงแนวตั้ง (ไม่โค้งมาข้างหน้าเหนือจมูก)
    * smoothstep(-0.058 * uH, -0.042 * uH, q.y) * (1.0 - smoothstep(0.045 * uH, 0.06 * uH, q.y)) * smoothstep(0.018 * uH, 0.03 * uH, eyeD);
  cav = gi * front;
  return -0.003 * gi * uH * front;
}
float ccsYb(vec2 xz) { float sc = uH / 1.15, s0 = clamp((-xz.y / sc - 0.5) / 0.15, 0.0, 1.0); return (0.895 - 2.3 * pow(xz.x / sc, 2.0) - 0.2 * s0 * s0) * sc; }   // แนวผิวหลัง (เดียวกับตอนเตรียมหาง)
vec4 ccsFoldQ(vec3 p) {
  if (uFlop < 0.001 || uChow < 0.5) return vec4(0.0);
  bool fr = p.z > uZMid;
  float yP = uHip * (fr ? uFlopP.x : uFlopP.y);
  float w = 1.0 - smoothstep(yP - (fr ? 0.085 : 0.13) * uHip, yP + (fr ? 0.085 : 0.13) * uHip, p.y);   // v190: ข้อศอกพับคม ไม่ยืดเป็นแผ่น
  if (w <= 0.0) return vec4(0.0);
  int li = (fr ? 0 : 2) + (p.x > 0.0 ? 1 : 0);
  vec4 la = li == 0 ? uLegA[0] : li == 1 ? uLegA[1] : li == 2 ? uLegA[2] : uLegA[3];
  vec2 lc = mix(la.xy, la.zw, clamp((p.y - uHip * 0.12) / (uHip * 0.48), 0.0, 1.0));
  float rM = mix(0.24, 0.1, smoothstep(uHip * 0.25, uHip * 0.45, p.y)) * uH;   // อุ้งเท้าใหญ่กว่าขา → รัศมีกว้างกว่า (ปลายนิ้วไม่ค้างเป็นแผ่นยืด)
  w *= 1.0 - smoothstep(rM, rM * 1.5, length(p.xz - lc));   // เฉพาะขา (ไม่ดึงท้อง/อก)
  float lfP = (yP - uHip * 0.12) / (uHip * 0.48);
  float zP = mix(la.y, la.w, lfP);
  ccsFX = mix(la.x, la.z, lfP); ccsFS = fr ? 1.0 : mix(1.0, uFlopP.z, uFlop * w);
  return vec4((fr ? -1.5 : uFlopR) * uFlop * w, yP, zP, w);
}
vec4 ccsWristQ(vec3 p, vec4 f) {   // อุ้งเท้าพับกลับให้ฝ่าเท้าราบกับพื้น (ไม่หงายฝ่าเท้าไปข้างหน้า) · v167: ขาหลังด้วย
  if (f.w <= 0.0) return vec4(0.0);
  bool fr = p.z > uZMid;
  if (!fr && uFlopR > -0.01) return vec4(0.0);
  int li = (fr ? 0 : 2) + (p.x > 0.0 ? 1 : 0);
  vec4 la = li == 0 ? uLegA[0] : li == 1 ? uLegA[1] : li == 2 ? uLegA[2] : uLegA[3];
  float yW = uHip * 0.17, ww = (1.0 - smoothstep(yW - 0.06 * uHip, yW + 0.06 * uHip, p.y)) * f.w;
  return vec4(-(fr ? -1.5 : uFlopR) * uFlop * ww, yW, la.y - 0.02 * uL, ww);
}
vec3 ccsFoldV(vec3 t, vec4 f) { float c = cos(f.x), s = sin(f.x); vec2 q = t.yz - f.yz; return vec3(t.x, f.y + q.x * c - q.y * s, f.z + q.x * s + q.y * c); }
vec3 ccsFoldS(vec3 t, vec4 f) { return vec3(ccsFX + (t.x - ccsFX) * ccsFS, f.y + (t.y - f.y) * ccsFS, f.z + (t.z - f.z) * ccsFS); }
vec3 ccsFoldN(vec3 n, vec4 f) { float c = cos(f.x), s = sin(f.x); return vec3(n.x, n.y * c - n.z * s, n.y * s + n.z * c); }
` +
            v.vertexShader.replace(
              "#include <beginnormal_vertex>",
              `#include <beginnormal_vertex>
      vec3 ccsN0 = objectNormal; vec4 ccsFq = ccsFoldQ(position), ccsWq = ccsWristQ(position, ccsFq);
      if (ccsFq.w > 0.0) objectNormal = ccsFoldN(objectNormal, vec4(ccsFq.x + ccsWq.x, 0.0, 0.0, 1.0));`,
            ).replace(
              "#include <begin_vertex>",
              `#include <begin_vertex>
      vPosM = position; vGndH = 1.0; vCav = 0.0; vJawS = 0.0; vFill376 = 0.0; vLip9 = 1.0; vMd = vec3(9.); vN0 = normal; vMouth = aMouth; vFix = vec4(aFixC, aFixW);
      { // v142: น้องอ้วนฟู — ขยายตัวออกจาก "แกนกลางลำตัว" (เส้นจากโคนหางถึงคอ) และหัวขยายจากจุดกลางหัว ไล่ต่อเนื่องกัน
        //        (ไม่ใช้ทิศ normal → ไม่มีรอยหัก/รอยพับตอนขยับ) · ขาฟูออกด้านข้าง ไม่ยืดลงพื้น · หน้าไม่มีขนชั้นนอก (เรียบร้อยแบบหมาจริง)
        vec3 hc = vec3(uHX, uNeck.y + 0.19 * uH, uNeck.z + 0.07 * uL);                       // จุดกลางหัว (v145: โมเดลหัวเอียงไปทางซ้ายนิดนึง → ใช้กึ่งกลางจริง หัวฟูกลมเท่ากันสองข้าง)
        vec3 sa = vec3(0.0, uHip * 1.25, uZB + 0.05 * uL), sb = vec3(0.0, uNeck.y - 0.02 * uH, uNeck.z - 0.02 * uL);   // แกนลำตัว
        vec3 ab = sb - sa; float tt = clamp(dot(position - sa, ab) / dot(ab, ab), 0.0, 1.0); vec3 sp = sa + ab * tt;
        float hw = smoothstep(uNeck.z - 0.06 * uL, uNeck.z + 0.1 * uL, position.z) * smoothstep(uNeck.y - 0.16 * uH, uNeck.y + 0.04 * uH, position.y);
        float legM = smoothstep(uHip * 0.15, uHip * 1.0, position.y);
        float mane = exp(-pow((position.z - (uNeck.z - 0.03 * uL)) / (0.16 * uL), 2.0)) * smoothstep(uHip * 0.6, uHip * 1.3, position.y);
        float sBody = uPuff * (3.0 + 2.8 * mane) * (0.55 + 0.45 * legM);   // v147: ขาฟูอวบขึ้น
        float top = smoothstep(hc.y - 0.02 * uH, hc.y + 0.2 * uH, position.y);                // กระหม่อม/หลังหัว
        float front = smoothstep(hc.z + 0.04 * uL, uNoseZ, position.z);                         // หน้า/ปาก
        float sHead = uPuff * (1.8 + 1.4 * top * (1.0 - front));                                  // v144: หัวด้านบนพองกลมขึ้น
        vec3 anc = mix(sp, hc, hw);
        vec3 off = (position - anc) * mix(sBody, sHead, hw) * (1.0 - 0.45 * aEar);   // v145b: หูไม่ถูกดึงยืดออกไปตามหัวที่ฟู (ไม่แหลมโผล่)
        off.z -= hw * front * (0.035 * uL) * smoothstep(0.0, 1.0, 1.0 - top);                    // v144: ปากสั้นลงนิดหน่อย
        off.y *= mix(legM, 1.0, hw);                                   // ขา: ฟูออกด้านข้างอย่างเดียว ไม่ยืดลงพื้น
        { // v147: หัวกลมเป็นลูกบอล — ดึงผิวหัว (ยกเว้นหน้า/ปาก) เข้าหาทรงกลมรอบจุดกลางหัว · หูถูกดันออกให้โผล่พ้นขนเป็นก้อนกลม
          vec3 rv = position - hc; float rl = max(length(rv), 1e-4);
          float chk = front * (1.0 - smoothstep(0.07 * uL, 0.15 * uL, abs(position.x - uHX)));   // ปาก/จมูก (กลางหน้า) ไม่ดึง · แก้มดึงให้กลม
          float sph = hw * (1.0 - chk) * smoothstep(hc.y - 0.24 * uH, hc.y, position.y) * 0.65;
          #ifdef CCS_NOJAW
          sph = 0.0;   // ฮู้ดทรงคงตัว (คู่กับ ccsHood ใน ccs327Skin)
          #endif
          off += (rv / rl * 0.25 * uH - rv) * sph;
          off += (rv / rl * 0.028 * uH + normal * 0.018 * uH) * aEar;   // v157: หูจมในขนมากขึ้น
        }
        #ifdef CCS_NOJAW
        if (false)
        #else
        if (uEyeL.y > -5.0)
        #endif
        { // v152: หน้าย่น — คิ้วหนาเป็นก้อนเหนือตา (ตาลึก) + แก้มย้อยเป็นก้อนข้างปาก
          // v156: คิ้วเป็นแนวโค้ง (ปลายด้านในสูง กลางโค้งลง ปลายนอกยกนิด ๆ) แทนก้อนตรง ๆ
          float bw = 0.0;
          for (int e = 0; e < 2; e++) {
            vec3 ey = e == 0 ? uEyeL : uEyeR; float sg = e == 0 ? 1.0 : -1.0;
            float uu = (position.x - ey.x) * sg / (0.05 * uH);
            float uo = (position.x - ey.x) * sign(ey.x - uHX) / (0.05 * uH);   // v198: + = ด้านนอก (หางตา)
            float yc = ey.y + uH * (0.023 + 0.006 * uu * uu - 0.005 * uo);   // v198: คิ้วลาดลงหางตา (ตาปรือ หน้าไม่ดุ) ด้านในยกขึ้นนิด   // v161: คิ้วสั้น โค้งนุ่ม (สันคิ้วแทบตรง ปลายไม่งอนขึ้น)   // v158: คิ้วโค้งลงแบบชาม (ตรงกลางต่ำ ปลายสองข้างโค้งขึ้น) ตามที่ปั๊มวาด
            float dz = position.z - ey.z;
            bw += exp(-uu * uu / 0.7) * exp(-pow(position.y - yc, 2.0) / (2.0 * pow(0.02 * uH, 2.0))) * exp(-dz * dz / (2.0 * pow(0.04 * uH, 2.0)))
              * (1.0 - 0.4 * smoothstep(-0.2, -1.0, uo));   // v198: หัวคิ้วด้านในไม่หนากดลง (ไม่ขมวด)
          }
          if (uChow > 0.5) {   // v198: เติมร่องกลางหน้าผากระหว่างคิ้วให้ตื้นลง (ไม่เป็นร่องขมวดดุ ๆ)
            vec3 emV = (uEyeL + uEyeR) * 0.5;
            float gx = (position.x - uHX) / (0.035 * uH), gy = (position.y - (emV.y + 0.045 * uH)) / (0.05 * uH);
            off += normal * (0.012 * uH) * exp(-gx * gx - gy * gy) * smoothstep(emV.z - 0.08 * uH, emV.z - 0.02 * uH, position.z) * (1.0 - aMouth);
          }
          vec3 c1 = (position - (uNose3 + vec3(-0.07 * uH, -0.06 * uH, -0.04 * uL))), c2 = (position - (uNose3 + vec3(0.07 * uH, -0.06 * uH, -0.04 * uL)));
          float cw = exp(-dot(c1, c1) / (2.0 * pow(0.035 * uH, 2.0))) + exp(-dot(c2, c2) / (2.0 * pow(0.035 * uH, 2.0)));
          off += normal * (0.028 * uH * bw) * (1.0 - aMouth);
          if (uChow > 0.5) {   // v172: รอยพับหน้า (รูปทรงจริง + แสงเงาตามรอยพับ)
            float cW, cD, eW = 0.004 * uH, hW = ccsWrk(position, cW);
            if (hW != 0.0 || cW > 0.0) {
              vec3 gW = vec3(ccsWrk(position + vec3(eW, 0.0, 0.0), cD) - hW, ccsWrk(position + vec3(0.0, eW, 0.0), cD) - hW, ccsWrk(position + vec3(0.0, 0.0, eW), cD) - hW) / eW;
              float km = 1.0 - aMouth;
              off += normal * hW * km;
              vCav = cW * km;
              vec3 nT = (gW - normal * dot(normal, gW)) * km;
              #ifndef FLAT_SHADED
              vNormal = normalize(normalMatrix * normalize(normal - nT)); ccsNO = normalize(normal - nT);
              #endif
            }
          }   // v161: สันคิ้วนุ่ม ไม่พับเป็นเส้นที่ปลาย   // v157: ไม่มีก้อนแก้ม (ทำเป็นรอยย่นข้างปาก)
        }
        { // v149: ขาทั้ง 4 อวบหนา — ขยายออกจากแกนกลางของขาแต่ละข้าง (ถึงอุ้งเท้า) แล้วค่อย ๆ หายเข้าตัว
          float lT = 1.0 - smoothstep(uHip * 0.6, uHip * 1.05, position.y);
          if (lT > 0.0) {
            int li = (position.z > uZMid ? 0 : 2) + (position.x > 0.0 ? 1 : 0);
            vec4 la = li == 0 ? uLegA[0] : li == 1 ? uLegA[1] : li == 2 ? uLegA[2] : uLegA[3];
            float lf = clamp((position.y - uHip * 0.12) / (uHip * 0.48), -0.3, 1.6);
            vec2 lc = mix(la.xy, la.zw, lf);
            float gv = step(1.5, uShoe3D), shK = (gv > 0.5 ? float(li < 2) : uShoe3D) * (1.0 - smoothstep(uHip * mix(uShoA, uGlvA, gv), uHip * mix(uShoB, uGlvB, gv), position.y));   // v328: ช่วงความสูงตามชนิดรองเท้า (บูตสูงกว่า)   // v327: uShoe3D=2 → เฉพาะขาหน้า (นวมมวย)   // v191: ในรองเท้า — อุ้งเท้าเล็กลงให้อยู่ในรองเท้าทั้งหมด
            off.xz += (position.xz - lc) * mix(0.45 * lT, -0.22, shK) * step(0.001, abs(la.x) + abs(la.y));
            off.y -= shK * max(position.y - uHip * 0.02, 0.0) * 0.25;
            { float nl = (1.0 - smoothstep(0.0, uHip * 0.08, position.y)) * (1.0 - shK) * step(0.001, abs(la.x) + abs(la.y));   // v330: เล็บมน ไม่แหลม ไม่ยื่นออกนอกอุ้งเท้า
              off.xz -= (position.xz - lc) * 0.55 * nl;
              off.y += max(uHip * 0.035 - position.y, 0.0) * 0.55 * nl; }
          }
        }
        if (uFlop > 0.0) { // v162: นอนหมอบ — ตัวแผ่กว้างออกด้านข้าง หลังแบนลงนิด ๆ (ไม่รวมหัว)
          float lowB = 1.0 - smoothstep(uHip * 0.45, uHip * 1.4, position.y);
          off.x += position.x * 0.2 * max(0.,uFlop-sqrt(max(0.,uChin))) * lowB * (1.0 - hw);
          off.y -= max(position.y - uHip * 0.5, 0.0) * 0.07 * max(0.,uFlop-sqrt(max(0.,uChin))) * (1.0 - hw);
        }
        // Raise the torso gradually from a fixed paw plane. Keep head proportions.
        off.y += uBodyDNA.z * smoothstep(.045*uH,.43*uH,position.y);
        #ifndef CCS_NOJAW
        // Rest-space face controls precede fur extrusion and jaw animation.
        if (position.z > .12 && position.y > .49 && (uChowShape.z != 0.0 || uChowEyes.x > 0.0 || uBodyDNA.y != 0.0)) {
          vec3 pt = position;
          float cheek = smoothstep(.06,.19,abs(pt.x))*smoothstep(.49,.74,pt.y)*(1.-smoothstep(.9,1.1,pt.y))*smoothstep(.12,.33,pt.z);
          float ear = smoothstep(.99,1.14,pt.y)*smoothstep(.062,.15,abs(pt.x))*smoothstep(.23,.45,pt.z);
          float muzzle = smoothstep(.505,.65,pt.z)*(1.-smoothstep(.88,.97,pt.y))*(1.-smoothstep(.092,.166,abs(pt.x)));
          off.xy += vec2(pt.x*uChowShape.x*cheek - sign(pt.x)*ear*(uChowShape.y+uBodyDNA.y)*.26, (uChowShape.y+uBodyDNA.y)*ear);
          float e9 = step(.001,uChowJowl.x)*(1.-step(.5,uChowFold)); off += muzzle*vec3(uChowShape.z*(pt.x-.004),uChowShape.z*mix(.6,.25,e9*(1.-smoothstep(.018,.078,abs(pt.x-.004))))*(pt.y-.85),mix(uChowShape.w,-.005,e9));  // E: short v395 profile, full v386 outer jowls.
          if (uChowJowl.x > 0.0) {   // v376: แก้มข้างปากโค้งมน (หน้า E) — ป่องสุดกลางแก้ม ลู่เข้าทั้งบนและล่าง
            float jx = pt.x-.004, ja = abs(jx), jy = (pt.y-uChowJowl.y)/uChowJowl.z;
            float jb = smoothstep(.045,.125,ja)*(1.-smoothstep(.165,.245,ja))*smoothstep(.455,.575,pt.z);
            off.x += sign(jx)*jb*(uChowJowl.x*exp(-jy*jy) - uChowJowl.w*(1.-exp(-jy*jy*.55))*(1.-smoothstep(.93,1.0,pt.y))*smoothstep(.60,.70,pt.y));
          }
          if (uChowEyes.x > 0.0) {
            vec3 ec = pt.x < 0. ? uEyeL : uEyeR;
            vec3 de = (pt-ec)/vec3(.055,.049,.065);
            float eye = exp(-dot(de,de));
            off.y += uChowEyes.x*eye*(smoothstep(-.013,.026,pt.y-ec.y)+.5*clamp(de.y*4.,-1.,1.));
            off.z += uChowEyes.y*eye;
          }
        }
        #endif
        #ifndef CCS_NOJAW
//<E0>
        
//<E1>
        if (uChowFold > 0. && position.z > .36 && position.y > .60) {
//<V0>
          cF9 = uChowFold*(1.-chowEyA(position, uEyeL, uEyeR))*(1.-chowMid(position, uNose3));
          #ifdef CCS_SOFT_TONGUE
          cF9 *= 1. - uTgLick;   // v394: ลิ้นตอนเลียไม่ถูกดัดตามแก้ม (เดิมโดนดันพองไปกับแก้มจนบิดเป็นสองท่อน)
          #endif
          vec3 pt = position, nz = pt-uNose3; float cr0; vec2 ex0; float h0 = chowFoldH(pt, uNose3, uEyeL, uEyeR, cr0, ex0); vec2 mS = uChowT.xy;
          float zf = smoothstep(uNose3.z-.31, uNose3.z-.19, pt.z), r8 = length(vec2(nz.x, nz.y+.066*mS.y)/(vec2(.195,.215)*mS)), mk = zf*(1.-smoothstep(.55,1.15,r8));
          off += cF9*h0*normalize(vec3(nz.x*1.6, (nz.y+.04)*1.2, max(.10, nz.z+.26)));
          off.x -= cF9*mk*.05*nz.x; off.y += cF9*mk*(.22+.55*(mS.y-1.))*min(0., nz.y+.01)*smoothstep(-.210,-.130,nz.y)*(1.-.95*smoothstep(.07*mS.x,.15*mS.x,abs(nz.x))); off.z -= cF9*(1.-smoothstep(.0,.3,uJaw))*(1.-aMouth)*.022*smoothstep(-.135,-.165,nz.y)*smoothstep(-.30,-.23,nz.y)*(1.-smoothstep(.13,.20,abs(nz.x)))*zf;
          { float a9 = abs(nz.x), yL = -.100-.015*smoothstep(.03,.09,a9), cm9 = smoothstep(yL, yL-.026, nz.y), sh9 = 1.-smoothstep(.0,.4,uJaw);
            float hg = smoothstep(-.025,-.100,nz.y)*(1.-cm9)*(.35+.65*smoothstep(.012,.060,a9))*(1.-smoothstep(.120*mS.x,.185*mS.x,a9))*zf*(1.-aMouth); off.y -= cF9*hg*(.012+.115*(mS.y-.78))*mix(1.45,1.,step(.01,uChowT.w)); off.z += cF9*hg*.016;   // v391: หน้า G ใช้ขอบล่างของแก้มแบบเดียวกับ H (คางซ่อนใต้แก้ม) แค่ห้อยสั้นกว่า
            off += cF9*sh9*cm9*zf*(1.-smoothstep(-.17,-.20,nz.y))*(1.-smoothstep(.10,.16,a9))*(1.-aMouth)*vec3(0.,.014,-.030);
             }
          float nk0 = 1.-smoothstep(.7,1.35,length((nz-vec3(0.,.012,0.))/vec3(.052,.050,.075))); off += uChowFold*(1.-smoothstep(.9,1.6,length((nz-vec3(0.,.012,0.))/vec3(.060,.055,.080))))*.34*vec3(nz.x, nz.y-.010, 0.);   // v395: หน้า G จมูกใหญ่กว้างขึ้นแบบรูปจริง (เดิมย่อเล็กลง 16%)
          { float cw = (1.-smoothstep(-.058,-.018,nz.y))*smoothstep(-.24,-.19,nz.y)*(1.-smoothstep(.045,.125,abs(nz.x)))*smoothstep(uNose3.z-.13,uNose3.z-.07,pt.z)*(1.-smoothstep(.0,.5,uJaw)); float lip9 = aLip;
            #ifdef CCS_WHISK
            lip9 = 1.;
            #endif
            vLip9 = lip9; /* v395: เดิมบีบริมฝีปากล่างของ G เข้าหาเส้นกลาง 84% ผิวเลยย่นเป็นยอดแหลมกับรอยพับใต้ซุ้มแก้ม (เห็นเป็นเสี้ยวสีอ่อนกับแถบเทา) เลิกบีบ ริมปากล่างจึงเป็นโค้งเรียบ */ off.y += cF9*cw*.010*(1.-smoothstep(.0,.05,abs(nz.x)));
            off += cF9*(1.-lip9)*(1.-smoothstep(.10,.45,uJaw))*smoothstep(-.185,-.115,nz.y)*(1.-smoothstep(-.105,-.070,nz.y))*(1.-smoothstep(.090,.170,abs(nz.x)))*smoothstep(-.24,-.12,nz.z)*vec3(0.,.016,-.075);   /* v395: ขอบการพับนุ่มขึ้น ไม่เป็นขั้นบันได */   // v391: ริมฝีปากล่างของ G H I J หุบเข้าไปใต้แก้มย้อย ไม่แลบเป็นปื้น
            // v391: แก้มย้อยซ้ายขวาแนบชิดกันตั้งแต่ใต้จมูก เหลือรอยแยกเล็ก ๆ รูปตัววายคว่ำตรงขอบล่าง (เดิมโมเดลผ่ากลางเป็นช่องสามเหลี่ยมยาวถึงจมูก บีบเข้าหากันได้แค่บางส่วน)
            float ty9 = max(0., -.034-nz.y), a8 = abs(nz.x), xe9 = ty9*mix(1.15,.40+10.0*ty9,smoothstep(.022,.056,ty9)), bt9 = smoothstep(-.092, -.108, nz.y), g9 = min(xe9, -.0022+.0125*bt9*bt9 + mix(.062,.028,smoothstep(.04,.72,uJaw)*step(uBite.z,.001))*pow(smoothstep(.030,.085,ty9),.75)), c9 = lip9*uChowFold*step(1e-5, ty9)*(1.-smoothstep(.150,.151,a8))*smoothstep(-.24,-.16,nz.z)*1., d8 = max(0., a8-xe9);
            off.x = mix(off.x, sign(nz.x)*(g9+d8*(.150-g9)/max(.02,.150-xe9))-nz.x+off.x*smoothstep(.0,.075,d8), c9); }
          // v394: มองด้านข้าง จมูก ปากบน และคาง ต่อกันเป็นโค้งเดียวเท่า ๆ กัน (เดิมแก้มย้อยยื่นเลยจมูก ~4 ซม. หน้าเลยหักเป็นมุมใต้จมูก)
          //        ผิวส่วนที่ยื่นเลยทรงรีหน้าปากกระบอก ถูกดันกลับมาแนบทรงรีแบบนุ่ม ๆ · จมูกอยู่หน้าสุด
          { vec3 pf = nz + off; float zl9 = chowMuzZ(pf), dz9 = pf.z - zl9, sm9 = .5*(dz9 + sqrt(dz9*dz9 + .000144)) - .006;
            float rg9 = (1.-aMouth)*smoothstep(-.30,-.20,nz.z)*(1.-smoothstep(.04,.08,nz.y))*smoothstep(-.34,-.26,nz.y);
            off.z -= uChowFold*rg9*max(0., sm9);
          }
          // v395: หน้า G หุบปาก ขอบล่างของริมฝีปากบนเป็นสองพูโค้งซ้ายขวา ตรงกลางใต้จมูกและมุมปากยกขึ้น ขอบหยักนิด ๆ ไม่เท่ากันแบบเชาเชาจริง (เดิมขอบล่างเป็นเส้นตรงแบนเหมือนกล่อง)
          //        ยกขึ้นอย่างเดียว ไม่ดึงลง ปากจึงไม่ยาวขึ้น ความอูมเท่าเดิม · ใช้ตำแหน่งหลังแก้มสองข้างถูกบีบเข้าหากันแล้ว (nz.x + off.x) เพราะผิวที่เห็นตรงกลางมาจากแก้มที่ถูกบีบเข้ามา
      /* v395: หน้า G ตามรูปเชาเชาจริงของพี่ปั๊ม — ขอบปากบนเป็นซุ้มโค้งสูงใต้จมูกแล้วโค้งลงสองข้าง มุมปากห้อยลงนิด ๆ (เหนียง) แก้มอูมโค้งออกด้านข้างที่ระดับปาก
         ยกเฉพาะผิวริมฝีปากบน (aLip) ขนคางและขนอกไม่ถูกยกตาม จึงไม่เป็นริ้วยืดใต้ปาก */
          { float a7 = abs(nz.x + off.x), cl7 = cF9*(1.-smoothstep(.0,.30,uJaw))*smoothstep(uNose3.z-.46,uNose3.z-.34,pt.z)*aLip, bd7 = smoothstep(-.08,-.16,nz.y)*(1.-smoothstep(-.29,-.36,nz.y)), lf7 = .20*exp(-pow(a7/.070,2.)) + .06*exp(-pow(a7/.020,2.)) - .05*smoothstep(.100,.170,a7)*(1.-smoothstep(.22,.28,a7)) + .006*sin(a7*70.+1.3)*smoothstep(.05,.08,a7)*(1.-smoothstep(.11,.14,a7)); off.y += cl7*bd7*lf7; off.z -= cl7*bd7*.30*lf7;
            off *= 1. - step(.001,uBite.z)*(1.-aLip)*smoothstep(-.06,-.10,nz.y)*(1.-smoothstep(.16,.22,abs(nz.x)));   /* v395: ตอนคาบของ คางลดลง การดัดทรงแก้มของ G ไปดัดริมปากล่างด้วยจนพับเป็นปีกใต้กระดูก ตอนคาบจึงไม่ดัดริมปากล่าง (กระดูกที่คาบใช้การดัดเดียวกัน จึงอยู่บนริมปากล่างพอดี) */ off.x += cF9*zf*(1.-aMouth)*sign(nz.x)*.022*exp(-pow((nz.y+.11)/.055,2.))*smoothstep(.04,.10,abs(nz.x))*(1.-smoothstep(.17,.22,abs(nz.x)));
          }
//<V1>
        }
        #endif
        // Expression and bite animation still drive the lips after this local adjustment.
        if (uLip396>.5 && uChow>.5) {
          vec3 lm=position-uNose3;
          float weight=smoothstep(-.22,-.07,lm.z)*(1.-smoothstep(.12,.205,abs(lm.x)))
            *smoothstep(.015,.075,-lm.y)*(1.-smoothstep(.155,.215,-lm.y));
          float scale396=(uLip396<1.5 ? .14 : -.13)*weight;
          off.x+=lm.x*scale396;
          off.y+=(lm.y+.065)*scale396*.7;
        }
        transformed += off * uChow;
        // Move only the nose and blend into the muzzle before head rotation.
        vec3 nd344=position-uNose3;
        vec3 noseLocal344=nd344/vec3(.103*uL,.093*uH,.112*uL);
        float inhale344=uNasal344*uChow*(1.-smoothstep(.20,1.,dot(noseLocal344,noseLocal344)));
        // Limit the forward stretch on quiet breaths, preserve active sniff pulses.
        float nasalReach346=mix(.0065,.009,smoothstep(.88,1.48,uNasal344));
        transformed+=inhale344*vec3(.054*nd344.x,.010*uH,nasalReach346*uL);
        // Shared rounded G profile. The five leather outlines stay independent.
        if(uChowFold>.5 && uChow>.5 && aMouth<.5 && uBite.z<.001){
          vec3 p397=(transformed-uNose3)*1.15/uH;
          float w397=smoothstep(-.092,-.022,p397.z)*(1.-smoothstep(.068,.142,abs(p397.x)))
             *smoothstep(-.116,-.048,p397.y)*(1.-smoothstep(.052,.108,p397.y));
          float arc397=.028-.113*(1.-sqrt(max(.01,1.-pow(abs(p397.y+.042)/.177,2.)-pow(abs(p397.x)/.239,2.))));
          transformed.z+=w397*(arc397-p397.z+.003*uNasal344)*uH/1.15;
        }
        #ifndef CCS_WHISK
        if (uPat > 0.5) transformed += normalize(normal) * (0.014 * uH) * ccsWearM(position, 0.02);   // v188: เสื้อหนาคลุมทับขน (ไม่แปะติดผิวเหมือนทาสี)   // v145: ฟูถึงฝ่าเท้า (เดิมขอบล่างไม่ฟู → เห็นเป็นขอบสีส้มสว่างใต้เท้า)
        if (uPat > 0.5) {   // v325: ทุกชุด   // v323: ชุดใหม่ผ้าพลิ้ว — ชายผ้าโบกเข้าออกตามจังหวะก้าว กระเพื่อมขึ้นลง ลู่ไปหลังตามความเร็ว และไหวเบา ๆ ตอนยืน (เฉพาะช่วงใกล้ชายเสื้อ)
          float v3W = ccsWearM(position, 0.02);
          if (v3W > 0.001) {
            float v3L = ccsClothK(uPat) * (uPat > 19.5 && uPat < 20.5 ? 0.78 : 1.0);
            float v3Lo = (1.0 - smoothstep(uHip * 0.72, uHip * 1.35, position.y)) * v3W * v3L;
            float v3K = min(uAmp * 2.2, 1.0), v3Z = position.z / uL;
            float v3S = sin(uPhase * 2.0 - v3Z * 9.0) * v3K + 0.3 * sin(uFurT * 1.4 + v3Z * 7.0 + position.x * 18.0) * (1.0 - 0.6 * v3K);
            transformed += normalize(normal) * (0.005 * uH) * v3Lo * v3S;
            transformed.y += (0.004 * uH) * v3Lo * abs(sin(uPhase * 2.0 + 0.6)) * v3K;
            transformed -= uFurVel * (0.012 * uH) * v3Lo;
          }
        }
        #endif
        #ifdef FUR_SHELL
        vec3 nn = normalize(ccsN0);
        float fd = distance(position.yz, vec2(uNoseY, uNoseZ));
        float face = mix(1.0, mix(0.1, 1.0, smoothstep(0.06 * uL, 0.24 * uL, fd)), step(hc.z - 0.02 * uL, position.z));   // v149: หน้าขนฟูขึ้น (เว้นแค่ตา/จมูก)   // v143: หน้ามีขนฟู (สั้นลงใกล้ตา/จมูก ปลายจมูกไม่มี)
        float fm = min(1.15 + 0.3 * hw * top * (1.0 - front), 0.8 + 0.2 * legM + 0.2 * mane + 0.55 * hw * top * (1.0 - front)) * face;   // v198: กระหม่อมขนฟูขึ้นอีกนิด หัวกลมขึ้น   // v158: ความยาวขนเท่า ๆ กันทั้งตัว (ไม่ยาวพิเศษจนลอย)   // v149: ขาขนแน่นยาวเกือบเท่าตัว   // v144: ขนบนหัวยาวขึ้น
        fm *= 1.0 - 0.45 * aEar;
        fm *= 1.0 - 0.5 * vCav;
        #ifndef CCS_TAIL
        // Match lower foreleg volume across poses using bind coordinates.
        float coat345=uChow*smoothstep(.015,.123,position.z)
          *smoothstep(.061,.132,position.y)*(1.-smoothstep(.25,.41,position.y));
        fm+=coat345*(.32+.35*uSeat345);
        #endif
        fm *= 1.0 - (uShoe3D > 1.5 ? step(uZMid, position.z) : uShoe3D) * (1.0 - smoothstep(uHip * (uShoe3D > 1.5 ? uGlvC : uShoC), uHip * (uShoe3D > 1.5 ? uGlvD : uShoD), position.y));   // v327: นวม (=2) ขนสั้นลงถึงเหนือข้อมือนวม   // v191: ไม่มีขนทะลุรองเท้า
        if (uHatCut.w < 1.5 && uHatHole > 1.5) {   // v191: ขนใกล้ขอบหมวกค่อย ๆ สั้นลง (ไม่แทงทะลุปีกหมวกเป็นจุด ๆ)
          vec3 hv = position - uHatC; float hl = length(hv);
          if (hl < 0.36 * uH) { vec3 hd = hv / max(hl, 1e-4); float sf = (atan(hd.z, hd.x) + 3.14159265) / 6.2831853 * 16.0; int s0 = int(floor(sf)) - (int(floor(sf)) / 16) * 16, s1 = s0 + 1 - ((s0 + 1) / 16) * 16;
            float th = mix(uHatSec[s0], uHatSec[s1], fract(sf)); fm *= 1.0 - 0.92 * smoothstep(th - 0.45, th - 0.05, hd.y); }
        }   // v172: ขนในร่องรอยพับสั้นลง (เห็นร่องชัด)   // v157: หูมีขนปกคลุม (เหมือนเชาเชาจริง หูจมในขน)
        { // v150: ไม่มีขนชั้นนอกเฉพาะ ตา(+คิ้วบางลง) จมูก ริมฝีปาก — แทนการตัดตามสีเข้ม (ที่เคยกินขนบนกระหม่อมจนแหว่ง)
          vec3 e1 = (position - uEyeL) / vec3(0.8, 0.6, 1.0), e2 = (position - uEyeR) / vec3(0.8, 0.6, 1.0);   // v160: เว้นขนเฉพาะช่องตา (แบน) คิ้วที่ลงมาใกล้ตายังมีขน ไม่เป็นผิวเงาวาว
          float eyeM = 1.0 - smoothstep(0.03 * uH, 0.042 * uH, min(length(e1), length(e2)));   // v198: ขอบเขตเว้นขนรอบตาคมขึ้น (ไม่มีขนสั้นเป็นจุดประบนคิ้ว)
          vec3 mq = position - uNose3;
          float noseM = 1.0 - smoothstep(0.06 * uH, 0.09 * uH, length(mq * vec3(1.0, 1.0, 0.8)));
          float lipM = (1.0 - smoothstep(0.06 * uL, 0.1 * uL, abs(mq.x))) * (1.0 - smoothstep(-0.03 * uH, 0.0, mq.y)) * smoothstep(-0.13 * uH, -0.1 * uH, mq.y) * smoothstep(-0.1 * uL, -0.06 * uL, mq.z);   // v151: เฉพาะริมฝีปาก (คาง/ใต้ปากมีขนปิดเหมือนเดิม ไม่เลอะดำ)
          fm *= 1.0 + uBodyDNA.x * (1.0-front*hw);
          // Keep short guard hairs on the moving chin even while panting.
          lipM *= 1.0 - .78*uChinF*(1.0-aMouth)*(1.0-smoothstep(-.125*uH,-.099*uH,mq.y));
          fm *= (1.0 - eyeM) * (1.0 - noseM) * (1.0 - lipM * uChow * (1.0 - 0.9 * uChinF * max(1.0 - smoothstep(0.06, 0.25, uJaw), smoothstep(-.35, -.05, normal.y) * (1.0 - smoothstep(.28, .52, normal.y)) * (1.0 - aMouth)) * (1.0 - smoothstep(-0.05 * uH, -0.03 * uH, mq.y))));   // v208: ปากปิด → ขอบแก้มย้อย+ริมปากล่างมีขนคลุม กลืนกับขนคาง (ไม่เป็นขอบแข็ง)   // v206: หุบปากท่าปกติ → ริมปากล่างมีขนคลุม
          fm = max(fm, uChowFold * (1.0 - smoothstep(0.0, 0.25, uJaw)) * (1.0 - aMouth) * smoothstep(-0.128, -0.152, mq.y) * smoothstep(-0.34, -0.28, mq.y) * (1.0 - smoothstep(0.17, 0.23, abs(mq.x))));   // v385: หน้า G ปิดปาก → ขนคางฟูปิดริมปากล่าง
//<S0>
          if (uChowW.x > 0.) { float cy9 = smoothstep(.56,.72,position.y)*(1.-smoothstep(1.02,1.12,position.y)), cx9 = smoothstep(.135,.215,abs(position.x)); fm *= 1. + uChowW.x*(cy9*cx9 + .55*step(.001,uChowW.y)*smoothstep(1.06,1.13,position.y)*(1.-aEar))*smoothstep(.16,.36,position.z)*(1.-smoothstep(.50,.60,position.z)); }
          
//<S1>
          if (uGlass > 0.5) {   // v205: ใส่แว่น → ขนรอบเลนส์ทั้งสองข้าง (กว้างกว่าตา) สั้นลงมาก แว่นไม่จมในขนตอนหันหน้า/เงย/เอียง
            vec3 g1 = (position - uEyeL) / vec3(1.0, 0.8, 1.6), g2 = (position - uEyeR) / vec3(1.0, 0.8, 1.6);
            fm *= mix(0.12, 1.0, smoothstep(0.075 * uH, 0.115 * uH, min(length(g1), length(g2))));
          }
        }
        #ifdef CCS_TAIL
        fm *= 1.9 * (1.0 + 0.9 * smoothstep(0.55, 0.95, aT));   // หางพวงฟู · v161: ปลายหางขนฟูยาวเป็นพู่
        #endif   // v145: หู (หาจากรูปทรงตอนโหลด แล้วเกลี่ยให้เนียน) ไม่มีขนชั้นนอก → ไม่มีขนแหลมเป็นกระจุก/เส้นโด่ ๆ
        { // v163: ขนหลังช่วงล่าง (ก้น/สะโพก/กางเกงขน) และหาง: ยาวฟูปลายเรียวแบบ farm-v143
          float rearM = (1.0 - smoothstep(uZB + 0.1 * uL, uZMid, position.z)) * smoothstep(uHip * 0.3, uHip * 0.65, position.y);
          float tw3 = (1.0 - smoothstep(uTailZ - 0.08, uTailZ, position.z)) * smoothstep(uTailY, uTailY1, position.y);
          rearM = max(rearM, tw3) * uChow;
          #ifdef CCS_TAIL
          rearM = 1.0;   // v164: หางแยกชิ้น = หางเดิมแบบ v143 ขนยาวฟูปลายเรียว
          #endif
          fm = mix(fm, (0.25 + 0.75 * legM + 0.5 * mane) * (0.05 / 0.03), rearM);
          vRear = rearM;
          #ifdef CCS_TAIL
          fm *= 2.15 * (1.0 + 0.15 * smoothstep(0.35, 1.0, aT));   // v180: ขนหางยาวเท่า ๆ กันทั้งพวง เต็มฟู (ไม่แหลมเฉพาะปลาย)   // v165: หางพวงขนยาวฟูเป็นเส้นแหลม ๆ (ยาวขึ้นไปทางปลาย)
          #endif
        }
        // Taper neighbouring hairs at their roots so they cannot cross the sole.
        fm *= mix(1.,smoothstep(.095,.195,position.y/uHip),uChow);
        { vec3 q6 = position-uNose3; fm *= 1.-.75*step(.5,uChowFold)*step(uBite.z,.001)*uChow*(1.-aLip)*smoothstep(-.20,-.15,q6.y)*(1.-smoothstep(-.08,-.05,q6.y))*(1.-smoothstep(.12,.19,abs(q6.x)))*smoothstep(-.30,-.22,q6.z); }   /* v395: หน้า G ขนริมปากล่างใต้ซุ้มสั้น ไม่เป็นริ้วซ้อนตอนมองจากล่าง */
        { float e8 = step(.001,uChowJowl.x)*(1.-step(.5,uChowFold))*uChow, r8=(position.y-uNoseY)/uH*1.15, x8=abs(position.x-uHX)/uL, z8=(position.z-uNoseZ)/uL;   /* v395: หน้า E ผิวใต้กระพุ้งปากที่หันลงอยู่ในเงา ชั้นขนของมันยื่นลงมาทับคางเป็นจุดดำ จึงไม่ปลูกขนบนผิวส่วนนี้ */
          fm *= 1.-e8*smoothstep(-.10,-.40,normal.y)*smoothstep(-.28,-.24,r8)*(1.-smoothstep(.02,.08,r8))*(1.-smoothstep(.18,.26,x8))*smoothstep(-.50,-.42,z8); }
        vFm = fm;
        if (uRestMix>0. && uNap344==3.) {   // v376: นอนตะแคง ขนหลังข้อเท้าหนาขึ้น เติมช่องเว้าให้เต็ม
          float zf376 = position.z>-.08 ? (position.x>0.?.308:.268) : (position.x>0.?-.399:-.456);
          fm = max(fm, .62*uRestMix*smoothstep(.10,-.35,normal.z)*smoothstep(.05,-.02,position.z-zf376)*smoothstep(.035,.085,position.y)*(1.-smoothstep(.22,.32,position.y)));
          vFill376 = uRestMix*smoothstep(-.10,-.50,normal.y)*(1.-smoothstep(.06,.11,position.y))*(position.z>-.08?smoothstep(-.085,-.125,position.z-zf376):smoothstep(-.015,-.060,position.z-zf376));   // ส้นเท้ามีขนสั้น กลืนกับขนที่เติม
          fm = max(fm, .45*vFill376); vFm = fm;
        }
        float fl = uShellK * uFurLen * uH * fm; ccsFl376 = fl;
        transformed += nn * fl;
        // ขนไหวเบา ๆ: ปลายขนลู่ตามการวิ่ง + เด้งตามจังหวะก้าว + ลมโชย (ขยับน้อย ๆ ไม่ให้ขนหลุดจากตัว)
        float fw = uShellK * uShellK * uFurLen * uH * fm;
        transformed -= uFurVel * fw * 0.35;
        transformed.y -= fw * (0.1 + 0.15 * abs(sin(uPhase * 2.0)) * min(uAmp * 3.0, 1.0));
        transformed.x += fw * 0.08 * sin(uFurT * 1.7 + position.z * 9.0 + position.y * 7.0);
        #endif
      }
      if (aEar > 0.01 && uEarC0.y > -5.0 && uChow > 0.5) {   // v188: กระดิกหูแบบเชาเชา — หมุนรอบโคนหู (ลู่ไปหลัง/ตั้งชี้หน้า + สะบัดออกข้าง)
        bool lf = position.x < uHX;
        vec3 ec = lf ? uEarC0 : uEarC1;
        vec2 ea = (lf ? uEarA.xy : uEarA.zw)+vec2(1.,.48)*(uPair345+(lf?uDoze344.x:uDoze344.y));
        vec3 hc2 = vec3(uHX, uNeck.y + 0.19 * uH, uNeck.z + 0.07 * uL);
        vec3 piv = ec + (hc2 - ec) * 0.32;
        vec3 q = position - piv;
        float a1 = ea.x, a2 = ea.y * (lf ? 1.0 : -1.0);
        vec3 r = vec3(q.x, q.y * cos(a1) + q.z * sin(a1), -q.y * sin(a1) + q.z * cos(a1));
        r = vec3(r.x * cos(a2) - r.y * sin(a2), r.x * sin(a2) + r.y * cos(a2), r.z);
        transformed += (r - q) * 1.2 * smoothstep(0.04, 0.55, aEar);
      }
      if (uChow > 0.5 && aMouth < 0.5 && uEyeL.y > -5.0) {   // v201: ก้อนนูนขอบคมบนสันคิ้วของโมเดล (รับแสงสว่างเป็นจุดประใต้ขน) → normal โค้งเรียบเฉพาะตรงก้อนนั้น
        float wB = 0.0;
        for (int e = 0; e < 2; e++) {
          vec3 ey = e == 0 ? uEyeL : uEyeR;
          vec3 bq = (position - (ey + vec3(0.006 * uH * sign(ey.x - uHX), 0.036 * uH, 0.0))) / vec3(0.064 * uH, 0.03 * uH, 0.08 * uH);
          wB = max(wB, exp(-dot(bq, bq) * 1.6) * smoothstep(ey.y + 0.009 * uH, ey.y + 0.019 * uH, position.y));
        }
        if (wB > 0.01) {
          vec3 hcB = vec3(uHX, uNeck.y + 0.19 * uH, uNeck.z + 0.07 * uL);
          vec3 nb = dot(ccsNO, ccsNO) > 0.5 ? ccsNO : objectNormal;
          ccsNO = normalize(mix(nb, normalize(normalize(position - hcB) + vec3(0.0, -0.15, 0.0)), wB));
          #ifndef FLAT_SHADED
          vNormal = normalize(normalMatrix * ccsNO);
          #endif
        }
      }
      if (uChow > 0.5 && aMouth < 0.5) {   // v198: แผงขนใต้คาง/อก — ขนฟูรับแสงนุ่ม ๆ ทั้งก้อน (ไม่มีแถบมืดเป็นชั้นซ้อนใต้คางตอนก้มหัว)
        float wr = smoothstep(uNeck.z - 0.06 * uL, uNeck.z + 0.06 * uL, position.z)
          * (1.0 - smoothstep(uNoseY - 0.16 * uH, uNoseY - 0.1 * uH, position.y)) * smoothstep(uNoseY - 0.62 * uH, uNoseY - 0.45 * uH, position.y)
          * (1.0 - smoothstep(0.2 * uH, 0.34 * uH, abs(position.x - uHX)));
//<N0>
           // แก้มรอบปากกระบอกเล็กเรียบ ไม่เห็นรอยพับปากเดิม
//<N1>
        if (wr > 0.0) {
          vec3 nb = dot(ccsNO, ccsNO) > 0.5 ? ccsNO : objectNormal;
          vec3 nf = normalize(vec3(nb.x * 0.8, max(nb.y, 0.2), max(nb.z, 0.75)));
          ccsNO = normalize(mix(nb, nf, wr));
          #ifndef FLAT_SHADED
          vNormal = normalize(normalMatrix * ccsNO);
          #endif
        }
      }
      { // ขากรรไกรล่าง: หุบ/อ้า
        float bigJ = smoothstep(.58, 1.68, uJaw) * uChow;   // v193: หาวกว้าง — แยกริมฝีปากบนไว้กับหัวแบบคม · ชิ้นในปากหมุนไปกับคางทั้งชิ้น · แถบที่ยืดระหว่างริมฝีปากเป็นผนังปากสีเข้ม
        float ySp = mix(.083,.112,bigJ), yW = mix(.032,.024,bigJ);
        float zM = smoothstep(uNoseZ - 0.22 * uL, uNoseZ - 0.1 * uL, position.z), yM = 1.0 - smoothstep(uNoseY - ySp * uH, uNoseY - (ySp - yW) * uH, position.y);
        float jw = zM * yM * smoothstep(uNoseY - 0.3 * uH, uNoseY - 0.18 * uH, position.y);
        jw *= uChow;
        #ifdef CCS_CARRY
        jw = uChow;   // v196: ของที่คาบ — ติดไปกับขากรรไกรล่างทั้งชิ้น (คาบจริง ไม่บิดงอ)
        #endif
        // The old inner mouth stays behind the new tongue, never stretched across the opening.
        jw = mix(jw, .68, aMouth * uChow);
        #ifdef CCS_SOFT_TONGUE
          jw = (mix(.81,.72,uChowFold) - .29*smoothstep(1.0,1.65,uJaw)) * uChow;
          jw *= 1.0 - uTgLick*smoothstep(.14,.34,aTg.y);   // v394: เลียจมูก — ช่วงลิ้นที่พ้นปากอยู่กับหัว (ปลายลิ้นแตะจมูกพอดี) ไม่หมุนตามคางลงไปจมในริมฝีปากบน
        #endif
        #ifdef CCS_NOJAW
        jw = 0.0;   // v376: ฮู้ดทรงคงตัว ติดกับหัว ไม่บิดตามขากรรไกร
        #endif
        #ifdef CCS_WHISK
        jw = 0.0;   // v377: หนวดติดริมฝีปากบน ไม่ขยับตามคาง
        #endif
        #ifndef CCS_CARRY
        if (uBite.z > .001 || uChowFold > .5) jw = aMouth > .5 ? 1.0 - aLip : jw * (1.0 - aLip);   // v351: คาบของ — ริมฝีปากบนอยู่กับหัว อ้าแต่คางล่าง
        #endif
        #ifndef CCS_CARRY
        if (uChow > 0.5) {   // v202: ปากหุบสนิท — ริมฝีปากล่าง (แถบม่วงดำใต้ริมฝีปากบน) หดเข้าไปหลังขนคาง
          vec3 mqV = position - uNose3;
          float lb = (1.0 - smoothstep(0.05 * uL, 0.085 * uL, abs(mqV.x))) * (1.0-smoothstep(-0.13*uH,-0.105*uH,mqV.y)) * smoothstep(-0.26 * uH, -0.2 * uH, mqV.y) * smoothstep(-0.26 * uL, -0.18 * uL, mqV.z);
          float clV = (1.0 - smoothstep(0.04, 0.3, uJaw)) * lb;
          #ifdef CCS_ACC
          clV = 0.0;   // v376: หมวก/ของแต่งตัวที่คลุมคางไม่หดตามริมฝีปาก (ขอบฮู้ดเคยหักเป็นมุม)
          #endif
          transformed += vec3(0.0, 0.03 * uH, -0.075 * uL) * clV * (1.0 + 0.6 * uMuz);
          float cf = 0.0 * uChinF;   // v210: เลิกปรับรูปทรงปากปิด (กลับเป็นรูปทรงหน้า v205) — แก้แค่สีริมปากล่างเป็นขน
          if (cf > 0.001) {   // v206: ท่าปกติปากปิดสนิท — ริมปากล่างหดเข้าใต้แก้มย้อย · แก้มย้อยห้อยลงคลุมโค้งมน · คางยกขึ้นมาชน (ขอบโค้งธรรมชาติ ไม่เป็นเส้นตรง)
            float lbW = (1.0 - smoothstep(0.07 * uL, 0.12 * uL, abs(mqV.x))) * smoothstep(-0.08 * uH, -0.1 * uH, mqV.y) * smoothstep(-0.24 * uH, -0.17 * uH, mqV.y) * smoothstep(-0.26 * uL, -0.2 * uL, mqV.z);
            float cxk = smoothstep(0.015 * uL, 0.06 * uL, abs(mqV.x));
            transformed += vec3(0.0, 0.04 * uH + 0.012 * uH * (1.0 - cxk), -0.09 * uL * cxk - 0.01 * uL) * lbW * cf;   // กลางไม่หดหลัง → อุดร่องระหว่างแก้มย้อยสองข้าง (ระบายสีขน)
            float ax = abs(mqV.x) / (0.15 * uL);
            float jl = (1.0 - smoothstep(0.75, 1.0, ax)) * smoothstep(-0.02 * uH, -0.05 * uH, mqV.y) * (1.0 - smoothstep(-0.085 * uH, -0.1 * uH, mqV.y)) * smoothstep(-0.2 * uL, -0.12 * uL, mqV.z) * (1.0 - lbW);
            transformed += vec3(0.0, -0.046 * uH * (1.0 - 0.8 * ax * ax) - 0.022 * uH * (1.0 - smoothstep(0.0, 0.4, ax)), 0.01 * uL) * jl * cf;   // v209: ขอบล่างโค้งรูปตัว U (กลางต่ำ ข้างค่อย ๆ โค้งขึ้น)   // กลางร่องปากปิดเต็ม
            float lo = smoothstep(-0.05 * uH, -0.085 * uH, mqV.y);   // v208: ปลายล่างแก้มย้อยสองข้างหุบเข้าหากัน → ไม่มีร่องตัววี
            transformed.x -= mqV.x * 0.65 * jl * cf * lo * (1.0 - smoothstep(0.2, 0.7, ax));
            {   // v209: ผิวด้านในแก้มย้อยตรงร่องกลาง → normal หันออกหน้า รับแสงเหมือนขนรอบ ๆ (ไม่เป็นร่องเงาดำ)
              float gw = cf * (1.0 - smoothstep(0.025 * uL, 0.08 * uL, abs(mqV.x))) * smoothstep(-0.03 * uH, -0.06 * uH, mqV.y) * (1.0 - smoothstep(-0.16 * uH, -0.2 * uH, mqV.y)) * smoothstep(-0.2 * uL, -0.12 * uL, mqV.z);
              if (gw > 0.001) {
                vec3 nb = dot(ccsNO, ccsNO) > 0.5 ? ccsNO : objectNormal;
                ccsNO = normalize(mix(nb, normalize(vec3(sign(mqV.x) * 0.25, -0.1, 1.0)), gw));
                #ifndef FLAT_SHADED
                vNormal = normalize(normalMatrix * ccsNO);
                #endif
              }
            }   // แก้มย้อยห้อยลง (กลางลงมากกว่า → ขอบล่างโค้ง)
            float ch = (1.0 - smoothstep(0.12 * uL, 0.2 * uL, abs(mqV.x))) * smoothstep(-0.27 * uH, -0.2 * uH, mqV.y) * (1.0 - smoothstep(-0.15 * uH, -0.125 * uH, mqV.y)) * smoothstep(-0.28 * uL, -0.2 * uL, mqV.z) * (1.0 - lbW);
            transformed += vec3(0.0, 0.036 * uH * (1.0 - 0.35 * smoothstep(0.03 * uL, 0.14 * uL, abs(mqV.x))), 0.02 * uL) * ch * cf;   // v209: คางยกต่ำกว่าขอบแก้มย้อย → เห็นขอบโค้งของแก้มย้อย   // คางยกขึ้นมาชนแก้มย้อย
          }
          if (uMuz > 0.001) {   // v205: ท่าปกติหุบปาก → โครงจมูก/ปาก/แก้มย้อยใหญ่ขึ้น (หน้าไม่เล็กแหลม) · อ้าปาก/ท่าอื่น = เดิม
            vec3 mC = uNose3 + vec3(0.0, -0.1 * uH, -0.13 * uL);
            vec3 mr = (position - mC) / vec3(0.24 * uL, 0.17 * uH, 0.2 * uL);
            float mw = (1.0 - lb) * (1.0 - smoothstep(0.5, 1.0, length(mr))) * smoothstep(-0.09 * uL, 0.0, position.z - mC.z) * (1.0 - smoothstep(0.04, 0.25, uJaw)) * uMuz;
            transformed = mC + (transformed - mC) * (1.0 + 0.24 * mw) + vec3(0.0, -0.012 * uH, 0.016 * uL) * mw;
          }
        }
        #endif
        if (aMouth > 0.5 && uChow > 0.5) {   // v193: ปากหุบ → ลิ้น/เหงือกเดิมของโมเดลหดเข้าไปในปาก ไม่โผล่ม่วงที่ริมฝีปาก
          float ins = max((1.0 - smoothstep(0.15, 0.55, uJaw)) * uMouthIn, uChinF * (1.0 - smoothstep(0.04, 0.25, uJaw)));   // v206: ท่าปกติปากปิด → ลิ้น/เหงือกเก็บเข้าปากหมด
          vec3 mc = vec3(uHX, uNoseY - 0.13 * uH, uNoseZ - 0.22 * uL);
          transformed = mix(transformed, mc, ins);
          transformed.z -= .048*uL*smoothstep(.23,1.05,uJaw);
        }
        float sideX = smoothstep(0.06 * uH, 0.14 * uH, abs(position.x - uHX));
        if(uChowFold>.5 && uBite.z<.001) {
          // The lip corners travel less than the centre of the mandible.
          float edgeG=smoothstep(.052,.155,abs(position.x-uNose3.x));
          jw *= 1.-.34*edgeG*smoothstep(.30,.80,uJaw)*(1.-smoothstep(1.1,1.65,uJaw));
        }   // มุมปากอ้าน้อยกว่ากลางปาก (ไม่ฉีกแก้มเป็นปีกดำ)
        vJawS = clamp(yM * (1.0 - yM) * 4.0, 0.0, 1.0) * smoothstep(0.5, 0.9, zM) * bigJ * (1.0 - aMouth) * (1.0 - sideX);
        if (jw > 0.0) {
          float hinge = min(uJaw,1.95);
          float a = hinge * .285 * jw * (1.0 - .68 * sideX * smoothstep(.18,1.35,uJaw));
          vec3 piv = vec3(transformed.x, uNoseY - 0.06 * uH, uNoseZ - 0.24 * uL);
          vec3 q = transformed - piv; float ca = cos(a), sa = sin(a);
          transformed = piv + vec3(q.x, q.y * ca - q.z * sa, q.y * sa + q.z * ca);
          vec3 nb = dot(ccsNO, ccsNO) > 0.5 ? ccsNO : objectNormal;   // v194: แสงเงาหมุนตามขากรรไกร (ไม่มีเงาดำเป็นริ้วที่ปากตอนอ้า/หุบ)
          ccsNO = normalize(vec3(nb.x, nb.y * ca - nb.z * sa, nb.y * sa + nb.z * ca));
          #ifndef FLAT_SHADED
          vNormal = normalize(normalMatrix * ccsNO);
          #endif
        }
        #ifndef CCS_CARRY
        vMd = vec3(transformed.xy - uNose3.xy, aLip);
        // Face E is the only non-fold jowl profile. Preserve its v386 lip and carry deformation.
        if (uChowJowl.x > .001 && uChowFold < .5) {
        if (uBite.z > .001 && uChow > .5) {   // v351: คาบของจริง — แก้มย้อย/ริมฝีปากบนวางทับผิวบนของชิ้นที่คาบ
          float up = aLip * (1.0 - smoothstep(uNoseY - .06*uH, uNoseY - .015*uH, position.y)) * smoothstep(uNoseZ - .26*uL, uNoseZ - .17*uL, position.z);
          float ix = 1.0 - smoothstep(uBite.z, uBite.z + .045*uH, abs(transformed.x - uHX));
          float iz = smoothstep(uBite.w - .05*uL, uBite.w, transformed.z);
          float yt = uBite.x + uBite.y*(transformed.z - uBite.w), k = .020*uH, d = transformed.y - yt;
          float ny = yt + (d < k ? k*exp((d - k)/k) : d), w = up*ix*iz;
          transformed.z += .22*max(0., ny - transformed.y)*w;
          transformed.y = mix(transformed.y, ny, w);
        }
          if (uBite.z <= .001) { float rt9 = (transformed.y - uNoseY)/uH*1.15, ch9 = (1.-smoothstep(.04,.45,uJaw))*(1.-step(.5,uChowFold))*(1.-aLip)*smoothstep(-.11,-.15,rt9)*(1.-smoothstep(-.19,-.23,rt9))*(1.-smoothstep(.17,.23,abs(transformed.x-uHX)/uL))*smoothstep(uNoseZ-.30*uL,uNoseZ-.20*uL,transformed.z); ch9 *= smoothstep(.005,.020,uChowJowl.x); transformed.z -= .004*uL*ch9; transformed.y += .030*uH*ch9; }   /* v395: หน้า E (ปากอิ่ม) ตอนหุบ ยกริมฝีปากล่างขึ้นไปซ่อนใต้ริมฝีปากบน ยกเฉพาะแถบริมฝีปาก ใต้คางกับคอจึงสั้นโค้งมนเหมือนหน้าอื่น (รอบก่อนดันคางถอยไปทั้งแถบ ใต้คางเลยเป็นขอบแบนยาวและคอเว้าลึก) */
        } else if (uChow > .5 && (uBite.z > .001 || uChowFold < .5 || uJaw > .02)) {   // v395: หน้า A–F ตอนหุบ ริมฝีปากด้านข้างห้อยลงแบบ v394 (มองข้างโค้งมน ไม่เห็นคางล่าง) แต่ตรงกลางคงช่องแบบ v386 ตามที่พี่ปั๊มเลือก
            // v392: ขอบริมฝีปากบนไปอยู่ที่เส้นที่กำหนดพอดี ทั้งยกขึ้นและหย่อนลง — คาบของ = แนบผิวบนของชิ้นนั้น · อ้าปากเปล่า (หน้า G–J) = ซุ้มโค้ง · หุบปาก = เส้นปากมาตรฐานของเชาเชา (เดิมยกขึ้นได้อย่างเดียว ของเตี้ยเลยลอยห่างปาก)
          bool bt = uBite.z > .001; float cx9 = mix(uHX, uNose3.x, step(.5,uChowFold)), ax = abs(transformed.x - cx9), rel = (position.y - uNoseY)/uH*1.15, x9 = abs(position.x - cx9)/uL*1.0   /* v395: หน้า G วัดซ้ายขวาจากกลางจมูก (เดิมวัดจากกลางหัวซึ่งเยื้องจากจมูก ริมฝีปากสองข้างเลยโค้งไม่เท่ากันตอนอ้าปาก) */, rs = (1. - smoothstep(.04,.45,uJaw))*(1. - step(.5,uChowFold)), fw9 = uChowFold;
          float te = (-.16 + sqrt(.0256 + 50.*min(x9,.0696)))/25., ye = mix(-.040 - te, bt ? -.17 + .014*exp(-x9*x9/.0003) : -.108, fw9), f = clamp((-.026 - rel)/(-.026 - ye), 0., 1.); f *= f*(3. - 2.*f);
          float zq = smoothstep(uNoseZ - .26*uL, uNoseZ - .17*uL, position.z), yt, mx, am = 1.;
          if (bt) { float bx = min(ax/max(uBite.z,.02),1.7); yt = uBite.x + clamp(uBite.y*(clamp(transformed.z, uBite.w - .05, uBite.w + .06) - uBite.w), -.05, .035) - min(uBiteC*bx*bx, .046) + mix(.010,-.015,uChowFold)*uH; mx = 1. - smoothstep(uBite.z*.95, uBite.z + .075*uH, ax); zq *= mix(.55, 1., smoothstep(uBite.w - .06*uL, uBite.w, transformed.z)); }
          else { float bx = ax/(.125*uL); float sb9 = min(bx,1.); yt = uNoseY - (.090 - .026*smoothstep(.35,1.3,uJaw))*uH - .048*uH*pow(sin(sb9*3.1416),1.3) + .014*uH*exp(-pow(bx/.13,2.)) - .010*uH*sb9*sb9;   /* v395: หน้า G อ้าปาก ขอบริมฝีปากบนห้อยโค้งลงสองข้าง มีรอยเว้าตรงกลางใต้จมูก แบบปากเชาเชาจริง (เดิมเป็นโค้งเดียวตลอดแนว) */ mx = pow(max(cos(min(bx,1.)*1.5708),0.),.6);
            float hq = uH/1.15; yt = mix(yt, uNoseY + ccsLipY(ax/hq)*hq, rs); mx = mix(mx, 1. - smoothstep(.155*hq, .205*hq, ax), rs); am = max(rs, step(.5,uChowFold)*smoothstep(.06,.50,uJaw)); }   // v392: ปากหุบมาตรฐาน — ร่องใต้จมูกสั้น ริมฝีปากบนโค้งลงสองข้างแล้วเชิดขึ้นที่มุม เห็นคางเล็ก ๆ ตรงกลาง
          float D = clamp(yt - (uNoseY + ye*uH/1.15 + transformed.y - position.y), bt ? -mix(.045,.110,uChowFold)*uH : -mix(.02,.06,rs)*uH, mix(.11,.19,step(.5,uChowFold)*step(.001,uBite.z))*uH), w = aLip*f*zq*mx*am*mix(1., smoothstep(.050,.105,ax/(uH/1.15)), rs*(1.-step(.5,uChowFold))*(1.-step(.001,uBite.z)));   /* v395: หน้า A–F ตอนหุบ ไม่ดัดริมฝีปากช่วงกลาง หน้าตรงจึงยังเห็นช่องใต้จมูกแบบ v386 · หน้า G ตอนคาบ วัดจากขอบล่างของแก้มย้อย (ไม่ใช่ขอบบน) แล้วยกได้สูงขึ้น แก้มจึงวางบนของที่คาบ เห็นของเต็มชิ้น (เดิมแก้มย้อยบังกระดูกเกือบมิด) */
          if (!bt && uChowFold>.5) {
            float arcG = smoothstep(.03,.78,uJaw);
            // Leave the bridge attached, lifting the cheeks gradually outwards.
            w *= mix(.43,.48,smoothstep(.018,.090,ax)) * (.67+.33*arcG);
            transformed.x += (transformed.x-cx9)*.033*arcG*f*zq*aLip*mx;
          }
          transformed.y += D*w; transformed.z += .20*max(0.,D)*w;
          if (!bt) { float rt9 = (transformed.y - uNoseY)/uH*1.15, ch9 = rs*(1.-step(.5,uChowFold))*(1.-aLip)*smoothstep(-.11,-.15,rt9)*(1.-smoothstep(-.19,-.23,rt9))*(1.-smoothstep(.17,.23,abs(transformed.x-uHX)/uL))*smoothstep(uNoseZ-.30*uL,uNoseZ-.20*uL,transformed.z); ch9 *= smoothstep(.005,.020,uChowJowl.x); transformed.z -= .004*uL*ch9; transformed.y += .030*uH*ch9; }   /* v395: หน้า E (ปากอิ่ม) ตอนหุบ ยกริมฝีปากล่างขึ้นไปซ่อนใต้ริมฝีปากบน ยกเฉพาะแถบริมฝีปาก ใต้คางกับคอจึงสั้นโค้งมนเหมือนหน้าอื่น (รอบก่อนดันคางถอยไปทั้งแถบ ใต้คางเลยเป็นขอบแบนยาวและคอเว้าลึก) */
        }
        #ifdef CCS_SOFT_TONGUE
        if (uChowFold > .5 && uTgLick > .5) {
          // G lick is already sampled in head coordinates, before head rotation.
          transformed = position;
          #ifndef FLAT_SHADED
          vNormal = normalize(normalMatrix*objectNormal);
          #endif
        }
        #endif
        vMd = vec3(transformed.xy - uNose3.xy, aLip);
        #endif
      }
      float legW = 1.0 - smoothstep(uHip * 0.45, uHip, position.y);   // v143: ใช้ตำแหน่งเดิม (ไม่ให้ท้องที่พองลงมาถูกนับเป็นขา)
      if (legW > 0.0) {
        bool front = position.z > uZMid;
        float side = position.x > 0.0 ? 1.0 : -1.0;
        float off = front ? (side > 0.0 ? 0.0 : 3.14159) : (side > 0.0 ? 3.14159 : 0.0);          // เดิน: ขาทแยงคู่กัน
        float offG = front ? (side > 0.0 ? 0.0 : 0.55) : (side > 0.0 ? 3.14159 : 3.7);            // วิ่งควบ: ขาหน้าคู่ ขาหลังคู่ สลับกัน
        off = mix(off, offG, uGal);
        float a = sin(uPhase + off) * uAmp * legW + (front ? -0.1 : 0.12) * uGal * uAmp * legW;   // วิ่งแล้วขาหน้ายื่น ขาหลังถีบ
        if (!front && side > 0.0 && uScr > 0.001) {   // ขาหลังเกาหู · v180: เชาเชาขยับเฉพาะขาหลังขวา (ไม่ดึงขนท้อง/ขนกลางตัวเป็นแผ่น)
          float sw = legW;
          if (uChow > 0.5) { vec4 la = uLegA[3]; vec2 lc = mix(la.xy, la.zw, clamp((position.y - uHip * 0.12) / (uHip * 0.48), 0.0, 1.0)); sw *= 1.0 - smoothstep(0.08 * uH, 0.15 * uH, length(position.xz - lc)); }
          a += uScr * (0.95 + 0.45 * sin(uScrPh)) * sw * (uChow > 0.5 ? 0.75 : 1.0);
        }
        vec3 piv = vec3(transformed.x, uHip, front ? uZF : uZB);
        vec3 q = transformed - piv;
        float ca = cos(a), sa = sin(a);
        transformed = piv + vec3(q.x, q.y * ca - q.z * sa, q.y * sa + q.z * ca);
      }
      { // หัว: หมุนรอบคอ (หันมอง ก้มดม เงยหาว เอียงคอ) \xB7 ค่อย ๆ ไล่น้ำหนักจากคอขึ้นหัว
        float hw = smoothstep(uNeck.z - 0.04 * uL, uNeck.z + 0.1 * uL, position.z) * smoothstep(uNeck.y - 0.14 * uH, uNeck.y + 0.02 * uH, position.y);
        // v145 เชาเชา: ท้ายทอยของโมเดลยื่นไปด้านหลังคอ → ใช้แนวเฉียงแบ่งหัว/แผงคอ (ท้ายทอยหมุนไปกับหัวทั้งก้อน ไม่โผล่เป็นโหนก)
        //   และหมุนรอบจุดที่อยู่หลังคอเล็กน้อย (หัวทั้งหัวหันไปทางเดียวกัน ไม่มีส่วนหลังหัวสะบัดออกด้านตรงข้าม)
        vec2 hq = position.yz - vec2(uNeck.y + 0.08 * uH, uNeck.z - 0.04 * uL);
        float hwC = smoothstep(-0.17 * uH, 0.1 * uH, dot(hq, vec2(0.8, 0.6))) * smoothstep(uNeck.y - 0.34 * uH, uNeck.y + 0.02 * uH, position.y);   // v193: แผงคอบิดตามหัวแบบไล่น้ำหนักกว้างขึ้น (ไม่เกิดรอยต่อขนซ้อนตอนหันหัว)
        hw = mix(hw, hwC, uChow);
        vec3 pv = uNeck - vec3(0.0, 0.0, 0.1 * uL * uChow);
        if (hw > 0.0 && (abs(uHeadY) + abs(uHeadX) + abs(uHeadZ)) > 0.001) {
          vec3 q = transformed - pv; float a, c, s2;
          a = uHeadZ * hw; c = cos(a); s2 = sin(a); q = vec3(q.x * c - q.y * s2, q.x * s2 + q.y * c, q.z);
          a = uHeadX * hw; c = cos(a); s2 = sin(a); q = vec3(q.x, q.y * c - q.z * s2, q.y * s2 + q.z * c);
          a = uHeadY * hw; c = cos(a); s2 = sin(a); q = vec3(q.x * c + q.z * s2, q.y, -q.x * s2 + q.z * c);
          transformed = pv + q;
          #ifndef FLAT_SHADED
          vNormal = normalize(normalMatrix * ccsHRot(dot(ccsNO, ccsNO) > 0.5 ? ccsNO : objectNormal, hw));   // v193: แสงเงาหมุนตามหัว (ขนแผงคอไม่ดำเป็นแถบซ้อนตอนหันหัว)
          #endif
        }
        transformed.yz += uHeadT * hw;   // v162: นอนหมอบ — ยื่นคอ วางคางลงพื้น
      }
      { // หางกระดิก: หมุนทั้งพวงรอบโคนหาง (ไม่ลากหลังให้เบี้ยว)
        float tw = (1.0 - smoothstep(uTailZ - 0.08, uTailZ, position.z)) * mix(smoothstep(uTailY, uTailY1, position.y), smoothstep(uTailY - 0.05 * uH, uTailY + 0.02 * uH, position.y), uChow * uTailSep);   // v163: ไม่มีหางแยก → ส่วนหางแบบ v143   // v143: ใช้ตำแหน่งเดิม — ขนกลางหลังที่ฟูขึ้นไม่หมุนตามหาง
        if (tw > 0.0) {
          if (uChow < 0.5 || uTailSep < 0.5) {   // v163: หางเดิมของโมเดลแกว่งทั้งพวงรอบโคนหาง (แบบ farm-v143)
            float a = sin(uWag) * 0.42 * tw;
            vec2 q = vec2(transformed.x, transformed.z - uTailPZ);
            float ca = cos(a), sa = sin(a);
            transformed.x = q.x * ca - q.y * sa;
            transformed.z = uTailPZ + q.x * sa + q.y * ca;
          } else {
            // v145b เชาเชา: หางของโมเดลติดเป็นผืนเดียวกับแผ่นหลัง → ไม่เลื่อนทั้งพวง (จะดึงผิวหลังยืดเป็นแผ่น)
            //   แต่ "เอน" ซ้าย-ขวาจากผิวหลัง: ยิ่งสูงจากหลังยิ่งปัดมาก ใต้หางที่ติดหลังแทบไม่ขยับ → ไม่มีผิวยืด
            float py = uTailY - 0.03 * uH, h = max(position.y - py, 0.0);
            float b = sin(uWag) * 0.5 * tw * (1.0 - uTailSep);   // v147: มีหางแยกชิ้นแล้ว → ตัวไม่ต้องขยับ
            transformed.x += h * sin(b);
            transformed.y -= h * (1.0 - cos(b));
          }
          transformed.y += abs(sin(uWag)) * 0.012 * tw * (1.0 - uChow * uTailSep);
        }
        #ifdef CCS_TAIL
        { // v147: หางแยกชิ้น — ส่ายรอบแกนตามแนวสะโพก (โคนหางอยู่กับที่ ไล่น้ำหนักไปปลาย) + ยกขึ้นนิด ๆ ตอนปัดสุด → ปลายหางหลุดจากหลัง
          float wt = smoothstep(0.12, 0.4, aT);
          vec3 piv = uTailRoot + vec3(0.0, 0.05 * uH, -0.03 * uL) * uChow;
          vec3 ax = normalize(vec3(0.0, 0.5, -1.0));
          float a = (sin(uWag) * 0.45 - 0.18) * wt;   // v166: ปัดรอบแนวกลางหลัง (หางเดิมพักเอียงไปทางขวา) ไม่ห้อยลงข้างสะโพก
          vec3 q = transformed - piv;
          q = q * cos(a) + cross(ax, q) * sin(a) + ax * dot(ax, q) * (1.0 - cos(a));
          float b = -(0.07 * abs(sin(uWag))) * wt;      // ยกหางขึ้นนิด ๆ ตอนปัด (หมุนรอบแกน x)
          q = vec3(q.x, q.y * cos(b) - q.z * sin(b), q.y * sin(b) + q.z * cos(b));
          transformed = piv + q;
          // v166: หางปัดไปข้าง ๆ แล้ว "วางตามแนวหลัง" (หลังโค้งลงด้านข้าง → หางลดระดับตาม) ไม่ลอยเว้นช่อง ไม่ขาดจากตัว
          float dyb = ccsYb(transformed.xz) - ccsYb(position.xz);
          transformed.y += clamp(dyb, -0.1 * uH, 0.1 * uH) * wt;
          transformed.y -= 0.012 * uH * wt;   // v167: ปลายหาง (ม้วน) แนบหลัง ไม่เห็นช่องโหว่ใต้ม้วนหาง
        }
        #endif
      }
      if (ccsFq.w > 0.0 && position.z > uZMid && uFlopQ.w > 0.0) {   // v191: นอนหมอบ — อุ้งเท้าหน้าเล็กลงพอดีน่ารัก (หดเข้าหากลางอุ้งเท้า)
        vec4 la = position.x > 0.0 ? uLegA[1] : uLegA[0];
        float pw = (1.0 - smoothstep(uHip * 0.16, uHip * 0.34, position.y)) * ccsFq.w, ps = mix(1.0, uFlopQ.w, uFlop * pw);
        vec3 pc = vec3(la.x, uHip * 0.08, la.y);
        transformed = pc + (transformed - pc) * ps;
      }
      if (ccsFq.w > 0.0) { if (ccsWq.w > 0.0) transformed = ccsFoldV(transformed, ccsWq); if (ccsFS < 1.0) transformed = ccsFoldS(transformed, ccsFq); transformed = ccsFoldV(transformed, ccsFq); if (position.z > uZMid) transformed.z += uFlopF * uL * uFlop * ccsFq.w;
        transformed.x += sign(position.x) * (position.z > uZMid ? uFlopP.w : uFlopQ.x) * uL * uFlop * ccsFq.w;
        if (uChin > 0.001 && position.z > uZMid) transformed.x += sign(position.x) * uChin * uFlop * ccsFq.w * (0.03 * uL + 0.42 * max(transformed.z - ccsFq.z, 0.0));   // v336: นอนคางเกย — ขาหน้ากางเฉียงออกข้าง (ศอกชิดตัว ปลายเท้าห่างออก)
        float gq = dot(uGnd.xyz, uGnd.xyz);   // v167: ขาที่พับวางบนพื้นพอดีเสมอ (ไม่จม ไม่ถูกกดแบน ไม่ลอย) ไม่ว่าตัวจะลดต่ำแค่ไหน
        if (gq > 1e-8) { float hP = dot(uGnd.xyz, vec3(ccsFX, ccsFq.y, ccsFq.z)) + uGnd.w; transformed += uGnd.xyz / gq * (uFlopQ.y - hP) * ccsFq.w * uFlop; }
      }   // v162: พับขาราบ (นอนหมอบ)
      vec3 armBind = transformed;
      { // เท้าติดพื้นตอนนั่ง/หมอบ/ก้ม: ปลายเท้าคืนสู่ตำแหน่งเดิมบนพื้น ไล่น้ำหนักขึ้นไปถึงสะโพก (ขาที่กำลังเกาไม่ดึง)
        float wf = uFootOn * (1.0 - clamp((position.y - uHip * 0.1) / (uHip * 0.95), 0.0, 1.0));
        if (position.z < uZMid && position.x > 0.0) wf *= 1.0 - clamp(uScr, 0.0, 1.0);
        if (wf > 0.0) { transformed = mix(transformed, (uFootM * vec4(transformed, 1.0)).xyz, wf); if (position.z > uZMid) transformed.z += uPawF * wf; }   // หมอบ: เหยียดขาหน้าไปข้างหน้า
      }
      if (abs(uGreeting)>.0001 && position.x*uGreeting>0.0 && position.z>uZMid && uFlop<.01) {
        float ht=position.y/uHip;
        float cover=(1.0-smoothstep(.57,1.12,ht))*smoothstep(.015,.085,abs(position.x)/uH)
          *smoothstep(-.035,.04,position.z/uH)*(1.0-smoothstep(.24,.34,position.z/uH)*smoothstep(.34,.72,ht));
        float tip=1.0-smoothstep(.18,.34,ht), upper=smoothstep(.40,.68,ht);
        mat4 bone=uArmBones[0]*upper+uArmBones[1]*(1.0-upper-tip)+uArmBones[2]*tip;
        transformed=mix(transformed,(bone*vec4(armBind,1.0)).xyz,cover);
        #ifndef FLAT_SHADED
        vNormal=normalize(mix(vNormal,normalMatrix*mat3(bone)*objectNormal,cover));
        #endif
      } else       if (uPawLift.x + uPawLift.y > 0.001 && position.z > uZMid && uFlop < 0.01) { // v190/v191: ยกขาหน้า (ขอมือ ขุด เลียขา) — ไหล่ขยับนิดเดียว ศอกยกแขนท่อนล่าง ข้อมืองอ (ไม่ลากขนอกตาม)
        float sd = position.x > 0.0 ? 1.0 : -1.0, lf = sd > 0.0 ? uPawLift.y : uPawLift.x;
        float mk = (1.0 - smoothstep(uHip * 0.55, uHip * 0.9, position.y)) * step(0.001, lf);
        vec4 la = sd > 0.0 ? uLegA[1] : uLegA[0];
        if (uChow > 0.5) { vec2 lc = mix(la.xy, la.zw, clamp((position.y - uHip * 0.12) / (uHip * 0.48), 0.0, 1.0)); mk *= 1.0 - smoothstep(0.085 * uH, 0.145 * uH, length(position.xz - lc)); }
        else { la = vec4(sd * 0.09 * uH, uZF, sd * 0.09 * uH, uZF); mk *= smoothstep(0.01 * uH, 0.04 * uH, abs(position.x)); }
        if (mk > 0.0) {
          vec3 w0 = vec3(la.x, uHip * 0.22, la.y);
          float fw0 = uFootOn * 0.874;
          vec3 wp = mix(w0, (uFootM * vec4(w0, 1.0)).xyz, fw0); wp.z += uPawF * fw0;
          vec2 le = mix(la.xy, la.zw, 0.79);
          vec3 e0 = vec3(le.x, uHip * 0.5, le.y);
          float fe0 = uFootOn * 0.58;
          vec3 ep = mix(e0, (uFootM * vec4(e0, 1.0)).xyz, fe0); ep.z += uPawF * fe0;
          float ww = (1.0 - smoothstep(uHip * 0.14, uHip * 0.3, position.y)) * mk, a = uPawLift.z * lf * ww, ca = cos(a), sa = sin(a);
          vec3 q = transformed - wp; transformed = wp + vec3(q.x, q.y * ca - q.z * sa, q.y * sa + q.z * ca);   // ข้อมือ
          float we = (1.0 - smoothstep(uHip * 0.4, uHip * 0.6, position.y)) * mk;
          a = -0.85 * lf * we; ca = cos(a); sa = sin(a);
          q = transformed - ep; transformed = ep + vec3(q.x, q.y * ca - q.z * sa, q.y * sa + q.z * ca);   // ข้อศอก
          vec3 sp = vec3(la.z, uHip * 0.95, la.w);
          a = -0.45 * lf * mk; ca = cos(a); sa = sin(a);
          q = transformed - sp; q = vec3(q.x, q.y * ca - q.z * sa, q.y * sa + q.z * ca);   // ไหล่
          a = uPawLift.w * lf * mk * sd; ca = cos(a); sa = sin(a);
          q = vec3(q.x * ca - q.y * sa, q.x * sa + q.y * ca, q.z);
          transformed = sp + q;
        }
      }
      if (uHindLift.x + uHindLift.y > 0.001 && position.z < uZMid && uFlop < 0.01) { // v191: ยกขาหลังกางออกข้าง (ยกขาฉี่) หมุนที่ข้อสะโพก
        float sd = position.x > 0.0 ? 1.0 : -1.0, lf = sd > 0.0 ? uHindLift.y : uHindLift.x;
        float mk = (1.0 - smoothstep(uHip * 0.55, uHip * 0.95, position.y)) * step(0.001, lf);
        vec4 la = sd > 0.0 ? uLegA[3] : uLegA[2];
        if (uChow > 0.5) { vec2 lc = mix(la.xy, la.zw, clamp((position.y - uHip * 0.12) / (uHip * 0.48), 0.0, 1.0)); mk *= 1.0 - smoothstep(0.09 * uH, 0.16 * uH, length(position.xz - lc)); }
        else { la = vec4(sd * 0.09 * uH, uZB, sd * 0.09 * uH, uZB); mk *= smoothstep(0.01 * uH, 0.04 * uH, abs(position.x)); }
        if (mk > 0.0) {
          vec3 sp = vec3(la.z, uHip * .9, la.w);
          if (uChow > .5) {
            // Bend the hock and stifle first, then raise the thigh from its hip.
            // Local joint pivots follow the planted-foot transform with the same vertex weights.
            vec2 hxy = mix(la.xy,la.zw,.25), kxy = mix(la.xy,la.zw,.78);
            vec3 hp = vec3(hxy.x,uHip*.24,hxy.y), kp = vec3(kxy.x,uHip*.55,kxy.y+.035*uH);
            float hf = uFootOn*(1.0-clamp((hp.y-uHip*.1)/(uHip*.95),0.0,1.0));
            float kf = uFootOn*(1.0-clamp((kp.y-uHip*.1)/(uHip*.95),0.0,1.0));
            hp = mix(hp,(uFootM*vec4(hp,1.0)).xyz,hf);
            kp = mix(kp,(uFootM*vec4(kp,1.0)).xyz,kf);
            float hwgt = (1.0-smoothstep(uHip*.19,uHip*.36,position.y))*mk;
            float kwgt = (1.0-smoothstep(uHip*.43,uHip*.67,position.y))*mk;
            float a = .36*lf*hwgt, ca = cos(a), sa = sin(a);
            vec3 q = transformed-hp;
            q=vec3(q.x,q.y*ca-q.z*sa,q.y*sa+q.z*ca);
            // Counter-roll the hock so the toes relax down rather than twisting the pad outward.
            a=-.53*lf*hwgt*sd; ca=cos(a); sa=sin(a);
            transformed=hp+vec3(q.x*ca-q.y*sa,q.x*sa+q.y*ca,q.z);
            a=-.72*lf*kwgt; ca=cos(a); sa=sin(a);
            q=transformed-kp; transformed=kp+vec3(q.x,q.y*ca-q.z*sa,q.y*sa+q.z*ca);
            a=.98*lf*mk*sd; ca=cos(a); sa=sin(a);
            q=transformed-sp; q=vec3(q.x*ca-q.y*sa,q.x*sa+q.y*ca,q.z);
            a=-.18*lf*mk; ca=cos(a); sa=sin(a);
            transformed=sp+vec3(q.x,q.y*ca-q.z*sa,q.y*sa+q.z*ca);
          } else {
            float a=1.15*lf*mk*sd,ca=cos(a),sa=sin(a);
            vec3 q=transformed-sp; q=vec3(q.x*ca-q.y*sa,q.x*sa+q.y*ca,q.z);
            a=-.3*lf*mk; ca=cos(a); sa=sin(a);
            transformed=sp+vec3(q.x,q.y*ca-q.z*sa,q.y*sa+q.z*ca);
          }
        }
      }
      if (uStand350 > 0.001) { // v350: ยืนสองขา — ตัวตั้งขึ้นทั้งตัว แต่ขาหลังหมุนกลับที่สะโพก เท้าหลังจึงเหยียบพื้นราบ
        float hz = (position.z - uZB) / max(uZMid - uZB, .01);
        float sw = (1.0 - smoothstep(uHip * .62, uHip * 1.42, position.y + .10 * uH * max(hz, 0.0))) * (1.0 - smoothstep(.42, 1.12, hz));
        if (sw > 0.0) {
          float a = uStand350 * sw, ca = cos(a), sa = sin(a);
          vec3 hp = vec3(0.0, uHip, uZB), q = transformed - hp;
          transformed = hp + vec3(q.x, q.y * ca - q.z * sa, q.y * sa + q.z * ca);
          #ifndef FLAT_SHADED
          vec3 nb = dot(ccsNO, ccsNO) > 0.5 ? ccsNO : objectNormal;
          vNormal = normalize(normalMatrix * vec3(nb.x, nb.y * ca - nb.z * sa, nb.y * sa + nb.z * ca));
          #endif
        }
      }
      if (uFlop > 0.001 && uChow > 0.5) { // v165: นอนหมอบ — ส่วนที่จะจมพื้น (อก ท้อง ก้น ขน) ถูกกดแผ่ราบบนพื้นแทน ไม่จม ไม่ทะลุ
        float gl2 = dot(uGnd.xyz, uGnd.xyz);
        if (gl2 > 1e-8) {
          float hg = dot(uGnd.xyz, transformed) + uGnd.w, m = 0.022;
          float gf = uFlopQ.z, hn = hg > gf + 4.0 * m ? hg : gf + m * log(1.0 + exp((hg - gf) / m));   // v171: วางบนผิวถนน/ทางเท้า/แผ่นแสงไฟ (สูงกว่าพื้นดินนิดหน่อย) ไม่จม
          transformed += uGnd.xyz / gl2 * (hn - hg) * uFlop;
        }
      }
      #ifndef CCS_TAIL
      float cuffFront345=uChow*(1.-step(.5,uShoe3D))*smoothstep(.015,.123,position.z)
        *smoothstep(.024,.098,position.y)*(1.-smoothstep(.25,.41,position.y));
      transformed.xz+=cuffFront345*(.009+.014*uSeat345)*ccsN0.xz;
      #endif
      if(uSeat345>0. && uRestMix==0.){
        float seat=uSeat345;
        float hip345=1.-smoothstep(-.30,.27,position.z);
        // Fold the hock forward while keeping the paw and ankle full.
        float h345=position.y;
        float leg345=hip345*(1.-smoothstep(.235,.39,h345));
        float pad345=1.-smoothstep(.075,.175,h345);
        float shaft345=.116+.85*(position.z+.419)+.08*(h345-.15);
        float lift345=mix(shaft345,h345*1.39,pad345);
        float heel345=.019-1.13*(h345-.10)+.29*(position.z+.42);
        float reach345=mix(heel345,position.z+.443,pad345);
        transformed.y+=seat*mix(-.273*hip345,lift345-h345,leg345);
        transformed.z+=seat*mix(.145*hip345,reach345-position.z,leg345);
        transformed.x+=seat*sign(position.x)*leg345*(.118-.072*smoothstep(.065,.27,h345));
        // Carry the ruff into the seated shoulders, fading before the tail.
        float shoulder345=smoothstep(-.40,-.005,position.z)*(1.-smoothstep(.015,.28,position.z));
        float crest345=seat*shoulder345*smoothstep(.49,.91,h345);
        transformed.y+=.139*crest345;
        transformed.z-=.046*crest345;
        // Round the underside of the folded hock into a level contact patch.
        float cuff345=smoothstep(.085,.17,h345)*(1.-smoothstep(.30,.43,h345));
        float sole345=1.-smoothstep(.052,.195,transformed.y);
        transformed.y-=seat*hip345*cuff345*sole345*.069;
        transformed.z+=seat*hip345*cuff345*sole345*.018;
        float heelPad345=seat*hip345*(1.-smoothstep(.055,.13,h345))*(1.-smoothstep(-.46,-.31,position.z));
        transformed.z-=.064*heelPad345;
        transformed.y-=.027*heelPad345;
        float dome346=clamp((abs(position.x)-.163)/.14,-1.,1.);
        transformed.y+=seat*leg345*smoothstep(.012,.075,h345)*(.027-.046*dome346*dome346);
        transformed.y=max(.001,transformed.y);
      }
      if(uRestMix>0.){
        // Articulate in the scaled mesh frame. Angles, not endpoint vertices, are blended.
        float t=uRestMix, id=uNap344;
        bool up=id==1., side=id==3., ring=id==2., loaf=id==0.;
        float down=smoothstep(0.,up?.41:side?.58:.81,t);
        float lean=smoothstep(.25,up?.7:1.,t);
        float back=up?smoothstep(.685,1.,t):0.;
        float roll=(side||up)?1.49*lean+1.43*back:0.;
        float bend=(ring?2.69:0.)*smoothstep(.18,1.,t);
        vec3 sc=vec3(1.24,1.02,1.08);
        vec3 q=transformed*sc;
        vec3 nr=objectNormal/sc;
        float spine=clamp(position.z,-.54,.32);
        float head=0.;
        #ifdef CCS_TAIL
          spine=-.54;
          vec3 anchor=uTailRoot*sc;
          q-=anchor;
          mat2 swing=napRot(-(up||side?1.60:ring?.63:.29)*down);
          q.yz=swing*q.yz; nr.yz=swing*nr.yz;
          swing=napRot((ring?-.92:-.57)*down-roll+uDoze344.z);
          q.xy=swing*q.xy;nr.xy=swing*nr.xy;
          q+=anchor;
        #else
          // The full face shares one skull frame. Only the ruff blends at the neck.
          head=smoothstep(.48,.78,position.y*.74+position.z*.81)*smoothstep(.32,.53,position.y);
          head=max(head,smoothstep(.38,.51,position.z)*smoothstep(.31,.43,position.y));
          spine=mix(spine,.32,head);
          bool front=position.z>-.08;
          float leg=(1.-smoothstep(.245,.48,position.y))*smoothstep(.025,.166,abs(position.z+.07))*(1.-head);
          if(leg>.0){
            float signX=position.x>0.?1.:-1.;
            float z0=front?(signX>0.?.308:.268):(signX>0.?-.399:-.456);
            float hip=front?.343:.382;
            float fold=smoothstep(.0,.84,down);
            float upper=(front?(loaf?1.04:-1.12):1.08)*fold;
            float lower=(front?(loaf?1.68:-1.38):1.48)*fold;
            if(side||up){
              upper=mix(upper,front?-.74+.28*signX:.40-.24*signX,lean);
              lower=mix(lower,front?.11+.12*signX:-.65+.23*signX,lean);
              upper=mix(upper,front?-.19+.16*signX:1.04+.23*signX,back);
              lower=mix(lower,front?.86+.08*signX:.46+.07*signX,back);
            }
            if(!up){
              // Turn the sole outward around its own ankle as the chest descends.
              float plant=smoothstep(0.,.68,t);
              upper=front?(loaf?1.37:-1.59)*plant:1.55*plant;
              lower=front?(loaf?1.9:-.32)*plant:1.84*plant;
              if(side){
                // v376: ตะแคงแบบทิ้งตัว — ขาเหยียดออกจากพุงเกือบตรง ข้อเท้าผ่อน ขาบนกับขาล่างเหลื่อมกันนิดเดียว
                upper=mix(upper,front?uSide376.z+.13*signX:uSide376.x+.12*signX,lean);
                lower=mix(lower,front?uSide376.w+.14*signX:uSide376.y+.16*signX,lean);
              }
            }
            // Round the toes in ankle space before the leg rotates.
            float padBlend=fold*leg*(1.-smoothstep(.072,.16,position.y));
            vec3 padCenter=vec3(signX*.17,.054,z0+.035)*sc;
            vec3 delta=q-padCenter;
            if(!front)q.y+=padBlend*.012*exp(-95.*dot(delta.xz,delta.xz));
            q+=padBlend*delta*vec3(front?.115:.19,front?.32:.61,front?.09:.16);
            q.y+=padBlend*.018*exp(-dot(delta.xz,delta.xz)*105.);
            if(up&&!front){
              q.y+=back*padBlend*(.46*delta.y+.018*exp(-120.*delta.z*delta.z));
              lower+=(signX<0.?.19:-.19)*back;
            }
            if(id==5.&&front)lower=.035*fold;
            vec2 pivot=vec2(.118,z0)*sc.yz;
            float ank376=side?lean:0., lw376=mix(leg,smoothstep(.42,.94,leg),ank376);   // v376: นอนตะแคง ข้อเท้าหักลง ปลายเท้าชี้ออกตามแนวขา (โค้งต่อเนื่องจากหน้าแข้ง ไม่หักเป็นสัน)
            mat2 wrist=napRot((lower-upper)*lw376*(1.-smoothstep(mix(.078,.045,ank376),mix(.17,.235,ank376),position.y)));
            q.yz=pivot+wrist*(q.yz-pivot);
            q.yz+=ank376*lw376*(1.-smoothstep(.05,.24,position.y))*vec2(-(front?uSideB376.x:uSideB376.y),front?uSideB376.z:uSideB376.w);nr.yz=wrist*nr.yz;
            if(ank376>.001){   // เติมโค้งด้านหลังจากศอก/น่องไปถึงฝ่าเท้า: ดันผิวที่เว้าออกมาบนท่อโค้งมน
              vec4 F=front?uFillF376:uFillH376; float W=front?uFillW376.x:uFillW376.y, D=uFillW376.z;
              float tt=(F.x-q.y)/(F.x-F.y), tc=clamp(tt,0.,1.), u9=(q.x-(front?(signX>0.?.156:-.198):(signX>0.?.207:-.150))*sc.x)/W;
              float bow=pow(tc,uFillW376.w);
              float zb=z0*sc.z+mix(F.z,F.w,bow)+D*(1.-sqrt(max(0.,1.-min(1.,u9*u9))));
              float sole9=smoothstep(-.20,-.60,normal.y)*(1.-smoothstep(.07,.13,position.y));   // ทั้งฝ่าเท้านูนออก (แผ่นดำติดผิวไปด้วย)
              float bk=max(smoothstep(.10,-.35,normal.z)*smoothstep(.06,-.01,position.z-z0)*smoothstep(.035,.075,position.y),sole9)*(1.-smoothstep(.65,1.35,abs(u9)))*smoothstep(-.12,.10,tt)*(1.-smoothstep(.90,1.10,tt))*smoothstep(.30,.80,leg)*ank376*(1.-smoothstep(.15,.85,-signX*u9));   // ด้านที่หันเข้าหาอีกขาไม่เติม กันผิวแลบทะลุกัน
              zb+=.010*sole9-ccsFl376*1.08;
              float gap=q.z-zb, mv=.5*(gap+sqrt(gap*gap+.0009))*bk;
              q.z-=mv; q.y-=ccsFl376*.25*bk*smoothstep(0.,.03,mv);
              float nk=bk*smoothstep(.004,.035,mv); nr=mix(nr,normalize(vec3(u9*.9,-.30,-1.)),nk);
            }
            pivot.x=hip*sc.y;
            mat2 shoulder=napRot(upper*leg);
            q.yz=pivot+shoulder*(q.yz-pivot);nr.yz=shoulder*nr.yz;
            mat2 splay=napRot(leg*signX*(front?(id==5.?0.:.12):.21)*fold);
            vec2 socket=vec2(signX*.17,hip*sc.y);
            q.xy=socket+splay*(q.xy-socket);nr.xy=splay*nr.xy;
            if(side||up){
              float soft=leg*(1.-smoothstep(.10,.36,position.y));
              float droop=(front?.238:.27)*max(0.,signX)*lean*(1.-back);
              q.xy+=napRot(-roll)*vec2(0.,-soft*droop);
              if(up)q.x+=soft*back*signX*(front?.052:.135);
            }
            if(!up){
              float contact=1.-smoothstep(.11,.36,position.y);
              float rise=front?(loaf?.077:.114):(signX>0.?.102:.044);
              if(side)rise=mix(rise,signX<0.?(front?.151:.08):0.,lean);
              q.xy+=napRot(-roll)*vec2(0.,(rise*down+(front?(signX<0.?uGround344.x:uGround344.y):(signX<0.?uGround344.z:uGround344.w)))*contact);
              if(!side){
                if(ring&&!front)q.z-=.057*down*contact;
                if(loaf&&front){
                  float tuck=down*leg*(1.-smoothstep(.14,.36,position.y));
                  q.x=mix(q.x,signX*.083,tuck);
                  q.y+=.116*tuck;
                  q.z+=.094*tuck;
                }
                float reach=front?(loaf?0.:id==5.?.055:.046):.047;
                q.x+=signX*reach*contact*down; if(front&&id==5.)q.z+=.115*contact*down;
              }
            }
            spine=mix(spine,z0,leg);
          }
          float rib=smoothstep(-.43,-.21,position.z)*(1.-smoothstep(.0,.17,position.z))*smoothstep(.29,.61,position.y);
          q.y+=.006*(1.-cos(uRestTime))*rib*down;
        #endif
        vec3 skull=vec3(-.03,.796,.403)*sc;
        vec3 localHead=q-skull,headN=nr;
        mat2 barrel=napRot(roll);
        vec2 center=vec2(0.,.578);
        q.xy=center+barrel*(q.xy-center);nr.xy=barrel*nr.xy;
        // Drape the lower coat over both folded forelegs.
        if(loaf){
          float coat=smoothstep(.24,.96,down)*(1.-smoothstep(.095,.32,abs(q.z-.04)))
            *smoothstep(.14,.27,position.y)*(1.-smoothstep(.40,.65,q.y));
          q.y-=.17*coat;
          q.x*=1.+.15*coat;
        }
        q.y-=.284*down-.043*lean*float(side||up)+.023*back;
        if(bend>.00001){
          float a=bend*spine;
          mat2 arc=napRot(-a);
          q.xz=arc*(q.xz-vec2(0.,spine*sc.z))+vec2(1.-cos(a),sin(a))*sc.z/bend;
          q.x-=.111*bend; nr.xz=arc*nr.xz;
        }
        #ifndef CCS_TAIL
        if(head>0.){
          float settle=smoothstep(.12,.94,down);
          float cheek=(side||up)?lean:0.;
          float pitch=(loaf?.26:id==5.?.36:ring?.52:.32)*settle-.30*cheek-.18*back;
          float yaw=(ring?1.08:loaf?.28:id==5.?0.:.08)*settle+.53*cheek+.16*back;
          mat2 tilt=napRot(.97*cheek+.36*back+(loaf?.07:id==5.?0.:.025)*settle);
          localHead.xy=tilt*localHead.xy;headN.xy=tilt*headN.xy;
          tilt=napRot(pitch);localHead.yz=tilt*localHead.yz;headN.yz=tilt*headN.yz;
          tilt=napRot(-yaw);localHead.xz=tilt*localHead.xz;headN.xz=tilt*headN.xz;
          vec3 neck=skull+vec3((ring?.19:id==5.?.037:.025)*settle-.117*cheek+.07*back,
            -(loaf?.412:id==5.?.613:ring?.493:.45)*settle+.023*cheek,
            (ring?.105:id==5.?.218:.086)*settle+.033*cheek);
          q=mix(q,neck+localHead,head);nr=mix(nr,headN,head);
        }
        #endif
        q.y=max(.001,q.y);
        transformed=q/sc;
        #ifndef FLAT_SHADED
          vNormal=mix(vNormal,normalize(normalMatrix*(nr*sc)),smoothstep(0.,.35,t));
        #endif
      }
if(uDeck343.y>0.){
        float upper343=smoothstep(.12,.65,position.y);
        transformed.x+=upper343*.104*uDeck343.x;
        transformed.y-=upper343*uDeck343.y;
        transformed.y=max(0.,transformed.y);
      }
      if (uChow > 0.5) { float gl3 = dot(uGnd.xyz, uGnd.xyz); if (gl3 > 1e-8) vGndH = dot(uGnd.xyz, transformed) + uGnd.w; }   // v180: ความสูงจากพื้นทุกท่า (ซ่อนเงาเอ็กซเรย์ตรงที่แตะพื้น)`,
            )));
      }));
    let p = new R(s.geo, u);
    o && p.scale.set(1.24, 1.02, 1.08);
    o && ccsFurShells(p, u, d);
    o && ccsTailAttach(s, u, d, p);
    p.userData.ccsG = s;
    let m = (v) => {
      let _ = o0[v] ?? o0.orange;
      if(o)d.uChinF.value=1;
      ((f.uRecolor.value = _.dark !== void 0 ? 1 : 0),
        f.uDark.value.set(_.dark ?? 0),
        f.uLight.value.set(_.light ?? 16777215),
        d.uLidC && d.uLidC.value.set(_.lid ?? 13664320),
        u.color.set(16777215).multiplyScalar(_.dark !== void 0 ? 1 : 1.18));
    };
    ((p.castShadow = !0), (p.receiveShadow = !0), a.add(p));
    let E = new J(),
      g = new R(new we(0.05, 14, 10), new X({ color: 1838362, roughness: 0.9 }));
    (g.scale.set(1.3, 0.55, 0.6), E.add(g));
    let y = new we(0.042, 16, 12);
    y.translate(0, -0.03, 0.02);
    let x = new R(y, new X({ color: 1180196, roughness: 0.55, metalness: 0, emissive: 131590 }));
    (x.scale.set(1.15, 1.9, 0.5), E.add(x));
    let b = new R(new ee(0.004, 0.08, 0.01), new X({ color: 3809888 }));
    (b.position.set(0, -0.03, 0.04),
      E.add(b),
      E.position.set(0, s.noseY - s.H * 0.075, s.noseZ - 0.02),
      (E.visible = !1),
      c.position.set(0, s.H * 0.7, s.L * 0.35),
      r.scale.setScalar(e));
    let w = {
      root: r,
      body: a,
      head: c,
      legs: [],
      arms: [],
      eyes: [],
      quad: !0,
      t: Math.random() * 10,
      blink: 99,
      yaw: 0,
      height: s.H * e,
    };
    if (
      (l.uNeck.value.set(
        o ? (-0.03 * s.H) / 1.15 : 0,
        o ? (0.71 * s.H) / 1.15 : s.hip + (s.noseY - s.hip) * 0.35,
        o ? (0.33 * s.H) / 1.15 : s.zF + (s.noseZ - s.zF) * 0.25,
      ),
      (w.poseMesh = p),
      (p.material.userData.now = 1),   // v373: ตัวน้องต้องวาดเสมอ ไม่ข้ามระหว่างรอ shader
      (w.uni = l),
        (w.chowF = o),
        (w.faceI = { n: s.nose3, e: s.headFix?.eyes, H: s.H, L: s.L }),
      (w.M = {
        H: s.H,
        L: s.L,
        hip: s.hip,
        zF: s.zF,
        zB: s.zB,
        zMid: s.zMid,
        tailZ: s.tailZ,
        noseZ: s.noseZ,
        noseY: s.noseY,
        topY: s.topY,
        topZ: s.topZ,
        eyeZ: s.eyeZ,
      }),
      (o && ccsSafe(ccsLipAttr, w)),   // v392: เส้นปากตอนหุบต้องรู้ว่าผิวไหนเป็นริมฝีปากบน ทุกหน้า ไม่ใช่เฉพาะ G–J
      (w.setCoat = m),
      (w.setWear = (v) => {
        ((d.uPat.value = v.body ? v.body.pat : 0), (d.uDeco.value = v.body?.deco ?? 0), v.body?.deco && typeof ccsDecoSet == "function" && ccsDecoSet(d, v.body.deco),
          v.body && (d.uShirt.value.set(v.body.c1), d.uShirt2.value.set(v.body.c2)),
          (d.uShoeOn.value = v.feet ? 1 : 0),
          v.feet && d.uShoe.value.set(v.feet),
          (d.uShoeStyle.value = v.shoeStyle ?? 0));
      }),
      (w.ud = d),
      (w.coatUni = f),
      (w.setDirt = (v) => {
        d.uDirt.value = v;
      }),
      (w.setWet = (v, y) => {
        ((d.uWet.value = v), (d.uWetY.value = y));
      }),
      (w.setFurFlat = (v) => {
        d.uFurFlat.value = v;
      }),
      (w.tongue = E),
      o)
    ) {
      let v = { head: new J(), neck: new J(), eyes: new J(), face: new J(), back: new J() };
      {
        let T = p.geometry.attributes.position,
          A = 32,
          F = new Array(A).fill(0),
          C = s.zB - 0.1,
          P = s.zF + 0.1;
        for (let I = 0; I < T.count; I++) {
          let k = T.getX(I),
            D = T.getY(I),
            L = T.getZ(I);
          if (Math.abs(k) > 0.06 || L < C || L > P) continue;
          let q = Math.min(A - 1, Math.floor(((L - C) / (P - C)) * A));
          D > F[q] && (F[q] = D);
        }
        {
          let I = [0, 1, 2, 3].map(() => ({ x: 0, z: 0, n: 0, x0: 9, x1: -9, z0: 9, z1: -9, y0: 9 }));
          for (let D = 0; D < T.count; D++) {
            let L = T.getY(D);
            if (L > s.hip * 0.16) continue;
            let q = T.getX(D),
              $ = T.getZ(D),
              te = ($ > s.zMid ? 0 : 2) + (q > 0 ? 1 : 0),
              Y = I[te];
            ((Y.x += q),
              (Y.z += $),
              Y.n++,
              (Y.x0 = Math.min(Y.x0, q)),
              (Y.x1 = Math.max(Y.x1, q)),
              (Y.z0 = Math.min(Y.z0, $)),
              (Y.z1 = Math.max(Y.z1, $)),
              (Y.y0 = Math.min(Y.y0, L)));
          }
          w.paws = I.map((D, L) => ({
            x: D.n ? D.x / D.n : 0,
            z: D.n ? D.z / D.n : 0,
            w: D.x1 - D.x0,
            d: D.z1 - D.z0,
            y0: D.y0,
            front: L < 2,
            side: L % 2 ? 1 : -1,
          }));
          let k = [];
          for (let D = 0; D < 4; D++) {
            let L = new J();
            ((L.matrixAutoUpdate = !1), p.add(L), k.push(L));
          }
          w.pawSlots = k;
          // v149: แกนกลางขาทั้ง 4 ที่ 2 ระดับความสูง (ใช้ขยายขาให้อวบหนาจากแกนขาของตัวเอง)
          for (let q = 0; q < 4; q++) {
            let lv = [0.12, 0.6].map((hh) => {
              let sx = 0, sz = 0, sn = 0;
              for (let D = 0; D < T.count; D++) {
                let yy = T.getY(D);
                if (Math.abs(yy - s.hip * hh) > s.hip * 0.06) continue;
                let xx = T.getX(D), zz = T.getZ(D);
                if (((zz > s.zMid ? 0 : 2) + (xx > 0 ? 1 : 0)) !== q || Math.abs(xx) < 0.03 * s.H) continue;
                ((sx += xx), (sz += zz), sn++);
              }
              return sn ? [sx / sn, sz / sn] : [w.paws[q].x, w.paws[q].z];
            });
            l.uLegA.value[q].set(lv[0][0], lv[0][1], lv[1][0], lv[1][1]);
          }
        }
        w.backY = (I) => F[Math.max(0, Math.min(A - 1, Math.floor(((I - C) / (P - C)) * A)))];
      }
      let _ = s.H / 1.15;
      (v.head.position.set(-0.08 * _, 1.12 * _, 0.42 * _),
        (v.head.rotation.y = -0.33),
        v.neck.position.set(-0.03 * _, 0.71 * _, 0.33 * _),
        (v.neck.rotation.x = -0.69));
      let S = -0.33,
        M = s.H / 1.15;
      (v.eyes.position.set(-0.214 * M, 0.934 * M, 0.55 * M),
        (v.eyes.rotation.y = S),
        v.face.position.set(-0.235 * M, 0.835 * M, 0.62 * M),
        (v.face.rotation.y = S));
      if (s.headFix) for (let T of ["head", "eyes", "face"]) ccsHeadFixObj(s.headFix, v[T]);   // v148: หัวหันตรงแล้ว → ของบนหัว/หน้าตรงตาม
      s.headFix && (v.head.position.y += 0.08 * _, (v.head.position.z -= 0.05 * _));          // หัวกลมฟูสูงขึ้น → หมวกขึ้นไปนั่งบนกระหม่อม ไม่จมหัว/ไม่ทิ่มหน้า
      for (let T in v) (p.add(v[T]), (v[T].userData.b0 = v[T].position.clone()), (v[T].userData.q0 = v[T].quaternion.clone()));   // v188: ตำแหน่งตั้งต้นของช่องใส่ของ (ใช้จัดหมวก/แว่นให้พอดีหัว)
      w.slots = v;
      ccsSafe(ccsWhisk377, w);
    }
    return w;
  }
  var dp = null;
  async function Po(i) {
    return h7(await d7(i));
  }
  function h7(i) {
    let e = [];
    i.scene.traverse((t) => {
      t.isLight && e.push(t);
    });
    for (let t of e) t.removeFromParent();
    return i;
  }
  async function d7(i) {
    if (i.startsWith("data:")) {
      let e = i.slice(i.indexOf(",") + 1),
        t = atob(e),
        n = new Uint8Array(t.length);
      for (let s = 0; s < t.length; s++) n[s] = t.charCodeAt(s);
      return new s0().setMeshoptDecoder(Ng).parseAsync(n.buffer, "");
    }
    return new s0().setMeshoptDecoder(Ng).loadAsync(i);
  }
  var f7 = 8;
  function u7(i, e) {
    let t = i.getAttribute("color"),
      n = t.count,
      s = new Float32Array(n * 3),
      o = e.map((a) => new ae(a));
    for (let a = 0; a < n; a++) {
      let c = Math.min(f7 - 1, Math.round((t.getX(a) * (t.normalized ? 1 : 0.00392156862745098) * 255) / 25)),
        l = o[c];
      ((s[a * 3] = l.r), (s[a * 3 + 1] = l.g), (s[a * 3 + 2] = l.b));
    }
    let r = new qe();
    return (
      r.setAttribute("position", i.getAttribute("position")),
      r.setAttribute("normal", i.getAttribute("normal")),
      i.index && r.setIndex(i.index),
      r.setAttribute("color", new Je(s, 3)),
      r
    );
  }
  function p7(i) {
    let e = dp.parts,
      t = [i.fur, 1971732, 5913122, i.pants, i.hat ?? 15909424, i.shirt, 8378088, i.belly],
      n = new X({ vertexColors: !0, roughness: 0.7, metalness: 0 }),
      s = new J(),
      o = new J(),
      r = new J();
    s.add(o);
    let a = (f, d) => {
        let u = new R(u7(f, t), n);
        if (((u.castShadow = !0), (u.receiveShadow = !0), !d)) return (o.add(u), u);
        let p = new J();
        return (p.position.copy(d), u.position.copy(d).multiplyScalar(-1), p.add(u), o.add(p), p);
      },
      c = dp.H / 2.098;
    a(e.body);
    let l = [a(e.armL, new H(-0.27 * c, 1.4 * c, 0)), a(e.armR, new H(0.27 * c, 1.4 * c, 0))],
      h = [a(e.legL, new H(-0.1 * c, 0.74 * c, 0)), a(e.legR, new H(0.1 * c, 0.74 * c, 0))];
    return (
      r.position.set(0, 1.75 * c, 0),
      o.add(r),
      s.scale.setScalar(i.scale ?? 1),
      {
        root: s,
        body: o,
        head: r,
        legs: h,
        arms: l,
        eyes: [],
        quad: !1,
        t: Math.random() * 10,
        blink: Math.random() * 3,
        yaw: 0,
        height: dp.H * (i.scale ?? 1),
      }
    );
  }
  var fp = [];
  function m7(i) {
    let e = fp[i % fp.length],
      t = kc(e.scene),
      n = (p) => {
        let m = Math.sin((i + 1) * 91.7 + p * 13.3) * 43758.5;
        return m - Math.floor(m);
      },
      s = [0, n(1), n(2), n(3)],
      o = n(4);
    t.traverse((p) => {
      let m = p;
      if (!m.isMesh) return;
      ((m.castShadow = !0), (m.receiveShadow = !0), (m.frustumCulled = !1));
      let E = m.name.toLowerCase(),
        g = /hair/.test(E)
          ? 3
          : /pants|shorts|skirt|trousers/.test(E)
            ? 2
            : /shirt|jacket|vest|outwear|top|dress|costume|coat|suit|hat/.test(E)
              ? 1
              : 0;
      if (!g || i < fp.length) return;
      let y = m.material.clone();
      m.material = y;
      let x = g === 3 ? 0 : s[g] * Math.PI * 2,
        b = g === 3 ? 0.35 + o * 0.9 : 1;
      y.onBeforeCompile = (w) => {
        ((w.uniforms.uHue = { value: x }),
          (w.uniforms.uDarken = { value: b }),
          (w.fragmentShader =
            `uniform float uHue, uDarken;
` +
            w.fragmentShader.replace(
              "#include <map_fragment>",
              `#include <map_fragment>
        { vec3 c = diffuseColor.rgb; float cs = cos(uHue), sn = sin(uHue);
          mat3 H = mat3(0.299 + 0.701 * cs + 0.168 * sn, 0.587 - 0.587 * cs + 0.330 * sn, 0.114 - 0.114 * cs - 0.497 * sn,
                        0.299 - 0.299 * cs - 0.328 * sn, 0.587 + 0.413 * cs + 0.035 * sn, 0.114 - 0.114 * cs + 0.292 * sn,
                        0.299 - 0.300 * cs + 1.250 * sn, 0.587 - 0.588 * cs - 1.050 * sn, 0.114 + 0.886 * cs - 0.203 * sn);
          diffuseColor.rgb = clamp(c * H, 0.0, 1.0) * uDarken; }`,
            )));
      };
    });
    let r = new J(),
      a = new J(),
      c = new J();
    (r.add(a), a.add(t), (c.position.y = 1.7), a.add(c));
    let l = new dr(t),
      h = {};
    for (let p of e.clips) h[p.name] = l.clipAction(p);
    let f = "",
      d = {
        mixer: l,
        mood: Math.random() < 0.25 ? "happy" : "idle",
        set: (p, m) => {
          let E = h[p] ?? h.idle;
          if ((p === "walk" && E && (E.timeScale = Math.max(0.7, Math.min(1.6, m / 1.6))), f === p || !E)) return;
          let g = h[f];
          (E.reset().setEffectiveWeight(1).fadeIn(0.25).play(), g && g.fadeOut(0.25), (f = p));
        },
      };
    l.update(Math.random() * 3);
    let u = {
      root: r,
      body: a,
      head: c,
      legs: [],
      arms: [],
      eyes: [],
      quad: !1,
      t: Math.random() * 10,
      blink: 9,
      yaw: 0,
      height: 1.75,
    };
    return ((u.person = d), d.set("idle", 0), u);
  }
  var up = {};
  async function $g(i) {
    try {
      let e = await Po(i);
      for (let t of e.scene.children) {
        let n = t.name.split("_")[0].toLowerCase(),
          s = e.animations
            .filter((o) => o.name.toLowerCase().startsWith(n))
            .map((o) => {
              let r = o.clone();
              return ((r.name = o.name.split("_").pop().toLowerCase()), r);
            });
        up[n] = { rig: t, clips: s };
      }
      return Object.keys(up);
    } catch (e) {
      return (console.warn("animals", e), []);
    }
  }
  var Xg = (i) => !!up[i];
  function Yg(i, e) {
    let t = up[i],
      n = kc(t.rig);
    (n.position.set(0, 0, 0), n.updateMatrixWorld(!0));
    let s = new mt().setFromObject(n),
      o = e / Math.max(0.01, s.max.y - s.min.y);
    (n.scale.multiplyScalar(o),
      (n.position.y = -s.min.y * o),
      n.traverse((p) => {
        let m = p;
        m.isMesh && ((m.castShadow = !0), (m.receiveShadow = !0), (m.frustumCulled = !1));
      }));
    let r = new J(),
      a = new J(),
      c = new J();
    (r.add(a), a.add(n), (c.position.y = e), a.add(c));
    let l = new dr(n),
      h = {};
    for (let p of t.clips) h[p.name] = l.clipAction(p);
    let f = "",
      d = {
        mixer: l,
        mood: h.eat && Math.random() < 0.5 ? "eat" : "idle",
        set: (p, m) => {
          let E = p;
          p === "walk" && m > 3.2 && h.run && (E = "run");
          let g = h[E] ?? h.idle;
          if (
            !g ||
            (E === "walk" && (g.timeScale = Math.max(0.6, Math.min(1.8, m / 1.3))),
            E === "run" && (g.timeScale = Math.max(0.7, Math.min(1.6, m / 4.5))),
            f === E)
          )
            return;
          let y = h[f];
          (g.reset().fadeIn(0.2).play(), y && y.fadeOut(0.2), (f = E));
        },
      };
    l.update(Math.random() * 2);
    let u = {
      root: r,
      body: a,
      head: c,
      legs: [],
      arms: [],
      eyes: [],
      quad: !0,
      t: Math.random() * 10,
      blink: 9,
      yaw: 0,
      height: e,
    };
    return ((u.person = d), d.set("idle", 0), u);
  }
  var ko = null;
  async function Dy(i) {
    try {
      return ((ko = (await Po(i)).scene), g7(ko), !0);
    } catch (e) {
      return (console.warn("cute", e), !1);
    }
  }
  function g7(i) {
    i.updateMatrixWorld(!0);
    let e = new Oe().copy(i.matrixWorld).invert(),
      t = new mt(),
      n = new H(),
      s = new H(),
      o = [];
    i.traverse((r) => {
      let a = r;
      a.isMesh &&
        (t.setFromObject(a).applyMatrix4(e),
        !t.isEmpty() &&
          (t.getCenter(n),
          t.getSize(s),
          (n.y > 2.2 || n.y < -0.5 || Math.hypot(n.x, n.z) > 1.2 || Math.max(s.x, s.y, s.z) > 2.2) && o.push(a)));
    });
    for (let r of o) r.removeFromParent();
    o.length &&
      console.info(
        "cute: ตัดชิ้นลอย",
        o.map((r) => r.name).join(","),
      );
  }
  var mr = () => !!ko,
    Jn = (i, e) => i[Math.floor(e * i.length) % i.length],
    Ji = (i, e, t) => Array.from({ length: t - e + 1 }, (n, s) => `${i}${String(e + s).padStart(2, "0")}`),
    E7 = ["Usual_01", "Usual_02", "Happy_01", "Happy_02", "Neutral_01", "Neutral_02"],
    b7 = [
      "Love_01",
      "Surpriced_01",
      "Surpriced_02",
      "Tongue_01",
      "Confuse_01",
      "Sad_01",
      "Shout_01",
      "Evil_01",
      "Angry_01",
      "Cry_01",
      "Evil_02",
      "Sad_02",
    ],
    x7 = [
      [1, 3],
      [2, 4],
      [4, 4],
      [5, 4],
      [6, 2],
      [7, 3],
      [8, 2],
      [9, 5],
      [10, 5],
      [11, 6],
      [12, 3],
      [13, 2],
      [14, 3],
    ].map(([i, e]) => Ji(`Costume_${i}_`, 1, e)),
    y7 = Ji("Hat_", 1, 59).filter((i) => !["Hat_45", "Hat_52", "Hat_57"].includes(i)),
    M7 = [
      "Glasses_01",
      "Glasses_03",
      "Glasses_08",
      "Glasses_11",
      "Glasses_18",
      "Glasses_19",
      "Glasses_20",
      "Glasses_21",
    ];
  function Hh(i, e = !1) {
    let t = (a) => {
        let c = Math.sin((i + 1) * 78.233 + a * 12.9898) * 43758.5453;
        return c - Math.floor(c);
      },
      n =
        t(1) < 0.86
          ? Jn(["09", "10", "11", "12", "13"], t(2))
          : Jn(["01", "02", "03", "04", "05", "06", "07", "08", "14", "15", "16"], t(2)),
      s = t(3) < 0.5,
      o = `${s ? "Female" : "Male"}_Emotion_${t(4) < 0.82 ? Jn(E7, t(5)) : Jn(b7, t(5))}`,
      r = [`Body_${n}`, `Ears_${n}`, o];
    if (!e && t(9) < 0.12) {
      let a = Jn(x7, t(10));
      return [...r, ...a, Jn(Ji("Shoe_Sneakers_", 1, 15), t(11))];
    }
    if ((r.push(Jn(s ? Ji("Hairstyle_Female_", 1, 12) : Ji("Hairstyle_Male_", 1, 18), t(6))), t(7) < 0.14))
      r.push(Jn(Ji("Outfit_", 1, 9), t(8)));
    else {
      r.push(Jn(Ji("Outwear_", 1, 56), t(8)));
      let a = t(20) < 0.2;
      (r.push(Jn(a ? Ji("Shorts_", 1, 3) : Ji("Pants_", 1, 15), t(21))),
        a && t(22) < 0.6 && r.push(Jn(Ji("Socks_", 1, 3), t(23))));
    }
    return (
      r.push(t(12) < 0.75 ? Jn(Ji("Shoe_Sneakers_", 1, 15), t(13)) : Jn(Ji("Shoe_Slippers_", 1, 7), t(13))),
      t(14) < 0.38 ? r.push(Jn(y7, t(15))) : t(14) < 0.45 && r.push("Headphones_02"),
      t(16) < 0.28 && r.push(Jn(M7, t(17))),
      !s && t(18) < 0.22 && r.push(t(19) < 0.8 ? Jn(Ji("Mustache_", 1, 15), t(24)) : Jn(Ji("Beard_", 1, 3), t(24))),
      s && t(25) < 0.3 && r.push("Earrings_01"),
      t(26) < 0.08 && r.push(Jn(Ji("Gloves_", 1, 12), t(27))),
      !e && t(28) < 0.03 && r.push(Jn(["Clown_nose_01", "Bandage_01", "Mask_01", "Mask_02"], t(29))),
      r
    );
  }
  var T7 = new At(),
    w7 = new At(),
    v7 = new H(1, 0, 0),
    R7 = new H(0, 0, 1),
    _7 = new H(0, 1, 0),
    By = 0,
    vh = null;
  // v390: ท่าเดินวนรอบ เฟรมสุดท้ายไม่ตรงกับเฟรมแรก (แขนซ้ายห่างกัน 30 องศา) แขนชาวเมืองเลยกระตุกทุกก้าวที่วนรอบ → ค่อย ๆ เกลี่ยช่วงท้ายให้ต่อกับต้นพอดี
  function ccsLoopQ(ts, o, D) {
    const N = ts.length; if (N < 2) return [ts, o]; const t = Array.from(ts), v = Array.from(o), q = new At(), a = new At().fromArray(v, 0), b = new At().fromArray(v, N * 4 - 4); if (a.dot(b) < 0) a.set(-a.x, -a.y, -a.z, -a.w); if (2 * Math.acos(Math.min(1, a.dot(b))) < .01) return [ts, o];
    const put = (T, x) => { t.push(T); v.push(x.x, x.y, x.z, x.w); }, tl = t[N - 1];
    if (tl < D - .05) { const t0 = Math.max(tl, D - 1.2); t0 > tl + .02 && put(t0, b); for (let k = 1; k <= 8; k++) { const u = k / 8; put(t0 + (D - t0) * u, q.slerpQuaternions(b, a, u * u * (3 - 2 * u))); } return [t, v]; }   // ช่วงท้ายค้างท่าเดิมไว้ → ใช้ช่วงนั้นค่อย ๆ กลับไปท่าแรก
    const d = b.clone().invert().multiply(a), id = new At(), e = new At(), t0 = tl - Math.min(1.2, tl * .45);
    for (let i = 1; i < N; i++) { const u = (t[i] - t0) / (tl - t0); u > 0 && q.fromArray(o, i * 4).multiply(e.slerpQuaternions(id, d, u * u * (3 - 2 * u))).normalize().toArray(v, i * 4); }
    return [t, v];
  }
  function S7() {
    if (vh) return vh;
    vh = {};
    for (let [i, e] of Object.entries(xy)) {
      let t = [];
      for (let [n, [s, o]] of Object.entries(e.t)) {
        const q9 = i === "look" && /Hips|Leg|Foot|Toe/.test(n) && xy.idle?.t?.[n]; q9 && ([s, o] = n.endsWith(".position") ? [[0], q9[1].slice(0, 3)] : ccsLoopQ(q9[0], q9[1], xy.idle.d));   // v391: ท่าดีใจของเดิมมีจังหวะเตะขาซ้ายขึ้นหลัง 150 องศา ชาวเมืองกับคนขายเลยขาดีด → ช่วงล่างใช้ท่ายืนปกติ ขยับแค่ช่วงบน
        if (n.endsWith(".quaternion")) t.push(new Fs(n, ...(i === "jump" ? [s, o] : ccsLoopQ(s, o, e.d))));
        else {
          let r = o.slice();
          for (let a = 0; a < r.length; a += 3) ((r[a] = o[0]), (r[a + 2] = o[2]));
          t.push(new zs(n, s, r));
        }
      }
      vh[i] = new to(i, e.d, t);
    }
    return vh;
  }
  function Zr(i, e = 1.5) {
    let t = i ?? Hh(By++ * 7 + 3),
      n = kc(ko),
      s = t.find((S) => S.includes("_Emotion_")) ?? "",
      o = s.startsWith("Female") ? "Female_Emotion_" : "Male_Emotion_",
      r = s
        ? ["Surpriced_01", "Shout_01", "Happy_01", "Happy_02", "Love_01"].map((S) => o + S).filter((S) => S !== s)
        : [],
      a = new Set([...t, ...r]),
      c = [];
    n.traverse((S) => {
      if (S.isBone) return;
      let M = S;
      if (!M.isMesh) return;
      (a.has(M.name) ? M.name : a.has(M.parent?.name ?? "") ? M.parent.name : "")
        ? ((M.castShadow = !0), (M.receiveShadow = !0), (M.frustumCulled = !1))
        : c.push(M);
    });
    for (let S of c) S.removeFromParent();
    ccsSafe(() => ccsHairUnder(n, t));   // v380: ผมไม่ทะลุหมวก
    ccsSafe(() => ccsBodyIn(n, t));   // v380: ตัวไม่ทะลุเสื้อผ้า
    n.updateMatrixWorld(!0);
    let l = e / 1.16;
    n.scale.setScalar(l);
    let h = new J(),
      f = new J(),
      d = new J();
    (h.add(f), f.add(n), (d.position.y = e), f.add(d));
    let u = new At(),
      p = {};
    (n.updateMatrixWorld(!0),
      n.getWorldQuaternion(u).invert(),
      n.traverse((S) => {
        let M = S;
        if (
          !M.isBone ||
          !/^(LeftArm|RightArm|LeftForeArm|RightForeArm|LeftUpLeg|RightUpLeg|LeftLeg|RightLeg|Spine|Head|Hips)$/.test(
            M.name,
          ) ||
          p[M.name]
        )
          return;
        let T = new At();
        (M.parent.getWorldQuaternion(T),
          T.premultiply(u),
          (p[M.name] = { b: M, rest: M.quaternion.clone(), pq: T, pqi: T.clone().invert() }));
      }));
    let m = new dr(n),
      E = {};
    for (let [S, M] of Object.entries(S7())) E[S] = m.clipAction(M);
    let g = "",
      y = (S) => {
        if (g === S || !E[S]) return;
        let M = E[S],
          T = E[g];
        (M.reset().setEffectiveWeight(1).fadeIn(0.25).play(), T && T.fadeOut(0.25), (g = S));
      },
      x = {
        mixer: m,
        mood: Math.random() < 0.3 ? "happy" : "idle",
        set: (S, M) => {
          if (S === "walk") {
            let T = M > 2.6;
            (y(T ? "run" : "walk"),
              (E[g].timeScale = T ? Math.min(1.4, M / 3.2) : Math.max(0.7, Math.min(1.5, M / 1.5))));
          } else y(S === "happy" ? "look" : "idle");
        },
      };
    (x.set("idle", 0), m.update(Math.random() * 4));
    let b = {
      root: h,
      body: f,
      head: d,
      legs: [],
      arms: [],
      eyes: [],
      quad: !1,
      t: Math.random() * 10,
      blink: 9,
      yaw: 0,
      height: e,
    };
    ((b.person = x), (b.bones = p));
    let w = {};
    n.traverse((S) => {
      let M = S;
      if (!M.isMesh) return;
      let T = a.has(M.name) ? M.name : (M.parent?.name ?? "");
      T.includes("_Emotion_") && (w[T] ?? (w[T] = [])).push(M);
    });
    let v = (S) => {
      w[S] || (S = s);
      for (let M in w) for (let T of w[M]) T.visible = M === S;
    };
    v(s);
    let _ = {
      talk: 0,
      t: 0,
      nx: 0,
      open: !1,
      of: s,
      cur: s,
      smileT: 4 + Math.random() * 8,
      smile: 0,
      sf: s,
      update(S) {
        if (!s) return;
        _.t += S;
        let M = s;
        (_.talk > 0
          ? ((_.talk -= S),
            (_.nx -= S),
            _.nx <= 0 &&
              ((_.open = !_.open),
              (_.nx = _.open ? 0.28 + Math.random() * 0.22 : 0.32 + Math.random() * 0.35),
              (_.of = Math.random() < 0.75 ? o + "Happy_02" : o + "Surpriced_01")),
            (M = _.open && _.talk > 0.25 ? _.of : s.includes("Happy") ? s : o + "Happy_01"))
          : ((_.smileT -= S),
            _.smileT <= 0 &&
              ((_.smile = 1.2 + Math.random() * 1.5),
              (_.smileT = 5 + Math.random() * 9),
              (_.sf = o + ["Happy_01", "Happy_02", "Love_01"][Math.floor(Math.random() * 3)])),
            _.smile > 0 && ((_.smile -= S), (M = _.sf))),
          M !== _.cur && ((_.cur = M), v(M)));
      },
    };
    b.root && (b.root.userData.ccsPeople = 1);   // v351: ชาวเมืองทุกคนใช้รูปทรง/วัสดุชุดเดียวกัน ห้ามทิ้งตามฉากมินิเกม
    ccsSafe(hdAdd, b);   // v382: มือปั้นใหม่ตอนอยู่ใกล้
    return ((b.face = _), b);
  }
  function Zg(i, e = 2.4) {
    let t = i.face;
    t && (t.talk = Math.max(t.talk, e));
  }
  function Ah(i, e) {
    let t = i.person;
    t && (t.mood = e);
  }
  function r0(i, e, t = "bottom") {
    let n = new J();
    if (!ko) return n;
    let s = null;
    if (
      (ko.traverse((f) => {
        !s && f.isMesh && (f.name === i || f.parent?.name === i) && (s = f);
      }),
      !s)
    )
      return n;
    let o = s,
      r = new R(o.geometry, o.material);
    ((r.castShadow = !0), o.geometry.computeBoundingBox());
    let a = o.geometry.boundingBox,
      c = a.getCenter(new H()),
      l = a.getSize(new H()),
      h = e / Math.max(0.01, l.x);
    return (
      r.scale.setScalar(h),
      r.position.set(-c.x * h, (t === "bottom" ? -a.min.y : -c.y) * h, -c.z * h),
      n.add(r),
      n
    );
  }
  var Oy = {   // v386: ร็อตไวเลอร์ โดเบอร์แมน พิทบูล ลาบราดอร์ ชิวาวา ปั้นใหม่แล้ว (68m) ไม่โหลดไฟล์เดิม
      redpanda: {
        rot: [-Math.PI / 2, 0, 0],
        h: 0.5,
        legTop: 0.36,
        pat: 6,
        name: "แพนด้าแดง",
      },
    },
    pp = {};
  async function Ny(i) {
    return (
      await Promise.all(
        Object.entries(Oy).map(async ([e, t]) => {
          try {
            let n = await Po(i(e)),
              s = null;
            if (
              (n.scene.traverse((l) => {
                !s && l.isMesh && (s = l);
              }),
              !s)
            )
              return;
            let o = s.geometry.clone();
            n.scene.updateMatrixWorld(!0);
            for (let l of Object.keys(o.attributes)) l !== "position" && o.deleteAttribute(l);
            if (o.attributes.position.normalized || !(o.attributes.position.array instanceof Float32Array)) {
              let l = o.attributes.position,
                h = new Float32Array(l.count * 3);
              for (let f = 0; f < l.count; f++)
                ((h[f * 3] = l.getX(f)), (h[f * 3 + 1] = l.getY(f)), (h[f * 3 + 2] = l.getZ(f)));
              o.setAttribute("position", new Je(h, 3));
            }
            (o.applyMatrix4(s.matrixWorld),
              o.rotateX(t.rot[0]),
              o.rotateY(t.rot[1]),
              o.rotateZ(t.rot[2]),
              o.computeBoundingBox());
            let r = o.boundingBox,
              a = r.getCenter(new H());
            (o.translate(-a.x, -r.min.y, -a.z), o.computeBoundingBox(), (r = o.boundingBox));
            let c = t.h / (r.max.y - r.min.y);
            (o.scale(c, c, c),
              o.computeBoundingBox(),
              (r = o.boundingBox),
              o.computeVertexNormals(),
              (pp[e] = { geo: o, H: r.max.y, L: r.max.z - r.min.z, W: r.max.x - r.min.x }));
          } catch (n) {
            console.warn("beast", e, n);
          }
        }),
      ),
      Object.keys(pp)
    );
  }
  var Kg = (i) => !!pp[i],
    H7 = `
  vec3 beastColor(vec3 o){ // o = (x/W, y/H, z/L) โดย z>0 = หัว
    float h = o.y, f = o.z, s = o.x;
    if (uPat == 0) { vec3 c = vec3(0.07,0.06,0.06); vec3 tan = vec3(0.62,0.34,0.14);
      float t = step(h, 0.16) + step(0.42, f) * step(0.48, h) * step(h, 0.78) + step(0.28, f) * step(0.34, h) * step(h, 0.5) * step(abs(s), 0.18);
      return mix(c, tan, clamp(t, 0.0, 1.0)); }
    if (uPat == 1) { vec3 c = vec3(0.42,0.44,0.5); float w = step(0.2, f) * step(0.12, h) * step(h, 0.56) * step(abs(s), 0.22) + step(h, 0.07); return mix(c, vec3(0.95,0.93,0.9), clamp(w,0.0,1.0)); }
    if (uPat == 2) { vec3 c = vec3(0.88,0.7,0.42); return mix(c, vec3(0.12,0.08,0.06), step(0.485, f) * step(0.55, h)); }
    if (uPat == 3) { vec3 c = vec3(0.86,0.6,0.34); return mix(c, vec3(0.97,0.88,0.74), step(h, 0.42) * step(abs(s), 0.25)); }
    if (uPat == 4) { vec3 c = vec3(0.45,0.25,0.12); c = mix(c, vec3(0.16,0.1,0.07), step(h, 0.18)); c = mix(c, vec3(0.05), step(h, 0.035)); c = mix(c, vec3(0.1,0.07,0.05), step(0.18, f) * step(0.72, h) * step(abs(s), 0.12)); return c; }
    if (uPat == 5) { vec3 c = vec3(0.93,0.88,0.79); float n = sin(o.x*31.0+o.y*17.0)*sin(o.z*23.0+o.y*11.0); return mix(c, vec3(0.62,0.44,0.28), step(0.55, n) * step(0.2, h)); }
    if (uPat == 6) { vec3 c = vec3(0.74,0.3,0.12); c = mix(c, vec3(0.12,0.07,0.05), step(h, 0.34)); c = mix(c, vec3(0.97,0.95,0.92), step(0.4, f) * step(0.55, h) * step(0.06, abs(s)) * 0.85); c = mix(c, vec3(0.5,0.18,0.08), step(f, -0.3) * step(0.0, sin(f*70.0))); return c; }
    if (uPat == 7) { float st = sin(f*44.0 + sin(h*7.0)*1.8 + s*4.0); float leg = sin(h*80.0); float k = h < 0.42 ? step(0.0, leg) : step(0.15, st); k *= 1.0 - step(0.47, f) * step(0.62, h) * 0.6; return mix(vec3(0.96,0.95,0.92), vec3(0.06), k); }
    if (uPat == 8) { vec3 p = vec3(o.x*2.6, o.y*9.0, o.z*7.0); vec3 i = floor(p), fr = fract(p); float d = 9.0;
      for (int x=-1;x<=1;x++) for (int y=-1;y<=1;y++) for (int z=-1;z<=1;z++) { vec3 g = vec3(float(x),float(y),float(z)); vec3 r = g + fract(sin(vec3(dot(i+g,vec3(127.1,311.7,74.7)),dot(i+g,vec3(269.5,183.3,246.1)),dot(i+g,vec3(113.5,271.9,124.6))))*43758.5) - fr; d = min(d, dot(r,r)); }
      vec3 c = mix(vec3(0.62,0.34,0.12), vec3(0.97,0.88,0.64), smoothstep(0.22, 0.32, d)); return mix(c, vec3(0.97,0.9,0.72), step(h, 0.12)); }
    return vec3(0.8); }`;
  function Kr(i) {
    let e = pp[i],
      t = Oy[i],
      n = {
        uT: { value: Math.random() * 6 },
        uWalk: { value: 0 },
        uLegTop: { value: e.H * t.legTop },
        uCZ: { value: 0 },
        uDim: { value: new H(e.W, e.H, e.L) },
        uPat: { value: t.pat },
      },
      lu = ccsLifeUni(-e.L / 2, e.L / 2, e.H, e.H * t.legTop),
      s = new X({ roughness: 0.85, metalness: 0 });
    s.onBeforeCompile = (d) => {
      (Object.assign(d.uniforms, n, lu),
        (d.vertexShader =
          `uniform float uT, uWalk, uLegTop, uCZ; uniform vec3 uDim; varying vec3 vO;
${ccsLifeGL}
` +
          d.vertexShader.replace(
            "#include <begin_vertex>",
            `#include <begin_vertex>
      vO = vec3(position.x / uDim.x, position.y / uDim.y, position.z / uDim.z);
      { float w = smoothstep(uLegTop, uLegTop * 0.5, position.y);
        float front = step(uCZ, position.z), left = step(0.0, position.x);
        float off = abs(front - left) * 3.14159;
        float a = sin(uT + off) * 0.5 * uWalk; float d = max(0.0, uLegTop - position.y);
        transformed.z += d * sin(a) * w; transformed.y += d * (1.0 - cos(a)) * w * 0.4 + abs(sin(uT)) * 0.012 * uDim.y * uWalk;
        transformed = ccsLife(transformed); }`,
          )),
        (d.fragmentShader =
          `uniform int uPat; varying vec3 vO;
` +
          H7 +
          `
` +
          d.fragmentShader.replace(
            "vec4 diffuseColor = vec4( diffuse, opacity );",
            "vec4 diffuseColor = vec4( beastColor(vO), opacity );",
          )));
    };
    let o = new R(e.geo, s);
    ((o.castShadow = !0), (o.receiveShadow = !0));
    let r = new J(),
      a = new J(),
      c = new J();
    (r.add(a), a.add(o), (c.position.y = e.H), a.add(c));
    let l = 0,
      h = {
        mixer: {
          update: (d) => {
            ((n.uT.value += d * (l > 0.05 ? 3 + l * 2.2 : 0)),
              (n.uWalk.value += ((l > 0.05 ? 1 : 0) - n.uWalk.value) * Math.min(1, d * 6)));
          },
        },
        mood: "idle",
        set: (d, u) => {
          l = d === "walk" ? u : 0;
        },
      },
      f = { root: r, body: a, head: c, legs: [], arms: [], eyes: [], quad: !0, t: 0, blink: 9, yaw: 0, height: e.H, lu };
    return ((f.person = h), f);
  }
  // v109: สัตว์เลี้ยงโมเดลมีเท็กซ์เจอร์จริง (ลาบราดอร์ ฟาโรห์ แมว ลูกบูลด็อก) เดินด้วยการแกว่งขาในเชเดอร์แบบเดียวกับ Kr
  // ===== v131: ชีวิตชีวาของหมาทุกสายพันธุ์ (โมเดลจริง/โมเดลสร้าง) — หัวหัน/ก้ม/เอียง หางกระดิก/ชี้ นั่ง หมอบ โค้งชวนเล่น หายใจ + เห่าตามขนาดตัว =====
  // ทำงานในพิกัดโมเดล: +z = หัว (ทิศที่เดิน), y = สูง · uBox = (zmin, zmax, H, legTop)
  var ccsLifeGL = `
uniform mat4 uToM, uFromM; uniform vec4 uBox, uLHead, uLTail, uLPose;
vec3 ccsRotY(vec3 v, float a){ float c = cos(a), s = sin(a); return vec3(v.x*c + v.z*s, v.y, -v.x*s + v.z*c); }
vec3 ccsRotX(vec3 v, float a){ float c = cos(a), s = sin(a); return vec3(v.x, v.y*c - v.z*s, v.y*s + v.z*c); }
vec3 ccsRotZ(vec3 v, float a){ float c = cos(a), s = sin(a); return vec3(v.x*c - v.y*s, v.x*s + v.y*c, v.z); }
vec3 ccsLife(vec3 p){
  float L = max(0.05, uBox.y - uBox.x), H = uBox.z, lt = uBox.w, zs = (p.z - uBox.x) / L;
  float lg = clamp(p.y / max(0.01, lt), 0.0, 1.0);            // 0 ที่เท้า → 1 ที่ลำตัว
  // ท่าทาง: นั่ง (ก้นลง) · หมอบ (ทั้งตัวลง) · โค้งชวนเล่น (อกลง ก้นชี้)
  float rear = 1.0 - smoothstep(0.15, 0.6, zs), front = smoothstep(0.42, 0.85, zs);
  float drop = lt * (0.78 * uLPose.x * rear + 0.82 * uLPose.y + 0.6 * uLPose.z * front);
  p.y -= drop * lg;
  p.z += L * (0.14 * uLPose.x * rear * (1.0 - lg) + 0.12 * uLPose.y * (1.0 - lg) * (front * 2.0 - 1.0) * step(0.5, front + rear));
  p.y += H * 0.06 * uLPose.x * front * lg;
  p.x *= 1.0 + uLPose.w * smoothstep(0.25, 0.55, zs) * (1.0 - smoothstep(0.62, 0.75, zs)) * lg;   // หายใจ (อกขยาย)
  // หัว: หมุนรอบคอ
  float hw = smoothstep(0.66, 0.8, zs) * smoothstep(0.34 * H, 0.52 * H, p.y + drop * lg);
  vec3 pv = vec3(0.0, 0.62 * H - drop * front, uBox.x + 0.72 * L);
  vec3 q = p - pv; q = ccsRotZ(q, uLHead.z); q = ccsRotX(q, uLHead.y); q = ccsRotY(q, uLHead.x);
  p = mix(p, pv + q, hw);
  // หาง: กระดิกซ้าย-ขวา + ยก/ลด
  float tw = (1.0 - smoothstep(0.03, 0.16, zs)) * smoothstep(0.32 * H, 0.5 * H, p.y + drop * lg);
  vec3 pt = vec3(0.0, 0.6 * H - drop * rear, uBox.x + 0.1 * L);
  vec3 r = p - pt; r = ccsRotX(r, -uLTail.y); r = ccsRotY(r, uLTail.x);
  p = mix(p, pt + r, tw);
  return p;
}`;
  function ccsLifeUni(zmin, zmax, H, lt) {
    return {
      uToM: { value: new Oe() },
      uFromM: { value: new Oe() },
      uBox: { value: new Kt(zmin, zmax, H, lt) },
      uLHead: { value: new Kt() },
      uLTail: { value: new Kt() },
      uLPose: { value: new Kt() },
    };
  }
  // เสียงเห่าตามขนาดตัว (ตัวเล็กเสียงแหลม ตัวใหญ่เสียงทุ้ม) ดังเบาตามระยะห่างจากกล้อง
  var ccsBarkCd = 0;
  function ccsBarkAt(i, e, t = 1) {
    let n = _i();
    if (!n || !Dh || !i) return;
    let s = Lt.position.distanceTo(i);
    if (s > 22 || performance.now() < ccsBarkCd) return;
    ccsBarkCd = performance.now() + 2200; // ไม่ให้เห่ากันระงม
    let o = Math.max(0.62, Math.min(1.75, 1.32 - (e - 0.6) * 0.55)) * (0.95 + Math.random() * 0.1),
      r = 0.85 * Math.max(0.08, 1 - s / 22);
    for (let a = 0; a < t; a++) {
      let c = n.createBufferSource();
      ((c.buffer = Dh), (c.playbackRate.value = o * (a ? 0.97 : 1)));
      let l = n.createGain();
      l.gain.value = r * (a ? 0.85 : 1);
      let h = n.createStereoPanner ? n.createStereoPanner() : null;
      if (h) {
        let f = i.clone().sub(Lt.position),
          d = new H(1, 0, 0).applyQuaternion(Lt.quaternion);
        h.pan.value = Math.max(-0.8, Math.min(0.8, f.normalize().dot(d)));
        c.connect(l).connect(h).connect(n.destination);
      } else c.connect(l).connect(n.destination);
      c.start(n.currentTime + 0.01 + a * (0.28 / o), 0.1, 0.34);
    }
  }
  // สมองพฤติกรรม (ใช้กับหมา NPC/ในคอก/เพื่อนเดินตาม): สุ่มท่าเมื่อหยุด ตื่นเต้นเมื่อน้องเข้าใกล้
  var ccsLifeAct = [
    ["look", 3], ["sniff", 3], ["sit", 2.2], ["lie", 1.3], ["chin", 0.8], ["bow", 1], ["shake", 0.8], ["bark", 1.1], ["tilt", 1], ["yawn", 0.7], ["scratch", 0.7],
  ];
  function ccsLifeTick(i, e, t) {
    let n = i.life;
    if (!n) return;
    let s = t > 0.3,
      o = i.root.getWorldPosition(ccsLifeV),
      r = Le[0]?.pos,
      a = r ? Math.hypot(r.x - o.x, r.z - o.z) : 99,
      c = a < 3.2;
    n.t -= e;
    if(i.penAction)n.t=0;
    else if (s) (n.act !== "walk" && ((n.act = "walk"), (n.t = 0)));
    else if (n.t <= 0 || n.act === "walk") {
      // เลือกท่าใหม่: ถ้าน้องอยู่ใกล้ มักจะหันมามอง กระดิกหางแรง โค้งชวนเล่น หรือเห่าทัก
      let l = c ? [["happy", 5], ["bow", 2], ["bark", 1.6], ["sit", 1.5], ["tilt", 1.5]] : ccsLifeAct,
        h = l.reduce((d, u) => d + u[1], 0) * Math.random(),
        f = l[0][0];
      for (let [d, u] of l) if ((h -= u) <= 0) {
        f = d;
        break;
      }
      ((n.act = f), (n.t = { sit: 4 + Math.random() * 5, lie: 6 + Math.random() * 8, bow: 1.6, shake: 0.9, bark: 1.2, yawn: 1.8, scratch: 2.2, happy: 2.5 + Math.random() * 2 }[f] ?? 1.5 + Math.random() * 3), (n.at = 0), (n.side = Math.random() < 0.5 ? -1 : 1));
      f === "bark" && setTimeout(() => ccsBarkAt(i.root.getWorldPosition(new H()).setY(0.5), i.height * i.root.scale.y, 1 + (Math.random() < 0.5 ? 1 : 0)), 120);
    }
    n.at = (n.at ?? 0) + e;
    let l = i.penAction||n.act,
      h = i.penAction?i.t:n.at,
      f = c && r ? ccsWrapA(Math.atan2(r.x - o.x, r.z - o.z) - i.yaw) : 0,
      d = { hy: 0, hp: 0, hr: 0, wag: 0.25, wagS: 5, tu: 0.1, sit: 0, lie: 0, bow: 0, sh: 0 };
    switch (l) {
      case "walk":
        ((d.wag = 0.35), (d.wagS = 7), (d.tu = 0.25), (d.hp = Math.sin(i.t * 7) * 0.04));
        break;
      case "look":
        d.hy = (Math.sin(h * 0.9) > 0 ? 0.75 : -0.7) * n.side;
        break;
      case "eat":
      case "drink":
        d.hp=.91+.093*Math.sin(h*(l==="drink"?9:6));d.bow=.37;d.wag=.13;break;
      case "potty":
        d.sit=.84;d.hp=.23;d.wag=.035;break;
      case "sniff":
        ((d.hp = 0.8), (d.hy = Math.sin(h * 1.7) * 0.3), (d.wag = 0.15));
        break;
      case "sitrest":
      case "sit":
        ((d.sit = 1), (d.hp = -0.12), (d.hy = c ? f : Math.sin(h * 0.5) * 0.35), (d.wag = c ? 0.5 : 0.1), (d.wagS = 9));
        break;
      case "lie":
      case "chin":
        ((d.lie = 1), (d.hp = h > 3 ? 0.18 : 0), (d.hy = Math.sin(h * 0.3) * 0.3), (d.wag = 0.05), (d.tu = -0.2));
        break;
      case "bow":
        ((d.bow = 1), (d.hp = -0.25), (d.wag = 0.7), (d.wagS = 16), (d.tu = 0.6));
        break;
      case "shake":
        d.sh = Math.sin(h * 34) * 0.22 * Math.sin(Math.min(1, h / 0.9) * Math.PI);
        break;
      case "bark":
        ((d.hp = -0.25 - Math.abs(Math.sin(h * 11)) * 0.18), (d.tu = 0.5), (d.wag = 0.3), (d.hy = c ? f : 0));
        break;
      case "tilt":
        ((d.hr = 0.38 * n.side), (d.hy = c ? f : 0.1), (d.wag = 0.3));
        break;
      case "yawn":
        ((d.hp = -0.45 * Math.sin(Math.min(1, h / 1.8) * Math.PI)), (d.tu = 0));
        break;
      case "scratch":
        ((d.sit = 0.8), (d.hr = 0.25 * n.side), (d.hp = 0.1), (d.sh = Math.sin(h * 26) * 0.04));
        break;
      case "happy":
        ((d.hy = f), (d.hp = -0.1 + Math.sin(h * 6) * 0.05), (d.wag = 0.75), (d.wagS = 18), (d.tu = 0.6), (d.hop = Math.abs(Math.sin(h * 6)) * 0.04));
        break;
    }
    d.hy = Math.max(-0.85, Math.min(0.85, d.hy));
    let u = i.lu;
    if (u) {
      // โมเดลจริง/โมเดลสร้าง: ขับ uniform ของ shader
      let p = Math.min(1, e * 5),
        m = n.k ?? (n.k = { hy: 0, hp: 0, hr: 0, wag: 0, tu: 0, sit: 0, lie: 0, bow: 0 });
      for (let E in m) m[E] += (d[E] - m[E]) * (E === "sit" || E === "lie" || E === "bow" ? Math.min(1, e * 3) : p);
      ((n.wp = (n.wp ?? 0) + e * d.wagS),
        u.uLHead.value.set(m.hy, m.hp, m.hr, 0),
        u.uLTail.value.set(Math.sin(n.wp) * m.wag, m.tu, 0, 0),
        u.uLPose.value.set(m.sit, m.lie, m.bow, Math.sin(i.t * (l === "happy" || l === "bow" ? 9 : 2.2)) * 0.03),
        (i.body.rotation.z = d.sh),
        (i.body.position.y = d.hop ?? 0));
    } else if (i.uni && i.M) {
      // หมาที่มีระบบท่าทางอยู่แล้ว (เชาเชา/พุดเดิ้ล): ส่งชื่อท่าให้ระบบเดิม
      let p = i.pose ?? (i.pose = Gy()),
        m = { eat:"eat",drink:"drink",potty:"potty",look: "look", sniff: "sniff", sit: "sit", lie: "lie", chin: "chin", bow: "bow", shake: "shake", bark: "alert", tilt: "tilt", yawn: "yawn", scratch: "scratch", happy: "happy" }[l] ?? "none";
      s || (p.want !== m && ((p.want = m), (p.t = 0), (p.side = n.side ?? 1)));
      l === "bark" && i.uni.uJaw && (i.uni.uJaw.value = Math.abs(Math.sin(h * 11)) * 1.1);
    }
  }
  var ccsLifeV = new H();
  // v206: เลือกแบบหน้าเปรียบเทียบ — ?face=204 (โครงเดิม + แก้คาง) / ?face=205 (ปากจมูกใหญ่ขึ้น + แก้คาง) · จำไว้ในเครื่อง
  var ccsFaceV = null;
  function ccsFace205() {
    if (ccsFaceV === null) {
      let q = new URLSearchParams(location.search).get("face");
      try {
        q ? localStorage.setItem("ccsFace", q) : (q = localStorage.getItem("ccsFace"));
      } catch (e) {}
      ccsFaceV = q === "205";   // v211: หน้าแบบ v204 (โครงเดิม) เป็นค่าเริ่มต้น · ริมปากล่างเป็นสีขน
    }
    return ccsFaceV;
  }
  function ccsFaceChin() {
    return (ccsFaceChin.v ??= /face=chin/.test(location.search));
  }
  function ccsLifeOn(i) {
    // v204: เชาเชา/พุดเดิ้ล (มีระบบท่าเต็ม) ใช้สมองท่าว่างชุดเดียวกับตัวหลัก (hT) ทุกท่า — ไม่ใช้ชุดท่าย่อ 10 ท่านี้ทับ
    return (i && i.lu && !(i.uni && i.M) && (i.life ??= { act: "idle", t: Math.random() * 3 }), i);
  }
  function ccsTB(i, e = 0.42, t) {
    let n = vp[i];
    if (!n) return t ? t() : null;
    let s = n.clone(!0);
    (s.position.set(0, 0, 0), s.rotation.set(0, 0, 0), s.scale.setScalar(1), s.updateMatrixWorld(!0));
    let o = new mt().setFromObject(s),
      r = o.max.y,
      a = {
        uT: { value: Math.random() * 6 },
        uWalk: { value: 0 },
        uLegTop: { value: r * e },
        uCZ: { value: (o.min.z + o.max.z) / 2 },
        uHH: { value: r },
      },
      lu = ccsLifeUni(o.min.z, o.max.z, r, r * e);
    s.traverse((u) => {
      if (!u.isMesh) return;
      ((u.castShadow = !0), (u.receiveShadow = !0), (u.frustumCulled = !1));
      // v131: แปลงพิกัด mesh → พิกัดโมเดล (บางไฟล์มี transform ซ้อน) เพื่อให้ขา/หัว/หางขยับถูกจุด
      let tm = u.matrixWorld.clone(),
        fm = tm.clone().invert();
      let p = (Array.isArray(u.material) ? u.material : [u.material]).map((m) => {
        // v380: โมเดลที่มาแบบไม่รับแสง (แมว) → ให้รับแสงเหมือนตัวอื่น เดิมกลางคืนสว่างเรืองอยู่ตัวเดียว
        let E = m.isMeshBasicMaterial ? new X({ map: m.map, color: m.color, side: m.side, transparent: m.transparent, alphaTest: m.alphaTest, roughness: .93 }) : m.clone();
        m.isMeshBasicMaterial && !u.geometry.attributes.normal && u.geometry.computeVertexNormals();
        return (
          (E.onBeforeCompile = (g) => {
            (Object.assign(g.uniforms, a, lu, { uToM: { value: tm }, uFromM: { value: fm } }),
              (g.vertexShader =
                `uniform float uT, uWalk, uLegTop, uCZ, uHH;
${ccsLifeGL}
` +
                g.vertexShader.replace(
                  "#include <begin_vertex>",
                  `#include <begin_vertex>
      { vec3 pm = (uToM * vec4(position, 1.0)).xyz;
        float w = smoothstep(uLegTop, uLegTop * 0.45, pm.y);
        float front = step(uCZ, pm.z), left = step(0.0, pm.x);
        float off = abs(front - left) * 3.14159;
        float a = sin(uT + off) * 0.5 * uWalk; float d = max(0.0, uLegTop - pm.y);
        pm.z += d * sin(a) * w; pm.y += d * (1.0 - cos(a)) * w * 0.4 + abs(sin(uT)) * 0.012 * uHH * uWalk;
        pm = ccsLife(pm);
        transformed = (uFromM * vec4(pm, 1.0)).xyz; }`,
                )));
          }),
          (E.customProgramCacheKey = () => "ccsTB2"),
          E
        );
      });
      u.material = Array.isArray(u.material) ? p : p[0];
    });
    let c = new J(),
      l = new J(),
      h = new J();
    (c.add(l), l.add(s), (h.position.y = r), l.add(h));
    let f = 0,
      d = {
        mixer: {
          update: (u) => {
            ((a.uT.value += u * (f > 0.05 ? 3 + f * 2.2 : 0)), (a.uWalk.value += ((f > 0.05 ? 1 : 0) - a.uWalk.value) * Math.min(1, u * 6)));
          },
        },
        mood: "idle",
        set: (u, p) => {
          f = u === "walk" ? p : 0;
        },
      };
    return { root: c, body: l, head: h, legs: [], arms: [], eyes: [], quad: !0, t: 0, blink: 9, yaw: 0, height: r, person: d, lu };
  }
  var yy = new WeakMap();
  var CCS_COLTILT = 0.12;
  function Jg(i) {
    let e = i.slots;
    if (!e) return null;
    let t = e.neck.parent;
    if (!t || !t.geometry) return null;
    let n = t.geometry,
      s = yy.get(n);
    if (s) return s;
    let o = new R(n, new be({ side: Ke }));
    (o.updateMatrixWorld(!0), n.boundingSphere || n.computeBoundingSphere());
    let r = new Ls(),
      a = (P, I) => {
        (r.set(P, I.clone().normalize()), (r.far = 4));
        let k = r.intersectObject(o, !1)[0];
        return k ? k.point.clone() : null;
      };
    for (let P in e) e[P].updateMatrix();
    let c = (P, I) => I.clone().applyMatrix4(P.matrix),
      l = (P, I) => I.clone().applyMatrix4(P.matrix.clone().invert()),
      h = (P, I) => I.clone().applyQuaternion(P.quaternion),
      f = e.neck,
      d = [];
    let cT = (k) => (i.chowF ? k.applyAxisAngle(new H(1, 0, 0), CCS_COLTILT) : k);   // v190: เอียงวงปลอกคอ ด้านหน้าลงมาพาดอก (ไม่ลอยใต้เหนียง)
    for (let P = 0; P < 48; P++) {
      let I = (P / 48) * Math.PI * 2,
        k = cT(new H(Math.cos(I), Math.sin(I), 0)),
        D = h(f, k),
        L = f.position.clone().addScaledVector(D, 0.9),
        q = a(L, D.clone().negate());
      d.push(q ? Math.max(0.14, Math.min(0.46, 0.9 - q.distanceTo(L))) : null);
    }
    for (let P = 0; P < 48; P++)
      if (d[P] === null) {
        let I = 0,
          k = 0;
        for (let D of [P - 2, P - 1, P + 1, P + 2]) {
          let L = d[(D + 48) % 48];
          L !== null && ((I += L), k++);
        }
        d[P] = k ? I / k : 0.27;
      }
    let u = d;
    for (let P = 0; P < 3; P++) u = u.map((I, k) => (u[(k + 47) % 48] + u[k] * 2 + u[(k + 1) % 48]) / 4);
    let p = u.map((P, I) => {
        let k = (I / 48) * Math.PI * 2;
        return cT(new H(Math.cos(k), Math.sin(k), 0)).multiplyScalar(P + 0.014);
      }),
      m = 9,
      E = 7,
      g = [],
      y = [],
      x = [],
      b = [];
    for (let P = 0; P < m; P++) {
      let I = Math.round(30 + (P / (m - 1)) * 12);
      b.push(c(f, p[(I + 48) % 48]));
    }
    let v = c(f, p[36])
      .clone()
      .add(new H(0, -0.3, 0.03));
    let bz = [];
    for (let P = 0; P <= E; P++)
      for (let I = 0; I < m; I++) {
        let k = P / E,
          D = b[I].clone().lerp(v, k);
        if (P > 0) {
          let q = a(new H(D.x, D.y, D.z + 0.7), new H(0, 0, -1));
          if (i.chowF) {   // v190: บันดานาวางบนขนอก (สูงกว่าผิวเท่าความยาวขน) ทั้งผืน · ยิงไม่โดน → ตามแถวบน
            q && q.z > D.z - 0.3 ? (D.z = q.z + 0.036) : bz[I] !== void 0 && (D.z = bz[I] - 0.01);
            bz[I] = D.z;
          } else q && q.z > D.z - 0.25 && (D.z = Math.max(q.z + 0.012, D.z - 0.05));
        }
        P === 0 && (bz[I] = D.z);
        let L = l(f, D);
        (g.push(L.x, L.y, L.z), y.push(I / (m - 1), 1 - k));
      }
    for (let P = 0; P < E; P++)
      for (let I = 0; I < m - 1; I++) {
        let k = P * m + I,
          D = k + 1,
          L = k + m,
          q = L + 1;
        x.push(k, L, D, D, L, q);
      }
    // v350: ผ้ากันเปื้อน — คล้องคอด้านหลัง ผืนผ้าวางบนขนอกใต้คาง ชายล่างอยู่เหนือขาหน้า (ขยับขาแล้วผ้าไม่ยับ)
    let bib350 = null;
    if (i.chowF) {
      const cols = 21, rows = 17, uvs = [], ids = [], zz = [], pos = [], cx = c(f, p[36]).x, half = .205, y1 = .64, y0 = .285, fur = .058;
      for (let P = 0; P < rows; P++) for (let I = 0; I < cols; I++) {
        const k = P / (rows - 1), side = I / (cols - 1) * 2 - 1, D = new H(cx + side * half * bibHW351(k), y1 + .030 * side * side * (1 - k) + (y0 - y1) * k, 0);
        const q = a(new H(D.x, D.y, D.z + 1.6), new H(0, 0, -1)), up = P ? zz[(P - 1) * cols + I] : null, hit = q && q.z > .1 ? q.z + fur : null;
        D.z = up === null ? hit ?? .55 : Math.max(hit ?? -9, up - .016);   // ผ้าทิ้งตัวจากอก ไม่ยุบตามช่องระหว่างขา
        zz.push(D.z); pos.push(D);
      }
      for (let n0 = 0; n0 < 4; n0++) { const g0 = (yy0, x0) => pos[Math.max(0, Math.min(rows - 1, yy0)) * cols + Math.max(0, Math.min(cols - 1, x0))].z, nz = pos.map((_v, n1) => { const P = Math.floor(n1 / cols), I = n1 % cols; return (g0(P, I) * 2 + g0(P - 1, I) + g0(P + 1, I) + g0(P, I - 1) + g0(P, I + 1)) / 6; }); pos.forEach((v0, n1) => (v0.z = nz[n1])); }
      const out = [];
      for (let P = 0; P < rows; P++) for (let I = 0; I < cols; I++) { const L = l(f, pos[P * cols + I]); out.push(L.x, L.y, L.z); uvs.push(I / (cols - 1), 1 - P / (rows - 1)); }
      for (let P = 0; P < rows - 1; P++) for (let I = 0; I < cols - 1; I++) { const k = P * cols + I; ids.push(k, k + cols, k + 1, k + 1, k + cols, k + cols + 1); }
      const edge = pos.slice(0, cols).map((v0) => l(f, v0)), back = [];
      for (let I = 46; I <= 74; I += 2) { const r0 = p[I % 48]; back.push(r0.clone().setLength(r0.length() - .012)); }
      bib350 = { cols, rows, pos: new Float32Array(out), uv: new Float32Array(uvs), idx: ids, edge, strap: null };
      // v351: สายผ่านรอบคอโดยวางบนผิวขนจริง (ยิงหาผิวตัวน้องทุกช่วง) ไม่จมหายในขน
      const T0 = c(f, edge[0]).clone ? pos[0].clone() : null, T1 = pos[cols - 1].clone(), bk = back.map((v0) => c(f, v0)), way = [T1, ...bk, T0], ax = bk.reduce((s0, v0) => s0.add(v0), new H()).add(T0).add(T1).divideScalar(bk.length + 2), st = [];
      for (let I = 0; I < way.length - 1; I++) { const m0 = I === 0 || I === way.length - 2 ? 7 : 1; for (let q = 0; q < m0; q++) st.push(way[I].clone().lerp(way[I + 1], q / m0)); } st.push(way[way.length - 1]);
      let R1 = st.map((v0, I) => { if (!I || I === st.length - 1) return null; const o0 = v0.clone().sub(ax), up0 = new H(0, .0, 0), d0 = o0.normalize(), h0q = a(ax.clone().addScaledVector(d0, 1.6), d0.clone().negate()); return h0q ? [d0, h0q.distanceTo(ax)] : [d0, v0.distanceTo(ax)]; });
      const d00 = [T1, T0].map((v0) => v0.distanceTo(ax)); R1[0] = [T1.clone().sub(ax).normalize(), d00[0] - .036]; R1[st.length - 1] = [T0.clone().sub(ax).normalize(), d00[1] - .036];
      for (let q = 0; q < 2; q++) R1 = R1.map((v0, I) => I && I < R1.length - 1 ? [v0[0], Math.max(v0[1], (R1[I - 1][1] + v0[1] * 2 + R1[I + 1][1]) / 4)] : v0);
      // v356: ขนข้างคอถูกพองเข้าหาตัวตอนวาดจริง เดิมเผื่อระยะเท่ากันทั้งวง สายเลยลอยห่างจากข้างคอ → แนบขนทั้งสองข้าง
      bib350.strap = R1.map(([d0, r0], I) => { const e0 = Math.min(I, R1.length - 1 - I), sd = Math.min(1, Math.max(0, (Math.abs(d0.x) - .30) / .55)); return l(f, ax.clone().addScaledVector(d0, r0 + .036 - .030 * sd * sd * (3 - 2 * sd) * Math.min(1, e0 / 3))); });
    }
    let _ = e.eyes,
      S = -9;
    for (let P of [-0.105, 0.105])
      for (let [I, k] of [
        [0, 0],
        [0.05, 0],
        [-0.05, 0],
        [0, 0.05],
        [0, -0.05],
      ]) {
        let D = c(_, new H(P + I, k, 0.6)),
          L = a(D, h(_, new H(0, 0, -1)));
        L && (S = Math.max(S, l(_, L).z));
      }
    let M = e.head,
      T = -9;
    for (let [P, I] of [
      [0, 0],
      [0.08, 0],
      [-0.08, 0],
      [0, 0.08],
      [0, -0.08],
    ]) {
      let k = c(M, new H(P, 0.7, I)),
        D = a(k, h(M, new H(0, -1, 0)));
      D && (T = Math.max(T, l(M, D).y));
    }
    let A = e.face,
      F = -9;
    for (let P of [0, 0.06, -0.06]) {
      let I = c(A, new H(P, 0, 0.6)),
        k = a(I, h(A, new H(0, 0, -1)));
      k && (F = Math.max(F, l(A, k).z));
    }
    // v190: จุดบนผิวอกใต้ปลอกคอ (ให้จี้/ป้ายห้อยแนบอก ไม่ลอย) · พิกัดช่องคอ
    let chest = null,
      chestN = new H(0, 0, 1).applyQuaternion(f.quaternion.clone().invert());
    {
      let P0 = c(f, p[36]).add(new H(0, -0.06, 0)),
        q = a(new H(P0.x, P0.y, P0.z + 0.7), new H(0, 0, -1));
      q && q.z > P0.z - 0.3 && (chest = l(f, q));
    }
    let C = {
      chest,
      chestN,
      ring: p,
      bib: { pos: new Float32Array(g), uv: new Float32Array(y), idx: x }, bib350,
      glassZ: S > -9 ? S + 0.008 : 0.02,
      hatY: T > -9 ? T - 0.035 : 0,
      faceZ: F > -9 ? F + 0.006 : 0.02,
    };
    return (yy.set(n, C), o.material.dispose(), C);
  }
  var My = new At();
  function Ms(i, e, t) {
    !i || !t || (My.setFromAxisAngle(e, t), i.b.quaternion.premultiply(i.pqi.clone().multiply(My).multiply(i.pq)));
  }
  var _h = { sym: 2, thigh: -1.5, knee: 1.2, spine: 0.06, arm: -0.15, fore: -0.5, armDown: -1, lift: 0 };
  function A7(i, e, t) {
    e.k += ((e.on ? 1 : 0) - e.k) * Math.min(1, t * 5);
    let n = i.bones;
    if (!n) return;
    let s = e.k,
      o = [
        "Hips",
        "LeftUpLeg",
        "RightUpLeg",
        "LeftLeg",
        "RightLeg",
        "Spine",
        "RightArm",
        "RightForeArm",
        "LeftArm",
        "LeftForeArm",
      ];
    if (s < 0.002) {
      if (e.posed && e.base)
        for (let h of o) {
          let f = n[h],
            d = e.base[h];
          f && d && f.b.quaternion.copy(d);
        }
      ((e.posed = !1), (e.base = void 0), (e.hipFix = void 0), (i.body.position.y = 0));
      return;
    }
    if (!e.base) {
      e.base = {};
      for (let h of o) {
        let f = n[h];
        f && (e.base[h] = f.b.quaternion.clone());
      }
    }
    for (let h of o) {
      let f = n[h],
        d = e.base[h];
      f && d && f.b.quaternion.copy(d);
    }
    if (((e.posed = !0), n.Hips && n.LeftUpLeg && n.RightUpLeg)) {
      let h = new H(0, 0, 1);
      if (e.hipFix === void 0) {
        let f = () => {
            i.root.updateMatrixWorld(!0);
            let p = n.LeftUpLeg.b.getWorldPosition(new H()),
              m = n.RightUpLeg.b.getWorldPosition(new H());
            return Math.asin(Math.max(-1, Math.min(1, (p.y - m.y) / Math.max(1e-4, p.distanceTo(m)))));
          },
          d = f();
        Ms(n.Hips, h, -d);
        let u = f();
        ((e.hipFix = Math.abs(u) <= Math.abs(d) ? -d : d),
          n.Hips.b.quaternion.copy(e.base.Hips ?? n.Hips.b.quaternion));
      }
      Ms(n.Hips, h, e.hipFix);
    }
    if (_h.sym)
      for (let [h, f] of [
        ["LeftUpLeg", "RightUpLeg"],
        ["LeftLeg", "RightLeg"],
      ]) {
        let d = e.base[h],
          u = n[f];
        !d || !u || (_h.sym === 1 ? u.b.quaternion.copy(d) : u.b.quaternion.set(d.x, -d.y, -d.z, d.w));
      }
    if (e.hip0 === void 0) {
      let h = n.Hips?.b;
      h
        ? (i.root.updateMatrixWorld(!0), (e.hip0 = h.getWorldPosition(new H()).y - i.root.getWorldPosition(new H()).y))
        : (e.hip0 = i.height * 0.45);
    }
    let r = new H(1, 0, 0),
      a = _h;
    (Ms(n.LeftUpLeg, r, a.thigh * s),
      Ms(n.RightUpLeg, r, a.thigh * s),
      Ms(n.LeftLeg, r, a.knee * s),
      Ms(n.RightLeg, r, a.knee * s),
      Ms(n.Spine, r, a.spine * s),
      (e.bite += t));
    let c = e.eat ? Math.max(0, Math.sin(e.bite * 1.6)) : 0,
      l = new H(0, 0, 1);
    (Ms(n.RightArm, r, (a.arm - 1 * c) * s),
      Ms(n.RightForeArm, r, (a.fore - 1.2 * c) * s),
      Ms(n.LeftArm, r, a.arm * s),
      Ms(n.LeftForeArm, r, a.fore * s),
      a.armDown && (Ms(n.RightArm, l, -a.armDown * s), Ms(n.LeftArm, l, a.armDown * s)),
      (i.body.position.y = (e.seatY - (e.hip0 ?? 0.6) + a.lift) * s),
      e.food && (e.food.visible = !0));
  }
  function Qg(i, e, t = 0, n = 0.55, s = !1) {
    let o = i;
    (o.sit ?? (o.sit = { on: !1, yaw: t, seatY: n, k: 0, eat: !1, bite: 0 }),
      (o.sit.on = e),
      (o.sit.yaw = t),
      (o.sit.seatY = n),
      (o.sit.eat = s));
  }
  var Gy = () => ({ want: "none", t: 0, k: {}, side: 1, wagT: 0, padT: 0 });
  function Io(i, e) {
    let t = i;
    (t.pose ?? (t.pose = Gy()),
      t.pose.want !== e &&
        ((t.pose.want = e), (t.pose.t = 0), (t.pose.side = e === "sleep" || Math.random() < 0.5 ? -1 : 1)));
  }
  function gp(i) {
    return i.pose?.want ?? "none";
  }
  var Vg = new At(),
    Pc = new H(),
    Ty = new Oe(),
    wy = new Oe(),
    Rh = new Oe(),
    vy = new Oe(),
    Ry = new Yn(),
    _y = new At(),
    Sy = new H(1, 0, 0),
    C7 = new H(0, 1, 0),
    k7 = new H(0, 0, 1),
    Hy = new WeakMap();
  function P7(i) {
    let e = i.geometry,
      t = Hy.get(e);
    if (t) return t;
    let n = e.attributes.position,
      s = i.scale,
      o = Math.max(1, Math.floor(n.count / 1500));
    e.boundingBox || e.computeBoundingBox();
    let r = ((e.boundingBox.min.y + e.boundingBox.max.y) / 2) * s.y,
      a = [],
      c = [],
      l = [];
    for (let f = -31; f <= 31; f++) {   // v190: ถึงนอนหงาย (±3.1 rad)
      let d = f * 0.1,
        u = Math.cos(d),
        p = Math.sin(d),
        m = 9;
      for (let E = 0; E < n.count; E += o) {
        let g = n.getX(E) * s.x,
          y = n.getY(E) * s.y;
        m = Math.min(m, g * p + y * u);
      }
      (a.push(d), c.push(-m), l.push(r * p));
    }
    let h = { a, lift: c, sx: l };
    return (Hy.set(e, h), h);
  }
  var I7 = (i, e) => {
    let t = Math.max(0, Math.min(i.a.length - 1.001, (e - i.a[0]) / 0.1)),
      n = Math.floor(t),
      s = t - n;
    return { lift: i.lift[n] + (i.lift[n + 1] - i.lift[n]) * s, sx: i.sx[n] + (i.sx[n + 1] - i.sx[n]) * s };
  };
  function F7(i, e) {
    let t = i.geometry.attributes.position,
      n = [],
      s = Math.max(1, Math.floor(t.count / 6e3));
    for (let o = 0; o < t.count; o += s) {
      let r = t.getY(o),
        a = t.getZ(o);
      r > e.hip * 0.55 &&
        r < e.hip * 1.25 &&
        a > e.zB - e.hip * 0.6 &&
        a < e.zF + e.hip * 0.35 &&
        n.push(t.getX(o), r, a);
    }
    return new Float32Array(n);
  }
  function ccsPoseEase(v) { const x=Math.max(0,Math.min(1,v)); return x*x*(3-2*x); }
  // Three joint bind-to-pose matrices shared by skin, fur shells and shoes.
  function ccsGreetingBones(r,signed,osc=0) {
    const u=r.uni;
    if(!u?.uGreeting)return;
    u.uGreeting.value=r.chowF?signed:0;
    if(!r.chowF||Math.abs(signed)<.0001)return;
    const side=Math.sign(signed),v=Math.min(1,Math.abs(signed)),h=r.M.hip,
      a=u.uLegA.value[side>0?1:0],bones=u.uArmBones.value,
      work=r.armWork??={bind:new H(),dst:new H(),tmp:new Oe()},
      {bind,dst,tmp}=work;
    function segment(index,x,y,z,angle,spread) {
      bind.set(x,y,z);
      dst.copy(bind);
      if(index)dst.applyMatrix4(bones[index-1]);
      if(!index){dst.x+=side*h*.085*v;dst.y+=h*.29*v;dst.z+=h*.32*v;}
      bones[index].makeRotationY(side*spread*v).multiply(tmp.makeRotationX(-angle*v))
        .multiply(tmp.makeTranslation(-x,-y,-z));
      const m=bones[index].elements;m[12]+=dst.x;m[13]+=dst.y;m[14]+=dst.z;
    }
    segment(0,a.z,h*1.08,a.w+h*.23,2.23,.51);
    segment(1,a.z,h*.53,a.w,1.94,.38+osc);
    segment(2,a.x,h*.215,a.y-h*.08,1.87,.07+osc);
  }
  function ccsGreetingPose(c,mode,time,side){
    if(mode!=="paw"&&mode!=="wave"&&mode!=="highfive")return;
    const v=ccsPoseEase((time-.12)/.58), weight=ccsPoseEase(time/.28);
    c.sit=0;c.pl=c.pr=c.curl=c.reach=c.abd=0;
    c.salute=side*v*(mode==="paw"?.979:1);
    c.sway=mode==="wave"?.18*Math.sin((time-.7)*5.6)*ccsPoseEase((time-.7)/.3):0;
    c.balance=0;c.hz=side*.29*weight;c.hy=side*.085*weight;c.hx=-.13*weight;
    c.jaw=.12*weight;
  }
  function chowEase(a,b,t){
    const u=Math.min(1,Math.max(0,(t-a)/(b-a)));
    return u*u*(3-2*u);
  }
  function chowYawn(t){
    const lift=chowEase(.03,1.17,t)*(1-chowEase(1.47,2.56,t));
    const wide=chowEase(.24,1.29,t)*(1-chowEase(1.49,2.22,t));
    const tongue=chowEase(.5,1.31,t)*(1-chowEase(1.53,2.06,t));
    return {jaw:.24*lift+1.44*wide+.065*Math.sin(6*(t-1.18))*wide,
      hx:-.292*lift+.054*chowEase(2.03,2.33,t)*(1-chowEase(2.33,2.72,t)),
      hz:.033*lift,blink:chowEase(.13,.73,t)*(1-chowEase(1.9,2.5,t)),
      tng:.65*tongue,tdroop:.12-.79*tongue,tcurl:-.19*tongue};
  }
  function z7(i, e, t) {
    let n = {
      sit: 0,
      lie: 0,
      bow: 0,
      crouch: 0,
      raise: 0,
      shake: 0,
      scr: 0,
      roll: 0,
      rock: 0,
      paddle: 0,
      hy: 0,
      hx: 0,
      hz: 0,
      jaw: -1,
      wag: 5,
      tremble: 0,
      bounce: 0,
      pl: 0,
      pr: 0,
      curl: 0,
      abd: 0,
      reach: 0,
      tng: 0,
      hl: 0,
      hr: 0,
      nk: 0,
      balance: 0, salute:0, sway:0, chin: 0, stand: 0,
    };
    switch (i) {
      case "chin":   // v336: นอนคางเกย (หมอบราบ ขาหน้ากาง คางวางพื้น ง่วงตาปรือ)
        ((n.lie = 1), (n.chin = 1), (n.wag = 0.4), (n.jaw = 0));
        break;
      case "sitrest":
      case "sit":
        ((n.sit = 1), (n.hx = -0.08), (n.hy = Math.sin(e * 0.7) * 0.25), (n.wag = 4));
        break;
      case "lie":
        ((n.lie = 1),
          (n.hx = 0.34 + Math.sin(e * 0.4) * 0.04),
          (n.hy = Math.sin(e * 0.25) * 0.15),
          (n.wag = 1.5),
          (n.jaw = 0));
        break;
      case "bow":
        ((n.bow = 1),
          (n.hx = -0.22),
          (n.hz = Math.sin(e * 6) * 0.08),
          (n.wag = 17),
          (n.jaw = 0.75 + Math.abs(Math.sin(e * 8)) * 0.3));
        break;
      case "shake":
        n.shake = 1;
        break;
      case "scratch":
        ((n.sit = 1), (n.scr = 1), (n.hz = 0.38), (n.hy = 0.25), (n.hx = 0.1));
        break;
      case "sniff":
        ((n.bow = 0.25), (n.hx = 0.72), (n.hy = Math.sin(e * 2.2) * 0.35), (n.wag = 7), (n.jaw = 0));
        break;
      case "look":
        ((n.hy = Math.sin(e * 1.4) * 0.75), (n.hx = -0.08));
        break;
      case "tilt":
        ((n.hz = 0.42 * (Math.sin(e * 0.8) > 0 ? 1 : -1)), (n.hx = -0.1), (n.wag = 2));
        break;
      case "yawn":
        Object.assign(n,chowYawn(e),{wag:1,bounce:0});
        break;
      // ===== v190: ท่าใหม่ตามสเปก =====
      case "stretch": {   // บิดขี้เกียจ: โก่งก้น เหยียดขาหน้ายาว + หาว แล้วยืดตัวไปข้างหน้า
        let k = e < 1.9 ? 1 : Math.max(0, 1 - (e - 1.9) / 0.5);
        ((n.bow = 1.15 * k), (n.reach = k), (n.hx = 0.05 - 0.42 * k), (n.wag = 1.5), (n.jaw = .15+1.1*chowEase(.23,.93,e)*(1-chowEase(1.18,1.8,e))), (n.tng = .3*chowEase(.43,.96,e)*(1-chowEase(1.17,1.58,e))), (n.tdroop = -0.9));
        e >= 1.9 && ((n.raise = 0.7 * (1 - k)), (n.hx = -0.15));
        break;
      }
      case "bellyup":   // นอนหงายโชว์พุง ขาหน้างอ อุ้งเท้าห้อย
        ((n.roll = 1), (n.rollA = 2.72 + Math.sin(e * 0.8) * 0.06), (n.paddle = 0.35), (n.hx = -0.28), (n.hz = 0.15 * t), (n.jaw = 0.55 + Math.abs(Math.sin(e * 5)) * 0.15), (n.tng = 0.55), (n.wag = 6), (n.pl = 0.5), (n.pr = 0.45), (n.curl = 1.2));
        break;
      case "paw": {   // ขอมือ: นั่งแล้วยื่นอุ้งเท้าหน้าข้างเดียว
        let u = ccsPoseEase((e-.22)/.55), v = (.90 + Math.sin(e*2.2)*.025)*u;
        (t > 0 ? (n.pr = v) : (n.pl = v), (n.sit = 1), (n.curl = 0.55), (n.hx = 0.14), (n.hz = -0.14 * t), (n.hy = 0.1 * t), (n.wag = 10), (n.jaw = 0.05));
        break;
      }
      case "stand": {   // v350: ยืนสองขา — ถีบขึ้น ตั้งตัว ยื่นขาหน้า เงยหน้ายิ้ม ก้าวประคองตัวเบา ๆ
        const u = chowEase(.10, .78, e) * (1 - chowEase(3.55, 4.15, e)), crouch = chowEase(0, .16, e) * (1 - chowEase(.18, .42, e));
        const sway = Math.sin(e * 3.1) * u, paddle = Math.sin(e * 5.4);
        ((n.stand = u), (n.crouch = .28 * crouch), (n.pl = u * (.62 + .20 * paddle)), (n.pr = u * (.62 - .20 * paddle)), (n.curl = .75), (n.abd = .10 * u), (n.standZ = .055 * sway),
          (n.hx = u * (.42 + .07 * Math.sin(e * 1.9)) - .10 * crouch), (n.hy = .20 * Math.sin(e * 1.3) * u), (n.hz = .09 * sway), (n.wag = 6 + 11 * u), (n.jaw = .10 + .52 * u + .12 * Math.abs(Math.sin(e * 5)) * u), (n.tng = .30 * u));
        break;
      }
      case "highfive": {   // v217: ไฮไฟว์ — นั่ง ยกขาหน้าข้างเดียวขึ้นสูง เงยหน้ามองมือ
        let u = ccsPoseEase((e-.18)/.52), v = (1.43-.13*Math.exp(-Math.pow((e-1.03)/.18,2)))*u;
        (t > 0 ? (n.pr = v) : (n.pl = v), (n.sit = 1), (n.curl = 0.1), (n.reach = 0.45 * u), (n.hx = -0.32 * u), (n.hz = -0.1 * t), (n.wag = 16), (n.jaw = 0.5 * u));
        break;
      }
      case "wave": {   // v217: โบกมือทักทาย — นั่ง ยกขาหน้าโบกไปมา
        let u = ccsPoseEase((e-.18)/.55), v = (1.16 + Math.sin(e*7.5)*.17)*u;
        (t > 0 ? (n.pr = v) : (n.pl = v), (n.sit = 1), (n.curl = 0.4), (n.reach = 0.2 * u), (n.hx = -0.12), (n.hz = Math.sin(e * 4.5) * 0.12), (n.wag = 15), (n.jaw = 0.45 + Math.abs(Math.sin(e * 6)) * 0.2));
        break;
      }
      case "dance": {   // v217: เต้น — นั่งชันตัว ยกขาหน้าสลับซ้ายขวาตามจังหวะ ส่ายหัว
        let b = Math.sin(e * 7.5), u = Math.min(1, e / 0.4);
        ((n.sit = 1), (n.pl = Math.max(0, b) * 1.25 * u), (n.pr = Math.max(0, -b) * 1.25 * u), (n.curl = 0.5), (n.hx = -0.35), (n.hz = b * 0.22), (n.hy = Math.sin(e * 3.75) * 0.25), (n.bounce = 1), (n.wag = 18), (n.jaw = 0.6 + Math.abs(b) * 0.3));
        break;
      }
      case "eat":   // กินอาหาร: ก้มหัวลงชาม เคี้ยว
        ((n.bow = 0.6), (n.nk = 1), (n.hx = 0.58 + Math.sin(e * 7) * 0.04), (n.hy = Math.sin(e * 0.9) * 0.12), (n.jaw = 0.15 + Math.abs(Math.sin(e * 7)) * 0.55), (n.wag = 9));
        break;
      case "drink": {   // v194: ดื่มน้ำ — ก้มหัวลงชาม ลิ้นยื่นลงไปแล้วม้วนปลายเป็นช้อนตวัดน้ำขึ้นเร็ว ๆ (หัวกระดกตามจังหวะ)
        let lp = Math.max(0, Math.sin(e * 8.5));
        ((n.bow = 0.7), (n.nk = 1), (n.hx = 0.5 + 0.05 * Math.sin(e * 8.5 + 1.2)), (n.jaw = 0.32 + 0.3 * lp), (n.tng = 0.2 + 1.1 * lp), (n.tdroop = 1.3), (n.tcurl = 1.1), (n.wag = 4), (n.lap = lp));
        break;
      }
      case "eatfloor":   // v194: ก้มกินของที่วางบนพื้น
        ((n.bow = 0.65), (n.nk = 1), (n.hx = 0.58 + Math.sin(e * 7) * 0.04), (n.hy = Math.sin(e * 0.8) * 0.1), (n.jaw = 0.12 + Math.abs(Math.sin(e * 7)) * 0.5), (n.wag = 11));
        break;
      case "chewtoy":   // v194: โก่งก้นก้มกัดของเล่น สะบัดหัวไปมา
        ((n.bow = 0.7), (n.hx = 0.82), (n.hz = Math.sin(e * 5) * 0.28), (n.hy = Math.sin(e * 2.5) * 0.22), (n.jaw = 0.22 + Math.abs(Math.sin(e * 6)) * 0.55), (n.wag = 17));
        break;
      case "bark": {   // เห่า: ยืดอก เงยหัวกระชาก อ้าปากเป็นจังหวะ
        let k = e % 0.55, b = k < 0.17 && e < 1.65 ? Math.sin((k / 0.17) * Math.PI) : 0;
        ((n.raise = 0.55), (n.hx = -0.22 - 0.16 * b), (n.jaw = 0.12 + 1.2 * b), (n.wag = 8), (n.bark = b));
        break;
      }
      case "howl": {   // หอน: นั่ง เงยหน้าชี้ฟ้า อ้าปากค้าง
        let u = Math.min(1, e / 0.8);
        ((n.sit = 1), (n.hx = -0.95 * u), (n.jaw = e > 0.6 && e < 3.6 ? 0.85 + Math.sin(e * 9) * 0.06 : 0.1), (n.wag = 0.5));
        break;
      }
      case "dig": {   // ขุด: ก้มหน้า โก่งก้น ตะกุยสลับซ้ายขวาเร็ว ๆ
        let s = Math.sin(e * 10);
        ((n.bow = 0.55), (n.hx = 0.6), (n.pl = Math.max(0, s) * 0.55), (n.pr = Math.max(0, -s) * 0.55), (n.curl = 1), (n.wag = 12), (n.jaw = 0.3));
        break;
      }
      case "pee": { // shift weight before lifting; hold and lower smoothly.
        const lift=ccsPoseEase((e-.17)/.53)*(1-ccsPoseEase((e-1.97)/.55));
        n.hl=t>0?0:lift; n.hr=t>0?lift:0;
        n.balance=t*ccsPoseEase(e/.24)*(1-ccsPoseEase((e-2.34)/.26));
        n.hx=.05; n.hy=.18*t*lift; n.wag=.3; n.jaw=0;
        break;
      }
      case "petted": {   // v191: ถูกลูบหัว — หลับตาพริ้ม เงยหน้าดุนมือ หางส่ายเร็ว ตัวเอียงพิง
        ((n.sit = 0.8), (n.hx = -0.32 + Math.sin(e * 2.2) * 0.05), (n.hz = Math.sin(e * 1.3) * 0.18), (n.hy = Math.sin(e * 0.9) * 0.15), (n.wag = 17), (n.jaw = 0.08));
        break;
      }
      case "search":   // v191: หาที่ขับถ่าย — ก้มดม ส่ายหัวกวาดซ้ายขวา
        ((n.bow = 0.3), (n.hx = 0.75), (n.hy = Math.sin(e * 3.2) * 0.6), (n.wag = 3), (n.jaw = 0));
        break;
      case "drop":   // v191: วางของจากปาก — ก้มหัวลงแล้วเงยกลับ
        ((n.bow = 0.25 * Math.sin(Math.min(1, e / 0.8) * Math.PI)), (n.hx = 0.85 * Math.sin(Math.min(1, e / 0.8) * Math.PI)), (n.wag = 10), (n.jaw = e > 0.35 && e < 0.7 ? 0.9 : 0.3));
        break;
      case "potty":   // ย่อตัวขับถ่าย: ก้นต่ำ ขาหลังกาง หางยก หน้ามองไปข้างหน้า
        ((n.sit = 0.55), (n.crouch = 0.45), (n.hx = 0.08), (n.hy = Math.sin(e * 0.6) * 0.2), (n.wag = 0), (n.jaw = 0));
        break;
      case "sad":   // ผิดหวัง: ก้มหัว หูลู่ หางตก ย่อตัวเล็กน้อย
        ((n.crouch = 0.35), (n.hx = 0.45), (n.hy = Math.sin(e * 0.5) * 0.1), (n.wag = 0.4), (n.jaw = 0));
        break;
      case "avert":   // ไม่คุกคาม: นั่งสงบ เบือนหน้าหลบสายตา
        ((n.sit = 1), (n.hy = 0.62 * t), (n.hx = 0.12), (n.wag = 0.6), (n.jaw = 0));
        break;
      case "groom": {   // เลียทำความสะอาด: ยกขาหน้าเลีย แล้วหันไปเลียข้างตัว
        let lk = Math.max(0, Math.sin(e * 6.5));
        ((n.sit = 1), (n.wag = 2), (n.jaw = 0.35 + 0.25 * lk), (n.tng = 0.25 + 0.4 * lk), (n.tdroop = 1.4));
        e % 7 < 4.2
          ? (t > 0 ? (n.pr = 0.45) : (n.pl = 0.45), (n.curl = 0.8), (n.abd = -0.15), (n.hy = 0.32 * t), (n.hx = 0.72), (n.hz = 0.1 * t))
          : ((n.hy = 0.85 * t), (n.hx = 0.45), (n.hz = 0.25 * t));
        break;
      }
      case "happy":
        ((n.raise = 0.5),
          (n.hx = -0.14 + Math.sin(e * 3) * 0.03),
          (n.hy = Math.sin(e * 0.9) * 0.12),
          (n.jaw = 0.8 + Math.abs(Math.sin(e * 9)) * 0.35),
          (n.wag = 19),
          (n.bounce = 1));
        break;
      case "alert": {
        ((n.raise = 1), (n.hx = -0.3));
        let s = Math.floor(e / 1.3);
        ((n.hy = [0, 0.55, -0.45, 0.2, -0.6][s % 5] * t), (n.wag = 0.6), (n.jaw = 0));
        break;
      }
      case "roll":
        ((n.roll = 1),
          (n.rock = 1),
          (n.paddle = 1),
          (n.jaw = 0.6 + Math.abs(Math.sin(e * 4)) * 0.3),
          (n.wag = 9),
          (n.hz = -0.25 * t));
        break;
      case "scared":
        ((n.crouch = 1), (n.hx = 0.4), (n.hy = Math.sin(e * 0.9) * 0.2), (n.wag = 0), (n.jaw = 0), (n.tremble = 1));
        break;
      case "beg":
        ((n.sit = 1),
          (n.hx = -0.6),
          (n.hy = Math.sin(e * 0.8) * 0.08),
          (n.jaw = 0.55 + Math.abs(Math.sin(e * 7)) * 0.3),
          (n.wag = 14));
        break;
      case "sleep":
        ((n.roll = 1), (n.hx = 0.22), (n.hz = 0.12 * t), (n.jaw = 0), (n.wag = 0));
        break;
      case "wary":
        ((n.hy = (Math.sin(e * 0.5) > -0.6 ? 0.62 : 0.1) * t), (n.hx = 0.1), (n.jaw = 0), (n.wag = 0.3));
        break;
    }
    return n;
  }
  // v93: ระบบสปริง (secondary motion) — คำนวณแรงเร่งของตัวน้องในแกนตัวเอง แล้วให้ของที่ติดตัวแกว่งตาม
  var ccsSprQ = new At(),
    ccsSprE = new Yn(),
    ccsSprV = new H();
  function ccsSpring(i, e) {
    let t = i.spr ?? (i.spr = { lx: null, lz: null, vx: 0, vz: 0, ox: 0, oz: 0, wx: 0, wz: 0, flick: 0 });
    if (!(e > 0) || e > 0.2) return t;
    i.root.getWorldPosition(ccsSprV);
    if (t.lx === null) return ((t.lx = ccsSprV.x), (t.lz = ccsSprV.z), t);
    let n = (ccsSprV.x - t.lx) / e,
      s = (ccsSprV.z - t.lz) / e;
    if (Math.hypot(n, s) > 40) ((n = t.vx), (s = t.vz));
    let o = (n - t.vx) / e,
      r = (s - t.vz) / e,
      a = i.root.rotation.y,
      c = Math.sin(a),
      l = Math.cos(a),
      h = o * c + r * l,
      f = o * l - r * c;
    ((t.lx = ccsSprV.x), (t.lz = ccsSprV.z), (t.vx = n), (t.vz = s));
    let d = Math.max(-0.32, Math.min(0.32, -h * 0.014)),
      u = Math.max(-0.28, Math.min(0.28, f * 0.012));
    return (
      (t.wz += ((d - t.oz) * 140 - t.wz * 8) * e),
      (t.wx += ((u - t.ox) * 140 - t.wx * 8) * e),
      (t.oz += t.wz * e),
      (t.ox += t.wx * e),
      (t.flick = Math.min(14, Math.abs(t.wz) * 3 + Math.abs(t.wx) * 3)),
      t
    );
  }
  var ccsGM = new Oe();
  var ccsWrkP = new H(0.088, 0.06, 0.08);   // v174: รูปโค้งรอยพับปากกระบอก (กว้าง, สูงบน, สูงล่าง) หน่วย uH
  function ccsLieFloor(i, fl) {   // v171: ระดับผิวพื้นใต้ตัว (พิกัดตัวหมา) + 1.2 ซม.
    if (fl < 0.001) return 0.012;
    let rp = i.root.position, now = performance.now();
    if (!i.ccsGT || now - i.ccsGT > 700 || Math.abs(rp.x - i.ccsGX) + Math.abs(rp.z - i.ccsGZ) > 0.2)
      ((i.ccsGT = now), (i.ccsGX = rp.x), (i.ccsGZ = rp.z), (i.ccsGF = Math.min(0.15, Math.max(0, ccsGroundUnder(rp) - rp.y)) / (i.root.scale.y || 1)));
    return 0.012 + (i.ccsGF ?? 0);
  }
  // v193: ปากหุบสนิทตอนอยู่เฉย (โมเดลเดิมอ้าปากแง้มอยู่แล้ว → ค่าติดลบ = หุบคางขึ้น) · ท่าที่อ้าปากจริงคงเดิม
  var CCS_JAWC = 0;
  function ccsJawC(j) {
    let v = j >= 0 ? j : 0;
    return v + CCS_JAWC * Math.max(0, 1 - v / 0.6);
  }
  var CCS_FLOP = { ps: 0.7, f: 1.05, r: 0.85, hx: 0.12, rr: -1.45, dy: -0.04, dz: 0.04, pf: 0.24, yF: 0.52, yR: 0.55, sR: 1, sp: -0.01, rs: 0.07, lt: 0.08, gf: 0.045 };   // v190: แขนเหยียดไปข้างหน้า อุ้งเท้าวางข้างปากกระบอก (เดิมกางออกข้างแก้มเป็นก้อน)
    // v342. Each rig owns its resting buffers. Shared dog geometry stays unchanged.
  // Contact samples in 1/1024 model units, measured on the skinned soles at 5% intervals.
  function ccsSoles344(dog,id,f){
    const curves=ccsSoles344.curves??={"5": [[0, 0, 0, 0], [-3, -4, -1, 0], [2, 0, 9, 13], [7, 5, 25, 34], [10, 7, 40, 54], [9, 6, 48, 67], [4, 0, 48, 70], [-7, -12, 40, 64], [-21, -27, 21, 44], [-37, -44, -3, 15], [-52, -60, -29, -18], [-65, -73, -52, -48], [-72, -81, -66, -68], [-73, -82, -69, -76], [-66, -75, -59, -70], [-60, -69, -51, -63], [-58, -67, -47, -61], [-58, -67, -47, -60], [-58, -67, -47, -60], [-58, -67, -47, -60], [-58, -67, -47, -60]], "0": [[0, 0, 0, 0], [-1, -3, -1, 0], [9, 7, 9, 13], [25, 24, 25, 34], [40, 40, 40, 54], [50, 52, 48, 67], [55, 58, 48, 70], [52, 56, 40, 64], [40, 46, 21, 44], [21, 29, -3, 15], [1, 12, -29, -18], [-15, -2, -52, -48], [-24, -10, -66, -68], [-25, -11, -69, -76], [-17, -3, -59, -70], [-10, 4, -51, -63], [-7, 7, -47, -61], [-7, 8, -47, -60], [-7, 8, -47, -60], [-7, 8, -47, -60], [-7, 8, -47, -60]], "3": [[0, 0, 0, 0], [-1, 0, 1, 2], [8, 7, 18, 20], [20, 19, 43, 47], [32, 32, 68, 75], [41, 43, 87, 96], [49, 48, 100, 102], [57, 48, 113, 93], [65, 45, 126, 81], [76, 42, 139, 70], [90, 41, 151, 57], [105, 40, 168, 40], [117, 30, 173, 12], [125, 15, 183, 0], [123, 0, 187, 0], [109, 0, 173, 0], [85, 0, 146, 0], [56, 0, 112, 0], [29, 0, 79, 0], [9, 0, 56, 0], [1, 0, 48, 0]], "2": [[0, 0, 0, 0], [-3, -4, -1, 0], [2, 0, 9, 13], [7, 6, 25, 34], [11, 10, 40, 54], [12, 11, 48, 67], [8, 8, 48, 70], [0, 1, 40, 64], [-12, -10, 21, 44], [-25, -22, -3, 15], [-37, -33, -29, -18], [-47, -43, -52, -48], [-52, -48, -66, -68], [-51, -47, -69, -76], [-44, -40, -59, -70], [-39, -34, -51, -63], [-36, -31, -47, -61], [-36, -31, -47, -60], [-36, -31, -47, -60], [-36, -31, -47, -60], [-36, -31, -47, -60]], "4": [[0, 0, 0, 0], [-3, -4, -1, 0], [2, 0, 9, 13], [7, 6, 25, 34], [11, 10, 40, 53], [12, 11, 48, 66], [8, 8, 47, 68], [0, 1, 38, 59], [-12, -9, 19, 39], [-24, -21, -6, 9], [-37, -33, -33, -25], [-47, -42, -57, -56], [-52, -47, -72, -76], [-51, -47, -75, -84], [-44, -40, -66, -78], [-38, -34, -57, -71], [-36, -31, -54, -69], [-36, -31, -54, -68], [-36, -31, -54, -68], [-36, -31, -54, -68], [-36, -31, -54, -68]]};
    const rows=curves[id], v=dog.uni.uGround344.value;
    if(!rows)return v.set(0,0,0,0);
    const t=f*20,i=Math.min(19,Math.floor(t)),a=rows[i],b=rows[i+1];
    for(let j=0;j<4;j++)v.setComponent(j,(a[j]+(b[j]-a[j])*(t-i))*1.02/1024);
  }
  function ccsRestBegin(dog,pose,goal,dt){
    const switching=dog.rest342?.amount>0 && dog.restChoice343>=0 && dog.restChoice343!==dog.rest342.index;
    const active=pose.want==="sleep" && dog.chowF && !switching;
    if(switching)goal.roll=goal.wag=0;
    if(!active&&!dog.rest342?.amount)return;
    const r=dog.rest342??(dog.rest342={amount:0,clock:0,hidden:new Map()});
    if(active){
      for(const key of ["roll","hx","hy","hz","pl","pr","curl","hl","hr","wag","jaw","tng"])goal[key]=0;
      const selected=dog.restChoice343??-1;
      if(!r.amount||(selected>=0&&r.index!==selected)){
        const options=[0,1,2,3,5];
        r.index=options.includes(selected)?selected:r.index==null?options[Math.floor(Math.random()*5)]:options[(options.indexOf(r.index)+1)%5];
        dog.uni.uNap344.value=r.index;
        r.seed=Math.random()*100;
        r.clock=0;
      }
    }
    r.amount=Math.max(0,Math.min(1,r.amount+dt*(active?1:-1.19)/(r.index===1?1.86:r.index===3?1.44:1.22)));
    r.clock+=Math.min(dt,.09)*1.52;
    const f=r.amount;
    // Independent seeded pulses with quiet gaps. Zero velocity at either end.
    const twitch=dog.uni.uDoze344.value;
    twitch.set(0,0,0,0);
    if(f>.93){
      const pulse=(phase,period,width)=>{
        const t=r.clock/1.52+phase, n=Math.floor(t/period);
        const h=Math.sin((r.seed+phase+n)*83.41)*3743.87;
        const u=(t-n*period-(h-Math.floor(h))*(period-width))/width;
        return u>0&&u<1?Math.sin(Math.PI*u)**2*Math.sin(6.283185*u):0;
      };
      const g=chowEase(.93,1,f);
      twitch.set(.22*g*pulse(.23,3.1,.42),.21*g*pulse(1.3,3.7,.46),.105*g*pulse(.64,3.45,.92),0);
    }
    ccsSoles344(dog,r.index,f);
    dog.uni.uRestMix.value=f;dog.uni.uRestTime.value=r.clock;
    if(f>.025){
      for(const obj of Object.values(dog.slots||{})){
        if(!obj||!obj.isObject3D)continue;
        if(!r.hidden.has(obj))r.hidden.set(obj,obj.visible);
        obj.visible=false;
      }
    }else{
      for(const [obj,vis] of r.hidden)obj.visible=vis;
      r.hidden.clear();
    }

  }
  function ccsRestSettle(dog){
    const u=dog.uni,f=u.uRestMix.value;
    if(!f)return;
    const body=dog.body;
    body.position.multiplyScalar(1-f);
    body.rotation.set(body.rotation.x*(1-f),body.rotation.y*(1-f),body.rotation.z*(1-f));
    u.uGnd.value.set(0,dog.poseMesh.scale.y,0,body.position.y);
    for(const name of ["uHeadX","uHeadY","uHeadZ","uJaw","uAmp","uFootOn"])u[name].value*=1-f;
    if(dog.ud?.uBlink)dog.ud.uBlink.value=Math.max(f,dog.ud.uBlink.value);
    dog.ud?.uEarA?.value.multiplyScalar(1-f);
  }
function ccsNasal344(dog,action,dt){
    const clock=dog.breath344=(dog.breath344||0)+dt;
    const interval=Math.floor(clock/5.3);
    if(dog.earInterval345!==interval){
      dog.earInterval345=interval;
      dog.earAt345=interval*5.3+.7+Math.random()*3.7;
    }
    const t=(clock-dog.earAt345)/.51;
    dog.uni.uPair345.value=t>0&&t<1?.24*Math.sin(Math.PI*t)**2*Math.sin(6.283185*t):0;
    const strength=action==="sniff"||action==="search"?1:action==="eatfloor"||action==="eat"?.78:0;
    const k=dog.scent344=(dog.scent344||0)+(strength-(dog.scent344||0))*(1-Math.exp(-10*dt));
    const b=clock*2.53+.16*Math.sin(clock*1.13);
    const cycle=clock%1.42;
    const draw=x=>Math.exp(-x*x);
    dog.uni.uNasal344.value=.85*Math.sin(b)+.13*Math.sin(2*b-.55)+k*1.36*(draw((cycle-.21)/.087)+.84*draw((cycle-.49)/.092));
  }
function L7(i, e, t) {
    let n = i,
      s = n.uni,
      o = n.M,
      r = n.poseMesh;
    if (!s || !o || !r) return;
    let a = n.pose ?? (n.pose = Gy());
    (t && a.want !== "none" && ((a.want = "none"), (a.t = 0)), (a.t += e));
    let c = z7(a.want, a.t, a.side),
      l = a.k,
      h = Math.min(1, e * 5),
      FC = n.chowF && s.uFlop;
    c.flop = 0;
    // v162 เชาเชา: ท่าหมอบ = นอนแผ่ราบแบบแพนเค้ก (ขาหน้าเหยียดไปหน้า คางวางบนพื้น ตัวแบนกว้าง)
    if(n.chowF)ccsGreetingPose(c,a.want,a.t,a.side);
    const relax345=n.chowF&&a.want==="sitrest"&&!t;
    s.uSeat345.value+=((relax345?1:0)-s.uSeat345.value)*Math.min(1,e*6);
    if(s.uSeat345.value<.001)s.uSeat345.value=0;
    if(relax345)c.sit=0;
    ccsAnimPre(n, a, c, e, t);ccsRestBegin(n,a,c,e);ccsNasal344(n,a.want,e);   // v190: หอบ เลียปาก มองกล้อง กระโดด ว่ายน้ำ
    FC && c.lie > 0 && ((c.flop = c.lie), (c.lie = 0), (c.hx = CCS_FLOP.hx + Math.sin(a.t * 0.35) * 0.03), (c.hy = Math.sin(a.t * 0.21) * 0.12 * Math.max(0, Math.sin(a.t * 0.09))));
    if (FC && a.want === "chin" && !j?.restOutside343) {   // v336: คางเกย — ค่อย ๆ ง่วง หัวลดต่ำวางคางกับพื้น แล้วเอียงไปข้างหนึ่งช้า ๆ เหมือนกำลังจะหลับ (มีเงยนิด ๆ เป็นพัก)
      let dz = chowEase(0.6, 5.5, a.t), cy = Math.sin(a.t * 0.23), nod = Math.max(0, Math.sin(a.t * 0.61 + 1.3)) ** 6;
      ((c.hx = CCS_FLOP.hx + 0.1 * dz + 0.03 * cy - 0.06 * nod * dz), (c.hz = a.side * (0.05 + 0.17 * dz + 0.05 * cy)), (c.hy = a.side * (0.04 + 0.1 * dz) + 0.03 * Math.sin(a.t * 0.17)));
    }
    for (let C of [
      "flop",
      "sit",
      "lie",
      "bow",
      "crouch",
      "raise",
      "shake",
      "scr",
      "roll",
      "hy",
      "hx",
      "hz",
      "tremble",
      "bounce",
      "pl",
      "pr",
      "curl",
      "abd",
      "reach",
      "tng",
      "hl",
      "hr",
      "balance", "salute", "sway",
      "nk", "chin", "stand",
    ]) {
      let P = c[C],
        I = C === "shake" || C === "tremble" || C === "pl" || C === "pr" ? Math.min(1, e * 12) : C === "tng" ? Math.min(1, e * 10) : C === "roll" ? Math.min(1, e * 2.2) : C === "flop" ? Math.min(1, e * (P > (l[C] ?? 0) ? 2.4 : 4)) : h;
      l[C] = (l[C] ?? 0) + (P - (l[C] ?? 0)) * I;
    }
    s.uStand350 && (s.uStand350.value = 1.06 * (l.stand ?? 0));
    let f = i.body.position.clone();
    ((f.z = 0), (f.x = 0), Ry.copy(i.body.rotation), _y.setFromEuler(Ry));
    let d = o.hip,
      u = d * (0.66 * l.sit + 0.74 * l.lie + 0.34 * l.crouch + CCS_FLOP.r * l.flop),
      p = d * (0.82 * l.lie + 0.62 * l.bow + 0.36 * l.crouch - 0.09 * l.raise + CCS_FLOP.f * l.flop),
      m = Math.max(0.3, o.zF - o.zB),
      ST = 1.06 * (l.stand ?? 0), E = -Math.asin(Math.max(-0.9, Math.min(0.9, (u - p) / m))) - ST,
      g = r.scale.y,
      y = r.scale.z,
      x = new H(0, d * g, (u >= p || ST > .01 ? o.zB : o.zF) * y),
      b = Math.max(u, p, 0) * g;
    if (
      (Pc.copy(x).applyAxisAngle(Sy, E),
      (i.body.rotation.x += E), (i.body.rotation.z += (c.standZ ?? 0)),
      (i.body.position.z = x.z - Pc.z),
      (i.body.position.y += x.y - Pc.y - b + Math.abs(Math.sin(a.t * 5.5)) * 0.018 * l.bounce),
      (i.body.position.x = 0),
      (i.body.rotation.z += Math.sin(i.t * 32) * 0.2 * l.shake + Math.sin(i.t * 47) * 0.012 * l.tremble),
      l.roll > 0.002)
    ) {
      let C = a.roll ?? (a.roll = P7(r)),
        P = a.side * l.roll * (c.rollA ?? (c.rock ? 1.4 + 0.42 * (0.5 + 0.5 * Math.sin(a.t * 0.9 - 1.5)) : 1.5)),
        I = I7(C, P);
      ((i.body.rotation.z += P),
        (i.body.position.y += I.lift * Math.min(1, l.roll * 1.5)),
        (i.body.position.x += I.sx),
        c.paddle &&
          ((a.padT += e * 4.5), (s.uPhase.value = a.padT), (s.uAmp.value = Math.max(s.uAmp.value, 0.28 * l.roll * c.paddle))));
    }
    if (l.roll < 0.3 && l.sit + l.lie + l.bow + l.crouch > 0.01 && l.flop < 0.5) {
      let C = a.torso ?? (a.torso = F7(r, o));
      (i.body.updateMatrix(), r.updateMatrix(), Rh.multiplyMatrices(i.body.matrix, r.matrix));
      let P = 9;
      for (let I = 0; I < C.length; I += 3) (Pc.set(C[I], C[I + 1], C[I + 2]).applyMatrix4(Rh), Pc.y < P && (P = Pc.y));
      P < 0.015 && (i.body.position.y += 0.015 - P);
    }
    if (((a.wagT += e * (t ? 13 : c.wag)), (s.uWag.value = a.wagT), (c.jaw >= 0 || n.chowF) && !t)) {
      let C = s.uJaw;
      ((n.ccsJw = (n.ccsJw ?? C.value) + (ccsJawC(c.jaw) - (n.ccsJw ?? C.value)) * Math.min(1, e * (c.jaw >= 0 ? 9 : 2))), (C.value = n.ccsJw));   // v192: ค่าปากของท่าเอง (ไม่ถูกปากตอนเดินดึงกลับ → หาวอ้าได้สุด)   // v188: ยืนเฉย ๆ ปากแง้มนิดเดียว (ไม่อ้าเห็นช่องดำใต้คาง)
    }
    ((s.uScr.value = 1.1 * l.scr), (s.uScrPh.value = i.t * 26));
    ccsAnimPost(n, a, l, c, e, t);   // v190
    if(n.chowF && a.want==="yawn"&&!n.ccsCarryM&&!n.ccsTgDbg)s.uJaw.value=c.jaw;
    if (n.chowF && s.uJaw) {   // v208: ขยับปากนุ่มนวล — สปริงหน่วงพอดี (ค่อย ๆ เริ่ม ค่อย ๆ หยุด ไม่กระตุก)
      n.ccsTgHood && (s.uJaw.value = Math.min(1.15, s.uJaw.value));   // ใส่ฮู้ดคลุมคาง: อ้าปากพอดีในฮู้ด
      let tg = s.uJaw.value, x = n.ccsJwO ?? tg, v = n.ccsJwV ?? 0, w = n.ccsCarryM || gp(n) === "bark" ? 22 : a.want==="yawn"?19:13, dt = Math.min(e, 0.05);
      // v214: สูตรสปริงแบบแม่นยำ (เดิมคำนวณทีละก้าว ตอนเฟรมช้า เช่นมือถือ 20–30 fps ค่ากระโดดเกินแล้วแกว่ง → ปากกระตุก/ของที่คาบงอกระพริบ)
      let y0 = x - tg, ka = (v + w * y0) * dt, ex = Math.exp(-w * dt);
      ((x = tg + (y0 + ka) * ex), (v = (v - w * ka) * ex), (n.ccsJwV = v), (n.ccsJwO = x), (s.uJaw.value = Math.max(0, x)));
    }
    if(n.chowF && !n.ccsTgDbg && !n.ccsCarryM && n.ccsA?.lkT>0 && n.ccsA.lickG && s.uChowFold?.value>.5){
      const g=n.ccsA.lickG;
      const blend=chowEase(0,.10,g.phase)*(1-chowEase(.91,1,g.phase));
      s.uJaw.value+=blend*(g.jaw-s.uJaw.value);
      n.ccsJwO=s.uJaw.value;
      n.ccsJwV*=1-blend;
    }
    if(n.chowF && !n.ccsTgDbg && !n.ccsCarryM && !(n.ccsA?.lkT>0)){
      const yawn=a.want==="yawn", opening=chowEase(.15,.77,s.uJaw.value);
      const amount=yawn?c.tng:Math.max(l.tng||0,.31*opening);
      ccsTongue(n,amount*opening,yawn?c.tdroop:(n.ccsA?.td??.3),n.ccsA?.ts??0,c.tcurl??0,undefined,yawn?chowEase(.03,.64,c.tng)*opening:0, !yawn && s.uChowFold?.value>.5 && !!n.ccsA?.pantG);
    }
    let w = Math.min(1, l.sit + l.lie + l.bow + l.crouch + Math.abs(l.raise) + l.shake + l.tremble + l.bounce + l.roll + (n.chowF ? Math.max(l.hl??0,l.hr??0,l.pl??0,l.pr??0,Math.abs(l.balance??0),Math.abs(l.salute??0)) : 0));
    s.uHeadT && ((s.uHeadT.value.x = CCS_FLOP.dy * (l.flop ?? 0) - 0.05 * (l.nk ?? 0) - 0.035 * (l.chin ?? 0) * (l.flop ?? 0)), (s.uHeadT.value.y = CCS_FLOP.dz * (l.flop ?? 0) + 0.07 * (l.nk ?? 0)));   // v194: ยืดคอยื่นหัวลงไปกิน/ดื่ม
    s.uGnd && (i.body.updateMatrix(), r.updateMatrix(), ccsGM.multiplyMatrices(i.body.matrix, r.matrix), s.uGnd.value.set(ccsGM.elements[1], ccsGM.elements[5], ccsGM.elements[9], ccsGM.elements[13]));   // v165: พื้นในพิกัดตัวหมา
    s.uChin && (s.uChin.value = (l.chin ?? 0) * (l.flop ?? 0));
    s.uFlop && ((s.uFlop.value = l.flop), (s.uFlopR.value = CCS_FLOP.rr), (s.uFlopF.value = CCS_FLOP.pf), s.uFlopP.value.set(CCS_FLOP.yF, CCS_FLOP.yR, CCS_FLOP.sR, CCS_FLOP.sp), ((i.ccsLF = ccsLieFloor(i, l.flop)), s.uFlopQ.value.set(CCS_FLOP.rs, CCS_FLOP.lt + i.ccsLF - 0.012, i.ccsLF, CCS_FLOP.ps)), l.flop > 0.01 && (i.body.position.y += Math.sin(i.t * 1.7) * 0.003 * l.flop));   // หายใจช้า ๆ
    ((s.uFootOn.value = w > 0.002 ? (1 - Math.min(1, l.roll * 1.6)) * (1 - l.flop) * (1 - Math.min(1, (l.stand ?? 0) * 1.3)) : 0),
      (s.uPawF.value = 0.2 * l.lie + 0.09 * l.bow + 0.05 * l.crouch + 0.16 * (l.reach ?? 0)),
      s.uPawLift && s.uPawLift.value.set(l.pl ?? 0, l.pr ?? 0, l.curl ?? 0, l.abd ?? 0),
      s.uHindLift && s.uHindLift.value.set(l.hl ?? 0, l.hr ?? 0, 0, 0),
      w > 0.002 &&
        (Ty.compose(f, _y, i.body.scale),
        i.body.updateMatrix(),
        wy.copy(i.body.matrix).invert(),
        r.updateMatrix(),
        Rh.copy(r.matrix),
        vy.copy(Rh).invert(),
        s.uFootM.value.copy(vy).multiply(wy).multiply(Ty).multiply(Rh)));
    ccsGreetingBones(n,l.salute??0,l.sway??0);
    let v = n.gait,
      _ = v ? Math.sin(v.ph * 2 + 0.8) * (0.035 + 0.06 * v.gal) * v.amp : 0,
      S = l.hx + _,
      M = l.hy,
      T = l.hz;
    ((s.uHeadY.value = M), (s.uHeadX.value = S), (s.uHeadZ.value = T));
    let uMz = n.chowF && n.ud?.uMuz, neu = (gp(n) || "none") === "none" ? 1 : 0;
    uMz && (uMz.value += ((ccsFace205() ? neu : 0) - uMz.value) * Math.min(1, e * 5));   // ?face=205 = ปากจมูกใหญ่ (ค่าเริ่มต้น = หน้าเดิม)
    n.chowF && n.ud && ccsFaceTick(n, a, e);   // v188: กะพริบตา/หลับตา/กระดิกหู
    // v93: สปริงตามแรงเร่ง — ของบนหัว/ผ้าพันคอ/หางเด้งตามตอนวิ่ง-หยุด-เลี้ยว
    let SQ = ccsSpring(i, e);
    // Fade displacement, never multiply the accumulated wag phase by a transition.
    const mute344=Math.max(s.uRestMix.value,l.chin||0,(j?.restOutside343||j?.bedPose345)&&Le?.[0]?.rig===n?(l.flop||0):0);
    s.uWag.value=Math.asin(Math.sin(s.uWag.value+SQ.flick*e)*(1-Math.min(1,mute344)));
    ccsRestSettle(n);
    if((j?.restOutside343||j?.bedPose345)&&Le?.[0]?.rig===n){
      n.ud.uBlink.value=1;n.ud.uEarA.value.set(0,0,0,0);
      if(!s.uRestMix.value&&(a.want==="chin"||a.want==="lie")){s.uHeadX.value=.12;s.uHeadY.value=s.uHeadZ.value=0}
    }
    let A = n.slots;
    if (!A) return;
    a.base ?? (a.base = new Map());
    let F = ccsNeckP.copy(s.uNeck.value);
    F.z -= 0.1 * (o.L ?? 0) * (s.uChow?.value ?? 0);   // v145: จุดหมุนหัวเดียวกับใน shader
    for (let [C, P] of [
      ["eyes", 1],
      ["face", 1],
      ["head", 1],
      ["neck", 0.35],
    ]) {
      let I = A[C];
      if (!I) continue;
      let k = a.base.get(I);
      k || ((k = { p: I.position.clone(), q: I.quaternion.clone() }), a.base.set(I, k));
      let D = new At().setFromAxisAngle(k7, T * P),
        L = new At().setFromAxisAngle(Sy, S * P),
        q = new At().setFromAxisAngle(C7, M * P);
      (Vg.copy(q).multiply(L).multiply(D),
        I.position.copy(k.p).sub(F).applyQuaternion(Vg).add(F),
        s.uHeadT && ((I.position.y += s.uHeadT.value.x * P), (I.position.z += s.uHeadT.value.y * P)),
        I.quaternion.copy(Vg).multiply(k.q));
      let SF = C === "neck" ? 1.5 : 0;   // v339: หมวกไม่เด้งตามแรงเร่งตอนวิ่ง-หยุด (นิ่งไปกับหัว)
      SF && (ccsSprQ.setFromEuler(ccsSprE.set(SQ.oz * SF, 0, SQ.ox * SF)), I.quaternion.multiply(ccsSprQ));
    }
    for (let C in A) {
      if (C === "eyes" || C === "face" || C === "head" || C === "neck") continue;
      let I = A[C];
      if (!I || !I.children.length) continue;
      let k = a.base.get(I);
      (k || ((k = { p: I.position.clone(), q: I.quaternion.clone() }), a.base.set(I, k)),
        ccsSprQ.setFromEuler(ccsSprE.set(SQ.oz * 0.8, 0, SQ.ox * 0.8)),
        I.quaternion.copy(k.q).multiply(ccsSprQ));
    }
    e3(n);
  }
  var ccsNeckP = new H();
  var ccsFoldT = new Oe();
  var lp = new Oe(),
    Ay = new Oe(),
    Wg = new Oe();
  function e3(i) {
    let e = i.pawSlots,
      t = i.paws,
      n = i.uni,
      s = i.M;
    if (!e || !t || !n || !s || !e.some((p) => p.children.length)) return;
    let o = i.M.zMid ?? 0,
      r = n.uPhase.value,
      a = n.uAmp.value,
      c = n.uGal?.value ?? 0,
      l = n.uScr?.value ?? 0,
      h = n.uScrPh?.value ?? 0,
      f = n.uFootOn?.value ?? 0,
      d = n.uPawF?.value ?? 0,
      u = n.uFootM?.value;
    for (let p = 0; p < 4; p++) {
      let m = t[p],
        E = m.front,
        g = m.side,
        y = E ? (g > 0 ? 0 : Math.PI) : g > 0 ? Math.PI : 0,
        x = E ? (g > 0 ? 0 : 0.55) : g > 0 ? Math.PI : 3.7;
      y = y + (x - y) * c;
      let b = Math.sin(r + y) * a + (E ? -0.1 : 0.12) * c * a;
      !E && g > 0 && (b += l * (0.95 + 0.45 * Math.sin(h)));
      if (!E) b += n.uStand350?.value ?? 0;   // v350: รองเท้าหลังอยู่กับเท้าที่เหยียบพื้น
      let w = E ? s.zF : s.zB;
      lp.makeTranslation(0, s.hip, w)
        .multiply(Ay.makeRotationX(b))
        .multiply(Wg.makeTranslation(0, -s.hip, -w));
      let v = f;
      if ((!E && g > 0 && (v *= 1 - Math.min(1, Math.max(0, l))), v > 0.001 && u)) {
        let _ = Wg.identity().elements,
          S = u.elements;
        for (let M = 0; M < 16; M++) _[M] = _[M] * (1 - v) + S[M] * v;
        (lp.premultiply(Wg), E && lp.premultiply(Ay.makeTranslation(0, 0, d * v)));
      }
      let FL = n.uFlop?.value ?? 0;
      if (FL > 0.001 && n.uLegA) { // v162: นอนหมอบ — ของที่ใส่ที่เท้าพับตามขา (เหมือนใน shader)
        let la = n.uLegA.value[(E ? 0 : 2) + (m.x > 0 ? 1 : 0)],
          fp = n.uFlopP?.value,
          yP = s.hip * (fp ? (E ? fp.x : fp.y) : 0.5),
          lfP = (yP - s.hip * 0.12) / (s.hip * 0.48),
          zP = la.y + (la.w - la.y) * lfP,
          xP = la.x + (la.z - la.x) * lfP,
          yW = s.hip * 0.17,
          zW = la.y - 0.02 * (s.L ?? 1.3);
        if (E && (n.uFlopQ?.value?.w ?? 0) > 0) { let ps = 1 + (n.uFlopQ.value.w - 1) * FL; lp.premultiply(Wg.makeTranslation(la.x, s.hip * 0.08, la.y).multiply(Ay.makeScale(ps, ps, ps)).multiply(ccsFoldT.makeTranslation(-la.x, -s.hip * 0.08, -la.y))); }   // v191
        let fa = E ? -1.5 : n.uFlopR.value;
        (E || fa < -0.01) && lp.premultiply(Wg.makeTranslation(0, yW, zW).multiply(Ay.makeRotationX(-fa * FL)).multiply(ccsFoldT.makeTranslation(0, -yW, -zW)));
        if (!E && fp) { let sr = 1 + (fp.z - 1) * FL; lp.premultiply(Wg.makeTranslation(xP, yP, zP).multiply(Ay.makeScale(sr, sr, sr)).multiply(ccsFoldT.makeTranslation(-xP, -yP, -zP))); }
        lp.premultiply(Wg.makeTranslation(0, yP, zP).multiply(Ay.makeRotationX((E ? -1.5 : n.uFlopR.value) * FL)).multiply(ccsFoldT.makeTranslation(0, -yP, -zP)));
        let fq = n.uFlopQ?.value, gv = n.uGnd?.value;
        lp.premultiply(Ay.makeTranslation(Math.sign(m.x) * (E ? fp?.w ?? 0 : fq?.x ?? 0) * (s.L ?? 1.3) * FL, 0, E ? (n.uFlopF?.value ?? 0) * (s.L ?? 1.3) * FL : 0));
        if (gv && fq) { let g2 = gv.x * gv.x + gv.y * gv.y + gv.z * gv.z; if (g2 > 1e-8) { let k = ((fq.y - (gv.x * xP + gv.y * yP + gv.z * zP + gv.w)) * FL) / g2; lp.premultiply(Ay.makeTranslation(gv.x * k, gv.y * k, gv.z * k)); } }
      }
      ccsPawLiftM(i, m, lp);   // v190
      (e[p].matrix.copy(lp), (e[p].matrixWorldNeedsUpdate = !0));
    }
  }
  function Uy(i = "") {
    let e = [];
    return (
      ko?.traverse((t) => {
        let n = (t.isMesh && (t.name || t.parent?.name)) || "";
        n && n.startsWith(i) && !e.includes(n) && e.push(n);
      }),
      e
    );
  }
  var Cy = new Map();
  // v190: ย้อมสีรองเท้า 3D (เดิมรองเท้าบางแบบเป็นแค่สีทาที่อุ้งเท้า) · mode 0 = ย้อมเฉพาะส่วนสีเข้ม/สี (พื้นขาว เชือกขาวคงเดิม) · 1 = ย้อมทั้งคู่ · 2 = คูณสี (หนังเข้ม)
  var ccsShoeTintC = new Map();
  function ccsShoeTint(m, tint, mode = 0) {
    let k = m.uuid + ":" + tint + ":" + mode, c = ccsShoeTintC.get(k);
    if (c) return c;
    c = m.clone();
    if (mode === 2) c.color = new ae(tint);
    else {
      let base = m.onBeforeCompile;
      c.onBeforeCompile = (sh, r) => {
        base && base.call(m, sh, r);
        sh.uniforms.uTint = { value: new ae(tint) };
        sh.fragmentShader = sh.fragmentShader
          .replace("#include <common>", "#include <common>\nuniform vec3 uTint;")
          .replace(
            "#include <map_fragment>",
            `#include <map_fragment>
  { float lu = dot(diffuseColor.rgb, vec3(0.299, 0.587, 0.114));
    float msk = ${mode === 1 ? "1.0" : "1.0 - smoothstep(0.42, 0.62, lu)"};
    vec3 tc = uTint * clamp(0.62 + 1.6 * (lu - 0.18), 0.45, 1.25);
    diffuseColor.rgb = mix(diffuseColor.rgb, tc, msk); }`,
          );
      };
      c.customProgramCacheKey = () => "ccsShoeTint" + mode;
    }
    ccsShoeTintC.set(k, c);
    return c;
  }
  function Vy(i, e, t, n, tint, tm) {
    if (!ko) return null;
    let s = null;
    if (
      (ko.traverse((d) => {
        !s && d.isMesh && (d.name === i || d.parent?.name === i) && (s = d);
      }),
      !s)
    )
      return null;
    let o = s,
      r = i + e,
      a = Cy.get(r);
    if (!a) {
      let d = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone(),
        u = d.attributes.position,
        p = d.attributes.normal,
        m = d.attributes.uv,
        E = [],
        g = [],
        y = [];
      for (let w = 0; w < u.count; w += 3) {
        let v = (u.getX(w) + u.getX(w + 1) + u.getX(w + 2)) / 3;
        if (Math.sign(v) === e)
          for (let _ = 0; _ < 3; _++)
            (E.push(u.getX(w + _), u.getY(w + _), u.getZ(w + _)),
              p && g.push(p.getX(w + _), p.getY(w + _), p.getZ(w + _)),
              m && y.push(m.getX(w + _), m.getY(w + _)));
      }
      ((a = new qe()),
        a.setAttribute("position", new Fe(E, 3)),
        g.length ? a.setAttribute("normal", new Fe(g, 3)) : a.computeVertexNormals(),
        y.length && a.setAttribute("uv", new Fe(y, 2)),
        a.computeBoundingBox());
      let x = a.boundingBox,
        b = x.getCenter(new H());
      (a.translate(-b.x, -x.min.y, -b.z), a.computeBoundingBox(), a.computeBoundingSphere(), Cy.set(r, a));
    }
    let c = a.boundingBox,
      l = c.getSize(new H()),
      h = new R(a, tint != null ? ccsShoeTint(o.material, tint, tm ?? 0) : o.material);
    h.castShadow = !0;
    let f = Math.max(t / Math.max(0.001, l.x), n / Math.max(0.001, l.z));
    return (h.scale.setScalar(f), h);
  }
  var Ve = (i, e = 0.8, t = {}) => new X({ color: i, roughness: e, ...t });
  function Qr(i, e, t, n = 1) {
    let s = document.createElement("canvas");
    ((s.width = i), (s.height = e), t(s.getContext("2d")));
    let o = new ut(s);
    return ((o.colorSpace = Ye), (o.anisotropy = 4), (o.wrapS = o.wrapT = gn), o.repeat.set(n, n), o);
  }
  var Ch = (i, e, t, n = 18) => {
      let s = i.getImageData(0, 0, e, t);
      for (let o = 0; o < s.data.length; o += 4) {
        let r = (Math.random() - 0.5) * n;
        ((s.data[o] += r), (s.data[o + 1] += r), (s.data[o + 2] += r));
      }
      i.putImageData(s, 0, 0);
    },
    Fo = (i) => "#" + i.toString(16).padStart(6, "0");
  function i3(i) {
    return Qr(256, 256, (e) => {
      ((e.fillStyle = Fo(i)), e.fillRect(0, 0, 256, 256));
      for (let t = 0; t < 40; t++)
        ((e.fillStyle = `rgba(255,255,255,${Math.random() * 0.06})`),
          e.beginPath(),
          e.arc(Math.random() * 256, Math.random() * 256, 10 + Math.random() * 40, 0, 7),
          e.fill());
      Ch(e, 256, 256, 14);
    });
  }
  function Cn(i, e) {
    return Qr(256, 256, (t) => {
      ((t.fillStyle = Fo(i)), t.fillRect(0, 0, 256, 256));
      for (let n = 0; n < 256; n += 32) {
        ((t.fillStyle = e), t.fillRect(0, n, 256, 2));
        for (let s = (n / 32) % 2 ? 0 : 90; s < 256; s += 180) t.fillRect(s, n, 2, 32);
        ((t.fillStyle = `rgba(0,0,0,${Math.random() * 0.06})`), t.fillRect(0, n + 2, 256, 30));
      }
      Ch(t, 256, 256, 16);
    });
  }
  function n3(i, e) {
    return Qr(256, 64, (t) => {
      for (let n = 0; n < 8; n++) ((t.fillStyle = Fo(n % 2 ? e : i)), t.fillRect(n * 32, 0, 32, 64));
      Ch(t, 256, 64, 10);
    });
  }
  function ei(i, e, t, n = 512, s = 128, maxWidth = n * 100) {
    let o = Qr(n, s, (r) => {
      ((r.fillStyle = Fo(e)),
        r.fillRect(0, 0, n, s),
        (r.strokeStyle = Fo(t)),
        (r.globalAlpha = 0.35),
        (r.lineWidth = 4),
        r.setLineDash([10, 8]),
        r.strokeRect(12, 12, n - 24, s - 24),
        (r.globalAlpha = 1),
        r.setLineDash([]),
        (r.fillStyle = Fo(t)),
        (r.font = `700 ${Math.round(s * 0.48)}px Mitr, sans-serif`),
        (r.textAlign = "center"),
        (r.textBaseline = "middle"),
        r.fillText(i, n / 2, s / 2 + 4, maxWidth));
    });
    return ((o.wrapS = o.wrapT = Fi), o.repeat.set(1, 1), o);
  }
  var tt = (i, e, t, n, s = 0, o = 0, r = 0) => {
      let a = new R(new ee(i, e, t), n);
      return (a.position.set(s, o, r), (a.castShadow = !0), (a.receiveShadow = !0), a);
    },
    Wy = [
      {
        style: "flat",
        id: "clinic",
        name: "คลินิกหมอหมา",
        x: -25,
        z: -11,
        w: 6.4,
        d: 6,
        wall: 0xffedd2,
        trim: 0xb0744a,
        roof: 6074584,
        awning: [16777215, 0xe5be89],
        signBg: 16777215,
        signFg: 1736614,
        door: 10410224,
        goods: [16777215, 14829119, 10410224],
      },
      {
        style: "dome",
        id: "groom",
        name: "อาบน้ำตัดขน",
        x: -14,
        z: -11,
        w: 6.8,
        d: 6,
        wall: 16766692,
        trim: 11875210,
        roof: 16748472,
        awning: [16777215, 16748472],
        signBg: 16774885,
        signFg: 11875210,
        door: 16777215,
        goods: [6080757, 16777215, 16748472],
      },
      {
        style: "gable",
        id: "petshop",
        name: "ร้านสัตว์เลี้ยง",
        x: 22,
        z: -11,
        w: 9.4,
        d: 7,
        wall: 0xffe8c7,
        trim: 0xa97146,
        roof: 4163272,
        awning: [16777215, 15895592],
        signBg: 16774885,
        signFg: 2849727,
        door: 15895592,
        goods: [15895592, 6080757, 16748472, 16765503],
      },
      {
        style: "store",
        id: "grocery",
        name: "ร้านของชำ",
        x: 10,
        z: -11,
        w: 7.8,
        d: 6,
        wall: 16645111,
        trim: 14829119,
        roof: 14829119,
        awning: [14829119, 16777215],
        signBg: 16774885,
        signFg: 14829119,
        door: 14829119,
        goods: [14829119, 16765503, 10215773, 15895592],
      },
    ];
  function qy(i, e) {
    let t = new J(),
      n = [],
      s = 3.6,
      o = 2.8,
      r = s + o,
      a = i.style ?? "gable",
      c = new X({ map: a === "gambrel" ? Cn(i.wall, "#c9a46a") : i3(i.wall), roughness: 0.9 }),
      l = Ve(i.trim, 0.6),
      h = Ve(i.roof, 0.7),
      f = Ve(10410224, 0.08, { metalness: 0.15, emissive: new ae(16765562), emissiveIntensity: 0 }),
      d = Ve(3811872, 0.6),
      u = Ve(16774885, 0.7),
      p = 1.5,
      m = i.w * 0.22,
      E = 1.36,
      g = 2.4,
      y = a === "tower" ? 2.3 : i.w * 0.42,
      x = a === "tower" ? -0.75 : -i.w * 0.2,
      b = 1,
      w = 2.85;
    t.add(tt(i.w, r, i.d - p, c, 0, r / 2, -(i.d + p) / 2));
    {
      let I = new mn();
      (I.moveTo(-i.w / 2, 0), I.lineTo(i.w / 2, 0), I.lineTo(i.w / 2, r), I.lineTo(-i.w / 2, r), I.closePath());
      let k = new So();
      (k.moveTo(x - y / 2, b), k.lineTo(x - y / 2, w), k.lineTo(x + y / 2, w), k.lineTo(x + y / 2, b), k.closePath());
      let D = new So();
      (D.moveTo(m - E / 2, 0.45),
        D.lineTo(m - E / 2, 0.45 + g),
        D.lineTo(m + E / 2, 0.45 + g),
        D.lineTo(m + E / 2, 0.45),
        D.closePath(),
        I.holes.push(k, D));
      let L = new yi(I, { depth: 0.18, bevelEnabled: !1 }),
        q = L.attributes.uv,
        $ = L.attributes.position;
      for (let Z = 0; Z < q.count; Z++) q.setXY(Z, $.getX(Z) / i.w + 0.5, $.getY(Z) / r);
      let te = new R(L, c);
      ((te.position.z = -0.18), (te.castShadow = !0), (te.receiveShadow = !0), t.add(te));
      for (let Z of [-1, 1]) t.add(tt(0.16, r, p, c, Z * (i.w / 2 - 0.08), r / 2, -p / 2));
      t.add(tt(i.w, 0.16, p, c, 0, r - 0.08, -p / 2));
      let Y = new bt({ map: $y(i), emissive: new ae(16769712), emissiveIntensity: 0.32 });
      (Y.map.repeat.set(2, 1), n.push({ m: Y, day: 0.32, night: 1.05 }));
      let O = new bt({ map: jy(i.id), emissive: new ae(16769712), emissiveIntensity: 0.22 });
      n.push({ m: O, day: 0.22, night: 0.8 });
      let U = new R(new Te(i.w - 0.3, s - 0.45), Y);
      (U.position.set(0, 0.45 + (s - 0.45) / 2, -p + 0.01), t.add(U));
      for (let Z of [-1, 1]) {
        let fe = new R(new Te(p, s - 0.45), Y);
        (fe.position.set(Z * (i.w / 2 - 0.17), 0.45 + (s - 0.45) / 2, -p / 2),
          (fe.rotation.y = (-Z * Math.PI) / 2),
          t.add(fe));
      }
      let W = new R(new Te(i.w - 0.3, p), O);
      ((W.rotation.x = -Math.PI / 2), W.position.set(0, 0.46, -p / 2), t.add(W));
      let Q = new R(
        new Te(i.w - 0.3, p),
        new bt({ color: 16774885, emissive: new ae(16773328), emissiveIntensity: 0.5 }),
      );
      ((Q.rotation.x = Math.PI / 2), Q.position.set(0, s - 0.02, -p / 2), t.add(Q));
      for (let Z of [x, m]) {
        let fe = new R(new re(0.22, 0.22, 0.05, 16), new be({ color: 16773568 }));
        (fe.position.set(Z, s - 0.06, -p / 2), t.add(fe));
      }
    }
    (t.add(
      tt(
        i.w + (a === "store" ? 0.5 : 0.12),
        0.45,
        i.d + (a === "store" ? 0.5 : 0.12),
        a === "store" ? Ve(4892896, 0.35) : Ve(10127994, 0.9),
        0,
        0.22,
        -i.d / 2 + (a === "store" ? 0.15 : 0),
      ),
    ),
      t.add(tt(i.w + 0.3, 0.22, i.d + 0.3, l, 0, s, -i.d / 2)),
      t.add(tt(i.w + 0.4, 0.3, i.d + 0.4, l, 0, r + 0.15, -i.d / 2)));
    let v = (I) => {
        let k = new mn();
        (I.forEach(([L, q], $) => ($ ? k.lineTo(L, q) : k.moveTo(L, q))), k.closePath());
        let D = new R(new yi(k, { depth: i.w + 0.5, bevelEnabled: !1 }), h);
        ((D.rotation.y = Math.PI / 2),
          D.position.set(-(i.w + 0.5) / 2, r + 0.3, -i.d / 2),
          (D.castShadow = !0),
          t.add(D));
      },
      _ = i.d / 2;
    if (a === "gable" || a === "tower") {
      v([
        [-_ - 0.5, 0],
        [0, 1.8],
        [_ + 0.5, 0],
      ]);
      for (let I = 0; I < 4; I++)
        t.add(
          tt(
            i.w + 0.52,
            0.06,
            0.08,
            Ve(i.roof, 0.6, { color: new ae(i.roof).multiplyScalar(0.8) }),
            0,
            r + 0.45 + I * 0.38,
            0.2 - I * 0.6 + 0.3,
          ),
        );
    }
    if (a === "gambrel") {
      v([
        [-_ - 0.5, 0],
        [-_ + 0.4, 1.5],
        [0, 2.5],
        [_ - 0.4, 1.5],
        [_ + 0.5, 0],
      ]);
      let I = tt(1.4, 1.2, 0.1, u, 0, r + 1.3, 0.12);
      (t.add(I), t.add(tt(1.1, 0.9, 0.06, f, 0, r + 1.3, 0.18)));
      for (let k of [0.7, -0.7]) {
        let D = tt(0.08, 1.3, 0.08, u, 0, r + 1.3, 0.2);
        ((D.rotation.z = k), t.add(D));
      }
    }
    if (a === "flat") {
      for (let [D, L, q, $] of [
        [i.w + 0.4, 0.2, 0, 0.1],
        [i.w + 0.4, 0.2, 0, -i.d - 0.1],
        [0.2, i.d + 0.4, -i.w / 2 - 0.1, -_],
        [0.2, i.d + 0.4, i.w / 2 + 0.1, -_],
      ])
        t.add(tt(D, 0.7, L, l, q, r + 0.6, $));
      t.add(tt(i.w + 0.2, 0.1, i.d + 0.2, Ve(10132122, 0.9), 0, r + 0.32, -_));
      for (let D of [-1.2, 0.8]) {
        t.add(tt(0.9, 0.6, 0.7, Ve(14673642, 0.5), D, r + 0.65, -_ - 0.8));
        let L = new R(new re(0.25, 0.25, 0.05, 16), d);
        (L.position.set(D, r + 0.97, -_ - 0.8), t.add(L));
      }
      let I = new J();
      I.position.set(i.w / 2 - 0.9, r + 1.5, 0.1);
      let k = Ve(14829119, 0.4, { emissive: new ae(14829119), emissiveIntensity: 0.4 });
      (I.add(tt(0.9, 0.3, 0.12, k, 0, 0, 0)), I.add(tt(0.3, 0.9, 0.12, k, 0, 0, 0)), t.add(I));
    }
    if (a === "dome") {
      let I = new R(new re(Math.min(i.w, i.d) * 0.42, Math.min(i.w, i.d) * 0.42, 0.5, 32), l);
      (I.position.set(0, r + 0.55, -_), t.add(I));
      let k = new R(new we(Math.min(i.w, i.d) * 0.42, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), h);
      (k.position.set(0, r + 0.8, -_), (k.scale.y = 0.85), (k.castShadow = !0), t.add(k));
      let D = new R(new yt(0.15, 0.7, 12), Ve(16765503, 0.3, { metalness: 0.6 }));
      (D.position.set(0, r + 0.8 + Math.min(i.w, i.d) * 0.36 + 0.3, -_),
        t.add(D),
        t.add(tt(i.w + 0.2, 0.12, i.d + 0.2, l, 0, r + 0.33, -_)));
      for (let L of [-i.w / 2 + 0.3, i.w / 2 - 0.3])
        for (let q of [0.15]) {
          let $ = new R(new re(0.16, 0.18, s, 12), u);
          ($.position.set(L, s / 2, q), t.add($));
        }
    }
    if (a === "store") {
      let I = Ve(14829119, 0.35),
        k = Ve(16774885, 0.5);
      (t.add(tt(i.w + 0.7, 0.55, i.d + 0.7, I, 0, r + 0.3, -_)),
        t.add(tt(i.w + 0.3, 0.1, i.d + 0.3, k, 0, r + 0.6, -_)));
      let D = Math.min(i.w * 0.78, 6.2),
        L = 1.9,
        q = (O, U, W, Q, Z, fe) => {
          let _e = new mn();
          (_e.moveTo(-O / 2 + W, -U / 2),
            _e.lineTo(O / 2 - W, -U / 2),
            _e.quadraticCurveTo(O / 2, -U / 2, O / 2, -U / 2 + W),
            _e.lineTo(O / 2, U / 2 - W),
            _e.quadraticCurveTo(O / 2, U / 2, O / 2 - W, U / 2),
            _e.lineTo(-O / 2 + W, U / 2),
            _e.quadraticCurveTo(-O / 2, U / 2, -O / 2, U / 2 - W),
            _e.lineTo(-O / 2, -U / 2 + W),
            _e.quadraticCurveTo(-O / 2, -U / 2, -O / 2 + W, -U / 2));
          let ge = new R(
            new yi(_e, { depth: Q, bevelEnabled: !0, bevelSize: 0.05, bevelThickness: 0.05, bevelSegments: 3 }),
            Z,
          );
          return (ge.position.set(0, r + 0.6 + L / 2 + 0.15, -_ * 0.35 + fe), (ge.castShadow = !0), t.add(ge), ge);
        };
      (q(D, L, 0.4, 0.35, I, 0), q(D - 0.35, L - 0.35, 0.3, 0.42, k, 0.02));
      let $ = q(D - 0.9, L - 0.85, 0.42, 0.5, I, 0.04),
        te = new R(new Te(D - 1.1, L - 1), new be({ map: ei(i.name, 14829119, 16777215, 512, 150), transparent: !1 }));
      (te.position.set(0, r + 0.6 + L / 2 + 0.15, -_ * 0.35 + 0.66), t.add(te));
      for (let O of [-1, 1]) t.add(tt(0.14, 0.5, 0.14, Ve(10132122, 0.6), O * D * 0.32, r + 0.75, -_ * 0.35 + 0.15));
      let Y = tt(y * 0.7, 0.28, 0.32, I, x, b - 0.3, 0.3);
      t.add(Y);
      for (let O = 0; O < 4; O++) {
        let U = new R(new we(0.16, 10, 8), Ve(7192395, 0.7));
        (U.position.set(x - y * 0.26 + O * y * 0.17, b - 0.08, 0.3), t.add(U));
      }
      for (let O of [-1, 1]) t.add(tt(0.3, r, 0.3, k, O * (i.w / 2 + 0.02), r / 2, 0.02));
    }
    if (a === "tower") {
      let k = -i.w / 2 + 0.2,
        D = -0.4,
        L = new R(new re(1.05, 1.05, r + 1.2, 24), c);
      (L.position.set(k, (r + 1.2) / 2, D), (L.castShadow = !0), t.add(L));
      let q = new R(new yt(1.05 + 0.25, 2.2, 24), h);
      (q.position.set(k, r + 1.2 + 1.1, D), (q.castShadow = !0), t.add(q));
      let $ = tt(0.5, 0.3, 0.02, Ve(16748472, 0.6), k + 0.27, r + 3.4, D);
      (t.add($), t.add(tt(0.03, 0.7, 0.03, d, k, r + 3.3, D)));
      for (let te of [s + 1.4, r + 0.6]) {
        let Y = new R(new gt(0.32, 18), f);
        (Y.position.set(k, te, D + 1.05 + 0.01), t.add(Y));
        let O = new R(new vt(0.33, 0.05, 6, 18), u);
        (O.position.copy(Y.position), t.add(O));
      }
    }
    let S = Ve(i.door, 0.45, { metalness: 0.2 }),
      M = new X({ color: 13954295, roughness: 0.04, metalness: 0.1, transparent: !0, opacity: 0.22, depthWrite: !1 });
    {
      let k = m;
      for (let [q, $, te, Y] of [
        [E + 0.24, 0.14, 0, 0.45 + g + 0.05],
        [0.12, g + 0.1, -E / 2 - 0.06, 0.45 + g / 2],
        [0.12, g + 0.1, E / 2 + 0.06, 0.45 + g / 2],
      ])
        t.add(tt(q, $, 0.22, l, k + te, Y, -0.09));
      for (let q of [-1, 1]) {
        let $ = k + (q * E) / 4;
        (t.add(tt(E / 2 - 0.02, 0.1, 0.06, S, $, 0.45 + 0.08, -0.12)),
          t.add(tt(E / 2 - 0.02, 0.1, 0.06, S, $, 0.45 + g - 0.08, -0.12)),
          t.add(tt(0.07, g - 0.06, 0.06, S, $ - q * (E / 4 - 0.05), 0.45 + g / 2, -0.12)),
          t.add(tt(0.07, g - 0.06, 0.06, S, $ + q * (E / 4 - 0.05), 0.45 + g / 2, -0.12)),
          t.add(tt(E / 2 - 0.12, 0.3, 0.06, S, $, 0.45 + 0.28, -0.12)));
        let te = new R(new Te(E / 2 - 0.12, g - 0.5), M);
        (te.position.set($, 0.45 + 0.43 + (g - 0.5) / 2, -0.12), (te.renderOrder = 3), t.add(te));
        let Y = new R(new re(0.025, 0.025, 0.7, 8), Ve(14211288, 0.2, { metalness: 0.9 }));
        (Y.position.set(k - q * 0.12, 0.45 + 1.15, -0.02), t.add(Y));
      }
      let D = new R(new Te(0.46, 0.2), new be({ map: ei("OPEN", 14829119, 16777215, 192, 80) }));
      (D.position.set(k + E / 4, 0.45 + 1.75, -0.08),
        t.add(D),
        t.add(tt(1.9, 0.08, 0.7, Ve(10127994, 0.9), k, 0.42, 0.33)));
      let L = new R(new Te(1.2, 0.55), Ve(9067051, 0.95));
      ((L.rotation.x = -Math.PI / 2), L.position.set(k, 0.465, 0.35), t.add(L));
    }
    {
      let I = (b + w) / 2,
        k = w - b;
      for (let [L, q, $, te] of [
        [y + 0.2, 0.12, x, w + 0.04],
        [y + 0.2, 0.12, x, b - 0.04],
        [0.12, k, x - y / 2 - 0.04, I],
        [0.12, k, x + y / 2 + 0.04, I],
        [0.07, k, x, I],
      ])
        t.add(tt(L, q, 0.2, l, $, te, -0.05));
      let D = new R(new Te(y, k), M);
      (D.position.set(x, I, -0.06), (D.renderOrder = 3), t.add(D), t.add(tt(y + 0.4, 0.1, 0.36, u, x, b - 0.08, 0.12)));
    }
    let T = [];
    {
      let I = new bt({ color: 16774885, emissive: new ae(16771264), emissiveIntensity: 0.25 }),
        k = -0.75;
      (t.add(tt(y - 0.2, 0.5, 0.8, I, x, 0.7, k)), t.add(tt(y * 0.6, 0.45, 0.45, I, x, 1.18, k - 0.15)));
      let D = Math.max(3, Math.round(y / 0.6));
      for (let L = 0; L < D; L++) T.push(new H(x - (y - 0.6) / 2 + (L * (y - 0.6)) / (D - 1), 0.95, k + 0.2));
      for (let L = 0; L < 3; L++) T.push(new H(x - y * 0.2 + L * y * 0.2, 1.41, k - 0.15));
      i.goods.forEach((L, q) => {
        let $ = new R(q % 2 ? new we(0.14, 12, 10) : new ee(0.24, 0.32, 0.18), Ve(L, 0.6));
        ($.position.set(x - y / 2 + 0.4 + (q * (y - 0.8)) / Math.max(1, i.goods.length - 1), 0.62, -1.3), t.add($));
      });
    }
    let A = new R(
      new re(0.85, 0.85, i.w * 0.92, 24, 1, !0, 0, Math.PI / 2),
      new X({ map: n3(i.awning[0], i.awning[1]), side: Ke, roughness: 0.8 }),
    );
    ((A.rotation.z = Math.PI / 2), A.position.set(0, 2.25, 0.02), (A.castShadow = !0), t.add(A));
    for (let I of [-1, 1]) {
      let k = new R(new gt(0.85, 16, 0, Math.PI / 2), Ve(i.awning[1], 0.8, { side: Ke }));
      ((k.rotation.y = -Math.PI / 2), k.position.set(I * i.w * 0.46, 2.25, 0.02), t.add(k));
    }
    {
      let I = Ve(2829099, 0.4, { metalness: 0.6 });
      for (let k of [-1, 1]) {
        let D = new R(new re(0.025, 0.025, 1, 6), I);
        ((D.rotation.x = 0.9), D.position.set(k * (i.w * 0.46 - 0.05), 1.95, 0.38), t.add(D));
      }
    }
    for (let I = 0; I < 14; I++) {
      let k = new R(
        new we(0.16, 10, 6, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2),
        Ve(I % 2 ? i.awning[1] : i.awning[0], 0.8),
      );
      (k.position.set(-i.w * 0.46 + 0.16 + (I * (i.w * 0.92 - 0.32)) / 13, 2.27, 0.86), t.add(k));
    }
    let F = new X({
      map: ei(i.name, i.signBg, i.signFg),
      roughness: 0.6,
      emissive: new ae(16777215),
      emissiveIntensity: 0,
    });
    ((F.emissiveMap = F.map), n.push({ m: F, day: 0, night: 0.85 }));
    let C = new R(new ee(a === "store" ? 0.01 : i.w * 0.7, a === "store" ? 0.01 : 0.75, 0.12), [l, l, l, l, F, l]);
    (C.position.set(0, s + 0.62, 0.1), (C.castShadow = !0), t.add(C));
    for (let I of [-i.w * 0.27, i.w * 0.27]) {
      t.add(tt(1.1, 1.3, 0.12, u, I, s + 1.5, 0.03));
      let k = tt(0.9, 1.1, 0.05, f, I, s + 1.5, 0.08);
      t.add(k);
      for (let D of [-0.72, 0.72]) t.add(tt(0.36, 1.2, 0.06, Ve(i.trim, 0.7), I + D, s + 1.5, 0.08));
      t.add(tt(1.2, 0.22, 0.35, Ve(12738618, 0.8), I, s + 0.85, 0.2));
      for (let D = 0; D < 6; D++) {
        let L = new R(new we(0.1, 8, 6), Ve(D % 2 ? 6075454 : [16740241, 16765503, 16777215][D % 3], 0.8));
        (L.position.set(I - 0.45 + D * 0.18, s + 1.02, 0.2), t.add(L));
      }
    }
    let P = Ve(16774080, 0.3, { emissive: new ae(16762976), emissiveIntensity: 0.2 });
    for (let I of [-0.95, 0.95]) {
      t.add(tt(0.08, 0.3, 0.2, d, m + I, 2.4, 0.1));
      let k = new R(new we(0.12, 10, 8), P);
      (k.position.set(m + I, 2.65, 0.25), t.add(k));
    }
    return (
      t.position.set(i.x, 0, i.z),
      e.add(t),
      {
        group: t,
        door: new H(i.x + m, 0, i.z + 0.9),
        vitrine: T.map((I) => I.clone().add(t.position)),
        glassM: f,
        lampM: P,
        nightM: n,
        glassF: M,
        solid: { x: i.x, z: i.z - i.d / 2, hw: i.w / 2 + 0.3, hd: i.d / 2 + 0.35 },
      }
    );
  }
  var s3 = 15,
    o3 = 12;
  function jy(i) {
    if (i === "grocery" || i === "pet")
      return Cn(i === "pet" ? 14267498 : 13208139, i === "pet" ? "#9a7a3a" : "#8a5a2b");
    if(i==="petshop")return Cn(0xc6a37a,"#9a7957");
    let e = { chow: ["#ffe3ea", "#fff6e5"], clinic: ["#ffefd8", "#f8e6cd"], groom: ["#f4c3cf", "#fff6f3"] },
      [t, n] = e[i] ?? ["#eee", "#fff"];
    return Qr(256, 256, (s) => {
      for (let o = 0; o < 4; o++)
        for (let r = 0; r < 4; r++) ((s.fillStyle = (r + o) % 2 ? t : n), s.fillRect(r * 64, o * 64, 64, 64));
      s.strokeStyle = "rgba(0,0,0,.08)";
      for (let o = 0; o <= 4; o++)
        (s.beginPath(),
          s.moveTo(o * 64, 0),
          s.lineTo(o * 64, 256),
          s.moveTo(0, o * 64),
          s.lineTo(256, o * 64),
          s.stroke());
      Ch(s, 256, 256, 8);
    });
  }
  function $y(i) {
    return Qr(
      256,
      256,
      (e) => {
        if (((e.fillStyle = Fo(i.wall)), e.fillRect(0, 0, 256, 256), i.id === "chow")) {
          for (let t = 0; t < 256; t += 32) ((e.fillStyle = "rgba(255,255,255,.35)"), e.fillRect(t, 0, 14, 256));
          for (let t = 0; t < 16; t++)
            ((e.font = "22px serif"), e.fillText("🐾", (t % 4) * 64 + 20, Math.floor(t / 4) * 64 + 40));
        } else if (i.id === "clinic")
          ((e.fillStyle = "rgba(255,255,255,.6)"),
            e.fillRect(0, 150, 256, 106),
            (e.fillStyle = Fo(i.trim)),
            e.fillRect(0, 146, 256, 6));
        else if (i.id === "groom")
          for (let t = 0; t < 40; t++)
            ((e.strokeStyle = "rgba(255,255,255,.7)"),
              (e.lineWidth = 2),
              e.beginPath(),
              e.arc(Math.random() * 256, Math.random() * 256, 4 + Math.random() * 14, 0, 7),
              e.stroke());
        else if (i.id === "grocery") {
          e.fillStyle = "rgba(150,70,40,.25)";
          for (let t = 0; t < 256; t += 24)
            for (let n = (t / 24) % 2 ? 0 : 24; n < 256; n += 48) e.fillRect(n + 1, t + 1, 46, 22);
        } else for (let t = 0; t < 256; t += 28) ((e.fillStyle = "rgba(0,0,0,.12)"), e.fillRect(t, 0, 2, 256));
        Ch(e, 256, 256, 10);
      },
      3,
    );
  }
  var t3 = 3.2,
    B7 = -3.4;
  function Ep(i, e, t, n, s, o, r, a, c, l = 3.6) {
    let h = s ? new be({ map: s, toneMapped:false }) : new be({ color: 12575735 }),
      f = t / 2 - 0.02,
      d = (x, b, w, v) => {
        let _ = new Te(w, v),
          S = _.attributes.uv,
          M = _.attributes.position;
        for (let A = 0; A < S.count; A++) {
          let F = M.getX(A),
            C = M.getY(A);
          S.setXY(A, (e / 2 - (x - F)) / e, (b + v / 2 + C) / n);
        }
        let T = new R(_, h);
        return (T.position.set(x, b + v / 2, f), (T.rotation.y = Math.PI), i.add(T), T);
      },
      u = Ve(o, 0.5),
      p = Ve(r, 0.45, { metalness: 0.2 }),
      m = ccsClearGlass(),
      E = 1.6,
      g = 2.5,
      y = t / 2 - 0.08;
    if (!Number.isNaN(a)) {
      d(a, 0, E, g);
      for (let [x, b, w, v] of [
        [E + 0.3, 0.16, 0, g + 0.06],
        [0.15, g + 0.1, -E / 2 - 0.07, g / 2],
        [0.15, g + 0.1, E / 2 + 0.07, g / 2],
      ])
        i.add(tt(x, b, 0.2, u, a + w, v, y));
      for (let x of [-1, 1]) {
        let b = a + (x * E) / 4;
        (i.add(tt(E / 2 - 0.02, 0.1, 0.06, p, b, g - 0.06, y - 0.04)),
          i.add(tt(0.08, g, 0.06, p, b - x * (E / 4 - 0.05), g / 2, y - 0.04)),
          i.add(tt(0.08, g, 0.06, p, b + x * (E / 4 - 0.05), g / 2, y - 0.04)),
          i.add(tt(E / 2 - 0.12, 0.32, 0.06, p, b, 0.16, y - 0.04)));
        let w = new R(new Te(E / 2 - 0.14, g - 0.45), m);
        (w.position.set(b, 0.32 + (g - 0.45) / 2, y - 0.06), (w.rotation.y = Math.PI), (w.renderOrder = 3), i.add(w));
        let v = new R(new re(0.025, 0.025, 0.7, 8), Ve(14211288, 0.2, { metalness: 0.9 }));
        (v.position.set(a - x * 0.14, 1.1, y - 0.12), i.add(v));
      }
    }
    if (l > 0) {
      d(c, 0.95, l, 1.95);
      for (let [_, S, M, T] of [
        [l + 0.24, 0.14, c, 2.9 + 0.05],
        [l + 0.24, 0.14, c, 0.95 - 0.05],
        [0.14, 1.95, c - l / 2 - 0.05, 0.95 + 1.95 / 2],
        [0.14, 1.95, c + l / 2 + 0.05, 0.95 + 1.95 / 2],
        [0.08, 1.95, c, 0.95 + 1.95 / 2],
      ])
        i.add(tt(_, S, 0.16, u, M, T, y));
      let v = new R(new Te(l, 1.95), m);
      (v.position.set(c, 0.95 + 1.95 / 2, y - 0.06),
        (v.rotation.y = Math.PI),
        (v.renderOrder = 3),
        i.add(v),
        i.add(tt(l + 0.4, 0.08, 0.32, u, c, 0.95 - 0.12, y - 0.14)));
    }
  }
  function ccsStockPetShop(room){
    const stock=new J();
    stock.name="petshop-menu-models";
    stock.userData.noMerge=true;
    room.group.add(stock);
    let signature;
    function refresh(){
      const items=g4("petshop"), id=items.map(a=>a.key).join("|");
      if(signature===id)return;
      const models=items.map(item=>({item,model:item.make()}));
      stock.clear();room.wares.length=0;
      let complete=true;
      function display(entry,x,y,z,yaw,width,height,depth,primary){
        const {item,model}=entry;
        const mesh=new J(), body=primary?model:model.clone(true);
        mesh.add(body);
        const box=new mt().setFromObject(mesh),size=box.getSize(new H()),center=box.getCenter(new H());
        if(box.isEmpty()){complete=false;return}
        body.position.sub(new H(center.x,box.min.y,center.z));
        mesh.scale.setScalar(Math.min(width/size.x,height/size.y,depth/size.z));
        mesh.rotation.y=yaw;mesh.position.set(x,y,z);mesh.name=item.key;stock.add(mesh);
        if(primary)room.wares.push({key:item.key,label:item.label,price:item.price,mesh,pos:new H(x,0,z+1).add(room.origin)});
      }
      // v368: วางของ "ในช่อง" ตามเสากั้นจริงของตู้ — วัดกว้างของแต่ละชิ้นแล้วเว้นช่องไฟเท่ากัน (เดิมหารระยะเท่ากันทั้งตู้ ของเลยคร่อมเสา)
      const sz=(m)=>m.sz??=new mt().setFromObject(m.model).getSize(new H());
      function bay(put,L,inner,maxH,dep){
        const cap=(inner-.05*(L.length+1))/L.length,W=L.map(([m])=>{const q=sz(m);return q.x*Math.min(cap/q.x,maxH/q.y,dep/q.z)}),gap=(inner-W.reduce((a,b)=>a+b,0))/(L.length+1);
        let x=-inner/2;L.forEach(([m,p],i)=>{x+=gap;put(m,x+W[i]/2,W[i]+.0005,p);x+=W[i]});
      }
      const BN=6,BW=8.7/BN;
      for(let row=0;row<3;row++){
        const list=models.filter((_,i)=>i%3===row),n=list.length;
        for(let b=0;b<BN;b++){
          let L=list.slice(Math.round(b*n/BN),Math.round((b+1)*n/BN)).map(m=>[m,true]);
          if(!L.length)L=[[list[b%n],false]];
          if(L.length===1&&sz(L[0][0]).x/sz(L[0][0]).y<1.35)L.push([L[0][0],false]);   // ช่องที่มีของชิ้นเดียว วางตัวโชว์คู่กัน
          bay((m,x,w,p)=>display(m,2.5-4.35+(b+.5)*BW+x,1.496-row*.7,-room.D/2+.43,0,w,.56,.54,p),L,BW-.11,.56,.54);
        }
      }
      // ตู้ขนม/ของกัดแทะ: 4 ช่อง 3 ชั้น ช่องละชนิด วางหน้ากระดานแบบชั้นขายของจริง
      const side=models.filter(m=>m.item.key.startsWith("toy:")||m.item.key==="treat"),SW=5.9/4;
      side.length&&[0,1,2].forEach(r=>{for(let b=0;b<4;b++){const m=side[(b+r*3)%side.length],q=sz(m),k=q.x/q.y>1.5?1:q.x/q.y>.95?2:3;
        bay((m2,x,w)=>display(m2,6.98,.306+(2-r)*.84,-.15-2.95+(b+.5)*SW+x,-Math.PI/2,w,.60,.50,false),Array.from({length:k},()=>[m,false]),SW-.12,.60,.50);}});
      signature=complete?id:null;
    }
    room.refreshPetStock=refresh;
    refresh();
    ccsToys2Load().then(refresh);
  }
  function Xy(i, e, t, n, s, o = !1) {
    let r = new J();
    r.position.copy(t);
    let a = o ? 21 : i.id === "groom" ? 20 : s3,
      c = o ? 15 : o3,
      l = 4.6,
      h = o
        ? new X({ map: N7(a, c), roughness: 0.35, metalness: 0.05 })
        : new X({ map: jy(i.id), roughness: i.id === "clinic" || i.id === "groom" ? 0.35 : 0.75 });
    if(!o)h.map.repeat.set(i.id==="petshop"?2:4,3);
    let f = new X({ map: o ? G7() : $y(i), roughness: 0.9, side: Ke }),
      d = new R(new Te(a, c), h);
    ((d.rotation.x = -Math.PI / 2), (d.receiveShadow = !0), r.add(d));
    let u = new R(new Te(a, c), Ve(16774885, 0.9, { side: Ke, emissive: new ae(16774885), emissiveIntensity: 0.45 }));
    ((u.rotation.x = Math.PI / 2), (u.position.y = l), (u.castShadow = !0), (u.userData.noMerge = !0), r.add(u));
    for (let [k, D, L, q] of [
      [0, -c / 2, 0, a],
      [-a / 2, 0, Math.PI / 2, c],
      [a / 2, 0, -Math.PI / 2, c],
      [0, c / 2, Math.PI, a],
    ]) {
      let $ = new R(new Te(q, l), f);
      ($.position.set(k, l / 2, D),
        ($.rotation.y = L),
        ($.receiveShadow = !0),
        ($.castShadow = !0),
        ($.userData.noMerge = !0),
        r.add($), // v89: เอาบัวผนังล่าง (แถบสีเข้ม) ออก — ซ้อนระนาบกับตู้/เสาชิดผนังจนกะพริบ
        r.add(
          tt(
            L === 0 || L === Math.PI ? q : 0.08,
            0.16,
            L === 0 || L === Math.PI ? 0.08 : q,
            Ve(16774885, 0.6),
            k,
            l - 0.08,
            D,
          ),
        ));
    }
    Ep(r, a, c, l, s, i.trim, i.door, t3, B7);
    let p = new R(new gt(0.85, 40), new be({ map: r3(i) }));
    if(i.id!=="groom"&&i.id!=="clinic"&&i.id!=="petshop"){
      p.position.set(0,3.16,-c/2+.06);r.add(p);
    }
    let m = new R(new gt(2, 40), Ve(i.awning[1], 0.95));
    ((m.rotation.x = -Math.PI / 2), m.position.set(0, 0.01, 2.2), m.scale.set(1.5, 1, 1), i.id!=="clinic" && i.id!=="petshop" && r.add(m));
    let E = new R(new Te(2, 1), Ve(9067051, 0.95));
    ((E.rotation.x = -Math.PI / 2), E.position.set(t3, 0.012, c / 2 - 0.8), r.add(E));
    let g = new X({ map: Cn(10185274, "#6b4220"), roughness: 0.7 }),
      y = Jr,
      x = o ? y.counter.x : -4.6,
      b = o ? y.counter.z : -3.3,
      w = Ve(16773577, 0.5);
    const counterStart = r.children.length; // v287: เก็บชิ้นเคาน์เตอร์ไว้เป็นกลุ่มเดียว ย้าย/หมุนได้
    if (o) {
      let k = Ve(0xf6ad29, 0.55),
        D = Ve(0xb6251e, 0.45),
        L = y.counter;
      (r.add(tt(L.len, 0.78, L.d, k, L.x, 0.39, L.z)),
        r.add(tt(L.len + 0.08, 0.06, L.d + 0.14, w, L.x, 0.81, L.z)),
        r.add(tt(L.len, 0.16, 0.02, D, L.x, 0.6, L.z - L.d / 2 - 0.011)),
        r.add(tt(L.d, 0.78, L.armLen, k, L.armX, 0.39, L.z + L.d / 2 + L.armLen / 2)),
        r.add(tt(L.d + 0.14, 0.06, L.armLen + 0.04, w, L.armX, 0.81, L.z + L.d / 2 + L.armLen / 2)),
        r.add(tt(0.02, 0.16, L.armLen, D, L.armX + L.d / 2 + 0.011, 0.6, L.z + L.d / 2 + L.armLen / 2)),
        r.add(tt(0.46, 0.2, 0.38, Ve(2763312, 0.4, { metalness: 0.3 }), L.regX, 0.94, L.z)),
        r.add(
          tt(
            0.36,
            0.26,
            0.03,
            Ve(1118481, 0.3, { emissive: new ae(3836888), emissiveIntensity: 0.6 }),
            L.regX,
            1.18,
            L.z + 0.12,
          ),
        ));
      let q = new R(new we(0.1, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), Ve(16765503, 0.2, { metalness: 0.8 }));
      (q.position.set(L.regX + 0.55, 0.84, L.z - 0.22), r.add(q));
      let $ = Ve(13159634, 0.25, { metalness: 0.85 });
      for (let te = 0; te < 3; te++) {
        let Y = L.qx + te * 0.9,
          O = new R(new re(0.035, 0.05, 0.95, 10), $);
        if ((O.position.set(Y, 0.47, L.qz - 0.55), r.add(O), te)) {
          let U = new R(new ee(0.9, 0.06, 0.012), Ve(15073298, 0.5));
          (U.position.set(Y - 0.45, 0.82, L.qz - 0.55), r.add(U));
        }
      }
    } else {
      const front=Ae({clinic:0xeec99a,groom:0x9c6079,petshop:0xcc955d}[i.id]??0x935f41,.65);
      ccsRoundedMesh(r,3.67,.63,.96,.13,front,x,.348,b);
      ccsRoundedMesh(r,3.51,.53,.04,.018,g,x,.33,b+.484);
      ccsRoundedMesh(r,3.82,.085,1.10,.04,w,x,.684,b);
      ccsRoundedMesh(r,3.40,.07,.044,.019,Ae(0xc19360,.37,{metalness:.4}),x,.57,b+.511);
    }
    if (!o) {
      // v204: กล่องแดงบนเคาน์เตอร์ → คลินิก: กล่องปฐมพยาบาลขาวกาชาดแดง · ร้านอื่น: เครื่องคิดเงิน
      if (i.id === "clinic" && typeof ccsCrossTex == "function") {
        r.add(tt(0.5, 0.3, 0.36, Ve(16316664, 0.4), x + 1.1, 0.87, b));
        for (let [py, pz, rx] of [[0.87, b + 0.181, 0], [1.021, b, -Math.PI / 2]]) {
          let cp = new R(new Te(0.22, 0.22), new be({ map: ccsCrossTex() }));
          (cp.position.set(x + 1.1, py, pz), (cp.rotation.x = rx), r.add(cp));
        }
        r.add(tt(0.2, 0.04, 0.04, Ve(14829119, 0.4), x + 1.1, 1.05, b));
      } else {
        let rg = Ve(3092528, 0.45, { metalness: 0.3 });
        (r.add(tt(0.46, 0.14, 0.4, rg, x + 1.1, 0.79, b)), r.add(tt(0.46, 0.05, 0.22, Ve(14211288, 0.5), x + 1.1, 0.88, b + 0.06)));
        let kp = tt(0.4, 0.03, 0.2, rg, x + 1.1, 0.9, b + 0.06);
        ((kp.rotation.x = -0.35), r.add(kp));
        (r.add(tt(0.06, 0.2, 0.06, rg, x + 1.1, 1.0, b - 0.12)), r.add(tt(0.34, 0.2, 0.04, Ve(1118481, 0.3, { emissive: new ae(3836888), emissiveIntensity: 0.6 }), x + 1.1, 1.16, b - 0.12)));
      }
      let k = new R(new we(0.1, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), Ve(16765503, 0.2, { metalness: 0.8 }));
      (k.position.set(x - 0.6, 0.72, b + 0.2), r.add(k));
    }
    const counterG = new J();
    counterG.name = "shop-counter";
    if (!o) {
      for (const ch of r.children.slice(counterStart)) (ch.position.x -= x), (ch.position.z -= b), counterG.add(ch);
      counterG.position.set(x, 0, b);
      r.add(counterG);
    }
    for (let k of [-4, 0, 4]) {
      // v82: โคมกระดาษสาแบบเดียวกับบ้านข้าวต้ม ทุกร้าน
      if (o && !ccsRiceLamp(r, k, l, 0)) {
        let D = new R(new yt(0.45, 0.35, 16, 1, !0), Ve(i.trim, 0.6, { side: Ke }));
        (D.position.set(k, l - 0.6, 0), r.add(D));
        let L = new R(new we(0.14, 10, 8), new be({ color: 16773568 }));
        (L.position.set(k, l - 0.75, 0), r.add(L));
      }
      let q = new En(i.id==="clinic"?0xffefd9:0xffe2c5, o?8:6, 12, 1.6);
      (q.position.set(k, l - 0.9, 0), r.add(q));
    }
    let v = new En(16773336, 4, 16, 1.4);
    (v.position.set(0, 3, 3.5), r.add(v));
    const petshop=i.id==="petshop";
    const retail=petshop?[]:n.filter(item=>!item.noShelf);
    // v321: Dog Spa วางเครื่องแต่งกายที่ขายครบทุกชิ้นบนชั้น (3 ระดับ บนชั้นหลังร้าน + ชั้นผนังขวา)
    const groomShop=i.id==="groom";
    const stockRows=petshop||groomShop?[.85,1.55,.15]:[.85];
    let _ = o
        ? new X({ color: 16053494, roughness: 0.45, metalness: 0.35 })
        : new X({ map: Cn(11565636, "#7a4a24"), roughness: 0.7 }),
      S = o ? new X({ color: 2368554, roughness: 0.7 }) : _,
      M = o ? new X({ color: 16769280, roughness: 0.5 }) : null,
      T = [],
      A = [],
      F = n.length > 13,
      C = (k, D, L, q, $ = !1) => {
        let te = new J();
        if(petshop)te.name="petshop-stock-shelf";
        (te.position.set(k, 0, D),
          (te.rotation.y = L),
          $ ? o && te.add(tt(q, 2.2, 0.06, S, 0, 1.1, 0)) : te.add(tt(q, 2.2, 0.08, S, 0, 1.1, -0.35)));
        for (const level of [.05,.75,1.45,2.15]) {
          const shelf=new R(ccsShelfSlab(q,.084,$?1.3:.70,.17),_);
          shelf.position.y=level;te.add(shelf);
          if(M) for(const side of $ ? [-1,1] : [1]){
            ccsRoundedMesh(te,q-.30,.075,.061,.030,M,0,level+.012,side*($?.65:.35));
          }
        }
        for (let U of [-q / 2, q / 2]) ccsRoundedMesh(te,.105,2.2,$ ? 1.3 : .7,.051,o ? S : _,U,1.1,0);
        r.add(te);
        let Y = petshop ? Math.max(10,Math.ceil(retail.length/stockRows.length)) : groomShop ? Math.max(3, Math.round(q / 0.46)) : Math.max(1, Math.round(q / (F ? 0.82 : 1.1))),   // v334: ร้านอาบน้ำตัดขน ช่องวางห่างเท่ากัน ~46 ซม. ทุกชั้น (เดิมคำนวณตามจำนวนสินค้า ชั้นล่างเลยโหรง)
          O = $ ? [L, L + Math.PI] : [L];
        for (let U of O) {
          let W = $ ? 0.35 : 0;
          for (const itemY of stockRows) for (let Z = 0; Z < Y; Z++) {
            let fe = -q / 2 + (Z + 0.5) * (q / Y),
              _e = k + Math.cos(L) * fe + Math.sin(U) * W,
              ge = D - Math.sin(L) * fe + Math.cos(U) * W;
            T.push([_e + Math.sin(U) * 1, ge + Math.cos(U) * 1, U, itemY, q/Y]);
          }
          let Q = Math.max(2, Math.round(q / 0.55));
          for (let Z of petshop||groomShop?[2.23]:[0.13, 1.53, 2.23])
            for (let fe = 0; fe < Q; fe++) {
              let _e = -q / 2 + (fe + 0.5) * (q / Q);
              A.push({
                pos: new H(k + Math.cos(L) * _e + Math.sin(U) * W, Z, D - Math.sin(L) * _e + Math.cos(U) * W).add(t),
                ry: U,
                level: Z,
              });
            }
        }
      };
    const clinic = i.id === "clinic";
    const backShelf=petshop?{x:2.5,len:8.6}:clinic?{x:3.25,len:5.55}:i.id==="groom"?{x:4.22,len:4.27}:{x:2.6,len:7.2};
    if (o) for (let k of y.shelves) C(k.x, k.z, k.ry, k.len, k.both);
    else {
      C(backShelf.x,-c/2+.55,0,backShelf.len);
      if (!clinic&&!petshop&&i.id!=="groom") C(-a/2+.45,.9,Math.PI/2,6.2);   // v321: Dog Spa ผนังซ้ายเป็นโซนอาบน้ำ
      if (!clinic&&!petshop) C(a/2-.45,.9,-Math.PI/2,6.2);
    }
    let P = o
      ? O7(t)
      : [
          { x: t.x + x, z: t.z + b, hw: 2, hd: 0.7 },
          { x: t.x + backShelf.x, z: t.z - c / 2 + 0.55, hw: backShelf.len/2+.16, hd: 0.6 },
          ...(clinic||petshop ? [] : [...(i.id==="groom"?[]:[{ x: t.x - a / 2 + 0.45, z: t.z + 0.9, hw: 0.6, hd: 3.3 }]),
          { x: t.x + a / 2 - 0.45, z: t.z + 0.9, hw: 0.6, hd: 3.3 }]),
        ];
    F && !o && i.id !== "petshop" && i.id !== "groom" && (C(2.4, -0.4, 0, 3.6, !0), P.push({ x: t.x + 2.4, z: t.z - 0.4, hw: 2, hd: 0.8 })); // v112: ร้านสัตว์เลี้ยงไม่ตั้งชั้นกลางร้าน (บังคอกน้องหมา)
    let I = [];
    return (
      (groomShop ? ccsGroomStock(retail, T.length) : retail.slice(0, T.length)).forEach((k, D) => {
        let [L, q, $, itemY, pitch] = T[D],
          te = k.make();
        groomShop && ccsGroomFit(te, itemY);   // v334: ปรับขนาดสินค้าให้พอดีช่องเท่า ๆ กัน (มงกุฎไม่ใหญ่เกิน โบว์/แว่นไม่เล็กจนหาย) และวางแนบพื้นชั้น
        (te.position.set(L - Math.sin($) * 1, groomShop ? te.position.y : itemY, q - Math.cos($) * 1),
          (te.rotation.y = $),
          te.traverse((O) => {
            O.castShadow = !0;
          }),
          r.add(te));
        // v286: เอาป้ายราคาสีขาวบนชั้นออก (ซื้อได้จากเมนูเจ้าของร้านอย่างเดียว) · โมเดลสินค้ายังวางบนชั้นเหมือนเดิม
        I.push({ key: k.key, label: k.label, price: k.price, pos: new H(L, 0, q).add(t), mesh: te });
      }),
      e.add(r),
      {
        id: i.id,
        group: r,
        origin: t,
        exit: new H(t3, 0, c / 2 - 0.8).add(t),
        keeperSpot: new H(o ? y.keeper.x : x, 0, o ? y.keeper.z : b - 0.9).add(t),
        keeperYaw: o ? Math.PI : 0,
        counter: o ? null : counterG,
        wares: I,
        solids: P,
        decor: A,
        bounds: { x0: t.x - a / 2 + 0.5, x1: t.x + a / 2 - 0.5, z0: t.z - c / 2 + 0.5, z1: t.z + c / 2 - 0.4 },
        W: a,
        D: c,
      }
    );
  }
  var Jr = {
    aisle: { x0: 0.8, x1: 5.6 },
    counter: { x: -7.75, z: 5, len: 4.3, d: 0.9, armX: -6.05, armLen: 1.95, regX: -7.6, qx: -7.6, qz: 4 },
    keeper: { x: -7.9, z: 6.45 },
    queue: [
      [-7.6, 4],
      [-6.7, 4],
      [-5.8, 4],
      [-4.9, 3.9],
    ],
    shelves: [
      { x: -5.55, z: -6.95, ry: 0, len: 8.1, both: !1 },
      { x: 2.75, z: -6.95, ry: 0, len: 6.3, both: !1 },
      { x: -10.05, z: -1.6, ry: Math.PI / 2, len: 8.6, both: !1 },
      { x: -5.2, z: -0.6, ry: Math.PI / 2, len: 5.2, both: !0 },
    ],
  };
  function O7(i) {
    let e = (t, n, s, o) => ({ x: i.x + t, z: i.z + n, hw: s, hd: o });
    return [
      e(-5.55, -6.95, 4.1, 0.6),
      e(2.75, -6.95, 3.2, 0.6),
      e(-10.05, -1.6, 0.6, 4.35),
      e(-5.2, -0.6, 0.8, 2.65),
      e(-7.75, 5, 2.25, 0.5),
      e(-6.05, 6.45, 0.5, 1.05),
      e(-8.2, 6.5, 1.75, 1.05),
      e(-6.7, 3.45, 0.95, 0.06),
    ];
  }
  function N7(i, e) {
    return Qr(1024, Math.round((1024 * e) / i), (t) => {
      let s = Math.round((1024 * e) / i),
        o = 1024 / i;
      ((t.fillStyle = "#f4f2ee"),
        t.fillRect(0, 0, 1024, s),
        (t.strokeStyle = "rgba(170,165,155,.55)"),
        (t.lineWidth = 2));
      for (let l = 0; l <= i; l += 0.6) (t.beginPath(), t.moveTo(l * o, 0), t.lineTo(l * o, s), t.stroke());
      for (let l = 0; l <= e; l += 0.6) (t.beginPath(), t.moveTo(0, l * o), t.lineTo(1024, l * o), t.stroke());
      let r = Jr.aisle;
      t.fillStyle = "#ffd400";
      for (let l of [r.x0, r.x1]) t.fillRect((l + i / 2) * o - 5, 0.9 * o, 10, s - 1.2 * o);
      t.fillStyle = "rgba(255,212,0,.85)";
      let a = ((r.x0 + r.x1) / 2 + i / 2) * o;
      for (let l = 1.6; l < e - 2; l += 2.2) {
        let h = l * o;
        (t.beginPath(),
          t.moveTo(a, h),
          t.lineTo(a + 22, h + 26),
          t.lineTo(a + 8, h + 26),
          t.lineTo(a + 8, h + 50),
          t.lineTo(a - 8, h + 50),
          t.lineTo(a - 8, h + 26),
          t.lineTo(a - 22, h + 26),
          t.closePath(),
          t.fill());
      }
      let c = Jr.counter;
      ((t.strokeStyle = "#ffd400"),
        (t.lineWidth = 6),
        t.setLineDash([18, 12]),
        t.strokeRect((c.qx - 0.5 + i / 2) * o, (c.qz - 0.45 + e / 2) * o, 3.4 * o, 0.9 * o),
        t.setLineDash([]));
    });
  }
  function G7() {
    return Qr(256, 512, (i) => {
      ((i.fillStyle = "#332e2b"),
        i.fillRect(0, 0, 256, 512 * 0.19),
        (i.fillStyle = "#ffe100"),
        i.fillRect(0, 512 * 0.19, 256, 512 * 0.05),
        (i.fillStyle = "#e60012"),
        i.fillRect(0, 512 * 0.24, 256, 6),
        (i.fillStyle = "#f3efe6"),
        i.fillRect(0, 512 * 0.24 + 6, 256, 512));
    });
  }
  var U7 = {
      petshop: "st_chow",
      chow: "st_chow",
      clinic: "st_clinic",
      groom: "st_groom",
      grocery: "st_grocery",
      pet: "st_pet",
    },
    V7 = (i) => window.__IMG?.[i] ?? `img/${i}.png`;
  function io(i, e, t, n = 256, s = 0.055) {
    let o = document.createElement("canvas");
    o.width = o.height = n;
    let r = o.getContext("2d"),
      a = new ut(o);
    ((a.colorSpace = Ye), (a.anisotropy = 4));
    let c = n / 2;
    (e !== void 0 && ((r.fillStyle = Fo(e)), r.beginPath(), r.arc(c, c, c - 2, 0, 7), r.fill()),
      t !== void 0 &&
        ((r.lineWidth = n * s),
        (r.strokeStyle = Fo(t)),
        r.beginPath(),
        r.arc(c, c, c - (n * s) / 2 - 2, 0, 7),
        r.stroke(),
        (r.lineWidth = n * 0.012),
        (r.strokeStyle = "#2b1a10"),
        r.beginPath(),
        r.arc(c, c, c - 2, 0, 7),
        r.stroke(),
        r.beginPath(),
        r.arc(c, c, c - n * s - 2, 0, 7),
        r.stroke()));
    let l = new Image();
    return (
      (l.onload = () => {
        let h = e !== void 0 ? n * (s + 0.06) : 0;
        (r.save(),
          e !== void 0 && (r.beginPath(), r.arc(c, c, c - n * s - 3, 0, 7), r.clip()),
          r.drawImage(l, h, h, n - h * 2, n - h * 2),
          r.restore(),
          (a.needsUpdate = !0));
      }),
      (l.src = V7(i)),
      a
    );
  }
  function r3(i) {
    return io(U7[i.id] ?? "st_main", 16777215, i.signFg, 256, 0.12);
  }
  function Os(i) {
    let e = new J(),
      t = new R(new re(0.22, 0.22, 0.45, 16), Ve(14677247, 0.05, { transparent: !0, opacity: 0.55 }));
    ((t.position.y = 0.22), e.add(t));
    for (let s = 0; s < 6; s++) {
      let o = new R(new re(0.08, 0.08, 0.03, 12), Ve(i, 0.7));
      (o.position.set(Math.cos(s) * 0.1, 0.06 + s * 0.06, Math.sin(s) * 0.1), e.add(o));
    }
    let n = new R(new re(0.23, 0.23, 0.06, 16), Ve(14829119, 0.4));
    return ((n.position.y = 0.47), e.add(n), e);
  }
  function Yy(i) {
    let e = new J(),
      t = new R(new re(0.03, 0.03, 0.9, 8), Ve(10185274));
    ((t.rotation.z = 0.5), t.position.set(0, 0.3, 0), e.add(t));
    let n = new R(new ee(0.28, 0.08, 0.14), Ve(i, 0.3, { metalness: 0.6 }));
    return (n.position.set(0.24, 0.66, 0), e.add(n), e);
  }
  function Zy() {
    let i = new J(),
      e = new R(new ee(0.8, 0.3, 0.5), Ve(13208139));
    ((e.position.y = 0.15), i.add(e));
    for (let t of [-0.2, 0.15]) {
      let n = new R(new we(0.13, 12, 10), Ve(16769126, 0.8));
      (n.position.set(t, 0.38, 0), i.add(n));
      let s = new R(new yt(0.03, 0.07, 6), Ve(16754224));
      ((s.rotation.x = Math.PI / 2), s.position.set(t, 0.39, 0.14), i.add(s));
    }
    return i;
  }
  function Ns(i) {
    let e = new J();
    if (i === "straw") {
      let t = new R(new re(0.3, 0.3, 0.03, 24), Ve(15254634));
      e.add(t);
      let n = new R(new re(0.15, 0.17, 0.15, 20), Ve(15254634));
      ((n.position.y = 0.08), e.add(n));
      let s = new R(new re(0.175, 0.175, 0.04, 20), Ve(14829119));
      ((s.position.y = 0.03), e.add(s));
    } else if (i === "ribbon") {
      for (let n of [-1, 1]) {
        let s = new R(new yt(0.1, 0.18, 8), Ve(16740241, 0.5));
        ((s.rotation.z = (n * Math.PI) / 2), (s.position.x = n * 0.1), e.add(s));
      }
      let t = new R(new we(0.05, 10, 8), Ve(16740241, 0.5));
      e.add(t);
    } else if (i === "crown") {
      let t = new R(new re(0.15, 0.14, 0.12, 6, 1, !0), Ve(16765503, 0.2, { metalness: 0.8, side: Ke }));
      ((t.position.y = 0.06), e.add(t));
      for (let n = 0; n < 6; n++) {
        let s = new R(new we(0.025, 8, 6), Ve(14829119, 0.2));
        (s.position.set(Math.cos(n) * 0.15, 0.13, Math.sin(n) * 0.15), e.add(s));
      }
    } else if (i === "beanie") {
      let t = new R(new we(0.2, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2), Ve(4163272, 0.9));
      e.add(t);
      let n = new R(new vt(0.2, 0.04, 8, 24), Ve(16777215, 0.9));
      ((n.rotation.x = Math.PI / 2), e.add(n));
      let s = new R(new we(0.07, 10, 8), Ve(16777215, 0.9));
      ((s.position.y = 0.21), e.add(s));
    } else if (i === "party") {
      let t = new R(new yt(0.13, 0.36, 18), new X({ map: n3(16740241, 16765503), roughness: 0.6 }));
      ((t.position.y = 0.18), e.add(t));
      let n = new R(new we(0.05, 10, 8), Ve(6080757, 0.6));
      ((n.position.y = 0.37), e.add(n));
    } else if (i === "bowtie") {
      for (let n of [-1, 1]) {
        let s = new R(new yt(0.08, 0.15, 4), Ve(2366485, 0.4));
        ((s.rotation.z = (n * Math.PI) / 2), (s.position.x = n * 0.075), (s.scale.z = 0.5), e.add(s));
      }
      let t = new R(new we(0.035, 8, 6), Ve(2366485, 0.4));
      e.add(t);
    } else if (i === "scarf") {
      let t = new X({ map: n3(14829119, 16777215), roughness: 0.9 }),
        n = new R(new vt(0.24, 0.032, 8, 28), t);
      ((n.scale.z = 2.2), (n.rotation.x = Math.PI / 2 - 0.35), e.add(n));
      for (let [s, o] of [
        [0.05, 0.12],
        [-0.04, -0.1],
      ]) {
        let r = new R(new ee(0.09, 0.24, 0.025), t);
        (r.position.set(s, -0.33, 0.04), (r.rotation.z = o), n.add(r), (r.scale.z = 1 / 2.2));
      }
    } else if (i === "sunglasses" || i === "heartglasses") {
      let t = i === "heartglasses",
        n = Ve(t ? 16732043 : 1710626, 0.15, { metalness: 0.4, transparent: !0, opacity: 0.9 });
      for (let o of [-1, 1]) {
        let r = t
          ? (() => {
              let a = new mn();
              return (
                a.moveTo(0, -0.06),
                a.bezierCurveTo(-0.1, 0, -0.06, 0.08, 0, 0.035),
                a.bezierCurveTo(0.06, 0.08, 0.1, 0, 0, -0.06),
                new R(new Is(a), n)
              );
            })()
          : new R(new gt(0.065, 20), n);
        (r.position.set(o * 0.09, 0, 0), e.add(r));
      }
      let s = new R(new ee(0.06, 0.015, 0.015), Ve(2366485, 0.4));
      e.add(s);
      for (let o of [-1, 1]) {
        let r = new R(new ee(0.015, 0.015, 0.2), Ve(2366485, 0.4));
        (r.position.set(o * 0.15, 0, -0.1), e.add(r));
      }
    } else if (i === "bandana") {
      let t = new R(new yt(0.2, 0.22, 3), Ve(14829119, 0.7));
      ((t.rotation.x = Math.PI), (t.scale.z = 0.4), e.add(t));
    }
    return e;
  }
  var bp = {
    name: "CopyShader",
    uniforms: { tDiffuse: { value: null }, opacity: { value: 1 } },
    vertexShader: `

		varying vec2 vUv;

		void main() {

			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,
    fragmentShader: `

		uniform float opacity;

		uniform sampler2D tDiffuse;

		varying vec2 vUv;

		void main() {

			vec4 texel = texture2D( tDiffuse, vUv );
			gl_FragColor = opacity * texel;


		}`,
  };
  var Ts = class {
      constructor() {
        ((this.isPass = !0), (this.enabled = !0), (this.needsSwap = !0), (this.clear = !1), (this.renderToScreen = !1));
      }
      setSize() {}
      render() {
        console.error("THREE.Pass: .render() must be implemented in derived pass.");
      }
      dispose() {}
    },
    W7 = new Ro(-1, 1, 1, -1, 0, 1),
    a3 = class extends qe {
      constructor() {
        (super(),
          this.setAttribute("position", new Fe([-1, 3, 0, -1, -1, 0, 3, -1, 0], 3)),
          this.setAttribute("uv", new Fe([0, 2, 0, 0, 2, 0], 2)));
      }
    },
    q7 = new a3(),
    ea = class {
      constructor(e) {
        this._mesh = new R(q7, e);
      }
      dispose() {
        this._mesh.geometry.dispose();
      }
      render(e) {
        e.render(this._mesh, W7);
      }
      get material() {
        return this._mesh.material;
      }
      set material(e) {
        this._mesh.material = e;
      }
    };
  var xp = class extends Ts {
    constructor(e, t) {
      (super(),
        (this.textureID = t !== void 0 ? t : "tDiffuse"),
        e instanceof Qt
          ? ((this.uniforms = e.uniforms), (this.material = e))
          : e &&
            ((this.uniforms = fr.clone(e.uniforms)),
            (this.material = new Qt({
              name: e.name !== void 0 ? e.name : "unspecified",
              defines: Object.assign({}, e.defines),
              uniforms: this.uniforms,
              vertexShader: e.vertexShader,
              fragmentShader: e.fragmentShader,
            }))),
        (this.fsQuad = new ea(this.material)));
    }
    render(e, t, n) {
      (this.uniforms[this.textureID] && (this.uniforms[this.textureID].value = n.texture),
        (this.fsQuad.material = this.material),
        this.renderToScreen
          ? (e.setRenderTarget(null), this.fsQuad.render(e))
          : (e.setRenderTarget(t),
            this.clear && e.clear(e.autoClearColor, e.autoClearDepth, e.autoClearStencil),
            this.fsQuad.render(e)));
    }
    dispose() {
      (this.material.dispose(), this.fsQuad.dispose());
    }
  };
  var kh = class extends Ts {
      constructor(e, t) {
        (super(), (this.scene = e), (this.camera = t), (this.clear = !0), (this.needsSwap = !1), (this.inverse = !1));
      }
      render(e, t, n) {
        let s = e.getContext(),
          o = e.state;
        (o.buffers.color.setMask(!1),
          o.buffers.depth.setMask(!1),
          o.buffers.color.setLocked(!0),
          o.buffers.depth.setLocked(!0));
        let r, a;
        (this.inverse ? ((r = 0), (a = 1)) : ((r = 1), (a = 0)),
          o.buffers.stencil.setTest(!0),
          o.buffers.stencil.setOp(s.REPLACE, s.REPLACE, s.REPLACE),
          o.buffers.stencil.setFunc(s.ALWAYS, r, 4294967295),
          o.buffers.stencil.setClear(a),
          o.buffers.stencil.setLocked(!0),
          e.setRenderTarget(n),
          this.clear && e.clear(),
          e.render(this.scene, this.camera),
          e.setRenderTarget(t),
          this.clear && e.clear(),
          e.render(this.scene, this.camera),
          o.buffers.color.setLocked(!1),
          o.buffers.depth.setLocked(!1),
          o.buffers.color.setMask(!0),
          o.buffers.depth.setMask(!0),
          o.buffers.stencil.setLocked(!1),
          o.buffers.stencil.setFunc(s.EQUAL, 1, 4294967295),
          o.buffers.stencil.setOp(s.KEEP, s.KEEP, s.KEEP),
          o.buffers.stencil.setLocked(!0));
      }
    },
    yp = class extends Ts {
      constructor() {
        (super(), (this.needsSwap = !1));
      }
      render(e) {
        (e.state.buffers.stencil.setLocked(!1), e.state.buffers.stencil.setTest(!1));
      }
    };
  var Mp = class {
    constructor(e, t) {
      if (((this.renderer = e), (this._pixelRatio = e.getPixelRatio()), t === void 0)) {
        let n = e.getSize(new me());
        ((this._width = n.width),
          (this._height = n.height),
          (t = new qn(this._width * this._pixelRatio, this._height * this._pixelRatio, { type: Zi })),
          (t.texture.name = "EffectComposer.rt1"));
      } else ((this._width = t.width), (this._height = t.height));
      ((this.renderTarget1 = t),
        (this.renderTarget2 = t.clone()),
        (this.renderTarget2.texture.name = "EffectComposer.rt2"),
        (this.writeBuffer = this.renderTarget1),
        (this.readBuffer = this.renderTarget2),
        (this.renderToScreen = !0),
        (this.passes = []),
        (this.copyPass = new xp(bp)),
        (this.copyPass.material.blending = Qs),
        (this.clock = new vc()));
    }
    swapBuffers() {
      let e = this.readBuffer;
      ((this.readBuffer = this.writeBuffer), (this.writeBuffer = e));
    }
    addPass(e) {
      (this.passes.push(e), e.setSize(this._width * this._pixelRatio, this._height * this._pixelRatio));
    }
    insertPass(e, t) {
      (this.passes.splice(t, 0, e), e.setSize(this._width * this._pixelRatio, this._height * this._pixelRatio));
    }
    removePass(e) {
      let t = this.passes.indexOf(e);
      t !== -1 && this.passes.splice(t, 1);
    }
    isLastEnabledPass(e) {
      for (let t = e + 1; t < this.passes.length; t++) if (this.passes[t].enabled) return !1;
      return !0;
    }
    render(e) {
      e === void 0 && (e = this.clock.getDelta());
      let t = this.renderer.getRenderTarget(),
        n = !1;
      for (let s = 0, o = this.passes.length; s < o; s++) {
        let r = this.passes[s];
        if (r.enabled !== !1) {
          if (
            ((r.renderToScreen = this.renderToScreen && this.isLastEnabledPass(s)),
            r.render(this.renderer, this.writeBuffer, this.readBuffer, e, n),
            r.needsSwap)
          ) {
            if (n) {
              let a = this.renderer.getContext(),
                c = this.renderer.state.buffers.stencil;
              (c.setFunc(a.NOTEQUAL, 1, 4294967295),
                this.copyPass.render(this.renderer, this.writeBuffer, this.readBuffer, e),
                c.setFunc(a.EQUAL, 1, 4294967295));
            }
            this.swapBuffers();
          }
          kh !== void 0 && (r instanceof kh ? (n = !0) : r instanceof yp && (n = !1));
        }
      }
      this.renderer.setRenderTarget(t);
    }
    reset(e) {
      if (e === void 0) {
        let t = this.renderer.getSize(new me());
        ((this._pixelRatio = this.renderer.getPixelRatio()),
          (this._width = t.width),
          (this._height = t.height),
          (e = this.renderTarget1.clone()),
          e.setSize(this._width * this._pixelRatio, this._height * this._pixelRatio));
      }
      (this.renderTarget1.dispose(),
        this.renderTarget2.dispose(),
        (this.renderTarget1 = e),
        (this.renderTarget2 = e.clone()),
        (this.writeBuffer = this.renderTarget1),
        (this.readBuffer = this.renderTarget2));
    }
    setSize(e, t) {
      ((this._width = e), (this._height = t));
      let n = this._width * this._pixelRatio,
        s = this._height * this._pixelRatio;
      (this.renderTarget1.setSize(n, s), this.renderTarget2.setSize(n, s));
      for (let o = 0; o < this.passes.length; o++) this.passes[o].setSize(n, s);
    }
    setPixelRatio(e) {
      ((this._pixelRatio = e), this.setSize(this._width, this._height));
    }
    dispose() {
      (this.renderTarget1.dispose(), this.renderTarget2.dispose(), this.copyPass.dispose());
    }
  };
  var Tp = class extends Ts {
    constructor(e, t, n = null, s = null, o = null) {
      (super(),
        (this.scene = e),
        (this.camera = t),
        (this.overrideMaterial = n),
        (this.clearColor = s),
        (this.clearAlpha = o),
        (this.clear = !0),
        (this.clearDepth = !1),
        (this.needsSwap = !1),
        (this._oldClearColor = new ae()));
    }
    render(e, t, n) {
      let s = e.autoClear;
      e.autoClear = !1;
      let o, r;
      (this.overrideMaterial !== null &&
        ((r = this.scene.overrideMaterial), (this.scene.overrideMaterial = this.overrideMaterial)),
        this.clearColor !== null &&
          (e.getClearColor(this._oldClearColor), e.setClearColor(this.clearColor, e.getClearAlpha())),
        this.clearAlpha !== null && ((o = e.getClearAlpha()), e.setClearAlpha(this.clearAlpha)),
        this.clearDepth == !0 && e.clearDepth(),
        e.setRenderTarget(this.renderToScreen ? null : n),
        this.clear === !0 && e.clear(e.autoClearColor, e.autoClearDepth, e.autoClearStencil),
        e.render(this.scene, this.camera),
        this.clearColor !== null && e.setClearColor(this._oldClearColor),
        this.clearAlpha !== null && e.setClearAlpha(o),
        this.overrideMaterial !== null && (this.scene.overrideMaterial = r),
        (e.autoClear = s));
    }
  };
  var Jy = {
    name: "LuminosityHighPassShader",
    shaderID: "luminosityHighPass",
    uniforms: {
      tDiffuse: { value: null },
      luminosityThreshold: { value: 1 },
      smoothWidth: { value: 1 },
      defaultColor: { value: new ae(0) },
      defaultOpacity: { value: 0 },
    },
    vertexShader: `

		varying vec2 vUv;

		void main() {

			vUv = uv;

			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,
    fragmentShader: `

		uniform sampler2D tDiffuse;
		uniform vec3 defaultColor;
		uniform float defaultOpacity;
		uniform float luminosityThreshold;
		uniform float smoothWidth;

		varying vec2 vUv;

		void main() {

			vec4 texel = texture2D( tDiffuse, vUv );

			float v = luminance( texel.xyz );

			vec4 outputColor = vec4( defaultColor.rgb, defaultOpacity );

			float alpha = smoothstep( luminosityThreshold, luminosityThreshold + smoothWidth, v );

			gl_FragColor = mix( outputColor, texel, alpha );

		}`,
  };
  var zc = class i extends Ts {
    constructor(e, t, n, s) {
      (super(),
        (this.strength = t !== void 0 ? t : 1),
        (this.radius = n),
        (this.threshold = s),
        (this.resolution = e !== void 0 ? new me(e.x, e.y) : new me(256, 256)),
        (this.clearColor = new ae(0, 0, 0)),
        (this.renderTargetsHorizontal = []),
        (this.renderTargetsVertical = []),
        (this.nMips = 5));
      let o = Math.round(this.resolution.x / 2),
        r = Math.round(this.resolution.y / 2);
      ((this.renderTargetBright = new qn(o, r, { type: Zi })),
        (this.renderTargetBright.texture.name = "UnrealBloomPass.bright"),
        (this.renderTargetBright.texture.generateMipmaps = !1));
      for (let f = 0; f < this.nMips; f++) {
        let d = new qn(o, r, { type: Zi });
        ((d.texture.name = "UnrealBloomPass.h" + f),
          (d.texture.generateMipmaps = !1),
          this.renderTargetsHorizontal.push(d));
        let u = new qn(o, r, { type: Zi });
        ((u.texture.name = "UnrealBloomPass.v" + f),
          (u.texture.generateMipmaps = !1),
          this.renderTargetsVertical.push(u),
          (o = Math.round(o / 2)),
          (r = Math.round(r / 2)));
      }
      let a = Jy;
      ((this.highPassUniforms = fr.clone(a.uniforms)),
        (this.highPassUniforms.luminosityThreshold.value = s),
        (this.highPassUniforms.smoothWidth.value = 0.01),
        (this.materialHighPassFilter = new Qt({
          uniforms: this.highPassUniforms,
          vertexShader: a.vertexShader,
          fragmentShader: a.fragmentShader,
        })),
        (this.separableBlurMaterials = []));
      let c = [3, 5, 7, 9, 11];
      ((o = Math.round(this.resolution.x / 2)), (r = Math.round(this.resolution.y / 2)));
      for (let f = 0; f < this.nMips; f++)
        (this.separableBlurMaterials.push(this.getSeperableBlurMaterial(c[f])),
          (this.separableBlurMaterials[f].uniforms.invSize.value = new me(1 / o, 1 / r)),
          (o = Math.round(o / 2)),
          (r = Math.round(r / 2)));
      ((this.compositeMaterial = this.getCompositeMaterial(this.nMips)),
        (this.compositeMaterial.uniforms.blurTexture1.value = this.renderTargetsVertical[0].texture),
        (this.compositeMaterial.uniforms.blurTexture2.value = this.renderTargetsVertical[1].texture),
        (this.compositeMaterial.uniforms.blurTexture3.value = this.renderTargetsVertical[2].texture),
        (this.compositeMaterial.uniforms.blurTexture4.value = this.renderTargetsVertical[3].texture),
        (this.compositeMaterial.uniforms.blurTexture5.value = this.renderTargetsVertical[4].texture),
        (this.compositeMaterial.uniforms.bloomStrength.value = t),
        (this.compositeMaterial.uniforms.bloomRadius.value = 0.1));
      let l = [1, 0.8, 0.6, 0.4, 0.2];
      ((this.compositeMaterial.uniforms.bloomFactors.value = l),
        (this.bloomTintColors = [new H(1, 1, 1), new H(1, 1, 1), new H(1, 1, 1), new H(1, 1, 1), new H(1, 1, 1)]),
        (this.compositeMaterial.uniforms.bloomTintColors.value = this.bloomTintColors));
      let h = bp;
      ((this.copyUniforms = fr.clone(h.uniforms)),
        (this.blendMaterial = new Qt({
          uniforms: this.copyUniforms,
          vertexShader: h.vertexShader,
          fragmentShader: h.fragmentShader,
          blending: $i,
          depthTest: !1,
          depthWrite: !1,
          transparent: !0,
        })),
        (this.enabled = !0),
        (this.needsSwap = !1),
        (this._oldClearColor = new ae()),
        (this.oldClearAlpha = 1),
        (this.basic = new be()),
        (this.fsQuad = new ea(null)));
    }
    dispose() {
      for (let e = 0; e < this.renderTargetsHorizontal.length; e++) this.renderTargetsHorizontal[e].dispose();
      for (let e = 0; e < this.renderTargetsVertical.length; e++) this.renderTargetsVertical[e].dispose();
      this.renderTargetBright.dispose();
      for (let e = 0; e < this.separableBlurMaterials.length; e++) this.separableBlurMaterials[e].dispose();
      (this.compositeMaterial.dispose(), this.blendMaterial.dispose(), this.basic.dispose(), this.fsQuad.dispose());
    }
    setSize(e, t) {
      let n = Math.round(e / 2),
        s = Math.round(t / 2);
      this.renderTargetBright.setSize(n, s);
      for (let o = 0; o < this.nMips; o++)
        (this.renderTargetsHorizontal[o].setSize(n, s),
          this.renderTargetsVertical[o].setSize(n, s),
          (this.separableBlurMaterials[o].uniforms.invSize.value = new me(1 / n, 1 / s)),
          (n = Math.round(n / 2)),
          (s = Math.round(s / 2)));
    }
    render(e, t, n, s, o) {
      (e.getClearColor(this._oldClearColor), (this.oldClearAlpha = e.getClearAlpha()));
      let r = e.autoClear;
      ((e.autoClear = !1),
        e.setClearColor(this.clearColor, 0),
        o && e.state.buffers.stencil.setTest(!1),
        this.renderToScreen &&
          ((this.fsQuad.material = this.basic),
          (this.basic.map = n.texture),
          e.setRenderTarget(null),
          e.clear(),
          this.fsQuad.render(e)),
        (this.highPassUniforms.tDiffuse.value = n.texture),
        (this.highPassUniforms.luminosityThreshold.value = this.threshold),
        (this.fsQuad.material = this.materialHighPassFilter),
        e.setRenderTarget(this.renderTargetBright),
        e.clear(),
        this.fsQuad.render(e));
      let a = this.renderTargetBright;
      for (let c = 0; c < this.nMips; c++)
        ((this.fsQuad.material = this.separableBlurMaterials[c]),
          (this.separableBlurMaterials[c].uniforms.colorTexture.value = a.texture),
          (this.separableBlurMaterials[c].uniforms.direction.value = i.BlurDirectionX),
          e.setRenderTarget(this.renderTargetsHorizontal[c]),
          e.clear(),
          this.fsQuad.render(e),
          (this.separableBlurMaterials[c].uniforms.colorTexture.value = this.renderTargetsHorizontal[c].texture),
          (this.separableBlurMaterials[c].uniforms.direction.value = i.BlurDirectionY),
          e.setRenderTarget(this.renderTargetsVertical[c]),
          e.clear(),
          this.fsQuad.render(e),
          (a = this.renderTargetsVertical[c]));
      ((this.fsQuad.material = this.compositeMaterial),
        (this.compositeMaterial.uniforms.bloomStrength.value = this.strength),
        (this.compositeMaterial.uniforms.bloomRadius.value = this.radius),
        (this.compositeMaterial.uniforms.bloomTintColors.value = this.bloomTintColors),
        e.setRenderTarget(this.renderTargetsHorizontal[0]),
        e.clear(),
        this.fsQuad.render(e),
        (this.fsQuad.material = this.blendMaterial),
        (this.copyUniforms.tDiffuse.value = this.renderTargetsHorizontal[0].texture),
        o && e.state.buffers.stencil.setTest(!0),
        this.renderToScreen
          ? (e.setRenderTarget(null), this.fsQuad.render(e))
          : (e.setRenderTarget(n), this.fsQuad.render(e)),
        e.setClearColor(this._oldClearColor, this.oldClearAlpha),
        (e.autoClear = r));
    }
    getSeperableBlurMaterial(e) {
      let t = [];
      for (let n = 0; n < e; n++) t.push((0.39894 * Math.exp((-0.5 * n * n) / (e * e))) / e);
      return new Qt({
        defines: { KERNEL_RADIUS: e },
        uniforms: {
          colorTexture: { value: null },
          invSize: { value: new me(0.5, 0.5) },
          direction: { value: new me(0.5, 0.5) },
          gaussianCoefficients: { value: t },
        },
        vertexShader: `varying vec2 vUv;
				void main() {
					vUv = uv;
					gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
				}`,
        fragmentShader: `#include <common>
				varying vec2 vUv;
				uniform sampler2D colorTexture;
				uniform vec2 invSize;
				uniform vec2 direction;
				uniform float gaussianCoefficients[KERNEL_RADIUS];

				void main() {
					float weightSum = gaussianCoefficients[0];
					vec3 diffuseSum = texture2D( colorTexture, vUv ).rgb * weightSum;
					for( int i = 1; i < KERNEL_RADIUS; i ++ ) {
						float x = float(i);
						float w = gaussianCoefficients[i];
						vec2 uvOffset = direction * invSize * x;
						vec3 sample1 = texture2D( colorTexture, vUv + uvOffset ).rgb;
						vec3 sample2 = texture2D( colorTexture, vUv - uvOffset ).rgb;
						diffuseSum += (sample1 + sample2) * w;
						weightSum += 2.0 * w;
					}
					gl_FragColor = vec4(diffuseSum/weightSum, 1.0);
				}`,
      });
    }
    getCompositeMaterial(e) {
      return new Qt({
        defines: { NUM_MIPS: e },
        uniforms: {
          blurTexture1: { value: null },
          blurTexture2: { value: null },
          blurTexture3: { value: null },
          blurTexture4: { value: null },
          blurTexture5: { value: null },
          bloomStrength: { value: 1 },
          bloomFactors: { value: null },
          bloomTintColors: { value: null },
          bloomRadius: { value: 0 },
        },
        vertexShader: `varying vec2 vUv;
				void main() {
					vUv = uv;
					gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
				}`,
        fragmentShader: `varying vec2 vUv;
				uniform sampler2D blurTexture1;
				uniform sampler2D blurTexture2;
				uniform sampler2D blurTexture3;
				uniform sampler2D blurTexture4;
				uniform sampler2D blurTexture5;
				uniform float bloomStrength;
				uniform float bloomRadius;
				uniform float bloomFactors[NUM_MIPS];
				uniform vec3 bloomTintColors[NUM_MIPS];

				float lerpBloomFactor(const in float factor) {
					float mirrorFactor = 1.2 - factor;
					return mix(factor, mirrorFactor, bloomRadius);
				}

				void main() {
					gl_FragColor = bloomStrength * ( lerpBloomFactor(bloomFactors[0]) * vec4(bloomTintColors[0], 1.0) * texture2D(blurTexture1, vUv) +
						lerpBloomFactor(bloomFactors[1]) * vec4(bloomTintColors[1], 1.0) * texture2D(blurTexture2, vUv) +
						lerpBloomFactor(bloomFactors[2]) * vec4(bloomTintColors[2], 1.0) * texture2D(blurTexture3, vUv) +
						lerpBloomFactor(bloomFactors[3]) * vec4(bloomTintColors[3], 1.0) * texture2D(blurTexture4, vUv) +
						lerpBloomFactor(bloomFactors[4]) * vec4(bloomTintColors[4], 1.0) * texture2D(blurTexture5, vUv) );
				}`,
      });
    }
  };
  zc.BlurDirectionX = new me(1, 0);
  zc.BlurDirectionY = new me(0, 1);
  var Qy = {
    name: "OutputShader",
    uniforms: { tDiffuse: { value: null }, toneMappingExposure: { value: 1 } },
    vertexShader: `
		precision highp float;

		uniform mat4 modelViewMatrix;
		uniform mat4 projectionMatrix;

		attribute vec3 position;
		attribute vec2 uv;

		varying vec2 vUv;

		void main() {

			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,
    fragmentShader: `
	
		precision highp float;

		uniform sampler2D tDiffuse;

		#include <tonemapping_pars_fragment>
		#include <colorspace_pars_fragment>

		varying vec2 vUv;

		void main() {

			gl_FragColor = texture2D( tDiffuse, vUv );

			// tone mapping

			#ifdef LINEAR_TONE_MAPPING

				gl_FragColor.rgb = LinearToneMapping( gl_FragColor.rgb );

			#elif defined( REINHARD_TONE_MAPPING )

				gl_FragColor.rgb = ReinhardToneMapping( gl_FragColor.rgb );

			#elif defined( CINEON_TONE_MAPPING )

				gl_FragColor.rgb = CineonToneMapping( gl_FragColor.rgb );

			#elif defined( ACES_FILMIC_TONE_MAPPING )

				gl_FragColor.rgb = ACESFilmicToneMapping( gl_FragColor.rgb );

			#elif defined( AGX_TONE_MAPPING )

				gl_FragColor.rgb = AgXToneMapping( gl_FragColor.rgb );

			#elif defined( NEUTRAL_TONE_MAPPING )

				gl_FragColor.rgb = NeutralToneMapping( gl_FragColor.rgb );

			#endif

			// color space

			#ifdef SRGB_TRANSFER

				gl_FragColor = sRGBTransferOETF( gl_FragColor );

			#endif

		}`,
  };
  var wp = class extends Ts {
    constructor() {
      super();
      let e = Qy;
      ((this.uniforms = fr.clone(e.uniforms)),
        (this.material = new yc({
          name: e.name,
          uniforms: this.uniforms,
          vertexShader: e.vertexShader,
          fragmentShader: e.fragmentShader,
        })),
        (this.fsQuad = new ea(this.material)),
        (this._outputColorSpace = null),
        (this._toneMapping = null));
    }
    render(e, t, n) {
      ((this.uniforms.tDiffuse.value = n.texture),
        (this.uniforms.toneMappingExposure.value = e.toneMappingExposure),
        (this._outputColorSpace !== e.outputColorSpace || this._toneMapping !== e.toneMapping) &&
          ((this._outputColorSpace = e.outputColorSpace),
          (this._toneMapping = e.toneMapping),
          (this.material.defines = {}),
          Bt.getTransfer(this._outputColorSpace) === tn && (this.material.defines.SRGB_TRANSFER = ""),
          this._toneMapping === Uu
            ? (this.material.defines.LINEAR_TONE_MAPPING = "")
            : this._toneMapping === Vu
              ? (this.material.defines.REINHARD_TONE_MAPPING = "")
              : this._toneMapping === Wu
                ? (this.material.defines.CINEON_TONE_MAPPING = "")
                : this._toneMapping === Rc
                  ? (this.material.defines.ACES_FILMIC_TONE_MAPPING = "")
                  : this._toneMapping === qu
                    ? (this.material.defines.AGX_TONE_MAPPING = "")
                    : this._toneMapping === ju && (this.material.defines.NEUTRAL_TONE_MAPPING = ""),
          (this.material.needsUpdate = !0)),
        this.renderToScreen === !0
          ? (e.setRenderTarget(null), this.fsQuad.render(e))
          : (e.setRenderTarget(t),
            this.clear && e.clear(e.autoClearColor, e.autoClearDepth, e.autoClearStencil),
            this.fsQuad.render(e)));
    }
    dispose() {
      (this.material.dispose(), this.fsQuad.dispose());
    }
  };
  var kt = (i, e = 0.6, t = {}) => new X({ color: i, roughness: e, ...t }),
    zt = (i, e, t, n = 0, s = 0, o = 0, r = 1, a = 1, c = 1, l = 0, h = 0, f = 0) => {
      let d = new R(e, t);
      return (d.position.set(n, s, o), d.scale.set(r, a, c), d.rotation.set(l, h, f), (d.castShadow = !0), i.add(d), d);
    },
    Bi = (i, e = 16, t = 12) => new we(i, e, t),
    c3 = (i, e, t, n, s = 0) => {
      zt(i, new re(t, t, e, 12), n, 0, s, 0, 1, 1, 1, 0, 0, Math.PI / 2);
      for (let o of [-1, 1]) for (let r of [-1, 1]) zt(i, Bi(t * 1.35), n, (o * e) / 2, s, r * t * 1.1);
    },
    pi = [
      {
        name: "น่องไก่",
        icon: "🍗",
        note: "กระดูกไก่สุกแตกเป็นเสี้ยน ของจริงแกะเนื้อให้แทน",
        stamina: 6,
        score: 10,
        make: () => {
          let i = new J(),
            e = kt(13202990, 0.45);
          return (
            zt(i, Bi(0.2), e, 0.08, 0.16, 0, 1.3, 0.9, 1),
            zt(i, new re(0.04, 0.045, 0.3, 10), kt(15983560), -0.2, 0.12, 0, 1, 1, 1, 0, 0, Math.PI / 2.3),
            zt(i, Bi(0.06), kt(15983560), -0.35, 0.06, 0.03),
            zt(i, Bi(0.06), kt(15983560), -0.35, 0.06, -0.04),
            i
          );
        },
      },
      {
        name: "สเต๊กติดกระดูก",
        icon: "🥩",
        note: "เนื้อต้มไม่ปรุงรสให้ได้ แต่กระดูกสุกอย่าให้แทะ",
        stamina: 8,
        score: 12,
        make: () => {
          let i = new J();
          (zt(i, new re(0.24, 0.26, 0.12, 20), kt(10107428, 0.5), 0, 0.12, 0, 1.2, 1, 1),
            zt(i, new re(0.1, 0.1, 0.125, 16), kt(15764106, 0.6), 0.12, 0.12, 0.05));
          let e = new J();
          return (c3(e, 0.5, 0.035, kt(15983560)), (e.position.y = 0.2), (e.rotation.y = 0.4), i.add(e), i);
        },
      },
      {
        name: "ไส้กรอก",
        icon: "🌭",
        note: "ไส้กรอกเค็มและมันเยอะ ให้แค่ชิ้นเล็ก ๆ นาน ๆ ครั้ง",
        stamina: 4,
        score: 8,
        make: () => {
          let i = new J();
          for (let e = 0; e < 3; e++)
            zt(
              i,
              new Ri(0.06, 0.3, 6, 12),
              kt(13129018, 0.35),
              -0.14 + e * 0.14,
              0.07,
              0,
              1,
              1,
              1,
              Math.PI / 2,
              0,
              (e - 1) * 0.15,
            );
          return i;
        },
      },
      {
        name: "ปลาแซลมอนย่าง",
        icon: "🐟",
        note: "ปลาสุกแกะก้างให้ได้ มีโอเมก้าดีต่อขน",
        stamina: 8,
        score: 12,
        make: () => {
          let i = new J();
          (zt(i, Bi(0.18, 18, 12), kt(15895642, 0.4), 0, 0.1, 0, 1.6, 0.55, 0.7),
            zt(i, new yt(0.12, 0.2, 4), kt(14711370, 0.4), -0.36, 0.1, 0, 1, 1, 0.3, 0, 0, Math.PI / 2));
          for (let e = 0; e < 4; e++) zt(i, new ee(0.02, 0.06, 0.18), kt(9062954, 0.6), -0.15 + e * 0.1, 0.18, 0);
          return (zt(i, Bi(0.025), kt(2366485), 0.23, 0.13, 0.08), i);
        },
      },
      {
        name: "ไข่ต้ม",
        icon: "🥚",
        note: "ไข่ต้มสุกให้ได้ มีโปรตีนดี วันละฟองพอ",
        stamina: 6,
        score: 8,
        make: () => {
          let i = new J();
          return (
            zt(i, Bi(0.14), kt(16775406, 0.4), 0, 0.1, 0, 1, 0.55, 1.3),
            zt(i, Bi(0.07), kt(16762158, 0.5), 0, 0.15, 0, 1, 0.4, 1),
            i
          );
        },
      },
      {
        name: "ข้าวไข่",
        icon: "🍚",
        note: "ข้าวสวยกับไข่สุก ไม่ใส่ซีอิ๊ว เป็นมื้อเบา ๆ ได้",
        stamina: 10,
        score: 12,
        make: () => {
          let i = new J();
          return (
            zt(i, new re(0.26, 0.17, 0.16, 24), kt(6080757, 0.3), 0, 0.08, 0),
            zt(i, Bi(0.22, 16, 10), kt(16777215, 0.8), 0, 0.15, 0, 1, 0.4, 1),
            zt(i, new re(0.13, 0.14, 0.03, 20), kt(16775406, 0.5), 0.02, 0.24, 0),
            zt(i, Bi(0.055), kt(16756768, 0.4), 0.02, 0.26, 0, 1, 0.5, 1),
            i
          );
        },
      },
      {
        name: "ฟักทองนึ่ง",
        icon: "🎃",
        note: "ฟักทองนึ่งช่วยเรื่องขับถ่าย ให้นิดหน่อยได้",
        stamina: 6,
        score: 8,
        make: () => {
          let i = new J();
          for (let e = 0; e < 6; e++)
            zt(i, Bi(0.12), kt(15895592, 0.5), Math.cos(e) * 0.09, 0.13, Math.sin(e) * 0.09, 0.8, 1, 1.1, 0, e, 0);
          return (zt(i, new re(0.025, 0.03, 0.1, 8), kt(4885040), 0, 0.28, 0), i);
        },
      },
      {
        name: "แครอท",
        icon: "🥕",
        note: "แครอทดิบหรือต้มเป็นขนมกรุบ ๆ ได้ ช่วยขัดฟัน",
        stamina: 4,
        score: 6,
        make: () => {
          let i = new J();
          zt(i, new yt(0.07, 0.42, 12), kt(16747050, 0.5), 0, 0.07, 0, 1, 1, 1, 0, 0, Math.PI / 2);
          for (let e = 0; e < 3; e++)
            zt(
              i,
              new yt(0.025, 0.16, 6),
              kt(6075454),
              -0.27,
              0.1 + e * 0.02,
              (e - 1) * 0.03,
              1,
              1,
              1,
              0,
              0,
              Math.PI / 2 + (e - 1) * 0.4,
            );
          return i;
        },
      },
      {
        name: "แอปเปิ้ล",
        icon: "🍎",
        note: "แอปเปิ้ลหั่นชิ้นให้ได้ แต่ต้องเอาเมล็ดออก",
        stamina: 4,
        score: 6,
        make: () => {
          let i = new J();
          return (
            zt(i, Bi(0.14), kt(14829119, 0.3), 0, 0.14, 0, 1, 0.92, 1),
            zt(i, new re(0.012, 0.012, 0.08, 6), kt(7029280), 0, 0.29, 0),
            zt(i, Bi(0.05), kt(6075454, 0.5), 0.04, 0.3, 0, 1, 0.3, 0.6),
            i
          );
        },
      },
      {
        name: "แตงโม",
        icon: "🍉",
        note: "แตงโมเอาเมล็ดกับเปลือกออก ให้คลายร้อนได้",
        stamina: 7,
        score: 8,
        make: () => {
          let i = new J();
          (zt(
            i,
            new re(0.28, 0.28, 0.08, 24, 1, !1, 0, Math.PI),
            kt(16734830, 0.4),
            0,
            0.15,
            0,
            1,
            1,
            1,
            Math.PI / 2,
            0,
            0,
          ),
            zt(i, new vt(0.28, 0.03, 6, 24, Math.PI), kt(4103738, 0.4), 0, 0.15, 0, 1, 1, 1.3, 0, 0, 0));
          for (let e = 0; e < 5; e++)
            zt(i, Bi(0.015), kt(2366485), -0.15 + e * 0.075, 0.25 - Math.abs(e - 2) * 0.03, 0.045);
          return i;
        },
      },
      {
        name: "บลูเบอร์รี่",
        icon: "🫐",
        note: "บลูเบอร์รี่เป็นขนมสุขภาพ ให้ทีละไม่กี่ลูก",
        stamina: 4,
        score: 6,
        make: () => {
          let i = new J();
          zt(i, new re(0.2, 0.14, 0.1, 20), kt(16773577, 0.6), 0, 0.05, 0);
          for (let e = 0; e < 9; e++)
            zt(
              i,
              Bi(0.045, 10, 8),
              kt(4868784, 0.3),
              (Math.cos(e * 2.2) * 0.1 * (e % 3)) / 2,
              0.12 + (e % 2) * 0.03,
              (Math.sin(e * 2.2) * 0.1 * (e % 3)) / 2,
            );
          return i;
        },
      },
      {
        name: "บิสกิตกระดูก",
        icon: "🍪",
        note: "ขนมสำหรับหมาโดยเฉพาะ ให้เป็นรางวัลตอนฝึก",
        stamina: 5,
        score: 8,
        make: () => {
          let i = new J(),
            e = new J();
          (c3(e, 0.26, 0.06, kt(14260821, 0.8)), e.scale.set(1, 0.6, 1), i.add(e), (e.position.y = 0.06));
          let t = e.clone();
          return (t.position.set(0.05, 0.12, 0.06), (t.rotation.y = 0.7), i.add(t), i);
        },
      },
      {
        name: "ช็อกโกแลต",
        icon: "🍫",
        note: "⚠️ ช็อกโกแลตเป็นพิษต่อหมา! เก็บทิ้งไม่ให้น้องกิน",
        stamina: -15,
        score: 5,
        make: () => {
          let i = new J();
          zt(i, new ee(0.34, 0.05, 0.22), kt(5910560, 0.4), 0, 0.04, 0);
          for (let e = 0; e < 3; e++)
            for (let t = 0; t < 2; t++)
              zt(i, new ee(0.09, 0.03, 0.08), kt(7027238, 0.4), -0.11 + e * 0.11, 0.08, -0.05 + t * 0.1);
          return (zt(i, new ee(0.2, 0.06, 0.23), kt(14041146, 0.5), 0.12, 0.05, 0), i);
        },
      },
      {
        name: "องุ่น",
        icon: "🍇",
        note: "⚠️ องุ่นทำไตหมาวายได้! ห้ามให้กินเด็ดขาด",
        stamina: -15,
        score: 5,
        make: () => {
          let i = new J();
          for (let e = 0; e < 10; e++) {
            let t = Math.floor(e / 4);
            zt(i, Bi(0.05, 10, 8), kt(8081361, 0.3), ((e % 4) - 1.5) * 0.08 + t * 0.03, 0.08 + (2 - t) * 0.08, 0);
          }
          return (zt(i, new re(0.01, 0.01, 0.1, 6), kt(7029280), 0.05, 0.32, 0), i);
        },
      },
    ];
  function eM() {
    let i = new J(),
      e = new J();
    return (c3(e, 0.44, 0.055, kt(16446438, 0.5)), (e.position.y = 0.09), i.add(e), i);
  }
  function l3() {
    if (typeof ccs330PoopModel == "function") return ccs330PoopModel();   // v330: สุ่มวน 4 แบบ (เกลียว · ก้อนยาว · ก้อนกลมเล็ก · กองนุ่ม)
    let i = new J(),
      e = kt(8014374, 0.45);
    for (let t = 0; t < 3; t++)
      zt(i, new vt(0.13 - t * 0.035, 0.06 - t * 0.008, 8, 18), e, 0, 0.06 + t * 0.08, 0, 1, 1, 1, Math.PI / 2, 0, 0);
    return (zt(i, new yt(0.05, 0.1, 8), e, 0, 0.3, 0), i);
  }
  function tM() {
    let i = new J(),
      e = kt(8377328, 0.05, { transparent: !0, opacity: 0.55, metalness: 0.1 }),
      t = [
        [0, 0],
        [0.15, 0],
        [0.165, 0.03],
        [0.165, 0.42],
        [0.15, 0.5],
        [0.07, 0.6],
        [0.055, 0.66],
        [0.055, 0.7],
      ].map(([s, o]) => new me(s, o)),
      n = new R(new ks(t, 24), e);
    i.add(n);
    for (let s of [0.12, 0.24, 0.36]) {
      let o = new R(new vt(0.166, 0.01, 6, 24), e);
      ((o.rotation.x = Math.PI / 2), (o.position.y = s), i.add(o));
    }
    return (
      zt(i, new re(0.168, 0.168, 0.14, 24, 1, !0), kt(4163272, 0.5, { side: Ke }), 0, 0.3, 0),
      zt(i, new re(0.06, 0.06, 0.06, 16), kt(1929174, 0.4), 0, 0.73, 0),
      zt(i, new re(0.15, 0.15, 0.36, 20), kt(12577275, 0.1, { transparent: !0, opacity: 0.45 }), 0, 0.2, 0),
      i
    );
  }
  var j7 = [
      [
        "sasuage_003",
        "ไส้กรอก",
        "🌭",
        "ไส้กรอกเค็มและมันเยอะ ให้แค่ชิ้นเล็กนาน ๆ ครั้ง",
        4,
        8,
        2,
      ],
      [
        "fish_004",
        "ปลาย่าง",
        "🐟",
        "ปลาสุกไม่ปรุงรส แกะก้างออกให้หมดก่อนนะ",
        8,
        12,
        3,
      ],
      [
        "shrimp_001",
        "กุ้งต้ม",
        "🦐",
        "กุ้งต้มสุก แกะเปลือกและหางออก ให้นิดหน่อยพอ",
        6,
        10,
        2,
      ],
      [
        "egg_001",
        "ไข่ต้ม",
        "🥚",
        "ไข่ต้มสุกให้ได้ โปรตีนดี วันละไม่เกินครึ่งฟอง",
        7,
        10,
        2,
      ],
      [
        "egg_003",
        "ไข่ดาว",
        "🍳",
        "ไข่ดาวใช้น้ำมัน ถ้าจะให้ทอดแบบไม่ใส่เกลือ ไม่ใส่ซอส",
        5,
        8,
        2,
      ],
      [
        "egg_004",
        "ไข่ต้มผ่าครึ่ง",
        "🥚",
        "ไข่ต้มสุกผ่าครึ่ง ขนาดกำลังดีสำหรับน้อง",
        7,
        10,
        2,
      ],
      [
        "watermelon_002",
        "แตงโมผ่าซีก",
        "🍉",
        "แตงโมเอาเมล็ดกับเปลือกออก ฉ่ำน้ำคลายร้อน",
        6,
        10,
        2,
      ],
      [
        "watermelon_003",
        "แตงโมชิ้น",
        "🍉",
        "แตงโมชิ้นเล็ก ไม่มีเมล็ด กินคลายร้อน",
        6,
        10,
        2,
      ],
      [
        "egg_002",
        "ไข่ต้มทั้งฟอง",
        "🥚",
        "ไข่ต้มสุก ปอกเปลือกก่อนให้น้องนะ",
        7,
        10,
        1.5,
      ],
      [
        "shrimp_002",
        "กุ้งแกะเปลือก",
        "🦐",
        "กุ้งสุกแกะเปลือกแล้ว ให้ทีละนิด",
        6,
        10,
        1.5,
      ],
      [
        "watermelon_001",
        "แตงโมทั้งลูก",
        "🍉",
        "แตงโมลูกโต! แบ่งกินชิ้นเล็ก ๆ ไม่เอาเมล็ด",
        8,
        14,
        0.8,
        30,
      ],
      [
        "pepper_003",
        "พริกหยวก",
        "🫑",
        "พริกหยวกไม่เผ็ด มีวิตามินซี ให้หั่นชิ้นเล็กได้",
        3,
        6,
        1,
      ],
      [
        "sandwich_003",
        "ขนมปังปิ้ง",
        "🍞",
        "ขนมปังปิ้งเปล่า ๆ ให้นิดหน่อยได้",
        3,
        6,
        1,
      ],
      [
        "cookie_011",
        "คุกกี้เนย",
        "🍪",
        "คุกกี้คนหวานมัน อาจมีส่วนผสมอันตราย ให้ไม่ได้",
        1,
        4,
        0.8,
      ],
      [
        "ice_cream_003",
        "ไอติมแท่ง",
        "🍦",
        "หวานเย็นแต่มีนมกับน้ำตาลเยอะ ไม่เหมาะกับน้อง",
        1,
        4,
        0.8,
        5,
      ],
      [
        "pastry_002",
        "เพสตรี้",
        "🥮",
        "แป้งกับเนยเยอะ ให้แค่คำเล็กมาก ๆ",
        1,
        4,
        0.8,
      ],
      [
        "bottle_002",
        "น้ำเปล่าขวด",
        "💧",
        "น้ำสะอาดคือเครื่องดื่มที่ดีที่สุดของน้องหมา",
        3,
        6,
        2.2,
        45,
      ],
      [
        "glass_004",
        "น้ำเย็นแก้ว",
        "🥛",
        "น้ำเย็นชื่นใจ ช่วยคลายร้อน",
        2,
        5,
        2,
        35,
      ],
      [
        "glass_005",
        "น้ำมะพร้าว",
        "🥥",
        "น้ำมะพร้าวให้ได้นิดหน่อย มีโพแทสเซียมสูง ไม่ควรให้บ่อย",
        2,
        6,
        1.2,
        25,
      ],
      [
        "yogurt_002",
        "โยเกิร์ตรสธรรมชาติ",
        "🥣",
        "โยเกิร์ตไม่หวาน ไม่ใส่ไซลิทอล ให้ได้นิดหน่อย",
        3,
        6,
        1,
        8,
      ],
      [
        "cup_003",
        "นมวัว",
        "🥛",
        "หมาหลายตัวย่อยแลคโตสไม่ได้ อาจท้องเสีย ให้น้อยมาก",
        1,
        4,
        0.8,
        10,
      ],
      [
        "can_009",
        "น้ำอัดลม",
        "🥤",
        "⚠️ น้ำตาลสูง บางยี่ห้อมีคาเฟอีน อย่าให้น้องดื่ม",
        -6,
        10,
        0.5,
      ],
      [
        "tea_003",
        "ชา",
        "🍵",
        "⚠️ ชามีคาเฟอีน เป็นอันตรายต่อหมา",
        -10,
        12,
        0.5,
      ],
      [
        "onion_003",
        "หอมแดง",
        "🧅",
        "⚠️ หอมทุกชนิดทำลายเม็ดเลือดแดงของหมา",
        -12,
        15,
        0.5,
      ],
      [
        "mushroom_006",
        "เห็ดป่า",
        "🍄",
        "⚠️ เห็ดป่าบางชนิดมีพิษร้ายแรง",
        -12,
        15,
        0.5,
      ],
      [
        "sandwich_002",
        "ขนมปังแผ่น",
        "🍞",
        "ขนมปังขาวธรรมดาให้ได้นิดหน่อย ไม่มีประโยชน์มาก",
        3,
        6,
        1.5,
      ],
      [
        "donut_002",
        "โดนัท",
        "🍩",
        "ขนมหวานของคน น้ำตาลเยอะ ไม่ควรให้น้องกินนะ",
        1,
        4,
        1,
      ],
      [
        "cookie_006",
        "คุกกี้",
        "🍪",
        "คุกกี้คนอาจมีช็อกโกแลตหรือไซลิทอลซึ่งเป็นพิษ ระวัง!",
        1,
        4,
        1,
      ],
      [
        "cheesecake_001",
        "ชีสเค้ก",
        "🍰",
        "เค้กหวานมันเยอะ บางหมาท้องเสียจากนม ให้ไม่ได้",
        1,
        4,
        1,
      ],
      [
        "croissant_001",
        "ครัวซองต์",
        "🥐",
        "เนยเยอะมาก กินแล้วอาจท้องอืด ให้แค่คำเล็ก",
        2,
        5,
        1,
      ],
      [
        "ice_cream_001",
        "ไอติม",
        "🍦",
        "นมกับน้ำตาลเยอะ หมาหลายตัวย่อยแลคโตสไม่ได้",
        1,
        4,
        1,
      ],
      [
        "onion_001",
        "หัวหอม",
        "🧅",
        "⚠️ หัวหอมทำลายเม็ดเลือดแดงของหมา! เก็บทิ้งเลย",
        -12,
        15,
        0.8,
      ],
      [
        "avocado_001",
        "อะโวคาโด",
        "🥑",
        "⚠️ อะโวคาโดมีสารเพอร์ซินและเมล็ดติดคอได้ ห้ามให้!",
        -10,
        15,
        0.7,
      ],
      [
        "bar_001",
        "ช็อกโกแลตแท่ง",
        "🍫",
        "⚠️ ช็อกโกแลตเป็นพิษต่อหมา! ยิ่งเข้มยิ่งอันตราย",
        -15,
        15,
        0.7,
      ],
      [
        "burger_001",
        "เบอร์เกอร์",
        "🍔",
        "⚠️ มีหัวหอม เกลือ และไขมันเยอะ อย่าให้น้องกิน",
        -8,
        12,
        0.7,
      ],
      [
        "chili_002",
        "พริก",
        "🌶️",
        "⚠️ พริกเผ็ดทำให้ท้องและปากแสบ ไม่ต้องให้นะ",
        -6,
        10,
        0.6,
      ],
      [
        "mushroom_002",
        "เห็ดไม่รู้ชนิด",
        "🍄",
        "⚠️ เห็ดป่าบางชนิดเป็นพิษร้ายแรง ห้ามให้กินเด็ดขาด",
        -12,
        15,
        0.6,
      ],
      [
        "coffee_005",
        "กาแฟ",
        "☕",
        "⚠️ คาเฟอีนเป็นพิษต่อหมา ใจสั่น ชักได้",
        -12,
        15,
        0.5,
      ],
      [
        "chips_008",
        "มันฝรั่งทอด",
        "🥔",
        "⚠️ เค็มจัด มันเยอะ กินมากเสี่ยงโซเดียมเกิน",
        -5,
        8,
        0.6,
      ],
      [
        "Meat_on_Bone",
        "เนื้อติดกระดูก",
        "🍖",
        "เนื้อสุกไม่ปรุงรส ระวังกระดูกต้มสุกแตกเป็นเสี้ยน ให้กินแต่เนื้อ",
        9,
        12,
        2.4,
      ],
      [
        "Meat_Steak_1",
        "สเต๊กเนื้อสุก",
        "🥩",
        "เนื้อสุกไม่ใส่เกลือ ไม่ใส่ซอส โปรตีนดีมาก",
        9,
        12,
        2.2,
      ],
      [
        "Meat_Steak_2",
        "เนื้อสันในชิ้นเล็ก",
        "🥩",
        "หั่นชิ้นเล็กให้เคี้ยวง่าย",
        8,
        11,
        1.8,
      ],
      [
        "Salmon_Steak",
        "สเต๊กแซลมอน",
        "🐟",
        "แซลมอนสุก โอเมก้า 3 ช่วยให้ขนเงางาม ห้ามให้แบบดิบ",
        8,
        12,
        2,
      ],
      [
        "Sardine",
        "ปลาซาร์ดีน",
        "🐟",
        "ปลาซาร์ดีนสด/ในน้ำเปล่า ไม่ใช่ในน้ำมันหรือซอส",
        7,
        10,
        1.6,
      ],
      [
        "Sardine_Half_1",
        "ปลาซาร์ดีนครึ่งตัว",
        "🐟",
        "แกะก้างก่อนให้นะ",
        6,
        9,
        1.2,
      ],
      [
        "Shrimp",
        "กุ้งต้มทั้งตัว",
        "🦐",
        "ต้มสุกแล้วแกะเปลือกออกก่อน",
        5,
        9,
        1.4,
      ],
      [
        "Sausage",
        "ไส้กรอกจัมโบ้",
        "🌭",
        "เค็มและมัน ให้แค่คำเล็กนาน ๆ ครั้ง",
        3,
        6,
        1.2,
      ],
      [
        "Pumpkin_Quarter",
        "ฟักทองนึ่ง",
        "🎃",
        "ฟักทองนึ่งช่วยเรื่องการขับถ่าย เอาเปลือกและเมล็ดออก",
        6,
        10,
        1.8,
      ],
      [
        "Apple_Red_Half_1",
        "แอปเปิ้ลผ่าครึ่ง",
        "🍎",
        "แอปเปิ้ลให้ได้ แต่ต้องคว้านเมล็ดออก เมล็ดมีสารพิษ",
        5,
        9,
        1.8,
        10,
      ],
      [
        "Watermelon_Slice_1",
        "แตงโมชิ้นโต",
        "🍉",
        "แตงโมไม่มีเมล็ด ช่วยแก้กระหาย",
        4,
        8,
        1.8,
        25,
      ],
      [
        "Orange_Slice",
        "ส้มชิ้นเล็ก",
        "🍊",
        "ส้มให้ได้นิดหน่อย กรดเยอะ อาจท้องไส้ปั่นป่วน",
        2,
        5,
        0.9,
        10,
      ],
      [
        "Tomato_Piece",
        "มะเขือเทศสุกชิ้น",
        "🍅",
        "เฉพาะลูกสุกแดง ส่วนก้านใบสีเขียวเป็นพิษ",
        2,
        5,
        0.8,
        5,
      ],
      [
        "Bell_Pepper_Yellow_Pice",
        "พริกหวานเหลือง",
        "🫑",
        "พริกหวานไม่เผ็ด มีวิตามิน ให้ได้",
        3,
        6,
        1,
      ],
      [
        "Champignon_Mushroom_Half",
        "เห็ดแชมปิญองสุก",
        "🍄",
        "เห็ดที่ขายในซูเปอร์ปรุงสุกไม่ใส่เครื่องปรุงให้ได้ แต่เห็ดป่าห้ามเด็ดขาด",
        2,
        5,
        0.8,
      ],
      [
        "Bread_1_Slice",
        "ขนมปังโฮลวีท",
        "🍞",
        "ขนมปังเปล่าให้ได้นิดหน่อย ระวังแบบใส่ลูกเกด",
        2,
        5,
        1,
      ],
      [
        "Sandwich_Half_1",
        "แซนด์วิชครึ่งชิ้น",
        "🥪",
        "อาหารคนอาจมีหัวหอม/กระเทียม เช็กไส้ก่อนนะ",
        1,
        4,
        0.7,
      ],
      [
        "Cookie_1",
        "คุกกี้เนย",
        "🍪",
        "ขนมหวานของคน ไม่ควรให้น้อง",
        1,
        4,
        0.7,
      ],
      [
        "Donut",
        "โดนัทเคลือบ",
        "🍩",
        "น้ำตาลเยอะมาก ไม่ดีต่อฟันและน้ำหนัก",
        1,
        4,
        0.6,
      ],
      [
        "Macaron",
        "มาการง",
        "🍬",
        "น้ำตาลเยอะ ไม่ควรให้",
        1,
        4,
        0.5,
      ],
      [
        "Eclair",
        "เอแคลร์",
        "🧁",
        "ครีม+ช็อกโกแลตด้านบน ⚠️ ช็อกโกแลตเป็นพิษ",
        -8,
        10,
        0.5,
      ],
      [
        "Pie_Piece",
        "พายผลไม้",
        "🥧",
        "หวานมัน ถ้ามีองุ่น/ลูกเกดเป็นพิษ",
        1,
        4,
        0.5,
      ],
      [
        "Pizza_Slice",
        "พิซซ่า",
        "🍕",
        "⚠️ ซอสมีหัวหอมกระเทียม และเค็มมาก",
        -7,
        10,
        0.6,
      ],
      [
        "Green_Onion",
        "ต้นหอม",
        "🧅",
        "⚠️ ตระกูลหอมทำลายเม็ดเลือดแดงของหมา!",
        -12,
        15,
        0.6,
      ],
      [
        "Chips_1",
        "ขนมถุงมันฝรั่ง",
        "🥔",
        "⚠️ เค็มจัด มันเยอะ",
        -5,
        8,
        0.5,
      ],
      [
        "Ketchup",
        "ซอสมะเขือเทศ",
        "🥫",
        "⚠️ มีหัวหอม/กระเทียมผงและน้ำตาล",
        -6,
        8,
        0.4,
      ],
      [
        "Coffee_Cup_To_Go",
        "กาแฟแก้ว",
        "☕",
        "⚠️ คาเฟอีนเป็นพิษต่อหมา",
        -12,
        15,
        0.5,
      ],
      [
        "Soda_Can_1",
        "น้ำอัดลมกระป๋อง",
        "🥤",
        "⚠️ น้ำตาล+คาเฟอีน ไม่ดีต่อหมา",
        -8,
        10,
        0.5,
      ],
      [
        "Bottle_1",
        "น้ำแร่ขวด",
        "💧",
        "น้ำสะอาดดื่มได้ทุกวัน",
        3,
        6,
        2.4,
        45,
      ],
      [
        "Bottle_3",
        "น้ำดื่มขวดใหญ่",
        "💧",
        "ดื่มน้ำบ่อย ๆ โดยเฉพาะหลังวิ่งเล่น",
        3,
        6,
        2,
        50,
      ],
      [
        "Bowl",
        "ชามน้ำสะอาด",
        "🥣",
        "น้ำในชามสะอาด สดชื่น!",
        2,
        5,
        2.2,
        40,
      ],
      [
        "Juice_Box",
        "น้ำผลไม้กล่อง",
        "🧃",
        "น้ำตาลเยอะ ให้ได้นิดเดียว น้ำเปล่าดีกว่า",
        1,
        4,
        0.7,
        15,
      ],
      [
        "Carton_Box_1",
        "นมกล่อง",
        "🥛",
        "บางตัวแพ้แลคโตส ให้นิดเดียว",
        1,
        4,
        0.6,
        15,
      ],
    ],
    $7 = new Set([
      "ไส้กรอก",
      "ไข่ต้ม",
      "แตงโม",
      "ช็อกโกแลต",
    ]);
  function nM(i, e) {
    let t = j7.filter((n) => i(n[0]));
    if (t.length) {
      for (let n = pi.length - 1; n >= 0; n--) $7.has(pi[n].name) && pi.splice(n, 1);
      for (let [n, s, o, r, a, c, l, h] of t)
        pi.push({
          name: s,
          icon: o,
          note: r,
          stamina: a,
          score: c,
          w: l,
          water: h,
          make: () => e(n, n === "watermelon_001" ? 0.55 : n.startsWith("watermelon_002") ? 0.42 : 0.3),
        });
    }
  }
  function iM() {
    let i = 0;
    for (let t of pi) i += t.w ?? (t.stamina < 0 ? 0.8 : 2);
    let e = Math.random() * i;
    for (let t = 0; t < pi.length; t++) if (((e -= pi[t].w ?? (pi[t].stamina < 0 ? 0.8 : 2)), e <= 0)) return t;
    return 0;
  }
  var _p = {};
  _b(_p, {
    PLUSH: () => sM,
    PLUSH_TH: () => Rp,
    clawMachine: () => h3,
    has: () => ze,
    loadPack: () => bn,
    prop: () => je,
  });
  var vp = {};
  async function bn(i) {
    try {
      let e = await Po(i);
      for (let t of [...e.scene.children])
        /^(Frame|Plane)/.test(t.name) ||
          (t.traverse((n) => {
            let s = n;
            if (s.isMesh) {
              ((s.castShadow = !0), (s.receiveShadow = !0));
              for (let o of Array.isArray(s.material) ? s.material : [s.material])
                o.emissive && o.emissiveMap && (o.emissiveIntensity = Math.min(o.emissiveIntensity, 0.25));
            }
          }),
          (vp[t.name] = t));
      return !0;
    } catch (e) {
      return (console.warn("pack", i, e), !1);
    }
  }
  var ze = (i) => !!vp[i];
  function je(i, e) {
    typeof ikPlush == "function" && ikPlush(i);   // v379: ตุ๊กตาที่ปั้นใหม่ตามไอคอน
    let t = vp[i],
      n = new J();
    if (!t) return n;
    // v104: ตุ๊กตาทรงยาว (ฉลาม) ขยายให้ตัวดูพอ ๆ กับตัวอื่น
    e && (e *= { plush_shark: 1.3 }[i] ?? 1);
    let s = t.clone(!0);
    (s.position.set(0, 0, 0), s.updateMatrixWorld(!0));
    let o = new mt().setFromObject(s),
      r = o.getCenter(new H()),
      a = o.getSize(new H());
    s.position.set(-r.x, -o.min.y, -r.z);
    let c = new J();
    return (c.add(s), e && c.scale.setScalar(e / Math.max(a.x, a.y, a.z)), n.add(c), n);
  }
  var sM = [
      "Bear_01",
      "Cat_01",
      "Chick_01",
      "Crocodile_01",
      "Dog_01",
      "Elephant_01",
      "Fox_01",
      "Koala_01",
      "Lion_01",
      "Panda_01",
      "Penguin_01",
      "Pig_01",
      "Rabbit_01",
      "Shark_01",
      "Unicorn_01",
    ],
    // v82: ตุ๊กตาสะสมชุดใหม่ (ตู้คีบ + ร้าน)
    ccsPlush = ["plush_shiba", "plush_beaver", "plush_penguin", "plush_hound", "plush_gura", "plush_hippo", "plush_shark", "plush_plane", "plush_toydog", "plush_truck", "plush_police", "plush_sharpei"],
    Rp = {
      plush_shiba: "ชิบะ",
      plush_beaver: "บีเวอร์ฟันโต",
      plush_penguin: "เพนกวินซานต้า",
      plush_hound: "บาสเซ็ตฮาวนด์",
      plush_gura: "ฉลามน้อยกุระ",
      plush_hippo: "ฮิปโปนุ่มนิ่ม",
      plush_shark: "ฉลามฟ้ายิ้มกว้าง",
      plush_plane: "เครื่องบินตาโต",
      plush_toydog: "หมาปั๊กหน้าย่น",
      plush_truck: "รถดั๊มพ์ขนหิน",
      plush_police: "รถตำรวจจิ๋ว",
      plush_sharpei: "ชาไป่ย่นนุ่ม",
      Barney_01: "ไดโนเสาร์ม่วง",
      Bear_01: "หมี",
      Cat_01: "แมว",
      Chick_01: "ลูกเจี๊ยบ",
      Crocodile_01: "จระเข้",
      Dog_01: "หมา",
      Elephant_01: "ช้าง",
      Fox_01: "จิ้งจอก",
      Koala_01: "โคอาล่า",
      Lion_01: "สิงโต",
      Panda_01: "แพนด้า",
      Penguin_01: "เพนกวิน",
      Pig_01: "หมู",
      Rabbit_01: "กระต่าย",
      Shark_01: "ฉลาม",
      Unicorn_01: "ยูนิคอร์น",
    };
  // v388: ตู้คีบชุดใหม่อยู่ไฟล์ 63h
