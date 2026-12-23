  var ccsCoaster=null, ccsCoasterReady=null;
  const CCS_COASTER_PRICE=50;
  async function ccsCoasterLoad(){
    try{
      const response=await fetch("/farm/the-fall.glb.gz");
      if(!response.ok)throw Error("Coaster asset: "+response.status);
      const data=await new Response(response.body.pipeThrough(new DecompressionStream("gzip"))).arrayBuffer();
      const asset=await new s0().parseAsync(data,"");
      const model=asset.scene, pivot=model.getObjectByName("Pivot_4"), vehicle=model.getObjectByName("Object_16");
      const clip=asset.animations.find(a=>a.name==="Move");
      if(!pivot||!vehicle||!clip)throw Error("Missing coaster track animation");
      const root=new J(), scale=.86;
      const wheel=ccsFW.root.position;
      root.position.set(wheel.x+20,0,wheel.z-10);
      root.rotation.y=Math.PI;
      model.scale.setScalar(scale);root.add(model);
      const rider=new H(), seat=new H(0,.24,.28);
      model.traverse(mesh=>{
        if(mesh.isMesh){
          mesh.visible=mesh.name!=="Object_5" && mesh.name!=="Object_12";
          mesh.castShadow=mesh.visible;mesh.receiveShadow=true;
        }
      });
      const mixer=new dr(model);
      mixer.clipAction(clip).play();
      const track=model.getObjectByName("Object_8");
      if(!track?.isMesh)throw Error("Missing steel rail surface");
      const railMaterial=track.material.clone();
      const railClock={value:0}, railPower={value:0};
      const railFx=ccsRailLightShader(railMaterial,railClock,railPower);
      track.material=railMaterial;
      const booth=new J();booth.position.set(root.position.x+4.9,0,root.position.z-15.45);booth.rotation.y=Math.PI;K.add(booth);
      const navy=Ae(0x253954,.54), coral=Ae(0xe76748,.62), cream=Ae(0xffdfa2,.54);
      const block=(w,h,d,r,material,x,y,z)=>ccsRoundedMesh(booth,w,h,d,r,material,x,y,z);
      block(2.42,.64,.24,.10,navy,0,.32,.61);
      block(2.54,.105,.34,.045,cream,0,.69,.61);
      for(const x of [-1.08,1.08]){
        block(.24,.64,1.31,.10,navy,x,.32,-.07);
        block(.34,.105,1.39,.044,cream,x,.69,-.07);
      }
      for(const x of [-1.11,1.11])for(const z of [-.59,.59])block(.12,1.39,.12,.046,navy,x,1.52,z);
      block(2.71,.28,1.83,.12,coral,0,2.25,0);
      ccsDesignSign(booth,"รถไฟเหาะ · THE FALL",2.5,.35,0,2.23,.936,0x253954,0xffdfa2,0,.55);
      ccsDesignSign(booth,"ตั๋ว 50 💰",1.57,.33,0,.46,.747,0xb44b33,0xffdfa2);
      const lamp=new En(0xffd8ac,0,8,1.5);lamp.position.set(0,2.04,.36);booth.add(lamp);H0.push({l:lamp,on:7});
      const seller=Ic(Sh[5]), sellerAt=booth.position.clone();
      sellerAt.y=0;seller.root.position.copy(sellerAt);seller.yaw=Math.PI;
      seller.root.rotation.y=Math.PI;K.add(seller.root);
      y0.push({rig:seller,at:sellerAt,yaw:Math.PI,t:5,moodT:2,happy:false,
        lines:["🎢 ตั๋วรถไฟเหาะ 50 เหรียญจ้า","ขึ้นไปชมวิวทะเลได้เลย!"]});
      const gate=booth.position.clone().add(new H(0,0,-1.55));
      const exit=gate.clone().add(new H(0,0,-1.0));
      const pathX=gate.x, archZ=gate.z-4.4;
      const tile=Ae(0xd3b493,.89);
      const pathStart=gate.z+.55, curb=Mt+.03;
      ccsRoundedMesh(K,2.75,.058,pathStart-curb,.024,tile,pathX,.024,(pathStart+curb)/2);
      for(const side of [-1,1]){
        ccsRoundedMesh(K,.22,2.64,.22,.052,navy,pathX+side*1.62,1.32,archZ);
        pt.push({x:pathX+side*1.62,z:archZ,hw:.13,hd:.13});
        for(let i=0;i<4;i++){
          const z=gate.z-1.35-i*1.05;
          ccsRoundedMesh(K,.095,.72,.095,.034,coral,pathX+side*1.47,.36,z);
        }
        ccsRoundedMesh(K,.065,.069,3.20,.03,cream,pathX+side*1.47,.64,gate.z-2.92);
      }
      ccsRoundedMesh(K,3.53,.52,.26,.12,navy,pathX,2.61,archZ);
      ccsDesignSign(K,"🎢 ทางเข้า THE FALL",3.11,.41,pathX,2.61,archZ-.137,0x253954,0xffdfa2,Math.PI,.62);
      pt.push({x:booth.position.x,z:booth.position.z,hw:1.23,hd:.77});
      pt.push({x:root.position.x,z:root.position.z+3.3,hw:3.65,hd:24.8});
      K.add(root);
      try{rcTownGate();}catch(e){console.error('[howl gate]',e);}
      mixer.setTime(0);
      const axle=pivot.worldToLocal(vehicle.getWorldPosition(new H()));
      const course=ccsCoasterCourse(clip,scale,axle);
      ccsCoaster={root,model,mixer,clip,vehicle,gate,seat,rider,railClock,railPower,railFx,exit,course,riding:false,elapsed:0};
    }catch(error){console.warn("Coaster asset",error);}
  }
  function ccsCoasterStart(){
    const ride=ccsCoaster;
    if(!ride||ride.riding||ride.auto||ccsRide||Se||ho||j.sleeping||Le[0].pos.distanceTo(ride.gate)>2.3)return;
    if(z.money<CCS_COASTER_PRICE)return void De("ตั๋วรถไฟเหาะราคา 50 💰",2000);
    z.money-=CCS_COASTER_PRICE;
    ride.riding=true;ccsResetCoasterMotion(ride);
    j.yaw=Math.PI+.16;j.pitch=.22;j.vy=0;
    ccsActPose("sit",180);
    ride.audio=ccsCoasterAudio();
    ride.lastPosition=ride.vehicle.getWorldPosition(new H());
    ride.audioPosition=new H();
    c0.set(0,0,0);
    for(const dog of Le.slice(1))if(dog.found){dog.rideHide=true;dog.rig.root.visible=false;}
    ke("coin");Ei();_t(z);
    De("🎢 ขึ้นรถแล้ว! ลากจอหมุนกล้อง ลงอัตโนมัติเมื่อกลับถึงสถานี",4200);
  }
  function ccsCoasterTick(dt,time){
    const ride=ccsCoaster;
    if(!ride)return;
    const night=j.time>.79||j.time<.21;
    ride.railClock.value=time;
    ride.railPower.value=night?1.30:0;
    if(night)ccsLightCycle(ride.railFx,time,CCS_RAIL_FX.length,6);
    if(!ride.riding&&!ride.auto)return;
    const finished=ccsAdvanceCoaster(ride,dt);
    if(ride.audio)ccsCoasterAudioTick(ride,dt);
    if(ride.guest?.phase==="aboard"){
      const guest=ride.guest;
      const yaw=Math.atan2(ride.vehicle.matrixWorld.elements[8],ride.vehicle.matrixWorld.elements[10])+Math.PI;
      ride.vehicle.localToWorld(guest.rig.root.position.set(.02,-.19,.38));
      ccsGuestSeat(guest.rig,dt,yaw,.34);
      ride.vehicle.getWorldQuaternion(guest.attitude??(guest.attitude=new At()));
      guest.rig.root.quaternion.copy(guest.attitude).multiply(ccsCoasterForward);
      if(ride.distance>ride.course.drop&&!ride.cheered){ride.cheered=true;ccsCoasterCheer(ride.root.position);}
    }
    if(!finished)return;
    if(ride.audio){
      for(const source of ride.audio.sources)source.stop(ride.audio.context.currentTime+.12);
      ride.audio.gain.gain.setTargetAtTime(0,ride.audio.context.currentTime,.03);
      ride.audio=null;
    }
    ride.mixer.setTime(0);
    if(ride.guest?.phase==="aboard")ccsRideGuestExit(ride.guest,ride.exit);
    if(ride.auto){ride.auto=false;return;}
    ride.riding=false;
    const dog=Le[0];dog.pos.copy(ride.exit);
    dog.rig.root.rotation.set(0,dog.rig.yaw,0);
    ccsActPose("none",0);
    j.jy=0;j.gy=b4(dog.pos.x,dog.pos.z);j.vy=0;
    for(const pet of Le.slice(1))if(pet.rideHide){pet.rideHide=false;pet.rig.root.visible=true;pet.pos.copy(ride.exit).add(new H(.55,0,-.7));}
    De("🎢 กลับถึงสถานีแล้ว",2400);
  }
  function ccsCoasterStep(dog){
    const ride=ccsCoaster;
    ride.vehicle.localToWorld(ride.rider.copy(ride.seat));
    const {x,z}=ride.rider;
    dog.pos.set(x,0,z);
    j.jy=0;j.vy=0;dog.spd=0;
    const forward=ride.vehicle.localToWorld(new H(0,0,-1)).sub(ride.vehicle.getWorldPosition(new H()));
    dog.dir=Math.atan2(forward.x,forward.z);
    dog.rig.yaw=dog.dir;
  }
  function ccsCoasterCamera(){
    const {x,y,z}=ccsCoaster.rider, radius=4.6, flat=Math.cos(j.pitch)*radius;
    Lt.position.set(x+Math.sin(j.yaw)*flat,y+1.1+Math.sin(j.pitch)*radius,z+Math.cos(j.yaw)*flat);
    Lt.lookAt(x,y+.45,z);
  }

  const ccsCoasterForward=new At().setFromAxisAngle(new H(0,1,0),Math.PI);
  function ccsCoasterCourse(clip,scale,axle){
    const key=clip.tracks.find(t=>t.name.endsWith(".position"));
    const spin=clip.tracks.find(t=>t.name.endsWith(".quaternion")).createInterpolant();
    // The vehicle runs around a moving pivot. Measure arc length at the axle.
    const count=key.times.length,distances=new Float64Array(count),heights=new Float64Array(count);
    const prev=new H(),pos=new H(),turn=new At(),offset=new H();
    let summit=0;
    for(let i=0;i<count;i++){
      turn.fromArray(spin.evaluate(key.times[i])).normalize();
      pos.fromArray(key.values,3*i).add(offset.copy(axle).applyQuaternion(turn)).multiplyScalar(scale);
      heights[i]=pos.y;
      if(i)distances[i]=distances[i-1]+prev.distanceTo(pos);
      if(pos.y>heights[summit])summit=i;
      prev.copy(pos);
    }
    let crest=summit,lip=summit;
    while(crest>0&&heights[crest-1]>=heights[summit]-.005)crest--;
    while(lip<count-1&&heights[lip+1]>=heights[summit]-.005)lip++;
    return {key,distances,heights,total:distances[count-1],lift:distances[crest],drop:distances[lip]};
  }
  function ccsResetCoasterMotion(ride){
    ride.distance=0;ride.speed=.4;ride.sample=0;ride.elapsed=0;
    // One draw at boarding, shared by the passenger and car until the station.
    ride.thrill=Math.floor(Math.random()*3);
  }
  function ccsAdvanceCoaster(ride,dt){
    const {key,distances,total,lift,drop,heights}=ride.course;
    let i=ride.sample;
    // Smooth, medium, intense: vary only downhill braking, never add thrust.
    const trim=[.022,.011,0][ride.thrill];
    while(dt>0&&ride.distance<total){
      const h=Math.min(dt,1/120);dt-=h;
      const meters=Math.max(.00001,distances[i+1]-distances[i]);
      const grade=(heights[i+1]-heights[i])/meters;
      const remaining=total-ride.distance;
      let v=ride.speed;
      if(ride.distance<lift){
        const chainSpeed=ride.distance<2?1.85:2.7;
        v+=(chainSpeed-v)*Math.min(1,h*2.4);
      }else{
        const downhill=ride.distance>=drop?Math.max(0,-grade):0;
        const drag=.002+trim*downhill;
        const gravity=ride.distance<drop?0:-9.81*grade;
        v=Math.max(1.35,v+h*(gravity-.13-drag*v*v));
      }
      const brakeSpeed=Math.sqrt(.04+2*4.2*remaining);
      if(v>brakeSpeed)v=Math.max(brakeSpeed,ride.speed-h*5.6);
      ride.distance=Math.min(total,ride.distance+(ride.speed+v)*.5*h);
      ride.speed=v;
      while(i<distances.length-2&&distances[i+1]<=ride.distance)i++;
    }
    ride.sample=i;
    const blend=Math.min(1,(ride.distance-distances[i])/Math.max(.00001,distances[i+1]-distances[i]));
    ride.elapsed=key.times[i]+(key.times[i+1]-key.times[i])*blend;
    ride.mixer.setTime(Math.min(ride.clip.duration-.001,ride.elapsed));
    return ride.distance>=total;
  }
  function ccsCoasterAudio(){
    const context=_i();
    if(!context)return null;
    const gain=context.createGain();gain.gain.value=0;gain.connect(context.destination);
    const buffer=context.createBuffer(1,context.sampleRate,context.sampleRate);
    const wave=buffer.getChannelData(0);
    for(let i=0;i<wave.length;i++)wave[i]=Math.random()*2-1;
    const wind=context.createBufferSource(), filter=context.createBiquadFilter();
    wind.buffer=buffer;wind.loop=true;filter.type="lowpass";filter.frequency.value=390;
    wind.connect(filter).connect(gain);wind.start();
    const rail=context.createOscillator(), motor=context.createGain();
    rail.type="triangle";rail.frequency.value=36;motor.gain.value=.20;
    rail.connect(motor).connect(gain);rail.start();
    return {context,gain,filter,rail,sources:[wind,rail],clickTime:0};
  }
  function ccsCoasterAudioTick(ride,dt){
    const {context,gain,filter,rail}=ride.audio, now=context.currentTime;
    ride.vehicle.getWorldPosition(ride.audioPosition);
    const speed=Math.min(25,ride.audioPosition.distanceTo(ride.lastPosition)/Math.max(.001,dt));
    const climbing=ride.audioPosition.y>ride.lastPosition.y+.006;
    ride.lastPosition.copy(ride.audioPosition);
    gain.gain.setTargetAtTime(.036+speed*.007,now,.08);
    filter.frequency.setTargetAtTime(380+speed*114,now,.10);
    rail.frequency.setTargetAtTime(33+speed*5,now,.10);
    if(now<ride.audio.clickTime)return;
    ride.audio.clickTime=now+(climbing?.23:Math.max(.07,.43/(1+speed*.11)));
    const tick=context.createOscillator(), envelope=context.createGain();
    tick.type="triangle";tick.frequency.setValueAtTime(climbing?580:325,now);
    tick.frequency.exponentialRampToValueAtTime(92,now+.043);
    envelope.gain.setValueAtTime(climbing?.055:.035,now);envelope.gain.exponentialRampToValueAtTime(.001,now+.055);
    tick.connect(envelope).connect(gain);tick.start(now);tick.stop(now+.065);
  }
