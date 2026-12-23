  // ===== v351: เกาะน้ำตก เกาะประภาคาร และโขดหิน แบบสมจริง =====
  //   ผิวหิน/ดินเป็นภาพถ่ายจริง (ambientCG Rock023, Ground037 — CC0) หุ้มสามแกน + นูนต่ำ
  //   เกาะน้ำตก: เมชละเอียด 290k สามเหลี่ยม มีชั้นหิน ร่องผา · เงาหน้าผาคำนวณไว้ล่วงหน้า 8 ช่วงตามแนวดวงอาทิตย์/ดวงจันทร์
  //   ต้นไม้เป็นพุ่มใบ (การ์ดใบไม้) แทนก้อนกลมเดิม
  var ccsIsles = { p: null, u: null, ready: !1 };
  function isleTex(name, srgb, wrap = 1000, dir = "island/") {
    const im = new Image(), t = new ut(im);
    t.wrapS = t.wrapT = wrap; t.anisotropy = 16; srgb && (t.colorSpace = Ye);
    const p = new Promise((ok) => { im.onload = () => { t.needsUpdate = !0; ok(); }; im.onerror = () => { console.error("isle texture", name); ok(); }; });
    im.src = "/farm/" + dir + name + ".webp";
    return [t, p];
  }
  function isleInit() {
    if (ccsIsles.u) return ccsIsles;
    const [rc, a] = isleTex("rock023_c", 1), [rn, b] = isleTex("rock023_n"), [gc, c] = isleTex("ground037_c", 1), [gn2, d] = isleTex("ground037_n"),
      [sc, e] = isleTex("sand_c-1024", 1, 1000, "tex/"), [sn, f] = isleTex("sand_n-1024", 0, 1000, "tex/"), [lf, g] = isleTex("leaf", 1, 1001);
    ccsIsles.u = { iRc: { value: rc }, iRn: { value: rn }, iGc: { value: gc }, iGn: { value: gn2 }, iSc: { value: sc }, iSn: { value: sn },
      iHaze: { value: new ae(.6, .7, .8) }, iSunT: { value: .5 }, iSunK: { value: 1 }, iWind: { value: 0 }, iSunDir: h0.sunDir, iSunCol: { value: new ae(1, 1, 1) } };
    ccsIsles.leaf = lf;
    ccsIsles.p = Promise.all([a, b, c, d, e, f, g]);
    return ccsIsles;
  }
  const ISLE_GL = `
    uniform sampler2D iRc,iRn,iGc,iGn,iSc,iSn; uniform vec3 iHaze; uniform float iSunT,iSunK;
    varying vec3 iP; varying vec3 iN;
    #ifdef ISLE_VIS
    varying vec4 iV0,iV1; varying vec2 iAG;
    #endif
    float iH(vec3 p){p=fract(p*.1031);p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}
    float iV(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
      return mix(mix(mix(iH(i),iH(i+vec3(1,0,0)),f.x),mix(iH(i+vec3(0,1,0)),iH(i+vec3(1,1,0)),f.x),f.y),mix(mix(iH(i+vec3(0,0,1)),iH(i+vec3(1,0,1)),f.x),mix(iH(i+vec3(0,1,1)),iH(i+vec3(1,1,1)),f.x),f.y),f.z);}
    // หุ้มสามแกน: สี + นูนต่ำ + ความสูง
    void iTri(sampler2D tc,sampler2D tn,vec3 p,vec3 n,float s,float k,out vec3 c,out vec3 nn,out float h){
      vec3 w=pow(abs(n),vec3(5.));w/=w.x+w.y+w.z;
      vec2 ux=p.zy*s,uy=p.xz*s+.37,uz=p.xy*s+.71;
      vec3 tx=texture2D(tn,ux).rgb,ty=texture2D(tn,uy).rgb,tz=texture2D(tn,uz).rgb;
      c=texture2D(tc,ux).rgb*w.x+texture2D(tc,uy).rgb*w.y+texture2D(tc,uz).rgb*w.z;
      h=tx.b*w.x+ty.b*w.y+tz.b*w.z;
      vec3 a=vec3((tx.xy*2.-1.)*k+n.zy,n.x),b=vec3((ty.xy*2.-1.)*vec2(k,-k)+n.xz,n.y),d=vec3((tz.xy*2.-1.)*k+n.xy,n.z);
      nn=normalize(a.zyx*w.x+b.xzy*w.y+d*w.z);
    }
    float isleSun(){
      #ifdef ISLE_VIS
      float t=clamp(iSunT*8.-.5,0.,7.);
      vec4 a=clamp(1.-abs(vec4(0,1,2,3)-t),0.,1.),b=clamp(1.-abs(vec4(4,5,6,7)-t),0.,1.);
      return smoothstep(.04,.96,dot(iV0,a)+dot(iV1,b));
      #else
      return 1.;
      #endif
    }
    void isleDir(const in DirectionalLight l,out IncidentLight d){getDirectionalLightInfo(l,d);d.color*=isleSun();}
  `;
  // kind: "big" เกาะน้ำตก · "rock" โขดหิน/ก้อนหิน · "shore" พื้นเกาะประภาคาร
  function isleMat(kind, opt = {}) {
    const U = isleInit().u, m = new X({ roughness: .95, metalness: 0, ...opt }), big = kind === "big", shore = kind === "shore";
    m.fog = !big;
    const defs = (big || shore ? "#define ISLE_VIS\n" : "") + "#define ISLE_" + kind.toUpperCase() + "\n";
    m.onBeforeCompile = (sh) => {
      Object.assign(sh.uniforms, U);
      sh.vertexShader = defs + `varying vec3 iP;varying vec3 iN;
        #ifdef ISLE_VIS
        attribute vec4 v0,v1;attribute vec2 ag;varying vec4 iV0,iV1;varying vec2 iAG;
        #endif
        ` + sh.vertexShader.replace("#include <begin_vertex>", `#include <begin_vertex>
          {vec4 q=vec4(position,1.);vec3 qn=normal;
          #ifdef USE_INSTANCING
          q=instanceMatrix*q;qn=mat3(instanceMatrix)*qn;
          #endif
          iP=(modelMatrix*q).xyz;iN=normalize(mat3(modelMatrix)*qn);}
          #ifdef ISLE_VIS
          iV0=v0;iV1=v1;iAG=ag;
          #endif`);
      const chunk = Ft.lights_fragment_begin.replace("getDirectionalLightInfo( directionalLight, directLight );", "isleDir( directionalLight, directLight );");
      sh.fragmentShader = defs + sh.fragmentShader.replace("#include <lights_pars_begin>", "#include <lights_pars_begin>\n" + ISLE_GL + "vec3 isleNn;float isleRg,isleAo;")
        .replace("#include <lights_fragment_begin>", chunk)
        .replace("#include <color_fragment>", `#include <color_fragment>
          vec3 gN=normalize(iN),P=iP;float eye=length(vViewPosition);
          float wp=iV(P*.11),wq=iV(P*vec3(.33,.12,.33)+9.);
          vec3 Q=P+vec3(wp,wq,wp)*1.3;
          #ifdef ISLE_BIG
          const float S=.105;
          #else
          const float S=.235;
          #endif
          vec3 rc,rn,mc,mn,dc,dn2;float rh,mh,dh;
          iTri(iRc,iRn,Q,gN,S,1.35,rc,rn,rh);
          iTri(iRc,iRn,Q*vec3(1.,1.,1.)+13.,gN,S*.27,.95,mc,mn,mh);
          float near=1.-smoothstep(8.,46.,eye);
          if(near>.01){iTri(iRc,iRn,Q+5.,gN,S*4.3,.9,dc,dn2,dh);rc*=mix(1.,.45+1.5*dot(dc,vec3(.33)),near*.75);rn=normalize(rn+(dn2-gN)*near*.8);rh=mix(rh,rh*.7+dh*.3,near);}
          rc*=.42+1.55*dot(mc,vec3(.33));rn=normalize(rn+(mn-gN)*.85);
          // ชั้นหินสีต่างกันเล็กน้อย + คราบสนิม/ดำไหลลงจากขอบผา
          float ly=P.y*.42+wp*3.2+iV(vec3(P.x*.05,0.,P.z*.05))*4.,lid=floor(ly),tone=mix(iH(vec3(lid,3.,7.)),iH(vec3(lid+1.,3.,7.)),smoothstep(.75,1.,fract(ly)));
          float vert=1.-smoothstep(.35,.8,abs(gN.y));
          float streak=smoothstep(.52,.86,iV(vec3(P.x*.9,P.y*.05,P.z*.9)+wq))*vert;
          float rust=smoothstep(.50,.80,iV(vec3(P.x*.35,P.y*.09,P.z*.35)+31.));
          #ifdef ISLE_BIG
          vec3 tint=mix(vec3(1.62,1.34,1.00),vec3(1.36,1.21,1.02),tone);tint=mix(tint,vec3(1.70,1.20,.72),rust*.55);
          #else
          vec3 tint=mix(vec3(1.34,1.20,1.02),vec3(1.12,1.07,.98),tone);tint=mix(tint,vec3(1.40,1.10,.78),rust*.35);
          #endif
          vec3 col=rc*tint;col*=1.-.46*streak*(.5+.5*wq);
          col*=mix(.52,1.1,smoothstep(.12,.62,rh));                    // ร่องลึกมืด ขอบนูนสว่าง
          vec3 nn=rn;float rg=.93;
          float moss=0.;
          #ifdef ISLE_VIS
          float veg=iAG.y;
          #else
          float veg=0.;
          #endif
          vec3 gc,gnn;float gh;
          #if defined(ISLE_BIG) || defined(ISLE_SHORE)
          {
            #ifdef ISLE_BIG
            const float GS=.16;
            #else
            const float GS=.36;
            #endif
            iTri(iGc,iGn,P,gN,GS,1.1,gc,gnn,gh);vec3 g2,gn3;float h2;iTri(iGc,iGn,P*vec3(1.,1.,1.)+7.,gN,GS*.19,.7,g2,gn3,h2);
            gc*=.40+1.7*dot(g2,vec3(.33));gc=mix(gc,vec3(dot(gc,vec3(.36,.52,.12))),.26)*mix(vec3(.62,.72,.50),vec3(.95,.86,.56),iV(P*.13+3.));
            #ifdef ISLE_BIG
            float g=smoothstep(.40,.62,veg*.75+.35*gN.y+.45*(gh-.5)-.4*(rh-.5)-.02)*smoothstep(.30,.62,gN.y);
            col=mix(col,gc,g);nn=normalize(mix(nn,gnn,g));rg=mix(rg,1.,g);
            #else
            vec2 su=P.xz*.42;vec3 sc=texture2D(iSc,su).rgb*(.55+.9*texture2D(iSc,su*.17+.3).r);vec3 s1=texture2D(iSn,su).rgb*2.-1.;
            vec3 snn=normalize(vec3(s1.x*.8+gN.x,gN.y,-s1.y*.8+gN.z));
            float g=smoothstep(.36,.60,veg+.42*(gh-.5)+.30*(iV(P*1.7)-.5));
            float rk=smoothstep(.62,.80,(1.-gN.y)*2.2+.35*(rh-.5))*smoothstep(.2,.7,P.y);
            float peb=smoothstep(.70,.82,iV(P*vec3(9.,1.,9.)))*smoothstep(1.1,.35,P.y)*near;   // กรวด/เศษเปลือกหอยใกล้น้ำ
            sc*=vec3(.90,.85,.77);sc=mix(sc,rc*1.15,peb*.75);
            col=mix(mix(sc,gc*1.05,g),col,rk);nn=normalize(mix(mix(snn,gnn,g),nn,rk));rg=1.;
            #endif
          }
          #else
          { // ตะไคร่และหญ้าคลุมยอดหินบาง ๆ
            iTri(iGc,iGn,P,gN,.5,1.,gc,gnn,gh);
            float g=smoothstep(.62,.86,gN.y+.35*(gh-.5)+.42*(iV(P*.55+2.)-.5))*smoothstep(1.6,2.8,P.y);
            col=mix(col,gc*vec3(.62,.70,.46),g*.9);nn=normalize(mix(nn,gnn,g));
          }
          #endif
          // แนวน้ำขึ้นน้ำลง: เปียกมืด ตะไคร่ เพรียงขาว
          float wn=iV(P*vec3(1.1,.5,1.1)),lv=P.y-.55*wn;
          #ifdef ISLE_LAND
          // หินในทุ่ง: แห้ง เทาสว่าง มีมอสด้านบน โคนเข้มลงใกล้ดิน
          col=mix(col,vec3(dot(col,vec3(.33))),.45)*vec3(2.05,2.02,1.96);col=mix(col,vec3(.12,.19,.04)*(.6+rh),smoothstep(.70,.95,gN.y+.25*(rh-.5))*smoothstep(.52,.72,iV(P*1.9))*.7);col*=mix(.5,1.,smoothstep(0.,.28,P.y));
          #elif defined(ISLE_SHORE)
          float wet=1.-smoothstep(.02,.34,P.y+.16*(wn-.5));col*=mix(1.,.56,wet);rg=mix(rg,.42,wet);
          #else
          float wet=1.-smoothstep(.10,1.05,lv);
          float barn=smoothstep(.62,.80,iV(P*7.3))*smoothstep(.2,.7,lv)*(1.-smoothstep(1.,1.7,lv));
          col=mix(col,vec3(.62,.60,.54),barn*.55*near);
          float alg=(1.-smoothstep(-.05,.62,lv))*smoothstep(.25,.6,wn+.4*(rh-.4));
          col*=mix(vec3(1.),vec3(.36,.36,.33),wet);col=mix(col,vec3(.055,.075,.028),alg*.7);rg=mix(rg,.38,wet);
          #endif
          #ifdef ISLE_BIG
          { // ผาเปียกหลังม่านน้ำตก มีมอสเกาะ
            vec3 fx=abs(P.x-vec3(-110.66,-133.4,-98.3))/vec3(4.6,2.,1.8)+.5*(wq-.5);float fw=(1.-smoothstep(.5,1.1,min(fx.x,min(fx.y,fx.z))))*step(P.z,319.)*step(300.,P.z)*smoothstep(25.,22.,P.y)*vert;
            col=mix(col,col*vec3(.46,.50,.42)+vec3(.012,.030,.006)*smoothstep(.45,.7,rust+wq*.4),fw);rg=mix(rg,.35,fw);
          }
          #endif
          float uw=smoothstep(.15,2.6,-.12-P.y);col=mix(col,vec3(.50,.42,.28),uw*.85);
          diffuseColor.rgb*=col;isleNn=nn;isleRg=rg;
          #ifdef ISLE_VIS
          isleAo=iAG.x*mix(.72,1.,smoothstep(.1,.5,rh));
          #else
          isleAo=(.50+.50*smoothstep(-.75,.35,gN.y))*mix(.62,1.,smoothstep(.1,.5,rh));
          #endif`)
        .replace("#include <roughnessmap_fragment>", "float roughnessFactor=isleRg;")
        .replace("#include <normal_fragment_maps>", "normal=normalize((viewMatrix*vec4(isleNn,0.)).xyz);")
        .replace("#include <lights_fragment_end>", "#include <lights_fragment_end>\nreflectedLight.indirectDiffuse*=isleAo;reflectedLight.indirectSpecular*=isleAo*isleAo;reflectedLight.directDiffuse*=mix(1.,isleAo,.35);")
        .replace("#include <opaque_fragment>", `
          #ifdef ISLE_BIG
          outgoingLight=mix(outgoingLight,iHaze,(1.-exp(-max(0.,length(vViewPosition)-40.)*.00125))*.9);
          #endif
          #include <opaque_fragment>`);
    };
    m.customProgramCacheKey = () => "isle351" + kind;
    return m;
  }
  // ---------- ใบไม้ ----------
  function isleLeafMat(far, sway = 1) {
    const { u, leaf } = isleInit(), m = new X({ map: leaf, roughness: .85, side: Ke, alphaTest: .42, vertexColors: !0 });
    m.fog = !far;
    try { m.alphaToCoverage = !!dn?.getContextAttributes?.()?.antialias; } catch (e) {}
    m.onBeforeCompile = (sh) => {
      Object.assign(sh.uniforms, u);
      sh.vertexShader = "uniform float iWind;varying vec3 lP;\n" + sh.vertexShader.replace("#include <begin_vertex>", `#include <begin_vertex>
        {vec3 o=vec3(0.);
        #ifdef USE_INSTANCING
        o=instanceMatrix[3].xyz;
        #endif
        float ph=dot(o,vec3(1.7,.3,1.1))+position.x*2.1+position.z*1.7,k=${(.045 * sway).toFixed(4)}*(.35+max(0.,position.y));
        transformed+=vec3(sin(iWind*1.7+ph),.35*sin(iWind*2.9+ph*1.7),cos(iWind*1.3+ph*.8))*k;
        vec4 q=vec4(position,1.);
        #ifdef USE_INSTANCING
        q=instanceMatrix*q;
        #endif
        lP=(modelMatrix*q).xyz;}`);
      sh.fragmentShader = "#define CCS_NOWET\nuniform vec3 iHaze,iSunDir,iSunCol;uniform float iSunK;varying vec3 lP;\n" + sh.fragmentShader
        .replace("#include <map_fragment>", `#ifdef USE_MAP
          vec4 sampledDiffuseColor=texture2D(map,vMapUv);
          vec2 ts=vMapUv*1024.;float ml=max(0.,.5*log2(max(dot(dFdx(ts),dFdx(ts)),dot(dFdy(ts),dFdy(ts)))));
          sampledDiffuseColor.a*=1.+ml*.28;{float gl=dot(sampledDiffuseColor.rgb,vec3(.3,.6,.1));sampledDiffuseColor.rgb=mix(sampledDiffuseColor.rgb,vec3(gl)*vec3(1.10,1.02,.66),.34);}diffuseColor*=sampledDiffuseColor;   // ระยะไกลใบไม่บางหาย
          #endif`)
        .replace("#include <normal_fragment_begin>", "vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;")
        .replace("#include <lights_fragment_end>", `#include <lights_fragment_end>
          {vec3 V=normalize(cameraPosition-lP);float b=pow(max(dot(-V,normalize(iSunDir)),0.),3.);reflectedLight.directDiffuse+=diffuseColor.rgb*iSunCol*(.10+.55*b)*iSunK*vColor.g;}`)
        .replace("#include <opaque_fragment>", (far ? "outgoingLight=mix(outgoingLight,iHaze,(1.-exp(-max(0.,length(vViewPosition)-40.)*.00125))*.9);\n" : "") + "#include <opaque_fragment>");
    };
    m.customProgramCacheKey = () => "isleLeaf" + (far ? "F" : "N") + sway;
    return m;
  }
  function isleRnd(s) { let a = s * 7919 + 13; return () => ((a = (a * 1103515245 + 12345) & 0x7fffffff), a / 0x7fffffff); }
  // พุ่มใบ: การ์ดใบไม้หันออกจากแกน พร้อมเงาด้านในพุ่ม · shape: "tree" ทรงพุ่มไม้ใหญ่ · "bush" พุ่มเตี้ย
  function isleCrown(seed, cards, shape) {
    const R0 = isleRnd(seed), pos = [], nor = [], uv = [], col = [], idx = [], tree = shape === "tree";
    const lobes = []; for (let i = 0; i < (tree ? 5 : 4); i++) { const a = R0() * 6.28, d = i ? .34 + .22 * R0() : 0; lobes.push([Math.cos(a) * d, (tree ? .62 : .30) + (R0() - .35) * (tree ? .42 : .26), Math.sin(a) * d, .52 + .22 * R0()]); }
    const q = new At(), n = new H(), x = new H(), y = new H(), c = new H();
    for (let k = 0; k < cards; k++) {
      const L = lobes[k % lobes.length], z = 2 * R0() - 1, a = R0() * 6.2832, s = Math.sqrt(1 - z * z);
      n.set(Math.cos(a) * s, Math.abs(z) * (R0() < .8 ? 1 : -.5), Math.sin(a) * s).normalize();
      const r = L[3] * (.45 + .5 * Math.sqrt(R0()));
      c.set(L[0] + n.x * r, L[1] + n.y * r * .82, L[2] + n.z * r);
      if (c.y < .02) c.y = .02 + R0() * .1;
      q.setFromUnitVectors(new H(0, 0, 1), n); const sp = R0() * 6.28, sz = (.36 + .20 * R0()) * (tree ? 1 : .95);
      x.set(Math.cos(sp), Math.sin(sp), .35 * (R0() - .5)).applyQuaternion(q).multiplyScalar(sz); y.set(-Math.sin(sp), Math.cos(sp), .35 * (R0() - .5)).applyQuaternion(q).multiplyScalar(sz);
      const T = [[0, .5], [.5, .5], [.5, 0]][k % 3], b = pos.length / 3, out = Math.min(1, Math.hypot(c.x, (c.y - .45) * 1.1, c.z) / .95), ao = (.30 + .70 * out ** 1.4) * (.50 + .50 * Math.min(1, c.y / (tree ? .95 : .55)));
      for (const [i, j] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
        pos.push(c.x + x.x * i + y.x * j, c.y + x.y * i + y.y * j, c.z + x.z * i + y.z * j);
        const m = new H(c.x * .9 + x.x * i * .5 + y.x * j * .5, c.y - .25 + x.y * i * .5 + y.y * j * .5, c.z * .9 + x.z * i * .5 + y.z * j * .5).normalize(); nor.push(m.x, m.y, m.z);
        uv.push(T[0] + (i * .5 + .5) * .5, T[1] + (j * .5 + .5) * .5); col.push(ao, ao, ao);
      }
      idx.push(b, b + 1, b + 2, b, b + 2, b + 3);
    }
    const g = new qe(); g.setAttribute("position", new Fe(pos, 3)); g.setAttribute("normal", new Fe(nor, 3)); g.setAttribute("uv", new Fe(uv, 2)); g.setAttribute("color", new Fe(col, 3)); g.setIndex(idx);
    return g;
  }
  function isleTuft() {   // กอหญ้า: การ์ดไขว้ 3 แผ่น
    const pos = [], nor = [], uv = [], col = [], idx = [];
    for (let k = 0; k < 3; k++) {
      const a = k * Math.PI / 3 + .2, c = Math.cos(a) * .5, s = Math.sin(a) * .5, b = pos.length / 3;
      for (const [i, j] of [[-1, 0], [1, 0], [1, 1], [-1, 1]]) { pos.push(c * i, j, s * i); nor.push(0, 1, 0); uv.push((i * .5 + .5) * .49 + .005, .004 + j * .49); const v = j ? 1 : .42; col.push(v, v, v); }
      idx.push(b, b + 1, b + 2, b, b + 2, b + 3);
    }
    const g = new qe(); g.setAttribute("position", new Fe(pos, 3)); g.setAttribute("normal", new Fe(nor, 3)); g.setAttribute("uv", new Fe(uv, 2)); g.setAttribute("color", new Fe(col, 3)); g.setIndex(idx);
    return g;
  }
  // ---------- ก้อนหิน: ตัดเหลี่ยมด้วยระนาบสุ่มแล้วกัดกร่อน (ไม่ใช่ทรงกลมบุบ) ----------
  function isleBoulder(seed, n, { rx = 1, ry = 1, rz = 1, planes = 15, sharp = 13, rough = 1, strata = 0, sea = 0 } = {}) {
    const R0 = isleRnd(seed), pl = [];
    for (let i = 0; i < planes; i++) { const z = 2 * (i + .5) / planes - 1, a = i * 2.39996 + R0() * 1.2, s = Math.sqrt(1 - z * z); pl.push([Math.cos(a) * s, z, Math.sin(a) * s, .74 + .30 * R0()]); }
    const N3 = ccsRockNoise3, sd = seed * 3.17;
    const rad = (x, y, z) => {
      let sum = 0; for (const p of pl) { const d = x * p[0] + y * p[1] + z * p[2]; d > .02 && (sum += Math.pow(d / p[3], sharp)); }
      let r = Math.pow(sum, -1 / sharp);
      const f = (k, o) => N3(x * k + sd + o, y * k - sd, z * k + o);
      const cr = 1 - Math.abs(2 * f(3.1, 5) - 1);
      r *= 1 + rough * (.20 * (f(1.7, 0) - .5) + .12 * (f(4.3, 9) - .5) + .055 * (f(10.5, 2) - .5) + .026 * (f(24, 7) - .5) - .10 * Math.max(0, cr - .86) / .14);
      return r;
    };
    const P = (x, y, z, o) => {
      const l = Math.hypot(x, y, z); x /= l; y /= l; z /= l; const r = rad(x, y, z);
      let X0 = x * r * rx, Y = y * r * ry, Z0 = z * r * rz;
      if (strata) { const w = N3(X0 * .4 + sd, Y * .3, Z0 * .4) * 2.2, v = Y * strata + w, fr = v - Math.floor(v), h = N3(Math.floor(v) * 5.3, sd, 1), k = 1 + .10 * (Math.min(1, fr / .18) * Math.min(1, (1 - fr) / .3) * (.4 + .6 * h) - .45); X0 *= k; Z0 *= k; }
      if (sea) { const k = 1 + sea * (.24 * Math.exp(-(((Y + .9) / 1.1) ** 2)) - .13 * Math.exp(-(((Y - .55) / .5) ** 2))); X0 *= k; Z0 *= k; }
      return o.set(X0, Y, Z0);
    };
    const pos = new Float32Array(6 * n * n * 3), nor = new Float32Array(6 * n * n * 3), idx = [], a = new H(), b = new H(), c = new H(), e = 1.6 / n; let v = 0;
    const face = [[1, 0, 0, 0, 1, 0, 0, 0, 1], [0, 0, 1, 0, 1, 0, -1, 0, 0], [-1, 0, 0, 0, 1, 0, 0, 0, -1], [0, 0, -1, 0, 1, 0, 1, 0, 0], [1, 0, 0, 0, 0, -1, 0, 1, 0], [1, 0, 0, 0, 0, 1, 0, -1, 0]];
    for (const F of face) {
      const base = v;
      for (let j = 0; j < n; j++) for (let i = 0; i < n; i++, v++) {
        const s = Math.tan((i / (n - 1) * 2 - 1) * Math.PI / 4), t = Math.tan((j / (n - 1) * 2 - 1) * Math.PI / 4), D = (s, t, o) => P(F[0] * s + F[3] * t + F[6], F[1] * s + F[4] * t + F[7], F[2] * s + F[5] * t + F[8], o);
        D(s, t, a); a.toArray(pos, v * 3); D(s + e, t, b); D(s, t + e, c); const b2 = D(s - e, t, new H()), c2 = D(s, t - e, new H());
        b.sub(b2).cross(c.sub(c2)).normalize().toArray(nor, v * 3);
        if (i && j) { const q = v, w = v - 1, x = v - n, y = v - n - 1; idx.push(y, x, q, y, q, w); }
      }
    }
    const g = new qe(); g.setAttribute("position", new Je(pos, 3)); g.setAttribute("normal", new Je(nor, 3)); g.setIndex(idx); g.computeBoundingSphere();
    return g;
  }
  // ---------- เกาะน้ำตก ----------
  async function isleBuildFalls(g) {
    const [buf] = await Promise.all([fetch("/farm/island/isle.bin").then((r) => { if (!r.ok) throw Error("isle.bin " + r.status); return r.arrayBuffer(); }), isleInit().p]);
    const old = await fetch("/farm/island/limestone.bin").then((r) => r.arrayBuffer());   // ใช้เฉพาะลำดับสามเหลี่ยมตั้งต้น
    const D = new DataView(buf), nv = D.getInt32(0, !0), n0 = D.getInt32(4, !0), m0 = D.getInt32(8, !0), nT = D.getInt32(12, !0);
    const pos = new Float32Array(nv * 3), nor = new Float32Array(nv * 3), ag = new Uint8Array(nv * 2), v0 = new Uint8Array(nv * 4), v1 = new Uint8Array(nv * 4);
    for (let i = 0, p = 16; i < nv; i++, p += 18) {
      for (let k = 0; k < 3; k++) pos[i * 3 + k] = D.getInt16(p + k * 2, !0) / 180;
      let x = D.getInt8(p + 6) / 127, z = D.getInt8(p + 7) / 127, y = 1 - Math.abs(x) - Math.abs(z); if (y < 0) { const a = (1 - Math.abs(z)) * (x >= 0 ? 1 : -1), b = (1 - Math.abs(x)) * (z >= 0 ? 1 : -1); x = a; z = b; }
      const l = Math.hypot(x, y, z) || 1; nor[i * 3] = x / l; nor[i * 3 + 1] = y / l; nor[i * 3 + 2] = z / l;
      ag[i * 2] = D.getUint8(p + 8); ag[i * 2 + 1] = D.getUint8(p + 9);
      for (let k = 0; k < 4; k++) { v0[i * 4 + k] = D.getUint8(p + 10 + k); v1[i * 4 + k] = D.getUint8(p + 14 + k); }
    }
    // ซอยสามเหลี่ยมลำดับเดียวกับตอนคำนวณ
    const I = new Uint32Array(old, 8 + 12 * n0, m0 * 3), idx = new Uint32Array(m0 * 12), M = new Map(); let nx = n0, q = 0;
    const mid = (a, b) => { const k = a < b ? a * n0 + b : b * n0 + a; let v = M.get(k); v === void 0 && M.set(k, (v = nx++)); return v; };
    for (let i = 0; i < m0; i++) { const a = I[i * 3], b = I[i * 3 + 1], c = I[i * 3 + 2], x = mid(a, b), y = mid(b, c), z = mid(c, a); idx.set([a, x, z, x, b, y, z, y, c, x, y, z], q); q += 12; }
    if (nx !== nv) throw Error("isle topology " + nx + "/" + nv);
    const geo = new qe(); geo.setAttribute("position", new Je(pos, 3)); geo.setAttribute("normal", new Je(nor, 3)); geo.setAttribute("ag", new Je(ag, 2, !0)); geo.setAttribute("v0", new Je(v0, 4, !0)); geo.setAttribute("v1", new Je(v1, 4, !0)); geo.setIndex(new Je(idx, 1)); geo.computeBoundingSphere();
    const rock = new R(geo, isleMat("big")); rock.name = "isle351"; g.add(rock);
    // ป่าบนเกาะ
    const sets = [[], [], [], []], tr = new J(), col = new ae();
    for (let i = 0, p = 16 + nv * 18; i < nT; i++, p += 8) { const s = D.getInt16(p + 6, !0) / 1000; sets[s > 1.35 ? i % 2 : 2 + (i % 2)].push([D.getInt16(p, !0) / 180, D.getInt16(p + 2, !0) / 180, D.getInt16(p + 4, !0) / 180, s]); }
    const leaf = isleLeafMat(!0, 1);
    sets.forEach((L, k) => {
      if (!L.length) return;
      const im = new di(isleCrown(11 + k * 5, k < 2 ? 34 : 18, k < 2 ? "tree" : "bush"), leaf, L.length);
      L.forEach(([x, y, z, s], i) => {
        const a = ccsRockNoise3(i * 1.7, k, 3), b = ccsRockNoise3(i * 2.3, 5, k), c = ccsRockNoise3(x * .06, 1, z * .06);
        tr.position.set(x, y - s * .12, z); tr.rotation.set((a - .5) * .3, a * 40, (b - .5) * .3); tr.scale.set(s * (.9 + .3 * b), s * (.75 + .5 * a), s * (.9 + .3 * a)); tr.updateMatrix(); im.setMatrixAt(i, tr.matrix);
        im.setColorAt(i, col.setRGB(.60 + .50 * c + .22 * (a - .5), .72 + .30 * c + .20 * (a - .5), .52 + .22 * (1 - c)));
      });
      im.computeBoundingSphere(); im.name = "isleTrees"; g.add(im);
    });
    return pos;
  }
  // ---------- น้ำตก ----------
  //   ม่านน้ำไหลแนบหน้าผาจริง 3 ชั้น (ม่านบางด้านหลัง สายหลัก สายน้ำแตกด้านหน้า) เร่งความเร็วตามแรงโน้มถ่วง + ไอน้ำที่แอ่ง
  const ISLE_FALLS = [[-50.66, 1.75, 2.9, 7.4, 1, -10.5], [-73.4, .55, .95, 9, .8, -10], [-38.3, .42, .80, 9, .8, -8]];   // x, ครึ่งกว้างบน, ครึ่งกว้างล่าง, ช่วง z, ความหนาแน่น, z อ้างอิง
  function isleFalls(g, pos, clock, light) {
    const NZ = `float hh(vec2 p){p=fract(p*vec2(.1031,.1137));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
      float nn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hh(i),hh(i+vec2(1,0)),f.x),mix(hh(i+vec2(0,1)),hh(i+1.),f.x),f.y);}`;
    let foot0 = 0;
    ISLE_FALLS.forEach(([x0, w0, w1, zr, dens, zref], q) => {
      const N = 64, B = 60, fr = new Float32Array(B).fill(1e9); let top = 0;
      for (let i = 0; i < pos.length; i += 3) { const dx = Math.abs(pos[i] - x0), y = pos[i + 1], z = pos[i + 2]; if (dx > w1 * .8 || y < -.5 || Math.abs(z - zref) > zr) continue; const b = Math.min(B - 1, Math.max(0, y / .5 | 0)); if (z < fr[b]) fr[b] = z; }
      for (let b = 0; b < B; b++) if (fr[b] < zref + 3.2) top = b * .5 + .5;
      top = Math.min(top, 23.5); const path = []; let z = 1e9, vz = 0;
      for (let i = 0; i <= N; i++) { const y = top * (1 - i / N), b = Math.min(B - 1, y / .5 | 0), f = Math.min(fr[b], fr[Math.max(0, b - 1)]); const lim = f < 1e8 ? f - .16 : z; if (z > 1e8) z = lim + .5; if (z > lim) { vz = Math.min(.05, (z - lim) * .5); z = z + (lim - z) * .7; } else { z -= vz; vz *= .9; } path.push(z); }
      if (!q) foot0 = path[N];
      for (let L = 0; L < 3; L++) {
        const p = [], uv = [], ix = [], K1 = 14, wide = [1.18, .92, 1.0][L];
        for (let i = 0; i <= N; i++) for (let k = 0; k <= K1; k++) {
          const t = i / N, u = k / K1 * 2 - 1, w = (w0 + (w1 - w0) * Math.pow(t, .8)) * wide;
          p.push(x0 + u * w + (q ? .35 * Math.sin(t * 5 + q) * t : 0), top * (1 - t) - .1, path[i] - .13 * L - (1 - u * u) * .22 * (.3 + t)); uv.push(u, t * top);
          if (i && k) { const a = i * (K1 + 1) + k; ix.push(a - K1 - 2, a - K1 - 1, a, a - K1 - 2, a, a - 1); }
        }
        const geo = new qe(); geo.setAttribute("position", new Fe(p, 3)); geo.setAttribute("uv", new Fe(uv, 2)); geo.setIndex(ix); geo.computeBoundingSphere();
        const m = new R(geo, new Qt({ side: Ke, transparent: !0, depthWrite: !1, uniforms: { clock, light, iHaze: ccsIsles.u.iHaze, sd: { value: q * 17.3 + L * 5.1 }, H: { value: top }, wd: { value: w1 }, dn: { value: dens } },
          vertexShader: "varying vec2 v;varying float dst;void main(){v=uv;vec4 e=modelViewMatrix*vec4(position,1.);dst=length(e.xyz);gl_Position=projectionMatrix*e;}",
          fragmentShader: `uniform float clock,light,sd,H,wd,dn;uniform vec3 iHaze;varying vec2 v;varying float dst;${NZ}
            void main(){
              float d=max(v.y,0.),t=d/H,fall=sqrt(d*.42+.02),c=clock*1.18,x=v.x*wd;
              float wob=(nn(vec2(x*.9+sd,fall*2.6-c*2.))-.5)*.35*(.2+t);x+=wob;
              float q1=fall*2.3-c*2.3,q2=fall*4.4-c*4.4,q3=fall*8.-c*8.;
              float n1=nn(vec2(x*1.6+sd,q1)),n2=nn(vec2(x*4.7+sd*2.,q2)),n3=nn(vec2(x*13.+sd,q3*.8)),n4=nn(vec2(x*31.+sd,q3*1.7));
              float fw=smoothstep(.35,.05,fwidth(v.x*wd)*8.);n4=mix(.5,n4,fw);n3=mix(.5,n3,smoothstep(.9,.2,fwidth(v.x*wd)*6.));
              float body=.40*n1+.30*n2+.18*n3+.12*n4;
              float e=1.-abs(v.x)-.34*(nn(vec2(v.x*3.+sd,q2*.9))-.35)-.16*(n3-.5);
              float edge=smoothstep(0.,${["0.55", "0.40", "0.50"][L]},e);
              float th=${["0.53", "0.415", "0.565"][L]};
              float a=smoothstep(th-.12,th+.17,body+.13*edge)*edge*${["0.55", "0.95", "0.90"][L]}*dn;
              a*=smoothstep(0.,.7,d);a=mix(a,max(a,edge*.75),smoothstep(.72,1.,t)*.7);
              float sh=.18+.42*n1+.52*n2+.40*(n3-.5)+.36*(n4-.5);
              vec3 col=mix(vec3(.38,.50,.55),vec3(.98,1.,1.),clamp(sh+${["-.18", ".0", ".22"][L]},0.,1.));
              col=mix(vec3(.42,.60,.62),col,smoothstep(0.,2.2,d))*light*mix(vec3(.42,.58,.92),vec3(1.),smoothstep(.1,.6,light));
              col=mix(col,iHaze,(1.-exp(-max(0.,dst-40.)*.00125))*.8);
              gl_FragColor=vec4(col,a);
              #include <colorspace_fragment>
            }` }));
        m.renderOrder = 4; m.name = "isleFall"; g.add(m);
      }
      // ไอน้ำฟุ้งที่แอ่ง: แผ่นหันหากล้องแนวนอน เนื้อไอน้ำเคลื่อนตัว
      const mw = w1 * (q ? 3.4 : 4.6), mh = q ? 2.4 : 6.2, mist = new R(new Te(1, 1), new Qt({ transparent: !0, depthWrite: !1, uniforms: { clock, light, iHaze: ccsIsles.u.iHaze, c0: { value: new H(x0, -.35, path[N] - 1.1) }, sz: { value: new me(mw, mh) }, sd: { value: q * 9.1 } },
        vertexShader: `uniform vec3 c0;uniform vec2 sz;varying vec2 v;void main(){v=uv;vec4 c=modelMatrix*vec4(c0,1.);vec3 r=normalize(vec3(viewMatrix[0][0],0.,viewMatrix[2][0]));gl_Position=projectionMatrix*viewMatrix*vec4(c.xyz+r*(uv.x-.5)*sz.x+vec3(0.,uv.y*sz.y,0.),1.);}`,
        fragmentShader: `uniform float clock,light,sd;uniform vec3 iHaze;varying vec2 v;${NZ}
          void main(){vec2 p=vec2((v.x-.5)*5.,v.y*3.2);float t=clock;
            float n=.5*nn(p*1.4+vec2(sd+t*.12,-t*.55))+.3*nn(p*3.1+vec2(-t*.2,-t*.9)+7.)+.2*nn(p*6.7+vec2(t*.3,-t*1.5));
            float s=1.-smoothstep(.12,.5,abs(v.x-.5)*(1.+.7*v.y)),h=(1.-smoothstep(.12,1.,v.y+.28*(n-.5)))*smoothstep(0.,.06,v.y);
            gl_FragColor=vec4(mix(vec3(.93,.97,.98)*light*(.8+.3*n),iHaze,.12),s*h*smoothstep(.2,.7,n+.22*(1.-v.y))*.85);
            #include <colorspace_fragment>
          }` }));
      mist.frustumCulled = !1; mist.renderOrder = 7; g.add(mist);
    });
    return foot0;
  }
  // ---------- โขดหินกลางทะเล ----------
  function isleSeaRock(def, g) {
    const mat = isleMat("rock"), S = def.seed * 10 | 0;
    const main = new R(isleBoulder(S, 88, { rx: def.r * 1.02, ry: def.h * 1.02, rz: def.r * .98, planes: 17, sharp: 10, rough: 1.1, strata: .95, sea: 1 }), mat);
    main.castShadow = main.receiveShadow = !0; g.add(main);
    for (const [x, z, s, h, k] of [[3.7, 1.5, 1.35, 1.0, 1], [-3.5, -2.1, 1.7, .8, 2], [-2.3, 3.3, 1.1, .75, 3], [2.6, -3.3, .9, .7, 4], [4.9, -.9, .6, .6, 5]]) {
      const m = new R(isleBoulder(S + k * 7, 30, { rx: s, ry: s * h * 1.25, rz: s * .9, sharp: 9 }), mat); m.position.set(x, -.25, z); m.rotation.set(.2 * Math.sin(k), k * 1.7, .25 * Math.cos(k)); m.castShadow = m.receiveShadow = !0; g.add(m);
    }
    // พุ่มไม้และหญ้าเกาะตามซอกด้านบน
    const p = main.geometry.attributes.position, n = main.geometry.attributes.normal, spots = [], Rn = isleRnd(S + 3);
    for (let i = 0; i < 9000 && spots.length < 95; i++) { const k = Rn() * p.count | 0; if (n.getY(k) > .55 && p.getY(k) > def.h * .42 && !spots.some((q) => Math.hypot(q[0] - p.getX(k), q[2] - p.getZ(k)) < .16)) spots.push([p.getX(k), p.getY(k), p.getZ(k), n.getX(k), n.getY(k), n.getZ(k)]); }
    const tr = new J(), col = new ae(), nb = Math.min(15, spots.length), near = isleLeafMat(!1, .6);
    spots.sort((a, b) => b[1] - a[1]);
    const bush = new di(isleCrown(S + 41, 54, "bush"), near, nb), tuft = new di(isleTuft(), near, spots.length - nb);
    spots.forEach(([x, y, z, a, b, c], i) => {
      tr.position.set(x, y - .05, z); tr.rotation.set(c * .5, i * 2.4, -a * .5);
      if (i < nb) { const s = (i < 4 ? .62 : .34) + .26 * Rn(); tr.scale.set(s, s * .85, s); tr.updateMatrix(); bush.setMatrixAt(i, tr.matrix); bush.setColorAt(i, col.setRGB(.78 + .2 * Rn(), .86 + .14 * Rn(), .70)); }
      else { const s = .26 + .30 * Rn(); tr.scale.set(s, s * (.9 + .5 * Rn()), s); tr.updateMatrix(); tuft.setMatrixAt(i - nb, tr.matrix); tuft.setColorAt(i - nb, col.setRGB(.95, .92, .72)); }
    });
    bush.castShadow = !0; for (const m of [bush, tuft]) { m.receiveShadow = !0; m.computeBoundingSphere(); g.add(m); }
  }
  // ทุกเฟรม: สีหมอกไกล ช่วงเงาตามดวงอาทิตย์/ดวงจันทร์ ลม
  function ccsIslesTick(t) {
    const U = ccsIsles.u; if (!U) return;
    const day = h0.sunDir.value.y > -.12, d = day ? h0.sunDir.value : Dp, s = d.y / .86;
    U.iSunT.value = Math.max(0, Math.min(1, Math.atan2(s, -(d.z - .5 * s)) / Math.PI)); U.iWind.value = t;
    U.iSunK.value = Math.max(0, Math.min(1, ii.intensity / 2.2)) * (1 - .8 * h0.storm.value); U.iSunCol.value.copy(ii.color);
    U.iHaze.value.copy(h0.bottom.value).lerp(h0.top.value, .22).multiplyScalar(.80);
  }
