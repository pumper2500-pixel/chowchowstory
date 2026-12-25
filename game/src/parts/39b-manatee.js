  // v374: เปลี่ยนตัวเป็นพะยูน (dugong.glb) · ระบบท่าทางเดิมจาก v261: Manatee — ท่าทางสร้างจากกระดูกโมเดลทั้งหมด (ไม่ใช้คลิปว่ายเดิม)
  //   หางตีขึ้นลงเป็นคลื่นแล้วไหลตัว · ลำตัวโค้งตามทางเลี้ยว · ครีบหน้าคัดทิศ/เดินพื้น/กอดอาหาร
  //   พฤติกรรมเอง: โผล่หายใจพ่นละออง · กินหญ้าพื้นทะเลตะกอนฟุ้ง · พักลอยนิ่ง · ม้วนตัว · ว่ายหงายท้อง · เอียงตัวเล่น
  //   กิจกรรมกับผู้เล่น: ให้หญ้าทะเล · เกมดันบอลกลับสะพาน · ท่าโชว์ตามความคุ้นเคย · ลูกพะยูน ว่ายตามแม่
  let manatee = null, manateeLoading = false, manateeRetry = 0;
  const manateeDock = new H(-1.45, 0, Rt + 25.8);
  const MANATEE_ZONE = { x0: -34, x1: -7, z0: Rt + 24, z1: Rt + 38 };   // v336: เดิม z0 = Rt+19 (เลยปลายสะพานเข้าหาฝั่ง)
  const MANATEE_TRICKS = [
    { k: "wave", need: 2, t: "🖐️ โบกครีบทักทาย" },
    { k: "belly", need: 4, t: "🙃 หงายท้องโชว์" },
    { k: "bubble", need: 6, t: "🫧 พ่นฟองวงแหวน" },
  ];
  const MANATEE_CALF_BOND = 8;
  const manateeGrassTime = { value: 0 };
  const mnQ = new At(), mnV = new H(), mnV2 = new H(), mnSnout = new H(), mnFwd = new H(), mnGoal = new H(), mnTmp = new H();
  const MN_AX = { x: new H(1, 0, 0), y: new H(0, 1, 0), z: new H(0, 0, 1) };
  const mnLerp = (a, b, k) => a + (b - a) * k;
  const mnWrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
  const mnRand = (a, b) => a + Math.random() * (b - a);
  // ของอยู่ตรงหน้าปากพอดี: ระยะจากกลางตัว 0.5–1.7 ม. และอยู่ในมุมด้านหน้า
  const mnReach = (a, g) => { const d = Math.hypot(g.x - a.root.position.x, g.z - a.root.position.z); return d < 1.7 && (d < .9 || Math.abs(mnWrap(Math.atan2(g.x - a.root.position.x, g.z - a.root.position.z) - a.yaw)) < .6); };

  function manateeGrass() {
    const geometry = new qe(), vertices = [], indices = [], colors = [];
    for (let leaf = 0; leaf < 13; leaf++) {
      const angle = leaf * 2.39996, length = .40 + .55 * Math.sin(leaf * 2.7) ** 2;
      for (let j = 0; j <= 7; j++) {
        const t = j / 7, twist = angle + .56 * t, r = .04 + (.13 + .19 * Math.cos(angle) ** 2) * t * t;
        const width = .045 * (.65 + .35 * Math.sin(Math.PI * t)) * (1 - t ** 5);
        for (const side of [-1, 1]) {
          vertices.push(r * Math.cos(angle) + side * width * Math.sin(twist), length * t, r * Math.sin(angle) - side * width * Math.cos(twist));
          colors.push(.045 + .14 * t, .14 + .29 * t + .045 * Math.sin(angle), .043 + .065 * t);
        }
        const k = leaf * 16 + j * 2;
        if (j < 7) indices.push(k, k + 1, k + 2, k + 1, k + 3, k + 2);
      }
    }
    geometry.setAttribute("position", new Fe(vertices, 3)); geometry.setAttribute("color", new Fe(colors, 3));
    geometry.setIndex(indices); geometry.computeVertexNormals();
    const material = new bt({ vertexColors: true, side: Ke });
    material.onBeforeCompile = shader => {
      shader.uniforms.grassTime = manateeGrassTime;
      shader.vertexShader = shader.vertexShader.replace("#include <common>", "#include <common>\nuniform float grassTime;")
        .replace("#include <begin_vertex>", `#include <begin_vertex>
          vec2 grassPatch = modelMatrix[3].xz;
          #ifdef USE_INSTANCING
            grassPatch += instanceMatrix[3].xz;
          #endif
          float bend=position.y*position.y;
          transformed.x += bend*(.15+.20*sin(grassTime*1.3+grassPatch.x*.67+grassPatch.y*.35+position.y));
          transformed.z += bend*.14*sin(grassTime*.93+grassPatch.y*.51+position.x*2.);
        `);
    };
    return new R(geometry, material);
  }

  // ---------- โครงกระดูก: หมุนรอบแกนของตัวโมเดล (X = หัว, Y = บน, Z = ขวาของตัว) ----------
  function manateeRig(root) {
    const model = root.children[0]?.children[0] ?? root;
    model.updateMatrixWorld(true);
    const inv = model.getWorldQuaternion(new At()).invert(), bones = {};
    model.traverse(o => { if (o.isBone) bones[o.name.replace(/[^A-Za-z0-9]/g, "")] = o; });
    const joint = (name) => {
      const b = bones[name]; if (!b) return null;
      const pw = inv.clone().multiply(b.parent.getWorldQuaternion(new At()));
      return { b, rest: b.quaternion.clone(), pw, pwi: pw.clone().invert() };
    };
    const rig = {
      body: joint("Bone"), neck: joint("Bone007"), head: joint("Bone008"),
      lf: joint("Bone010"), lf2: joint("Bone011"), rf: joint("Bone012"), rf2: joint("Bone013"),
      tail: ["Bone001", "Bone002", "Bone003", "Bone004", "Bone005"].map(joint),
    };
    rig.all = [rig.body, rig.neck, rig.head, rig.lf, rig.lf2, rig.rf, rig.rf2, ...rig.tail].filter(Boolean);
    return rig;
  }
  function mnTurn(j, ax, a) {
    if (!j || !a) return;
    mnQ.setFromAxisAngle(ax, a);
    j.b.quaternion.premultiply(j.pw).premultiply(mnQ).premultiply(j.pwi);
  }
  const MN_TAIL_W = [.22, .42, .66, .88, 1], MN_TAIL_LAG = [0, .55, 1.05, 1.5, 1.9];
  // pose: amp/phase = จังหวะหาง · straight = ยืดหางที่งอลงในท่าพักของโมเดล · bend = โค้งลำตัวตอนเลี้ยว
  //       walk/hug/wave/tuck = ท่าครีบ · hp/hy = ก้ม-เงย/หันหัว · munch = เคี้ยว · arch = ยกหางตอนดำน้ำ
  function manateePose(rig, s) {
    for (const j of rig.all) j.b.quaternion.copy(j.rest);
    const { x, y, z } = MN_AX;
    rig.tail.forEach((j, i) => {
      const w = MN_TAIL_W[i];
      mnTurn(j, z, s.amp * w * Math.sin(s.phase - MN_TAIL_LAG[i]) - s.straight * (.13 + .05 * i) - s.arch * w * .14);
      mnTurn(j, y, -s.bend * w * .55);
    });
    mnTurn(rig.body, z, -.07 * s.amp * Math.sin(s.phase + .4) + s.hp * .25);
    mnTurn(rig.body, y, s.bend * .22 + s.hy * .25);
    mnTurn(rig.neck, z, s.hp * .55 + s.munch * .09 * Math.sin(s.chew));
    mnTurn(rig.neck, y, s.hy * .55 + s.bend * .3);
    mnTurn(rig.head, z, s.hp * .35 + s.munch * .06 * Math.sin(s.chew + 1.2));
    mnTurn(rig.head, y, s.hy * .35);
    // ครีบ: Z+ = ปัดไปด้านหลัง · ยกออกข้าง = X+ สำหรับครีบซ้าย / X- สำหรับครีบขวา
    const steerL = Math.max(0, -s.bend) * 1.2, steerR = Math.max(0, s.bend) * 1.2;
    const glideTuck = .25 * s.tuck;
    const walkL = .55 * s.walk * Math.sin(s.walkPh), walkR = .55 * s.walk * Math.sin(s.walkPh + Math.PI);
    const paddle = .12 * s.amp * Math.sin(s.phase + 1.4);
    const hug = s.hug * (-.75 + .12 * Math.sin(s.chew * .5));
    const waveUp = s.wave * 1.25, waveSwing = s.wave * .45 * Math.sin(s.wavePh);
    mnTurn(rig.lf, z, glideTuck + walkL + paddle + hug + steerL * .3);
    mnTurn(rig.lf, x, .18 * s.tuck + steerL * .5 - s.hug * .45 + waveUp);
    mnTurn(rig.lf2, z, .25 * s.walk * Math.sin(s.walkPh - .8) + waveSwing);
    mnTurn(rig.rf, z, glideTuck + walkR + paddle + hug + steerR * .3);
    mnTurn(rig.rf, x, -(.18 * s.tuck + steerR * .5 - s.hug * .45));
    mnTurn(rig.rf2, z, .25 * s.walk * Math.sin(s.walkPh + Math.PI - .8));
  }

  // ---------- เอฟเฟกต์: ละอองหายใจ ฟองอากาศ ตะกอน ระลอกน้ำ ----------
  function mnFx(kind, p, wy, k = 1) {
    try {
      if (kind === "blow") {
        for (let i = 0; i < 16 * k; i++) {
          const a = Math.random() * 6.283, r = Math.random() * .08;
          ccsWEmit(1, p.x + Math.cos(a) * r, wy + .06, p.z + Math.sin(a) * r, Math.cos(a) * .35, 1.1 + Math.random() * 1.2 * k, Math.sin(a) * .35, .9 + Math.random() * .7, .07 + Math.random() * .06, 1.6, .25, .55, 0);
        }
        for (let i = 0; i < 10 * k; i++) ccsWDrop(p.x + (Math.random() - .5) * .1, wy + .05, p.z + (Math.random() - .5) * .1, (Math.random() - .5) * .6, 1.3 + Math.random() * 1.1, (Math.random() - .5) * .6, .012 + Math.random() * .014, wy, 1, 0, .8, .4);
        ccsRipDrop(p.x, p.z, .35, .05 * k);
      } else if (kind === "bubbles") {
        for (let i = 0; i < 8 * k; i++) ccsWEmit(1, p.x + (Math.random() - .5) * .25, p.y, p.z + (Math.random() - .5) * .25, (Math.random() - .5) * .08, .25 + Math.random() * .2, (Math.random() - .5) * .08, Math.max(.4, (wy - p.y) / .5), .025 + Math.random() * .03, .4, -.06, .6, 0, Math.random() * .6);
      } else if (kind === "ring") {
        for (let i = 0; i < 28; i++) {
          const a = i / 28 * 6.283;
          ccsWEmit(1, p.x + Math.cos(a) * .12, p.y, p.z + Math.sin(a) * .12, Math.cos(a) * .3, .55, Math.sin(a) * .3, Math.max(.6, (wy - p.y) / .55), .045, .9, -.05, .7, 0);
        }
      } else if (kind === "splash") {
        ccsWSplash ? ccsWSplash(p, wy, .35 * k) : 0;
        ccsRipDrop(p.x, p.z, .5, .07 * k);
      } else if (kind === "ripple") ccsRipDrop(p.x, p.z, .45, .035 * k);
      else if (kind === "silt") mnSilt(p);
    } catch (e) {}
  }
  let mnSiltPool = null;
  function mnSilt(p) {
    if (!mnSiltPool) {
      const c = document.createElement("canvas"); c.width = c.height = 64;
      const g = c.getContext("2d"), gr = g.createRadialGradient(32, 32, 2, 32, 32, 31);
      gr.addColorStop(0, "rgba(255,255,255,.85)"); gr.addColorStop(1, "rgba(255,255,255,0)");
      g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
      const tex = new ut(c);
      mnSiltPool = { i: 0, list: [] };
      for (let i = 0; i < 12; i++) {
        const s = new zi(new vi({ map: tex, color: 0x9a8a68, transparent: true, depthWrite: false, opacity: 0 }));
        s.visible = false; K.add(s); mnSiltPool.list.push({ s, t: 9, v: new H() });
      }
    }
    for (let n = 0; n < 2; n++) {
      const o = mnSiltPool.list[mnSiltPool.i++ % mnSiltPool.list.length];
      o.t = 0; o.s.visible = true; o.s.position.set(p.x + mnRand(-.3, .3), p.y + .1, p.z + mnRand(-.3, .3));
      o.v.set(mnRand(-.18, .18), mnRand(.04, .12), mnRand(-.18, .18));
    }
  }
  function mnSiltTick(dt) {
    if (!mnSiltPool) return;
    for (const o of mnSiltPool.list) {
      if (o.t > 3) { o.s.visible = false; continue; }
      o.t += dt; o.s.position.addScaledVector(o.v, dt); o.v.multiplyScalar(1 - dt * .6);
      const k = o.t / 3; o.s.scale.setScalar(.35 + 1.3 * k); o.s.material.opacity = .42 * Math.sin(Math.PI * Math.min(1, k * 1.4)) * (1 - k);
    }
  }

  // ---------- โหลดโมเดล ----------
  function manateeSpawn(gltf, size) {
    const { root } = _3({ scene: gltf.scene }, new Oe().makeRotationY(-Math.PI / 2), size, 1); dgFace(root);
    K.add(root);
    return {
      root, rig: manateeRig(root), yaw: Math.random() * 6.28, speed: 0, vy: 0, roll: 0, pitch: 0, turn: 0,
      pose: { amp: .2, phase: Math.random() * 6, straight: .8, bend: 0, walk: 0, walkPh: 0, hug: 0, wave: 0, wavePh: 0, tuck: 1, hp: 0, hy: 0, munch: 0, chew: 0, arch: 0 },
    };
  }
  function manateeLoad() {
    if (manatee || manateeLoading || performance.now() < manateeRetry) return;
    manateeLoading = true;
    Po(ccsCoastalAssets + "dugong.glb").then((gltf) => {
      const mom = manateeSpawn(gltf, 2.75);
      mom.root.position.set(-21, Ph - .9, Rt + 25);
      const forage = [], tufts = [], grass = manateeGrass(), meadow = new di(grass.geometry, grass.material, 124), transform = new J();
      for (let i = 0; i < 124; i++) {
        const x = i<52 ? mnRand(-16,-6) : i<88 ? mnRand(-35,-20) : mnRand(-24,-9), zz = Rt + (i<52 ? mnRand(12,22) : i<88 ? mnRand(20,30) : mnRand(31,39)), s = .68 + Math.random() * .75, ry = Math.random() * 6.28;
        forage.push(new H(x, Lc(zz), zz)); tufts.push({ x, z: zz, s, ry, eaten: 0 });
        transform.position.set(x, Lc(zz) - .02, zz); transform.rotation.y = ry; transform.scale.setScalar(s); transform.updateMatrix(); meadow.setMatrixAt(i, transform.matrix);
      }
      meadow.computeBoundingSphere();
      const ball = new R(new we(.20, 16, 10), Ae(0xf8ae49, .38));
      grass.visible = ball.visible = false; K.add(grass, meadow, ball);
      manatee = {
        gltf, mom, calf: null, forage, tufts, meadow, grass, ball, transform,
        st: "cruise", t: 0, goal: forage[60].clone(), tuft: -1, breath: mnRand(18, 30), next: null,
        phase: 0, streak: 0, ballV: new H(), lastBlow: 0, peek: 4, cooldown: 0,
      };
      manateeCalfCheck();
    }).catch(err => { console.warn("Manatee", err); manateeRetry = performance.now() + 15000; }).finally(() => manateeLoading = false);
  }
  function manateeCalfCheck() {
    const m = manatee;
    if (!m || m.calf || (z.manateeBond ?? 0) < MANATEE_CALF_BOND) return;
    m.calf = manateeSpawn(m.gltf, 1.4);
    m.calf.root.position.copy(m.mom.root.position).add(mnV.set(1.4, .2, -.6));
    m.calf.nurse = 0;
  }

  // ---------- ผู้เล่น ----------
  function manateeAtPier(p) {
    return ccsPierEnd(p);
  }
  const mnEngaged = () => ["come", "wait", "feed", "eat", "happy", "chase", "push", "flip", "wave", "belly", "bubble"].includes(manatee?.st);
  function mnSet(st, extra) {
    const m = manatee; m.st = st; m.t = 0; if (extra) Object.assign(m, extra);
  }
  function manateeCall() {
    mnSet("come"); manatee.goal.copy(manateeDock); qs(); De("ข้าวต้มเรียกน้องพะยูน กำลังว่ายมาหา 🌊", 2200);
  }
  function manateeAction(action) {
    const m = manatee;
    if (!m || m.st !== "wait") return;
    if (action === "feed") {
      if (!(z.seagrass > 0)) return;
      z.seagrass--; _t(z);
      m.grass.visible = true; m.grass.scale.setScalar(.75);
      m.grass.position.set(manateeDock.x - 1.4, 0, manateeDock.z + mnRand(-.6, .6));
      mnFx("ripple", m.grass.position, ccsSeaH(m.grass.position.x, m.grass.position.z));
      mnSet("feed");
    } else if (action === "ball") {
      const side = Math.random() < .5 ? -1 : 1, d = mnRand(3.2, 6);
      m.ball.visible = true; m.ball.position.set(manateeDock.x, 1.2, manateeDock.z);
      m.ballFrom = m.ball.position.clone(); m.ballTo = new H(manateeDock.x - d * .8, 0, manateeDock.z + side * d * .6);
      mnSet("toss");
    } else {
      const trick = MANATEE_TRICKS.find(t => t.k === action);
      if (!trick || (z.manateeBond ?? 0) < trick.need) return;
      mnSet(action);
    }
    qs();
  }
  function manateeMenu() {
    const m = manatee;
    if (!m) { manateeLoad(); De("กำลังรอน้องพะยูน ที่สะพาน", 1600); return; }
    if (!mnEngaged() && m.st !== "toss") { manateeCall(); return; }
    if (m.st !== "wait") { De(m.st === "come" ? "น้องกำลังว่ายมาหา" : "รอน้องสักครู่", 1400); return; }
    const bond = z.manateeBond ?? 0;
    const nextT = MANATEE_TRICKS.find(t => bond < t.need);
    const hearts = "💙".repeat(Math.min(5, Math.floor(bond / 2))) || "🤍";
    const tricks = MANATEE_TRICKS.map(t => `<button class="buy" data-man="${t.k}" ${bond >= t.need ? "" : "disabled"}>${t.t}${bond >= t.need ? "" : ` · คุ้นเคย ${t.need}`}</button>`).join(" ");
    Gi("น้องพะยูนปลายท่าเรือ", `<p>${hearts} ความคุ้นเคย ${bond}${nextT ? ` · อีก ${nextT.need - bond} ปลดล็อก ${nextT.t}` : ""}${bond < MANATEE_CALF_BOND ? ` · ถึง ${MANATEE_CALF_BOND} ลูกน้อยจะมาด้วย` : " · 🍼 ลูกน้อยว่ายตามแม่แล้ว"}</p>
      <button class="buy wide" data-man="feed" ${z.seagrass > 0 ? "" : "disabled"}>🌿 ให้หญ้าทะเล 1 กำ (มี ${z.seagrass ?? 0})</button><p class="note">หญ้าทะเลซื้อได้ที่ร้านลุงทะเล</p>
      <button class="buy wide" data-man="ball">⚽ โยนบอลให้น้องดันกลับมา${m.streak ? ` · คอมโบ ${m.streak}` : ""}</button>
      <p class="note">ท่าโชว์</p>${tricks}`);
    document.querySelectorAll("[data-man]").forEach(b => b.onclick = () => manateeAction(b.dataset.man));
  }
  function mnBond(n, msg) {
    z.manateeBond = (z.manateeBond ?? 0) + n; _t(z);
    const unlocked = MANATEE_TRICKS.find(t => t.need === z.manateeBond);
    De(msg + (unlocked ? ` · ปลดล็อก ${unlocked.t}!` : ""), 2400);
    if (z.manateeBond === MANATEE_CALF_BOND) { manateeCalfCheck(); setTimeout(() => De("🍼 ลูกพะยูน ว่ายออกมาหาแม่แล้ว!", 2600), 2600); }
  }

  // ---------- สมองของ Manatee ----------
  function mnPickWild(m) {
    const r = Math.random(), p = m.mom.root.position;
    if (r < .45) {
      const i = Math.floor(Math.random()<.15 ? mnRand(0,52) : mnRand(52,m.tufts.length)), t = m.tufts[i];
      mnSet("cruise", { tuft: i }); m.goal.set(t.x, 0, t.z); m.next = "graze";
    } else if (r < .62) { mnSet("rest", { dur: mnRand(6, 11) }); }
    else if (r < .74) { mnSet("cruise"); m.goal.set(mnRand(MANATEE_ZONE.x0, MANATEE_ZONE.x1), 0, mnRand(MANATEE_ZONE.z0, MANATEE_ZONE.z1)); m.next = Math.random() < .5 ? "roll" : "belly"; }
    else if (r < .86) { mnSet("cruise"); m.goal.set(mnRand(-30,-11), 0, mnRand(Rt + 24, Rt + 36)); m.next = "scratch"; }
    else { mnSet("cruise"); m.goal.set(mnRand(MANATEE_ZONE.x0, MANATEE_ZONE.x1), 0, mnRand(MANATEE_ZONE.z0, MANATEE_ZONE.z1)); m.next = null; }
    if (Math.hypot(m.goal.x - p.x, m.goal.z - p.z) < 1.2) m.goal.x = Math.max(MANATEE_ZONE.x0, m.goal.x - 3);
  }
  function manateeTick(dt) {
    const player = Le[0]?.pos, near = player && !Se && player.z > Rt - 32;
    if (near) manateeLoad();
    const m = manatee; if (!m) return;
    m.mom.root.visible = !!near; if (m.calf) m.calf.root.visible = !!near;
    if (!near) { (m.st === "feed" || m.st === "eat") && (m.grassWait = 1); if (mnEngaged()) mnSet("cruise"); m.grass.visible = m.ball.visible = false; return; }   // v336: หญ้าที่ให้แล้วยังไม่ได้กิน → จำไว้ ไม่หายไปเอง
    if (m.grassWait && m.st !== "feed" && m.st !== "eat") { m.grassWait = 0; m.grass.visible = true; m.grass.scale.setScalar(.75); mnSet("feed"); }
    dt = Math.min(dt, .05);
    m.t += dt; m.phase += dt; manateeGrassTime.value = m.phase;
    const mom = m.mom, p = mom.root.position, sea = (x, zz) => ccsSeaH(x, zz);
    const wy = sea(p.x, p.z), floor = Lc(p.z);
    const fwd = mnFwd.set(Math.sin(mom.yaw), 0, Math.cos(mom.yaw));
    const snout = mnSnout.copy(p).addScaledVector(fwd, 1.25);
    const atPier = manateeAtPier(player);

    // ลมหายใจ: ต้องขึ้นมาหายใจเป็นระยะ (ตอนรออยู่ผิวน้ำถือว่าหายใจอยู่แล้ว)
    if (["wait", "happy", "wave", "belly", "surface"].includes(m.st)) m.breath = Math.max(m.breath, 14);
    else m.breath -= dt;
    if (m.breath < 0 && ["cruise", "rest", "graze", "scratch"].includes(m.st)) mnSet("surface", { resume: m.st === "cruise" ? m.next : null });
    if (!mnEngaged() && m.st !== "toss" && atPier && m.cooldown <= 0 && m.st !== "surface") { m.cooldown = mnRand(60,140); if(Math.random()<.12){mnSet("come"); m.goal.copy(manateeDock);} }
    m.cooldown -= dt;

    // เป้าหมายของแต่ละท่า: ความเร็ว ความลึก ท่าทาง
    let want = { speed: 0, depth: .7, amp: .12, freq: 1.2, straight: .85, walk: 0, hug: 0, wave: 0, tuck: 1, hp: 0, hy: 0, munch: 0, arch: 0, roll: 0, pitch: 0 };
    let goal = null;
    switch (m.st) {
      case "cruise": {
        goal = m.goal;
        const cyc = (m.phase * .23) % 1, stroke = cyc < .62;   // ตีหาง 3-4 ครั้งแล้วไหลตัว
        Object.assign(want, { speed: stroke ? .85 : .35, amp: stroke ? .42 : .07, freq: 1.55, depth: .62 + .3 * Math.sin(m.phase * .21) });
        const d = Math.hypot(goal.x - p.x, goal.z - p.z);
        if (d < 1.1) {
          if (m.next === "graze") mnSet("graze", { dur: mnRand(7, 12) });
          else if (m.next === "roll") mnSet("roll");
          else if (m.next === "belly") mnSet("belly-glide");
          else if (m.next === "scratch") mnSet("scratch", { side: Math.random() < .5 ? -1 : 1 });
          else { mnPickWild(m); break; }
          m.next = null;
        }
        break;
      }
      case "graze": {
        const t = m.tufts[m.tuft];
        goal = t ? mnGoal.set(t.x, 0, t.z) : null;
        Object.assign(want, { speed: .12, amp: .05, freq: .9, depth: wy - floor - .66, walk: 1, hp: -.35, munch: 1, pitch: .38, tuck: .2 });
        if (t) {
          t.eaten = Math.min(1, t.eaten + dt * .07);
          if ((m.t % 1.4) < dt) mnFx("silt", mnTmp.copy(p).addScaledVector(fwd, 1.1).setY(floor + .05));
        }
        if (m.t > m.dur) mnPickWild(m);
        break;
      }
      case "rest": {
        Object.assign(want, { speed: 0, amp: .04, freq: .6, depth: 1.0 + .18 * Math.sin(m.t * .5), straight: .55, tuck: .6, hp: -.06 });
        if (m.t % 5 < dt) mnFx("bubbles", mnTmp.copy(p).addScaledVector(fwd, 1.2), wy, .6);
        if (m.t > m.dur) mnPickWild(m);
        break;
      }
      case "surface": {
        // ว่ายขึ้น → ปลายจมูกพ้นน้ำ หายใจออกพ่นละออง → หายใจเข้า → ม้วนตัวดำลง ยกหาง
        const rise = m.t < 2.2, breathe = m.t >= 2.2 && m.t < 4.6, dive = m.t >= 4.6;
        Object.assign(want, rise ? { speed: .4, amp: .3, freq: 1.4, depth: .28, pitch: -.2, hp: .25 }
          : breathe ? { speed: .05, amp: .04, freq: .8, depth: .2, pitch: -.3, hp: .35, tuck: .5 }
          : { speed: .6, amp: .45, freq: 1.5, depth: .9, pitch: .22, arch: .7 * Math.sin(Math.PI * Math.min(1, (m.t - 4.6) / 1.8)), hp: -.15 });
        if (breathe && !m.blown) { m.blown = 1; mnFx("blow", snout, wy, 1); }
        if (dive && !m.dove) { m.dove = 1; mnFx("ripple", p, wy, 1.4); }
        if (m.t > 6.6) { m.blown = m.dove = 0; m.breath = mnRand(28, 46); if (m.resume) { m.next = m.resume; mnSet("cruise"); } else mnPickWild(m); }
        break;
      }
      case "roll": {
        Object.assign(want, { speed: .5, amp: .25, freq: 1.3, depth: .8, roll: 6.283 * Math.min(1, m.t / 4.2) });
        if (m.t > 4.4) { mom.roll -= 6.283; mnPickWild(m); }
        break;
      }
      case "belly-glide": {
        Object.assign(want, { speed: .45, amp: .18, freq: 1.1, depth: .75, roll: Math.PI * Math.min(1, m.t / 1.6, (6.5 - m.t) / 1.6), hug: .6, tuck: 0 });
        if (m.t > 6.5) mnPickWild(m);
        break;
      }
      case "scratch": {
        // เอียงตัวเล่นระหว่างทาง
        const along = Math.sin(m.t * .9) * .55;
        goal = mnGoal.set(m.goal.x, 0, m.goal.z + along);
        Object.assign(want, { speed: .18, amp: .1, freq: .9, depth: .7, roll: m.side * (.9 + .25 * Math.sin(m.t * 1.8)), tuck: .3 });
        if (m.t % 1.8 < dt) mnFx("ripple", mnTmp.set(p.x, 0, p.z), wy, .6);
        if (m.t > 7) mnPickWild(m);
        break;
      }
      case "come": {
        goal = manateeDock;
        Object.assign(want, { speed: Math.min(3,1+Math.hypot(p.x-goal.x,p.z-goal.z)*.22), amp: .5, freq: 1.8, depth: .45 });
        if (Math.hypot(goal.x - p.x, goal.z - p.z) < 1.5) { mnSet("wait"); m.peek = 1.5; }
        break;
      }
      case "wait": {
        // ลอยรอปลายท่าเรือ หันมามองผู้เล่น · โผล่จมูกขึ้นมาดมอากาศเป็นพัก ๆ
        const look = player ? mnWrap(Math.atan2(player.x - p.x, player.z - p.z) - mom.yaw) : 0;
        m.peek -= dt;
        const peeking = m.peek < 0 && m.peek > -2.4;
        if (m.peek < -2.4) m.peek = mnRand(4.5, 8);
        if (peeking && !m.sniffed) { m.sniffed = 1; mnFx("blow", snout, wy, .35); }
        if (!peeking) m.sniffed = 0;
        Object.assign(want, { speed: 0, amp: .06, freq: .8, depth: peeking ? .10 : .20, hy: Math.max(-.6, Math.min(.6, look)), hp: peeking ? .55 : .42, pitch: peeking ? -.46 : -.36, tuck: .6 });
        if (Math.abs(look) > .6) mom.yaw += Math.sign(look) * dt * .5;
        if (!atPier || m.t > 70) { mnPickWild(m); }
        break;
      }
      case "feed": {
        goal = m.grass.position;
        m.grass.position.y = sea(goal.x, goal.z) + .04;
        Object.assign(want, { speed: .7, amp: .35, freq: 1.4, depth: .3 });
        if (mnReach(mom, goal)) mnSet("eat");
        break;
      }
      case "eat": {
        // ครีบหน้าทั้งสองกอดหญ้าเข้าปาก เคี้ยวหงึก ๆ
        Object.assign(want, { speed: 0, amp: .06, freq: .8, depth: .26, hug: 1, munch: 1, hp: .12, pitch: -.12, tuck: 0 });
        m.grass.position.copy(snout); m.grass.position.y -= .1;
        m.grass.scale.setScalar(.6 * Math.max(.05, 1 - m.t / 3.2));
        if (m.t % .9 < dt) mnFx("bubbles", snout, wy, .4);
        if (m.t > 3.2) { m.grass.visible = false; mnBond(1, "น้องกินหญ้าหมดแล้ว 🌿 ความคุ้นเคย +1"); Ai?.("manateefeed"); mnSet("happy"); }
        break;
      }
      case "happy": {
        Object.assign(want, { speed: .2, amp: .25, freq: 1.2, depth: .4, roll: .5 * Math.sin(m.t * 3) * (1 - m.t / 2.4) });
        if (m.t > 2.4) mnSet("wait");
        break;
      }
      case "toss": {
        const k = Math.min(1, m.t / .9);
        m.ball.position.lerpVectors(m.ballFrom, m.ballTo, k); m.ball.position.y = mnLerp(1.2, sea(m.ball.position.x, m.ball.position.z) + .12, k) + 1.4 * Math.sin(Math.PI * k);
        Object.assign(want, { speed: 0, amp: .1, freq: 1, depth: .3, hy: .4 });
        if (k >= 1) { mnFx("splash", m.ball.position, sea(m.ball.position.x, m.ball.position.z), .6); mnSet("chase"); }
        break;
      }
      case "chase": {
        goal = m.ball.position;
        m.ball.position.y = sea(goal.x, goal.z) + .12 + .03 * Math.sin(m.phase * 2);
        Object.assign(want, { speed: 1.25, amp: .6, freq: 2.0, depth: .35 });
        if (mnReach(mom, goal)) mnSet("push");
        if (m.t > 25) { m.ball.visible = false; m.streak = 0; mnSet("wait"); }
        break;
      }
      case "push": {
        // ดันบอลด้วยจมูกกลับไปที่สะพาน
        goal = manateeDock;
        m.ball.position.copy(snout).addScaledVector(fwd, .18); m.ball.position.y = sea(m.ball.position.x, m.ball.position.z) + .12;
        Object.assign(want, { speed: .8, amp: .45, freq: 1.7, depth: .3, hp: .2 });
        if (m.t % .7 < dt) mnFx("ripple", m.ball.position, m.ball.position.y, .5);
        if (Math.hypot(goal.x - p.x, goal.z - p.z) < 1.6) { mnSet("flip"); m.ballFrom = m.ball.position.clone(); }
        break;
      }
      case "flip": {
        // ดีดบอลขึ้นสะพาน
        const k = Math.min(1, m.t / .8);
        Object.assign(want, { speed: 0, amp: .1, freq: 1, depth: .2, hp: .55 * Math.sin(Math.PI * Math.min(1, m.t / .5)), pitch: -.3 });
        if (player) { m.ball.position.lerpVectors(m.ballFrom, mnTmp.set(player.x - .4, player.y + .3, player.z), k); m.ball.position.y += 1.3 * Math.sin(Math.PI * k); }
        const deckY=pierFloor(m.ball.position.x,m.ball.position.z);if(deckY!==null)m.ball.position.y=Math.max(deckY+.15,m.ball.position.y);
        if (m.t < dt * 1.5) mnFx("splash", m.ballFrom, wy, .5);
        if (k >= 1) {
          m.ball.visible = false; m.streak++;
          let msg = `⚽ น้องดันบอลกลับมาให้! คอมโบ ${m.streak}`;
          if (m.streak % 3 === 0) { z.money = (z.money ?? 0) + 15; _t(z); Ei?.(); ke?.("coin"); msg += " · +15 เหรียญ"; }
          if (m.streak % 5 === 0) { mnBond(1, msg + " · ความคุ้นเคย +1"); } else De(msg, 2000);
          mnSet("wait");
        }
        break;
      }
      case "wave": {
        // พลิกตะแคง ยกครีบพ้นน้ำโบกทักทาย
        const k = Math.min(1, m.t / .8, (4.6 - m.t) / .8);
        Object.assign(want, { speed: 0, amp: .05, freq: .8, depth: .18, roll: 1.15 * k, wave: k, tuck: 0, hy: .3 });
        if (m.t > 1 && m.t < 1.1) ccsSnapSoon?.("🦭 พะยูน โบกครีบทักทาย", .3, "manatee-wave");
        if (m.t % 1.2 < dt && k > .5) mnFx("ripple", mnTmp.set(p.x + Math.cos(mom.yaw) * .6, 0, p.z - Math.sin(mom.yaw) * .6), wy, .5);
        if (m.t > 4.6) mnSet("wait");
        break;
      }
      case "belly": {
        // หงายท้องลอยโชว์ ครีบพาดอก
        const k = Math.min(1, m.t / 1.2, (6 - m.t) / 1.2);
        Object.assign(want, { speed: .08, amp: .1, freq: .9, depth: .12, roll: Math.PI * k, hug: .8 * k, tuck: 0, hp: .1 });
        if (m.t > 1.5 && m.t < 1.6) ccsSnapSoon?.("🦭 พะยูน หงายท้องโชว์", .3, "manatee-belly");
        if (m.t > 6) mnSet("wait");
        break;
      }
      case "bubble": {
        // ดำลงเล็กน้อยแล้วพ่นฟองเป็นวงแหวนลอยขึ้นผิวน้ำ
        Object.assign(want, { speed: 0, amp: .08, freq: .9, depth: m.t < 3.8 ? .95 : .3, pitch: m.t < 3.8 ? -.15 : -.1, hp: .3 });
        if ((m.t > 1.6 && !m.r1) || (m.t > 2.4 && !m.r2) || (m.t > 3.2 && !m.r3)) {
          m.r1 = m.r1 || m.t > 1.6; m.r2 = m.r2 || m.t > 2.4; m.r3 = m.r3 || m.t > 3.2;
          mnFx("ring", mnTmp.copy(snout).setY(snout.y + .1), wy);
        }
        if (m.t > 4.6 && !m.r4) { m.r4 = 1; mnFx("ripple", snout, wy, 1.2); ccsSnapSoon?.("🦭 พะยูน พ่นฟองวงแหวน", .2, "manatee-bubble"); }
        if (m.t > 6) { m.r1 = m.r2 = m.r3 = m.r4 = 0; mnSet("wait"); }
        break;
      }
    }

    manateeDrive(mom, want, goal, dt, wy, floor, m.st === "wait" || m.st === "eat");
    // หญ้าที่ถูกกินค่อย ๆ งอกกลับ
    if (m.t % .5 < dt) {
      let dirty = false;
      m.tufts.forEach((t, i) => {
        const before = t.eaten; if (i !== m.tuft || m.st !== "graze") t.eaten = Math.max(0, t.eaten - .5 * .01);
        if (before !== t.eaten || (i === m.tuft && m.st === "graze")) {
          m.transform.position.set(t.x, Lc(t.z) - .02, t.z); m.transform.rotation.set(0, t.ry, 0); m.transform.scale.set(t.s, t.s * (1 - .7 * t.eaten), t.s);
          m.transform.updateMatrix(); m.meadow.setMatrixAt(i, m.transform.matrix); dirty = true;
        }
      });
      if (dirty) m.meadow.instanceMatrix.needsUpdate = true;
    }
    if (m.calf) manateeCalfTick(m, dt);
    mnSiltTick(dt);
  }

  // ---------- ขับเคลื่อนตัว + ส่งค่าให้กระดูก ----------
  function manateeDrive(a, want, goal, dt, wy, floor, hold) {
    const p = a.root.position, s = a.pose, k = 1 - Math.exp(-dt * 2.2);
    let delta = 0;
    if (a.escT > 0) { a.escT -= dt; goal = a.escGoal; want.speed = Math.max(want.speed, .55); }
    if (goal) {
      delta = mnWrap(Math.atan2(goal.x - p.x, goal.z - p.z) - a.yaw);
      const dist = Math.hypot(goal.x - p.x, goal.z - p.z);
      want.speed *= Math.max(.15, Math.cos(delta) * .5 + .5) * Math.min(1, dist * .6 + .2);
            // ของอยู่ด้านหลังและใกล้ตัว: หมุนตัวกลับโดยใช้ครีบ แทนการว่ายวนเป็นวงกว้าง
      const pivot = Math.abs(delta) > 1 && dist < 4 ? .55 : 0;
      const rate = (.35 + pivot + .55 * Math.min(1, a.speed)) * Math.sign(delta) * Math.min(1, Math.abs(delta) * 1.6);
      a.turn = mnLerp(a.turn, rate, k);
    } else a.turn = mnLerp(a.turn, 0, k);
    a.yaw += a.turn * dt;
    // ความเร็วตามแรงตีหาง: เร่งตอนหางตีลง ไหลต่อด้วยแรงเฉื่อย
    const thrust = .75 + .45 * Math.max(0, Math.sin(s.phase));
    a.speed = mnLerp(a.speed, want.speed * (want.amp > .2 ? thrust : 1), 1 - Math.exp(-dt * (want.speed > a.speed ? 1.4 : .6)));
    p.x += Math.sin(a.yaw) * a.speed * dt; p.z += Math.cos(a.yaw) * a.speed * dt;
    p.x = Math.max(-38, Math.min(p.z < Rt+24 ? -3.8 : -.55, p.x));
    p.z = Math.max(Rt + 23.5, p.z);   // v336: ไม่ว่ายเข้าน้ำตื้นเลยปลายสะพาน
    const targetY = Math.min(wy - .12, Math.max(floor + (a === manatee.mom ? .62 : .36), wy - want.depth));
    a.vy = mnLerp(a.vy, (targetY - p.y) * 1.2, 1 - Math.exp(-dt * 1.8));
    p.y += a.vy * dt;
    // เงย/ก้มตามทิศที่ว่ายขึ้นลง + ท่าของแต่ละพฤติกรรม · เอียงตัวตอนเลี้ยว
    const climb = Math.atan2(-a.vy, Math.max(.5, a.speed)) * .55;
    a.pitch = mnLerp(a.pitch, Math.max(-.5, Math.min(.5, climb + want.pitch)), 1 - Math.exp(-dt * 2.5));
    const bank = -a.turn * .55;
    a.roll = mnLerp(a.roll, want.roll + bank, 1 - Math.exp(-dt * (Math.abs(want.roll) > 2 ? 4 : 2.6)));
    { const pushedM = pierClear(p, a === manatee.mom ? 1.65 : .94);
      if (a === manatee.mom && typeof ccsSeaUnstick == "function") { const esc = ccsSeaUnstick(a, p, pushedM, dt, goal); esc && (a.escGoal = new H(Math.min(esc.x, -8), 0, esc.z), (a.escT = 6)); } }   // v334: แม่ติดสะพาน → ว่ายออกไปน้ำโล่งก่อน
    a.root.rotation.set(a.pitch, a.yaw, a.roll, "YXZ");
    // ค่าท่าทางค่อย ๆ เปลี่ยน ไม่กระตุก
    for (const key of ["amp", "straight", "walk", "hug", "wave", "tuck", "hp", "hy", "munch", "arch"]) s[key] = mnLerp(s[key], want[key], key === "amp" ? 1 - Math.exp(-dt * 1.6) : k);
    s.bend = mnLerp(s.bend, Math.max(-.45, Math.min(.45, a.turn * .8)), k);
    a.freq = mnLerp(a.freq ?? 1, want.freq * (a.freqMul ?? 1), k);
    s.phase += dt * a.freq * 2.2;
    s.walkPh += dt * 2.4 * (s.walk > .1 ? 1 : 0);
    s.chew += dt * 9; s.wavePh += dt * 7;
    manateePose(a.rig, s); a.root.userData.dg?.tick(dt, a === manatee.mom && ["happy", "eat", "belly", "wave"].includes(manatee.st) ? 1 : 0);
  }

  // ลูกพะยูน: ว่ายเคียงข้างแม่ · ตอนแม่พัก/กิน ลูกเข้าไปดูดนมใต้ครีบแม่ · หายใจบ่อยกว่า
  function manateeCalfTick(m, dt) {
    const c = m.calf, mom = m.mom, mp = mom.root.position, p = c.root.position;
    c.freqMul = 1.6;
    const right = mnV.set(-Math.cos(mom.yaw), 0, Math.sin(mom.yaw));
    const back = mnV2.set(Math.sin(mom.yaw), 0, Math.cos(mom.yaw));
    const calm = ["rest", "wait", "eat", "graze"].includes(m.st);
    c.nurse = mnLerp(c.nurse, calm ? 1 : 0, 1 - Math.exp(-dt * .5));
    const side = mnLerp(1.35, .55, c.nurse), aft = mnLerp(-.5, .35, c.nurse);
    const goal = new H(mp.x + right.x * side + back.x * aft, 0, mp.z + right.z * side + back.z * aft);
    const wy = ccsSeaH(p.x, p.z), floor = Lc(p.z);
    const momDepth = wy - mp.y;
    const want = { speed: Math.min(1.7, Math.hypot(goal.x - p.x, goal.z - p.z) * 1.3), depth: momDepth + mnLerp(-.15, .2, c.nurse), amp: .5, freq: 1.4, straight: .85, walk: 0, hug: 0, wave: 0, tuck: .8, hp: c.nurse * .35, hy: 0, munch: 0, arch: 0, roll: mom.roll * .6, pitch: mom.pitch * .7 - .25 * c.nurse };
    if (want.speed < .15) { want.amp = .12; c.yaw += mnWrap(mom.yaw - c.yaw) * dt * .8; }
    manateeDrive(c, want, want.speed > .15 ? goal : null, dt, wy, floor, false);
  }
