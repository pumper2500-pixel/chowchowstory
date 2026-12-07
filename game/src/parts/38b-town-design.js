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
    const map=ei(text,bg,fg,512,Math.max(96,Math.round(512*h/w)));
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
    const w=def.w,d=def.d;
    const metal=Ae(0x425360,.39,{metalness:.4}), cream=Ae(0xf3e4cc,.52), timber=Ae(0xa07353,.71);
    const add=(w,h,d,r,mat,x,y,z)=>ccsRoundedMesh(g,w,h,d,r,mat,x,y,z);
    const sign=(text,w,h,x,y,z,bg,fg,glow=.18)=>{
      const m=ccsDesignSign(g,text,w,h,x,y,z,bg,fg,0,glow);
      nightM.push({m,day:glow,night:Math.max(.66,glow)});
    };
    if(def.id==="clinic"){
      const sage=Ae(0x508981,.46), blue=Ae(0x26494b,.55), light=Ae(0xe1f8ef,.32,{emissive:0x9dfde4,emissiveIntensity:.65});
      add(w-.12,.29,1.35,.12,sage,0,3.12,.39);
      add(w-.31,.054,.11,.022,light,0,3.09,1.052);
      add(w-.16,.91,.31,.14,cream,0,3.862,.10);
      sign(def.name,w*.63,.50,-.22,3.93,.262,0xf3e4cc,0x235354);
      const red=Ae(0xdc675d,.41),medal=new R(new re(.325,.325,.08,30),sage);
      medal.rotation.x=Math.PI/2;medal.position.set(w/2-.59,3.9,.294);g.add(medal);
      add(.13,.42,.061,.029,red,w/2-.59,3.9,.348);
      add(.42,.13,.061,.029,red,w/2-.59,3.9,.348);
      for(const x of [-w/2+.28,w/2-.28])add(.18,2.86,.15,.055,blue,x,1.51,.116);
      add(w-.45,.20,d-.14,.09,sage,0,4.73,-d/2);
    }else if(def.id==="groom"){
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
      const ink=Ae(0x325966,.53), shingle=Ae(0x254557,.72);
      for(const side of [-1,1]){
        const roof=new R(new Dc(w*.57,.21,d+.19,2,.085),shingle);
        roof.position.set(side*w*.252,5.06,-d/2);roof.rotation.z=-side*.25;g.add(roof);
      }
      const peak=new mn();peak.moveTo(-w*.49,4.47);peak.lineTo(0,5.65);peak.lineTo(w*.49,4.47);peak.closePath();
      const front=new R(new yi(peak,{depth:.16,bevelEnabled:false}),timber);front.position.z=.07;g.add(front);
      const porthole=new R(new re(.27,.27,.09,28),ink);
      porthole.rotation.x=Math.PI/2;porthole.position.set(0,5.23,.265);g.add(porthole);
      const med=new R(new gt(.20,24),new be({map:r3(def)}));med.position.set(0,5.23,.314);g.add(med);
      add(w*.77,.69,.24,.16,ink,0,3.91,.15);
      sign(def.name,w*.63,.44,0,3.94,.279,0x325966,0xffebcd);
      for(const side of [-1,1]){
        const x=side*(w*.268);
        add(w*.41,.11,1,.05,timber,x,3.15,.41).rotation.x=.22;
        add(.21,3.11,.22,.071,timber,side*(w/2-.3),1.63,.17);
      }
    }else{
      const ink=Ae(0x22263b,.52), coral=Ae(0xb12f4a,.54), gold=Ae(0xf9c05e,.45);
      const lit=(color)=>Ae(color,.30,{emissive:color,emissiveIntensity:.84});
      const pink=lit(0xf76e9f), cyan=lit(0x66ddfe), amber=lit(0xffb94c);
      add(w+.05,1.11,.76,.29,ink,0,3.84,.28);
      add(w+.14,.30,1.18,.14,coral,0,3.18,.51);
      add(w+.02,.08,.16,.038,pink,0,3.22,1.084);
      add(w-.12,.043,.12,.019,cyan,0,3.09,1.059);
      add(w-.51,.075,.13,.035,amber,0,4.355,.686);
      sign("ถูกจัง! มาร์ท",w*.71,.66,0,3.91,.674,0x22263b,0xffbe51,.40);
      sign("ของสด • ของกิน • ของใช้",w*.61,.20,0,3.504,.674,0x22263b,0xffefce,.37);
      add(w*.57,1.93,.54,.24,ink,-.27,4.60,-.51);
      ccsArchShell(g,w*.64,.78,.13,.42,coral,4.97,-.79).position.x=-.27;
      const disk=new R(new re(.448,.448,.095,32),gold);disk.rotation.x=Math.PI/2;disk.position.set(-.26,5.13,-.175);g.add(disk);
      const brand=new R(new gt(.39,30),new be({map:r3(def)}));brand.position.set(-.26,5.13,-.119);g.add(brand);
      for(const side of [-1,1]){
        const x=side*(w/2-.25);
        add(.29,3.12,.28,.11,coral,x,1.62,.22);
        add(.062,2.72,.096,.031,side<0?cyan:pink,x,1.67,.389);
        for(let i=0;i<3;i++){
          if(side>0)continue;
          const x0=side*(1.43+i*.88);
          const rack=new J();rack.position.set(x0,0,.72+(i%2)*.18);rack.rotation.y=side*(.12+i*.031);
          g.add(rack);
          ccsMarketDisplay(rack,side>0?["ไอเทมแนะนำ","ของแห้ง","เครื่องดื่ม"][i]:["ผลไม้สด","เบเกอรี่","ขนมกรุบ"][i],i+(side>0?3:0),true);
        }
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
        const prop=ze(model)?je(model,outside?.175:.215):null;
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
    const ink=Ae(0x22263b,.55), gold=Ae(0xffbd62,.39);
    const signs=[
      [-6.9,4.98,"แคชเชียร์",0xe35273],[-5.1,-6.3,"ขนมและของใช้",0x5bbecd],
      [2.35,-6.3,"ของสดและอาหารพร้อมกิน",0xee8655],[7.375,6.62,"ผลไม้และเบเกอรี่",0xe05278],
    ];
    for(const [x,z,label,color] of signs){
      ccsRoundedMesh(g,2.7,.48,.22,.12,ink,x,3.15,z);
      const face = z > 6 ? -1 : 1;
      ccsDesignSign(g,label,2.42,.33,x,3.155,z+face*.114,0x22263b,color,face<0?Math.PI:0,.75);
      for(const side of [-1,1]){
        const rail=new R(new re(.016,.016,1.26,7),gold);
        rail.position.set(x+side,3.97,z);g.add(rail);
      }
    }
    for(const [x,z,color] of [[-3.1,2.75,0xf55c85],[4.1,2.75,0x64cbed],[4.1,-2.8,0xffaa58]]){
      const cord=Ae(0x373343,.64);
      ccsDesignTube(g,[[x-1.45,4.29,z],[x-.68,4.02,z],[x,3.95,z],[x+.68,4.02,z],[x+1.45,4.29,z]],.012,cord);
      const glow=Ae(color,.42,{emissive:color,emissiveIntensity:.8});
      for(let i=-3;i<=3;i++){
        const m=new R(new we(.049,8,6),glow);m.position.set(x+i*.41,3.92+i*i*.030,z);g.add(m);
      }
    }
  }
  function ccsTownInterior(a){
    if(a.id==="grocery"){
      if(a.W>15)ccsMarketInterior(a);
      return;
    }
    const g=a.group,W=a.W/2,D=a.D/2;
    const clinic=a.id==="clinic",groom=a.id==="groom";
    const theme=clinic?[0x466c68,0xd9e6df,0x88b8a9]:groom?[0x874664,0xf8ddd2,0xc691ab]:[0x376779,0xf0ddbd,0xa2825e];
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
      banner("ห้องตรวจ", -4.45,3.72,-D+.13,2.0);
      banner("เวชภัณฑ์",2.5,3.74,-D+.13,2.5);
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
      const tileMat=Ae(0xe8ced0,.44);
      const splash=add(2.7,1.91,.085,.041,tileMat,-W+.14,2.19,3.42);splash.rotation.y=Math.PI/2;
      for(let i=0;i<6;i++)for(let k=0;k<2;k++){
        const grout=add(.012,1.84,.018,.005,k?shell:middle,-W+.189,2.18,2.34+i*.43+k*.025);grout.rotation.y=Math.PI/2;
      }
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
      banner("ของเล่นและขนม",3.5,3.79,-D+.13,3.3);
      banner("พบเพื่อนใหม่",0,3.11,.55,2.45);
      ccsArchShell(g,4.7,1.64,.12,.14,frame,1.72,.10);
      for(const side of [-1,1])ccsDesignTube(g,[[side*1.98,2.43,.17],[side*1.98,3.42,.17],[side*1.98,4.6,.17]],.032,brass);
      const arch=new J();arch.rotation.y=Math.PI;arch.position.z=.11;g.add(arch);
      ccsDesignSign(arch,"พบเพื่อนใหม่",2.45,.32,0,3.11,0,dark,0xfff3db);
      const mat=new R(new gt(1.37,36),Ae(0xab805e,.9));mat.rotation.x=-Math.PI/2;mat.scale.set(1.61,.5,1);mat.position.set(0,.019,3.32);g.add(mat);
    }
  }
  function ccsPenFurniture(group,x,z,index){
    const wood=Ae(0xaa7752,.66), metal=Ae(0x40626b,.53);
    const cloth=Ae([0xddaa87,0x9abfb2,0xe6c46f][index],.85);
    ccsRoundedMesh(group,1.1,.09,.49,.042,wood,x-.65,.049,z-.935);
    ccsRoundedMesh(group,1.05,.07,.45,.032,cloth,x-.65,.122,z-.935);
    const bed=new R(new vt(.34,.062,10,25),cloth);
    bed.rotation.x=-Math.PI/2;bed.scale.set(1.21,.565,1);bed.position.set(x-.65,.155,z-.935);group.add(bed);
    const bowl=new R(new ks([[0,.014],[.115,.014],[.136,.033],[.157,.106],[.141,.109],[.121,.053],[0,.053]].map(v=>new me(...v)),22),metal);
    bowl.position.set(x+1.11,0,z-.99);group.add(bowl);
    for(const side of [-1,1]){
      const rail=ccsRoundedMesh(group,2.38,.045,.057,.022,wood,x+side*1.56,.45,z);
      rail.rotation.y=Math.PI/2;
    }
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
