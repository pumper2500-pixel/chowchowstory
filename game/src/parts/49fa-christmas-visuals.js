  function ccsFirSpray() {
    const vertices = [];
    const triangle = (...points) => points.forEach((point) => vertices.push(...point));
    for (let row = 0; row < 12; row++) {
      const z = row / 13;
      const width = 0.24 * (1 - z) * (0.88 + 0.12 * Math.sin(row * 2.5));
      const y = -0.12 * z * z;
      for (const side of [-1, 1]) {
        for (let needle = 0; needle < 4; needle++) {
          const start = z + needle * 0.017;
          const tipX = side * width * (0.68 + needle * 0.105);
          const tipZ = start + 0.19 * (1 - z) + 0.045;
          const tipY = y + Math.sin(row * 3 + needle) * 0.039;
          triangle([0, y, start], [side * 0.024, y - 0.025, start + 0.06], [tipX, tipY, tipZ]);
          triangle([0, y, start], [side * 0.025, y + 0.037, start + 0.045], [tipX, tipY, tipZ]);
        }
      }
    }
    triangle([-0.03, 0, 0], [0.03, 0, 0], [0, -0.12, 1.02]);
    const geometry = new qe();
    geometry.setAttribute("position", new Je(new Float32Array(vertices), 3));
    geometry.computeVertexNormals();
    return geometry;
  }
  function ccsBuildChristmasTree(D, center) {
    const tree = new J();
    tree.position.set(center.x, b4(center.x, center.z), center.z);
    D.g.add(tree);
    let seed = 21920;
    const random = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);
    const fir = new X({ color: 0xffffff, roughness: 0.94, side: Ke });
    const snow = new X({ color: 0xf1f7fc, roughness: 0.91 });
    const bark = new X({ color: 0x583b2a, roughness: 1 });
    const gold = new X({ color: 0xffc560, metalness: 0.45, roughness: 0.29, emissive: 0x713800, emissiveIntensity: 0.23 });
    const add = (geometry, material, x, y, z) => {
      const mesh = new R(geometry, material);
      mesh.position.set(x, y, z);
      tree.add(mesh);
      return mesh;
    };
    const dummy = new J(), color = new ae();
    const instance = (mesh, index, x, y, z, sx, sy, sz, yaw, pitch = 0) => {
      dummy.position.set(x, y, z);
      dummy.rotation.set(pitch, yaw, 0, "YXZ");
      dummy.scale.set(sx, sy, sz);
      dummy.updateMatrix();
      mesh.setMatrixAt(index, dummy.matrix);
    };
    add(new re(0.045, 0.18, 4.0, 11), bark, 0, 2.0, 0);
    const layers = 14;
    const branches = new di(ccsFirSpray(), fir, layers * 12 * 3);
    const caps = new di(new we(1, 9, 6), snow, layers * 12);
    const snowGround = new di(new we(1, 12, 8), snow, 16);
    const greens = [0x1a4b36, 0x285c3e, 0x336b46, 0x3e7851, 0x24553a];
    let branchIndex = 0, capIndex = 0;
    for (let row = 0; row < layers; row++) {
      const height = 0.48 + row * 0.267;
      const radius = 1.93 * Math.pow(1 - row / (layers + 0.35), 0.87);
      for (let slot = 0; slot < 12; slot++) {
        const angle = slot * Math.PI / 6 + row * 0.39 + (random() - 0.5) * 0.19;
        const length = radius * (0.83 + random() * 0.22);
        const y = height + (random() - 0.5) * 0.13;
        for (const fork of [-1, 0, 1]) {
          const offset = fork === 0 ? 0 : 0.29 * length;
          const forkLength = fork === 0 ? length : length * (0.50 + random() * 0.18);
          instance(branches, branchIndex, Math.sin(angle) * offset, y - Math.abs(fork) * 0.055, Math.cos(angle) * offset,
            forkLength * 0.9, Math.max(0.23, forkLength * 0.85), forkLength, angle + fork * 0.45, 0.015 + random() * 0.19);
          branches.setColorAt(branchIndex++, color.set(greens[Math.floor(random() * greens.length)]));
        }
        if ((slot + row) % 3 !== 0) {
          const r = length * (0.49 + 0.1 * random());
          instance(caps, capIndex++, Math.sin(angle) * r, y - 0.008, Math.cos(angle) * r,
            Math.max(0.042, length * 0.098), 0.028 + random() * 0.032, length * 0.27, angle, 0.09);
        }
      }
    }
    branches.count = branchIndex;
    caps.count = capIndex;
    branches.receiveShadow = caps.receiveShadow = true;
    for (let i = 0; i < 16; i++) {
      const angle = i * 2.4, r = 1.75 * Math.sqrt(i / 16);
      const x = Math.sin(angle) * r, z = Math.cos(angle) * r;
      const y = b4(center.x + x, center.z + z) - tree.position.y - 0.012;
      instance(snowGround, i, x, y, z, 0.42 + random() * 0.39, 0.045 + random() * 0.055, 0.37 + random() * 0.36, angle);
    }
    snowGround.receiveShadow = true;
    snowGround.userData.noFestivalShadow = true;
    tree.add(branches, caps, snowGround);
    const points = [];
    for (let i = 0; i <= 156; i++) {
      const u = i / 156, a = u * Math.PI * 2 * 4.5;
      const y = 0.59 + 3.2 * u, r = 1.66 * Math.pow(1 - u, 0.91) + 0.09;
      points.push(new H(Math.cos(a) * r, y, Math.sin(a) * r));
    }
    add(new Yi(new Xi(points), 156, 0.014, 5, false), gold, 0, 0, 0);
    const lampMaterial = new X({ color: 0xffda8c, emissive: 0xffae43, emissiveIntensity: 1.2, roughness: 0.48 });
    const bulbs = new di(new we(0.047, 7, 5), lampMaterial, 79);
    bulbs.userData.noFestivalShadow = true;
    for (let k = 0; k < 79; k++) {
      const p = points[k * 2];
      instance(bulbs, k, p.x, p.y - 0.026, p.z, 0.82, 1.22, 0.82, 0);
    }
    tree.add(bulbs);
    D.fx.push((t) => (lampMaterial.emissiveIntensity = 1.2 + 0.18 * Math.sin(t * 1.15)));
    const ornaments = [0x9d1834, 0xce9a44, 0x8eabc1].map((c) => new X({ color: c, roughness: 0.25, metalness: 0.39 }));
    const bauble = new we(1, 11, 8);
    for (let k = 0; k < 24; k++) {
      const y = 0.77 + k / 24 * 2.92, a = k * 2.39996;
      const r = 1.69 * Math.pow(1 - (y - 0.59) / 3.28, 0.91) + 0.12;
      const size = 0.09 + 0.035 * random();
      add(bauble, ornaments[k % 3], Math.sin(a) * r, y, Math.cos(a) * r).scale.setScalar(size);
    }
    const outline = new mn();
    for (let k = 0; k < 10; k++) {
      const a = Math.PI / 2 + k * Math.PI / 5, r = k % 2 ? 0.146 : 0.36;
      outline[k ? "lineTo" : "moveTo"](Math.cos(a) * r, Math.sin(a) * r);
    }
    outline.closePath();
    const star = add(new yi(outline, { depth: 0.055, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.022, bevelSegments: 2 }), gold, 0, 4.25, 0);
    D.fx.push((t) => (star.rotation.y = 0.3 + Math.sin(t * 0.6) * 0.24));
    const wrap = [0x8a2533, 0x223d61, 0xb17b35, 0x285e55].map((c) => new X({ color: c, roughness: 0.79 }));
    const ribbon = new X({ color: 0xf5d59a, roughness: 0.38, metalness: 0.15 });
    for (let k = 0; k < 7; k++) {
      const a = k * 2.39996, r = 1.42 + random() * 0.68;
      const box = new J(), x = Math.cos(a) * r, z = Math.sin(a) * r;
      const w = 0.33 + random() * 0.2, h = 0.25 + random() * 0.24, d = 0.27 + random() * 0.2;
      box.position.set(x, b4(center.x + x, center.z + z) - tree.position.y + h / 2 + 0.028, z);
      box.rotation.y = a;
      box.add(new R(new ee(w, h, d), wrap[k % wrap.length]));
      box.add(new R(new ee(w + 0.005, h + 0.008, 0.069), ribbon), new R(new ee(0.069, h + 0.008, d + 0.005), ribbon));
      for (const side of [-1, 1]) {
        const bow = new R(new vt(0.044, 0.012, 5, 12), ribbon);
        bow.position.set(0.047 * side, h / 2 + 0.038, 0);
        bow.rotation.set(-0.53, 0, 0.46 * side);
        bow.scale.set(1.28, 0.67, 1);
        box.add(bow);
      }
      tree.add(box);
    }
    pt.push((D.sol = { x: center.x, z: center.z, hw: 1.5, hd: 1.5 }));
  }
  function ccsBuildChristmasSnow(D) {
    const count = GE ? 360 : 700;
    const pos = new Float32Array(count * 3), sizes = new Float32Array(count), drift = new Float32Array(count * 3);
    for (let k = 0; k < count; k++) {
      const i = k * 3;
      pos[i] = Lt.position.x + (Math.random() - 0.5) * 46;
      pos[i + 1] = Math.random() * 17;
      pos[i + 2] = Lt.position.z + (Math.random() - 0.5) * 46;
      sizes[k] = 0.035 + Math.random() ** 2 * 0.095;
      drift[i] = 0.46 + 4.3 * sizes[k];
      drift[i + 1] = Math.random() * 6.28;
      drift[i + 2] = 0.48 + Math.random() * 1.0;
    }
    const geometry = new qe();
    geometry.setAttribute("position", new Je(pos, 3));
    geometry.setAttribute("flakeSize", new Je(sizes, 1));
    const material = new Qt({
      transparent: true, depthWrite: false,
      uniforms: { screenScale: { value: 500 } },
      vertexShader: `
        attribute float flakeSize;
        uniform float screenScale;
        varying float visibility;
        void main() {
          vec4 view = modelViewMatrix * vec4(position, 1.0);
          float distance = length(view.xyz);
          visibility = smoothstep(0.35, 2.2, distance) * (1.0 - smoothstep(15.0, 23.0, distance));
          gl_PointSize = clamp(flakeSize * screenScale / max(1.0, -view.z), 1.5, 17.0);
          gl_Position = projectionMatrix * view;
        }`,
      fragmentShader: `
        varying float visibility;
        void main() {
          vec2 point = gl_PointCoord - 0.5;
          float radius = length(point);
          float alpha = (1.0 - smoothstep(0.09, 0.5, radius)) * visibility * 0.82;
          if (alpha < 0.015) discard;
          gl_FragColor = vec4(0.88, 0.95, 1.0, alpha);
        }`,
    });
    const snow = new bs(geometry, material);
    snow.frustumCulled = false;
    snow.renderOrder = 3;
    D.snow = snow;
    D.flakeDrift = drift;
    K.add(snow);
  }
  function ccsChristmasSnowTick(D, dt, time, outdoors) {
    D.snow.visible = outdoors;
    if (!outdoors) return;
    const attribute = D.snow.geometry.attributes.position;
    const p = attribute.array, drift = D.flakeDrift, camera = Lt.position;
    D.snow.material.uniforms.screenScale.value = dn.domElement.height * 0.5 * Lt.projectionMatrix.elements[5];
    for (let i = 0; i < p.length; i += 3) {
      const sway = time * drift[i + 2] + drift[i + 1];
      p[i] += (0.31 + 0.32 * Math.sin(sway)) * dt;
      p[i + 2] += (0.17 + 0.27 * Math.cos(sway * 0.84)) * dt;
      p[i + 1] -= drift[i] * dt;
      if (p[i + 1] < -0.15) p[i + 1] += 17.15;
      if (p[i] < camera.x - 23 || p[i] > camera.x + 23)
        p[i] = camera.x + ((p[i] - camera.x + 23) % 46 + 46) % 46 - 23;
      if (p[i + 2] < camera.z - 23 || p[i + 2] > camera.z + 23)
        p[i + 2] = camera.z + ((p[i + 2] - camera.z + 23) % 46 + 46) % 46 - 23;
    }
    attribute.needsUpdate = true;
  }
  function ccsDisposeChristmas(D) {
    if (D.id !== "xmas") return;
    const geometry = new Set(), materials = new Set();
    for (const root of [D.g, D.snow]) root?.traverse((object) => {
      if (object.geometry) geometry.add(object.geometry);
      if (object.material) materials.add(object.material);
      if (object.isInstancedMesh) object.dispose();
    });
    for (const resource of [...geometry, ...materials]) resource.dispose();
  }
