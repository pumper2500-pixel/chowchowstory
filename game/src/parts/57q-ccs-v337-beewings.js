  // ===== v337: ปีกผึ้งชุดผึ้งน้อย — ปีกใสคู่หน้าใหญ่ + คู่หลังเล็ก ติดข้างลำตัวช่วงไหล่ กางออกด้านข้าง
  //   กระพือขึ้น-ลงรอบแกนยาวลำตัว (เดิมใช้โมเดล Costume_2_04 ที่ปีกชี้ขึ้นบนหลังเป็นก้อนขาว)
  var ccsBeeWingGeo = new Map();
  function ccsBeeWingShape(len, wid, lo) {
    let k = len.toFixed(3) + ":" + wid.toFixed(3) + (lo ? "l" : "");
    if (ccsBeeWingGeo.has(k)) return ccsBeeWingGeo.get(k);
    // รูปหยดน้ำ: โคนแคบ ปลายมนกว้าง (แกน +x = ออกจากตัว, แกน z = หน้า/หลัง)
    let s = new mn(), N = 28, pts = [];
    for (let q = 0; q <= N; q++) {
      let a = (q / N) * Math.PI * 2, c = Math.cos(a), sn = Math.sin(a), x = (0.5 - 0.5 * c) * len,
        w = wid * 0.5 * Math.pow(Math.max(0, Math.sin(Math.PI * Math.min(1, x / len) ** 1.35)), 0.62);   // โคนแคบ ปลายกลมใหญ่แบบไอคอน
      pts.push([x, sn >= 0 ? w : -w * 0.82]);
    }
    s.moveTo(pts[0][0], pts[0][1]);
    for (let q = 1; q < pts.length; q++) s.lineTo(pts[q][0], pts[q][1]);
    let g = new yi(s, { depth: 0.002, bevelEnabled: !1, curveSegments: 4 });
    g.rotateX(Math.PI / 2);   // shape y → z (ปีกแบนในระนาบ xz)
    g.computeVertexNormals();
    // เส้นปีก (เส้นเลือด) เป็นท่อบาง ๆ จากโคนแผ่ไปปลาย
    let vein = [], vg = [];
    for (let [ex, ez] of [[0.95, 0], [0.8, 0.28], [0.7, -0.24], [0.55, 0.38]]) {
      let cv = new Xi([new H(0.02 * len, 0.002, 0), new H(ex * 0.55 * len, 0.002, ez * wid * 0.35), new H(ex * len, 0.002, ez * wid * 0.5)]);
      vg.push(new Yi(cv, 10, lo ? 0.0022 : 0.0028, 4, !1));
    }
    // ขอบปีกเป็นเส้นชัด (มองเห็นรูปปีกจากทุกมุม)
    let rim = pts.map(([x, y]) => new H(x, 0.003, y));
    vg.push(new Yi(new Xi(rim, !0), 60, lo ? 0.003 : 0.0038, 4, !0));
    let r = { g, vg };
    ccsBeeWingGeo.set(k, r);
    return r;
  }
  var ccsBeeWingMat = null, ccsBeeVeinMat = null;
  function ccsBeeWings337(i, t) {
    let G = i.poseMesh?.userData?.ccsG, P = i.poseMesh?.geometry?.attributes?.position, M = i.M;
    if (!G || !P || !M || !t.back || !i.backY) return !1;
    let H0 = G.H, hip = G.hip ?? 0.41 * H0, f = M.zMid + 0.08 * G.L, W = 0;
    for (let k = 0; k < P.count; k += 3) { let z = P.getZ(k), y = P.getY(k); Math.abs(z - f) < 0.06 * G.L && y > hip * 0.9 && (W = Math.max(W, Math.abs(P.getX(k)))); }
    W = W || 0.25 * H0;
    ccsBeeWingMat ??= new X({ color: 0xd3edf9, emissive: 0x8cc8ff, emissiveIntensity: 0.22, roughness: 0.10, metalness: 0.10, transparent: !0, opacity: 0.66, side: 2, depthWrite: !1 });
    ccsBeeVeinMat ??= new X({ color: 0x6d9cbb, roughness: 0.35, emissive: 0x2c5570, emissiveIntensity: .25 });
    let top = i.backY(f), grp = new J();
    grp.name = "ccsBeeWings";
    for (let s2 of [-1, 1]) for (let [len, wid, dz, up, sw, lo] of [[0.80 * H0, 0.50 * H0, -0.02 * G.L, 0.62, 0.38, 0], [0.56 * H0, 0.36 * H0, -0.14 * G.L, 0.30, 0.78, 1]]) {   // ปีกคู่หน้าใหญ่เฉียงไปหลัง · คู่หลังเล็กกว่าเฉียงมากกว่า · เชิดขึ้นเป็นรูปตัว V
      let { g, vg } = ccsBeeWingShape(len, wid, lo), piv = new J(), body = new J(), roll = new J(), w = new R(g, ccsBeeWingMat);
      w.renderOrder = 3; roll.add(w);
      for (let v of vg) roll.add(new R(v, ccsBeeVeinMat));
      roll.rotation.x = -0.62 * s2;   // บิดแผ่นปีกให้หันออกด้านหน้า-ข้าง (มองเห็นรูปปีกทั้งจากหน้าและข้าง ไม่เป็นเส้นบาง)
      body.add(roll);
      // ปีกกางออกข้าง เฉียงไปข้างหลัง (sw) และเชิดขึ้นเล็กน้อย (up)
      body.rotation.set(0, s2 > 0 ? sw : Math.PI - sw, 0);
      piv.add(body);
      piv.position.set(s2 * W * 0.62, top - 0.03 * H0, f - 0.05 * G.L + dz);   // v338: ปีกลงมาติดข้างลำตัว (เดิมอยู่บนแนวหลัง)
      let amp = lo ? 0.80 : 1.0;
      piv.rotation.set(0, 0, s2 * (up - amp * 0.5));   // กระพือรอบมุม up: ลงต่ำกว่าแนวนอนนิด ๆ แล้วตีขึ้น
      piv.userData.ccsFlap = { s: s2, amp, f: 19, r0: piv.rotation.clone() };
      piv.traverse((o) => o.isMesh && ((o.castShadow = !1), (o.userData.noOcc = !0)));
      typeof ccs328 != "undefined" && ccs328.flap.add(piv);
      grp.add(piv);
    }
    t.back.add(grp);
    return !0;
  }
