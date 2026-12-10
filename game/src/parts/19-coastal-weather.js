  const ccsCloudFragment = `
    uniform vec3 top, bottom, sunDir, sunCol;
    uniform float clock, storm, rain, daylight, cloudCover, skyDetail;
    uniform float shorelineZ;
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
      float f=0., w=.54;
      for(int i=0;i<4;i++){
        f+=w*noise2(p);
        p=mat2(1.68,1.24,-1.24,1.68)*p;
        w*=.48;
      }
      return f;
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
      float h=clamp(elevation*2.15+.035,0.,1.);
      vec3 color=mix(bottom,top,pow(h,.61));
      float alignment=max(0.,dot(dir,sun));
      float sunVis=smoothstep(-.075,.11,sun.y)*daylight*(1.-.86*storm);
      color+=sunCol*(pow(alignment,26.)*.31+pow(alignment,160.)*.45)*sunVis;
      color+=sunCol*smoothstep(.99948,.99980,alignment)*sunVis*2.1;
      if(dir.y>.011){
        vec2 wind=vec2(clock*.012,clock*.006);
        vec2 plane=dir.xz/(dir.y+.21)*1.55+wind+vec2(15.4,8.1);
        float cover=mix(.68,.39,storm*.87)+.06*(1.-cloudCover);
        float density=fbm(plane);
        float cloud=smoothstep(cover,cover+.12,density);
        float detail=fbm(plane+normalize(sun.xz+vec2(.001))* .18);
        float shadeAmount=smoothstep(0.,.3,density-cover)*.62+max(0.,density-detail)*1.2;
        vec3 cool=mix(vec3(.075,.12,.21),vec3(.47,.58,.68),daylight);
        vec3 lit=mix(vec3(.19,.25,.38),vec3(.97,.985,1.),daylight);
        lit=mix(lit,vec3(.92,.57,.34),sunVis*(1.-smoothstep(.03,.30,sun.y))*.64);
        vec3 cloudColor=mix(lit,cool,clamp(shadeAmount+.24*storm,0.,1.));
        cloudColor=mix(cloudColor,mix(vec3(.069,.11,.18),vec3(.28,.34,.40),daylight),storm*.65+rain*.18);
        color=mix(color,cloudColor,cloud*smoothstep(.011,.14,dir.y)*mix(.97,.92,storm));
        if(skyDetail>.5){
          float high=fbm(plane*vec2(.68,1.52)+vec2(37.3,clock*.003));
          color=mix(color,lit,smoothstep(.65,.88,high)*smoothstep(.04,.32,dir.y)*.19*(1.-storm));
        }
      }
      float disk=smoothstep(.99958,.99976,alignment)*smoothstep(-.033,.045,sun.y);
      vec3 diskWhite=mix(vec3(1.,.46,.13),vec3(1.,.92,.68),smoothstep(.015,.32,sun.y));
      color=mix(color,diskWhite*2.8,disk*(1.-storm*.58));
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
