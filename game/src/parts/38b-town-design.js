  function ccsShelfSlab(width,height,depth,radius){
    const shape=new mn(), x=width/2, y=depth/2, r=Math.min(radius,x,y);
    shape.moveTo(-x+r,-y);shape.lineTo(x-r,-y);shape.quadraticCurveTo(x,-y,x,-y+r);
    shape.lineTo(x,y-r);shape.quadraticCurveTo(x,y,x-r,y);shape.lineTo(-x+r,y);
    shape.quadraticCurveTo(-x,y,-x,y-r);shape.lineTo(-x,-y+r);shape.quadraticCurveTo(-x,-y,-x+r,-y);
    const bevel=Math.min(.012,height/4);
    const geo=new yi(shape,{depth:height-2*bevel,bevelEnabled:true,bevelThickness:bevel,bevelSize:bevel,bevelSegments:2,curveSegments:6});
    geo.rotateX(-Math.PI/2);geo.center();return geo;
  }
  function ccsRoundedMesh(group,w,h,d,r,mat,x,y,z){
    const mesh=new R(new Dc(w,h,d,1,r),mat);mesh.position.set(x,y,z);group.add(mesh);return mesh;
  }
  function ccsDesignTube(group,points,r,mat){
    const curve=new Xi(points.map(p=>new H(...p)));
    const mesh=new R(new Yi(curve,24,r,8,false),mat);group.add(mesh);return mesh;
  }
  function ccsDesignSign(group,text,w,h,x,y,z,bg,fg,rotate=0,glow=.48){
    const map=ei(text,bg,fg,512,Math.max(96,Math.round(512*h/w)),462);
    const mat=new X({map,emissiveMap:map,emissive:0xffffff,emissiveIntensity:glow,roughness:.55});
    const mesh=new R(new Te(w,h),mat);mesh.position.set(x,y,z);mesh.rotation.y=rotate;group.add(mesh);return mat;
  }
  function ccsArchShell(group,w,rise,thick,d,mat,y,z){
    const s=new mn();
    s.moveTo(-w/2,0);s.bezierCurveTo(-w*.43,rise*1.31,w*.43,rise*1.31,w/2,0);
    s.lineTo(w/2-thick,0);
    s.bezierCurveTo(w*.43-thick,rise*1.31-thick,-w*.43+thick,rise*1.31-thick,-w/2+thick,0);s.closePath();
    const mesh=new R(new yi(s,{depth:d,bevelEnabled:true,bevelThickness:.023,bevelSize:.021,bevelSegments:2,curveSegments:15}),mat);
    mesh.position.set(0,y,z);group.add(mesh);return mesh;
  }
  function ccsShopStreetDesign(g,def,nightM){
    if(def.id==="grocery")return martStreet(g,def,nightM);   // v355: หน้าร้านถูกจังโฉมใหม่
    const w=def.w,d=def.d;
    const metal=Ae(0x425360,.39,{metalness:.4}), cream=Ae(0xf3e4cc,.52), timber=Ae(0xa07353,.71);
    const add=(w,h,d,r,mat,x,y,z)=>ccsRoundedMesh(g,w,h,d,r,mat,x,y,z);
    const sign=(text,w,h,x,y,z,bg,fg,glow=.18)=>{
      const m=ccsDesignSign(g,text,w,h,x,y,z,bg,fg,0,glow);
      nightM.push({m,day:glow,night:Math.max(.66,glow)});
    };
    if(def.id==="groom"){
      const plum=Ae(0x783957,.59), rose=Ae(0xd59a99,.56);
      const skylight=Ae(0xd6e7e7,.24,{metalness:.25});
      ccsArchShell(g,w-.24,.69,.16,1.14,rose,2.57,-.037);
      for(let i=0;i<5;i++){
        const z=.09+i*.196;
        ccsArchShell(g,w-.22,.70,.06,.045,i%2?cream:plum,2.575,z);
      }
      ccsArchShell(g,w-.68,1.14,.2,d-.27,plum,4.56,-d+.23);
      ccsArchShell(g,w-.91,1.03,.17,d-.30,skylight,4.56,-d+.18);
      add(w*.73,.67,.25,.24,cream,0,3.84,.22);
      sign(def.name,w*.62,.42,0,3.86,.351,0xf3e4cc,0x793858);
      for(const x of [-w/2+.4,w/2-.4])add(.20,2.51,.19,.064,plum,x,1.28,.13);
    }else if(def.id==="petshop"){
      chowStore(g,true);
    }else{
      const ink=Ae(0x302a32,.52),red=Ae(0xbc3022,.54),gold=Ae(0xffba32,.48),
        lit=Ae(0xffcd66,.44,{emissive:0xff9a19,emissiveIntensity:1.1});
      const ball=(x,y,z,r,m)=>{
        const o=new R(new we(r,16,12),m);o.position.set(x,y,z);g.add(o);return o;
      };
      add(w+.43,1.17,d+.54,.09,ink,0,4.06,-d/2);
      for(const [y,h,m] of [[3.77,.099,gold],[4.04,.443,red],[4.32,.11,gold],[4.56,.04,lit]])
        add(w+.48,h,d+.59,.018,m,0,y,-d/2);
      add(4.51,1.19,.25,.084,ink,0,4.142,.396);
      sign("ถูกจัง! มาร์ท",4.18,.744,0,4.216,.528,0x302a32,0xffbd43,.68);
      sign("BARGAIN  WONDERLAND",3,.221,0,3.749,.528,0x302a32,0xffedb5,.52);
      for(let i=0;i<20;i++){
        const x=(i-9.5)*w/20,m=i%2?gold:red;
        add(w/20+.005,.073,1.24,.022,m,x,3.205,.65).rotation.x=.34;
        ball(x,3.007,1.228,w/40,m).scale.z=.18;
      }
      // A sculpted shop mascot peeks over the fascia.
      const fur=Ae(0xdc8737,.7);
      ball(0,5.132,0,.646,fur).scale.z=.73;
      ball(0,4.956,.368,.395,cream).scale.set(1.21,.77,.57);
      ball(0,5.043,.595,.089,ink);
      for(const side of [-1,1]){
        const ear=new R(new yt(.238,.49,8),fur);ear.position.set(side*.416,5.577,0);ear.rotation.z=-side*.32;g.add(ear);
        ball(side*.238,5.242,.437,.059,ink);
        ball(side*.556,4.795,.346,.165,cream);
        for(const y of [3.79,4.06,4.33])add(1.59,.094,.05,.019,lit,side*3.134,y,.33);
        add(.234,3.55,.269,.025,red,side*(w/2-.1),1.774,.115);
        for(const n of [1.42,3.47]){
          const x=side*n;
          add(.027,.42,.027,.01,ink,x,2.86,.857);
          ball(x,2.46,.857,.181,lit).scale.y=1.52;
          for(const y of [2.21,2.71])add(.206,.062,.2,.02,ink,x,y,.857);
        }
        for(let i=0;i<3;i++){
          const rack=new J();rack.position.set(side*(1.56+i*.86),0,.689);
          g.add(rack);
          const k=i+(side>0?3:0);
          ccsMarketDisplay(rack,["ผลไม้สด","ขนมปัง","ขนมกรุบ","อาหารพร้อมทาน","นมสด","เครื่องดื่ม"][k],k,true);
        }
        // Side bays use local +Z as their outward normal.
        const bay=new J();bay.position.set(side*(w/2+.008),0,-d/2);bay.rotation.y=side*Math.PI/2;g.add(bay);
        const panel=(x,y,z,a,b,c,m)=>ccsRoundedMesh(bay,a,b,c,.018,m,x,y,z);
        panel(0,.35,0,d-.12,.69,.057,timber);
        panel(0,2.94,.17,3.99,.09,.62,red).rotation.x=.24;
        ccsDesignSign(bay,side>0?"รับสินค้า • STAFF":"ถูกจัง! • SALE",2.41,.51,0,2.403,.042,0xbc3022,0xffeb93);
        if(side>0){
          panel(0,1,.05,1.29,2,.09,metal);panel(.45,.96,.117,.203,.057,.06,gold);
          for(const x of [-1.45,1.45])for(let n=0;n<3;n++)panel(x,.18+n*.35,.18,.79,.33,.42,n%2?red:timber);
        }else for(let i=-1;i<=1;i++){
          const rack=new J();rack.position.set(i*.91,0,.243);bay.add(rack);
          ccsMarketDisplay(rack,["ขนม","เครื่องดื่ม","เบเกอรี่"][i+1],[2,5,1][i+1],true);
        }
      }
      add(1.38,2.28,.112,.05,metal,-1.204,1.14,-d);
      add(1.78,.09,.56,.04,ink,-1.2,2.41,-d-.23);
      ccsDesignSign(g,"พนักงานเท่านั้น",1.13,.27,-1.2,1.58,-d-.064,0x302a32,0xffcb65,Math.PI);
      for(const x of [.7,2.42]){
        add(1.22,.81,.35,.054,metal,x,2.35,-d-.142);
        for(let n=-3;n<=3;n++)add(.97,.039,.049,.011,ink,x,2.35+n*.083,-d-.33);
        for(let n=0;n<4;n++)add(1.16,.172,.68,.025,timber,x,.106+n*.196,-d-.274);
      }
    }
  }
  function ccsMarketDisplay(group,label,index,outside=false){
    const colors=[0xd88e43,0x668e72,0xb84657,0x90669b,0x466e94,0xbb764c];
    const palette=[
      ["dk_apple","dk_banana","Orange","Apple_Red"],
      ["dk_bread_1","Bread_2","Bread_3","jbread_6"],
      ["dk_chips_1","dk_chips_0","jcandy_5","Chips_1"],
      ["dk_bento","dk_nuggets","dk_cereal_a","dk_fc_27"],
      ["dk_fc_5","dk_fc_37","dk_milk","Bottle_2"],
      ["dk_soda_c","soda_7","dk_fc_36","dk_milk"],
    ];
    const base=Ae(0x293541,.61), enamel=Ae(colors[index],.53), wood=Ae(0x955f3c,.72), tape=Ae(0xffbc5e,.54);
    const round=(w,h,d,r,mat,x,y,z)=>ccsRoundedMesh(group,w,h,d,r,mat,x,y,z);
    const height=outside?1.25:1.66, width=outside?.76:1.44, depth=outside?.57:.87;
    round(width,height,.11,.036,base,0,height/2,-depth/2+.065);
    round(width,.14,depth,.044,base,0,.107,0);
    for(const x of [-width/2+.056,width/2-.056])round(.10,height,.12,.04,enamel,x,height/2,depth*.24);
    for(let row=0;row<(outside?2:3);row++){
      const y=.32+row*.39;
      round(width-.03,.079,depth,.027,index<2?wood:enamel,0,y,0);
      round(width-.06,.068,.064,.02,tape,0,y+.02,depth/2);
      for(let i=0;i<(outside?3:5);i++){
        const x=(i/(outside?2:4)-.5)*(width-.24);
        const model=palette[index][(i+row*2)%4];
        const id=ze(model)?model:palette[index].find(id=>ze(id));
        const prop=id?je(id,outside?.218:.255):null;
        if(prop){
          prop.position.set(x,y+.048,depth*.13);prop.rotation.y=(i%3-1)*.22;group.add(prop);
        }else{
          const pack=Ae(colors[(index+i+row)%6],.53);
          round(.118,.165,.102,.022,pack,x,y+.128,depth*.1);
          round(.090,.045,.013,.006,tape,x,y+.13,depth*.1+.052);
        }
      }
    }
    round(width+.01,.32,.13,.07,enamel,0,height+.035,depth*.22);
    ccsDesignSign(group,label,width*.9,.25,0,height+.037,depth*.22+.07,colors[index],0xfff4cf,0,.45);
  }
  function ccsMarketInterior(a){
    const g=a.group;
    for(const [x,z,ry,index,label] of [
      [-5.2,2.53,0,2,"ขนมกรุบ"],[-5.2,-3.72,Math.PI,4,"ของใช้และอาหารเม็ด"],
      [6.25,6.62,Math.PI,0,"ผลไม้สด"],[8.5,6.62,Math.PI,1,"ขนมปังอบใหม่"],
    ]){
      const rack=new J();rack.position.set(x,0,z);rack.rotation.y=ry;g.add(rack);
      ccsMarketDisplay(rack,label,index);
      a.solids.push({x:a.origin.x+x,z:a.origin.z+z,hw:ry===0||ry===Math.PI?.74:.45,hd:ry===0||ry===Math.PI?.45:.74});
    }
    // Display the grocery models on the aisle ends.
    for(const [x,z,ry,k,label] of [[6.6,.146,Math.PI,5,"นมและเครื่องดื่ม"],[7.25,-5.99,Math.PI,3,"อาหารพร้อมทาน"]]){
      const rack=new J();rack.position.set(x,0,z);rack.rotation.y=ry;g.add(rack);
      ccsMarketDisplay(rack,label,k);
      a.solids.push({x:a.origin.x+x,z:a.origin.z+z,hw:.73,hd:.44});
    }
  }
  function ccsTownInterior(a){
    if(a.id==="grocery"){
      if(a.W>15)ccsMarketInterior(a);
      return;
    }
    const g=a.group,W=a.W/2,D=a.D/2;
    const clinic=a.id==="clinic",groom=a.id==="groom";
    const theme=clinic?[0x865437,0xffedcf,0xd5a576]:groom?[0x874664,0xf8ddd2,0xc691ab]:[0x905833,0xffedcf,0xd2a176];
    const [dark,pale,hue]=theme;
    const frame=Ae(dark,.55), shell=Ae(pale,.65), middle=Ae(hue,.65);
    const steel=Ae(0xbac3c4,.26,{metalness:.5}), brass=Ae(0xc49862,.28,{metalness:.58});
    const light=Ae(0xffe6cc,.36,{emissive:0xffdfa9,emissiveIntensity:.7});
    const add=(w,h,d,r,m,x,y,z)=>ccsRoundedMesh(g,w,h,d,r,m,x,y,z);
    for(const x of [-4.8,0,4.8]){
      add(3,.14,.48,.069,frame,x,4.52,-2);
      add(2.8,.047,.36,.022,light,x,4.426,-2);
      add(2.5,.14,.41,.067,frame,x,4.52,2.75);
      add(2.29,.048,.31,.022,light,x,4.42,2.75);
    }
    const banner=(label,x,y,z,w,rotation=0)=>ccsDesignSign(g,label,w,.32,x,y,z,dark,0xfff3db,rotation,.31);
    const wallRail=(x,z,angle,length)=>{
      const panel=add(length,.66,.12,.051,middle,x,1.14,z);panel.rotation.y=angle;
      const rail=add(length,.063,.154,.027,frame,x,1.49,z);rail.rotation.y=angle;
    };
    wallRail(0,-D+.07,0,W*1.97);
    wallRail(-W+.079,0,Math.PI/2,D*1.88);
    wallRail(W-.079,0,-Math.PI/2,D*1.88);
    if(clinic){
      vetWard(a);
      banner("ตรวจสุขภาพ • DNA",-W+.17,3.98,1.15,2.9,Math.PI/2);
      banner("จุดชั่งน้ำหนัก",W-.12,3.68,-1.5,2,-Math.PI/2);
      banner("พื้นที่รอพบคุณหมอ",W-.12,3.79,2.37,2.42,-Math.PI/2);
      // Counter, scrub sink and patient stools sit outside the exam/scale trigger footprints.
      add(2.2,.79,.63,.079,shell,-2.07,.395,-D+.48);
      add(2.30,.10,.72,.046,steel,-2.07,.824,-D+.48);
      add(.62,.071,.36,.031,frame,-2.27,.881,-D+.48);
      ccsDesignTube(g,[[-2.27,.86,-D+.27],[-2.27,1.11,-D+.27],[-2.27,1.14,-D+.54],[-2.27,1.04,-D+.54]],.025,steel);
      const dispenser=add(.25,.33,.16,.044,middle,-1.56,1.016,-D+.31);
      dispenser.rotation.y=.14;
      a.solids.push({x:a.origin.x-2.07,z:a.origin.z-D+.48,hw:1.15,hd:.37});
      for(const x of [-3.35,-2.4]){
        const top=new R(new re(.21,.22,.096,20),middle);top.position.set(x,.44,-D+1.42);g.add(top);
        const stem=new R(new re(.032,.038,.36,12),steel);stem.position.set(x,.22,-D+1.42);g.add(stem);
        const base=new R(new re(.17,.235,.06,20),steel);base.position.set(x,.032,-D+1.42);g.add(base);
        a.solids.push({x:a.origin.x+x,z:a.origin.z-D+1.42,hw:.23,hd:.23});
      }
    }else if(groom){
      banner("โซนอาบน้ำ", -W+.12,3.83,3.14,2.44,Math.PI/2);
      banner("โต๊ะตัดแต่งขน", .2,3.67,-D+.13,2.55);
      // v321: ผนังกระเบื้องโซนอาบน้ำย้ายไปอยู่ใน ccsDogSpaInterior
      const station=new J();station.position.set(.2,0,-4.29);g.add(station);
      ccsRoundedMesh(station,1.66,.128,.89,.059,frame,0,.848,0);
      ccsRoundedMesh(station,1.57,.043,.80,.018,middle,0,.926,0);
      ccsRoundedMesh(station,1.24,.11,.65,.049,steel,0,.091,0);
      const jack=new R(new re(.12,.178,.70,20),steel);jack.position.y=.46;station.add(jack);
      const mat=Ae(0x3a3443,.87);
      for(let i=0;i<14;i++)ccsRoundedMesh(station,.018,.013,.67,.005,mat,(i-6.5)*.10,.952,0);
      ccsDesignTube(station,[[.76,.8,-.30],[.76,1.92,-.30],[.62,2.08,-.30],[.22,2.08,-.30]],.031,brass);
      ccsDesignTube(station,[[.22,2.08,-.30],[.15,1.93,-.23],[.11,1.82,-.15],[.14,1.72,-.12]],.016,frame);
      a.solids.push({x:a.origin.x+.2,z:a.origin.z-4.29,hw:.863,hd:.48});
      const mirror=new R(new we(1,28,16),Ae(0xc2d4da,.19,{metalness:.64}));
      mirror.scale.set(.89,.64,.055);mirror.position.set(.20,2.58,-D+.181);g.add(mirror);
      const trim=new R(new vt(1,.044,10,42),brass);trim.scale.set(.909,.665,1);trim.position.set(.20,2.58,-D+.226);g.add(trim);
      for(const [x,z] of [[-2.65,-D+.54],[-1.42,-D+.54]]){
        add(.98,.68,.54,.10,frame,x,.34,z);
        add(1.04,.063,.60,.028,shell,x,.71,z);
        for(let i=0;i<4;i++){
          const towel=new R(new re(.081,.081,.27,16),i%2?middle:shell);
          towel.rotation.z=Math.PI/2;towel.position.set(x-.32+i*.217,.807,z+.027);g.add(towel);
        }
        a.solids.push({x:a.origin.x+x,z:a.origin.z+z,hw:.53,hd:.31});
      }
    }else{
      chowStore(g,false);
      for(const x of [-7.04,7.04])a.solids.push({x:a.origin.x+x,z:a.origin.z-.15,hw:.37,hd:3.24});
      a.solids.push({x:a.origin.x-3.65,z:a.origin.z-5.25,hw:1.84,hd:.63},{x:a.origin.x+5.91,z:a.origin.z+4.61,hw:.9,hd:.34});
    }
  }
  function ccsPenFurniture(group,x,z,index){
    const material=(color,roughness=.54)=>new X({color,roughness});
    const clay=material([0xed8857,0x3ca9be,0x387d70][index]),ivory=material(0xfff4d6);
    const local=new J();local.position.set(x,.017,z);group.add(local);
    const mesh=(geo,m,y)=>{const obj=new R(geo,m);obj.position.y=y;local.add(obj);return obj};
    if(index===2){
      ccsRoundedMesh(local,1.42,.095,1.03,.045,clay,0,.05,0);
      ccsRoundedMesh(local,1.29,.055,.90,.02,material(0xe2bb83),0,.103,0);
      for(const side of [-1,1]){
        ccsRoundedMesh(local,1.41,.12,.077,.035,clay,0,.111,.478*side);
        ccsRoundedMesh(local,.078,.12,.92,.035,clay,.666*side,.111,0);
      }
    }else{
      const profile=[[0,0],[.39,0],[.417,.025],[.385,.15],[.373,.175],[.333,.175],[.30,.06],[0,.06]];
      mesh(new ks(profile.map(a=>new me(...a)),48),clay,0);
      mesh(new vt(.354,.02,10,48),ivory,.172).rotation.x=Math.PI/2;
      mesh(new re(.324,.301,.08,48),index?material(0x6acfe5,.13):material(0x854022),.098);
      if(index){
        for(let r of [.132,.208]){
          const arc=mesh(new vt(r,.005,5,28,1.62),ivory,.14);
          arc.rotation.x=-Math.PI/2;arc.rotation.z=.3;
        }
        return;
      }
    }
    const count=index?140:96,grain=new di(new we(1,7,5),material(0xffffff),count),pose=new J();
    for(let k=0;k<count;k++){
      const r=Math.sqrt((k+.5)/count),a=k*2.39996,b=index?.012:.032;
      pose.position.set(index?1.19*((k*.618)%1-.5):.30*r*Math.cos(a),index?.133:.155+.058*(1-r*r)+.008*Math.sin(a),index?.81*((k+.5)/count-.5):.30*r*Math.sin(a));
      pose.rotation.set(a,.1*k,.27*k);pose.scale.set(b,.75*b,b);pose.updateMatrix();
      grain.setMatrixAt(k,pose.matrix);grain.setColorAt(k,new ae((index?[0xc89458,0xffe5b8,0xd0aa72]:[0x7f391c,0xc67436,0xa15221])[k%3]));
    }
    local.add(grain);
  }
  function ccsBakerySideRack(){
    const g=new J(), wood=Ae(0x916244,.73), edge=Ae(0x5e422e,.64);
    for(const x of [-.42,.42])for(const z of [-.235,.235])
      ccsRoundedMesh(g,.093,1.28,.093,.029,edge,x,.64,z);
    for(let i=0;i<3;i++){
      const y=.23+i*.385;
      ccsRoundedMesh(g,.94,.095,.60,.037,wood,0,y,0);
      ccsRoundedMesh(g,.91,.09,.07,.025,edge,0,y+.08,.28);
      for(let k=0;k<3;k++){
        const bread=ccsPastryFit(k%2?"loaf":"pretzel",.24);
        bread.position.set((k-1)*.28,y+.06,0);bread.rotation.y=(k-1)*.23;g.add(bread);
      }
    }
    return g;
  }
  // Local coordinates: front faces +Z. Reuse finishes across the small props.
  function vetKit(g){
    const mats=new Map();
    function mat(c){
      if(typeof c!=="number")return c;
      if(!mats.has(c))mats.set(c,Ae(c,.69));
      return mats.get(c);
    }
    function mesh(geo,c,x,y,z){
      const m=new R(geo,mat(c));m.position.set(x,y,z);g.add(m);return m;
    }
    const b=(x,y,z,w,h,d,c,r=0)=>mesh(r?new Dc(w,h,d,1,r):new ee(w,h,d),c,x,y,z);
    function ball(x,y,z,w,h,d,c){
      const m=mesh(new we(1,12,8),c,x,y,z);m.scale.set(w,h,d);return m;
    }
    const pot=(x,y,z,r,h,c,t=r)=>mesh(new re(t,r,h,16),c,x,y,z);
    const paw=(x,y,z,s,c)=>{
      ball(x,y-.13*s,z,.29*s,.22*s,.05*s,c);
      for(const u of [-.30,-.11,.11,.30])ball(x+u*s,y+(.29-Math.abs(u)*.65)*s,z,.085*s,.123*s,.043*s,c).rotation.z=-u;
    };
    const plant=(x,y,z,h)=>vetPlant(g,x,y,z,h);
    return {b,ball,pot,paw,plant,mesh};
  }
  function vetCottage(def,scene){
    const g=new J(),{b,ball,pot,paw,mesh,plant}=vetKit(g);
    const W=def.w/2,D=def.d/2,wood=0x915537,honey=0xc48a58,cream=0xffefd3,green=0x397b70,red=0xc74840,iron=0x463d38;
    const glassF=ccsClearGlass(),nightM=[],lampM=Ae(0xffe7a2,.4,{emissive:0xffbb56,emissiveIntensity:.35});
    const glassM=Ae(0xffe8b6,.5,{emissive:0xffce80,emissiveIntensity:.18});
    g.position.set(def.x,0,def.z);
    b(0,1.59,-D-.39,2*W,3.18,2*D-.78,cream);
    b(0,.15,-D-.03,2*W+.06,.30,D*2+.06,0xb79e81);   // v334: ฐานยื่นพ้นผนังหลัง 3 ซม. (เดิมหน้าหลังของฐานกับผนังอยู่ระนาบเดียวกันพอดี → การ์ดจอแยกไม่ออกว่าอันไหนอยู่หน้า ผนังเลยกะพริบลายทาง)
    b(0,2.85,-.39,2*W,.65,.78,cream);
    for(const side of [-1,1]){
      const x=side*2;
      b(x,1.41,-.4,2.36,2.42,.14,glassM);
      b(x,.59,-.12,2.36,1.15,.26,cream);
      b(x,2.43,-.12,2.36,.48,.26,cream);
      for(const i of [-1,1]){
        b(x+i*.96,1.58,-.14,.49,3.16,.32,cream);
        b(x+i*.7,1.65,.055,.077,1.24,.12,green);
      }
      b(x,1.68,.03,1.39,1.13,.025,glassF);
      for(const y of [1.1,1.84,2.24])b(x,y,.086,1.51,.074,.12,green);
      b(x,1.68,.09,.058,1.15,.09,green);
      b(x,.96,.21,1.52,.27,.39,wood,.04);
      for(let i=-3;i<=3;i++){
        ball(x+i*.195,1.13,.24,.153,.137,.15,i%2?0x578248:0x80a356);
        ball(x+i*.195,1.22+.04*Math.cos(i*4),.32,.071,.072,.071,[0xffb040,0xf68988,0xffead2][Math.abs(i)%3]);
      }
      b(side*(W-.09),1.62,-.34,.23,3.24,.94,wood);
      b(side*.806,1.29,-.07,.13,2.58,.27,wood);
      b(side*.39,1.28,.02,.71,2.43,.03,glassF);
      b(side*.39,1.26,-.65,.78,2.52,.07,glassM);
      for(const y of [.19,2.44])b(side*.39,y,.064,.77,.13,.09,green);
      b(side*.15,1.14,.159,.054,.36,.075,0xd6a045,.025);
      const u=side*1.046;
      b(u,2.16,.19,.055,.08,.36,iron);
      pot(u,1.95,.33,.092,.29,lampM,.14);
      pot(u,2.14,.33,.181,.115,iron,.054);pot(u,1.79,.33,.095,.05,iron);
      const wall=new J();wall.position.set(side*W,0,-D);wall.rotation.y=side*Math.PI/2;g.add(wall);
      const k=vetKit(wall);
      k.b(0,1.65,.025,2.52,1.62,.08,glassM);
      for(const v of [-1.27,-.67,.67,1.27])k.b(v,1.64,.084,.09,1.74,.096,green);
      for(const y of [.81,2.04,2.48])k.b(0,y,.096,2.78,.094,.14,green);
      k.b(0,3.16,.05,2*D,.16,.16,wood);
      for(const v of [-1,1])k.b(v*1.49,4.21,.05,.15,3.60,.16,wood).rotation.z=v*.96;
      k.b(0,4.09,.15,.31,1.07,.11,red,.035);k.b(0,4.09,.15,1.07,.31,.112,red,.035);
      k.b(0,.68,.21,2.79,.25,.4,honey);
      for(let i=-5;i<=5;i++)k.ball(i*.242,.86,.21,.16,.16,.18,i%3?0x70914b:0xf99878);
    }
    for(const x of [-.75,0,.75])b(x,1.28,.07,.083,2.54,.11,green);
    b(0,.055,.42,1.95,.11,.92,0xdbc198,.05);
    b(0,.12,.42,1.21,.025,.56,honey);
    // Picket fence, wall notice board and swinging paw plaque.
    for(let i=0;i<12;i++)b(-3.46,.39,-5.58+i*.43,.123,.78,.29,honey,.055);
    for(const y of [.21,.55])b(-3.46,y,-3.23,.078,.083,4.87,wood);
    b(-1.08,1.39,.11,.46,.61,.078,wood,.033);
    b(-1.08,1.39,.156,.386,.55,.033,0xd7a46e);
    for(const x of [-1.17,-.99]){
      b(x,1.43,.184,.147,.31,.016,cream);
      for(let i=0;i<4;i++)b(x,1.51-i*.049,.195,.114,.012,.005,wood);
    }
    b(3.48,2.88,.03,1.01,.058,.078,iron);
    for(const x of [3.38,3.84])b(x,2.686,.03,.028,.38,.029,iron);
    b(3.61,2.32,.03,.74,.571,.12,wood,.054);
    b(3.61,2.32,.099,.66,.50,.039,cream,.017);
    paw(3.61,2.34,.129,.599,wood);
    b(0,3.15,.03,2*W,.17,.24,wood);
    // Gabled roof, overlapped scalloped courses and two cross gables.
    function roof(parent,w,d,h,rise,rows,cols){
      const k=vetKit(parent),p=new mn();
      p.moveTo(-d/2,0);p.lineTo(0,rise);p.lineTo(d/2,0);p.closePath();
      k.mesh(new yi(p,{depth:w,bevelEnabled:false}),cream,-w/2,h,0).rotation.y=Math.PI/2;
      const angle=Math.atan2(rise,d/2),len=Math.hypot(d/2,rise)+.29;
      for(const s of [-1,1]){
        const slope=new J();parent.add(slope);slope.position.y=h+rise;slope.rotation.x=angle*s;
        const q=vetKit(slope),width=w+.52;
        q.b(0,0,s*len/2,width,.15,len,green);
        const map=ccsCvTex(768,512,ctx=>{
          const a=768/cols,l=512/rows;
          ctx.fillStyle="#438377";ctx.fillRect(0,0,768,512);
          for(let j=rows;j>=0;j--)for(let i=-1;i<=cols;i++){
            const x=(i+(j%2)*.5)*a,y=j*l;
            ctx.fillStyle=["#76b49b","#7abda5","#69ab95","#80bda0"][(i+11+j*3)%4];
            ctx.strokeStyle="#40796b";ctx.lineWidth=3;ctx.beginPath();ctx.roundRect(x,y-l*.35,a,l*1.34,Math.min(a*.22,l*.32));ctx.fill();ctx.stroke();
          }
        });
        const tile=q.mesh(new Te(width,len),new X({map,roughness:.72}),0,.079,s*len/2);
        tile.rotation.x=-Math.PI/2;if(s<0)tile.rotation.z=Math.PI;
        for(const x of [-1,1])q.b(x*width/2,-.05,s*len/2,.11,.20,len,wood,.025);
      }
      k.pot(0,h+rise+.075,0,.136,w+.64,green).rotation.z=Math.PI/2;
    }
    const top=new J();g.add(top);top.position.z=-D;roof(top,2*W,2*D,3.23,2.1,9,14);
    for(const s of [-1,1]){
      const dorm=new J();g.add(dorm);dorm.position.set(s*1.83,0,-1.27);dorm.rotation.y=-Math.PI/2;
      roof(dorm,1.39,1.26,4.36,.61,4,4);
      b(s*1.83,4.06,-1.27,1.26,.63,1.39,cream);
      if(s>0)paw(1.83,4.25,-.54,.94,wood);
      else{
        b(-1.83,4.21,-.55,.68,.56,.066,wood,.03);
        for(const v of [-1,1])for(const t of [-1,1])b(-1.83+v*.153,4.21+t*.124,-.51,.257,.2,.036,lampM);
      }
    }
    for(const [z,w,h,c] of [[.32,4.17,.97,wood],[.39,4.03,.86,honey],[.45,3.93,.76,0xffe4ab]]){
      b(0,2.99,z,w,h,.15,c,.074);pot(0,3.28,z,h*.49,.145,c).rotation.x=Math.PI/2;
    }
    paw(0,3.47,.54,.51,red);
    for(const [txt,y,h] of [["คลินิกสัตว์เลี้ยง",3.06,.43],["CHOWCHOW PET CLINIC",2.757,.178]]){
      const map=ccsCvTex(1024,160,c=>{
        c.fillStyle="#ffe4ab";c.fillRect(0,0,1024,160);c.fillStyle="#542f1d";
        c.font='bold 111px "Mitr","Noto Sans Thai",sans-serif';c.textAlign="center";c.textBaseline="middle";
        c.fillText(txt,512,86,989);
      });
      const m=new X({map,emissiveMap:map,emissive:0xffffff,emissiveIntensity:.22});
      mesh(new Te(3.54,h),m,0,y,.536);nightM.push({m,day:.22,night:.87});
    }
    // Brass dog weather vane.
    pot(-2.47,5.92,-D,.033,1.14,wood);
    b(-2.47,5.9,-D,.95,.038,.04,wood);
    ball(-2.47,6.23,-D,.26,.13,.084,honey);ball(-2.24,6.36,-D,.132,.141,.092,honey);
    for(const x of [-2.62,-2.33])b(x,6.09,-D,.059,.28,.056,honey);
    b(-2.73,6.35,-D,.08,.26,.068,honey).rotation.z=.72;
    for(const x of [-2.83,-1.55])b(x,.34,.77,.065,.64,.35,iron);
    for(let i=0;i<3;i++){
      b(-2.19,.46,.58+i*.166,1.57,.075,.145,honey,.023);
      b(-2.19,.59+i*.125,.51,1.57,.111,.078,honey,.021);
    }
    plant(-3.69,0,-5.91,1.31);
    pot(-1.25,.09,.81,.19,.17,0x69a5b5,.16);pot(-1.25,.18,.81,.134,.01,0xb4ebf0);
    // Compact ambulance parked alongside the entry, clear of the door.
    const van=new J();g.add(van);van.position.set(2.25,0,1.29);van.rotation.y=.42;
    const v=vetKit(van);
    v.b(0,.51,0,1.02,.59,1.58,0xfff9ef,.13);v.b(0,.89,-.13,1.01,.73,1.27,0xfff9ef,.13);
    v.b(0,.91,.508,.87,.41,.04,0x42636c,.02);
    v.b(0,1.3,.19,.59,.12,.19,red,.05);
    for(const s of [-1,1]){
      v.b(s*.51,.92,.29,.03,.37,.34,0x446774);
      v.b(s*.51,.55,0,.031,.105,1.48,red);
      v.b(s*.512,.94,-.324,.03,.13,.41,red);v.b(s*.512,.94,-.324,.032,.41,.13,red);
      v.ball(s*.34,.49,.788,.089,.086,.029,lampM);
      for(const z of [-.49,.49]){
        v.pot(s*.47,.23,z,.214,.163,iron).rotation.z=Math.PI/2;
        v.pot(s*.56,.23,z,.11,.024,cream).rotation.z=Math.PI/2;
      }
    }
    v.b(0,.56,.797,.23,.069,.03,red);v.b(0,.56,.797,.069,.23,.032,red);
    for(let i=0;i<4;i++)for(const x of [-.42,.42])
      b(x,.014,1.17+i*.55,.78,.044,.49,0xe5ca9e,.021);
    for(const side of [-1,1]){
      b(side*1.995,.14,-.16,2.32,.28,.42,cream);
      b(side*.864,1.57,-.26,.25,3.12,.47,cream);
    }
    Lo(g);g.userData.prop="shop";scene.add(g);def.fz=def.z;def.top=5.54;
    return {group:g,door:new H(def.x,0,def.z+.9),glassM,lampM,nightM,glassF,vitrine:[],solid:{x:def.x,z:def.z-D,hw:W+.3,hd:D+.35}};
  }
  function vetWard(a){
    const g=a.group,{b,ball,pot,plant,mesh}=vetKit(g);
    const oak=0xbb8051,walnut=0x855039,ivory=0xffefd5,ink=0x354945,mint=0x76b7a4,gold=0xe1ad65;
    const solid=(x,z,hw,hd)=>a.solids.push({x:x+a.origin.x,z:z+a.origin.z,hw,hd});
    const label=(s,x,y,z,w,h)=>ccsDesignSign(g,s,w,h,x,y,z,ivory,0x573328,0,.17);
    b(0,4.34,-5.91,15,.17,.18,oak);
    for(const x of [-7.4,7.4])b(x,4.34,0,.18,.17,12,oak);
    // Reception and dispensary
    label("ลงทะเบียน • RECEPTION",-4.6,.346,-2.78,2.09,.32);
    b(-5.37,.76,-3.25,.53,.065,.33,ink,.03);
    b(-5.37,.946,-3.25,.095,.38,.08,ink);
    b(-5.37,1.14,-3.25,.81,.51,.074,ink,.036).rotation.x=.12;
    b(-5.37,1.15,-3.201,.18,.044,.012,gold);
    plant(-6.09,.727,-3.28,.73);
    b(3.25,2.51,-5.49,5.7,.55,.48,walnut,.057);
    label("ห้องจ่ายยา • PHARMACY",3.25,2.51,-5.23,5.51,.425);
    for(let i=0;i<5;i++){
      const x=1.03+i*1.11;
      b(x,.364,-5.095,1.062,.56,.047,oak,.02);
      ball(x,.52,-5.043,.054,.054,.047,gold);
      for(let j=-1;j<=1;j++){
        const h=.32+.064*((i+j+1)%3),u=x+j*.286;
        pot(u,1.50+h/2,-5.39,.112,h,[mint,0xad6650,0x70a6ba][j+1]);
        pot(u,1.5+h,-5.39,.098,.086,ivory);
        pot(u,1.49+h*.48,-5.39,.114,.16,ivory);
        b(u,1.49+h*.48,-5.274,.112,.038,.011,j?mint:0xde6754);
      }
    }
    // Two resting bays against the right wall, facing the aisle.
    a.vetPatients=[];
    b(7.377,.606,-3.305,.07,1.21,3.335,0xeac89c);
    b(7.377,1.225,-3.305,.114,.068,3.38,oak,.022);
    for(const [i,z] of [-4.14,-2.47].entries()){

      b(6.68,.096,z,1.44,.17,1.65,oak,.05);
      b(6.71,.254,z,1.19,.18,1.38,i?0xf4a1b3:mint,.09);
      ball(7.04,.40,z,.255,.16,.48,ivory);
      for(const u of [-.75,.75]){
        b(6.66,.98,z+u,1.48,.084,.077,oak);
        for(let k=0;k<7;k++)b(6.01+.211*k,.55,z+u,.046,.84,.046,oak);
      }
      for(const u of [-.76,.76])b(5.98,.56,z+u,.094,1.08,.094,walnut,.035);
      b(7.26,2.16,z,.35,.072,.08,ink);
      pot(7.09,2.065,z,.223,.204,ink,.079);
      ball(7.09,1.962,z,.163,.057,.163,Ae(0xffdfa8,.42,{emissive:0xffbe6f,emissiveIntensity:.6}));
    }
    vetRest(a);
    solid(6.68,-3.31,.76,1.68);
    pot(6.43,.128,-1.25,.258,.225,0x8cb7d2,.215);pot(6.43,.244,-1.25,.191,.012,0xc4eaff);
    b(6.34,.51,4.67,.55,1.02,.57,ivory,.05);
    pot(6.34,1.29,4.67,.236,.54,0x83bad0);
    b(6.34,.764,4.371,.33,.23,.043,ink);
    for(const s of [-1,1])b(6.34+s*.078,.774,4.33,.065,.078,.09,s>0?0xde6754:mint);
    solid(6.34,4.67,.3,.31);
    pot(5.38,.228,4.74,.33,.445,oak,.421);
    for(let i=0;i<5;i++)pot(5.38,.095+i*.088,4.74,.355+i*.018,.032,gold);
    for(let i=0;i<5;i++)ball(5.38+.225*Math.sin(i*1.257),.488,4.74+.225*Math.cos(i*1.257),.135,.14,.135,[mint,gold,0xcf6376,0x698fb1,ivory][i]);
    solid(5.38,4.74,.39,.39);
    plant(-6.79,0,4.88,1.64);solid(-6.79,4.88,.39,.39);
    const print=ccsCvTex(128,128,c=>ccsPawDraw(c,64,64,120,"#bb8962"));
    for(let i=0;i<9;i++){
      const m=mesh(new Te(.32,.32),new be({map:print,transparent:true,depthWrite:false}),2.98-.718*i+(i%2)*.18,.018,4.37-.526*i-(i%2)*.201);
      m.rotation.set(-Math.PI/2,0,.85);
    }
    // A wheeled supply trolley beside the exam station.
    b(-6.66,.54,1.22,.77,.84,1.12,ivory,.06);
    b(-6.66,1,1.22,.87,.083,1.17,mint,.03);
    for(const y of [.31,.56,.81]){
      b(-6.26,y,1.22,.05,.228,1.01,0xe8ded0,.023);
      b(-6.196,y,1.22,.07,.041,.35,ink);
    }
    for(const z of [.87,1.53]){
      pot(-6.61,1.184,z,.122,.286,0x93beba);
      pot(-6.61,1.34,z,.11,.041,ivory);
    }
    solid(-6.66,1.22,.44,.59);
    for(const x of [-6.32,-5.41]){
      b(x,2.62,-5.82,.77,1.24,.083,oak,.027);
      b(x,2.62,-5.765,.69,1.15,.031,ivory);
      label(x<-6?"VACCINE":"DNA",x,2.99,-5.74,.63,.17);
      for(let i=0;i<9;i++){
        const dx=.16*Math.cos(i*.52),y=2.24+i*.073;
        b(x,y,-5.724,Math.abs(dx)*2+.01,.012,.019,gold);
        for(const side of [-1,1])ball(x+dx*side,y,-5.72,.034,.034,.023,side>0?mint:0xd67252);
      }
    }
    for(let i=0;i<3;i++)b(6.57,.61+i*.134,2.5,.12,.093,3.18,oak,.023);
    for(const z of [1,4]){
      b(6.275,.69,z,.62,.071,.054,ink,.023);
      b(6,.46,z,.055,.48,.055,ink);
    }
    // Wall clock
    pot(-4.66,3.02,-5.82,.424,.104,walnut).rotation.x=Math.PI/2;
    pot(-4.66,3.02,-5.755,.38,.045,ivory).rotation.x=Math.PI/2;
    b(-4.66,3.154,-5.721,.032,.28,.024,ink);
    b(-4.56,3.02,-5.721,.212,.038,.025,ink);
  }
  // FlowerPot.fbx from flower.zip. Y-up, base at zero, indexed positions in 1/24000 units.
  let vetPlantParts;
  function vetPlant(g,x,y,z,height){
    if(!vetPlantParts){
      const unpack=data=>{
        const bytes=Uint8Array.from(atob(data),c=>c.charCodeAt(0));
        return new Int16Array(bytes.buffer);
      };
      vetPlantParts=[
      [0x3de46b,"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jAHmC9f9MP+pVKUKOP+0UhwKC/9XTN0IMv9UV8YLmv8rZGMU1P/qZloX4QCbbAEs5AF/bEEsFQKUbDssiASEZI4TSwRdZKUT7gKHXicP5AHAWgsNKwYaazAdUQZmbIAgFQZJbKIgnPx7WukNwfqfak0fbvoBacAbvPrlaMAbRAKCbCcsKQO9bIIr9QPubJ4q6wRPbTcpIP9FSXoIUv7OVOsKnf1dV/sLtf9eNhsF3QDnC//9MADkJ8oCGwD3VKYK6ACWV4wL0P8CUuYJ3v/SSDoIAAKVW6YNTgETWVQMpgBhV6MLW/3hV2IM9wDKC/H9+QDWCxP+egHMC+v9uv/FbF8rlv4FbXgqo/wTbYcn6vufbGAl8vz/bI0nhf01bRkpkQHsC/b9dQHdCwb+GAC6PEQGrAA3KMYCTABxNggFvQJSXjcPhgNVYTYRHQAWZHEUSP8rWpMNYwH3a30hGwHAai4exgVpacYZV//KZpMXrfqxZlgY7Pr2Y0oVLP8NZJ0UDf8RYRMSTPvVa40iQwDpa7Uh6/+vamQemP/9aO0a3P+wZoYX0ADRa6YhegCValIeJgDjaNwamP85WmoNw/0UbRsp8ARfbcInuwN7YR4RpwBbYY8R3f5fV7cLRQYqbXojVAJPbDwhrwBKaZoabAV/abUZxQU2azEd/AD8ahUeJPskYaMSO/5CYf0RqfoXZEsVZPrPZlcYUv4EZ5MXOv5EZJQUjP47afQalfsDbIAiGfvGaikfcf8qYdYRHwAgabQa","AAABAAIAAwAEAAUABgAHAAgACQAKAAsADAANAA4ADwAQABEAEgATABQAEgAVABMAFgAXABgAGQAaAAIAGwACABwAHQAeAB8AGgAZAB4AIAAhACIAIQAVACIAIwAQACQAJQAJABAAIwAlABAACQARABAAJgAFAAQAJwAoACkAFwApACoAFAAYABcAKwAsAC0ALgAvADAALwAuADEAMgAzADQANQA2ADcAOAA5ADoAOwA8AD0APgA/AEAAQQBCAD8AQwBEAEUARgBHADIASABJAEoASwA9ADwAPQBLAEwATQBOAE8AUABPAE4AUQBQAFIAUQBFAFMAVABVAEoAVgA3AFcAVgBXAFgAWQBaAFcAWwBZADcAOwBcAF0AMwBHAF4AXwBgAGEAYgBeAEcAXwBeAGIAYwBCAGIARgBjAEcAZAA/AEIAPwBkAGUAZgBnAGgAZgBpAGcAaQBqAFgANgBrAGwANgA1AGsASgBJAGoAWwBtAG4AWwBMAG0ASwBtAEwAbwBtAEsAUABwADoAcABQAHEAJAByACMAcwA0ADMAcgA0AHMAdAB1AHYAdwB1AHQAdQAfAHgAeQB6AAMAOQB5AHsAfAB9AH4ABgB/AHwAfwCAAF0ABgCBAIAABgAIAIEAggCDAAwARACCAIQAhQCGAA8AhwAYABQAhwAUABMAhwBKABgASACIAIkAhwCIAEgAiAATABUAVQCKABYAVQCLAIoAVQAYAEoAKgAcAIwAKgCMABcAGwCNABkAjgBXAFoAjQBXAI4AjQAbAFcAGwBYAFcAeAB2AHUAIQCIABUAjwB+AH0AiwCQAIoAkQCSAJMAcwCUACMAlAAzAJUAcwAzAJQAlgCXAJgAXgCVADMAlgCVAF4AlAAlACMAlQAlAJQAlQCWACUAmQBkAGMAmQBlAGQAmQAmAGUAaABnAJIAKAAnAJIAKgBpAFgAcgCGADQANACGAIUAhgAkAA8AHAACAAEAHAABAIwAmgCbACwAmgAsAJwAAAAaAJ0AGgAAAAIAngCaAJwAngCcADAAHwCeADAAHwAwAC8ALwAdAB8AnwCgACIAnwAiAJ0AAwChAKIAAwCiAHkAnQAiAAAAIAAiAKAAowB5AKIAoQADAAUAmwB7AKMAmwCjACwAfgCgAKQAfgCkAHwAeQCjAHsABgClAAcAfACkAKUAfAClAAYADgANAAgADgAIAAcApgAFAAsApgALAAoApwCoAKkApwCpAIQAqgCnAIQAqgCEAIIADACrAKoADACqAIIAqwAMAA4AKwAtAA4AKwAOAAcADwAkABAAFQASACIALgArAAcALgAHAKUAoACfADEAoAAxAKQApAAxAC4ApAAuAKUArACmAKgArACoAKcArQCsAKcArQCnAKoALQCuAKsALQCrAA4ArgCtAKoArgCqAKsAqAAKAJcAqACXAKkAAgAbABkAHQAaAB4AfgAgAKAAIQAgAH4ACgAJAJgACgCYAJcACwAmABEACwARAAkAJQCYAAkAJgALAAUAKQAWAJMAKQCTACcAEQCvAA8AFACMAAEAFAABABIAFgApABcAjAAUABcAnwCdABoAnwAaAB0AEgAAACIAEgABAAAAMACcACsAMAArAC4ALAArAJwAMQCfAB0AMQAdAC8ABQCmAKwABQCsAKEAoQCsAK0AoQCtAKIALQAsAKMALQCjAK4ArgCjAKIArgCiAK0AWABJADUAWAA1AFYACgCoAKYANwA2ALAASQBYAGoAsQCyALMAsQCzALQAVgA1ADcAtACzAHcAtAB3ALUAdABuALUAdAC1AHcAbgB0AHYATACwAGwATABsAD0ANgBsALAAtgB6ALcAtgC3AEAAsgCxADoAsgA6ADkAOAC3AHoAtwA4AHAAcAA4ADoAXQCAALgAXQC4ADwAPAA7AF0AgQC5AE4AgQBOALoAgACBALoAgAC6ALgAuQCDAFIAuQBSAE4APgBBAD8AuwC8AEUAuwBFAEQAQwBSAIMAUgBDAFEAUQBDAEUANQBJAEgANQBIAGsAhQBGADIAawBIAIkAPAC4AG8APABvAEsAuAC6AE0AuABNAG8ATgBNALoAvAA+AFMAvABTAEUAUgBQAE4AUQBxAFAAcQBRAFMAkACLAFUAkABVAFQAWwB2AFoAWwBaAFkAVABKAGoAVwA3AFkAdgBbAG4APQBsAL0APQC9ADsAvQBrAIkAawC9AGwAiQBcADsAiQA7AL0AvAC7AGEAvABhAGAAkABoAJEAkABmAGgAMwAyAEcAXwCWAF4AZQC2AEAAZQBAAD8AlgBfAGEARwBjAGIAYwBkAEIAbgBtAG8AbgBvALUAZgBUAGkAaQBUAGoAVABmAJAAWwCwAEwAsABbADcATwCxALQATwC0AE0ATQC0ALUATQC1AG8AOgCxAE8AOgBPAFAAQAC3AFMAQABTAD4APgC8AGAAPgBgAEEAcABTALcAUwBwAHEAQgBfAGIAQQBgAF8AQQBfAEIAmwCaALMAmwCzALIAMgA0AIUAmgCeAHcAmgB3ALMAngAfAHUAngB1AHcAtgAEAAMAtgADAHoAewCbALIAewCyADkAegB5ADgAOAB5ADkADQC5AIEADQCBAAgAfAB/AH0AfQB/AF0AfwAGAIAAuQANAAwAuQAMAIMAhACpALsAhAC7AEQAgwCCAEMAQwCCAEQArwC+AIUArwCFAA8AhQC+AEYAHwAeAI4AHwCOAHgAhwBIAEoAiACHABMAFgCKAJMAGABVABYAHAAqAFgAGwAcAFgAdgB4AI4AdgCOAFoAXACJAI8AXACPAH0AGQCOAB4AjQCOABkAIQCPAIgAiACPAIkAXAB9AF0AqQCXAGEAqQBhALsAjwAhAH4AigCQAJEAkwCSACcAkQCTAIoAcwAjAHIAYwBGAL4AYwC+AJkAlgBhAJcAJQCWAJgArwCZAL4AEQCZAK8ABAC2AGUABABlACYAmQARACYAaACSAJEAZwAoAJIAKQBpACoAaQAoAGcAaQApACgAJACGAHIAvwDAAMEAwAC/AMIAwwDEAMUAxADDAMYAxwDIAMkAygDLAMwAywDKAM0AzgDPANAA0QDPAM4A0gDTANQA0gDVANMA0gDWANUA1wDYAMEA2QDXANoA2wDcAN0A3gDfANYA4ADhAOIA4wDkAOUA5gDnAOgA6QDqANEA6gDrAM8A6gDIAOsA7ADtAMcA6wDQAM8A7QDuANAA6ADvAPAA7wDoAOcA8QDcANsA8QDbAPIA3ADxAPMA8QDoAPAA1ADdANwA2gDBAMAA9ADBANgA9QD2APcA+AD5APoA+QD7APwA/QD+AP8AAAEBAQIBAwEEAQUBBgH+AAcBCAEJAQoBCwEMAQ0BDgEPARABEQEFARIBEwEKARQBFQEWARcBFQEYARYB9wAZARoBGwH1ABwBHQEZAfcAHQH5AB4BDwH4ABAB+AAfAfkAFgEgARcBIQEiASMBJAEGASEBJQEmAQwBJAElAScBCwEoAQwBKQH/AP4AGAEqASsB8wDiACwB8wAsAdwAGwEcAS0B+QD8AC4B+gAdAfYALwECATABMQEHAf4ABgEHASIB0QAyAekAMwENASYBMgE0ATMBNQE2AR4BNwHGAMMAOAEfATkBOgELATQBOwHuADoBPAHOADsB1AAtAd0A0wAtAdQADgE9AQ8BDgHTANUAPgHmAPIAPgHdAC0BPgHyANsA3gAaAT8BQAEaARkBQQEcAfUANgFCAUMBQAFEAT8BOQFFAeMAPQFFATkBFwHnAOYAFwEgAecARgHpADMBRgEmAUcBMwHpADIBSAFJAUoBSwFKAUwBSwEhAUgBSAEjAUkBJQFHASYBSwFHASUBRwHqAOkARwFLAeoA7gA7Ac4ATQFOAe4ATwFQAf8A7wAgAVEB7wDnACABUgErARwBDQE0AQsBwQD0AEIBwQBCAb8A4QAsAeIAwgBTAVQBwgBUAcAAVAHDAMUAwwBUAVMB2ADlAOQA2ADkAFUBVgFXAVgBVgFYAVABVQHkANYAxgBZAVoBxgBaAcQAWgFYAVcBWAFaAVkBWwFcAeUAWwHlANcAXQFbAdcAXQHXANkAzQBeAV8BzQBfAcsAXgFdAdkAXgHZAF8ByQBgAVYByQBWAccAYQFiAUkBYQFJAWMBZAFhAWMBZAFjAWUBzABkAWUBzABlAcoAZgFnAcsAZgHLAF8B1QDWAOQA2gBmAV8B2gBfAdkAaAFgAWIBaAFiAWEB1wDlANgA2gDXAMEAaQFoAWEBaQFhAWQBZwFqAcwAZwHMAMsAagFpAWQBagFkAcwA1gDhAOAA1gDgAN4A9ADfAEQB9ABEAUMBQwFCAfQAYgHJAEoBYgFKAUkB3gA/Ad8APwFEAd8ARQHVAOQA4wBFAeQA4wDlAFwB8gDmAOgA0QDqAM8AyQDIAEwByQBMAUoBxwBWAVABxwBQAewA6gBMAcgAxwDtAMgA0ADrAMgA0ADIAO0A1AAsAeEA1ADhANIA0ADuAM4A6ADxAPIALAHUANwA2ABVAd8A2ADfAPQA0gDhANYAwABUAWYBwABmAdoAVQHWAN8AZgHFAGcBxQBmAVQBYAFoAVcBYAFXAVYBaAFpAVoBaAFaAVcBagFnAcUAagHFAMQAaQFqAcQAaQHEAFoBawE3AWwBawFsAW0ByQBiAWABbgH1ABsB9wD2AB0B9QBuAfYAbQFsAW8BbQFvAXABHgEuAXEBHgFxATUBNQFxAXABNQFwAW8BMQH9AAABMQEAAS8B9gD4APoA/QAxAf4ANwFrAQIBNwECAQEBLwEAAQIB+wAfATgB+wA4AXIBcgE4AXMBcgFzAQMBdAF1AQUBdAEFAQQBdQF0AXYBdQF2AXcBAwFzAQQBdwF2AQgBdwEIARMBIwEiAQoBIwEKAQkBEwEIAQoB/AD7AHIB/AByAXgBEAEtAQ4BeAFyAQMBeAEDAREBdQF5ARIBdQESAQUBeQF1AXcBeQF3ATABEQEDAQUBMAF3ARMBMAETAXoBIgEHARQBIgEUAQoBegETARQBLQEcASoBLQEqARUBewEnASgBewEoAXwB9QD3ABoBGQEdAR4BHgH5AC4B+QAfAfsA+AAPAR8BJgENAQwBJAFLASUBSwEkASEBIQEGASIBJwElAQwBDAEoAScBKQEGAXsBKQF7AXwBBgEpAf4ALQEQAW4BLQFuARsBFgErAVEBGAErARYBFQEqARgB+AD2ABAB9gBuARABLgH8AHgBLgF4AXEBHQH6APkAcQF4AREBcQERAXABeQFrAW0BeQFtARIBEgFtAXABEgFwAREBawF5ATABawEwAQIBFAExAS8BFAEvAXoBMQEUAQcBwwBTAWwBwwBsATcBegEvATABewEkAScBJAF7AQYBMwE0AQ0BUwHCAG8BUwFvAWwBvwBCATYBvwA2ATUBwgC/ADUBwgA1AW8B/wBQAVgB/wBYAf0A/QBYAVkB/QBZAQABxgABAQABxgAAAVkBAQHGADcBOAFbAV0BOAFdAXMBWwE5AVwBWwE4ATkBzQB0AQQBzQAEAV4BXgEEAXMBXgFzAV0BdAHNAMoAdAHKAHYBdgHKAGUBdgFlAQgBSQEjAQkBSQEJAWMBYwEJAQgBYwEIAWUB0QDOADwB0QA8AX0BNAF9ATwBNAE8AToBGgHeAOAAGgHgAEEBOgHuAAsBPAE7AToBLQHTAA4BRQEOAdUAPgEVARcBFQE+AS0B3QA+AdsAQwFEAUABQwFAATYBGgFBAfUAQQHzABwBQQHiAPMAQQHgAOIAHgE2AUABHgFAARkBOQEfAQ8BOQEPAT0BGgFAAT8BPQEOAUUBKAELAe4AKAHuAE4BXAE5AeMAPgEXAeYARgFHAekAJgFGATMBSwFIAUoBSAEhASMB6gBLAUwB7QBNAe4AfAEoAU4BfAFOAU0BKQF8AU0BKQFNAU8BKQFPAf8A7ABPAU0B7ABNAe0AUAFPAewAUQEgARYB8ABRASsBUQHwAO8A8QBSAfMA8wBSARwBKwFSAfAAHAErASoBUgHxAPAA0QB9ATIBMgF9ATQBfgF/AYABgQGCAYMBggGBAYQBhQGGAYcBiAGJAYoBiQGIAYsBjAGNAY4BjwGQAZEBjwGSAZABjwGTAZIBlAGVAZYBlwGYAZkBlQGUAZoBiQGbAZwBmwGJAZ0BngGfAaABoQGiAYABogGjAaQBpQGmAacBpQGnAagBqQGGAY0BqgGpAasBrAGtAYUBrQGuAY4BrwGfAZ4BrwGeAacBnwGvAbABkQGgAZ8BsQGWAZUBlgGxAbIBswGZAZgBtAGcAZsBtQG0AbYBtwG4AbkBugG7AbwBvQG+AbsBvwHAAcEBwAHCAcMBxAHFAcYBxwHIAckBygG8AbsBywHFAcwBzQHOAc8B0AHRAdIB0wHUAdUB1gHXAdgB1gG3AbkB2QHaAcUB2wHSAc8B3AHdAd4B3AHfAd0B3wHgAd0B4QHDAcIB4gHjAdcB4gHMAcUB5AHlAeYB5wHUAegB6QHqAesB7AHoAdQB7QHoAewB7gHvAfAB7wHuAewB0wHvAdQB7gHxAc0B8QHyAc4B5AHmAfMB5AH0AeUB8wG5AbgB9QHYAeMB9QH2AdgB9gG3AdYB9wHfAdwBwQHDAfgB+QH6Ab4B+wHBAdoB/AH9AcgB7QHNAeoBqwH+AaoB/wHVAecB/gEAAv8BAQICAsABAgIDAgQCsAEFApEBsAGRAZ8BvAEGAgcCCAIJAgoC0QGLAYgBCwIMAowBCwLTAQACCwIAAgwCDQKgAZEBkAHWAQ0CDQK5AaABkAGSAdcBDgLmAQ8CDgKgAbkB5gEOArkBDgKnAZ4BoQEQAqMBoQERAhACEQLeAd0BEgIEAqQBEALhARICEAKkAaMBEwKSARQCFQIWAhMCFgIIAswBFQIUAgkCCAIVAgkC5QEPAuYBDwKoAacB/wEXAqoB/wHnARcCGAIZAhoC6QEYAugBFwKpAaoB8AEbAq4BGwLwAe8B8gEcAoQBHQL0AR4CHQIPAvQBHQKlAQ8CHgKvAaYBsAGvAR4C1QEAAtMBDAKrAYwBBQKAAX8BBQJ/AZEBHwIHAiACHwIgArIBfgGiASECogF+AYABAwIfArIBAwKyAbEBBAIDArEBBAKxASICIQKYASMCIQIjAiQCfgEhAiQCfgEkApMBgwG0ASUCgwElAoEBtQElArQBBwIGArUBBwK1ASACCgIJAiMCCgIjApcBJQK1AQYCJgIKApcBJgKXAZoBJwIoApQBJwKUASkCKAImApoBKAKaAZQBhwEqAoIBhwGCAYUBKwInAikCKwIpAiwCLQIrAiwCLQIsAp0BiwEtAp0BiwGdAYkBlgEuAikClgEpApQBjAGrAY0BnAEqAooBnAGKAYkBlwEjApgBlQGXAZkBlwGVAZoBLgK2ASwCLgIsAikCpAEEAiICpAEiArMBmwEsArYBLAKbAZ0BoQGAAQUCJAIjAgkCJAIJAhQCswGiAaQBoQGjAaIBkwEkAhQCkwEUApIBigGHARkCigEZAogBhwGGARoChwEaAhkCjgGNAYYBjgGGAa0BqwGpAY0BqQEaAoYBhQGtAYYBggGsAYUBfgGTAY8BfgGPAX8BjgGuAYwBrAGCAYQBpgGvAacBfwGPAZEBmAEhAqIBmAGiAbMBKgKcAYMBKgKDAYIBlgEgAi4CIAKWAbIBmQGzASICsQGZASICmQGxAZUBtgEuAiACtgEgArUBtAGDAZwBtgG0AZsB3gG3AfYB3gH2AdwBhwGKASoCtwHeAbgBvQG6AQECvQEBAr8B3AH2AfUBugG9AbsB9QHjAcQB9QHEAfcBwQHAAcMBvwEBAsABzgHyAckBzgHJAcgB9wHEAcYBuwG+AS8CuwEvAsoBxwH8AcgBygEvAvwBygH8AccBMAIxAjICMAIyAjMCywHZAcUBMwIyAtkBMwLZAcsBMQIwAjQCMQI0AjUC7gHtAewB7QHuAc0BNQI0AjYCNQI2AjcC0AHbATcC0AE3AjYC2wHQAdIBMQL6AfkBMQL5ATICxQHaAcYB2QH7AdoBMgL5AfsBMgL7AdkB+gExAjUC+gE1AjgCOAI1AjcCOAI3AjkC2wH9ATkC2wE5AjcC/QHbAc8B0gHRAesB0gHrAeoB8wHmAbkB3wHhAeAB4QH4AcMB4QHfAfgB1wHjAdgBFgLiAdcB4gHEAeMBxAHiAcUB4gEWAswB5wHVAdQB+QG9Ab8B+QG/AfsB6QHtAeoB7QHpAegB1AHvAewBzQHxAc4B8QHuAfAB5AE6AvQBOgLkAfMB8wE7AjoCOwLzAbgB2AH2AdYB3wH3AfgB+AH3AcYB9QH3AdwB+wG/AcEBvQH5Ab4B+AHGAdoB+AHaAcEBzwHOAcgBzwHIAf0BvgH6ATgCvgE4Ai8C/AE5Av0BLwI4AjkCLwI5AvwBzwHSAeoBzwHqAc0BBwIfAroBBwK6AbwB/wEAAtUBHwIDAgECHwIBAroBEgLCAcABEgLAAQICyQGBASUCyQElAscBEgICAgQCAgIBAgMCgQHyAYQBgQHJAfIBBgLKAccBBgLHASUCygEGArwBzAEIAiYCzAEmAssBJgIIAgoCJwIwAjMCJwIzAigCKAIzAssBKALLASYCMAInAisCMAIrAjQCNAIrAi0CNAItAjYCiwHQATYCiwE2Ai0C0AGLAdEBrgE8AgsCrgELAowBCwI8AtMBuAHeAQUCuAEFAjsCkAENApEBDQLWAbkB1wGSARMC1gGQAdcBDgIPAqcBoAEOAp4B4AERAt0BiAEZAusBiAHrAdEBBQKwATsCEQIFAt4BEQKhAQUCEAISAqQBEgLhAcIB4AEQAhEC4QEQAuABFQITAhQCEwIWAtcBFgIVAggCqAEPAqUB/wGqAf4BFwLnAegBFwLoARgCGALrARkCGALpAesB7wHTATwC7wE8AhsCqQEYAhoCFwIYAqkBrgEbAjwCrQHwAa4BrAEcAvABrAHwAa0B8QEcAvIB8AEcAvEBhAEcAqwBHgI6AjsCHgI7ArABHQIeAqYB9AEPAuUBHQKmAaUBOgIeAvQBqwEMAv4B/gEMAgACPQI+Aj8CQAJBAkICPQJAAkMCRAJFAkYCRwJIAkkCSgJLAkcCTAJNAk4CSgJMAk8CUAJRAlICUwJRAlACVAJVAlYCUwJUAlcCWAJZAloCWwJcAl0CXgJfAmACYQJiAmMCZAJhAmMCVAJlAlUCXQJVAmUCZgJnAmgCaQJqAkYCawJCAkECawJqAmkCbAJtAm4CWgJJAkgCWAJgAl8CbwJaAnACbgJxAmYCZwJxAnICYwJoAmcCcwJBAnQCagJBAnMCdQJNAmUCdgI/AnUCdgJ3AkACeAJ5AkwCeQJlAk0CWQJ6AnsCfAJ9An4CfQJ8An8CgAKBAoICgQKAAoMChAKFAoYChwKIAokCiAKHAooCiwKMAo0CjAKLAo4CjwKQApECkAKPApICkwKUApUClgKXApgCmQKSAo8CkgKZApoCmwKcAp0CngKfAqACnwKDAqECgQKiAqMCmAKEAqQCpQKmAoQCpwKoAqkCqgKrApQCqAKqAqwCrQKuAq8CrgKtAqwCkwKuApQCnQKwArECsgKzAqQCsgK0ArMCtQK2ArcCtgK1ArgCowKGAoUChgKiArICmQJ/AnwCfwKZArkCugKNAowCuwKKAocCigK7ArwCjQK6Ar0CqAKsAq0CvgKVAqsCvwLAAr4CPgJ+An0CTgI+Ao4CQwKDAoACPQJDAn4CQwJCAsECSgKJAksCSAKJAogCTwKOAosCSgJPAsICUQLDAsQCUwLDAlECVwLFAsYCUwJXApECWwLHAlwCVgLHAsUCyALJAsoCWwLLAsgCzALNAs4CzAKTAsACzALAAs0CzALPApMC0AJoAmMCYgK3AtAC0AK2AmgC0QJhAtIC0QJiAmEC0wKcAtQC0wJoArYCnALTArYC0wJuAmYCoQKgAp8CaQKgAqEC1QJyAqACawLWAkIC1gKhAoMCoQJrAmkC1gJrAqEC1wLEAtICxALYApcC1wJRAsQC1AKbAtkCmwLUApwC1AJsAm4CvgLaAtsC2gKrAtwCvgKrAtoC2wLdAr8C3gLJAt8C4ALfAuECqgLcAqsC2gLiAtsC3ALiAtoC3ALgAuIC4wKvAq4C5AKxArAC5QJtArACcgLmArgC5QKwAuYCcgJxAuUClQLAApMC1QLnAmQC1QJkAmMCTgJNAj8CTgI/Aj4CRgJkAucCPQJ2AkACdgI9Aj8CcwJSAkUCcwJFAkQCQwJAAkICUgJzAnQCewJJAloCewJaAlkCSgJ4AkwCeAJKAkcCRwJLAkgCTwJMAk4CUwLoAlQC6AJTAlACVwJUAlYCegLpAssCegLLAuoC6gLLAlsC6gJbAusCVgJVAl0CVgJdAlwC6wJbAl0CdQJUAugCdQLoAuwCzgJeAmACYQJkAkYCYQJGAkUCVAJ1AmUCUgJ0AncCUgJ3AlACUAJ3AuwCUALsAugCewJ6AuoCewLqAu0C7QLqAusC7QLrAu4CXQJ5Au4CXQLuAusCeQJdAmUC6QJ6AlkC6QJZAt8C5wJpAkYCagJrAkECRQLSAmECRQLXAtIC1wJSAlEC1wJFAlIC3QLbAl8CWAJfAuICWALiAuECWALhAlkC4QLfAlkC2wLiAl8CdAJBAkACdAJAAncCbwJYAloCWAJvAmACcAJaAkgCZgJxAmcCcQJuAm0CRAJqAnMCRgJqAkQC7AJ2AnUCdQI/Ak0CSQJ7Au0CSQLtAkcCdgLsAncCRwLtAu4CRwLuAngC7wK1ArQC7wK0Ap4CTAJ5Ak0CeALuAnkCXgLdAl8CtQLvArgCiQLCAvACiQLwAocCngK0ArICfQKMAo4CjAJ9An8CggKBAqMCfAKAAoICgAJ8An4CsgKkAoYCpAKEAoYChAKmAoUC2ALDApAC2AKQAqUC8AKLAo0CiwLwAsICkgKmAqUCkgKlApACkQKQAsMCxgLFAvECxgLxAvICkQLGAvICkQLyAo8CvAKpAvMCvALzAooCxQLHAvQCxQL0AvECrQLzAqkCxwL1AvYCxwL2AvQC9QLKAvcC9QL3AvYC9wL4ArwC+AL3AsoCmgKFAqYCmgKmApICmAKzApYCswKYAqQC8gLxAroC8gK6ArkCjwLyArkCjwK5ApkC8QL0Ar0C8QK9AroC9AL2AvkC9AL5Ar0C9gL3ArsC9gK7AvkCvAK7AvcClwLYAqUClwKlApgCnAK2ArgCngKyAqIC7wKeAqACnwKBAoMCgQKfAqICogKfAp4CmAKlAoQCqQK8AvgCqQL4AqcCmwKdArECqwKVApQCqAL6AqoC+gKoAqcCigLzAvsCigL7AogCrAKqApQClAKuAqwC5gKwAp0C5gKdApwCrQL7AvMC+wKtAq8CtwKWArQCtwK0ArUC5gKcArgCswK0ApYChQKaAoIChQKCAqMCowKiAoYCggKZAnwCfwK6AowCugJ/ArkChwLwAvkChwL5ArsCmQKCApoCjQL5AvACygL1AlsCygJbAsgC+QKNAr0CqQKoAq0CvgLAApUCjgI+An0CPgI9An4CQwLBAoMCfgJDAoACSwKJAkgCiQJKAsICTwJOAo4CwgJPAosCwwJTApECVwJWAsUCkQJXAsYCXALHAlYCxwJbAvUCygLJAvgC6QLJAsgC6QLIAssC0QKWArcC0QK3AmICzgLNAl4CzALOAs8CYgLQAmMC0AK3ArYClgLRApcCuALvAqACuAKgAnIC0wLUAm4CaALTAmYCcgLVAmMCcgJjAmcCaQLnAqAC+ALJAt4C+ALeAqcC5wLVAqACQgLWAsECwQLWAoMC0gLEAtEC0QLEApcCxALDAtgC1ALZAmwCsQLZApsCvgLbAr8C3wLJAukC4ALeAt8CpwLeAuACpwLgAvoC3AKqAvoC3AL6AuACzwLOAmACzwJgAuMC4gLgAuECrgKTAs8CrgLPAuMCbwLjAmACiAL7AnACiAJwAkgC+wKvAuMC+wLjAnACbALZAuQCbALkAm0C4wJvAnAC5ALZArECvwLdAl4CvwJeAs0C5AKwAm0CcgLlAuYC5QJxAm0CvwLNAsAC/AL9Av4C/QL8Av8CAAMBAwIDAAMDAwEDBAMFAwYDBwMIAwQDBwMJAwoDCwMMAw0DDgMPAxADEQMSAxMDEQMUAxIDEQMAAxQDFQMWAxcDFQMEAxYDGAP/AhkDGgMBA/4CGwMcAx0DAgMeAxwDHwMGAwUDIAMhAw4DIgMjAyQDIQMgAyUDJgMjAycDKAMpAxgDEwMZA/8CKgMCAxsDKwMsAy0DLgMvAysDMAMxAzIDMwM0AzUDNgM3AzgDNwM2AzkDOgM7AzwDPQM+AzkDPwNAA0EDPwNCA0MDPwNDAzADRANFA0YDRwNIA0kDSgNHA0sDTANNA04DTwNQA1EDTwNRA1IDUwM1AzQDTQNUA04DTQNVA1QDVgM5Az4DVwNYA1kDWgNbA1wDWwNaA10DXgNMA18DYANGAzQDYANhA0YDYgNjA0QDYwNiA2QDZQMzA2YDZwNoA2kDagNnA2YDSwNJA2sDSQNsAzwDbQM5AzYDbANJA24DWQNYA0MDDgNvAyADbwMyAzEDcANxA3IDcwM4AzcDOwN0A3UDdgN3AwgDeAN3A3kDdgN6A3sDdgMKA3oDfAN9AwwDfgN/Az4DfgN8A4ADQAOBA4IDQAMyA4EDEwNjAxkDRQODA4QDRQMUA4MDEgMUA0UDhQOGA4cDhQNOA4YDiANRAx4DGgNRA4gDiQNRA1AD/gJkA1IDcQMdAxwDiQMcAx4DigODA4sDgwOKA3gDTgNUA4YDhgOMA4cDjQOOA4wDjwNDAyUDMQNDA48DkAMgA28DkQOSA5MDlAORAyIDkQM+A38DWAMlA0MDlAMlA1gDjwMlAyADEANBA4ID/gIBAwMD/gIDA/wClQNdA1oDlgONA1QDlgOOA40DjgOXAygDlwOOA5gDKANfAykD/QJfA2QDDwMOAyEDmQN1AywDmQMsAy8DmgOZAy8DmgMvAy4DHQObA5wDHQOcAxsDmwOaAy4DmwMuA5wDnQMqAx8DnQMfA54DBgMfAyoDnwN0A6ADnwOgA6EDnQOeAwADLAN0A58DogOjA6QDogOkA6UDpQOkA6EDpQOhA6ADpgOnAwoDpgMKAwkDdAMsA3UDBwMVAwkDFQMHAwQDBAMIAwUDqAOjA5IDqAOSA4ADqQOoA4ADqQOAAwsDpwOmAw0DpwMNAwwDqQMLAw0DKwMtA6YDKwOmAwkDggMOAxADFAOeA4sDFAMAA54DFwMrAwkDFwMJAxUDqgOrA6gDqgOoA6kDFgMGAyoDFgMEAwYDowOoA6sDLQOsAw0DLQMNA6YDrAOqA6kDrAOpAw0DowMjA5MDowOTA5IDGAOHAygDAQMeAwIDAQOIAx4DAQMaA4gDGwMCAxwDngOKA4sDigMfAwUDigOeAx8DJAMPAyEDJAMhAyIDIgOTAyMDIgMhAyUDowOiAycDowMnAyMDJgMkAyMDEAMPAyQDEAMkAyYDKAOHA4wDKAOMA44DEwP8AgMDEwMDAxEDGAMpA/8CKQP9Av8C/AITA/8CKgMbA5wDKgOcAxYDEQMDAwADnQMCAyoDnQMAAwIDFwMuAysDKwMvAywDFgOcAy4DFgMuAxcDpAOrA6oDpAOqA6EDqwOkA6MDLQMsA58DLQOfA6wDrAOfA6EDrAOhA6oDUgNiA2EDUgNhA08DYgNSA2QDPAM7A60DPAOtA2sDTwNhA2ADawOtA64DawOuA2gDcgNmA2kDcgNpA3ADcANpA2gDcANoA64DOAOvA7ADOAOwAzYDYAM0A7EDsQM0AzMDagMzAzUDeQN3A7IDeQOyAzUDbAM6AzwDsAM6A2wDOgOwA68DdwN7A7MDdwOzA7IDegO0A0gDegNIA0cDewN6A0cDewNHA7MDtAN9A7UDtAO1A0gDWQNDA0IDfQO2A7cDfQO3A7UDfgM9A7cDfgO3A7YDPQN+Az4DNQOyA2cDNQNnA2oDRgNFA4QDsgOzA0oDsgNKA2cDSQNIA7UDSQO1A24DRwNKA7MDSwNHA0kDbgO1A7cDbgO3A7gDPQNtA7gDPQO4A7cDbQM9AzkDZgNyA1ADZgNQA7kDhQNMA04DTANeA00DTANjA2QDYwNMA4UDTwNgA2UDuQNQA08DhAN5AzUDhAM1A1MDuQNlA2YDZQO5A08DUwNGA4QDRgNTAzQDVgORA5QDVgOUA1cDMANDAzEDVwOUA1gDkQNWAz4DXANZA0IDXANCA1oDXwOYA1UDXwNVA14DWwM3AzkDNwNbA10DawNoA0oDawNKA0sDXwNMA2QDXgNVA00DRgNhA0QDYQNiA0QDMwNqA2YDMwNlA7EDsQNlA2ADZgNnA2kDZwNKA2gDawNJAzwDNgOwA7gDNgO4A20DbAO4A7ADWwNWA1cDWwNXA1wDuANsA24DXANXA1kDVgNbAzkDQAM/AzADQAMwAzIDdQOZA60DdQOtAzsDmQOaA64DmQOuA60DmwMdA3EDmwNxA3ADmgObA3ADmgNwA64DcwOiA6UDcwOlAzgDOAOlA6ADOAOgA68DeAMFAwgDeAMIA3cDOgN0AzsDrwN0AzoDrwOgA3QDpwO0A3oDpwN6AwoDBwN2AwgDdwN2A3sDdgMHAwoDtAOnAwwDtAMMA30DgAOSA38DgAN/A34DCwN8AwwDfQN8A7YDtgN8A34DgAN8AwsDRAMTAxIDRAMSA0UDggOBAw4DQAOCA0EDEwNEA2MDhwMYA2MDhwNjA4UDGQNjAxgDcgNxA4kDcgOJA1ADUQMaA1ID/gL9AmQDGgP+AlIDiQNxAxwDeQOEA4MDeQODA3gDUQOJAx4DiwODAxQDugMQAyYDugMmA5UDeAOKAwUDhgNUA40DjQOMA4YDkAOPAyADkAMxA48DkANvAzEDkQN/A5IDIgORA5MDJQOUAyIDEAO6A0EDQgM/A0EDQgNBA7oDWgNCA7oDWgO6A5UDogNzA10DogNdAycDXQNzAzcDJwNdA5UDJwOVAyYDlgNVA5gDVQOWA1QDmAOOA5YDKQNfA/0CXwOXA5gDXwMoA5cDDgOBA28DbwOBAzIDuwO8A70DvgO/A8ADwQPCA8MDxAPFA8YDxwPIA8kDygPLA8cDzAPNA84DzwO7A9ADvAO7A88D0QPSA9MD0QPUA9ID1QPWA8MD1wPYA8AD2QPJA8gD2QPaA8ID2wPcA7sD2wPMA9wD3APQA7sDzAPQA9wD3QPeA98DvgPgA78D0QPTA74D0QPDA9QD4QPiA+MD5APhA+UDzQPmA+cD6APpA+oD6wPsA+0D7gPvA/AD7wPuA/ED8gPzA/QD9QP2A/cD+APyA/YD+QP6A/sD/AP9A/4D/wPxA+4D8QP/AwAEAQT1AwIEAwQBBAQEBQQGBAcECAQJBAoECwQKBAwECAQKBAsEDQQJBAgEDgTtA+wDDQTtAw4EBwQGBA8E+gMQBPsDEQT4AxIEEgQTBBQEEQQVBPMD9AMWBBcEFgT0A/MD9gP0AxgEDwQZBBoEGwQcBP4DCwQdBPwDHQQLBAwEHgQNBBsEHwQgBOkD/wPtAwAEEwT4A/UDEQTzA/IDIQT7AxAEIgQjBCEEJATGAyUEJATqA8YDJgQnBOwDKAQpBCoEKwTwA+8DLAQtBC4ELwS8A88DzwMwBC8EMAT5AyMEMAQjBC8EMQQyBPkD/QP8Ax0E0wMdBDME/QM0BDUENATSA9QDNgQ3BDgENgQzBB0ENgQ4BOAD1wM5BNUDOgQKBAkEOQQKBDoEOQQ7BAoEOwQMBAoEwAO/AzwEJwQ9BD4EOQQ/BNUDOgQ+BDkEQAQrBDUENwQHBEEENwRCBDgEQQRDBEIEQwRBBA8ERAQQBEUEIQQQBEQERgRHBEgESQQSBEYERgQUBEcEFQRFBBAESQRFBBUERATbA70DRQTbA0QEMgQXBBYEFwTdAxgEDwQaBEMESgRLBEMETAQ8BL8DTQROBEwETgQaBBkE+wMjBPkD2AO+A8AD4QPkA08E4QNPBFAExQNRBCUExQMlBMYDUQThA1AEUQRQBCUEUgTJA8IDUgTCA8ED3wPeA1ME3wNTBCoEKgRTBFQEKgRUBCgExANVBCgExAMoBFQEVQTEA8YDVgRXBFgEVgRYBFkEWQRYBMoDWQTKA1oE5wPeA84D5wPOA80DWgTKA8cDxwPLA8gD5gNHBFsE5gNbBFwEXARbBCwEXAQsBF0EVwRWBF4EVwReBC4ELgReBF0ELgRdBCwEXwRWBFkEXwRZBOID1APCA9oD4gNZBFoE4gNaBOMDyQNSBOUDyQPlA8cDxwPlA+MDxwPjA1oE5wPmA1wE5wNcBGAEYARcBF0EYARdBGEEVgRfBGIEVgRiBF4EXgRiBGEEXgRhBF0EwwPYA9cDwwPXA9UDPwQ+BGMEPwRjBNYDPQRjBD4E5gPNA0gE5gNIBEcEPwTWA9UD2QPCA8kDvQPbA7sDzQPMA2QEzQNkBEgEzgPdA2UEzgNlBMwD2wNkBMwD3QPOA94DTQQ4BEIETQRCBEsEzANlBNADTATgAzgETAQ4BE0ESwRKBE0E4ANMBL8DMwTgA74DMwS+A9MDUgTBA9YDUgTWA2ME2APRA74D1APDA8ID0QPYA8MDXwTiA1EEXwRRBMUDwwPWA8ED5QNSBGME5QNjBOQD4QNRBOID5QPhA+MD3gPnA2AE3gNgBFMEUwRgBGEEUwRhBFQEYgRfBMUDYgTFA8QDYQRiBMQDYQTEA1QE6AMkBGYE6ANmBGcEHAQIBAsECAQcBBsEJAToA+oDJgTrA2cEJgRnBGYE6wMmBOwDAAQeBGgEAARoBPEDaAQbBP4DGwRoBB4EaQQpBGoEaQRqBPcD6QNrBGwE6QNsBOoDbQRqBCkEagRtBG4EawRuBG0EawRtBGwE8ANvBHAE8ANwBO4DcQRyBHMEcQRzBHQEbwRxBHQEbwR0BHAEcgQtBHUEcgR1BHME9gPyA/QD9QP4A/YDEwQBBHYEEwR2BBQEdwR1BC0EdQR3BAMEAQQDBHcEAQR3BHYE7gNwBHgE7gN4BP8D+QMWBPoD/gP9AzUEdARzBCAEdAQgBB8EcAR0BB8EcAQfBHgEcwR1BHkEcwR5BCAEDAQZBAUEDAQFBB0EAwR5BHUEeQQDBAQEAQQTBPUDBAQBBAIEEAT6A/MDEATzAxUECAQbBA0ECQQNBA4EaAT+AzUE5ANjBD0E5AM9BE8EaATvA/ED7wNoBDUEEQRJBBUESQQRBBIEEwQSBPgDGARpBPcDGAT3A/YD+gMWBPMDGAT0AxcEBgQFBBkEBgQZBA8EAATtAw0EAAQNBB4E/gMcBPwDHAQLBPwD6wP/A3gE6wN4BGcE/wPrA+0DHwToA2cEHwRnBHgE6AMfBOkD9wNqBAIE9wMCBPUD6QMgBHkE6QN5BGsEbgQCBGoEAgRuBAQEeQQEBG4EeQRuBGsEJQRQBGYEJQRmBCQE+AMRBPIDIQQjBPsDTwQ9BCcETwQnBCYEUARPBCYEUAQmBGYEaQTfAyoEaQQqBCkExgPqA2wExgNsBFUEKQQoBG0EbARtBCgEbAQoBFUEKwTIA8sDKwTLA/AD8APLA8oD8APKA28EVwRyBHEEVwRxBFgEWARxBG8EWARvBMoDcgRXBC4EcgQuBC0ERwQUBHYERwR2BFsELQQsBHcEdgR3BCwEdgQsBFsEHQTTA9IDHQTSA/0D+QMyBBYEMAQxBPkDMATPAzEEBwQ3BDYEBwQ2BAUE/QPSAzQE2gM0BNQDDgQnBDoEDgQ6BAkEBQQ2BB0EMwQ2BOAD1wM7BDkEOwQ8BAwEOwTAAzwEOwTXA8ADOgQnBD4EJwQOBOwDvAMiBCEEvAMhBL0DOQQ+BD8E2gNABDQE2QNABNoDNARABDUENQQrBO8DQATZA8gDKwRABMgDNwRBBEIEQgRDBEsEQQQHBA8EIQREBL0DSARkBEkESARJBEYEZATbA0UEZARFBEkERgQSBBQEMQTPA9ADMQTQAzIEMgTQA2UEMgRlBBcE3wNpBBgE3wMYBN0DFwRlBN0DGQQMBDwEGQQ8BE4EGgRKBEMETAROBDwETgRKBBoETgRNBEoELwQiBLwDIgQvBCME"],
      [0xc0a16e,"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XQAPHQH9sP8RHZH7i/wLHT/w0/4PHevvlPwOHYXyB/8RHaDyfP4uHUb2aP8QHaT2xv8RHfH9HQAbHVz+wP8RHQr/X/sPHUP0I/0jHcfyjvwRHX72m/0WHaD47/wRHSr6xfkYHYTxePoQHYTyfv0PHXX3vv4OHfb6Qv4PHdn8BP8PHVD9O/gsHd3xVPoPHefwEPgRHVfzIfkNHUP2V/kWHQL3Pv0oHen4fv8PHdz+tvYVHYDzu/UTHfn1QvgyHezzWfsQHYf6ivkQHVr5KPwPHRf7iPwlHVb7Fv4RHYT93PwOHbz89vYUHd321vwQHcD7IvwjHTH86/4QHRH+kP4jHU398fMPHXX2jfQPHaD0CvMsHV/2BPUrHe34Z/QVHQv/EPYmHcMA1fghHZ0BYfUvHeMGEfMMHcAJlPQPHX4LwPcpHVAI8vwiHQwGXvoPHTMPlfwPHdkP3f4PHSwQ/f8OHYQI0gEsHWEIsgITHdYHwwEpHXkHqwUPHS8PQAQtHQQHtAkPHfkMswIZHbECgQcpHTQDdgEcHV8AzQ8PHXYDIBAoHS0B4wULHcP+QwUsHeT+IgUPHVD9rwQlHeD98AMQHTz9IwYdHd75eAMqHYj89QEPHZr0svwcHY/0UP8xHTH+SvYpHR3zyvkVHf73","AAABAAIAAAADAAEABAAFAAYABAAHAAUACAAJAAoACAALAAwADQAOAA8AAAACABAAEQASABMABAAGABIAFAAIAAoAFQALAAgAFgAXABgAGQAAABAAGgASABsAGgAEABIAHAAHAB0AFAAKAB4AFgAOAB8AIAARACEAIgAEABoAIwAEACIAJAAeACUAJAAUAB4AHwAmACcAIAAZACgAKQAaABsAHQAjACoAKwAnACwALQARAC4AKQARAC0ALwAdACoAMAAcADEAFAAkADIAMwAtAC4ALwAqADQANQAxAB0ANgAyADcAOAA5ABQAOgA7ADkAPAAoAD0APgApAD8AQAA0AEEAQgA7AEMAQgBEAEUAPwAtADMARgA+AD8AQAA+AEYARwA0AEgASQAwADUASgBLADgATABEAEIATQBOAEQATQA9AE4ATwA9AE0AUAA4AFEAUgA4AFAAUwBPAE0AVAAzAFUAUABWAFcAWABKAFkATABDAFgAWgBMAFsAXABPAFMAXQBUAFUAXgBHAF8AYAAcAEkAUgBQAGEAWwBMAFgAYgBaAFsAYwBkAFoAXABTAGUAZgBVAGcAXQBVAGYAaABeAF8AaQBHAGoAawBgAEcAawAcAGAAWwBYAGwAbQBuAGQAbwBcAHAAawBHAHEAcgBbAGwAcwBtAGMAbwB0AHUAdgBmAHQAdwB4AHkAegBZAHsAfABzAFsAfQB+AHYAfwBxAIAAgQBxAH8AggB3AIMAhAB6AIUAfABbAIYAhwBzAHwAiAB0AIkAigCAAIsAjAB/AIAAhQB7AI0AjgCPAIcAiQCQAJEAkgCJAJMAkgCIAIkAlACIAJIAigCMAIAAlQCCAJYAjQB3AIIAlwCUAJIAigCUAJcAmACZAJoAmwCNAJwAnQCFAJ4AnwCgAKEAnwCiAI4AowCKAJcAmACMAKQApQCVAKYAnACVAKUApwCiAKgAqQCRAKoAqwCSAKkArACkAIwApgCVAK0ArgCeAK8AnQCeAK4AsAChAJ0AsQCfALIAqACfALEAswAcAJkAtACcALUAtACuAK8AtgC3AKEAuACsAKMAuQCsALgAugC7ALwAvQC0ALUAvgCwAK4AvwDAALEAvwDBAMAAwgCrAKkAwwC9AMQAwwC0AL0AxQC2ALAAsQC2AMUAxgDBAL8AxwDIAKsAyQDEAMoAyQDDAMQAywDMAMMAzQDBAMYAzgDPAMgAwwDJANAA0QDFAMwA0gCxAMUA0wCxANIAwgDNANQA1QDWAM4A1wDWANUA2ADZANoA2AAcALMA2wDJAMoA0ADJANwA0ADLAMMA3QDLANAA3QDRAMsA3gDTANIA3wDgAMIA1QDOAOEA4gDQANwA4wDdANAA5ADlAOYA5wDfAOgA6QDhAOoA6QDVAOEA6wDbAOwA4gDbAOsA7QDlAOQA6ADlAO0A7gDYAO8A8ADrAPEA8ADiAOsA8ADjAOIA8gDzAPQA5ADyAPQA9QDoAO0A9gDwAPcA9gDjAPAA9gDdAOMA9gD4AN0A+QD4APoA+wD0APwA+wDkAPQA/QD+AP8AAAEBAQIBAwH3AAQBBQH5APoABgH/APUAAQEAAQcBHADuAAgBCQH3AAMBCgH2AAkBCwH2AAoBBgEMAQ0BDgEPAf0AEAEBAQcBEQEBARABEQESAQEBEwEcAAgBFAEJARUBFgELAQoBFwEFARgBGQEaARsBGQEMARoBGQENAQwBHAEGAR0BHgETARIBHwEZARsBHQEGASABHQEOARwBHgERASEBIgEcABMBIwEJASQBJQEWASYBJwEfASgBKQEOAR0BKgErASkBLAEPAS0BLgEkAS8BLgEjASQBMAEJASMBMQEmATABMQElASYBKAElATEBMgEzAScBNAEhASwBNAE1ASEBNgEiATUBNwExATgBOQEyAScBOgE7AR0BPAEjAS4BPQEjATwBPQEwASMBOQE+ATIBPwEdATsBQAEsAS0BQQEsAUABQgE8AUMBRAE9ATwBRQE3AQ8AOQEoAUYBOwE6AUcBSAEcADYBSQFEATwBSgEwAUsBTAE+AU0BTAE6AT4BTgFPATsBUAFAAVEBCwAwAUoBUgEwAQsADwA3AVIBUQFTAVQBBQBQAVEBUAFVAVYBVwFYAVkBCwBKAQwADwBSAVoBAQBMAQIAEgBUARMAEgBRAVQBBQBRAQYASAFVAQcABwAcAEgBSgFXAQgASgEIAAwADwBaARUADwAVAA0AFQBaAQsAGAAXABAAGAAQAAIAGABNAQ4AEAAXABYAEAAWABkAAAAhAAMAEQATAAMAWwEOAA0AWwEmAA4AFgAYAA4AEQADACEAEQAbABIABAAdAAcALAAVAAgALAANABUALABbAQ0AJgAfAA4AIQAAABkAIQAZACAAWwEsACcAWwEnACYAKQAbABEAIwAdAAQAHQAxABwAFAA5AAgAOQAsAAgAFgBcASgAFgAoABkAHwBcARYALAA5ADsALAA7ACsAHwBEACgAHwAoAFwBIABdAS4AIAAuABEAKABdASAAGgBBADQAGgA0ACIAKQA+ABoAPgBBABoAIwAiADQAIwA0ACoAJwBFAEQAJwBEAB8AKwBFACcALgBdATwALgA8ADMAPABdASgAMgBRADgAMgA4ABQALwA1AB0AOABLADkASwA6ADkAOgBeATsAQgArADsAQgBFACsARABOACgAPwApAC0AQABBAD4ANABHAC8ANQAwADEAXwEyADYAXwFRADIAOgBKAEMAOgBDAF4BXgFDADsAPQAoAE4APQBPADwAQABIADQASQAvAEcASQA1AC8ASgA6AEsAYAFWAFAAYAFQAF8BQwBhAUIAYQFMAEIAZwAzADwAVAA/ADMAVABGAD8ARgBfAEAAXwBIAEAAXwBHAEgASQAcADAAOABSAFkAOABZAEoAUABRAF8BRABaAFMARABTAE0ASgBYAEMATABhAUMATABaAEQAVwFZAQkAVwEJAAgAUwBaAGQAUwBkAG4ATwBcADwAXABnADwAZwBVADMARgBUAF0ARgBdAF8AXABiAWcAVwBjAWEAVwBhAFAARwBgAEkAXABvAHUAXAB1AGIBYgBjAFoAbgBlAFMAYQBjAWQBYQBkAVIAaABfAF0AagBHAF4AYgF0AGYAYgFmAGcAbABYAFkAYwBtAGQAcABcAGUAdABiAXUAagBeAGgAagBoAGkAZgB+AF0AfgBoAF0AUgBkAWUBUgBlAXkAcQBHAGkAUgB5AHgAUgB4AFkAcABlAGYBcABmAZAAcgBsAFkAcwBiAFsAcwBjAGIAZgFlAG4AbwBwAJAAbwCQAIkAaAB9AIsAaACLAGkAdgB+AGYAfQBoAH4AZQGDAHcAZQF3AHkAcQCBAGsAeAB3AHsAeAB7AFkAbgBtAI8AbgCPAGYBegByAFkAegCEAHIAhABbAHIAjwBtAHMAaQCLAIAAaQCAAHEAiQB0AG8AdACIAHYAZgFnAWgBZgFoAZAAewCFAHoAhgBbAIQAhwCPAHMAjwBnAWYBiwB9AJQAiwCUAIoAaAFpAZAAiACUAHYAlAB9AHYAawCBAH8AawB/ABwAfwCaAJkAfwCZABwAjQB7AHcAhgCEAIUAhgCgAHwAoACHAHwAoACOAIcAaAFnAY8AaQGRAJAAjACaAH8AjwCOAKIAjwCiAGgBlgCCAGoBjQCbAIUAoACfAI4AaQFoAWsBaQFrAZEAogBrAWgBggCVAJwAggCcAI0AkQCTAIkAmACaAIwAbAGVAJYAhgCdAKEAhgChAKAAmwCeAIUAnQCGAIUAkgCrAKMAkgCjAJcApwCRAGsBqQCTAJEAqQCSAJMAoQC3ALIAoQCyAJ8AnACvAJsArwCeAJsAnwCoAKIApwBrAaIApwCqAJEAbQGjAKsAowCsAIoArACMAIoApgC7AKUAqwDIAM8AqwDPAG0BmACkALkAmAC5ALMAuQCkAKwArQC8ALsArQC7AKYAswCZAJgAqADAAMEAqADBAKcAuwC1AKUAtQCcAKUAtACvAJwArgCwAJ0AsAC2AKEAsQDAAKgApwBuAc0ApwDNAKoAwQBuAacAowBtAc8AowDPALgAzQCpAKoAuQC4AG8BuQBvAbMAvQC1ALsAtgCxALcAsQCyALcAwgCpAM0AuwC6AHABuwBwAcQAtADDAMwAtADMAK4AxAC9ALsAsAC+AMwAsADMAMUAzAC+AK4AxABwAXEBxABxAcoAzQBuAcEAxwCrAMIAvwCxAOYAvwDmAMYAuADPAM4AuADOANYAuADWANkAuADZAG8BswBvAdkAswDZANgAzQDGAOUAzQDlANQAywDRAMwA0wDmALEAyADHAOoAyADqAOEAwgDqAMcA2QDWANcA2QDXANoA4QDOAMgA0wDyAOQA0wDkAOYA2wDcAMkA0gDFANEA5QDGAOYA3wDCANQAcgHCAOAAcgHqAMIAcgFzAeoA1QAIAdcA1wDvANoA7wDYANoA4gDcANsA0QD4ANIA+ADzANIA8wDeANIA8wDTAN4A3wDUAOUA3wDlAOgAcgHgAOcAcgHnAHQB5wDgAN8AcgF0AXUBcgF1AXMB1wAIAe4A1wDuAO8AdQHqAHMB6gB1Af0A6gD9AHYB4wDQAOIA+ADRAN0A9ADzAPgA8wDyANMA6AD+AOcA5wD+AP0A5wD9AHQBdgHpAOoA6QAIAdUA6QACAQEB6QABAQgB/QB1AXQBAgHpAHYB8QAEAfcA8QD3APAA7QB3AQwB7QAMAfUA9gD6APgA+QD0APgA5AB3Ae0AdwHkABoBdwEaAQwB9QD/AOgA/wD+AOgA/QB4AXYBAAECAXYBHADYAO4ACQH2APcACwH6APYACwEFAfoAGgHkAPsAdgF4AQcBdgEHAQABBgH1AAwBDwF4Af0A9AD5AHkB9AB5AfwAEgEIAQEBFQEJAQMBFwH5AAUB/wAcAQ4B/wAOAf0AeQEaAfwAGgH7APwABgEcAf8ABwF4AQ8BBwEPARABCwEWARgBCwEYAQUBEwEIARIBCgEJASYBCgEmARYBeQH5ABcBGwEaAXkBEAEsAREBHgESAREBBgENARkBBgEZASABFgElARgBeQEXARgBHwEbAXkBHwEnATMBHwEzARkBKQEPAQ4BKQErAQ8BDwEsARABLAEhAREBJQEoARgBKAF5ARgBKAEfAXkBDwErASoBDwEqAS0BMwEdARkBHQEgARkBHgE1ASIBHgEiARMBIQE1AR4BMQE3AXoBMQF6ASgBMAEmAQkBMAE4ATEBKQEdAT8BKQE/ASoBOQEnASgBPgEzATIBPgEdATMBLQEqAT8BLQE/AUABNQF7AUgBNQFIATYBNAF7ATUBKAF6AUUBKAFFAUYBNgEcACIBQwE8AS4BMAE3ATgBOgEdAT4BQQE0ASwBQQF7ATQBRAFLAT0BSwEwAT0BRQF6ATcBPwFPAVMBPwFTAUABTAFHAToBTwE/ATsBQQFWAVUBQQFVAXsBQAFWAUEBPAFCAXwBPAF8AUkBVQFIAXsBOQF9AU0BOQFNAT4BRgF9ATkBOwFHAUwBOwFMAU4BSQF8AVgBSQFYAVcBUQFAAVMBUAFWAUABRAFJAVcBRAFXAUoBfQFGAQ4AfQEOAE0BSgFLAUQBUgE3ATABDgBGAUUBVAFPAU4BVAFTAU8BCwBaAVIBDgBFAQ8ATAFNARgATAEYAAIATAEBAAMATAEDAE4BVAFOAQMAVAEDABMAEgAGAFEBBQAHAFABBwBVAVAB"],
      [0xfffddb,"FfEuIJX4CPLWAvD2mPDSAsH5bPELEdP7XgMLEbYO+/MLEcP2MPIOACkC6vIMADT7sAgEAGr15PALEZgAgvELEVMEF/AsIPoEme/WAvACefDWAvMFG/cJAJkKePMLEY0Iz/YLEf8L4foLEUQOT/wUAIYNhgENAMANm/8LERgP+wUPAIwMBg0MANEE9AsLEUEJtQcLEQQN2w4uIG8H6A3WAhQJVw/SAkMGhA4LETEEwA0OANz9DA8LEW3/bQ4LEbH72Q8sIAr7VxDWAhT9dw/WAhH6dwwLEXf3IQkLEQX0DwULEcDxav4NAETyoAMUAH7yVQALEezwkvwLEU7x9fkPAHnzOvgLEQDz//B4IH752fB/IOr7U/R7IJj1zO+AIMj+i/B4IL4AcfR+IJwLaPh8II8N/vN2IOAJPvl5IOMO2/x8ID8PzQF+ICUQgwJ8IF4P7Qp/IPwLnQt7IGwKTAeEIIoO8Q54IIYGFw9/IBoEJBCAID0BZQ94IEb/fwt+IGj0iAd8IHXy8gt2ICT2sgZ5ICHxFQN8IMXwIv5+IN/vbf18IKbwA/V/IAj0pPiEIHvx4vApIN3+EPErIJoCMfIxIEgG4v0xIAAPrgEwIAwPWAUuICcODQ8pICcB3w4rIGr9vg0xILz5DQIxIATxQv4wIPjwmPouIN3xxfJNIAP2LPB4IB8Ege9NIMIBKw1NIAEKww94IOX7bxBNIEL+AfBNIJ37Ze80IK/+UfFRILUHVvQoIOgLqvcqIG0Oj/oxILMPkf0UIH4Q2v1zID8QwAExIIsQ1wQ0IN8PwAcZILwOKgsxIE4M7w9NIGcEixA0IFUBnw5RIE/4mgsoIBz0RggqIJfxYQUxIFHwXwIUIIfvFgJzIMXvMP4xIHnvGfs0ICXwMPgZIEjxxfQxILbzNvF3IHsEMPQmIH4JF/sxIE8OLwdpIIwNvAgUIFAM0Ao0IIgKpQwxIEgIug53IIn7wAsmIIb22AQxILbxwfhpIHjyM/cUILTzIPU0IHz1S/MxILz3NPOwAIz3cPG/Adb4lfPGAYf1UvGkAJ37AfBmArb7APBjAez+z/CjAHQBvfFzAG4E7vBLAT4FZPJaAXMIn/UDAc8LyfTOAcgL9/dXAdANoPugAKMOwf3GARUQPPpTAoEPvv91AOsOTABLAe0PiwRuADQOqwNUAYgP8wTSAtcP3QHWAogQFAdMAUcO9AmdAIILXAnGAT4NNgvWAkMM3QfiAqYOWwzGAX0KQQodAKMJvAywAHgIgA6/AS4HcQ5yAK4DzQ4FAQoF7w9mAk4E8A9jARgBIQ+jAJD+Mw5zAJb7AQ9LAcb6iw1aAZH3UQoDATb0JgvOATz0+AdXATTyUASgAGHxLgLGAe/vtAVTAoPwMgB1ABnxo/9LARfwZPtuANHxRfxUAXzw/frSAi3wE/7WAn3v3PhMAb3x+/WdAIL0lPbGAcbyufTWAsHzE/jiAl7xr/UdAGH2Yu/WAsb+0/HWAsIIcvTWAgAMZ/IxIJIJyvfWAn0Osv3WAnsQjRDWAj4BHA7WAkL3fgvWAgT0iQ0xIHL2JgjWAofxPgLWAonvm/FGICT74fYrIBoM6PgxIGINVQ5GIOAEDwkrIOrzCAcxIKLy/+/GAd8C2vM1AOMHbvZ1AIYL8Q/GASX9Fgw1ACH4gQl1AH70","AAABAAIAAwAEAAUABgAHAAgACQAEAAMACgAEAAkACwAMAA0ADgAGAAgADwAEAAoAEAAEAA8AEQAEABAAEgAOAAgAEwASAAgAFAAEABEAFQATAAgAFgAVAAgAFwAEABgAGQAaABsAHAAEABcAHQAWAAgAHgAEABwAHwAEAB4AIAAhACIAIwAEAB8AJAAEACMAJQAEACQAJgAnAAgAKAAEACUAKQAEACgAKgAmAAgAKwAEACkABwAqAAgABQAEACsALAAtAC4ALQAvADAAMQAyADMANAA1ADIANgA3ADUAOAA5ADoAOwA8ADkAPAA9AD4APwBAAEEAQgBDAEAARABFAEMARgAuAEcASAAJAAMASQAKAAkASgAPAAoASwAUABEATAAEABQATQAYAAQATgAeABwATwAfAB4AUAAjAB8AUQAoACUAUgApACgAUwArACkALABGAFQAVQAvAFYAOwA4AFcAWAA9AFkAVAAAACwAWgBbAC8AWwBWAC8ACwBcAFUAXQBeADEAXgA0ADEAXgBfADQAXwBgAGEAYQBiADYAYwBkADoAZABlADoAZQBXADgAVwAZADsAZgBnAD0AZwBZAD0AIABoAFgAaQBqAD8AagBCAD8AagBrAEIAawBsAG0AbQBuAEQAbwBwAEcAcABxAEcAcQBUAEYALQAwAEgAMAByAEkAcgBKAEkASgAzAHMANQBLAHQANwBNAEwANwA6AHUATQB1AHYAOgA5AHUAdwA5AHgAPAA+AE4APgB5AE8AeQBQAE8AUABBAHoAQwBRAHsARQBTAFIARQBHAHwAUwB8AH0ARwAuAHwAfgAuAH8AgACBAIIAgQACAAEAgAAHAIMAgwCEAIEAgwCFAIQAhgCHAIgABgCHAIYAiQCKAIsAigCMAIsAjQCOAI8AjQCQAJEAEgCQAI0AEwCSAJAAkwCUAJUAkgCWAJMAkgAVAJcAmACZAJoAlwCbAJgAmwAaAJkAlwCcAJ0AnQCeAJsAngAbABoAnQAWAJ8AoAChAJ4AoACiAKEAoACfAKIAowCkAKUAHQCkAKMApgCnAKgApwCpAKgAqgCrAKwAqgCtAK4AJwCtAKoAJgCvAK0AsACxALIArwCzALAArwAqALQAtQC2ALcAtACCALUAggABALYAtAC4AIAAAABUAAEAhAC5AFsAhABbAFoAuQAMAFYAuQBWAFsADQC6AFwADQBcAAsACwBWAAwAugC7AF0AugBdALwAvABcALoAuwC9AF4AuwBeAF0AvQCPAF8AvQBfAF4AjwC+AGAAjwBgAF8AvgCVAGIAvgBiAGAAlQCUAGMAlQBjAGIAlACaAGQAlABkAGMAmgCZAGUAmgBlAGQAmQAaAFcAmQBXAGUAGwChAGYAGwBmABkAGQBXABoAoQC/AGcAoQBnAGYAvwAhAFkAvwBZAGcAIgDAAGgAIgBoACAAIABZACEAwADBAGkAwABpAMIAwgBoAMAAwQDDAGoAwQBqAGkAwwCsAGsAwwBrAGoArADEAGwArABsAGsAxACyAG4AxABuAGwAsgCxAG8AsgBvAG4AsQC3AHAAsQBwAG8AtwC2AHEAtwBxAHAAtgABAFQAtgBUAHEAcgAwAC8AcgAvAFUALgBGACwALQAsAC8AMQAzAHIAMQByAFUAeQA+AD0AeQA9AFgAMgAxADQANABhADUAYQA2ADUANwA2ADoAOQA4ADsAPAA7AD0APwBBAHkAPwB5AFgAAwAFAH8AAwB/AMUAQAA/AEIAQgBtAEMAbQBEAEMARQBEAEcAEAAPAHMAEABzAMYAxQBIAAMASABJAAkASQBKAAoASgBzAA8AEQAQAMYAEQDGAMcAFwAYAHYAFwB2AHcAxwB0ABEAdABLABEASwBMABQATABNAAQATQB2ABgAHAAXAHgAHAB4AMgAdwB4ABcAJAAjAHoAJAB6AMkAyABOABwATgBPAB4ATwBQAB8AUAB6ACMAJQAkAMkAJQDJAMoABQArAH0ABQB9AH4AygB7ACUAewBRACUAUQBSACgAUgBTACkAUwB9ACsAYwA6ADYAYwA2AGIAfgB/AAUALABaAC8AXAAxAFUAOwBmAD0AaAA/AFgALAAAAFoAVgALAFUAXAC8ADEAvABdADEANABfAGEAYQBgAGIAbwBHAEQAbwBEAG4AOgBlADgAOwAZAGYAWQAgAFgAaADCAD8AwgBpAD8AQgBrAG0AbQBsAG4ALQDFAH8ALQB/AC4ARwBxAEYAxwDGADIAxgAzADIAxQAtAEgASAAwAEkAcgAzAEoAcwAzAMYAdADHADIAdAAyADUANwBMAEsANwBLADUAPADIAHgAPAB4ADkATQA3AHUAdgB1ADkAdgA5AHcAygDJAEAAyQBBAEAAyAA8AE4ATgA+AE8AeQBBAFAAegBBAMkAewDKAEAAewBAAEMARQBSAFEARQBRAEMABgCGAIMABgCDAAcAUwBFAHwAfQB8AC4AfQAuAH4AggCBAAEAuAAHAIAAgQCAAIMAAgCEAFoAAgBaAAAAAgCBAIQAhACFALkAgwCGAIUADAC5AIUADACFAMsADQAMAMsADQDLAIgAhQCGAMsAhgCIAMsAugANAIgAugCIAIkAiQCIAIcAiQCHAMwAuwC6AIkAuwCJAIsAhwAGAMwABgAOAMwAigCJAMwAigDMAM0AvQC7AIsAvQCLAIwAzQDMAA4AjACKAM0AjADNAI0AjACPAL0AjQDNAA4AjQAOABIAlQC+AI4AlQCOAJEAjACNAI8AjwCOAL4AjQCRAI4AkwCRAJAAkwCQAJIAkAASABMAkQCTAJUAlgCaAJQAlgCUAJMAEwAVAJIAHQCjAJ8AHQCfABYAlgCYAJoAkgCXAJYAlgCXAJgAFQCcAJcAmACbAJkAFQAWAJwAmwCXAJ0AmwCeABoAnAAWAJ0AngCdAKAAnQCfAKAAGwCeAKEAoQCiAL8AnwCjAKIAIQC/AKIAIQCiAM4AIgAhAM4AIgDOAKUAogCjAM4AowClAM4AwAAiAKUAwAClAKYApgClAKQApgCkAM8AwQDAAKYAwQCmAKgApAAdAM8AHQAIAM8ApwCmAM8ApwDPANAAwwDBAKgAwwCoAKkA0ADPAAgAqQCnANAAqQDQAKoAqQCsAMMAqgDQAAgAqgAIACcAsgDEAKsAsgCrAK4AqQCqAKwArACrAMQAqgCuAKsAsACuAK0AsACtAK8ArQAnACYArgCwALIAswC3ALEAswCxALAAJgAqAK8AswC1ALcArwC0ALMAswC0ALUAKgC4ALQAtQCCALYAKgAHALgAggC0AIAA"],

      ].map(([color,points,faces])=>{
        const geo=new qe(),pos=Float32Array.from(unpack(points),n=>n/24000);
        geo.setAttribute("position",new Fe(pos,3));
        geo.setIndex(Array.from(unpack(faces)));
        geo.computeVertexNormals();
        const uv=new Float32Array(pos.length/3*2);
        for(let j=0;j<pos.length/3;j++){
          uv[j*2]=.5+pos[3*j]*2.8;uv[j*2+1]=.5+pos[3*j+2]*2.8;
        }
        geo.setAttribute("uv",new Fe(uv,2));
        return [geo,Ae(color,.65,{side:Ke})];
      });
    }
    const root=new J();root.name="FlowerPot";root.position.set(x,y,z);root.scale.setScalar(height/1.32);
    for(const [geo,mat] of vetPlantParts)root.add(new R(geo,mat));
    g.add(root);
  }
  // The same independent rigs as the two pet shop entries. Keep their
  // animation local to the ward, outside the companion and waiting queues.
  function vetRest(a){
    for(const [index,z] of [-4.14,-2.47].entries()){
      if(a.vetPatients[index])continue;
      const cat=index===1;
      if(cat ? !vp.pet_cat : !Fc())continue;
      const rig=cat?ccsTB("pet_cat",.36):ccsPuppy("orange",.52);
      const root=rig.root;
      root.name=cat?"Ward/pet_cat":"Ward/chow";
      if(cat){
        const box=rig.lu.uBox.value;
        const scale=Math.min(.98/(box.y-box.x),.775/box.z);
        root.scale.setScalar(scale);
        rig.body.position.z=-(box.y+box.x)*.5;
        rig.lu.uLPose.value.set(0,1,0,0);
        rig.lu.uLHead.value.set(-.10,.29,-.08,0);
        rig.lu.uLTail.value.set(0,0,0,0);
        // Fold the upright tail over the hip on a private copy of pet_cat.
        root.traverse(mesh=>{
          if(!mesh.isMesh)return;
          const geo=mesh.geometry=mesh.geometry.clone(),v=geo.attributes.position;
          for(let j=0;j<v.count;j++){
            const x=v.getX(j),y=v.getY(j),z=v.getZ(j);
            // Narrow the eye region of this textured mesh without modifying its UVs.
            if(z>.129 && Math.abs(y-.232)<.054){
              const d=Math.hypot((Math.abs(x)-.033)/.027,(y-.232)/.027);
              const lid=Math.min(1,Math.max(0,(1.76-d)/.86))*Math.min(1,(z-.129)/.019);
              v.setY(j,y+(.231-y)*lid*.91);
            }
            if(y<=.181||z>=-.07)continue;
            const t=Math.min(1,(y-.181)/.108),angle=2.25*t;
            const dx=.108/2.25*(1-Math.cos(angle)),dy=.108/2.25*Math.sin(angle);
            const tip=Math.max(0,y-.289);
            v.setXYZ(j,dx+tip*Math.sin(angle)+x*Math.cos(angle),.181+dy+tip*Math.cos(angle)-x*Math.sin(angle),z+.038*t*t);
          }
          geo.computeVertexNormals();geo.computeBoundingSphere();
        });
      }else{
        const u=rig.uni,p=CCS_FLOP,m=rig.M;
        const angle=Math.asin((p.f-p.r)*m.hip/(m.zF-m.zB));
        const pivot=new H(0,m.hip*rig.poseMesh.scale.y,m.zF*rig.poseMesh.scale.z);
        const shift=pivot.clone().sub(pivot.clone().applyAxisAngle(new H(1,0,0),angle));
        rig.body.rotation.x=angle;
        rig.body.position.set(0,shift.y-m.hip*p.f*rig.poseMesh.scale.y,shift.z);
        u.uFlop.value=1;u.uFlopR.value=p.rr;u.uFlopF.value=p.pf;
        u.uFlopP.value.set(p.yF,p.yR,p.sR,p.sp);
        u.uFlopQ.value.set(p.rs,p.lt,.012,p.ps);
        u.uHeadT.value.x=p.dy;u.uHeadT.value.y=p.dz;
        u.uHeadX.value=p.hx;u.uJaw.value=0;rig.ud.uBlink.value=1;
        rig.body.updateMatrix();rig.poseMesh.updateMatrix();
        const e=new Oe().multiplyMatrices(rig.body.matrix,rig.poseMesh.matrix).elements;
        u.uGnd.value.set(e[1],e[5],e[9],e[13]);
      }
      root.rotation.y=-Math.PI/2+(cat ? -.52 : .22);
      root.position.set(6.60,.338,z);
      root.traverse(o=>{o.userData.noMerge=true;o.userData.noOcc=true});
      a.group.add(root);
      a.vetPatients[index]=rig;
    }
  }
  function vetBreathe(a,dt){
    if(!a.vetPatients)return;
    if(!a.vetPatients[0]||!a.vetPatients[1])vetRest(a);
    a.vetTime=(a.vetTime||0)+dt;
    const [pup,cat]=a.vetPatients;
    if(pup)pup.root.scale.y=.52*(1+.016*Math.sin(a.vetTime*2.19));
    if(cat)cat.lu.uLPose.value.w=.028*Math.sin(a.vetTime*2.63+1.4);
  }
  var ccsPetVend=null;
  function chowStore(g,outside){
    const {b,ball,pot,paw,mesh,plant}=vetKit(g),oak=0xac693d,edge=0x74422c,cream=0xffe4b4,red=0xc95645,black=0x463531;
    const paint=[red,0x67aba1,0xffbf55,0xea9990,0x779f50];
    const light=Ae(0xffedb8,.45,{emissive:0xffcf74,emissiveIntensity:1.25});
    const label=(text,w,h,x,y,z,bg=cream,fg=edge,r=0)=>ccsDesignSign(g,text,w,h,x,y,z,bg,fg,r,.23);
    const ring=(x,y,z,r,c)=>mesh(new vt(r,.031,7,24),c,x,y,z);
    function lights(x,y,z,n,side=false){
      const pt=t=>[x+(side?0:t),y-.25*Math.sin(t*Math.PI/3)**2,z+(side?t:0)];
      ccsDesignTube(g,Array.from({length:n+1},(_,i)=>pt(i*.5)),.014,Ae(black));
      for(let i=0;i<n;i++){const [u,v,w]=pt(.25+i*.5);pot(u,v-.04,w,.025,.08,edge);ball(u,v-.125,w,.06,.081,.06,light)}
    }
    function bowl(x,y,z,c){
      pot(x,y+.09,z,.225,.18,c,.18);pot(x,y+.187,z,.152,.014,0x6b4232);
      ring(x,y+.18,z,.174,c).rotation.x=Math.PI/2;
    }
    function pup(x,y,z,coat,size,yaw){
      if(!Fc())return;
      const start=ccsFurList.length;
      const dog=ccsPuppy(coat,size);
      // Keep the small display models at low fur detail.
      for(const layer of ccsFurList.splice(start))layer.list.forEach((m,i)=>m.visible=i===2||i===5);
      dog.root.position.set(x,y,z);dog.root.rotation.y=yaw;
      dog.root.traverse(m=>m.userData.noMerge=true);
      dog.uni.uJaw.value=.18;g.add(dog.root);
    }
    if(outside){
      const tile=0xbf5b37;
      for(const s of [-1,1]){
        b(s*4.67,2.35,-3.5,.18,4.7,7,oak);
        b(s*4.7,4.75,-3.5,.23,.31,7.28,edge);
        b(s*3.25,4.75,.04,3.04,.29,.28,oak);
        for(const x of [1,4.52])b(s*x,1.59,.18,.18,3.18,.22,edge);
        b(s*2.76,3.19,.14,3.67,.14,.34,edge);
        for(let i=0;i<10;i++){
          const x=s*(1.17+i*.35);
          b(x,3.02,.61,.349,.115,1.04,0xd68b4d,.042).rotation.x=.36;
          ball(x,2.816,1.085,.174,.155,.055,0xd1884a);
          ball(x,.93,.32,.216,.157,.17,i%2?0x699247:0x88a852);
          for(let k=0;k<3;k++)ball(x+.098*Math.cos(k*2),1+.07*Math.sin(k*2),.44,.043,.044,.045,[cream,0xf3b144,0xf99991][k]);
        }
        b(s*2.74,.728,.29,3.56,.27,.39,oak);
        b(s*4.14,4.19,.325,.07,.074,.45,black);
        pot(s*4.14,3.95,.52,.12,.33,light,.17);pot(s*4.14,4.17,.52,.21,.13,black,.055);
        pot(s*4.14,3.77,.52,.129,.055,black);
        const side=new J();side.rotation.y=s*Math.PI/2;side.position.set(s*4.78,0,-3.4);g.add(side);
        const k=vetKit(side);
        k.b(0,2,.02,4.82,2.15,.1,0x98795d);
        k.b(0,2,.09,4.6,1.94,.04,0xb8d3ce);
        for(let i=-1;i<=1;i++)k.b(i*1.19,2,.13,.07,2,.06,edge);
        for(let i=-6;i<=6;i++)k.b(i*.4,3.07,.42,.397,.145,.89,0xd68b4d,.055).rotation.x=.39;
        for(let i=-2;i<=2;i++){k.b(i*.91,3.93,.14,.54,.63,.035,i%2?cream:red);k.paw(i*.91,3.93,.17,.41,i%2?red:cream)}
        b(s*.94,5.26,-.95,2.31,.158,2.53,tile).rotation.z=-s*.543;
        for(let j=0;j<6;j++)for(let k=0;k<7;k++)b(s*(.12+j*.32),5.86-j*.193,.19-k*.364,.406,.082,.361,j%2?0xca6842:0xc3603d,.039).rotation.z=-s*.543;
      }
      const tri=new mn();tri.moveTo(-1.94,0);tri.lineTo(0,1.19);tri.lineTo(1.94,0);tri.closePath();
      mesh(new yi(tri,{depth:2.19,bevelEnabled:false}),cream,0,4.59,-2.04);
      b(0,3.96,.106,9.12,1.42,.181,cream);
      b(0,3.27,.14,9.61,.166,.25,edge);
      label("ร้านขายสัตว์เลี้ยงเชาเชา",7.49,.73,0,4.042,.214);
      label("CHOW CHOW PET SHOP  •  PUPPIES & SUPPLIES",6.86,.267,0,3.538,.215);
      for(const s of [-1,1])ball(s*.437,5.338,.26,.178,.228,.142,oak);
      ball(0,4.988,.24,.614,.569,.231,0xd98843);
      for(const s of [-1,1]){ball(s*.184,5.032,.466,.046,.057,.045,black);ball(s*.107,4.871,.469,.161,.129,.078,cream)}
      ball(0,4.94,.547,.084,.064,.04,black);ball(0,4.728,.461,.085,.085,.044,red);
      pot(0,6.19,-.55,.025,.769,black);b(0,6.55,-.55,.74,.154,.131,cream);
      for(const x of [-.36,.36])for(const y of [6.48,6.62])ball(x,y,-.55,.116,.099,.081,cream);
      b(-3.19,4.97,-4.9,1.41,.55,1.21,0xaba296,.07);
      for(let i=0;i<5;i++)b(-3.19,4.81+i*.074,-4.29,1.16,.034,.018,black);
      b(4.99,4.39,.13,1,.068,.07,black);b(5.22,3.96,.13,.051,.85,.051,black);
      pot(5.22,3.69,.14,.455,.135,edge).rotation.x=Math.PI/2;paw(5.22,3.69,.23,.88,cream);
      b(0,.024,1.28,2,.039,.83,cream);
      const rug=new J();rug.rotation.x=-Math.PI/2;rug.position.set(0,.049,1.28);g.add(rug);vetKit(rug).paw(0,0,0,.82,oak);
      if(outside&&ze("vend_red")){
        const vm=je("vend_red",1.95);vm.position.set(-3.99,0,1.01);g.add(vm);
        ccsPetVend={g,model:vm,x:-3.99,z:1.01};
      }else if(!outside){
      b(-3.99,1.16,1.01,1.31,2.32,.89,red,.085);
      b(-4.1,1.36,1.47,.87,1.43,.053,black);
      for(let i=0;i<12;i++)pot(-4.4+i%3*.298,.836+Math.floor(i/3)*.345,1.529,.093,.239,paint[i%5]);
      b(-3.527,1.34,1.47,.19,.59,.05,cream);b(-3.527,1.48,1.51,.139,.123,.05,black);
      b(-4.07,.354,1.46,.78,.167,.06,black);
      for(let i=0;i<2;i++)bowl(-4.36+i*.56,0,1.84,paint[i]);
      }
      b(-1.94,.61,1.36,1.12,1.21,.115,oak);b(-1.94,.586,.996,.92,1.2,.09,edge).rotation.x=.54;
      label("ลูกเชาเชา",1,.49,-1.94,.882,1.425,black,cream);label("ยินดีต้อนรับ",1,.47,-1.94,.401,1.425,black,cream);
      b(3.43,.059,1.22,2.44,.11,1.68,0xa8bd64);
      for(const x of [2.21,4.65])b(x,.644,1.22,.071,.071,1.69,oak);
      b(3.43,.644,2.04,2.48,.071,.07,oak);
      for(let i=0;i<=12;i++)b(2.21+i*.203,.345,2.04,.045,.62,.044,oak);
      for(const x of [2.21,4.65])for(let j=0;j<8;j++)b(x,.35,.43+j*.2,.042,.63,.042,oak);
      lights(-3.91,4.58,.31,4);lights(1.93,4.58,.31,4);
      pup(2.95,.116,1.19,"orange",.48,-.42);
      for(let j=0;j<2;j++){
        b(-5.08,.234,-4.86+j*.97,.654,.46,.887,oak);
        for(let i=0;i<3;i++){
          b(-5.08,.68,-5.14+j*.97+i*.28,.39,.437,.24,paint[i],.045);
          b(-5.41,.065+i*.156,-4.86+j*.97,.05,.045,.887,edge);
        }
      }
      bowl(3.92,.115,1.26,red);
      return;
    }
    lights(-7,4.21,-5.66,28);lights(-7.18,4.21,-5.56,21,true);lights(7.17,4.21,-5.56,21,true);
    label("อาหารสุนัข",3,.48,-4.94,3.29,-5.56);
    label("ของเล่นและอุปกรณ์",4,.48,2.56,3.29,-5.56);
    for(const s of [-1,1]){
      const rack=new J();rack.position.set(s*7.36,0,-.15);rack.rotation.y=-s*Math.PI/2;g.add(rack);
      const k=vetKit(rack);
      k.b(0,1.49,0,6.42,2.96,.15,edge);
      for(let j=0;j<4;j++)k.b(0,.26+j*.84,.33,6.45,.082,.68,oak);
      if(s<0)for(let j=0;j<3;j++)for(let i=0;i<10;i++){
        const x=-2.84+i*.628,y=.31+.84*j,c=paint[(i+2*j)%5];
        if(s<0){
          if(j===1){k.pot(x,y+.266,.33,.214,.52,cream);k.pot(x,y+.53,.33,.228,.069,c);k.pot(x,y+.26,.33,.217,.214,c)}
          else{k.b(x,y+.323,.358,.482,.635,.39,c,.053);k.b(x,y+.61,.358,.5,.065,.428,cream);k.paw(x,y+.31,.56,.43,cream)}
        }
      }
    }
    for(const x of [-4.56,-2.73]){
      b(x,1.54,-5.53,1.78,2.99,.85,oak);
      for(const y of [.99,2.21]){
        b(x,y,-5.081,1.64,1.116,.058,cream);
        b(x,y-.414,-4.88,1.58,.147,.535,0xe4b891,.053);
        ball(x,y-.27,-4.868,.53,.147,.272,y>1?0xe99787:0x96c6b0);
        if(x!==-2.73||y>1)pup(x,y-.137,-4.884,x===-2.73?"cream":y>1?"orange":"black",.32,.15);
        pot(x+.631,y-.02,-4.817,.081,.392,0x95cfdb);
        pot(x+.631,y-.241,-4.817,.068,.068,black);
        ball(x,y+.46,-4.876,.08,.039,.085,light);
      }
    }
    for(let j=0;j<3;j++){
      const x=-5.02;
      const leash=ring(x,.429,3.65+j*.41,.128,paint[j]);leash.rotation.y=Math.PI/2;
      b(x,.59,3.65+j*.41,.061,.255,.057,paint[j]);
    }
    plant(6.46,0,-4.47,1.48);
    for(let i=0;i<8;i++){
      const f=new J();g.add(f);f.position.set(2.6-i*.826,.023,4.11+.23*(i%2));f.rotation.set(-Math.PI/2,0,1.57);vetKit(f).paw(0,0,0,.388,oak);
    }
    for(let j=0;j<2;j++){
      const x=5.46+j*.91;b(x,.235,4.61,.805,.46,.64,paint[j*2],.048);b(x,.466,4.61,.697,.02,.534,edge);
      ring(x,.52,4.61,.308,black);
      for(let i=0;i<8;i++)b(x-.33+i*.094,.26,4.94,.037,.296,.025,edge);
    }
  }
