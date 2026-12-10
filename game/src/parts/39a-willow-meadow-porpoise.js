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

  function ccsWillowPondPlace() {
    if (!ccsWillowPond) return;
    // This clearing is kept open by the park's existing tree placement rules.
    ccsWillowPond.name = "Willow pond";
    // Raise the modeled water above the park terrain, which runs underneath its basin.
    ccsWillowPond.position.set(Hi.x, 0.53, Hi.z);
    ccsWillowPond.scale.setScalar(1.08);
    ccsWillowPond.traverse((mesh) => {
      if (!mesh.isMesh) return;
      mesh.castShadow = /Pond_(Willows|Canopy)/.test(mesh.name + mesh.parent?.name);
      mesh.receiveShadow = true;
    });
    K.add(ccsWillowPond);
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
