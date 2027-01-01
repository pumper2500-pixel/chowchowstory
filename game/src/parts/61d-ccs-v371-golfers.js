  // ===== v371: ชาวเมืองมาตีมินิกอล์ฟจริง — เดินเข้าหลุม เล็ง พัตต์ ลูกกลิ้งด้วยฟิสิกส์เดียวกับของน้อง ดีใจ/เสียดาย ปรบมือให้กัน แล้วเดินไปหลุมต่อไป =====
  const GFK = { G: [], t: 0 }, GFK_C = [0xff6f8f, 0x4ec3ff, 0xffd23f, 0x8a6bff];
  const GFK_SAY = { in: ["ลงแล้ว! เย้!", "สวยมาก!", "วันนี้มือขึ้น"], miss: ["โอ๊ย อีกนิดเดียว", "แรงไปหน่อย", "ขอแก้มือ"], clap: ["เก่งมาก!", "สุดยอด!"] };
  // Putter face points down the shot line (local +X). Head centre is 682 mm below grip.
  function gfkClub(c){
    const g=new J(),k=skKit(g);
    k.cyl(.009,.66,"steel",0,-.33,0,{n:10});
    k.cyl(.017,.22,"rubber",0,-.06,0,{n:12});
    k.box(.06,.086,.194,new X({color:c,roughness:.34}),0,-.682,0,{b:.009});
    k.box(.004,.076,.176,"steel",.032,-.682,0,{b:.001});
    k.box(.053,.003,.009,"whtP",0,-.638,0);
    k.done();g.traverse(o=>{o.userData.noMerge=o.userData.noOcc=true});K.add(g);return g;
  }
  function gfkBall400(c){
    // Independent of the player ball's visibility, material and transforms.
    const ball=new R(GLF.ball.geometry,new X({color:0xfffdf4,roughness:.42}));
    const band=new R(new we(GLF.r*1.005,28,5,0,Math.PI*2,Math.PI*.43,Math.PI*.14),new X({color:c,roughness:.42}));
    ball.add(band);
    for(const sign of [-1,1]){
      const spot=new R(new we(.037,12,8),band.material);
      spot.position.y=sign*(GLF.r-.003);spot.scale.y=.18;ball.add(spot);
    }
    ball.castShadow=true;ball.visible=false;
    ball.traverse(o=>{o.userData.noMerge=o.userData.noOcc=o.userData.noCull=true});
    K.add(ball);return ball;
  }
  function gfkPutt400(S,h,P,offset,dt,t){
    const sx=Math.sin(S.an),sz=Math.cos(S.an),a=S.origin;
    const theta=Math.atan2(offset,.70);
    const x=a.x+sx*(offset-GLF.r-.034),z1=a.z+sz*(offset-GLF.r-.034);
    const head=new H(h.ox+x,.07+glfH(h.d,x,z1)+GLF.r+.70*(1-Math.cos(theta)),h.oz+z1);
    const club=P.club;
    club.rotation.set(-.34,S.ay,theta,"YZX");
    const shaft=new H(0,1,0).applyQuaternion(club.quaternion);
    club.position.copy(head).addScaledVector(shaft,.682);
    const face=new H(.034,-.682,0).applyQuaternion(club.quaternion).add(club.position);
    gfkPose(P,dt,t,{grip:shaft,hx:.41,ln:.24,hd:42});
    // Signed separation of the leading face and the back of the ball.
    return (face.x-h.ox-a.x)*sx+(face.z-h.oz-a.z)*sz+GLF.r;
  }
  function gfkStroke400(S,h,A,dt,t,near){
    const amp=.105+.052*S.v,follow=amp*.78;
    const back=-.025-(amp-.025)*wkE(0,.63,S.q);
    const phase=wkE(.68,.68+2.6*(amp+follow)/S.v,S.q);
    let dx=back+(amp+follow)*phase;
    if(!S.done)dx=Math.min(0,dx); // sample the instant of contact even on slow frames
    const gap=gfkPutt400(S,h,A,dx,dt,t);
    if(!S.done&&S.prevGap<0&&gap>=-1e-6&&phase>0){
      S.done=true;A.n++;S.rt=0;A.last=[A.b.x,A.b.z];
      A.b.vx=Math.sin(S.an)*S.v;A.b.vz=Math.cos(S.an)*S.v;
      if(near)ccsSfx("golf_hit",{v:.30,r:1.02});
    }else if(S.done)gfkRoll(S,h,A,dt,t);
    S.prevGap=gap;
    if(S.done&&phase===1&&S.q>1.43){S.st="roll";S.q=0}
    else if(!S.done&&S.q>2.4){S.st="aim";S.q=0}
  }
  function gfkInit() {
    [[0, 0], [4, 2]].forEach(([hole, c]) => { const S = { hole, cur: 0, st: "tee", q: 0, P: [] }; for (let i = 0; i < 2; i++) { const rig = bfkRig(), ball = gfkBall400(GFK_C[c+i]); const h = GLF.holes[hole], p = new H(h.ox + (i ? 1.9 : -.2), .05, h.oz - 1.6); S.P.push({ rig, i, club: gfkClub(GFK_C[c + i]), ball, pos: p, yaw: 0, wp: [], b: { x: 0, z: 0, vx: 0, vz: 0 }, n: 0, C: null }); } GFK.G.push(S); });
  }
  function gfkPow(h, b, an, D) { let v = .7; for (let q = 0; q < 34; q++, v += .22) { let x = 0, w = v; for (let i = 0; i < 400 && w > .07; i++) { w -= (1.05 + .22 * w) * .02; x += Math.max(0, w) * .02; } if (x > D) break; } return v; }
  function gfkRest(P) { const K1 = P.rig.ccsHK; if (K1) for (const s in K1.side) { const S = K1.side[s]; S.f.position.copy(S.pf); S.h.position.copy(S.ph); S.h.quaternion.copy(S.qh); } }
  function gfkWalk(P, dt, v = 1.55) {   // เดินตามจุด · คืน true เมื่อถึง
    const w = P.wp[0]; if (!w) return !0; const dx = w[0] - P.pos.x, dz = w[1] - P.pos.z, l = Math.hypot(dx, dz); if (l < .10) { P.wp.shift(); return !P.wp.length; } const s = Math.min(l, v * dt); P.pos.x += dx / l * s; P.pos.z += dz / l * s; P.yaw += ccsWrapA(Math.atan2(dx, dz) - P.yaw) * Math.min(1, dt * 8); P.pos.y+=(.05-P.pos.y)*Math.min(1,dt*6);if (!P.wk) { P.wk = 1; gfkRest(P); if (P.C) for (const n in P.C.K) P.C.B[n].quaternion.copy(P.C.K[n]); } P.rig.root.position.set(P.pos.x, P.pos.y, P.pos.z); Qi(P.rig, dt, v, P.yaw);
    const B = ccsBandFind(P.rig), hp = B.RightHandProp ?? B.RightHand; P.rig.root.updateMatrixWorld(!0); const a = hp.getWorldPosition(CLK.T); P.club.position.copy(a); P.club.rotation.set(-1.15, P.yaw, 0, "YXZ"); return !1;
  }
  let CCS_DN = null; const gfkG = new J();
  function gfkPose(P, dt, t, o) {   // ยืนอยู่กับที่: มือสองข้างกำด้ามพัตเตอร์
    if (P.wk || !P.C) { P.C ??= wkInit(P.rig, gfkG); P.wk = 0; P.nw = 1; } const C = P.C, y = P.yaw, c = Math.cos(y), s = Math.sin(y), L = (x, h, z1) => new H(P.pos.x + x * c + z1 * s, P.pos.y + h, P.pos.z - x * s + z1 * c), V = (x, h, z1) => new H(x * c + z1 * s, h, -x * s + z1 * c); C.g = gfkG; C.y = P.pos.y; if (P.nw) { P.nw = 0; C.bx = P.pos.x; C.bz = P.pos.z; C.yw = y; C.R.copy(L(-.1, .72, .26)); C.L.copy(L(.1, .74, .26)); C.ln = 0; }
    let R1, L1, aR = null, aL = null, nR = null, nL = null, gR = 1, gL = 1; if(o.grip){R1=P.club.position.clone().addScaledVector(o.grip,-.127);L1=P.club.position.clone().addScaledVector(o.grip,-.045);aR=aL=o.grip;}else if (o.clap != null) { const u = Math.abs(Math.sin(o.clap * 9)) * .10; R1 = L(-.03 - u, .98, .30); L1 = L(.03 + u, .98, .30); nR = V(1, 0, 0); nL = V(-1, 0, 0); gR = gL = 0; } else if (o.joy != null) { const u = .05 * Math.sin(o.joy * 12); R1 = L(-.26, 1.46 + u, .10); L1 = L(.26, 1.46 - u, .10); aR = V(0, 1, 0); nL = V(0, 0, 1); gL = .1; } else { const sw = o.sw ?? 0, hx = sw * .16, dir = V(sw * .60 - .02, -1, .26).normalize(); L1 = L(hx + .015, .665, .28); R1 = L(hx - .010, .585, .30); aR = aL = dir.clone().negate(); }
    wkPose(C, P.rig, dt, t, { R: R1, L: L1, aR, aL, nR, nL, gR, gL, look: [o.look ?? 0, o.hx ?? .30], ln: o.ln ?? .20, bx: P.pos.x, bz: P.pos.z, yaw: y, hd: o.hd ?? 16, max: 0, st: 1.3 }); P.rig.face?.update?.(dt);
    if(o.grip)return;
    if (o.clap != null) { P.club.position.copy(L(-.30, .76, .12)); P.club.rotation.set(-.12, y, .10, "YXZ"); } else if (o.joy != null) { P.club.position.copy(C.pR); P.club.rotation.set(2.4, y, 0, "YXZ"); } else { const g = C.pL.clone().lerp(C.pR, .3), d = V((o.sw ?? 0) * .60 - .02, -1, .26).normalize(); P.club.quaternion.setFromUnitVectors(CCS_DN ??= new H(0, -1, 0), d); P.club.rotateY(y); P.club.position.copy(g).addScaledVector(d, -.05); }
  }
  function gfkTick(t, dt) {
    const d = Le[0]; if (!d || !GLF.g || Se || !mr()){for(const s of GFK.G)for(const p of s.P)p.club.visible=p.ball.visible=p.rig.root.visible=false;return;} const q0 = Math.hypot(d.pos.x - 103, d.pos.z - 34), h0 = j.time % 1 * 24, open = h0 > 7.5 && h0 < 20.5 && (co?.cur?.r ?? 0) < .25; if (q0 > 58 || !open) { if (GFK.on) { GFK.on = 0; for (const S of GFK.G) for (const P of S.P) P.rig.root.visible = P.club.visible = P.ball.visible = !1; } return; } if (!GFK.G.length) gfkInit(); GFK.on = 1; dt = Math.min(dt, .05);
    for (const S of GFK.G) {
      const h = GLF.holes[S.hole], D = h.d, hide = GLF.A && GLF.A.i === S.hole; for (const P of S.P) { P.rig.root.visible = P.club.visible = !hide; P.ball.visible=!hide && P===S.P[S.cur] && S.st!=="next" && S.st!=="tee" && (P.dp??0)<.30; } if (hide) continue; S.q += dt; const A = S.P[S.cur], B = S.P[1 - S.cur], W = (x, z1) => [h.ox + x, h.oz + z1], gy = (x, z1) => .07 + glfH(D, x, z1), xs = D.poly.map((p) => p[0]), x1 = Math.max(...xs), near = Math.hypot(d.pos.x - A.pos.x, d.pos.z - A.pos.z) < 7, say = (P, k) => near && Math.random() < .7 && !js.classList.contains("on") && Ln(P.pos.clone().setY(1.85), GFK_SAY[k][Math.random() * GFK_SAY[k].length | 0]);
      // คนรอ: ยืนข้างแนวหลุมใกล้ลูก หันมองลูก
      if (S.st !== "next") { if (B.wp.length) gfkWalk(B, dt); else { const ty = Math.atan2(h.ox + A.b.x - B.pos.x, h.oz + A.b.z - B.pos.z); B.yaw += ccsWrapA(ty - B.yaw) * Math.min(1, dt * 3); gfkPose(B, dt, t, S.clap > 0 ? { clap: t, hx: .02, ln: .03 } : { hx: .16, ln: .06, sw: -.12 }); } S.clap = Math.max(0, (S.clap ?? 0) - dt); }
      const addr = () => { const an = S.an, sx = Math.sin(an), sz = Math.cos(an), fx = -sz, fz = sx; return [A.b.x - fx * .50 - sx * .05, A.b.z - fz * .50 - sz * .05, Math.atan2(fx, fz)]; };
      if (S.st === "tee") { A.b = { x: (Math.random() - .5) * .3, z: 0, vx: 0, vz: 0 }; A.n = 0; A.dp=0;S.res=null;A.ball.rotation.set(0,0,0); A.ball.visible = !0; if (!B.dn) B.wp = [W(x1 + .75, 2.2)]; S.st = "aim"; }
      if (S.st === "aim") {
        const remain=Math.hypot(D.cup[0]-A.b.x,D.cup[1]-A.b.z);
        S.an=glfFace({h,b:A.b})+(Math.random()-.5)*(remain<2?.036:.094); const p = addr(); S.origin={x:A.b.x,z:A.b.z}; S.ay = p[2]; A.wp = [W(p[0], p[1])]; S.st = "walk"; S.q = 0; }
      else if (S.st === "walk") { if (gfkWalk(A, dt)) { S.st = "set"; S.q = 0;A.pos.y=.07+glfH(D,A.b.x,A.b.z); } }
      else if (S.st === "set") { A.yaw += ccsWrapA(S.ay - A.yaw) * Math.min(1, dt * 6); if(S.q<.55)gfkPose(A,dt,t,{sw:-.1,hx:.25});
        else S.prevGap=gfkPutt400(S,h,A,-.025-.035*Math.pow(Math.sin((S.q-.55)*Math.PI/1.35),2),dt,t);
        if(S.q>1.9){S.st="hit";S.q=0; const T = D.cup; let L = Math.hypot(T[0] - A.b.x, T[1] - A.b.z); const f = glfFace({ h, b: A.b }), tx = A.b.x + Math.sin(f) * L; if (Math.abs(ccsWrapA(Math.atan2(T[0] - A.b.x, T[1] - A.b.z) - f)) > .15) L = Math.min(L, 5.9); void tx; S.v = gfkPow(h,A.b,S.an,L+(L<2?.084:.24))*(L<2?.985+Math.random()*.03:.94+Math.random()*.12); S.done = 0; } }
      else if(S.st==="hit")gfkStroke400(S,h,A,dt,t,near);
      else if (S.st === "roll") { gfkRoll(S, h, A, dt, t); const lk = ccsWrapA(Math.atan2(h.ox + A.b.x - A.pos.x, h.oz + A.b.z - A.pos.z) - A.yaw); gfkPose(A, dt, t, S.res === "cup" ? { joy: S.q, hx: -.05, ln: 0 } : { sw: .28, look: Math.max(-1, Math.min(1, lk)), hx: .12, ln: .08 }); if (S.res && S.q > S.rq + 1.6) { const inn = S.res === "cup" || A.n >= 6; S.res = null; if (!inn) S.st = "aim"; else { A.ball.visible = !1; A.dn = 1; A.wp = [W(x1 + .8, Math.min(D.cup[1], 7.6))]; if (!B.dn) { S.cur = 1 - S.cur; S.st = "tee"; } else { S.P.forEach((P) => (P.dn = 0)); S.st = "next"; const nx = (S.hole + 1) % 9, H2 = GLF.holes[nx], pz = [27.3, 40.3, 53.2][S.hole / 3 | 0], sx = (S.hole % 3) < 2 ? [109.5, 96.5][S.hole % 3] : 96.5, tz = H2.oz - 1.7; S.P.forEach((P, i) => { const o = i * .9 - .4; P.wp = nx === 0 ? [[P.pos.x, pz + o * .4], [122.5 + o * .4, pz + o * .4], [122.5 + o * .4, tz], [H2.ox + o, tz]] : S.hole % 3 === 2 ? [[P.pos.x, pz + o * .4], [H2.ox + o, pz + o * .4], [H2.ox + o, tz]] : [[P.pos.x, pz + o * .4], [sx + o * .4, pz + o * .4], [sx + o * .4, tz], [H2.ox + o, tz]]; }); S.hole = nx; S.cur = 0; } } } }
      else if (S.st === "next") { let ok = !0; for (const P of S.P) if (P.wp.length) { gfkWalk(P, dt); ok = !1; } else gfkPose(P, dt, t, { sw: -.1, hx: .1, ln: .05 }); if (ok) S.st = "tee"; }
      for (const P of S.P) if (P.ball.visible) P.ball.position.set(h.ox + P.b.x, gy(P.b.x, P.b.z) + GLF.r * .999 - (P.dp ?? 0), h.oz + P.b.z); void say; S.say = say;
    }
  }
  function gfkRoll(S, h, A, dt, t) {
    if (S.res) { if (S.res === "cup") { A.dp = Math.min(.32, (A.dp ?? 0) + dt * .9); const D = h.d; A.b.x += (D.cup[0] - A.b.x) * Math.min(1, dt * 12); A.b.z += (D.cup[1] - A.b.z) * Math.min(1, dt * 12); if (A.dp > .3) A.ball.visible = !1; } return; } A.dp = 0; S.rt += dt; let e = ""; const bt=GLF.bt;GLF.bt=1e9;try{for(let q=0;q<6&&!e;q++)e=glfStep(h,A.b,dt/6,t)}finally{GLF.bt=bt} A.ball.rotation.x += A.b.vz * dt / GLF.r; A.ball.rotation.z -= A.b.vx * dt / GLF.r; if (S.rt > 13 && !e) e = "stop"; if (e === "water") { [A.b.x, A.b.z] = A.last; A.b.vx = A.b.vz = 0; e = "stop"; } if (e) { S.res = e; S.rq = S.st === "roll" ? S.q : 0; const d = Le[0], near = Math.hypot(d.pos.x - A.pos.x, d.pos.z - A.pos.z) < 9; if (e === "cup") { S.clap = 2.4; if (near) { ccsSfx("golf_cup", { v: .55 }); S.say?.(A, "in"); } if (h.bell) h.ring = 1; } else { A.b.vx = A.b.vz = 0; if (near) S.say?.(A, "miss"); } }
  }
