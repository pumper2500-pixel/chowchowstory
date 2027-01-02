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
  // Back posts overlap the panel and reach the ground, even at uneven counters.
  function stand405(board,width,height,depth){
    board.name="closed406";
    const wood=Ae(0x533425,.81), trim=Ae(0xb18a50,.62);
    const floor=-board.position.y, top=height*.34, back=-depth/2-.035;
    for(const x of [-width*.39,width*.39]){
      board.add(tt(.083,top-floor,.095,wood,x,(top+floor)/2,back));
      board.add(tt(.16,.09,.37,wood,x,floor+.035,back));
      board.add(tt(.095,.045,.105,trim,x,-height/2-.06,back));
    }
  }
  // v406: จุดตั้งป้ายปิดร้าน = หน้าร้านฝั่งที่คนเดินเข้ามา หันหน้าออกหาคน
  //   เดิมใช้จุดยืนคนขายหรือจุดสั่งของเป็นที่ตั้งป้าย ป้ายคาเฟ่เลยหันเข้าเคาน์เตอร์ ป้ายซุ้มเครื่องเล่นไปอยู่ในตัวซุ้ม
  function board403(owner,key,at,yaw=0){
    if(!at)return;
    if(!owner.closed403){
      const b=owner.closed403=new J(),fmt=n=>String(Math.floor(n)).padStart(2,"0")+(n%1?":30":":00");
      b.position.set(at.x,1.04,at.z);b.rotation.y=yaw;
      b.add(tt(1.62,.62,.078,Ae(0x382321,.77),0,0,0));
      stand405(b,1.62,.62,.078);
      ccsDesignSign(b,"ปิดร้าน",1.53,.32,0,.109,.045,0x962e24,0xffefcb);
      ccsDesignSign(b,shifts403[key].map(fmt).join(" – "),1.53,.19,0,-.16,.045,0x382321,0xffefcb);
      K.add(b);
    }
    owner.closed403.visible=!Se&&!day403(key);
  }
  // v406: ทิศประจำจุดทำงานของคนขายคนนั้น (ซุ้มนอกบ้าน = ทะเบียนคนขาย · ในร้าน = ทิศหลังเคาน์เตอร์)
  function face406(r){
    const stall=y0.find(s=>s.rig===r);
    if(stall)return stall.yaw;
    const shop=zn.find(s=>s.keeper===r);
    return shop?shop.inside.keeperYaw??0:r.yaw??0;
  }
  // Keep the original skeleton and local transform when returning to the counter.
  function shift403(r,key,door,id,dt){
    if(!r?.root?.parent)return;
    const obj=r.root,h=Math.round(j.time%1*24*1e9)/1e9%24,[a,b]=shifts403[key],before=(a-h+24)%24,after=(h-b+24)%24;
    const working=day403(key,h),s=r.shift403??={parent:obj.parent,p:obj.position.clone(),q:obj.quaternion.clone(),yaw:face406(r),scale:obj.scale.clone()};
    if(working){
      if(r.trip403){
        s.parent.add(obj);obj.position.copy(s.p);obj.scale.copy(s.scale);
        // v406: ตั้งทิศด้วยมุมหันตรง ๆ ไม่คืนจากควอเทอร์เนียน — หัน 180° จะถูกแปลงเป็นมุม (180°,0°,180°)
        //   พอระบบท่ายืนตั้งเฉพาะแกนตั้งทับลงไป คนขายเลยกลับหลังหันเข้าร้าน
        r.yaw=s.yaw;obj.rotation.set(0,s.yaw,0);
        obj.visible=true;r.trip403=false;s.state="work";
      }
      return;
    }
    if(!r.trip403){
      if(r.marketParts)harborFade(r,true,2);
      if(!s.at)s.p.copy(obj.position);s.yaw=face406(r);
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
  const farm403=[[94,-14],[94,-18],[101.6,-28],[101.6,-41.5],[109,-41.5],[109,-44.6,4],[109,-41.5],[115.3,-41.5],[115.3,-43.9,3],[115.3,-41.5],[101.6,-41.5],[101.8,-29,4],[94,-18]];
  // Safe lane between the eastern tent, log seats and the campfire.
  const rangerLane405=[[-69,15.8],[-71.8,15.8],[-71.9,18.8],[-68.16,18.8],[-68.77,24.81],[-68.16,26.5],[-68.51,28.60],[-67.98,15.8],[-67.98,17.92]];
  const rangerJobs405={
    logs:[0,0,6],welcome:[1,Math.PI,5],sweep:[2,0,8],
    lamp:[3,Math.PI/2,5],seat:[4,-Math.PI/2,6],table:[6,Math.PI/2-.5,8],
    rest:[5,-Math.PI/2,7]
  };
  function rangerKit405(r){
    const s={node:0,route:[0],speed:0,t:0,job:"logs",recent:[],pause:0,base:[],leaves:[],props:{},p:new H(),v:new H()};
    const part=(parent,w,h,d,c,x,y,z1)=>{
      const b=tt(w,h,d,Ae(c,.8),x,y,z1);parent.add(b);return b;
    };
    for(const key of ["sweep","cloth","cup","logs"]){
      const g=s.props[key]=new J();r.root.add(g);g.visible=false;
    }
    const {sweep,cloth,cup,logs}=s.props;
    part(sweep,.033,1.16,.033,0x905333,0,.58,0);
    part(sweep,.39,.14,.085,0xd2a35b,0,.07,0);
    part(sweep,.4,.045,.09,0x75421f,0,.154,0);
    part(cloth,.21,.036,.17,0x7acac3,0,0,0);
    part(cup,.116,.146,.116,0x26777b,0,0,0);
    part(cup,.126,.014,.126,0xffefcd,0,.068,0);
    const log=new R(new re(.085,.085,.68,12),Ae(0xaa6638,.85));
    log.rotation.z=Math.PI/2;logs.add(log);
    for(let i=0;i<8;i++){
      const b=part(K,.095,.014,.052,i%2?0xc69838:0x916b24,-72,.055,19.3);
      b.rotation.y=i;b.position.set(-71.9+.32*Math.cos(i*2),.055,19.32+.12*Math.sin(i*3));s.leaves.push(b);
    }
    // Lantern on a short timber bollard at the tent approach.
    part(K,.105,.95,.105,0x704126,-67.63,.475,18.8);
    s.light=part(K,.2,.27,.2,0xffdd96,-67.63,1.07,18.8);
    s.light.material=s.light.material.clone();s.light.material.emissive.setHex(0xffae40);
    part(K,.27,.06,.27,0x493323,-67.63,1.225,18.8);
    pt.push({x:-67.63,z:18.8,hw:.13,hd:.13});
    return s;
  }
  function rangerNext405(s){
    const hour=j.time%1*24,rain=co.cur.r>.12,night=hour>=18||hour<6;
    s.recent.unshift(s.job);s.recent.length=Math.min(3,s.recent.length);
    const choices=Object.keys(rangerJobs405).filter(k=>!s.recent.includes(k)&&
      (k!=="sweep"||s.leaves.some(b=>b.visible))&&!(rain&&["sweep","table","seat"].includes(k))&&(k!=="lamp"||night||hour<8||rain));
    s.job=choices[Math.floor(Math.random()*choices.length)]??"welcome";
    if(!!s.lit!==night&&!s.recent.includes("lamp"))s.job="lamp";
    const dest=rangerJobs405[s.job][0],step=Math.sign(dest-s.node);
    // Bypass the entrance when approaching the woodpile along the tent side.
    if(s.node===0&&dest>=3)s.route.push(7,8,3);
    if(dest===0&&s.node>=3){
      for(let i=s.node;i>3;)s.route.push(--i);
      s.route.push(8,7,0);
    }else{
      for(let i=s.route.at(-1)??s.node;i!==dest;){i+=step;s.route.push(i)}
    }
    s.t=0;
  }
  function ranger405(dt){
    const r=CMP.rig,p=CMP.npc;if(!r||!p||Se)return;
    r.trip403=true;
    const s=r.ranger405??=rangerKit405(r),o=r.root,player=Le[0]?.pos;
    dt=Math.min(.1,dt);
    // Restore the unmodified mixer pose before layering the next task.
    for(const [b,q] of s.base)b.quaternion.copy(q);
    s.base.length=0;
    for(const g of Object.values(s.props))g.visible=false;
    const hour=j.time%1*24,night=hour>=18||hour<6;
    s.light.material.emissiveIntensity=s.lit?1.25:0;
    s.pause-=dt;
    if(s.job!=="sweep"&&co.cur.r<.12){
      s.nextLeaf=(s.nextLeaf??12)-dt;
      if(s.nextLeaf<=0){
        const i=s.leaves.findIndex(b=>!b.visible);
        if(i>=0){
          const leaf=s.leaves[i];leaf.visible=true;
          leaf.position.set(-71.9+.32*Math.cos(i*2),.055,19.32+.12*Math.sin(i*3));
        }
        s.nextLeaf=4+Math.random()*4;
      }
    }
    if(!player)s.greet=0;
    if(player&&s.pause<=0&&s.route.length&&Math.hypot(player.x-p.x,player.z-p.z)<2.3){
      s.greet=2.9;s.pause=34;
    }
    const greeting=s.greet>0,job=greeting?"welcome":s.job;
    const [,face,length]=rangerJobs405[job];
    let yaw=face,working=!s.route.length||greeting;
    if(greeting){s.greet-=dt;yaw=Math.atan2(player.x-p.x,player.z-p.z)}
    if(!working){
      const [x,z1]=rangerLane405[s.route[0]],dx=x-p.x,dz=z1-p.z,d=Math.hypot(dx,dz);
      yaw=Math.atan2(dx,dz);
      const turn=Math.max(0,Math.cos(yaw-r.yaw)),speed=Math.min(1.32,d*3+.16)*turn;
      s.speed+=(speed-s.speed)*(1-Math.exp(-8*dt));
      if(d<.035){s.node=s.route.shift();s.speed=0}
      else p.addScaledVector(s.v.set(dx,0,dz),Math.min(1,s.speed*dt/d));
    }else s.speed=0;
    o.position.copy(p);Qi(r,dt,s.speed,yaw);
    if(!working)return;
    const t=greeting?2.9-s.greet:(s.t+=dt),dur=greeting?2.9:length;
    const ease=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)};
    const w=ease(t/.68)*ease((dur-t)/.68),wave=Math.sin(t*4.3),reach=.5-.5*Math.cos(t*3.1);
    const bones=ccsBandFind(r);
    for(const b of [bones.LeftArm,bones.RightArm,bones.LeftForeArm,bones.RightForeArm,bones.Head,bones.Spine1])
      if(b)s.base.push([b,b.quaternion.clone()]);
    const bend=job==="table"||job==="seat"||job==="logs";
    if(bones.Spine1)bones.Spine1.rotateX(w*(bend?.62+.09*reach:job==="sweep"?.17:.035));
    if(bones.Head)bones.Head.rotateX(w*(bend?.18:job==="welcome"?wave*.06:.1));
    o.updateMatrixWorld(true);
    const hand=(side,x,y,z1)=>{
      const target=o.localToWorld(s.p.set(x,y,z1)),pole=s.v.set(side==="Right"?-.65:.65,-1,-.38).applyQuaternion(o.quaternion);
      ccsBandArm(r,side,target,pole,w);
      const b=bones[side+"HandProp"]??bones[side+"Hand"];
      return b?o.worldToLocal(b.getWorldPosition(s.p)):s.p.set(x,y,z1);
    };
    const right=(x,y,z1)=>hand("Right",x,y,z1);
    if(job==="sweep"){
      const b=s.props.sweep;b.visible=w>.01;
      const tip=.37*wave,grip=right(-.11+tip*.36,.7,.33);
      b.position.set(tip,.047,.51+.09*reach);
      b.quaternion.setFromUnitVectors(s.v.set(0,1,0),grip.sub(b.position).normalize());
      const top=s.p.set(0,.91,0).applyQuaternion(b.quaternion).add(b.position);
      hand("Left",top.x,top.y,top.z);
      s.leaves.forEach((leaf,i)=>{
        const f=ease((t-1-i*.54)/1.2);if(f>=1)leaf.visible=false;
        leaf.position.set(-71.9+.32*Math.cos(i*2)+.61*f,.055+.095*Math.sin(Math.PI*f),19.32+.12*Math.sin(i*3)+.19*f);
      });
    }else if(job==="table"||job==="seat"){
      const h=job==="table"?.666:.537,d=job==="table"?.55:.5;
      const cloth=s.props.cloth;cloth.visible=w>.01;
      const swipe=-.08+.16*wave;
      cloth.position.copy(right(swipe,h+.055,d+.06*reach));
      cloth.position.lerp(s.p.set(swipe,h,d+.06*reach),w);
      hand("Left",.23,.78,.31);
    }else if(job==="logs"){
      const log=s.props.logs;log.visible=w>.01;
      const lift=.16*reach;
      log.position.copy(right(-.21,.62+lift,.41));
      log.position.add(hand("Left",.21,.62+lift,.41)).multiplyScalar(.5);
      log.rotation.y=.16*wave;
    }else if(job==="lamp"){
      right(-.06,1.02+.07*wave,.43);
      if(t>2)s.lit=night;
    }else if(job==="rest"){
      const cup=s.props.cup;cup.visible=w>.01;
      const sip=ease((t-1.3)/1.5)*ease((dur-1.3-t)/1.5);
      cup.position.copy(right(-.22+.16*sip,.81+.4*sip,.3));
      cup.rotation.x=-.61*sip;
    }else right(-.37+.12*wave,1.27+.06*reach,.19);
    for(const g of Object.values(s.props))if(g.visible)g.scale.setScalar(Math.min(1,w*3));
    if(!greeting&&t>=dur)rangerNext405(s);
  }
  function duty403(r,at,path,dt){
    if(!r||!at)return;
    r.trip403=true;
    const o=r.root,s=r.duty403??={i:0,t:0,yaw:0};
    const [x,z1,wait=0]=path[s.i],dx=x-at.x,dz=z1-at.z,l=Math.hypot(dx,dz);
    if(!s.tool){
      const tool=s.tool=new J();
      tool.add(tt(.035,1.08,.035,Ae(0x925322,.8),0,0,0));
      tool.add(tt(.22,.17,.12,Ae(0x757984,.85),0,-.53,0));
      o.add(tool);tool.position.set(.31,.62,.27);
    }
    {
      if(!s.sack){
        const sack=s.sack=tt(.37,.32,.29,Ae(0xd7ae69,.88),0,.72,.32);o.add(sack);sack.visible=false;
        const trough=new J();K.add(trough);trough.position.set(102.95,0,-29);
        frmTrough(trough);
        s.feed=tt(.34,.16,1.72,bnM.grain,0,.34,0);trough.add(s.feed);
        pt.push({x:102.95,z:-29,hw:.35,hd:1.0});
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
      board403(shop,shop.def.id,{x:shop.door.x,z:shop.door.z+.35});
      shift403(shop.keeper,shop.def.id,shop.door,1,dt);
    }
    if(GLF.at)board403(GLF,"golf",{x:87.75,z:13.62},Math.PI/2);shift403(GLF.worker,"golf",GLF.at,5,dt);
    for(const s of y0)if(s.booth403){
      // ซุ้มตั๋วลึกและมีชั้นวางยื่น: ตั้งป้ายพ้นขอบแท่นออกมา ไม่ใช่ตรงตัวคนขาย
      board403(s,"rides",{x:s.at.x,z:s.at.z+Math.cos(s.yaw)*(s.yaw?1.42:1.62)},s.yaw);shift403(s.rig,"rides",s.at,s.yaw?2:1,dt);
    }
    for(const shop of zn)if(["grocery","clinic"].includes(shop.def.id))relief403(shop,dt);
    shift403(surfBooth403.rig,"surf",null,8,dt);
    if(CAF.at)board403(CAF,"cafe",{x:cfX(-2.45),z:cfZ(CAF.D+.80)},.18);   // ข้างทางเข้าลาน หันหาถนน
    if(RMN.door)board403(RMN,"ramen",{x:RMN.door.x,z:RMN.door.z+.10});
    if(surfBooth403.rig)board403(surfBooth403,"surf",{x:surfBooth403.x,z:surfBooth403.z-1.85},Math.PI);
    shift403(CAF.sv?.rig,"cafe",CAF.at,1,dt);shift403(CAF.rig,"cafe",CAF.at,2,dt);shift403(RMN.rig,"ramen",RMN.door,3,dt);
    shift403(ccsTRNpc?.rig,"trainer",ccsTRNpc?.pos,4,dt);
    shift403(harbor.uncle,"sea",null,5,dt);
    harbor.notes.forEach((r,i)=>shift403(r,"night",null,i,dt));
    shift403(md,"bread",ni,6,dt);shift403(nA,"grill",fn,7,dt);
    duty403(FRM.worker,FRM.npcAt,farm403,dt);ranger405(dt);
  }
  const surfBooth403={x:8.6,z:Rt-10.6};
  function surfBuild403(){
    const {x,z:cz}=surfBooth403,g=new J(),parts=[],oak=0x985833,cream=0xffebc7,sea=0x137779,walnut=0x573326;
    g.position.set(x,0,cz);
    // Find the first raised paving across the approach before adding our own tiles.
    let edge=54;
    for(let p=cz-2.9;p>cz-12;p-=.125){
      if([-.56,0,.56].every(a=>ccsSurfY(x+a,p)>.012)){edge=p;break}
    }
    const box=(w,h,d,c,a,b,e,rx=0,rz=0)=>parts.push([w,h,d,c,a,b,e,rx,rz]);
    const start=edge-cz,end=-1.05,rows=Math.ceil((end-start)/.46),step=(end-start)/rows;
    for(let i=0;i<rows;i++){
      const apron=i>=rows-Math.ceil(1.75/step),n=apron?12:5;
      for(let k=0;k<n;k++)box(.425,.059,step-.009,[0xd4b394,0xe5caac,0xeed5b6][(i*5+k*7)%3],(k-2)*.434,.009,start+(i+.5)*step);
      for(const a of [-1.14,(n-3)*.434+.27])box(.1,.064,step-.006,0xae694b,a,.009,start+(i+.5)*step);
    }
    // Solid subbase masks grass between paving joints.
    g.add(tt(2.32,.045,end-start,Ae(0x967864,.92),0,0,(start+end)/2));
    g.add(tt(3.04,.044,1.74,Ae(0x967864,.92),2.68,0,end-.87));
    box(2.86,.14,2.1,oak,0,.07,0);
    box(2.56,.19,1.53,walnut,0,.235,.23);
    box(2.63,2.12,.12,cream,0,1.19,.93);
    for(const s of [-1,1]){
      for(const a of [-.9,.9]){
        box(.135,2.3,.135,oak,s*1.3,1.25,a);
        box(.18,.24,.18,walnut,s*1.3,.23,a);
      }
      box(.105,.73,1.86,cream,s*1.3,.51,0);
      box(.15,.075,1.94,oak,s*1.3,.91,0);
      box(.14,1.25,.07,oak,s*.98,1.53,.82);
      box(.13,.12,2.69,walnut,s*1.47,2.3,0);
      const angle=-s*.49;
      box(1.8,.099,2.69,oak,s*.785,2.75,0,0,angle);
      for(let i=0;i<15;i++)box(1.8,.126,.151,[0xc66240,0xb95136,0xd77a4d][i%3],s*.81,2.83,i*.18-1.26,0,angle);
      box(1.82,.14,.11,cream,s*.8,2.77,-1.395,0,angle);
      box(.05,.46,.05,walnut,s*1.14,2.08,-1.12);
      box(.16,.21,.16,0xffce75,s*1.14,1.86,-1.12);
      for(const b of [1.74,1.98])box(.21,.04,.21,walnut,s*1.14,b,-1.12);
    }
    box(.2,.15,2.84,0x9e442c,0,3.275,0);
    for(let i=0;i<10;i++)box(2.92-.285*i,.082,.15,cream,0,2.375+.08*i,-1.19);
    box(2.88,.15,2.64,oak,0,2.3,0);
    box(2.21,.48,.11,sea,0,2.45,-1.36);
    ccsDesignSign(g,"ตั๋วโต้คลื่น",2.09,.39,0,2.45,-1.422,sea,cream,Math.PI);
    for(let i=-6;i<=6;i++)box(.19,.68,.16,i%2?0x188384:sea,i*.196,.5,-.91);
    box(2.84,.095,.52,oak,0,.885,-.89);
    box(2.73,.095,.18,walnut,0,.19,-.92);
    box(1.69,.41,.1,walnut,0,.54,-1.025);
    ccsDesignSign(g,"50 เหรียญ • 08:00–24:00",1.6,.34,0,.54,-1.082,walnut,cream,Math.PI);
    for(let i=0;i<5;i++)box(.25,.016,.15,0xfabe59,.73,.94+i*.016,-.91);
    box(.34,.15,.25,walnut,-.78,1.007,-.85);
    box(.29,.19,.05,0x203c45,-.78,1.15,-.84,-.24);
    const batch=new di(new ee(),Ae(0xffffff,.79),parts.length),o=new J();
    parts.forEach(([w,h,d,c,a,b,e,rx,rz],i)=>{
      o.position.set(a,b,e);o.rotation.set(rx,0,rz);o.scale.set(w,h,d);o.updateMatrix();
      batch.setMatrixAt(i,o.matrix);batch.setColorAt(i,new ae(c));
    });
    batch.castShadow=batch.receiveShadow=true;g.add(batch);K.add(g);
    pt.push({x,z:cz,hw:1.43,hd:1.14});
    const r=Ic(Sh[1]),at=new H(x,.33,cz-.17);
    K.add(r.root);r.root.position.copy(at);r.yaw=r.root.rotation.y=Math.PI;
    y0.push({rig:r,at,yaw:Math.PI,frontOnly:true,t:5,moodT:3,happy:true,lines:["รับตั๋วแล้วเลือกบอร์ดข้างซุ้มได้เลย"]});
    surfBooth403.rig=r;
  }
  function surfBuy403(){
    if(z.surfTicket403)return De("มีตั๋วแล้ว ไปที่ชั้นบอร์ดข้างซุ้มได้เลย",3000);
    if(!day403("surf")||z.money<50)return De("ซุ้มเปิด 08:00–24:00 · ตั๋ว 50 เหรียญ",3000);
    z.money-=50;z.surfTicket403=true;Ei();_t(z);ke("coin");De("🎟 รับตั๋วแล้ว ไปเลือกบอร์ดข้างซุ้ม",3000);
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
