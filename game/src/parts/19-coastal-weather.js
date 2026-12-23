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
