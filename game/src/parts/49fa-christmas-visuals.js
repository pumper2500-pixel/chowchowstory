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
