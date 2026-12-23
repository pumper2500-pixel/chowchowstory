  function islandPierHeight(x,z){
    if(x>=2.4 && x<=5 && z>=-5.4 && z<=-3.14)return 1.69;
    if(Math.abs(x)<=1.16 && z<=-7.2 && z>=-14)return .48;
    if(x>=-5.6 && x<=-2 && z>=-3.1 && z<=1.36)return 1.72;
    return null;
  }

  function buildKeeperHouse(group){
    const paint=color=>new X({color,roughness:.82});   // v351: วัสดุจริงผ่านแดดลมทะเล
    const oak=wxMat("wood",0x9a7450), beam=wxMat("wood",0x5a4230), cream=wxMat("clap",0xe8e0cd,{box:false});
    const slate=wxMat("slate",0xffffff), roof=slate, copper=paint(0xc4552c), brick=wxMat("brick",0xffffff,{box:false}), rope=wxMat("rope",0xcdb187), plank=wxMat("wood",0xa98a66), doorM=wxMat("wood",0x3f666a,{paint:1}), ridge=wxMat("metal",0x4b5a58), brass=new X({color:0xb8914c,metalness:.85,roughness:.32}), petal=paint(0xffe9c9), trimS=wxMat("stone",0xa79c8c);
    const glass=new X({color:0x1c2a2f,emissive:0xffb33e,emissiveIntensity:0,roughness:.07,metalness:.45});
    const cube=new ee(1,1,1), tube=new re(1,1,1,28), sphere=new we(1,18,12);
    const batches=new Map();
    function part(shape,mat,x,y,z,w,h,d,tilt=0){
      const pose=new J();
      pose.position.set(x,y,z);
      pose.scale.set(w,h,d);
      pose.rotation.x=tilt;
      pose.updateMatrix();
      if(!batches.has(shape))batches.set(shape,new Map());
      const byMaterial=batches.get(shape);
      if(!byMaterial.has(mat))byMaterial.set(mat,[]);
      byMaterial.get(mat).push(pose.matrix);
    }
    const box=(...args)=>part(cube,...args);
    const post=(mat,x,y,z,r,h)=>part(tube,mat,x,y,z,r,h,r);
    // Raised veranda and exposed timber frame.
    box(beam,-3.8,1.36,-.87,3.6,.56,4.46);
    for(let k=0;k<18;k++)box(k%2?oak:plank,-3.8,1.67,-2.98+k*.247,3.6,.1,.24);
    box(cream,-3.86,2.95,-.26,3.32,2.48,3);
    pt.push({x:CCS_ISLE.x-3.86,z:CCS_ISLE.z-.26,hw:1.66,hd:1.5});
    for(const x of [-5.5,-2.22]){
      box(beam,x,2.94,-1.8,.16,2.52,.18);
      for(let k=0;k<20;k++)box(cream,x,4.18+k*.05,-.26,.14,.052,3-k*.145);
    }
    for(const side of [-1,1]){
      for(let row=0;row<11;row++){
        const reach=.10+row*.172;
        box(slate,-3.86+.04*(row%2),5.40-reach*.65+.012*(row%3),-.26+side*reach,3.95,.05,.27,side*.545);
      }
      for(const x of [-5.86,-1.87])box(beam,x,4.80,-.26+side*.93,.07,.16,2.26,side*.577);
    }
    box(ridge,-3.86,5.42,-.26,4.06,.10,.20);
    box(brick,-4.86,5.28,.26,.49,1.62,.46);
    box(trimS,-4.86,6.02,.26,.56,.07,.54);
    post(brick,-4.86,6.16,.26,.13,.24);
    box(beam,-4.72,2.69,-1.81,1.02,1.96,.16);
    for(let k=0;k<6;k++)box(doorM,-5.06+k*.136,2.65,-1.91,.132,1.84,.08);
    for(const y of [2.05,3.2])box(ridge,-4.80,y,-1.96,.6,.05,.02);
    part(sphere,brass,-4.43,2.63,-1.99,.066,.066,.066);
    box(beam,-3.19,3.05,-1.82,1.27,1.31,.14);
    box(glass,-3.19,3.05,-1.91,1.08,1.11,.06);
    box(beam,-3.19,3.05,-1.96,.065,1.12,.06);
    box(beam,-3.19,3.05,-1.96,1.12,.065,.06);
    box(oak,-3.19,2.39,-2.03,1.35,.22,.34);
    const flowers=[paint(0xff7381),paint(0xffcd36),petal],leaf=paint(0x46682f);
    for(let k=0;k<15;k++){
      const x=-3.78+k*.084;
      for(let q=0;q<3;q++)part(sphere,flowers[(k+q)%3],x+.03*(q-1),2.58+.05*Math.sin(k*2.1+q*3),-2.16+.05*q,.026,.022,.026);
    }
    for(let k=0;k<3;k++)box(oak,-4.72,1.52-k*.23,-3.28-k*.3,1.23,.24,.32);
    for(let k=0;k<22;k++)box(k%3?oak:plank,0,.4,-7.36-k*.308,2.32,.16,.301);
    for(const side of [-1,1]){
      const x=side*1.06;
      for(let k=0;k<4;k++){
        const z=-7.45-k*2.1;
        post(beam,x,.12,z,.125,2.2);
        for(let j=0;j<3;j++)post(rope,x,1+j*.055,z,.132,.04);
        if(k===3)continue;
        for(let j=0;j<8;j++){
          const t=(j+.5)/8;
          box(rope,x,1.05-.18*Math.sin(Math.PI*t),z-t*2.1,.045,.045,.28,-.26*Math.cos(Math.PI*t));
        }
      }
    }
    post(beam,1,1.93,-11.65,.084,2.95);
    box(beam,.69,3.34,-11.65,.93,.11,.13);
    post(beam,.36,3.14,-11.65,.025,.4);
    post(glass,.36,2.85,-11.65,.15,.34);
    post(beam,.36,3.04,-11.65,.2,.065);
    post(beam,.36,2.66,-11.65,.18,.065);
    post(oak,-.67,.92,-10,.33,.88);
    for(const y of [.58,1.24])post(beam,-.67,y,-10,.345,.07);
    const buoy=new R(new vt(.36,.097,10,48),copper);
    buoy.position.set(.67,.86,-14.06);
    group.add(buoy);
    // Cliff-side observation platform and brass telescope.
    for(let k=0;k<10;k++)box(k%2?oak:beam,3.7,1.61,-3.26-k*.225,2.6,.16,.224);
    for(const x of [2.55,4.84])for(const z of [-3.4,-5.24])post(beam,x,1,z,.109,2.18);
    post(beam,3.85,2.19,-4.55,.073,1.05);
    part(tube,brass,3.85,2.78,-4.55,.10,1.12,.115,1.72);
    part(tube,ridge,3.85,2.86,-5.08,.135,.18,.155,1.72);
    for(let k=0;k<4;k++)box(plank,1.35+k*.37,1.58,-3.52,.34,.13,.71);
    // Taper the skiff at both ends and raise its bow.
    const skiff=new J();
    group.add(skiff);
    const hull=new re(.78,.53,.56,48);
    const boat=new R(hull,oak);
    boat.scale.z=2.18;
    skiff.add(boat);
    const inner=new R(new re(.684,.684,.02,48),beam);
    inner.scale.z=2.17;
    inner.position.y=.29;
    skiff.add(inner);
    for(const z of [-.85,0,.85]){
      const seat=new R(new ee(z?1.15:1.4,.075,.22),plank);
      seat.position.set(0,.36,z);
      skiff.add(seat);
    }
    const paddle=new R(new re(.04,.04,2.5,10),oak);
    paddle.rotation.z=1.31;
    paddle.position.set(-.55,.44,0);
    skiff.add(paddle);
    const blade=new R(new ee(.66,.075,.21),oak);
    blade.position.set(-1.83,.78,0);
    blade.rotation.z=-.26;
    skiff.add(blade);
    skiff.position.set(-2.24,0,-11.82);
    for(const [shape,materials] of batches)for(const [mat,poses] of materials){
      const mesh=new di(shape,mat,poses.length);
      poses.forEach((matrix,k)=>mesh.setMatrixAt(k,matrix));
      mesh.receiveShadow=true;
      group.add(mesh);
    }
    { // พุ่มดอกไม้ในกระบะหน้าต่าง
      const lf=new di(isleCrown(77,26,"bush"),isleLeafMat(!1,.3),7),q=new J();
      for(let k=0;k<7;k++){q.position.set(-3.74+k*.183,2.46,-2.06);q.rotation.y=k*2.1;q.scale.setScalar(.15);q.updateMatrix();lf.setMatrixAt(k,q.matrix);}
      group.add(lf);
    }
    const smoke=new di(sphere,new be({color:0xfff7e4,transparent:true,opacity:.23,depthWrite:false}),7);
    smoke.frustumCulled=false;
    group.add(smoke);
    const puff=new J();
    let elapsed=0,lit=true;
    ccsLH.toggleHouse=()=>{
      lit=!lit;
      De(lit?"🏡 เปิดไฟบ้านผู้ดูแลแล้ว":"🌙 ปิดไฟบ้านผู้ดูแลแล้ว",1500);
    };
    ccsLH.houseTick=dt=>{
      elapsed+=dt;
      skiff.position.y=ccsFloatHeight(CCS_ISLE.x-2.24,CCS_ISLE.z-11.82)+.07;
      skiff.rotation.set(.044*Math.sin(elapsed*2),.09,.057*Math.sin(elapsed*1.6));
      glass.emissiveIntensity=lit?.05+2.1*(1-h0.daylight.value):0;
      smoke.visible=lit;
      if(!lit)return;
      for(let k=0;k<7;k++){
        const t=(elapsed*.25+k/7)%1;
        puff.position.set(-4.86-t*t*1.62+.08*Math.sin(9*t),6.2+t*2.8,.26+.13*Math.sin(7*t));
        puff.scale.setScalar((.1+.38*t)*Math.min(1,5*(1-t)));
        puff.updateMatrix();
        smoke.setMatrixAt(k,puff.matrix);
      }
      smoke.instanceMatrix.needsUpdate=true;
    };
  }
