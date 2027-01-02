  var E6 = -Math.PI / 2;
  function MA() {
    return void ccsSafe(bchBuild);   // v366: ที่นั่งชายหาดใหม่ทุกจุด (64a)
  }
  // v81: ประภาคารบนเกาะเล็กกลางทะเล (โมเดล Lighthouse) · ลำแสงหมุนตอนกลางคืน
  // v272: ฐานเกาะประภาคารส่วนที่จมน้ำ ค่อยๆ กลืนเป็นสีพื้นทรายใต้ทะเล (ไม่เห็นเป็นแท่งฐานชัดๆ)
  function ccsUwFade(m) {
    m.onBeforeCompile = (sh) => {
      sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nvarying float vUwY;").replace("#include <worldpos_vertex>", "#include <worldpos_vertex>\nvUwY = (modelMatrix * vec4(transformed, 1.0)).y;");
      sh.fragmentShader = sh.fragmentShader.replace("#include <common>", "#include <common>\nvarying float vUwY;").replace("#include <color_fragment>", "#include <color_fragment>\n{ float uw = smoothstep(0.15, 2.6, -0.12 - vUwY); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.78,.66,.42)*.85, uw); }");
    };
    m.customProgramCacheKey = () => "ccsUwFade";
    return m;
  }
  var ccsLH = { g: null, beam: null, glow: null, lampM: null, t: 0 };
  // v351: พื้นเกาะละเอียด ทราย/หญ้า/หินเป็นภาพถ่ายจริง ก้อนหินผุกร่อน พุ่มใบไม้ กอหญ้าไหวลม · เงาหอประภาคารและบ้านคำนวณไว้ล่วงหน้า
  function ccsBuildLightShore(group) {
    isleInit();
    const S=360,Rn=150,U=14,pos=[],ag=[],v0=[],v1=[],idx=[],N3=ccsRockNoise3,sm=ccsOceanSmooth;
    const dirs=[];for(let k=0;k<8;k++){const a=(k+.5)/8*Math.PI;dirs.push(new H(.12,Math.sin(a)*.86,-Math.cos(a)+.5*Math.sin(a)).normalize());}
    // เงา: หอ (กระบอกเรียว) + บ้าน (กล่อง)
    const occ=(x,y,z,d)=>{
      let hit=0;const A=d.x*d.x+d.z*d.z,B=x*d.x+z*d.z,t=-B/A;
      if(t>0){const yy=y+d.y*t-1.52,q=Math.sqrt(Math.max(0,x*x+z*z-B*B/A));if(yy<15.5){const r=yy<.9?2.5:yy<11.2?1.98-.071*(yy-.9):1.9;hit=Math.max(hit,1-sm(r-.12-.02*t,r+.12+.02*t,q));}}
      let t0=0,t1=99;const lo=[-5.6,1.4,-1.9],hi=[-2.1,4.9,1.4],o=[x,y,z],D=[d.x,d.y,d.z];
      for(let k=0;k<3;k++){const a=(lo[k]-o[k])/(D[k]||1e-6),b=(hi[k]-o[k])/(D[k]||1e-6);t0=Math.max(t0,Math.min(a,b));t1=Math.min(t1,Math.max(a,b));}
      if(t1>t0&&t0>.02)hit=Math.max(hit,sm(0,.35,t1-t0));
      return hit;
    };
    const green=(x,y,z)=>{const p=N3(x*.8+3,1,z*.8)*.7+N3(x*2.6,4,z*2.6)*.3-.5,trail=sm(.55,1.15,Math.abs(x-.32*Math.sin(z)));return sm(.62,1.25,y+.85*p)*(z<0?trail:1);};
    for(let row=0;row<=Rn+U;row++)for(let k=0;k<S;k++){
      const angle=k*2*Math.PI/S,edge=ccsIslandRadius(angle),u=(row-Rn)/U;
      const r=row<=Rn?edge*Math.pow(row/Rn,.85):edge+u*u*6+u*1.2,x=r*Math.cos(angle),z=r*Math.sin(angle);
      let y=row<=Rn?ccsIslandHeight(r,angle):ccsIslandHeight(edge,angle)-u*2.2-u*u*6;
      const g=row<=Rn?green(x,y,z):0;
      y+=(.055*(N3(x*1.6,0,z*1.6)-.5)+.03*(N3(x*5,2,z*5)-.5)+g*.05*(N3(x*9,2,z*9)-.4))*(r>2.7?1:0);
      pos.push(x,y,z);
      const ht=Math.max(0,Math.hypot(x+3.8,z+.6)-1.6),cont=Math.min(sm(2.2,4.0,r)*.55+.45,sm(.1,1.6,ht)*.5+.5);
      ag.push(cont*255,g*255);
      for(let q=0;q<8;q++)(q<4?v0:v1).push(255*(1-occ(x,y+.03,z,dirs[q])));
      if(row>0){const v=row*S+k,n=row*S+(k+1)%S;idx.push(v-S,n-S,v,v,n-S,n);}
    }
    const terrain=new qe();
    terrain.setAttribute("position",new Fe(pos,3));terrain.setAttribute("ag",new Je(new Uint8Array(ag),2,true));
    terrain.setAttribute("v0",new Je(new Uint8Array(v0),4,true));terrain.setAttribute("v1",new Je(new Uint8Array(v1),4,true));
    terrain.setIndex(idx);terrain.computeVertexNormals();
    const shore=new R(terrain,isleMat("shore"));shore.receiveShadow=true;shore.name="isleShore";group.add(shore);
    // โขดหินริมน้ำ 48 ก้อน (ตำแหน่ง/ขนาดชนเดิม)
    const mat=isleMat("rock"),pose=new J(),sets=[[],[],[],[]],tint=new ae();
    for(let k=0;k<48;k++){
      const angle=[-2.85,-2.1,-.58,.28,1.03,2.52][Math.floor(k/8)]+.17*Math.sin(k*7.5);
      const size=k%8===0?1.04:.16+.46*Math.sin(13*k)**2;
      const r=ccsIslandRadius(angle)-.46+Math.cos(k*2.3)*.92,x=r*Math.cos(angle),z=r*Math.sin(angle);
      pose.position.set(x,ccsIslandHeight(r,angle)-.10*size,z);pose.scale.set(size*1.22,size*.92,size);pose.rotation.set(.24*Math.sin(k),k*2.4,.36*Math.cos(k));pose.updateMatrix();
      sets[k%4].push(pose.matrix.clone());
      if(size>.54)pt.push({x:41+x,z:Rt+94+z,hw:size*.73,hd:size*.67});
      for(let q=0;q<5;q++){   // เศษหินรอบก้อนใหญ่
        const a=k*1.3+q*1.9,d=size*(1.05+.7*N3(k,q,1)),X0=x+Math.cos(a)*d,Z0=z+Math.sin(a)*d,s=.05+.13*N3(k,q,7)**2*1.6,A=Math.atan2(Z0,X0),R1=Math.hypot(X0,Z0);
        if(Math.abs(X0)<1.2&&Z0<0)continue;
        pose.position.set(X0,(R1<ccsIslandRadius(A)?ccsIslandHeight(R1,A):.0)-.02,Z0);pose.scale.set(s*1.2,s*.8,s);pose.rotation.set(a,a*2,q);pose.updateMatrix();sets[(k+q)%4].push(pose.matrix.clone());
      }
    }
    sets.flatMap((L,q)=>{const S0=[...L].sort((a,b)=>b.getMaxScaleOnAxis()-a.getMaxScaleOnAxis()),n=Math.ceil(L.length*.22);return[[S0.slice(0,n),q,30],[S0.slice(n),q,13]]}).forEach(([L,q,det])=>{   // v360: หินก้อนเล็กใช้โมเดลเบากว่า (เดิมทุกก้อนละเอียดเท่าก้อนใหญ่ รวม 5.2 ล้านสามเหลี่ยม)
      if(!L.length)return;const im=new di(isleBoulder(31+q*9,det,{sharp:9+q*2,planes:13+q*2,strata:q%2?1.6:0}),mat,L.length);L.forEach((m,k)=>im.setMatrixAt(k,m));im.computeBoundingSphere();im.castShadow=im.receiveShadow=true;group.add(im);
      far78(im,isleBoulder(31+q*9,det>20?9:5,{sharp:9+q*2,planes:13+q*2,strata:q%2?1.6:0}),46);});
    // พุ่มไม้ 5 หย่อม + กอหญ้า
    const near=isleLeafMat(!1,.8),B=[[],[],[]];
    for(let k=0;k<64;k++){
      const angle=[-2.8,-2.12,-.62,.37,2.4][k%5]+.26*Math.sin(34*k),r=4.9+.86*Math.cos(k*2.7),x=r*Math.cos(angle),z=r*Math.sin(angle),s=.26+.44*Math.sin(k*7.3)**2;
      if(Math.abs(x)<1.35&&z<0||x>-6&&x<-3.3&&z<-2.6)continue;
      pose.position.set(x,ccsIslandHeight(r,angle)-.05,z);pose.rotation.set(.1*Math.sin(k),k*2.4,.1*Math.cos(k*3));pose.scale.set(s*1.15,s*(.8+.5*N3(k,1,1)),s);pose.updateMatrix();B[k%3].push([pose.matrix.clone(),k]);
    }
    B.forEach((L,q)=>{const im=new di(isleCrown(61+q*7,58,q===1?"tree":"bush"),near,L.length);L.forEach(([m,k],i)=>{im.setMatrixAt(i,m);const a=N3(k*1.7,q,2);im.setColorAt(i,tint.setRGB(.70+.34*a,.80+.22*a,.62+.2*(1-a)));});im.computeBoundingSphere();im.castShadow=im.receiveShadow=true;group.add(im);});
    const T=[],R0=isleRnd(12);
    for(let i=0;i<26000&&T.length<2600;i++){
      const a=R0()*6.2832,r=2.8+6*Math.sqrt(R0()),x=r*Math.cos(a),z=r*Math.sin(a);if(r>ccsIslandRadius(a)-.7)continue;
      const y=ccsIslandHeight(r,a),g=green(x,y,z);if(R0()>g*g*(.25+1.1*N3(x*1.3,7,z*1.3)))continue;
      if(x>-5.9&&x<-1.7&&z>-4.2&&z<1.7)continue;if(x>2.3&&x<5.1&&z>-5.6&&z<-3)continue;if(Math.abs(x)<.95&&z<0)continue;
      T.push([x,y,z]);
    }
    const tuft=new di(isleTuft(),near,T.length);
    T.forEach(([x,y,z],i)=>{const s=.13+.20*R0()**2+(N3(x*2,3,z*2)>.68?.12:0);pose.position.set(x,y-.02,z);pose.rotation.set((R0()-.5)*.3,R0()*6.28,(R0()-.5)*.3);pose.scale.set(s*1.1,s*(.9+.5*R0()),s*1.1);pose.updateMatrix();tuft.setMatrixAt(i,pose.matrix);const w=R0();tuft.setColorAt(i,tint.setRGB(1.0+.35*w,1.05+.12*w,.72+.2*w));});
    tuft.computeBoundingSphere();tuft.receiveShadow=true;group.add(tuft);
  }
  let ccsLookout=null;
  function ccsLookoutExit(){
    if(!ccsLookout)return;
    ccsLookout.root.visible=ccsLookout.visible;
    if(ccsLookout.scope){
      Lt.zoom=ccsLookout.zoom;
      Lt.updateProjectionMatrix();
    }
    j.yaw=Math.PI-.18;
    j.pitch=.3;
    Lt.position.set(42,4.4,157);
    ccsLookout=null;
    c0.set(0,0,0);
  }
  function ccsLookoutEnter(scope=false){
    if(ccsLookout || Se)return;
    const root=Le[0].rig.root;
    ccsLookout={root,visible:root.visible,scope:scope===true,origin:Le[0].pos.clone(),zoom:Lt.zoom};
    if(ccsLookout.scope){
      Lt.zoom*=2.2;
      Lt.updateProjectionMatrix();
    }
    j.yaw=.24;
    j.pitch=.18;
    c0.set(0,0,0);
    De(ccsLookout.scope?"🔭 เลื่อนเพื่อส่องทะเล":"ห้องชมวิว · เลื่อนซ้ายขวาเพื่อมองรอบเกาะ",3200);
  }
  function ccsLighthouse() {
    if (ccsLH.g) return;
    let i = new J();
    (i.position.set(41, 0, Rt + 94), (i.userData.noCull = !0), K.add(i)); // v82: ไกลออกไปอีก ~20% · v273: ไม่ซ่อนตามระยะ (เห็นไฟวาบจากในเมือง)
    ccsBuildLightShore(i);
    // ต้นมะพร้าว 2 ต้น (ใช้โมเดลในเกมถ้ามี)
    for (let [d, u, p] of [
      [-3.2, 2.4, 0.4],
      [3.4, -2.2, 2.1],
    ])
      if (ze("coconut_palm")) {
        let m = Zp("coconut_palm", 5.5);
        (m.position.set(d, 1.6, u), (m.rotation.y = p), i.add(m));
      }
    const {tower,lamp,windowMat,focalHeight} = ccsLighthouseTower();
    tower.rotation.y = Math.PI;
    tower.position.y = 1.52;
    const wood=wxMat("wood",0x8d6a49);
    const rope=wxMat("rope",0xcdb187);
    const bronze=wxMat("metal",0x3a332c,{box:false});
    const lantern=new X({color:0xffdd9a,emissive:0xffa238});
    const post=new re(.058,.079,.84,20);
    const slab=new ee(1.55,.085,.395);
    const last=[null,null];
    for(let k=0;k<10;k++){
      const distance=3.27+k*.42;
      const height=ccsIslandHeight(distance,-Math.PI/2);
      const plank=new R(slab,wood);
      plank.position.set(0,height+.016,-distance);
      plank.rotation.x=Math.atan2(ccsIslandHeight(distance+.2,-Math.PI/2)-ccsIslandHeight(distance-.2,-Math.PI/2),.4);
      i.add(plank);
      if(k%3)continue;
      for(let side=0;side<2;side++){
        const x=side? .87:-.87;
        const piling=new R(post,wood);
        piling.position.set(x,height+.34,-distance);
        i.add(piling);
        const top=new H(x,height+.64,-distance);
        if(last[side]){
          const delta=top.clone().sub(last[side]);
          const line=new R(new re(.023,.023,delta.length(),6),rope);
          line.position.copy(last[side]).lerp(top,.5);
          line.quaternion.setFromUnitVectors(new H(0,1,0),delta.normalize());
          i.add(line);
        }
        last[side]=top;
        if(k===0 || k===9){
          const glass=new R(new re(.087,.087,.18,8),lantern);
          glass.position.set(x,height+.83,-distance);
          const hood=new R(new re(.04,.14,.09,8),bronze);
          hood.position.set(x,height+.965,-distance);
          i.add(glass,hood);
        }
      }
    }
    ccsLH.lantern=lantern;
    buildKeeperHouse(i);
    keeperBuild(i);
    i.add(tower);
    ccsLH.lampM = lamp;
    ccsLH.windowM = windowMat;
    const a = tower.position.y+focalHeight;
    // ลำแสง: กรวยใส 2 อัน หันออกคนละทาง หมุนรอบเสา
    let c = document.createElement("canvas");
    ((c.width = 4), (c.height = 128));
    let l = c.getContext("2d"),
      h = l.createLinearGradient(0, 0, 0, 128);
    (h.addColorStop(0, "#ffffff"), h.addColorStop(0.08, "#d8d8d8"), h.addColorStop(0.3, "#707070"), h.addColorStop(0.6, "#2a2a2a"), h.addColorStop(0.85, "#0a0a0a"), h.addColorStop(1, "#000000"), (l.fillStyle = h), l.fillRect(0, 0, 4, 128));   // v395: ลำแสงจางลงเรื่อย ๆ จนหายไปเองที่ปลาย (เดิมดับห้วน ๆ ที่ 72% ของความยาว)
    let f = new X({ color: 16775880, emissive: 16775880, emissiveIntensity: 1, alphaMap: new ut(c), transparent: !0, opacity: 0, depthWrite: !1, blending: $i, side: Ke, fog: !1, toneMapped: !1 }),
      g = new J();
    g.position.set(0, a, 0);
    for (let d of [1, -1]) {
      let u = new re(0.24, 7.0, 160, 18, 1, true);   // v395: ลำแสงยาว 160 ม. (เดิม 84 ม.) ปลายกว้างขึ้นแบบลำไฟจริง
      u.translate(0, -80, 0);
      let p = new R(u, f);
      ((p.rotation.z = (d * Math.PI) / 2), (p.rotation.y = d * 0.10), (p.userData.noOcc = !0), (p.frustumCulled = !1), (p.renderOrder = 3), g.add(p));
    }
    i.add(g);
    let y = new zi(new vi({ map: CC, color: 16771776, transparent: !0, opacity: 0.9, depthWrite: !1, blending: $i, fog: !1 }));
    (y.scale.setScalar(7), y.position.set(0, a, 0), (y.userData.noOcc = !0), (y.renderOrder = 3), i.add(y));   // v395: วาดหลังผิวทะเล (ทะเล renderOrder 2) — เดิมทะเลวาดทับวงแสงครึ่งล่าง วงแสงเลยถูกตัดแบนตรงเส้นขอบน้ำ
    // v395: ไฟประภาคารส่องโดนของจริง — ไฟสปอตสองดวงหมุนตามลำแสง ส่องน้ำ หน้าผา หิน ตลอดทาง (ภาพต่ำ/มือถือไม่ใช้ เพื่อไม่ให้เครื่องหน่วง)
    if (!(typeof ccsGroundLite == "function" && ccsGroundLite())) {
      ccsLH.spots = [];
      for (const d of [1, -1]) {
        const sp = new wc(0xfff4d6, 0, 260, 0.075, 0.75, 0.6), tg = new Wt();
        sp.position.set(0, a, 0); tg.position.set(d * 120 * Math.cos(0.10), -14, -120 * Math.sin(0.10));
        sp.target = tg; g.add(tg); i.add(sp); ccsLH.spots.push({ sp, tg, d });
      }
    }
    y.material.toneMapped = !1;
    // v273: แฉกแสงแนวนอนตอนลำแสงกวาดผ่าน (เหมือนไฟประภาคารจริงที่วาบเข้าตา)
    {
      const fc = document.createElement("canvas"); fc.width = 256; fc.height = 64;
      const fx = fc.getContext("2d"), fg = fx.createRadialGradient(128, 32, 0, 128, 32, 128);
      fg.addColorStop(0, "rgba(255,255,240,1)"); fg.addColorStop(.12, "rgba(255,246,200,.75)"); fg.addColorStop(.45, "rgba(255,230,160,.18)"); fg.addColorStop(1, "rgba(255,220,150,0)");
      fx.setTransform(1, 0, 0, .25, 0, 24); fx.fillStyle = fg; fx.fillRect(0, -96, 256, 256);
      const fl = new zi(new vi({ map: new ut(fc), color: 16775880, transparent: !0, opacity: 0, depthWrite: !1, blending: $i, fog: !1, toneMapped: !1 }));
      (fl.position.set(0, a, 0), (fl.userData.noOcc = !0), (fl.userData.noCull = !0), (fl.visible = !1), (fl.renderOrder = 3), i.add(fl), (ccsLH.flare = fl));
    }
    ((ccsLH.g = i), (ccsLH.beam = g), (ccsLH.beamM = f), (ccsLH.glow = y), (window.__ccsLH = ccsLH));
  }
  function ccsLighthouseTick(i) {
    ccsLH.houseTick?.(i);
    keeperTick(i);
    if(ccsLH.lantern)ccsLH.lantern.emissiveIntensity=1.6*(1-h0.daylight.value);
    if (!ccsLH.g) return;
    const sun = Math.sin((j.time-.25)*Math.PI*2);
    const night = 1-ccsWhEase((sun+.19)/.37);
    const mist = Math.max(Math.max(0, co.cur.o-.55)*.9, co.cur.r*.79);   // v351: กลางวันฟ้าใสมีเมฆ ไม่เห็นลำแสงลอยค้าง
    const active = Math.max(night, mist*.52);
    ccsLH.t += i;
    ccsLH.beam.rotation.y = ccsLH.t*.51;
    ccsLH.beam.visible = active>.02 && !Se;
    const eye = Math.atan2(Lt.position.x-ccsLH.g.position.x,Lt.position.z-ccsLH.g.position.z);
    const br = ccsLH.beam.rotation.y, alignment = Math.max(0, Math.cos(eye-(Math.PI/2+br+.1)), Math.cos(eye-(-Math.PI/2+br-.1)));
    // v277: ไฟวาบแบบพอดี — จุดไฟสว่างขึ้นเป็นดวงเล็ก ๆ ตอนลำแสงผ่านตา มีแฉกบาง ๆ เฉพาะกลางคืน · กลางวันหมอกแค่วาบจาง ๆ ไม่ฟุ้งทั้งหอ
    const flash = alignment**90, wide = alignment**12, dark = Math.max(0, Math.min(1, (night-.15)/.6));
    const fk = flash*(.25+.75*dark);
    ccsLH.beamM.opacity = active*(.14+.22*mist)*(1+.6*wide)*(.30+.70*dark)*(1.-.70*Math.min(1,Math.max(0,(sun+.30)/.28)));   // v395: ตอนฟ้ายังสว่าง (เย็น เช้ามืด ฝนกลางวัน) ลำแสงจางลง ไม่เป็นกรวยขาวทึบ เพราะลำแสงจะเห็นชัดเฉพาะตอนฟ้ามืด
    ccsLH.glow.visible = active>.03 && !Se;
    ccsLH.glow.material.opacity = Math.min(.95, active*(.55+.40*fk));
    ccsLH.glow.scale.setScalar(5.5+2.5*dark+1.5*wide+(4+5*dark)*fk);   // v395: วงแสงรอบตะเกียงใหญ่และสว่างขึ้นตอนค่ำ เห็นเป็นดวงไฟจริงจากไกล ๆ
    if (ccsLH.flare) {
      ccsLH.flare.visible = ccsLH.glow.visible && fk > .05 && dark > .2;
      ccsLH.flare.material.opacity = Math.min(.7, active*fk*.8);
      ccsLH.flare.scale.set(4+14*fk, (4+14*fk)*.14, 1);
    }
    if (ccsLH.spots) for (const o of ccsLH.spots) { o.sp.intensity = ccsLH.beam.visible ? active*(5.5+3*mist) : 0; }
    if (globalThis.ccsLHU) { const u = globalThis.ccsLHU, aa = Math.PI/2+br+.1; u.a.value.set(ccsLH.g.position.x, ccsLH.g.position.z, ccsLH.beam.visible && !Se ? active*(.55+.45*mist)*(.4+.6*dark) : 0); u.d.value.set(Math.sin(aa), Math.cos(aa), 0); }   // v395: ส่งทิศลำแสงให้ผืนน้ำ เพื่อให้เห็นแสงกวาดบนน้ำ
    ccsLH.lampM.emissiveIntensity = active*(1.2+2.2*fk);
    ccsLH.windowM.emissiveIntensity = night*.9;
  }
  // v112: ทางเท้าใหม่จากโมเดล Sidewalk (บล็อกปูถนน + แถบอิฐแดง + ขอบคันหิน + รางหินคิวบ์)
  var ccsOldSW;
  function ccsSidewalk() {
    if (ccsSafe(rdBuild) || RD.g?.parent) return;   // v387: ถนนกับฟุตบาทชุดใหม่ (ของเดิมด้านล่างใช้เฉพาะตอนสร้างไม่สำเร็จ)
    let i = vp.sidewalk_tex,
      e = null;
    if ((i?.traverse((d) => d.isMesh && !e && (e = d.material)), !e?.map)) return;
    let t = e.map.clone();
    ((t.wrapS = gn), (t.wrapT = Fi), (t.anisotropy = 8), (t.needsUpdate = !0));
    let n = new X({ map: t, roughness: 0.92, metalness: 0 }),
      s = 340,
      o = 0.7;
    for (let [d, sa, sb] of [[1, -s / 2, s / 2], [-1, -s / 2, -97.9], [-1, -86.1, 25.6], [-1, 37.4, s / 2]]) {   // v375: ฝั่งเหนือเว้นช่องปากซอยสองช่อง
      let u = [],
        p = [],
        m = [],
        E = [],
        g = (y, x, b, w, v, _, S) => {
          // แถบยาวตามแกน x: (z0,y0,v0) → (z1,y1,v1)
          let M = u.length / 3;
          for (let [T, A, F] of [
            [sa, y, v],
            [sb, y, v],
            [sb, x, _],
            [sa, x, _],
          ])
            (u.push(T, A, 0), p.push(T * o, F));
          let T = u.length / 3 - 4;
          ((u[T * 3 + 2] = b), (u[(T + 1) * 3 + 2] = b), (u[(T + 2) * 3 + 2] = w), (u[(T + 3) * 3 + 2] = w));
          let A = S ? [0, 0, 1] : [0, 1, 0];
          for (let F = 0; F < 4; F++) m.push(A[0], A[1], A[2] * -d);
          d > 0 ? E.push(M, M + 2, M + 1, M, M + 3, M + 2) : E.push(M, M + 1, M + 2, M, M + 2, M + 3);
        },
        y = vn,
        x = vn + 0.3,
        b = vn + 0.52,
        w = vn + Xc + 0.05;
      (g(0.025, 0.025, d * y, d * x, 0.99, 0.845, !1), g(0.025, 0.065, d * x, d * x, 0.845, 0.812, !0), g(0.065, 0.065, d * x, d * b, 0.81, 0.772, !1), g(0.065, 0.065, d * b, d * w, 0.77, 0.045, !1));
      let v = new qe();
      (v.setAttribute("position", new Fe(u, 3)), v.setAttribute("normal", new Fe(m, 3)), v.setAttribute("uv", new Fe(p, 2)), v.setIndex(E), v.computeBoundingSphere());
      let _ = new R(v, n);
      ((_.receiveShadow = !0), K.add(_));
    }
    for (let d of ccsOldSW ?? []) d.visible = !1;
  }
  function TA() {
    (ccsSidewalk(), ccsLighthouse(), ccsFerris(), ccsVolcano(), ccsSeaRocks(), ccsSafe(ccsCorals), ccsStall && Cr && ((ccsStall.position.y = Math.max(0, Cr.heightAt(od.x, od.z))), (od.y = ccsStall.position.y)), ccsStallExtras());
    IH();
    ccsSafe(PC);
    ccsSafe(twnBuild), ccsSafe(ftnBuild), ccsSafe(frmBuild), ccsSafe(glfBuild), ccsSafe(alyBuild), ccsSafe(cmpBuild), (d0.group.visible = !1);   // v357: น้ำพุดนตรี
    let i = ze("beach_house");
    (i && yA(), MA(), bA());
    let e = ze("cottage");
    if (!i && (e || ze("house_003"))) {
      let d = e ? je("cottage", 7.4) : je("house_003", 7.2);
      (d.position.set(Ut.x, 0, Ut.z + 2.9), (d.rotation.y = e ? Math.PI : xk), K.add(d), d.updateMatrixWorld(!0));
      let p = new Ls(new H(Ut.x, 1, Ut.z - 12), new H(0, 0, 1)).intersectObject(d, !0)[0],
        m = p ? p.point.z : Ut.z + 0.4,
        E = e ? Ut.x + 0.93 : Ut.x;
      if (e) {
        let y = new R(
          new Te(1.4, 0.32),
          new be({
            map: ei(
              "🏠 บ้านข้าวต้ม",
              16774885,
              11875210,
              512,
              110,
            ),
          }),
        );
        (y.position.set(E, 2.85, m - 0.06), (y.rotation.y = Math.PI), K.add(y));
      } else {
        let y = g3("บ้านข้าวต้ม");
        (y.position.set(Ut.x, 0, m - 0.03), K.add(y));
      }
      mo.set(E, 0, m - 1.1);
      let g = new X({ color: 14275267, roughness: 0.95 });
      for (let y = m - 1.4, x = 0; y > Mt + 0.3; y -= 0.95, x++) {
        let b = new R(new re(0.42 + (x % 3) * 0.04, 0.46, 0.08, 9), g);
        (b.position.set(Ut.x + (x % 2 ? 0.18 : -0.18), 0.04, y), (b.rotation.y = x), (b.receiveShadow = !0), K.add(b));
      }
      for (let y of [m - 3.5, m - 7.5])
        for (let x of [-1.1, 1.1]) {
          let b = new R(new re(0.05, 0.06, 0.7, 8), new X({ color: 2829099 }));
          (b.position.set(Ut.x + x, 0.35, y), K.add(b));
          let w = new R(new we(0.12, 10, 8), new be({ color: 16773568 }));
          (w.position.set(Ut.x + x, 0.75, y), K.add(w), YE.push(w.material));
        }
    }
    if (!i) {
      let d = p3("บ้านข้าวต้ม 🐾");
      (d.position.set(Ut.x, 0, Ut.z + 0.2), K.add(d));
    }
    if (
      ((Rn = MM(K, new H(620, 0, 760), ccsHomeView.texture)),
      WE.set(
        Rn,
        i
          ? {...iE(new H(mo.x,0,Ut.z+4.45),1,16,4.2,.10),target:ccsHomeView,far:640}
          : {...iE(mo.clone().add(new H(0,0,1.1)),-1,16,4.2,1.2),target:ccsHomeView,far:640},
      ),
      (_4 = Rn.cabinet),
      H1(),
      (ed = chickenStall(
        () =>
          ze("leg_0")
            ? je("leg_0", 0.2)
            : ze("Meat_on_Bone")
              ? je("Meat_on_Bone", 0.2)
              : (pi.find((d) => d.name === "น่องไก่") ?? pi[0]).make(),
        ze("roast") ? () => je("roast", 0.42) : void 0,
      )),
      ed.group.position.copy(fn),
      (ed.group.rotation.y = Math.PI/2),
      K.add(ed.group),
      pt.push({ x: fn.x - .06, z: fn.z - .82, hw: 0.98, hd: 2.42 }, { x: fn.x + .3, z: fn.z + 1.80, hw: .5, hd: .22 }),
      !1)   /* v357: ตู้ข้าวอบอยู่ในร้านใหม่แล้ว */
    ) {
      let d = new X({ map: Cn(13208139, "#8a5a2b"), roughness: 0.7 }),
        u = new J(),
        p = new R(new ee(1.5, 0.78, 1), d);
      ((p.position.y = 0.39), u.add(p));
      let m = new R(new ee(1.62, 0.07, 1.12), new X({ color: 16774885, roughness: 0.5 }));
      ((m.position.y = 0.81), u.add(m));
      let E = new R(new ee(1.52, 0.3, 0.02), new X({ color: 14829119, roughness: 0.8 }));
      (E.position.set(0, 0.62, 0.51), u.add(E));
      {
        let y = new X({ color: 14081506, roughness: 0.25, metalness: 0.85 }),
          x = new X({ color: 16777215, roughness: 0.05, transparent: !0, opacity: 0.16, depthWrite: !1, side: Ke }),
          b = 1.4,
          w = 0.78,
          v = 0.66,
          _ = 0.845,
          S = new J();
        ((S.position.y = _), u.add(S));
        let M = (C, P, I, k, D, L, q) => {
          let $ = new R(new ee(C, P, I), k);
          return ($.position.set(D, L, q), S.add($), $);
        };
        (M(b, 0.04, w, y, 0, 0.02, 0), M(b, 0.03, w, y, 0, v, 0));
        for (let C of [-1, 1])
          for (let P of [-1, 1]) M(0.03, v, 0.03, y, C * (b / 2 - 0.015), v / 2, P * (w / 2 - 0.015));
        let T = M(b - 0.06, 0.015, w - 0.06, x, 0, 0.36, 0);
        T.renderOrder = 2;
        for (let [C, P, I, k, D] of [
          [b, v - 0.04, 0, w / 2, 0],
          [b, v - 0.04, 0, -w / 2, 0],
          [w, v - 0.04, -b / 2, 0, Math.PI / 2],
          [w, v - 0.04, b / 2, 0, Math.PI / 2],
        ]) {
          let L = new R(new Te(C, P), x);
          (L.position.set(I, 0.02 + (v - 0.04) / 2 + 0.02, k), (L.rotation.y = D), (L.renderOrder = 3), S.add(L));
        }
        let A = M(
            b - 0.1,
            0.02,
            0.06,
            new X({ color: 16756832, emissive: new ae(16751162), emissiveIntensity: 1.6 }),
            0,
            v - 0.03,
            0,
          ),
          F = new En(16756848, 1.2, 1.6, 2);
        (F.position.set(0, v - 0.1, 0), S.add(F));
        for (let [C, P, I, k] of [
          [-0.34, 0.04, -0.12, 0.1],
          [0.34, 0.04, -0.14, -0.15],
          [-0.34, 0.375, 0.08, -0.05],
          [0.34, 0.375, 0.06, 0.2],
        ]) {
          let D = je("food_rice", 0.36);
          (D.position.set(C, P, I), (D.rotation.y = k), S.add(D), ccsRiceGoods.push(D));
        }
      }
      let g = new R(
        new Te(1.3, 0.36),
        new be({
          map: ei(
            "ข้าวอบไก่ย่าง 45฿",
            16774885,
            14829119,
            512,
            140,
          ),
        }),
      );
      (g.position.set(0, 0.5, 0.525),
        u.add(g),
        u.position.set(fn.x, 0, fn.z - 2.3),
        (u.rotation.y = Math.PI/2),
        u.traverse((y) => {
          ((y.castShadow = !0), (y.receiveShadow = !0));
        }),
        K.add(u),
        pt.push({ x: fn.x, z: fn.z - 2.3, hw: 0.55, hd: 0.8 }));
    }
    {
      const u = ccsSafe(bkyBuild) ?? ccsBakeryStall();   // v359: ร้านใหม่ทั้งร้าน (60i-ccs-v359-bakery.js) · ชั้นวางขนมปังเดิมอยู่ใต้กันสาดข้างร้าน
      u.position.copy(ni);
      u.rotation.y = In;
      K.add(u);
      const originalRack=ze("bread_rack");
      const rack = originalRack ? je("bread_rack",1.23) : ccsBakerySideRack();
      const side=new H(Math.cos(In),0,-Math.sin(In));
      const front=new H(Math.sin(In),0,Math.cos(In));
      rack.rotation.y=originalRack?In-Math.PI/2:In;
      const stallBox=new mt().setFromObject(u,true), rackBox=new mt().setFromObject(rack,true);
      const stallHalf=BKY.g?BKY.W-.06:stallBox.getSize(new H()).dot(new H(Math.abs(side.x),0,Math.abs(side.z)))*.5;
      const rackHalf=rackBox.getSize(new H()).dot(new H(Math.abs(side.x),0,Math.abs(side.z)))*.5;
      const rackCenter=rackBox.getCenter(new H());
      rack.position.copy(ni).addScaledVector(side,-stallHalf-rackHalf-.28).addScaledVector(front,BKY.g?-.02:.13);
      rack.position.sub(rackCenter.setY(rackBox.min.y));
      rack.name="bakery-original-rack";
      Lo(rack);
      K.add(rack);
      // v325: ร้านปิด = ขนมในตู้หายไป ชั้นวางขนมปังมีผ้าคลุม
      {
        const cover=ccsRackCover(new mt().setFromObject(rack,true));
        cover.rotation.y=0;K.add(cover);
        ccsAddHoursGoods(u.userData.goods??[],breadHours);
        ccsAddHoursGoods([cover],breadHours,true);
      }
      const bounds=new mt().setFromObject(rack,true), center=bounds.getCenter(new H()), span=bounds.getSize(new H());
      pt.push({x:center.x,z:center.z,hw:span.x*.5,hd:span.z*.5});
      BKY.g ? pt.push({ x: ni.x + .55, z: ni.z, hw: 1.34, hd: 1.80 }) : pt.push({ x: ni.x, z: ni.z, hw: 0.8, hd: 1.6 });
      let p = mr() ? Zr(Fy) : Ic(Sh[3]),
        m = new H(Math.cos(In), 0, -Math.sin(In)),
        E = new H(Math.sin(In), 0, Math.cos(In));
      (BKY.g ? p.root.position.copy(ni).addScaledVector(E, -.14) : p.root.position.copy(ni).addScaledVector(m, 2.05).addScaledVector(E, 0.25),
        (p.yaw = In),
        K.add(p.root),
        (md = p),
        BKY.g || pt.push({ x: p.root.position.x, z: p.root.position.z, hw: 0.32, hd: 0.32 }),
        y0.push({
          rig: p,
          at: p.root.position.clone(),
          yaw: In,
          ...(BKY.g ? { lift: .42, clerk: { h: .5, work: bkWork } } : {}),
          t: 2,
          moodT: 1,
          happy: !1,
          lines: [
            "ขนมปังอบใหม่ร้อน ๆ จ้า!",
            "เพรทเซลเนยสด หอมมาก",
            "ครัวซองต์กรอบนอกนุ่มใน",
            "แวะชิมก่อนได้นะหลานชาย",
            "วันนี้อากาศดี กินโดนัทกัน!",
            "ลุงปั้มอบเองทุกเช้าเลย",
          ],
        }));
    }
    {
      let d = mr()
          ? Zr([
              "Body_12",
              "Ears_12",
              "Male_Emotion_Happy_01",
              "Hairstyle_Male_07",
              "Outwear_33",
              "Pants_06",
              "Shoe_Slippers_03",
              "Hat_01",
            ])
          : Ic(Sh[3]),
        u = new H(od.x + (SFB.ok ? -.10 : 0), 0, od.z - (SFB.ok ? .62 : .87));
      ((u.y = ccsStall?.position.y ?? 0),
        d.root.position.copy(u),
        (d.yaw = 0),
        K.add(d.root),
        pt.push({ x: u.x, z: u.z, hw: 0.3, hd: 0.3 }),
        (harbor.uncle=d),
        y0.push({
          rig: d,
          at: u.clone(),
          yaw: 0,
          t: 3,
          moodT: 2,
          happy: !1,
          deck: !0,
          lift: SFB.ok ? .52 : .42,   // v357: ยืนบนลังไม้ เห็นหน้ากับไหล่พ้นตู้ปลา
          clerk: SFB.ok ? { h: .5, work: seaWork } : { h: .46 },
          lines: [
            "ปลาสด ๆ จากทะเลเช้านี้จ้า!",
            "ปลาทูนึ่งแกะก้างให้น้องหมา",
            "แซลมอนย่างหอม ๆ ไม่ใส่เกลือ",
            "กุ้งลวกแกะเปลือกแล้วนะ",
            "มาเที่ยวทะเลเหรอหนู",
          ],
        }));
    }
    let t = mr() ? Zr(Iy) : Ic(Sh[7]);
    (t.root.position.set(fn.x - .30, .49, fn.z - 1.12),
      (t.yaw = Math.PI/2),
      K.add(t.root),
      (nA = t),
            y0.push({
        rig: t,
        at: t.root.position.clone(),
        yaw: Math.PI/2,
        clerk: { h: .5, work: chickenWork },
        t: 4,
        moodT: 2,
        happy: !1,
        lines: [
          "ไก่ย่างร้อน ๆ จ้า หอมไหมลูก",
          "ไม่ใส่ซอส ไม่เค็ม สำหรับน้องหมา",
          "ย่างเตาถ่านแท้ ๆ เลย",
          "ป้าอู้ดแถมน่องให้อีกชิ้นนะ",
          "มาเร็ว ๆ เดี๋ยวหมดก่อน!",
        ],
      }));
    for (let [d, u] of [
      [8, 60],
      [-9.5, 63.5],
      [44, 9],
      [-22, 20],
    ]) {
      let p = m3();
      (K.add(p), _d.push({ m: p, pos: new H(d, 0, u), vel: new H(), y: 0, vy: 0 }));
    }
    // v371: รถออกแบบเอง 10 คัน (65a) แทนโมเดลเดิมทั้งหมด
    const r = (d) => CAR_D[d].L;
    (carTraffic()
      .forEach((d, u) => {
        let p = carMake(d);
        p.userData.model = "car371_" + d;
        {
          let g = r(d),
            y = new J();
          p.traverse((b) => {
            let w = b;
            if (w.isMesh)
              for (let v of Array.isArray(w.material) ? w.material : [w.material])
                (/Headlight|^Emissive$/.test(v.name) && !Qh.some((_) => _.m === v) && Qh.push({ m: v, tail: !1 }),
                  /Taillight/.test(v.name) && !Qh.some((_) => _.m === v) && Qh.push({ m: v, tail: !0 }));
          });
          // v83: แสงไฟหน้าตกถึงพื้นชิดหน้ารถพอดี (เดิมเลยหน้ารถไปมาก) ทุกรุ่นใช้ความยาวจริงของรถ
          // v84: แสงไฟหน้าบนพื้นเป็นรูปพัด เริ่มที่กันชนหน้าพอดี แล้วค่อยกว้างและจางออกไป (ไม่มีช่องว่างระหว่างรถกับแสง)
          let x = new R(new Te(3.2, 6.4), ccsBeamMat());
          ((x.rotation.x = -Math.PI / 2), x.position.set(0, 0.1, g / 2 + 3.2 - 0.25), (x.visible = !1), (x.renderOrder = 2), y.add(x), al.push(x));
          {
            let b = new En(16773848, 0, 8, 1.3);
            (b.position.set(0, 0.75, g / 2 + 1.3), y.add(b), H0.push({ l: b, on: 10 }));
          }
          for (let b of [-0.55, 0.55]) {
            let w = ZE(5.5, 0.08, 1.1, 16773840, 0.22);
            ((w.rotation.x = -Math.PI / 2 + 0.06), w.position.set(b * 0.95, 0.62, g / 2 + 2.75), y.add(w));
          }
          p.add(y);
        }
        K.add(p);
        let m = r(d),
          E = { o: p, dir: 1, pos: new H(), yaw: 0, v: QE, honkT: 0, wait: 0, hl: m / 2, hw: CAR_D[d].W / 2 + .04 };
        (R4(E, !0), E.o.position.copy(E.pos), (E.o.rotation.y = E.yaw), cl.push(E));
        {
          let g = [];
          p.traverse((x) => {
            /Wheel/i.test(x.name) && g.push(x);
          });
          let y = g.filter((x) => !g.includes(x.parent));
          if (y.length) {
            ((E.wheels = y), p.updateMatrixWorld(!0));
            let x = new mt().setFromObject(y[0]);
            E.wr = Math.max(0.15, (x.max.y - x.min.y) / 2);
          }
          for (let x of y) x.userData.noMerge = !0;
          for (let x of p.children) x.children.some((b) => b.material && al.includes(b)) && (x.userData.noMerge = !0);
          oo(p, !0);
          for (let x of y) ((x.userData.noMerge = !1), oo(x, !0), (x.userData.noMerge = !0));
          for (let x of y) x.traverse((o) => { o.isMesh && (o.geometry.boundingSphere ?? o.geometry.computeBoundingSphere(), o.geometry.boundingSphere.radius > .15 && (o.userData.noSmall = !0)); });   // v371: ล้อไม่หายก่อนตัวรถตอนมองไกล
          ko && ccsSafe(() => { E.folk = [carFolk(p, 700 + d * 13), ...(d % 3 === 0 ? [carFolk(p, 760 + d * 7, d === 9 ? 2 : 1)] : [])].filter(Boolean); });   // ชาวเมืองนั่งขับจริง
        }
      }),
      (Cr = xM(K, -31, 15, -5, 34.5)),
      pt.push(...Cr.solids), ccsSafe(acaBuild), ccsSafe(hpBuild));
    // v82: ต้นไม้การ์ตูน (tree_001 / fabulous_tree) → ต้นไม้จริงชุด Trees Set A
    let a = [
      [ze("tree_r1") ? "tree_r1" : "tree_001", 7],
      [ze("tree_r4") ? "tree_r4" : "fabulous_tree_001", 6.5],
      ["lptree_1", 7.5],
      ["lptree_2", 8],
      ["coconut_palm", 8.5],
    ];
    if (
      (n1.forEach((d, u) => {
        let p = u < 48,
          E = d.position.z > Rt - 16 ? 4 : p ? [2, 0, 3, 1][u % 4] : [0, 2, 1, 3, 0, 2, 3][u % 7]; // v82: เปลี่ยนต้นไม้การ์ตูนทุกต้น (เดิมบางต้นข้าม = -1)
        if (E < 0) return;
        let [g, y] = a[E];
        if (!ze(g)) return;
        let x = Zp(g, y * (0.85 + ((u * 37) % 10) / 30));
        ((x.rotation.y = u * 1.7), d.clear(), d.scale.setScalar(1), d.add(x));
      }),
      ze("coconut_palm"))
    ) {
      let d = 0;
      // Frame the stalls from behind and leave the approach clear.
      for(const [offset,height] of [[-15.4,5.7],[-5.8,6.2],[1.5,5.1]]){
        const palm=Zp("coconut_palm",height);
        palm.position.set(od.x+offset,.015,od.z-2.1);
        palm.rotation.y=offset;
        K.add(palm);lo.push(palm.position.clone());
      }
      for (let u = -146; u <= 146; u += 4.7) {
        let p = Math.sin(u * 12.9898) * 43758.5453,
          m = p - Math.floor(p);
        if (!(Math.abs(u) < 6 || m < 0.38))
          for (let E = 0; E < (m > 0.9 ? 2 : 1); E++) {
            let g = u + (E ? 1.2 : 0) + (m - 0.5) * 1.4,
              y = Rt - 2.6 - ((m * 7.3) % 1) * 5.5 - E * 1.6;
            if ((Math.abs(g - 8) < 2.5 && Math.abs(y - 60) < 2.5) || (Math.abs(g + 6) < 2.5 && Math.abs(y - 58) < 2.5))
              continue;
            if(g>-22&&g<0)y=Rt-16.3;
            let b = Zp("coconut_palm", 6.2 + ((m * 13.1) % 1) * 2.8);
            (b.position.set(g, 0.015, y),
              (b.rotation.y = m * 6.28),
              (b.rotation.x = 0.06 + ((m * 5.7) % 1) * 0.1),
              K.add(b),
              lo.push(new H(g, 0, y)),
              d++);
          }
      }
    }
    for (let [d, u, p, m, E] of [
      ["fabulous_mushroom_001", -40, 30, 0, 2.2],
      ["lptree_1", -54, -30, 0, 8],
      [ze("tree_r2") ? "tree_r2" : "fir_001", -48, -46, 1, 7],
      ["lptree_2", -36, -40, 2, 8.4],
      [ze("tree_r3") ? "tree_r3" : "fabulous_tree_001", 20, 20, 0, 5.5],
      [ze("tree_r1") ? "tree_r1" : "big_fabulous_tree_001", 52, 22, 0, 8],
    ])
      Si(d, u, p, m, E) && lo.push(new H(u, 0, p));
    for (let [d, u, p, m] of [
      [53.5, 18.2, 1.7, 0],
      [45.2, 25.6, 1.3, 2],
      [54.8, 24.8, 2.1, 4],
      [-62, Rt - 4.2, 2.4, 1],
      [66, Rt - 3.6, 2.2, 3],
      [-104, Rt - 5, 2.6, 5],
      [112, Rt - 4.5, 2.3, 2],
      [-30, Rt - 3.2, 1.6, 0],
    ])
      if (Si("cactus_001", d, u, m, p)) {
        let E = K.children[K.children.length - 1];
        ((E.position.y = 0.015), lo.push(new H(d, 0, u)));
      }
    {
      let d = ze("tree_r1") ? ["lptree_1", "tree_r1", "lptree_2", "tree_r4", "tree_r3", "tree_r1", "tree_r2"] : ["lptree_1", "fir_001", "lptree_2", "fabulous_tree_001"],
        u = 0;
      for (let g = 0; g < 400 && u < 90; g++) {
        let y = (Math.sin(g * 12.9898) * 0.5 + 0.5) * 300 - 150,
          x = (Math.sin(g * 78.233) * 0.5 + 0.5) * (150 + Rt - 18) - 150;
        if (
          (Math.abs(y) < 72 && x > -58) ||
          Math.abs(x) < Mt + 4 ||
          (Math.abs(y - Hi.x) < 16 && Math.abs(x - Hi.z) < 14) ||
          Math.abs(y - 30) < 6 ||
          Math.abs(y + 46) < 6
        )
          continue;
        let b = d[g % d.length];
        if (!ze(b)) continue;
        let w = Zp(b, 6 + (g % 5) * 1.3);
        (w.position.set(y, 0, x), (w.rotation.y = g), K.add(w), lo.push(new H(y, 0, x)), u++);
      }
      let p = [
        [hn, 0],
        [Hr, 6.5],
        [fn, 4.5],
        [new H(fn.x, 0, fn.z + 4.5), 5.5],
        [Ti, 6.5],
        [new H(fn.x + 2.4, 0, fn.z + 1), 3],
        [ni, 4.5],
        [new H(-9, 0, Mt + 0.6), 3.5],
        [new H(Ut.x, 0, Ut.z + 2), 10],
        [new H(Ut.x - 2, 0, Ut.z + 11), 5],
      ];
      for (let g = Mt; g < Ut.z + 6; g += 3) p.push([new H(Bo, 0, g), 2.6]);
      let m = [];
      K.traverse((g) => {
        if (!g.userData.tree) return;
        let y = g.getWorldPosition(new H());
        (marketReserve(y) || ccsNewLand(y.x, y.z) || eb(y, 2) || inGarden(y, 2.5) || p.some(([x, b]) => Math.hypot(y.x - x.x, y.z - x.z) < b)) && m.push(g);
      });
      for (let g of m) {
        let y = g.getWorldPosition(new H());
        g.parent?.remove(g);
        let x = lo.findIndex((b) => Math.hypot(b.x - y.x, b.z - y.z) < 0.6);
        x >= 0 && lo.splice(x, 1);
      }
    }
    qC();   // v369: เอารถบ้าน ถังไม้ แผงผ้าแดง โต๊ะ และเกวียนริมถนนออก (เกะกะทางเดิน)
    let l = ((d, u, p, m, E, g, y) => {
      let x = document.createElement("canvas");
      ((x.width = d), (x.height = u));
      let b = x.getContext("2d");
      y(b);
      let w = new ut(x);
      return ((w.colorSpace = Ye), w);
    })(1024, 184, 0.144, 0.031, 0.887, 0.164, (d) => {
      let u = d.createLinearGradient(0, 0, 1024, 0);
      (u.addColorStop(0, "#ffd6e4"),
        u.addColorStop(1, "#fff1c9"),
        (d.fillStyle = u),
        d.fillRect(0, 0, 1024, 184),
        (d.fillStyle = "#b5338a"),
        (d.font = "700 74px Mitr, sans-serif"),
        (d.textAlign = "center"),
        d.fillText("ChowChowStory", 512, 92),
        (d.fillStyle = "#8a5a2b"),
        (d.font = "600 40px Mitr, sans-serif"),
        d.fillText(
          "เมืองของน้องเชาเชา \xB7 มาเที่ยวกันนะ!",
          512,
          150,
        ));
      let p = (m, E, g, y) => {
        (d.save(),
          d.translate(m, E),
          d.rotate(y),
          (d.fillStyle = "rgba(242,140,40,.55)"),
          d.beginPath(),
          d.ellipse(0, g * 0.35, g * 0.62, g * 0.5, 0, 0, Math.PI * 2),
          d.fill());
        for (let [x, b] of [
          [-0.62, -0.38],
          [-0.22, -0.72],
          [0.22, -0.72],
          [0.62, -0.38],
        ])
          (d.beginPath(), d.ellipse(x * g, b * g, g * 0.2, g * 0.26, 0, 0, Math.PI * 2), d.fill());
        d.restore();
      };
      for (let m = 0; m < 7; m++) p(205 + m * 105, 170 + (m % 2 ? -6 : 4), 11, 1.57 + (m % 2 ? 0.25 : -0.25));
    });
    {
      let d = new Image();
      ((d.onload = () => {
        let u = l.image,
          p = u.getContext("2d"),
          m = 170,
          E = (m * d.width) / d.height;
        for (let g of [86, 938]) p.drawImage(d, g - E / 2, 7, E, m);
        l.needsUpdate = !0;
      }),
        (d.src = id("logo_chow")));
    }
    let h = (d) =>
      d?.traverse((u) => {
        let p = u;
        if (!p.isMesh) return;
        (Array.isArray(p.material) ? p.material : [p.material]).forEach((E, g) => {
          if (E.name === "scrolling text") {
            p.visible = !1;
            return;
          }
          let y = E.name === "Billboard" ? l : null;
          if (!y) return;
          {
            let b = p.geometry.clone(),
              w = b.getAttribute("position"),
              v = b.getAttribute("uv"),
              _ = b.getIndex(),
              S = new Float32Array(w.count * 2);
            if (v) for (let L = 0; L < w.count; L++) ((S[L * 2] = v.getX(L)), (S[L * 2 + 1] = v.getY(L)));
            let M = b.groups.find((L) => L.materialIndex === g) ?? { start: 0, count: _ ? _.count : w.count },
              T = new Set();
            for (let L = M.start; L < M.start + M.count; L++) T.add(_ ? _.getX(L) : L);
            let A = [1e9, 1e9, 1e9],
              F = [-1e9, -1e9, -1e9];
            for (let L of T)
              for (let q = 0; q < 3; q++) {
                let $ = w.getComponent(L, q);
                ((A[q] = Math.min(A[q], $)), (F[q] = Math.max(F[q], $)));
              }
            let C = [0, 1, 2].map((L) => F[L] - A[L]),
              P = C.indexOf(Math.min(...C)),
              I = [0, 1, 2].filter((L) => L !== P),
              k = C[I[0]] >= C[I[1]] ? I[0] : I[1],
              D = k === I[0] ? I[1] : I[0];
            for (let L of T)
              ((S[L * 2] = (w.getComponent(L, k) - A[k]) / C[k]),
                (S[L * 2 + 1] = (w.getComponent(L, D) - A[D]) / C[D]));
            (b.setAttribute("uv", new Je(S, 2)), (p.geometry = b));
          }
          let x = new be({ map: y, side: Ke, polygonOffset: !0, polygonOffsetFactor: -1 });
          Array.isArray(p.material) ? (p.material[g] = x) : (p.material = x);
        });
      });
    tsnInit();   // v370: ป้ายเมืองใหม่ (64c)
    {
      let d = Si("Graffiti_03", -10.5, -12.9, Math.PI / 2, 3.2);
      d &&
        ((d.position.y = 0.4),
        d.traverse((u) => {
          let p = u;
          if (p.isMesh) {
            let m = p.material;
            ((m.transparent = !0),
              (m.alphaTest = 0.3),
              (m.side = Ke),
              (m.polygonOffset = !0),
              (m.polygonOffsetFactor = -2));
          }
        }));
    }
    // v376: เอาถังขยะใบใหญ่สองใบของเมืองเก่าออก (โมเดลหยาบ ไม่เข้ากับเมืองใหม่) สวนมีถังขยะของตัวเองแล้ว
    for (let [d, u, p] of [
      [39.5, 25, 2.4],
      [59, 25, -2.4],
    ])
      Si("Spotlight_02", d, u, p, 5.2, [0.6, 0.6]);
    let f = [
      ["Eco_Building_Slope", -60, -150, 70],
      ["Eco_Building_Terrace", -15, -158, 34],
      ["Regular_Building_TwistedTower_Large", 25, -165, 72],
      ["Eco_Building_Grid", 70, -150, 62],
    ];
    if (ze("Eco_Building_Grid")) {
      let d = new R(new ee(260, 2, 40), new bt({ color: 13623472 }));
      (d.position.set(5, -0.6, -158), K.add(d));
      for (let [u, p, m, E] of f) Si(u, p, m, 0, E);
    }
  }
  function wA() {
    // v388: ตู้คีบใหม่ (63h) ตั้งบนแท่นหลังแนวฟุตบาท แนวเดียวกับตู้กดน้ำ
    const l = -36, s = -11.24, h = h3(); h.group.position.set(l, 0, s); K.add(h.group);
    { const d = new En(0xfff0f6, 0, 7, 1.3); d.position.set(l, 2.5, s + 1.6); K.add(d); H0.push({ l: d, on: 3.5 }); pd(l, s + 1.6, 2.2); }
    gl.push({ c: h, pos: new H(l, 0, s), front: new H(l, 0, s + 1.45) }); pt.push({ x: l, z: s + .06, hw: .66, hd: .66 });
    H1();
  }
  var I4 = [],
    Hr = new H(37.5, 0, 12.6),
    Ot = null,
    jc = (() => {
      let i = new J(),
        e = new R(new yt(0.35, 0.7, 4), new be({ color: 16765503 }));
      ((e.rotation.x = Math.PI), i.add(e));
      let t = new R(new vt(0.9, 0.06, 6, 28), new be({ color: 16765503 }));
      return ((t.rotation.x = -Math.PI / 2), (t.position.y = -2.8), i.add(t), (i.visible = !1), K.add(i), i);
    })();
  function vA() {
    let t = document.createElement("canvas");
    ((t.width = 1024), (t.height = 640));
    let n = t.getContext("2d");
    ((n.fillStyle = "#c9935a"), n.fillRect(0, 0, 1024, 640));
    for (let r = 0; r < 2500; r++)
      ((n.fillStyle = `rgba(${Math.random() < 0.5 ? "90,50,20" : "255,230,190"},${Math.random() * 0.18})`),
        n.fillRect(Math.random() * 1024, Math.random() * 640, 3, 3));
    ((n.fillStyle = "#fff6e5"),
      n.beginPath(),
      n.roundRect(40, 30, 944, 170, 26),
      n.fill(),
      (n.lineWidth = 8),
      (n.strokeStyle = "#8a5a2b"),
      n.stroke(),
      (n.fillStyle = "#8a5a2b"),
      (n.textAlign = "center"),
      (n.textBaseline = "middle"),
      (n.font = "700 92px Mitr, sans-serif"),
      n.fillText("บอร์ดรับงาน", 1024 / 2 - 60, 98),
      (n.font = "600 44px Mitr, sans-serif"),
      (n.fillStyle = "#b5338a"),
      n.fillText(
        "ทำงานได้เงิน 💰 + ค่า EXP ⭐",
        1024 / 2 - 60,
        164,
      ),
      [
        ["📦", "ส่งพัสดุ", "#ffe9a8"],
        ["🗑", "เก็บขยะ", "#c9f0d8"],
        ["✉️", "ส่งจดหมาย", "#d6e9ff"],
      ].forEach(([r, a, c], l) => {
        let h = 70 + l * 315,
          f = 250,
          d = (l - 1) * 0.05;
        (n.save(),
          n.translate(h + 140, f + 160),
          n.rotate(d),
          (n.fillStyle = "rgba(0,0,0,.18)"),
          n.fillRect(-132, -152, 280, 330),
          (n.fillStyle = c),
          n.fillRect(-140, -160, 280, 330),
          (n.fillStyle = "#e2463f"),
          n.beginPath(),
          n.arc(0, -140, 14, 0, 7),
          n.fill(),
          (n.font = "96px 'Apple Color Emoji','Segoe UI Emoji','Noto Color Emoji',sans-serif"),
          (n.fillStyle = "#241c15"),
          n.fillText(r, 0, -40),
          (n.font = "700 52px Mitr, sans-serif"),
          n.fillText(a, 0, 70),
          (n.font = "500 34px Mitr, sans-serif"),
          (n.fillStyle = "#6b4220"),
          n.fillText("กดรับงาน", 0, 128),
          n.restore());
      }));
    let o = new ut(t);
    return ((o.colorSpace = Ye), (o.anisotropy = 4), o);
  }
  function RA() {
    let i = new J();
    i.position.copy(Hr);
    let e = new X({ map: Cn(10508330, "#5a2e12"), roughness: 0.8 }),
      t = 3.4,
      n = 2.1,
      s = 1.95;
    for (let l of [-t / 2 - 0.05, t / 2 + 0.05]) {
      let h = new R(new ee(0.16, s + n / 2 + 0.2, 0.16), e);
      (h.position.set(l, (s + n / 2 + 0.2) / 2, 0), i.add(h));
    }
    let o = new R(new ee(t + 0.2, n + 0.2, 0.1), e);
    ((o.position.y = s), i.add(o));
    let r = new R(new Te(t, n * (t / n) * (640 / 1024)), new be({ map: vA() }));
    (r.position.set(0, s, -0.06), (r.rotation.y = Math.PI), i.add(r));
    let a = new R(new ee(t + 0.7, 0.12, 0.7), new X({ color: 12735807 }));
    ((a.position.y = s + n / 2 + 0.25), i.add(a));
    let c = new R(new gt(0.34, 32), new be({ map: io("st_board", 16777215, 11875210, 256, 0.1), transparent: !0 }));
    (c.position.set(-t / 2 + 0.48, s + n / 2 - 0.37, -0.08),
      (c.rotation.y = Math.PI),
      i.add(c),
      i.traverse((l) => {
        l.castShadow = !0;
      }),
      K.add(i),
      pt.push({ x: Hr.x, z: Hr.z, hw: t / 2 + 0.2, hd: 0.3 }));
  }
  function c1() {   // v216: ป้ายงานบนจอ
    let i = it("jobChip");
    if ((i.classList.toggle("on", !!Ot), !Ot)) {
      jc.visible = !1;
      return;
    }
    let e = ccsJobChipText(), h = `💼 ${e}`;
    i.dataset.h !== h && ((i.dataset.h = h), (i.innerHTML = h), (i.title = `${Ot.title}: ${e}`));
  }
  function _A() {   // v216: บอร์ดงานแบบใหม่ (ไฟล์ 49d)
    ccsJobBoard();
  }
  function SA(i) {
    ccsJobStart(i);
  }
  function HA(i) {
    return ccsJobAct(i);
  }
  function AA(i) {
    ccsJobTick(i);
  }
  var F4 = {
    petshop: [
      "Dog_01",
      "Barney_01",
      "Cat_01",
      "Bear_01",
      "Rabbit_01",
      "Barney_01",
      "Bowl",
      "Panda_01",
      "Fox_01",
      "Bowl",
    ],
    chow: [
      "Dog_01",
      "Barney_01",
      "Cat_01",
      "Bear_01",
      "Rabbit_01",
      "Bowl",
      "Carton_Box_1",
      "Carton_Box_2",
      "Bowl",
      "Panda_01",
      "Fox_01",
      "Bottle_2",
    ],
    grocery: [
      "Apple_Red",
      "Orange",
      "Tomato",
      "Pumpkin",
      "Watermelon",
      "Bread_1",
      "Bread_2",
      "Bread_3",
      "Bottle_1",
      "Bottle_3",
      "Juice_Box",
      "Carton_Box_2",
      "Chips_1",
      "Chips_2",
      "Soda_Can_2",
      "Ketchup",
      "Mustard",
    ],
    clinic: ["Bottle_4", "Bottle_5", "Bottle_6", "Carton_Box_1", "Mug_1", "Bottle_4"],
    groom: ["Bottle_2", "Bottle_3", "Bottle_5", "Mug_2", "Bowl"],
    pet: ["egg_001", "egg_002", "Chick_01", "Bowl", "Pumpkin"],
  };
  function CA(i, e) {
    if(i==="petshop")return;
    if (i === "groom" && e.decor && typeof ccsGroomDecor == "function") return ccsGroomDecor(e);   // v334: ของร้านอาบน้ำจริงบนหลังตู้แทนแก้ว/ชาม/ขวด
    let t = (F4[i] ?? []).filter((s) => ze(s));
    if (!t.length || !e.decor || (i === "grocery" && ze("dk_chips_0"))) return;
    let n = 0;
    for (let s of e.decor) {
      if (
        ((n++ * 7919) % 100) / 100 >
        (i === "grocery" && ze("donki_store") ? 1.01 : i === "chow" || i === "grocery" ? 0.72 : 0.45)
      )
        continue;
      let o = t[(n * 31 + Math.floor(s.pos.x * 3)) % t.length],
        r = je(o, s.level > 2 ? 0.42 : 0.36);
      (r.position.copy(s.pos).sub(e.origin), (r.rotation.y = s.ry + (Math.random() - 0.5) * 0.5), e.group.add(r));
    }
    if (i === "chow")
      for (let [s, o, r] of [
        [-1.9, 2.6, 16748472],
        [0, 3.7, 8374520],
        [1.5, 2.4, 16765503],
      ]) {
        let a = new R(new vt(0.55, 0.22, 10, 24), new X({ color: r, roughness: 0.95 }));
        ((a.rotation.x = -Math.PI / 2), a.position.set(s, 0.2, o), e.group.add(a));
        let c = new R(new re(0.55, 0.55, 0.12, 24), new X({ color: 16774885, roughness: 0.95 }));
        (c.position.set(s, 0.08, o),
          e.group.add(c),
          e.solids.push({ x: e.origin.x + s, z: e.origin.z + o, hw: 0.6, hd: 0.6 }));
      }
  }
  var Zc = [],
    yr = new Tn(40, 2, 1, 60),
    b6 = 0,
    z3 = 0;
  yr.layers.enableAll();
  yr.layers.disable(5);   // v350: เหมือนกล้อง ha
  function kA(i, e) {
    let t = i,
      n = t.fz ?? i.z,
      s = i.id==="clinic" ? 2.52 : Math.max(2.2, Math.min(4.2, t.top ?? 3.2) - 0.05),
      o = t.winX ? t.winX[0] + 0.02 : i.x - (i.w - 0.3) / 2,
      r = t.winX ? t.winX[1] - 0.02 : i.x + (i.w - 0.3) / 2;
    {
      let y = [];
      K.children.forEach((w) => {
        w.userData.prop === "shop" && y.push(w);
      });
      let x = new Ls(),
        b = (t.fz ?? i.z) - (i.id === "grocery" ? 0.55 : 0.45) / 2;
      for (let w of [-1, 1]) {
        let v = 1 / 0;
        for (let _ of [0.9, 1.6, 2.3]) {
          (x.set(new H(i.x + w * (i.w / 2 + 4), _, b), new H(-w, 0, 0)), (x.far = i.w / 2 + 4));
          let S = x
            .intersectObjects(y, !0)
            .find((M) => M.object.visible !== !1 && Math.abs(M.point.x - i.x) < i.w / 2 + 0.6);
          S && (v = Math.min(v, Math.abs(S.point.x - i.x)));
        }
        if (v < 1 / 0) {
          let _ = i.x + w * (v - 0.24);
          w < 0 ? (o = Math.max(o, _)) : (r = Math.min(r, _));
        }
      }
    }
    let a = r - o,
      c = (o + r) / 2,
      l = i.id === "grocery" ? 0.55 : 0.45,
      h = 5,
      f = new qn(1024, Math.round((1024 * s) / a), { type: Zi });
    f.texture.colorSpace = fi;
    let d = e.origin,
      u = d.z + e.D / 2,
      p = new H(d.x + (c - i.x), s / 2, u + h),
      m = new H(d.x + (c - i.x), s / 2, u - 20),
      E = new R(new Te(a, s), new be({ map: f.texture, toneMapped:false }));
    (E.position.set(c, s / 2, n - l), K.add(E));
    let g = new be({ color: 3813416 });
    for (let y of [-1, 1]) {
      let x = new R(new Te(l, s), g);
      (x.position.set(c + (y * a) / 2, s / 2, n - l / 2), (x.rotation.y = (-y * Math.PI) / 2), K.add(x));
    }
    Zc.push({
      ins: e,
      rt: f,
      pos: p,
      look: m,
      fov: (2 * Math.atan(s / 2 / h) * 180) / Math.PI,
      aspect: a / s,
      near: h + 0.08,
      at: new H(i.x, 0, i.z),
      done: !1,
    });
  }
  function x6(i) {
    (yr.position.copy(i.pos),
      (yr.fov = i.fov),
      (yr.aspect = i.aspect),
      (yr.near = i.near),
      (yr.far = 40),
      yr.updateProjectionMatrix(),
      yr.lookAt(i.look));
    let e = !i.ins.group.parent;
    e && K.add(i.ins.group);
    for (const m of i.ins.martHide ?? []) m.visible = !1;   // v355: ของชิดผนังหน้าร้านจะหันหลังให้กระจก ไม่ต้องวาดลงภาพในกระจก
    let t = x0.intensity,
      n = ii.intensity;
    // v406: ภาพในกระจกต้องตรงกับเวลาเปิดร้าน — ปิดร้านแล้วไม่มีคนในภาพ และไฟในร้านหรี่
    //   เดิมถ่ายภาพไว้ตอนยังเปิดอยู่แล้วใช้ภาพเดิมต่อ คนขายกลับบ้านไปแล้วแต่ยังเห็นยืนอยู่หลังเคาน์เตอร์
    const sh406 = zn.find((q) => q.inside === i.ins), op406 = !sh406 || day403(sh406.def.id), hid406 = [];
    i.op406 = op406; i.sk406 = sh406?.keeper;
    if (!op406) for (const r of [sh406.keeper, ...(sh406.roster403 ?? []).map((q) => q.r)]) r?.root.visible && (hid406.push(r.root), (r.root.visible = !1));
    ((x0.intensity = op406 ? Math.max(t, 1.25) : Math.min(t, .30)), (ii.intensity = op406 ? Math.max(n, 0.5) : Math.min(n, .12)));
    let s = K.fog, au = dn.shadowMap.autoUpdate;
    (((dn.shadowMap.autoUpdate = !1), (K.fog = null)),   // v350: ภาพในกระจกไม่ต้องคำนวณเงาเมืองใหม่
      dn.setRenderTarget(i.rt),
      (i.w0 = dn.soft.wait), ccsSoftOn(0), (dn.soft.budget = 14),
      dn.render(K, yr),
      ccsSoftOff(),
      dn.setRenderTarget(null),
      (dn.shadowMap.autoUpdate = au),
      (K.fog = s),
      (i.done = !(dn.soft.wait > i.w0 && (i.tr = (i.tr ?? 0) + 1) < 25)),   // v373: ยังมีชิ้นที่ shader ไม่เสร็จ → อีกครึ่งวินาทีวาดใหม่
      (i.hold = performance.now() + 500),
      (i.at0 = performance.now()),
      (x0.intensity = t),
      (ii.intensity = n),
      e && K.remove(i.ins.group));
    for (const m of i.ins.martHide ?? []) m.visible = !0;
    for (const o of hid406) o.visible = !0;
  }
  // v79: เดินเข้าใกล้ประตูร้าน (<14 ม.) → ทยอยส่งโมเดล/ภาพในร้านขึ้นการ์ดจอทีละ 40 ชิ้นต่อเฟรม
  // เข้าร้านแล้วจะไม่ค้าง (เดิมถูกจังมาร์ทต้องอัปโหลด ~400 เมช + 50 ภาพในเฟรมเดียวตอนเข้าประตู)
  var cW = { shop: null, list: null, k: 0, rt: null, cam: null, done: new Set() };
  const CCS_WARM_LAYER = 7;   // v341: เลเยอร์ชั่วคราวตอนเตรียมร้าน (ไม่มีระบบอื่นใช้)
  function ccsWarmShop() {
    let i = Le[0];
    if (Se || !j.started || !i || (si==="auto" && TE%3!==0)) return;
    if (!cW.list) {
      let a = null,
        l = 14;
      for (let c of zn) {
        let h = c.door ? Math.hypot(i.pos.x - c.door.x, i.pos.z - c.door.z) : 1 / 0;
        !cW.done.has(c) && h < l && ((a = c), (l = h));
      }
      if (!a) return;
      ((cW.shop = a), (cW.list = []), (cW.k = 0));
      a.inside.group.traverse((c) => {
        (c.isMesh || c.isPoints || c.isSprite) && cW.list.push(c);
      });
      (cW.rt ?? (cW.rt = new qn(4, 4, { type: Zi })), cW.cam ?? (cW.cam = new Tn(60, 1, 0.1, 60)));
      return;
    }
    let e = cW.shop.inside.group,
      t = !e.parent,
      n = cW.list.slice(cW.k, cW.k + 40),
      s = new Set(n),
      o = [],
      r = dn.shadowMap.autoUpdate,
      // v341: (1) วาดเฉพาะ 40 ชิ้นที่กำลังเตรียม + ไฟทุกดวงที่กล้องหลักเห็น (ผ่านเลเยอร์ CCS_WARM_LAYER)
      //        เดิมวาดทั้งเมืองจากกล้องในร้านทุกขั้น (~350 draw call/ครั้ง) ทั้งที่ต้องการแค่ 40 ชิ้น
      //   (2) ภาพไม่ใช่ "สูง" = เกมวาดลงจอตรง → เตรียมแบบวาดลงจอ 1 พิกเซล (shader ชุดเดียวกับตอนเข้าร้านจริง)
      //        เดิมวาดลง render target → ได้ shader อีกชุด (สีเชิงเส้น/ไม่มี tone mapping) → พอเข้าร้านจริงยังต้องคอมไพล์ใหม่ = กระตุก
      //        เฟรมนี้วาดภาพหลักทับทั้งจอทีหลังอยู่แล้ว พิกเซลนั้นจึงไม่โผล่ให้เห็น
      scr = !rE,
      lm = [],
      vp = scr ? dn.getViewport(cW.vp ?? (cW.vp = new Kt())) : null,
      sc = scr ? dn.getScissor(cW.sc ?? (cW.sc = new Kt())) : null,
      st = scr ? dn.getScissorTest() : !1;
    cW.k += 40;
    try {
      t && K.add(e);
      for (let a of cW.list) (o.push([a, a.visible, a.frustumCulled]), s.has(a) ? (a.frustumCulled = !1) : (a.visible = !1));
      for (let a of n) (lm.push([a, a.layers.mask]), a.layers.enable(CCS_WARM_LAYER));
      K.traverse((a) => { a.isLight && a.layers.test(Lt.layers) && (lm.push([a, a.layers.mask]), a.layers.enable(CCS_WARM_LAYER)); });
      cW.cam.layers.set(CCS_WARM_LAYER);
      (cW.cam.position.copy(e.position).add(new H(0, 3, 0)),
        cW.cam.updateMatrixWorld(),
        (dn.shadowMap.autoUpdate = !1),
        scr ? (dn.setRenderTarget(null), dn.setViewport(0, 0, 1, 1), dn.setScissor(0, 0, 1, 1), dn.setScissorTest(!0)) : dn.setRenderTarget(cW.rt),
        (cW.w0 = dn.soft?.wait ?? 0), ccsSoftOn(0), dn.render(K, cW.cam), ccsSoftOff(),
        (dn.soft?.wait ?? 0) > cW.w0 && (cW.re = (cW.re ?? 0) + 1) < 60 ? (cW.k -= 40) : (cW.re = 0));   // v373: ชิ้นที่ shader ยังไม่เสร็จ รอบหน้าลองใหม่ ไม่หยุดรอ
    } catch (a) {
      (console.warn("warm shop", a), (cW.k = cW.list.length));
    } finally {
      ccsSoftOff();
      (dn.setRenderTarget(null), (dn.shadowMap.autoUpdate = r));
      scr && (dn.setViewport(vp), dn.setScissor(sc), dn.setScissorTest(st));
      for (let [a, m] of lm) a.layers.mask = m;
      for (let [a, c, l] of o) ((a.visible = c), (a.frustumCulled = l));
      t && K.remove(e);
    }
    cW.k >= cW.list.length && (cW.done.add(cW.shop), (cW.list = null), console.log(`[perf] เตรียมร้าน ${cW.shop.def.name} ล่วงหน้าแล้ว`));
  }
  // v341: ภาพหน้าร้าน (x6) วาดลง render target ด้วยกล้อง yr ที่เห็นทุกเลเยอร์ → ใช้ shader คนละชุดกับภาพหลัก
  //   เดิมคอมไพล์ตอนเดินเข้าใกล้ร้านครั้งแรก (~80 ตัวในเฟรมเดียว = ค้างตอนเข้าเขตร้านค้า)
  //   → สั่งคอมไพล์ล่วงหน้าตอนโหลดเสร็จ (ไม่รอผล การ์ดจอคอมไพล์เบื้องหลังระหว่างหน้าเริ่มเกม) ภาพเหมือนเดิมทุกอย่าง
  // v406: แบ่งคอมไพล์ทีละก้อน รอการ์ดจอทำเสร็จก่อนค่อยส่งก้อนถัดไป
  //   เดิมส่งทั้งเมืองเข้าคิวพร้อมกันตอนปุ่มออกเดินเพิ่งเปิด พอกดเล่นทันที shader ที่ต้องใช้จริงไปต่อท้ายคิว เกมเลยค้างรอทั้งคิว
  function ccsWarmSnapProgs() {
    if (!Zc.some((s) => !s.done)) return;
    ccsFaceLights();
    const L = [...K.children], ps = dn.properties; let set = null;
    for (const s of Zc) if (!s.done && s.ins?.group && !s.ins.group.parent) L.push(...s.ins.group.children);
    const step = () => {
      if (set) { for (const m of set) if (ps.get(m).currentProgram?.isReady() ?? !0) set.delete(m); if (set.size) return void setTimeout(step, 60); set = null; }
      if (!L.length) return;
      if (Se || document.hidden) return void setTimeout(step, 500);
      const tg = dn.getRenderTarget(), fog = K.fog, n0 = dn.info.programs.length, t0 = performance.now(), all = new Set();
      try {
        dn.setRenderTarget(VE); K.fog = null;
        while (L.length && dn.info.programs.length - n0 < 3 && performance.now() - t0 < 4) {
          const B = L.splice(0, 60);
          for (const m of dn.compile({ traverse: (f) => B.forEach((o) => o.traverse(f)), traverseVisible() {} }, yr, K)) all.add(m);
        }
      } catch (e) { console.warn("warm snap", e); } finally { K.fog = fog; dn.setRenderTarget(tg); }
      if (dn.info.programs.length > n0) set = all;
      setTimeout(step, 30);
    };
    step();
  }
  // v350: โมเดลที่โหลดทีหลัง (วาฬ โลมา) → คอมไพล์ shader เบื้องหลังให้เสร็จก่อนค่อยใส่ในฉาก เดินมาถึงทะเลครั้งแรกจึงไม่ค้าง
  function ccsAddReady(root) {
    const put = () => K.add(root);
    try { ccsPlayTarget(() => dn.compileAsync(root, Lt, K)).then(put, put); } catch (e) { put(); }
  }
  // v350: ตอนหน้าโหลดเกม ส่งภาพ+โมเดลในร้านทุกร้านขึ้นการ์ดจอทีละนิด แล้ววาดภาพกระจกหน้าร้านให้เสร็จ
  //   เดิมร้านของชำ (386 ภาพ 650 ชิ้น) ถูกส่งขึ้นในเฟรมเดียวตอนเดินเข้ามาในระยะ 35 ม. = ค้างครั้งแรกที่เข้าใกล้ร้าน
  async function ccsWarmShops350(label, frame) {
    label && (label.textContent = "เตรียมร้านค้า ");
    // v380: ปั้นรถเข็นและเครื่องมือหมอครบชุดวางรอไว้ตั้งแต่หน้าโหลด (เดิมเพิ่งปั้นตอนกดตรวจครั้งแรก = ค้าง และก่อนหน้านั้นห้องตรวจโล่ง)
    ccsClinic && ccsSafe(() => { const W = vetGear(); W.neck.visible = W.tb.visible = W.tb2.visible = !1; vetRest370(W); });
    // ชุดอาบน้ำตัดขนก็เช่นกัน (ฝักบัว ไดร์ แปรง กรรไกร น้ำหอม)
    ONS.a && SPA.tub && ccsSafe(() => { const W = spaKit(); spaRest(W, {}); W.fo.visible = !1; W.jet.visible = !1; W.bub.forEach((b) => (b.o.visible = !1)); });
    const done = new Set(); let t = performance.now();
    const breathe = async () => { if (performance.now() - t > 24) { await frame(); t = performance.now(); } };
    for (const s of zn) {
      const texs = [];
      s.inside.group.traverse((m) => { for (const M of [].concat(m.material ?? [])) for (const k in M) { const T = M[k]; T?.isTexture && T.image && !done.has(T) && (done.add(T), texs.push(T)); } });
      for (const T of texs) { try { dn.initTexture(T); } catch (e) {} await breathe(); }
      const z0 = Zc.find((q) => q.ins === s.inside);
      if (z0 && !z0.done) { try { x6(z0); } catch (e) { console.warn("warm shop", e); } await frame(); }
    }
    // มองจากกลางห้องหนึ่งครั้ง + วิวนอกหน้าต่างหนึ่งครั้ง ให้ทุกอย่างอยู่บนการ์ดจอครบก่อนเริ่มเล่น (หน้าโหลดบังภาพอยู่)
    const cam = Lt.clone(), room = (g, at, look) => {
      const add = !g.parent, au = dn.shadowMap.autoUpdate;
      add && K.add(g); cam.position.copy(at); cam.lookAt(look); cam.updateMatrixWorld();
      try { dn.shadowMap.autoUpdate = !1; dn.setRenderTarget(rE ? VE : null); dn.render(K, cam); } finally { dn.setRenderTarget(null); dn.shadowMap.autoUpdate = au; add && K.remove(g); }   // v373: วาดลงเป้าแบบเดียวกับตอนเล่น (ภาพสูง) shader จะได้เป็นชุดที่ใช้จริง
    };
    for (const s of zn) if (s.inside.exit) { const e = s.inside.exit; room(s.inside.group, new H(e.x, 3.2, e.z), new H(e.x, 1, e.z - 8)); await frame(); }
    { const g9 = zn.find((q) => q.staff?.W?.ov), W = g9?.staff.W; if (W) { const O = g9.inside.origin, st = W.ov.st; st.visible = !0; for (const n of ["sc", "tr", "bl", "b1", "cb", "pn"]) W[n] && ((W[n].v9 = W[n].visible), (W[n].visible = !0)); ccsSafe(() => room(g9.inside.group, new H(O.x + NWM.x + .1, 1.55, O.z + Jr.counter.z + 1.0), new H(O.x + NWM.x, 1.05, O.z + NWM.z))); st.visible = !1; for (const n of ["sc", "tr", "bl", "b1", "cb", "pn"]) W[n] && (W[n].visible = W[n].v9); await frame(); } }   // v384: มุมหน้าไมโครเวฟ (ไอน้ำ แสงสแกน) ให้พร้อมตั้งแต่หน้าโหลด
    if (ccsClinic) { const O = ccsClinic.a.origin; room(ccsClinic.a.group, new H(O.x + VET.TX + 1.6, 1.9, O.z + VET.TZ + 2.2), new H(O.x + VET.TX - .5, .7, O.z + VET.TZ - .7)); await frame(); }   // v380: มุมห้องตรวจ ให้เครื่องมืออยู่บนการ์ดจอครบ
    if (ONS.a && SPA.w) { const O = ONS.a.origin; room(ONS.a.group, new H(O.x + SPA.X - 2.9, 1.85, O.z + SPA.Z + 1.5), new H(O.x + SPA.X, 1.1, O.z + SPA.Z + .6)); await frame(); }
    for (const [r] of WE) { try { ccsStreetView(r); } catch (e) {} await frame(); }
    // v381: วัดหมวกและเสื้อผ้าชาวเมืองทุกชิ้นไว้ก่อน เวลาคนใหม่เดินเข้ามาจะได้ประกอบร่างทันที
    if (mr()) { const L = new Set(); ko.traverse((o) => { const n = [o.name, o.parent?.name].find((q) => /^(Hat|Headphones|Pants|Shorts|Outfit|Outwear|Costume|Socks|Shoe|Gloves)_/.test(q ?? "")); n && L.add(n); }); for (const n of L) { ccsSafe(() => /^(Hat|Headphones)_/.test(n) ? ccsHatShell(n) : ccsClothCover("Body_10", n)); await breathe(); } }
    ccsSafe(() => { let m = null; ko.traverse((o) => { !m && o.isSkinnedMesh && /^Body_/.test(o.name) && (m = o); }); m && (hdGeo(m.skeleton, 0), hdGeo(m.skeleton, 1)); }); await flWarm(frame);
    label && (label.textContent = "เตรียมตู้เสื้อผ้า ");
    try { await ccsBzWarm(frame); } catch (e) { console.warn("warm wardrobe", e); }
  }
  function PA(i) {
    if (!Zc.length) return;
    if(Se||!Le[0])return;
    const eye=Le[0].pos;
    // v406: ร้านเปิด/ปิด หรือผลัดเวร → ถ่ายภาพในกระจกใหม่ (ทีละร้านต่อเฟรม)
    for(const q of Zc)if(q.done&&q.at0!==undefined){
      const sh=zn.find(s=>s.inside===q.ins);
      if(sh&&(q.op406!==day403(sh.def.id)||q.sk406!==sh.keeper)){q.done=!1;q.tr=0}
    }
    let e = Zc.find(s=>!s.done&&!(s.hold>performance.now())&&s.at.distanceToSquared(eye)<35*35);
    if (e) {
      x6(e);
      return;
    }
    if ((b6 -= i) > 0 || Se || GE) return; // v79: มือถือไม่วาดภายในร้านลงหน้าต่างซ้ำทุก 1.2 วิ (ถูกจังมาร์ทล้านกว่าเหลี่ยม ทำให้กระตุกเป็นจังหวะ)
    b6 = 1.2;
    let t = Le[0];
    z3 = (z3 + 1) % Zc.length;
    let n = Zc[z3];
    // v350: เดิมวาดทั้งร้านซ้ำทุก 1.2 วิ (ร้านของชำ 650 ชิ้น) = กระตุกเป็นจังหวะตอนเดินผ่านหน้าร้าน → เหลือรอบละ 45 วิ
    t && ccsIdle78(900) && performance.now() - (n.at0 ?? 0) > 45e3 && Math.hypot(t.pos.x - n.at.x, t.pos.z - n.at.z) < 40 && x6(n);
  }
  function IA() {
    Wy.forEach((t, n) => {
      let s = ccsTownFacade(t, K);
      s.group.userData.prop = "shop";
      const o = t.id === "grocery" && ze("donki_store");
      pt.push(s.solid);
      s.extra && pt.push(...s.extra);
      if(t.id==="petshop")for(const [x,z,hw,hd] of [[-4,1.1,.69,.54],[-1.94,1.2,.58,.26],[3.43,1.22,1.28,.88]])
        pt.push({x:t.x+x,z:t.z+z,hw,hd});
      if(0)pt.push(
        {x:t.x+2.25,z:t.z+1.29,hw:.74,hd:.9},
        {x:t.x-2.19,z:t.z+.76,hw:.81,hd:.34},
        {x:t.x-3.46,z:t.z-3.2,hw:.08,hd:2.6}
      );
      let a = Xy(t, K, new H(400 + n * 40, 0, 760), t.id === "groom" ? [] : g4(t.id), VE.texture, o);
      WE.set(a, iE(new H(t.x,0,t.z),1,a.W,4.6,1.45));
      const NEW357 = { clinic: skClinicRoom, groom: skSpaRoom, petshop: skPetRoom }[t.id], mart = NEW357 || t.id === "grocery" && a.W > 15;   // v355: ร้านถูกจังโฉมใหม่ สร้างของข้างในเองทั้งหมด
      if ((mart || (OH(t.id, a), CA(t.id, a), o && fA(a)), t.id === "groom")) {
        let f = ccsGroomTub();
        (f.position.set(-4.7, 0, 3.7),
          (f.userData.noMerge = !0),
          a.group.add(f),
          (uE = f),
          a.solids.push({ x: a.origin.x - 4.7, z: a.origin.z + 3.7, hw: 1.1, hd: 0.65 }));
      }
      t.id === "clinic" && !NEW357 && ccsSafe(ccsClinicDecor, a);   // v204: ของในคลินิก
      NEW357 ? ccsSafe(NEW357, a) : mart ? ccsSafe(martInterior, a) : ccsTownInterior(a);
      t.id === "groom" && !NEW357 && ccsSafe(ccsDogSpaInterior, a);   // v321: ของตกแต่ง Dog Spa
      if(t.id==="petshop")ccsStockPetShop(a);
      if(t.id==="grocery"){
        for(const side of [-1,1])for(let i=0;i<3;i++)
          pt.push({x:t.x+side*(1.56+i*.86),z:t.z+.689,hw:.43,hd:.36});
      }
      if (t.id === "grocery" && mr()) { a.keeperParts = ["Body_10", "Ears_10", "Female_Emotion_Happy_02", "Hairstyle_Female_07", "Outwear_34", "Pants_08", "Shoe_Sneakers_02", "Hat_28"]; a.keeperH = 1.5; a.keeperFx = (r) => ccsSafe(() => ccsMartUniform(r, "ก้อย")); }   // v380: ยูนิฟอร์มร้าน
      let l = a.keeperParts && mr() ? Zr(a.keeperParts, a.keeperH ?? 1.6) : Ic({ ...zy[n], plain: !0 }); a.keeperFx?.(l);
      let stf = null; if (t.id === "grocery") {   // v357: แคชเชียร์ยืนบนพื้นยก เห็นครึ่งตัวพ้นเคาน์เตอร์ (เดิมเหลือแต่หัว) · v380: พื้นยกยาวตลอดหลังเคาน์เตอร์ เดินทำงานได้
        a.keeperSpot.y = .56; const st = new R(new ee(3.35, .56, 1.38), skMat("black")); st.position.set(a.origin.x - 8.27, .28, a.origin.z + 6.25); st.castShadow = st.receiveShadow = !0; K.add(st); a.keeperParts && (stf = ccsSafe(ccsMartStaffMake, a, l));
      }
      (l.root.position.copy(a.keeperSpot), K.add(l.root), kA(t, a));
      let h = new En(16763e3, 0, 11, 1.4);
      (h.position.set(t.x, 2.4, t.z + 1.6),
        K.add(h),
        pd(t.x, t.z + 2.2, 3.2, 0.8),
        zn.push({
          def: t,
          door: s.door,
          glassM: s.glassM,
          lampM: s.lampM,
          nightM: s.nightM,
          glassF: s.glassF,
          shopLight: h,
          inside: a,
          keeper: l,
          staff: stf ?? null,
        }));
    });
    let i = new X({ color: 11565636, roughness: 0.8 }),
      e = new X({ color: 4147802, roughness: 0.5 });
    for (let [t, n, s] of [
      [-16, Mt + 0.5, Math.PI],
      [4, Mt + 0.5, Math.PI],
      [40, Mt + 0.5, Math.PI],
    ]) {
      let o = new J(),
        r = Math.sin(s),
        a = Math.cos(s),
        c = Math.cos(s),
        l = -Math.sin(s);
      for (let h of [-0.55, 0.55])
        ua.push({
          p: new H(t + c * h + r * 0.2, 0, n + l * h + a * 0.2),
          front: new H(t + c * h + r * 1.25, 0, n + l * h + a * 1.25),
          yaw: s,
          who: null,
        });
      o.add(ccsParkBench(0.34, 2.2));   // v325: ม้านั่งสวนแบบใหม่ (ความสูงที่นั่งเท่าเดิม)
      (o.position.set(t, 0, n),
        (o.rotation.y = s),
        o.traverse((h) => {
          h.castShadow = !0;
        }),
        K.add(o),
        pt.push(
          Math.abs(Math.sin(s)) > 0.5
            ? { x: t, z: n, hw: 0.4, hd: 1.2, low: !0 }
            : { x: t, z: n, hw: 1.2, hd: 0.4, low: !0 },
        ));
    }
  }
  var FA = null;
  function zA(i) {
    let e = new R(new gt(i, 20), new be({ color: 1981460, transparent: !0, opacity: 0.22, depthWrite: !1 }));
    return ((e.rotation.x = -Math.PI / 2), K.add(e), e);
  }
  function LA(i, e, t) {
    let n = new vi({ map: i, transparent: !0, alphaTest: 0.05, toneMapped: !1 }),
      s = new zi(n);
    return (s.center.set(0.5, 0), s.scale.set(e, t, 1), K.add(s), s);
  }
  var DA = new H(),
    Ni = new H(),
    Le = [],
    Se = null;
  function Sd(i) {
    (_r.length && (Se && Se !== i && K.remove(Se.group), i && K.add(i.group)),
      (Se = i),
      i && i === Rn && ccsSafe(arCaseSync),
      document.body.classList.toggle("indoors", !!i),
      (qE = 0));
    Pr.forEach((companion,index)=>{
      if(companion.ad388)return;
      if(!ccsAtHome())ccsCompLeaveHome(companion);
      if(!ccsCompCanAppear(index))companion.rig.root.visible=false;
    });
  }
  var wi = [],
    L3 = [
      "ต้นข้าว",
      "มะปราง",
      "ปั้นแป้ง",
      "น้ำหวาน",
      "ข้าวปุ้น",
      "ใบเตย",
      "ส้มจี๊ด",
      "ภูผา",
      "ฟ้าใส",
      "แพรวา",
      "บุญมี",
      "กล้วยไข่",
      "ขนมจีบ",
      "เจ้าสัว",
      "ป้าแจ๋ว",
      "ลุงเปี๊ยก",
      "น้าหมู",
      "พี่ต่าย",
      "เจ๊หงส์",
      "ตาชื่น",
      "ยายบุญ",
      "หมอกควัน",
      "สายรุ้ง",
      "มะลิ",
      "ชมพู่",
      "ทองคำ",
      "นิลุบล",
      "กะทิ",
      "โอวัลติน",
      "ไอติม",
      "ลูกชิ้น",
      "ปลาทอง",
      "บัวลอย",
      "ทับทิม",
      "มะนาว",
      "เต้าหู้",
      "ข้าวเหนียว",
      "ขนุน",
      "ลำไย",
      "พริกหวาน",
      "อาทิตย์",
      "จันทร์เพ็ญ",
      "ดาวเหนือ",
      "ลมหนาว",
      "ป๊อปคอร์น",
      "คุกกี้",
      "มาการอง",
      "บราวนี่",
      "น้องเนย",
      "พี่ตูน",
      "ครูแดง",
      "ช่างเอก",
      "หมอนิด",
      "แม่ค้าอร",
      "ลุงยาม",
      "ตี๋เล็ก",
      "หมวยใหญ่",
      "ปุยฝ้าย",
      "ก้อนเมฆ",
      "หยาดฝน",
    ],
    gE = new Set();
  function EE() {
    let i = L3.filter((t) => !gE.has(t)),
      e = i.length
        ? i[Math.floor(Math.random() * i.length)]
        : L3[Math.floor(Math.random() * L3.length)] + " " + (2 + Math.floor(Math.random() * 8));
    return (gE.add(e), e);
  }
  var Nn = [],
    z4 = [],
    y6 = [
      [54, 12],
      [-30, -21.8],
      [-26, -14],
      [27.9, -40],
      [-44.5, -26],
    ],
    BA = {},
    OA = ["cream", "black"],
    L4 = new URLSearchParams(location.search).get("cdn"),
    M6 = L4 ?? "https://chowchowstory-cdn.pumper2500.workers.dev/farm/",
    l1 = window.__M || (!L4 && (!/^https:/.test(location.protocol) || /localhost|127\.0\.0\.1/.test(location.hostname))) ? "" : M6,   // v149: บนเว็บจริงโหลดโมเดล/เพลงจาก Cloudflare เสมอ (Vercel ไม่มีไฟล์พวกนี้แล้ว)
    bE = new Map(),
    D4 = (async () => {
      if (!(
        window.__M ||
        (!L4 && (!/^https:/.test(location.protocol) || /localhost|127\.0\.0\.1/.test(location.hostname)))
      )) {
        try {
          let i = new AbortController(),
            e = setTimeout(() => i.abort(), 2500),
            t = await fetch(M6 + "cdn-ok.txt", { cache: "no-store", signal: i.signal });
          clearTimeout(e);
          let n = t.ok ? await t.text() : "";
          if (n.startsWith("ccs")) {
            l1 = M6;
            for (let s of n
              .split(
                `
`,
              )
              .slice(1)) {
              let [o, r] = s.trim().split(/\s+/);
              o && bE.set(o, r ?? "");
            }
          }
        } catch {}
        l1 || (l1 = M6);   // v149: ไฟล์โมเดล/เพลงไม่ได้อัปขึ้น Vercel แล้ว (ประหยัดพื้นที่ deploy) → อ่านรายชื่อไม่ได้ก็ยังโหลดจาก Cloudflare
        console.log("[cdn]", l1);
      }
    })(),
    nb = (i) => (l1 ? `${l1}${i}${bE.has(i) ? `?v=${bE.get(i)}` : ""}` : i),
    Zt = (i) => window.__M?.[i] ?? nb(`${i}.glb`),
    Hi = new H(74, 0, 27), // v134: ที่ตั้งสวนสัตว์เดิม (ลบแล้ว) · ยังเว้นต้นไม้รอบ ๆ ไว้เป็นลานว่าง
    NA = [
      {
        key: "poodle",
        name: "ขนมปัง",
        kind: "พุดเดิ้ลขนหยิก",
        home: [46, 4],
        tint: void 0,
        speed: 2.2,
        lines: [
          "หยิกทั้งตัวเลยนะ แต่ไม่ร่วงสักเส้น ✨",
          "ขนมปังชอบวิ่งเล่นในสวน!",
          "เจอข้าวต้มทีไรต้องดมก้นทุกที 🐾",
        ],
      },
      {
        key: "bulldog",
        name: "ตึ๋ง",
        kind: "บูลด็อก",
        home: [-20, 4.5],
        tint: 14859408,
        speed: 1.4,
        lines: [
          "ฟืด… ฟืด… อากาศร้อนต้องนอนในร่ม 💤",
          "หน้าย่นแต่ใจดีนะ",
          "ตึ๋งเฝ้าถนนเส้นนี้เอง 🛡",
        ],
      },
      {
        key: "a1",
        anim: "dog",
        h: 0.8,
        name: "ถุงทอง",
        kind: "หมาบ้าน",
        home: [6, 9],
        speed: 2.4,
        lines: [
          "โฮ่ง! มาวิ่งแข่งกันไหม",
          "ถุงทองชอบนอนหน้าร้านของชำ",
          "ใครมีขนมบ้าง 🍪",
        ],
      },
      {
        key: "a2",
        anim: "dog",
        h: 0.72,
        name: "มะลิ",
        kind: "หมาบ้าน",
        home: [36, 9],
        speed: 2.6,
        lines: [
          "มะลิชอบน้ำพุที่สุด 💦",
          "วันนี้อากาศดีจัง",
          "โฮ่ง ๆ",
        ],
      },
      {
        key: "a3",
        anim: "kitty",
        h: 0.45,
        name: "ส้มโอ",
        kind: "แมวส้ม",
        home: [14, -13],
        speed: 1.8,
        lines: [
          "เมี๊ยว~ อย่าเห่าใส่นะ",
          "ส้มโอนอนบนหลังคาร้านทุกบ่าย 😼",
          "ปลาทูอยู่ไหนน้า",
        ],
      },
      {
        key: "a4",
        anim: "kitty",
        h: 0.42,
        name: "นิล",
        kind: "แมวดำ",
        home: [-44, -10],
        speed: 1.8,
        lines: [
          "เมี้ยว…",
          "นิลไม่ใช่แมวโชคร้ายนะ เป็นแมวโชคดี! ✨",
          "อย่ามาแย่งที่นอนกันน้า",
        ],
      },
      {
        key: "a9",
        anim: "deer",
        h: 1.5,
        name: "กวางน้อย",
        kind: "กวาง",
        home: [-44, -38],
        speed: 2,
        roam: 9,
        lines: [
          "ชู่… อย่าส่งเสียงดัง ป่าเงียบดีนะ",
          "ใบไม้ตรงนี้อร่อย 🌿",
        ],
      },
      {
        key: "b1",
        beast: "rott",
        name: "ดุ๊กดิ๊ก",
        kind: "ร็อตไวเลอร์",
        home: [-56, -18],
        speed: 2.2,
        roam: 7,
        lines: [
          "หน้าดุแต่ใจดีนะ 🐾",
          "เฝ้าบ้านให้ทั้งซอยเลย",
          "โฮ่ง! (แปลว่าสวัสดี)",
        ],
      },
      {
        key: "b2",
        beast: "doberman",
        name: "เจ้าสิงห์",
        kind: "โดเบอร์แมน",
        home: [16, -22],
        speed: 2.6,
        roam: 8,
        lines: [
          "วิ่งเร็วที่สุดในเมือง ⚡",
          "หูตั้งแบบนี้ได้ยินทุกอย่างนะ",
          "มาวิ่งแข่งกันไหม",
        ],
      },
      {
        key: "b3",
        beast: "pitt",
        name: "ตูบตูบ",
        kind: "ชาไป่",
        real: "pet_sharpei",
        home: [6, 17],
        speed: 1.6,
        roam: 6,
        lines: [
          "หน้าย่นแต่ยิ้มกว้างสุดในเมือง 😁",
          "ลิ้นม่วงเหมือนเชาเชาเลยนะ",
          "เล่นชักเย่อกันไหม",
        ],
      },
      {
        key: "b4",
        beast: "labrador",
        real: "pet_labrador",
        name: "ข้าวปั้น",
        kind: "ลาบราดอร์",
        home: [28, 20],
        speed: 2.2,
        roam: 8,
        lines: [
          "ว่ายน้ำเก่งนะ ไปทะเลกัน 🌊",
          "กินเก่งด้วย อิอิ",
          "ลูกบอลอยู่ไหนน้า 🎾",
        ],
      },
      {
        key: "b5",
        beast: "chihuahua",
        name: "จิ๋ว",
        kind: "ชิวาวา",
        home: [-4, -16],
        speed: 2.4,
        roam: 5,
        lines: [
          "ตัวเล็กแต่ใจใหญ่!",
          "ยิป ๆ ๆ",
          "อย่าเหยียบหนูนะ",
        ],
      },
    ],
    El = [];   // v401: เอาเพนกวิน 2 ตัว ม้า 1 ตัว แพนด้าแดง 2 ตัวที่เดินในเมืองออก (เหลือหมา แมว กวางน้อยในป่า)
  var UA = (i) => new X({ color: i, roughness: 0.6 });
  async function VA() {
    (await D4,
      await mp(Zt("chow"), 1.15)); // v134: ลบสวนสัตว์ (ฟาร์มสัตว์น่ารัก) และม้า/ม้าลาย/ยีราฟ/ลามะออกแล้ว · พื้นที่รอบ Hi เว้นว่างไว้ทำอย่างอื่น
    for (let i of NA) {
      const bk = i.real ? i.real.slice(4) : i.beast ?? i.key, nb9 = BRD[bk] ? bk : null;   // v386: พันธุ์ที่ปั้นใหม่
      if (!nb9 && (i.beast || (i.anim ? !Xg(i.anim) : !Fc(i.key)))) continue;
      let t = nb9
        ? brdRig(nb9)
        : i.anim
          ? Yg(i.anim, i.h ?? 0.8)
          : ui("orange", 0.8, i.key, i.tint);
      ccsLifeOn(t);
      let n = new H(i.home[0], 0, i.home[1]);
      po(n) && (n.z += n.z < 0 ? -7 : 7);
      for (let s = 0; s < 60 && (ri(n, 0.9) || po(n)); s++)
        n.set(i.home[0] + Math.cos(s) * s * 0.5, 0, i.home[1] + Math.sin(s) * s * 0.5);
      // A distant animal can skip its first roam update.
      t.root.position.copy(n);
      K.add(t.root);
      El.push({ rig: t, pos: n, home: n.clone(), target: n.clone(), wait: 1, def: i, petT: 0, spd: 0 });
    }
    for (let i = 0; i < 1; i++) {
      let [e, t] = Ly[i],
        n = Fc()
          ? ui(i === 0 ? (z.coat ?? "orange") : OA[i - 1], i === 0 ? 0.8 : 0.72)
          : Py(e, t, i === 0 ? 0.76 : 0.68);
      if (i === 0) {chowApply(n,z.chowFace);chowInkApply(n);}
      K.add(n.root);
      let s = i === 0 ? new H(-30, 0, 12) : new H(y6[i - 1][0], 0, y6[i - 1][1]);
      Le.push({ rig: n, pos: s, found: i === 0, idx: i, face: 1, phase: Math.random() * 6, dir: null, spd: 0 });
    }
    for (let i = 0; i < hg.length; i++) {
      let e = Ic(Sh[i]);
      K.add(e.root);
      let t = new H(-40 + i * 11, 0, i % 2 ? ns : -ns);
      wi.push({
        rig: e,
        pos: t,
        target: t.clone(),
        speed: Math.min(3.2, (hg[i].speed ?? 18) / 9),
        face: 1,
        wait: Math.random() * 2,
        t: Math.random() * 5,
        talkT: 0,
        path: [],
        name: es[i]?.name ?? EE(),
      });
    }
    if (mr())
      for (let i = 0; i < 18; i++) {
        let e = Zr(Hh(100 + i * 13));
        K.add(e.root);
        let t = new H(-70 + i * 8 + Math.random() * 3, 0, i % 2 ? ns : -ns);
        Nn.push({
          rig: e,
          pos: t,
          target: t.clone(),
          speed: 1.1 + Math.random() * 0.9,
          face: 1,
          wait: Math.random() * 3,
          t: Math.random() * 5,
          talkT: 0,
          path: [],
          life: 30 + Math.random() * 120,
          leave: null,
          name: EE(),
        });
      }
    for (let i = 0; i < 10; i++) ccsBoneSpawn();   // v401: ของที่เกิดเองตามพื้นในเมืองเหลือแค่กระดูก 10 ชิ้น (ของกิน 34 ชิ้นกับขวดน้ำ 8 จุดเอาออกแล้ว ซื้อกินหรือหยิบจากเป้แทน)
  }
  function P0() {
    for (let i = 0; i < 40; i++) {
      let e = Math.random() * Math.PI * 2,
        t = 4 + Math.sqrt(Math.random()) * (E0 - 6),
        n = new H(Math.cos(e) * t, 0, Math.sin(e) * t);
      if (!ri(n, 0.8) && !twRoad(n.x, n.z) && !(n.x > 34 && n.x < 52.5 && n.z > -24.5 && n.z < -9)) return n;
    }
    return new H(0, 0, 2);
  }
  function ccsBoneSpawn() {
    let n = eM();
    (n.scale.setScalar(1.5), K.add(n));
    z4.push({ sp: n, shadow: zA(0.4), pos: P0(), alive: !0, respawn: 0 });
  }
  var CCS_SEA_Z = 22.6;   // v202: เดินลงทะเลได้ไกลสุดเท่าปลายสะพาน (เดิม 5.2)
  function vr(i, e) {
    let t = 0;
    for (let n of cl) {
      if (!n.o.visible) continue;
      let s = i.x - n.pos.x,
        o = i.z - n.pos.z,
        r = Math.sin(n.yaw),
        a = Math.cos(n.yaw),
        c = Math.abs(s * r + o * a),
        l = Math.abs(s * a - o * r),
        h = Math.min(n.hl + e - c, n.hw + e - l);
      h > t && (t = h);
    }
    return t;
  }
  function ri(i, e = 0.5, t = !1, n = !1) {
    if (Se) {
      let o = Se.bounds;
      if (i.x < o.x0 || i.x > o.x1 || i.z < o.z0 || i.z > o.z1) return !0;
      for (let r of Se.solids)
        if (Math.abs(i.x - r.x) < r.hw + e * 0.6 && Math.abs(i.z - r.z) < r.hd + e * 0.6) return !0;
      return !1;
    }
    if (
      !((Math.abs(i.x) < 1.9 && i.z > Rt - 1.5 && i.z < Rt + 23.5) || Rd(i.x, i.z) !== null || ba(i.x, i.z) !== null) &&
      (i.z > Rt + (ccsTool("ring") ? 112 : CCS_SEA_Z) || Math.abs(i.x) > 150 || i.z < -150)
    )
      return !0;
    {
      let o = Math.hypot(i.x - kn.x, i.z - kn.z);
      if ((!t && Math.abs(o - 7.31) < 0.37 + e * 0.7) || o < 4.36 + e * 0.5) return !0;
    }
    if(i.z>Rt-2)for(const o of nl.solids)if(Math.abs(i.x-o.x)<o.hw+e&&Math.abs(i.z-o.z)<o.hd+e)return true;
    for (let o of pt) if (!(t && o.low) && Math.abs(i.x - o.x) < o.hw + e && Math.abs(i.z - o.z) < o.hd + e) return !0;
    if (!n && vr(i, e) > 0) return !0;
    const reach=.9+e*.3;
    for(const o of lo){
      const x=i.x-o.x;
      if(Math.abs(x)<reach&&x*x+(i.z-o.z)**2<reach*reach)return true;
    }
    return !1;
  }
  function hl(i, e = 0.5) {
    let t = 0,
      n = Se ? Se.solids : pt,
      s = Se ? 0.6 : 1;
    for (let o of n) {
      let r = Math.min(o.hw + e * s - Math.abs(i.x - o.x), o.hd + e * s - Math.abs(i.z - o.z));
      r > t && (t = r);
    }
    if (!Se)
      for (let o of lo) {
        let r = 0.9 + e * 0.3 - Math.hypot(i.x - o.x, i.z - o.z);
        r > t && (t = r);
      }
    return t;
  }
  function h1(i, e = 0.5) {
    if (!ri(i, e)) return i;
    for (let t = 1; t <= 12; t++)
      for (let n = 0; n < 16; n++) {
        let s = (n / 16) * Math.PI * 2,
          o = i.clone().add(new H(Math.sin(s), 0, Math.cos(s)).multiplyScalar(t * 0.35));
        if (!ri(o, e)) return o;
      }
    return i;
  }
  var it = (i) => document.getElementById(i),
    fa = {
      score: it("score"),
      bones: it("bones"),
      friends: it("friends"),
      clock: it("clock"),
      money: it("money"),
      date: it("date"),
    },
    cd = it("bubble"),
    D3 = it("toast"),
    B4 = it("mini"),
    Vt = B4.getContext("2d");
  // v348: เวลาอ่านสั้นลงราวครึ่ง (เดิมขั้นต่ำ 5 วิ สูงสุด 10.5 วิ)
  function readingMs348(text){
    return Math.min(5200,2000+Math.max(0,Array.from(String(text)).length-12)*48);
  }
  // แจ้งเตือนล่างจอ: ขึ้นทีละข้อความ ถ้ามีข้อความรออยู่ ข้อความปัจจุบันจะจบเร็วขึ้น
  const toastQ348=[];
  let toastNow348=null;
  function De(i, e = 2600) {
    if(ccsMulti79)return;
    const text=String(i);
    if(e<=1000){   // นับถอยหลัง/สั้นพิเศษ: แทนที่ข้อความปัจจุบันทันที ไม่เข้าคิว
      if(toastNow348){
        if(!toastNow348.flash)toastQ348.unshift({text:toastNow348.text,ms:toastNow348.ms});
        clearTimeout(toastNow348.timer);toastNow348.row.remove();toastNow348=null;
      }
      return showToast348({text,ms:e,flash:!0});
    }
    if(toastNow348?.text===text||toastQ348.some(t=>t.text===text))return;
    toastQ348.push({text,ms:Math.max(readingMs348(text),Math.min(e,4200))});
    if(toastQ348.length>5)toastQ348.shift();
    if(!toastNow348)return showToast348(toastQ348.shift());
    if(!toastNow348.flash)armToast348(Math.max(1400,toastNow348.ms*.6));
  }
  function showToast348(t){
    const row=document.createElement("div");
    row.textContent=t.text;
    ccsIcoDOM(row);kyDOM(row);
    D3.replaceChildren(row);
    D3.classList.add("on");
    toastNow348={...t,row,start:performance.now(),end:1/0};
    toastNow348.rect=row.getBoundingClientRect();
    armToast348(toastQ348.length&&!t.flash?Math.max(1400,t.ms*.6):t.ms);
  }
  function armToast348(ms){
    const t=toastNow348,end=t.start+ms;
    if(end>=t.end)return;
    t.end=end;clearTimeout(t.timer);
    t.timer=setTimeout(()=>{
      t.row.style.opacity="0";
      t.timer=setTimeout(()=>{
        t.row.remove();toastNow348=null;
        toastQ348.length?showToast348(toastQ348.shift()):D3.classList.remove("on");
      },180);
    },Math.max(0,end-performance.now()));
  }
  // v82: อีโมจิ 3D (จาก emojis_pack.glb เรนเดอร์เป็นแผ่นภาพ emoji3d.png 8×6 ช่อง) แทนอีโมจิตัวอักษรในกรอบคำพูด/ป้ายลอย
  var ccsE3 = (() => {
      let i = {},
        e = [
          "😀😁😄😆", "😕🫤", "😳", "🙄", "🤔", "🤪", "🤣", "😜", "😤😡😠💢", "😵", "🤨", "😮😯😲", "😨😰", "🥺", "🤕", "😎",
          "🥵", "👍", "👎", "❤💖💗🧡💛💚💙💜", "⭐🌟✨", "💕💞💓", "🥳🎉", "🤤😋", "😊☺", "😴💤", "😛", "😅", "😱😭", "😢😞😔☹😿",
          "🤯", "🥶", "😬🤢", "😉", "😘", "🤓", "😒", "🙂😃", "😗", "😍🥰", "😂", "💩", "😐😑", "🥴", "😌",
        ];
      return (e.forEach((t, n) => [...t].forEach((s) => (i[s] = n))), i);
    })(),
    ccsE3re = /(\p{Extended_Pictographic})️?/gu;
  // v278: ไอคอนอากาศ/ดวงจันทร์/ธาตุแบบ 3D (Fluent Emoji 3D, MIT) — emoji3dw.webp 8×6 ช่อง ใช้แทนอีโมจิตัวอักษรของเครื่อง ให้หน้าตาเหมือนกันทุกเครื่อง
  var ccsLiveWx = null;
  var ccsE3W = (() => { const m = {}; [..."🌑🌒🌓🌔🌕🌖🌗🌘🌙🌚🌛🌜🌡☀🌝🌞🪐⭐🌟🌠🌌☁⛅⛈🌤🌥🌦🌧🌨🌩🌪🌫🌬🌀🌈🌂☂☔⛱⚡❄☃⛄☄🔥💧🌊💪🕐🕑🕒🕓🕔🕕🕖🕗🕘🕙🕚🕛"].forEach((c, n) => (m[c] = n)); return m; })();
  function ccsE3wTag(n, c) { return `<i class="e3w" role="img" aria-label="${c}" style="background-position:${((n % 8) / 7) * 100}% ${(Math.floor(n / 8) / 7) * 100}%"></i>`; }
  var ccsIcoRe = /(\p{Extended_Pictographic})\uFE0F?/u;
  // แทนอีโมจิในข้อความ (เฉพาะ text node ไม่แตะ attribute) ด้วยไอคอน 3D
  function ccsIcoDOM(root) {
    if (!root) return root;
    const tw = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), list = [];
    for (let n; (n = tw.nextNode()); ) { const p = n.parentNode?.nodeName; p !== "OPTION" && p !== "TEXTAREA" && p !== "SCRIPT" && p !== "STYLE" && ccsIcoRe.test(n.data) && list.push(n); }
    for (const n of list) {
      const parts = n.data.split(/(\p{Extended_Pictographic}\uFE0F?)/u);
      if (!parts.some((x) => ccsE3W[x.replace("\uFE0F", "")] !== void 0)) continue;
      const fr = document.createDocumentFragment();
      for (const x of parts) {
        const k = ccsE3W[x.replace("\uFE0F", "")];
        if (k === void 0) { x && fr.appendChild(document.createTextNode(x)); continue; }
        const t = document.createElement("template"); t.innerHTML = ccsE3wTag(k, x); fr.appendChild(t.content.firstChild);
      }
      n.parentNode.replaceChild(fr, n);
    }
    return root;
  }
  function emoHTML(i) {
    let e = String(i).replace(/[&<>"]/g, (t) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[t]);
    return e.replace(ccsE3re, (t, n) => {
      let s = ccsE3[n];
      if (ccsE3W[n] !== void 0) return ccsE3wTag(ccsE3W[n], n);
      return s === void 0 ? t : `<i class="e3d" style="background-position:${((s % 8) / 7) * 100}% ${(Math.floor(s / 8) / 5) * 100}%"></i>`;
    });
  }
  // ชาวเมืองพูด: ถ้าประโยคยังไม่มีอีโมจิ ใส่ให้ตามอารมณ์ของประโยค
  function emoMood(i) {
    if (ccsE3re.test(i)) return ((ccsE3re.lastIndex = 0), i);
    ccsE3re.lastIndex = 0;
    let e = [
      [/อร่อย|หิว|กิน|ขนม|ปลา|ไก่|ข้าว/, "😋"],
      [/ร้อน|แดด/, "🥵"],
      [/หนาว|เย็น/, "🥶"],
      [/ง่วง|นอน|เหนื่อย/, "😴"],
      [/รัก|น่ารัก|ชอบ/, "😍"],
      [/คิดถึง|เศร้า|เสียใจ/, "🥺"],
      [/ว้าว|เจ๋ง|เท่|สุดยอด/, "😎"],
      [/ฮ่า|555|ตลก|ขำ/, "😂"],
      [/ระวัง|อันตราย|ตกใจ/, "😱"],
      [/\?|ไหม|หรือยัง|อะไร/, "🤔"],
      [/ขอบคุณ|ยินดี/, "😊"],
    ];
    for (let [t, n] of e) if (t.test(i)) return `${n} ${i}`;
    return Math.random() < 0.5 ? `${["😊", "🙂", "😄", "😉", "😌"][Math.floor(Math.random() * 5)]} ${i}` : i;
  }
  let dogMoodT=7,thought346=null,moodNext348=null,lastAction346="";
  const MOOD_LIFE348=2.6;
  function think346(icon){
    if(!Le[0])return;
    const old=thought346;
    if(old){
      const age=performance.now()-old.start;
      if(old.icon===icon&&age<3500)return;
      if(age<900){moodNext348=icon;return}   // ให้หน้าเดิมอ่านทันก่อน แล้วค่อยสลับ (เก็บเฉพาะอันล่าสุด)
      old.el.remove();   // สลับทันที ไม่ปล่อยให้สองหน้าเฟดทับกัน
    }
    moodNext348=null;
    const el=document.createElement("span"),face=dogEmojiEl(icon);
    el.className="dogMood347";
    if(face)el.append(face);
    else{el.setAttribute("role","img");el.setAttribute("aria-label",icon);el.innerHTML=emoHTML(icon)}
    document.body.appendChild(el);
    thought346={el,icon,start:performance.now(),width:el.offsetWidth,op:0,slot:0,held:0};
  }
  function ccsDogMood(i){
    const e=Le[0],q=thought346;
    if(q){
      const age=(performance.now()-q.start)/1000;
      if(age>=MOOD_LIFE348||!e||!j.started||(moodNext348&&age>=.9)){
        q.el.remove();thought346=null;
        const next=moodNext348;moodNext348=null;
        if(next&&e&&j.started)think346(next);
      }else{
        const rig=e.rig,low=Math.max(rig.uni?.uRestMix?.value||0,j.sleeping?1:0);
        const point=rig.root.position.clone();
        point.y+=(1.13-.35*low)*(rig.root.scale.x/.8);
        const dist=Math.max(.5,point.distanceTo(Lt.position));
        point.project(Lt);
        // ตำแหน่งจริงเลือกใน layoutFloats348 หลังรู้ว่ากรอบคำพูดอื่นอยู่ตรงไหนแล้ว
        q.px=(point.x*.5+.5)*innerWidth;q.py=(.5-.5*point.y)*innerHeight-7;
        q.head=.34*(rig.root.scale.x/.8)*innerHeight/(2*Math.tan(Lt.fov*Math.PI/360)*dist);
        q.seen=point.z<1&&point.z>-1;
        q.fade=Math.min(1,age/.16,(MOOD_LIFE348-age)/.22);
      }
    }
    if(!e||!j.started||j.sleeping)return;
    const act=gp(e.rig),changed=act!==lastAction346;
    lastAction346=act;
    const event=changed&&({
      eat:["😋","🤤"],eatfloor:["😋"],drink:["😋","😌"],
      sniff:["🤔","😌","🤤"],tilt:["🤔","🤨","🫣"],happy:["🤩","😁","🥰","🤗"],
      yawn:["😪","😴"],chewtoy:["😆","😜"],bow:["😜","🤗"],shake:["😵‍💫"],alert:["🤨","🤯"]
    })[act];
    if(!event&&((dogMoodT-=i)>0||thought346))return;
    dogMoodT=13+Math.random()*12;
    const r=event||((z.potty??0)>75?["💩"]:
      z.thirst<25?["💧"]:z.hunger<30?["🥺","🤤"]:
      z.energy<25?["😴","😪","😮‍💨"]:z.clean<30?["😬","😒"]:
      inGarden(e.pos)?["😌","🥰"]:z.energy>60?
      ["😜","😁","😆","🥰","😀","🤩","😉"]:["🤔","🥰","😌","😉","😐"]);
    think346(r[Math.floor(Math.random()*r.length)]);
  }
  // ===== v348: จัดของลอยบนจอไม่ให้ทับกัน =====
  // เดิมกรอบคำพูด / กรอบเพื่อน / ป้ายลอย / อีโมจิ ต่างคนต่างคำนวณตำแหน่งเหนือหัว ไม่มีตัวไหนรู้ว่าอีกตัวอยู่ตรงไหน
  // ลำดับที่ได้ที่ก่อน: การ์ดสถานะ+แจ้งเตือน → กรอบคนที่คุยด้วย → กรอบเพื่อน → ป้ายลอย → อีโมจิน้อง
  const popsNow348=[],popQ348=[];
  let cardRect348=null,cardAt348=-1e9;
  function floatSize348(el){el.w348=el.offsetWidth;el.h348=el.offsetHeight}
  function layoutFloats348(dt){
    const placed=[],W=innerWidth,H=innerHeight,now=performance.now();
    const add=(l,t,r,b)=>placed.push([l,t,r,b]);
    const hit=(l,t,r,b)=>placed.find(p=>l<p[2]+4&&r>p[0]-4&&t<p[3]+4&&b>p[1]-4);
    if(now-cardAt348>1000){cardAt348=now;const c=document.getElementById("needsCard");cardRect348=c?.getBoundingClientRect()}
    if(cardRect348?.width)add(cardRect348.left,cardRect348.top,cardRect348.right,cardRect348.bottom);
    if(toastNow348){const t=toastNow348.rect;add(t.left,t.top-22,t.right,t.bottom)}
    if(e1&&cd.w348){
      // ก้อนเมฆวาดเกินกรอบข้อความออกไปทุกด้าน
      const x=parseFloat(cd.style.left),y=parseFloat(cd.style.top),w=cd.w348/2+22;
      add(x-w,y-46-cd.h348-20,x+w,y-4);
    }
    for(const f of f0){
      if(f.t<=0||!f.el.classList.contains("on"))continue;
      const el=f.el,x=parseFloat(el.style.left),b0=parseFloat(el.style.top)-10,w=el.w348/2,h=el.h348;
      let b=b0,p;
      for(let k=0;k<6&&(p=hit(x-w,b-h,x+w,b+8));k++)b=p[1]-14;
      const ok=!p&&b-h>4;
      el.style.marginTop=(ok?b-b0:0)+"px";
      el.style.visibility=ok?"":"hidden";
      ok&&add(x-w,b-h,x+w,b+8);
    }
    for(let k=popsNow348.length;k--;)if(now>=popsNow348[k].end){popsNow348[k].el.remove();popsNow348.splice(k,1)}
    while(popsNow348.length<3&&popQ348.length)popShow348(popQ348.shift());
    for(const q of popsNow348){
      const w=q.w/2,h=q.h/2,x=Math.max(w+8,Math.min(W-w-8,q.x)),y0=Math.max(h+10,Math.min(H-h-10,q.y));
      // หาที่ว่างใกล้จุดเดิมที่สุด ขึ้นก่อนแล้วค่อยลง
      let y=null;
      for(let k=0;k<=26&&y===null;k++)for(const s of k?[-1,1]:[1]){
        const t=y0+s*k*12;
        if(t-h<6||t+h>H-6||hit(x-w,t-h,x+w,t+h))continue;
        y=t;break;
      }
      q.el.style.visibility=y===null?"hidden":"";
      if(y===null)continue;
      q.el.style.left=x+"px";q.el.style.top=y+"px";
      add(x-w,y-h,x+w,y+h);
    }
    const q=thought346;
    if(q&&q.px!==void 0){
      // เหนือหัว → ข้างหัวขวา/ซ้าย → ต่ำลงมา → เยื้องออกไป
      const s=q.width,side=q.head+s/2+6,at=[[0,0],[side,.72],[-side,.72],[side,1.2],[-side,1.2],[side+s*.8,.9],[-side-s*.8,.9]].map(([x,y])=>[q.px+x,q.py+y*s]);
      const spot=k=>{
        const x=Math.max(s/2+6,Math.min(W-s/2-6,at[k][0])),b=Math.max(s+6,Math.min(H-6,at[k][1]));
        return hit(x-s/2,b-s,x+s/2,b)?null:[x,b];
      };
      let p=spot(q.slot);
      if(!p)for(let k=0;k<at.length;k++)if(k!==q.slot&&(p=spot(k))){q.slot=k;break}
      if(p){
        q.el.style.left=p[0]+"px";q.el.style.top=p[1]+"px";
        q.el.style.opacity=q.seen?Math.max(0,q.fade):0;
      }else{
        // ไม่มีที่ว่างจริง ๆ: ซ่อนรอ (เวลาไม่เดิน) เกิน 2.5 วิ ก็ทิ้งไป
        q.el.style.opacity=0;q.start+=dt*1000;q.held+=dt;
        if(q.held>2.5){q.el.remove();thought346=null}
      }
    }
  }
  function popShow348(p){
    const s=document.createElement("span");
    s.className=`pop ${p.cls}`;
    s.innerHTML=emoHTML(p.text);
    s.style.animationDuration=p.ms+"ms";
    s.style.visibility="hidden";
    document.body.appendChild(s);
    popsNow348.push({el:s,x:p.x,y:p.y,w:s.offsetWidth,h:s.offsetHeight,text:p.text,end:performance.now()+p.ms});
  }
  function rt(i, e, t = "") {
    if(ccsMulti79)return;
    if(t==="zz")return think346("😴");
    if(Le[0]&&Math.hypot(e.x-Le[0].pos.x,e.z-Le[0].pos.z)<.06){
      const reaction={"😋 อร่อย!":"😋","🥤 ชื่นใจ!":"😌","🐾 สนุกจัง!":"😆","🐾 งับได้!":"😁","💕":"💕"}[i];
      if(reaction)return think346(reaction);
    }
    const n=e.clone().setY(2.2).project(Lt),text=String(i);
    if(popsNow348.some(p=>p.text===text&&p.end-performance.now()>600)||popQ348.some(p=>p.text===text))return;
    popQ348.push({text,cls:t,x:(n.x*.5+.5)*innerWidth,y:(.5-n.y*.5)*innerHeight,ms:Math.min(3200,1300+Array.from(text).length*45)});
    if(popQ348.length>4)popQ348.shift();
  }
  var z = LM(),
    WA = (() => {
      try {
        // Only the verified parent can opt into the local test UI for this frame.
        return window.parent !== window && /^\/sim\/?$/.test(window.parent.location.pathname) &&
          window.frameElement?.ccsOwnerFrame?.(window) === true;
      } catch {
        return !1;
      }
    })();
  try { localStorage.removeItem("ccsAdmin"); } catch {}
  chowInit(z,b3);
  WA && (z.money = Math.max(z.money, 9999));
  z.energy ?? (z.energy = 100);
  var j = {
      score: z.score,
      bones: z.bones,
      time: 0.25,
      yaw: 0,
      pitch: 0.42,
      dist: 13,
      tired: 0,
      started: !1,
      jy: 0,
      vy: 0,
      jt: 0,
      needT: 0,
      wasWet: !1,
      prevJy: 0,
      gy: 0,
      wade: 0,
      sleeping: 0,
      napT: 0,
      zzT: 0,
      splashT: 0,
      running: !1,
    },
    Ed = !1;
  addEventListener("keydown", (i) => {
    (i.key === " " || i.key === "j" || i.key === "J") && j.started && !C0() && (i.preventDefault(), (Ed = !0));
  });
  var ts = new Set(),
    A1 = !1,
    xE = !1;
  function O4(i) {
    ((A1 = i), document.getElementById("runBtn")?.classList.toggle("on", i));
  }
  addEventListener("keydown", (i) => {
    ts.add(i.key.toLowerCase());
  });
  addEventListener("keyup", (i) => ts.delete(i.key.toLowerCase()));
  var On = { id: -1, x: 0, y: 0, cx: 0, cy: 0 },
    Ws = { id: -1, x: 0, y: 0 },
    ld = it("stick"),
    ib = it("knob");
  dn.domElement.addEventListener("pointerdown", (i) => {
    j.started &&
      (On.id >= 0 &&
        i.pointerId !== On.id &&
        i.clientX < innerWidth * 0.45 &&
        i.clientY > innerHeight * 0.35 &&
        (On.id = -1),
      i.clientX < innerWidth * 0.45 && i.clientY > innerHeight * 0.35 && On.id < 0
        ? ((On.id = i.pointerId),
          (On.cx = i.clientX),
          (On.cy = i.clientY),
          (On.x = On.y = 0),
          (ld.style.left = `${i.clientX}px`),
          (ld.style.top = `${i.clientY}px`),
          ld.classList.add("on"))
        : Ws.id < 0 && ((Ws.id = i.pointerId), (Ws.x = i.clientX), (Ws.y = i.clientY)),
      dn.domElement.setPointerCapture(i.pointerId));
  });
  dn.domElement.addEventListener("pointermove", (i) => {
    if (i.pointerId === On.id) {
      let e = i.clientX - On.cx,
        t = i.clientY - On.cy,
        n = Math.hypot(e, t),
        s = 46;
      (n > s && ((e = (e / n) * s), (t = (t / n) * s)),
        (On.x = e / s),
        (On.y = t / s),
        (ib.style.transform = `translate(${e}px, ${t}px)`));
    } else
      i.pointerId === Ws.id &&
        ((j.yaw -= (i.clientX - Ws.x) * 0.006),
        (j.pitch = Math.max(ccsRide ? -.95 : 0.02, Math.min(ccsRide ? 1.35 : 1.1, j.pitch + (i.clientY - Ws.y) * 0.004))),
        (Ws.x = i.clientX),
        (Ws.y = i.clientY));
  });
  var Hd = (i) => {
    (i.pointerId === On.id && ((On.id = -1), (On.x = On.y = 0), (ib.style.transform = ""), ld.classList.remove("on")),
      i.pointerId === Ws.id && (Ws.id = -1));
  };
  dn.domElement.addEventListener("pointerup", Hd);
  dn.domElement.addEventListener("pointercancel", Hd);
  dn.domElement.addEventListener("lostpointercapture", Hd);
  addEventListener("pointerup", Hd);
  addEventListener("pointercancel", Hd);
  var sb = () => {
    ((On.id = -1), (On.x = On.y = 0), (ib.style.transform = ""), ld.classList.remove("on"), (Ws.id = -1), ts.clear());
  };
  addEventListener("blur", sb);
  document.addEventListener("visibilitychange", () => {
    document.hidden && sb();
  });
  dn.domElement.addEventListener(
    "wheel",
    (i) => {
      ccsZoomBy(i.deltaY * 0.01);
    },
    { passive: !0 },
  );
  it("zin").addEventListener("click", () => {
    ccsZoomBy(-2);
  });
  it("cam3p").addEventListener("click", () => {
    let i = j.pitch < 0.3;
    ((j.pitch = i ? 0.42 : 0.1),
      (j.dist = i ? 13 : 4.6),
      !i && Le[0] && (j.yaw = (Le[0].dir ?? 0) + Math.PI),
      ke("pop"));
  });
  it("zout").addEventListener("click", () => {
    ccsZoomBy(2);
  });
  var Gp = [
      {
        t: 0,
        sky: 658718,
        fog: 1053738,
        light: 0.1,
        sun: 7307216,
        name: "🌙 กลางคืน",
      },
      {
        t: 0.17,
        sky: 1316918,
        fog: 1843264,
        light: 0.19,
        sun: 9408511,
        name: "🌙 ใกล้รุ่ง",
      },
      {
        t: 0.22,
        sky: 16763060,
        fog: 16769736,
        light: 1,
        sun: 16765600,
        name: "🌤 ตอนเช้า",
      },
      {
        t: 0.35,
        sky: 5220076,
        fog: 13035255,
        light: 1.25,
        sun: 16777215,
        name: "☀️ กลางวัน",
      },
      {
        t: 0.65,
        sky: 5220076,
        fog: 13035255,
        light: 1.25,
        sun: 16777215,
        name: "☀️ กลางวัน",
      },
      {
        t: 0.76,
        sky: 16747114,
        fog: 16757898,
        light: 0.9,
        sun: 16751184,
        name: "🌇 ตอนเย็น",
      },
      { t: 0.82, sky: 2761040, fog: 3024464, light: 0.32, sun: 9408511, name: "🌆 ค่ำ" },
      {
        t: 0.88,
        sky: 1184814,
        fog: 1448500,
        light: 0.13,
        sun: 7307216,
        name: "🌙 กลางคืน",
      },
      {
        t: 1,
        sky: 658718,
        fog: 1053738,
        light: 0.1,
        sun: 7307216,
        name: "🌙 กลางคืน",
      },
    ],
    v6 = "",
    B3 = 0,
    yE = 0,
    N4 = new ae(1, 1, 1),
    Vc = null,
    ME = new hr(11058431, 0);
  K.add(ME);
  var R6 = !1,
    qA = new ae(),
    oa = new ae();
  // v97: สภาพอากาศรายวัน (ความใสของอากาศ) — บางวันฟ้าใสแดดจ้าเห็นวิวไกลชัด บางวันมีหมอกควัน/ฟ้าหม่น เปลี่ยนนุ่ม ๆ ระหว่างวัน
  var ccsClar = 0.6,
    ccsClarT = 0.6,
    ccsClarDay = -1,
    ccsHaze = { value: 0.3 },
    ccsHazeCol = { value: new ae(14676471) };
  function ccsWeatherDay(i) {
    let e = typeof I0 == "function" ? I0() : 0;
    if (e !== ccsClarDay) {
      ccsClarDay = e;
      // v272: ความใสของอากาศตามพยากรณ์รายวัน
      const wx = ccsWxToday();
      ccsClarT = wx.cl;
      j.started && !Se && De(`${wx.ic} พยากรณ์วันนี้: ${wx.n} · ${wx.lo}–${wx.hi}°C${wx.coldSnap ? " · ลมหนาวพัดมา" : ""} (แตะไอคอนอากาศด้านบนเพื่อดูพยากรณ์)`, 3400);
    }
    let t = ccsClarT * (1 - 0.6 * co.cur.o) * (1 - 0.8 * co.cur.r) - (i > 0.2 && i < 0.3 ? 0.25 : 0);
    return ((ccsClar += (Math.max(0, Math.min(1, t)) - ccsClar) * 0.004), ccsClar);
  }
  function G4(i) {
    let CL = ccsWeatherDay(i);
    let e = 0;
    for (; e < Gp.length - 2 && i > Gp[e + 1].t;) e++;
    let t = Gp[e],
      n = Gp[e + 1],
      s = (i - t.t) / (n.t - t.t),
      o = qA.setHex(t.sky).lerp(oa.setHex(n.sky), s).clone(),
      r = co.cur.o,
      a = co.cur.r,
      c = Math.min(1, Math.max(0, (t.light + (n.light - t.light) * s - 0.1) / 0.6));
    (o.lerp(oa.setHex(7108230), 0.72 * r * c).multiplyScalar(1 - 0.32 * a),
      h0.top.value.copy(o),
      h0.bottom.value
        .setHex(t.fog)
        .lerp(oa.setHex(n.fog), s)
        .lerp(new ae(16777215), 0.12 * Math.min(1, Math.max(0, (t.light + (n.light - t.light) * s - 0.1) / 0.6)))
        .lerp(oa.setHex(10134445), 0.7 * r * c)
        .multiplyScalar(1 - 0.28 * a),
      h0.top.value.lerp(oa.setHex(2324708), 0.4 * CL * c).lerp(oa.setHex(11125980), 0.45 * (1 - CL) * c),
      h0.bottom.value.lerp(oa.setHex(11131875), 0.22 * CL * c).lerp(oa.setHex(14211296), 0.5 * (1 - CL) * c),
      K.fog.color.copy(h0.bottom.value).lerp(oa.setHex(0x7f858b), .55 * r * c),   // v351: หมอกฝนสีเดียวกับฟ้าครึ้ม (ตึก/ประภาคารไกลไม่ลอยเป็นแผ่นขาว)
      (K.fog.near = 45 + 70 * CL - 30 * a),
      (K.fog.far = 170 + 170 * CL - 100 * a),
      ccsHaze.value = 0.62 - 0.46 * CL + 0.3 * a,
      ccsHazeCol.value.copy(h0.bottom.value));
    let l = (t.light + (n.light - t.light) * s) * (1 - 0.42 * r - 0.12 * a);
    ((x0.intensity = 0.19 + l * 1.25 + co.cur.flash * 2.2),
      x0.color.setHex(14478591).lerp(oa.setHex(3820154), Math.max(0, Math.min(1, (0.6 - l) / 0.5))),
      x0.groundColor.setHex(8034908).lerp(oa.setHex(1053720), Math.max(0, Math.min(1, (0.6 - l) / 0.5))),
      (ii.intensity = l * 1.3 * (0.82 + 0.38 * CL) * (1-.49*a)),
      ii.color.setHex(t.sun).lerp(oa.setHex(n.sun), s));
    let h = (i - 0.25) * Math.PI * 2;
    // v83: แสงต่ำมากตอนกลางคืน/เช้ามืดทำเงายาวคลุมทั้งหาด ตัดเป็นเส้นตรงที่ขอบเงา → ให้แสงสูงพอ และเงาจางลงตอนมืด
    ((ii.shadow.intensity = 0.25 + 0.75 * Math.max(0, Math.min(1, (l - 0.15) / 0.5))),
    sd.set(.12, Math.max(.24, Math.abs(Math.sin(h))), -Math.cos(h)).normalize(),
      h0.sunDir.value.set(.12,Math.sin(h)*.86,-Math.cos(h)+.5*Math.max(0,Math.sin(h))).normalize());   // v272: เที่ยงวันดวงอาทิตย์เอียงมาทางทะเล (~60°) มองเห็นได้
    h0.sunCol.value.copy(ii.color);
    h0.storm.value = r;
    h0.rain.value = a;
    h0.clarity && (h0.clarity.value = CL);
    h0.cloudCover.value = .45 + .45*(1-CL);
    h0.daylight.value = Math.max(.05,Math.min(1,(l-.12)*1.25));
    let f = l < 0.6;
    {
      // v272: ดวงจันทร์โคจรตามเฟสจริง (ขึ้นช้ากว่าดวงอาทิตย์ตามจันทรคติ) ทางโคจรเอียงลงมาทางทะเล
      const mph = ccsMoonPhase(), hm = h - mph * Math.PI * 2;
      Dp.set(.25, Math.sin(hm) * .72, -Math.cos(hm) + .55 * Math.max(0, Math.sin(hm))).normalize();
      if (Math.abs(mph - ccsMoonTexCache.p) > .004) { u0.material.map = ccsMoonTexture(xH.image, mph); u0.material.needsUpdate = !0; }
      let g = Dp.y,
        y = Math.sin(h),
        x =
          Math.max(0, Math.min(1, (g - 0.02) / 0.15)) *
          Math.max(0, Math.min(1, (-y - 0.03) / 0.12)) *
          Math.max(0, Math.min(1, (0.6 - l) / 0.3)) *
          (1 - 0.58 * r);
      (u0.position.copy(Lt.position).addScaledVector(Dp, 360),
        sl.position.copy(u0.position),
        ME.position.copy(Dp).multiplyScalar(80),
        (ME.intensity = 0.55 * (.3 + .7 * ccsMoonLit(mph)) * Math.max(x, Math.max(0, Math.min(1, (0.5 - l) / 0.3)) * 0.6)),
        ccsMoonU.dir.value.copy(Dp), (ccsMoonU.k.value = x * ccsMoonLit(mph) * .9),
        (u0.visible = sl.visible = x > 0.01),
        (u0.material.opacity = x),
        (sl.material.opacity = x * 0.55 * (.25 + .75 * ccsMoonLit(mph))),
        Gh.position.copy(Lt.position),
        (Gh.material.opacity = Math.max(0, Math.min(1, (0.55 - l) / 0.3)) * (1 - 0.9 * r)),
        (Gh.visible = Gh.material.opacity > 0.01),
        (Gh.rotation.y = i * 0.6));
      ccsSkyLight350(l, ccsMoonLit(mph), x, r, a);
    }
    if (
      (!Vc &&
        j.started &&
        ((Vc = []),
        K.traverse((g) => {
          let y = g;
          if (y.isMesh)
            for (let x of Array.isArray(y.material) ? y.material : [y.material])
              x.name === "Emissive" && x.emissive && !Vc.includes(x) && Vc.push(x);
        })),
      Vc)
    )
      for (let g of Vc) g.emissiveIntensity = Math.max(0.025, Math.min(1, (l - 0.05) / 0.95));
    for (let g of YE) g.color.setHex(f ? 16773242 : 15262408);
    for (let g of i1) g.visible = f;
    let d = i % 1 > 0.79 || i % 1 < 0.21;
    for (let g of al) g.visible = d;
    Kp && ((Kp.emissiveIntensity = d ? 0.6 : 0.55), Kp.emissive.setHex(d ? 6261320 : 4877876));
    for (let g of k4) g.emissiveIntensity = d ? 1.3 : 0.2;
    for (let g of H0) g.l.intensity = d ? g.on : 0;
    for (let g of Qh)
      ((g.m.emissive = g.m.emissive ?? new ae()),
        g.m.emissive.setHex(g.tail ? 16719904 : 16773832),
        (g.m.emissiveIntensity = d ? (g.tail ? 1.6 : 2.4) : 0));
    ((yE = f ? 1 : 0),
      N4.copy(h0.bottom.value)
        .lerp(oa.setHex(16777215), f ? 0.05 : 0.75 - 0.5 * r)
        .multiplyScalar(f ? 0.14 : 1 - 0.38 * r),
      nl.bulbMat.color.setHex(f ? 16773242 : 15262408),
      nl.setNight(f));
    let u = i % 1 > 0.7917 || i % 1 < 0.2083;
    if (u !== R6) {
      R6 = u;
      for (let g of Zc) g.done = !1;
    }
    for (let g of zn) {
      if(!day403(g.def.id)){
        g.glassM.emissiveIntensity=g.shopLight.intensity=0;
        g.lampM.emissiveIntensity=u?.25:0;
        for(const y of g.nightM)y.m.emissiveIntensity=0;
        continue;
      }
      ((g.glassM.emissiveIntensity = u ? 0.9 : 0), (g.lampM.emissiveIntensity = u ? 2.5 : 0.2));
      for (let y of g.nightM) y.m.emissiveIntensity = u ? y.night : y.day;
      g.shopLight.intensity = u ? 9 : 0;
    }
    let p = (s < 0.5 ? t : n).name;
    p !== v6 && ((v6 = p), j.started && De(p));
    let m = Math.floor(i * 24),
      E = Math.floor((i * 24 - m) * 60);
    // v186: ไอคอนนาฬิกาบอกสภาพอากาศจริงด้วย (ฝน/พายุ/เมฆ/รุ้ง) ไม่ใช่แค่ช่วงเวลา
    // v279: ไอคอนนาฬิกาตามชั่วโมงจริง (🕐–🕛) · สภาพอากาศสด (ฝน/พายุ/เมฆ/รุ้ง) ย้ายไปอยู่ที่ช่องอากาศแทน ไม่ซ้ำกัน
    {
      let w = co.cur, nt0 = p.split(" ")[0] === "🌙";
      ccsLiveWx =
        w.flash > 0.2 ? "🌩️" :
        w.r > 0.5 && w.o > 0.55 ? "⛈️" :
        w.r > 0.3 ? "🌧️" :
        w.r > 0.05 ? (nt0 ? "🌧️" : "🌦️") :
        w.rb > 0.3 && !nt0 ? "🌈" :
        w.o > 0.55 ? "☁️" :
        w.o > 0.3 ? (nt0 ? "☁️" : "🌥️") :
        w.o > 0.12 && !nt0 ? "⛅" : null;
    }
    const ckIc = String.fromCodePoint(0x1f550 + ((m + 11) % 12));
    const ckT = `${ckIc} ${String(m).padStart(2, "0")}:${String(E).padStart(2, "0")}`;
    fa.clock.dataset.t !== ckT && ((fa.clock.dataset.t = ckT), (fa.clock.textContent = ckT), ccsIcoDOM(fa.clock));
  }
  var c0 = new H(),
    O3 = new H(),
    Xt = new H(),
    jA = new H(),
    _6 = new H(),
    S6 = new H(),
    H6 = performance.now(),
    TE = 0;
  // v129: ลูปหลักกันพัง — ถ้ามีระบบไหน error เกมไม่หยุดค้าง แต่เก็บข้อความไว้ให้ดู (__ccs.lastErr)
  var ccsLoopErrT = 0;
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) H6 = performance.now();
  });
  function U4(i) {
    const t78 = performance.now(); kySense();   // v357: จอยหรือคีย์บอร์ด
    if (document.hidden || dn.getContext().isContextLost()) {
      H6 = i;
      requestAnimationFrame(U4);
      return;
    }
    try {
      if(ringRun){
        const dt=Math.min(.05,Math.max(.001,(i-H6)*.001));H6=i;
        ringFrame(dt);requestAnimationFrame(U4);return;
      }
      if(ccsArc?.solo&&(ccsArc.ready||ccsArc.home)){H6=i;if(ccsArc.ready){ccsArcFrame();if(ccsArc)ccsArc.bad=0}requestAnimationFrame(U4);return}   // v356: น้องย้ายไปอยู่ฉากใหม่แล้ว เมืองหยุดรอ (ไม่ไปยุ่งกับตัวน้องที่ถูกยืม)   // v351: อยู่ในอารีน่า ไม่ต้องคำนวณเมืองซ้อน
      U4b(i);ccsPfMark(t78);
    } catch (e) {
      if(ringRun)ringExit();if(ccsArc?.solo&&ccsArc.ready&&(ccsArc.bad=(ccsArc.bad??0)+1)>20)ccsArcEnd();   // v356: สะดุดเฟรมเดียวหรือเมืองพลาดระหว่างโหลด ไม่เตะออกจากเครื่องเล่น
      ((window.__ccsLastErr = String(e?.stack || e).slice(0, 600)), console.error("[ccs loop]", e));
      try {
        localStorage.setItem("ccs-lastErr", new Date().toISOString() + " " + window.__ccsLastErr);
      } catch {}
      performance.now() - ccsLoopErrT > 8e3 && ((ccsLoopErrT = performance.now()), typeof De == "function" && De("⚠️ มีข้อผิดพลาดเล็กน้อย เกมยังเล่นต่อได้", 1800));
      try {
        dn.render(K, Lt);
      } catch {}
      requestAnimationFrame(U4);
    }
  }
  function ccsSafe(f, a, b) {
    try {
      return f(a, b);
    } catch (e) {
      window.__ccsLastErr = (f.name || "?") + ": " + String(e?.stack || e).slice(0, 500);
      const k80 = String(e?.message) + f.name, n80 = performance.now(); if (n80 - (ccsSafe.t?.[k80] ?? -1e9) < 5e3) return; (ccsSafe.t ??= {})[k80] = n80;   // v380: พลาดซ้ำทุกเฟรม จดทุก 5 วิพอ (เขียนลงเครื่องทุกเฟรม = กระตุก)
      console.error("[ccs " + f.name + "]", e);
      try {
        localStorage.setItem("ccs-lastErr", new Date().toISOString() + " " + window.__ccsLastErr);
      } catch {}
    }
  }
  function U4b(i) {
    TE++;
    let e = Math.max(0, Math.min(0.05, (i - H6) / 1e3));
    ((H6 = i), j.started && ccsAdvanceClock(e));
    let t = i / 1e3;
    if (
      (co.update(e, j.time % 1, Lt, sd, !!Se, j.started ? _i() : null),
      bH(e, N4, yE ? 0.18 + 0.4 * co.cur.o : 1),
      j.started)
    ) {
      let s = co.cur.r > 0.3 ? 2 : co.cur.rb > 0.3 ? 3 : co.cur.o > 0.35 ? 1 : 0;
      s !== B3 &&
        (s === 1 && B3 === 0
          ? De(
              "☁️ เมฆครึ้มก่อตัว ฟ้าเริ่มมืด… ได้ยินฟ้าร้องแล้ว ฝนใกล้ตก",
              2800,
            )
          : s === 2
            ? De(
                "🌧 ฝนตกหนัก! หลบเข้าร้านหรือกลับบ้านก็ได้นะ",
                2600,
              )
            : s === 3 &&
              De(
                "🌈 ฝนหยุดแล้ว ฟ้าใส มีรุ้งกินน้ำ! หันกล้องไปฝั่งเมือง (ตรงข้ามดวงอาทิตย์)",
                3400,
              ),
        (B3 = s));
    }
    // v380: ทุกระบบของเมืองแยกกันพัง — ระบบไหนพลาด ข้ามเฉพาะระบบนั้นในเฟรมนั้น (เดิมคนซื้อสเต็กคนเดียวพลาด = กล้อง ตัวน้อง และทั้งเกมหยุด)
    (ccsSafe(() => aM(t, Lt.position, h0.sunDir.value, h0.top.value, h0.bottom.value, yE)),
      ccsSafe(() => xA(e, Le[0])),
      ccsSafe(() => ccsPhysTick(Math.min(0.05, e), Le[0], t)),
      ccsSafe(() => ccsFWTick(Math.min(0.05, e), t)),
      ccsSafe(() => ccsCoasterTick(Math.min(.05,e),t)),
      ccsSafe(() => harborTick(Math.min(.05,e),t)),
      ccsSafe(() => ccsBoardwalkGuests(Math.min(.05,e))),
      ccsSafe(() => ccsBeachLife(Math.min(.05,e))),
      ccsSafe(() => ccsTownFoodLife(Math.min(.05,e))),
      ccsSafe(() => ccsTreeWind(t)),
      ccsSafe(() => ccsVolcanoTick(Math.min(0.05, e), t)),
      ccsSafe(() => ccsSeaRocksTick(Math.min(0.05, e), t)),
      ccsSafe(() => ccsShoreSprayTick(Math.min(0.05, e))),
      ccsSafe(() => tl.update(e)),
      ccsSafe(() => ccsWTick(e)),
      ccsSafe(ccsRipFeed, Math.min(0.05, e), t),
      ccsSafe(() => sE?.update(e, Le[0]?.pos ?? new H(), !Se)),
      ccsSafe(() => oi.update(t)),
      ccsSafe(ftnTick, t, e), ccsSafe(frmTick, t, e), ccsSafe(glfTick, t, e), ccsSafe(alyTick, t, e), ccsSafe(indTick, t, e), ccsSafe(rmvTick, t, e), ccsSafe(cmpTick, t, e), ccsSafe(bchTick, t), ccsSafe(tsnTick, t, e), ccsSafe(hpTick, t, e), ccsSafe(bfkTick, t, e), ccsSafe(carTick, t, e), ccsSafe(gfkTick, t, e), ccsSafe(twnTick, t, e), ccsSafe(pkTick, t, e), ccsSafe(stdTick, t, e), ccsSafe(vlgTick, t, e), ccsSafe(apTick, t, e), ccsSafe(rsdTick, t, e), ccsSafe(gymTick, t, e), ccsSafe(aerTick, t, e), ccsSafe(cpkTick, t, e), ccsSafe(gdnTick, t, e), ccsSafe(petTick, t, e), ccsSafe(newsTick, t, e), ccsSafe(nwpTick, t, e), ccsSafe(ebbTick, t, e), ccsSafe(plnTick, t, e), ccsSafe(cafTick, t, e), ccsSafe(rdTick), ccsSafe(vdTick), ccsSafe(acaTick, e), ccsSafe(nwTick, e), ccsSafe(hdTick, e), ccsSafe(brbTick, t, e), ccsSafe(refTick, t, e), ccsSafe(phoTick, t, e));
    for (let s of I4) s.update(t);
    (ccsSafe(ccsV217Tick, Math.min(0.05, e), t), ccsSafe(ccsWorldTick, Math.min(0.05, e), t));   // v217
    if ((AA(t), Lk(t), !Bp && j.started)) {
      let s = _i();
      s && (Bp = pM(s));
    }
    if (Bp) {
      let s = Le[0],
        o = Se || !s ? 0 : Math.max(0, Math.min(1, 1 - (Rt - s.pos.z) / 45));
      Bp(e, Math.pow(o, 1.6));
    }
    (FA?.update(t, e), ed?.update(t, e), Cr && Le[0] && Cr.update(Le[0].pos));
    if(j.started)ccsSafe(town403,e);
    if(j.started)ccsSafe(trtTick,e,t);
    for (let s of y0) {
      if(s.rig?.trip403)continue;
      if (!s.rig || (s.rig===md&&(BKY.walk||!breadHours())) || (s.rig===nA&&!grillHours()) || (s.rig===harbor.uncle&&!seaShopOpen()) || !s.rig.root.visible) continue;
      let o = Le[0],
        r = !Se && !!o && o.pos.distanceTo(s.at) < 9;
      if (
        ((s.t -= e),
        (s.moodT -= e),
        s.moodT <= 0 && !s.clerk &&
          ((s.happy = !s.happy),
          Ah(s.rig, s.happy ? "happy" : "idle"),
          (s.moodT = s.happy ? 2.5 + Math.random() * 2 : 3 + Math.random() * 5)),
        r &&
          s.t <= 0 &&
          !js.classList.contains("on") &&
          (Ln(s.at, ccsWearTalk(s.lines[Math.floor(Math.random() * s.lines.length)], .4)),
          s.clerk ? Zg(s.rig, 2.4) : Ah(s.rig, "happy"),
          (s.happy = !0),
          (s.moodT = 3),
          (s.t = 7 + Math.random() * 7 + (Math.random() < 0.3 ? 6 : 0))),
        Qi(s.rig, e, 0, r && o && !s.clerk && !s.frontOnly ? Math.atan2(o.pos.x - s.at.x, o.pos.z - s.at.z) : s.yaw),
        s.clerk && !Se && o && o.pos.distanceTo(s.at) < 45 && ccsSafe(() => { svHook(s.rig, s) || (s.clerk.work ?? ccsClerkTick)(s, svRate(s.rig, e), t, r && SV.on?.e.rig !== s.rig, o); s.clerk.fx?.(t); }),   // v356
        s.deck || s.lift)
      ) {
        let a = s.deck ? ba(s.at.x, s.at.z) : null;
        (a !== null || s.lift) && (s.rig.root.position.y = (a ?? s.at.y) + (s.lift ?? 0));   // v360: คนขายที่ยืนบนพื้นยก (ลุงทะเล ลุงปั้ม) — เดิมยกเฉพาะบนทางไม้ เลยจมหลังเคาน์เตอร์
      }
    }
    for (let s of zn) { if (s.keeper.trip403 || vetOwns(s.keeper) || spaOwns(s.keeper)) continue; if (s.staff && Se === s.inside) { ccsSafe(() => ccsMartStaffTick(s, e, t)); continue; } s.keeper.root.position.copy(s.inside.keeperSpot); Qi(s.keeper, e, 0, s.inside.keeperYaw ?? 0);
      // v357: คนขายในร้านทำท่าหลังเคาน์เตอร์เหมือนซุ้มข้างนอก (วางมือ จัดของ โบกทัก)
      if (Se === s && s.keeper.bones) { const S = s.kClerk ??= { rig: s.keeper, at: s.inside.keeperSpot, clerk: { h: .50 } }, d = Le[0]; ccsSafe(() => ccsClerkTick(S, e, t, !!d && d.pos.distanceTo(S.at) < 4.5, d)); } }
    if ((uE && Se && Se.id === "groom" && uE.userData.update?.(e), Se && Se.id === "petshop"))
      ccsPenTick(e);
    if (Se && ((C3 -= e), C3 <= 0)) {
      let s = zn.find((o) => o.inside === Se);
      if (s && !js.classList.contains("on")) {
        let o = c6[s.def.id] ?? c6.grocery;
        (Ln(s.inside.keeperSpot, ccsWearTalk(o[Math.floor(Math.random() * o.length)], .5)),
          Ah(s.keeper, "happy"),
          setTimeout(() => Ah(s.keeper, "idle"), 2600));
      }
      C3 = 6 + Math.random() * 6 + (Math.random() < 0.35 ? 9 : 0);
    }
    for (let s = 0; s < n1.length; s++) {
      let o = n1[s];
      ((o.rotation.z = Math.sin(t * 1.1 + s) * 0.018), (o.rotation.x = Math.cos(t * 0.9 + s * 0.7) * 0.012));
    }
    ((nl.ship.position.y = -0.3 + Math.sin(t * 0.8) * 0.12),
      (nl.ship.rotation.z = Math.sin(t * 0.6) * 0.02),
      Le[0] && ccsSunFollow(Le[0].pos),
      G4(j.time % 1),
      Se && ((x0.intensity = Math.max(x0.intensity, 1.45)), x0.color.setHex(14478591), x0.groundColor.setHex(8034908), (ii.intensity = Se.id === "home" ? 0 : Math.max(ii.intensity, 0.9)), Se.id === "clinic" && ((x0.intensity = CLN9.h), (ii.intensity = CLN9.s))));   // v369: ในบ้านปิดแดด (หลังคาไม้มีร่อง แดดลอดเป็นแถบวิ่งบนพื้นตามเวลาและตามตัวน้อง)
    let n = Le[0];
    if (n) {
      restTick343(n,e);
      (_6.set(-Math.sin(j.yaw), 0, -Math.cos(j.yaw)), S6.set(Math.cos(j.yaw), 0, -Math.sin(j.yaw)));
      let s = On.x,
        o = On.y;
      ((ts.has("a") || ts.has("arrowleft")) && (s -= 1),
        (ts.has("d") || ts.has("arrowright")) && (s += 1),
        (ts.has("w") || ts.has("arrowup")) && (o -= 1),
        (ts.has("s") || ts.has("arrowdown")) && (o += 1));
      let r = tA();
      if (
        (r &&
          ((s += r.lx),
          (o += r.ly),
          (j.yaw -= r.rx * e * 2.4),
          (j.pitch = Math.max(ccsRide ? -.95 : 0.02, Math.min(ccsRide ? 1.35 : 1.2, j.pitch + r.ry * e * 1.2)))),
        (j.sleeping || ccsUiHold()) && ((s = 0), (o = 0)),   // v380: เปิดหน้าต่างอยู่ น้องไม่เดิน (เดิมกันแค่จอย คีย์บอร์ดหลุด)
        Oo)
      ) {
        let b = Oo,
          w = b.k.c;
        if (!b.dropped) {
          b.t -= e;
          let v = w.pos();
          let CA = Math.max(-1.25, Math.min(1.25, j.yaw - (b.yaw0 ?? j.yaw))),
            CX = s * Math.cos(CA) + o * Math.sin(CA),
            CZ = -s * Math.sin(CA) + o * Math.cos(CA);
          (w.steer(v.x + CX * e * 0.35, v.y + CZ * e * 0.35), b.t <= 0 && fE(), ts.has(" ") && fE(), ts.has("escape") && ccsClawCancel());
        }
        ((s = 0), (o = 0));
      }
      ccsUiHold() || (ts.has("q") && (j.yaw += e * 1.8), ts.has("e") && (j.yaw -= e * 1.8));
      if (!j.sleeping && typeof ccsAutoMove == "function") {   // v198: น้องวิ่งไปเก็บของเล่นเอง
        let am = ccsAutoMove(n, s, o);
        am && ((s = am[0]), (o = am[1]));
      }
      const serving402 = SV.on?.kind === "grill";
      if (serving402) { s = o = 0; c0.set(0,0,0); }
      let a = Math.min(1, Math.hypot(s, o)),
        c = z.train?.lvl ?? 1,
        l = (z.hunger ?? 100) < 15 || (z.thirst ?? 100) < 15,
        h = (z.energy ?? 100) < 15,
        f = (ts.has("shift") || xE || A1) && !Se && (z.energy ?? 100) > 8 && j.tired <= 0;
      j.running = f && a > 0.3;
      let d =
        (j.tired > 0 ? 2 : 6.2 * (1 + Math.min(10, c - 1) * 0.03)) *
        (l ? 0.7 : 1) *
        (h ? 0.7 : 1) *
        (j.wade > 0.15 ? (ccsHG("swim") ? 1.15 : 0.6) * (ccsBuffOn("swim") ? 1.25 : 1) * (ccsTool("surf") ? 2 : 1) : 1) *
        (co.cur.r > 0.3 && !Se && ccsSetOn("rain") ? 1.1 : 1) *
        (typeof ccsLifeSpd == "function" ? ccsLifeSpd() : 1) *   // v217: ชุดเซ็ตใหม่ + นิสัยซน
        (ccsBuffOn("speed") ? 1.15 : 1) *   // v282: อาหารจากครัวน้องหมา
        (ccsSoc?.boost?.spd && ccsSoc.ph !== "cer" ? 1.15 : 1) *   // v285: เกลือแร่สปอร์ตจากซุ้มพี่บอล
        (j.running ? 1.7 : 1) *
        (1 + ccsSt("speed") * 0.0025) *
        a *
        aT();
      j.running && j.started && (z.energy = Math.max(0, (z.energy ?? 100) - e * 0.35 * (fairOn("collar")?.9:1) * F6() * (1 - ccsSt("stam") / 200) * (ccsHG("helmet") ? 0.5 : 1) * (ccsBuffOn("stam") ? 0.65 : 1) * (z.saltT > 0 ? .5 : 1)));
      if(ccsLookout){
        if(Se || n.pos.distanceTo(ccsLookout.origin)>2.3) ccsLookoutExit();
        else {
          j.yaw-=s*e*1.6;
          j.pitch=Math.max(.02,Math.min(.85,j.pitch+o*e));
          c0.set(0,0,0);
        }
      }
      let u = !serving402 && !ccsLookout && j.started && a > 0.08 && !ho && !ccsCoaster?.riding,
        p = j.jy > 0.42;
      (u ? O3.copy(S6).multiplyScalar(s).addScaledVector(_6, -o).normalize().multiplyScalar(d) : O3.set(0, 0, 0),
        ho || !j.started ? c0.set(0, 0, 0) : c0.lerp(O3, 1 - Math.exp(-e * (u ? 9 : 11))));
      if(surfDrive343(n,e,u,c0,O3,Ed))Ed=false;
      let m = c0.length();
      if (m > 0.06) {
        Xt.copy(c0).divideScalar(m);
        let b = n.pos.clone().addScaledVector(c0, e),
          w = vr(n.pos, 0.45),
          v = !Se && Math.abs(Math.hypot(n.pos.x - kn.x, n.pos.z - kn.z) - 7.31) < 0.75 && j.gy > 0.45, // v106: ข้ามขอบบ่อได้เฉพาะตอนกระโดด/ยืนอยู่บนขอบ (เดิมเดินทะลุออกจากในบ่อได้)
          _ = hl(n.pos),
          // The island has a continuous beach. Standard obstacle checks apply across its waterline.
          A = (F) =>
            (_ > 0.01
              ? hl(F) < _ - 1e-4 &&
                !(Se && (F.x < Se.bounds.x0 || F.x > Se.bounds.x1 || F.z < Se.bounds.z0 || F.z > Se.bounds.z1))
              : !ri(F, 0.5, p || v, !0)) &&
            (vr(F, 0.45) <= 0 || vr(F, 0.45) < w - 1e-4);
        if (A(b)) n.pos.copy(b);
        else {
          let F = n.pos.clone();
          ((F.x = b.x), A(F) ? n.pos.copy(F) : (c0.x *= 0.3));
          let P = n.pos.clone();
          ((P.z = b.z), A(P) ? n.pos.copy(P) : (c0.z *= 0.3));
        }
        (Math.abs(s) > 0.15 && (n.face = s > 0 ? 1 : -1), (n.dir = Math.atan2(Xt.x, Xt.z)));
      }
      if (!Se) {
        let b = vr(n.pos, 0.45);
        if (b > 0.02)
          for (let w of [
            Math.PI / 2,
            -Math.PI / 2,
            0,
            Math.PI,
            Math.PI / 4,
            -Math.PI / 4,
            (3 * Math.PI) / 4,
            (-3 * Math.PI) / 4,
          ]) {
            let v = n.pos.clone().add(new H(Math.sin(w), 0, Math.cos(w)).multiplyScalar(b + 0.06));
            if (vr(v, 0.45) <= 0 && !ri(v, 0.5, !1, !0)) {
              n.pos.copy(v);
              break;
            }
          }
      }
      if (ccsCoaster?.riding) ccsCoasterStep(n);
      else if (((n.spd = m > 0.06 ? m : 0), ccsRide)) ccsRideStep(n, e);
      else if (ho) ccsTRTick(n, e);
      else
        (Ed && !j.sleeping && j.jy <= 0.001 && j.started && !Se && ((j.vy = 7.4 * (1 + ccsSt("jump") * 0.003) * (ccsHG("prop") ? 1.25 : 1)), (j.jt = 0), ke("pop")),
          (j.jy > 0 || j.vy > 0) && !ccsOnStage() && !ccsFlyStep(e) &&
            ((j.vy -= (ccsHG("prop") && j.vy < 0 ? 13 : 24) * e), (j.jy = Math.max(0, j.jy + j.vy * e)), (j.jt += e), j.jy === 0 && (j.vy = 0)));
      ((Ed = !1), (n.rig.ccsJy = ccsOnStage() ? 0 : j.jy), (n.rig.ccsJv = ccsOnStage() ? 0 : j.vy));   // v190: กระโดด/ลงพื้น
      let E = Se ? (Rn && Se === Rn && (j.sleeping || $H(n.pos)) ? Rn.bedY + ccsBedLift(n) : 0) : ho ? (j.jy > 0.001 ? ((j.gy = 0), 0) : b4(n.pos.x, n.pos.z)) : x4(n.pos, n.rig.yaw, b4); // v133: ตอนฝึก บนอุปกรณ์ใช้ความสูงจากเส้นทางของด่านอย่างเดียว (เดิมบวกความสูงอุปกรณ์ซ้ำ → ตัวลอยเหนือสะพาน/โต๊ะ/บันได) · ตอนเดินบนพื้นใช้พื้นจริง
      if(Se&&ccsInClinic()&&!ccsExam){
        const q=ccsClinic,edge=Math.min(.89-Math.abs(n.pos.x-q.scale.x),.675-Math.abs(n.pos.z-q.scale.z));
        E=Math.max(E,(.235-q.load)*ccsOceanSmooth(0,.19,edge));
      }
      (E - j.gy > 0.05 && j.jy <= 0.001 && !Se && (n.rig.ccsStepT = 0.3));   // v191: ก้าวขึ้นขั้น
      E >= j.gy ? (j.gy = E) : (j.gy = Math.max(E, j.gy - e * 5));
      {   // v191: ความชันของพื้นตามทิศที่น้องหัน (ขึ้นเนิน/ลงเนิน)
        let yw = n.rig.yaw ?? 0, sx = Math.sin(yw) * 0.4, sz = Math.cos(yw) * 0.4,
          sl = Se || ho || ccsRide ? 0 : (b4(n.pos.x + sx, n.pos.z + sz) - b4(n.pos.x - sx, n.pos.z - sz)) / 0.8;
        Number.isFinite(sl) || (sl = 0);
        n.rig.ccsSlope = (n.rig.ccsSlope ?? 0) + (Math.max(-0.7, Math.min(0.7, sl)) - (n.rig.ccsSlope ?? 0)) * Math.min(1, e * 5);
      }
      const onPier = !Se && pierFloor(n.pos.x,n.pos.z)!==null;
      if(onPier)j.wade=0;
      let g = Se || onPier ? 0 : go(n.pos.x, n.pos.z);
      if (((j.wade += (g - j.wade) * Math.min(1, e * 6)), (n.rig.ccsSwimD = Se || ho ? 0 : j.wade), g > 0.12 && j.started)) {   // v190: น้ำลึก → ว่ายน้ำ
        let b = z.clean ?? 100;
        ((z.clean = Math.min(100, b + e * 14)),
          !Xh &&
            b < 90 &&
            ((Xh = 1),
            De(
              "🫧 กำลังล้างตัวในน้ำ… คราบค่อย ๆ หายไป",
              2e3,
            )),
          Xh === 1 &&
            z.clean >= 100 &&
            ((Xh = 2),
            rt("✨ สะอาดแล้ว!", n.pos.clone().setY(1.6), "big"),
            ke("heart")));
      } else g < 0.02 && (Xh = 0);
      let y = g > 0.08;
      if (y && (!j.wasWet || (j.prevJy > 0.25 && j.jy === 0))) {
        let b = j.prevJy > 0.25 ? 1.4 : 0.9;
        (tl.burst(n.pos, dE(n.pos), b), j.started && kp(_i(), b));
      } else
        y &&
          n.spd > 0.5 &&
          (j.splashT -= e) < 0 &&
          ((j.splashT = 0.28),
          tl.burst(
            n.pos.clone().addScaledVector(new H(Math.sin(n.dir ?? 0), 0, Math.cos(n.dir ?? 0)), 0.5),
            dE(n.pos),
            0.35,
          ),
          j.started && Math.random() < 0.5 && kp(_i(), 0.3));
      if (
        ((j.wasWet = y),
        (j.prevJy = j.jy),
        j.sleeping && (n.spd = 0),
        Qp(n, e),
        (n.rig.root.position.y = ccsCoaster?.riding ? ccsCoaster.rider.y : j.gy + j.jy - j.wade - (j.ebbD = ebbDrop(n.pos, g, e))),
        ccsCoaster?.riding && ccsCoaster.vehicle.getWorldQuaternion(n.rig.root.quaternion).multiply(ccsCoasterForward),
        j.sleeping && (n.rig.body.scale.y=1),
        JH(e, n),
        ccsWetTick(e, n), ccsColdTick7(e, n),
        w4(e, n),
        pT(e, n),
        $C(e, n),
        hk(e, n),
        ZH(e, n),
        j.sleeping && XH(e, n),
        NH(e, n),
        j.started)
      ) {
        let b = n.spd > 0.3 ? 1.5 : 1,
          w = j.sleeping ? 0.3 : 1;
        if (
          ((z.hunger = Math.max(0, (z.hunger ?? 100) - e * 0.09 * b * w * (ccsHG("koala") ? 0.7 : 1))),
          (z.thirst = Math.max(0, (z.thirst ?? 100) - e * 0.13 * b * w * (ccsHG("drink") ? 0.5 : 1) * (ccsTool("cooler") && ccsTempNow() >= 33 ? 0.5 : 1) * (ccsBuffOn("cool") ? 0.5 : 1))),
          j.sleeping || (z.energy = Math.max(0, (z.energy ?? 100) - e * 0.085 * b * F6() * (1 - ccsSt("stam") / 200) * (j.wade > 0.15 && ccsTool("ring") ? .3 : 1))),
          (z.potty = Math.min(100, (z.potty ?? 0) + e * 0.03 * (ccsHG("plunger") ? 0.5 : 1) * ((z.yogS ?? 0) > 0 ? 0.5 : 1))),
          (z.clean = Math.max(
            0,
            (z.clean ?? 100) - e * 0.035 * b * (co.cur.r > 0.3 && !Se ? (ccsSetOn("rain") || ccsTool("umbrella") ? 0 : ccsHG("rain") ? 0.5 : 2.2) : ccsHG("rain") ? 0.5 : 1) * (j.sleeping ? 0.2 : 1) * (ccsFresh() ? 0.15 : 1),
          )),
          (j.needT -= e),
          (z.energy<=0&&restTick343(n,e)),
          j.needT < 0 && !j.sleeping)
        ) {
          let v = z.hunger ?? 100,
            _ = z.thirst ?? 100,
            S = z.energy ?? 100,
            M = z.potty ?? 0,
            T =
              _ < 20
                ? "💧 น้องกระหายน้ำ! ไปดื่มที่บ่อน้ำพุ ชามน้ำในบ้าน หรือซื้อจากตู้กดน้ำ"
                : v < 20
                  ? "🍖 น้องหิวแล้ว! หยิบของกินในเป้ กินข้าวที่ชามในบ้าน หรือซื้อที่ร้านถูกจังกับไก่ย่างป้าอู้ด"
                  : S < 15
                    ? "😪 น้องง่วงมาก กลับบ้านไปนอนที่เบาะก่อนนะ"
                    : M > 75
                      ? "💩 น้องปวดอึ! ไปกระบะทราย 🏖️ (หน้าบ้าน · สวนกลางเมือง · ลานน้ำพุ ดูช่องสีทรายบนแผนที่) จะได้รางวัล หรือกดปุ่ม 💩 ตรงพื้นหญ้า"
                      : (z.clean ?? 100) < 35 && j.wade < 0.05
                        ? "🫧 น้องตัวเหม็นแล้ว มีคราบดำเต็มตัว! อาบน้ำที่ร้านอาบน้ำตัดขน หรือลงเล่นน้ำทะเล/บ่อน้ำก็ได้"
                        : "";
          T && ((j.needT = 22), De(T, 3200));
        }
      }
      Ek(n);
      {
        let b = Math.max(0, Math.min(1, (72 - (z.clean ?? 100)) / 62)),
          w = n.rig.setDirt;
        w && Math.abs(b - i4) > 0.01 && (w(b), (i4 = b));
      }
      ccsSafe(() => HT(e, n));
      ccsSafe(ccsFurTick, e);
      let x = n;
      for (let b of Le.slice(1)) {
        if (!b.found) {
          if (
            ((b.spd = 0),
            (b.dir = Math.atan2(n.pos.x - b.pos.x, n.pos.z - b.pos.z)),
            Qp(b, e),
            j.started && !Se && b.pos.distanceTo(n.pos) < 2.4)
          ) {
            ((b.found = !0), z.found.includes(b.idx) || z.found.push(b.idx));
            let w = Le.filter((v) => v.found).length - 1;
            (rt("เจอเพื่อนแล้ว!", b.pos, "big"),
              De(
                `🐾 ${pl[b.idx].name} เป็นเพื่อนกันแล้ว! แวะมาเล่นด้วยกันได้ทุกเมื่อ (${w}/5)`,
                3e3,
              ),
              (j.score += 100),
              w === 5 &&
                setTimeout(
                  () =>
                    De(
                      "🎉 เจอเพื่อนเชาเชาครบทั้ง 5 ตัวแล้ว! เดินเล่นกันต่อได้เลย",
                      4500,
                    ),
                  3200,
                ));
          }
          continue;
        }
        (E4(b, b.pos.distanceTo(n.pos) < 3 ? n.pos : null, 1.8, 8, e), Qp(b, e), Se && Se === Rn && $H(b.pos) && (b.rig.root.position.y = Rn.bedY + ccsBedLift(b))); // v87: เพื่อนขึ้นไปนอนบนเบาะ ไม่จมเตียง
      }
      for (let b of z4) {
        if (!b.alive) {
          ((b.respawn -= e), b.respawn <= 0 && ((b.alive = !0), (b.sp.visible = b.shadow.visible = !0), b.pos.copy(P0())));
          continue;
        }
        (b.sp.position.set(b.pos.x, 0.12 + Math.abs(Math.sin(i / 500 + b.pos.x)) * 0.12, b.pos.z),
          (b.sp.rotation.y = i / 1400 + b.pos.z),
          b.shadow.position.set(b.pos.x, 0.06, b.pos.z),
          j.started && b.pos.distanceTo(n.pos) < 1.2 && bk(b));
      }
      (j.tired > 0 && (j.tired -= e), gT?.render(z.tiles, i / 1e3), ccsSafe(Rk, e), ccsSafe(zk, e), j.started && ccsSafe(Tk, n));
      for (let b of gl) b.c.update(e);
      for (let b of El) {
        b.petT > 0 && (b.petT -= e);
        if(!Se&&b.def.key!=="a9"){
          ccsRoamDog(b,n,e);
          if (b.def.anim === "kitty") {
            // Keep the visible rig with the simulation, including LOD-skipped frames.
            const p = b.rig.root.position;
            if (Math.hypot(p.x-b.pos.x,p.z-b.pos.z) > .5) p.copy(b.pos);
          }
          continue;
        }
        let w = b.pos.distanceTo(n.pos) < 3;
        if ((po(b.pos) && b.wait > 0 && (b.wait = 0), b.wait > 0)) ((b.wait -= e), (b.spd = 0));
        else {
          Xt.copy(b.target).sub(b.pos).setY(0);
          let _ = Xt.length();
          if (_ < 0.3) {
            b.wait = 1.5 + Math.random() * 4;
            for (let S = 0; S < 10; S++) {
              let M = b.def.roam ?? 7,
                T = b.home.clone().add(new H((Math.random() - 0.5) * M * 2, 0, (Math.random() - 0.5) * M * 1.5));
              if (!po(T) && !o1(T, 0.6) && go(T.x, T.z) < 0.05) {
                b.target.copy(T);
                break;
              }
            }
          } else {
            Xt.divideScalar(_);
            let S = Xt.clone().multiplyScalar(Math.min(_, b.def.speed * e)),
              M = b.pos.clone().add(S);
            (o1(M, 0.5) ? b.target.copy(b.pos) : b.pos.copy(M), (b.spd = b.def.speed));
          }
        }
        b.rig.root.position.copy(b.pos);
        let v = b.spd > 0;
        typeof hT == "function" && hT(b.rig, e, v, !1, !1);   // v203: หมาในเมืองทำท่าทางได้ครบ (นั่ง นอน ดม หาว บิดขี้เกียจ ฯลฯ)
        Qi(
          b.rig,
          e,
          b.spd,
          v
            ? Math.atan2(b.target.x - b.pos.x, b.target.z - b.pos.z)
            : w
              ? Math.atan2(n.pos.x - b.pos.x, n.pos.z - b.pos.z)
              : null,
        );
      }
      (ccsSafe(ccsBathTick, e), onsFloat(ccsTreeClock.value), ccsSafe(ccsClinicTick, e), ccsSafe(ccsPatTick, e), ccsSafe(ccsHatTick, e), typeof ccsOutfitTick == "function" && ccsSafe(ccsOutfitTick), ccsSafe(ccsTRFieldInit), ccsSafe(ccsTRSignTick), ccsSafe(ccsWhaleTick, Math.min(0.1, e)), ccsSafe(manateeTick,Math.min(.1,e)), ccsSafe(ccsPorpoiseTick, Math.min(0.1, e)), ccsSafe(ccsBaitTick, Math.min(0.1, e)), ccsSafe(ccsFxTick, Math.min(0.05, e)), ccsSafe(ccsV126Tick, Math.min(0.1, e)), ccsSafe(ccsKitchenTick, e), ccsSafe(ccsV280Tick, Math.min(0.1, e)));
      if ((T4(e, n), Oo)) {
        let b = Oo.k.pos,
          CA = Math.max(-1.25, Math.min(1.25, j.yaw - (Oo.yaw0 ?? j.yaw)));
        // v97: หมุนกล้องดูตู้จากด้านข้างได้ (ลากจอ / จอยขวา / Q-E)
        (Lt.position.lerp(Xt.set(b.x - 0.05 + Math.sin(CA) * 2.35, 2.45, b.z + Math.cos(CA) * 2.35), Math.min(1, e * 5)),
          Lt.lookAt(b.x - 0.05, 1.55, b.z),
          r4(),
          a4(n));
      } else if (ho && !Se) {
        // v120: มุมกล้องตอนฝึก: อยู่หลังเฉียงข้างน้อง มองไปข้างหน้าตามทางวิ่ง
        let b0 = yM(ho.st.path, Math.max(0, ho.d) + 0.5, new H()).dir ?? n.dir ?? 0;
        ccsTRCamA === null && (ccsTRCamA = b0);
        let dA = Math.atan2(Math.sin(b0 - ccsTRCamA), Math.cos(b0 - ccsTRCamA));
        ccsTRCamA += dA * Math.min(1, e * 2.5);
        let b = ccsTRCamA,
          w = Math.sin(b),
          v = Math.cos(b);
        (Lt.position.lerp(Xt.set(n.pos.x - w * 4.6 + v * 1.8, 3.4 + j.jy * 0.5, n.pos.z - v * 4.6 - w * 1.8), Math.min(1, e * 4)), Lt.lookAt(n.pos.x - w * 0.4, -0.25 + j.jy * 0.5, n.pos.z - v * 0.4), r4(), a4(n));
      } else if (ccsPK && fo) {
        // v116: ดวลจุดโทษ ใช้มุมกล้องเดียวกันทั้งตอนยิงและตอนรับ (หลังจุดโทษ มองเข้าประตู)
        let b = ccsPKGeo();
        (Lt.position.lerp(Xt.set(b.spot.x - 6.2, 3.5, b.spot.z + 0.9), Math.min(1, e * 5)), Lt.lookAt(b.gx - 1.2, 0.7, b.spot.z), r4(), a4(n));
      } else {
        let b = uo ? (innerWidth >= 760 ? 3.9 : innerHeight > innerWidth ? 4.6 : 3.1) : Se ? Math.min(j.dist, 7.5) : j.dist,
          w = uo ? 0.12 : j.pitch,
          v = uo ? n.rig.yaw + 0.5 : j.yaw,
          _ = n.pos.x + Math.sin(v) * Math.cos(w) * b,
          S = n.pos.z + Math.cos(v) * Math.cos(w) * b,
          islandHeight = Se ? 0 : Math.max(0,ba(n.pos.x,n.pos.z) ?? 0),
          M = islandHeight + Math.max(0.75, 1 + Math.sin(w) * b),
          T = _,
          A = S,
          F = Math.max(0, Math.min(1, (0.32 - w) / 0.3));
        if (Se) {
          let C = Se.bounds;
          ((T = Math.max(C.x0, Math.min(C.x1, _))),
            (A = Math.max(C.z0 - 0.2, Math.min(C.z1 + 0.05, S))),
            (M = Math.min(M, 3.7)));
        }
        if ((ccsBath || Lt.position.lerp(Xt.set(T, uo ? (innerWidth >= 760 ? 1.3 : innerHeight > innerWidth ? 1.55 : 1.05) : M, A), Math.min(1, e * 6)), uo)) {   // v213: อาบน้ำ = กล้องนิ่งสนิท
          let C = innerWidth >= 760 ? 1.15 : innerHeight < 500 && innerWidth > innerHeight ? 0.75 : 0;   // v329: ตู้เสื้อผ้าจอกว้าง → น้องอยู่ซ้าย เมนูอยู่ขวา
          Lt.lookAt(n.pos.x + Math.cos(v) * C, (innerWidth < 760 && innerHeight > innerWidth ? -0.45 : innerWidth >= 760 ? 0.32 : 0.05) + j.jy, n.pos.z - Math.sin(v) * C);
        } else Lt.lookAt(n.pos.x - Math.sin(j.yaw) * F * 4, islandHeight + 1.1 + F * 0.25, n.pos.z - Math.cos(j.yaw) * F * 4);
        (ccsBath || MH(n, e), r4(), a4(n));
      }
      ccsCamPost(n, e);
      if(ccsLookout){
        // First-person view between the lens and the glazing in the lantern room.
        const dx=-Math.sin(j.yaw), dz=-Math.cos(j.yaw);
        if(ccsLookout.scope){
          Lt.position.set(44.85,2.98,Rt+88.6);
          Lt.lookAt(44.85+8*dx,2.98-8*Math.tan(j.pitch-.14),Rt+88.6+8*dz);
        }else{
        Lt.position.set(41+.72*dx,14.64,Rt+94+.72*dz);
        Lt.lookAt(41+8*dx,14.64-7.28*Math.tan(j.pitch-.08),Rt+94+8*dz);
        }
        n.rig.root.visible=false;

        r4();
      }
    }
    if ((Se && (qE -= e) < 0 && ccsSafe(UC), ccsSafe(PA, e), ccsSafe(ccsWarmShop), ccsSafe(ccsLighthouseTick, e), ccsSafe(ccsDogMood, e), ccsSafe(ccsHeldTick), ccsSafe(HH, e, Le[0]?.pos), ccsSafe(eC, Math.min(0.1, e)), ccsSafe(nP, Math.min(0.1, e)), ccsSafe(layoutFloats348, Math.min(0.1, e)), Le[0])) {
      let s = Math.min(0.1, e);
      (ccsSafe(lC, s, Le[0]), ccsSafe(pC, s, Le[0]), ccsSafe(Q4, s, Le[0]), ccsSafe(sT, s, Le[0]), ccsSafe(FC, s, Le[0]), ccsSafe(oC, s), j.started && ccsSafe(p0, !1));
    }
    (ccsSafe(nk, Math.min(0.1, e)), ccsSafe(ccsCine), cityDraw(), ccsSnapTick(Math.min(0.1, e)), ccsSnapAfterRender(), ccsSoftOn(3), ccsSafe(ccsFaceRT), ccsSoftOff(), ccsFirstFrameRendered(), requestAnimationFrame(U4));
  }
  // Cull complete rigs for this camera only. Restore before portraits and snapshots.
  const cityFrustum=new sr(),cityVP=new Oe(),cityBounds=new Sn(),cityHidden=[];
  let cityShadowAt=-Infinity;const cityLastP=new H();
  // v378: งานเบื้องหลังก้อนใหญ่ (เตรียมสนามแข่ง รวมชิ้นส่วนเมือง แผนที่หญ้า) ทำเฉพาะตอนน้องยืนนิ่งและกล้องไม่หัน เดิมทำระหว่างวิ่งด้วย = สะดุดเป็นพัก ๆ
  var ccsMove78=0,ccsYaw78=0;
  function ccsIdle78(ms){return performance.now()-ccsMove78>ms}
  function cityDraw(){ccsSoftOn(0);try{cityDraw0()}finally{ccsSoftOff()}}
  function cityDraw0(){
    if(ccsArcFrame())return;ccsSafe(ccsLostFix);
    {const d=Le[0]?.pos,y=j.yaw+j.pitch;if(d&&(Math.abs(d.x-cityLastP.x)+Math.abs(d.z-cityLastP.z)>.002||Math.abs(y-ccsYaw78)>.0015)||ccsRide)ccsMove78=performance.now();ccsYaw78=y}
    ccsSafe(folGroveTick);ccsSafe(grTick);ccsSafe(homeTick);ccsSafe(arPrepTick);
    if(ccsBzCover())return;   // v350: หน้าร้าน/ตู้เสื้อผ้าเต็มจอบังเมืองหมด → ไม่วาดเมืองซ้อนข้างใต้ การ์ดจอเหลือไปวาดโมเดลที่ดูอยู่
    const shadow=dn.shadowMap,auto=shadow.autoUpdate;
    if(!j.started||Se||ccsLookout||Lt.parent){
      cityShadowAt=-Infinity;
      ii.shadow.slice78=!pa&&j.started&&!window.__noslice;   // v378: ในบ้าน/ในร้านก็ใช้เงาสองชั้น
      try{return rE?S0.render():dn.render(K,Lt)}finally{ii.shadow.slice78=!1}
    }
    const now=performance.now();
    // v330: น้องขยับ → อัปเดตเงาทุกเฟรม (เดิมทุก 40 มิลลิวินาที เงาตามน้องไม่ทันตอนวิ่ง เลยกระตุก/กะพริบ) · ยืนนิ่งยังอัปเดตห่าง ๆ เหมือนเดิม
    const me=Le[0],mv=me&&(Math.abs(me.pos.x-cityLastP.x)+Math.abs(me.pos.z-cityLastP.z)+Math.abs(me.pos.y-cityLastP.y)>.002);
    me&&cityLastP.copy(me.pos);
    const sl78=!pa&&!window.__noslice,refresh=sl78||shadow.needsUpdate||!ii.shadow.map||mv||now-cityShadowAt>=40;   // v378: เงาสองชั้นถูกมาก อัปเดตได้ทุกเฟรม (เดิมยืนนิ่งอัปเดตเป็นจังหวะ เฟรมหนักสลับเบา = กระตุก)
    if(refresh)cityShadowAt=now;
    else shadow.autoUpdate=false;
    Lt.updateMatrixWorld();
    cityVP.multiplyMatrices(Lt.projectionMatrix,Lt.matrixWorldInverse);
    cityFrustum.setFromProjectionMatrix(cityVP);
    try{
      for(let list=0;list<2;list++){
        const people=list?wi:Nn;
        for(let k=0;k<people.length;k++){
          const root=people[k].rig.root;
          if(!root.visible||root.parent!==K)continue;
          const d=root.position.distanceToSquared(Lt.position);
          // The shadow camera spans 52m. Keep nearby casters on update frames.
          if(d<64||(refresh&&d<48*48))continue;
          cityBounds.center.copy(root.position);
          cityBounds.radius=4;
          if(!cityFrustum.intersectsSphere(cityBounds)){
            root.visible=false;
            cityHidden.push(root);
          }
        }
      }
      skpOn(shadow.autoUpdate||shadow.needsUpdate);   // v361: ข้ามกลุ่มที่อยู่นอกจอและนอกเงา
      ii.shadow.slice78=sl78;
      if(rE)S0.render();else dn.render(K,Lt);
    }finally{
      ii.shadow.slice78=!1;skpOff();shadow.autoUpdate=auto;
      for(let k=0;k<cityHidden.length;k++)cityHidden[k].visible=true;
      cityHidden.length=0;
    }
  }
  var rn = { list: [], t: 0, rebuild: 0, fade: new Map(), ray: new Ls(), lift: !1, ro: 0 },
    $A = 0.14;
  function A6(i) {
    let e = i.userData.occR;
    if (e) return e;
    let t = i;
    for (let n = i.parent; n && n !== K; n = n.parent) {
      let s = new mt().setFromObject(n).getSize(new H());
      if (Math.max(s.x, s.y, s.z) >= 8) break;
      t = n;
    }
    return ((i.userData.occR = t), t);
  }
  var V4 = new H();
  function XA(i) {
    let e = !1;
    return (
      i.traverse((t) => {
        let n = t;
        if (!n.isMesh || e) return;
        let s = n.userData.fadeOrig ?? n.material;
        for (let o of Array.isArray(s) ? s : [s]) (o.alphaTest > 0 || o.transparent) && (e = !0);
      }),
      e ? 0.06 : $A
    );
  }
  var YA = new Oe().makeScale(0, 0, 0);
  function ZA(i, e) {
    let t = i.userData.instRoots?.[e];
    if (!t) return null;
    if (t.userData.occProxy) return t.userData.occProxy;
    let n = new J();
    n.userData.noOcc = !0;
    let s = [];
    for (let { im: o, i: r } of t.userData.inst) {
      let a = new Oe();
      (o.getMatrixAt(r, a), s.push([o, r, a]));
      let c = new R(o.geometry, o.material);
      ((c.matrixAutoUpdate = !1),
        c.matrix.copy(a),
        (c.castShadow = o.castShadow),
        (c.receiveShadow = !0),
        (c.userData.occR = n),
        n.add(c),
        o.setMatrixAt(r, YA),
        (o.instanceMatrix.needsUpdate = !0));
    }
    return (
      (n.userData.restore = () => {
        for (let [o, r, a] of s) (o.setMatrixAt(r, a), (o.instanceMatrix.needsUpdate = !0));
        (K.remove(n), (t.userData.occProxy = void 0));
      }),
      K.add(n),
      n.updateMatrixWorld(!0),
      (t.userData.occProxy = n),
      n
    );
  }
  function KA(i) {
    if (i.userData.occBig2 === void 0) {
      let e = new mt().setFromObject(i).getSize(new H());
      i.userData.occBig2 = (Math.max(e.x, e.z) >= 8 && e.y < 0.6) || e.y >= 3.8;
    }
    return i.userData.occBig2;
  }
  function W4() {
    let i = new Set();
    for (let n of [...Le, ...wi, ...Nn, ...El, ...Pr, ...ml]) i.add(n.rig.root);
    for (let n of cl) i.add(n.o);
    for (let n of Td) i.add(n.g);
    for (let n of _d) {
      let s = n.mesh ?? n.o;
      s && i.add(s);
    }
    let e = [],
      t = (n) => {
        if (i.has(n) || n.userData.noOcc || n.parent?.userData.noOcc) return;
        let s = n;
        if (
          (s.isMesh && s.isInstancedMesh && s.userData.instRoots && e.push(s),
          s.isMesh && !s.isInstancedMesh && !s.isSkinnedMesh && s.geometry)
        ) {
          let o = s.geometry;
          o.boundingSphere || o.computeBoundingSphere();
          let r = s.getWorldScale(V4),
            a = (o.boundingSphere?.radius ?? 0) * Math.max(r.x, r.y, r.z),
            c = Array.isArray(s.material) ? s.material[0] : s.material;
          (a >= 30 && !s.userData.occBig && ((s.userData.occBig = !0), (s.renderOrder = Math.max(s.renderOrder, 3))),
            a > 0.25 && a < 30 && c && (!c.transparent || s.userData.fadeOrig) && c.visible !== !1 && e.push(s));
        }
        for (let o of n.children) t(o);
      };
    (t(K), (rn.list = e), (rn.skip = i), (rn.rb = W4));
  }
  var JA = [
      [0.35, 0],
      [0.95, 0],
      [0.6, 0.55],
      [0.6, -0.55],
    ],
    QA = new H();
  function eC(i) {
    let e = Le[0];
    if (!e) return;
    if (!0) return;   // v209: ยกเลิกระบบบังกล้องทั้งหมด — ไม่ทำวัตถุโปร่งแสง/ไม่มีเงาเอ็กซเรย์สีส้มตอนตัวละครอยู่หลังของ (วัตถุแสดงตามปกติ)
    if (
      (nC(e.rig.root),
      (rn.ro = (rn.ro ?? 0) - i) < 0 &&
        ((rn.ro = 0.5),
        e.rig.root.traverse((n) => {
          let s = n;
          s.isMesh && !s.userData.isXray && s.renderOrder < 2 && (s.renderOrder = 2);
        })),
      (rn.rebuild -= i) < 0 && ((rn.rebuild = 2.5), W4()),
      (rn.t -= i) < 0)
    ) {
      rn.t = 0.08;
      for (let o of rn.fade.values()) o.hit = !1;
      let n = Lt.position,
        s = QA.set(n.z - e.pos.z, 0, e.pos.x - n.x).normalize();
      for (let [o, r] of JA) {
        let a = V4.set(e.pos.x + s.x * r, Math.max(e.pos.y, e.rig.root.position.y) + o, e.pos.z + s.z * r), // v132: เล็งที่ตัวน้องจริง (ตอนอยู่บนสะพาน/โต๊ะฝึก ตัวลอยสูงกว่า pos.y → ของใต้เท้าเคยโปร่งใสทั้งชิ้น)
          c = n.distanceTo(a);
        (rn.ray.set(n, a.sub(n).normalize()), (rn.ray.far = c - 0.35), (rn.ray.near = 0.05));
        let l = [];
        for (let h of rn.fade.keys()) h.userData.restore && l.push(...h.children);
        // v80: ในร้านยิงเรย์เฉพาะผนัง/ชั้นวางที่บังได้จริง (เดิมยิงใส่สินค้าที่รวมเมชแล้ว ~1 ล้านเหลี่ยม ทุก 0.08 วิ = กระตุก)
        let h0 = rn.list;
        if (Se) {
          (rn.inL?.[0] !== Se || rn.inL[1] !== rn.list) &&
            (rn.inL = [
              Se,
              rn.list,
              rn.list.filter((d) => {
                let u = d;
                for (; u && u !== Se.group; ) u = u.parent;
                if (!u) return !1;
                let m = A6(d);
                return !!(m.userData.occOK || KA(m));
              }),
            ]);
          h0 = rn.inL[2];
        }
        for (let h of rn.ray.intersectObjects(l.length ? [...h0, ...l] : h0, !1)) {
          let f = !0;
          for (let m = h.object; m; m = m.parent)
            if (!m.visible) {
              f = !1;
              break;
            }
          if (!f) continue;
          let d = h.object;
          if (Se && !d.isInstancedMesh) {
            let m = A6(h.object);
            if (!m.userData.occOK && !KA(m)) continue;
          }
          let u = d.isInstancedMesh ? ZA(d, h.instanceId ?? 0) : A6(h.object);
          if (!u) continue;
          let p = rn.fade.get(u);
          p ? (p.hit = !0) : rn.fade.set(u, { a: 1, hit: !0, min: XA(u) });
        }
      }
    }
    let t = rn.fade.size > 0;
    t !== rn.lift &&
      ((rn.lift = t),
      e.rig.root.traverse((n) => {
        let s = n;
        if (!s.isMesh || s.userData.isXray || s.renderOrder !== 2) return;
        let o = s.material;
        ((o.transparent = t), (o.needsUpdate = !0));
      }));
    for (let [n, s] of rn.fade) {
      if (((s.a += ((s.hit ? s.min : 1) - s.a) * Math.min(1, i * 7)), !s.hit && s.a > 0.985)) {
        (ga(n, 1), rn.fade.delete(n), n.userData.restore?.());
        continue;
      }
      ga(n, s.a);
    }
  }
  var tC = new ae(16757575);
  function nC(i) {
    if (i.userData.xray) return;
    i.userData.xray = !0;
    let e = [];
    i.traverse((t) => {
      let n = t;
      n.isMesh && !n.userData.isXray && e.push(n);
    });
    for (let t of e) {
      let n = Array.isArray(t.material) ? t.material[0] : t.material;
      if (n.transparent || t.userData.ccsShell || t.userData.ccsNear) continue;   // v145: ชั้นขนฟูไม่ต้องมีเงาเอ็กซเรย์
      t.renderOrder = 2;
      let s = n.clone(),
        o = n.onBeforeCompile.bind(n),
        r = n.customProgramCacheKey();
      ((s.onBeforeCompile = (c, l) => {
        (o(c, l),
          (c.uniforms.uXCol = { value: tC }),
          (c.fragmentShader =
            `uniform vec3 uXCol;
` + (c.uniforms.uFlop && c.fragmentShader.includes("varying vec3 vPosM") ? "uniform float uFlop; varying float vGndH;\n" : "") + c.fragmentShader.replace(/}\s*$/, (c.fragmentShader.includes("varying vec3 vPosM") ? (c.uniforms.uFlop ? " if (vPosM.y < uHip * (0.3 + 0.75 * uFlop) || vGndH < 0.07) discard;" : " if (vPosM.y < uHip * 0.3) discard;") : "") + " gl_FragColor = vec4(uXCol, 0.55); }")));   // v145: อุ้งเท้าที่จมพื้นนิด ๆ ไม่ขึ้นเงาเอ็กซเรย์สีส้ม (ขอบส้มใต้เท้า)
      }),
        (s.customProgramCacheKey = () => r + "|xray"),
        (s.depthFunc = rc),
        (s.depthWrite = !1),
        (s.transparent = !1),
        (s.blending = Gu),
        (s.blendSrc = sc),
        (s.blendDst = oc),
        (s.blendEquation = yo));
      let a = new R(t.geometry, s);
      ((a.userData.isXray = !0),
        (a.userData.noOcc = !0),
        (a.renderOrder = 1),
        (a.castShadow = !1),
        (a.receiveShadow = !1),
        (a.frustumCulled = t.frustumCulled),
        t.add(a));
    }
  }
  var I0 = () => z.year * 1e3 + z.season * 100 + z.day,
    bi = z,
    cn = { on: !1, t: 0, drawn: !1, digs: [], digDay: -1, cv: null, cx: null },
    qh = new H();
  function xa(i = !cn.on) {
    (i &&
      (Se || j.sleeping) &&
      (De(
        "ออกไปข้างนอกก่อนค่อยดมกลิ่นนะ 👃",
        2e3,
      ),
      (i = !1)),
      (cn.on = i),
      document.body.classList.toggle("sniffing", i),
      it("sniffBtn").classList.toggle("on", i), noseKey(i),
      i &&
        (ke("pop"),
        q4(),
        Ai("sniff"),
        De(
          St && !St.done
            ? St.learned
              ? `👃 ตามควันที่มี ${St.icon} ลอยอยู่ ไปหาคนร้าย!`
              : `👃 ไปดมที่เกิดเหตุก่อน (${St.where}) จะได้รู้ว่ารอยไหนคือกลิ่น${St.item}`
            : SCT.on ? "👃 ตามควันสีกับรอยเท้าไปหา" + SCT.on.it[0] : "👃 โหมดดมกลิ่น: โลกเป็นขาวดำ เหลือแต่กลิ่นที่มีสี · ควันสีทอง = ของฝังอยู่ใต้ดิน ไปขุดดู!",
          3200,
        )));
  }
  function q4() {
    let i = I0();
    if (cn.digDay === i) return;
    ((cn.digDay = i), (cn.digs = []));
    let e = bi.dug?.day === i ? bi.dug.ids : [],
      t = (i * 7919) % 233280,
      n = () => (t = (t * 9301 + 49297) % 233280) / 233280;
    for (let s = 0; cn.digs.length < 8 && s < 900; s++) {
      let o = new H(-70 + n() * 130, 0, -40 + n() * 105);
      po(o) ||
        ri(o, 0.9) ||
        go(o.x, o.z) > 0.01 ||
        cn.digs.some((r) => r.p.distanceTo(o) < 15) ||
        cn.digs.push({ p: o, got: e.includes(cn.digs.length) });
    }
  }
  function iC(i, e) {
    let t = cn.digs[i];
    if (!t || t.got || !Tr(Math.max(0, 3 - fs("dig")))) return;
    (Ai("dig"), (t.got = !0));
    let n = I0();
    (bi.dug?.day !== n && (bi.dug = { day: n, ids: [] }), bi.dug.ids.push(i), ke("dig"), ccsActPose("dig", 1.8));
    let s = t.p.clone().setY(1.2),
      o = Math.random();
    if (o < 0.45) {
      let r = 15 + Math.floor(Math.random() * 30);
      ((z.money += r),
        rt(`💰 +${r}`, s, "big"),
        De(
          `ขุดเจอเหรียญที่ใครทำหล่นไว้ ${r}💰!`,
          2400,
        ));
    } else
      o < 0.75
        ? ((j.bones += 1),
          rt("🦴 +1", s, "big"),
          De(
            "ขุดเจอกระดูกที่ฝังไว้! 🦴",
            2200,
          ))
        : o < 0.9 - 0.04 * fs("luck") && ccsBagRoom("inv", "egg")
          ? ((z.inv.egg = (z.inv.egg ?? 0) + 1),
            rt("🥚 +1", s, "big"),
            De(
              "เจอไข่ไก่ที่แม่ไก่แอบไปออกไว้ 🥚",
              2400,
            ))
          : ((z.money += 80),
            Ai("treasure"),
            rt("💎 +80💰", s, "big"),
            De(
              "ว้าว! ขุดเจอสมบัติเก่า 💎 ขายได้ 80💰",
              2800,
            ));
    if (fs("dig") >= 2 && Math.random() < 0.5) {
      let r = 10 + Math.floor(Math.random() * 15);
      ((z.money += r),
        setTimeout(() => rt(`⛏ ของแถม +${r}💰`, s.clone().setY(1.8)), 600));
    }
    (Rs(5, e), _t(z));
  }
  var wE = () => 4 + Math.min(4, fs("nose")),
    sC = () => [fn, ni, zn.find((i) => i.def.id === "grocery")?.door].filter(Boolean);
  var St = null,
    C6 = 3,
    rC = ["rgba(255,90,140,1)", "rgba(90,200,255,1)", "rgba(170,120,255,1)"],
    k6 = [
      "ไม่ใช่ฉันนะ! 😤",
      "เปล่านะ ฉันไม่ได้เอาไป!",
      "ดมผิดคนแล้วจ้า 😅",
      "โฮ่งใส่ทำไมเนี่ย 😳",
    ];
  function aC() {
    let i = [
        {
          item: "ไก่ย่าง",
          icon: "🍗",
          victim: "ป้าอู๊ด",
          where:
            "ร้านไก่ย่างป้าอู๊ด",
          scene: grillFront(),
        },
        {
          item: "ครัวซองต์",
          icon: "🥐",
          victim: "ลุงปั้ม",
          where:
            "ร้านขนมปังลุงปั้ม",
          scene: ni.clone().add(new H(Math.sin(In) * 1.6, 0, Math.cos(In) * 1.6)),
        },
      ],
      e = zn.find((t) => t.def.id === "grocery");
    return (
      e &&
        i.push({
          item: "ข้าวปั้น",
          icon: "🍙",
          victim:
            "เจ้าของถูกจังมาร์ท",
          where:
            "หน้าร้านถูกจังมาร์ท",
          scene: e.door.clone(),
        }),
      i
    );
  }
  function cC(i, e) {
    let t = [],
      n = Math.max(1, Math.ceil(i.distanceTo(e) / 1.2));
    for (let s = 0; s <= n; s++)
      t.push(
        i
          .clone()
          .lerp(e, s / n)
          .setY(0),
      );
    return t;
  }
  function j4() {
    let i = aC(),
      e = i[Math.floor(Math.random() * i.length)],
      t = Nn.filter(
        (n) =>
          n.name &&
          !n.shop &&
          !n.leave &&
          n.fadeOut === void 0 &&
          !((n.sitT ?? 0) > 0) &&
          n.pos.distanceTo(e.scene) < 70,
      )
        .sort(() => Math.random() - 0.5)
        .slice(0, 3);
    return t.length < 3
      ? !1
      : ((St = {
          ...e,
          sus: t.map((n, s) => ((n.sus = !0), { n, col: rC[s], trail: cC(e.scene, n.pos) })),
          culprit: Math.floor(Math.random() * 3),
          learned: !1,
          strikes: 0,
          done: !1,
          t: 0,
        }),
        (bi.caseDay = I0()),
        ke("nope"),
        d1(),
        De(
          `🕵️ คดีใหม่! ${St.item}${St.icon}ของ${St.victim}หายไป \xB7 ไปดมที่${St.where}แล้วกด 👃 ตามกลิ่น`,
          4200,
        ),
        !0);
  }
  var vE = () => 2 + (fs("det") >= 2 ? 1 : 0);
  function RE() {
    if (St) {
      for (let i of St.sus) i.n.sus = !1;
      ((St.done = !0), d1());
    }
  }
  function d1() {
    let i = document.getElementById("caseChip");
    if (!i) return;
    let e = !!St && !St.done;
    (i.classList.toggle("on", e),
      !(!e || !St) &&
        (i.innerHTML = St.learned
          ? `🕵️ ตามกลิ่น ${St.icon} หาคนร้าย <b>(${vE() - St.strikes} ครั้ง)</b>`
          : `🕵️ ${St.item}${St.icon}หาย \xB7 ไปดมที่${St.where}`));
  }
  function lC(i, e) {
    if (
      j.started &&
      ((C6 -= i) < 0 &&
        ((C6 = 3),
        (!St || St.done) && bi.caseDay !== I0() && !Se && !j.sleeping && j.time > 0.3 && j.time < 0.72 && j4()),
      !(!St || St.done))
    )
      for (let t of St.sus) {
        let n = t.trail;
        n[n.length - 1].distanceTo(t.n.pos) > 1.2 &&
          (n.push(t.n.pos.clone().setY(0)), n.length > 160 && n.splice(1, 1));
      }
  }
  function $4(i) {
    if (!St || St.done) return !1;
    let e = St;
    if (!e.learned && i.distanceTo(e.scene) < 2.3)
      return (
        nt(
          `👃 ดมที่เกิดเหตุ (${e.icon})`,
          () => {
            ((e.learned = !0),
              ke("pop"),
              rt(
                `👃 จำกลิ่น${e.icon}ได้แล้ว!`,
                e.scene.clone().setY(1.6),
                "big",
              ),
              cn.on || xa(!0),
              De(
                `จำกลิ่น${e.item}ได้แล้ว! มีรอยกลิ่น 3 สาย สายที่มี ${e.icon} วิบวับคือคนร้าย ตามไปแล้วเห่าจับเลย`,
                4200,
              ),
              d1());
          },
        ),
        !0
      );
    let t = null,
      n = 2.1;
    for (let o of e.sus) {
      let r = o.n.pos.distanceTo(i);
      r < n && ((n = r), (t = o));
    }
    if (!t) return !1;
    let s = t;
    return e.learned
      ? (nt(`🐾 เห่าจับ ${s.n.name}!`, () => {
          if ((Uc(), (s.n.wait = Math.max(s.n.wait, 3)), s.n.vel?.multiplyScalar(0), e.sus.indexOf(s) === e.culprit)) {
            (Ln(
              s.n.pos,
              `ขอโทษจ้า… หิวเลยแอบหยิบ${e.item}ไป คืนให้นะ ${e.icon}`,
            ),
              ke("coin"));
            let o = 60 + 15 * fs("det");
            ((z.money += o),
              Rs(30, Le[0]),
              (j.score += 10),
              (bi.casesSolved = (bi.casesSolved ?? 0) + 1),
              Ai("case"),
              rt(
                `🎉 ไขคดีสำเร็จ! +${o}💰`,
                s.n.pos.clone().setY(2.4),
                "big",
              ),
              De(
                `🕵️ เก่งมาก! จับได้ว่า${s.n.name}เอา${e.item}ของ${e.victim}ไป \xB7 ไขคดีแล้ว ${bi.casesSolved} คดี`,
                4e3,
              ),
              RE(),
              _t(z));
          } else
            (e.strikes++,
              Ln(s.n.pos, k6[Math.floor(Math.random() * k6.length)]),
              ke("nope"),
              e.strikes >= vE()
                ? (De(
                    `😿 จับผิดคน 2 ครั้ง คนร้ายหนีไปแล้ว… คนร้ายคือ${e.sus[e.culprit].n.name} พรุ่งนี้มีคดีใหม่นะ`,
                    4200,
                  ),
                  RE())
                : (De(
                    `ไม่ใช่คนนี้! ลองดูรอยกลิ่นดี ๆ อีกที เหลือโอกาสอีก ${vE() - e.strikes} ครั้ง`,
                    2800,
                  ),
                  d1()));
        }),
        !0)
      : (nt(`🕵️ ${s.n.name}?`, () =>
          De(
            `ไปดมที่${e.where}ก่อน จะได้รู้ว่าต้องตามกลิ่นอะไร 👃`,
            2600,
          ),
        ),
        !0);
  }
