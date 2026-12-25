  // Pier coordinates run from the beach towards +Z. Deck and swim tests share this footprint.
  function pierFloor(x,z){
    const d=z-Rt;
    if(Math.abs(x)<1.9&&d>-1.45&&d<23.4)return d<-.95?.12:d<-.48?.24:.36;
    if(x<=-1.9&&x>-4.18&&((d>8&&d<10.8)||(d>18&&d<21.6)))return .36;
    return null;
  }
  function qM(scene){
    const deck=new J(),solids=[],lights=[];
    scene.add(deck);deck.position.z=Rt;
    const mat=color=>new X({color,roughness:.83});
    const grain=Qr(512,128,(c)=>{const w=512,h=128;
      c.fillStyle="#fff1dd";c.fillRect(0,0,w,h);
      for(let i=0;i<240;i++){
        c.strokeStyle="rgba(73,36,13,"+(.025+.13*Math.random())+")";
        const x=Math.random()*w,y=Math.random()*h;
        c.beginPath();c.moveTo(x,y);c.bezierCurveTo(x+64,y-5,x+92,y+4,x+200,y);c.stroke();
      }
      Ch(c,w,h,15);
    });
    const timber=[0xcf935a,0xb67945,0xd39964,0x925633,0x764126,0xa1653e].map(color=>new X({map:grain,emissiveMap:grain,color,roughness:.86}));
    const [pine,oak,honey,beam,dark,cedar]=timber,iron=mat(0x433939),cord=mat(0xd3a66c),red=mat(0xd14328),white=mat(0xffedca);
    const halo=Qr(64,64,c=>{const grad=c.createRadialGradient(32,32,0,32,32,32);grad.addColorStop(0,"#fff");grad.addColorStop(1,"transparent");c.fillStyle=grad;c.fillRect(0,0,64,64)});
    const light=new be({color:0xffdd87}),cube=new ee(1,1,1),pole=new re(1,1,1,16),ball=new we(1,12,8);
    const pools=[];
    function spill(x,z,w,d){
      const m=new be({map:halo,color:0xffa047,transparent:true,opacity:0,depthWrite:false,blending:$i});
      const floor=new R(new Te(w,d),m);
      floor.rotation.x=-Math.PI/2;floor.position.set(x,.371,z);deck.add(floor);pools.push(m);
    }
    for(const s of [-1,1]){spill(s*1.04,.74,1.69,2.35);spill(s*1.02,18.2,1.72,4.1)}
    spill(0,20,3.74,4.92);spill(.48,9.5,2.82,7);spill(.64,13.1,2.52,3.6);
    let root=deck;
    function put(geo,m,x,y,z,w,h,d){
      const o=new R(geo,m);root.add(o);o.position.set(x,y,z);o.scale.set(w,h,d);return o;
    }
    const box=(m,x,y,z,w,h,d)=>put(cube,m,x,y,z,w,h,d);
    const post=(m,x,y,z,r,h)=>put(pole,m,x,y,z,r,h,r);
    function rail(m,a,b,w,h=w){
      const start=new H(...a),end=new H(...b),mid=start.clone().lerp(end,.5);
      const o=box(m,mid.x,mid.y,mid.z,start.distanceTo(end),h,w);
      o.quaternion.setFromUnitVectors(new H(1,0,0),end.sub(start).normalize());return o;
    }
    const line=(m,a,b,c,r)=>ccsDesignTube(root,[a,b,c],r,m);
    const block=(x,z,hw,hd)=>solids.push({x,z:Rt+z,hw,hd});
    function lamp(x,y,z){
      box(light,x,y,z,.245,.33,.245);
      for(let a of [-1,1])for(let b of [-1,1])box(iron,x+a*.13,y,z+b*.13,.027,.36,.027);
      box(iron,x,y-.19,z,.32,.05,.32);
      put(new re(.07,.26,.16,4),iron,x,y+.24,z,1,1,1).rotation.y=.785;
      post(iron,x,y+.4,z,.024,.23);
      const glow=new zi(new vi({map:halo,color:0xffb647,transparent:true,depthWrite:false,opacity:.56,blending:$i}));
      glow.scale.setScalar(1.14);glow.position.set(x,y,z);root.add(glow);
    }
    function pile(x,z){
      post(beam,x,-.5,z,.158,3.85);post(pine,x,1.44,z,.15,.028);
      for(let h of [1.17,1.225,1.28])post(cord,x,h,z,.18,.05);
      post(iron,x,.08,z,.17,.12);
    }
    function platform(x,z,w,len,num){
      box(dark,x,.165,z,w-.05,.15,len);
      for(let i=0;i<num;i++){
        const p=z-len/2+(i+.5)*len/num;
        box(timber[(i*7+Math.floor(i/4))%3],x,.3,p,w,.12,len/num-.014);
        for(const s of [-1,1])post(iron,x+s*(w/2-.25),.361,p,.024,.006);
      }
    }
    platform(0,11.46,3.8,23.88,60);
    box(dark,0,-.12,-.96,3.54,.32,.93);
    for(const [z,y] of [[-1.2,.06],[-.72,.18]])box(oak,0,y,z,3.68,.12,.47);
    for(const [z,l,n] of [[9.4,2.8,7],[19.8,3.6,9]]){
      platform(-3.04,z,2.28,l,n);
      for(const sign of [-1,1])pile(-4,z+sign*(l/2-.16));
    }
    for(const side of [-1,1]){
      const x=side*1.79;
      const stops=[0,3.8,7.95,10.85,14.4,18,21.6,23.18];
      stops.forEach((z,i)=>{
        if(z!==18&&z!==21.6)pile(x,z);
        if(i&&!(side<0&&i===3)&&i<6){
          const a=stops[i-1];
          line(cord,[x,1.2,a],[x,.87,(z+a)/2],[x,1.2,z],.041);
        }
      });
      box(beam,x,1.98,0,.25,3.45,.25);
      rail(dark,[x,2.67,0],[x*.58,3.46,0],.16);
      box(iron,x,.72,0,.29,.7,.29);
      box(iron,x,3.25,-.39,.064,.07,.84);
      lamp(x,2.75,-.75);
      post(iron,x*.44,3.24,0,.024,.54);
    }
    box(beam,0,3.56,0,4.38,.26,.28);
    box(oak,0,2.89,0,2.12,.57,.105);
    ccsDesignSign(deck,"P I E R",1.99,.49,0,2.89,-.06,0xbe8854,0x442318,Math.PI,.21);
    for(let n=0;n<8;n++)put(new vt(.47,.113,10,12,Math.PI/4),n%2?red:white,-1.99,1,3.8,1,1,1).rotation.set(0,-Math.PI/2,n*Math.PI/4);
    for(const z of [6,13]){
      box(beam,1.77,2,z,.16,3.5,.16);
      box(iron,1.48,3.57,z,.68,.07,.07);lamp(1.19,3.07,z);
    }
    line(iron,[1.77,3.58,6],[1.77,2.95,9.5],[1.77,3.58,13],.022);
    for(let i=-4;i<=4;i++){
      const y=2.95+.63*(i/5)**2,z=9.5+.7*i;
      post(iron,1.77,y-.075,z,.045,.15);put(ball,light,1.77,y-.195,z,.092,.128,.092);
    }
    for(const [z,y] of [[7,.8],[7.93,.8],[7.44,1.69]]){
      box(oak,1.23,y,z,.86,.84,.85);
      for(let a of [-1,1]){
        box(beam,.78,y+.376*a,z,.075,.09,.88);box(beam,.78,y,z+.39*a,.075,.8,.09);
        box(beam,1.23,y+.38*a,z-.433,.9,.087,.05);
      }
      rail(pine,[.73,y-.34,z-.34],[.73,y+.34,z+.34],.09);
    }
    block(1.24,7.5,.47,.94);
    // Woven fish trap and coils on the wharf
    for(let k=0;k<12;k++){
      const a=Math.PI*k/6;
      for(let sign of [-1,1])rail(cord,[1.24+.42*Math.cos(a),.38,8.96+.42*Math.sin(a)],[1.24+.14*Math.cos(a+sign),1.08,8.96+.14*Math.sin(a+sign)],.015);
    }
    for(let k=0;k<6;k++)put(new vt(.42-.055*k,.017,6,24),k%5?cord:dark,1.24,.39+k*.137,8.96,1,1,1).rotation.x=Math.PI/2;
    for(let k=0;k<4;k++)put(new vt(.15+k*.043,.025,6,28),cord,1.26,1.625,10,1,1,1).rotation.x=Math.PI/2;
    post(cedar,1.26,.98,10,.48,1.23);
    for(let y of [.52,1.02,1.48])post(iron,1.26,y,10,.495,.083);
    block(1.26,10,.48,.48);
    for(let n=0;n<4;n++)box(oak,1.06+.18*n,.89,14.95,.16,.09,2.6);
    for(let n=0;n<2;n++)box(pine,1.67,1.2+.22*n,14.95,.09,.18,2.6);
    for(let z of [13.91,15.99]){
      box(dark,1.63,.98,z,.093,1.24,.12);
      box(dark,1.1,.6,z,.12,.5,.12);
    }
    block(1.38,14.95,.38,1.3);
    rail(dark,[.96,.39,16.4],[1.5,2.85,15.56],.043);
    line(iron,[1.5,2.85,15.56],[1.48,2.94,15.38],[1.29,1.66,15.35],.008);
    box(beam,-3.27,.62,8.71,.75,.5,.44);box(iron,-3.27,.92,8.71,.36,.1,.07);
    for(const z of [19.3,20.25]){
      line(iron,[-3.92,.35,z],[-4.24,.72,z],[-4.52,.32,z],.044);
      post(iron,-4.52,-.42,z,.045,1.52);
    }
    for(let n=0;n<5;n++)box(iron,-4.52,.21-.31*n,19.775,.09,.077,.96);
    // Open gables and a clear seaward exit.
    for(const z of [18,21.6]){
      for(const s of [-1,1])post(dark,s*1.78,-.96,z,.17,2.48);
      for(const s of [-1,1]){
        box(beam,s*1.78,2.05,z,.23,3.42,.23);
        rail(beam,[s*1.78,2.7,z],[s*1.02,3.52,z],.153);
        rail(dark,[s*2.22,3.46,z],[0,4.95,z],.18);
      }
      box(beam,0,3.57,z,3.89,.21,.23);box(dark,0,4.19,z,.14,1.22,.14);
    }
    for(const s of [-1,1]){
      box(dark,1.8*s,3.56,19.8,.2,.23,4.41);
      for(let n=0;n<12;n++)for(let k=0;k<3;k++){
        const u=(k+.5)/3;
        box(timber[(n+2*k)%3],s*2.29*u,5.05-1.54*u,17.6+n*.4,.95,.12,.392).rotation.z=-s*.592;
      }
      lamp(1.9*s,3.04,17.8);
    }
    box(beam,0,5.12,19.8,.25,.22,4.93);
    for(let y of [.52,1.4])box(beam,1.78,y,19.8,.12,.115,3.6);
    for(let n=1;n<11;n++)box(oak,1.78,.95,18+n*.33,.067,.87,.072);
    for(let z of [0,9,19]){
      const l=new En(0xffb957,0,6,1.6);l.position.set(z===9?1:0,2.44,z);deck.add(l);lights.push(l);
    }
    // Batch repeated boards, nails and supports by shared geometry and material.
    ccsSafe(ccsNudge,deck);   // v364
    for(const group of [deck]){
      group.userData.noMerge=true;
      const batches=new Map();
      for(const o of group.children){
        if(!o.isMesh)continue;
        o.userData.noOcc=true;
        if(![cube,pole,ball].includes(o.geometry))continue;
        const key=o.geometry.id+":"+o.material.id;
        if(!batches.has(key))batches.set(key,[]);
        batches.get(key).push(o);
      }
      for(const arr of batches.values()){
        const m=new di(arr[0].geometry,arr[0].material,arr.length);
        arr.forEach((o,k)=>{o.updateMatrix();m.setMatrixAt(k,o.matrix);group.remove(o)});
        m.castShadow=m.receiveShadow=true;m.userData.noOcc=true;group.add(m);
      }
    }
    return {ship:new J(),solids,bulbMat:light,setNight(on){
      for(const m of timber){m.emissive.setHex(on?0x431e08:0)}
      for(const m of pools)m.opacity=on?.48:0;
      for(const l of lights)l.intensity=on?5:0;
    }};
  }

  // Project water occupants outside the main span and the two landing platforms.
  function pierClear(p,r){
    const z=p.z-Rt;
    if(z<=-1.45-r||z>=23.4+r||p.x>=1.9+r||p.x<=-4.18-r)return false;
    const wing=(z>8-r&&z<10.8+r)||(z>18-r&&z<21.6+r);
    const left=(wing?-4.18:-1.9)-r;
    if(p.x<=left)return false;
    let dist=1.9+r-p.x,axis="x",value=1.9+r;
    if(p.x-left<dist){dist=p.x-left;value=left}
    if(wing&&r<3.6&&p.x<=-1.9-r){
      const start=z<14?8:18,end=z<14?10.8:21.6;
      if(z-start+r<dist){dist=z-start+r;axis="z";value=Rt+start-r}
      if(end+r-z<dist){dist=end+r-z;axis="z";value=Rt+end+r}
    }
    if(z+1.45+r<dist){dist=z+1.45+r;axis="z";value=Rt-1.45-r}
    if(23.4+r-z<dist){axis="z";value=Rt+23.4+r}
    const delta=value-p[axis];p[axis]=value;
    const v="v"+axis;
    if(p[v]*delta<0)p[v]*=-.32;
    return axis;
  }
  function rollingHeight(ball,dt,r,depth){
    const p=ball.pos;
    const ground=pierFloor(p.x,p.z);
    if(ground!==null)return ground+r+ball.y;
    if(p.z<Rt-1.4)return r+ball.y+Math.max(0,marketGround(p.x,p.z))-Math.min(depth,.2);
    const water=ccsFloatHeight(p.x,p.z),sand=Lc(p.z);
    const target=Math.max(sand+r,water+.60*r);
    const k=Math.min(.05,dt);
    if(!Number.isFinite(ball.level)){ball.level=target;ball.heave=0}
    ball.heave+=((target-ball.level)*85-15*ball.heave)*k;
    ball.level=Math.max(sand+r,ball.level+ball.heave*k);
    if(water>sand+.3*r){
      ball.vel.x+=(water-ccsFloatHeight(p.x+.31,p.z))*6*k;
      ball.vel.z+=((water-ccsFloatHeight(p.x,p.z+.31))*6-.09)*k;
    }
    return ball.level+ball.y;
  }
  function marketGround(x,z){
    if(z<10||z>71||x<-40||x>4)return 0;
    if((z<=62.15&&Math.abs(x-marketX(z))<1.52)||(x>=-22.8&&x<=1.56&&Math.abs(z-61.78)<.95)||(Math.abs(x)<1.12&&z>=62.7))return .019;
    if(z>=59.5&&z<60.5&&x>=-20.85&&x<-.16)return .044;
    return 0;
  }
