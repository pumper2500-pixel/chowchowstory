  // ===== v353: 🌊 อ่าวคลื่นใหญ่ (ทะเลเปิด) — คลื่นยักษ์ก่อตัว ม้วน และแตกเป็นลูก ๆ น้องขี่ได้อิสระทุกทิศ พุ่งยอดคลื่นขึ้นไปเล่นท่ากลางอากาศ =====
  //   แกนโลก: คลื่นวิ่งไป +z (เข้าฝั่ง) · ทะเลเปิดอยู่ -z · ฉากวาดโดยยึดตัวน้องเป็นจุดกำเนิด (เลขไม่ใหญ่จนสั่น)
  //   รูปตัดคลื่นเก็บในตารางเดียว ใช้ทั้งการ์ดจอ (วาด) และเครื่อง (วางตัวน้อง) เท้ากับผิวน้ำจึงตรงกันเสมอ
  //   s = ระยะตามสันคลื่นที่นำหน้า "หัวม้วน" (ติดลบ = แตกเป็นฟองไปแล้ว) · คลื่นหนึ่งลูกเริ่มแตกที่ยอดแล้วม้วนออกสองข้าง
  const BAY_SUN = new H(.62, .42, -.66).normalize(), BAY_HILL = [480, 110, 2400, 437.5];
  const SEA = { L: 130, C: 12, N: 8, P: 430, NS: 384, SM: 900, V: 9.2, G: 13 };
  const SEA_AZ = [65, 57, 49, 41, 34, 28, 23, 18.5, 14.5, 11.2, 8.4, 6, 4.1, 2.6, 1.4, .6], SEA_DZ = [0, .10, .28, .55, .95, 1.5, 2.3, 3.4, 5, 7, 9.6, 13, 17, 22, 28, 35, 43, 52, 60, 65], SEA_NB = 18, SEA_NC = 26, SEA_ND = 38;
  const SEA_R = SEA_AZ.length + SEA_NB + SEA_NC + SEA_ND + SEA_DZ.length, SEA_RC = SEA_AZ.length, SEA_RL = SEA_RC + SEA_NB, SEA_RT = SEA_RL + SEA_NC + SEA_ND;
  function bayBez(p, t) { const u = 1 - t, a = u * u * u, b = 3 * u * u * t, c = 3 * u * t * t, d = t * t * t; return [a * p[0] + b * p[2] + c * p[4] + d * p[6], a * p[1] + b * p[3] + c * p[5] + d * p[7]]; }
  function seaKey(k) {   // → แถวจุด [z, y, บาง, ฟอง] จากหลังคลื่น → ยอด → ปาก → เพดาน → ผนัง → ร่องน้ำ → น้ำเรียบ
    const o = [], [zc, yc] = k.c, hi = Math.min(1, yc / 8);
    for (const d of SEA_AZ) o.push([zc - d * (65 + zc) / 65, yc * Math.exp(-Math.pow(d / k.w, 1.65)) * (1 - Math.pow(d / 65, 6)), hi * .5 * Math.exp(-d / 6), (k.f ?? 0) * Math.exp(-Math.pow(d / 26, 2))]);
    if (k.B) {
      for (let i = 0; i < SEA_NB; i++) { const t = i / (SEA_NB - 1), p = bayBez(k.B, t); o.push([p[0], p[1], hi * (.62 + .35 * t), Math.max(k.f ?? 0, .10 + .82 * Math.pow(t, 1.7) * (k.lip ?? 1))]); }
      for (let i = 0; i < SEA_NC; i++) { const t = i / (SEA_NC - 1), p = bayBez(k.C1, t); o.push([p[0], p[1], hi * (.97 - .17 * t), Math.max(k.f ?? 0, .95 * Math.pow(1 - t, 2.4) * (k.lip ?? 1))]); }
      for (let i = 1; i <= SEA_ND; i++) { const t = i / SEA_ND, p = bayBez(k.C2, t); o.push([p[0], p[1], hi * .8 * Math.pow(1 - t, 1.15), k.f ?? 0]); }
    } else {
      const seg = (a, b, n, s0) => { for (let i = s0; i < n + s0; i++) { const t = a + (b - a) * (s0 ? i / n : i / (n - 1)), p = bayBez(k.F, t); o.push([p[0], p[1], hi * .90 * Math.pow(1 - t, 1.4), Math.max(k.f ?? 0, (k.lip ?? 0) * Math.exp(-t * 16))]); } };
      seg(0, .10, SEA_NB, 0); seg(.10, .36, SEA_NC, 0); seg(.36, 1, SEA_ND, 1);
    }
    const zt = o[o.length - 1][0]; for (const d of SEA_DZ) o.push([zt + .04 + d * (65 - zt - .04) / 65, 0, 0, (k.f ?? 0) * Math.exp(-Math.pow(d / 17, 2))]); return o;
  }
  const seaHump = (zc, yc, zt, w, f, lip) => ({ c: [zc, yc], w, F: [zc, yc, zc + 1.5 + yc * .13, yc, zc + .30 * (zt - zc) + .4, 0, zt, 0], f, lip });
  var seaT = null;
  function seaTable() {
    if (seaT) return seaT;
    const q = (a, k) => a.map((v) => v * k), M = 1.92;
    const K = [
      [-900, seaHump(-14, .5, 14, 24, 0)], [-260, seaHump(-14, .9, 14, 22, .30)], [-120, seaHump(-11, 2.0, 12, 18, .80)], [-62, seaHump(-8, 3.6, 10.5, 14, 1)], [-34, seaHump(-6, 5.4, 8.6, 12, 1)],
      [-19, { c: q([-1.2, 3.55], M), w: 12, B: q([-1.2, 3.55, .7, 3.7, 2.5, 2.7, 2.55, -.12], M), C1: q([2.4, -.12, 2.3, 2.3, 1.1, 3.05, -.2, 2.95], M), C2: q([-.2, 2.95, -2.6, 2.75, -2.9, 0, 1.1, 0], M), f: .42 }],
      [4, { c: q([-1.3, 4.95], M), w: 14, B: q([-1.3, 4.95, 1.4, 5.15, 3.45, 3.7, 3.5, -.14], M), C1: q([3.36, -.14, 3.2, 3.3, 1.5, 4.55, -.3, 4.42], M), C2: q([-.3, 4.42, -4.2, 4.1, -4.3, 0, 1.1, 0], M) }],
      [15, { c: q([-2, 4.9], M), w: 15, B: q([-2, 4.9, -.1, 5.2, 1.7, 4.7, 2.35, 2.5], M), C1: q([2.27, 2.45, 1.5, 4.2, .5, 4.5, -.9, 4.3], M), C2: q([-.9, 4.3, -4.3, 3.9, -4.2, 0, 1.3, 0], M) }],
      [25, { c: q([-2.7, 4.75], M), w: 16, B: q([-2.7, 4.75, -1.8, 4.95, -.7, 4.85, -.2, 4.05], M), C1: q([-.28, 4, -.7, 4.4, -1.5, 4.3, -2.2, 3.75], M), C2: q([-2.2, 3.75, -3.9, 2.4, -3.6, 0, 1.6, 0], M), lip: .8 }],
      [40, seaHump(-7.6, 8.7, 5.4, 17, 0, .45)], [66, seaHump(-9, 8.2, 8, 19, 0, .16)], [110, seaHump(-11, 7.3, 11, 21, 0)], [180, seaHump(-13, 6.3, 14, 23, 0)], [400, seaHump(-14, 5.2, 16, 24, 0)], [900, seaHump(-14, 5, 16, 24, 0)],
    ].map(([s, k]) => ({ s, p: seaKey(k) }));
    const NS = SEA.NS, RR = SEA_R, D = new Float32Array(NS * RR * 2 * 4), sOf = (i) => Math.sinh((i / (NS - 1) * 2 - 1) * Math.asinh(SEA.SM / 8)) * 8;
    for (let i = 0; i < NS; i++) {
      const s = Math.max(-SEA.SM, Math.min(SEA.SM, sOf(i))); let k = 0; while (k < K.length - 2 && s > K[k + 1].s) k++; const a = K[k], b = K[k + 1], h = b.s - a.s, t = Math.max(0, Math.min(1, (s - a.s) / h)), t2 = t * t, t3 = t2 * t, h1 = 2 * t3 - 3 * t2 + 1, h2 = t3 - 2 * t2 + t, h3 = 3 * t2 - 2 * t3, h4 = t3 - t2, pr = K[k - 1], nx = K[k + 2];
      for (let r = 0; r < RR; r++) for (let c = 0; c < 4; c++) { const A = a.p[r][c], B = b.p[r][c], d = (B - A) / h, lim = (e) => (d * e <= 0 ? 0 : 2 * d * e / (d + e)), m0 = pr ? lim((A - pr.p[r][c]) / (a.s - pr.s)) : 0, m1 = nx ? lim((nx.p[r][c] - B) / (nx.s - b.s)) : 0; D[(r * NS + i) * 4 + c] = h1 * A + h2 * h * m0 + h3 * B + h4 * h * m1; }
      // พิกัดลายน้ำ (ความยาวตามผิว ยึดกับร่องน้ำด้านหน้า) · ด้านหลังคลื่นค่อย ๆ คืนเป็นระยะจริงให้ต่อกับคลื่นลูกถัดไป
      const Z = (r) => D[(r * NS + i) * 4], Y = (r) => D[(r * NS + i) * 4 + 1], Q = new Float32Array(RR); for (let r = SEA_RT - 1; r < RR; r++) Q[r] = Z(r); for (let r = SEA_RT - 2; r >= 0; r--) Q[r] = Q[r + 1] - Math.hypot(Z(r) - Z(r + 1), Y(r) - Y(r + 1)); const qc = Q[SEA_RC], q0 = Q[0]; for (let r = 0; r <= SEA_RC; r++) Q[r] = qc + (Q[r] - qc) * (-65 - qc) / (q0 - qc);
      const tube = Math.max(0, Math.min(1, (20 - s) / 9)) * Math.max(0, Math.min(1, (s + 36) / 12)); for (let r = 0; r < RR; r++) { const o = ((RR + r) * NS + i) * 4; D[o] = Q[r]; D[o + 1] = r >= SEA_RL && r < SEA_RT ? tube : r >= SEA_RT ? tube * Math.max(0, Math.min(1, (8 - Z(r)) / 4)) : 0; }
    }
    return seaT = { D, NS, RR };
  }
  const SEA_K = (SEA.NS - 1) / 2, SEA_AS = Math.asinh(SEA.SM / 8);
  function seaTab(s, r, c) { const T = seaT, u = Math.max(0, Math.min(T.NS - 1.0001, (Math.asinh(s / 8) / SEA_AS + 1) * SEA_K)), i = Math.floor(u), f = u - i, o = (r * T.NS + i) * 4 + c; return T.D[o] + (T.D[o + 4] - T.D[o]) * f; }
  const seaBend = (x) => 9 * Math.sin(x * .0061 + .7) + 4 * Math.sin(x * .0137), seaSm = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
  const seaChop = (x, z, t) => .20 * Math.sin(x * .11 - z * .17 + t * 1.25) + .13 * Math.sin(x * .23 + z * .13 + t * 1.8) + .16 * Math.sin(z * .071 + t * .9 + x * .02) + .06 * Math.sin(x * .47 - z * .39 + t * 2.6);
  // ----- ลูกคลื่น: W.w[i mod N] = { i, xp จุดเริ่มแตก, R ระยะที่ม้วนออกไปแล้ว, A ความสูง, sd สุ่ม } -----
  function seaSlot(W, i) { return W.w[((i % SEA.N) + SEA.N) % SEA.N]; }
  function seaS(w, x) { let d = x - w.xp; d -= SEA.P * Math.round(d / SEA.P); return Math.sqrt(d * d + 196) - 14 - w.R; }
  const seaAmp = (W, w, x, zc) => w.A * (.90 + .10 * Math.sin(x * .019 + w.sd * 1.7) + .05 * Math.sin(x * .047 + w.sd)) * seaSm(20, 130, W.D - (zc - W.pz));
  const seaZs = (z, a) => z * (1 + (a - 1) * (1 - seaSm(10, 58, Math.abs(z))));
  // จุดบนตาราง (แถว r เป็นทศนิยมได้) → out [z ในกรอบคลื่น, y]
  function seaRow(w, x, a, r, out) { const s = seaS(w, x), r0 = Math.floor(r), f = r - r0, z0 = seaTab(s, r0, 0), y0 = seaTab(s, r0, 1), r1 = Math.min(SEA_R - 1, r0 + 1); out[0] = seaZs(z0 + (seaTab(s, r1, 0) - z0) * f, a); out[1] = (y0 + (seaTab(s, r1, 1) - y0) * f) * a; return out; }
  const seaTmp = [[0, 0], [0, 0], [0, 0], [0, 0]];
  // ผิวน้ำใต้จุด (x,z): สูง y · แนวฉาก n · แถว r · s · อยู่ในอุโมงค์ไหม · back = หลังคลื่น
  function seaAt(W, x, z, o) {
    const l = z - seaBend(x), i = Math.round((W.ct - l) / SEA.L), zc = W.ct - i * SEA.L, w = seaSlot(W, i), zl = l - zc, s = seaS(w, x), a = seaAmp(W, w, x, zc), Z = (r) => seaZs(seaTab(s, r, 0), a);
    let r = SEA_R - 1, z1 = Z(r), hit = -1, z0; for (; r > SEA_RL; r--) { z0 = Z(r - 1); if (z0 > z1 + 1e-5 && r < SEA_RT) break; if (zl >= z0 && zl <= z1) { hit = r - 1 + (zl - z0) / Math.max(1e-6, z1 - z0); break; } z1 = z0; }
    o.wall = z1; o.back = 0;
    if (hit < 0) { if (zl > 60) hit = SEA_R - 1.001; else { o.back = 1; let p = 0; z0 = Z(0); for (; p < SEA_RL - 1; p++) { z1 = Z(p + 1); if (zl <= z1 || z1 < z0) { hit = p + Math.max(0, Math.min(1, (zl - z0) / Math.max(1e-6, z1 - z0))); break; } z0 = z1; } if (hit < 0) hit = SEA_RL - 1; } }
    const e = .45, A = seaRow(w, x, a, Math.max(0, hit - .5), seaTmp[0]), B = seaRow(w, x, a, Math.min(SEA_R - 1.001, hit + .5), seaTmp[1]), P = seaRow(w, x, a, hit, seaTmp[2]), y = P[1], a2 = seaAmp(W, w, x + e, zc), X2 = seaRow(w, x + e, a2, hit, seaTmp[3]);
    let tz = B[0] - A[0], ty = B[1] - A[1]; const xy = X2[1] - y, xz = X2[0] - P[0] + seaBend(x + e) - seaBend(x), cf = 1 - .78 * seaSm(1, 5, y), d = .4, c0 = seaChop(x, z, W.t); 
    // n = Trow × Tx  (Trow=(0,ty,tz) · Tx=(e,xy,xz))
    let nx = ty * xz - tz * xy, ny = tz * e, nz = -ty * e; const h = Math.hypot(nx, ny, nz) || 1; nx /= h; ny /= h; nz /= h; nx -= (seaChop(x + d, z, W.t) - c0) / d * cf; nz -= (seaChop(x, z + d, W.t) - c0) / d * cf; const h2 = Math.hypot(nx, ny, nz) || 1;
    o.y = y + c0 * cf; o.nx = nx / h2; o.ny = ny / h2; o.nz = nz / h2; o.r = hit; o.s = s; o.i = i; o.a = a; o.zl = zl; o.w = w; o.zc = zc; const R0 = Math.floor(hit); o.f = seaTab(s, R0, 3); o.q = seaTab(s, SEA_R + R0, 0); return o;
  }
  const seaCrest = (W, w, x, zc, out) => { const a = seaAmp(W, w, x, zc); seaRow(w, x, a, SEA_RC, out); out[0] += zc + seaBend(x); return out; };
  // ผู้กำกับคลื่น: ลูกใหม่เกิดไกลในทะเล พอเข้าใกล้น้องก็เริ่มแตก แล้วม้วนออกไปสองข้าง
  function seaWaves(A, dt) {
    const W = A.W; W.t += dt; W.ct += SEA.C * dt; const i0 = Math.round((W.ct - W.pz) / SEA.L);
    for (let i = i0 - 3; i <= i0 + 4; i++) {
      let w = seaSlot(W, i); if (!w || w.i !== i) { const big = ((i % 3) + 3) % 3 === 0; w = W.w[((i % SEA.N) + SEA.N) % SEA.N] = { i, sd: Math.random() * 6.28, A: big ? 1.06 + Math.random() * .12 : .84 + Math.random() * .16, R: -175, xp: W.px + (Math.random() - .5) * SEA.P, go: 0, v: SEA.V * (.92 + .2 * Math.random()) }; if (W.first) { w.R = -175; } }
      const dz = W.ct - i * SEA.L - W.pz, sh = W.D - dz; if (!w.go && dz > -310) { w.go = 1; w.xp = W.px + W.vx * 9 + (Math.random() < .5 ? -1 : 1) * (55 + Math.random() * 70); }
      if (dz > -150 && w.go) w.R += (w.R < -34 ? 15 : w.R < -22 ? 5.5 : w.v) * dt; if (sh < 170) w.R += 16 * dt; if (w.R > SEA.P / 2 - 30) w.A += (.30 - w.A) * (1 - Math.exp(-dt * .16)); w.R = Math.min(w.R, SEA.P);
    }
    const U = A.U; for (let k = 0; k < SEA.N; k++) { const w = W.w[k]; w && U.uWv.value[k].set(w.xp - W.px, w.R, w.A, W.ct - w.i * SEA.L - W.pz); w && (U.uSd.value[k] = w.sd); }
  }
  // ---------- เชดเดอร์ ----------
  const BAY_COMMON = `
    precision highp float;
    uniform float uT,uX,uSh; uniform vec3 uS; uniform sampler2D uW;
    const vec3 HAZE=vec3(.50,.70,.90);
    vec3 bayOut(vec3 c){c=c/(1.+c*.16);return pow(clamp(c,0.,1.),vec3(1./2.2));}
    float shoreZ(float x){return uSh+5.*sin(x*.0131)+3.*sin(x*.0367+1.7)+1.2*sin(x*.092+.4);}
  `, BAY_SAND_Y = `float sandY(float d){return d<0.?d*.05:d*.062+.0009*d*d;}`;
  // น้ำกระเซ็นจากบอร์ด: ตอนออกจากขอบเป็นแผ่นน้ำขาวแน่น แล้วแตกเป็นเม็ด ๆ ก่อนจางเป็นละออง (ไม่ใช่ควัน)
  const BAY_PT_W = BAY_COMMON + `varying float vA,vB,vT;void main(){vec2 c=gl_PointCoord-.5;float an=vB*6.283,s=sin(an),k=cos(an);vec2 g=vec2(c.x*k-c.y*s,c.x*s+c.y*k);float r=length(c)*2.,n=texture2D(uW,g*.42+vB*7.).b,m=texture2D(uW,g*1.7+vB*3.).b,b=texture2D(uW,g*3.4-vB*5.).b;
    float body=1.-r+(n-.42)*1.1,brk=mix(.10,.62,vT),d=body*.75+(m-.45)*.95+(b-.45)*.75;float bead=smoothstep(brk,brk+.20+.30*vT,d),mist=smoothstep(.0,.9,body)*(.10+.12*vT);float a=(bead*.95+mist)*smoothstep(1.,.72,r)*vA;if(a<.012)discard;float lit=clamp(.18+bead*.42*(.5+m)+(n-.40)*1.5-c.y*.75+(fract(vB*17.)-.5)*.35,0.,1.);gl_FragColor=vec4(bayOut(mix(vec3(.40,.66,.76),vec3(1.12,1.10,1.06),lit)),min(1.,a));}`;
  const BAY_PT_F = BAY_COMMON + `varying float vA;varying float vB;void main(){vec2 q=gl_PointCoord-.5;float r=length(q)*2.;float n=texture2D(uW,gl_PointCoord*.35+vB).b;float a=smoothstep(1.,.15,r+(n-.4)*.9)*vA;if(a<.01)discard;gl_FragColor=vec4(bayOut(mix(vec3(.74,.90,.95),vec3(1.1,1.08,1.04),n+.35)),a);}`;
  const SEA_GL = `
    uniform highp sampler2D uTab; uniform vec4 uWv[${SEA.N}]; uniform float uSd[${SEA.N}]; uniform float uZ;
    vec4 tab(float s,float r){float u=clamp((asinh(s/8.)/${SEA_AS.toFixed(6)}+1.)*${SEA_K.toFixed(1)},0.,${(SEA.NS - 1.0001).toFixed(4)});int i=int(u);return mix(texelFetch(uTab,ivec2(i,int(r)),0),texelFetch(uTab,ivec2(i+1,int(r)),0),fract(u));}
    float bend(float x){return 9.*sin(x*.0061+.7)+4.*sin(x*.0137);}
    float chop(float x,float z){return .20*sin(x*.11-z*.17+uT*1.25)+.13*sin(x*.23+z*.13+uT*1.8)+.16*sin(z*.071+uT*.9+x*.02)+.06*sin(x*.47-z*.39+uT*2.6);}
    float sAt(float x,vec4 w){float d=x-w.x;d-=${SEA.P}.*floor(d/${SEA.P}.+.5);return sqrt(d*d+196.)-14.-w.y;}
    float ampAt(float x,vec4 w,float sd){float X=x+uX;return w.z*(.90+.10*sin(X*.019+sd*1.7)+.05*sin(X*.047+sd))*smoothstep(20.,130.,uSh-w.w);}
    float zsc(float z,float a){return z*(1.+(a-1.)*(1.-smoothstep(10.,58.,abs(z))));}
    vec3 wav(float x,float r,vec4 w,float sd){float a=ampAt(x,w,sd);vec4 t=tab(sAt(x,w),r);return vec3(x,t.y*a,zsc(t.x,a)+w.w+bend(x+uX));}`;
  const SEA_V = BAY_COMMON.replace("precision highp float;", "") + SEA_GL + `
    attribute float aW; varying vec3 vP,vN,vT; varying float vQ,vS,vL,vK,vSd;
    void main(){
      int k=int(aW);vec4 w=uWv[k];float sd=uSd[k],x=position.x,r=position.y;
      float s=sAt(x,w),a=ampAt(x,w,sd);vec4 t=tab(s,r),q=tab(s,r+${SEA_R}.);
      vec3 p=vec3(x,t.y*a,zsc(t.x,a)+w.w+bend(x+uX));
      vec3 A=wav(x,max(0.,r-1.),w,sd),B=wav(x,min(${SEA_R - 1}.,r+1.),w,sd),C=wav(x+.7,r,w,sd),D=wav(x-.7,r,w,sd);
      float fo=t.w*(1.-smoothstep(-38.,-15.,s))*smoothstep(-300.,-90.,s)*(1.-smoothstep(9.,20.,t.x)),X0=x+uX,Z0=q.x+w.w+bend(X0)+uZ;   // คลื่นที่แตกแล้ว: กำแพงฟองเป็นก้อนเดือด
      #define LMP(xx,zz) ((textureLod(uW,vec2((xx)/47.,(zz)/39.)+vec2(uT*.030,-uT*.055),5.2).b-.42)*3.6+(textureLod(uW,vec2((xx)/19.,(zz)/17.)-vec2(uT*.05,uT*.04),4.8).b-.42)*1.7+(textureLod(uW,vec2((xx)/8.3,(zz)/7.7)+vec2(uT*.07,uT*.09),4.4).b-.42)*.7)
      float l0=fo>.01?LMP(X0,Z0)*fo:0.;p.y+=l0+fo*.35;p.z+=l0*.45*smoothstep(-2.,5.,t.x);
      vec3 N=cross(B-A,C-D);N=length(N)>1e-7?normalize(N):vec3(0.,1.,0.);if(fo>.01)N=normalize(N-vec3(LMP(X0+.8,Z0)*fo-l0,0.,LMP(X0,Z0+.8)*fo-l0)/.8*.75);
      float cf=1.-.78*smoothstep(1.,5.,p.y),X=x+uX,Z=p.z+uZ,c0=chop(X,Z);p.y+=c0*cf;
      N=normalize(N-vec3(chop(X+.4,Z)-c0,0.,chop(X,Z+.4)-c0)/.4*cf);
      vP=p;vN=N;vT=vec3(t.z*min(1.,a*1.1),t.w,q.y);vQ=q.x+w.w+bend(X);vS=s;vL=t.x;vK=a;vSd=sd;
      gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
    }`;
  const SEA_FLAT_V = BAY_COMMON.replace("precision highp float;", "") + SEA_GL + `
    varying vec3 vP,vN,vT; varying float vQ,vS,vL,vK,vSd;
    void main(){vec3 p=vec3(position.x,0.,position.z+uWv[0].w*0.);float X=p.x+uX,Z=p.z+uZ,c=chop(X,Z),f=1.-smoothstep(300.,1500.,length(p));p.y=c*f-.05-2.5*smoothstep(900.,3000.,length(p))*0.;vN=normalize(vec3(-(chop(X+.4,Z)-c)/.4*f,1.,-(chop(X,Z+.4)-c)/.4*f));vP=p;vT=vec3(0.);vQ=p.z;vS=500.;vL=60.;vK=1.;vSd=0.;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`;
  const SEA_F = BAY_COMMON + `
    uniform vec3 uC; uniform sampler2D uSky; uniform float uZ; varying vec3 vP,vN,vT; varying float vQ,vS,vL,vK,vSd;
    vec2 nz(vec2 u){return texture2D(uW,u).rg-.5;}
    vec3 sky(vec3 d){float e=clamp(degrees(asin(clamp(d.y,0.,1.)))/75.,0.,1.);vec3 c=textureLod(uSky,vec2(atan(d.z,d.x)/6.2831853+.5,pow(e,.8)),0.).rgb;return pow(c,vec3(2.2));}
    void main(){
      float x=vP.x+uX,z=vP.z+uZ,dist=length(vP-uC);vec3 V=(uC-vP)/dist;
      float shore=shoreZ(x)-vP.z,swash=1.6*sin(uT*.55+x*.031)+1.1*sin(uT*.83-x*.057)+1.5*(texture2D(uW,vec2(x*.021,.3)).b-.4);
      if(shore<-3.+swash)discard;
      vec3 N0=normalize(vN);float wall=smoothstep(.0,.5,vT.x),tube=vT.z;
      vec2 p=vec2(x,vQ+uZ);
      vec2 a=nz(p/23.+vec2(0.,uT*.012))*.55+nz(p.yx/8.7+.37-uT*.016)*.52+nz(p/3.1+vec2(uT*.03,0.))*.44;
      vec2 st=nz(vec2(x/3.4,p.y/30.))*vec2(1.5,.3)+nz(vec2(x/1.25+.3,p.y/12.))*vec2(.9,.25);
      vec2 n=mix(a*1.05,st*.50+a*.55,wall);n*=mix(1.,.30,smoothstep(30.,700.,dist));
      vec3 Tx=normalize(vec3(1.,0.,0.)-N0*N0.x),Tq=cross(Tx,N0);
      vec3 N=normalize(N0-Tx*n.x*.95-Tq*n.y*.95);
      float NV=max(dot(N,V),0.),NV0=max(dot(N0,V),0.),fr=.022+.978*pow(1.-clamp(mix(NV,NV0+.12,.74),.05,1.),5.);fr*=mix(.66,.46,wall);
      vec3 R=reflect(-V,N);R.y=abs(R.y)*.96+.03;vec3 rf=sky(normalize(R));rf=mix(rf,vec3(.09,.29,.50)+vec3(.20,.27,.27)*pow(1.-clamp(R.y,0.,1.),4.),.62);
      // เนื้อน้ำ: โคนเข้มน้ำเงิน ไล่ขึ้นเป็นเทอร์ควอยซ์ใกล้ยอด แดดทะลุปลายบาง
      float toSun=max(dot(-V,uS),0.),bg=texture2D(uW,vec2(x/15.,p.y/90.)).b+texture2D(uW,vec2(x/47.,p.y/71.+.4)).b;
      float hgt=clamp(vP.y/9.,0.,1.2),th=clamp(vT.x*(.60+.44*bg+n.x*.9+n.y*.4),0.,1.);
      vec3 deep=vec3(.002,.052,.088),mid=vec3(.0,.150,.225),teal=vec3(.0,.400,.415),lite=vec3(.075,.80,.70);
      vec3 body=mix(deep,mid,smoothstep(.02,.30,th));body=mix(body,teal,smoothstep(.22,.70,th));body=mix(body,lite*(.70+.95*toSun),smoothstep(.62,1.,th)*(.42+.58*toSun));
      body+=vec3(.50,.62,.50)*pow(toSun,6.)*smoothstep(.45,1.,th)*.6;
      body+=vec3(.0,.085,.085)*max(dot(N,normalize(uS+vec3(0.,.8,0.))),0.)*(1.-wall)*.42;
      body=mix(body,body*vec3(.42,.50,.60),(1.-smoothstep(.0,.32,hgt))*wall*.35);
      float shw=1.-smoothstep(10.,120.,shore);fr*=1.-.6*shw;body=mix(body,vec3(.012,.36,.39),shw*.92);body=mix(body,vec3(.42,.55,.42),pow(1.-smoothstep(-2.,20.,shore),2.)*.8);
      vec3 col=mix(body,rf,fr*(1.-tube*.86));col=mix(col,vec3(.02,.42,.42),fr*tube*.55);
      // ทางแดดระยิบ
      vec2 g=nz(p/1.25+vec2(0.,uT*.05))+nz(p.yx/.66-uT*.03);vec3 Ng=normalize(N0-Tx*(n.x*.85+g.x*.60)-Tq*(n.y*.85+g.y*.60)),Hh=normalize(V+uS);
      float sp=pow(max(dot(Ng,Hh),0.),300.)*6.5+pow(max(dot(N,Hh),0.),46.)*.30;col+=vec3(1.,.93,.78)*sp*(1.-tube*.8)*smoothstep(2400.,60.,dist);
      // ---------- ฟอง ----------
      float lace=texture2D(uW,p/7.6).b,lace2=texture2D(uW,p.yx/2.5+.21).b,streak=texture2D(uW,vec2(x/2.3,p.y/26.)).b,big=texture2D(uW,p/34.).b,lc=lace*.62+lace2*.38;
      float F=vT.y*vK,s=vS;
      float land=smoothstep(17.,8.,s)*smoothstep(-48.,-8.,s);F=max(F,land*(1.-wall)*1.10*exp(-pow((vL-7.8)/(1.9+.09*max(0.,17.-s)),2.)));
      float tr=smoothstep(4.,-18.,s)*exp(min(0.,s+20.)/190.),wd=smoothstep(-58.,-8.,vL)*smoothstep(20.+max(0.,-s)*.18,9.,vL);F=max(F,tr*wd*(.36+.56*big));
      F=max(F,.16*wall*smoothstep(.45,.95,vT.x)*(.5+big)+.10*wall*tube);
      // คราบฟองลากค้างบนผิวจากคลื่นลูกก่อน ไหลขึ้นผนังเป็นทางยาว
      float ves=smoothstep(.50,.78,texture2D(uW,vec2(x/61.+.13*sin(z*.013),p.y/83.)).b);F=max(F,ves*(.30-.10*wall));
      float lcw=mix(lc,streak*.60+lace2*.40,clamp(wall*1.2,0.,1.)*smoothstep(-34.,-16.,s)),fm=smoothstep(1.02-F,1.30-F*.72,lcw+.36*F);
      float nearS=smoothstep(60.,16.,shore),ph=(vP.z+uZ-uT*2.4)/17.+.55*texture2D(uW,vec2(x/160.,.6)).b+.10*sin(x*.05),fp=fract(ph),ln=smoothstep(.82,.99,fp)+(1.-smoothstep(0.,.34,fp))*.55;
      float fs=smoothstep(.62,.98,lc*.95+ln*nearS*.86)*nearS;fs=max(fs,smoothstep(9.,0.,shore+(lc-.5)*9.-swash*.6)*.95);
      float cap=smoothstep(.76,.95,texture2D(uW,p/vec2(37.,21.)).b)*smoothstep(.45,.85,lace)*(1.-wall)*.60;fm=max(max(fm,fs),cap);
      float lit=.60+.42*max(dot(N,uS),0.)+.16*N0.y;vec3 white=mix(vec3(.60,.80,.88),vec3(1.14,1.09,1.0),clamp(lit*.72+lace2*.28,0.,1.));
      vec2 sd=normalize(uS.xz)*.05;float eb=texture2D(uW,p/7.6+sd).b*.6+texture2D(uW,p.yx/2.5+.21+sd.yx*2.).b*.4;white*=1.+clamp((lc-eb)*1.7,-.42,.30)*(1.-smoothstep(60.,260.,dist));white*=mix(vec3(.80,.90,.96),vec3(1.),smoothstep(-.15,.75,dot(N0,uS)+.35*N0.y));
      white*=mix(.74+.42*lc,1.,wall);float ribs=texture2D(uW,vec2(x/1.1+.1,p.y/16.)).b*.6+streak*.4;white*=mix(1.,.58+.72*ribs,clamp(wall*1.4,0.,1.)*smoothstep(-30.,-14.,s));white=mix(white,mix(vec3(.10,.62,.60),vec3(.86,1.06,1.),smoothstep(.12,.62,ribs))*(.74+.6*toSun),max(tube*.7,wall*.42)*(1.-smoothstep(-20.,-40.,s)));
      col=mix(col,white,clamp(fm,0.,1.)*.96);
      // ละอองลอยไกล ๆ อุ่นไปทางแดด
      vec3 hz=mix(HAZE,vec3(1.05,.93,.74),pow(toSun,3.)*.75);col=mix(hz,col,exp(-dist/1500.));col=mix(col,mix(vec3(.72,.86,.95),vec3(1.08,.98,.82),pow(toSun,3.)),smoothstep(700.,2300.,dist)*.55);
      col=max(vec3(0.),mix(vec3(dot(col,vec3(.25,.60,.15))),col,1.0+.24*exp(-dist/500.)));col*=mix(vec3(1.),vec3(.90,.98,1.03),exp(-dist/300.));
      gl_FragColor=vec4(bayOut(col),1.);
    }`;
  // ---------- โหลดภาพ ----------
  var bayAssets = null;
  function bayLoad() {
    return bayAssets ??= Promise.all([
      ...["bay-sky", "bay-hill", "bay-water"].map((n) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error("surf/" + n)); i.src = "surf/" + n + ".webp"; })),
      fetch("surf/bay-hill.bin").then((r) => { if (!r.ok) throw new Error("surf/bay-hill.bin"); return r.arrayBuffer(); }).then((b) => new Uint16Array(b)),
    ]).catch((e) => { bayAssets = null; throw e; });
  }
  function bayTex(src, mip, wrapY) {
    const t = new ut(src); t.wrapS = 1e3; t.wrapT = wrapY ? 1e3 : 1001; t.generateMipmaps = mip; t.minFilter = mip ? 1008 : 1006; t.magFilter = 1006; t.anisotropy = mip ? 8 : 1; t.colorSpace = ""; return t;
  }
  function bayMat(U, vs, fs, o = {}) { return new Qt({ uniforms: U, vertexShader: vs, fragmentShader: fs, ...o }); }
  function bayAdd(A, geo, mat, order = 0) { const m = new R(geo, mat); m.frustumCulled = !1; m.renderOrder = order; A.scene.add(m); return m; }

  function bayScenery(A, img) {
    const [sky, hill, water, hts] = img, U0 = A.U = { uT: { value: 0 }, uX: { value: 0 }, uSh: { value: 300 }, uS: { value: BAY_SUN }, uC: { value: A.cam.position }, uW: { value: bayTex(water, !0, !0) } };
    const small = document.createElement("canvas"); small.width = 256; small.height = 64; { const g = small.getContext("2d"); g.filter = "blur(1.5px)"; g.drawImage(sky, 0, 0, 256, 64); }
    A.tex = [U0.uW.value];
    const T = (s, m) => { const t = bayTex(s, m); A.tex.push(t); return t; };
    // ท้องฟ้า
    bayAdd(A, new we(2500, 48, 24), bayMat({ ...U0, uSky: { value: T(sky, !1) } },
      `varying vec3 vD; void main(){vD=position;vec4 p=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);gl_Position=p.xyww;}`,
      BAY_COMMON + `uniform sampler2D uSky;varying vec3 vD;void main(){vec3 d=normalize(vD);float e=clamp(degrees(asin(clamp(d.y,0.,1.)))/75.,0.,1.);
        vec3 c=texture2D(uSky,vec2(atan(d.z,d.x)/6.2831853+.5,pow(e,.8))).rgb;float m=max(dot(d,uS),0.);
        c+=vec3(1.,.93,.78)*(pow(m,1400.)*.8+pow(m,90.)*.16);c+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)/255.;gl_FragColor=vec4(c,1.);}`,
      { side: Ke, depthWrite: !1, depthTest: !0 }), -10);
    // ภูเขา: ความสูงจริงจากการกัดเซาะ + สี/เงาอบไว้แล้ว ต่อกันได้ทุก 2.4 กม.
    const [gx, gy, LX, LZ] = BAY_HILL, P = [], ix = [];
    for (let j = 0; j < gy; j++) for (let i = 0; i <= gx; i++) P.push(i / gx * LX, hts[j * gx + i % gx] / 50 + (j ? 0 : -2), j / (gy - 1) * LZ);
    for (let j = 0; j < gy - 1; j++) for (let i = 0; i < gx; i++) { const a = j * (gx + 1) + i, b = a + gx + 1; ix.push(a, b, a + 1, a + 1, b, b + 1); }
    const hg = new qe(); hg.setAttribute("position", new Je(new Float32Array(P), 3)); hg.setIndex(ix);
    const uH = { value: T(hill, !0) };
    const hillF = BAY_COMMON + `uniform vec3 uC;uniform sampler2D uH;varying vec3 vP;varying vec2 vU;
      void main(){vec3 c=pow(texture2D(uH,vU).rgb,vec3(2.2));float d=length(vP-uC);vec3 w=vP;w.x+=uX;
        float a=texture2D(uW,vec2(w.x+w.z*.4,w.y*1.15+w.z*.5)/23.).b,b=texture2D(uW,vec2(w.x-w.z*.3,w.y*1.3+w.z*.3)/7.).b;
        c*=mix(1.,.62+.95*a,.62*exp(-d/900.))*mix(1.,.72+.7*b,.55*exp(-d/420.));
        float cl=smoothstep(.38,.62,texture2D(uW,vec2(w.x-uT*3.,w.z)/1500.).b);c*=mix(1.12,.62,cl*.8);
        c=mix(vec3(dot(c,vec3(.3,.59,.11))),c,.80);c=pow(c,vec3(1.22))*1.24*vec3(1.,.95,.97);float fog=1.-exp(-d/3000.);c=mix(c,vec3(.46,.66,.88),fog*.92);c+=vec3(.07,.10,.12)*exp(-vP.y/26.)*(1.-exp(-d/900.));gl_FragColor=vec4(bayOut(c),1.);}`;
    const hillV = `varying vec3 vP;varying vec2 vU;void main(){vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;vU=vec2(position.x/${LX}.,1.-position.z/${LZ});gl_Position=projectionMatrix*viewMatrix*w;}`;
    const hm = bayMat({ ...U0, uH }, hillV, hillF);
    A.hills = [0, 1, 2].map((k) => { const m = bayAdd(A, hg, hm); m.frustumCulled = !0; m.position.set(0, 1.5, 378); m.userData.k = k; return m; });
    // เกาะยอดแหลมไกล ๆ ด้านหน้า
    const cg = new qe(), cp = [], ci = [], cn = 64, cm = 20;
    for (let j = 0; j <= cm; j++) for (let i = 0; i <= cn; i++) { const a = i / cn * Math.PI * 2, t = j / cm, r = t * (210 + 26 * Math.sin(a * 3) + 14 * Math.sin(a * 7 + 1)), rg = Math.abs(Math.sin(a * 9 + t * 2)) * 9 * t * (1 - t) * 4; const hx = Math.cos(a) * r, hz = Math.sin(a) * r, pk = (x, w, h) => h * Math.exp(-Math.pow(Math.hypot(hx - x, hz * 1.1) / w, 1.5)); cp.push(hx * 1.25, Math.max(pk(-24, 74, 96), pk(66, 62, 58), pk(-118, 56, 34)) * (1 + .10 * Math.sin(a * 11 + r * .05)) + rg * .45 - 8 * t * t * t, hz); }
    for (let j = 0; j < cm; j++) for (let i = 0; i < cn; i++) { const a = j * (cn + 1) + i, b = a + cn + 1; ci.push(a, a + 1, b, a + 1, b + 1, b); }
    cg.setAttribute("position", new Je(new Float32Array(cp), 3)); cg.setIndex(ci); cg.computeVertexNormals();
    A.isle = bayAdd(A, cg, bayMat({ ...U0 }, `varying vec3 vP,vN;void main(){vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;vN=normal;gl_Position=projectionMatrix*viewMatrix*w;}`,
      BAY_COMMON + `uniform vec3 uC;varying vec3 vP,vN;void main(){float n=texture2D(uW,vP.xy/60.).b;vec3 c=mix(vec3(.05,.13,.035),vec3(.15,.22,.06),n)*(.45+1.5*max(dot(normalize(vN),uS),0.));float d=length(vP-uC);c=mix(c,vec3(.46,.66,.88),1.-exp(-d/2000.));gl_FragColor=vec4(bayOut(c),1.);}`));
    // หาดทราย
    const sg = new Te(3600, 1, 300, 24), sp = sg.attributes.position;
    for (let i = 0; i < sp.count; i++) sp.setXYZ(i, sp.getX(i), 0, (sp.getY(i) + .5) * 112 - 12);
    A.sand = bayAdd(A, sg, bayMat({ ...U0 }, BAY_COMMON.replace("precision highp float;", "") + BAY_SAND_Y + `varying vec3 vP;varying float vD;void main(){vec3 p=position;vD=p.z;p.z+=shoreZ(p.x+uX);p.y=sandY(vD)+(vD>18.?.35*sin(p.x*.11+uX*.11+vD*.3):0.);vP=p;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
      BAY_COMMON + `uniform vec3 uC;varying vec3 vP;varying float vD;void main(){vec2 w=vec2(vP.x+uX,vP.z);float a=texture2D(uW,w/13.).b,b=texture2D(uW,w/3.1).r;
        vec3 c=mix(vec3(.60,.46,.29),vec3(.80,.66,.45),a*.7+b*.4);float wet=1.-smoothstep(1.5,6.5,vD+(a-.4)*4.);c*=mix(1.,.50,wet);c=mix(c,vec3(.45,.62,.74),wet*.22);
        float gr=smoothstep(26.,36.,vD+(a-.4)*22.);c=mix(c,mix(vec3(.07,.14,.03),vec3(.16,.23,.06),b),gr);float d=length(vP-uC);c=mix(HAZE,c*1.06,exp(-d/2100.));gl_FragColor=vec4(bayOut(c),1.);}`, { side: Ke }));
    // พืชริมหาด · ต้นมะพร้าว · พุ่มไม้ · โขดหิน (วนซ้ำตามแนวหาดในเชดเดอร์ ไม่ต้องย้ายทีละต้น)
    const L = 1500, wrap = `float wx(float x){return mod(x-uX+${L / 2 - 420}.,${L}.)-${L / 2 - 420}.;}`;
    const rnd = (() => { let s = 7; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();
    const is4 = new di(new Te(1, 1), null, 1).instanceMatrix.constructor;   // InstancedBufferAttribute
    const inst = (geo, n, make, vs, fs, tex) => {
      const m = new di(geo, bayMat({ ...U0, ...(tex ? { uL: { value: tex } } : {}) }, BAY_COMMON.replace("precision highp float;", "") + BAY_SAND_Y + wrap + vs, BAY_COMMON + fs, { side: Ke }), n);
      const a = new Float32Array(n * 4), id = new Oe();
      for (let i = 0; i < n; i++) { a.set(make(i), i * 4); m.setMatrixAt(i, id); }
      geo.setAttribute("aO", new is4(a, 4)); m.frustumCulled = !1; A.scene.add(m); return m;
    };
    // ใบมะพร้าววาดครั้งเดียว ใช้ทุกต้น
    const leaf = ccsArcTex(512, 128, (g, w, h) => {
      g.clearRect(0, 0, w, h);
      for (let i = 0; i < 74; i++) for (const sd of [-1, 1]) {
        const t = i / 74, x = 6 + t * (w - 40), len = (h * .47) * Math.pow(Math.sin(Math.PI * Math.min(1, .16 + t * .86)), .55), e = 160 + Math.random() * 60;
        g.strokeStyle = `rgb(${70 + e * .33 | 0},${60 + e * .55 | 0},${30 + e * .1 | 0})`; g.lineWidth = 3.4; g.beginPath(); g.moveTo(x, h / 2); g.quadraticCurveTo(x + 12, h / 2 + sd * len * .6, x + 30, h / 2 + sd * len); g.stroke();
      }
      g.strokeStyle = "#b9b765"; g.lineWidth = 5; g.beginPath(); g.moveTo(0, h / 2); g.lineTo(w - 8, h / 2); g.stroke();
    });
    leaf.colorSpace = ""; A.tex.push(leaf);
    const pg = new qe(), pp = [], pu = [], pi = [];
    const push = (x, y, z, u, v) => (pp.push(x, y, z), pu.push(u, v), pp.length / 3 - 1);
    for (let k = 0; k <= 7; k++) for (let i = 0; i <= 6; i++) { const t = k / 7, a = i / 6 * Math.PI * 2, r = .20 * (1 - t * .5) + .10 * Math.exp(-t * 14); push(Math.cos(a) * r + 1.5 * t * t, t * 8.6, Math.sin(a) * r, -1, t); if (k < 7 && i < 6) { const q = k * 7 + i; pi.push(q, q + 7, q + 1, q + 1, q + 7, q + 8); } }
    for (let f = 0; f < 15; f++) {
      const a = f / 15 * Math.PI * 2 * 2.618, up = .72 - f / 15 * 1.05, len = 3.5 + (f % 3) * .28, dx = Math.cos(a), dz = Math.sin(a);
      for (let k = 0; k <= 6; k++) { const t = k / 6, r = len * (t - .13 * t * t), y = 8.6 + len * (up * t - (.62 + .12 * up) * t * t), wd = .62; for (const sd of [-1, 0, 1]) push(1.5 + dx * r - dz * sd * wd, y - Math.abs(sd) * .22 * (1 - .3 * t), dz * r + dx * sd * wd, t * .985 + .005, .5 + sd * .49); if (k < 6) { const q = pp.length / 3 - 3; pi.push(q, q + 3, q + 1, q + 1, q + 3, q + 4, q + 1, q + 4, q + 2, q + 2, q + 4, q + 5); } }
    }
    pg.setAttribute("position", new Je(new Float32Array(pp), 3)); pg.setAttribute("uv", new Je(new Float32Array(pu), 2)); pg.setIndex(pi); pg.computeVertexNormals();
    inst(pg, 380, (i) => [i / 380 * L + rnd() * 9, 19 + Math.pow(rnd(), 1.4) * 38, .95 + rnd() * .75, rnd() * 6.283],
      `attribute vec4 aO;varying vec3 vP,vN;varying vec2 vUv2;varying float vS;void main(){vec3 p=position*aO.z;float c=cos(aO.w),s=sin(aO.w);mat2 r=mat2(c,s,-s,c);p.xz=r*p.xz;vN=normal;vN.xz=r*vN.xz;
        float h=position.y/8.6;p.x+=h*h*(.35*sin(uT*1.1+aO.x)+.5);p.y+=uv.x>0.?.16*uv.x*sin(uT*2.3+aO.x+uv.x*4.+aO.w):0.;p.x+=wx(aO.x);p.y+=sandY(aO.y);p.z+=shoreZ(p.x+uX)+aO.y;vP=p;vUv2=uv;vS=fract(aO.w*3.7);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
      `uniform vec3 uC;uniform sampler2D uL;varying vec3 vP,vN;varying vec2 vUv2;varying float vS;void main(){vec3 N=normalize(vN);vec3 c;float d=length(vP-uC);
        if(vUv2.x<0.){float b=.7+.3*sin(vUv2.y*95.);c=vec3(.26,.20,.145)*b*(.45+1.1*max(dot(N,uS),0.));}
        else{vec4 t=texture2D(uL,vUv2);if(t.a<.35)discard;float l=dot(N,uS);c=pow(t.rgb,vec3(2.2))*mix(vec3(.50,.68,.42),vec3(.86,.84,.42),vS)*(.36+.80*abs(l)+.35*max(-l,0.));}
        c=mix(vec3(.46,.66,.88),c,exp(-d/2100.));gl_FragColor=vec4(bayOut(c*1.15),1.);}`, leaf);
    const bg = new we(1, 11, 7), bp = bg.attributes.position;
    for (let i = 0; i < bp.count; i++) { const v = new H().fromBufferAttribute(bp, i), k = 1 + .17 * Math.sin(v.x * 7 + v.y * 3) + .14 * Math.sin(v.z * 9 - v.x * 4) + .10 * Math.sin(v.y * 13 + v.z * 5); bp.setXYZ(i, v.x * k, Math.max(-.2, v.y * k), v.z * k); }
    bg.computeVertexNormals();
    inst(bg, 620, (i) => { const b = rnd(); return [i / 620 * L + rnd() * 6, 31 + b * 48, 2.0 + b * 3.6 + rnd() * 1.4, rnd() * 6.283]; },
      `attribute vec4 aO;varying vec3 vP,vN;varying float vS,vH;void main(){vec3 p=position*aO.z;p.y*=.92+.3*sin(aO.w*5.);float c=cos(aO.w),s=sin(aO.w);mat2 r=mat2(c,s,-s,c);p.xz=r*p.xz*1.15;vN=normal;vN.xz=r*vN.xz;p.x+=wx(aO.x);p.y+=sandY(aO.y)*.8;p.z+=shoreZ(p.x+uX)+aO.y;vP=p;vS=fract(aO.w*7.1);vH=position.y;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
      `uniform vec3 uC;varying vec3 vP,vN;varying float vS,vH;void main(){vec3 w=vP;w.x+=uX;float a=texture2D(uW,vec2(w.x+w.z*.6,w.y*1.2-w.z*.3)/6.).b,b=texture2D(uW,vec2(w.x-w.z*.4,w.y*1.1)/1.9).b;vec3 N=normalize(vN+vec3(a-.4,b-.4,b-a)*1.1);
        vec3 c=mix(vec3(.030,.085,.018),vec3(.115,.185,.035),vS*.6+b*.5);c*=(.30+1.75*max(dot(N,uS),0.))*(.45+.75*smoothstep(-.2,.8,vH))*(.55+.95*a);float d=length(vP-uC);c=mix(vec3(.46,.66,.88),c,exp(-d/2100.));gl_FragColor=vec4(bayOut(c*1.35),1.);}`);
    const rk = new we(1, 12, 8), rp = rk.attributes.position;
    for (let i = 0; i < rp.count; i++) { const v = new H().fromBufferAttribute(rp, i), k = 1 + .22 * Math.sin(v.x * 5 + v.y * 4 + 1) + .20 * Math.sin(v.z * 6 - v.y * 5); rp.setXYZ(i, v.x * k * 1.3, v.y * k * .72, v.z * k); }
    const rk2 = rk.toNonIndexed(); rk2.computeVertexNormals();
    const spots = [90, 104, 330, 610, 880, 905, 1190, 1400];
    inst(rk2, 88, (i) => { const c = spots[i % 8], n = (rnd() + rnd() - 1); return [c + n * 26, -7 + rnd() * 9 + Math.abs(n) * 4, .7 + rnd() * rnd() * 3.0, rnd() * 6.283]; },
      `attribute vec4 aO;varying vec3 vP,vN;void main(){float c=cos(aO.w),s=sin(aO.w);mat2 r=mat2(c,s,-s,c);vec3 p=position*aO.z;p.xz=r*p.xz;vN=normal;vN.xz=r*vN.xz;p.x+=wx(aO.x);p.y+=sandY(aO.y)*.5+.1;p.z+=shoreZ(p.x+uX)+aO.y;vP=p;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
      `uniform vec3 uC;varying vec3 vP,vN;void main(){vec3 N=normalize(vN);float a=texture2D(uW,vec2(vP.x+uX+vP.z,vP.y*1.5)/3.).b;vec3 c=mix(vec3(.018,.015,.014),vec3(.075,.062,.052),a)*(.5+2.*max(dot(N,uS),0.));c=mix(c,vec3(.75,.88,.92),smoothstep(.5,-.1,vP.y+(a-.4)*.8)*.75);float d=length(vP-uC);c=mix(HAZE,c,exp(-d/2100.));gl_FragColor=vec4(bayOut(c),1.);}`);
    A.skyS = T(small, !1);
  }
  function seaGeo() {
    const xs = [0]; for (let x = 0, d = .62; x < 1500;) { d = x < 70 ? .62 : d * 1.085; x += d; xs.push(x); } const X = [...xs.slice(1).reverse().map((v) => -v), ...xs], C = X.length, N = SEA_R, P = new Float32Array(C * N * 3), ix = new Uint32Array((C - 1) * (N - 1) * 6);
    for (let i = 0, k = 0; i < C; i++) for (let r = 0; r < N; r++, k += 3) { P[k] = X[i]; P[k + 1] = r; }
    for (let i = 1, k = 0; i < C; i++) for (let r = 0; r < N - 1; r++) { const a = (i - 1) * N + r, b = i * N + r; ix[k++] = a; ix[k++] = a + 1; ix[k++] = b; ix[k++] = a + 1; ix[k++] = b + 1; ix[k++] = b; }
    const g = new zu(); g.setAttribute("position", new Je(P, 3)); g.setIndex(new Je(ix, 1)); g.setAttribute("aW", new eo(new Float32Array(Array.from({ length: SEA.N }, (_, i) => i)), 1)); g.instanceCount = SEA.N; return g;
  }
  function seaScenery(A) {
    seaTable(); const T = new Hs(seaT.D, SEA.NS, SEA_R * 2, 1023, 1015); T.minFilter = T.magFilter = 1003; T.generateMipmaps = !1; T.needsUpdate = !0; A.tex.push(T);
    Object.assign(A.U, { uTab: { value: T }, uWv: { value: Array.from({ length: SEA.N }, () => new Kt(0, -175, 0, 9999)) }, uSd: { value: new Float32Array(SEA.N) }, uZ: { value: 0 }, uSky: { value: A.skyS }, uPx: A.uPx = { value: 700 } });
    A.wave = bayAdd(A, seaGeo(), bayMat(A.U, SEA_V, SEA_F, { side: Ke }), 1);
    // ผืนน้ำไกลถึงขอบฟ้า (ก่อนแถวคลื่นที่ปั้นจริง)
    const fg = new Te(7000, 3600, 60, 60); fg.rotateX(-Math.PI / 2); A.far = bayAdd(A, fg, bayMat(A.U, SEA_FLAT_V.replace("position.z+uWv[0].w*0.", "position.z+uFz").replace("varying vec3 vP", "uniform float uFz;varying vec3 vP"), SEA_F), 0); A.U.uFz = { value: -2400 }; A.far.material.uniforms.uFz = A.U.uFz;
    seaSpray(A);
  }
  // ละอองบนการ์ดจอ: ลมตีปลายคลื่น · ปากคลื่นฟาดน้ำ · ไอฟองของคลื่นที่แตกแล้ว
  function seaSpray(A) {
    const n = 1500, tot = n * SEA.N, p = new Float32Array(tot * 3), v = new Float32Array(tot * 4), r = Math.random; for (let i = 0; i < tot; i++) { const k = (i % n) / n, kd = k < .34 ? 0 : k < .62 ? 1 : 2; p.set([Math.floor(i / n), kd, r()], i * 3); v.set([r(), r(), r(), r()], i * 4); }
    const g = new qe(); g.setAttribute("position", new Je(p, 3)); g.setAttribute("aV", new Je(v, 4));
    const m = new bs(g, bayMat(A.U, BAY_COMMON.replace("precision highp float;", "") + SEA_GL + `attribute vec4 aV;uniform float uPx;varying float vA,vB;
      void main(){int k=int(position.x);vec4 w=uWv[k];float sd=uSd[k],kd=position.y,u=position.z,sg=aV.x<.5?-1.:1.,life=kd<.5?1.5:kd<1.5?1.25:2.1,l=fract(uT/life+aV.w*17.3),t=l*life,ep=floor(uT/life+aV.w*17.3),h=fract(sin(ep*12.9+aV.y*78.2)*4375.5);
        float s=kd<.5?mix(-30.,95.,pow(h,1.4)):kd<1.5?mix(-34.,13.,h):-12.-125.*h*h,d=s+14.+w.y;vA=0.;vB=aV.w;
        if(d<14.||w.w>uSh){gl_Position=vec4(2.,2.,2.,1.);gl_PointSize=0.;return;}
        d=sqrt(max(0.,d*d-196.));float x=w.x+sg*d;x-=${SEA.P}.*floor(x/${SEA.P}.+.5);if(abs(x-(w.x+sg*d))>1.)s=sAt(x,w);
        vec3 b;vec3 vel;float sz,al;
        if(kd<.5){b=wav(x,${SEA_RC}.+u*4.,w,sd);vel=vec3((aV.y-.5)*2.,1.2+aV.z*4.6,-4.5-aV.y*7.5);sz=.5+aV.z*1.5;al=.42*(1.-smoothstep(18.,95.,s))*smoothstep(4.,8.,b.y);}
        else if(kd<1.5){b=wav(x,${SEA_RL - 1}.,w,sd);b.y=.2;b.z+=(u-.35)*4.;vel=vec3((aV.y-.5)*5.,3.+aV.z*8.5,(aV.y-.3)*8.);sz=.9+aV.z*2.3;al=.80*(1.-smoothstep(5.,13.,s))*smoothstep(-40.,-12.,s);}
        else{b=wav(x,${SEA_RC}.+u*${SEA_NB + SEA_NC + 24}.,w,sd);b.y+=.9;vel=vec3((aV.y-.5)*3.,1.6+aV.z*5.2,4.+aV.y*7.);sz=1.6+aV.z*3.8;al=.62*exp((s+14.)/80.);}
        vec3 q=b+vel*t+vec3(0.,-4.4*t*t,0.);q.z+=(kd<.5?${SEA.C}.*.2:kd<1.5?-${SEA.C}.*.35:0.)*t;
        vA=smoothstep(0.,.10,l)*(1.-l)*(1.-l)*al*1.5*step(-.4,q.y);vec4 e=viewMatrix*vec4(q,1.);gl_Position=projectionMatrix*e;gl_PointSize=min(uPx*sz*(.5+1.6*l)/max(.6,-e.z),300.);vA*=smoothstep(1.2,6.,-e.z)*(1.-smoothstep(200.,700.,-e.z));}`, BAY_PT_F, { transparent: !0, depthWrite: !1 }));
    m.frustumCulled = !1; m.renderOrder = 5; A.scene.add(m);
    // ละอองจากบอร์ด (พุ่งเป็นพัดตอนเลี้ยว)
    const N = 620, dp = new Float32Array(N * 3), da = new Float32Array(N * 3), dg = new qe(); dg.setAttribute("position", new Je(dp, 3)); dg.setAttribute("aA", new Je(da, 3));
    const dm = new bs(dg, bayMat(A.U, `attribute vec3 aA;uniform float uPx;varying float vA,vB,vT;void main(){vA=aA.x;vB=fract(aA.z);vT=floor(aA.z)/63.;vec4 q=viewMatrix*vec4(position,1.);gl_Position=projectionMatrix*q;gl_PointSize=min(uPx*aA.y/max(.5,-q.z),300.);vA*=smoothstep(.6,3.2,-q.z);vec4 e=projectionMatrix*vec4(q.xy,min(-.3,q.z+aA.y*.8),1.);gl_Position.z=e.z/e.w*gl_Position.w;}`, BAY_PT_W, { transparent: !0, depthWrite: !1 }));
    dm.frustumCulled = !1; dm.renderOrder = 6; A.scene.add(dm); A.dr = { N, dp, da, dg, i: 0, v: Array.from({ length: N }, () => ({ x: 0, y: 0, z: 0, t: 1, l: 1, s: 0 })) };
    // เงาน้องบนผิวน้ำตอนลอย: รู้ว่าจะลงตรงไหน และสูงแค่ไหน
    A.shd = bayAdd(A, new gt(1, 28).rotateX(-Math.PI / 2), bayMat({ uA: { value: 0 } }, `varying vec2 vP;void main(){vP=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_Position.z-=.0014*gl_Position.w;}`, `precision highp float;varying vec2 vP;uniform float uA;void main(){float d=length(vP);gl_FragColor=vec4(0.,.06,.10,uA*smoothstep(1.,.25,d));}`, { transparent: !0, depthWrite: !1 }), 3); A.shd.visible = !1;
    // รอยฟองหลังบอร์ด (ยึดกับน้ำจริง ลอยขึ้นลงตามคลื่น)
    A.wk = seaWakeNew(A, 90);
  }
  function seaWakeNew(A, n) {
    const Wk = { n, h: [], next: 0 }, wp = new Float32Array(Wk.n * 9), wa = new Float32Array(Wk.n * 9), wi2 = []; for (let i = 0; i < Wk.n - 1; i++) for (const k of [0, 1]) { const a = i * 3 + k; wi2.push(a, a + 1, a + 3, a + 1, a + 4, a + 3); }
    const wg = new qe(); wg.setAttribute("position", new Je(wp, 3)); wg.setAttribute("aW", new Je(wa, 3)); wg.setIndex(wi2); Wk.p = wp; Wk.a = wa; Wk.g = wg;
    Wk.m = bayAdd(A, wg, bayMat(A.U, `attribute vec3 aW;varying vec3 vW;void main(){vW=aW;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);gl_Position.z-=.0012*gl_Position.w;}`,
      BAY_COMMON + `varying vec3 vW;void main(){float e=1.-abs(vW.y);float f=texture2D(uW,vec2(vW.z/4.2,vW.y*.33)).b*.6+texture2D(uW,vec2(vW.z/1.2,vW.y*.9+.3)).b*.5;float ed=.30+.70*pow(1.-e,1.5),a=smoothstep(1.02-vW.x*.52,1.28-vW.x*.40,f*(.70+.35*ed)+e*.42)*smoothstep(0.,.35,vW.x);if(a<.01)discard;gl_FragColor=vec4(bayOut(mix(vec3(.45,.86,.88),vec3(.97,1.03,1.02),smoothstep(.2,.9,a*f*1.6))),a*.88);}`, { transparent: !0, depthWrite: !1, side: Ke }), 3);
    return Wk;
  }
  function bayDrop(A, p, vx, vy, vz, life, size) {
    const D = A.dr, i = D.i = (D.i + 1) % D.N, v = D.v[i];
    D.dp[i * 3] = p.x; D.dp[i * 3 + 1] = p.y; D.dp[i * 3 + 2] = p.z; v.x = vx; v.y = vy; v.z = vz; v.t = 0; v.l = life; v.s = size * (.3 + .4 * Math.random()); D.da[i * 3 + 2] = Math.random();
  }

  // ---------- เสียงคลื่น (ใช้ไฟล์เสียงทะเลชุดเดิมของเกม) ----------
  function bayAudio(A, on) {
    const ctx = zh; if (!ctx || ctx.state !== "running") return;
    if (!on) { for (const t of A.snd ?? []) { t.closed = !0; t.gain.gain.setTargetAtTime(0, ctx.currentTime, .12); if (t.src.buffer) t.src.stop(ctx.currentTime + .7); } A.snd = null; return; }
    A.snd ??= ["shore", "swell"].map((k) => surfTrack(ctx, k));
    const tube = A.r.tube, near = Math.max(0, 1 - Math.max(0, A.r.s) / 90) * (A.r.g ? 1 : .55);
    A.snd.forEach((t, i) => t.gain.gain.setTargetAtTime((i ? .10 + .34 * near + .28 * tube : .10 + .12 * near) * (t.fallback ? .05 : 1) * (A.done ? .5 : 1), ctx.currentTime, .15));
  }

  // ---------- ตัวเกม ----------
  const BAY_TIME = 150, BAY_GOAL = 20000;
  const BAY_QUEST = [
    { k: "h", n: "ลอยเหนือน้ำ 10 เมตร", g: 10, u: "ม." }, { k: "spin", n: "หมุนตัว 540 องศาในครั้งเดียว", g: 540, u: "°" }, { k: "flip", n: "ตีลังกา 2 ครั้ง", g: 2, u: "" }, { k: "tube", n: "อยู่ในอุโมงค์คลื่น 3 วินาที", g: 3, u: "วิ" },
    { k: "combo", n: "ทำคอมโบ ×4", g: 4, u: "" }, { k: "ring", n: "ลอดห่วงทอง 4 วง", g: 4, u: "" }, { k: "air", n: "ลอยค้าง 3 วินาที", g: 3, u: "วิ" }, { k: "grab", n: "จับกระดานกลางอากาศ 2 วินาที", g: 2, u: "วิ" }, { k: "v", n: "ความเร็ว 85 กม./ชม.", g: 85, u: "" }, { k: "trick", n: "ลงท่าสวย ๆ 8 ท่า", g: 8, u: "" },
  ];
  function baySurfGame() {
    if(!z.surfTicket403)return De("ซื้อตั๋วที่ซุ้มข้างชั้นบอร์ดก่อนนะ",3000);
    const dog = Le[0]?.rig; if (!dog) return;
    ccsArcStart({
      title: "🌊 อ่าวคลื่นใหญ่", fov: 64, aimSpeed: 0, help: "",
      init(A) {
        A.cam.near = .2; A.cam.far = 6000; A.cam.position.set(0, 6, 12); A.aim.style.display = "none"; A.wrap.style.cursor = "default"; A.scene.background = new ae(0x8fc3ea); A.wrap.classList.add("bay", "sea"); A.status.textContent = "กำลังพาน้องออกทะเล…";
        A.wrap.insertAdjacentHTML("beforeend", '<div class="bayFade"><b>🌊</b><span>กำลังพาน้องออกทะเล…</span></div><div class="bayPops"></div><div class="seaHud"><div class="seaQ"></div><div class="seaC" hidden><b></b><u><i></i></u></div><div class="seaV"><b>0</b><small>กม./ชม.</small></div></div>');
        const cb = document.createElement("button"); cb.className = "mgX bayCam"; cb.textContent = "📷"; cb.setAttribute("aria-label", "สลับมุมกล้อง"); cb.onclick = () => A.flip(); A.wrap.querySelector(".mgX").before(cb); A.flip = () => { A.front = !A.front; A.cut = !0; ke("pop"); };
        A.press = {};
        A.onC = (e) => {   // ปุ่มตามตำแหน่งบนแป้น ใช้ได้แม้เปิดแป้นภาษาไทย
          const k = { KeyW: "arrowup", KeyA: "arrowleft", KeyS: "arrowdown", KeyD: "arrowright", ArrowUp: "arrowup", ArrowDown: "arrowdown", ArrowLeft: "arrowleft", ArrowRight: "arrowright", Space: " " }[e.code];
          if (k) { e.preventDefault(); e.stopImmediatePropagation(); if (e.type === "keydown") { A.usePtr = !1; if (!e.repeat) { A.press[k] = 1; if (k === " " && A.done) A.endBtn?.click(); } A.keys.add(k); } else A.keys.delete(k); }
          else if (e.code === "KeyC") { e.preventDefault(); e.stopImmediatePropagation(); if (e.type === "keydown" && !e.repeat) A.flip(); }
        };
        addEventListener("keydown", A.onC, !0); addEventListener("keyup", A.onC, !0);
        A.W = { t: 20, ct: 0, w: [], px: 0, pz: 0, vx: 0, D: 330, first: 1 };
        A.r = { p: new H(), v: new H(), yaw: Math.PI / 2, g: 1, sp: 0, turn: 0, lean: 0, load: 0, air: 0, spin: 0, spv: 0, fl: 0, flv: 0, grab: 0, gt: 0, h0: 0, top: 0, dead: 0, safe: 3, tube: 0, tubeT: 0, s: 60, bad: 0, up: new H(0, 1, 0), f: new H(1, 0, 0), q: new At() };
        A.score = 0; A.left = BAY_TIME + 3 * ccsPw7("heat"); A.clock = 0; A.tricks = 0; A.combo = 0; A.comboT = 0; A.ready = !1; A.b = { h: 0, spin: 0, flip: 0, tube: 0, combo: 0, ring: 0, air: 0, grab: 0, v: 0, trick: 0 };
        const L = BAY_QUEST.slice().sort(() => Math.random() - .5); A.quest = L.slice(0, 3).map((q) => ({ ...q, ok: 0 }));
        const h = new Tc(0xcfeaff, 0x1f7f86, 2.1), d = new hr(0xfff0d6, 3.4); d.position.copy(BAY_SUN).multiplyScalar(30); A.scene.add(h, d, d.target); const f = new hr(0xc4eee6, 1.5); f.position.set(-7, 3, 5); A.scene.add(f, f.target);
        bayLoad().then(async (img) => {
          if (ccsArc !== A) return; bayScenery(A, img); seaScenery(A); seaRings(A);
          A.board = new J(); surfDeck343(A.board); A.board.visible = !0; A.scene.add(A.board); ccsSafe(wvInit, A);
          const root = dog.root; A.dog = dog; A.home = { parent: root.parent, vis: root.visible, pos: root.position.clone(), quat: root.quaternion.clone(), surfing: dog.surfing343 }; root.visible = !0; A.scene.add(root);
          seaSpawn(A, 1); seaPose(A, .016); ccsSafe(wvTick, A, .016); dn.compile(A.scene, A.cam); await arShaders(5000); if (ccsArc !== A) return;
          z.surfTicket403=false; _t(z); A.ready = !0; A.warm = 3; A.cut = !0;
          bayTip(A, matchMedia("(pointer:coarse)").matches ? "<b>แตะค้างแล้วลาก</b> บังคับทิศ · ลากขึ้น = เร่ง · <b>แตะสั้น ๆ</b> = กระโดด" : "[[lr]] เลี้ยว · [[run]] เร่ง · [[brake]] เบรก/เลี้ยวแคบ · [[space]] กระโดด<br>พุ่งขึ้นหน้าคลื่นเร็ว ๆ แล้วน้องจะลอยเอง · กลางอากาศ [[lr]] หมุน · [[ud]] ตีลังกา · [[space]] ค้าง จับกระดาน · [[cam]] สลับกล้อง", 11000);
        }).catch((e) => { console.error("[surf]", e); window.__ccsLastErr = String(e?.stack || e); if (ccsArc !== A) return; ccsArcEnd(); De("🌊 โหลดฉากทะเลไม่สำเร็จ ลองใหม่อีกครั้งนะ", 2600); });
      },
      step: seaStep,
      cleanup(A) {
        removeEventListener("keydown", A.onC, !0); removeEventListener("keyup", A.onC, !0); clearTimeout(A.tipT); bayAudio(A, !1);
        if (A.home) { const { parent, vis, pos, quat, surfing } = A.home, root = A.dog.root, u = A.dog.uni; (parent ?? K).add(root); root.visible = vis; root.position.copy(pos); root.quaternion.copy(quat); A.dog.surfing343 = surfing; u.uDeck343.value.set(0, 0); u.uHeadX.value = u.uHeadY.value = u.uHeadZ.value = 0; }
        for (const t of A.tex ?? []) t.dispose(); ccsSafe(wvEnd, A);
      },
    });
    if (ccsArc) { const A = ccsArc; A.onDown = () => { A.tap = A.usePtr ? performance.now() : 0; }; A.onUp = () => { if (A.tap && performance.now() - A.tap < 220) A.press[" "] = 1; A.tap = 0; }; }
  }
  // วางน้องบนหน้าคลื่นลูกที่เหมาะที่สุด (เริ่มเกม / หลังโดนคลื่นกลบ)
  function seaSpawn(A, first) {
    const W = A.W, r = A.r; if (first) { W.ct = 40; seaWaves(A, .001); const w = seaSlot(W, 0); w.go = 1; w.R = -30; w.A = 1.05; w.xp = W.px - 62; W.pz = r.p.z = 46; r.p.x = W.px; seaWaves(A, .001); }
    else { const i = Math.ceil((W.ct - r.p.z) / SEA.L - .1), zc = W.ct - i * SEA.L; r.p.z = zc + 24; }
    const q = seaAt(W, r.p.x, r.p.z, r.o ??= {}); r.p.y = q.y; r.yaw = Math.PI / 2 * (first || Math.random() < .5 ? 1 : -1); r.v.set(Math.sin(r.yaw) * 13, 0, 5); r.g = 1; r.air = r.spin = r.fl = r.spv = r.flv = r.grab = r.gt = r.bad = 0; r.dead = 0; r.safe = 3; A.cut = !0; A.wk.h.length = 0;
  }
  function seaInput(A) {
    const K1 = (k) => A.keys.has(k); let x = (K1("arrowright") ? 1 : 0) - (K1("arrowleft") ? 1 : 0), y = (K1("arrowup") ? 1 : 0) - (K1("arrowdown") ? 1 : 0), j1 = K1(" ");
    const gp = Array.from(navigator.getGamepads?.() ?? []).find((p) => p && p.connected); if (gp) { const ax = gp.axes[0] ?? 0, ay = gp.axes[1] ?? 0, b = (i) => !!gp.buttons[i]?.pressed; if (A.padA === void 0) { A.padA = b(0); A.padY = b(3); } if (Math.abs(ax) > .16) x += ax; if (Math.abs(ay) > .16) y -= ay; if (b(14)) x--; if (b(15)) x++; if (b(12) || b(7)) y++; if (b(13) || b(6)) y--; if (b(0)) { j1 = !0; if (!A.padA) A.press[" "] = 1; } A.padA = b(0); if (b(3) && !A.padY) A.flip(); A.padY = b(3); }
    if (A.usePtr && A.down && performance.now() - (A.tap || 0) > 120) { x += Math.max(-1, Math.min(1, A.cur.x * 1.7)); y += Math.max(-1, Math.min(1, (A.cur.y + .15) * 2)); }
    if (A.front) x = -x; const cl = (v) => Math.max(-1, Math.min(1, v)); return [cl(x), cl(y), j1];
  }
  const seaKm = (v) => v * 3.6;   // ความเร็วบนจอ (กม./ชม.)
  function seaStep(A, dt) {
    const r = A.r, W = A.W; if (!A.ready) return; if (A.warm > 0) { if (--A.warm === 0) { A.wrap.querySelector(".bayFade")?.classList.add("off"); A.clock = 0; } dt = Math.min(dt, .016); }
    dt = Math.min(dt, .05); A.clock += dt; const [ix, iy, hold] = A.done ? [0, 0, !1] : seaInput(A), hop = !A.done && A.press[" "]; A.press = {}; A.slow = Math.max(0, (A.slow ?? 0) - dt); const sdt = dt * (A.slow > 0 ? .45 : 1), n = Math.max(1, Math.ceil(sdt / .0085)), h = sdt / n;
    for (let i = 0; i < n; i++) { W.px = r.p.x; W.pz = r.p.z; W.vx = r.v.x; seaWaves(A, h); W.D = Math.max(215, Math.min(470, W.D - (r.dead ? 0 : r.v.z) * h)); W.D += (330 - W.D) * h * .02; seaMove(A, h, ix, iy, hold, hop && !i); }
    W.first = 0; W.px = r.p.x; W.pz = r.p.z; seaWaves(A, 0); seaPose(A, dt); ccsSafe(wvTick, A, dt); seaRules(A, dt);
  }
  // ----- ฟิสิกส์: แรงโน้มถ่วง + แรงดันจากผิวน้ำที่เคลื่อนเข้าฝั่ง + ใบครีบบังคับทิศ -----
  function seaMove(A, h, ix, iy, hold, hop) {
    const r = A.r, W = A.W, p = r.p, v = r.v, o = r.o ??= {}, st = (k) => Math.max(0, ccsSt(k) || 0) / 100;
    if (r.dead) { r.dead -= h; r.v.multiplyScalar(Math.exp(-h * 2)); p.x += v.x * h; p.z += (SEA.C * .55) * h; if (r.dead <= 0) A.left > 0 || A.done ? seaSpawn(A, 0) : (r.dead = .5); return; }
    r.safe = Math.max(0, r.safe - h); v.y -= (r.g ? SEA.G : 11) * h;
    if (r.g) {
      const sp0 = Math.hypot(v.x, v.z), tight = iy < -.2 ? 1.5 : 1, rate = ix * 2.35 * tight * (1 + .15 * st("bal")) * Math.min(1, .35 + sp0 / 12); r.turn += (rate - r.turn) * (1 - Math.exp(-h * 9)); r.yaw -= r.turn * h;
      const fx = Math.sin(r.yaw), fz = Math.cos(r.yaw), dn2 = fx * o.nx + fz * o.nz, F = seaMove.f ??= new H(); F.set(fx - o.nx * dn2, -o.ny * dn2, fz - o.nz * dn2).normalize(); r.f.copy(F);
      // บนหน้าคลื่น น้ำพาบอร์ดไปกับคลื่น: วัดความเร็วเทียบกับคลื่น น้องจึงเลาะหน้าคลื่นได้โดยไม่ถูกทิ้ง
      const fc = (o.back ? 0 : seaSm(.012, .09, 1 - o.ny)) * SEA.C; v.z -= fc; const vn = v.x * o.nx + v.y * o.ny + v.z * o.nz, vf = v.dot(F), S = seaMove.s ??= new H(); S.set(v.x - o.nx * vn - F.x * vf, v.y - o.ny * vn - F.y * vf, v.z - o.nz * vn - F.z * vf); const sl = S.length(), k = 1 - Math.exp(-h * (iy < -.2 ? 3.2 : 5.2)), lost = sl * k;
      v.addScaledVector(S, -k); if (sl > .01) v.addScaledVector(F, lost * .62 * Math.sign(vf || 1) * Math.min(1, sl / 6));   // เลี้ยวแล้วแรงไถลกลับเป็นความเร็ว
      const top = (iy > .2 ? 18.5 : iy < -.2 ? 6.5 : 13.5) * (1 + .12 * st("speed") + .015 * ccsPw7("speed")), vf2 = v.dot(F); if (vf2 < top) v.addScaledVector(F, Math.min(top - vf2, (iy > .2 ? 13 : 8) * h)); else v.addScaledVector(F, -(vf2 - top) * h * (iy < -.2 ? 1.3 : .10)); const V2 = v.length(); if (V2 > 30) v.multiplyScalar(1 - (V2 - 30) * h * .3);
      v.z += fc; r.fc = fc; r.slip = sl; if (hop) { v.x += o.nx * 1.5; v.y += 6.2; v.z += o.nz * 2; r.hop = .12; r.load = 1; }
    }
    p.x += v.x * h; p.y += v.y * h; p.z += v.z * h; seaAt(W, p.x, p.z, o); r.s = o.s; r.hop = Math.max(0, (r.hop ?? 0) - h);
    const gap = p.y - o.y, wn = SEA.C * o.nz, rel = v.x * o.nx + v.y * o.ny + v.z * o.nz - wn;
    if (r.g) {
      // หัวคลื่นชัน/ปากคลื่น: ผิวหายไปใต้บอร์ด → ลอย
      const lipUp = o.back && !r.wasBack && v.y > 4.5; r.wasBack = o.back;
      if (gap > 0 && !r.hop && gap < .30 && rel < 2.6 && !lipUp) { p.y = o.y; v.x -= o.nx * rel; v.y -= o.ny * rel; v.z -= o.nz * rel; }
      else if (gap <= 0 && !lipUp && !r.hop) { p.y = Math.abs(gap) > 1.2 ? p.y - gap * Math.min(1, h * 22) : o.y; if (rel < 0) { v.x -= o.nx * rel; v.y -= o.ny * rel; v.z -= o.nz * rel; } }
      else { r.g = 0; r.air = 0; r.h0 = o.y; r.top = 0; r.spin = r.spv = r.fl = r.flv = r.gt = 0; v.y = Math.min(v.y, 18.5); if (lipUp) p.y = Math.max(p.y, o.y + .05); r.big = v.y > 7; if (r.big) { v.y += .8; ke("pop"); const c = seaMove.c ??= new H(); for (let i = 0; i < 40; i++) { const e = Math.random(); bayDrop(A, c.set((Math.random() - .5) * .8 - v.x * .06 * e, p.y - .3 - e * 1.6, (Math.random() - .5) * .8 - v.z * .06 * e), v.x * (.1 + .5 * e) + (Math.random() - .5) * 5, v.y * (.15 + .75 * e), v.z * (.1 + .4 * e) + (Math.random() - .5) * 5, .5 + Math.random() * .7, .34 + .5 * Math.random()); } } }
    } else {
      r.air += h; r.top = Math.max(r.top, p.y - Math.max(0, Math.min(o.y, r.h0 * .3)));
      const ac = 22 * (1 + .25 * st("bal")); r.spv += (Math.abs(ix) > .15 ? -ix * ac * h : -r.spv * (1 - Math.exp(-h * 3.2))); r.spv = Math.max(-8.4, Math.min(8.4, r.spv)); r.spin += r.spv * h;
      if (Math.abs(iy) > .3) r.flv = Math.max(-7.6, Math.min(7.6, r.flv + iy * 24 * h)); else { const near = Math.round((r.fl + r.flv * .22) / (Math.PI * 2)) * Math.PI * 2, e = near - r.fl; r.flv += (Math.max(-7.2, Math.min(7.2, e * 7)) - r.flv) * (1 - Math.exp(-h * 12)); } r.fl += r.flv * h;
      r.gr = hold && r.air > .25 ? 1 : 0; if (r.gr) r.gt += h; v.x *= 1 - h * .02; v.z *= 1 - h * .02;
      if (gap <= 0 && (v.y < 2 || rel < 0) && r.air > .06) seaLand(A, o, rel);
    }
  }
  function seaLand(A, o, rel) {
    const r = A.r, v = r.v, p = r.p, err = Math.abs(ccsWrapA(r.fl)), hit = Math.max(0, -rel); p.y = o.y; v.x -= o.nx * Math.min(0, rel); v.y -= o.ny * Math.min(0, rel); v.z -= o.nz * Math.min(0, rel); r.g = 1; r.wasBack = o.back; r.load = Math.min(1.5, .4 + hit * .08); A.shake = Math.min(1, hit * .05);
    const c = seaLand.c ??= new H(), nd = Math.min(130, 16 + hit * 8 | 0);
    for (let i = 0; i < nd; i++) { const a = Math.random() * 6.283, w = Math.random(), e = (1.5 + hit * .62) * (.35 + .65 * w), up = (1.6 + hit * .52) * (1.15 - w) * (.5 + .5 * Math.random()); bayDrop(A, c.set(Math.cos(a) * (.4 + w), p.y + .05, Math.sin(a) * (.4 + w)), Math.cos(a) * e + v.x * .30, up, Math.sin(a) * e + v.z * .30, .45 + Math.random() * .75, .22 + Math.min(.75, .10 + hit * .035) * Math.random()); }
    if (r.air > .5) arSplash(Math.min(1, .25 + hit * .05)); if (err > 1.05 && r.air > .4) return seaWipe(A, "ลงผิดท่า!");
    if (Math.hypot(v.x, v.z) > 2) r.yaw = Math.atan2(v.x, v.z); if (r.air < .55) return;
    const deg = Math.round(Math.abs(r.spin) / Math.PI) * 180, fl = Math.round(Math.abs(r.fl) / (Math.PI * 2)), hm = r.top, names = []; if (fl) names.push((r.fl > 0 ? "ตีลังกาหน้า" : "ตีลังกาหลัง") + (fl > 1 ? " ×" + fl : "")); if (deg) names.push("หมุน " + deg); if (r.gt > .3) names.push("จับกระดาน"); if (!names.length) names.push(r.big ? "ลอยเหนือคลื่น" : "กระโดด");
    let pts = r.air * 90 + hm * 14 + deg / 180 * 130 + fl * 420 + r.gt * 170; const clean = hit < 6.5 && r.air > 1; pts *= Math.min(1, .30 + hm / 9); if (clean) pts *= 1.25; const real = fl || deg || r.gt > .3 || hm > 5; if (real) { A.combo++; A.comboT = 8; A.tricks++; A.b.trick++; } pts = Math.round(pts * (1 + .25 * Math.min(8, Math.max(0, A.combo - 1))) / 10) * 10; A.score += pts;
    Object.assign(A.b, { h: Math.max(A.b.h, hm), spin: Math.max(A.b.spin, deg), flip: A.b.flip + fl, combo: Math.max(A.b.combo, A.combo), air: Math.max(A.b.air, r.air), grab: A.b.grab + r.gt });
    bayPop(A, (clean && real ? "✨ " : "") + names.join(" + ") + "<small>สูง " + hm.toFixed(1) + " ม. · " + r.air.toFixed(1) + " วิ</small>+" + pts, pts > 700); ke(pts > 700 ? "coin" : "pop"); if (real) v.multiplyScalar(1.06);
  }
  function seaWipe(A, why) {
    const r = A.r; if (r.dead || r.safe > 0 && why !== "ลงผิดท่า!" || A.done) return; r.dead = 1.7; r.g = 1; r.air = 0; A.combo = 0; A.comboT = 0; r.tubeT = 0; ke("nope"); bayPop(A, "💦 " + why + "<small>เดี๋ยวน้องขึ้นบอร์ดใหม่</small>", !0); arSplash(.9); const c = new H(); for (let i = 0; i < 170; i++) { const a = Math.random() * 6.283, w = Math.random(); bayDrop(A, c.set(Math.cos(a) * (.4 + w), r.p.y + .2, Math.sin(a) * (.4 + w)), Math.cos(a) * (2 + w * 8), 1.5 + (1.2 - w) * 8 * Math.random(), Math.sin(a) * (2 + w * 8) + 4, .6 + Math.random() * .9, .4 + .7 * Math.random()); }
  }
  // ----- วางตัว กล้อง ละออง -----
  function seaPose(A, dt) {
    const r = A.r, W = A.W, p = r.p, v = r.v, U = A.U, o = r.o, V = seaPose.v ??= { f: new H(), u: new H(), x: new H(), m: new Oe(), q: new At(), q2: new At(), c: new H(), l: new H(), e: new H(), t: new H() };
    U.uX.value = p.x; U.uZ.value = p.z % 8192; U.uT.value = W.t; U.uSh.value = W.D; U.uFz.value = -1800 - SEA.L * 4.5 + ((W.ct - p.z) - Math.round((W.ct - p.z) / SEA.L) * SEA.L) + 14;
    // ทิศบอร์ด
    const lean = r.g ? Math.max(-1, Math.min(1, -r.turn * .42)) : Math.max(-1, Math.min(1, r.spv * .06)); r.lean += (lean - r.lean) * (1 - Math.exp(-dt * 8)); r.load *= Math.exp(-dt * 5);
    if (r.g) { V.u.set(o.nx, o.ny, o.nz); V.f.copy(r.f); V.f.addScaledVector(V.u, -V.f.dot(V.u)).normalize(); }
    else { const hs = Math.hypot(v.x, v.z); V.f.set(hs > 1 ? v.x : Math.sin(r.yaw), Math.max(-8, Math.min(9, v.y)) * .55, hs > 1 ? v.z : Math.cos(r.yaw)).normalize(); V.u.set(0, 1, 0).addScaledVector(V.f, -V.f.y).normalize(); }
    V.x.crossVectors(V.u, V.f).normalize(); V.u.crossVectors(V.f, V.x).normalize(); if (r.g) V.u.addScaledVector(V.x, r.lean * .55).normalize(), V.x.crossVectors(V.u, V.f).normalize(); V.m.makeBasis(V.x, V.u, V.f); V.q.setFromRotationMatrix(V.m);
    r.qb ??= V.q.clone(); if (A.cut) r.qb.copy(V.q); r.qb.slerp(V.q, 1 - Math.exp(-dt * (r.g ? 15 : 7))); V.q2.copy(r.qb);
    if (!r.g || Math.abs(r.sp2 ?? 0) > .01) { if (!r.g) { r.sp2 = r.spin; r.fl2 = r.fl; } else { r.sp2 = ccsWrapA(r.sp2) * Math.exp(-dt * 7); r.fl2 = 0; } V.q2.multiply(new At().setFromAxisAngle(V.e.set(0, 1, 0), r.sp2)); if (r.fl2) V.q2.multiply(new At().setFromAxisAngle(V.e.set(1, 0, 0), r.fl2)); if (r.gr && !r.g) V.q2.multiply(new At().setFromAxisAngle(V.e.set(0, 0, 1), .38)); }
    const B = A.board, root = A.dog.root, uni = A.dog.uni, show = !r.dead; B.visible = root.visible = show; V.u.set(0, 1, 0).applyQuaternion(V.q2); V.t.set(0, 1, 0).applyQuaternion(r.qb);
    B.position.set(0, p.y, 0); if (r.g) B.position.addScaledVector(V.u, .11); else B.position.addScaledVector(V.t, .62).addScaledVector(V.u, -.50); B.quaternion.copy(V.q2); root.position.copy(B.position); root.quaternion.copy(V.q2); A.pos ??= new H(); A.pos.set(0, p.y, 0);
    A.dog.surfing343 = !0; A.dog.body.position.set(0, 0, 0); A.dog.body.rotation.set(0, 0, 0); A.dog.body.scale.set(1, 1, 1); uni.uSeat345.value = 0; for (const k of ["uAmp", "uFootOn", "uGal", "uFlop", "uPawF", "uGreeting"]) if (uni[k]) uni[k].value = 0; uni.uPawLift.value.set(0, 0, 0, 0); uni.uHindLift.value.set(0, 0, 0, 0); uni.uGnd.value.set(0, A.dog.poseMesh.scale.y, 0, 0);
    r.hy = (r.hy ?? 0) + ((r.g ? -r.turn * .13 : r.spv * .07) - (r.hy ?? 0)) * (1 - Math.exp(-dt * 6)); uni.uHeadX.value = r.g ? -.10 + .05 * Math.sin(A.clock * 2.3) : -.05 + .18 * (r.gr ? 1 : 0); uni.uHeadY.value = r.hy; uni.uHeadZ.value = .14 * r.lean; uni.uDeck343.value.set(r.lean, .05 + .09 * r.tube + .08 * r.load + .06 * Math.abs(r.lean) + (r.g ? 0 : .05 + .07 * (r.gr ? 1 : 0)));
    // ละอองจากขอบบอร์ด: เลี้ยวแรงพุ่งเป็นพัดสูง
    const sp = v.length(); r.sp = sp; if (show && r.g) { const cut = Math.min(1.6, Math.abs(r.turn) * .42 + Math.min(1, (r.slip ?? 0) * .12)), rate = (30 + 170 * cut) * Math.min(1, sp / 12); r.em = (r.em ?? 0) + rate * dt; const sd = Math.sign(r.turn) || (Math.random() < .5 ? 1 : -1); for (; r.em > 1; r.em--) { const w = .3 + cut, a = Math.random(); V.c.set(0, p.y + .05, 0).addScaledVector(V.f, -.7 + Math.random() * .5).addScaledVector(V.x, sd * .16); V.e.copy(V.x).multiplyScalar(sd * (.8 + 5.5 * cut * a)).addScaledVector(v, .16 + .22 * Math.random()).addScaledVector(V.t, .8 + (1.2 + 5.6 * cut) * Math.random()); bayDrop(A, V.c, V.e.x + (Math.random() - .5) * w * 2, V.e.y, V.e.z + (Math.random() - .5) * w * 2, .45 + .75 * Math.random() * w, .35 + 1.5 * cut * Math.random()); } }
    seaDrops(A, dt); seaWake(A, dt, V.f);
    { const S = A.shd, hh = Math.max(0, p.y - o.y); S.visible = show && !r.g && hh > .15; if (S.visible) { V.e.set(o.nx, o.ny, o.nz).normalize(); S.position.set(0, o.y + .05, 0).addScaledVector(V.e, .04); S.quaternion.setFromUnitVectors(V.t.set(0, 1, 0), V.e); S.rotateY(r.yaw); S.scale.set(.75 + .05 * hh, 1, 1.25 + .05 * hh); S.material.uniforms.uA.value = .62 / (1 + .05 * hh); } }
    // ----- กล้อง: ตามหลังระยะไกลพอเห็นทั้งคลื่น · ลอยอยู่ = มองลงนิดหน่อยให้เห็นทะเลข้างล่างว่าสูงแค่ไหน -----
    const C = A.cam, vz2 = v.z - (r.g ? r.fc ?? 0 : 0), hs = Math.hypot(v.x, vz2), hv = hs > 3 ? Math.atan2(v.x, vz2) : r.yaw; r.cy ??= hv; if (A.cut) r.cy = hv; const ay = ccsWrapA(hv - r.cy); if (!r.dead) r.cy += ay * (1 - Math.exp(-dt * (r.g ? 2.6 : 1.1))); const sx = Math.sin(r.cy), sz = Math.cos(r.cy), fr = A.front ? -1 : 1, ar = r.ca = (r.ca ?? 0) + ((r.g ? 0 : 1) - (r.ca ?? 0)) * (1 - Math.exp(-dt * 2.4)), tb = r.tube, por = C.aspect < 1 ? 1.35 : 1;
    const dist = (5.0 + .075 * sp + 1.1 * ar - 1.2 * tb) * por, hy = 2.0 + .5 * ar - .9 * tb; V.c.set(-sx * dist * fr, p.y + hy, -sz * dist * fr); V.l.set(sx * 3.2 * fr * (1 - ar), p.y + 1.0 - .55 * ar, sz * 3.2 * fr * (1 - ar));
    const it = A.clock < 4.6 && !A.done && A.intro !== 0 ? A.clock / 4.6 : 1; if (it < 1) { const k = seaSm(.42, 1, it); V.e.set(sz * -4 + 13 - 9 * it, p.y + 4.2 - 1.5 * it, 15 - 4 * it); V.c.lerpVectors(V.e, V.c, k); V.e.set(0, p.y + 2.4, -2); V.l.lerpVectors(V.e, V.l, k); }
    if (r.dead) { V.c.set(-sx * 13, p.y + 6.5, -sz * 13 + 6); V.l.set(0, p.y + 1, 0); }
    // ในอุโมงค์/ใกล้หัวม้วน: กล้องอยู่กลางท่อน้ำหลังน้อง ไม่ทะลุผนังหรือปากคลื่น
    const tq = r.g && !r.dead && !o.back && o.zl < 8.5 ? 1 - seaSm(13, 30, o.s) : 0; r.tq = A.cut ? tq : (r.tq ?? 0) + (tq - (r.tq ?? 0)) * (1 - Math.exp(-dt * 5));
    if (r.tq > .01) { const w = o.w, dir = Math.sign(sx * fr) || 1; let cx = -dir * 5.4; for (let i = 0; i < 6 && seaS(w, p.x + cx) < -9; i++) cx *= .82; const cs = seaS(w, p.x + cx), a = o.a, zz = (-.9 + .10 * Math.max(0, cs)) * a, k = seaSm(0, 1, r.tq), wz = o.zc + seaBend(p.x + cx) + zz - p.z; V.e.set(cx, 2.35 * a + .25 * Math.max(0, p.y - 1.5), wz); V.c.lerp(V.e, k); V.e.set(dir * 5, 1.5 + p.y * .55, o.zc + seaBend(p.x + dir * 5) - p.z + Math.min(3.6, .2 + .10 * Math.max(0, seaS(w, p.x + dir * 5))) * a); V.l.lerp(V.e, k * .8); }
    // ชดเชยการเลื่อนจุดกำเนิดตามตัวน้อง (กล้องอยู่ในพิกัดน้อง) → หน่วงเฉพาะมุม
    const kc = A.cut || it < 1 ? 1 : 1 - Math.exp(-dt * 7.5); r.co ??= V.c.clone().setY(V.c.y - p.y); V.e.copy(V.c).setY(V.c.y - p.y); r.co.lerp(V.e, kc); r.cl ??= V.l.clone().setY(V.l.y - p.y); V.e.copy(V.l).setY(V.l.y - p.y); r.cl.lerp(V.e, kc); r.py ??= p.y; r.py = A.cut ? p.y : r.py + (p.y - r.py) * (1 - Math.exp(-dt * (r.g ? 9 : 14)));
    C.position.set(r.co.x, r.co.y + r.py, r.co.z); V.l.set(r.cl.x, r.cl.y + r.py, r.cl.z); const co = seaPose.o ??= {}; seaAt(W, p.x + C.position.x, p.z + C.position.z, co); const lo = co.y + (tb > .3 ? .55 : 1.0); let need = Math.max(0, lo - C.position.y); if (!r.dead && r.tq < .4) for (const f of [.3, .55, .78]) { const q = seaAt(W, p.x + C.position.x * (1 - f), p.z + C.position.z * (1 - f), seaPose.o2 ??= {}), ly = C.position.y + (p.y + .9 - C.position.y) * f; need = Math.max(need, Math.min(9, (q.y + .25 - ly) / (1 - f))); }   // คลื่นบังน้อง → ยกกล้องข้าม
    r.cu = A.cut ? need : (r.cu ?? 0) + (need - (r.cu ?? 0)) * (1 - Math.exp(-dt * (need > (r.cu ?? 0) ? 9 : 3))); C.position.y += Math.max(r.cu, Math.max(0, lo - C.position.y) - .6);
    if (r.tq > .4 && !co.back) C.position.y = Math.min(C.position.y, Math.max(co.y + .6, 5.4 * co.a));
    A.shake = Math.max(0, (A.shake ?? 0) - dt * 2.4); if (A.shake) { const q = A.shake * A.shake * .5; C.position.x += (Math.random() - .5) * q; C.position.y += (Math.random() - .5) * q; } A.cut = !1; C.lookAt(V.l); C.rotateZ(-r.lean * .10 * fr * (r.g ? 1 : .3)); const fov = (C.aspect < 1 ? 80 : 62) + Math.min(16, Math.max(0, sp - 10) * .95) + 9 * tb; C.fov += (fov - C.fov) * Math.min(1, dt * 4); C.updateProjectionMatrix(); C.updateMatrixWorld(); A.uPx.value = dn.domElement.height / (2 * Math.tan(C.fov * Math.PI / 360));
    const L = BAY_HILL[2], k0 = Math.floor((p.x - 900) / L); for (const m of A.hills) m.position.set((k0 + m.userData.k) * L - p.x, 1.5, W.D + 78); A.isle.position.set(1700 - (p.x * .10) % 260, -6, -820); seaRingTick(A, dt); bayAudio(A, !0);
  }
  function seaDrops(A, dt) { const D = A.dr, dx = A.r.p.x - (A.dx ?? A.r.p.x), dz = A.r.p.z - (A.dz ?? A.r.p.z); A.dx = A.r.p.x; A.dz = A.r.p.z;
    for (let i = 0; i < D.N; i++) { const v = D.v[i], k = i * 3; if (v.t >= v.l) { D.da[k] = 0; continue; } v.t += dt; const dg = Math.exp(-dt * 1.5); v.x *= dg; v.z *= dg; v.y = v.y * Math.exp(-dt * .9) - 6.5 * dt; D.dp[k] += v.x * dt - dx; D.dp[k + 1] += v.y * dt; D.dp[k + 2] += v.z * dt - dz; const t = Math.min(1, v.t / v.l); D.da[k] = Math.min(1, t * 14) * Math.pow(1 - t, 1.15) * .86; D.da[k + 2] = D.da[k + 2] % 1 + Math.floor(t * 63); D.da[k + 1] = v.s * (.8 + 3.0 * Math.sqrt(t)); }
    D.dg.attributes.position.needsUpdate = D.dg.attributes.aA.needsUpdate = !0; }
  function seaWake(A, dt, f, K2 = A.wk, r = A.r) {
    const h = K2.h, p = r.p, og = A.r.p, W = A.W; if (!r.dead && (K2.next -= dt) <= 0) { K2.next = .05; h.unshift({ x: p.x - f.x * .5, z: p.z - f.z * .5, nx: f.z, nz: -f.x, t: 0, a: r.g ? 1 : 0, c: Math.min(1, Math.abs(r.turn) * .4), d: (K2.d = (K2.d ?? 0) + r.sp * .05) }); if (h.length > K2.n - 1) h.pop(); }
    const o = seaWake.o ??= {}; for (let i = 0; i < K2.n; i++) { const e = i ? h[Math.min(i - 1, h.length - 1)] : { x: p.x, z: p.z, nx: f.z, nz: -f.x, t: 0, a: r.g ? 1 : 0, c: 0, d: K2.d ?? 0 }, q = i * 9; if (!e || i > h.length) { K2.a[q] = K2.a[q + 3] = K2.a[q + 6] = 0; for (let k = 0; k < 9; k++) K2.p[q + k] = K2.p[q - 9 + k]; continue; }   // v389: จุดที่ยังไม่ใช้ เกาะจุดก่อนหน้าไว้ ไม่ลากเป็นเส้นยาวขึ้นฟ้าหลังขึ้นบอร์ดใหม่
      if (i) e.t += dt; const w = .20 + Math.min(1.9, e.t * (.75 + .9 * e.c)), al = r.dead ? 0 : e.a * Math.max(0, 1 - e.t / 4.3); for (let k = 0; k < 3; k++) { const x = e.x + e.nx * (k - 1) * w, z = e.z + e.nz * (k - 1) * w; (al > 0 || e.t < 4.3) && seaAt(W, x, z, o); K2.p[q + k * 3] = x - og.x + (o.nx || 0) * .03; K2.p[q + k * 3 + 1] = (o.y || 0) + .03; K2.p[q + k * 3 + 2] = z - og.z + (o.nz || 0) * .03; K2.a[q + k * 3] = al; K2.a[q + k * 3 + 1] = k - 1; K2.a[q + k * 3 + 2] = e.d; } }
    K2.g.attributes.position.needsUpdate = K2.g.attributes.aW.needsUpdate = !0;
  }
  // ----- ห่วงทองลอยเหนือยอดคลื่น: พุ่งขึ้นไปลอด -----
  function seaRings(A) {
    const env = arCupEnv(), gm = new X({ color: 0xffc23c, metalness: .85, roughness: .18, envMap: env, envMapIntensity: 1.5, emissive: 0xff9a1a, emissiveIntensity: .55 }), g = xtMerge([[new vt(2.1, .16, 14, 60)], [new vt(1.86, .045, 8, 60)]]), pg = new J(), s1 = new we(1, 16, 12); for (const [x, y, sx, sy] of [[0, -.22, .46, .37], [-.56, .14, .17, .24], [-.20, .46, .17, .25], [.20, .46, .17, .25], [.56, .14, .17, .24]]) { const m = new R(s1, gm); m.position.set(x, y, 0); m.scale.set(sx, sy, .10); pg.add(m); }
    A.rings = Array.from({ length: 5 }, (_, k) => { const m = new J(), a = new R(g, gm), b = pg.clone(); b.scale.setScalar(.62); m.add(a, b); const hl = new zi(new vi({ map: CC, color: 0xffb648, transparent: !0, opacity: .55, depthWrite: !1, blending: $i })); hl.scale.setScalar(8); m.add(hl); m.visible = !1; A.scene.add(m); return { m, paw: b, hl, on: 0, k, i: null, w: 0 }; });
  }
  function seaRingTick(A, dt) {
    const W = A.W, p = A.r.p, o = seaRingTick.o ??= [0, 0]; for (const q of A.rings) {
      if (q.pop > 0) { q.pop -= dt; q.m.scale.setScalar(1 + (0.5 - q.pop) * 3); q.hl.material.opacity = q.pop * 2; q.m.visible = q.pop > 0; if (q.pop <= 0) q.on = 0; continue; }
      if (q.on) { const w = seaSlot(W, q.i), zc = W.ct - q.i * SEA.L; if (!w || w.i !== q.i || zc - W.pz > 90 || Math.abs(q.x - p.x) > 260 || seaS(w, q.x) < -20) { q.on = 0; q.m.visible = !1; continue; } seaCrest(W, w, q.x, zc, o); const y = o[1] + q.y, z = o[0] - q.z; q.m.position.set(q.x - p.x, y, z - p.z); q.m.rotation.y = q.ry; q.paw.rotation.y += dt * 2.2; q.m.scale.setScalar(1); q.hl.material.opacity = .42 + .16 * Math.sin(W.t * 3 + q.k); q.m.visible = !0; const d = Math.hypot(q.x - p.x, (y - p.y - .6), z - p.z); if (d < 2.9 && !A.done && !A.r.dead) { q.pop = .5; A.b.ring++; A.score += 300; A.left += 3; A.comboT = Math.max(A.comboT, 6); ke("coin"); bayPop(A, "🏅 ลอดห่วงทอง<small>+3 วินาที</small>+300", !1); } }
      else if ((q.w -= dt) <= 0) { q.w = .6 + q.k * .25; const i = Math.round((W.ct - W.pz) / SEA.L) + (q.k % 2 ? 1 : (W.ct - Math.round((W.ct - W.pz) / SEA.L) * SEA.L - W.pz < -8 ? 0 : 1)), w = seaSlot(W, i); if (!w || w.i !== i || w.A < .7) continue; const x = p.x + W.vx * 2.4 + (Math.random() - .5) * 90; if (seaS(w, x) < 22 || A.rings.some((e) => e !== q && e.on && Math.abs(e.x - x) < 16)) continue; q.on = 1; q.i = i; q.x = x; q.y = 2.6 + Math.random() * 4.4; q.z = 1 + Math.random() * 7; q.ry = (Math.random() - .5) * .9; }
    }
  }
  // ----- กติกา คะแนน คอมโบ ภารกิจ -----
  function seaRules(A, dt) {
    const r = A.r, o = r.o, b = A.b; if (!A.done && !r.dead) {
      const inT = r.g && !o.back && o.s < 13 && o.s > -30 && o.zl < 7.2 && o.y < 6.8 ? 1 : 0; r.tube += (inT - r.tube) * (1 - Math.exp(-dt * 6)); if (inT) { r.tubeT += dt; b.tube = Math.max(b.tube, r.tubeT); A.score += dt * (160 + 60 * Math.min(4, r.tubeT)) * (1 + .25 * Math.min(8, Math.max(0, A.combo - 1))); A.comboT = Math.max(A.comboT, 5); if (r.tubeT > .4 && !r.said) { r.said = 1; bayPop(A, "🌀 เข้าอุโมงค์คลื่น!", !0); ke("heart"); } } else if (r.tubeT) { if (o.s > 15 || !r.g) { if (r.tubeT > .9) { const q = Math.round(r.tubeT * 22) * 10; A.combo++; A.comboT = 8; b.combo = Math.max(b.combo, A.combo); A.score += q; bayPop(A, "✨ ออกจากอุโมงค์ " + r.tubeT.toFixed(1) + " วิ<small>คอมโบ ×" + A.combo + "</small>+" + q, !0); ke("coin"); } r.tubeT = 0; r.said = 0; } }
      // ปากคลื่นฟาด / จมในกำแพงฟอง
      if (r.g && !r.safe) { const lipZ = seaZs(seaTab(o.s, SEA_RL - 1, 0), o.a), lipY = seaTab(o.s, SEA_RL - 1, 1) * o.a; if (!o.back && o.s < 19 && o.s > -26 && lipY < o.y + .9 && Math.abs(o.zl - lipZ) < .9) seaWipe(A, "โดนปากคลื่นฟาด!"); r.bad = !o.back && o.s < -30 && o.zl < 11 && o.zl > -9 ? r.bad + dt : Math.max(0, r.bad - dt); if (r.bad > .45) seaWipe(A, "โดนคลื่นกลบ!"); }
      A.score += dt * r.sp * .9; b.v = Math.max(b.v, seaKm(r.sp));
      if (A.combo) { A.comboT -= r.g ? dt : 0; if (A.comboT <= 0) A.combo = 0; }
    } else r.tube *= Math.exp(-dt * 4);
    if (!A.done) A.left -= dt;
    for (const q of A.quest) if (!q.ok && !A.done && b[q.k] >= q.g) { q.ok = 1; A.score += 800; bayPop(A, "🎯 ภารกิจสำเร็จ!<small>" + q.n + "</small>+800", !0); ke("coin"); A.qd = ""; }
    if ((A.hudT = (A.hudT ?? 0) - dt) <= 0) {
      A.hudT = .1; const w = (s) => A.wrap.querySelector(s), fm = (q) => (q.g >= 4 && q.k !== "tube" && q.k !== "air" ? Math.floor(Math.min(q.g, b[q.k])) : Math.min(q.g, b[q.k]).toFixed(q.u === "วิ" ? 1 : 0)), h = A.quest.map((q) => '<div class="' + (q.ok ? "ok" : "") + '">' + (q.ok ? "✅" : "🎯") + " " + q.n + (q.ok ? "" : " <em>" + fm(q) + "/" + q.g + "</em>") + "</div>").join(""); if (h !== A.qd) w(".seaQ").innerHTML = A.qd = h;
      w(".seaV b").textContent = Math.round(seaKm(r.dead ? 0 : r.sp)); const c = w(".seaC"); c.hidden = A.combo < 2; if (A.combo > 1) { c.firstChild.textContent = "คอมโบ ×" + A.combo; c.querySelector("i").style.width = Math.max(0, Math.min(100, A.comboT / 8 * 100)) + "%"; }
      A.status.textContent = "⭐ " + Math.floor(A.score).toLocaleString("en-US") + " · ⏱ " + Math.max(0, Math.ceil(A.left)) + " วิ" + (r.tubeT > .3 ? " · 🌀 " + r.tubeT.toFixed(1) + " วิ" : !r.g && r.air > .4 ? " · 🚀 " + r.top.toFixed(0) + " ม." : "");
    }
    if (!A.done && A.left <= 0 && r.g && !r.dead) bayFinish(A);
  }
  function bayFinish(A) {
    const b = A.b, sc = Math.floor(A.score), rec = z.surfSea ??= { best: 0, day: -1 }, nb = sc > rec.best; if (nb) rec.best = sc; const q = A.quest.filter((e) => e.ok).length, ok = sc >= BAY_GOAL, pay = ok && rec.day !== z.day, coin = 150 + q * 50; if (pay) { rec.day = z.day; z.money += coin; ccsPay7("surf", coin, 2); Ei(); ke("coin"); } _t(z);
    ccsArcFinish(A, ok ? "🏄 เจ้าแห่งคลื่นยักษ์!" : "🌊 คลื่นวันนี้สุดยอด!", ["คะแนน <em>" + sc.toLocaleString("en-US") + "</em>" + (nb ? " · 🏆 สถิติใหม่!" : " · สถิติ " + rec.best.toLocaleString("en-US")), "🚀 สูงสุด " + b.h.toFixed(1) + " ม. · 🔄 " + b.spin + "° · 🌀 อุโมงค์ " + b.tube.toFixed(1) + " วิ · 🏅 " + b.ring + " ห่วง", "🎯 ภารกิจสำเร็จ " + q + "/3 · คอมโบสูงสุด ×" + Math.max(1, b.combo), pay ? "ได้รางวัลวันนี้ " + coin + "💰" : ok ? "วันนี้รับรางวัลไปแล้ว เล่นเอาสนุกได้" : "ทำให้ได้ " + BAY_GOAL.toLocaleString("en-US") + " คะแนนเพื่อรับ 150💰 และภารกิจละ 50💰 (วันละครั้ง)"], null);
  }

  function bayTip(A, html, ms) { const h = A.wrap.querySelector(".mgHelp"); h.innerHTML = '<div class="mgTip">' + kyH(html) + "</div>"; clearTimeout(A.tipT); A.tipT = setTimeout(() => h.querySelector(".mgTip")?.classList.add("fade"), ms); }
  // ป้ายคะแนนลอย — ทีละอัน อันใหม่แทนอันเก่า ไม่ซ้อนกัน
  function bayPop(A, txt, big) { A.wrap.querySelector(".bayPops").innerHTML = '<div class="bayPop' + (big ? " big" : "") + '">' + kyH(txt) + "</div>"; }
  // ---------- 🏄 ราวกระดานโต้คลื่นบนหาด (ทางเข้า) ----------
  const BAY_RACK = { x: 11.64, z: Rt - 11.23 };
  function bayRack() {
    if (bayRack.g) return;
    ccsSafe(surfBuild403);
    const g = bayRack.g = new J(), wood = ccsArcMat(0x8a5c36, .78), dark = ccsArcMat(0x5d3a22, .8);
    const bar = (w, h, d, x, y, zz, rx = 0, rz = 0, m = wood) => { const b = ccsArcMesh(g, new ee(w, h, d), m, x, y, zz); b.rotation.set(rx, 0, rz); return b; };
    for (const x of [-1.15, 1.15]) { bar(.11, 2.5, .11, x, 1.2, 0, 0, 0, dark); bar(.07, .95, .07, x, .42, .28, -.62); }
    bar(2.5, .08, .09, 0, 1.12, .07); bar(2.5, .08, .16, 0, .30, .12);
    // กระดานสามแบบ ลายวาดเอง
    const paint = [["#fff2d2", "#ff6a4a", "#0ba7aa"], ["#19b5b8", "#fff4d6", "#0a6f86"], ["#ffd34f", "#ff7f50", "#fff6df"]];
    paint.forEach((c, k) => {
      const tx = ccsArcTex(256, 512, (q, w, h) => {
        q.fillStyle = c[0]; q.fillRect(0, 0, w, h); q.fillStyle = c[1];
        if (k === 0) { q.fillRect(w * .30, 0, w * .11, h); q.fillStyle = c[2]; q.fillRect(w * .59, 0, w * .11, h); }
        else if (k === 1) { q.beginPath(); q.moveTo(0, h * .62); for (let x = 0; x <= w; x += 4) q.lineTo(x, h * .60 + Math.sin(x / w * Math.PI * 3) * 20); q.lineTo(w, h * .74); for (let x = w; x >= 0; x -= 4) q.lineTo(x, h * .70 + Math.sin(x / w * Math.PI * 3 + .4) * 20); q.fill(); q.fillStyle = c[2]; q.fillRect(0, h * .80, w, h * .2); }
        else { q.beginPath(); q.arc(w / 2, h * .36, w * .24, 0, 7); q.fill(); q.fillStyle = c[2]; for (let i = 0; i < 4; i++) q.fillRect(0, h * (.60 + i * .055), w, h * .022); }
      });
      const geo = new we(1, 24, 32), ps = geo.attributes.position, uv = geo.attributes.uv;
      for (let i = 0; i < ps.count; i++) { const x = ps.getX(i), y = ps.getY(i), zz = ps.getZ(i); uv.setXY(i, x * .5 + .5, y * .5 + .5); ps.setXYZ(i, x * .27 * (1 - .10 * y), y * 1.02, zz * .045); }
      geo.computeVertexNormals();
      const b = ccsArcMesh(g, geo, new X({ map: tx, roughness: .35 }), -.72 + k * .72, 1.06, .19); b.rotation.x = -.10;
    });
    // ป้ายไม้วาดคลื่น (อ่านได้ทั้งสองด้าน)
    const sg = ccsArcTex(768, 256, (q, w, h) => {
      const sk = q.createLinearGradient(0, 0, 0, h); sk.addColorStop(0, "#3f8fdc"); sk.addColorStop(1, "#d3effa"); q.fillStyle = sk; q.fillRect(0, 0, w, h);
      q.fillStyle = "#3f7d3a"; q.beginPath(); q.moveTo(w * .62, h * .72); q.lineTo(w * .74, h * .30); q.lineTo(w * .80, h * .46); q.lineTo(w * .88, h * .22); q.lineTo(w * 1.02, h * .72); q.fill();
      q.fillStyle = "#12a7ab"; q.beginPath(); q.moveTo(0, h); q.lineTo(0, h * .34); q.bezierCurveTo(w * .10, h * .08, w * .24, h * .12, w * .27, h * .42); q.bezierCurveTo(w * .22, h * .30, w * .15, h * .34, w * .16, h * .52); q.bezierCurveTo(w * .18, h * .76, w * .42, h * .74, w, h * .70); q.lineTo(w, h); q.fill();
      q.strokeStyle = "#fff"; q.lineWidth = 9; q.lineCap = "round"; q.beginPath(); q.moveTo(2, h * .33); q.bezierCurveTo(w * .10, h * .08, w * .24, h * .12, w * .27, h * .42); q.stroke();
      q.textAlign = "center"; q.textBaseline = "middle"; q.font = "800 88px Mitr,sans-serif"; q.lineWidth = 16; q.lineJoin = "round"; q.strokeStyle = "#0c4a58"; q.strokeText("อ่าวคลื่นใหญ่", w * .60, h * .50); q.fillStyle = "#fff"; q.fillText("อ่าวคลื่นใหญ่", w * .60, h * .50);
    });
    const sm = new X({ map: sg, roughness: .6, emissiveMap: sg, emissive: 0xffffff, emissiveIntensity: .22 });
    bar(2.62, .92, .07, 0, 2.62, 0, 0, 0, dark);
    for (const sd of [1, -1]) { const p = ccsArcMesh(g, new Te(2.5, .82), sm, 0, 2.62, sd * .04); p.rotation.y = sd > 0 ? 0 : Math.PI; }
    g.position.set(BAY_RACK.x, .02, BAY_RACK.z); g.rotation.y = Math.PI; g.traverse((o) => { o.isMesh && (o.castShadow = o.receiveShadow = !0); });
    K.add(g); pt.push({ x: BAY_RACK.x, z: BAY_RACK.z, hw: 1.32, hd: .44 });
  }
  function bayAction(p) {
    if (Se || j.sleeping || ho || ccsLookout) return !1;
    const ticket=Math.hypot(p.x-surfBooth403.x,p.z-surfBooth403.z+1.15);
    const rack=Math.hypot(p.x-BAY_RACK.x,p.z-BAY_RACK.z+.52);
    if(p.z<surfBooth403.z-.85&&ticket<1.88&&ticket<=rack){
      nt(z.surfTicket403?"มีตั๋วแล้ว · เลือกบอร์ดข้างซุ้ม":day403("surf")?"🎟 ซื้อตั๋วเซิร์ฟ 50 เหรียญ":"ปิดซุ้ม · 08:00–24:00",surfBuy403);return true;
    }
    if(p.z<BAY_RACK.z&&rack<1.88){bayLoad().catch(()=>{});nt("🏄 โต้คลื่นที่อ่าวคลื่นใหญ่",baySurfGame);return true;}
    if (surf343.active && surfReady343(p)) { nt("🌊 ไปอ่าวคลื่นใหญ่", baySurfGame); return !0; }
    return !1;
  }
