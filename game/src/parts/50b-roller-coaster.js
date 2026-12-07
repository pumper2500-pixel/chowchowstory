  var ccsCoaster=null;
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
      root.position.set(xt.x,0,xt.z-43);
      model.scale.setScalar(scale);root.add(model);
      const rider=new H(), seat=new H(0,.58,.38);
      model.traverse(mesh=>{
        if(mesh.isMesh){
          mesh.visible=mesh.name!=="Object_5" && mesh.name!=="Object_12";
          mesh.castShadow=mesh.visible;mesh.receiveShadow=true;
        }
      });
      const mixer=new dr(model);
      mixer.clipAction(clip).play();
      const key=clip.tracks.find(track=>track.name.endsWith(".position"));
      if(!key)throw Error("Missing coaster path");
      const path=[];
      // Sample by distance, keeping light spacing consistent on the lift and the drop.
      let previous=new H(...key.values.slice(0,3)),distance=0;
      for(let i=1;i<key.times.length;i++){
        const next=new H(...key.values.slice(i*3,i*3+3));
        const length=next.distanceTo(previous);
        distance+=length;
        if(distance>=.31){path.push(next.clone());distance=0;}
        previous=next;
      }
      const xyz=[], pattern=[];
      for(let i=0;i<path.length;i++)for(const side of [-1,1]){
        const p=path[i];xyz.push(p.x+side*.88,p.y-.18,p.z);
        pattern.push({angle:i/path.length*Math.PI*2,side});
      }
      const geo=new qe(), colors=new Je(new Float32Array(xyz.length),3);
      geo.setAttribute("position",new Fe(xyz,3));geo.setAttribute("color",colors);
      const texture=ss(32,32,ctx=>{
        const halo=ctx.createRadialGradient(16,16,0,16,16,16);
        halo.addColorStop(0,"white");halo.addColorStop(.23,"#fff");halo.addColorStop(1,"#fff0");
        ctx.fillStyle=halo;ctx.fillRect(0,0,32,32);
      });
      const rgb=[];
      for(const [size,opacity] of [[.20,.95],[.51,.24]]){
        const lights=new bs(geo,new ls({size,map:texture,vertexColors:true,transparent:true,opacity,depthWrite:false,blending:$i,toneMapped:false}));
        lights.name="Coaster RGB";lights.visible=false;model.add(lights);rgb.push(lights);
      }
      const booth=new J();booth.position.set(root.position.x+4.5,0,root.position.z+21.8);K.add(booth);
      const navy=Ae(0x253954,.54), coral=Ae(0xe76748,.62), cream=Ae(0xffdfa2,.54);
      const block=(w,h,d,r,material,x,y,z)=>ccsRoundedMesh(booth,w,h,d,r,material,x,y,z);
      block(2.42,.78,1.45,.13,navy,0,.41,0);
      block(2.54,.12,1.62,.05,cream,0,.85,0);
      for(const x of [-1.11,1.11])for(const z of [-.59,.59])block(.12,1.39,.12,.046,navy,x,1.52,z);
      block(2.71,.28,1.83,.12,coral,0,2.25,0);
      ccsDesignSign(booth,"รถไฟเหาะ · THE FALL",2.5,.35,0,2.23,.936,0x253954,0xffdfa2,0,.55);
      ccsDesignSign(booth,"ตั๋ว 50 💰",1.57,.33,0,.46,.747,0xb44b33,0xffdfa2);
      const lamp=new En(0xffd8ac,0,8,1.5);lamp.position.set(0,2.04,.36);booth.add(lamp);H0.push({l:lamp,on:7});
      const gate=booth.position.clone().add(new H(0,0,1.55));
      pt.push({x:booth.position.x,z:booth.position.z,hw:1.23,hd:.77});
      pt.push({x:root.position.x,z:root.position.z-3.3,hw:3.65,hd:24.8});
      K.add(root);
      mixer.setTime(0);
      ccsCoaster={root,model,mixer,clip,vehicle,gate,seat,rider,rgb,colors,pattern,riding:false,elapsed:0};
    }catch(error){console.warn("Coaster asset",error);}
  }
  function ccsCoasterStart(){
    const ride=ccsCoaster;
    if(!ride||ride.riding||ccsRide||Se||ho||j.sleeping||Le[0].pos.distanceTo(ride.gate)>2.3)return;
    if(z.money<CCS_COASTER_PRICE)return void De("ตั๋วรถไฟเหาะราคา 50 💰",2000);
    z.money-=CCS_COASTER_PRICE;
    ride.riding=true;ride.elapsed=0;
    j.yaw=.28;j.pitch=.32;j.vy=0;
    c0.set(0,0,0);
    for(const dog of Le.slice(1))if(dog.found){dog.rideHide=true;dog.rig.root.visible=false;}
    ke("coin");Ei();_t(z);
    De("🎢 ขึ้นรถแล้ว! ลากจอหมุนกล้อง ลงอัตโนมัติเมื่อกลับถึงสถานี",4200);
  }
  function ccsCoasterTick(dt,time){
    const ride=ccsCoaster;
    if(!ride)return;
    const night=j.time>.79||j.time<.21;
    for(const lights of ride.rgb)lights.visible=night;
    if(night){
      const mode=Math.floor(time/10)%ccsWheelPatterns.length,color=ccsFWC??(ccsFWC=new ae());
      ride.pattern.forEach(({angle,side},i)=>ccsWheelColor(color,mode,angle,angle/6.283,side+1,time).toArray(ride.colors.array,i*3));
      ride.colors.needsUpdate=true;
    }
    if(!ride.riding)return;
    ride.elapsed=Math.min(ride.clip.duration,ride.elapsed+dt*3.8);
    ride.mixer.setTime(Math.min(ride.clip.duration-.001,ride.elapsed));
    if(ride.elapsed<ride.clip.duration)return;
    ride.mixer.setTime(0);ride.riding=false;
    const dog=Le[0];dog.pos.copy(ride.gate).add(new H(0,0,1.0));
    j.jy=0;j.gy=b4(dog.pos.x,dog.pos.z);j.vy=0;
    for(const pet of Le.slice(1))if(pet.rideHide){pet.rideHide=false;pet.rig.root.visible=true;pet.pos.copy(ride.gate).add(new H(1,0,1.4));}
    De("🎢 กลับถึงสถานีแล้ว",2400);
  }
  function ccsCoasterStep(dog){
    const ride=ccsCoaster;
    ride.vehicle.localToWorld(ride.rider.copy(ride.seat));
    const {x,y,z}=ride.rider;
    dog.pos.set(x,0,z);
    j.jy=y-x4(dog.pos,dog.rig.yaw,b4);j.vy=0;dog.spd=0;
    const forward=ride.vehicle.localToWorld(new H(0,0,-1)).sub(ride.vehicle.getWorldPosition(new H()));
    dog.dir=Math.atan2(forward.x,forward.z);
  }
  function ccsCoasterCamera(){
    const {x,y,z}=ccsCoaster.rider, radius=4.6, flat=Math.cos(j.pitch)*radius;
    Lt.position.set(x+Math.sin(j.yaw)*flat,y+1.1+Math.sin(j.pitch)*radius,z+Math.cos(j.yaw)*flat);
    Lt.lookAt(x,y+.45,z);
  }
