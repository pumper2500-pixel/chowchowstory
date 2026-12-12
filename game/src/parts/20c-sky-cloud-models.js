  // v261: เมฆจากโมเดล volume 4 แบบ (4 Free Clouds) เรนเดอร์ไว้ล่วงหน้าเป็นภาพ แล้วสุ่มวางบนท้องฟ้า
  // ภาพ cloud_sprites.png เก็บแสงแยกช่อง: R = แดดส่องด้านหน้า, G = แดดย้อนจากด้านหลัง, B = แสงฟ้า, A = ความทึบ
  const CCS_CLOUD_KINDS = [
    { v0: .85547, v1: 1, asp: 3.4595, w: [210, 300], n: 3 },    // Cumulus
    { v0: .42969, v1: .85156, asp: 1.1852, w: [130, 185], n: 2 }, // Cumulus Congestus
    { v0: .24121, v1: .42578, asp: 2.709, w: [220, 310], n: 3 }, // Altocumulus
    { v0: .13379, v1: .2373, asp: 4.8302, w: [250, 360], n: 2 }, // Stratocumulus
  ];
  const CCS_CLOUD_SPAN = 1300, CCS_CLOUD_COUNT = 30;
  let ccsCloudModels = null;
  function ccsMakeCloudModels(scene, sky) {
    const image = new Image(), atlas = new ut(image);
    atlas.colorSpace = "";
    atlas.generateMipmaps = true;
    image.onload = () => { atlas.needsUpdate = true; };
    image.src = window.__IMG.cloud_sprites;
    const plane = new Te(1, 1); plane.translate(0, .5, 0);
    const geo = new zu();
    geo.index = plane.index;
    geo.setAttribute("position", plane.getAttribute("position"));
    geo.setAttribute("uv", plane.getAttribute("uv"));
    const n = CCS_CLOUD_COUNT;
    const aCenter = new eo(new Float32Array(n * 3), 3), aSize = new eo(new Float32Array(n * 2), 2);
    const aUV = new eo(new Float32Array(n * 2), 2), aSeed = new eo(new Float32Array(n * 2), 2);
    for (const a of [aCenter, aSize, aUV, aSeed]) a.setUsage?.(35048);
    geo.setAttribute("iCenter", aCenter); geo.setAttribute("iSize", aSize);
    geo.setAttribute("iUV", aUV); geo.setAttribute("iSeed", aSeed);
    geo.instanceCount = n;
    // สุ่มแบบกระจายตัว: แบ่งพื้นที่เป็นช่อง แล้วสุ่มตำแหน่งในแต่ละช่อง ก้อนเมฆจะไม่กองรวมกัน
    const pool = []; CCS_CLOUD_KINDS.forEach((k, i) => { for (let j = 0; j < k.n; j++) pool.push(i); });
    const cells = Math.ceil(Math.sqrt(n)), cell = CCS_CLOUD_SPAN / cells, list = [];
    const order = [...Array(cells * cells).keys()].sort(() => Math.random() - .5);
    for (let i = 0; i < n; i++) {
      const c = order[i], kind = CCS_CLOUD_KINDS[pool[Math.floor(Math.random() * pool.length)]];
      const width = kind.w[0] + Math.random() * (kind.w[1] - kind.w[0]);
      list.push({
        x: ((c % cells) + .15 + Math.random() * .7) * cell, z: (Math.floor(c / cells) + .15 + Math.random() * .7) * cell,
        y: 78 + Math.random() * 26, w: width * (Math.random() < .5 ? -1 : 1), h: width / kind.asp,
        v0: kind.v0, v1: kind.v1, seed: Math.random(), tint: Math.random(), d: 0, rx: 0, rz: 0,
      });
    }
    const mat = new Qt({
      transparent: true, depthWrite: false, depthTest: true, fog: false,
      uniforms: {
        atlas: { value: atlas }, sunDir: sky.sunDir, sunCol: sky.sunCol, top: sky.top, bottom: sky.bottom,
        daylight: sky.daylight, storm: sky.storm, rain: sky.rain, cloudCover: sky.cloudCover,
      },
      vertexShader: `
        attribute vec3 iCenter; attribute vec2 iSize, iUV, iSeed;
        varying vec2 vUv; varying vec3 vRay; varying float vDist, vSeed, vTint;
        void main(){
          vUv=vec2(iSize.x<0.?1.-uv.x:uv.x, mix(iUV.x,iUV.y,uv.y));
          vec4 mv=viewMatrix*vec4(iCenter,1.);
          mv.xy+=vec2((position.x)*abs(iSize.x),position.y*iSize.y);
          vRay=iCenter-cameraPosition; vDist=length(vRay.xz);
          vSeed=iSeed.x; vTint=iSeed.y;
          gl_Position=projectionMatrix*mv;
        }`,
      fragmentShader: `
        uniform sampler2D atlas;
        uniform vec3 sunDir, sunCol, top, bottom;
        uniform float daylight, storm, rain, cloudCover;
        varying vec2 vUv; varying vec3 vRay; varying float vDist, vSeed, vTint;
        void main(){
          vec4 t=texture2D(atlas,vUv);
          float alpha=t.a;
          // ซ่อนบางก้อนในวันฟ้าใส และเพิ่มให้ครบในวันเมฆมาก
          alpha*=smoothstep(vSeed-.08,vSeed+.08,(cloudCover-.4)*1.6+.3+storm);
          // จางเมื่ออยู่ไกลสุดขอบ หรือเกือบตรงหัว
          alpha*=(1.-smoothstep(540.,645.,vDist))*smoothstep(60.,140.,vDist);
          if(alpha<.004)discard;
          vec3 sl=pow(t.rgb,vec3(2.2));
          vec3 sun=normalize(sunDir), ray=normalize(vRay);
          float facing=dot(ray,sun);
          float direct=mix(sl.r,sl.g*1.25,smoothstep(-.15,.7,facing));
          float dayMix=smoothstep(.05,.7,daylight);
          float sunUp=smoothstep(-.05,.1,sun.y)*(1.-.82*storm)*(1.-.5*rain);
          vec3 amb=mix(vec3(.018,.024,.04),mix(vec3(.5,.57,.7),mix(top,bottom,.55),.35),dayMix);
          vec3 col=direct*sunCol*sunUp*1.45+sl.b*amb*(1.+.15*vTint);
          // แสงจันทร์ตอนกลางคืน
          col+=sl.r*vec3(.05,.062,.09)*(1.-dayMix);
          // แสงเย็นอมชมพูหลังพระอาทิตย์ตก
          float dusk=(1.-smoothstep(0.,.3,abs(sun.y)))*(1.-sunUp)*smoothstep(.04,.3,daylight);
          col+=sl.b*vec3(.55,.3,.32)*dusk*.6;
          col=mix(col,vec3(dot(col,vec3(.33)))*.48,clamp(.9*storm+.3*rain,0.,1.));
          col=mix(col,bottom,smoothstep(220.,640.,vDist)*.55);
          gl_FragColor=vec4(col,alpha);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`,
    });
    const mesh = new R(geo, mat);
    mesh.frustumCulled = false;
    mesh.renderOrder = 10001;
    mesh.name = "Sky cloud models";
    scene.add(mesh);
    ccsCloudModels = { mesh, list, aCenter, aSize, aUV, aSeed };
    ccsCloudInfo.mode = "procedural-sky+cloud-models";
  }
  function ccsCloudModelsTick(cam, offset) {
    const m = ccsCloudModels; if (!m) return;
    const S = CCS_CLOUD_SPAN, half = S / 2, cx = cam.x, cz = cam.z;
    // ลมพัดเมฆไปทางเดียวกับชั้นเมฆบนฟ้า (ค่า offset ของ shader เป็นหน่วยระนาบ ~ 1 หน่วย = 45 เมตรที่ความสูงเมฆ)
    const ox = offset.x * 45, oz = offset.z * 45;
    for (const c of m.list) {
      c.rx = ((((c.x + ox - cx) % S) + S + half) % S) - half;
      c.rz = ((((c.z + oz - cz) % S) + S + half) % S) - half;
      c.d = c.rx * c.rx + c.rz * c.rz;
    }
    m.list.sort((a, b) => b.d - a.d);
    const C = m.aCenter.array, Z = m.aSize.array, U = m.aUV.array, E = m.aSeed.array;
    m.list.forEach((c, i) => {
      C[i * 3] = cx + c.rx; C[i * 3 + 1] = c.y; C[i * 3 + 2] = cz + c.rz;
      Z[i * 2] = c.w; Z[i * 2 + 1] = c.h; U[i * 2] = c.v0; U[i * 2 + 1] = c.v1;
      E[i * 2] = c.seed; E[i * 2 + 1] = c.tint;
    });
    m.aCenter.needsUpdate = m.aSize.needsUpdate = m.aUV.needsUpdate = m.aSeed.needsUpdate = true;
  }
