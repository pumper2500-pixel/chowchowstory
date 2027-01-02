  const ccsCoastalAssets = "./coastal/";
  let ccsMeadowFlowers = null;

  async function ccsCoastalDecorLoad() {
    try {
      ccsMeadowFlowers = (await Po(ccsCoastalAssets + "meadow-flowers.glb")).scene;
    } catch (error) {
      console.warn("Meadow flowers", error);
    }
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
      if (!point || (point.x>od.x-18 && point.x<od.x+3 && Math.abs(point.z-od.z-.6)<1.95) || pt.some(({ x, z, hw, hd }) =>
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
      // Check the lawn mask at the root and the edges, in world space, after paving has loaded.
      const lawnMaterial = src => {
        const mat=src.clone();
        mat.customProgramCacheKey=()=>"meadow-lawn402";
        mat.onBeforeCompile=shader=>{
          shader.uniforms.meadowA=grU.gM1;shader.uniforms.meadowB=grU.gM2;
          shader.vertexShader="uniform sampler2D meadowA,meadowB;\n"+shader.vertexShader.replace("#include <project_vertex>",`
            #include <project_vertex>
            vec2 root402=(modelMatrix*instanceMatrix[3]).xz;
            float lawn402=1.;
            for(int j402=0;j402<5;j402++){
              vec2 p402=root402+(j402==0?vec2(0.):vec2(j402<3?.24:-.24,mod(float(j402),2.)>.5?.24:-.24));
              vec2 uv402=(p402-vec2(${grs.X0}.0,${grs.Z0}.0))/vec2(${grs.X1-grs.X0}.0,${grs.Z1-grs.Z0}.0);
              lawn402=min(lawn402,max(textureLod(meadowA,uv402,0.).r,textureLod(meadowB,uv402,0.).r));
            }
            if(lawn402<.82)gl_Position=vec4(2.,2.,2.,1.);
          `);
        };
        return mat;
      };
      const flowers = new di(variant.geometry, Array.isArray(variant.material)?variant.material.map(lawnMaterial):lawnMaterial(variant.material), points.length);
      flowers.userData.grassOK=true;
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

  const ccsPorpoiseRanges = [[11, 40], [-45, -13], [-38, -15]];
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
      pos.z = Math.max(Rt + 9 + ccsEbb.ls.value, Math.min(Rt + 39 + ccsEbb.ls.value, pos.z + Math.cos(animal.yaw) * speed * dt));
      animal.phase = (animal.phase + dt) % animal.period;
      const breathe = Math.max(0, 1 - Math.abs(animal.phase - animal.period / 2) / 1.65);
      const arch = breathe * breathe * (3 - 2 * breathe);
      const depth = 0.86 + 0.2 * Math.sin(animal.phase / animal.period * Math.PI * 2);
      { const pushedP = pierClear(pos, 1.25), esc = typeof ccsSeaUnstick == "function" && ccsSeaUnstick(animal, pos, pushedP, dt, target);
        esc && target.set(Math.max(range[0], Math.min(range[1], esc.x)), 0, Math.min(Rt + 38, esc.z)); }   // v334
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
