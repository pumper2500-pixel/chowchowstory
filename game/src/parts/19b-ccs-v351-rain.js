  // ===== v351: ฝนสมจริง =====
  //   เม็ดฝนใสหักเหแสง (ไม่ใช่เส้นขาว) · ถ่ายแผนที่ความสูงจากด้านบน → ฝนไม่ทะลุหลังคา น้ำกระเซ็นบนหลังคา/รถ/พื้น หยดน้ำไหลจากชายคา
  //   ทุกผิวเปียกจริง: พื้นมีวงน้ำ หลังคาน้ำไหลเป็นแผ่น ผนังมีหยดไหลเป็นทาง · ทะเลเป็นวงน้ำและเม็ดกระเด้ง
  var ccsWx = { x: 0, y: 0, z: 0, w: 0 }, ccsWc = { x: .6, y: .68, z: .76 }, ccsHb = { x: 0, y: 0, z: 64, w: 0 };   // วัตถุธรรมดา → ทุกวัสดุใช้ตัวเดียวกัน (three ไม่โคลน)
  var ccsRainMap = { rt: null, cam: null, mat: null, at: 0, px: 1e9, pz: 1e9, on: 0, u: { value: null }, s: { value: null }, seen: new WeakMap() };
  var RAIN_RINGS = `
    float wzH(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
    float wzN(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(wzH(i),wzH(i+vec2(1,0)),f.x),mix(wzH(i+vec2(0,1)),wzH(i+1.),f.x),f.y);}
    // วงน้ำจากเม็ดฝน: xy = ความเอียงผิว, z = จุดกระทบสว่าง
    vec3 wzRing(vec2 p,float t,float amt){
      vec3 o=vec3(0.);
      for(int k=0;k<3;k++){
        float sc=k==0?3.1:k==1?4.7:7.3;vec2 q=p*sc+float(k)*vec2(3.7,8.1),c=floor(q),f=fract(q)-.5;
        float h=wzH(c+float(k)*17.),tt=t*(1.0+.5*h)+h*13.,ph=fract(tt),n=floor(tt);
        if(wzH(c+n*3.1)>amt*.9)continue;
        vec2 d=f-(vec2(wzH(c+n+1.7),wzH(c+n+5.3))-.5)*.46;float r=length(d)+1e-4,R=ph*.42,a=(1.-ph)*(1.-ph)*smoothstep(.5,.34,r);
        float w=(r-R)*sc*.0+(r-R);o.xy+=d/r*cos(w*62.)*exp(-w*w*420.)*a;o.z+=smoothstep(.055,.0,r)*smoothstep(.16,.0,ph);
      }
      return o;}`;
  {
    // ลายน้ำอบไว้ในภาพเดียว (วงน้ำ | ทางหยดไหล | ริ้วบนหลังคา) → shader สั้นมาก คอมไพล์เร็ว ไม่หน่วงทุกวัสดุ
    const im = new Image(), wt = new ut(im); wt.flipY = !1; wt.generateMipmaps = !1; wt.minFilter = 1006; wt.premultiplyAlpha = !1;
    wt.clone = () => wt;   // three โคลนค่า uniform ให้ทุกวัสดุ → ให้ใช้ภาพเดียวกันทั้งหมด
    im.onload = () => { wt.needsUpdate = !0; ccsRainMap.ok = 1; }; im.src = "/farm/tex/wet351.webp";
    // v352: หยดน้ำเกาะผิว — เม็ดนูนขนาดต่างกัน (RG = ความเอียง · B = ความนูน · A = เลขประจำเม็ด)
    const DN = 512, dd = new Uint8Array(DN * DN * 4); { let sd = 7; const rd = () => (sd = (sd * 16807) % 2147483647) / 2147483647, L = []; for (let i = 0; i < dd.length; i += 4) { dd[i] = dd[i + 1] = 128; }
      for (let k = 0, g = 0; k < 330 && g < 9000; g++) { const R0 = 2.6 + 13 * Math.pow(rd(), 3.2), x = rd() * DN, y = rd() * DN; let ok = 1; for (const q of L) { let dx = Math.abs(q[0] - x), dy = Math.abs(q[1] - y); dx = Math.min(dx, DN - dx); dy = Math.min(dy, DN - dy); if (Math.hypot(dx, dy) < (q[2] + R0) * 1.28) { ok = 0; break; } } if (!ok) continue; L.push([x, y, R0]); k++;
        const id = 20 + Math.floor(rd() * 235), p1 = rd() * 6.28, p2 = rd() * 6.28, m = Math.ceil(R0 * 1.3) + 1; for (let j = -m; j <= m; j++) for (let i = -m; i <= m; i++) { const px = Math.floor(x) + i, py = Math.floor(y) + j, dx = px + .5 - x, dy = py + .5 - y, an = Math.atan2(dy, dx), rr = Math.hypot(dx, dy) / (R0 * (1 + .10 * Math.sin(2 * an + p1) + .06 * Math.sin(3 * an + p2))); if (rr > 1.25) continue; const o = (((py % DN + DN) % DN) * DN + (px % DN + DN) % DN) * 4; dd[o + 3] = id; if (rr < 1) { dd[o] = 128 + 127 * Math.cos(an) * rr; dd[o + 1] = 128 + 127 * Math.sin(an) * rr; dd[o + 2] = 255 * Math.sqrt(1 - rr * rr); } } } }
    const wd2 = new Hs(dd, DN, DN); wd2.wrapS = wd2.wrapT = gn; wd2.magFilter = 1006; wd2.minFilter = 1008; wd2.generateMipmaps = !0; wd2.needsUpdate = !0; wd2.clone = () => wd2;
    const pars = `
      uniform vec4 ccsWx,ccsHb;uniform vec3 ccsWc;uniform sampler2D ccsWt,ccsWd;
      #ifdef WETH
      uniform sampler2D ccsHt;varying vec4 wzL;
      #endif
      float wzQ(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
      vec4 wzT(vec2 u,float k){u=fract(u);return textureLod(ccsWt,vec2((k+.002+u.x*.996)/3.,u.y),0.);}`;
    const body = `
      #if !defined(FUR_SHELL) && !defined(CCS_NOWET)
      if(ccsWx.x>.004){
        mat3 wI=transpose(mat3(viewMatrix));vec3 wP=wI*(-vViewPosition)+cameraPosition,wN=normalize(wI*normal),nn=wN;float wd=length(vViewPosition),wt=ccsWx.z,wex=1.;
        #ifdef WETH
        { // v352: แผนที่บังฝนแบบเกลี่ย (ค่าเฉลี่ย+ความแปรปรวนของความสูง) → ขอบเปียก/แห้งไล่นุ่มและไม่เป็นเส้นตรง
          vec2 wq=(wP.xz+wN.xz*.42-ccsHb.xy)/ccsHb.z;float we=max(abs(wq.x),abs(wq.y));
          if(ccsHb.w>.5&&we<.49){vec2 m=textureLod(ccsHt,vec2(-wq.x,wq.y)+.5,0.).rg;float dy=max(0.,m.x-wP.y/16.-.022),va=max(m.y-m.x*m.x,.00012);
            float pe=va/(va+dy*dy)+(wzT(wP.xz*.21,2.).a-.5)*.22*step(.0001,dy);wex=mix(smoothstep(.12,.88,pe),1.,smoothstep(.42,.49,we));}
        }
        #endif
        float leafy=smoothstep(1.04,1.28,diffuseColor.g/(max(diffuseColor.r,diffuseColor.b)+.002));   // หญ้า/ใบไม้ฉ่ำน้ำ แต่ไม่สะท้อนเป็นกระจก
        #ifdef WETH
        wex*=1.-.75*step(.5,wzL.w);   // ชาวเมืองกางร่ม/อยู่ในที่ร่ม → แค่ชื้น ไม่มีหยดเกาะหน้า
        #endif
        float w=ccsWx.x*mix(.30,1.,wex),rr=ccsWx.y*wex,up=smoothstep(.15,.9,wN.y),gl=.2*up,hi=0.;
        diffuseColor.rgb*=mix(1.,mix(.80,mix(.86,.66,smoothstep(.05,.45,diffuseColor.g)),up),w);
        #ifdef WETPHYS
        float rgh=roughnessFactor;
        #else
        float rgh=.74;
        #endif
        if(wN.y>.93&&rgh>.45){                                 // พื้นราบ: แผ่นน้ำบาง + วงน้ำ
          float pud=smoothstep(.40,.66,wzT(wP.xz*.105,2.).a)*(1.-leafy)*wex,nr=1.-smoothstep(5.,17.,wd);
          vec4 a=wzT(wP.xz*.40,0.),b=wzT(wP.zx*.61+.37,0.);vec2 ph=fract(wt*vec2(1.15,1.4)+vec2(a.a,b.a));
          vec2 on=step(fract(vec2(a.a,b.a)*7.3+floor(wt*vec2(1.15,1.4)+vec2(a.a,b.a))*.37),vec2(rr*.62)),rg=sin(clamp((vec2(a.r,b.r)-ph)*9.+1.5,0.,3.)*6.2832)*(1.-ph)*(1.-ph)*on;
          vec2 o=((a.gb*2.-1.)*rg.x+(b.bg*2.-1.)*rg.y)*nr;
          nn=normalize(mix(wN,vec3(0.,1.,0.),pud*.8)+vec3(o.x,0.,o.y)*.42);gl=.35+.65*pud;
        }else{                                                 // v352: วัตถุ — ผิวเรียบ (รถ กระจก โลหะ) มีหยดน้ำเกาะเป็นเม็ด บางเม็ดไหล · ผิวหยาบ (ไม้ อิฐ) แค่ฉ่ำน้ำ
          float sm=(1.-smoothstep(.42,.70,rgh))*w*smoothstep(.2,.7,wex)*smoothstep(-.7,-.35,wN.y),nr=1.-smoothstep(7.,22.,wd);gl=mix(.16,.34,up);
          #ifdef WETH
          vec3 oP=wzL.xyz;
          #else
          vec3 oP=wP;
          #endif
          vec3 T=vec3(1.,0.,0.),B=vec3(0.,-1.,0.);vec2 uv=vec2(oP.x,-oP.y);
          if(wN.y>.60){uv=oP.xz;B=vec3(0.,0.,1.);}else if(abs(wN.x)>abs(wN.z)){uv=vec2(oP.z,-oP.y);T=vec3(0.,0.,1.);}
          if(sm*nr>.01){
            vec4 d=textureLod(ccsWd,uv*1.55,clamp(log2(wd*.60),0.,6.));float gr=fract(wt*(.022+.035*fract(d.a*5.3))+d.a*7.),th=mix(.92,.10,smoothstep(0.,.45,gr));
            float m=smoothstep(th,th+.22,d.b)*(1.-smoothstep(.94,1.,gr));vec2 n=(d.rg*2.-1.)*m;
            if(wN.y<.80){                                      // เม็ดที่หนักพอจะไหลลงแบบหยุด ๆ ไหล ๆ ทิ้งเม็ดเล็กไว้ตามทาง
              for(int k=0;k<2;k++){
                float cw=k==0?6.5:10.5,q=float(k)*31.;vec2 g=vec2(uv.x*cw+q*.37,uv.y*.95);float c=floor(g.x),h=wzQ(vec2(c,q+3.)),tt=wt*(.05+.11*h)*(.4+.6*ccsWx.y)+h*19.;
                float yy=g.y+h*7.-(tt+.12*sin(tt*6.2832)),ce=floor(yy),f=fract(yy),id=wzQ(vec2(c,ce+q));if(id>.30+.35*rr)continue;
                float cx=.5+(id-.5)*.6+.10*sin(uv.y*19.+id*40.)+.05*sin(uv.y*47.+h*9.),dx=(fract(g.x)-cx)/cw,dy=(f-.82)/.95,R=.0060+.0045*h;
                vec2 e=vec2(dx,dy*(dy<0.?.62:1.))/R;float hd=smoothstep(1.,.55,length(e)),be=smoothstep(.30,.62,textureLod(ccsWd,vec2(uv.x*.7+h,uv.y*3.1),1.).b);
                float tr=step(f,.82)*smoothstep(.1,.78,f),wp=tr*smoothstep(R*1.5,R*.9,abs(dx));m*=1.-wp;n*=1.-wp;
                float tl=smoothstep(R*.55,R*.2,abs(dx))*tr*be*.8;n+=e*hd+vec2(dx/(R*.55),0.)*tl;m=max(m,max(hd,tl));
              }
            }
            m*=sm*nr;n*=sm*nr;nn=normalize(wN+(T*n.x+B*n.y)*1.05);gl=mix(gl,.95,m);
            // หยดน้ำทำหน้าที่เหมือนเลนส์: ขอบบนเข้ม ด้านล่างสว่าง มีประกายจุดเล็ก
            diffuseColor.rgb*=1.-.30*m*smoothstep(-.1,.8,-n.y);hi=m*(.13*smoothstep(-.1,.9,n.y)+.34*smoothstep(.80,.95,dot(n,vec2(-.45,-.75))+.12));
          }else if(wN.y>.22){vec4 a=wzT(uv*.55-vec2(0.,wt*.10),2.);nn=normalize(wN+(T*(a.r-.5)+B*(a.g-.5))*.16*rr*(1.-smoothstep(5.,18.,wd)));}
        }
        gl*=1.-.82*leafy;hi*=1.-.8*leafy;nn=normalize(mix(nn,wN,leafy*.7));
        #ifdef WETPHYS
        roughnessFactor=mix(roughnessFactor,min(roughnessFactor,mix(.50,.27,gl)),w);
        #endif
        vec3 wV=normalize(cameraPosition-wP),wR=reflect(-wV,nn);
        totalEmissiveRadiance+=ccsWc*(hi*w+(.55+.55*clamp(wR.y,0.,1.))*step(-.1,wR.y)*(.02+.62*pow(1.-clamp(dot(nn,wV),0.,1.),4.))*w*gl);
        normal=normalize(mat3(viewMatrix)*nn);
      }
      #endif
    `;
    Ft.lights_physical_pars_fragment = pars + Ft.lights_physical_pars_fragment;
    Ft.lights_lambert_pars_fragment = pars + Ft.lights_lambert_pars_fragment;
    Ft.lights_physical_fragment = "#define WETPHYS\n" + body + Ft.lights_physical_fragment;
    Ft.lights_lambert_fragment = body + Ft.lights_lambert_fragment;
    for (const k of ["lambert", "standard", "physical"]) Object.assign(Js[k].uniforms, { ccsWx: { value: ccsWx }, ccsWc: { value: ccsWc }, ccsHb: { value: ccsHb }, ccsWt: { value: wt }, ccsWd: { value: wd2 } });
    // วัสดุทั่วไปที่ไม่ได้แก้ shader เอง → รู้ว่าอยู่ใต้หลังคาไหม
    const hook = function (sh) { if (sh.uniforms.ccsWx) { sh.uniforms.ccsHt = ccsRainMap.s; sh.fragmentShader = "#define WETH\n" + sh.fragmentShader;
      sh.vertexShader = "varying vec4 wzL;\n" + sh.vertexShader.replace("#include <project_vertex>", "#include <project_vertex>\n{mat4 wzM=modelMatrix;\n#ifdef USE_INSTANCING\nwzM=modelMatrix*instanceMatrix;\n#endif\nwzL=vec4(mat3(wzM)*transformed,0.);\n#ifdef USE_SKINNING\nwzL.w=1.;\n#endif\n}"); } };
    X.prototype.onBeforeCompile = hook; bt.prototype.onBeforeCompile = hook;
  }
  // แผนที่ความสูงจากด้านบน 64×64 ม. รอบกล้อง (ถ่ายใหม่เมื่อเดินไกล ไม่ใช่ทุกเฟรม)
  function ccsRainMapTick(cam, dt) {
    const M = ccsRainMap; M.at -= dt;
    const far = Math.max(Math.abs(cam.position.x - M.px), Math.abs(cam.position.z - M.pz));
    if (far < 9 && M.at > 0) return;
    if (far < 1.5 && M.at > -4) return;
    M.at = 3; M.px = Math.round(cam.position.x / 4) * 4; M.pz = Math.round(cam.position.z / 4) * 4;
    if (!M.rt) {
      M.rt = new qn(512, 512, { type: 1016, minFilter: 1003, magFilter: 1003, depthBuffer: !0 });
      M.cam = new Ro(-32, 32, 32, -32, 1, 90); M.cam.layers.set(7); M.cam.up.set(0, 0, 1);
      M.mat = new Qt({ side: Ke, vertexShader: "varying float y;void main(){vec4 p=vec4(position,1.);\n#ifdef USE_INSTANCING\np=instanceMatrix*p;\n#endif\np=modelMatrix*p;y=p.y;gl_Position=projectionMatrix*viewMatrix*p;}", fragmentShader: "varying float y;void main(){gl_FragColor=vec4(y,0.,0.,1.);}" });
      M.u.value = M.rt.texture;
      // เกลี่ยแผนที่สองทิศ (รัศมีราว 0.8 ม.) เก็บค่าเฉลี่ยและค่าเฉลี่ยกำลังสอง
      const o2 = { type: 1016, minFilter: 1006, magFilter: 1006, depthBuffer: !1 }; M.b1 = new qn(512, 512, o2); M.b2 = new qn(512, 512, o2); M.s.value = M.b2.texture;
      M.bm = new Qt({ depthTest: !1, depthWrite: !1, uniforms: { t: { value: null }, d: { value: new me() }, f: { value: 1 } }, vertexShader: "varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}",
        fragmentShader: "uniform sampler2D t;uniform vec2 d;uniform float f;varying vec2 v;void main(){vec2 s=vec2(0.);float w=0.;for(int i=-7;i<=7;i++){float k=exp(-float(i*i)/22.);vec2 q=textureLod(t,v+d*float(i),0.).rg;if(f>.5){float h=clamp(q.r,-1.,40.)/16.;q=vec2(h,h*h);}s+=q*k;w+=k;}gl_FragColor=vec4(s/w,0.,1.);}" });
      M.bs = new pc(); M.bq = new R(new Te(2, 2), M.bm); M.bq.frustumCulled = !1; M.bs.add(M.bq); M.bc = new Ro(-1, 1, 1, -1, 0, 1);
    }
    const skip = new Set(); for (const p of Le) p.rig?.root && skip.add(p.rig.root); for (const p of wi) p.rig?.root && skip.add(p.rig.root);
    // v352: ของที่เคลื่อนที่ (รถ คน ลูกโป่ง กระเช้า) ไม่นับเป็นหลังคา — เดิมทิ้งรอยแห้งเหลี่ยม ๆ ค้างไว้บนพื้นหลังผ่านไปแล้ว
    let fresh = 0; const still = (o) => { const e = o.matrixWorld.elements, v = o.isInstancedMesh ? o.instanceMatrix.version : 0, p = M.seen.get(o); if (!p) { M.seen.set(o, [e[12], e[13], e[14], e[0], v, 0]); fresh++; return !0; } if (!p[5] && (Math.abs(p[0] - e[12]) + Math.abs(p[1] - e[13]) + Math.abs(p[2] - e[14]) > .03 || Math.abs(p[3] - e[0]) > .01 || p[4] !== v)) p[5] = 1; return !p[5]; };
    const walk = (o) => {
      if (!o.visible || skip.has(o)) return;
      if (o.isMesh) { const m = Array.isArray(o.material) ? o.material[0] : o.material, ok = m && (m.isMeshStandardMaterial || m.isMeshLambertMaterial) && !m.transparent && !o.isSkinnedMesh && !o.userData.ccsShell && !o.userData.grass && still(o); ok ? o.layers.enable(7) : o.layers.disable(7); }
      for (const c of o.children) walk(c);
    };
    walk(K);
    M.cam.position.set(M.px, 60, M.pz); M.cam.lookAt(M.px, 0, M.pz); M.cam.updateMatrixWorld();
    const ov = K.overrideMaterial, bg = K.background, rt = dn.getRenderTarget(), au = dn.shadowMap.autoUpdate, cc = dn.getClearColor(new ae()), ca = dn.getClearAlpha(), fog = K.fog;
    K.overrideMaterial = M.mat; K.background = null; dn.shadowMap.autoUpdate = !1; ccsRainMap.on = 1;
    dn.setRenderTarget(M.rt); dn.setClearColor(0, 1); dn.clear(); dn.render(K, M.cam);
    { const u = M.bm.uniforms, ac = dn.autoClear; u.t.value = M.rt.texture; u.f.value = 1; u.d.value.set(1 / 512, 0); dn.setRenderTarget(M.b1); K.overrideMaterial = null; dn.render(M.bs, M.bc); u.t.value = M.b1.texture; u.f.value = 0; u.d.value.set(0, 1 / 512); dn.setRenderTarget(M.b2); dn.render(M.bs, M.bc); dn.autoClear = ac; }
    fresh > 40 && (M.at = 1); dn.setRenderTarget(rt);
    K.overrideMaterial = ov; K.background = bg; dn.shadowMap.autoUpdate = au; dn.setClearColor(cc, ca); ccsRainMap.on = 0;
    ccsHb.x = M.px; ccsHb.y = M.pz; ccsHb.w = 1;
  }
  function ccsMakeCoastalRain(scene) {
    // v364: กล้องแผนที่มองลงมา ภาพกลับซ้าย-ขวา → ต้องอ่านที่ (1-x, z) · เดิมอ่านกลับด้าน 180° ฝนเลยหายไปฝั่งตรงข้ามตึก/ต้นไม้
    const U = { clock: { value: 0 }, amt: { value: 0 }, cam: { value: new H() }, sky: { value: new ae() }, wind: { value: new me() }, px: { value: .001 }, ht: ccsRainMap.u, hb: { value: ccsHb } },
      HT = `uniform sampler2D ht;uniform vec4 hb;uniform float clock,amt,px;uniform vec3 cam,sky;uniform vec2 wind;attribute vec4 sd;varying vec2 v;varying vec4 k;
        float hh(float n){return fract(sin(n)*43758.5453);}
        // ความสูงพื้นผิวบนสุด ณ จุดนั้น (ทะเล = ระดับน้ำ)
        float top(vec2 p){vec2 u=(p-hb.xy)/hb.z+.5;if(hb.w<.5||max(abs(u.x-.5),abs(u.y-.5))>.495)return 0.;return max(textureLod(ht,vec2(1.-u.x,u.y),0.).r,-.1);}`,
      quad = (n, vs, fs, ord, add) => {
        const g = new zu(); g.setAttribute("position", new Fe([-1, 0, 0, 1, 0, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
        const s = new Float32Array(n * 4); for (let i = 0; i < s.length; i++) s[i] = Math.random(); g.setAttribute("sd", new eo(s, 4)); g.instanceCount = n;
        const m = new R(g, new Qt({ transparent: !0, depthWrite: !1, side: Ke, uniforms: U, vertexShader: HT + vs, fragmentShader: fs })); m.frustumCulled = !1; m.renderOrder = ord; m.visible = !1; m.userData.noOcc = !0; m.name = "rain351"; scene.add(m); return m;
      };
    // 1) เม็ดฝน: ใกล้ = หยดใสมีเงา/ประกาย · กลาง = เม็ดสั้นจาง · ไกล = ม่านฝนบาง ๆ
    const fall = quad(9000, `void main(){
        float cls=sd.w<.10?0.:sd.w<.62?1.:2.;float B=cls<.5?7.:cls<1.5?20.:52.,Hy=cls<.5?7.:cls<1.5?15.:26.;
        float sp=6.8+2.6*hh(sd.x*91.);vec3 o=vec3(cam.x,cam.y+Hy*.12,cam.z);vec3 vel=vec3(wind.x*.36,-sp,wind.y*.36);
        vec3 p=vec3(sd.x*B,sd.y*Hy,sd.z*B)+vel*clock;p=mod(p-o+vec3(B,Hy,B)*.5,vec3(B,Hy,B))-vec3(B,Hy,B)*.5+o;
        vec3 V=cam-p;float d=length(V);V/=d;
        float len=(cls<.5?.032:cls<1.5?.15:.44)*(.75+.6*hh(sd.y*37.)),wd=cls<.5?.0044:cls<1.5?.0046:.0085;
        float w=max(wd,d*px*(cls<1.5?.62:.75));vec3 ax=normalize(vel),sx=normalize(cross(ax,V));
        vec3 q=p+sx*position.x*w-ax*(position.y-.5)*len*2.;
        float a=(cls<.5?.9:cls<1.5?.50:.30)*min(1.,wd/w*1.5)*smoothstep(.35,.9,d)*(1.-smoothstep(B*.36,B*.5,d))*step(sd.x*.0+hh(sd.z*77.+sd.w),.25+.75*amt)*smoothstep(0.,.15,amt);
        a*=step(top(p.xz)-.05,p.y);
        v=vec2(position.x,position.y);k=vec4(sky,a);if(cls<.5)k.a=-a;
        gl_Position=a<.004?vec4(2.,2.,2.,1.):projectionMatrix*viewMatrix*vec4(q,1.);}`,
      `varying vec2 v;varying vec4 k;void main(){float a=abs(k.a),x=v.x;
        if(k.a<0.){ // หยดใส: กลับหัวแสง ล่างสว่าง บนเข้ม ขอบคม มีประกายจุดเดียว
          vec2 q=vec2(x,(v.y-.5)*2.);float w=1.-.35*max(q.y,0.);float r=length(vec2(q.x/w,q.y));float m=smoothstep(1.,.72,r);
          float rim=smoothstep(.45,.95,r)*m,sp=smoothstep(.26,.05,length(q-vec2(-.32,.38)));
          vec3 c=k.rgb*(.55+.75*smoothstep(.5,-.9,q.y))+rim*.10+sp*.8;gl_FragColor=vec4(c,m*a*(.30+.45*rim+.6*sp+.15));
        }else{float e=exp(-x*x*3.2)*smoothstep(0.,.35,v.y)*smoothstep(1.,.45,v.y);gl_FragColor=vec4(k.rgb*1.12+.05,e*a);}
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`, 8);
    // 2) เม็ดกระเซ็น ณ จุดกระทบ (พื้น หลังคา รถ ทะเล)
    const splash = quad(2600, `${/* คลื่นทะเลใช้ความสูงเฉลี่ย */""}void main(){
        float L=.34+.16*sd.w,tt=clock/L+sd.x*50.,n=floor(tt),ph=fract(tt);float B=mix(9.,30.,step(.5,sd.w));
        vec2 h=vec2(hh(sd.x*311.+n*1.37+sd.y),hh(sd.z*173.+n*2.11+sd.w));vec2 o=cam.xz,p=mod(h*B*7.-o+B*.5,vec2(B))-B*.5+o;
        float y=top(p);float d=distance(cam,vec3(p.x,y,p.y));
        float big=.7+.8*hh(sd.y*19.+n),s=(.030+.035*big);vec3 V=normalize(vec3(cam.x-p.x,0.,cam.z-p.y)),sx=vec3(V.z,0.,-V.x);
        s=max(s,d*px*3.);
        float a=step(hh(n*.71+sd.z*13.),amt*.95+.05)*(1.-smoothstep(B*.33,B*.5,d))*smoothstep(0.,.12,amt)*min(1.,.0036/(s*s)+.10);
        vec3 q=vec3(p.x,y+.004,p.y)+sx*position.x*s*1.25+vec3(0.,position.y*s*1.9-.004,0.)+V*.02;
        v=vec2(position.x,position.y);k=vec4(ph,hh(sd.w*7.+n),a,d);
        gl_Position=a<.01||y>cam.y+9.?vec4(2.,2.,2.,1.):projectionMatrix*viewMatrix*vec4(q,1.);}`,
      `uniform vec3 sky;varying vec2 v;varying vec4 k;void main(){float t=k.x,a=0.,s=0.;vec2 q=vec2(v.x*1.25,v.y*1.9);
        for(int i=0;i<7;i++){float f=float(i),h=fract(sin(f*12.9+k.y*78.2)*4375.5),h2=fract(h*17.3);float vx=(f-3.)*.36+(h-.5)*.3,vy=2.7+2.1*h2;vec2 c=vec2(vx*t,vy*t-3.9*t*t);float r=(.085-.05*h2)*(1.-.5*t);float d=length(q-c);a+=smoothstep(r,r*.45,d)*step(0.,c.y+.03);s+=smoothstep(r*.5,0.,length(q-c-vec2(-.02,.03)));}
        float cr=smoothstep(.09,.02,abs(length(q*vec2(1.,2.6))-(.15+.85*t)))*smoothstep(.45,.0,t)*.55*step(0.,q.y);
        a=min(1.,a+cr)*(1.-t*t)*k.z;if(a<.01)discard;gl_FragColor=vec4(sky*(.85+.35*s)+.06,a*.62);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`, 6);
    // 3) น้ำหยดจากชายคา/ขอบกันสาด/ใบไม้: หาขอบจากแผนที่ความสูงเอง
    const drip = quad(3200, `void main(){
        float per=.55+.9*sd.w,B=26.;vec2 o=floor(cam.xz/2.)*2.;vec2 p=mod(vec2(sd.x,sd.y)*B*5.-o+B*.5,vec2(B))-B*.5+o;
        float an=sd.z*6.2832;vec2 dir=vec2(cos(an),sin(an));float h0=top(p),h1=h0;float ok=0.;
        for(int i=0;i<14;i++){vec2 q=p+dir*.14;float hq=top(q);if(h0-hq>.9){ok=1.;h1=hq;p=q-dir*.03;break;}if(hq-h0>.9){ok=1.;h1=h0;h0=hq;p=p+dir*.10;break;}p=q;h0=hq;}
        float tt=clock/per+sd.w*31.,ph=fract(tt),n=floor(tt),t=ph*per;float fallH=h0-h1,tf=sqrt(max(fallH,0.)/4.9);
        float y=h0-.06-4.9*t*t;float vy=9.8*t,d=distance(cam,vec3(p.x,y,p.y));
        float a=ok*step(y,h0)*step(h1,y)*(1.-smoothstep(9.,13.,d))*smoothstep(.02,.25,amt)*step(hh(sd.x*9.+n),.35+.65*amt);
        float len=.012+min(.10,vy*.014),w=max(.0040,d*px*.8);vec3 V=normalize(cam-vec3(p.x,y,p.y)),sx=normalize(vec3(V.z,0.,-V.x));
        v=vec2(position.x,position.y);k=vec4(sky,a);
        gl_Position=a<.01?vec4(2.,2.,2.,1.):projectionMatrix*viewMatrix*vec4(vec3(p.x+wind.x*.02*t,y,p.y+wind.y*.02*t)+sx*position.x*w+vec3(0.,(position.y-.3)*len*2.,0.),1.);}`,
      `varying vec2 v;varying vec4 k;void main(){vec2 q=vec2(v.x,(v.y-.32)*(v.y<.32?3.1:1.47));float w=1.-.8*max(q.y,0.);float r=length(vec2(q.x/max(w,.08),q.y)),m=smoothstep(1.,.6,r),sp=smoothstep(.35,.05,length(q-vec2(-.25,-.15)));
        gl_FragColor=vec4(k.rgb*(.75+.45*smoothstep(.3,-.8,q.y))+sp*.6,m*k.a*(.50+.4*sp));
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`, 7);
    let wet = 0;
    return ccsRainMap.tick = (dt, camera, amount, inside) => {
      const on = !inside && amount > .02;
      fall.visible = splash.visible = drip.visible = on;
      // เปียกเร็ว แห้งช้า (หลังฝนหยุดพื้นยังฉ่ำอยู่พักใหญ่)
      wet += ((amount > .06 ? Math.min(1, .25 + amount) : 0) - wet) * Math.min(1, dt * (amount > .06 ? .22 : .035)); wet < .003 && (wet = 0);
      ccsWx.x = inside ? 0 : wet; ccsWx.y = inside ? 0 : Math.min(1, amount * 1.1); ccsWx.z = (ccsWx.z + dt) % 600;
      const day = h0.daylight.value, S = U.sky.value.copy(h0.bottom.value).lerp(h0.top.value, .25);
      S.multiplyScalar(.95 + .25 * day); ccsWc.x = S.r; ccsWc.y = S.g; ccsWc.z = S.b;
      if (!on) { ccsRainMap.at = Math.min(ccsRainMap.at, 0); return; }
      ccsRainMapTick(camera, dt);
      U.clock.value = (U.clock.value + dt) % 3600; U.amt.value = amount; U.cam.value.copy(camera.position);
      const w = ccsWindNow(); U.wind.value.set(w.x, w.z);
      U.px.value = 2 * Math.tan(camera.fov * Math.PI / 360) / Math.max(1, camera.zoom || 1) / Math.max(400, dn.domElement.height) * 1.0;
    };
  }
  // น้ำฝนหยดเข้าตาน้อง: นาน ๆ ที หยดไหลจากคิ้วผ่านตา น้องหยีตากะพริบสองที สะบัดหน้าเบา ๆ
  function ccsEyeDrip351(rig, e) {
    const D = rig.drip351 ?? (rig.drip351 = { wait: 5 + Math.random() * 6, t: -1, side: 0 }), u = rig.ud?.uEyeDrop; if (!u) return 0;
    const out = rig === Le[0].rig && !Se && co.cur.r > .15 && !j.sleeping && !ccsTool("umbrella") && !ccsRainRoof(Le[0].pos) && !(j.wade > .6);
    if (D.t < 0) { if (!out) return 0; D.wait -= e * (.5 + co.cur.r); if (D.wait > 0) return 0; D.t = 0; D.side = Math.random() < .5 ? 0 : 1; D.wait = 11 + Math.random() * 14; }
    D.t += e; const t = D.t; u.value.set(D.side, Math.min(1.15, t / 2.6), t < 2.9 ? 1 : 0, t);
    if (t > 3) { D.t = -1; u.value.z = 0; }
    const pulse = (a, b) => t > a && t < b ? Math.sin((t - a) / (b - a) * Math.PI) ** .6 : 0;
    return Math.max(pulse(.55, .85), pulse(.98, 1.22), .45 * pulse(.5, 1.9));
  }
