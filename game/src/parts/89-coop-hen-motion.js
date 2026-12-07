  const ccsHenPoseNames = ["head", "peck", "look", "leftStep", "rightStep", "wings", "settle", "leftRake", "rightRake"];
  let ccsHenGeometry;
  function ccsPrepareHen() {
    if (ccsHenGeometry || !LE) return ccsHenGeometry;
    let source;
    LE.updateMatrixWorld(true);
    LE.traverse((object) => { if (object.isMesh && !source) source = object; });
    if (!source) return null;
    const geometry = source.geometry.clone();
    const attr = geometry.getAttribute("position"), vertex = new H();
    const points = new Float32Array(attr.count * 3);
    for (let i = 0; i < attr.count; i++) {
      vertex.fromBufferAttribute(attr, i).applyMatrix4(source.matrixWorld);
      vertex.toArray(points, i * 3);
    }
    geometry.setAttribute("position", new Je(points, 3));
    geometry.computeBoundingBox();
    const bounds = geometry.boundingBox, center = bounds.getCenter(new H());
    const scale = 0.72 / (bounds.max.y - bounds.min.y);
    geometry.translate(-center.x, -bounds.min.y, -center.z);
    geometry.scale(scale, scale, scale);
    geometry.deleteAttribute("normal");
    geometry.computeVertexNormals();
    const shoulders = 0.22, neck = 0.40;
    const smooth = (low, high, v) => {
      const u = Math.max(0, Math.min(1, (v - low) / (high - low)));
      return u * u * (3 - 2 * u);
    };
    const posePositions = ccsHenPoseNames.map(() => points.slice());
    for (let i = 0; i < points.length; i += 3) {
      const x = points[i], y = points[i + 1], z = points[i + 2], side = Math.sign(x);
      const head = smooth(0.34, 0.57, y) * smooth(-0.08, 0.16, z);
      const feet = 1 - smooth(0.045, 0.22, y);
      const wing = smooth(0.078, 0.24, Math.abs(x)) * smooth(0.10, 0.25, y) * (1 - smooth(0.42, 0.55, y));
      posePositions[0][i + 2] += 0.068 * head;
      posePositions[0][i + 1] += 0.012 * head;
      const bend = 1.24 * head, dy = y - neck, dz = z - 0.065;
      posePositions[1][i + 1] = neck + dy * Math.cos(bend) - dz * Math.sin(bend) - 0.095 * head;
      posePositions[1][i + 2] = 0.065 + dy * Math.sin(bend) + dz * Math.cos(bend) + 0.053 * head;
      const turn = 0.66 * head;
      posePositions[2][i] = x * Math.cos(turn) + dz * Math.sin(turn);
      posePositions[2][i + 2] = 0.065 + dz * Math.cos(turn) - x * Math.sin(turn);
      const foot = side < 0 ? posePositions[3] : posePositions[4];
      foot[i + 1] += 0.059 * feet;
      foot[i + 2] += 0.102 * feet;
      const rake = side < 0 ? posePositions[7] : posePositions[8];
      rake[i + 1] += 0.032 * feet;
      rake[i + 2] -= 0.09 * feet;
      posePositions[5][i] += side * 0.245 * wing;
      posePositions[5][i + 1] += (0.16 + Math.max(0, y - shoulders) * 0.38) * wing;
      posePositions[5][i + 2] -= 0.083 * wing;
      posePositions[6][i + 1] -= 0.092 * smooth(0.09, 0.42, y);
      posePositions[6][i] *= 1 + 0.05 * smooth(0.12, 0.37, y);
    }
    const normals = geometry.clone();
    geometry.morphAttributes.position = posePositions.map((pose, i) => {
      const a = new Je(pose, 3);
      a.name = ccsHenPoseNames[i];
      return a;
    });
    geometry.morphAttributes.normal = geometry.morphAttributes.position.map((attribute) => {
      normals.setAttribute("position", attribute);
      normals.computeVertexNormals();
      return normals.getAttribute("normal").clone();
    });
    normals.dispose();
    geometry.computeBoundingSphere();
    ccsHenGeometry = { geometry, material: source.material };
    return ccsHenGeometry;
  }
  const ccsHenActions = [
    { name: "peck", min: 1.05, max: 2.05 },
    { name: "look", min: 1.2, max: 2.9 },
    { name: "scratch", min: 0.85, max: 1.45 },
    { name: "ruffle", min: 0.72, max: 0.94 },
    { name: "preen", min: 1.0, max: 1.65 },
    { name: "rest", min: 2.2, max: 4.0 },
  ];
  function ccsHenChooseAction(hen) {
    const previous = hen.action?.name, roll = Math.random();
    let choice = ccsHenActions[roll < 0.38 ? 0 : roll < 0.60 ? 1 : roll < 0.74 ? 2 : roll < 0.82 ? 3 : roll < 0.91 ? 4 : 5];
    if (choice.name === previous) choice = ccsHenActions[(ccsHenActions.indexOf(choice) + 1) % ccsHenActions.length];
    hen.action = choice;
    hen.actionT = 0;
    hen.actionDuration = choice.min + Math.random() * (choice.max - choice.min);
    hen.actionSide = Math.random() < 0.5 ? -1 : 1;
    hen.wait = hen.actionDuration;
  }
  function ccsHenAnimate(hen, dt, mode, speed = 0) {
    const step = hen.step ?? 0;
    const pose = hen.g.userData.henMesh?.morphTargetInfluences;
    const weights = hen.henWeights ?? (hen.henWeights = new Float32Array(ccsHenPoseNames.length));
    weights.fill(0);
    let pitch = 0, roll = 0, lift = 0;
    if (mode === "walk") {
      hen.step = (step + dt * (2 + speed * 6.5)) % (Math.PI * 2);
      const gait = Math.sin(hen.step);
      weights[0] = Math.sin(hen.step * 2 - 0.7) * 0.65;
      weights[3] = Math.max(0, gait) ** 2;
      weights[4] = Math.max(0, -gait) ** 2;
      pitch = Math.sin(hen.step * 2) * 0.035;
      roll = gait * 0.047;
      lift = (1 - Math.cos(hen.step * 2)) * 0.008;
    } else if (mode === "lay") {
      weights[6] = 0.87;
      weights[5] = 0.09 + 0.07 * Math.sin(hen.t * 13);
      pitch = -0.08;
      roll = Math.sin(hen.t * 9) * 0.036;
    } else if (hen.action) {
      const t = hen.actionT = (hen.actionT ?? 0) + dt;
      const envelope = Math.max(0, Math.min(1, t * 6, (hen.actionDuration - t) * 7));
      const side = hen.actionSide;
      if (hen.action.name === "peck") {
        const peck = Math.max(0, Math.sin(t * 16 - 0.7)) ** 2 * envelope;
        weights[1] = peck;
        pitch = peck * 0.27;
      } else if (hen.action.name === "look") {
        weights[2] = side * Math.sin(t * 2.8) * envelope;
        weights[0] = 0.15 * envelope;
        roll = side * Math.sin(t * 2.8) * 0.06 * envelope;
      } else if (hen.action.name === "scratch") {
        const rake = Math.max(0, Math.sin(t * 18)) ** 2 * envelope;
        weights[side < 0 ? 7 : 8] = rake * 0.94;
        weights[0] = 0.32 * envelope;
        roll = side * -0.13 * envelope;
        pitch = 0.07 * envelope;
      } else if (hen.action.name === "ruffle") {
        weights[5] = (0.36 + 0.57 * (0.5 + 0.5 * Math.sin(t * 37))) * envelope;
        weights[6] = 0.32 * envelope;
        roll = Math.sin(t * 25) * 0.11 * envelope;
        lift = Math.sin(t * 18) ** 2 * 0.022 * envelope;
      } else if (hen.action.name === "preen") {
        weights[2] = side * 0.85 * envelope;
        weights[1] = (0.27 + 0.20 * Math.sin(t * 12) ** 2) * envelope;
        roll = side * 0.09 * envelope;
      } else if (hen.action.name === "rest") {
        weights[6] = (0.76 + 0.07 * Math.sin(t * 3)) * envelope;
        weights[0] = Math.sin(t * 3) * 0.07 * envelope;
      }
    }
    const blend = 1 - Math.exp(-dt * 16);
    if (pose) for (let i = 0; i < weights.length; i++) pose[i] += (weights[i] - pose[i]) * blend;
    hen.g.rotation.x += (pitch - hen.g.rotation.x) * blend;
    hen.g.rotation.z += (roll - hen.g.rotation.z) * blend;
    hen.lift = (hen.lift ?? 0) + (lift - (hen.lift ?? 0)) * blend;
    hen.g.position.set(hen.pos.x, hen.lift, hen.pos.z);
  }
