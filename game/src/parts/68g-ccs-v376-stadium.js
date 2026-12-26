  // ===== v376: สนามฟุตบอลใหม่ — หญ้าสนามจริงตัดลาย เส้นสีขาวคม ป้ายสปอนเซอร์จอ LED รอบสนาม อัฒจันทร์ที่นั่ง 2 แถวรอบทิศ ซุ้มม้านั่งสำรอง ธงมุม =====
  const STD = { u: { uT: { value: 0 }, uL: { value: 1 }, uF: { value: 0 } }, G: [], fl: [], seat: [], hx: 19.4, hz: 14.24, gap: 2.05 };
  // ---------- หญ้าสนาม: ลายตัดหญ้า ใบหญ้าละเอียด รอยสึกหน้าประตู เส้นสนามคำนวณในการ์ดจอ (คมทุกระยะ) ----------
  function stdPitch() {
    const m = new X({ color: 0xffffff, roughness: .93, metalness: 0 }); m.name = "stdPitch"; m.userData.noWL = 1;
    m.onBeforeCompile = (sh) => {
      sh.uniforms.uF = STD.u.uF; sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nvarying vec2 vPg;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvPg=position.xz;");
      sh.fragmentShader = sh.fragmentShader.replace("#include <common>", `#include <common>
varying vec2 vPg;uniform float uF;
float sh1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float sn1(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(sh1(i),sh1(i+vec2(1,0)),f.x),mix(sh1(i+vec2(0,1)),sh1(i+vec2(1,1)),f.x),f.y);}
float sBox(vec2 p,vec2 b){vec2 d=abs(p)-b;return abs(length(max(d,0.))+min(max(d.x,d.y),0.));}
float sLine(vec2 p){
  vec2 a=abs(p);float d=sBox(p,vec2(${Yc.toFixed(3)},${(12).toFixed(3)}));
  if(a.y<12.)d=min(d,a.x);
  d=min(d,abs(length(p)-3.60));d=min(d,max(0.,length(p)-.10));
  vec2 g=vec2(${Yc.toFixed(3)}-a.x,a.y);                         // ระยะจากเส้นประตู
  if(g.x>=0.){
    if(g.y<=6.80)d=min(d,abs(g.x-8.30));if(g.x<=8.30)d=min(d,abs(g.y-6.80));
    if(g.y<=3.70)d=min(d,abs(g.x-2.90));if(g.x<=2.90)d=min(d,abs(g.y-3.70));
    d=min(d,max(0.,length(g-vec2(6.50,0.))-.09));
    if(g.x>8.30)d=min(d,abs(length(g-vec2(6.50,0.))-3.20));
    if(a.y<12.)d=min(d,abs(length(vec2(g.x,12.-a.y))-.75));
  }
  return d;
}`).replace("#include <color_fragment>", `#include <color_fragment>
{ vec2 p=vPg; float px=max(length(dFdx(p)),length(dFdy(p)));
  float bx=p.x/3.098, s=smoothstep(-.03,.03,sin(bx*3.14159265)*.32), bz=smoothstep(-.03,.03,sin(p.y/3.0*3.14159265)*.32);
  float dir=s*2.-1.;                                                   // หญ้าล้มคนละทางตามรอยรถตัด
  float n1=sn1(p*1.3+7.),n2=sn1(p*4.7),fd=1.-smoothstep(.006,.045,px),ff=1.-smoothstep(.002,.012,px);
  float bl=sn1(vec2(p.x*62.+dir*p.y*9.,p.y*17.))*.6+sn1(vec2(p.x*121.-dir*p.y*21.,p.y*37.+3.))*.4;
  float fi=sn1(vec2(p.x*260.+dir*p.y*30.,p.y*74.));
  vec3 g=mix(vec3(.040,.128,.020),vec3(.080,.205,.030),s*.82+bz*.18);
  g*=.86+.28*n1*(.6+.4*n2); g*=1.+fd*(bl-.5)*.62+ff*(fi-.5)*.55; g=mix(g,g*vec3(1.25,1.08,.80),smoothstep(.62,.9,n2)*.35);
  vec2 q=vec2(${Yc.toFixed(3)}-abs(p.x),p.y);                          // หญ้าสึกหน้าประตู จุดโทษ และกลางสนาม
  float w=exp(-pow(length((q-vec2(.9,0.))*vec2(.85,.52)),2.))*.95+exp(-dot(q-vec2(6.5,0.),q-vec2(6.5,0.))*2.2)*.55+exp(-dot(p,p)*.9)*.38;
  w*=smoothstep(.25,.75,sn1(p*5.3+3.)*.6+sn1(p*17.)*.4+w*.22); g=mix(g,vec3(.150,.118,.052)*(.75+.5*bl),clamp(w,0.,.72));
  float d=sLine(p),aa=max(px*.9,.004),L=1.-smoothstep(.058-aa*.5,.058+aa,d); L*=min(1.,.13/max(px,.13)); L*=.90-.34*fd*smoothstep(.35,.95,bl)-.12*n2;
  g=mix(g,vec3(.80,.83,.77),clamp(L,0.,1.)); diffuseColor.rgb=g; }`).replace("#include <emissivemap_fragment>", `#include <emissivemap_fragment>
{ vec2 a=abs(vPg)-vec2(8.5,6.5); totalEmissiveRadiance+=diffuseColor.rgb*vec3(.93,1.,1.06)*uF*(.34+.30*exp(-dot(a,a)*.018)); }   // ไฟสปอตไลต์สี่มุมส่องสนามตอนกลางคืน`);
    }; m.customProgramCacheKey = () => "stdPitch376";
    const o = new R(new Te(STD.hx * 2 - .1, STD.hz * 2 - .1).rotateX(-Math.PI / 2), m); o.position.set(xt.x, .034, xt.z); o.receiveShadow = !0; o.userData.noMerge = o.userData.noOcc = !0; o.name = "stdPitch"; K.add(o); return o;
  }
  // ---------- ป้ายสปอนเซอร์ LED: ร้านในเมืองทั้งหมด 8 แบบในภาพเดียว เลื่อนเปลี่ยนพร้อมกันทั้งสนามแบบสนามจริง ----------
  function stdAds() {
    const W = 2048, H9 = 224, T = (c, s, x, y, h, col, o = {}) => { c.save(); c.textAlign = o.a ?? "left"; c.textBaseline = "middle"; c.font = `${o.w ?? 700} ${h}px Mitr, sans-serif`; if (o.sk) { c.transform(1, 0, -.16, 1, y * .16, 0); } if (o.st) { c.lineJoin = "round"; c.lineWidth = o.sw ?? h * .16; c.strokeStyle = o.st; c.strokeText(s, x, y); } c.fillStyle = col; c.fillText(s, x, y); const w = c.measureText(s).width; c.restore(); return w; };
    const bg = (c, a, b, d) => { const g = c.createLinearGradient(0, 0, W, 0); g.addColorStop(0, a); g.addColorStop(.5, b); g.addColorStop(1, d ?? a); c.fillStyle = g; c.fillRect(0, 0, W, H9); };
    const slash = (c, x, w, col, n = 1, gp = 0) => { c.fillStyle = col; for (let i = 0; i < n; i++) { const X1 = x + i * (w + gp); c.beginPath(); c.moveTo(X1 + 60, 0); c.lineTo(X1 + 60 + w, 0); c.lineTo(X1 + w, H9); c.lineTo(X1, H9); c.fill(); } };
    const crest = (c, x, y, r) => { c.save(); c.translate(x, y); c.beginPath(); c.moveTo(-r * .8, -r * .85); c.quadraticCurveTo(0, -r * 1.15, r * .8, -r * .85); c.quadraticCurveTo(r * .95, r * .35, 0, r); c.quadraticCurveTo(-r * .95, r * .35, -r * .8, -r * .85); c.fillStyle = "#f4b63a"; c.fill(); c.scale(.86, .86); c.beginPath(); c.moveTo(-r * .8, -r * .85); c.quadraticCurveTo(0, -r * 1.15, r * .8, -r * .85); c.quadraticCurveTo(r * .95, r * .35, 0, r); c.quadraticCurveTo(-r * .95, r * .35, -r * .8, -r * .85); c.fillStyle = "#15294f"; c.fill(); c.restore(); skPaw(c, x, y - r * .02, r * .5, "#fff6df"); };
    const D = [
      (c) => { bg(c, "#0e1d3d", "#1c3a75"); slash(c, 820, 26, "#f4b63a", 3, 26); slash(c, 1960, 26, "#f4b63a", 3, 26); crest(c, 104, 112, 92); T(c, "CHOWCHOWSTORY", 226, 84, 86, "#ffffff", { w: 700, sk: 1 }); T(c, "FOOTBALL CLUB", 226, 168, 50, "#f4b63a", { w: 600, sk: 1 }); crest(c, 1110, 112, 92); T(c, "บ้านของเรา ทีมของเรา", 1230, 114, 84, "#fff6df", { w: 700 }); },
      (c) => { bg(c, "#d3121c", "#ee2a24"); slash(c, 700, 430, "#ffd91f"); slash(c, 1724, 430, "#ffd91f"); for (const x of [0, 1024]) { T(c, "ถูกจัง! มาร์ท", x + 60, 116, 112, "#ffffff", { sk: 1, st: "#8e0710", sw: 14 }); T(c, "เปิดทุกวัน", x + 800, 78, 62, "#c10f18", { w: 700 }); T(c, "ลดทุกชั่วโมง", x + 780, 154, 54, "#7c0a10", { w: 600 }); } },
      (c) => { bg(c, "#f08a1c", "#ffb23a", "#e5701a"); for (const x of [0, 1024]) { c.save(); c.translate(x + 120, 116); c.rotate(-.6); c.fillStyle = "#fff3dc"; c.fillRect(34, -13, 92, 26); for (const s of [-1, 1]) { c.beginPath(); c.arc(130, s * 13, 19, 0, 7); c.fill(); } const g = c.createRadialGradient(-30, -26, 8, -10, 0, 90); g.addColorStop(0, "#d9782a"); g.addColorStop(1, "#6e2c0a"); c.fillStyle = g; c.beginPath(); c.ellipse(-14, 0, 78, 58, 0, 0, 7); c.fill(); c.strokeStyle = "rgba(255,235,190,.7)"; c.lineWidth = 8; c.beginPath(); c.arc(-28, -8, 36, 3.6, 4.9); c.stroke(); c.restore(); T(c, "ไก่ย่างป้าอู้ด", x + 280, 96, 108, "#5a1f05", { st: "#fff3dc", sw: 14 }); T(c, "หนังกรอบ เนื้อฉ่ำ ย่างเตาถ่านทุกตัว", x + 288, 182, 42, "#5a1f05", { w: 600 }); } },
      (c) => { bg(c, "#5b3418", "#7a4a24"); for (const x of [0, 1024]) { c.save(); c.translate(x + 120, 114); for (const s of [-1, 1]) for (let i = 0; i < 5; i++) { c.save(); c.translate(s * 4, 70 - i * 30); c.rotate(s * .7); c.fillStyle = "#f2c56a"; c.beginPath(); c.ellipse(s * 24, 0, 27, 12, 0, 0, 7); c.fill(); c.restore(); } c.fillStyle = "#f2c56a"; c.beginPath(); c.ellipse(0, -78, 12, 26, 0, 0, 7); c.fill(); c.fillRect(-3, -60, 6, 156); c.restore(); T(c, "ขนมปังลุงปั้ม", x + 230, 94, 104, "#ffe9c4"); T(c, "อบสดทุกเช้า หอมถึงหน้าบ้าน", x + 236, 178, 46, "#f2c56a", { w: 500 }); } },
      (c) => { bg(c, "#0b6d6a", "#12938b"); for (const x of [0, 1024]) { c.save(); c.translate(x + 124, 120); c.strokeStyle = "#e9fff9"; c.lineWidth = 15; c.lineCap = "round"; for (const a of [-42, 0, 42]) { c.beginPath(); c.moveTo(a, 30); c.bezierCurveTo(a - 26, 2, a + 26, -34, a, -72); c.stroke(); } c.beginPath(); c.arc(0, 14, 78, .25, Math.PI - .25); c.stroke(); c.restore(); T(c, "DOG SPA", x + 244, 86, 98, "#ffffff", { sk: 1 }); T(c, "& ออนเซ็นน้องหมา", x + 246, 168, 58, "#bff5e6", { w: 600 }); } },
      (c) => { bg(c, "#150d0d", "#2a1211"); for (const x of [0, 1024]) { for (const [a, r] of [[104, 70], [884, 60]]) { const g = c.createRadialGradient(x + a, 104, 6, x + a, 104, r * 1.25); g.addColorStop(0, "#ffb070"); g.addColorStop(.5, "#e0281c"); g.addColorStop(1, "#7a0d0a"); c.fillStyle = g; c.beginPath(); c.ellipse(x + a, 108, r, r * .92, 0, 0, 7); c.fill(); c.strokeStyle = "rgba(60,0,0,.5)"; c.lineWidth = 4; for (const q of [-.6, 0, .6]) { c.beginPath(); c.ellipse(x + a, 108, Math.abs(q) * r + 3, r * .92, 0, 0, 7); c.stroke(); } c.fillStyle = "#e9b44c"; c.fillRect(x + a - 24, 108 - r * .92 - 12, 48, 14); c.fillRect(x + a - 24, 108 + r * .92 - 2, 48, 14); } T(c, "ราเมงโคมแดง", x + 206, 94, 102, "#ffffff"); T(c, "ซุปเคี่ยวข้ามคืน เส้นสดทุกชาม", x + 212, 178, 42, "#ff9d7a", { w: 500 }); } },
      (c) => { bg(c, "#17120f", "#33201a"); for (const x of [0, 1024]) { const g = c.createLinearGradient(0, H9, 0, 40); g.addColorStop(0, "#ff5a14"); g.addColorStop(.6, "rgba(255,120,20,.35)"); g.addColorStop(1, "rgba(255,120,20,0)"); c.fillStyle = g; for (let i = 0; i < 22; i++) { const a = x + i * 47, h = 60 + 70 * Math.abs(Math.sin(i * 2.3)); c.beginPath(); c.moveTo(a - 30, H9); c.quadraticCurveTo(a - 6, H9 - h * .5, a, H9 - h); c.quadraticCurveTo(a + 12, H9 - h * .5, a + 34, H9); c.fill(); } T(c, "ครัวเตาถ่าน", x + 70, 98, 118, "#ffe2b8", { st: "#1a0d07", sw: 12 }); T(c, "STEAK & GRILL", x + 660, 104, 48, "#ffb45c", { w: 700, sk: 1 }); } },
      (c) => { bg(c, "#1d0b3a", "#4a1580"); for (const [col, o] of [["#ff4fd0", 0], ["#48e0ff", 16]]) { c.strokeStyle = col; c.lineWidth = 9; c.shadowColor = col; c.shadowBlur = 18; c.beginPath(); for (let i = 0; i <= W; i += 8) { const y = 150 + o + 52 * Math.sin(i / W * 6.2832 * 2); i ? c.lineTo(i, y) : c.moveTo(i, y); } c.stroke(); } c.shadowBlur = 0; for (const x of [0, 1024]) { T(c, "THE FALL", x + 90, 96, 122, "#ffffff", { sk: 1, st: "#1d0b3a", sw: 18 }); T(c, "รถไฟเหาะห้อยขา กล้ามั้ย?", x + 610, 176, 44, "#ffe45c", { w: 600 }); } },
    ];
    const t = ccsArcTex(W, H9 * 8, (c) => D.forEach((f, i) => { c.save(); c.beginPath(); c.rect(0, i * H9, W, H9); c.clip(); c.translate(0, i * H9); ccsSafe(f, c); c.restore(); })); t.wrapS = 1000; t.anisotropy = 8; return t;
  }
  function stdLedMat() {
    const m = new be({ map: stdAds() }); m.name = "stdLed"; m.onBeforeCompile = (sh) => { sh.uniforms.uT = STD.u.uT; sh.uniforms.uL = STD.u.uL; sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nattribute float aS;varying float vS;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvS=aS;"); sh.fragmentShader = sh.fragmentShader.replace("#include <common>", "#include <common>\nuniform float uT,uL;varying float vS;").replace("#include <map_fragment>", `
      { vec2 U=vMapUv; float T=uT/8.+.02, k=floor(T), f=fract(T), a=smoothstep(.90,1.,f), v=U.y+a, r=mod(k+vS+step(1.,v),8.); v=clamp(fract(v),.012,.988);
        vec2 q=vec2(U.x/8.,1.-(r+1.-v)/8.); vec4 c=textureGrad(map,q,dFdx(vec2(U.x/8.,U.y/8.)),dFdy(vec2(U.x/8.,U.y/8.)));
        vec2 g=vec2(U.x,U.y*.84)/.0125, w=fwidth(g); float n=1.-smoothstep(.22,.62,max(w.x,w.y)); vec2 e=abs(fract(g)-.5); float dt=1.-smoothstep(.30,.46,max(e.x,e.y));   // เห็นเม็ดไฟ LED เมื่อเข้าใกล้
        float sc=1.-.05*sin((U.y*14.-uT*3.)); c.rgb*=mix(1.,.42+.86*dt,n)*sc*uL; diffuseColor*=vec4(c.rgb,1.); }`); }; m.customProgramCacheKey = () => "stdLed376"; return m;
  }
  // แนวป้ายหนึ่งช่วง: กรอบอะลูมิเนียม จอเอนหลังเล็กน้อย ขาค้ำด้านหลัง (จุดกลาง x z หันหน้า ry ยาว L)
  function stdBoard(k, led, x, z1, ry, L, s0) {
    const H9 = .84, tl = -.13; k.on(k.grp(x, 0, z1, ry), () => { k.box(L, .07, .42, "concrete", 0, .035, -.05, { b: .012 }); const g = k.grp(0, .10, .04); g.rotation.x = tl; k.on(g, () => { k.box(L, H9 + .07, .085, "black", 0, H9 / 2, -.050, { b: .010 }); k.box(L, .030, .105, "steel", 0, H9 + .045, -.045, { b: .006 }); const n = Math.max(1, Math.round(L / 1.0)); for (let i = 0; i <= n; i++) k.box(.018, H9 + .05, .020, "steel", -L / 2 + .009 + i * (L - .018) / n, H9 / 2, -.100, { b: 0 }); });
      const n = Math.max(1, Math.round(L / 2)); for (let i = 0; i <= n; i++) { const a = -L / 2 + .16 + i * (L - .32) / n; k.tube([[a, .06, -.34], [a, .42, -.20], [a, .72, -.14]], .014, "steel", { n: 6, k: 5 }); k.box(.10, .03, .34, "steel", a, .085, -.20, { b: .004 }); } });
    const G = new Te(L - .03, H9), uv = G.attributes.uv, S = new Float32Array(uv.count).fill(s0); for (let i = 0; i < uv.count; i++) uv.setX(i, uv.getX(i) * L + s0 * 2.3); G.setAttribute("aS", new Fe(S, 1)); const M = new Oe().makeRotationY(ry).setPosition(x, 0, z1).multiply(new Oe().makeTranslation(0, .10, .04)).multiply(new Oe().makeRotationX(tl)).multiply(new Oe().makeTranslation(0, H9 / 2, .001)); G.applyMatrix4(M); led.push(G); const c = Math.abs(Math.cos(ry)) > .5; pt.push({ x, z: z1, hw: c ? L / 2 : .12, hd: c ? .12 : L / 2, low: !0 });
  }
  // ---------- เก้าอี้พลาสติกทรงถังจริง (ชิ้นเดียว โค้งรับตัว) ----------
  const stdSeatG = () => STD.sg ??= (() => { const P = [[.225, .372], [.215, .400], [.06, .388], [-.10, .380], [-.185, .415], [-.232, .53], [-.262, .69], [-.278, .775], [-.292, .770]].map(([a, b]) => new H(0, b, a)), C = new Xi(P, !1, "centripetal"), q = new H(); return FRZ.surf(10, 16, (u, v) => { C.getPoint(v, q); const e = (u - .5) * 2, bk = Math.min(1, Math.max(0, (v - .5) / .2)), tp = Math.max(0, (v - .80) / .20), fr = Math.max(0, 1 - v / .10), hw = (.212 - .012 * bk) * (1 - .30 * tp * tp) * (1 - .10 * fr * fr), c = e * e; return [e * hw, q.y + .042 * c * (1 - bk) - .03 * tp * c, q.z + .050 * c * bk]; }, !1); })();
  const stdSeatM = () => STD.sm ??= (() => { const m = new X({ color: 0xffffff, roughness: .42, metalness: 0, side: Ke, envMap: arCupEnv(), envMapIntensity: .28 }); m.name = "stdSeat"; return m; })();
  // ---------- อัฒจันทร์ 2 แถว: หน้าหันเข้าสนาม (แกน z บวกในกลุ่ม) แนวป้ายอยู่ที่ z=0 ----------
  function stdStand(k, x, z1, ry, L, ais, o = {}) {
    const y1 = .30, y2 = .72, g = k.grp(x, 0, z1, ry), seats = [], inA = (a, m = .52) => ais.some((q) => Math.abs(a - q) < m); g.userData.std = 1;
    k.on(g, () => {
      k.box(L + .5, .06, 2.95, "concrete", 0, .030, -1.72, { b: .012 });
      for (const [y, zf, d] of [[y1, -1.10, .84], [y2, -1.94, .96]]) { for (let i = 0; i < 4; i++) k.box(L, .035, d / 4 - .012, "stdDeck", 0, y - .0175, zf - d / 8 - i * d / 4, { b: 0 }); k.box(L, .05, .035, "yel", 0, y - .010, zf + .008, { b: .006 }); }
      k.box(L, y1 - .10, .025, "navyP", 0, (y1 + .06) / 2, -1.115, { b: 0 }); k.box(L, y2 - y1 - .05, .025, "navyP", 0, (y1 + y2) / 2 - .02, -1.955, { b: 0 });
      // โครงเหล็กใต้อัฒจันทร์ (เห็นจากด้านหลังและด้านข้าง)
      const n = Math.max(2, Math.round(L / 1.7)); for (let i = 0; i <= n; i++) { const a = -L / 2 + .05 + i * (L - .10) / n; k.box(.05, .05, 1.78, "steel", a, .095, -1.98, { b: 0 }); k.box(.05, y2 - .06, .05, "steel", a, (y2 - .06) / 2 + .04, -2.84, { b: 0 }); k.box(.05, y1 - .06, .05, "steel", a, (y1 - .06) / 2 + .04, -1.98, { b: 0 }); k.tube([[a, .12, -2.02], [a, y2 - .08, -2.80]], .017, "steel", { n: 2, k: 5 }); if (i < n && i % 2 === 0) { const b = a + (L - .10) / n; k.tube([[a, .12, -2.86], [b, y2 - .08, -2.86]], .014, "steel", { n: 2, k: 5 }); k.tube([[b, .12, -2.86], [a, y2 - .08, -2.86]], .014, "steel", { n: 2, k: 5 }); } }
      // ราวกันตกหลัง + ผ้าใบทีม
      const np = Math.max(2, Math.round(L / 1.9)), top = y2 + 1.02; for (let i = 0; i <= np; i++) k.cyl(.024, 1.06, "steel", -L / 2 + .03 + i * (L - .06) / np, y2 + .50, -2.86, { n: 10 }); k.cyl(.026, L, "steel", 0, top, -2.86, { n: 10, r: [0, 0, Math.PI / 2] }); k.cyl(.016, L, "steel", 0, y2 + .16, -2.86, { n: 8, r: [0, 0, Math.PI / 2] });
      { const nb = Math.max(1, Math.round(L / 4.2)), w = (L - .10) / nb; for (let i = 0; i < nb; i++) for (const s of [1, -1]) { const q = new R(new Te(w - .05, .76), stdVinyl(i % 2)); q.position.set(-L / 2 + .05 + w * (i + .5), y2 + .59, -2.86 + s * .031); s < 0 && (q.rotation.y = Math.PI); q.receiveShadow = !0; k.cur.p.add(q); } }
      // ราวด้านข้าง
      for (const s of [-1, 1]) { const a = s * (L / 2 - .02); k.tube([[a, y1 - .02, -1.16], [a, y1 + .92, -1.16], [a, y1 + .95, -1.24], [a, top, -2.02], [a, top, -2.86]], .024, "steel", { n: 26, k: 7 }); k.tube([[a, y1 + .46, -1.16], [a, y2 + .52, -2.02], [a, y2 + .52, -2.86]], .015, "steel", { n: 12, k: 6 }); k.cyl(.022, .98, "steel", a, y2 + .48, -2.02, { n: 8 }); }
      // บันไดทางเดินระหว่างแถว
      for (const a of ais) { k.box(.96, .15, .30, "stdDeck", a, .145, -.95, { b: .008 }); k.box(.96, .04, .03, "yel", a, .205, -.805, { b: .005 }); k.box(.96, .21, .30, "stdDeck", a, y1 + .105, -1.80, { b: .008 }); k.box(.96, .04, .03, "yel", a, y1 + .20, -1.655, { b: .005 }); }
      // แถวเก้าอี้ + คานยึด
      for (const [row, y, zb] of [[0, y1, -1.63], [1, y2, -2.50]]) { let st = null; const seg = []; for (let a = -L / 2 + .36; a <= L / 2 - .34; a += .505) { if (inA(a)) { st = null; continue; } seats.push([a, y, zb, row]); if (!st) seg.push(st = [a, a]); st[1] = a; } for (const [a, b] of seg) { k.box(b - a + .40, .045, .06, "steel", (a + b) / 2, y + .325, zb - .02, { b: 0 }); const m = Math.max(1, Math.round((b - a) / 1.5)); for (let i = 0; i <= m; i++) { const q = a + (b - a) * i / m; k.box(.05, .32, .05, "steel", q, y + .16, zb - .02, { b: 0 }); k.box(.14, .012, .12, "steel", q, y + .006, zb - .02, { b: 0 }); } } }
    });
    // เก้าอี้: ชิ้นซ้ำ สลับสีเป็นลายทีม
    const m = new di(stdSeatG(), stdSeatM(), seats.length), M = new Oe(), c = new ae(), C1 = [0x1c3f7c, 0xf2a52b, 0xf4f1e8]; seats.forEach(([a, y, zb, row], i) => { M.makeTranslation(a, y, zb); m.setMatrixAt(i, M); const q = Math.floor((a + 60 + row * .505) / .505 + .5) % 12; m.setColorAt(i, c.setHex(C1[q < 2 ? 1 : q === 2 ? 2 : 0])); }); m.castShadow = m.receiveShadow = !0; m.userData.noMerge = !0; g.add(m); m.computeBoundingSphere();
    const cs = Math.cos(ry), sn = Math.sin(ry), W = (a, b) => [x + a * cs + b * sn, z1 - a * sn + b * cs], [px, pz] = W(0, -2.02), al = Math.abs(cs) > .5; pt.push({ x: px, z: pz, hw: al ? L / 2 + .06 : .94, hd: al ? .94 : L / 2 + .06 });
    STD.G.push({ W, ry, L, y1, y2, ais, k: o.k }); return g;
  }
  const stdVinyl = (i) => (STD.vm ??= []) [i] ??= (() => { const m = new X({ roughness: .62, map: ccsArcTex(1024, 192, (c, w, h) => { const g = c.createLinearGradient(0, 0, w, 0); i ? (g.addColorStop(0, "#f0a024"), g.addColorStop(1, "#f7bd4a")) : (g.addColorStop(0, "#14274c"), g.addColorStop(1, "#234a8c")); c.fillStyle = g; c.fillRect(0, 0, w, h); c.fillStyle = i ? "rgba(255,255,255,.22)" : "rgba(244,182,58,.9)"; for (let q = 0; q < 3; q++) { c.beginPath(); c.moveTo(w - 190 + q * 46, 0); c.lineTo(w - 164 + q * 46, 0); c.lineTo(w - 224 + q * 46, h); c.lineTo(w - 250 + q * 46, h); c.fill(); } skPaw(c, 96, h * .52, 58, i ? "#5a2f08" : "#f4b63a"); c.textAlign = "left"; c.textBaseline = "middle"; c.fillStyle = i ? "#4a2506" : "#ffffff"; c.font = "700 74px Mitr, sans-serif"; c.fillText(i ? "เชาเชาสู้ ๆ!" : "ChowChowStory FC", 190, h * .54); c.strokeStyle = "rgba(255,255,255,.35)"; c.lineWidth = 4; c.strokeRect(8, 8, w - 16, h - 16); }) }); m.name = "stdVinyl" + i; return m; })();
  function stdBuild() {
    if (STD.g) return; SK.m.stdDeck ??= (() => { const m = new X({ color: 0xa9adb2, roughness: .55, metalness: .45, envMap: arCupEnv(), envMapIntensity: .35 }); m.name = "sk_stdDeck"; return m; })();
    const g = STD.g = new J(); K.add(g); TWN.hid.push(g); g.userData.noMerge = !0; const k = hsKit(g), { hx, hz, gap } = STD, X0 = xt.x, Z0 = xt.z, P = Math.PI, led = []; stdPitch();
    // ป้าย LED ต่อมุมพอดี เว้นช่องทางเข้าฝั่งถนน
    stdBoard(k, led, X0, Z0 - hz, 0, hx * 2, 0); stdBoard(k, led, X0 - hx, Z0, P / 2, hz * 2 - .12, 3); stdBoard(k, led, X0 + hx, Z0, -P / 2, hz * 2 - .12, 5); { const L = hx - gap; for (const s of [-1, 1]) stdBoard(k, led, X0 + s * (gap + L / 2), Z0 + hz, P, L, s < 0 ? 6 : 1); }
    const lg = new qe(); { const A = { position: [], normal: [], uv: [], aS: [] }, I = []; for (const q of led) { const b = A.aS.length; for (const n in A) A[n].push(...q.attributes[n].array); for (const i of q.index.array) I.push(i + b); } for (const [n, s] of [["position", 3], ["normal", 3], ["uv", 2], ["aS", 1]]) lg.setAttribute(n, new Fe(A[n], s)); lg.setIndex(I); } const lm = new R(lg, STD.lm = stdLedMat()); lm.userData.noMerge = lm.userData.noOcc = !0; lm.name = "stdLed"; g.add(lm);
    // อัฒจันทร์: ฝั่งถนนสองฝั่งทางเข้า หลังประตูสองฝั่ง และฝั่งเหนือสองข้างป้ายคะแนน
    { const L = 15.6; for (const s of [-1, 1]) stdStand(k, X0 + s * (gap + .55 + L / 2), Z0 + hz, P, L, [-L / 2 + .52, 0, L / 2 - .52], { k: s < 0 ? "s0" : "s1" }); } for (const s of [-1, 1]) stdStand(k, X0 + s * hx, Z0, -s * P / 2, 25.6, [-12.28, -4.2, 4.2, 12.28]); stdStand(k, X0 - 11.4, Z0 - hz, 0, 15.2, [-7.08, 0, 7.08]); stdStand(k, X0 + 13.2, Z0 - hz, 0, 11.6, [-5.28, 0, 5.28]);
    // กรอบป้ายคะแนน
    { const z1 = Z0 - hz - .72; k.box(4.72, 1.70, .20, "black", X0, 3.2, z1, { b: .03 }); for (const s of [-1, 1]) { k.box(.05, 1.74, .26, "steel", X0 + s * 2.36, 3.2, z1, { b: .008 }); k.box(.14, 2.4, .14, "steel", X0 + s * 1.9, 1.2, z1 - .02, { b: .012 }); k.box(.42, .06, .42, "concrete", X0 + s * 1.9, .05, z1 - .02, { b: .012 }); k.tube([[X0 + s * 1.9, 1.9, z1 - .06], [X0 + s * 1.9, .10, z1 - .95]], .03, "steel", { n: 3, k: 6 }); } for (const s of [-1, 1]) k.box(4.78, .05, .26, "steel", X0, 3.2 + s * .87, z1, { b: .008 }); k.sign(3.4, .36, (c, w, h) => { c.fillStyle = "#14274c"; c.fillRect(0, 0, w, h); skTxt(c, "CHOWCHOWSTORY STADIUM", w / 2, h * .54, h * .62, "#f4b63a", { w: 700, max: w * .94 }); }, X0, 4.30, z1 + .02, { px: 1024, glow: .5 }); k.box(3.5, .44, .06, "black", X0, 4.30, z1 - .02, { b: .01 }); }
    // ซุ้มประตูทางเข้า: เสาหุ้มแผ่นน้ำเงินคาดทอง คานโครงถัก ป้ายสองด้าน ตราทีม
    { const z1 = -58.2, w = 1.98; for (const s of [-1, 1]) { const x = X0 + s * w; k.box(.56, .22, .56, "concrete", x, .11, z1, { b: .02 }); k.box(.38, 3.2, .38, "navyP", x, 1.80, z1, { b: .02 }); for (const y of [.62, 2.72]) k.box(.40, .07, .40, "brass", x, y, z1, { b: .008 }); k.box(.46, .08, .46, "steel", x, 3.44, z1, { b: .012 }); for (const q of [-1, 1]) k.sign(.30, 1.70, (c, a, h) => { c.fillStyle = "#14274c"; c.fillRect(0, 0, a, h); c.fillStyle = "#f4b63a"; for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(0, h * (.66 + i * .10)); c.lineTo(a, h * (.58 + i * .10)); c.lineTo(a, h * (.62 + i * .10)); c.lineTo(0, h * (.70 + i * .10)); c.fill(); } skPaw(c, a / 2, h * .22, a * .34, "#f4b63a"); }, x, 1.68, z1 + q * .196, { px: 160, ry: q > 0 ? 0 : Math.PI, glow: .35 }); pt.push({ x, z: z1, hw: .22, hd: .22 }); }
      for (const [y, d] of [[2.62, .13], [3.36, .13], [2.62, -.13], [3.36, -.13]]) k.cyl(.028, w * 2 - .36, "steel", X0, y, z1 + d, { n: 8, r: [0, 0, P / 2] }); for (const d of [.13, -.13]) k.tube(Array.from({ length: 17 }, (_, i) => [X0 - w + .22 + i * (w * 2 - .44) / 16, i & 1 ? 3.34 : 2.64, z1 + d]), .012, "steel", { n: 48, k: 5 });
      for (const q of [-1, 1]) k.sign(w * 2 - .44, .62, (c, a, h) => { const g9 = c.createLinearGradient(0, 0, a, 0); g9.addColorStop(0, "#10203f"); g9.addColorStop(.5, "#1f417e"); g9.addColorStop(1, "#10203f"); c.fillStyle = g9; c.fillRect(0, 0, a, h); c.strokeStyle = "#f4b63a"; c.lineWidth = h * .035; c.strokeRect(h * .05, h * .05, a - h * .1, h * .9); skTxt(c, "สนามฟุตบอลเชาเชา", a / 2, h * .42, h * .44, "#ffffff", { w: 700, max: a * .8 }); skTxt(c, "CHOWCHOWSTORY STADIUM", a / 2, h * .78, h * .17, "#f4b63a", { w: 600, max: a * .7 }); for (const x of [.075, .925]) skPaw(c, a * x, h * .52, h * .22, "#f4b63a"); }, X0, 2.99, z1 + q * .165, { px: 1536, ry: q > 0 ? 0 : P, glow: .45 }); }
    k.done();
    // ธงมุมสนาม
    for (const a of [-1, 1]) for (const b of [-1, 1]) { const q = new J(); q.position.set(X0 + a * Yc, .03, Z0 + b * 12); const p = new R(new re(.013, .016, 1.42, 10), skMat("whtP")); p.position.y = .71; p.castShadow = !0; const F = new Te(.36, .26, 8, 4).translate(.18, 0, 0), f = new R(F, new X({ color: a === b ? 0xe2362c : 0xf4b63a, side: Ke, roughness: .8 })); f.position.set(0, 1.27, 0); f.castShadow = !0; F.userData.b = Float32Array.from(F.attributes.position.array); q.add(p, f); q.traverse((o) => { o.userData.noMerge = !0; }); K.add(q); STD.fl.push({ f, ph: a * 2 + b }); }
  }
  // ที่นั่งบนอัฒจันทร์ฝั่งถนน (ใกล้ทางเข้า) สำหรับชาวบ้านมาดูบอล
  function stdSpot(i) {
    const S = STD.G.find((q) => q.k === (i % 2 ? "s1" : "s0")); if (!S) return null; const sg = i % 2 ? 1 : -1, row = i > 1 ? 1 : 0, e = sg * (S.L / 2 - .52), a = e - sg * (.62 + (1 + i) * .505 + .12), W = S.W, y = row ? S.y2 : S.y1, zb = row ? -2.50 : -1.63;
    const up = row ? [[...W(e, -.95), .22], [...W(e, -1.36), S.y1], [...W(e, -1.80), .51], [...W(e, -2.12), S.y2]] : [[...W(e, -.95), .22], [...W(e, -1.30), S.y1]], p = W(a, zb);
    return { x: p[0], z: p[1], y: y + .405, yaw: S.ry, fy: y, front: W(a, zb + (row ? .40 : .36)), path: [[xt.x, -58.4, .05], [...W(e + sg * .95, -.55), .07], [...W(e, -.55), .07], ...up] };
  }
  function stdTick(t, dt) {
    if (!STD.g) return; const d = Le[0]; if (!d) return; STD.u.uT.value = (STD.u.uT.value + Math.min(dt, .1)) % 6400; const q = Math.hypot(d.pos.x - xt.x, d.pos.z - xt.z), n = TWN.nt ?? 0; STD.u.uL.value = 1.02 - .40 * n; STD.u.uF.value = n; STD.g.visible = !Se && q < 150; if (q > 60 || Se) return;
    for (const F of STD.fl) { const p = F.f.geometry.attributes.position, b = F.f.geometry.userData.b; for (let i = 0; i < p.count; i++) { const x = b[i * 3]; p.setZ(i, .05 * x / .36 * Math.sin(x * 15 - t * 7.5 + F.ph)); p.setY(i, b[i * 3 + 1] * (1 - x * 1.1) - x * .06 + .015 * Math.sin(x * 11 - t * 5.5 + F.ph) * x); } p.needsUpdate = !0; F.f.geometry.computeVertexNormals(); F.f.parent.rotation.y = .6 + .35 * Math.sin(t * .27 + F.ph); }
  }
