  const ccsCoastalBait = new Map();
  function ccsBaitFin(points, material) {
    const mesh = new qe();
    const positions = [], center = new H();
    points.forEach(p => center.add(p));
    center.divideScalar(points.length);
    center.y += 0.012;
    for (let i = 0; i < points.length; i++)
      positions.push(...center.toArray(), ...points[i].toArray(), ...points[(i + 1) % points.length].toArray());
    mesh.setAttribute("position", new Fe(positions, 3));
    mesh.computeVertexNormals();
    return new R(mesh, material);
  }
  function ccsBaitModel(kind) {
    if (ccsCoastalBait.has(kind)) return ccsCoastalBait.get(kind).clone(true);
    if (kind === "smallfish") { const m = ccsSardineBait(); ccsCoastalBait.set(kind, m); return m.clone(true); }   // v295
    const model = new J();
    const glossy = (color, metalness = 0.08) => new X({ color, roughness: 0.32, metalness });
    const eyeRim = glossy(0xdec77a), pupil = glossy(0x11151c);
    const sphere = (mat, x, y, z, sx, sy, sz) => {
      const mesh = new R(new we(1, 16, 10), mat);
      mesh.position.set(x, y, z);
      mesh.scale.set(sx, sy, sz);
      model.add(mesh);
      return mesh;
    };
    const fin = (v, m) => model.add(ccsBaitFin(v.map(p => new H(...p)), m));
    if (kind === "salmon") {
      const skin = new X({ vertexColors: true, roughness: 0.32, metalness: 0.25 });
      const profile = [[0,-0.48],[0.034,-0.46],[0.045,-0.34],[0.087,-0.21],[0.128,0.01],[0.128,0.16],[0.101,0.32],[0.055,0.44],[0,0.49]];
      const geo = new ks(profile.map(([r,z]) => new me(r,z)), 24);
      geo.rotateX(Math.PI / 2);
      geo.scale(0.64, 1, 1);
      const pos = geo.attributes.position, rgb = [], shade = new ae(), belly = new ae(0xe9eef4), back = new ae(0x294639), flank = new ae(0xb27483);
      for (let i=0;i<pos.count;i++) {
        const y = pos.getY(i), z = pos.getZ(i);
        shade.copy(belly).lerp(flank, Math.exp(-((y - 0.016) ** 2) / 0.0022) * 0.72);
        if (y > 0.025) shade.lerp(back, Math.min(1, (y - 0.025) * 10));
        if (y > 0.034 && Math.sin(i * 39.27 + z * 35) > 0.89) shade.multiplyScalar(0.48);
        rgb.push(shade.r,shade.g,shade.b);
      }
      geo.setAttribute("color", new Fe(rgb,3));
      model.add(new R(geo, skin));
      const fins = new X({ color: 0x607668, side: Ke, roughness: 0.54 });
      fin([[0,.043,-.43],[0,.16,-.61],[0,.04,-.56],[0,-.015,-.53],[0,-.14,-.61],[0,-.04,-.44]],fins);
      fin([[0,.098,.03],[0,.203,-.097],[0,.118,-.22],[0,.093,-.22]],fins);
      fin([[0,.048,-.25],[0,.089,-.304],[0,.044,-.35]],fins);
      for (const side of [-1,1]) {
        fin([[side*.073,-.053,.25],[side*.18,-.084,.06],[side*.136,-.079,-.018],[side*.071,-.06,.11]],fins);
        sphere(eyeRim,side*.054,.029,.393,.018,.021,.021);
        sphere(pupil,side*.067,.031,.396,.011,.013,.014);
      }
    } else {
      const giant = kind === "giant", size = giant ? 1.5 : 1;
      const shell = glossy(giant ? 0xac4239 : 0xeab8bd), arms = glossy(giant ? 0x943a40 : 0xbf8392);
      const membrane = new X({ color: giant ? 0xa33b42 : 0xc88e9b, side: Ke, roughness: 0.53 });
      sphere(shell,0,0,.15,.117,.099,.299);
      sphere(shell,0,-.003,-.139,.094,.082,.102);
      for (const side of [-1,1]) {
        fin([[side*.10,0,.13],[side*.19,.014,.27],[side*.157,-.012,.359],[side*.025,0,.439]],membrane);
        sphere(eyeRim,side*.082,.015,-.142,.022,.029,.025);
        sphere(pupil,side*.097,.017,-.15,.016,.020,.018);
      }
      for (let i=0;i<10;i++) {
        const a = i / 10 * Math.PI * 2, x = Math.cos(a), y = Math.sin(a);
        const long = i===0 || i===5, length = long ? (giant ? .82 : .57) : .23 + .065 * Math.sin(i*2.65)**2;
        const curve = new Xi([new H(x*.04,y*.04,-.208), new H(x*.085,y*.074,-.27-length*.27),
          new H(x*.145,y*.12-.025,-.23-length*.71), new H(x*.190,y*.16+.058,-.22-length)]);
        const tube = new Yi(curve, 11, long ? .013 : .016, 7, false);
        const pos = tube.attributes.position, vertex = new H();
        for(let ring=0;ring<=11;ring++){
          const u = ring/11, p = curve.getPointAt(u);
          for(let j=0;j<8;j++){
            const n = ring*8+j;
            vertex.fromBufferAttribute(pos,n).sub(p).multiplyScalar(1-.79*u + (long ? .42*Math.sin(Math.PI*u**4)**4 : 0)).add(p);
            pos.setXYZ(n,vertex.x,vertex.y,vertex.z);
          }
        }
        tube.computeVertexNormals();
        model.add(new R(tube,arms));
        if (long) {
          const p=curve.getPointAt(.92);
          sphere(shell,p.x,p.y,p.z,.022,.018,.067);
        }
      }
      model.scale.setScalar(size);
    }
    ccsCoastalBait.set(kind, model);
    return model.clone(true);
  }
  const ccsWhNatural = {
    orca: { cycle: 18, surface: 4.5, approach: 1.25, stroke: 1.30, bank: .43, breath: [0, .24], gust: 1.05 },
    pilot: { cycle: 22, surface: 6.6, approach: 1.7, stroke: .86, bank: .52, breath: [0, .17], gust: .75 },
    sperm: { cycle: 74, surface: 21, approach: 4.4, stroke: .52, bank: .20, breath: [-.16, .35], gust: 1.55 },
    dolphin: { cycle: 7.5, surface: 2.6, approach: .8, stroke: 1.9, bank: .62, breath: [0, .2], gust: .38 },   // v295 โลมา: โผล่หายใจถี่ ตัวเอียงเลี้ยวคล่อง
  };
  function ccsWhEase(t) {
    t = Math.min(1,Math.max(0,t));
    return t*t*(3-2*t);
  }
  function ccsWhSurface(o, pod, info, dt) {
    const style = ccsWhNatural[o.k], phase = o.br % style.cycle;
    const near = pod.mode === "linger" || pod.mode === "beg";
    const ascent = 1 - ccsWhEase((style.cycle-phase)/style.approach);
    const isSperm = o.k === "sperm", diveT = phase - style.surface;
    const descent = ccsWhEase(diveT/(isSperm ? 7 : 3.3));
    const atSurface = near ? 1 : Math.max(1-descent,ascent);
    const deep = isSperm && pod.mode === "roam" ? -13 : info.y[1];
    o.ty = deep + (info.y[0]-deep)*atSurface;
    o.vis = 1;
    const breathSpace = isSperm ? 5.8 : o.k === "dolphin" ? 1.7 : o.k === "pilot" ? 2.4 : 3.1;
    if (pod.mode !== "hunt" && o.y > info.y[0]-.27 && (o.breathIn ?? 0) <= 0) {
      o.breathIn = breathSpace + .24*Math.sin(o.size*7);
      o.a.blow = 1; const [side, forward] = style.breath, p = ccsWhPos(o,forward*2);
      p.x += Math.cos(o.yaw)*side*o.size;
      p.z -= Math.sin(o.yaw)*side*o.size;
      ccsSpout(p.setY(Ph + (isSperm ? .53 : .25)), style.gust * o.size/5, isSperm ? o.yaw : null);
    }
    o.breathIn = (o.breathIn ?? 0) - dt;
    if (!near && isSperm && diveT > 0 && diveT < 7.3 && pod.mode === "roam")
      return -.92*Math.sin(Math.PI*ccsWhEase(diveT/7.3));
    const surfRoll = Math.sin(phase*1.5 + o.size) * (o.k==="pilot" ? .052 : .023) * atSurface;
    return surfRoll;
  }
  function ccsLighthouseTower() {
    const tower = new J();
    const stone = wxMat("stone",0xa89d8e,{paint:1,box:false}), trim = wxMat("stone",0xb5aa9a);   // v351: ผิวจริงผ่านแดดลมทะเล
    const white = wxMat("plaster",0xe4dccd);
    const red = wxMat("plaster",0x8c3a31);
    const dark = wxMat("metal",0x2b3438,{box:false}), door = wxMat("wood",0x3a5c60,{paint:1});
    const brass = new X({color:0xa88b59,roughness:.45,metalness:.38});
    const lamp = new X({color:0xffd99a,emissive:0xffbe7c,emissiveIntensity:0,roughness:.33});
    const glass = new X({color:0xa7cbd3,roughness:.17,metalness:.11,transparent:true,opacity:.22,depthWrite:false,side:Ke});
    const mesh = (g,m,x,y,z) => {
      const object = new R(g,m);
      object.position.set(x,y,z);
      tower.add(object);
      return object;
    };
    const cylinder = (top,bottom,h,y,mat,segments=96) => mesh(new re(top,bottom,h,segments),mat,0,y,0);
    cylinder(2.28,2.7,.58,.29,stone);
    cylinder(2.12,2.28,.28,.72,stone);
    const bands = 7, H = 10.35 / bands;
    for(let i=0;i<bands;i++){
      const lo = 1.98-.104*i, hi = lo-.104;
      cylinder(hi,lo,H,.86+H*(i+.5),i%2===0?white:red);
      if(i%2===0) cylinder(lo+.008,lo+.012,.025,.86+H*i,stone);
    }
    cylinder(1.48,1.31,.28,11.22,stone);
    cylinder(2.02,1.48,.32,11.5,red);
    cylinder(2.10,2.02,.18,11.74,dark);
    const upright = new ee(.061,1,.065), rail = new vt(2.01,.032,10,120);
    for(const y of [12.00,12.38,12.78])mesh(rail,dark,0,y,0).rotation.x=Math.PI/2;
    for(let i=0;i<16;i++){
      const a=i/16*Math.PI*2;
      mesh(upright,dark,Math.sin(a)*2.01,12.32,Math.cos(a)*2.01);
    }
    cylinder(1.34,1.39,.23,12,dark,12);
    const panes = new re(1.18,1.23,2.18,12,1,true);
    mesh(panes,glass,0,13.25,0);
    const post = new ee(.065,2.25,.082);
    for(let i=0;i<12;i++){
      const a=i/12*Math.PI*2;
      mesh(post,dark,Math.cos(a)*1.20,13.24,Math.sin(a)*1.20).rotation.y=-a;
    }
    cylinder(1.32,1.37,.19,14.43,dark,12);
    cylinder(.28,1.45,.83,14.85,red,12);
    cylinder(.055,.12,.50,15.47,brass,10);
    mesh(new we(.13,10,7),brass,0,15.73,0);
    cylinder(.38,.55,.25,12.38,brass,16);
    mesh(new we(.38,16,12),lamp,0,13.17,0).scale.set(.84,1.14,.84);
    for(let i=-3;i<=3;i++){
      const y=13.17+i*.12,r=.47-.007*i*i;
      mesh(new vt(r,.026,7,22),brass,0,y,0).rotation.x=Math.PI/2;
    }
    const window = new ee(.54,.84,.20), windowGlass = new ee(.38,.65,.217);
    const windowMat = new X({color:0x1d2b31,emissive:0xffb063,emissiveIntensity:0,roughness:.08,metalness:.4});
    for(let i=0;i<4;i++){
      const a=i*Math.PI*.91+.38,y=3.23+i*2.02,r=1.94-.071*(y-.85);
      const x=Math.sin(a)*r,z=Math.cos(a)*r;
      mesh(window,trim,x,y,z).rotation.y=a;
      mesh(windowGlass,windowMat,x,y,z).rotation.y=a;
      mesh(new ee(.64,.08,.36),trim,x,y-.40,z).rotation.y=a;
    }
    mesh(new ee(.98,1.68,.35),trim,0,1.75,1.87);
    for(let i=0;i<5;i++)mesh(new ee(.148,1.48,.42),door,-.304+i*.152,1.65,1.92);
    for(const y of [1.12,2.12]){mesh(new ee(.56,.055,.44),dark,-.08,y,1.92);}
    mesh(new we(.055,8,6),brass,.22,1.56,2.16);
    for(let i=0;i<4;i++)
      mesh(new ee(1.27,.13,.52),trim,0,.47-i*.12,2.11+i*.29);
    return {tower,lamp,windowMat,focalHeight:13.17};
  }
