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
  function ccsCoasterLand(x,z){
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
          float flex=leafMask*treeGust*(gust+flutter)*${palm?".068":".031"};
          transformed+=localWind*flex;
          transformed.y-=abs(flex)*.16;`);
      shader.fragmentShader="varying vec3 treeLocal;\n"+shader.fragmentShader.replace(
        "#include <color_fragment>",`#include <color_fragment>
          float leafLight=sin(dot(treeLocal,vec3(3.4,8.2,4.7)));
          float fineGrain=sin(dot(treeLocal,vec3(46.2,4.5,35.6)));
          diffuseColor.rgb*=.97+leafLight*.104+fineGrain*.028;`);
    };
    material.customProgramCacheKey=()=>"tree-detail-"+kind;
    return cache[kind]=material;
  }
  function ccsTreeWind(time){
    ccsTreeClock.value=time;
    ccsTreeGust.value=1+(co.cur.r??0)*1.45;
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
  let ccsFoodTrip=null,ccsFoodTripTimer=4,ccsFoodStop=0;
  function ccsTownFoodLife(dt){
    if(!j.started||Se)return;
    if(!ccsFoodTrip){
      ccsFoodTripTimer-=dt;
      if(ccsFoodTripTimer>0)return;
      ccsFoodTripTimer=7;
      const spots=[
        {at:fn.clone().setZ(fn.z-1.5),key:"dk:drum",name:"ซื้อไก่ย่าง"},
        {at:ni.clone().addScaledVector(new H(Math.sin(In),0,Math.cos(In)),1.5),key:"dk:bread",name:"ซื้อขนมปัง"},
        ...ccsDrinkMachines.map(m=>({at:m.front,key:"water",name:"กดน้ำดื่ม"}))
      ];
      const stand=spots[ccsFoodStop++%spots.length];
      const benches=ua.filter(b=>!b.who&&b.front.distanceTo(stand.at)<29)
        .sort((a,b)=>a.front.distanceToSquared(stand.at)-b.front.distanceToSquared(stand.at));
      const bench=benches.find(b=>ccsFree(b.front.x,b.front.z,.29,true)&&IE(b.front.x,b.front.z))??benches[0];
      if(!bench)return;
      const visitor=ccsFindTownVisitor(stand.at);
      if(!visitor)return;
      const {npc,route}=visitor;
      npc.foodTrip=true;bench.who=npc;
      ccsFoodTrip={npc,stand,bench,phase:"buy",time:130,pos:npc.pos,roam231:route};
    }
    const trip=ccsFoodTrip,{npc,stand,bench}=trip;
    trip.time-=dt;
    const finish=()=>{
      if(trip.food)trip.food.removeFromParent();
      Qg(npc.rig,false);bench.who=null;npc.foodTrip=false;
      npc.path=g0(npc.pos);npc.target.copy(npc.path.shift()??npc.pos);
      ccsFoodTrip=null;ccsFoodTripTimer=3+Math.random()*4;
    };
    if(trip.phase==="eat"){
      ccsGuestSeat(npc.rig,dt,bench.yaw,.32,true);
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
      trip.hand=npc.rig.hands.RightHand;
      trip.phase="chair";
      trip.roam231=ccsTownRoute(npc.pos,bench.front)??[bench.front];
      trip.time=85;
      return;
    }
    const goal=trip.phase==="buy"?stand.at:bench.front;
    if(!trip.roam231.length)trip.roam231=[goal];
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
      trip.phase="eat";trip.time=11;
    }
  }
