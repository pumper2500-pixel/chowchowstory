  // ===== v391: ห้องจริงหลังกระจกใส — เฟอร์นิเจอร์ปั้นจริง + เจ้าของบ้านใช้งานอยู่ข้างใน มองผ่านหน้าต่างได้ทุกมุม =====
  // วิธีวาด: ของในห้องวางอยู่หลังผนังจริง แต่ละจุดเช็คว่าเส้นสายตาผ่านช่องกระจกไหม ถ้าผ่านให้ความลึกอยู่แนบหลังกระจก (กรอบ/ซี่หน้าต่างยังบังถูกต้อง)
  const IND = { S: [], P: {}, rigs: new Map(), t: 0, n: 3, far: 16 };
  function indMat(src, S) {
    const c = S.mc.get(src); if (c) return c; const m = new be({ map: src.map ?? null, color: src.color ? src.color.clone() : 0xffffff, vertexColors: !!src.vertexColors, side: src.side, transparent: !!src.transparent, opacity: src.opacity ?? 1, alphaTest: src.alphaTest ?? 0, fog: !1 }); src.transparent && (m.depthWrite = !1); const sk = src.name && /^ind_/.test(src.name) ? src.name : "";
    m.onBeforeCompile = (s) => { Object.assign(s.uniforms, S.U);
      s.vertexShader = "varying vec3 iW,iN;varying vec3 iZ;\n" + s.vertexShader.replace("#include <project_vertex>", `#include <project_vertex>
        iW=(modelMatrix*vec4(transformed,1.)).xyz;iZ=vec3(mvPosition.z,projectionMatrix[2][2],projectionMatrix[3][2]);
        #ifdef USE_SKINNING
        iN=mat3(modelMatrix)*objectNormal;
        #else
        iN=mat3(modelMatrix)*normal;
        #endif`);
      s.fragmentShader = `varying vec3 iW,iN;varying vec3 iZ;uniform mat4 uWM;uniform vec2 uWS;uniform vec4 uRB;uniform float uOn,uCl,uN;uniform vec3 uTop,uBot;
        float iH(float n){return fract(sin(n*127.1+11.7)*43758.5453);}\n` + s.fragmentShader.replace("#include <clipping_planes_fragment>", `#include <clipping_planes_fragment>
        vec3 iC=(uWM*vec4(cameraPosition,1.)).xyz,iP=(uWM*vec4(iW,1.)).xyz;if(iC.z<.02||iP.z>-.01||abs(iP.x)>uRB.x||iP.y<-uRB.y-.004)discard;
        float iK=iC.z/(iC.z-iP.z);vec2 iQ=iC.xy+(iP.xy-iC.xy)*iK;if(abs(iQ.x)>uWS.x*.5||abs(iQ.y)>uWS.y*.5)discard;
        if(.5-abs(iQ.x/uWS.x)<mix(.085+.03*iH(uRB.w+41.),.52,uCl))discard;
        {float e=mix(.030,.003,clamp(-iP.z/(uRB.z+.4),0.,1.)),zv=iZ.x*iK*(1.-e/iC.z);gl_FragDepth=((iZ.y*zv+iZ.z)/(-zv))*.5+.5;}`)
        .replace("#include <opaque_fragment>", `{float s=uRB.w;vec3 n=normalize(mat3(uWM)*iN);if(!gl_FrontFacing)n=-n;vec3 L=vec3((iH(s+31.)-.5)*uRB.x,-uRB.y+1.95,-uRB.z*.52),l=L-iP;float ld=length(l),dep=-iP.z/uRB.z;vec3 warm=mix(vec3(1.,.80,.52),vec3(1.,.90,.74),iH(s+33.));
          vec3 day=vec3(.80,.88,.98)*(.80*exp(-dep*1.0)+.20)*(1.-.93*uN)*(.62+.42*max(n.z,0.)+.20*n.y);vec3 lp=warm*uOn*(.40+1.05/(1.+ld*ld*.75))*(.50+.55*max(dot(n,l/ld),0.)+.10*n.z);
          vec3 d=normalize(iP-iC),r=vec3(d.x,d.y,-d.z);float F=.045+.95*pow(1.-clamp(abs(d.z),0.,1.),5.);vec3 sky=mix(uBot,uTop,clamp(r.y*1.4+.25,0.,1.));sky=mix(sky,vec3(.30,.42,.24)*(.4+.6*(1.-uN)),smoothstep(.10,-.06,r.y));
          outgoingLight=mix(diffuseColor.rgb*(day+lp),sky,clamp(F+.026*(1.-uN),0.,.52)*(1.-.55*uOn*uN));}
        ${sk === "ind_tv" ? "outgoingLight=diffuseColor.rgb*(.75+.55*uN);" : ""}
        #include <opaque_fragment>`); };
    m.customProgramCacheKey = () => "ind391" + (sk === "ind_tv" ? "g" : ""); m.name = sk || "ind391"; S.mc.set(src, m); return m;
  }
  const indTint = (n, c) => IND["m_" + n] ??= (() => { const m = skMat("linen").clone(); m.userData.s = skMat("linen").userData.s; m.name = "ind_" + n; m.color = new ae(c); return m; })();
  const indShade = () => IND.sh ??= (() => { const m = new be({ map: ccsArcTex(128, 128, (c, w, h) => { c.clearRect(0, 0, w, h); const g = c.createRadialGradient(w / 2, h / 2, 4, w / 2, h / 2, w / 2); g.addColorStop(0, "rgba(20,12,6,.62)"); g.addColorStop(.6, "rgba(20,12,6,.38)"); g.addColorStop(1, "rgba(20,12,6,0)"); c.fillStyle = g; c.fillRect(0, 0, w, h); }), transparent: !0 }); m.name = "ind_sh"; return m; })();
  const indBooks = (k, x, y, z1, w, seed) => { const r = arRnd(seed), C = ["navyP", "redP", "yel", "mint", "cream", "org", "grnP", "whtP"]; let q = x - w / 2; while (q < x + w / 2 - .03) { const t = .022 + r() * .022, h = .16 + r() * .07; k.box(t - .002, h, .13 + r() * .03, C[r() * C.length | 0], q + t / 2, y + h / 2, z1, { b: 0 }); q += t; } };
  // ชุดเฟอร์นิเจอร์: พื้นห้อง y=0 กระจกอยู่ z=0 ลึกเข้าไปทาง -z
  const IND_LO = .20, IND_SH = (k) => (x, z1, w, d) => k.put(new Te(w, d).rotateX(-Math.PI / 2), indShade(), x, .006, z1, { keep: !0 });
  const IND_K = {
    sofa(k) { const F = indTint("sofa", 0xffffff), F2 = indTint("cush", 0xffffff), Z = -2.30;
      k.box(1.62, .20, .74, F, -.20, .25, Z + .06, { b: .04 }); for (const s of [-1, 1]) k.box(.72, .15, .62, F, -.20 + s * .37, .40, Z + .10, { b: .055 }); k.box(1.62, .52, .20, F, -.20, .60, Z - .26, { b: .07, r: [-.10, 0, 0] }); for (const s of [-1, 1]) { k.box(.17, .40, .76, F, -.20 + s * .86, .40, Z + .06, { b: .06 }); for (const e of [-.26, .36]) k.cyl(.022, .15, "walnut", -.20 + s * .78, .075, Z + e, { n: 10 }); } k.box(.38, .36, .13, F2, -.80, .60, Z - .08, { b: .06, r: [-.25, .25, .12] }); k.box(.36, .34, .12, "cream", .36, .59, Z - .08, { b: .055, r: [-.25, -.3, -.1] });
      k.cyl(.34, .035, "oak", -.10, .36, -1.001, { n: 40 }); for (let i = 0; i < 3; i++) { const a = i * 2.094 + .4; k.cyl(.018, .37, "walnut", -.10 + Math.cos(a) * .24, .18, -1.001 + Math.sin(a) * .24, { n: 8, r: [Math.sin(a) * .16, 0, -Math.cos(a) * .16] }); } indBooks(k, .10, .377, -1.08, .12, 5); k.lathe([[0, 0], [.07, 0], [.10, .05], [.09, .05], [0, .012]], "ceram", -.32, .377, -.94, { n: 24 }); for (const [a, b, c] of [[-.34, -.95, "org"], [-.29, -.92, "org"], [-.31, -.98, "yel"]]) k.ball(.030, c, a, .415, b, { n: 14 });
      // ชั้นหนังสือ
      k.box(.74, 1.72, .04, "walnut", 1.00, .88, -2.62, { b: .004 }); for (const s of [-1, 1]) k.box(.03, 1.74, .28, "walnut", 1.00 + s * .37, .87, -2.50, { b: .004 }); for (let i = 0; i < 6; i++) k.box(.72, .025, .27, "walnut", 1.00, .05 + i * .335, -2.50, { b: .003 }); for (let i = 0; i < 5; i++) { indBooks(k, .90 + (i % 2) * .16, .065 + i * .335, -2.49, .40, 11 + i); i % 2 ? k.lathe([[0, 0], [.045, 0], [.06, .07], [.035, .13], [.03, .13], [0, .02]], ["ceram", "sky", "mint"][i % 3], .74, .065 + i * .335, -2.48, { n: 18 }) : k.box(.10, .13, .02, "brass", 1.26, .135 + i * .335, -2.46, { b: .004, r: [-.15, 0, 0] }); }
      k.box(.78, .54, .025, "walnut", -.22, 1.52, -2.68, { b: .005 }); k.box(.70, .46, .012, "cream", -.22, 1.52, -2.665, { b: 0 }); for (const [x, y, q, c] of [[-.40, 1.50, .09, "org"], [-.16, 1.55, .12, F2], [.04, 1.47, .07, "mint"]]) k.ball(q, c, x, y, -2.662, { n: 20, s: [1, 1, .05] });
      // โคมตั้งพื้น + ต้นไม้
      k.cyl(.13, .025, "black", -1.16, .013, -2.42, { n: 26 }); k.cyl(.011, 1.42, "black", -1.16, .72, -2.42, { n: 10 }); k.lathe([[.17, 0], [.11, .24], [.105, .24], [.165, 0]], "cream", -1.16, 1.36, -2.42, { n: 30 }); k.lathe([[0, 0], [.12, 0], [.16, .22], [.14, .22], [0, .18]], "ceram", -1.10, 0, -1.30, { n: 26 }); skPlant(k, "broad", -1.10, .20, -1.30, .85, 7, null);
      const sh = (x, z1, w, d) => k.put(new Te(w, d).rotateX(-Math.PI / 2), indShade(), x, .006, z1, { keep: !0 }); sh(-.20, Z + .1, 2.1, 1.15); sh(-.10, -1.42, 1.0, 1.0); sh(-1.1, -1.30, .55, .55); sh(1.0, -2.42, .95, .6); },
    island(k) { const T = indTint("cab", 0xffffff);
      // เคาน์เตอร์หลัง ตู้ลอย เตา ซิงก์ ตู้เย็น
      k.box(1.85, .80, .52, T, -.38, .43, -2.42, { b: .012 }); k.box(1.88, .045, .56, "ceram", -.38, .855, -2.41, { b: .010 }); for (let i = 0; i < 4; i++) { k.box(.435, .60, .018, T, -1.07 + i * .46, .42, -2.152, { b: .008 }); k.box(.14, .014, .02, "brass", -1.07 + i * .46, .66, -2.135, { b: .004 }); } for (const [x, w] of [[-1.02, .56], [.28, .52]]) { k.box(w, .56, .32, T, x, 1.72, -2.52, { b: .010 }); k.box(w * .47, .52, .016, T, x - w * .245, 1.72, -2.352, { b: .006 }); k.box(w * .47, .52, .016, T, x + w * .245, 1.72, -2.352, { b: .006 }); } k.ext([[-.30, 0], [.30, 0], [.13, .26], [-.13, .26]], .34, "steel", -.38, 1.50, -2.68, { b: .004 }); k.box(.22, .40, .20, "steel", -.38, 1.94, -2.56, { b: .004 });
      k.box(.54, .012, .40, "black", -.38, .884, -2.40, { b: .004 }); for (const s of [-1, 1]) k.tor(.075, .008, "steel", -.38 + s * .13, .892, -2.40, { r: [Math.PI / 2, 0, 0], n: 24 }); k.lathe([[0,0],[.10,0],[.115,.10],[.11,.13],[.10,.13],[.09,.02],[0,.02]],"redP",-.25,.895,-2.40,{n:26}); k.cyl(.096,.01,"org",-.25,.992,-2.4); k.box(.44, .02, .32, "steel", -1.02, .876, -2.40, { b: .008 }); k.tube([[-1.02, .88, -2.58], [-1.02, 1.12, -2.58], [-1.02, 1.17, -2.50], [-1.02, 1.12, -2.44]], .013, "steel", { n: 18, k: 8 }); for (let i = 0; i < 3; i++) k.lathe([[0, 0], [.035, 0], [.035, .09], [.025, .10], [0, .10]], ["whtP", "mint", "yel"][i], .18 + i * .10, .878, -2.54, { n: 16 });
      k.box(.60, 1.62, .56, "whtP", .97, .83, -2.44, { b: .025 }); k.box(.56, .96, .02, "steel", .97, .56, -2.158, { b: .004 });
      // เกาะกลาง: เขียง หม้อ จานผัก
      const g9 = k.grp(0, -IND_LO, 0); k.on(g9, () => { k.box(1.50, .78, .46, "oak", -.08, .41, -1.20, { b: .012 }); k.box(1.62, .045, .56, "ceram", -.08, .83, -1.20, { b: .012 }); for (let i = 0; i < 4; i++) k.box(.34, .62, .014, "walnut", -.62 + i * .36, .42, -.966, { b: .006 }); k.box(.38, .022, .26, "hinoki", -.30, .864, -1.20, { b: .008 }); k.box(.32, .03, .30, "black", .36, .868, -1.20, { b: .008 }); k.lathe([[0, 0], [.125, 0], [.135, .03], [.135, .15], [.128, .15], [.126, .03], [0, .015]], "steel", .36, .885, -1.20, { n: 34 }); for (const s of [-1, 1]) k.tor(.028, .008, "black", .36 + s * .150, 1.00, -1.20, { r: [Math.PI / 2, 0, 0], n: 14 }); k.cyl(.125, .006, "org", .36, .99, -1.20, { n: 30 }); k.lathe([[0, 0], [.09, 0], [.13, .06], [.12, .06], [0, .015]], "ceram", -.70, .853, -1.18, { n: 26 }); for (let i = 0; i < 5; i++) k.ball(.034, ["redP", "redP", "grnP", "yel", "org"][i], -.70 + Math.cos(i * 2.4) * .055, .90, -1.18 + Math.sin(i * 2.4) * .05, { n: 14 }); });
      const sh = (x, z1, w, d) => k.put(new Te(w, d).rotateX(-Math.PI / 2), indShade(), x, .006, z1, { keep: !0 }); sh(-.08, -1.2, 2.0, .95); sh(-.1, -2.35, 2.8, .95); },
    plant(k) { const B = indTint("bed", 0xffffff);
      k.box(1.02, .22, 1.72, "oak", -.72, .20, -1.80, { b: .02 }); k.box(1.06, .74, .07, "oak", -.72, .55, -2.63, { b: .025 }); k.box(.96, .18, 1.66, "whtP", -.72, .38, -1.79, { b: .06 }); k.box(1.02, .13, 1.12, B, -.72, .455, -1.50, { b: .055 }); for (const s of [-1, 1]) k.box(.42, .13, .28, "cream", -.72 + s * .23, .53, -2.40, { b: .055, r: [-.35, 0, 0] });
      k.box(.82, 1.80, .50, "hinoki", .86, .92, -2.42, { b: .012 }); for (const s of [-1, 1]) { k.box(.385, 1.66, .016, "oak", .86 + s * .20, .92, -2.162, { b: .006 }); k.box(.014, .20, .022, "brass", .86 + s * .035, .92, -2.145, { b: .004 }); } k.box(.40, .24, .30, "cream", .72, 1.95, -2.42, { b: .02 }); k.box(.30, .18, .28, "sky", 1.08, 1.91, -2.42, { b: .02 }); k.cyl(.008, .36, "black", -.05, 2.27, -1.36, { n: 8 }); k.lathe([[.20, 0], [.13, .15], [.03, .19], [.02, .19], [.19, 0]], "cream", -.05, 1.92, -1.36, { n: 30 }); },
    // มุมเล่นเกม: ทีวี ตู้วาง ถุงถั่ว ลำโพง โปสเตอร์
    tv(k) { const T = indTint("cab", 0xffffff), F = indTint("sofa", 0xffffff), F2 = indTint("cush", 0xffffff), sh = IND_SH(k); k.box(.34, .34, 1.50, "walnut", -1.14, .22, -1.70, { b: .012 }); for (const e of [-.5, 0, .5]) k.box(.012, .24, .44, T, -.965, .22, -1.70 + e, { b: .004 }); k.box(.035, .62, 1.06, "black", -1.12, .80, -1.70, { b: .010 }); k.put(new Te(1.0, .56).rotateY(Math.PI / 2), indTv(), -1.099, .805, -1.70, { keep: !0 }); k.box(.10, .06, .30, "black", -1.12, .44, -1.70, { b: .008 }); for (const e of [-.66, .66]) { k.box(.15, .30, .13, "black", -1.12, .54, -1.70 + e, { b: .012 }); k.cyl(.045, .012, "steel", -1.04, .57, -1.70 + e, { n: 20, r: [0, 0, Math.PI / 2] }); } k.box(.14, .045, .20, "whtP", -1.08, .415, -1.32, { b: .012 });
      k.ball(.40, F, .52, .27, -1.72, { n: 30, s: [1, .70, .98] }); k.ball(.27, F, .74, .50, -1.72, { n: 26, s: [.72, .82, 1.15] }); k.box(.34, .32, .11, F2, .98, .20, -1.12, { b: .05, r: [-.9, .3, 0] }); for (const [x, y, c, w, h] of [[-.55, 1.62, "redP", .40, .54], [-.05, 1.70, "yel", .34, .44], [.42, 1.60, "mint", .42, .30]]) { k.box(w, h, .018, "black", x, y, -2.68, { b: .004 }); k.box(w - .05, h - .05, .012, c, x, y, -2.668, { b: 0 }); k.ball(w * .22, "cream", x, y, -2.664, { n: 18, s: [1, 1, .06] }); } k.box(.70, .82, .32, "oak", .95, .41, -2.50, { b: .012 }); for (const y of [.16, .42, .68]) { k.box(.62, .22, .012, y > .5 ? "sky" : y > .3 ? "cream" : "org", .95, y, -2.335, { b: .006 }); } indBooks(k, .84, .825, -2.50, .34, 31); k.lathe([[0, 0], [.07, 0], [.09, .13], [.08, .13], [0, .11]], "ceram", 1.16, .82, -2.48, { n: 20 }); skPlant(k, "fern", 1.16, .93, -2.48, .40, 3, null); k.cyl(.62, .012, F2, -.10, .010, -1.70, { n: 44 }); sh(-1.10, -1.70, .7, 1.9); sh(.55, -1.72, 1.25, 1.2); sh(.95, -2.45, .95, .6); },
    // มุมทำงาน: โต๊ะ จอคอม เก้าอี้ ชั้นลอย กระดานหมุด
    desk(k) { const F = indTint("sofa", 0xffffff), sh = IND_SH(k); k.box(.62, .035, 1.30, "oak", .92, .70, -1.72, { b: .010 }); for (const a of [-.27, .27]) for (const e of [-.60, .60]) k.box(.035, .68, .035, "black", .92 + a, .34, -1.72 + e, { b: .006 }); k.box(.44, .40, .34, "whtP", .96, .46, -2.12, { b: .010 }); for (const y of [.36, .55]) k.box(.012, .15, .30, "cream", .735, y, -2.12, { b: .005 }); k.box(.03, .40, .66, "black", 1.10, 1.02, -1.72, { b: .010 }); k.put(new Te(.62, .35).rotateY(-Math.PI / 2), homeMonitor399(), 1.083, 1.025, -1.72, { keep: !0 }); k.box(.10, .16, .05, "steel", 1.12, .78, -1.72, { b: .006 }); k.box(.18, .012, .24, "steel", 1.08, .724, -1.72, { b: .006 }); k.box(.14, .016, .40, "whtP", .74, .728, -1.72, { b: .006 }); k.box(.10, .006, .36, "cream", .74, .739, -1.72, { b: 0 }); k.ball(.024, "whtP", .74, .73, -1.44, { n: 14, s: [1.4, .6, 1] });
      k.cyl(.06, .02, "brass", 1.06, .73, -2.20, { n: 22 }); k.tube([[1.06, .73, -2.20], [1.08, .98, -2.22], [.96, 1.14, -2.18], [.88, 1.10, -2.14]], .008, "brass", { n: 18, k: 7 }); k.lathe([[.075, 0], [.03, .08], [.02, .08], [.07, 0]], "brass", .86, 1.04, -2.12, { n: 22 }); k.lathe([[0, 0], [.035, 0], [.038, .085], [.033, .085], [0, .01]], "ceram", .72, .718, -1.16, { n: 18 }); for (let i = 0; i < 3; i++) k.cyl(.004, .15, ["redP", "yel", "sky"][i], .72 + (i - 1) * .012, .80, -1.16, { n: 6, r: [0, 0, (i - 1) * .18] });
      k.box(.44, .07, .44, F, .34, .44, -1.72, { b: .03 }); k.box(.06, .46, .42, F, .09, .76, -1.72, { b: .03 }); k.cyl(.022, .34, "steel", .34, .24, -1.72, { n: 12 }); for (let i = 0; i < 5; i++) { const a = i * 1.2566; k.box(.24, .025, .035, "black", .34 + Math.cos(a) * .12, .07, -1.72 + Math.sin(a) * .12, { r: [0, -a, 0], b: .006 }); k.ball(.026, "black", .34 + Math.cos(a) * .23, .03, -1.72 + Math.sin(a) * .23, { n: 10 }); }
      for (const y of [1.28, 1.66]) { k.box(1.30, .03, .20, "walnut", -.45, y, -2.58, { b: .004 }); indBooks(k, -.72, y + .015, -2.58, .52, 41 + y * 10 | 0); k.lathe([[0, 0], [.05, 0], [.065, .10], [.055, .10], [0, .08]], "mint", .02, y + .015, -2.57, { n: 18 }); skPlant(k, "fern", .02, y + .11, -2.57, .30, 5, null); } k.box(.82, .52, .02, "oak", -.45, .90, -2.68, { b: .004 }); k.box(.76, .46, .014, "leather", -.45, .90, -2.672, { b: 0 }); for (let i = 0; i < 7; i++) k.box(.10 + (i % 3) * .03, .12, .004, ["yel", "whtP", "sky", "cream", "redP"][i % 5], -.74 + (i % 4) * .19, .99 - (i >> 2) * .19, -2.662, { b: 0, r: [0, 0, (i % 3 - 1) * .08] }); k.lathe([[0, 0], [.13, 0], [.17, .26], [.15, .26], [0, .22]], "ceram", -1.06, 0, -2.36, { n: 26 }); skPlant(k, "broad", -1.06, .24, -2.36, 1.0, 9, null); sh(.92, -1.72, .95, 1.6); sh(.34, -1.72, .75, .75); sh(-1.06, -2.36, .6, .6); },
    // มุมดนตรี: เปียโน ม้านั่ง กีตาร์ แผ่นเสียง
    piano(k) { const F = indTint("sofa", 0xffffff), sh = IND_SH(k); k.box(.34, 1.10, 1.44, "black", -1.12, .57, -1.72, { b: .015 }); k.box(.40, .035, 1.50, "black", -1.11, 1.13, -1.72, { b: .010 }); k.box(.30, .07, 1.44, "black", -.82, .60, -1.72, { b: .012 }); k.box(.17, .018, 1.28, "whtP", -.775, .645, -1.72, { b: .003 }); for (let i = 0; i < 26; i++) i % 7 !== 2 && i % 7 !== 6 && k.box(.095, .014, .020, "black", -.815, .660, -2.33 + i * .0485, { b: 0 }); for (const e of [-.68, .68]) { k.box(.30, .56, .05, "black", -.82, .30, -1.72 + e, { b: .008 }); } k.box(.02, .24, .46, "cream", -.90, .86, -1.72, { b: .003, r: [0, 0, .18] }); k.lathe([[0, 0], [.05, 0], [.035, .06], [.06, .16], [.045, .22], [.04, .22], [0, .03]], "sky", -1.10, 1.148, -2.22, { n: 22 }); skPlant(k, "fern", -1.10, 1.33, -2.22, .36, 6, null); k.box(.02, .20, .16, "brass", -1.10, 1.25, -1.30, { b: .004, r: [0, 0, .12] });
      k.box(.34, .07, .62, F, -.38, .45, -1.72, { b: .03 }); for (const a of [-.12, .12]) for (const e of [-.25, .25]) k.box(.035, .42, .035, "black", -.38 + a, .21, -1.72 + e, { b: .005 }); k.on(k.grp(1.02, .40, -2.44, 0), () => { k.cur.p.rotation.set(-.16, -.25, 0); k.ball(.17, "org", 0, -.10, 0, { n: 26, s: [1, .92, .30] }); k.ball(.13, "org", 0, .14, 0, { n: 24, s: [1, .85, .36] }); k.cyl(.045, .012, "black", 0, .06, .050, { n: 20, r: [Math.PI / 2, 0, 0] }); k.box(.045, .58, .025, "walnut", 0, .52, .03, { b: .004 }); k.box(.065, .13, .02, "walnut", 0, .87, .02, { b: .004 }); }); for (const [x, y] of [[-.42, 1.72], [.02, 1.72], [.46, 1.72], [-.20, 1.32], [.24, 1.32]]) { k.box(.36, .36, .014, ["cream", "sky", "redP", "yel", "mint"][(x * 10 + y * 10 + 60 | 0) % 5], x, y, -2.68, { b: .003 }); k.cyl(.14, .006, "black", x, y, -2.670, { n: 32, r: [Math.PI / 2, 0, 0] }); k.cyl(.045, .008, "redP", x, y, -2.668, { n: 18, r: [Math.PI / 2, 0, 0] }); } k.box(.90, .50, .36, "oak", .12, .25, -2.48, { b: .012 }); k.box(.38, .10, .30, "walnut", .10, .55, -2.48, { b: .010 }); k.cyl(.12, .010, "black", .08, .607, -2.48, { n: 30 }); k.cyl(.56, .012, indTint("cush", 0xffffff), .35, .010, -1.45, { n: 44 }); sh(-1.0, -1.72, .95, 1.8); sh(-.38, -1.72, .6, .9); sh(.12, -2.4, 1.2, .6); sh(1.02, -2.4, .5, .4); },
    // ครัวเบเกอรี่: เตาอบ ชั้นเปิด โต๊ะไม้นวดแป้ง
    bake(k) { const T = indTint("cab", 0xffffff), sh = IND_SH(k); k.box(1.26, .80, .52, T, .46, .43, -2.42, { b: .012 }); k.box(1.30, .045, .56, "hinoki", .46, .855, -2.41, { b: .010 }); for (let i = 0; i < 3; i++) { k.box(.395, .60, .018, T, .05 + i * .415, .42, -2.152, { b: .008 }); k.ball(.016, "brass", .05 + i * .415, .62, -2.135, { n: 10 }); } k.box(.66, 1.78, .54, T, -.86, .92, -2.42, { b: .012 }); k.box(.56, .46, .03, "steel", -.86, 1.02, -2.142, { b: .010 }); k.box(.42, .28, .012, "black", -.86, .99, -2.124, { b: .004 }); k.put(new Te(.36, .20), indTv(1), -.86, .97, -2.116, { keep: !0 }); k.cyl(.011, .46, "steel", -.86, 1.20, -2.095, { n: 10, r: [0, 0, Math.PI / 2] }); for (let i = 0; i < 4; i++) k.cyl(.020, .018, "black", -1.01 + i * .10, 1.32, -2.128, { n: 14, r: [Math.PI / 2, 0, 0] }); k.box(.56, .30, .016, T, -.86, .42, -2.142, { b: .006 });
      for (const y of [1.36, 1.72]) { k.box(1.24, .03, .22, "walnut", .46, y, -2.57, { b: .004 }); for (let i = 0; i < 6; i++) { const x = -.06 + i * .205; k.cyl(.052, .13, ["cream", "yel", "org", "whtP", "mint", "redP"][(i + (y > 1.5 ? 2 : 0)) % 6], x, y + .08, -2.57, { n: 18 }); k.cyl(.045, .022, "walnut", x, y + .155, -2.57, { n: 16 }); } } for (let i = 0; i < 4; i++) { k.cyl(.006, .10, "steel", .02 + i * .13, 1.28, -2.52, { n: 6 }); k.ball(.035, i & 1 ? "steel" : "oak", .02 + i * .13, 1.20, -2.52, { n: 14, s: [1, 1.2, .3] }); } k.box(.26, .20, .22, "redP", .98, .98, -2.42, { b: .04 }); k.cyl(.09, .10, "steel", .90, .93, -2.26, { n: 24 }); k.box(.46, .012, .30, "steel", .32, .884, -2.38, { b: .004 }); for (let i = 0; i < 6; i++) k.ball(.052, "org", .18 + (i % 3) * .14, .905, -2.45 + (i / 3 | 0) * .14, { n: 16, s: [1, .72, 1] });
      k.on(k.grp(0, -IND_LO, 0), () => { k.box(1.62, .06, .62, "oak", 0, .80, -1.20, { b: .012 }); for (const x of [-.72, .72]) for (const e of [-.24, .24]) k.box(.07, .77, .07, "oak", x, .385, -1.20 + e, { b: .010 }); k.box(1.42, .025, .46, "walnut", 0, .40, -1.20, { b: .006 }); k.lathe([[0, 0], [.10, 0], [.17, .12], [.155, .12], [0, .02]], "ceram", -.46, .415, -1.20, { n: 26 }); k.box(.34, .20, .28, "linen", .42, .51, -1.20, { b: .05 }); k.cyl(.26, .004, "whtP", 0, .832, -1.18, { n: 36 }); k.lathe([[0, 0], [.07, 0], [.13, .10], [.12, .10], [0, .02]], "mint", -.56, .83, -1.20, { n: 28 }); k.ball(.09, "cream", -.56, .90, -1.20, { n: 18, s: [1, .5, 1] }); for (let i = 0; i < 3; i++) k.ball(.034, "cream", .55 + (i % 2) * .08, .86, -1.28 + i * .07, { n: 14, s: [1, 1.2, 1] }); }); sh(0, -1.20, 2.0, 1.0); sh(-.1, -2.35, 2.8, .95); },
    // ห้องวาดรูป: ขาตั้งเฟรม โต๊ะสี เตียงเดี่ยว ภาพติดผนัง
    paint(k) { const B = indTint("bed", 0xffffff); k.box(1.60, .22, .82, "whtP", .30, .20, -2.22, { b: .02 }); k.box(1.56, .17, .78, "cream", .30, .38, -2.22, { b: .06 }); k.box(1.00, .11, .84, B, .58, .46, -2.22, { b: .05 }); k.box(.30, .12, .44, "whtP", -.30, .52, -2.22, { b: .05 }); for (const s of [-1, 1]) k.cyl(.012, 1.62, "oak", .58, .80, -.86 + s * .20, { n: 10, r: [s * .12, 0, -.05] }); k.cyl(.012, 1.60, "oak", .78, .78, -.86, { n: 10, r: [0, 0, .22] }); k.box(.05, .025, .56, "oak", .56, .92, -.86, { b: .005 }); k.box(.022, .62, .54, "cream", .575, 1.25, -.86, { b: .004, r: [0, 0, -.05] }); k.put(new Te(.50, .58).rotateY(-Math.PI / 2), indArt(), .558, 1.25, -.86, { keep: !0, r: [0, 0, -.05] }); k.cyl(.17, .025, "oak", -.02, .84, -1.28, { n: 28 }); k.cyl(.018, .84, "oak", -.02, .42, -1.28, { n: 10 }); k.cyl(.13, .02, "oak", -.02, .02, -1.28, { n: 24 }); for (let i = 0; i < 5; i++) k.cyl(.026, .06, ["redP", "yel", "sky", "mint", "org"][i], -.02 + Math.cos(i * 1.257) * .10, .882, -1.28 + Math.sin(i * 1.257) * .10, { n: 14 });
      for (const [x, y, w, h, c] of [[-.80, 1.55, .44, .56, "sky"], [-.25, 1.70, .34, .34, "yel"], [.22, 1.55, .40, .52, "org"], [.78, 1.66, .50, .36, "mint"]]) { k.box(w, h, .025, "oak", x, y, -2.68, { b: .005 }); k.box(w - .06, h - .06, .012, c, x, y, -2.664, { b: 0 }); k.ball(w * .17, "cream", x - w * .1, y + h * .1, -2.662, { n: 16, s: [1, 1, .05] }); k.box(w - .06, h * .24, .006, "grnP", x, y - h * .30, -2.656, { b: 0 }); } k.cyl(.008, .36, "black", -.05, 2.27, -1.36, { n: 8 }); k.ball(.15, "cream", -.05, 1.98, -1.36, { n: 26 }); },
  };
  // v398. Window-space dimensions in metres. Use the same kit and slot lifetime as indSet.
  function homeFlower398(k,x,y,z,c,h=.24){
    k.cyl(.004,h,"grnP",x,y+h/2,z,{n:6});
    k.ball(.042,"grnP",x+.023,y+h*.52,z,{n:8,s:[1,.32,.49],r:[0,0,.65]});
    for(let j=0;j<5;j++){
      const a=j*Math.PI*.4;
      k.ball(.027,c,x+.031*Math.cos(a),y+h+.031*Math.sin(a),z,{n:8,s:[1,1,.48]});
    }
    k.ball(.021,"yel",x,y+h,z+.014,{n:8});
  }
  function homePot398(k,x,y,z,c,r,h){
    k.lathe([[0,0],[.72*r,0],[r,.36*h],[.94*r,.68*h],[.52*r,.89*h],[.58*r,h],[.46*r,h],[.42*r,.89*h],[.72*r,.65*h],[.52*r,.16*h],[0,.16*h]],c,x,y,z,{n:22});
  }
  function homeStudio398(k,v){
    const read=v==="library",write=v==="journal",bloom=v==="florist",clay=v==="pottery";
    const wood=read||clay?"walnut":"oak",F=indTint("sofa",0xffffff),C=indTint("cush",0xffffff);
    const box=(x,y,z,w,h,d,c,b=.006)=>k.box(w,h,d,c,x,y,z,{b});
    const sh=IND_SH(k);
    // A different wall treatment and work light in each household.
    if(bloom){
      for(const x of [-1.13,.95]){
        for(const a of [-1,1])k.cyl(.005,.68,"walnut",x+.067*a,2.12,-1.63,{n:6});
        homePot398(k,x,1.69,-1.63,"cream",.142,.175);
        for(let a=0;a<6;a++)for(let i=0;i<5;i++){
          const t=a*2.4;
          k.ball(.054,i%2?"mint":"grnP",x+(.092+.02*i)*Math.cos(t),1.87-.068*i+.087*Math.sin(t),-1.63+(.092+.018*i)*Math.sin(t),{n:8,s:[.71,1,.45],r:[0,t,.5*Math.sin(t+i)]});
        }
      }
    }else if(write){
      box(.70,1.34,-2.595,.84,.53,.036,"walnut");
      box(.70,1.34,-2.57,.78,.475,.018,"oak");
      for(let i=0;i<4;i++){
        const x=.44+i*.178,y=1.31+.048*Math.cos(i*2);
        k.box(.154,.204,.006,["cream","mint","whtP","yel"][i],x,y,-2.554,{r:[0,0,.1*Math.sin(i*6.8)]});
        k.ball(.016,"redP",x,y+.08,-2.542,{n:8});
      }
    }else if(clay){
      for(let i=0;i<5;i++)for(let j=0;j<4;j++)box(.44+i*.176,.78+j*.176,-2.595,.172,.172,.022,["mint","ceram","sky","cream"][(i*3+j)%4],.004);
      k.cyl(.009,.48,"black",-.47,2.22,-1.21,{n:8});
      k.lathe([[.22,0],[.19,.10],[.075,.20],[0,.22]],"org",-.47,1.79,-1.21,{n:20});
      k.ball(.062,"cream",-.47,1.80,-1.21,{n:12});
    }
    const side=read?1:-1;
    if(!bloom)for(let i=0;i<12;i++)box(-side*(.38+.078*i),1.13,-2.65,.052,2.24,.045,wood,.004);
    const sx=.83*side;
    box(sx,1.02,-2.635,.92,2.04,.03,wood);
    for(const a of [-1,1]) box(sx+a*.44,1.02,-2.49,.04,2.04,.32,wood);
    for(let j=0;j<6;j++){
      const y=.36+j*.33;
      box(sx,y,-2.49,.89,.032,.32,wood);
      if(j===5)break;
      if((read||write)&&j!==2)indBooks(k,sx,y+.016,-2.46,.77,151+j*7);
      else for(let i=-1;i<=1;i++){
        const x=sx+i*.264,h=.13+.045*((j+i+3)%3);
        homePot398(k,x,y+.016,-2.46,["ceram","mint",C,"cream","sky"][(j+i+5)%5],.085,h);
        if(bloom&&i===0&&j%2===0)homeFlower398(k,x,y+h,-2.46,"redP",.076);
      }
    }
    box(sx,.175,-2.46,.85,.34,.24,F);
    for(const a of [-1,1])box(sx+.1*a,.2,-2.33,.068,.018,.02,"brass");
    sh(sx,-2.44,1.14,.54);
    // Woven rug and inset stripes, turned legs, layered cushions.
    box(0,.013,-1.35,2.08,.012,1.46,F);
    for(const a of [-1,1])for(const y of [.60,.65])box(0,.021,-1.35+a*y,2.03,.004,.023,"cream",0);
    const workZone=k.grp(0,0,-1.82,write?-.48:read?.42:0);
    k.on(workZone,()=>k.on(k.grp(0,0,1.82),()=>{
    if(read||write){
      const x=read?-.23:0,z=-1.82;
      for(const a of [-1,1])for(const b of [-1,1])k.cyl(.032,.37,wood,x+.235*a,.19,z+.218*b,{n:10});
      box(x,.41,z,.64,.16,.59,F,.065);box(x,.77,z-.28,.66,.73,.16,F,.065);
      if(read)for(const a of [-1,1])box(x+.35*a,.53,z,.11,.28,.59,C,.047);
      sh(x,z,1.1,.89);
    }
    if(read){
      k.cyl(.255,.04,"oak",.49,.49,-1.50,{n:32});
      k.cyl(.036,.47,"brass",.49,.25,-1.50,{n:12});
      k.cyl(.17,.03,"brass",.49,.04,-1.50,{n:24});
      homePot398(k,.61,.51,-1.60,"mint",.075,.14);
      homeFlower398(k,.61,.62,-1.60,"org");
      k.cyl(.022,1.48,"brass",-.97,.74,-1.98,{n:10});
      k.cyl(.195,.04,"walnut",-.97,.026,-1.98,{n:24});
      k.lathe([[.25,0],[.16,.28],[.15,.28],[.24,0]],"cream",-.97,1.31,-1.98,{n:26});
      k.ball(.081,"yel",-.97,1.35,-1.98,{n:12});
    }else{
      const h=write?.705:.725,z=write?-1.24:-1.19;
      box(0,h-.034,z,1.78,.068,.61,wood,.018);
      for(const a of [-1,1])for(const b of [-1,1])box(a*.78,h*.46,z+b*.24,.066,h*.92,.066,wood);
      for(const a of [-1,1]){
        box(a*.55,h-.135,z,.52,.14,.54,F);
        box(a*.55,h-.13,z+.28,.12,.026,.03,"brass");
      }
      sh(0,z,2.16,.93);
      if(write){
      k.cyl(.115,.022,"brass",.64,.716,-1.43,{n:20});
      k.cyl(.012,.412,"brass",.64,.926,-1.43,{n:10});
      k.box(.285,.021,.019,"brass",.507,1.125,-1.43);
      k.lathe([[.124,0],[.065,.107],[.045,.122],[0,.122]],"grnP",.391,1.012,-1.43,{n:20});
      k.ball(.049,"yel",.391,1.022,-1.43);
        box(0,h+.009,-1.37,.44,.018,.26,"navyP");
        for(const a of [-1,1])box(a*.105,h+.021,-1.37,.202,.01,.247,"cream",.002);
        for(let j=0;j<4;j++)box(.54,h+.027+j*.054,z,.34,.05,.24,j%2?C:F);
        k.cyl(.058,.12,"mint",-.52,h+.06,z,{n:16});
        for(let j=0;j<5;j++)k.cyl(.008,.18,j%2?"org":"navyP",-.55+j*.014,h+.10+j*.012,z,{n:6});
      }
      if(clay){
        k.cyl(.222,.06,"steel",0,h+.03,-1.32,{n:32});
        for(const a of [-1,1])homePot398(k,a*.58,h,z,a>0?"ceram":"org",.118,a>0?.25:.16);
      }
      if(bloom){
        homePot398(k,.12,h,-1.32,"mint",.122,.19);
        for(const a of [-1,1]){
          homePot398(k,a*.59,h,z,"cream",.127,.18);
          for(let j=-1;j<=1;j++)homeFlower398(k,a*.59+j*.068,h+.15,z+.03*j,j===0?"org":"redP",j===0?.37:.25);
          homeFlower398(k,.12+a*.069,h+.13,-1.32,"cream",.19);
        }
      }
    }
    }));
  }
  function homeDetail398(k,v){
    if(!studio398.includes(v))return;
    // Clock face behind the two moving hands.
    const x=v==="library"?-.63:.71;
    const y=1.89;
    for(const [r,z,c] of [[.175,-2.589,"walnut"],[.153,-2.57,"cream"]])
      k.cyl(r,.022,c,x,y,z,{n:32,r:[Math.PI/2,0,0]});
    for(let i=0;i<12;i++)k.ball(.008,"brass",x+.13*Math.sin(i*Math.PI/6),y+.13*Math.cos(i*Math.PI/6),-2.554,{n:6});
  }
  function homeProps398(S,mk){
    const p=S.pr;
    p.minute398=mk(k=>{
      k.box(.013,.117,.012,"black",0,.049,0,{b:.003});
    });
    p.hour398=mk(k=>{
      k.box(.016,.083,.012,"walnut",0,.032,0,{b:.003});
    });
    p.clay398=mk(k=>{
      homePot398(k,0,0,0,"org",.122,.192);
      k.ball(.013,"cream",.117,.083,0,{n:8});
    });
    p.stem398=mk(k=>homeFlower398(k,0,0,0,"yel",.30));
    p.pen398=mk(k=>k.cyl(.008,.142,"navyP",0,.071,0,{n:8}));
  }

  const studio398=["library","journal","pottery","florist"];
  for(const v of studio398)IND_K[v]=k=>homeStudio398(k,v);
  function homeTick398(S){
    if(!studio398.includes(S.v))return;
    const p=S.pr, time=j.time*24;
    for(const hand of [p.minute398,p.hour398]){
      const minute=hand===p.minute398;
      hand.visible=true;
      hand.position.set(S.v==="library"?-.63:.71,1.89,minute?-2.53:-2.544).applyMatrix4(S.g.matrixWorld);
      hand.rotation.set(0,S.w.ry,-Math.PI*2*(time%(minute?1:12))/(minute?1:12),"YXZ");
    }
    if(S.v==="pottery"){
      const o=p.clay398;
      o.visible=true;
      o.position.set(0,.785,-1.32).applyMatrix4(S.g.matrixWorld);
      const t=S.p&&!S.p.out?S.p.q:0;
      const lift=.5-.5*Math.cos(t*Math.PI/4);
      o.scale.set(1-.12*lift,1+.32*lift,1-.12*lift);
      o.rotation.set(0,S.w.ry+Math.PI*t,0);
    }
  }
  function homeMonitor399(){
    return IND.monitor399??=(()=>{
      const m=new be({map:ccsArcTex(320,180,c=>{
        c.fillStyle="#162939";c.fillRect(0,0,320,180);
        c.fillStyle="#466880";c.fillRect(0,0,320,18);
        for(let i=0;i<3;i++){c.fillStyle=["#ffd09a","#f58173","#89e7be"][i];c.beginPath();c.arc(12+12*i,9,3,0,7);c.fill()}
        c.fillStyle="#fff6df";c.fillRect(64,25,130,149);
        for(let i=0;i<13;i++){c.fillStyle=i?"#a8b1ac":"#263c59";c.fillRect(76,39+9*i,i?76+(i*13%30):54,i?3:5)}
        for(let i=0;i<6;i++){c.fillStyle=i%2?"#6bd4c2":"#faa264";c.fillRect(210+i*15,135-i*13,10,20+i*13)}
      })});m.name="ind_tv";return m;
    })();
  }
  function homeAccessories399(k,v){
    if(v==="desk"){
      k.box(1.53,.018,1.48,"linen",.33,.018,-1.63,{b:.006});
      for(let i=0;i<6;i++)k.box(1.51,.004,.021,"mint",.33,.029,-.93-i*.054);
      k.box(.73,.58,.36,"oak",-.48,.301,-2.43,{b:.018});
      for(let j=0;j<3;j++){
        k.box(.68,.155,.024,"cream",-.48,.123+.18*j,-2.24,{b:.01});
        k.box(.11,.016,.02,"brass",-.48,.123+.18*j,-2.22);
      }
      k.box(.469,.207,.305,"steel",-.49,.694,-2.42,{b:.023});
      k.box(.357,.051,.028,"black",-.49,.667,-2.258);
      k.box(.26,.007,.18,"whtP",-.49,.65,-2.19);
      k.box(.29,.186,.015,"whtP",-.49,.859,-2.52,{r:[-.27,0,0]});
      k.box(.319,.507,.398,"black",.99,.278,-1.34,{b:.014});
      for(const y of [.174,.378]){
        k.cyl(.086,.017,"steel",.99,y,-1.134,{r:[Math.PI/2,0,0]});
        k.tor(.071,.009,"mint",.99,y,-1.123,{n:22});
      }
    }
    if(v==="island"){
      for(let i=0;i<5;i++)for(let h=0;h<3;h++)
        k.box(.162,.122,.017,(i+h)%2?"cream":"mint",-.27+.17*i,.955+h*.129,-2.664);
      k.box(.48,.017,.027,"brass",.257,1.33,-2.562);
      for(let i=0;i<3;i++){
        const x=.117+i*.134;
        k.cyl(.009,.165,"walnut",x,1.258,-2.542);
        k.ball(.036,"steel",x,1.168,-2.541,{s:[1,1.48,.4]});
      }
      k.box(.218,.303,.034,"walnut",-.764,1.019,-2.598,{b:.016,r:[-.11,0,0]});
      k.cyl(.04,.09,"walnut",-.764,1.196,-2.614);
    }
    if(v==="paint"||v==="tv"){
      const x=v==="paint"?-1.01:-.52;
      k.box(.54,.035,.395,"oak",x,.568,-1.06);
      for(const dx of [-.22,.22])for(const dz of [-.152,.152])k.cyl(.021,.56,"walnut",x+dx,.28,-1.06+dz);
      if(v==="paint"){
        for(let j=0;j<4;j++){
          k.cyl(.048,.113,["redP","yel","mint","sky"][j],x-.18+j*.116,.647,-1.09);
          k.cyl(.049,.012,"cream",x-.18+j*.116,.706,-1.09);
        }
      }else{
        k.lathe([[0,0],[.085,0],[.14,.085],[.123,.085],[0,.02]],"redP",x,.586,-1.06,{n:18});
        for(let a=0;a<11;a++)k.ball(.034,"cream",x+.084*Math.sin(a*2.2),.671+.025*Math.sin(a),-1.06+.07*Math.cos(a*2.2),{n:8});
      }
    }
  }
  IND_K.dining=k=>{
    const seat=indTint("sofa",0xffffff);
    // Sideboard with recessed drawers, wall shelves and a coffee station.
    k.box(2.45,.73,.39,"walnut",0,.385,-2.47,{b:.016});
    k.box(2.51,.046,.46,"cream",0,.77,-2.46,{b:.008});
    for(let i=-2;i<=2;i++){
      k.box(.466,.61,.032,seat,i*.482,.394,-2.261,{b:.007});
      k.box(.15,.018,.022,"brass",i*.482,.61,-2.233);
    }
    for(const y of [1.22,1.62]){
      k.box(1.12,.036,.22,"oak",-.63,y,-2.56);
      for(let i=0;i<5;i++)homePot398(k,-1.04+.21*i,y+.018,-2.53,["ceram","mint","org","cream","sky"][i],.077,.112+.032*(i%3));
    }
    k.box(.43,.38,.29,"steel",.79,.986,-2.46,{b:.03});
    k.box(.34,.25,.12,"black",.79,.941,-2.31,{b:.01});
    for(const x of [.7,.88])k.cyl(.043,.087,"cream",x,.848,-2.26);
    for(let i=0;i<3;i++)k.cyl(.016,.016,"brass",.68+i*.11,1.12,-2.308,{r:[1.57,0,0]});
    k.box(.92,.66,.04,"walnut",.61,1.63,-2.654);
    k.box(.85,.59,.02,"sky",.61,1.63,-2.62);
    k.ball(.14,"yel",.8,1.72,-2.6,{s:[1,1,.12]});
    for(let i=0;i<3;i++)k.ball(.19,["mint","grnP","navyP"][i],.41+.20*i,1.43,-2.58+.03*i,{s:[1.11,.72,.12]});
    // Four place settings on an oval table.
    k.cyl(.73,.052,"oak",0,.701,-1.30,{n:48,s:[.83,1,1]});
    k.lathe([[0,0],[.32,0],[.32,.05],[.09,.15],[.08,.56],[.22,.68],[0,.68]],"walnut",0,0,-1.30,{n:24});
    IND_SH(k)(0,-1.30,1.98,1.86);
    for(let i=0;i<4;i++){
      const a=i*Math.PI/2;
      k.on(k.grp(0,0,-1.30,a),()=>{
        const d=i%2?.777:.882;
        k.box(.402,.095,.41,seat,0,.428,-d,{b:.038});
        for(const x of [-.168,.168])for(const t of [-.16,.16])k.cyl(.022,.398,"walnut",x,.201,-d+t,{n:10});
        for(const x of [-.175,.175])k.box(.032,.418,.028,"walnut",x,.641,-d-.196);
        k.box(.411,.13,.047,"walnut",0,.813,-d-.196,{b:.023});
        const z=i%2?-.38:-.473;
        k.cyl(.154,.006,"cream",0,.731,z,{s:[1.22,1,.94]});
        k.cyl(.114,.015,"ceram",0,.745,z);
        for(let j=-1;j<=1;j++)k.ball(.038,["org","yel","grnP"][j+1],j*.055,.766,z+.018*j,{s:[1,.71,1]});
        k.cyl(.037,.098,"sky",.142,.784,z+.098);
        k.box(.012,.008,.168,"steel",-.144,.74,z);
      });
    }
    homePot398(k,0,.728,-1.30,"mint",.083,.136);
    for(let i=-1;i<=1;i++)homeFlower398(k,.044*i,.835,-1.30,"org",.19+.045*i);
    for(const x of [-.37,.37]){
      k.cyl(.008,.52,"black",x,2.13,-1.3);
      k.lathe([[.19,0],[.145,.109],[.06,.174],[0,.18]],"brass",x,1.72,-1.30,{n:28});
      k.ball(.057,"cream",x,1.726,-1.30);
    }
  };
  const IND_V = [["desk","library","piano","sofa","journal","tv"],["dining","island","pottery","bake","florist"],["plant","journal","paint","library"]];
  function indTv(o) { return IND[o ? "ov" : "tv"] ??= (() => { const m = new be({ map: ccsArcTex(256, 144, (c, w, h) => { if (o) { const g = c.createRadialGradient(w / 2, h * .8, 8, w / 2, h * .6, w * .55); g.addColorStop(0, "#ffb35a"); g.addColorStop(1, "#7a2c0c"); c.fillStyle = g; c.fillRect(0, 0, w, h); c.fillStyle = "#c98a4a"; for (let i = 0; i < 4; i++) { c.beginPath(); c.ellipse(w * (.2 + i * .2), h * .70, 20, 14, 0, 0, 7); c.fill(); } return; } c.fillStyle = "#7fd0f2"; c.fillRect(0, 0, w, h); c.fillStyle = "#fff"; for (const [x, y] of [[40, 30], [150, 22], [215, 44]]) { c.beginPath(); c.ellipse(x, y, 20, 9, 0, 0, 7); c.fill(); } c.fillStyle = "#6cbf5a"; c.fillRect(0, h * .72, w, h); c.fillStyle = "#b5793e"; for (const [x, y, l] of [[20, 84, 50], [110, 66, 44], [190, 82, 46]]) c.fillRect(x, y, l, 10); c.fillStyle = "#ffd23e"; for (const x of [34, 54, 122, 140, 206]) { c.beginPath(); c.arc(x, 56, 5, 0, 7); c.fill(); } skPaw(c, 86, 96, 15, "#c96a2c"); }) }); m.name = "ind_tv"; return m; })(); }
  const indArt = () => IND.art ??= (() => { const m = new be({ map: ccsArcTex(256, 300, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, "#8fd0ee"); g.addColorStop(.55, "#fbe3b4"); c.fillStyle = g; c.fillRect(0, 0, w, h); c.fillStyle = "#7fb069"; c.beginPath(); c.moveTo(0, h * .62); c.quadraticCurveTo(w * .3, h * .48, w * .6, h * .62); c.quadraticCurveTo(w * .85, h * .70, w, h * .58); c.lineTo(w, h); c.lineTo(0, h); c.fill(); c.fillStyle = "#d77b3a"; c.beginPath(); c.ellipse(w * .5, h * .72, 46, 34, 0, 0, 7); c.fill(); c.beginPath(); c.arc(w * .5, h * .58, 32, 0, 7); c.fill(); skPaw(c, w * .5, h * .58, 14, "#7a3c18"); }) }); m.name = "ind_art"; return m; })();
  // ของในมือ
  function indProps(S) {
    const mk = (f) => { const o = new J(), k = skKit(o); f(k, o); k.done(); indSkin(o, S); o.visible = !1; K.add(o); return o; }, P = S.pr = {};
    P.rest405=mk(k=>{
      k.box(.51,.12,.245,"oak",0,.94,0,{b:.012});
      for(const x of [-.202,.202])k.box(.052,.88,.212,"walnut",x,.44,0);
    });
    // Book coordinates: +Z faces the reader, +X is the reader's right.
    function printPage(k,side,z,cover){
      const tilt=cover?-.22*side:0;
      const ink=(x,y,w,h,c)=>{
        const u=side*x*Math.cos(tilt)+z*Math.sin(tilt);
        const v=-side*x*Math.sin(tilt)+z*Math.cos(tilt);
        k.box(w,h,.0006,c,u,y,v,{r:[0,tilt,0]});
      };
      ink(.056,.055,.071,.009,side>0?"org":"mint");
      for(let i=0;i<7;i++)ink(.057,.033-.013*i,i===6?.046:.076-.006*(i%3),.003,"walnut");
    }
    P.book=mk(k=>{
      k.box(.015,.187,.021,"navyP",0,0,-.003,{b:.003});
      for(const side of [-1,1]){
        const a=-side*.22;
        k.box(.125,.185,.009,"navyP",side*.063,0,.005,{b:.002,r:[0,a,0]});
        k.box(.116,.171,.016,"cream",side*.056,0,.017,{b:.002,r:[0,a,0]});
        printPage(k,side,.0152,true);
        k.box(.058,.009,.002,"brass",side*.066,.036,0,{r:[0,a,0]});
      }
    });
    P.page=mk(k=>{
      k.box(.112,.166,.0015,"cream",.056,0,0);
      printPage(k,1,.0012,false);printPage(k,1,-.0012,false);
    });
    P.mug = mk((k) => { k.lathe([[0, 0], [.034, 0], [.038, .01], [.038, .085], [.033, .085], [.032, .012], [0, .010]], "ceram", 0, 0, 0, { n: 22 }); k.tor(.024, .006, "ceram", .046, .044, 0, { n: 16 }); }); P.knife = mk((k) => { k.box(.020, .026, .10, "walnut", 0, 0, 0, { b: .006 }); k.box(.004, .046, .17, "steel", 0, -.008, .13, { b: 0 }); });
    P.carrot = mk((k) => { k.cyl(.020, .15, "org", 0, 0, 0, { n: 14, r1: .013, r: [0, 0, Math.PI / 2] }); for (let i = 0; i < 6; i++) k.cyl(.018, .008, "org", -.13 - (i % 3) * .026, -.012, -.03 + (i / 3 | 0) * .05, { n: 12 }); }); P.spoon = mk((k) => { k.cyl(.008, .27, "oak", 0, .02, 0, { n: 10 }); k.ball(.026, "oak", 0, -.125, 0, { n: 14, s: [1, .5, 1.2] }); });
    P.pots = mk((k) => { for (const [x, q, m] of [[-.34, "fern", "ceram"], [.02, "broad", "mint"], [.36, "fern", "org"]]) { k.lathe([[0, 0], [.055, 0], [.075, .11], [.065, .11], [0, .09]], m, x, 0, 0, { n: 20 }); skPlant(k, q, x, .10, 0, .34, x * 9 | 0, null); } k.box(1.10, .025, .20, "oak", 0, -.013, 0, { b: .006 }); }); P.can = rsdTool("can"); P.can && (indSkin(P.can, S), P.can.visible = !1, P.can.removeFromParent(), K.add(P.can)); P.pad = mk((k) => { k.box(.15, .035, .075, "black", 0, 0, 0, { b: .014 }); for (const e of [-1, 1]) { k.box(.035, .045, .07, "black", e * .068, -.012, .020, { b: .014 }); k.cyl(.012, .012, "redP", e * .040, .022, -.006, { n: 12 }); } }); P.pin = mk((k) => { k.cyl(.030, .30, "oak", 0, 0, 0, { n: 20, r: [0, 0, Math.PI / 2] }); k.cyl(.012, .46, "walnut", 0, 0, 0, { n: 12, r: [0, 0, Math.PI / 2] }); }); P.dough = mk((k) => k.ball(.12, "cream", 0, .045, 0, { n: 26, s: [1, .55, .9] })); P.brush = mk((k) => { k.cyl(.006, .20, "oak", 0, .06, 0, { n: 8 }); k.cyl(.007, .03, "steel", 0, .17, 0, { n: 8 }); k.lathe([[.007, 0], [.010, .015], [0, .045]], "redP", 0, .184, 0, { n: 10 }); }); P.pal = mk((k) => { k.cyl(.13, .010, "oak", 0, 0, 0, { n: 28, s: [1.15, 1, .85] }); for (let i = 0; i < 6; i++) k.ball(.020, ["redP", "yel", "sky", "mint", "org", "whtP"][i], Math.cos(i * .9 + .5) * .085, .009, Math.sin(i * .9 + .5) * .062, { n: 10, s: [1, .4, 1] }); }); homeProps398(S,mk); P.door = mk((k) => { k.box(.58, 1.58, .05, "whtP", .29, 0, 0, { b: .015 }); k.box(.022, .50, .035, "steel", .52, .10, .040, { b: .006 }); k.box(.20, .15, .004, "yel", .24, .35, .028, { b: 0 }); });
  }
  const indSkin = (o, S) => o.traverse((m) => { m.userData.noMerge = m.userData.noOcc = m.userData.noCull = !0; if (!m.isMesh) return; m.castShadow = m.receiveShadow = !1; m.frustumCulled = !1; const s = (m.userData.src9 ??= m.material); m.material = Array.isArray(s) ? s.map((e) => indMat(e, S)) : indMat(s, S); });
  function indSlot() {
    const u = hsWinMat().uniforms, S = { mc: new Map(), kit: {}, w: null, U: { uWM: { value: new Oe() }, uWS: { value: new me(1, 1) }, uRB: { value: new Kt(1, 1, 2.7, 0) }, uOn: { value: 0 }, uCl: { value: 0 }, uN: u.uN, uTop: u.uTop, uBot: u.uBot }, g: new J() }; S.g.visible = !1; S.g.userData.noMerge = !0; K.add(S.g); indProps(S); IND.S.push(S); return S;
  }
  const indOk = (w) => !w.hall && !/lobby|st$|hall/.test(w.rm) && w.w * w.h > .5 && w.ty < 3;
  function indFree(S) { if (S.w) { const i = VLG.W.indexOf(S.w), b = VLG.wi.geometry.attributes.aB; b.array[i * 4 + 3] = 0; b.needsUpdate = !0; const R1 = VLG.rooms.get(S.w.rm); R1 && (R1.rl = 0); } S.w = null; S.g.visible = !1; for (const n in S.pr) S.pr[n].visible = !1; if (S.p) { S.p.rig.root.visible = !1; S.p.s = null; S.p = null; } }
  // แต่ละบ้านไล่แบบห้องไม่ซ้ำกับบ้านข้าง ๆ
  function indVar(rm) { if (!IND.vr) { IND.vr = {}; const n = [0, 1, 0]; for (const side of [!1, !0]) for (const w of VLG.W) if (indOk(w) && /s$/.test(w.rm) === side && IND.vr[w.rm] === undefined) IND.vr[w.rm] = n[w.ty | 0]++; } return IND.vr[rm] ?? 0; }
  function indSet(S, w) {
    indFree(S); S.w = w; const ty = w.ty | 0, i = VLG.W.indexOf(w), b = VLG.wi.geometry.attributes.aB, R1 = VLG.rooms.get(w.rm), sd = R1.id, fl = Math.max(.5, w.fl); b.array[i * 4 + 3] = 1; b.needsUpdate = !0; R1.rl = 1; S.R = R1; S.fl = fl; S.rw = Math.max(w.w * .5 + .55, 1.35); S.ty = ty; const v = S.v = IND_V[ty][indVar(w.rm) % IND_V[ty].length];
    if (!S.kit[v]) { const p = IND.P[v] ??= (() => { const g = new J(), k = skKit(g); IND_K[v](k); homeAccessories399(k,v); homeDetail398(k,v); k.done(); return g; })(), o = p.clone(!0); indSkin(o, S); o.visible = !1; S.g.add(o); S.kit[v] = o; } for (const q in S.kit) S.kit[q].visible = q === v;
    S.g.position.set(w.x, w.y - fl, w.z); S.g.rotation.set(0, w.ry, 0); S.g.visible = !0; S.g.updateMatrixWorld(!0); S.U.uWM.value.makeRotationY(w.ry).setPosition(w.x, w.y, w.z).invert(); S.U.uWS.value.set(w.w, w.h); S.U.uRB.value.set(S.rw, fl, w.dp, Math.round(sd * 137) / 100); S.t = sd * 3.7;
    const C = [[0x5f8f8a, 0xe8a24a], [0xc7694f, 0xf0dcae], [0x6e7fb0, 0xe9c46a], [0x8b9b62, 0xd98b6a], [0xb58a9e, 0xf3e3c3]][sd % 5], cab = [0xf4efe2, 0xa9c3b4, 0xc9d8e6, 0xe9cfa8][sd % 4]; for (const [s, m] of S.mc) { s.name === "ind_sofa" && m.color.setHex(C[0]); (s.name === "ind_cush" || s.name === "ind_bed") && m.color.setHex(C[s.name === "ind_bed" ? 0 : 1]); s.name === "ind_cab" && m.color.setHex(cab); }
    if (v === "plant") { S.pr.pots.position.set(0, fl - w.h / 2 - .0, -.19).applyMatrix4(S.g.matrixWorld); S.pr.pots.rotation.set(0, w.ry, 0); S.pr.pots.scale.set(Math.min(1, w.w / 1.2), 1, 1); S.pr.pots.visible = !0; }
    if (v === "island") { S.pr.door.visible = !0; S.pr.door.position.set(.68, .83, -2.13).applyMatrix4(S.g.matrixWorld); S.dr = 0; }
  }
  // เจ้าของบ้านที่อยู่ในบ้านตอนนี้ (ตามตารางชีวิตจริง) มาใช้ห้องที่น้องมองเห็น
  const indHome = (hs) => RSD.A.filter((A) => A.st === "in" && A.dr?.id === hs && !A.lob);
  function indWho(S) {
    const L = indHome(S.R.hs).filter((A) => ![...IND.rigs.values()].some((p) => p.A === A && p.s && p.s !== S)); L.sort((a, b) => (S.ty === 1 ? !!a.kid - !!b.kid : 0) || a.n - b.n); const A = L[(S.ty === 1 ? 0 : S.R.id % Math.max(1, L.length))]; if (!A || S.ty === 1 && A.kid) return;
    let p = IND.rigs.get(A.n); if (!p) { if (IND.rigs.size > 5) for (const [n, q] of IND.rigs) if (!q.s) { q.rig.root.removeFromParent(); IND.rigs.delete(n); break; } const o = { look: A.look, seed: A.seed, h: A.h, n: A.n, dr: A.dr, yaw: 0 }; rsdRig(o); p = { A, rig: o.rig, K1: o.K1, hb: o.hb, B0: o.B0, h0: o.h0 }; IND.rigs.set(A.n, p); }
    p.chair405=null;p.s = S; S.p = p; S.R.rl = 2; indSkin(p.rig.root, S); p.rig.root.visible = !0; const st = IND_ST[S.v]; p.C = wkInit(p.rig, S.g, { bx: st[0], bz: st[1], y: 0, yaw: st[2] }); p.i = 0; p.q = S.t % 6; p.out = 0; p.sit = IND_SIT[S.v] ? 1 : 0; p.bl = null; p.first = 1;
  }
  // แต่ละแบบห้อง: ลำดับกิจกรรม [ชื่อ, วินาที] · จุดนั่ง/ยืน
  const IND_T = { dining:[["eat",12],["drink",6]], library:[["read",18],["drink",6],["read",12]], journal:[["write",12],["think",5],["write",9]], pottery:[["throw",8]], florist:[["arrange",8]], sofa: [["read", 15], ["drink", 6], ["read", 12], ["shelf", 7]], tv: [["play", 13], ["cheer", 3.2], ["play", 10], ["drink", 6]], desk: [["type", 10], ["think", 4.5], ["type", 9], ["drink", 6]], piano: [["keys", 16], ["think", 3], ["keys", 12]], island: [["cook", 8], ["chop", 9], ["stir", 9], ["fridge", 6.5]], bake: [["knead", 10], ["roll", 9], ["look", 3.5]], plant: [["water", 9], ["stretch", 5], ["look", 6]], paint: [["paint", 13], ["look", 3.5]] };
  // Cushion top and distance from the authored hip anchor to its front edge.
  const seatEdge405={library:[.49,.295],journal:[.49,.295],sofa:[.475,.25],
    tv:[.55,.38],desk:[.475,.22],piano:[.485,.19],dining:[.476,.205]};
  function chair405(v,scale,r){
    const q=IND_SIT[v].slice(),[top,edge]=seatEdge405[v];
    const thigh=r.limb405?.thigh??.205*scale;
    const forward=Math.max(0,edge+.068-thigh);
    q[0]+=Math.sin(q[3])*forward;q[2]+=Math.cos(q[3])*forward;
    q[1]=top+.072*scale;
    return q;
  }
  // Keep thighs parallel to the cushion and shoes level even during torso gestures.
  function seatFeet405(S,r,Q,yaw){
    const B=ccsBandFind(r),fit=r.limb405;if(!fit)return;
    const forward=new H(Math.sin(yaw),0,Math.cos(yaw));
    const down=new H(0,-1,0),hip=new H(),knee=new H(),ankle=new H(),dir=new H();
    const level=new At().setFromAxisAngle(CLK.y,yaw),parent=new At();
    let bottom=Infinity;
    for(const side of ["Left","Right"]){
      const a=B[side+"UpLeg"],b=B[side+"Leg"],f=B[side+"Foot"];
      a.getWorldPosition(hip);b.getWorldPosition(knee);
      ccsBandRot(a,dir.subVectors(knee,hip),forward);
      b.getWorldPosition(knee);f.getWorldPosition(ankle);
      ccsBandRot(b,dir.subVectors(ankle,knee),down);
      f.parent.getWorldQuaternion(parent);
      f.quaternion.copy(parent.invert()).multiply(level).multiply(fit[side]);
      f.getWorldPosition(ankle);
      bottom=Math.min(bottom,ankle.y-S.g.position.y-fit.sole);
    }
    if(bottom<.035)return;
    // A low wooden foot support matches the actual shin length of this resident.
    const rest=S.pr.rest405;
    rest.scale.y=bottom;
    rest.position.set(Q[0],0,Q[2]).applyMatrix4(S.g.matrixWorld).addScaledVector(forward,fit.thigh+.078);
    rest.rotation.y=yaw;rest.visible=true;
  }
  const IND_SIT = { dining:[-.777,.495,-1.30,Math.PI/2,0,-1.31,1.43], library:[-.210,.51,-1.726,.42,-.08,-1.30,1.40],journal:[0,.51,-1.82,-.48,.03,-1.32,1.5], sofa: [-.50, .50, -2.12, 0, -.10, -1.42, 1.46], tv: [.50, .45, -1.72, -Math.PI / 2, -.20, -1.28, 1.20], desk: [.34, .52, -1.72, Math.PI / 2, 0, -1.50, 1.52], piano: [-.36, .53, -1.72, -Math.PI / 2, .02, -1.46, 1.50] }, IND_ST = { dining:[-.8,-1.3,Math.PI/2], library:[-.23,-1.32,0],journal:[0,-1.77,0],pottery:[0,-1.78,0],florist:[0,-1.78,0], sofa: [-.5, -1.86, 0], tv: [.05, -1.30, 0], desk: [.34, -1.15, 0], piano: [-.20, -1.20, 0], island: [-.30, -1.74, 0], bake: [0, -1.74, 0], plant: [0, -.78, 0], paint: [.02, -.86, Math.PI / 2] };
  function indAct(S, d, t, dt) {
    const p = S.p, r = p.rig, C = p.C, v = S.v, T = IND_T[v], fl = S.fl, y9 = S.w.ry, W = (x, y, z1) => new H(x, y, z1).applyMatrix4(S.g.matrixWorld), pr = S.pr, H9 = p.A.h / 1.4, A = Math.sin, e = wkE; p.q += dt; const home = p.A.st === "in" && !p.A.lob && p.A.dr?.id===S.R.hs; if (!home && !p.out) { p.out = 1; p.q = 0; if (p.sit) { rsdSnap(p, .5); [C.bx, C.bz] = IND_ST[v]; } p.sit = 0; }
    if (!p.out && p.q > T[p.i][1]) { p.i = (p.i + 1) % T.length; p.q = 0; const s0 = p.sit; p.sit = IND_SIT[v] && T[p.i][0] !== "shelf" ? 1 : 0; if (s0 !== p.sit) { rsdSnap(p, .6); if (s0) { C.bx=-.50;C.bz=-1.56; } } }
    const a = p.out ? "out" : T[p.i][0], q = p.q, L = a === "out" ? 3 : T[p.i][1]; for (const n of ["rest405","pen398","stem398","book", "page", "mug", "knife", "carrot", "spoon", "can", "pad", "pin", "dough", "brush", "pal"]) pr[n] && (pr[n].visible = !1);
    const near = Math.hypot(d.pos.x - S.w.x, d.pos.z - S.w.z) < 5, Q = p.sit ? (p.chair405??=chair405(v,H9,r)) : IND_SIT[v], fy = p.sit ? Q[3] : 0, yd = near ? (() => { const u = S.g.worldToLocal(new H(d.pos.x, d.pos.y + .6, d.pos.z)), o = p.sit ? Q : [C.bx, 0, C.bz]; return Math.max(-1, Math.min(1, ccsWrapA(Math.atan2(u.x - o[0], u.z - o[2]) - fy))); })() : 0;
    if (p.sit) {   // ท่านั่ง: อ่านหนังสือ เล่นเกม พิมพ์งาน เล่นเปียโน จิบชา
      const cy = Math.cos(fy), sy = A(fy), F = (x, y, z1) => W(Q[0] + x * cy + z1 * sy, y, Q[2] - x * sy + z1 * cy), Y = y9 + fy; let Rh = F(-.13, .72 * H9, .22), Lh = F(.13, .72 * H9, .22), hy = 0, hx = .1, g = .5, pt9 = Q[4], bk = null; const by = Q[1] + .36 * H9, bz = .30 * H9, br = .01 * A(t * 1.3), gl = near ? e(L - 3, L - 2.2, q) * (1 - e(L - .7, L, q)) * yd : 0;   // เหลือบมองน้องเป็นพัก ๆ
      const sip = a === "drink" ? e(1.2, 2.0, q) * (1 - e(3.6, 4.4, q)) : 0;
      if(a==="read"){
        const pg=(q+2)%5,fp=e(.06,1.08,pg),turn=-.22-(Math.PI-.44)*fp;
        const center=F(0,by+.022+br,bz+.034);
        const grip=e(0,.16,pg)*(1-e(.96,1.48,pg));
        const edge=new H(.108*Math.cos(turn),-.028,.018-.108*Math.sin(turn));
        edge.applyAxisAngle(new H(1,0,0),-.75).applyAxisAngle(CLK.y,Y+Math.PI).add(center);
        Rh=F(-.126,by+br-.018,bz+.032).lerp(edge,grip);
        Lh=F(.13,by+br-.034,bz+.035);
        hy=.06*A(t*.4)+gl*.8;hx=.34-.25*Math.abs(gl);
        bk=[center,fp];
      }
      else if (a === "drink") { Rh = F(-.13 + .05 * sip, by + sip * .20 * H9, bz - .06 * sip); Lh = F(.13, Q[1] + .10, .24 * H9); hy = yd * .8; hx = .06 - .22 * sip; g = .8; const m = pr.mug; m.visible = !0; m.position.copy(Rh).add(new H(0, -.03, 0)); m.rotation.set(-.55 * sip, Y + Math.PI, 0, "YXZ"); }
      else if (a === "play" || a === "cheer") { const u = a === "cheer" ? e(0, .35, q) * (1 - e(2.5, 3.1, q)) : 0, s = .05 * A(t * 1.9) * (1 - u); Rh = F(-.075 + s - .10 * u, by - .04 + .012 * A(t * 9) * (1 - u) + (.62 * H9) * u, bz + .04 - .10 * u); Lh = F(.075 + s + .10 * u, by - .04 + .012 * A(t * 11 + 1) * (1 - u) + (.62 * H9) * u + .05 * A(t * 14) * u, bz + .04 - .10 * u); hy = s * 1.2 + gl; hx = .04; pt9 += .07 * A(t * 1.9); pr.pad.visible = !0; pr.pad.position.copy(u > .1 ? Rh : Rh.clone().lerp(Lh, .5)).add(new H(0, .02, 0)); pr.pad.rotation.set(.35, Y, s * -3, "YXZ"); }
      else if(a==="eat"){
        const u=.5-.5*Math.cos(q*Math.PI/2);
        Rh=F(-.07+.047*u,.87+(.19*H9)*u,.36-.18*u);
        Lh=F(.13,.805,.344);hy=.04*A(q);hx=.31-.28*u;g=.88;
        const o=pr.spoon;o.visible=true;o.position.copy(Rh);
        o.rotation.set(-.47-1.06*u,Y,.15,"YXZ");
      }
      else if(a==="write"){
        const line=Math.floor(q/3), x=-.17+.13*(q%3)/3, z=.39+.041*line+.009*A(q*18);
        Rh=F(x,.774+.004*A(q*14),z); Lh=F(.143,.76,.42);
        const pen=pr.pen398;pen.visible=true;pen.position.copy(F(x+.018,.732,z));
        pen.rotation.set(.20,Y,.34+.08*A(q*14),"YXZ");
        hy=.09*A(q*2);hx=.41;g=.83;
      }
      else if (a === "type") { const k1 = Math.max(0, A(t * 13)), k2 = Math.max(0, A(t * 11 + 2)); Rh = F(-.09 + .03 * A(t * 3.1), .785 + .018 * k1, .385); Lh = F(.09 + .03 * A(t * 2.3 + 1), .785 + .018 * k2, .385); hy = .12 * A(t * .7) + gl; hx = .05; g = .35; }
      else if (a === "keys") { const k1 = Math.max(0, A(t * 8.5)), k2 = Math.max(0, A(t * 4.2 + 1)); Rh = F(-.20 + .12 * A(t * .9), .70 + .03 * k1, .405); Lh = F(.20 + .10 * A(t * .7 + 2), .70 + .03 * k2, .405); hy = .15 * A(t * .9) + gl; hx = .20 + .06 * A(t * 2.1); pt9 += .05 * A(t * 1.05); g = .3; }
      else if (a === "think") { const u = e(.2, .9, q) * (1 - e(L - .8, L - .1, q)); Rh = F(-.13 + .08 * u, by - .10 + .42 * H9 * u, bz - .10 * u); Lh = F(.12, by - .10, bz - .02); hy = .25 * A(q * .9) * u + gl; hx = .02; }
      if (v === "sofa" && a === "drink") bk = [F(.16, Q[1] + .10, .20), 0, 1];
      rsdSeat(r, W(Q[0], Q[1], Q[2]), pt9, Y, -1.55-pt9, 1.42, Rh, Lh, dt, hy, hx, g); rsdBlend(p, dt);
      if(!p.bl)seatFeet405(S,r,Q,Y);
      // Follow the final hand transforms, including reach limits and pose blending.
      const bones=ccsBandFind(r);
      if(bones.RightHandProp&&bones.LeftHandProp){
        const dr=bones.RightHandProp.getWorldPosition(new H()).sub(Rh);
        const dl=bones.LeftHandProp.getWorldPosition(new H()).sub(Lh);
        if(a==="drink")pr.mug.position.add(dr);
        if(a==="eat")pr.spoon.position.add(dr);
        if(a==="write")pr.pen398.position.add(dr);
        if(a==="play"||a==="cheer"){
          const oneHand=a==="cheer"&&e(0,.35,q)*(1-e(2.5,3.1,q))>.1;
          pr.pad.position.add(oneHand?dr:dr.lerp(dl,.5));
        }
        if(a==="read"&&bk)bk[0].add(dl);
      }
      if(bk){
        const b=pr.book;b.visible=true;b.position.copy(bk[0]);
        b.rotation.set(bk[2]?-1.45:-.75,Y+Math.PI,0,"YXZ");
        if(bk[1]>0&&bk[1]<1){
          const sheet=pr.page;sheet.visible=true;
          sheet.position.set(0,0,.018).applyQuaternion(b.quaternion).add(b.position);
          sheet.quaternion.copy(b.quaternion);
          sheet.rotateY(-.22-(Math.PI-.44)*bk[1]);
        }
      }
      if(v==="library"&&a==="drink"){pr.book.visible=true;pr.book.position.copy(F(-.03,.643,.22));pr.book.rotation.set(-1.48,Y+Math.PI,0,"YXZ")}
      if(v==="library"&&a!=="drink"){pr.mug.visible=true;pr.mug.position.copy(W(.529,.511,-1.64));pr.mug.rotation.set(0,y9,0)}
      if (v === "sofa" && a !== "drink") { pr.mug.visible = !0; pr.mug.position.copy(W(.10, .378, -.82)); pr.mug.rotation.set(0, y9, 0); } if (S.tv = v === "tv" || v === "desk") indTvGo(S, t, v === "tv"); return;
    }
    let R1 = new H(C.bx - .24, .72 * H9, C.bz + .12), L1 = new H(C.bx + .24, .72 * H9, C.bz + .12), aR = null, aL = null, nR = null, nL = null, gR = .2, gL = .2, lk = [0, .05], ln = .02, bx = C.bx, bz = C.bz, yw = 0, bs = 5, fw = 0, hd = 13, sl = fl - S.w.h / 2;
    if (a === "out") { bx = S.rw + .8; bz = Math.max(-1.75, Math.min(-.9, IND_ST[v][1])); yw = Math.PI / 2; bs = 1.5; fw = 1; if (C.bx > S.rw + .45 || q > 5) { r.root.visible = !1; p.s = null; S.p = null; S.R.rl = 1; S.dr = 0; return; } }
    else if(a==="cook"){
      bx=-.49;bz=-1.852;yw=Math.PI-.53;
      R1=new H(-.24+.056*A(q*3),1.093,-2.346+.045*Math.cos(q*3));
      L1=new H(-.41,.968,-2.31);gR=.87;gL=.51;ln=.11;lk=[.08,.36];
      aR=new H(.16,1,.27).normalize();pr.spoon.visible=true;
    }
    else if(a==="throw"){
      bx=0;bz=-1.78;
      const u=.5-.5*Math.cos(q*Math.PI/4),w=.145-.032*u;
      R1=new H(-w,.87+.103*u,-1.355);
      L1=new H(w,.87+.103*u,-1.355);
      nR=new H(1,0,0);nL=new H(-1,0,0);gR=gL=.39;ln=.14;lk=[.04*A(q),.49];
    }else if(a==="arrange"){
      bx=0;bz=-1.78;
      const u=e(.7,3.7,q)-e(4.9,7.9,q),up=Math.sin(Math.PI*u);
      const x=-.39+.51*u,h=.74+.078*u+.265*up;
      const stem=pr.stem398;stem.visible=true;
      stem.position.copy(W(x,h,-1.32));stem.rotation.set(0,y9,.23*(1-u),"YXZ");
      R1=new H(x-.025,h+.147,-1.34);L1=new H(.218,.875,-1.35);
      aR=new H(-.22*(1-u),1,0).normalize();gR=.87;gL=.52;ln=.09;lk=[x*.84,.32-.22*up];
    }
    else if (a === "shelf") { const g = q < 4.8, c = Math.hypot(C.bx - (g ? .92 : -.5), C.bz - (g ? -2.02 : -1.56)) > .25; bx = g ? .92 : -.5; bz = (g ? C.bx<.78 : C.bz< -1.65) ? -1.56 : g ? -2.02 : -1.56;
      if(!g&&C.bz< -1.65)bx=.92; yw = g ? (c ? Math.PI / 2 : Math.PI) : c ? -Math.PI / 2 : 0; bs = 2.4; fw = 1; if (g && q > 1.5) { fw = 0; const u = e(1.6, 2.4, q) * (1 - e(3.6, 4.4, q)); R1 = new H(1.06, .75 + .45 * u, -2.12 - .16 * u); L1 = new H(.76, .78, -2.16); gR = .5; lk = [.1, -.05]; pr.book.visible = q > 2.6; } else pr.book.visible = !g; }
    else if (a === "chop") { const top = .86 - IND_LO, c = Math.abs(A(q * 7.5)), s1 = (q * .5 % 1) * .06; bx = -.30; bz = -1.74; R1 = new H(-.36 + s1, top + .075 + .055 * c, -1.36); L1 = new H(-.20, top + .055, -1.30); aR = new H(0, -.10, 1).normalize(); nR = new H(.9, -.2, 0).normalize(); nL = new H(0, -1, .1).normalize(); gR = 1; gL = .55; lk = [yd * .5, .40]; ln = .10; pr.knife.visible = pr.carrot.visible = !0; hd = 22; }
    else if (a === "stir") { bx = .28; bz = -1.74; const w = q * 3.4, ts = e(5.6, 6.3, q) * (1 - e(7.4, 8.1, q)); R1 = new H(.36 + .055 * Math.cos(w) * (1 - ts) - .10 * ts, 1.13 - IND_LO + .20 * ts, -1.24 + .055 * A(w) * (1 - ts) - .16 * ts); L1 = new H(.53, 1.00 - IND_LO, -1.24); aR = new H(.05 * Math.cos(w), 1, .15 - .6 * ts).normalize(); gR = 1; gL = .7; lk = [yd * .5, .34 - .25 * ts]; ln = .08; pr.spoon.visible = !0; hd = 20; }
    else if (a === "fridge") { const g = q < 4.6; bx = g ? .58 : -.30; bz = g ? -1.86 : -1.74; bs = 3; const c = Math.hypot(C.bx - bx, C.bz - bz) > .22; yw = g ? (c ? Math.PI / 2 : Math.PI - .35) : c ? -Math.PI / 2 : 0; fw = c ? 1 : 0; S.dr = e(1.5, 2.2, q) * (1 - e(3.7, 4.4, q)); if (g && q > 1.0) { R1 = new H(.78 + .20 * S.dr, 1.02, -2.02 + .25 * S.dr); L1 = new H(.50, .80, -2.00); gR = .9; lk = [.1, .1]; } }
    else if (a === "knead") { bx = 0; bz = -1.74; const u = .5 + .5 * A(q * 4.2), tw = A(q * 1.05); R1 = new H(-.065, .925 - IND_LO - .025 * u, -1.36 + .12 * u); L1 = new H(.065, .925 - IND_LO - .025 * u, -1.36 + .12 * u); nR = nL = new H(0, -1, .15).normalize(); gR = gL = .35; ln = .10 + .10 * u; lk = [yd * .5, .38]; hd = 20; const D = pr.dough; D.visible = !0; D.position.set(0, .832 - IND_LO, -1.27 + .03 * u).applyMatrix4(S.g.matrixWorld); D.rotation.set(0, y9 + tw * .8, 0); D.scale.set(1 + .10 * (1 - u), 1 - .28 * u, 1 + .30 * u); }
    else if (a === "roll") { bx = 0; bz = -1.74; const u = A(q * 3.2) * .10, k = Math.min(1, q / L); R1 = new H(-.21, .905 - IND_LO, -1.29 + u); L1 = new H(.21, .905 - IND_LO, -1.29 + u); aR = aL = new H(1, 0, 0); gR = gL = .9; nR = nL = new H(0, -1, 0); ln = .12 + u * .6; lk = [yd * .5, .38]; hd = 20; const D = pr.dough; D.visible = !0; D.position.set(0, .832 - IND_LO, -1.22).applyMatrix4(S.g.matrixWorld); D.rotation.set(0, y9, 0); D.scale.set(1.2 + .6 * k, .62 - .44 * k, 1.1 + .5 * k); }
    else if (a === "paint") { bx = .02; bz = -.86; yw = Math.PI / 2; const w = q * 1.7, dp = q % 6.5 < 1.3 ? A((q % 6.5) / 1.3 * Math.PI) : 0; R1 = new H(.36 - .16 * dp, 1.12 * H9 + .10 * A(w * 1.3) * (1 - dp) - .26 * dp, -.80 - .13 * A(w) * (1 - dp) + .02 * dp); L1 = new H(.20, .82 * H9, -1.02 + .02 * A(t)); aR = new H(.95, .28, 0).normalize(); gR = .9; gL = .8; nL = new H(0, 1, 0); lk = [.10 * A(w) + (near && q > 9 && q < 11 ? -.9 : 0), .06 + .2 * dp]; pr.brush.visible = pr.pal.visible = !0; }
    else if (a === "water") { bx = .10 + .16 * A(q * .7); bz = -.80; R1 = new H(bx - .06, sl + .34, -.46); L1 = new H(bx + .22, .74 * H9, -.62); aR = new H(0, .25, 1).normalize(); gR = 1; lk = [.25 * A(q * .7), .38]; ln = .14; bs = 3; if (pr.can) pr.can.visible = !0; }
    else if (a === "stretch") { bx = 0; bz = -.86; const u = e(.3, 1.3, q) * (1 - e(3.6, 4.6, q)), s1 = .10 * A(q * 1.6) * u; R1 = new H(bx - .24 + .16 * u + s1, .72 * H9 + .78 * u, bz + .10); L1 = new H(bx + .24 - .16 * u + s1, .72 * H9 + .78 * u, bz + .10); nR = new H(.2, 0, 1); nL = new H(-.2, 0, 1); lk = [0, -.16 * u]; ln = -.05 * u; }
    else { [bx, bz, yw] = IND_ST[v]; if (v === "plant") bz = -.72; if (v === "paint") yw = .5; const wv = near ? e(.3, .7, q) * (1 - e(L - .7, L - .1, q)) : 0, h0 = v === "plant" ? sl + .10 : v === "bake" ? .92 - IND_LO : .74 * H9, c = Math.cos(yw), s1 = A(yw), Pt = (x, y, z1) => new H(bx + x * c + z1 * s1, y, bz - x * s1 + z1 * c); R1 = Pt(-.22, h0, v === "paint" ? .12 : .30); L1 = Pt(.26 + .08 * A(t * 10) * wv, h0 + (1.32 * H9 - h0) * wv, .28 - .12 * wv); nR = new H(0, -1, 0); nL = wv > .3 ? new H(s1, 0, c) : null; gR = .3; gL = .05; lk = [near ? yd - yw * .6 : .4 * A(t * .5), .16]; ln = .05; if (v === "paint") { pr.brush.visible = !0; aR = new H(.2, .95, .1).normalize(); gR = .9; nR = null; } if (v === "bake") { const D = pr.dough; D.visible = !0; D.position.set(0, .832 - IND_LO, -1.22).applyMatrix4(S.g.matrixWorld); D.rotation.set(0, y9, 0); D.scale.set(1.8, .18, 1.6); } }
    wkPose(C, r, dt, t, { R: R1, L: L1, aR, aL, nR, nL, gR, gL, look: lk, ln, bx, bz, yaw: yw, bs, ys: 8, max: .06, st: 1.25, hd, fwR: fw, fwL: fw }); r.face?.update?.(dt); rsdBlend(p, dt); S.tv = 0;
    const hands405=ccsBandFind(r);
    if(hands405.RightHandProp)S.g.worldToLocal(hands405.RightHandProp.getWorldPosition(C.pR));
    if(hands405.LeftHandProp)S.g.worldToLocal(hands405.LeftHandProp.getWorldPosition(C.pL));
    const at = (o, u) => o.position.copy(u).applyMatrix4(S.g.matrixWorld), al = (o) => o.quaternion.setFromUnitVectors(CLK.y, (aR ?? CLK.y).clone().transformDirection(S.g.matrixWorld)); if (pr.knife.visible) { at(pr.knife, C.pR); pr.knife.rotation.set(.12, y9, 0, "YXZ"); at(pr.carrot, new H(-.24, .895 - IND_LO, -1.27)); pr.carrot.rotation.set(0, y9, 0); } if (pr.spoon.visible) { at(pr.spoon, C.pR); al(pr.spoon); } if (pr.brush.visible) { at(pr.brush, C.pR); al(pr.brush); } if (pr.pal.visible) { at(pr.pal, C.pL.clone().add(new H(.02, .035, .02))); pr.pal.rotation.set(0, y9, 0); } if (a === "roll") { pr.pin.visible = !0; at(pr.pin, C.pR.clone().add(C.pL).multiplyScalar(.5)); pr.pin.rotation.set(0, y9, 0, "YXZ"); pr.pin.rotateX(A(q * 3.2) * 3); } if (pr.book.visible) { at(pr.book, C.pR.clone().add(new H(0, .02, 0))); pr.book.rotation.set(-.3, y9 + C.yw + Math.PI, 0, "YXZ"); }
    if (pr.can?.visible) { pr.can.rotation.set(.34 + .14 * A(t * 1.1), y9, 0, "YXZ"); at(pr.can, C.pR.clone().add(new H(0, -.075, 0))); }
  }
  function indTvGo(S, t, on) { for (const [s, m] of S.mc) if (s === IND.tv && m.map) { m.map.wrapS = 1000; m.map.offset.x = on ? (t * .06) % 1 : 0; m.color.setScalar(on ? .92 + .10 * Math.sin(t * 7) * Math.sin(t * 2.3) : .9); } }
  function indTick(t, dt) {
    if (!VLG.wi || !RSD.ready) return; const d = Le[0]; if (!d) return; const v = Lt.position, far = Se || ccsArc || !VLG.g[0]?.visible; if (far) { for (const S of IND.S) S.w && indFree(S); return; } dt = Math.min(dt, .05);
    if ((IND.t -= dt) <= 0) { IND.t = .4; const n = ccsGroundLite() ? 2 : IND.n, L = []; for (const w of VLG.W) { if (!indOk(w)) continue; const dx = v.x - w.x, dz = v.z - w.z, D = Math.hypot(dx, dz); if (D > IND.far) continue; const f = (dx * Math.sin(w.ry) + dz * Math.cos(w.ry)) / (D || 1); if (f < .12) continue; const fv = CLK.fv ??= new H(); Lt.getWorldDirection(fv); const see = (-dx * fv.x - dz * fv.z) / (D || 1), R1 = VLG.rooms.get(w.rm), hv = IND.S.some((S) => S.w === w); if (R1.cl > .9) continue; L.push([D + (1 - f) * 4 + (see < .35 ? 8 : 0) + (w.y > 3 ? 2.5 : 0) + (indHome(R1.hs).length ? 0 : 4) - w.w * w.h * .5 - (hv ? 2.5 : 0), w]); } L.sort((a, b) => a[0] - b[0]);
      const Q = [], cnt = {}; for (const [, w] of L) { if (Q.length >= n) break; if (Q.some((e) => e.rm === w.rm)) continue; const h = w.rm.split(":")[0]; cnt[h] = (cnt[h] ?? 0) + 1; Q.push(w); } for (const S of IND.S) S.w && !Q.includes(S.w) && indFree(S); let made = 0; for (const w of Q) { if (IND.S.some((S) => S.w === w)) continue; let S = IND.S.find((e) => !e.w); if (!S && IND.S.length < n) { if (made) break; S = indSlot(); made = 1; } if (!S || made > 1) break; indSet(S, w); made = 2; break; } if (!made) for(const w of Q){
        const slot=IND.S.find(e=>e.w===w&&!e.p);
        if(!slot||!indHome(slot.R.hs).length)continue;
        indWho(slot);if(slot.p)break;
      } }
    for (const S of IND.S) { if (!S.w) continue; S.U.uOn.value = Math.max(S.R.on,S.p && !S.p.out ? .86*S.U.uN.value : 0); S.U.uCl.value = S.R.cl; S.t += dt; homeTick398(S); if (S.v === "island") S.pr.door.rotation.set(0, S.w.ry - 1.35 * (S.dr ?? 0), 0); if (S.p) ccsSafe(() => indAct(S, d, t, dt)); }
  }
