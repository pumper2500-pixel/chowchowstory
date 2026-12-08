  function ccsCabinLightTick(led,dt,night){
    if(!led.pool){
      led.pool=Array.from({length:3},()=>{const lamp=new En(0xffdfad,0,2.6,1.7);K.add(lamp);return lamp;});
    }
    led.check=(led.check??0)-dt;
    if(led.check<=0){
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
  function ccsGuestSeat(rig,dt,yaw,height){
    Qg(rig,true,yaw,height);
    Qi(rig,dt,0,yaw);
    if(!rig.bones&&rig.legs?.length){
      rig.body.position.y=height-.68;
      for(const leg of rig.legs)leg.rotation.x=-Math.PI*.45;
    }
  }
  function ccsRideGuestExit(guest,exit){
    Qg(guest.rig,false);guest.rig.root.rotation.set(0,guest.rig.yaw,0);
    guest.phase="leave";guest.leaveTime=0;guest.pos.copy(exit);guest.pos.y=b4(exit.x,exit.z);
    guest.goal.copy(guest.start);guest.rig.root.position.copy(guest.pos);
  }
  function ccsBoardwalkGuests(dt){
    if(!j.started||Se)return;
    for(const owner of [ccsCoaster,ccsFW]){
      if(!owner)continue;
      const isCoaster=owner===ccsCoaster, gate=isCoaster?owner.gate:owner.gate.clone().add(new H(0,0,2.8));
      if(!owner.guest){
        owner.guestTimer=(owner.guestTimer??(isCoaster?12:24))-dt;
        if(owner.guestTimer>0||Le[0].pos.distanceTo(gate)>55)continue;
        const candidates=isCoaster?[[2.5,-5],[0,-5],[3,0]]:[[0,7],[-2,6],[2,6],[-4,1],[4,1],[0,3]];
        const start=candidates.map(([x,z])=>gate.clone().add(new H(x,0,z)))
          .find(point=>ccsLOS(point.x,point.z,gate.x,gate.z,.39,true,.45));
        if(!start){owner.guestTimer=5;continue;}
        const npc=wi.filter(npc=>!npc.boardwalk && !npc.shop && !npc.beachVisit && !npc.foodTrip && npc.seat===undefined &&
          npc.pos.distanceTo(gate)<17 && ccsLOS(npc.pos.x,npc.pos.z,gate.x,gate.z,.4,true,.55))
          .sort((a,b)=>a.pos.distanceToSquared(gate)-b.pos.distanceToSquared(gate))[0];
        if(npc){
          npc.boardwalk=true;
          owner.guest={rig:npc.rig,npc,start:npc.pos.clone(),pos:npc.pos,goal:gate.clone(),phase:"walk",elapsed:0};
        }else if(!owner.hadGuest){
          const rig=Ic(Sh[isCoaster?2:4]);K.add(rig.root);
          owner.guest={rig,start,pos:start.clone(),goal:gate.clone(),phase:"walk",elapsed:0};
          owner.hadGuest=true;
        }else{owner.guestTimer=4;continue;}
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
      const toward=g.goal.clone().sub(g.pos).setY(0), dist=toward.length();
      if(g.phase==="leave")g.leaveTime+=dt;
      if(dist>.6&&!(g.phase==="leave"&&g.leaveTime>12)){
        ccsSteerMove(g,toward.x/dist,toward.z/dist,1.8,dt,.36,true);
        g.pos.y=b4(g.pos.x,g.pos.z);g.rig.root.position.copy(g.pos);Qi(g.rig,dt,1.8,g.stA??0);continue;
      }
      if(g.phase==="leave"){
        const npc=g.npc??{rig:g.rig,pos:g.pos,target:g.pos.clone(),speed:1.85,t:0,talkT:0,name:"คนเที่ยวชายหาด",face:1};
        npc.boardwalk=false;npc.wait=.2;npc.path=g0(npc.pos);npc.target.copy(npc.path.shift()??npc.pos);
        if(!g.npc)wi.push(npc);
        owner.guest=null;owner.guestTimer=20;continue;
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
  var ccsDrinkMachines=[];
  const CCS_MACHINE_DRINKS=[
    {key:"water",name:"น้ำดื่มญี่ปุ่น",icon:"💧",price:15,help:"เพิ่มความชุ่มชื้น"},
    {key:"dk:milk",name:"นมสดกล่อง",icon:"🥛",price:25,help:"นมกล่องแช่เย็น"},
    {key:"dk:soda",name:"น้ำอัดลมส้ม",icon:"🍊",price:30,help:"เครื่องดื่มเย็น"}
  ];
  function ccsBakeryDrinkMachines(){
    for(const [i,key] of ["vend_red","vend_star"].entries()){
      if(!ze(key))continue;
      const pos=new H(ni.x-.95,0,ni.z-3.6-i*1.22), model=je(key,1.95);
      model.position.copy(pos);model.rotation.y=In;K.add(model);
      pt.push({x:pos.x,z:pos.z,hw:.43,hd:.53});
      ccsDrinkMachines.push({pos,front:pos.clone().add(new H(-.95,0,0))});
    }
  }
  function ccsDrinkMachineMenu(){
    Gi("ตู้กดน้ำญี่ปุ่น",`<p class="note">💰 ${z.money}</p>${CCS_MACHINE_DRINKS.map((drink,i)=>
      `<div class="row"><span class="ic">${drink.icon}</span><div><b>${drink.name}</b><small>${drink.price} 💰 · ${drink.help}</small></div><button data-vend="${i}" ${z.money<drink.price?"disabled":""}>หยอดเหรียญ</button></div>`).join("")}`);
    document.querySelectorAll("[data-vend]").forEach(button=>button.onclick=()=>{
      const drink=CCS_MACHINE_DRINKS[+button.dataset.vend];
      if(z.money<drink.price)return;
      if(ccsHold||ccsJobHas()){De("วางของที่คาบอยู่ก่อนนะ 🐾",2100);return;}
      z.money-=drink.price;ke("coin");Ei();qs();
      ccsHoldStart(drink.key,drink.name,true);_t(z);
    });
  }
