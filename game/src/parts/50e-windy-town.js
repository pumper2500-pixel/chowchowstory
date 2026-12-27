  const CCS_CAT_PACK="cat-delivery";
  function ccsCatCarryModel(){
    const item=ccsBoardwalkModels.get("cat-food");
    if(item)return ccsFitBoardwalkArt(item,.38);
    const pack=new J();
    ccsRoundedMesh(pack,.21,.3,.105,.038,Ae(0xbd7645,.78),0,.15,0);
    ccsDesignSign(pack,"🐱",.16,.14,0,.16,.057,0x8a4e30,0xffe3a3);
    return pack;
  }
  function ccsStartCatCarry(){
    if(!z.catFood||ccsHold||ccsJobHas())return false;
    ccsHoldStart(CCS_CAT_PACK,"อาหารแมว 🐱",false);
    return ccsHold?.k===CCS_CAT_PACK;
  }
  function ccsTownCat(pet){
    return pet.cat ??= {n:pet.def.name,p:pet.pos,rig:pet.rig,pet};
  }
  function ccsNearbyFeedCat(pos){
    if(Se)return null;
    const isNearby=cat=>cat.st!=="flee"&&(z.catAffection?.[cat.n]??0)<100&&cat.p.distanceTo(pos)<1.8;
    const cat=ccsAnim?.cats.find(isNearby);
    if(cat)return cat;
    const pet=El.find(p=>p.def.kind.startsWith("แมว")&&p.pos.distanceToSquared(pos)<1.8**2&&isNearby(ccsTownCat(p)));
    return pet?ccsTownCat(pet):null;
  }
  function ccsDeliverCatFood(cat){
    if(ccsHold?.k!==CCS_CAT_PACK||!z.catFood||cat.p.distanceTo(Le[0].pos)>1.9)return;
    const affection=z.catAffection??={}, before=affection[cat.n]??0;
    if(before>=100)return;
    const prop=ccsCatCarryModel();
    prop.position.copy(cat.p).setY(b4(cat.p.x,cat.p.z)+.033);K.add(prop);
    setTimeout(()=>K.remove(prop),2800);
    ccsHoldEnd();
    z.catFood--;affection[cat.n]=Math.min(100,before+12);
    cat.greet=3;cat.st="idle";cat.spd=0;cat.t=3.5;
    if(cat.pet)cat.pet.wait=3.5;
    if(cat.rig)Io(cat.rig,"eatfloor");
    ccsActPose("bow",1.5);ke("heart");qs();ccsBondAdd(3,"animal");
    rt("🐱 ความรัก +"+(affection[cat.n]-before),cat.p.clone().setY(1.1),"cool");_t(z);
  }
  // v358: ที่ดินของสถานที่ใหม่ — ไม่ปลูกต้นไม้ พุ่มไม้ หรือวางก้อนหินทับ (ฟาร์มแกะ · มินิกอล์ฟ)
  function ccsNewLand(x,z){return (x>-36.6&&x<-.2&&z>12&&z<38)||(x>-.5&&x<33.6&&z>12&&z<54.5)||(x>84&&x<121&&z>-53&&z<-11)||(x>82.5&&x<125.5&&z>12.5&&z<56)||(x>-6&&x<27.2&&z>-47.8&&z<-27.6)||(x>-86.8&&x<-59&&z>11&&z<55)||twLand(x,z);}   // v375: ผังเมืองใหม่ฝั่งเหนือ
  function ccsCoasterLand(x,z){
    // v356: ทางเข้าเครื่องเล่นทั้งสาม (THE FALL · SKY HOWL · ชิงช้าสวรรค์) — ไม่ปลูกต้นไม้ดอกไม้ทับพื้น
    if((z>Mt-.08&&z<22.6&&Math.abs(x-66.55)<3.3)||(z>Mt-.08&&z<23.5&&Math.abs(x-75.5)<3.9)||(z>47&&z<62.6&&Math.abs(x-40)<3.8)||Math.hypot(x-44.75,z-59.3)<2.1)return true;
    if(ccsNewLand(x,z))return true;
    return (z>Mt-.08&&z<23&&Math.abs(x-64.9)<2.95) ||
      (Math.abs(x-60)<6.2&&z>14&&z<64);
  }
  const ccsTreeMats=new WeakMap(), ccsTreeClock={value:0}, ccsTreeGust={value:1};
  function ccsTreeFinish(source,palm){
    if(!source)return source;
    let cache=ccsTreeMats.get(source);
    if(!cache)ccsTreeMats.set(source,cache={});
    const kind=palm?"palm":"tree";
    if(cache[kind])return cache[kind];
    const material=source.clone(), original=source.onBeforeCompile;
    if(material.roughness!==undefined)material.roughness=Math.min(.95,Math.max(.65,material.roughness));
    material.onBeforeCompile=(shader,renderer)=>{
      original?.call(source,shader,renderer);
      shader.uniforms.treeClock=ccsTreeClock;
      shader.uniforms.treeWindHeading=h0.windHeading;
      shader.uniforms.treeGust=ccsTreeGust;
      shader.vertexShader="varying vec3 treeLocal; uniform vec3 treeWindHeading; uniform float treeClock, treeGust; attribute float leafMask;\n"+shader.vertexShader.replace(
        "#include <begin_vertex>",`#include <begin_vertex>
          treeLocal=position;
          mat4 trunkFrame=modelMatrix;
          #ifdef USE_INSTANCING
          trunkFrame=modelMatrix*instanceMatrix;
          #endif
          vec3 treeWorld=(trunkFrame*vec4(position,1.)).xyz;
          // Wind pushes the leaves in the same world direction regardless of tree orientation.
          vec3 wind=treeWindHeading;
          vec3 localWind=vec3(dot(wind,normalize(trunkFrame[0].xyz)),
            dot(wind,normalize(trunkFrame[1].xyz)),dot(wind,normalize(trunkFrame[2].xyz)));
          float front=dot(treeWorld,wind);
          float gust=.53+.33*sin(treeClock*.92-front*.20)+.12*sin(treeClock*1.57-front*.34);
          float flutter=.12*sin(treeClock*3.45+dot(position,vec3(5.9,3.4,6.1)));
          float flex=leafMask*treeGust*(gust+flutter)*${palm?".146":".089"};
          transformed+=localWind*flex/max(.001,length(trunkFrame[0].xyz));
          transformed.y-=abs(flex)*.24/max(.001,length(trunkFrame[1].xyz));`);
      shader.fragmentShader="varying vec3 treeLocal;\n"+shader.fragmentShader.replace(
        "#include <color_fragment>",`#include <color_fragment>
          float leafLight=sin(dot(treeLocal,vec3(3.4,8.2,4.7)));
          float fineGrain=sin(dot(treeLocal,vec3(46.2,4.5,35.6)));
          diffuseColor.rgb*=.97+leafLight*.104+fineGrain*.028;`);
    };
    material.customProgramCacheKey=()=>"tree-detail-"+kind;
    return cache[kind]=material;
  }
  const ccsCrowns=[];
  let leafFall;
  function ccsTreeWind(time){
    ccsTreeClock.value=time;
    const force=Math.max(.2,Math.min(2.6,ccsWindSea+.36*h0.storm.value));
    ccsTreeGust.value=.32+force;
    if(!leafFall){
      const mesh=new di(folFallGeo(),new bt({color:0xffffff,side:Ke}),64);
      mesh.count=0;mesh.frustumCulled=false;K.add(mesh);
      leafFall={mesh,near:[],active:[],cursor:new J(),scan:0,next:0,last:time};
    }
    const state=leafFall,{mesh,active,near,cursor}=state;
    const dt=Math.min(.08,Math.max(0,time-state.last));state.last=time;
    mesh.visible=!Se;
    if(Se||!Le[0])return;
    if(time>=state.scan){
      state.scan=time+.6;near.length=0;
      for(const tree of ccsCrowns){
        if(!tree.root.parent)continue;
        const at=tree.root.getWorldPosition(new H());
        if(at.distanceToSquared(Le[0].pos)<32*32)near.push({...tree,at});
      }
    }
    if(near.length&&time>state.next&&active.length<64){
      state.next=time+(.55+Math.random())/(.45+force*force*2);
      const {height,palm,at,autumn,leaf:LF}=near[Math.floor(Math.random()*near.length)];
      const angle=Math.random()*6.28,r=height*.14;
      const pos=at.clone().add(new H(Math.cos(angle)*r,height*(.57+.23*Math.random()+(palm?.12:0)),Math.sin(angle)*r));
      active.push({pos,angle,base:at.y,color:LF?new ae(LF[1]).lerp(new ae(LF[0]),Math.random()*.35):new ae(autumn?0xd28a36:palm?0x9eab47:0x809738)});
    }
    let count=0;
    for(let k=active.length-1;k>=0;k--){
      const leaf=active[k],p=leaf.pos;
      leaf.angle+=dt*(3+force);
      p.addScaledVector(h0.windHeading.value,dt*force*1.2);
      p.x+=dt*.43*Math.cos(leaf.angle);p.z+=dt*.51*Math.sin(leaf.angle);
      p.y-=dt*(.82+.16*force+.25*Math.cos(leaf.angle));
      if(p.y<=leaf.base){active.splice(k,1);continue}
      cursor.position.copy(p);cursor.rotation.set(leaf.angle,leaf.angle*.7,.63);
      cursor.scale.set(.19,.19,.19).multiplyScalar(Math.min(1,(p.y-leaf.base)*2));
      cursor.updateMatrix();mesh.setMatrixAt(count,cursor.matrix);mesh.setColorAt(count++,leaf.color);
    }
    mesh.count=count;
    if(count){mesh.instanceMatrix.needsUpdate=true;mesh.instanceColor.needsUpdate=true}
  }
  function ccsPickRoam(agent,pos,sameSide=false){
    let zones=[[-41,26],[19,22],[46,46],[-24,55],[-64,-29],[55,-50],[-50,-81],[67,24],[-20,-30],[25,57],[-89,45],[93,-30]];
    // v280: หมาในเมืองเดินเล่นฝั่งถนนเดียวกันเป็นหลัก ไม่ต้องข้ามทางม้าลายบ่อย ๆ
    if(sameSide&&Math.abs(pos.z)>vn)zones=zones.filter(([,zz])=>Math.sign(zz)===Math.sign(pos.z));
    const [x,z]=zones[Math.random()*zones.length|0];
    const goal=new H(x+(Math.random()-.5)*14,0,z+(Math.random()-.5)*12);
    const current=pos.clone();current.y=0;
    let route=ccsTownRoute(current,goal);
    if(!route?.length){
      const angle=Math.random()*6.283,length=4+Math.random()*12;
      const nearby=current.clone().add(new H(Math.sin(angle)*length,0,Math.cos(angle)*length));
      route=[ccsFree(nearby.x,nearby.z,.44,true)?nearby:current];
    }
    agent.roam231=route;agent.roamStall=0;agent.crossWait=false;agent.pos=pos;
  }
  function ccsRoamStep(agent,pos,speed,dt,radius,near=.5){
    const path=agent.roam231;
    if(!path?.length)return false;
    const goal=path[0], side=Math.sign(pos.z), inStreet=Math.abs(pos.z)<vn+.12;
    const across=side!==Math.sign(goal.z) || Math.abs(goal.z)<vn+.12;
    const onApproach=Math.abs(pos.z)<vn+1.25;
    const signalAllows=ccsCrossingOpen(speed);
    agent.crossWait=!inStreet&&across&&onApproach&&Math.abs(pos.x-b0)<.32&&!signalAllows;
    if(agent.crossWait)return false;
    const aim=!inStreet&&across&&onApproach&&Math.abs(pos.x-b0)>=.32
      ? new H(b0,0,side*(vn+.6)) : goal;
    const dx=aim.x-pos.x,dz=aim.z-pos.z,length=Math.hypot(dx,dz);
    if(length<Math.max(aim===goal?near:.12,speed*dt)){
      if(aim===goal)path.shift();
      return path.length>0;
    }
    const allowed=(x,z)=>Math.abs(z)>=vn+.12 || Math.abs(x-b0)<el/2-.25 &&
      (inStreet||signalAllows);
    if(ccsSteerMove(agent,dx/length,dz/length,speed,dt,radius,true,allowed)){
      agent.roamStall=0;return true;
    }
    agent.roamStall=(agent.roamStall??0)+dt;
    if(agent.roamStall>2.5)path.length=0;
    return false;
  }
  function ccsRoamDog(dog,player,dt){
    if(dog.crossWait)dog.wait=0;
    dog.roamTimer=(dog.roamTimer??(1+Math.random()*8))-dt;
    dog.wait=Math.max(0,(dog.wait??0)-dt);
    if(!dog.wait&&dog.roamTimer<=0&&!dog.roam231?.length){
      ccsPickRoam(dog,dog.pos,Math.random()<.8);dog.roamTimer=3;
    }
    // v280: รอไฟคนข้ามนานเกิน 10 วิ → เลิกข้าม เดินเล่นฝั่งเดิมแทน (ไม่ยืนค้างหน้าทางม้าลาย)
    dog.crossT=dog.crossWait?(dog.crossT??0)+dt:0;
    if(dog.crossT>10){
      dog.crossT=0;dog.crossWait=false;
      ccsPickRoam(dog,dog.pos,true);
      const nx=dog.pos.x+(dog.pos.x>=b0?1:-1)*(1.5+Math.random()*2),nz=dog.pos.z+Math.sign(dog.pos.z)*(1+Math.random()*1.5);
      if(ccsFree(nx,nz,.44,true))dog.roam231.unshift(new H(nx,0,nz));
    }
    const speed=Math.max(1.2,dog.def.speed??1.5)*(dog.roam231?.length>4?1.17:1);
    const prev=dog.spd,moving=!dog.wait&&ccsRoamStep(dog,dog.pos,speed,dt,.48);
    dog.spd=moving?speed:0;
    // v281: กันเดินติดเสา/ขอบ แล้วสั่นอยู่กับที่ — ถ้าเดินมา 1.5 วิ แต่ตัวแทบไม่ขยับ → เลิกทางนี้ หยุดพักแล้วเลือกที่ใหม่
    if(moving){
      dog.pgT=(dog.pgT??0)+dt;
      if(!dog.pgP)dog.pgP={x:dog.pos.x,z:dog.pos.z};
      if(dog.pgT>=1.5){
        const net=Math.hypot(dog.pos.x-dog.pgP.x,dog.pos.z-dog.pgP.z);
        if(net<speed*dog.pgT*.3){
          dog.roam231&&(dog.roam231.length=0);dog.stSide=void 0;dog.roamStall=0;
          dog.wait=1+Math.random()*2;dog.roamTimer=0;dog.spd=0;dog.unstuck=(dog.unstuck??0)+1;
        }
        dog.pgT=0;dog.pgP={x:dog.pos.x,z:dog.pos.z};
      }
    }else{dog.pgT=0;dog.pgP=null;}
    const walking=dog.spd>0;
    if(prev>0&&!moving&&!dog.roam231?.length)dog.wait=Math.max(dog.wait??0,2+Math.random()*7);
    dog.rig.root.position.copy(dog.pos).setY(b4(dog.pos.x,dog.pos.z));
    const close=player.pos.distanceToSquared(dog.pos)<8;
    const yaw=walking?dog.stA:close?Math.atan2(player.pos.x-dog.pos.x,player.pos.z-dog.pos.z):dog.rig.yaw;
    hT(dog.rig,dt,walking,false,false);Qi(dog.rig,dt,dog.spd,yaw);
  }
  const dining=Array.from({length:3},(_,i)=>({trip:null,wait:1+i*4}));
  // Give early visitors a short walk from the boardwalk before town traffic arrives.
  function firstMarketGuests(){
    const seats=ua.filter(s=>s.market&&!s.who);
    if(!seats.length||wi.length<4)return;
    const seat=seats[Math.floor(Math.random()*seats.length)],guest=wi[1];
    if(ccsEligibleVisitor(guest)){
      guest.seat=ua.indexOf(seat);seat.who=guest;guest.sitT=22+Math.random()*24;
      guest.pos.copy(seat.p);guest.rig.root.position.copy(guest.pos);
      Qg(guest.rig,true,seat.yaw,.395);
    }
    const shopper=wi[3];
    if(ccsEligibleVisitor(shopper)){
      shopper.pos.set(-14,0,61.8);shopper.target.copy(shopper.pos);
      shopper.rig.root.position.copy(shopper.pos);
    }
  }
  function ccsTownFoodLife(dt){
    if(!j.started||Se)return;
    for(const slot of dining)try{ccsDiningTick(slot,dt)}catch(e){   // v380: คนซื้อของคนเดียวพลาด → ยกเลิกเฉพาะคนนั้น ไม่ใช่ทั้งเมืองหยุด
      ccsSafe(()=>{throw e});const t=slot.trip;slot.trip=null;slot.wait=20;
      if(t){t.food?.removeFromParent();t.bench.who=null;t.npc.foodTrip=false;ccsSafe(()=>Qg(t.npc.rig,false));t.npc.path=[];t.npc.target.copy(t.npc.pos)}
    }

  }
  function ccsDiningTick(slot,dt){
    if(!slot.trip){
      slot.wait-=dt;
      if(slot.wait>0)return;
      slot.wait=7;
      const spots=[
        {at:grillFront(),open:grillHours,key:"dk:drum",name:"ซื้อไก่ย่าง"},
        {at:ni.clone().addScaledVector(new H(Math.sin(In),0,Math.cos(In)),1.5),open:breadHours,key:"dk:bread",name:"ซื้อขนมปัง"},
        ...harbor.stalls.filter((s,i)=>i!==2&&i!==1).map((s,i)=>({at:new H(s.x,0,s.z+2.12),open:harborOpen,key:i?"water":"dk:ribeyebd",name:i?"สั่งน้ำปั่น":"ซื้อสเต็ก"})),
        ...ccsDrinkMachines.slice(0,2).map(m=>({at:m.front,key:"water",name:"กดน้ำดื่ม"}))
      ];
      const choices=spots.filter(s=>!s.open||s.open());
      if(!choices.length)return;
      const stand=choices[Math.floor(Math.random()*choices.length)];
      const benches=ua.filter(b=>b.market&&!b.who&&b.front.distanceTo(stand.at)<29)
        ;
      if(benches.length)benches.push(...benches.splice(0,Math.floor(Math.random()*benches.length)));
      const bench=benches.find(b=>ccsFree(b.front.x,b.front.z,.29,true)&&IE(b.front.x,b.front.z))??benches[0];
      if(!bench)return;
      const viaRoad=slot===dining[2]&&Math.random()<.35;
      const visitor=ccsFindTownVisitor(viaRoad?new H(-36.5,0,10.8):stand.at);
      if(!visitor)return;
      const {npc,route}=visitor;
      if(viaRoad){
        for(const z of [15,30,35,39,43,47,51,55,61.75])route.push(new H(marketX(z),0,z));
        const rest=ccsTownRoute(route.at(-1),stand.at);
        if(!rest)return;
        route.push(...rest);
      }
      npc.foodTrip=true;bench.who=npc;
      slot.trip={npc,stand,bench,phase:"buy",time:185,pos:npc.pos,roam231:route};
    }
    const trip=slot.trip,{npc,stand,bench}=trip;
    trip.time-=dt;
    const finish=()=>{
      if(trip.food)trip.food.removeFromParent();
      Qg(npc.rig,false);bench.who=null;npc.foodTrip=false;
      npc.path=g0(npc.pos);npc.target.copy(npc.path.shift()??npc.pos);
      slot.trip=null;slot.wait=3+Math.random()*4;
    };
    if((trip.phase==="buy"||trip.phase==="order")&&stand.open&&!stand.open()){finish();return}
    if(trip.phase==="eat"){
      ccsGuestSeat(npc.rig,dt,bench.yaw,.395,true);
      if(trip.food&&!trip.hand){
        const sip=Math.max(0,Math.sin((11-trip.time)*1.7));
        trip.food.position.set(.21,.69+sip*.24,.24);
        trip.food.rotation.x=-sip*.75;
      }
      if(trip.time<=0){
        npc.pos.copy(bench.front);npc.rig.root.position.copy(npc.pos);finish();
      }
      return;
    }
    if(trip.phase==="order"){
      Qi(npc.rig,dt,0,Math.atan2(stand.at.x-npc.pos.x,stand.at.z-npc.pos.z));
      if(trip.time>0)return;
      trip.food=ccsFitBoardwalkArt(ccsMarketFood(stand.key),.21);
      npc.rig.root.add(trip.food);
      trip.food.position.set(.20,.64,.22);
      ccsHoldAdd(npc.rig,trip.food,"RightHand");
      trip.hand=npc.rig.hands?.RightHand;
      trip.phase="chair";
      trip.roam231=ccsTownRoute(npc.pos,bench.front)??[bench.front];
      trip.time=85;
      return;
    }
    const goal=trip.phase==="buy"?stand.at:bench.front;
    if(!trip.roam231.length)trip.roam231=[goal];
    if(!trip.crossWait){
      const remaining=npc.pos.distanceToSquared(trip.roam231[0]);
      if(trip.waypoint!==trip.roam231[0]||remaining<trip.best-.04){
        trip.waypoint=trip.roam231[0];trip.best=remaining;trip.stuck=0;
      }else if((trip.stuck+=dt)>3){
        if((trip.retries=(trip.retries??0)+1)>2){finish();return}
        trip.roam231=ccsTownRoute(npc.pos,goal)??[goal];trip.stuck=0;
      }
    }
    const arrived=npc.pos.distanceToSquared(goal)<.85;
    if(!arrived&&trip.time>0){
      const moving=ccsRoamStep(trip,npc.pos,1.85,dt,.28,.28);
      npc.rig.root.position.copy(npc.pos).setY(b4(npc.pos.x,npc.pos.z));
      Qi(npc.rig,dt,moving?1.85:0,trip.stA??npc.rig.yaw);return;
    }
    if(!arrived){finish();return;}
    if(trip.phase==="buy"){
      if(Le[0].pos.distanceTo(npc.pos)<11)Ln(npc.pos.clone().setY(1.5),stand.name);
      trip.phase="order";trip.time=1.15;
    }else{
      npc.pos.copy(bench.p);npc.rig.root.position.copy(npc.pos);
      trip.phase="eat";trip.time=19+Math.random()*25;
    }
  }
