  const promenade={boards:[],lights:null,listeners:[],next:0};
  const breadHours=()=>j.time%1>=7/24&&j.time%1<18/24;
  const grillHours=()=>j.time%1>=10/24&&j.time%1<22/24;
  const grillFront=()=>fn.clone().setX(fn.x+1.65);
  function marketX(z){
    const t=Math.min(1,Math.max(0,(z-34)/22));
    return -36.5+14.45*t*t*(3-2*t);
  }
  function marketReserve(p){
    return (p.z>9&&p.z<62&&Math.abs(p.x-marketX(p.z))<2.55)||
      (p.x>-34&&p.x<4.6&&p.z>54&&p.z<67);
  }
  function marketWalk(){
    const g=new J();g.name="Beach market promenade";K.add(g);
    const oak=0xa55a31,dark=0x60301f,sage=0x376949,ivory=0xffeacc,red=0xd44d38;
    const glow=promenade.lights=new X({color:0xffefbc,emissive:0xffb340,emissiveIntensity:.15});
    const groups=[[],[],[],[]];
    const add=(i,c,x,y,z,w,h,d,ry=0)=>groups[i].push([c,x,y,z,w,h,d,ry]);
    const box=(...p)=>add(0,...p), leaf=(...p)=>add(1,...p);
    const solid=(x,z,hw,hd)=>pt.push({x,z,hw,hd});
    const sign=(label,x,y,z,w,h,angle,bg=dark)=>{
      box(bg,x,y,z,w+.14,h+.11,.13,angle);
      ccsDesignSign(g,label,w,h,x+.07*Math.sin(angle),y,z+.07*Math.cos(angle),bg,0xffedb7,angle,.42);
    };
    function lantern(x,z,h){
      box(dark,x,h/2,z,.128,h,.128);
      box(oak,x,.23,z,.31,.46,.31);
      for(const y of [h,h+.47])box(dark,x,y,z,.43,.083,.43);
      add(3,0xffffff,x,h+.23,z,.188,.265,.188);
      solid(x,z,.15,.15);
    }
    function flowers(x,z){
      for(let k=0;k<8;k++){
        const a=k*2.4,xx=x+.37*Math.cos(a),zz=z+.42*Math.sin(a),h=.16+.08*Math.cos(k);
        leaf(k%2?sage:0x779942,xx,h,zz,.28,.23,.26);
        leaf([0xffa441,ivory,0xff829a][k%3],xx,h+.22,zz,.08,.065,.078);
      }
    }
    const stones=[0xd5b48d,0xe3c9a5,0xdabe9d,0xcba880];
    const path=new Xi([10.12,15,23,30,34,38,42,46,50,54,57,61.8].map(z=>new H(marketX(z),0,z)));
    const rows=Math.ceil(path.getLength()/.68);
    for(let k=0;k<=rows;k++){
      const p=path.getPointAt(k/rows),v=path.getTangentAt(k/rows),a=Math.atan2(v.x,v.z);
      for(let m=-2;m<=2;m++){
        const x=p.x+m*.6*v.z,z=p.z-m*.6*v.x;
        box(k%7===0?oak:stones[(k*3+m+6)%4],x,-.011+.001*(k%3),z,.587,.05,.712,a);
      }
    }
    function deck(x,z,X,Z,width){
      const d=Math.hypot(X-x,Z-z),n=Math.ceil(d/.34),a=Math.atan2(X-x,Z-z);
      for(let k=0;k<n;k++){
        const t=(k+.5)/n;
        box([0xb9794d,0xc78b59,0xb77445][k%3],x+(X-x)*t,-.012,z+(Z-z)*t,width,.062,d/n-.009,a);
      }
    }
    deck(-22.8,61.78,1.56,61.78,1.88);
    deck(-22.05,55.18,-30,55.18,1.32);deck(-30,55.85,-30,58.09,1.3);
    deck(0,62.73,0,70.65,2.23);
    const wire=Ae(0x503229,.82);
    for(const side of [-1,1]){
      let prev;
      for(const z of [12,19,26,33,40,47,54]){
        const x=marketX(z)+side*(z===12?2.92:z>=40&&z<=47?2.94:1.85);
        lantern(x,z,3.05);flowers(x+side*.42,z+.4);
        if(prev){
          const points=[];
          for(let n=0;n<=12;n++){
            const t=n/12,xx=x*t+prev[0]*(1-t),zz=z*t+prev[1]*(1-t),y=3.04-.62*Math.sin(t*Math.PI);
            points.push([xx,y,zz]);if(n%2)add(3,0xffffff,xx,y-.083,zz,.074,.108,.074);
          }
          ccsDesignTube(g,points,.017,wire);
        }
        prev=[x,z];
      }
      for(const z of [18,30,50]){
        const x=marketX(z)+side*3.9;
        if(ze("coconut_palm")&&ccsFree(x,z,.4,true)){
          const palm=Zp("coconut_palm",5.3+Math.sin(z));palm.position.set(x,0,z);
          palm.rotation.y=z;K.add(palm);lo.push(palm.position.clone());
        }
      }
    }
    sign("CHOW CHOW BEACH MARKET",-36.5,3.28,12,5.43,.64,Math.PI);
    sign("ตลาดริมทะเล",-36.5,3.28,12.16,4.11,.62,0);
    box(oak,-36.5,3.73,12.08,6.04,.16,.62);
    for(const [x,z,text] of [[-34.6,16,"ตลาด  •  ท่าเรือ ↑"],[-24.34,53,"เล้าไก่  →"],[-1.76,64,"ท่าเรือ ↑"]]){
      box(dark,x,.78,z,.089,1.56,.095);sign(text,x,1.42,z,1.79,.42,Math.PI,sage);
    }
    for(let i=0;i<10;i++)flowers(-25.82,58.5+i*.57);
    for(const x of [-17.65,-5.4]){
      const z=64.62;
      box(oak,x,.713,z,2.38,.127,.96);
      for(const s of [-1,1]){
        box(dark,x+s*.86,.33,z,.139,.67,.74);
        box(oak,x,.34,z+s*.949,2.34,.106,.45);
        for(const d of [-1,1])box(dark,x+d*.86,.16,z+s*.949,.14,.32,.35);
        for(const d of [-1,1])ua.push({p:new H(x+d*.55,0,z+s*.95),front:new H(x+d*.55,0,z+s*1.92),yaw:s>0?Math.PI:0,who:null,market:true});
      }
      solid(x,z,1.18,1.18);
      box(dark,x,1.32,z,.078,2.64,.078);
      for(let k=0;k<12;k++){
        const shape=new yt(1.71,.62,12,1,true,k*Math.PI/6,Math.PI/6);
        const panel=new R(shape,new X({color:k%2?ivory:x<-10?red:sage,side:Ke}));
        panel.position.set(x,2.68,z);g.add(panel);
      }
      leaf(oak,x,3.01,z,.085,.113,.085);
    }
    for(const z of [22,29]){
      const x=-39;
      for(const dz of [-.83,.83])box(dark,x,.28,z+dz,.54,.55,.103);
      box(oak,x,.49,z,.64,.098,2.24);box(oak,x-.3,.81,z,.08,.36,2.24);
      solid(x,z,.32,1.12);
    }
    for(const [at,yaw,hours,open,rig] of [[ni,In,"07:00 – 18:00",breadHours,md],[fn,Math.PI/2,"10:00 – 22:00",grillHours,nA]]){
      const board=new J();K.add(board);board.position.copy(at).setY(at===ni?1.385:1.16);board.position.x+=Math.sin(yaw)*(at===ni?.65:.54);board.rotation.y=yaw;
      for(const x of [-.68,.68])board.add(tt(.055,.56,.12,Ae(dark,.8),x,-.24,-.055));
      board.add(tt(1.62,.62,.078,Ae(dark,.77),0,0,0));
      ccsDesignSign(board,"CLOSED",1.53,.32,0,.109,.045,0x962e24,ivory);
      ccsDesignSign(board,hours,1.53,.19,0,-.16,.045,dark,ivory);
      promenade.boards.push({board,open,rig});board.visible=!open();
    }
    groups.forEach((list,i)=>{
      if(!list.length)return;
      const mesh=new di(i===0?new ee():new we(1,9,6),i===3?glow:Ae(0xffffff,.84),list.length),obj=new J();
      list.forEach(([c,x,y,z,w,h,d,ry],n)=>{
        obj.position.set(x,y,z);obj.rotation.y=ry;obj.scale.set(w,h,d);obj.updateMatrix();
        mesh.setMatrixAt(n,obj.matrix);mesh.setColorAt(n,new ae(c));
      });
      mesh.receiveShadow=true;g.add(mesh);
    });
  }
  function marketClock(dt,time){
    for(const {board,open,rig} of promenade.boards){
      board.visible=!open();if(rig)harborFade(rig,!board.visible,dt);
    }
    const night = 1-h0.daylight.value;
    for(const mat of vendingGlow)mat.emissiveIntensity=.48*(.42+1.05*night);
    for(const lamp of vendingLamps)lamp.intensity=.48*(2+6*night);
    if(promenade.lights)promenade.lights.emissiveIntensity=.12+1.96*(1-h0.daylight.value);
    if(js.classList.contains("on")&&((!breadHours()&&Ea.querySelector("[data-bread]"))||(!grillHours()&&Ea.querySelector("[data-grill]"))))qs();
    const crowd=promenade.listeners;
    if(!Se&&harborOpen()&&crowd.length<2&&time>=promenade.next){
      promenade.next=time+5+Math.random()*6;
      const x=[-12.6,-9.5,-11.6,-10.4].find(x=>!crowd.some(c=>c.goal.x===x));
      const goal=new H(x,0,63.5+Math.random()*1.25);
      const guest=ccsFindTownVisitor(goal);
      if(guest){
        guest.npc.foodTrip=true;
        crowd.push({npc:guest.npc,pos:guest.npc.pos,goal,roam231:guest.route,left:110,listen:22+Math.random()*30});
      }
    }
    for(let k=crowd.length-1;k>=0;k--){
      const c=crowd[k],n=c.npc;
      if(!harborOpen()||(c.left-=dt)<=0||c.listen<=0){
        n.foodTrip=false;n.path=g0(n.pos);n.target.copy(n.path.shift()??n.pos);crowd.splice(k,1);continue;
      }
      if(c.goal.distanceToSquared(n.pos)>.47){
        if(!c.roam231.length){c.left=0;continue}
        const walk=ccsRoamStep(c,n.pos,1.78,dt,.28,.27);
        n.rig.root.position.copy(n.pos).setY(b4(n.pos.x,n.pos.z));
        Qi(n.rig,dt,walk?1.78:0,c.stA??n.rig.yaw);
      }else{
        c.listen-=dt;Qi(n.rig,dt,0,Math.atan2(-11-n.pos.x,58-n.pos.z)+.075*Math.sin(time*3+k));
      }
    }
  }
