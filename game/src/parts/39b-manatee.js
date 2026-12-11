  let manatee, manateeLoading=false, manateeRetry=0;
  const manateeDock = new H(-2.7,0,Rt+17);
  function manateeGrass(){
    const geometry=new qe(),vertices=[],indices=[],colors=[];
    for(let leaf=0;leaf<13;leaf++){
      const angle=leaf*2.39996, length=.40+.55*Math.sin(leaf*2.7)**2;
      for(let j=0;j<=7;j++){
        const t=j/7, twist=angle+.56*t, r=.04+(.13+.19*Math.cos(angle)**2)*t*t;
        const width=.045*(.65+.35*Math.sin(Math.PI*t))*(1-t**5);
        for(const side of [-1,1]){
          vertices.push(r*Math.cos(angle)+side*width*Math.sin(twist),length*t,r*Math.sin(angle)-side*width*Math.cos(twist));
          colors.push(.045+.14*t,.14+.29*t+.045*Math.sin(angle),.043+.065*t);
        }
        const k=leaf*16+j*2;
        if(j<7)indices.push(k,k+1,k+2,k+1,k+3,k+2);
      }
    }
    geometry.setAttribute("position",new Fe(vertices,3));geometry.setAttribute("color",new Fe(colors,3));
    geometry.setIndex(indices);geometry.computeVertexNormals();
    const material=new bt({vertexColors:true,side:Ke});
    material.onBeforeCompile=shader=>{
      shader.uniforms.grassTime=manateeGrassTime;
      shader.vertexShader=shader.vertexShader.replace("#include <common>","#include <common>\nuniform float grassTime;")
        .replace("#include <begin_vertex>",`#include <begin_vertex>
          vec2 patch = modelMatrix[3].xz;
          #ifdef USE_INSTANCING
            patch += instanceMatrix[3].xz;
          #endif
          float bend=position.y*position.y;
          transformed.x += bend*(.15+.20*sin(grassTime*1.3+patch.x*.67+patch.y*.35+position.y));
          transformed.z += bend*.14*sin(grassTime*.93+patch.y*.51+position.x*2.);
        `);
    };
    return new R(geometry,material);
  }
  const manateeGrassTime={value:0};
  function manateeJoints(root){
    // Convert swim axes to each weighted bone's local rest frame.
    root.updateMatrixWorld(true);
    const joints=[];
    root.traverse(bone=>{
      if(!bone.isBone)return;
      const spec={
        Bone001:[0,.065,.0],Bone002:[0,.10,.35],Bone003:[0,.15,.7],Bone004:[0,.19,1.05],
        Bone010:[1,.27,0],Bone012:[-1,.27,.45],Bone007:[0,.11,0]
      }[bone.name.replace(/[^A-Za-z0-9]/g,"")];
      if(!spec)return;
      const inverse=bone.getWorldQuaternion(bone.quaternion.clone()).invert();
      const axis=new H(spec[0]===0?1:0,0,spec[0]).applyQuaternion(inverse).normalize();
      joints.push({bone,axis,spec,base:bone.quaternion.clone(),head:bone.name.replace(/\W/g,"")==="Bone007"});
    });
    return joints;
  }

  function manateeLoad(){
    if(manatee||manateeLoading||performance.now()<manateeRetry)return;
    manateeLoading=true;
    Po(ccsCoastalAssets+"manatee.glb").then(({scene,animations})=>{
      const {root,mixer}=_3({scene,clip:animations[0]},new Oe().makeRotationY(-Math.PI/2),2.6,.88);
      root.position.set(-10,Ph-.9,Rt+17);
      const forage=[];
      const grass=manateeGrass(), meadow=new di(grass.geometry,grass.material,52), transform=new J();
      for(let i=0;i<52;i++){
        const x=-6-Math.random()*10, zz=Rt+12+Math.random()*10;
        forage.push(new H(x,Lc(zz),zz));transform.position.set(x,Lc(zz)-.02,zz);transform.rotation.y=Math.random()*6.28;
        transform.scale.setScalar(.68+Math.random()*.75);transform.updateMatrix();meadow.setMatrixAt(i,transform.matrix);
      }
      meadow.computeBoundingSphere();
      const ball=new R(new we(.20,16,10),Ae(0xf8ae49,.38));
      grass.visible=ball.visible=false; K.add(root,grass,meadow,ball);
      manatee={root,mixer,joints:manateeJoints(root),stroke:0,forage,roll:0,grass,ball,mode:"roam",goal:new H(-13,0,Rt+15),time:0,phase:0,yaw:0,approached:false};
    }).catch(err=>{console.warn("Manatee",err);manateeRetry=performance.now()+15000;}).finally(()=>manateeLoading=false);
  }
  function manateeAtPier(p){
    return p&&!Se&&!ho&&Math.abs(p.x)<2.15&&Math.abs(p.z-manateeDock.z)<1.7;
  }
  function manateeCall(){
    const m=manatee;m.mode="come";m.goal.copy(manateeDock);m.time=0;qs();De("ข้าวต้มเรียกน้อง Manatee กำลังว่ายมาหา 🌊",2200);
  }
  function manateeAction(action){
    const m=manatee;
    if(!m||m.mode!=="wait")return;
    if(action==="feed"){
      if(!(z.seagrass>0))return;
      z.seagrass--;_t(z);m.grass.visible=true;m.grass.scale.setScalar(.75);
      m.grass.position.copy(manateeDock);m.grass.position.x-=1.25;
      m.mode="feed";m.time=0;
    }else{
      m.ball.visible=true;m.ball.position.copy(manateeDock);
      m.ballSide=action==="left"?-1:1;m.time=0;m.mode="throw";
    }
    qs();
  }
  function manateeMenu(){
    const m=manatee;
    if(!m){manateeLoad();De("กำลังรอน้อง Manatee ที่สะพาน",1600);return;}
    if(["roam","graze","breathe","roll"].includes(m.mode)){manateeCall();return;}
    if(m.mode!=="wait"){De(m.mode==="come"?"น้องกำลังว่ายมาหา":"รอน้องสักครู่",1400);return;}
    Gi("Manatee ข้างสะพาน",`<p>หญ้าทะเลสด ${z.seagrass??0} กำ · ความคุ้นเคย ${z.manateeBond??0}</p><button class="buy wide" data-man="feed" ${z.seagrass>0?"":"disabled"}>🌿 ให้หญ้าทะเล 1 กำ</button><p class="note">หญ้าทะเลซื้อได้ที่ร้านลุงทะเล</p><button class="buy" data-man="left">⚽ ส่งบอลไปซ้าย</button> <button class="buy" data-man="right">ส่งบอลไปขวา ⚽</button>`);
    document.querySelectorAll("[data-man]").forEach(b=>b.onclick=()=>manateeAction(b.dataset.man));
  }
  function manateeTick(dt){
    const player=Le[0]?.pos,near=player&&!Se&&player.z>Rt-32;
    if(near)manateeLoad();
    const m=manatee;if(!m)return;
    m.root.visible=!!near;
    if(!near){m.mode="roam";m.grass.visible=m.ball.visible=false;m.approached=false;return;}
    const p=m.root.position;
    m.time+=dt;m.phase+=dt;manateeGrassTime.value=m.phase;
    if(!manateeAtPier(player))m.approached=false;
    if(m.mode==="roam"&&manateeAtPier(player)&&z.manateeBond>=3&&!m.approached){m.mode="come";m.goal.copy(manateeDock);m.approached=true;}
    const water=(v)=>ccsSeaH(v.x,v.z);
    if(m.mode==="throw"){
      const t=Math.min(1,m.time/.85);
      m.ball.position.set(manateeDock.x-3*t,water(m.ball.position)+.16+1.2*Math.sin(t*Math.PI),manateeDock.z+m.ballSide*2*t);
      if(t===1){m.mode="fetch";m.time=0;}
    }
    if(m.mode==="fetch"||m.mode==="feed"){
      const item=m.mode==="feed"?m.grass:m.ball;
      item.position.y=water(item.position)+.06;item.position.z+=Math.sin(m.phase*.83)*dt*.10;
      m.goal.copy(item.position);
    }
    if(m.mode==="eat"){
      m.grass.scale.setScalar(.75*Math.max(0,1-m.time/2.4));m.grass.position.y=water(m.grass.position);
      if(m.time>=2.4){m.grass.visible=false;z.manateeBond=(z.manateeBond??0)+1;_t(z);m.mode="come";m.goal.copy(manateeDock);De("น้องกินหญ้าหมดแล้ว 🌿 ความคุ้นเคย +1",2000);}
    }
    const dx=m.goal.x-p.x,dz=m.goal.z-p.z,dist=Math.hypot(dx,dz);
    const resting=["wait","graze","eat","throw","breathe","roll"].includes(m.mode);
    const pulse=.5+.5*Math.cos(m.stroke);
    const cruising=m.mode==="roam";
    const bearing=Math.atan2(dx,dz),delta=Math.atan2(Math.sin(bearing-m.yaw),Math.cos(bearing-m.yaw));
    if(!resting){
      m.yaw+=Math.max(-dt*1.05,Math.min(dt*1.05,delta));
      const speed=(cruising?.56+.67*pulse:1.24+.36*pulse)*Math.max(0,Math.cos(delta))*Math.min(1,dist*.65);
      p.x+=Math.sin(m.yaw)*speed*dt;p.z+=Math.cos(m.yaw)*speed*dt;
    }
    const mouthReach=.99;
    if(!resting&&dist<mouthReach+.18&&Math.abs(delta)<.65){
      if(m.mode==="feed"){m.mode="eat";m.time=0;}
      else if(m.mode==="fetch"){m.mode="return";m.goal.copy(manateeDock);}
      else if(m.mode==="roam"){m.mode="graze";m.time=0;}
      else{m.ball.visible=false;m.mode="wait";m.time=0;m.approached=true;}
    }
    if(m.mode==="return"){
      m.ball.position.set(p.x+mouthReach*Math.sin(m.yaw),0,p.z+mouthReach*Math.cos(m.yaw));m.ball.position.y=water(m.ball.position)+.16;
    }
    if((m.mode==="wait"&&(!manateeAtPier(player)||m.time>65))||(m.mode==="graze"&&m.time>3)){
      m.mode="roam";m.goal.copy(m.forage[Math.floor(Math.random()*m.forage.length)]);
      if(Math.random()<.55){m.mode=Math.random()<.7?"breathe":"roll";m.time=0;}
    }
    if((m.mode==="breathe"||m.mode==="roll")&&m.time>5.2){m.mode="roam";m.time=0;}
    const depth=m.mode==="graze"?water(p)-Lc(p.z)-.48:m.mode==="breathe"?.09:m.mode==="roll"?.80:m.mode==="roam"?.68+.47*Math.sin(m.phase*.29):.25;
    const targetY=Math.max(Lc(p.z)+.44,water(p)-depth);
    p.y+=(targetY-p.y)*Math.min(1,dt*2.8);
    const pitch=m.mode==="breathe"?-.58*Math.sin(Math.PI*m.time/5.2):m.mode==="graze"?.40+.08*Math.sin(m.phase*2.4):m.mode==="eat"?.08*Math.sin(m.time*6):-.07*Math.cos(m.phase*.29);
    const rollTarget=m.mode==="roll"?2.65*Math.sin(Math.PI*m.time/5.2)**2:
      (resting?.11*Math.sin(m.phase*.7):-.28*Math.sin(delta));
    m.roll+=(rollTarget-m.roll)*Math.min(1,dt*3);
    m.root.rotation.set(m.root.rotation.x+(pitch-m.root.rotation.x)*Math.min(1,dt*3),m.yaw,m.roll,"YXZ");
    for(const joint of m.joints)joint.bone.quaternion.copy(joint.base);
    m.mixer?.update(dt*(resting?.66:1.12));
    m.stroke+=dt*(resting?1.65:3.2);
    for(const joint of m.joints){
      const {bone,axis,spec,head,base}=joint;
      base.copy(bone.quaternion);
      const grazing=m.mode==="graze"||m.mode==="eat";
      const angle=head?(grazing?.14*Math.sin(m.phase*4.8):.04*Math.sin(m.stroke)):
        spec[1]*Math.sin(m.stroke-spec[2])*(resting?.50:1)+
        (spec[0]!==0?.18*Math.sin(delta)*spec[0]:0);
      bone.rotateOnAxis(axis,angle);
    }
  }
