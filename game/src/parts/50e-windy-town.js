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
  const ccsWindTrees=[], ccsTreeMats=new WeakMap(), ccsTreeClock={value:0};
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
      shader.vertexShader="varying vec3 treeLocal; uniform float treeClock;\n"+shader.vertexShader.replace(
        "#include <begin_vertex>",`#include <begin_vertex>
          treeLocal=position;
          #ifdef USE_INSTANCING
          vec3 treeWorld=(modelMatrix*instanceMatrix*vec4(position,1.)).xyz;
          #else
          vec3 treeWorld=(modelMatrix*vec4(position,1.)).xyz;
          #endif
          float fringe=clamp(dot(abs(normal),vec3(.44,.22,.44)),.12,.8);
          float breeze=sin(treeClock*${palm?"2.3":"1.45"}+treeWorld.x*.94+treeWorld.z*.63);
          transformed.x+=breeze*fringe*${palm?".016":".009"};
          float sway=smoothstep(.35,7.,treeWorld.y);
          transformed.x+=sway*sway*sin(treeClock*1.35+treeWorld.z*.12)*${palm?".05":".022"};
          transformed.z+=breeze*fringe*.007;`);
      shader.fragmentShader="varying vec3 treeLocal;\n"+shader.fragmentShader.replace(
        "#include <color_fragment>",`#include <color_fragment>
          float leafLight=sin(dot(treeLocal,vec3(3.4,8.2,4.7)));
          float fineGrain=sin(dot(treeLocal,vec3(46.2,4.5,35.6)));
          diffuseColor.rgb*=.97+leafLight*.104+fineGrain*.028;`);
    };
    material.customProgramCacheKey=()=>"tree-detail-"+kind;
    return cache[kind]=material;
  }
  let ccsLastWind=0;
  function ccsTreeWind(time){
    ccsTreeClock.value=time;
    if(time-ccsLastWind<.073)return;
    ccsLastWind=time;
    const storm=co.cur.r??0;
    for(const {tree,crown,palm,seed} of ccsWindTrees){
      if(tree.userData.inst?.length)continue;
      const parent=tree.parent;
      const x=tree.position.x+(parent===K?0:parent?.position.x??0);
      const z=tree.position.z+(parent===K?0:parent?.position.z??0);
      if((x-Lt.position.x)**2+(z-Lt.position.z)**2>115**2)continue;
      const power=(palm?.023:.010)*(1+storm*1.8);
      const gust=Math.sin(time*.66+seed)*.58+Math.sin(time*1.69+x*.11+seed)*.31;
      crown.rotation.z=gust*power;
      crown.rotation.x=Math.cos(time*.92+seed)*power*.62;
    }
  }
  function ccsPickRoam(agent,pos){
    const zones=[[-41,26],[19,22],[46,46],[-24,55],[-64,-29],[55,-50],[-50,-81],[67,24],[-20,-30],[25,57],[-89,45],[93,-30]];
    const [x,z]=zones[Math.random()*zones.length|0];
    const goal=new H(x+(Math.random()-.5)*14,0,z+(Math.random()-.5)*12);
    const current=pos.clone();current.y=0;
    let route=qt.ready?dl(current,goal):null;
    if(!route?.length){
      const angle=Math.random()*6.283,length=4+Math.random()*12;
      const nearby=current.clone().add(new H(Math.sin(angle)*length,0,Math.cos(angle)*length));
      route=[ccsFree(nearby.x,nearby.z,.44,true)?nearby:current];
    }
    agent.roam231=route;agent.roamStall=0;agent.pos=pos;
  }
  function ccsRoamStep(agent,pos,speed,dt,radius,near=.5){
    const path=agent.roam231;
    if(!path?.length)return false;
    const goal=path[0], dx=goal.x-pos.x,dz=goal.z-pos.z,length=Math.hypot(dx,dz);
    if(length<Math.max(near,speed*dt)){path.shift();return path.length>0;}
    if(ccsSteerMove(agent,dx/length,dz/length,speed,dt,radius,true)){
      agent.roamStall=0;return true;
    }
    agent.roamStall+=dt;
    if(agent.roamStall>2.5)path.length=0;
    return false;
  }
  function ccsRoamDog(dog,player,dt){
    dog.roamTimer=(dog.roamTimer??(1+Math.random()*8))-dt;
    dog.wait=Math.max(0,(dog.wait??0)-dt);
    if(!dog.wait&&dog.roamTimer<=0&&!dog.roam231?.length){
      ccsPickRoam(dog,dog.pos);dog.roamTimer=3;
    }
    const speed=Math.max(1.2,dog.def.speed??1.5)*(dog.roam231?.length>4?1.17:1);
    const prev=dog.spd,moving=!dog.wait&&ccsRoamStep(dog,dog.pos,speed,dt,.48);
    dog.spd=moving?speed:0;
    if(prev>0&&!moving&&!dog.roam231?.length)dog.wait=2+Math.random()*7;
    dog.rig.root.position.copy(dog.pos).setY(b4(dog.pos.x,dog.pos.z));
    const close=player.pos.distanceToSquared(dog.pos)<8;
    const yaw=moving?dog.stA:close?Math.atan2(player.pos.x-dog.pos.x,player.pos.z-dog.pos.z):dog.rig.yaw;
    hT(dog.rig,dt,moving,false,false);Qi(dog.rig,dt,dog.spd,yaw);
  }
  let ccsFoodTrip=null,ccsFoodTripTimer=13;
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
      ].filter(s=>Le[0].pos.distanceTo(s.at)<45);
      if(!spots.length)return;
      const stand=spots[Math.random()*spots.length|0];
      const bench=ua.filter(b=>!b.who&&b.front.distanceTo(stand.at)<29).sort((a,b)=>a.front.distanceToSquared(stand.at)-b.front.distanceToSquared(stand.at))[0];
      if(!bench)return;
      const guests=wi.filter(a=>!a.boardwalk&&!a.beachVisit&&!a.shop&&!a.foodTrip&&a.seat===undefined&&a.pos.distanceTo(stand.at)<26);
      const npc=guests[Math.random()*guests.length|0];
      if(!npc)return;
      npc.foodTrip=true;bench.who=npc;
      ccsFoodTrip={npc,stand,bench,phase:"buy",time:30,pos:npc.pos,roam231:(qt.ready?dl(npc.pos,stand.at):null)??[stand.at]};
    }
    const trip=ccsFoodTrip,{npc,stand,bench}=trip;
    trip.time-=dt;
    const finish=()=>{
      if(trip.food)trip.food.removeFromParent();
      Qg(npc.rig,false);bench.who=null;npc.foodTrip=false;
      npc.path=g0(npc.pos);npc.target.copy(npc.path.shift()??npc.pos);
      ccsFoodTrip=null;ccsFoodTripTimer=22+Math.random()*25;
    };
    if(trip.phase==="eat"){
      Qg(npc.rig,true,bench.yaw,.32,true);
      Qi(npc.rig,dt,0,bench.yaw);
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
      const food=ccsMarketFood(stand.key);
      trip.food=ccsFitBoardwalkArt(food,.21);
      npc.rig.root.add(trip.food);
      trip.food.position.set(.20,.64,.22);
      ccsHoldAdd(npc.rig,trip.food,"RightHand");
      trip.hand=npc.rig.hands.RightHand;
      trip.phase="chair";trip.roam231=(qt.ready?dl(npc.pos,bench.front):null)??[bench.front];trip.time=30;
    }else{
      npc.pos.copy(bench.p);npc.rig.root.position.copy(npc.pos);
      trip.phase="eat";trip.time=11;
    }
  }
