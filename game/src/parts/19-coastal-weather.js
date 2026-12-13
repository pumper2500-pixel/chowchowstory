  const ccsCloudFragment = `
    uniform vec3 top, bottom, sunDir, sunCol;
    uniform float clock, storm, rain, daylight, cloudCover, skyDetail;
    uniform float shorelineZ;
    uniform vec3 cloudOffset;
    uniform sampler2D cloudDensity;
    varying vec3 vP, horizonRay;
    float landHash(vec2 p) {
      vec3 p3 = fract(p.xyx * .1031);
      p3 += dot(p3, p3.yzx + 33.33);
      return fract((p3.x + p3.y) * p3.z);
    }
    float noise2(vec2 p) {
      vec2 f=fract(p), i=floor(p);
      f=f*f*(3.-2.*f);
      return mix(mix(landHash(i),landHash(i+vec2(1,0)),f.x),
        mix(landHash(i+vec2(0,1)),landHash(i+vec2(1,1)),f.x),f.y);
    }
    float fbm(vec2 p) {
      // One filtered sample of four precomputed noise octaves.
      return texture2D(cloudDensity,p/16.0).r;
    }
    // v266: ทิวเขาหลายชั้นแบบมีระยะจริง (Zelda-like draw distance)
    // แต่ละชั้นอยู่บนทรงกระบอกรัศมี R รอบแผนที่ → เดินแล้วเห็น parallax, แสงแดดตกกระทบตามความลาด,
    // หิมะบนยอดไกล, หมอกอากาศหนาขึ้นตามระยะ และหมอกในหุบระหว่างชั้น
    uniform float clarity;
    float rangeProfile(vec2 q, float seed, float sharp){
      float m=noise2(q*.5+seed);
      float r=1.-abs(2.*noise2(q*1.45+seed*1.31)-1.);
      float c=noise2(q*3.6-seed);
      float d=noise2(q*9.5+seed*.7);
      return m*.58+m*r*sharp*.42+c*.13+d*.04;
    }
    float rangeHeight(vec2 xz, float R, float H, float width, float seed, float sharp, float shape){
      float taper=smoothstep(shorelineZ-R*.22,shorelineZ-R*.58,xz.y);   // v273: ทิวเขาอยู่หลังเมืองเท่านั้น มองไปทางทะเล/ซ้าย-ขวาเห็นแต่เส้นขอบฟ้าทะเล
      float pr=clamp((rangeProfile(xz/width,seed,sharp)-.22)/.66,0.,1.);
      return H*taper*(.05+pow(pr,shape));
    }
    vec4 mountainLayer(vec3 dir, vec3 sun, vec3 haze, float R, float H, float width, float seed,
                       float sharp, float shape, vec3 albedo, float snowAmt, float mistAmt){
      vec3 c=cameraPosition;
      vec2 dxz=dir.xz;
      float a=dot(dxz,dxz);
      if(a<1e-5)return vec4(0.);
      float b=dot(c.xz,dxz), cc=dot(c.xz,c.xz)-R*R;
      float t=(-b+sqrt(max(b*b-a*cc,0.)))/a;
      vec3 p=c+dir*t;
      float h=rangeHeight(p.xz,R,H,width,seed,sharp,shape);
      float aa=t*.0015;
      float cover=1.-smoothstep(h-aa,h+aa,p.y);
      if(cover<=0.)return vec4(0.);
      vec2 T=normalize(vec2(-p.z,p.x));
      float slope=0.;
      if(skyDetail>.5){
        float e=width*.035;
        slope=(rangeHeight(p.xz+T*e,R,H,width,seed,sharp,shape)-rangeHeight(p.xz-T*e,R,H,width,seed,sharp,shape))/(2.*e);
      }
      float rel=clamp(p.y/max(h,1.),0.,1.);
      vec2 V=-normalize(dxz);
      // ร่องหิน/ลำธารบนไหล่เขา
      float g=noise2(vec2(p.x+p.y*.8,p.z-p.y*.6)/(width*.09));
      float g2=noise2(vec2(p.x-p.y*.7,p.z+p.y*.9)/(width*.03));
      float tilt=-slope*1.7*(.35+.65*rel)+(g-.5)*1.3+(g2-.5)*.5;
      vec3 N=normalize(vec3(V.x,0.,V.y)+vec3(T.x,0.,T.y)*tilt+vec3(0.,.25+1.1*rel*rel,0.));
      float sunUp=smoothstep(-.06,.12,sun.y);
      float lam=max(dot(N,sun),0.)*sunUp;
      vec3 moon=normalize(vec3(-.35,.55,-.76));
      float moonLam=max(dot(N,moon),0.)*(1.-daylight);
      vec3 amb=mix(vec3(.04,.055,.10),vec3(.40,.48,.62),daylight)*(.5+.5*N.y);
      vec3 light=amb+sunCol*lam*1.35*daylight+vec3(.30,.38,.55)*moonLam*.22;
      vec3 col=albedo*light*(.70+.42*g)*(.88+.24*g2);
      if(snowAmt>0.){
        float line=H*.62-(g-.5)*H*.22+(1.-N.y)*H*.08;
        float snow=smoothstep(line,line+H*.04,p.y)*snowAmt*(.65+.35*smoothstep(.3,.7,g2));
        col=mix(col,vec3(.93,.96,1.)*(amb*1.15+sunCol*lam*1.25*daylight+vec3(.35,.42,.6)*moonLam*.3),snow);
      }
      // อากาศหนาขึ้นตามระยะ (aerial perspective) + หมอกจับที่ฐานเขา
      float dens=mix(.00085,.00030,clarity)*(1.+storm*2.+rain*1.2);
      float air=1.-exp(-t*dens);
      float mist=exp(-max(p.y,0.)/(max(h,1.)*.24))*mistAmt;
      float hz=clamp(1.-(1.-air)*(1.-mist*(.7+.3*(1.-clarity))),0.,.97);
      col=mix(col,haze,hz);
      return vec4(col,cover);
    }
    vec3 mountainHorizon(vec3 sky, vec3 ray, float worldZ) {
      if(ray.y<-.05||ray.y>.34)return sky;
      vec3 sun=normalize(sunDir);
      float groundHaze=smoothstep(-.05,.012,ray.y);
      // สีหมอกระยะไกล: กลืนกับขอบฟ้า และเรืองแสงเมื่อหันเข้าหาดวงอาทิตย์
      vec2 hd=normalize(ray.xz), sd=normalize(sun.xz+vec2(1e-4));
      float toward=pow(max(dot(hd,sd),0.),3.)*smoothstep(-.08,.25,sun.y);
      vec3 haze=mix(bottom,sky,.62)*mix(1.,.97,daylight)+sunCol*toward*.16*daylight*(1.-storm);
      haze=mix(haze,mix(vec3(.05,.065,.1),vec3(.58,.62,.67),daylight),storm*.6);
      vec4 L;
      vec3 col=sky;
      // ไกล → ใกล้ (R, H, ความกว้างลอน, seed, ความคม, shape, สี, หิมะ, หมอกหุบ)
      L=mountainLayer(ray,sun,haze,1150.,225.,215.,3.1,.9,1.4,vec3(.34,.40,.52),1.,.12); col=mix(col,L.rgb,L.a);
      L=mountainLayer(ray,sun,haze, 780.,138.,135.,7.7,.9,1.35,vec3(.25,.32,.36),.6,.20); col=mix(col,L.rgb,L.a);
      L=mountainLayer(ray,sun,haze, 540., 72., 95.,12.3,.6,1.2,vec3(.17,.27,.17),.0,.26); col=mix(col,L.rgb,L.a);
      L=mountainLayer(ray,sun,haze, 400., 42., 66.,18.9,.35,1.1,vec3(.12,.24,.10),.0,.30); col=mix(col,L.rgb,L.a);
      L=mountainLayer(ray,sun,haze, 310., 22., 46.,24.2,.1,1.0,vec3(.11,.23,.08),.0,.32); col=mix(col,L.rgb,L.a);
      return mix(sky,col,groundHaze);
    }
    void main(){
      vec3 dir=normalize(vP), sun=normalize(sunDir);
      float elevation=max(0.,dir.y);
      float h=pow(clamp(elevation,0.,1.),.58);
      float clearDay=smoothstep(.04,.34,sun.y)*daylight*(1.-storm)*(1.-rain);
      float lin=max(clearDay*.92,(1.-smoothstep(.02,.30,sun.y))*smoothstep(-.12,.0,sun.y)*(1.-storm)*.85);
      // v272: วันฟ้าใส: ขอบฟ้าขาวอมฟ้า → กลางฟ้าน้ำเงินเข้มอิ่มสี (แบบ bottle sea)
      vec3 blue=mix(vec3(.58,.75,.91),mix(vec3(.115,.35,.79),vec3(.019,.141,.61),smoothstep(.25,1.,h)),smoothstep(0.,.5,h));
      vec3 color=mix(mix(bottom,top,h),blue,.95*clearDay);
      float alignment=max(0.,dot(dir,sun));
      float sunVis=smoothstep(-.075,.11,sun.y)*daylight*(1.-.86*storm);
      color+=sunCol*(pow(alignment,18.)*.13+pow(alignment,160.)*.37)*sunVis;
      color+=sunCol*pow(alignment,6.)*.23*exp(-elevation*7.)*sunVis;
      float veil=clamp(storm*1.1,0.,1.);
      // พายุ: ฟ้าครึ้มสีเทาเรียบทั้งผืน (ไม่มีลายปื้น)
      color=mix(color,mix(vec3(.045,.05,.065),vec3(.5,.53,.58),daylight)*(1.-.22*rain)*mix(.82,1.,h),veil*.88);
      // v272: ยามเย็น/เช้า: ขอบฟ้าส้มทอง → ม่วงชมพู → น้ำเงินเข้มด้านบน (ฝั่งดวงอาทิตย์เข้มกว่า)
      float duskK=(1.-smoothstep(.02,.30,sun.y))*smoothstep(-.12,.0,sun.y)*(1.-storm)*(1.-.6*rain);
      vec3 duskC=mix(vec3(1.,.42,.12),vec3(.62,.34,.52),smoothstep(.0,.22,elevation));
      duskC=mix(duskC,vec3(.10,.16,.42),smoothstep(.18,.75,elevation));
      float toSun=.35+.65*pow(max(dot(normalize(dir.xz+1e-4),normalize(sun.xz+1e-4)),0.),2.);
      color=mix(color,duskC*mix(.55,1.,toSun),duskK*.85*mix(.45,1.,toSun*(1.-smoothstep(.0,.5,elevation))));
      // v262: ชั้นเมฆแบบปื้นถูกถอดออก ท้องฟ้าใช้เมฆก้อนจากโมเดล (20c-sky-cloud-models) อย่างเดียว
      // v272: ดวงอาทิตย์ใหญ่ขึ้น มีแสงเรือง · ใกล้ขอบฟ้าแสงอ่อนลงเป็นสีส้ม-แดง
      float low=1.-smoothstep(.02,.3,sun.y);
      float disk=smoothstep(.99935,.99962,alignment)*smoothstep(-.04,.03,sun.y);
      vec3 diskWhite=mix(vec3(1.,.36,.08),vec3(1.,.95,.78),smoothstep(.06,.5,sun.y));
      float diskI=mix(2.8,1.0,sqrt(low));
      color=mix(color,diskWhite*diskI,disk*(1.-storm*.58)*(1.-.88*veil));
      color+=mix(vec3(1.,.85,.6),vec3(1.,.42,.12),low)*pow(alignment,900.)*.9*sunVis*(1.-veil);
      float twilight=1.-smoothstep(.025,.25,abs(sun.y));
      color+=vec3(.32,.106,.04)*twilight*pow(alignment,8.)*(1.-smoothstep(.02,.54,elevation))*(1.-storm);
      color=mountainHorizon(color,normalize(horizonRay),cameraPosition.z+horizonRay.z);
      gl_FragColor=vec4(color,1.);
      #ifdef TONE_MAPPING
      // v272: วันฟ้าใสไม่ผ่าน ACES (ACES ทำฟ้าซีดอมเทา) → ใช้ linear ให้สีน้ำเงินอิ่มคมแบบ bottle sea
      gl_FragColor.rgb=mix(toneMapping(color),clamp(color*toneMappingExposure,0.,1.),lin);
      #endif
      #include <colorspace_fragment>
    }`;
  function ccsMakeCoastalRain(scene) {
    const count = GE ? 620 : 1200;
    const positions=new Float32Array(count*6), seeds=new Float32Array(count*6);
    for(let i=0;i<count;i++){
      const x=Math.random(),y=Math.random(),z=Math.random();
      seeds.set([x,y,z,x,y,z],i*6);
    }
    const geo=new qe();
    geo.setAttribute("position",new Je(positions,3));
    geo.setAttribute("rainSeed",new Je(seeds,3));
    geo.setAttribute("rainTip",new Je(Float32Array.from({length:count*2},(_,i)=>i%2),1));
    const shader=new Qt({
      transparent:true,depthWrite:false,
      uniforms:{clock:{value:0},strength:{value:0},anchor:{value:new H()},light:{value:.7}},
      vertexShader:`
        uniform float clock,strength,light;
        uniform vec3 anchor;
        attribute vec3 rainSeed;
        attribute float rainTip;
        varying float vAlpha;
        void main(){
          vec3 s=rainSeed;
          float speed=10.+s.z*10.;
          vec3 p=vec3(fract(s.x-clock*.055-anchor.x/30.)*30.-15.,fract(s.y-clock*speed/19.)*19.-4.,fract(s.z-clock*.019-anchor.z/30.)*30.-15.);
          p+=rainTip*vec3(-.075-strength*.055,.16+s.z*.27,-.04);
          float d=length(p);
          vAlpha=(1.-smoothstep(9.,17.,d))*smoothstep(.45,1.6,d)*strength*(.2+.36*rainTip)*light*step(s.y,strength+.2);
          gl_Position=projectionMatrix*viewMatrix*vec4(anchor+p,1.);
        }`,
      fragmentShader:`
        varying float vAlpha;
        void main(){if(vAlpha<.01)discard;gl_FragColor=vec4(.72,.83,.94,vAlpha);}
      `
    });
    const streaks=new Li(geo,shader);
    streaks.visible=false;
    streaks.frustumCulled=false;
    streaks.renderOrder=5;
    scene.add(streaks);
    return (dt, camera, amount, inside, time) => {
      streaks.visible=!inside&&amount>.02;
      if(!streaks.visible)return;
      shader.uniforms.clock.value+=dt;
      shader.uniforms.strength.value=amount;
      shader.uniforms.anchor.value.set(camera.position.x,Math.max(0,camera.position.y*.48),camera.position.z);
      shader.uniforms.light.value=.44+.48*Math.max(0,Math.sin((time-.25)*Math.PI*2));
    };
  }
