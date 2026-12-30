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
    if(npc.rsd){visRideEnd(npc.rsd,guest.pos);return;}   // v389: คนที่ขับรถมาเที่ยว กลับไปทำตามแผนของตัวเอง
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
        if(owner.resv){owner.guestTimer=3;continue;}
        owner.guestTimer=(owner.guestTimer??(isCoaster?12:24))-dt;
        if(owner.guestTimer>0)continue;
        const visitor=ccsPickRideGuest(gate);
        if(!visitor){owner.guestTimer=3;continue;}
        const {npc,route}=visitor;
        npc.boardwalk=true;
        owner.guest={rig:npc.rig,npc,pos:npc.pos,gate,goal:gate,roam231:route,phase:"walk",elapsed:0,walkTime:0};
      }
      const g=owner.guest;
      if(g.npc?.rsd&&g.phase==="leave"){ccsFinishRideVisit(g);owner.guest=null;owner.guestTimer=6;continue;}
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
  function streetVending(){ ccsSafe(vdInstall); }   // v388: ตู้ชุดใหม่ อยู่ไฟล์ 63g
  const CCS_MACHINE_DRINKS=[
    {key:"water",name:"น้ำดื่มญี่ปุ่น",icon:"💧",price:15,help:"เพิ่มความชุ่มชื้น"},
    {key:"dk:milk",name:"นมสดกล่อง",icon:"🥛",price:25,help:"นมกล่องแช่เย็น"},
    {key:"dk:soda",hold:"dk:orsoda",name:"น้ำอัดลมส้ม",icon:"🍊",price:30,help:"เครื่องดื่มเย็น"}
  ];
  function ccsDrinkMachineMenu(){
    ccsBzNext={};   // v335: ร้านเต็มจอ
    Gi("🥤 ตู้กดน้ำ",`<p class="note">💰 ${z.money}</p>${CCS_MACHINE_DRINKS.map((drink,i)=>
      `<div class="row" data-dk="vm:${drink.key}"><span class="ic">${drink.icon}</span><div><b>${drink.name}</b><small>${drink.price} 💰 · ${drink.help}</small></div><button data-vend="${i}" ${z.money<drink.price?"disabled":""}>หยอดเหรียญ</button></div>`).join("")}`);
    document.querySelectorAll("[data-vend]").forEach(button=>button.onclick=()=>{
      const drink=CCS_MACHINE_DRINKS[+button.dataset.vend];
      if(z.money<drink.price)return;
      if(ccsHold||ccsJobHas()){De("วางของที่คาบอยู่ก่อนนะ 🐾",2100);return;}
      z.money-=drink.price;ke("coin");Ei();qs();
      _t(z);const p=Le[0].pos,M=VD.L.reduce((a,b)=>b.front.distanceTo(p)<(a?.front.distanceTo(p)??1e9)?b:a,null);
      if(!(M&&M.front.distanceTo(p)<4&&ccsSafe(vdStart,M,drink)))ccsHoldStart(drink.hold??drink.key,drink.name,true);   // v388: ฉากหยอดเหรียญ แล้วค่อยคาบ
    });
  }
