  // ===== v268: โขดหินกลางทะเล — คลื่นซัดกระแทก น้ำกระเซ็นขึ้นสูง ละอองฟุ้ง ฟองแผ่บนน้ำ + เสียงคลื่นแตก =====
  var ccsSeaRockList = [];
  function ccsRockNoise3(x, y, z) {
    const h = (a, b, c) => { const s = Math.sin(a * 127.1 + b * 311.7 + c * 74.7) * 43758.5453; return s - Math.floor(s); };
    const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z);
    let fx = x - xi, fy = y - yi, fz = z - zi;
    fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy); fz = fz * fz * (3 - 2 * fz);
    const l = (a, b, t) => a + (b - a) * t;
    return l(l(l(h(xi, yi, zi), h(xi + 1, yi, zi), fx), l(h(xi, yi + 1, zi), h(xi + 1, yi + 1, zi), fx), fy),
             l(l(h(xi, yi, zi + 1), h(xi + 1, yi, zi + 1), fx), l(h(xi, yi + 1, zi + 1), h(xi + 1, yi + 1, zi + 1), fx), fy), fz);
  }
  function ccsRockGeo(R, Hh, seed) {
    const g = new we(1, GE ? 40 : 64, GE ? 26 : 40), p = g.getAttribute("position"), col = [];
    const tops = [];
    for (let i = 0; i < p.count; i++) {
      const dx = p.getX(i), dy = p.getY(i), dz = p.getZ(i);
      const n1 = ccsRockNoise3(dx * 1.5 + seed, dy * 1.5, dz * 1.5 - seed);
      const n2 = ccsRockNoise3(dx * 3.7 - seed, dy * 3.7 + 2, dz * 3.7);
      const n3 = ccsRockNoise3(dx * 9.1, dy * 9.1 - seed, dz * 9.1 + 4);
      const r = 1 + .42 * (n1 - .5) + .16 * (n2 - .5) + .13 * (1 - Math.abs(2 * n3 - 1)) - .06;
      let y = dy > 0 ? dy * Hh * r * (1 - .12 * dy) : dy * 3.2 * r;
      // ชั้นหินเป็นขั้น ๆ เล็กน้อย + ฐานบานออกตรงระดับน้ำที่ถูกกัดเซาะ
      if (y > .5) y += (Math.sin(y * 4.1 + n2 * 3) * .08);
      const flare = 1 + .22 * (1 - Math.min(1, Math.max(0, (y + .6) / 2.2))) - .1 * Math.max(0, 1 - Math.abs(y - .4) / .7);
      const x = dx * R * r * flare * (1 + .12 * Math.sin(seed * 3)), z = dz * R * r * flare * (1 - .1 * Math.sin(seed * 3));
      p.setXYZ(i, x, y, z);
      const t = .78 + .3 * n2 + .12 * n3;
      col.push(.6 * t, .5 * t, .4 * t);
      if (dy > .55 && n1 > .45) tops.push([x, y, z]);
    }
    g.setAttribute("color", new Fe(col, 3));
    g.computeVertexNormals();
    return { geo: g, tops };
  }
  function ccsRockMat() {
    const m = new bt({ vertexColors: !0 });
    m.onBeforeCompile = (shader) => {
      shader.vertexShader = "varying vec3 rkP;\nvarying vec3 rkN;\n" + shader.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\nrkP=position;rkN=normal;");
      shader.fragmentShader = `varying vec3 rkP;
        varying vec3 rkN;
        float rkH(vec3 p){p=fract(p*.1031);p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}
        float rkV(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
          return mix(mix(mix(rkH(i),rkH(i+vec3(1,0,0)),f.x),mix(rkH(i+vec3(0,1,0)),rkH(i+vec3(1,1,0)),f.x),f.y),
                     mix(mix(rkH(i+vec3(0,0,1)),rkH(i+vec3(1,0,1)),f.x),mix(rkH(i+vec3(0,1,1)),rkH(i+vec3(1,1,1)),f.x),f.y),f.z);}
        ` + shader.fragmentShader.replace("#include <color_fragment>", `#include <color_fragment>
          vec3 n=normalize(rkN);
          float w=rkV(rkP*vec3(1.6,.7,1.6)), f=rkV(rkP*vec3(.6,3.2,.6)+w);
          float layer=rkP.y*(1.3+.9*rkV(rkP*vec3(.2,0.,.2)))+rkV(rkP*.35)*2.6+rkV(rkP*1.3)*.4, lid=floor(layer), lf=fract(layer);
          float tone=rkH(vec3(lid*7.3,lid*1.7,3.1));
          float groove=smoothstep(.0,.1,lf)*smoothstep(1.,.88,lf);
          float crack=smoothstep(.07,0.,abs(rkV(rkP*vec3(1.4,.3,1.4))-.5))*smoothstep(.4,.7,rkV(rkP*.8+3.));
          diffuseColor.rgb*=mix(vec3(1.02,.9,.76),vec3(.8,.6,.45),tone)*(.86+.14*groove)*(1.-.22*crack)*(.66+.55*w)*(.75+.35*smoothstep(.2,.55,f));
          diffuseColor.rgb*=mix(1.,.52,smoothstep(-.05,-.6,n.y));
          float wet=1.-smoothstep(.15,1.5,rkP.y+w*.5);
          diffuseColor.rgb*=mix(vec3(1.),vec3(.3,.31,.26),wet);
          diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.07,.11,.05),wet*smoothstep(.5,.75,f)*.65);
          diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.86,.85,.78),smoothstep(.2,.5,n.y)*smoothstep(.7,.95,rkV(rkP*5.))*.3*(1.-wet));`);
    };
    return m;
  }
  function ccsSeaRocks() {
    const mat = ccsRockMat(), leaf = new bt({ vertexColors: !0 }), tint = new ae();
    for (const def of CCS_SEA_ROCKS) {
      const g = new J();
      g.position.set(def.x, Ph, def.z);
      g.rotation.y = def.rot;
      const { geo, tops } = ccsRockGeo(def.r, def.h, def.seed);
      const rock = new R(geo, mat);
      rock.castShadow = !0; rock.receiveShadow = !0;
      g.add(rock);
      // พุ่มไม้/หญ้าบนยอดหิน
      tops.sort((a, b) => b[1] - a[1]);
      const picks = tops.filter((_, i) => i % Math.max(1, Math.floor(tops.length / 5)) === 0).slice(0, 5);
      const bush = new di(ccsCanopyGeo(), leaf, picks.length), tr = new J();
      picks.forEach(([x, y, z], i) => {
        const s = (i === 0 ? .95 : .45 + .3 * Math.sin(i * 7.7) ** 2) * def.r / 3.4;
        tr.position.set(x * .9, y + s * .25, z * .9); tr.scale.set(s, s * (i === 0 ? 1.1 : .75), s); tr.rotation.set(0, i * 2.1, 0); tr.updateMatrix();
        bush.setMatrixAt(i, tr.matrix);
        bush.setColorAt(i, tint.setHSL(.25 + .03 * i, .5, i === 0 ? .2 : .26));
      });
      bush.computeBoundingSphere();
      g.add(bush);
      K.add(g);
      pt.push({ x: def.x, z: def.z, hw: def.r * .95, hd: def.r * .95 });
      ccsSeaRockList.push({ def, g, next: 0 });
    }
    window.__rockCrash = (i = 0, s = 1) => ccsSeaRockList[i] && ccsRockCrash(ccsSeaRockList[i], s);   // ดีบัก: สั่งคลื่นกระแทก
  }
  // ===== เสียงคลื่นแตกกระแทกหิน: ตูมทุ้ม + ซ่าคลื่นแตก + ละอองตกเปาะแปะ =====
  function ccsRockCrashSfx(strength, pos) {
    const ctx = _i();
    if (!ctx || ctx.state !== "running") return;
    const d = Lt.position.distanceTo(pos), att = 1 / (1 + Math.pow(d / 16, 1.5));
    if (att < .03) return;
    const t0 = ctx.currentTime + .02, buf = kM(ctx), out = ctx.createGain();
    out.gain.value = Math.min(1, .9 * strength) * att;
    let node = out;
    if (ctx.createStereoPanner) {
      const pan = ctx.createStereoPanner(), right = new H().setFromMatrixColumn(Lt.matrixWorld, 0);
      pan.pan.value = Math.max(-.85, Math.min(.85, right.dot(new H().subVectors(pos, Lt.position).normalize())));
      out.connect(pan); node = pan;
    }
    node.connect(ctx.destination);
    const layer = (type, f0, f1, q, a, peak, dur, delay, rate) => {
      const src = ctx.createBufferSource(), fl = ctx.createBiquadFilter(), g = ctx.createGain(), s = t0 + delay;
      src.buffer = buf; src.playbackRate.value = rate;
      fl.type = type; fl.Q.value = q;
      fl.frequency.setValueAtTime(f0, s); fl.frequency.exponentialRampToValueAtTime(f1, s + dur);
      g.gain.setValueAtTime(1e-4, s); g.gain.exponentialRampToValueAtTime(peak, s + a); g.gain.exponentialRampToValueAtTime(1e-4, s + dur);
      src.connect(fl).connect(g).connect(out);
      src.start(s, Math.random() * .8); src.stop(s + dur + .05);
    };
    layer("lowpass", 260, 70, 1.2, .025, .9, .9, 0, .7);          // ตูม
    layer("bandpass", 1500, 420, .7, .06, .75, 1.9, .03, 1);      // ซ่า
    layer("highpass", 2600, 4200, .5, .25, .22, 2.4, .2, 1.3);   // ละอองตก
  }
  // ===== น้ำกระเซ็นตอนคลื่นกระแทก =====
  function ccsRockCrash(rk, strength) {
    const { def, g } = rk, wy = ccsSeaH(def.x, def.z + def.r);
    const d = Lt.position.distanceTo(g.position), L = ccsWLvl() * Math.max(.3, Math.min(1, 1.5 - d / 120));
    const big = Math.max(1, Math.min(3, d / 28)), s = strength;
    const lightF = .07 + .93 * h0.daylight.value;
    // คลื่นวิ่งเข้าฝั่ง (-z) → ด้านที่โดนกระแทกคือด้านทะเล (+z)
    const n = Math.round((220 + 240 * s) * L);
    for (let i = 0; i < n; i++) {
      const a = (Math.random() - .5) * 2.4, ca = Math.sin(a), sa = Math.cos(a);
      const x = def.x + ca * def.r * .95, z = def.z + sa * def.r * .95, y = wy + Math.random() * .5;
      const up = (4.2 + Math.random() * 5.5) * s * (1 - .35 * Math.abs(a) / 1.2);
      const out = .6 + Math.random() * 2.2, back = Math.random() < .35 ? -(1 + Math.random() * 2.5) : 0;
      ccsWDrop(x, y, z, ca * out, up, sa * out + back, (.04 + Math.random() * .08) * big, wy, 1, Math.random() * .28, .9 * lightF, .12, .045);
    }
    // ม่านน้ำพุ่งสูงไต่หน้าผาหิน
    for (let i = 0; i < 34 * s * L; i++) {
      const a = (Math.random() - .5) * 1.4;
      ccsWDrop(def.x + Math.sin(a) * def.r * .85, wy + .3, def.z + Math.cos(a) * def.r * .85, Math.sin(a) * .8, (7 + Math.random() * 3.5) * s, -.6 - Math.random(), (.06 + Math.random() * .09) * big, wy, 1, .08 + Math.random() * .2, .9, .2, .06);
    }
    // ก้อนน้ำขาวขุ่นพุ่งขึ้นแล้วตกกลับ (ตัวหลักของคลื่นแตก)
    for (let i = 0; i < (26 + 26 * s) * L; i++) {
      const a = (Math.random() - .5) * 2, up = (3 + Math.random() * 4.5) * s;
      ccsWEmit(1, def.x + Math.sin(a) * def.r * .9, wy + .3 + Math.random() * .6, def.z + Math.cos(a) * def.r * .9,
        Math.sin(a) * (.8 + Math.random() * 1.5), up, Math.cos(a) * (.8 + Math.random() * 1.5) - .5,
        1.1 + Math.random() * .7, (.55 + Math.random() * .7) * Math.min(1.5, s + .2) * big * .42, .25, .75, .85 * lightF, 1.1, Math.random() * .15);
    }
    // ละอองฟุ้งลอยตามลม
    const wind = h0.windHeading?.value ?? new H(1, 0, 0);
    for (let i = 0; i < (6 + 8 * s) * L; i++) {
      const a = (Math.random() - .5) * 2.6;
      ccsWEmit(1, def.x + Math.sin(a) * def.r, wy + .6 + Math.random() * 2.4 * s, def.z + Math.cos(a) * def.r,
        Math.sin(a) * 1.4 + wind.x * 1.2, 1 + Math.random() * 1.6 * s, Math.cos(a) * 1.4 + wind.z * 1.2,
        2.2 + Math.random() * 1.8, (.6 + Math.random() * .8) * Math.min(1.6, s + .3), 1.1, -.015, .18 * lightF, 1.6, .1 + Math.random() * .5);
    }
    // ฟองขาวแผ่บนผิวน้ำรอบหินแล้วค่อย ๆ แตกตัว
    for (let i = 0; i < (16 + 16 * s) * L; i++) {
      const a = (Math.random() - .5) * 4.2, r = def.r * (.95 + Math.random() * .7);
      ccsWEmit(3, def.x + Math.sin(a) * r, wy + .02, def.z + Math.cos(a) * r, 0, 0, 0,
        3 + Math.random() * 3, (.6 + Math.random() * 1.1) * Math.min(1.5, s + .2), 0, 0, .75, 1.3, .25 + Math.random() * .6);
    }
    ccsRockCrashSfx(s, g.position);
  }
  function ccsSeaRocksTick(dt, time) {
    if (!ccsSeaRockList.length) return;
    for (const rk of ccsSeaRockList) {
      const { def } = rk, h = ccsSeaH(def.x, def.z + def.r * 1.2) - Ph;
      if (rk.pt === undefined) { rk.pt = time; rk.prev = h; rk.up = time; continue; }
      const step = time - rk.pt;
      if (step <= 0) continue;
      const rising = h > rk.prev;
      // ยอดคลื่นมาถึงหน้าหิน (ระดับน้ำหยุดสูงขึ้นหลังจากขึ้นมาสักพัก) → กระแทก แรงตามความสูงคลื่นลูกนั้น
      if (!rising && rk.wasUp && time - rk.up > .5 && time > rk.next && rk.prev > .08) {
        const s = Math.max(.45, Math.min(1.6, rk.prev / .36)) * (.85 + Math.random() * .3);
        ccsRockCrash(rk, s);
        rk.next = time + 2.6 + Math.random() * 1.5;
      }
      if (rising && !rk.wasUp) rk.up = time;
      rk.wasUp = rising;
      rk.prev = h; rk.pt = time;
    }
  }
