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

