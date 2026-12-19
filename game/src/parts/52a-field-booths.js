  // Local +Z faces the players. The two pitches face opposite directions.
  function fieldKiosk(g,football){
    const oak=new X({map:Cn(0xb97a48,"#814429"),roughness:.74}),rim=Ae(0x643721,.72),
      gold=Ae(0xf5b845,.33,{metalness:.38}),paper=Ae(0xffedcd,.81),red=Ae(0xcb382a,.72),
      paint=Ae(football?0x265689:0x416644,.7),ink=Ae(0x2c2522,.7),light=Ae(0xffdc81,.42,{emissive:0xffad3e,emissiveIntensity:1.3});
    function put(geo,m,x,y,z){const o=new R(geo,m);o.position.set(x,y,z);g.add(o);return o}
    const box=(w,h,d,m,x,y,z)=>put(new ee(w,h,d),m,x,y,z),
      round=(a,b,h,m,x,y,z)=>put(new re(a,b,h,18),m,x,y,z),
      orb=(r,m,x,y,z)=>put(new we(r,12,9),m,x,y,z),
      cord=(points,r,m)=>ccsDesignTube(g,points,r,m);
    if(football)box(3.91,.35,1.99,rim,0,-.175,-.37);
    box(3.93,.088,2.01,oak,0,.044,-.37);
    if(!football)for(const x of [.67,.91])box(.015,.53,.015,rim,x,1.917,.38);
    box(2.57,.82,.5,paint,0,.45,.02);
    for(let i=-7;i<=7;i++)box(.159,.68,.038,football?paint:paper,i*.17,.47,.284);
    for(const y of [.1,.84])box(2.72,.105,.65,oak,0,y,0);
    for(const d of [-1,1]){
      const x=d*1.24;
      for(const z of [.24,-1.15]){
        box(.12,2.34,.12,oak,x,1.17,z);
        box(.147,.095,.147,gold,x,.92,z);
      }
      box(.12,.14,1.79,rim,x,2.28,-.45);
      box(.37,.082,1.7,oak,x,.83,-.52);
      box(.07,.42,.065,rim,x,2.47,-.46);
      for(const k of [-1,1])box(.085,.09,1.23,oak,x,2.61,-.46+k*.488).rotation.x=k*.61;
      const lx=d*1.44;
      cord([[x,2.19,.24],[lx,2.19,.24],[lx,2.04,.24]],.019,ink);
      box(.153,.207,.153,light,lx,1.91,.24);
      for(const y of [1.79,2.03])box(.207,.035,.207,ink,lx,y,.24);
      for(const a of [-.078,.078])for(const b of [-.078,.078])box(.016,.23,.016,ink,lx+a,1.91,.24+b);
      round(.035,.15,.1,rim,lx,2.093,.24);
    }
    const tiles=[oak,Ae(0xbc7440,.8),Ae(0x985431,.8)];
    for(let i=-5;i<=5;i++){
      const m=football?(i%2?red:paper):tiles[(i+6)%3];
      for(const k of [-1,1]){
        box(.286,.085,1.38,m,i*.284,2.638,-.46+k*.56).rotation.x=k*.61;
        if(!football)for(let n=1;n<5;n++)box(.282,.037,.28,tiles[(i+6+n)%3],i*.284,3.11-n*.15,-.46+k*n*.215).rotation.x=k*.61;
      }
      orb(.142,m,i*.284,2.23,.665).scale.z=.23;
    }
    box(3.21,.125,.145,oak,0,3.058,-.46);
    const wire=[];
    for(let n=-5;n<=5;n++){
      const x=n*.248,y=1.975+.23*(x/1.24)**2;
      wire.push([x,y,.35]);orb(.046,light,x,y-.057,.35);
    }
    cord(wire,.011,rim);
    if(football){
    // Cup, side handles and registration book
    box(.34,.1,.26,rim,.82,.945,0);
    round(.075,.12,.17,gold,.82,1.077,0);
    round(.19,.075,.31,gold,.82,1.303,0);
    round(.2,.2,.027,gold,.82,1.46,0);
    for(const d of [-1,1])cord([[.82+.17*d,1.4,0],[.82+.29*d,1.409,0],[.82+.246*d,1.27,0],[.82+.11*d,1.22,0]],.019,gold);
    }
    box(.42,.025,.31,paper,.04,.911,.075).rotation.y=.16;
    box(.023,.025,.255,ink,.163,.94,.061).rotation.y=-.47;
    if(football){
    for(let n=0;n<3;n++)box(.6,.097,.52,oak,-1.62,.067+n*.119,-.05);
    for(let n=0;n<5;n++){
      const x=-1.62+(n%2-.5)*.25,y=n===4?.554:.367,z=-.2+Math.floor(n/2)*.24;
      if(football&&ze("football")){if(n===4)continue;const b=je("football",.255);g.add(b);b.position.set(x,y,z)}   // v331: ลบลูกที่ 5 ที่ลอยเหนือเคาน์เตอร์ (จุดกำเนิดโมเดลอยู่ใต้ลูก วางที่ 1.035 จึงลอยสูงกว่าโต๊ะ ~14 ซม.)
      else orb(.127,[gold,red,paint,paper,gold][n],x,y,z);
    }
    }
    if(football){
      ccsDesignSign(g,"ซุ้มพี่บอล",1.88,.49,0,.47,.316,0x214c76,0xffefc2);
      for(const k of [-1,1])box(.147,.011,.21,k===1?red:gold,-.32+.09*k,.904,.037).rotation.y=k*.23;
    }else{
      box(2.4,1.6,.07,oak,0,1.37,-1.162);
      box(2.04,.49,.074,rim,0,2.66,.46);
      ccsDesignSign(g,"ครูฝึกน้องหมา",1.98,.434,0,2.66,.503,0x844522,0xffedb8);
      for(const [x,y,r] of [[0,.411,.14],[-.189,.536,.061],[-.071,.636,.068],[.071,.636,.068],[.189,.536,.061]])orb(r,oak,x,y,.336).scale.z=.38;
      const ball=m3(.186);ball.position.set(-.86,1.081,0);g.add(ball);
      for(const [i,color] of [16740241,6080757,10215773].entries()){
        const ring=put(new vt(.514,.064,10,32),Ae(color,.4),.718,.921+i*.052,0);
        ring.rotation.x=Math.PI/2;ring.scale.setScalar(.367);
      }
      for(const x of [-.491,1.061]){
        box(.205,.025,.205,ink,x,.907,0);
        put(new yt(.12,.35,10),Ae(16747034,.5),x,1.047,0).scale.setScalar(.72);
        round(.032,.048,.046,paper,x,1.055,0);
      }
      for(const x of [-.99,-.74,.74,.99]){
        box(.099,.29,.042,red,x,1.38,-1.1);
        orb(.11,gold,x,1.554,-1.04).scale.z=.36;
      }
    }
    g.traverse(o=>{if(o.isMesh)o.receiveShadow=true});
  }

  function fieldGarden(group,left,right,front,back,gate){
    // Batch repeated fence boards, flowers, pennants and lanterns.
    const shapes=[new ee(),new we(1,8,6),new yt(1,1,4)], batches=[[],[],[],[]];
    const add=(i,col,x,y,z,w,h,d,angle=0)=>batches[i].push([col,x,y,z,w,h,d,angle]);
    const wood=0x915532, honey=0xc08045, ivory=0xffefce, colors=[0xf07458,0x48afbd,0xffbe43,0xffefca];
    for(const [x,z,X,Z] of [[left,front,gate-1.6,front],[gate+1.6,front,right,front],[left,back,right,back],[left,front,left,back],[right,front,right,back]]){
      const L=Math.hypot(X-x,Z-z),n=Math.ceil(L/.35),side=x===X;
      for(let k=0;k<n;k++){
        const u=(k+.5)/n,a=x+(X-x)*u,b=z+(Z-z)*u;
        add(0,ivory,a,.41,b,side?.098:.235,.74,side?.235:.098);
        add(2,ivory,a,.854,b,side?.075:.166,.16,side?.166:.075,.785);
        if(!side&&z===front&&k%2===0)add(2,colors[(k/2)%4],a,.56,b-.12,.22,-.32,.04);
      }
      const spans=Math.ceil(L/7);
      for(let k=0;k<=spans;k++){
        const u=k/spans,a=x+(X-x)*u,b=z+(Z-z)*u;
        if(k===spans&&side||k===0&&side)continue;
        const tall=z===back||side||Math.abs(a-gate)<1.7||k===0||k===spans;
        const h=tall?2.76:1.1;
        add(0,wood,a,h/2,b,.17,h,.17);
        for(let j=0;j<4;j++)add(0,0xbda57d,a,.12+j*.23,b,.39,.218,.39);
        add(0,honey,a,.99,b,.48,.12,.48);
        add(3,0xffdc7c,a,h+.19,b,.28,.38,.28);
        add(2,0x48362e,a,h+.51,b,.4,.27,.4,.785);
        if(k<spans&&(side||z===back)){
          const wire=[];
          for(let j=0;j<=10;j++){
            const v=j/10,xx=a+(X-x)*v/spans,zz=b+(Z-z)*v/spans,y=h-.58*Math.sin(v*Math.PI);
            wire.push([xx,y,zz]);
            if(j&&j<10)add(3,0xffe29b,xx,y-.075,zz,.105,.148,.105);
          }
          ccsDesignTube(group,wire,.019,Ae(0x543827,.7));
        }
        if(Math.abs(a-gate)>2)for(let j=0;j<11;j++){
          const xx=a+.62*Math.cos(j*2.4),zz=b+.44*Math.sin(j*2.4),y=.26+.09*Math.cos(j*3);
          add(1,j%2?0x4f8034:0x739341,xx,y,zz,.38,.29,.31);
          add(1,colors[j%4],xx,y+.25,zz,.079,.084,.079);
        }
      }
    }
    for(const x of [gate-1.6,gate+1.6])for(let n=0;n<7;n++){
      add(1,0x4d7731,x+.14*Math.sin(n*2),2.06+n*.19,front-.14,.153,.21,.11);
      add(1,colors[n%4],x+.14*Math.sin(n*2),2.06+n*.19,front-.24,.064,.064,.064);
    }
    add(0,wood,gate,3.35,front,3.46,.76,.35);
    for(const x of [gate-2.85,gate+2.85]){
      add(0,wood,x,.44,back-1,.16,.89,.7);
      add(0,wood,x+1.75,.44,back-1,.16,.89,.7);
      for(let i=0;i<3;i++){
        add(0,honey,x+.87,.51,back-1.28+i*.23,2.16,.09,.21);
        add(0,honey,x+.87,.72+i*.19,back-.71,2.16,.17,.08);
      }
    }
    batches.forEach((list,i)=>{
      const mesh=new di(shapes[i]??shapes[1],i===3?new be({color:0xffffff}):Ae(0xffffff,.78),list.length);
      const obj=new J();
      list.forEach(([color,x,y,z,w,h,d,angle],k)=>{
        obj.position.set(x,y,z);obj.scale.set(w,Math.abs(h),d);obj.rotation.set(h<0?Math.PI:0,angle,0);obj.updateMatrix();
        mesh.setMatrixAt(k,obj.matrix);mesh.setColorAt(k,new ae(color));
      });
      mesh.receiveShadow=true;group.add(mesh);
    });
  }
