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
    float ridgeHeight(vec2 bearing, float seed) {
      vec2 p=bearing*8.4+vec2(seed,seed*.73);
      float massif=noise2(p);
      float ridges=1.-abs(2.*noise2(p*2.8+2.4)-1.);
      float crags=noise2(p*6.6-3.);
      return .42*massif+.46*massif*ridges+.12*crags;
    }
    vec3 mountainHorizon(vec3 sky, vec3 ray, float worldZ) {
      if(ray.y<-.04||ray.y>.15||worldZ>=shorelineZ)return sky;
      vec2 bearing=normalize(ray.xz);
      // Taper the silhouette to the shoreline in world space as the camera moves.
      float inland=smoothstep(0.,24.,shorelineZ-worldZ);
      float groundHaze=smoothstep(-.035,.027,ray.y);
      float visibility=inland*groundHaze*(1.-storm*.48-rain*.25);
      float farPeak=mix(-.035,.054+.078*ridgeHeight(bearing,2.1),inland);
      float nearPeak=mix(-.035,.029+.071*ridgeHeight(bearing,9.4),inland);
      float farMask=(1.-smoothstep(farPeak-.0025,farPeak+.0018,ray.y))*visibility;
      float nearMask=(1.-smoothstep(nearPeak-.0018,nearPeak+.0016,ray.y))*visibility;
      vec3 farTint=mix(vec3(.039,.062,.108),vec3(.39,.52,.61),daylight);
      vec3 nearTint=mix(vec3(.019,.036,.069),vec3(.24,.35,.43),daylight);
      sky=mix(sky,mix(farTint,bottom,.25),farMask*.70);
      return mix(sky,mix(nearTint,bottom,.20),nearMask*.78);
    }
    void main(){
      vec3 dir=normalize(vP), sun=normalize(sunDir);
      float elevation=max(0.,dir.y);
      float h=pow(clamp(elevation,0.,1.),.58);
      float clearDay=smoothstep(.09,.50,sun.y)*daylight*(1.-storm)*(1.-rain);
      vec3 blue=mix(vec3(.64,.78,.88),vec3(.034,.17,.46),h);
      vec3 color=mix(mix(bottom,top,h),blue,.95*clearDay);
      float alignment=max(0.,dot(dir,sun));
      float sunVis=smoothstep(-.075,.11,sun.y)*daylight*(1.-.86*storm);
      color+=sunCol*(pow(alignment,18.)*.13+pow(alignment,160.)*.37)*sunVis;
      color+=sunCol*pow(alignment,6.)*.23*exp(-elevation*7.)*sunVis;
      float veil=0.;
      if(dir.y>.006){
        vec2 plane=dir.xz/(dir.y+.30)*2.3;
        vec2 wind=-cloudOffset.xz;
        vec2 p=plane+wind+vec2(15.4,8.1);
        vec3 field=texture2D(cloudDensity,p/28.0).rgb;
        // Finer billows drift a little faster and break up the outline.
        float puff=texture2D(cloudDensity,(p+wind*.35)/7.7+vec2(.37,.11)).r;
        float threshold=mix(.63-.05*cloudCover,.31,storm);
        float core=field.r-threshold;
        float edge=core+(puff-.55)*.11*(1.-smoothstep(0.,.13,core));
        float horizon=smoothstep(.006,.095,elevation);
        float feather=clamp(fwidth(edge)*1.4,.008,.03);
        float thick=smoothstep(0.,.17,edge);
        float clouds=smoothstep(-feather,.032+feather,edge)*mix(.8,1.,thick)*horizon;
        // Light from the sun by day, from the moon (opposite side) at night.
        vec2 lightDir=normalize((sun.y>-.02?sun.xz:-sun.xz)+vec2(.001));
        float ahead=texture2D(cloudDensity,(p+lightDir*1.7)/28.0).r-threshold;
        float shadow=smoothstep(-.02,.15,ahead)*thick;
        float lightFace=clamp(.5+3.2*dot(vec2(.5)-field.gb,lightDir),0.,1.);
        float lowSun=(1.-smoothstep(0.,.48,abs(sun.y)))*smoothstep(.08,.3,daylight);
        float dayMix=smoothstep(.05,.7,daylight);
        vec3 lit=mix(vec3(.085,.10,.145),vec3(1.,.99,.97),dayMix);
        lit=mix(lit,mix(vec3(1.,.56,.36),vec3(1.,.74,.66),smoothstep(.0,-.12,sun.y)),lowSun*.85);
        vec3 shade=mix(vec3(.012,.016,.028),mix(vec3(.55,.61,.73),top,.12),dayMix);
        shade=mix(shade,bottom*.42+vec3(.05,.015,.07),lowSun*.8);
        float light=clamp(.74+.85*(lightFace-.5)+.9*(puff-.5)-.3*thick-.3*shadow-.1*(1.-dayMix),0.,1.);
        vec3 cotton=mix(shade,lit,light);
        // Thin rims glow when looking toward the sun.
        cotton+=sunCol*pow(alignment,5.)*(1.-thick)*sunVis*.55;
        cotton=mix(cotton,mix(vec3(.05,.07,.11),vec3(.29,.33,.39),daylight),clamp(.68*storm+.20*rain,0.,1.));
        // Distant clouds sink into the horizon haze.
        cotton=mix(cotton,bottom,(1.-smoothstep(.02,.2,elevation))*.38);
        clouds*=mix(.86,1.,daylight);
        clouds*=mix(.55,.97,storm);
        color=mix(color,cotton,clouds);
        veil=clouds;
      }
      float disk=smoothstep(.99958,.99976,alignment)*smoothstep(-.033,.045,sun.y);
      vec3 diskWhite=mix(vec3(1.,.46,.13),vec3(1.,.92,.68),smoothstep(.015,.32,sun.y));
      color=mix(color,diskWhite*2.8,disk*(1.-storm*.58)*(1.-.88*veil));
      float twilight=1.-smoothstep(.025,.25,abs(sun.y));
      color+=vec3(.32,.106,.04)*twilight*pow(alignment,8.)*(1.-smoothstep(.02,.54,elevation))*(1.-storm);
      color=mountainHorizon(color,normalize(horizonRay),cameraPosition.z+horizonRay.z);
      gl_FragColor=vec4(color,1.);
      #include <tonemapping_fragment>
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
