  // ===== v269: ตัวน้องใต้น้ำ — ทะเลลึกทึบแสง เลยวาดส่วนตัว/ขาที่จมน้ำซ้ำเป็นเงาเข้มทับผิวน้ำ =====
  // ใช้เรขาคณิต/โครงกระดูกเดียวกับตัวจริง (ท่าว่ายตรงกันทุกเฟรม) วาดหลังผิวน้ำ เฉพาะส่วนที่ต่ำกว่าระดับน้ำ
  function ccsUwMat() {
    const seaY = { value: 0 }, fade = { value: 0 };
    const m = new be({ color: 0x03141a, transparent: !0, depthWrite: !1, opacity: .82, fog: !1 });
    m.onBeforeCompile = (shader) => {
      shader.uniforms.uSeaY = seaY; shader.uniforms.uFadeIn = fade;
      shader.vertexShader = "varying vec3 uwP;\n" + shader.vertexShader.replace("#include <project_vertex>", "#include <project_vertex>\nuwP=(modelMatrix*vec4(transformed,1.)).xyz;");
      shader.fragmentShader = "uniform float uSeaY,uFadeIn;\nvarying vec3 uwP;\n" + shader.fragmentShader.replace("#include <dithering_fragment>", `#include <dithering_fragment>
        float under=uSeaY-uwP.y;
        if(under<.02)discard;
        // ใกล้ผิวน้ำเข้มชัด ลึกลงไปค่อย ๆ จางกลืนน้ำ · น้ำตื้นใสริมหาดเห็นตัวจริงอยู่แล้ว
        float deep=smoothstep(${(Rt + 4).toFixed(1)},${(Rt + 16).toFixed(1)},uwP.z);
        gl_FragColor.a*=smoothstep(.02,.16,under)*(1.-smoothstep(1.6,3.4,under))*deep*uFadeIn;`);
    };
    return { m, seaY, fade };
  }
  function ccsUwBuild(dog) {
    const uw = dog.__uw ?? (dog.__uw = { ...ccsUwMat(), list: [] });
    dog.rig.root.traverse((o) => {
      if (!o.isMesh || o.isInstancedMesh || o.userData.uwOv || o.userData.uwSrc || !o.geometry?.attributes?.position) return;
      const ov = o.isSkinnedMesh ? new mc(o.geometry, uw.m) : new R(o.geometry, uw.m);
      if (o.isSkinnedMesh) { ov.bindMode = o.bindMode; ov.bind(o.skeleton, o.bindMatrix); }
      if (o.morphTargetInfluences) { ov.morphTargetInfluences = o.morphTargetInfluences; ov.morphTargetDictionary = o.morphTargetDictionary; }
      ov.renderOrder = 3; ov.frustumCulled = !1; ov.castShadow = ov.receiveShadow = !1;
      ov.userData.uwOv = 1; ov.userData.noOcc = !0;
      o.userData.uwSrc = ov; o.add(ov); uw.list.push(ov);
    });
    return uw;
  }
  function ccsUwTick(dt) {
    if (typeof Le == "undefined") return;
    for (const dog of Le) {
      const root = dog?.rig?.root;
      if (!root) continue;
      const p = root.position, inSea = p.z > Rt - .5 && root.visible !== !1;
      if (!inSea && !dog.__uw) continue;
      const uw = inSea ? ccsUwBuild(dog) : dog.__uw;
      uw.fade.value += ((inSea ? 1 : 0) - uw.fade.value) * Math.min(1, dt * 4);
      uw.seaY.value = ccsSeaH(p.x, p.z) + (window.__uwSeaOff || 0);   // ดีบัก: ยกระดับน้ำเพื่อเช็กเงา
      const on = uw.fade.value > .01;
      for (const ov of uw.list) ov.visible = on;
    }
  }
