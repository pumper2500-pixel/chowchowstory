  const shifts403 = {
    rides:[8,24],morning:[8,20],overnight:[20,8],surf:[8,24],petshop:[8,24],groom:[8,24],gym:[5,24],golf:[8,1],cafe:[7.5,22.5],ramen:[7.5,23],
    trainer:[8,19],night:[18,24],sea:[9,18],bread:[7,18],grill:[10,22]
  };
  function day403(key,h=j.time%1*24){
    h=Math.round(h*1e9)/1e9%24;
    const pair=shifts403[key];
    if(!pair)return true;
    const [a,b]=pair;
    return a<b?h>=a&&h<b:h>=a||h<b;
  }
  function board403(owner,key,at,yaw=0){
    if(!at)return;
    if(!owner.closed403){
      const b=owner.closed403=new J(),fmt=n=>String(Math.floor(n)).padStart(2,"0")+(n%1?":30":":00");
      b.position.set(at.x+.25*Math.sin(yaw),1.38,at.z+.25*Math.cos(yaw));b.rotation.y=yaw;
      b.add(tt(1.62,.62,.078,Ae(0x382321,.77),0,0,0));
      ccsDesignSign(b,"ปิดร้าน",1.53,.32,0,.109,.045,0x962e24,0xffefcb);
      ccsDesignSign(b,shifts403[key].map(fmt).join(" – "),1.53,.19,0,-.16,.045,0x382321,0xffefcb);
      K.add(b);
    }
    owner.closed403.visible=!Se&&!day403(key);
  }
  // Keep the original skeleton and local transform when returning to the counter.
  function shift403(r,key,door,id,dt){
    if(!r?.root?.parent)return;
    const obj=r.root,h=Math.round(j.time%1*24*1e9)/1e9%24,[a,b]=shifts403[key],before=(a-h+24)%24,after=(h-b+24)%24;
    const working=day403(key,h),s=r.shift403??={parent:obj.parent,p:obj.position.clone(),q:obj.quaternion.clone(),scale:obj.scale.clone()};
    if(working){
      if(r.trip403){
        s.parent.add(obj);obj.position.copy(s.p);obj.quaternion.copy(s.q);obj.scale.copy(s.scale);
        obj.visible=true;r.trip403=false;s.state="work";
      }
      return;
    }
    if(!r.trip403){
      if(r.marketParts)harborFade(r,true,2);
      s.p.copy(obj.position);s.q.copy(obj.quaternion);
      s.dest=door?.clone()??obj.getWorldPosition(new H());s.dest.y=0;
      K.attach(obj);r.trip403=true;
    }
    const span=1.15-id%3*.06;
    if(before>span&&after>=span){obj.visible=false;s.state="sleep";return}
    if(!s.path){
      const home=new H([-31,-15.4,.2][id%3],0,-60),street=home.clone().setZ(-56.96);
      const path=[home,street,...(dl(street,s.dest)??[]),s.dest];
      let total=0;s.path=[];
      for(let i=1;i<path.length;i++){
        const p=path[i-1],q=path[i],l=Math.hypot(q.x-p.x,q.z-p.z);
        if(l>.001)s.path.push({p,q,l,start:total,end:total+=l});
      }
      s.len=total;
    }
    const out=before<=span,d=s.len*(1-(out?before:after)/span),seg=s.path.find(v=>v.end>=d)??s.path.at(-1);
    s.state=out?"toWork":"toHome";obj.visible=!Se;
    const {p,q,start,l}=seg,u=(d-start)/l,yaw=Math.atan2(q.x-p.x,q.z-p.z)+(out?0:Math.PI);
    obj.position.set(p.x+(q.x-p.x)*u,.035,p.z+(q.z-p.z)*u);
    obj.rotation.set(0,yaw,0);if(!Se)Qi(r,dt,1.65,yaw);
  }
  const farm403=[[94,-14],[94,-18],[102,-28],[102,-42.4],[109,-42.4],[109,-46,4],[109,-42.4],[116,-42.4],[116,-44,3],[116,-42.4],[102,-42.4],[102,-29,4],[94,-18]];
  const camp403=[[-69,16,3],[-71.9,16],[-72,19,4],[-72,21.8],[-72,22.6,3],[-72,20],[-74,18,4],[-72,16],[-69,15.6]];
  function duty403(r,at,path,dt){
    if(!r||!at)return;
    r.trip403=true;
    const o=r.root,s=r.duty403??={i:0,t:0,yaw:0};
    const [x,z1,wait=0]=path[s.i],dx=x-at.x,dz=z1-at.z,l=Math.hypot(dx,dz);
    if(!s.tool){
      const broom=path===camp403,tool=s.tool=new J();
      tool.add(tt(.035,1.08,.035,Ae(0x925322,.8),0,0,0));
      tool.add(tt(broom?.39:.22,.17,.12,Ae(broom?0xd9aa58:0x757984,.85),0,-.53,0));
      o.add(tool);tool.position.set(.31,.62,.27);
    }
    if(path===camp403){
      const leaves=s.leaves??=Array.from({length:7},(_,i)=>{
        const leaf=tt(.095,.014,.045,Ae(i%2?0xc69838:0x916b24,.9),-72+.37*Math.cos(i*2),.061,19.4+.21*Math.sin(i*3));
        leaf.rotation.y=i;K.add(leaf);return leaf;
      });
      if(s.i===2&&s.t>0)for(let i=0;i<leaves.length;i++)leaves[i].visible=s.t<(i+1)*.45;
      if(s.i===7)for(const leaf of leaves)leaf.visible=true;
    }else{
      if(!s.sack){
        const sack=s.sack=tt(.37,.32,.29,Ae(0xd7ae69,.88),0,.72,.32);o.add(sack);sack.visible=false;
        const trough=new J();K.add(trough);trough.position.set(102.95,0,-29);
        trough.add(tt(.68,.38,1.58,Ae(0x83492c,.8),0,.19,0));
        s.feed=tt(.58,.22,1.46,Ae(0xd6ac4b,.92),0,.32,0);trough.add(s.feed);
        pt.push({x:102.95,z:-29,hw:.35,hd:.8});
      }
      if(s.i===8&&s.t>1)s.sack.visible=true;
      if(s.i===11&&s.t>0){
        s.yaw=Math.PI/2;s.feed.scale.y=Math.min(1.5,.2+s.t*.6);
        s.sack.rotation.x=Math.sin(s.t*.9);
        if(s.t>3.4)s.sack.visible=false;
      }else s.feed.scale.y=Math.max(.2,s.feed.scale.y-dt*.024);
    }
    if(l>.025){
      const u=Math.min(1,1.18*dt/l);at.x+=dx*u;at.z+=dz*u;s.yaw=Math.atan2(dx,dz);
    }else if((s.t+=dt)>=wait){s.i=(s.i+1)%path.length;s.t=0}
    o.position.copy(at);o.rotation.set(0,s.yaw,0,"YXZ");Qi(r,dt,l>.025?1.18:0,s.yaw);
    s.tool.visible=s.t>0&&!s.sack?.visible;s.tool.rotation.x=-.38+.35*Math.sin(s.t*5);
    if(s.t)o.rotation.x=.15+.08*Math.sin(s.t*5);
  }
  function town403(dt){
    for(const shop of zn)if(shifts403[shop.def.id]){
      board403(shop,shop.def.id,shop.door);
      shift403(shop.keeper,shop.def.id,shop.door,1,dt);
    }
    board403(GLF,"golf",GLF.at,Math.PI/2);shift403(GLF.worker,"golf",GLF.at,5,dt);
    for(const s of y0)if(s.booth403){
      board403(s,"rides",s.at,s.yaw);shift403(s.rig,"rides",s.at,s.yaw?2:1,dt);
    }
    for(const shop of zn)if(["grocery","clinic"].includes(shop.def.id))relief403(shop,dt);
    shift403(surfBooth403.rig,"surf",null,8,dt);
    board403(CAF,"cafe",CAF.at,Math.PI);board403(RMN,"ramen",RMN.door);
    shift403(CAF.sv?.rig,"cafe",CAF.at,1,dt);shift403(CAF.rig,"cafe",CAF.at,2,dt);shift403(RMN.rig,"ramen",RMN.door,3,dt);
    shift403(ccsTRNpc?.rig,"trainer",ccsTRNpc?.pos,4,dt);
    shift403(harbor.uncle,"sea",null,5,dt);
    harbor.notes.forEach((r,i)=>shift403(r,"night",null,i,dt));
    shift403(md,"bread",ni,6,dt);shift403(nA,"grill",fn,7,dt);
    duty403(FRM.worker,FRM.npcAt,farm403,dt);duty403(CMP.rig,CMP.npc,camp403,dt);
  }
  const surfBooth403={x:8.6,z:Rt-10.6};
  function surfBuild403(){
    const {x,z:z1}=surfBooth403,g=new J();K.add(g);g.position.set(x,0,z1);
    const box=(w,h,d,c,a,b,e)=>g.add(tt(w,h,d,Ae(c,.72),a,b,e));
    box(2.4,.1,1.86,0x945c39,0,.05,0);
    for(const a of [-1,1])for(const e of [-.75,.75])box(.11,2.35,.11,0x895837,a,1.2,e);
    box(2,.86,.28,0x167878,0,.49,-.73);
    box(2.28,.09,.59,0xeab978,0,.96,-.74);
    for(let i=-5;i<=5;i++)box(.25,.17,2.24,i%2?0xffefe0:0x109698,i*.25,2.37,0);
    box(2.38,.5,.12,0x164657,0,2.16,-1.1);
    ccsDesignSign(g,"อ่าวคลื่นใหญ่ • ตั๋วเซิร์ฟ 50",2.32,.42,0,2.16,-1.17,0x164657,0xffefbe,Math.PI);
    for(let i=0;i<5;i++)box(.24,.012,.13,0xffbe55,.72,1.02+i*.014,-.74);
    pt.push({x,z:z1,hw:1.21,hd:.97});
    const r=Ic(Sh[1]),at=new H(x,.1,z1);
    K.add(r.root);r.root.position.copy(at);r.root.rotation.y=Math.PI;
    y0.push({rig:r,at,yaw:Math.PI,t:5,moodT:3,happy:true,lines:["รับตั๋วแล้วไปเลือกบอร์ดที่ชายหาดได้เลย"]});
    surfBooth403.rig=r;
  }
  function surfBuy403(){
    if(z.surfTicket403)return De("มีตั๋วแล้ว ไปที่ชั้นบอร์ดริมหาดได้เลย",3000);
    if(!day403("surf")||z.money<50)return De("ซุ้มเปิด 08:00–24:00 · ตั๋ว 50 เหรียญ",3000);
    z.money-=50;z.surfTicket403=true;Ei();_t(z);ke("coin");De("🎟 รับตั๋วแล้ว ไปเลือกบอร์ดริมหาด",3000);
  }
  // Reuse each worker's rig outdoors and at the counter. Each cashier needs
  // their own hand targets and bone bindings; only the equipment is shared.
  function relief403(shop,dt){
    const mart=shop.def.id==="grocery",a=shop.inside,M=shop.staff;
    if(!shop.roster403){
      const original=shop.keeper;
      const night=mr()?(mart
        ?mstRig(["Body_11","Ears_11","Male_Emotion_Happy_01","Hairstyle_Male_13","Shoe_Sneakers_02"],1.52,"นนท์")
        :Zr(["Body_09","Ears_09","Female_Emotion_Happy_02","Hairstyle_Female_04","Outwear_37","Pants_05","Shoe_Sneakers_02"],1.58))
        :Ic(Sh[mart?1:2]);
      const cash=M?.L[0];
      const other=cash?mstAct(night,cash.x,cash.z,cash.y,cash.yaw,a.group):null;
      night.root.position.copy(a.keeperSpot);night.root.visible=false;K.add(night.root);
      shop.roster403=[{r:original,key:"morning",cash},{r:night,key:"overnight",cash:other}];
    }
    const roster=shop.roster403,index=day403("morning")?0:1,next=roster[index];
    if(shop.keeper!==next.r){
      if(mart?(SV.on?.kind==="mart"||SV.go&&Se===a):!!ccsExam)return;
      if(mart){
        SV.seen.delete(shop.keeper);
        if(M)M.L[0]=next.cash;
      }else if(VET.w)VET.w.C=null;
      shop.keeper=next.r;shop.kClerk=null;
    }
    for(let i=0;i<2;i++){
      const {r,key}=roster[i];
      shift403(r,key,shop.door,i+(mart?0:1),dt);
      if(i===index)r.root.visible=true;
    }
  }
