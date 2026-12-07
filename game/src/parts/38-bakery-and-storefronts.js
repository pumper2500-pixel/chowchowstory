  const ccsPastryCache = new Map();
  const ccsPastryKeys = [
    [/^(?:st:)?ขนมปัง|^dk:bread$/, "loaf"],
    [/^(?:st:)?เพรทเซล/, "pretzel"],
    [/^(?:st:)?ชีสเค้ก/, "cake"],
    [/^(?:st:)?วาฟเฟิล/, "waffle"],
    [/^(?:st:)?พายไก่/, "pie"],
  ];
  const ccsPastryKind = key => ccsPastryKeys.find(([pattern]) => pattern.test(key))?.[1];
  function ccsBakeSurface(type) {
    const pale = type === "crumb" || type === "cream";
    const cv = document.createElement("canvas");
    cv.width = cv.height = 128;
    const ctx = cv.getContext("2d"), base = ctx.createLinearGradient(0,0,33,128);
    const colors = {
      crust: ["#e0a254","#a96025","#824219"], crumb:["#f8e3b9","#ead0a0","#e8c48b"],
      dough:["#dd9447","#a7551d","#79391d"], cream:["#fff1d4","#f0dbb5","#ecd7b1"],
    }[type];
    colors.forEach((c,i)=>base.addColorStop(i*.5,c));
    ctx.fillStyle=base;ctx.fillRect(0,0,128,128);
    let seed=34915;
    const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
    for(let i=0;i<(type==="cream"?250:1500);i++){
      const x=rand()*128,y=rand()*128,r=(rand()**4)*1.7+.23;
      ctx.fillStyle=i%3===0?(pale?"#fff8de53":"#ffce8055"):(pale?"#98602b38":"#48250f43");
      ctx.beginPath();ctx.ellipse(x,y,r,r*.62,rand()*3.14,0,Math.PI*2);ctx.fill();
    }
    const tex=new ut(cv);tex.colorSpace=Ye;tex.anisotropy=4;
    return tex;
  }
  const ccsBakeMats = new Map();
  function ccsPastryMat(type) {
    if(!ccsBakeMats.has(type)){
      const map=ccsBakeSurface(type);
      ccsBakeMats.set(type,new X({map,bumpMap:map,bumpScale:type==="crumb"?.011:.008,roughness:type==="dough"?.43:.68}));
    }
    return ccsBakeMats.get(type);
  }
  function ccsPastryModel(kind) {
    if(ccsPastryCache.has(kind))return ccsPastryCache.get(kind).clone(true);
    const g=new J(), crust=ccsPastryMat("crust"), crumb=ccsPastryMat("crumb"), dough=ccsPastryMat("dough"), cream=ccsPastryMat("cream");
    const add=(geo,mat,x=0,y=0,z=0)=>{
      const m=new R(geo,mat);
      m.position.set(x,y,z);m.castShadow=true;
      g.add(m);return m;
    };
    const extrude=(shape,depth,mat,bevel=.026)=>add(new yi(shape,{depth,bevelEnabled:true,bevelThickness:bevel,bevelSize:bevel,bevelSegments:3,curveSegments:16}),mat);
    const ball=(mat,x,y,z,sx,sy,sz)=>add(new we(1,12,8),mat,x,y,z).scale.set(sx,sy,sz);
    if(kind==="loaf"){
      const shape=new mn();
      shape.moveTo(-.25,.043);shape.lineTo(.25,.043);
      shape.quadraticCurveTo(.28,.043,.28,.087);
      shape.lineTo(.28,.309);shape.bezierCurveTo(.40,.42,.24,.55,0,.557);
      shape.bezierCurveTo(-.24,.55,-.40,.42,-.28,.309);
      shape.lineTo(-.28,.087);shape.quadraticCurveTo(-.28,.043,-.25,.043);
      const loaf=extrude(shape,.72,crust,.039);loaf.position.z=-.37;
      const slice=extrude(shape,.084,[crumb,crust],.018);
      slice.position.set(.078,0,.41);slice.rotation.y=-.13;
      const pore=new X({color:0xb58955,roughness:1});
      for(let i=0;i<15;i++){
        const x=.08+Math.sin(i*12.7)*.185,y=.14+(i%6)*.059;
        ball(pore,x,y,.502+.12*(x-.078),.014+(i%3)*.003,.009,.0025);
      }
    }else if(kind==="pretzel"){
      const trace=new Xi([[-.168,.186,-.239],[.156,.158,.127],[.279,.114,.258],[.412,.086,.113],[.398,.084,-.205],[.256,.093,-.357],[0,.101,-.383],[-.256,.092,-.357],[-.398,.084,-.205],[-.412,.086,.113],[-.279,.104,.258],[-.156,.156,.127],[.168,.218,-.239]].map(v=>new H(...v)));
      const tube=new Yi(trace,52,.063,10,false), a=tube.attributes.position, vertex=new H();
      for(let i=0;i<=52;i++){
        const n=i/52,p=trace.getPointAt(n),radius=.73+.54*Math.sin(Math.PI*n)**.8;
        for(let j=0;j<=10;j++){const k=i*11+j;vertex.fromBufferAttribute(a,k).sub(p).multiplyScalar(radius).add(p);a.setXYZ(k,vertex.x,vertex.y,vertex.z);}
      }
      tube.computeVertexNormals();add(tube,dough);
      const seam=new X({color:0xe8b474,roughness:.73});
      for(let i=0;i<5;i++){const p=trace.getPointAt(.39+i*.038);ball(seam,p.x,p.y+.075,p.z,.025,.005,.01);}
    }else if(kind==="cake"){
      const shape=new mn();
      shape.moveTo(0,-.39);shape.lineTo(.32,.37);shape.quadraticCurveTo(0,.58,-.32,.37);shape.closePath();
      const layer=(y,height,mat,shrink=1)=>{
        const m=extrude(shape,height,mat,.011);m.rotation.x=-Math.PI/2;m.position.y=y;m.scale.set(shrink,shrink,1);
      };
      layer(.025,.075,crumb);layer(.10,.215,cream);layer(.314,.019,crust);layer(.333,.047,cream,.985);
      const berry=new X({color:0xad283b,roughness:.42}),leaf=new X({color:0x496638,roughness:.7});
      ball(berry,.015,.425,-.18,.084,.057,.073);ball(leaf,.006,.479,-.207,.029,.009,.029);
    }else if(kind==="waffle"){
      const shape=new mn();
      shape.moveTo(-.42,-.33);shape.quadraticCurveTo(-.42,-.42,-.33,-.42);shape.lineTo(.33,-.42);
      shape.quadraticCurveTo(.42,-.42,.42,-.33);shape.lineTo(.42,.33);shape.quadraticCurveTo(.42,.42,.33,.42);
      shape.lineTo(-.33,.42);shape.quadraticCurveTo(-.42,.42,-.42,.33);shape.closePath();
      for(let x of [-.284,-.095,.095,.284])for(let z of [-.284,-.095,.095,.284]){
        const hole=new So();hole.absarc(x,z,.059,0,Math.PI*2,true);shape.holes.push(hole);
      }
      const base=add(new ee(.812,.044,.812),crust,0,.044,0);
      base.scale.set(.98,1,.98);
      const waffle=extrude(shape,.064,dough,.021);waffle.position.y=.077;waffle.rotation.x=-Math.PI/2;
      const butter=new X({color:0xf5d991,roughness:.53});
      const pat=add(new ee(.145,.037,.131),butter,.025,.169,.03);pat.rotation.y=.26;
    }else{
      add(new ks([new me(0,.027),new me(.293,.027),new me(.384,.063),new me(.403,.222),new me(.384,.254),new me(0,.258)],38),crust);
      const edge=add(new vt(.365,.048,9,46),dough,0,.236,0);edge.rotation.x=-Math.PI/2;
      for(let i=0;i<24;i++){const a=i/24*Math.PI*2;ball(crumb,Math.cos(a)*.371,.246,Math.sin(a)*.371,.036,.027,.036);}
      for(const theta of [-.71,.71]){
        for(let i=-2;i<=2;i++){
          const p=i*.112,span=Math.sqrt(.328**2-p**2)*2;
          const braid=add(new ee(span,.023,.046),dough,Math.sin(theta)*p,theta<0?.272:.286,Math.cos(theta)*p);
          braid.rotation.y=theta;
        }
      }
    }
    ccsPastryCache.set(kind,g);return g.clone(true);
  }
  function ccsPastryFit(kind, width) {
    const model=ccsPastryModel(kind), box=new mt().setFromObject(model), size=box.getSize(new H());
    model.scale.setScalar(width/Math.max(size.x,size.y,size.z));
    model.position.y=-box.min.y*model.scale.y;
    const group=new J();group.add(model);return group;
  }
  function ccsBakeryStall(){
    const g=new J();
    const walnut=new X({map:Cn(0xb98256,"#815136"),roughness:.76});
    const cream=new X({color:0xf1dfc6,roughness:.74});
    const tile=new X({map:Cn(0x456c61,"#63877a"),roughness:.7});
    const brass=new X({color:0xc69b5a,metalness:.34,roughness:.47});
    const linen=new X({color:0xf4e8da,roughness:.96});
    const green=new X({color:0x42594b,roughness:.87});
    const glass=new X({color:0xd4edf2,transparent:true,opacity:.11,roughness:.12,depthWrite:false,side:Ke});
    const bar=(w,h,d,mat,x,y,z)=>{const m=tt(w,h,d,mat,x,y,z);g.add(m);return m;};
    bar(2.96,.17,1.15,walnut,0,.086,0);
    bar(2.78,.81,1.07,tile,0,.53,0);
    bar(3.05,.10,1.23,cream,0,.99,0);
    for(let i=0;i<12;i++)bar(.031,.72,.036,walnut,-1.23+i*.224,.52,.558);
    const plaque=bar(1.15,.33,.045,walnut,0,.54,.602);
    plaque.add(new R(new Te(1.03,.25),new be({map:ei("อบใหม่ทุกเช้า",0x422a20,0xf3d5a4,512,124)}))).children.at(-1).position.z=.029;
    for(const x of [-1.30,1.30]) for(const z of [-.35,.47]){
      bar(.048,.86,.046,brass,x,1.47,z);
      bar(.086,2.36,.085,walnut,x,2.04,z-.06);
    }
    for(const y of [1.095,1.46,1.88])bar(2.67,.045,.87,walnut,0,y,.061);
    const front=new R(new Te(2.55,.78),glass);front.position.set(0,1.49,.491);front.renderOrder=5;g.add(front);
    for(const x of [-1.303,1.303]){const side=new R(new Te(.82,.78),glass);side.position.set(x,1.49,.06);side.rotation.y=Math.PI/2;side.renderOrder=5;g.add(side);}
    for(const y of [1.135,1.50]){
      for(let i=0;i<5;i++){
        const kind=["loaf","pretzel","cake","waffle","pie"][i];
        const tray=bar(.47,.030,.52,cream,-1+i*.5,y-.012,.081);
        tray.castShadow=false;
        for(let j=0;j<2;j++){
          const pastry=ccsPastryFit(kind,j===0?.33:.265);
          pastry.position.set(-1+i*.50+(j?.055:-.03),y,.182-j*.29);
          pastry.rotation.y=(i%2?.23:-.18)+j*.45;
          g.add(pastry);
        }
      }
    }
    for(const x of [-.9,0,.93]){
      const bread=ccsPastryFit(x===0?"loaf":"pretzel",.48);bread.position.set(x,1.91,0);bread.rotation.y=x*.4;g.add(bread);
    }
    for(let i=0;i<10;i++){
      const roof=bar(.324,.045,1.55,i%2?green:linen,-1.455+i*.323,3.18,.007);
      roof.rotation.x=.19;
      bar(.323,.15,.045,i%2?green:linen,-1.455+i*.323,2.968,.764);
    }
    bar(2.57,.56,.078,walnut,0,2.65,.54);
    const name=new R(new Te(2.42,.44),new be({map:ei("ลุงปั้ม Bakery",0x402a23,0xf8dfb6,768,144)}));
    name.position.set(0,2.65,.588);g.add(name);
    for(const x of [-.96,.96]){
      bar(.095,.23,.093,brass,x,2.25,.30);
      bar(.13,.11,.13,new be({color:0xffd39e}),x,2.10,.30);
    }
    const light=new En(0xffbb72,1.12,4.2,2);light.position.set(0,2.35,.25);g.add(light);
    return g;
  }
  function ccsTownFacade(def,scene){
    const theme={
      clinic:{wall:0xece9df,accent:0x45736e,roof:0x31474b,base:0x9caeaa,name:"คลินิกหมอหมา",tag:"ตรวจสุขภาพ · ดูแลสัตว์เลี้ยง",goods:[0xd1e2db,0x96b5ae,0xf1e6da]},
      groom:{wall:0xf5dddc,accent:0x8c455f,roof:0x563747,base:0xbb8592,name:"อาบน้ำตัดขน",tag:"อาบน้ำ · ตัดขน · แต่งตัว",goods:[0xf1d4d5,0x9d686c,0xd9aa95]},
      grocery:{wall:0xe9e3d5,accent:0x9f3238,roof:0x252f38,base:0x75808a,name:"ถูกจัง! มาร์ท",tag:"ของกิน · ของใช้ · ของสด",goods:[0xe69b4a,0xc15254,0x5c8b63]},
      petshop:{wall:0xf0e5d1,accent:0x386286,roof:0x263e55,base:0xb48e6a,name:"ร้านสัตว์เลี้ยง",tag:"ของเล่น · อาหาร · เพื่อนใหม่",goods:[0xc48f56,0x506d94,0xc39f6c]},
    }[def.id];
    if(!theme)return qy(def,scene);
    const g=new J();g.position.set(def.x,0,def.z);
    const h=4.54,w=def.w,d=def.d;
    const paint=(color,roughness=.83)=>new X({color,roughness});
    const wall=paint(theme.wall),accent=paint(theme.accent),roof=paint(theme.roof),plinth=paint(theme.base);
    const timber=new X({map:Cn(0xb38058,"#81553c"),roughness:.74});
    const lampM=new X({color:0xffdeac,emissive:0xffbc72,emissiveIntensity:.12});
    const glassM=new X({color:0xb9d2d1,emissive:0xffe1aa,emissiveIntensity:.12,roughness:.32});
    const glassF=new X({color:0xafc9cb,emissive:0xffd998,emissiveIntensity:0,transparent:true,opacity:.17,depthWrite:false,roughness:.15,side:Ke});
    const nightM=[], goods=theme.goods.map(c=>paint(c));
    const box=(a,b,c,mat,x,y,z)=>{const m=tt(a,b,c,mat,x,y,z);g.add(m);return m;};
    const sign=(text,width,height,y)=>{
      const map=ei(text,theme.accent,0xfff3db,768,126);
      const material=new X({map,emissiveMap:map,emissive:0xffd9a1,emissiveIntensity:.12,roughness:.72});
      nightM.push({m:material,day:.12,night:.77});
      const m=new R(new Te(width,height),material);m.position.set(0,y,.134);g.add(m);
    };
    box(w-.02,h,d-.78,wall,0,h/2,-(d+.78)/2);
    box(w+.12,.23,d-.16,plinth,0,.115,-d/2);
    box(w+.32,.22,d+.25,roof,0,h+.08,-d/2);
    box(w+.37,.08,d+.33,accent,0,h-.12,-d/2);
    box(w-.1,1.28,.77,wall,0,h-.64,-.387);
    const doorW=def.id==="grocery"?1.82:1.38,doorH=2.98,bay=(w-doorW)/2-.30,bayY=1.89,bayH=2.27;
    const backdrop=new X({map:$y(def),roughness:.83});
    for(const side of [-1,1]){
      const x=side*(doorW/2+bay/2+.085);
      box(.28,h,.80,wall,side*(w/2-.14),h/2,-.39);
      box(bay,.76,.17,def.id==="petshop"?timber:plinth,x,.42,-.01);
      box(bay+.12,.10,.25,accent,x,.815,.065);
      box(bay+.1,.12,.20,roof,x,bayY+bayH/2+.043,.016);
      for(const edge of [-1,0,1])box(.067,bayH+.13,.11,roof,x+edge*bay/2,bayY,.028);
      box(bay,bayH,.027,backdrop,x,bayY,-.67);
      const n=Math.min(6,Math.ceil(bay/.46));
      for(let row=0;row<2;row++){
        const y=.99+row*.82;
        box(bay-.22,.06,.52,def.id==="grocery"?plinth:timber,x,y,-.39);
        for(let k=0;k<n;k++){
          const dx=(k-(n-1)/2)*(bay-.40)/n, height=.20+(k%3)*.056;
          const stock=box(.17+(k%2)*.06,height,.215,goods[(k+row)%3],x+dx,y+.035+height/2,-.32);
          stock.rotation.y=(k%3-1)*.15;
          if(def.id==="groom"||def.id==="clinic")box(.084,.045,.083,roof,x+dx,y+.045+height,-.32);
        }
      }
      const pane=new R(new Te(bay-.04,bayH),glassF);
      pane.position.set(x,bayY,.065);pane.renderOrder=3;g.add(pane);
      box(.13,.265,.134,lampM,x,3.29,.19);
    }
    box(doorW,.15,.23,roof,0,3.07,.038);
    for(const edge of [-1,0,1])box(.09,doorH,.14,roof,edge*doorW/2,doorH/2,.048);
    box(doorW-.19,doorH-.14,.028,glassM,0,doorH/2,-.35);
    for(const side of [-1,1]){
      box(.052,.43,.103,accent,side*.20,1.29,.14);
      box(doorW/2-.12,.23,.06,roof,side*doorW/4,.116,.063);
    }
    box(doorW+.45,.046,.87,plinth,0,.025,.39);
    if(def.id==="groom"){
      for(let i=0;i<13;i++){
        const x=(i+.5)*w/13-w/2,mat=i%2?accent:wall;
        box(w/13+.01,.084,1.16,mat,x,3.24,.56).rotation.x=.35;
        box(w/13+.01,.135,.074,mat,x,2.99,1.075);
      }
    }else{
      box(w+.17,.155,1.14,def.id==="petshop"?timber:roof,0,3.27,.49);
      box(w,.03,.054,lampM,0,3.186,.88);
    }
    box(w-.34,.87,.125,accent,0,3.86,.06);
    sign(theme.name,w*.75,.48,3.98);sign(theme.tag,w*.59,.20,3.63);
    if(def.id==="clinic"){
      const cross=paint(0xf3dbca);
      box(.16,.54,.055,cross,w/2-.48,3.89,.142);
      box(.54,.16,.055,cross,w/2-.48,3.89,.142);
    }else if(def.id==="petshop"){
      for(const side of [-1,1])for(let k=0;k<7;k++)box(.057,2.9,.04,timber,side*(w/2-.16-k*.055),1.62,.095);
    }
    def.fz=def.z;def.top=h;g.userData.prop="shop";scene.add(g);
    return {group:g,door:new H(def.x,0,def.z+.9),glassM,lampM,nightM,glassF,vitrine:[],
      solid:{x:def.x,z:def.z-d/2,hw:w/2+.3,hd:d/2+.35}};
  }
  function ccsTrainingSurface(){
    const cv=document.createElement("canvas");cv.width=cv.height=512;
    const ctx=cv.getContext("2d");
    for(let lane=0;lane<10;lane++){ctx.fillStyle=lane%2?"#63884e":"#6d9254";ctx.fillRect(lane*51.2,0,52,512);}
    let seed=7312;
    const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
    for(let i=0;i<12600;i++){
      ctx.fillStyle=i%2?"#19271c2e":"#d6d4ab34";
      ctx.fillRect(rand()*512,rand()*512,.6+rand()*1.8,1+rand()*2.6);
    }
    ctx.strokeStyle="#dedac9";ctx.lineWidth=7;ctx.strokeRect(9,9,494,494);
    ctx.strokeStyle="#c4ceae54";ctx.setLineDash([9,8]);ctx.lineWidth=1.4;
    for(let i=1;i<3;i++){ctx.beginPath();ctx.moveTo(15,i*512/3);ctx.lineTo(497,i*512/3);ctx.stroke();}
    const tex=new ut(cv);tex.colorSpace=Ye;tex.anisotropy=6;return tex;
  }
  function ccsAgilityTunnelFabric(){
    const cv=document.createElement("canvas");cv.width=512;cv.height=256;
    const c=cv.getContext("2d"),shades=["#25485c","#396e79","#367078","#52918d","#40666d","#2e505f"];
    for(let i=0;i<6;i++){c.fillStyle=shades[i];c.fillRect(i*512/6,0,512/6+1,256);}
    for(let i=0;i<15;i++){
      const y=i*256/15,gradient=c.createLinearGradient(0,y,0,y+10);
      gradient.addColorStop(0,"#102b3799");gradient.addColorStop(.45,"#acd1cb88");gradient.addColorStop(1,"#31465400");
      c.fillStyle=gradient;c.fillRect(0,y,512,10);
    }
    const t=new ut(cv);t.colorSpace=Ye;t.wrapS=gn;t.anisotropy=4;return t;
  }
  function ccsAgilityTread(length,width,material,plank){
    const row=new di(new ee(.033,.023,width-.09),material,Math.max(2,Math.floor(length/.28)));
    const xform=new Oe();
    for(let i=0;i<row.count;i++){
      const x=length*((i+.5)/row.count-.5);
      xform.makeTranslation(x,plank.geometry.parameters.height*.5+.009,0);row.setMatrixAt(i,xform);
    }
    plank.add(row);row.receiveShadow=true;row.userData.noMerge=true;
  }
