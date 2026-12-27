  // v341: ไฟในกระเช้า 3 ดวงต้องมีอยู่ก่อนคอมไพล์ shader ตอนโหลด (ccsCabinPoolInit ใน 90)
  //   เดิมสร้างตอนเฟรมแรกของเกม → จำนวนไฟในฉากเปลี่ยน 9→12 ดวง → shader ทุกตัวคอมไพล์ใหม่ทั้งเกม = กระตุกหนักหลังกดออกเดิน
  function ccsCabinPool(led){
    if(!led.pool){
      led.pool=Array.from({length:3},()=>{const lamp=new En(0xffdfad,0,2.6,1.7);K.add(lamp);return lamp;});
    }
  }
  function ccsCabinPoolInit(){ccsFW?.led&&ccsCabinPool(ccsFW.led);}
  function ccsCabinLightTick(led,dt,night){
    ccsCabinPool(led);
    led.check=(led.check??0)-dt;
    if(!led.nearest||led.check<=0){
      led.check=.22;
      const now=(led.cameraLocal??(led.cameraLocal=new H())).copy(Lt.position).sub(ccsFW.root.position);
      led.nearest=ccsFW.cabs.slice().sort((a,b)=>
        a.g.position.distanceToSquared(now)-
        b.g.position.distanceToSquared(now)).slice(0,3);
    }
    led.pool.forEach((light,i)=>{
      const cabin=led.nearest[i]?.g;
      light.intensity=night&&cabin?2.0:0;
      if(night&&cabin)cabin.localToWorld(light.position.set(0,-.54,0));
    });
  }
  function ccsTurtleDetour(from,to){
    const step=.8, cols=37, middle=18, minZ=Rt-9, rows=18;
    const point=(col,row)=>new H(from.x+(col-middle)*step,0,minZ+row*step);
    const row=Math.max(0,Math.min(rows-1,Math.round((from.z-minZ)/step)));
    const queue=[{col:middle,row,path:null}], visited=new Set([row*cols+middle]);
    let best=null, cost=Infinity;
    for(let i=0;i<queue.length;i++){
      const cell=queue[i], at=point(cell.col,cell.row);
      const score=at.distanceToSquared(to);
      if(cell.path&&score<cost){cost=score;best=cell.path;}
      if(score<1.2&&cell.path)break;
      for(const [dx,dz] of [[0,1],[0,-1],[-1,0],[1,0]]){
        const col=cell.col+dx,row=cell.row+dz,key=row*cols+col;
        if(col<0||col>=cols||row<0||row>=rows||visited.has(key))continue;
        visited.add(key);
        const next=point(col,row);
        if(!ccsFree(next.x,next.z,.63,true))continue;
        queue.push({col,row,path:cell.path??next});
      }
    }
    return best;
  }
  function ccsGuestSeat(rig,dt,yaw,height,eating=false){
    Qg(rig,true,yaw,height,eating);
    Qi(rig,dt,0,yaw);
    if(!rig.bones&&rig.legs?.length){
      rig.body.position.y=height-.68;
      for(const leg of rig.legs)leg.rotation.x=-Math.PI*.45;
    }
  }
  let ccsRideClock=0, ccsRideTurn=0;
  const ccsRideHistory=new WeakMap();
  function ccsPickRideGuest(gate){
    const candidates=[...wi,...Nn].filter(npc=>
      ccsEligibleVisitor(npc)&&!npc.sus&&!npc.leave&&(npc.fadeIn??1)>=1&&
      (ccsRideHistory.get(npc)?.readyAt??0)<=ccsRideClock
    ).map(npc=>({npc,turn:ccsRideHistory.get(npc)?.turn??0,tie:Math.random()}));
    candidates.sort((a,b)=>a.turn-b.turn||a.tie-b.tie);
    for(const {npc} of candidates){
      const route=ccsTownRoute(npc.pos,gate);
      if(!route?.length)continue;
      ccsRideHistory.set(npc,{turn:++ccsRideTurn,readyAt:Infinity});
      npc.vel?.set(0,0,0);
      return {npc,route};
    }
    return null;
  }
  function ccsRideGuestExit(guest,exit){
    Qg(guest.rig,false);guest.rig.root.rotation.set(0,guest.rig.yaw,0);
    guest.phase="leave";guest.leaveTime=0;guest.pos.copy(exit);guest.pos.y=b4(exit.x,exit.z);
    guest.goal=new H(guest.gate.x,0,Math.sign(guest.gate.z)*ns);
    guest.roam231=ccsTownRoute(guest.pos,guest.goal)??[];
    guest.roamStall=0;guest.crossWait=false;
    guest.rig.root.position.copy(guest.pos);
  }
  function ccsFinishRideVisit(guest){
    const {npc}=guest;
    const history=ccsRideHistory.get(npc);
    history.readyAt=ccsRideClock+95+Math.random()*55;
    npc.boardwalk=false;
    npc.vel?.set(0,0,0);
    if(guest.phase==="leave"&&Math.random()<.4&&ccsTownShoppingTrip(npc))return;
    npc.wait=.2;
    npc.life=Math.max(npc.life??0,85);
    const direction=Math.random()<.5?-1:1;
    const side=Math.sign(npc.pos.z)||1;
    const sidewalkX=offset=>Math.max(-53,Math.min(53,npc.pos.x+offset));
    for(const offset of [direction*25,-direction*25]){
      const route=ccsTownRoute(npc.pos,new H(sidewalkX(offset),0,side*ns));
      if(!route?.length)continue;
      npc.path=route;npc.target.copy(npc.path.shift());return;
    }
    npc.path=g0(npc.pos);npc.target.copy(npc.path.shift()??npc.pos);
  }
  function ccsBoardwalkGuests(dt){
    if(!j.started||Se)return;
    ccsRideClock+=dt;
    for(const owner of [ccsCoaster,ccsFW]){
      if(!owner)continue;
      const isCoaster=owner===ccsCoaster, gate=isCoaster?owner.gate:owner.gate.clone().add(new H(0,0,2.8));
      if(!owner.guest){
        owner.guestTimer=(owner.guestTimer??(isCoaster?12:24))-dt;
        if(owner.guestTimer>0)continue;
        const visitor=ccsPickRideGuest(gate);
        if(!visitor){owner.guestTimer=3;continue;}
        const {npc,route}=visitor;
        npc.boardwalk=true;
        owner.guest={rig:npc.rig,npc,pos:npc.pos,gate,goal:gate,roam231:route,phase:"walk",elapsed:0,walkTime:0};
      }
      const g=owner.guest;
      if(g.phase==="aboard"){
        if(!isCoaster){
          g.elapsed+=Math.max(0,owner.spd??owner.w)*dt;
          const cab=owner.cabs[g.cab].g;
          cab.localToWorld(g.rig.root.position.set(.23,-2.70,-.51));
          ccsGuestSeat(g.rig,dt,0,.495);
          if(g.elapsed>Math.PI*2-.1&&Math.sin(owner.cabs[g.cab].a+owner.ang)<-.96)
            ccsRideGuestExit(g,gate.clone().add(new H(-.9,0,1.4)));
        }
        continue;
      }
      const dist=Math.hypot(g.goal.x-g.pos.x,g.goal.z-g.pos.z);
      const leaving=g.phase==="leave";
      g.walkTime=(g.walkTime??0)+dt;
      if(leaving)g.leaveTime+=dt;
      if(dist>.95&&!(leaving?g.leaveTime>55:g.walkTime>120)){
        if(!g.roam231.length){
          g.roam231=ccsTownRoute(g.pos,g.goal)??[];
          if(!g.roam231.length){
            ccsFinishRideVisit(g);owner.guest=null;owner.guestTimer=4;continue;
          }
        }
        const moving=ccsRoamStep(g,g.pos,1.95,dt,.28,.29);
        g.pos.y=b4(g.pos.x,g.pos.z);
        g.rig.root.position.copy(g.pos);
        Qi(g.rig,dt,moving?1.95:0,g.stA??g.rig.yaw);
        continue;
      }
      if(leaving||dist>.95){
        ccsFinishRideVisit(g);
        owner.guest=null;owner.guestTimer=6+Math.random()*7;continue;
      }
      Qi(g.rig,dt,0,0);
      if(isCoaster){
        if(owner.riding||owner.auto)continue;
        owner.auto=true;ccsResetCoasterMotion(owner);owner.cheered=false;
      }else{
        g.cab=owner.cabs.findIndex((cab,k)=>k!==ccsRide?.k&&Math.sin(cab.a+owner.ang)<-.965);
        if(g.cab<0)continue;
      }
      g.phase="aboard";g.elapsed=0;
      ccsGuestSeat(g.rig,dt,0,isCoaster?.34:.495);
    }
  }
  function ccsCoasterCheer(position){
    const distance=Le[0].pos.distanceTo(position);
    if(distance>48)return;
    const ctx=_i();if(!ctx)return;
    for(const [offset,frequency] of [[0,510],[.13,690],[.27,428]]){
      const start=ctx.currentTime+offset, end=start+.84;
      const voice=ctx.createOscillator(), volume=ctx.createGain(), formant=ctx.createBiquadFilter();
      voice.type="sawtooth";formant.type="bandpass";formant.frequency.value=1320;formant.Q.value=1.35;
      voice.frequency.setValueAtTime(frequency,start);
      voice.frequency.exponentialRampToValueAtTime(frequency*1.43,start+.21);
      voice.frequency.exponentialRampToValueAtTime(frequency*.71,end);
      volume.gain.setValueAtTime(.001,start);
      volume.gain.linearRampToValueAtTime(.052*(1-distance/54),start+.095);
      volume.gain.exponentialRampToValueAtTime(.001,end);
      voice.connect(formant).connect(volume).connect(ctx.destination);
      voice.start(start);voice.stop(end+.02);
    }
  }
  var ccsDrinkMachines=[],vendingGlow=[], vendingLamps=[];
  function streetVending(){
    const lit=new Map();
    if(ccsPetVend){
      const {g,model,x,z}=ccsPetVend;g.updateMatrixWorld(true);
      const pos=g.localToWorld(new H(x,0,z)),front=g.localToWorld(new H(x,0,z+1.1));
      pt.push({x:pos.x,z:pos.z,hw:.62,hd:.62});
      ccsDrinkMachines.push({model,pos,front});ccsPetVend=null;
    }
    for(const [i,anchor] of [-47,-18,null,48].entries()){
      if(anchor===null)continue; // v320: ตู้หน้าประตูร้านสัตว์เลี้ยงเอาออก (ขวางประตู)
      const side=i%2?1:-1;
      for(const offset of [0,2,-2,4,-4,6,-6,8,-8,10,-10]){
        const x=anchor+offset,z=side*(Mt-.68), yaw=side>0?Math.PI:0;
        if(!ccsFree(x,z,.81,true)||!ccsFree(x,z-side*1.1,.44,true))continue;
        const key=i%2?"vend_star":"vend_red";
        if(!ze(key))break;
        const model=je(key,1.95);
        model.rotation.y=yaw;model.position.set(x,b4(x,z),z);K.add(model);
        pt.push({x,z,hw:.62,hd:.44});
        ccsDrinkMachines.push({pos:model.position,front:new H(x,0,z-side*1.1),model});break;
      }
    }
    function light(m){
      if(!m?.map||!m.emissive)return m;
      if(!lit.has(m)){
        const n=m.clone();n.emissiveMap=n.map;n.emissive.set(0xfff4dd);n.emissiveIntensity=.036;
        lit.set(m,n);vendingGlow.push(n);
      }
      return lit.get(m);
    }
    for(const machine of ccsDrinkMachines){
      const direction = machine.front.clone().sub(machine.pos).setY(0).normalize();
      const lamp = new En(0xfff3db, 1.8, 5, 1.5);
      lamp.position.copy(machine.pos).addScaledVector(direction,.85);
      lamp.position.y += 1.65;
      K.add(lamp);
      if(g1) g1.adopt(lamp);
      vendingLamps.push(lamp);
    }
    for(const machine of ccsDrinkMachines)machine.model?.traverse(o=>{
      if(o.isMesh)o.material=Array.isArray(o.material)?o.material.map(light):light(o.material);
    });
  }
  const CCS_MACHINE_DRINKS=[
    {key:"water",name:"น้ำดื่มญี่ปุ่น",icon:"💧",price:15,help:"เพิ่มความชุ่มชื้น"},
    {key:"dk:milk",name:"นมสดกล่อง",icon:"🥛",price:25,help:"นมกล่องแช่เย็น"},
    {key:"dk:soda",hold:"dk:orsoda",name:"น้ำอัดลมส้ม",icon:"🍊",price:30,help:"เครื่องดื่มเย็น"}
  ];
  function ccsBakeryDrinkMachines(rackEdge){
    for(const [i,key] of ["vend_red","vend_star"].entries()){
      if(!ze(key))continue;
      const pos=new H(ni.x-.38,0,Math.min(ni.z-4.62,rackEdge-1.15)-i*1.48), model=je(key,1.95);
      model.position.copy(pos);model.rotation.y=In;K.add(model);
      pt.push({x:pos.x,z:pos.z,hw:.43,hd:.53});
      ccsDrinkMachines.push({model,pos,front:pos.clone().add(new H(-.95,0,0))});
    }
  }
  function ccsDrinkMachineMenu(){
    ccsBzNext={};   // v335: ร้านเต็มจอ
    Gi("ตู้กดน้ำญี่ปุ่น",`<p class="note">💰 ${z.money}</p>${CCS_MACHINE_DRINKS.map((drink,i)=>
      `<div class="row" data-dk="vm:${drink.key}"><span class="ic">${drink.icon}</span><div><b>${drink.name}</b><small>${drink.price} 💰 · ${drink.help}</small></div><button data-vend="${i}" ${z.money<drink.price?"disabled":""}>หยอดเหรียญ</button></div>`).join("")}`);
    document.querySelectorAll("[data-vend]").forEach(button=>button.onclick=()=>{
      const drink=CCS_MACHINE_DRINKS[+button.dataset.vend];
      if(z.money<drink.price)return;
      if(ccsHold||ccsJobHas()){De("วางของที่คาบอยู่ก่อนนะ 🐾",2100);return;}
      z.money-=drink.price;ke("coin");Ei();qs();
      ccsHoldStart(drink.hold??drink.key,drink.name,true);_t(z);
    });
  }
