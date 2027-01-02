  // ===== v350: วิวรอบเมืองใหม่ — ภูเขาเขียวเป็นร่องสัน (โมเดลจริง) + เมฆก้อนแบบอ่าวคลื่นใหญ่ =====
  //   ของเดิมวาดทิวเขาเป็นลายบนโดมฟ้า 5 ชั้น จึงแบนและเป็นริ้วเบลอ · ของใหม่อบเฉพาะ "รูปทรง" ไว้ แล้วคิดแสงสดตามเวลา
  //   ภูเขา: สีผิว + ทิศผิว → แดด/จันทร์/ฝน/หมอก · เมฆ: แสง 3 ช่อง (เช้า เที่ยง เย็น) + ความหนา → ผสมตามตำแหน่งดวงอาทิตย์
  var ccsHor = { on: 0, ready: !1, veil: 0, sea: { uCl: { value: null }, uCs: { value: null }, uFo: { value: null }, uV350: { value: 0 } } };
  const CCS_HOR_COMMON = `
    precision highp float;
    uniform vec3 top,bottom,sunDir,sunCol; uniform float storm,rain,daylight,clarity,clock,fadeIn;
    float linK(vec3 sun){float clearDay=smoothstep(.04,.34,sun.y)*daylight*(1.-storm)*(1.-rain);
      return max(clearDay*.92,(1.-smoothstep(.02,.30,sun.y))*smoothstep(-.12,.0,sun.y)*(1.-storm)*.85);}
    float duskOf(vec3 sun){return (1.-smoothstep(.02,.30,sun.y))*smoothstep(-.14,.0,sun.y)*(1.-storm)*(1.-.6*rain);}
    // สีขอบฟ้าให้ตรงกับโดมท้องฟ้า
    vec3 horizonCol(vec3 sun,vec2 dir,float el){
      el=max(el,0.);
      float clearDay=smoothstep(.04,.34,sun.y)*daylight*(1.-storm)*(1.-rain);
      vec3 c=mix(mix(bottom,top,pow(el,.58)),vec3(.50,.70,.90),.90*clearDay);
      float toSun=.35+.65*pow(max(dot(normalize(dir+1e-4),normalize(sun.xz+1e-4)),0.),2.);
      c=mix(c,vec3(1.,.42,.14)*mix(.55,1.,toSun),duskOf(sun)*.72*toSun);
      vec3 g=mix(vec3(.045,.05,.065),vec3(.5,.53,.58),daylight)*(1.-.22*rain)*.88;
      return mix(c,mix(g,bottom,exp(-el*7.)),clamp(storm*1.1+rain,0.,1.));   // ฝน/พายุ: กลืนกับหมอกบนพื้นเมือง
    }
    // แสงฟ้าโดยรอบ: กลางวันฟ้าใสเป็นสีฟ้า เวลาอื่นใช้สีท้องฟ้าตอนนั้นจริง ๆ
    vec3 skyAmb(vec3 sun,vec3 dayC,vec3 nightC){
      float clearDay=smoothstep(.04,.34,sun.y)*daylight*(1.-storm)*(1.-rain);
      return max(mix(pow(max(mix(top,bottom,.45),vec3(0.)),vec3(.68))*.92,dayC,clearDay),nightC);
    }
    vec3 horOut(vec3 c,vec3 sun){
      #ifdef TONE_MAPPING
      c=mix(toneMapping(c),clamp(c*toneMappingExposure,0.,1.),linK(sun));
      #endif
      return c;
    }`;
  function ccsTownHorizon(scene, sky) {
    const img = (n) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error("sky/" + n)); i.src = "sky/" + n + ".webp"; });
    const U = { fadeIn: { value: 0 } };
    for (const k of ["top", "bottom", "sunDir", "sunCol", "storm", "rain", "daylight", "clarity", "clock"]) U[k] = sky[k];
    ccsHor.U = U;
    return Promise.all([img("cloud-light"), img("cloud-shape"), img("hill"), img("hill-n"), new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error("surf/bay-water")); i.src = "surf/bay-water.webp"; }),
      fetch("surf/bay-hill.bin").then((r) => { if (!r.ok) throw new Error("surf/bay-hill.bin"); return r.arrayBuffer(); }).then((b) => new Uint16Array(b))])
      .then(([cl, cs, hc, hn, fo, hts]) => {
        const lite = /Android|iPhone|iPad|Mobi/i.test(navigator.userAgent) || innerWidth < 900;   // มือถือ: ย่อครึ่งหนึ่ง ใช้หน่วยความจำการ์ดจอลดลง 4 เท่า
        const half = (s) => { const c = document.createElement("canvas"); c.width = s.width / 2; c.height = s.height / 2; c.getContext("2d").drawImage(s, 0, 0, c.width, c.height); return c; };
        const tex = (s, mip) => { const t = new ut(lite ? half(s) : s); t.colorSpace = ""; t.wrapS = 1e3; t.wrapT = 1001; t.generateMipmaps = mip; t.minFilter = mip ? 1008 : 1006; t.anisotropy = mip ? 8 : 1; t.needsUpdate = !0; return t; };
        const uL = { value: tex(cl, !1) }, uA = { value: tex(cs, !1) };
        // ทะเล: เงาสะท้อนเมฆชุดเดียวกับบนฟ้า + ลายฟองคลื่น
        const ft = tex(fo, !0); ft.wrapT = 1e3;
        ccsHor.sea.uCl.value = uL.value; ccsHor.sea.uCs.value = uA.value; ccsHor.sea.uFo.value = ft; ccsHor.sea.uV350.value = 1;
        {   // แผนที่เมฆย่อ อ่านด้วย CPU ว่าตอนนี้เมฆบังดวงอาทิตย์/ดวงจันทร์หรือไม่
          const c = document.createElement("canvas"); c.width = 256; c.height = 64; const g = c.getContext("2d", { willReadFrequently: !0 });
          g.drawImage(cs, 0, 0, 256, 64); const px = g.getImageData(0, 0, 256, 64).data;
          ccsHor.cover = (d) => {
            if (d.y < .01) return 0;
            const u = Math.atan2(d.z, d.x) / (Math.PI * 2) + .5 + sky.clock.value * .00022 + .30, v = Math.pow(Math.min(1, Math.asin(d.y) * 180 / Math.PI / 75), .8);
            return px[(Math.min(63, (1 - v) * 64 | 0) * 256 + ((u % 1 + 1) % 1 * 256 | 0)) * 4] / 255;
          };
        }
        // ---------- เมฆ (อยู่กับกล้องเหมือนโดมฟ้า · วาดหลังดาว/จันทร์ ก่อนภูเขา) ----------
        const cm = new R(new we(390, 48, 20, 0, Math.PI * 2, 0, Math.PI * .5), new Qt({
          side: Wn, transparent: !0, depthWrite: !1, fog: !1,
          uniforms: { ...U, uMoon: ccsMoonU.dir, uMoonK: ccsMoonU.k, uL, uA, cloudCover: sky.cloudCover },
          vertexShader: `varying vec3 vD;void main(){vD=position;gl_Position=projectionMatrix*viewMatrix*vec4(position+cameraPosition,1.);gl_Position.z=gl_Position.w*.99999;}`,
          fragmentShader: CCS_HOR_COMMON + `
            uniform sampler2D uL,uA;uniform float cloudCover,uMoonK;uniform vec3 uMoon;varying vec3 vD;
            void main(){
              vec3 d=normalize(vD),sun=normalize(sunDir);if(d.y<.004)discard;
              float drift=clock*.00022, az=atan(d.z,d.x)/6.2831853+.5;
              vec2 uv=vec2(az+drift+.30,pow(clamp(degrees(asin(d.y))/75.,0.,1.),.8));
              vec4 s=texture2D(uA,uv);float a=s.r*fadeIn;if(a<.004)discard;
              vec3 l=texture2D(uL,uv).rgb;l=l*l*2.6;
              // ดวงอาทิตย์เทียบกับภาพเมฆที่ค่อย ๆ เคลื่อน
              float rel=atan(sun.z,sun.x)+(drift+.30)*6.2831853+1.5708;float wA=.5+.5*cos(rel);
              float L=mix(mix(l.b,l.r,wA),l.g,smoothstep(.12,.62,sun.y));
              float up=smoothstep(-.09,.10,sun.y)*(1.-.86*storm)*(1.-.5*rain), day=smoothstep(.06,.75,daylight), dusk=duskOf(sun);
              vec3 sc=pow(max(sunCol,vec3(0.)),vec3(.68)); sc=mix(sc,vec3(1.25,.62,.34),dusk*.75);
              vec3 amb=skyAmb(sun,vec3(.58,.68,.86),vec3(.050,.062,.105));
              vec3 x=L*.62*sc*up*1.05+s.g*amb;
              x+=(l.g*.5+.12)*vec3(.060,.074,.115)*(1.-day)*(.45+1.2*uMoonK);   // แสงจันทร์บาง ๆ ตามข้างขึ้นข้างแรม
              float mg=max(dot(d,uMoon),0.);x+=vec3(.62,.72,.95)*uMoonK*(1.-storm)*(pow(mg,40.)*.34+pow(mg,420.)*.62)*(1.25-.85*s.r);   // ขอบเมฆเรืองรอบดวงจันทร์
              float sg=max(dot(d,sun),0.);x+=sc*up*(pow(sg,60.)*.30+pow(sg,600.)*.75)*(1.2-.95*s.r);   // เมฆบางหน้าดวงอาทิตย์สว่างทะลุ
              x=mix(x,.7+.3*(1.-exp(-(x-.7)/.3)),step(.7,x));
              vec3 col=pow(max(x,vec3(0.)),vec3(1.47));
              col=mix(col,vec3(dot(col,vec3(.33)))*vec3(.60,.63,.68),clamp(.9*storm+.35*rain,0.,1.));
              col=mix(col,horizonCol(sun,d.xz,d.y),s.b*.72);
              gl_FragColor=vec4(horOut(col,sun),a*(1.-.55*storm));
              #include <colorspace_fragment>
            }`,
        }));
        cm.renderOrder = -1500; cm.frustumCulled = !1; cm.name = "Town clouds v350"; cm.userData.noOcc = cm.userData.noCull = !0; scene.add(cm);
        // ---------- ภูเขา: โมเดลจริงหลังเมือง โอบซ้ายขวาแล้วลาดลงหาทะเล ----------
        const gx = 480, gy = 110, LX = 2400, LZ = 437.5;
        const uH = { value: tex(hc, !0) }, uN = { value: tex(hn, !0) };
        const range = (step, o) => {
          const cols = gx / step, P = [], V = [], ix = [];
          for (let j = 0; j < gy; j += step) for (let i = 0; i <= cols; i++) {
            const k = i * step, u = k / gx, X = (.5 - u) * LX * o.sx, h = hts[j * gx + (k + o.off) % gx] / 50, d = j / (gy - 1) * LZ;
            const ax = Math.abs(X) / (LX * o.sx * .5), tp = 1 - Math.pow(Math.max(0, Math.min(1, (ax - .52) / .46)), 1.6);
            let pk = o.lo; for (const [c, w, a] of o.pk) pk += a * Math.exp(-Math.pow(Math.abs(X - c) / w, 1.7));   // ยอดสูงต่ำสลับหุบเขา
            P.push(X, (j ? h * o.sy * pk * tp : -3), o.z - d * o.sz + o.bend * ax * ax * (j ? 1 : .8)); V.push((k + o.off) / gx, 1 - d / LZ);
          }
          const rows = Math.ceil(gy / step), w = cols + 1;
          // เรียงสามเหลี่ยมจากไกลมาใกล้ → วาดทับกันถูกลำดับ แม้อยู่ไกลเกินระยะกล้อง 700 ม.
          for (let j = rows - 2; j >= 0; j--) for (let i = 0; i < cols; i++) { const a = j * w + i, b = a + w; ix.push(a, a + 1, b, a + 1, b + 1, b); }
          const g = new qe(); g.setAttribute("position", new Je(new Float32Array(P), 3)); g.setAttribute("uv", new Je(new Float32Array(V), 2)); g.setIndex(ix);
          const m = new R(g, new Qt({
            transparent: !0, depthWrite: !1, fog: !1, side: Ke, uniforms: { ...U, uH, uN, uMoon: ccsMoonU.dir, uMoonK: ccsMoonU.k, uD: sky.cloudDensity, uHz: { value: o.haze }, uTop: { value: o.sy * 300 } },
            vertexShader: `varying vec3 vP;varying vec2 vU;void main(){vP=position;vU=uv;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);gl_Position.z=gl_Position.w*.99998;}`,
            fragmentShader: CCS_HOR_COMMON + `
              uniform sampler2D uH,uN,uD;uniform float uHz,uTop,uMoonK;uniform vec3 uMoon;varying vec3 vP;varying vec2 vU;
              void main(){
                vec3 sun=normalize(sunDir),dv=vP-cameraPosition;float dist=length(dv);
                vec3 al=pow(texture2D(uH,vU).rgb,vec3(2.2))*.455;
                vec2 nn=texture2D(uN,vU).rg*2.-1.;vec3 N=normalize(vec3(-nn.x,sqrt(max(.03,1.-dot(nn,nn))),-nn.y));
                float a=texture2D(uD,vec2(vP.x+vP.z*.4,vP.y*1.2+vP.z*.5)/210.).r,b=texture2D(uD,vec2(vP.x-vP.z*.3,vP.y*1.3+vP.z*.3)/61.).r;
                al*=(.45+1.05*a)*(.60+.80*b);
                al=mix(vec3(dot(al,vec3(.3,.59,.11))),al,mix(.55,.92,smoothstep(.05,.6,daylight)));
                float up=smoothstep(-.06,.12,sun.y)*(1.-.88*storm)*(1.-.55*rain),day=smoothstep(.05,.8,daylight),dusk=duskOf(sun);
                // เลื่อนทิศแดดไปด้านข้างเล็กน้อย ให้ร่องสันมีเงาตอนเที่ยง
                float lam=max(dot(N,normalize(sun+vec3(.85,-.30,-.12))),0.);
                float cl=smoothstep(.40,.62,texture2D(uD,vec2(vP.x-clock*2.4,vP.z)/2600.).r);lam*=mix(1.1,.52,cl*day);
                vec3 sc=mix(sunCol,vec3(1.3,.56,.26),dusk*.7);
                vec3 lt=sc*lam*2.6*up*max(daylight,dusk*.75)+skyAmb(sun,vec3(.27,.37,.52),vec3(.055,.075,.130))*mix(.62,1.,smoothstep(.04,.34,sun.y))*(.55+.45*N.y)+vec3(.09,.12,.07)*day;
                lt+=vec3(.34,.30,.40)*dusk*.35;
                vec3 moon=normalize(mix(vec3(-.45,.55,.62),uMoon+vec3(.25,.1,.2),smoothstep(.02,.25,uMoonK)));lt+=vec3(.30,.40,.62)*max(dot(N,moon),0.)*(1.-day)*(.42+1.25*uMoonK)*(1.-storm);
                vec3 col=al*lt;col=pow(col,vec3(1.22))*1.12;
                vec3 hz=horizonCol(sun,dv.xz,dv.y/dist);hz=mix(hz,vec3(.30,.48,.72),.55*day*(1.-dusk)*(1.-storm)*(1.-rain));hz*=1.-.30*dusk;
                float dens=mix(1./800.,1./3600.,clarity)*(1.+storm*2.4+rain*1.6)*uHz;
                float air=1.-exp(-dist*dens),mist=exp(-max(vP.y,0.)/(uTop*.075))*mix(.72,.46,clarity);mist=max(mist,exp(-max(vP.y-1.,0.)/5.)*.96);
                col=mix(col,hz,clamp(1.-(1.-air)*(1.-mist),0.,.97));
                float bk=pow(max(dot(normalize(dv),sun),0.),5.)*up;col+=sunCol*bk*.10*(1.-storm);
                gl_FragColor=vec4(horOut(col,sun),fadeIn);
                #include <colorspace_fragment>
              }`,
          }));
          m.renderOrder = o.order; m.frustumCulled = !1; m.name = "Town mountains v350"; m.userData.noOcc = m.userData.noCull = !0; scene.add(m); return m;
        };
        ccsHor.far = range(2, { sx: 1.7, sy: 1.15, sz: 1.2, z: -950, bend: 380, off: 210, haze: 1.0, order: -1010, lo: .30, pk: [[-1150, 260, .75], [-520, 230, .95], [60, 210, .70], [640, 260, 1.05], [1300, 260, .70]] });
        ccsHor.near = range(1, { sx: 1.0, sy: .74, sz: .95, z: -345, bend: 190, off: 60, haze: .62, order: -1000, lo: .24, pk: [[-800, 190, .80], [-300, 200, 1.12], [230, 150, .62], [640, 210, 1.05], [1010, 140, .5]] });
        ccsHor.clouds = cm; ccsHor.ready = !0;
        // ดาวกับดวงจันทร์วาดก่อนเมฆและภูเขา จะได้ไม่ทะลุ
        Gh.renderOrder = -2000; sl.renderOrder = -1991; u0.renderOrder = -1990;
        if (ccsCloudModels) ccsCloudModels.mesh.visible = !1;
      }).catch((e) => console.error("Town horizon", e));
  }
  function ccsTownHorizonTick(dt) { if (ccsHor.ready && ccsHor.U.fadeIn.value < 1) ccsHor.U.fadeIn.value = Math.min(1, ccsHor.U.fadeIn.value + dt * 1.5); }

  // ===== v350: แสงแดด/แสงจันทร์ตรงกับดวงที่เห็นบนฟ้า — เงาทอดไปทางตรงข้ามจริง =====
  //   ของเดิมแสงหลักใช้ทิศสมมุติ (เที่ยงตรงหัว ๆ และกลางคืนยังสว่างจากทิศดวงอาทิตย์) เงาจึงไม่ตรงกับดวงอาทิตย์/ดวงจันทร์
  const ccsSk = { a: new H(), m: new H(), hi: new H(.25, 1, .35).normalize(), c: new ae() };
  function ccsSkyLight350(l, lit, moonUp, storm, rain) {
    const S = ccsSk, sun = h0.sunDir.value, st = (a, b, v) => ccsOceanSmooth(a, b, v);
    const day = st(-.09, .07, sun.y), nk = 1 - st(-.22, -.10, sun.y), mk = moonUp * lit * nk;
    // เมฆลอยบังดวงอาทิตย์: แดดหรี่ เงาจาง แล้วค่อยกลับมา
    const cov = ccsHor.cover ? ccsHor.cover(sun.y > -.05 ? sun : Dp) : 0;
    ccsHor.veil += (cov - ccsHor.veil) * .03;
    const veil = ccsHor.veil * (1 - storm);
    if (nk < .5 && sun.y > -.16) {
      sd.set(sun.x, Math.max(.24, sun.y), sun.z).normalize();
      ii.intensity *= day * (1 - .42 * veil);
      ii.shadow.intensity = (.30 + .70 * st(.10, .55, l)) * day * (1 - .45 * veil) * (1 - .55 * storm);
    } else {
      S.m.set(Dp.x, Math.max(.30, Dp.y), Dp.z).normalize();
      sd.copy(S.hi).lerp(S.m, st(.02, .35, moonUp)).normalize();
      ii.color.setHex(0xa9c2ff);
      ii.intensity = nk * (.07 + .62 * mk * (1 - .45 * veil)) * (1 - .7 * storm) * (1 - .4 * rain);
      ii.shadow.intensity = (.12 + .72 * st(.02, .5, mk)) * nk * (1 - .6 * storm);
      ME.intensity *= .22;                       // แสงจันทร์หลักย้ายมาที่ดวงที่มีเงาแล้ว เหลือไว้เป็นแสงเติม
      x0.intensity += nk * .14 + .26 * mk;   // กลางคืนยังเห็นน้องชัดแม้ย้อนแสง
    }
  }

  // ===== v350: ละอองคลื่นแตกริมหาด — พ่นขึ้นจากสันคลื่นตอนม้วนและตอนกระแทก แล้วปลิวไปตามลมจริง =====
  var ccsSprayAcc = 0;
  function ccsShoreSprayTick(dt) {
    if (Se || !j.started || typeof ccsWEmit != "function") return;
    const cam = Lt.position;
    if (cam.z < Rt - 40 || cam.z > Rt + 70) return;
    const sea = rM[0]?.uSea.value ?? 1, wind = ccsWindNow(), storm = h0.storm.value, lightF = .10 + .90 * h0.daylight.value, sm = ccsOceanSmooth;
    const blow = sm(.55, 1.6, ccsWindSea) + .6 * storm;                       // ลมแรง → ฝอยปลิวจากสันคลื่นมากขึ้น
    ccsSprayAcc = Math.min(160, ccsSprayAcc + dt * 2400 * ccsWLvl());
    const n = ccsSprayAcc | 0; ccsSprayAcc -= n;
    for (let i = 0; i < n; i++) {
      const x = cam.x + (Math.random() + Math.random() - 1) * 40, { u, k } = ccsReach(x, ccsSwPh);
      if (u < .60 || u > .95) continue;
      const next = ccsSwellBank.values[((k + 1) % 64 + 64) % 64], power = ccsRollPower(x, u, k, next, sea);
      const curl = sm(.62, .76, u) * (1 - sm(.80, .88, u)), hit = sm(.77, .84, u) * (1 - sm(.88, .945, u));
      if (Math.random() > (curl * .30 + hit) * Math.min(1.5, power) * .85) continue;
      const fold = sm(.58, .79, u) * (1 - sm(.84, .955, u));
      const crest = Rt + .85 + ccsEbb.ls.value - 9 * ccsEbb.tb.value + 15 * (1 - u), z = crest - Math.min(power, 1.55) * (.30 + .85 * fold) + (Math.random() - .5) * .5;
      const y = ccsSeaH(x, crest), r = Math.random(), P = Math.min(1.7, power);
      if (r < .52) {          // หยดน้ำกระเซ็นจากปลายคลื่น พุ่งไปข้างหน้าแล้วตกลงน้ำ/ทราย
        const size = .006 + Math.random() ** 3 * .022, wk = .04 + .10 * Math.random();
        ccsWDrop(x, y + .04 + Math.random() * .12, z, (Math.random() - .5) * 1.5 + wind.x * wk, (.7 + Math.random() * 2.3) * P * (.45 + .75 * hit), -(1 + Math.random() * 2.2) * P * .8 + wind.z * wk,
          size, Math.max(Ph + .03, Lc(z - 1.2) + .03), 1, Math.random() * .06, .75 * lightF, .03, .010);
      } else if (r < .84) {   // ก้อนน้ำขาวฟุ้งตรงที่คลื่นกระแทก
        ccsWEmit(1, x, y + .06 + Math.random() * .22 * P, z, (Math.random() - .5) * .7 + wind.x * .10, (.35 + Math.random() * 1.1) * P * (.4 + .8 * hit), -(.5 + Math.random() * .9) * P + wind.z * .10,
          .6 + Math.random() * .7, (.12 + Math.random() * .26) * (.7 + .5 * P), .8, .35, (.20 + .26 * hit) * lightF, 1.2, Math.random() * .08);
      } else if (Math.random() < .35 + .65 * Math.min(1, blow)) {   // ฝอยละเอียด ลอยค้างแล้วปลิวตามลม
        ccsWEmit(1, x, y + .15 + Math.random() * .35 * P, z + .2, wind.x * (.18 + .22 * Math.random()), .25 + Math.random() * .7 * P, wind.z * (.18 + .22 * Math.random()),
          1.1 + Math.random() * 1.5, (.22 + Math.random() * .38) * (.7 + .5 * P), .25, -.004, (.08 + .14 * Math.min(1, blow)) * lightF, 1.6, Math.random() * .2);
      }
    }
  }
