  let kartPark, kartRace;
  const kartColors = [0xf3b92e,0xeb6256,0x428dd4,0x6da958];
  function kartBox(parent,w,h,d,color,x,y,z,yaw=0){
    const mesh=new R(new ee(w,h,d),Ae(color,.8));
    mesh.position.set(x,y,z); mesh.rotation.y=yaw; parent.add(mesh); return mesh;
  }
  function kartBuild(){
    if(kartPark)return;
    const candidates=[];
    for(let z=22;z<=55;z+=2)for(let x=73;x<=112;x+=2){
      const conflicts=pt.filter(b=>Math.abs(x-b.x)<13+b.hw && Math.abs(z-b.z)<10+b.hd).length;
      candidates.push({x,z,score:conflicts*1000+Math.hypot(x-78,z-32)});
    }
    const {x,z}=candidates.sort((a,b)=>a.score-b.score)[0];
    const group=new J();group.position.set(x,.09,z);K.add(group);
    const path=[],count=160;
    for(let i=0;i<count;i++){
      const a=2*Math.PI*i/count;
      path.push({x:9*Math.sin(a),z:5.8*Math.cos(a)+1.7*Math.exp(-Math.pow((a-3.6)/.36,2))});
    }
    function ribbon(points,width,color,y){
      const positions=[],indices=[];
      points.forEach((p,i)=>{
        const a=points[(i+count-1)%count],b=points[(i+1)%count],dx=b.x-a.x,dz=b.z-a.z,len=Math.hypot(dx,dz);
        for(const side of [-1,1])positions.push(p.x+side*width*dz/len,y,p.z-side*width*dx/len);
        const n=(i+1)%count*2,k=i*2;indices.push(k,k+1,n,k+1,n+1,n);
      });
      const geo=new Te(1,1);geo.deleteAttribute("normal");geo.deleteAttribute("uv");geo.setAttribute("position",new Fe(positions,3));geo.setIndex(indices);geo.computeVertexNormals();
      const mat=new be({color,side:Ke}); group.add(new R(geo,mat));
    }
    const sandPath=path.map((p,i)=>{
      const t=Math.max(0,Math.min(1,(i-22)/36));
      return {x:p.x-1.55*Math.sin(t*Math.PI)**2,z:p.z};
    });
    ribbon(sandPath,1.0,0xd9bc88,.012);
    ribbon(path,1.66,0xe9e0cf,.02);ribbon(path,1.52,0x4c525a,.031);
    for(let i=0;i<8;i++)for(let k=0;k<2;k++)kartBox(group,.18,.014,.38,(i+k)%2?0x222222:0xffffff,k*.18,.05,4.47+i*.38);
    const gate={x:x-2,z:z+8.6};
    kartBox(group,3,.1,1.5,0x907050,-2,.06,8.4);
    for(const xx of [-3.4,-.6])kartBox(group,.1,1.55,.1,0x68462e,xx,.8,9);
    const sign=new R(new Te(3, .78),new be({map:ei("🏁 โกคาร์ท",0xffe5a0,0x382b26,320,104),side:Ke}));
    sign.position.set(-2,1.55,9);group.add(sign);
    const cars=kartColors.map((color,i)=>{
      const g=new J();group.add(g);kartBox(g,.70,.20,1.12,color,0,.23,0);
      kartBox(g,.64,.16,.37,color,0,.37,.36);kartBox(g,.44,.33,.13,0x272b32,0,.43,-.34);
      for(const xx of [-.38,.38])for(const zz of [-.34,.34])kartBox(g,.16,.26,.25,0x202328,xx,.17,zz);
      g.position.set(-3+i*1.15,.05,5.8);g.rotation.y=Math.PI/2;return g;
    });
    kartPark={group,path,cars,gate};
  }

  function kartStart(){
    if(kartRace)return;
    const hud=document.createElement("div");hud.style.cssText="position:fixed;inset:0;z-index:99999;pointer-events:auto;touch-action:none;color:white;font:700 17px system-ui;text-align:center";
    hud.innerHTML='<div style="display:inline-block;background:#17282ee8;padding:8px 18px;border-radius:15px;margin-top:12px"><span></span> <button data-key="exit">ออก</button></div><div style="position:absolute;bottom:4%;width:100%"><button data-key="left">◀</button> <button data-key="right">▶</button>　<button data-key="brake">เบรก</button> <button data-key="gas">เร่ง</button></div>';
    document.body.append(hud);
    hud.querySelectorAll("button").forEach(b=>b.style.cssText="padding:10px 15px;border-radius:10px;font:inherit;touch-action:none");
    const keys=new Set(),events=new AbortController(),opts={capture:true,signal:events.signal};
    const map={ArrowLeft:"left",KeyA:"left",ArrowRight:"right",KeyD:"right",ArrowUp:"gas",KeyW:"gas",ArrowDown:"brake",KeyS:"brake",Space:"brake"};
    function key(e){if(!map[e.code]&&e.code!=="Escape")return;e.preventDefault();e.stopImmediatePropagation();if(e.code==="Escape"){kartExit();return;}if(e.type==="keydown")keys.add(map[e.code]);else keys.delete(map[e.code]);}
    window.addEventListener("keydown",key,opts);window.addEventListener("keyup",key,opts);window.addEventListener("blur",()=>keys.clear(),opts);
    for(const b of hud.querySelectorAll("button")){
      const k=b.dataset.key;
      b.onpointerdown=e=>{if(k==="exit"){kartExit();return;}b.setPointerCapture(e.pointerId);keys.add(k);};
      b.onlostpointercapture=()=>keys.delete(k);
    }
    const residents=[...wi,...Nn].filter(n=>n.rig?.root?.visible&&!n.shop);
    const racers=kartPark.cars.map((car,i)=>{
      const actor=i?residents[i-1]:Le[0],root=actor?.rig?.root;
      let restore;
      if(root){
        const parent=root.parent,pos=root.position.clone(),rot=root.quaternion.clone(),scale=root.scale.clone();
        car.add(root);root.position.set(0,i?.14:.27,-.04);root.rotation.set(0,0,0);root.scale.multiplyScalar(i?.48:.55);
        restore=()=>{parent.add(root);root.position.copy(pos);root.quaternion.copy(rot);root.scale.copy(scale);};
      }else{
        const head=new R(new we(.18,12,8),Ae(0xddad85,.8));head.position.y=.62;car.add(head);restore=()=>car.remove(head);
      }
      const lane=i%2?.55:-.55,idx=156-4*Math.floor(i/2),p=kartPark.path[idx];
      car.position.set(p.x,.06,p.z+lane);car.rotation.y=Math.PI/2;
      return {car,lane,index:idx,total:idx-160,speed:0,restore};
    });
    kartRace={hud,keys,events,racers,time:-3,cam:Lt.position.clone(),rot:Lt.quaternion.clone(),done:false};
  }
  function kartExit(){
    const r=kartRace;if(!r)return;
    r.events.abort();r.hud.remove();
    r.racers.forEach(({restore,car},i)=>{restore();car.position.set(-3+i*1.15,.05,5.8);car.rotation.y=Math.PI/2;});
    Lt.position.copy(r.cam);Lt.quaternion.copy(r.rot);kartRace=null;
  }
  function kartTick(dt){
    const r=kartRace, path=kartPark.path,N=path.length;
    r.time+=dt;
    for(const [i,k] of r.racers.entries()){
      if(r.time<0||r.done)break;
      const car=k.car,p=car.position,ai=i>0;
      const target=path[(k.index+7)%N],goal=Math.atan2(target.x-p.x,target.z+k.lane*Math.cos(k.index*2*Math.PI/N)-p.z);
      const angle=goal-car.rotation.y,steer=ai?Math.max(-1,Math.min(1,Math.atan2(Math.sin(angle),Math.cos(angle))*2.4)):Number(r.keys.has("left"))-Number(r.keys.has("right"));
      const top=ai?3.3+i*.18+.4*Math.cos(k.index*.09+i):5.5;
      k.speed=Math.max(0,Math.min(top,k.speed+dt*(ai||r.keys.has("gas")?2.7:-.65)-dt*(!ai&&r.keys.has("brake")?6:0)));
      car.rotation.y+=dt*steer*Math.min(k.speed,2.3);
      p.x+=Math.sin(car.rotation.y)*dt*k.speed;p.z+=Math.cos(car.rotation.y)*dt*k.speed;
      let best=Infinity,next=k.index;
      for(let j=0;j<N;j++){const d=Math.hypot(p.x-path[j].x,p.z-path[j].z);if(d<best){best=d;next=j;}}
      const center=path[next],sand=next>22&&next<58&&p.x<center.x;
      const edge=sand?2.65:1.44;
      if(best>1.4)k.speed=Math.min(k.speed,sand?3.4:2.5);
      if(best>edge){p.x=center.x+(p.x-center.x)*edge/best;p.z=center.z+(p.z-center.z)*edge/best;}
      const diff=(next-k.index+N*1.5)%N-N*.5;k.total+=diff;k.index=next;
    }
    const player=r.racers[0],pos=kartPark.group.position;
    Lt.position.set(pos.x,pos.y+24,pos.z+15);Lt.lookAt(pos.x,pos.y,pos.z);
    const rank=1+r.racers.slice(1).filter(k=>k.total>player.total).length;
    if(!r.done&&player.total>=3*N){r.done=true;r.result='🏁 จบอันดับ '+rank+' · '+r.time.toFixed(1)+' วินาที';}
    r.hud.querySelector("span").textContent=r.result||(r.time<0?'เตรียมออกตัว '+Math.ceil(-r.time):'รอบ '+Math.min(3,1+Math.floor(Math.max(0,player.total)/N))+'/3 · อันดับ '+rank+'/4');
  }
