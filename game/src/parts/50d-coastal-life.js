  async function ccsBoardwalkAsset(name){
    const response=await fetch("/farm/"+name+".glb.gz");
    if(!response.ok)throw Error(name+": "+response.status);
    const data=await new Response(response.body.pipeThrough(new DecompressionStream("gzip"))).arrayBuffer();
    return (await new s0().parseAsync(data,"")).scene;
  }
  const ccsBoardwalkModels=new Map();
  function ccsLoadBoardwalkArt(){
    for(const name of ["cat-food","sashimi-plate","winter-props","salmon-steak"]){   // v323: salmon-steak = แซลมอนสดแพ็กตอนคาบ/กิน
      ccsBoardwalkAsset(name).then(model=>{
        ccsBoardwalkModels.set(name,model);
        ccsTh.c.delete("w:dk:sashimi");
        if(name==="salmon-steak"){ccsTh.c.delete("w:dk:salmonpk");ccsTh.c.delete("f:dk:salmonpk");}
        if(name==="winter-props"&&ccsFestDeco?.id==="xmas")ccsWinterProps(ccsFestDeco);
      }).catch(e=>console.warn("Boardwalk art",e));
    }
  }
  function ccsFitBoardwalkArt(obj,size){
    const copy=obj.clone(true), wrap=new J();wrap.add(copy);
    const box=new mt().setFromObject(wrap,true), center=box.getCenter(new H());
    copy.position.sub(new H(center.x,box.min.y,center.z));
    wrap.scale.setScalar(size/Math.max(.001,...box.getSize(new H()).toArray()));
    return wrap;
  }
  function ccsWinterProps(fest){
    const model=ccsBoardwalkModels.get("winter-props");
    if(!model||!fest.artCenter||fest.artReady)return;
    fest.artReady=true;
    const c=fest.artCenter;
    for(const [part,size,x,z,turn] of [
      ["WBA_Character_Snowman",1.35,2.10,.66,-.3],["WBA_Prop_GiftBox_01",.42,-1.45,.86,.32],
      ["WBA_Prop_GiftBox_03",.34,-1.76,1.19,-.6],["WBA_Prop_GiftBox_04",.44,-1.22,1.34,.65]
    ]){
      const source=model.getObjectByName(part);
      if(!source)continue;
      const prop=ccsFitBoardwalkArt(source,size);
      prop.traverse(mesh=>{if(mesh.isMesh){mesh.geometry=mesh.geometry.clone();mesh.material=mesh.material.clone();}});
      prop.position.set(c.x+x,0,c.z+z);prop.rotation.y=turn;fest.g.add(prop);
    }
  }
  function ccsCatFoodShop(back){
    const price=25, owned=z.catFood??0;
    const item=ccsBoardwalkModels.get("cat-food");
    const preview=item?ccsThumb("cat-food",()=>ccsFitBoardwalkArt(item,.5)):"🐱";
    ccsBzNext={links:back&&typeof ccsBzPetLinks=="function"?ccsBzPetLinks("cat"):[]};
    item&&(CCS_BZ_MK.catfood=()=>ccsFitBoardwalkArt(item,.5));   // v335: ร้านเต็มจอ (แท็บของร้านสัตว์เลี้ยง)
    Gi("อาหารแมว",`<p>มี ${owned} ถุง · ${z.money} 💰</p><div class="row" data-dk="catfood"><span class="ic">${preview}</span><div><b>อาหารแมวสูตรปลา</b><small>25 💰 · เพิ่มความรักกับแมวตัวที่ป้อน</small></div><button id="buyCatFood" ${z.money<price?"disabled":""}>ซื้อ</button></div>${owned?'<button id="catCarry">คาบอาหารไปให้แมว</button>':""}<button id="catShopBack">กลับร้านสัตว์เลี้ยง</button>`);
    document.querySelector("#buyCatFood").onclick=()=>{
      if(z.money<price)return;
      z.money-=price;z.catFood=owned+1;ke("coin");Ei();_t(z);ccsCatFoodShop(back);
    };
    document.querySelector("#catShopBack").onclick=back;
    const carry=document.querySelector("#catCarry");
    if(carry)carry.onclick=()=>{if(ccsStartCatCarry())qs();};
  }
  function ccsCatFeedMenu(cat,greet){
    const value=z.catAffection?.[cat.n]??0;
    Gi("🐱 "+cat.n,`<p>ความรัก ${value}/100 · อาหารแมว ${z.catFood??0} ถุง</p><button id="catGreet">ทักทาย</button><button id="catFeed" ${(z.catFood>0||ccsHold?.k===CCS_CAT_PACK)&&value<100?"":"disabled"}>${ccsHold?.k===CCS_CAT_PACK?"ให้อาหาร":"คาบอาหารออกจากกระเป๋า"}</button>`);
    document.querySelector("#catGreet").onclick=()=>{qs();greet();};
    document.querySelector("#catFeed").onclick=()=>{
      if(ccsHold?.k===CCS_CAT_PACK)ccsDeliverCatFood(cat);
      else if(ccsStartCatCarry())qs();
    };
  }
  let ccsBeachTimer=15, ccsBeachVisitor=null;
  function ccsBeachLife(dt){
    if(!j.started||Se)return;
    if(!ccsBeachVisitor){
      ccsBeachTimer-=dt;
      if(ccsBeachTimer>0)return;
      ccsBeachTimer=8;
      const beach=Le[0].pos;
      if(beach.z<43)return;
      const candidates=wi.filter(n=>!n.boardwalk&&!n.shop&&!n.foodTrip&&n.seat===undefined&&n.pos.z>45&&n.pos.z<Rt-.5);
      if(!candidates.length)return;
      const npc=candidates[Math.random()*candidates.length|0];
      const activities=[["ชมทะเล",65],["เดินเล่นริมหาด",68.7],["เดินลุยน้ำตื้น",Rt+.55]];
      const [label,z]=activities[Math.random()*activities.length|0];
      const spot=Array.from({length:8},()=>new H(npc.pos.x+(Math.random()-.5)*16,0,z))
        .find(pos=>ccsLOS(npc.pos.x,npc.pos.z,pos.x,pos.z,.42,true,.65));
      if(!spot)return;
      npc.beachVisit=true;
      ccsBeachVisitor={npc,pos:npc.pos,spot,label,phase:"walk",time:0,start:npc.pos.clone()};
    }
    const activity=ccsBeachVisitor,npc=activity.npc;
    const goal=activity.phase==="return"?activity.start:activity.spot;
    const direction=goal.clone().sub(npc.pos).setY(0), distance=direction.length();
    if(activity.phase!=="relax"&&distance>.55){
      direction.divideScalar(distance);
      ccsSteerMove(activity,direction.x,direction.z,npc.pos.z>Rt-1?1.2:1.9,dt,.4,true);
      npc.pos.y=b4(npc.pos.x,npc.pos.z);npc.rig.root.position.copy(npc.pos);
      Qi(npc.rig,dt,1.3,activity.stA??0);return;
    }
    if(activity.phase==="walk"){
      activity.phase="relax";activity.time=8+Math.random()*10;
      if(Le[0].pos.distanceTo(npc.pos)<13)Ln(npc.pos.clone().setY(1.5),activity.label);
    }else if(activity.phase==="relax"){
      Qi(npc.rig,dt,0,0);activity.time-=dt;
      if(activity.time<=0)activity.phase="return";
    }else{
      npc.beachVisit=false;npc.path=g0(npc.pos);npc.target.copy(npc.path.shift()??npc.pos);
      ccsBeachVisitor=null;ccsBeachTimer=23+Math.random()*25;
    }
  }
