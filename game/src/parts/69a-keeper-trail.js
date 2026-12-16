  // Keeper's trail. Coordinates are local to the lighthouse, never the mainland.
  const keeperSites=[
    [-3.05,-5.2,"หอยสังข์","ข้างบันไดบ้านผู้ดูแล"],
    [1.25,5.65,"หอยเชลล์","ชายหาดหลังประภาคาร"],
    [5.95,-.35,"หอยมุก","ริมฝั่งด้านกล้องส่องทะเล"]
  ];
  function keeperDay(){
    if(z.keeperTrail?.day!==z.day)z.keeperTrail={day:z.day,mask:0,chest:false,bells:false};
    return z.keeperTrail;
  }
  function keeperNear(p,x,d,r){
    return !Se&&!ccsLookout&&!j.sleeping&&Math.hypot(p.x-CCS_ISLE.x-x,p.z-CCS_ISLE.z-d)<r&&ccsIsleY(p.x,p.z)!==null;
  }
  function keeperReward(state,key,coins){
    if(state!==keeperDay()||state[key])return false;
    state[key]=true;z.money+=coins;_t(z);Ei();ke("coin");
    De("⚓ ได้รับ "+coins+" เหรียญ · กลับมาเล่นใหม่วันพรุ่งนี้",3000);return true;
  }
  function keeperChord(k){
    const a=_i();if(!a)return;
    const now=a.currentTime;
    for(const ratio of [1,2.01,3.96]){
      const o=a.createOscillator(),g=a.createGain();
      o.frequency.value=[392,493.88,587.33][k]*ratio;
      g.gain.setValueAtTime(.0001,now);
      g.gain.exponentialRampToValueAtTime(.085/ratio,now+.012);
      g.gain.exponentialRampToValueAtTime(.0001,now+.82);
      o.connect(g);g.connect(a.destination);o.start(now);o.stop(now+.85);
    }
  }
  function keeperBells(){
    if(!keeperNear(Le[0].pos,.84,-12.8,1.65))return;
    const state=keeperDay(),notes=["ต่ำ","กลาง","สูง"],seq=[];
    for(let n=0;n<5;n++)seq.push((Math.floor(Math.random()*2)+(n?seq[n-1]+1:Math.floor(Math.random()*3)))%3);
    Gi("ระฆังนำเรือ",'<p class="note">จำลำดับไฟและเสียง แล้วกดระฆังตามให้ครบ 3 รอบ'+(state.bells?' · รับรางวัลวันนี้แล้ว':' · รางวัล 60 เหรียญ')+'</p><p role="status" id="keeperCue"></p><div style="display:flex;gap:8px">'+notes.map((s,k)=>'<button class="catbtn" style="flex:1;min-width:0" data-bell="'+k+'">'+(k+1)+' '+s+'</button>').join("")+'</div><button class="catbtn" id="keeperPlay">เริ่มฟัง</button>');
    const msg=Ea.querySelector("#keeperCue"),play=Ea.querySelector("#keeperPlay"),buttons=[...Ea.querySelectorAll("[data-bell]")];
    let count=3,step=0,busy=false,ready=false;
    const live=()=>msg.isConnected&&js.classList.contains("on")&&state.day===z.day&&keeperNear(Le[0].pos,.84,-12.8,1.65);
    function show(){
      if(busy||!live())return;
      busy=true;ready=false;step=0;play.textContent="ฟังซ้ำ";
      let i=0;
      function next(){
        if(!live())return;
        if(i===count){busy=false;ready=true;msg.textContent="ตาคุณ · 0/"+count;return;}
        const k=seq[i++];keeperChord(k);ccsLH.bellHit=k;ccsLH.bellAge=0;
        buttons[k].style.background="#ffb541";msg.textContent="รอบ "+(count-2)+"/3 · "+(k+1)+" "+notes[k];
        setTimeout(()=>{buttons[k].style.background="";if(live()){msg.textContent="…";setTimeout(next,160)}},480);
      }
      next();
    }
    play.onclick=show;
    buttons.forEach((btn,k)=>btn.onclick=()=>{
      if(!live()||busy)return;
      if(!ready){show();return;}
      keeperChord(k);ccsLH.bellHit=k;ccsLH.bellAge=0;
      if(k!==seq[step]){step=0;msg.textContent="ลองใหม่ตั้งแต่ตัวแรก หรือกดฟังซ้ำ";return;}
      msg.textContent="ถูกต้อง · "+(++step)+"/"+count;
      if(step<count)return;
      if(count<5){count++;show();return;}
      ready=false;qs();if(!keeperReward(state,"bells",60))De("🔔 ครบสามรอบแล้ว! วันนี้เล่นซ้ำได้โดยไม่มีรางวัลเพิ่ม");
    });
    show();
  }
  function keeperAction(p){
    if(Se||j.sleeping||ccsLookout||!ccsLH.trail||Math.abs(p.x-CCS_ISLE.x)>10||Math.abs(p.z-CCS_ISLE.z)>15)return false;
    const state=keeperDay(),remaining=3-(state.mask&1)-((state.mask>>1)&1)-((state.mask>>2)&1);
    if(keeperNear(p,0,-10.94,.87)){
      const tr=ccsLH.trail;
      nt(!tr.run?"⛵ ส่งไฟนำเรือ": "กดเมื่อไฟเข้าแถบเขียว "+tr.run.hits+"/3",()=>{
        if(!keeperNear(p,0,-10.94,.87)||keeperDay()!==state)return;
        if(!tr.run){
          tr.run={hits:0,phase:-1.45,time:22,state};
          De("กดตอนดวงไฟอยู่กลางแถบสีเขียว 3 ครั้ง ภายใน 22 วินาที");return;
        }
        const run=tr.run;
        if(run.state!==state||run.time<=0)return;
        if(Math.abs(Math.sin(run.phase))>.27){run.time-=1;De("พลาด เสียเวลา 1 วินาที");return}
        keeperChord(run.hits++);run.phase=-1.45;
        if(run.hits===3){
          tr.run=null;tr.docked=9;
          if(!keeperReward(state,"pilot",150))De("เรือถึงท่าแล้ว! วันนี้รับรางวัลไปแล้ว");
        }else De("เรือเข้าใกล้ท่าแล้ว "+run.hits+"/3");
      });return true;
    }
    for(let k=0;k<3;k++){
      const [x,d,name]=keeperSites[k];
      if((state.mask&(1<<k))||!keeperNear(p,x,d,1.35))continue;
      nt("เก็บ"+name+" ("+(3-remaining)+"/3)",()=>{
        if(state!==keeperDay()||state.mask&(1<<k)||!keeperNear(p,x,d,1.35))return;
        state.mask|=1<<k;_t(z);ke("pop");ccsLH.trail.shells[k].visible=false;
        const next=keeperSites.find((_,n)=>!(state.mask&(1<<n)));
        De(next?"🐚 พบ"+name+" · ชิ้นถัดไปอยู่"+next[3]:"🗝️ ครบสามชิ้นแล้ว! เปิดหีบข้างถังไม้ที่ท่าเรือ",3500);
      });return true;
    }
    if(keeperNear(p,-.68,-9,1.5)){
      nt(state.chest?"📖 อ่านบันทึกผู้ดูแล":remaining?"🗺️ ดูแผนที่เปลือกหอย":"🗝️ เปิดหีบผู้ดูแล",()=>{
        if(!keeperNear(p,-.68,-9,1.5)||state!==keeperDay())return;
        if(state.mask===7&&!state.chest){keeperReward(state,"chest",120);return;}
        const map='<div style="position:relative;height:146px;background:#a0dcd9;border-radius:14px;overflow:hidden"><div style="position:absolute;left:24%;width:52%;top:24%;height:73%;background:#98bd64;border:6px solid #f7d698;border-radius:50%"></div><div style="position:absolute;left:49%;top:9%;width:3%;height:26%;background:#966342"></div>'+[[0,-10,"⚓"],[-4,-1,"🏡"],[0,0,"🗼"],[4,-4,"🔭"],...keeperSites.map(([x,d],k)=>[x,d,state.mask&(1<<k)?"✅":"🐚"])].map(([x,d,ic])=>'<span style="position:absolute;transform:translate(-50%,-50%);left:'+(50+x*3)+'%;top:'+(61+d*4.1)+'%">'+ic+'</span>').join("")+'</div>';
        Gi("บันทึกผู้ดูแลเกาะ",map+'<p>เก็บเปลือกหอยทั้งสามแล้วกลับมาเปิดหีบที่ท่าเรือ · 120 เหรียญ</p>'+keeperSites.map(([x,d,name,where],k)=>'<p>'+((state.mask&(1<<k))?"✅":"🐚")+" "+name+" · "+where+"</p>").join("")+'<p>🔔 ปลายท่าเรือ · จำเสียงระฆัง 3 รอบ</p><p class="note">ภารกิจเริ่มใหม่ทุกวันในเกม</p>');
      });return true;
    }
    if(keeperNear(p,.84,-12.8,1.65)){nt("🔔 เล่นระฆังนำเรือ",keeperBells);return true;}
    return false;
  }
  function keeperBuild(group){
    const root=new J();root.userData.noMerge=true;group.add(root);
    const cube=new ee(1,1,1),ball=new we(1,10,7),pole=new re(1,1,1,12),ring=new vt(1,.105,6,24);
    const dark=0x493126,oak=0xa76231,gold=0xf2b54f,ivory=0xffedbe,blue=0x22778b;
    const paint=new X({roughness:.7}),batch=new Map(),helper=new J();
    function piece(parent,shape,color,x,y,d,w,h,l,rz=0,rx=0){
      const obj=parent?new R(shape,new X({color,roughness:.62})):helper;
      obj.position.set(x,y,d);obj.scale.set(w,h,l);obj.rotation.set(rx,0,rz);
      if(parent){parent.add(obj);return obj;}
      if(!batch.has(shape))batch.set(shape,[]);
      obj.updateMatrix();batch.get(shape).push([obj.matrix.clone(),color]);
    }
    // Riveted sea chest with a hinged lid, brass clasp and coin stacks.
    const lid=new J();lid.position.set(-.68,.94,-9.24);root.add(lid);
    for(let i=0;i<4;i++)piece(null,cube,i%2?oak:0x874425,-.68,.54+i*.115,-9,.79,.108,.49);
    for(const x of [-.96,-.4]){
      piece(null,cube,dark,x,.72,-9,.065,.48,.515);
      for(const y of [.56,.85])for(const s of [-1,1])piece(null,ball,gold,x,y,-9+.265*s,.022,.022,.022);
    }
    piece(lid,cube,oak,0,.065,.24,.82,.14,.53);
    for(const x of [-.28,.28])piece(lid,cube,gold,x,.07,.24,.072,.155,.55);
    piece(lid,cube,gold,0,-.015,.51,.12,.16,.035);
    for(let k=0;k<6;k++)piece(null,pole,gold,-.88+k%3*.19,.935,-9.1+Math.floor(k/3)*.2,.084,.04,.084);
    pt.push({x:CCS_ISLE.x-.68,z:CCS_ISLE.z-9,hw:.39,hd:.25});
    // Brass bells of different sizes on a timber frame.
    for(const d of [-13.47,-12.1])piece(null,pole,dark,.92,1.35,d,.059,1.78,.059);
    piece(null,cube,oak,.92,2.2,-12.78,.14,.15,1.58);
    function pack(node){
      const sets=new Map();
      for(const obj of node.children){
        if(!obj.isMesh||obj.material.emissive.getHex())continue;
        if(!sets.has(obj.geometry))sets.set(obj.geometry,[]);
        sets.get(obj.geometry).push(obj);
      }
      for(const [geo,items] of sets){
        if(items.length<2)continue;
        const mesh=new di(geo,paint,items.length);
        items.forEach((obj,k)=>{obj.updateMatrix();mesh.setMatrixAt(k,obj.matrix);mesh.setColorAt(k,obj.material.color);node.remove(obj);obj.material.dispose()});
        mesh.computeBoundingSphere();node.add(mesh);
      }
    }
    pack(lid);
    const bells=[];
    for(let k=0;k<3;k++){
      const bell=new J(),r=.17-.023*k;bell.position.set(.92,2.12,-13.24+k*.46);root.add(bell);bells.push(bell);
      piece(bell,pole,dark,0,-.08,0,.025,.17,.025);
      piece(bell,new re(r*.48,r,.26,14),gold,0,-.26,0,1,1,1);
      piece(bell,pole,[0xe75238,blue,ivory][k],0,-.38,0,r*1.09,.045,r*1.09);
      piece(bell,ball,dark,0,-.43,0,.045,.06,.045);
    }
    // Mooring coils, striped floats and a pair of glazed windows on the back wall.
    for(let k=0;k<4;k++)piece(null,ring,ivory,-.67,1.38+k*.036,-10,.24,.24,.24,0,Math.PI/2);
    for(const x of [-4.74,-3.02]){
      piece(null,cube,dark,x,3,1.26,1.13,1.24,.09);
      for(const s of [-1,1])for(const t of [-1,1])piece(null,cube,blue,x+s*.25,3+t*.28,1.32,.44,.49,.055);
      piece(null,cube,oak,x,2.34,1.34,1.32,.09,.26);
    }
    for(let k=0;k<5;k++){
      const x=-5.56,d=-1.33+k*.46;
      piece(null,pole,ivory,x,2.75,d,.012,.89,.012);
      piece(null,ball,k%2?blue:0xe75935,x,2.34,d,.118,.22,.118);
      piece(null,pole,ivory,x,2.34,d,.12,.07,.12);
    }
    const ground=(x,d)=>ccsIslandHeight(Math.hypot(x,d),Math.atan2(d,x));
    const shells=keeperSites.map(([x,d],k)=>{
      const shell=new J();shell.position.set(x,ground(x,d)+.23,d);root.add(shell);
      const shade=[0xff9962,0xff7394,0x74dfda][k];
      for(let n=-3;n<=3;n++){
        const a=n*.29;
        piece(shell,ball,n%2?shade:ivory,.115*Math.sin(a),.115*Math.cos(a),-.012*n*n,.055,.167,.057,-a);
      }
      piece(shell,ball,ivory,0,0,.045,.084,.084,.084).material.emissive.setHex(0xffc766);
      pack(shell);return shell;
    });
    const crabs=[];
    for(const [x,d] of [[-5.8,3.8],[4.6,4.85]]){
      const crab=new J();root.add(crab);
      const red=0xea5733;
      piece(crab,ball,red,0,.115,0,.19,.108,.147);
      for(const s of [-1,1]){
        for(let k=-1;k<=1;k++)piece(crab,cube,0xaa3620,s*.184,.06,k*.085,.155,.035,.036,-s*.55);
        piece(crab,ball,red,s*.213,.159,.142,.077,.069,.088);
        piece(crab,ball,0x241f21,s*.073,.215,.063,.032,.04,.032);
      }
      pack(crab);crabs.push({crab,x,d,offset:0});
    }
    // Two scalloped strings of lanterns frame the approach. Keep the deck open.
    const lamps=new J();root.add(lamps);
    for(const side of [-1,1]){
      const x=side*1.06;
      for(const d of [-7.58,-10.56,-13.54]){
        piece(null,pole,dark,x,1.94,d,.05,2.92,.05);
        piece(null,ball,gold,x,3.42,d,.096,.096,.096);
      }
      for(let k=0;k<24;k++){
        const u=(k%12+.5)/12,d=-7.58-(k+.5)*2.98/12,y=3.32-1.62*u*(1-u);
        piece(null,cube,dark,x,y,d,.022,.022,.26,0,Math.atan(1.62*(2*u-1)/2.98));
        if(k%3===1){
          piece(null,pole,gold,x,y-.073,d,.056,.13,.056);
          piece(lamps,ball,[0xff6244,0xffcd64,0x62efdf][(k+1)%4%3],x,y-.22,d,.116,.159,.116);
          piece(null,pole,dark,x,y-.38,d,.06,.04,.06);
        }
      }
    }
    pack(lamps);
    lamps.children[0].material=paint.clone();
    lamps.children[0].material.emissive.setHex(0x572610);
    const boat=new J();boat.position.x=12;root.add(boat);
    piece(boat,ball,blue,0,.05,0,1.63,.41,.67);
    piece(boat,ball,ivory,0,.22,0,1.62,.27,.67);
    piece(boat,ball,oak,0,.32,0,1.54,.2,.61);
    piece(boat,pole,dark,0,1.59,0,.039,2.66,.039);
    for(let k=0;k<20;k++){
      const width=1.18-.053*k;
      for(const side of [-1,1]){
        const span=side===1?width:width*.71;
        piece(boat,cube,side===1?(k%10<3?0xee5738:ivory):0x27bdbc,side*(.06+span/2),.66+.107*k,.15*Math.sin(k*.16),span,.113,.044);
      }
    }
    piece(boat,ball,gold,0,2.95,0,.11,.11,.11).material.emissive.setHex(0xffab22);
    pack(boat);
    const gauge=new J();root.add(gauge);gauge.position.set(.87,2.22,-10.94);
    piece(gauge,cube,dark,0,0,0,1.78,.22,.09);
    piece(gauge,cube,0x32ffa7,0,0,0,.44,.23,.11).material.emissive.setHex(0x029642);
    const marker=piece(gauge,ball,ivory,0,0,0,.104,.16,.12);
    marker.material.emissive.setHex(0xffbd44);
    gauge.visible=false;
    for(const [geo,parts] of batch){
      const mesh=new di(geo,paint,parts.length);
      parts.forEach(([m,c],k)=>{mesh.setMatrixAt(k,m);mesh.setColorAt(k,new ae(c))});
      mesh.computeBoundingSphere();root.add(mesh);
    }
    ccsLH.trail={root,shells,bells,lid,crabs,ground,boat,gauge,marker,docked:0};root.visible=false;
  }
  function keeperTick(dt){
    const trail=ccsLH.trail,p=Le?.[0]?.pos;if(!trail||!p)return;
    const {root,lid,shells,bells,crabs,ground}=trail;
    root.visible=!Se&&Math.hypot(p.x-CCS_ISLE.x,p.z-CCS_ISLE.z)<46;
    if(!root.visible){trail.run=null;trail.gauge.visible=false;return;}
    const t=ccsLH.t,state=keeperDay(),a=1-Math.exp(-dt*6);
    const {boat,gauge,marker}=trail;
    if(trail.run){
      const r=trail.run;
      if(r.state!==state||!keeperNear(p,0,-10.94,1.1)||(r.time-=dt)<=0){
        trail.run=null;De("เรือรอสัญญาณใหม่ที่ท่า");
      }else{
        r.phase+=dt*(1.55+.39*r.hits);
        marker.position.x=.8*Math.sin(r.phase);
        gauge.rotation.y=Math.atan2(p.x-CCS_ISLE.x-.87,p.z-CCS_ISLE.z+10.94);
        gauge.scale.y=.7+.3*r.time/22;
      }
    }
    gauge.visible=!!trail.run;
    trail.docked=Math.max(0,trail.docked-dt);
    const target=trail.docked?2.72:12-3*(trail.run?.hits||0)+.53*Math.sin(t*.52);
    boat.position.x+=(target-boat.position.x)*(1-Math.exp(-dt*1.5));
    boat.position.z=-10.94;
    boat.position.y=ccsFloatHeight(CCS_ISLE.x+boat.position.x,CCS_ISLE.z-10.94)+.035;
    boat.rotation.x=.075*Math.sin(t*1.8);boat.rotation.z=.045*Math.cos(t*1.24);
    lid.rotation.x+=((state.chest?-1.7:0)-lid.rotation.x)*a;
    shells.forEach((m,k)=>{
      m.visible=!(state.mask&(1<<k));m.rotation.y=t*1.4+k;
      m.position.y=ground(m.position.x,m.position.z)+.25+.065*Math.sin(t*3+k);
    });
    ccsLH.bellAge=(ccsLH.bellAge??10)+dt;
    bells.forEach((b,k)=>b.rotation.z=ccsLH.bellHit===k?.6*Math.sin(ccsLH.bellAge*15)*Math.exp(-ccsLH.bellAge*4):0);
    for(const c of crabs){
      const dx=p.x-CCS_ISLE.x-c.x,dz=p.z-CCS_ISLE.z-c.d;
      const flee=Math.hypot(dx,dz)<2;
      c.offset+=((flee?(dx>0?-.78:.78):.27*Math.sin(t+c.x))-c.offset)*a;
      const x=c.x+c.offset;
      c.crab.position.set(x,ground(x,c.d)+.024*Math.abs(Math.sin(t*(flee?19:6))),c.d);
      c.crab.rotation.y=.28*Math.sin(t+c.d);
    }
  }
