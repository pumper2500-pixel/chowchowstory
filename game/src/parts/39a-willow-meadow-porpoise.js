  const ccsCoastalAssets = "./coastal/";
  let ccsWillowPond = null;
  let ccsMeadowFlowers = null;

  async function ccsCoastalDecorLoad() {
    const [flowers, pond] = await Promise.allSettled([
      Po(ccsCoastalAssets + "meadow-flowers.glb"),
      Po(ccsCoastalAssets + "willow-pond.glb"),
    ]);
    if (flowers.status === "fulfilled") ccsMeadowFlowers = flowers.value.scene;
    else console.warn("Meadow flowers", flowers.reason);
    if (pond.status === "fulfilled") ccsWillowPond = pond.value.scene;
    else console.warn("Willow pond", pond.reason);
  }

  function ccsWillowWater(surface, reflectors) {
    const target = new qn(GE ? 192 : 320, GE ? 112 : 192);
    const reflection = new pc();
    const sky = new ae();
    reflection.background = sky;
    const soft = new Tc(x0.color, x0.groundColor, x0.intensity);
    const sun = new hr(ii.color, ii.intensity);
    reflection.add(soft, sun);
    for (const mesh of reflectors) {
      const copy = mesh.clone(false);
      copy.matrixAutoUpdate = false;
      copy.matrix.copy(mesh.matrixWorld);
      copy.castShadow = false;
      copy.receiveShadow = false;
      reflection.add(copy);
    }

    surface.geometry.computeBoundingBox();
    const center = surface.geometry.boundingBox.getCenter(new H()).applyMatrix4(surface.matrixWorld);
    const mirror = new Tn();
    const direction = new H();
    const lookAt = new H();
    const uniforms = {
      time: { value: 0 },
      night: { value: 0 },
      reflectedScene: { value: target.texture },
      reflectionProjection: { value: new Oe() },
      reflectionStrength: { value: 0 },
    };
    surface.name = "Willow pond water";
    surface.material = new Qt({
      uniforms,
      side: Ke,
      vertexShader: `
        uniform mat4 reflectionProjection;
        varying vec3 world;
        varying vec4 projected;
        void main(){
          vec4 p=modelMatrix*vec4(position,1.);
          world=p.xyz;
          projected=reflectionProjection*p;
          gl_Position=projectionMatrix*viewMatrix*p;
        }`,
      fragmentShader: `
        uniform float time, night, reflectionStrength;
        uniform sampler2D reflectedScene;
        varying vec3 world;
        varying vec4 projected;
        void main(){
          vec2 p=world.xz;
          float a=sin(dot(p,vec2(11.3,6.7))+time*1.68+sin(p.y*2.08-time*.48)*1.4);
          float b=sin(dot(p,vec2(-13.8,17.3))-time*2.44+sin(p.x*1.7)*1.8);
          float c=sin(dot(p,vec2(4.3,-7.8))+time*.89);
          vec2 ripple=vec2(a*.42+b*.23,c*.54-b*.32);
          vec3 V=normalize(cameraPosition-world);
          vec3 N=normalize(vec3(ripple.x*.055,1.,ripple.y*.055));
          float fresnel=.27+.62*pow(1.-max(dot(V,N),0.),2.7);
          vec2 uv=projected.xy/max(projected.w,.001)*.5+.5+ripple*.0038;
          vec3 mirrored=texture2D(reflectedScene,clamp(uv,vec2(.002),vec2(.998))).rgb;
          vec3 water=mix(vec3(.054,.079,.061),vec3(.019,.032,.046),night);
          water+=vec3(.012,.017,.014)*(a+b)*(.6-.3*night);
          vec3 color=mix(water,mirrored,fresnel*reflectionStrength);
          gl_FragColor=vec4(color,1.);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`,
    });
    let lastSample = -Infinity;
    surface.onBeforeRender = (renderer, scene, camera) => {
      uniforms.time.value = ccsSeaT;
      uniforms.night.value = ccsNightS;
      const visible = camera === Lt && camera.position.distanceToSquared(center) < 38 ** 2 && camera.position.y > center.y;
      uniforms.reflectionStrength.value = visible ? 1 : 0;
      const now = performance.now();
      if (!visible || now - lastSample < (GE ? 92 : 56)) return;
      lastSample = now;
      camera.getWorldDirection(direction);
      mirror.position.copy(camera.position);
      mirror.position.y = 2 * center.y - camera.position.y;
      lookAt.copy(camera.position).add(direction);
      lookAt.y = 2 * center.y - lookAt.y;
      mirror.up.set(0, -1, 0);
      mirror.lookAt(lookAt);
      mirror.projectionMatrix.copy(camera.projectionMatrix);
      mirror.updateMatrixWorld(true);
      uniforms.reflectionProjection.value.multiplyMatrices(mirror.projectionMatrix, mirror.matrixWorldInverse);
      sky.copy(h0.bottom.value).lerp(h0.top.value,.22).multiplyScalar(0.63);
      soft.color.copy(x0.color);
      soft.groundColor.copy(x0.groundColor);
      soft.intensity = x0.intensity;
      sun.color.copy(ii.color);
      sun.intensity = ii.intensity;
      sun.position.copy(sd).multiplyScalar(30);
      const previous = renderer.getRenderTarget();
      const clear = renderer.autoClear;
      try {
        renderer.autoClear = true;
        renderer.setRenderTarget(target);
        renderer.render(reflection,mirror);
      } finally {
        renderer.setRenderTarget(previous);
        renderer.autoClear = clear;
      }
    };
  }

  function ccsWillowPondPlace() {
    if (!ccsWillowPond) return;
    // This clearing is kept open by the park's existing tree placement rules.
    ccsWillowPond.name = "Willow pond";
    // Raise the modeled water above the park terrain, which runs underneath its basin.
    ccsWillowPond.position.set(Hi.x, 0.53, Hi.z);
    ccsWillowPond.scale.setScalar(1.08);
    // Face the original clearing towards the existing photo spot.
    ccsWillowPond.rotation.y = -Math.PI / 2;
    const reflectors = [];
    let water;
    ccsWillowPond.traverse((mesh) => {
      if (!mesh.isMesh) return;
      const material = mesh.material.name;
      const tree = material === "Bark" || material === "Leaves";
      if (tree) {
        reflectors.push(mesh);
        mesh.geometry.deleteAttribute("tangent");
      }
      if (material === "material_3") water = mesh;
      mesh.castShadow = tree && !GE;
      mesh.receiveShadow = material !== "material_3";
    });
    K.add(ccsWillowPond);
    ccsWillowPond.updateMatrixWorld(true);
    if (water) ccsWillowWater(water, reflectors);
    // The model is a raised pond diorama. Keep the grass around it walkable.
    pt.push({ x: Hi.x, z: Hi.z, hw: 5.45, hd: 5.55 });

    const sign = new J();
    sign.position.set(Hi.x - 1.35, 0, Hi.z + 6.1);
    const post = new R(new ee(0.08, 0.91, 0.08), Ae(0x765238, 0.9));
    const board = new R(new Te(1.42, 0.43), new be({
      map: ei("มุมถ่ายรูปริมบ่อ", 0xfff0c9, 0x3b5d42, 320, 104),
      side: Ke,
    }));
    post.position.y = 0.455;
    board.position.set(0, 0.84, 0.045);
    sign.add(post, board);
    K.add(sign);
  }

  function ccsWillowPhotoPrompt(pos) {
    if (!ccsWillowPond || !ccsWillowPond.parent || Se) return false;
    if (Math.hypot(pos.x - Hi.x, pos.z - (Hi.z + 6.45)) > 1.45) return false;
    nt("📷 นั่งถ่ายรูปริมบ่อต้นหลิว", () => {
      ccsActPose("sit", 2.2);
      ccsSnapSoon(`${pl[0]?.name ?? "ข้าวต้ม"} ที่บ่อต้นหลิว`, 0.45);
    });
    return true;
  }

  function ccsMeadowPlant(sample) {
    if (!ccsMeadowFlowers) return;
    const variants = [];
    ccsMeadowFlowers.traverse((mesh) => {
      if (mesh.isMesh) variants.push(mesh);
    });
    if (!variants.length) return;

    const target = GE ? 300 : 560;
    const groups = Array.from({ length: variants.length }, () => []);
    const variantOrder = Array.from({ length: variants.length }, (_, index) => index);
    for (let index = variantOrder.length - 1; index > 0; index--) {
      const other = Math.floor(Math.random() * (index + 1));
      [variantOrder[index], variantOrder[other]] = [variantOrder[other], variantOrder[index]];
    }
    let placed = 0;
    for (let attempt = 0; attempt < target * 4 && placed < target; attempt++) {
      const point = sample();
      if (!point || pt.some(({ x, z, hw, hd }) =>
        Math.abs(point.x - x) < hw + 0.35 && Math.abs(point.z - z) < hd + 0.35
      )) continue;
      groups[variantOrder[placed % variants.length]].push(point);
      placed++;
    }
    const transform = new J();
    const meadow = new J();
    meadow.name = "Meadow flowers";
    variants.forEach((variant, index) => {
      const points = groups[index];
      if (!points.length) return;
      const flowers = new di(variant.geometry, variant.material, points.length);
      flowers.name = variant.name;
      points.forEach((point, instance) => {
        transform.position.set(point.x, 0.012, point.z);
        transform.rotation.y = Math.random() * Math.PI * 2;
        transform.scale.setScalar(0.26 + Math.random() * 0.28);
        transform.updateMatrix();
        flowers.setMatrixAt(instance, transform.matrix);
      });
      flowers.computeBoundingSphere();
      meadow.add(flowers);
    });
    K.add(meadow);
  }

  const ccsPorpoiseRanges = [[8, 40], [-45, -8], [-38, -11]];
  let ccsPorpoises = [];
  let ccsPorpoiseRequest = null;
  let ccsPorpoiseRetryAt = 0;

  function ccsPorpoiseTarget(animal) {
    const [minX, maxX] = animal.range;
    animal.target.set(minX + Math.random() * (maxX - minX), 0, Rt + 10 + Math.random() * 28);
  }

  function ccsPorpoiseLoad() {
    if (ccsPorpoiseRequest || ccsPorpoises.length || performance.now() < ccsPorpoiseRetryAt) return;
    ccsPorpoiseRequest = Po(ccsCoastalAssets + "harbor-porpoise.glb").then(({ scene, animations }) => {
      const clip = animations.find((animation) => animation.name === "Swim");
      if (!clip) throw new Error("Harbor porpoise swim animation is missing");
      const pod = ccsPorpoiseRanges.map((range, index) => {
        // The GLB's head faces +Z. _3 clones each skeleton so its swim cycle has its own phase.
        const { root, mixer } = _3({ scene, clip }, null, 1.35 + index * 0.12, 0.85 + Math.random() * 0.25);
        const period = 8 + Math.random() * 6;
        const animal = {
          root, mixer, range, period, phase: Math.random() * period, target: new H(),
          yaw: 0, speed: 1.5 + Math.random() * 0.55, depth: 0.72,
        };
        root.name = "Harbor porpoise " + (index + 1);
        ccsPorpoiseTarget(animal);
        root.position.copy(animal.target).setY(Ph - animal.depth);
        ccsPorpoiseTarget(animal);
        animal.yaw = Math.atan2(animal.target.x - root.position.x, animal.target.z - root.position.z);
        root.rotation.y = animal.yaw;
        root.visible = false;
        return animal;
      });
      ccsPorpoises = pod;
      K.add(...pod.map(({ root }) => root));
    }).catch((error) => {
      ccsPorpoiseRetryAt = performance.now() + 30000;
      console.warn("Harbor porpoise", error);
    }).finally(() => {
      ccsPorpoiseRequest = null;
    });
  }

  function ccsPorpoiseTick(dt) {
    const player = Le[0]?.pos;
    const nearSea = player && !Se && player.z > Rt - 32;
    if (nearSea) ccsPorpoiseLoad();
    for (const animal of ccsPorpoises) {
      const { root, target, mixer, range } = animal;
      root.visible = Boolean(nearSea);
      if (!nearSea) continue;
      const pos = root.position;
      const dx = target.x - pos.x;
      const dz = target.z - pos.z;
      if (Math.hypot(dx, dz) < 2.6) ccsPorpoiseTarget(animal);
      const bearing = Math.atan2(target.x - pos.x, target.z - pos.z);
      const delta = Math.atan2(Math.sin(bearing - animal.yaw), Math.cos(bearing - animal.yaw));
      // Slow while turning, so repeated nearby waypoints cannot push an animal outside its bay.
      const speed = animal.speed * (1 - Math.min(0.58, Math.abs(delta) * 0.28));
      animal.yaw += Math.max(-dt * 0.85, Math.min(dt * 0.85, delta));
      pos.x = Math.max(range[0] - 1, Math.min(range[1] + 1, pos.x + Math.sin(animal.yaw) * speed * dt));
      pos.z = Math.max(Rt + 9, Math.min(Rt + 39, pos.z + Math.cos(animal.yaw) * speed * dt));
      animal.phase = (animal.phase + dt) % animal.period;
      const breathe = Math.max(0, 1 - Math.abs(animal.phase - animal.period / 2) / 1.65);
      const arch = breathe * breathe * (3 - 2 * breathe);
      const depth = 0.86 + 0.2 * Math.sin(animal.phase / animal.period * Math.PI * 2);
      const y = Math.max(Lc(pos.z) + 0.42, Ph - depth * (1 - arch) - 0.035 * arch);
      const pitch = Math.atan2(pos.y - y, Math.max(0.001, speed * dt));
      const turn = Math.max(-0.22, Math.min(0.22, -delta * 0.24));
      root.rotation.set(
        root.rotation.x + (Math.max(-0.34, Math.min(0.34, pitch)) - root.rotation.x) * Math.min(1, dt * 5),
        animal.yaw,
        root.rotation.z + (turn - root.rotation.z) * Math.min(1, dt * 4),
        "YXZ",
      );
      pos.y = y;
      mixer.update(dt);
    }
  }
