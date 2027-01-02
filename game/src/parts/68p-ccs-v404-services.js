  // Daily services. Routes use the town's centreline samples and clock (900s/day).
  const city404={mail:[],cars:[],routes:[],fleet:{},materials:new Map()};
  function goods404(){
    return z.supply404??={stock:0,filled:0,food:{},done:{}};
  }
  function once404(key,fn){
    const g=goods404(),day=[z.year,z.season,z.day].join(".");
    if(g.done[key]===day)return;
    fn(g);g.done[key]=day;
  }
  function used404(kind){
    const g=goods404();
    if(kind==="mart"){
      g.filled=Math.max(0,g.filled-1);
      const slots=zn.find(q=>q.def.id==="grocery")?.staff?.slots404;
      const unit=slots?.find(q=>q?.visible);if(unit)unit.visible=false;
    }
    else if(g.food[kind])g.food[kind]--;
  }
  function box404(g,c,w,h,d,x,y,b){
    const m=city404.materials;
    if(!m.has(c))m.set(c,Ae(c,.67));
    const o=tt(w,h,d,m.get(c),x,y,b);g.add(o);return o;
  }
  function group404(g,x=0,y=0,b=0){
    const a=new J();g.add(a);a.position.set(x,y,b);return a;
  }
  function parcel404(g,food=false){
    const p=group404(g);
    box404(p,food?0xb57939:0xd69551,.44,.26,.33,0,0,0);
    if(food){
      for(const s of [-1,1])box404(p,0xe2ac64,.47,.066,.04,0,.105,s*.17);
      for(let i=0;i<6;i++){
        const o=box404(p,[0xca3924,0x709c34,0xf29a25][i%3],.11,.11,.115,(i%3-1)*.13,.16,i<3?-.075:.075);o.rotation.y=i;
      }
    }else{
      box404(p,0xf7d294,.073,.266,.34,0,0,0);
      box404(p,0xfff8dc,.13,.09,.012,.11,.028,.17);
    }
    return p;
  }
  function van404(kind){
    const post=kind==="post",bin=kind==="bin",color=post?0xb91d30:bin?0x227864:0x185387;
    const g=group404(K),k=skKit(g),tires=[],doors=[],lamp= new X({color:0xffbe42,emissive:0xff8800});
    const b=(w,h,d,m,x,y,z1,r=.035)=>k.box(w,h,d,m,x,y,z1,{b:r});
    const paint=Ae(color,.6),white=Ae(0xfff6dd,.6),glass=skGlass(0x486477,.65);
    b(1.62,.24,4.12,"black",0,.43,0);
    b(1.77,.78,1.46,paint,0,.88,1.32,.105);
    b(1.66,.72,1.23,glass,0,1.54,1.24,.07);
    b(1.8,.14,1.44,white,0,1.96,1.23);
    b(1.8,.17,.16,"steel",0,.51,2.07);
    b(.83,.26,.05,"black",0,.85,2.06);
    for(let i=0;i<3;i++)b(.77,.023,.05,"steel",0,.77+.08*i,2.09,.005);
    b(1.83,1.76,2.62,bin?paint:white,0,1.44,-.78,.095);
    b(1.86,.2,2.61,bin?white:paint,0,.95,-.78);
    b(.39,.14,.22,lamp,0,2.1,1.23);
    for(const s of [-1,1]){
      for(const a of [.67,1.81])b(.07,.78,.085,paint,s*.817,1.55,a);
      b(.14,.22,.13,"black",s*.96,1.53,1.65);
      b(.34,.18,.07,HLM(),s*.59,.92,2.06);
      b(.14,.21,.05,Ae(0xbf231a,.55),s*.78,.75,-2.1);
      if(bin){
        for(let j=0;j<6;j++)b(.07,1.09,.048,"steel",s*.904,1.65,.29-j*.42);
        b(.1,1.1,.19,"steel",s*.68,1.1,-2.19);
      }else{
        const hinge=group404(g,s*.81,1.48,-2.135);doors.push(hinge);
        box404(hinge,0xf9f4e6,.8,1.45,.045,-s*.4,0,0);
        box404(hinge,0x48545d,.03,1.18,.035,-s*.62,0,-.04);
        box404(hinge,0x48545d,.16,.035,.05,-s*.62,-.19,-.065);
      }
      for(const axle of [-1.34,1.34]){
        const wheel=group404(g,s*.84,.36,axle);tires.push(wheel);
        k.on(wheel,()=>{
          for(const [r,d,c] of [[.35,.22,"black"],[.20,.24,"steel"],[.09,.26,"black"]])
            k.cyl(r,d,c,0,0,0,{n:20,r:[0,0,Math.PI/2]});
          for(let j=0;j<5;j++)b(.025,.04,.04,"black",s*.124,.14*Math.sin(j*1.257),.14*Math.cos(j*1.257),.003);
        });
      }
    }
    if(bin){b(1.23,.72,.12,"black",0,1.38,-2.13);b(1.56,.18,.46,"steel",0,.72,-2.23)}
    if(!bin){
      b(1.63,1.43,.025,"black",0,1.48,-2.101);
      for(let i=0;i<3;i++)b(.44,.32,.036,Ae(0xb07849,.7),.48*(i-1),.95,-2.112);
    }
    k.done();
    const label=post?"ไปรษณีย์ • POST":bin?"เทศบาล • รักษ์เมือง":"ถูกจัง • ส่งสินค้า";
    for(const s of [-1,1])ccsDesignSign(g,label,2.32,.61,s*.948,1.62,-.78,color,0xffffff,s*Math.PI/2,.17);
    g.userData.car={i:bin?12:post?15:21,ph:1.29,sx:-.32,sy:.99,sz:1.01,wy:1.36,wz:1.4,roof:1.88};
    const driver=mr()?ccsSafe(carFolk,g,g.userData.car.i):null;
    g.visible=false;
    return {g,kind,lamp,tires,driver,doors};
  }
  function worker404(kind){
    const g=group404(K),r=mr()?Zr(["Body_12","Ears_12","Male_Emotion_Happy_02","Hairstyle_Male_04",kind==="post"?"Outwear_15":kind==="food"?"Outwear_04":"Outwear_34","Pants_09","Shoe_Sneakers_02","Hat_28"],1.53):Ic(Sh[1]);
    g.add(r.root);
    const a=r.bones?mstAct(r,0,0,0,0,g):null;
    const prop=group404(g);
    if(kind==="bin"){
      box404(prop,0x2b3938,.41,.48,.38,0,0,0);
      box404(prop,0x536458,.15,.09,.15,0,.27,0);
    }else parcel404(prop,kind==="food");
    g.visible=false;
    return {r,g,a,prop};
  }
  function pose404(w,x,b,yaw,move,carry,lift,t,dt){
    w.g.visible=true;w.g.position.set(x,.065,b);w.g.rotation.y=yaw;
    const y=.79+lift,f=.37+Math.abs(lift)*.42;
    w.prop.visible=carry;w.prop.position.set(0,y,f);
    w.r.root.visible=true;
    if(!w.a){Qi(w.r,dt,move?1.3:0,0);return}
    // World coordinates let the existing walk solver measure real displacement.
    const a=w.a;
    if(!w.world){
      K.add(w.r.root);a.C.g=K;w.world=true;
    }
    w.r.root.visible=true;
    if(Math.hypot(a.C.bx-x,a.C.bz-b)>1){a.C.bx=x;a.C.bz=b;}
    Object.assign(a,{x,z:b,y:.065,yaw,mv:move});a.C.y=.065;
    const grip=d=>new H(x+Math.sin(yaw)*f+d*Math.cos(yaw),y+.065,b+Math.cos(yaw)*f-d*Math.sin(yaw));
    mstPose(a,dt,t,carry?{R:grip(-.215),L:grip(.215),ln:.09+Math.max(0,-lift)*.5,look:[0,.17]}:{});
  }
  function hide404(w){w.g.visible=false;w.r.root.visible=false}
  function line404(points){
    const l=[0];
    for(let i=1;i<points.length;i++)l.push(l[i-1]+Math.hypot(points[i][0]-points[i-1][0],points[i][1]-points[i-1][1]));
    return {p:points,l,L:l.at(-1)};
  }
  function at404(path,d){
    const {p,l,L}=path;d=Math.max(0,Math.min(d,L));
    let i=1;while(i<l.length-1&&d>l[i])i++;
    const [x,b]=p[i-1],dx=p[i][0]-x,dz=p[i][1]-b,u=(d-l[i-1])/(l[i]-l[i-1]||1);
    return [x+dx*u,b+dz*u,Math.atan2(dx,dz)];
  }
  function route404(kind,start,points,targets,speed){
    const path=line404(points),stops=[];
    for(const dest of targets){
      const {x,b}=dest;
      let best=Infinity,dist=0;
      for(let i=1;i<points.length;i++){
        const [a,c]=points[i-1],[u,v]=points[i],dx=u-a,dz=v-c;
        const mix=Math.min(1,Math.max(0,((x-a)*dx+(b-c)*dz)/(dx*dx+dz*dz||1)));
        const err=(x-a-dx*mix)**2+(b-c-dz*mix)**2;
        if(err<best){best=err;dist=path.l[i-1]+mix*(path.l[i]-path.l[i-1])}
      }
      dist+=2.65;
      const [cx,cz,yaw]=at404(path,dist),sn=Math.sin(yaw),cs=Math.cos(yaw);
      const rear=[cx-sn*2.65,cz-cs*2.65],walk=line404([rear,[x,b+Math.sign(rear[1]-b)*.58]]);
      stops.push({dest,dist,walk,duration:walk.L*2/1.48+2.6});
    }
    stops.sort((a,b)=>a.dist-b.dist);
    let prev=0,time=0;
    for(const s of stops){
      s.arrival=time+(s.dist-prev)/speed;time=s.arrival+s.duration;prev=s.dist;
    }
    return {kind,start:start*37.5,path,speed,stops,end:time+(path.L-prev)/speed};
  }
  function snapshot404(r,sec){
    let prev=0,tm=0,next=r.path.L;
    for(const s of r.stops){
      if(sec<s.arrival){next=s.dist;break}
      tm=s.arrival+s.duration;prev=s.dist;
      if(sec<tm)return {d:prev,stop:s,q:sec-s.arrival};
    }
    // Accelerate away from each kerb and brake smoothly before the next stop.
    const len=next-prev,v=Math.min(len,Math.max(0,(sec-tm)*r.speed)),ramp=Math.min(len*.48,3);
    const ease=x=>x*x*(2-x);
    const d=v<ramp?ramp*ease(v/ramp):len-v<ramp?len-ramp*ease((len-v)/ramp):v;
    return {d:prev+d};
  }
  function street404(){
    const c=city404;
    const straight=[[166,-4.65],[-166,-4.65]],outer=TWN.R.a[0].P.map(p=>[p.x,p.z]),inner=TWN.R.b[1].P.map(p=>[p.x,p.z]);
    const mart={x:10,b:-7.44,drop:group404(K,10,.07,-7.44)};
    for(let i=0;i<3;i++)parcel404(mart.drop).position.set((i-1)*.48,.14,0);
    const rows=c.mail.filter(Boolean);
    for(const m of rows){
      m.drop=group404(K,m.x,1.17,m.b);
      box404(m.drop,0xfff0be,.18,.106,.015,0,.066,0).rotation.z=.22;
    }
    const bins=[-71,-36,19,58,90].map((x,i)=>{
      const g=group404(K,x,.07,-6.99),drop=group404(g);
      box404(g,0x295f51,.5,.72,.49,0,.36,0);
      box404(g,0x143a35,.56,.09,.54,0,.75,0);
      box404(g,0xe5f5dc,.27,.17,.012,0,.5,.25);
      box404(drop,0x303838,.36,.27,.33,0,.93,0);box404(drop,0x525855,.12,.08,.1,0,1.09,0);
      pt.push({x,z:-6.99,hw:.26,hd:.26});return {x,b:-6.99,drop,no:i};
    });
    c.routes=[
      route404("mart",4,straight,[mart],8),
      route404("post",8,[[166,-4.65],...outer,[-166,-4.65]],rows.filter(m=>m.no<=6),5.4),
      route404("post",13,[[ -166,1.55],...inner,[166,1.55]],rows.filter(m=>m.no>=7&&m.no<=9),5.4),
      route404("post",17,straight,rows.filter(m=>m.no>=10),8),
      route404("bin",21,straight,bins,7)
    ];
  }
  function obstruct404(x,b,yaw,kind){
    const sx=Math.sin(yaw),sz=Math.cos(yaw);
    function ahead(p,w,len){
      const dx=p.x-x,dz=p.z-b,d=dx*sx+dz*sz;
      return d>.05&&d<len&&Math.abs(dx*sz-dz*sx)<w;
    }
    if(Math.abs(b)<6&&Math.abs(x)>4.25&&Math.abs(x)<6.5&&x*sx<0&&db().car!=="green")return true;
    if(!Se&&Le[0]&&ahead(Le[0].pos,1.42,3.65))return true;
    for(const v of cl)if(v.o.visible&&ahead(v.pos,1.6,2.95+v.hl))return true;
    for(const p of city404.people)if(ahead(p,1.26,3.25))return true;
    return false;
  }
  function drive404(r,sec,dt,jump){
    const t=sec;
    const age=sec-r.start;
    if(age<0||age>r.end+44){
      if(age>r.end&&r.kind==="mart")once404("delivery",g=>g.stock=Math.min(40,g.stock+20));
      r.clock=null;return
    }
    const c=city404;
    if(jump||r.clock==null)r.clock=age;
    const a=snapshot404(r,r.clock);
    if(r.clock<r.end){
      const [x,b,yaw]=at404(r.path,a.d);
      if(a.stop||!obstruct404(x,b,yaw,r.kind))r.clock+=dt;
    }
    for(const s of r.stops)if(r.clock>=s.arrival+s.duration/2&&r.kind==="mart")
      once404("delivery",g=>g.stock=Math.min(40,g.stock+20));
    if(r.clock>=r.end||Se)return;
    const {d,stop,q}=snapshot404(r,r.clock),[x,b,yaw]=at404(r.path,d);
    const car=c.fleet[r.kind]??=van404(r.kind);
    car.g.visible=true;car.g.position.set(x,.024,b);car.g.rotation.y=yaw;
    if(car.driver&&Le[0].pos.distanceTo(car.g.position)<26)carPose(car.driver,car.g,dt,t,false,null);
    car.lamp.emissiveIntensity=stop?1.1+Math.sin(t*9):.13;
    for(const tire of car.tires)tire.rotation.x=d/.35;
    c.cars.push({o:car.g,pos:car.g.position,yaw,hl:2.3,hw:.98});
    const open=stop?Math.min(1,q/.5,(stop.duration-q)/.5):0;
    car.doors.forEach((hinge,i)=>hinge.rotation.y=(i? -1:1)*1.55*open);
    if(!stop)return;
    const worker=r.worker??=worker404(r.kind),trash=r.kind==="bin",half=stop.duration/2;
    const back=q>=half,u=Math.min(q,stop.duration-q),dist=Math.max(0,Math.min(stop.walk.L,(u-.55)*1.48));
    const [px,pz,dir]=at404(stop.walk,dist);
    const carry=(trash?back:!back)&&u>.24,lift=Math.max(0,u-half+.72)*.35;
    pose404(worker,px,pz,dir+(back&&u<half-.6?Math.PI:0),dist>0&&dist<stop.walk.L,carry,lift,t,dt);
  }
  function visibleGoods404(r,sec){
    const age=r.clock??(sec-r.start);
    for(const s of r.stops){
      const delivered=age>=s.arrival+s.duration/2;
      s.dest.drop.visible=!Se&&(r.kind==="bin"?!delivered:r.kind==="mart"?delivered&&age<s.arrival+s.duration+3:delivered);
    }

    if(r.worker)hide404(r.worker);
  }
  // Staff collect produce at the wholesale side of the beach market.
  function produce404(){
    const c=city404;
    const counter=group404(K,-11,.04,Rt-17.8);
    box404(counter,0x936036,2.55,.76,.78,0,.38,0);
    for(const x of [-1.16,1.16])box404(counter,0x79452c,.086,2.18,.086,x,1.09,.31);
    for(let i=-5;i<=5;i++)box404(counter,i%2?0xf4eed9:0x469e7e,.095+.16,.11,1.3,i*.255,2.22,0);
    ccsDesignSign(counter,"ตลาดสด • รับวัตถุดิบ",2.36,.37,0,1.91,-.42,0x205849,0xfff4df,Math.PI);
    pt.push({x:-11,z:Rt-17.8,hw:1.29,hd:.41});
    c.pantry=[
      ["bakery",5.5,ni.x,ni.z-1.4],["cafe",5.75,CAF.at?.x??72,CAF.at?.z??-23.5],
      ["ramen",5.9,20.4,-33.65],["chicken",8.5,fn.x+1.65,fn.z],
      ["sea",7.75,od.x,od.z-1.3],["grill",16.3,-19,Rt-11.75],["coco",17.05,-6.82,Rt-11.75]
    ].map(([kind,h,x,b],i)=>{
      const sx=-11+(i%3-1)*.68;
      const tray=parcel404(counter,true);tray.position.set((i%4-1.5)*.55,.9,i<4?-.2:.2);
      const delivery=parcel404(K,true);delivery.position.set(x+.52,.2,b);
      const end=new H(sx,0,Rt-18.88),from=new H(x,0,b);
      const path=line404([[x,b],...(dl(from,end)??[]).map(p=>[p.x,p.z]),[sx,end.z]]);
      // Long trips leave earlier so the kitchen receives its stock before opening.
      const opening={cafe:7.5,ramen:7.5,bakery:7,chicken:10,grill:18,coco:18,sea:9}[kind];
      const start=Math.max(0,Math.min(h*37.5,opening*37.5-2*path.L/1.72-7));
      return {kind,start,path,tray,delivery};
    });
  }
  function supply404(sec,dt){
    for(const a of city404.pantry){
      const trip=a.path.L/1.72,age=sec-a.start,got=age>=trip+1.35,done=age>=trip*2+2.7;
      if(done)once404(a.kind,g=>g.food[a.kind]=Math.min(24,(g.food[a.kind]||0)+12));
      a.tray.visible=!got;a.delivery.visible=!Se&&done&&goods404().food[a.kind]>0;
      if(age<0||done||Se){if(a.w)hide404(a.w);continue}
      const p=Math.min(trip,got?trip*2+2.7-age:age);
      const [x,b,yaw]=at404(a.path,p*1.72);
      if(Math.hypot(Le[0].pos.x-x,Le[0].pos.z-b)>60){if(a.w)hide404(a.w);continue}
      const w=a.w??=worker404("food");
      pose404(w,x,b,p===trip?0:yaw+(got?Math.PI:0),p<trip,got,Math.max(0,1-age+trip)*.12,sec,dt);
      city404.onFoot.push(w.r.root.position);city404.people.push(w.r.root.position);
    }
  }
  function shelf404(S,M,ki,x,b,fy){
    const g=goods404();if(!g.stock)return;
    g.stock--;g.filled=Math.min(20,g.filled+1);
    const slots=M.slots404??=[],id=ki*4+S.n;
    const o=slots[id]??=mstItem(M.a.group,...[["bag",3],["cup",16],["bag",5],["pet",26],["box",10]][ki],.95);
    const offset=(S.n-1.5)*.128;
    o.position.set(x+Math.sin(fy)*.49+Math.cos(fy)*offset,[.95,1.33,.56,.95][S.n],b+Math.cos(fy)*.49-Math.sin(fy)*offset);
    o.rotation.y=fy+Math.PI;o.visible=true;
  }
  function civic404(kind,x,b){
    const w=worker404(kind);w.prop.clear();
    const g=w.prop;w.kind=kind;
    if(kind==="sweep"){
      box404(g,0x986744,.037,1.28,.037,0,-.1,0);
      box404(g,0xd7ad54,.43,.17,.095,0,-.734,0);
      for(let i=-4;i<=4;i++)box404(g,0x855b2b,.015,.1,.08,.043*i,-.76,0);
      w.leaves=Array.from({length:14},(_,i)=>{
        const o=box404(K,0xbf822e,.09,.013,.044,x+i*.43,.084,b+.18*Math.sin(i*2));o.rotation.y=i;return o;
      });
    }else if(kind==="mow"){
      box404(g,0x343e39,.047,1.08,.047,0,-.34,.32).rotation.x=-.75;
      box404(g,0x1e2524,.51,.06,.055,0,0,0);
      box404(g,0xdf5325,.63,.16,.74,0,-.65,.74);
      box404(g,0x34433e,.42,.21,.43,0,-.5,.74);
      for(const s of [-1,1])for(const q of [.47,1.01])box404(g,0x232828,.09,.19,.18,s*.31,-.69,q);
      w.grass=Array.from({length:32},(_,i)=>box404(K,0x75a746,.24,.013,.66,x+i*.225,.051,b));
    }else{
      box404(g,0x339696,.35,.29,.28,0,-.11,0);
      box404(g,0x275e62,.47,.04,.06,0,.063,0);
      box404(g,0x339696,.07,.067,.49,0,-.09,.29).rotation.x=-.39;
      w.stream=Array.from({length:12},()=>box404(g,0x91dcfa,.024,.046,.024,0,0,0));
    }
    return w;
  }
  function municipal404(sec,dt){
    const t=sec;
    const jobs=city404.jobs??=[
      ["sweep",6,-64,-7.56,6.1],["mow",9,-39,-40,7.2],["water",16,8.6,-20.04,4.4]
    ];
    for(const job of jobs){
      const [kind,start,x,b,len]=job,age=sec-start*37.5;
      if(age<0||Se){if(job.w){hide404(job.w);for(const o of [...(job.w.leaves??[]),...(job.w.grass??[])])o.visible=!Se&&kind==="sweep"}continue}
      const w=job.w??=civic404(kind,x,b);
      const u=Math.min(1,age/54),pass=Math.min(2,Math.floor(u*3)),v=u*3-pass,watering=kind==="water";
      const px=x+len*(pass===1?1-v:v),pz=b+(watering?0:(pass-1)*.47);
      if(w.leaves)w.leaves.forEach((o,i)=>o.visible=u<(i+1)/42);
      if(w.grass)w.grass.forEach((o,i)=>o.visible=u>(i+1)/96);
      if(u>=1){hide404(w);continue}
      const yaw=watering?Math.PI:pass===1?-Math.PI/2:Math.PI/2;
      pose404(w,px,pz,yaw,true,true,0,t,dt);
      city404.onFoot.push(w.r.root.position);city404.people.push(w.r.root.position);
      if(w.leaves)w.prop.rotation.z=.34*Math.sin(t*5);
      if(w.stream){
        w.prop.rotation.x=.3;
        w.stream.forEach((o,i)=>{const f=(i/12+t*1.8)%1;o.position.set(.033*Math.sin(i),.1-f*f*.69,.51+.46*f)});
      }
    }
  }
  function serviceTick404(dt){
    const c=city404;if(!TWN.ready||!Le[0])return;
    if(!c.routes.length)street404();
    if(!c.pantry&&qt.ready)produce404();
    const sec=j.time%1*900,jump=c.last==null||Math.abs(sec-c.last)>.55;
    const elapsed=jump?0:Math.min(.1,Math.max(0,sec-c.last));c.last=sec;
    if(jump)for(const r of c.routes)r.clock=null;
    c.cars.length=0;c.onFoot=[];c.people=[...wi,...Nn,...rsdPeople()].map(o=>o.pos).filter(Boolean);
    if(c.pantry)supply404(sec,elapsed);
    municipal404(sec,elapsed);
    for(const car of Object.values(c.fleet))car.g.visible=false;
    for(const r of c.routes){
      visibleGoods404(r,sec);
      drive404(r,sec,elapsed,jump);
    }
  }
