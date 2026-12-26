  // ===== v351: 🗼 นำเรือเข้าฝั่ง — ทำใหม่ทั้งเกม =====
  //   กติกาเดียวจำง่าย: เรือแล่นตามแสงไฟเสมอ · เส้นทางเขียว = ปลอดภัย แดง = จะชนหิน · 5 ลำต่อรอบ เก็บเหรียญระหว่างทาง เข้าประตูท่าระหว่างไฟแดง-เขียว
  var BEACON_CAP = 300, BEACON_GOAL = [[25, "cc:Hat_19", "หมวกกะลาสี ⚓"], [60, 500, "โบนัส 500💰"], [120, 1200, "โบนัส 1,200💰"]];
  function beaconWave(x, zz, t, a) { return a * (.42 * Math.sin(x * .16 + t * .9) + .34 * Math.sin(zz * .21 - t * 1.15 + x * .05) + .16 * Math.sin((x + zz) * .47 + t * 1.7)); }
  function beaconSea(A) {
    const g = new Te(190, 150, 220, 180); g.rotateX(-Math.PI / 2); g.translate(0, 0, -36);
    const U = A.U = { t: { value: 0 }, a: { value: 1 }, aim: { value: new H(0, 0, -18) }, R1: { value: 6 }, storm: { value: 0 }, flash: { value: 0 }, moon: { value: new H(-.30, .42, -.86).normalize() }, rk: { value: Array.from({ length: 16 }, () => new H(0, -999, 0)) }, wk: { value: Array.from({ length: 22 }, () => new H(0, -999, 9)) }, uFm: ccsFoam351().uFm };
    const m = new R(g, new Qt({ uniforms: U, vertexShader: `uniform float t,a;varying vec3 P;varying vec3 N;float w(vec2 p){return a*(.42*sin(p.x*.16+t*.9)+.34*sin(p.y*.21-t*1.15+p.x*.05)+.16*sin((p.x+p.y)*.47+t*1.7));}
      void main(){vec3 q=position;float h=w(q.xz),e=.25;N=normalize(vec3(h-w(q.xz+vec2(e,0.)),e,h-w(q.xz+vec2(0.,e))));q.y+=h;P=q;gl_Position=projectionMatrix*viewMatrix*vec4(q,1.);}`,
      fragmentShader: `uniform float t,R1,storm,flash;uniform vec3 aim,moon,rk[16],wk[22];uniform sampler2D uFm;varying vec3 P;varying vec3 N;
      float h(vec2 p){return texture2D(uFm,p/7.3+vec2(t*.011,-t*.008)).g*.55+texture2D(uFm,mat2(.8,-.6,.6,.8)*p/3.1+vec2(-t*.021,t*.013)).g*.45;}
      vec2 lace(vec2 p,float d){vec3 k=texture2D(uFm,p/4.6).rgb;float th=1.-clamp(d,0.,.98);return vec2(smoothstep(th-.05,th+.10,k.r)*smoothstep(0.,.04,d),k.g);}
      void main(){
        vec3 V=normalize(cameraPosition-P);float D=length(cameraPosition-P),e=.07;vec2 p=P.xz;float c=h(p);
        vec3 n=normalize(N+vec3(c-h(p+vec2(e,0.)),0.,c-h(p+vec2(0.,e)))*mix(3.2,.8,smoothstep(20.,80.,D))*(1.+storm*.5));
        float nv=max(dot(n,V),0.),F=.02+.98*pow(1.-nv,5.);vec3 r=reflect(-V,n);
        vec3 sky=mix(vec3(.055,.085,.17),vec3(.012,.022,.065),clamp(r.y*1.4,0.,1.))*(1.-.3*storm)+flash*vec3(.35,.42,.6);
        vec3 deep=vec3(.006,.030,.062);float md=max(dot(r,moon),0.);
        vec3 col=mix(deep,sky,F)+vec3(.62,.74,1.)*(pow(md,150.)*.75+pow(md,24.)*.13)*(1.-.75*storm);
        // แสงประภาคารบนผิวน้ำ: กลางสว่าง เห็นน้ำเขียวใส ขอบนุ่ม
        vec2 q=(p-aim.xz);float d=length(q*vec2(1.,.82)),L=smoothstep(R1*1.12,R1*.35,d);float hv=max(dot(reflect(normalize(P-vec3(0.,24.,17.)),n),V),0.);
        col+=L*(vec3(.035,.185,.175)*(.15+1.7*c)+vec3(1.,.90,.66)*(.03+.55*pow(hv,9.)+.22*smoothstep(.62,.95,c)));
        float foam=0.,sh=0.;
        for(int i=0;i<16;i++){vec3 k=rk[i];if(k.y<-900.)continue;float dd=length(p-k.xy)-k.z;float s=smoothstep(2.6,.0,dd)*step(-k.z,dd);foam=max(foam,s*(.62+.30*sin(t*1.6+k.x)));}
        for(int i=0;i<22;i++){vec3 k=wk[i];if(k.y<-900.)continue;float dd=length(p-k.xy),w=.55+k.z*1.05;foam=max(foam,smoothstep(w,w*.2,dd)*.75*max(0.,1.-k.z/3.4));}
        foam=max(foam,smoothstep(.55,1.05,P.y+.35*(texture2D(uFm,p/23.).b-.5))*.34*storm);
        vec2 f=lace(p+vec2(.2*sin(p.y+t*.7),0.),foam);
        vec3 fc=vec3(.42,.52,.68)*(.30+.22*max(dot(n,moon),0.)+flash*.6)+vec3(1.,.93,.74)*L*.85;col=mix(col,fc*(.65+.6*f.y),f.x*.88);
        float fog=1.-exp(-max(0.,D-34.)*(.010+.010*storm));col=mix(col,vec3(.040,.062,.115)+flash*.12,fog);
        gl_FragColor=vec4(col,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }` }));
    m.frustumCulled = !1; A.scene.add(m);
    const dome = new R(new we(170, 40, 24), new Qt({ side: 1, depthWrite: !1, uniforms: U, vertexShader: "varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*viewMatrix*vec4(position+cameraPosition,1.);}", fragmentShader: `varying vec3 d;uniform vec3 moon;uniform float t,storm,flash;uniform sampler2D uFm;float hs(vec3 p){p=fract(p*.1031);p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}
      void main(){vec3 n=normalize(d);float y=max(n.y,0.);vec3 c=mix(vec3(.060,.085,.155),vec3(.010,.018,.055),pow(y,.5));float m=dot(n,moon);
      vec3 q=n*170.;vec3 i=floor(q);float s=hs(i);float st=step(.9965,s)*smoothstep(.5,.0,length(fract(q)-.5))*(.6+.4*sin(t*2.+s*900.));
      float cl=smoothstep(.45,.85,texture2D(uFm,vec2(atan(n.x,-n.z)*.9+t*.002,y*2.2)).b*.6+texture2D(uFm,vec2(atan(n.x,-n.z)*2.3+t*.003,y*5.)).b*.4)*smoothstep(.0,.12,y)*(.55+.45*storm);
      c+=st*(1.-cl)*(1.-storm)*.9;c+=vec3(.9,.94,1.)*smoothstep(.9992,.9995,m)*(1.-cl*.6)+vec3(.30,.38,.55)*pow(max(m,0.),60.)*.5;c=mix(c,vec3(.075,.095,.15)+vec3(.35,.42,.55)*pow(max(m,0.),12.)*.35,cl*.75)+flash*vec3(.25,.3,.42)*(.4+cl);
      gl_FragColor=vec4(c,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      }` })); dome.frustumCulled = !1; dome.renderOrder = -5; A.scene.add(dome);
  }
  // เรือประมงไม้: ท้องเรือโค้งจริง กราบเรือ ดาดฟ้า เก๋งมีไฟ เสา โคมไฟ ห่วงชูชีพ
  function beaconBoat(k) {
    const g = new J(), col = [0xa8322a, 0x1f5a86, 0x2f6b4a, 0xb7822a, 0x5a3f7a][k % 5], hullM = wxMat("wood", col, { paint: 1, local: 1 }), white = wxMat("wood", 0xe9e2d2, { paint: 1, local: 1 }), wood = wxMat("wood", 0x96704a, { local: 1 }), dark = wxMat("wood", 0x4a3626, { local: 1 });
    const L = 5.2, NS = 34, NR = 12, bw = (t) => .92 * Math.pow(Math.sin(Math.PI * Math.min(1, .16 + t * .84)), .62) * (t > .93 ? Math.sqrt(Math.max(0, (1 - t) / .07)) : 1), sheer = (t) => .62 + .62 * Math.max(0, t - .35) ** 1.7 * 2.2 + .10 * (1 - t) ** 2, keel = (t) => -.55 + .75 * Math.max(0, t - .72) ** 1.6 * 3;
    const pos = [], ix = []; for (let i = 0; i <= NS; i++) { const t = i / NS, zz = (t - .5) * L; for (let j = 0; j <= NR; j++) { const a = j / NR * Math.PI, s = Math.cos(a), d = Math.sin(a), y0 = sheer(t), y1 = keel(t); pos.push(Math.sign(s) * Math.abs(s) ** .62 * bw(t), y0 + (y1 - y0) * d ** .8, zz + (1 - d) * .25 * Math.max(0, t - .7) * 3); if (i && j) { const e = i * (NR + 1) + j; ix.push(e - NR - 2, e - 1, e - NR - 1, e - NR - 1, e - 1, e); } } }
    const hg = new qe(); hg.setAttribute("position", new Fe(pos, 3)); hg.setIndex(ix); hg.computeVertexNormals(); hullM.side = Ke; const add = (geo, m, x = 0, y = 0, zz = 0, rx = 0, ry = 0, rz = 0) => { const o = new R(geo, m); o.position.set(x, y, zz); o.rotation.set(rx, ry, rz); g.add(o); return o; };
    add(hg, hullM);
    for (const s of [-1, 1]) { const pts = []; for (let i = 0; i <= 20; i++) { const t = i / 20; pts.push(new H(s * (bw(t) + .02), sheer(t) + .02, (t - .5) * L + .25 * Math.max(0, t - .7) * 3)); } add(new Yi(new Xi(pts), 50, .055, 8, !1), dark); const p2 = pts.map((v) => new H(v.x * 1.02, v.y - .30, v.z)); add(new Yi(new Xi(p2.slice(0, 19)), 50, .034, 6, !1), white); }
    const dk = [], di2 = []; for (let i = 0; i <= NS; i++) { const t = i / NS; dk.push(-bw(t) * .97, .42 + (sheer(t) - .62) * .8, (t - .5) * L, bw(t) * .97, .42 + (sheer(t) - .62) * .8, (t - .5) * L); if (i) { const e = i * 2; di2.push(e - 2, e, e - 1, e - 1, e, e + 1); } } const dg = new qe(); dg.setAttribute("position", new Fe(dk, 3)); dg.setIndex(di2); dg.computeVertexNormals(); const dm = wood.clone(); dm.onBeforeCompile = wood.onBeforeCompile; dm.customProgramCacheKey = wood.customProgramCacheKey; dm.side = Ke; add(dg, dm);
    add(new re(.05, .05, bw(0) * 1.94, 8), dark, 0, sheer(0) + .02, -L / 2, 0, 0, Math.PI / 2); add(new ee(bw(0) * 1.9, .95, .06), hullM, 0, .20, -L / 2 + .02);
    const win = new X({ color: 0x20282c, emissive: 0xffb65a, emissiveIntensity: 1.6, roughness: .15 });
    add(new ee(1.15, 1.05, 1.35), white, 0, .98, -.75); add(new ee(1.38, .09, 1.62), hullM, 0, 1.55, -.72); for (const s of [-1, 1]) { add(new ee(.03, .36, .42), win, s * .58, 1.14, -.48); add(new ee(.03, .36, .42), win, s * .58, 1.14, -1.02); } add(new ee(.36, .38, .03), win, -.27, 1.15, -.06); add(new ee(.36, .38, .03), win, .27, 1.15, -.06);
    add(new re(.045, .06, 2.6, 10), dark, 0, 2.3, -.35); add(new re(.03, .035, 1.7, 8), dark, 0, 2.35, .35, .95); add(new re(.10, .12, .5, 12), new X({ color: 0x30383c, roughness: .5, metalness: .5 }), .34, 1.82, -1.12);
    const lamp = new X({ color: 0xffd79a, emissive: 0xffc06a, emissiveIntensity: 3 }); add(new we(.13, 14, 10), lamp, 0, 3.55, -.35);
    const red = new X({ color: 0xff3a2a, emissive: 0xff2a1a, emissiveIntensity: 2 }), gr = new X({ color: 0x2aff6a, emissive: 0x1aff5a, emissiveIntensity: 2 }); add(new we(.07, 10, 8), red, .62, 1.62, -.1); add(new we(.07, 10, 8), gr, -.62, 1.62, -.1);
    const by = add(new vt(.21, .06, 10, 26), new X({ color: 0xf06a2a, roughness: .6 }), .60, 1.05, -.75, 0, Math.PI / 2); by.scale.z = 1; for (let i = 0; i < 4; i++) add(new re(.16, .18, .30, 12), i % 2 ? wood : dark, -.38 + (i % 2) * .5, .68, 1.0 + (i >> 1) * .42); add(new ee(.5, .28, .4), wood, .34, .62, .55, 0, .3);
    for (const [x, y, zz] of [[0, 3.55, -.35]]) { const h = new zi(new vi({ map: CC, color: 0xffc070, transparent: !0, opacity: .75, depthWrite: !1, blending: $i, fog: !1 })); h.position.set(x, y, zz); h.scale.setScalar(2.3); g.add(h); }
    g.userData.lamp = lamp; g.scale.setScalar(1.5); return g;
  }
  function ccsBeaconGame(onWin) {
    const day = z.beaconDay?.d === z.day ? z.beaconDay : (z.beaconDay = { d: z.day, c: 0 }), night = Math.min(9, z.beaconNight ?? 0), SH = 5;
    ccsArcStart({
      title: "🗼 นำเรือเข้าฝั่ง", fov: 47, aimSpeed: .8, help: "",
      init(A) {
        const sc = A.scene; isleInit(); beaconSea(A);
        sc.add(new Tc(0x7f9cd0, 0x0a1220, .75)); const moon = new hr(0xb4caff, 1.25); moon.position.set(-30, 42, -86); sc.add(moon); const fill = new hr(0x6f88b8, .35); fill.position.set(10, 30, 40); sc.add(fill);
        A.cam.position.set(0, 29, 27); A.cam.lookAt(0, 0, -15.5); A.camB = A.cam.position.clone();
        // เขื่อนหินสองฝั่งและประตูท่าเรือ
        const bm = isleMat("rock"), bg = [0, 1, 2].map((k) => isleBoulder(71 + k * 9, 26, { sharp: 9 + k * 2, planes: 13 + k })), sets = [[], [], []], d = new J(), RN = isleRnd(9);
        for (const s of [-1, 1]) for (let i = 0; i < 64; i++) { const u = i / 63, r = .75 + RN() * .85; d.position.set(s * (5.2 + u * 27) + RN() - .5, -.15 + RN() * .7, 4.6 + u * u * 5 + (RN() - .5) * 3.4); d.scale.set(r * 1.2, r * .9, r); d.rotation.set(RN(), RN() * 6, RN()); d.updateMatrix(); sets[i % 3].push(d.matrix.clone()); }
        sets.forEach((L, k) => { const im = new di(bg[k], bm, L.length); L.forEach((m, i) => im.setMatrixAt(i, m)); im.computeBoundingSphere(); sc.add(im); });
        A.gate = [];
        for (const s of [-1, 1]) { const c = s < 0 ? 0xc4362c : 0x2c8f4e, g = new J(); g.position.set(s * 4.6, 0, 3.2); const st = wxMat("wood", 0xe6dfd0, { paint: 1, local: 1 }), cm = wxMat("wood", c, { paint: 1, local: 1 }); [[.95, .78, 1.6, .7, st], [.78, .66, .9, 1.95, cm], [.66, .56, .9, 2.85, st], [.70, .70, .12, 3.36, cm], [.34, .34, .55, 3.7, new X({ color: c, emissive: s < 0 ? 0xff3222 : 0x22ff66, emissiveIntensity: 3 })], [.05, .48, .32, 4.13, cm]].forEach(([a, b, h, y, m]) => { const o = new R(new re(b, a, h, 28), m); o.position.y = y; g.add(o); }); const gl = new zi(new vi({ map: CC, color: s < 0 ? 0xff5a44 : 0x55ff8a, transparent: !0, opacity: .8, depthWrite: !1, blending: $i, fog: !1 })); gl.position.y = 3.7; gl.scale.setScalar(4.5); g.add(gl); const l = new En(s < 0 ? 0xff4a3a : 0x3aff7a, 14, 9, 1.8); l.position.y = 3.6; g.add(l); sc.add(g); A.gate.push(gl); }
        { const pw = wxMat("wood", 0x8a6748, { local: 1 }), pk = new di(new ee(8.6, .16, .42), wxMat("wood", 0x94714e), 14); for (let i = 0; i < 14; i++) { d.position.set(0, .95, 10 + i * .45); d.rotation.set(0, 0, 0); d.scale.set(1, 1, 1); d.updateMatrix(); pk.setMatrixAt(i, d.matrix); } sc.add(pk); for (const x of [-4, 4]) for (const zz of [10, 13]) ccsArcMesh(sc, new re(.16, .18, 2.6, 12), pw, x, .5, zz); }
        // เป้าหมาย: วงแหวนเรืองบนน้ำหน้าประตู + ลูกศรชี้
        A.goal = ccsArcMesh(sc, new vt(3.1, .09, 8, 60).rotateX(Math.PI / 2), new be({ color: 0x7dffb0, transparent: !0, opacity: .8, depthWrite: !1, blending: $i }), 0, .7, 2.6);
        const ar = new yt(.75, 1.5, 4); ar.rotateX(Math.PI); A.arrow = ccsArcMesh(sc, ar, new be({ color: 0x9dffc4, transparent: !0, opacity: .9 }), 0, 4, 2.6);
        // หิน 14 กอง
        const G = [0, 1, 2, 3].map((k) => isleBoulder(131 + k * 17, 44, { rx: 1, ry: 1.25, rz: .95, sharp: 8 + k * 2, planes: 12 + k * 2, strata: k % 2 ? 1.1 : 0 })); A.rocks = [];
        for (let i = 0; i < 16; i++) { const g = new J(); for (let q = 0; q < 3; q++) { const m = new R(G[(i + q) % 4], bm), s = q ? .55 + .35 * RN() : 1.35; m.scale.set(s * (1 + .3 * RN()), s * (.9 + .5 * RN()), s); m.position.set(q ? Math.cos(q * 2.4 + i) * 1.25 : 0, q ? -.3 : -.15, q ? Math.sin(q * 2.4 + i) * 1.2 : 0); m.rotation.y = i * 1.7 + q; g.add(m); } g.visible = !1; sc.add(g); A.rocks.push({ g, x: 0, z: 0, r: 1.75, y: -5, on: 0 }); }
        // เหรียญ
        const cg = new re(.62, .62, .13, 36); cg.rotateX(Math.PI / 2); const cm2 = new X({ color: 0xffc33a, metalness: .85, roughness: .24, emissive: 0xd98a10, emissiveIntensity: .75 }); A.coins = [];
        for (let i = 0; i < 9; i++) { const g = new J(); g.add(new R(cg, cm2)); const r = new R(new vt(.62, .075, 8, 36), cm2); g.add(r); const h = new zi(new vi({ map: CC, color: 0xffc44a, transparent: !0, opacity: .42, depthWrite: !1, blending: $i, fog: !1 })); h.scale.setScalar(3.4); g.add(h); g.visible = !1; sc.add(g); A.coins.push({ g, on: 0, x: 0, z: 0 }); }
        // ลำแสง
        A.lampPos = new H(0, 25.5, 24); A.spot = new wc(0xfff0c8, 620, 150, .16, .55, 1.15); A.spot.position.copy(A.lampPos); sc.add(A.spot, A.spot.target);
        const cn = new re(1, .05, 1, 48, 1, !0); cn.translate(0, -.5, 0); cn.rotateX(-Math.PI / 2); cn.rotateY(Math.PI); 
        A.cone = new R(cn, new Qt({ transparent: !0, depthWrite: !1, blending: $i, side: Ke, uniforms: { k: { value: 1 } }, vertexShader: "varying vec3 n;varying vec3 v;varying float l;void main(){vec4 e=modelViewMatrix*vec4(position,1.);n=normalMatrix*normal;v=-e.xyz;l=uv.y;gl_Position=projectionMatrix*e;}", fragmentShader: "uniform float k;varying vec3 n;varying vec3 v;varying float l;void main(){float f=abs(dot(normalize(n),normalize(v)));gl_FragColor=vec4(vec3(1.,.90,.66)*pow(f,2.4)*.10*k,1.);}" })); A.cone.frustumCulled = !1; sc.add(A.cone);
        // เส้นทางล่วงหน้า
        A.path = new di(new gt(.36, 20).rotateX(-Math.PI / 2), new be({ transparent: !0, opacity: .95, depthWrite: !1, depthTest: !1, toneMapped: !1 }), 60); A.path.frustumCulled = !1; A.path.renderOrder = 9; for (let i = 0; i < 60; i++) A.path.setColorAt(i, new ae(1, 1, 1)); sc.add(A.path);
        A.aimPt = new H(0, 0, -30); A.ship = null; A.idx = 0; A.hearts = A.hm = ccsPw7("warm") >= 4 ? 4 : 3; A.got = 0; A.dock = 0; A.bonus = 0; A.fast = 0; A.wait = .8; A.moved = 0; A.cur.x = 0; A.cur.y = .12; A.wkT = 0; A.wkI = 0; A.d = d; A.whale = { t: -1, x: 0, z: 0 }; A.flash = 0; A.boltT = 6;
        A.wm = ccsArcMesh(sc, new vt(2.6, .10, 8, 50).rotateX(Math.PI / 2), new be({ color: 0xff8a3a, transparent: !0, opacity: 0, depthWrite: !1, blending: $i }), 0, .8, 0);
        { const w = A.wg = new J(), sk = new X({ color: 0x2d3a46, roughness: .32 }), b = new R(new we(1, 40, 26), sk); b.scale.set(1.5, 1.15, 3.6); w.add(b); const f = new R(new we(1, 20, 12), sk); f.scale.set(.14, .55, .5); f.position.set(0, 1.15, -1.2); w.add(f); for (const s of [-1, 1]) { const t = new R(new we(1, 20, 10), sk); t.scale.set(1.0, .12, .45); t.position.set(s * .8, .25, -3.9); t.rotation.y = s * .5; w.add(t); } w.visible = !1; sc.add(w); }
        A.onDown = () => { A.boost = 1; }; A.onUp = () => { A.boost = 0; }; A.aim.style.display = "none"; A.bar.style.display = "none";
        const b = A.ban = document.createElement("div"); b.style.cssText = "position:absolute;left:50%;top:15%;transform:translateX(-50%);padding:9px 24px;border-radius:26px;background:#0c1830d9;border:1px solid #ffe2a066;color:#fff6df;font:600 clamp(16px,2.5vmin,25px) Mitr,sans-serif;text-align:center;pointer-events:none;transition:opacity .35s;opacity:0;white-space:nowrap"; A.wrap.append(b);
        A.say = (h, s = 2.4) => { b.innerHTML = kyH(h); b.style.opacity = 1; A.sayT = s; };
        A.sndBeat = 0;
      },
      step(A, dt) {
        const t = A.t, U = A.U, S = A.ship, storm = U.storm; U.t.value += dt; const wt = U.t.value;
        const lv = A.idx, want = lv >= 4 ? 1 : lv >= 3 ? .35 : 0; storm.value += (want - storm.value) * Math.min(1, dt * .8); U.a.value = .75 + .75 * storm.value + .04 * night;
        if (A.sayT > 0 && (A.sayT -= dt) <= 0) A.ban.style.opacity = 0;
        // ฟ้าแลบคืนพายุ
        if (storm.value > .7 && (A.boltT -= dt) < 0) { A.boltT = 5 + Math.random() * 6; A.flash = 1; } A.flash *= Math.exp(-dt * 7); U.flash.value = A.flash * (Math.sin(wt * 60) > -.3 ? 1 : .3);
        // แสงไฟ
        const p = ccsArcRay(A, ccsBeaconGame.pl ??= new xo(new H(0, 1, 0), 0));
        if (p) { const nx = Math.max(-29, Math.min(29, p.x)), nz = Math.max(-54, Math.min(4.5, p.z)), ox = A.aimPt.x, oz = A.aimPt.z, k = Math.min(1, dt * 9); A.aimPt.x += (nx - ox) * k; A.aimPt.z += (nz - oz) * k; A.moved += Math.hypot(A.aimPt.x - ox, A.aimPt.z - oz); }
        const R1 = 5.6 * (1 + .03 * ccsPw7("det")); U.aim.value.copy(A.aimPt); U.R1.value = R1; A.spot.target.position.copy(A.aimPt); const len = A.lampPos.distanceTo(A.aimPt); A.spot.angle = Math.atan(R1 / len) * 1.18; A.spot.intensity = A.boost ? 860 : 620;
        A.cone.position.copy(A.lampPos); A.cone.lookAt(A.aimPt); A.cone.scale.set(R1, R1 * .9, len); A.cone.material.uniforms.k.value = (A.boost ? 1.35 : 1) * (1 + .8 * storm.value);
        A.gate.forEach((g, i) => { g.material.opacity = .55 + .35 * Math.sin(wt * 3 + i * Math.PI); }); A.goal.material.opacity = S ? .45 + .35 * Math.sin(wt * 4) : .15; A.goal.position.y = .55 + beaconWave(0, 2.6, wt, U.a.value); A.arrow.position.y = 4.1 + .5 * Math.sin(wt * 4); A.arrow.rotation.y = wt * 2; A.arrow.visible = !!S;
        // หินโผล่/จม
        A.rocks.forEach((r, i) => { const to = r.on ? 0 : -5.5; r.y += (to - r.y) * Math.min(1, dt * 2.2); r.g.visible = r.y > -5; r.g.position.set(r.x, r.y, r.z); U.rk.value[i].set(r.x, r.y > -1.6 ? r.z : -999, r.r); });
        A.coins.forEach((c, i) => { if (!c.g.visible) return; c.g.position.set(c.x, 1.5 + beaconWave(c.x, c.z, wt, U.a.value) + .18 * Math.sin(wt * 3 + i), c.z); c.g.rotation.y = wt * 2.4 + i; });
        // วาฬโผล่ (ลำที่ 3 เป็นต้นไป): วงส้มเตือนก่อน
        const W = A.whale; if (W.t >= 0) { W.t += dt; const u = W.t; A.wm.position.set(W.x, .6 + beaconWave(W.x, W.z, wt, U.a.value), W.z); A.wm.material.opacity = u < 2.2 ? .45 + .45 * Math.sin(u * 9) : Math.max(0, .5 - (u - 2.2)); const up = u < 1.9 ? 0 : Math.sin(Math.min(1, (u - 1.9) / 3.4) * Math.PI); A.wg.visible = up > .01; A.wg.position.set(W.x, -2.4 + 2.6 * up, W.z); A.wg.rotation.set(-.35 * Math.cos(Math.min(1, (u - 1.9) / 3.4) * Math.PI), W.r, 0); if (u > 2.3 && !W.sp) { W.sp = 1; ccsArcBurst(A, new H(W.x, 1.4, W.z), 0xdfefff, 36, 6, 1.1, .22, 8); ke("splash"); } if (u > 5.6) { W.t = -1; A.wg.visible = !1; A.wm.material.opacity = 0; W.sp = 0; } }
        else if (S && lv >= 2 && !A.done && Math.random() < dt * (.10 + .02 * night)) { const px = S.x + Math.sin(S.yaw) * 9, pz = S.z + Math.cos(S.yaw) * 9; if (pz < -4 && Math.abs(px) < 24 && !A.rocks.some((r) => r.on && Math.hypot(r.x - px, r.z - pz) < 5.5)) { W.t = 0; W.x = px; W.z = pz; W.r = Math.random() * 6; lv === 2 && !A.sw && (A.sw = 1, A.say("🐋 วงส้ม = วาฬกำลังโผล่ หลบก่อน!", 3)); } }
        // เรือลำใหม่
        if (!S && !A.done && A.idx < SH && (A.wait -= dt) <= 0) {
          const n = [0, 5, 8, 9, 11][A.idx] + (A.idx ? Math.min(4, night) : 0), pts = [];
          for (let q = 0; q < 900 && pts.length < Math.min(15, n); q++) { const x = (Math.random() - .5) * 48, zz = -5 - Math.random() * 37; if (Math.hypot(x, zz - 2) < 9 || pts.some((o) => Math.hypot(o[0] - x, o[1] - zz) < 8.6)) continue; pts.push([x, zz]); }
          A.rocks.forEach((r, i) => { r.on = i < pts.length; if (r.on) { r.x = pts[i][0]; r.z = pts[i][1]; r.y = -5.5; } });
          const cs = []; for (let q = 0; q < 900 && cs.length < 6; q++) { const x = (Math.random() - .5) * 40, zz = -6 - Math.random() * 38; if (pts.some((o) => Math.hypot(o[0] - x, o[1] - zz) < 3.6) || cs.some((o) => Math.hypot(o[0] - x, o[1] - zz) < 7)) continue; cs.push([x, zz]); } if (!A.idx) cs.splice(0, 9, [-8, -34], [7, -26], [-6, -18], [4, -10]);
          A.coins.forEach((c, i) => { c.on = i < cs.length; c.g.visible = c.on; if (c.on) { c.x = cs[i][0]; c.z = cs[i][1]; } }); A.tot = (A.tot ?? 0) + cs.length;
          const g = beaconBoat(A.idx + night), x = A.idx ? (Math.random() - .5) * 30 : 0; A.scene.add(g); A.ship = { g, x, z: -56, yaw: 0, v: 3, hurt: 0, t: 0, ro: 0, bank: 0 }; A.par = 34 + A.idx * 3;
          A.say(A.idx ? ["", "🪨 ลำที่ 2 · ระวังหิน เส้นแดง = จะชน", "🐋 ลำที่ 3 · มีวาฬโผล่กลางทาง", "🌊 ลำที่ 4 · คลื่นเริ่มแรง", "⛈️ ลำสุดท้าย · ฝ่าพายุเข้าท่า!"][A.idx] : "🖱️ เลื่อนแสงไฟ แล้วเรือจะแล่นตาม", A.idx ? 2.8 : 5); ke("pop");
        }
        // เดินเรือ: หันหาแสงเสมอ ถึงแล้วจอดรอ
        const drive = (o, h, tx, tz, boost) => { const dx = tx - o.x, dz = tz - o.z, d = Math.hypot(dx, dz), w = Math.atan2(dx, dz); let e = ((w - o.yaw + Math.PI) % 6.28319 + 6.28319) % 6.28319 - Math.PI; const tv = d < 1.4 ? 0 : (boost ? 7.4 : 4.7) * Math.min(1, d / 5) * (.45 + .55 * Math.max(0, Math.cos(e))); o.v += (tv - o.v) * Math.min(1, h * 2.2); if (d > .8) o.yaw += Math.max(-1.75, Math.min(1.75, e * 3)) * h * Math.min(1, .35 + o.v / 4); o.bank = e; o.x += Math.sin(o.yaw) * o.v * h; o.z += Math.cos(o.yaw) * o.v * h; return d; };
        if (S) {
          S.t += dt; S.hurt = Math.max(0, S.hurt - dt); const near = Math.hypot(S.x, S.z - 1) < 8.5 && S.z > -8 && A.aimPt.z > -7 && Math.abs(A.aimPt.x) < 8, tx = S.in ? 0 : near ? A.aimPt.x * .25 : A.aimPt.x, tz = S.in ? 14 : near ? 7 : A.aimPt.z;
          if (S.kx) { S.x += S.kx * dt; S.z += S.kz * dt; S.kx *= Math.exp(-dt * 3); S.kz *= Math.exp(-dt * 3); if (Math.abs(S.kx) + Math.abs(S.kz) < .2) S.kx = 0; } else drive(S, dt, tx, tz, A.boost);
          if (storm.value > .5) S.x += Math.sin(wt * .5) * .5 * storm.value * dt;
          S.x = Math.max(-30, Math.min(30, S.x));
          const a = U.a.value, y = beaconWave(S.x, S.z, wt, a), fx = Math.sin(S.yaw), fz = Math.cos(S.yaw), pit = Math.atan2(beaconWave(S.x + fx * 2, S.z + fz * 2, wt, a) - beaconWave(S.x - fx * 2, S.z - fz * 2, wt, a), 4), rol = Math.atan2(beaconWave(S.x + fz, S.z - fx, wt, a) - beaconWave(S.x - fz, S.z + fx, wt, a), 2);
          S.g.position.set(S.x, y + .22, S.z); S.g.rotation.set(-pit - .02 * S.v, S.yaw, rol * .8 - Math.max(-.16, Math.min(.16, S.bank * .10 * S.v / 4)), "YXZ"); S.g.visible = !(S.hurt > 0 && Math.sin(wt * 28) > .2);
          if ((A.wkT -= dt) < 0 && S.v > .8) { A.wkT = .15; U.wk.value[A.wkI = (A.wkI + 1) % 22].set(S.x - fx * 3.6, S.z - fz * 3.6, 0); } U.wk.value.forEach((q) => { q.z += dt; if (q.z > 3.5) q.y = -999; });
          for (const c of A.coins) if (c.on && Math.hypot(c.x - S.x, c.z - S.z) < 2.9) { c.on = 0; c.g.visible = !1; A.got++; ke("coin"); ccsArcBurst(A, c.g.position.clone(), 0xffd24a, 14, 4, .6, .16, 5); }
          const hit = !S.hurt && !S.in && (A.rocks.find((r) => r.on && r.y > -1.8 && Math.hypot(r.x - S.x, r.z - S.z) < r.r + 1.05) || (W.t > 2 && W.t < 4.8 && Math.hypot(W.x - S.x, W.z - S.z) < 3 ? W : null) || (S.z > 1.2 && S.z < 9 && Math.abs(S.x) > 3.7 ? { x: S.x + Math.sign(S.x) * 2, z: S.z + 2 } : null));
          if (hit) { const dx = S.x - hit.x, dz = S.z - hit.z, l = Math.hypot(dx, dz) || 1; S.kx = dx / l * 9; S.kz = dz / l * 9; S.v = 0; S.hurt = 2; A.hearts--; A.shake = 1; ke("nope"); ccsArcBurst(A, S.g.position.clone().setY(1), 0xe6f4ff, 30, 6, 1, .24, 8); A.say(A.hearts > 0 ? "💥 ชน! เหลือ " + "❤️".repeat(A.hearts) : "💔 เรือพังหมดแล้ว", 1.6); }
          if (!S.in && S.z > 3.4 && Math.abs(S.x) < 3.9) { S.in = 1; A.dock++; const b2 = S.t < A.par; b2 && A.fast++; ke("coin"); ccsArcBurst(A, new H(0, 3, 3), 0xffe28a, 40, 7, 1.3, .2, 5); A.say("⚓ เข้าท่าแล้ว! +15💰" + (b2 ? " · ⚡ ไวมาก +5💰" : ""), 2); }
          if (S.in && S.z > 9.5) { A.scene.remove(S.g); A.ship = null; A.idx++; A.wait = .9; }
          if (A.idx === 0 && A.moved > 14 && !A.s1) { A.s1 = 1; A.say("🪙 [[aim]] พาเรือเก็บเหรียญ · กด [[hold]] ค้าง = เร่งเครื่อง", 4.5); } if (A.idx === 0 && S.z > -16 && !A.s2) { A.s2 = 1; A.say("⚓ เข้าประตูท่า ระหว่างไฟ <span style='color:#ff7a66'>แดง</span> กับ <span style='color:#6dff9c'>เขียว</span>", 4.5); }
        }
        // เส้นทางที่เรือจะแล่น: เขียว = ปลอดภัย แดง = จะชน
        { let n = 0; if (S && !S.in && !S.kx) { const o = { x: S.x, z: S.z, yaw: S.yaw, v: Math.max(2.2, S.v), bank: 0 }; let bad = 0, acc = 0; const L = []; for (let i = 0; i < 150 && L.length < 58; i++) { const ox = o.x, oz = o.z, d = drive(o, .07, A.aimPt.x, A.aimPt.z, A.boost); acc += Math.hypot(o.x - ox, o.z - oz); if (acc > .95) { acc = 0; L.push([o.x, o.z]); } if (!bad && A.rocks.some((r) => r.on && Math.hypot(r.x - o.x, r.z - o.z) < r.r + 1.35)) bad = L.length + 1; if (d < 1.5) break; } for (const [x, zz] of L) { const e = (n * .95 - wt * 3) % 3, s = .75 + .45 * Math.max(0, 1 - Math.abs(((e + 3) % 3) - 1.5)); A.d.position.set(x, .45 + beaconWave(x, zz, wt, U.a.value), zz); A.d.rotation.set(0, 0, 0); A.d.scale.setScalar(s); A.d.updateMatrix(); A.path.setMatrixAt(n, A.d.matrix); A.path.setColorAt(n, (ccsBeaconGame.c ??= new ae()).setHex(bad ? (n >= bad - 4 ? 0xff3b2a : 0xff8a1a) : 0x2dff7c)); n++; } } A.path.count = n; A.path.instanceMatrix.needsUpdate = !0; A.path.instanceColor.needsUpdate = !0; }
        A.shake = (A.shake ?? 0) * Math.exp(-dt * 5); A.cam.position.set(A.camB.x + Math.sin(wt * 47) * .35 * A.shake + (S ? S.x * .05 : 0), A.camB.y + Math.sin(wt * 39) * .3 * A.shake, A.camB.z); A.cam.lookAt((S ? S.x * .05 : 0), 0, -15.5);
        const pay = A.dock * 15 + A.got * 3 + A.fast * 5; A.status.textContent = "🚢 " + Math.min(SH, A.idx + 1) + "/" + SH + "  ·  " + "❤️".repeat(Math.max(0, A.hearts)) + "🖤".repeat(Math.max(0, A.hm - Math.max(0, A.hearts))) + "  ·  🪙 " + pay + "💰";
        if (!A.done && (A.idx >= SH || A.hearts <= 0)) {
          const all = A.idx >= SH, star = !all ? 0 : A.hearts >= 3 && A.got >= A.tot * .7 ? 3 : A.hearts >= 2 ? 2 : 1, give = Math.max(0, Math.min(pay, BEACON_CAP - day.c)); day.c += give; z.money += give; ccsPay7("light", give, 2); const c0 = z.beaconShips ?? 0, c1 = z.beaconShips = c0 + A.dock; z.beaconBest = Math.max(z.beaconBest ?? 0, A.dock); star >= 2 && (z.beaconNight = (z.beaconNight ?? 0) + 1); A.dock && onWin?.(A.dock);
          const L = ["เข้าท่า <em>" + A.dock + "/" + SH + "</em> ลำ × 15 · เหรียญ " + A.got + " × 3 · ไว " + A.fast + " × 5", give ? "ได้เงิน <em>" + give + "💰</em>" + (give < pay ? " (วันนี้ครบ " + BEACON_CAP + "💰 แล้ว พรุ่งนี้รับใหม่)" : "") : "วันนี้รับเงินครบ " + BEACON_CAP + "💰 แล้ว เล่นสะสมเรือต่อได้"];
          for (const [n, it2, nm] of BEACON_GOAL) if (c0 < n && c1 >= n) { typeof it2 === "string" ? ((z.hats ??= []).includes(it2) ? (z.money += 200) : z.hats.push(it2)) : (z.money += it2); L.push("🎁 สะสมครบ " + n + " ลำ ได้ <em>" + nm + "</em>!"); }
          const nx = BEACON_GOAL.find((q) => q[0] > c1); nx && L.push("สะสมเรือ " + c1 + "/" + nx[0] + " ลำ → " + nx[2]);
          _t(z); Ei?.(); ke(star ? "coin" : "nope"); A.ban.style.opacity = 0; ccsArcFinish(A, all ? "⭐".repeat(star) + "☆".repeat(3 - star) + " คืนที่ " + (night + 1) : "ทะเลคืนนี้โหดมาก ลองอีกที!", L, [star >= 2 ? "คืนถัดไป" : "เล่นอีกรอบ", () => ccsBeaconGame(onWin)]);
        }
      },
    });
  }
