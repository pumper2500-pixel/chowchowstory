  const ccsCloudFragment = `
    uniform vec3 top, bottom, sunDir, sunCol;
    uniform float clock, storm, rain, daylight, cloudCover, skyDetail;
    uniform float shorelineZ;
    uniform vec3 cloudOffset;
    uniform sampler2D cloudDensity;
    varying vec3 vP, horizonRay;
    // v350: ทิวเขาและเมฆย้ายไปเป็นโมเดล/ภาพที่รับแสงจริง (20d-town-horizon)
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
      color=mix(color,bottom,clamp(storm+rain,0.,1.)*exp(-elevation*7.));   // v350: ขอบฟ้ากลืนกับหมอกฝนบนพื้น
      // v272: ยามเย็น/เช้า: ขอบฟ้าส้มทอง → ม่วงชมพู → น้ำเงินเข้มด้านบน (ฝั่งดวงอาทิตย์เข้มกว่า)
      float duskK=(1.-smoothstep(.02,.30,sun.y))*smoothstep(-.12,.0,sun.y)*(1.-storm)*(1.-.6*rain);
      vec3 duskC=mix(vec3(1.,.42,.12),vec3(.62,.34,.52),smoothstep(.0,.22,elevation));
      duskC=mix(duskC,vec3(.10,.16,.42),smoothstep(.18,.75,elevation));
      float toSun=.35+.65*pow(max(dot(normalize(dir.xz+1e-4),normalize(sun.xz+1e-4)),0.),2.);
      color=mix(color,duskC*mix(.55,1.,toSun),duskK*.85*mix(.45,1.,toSun*(1.-smoothstep(.0,.5,elevation))));
      // v262: ชั้นเมฆแบบปื้นถูกถอดออก ท้องฟ้าใช้เมฆก้อนจากโมเดล (20c-sky-cloud-models) อย่างเดียว
      // v272: ดวงอาทิตย์ใหญ่ขึ้น มีแสงเรือง · ใกล้ขอบฟ้าแสงอ่อนลงเป็นสีส้ม-แดง
      float low=1.-smoothstep(.02,.3,sun.y);
      float disk=smoothstep(.99905,.99970,alignment)*smoothstep(-.04,.03,sun.y);
      vec3 diskWhite=mix(vec3(1.,.36,.08),vec3(1.,.95,.78),smoothstep(.06,.5,sun.y));
      float diskI=mix(2.8,1.0,sqrt(low));
      color=mix(color,diskWhite*diskI,disk*(1.-storm*.58)*(1.-.88*veil));
      color+=mix(vec3(1.,.85,.6),vec3(1.,.42,.12),low)*(pow(alignment,900.)*.9+pow(alignment,90.)*.20+pow(alignment,7000.)*1.1)*sunVis*(1.-veil);   // v350: แกนขาวจ้า แล้วค่อยเรืองจางออก ไม่เป็นแผ่นกลมขอบคม
      float twilight=1.-smoothstep(.025,.25,abs(sun.y));
      color+=vec3(.32,.106,.04)*twilight*pow(alignment,8.)*(1.-smoothstep(.02,.54,elevation))*(1.-storm);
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
