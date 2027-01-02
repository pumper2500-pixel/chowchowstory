  // ---------- v351: 🏊 แข่งว่ายน้ำ 6 ลู่ (คู่แข่งเชาเชา 5 ตัว) ----------
  const SW = { L: 15, W: 1.9, y: -.26, deep: 1.75 }, swZ = (i) => (i - 2.5) * SW.W, SW_ME = 2;
  var SW_CUT = null;   // ระนาบผิวน้ำ: ส่วนของน้องที่จมใต้น้ำไม่ต้องวาด
  function swCut(root) { SW_CUT ??= new xo(new H(0, 1, 0), 1e6); dn.localClippingEnabled = !0; const L = [SW_CUT]; root.traverse((n) => { for (const m of n.material ? [].concat(n.material) : []) if (!m.clippingPlanes?.includes(SW_CUT)) { m.clippingPlanes = L; m.needsUpdate = !0; } }); SW_CUT.constant = -(SW.y - .035); }
  // v373: ออกจากสระแล้วเอาระนาบตัดออก → กลับไปใช้ shader ชุดเดิมของเมืองที่มีอยู่แล้ว (เดิมค้างไว้ ออกมาทีไรการ์ดจอต้องคอมไพล์ขนน้องใหม่ทั้งตัว = ค้าง 1–3 วินาที)
  function swUncut(root) { root.traverse((n) => { for (const m of n.material ? [].concat(n.material) : []) if (SW_CUT && m.clippingPlanes?.includes(SW_CUT)) { m.clippingPlanes = null; m.needsUpdate = !0; } }); dn.localClippingEnabled = !1; }
  function swWarm(root, cam, sc) { swCut(root); const s = dn.soft; try { s.clip = !0; dn.compile(root, cam, sc); } finally { s.clip = !1; swUncut(root); } }
  var SW_SINK = .86;   // v357: จมแค่ไหน (เดิม .66 ลำตัวลอยพ้นน้ำทั้งตัว)
  const AR_SW = [{ laps: 2, vm: 2.55, rv: .77, beat: .56, ok: .15, pf: .070 }, { laps: 2, vm: 2.75, rv: .87, beat: .50, ok: .135, pf: .060 }, { laps: 3, vm: 2.95, rv: .935, beat: .45, ok: .12, pf: .052 }, { laps: 4, vm: 3.15, rv: .97, beat: .41, ok: .105, pf: .045 }];
  const SW_CAUS = `float swC(vec2 p,float t){vec2 i=p;float c=1.;for(int n=0;n<4;n++){float q=t*(1.-3.5/float(n+1));i=p+vec2(cos(q-i.x)+sin(q+i.y),sin(q-i.y)+cos(q+i.x));c+=1./length(vec2(p.x/(sin(i.x+q)/.005),p.y/(cos(i.y+q)/.005)));}c/=4.;c=1.17-pow(c,1.4);return pow(abs(c),8.);}`;
  const SW_WAVE = `        float h21(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}
        float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
        float hgt(vec2 p,out float fo){
          float h=.0;h+=.0060*sin(dot(p,vec2(2.1,1.3))+uT*1.7)+.0050*sin(dot(p,vec2(-1.7,2.9))+uT*2.1)+.0032*sin(dot(p,vec2(4.9,-3.1))-uT*2.9)+.0022*sin(dot(p,vec2(-6.3,-5.7))+uT*3.7)+.0045*(ns(p*3.1+uT*.5)-.5)+.0022*(ns(p*8.3-uT*.8)-.5);
          fo=0.;
          for(int i=0;i<6;i++){vec4 d=uD[i];float zc=(float(i)-2.5)*1.9,w=p.y-zc;if(abs(w)>1.55)continue;float damp=1.-smoothstep(.85,1.5,abs(w)),b=-(p.x-d.x)*d.y,sp=d.z;
            float r=length(vec2(p.x-d.x,w));h+=damp*sp*.010*sin(r*15.-uT*8.)*exp(-r*1.5);
            if(b>-.45){float a=abs(w)-.34*(b+.35);h+=damp*sp*.022*sin(a*19.)*exp(-a*a*16.)*exp(-max(b,0.)*.28);h+=damp*sp*.010*sin(b*7.5+uT*1.2)*exp(-abs(w)*2.4)*exp(-max(b,0.)*.22);
              float tr=exp(-w*w*(7./(1.+b*.7)))*exp(-max(b,0.)*.62)*smoothstep(-.35,.25,b);fo+=damp*sp*tr*smoothstep(.40,.86,ns(vec2(p.x*7.,p.y*9.)+vec2(uT*.4,0.))*.62+ns(p*19.)*.45);
              fo+=damp*sp*.75*exp(-a*a*60.)*exp(-max(b,0.)*.8)*smoothstep(.5,.85,ns(p*15.));}
            fo+=damp*d.w*exp(-r*r*.9)*smoothstep(.30,.7,ns(p*10.+uT*.6)*.7+ns(p*23.)*.4);}
          return h;}
`;
  // ก้นและผนังใต้น้ำ: ยิงสายตาผ่านผิวน้ำ หักเหด้วยดัชนี 1.33 แล้วหาว่าตกกระเบื้องแผ่นไหน + ลายแสงคลื่นแยกสีรุ้งบาง ๆ
  function swPoolMat(U) {
    return new Qt({ uniforms: U, vertexShader: "varying vec3 vP;void main(){vec4 p=modelMatrix*vec4(position,1.);vP=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}", fragmentShader: `varying vec3 vP;uniform float uT;uniform vec4 uD[6];
      ${SW_WAVE}
      ${SW_CAUS}
      float ln(float x,float w,float fw){float d=abs(fract(x-.5)-.5);return 1.-smoothstep(w-fw,w+fw,d);}
      vec3 tileC(vec2 q,vec2 fw,float navy){vec2 id=floor(q);float n=h21(id),n2=h21(id+17.3);vec3 c=mix(vec3(.010,.185,.40),vec3(.030,.33,.60),n);c=mix(c,vec3(.045,.42,.66),step(.86,n2)*.55);c=mix(c,vec3(.006,.028,.10)+.02*n,navy);
        vec2 g=vec2(ln(q.x,.045,fw.x),ln(q.y,.045,fw.y));float gr=max(g.x,g.y)*(1.-.75*smoothstep(.10,.55,max(fw.x,fw.y)));return mix(c,vec3(.60,.80,.88),gr*.85);}
      void main(){const float wy=${SW.y.toFixed(2)},dp=${(-SW.deep).toFixed(2)},LX=${SW.L.toFixed(1)},LZ=${(SW.W * 3).toFixed(1)},S=4.;
        vec3 V=normalize(vP-cameraPosition);vec3 hit=vP;vec3 sp=vP;float ang=1.;
        if(cameraPosition.y>wy&&V.y<-.004){float t=(wy-cameraPosition.y)/V.y;sp=cameraPosition+V*t;float f0,f1,f2,e=.03;float h=hgt(sp.xz,f0),hx=hgt(sp.xz+vec2(e,0.),f1),hz=hgt(sp.xz+vec2(0.,e),f2);float far=smoothstep(26.,4.,t);
          vec3 N=normalize(vec3((h-hx)*(.55+1.1*far),e,(h-hz)*(.55+1.1*far)));vec3 R=refract(V,N,.7519);ang=-R.y;
          float tb=(dp-wy)/min(R.y,-.05),tx=R.x>0.?(LX-sp.x)/R.x:R.x<0.?(-LX-sp.x)/R.x:1e3,tz=R.z>0.?(LZ-sp.z)/R.z:R.z<0.?(-LZ-sp.z)/R.z:1e3;tx=max(tx,0.);tz=max(tz,0.);float tm=min(tb,min(tx,tz));hit=sp+R*tm;
          float side=step(tm,tb-.0001),sx=step(tx,tz);
          vec2 q=mix(hit.xz,mix(hit.xy,hit.zy,sx),side)*S;vec2 fw=clamp(fwidth(sp.xz)*S*vec2(.75)/max(.18,ang),vec2(.004),vec2(.6));if(side>.5)fw=max(fw,vec2(.02));
          float lane=(hit.z+LZ)/1.9;float lz=abs(fract(lane)-.5)*1.9,nv=(1.-side)*step(lz,.125)*step(abs(hit.x),13.25);nv=max(nv,(1.-side)*step(abs(abs(hit.x)-13.125),.125)*step(lz,.5));nv=max(nv,side*(step(abs(hit.y-dp-.9),.125)*step(lz,.5)*(sx)+step(wy-.27,hit.y)));
          vec3 c=tileC(q,fw,clamp(nv,0.,1.));
          // แสงคลื่นแยกสี (ขอบรุ้งเหมือนแดดลอดน้ำ)
          vec2 cp=mix(hit.xz,mix(hit.xy,hit.zy,sx),side)*1.05;float ct=uT*.55;float cr=swC(mod(cp+.018,6.2831)-250.,ct),cg=swC(mod(cp,6.2831)-250.,ct),cb=swC(mod(cp-.018,6.2831)-250.,ct);vec3 cs=min(vec3(cr,cg,cb),vec3(1.7));
          float dep=clamp((wy-hit.y)/(wy-dp),0.,1.);c*=.70+.55*(1.-dep)+cs*(1.15+.6*side);c+=vec3(.30,.62,.75)*cs*.16;
          float sh=1.;for(int i=0;i<6;i++){vec2 o=vec2(hit.x-uD[i].x+.12,hit.z-(float(i)-2.5)*1.9);sh*=1.-.50*(1.-side)*step(.01,uD[i].z)*exp(-dot(o*vec2(1.7,2.9),o*vec2(1.7,2.9)));}c*=sh;
          float ao=(1.-side)*smoothstep(0.,.5,min(LX-abs(hit.x),LZ-abs(hit.z)));c*=mix(1.,.72+.28*ao,1.-side);
          for(int i=0;i<6;i++){if(uD[i].z<.01)continue;vec3 rr=vec3(.66,.34,.33),ce=vec3(uD[i].x-uD[i].y*.04,wy-.36,(float(i)-2.5)*1.9),oo=(sp-ce)/rr,dd=R/rr;float tt=clamp(-dot(oo,dd)/dot(dd,dd),0.,tm);float r=length(oo+dd*tt);c=mix(c,vec3(.030,.115,.185)+cs*vec3(.05,.07,.07),.62*(1.-smoothstep(.55,1.12,r)));}
          float len=tm;c=mix(vec3(.004,.165,.34),c,exp(-len*vec3(.40,.105,.065)));gl_FragColor=vec4(c*1.16,1.);
        }else{vec2 q=(abs(vP.y-dp)<.01?vP.xz:abs(abs(vP.x)-LX)<.01?vP.zy:vP.xy)*S;gl_FragColor=vec4(tileC(q,fwidth(q),0.),1.);}
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }` });
  }
  function arPool(A) {
    const own = A.own, M = A.M = arMats(), k = arKit(own), G = arG, U = A.U = { uT: { value: 0 }, uD: { value: Array.from({ length: 6 }, () => new Kt(0, 1, 0, 0)) }, uCam: { value: new H() } }, hz = SW.W * 3, L = SW.L;
    // ----- พื้นกระเบื้องริมสระ -----
    const tile = (a, b, n, seed) => { const t = ccsArcTex(512, 512, (q, w, h) => { q.fillStyle = b; q.fillRect(0, 0, w, h); const r = arRnd(seed), s = w / n; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const v = (r() - .5) * 14; q.fillStyle = `rgb(${a[0] + v},${a[1] + v},${a[2] + v})`; q.fillRect(x * s + 1.6, y * s + 1.6, s - 3.2, s - 3.2); q.fillStyle = "rgba(255,255,255,.10)"; q.fillRect(x * s + 1.6, y * s + 1.6, s - 3.2, 2); } }); t.wrapS = t.wrapT = 1000; t.anisotropy = 10; return t; };
    const dk = new X({ map: tile([214, 205, 190], "#a99f90", 8, 3), roughness: .38, metalness: .02 }), slab = (x0, x1, z0, z1) => { const g = new Te(x1 - x0, z1 - z0), uv = g.attributes.uv; for (let i = 0; i < 4; i++) uv.setXY(i, uv.getX(i) * (x1 - x0) / 1.6, uv.getY(i) * (z1 - z0) / 1.6); const m = new R(g, dk); m.rotation.x = -Math.PI / 2; m.position.set((x0 + x1) / 2, 0, (z0 + z1) / 2); m.receiveShadow = !0; own.add(m); };
    slab(-AR_X, AR_X, -AR_Z, -hz - .3); slab(-AR_X, AR_X, hz + .3, AR_Z); slab(-AR_X, -L - .3, -hz - .3, hz + .3); slab(L + .3, AR_X, -hz - .3, hz + .3);
    // ขอบสระ + ร่องน้ำล้น
    for (const s of [-1, 1]) { k.put(G("rbox"), M.p, 0xf4f1ea, 0, -.012, s * (hz + .125), L * 2 + .60, .094, .35); k.put(G("rbox"), M.p, 0xf4f1ea, s * (L + .125), -.010, 0, .35, .090, hz * 2 - .1); for (let i = -L; i < L; i += .5) k.put(G("box"), M.p, 0x1c7fb0, i + .25, .036, s * (hz + .15), .23, .004, .12); }
    // ผนังและก้นสระ
    // v357: ผนังเหนือน้ำ = กระเบื้องจริง (หยุดใต้ขอบ ไม่ซ้อนระนาบ) · ใต้น้ำ = คำนวณแสงหักเหผ่านคลื่นทีละพิกเซล เส้นยาแนวบิดตามน้ำแบบสระจริง
    const wt = new X({ map: tile([26, 92, 158], "#dff3fb", 8, 8), roughness: .16, envMap: arCupEnv(), envMapIntensity: .3 }), wtop = -.050, wbot = SW.y - .07, pm2 = swPoolMat(U); for (const [x, zz, w, ry] of [[0, -hz, L * 2, 0], [0, hz, L * 2, Math.PI], [-L, 0, hz * 2, Math.PI / 2], [L, 0, hz * 2, -Math.PI / 2]]) { const g = new Te(w, wtop - wbot), uv = g.attributes.uv; for (let i = 0; i < 4; i++) uv.setXY(i, uv.getX(i) * w / 1.2, uv.getY(i) * (wtop - wbot) / 1.2); const m = new R(g, wt); m.position.set(x, (wtop + wbot) / 2, zz); m.rotation.y = ry; own.add(m); const u = new R(new Te(w, SW.deep + wbot), pm2); u.position.set(x, (wbot - SW.deep) / 2, zz); u.rotation.y = ry; own.add(u); }
    const bo = new R(new Te(L * 2, hz * 2), pm2); bo.rotation.x = -Math.PI / 2; bo.position.y = -SW.deep; own.add(bo);
    // ----- ผิวน้ำ: สะท้อนโคมไฟเพดาน คลื่นจากน้องแต่ละลู่ ฟอง -----
    const wm = new Qt({
      uniforms: U, transparent: !0, depthWrite: !1,
      vertexShader: "varying vec3 vP;uniform float uT;void main(){vec4 p=modelMatrix*vec4(position,1.);p.y+=.012*sin(p.x*1.7+uT*1.6)+.010*sin(p.z*2.3-uT*1.9+p.x*.6);vP=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}",
      fragmentShader: `varying vec3 vP;uniform float uT;uniform vec4 uD[6];
${SW_WAVE}
        void main(){float fo,f1,f2;float e=.022;vec2 p=vP.xz;float h=hgt(p,fo),hx=hgt(p+vec2(e,0),f1),hz=hgt(p+vec2(0,e),f2);
          vec3 N=normalize(vec3(h-hx,e*.62,h-hz)),V=normalize(cameraPosition-vP);float F=.025+.975*pow(1.-max(dot(N,V),0.),5.);
          vec3 Rr=reflect(-V,N);Rr.y=abs(Rr.y)+.02;float t=(11.2-vP.y)/Rr.y;vec2 q=vP.xz+Rr.xz*t;vec2 g=vec2(clamp(floor(q.x/6.+.5),-4.,4.)*6.,clamp(floor(q.y/8.2+.5),-2.,2.)*8.2);float dl=length(q-g);
          vec3 sky=mix(vec3(.10,.06,.16),vec3(.035,.022,.06),smoothstep(.1,.8,Rr.y));float crowd=smoothstep(.55,.18,Rr.y)*smoothstep(.02,.10,Rr.y);sky+=crowd*vec3(.20,.13,.18)*(.4+.9*ns(vec2(atan(Rr.z,Rr.x)*34.,Rr.y*42.)));
          sky+=vec3(1.,.92,.76)*(3.6*smoothstep(.75,.32,dl)+.35*exp(-dl*.7));
          vec3 deep=vec3(.010,.22,.42);vec3 c=mix(deep,sky*1.15,F);float a=mix(.13,.96,F);
          float gl=pow(max(dot(N,normalize(V+normalize(vec3(.35,.86,.28)))),0.),420.);c+=vec3(1.,.96,.86)*gl*2.2;a=max(a,min(gl*2.,1.));
          // เส้นน้ำรอบคอกับโคนหาง: ฟองบาง ๆ ขยับตามน้ำ (ตัวจริงถูกตัดที่ผิวน้ำ ข้างใต้เห็นแค่เงาลาง ๆ)
          for(int i=0;i<6;i++){if(uD[i].z<.01)continue;vec2 o=vec2((p.x-uD[i].x)*uD[i].y,p.y-(float(i)-2.5)*1.9);float n=ns(o*13.+vec2(uT*1.1,-uT*.6))*.6+ns(o*31.-uT*1.4)*.4;float rh=length((o-vec2(.34,0.))/vec2(.40,.37))-1.,rt=length((o-vec2(-.36,0.))/vec2(.17,.16))-1.;
            float k=max(smoothstep(.34,.0,abs(rh-.05-.16*(n-.5))),smoothstep(.55,.0,abs(rt-.1-.3*(n-.5)))*.8);fo+=k*smoothstep(.36,.72,n)*.85;}
          fo=clamp(fo,0.,1.);c=mix(c,vec3(.86,.95,.97),fo);a=mix(a,.93,fo);gl_FragColor=vec4(c,a);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }` });
    const wg = new Te(L * 2, hz * 2, 160, 60); wg.rotateX(-Math.PI / 2); const wa = new R(wg, wm); wa.position.y = SW.y; wa.renderOrder = 3; own.add(wa);
    // ----- เชือกกั้นลู่ -----
    const flo = new X({ roughness: .35 }); const rope = new J(); own.add(rope); A.rope = rope; const rk = arKit(rope); for (let i = 0; i <= 6; i++) { if (i === 0 || i === 6) continue; const zz = (i - 3) * SW.W; for (let x = -L + .1; x < L; x += .17) { const e = L - Math.abs(x) < 3.4, n = Math.round((x + L) / .17); rk.put(G("cyl"), flo, e ? 0xe8323f : n % 6 < 3 ? [0x2a66d9, 0xffc928, 0xf7f7f4][i % 3] : 0xf7f7f4, x, 0, zz, .062, .13, .062, 0, 0, Math.PI / 2); } } rk.flush(); rope.position.y = SW.y + .02;
    // ----- แท่นกระโดด เลขลู่ แผ่นแตะขอบสระ ธงบอกระยะ -----
    for (let i = 0; i < 6; i++) {
      const zz = swZ(i), col = [0xd23b4a, 0x2a8fd9, 0x6b2fa0, 0xf0b84a, 0x2f9d57, 0xe8703a][i]; k.put(G("rbox"), M.p, 0xf2efe8, -L - .78, .21, zz, 1.35, .42, 1.30, 0, 0, 0, 1); k.put(G("rbox"), M.r, 0x20242a, -L - .74, .435, zz, 1.38, .035, 1.22, 0, 0, 0, 1); k.put(G("rbox"), M.p, col, -L - .10, .30, zz, .05, .20, 1.30); k.put(G("rbox"), M.p, col, -L - 1.75, .10, zz, .62, .20, 1.0, 0, 0, 0, 1);
      const t = ccsArcTex(128, 128, (q) => { q.fillStyle = "#" + col.toString(16).padStart(6, "0"); q.fillRect(0, 0, 128, 128); q.fillStyle = "#fff"; q.textAlign = "center"; q.textBaseline = "middle"; q.font = "800 104px Mitr,sans-serif"; q.fillText(i + 1, 64, 72); }), nm = new X({ map: t, roughness: .5 }); for (const [x, y, w, ry, rx] of [[-L - .066, .20, .30, Math.PI / 2, 0], [-L - .74, .455, .62, 0, 1], [L + .15, .24, .36, -Math.PI / 2, 0]]) { const m = new R(new Te(w, w), nm); m.rotation.order = "YXZ"; m.rotation.set(rx ? -Math.PI / 2 : 0, ry - (rx ? Math.PI / 2 : 0), 0); m.position.set(x, y, zz); own.add(m); } k.put(G("rbox"), M.p, col, L + .26, .22, zz, .18, .44, .5, 0, 0, 0, 1);
      for (const s of [-1, 1]) k.put(G("rbox"), M.p, 0xffc928, s * (L - .015), SW.y - .16, zz, .03, .62, SW.W - .36);
    }
    for (const s of [-1, 1]) { const x = s * (L - 5); for (const e of [-1, 1]) { k.put(G("cyl"), M.m, 0xd5dbe2, x, 1.05, e * (hz + .7), .035, 2.1, .035, 0, 0, 0, 1); k.put(G("cyl"), M.r, 0x25282e, x, .03, e * (hz + .7), .20, .06, .20); } k.put(G("cyl"), M.p, 0xffffff, x, 2.06, 0, .008, hz * 2 + 1.4, .008, Math.PI / 2, 0, 0); }
    const tg = new qe(); tg.setAttribute("position", new Fe([-.13, 0, 0, .13, 0, 0, 0, -.30, 0], 3)); tg.setAttribute("normal", new Fe([0, 0, 1, 0, 0, 1, 0, 0, 1], 3)); tg.setAttribute("uv", new Fe([0, 1, 1, 1, .5, 0], 2)); const tf = new X({ side: Ke, roughness: .8 }), kf = arKit(own); for (const s of [-1, 1]) for (let i = 0; i < 40; i++) kf.put(tg, tf, [0x6b2fa0, 0xffc928, 0xe8323f, 0x2a8fd9][i % 4], s * (L - 5), 2.05, -hz - .55 + i * .32, 1, 1, 1, .12 * Math.sin(i), Math.PI / 2, 0); kf.flush();
    // ริมสระ: ป้าย ผ้าขนหนู เก้าอี้ไลฟ์การ์ด โต๊ะกรรมการ
    for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { const b = new R(arBrandGeo(3.2, .56, (i * 3 + (s > 0 ? 1 : 4)) % 8), M.brand); b.position.set(-12.5 + i * 5, .36, s * (hz + 3.2)); b.rotation.set(0, s > 0 ? Math.PI : 0, 0); own.add(b); k.put(G("rbox"), M.p, 0x2c1c40, -12.5 + i * 5, .33, s * (hz + 3.24), 3.3, .66, .05, 0, 0, 0, 1); }
    { const x = 2.5, zz = -hz - 1.5, C = G("cyl"); for (const [a, b] of [[-.45, -.35], [.45, -.35], [-.45, .35], [.45, .35]]) k.beam(C, M.p, 0xffffff, [x + a * 1.25, 0, zz + b * 1.4], [x + a * .8, 1.75, zz + b * .8], .035, 1); k.put(G("rbox"), M.p, 0xe8323f, x, 1.78, zz, .9, .08, .7, 0, 0, 0, 1); k.put(G("rbox"), M.p, 0xe8323f, x, 2.12, zz - .32, .9, .62, .08, -.14, 0, 0, 1); for (let i = 0; i < 4; i++) k.beam(C, M.p, 0xffffff, [x - .5 + i * .02, .35 + i * .36, zz + .52 - i * .06], [x + .5 - i * .02, .35 + i * .36, zz + .52 - i * .06], .024, 1); A.guardAt = [x, 1.38, zz + .02]; }
    { k.put(G("rbox"), M.p, 0x3d1e5c, 0, .42, hz + 2.1, 3.4, .84, .7, 0, 0, 0, 1); k.put(G("rbox"), M.m, 0xe8c26a, 0, .86, hz + 2.1, 3.5, .05, .8, 0, 0, 0, 1); }
    k.flush();
    // ----- ละอองน้ำ -----
    const N = 1400, dp = new Float32Array(N * 3).fill(-50), da = new Float32Array(N * 2), g = new qe(); g.setAttribute("position", new Je(dp, 3)); g.setAttribute("aA", new Je(da, 2)); const pm = new Qt({ uniforms: { uPx: A.uPx = { value: 800 } }, transparent: !0, depthWrite: !1, vertexShader: "attribute vec2 aA;varying float vA;uniform float uPx;void main(){vA=aA.x;vec4 m=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*m;gl_PointSize=aA.x>.004?clamp(aA.y*uPx/-m.z,1.,90.):0.;}", fragmentShader: "varying float vA;void main(){vec2 q=gl_PointCoord-.5;float r=length(q)*2.;float b=smoothstep(1.,.55,r);float s=exp(-dot(q-vec2(-.14,-.16),q-vec2(-.14,-.16))*60.);gl_FragColor=vec4(vec3(.80,.93,.98)*(.65+.35*b)+s*.8,b*vA);}" });
    const pp = new bs(g, pm); pp.frustumCulled = !1; pp.renderOrder = 4; own.add(pp); A.dr = { dp, da, g, i: 0, N, v: Array.from({ length: N }, () => ({ x: 0, y: 0, z: 0, t: 1, l: 1, s: 0 })) };
  }
  function swDrop(A, x, y, zz, vx, vy, vz, l, s) { const D = A.dr, i = D.i = (D.i + 1) % D.N, v = D.v[i]; D.dp[i * 3] = x; D.dp[i * 3 + 1] = y; D.dp[i * 3 + 2] = zz; v.x = vx; v.y = vy; v.z = vz; v.t = 0; v.l = l; v.s = s; }
  function swSplash(A, x, zz, n, p) { for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, r = Math.random(), q = p * (.4 + .8 * Math.random()); swDrop(A, x + Math.cos(a) * r * .35, SW.y + .02, zz + Math.sin(a) * r * .3, Math.cos(a) * q * .55, q * (1 + Math.random()), Math.sin(a) * q * .5, .5 + Math.random() * .5, .018 + Math.random() * .045 * (p > 1.5 ? 1.5 : 1)); } }
  function swDrops(A, dt) { const D = A.dr; for (let i = 0; i < D.N; i++) { const v = D.v[i]; if (v.t >= v.l) { D.da[i * 2] = 0; continue; } v.t += dt; v.y -= 9.8 * dt; D.dp[i * 3] += v.x * dt; D.dp[i * 3 + 1] += v.y * dt; D.dp[i * 3 + 2] += v.z * dt; if (D.dp[i * 3 + 1] < SW.y - .02) v.t = v.l; D.da[i * 2] = v.t >= v.l ? 0 : Math.min(1, (1 - v.t / v.l) * 1.6) * .85; D.da[i * 2 + 1] = v.s; } D.g.attributes.position.needsUpdate = D.g.attributes.aA.needsUpdate = !0; }

  const arRivalC = {};
  // เชาเชาคู่แข่ง (ใช้ตัวเดิมซ้ำทุกสนาม ไม่ต้องสร้างใหม่)
  function arRivalRig(A, b, own) {
    const c0 = ccsFurList.length, rig = arRivalC[b] ??= ui(b, .80); rig.pose = null; rig.gait = null; if (rig.ccsA) rig.ccsA.sw = 0; rig.setWet?.(0, 1.2); rig.ccsSwimD = 0; const nf = ccsFurList.slice(c0); if (nf.length) rig.arFur = nf; else for (const q of rig.arFur ?? []) ccsFurList.includes(q) || ccsFurList.push(q); A.fur.push(...rig.arFur ?? []); (A.keep ??= []).push(rig.root);
    rig.root.visible = !0; rig.root.traverse((m) => { if (m.userData.ccsShell) m.visible = !0; }); rig.root.rotation.order = "YXZ"; own.add(rig.root); return rig;
  }
  function arenaSwim(c = 0) {
    const C = AR_SW[c];
    arenaStart("sw", "🏊 ว่ายน้ำ · รุ่น" + AR_CLASS[c][0], "กำลังพาน้องไปที่สระแข่ง…", (A) => {
      const own = A.own = new J(), S = A.S; A.scene.add(own); A.c = c; A.C = C; arPool(A); A.podAt = [18.1, 0, 0, -Math.PI / 2];
      const nm = AR_RIVALS.slice().sort(() => Math.random() - .5), used = new Set([z.coat ?? "orange"]), pick = nm.filter(([, q]) => !used.has(q) && used.add(q)).slice(0, 5); A.fur = []; A.sw = [];
      for (let i = 0, n = 0; i < 6; i++) {
        let rig, name, me = i === SW_ME; if (me) { rig = A.dog; name = arName(); } else { const [a, b] = pick[n++]; rig = arRivalRig(A, b, own); name = a; }
        const q = { i, me, rig, name, x: -SW.L - .55, dir: 1, v: 0, lap: 0, st: "block", tm: 0, w: 0, foam: 0, ph: Math.random() * 6, y: .455, t: 0, vb: C.vm * C.rv * (1 + (n - 3) * .020 + (Math.random() - .5) * .03), re: .12 + Math.random() * .28, tr: .7 + Math.random() * .3, kick: .9 + Math.random() * .22 }; rig.yaw = Math.PI / 2; A.sw.push(q); swCut(rig.root);
      }
      const me = A.me = A.sw[SW_ME]; Object.assign(me, { form: .35, sta: 1, combo: 0, best: 0, hits: 0, miss: 0, bp: 0, bi: 0, used: -1 });
      if (mr()) { const P = (o, h, x, y, zz, yaw) => { const r = Zr(o, h); own.add(r.root); r.root.position.set(x, y, zz); r.yaw = yaw; return r; }; const hz = SW.W * 3; A.han = P(["Body_07", "Ears_07", "Male_Emotion_Happy_02", "Hairstyle_Male_04", "Outwear_25", "Pants_05", "Shoe_Sneakers_02"], 1.72, -SW.L, 0, hz + 1.1, Math.PI / 2); A.hp = A.han.root.position; A.crew = [P(["Body_10", "Ears_10", "Female_Emotion_Happy_01", "Hairstyle_Female_04", "Outfit_03", "Shoe_Sneakers_01"], 1.66, -.9, 0, hz + 2.75, Math.PI), P(["Body_12", "Ears_12", "Male_Emotion_Happy_01", "Hairstyle_Male_12", "Outfit_05", "Shoe_Sneakers_04"], 1.74, .9, 0, hz + 2.75, Math.PI), P(["Body_09", "Ears_09", "Male_Emotion_Happy_02", "Hairstyle_Male_11", "Outwear_12", "Shorts_02", "Shoe_Sneakers_07"], 1.70, -SW.L - 2.6, 0, hz + 1.2, Math.PI / 2)]; }
      A.phase = "intro"; A.pt = 0; A.tm = 0; A.total = C.laps * (SW.L * 2 - 1.0);
      A.wrap.querySelector(".arHud").innerHTML = '<div class="arCard"><small>อันดับ</small><b class="arT">–</b><span class="arSct">0.00 วิ</span><div class="arF">รอบ <b>1/' + C.laps + '</b></div><div class="arSt"><i></i></div><small>พลังสปรินต์</small></div><div class="arLanes">' + A.sw.map((q) => '<div class="' + (q.me ? "me" : "") + '"><span>' + (q.i + 1) + " " + q.name + "</span><u><i></i></u></div>").join("") + '</div><div class="arBeat" hidden><kbd class="kl">' + kyOne("left") + '</kbd><u><i></i></u><kbd class="kr">' + kyOne("right") + '</kbd><b class="cb"></b></div><div class="arAsk" hidden><div class="arKey"></div><div class="arMsg"></div><div class="arTrk"><u></u><i></i></div></div>';
      const w = (s) => A.wrap.querySelector(s); A.h = { t: w(".arT"), sct: w(".arSct"), f: w(".arF b"), st: w(".arSt i"), lanes: [...A.wrap.querySelectorAll(".arLanes u i")], beat: w(".arBeat"), ball: w(".arBeat>u>i"), cb: w(".arBeat .cb"), kl: w(".arBeat .kl"), kr: w(".arBeat .kr"), ask: w(".arAsk"), key: w(".arKey"), msg: w(".arMsg"), trk: w(".arTrk"), zn: w(".arTrk u"), pin: w(".arTrk i") };
      arBigArt(S, "SWIMMING", "รุ่น" + AR_CLASS[c][0] + " · " + C.laps * 30 + " เมตร", "#0b4a8f", "#0b9b9b"); swJ(A); bayTip(A, "กด [[lr]] สลับกันให้ตรงจังหวะลูกบอล · [[run]] ค้าง = สปรินต์ · [[space]] กระโดดน้ำและกลับตัวที่ขอบสระ · [[cam]] สลับกล้อง", 7500); arCheer(S, .9, 3.6, .8, .6);
    }, arSwStep);
  }
  const swProg = (q) => q.st === "fin" ? 1e4 - q.t : q.lap * (SW.L * 2 - 1) + (q.dir > 0 ? q.x + SW.L - .5 : SW.L - .5 - q.x);
  function swRank(A) { return A.sw.slice().sort((a, b) => swProg(b) - swProg(a)); }
  function swJ(A) { const R1 = A.phase === "run" || A.phase === "podium" ? swRank(A) : null, pl = R1 ? R1.indexOf(A.me) + 1 : 0; arJumbo(A.S, { name: "SWIMMING " + A.C.laps * 30 + " M", big: A.tm.toFixed(2), bigLabel: "เวลา (วินาที)", left: ["อันดับ", pl ? String(pl) : "–", "#7dffb0"], right: ["รอบ", Math.min(A.C.laps, A.me.lap + 1) + "/" + A.C.laps, "#ffd35c"], foot: R1 ? "นำ: " + R1[0].name : "รุ่น" + AR_CLASS[A.c][0] }); }
  function arSwStep(A, dt) {
    const C = A.C, me = A.me, pr = A.press, S = A.S, U = A.U; A.pt += dt; U.uT.value += dt; const sp = 1 + .08 * ccsSt("speed") / 100 + .008 * ccsPw7("speed"), sm = (1 - .45 * ccsSt("stam") / 100) * (1 - .04 * ccsPw7("stam")), up = arHeld(A, "arrowup"); A.hot = 0;
    if (A.phase === "intro") { if (A.pt > 4.8 || (A.pt > .5 && pr[" "])) { A.phase = "ready"; A.pt = 0; A.beep = 0; A.go = 2.5 + Math.random() * .9; A.foul = 0; } }
    else if (A.phase === "ready") {
      if (A.beep < 1) { A.beep = 1; arWhistle(); bayPop(A, "เข้าที่…"); } if (A.beep < 2 && A.pt > 1.2) { A.beep = 2; arTone(440, .22, "square", .06); bayPop(A, "ระวัง…"); }
      arAsk(A, "SPACE", "กดทันทีที่ได้ยินเสียงแตร"); if (pr[" "] && A.pt > .25 && !A.foul) { A.foul = 1; bayPop(A, "❌ ออกตัวก่อนสัญญาณ!", !0); ke("nope"); }
      if (A.pt > A.go) { A.phase = "run"; A.pt = 0; arHorn(); bayPop(A, "ไป!", !0); arCheer(S, .9, 3, .8, .6); if (A.foul) me.hold = .9; }
    } else if (A.phase === "run") {
      A.tm += dt; if (me.st === "block") { me.hold = Math.max(0, (me.hold ?? 0) - dt); if (!me.hold) { arAsk(A, "SPACE", "กระโดด!"); A.hot = 1; if (pr[" "] || A.pt > 1.6) { const r = A.pt - (A.foul ? .9 : 0); me.div = pr[" "] ? arClamp(1.25 - r * .9, .55, 1.12) : .5; swDive(A, me); if (r < .30 && pr[" "]) bayPop(A, "⚡ ออกตัวไวมาก " + r.toFixed(2) + " วิ", !0); pr[" "] = 0; } } }
      else arAsk(A, null);
      for (const q of A.sw) if (!q.me && q.st === "block" && A.pt > q.re) { q.div = .85 + Math.random() * .15; swDive(A, q); }
    }
    // ----- จังหวะว่ายของเรา -----
    const swim = A.phase === "run" && me.st === "swim"; A.h.beat.hidden = !swim;
    if (swim) {
      const spr = up && me.sta > .02; if (spr) me.sta = Math.max(0, me.sta - dt * .15 * sm); else me.sta = Math.min(1, me.sta + dt * .035); me.tp = (me.tp ?? 1) + ((spr ? 1.28 : 1) - (me.tp ?? 1)) * Math.min(1, dt * 3); const T0 = C.beat / me.tp; me.bp += dt / T0;
      const k = Math.round(me.bp), e = (me.bp - k) * T0, right = k % 2 !== 0, L = pr.arrowleft, Rr = pr.arrowright, wide = 1 + .30 * ccsSt("bal") / 100, ok = C.ok * wide, pf = C.pf * wide; A.hot = Math.abs(e) < ok && me.used !== k;
      const good = (p) => { me.used = k; me.hits++; me.combo++; me.best = Math.max(me.best, me.combo); me.form = Math.min(1, me.form + (p ? .15 : .085)); arTone(right ? 620 : 520, .06, "triangle", p ? .14 : .08); (right ? A.h.kr : A.h.kl).className = (right ? "kr " : "kl ") + (p ? "pf" : "ok"); A.kt = .16; if (p) me.pf = (me.pf ?? 0) + 1; arNoise(.13, 900, .7, .05); swSplash(A, me.x + me.dir * .3, swZ(me.i) + (right ? 1 : -1) * me.dir * .22, 7, .8); if (me.combo === 10 || me.combo % 25 === 0) { bayPop(A, "🔥 จังหวะเยี่ยม ×" + me.combo, !0); arCheer(S, .75, 2, .4, .4); me.sta = Math.min(1, me.sta + .12); } }, bad = () => { me.miss++; me.combo = 0; me.form = Math.max(0, me.form - .24); arTone(190, .09, "triangle", .10); (right ? A.h.kr : A.h.kl).className = (right ? "kr " : "kl ") + "bad"; A.kt = .2; };
      if (L || Rr) { if (me.used !== k && ((Rr && right) || (L && !right)) && Math.abs(e) <= ok) good(Math.abs(e) <= pf); else if (me.used !== k) { me.used = k; bad(); } }
      const kp = Math.floor(me.bp - ok / T0); if (kp > (me.chk ?? 0)) { me.chk = kp; if (me.used < kp && me.bp > 1.6) { me.used = Math.max(me.used, kp); bad(); } }
      me.form = Math.max(0, me.form - dt * .035); A.h.ball.style.left = (50 - 50 * Math.cos(me.bp * Math.PI)) + "%"; if (A.kt > 0 && (A.kt -= dt) <= 0) (A.h.kl.className = "kl", A.h.kr.className = "kr"); A.h.cb.textContent = me.combo > 2 ? "×" + me.combo : "";
      me.want = C.vm * sp * (.50 + .47 * me.form) * (spr ? 1.12 : 1);
      // กลับตัว
      const left = me.dir > 0 ? SW.L - .5 - me.x : me.x + SW.L - .5; if (me.lap < C.laps - 1 && left < 3.2) { const pc = (x) => (1 - x / 3.2) * 100; arAsk(A, "SPACE", "กลับตัวในแถบเขียว", [pc(1.15), pc(.25) - pc(1.15), pc(left)]); if (pr[" "] && !me.tn) { me.tn = left < .85 && left > .40 ? 3 : left < 1.15 && left > .2 ? 2 : 1; if (me.tn === 1) { bayPop(A, "กลับตัวเร็วไป"); ke("nope"); } else { swTurn(A, me); } } }
      if (me.lap === C.laps - 1 && left < 12 && !me.fs) { me.fs = 1; bayPop(A, "🏁 โค้งสุดท้าย เร่งเลย! [[run]]", !0); arCheer(S, 1, 6, 1, 1); }
    }
    // ----- ทุกตัว -----
    for (const q of A.sw) swDog(A, q, dt); swDrops(A, dt); A.rope.position.y = SW.y + .02 + .008 * Math.sin(A.clock * 1.7);
    if (A.phase === "run") { const R1 = swRank(A), pl = R1.indexOf(me) + 1; A.h.t.textContent = pl + "/6"; A.h.sct.textContent = A.tm.toFixed(2) + " วิ"; A.h.f.textContent = Math.min(C.laps, me.lap + 1) + "/" + C.laps; A.h.st.style.width = me.sta * 100 + "%"; A.h.st.style.background = me.sta < .25 ? "#ff5a4a" : "#46d17a"; A.sw.forEach((q, i) => A.h.lanes[i].style.width = arClamp((q.st === "fin" ? 1 : swProg(q) / A.total)) * 100 + "%"); if (me.st === "fin" && (A.endT = (A.endT ?? 0) + dt) > 1.6) return void swEnd(A); if ((A.jt = (A.jt ?? 0) - dt) <= 0) { A.jt = .1; swJ(A); } }
    A.status.textContent = A.phase === "run" ? "ลู่ " + (me.i + 1) + " · " + C.laps * 30 + " เมตร" : "รุ่น" + AR_CLASS[A.c][0] + " · " + C.laps * 30 + " เมตร";
    // คนจูงวิ่งเชียร์ริมสระ + กรรมการ
    if (A.han && A.phase !== "podium") { const h = A.han, p = h.root.position, tx = arClamp(me.x, -SW.L, SW.L), d = tx - p.x, v = Math.abs(d) > .4 ? Math.min(4, Math.abs(d) * 1.8) : 0; p.x += Math.sign(d) * v * dt; Qi(h, dt, v, v > .6 ? Math.sign(d) * Math.PI / 2 : Math.atan2(me.x - p.x, swZ(me.i) - p.z)); } for (const h of A.crew ?? []) Qi(h, dt, 0, Math.atan2(me.x - h.root.position.x, swZ(me.i) - h.root.position.z));
    if (A.phase === "podium") { if (A.han) Qi(A.han, dt, 0, Math.atan2(A.podP.x - A.hp.x, A.podP.z - A.hp.z)); arPodStep(A, dt); } else swCam(A, dt);
    U.uCam.value.copy(A.cam.position); A.uPx.value = dn.domElement.height / (2 * Math.tan(A.cam.fov * Math.PI / 360));
  }
  function swDive(A, q) { q.st = "dive"; q.t = 0; q.x0 = q.x; q.T = .66; q.d = 2.5 * q.div + .55; q.me && ke("pop"); }
  function swTurn(A, q) { q.st = "turn"; q.t = 0; q.tk = q.tn ?? 2; if (q.me) { bayPop(A, q.tk === 3 ? "🌟 กลับตัวเป๊ะ!" : q.tk === 2 ? "✅ กลับตัวดี" : "กลับตัวช้า", q.tk === 3); q.tk === 3 && arCheer(A.S, .8, 2, .45, .4); } }
  function swDog(A, q, dt) {
    if (q.st === "pod") return; const rig = q.rig, zz = swZ(q.i), C = A.C, D = A.U.uD.value[q.i]; q.t += dt; let y = q.y, pit = 0, jy = 0, jv = 0, sd = 0, yaw = q.dir > 0 ? Math.PI / 2 : -Math.PI / 2, sp = 0; q.foam *= Math.exp(-dt * 1.6);
    if (q.st === "block") { y = .455; Io(rig, A.phase === "ready" && A.pt > 1.2 ? "bow" : q.me || q.i % 2 ? "sit" : "none"); }
    else if (q.st === "dive") { Io(rig, "none"); const u = q.t / q.T; q.x = q.x0 + q.d * Math.min(1, u); jy = 4 * u * (1 - u) * .42; jv = 4 * .42 * (1 - 2 * u) / q.T; y = .455 + (SW.y - .56 - .455) * u * u; pit = arClamp(jv * .13 - .22 * u, -.5, .4); sp = 4; if (u >= 1) { q.st = "swim"; q.t = 0; q.v = C.vm * 1.35 * q.div; q.sink = 1; q.foam = 1; swSplash(A, q.x, zz, q.me ? 170 : 110, 2.3); arSplash(q.me ? 1 : .35); q.me && (q.bp = 0, q.used = -1, q.chk = 0); rig.setWet?.(.85, .62); } }
    else if (q.st === "swim" || q.st === "out") {
      let want; if (q.me && q.st === "swim") want = q.want ?? C.vm * .6; else if (q.st === "out") want = .25; else { const left = 1 - swProg(q) / A.total, me = A.me; want = q.vb * (1 + .045 * Math.sin(A.tm * .7 + q.ph)) * (left < .22 ? q.kick * 1.03 : 1); if (A.c < 2) want *= 1 - arClamp((swProg(q) - swProg(me) - 3) * .02, -.03, .07); }
      q.v += (want - q.v) * (1 - Math.exp(-dt * 1.7)); q.x += q.dir * q.v * dt; q.sink = Math.max(0, (q.sink ?? 0) - dt * 1.8); y = SW.y - SW_SINK - .30 * Math.sin(Math.min(1, q.sink) * Math.PI) - .05 * q.sink; sd = .92; sp = q.v; q.w += (Math.min(1.25, q.v / 2.4) - q.w) * Math.min(1, dt * 4);
      const left = q.dir > 0 ? SW.L - .5 - q.x : q.x + SW.L - .5; if (q.st === "swim" && left <= .02) { if (q.lap >= C.laps - 1) { q.st = "out"; q.done = A.tm; q.t = 0; A.order ??= []; A.order.push(q); q.x = q.dir * (SW.L - .5); q.v = 0; q.st = "fin"; q.t = A.tm; if (q.me) { arHorn(); const p = A.order.length; bayPop(A, p === 1 ? "🥇 เข้าเส้นชัยที่ 1!" : "เข้าเส้นชัยอันดับ " + p, !0); arCheer(A.S, 1, 4, 1.2, p === 1 ? 1.5 : .7); arAsk(A, null); } } else { q.me ? (q.tn = 1) : (q.tn = Math.random() < q.tr ? 3 : 2); if (q.me) q.v = .3; swTurn(A, q); } }
      if ((q.sp = (q.sp ?? 0) - dt) <= 0) { q.sp = .05 + Math.random() * .05; const n = q.me ? 3 : 2; for (let a = 0; a < n; a++) swDrop(A, q.x + q.dir * (.15 + Math.random() * .3), SW.y + .03, zz + (Math.random() - .5) * .55, -q.dir * Math.random() * .8, .6 + Math.random() * 1.1 * Math.min(1, q.v / 2.4), (Math.random() - .5) * 1.1, .3 + Math.random() * .3, .012 + Math.random() * .020); swDrop(A, q.x - q.dir * .55, SW.y + .02, zz + (Math.random() - .5) * .3, -q.dir * (.4 + Math.random() * .9), .8 + Math.random() * 1.1, (Math.random() - .5) * .8, .4, .016 + Math.random() * .02); }
    } else if (q.st === "turn") {
      const T = [0, .95, .62, .46][q.tk], u = Math.min(1, q.t / T), e = arEase(u); y = SW.y - SW_SINK - .10 * Math.sin(u * Math.PI); sd = .92; sp = 2.2; yaw = q.dir * (Math.PI / 2 - Math.PI * e); if (q.x * q.dir < SW.L - .5) q.x = Math.min(SW.L - .5, q.x * q.dir + dt * 2.6 * (1 - u)) * q.dir; pit = .12 * Math.sin(u * Math.PI); q.w *= Math.exp(-dt * 2);
      if (u >= 1) { q.lap++; q.dir *= -1; q.st = "swim"; q.t = 0; q.v = C.vm * [0, .55, 1.12, 1.36][q.tk]; q.tn = 0; q.foam = .8; q.sink = .5; swSplash(A, q.x, zz, q.me ? 60 : 30, 1.5); arSplash(q.me ? .5 : .12); yaw = q.dir * Math.PI / 2; if (q.me) { q.used = Math.round(q.bp); q.chk = Math.floor(q.bp) + 1; } }
    } else if (q.st === "fin") { y = SW.y - SW_SINK; sd = .92; sp = .4; yaw = q.dir * Math.PI / 2; q.w *= Math.exp(-dt); if (!q.me) q.v = 0; }
    if(q.me && sd>.15 && q.st!=="block")soak403();
    q.y = y; if (q.st === "block") q.y = .455; D.set(q.x, q.dir, q.st === "block" || q.st === "dive" ? 0 : Math.max(q.w, .18), q.foam); rig.ccsSwimD = sd; if (rig.ccsA && sd) rig.ccsA.sw = Math.max(rig.ccsA.sw, Math.min(1, rig.ccsA.sw + dt * 6)); rig.ccsJy = jy; rig.ccsJv = jv; rig.root.position.set(q.x, y + jy, zz); rig.yaw = yaw; Qi(rig, dt, sp, yaw); rig.root.rotation.set(-pit, yaw, sd ? .05 * Math.sin(A.clock * 5 + q.ph) : 0);
  }
  function swCam(A, dt) {
    const v = swCam.v ??= { c: new H(), l: new H() }, q = A.me, C = A.cam, zz = swZ(q.i); let k = 1 - Math.exp(-dt * 4.5); A.ds = (A.ds ?? 1) + (q.dir - (A.ds ?? 1)) * (1 - Math.exp(-dt * 2.8)); const d = A.ds, side = 1 - Math.abs(d), wy = SW.y;
    if (A.phase === "intro") { const u = arEase(A.pt / 4.8); v.c.set(17 - 20 * u, 7.6 - 4.6 * u, 10.5 - 5.5 * u); v.l.set(-4 - 11 * u, .4 + .3 * u, -1 * (1 - u) + zz * u); k = 1; }
    else if (q.st === "block") { v.c.set(q.x + 3.6, 1.35, zz + 2.7); v.l.set(q.x - .1, .85, zz - .5); k = 1 - Math.exp(-dt * 3); if (A.phase === "ready" && A.pt > 1.2) { v.c.set(q.x - 3.9, 2.3, zz + 1.7); v.l.set(q.x + 3, .2, zz); } if (A.phase === "run") { v.c.set(q.x - 3.9, 2.3, zz + 1.7); v.l.set(q.x + 3, .2, zz); } }
    else if (A.front) { v.c.set(q.x + d * 3.3, wy + .85, zz + 1.75 + side); v.l.set(q.x - d * .6, wy + .30, zz - .25); }
    else { v.c.set(q.x - d * 3.9, wy + 2.15 + side * .5, zz + 1.35 + side * 2.6); v.l.set(q.x + d * 2.3, wy + .05, zz - .15); }
    if (A.cut) { k = 1; A.cut = !1; } A.look ??= v.l.clone(); C.position.lerp(v.c, k); A.look.lerp(v.l, k); C.position.y = Math.max(C.position.y, wy + .45); C.lookAt(A.look); const f = A.phase === "intro" ? 56 : 52 + arClamp((q.v - 2) * 5, 0, 7); if (Math.abs(C.fov - f) > .05) { C.fov += (f - C.fov) * Math.min(1, dt * 4); C.updateProjectionMatrix(); } C.updateMatrixWorld();
  }
  function swEnd(A) {
    const me = A.me, C = A.C, rest = swRank(A).filter((q) => q.st !== "fin"); for (const q of rest) { const l = A.total - swProg(q); q.done = A.tm + l / q.vb; } const all = [...(A.order ?? []), ...rest.sort((a, b) => a.done - b.done)], place = all.indexOf(me) + 1, rk = place, extra = arAward("sw", A.c, rk, me.done, 0);
    A.h.beat.hidden = !0; arAsk(A, null); arBigArt(A.S, rk <= 3 ? ["🥇 แชมป์!", "🥈 รองแชมป์", "🥉 ที่ 3"][rk - 1] : "ผลการแข่งขัน", me.name + " · " + arTime(me.done) + " วิ", "#0b4a8f", "#0b9b9b", all.map((q) => [q.name, "ลู่ " + (q.i + 1), arTime(q.done), q.me]));
    A.stand = [(W, xs, hs, i, win) => { if (!win) return; all.slice(0, 3).forEach((q, k) => { if (q.me) return; const p = W(xs[k], hs[k] + .025, .02); q.st = "pod"; q.rig.ccsSwimD = 0; q.rig.ccsA && (q.rig.ccsA.sw = 0); q.rig.root.position.copy(p); q.rig.root.rotation.set(0, A.podAt[3], 0); q.rig.yaw = A.podAt[3]; Io(q.rig, k ? "sit" : "wave"); q.pod = 1; }); }];
    arPodium(A, rk); me.st = "pod"; me.rig.ccsSwimD = 0; if (me.rig.ccsA) me.rig.ccsA.sw = 0; A.podDogs = all.filter((q) => q.pod); swJ(A);
    const tb = '<table class="arTab"><tr><th>อันดับ</th><th>ชื่อ</th><th>ลู่</th><th>เวลา</th></tr>' + all.map((q, i) => '<tr class="' + (q.me ? "me" : "") + '"><td>' + (["🥇", "🥈", "🥉"][i] ?? i + 1) + "</td><td>" + q.name + "</td><td>" + (q.i + 1) + "</td><td>" + arTime(q.done) + "</td></tr>").join("") + "</table>", tot = me.hits + me.miss;
    ccsArcFinish(A, rk <= 3 ? ["🥇 แชมป์รุ่น", "🥈 รองแชมป์รุ่น", "🥉 อันดับ 3 รุ่น"][rk - 1] + AR_CLASS[A.c][0] : "เข้าเส้นชัยอันดับ " + place, ["ตรงจังหวะ <em>" + (tot ? Math.round(me.hits / tot * 100) : 0) + "%</em> · คอมโบสูงสุด ×" + me.best, tb, ...extra], ["แข่งอีกรอบ", () => arenaSwim(A.c)]); arEndExtra(A);
  }

  // ---------- 🏟️ ศูนย์ประกวด (เปิดจากซุ้มลงทะเบียนของพี่ต้น) ----------
  function arenaHub(ev) {
    const near = ringNear(), md = (m) => m.some(Boolean) ? ["🥇", "🥈", "🥉"].map((e, i) => m[i] ? e + m[i] : "").filter(Boolean).join(" ") : "ยังไม่มีเหรียญ", c = chowClub();
    const card = (k, img, name, desc, info) => '<section class="arEv"><img src="ui/' + img + '.webp" alt=""><div class="arEvT"><b>' + name + "</b><small>" + desc + "</small></div>" + AR_CLASS.map(([n, en, col], i) => { const r = arRec(k, i), ok = arOpen(k, i); return '<div class="arCl' + (ok ? "" : " off") + '" style="--c:' + col + '"><i>' + (ok ? i + 1 : "🔒") + "</i><div><b>" + n + " <small>" + en + "</small></b><small>" + (ok ? info(i) + " · " + (r.t ? "สถิติ " + arTime(r.t) + " วิ · " : "") + md(r.m) : "ต้องได้เหรียญในรุ่นก่อนหน้า") + '</small></div><span>🥇 ' + AR_PRIZE[i][0] + '💰</span><button data-ar="' + k + ":" + i + '"' + (ok && near ? "" : " disabled") + ">แข่ง</button></div>"; }).join("") + "</section>";
    Gi("🏟️ ศูนย์ประกวดสุนัข", '<div class="arHubW">' + (near ? "" : '<p class="note">เดินไปที่ซุ้มลงทะเบียนของพี่ต้นก่อนลงแข่ง (เปิด 08:00–19:00)</p>') + '<div class="arEvs">' +
      card("ag", "arena_ag", "🏆 วิ่งผ่านอุปสรรค", "กระโดด มุดอุโมงค์ ซิกแซก ขึ้นสะพาน เก็บคะแนนเต็ม 100 แข่งเวลากับอีก 7 ตัว", (i) => AR_COURSE[i].length + " ด่าน") + card("sw", "arena_sw", "🏊 แข่งว่ายน้ำ", "กระโดดน้ำ ว่ายตรงจังหวะ กลับตัวที่ขอบสระ แข่งกับอีก 5 ตัว", (i) => AR_SW[i].laps * 30 + " เมตร") +
      '</div>' + arTrophyHtml() + '<section class="arEv arShow"><div class="arEvT"><b>👑 Best in Show</b><small>เดินโชว์ตัวบนเวที 8 ท่า ต่อหน้ากรรมการ · แชมป์ ' + c.cups + " ครั้ง · สถิติ " + (c.best || 0) + '/100</small></div><button data-ar="show">ดูรายละเอียด</button></section><p class="note">เงินรางวัลจ่ายรายการละครั้งต่อวัน (นับอันดับที่ดีที่สุด) · ได้เหรียญทองครั้งแรกของแต่ละรุ่นมีโบนัสพิเศษ · ฝึกที่สนามของพี่ต้นช่วยได้จริง: กระโดด ความเร็ว ทรงตัว ความอึด</p></div>');
    Ea.querySelectorAll("[data-ar]").forEach((b) => b.onclick = () => { const v = b.dataset.ar; if (v === "show") return chowShow(); if (!ringNear()) return De("เดินไปที่ซุ้มพี่ต้นก่อนนะ", 1800); if ((z.energy ?? 100) < 8) { ke("nope"); return De("😴 น้องเหนื่อยแล้ว กินข้าวหรือพักก่อนแข่งนะ", 2200); } z.energy = Math.max(0, (z.energy ?? 100) - 4); const [k, i] = v.split(":"); (k === "ag" ? arenaAgility : arenaSwim)(+i); }); arTrophyBind(() => arenaHub(ev)); void ev;
  }
