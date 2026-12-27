  const ccsMarketRecipes = {
    kibble:"kibble", can:"pate", beef:"steak", chicken:"drum", salmon:"steamedSalmon",
    snack:"biscuit", water:"water", fruit:"fruit", chew:"chew",
    "dk:bento":"bento", "dk:ramen":"ramen", "dk:nuggets":"nuggets", "dk:chips":"chips",
    "dk:bread":"loaf", "dk:soda":"soda", "dk:milk":"milk", "dk:cereal":"cereal",
    "dk:banana":"banana", "dk:apple":"apple", "dk:sushi":"sushi", "dk:beefpk":"braised",
    "dk:icecream":"icecream", "dk:sandw":"sandwich", "dk:melonpan":"melonpan",
    "dk:cookie":"cookie", "dk:sashimi":"sashimi", "dk:seafood":"seafood", "dk:drum":"drum",
    "dk:kitkat":"wafer", "dk:ribeye":"ribeye", "dk:panbeef":"steak", "dk:shabu":"shabu",
    "dk:chkpk":"boiledBird", "dk:porkpk":"pork", "dk:salmonpk":"salmon",
    "dk:wholechk":"boiledBird", "dk:roastchk":"roastBird", "dk:sausage":"sausage", "dk:cola":"cola",
  };
  // v380: คีย์ที่แยกออกมาใน v379 (สเต็กบนเขียงของตลาดกลางคืน · น้ำส้มอัดลมของตู้กดน้ำ) ใช้สูตรเดียวกับตัวหลัก
  const CCS_FOOD_ALIAS380 = { "dk:ribeyebd": "dk:ribeye", "dk:orsoda": "dk:soda" };
  const ccsHasMarketFood = key => Object.prototype.hasOwnProperty.call(ccsMarketRecipes,key);
  const ccsMarketFoodCache = new Map();
  function ccsMarketFood(key,cooked=false) {
    key = CCS_FOOD_ALIAS380[key] ?? key;
    // v380: ชื่อที่ไม่มีสูตร (เมนูใหม่ที่ลืมเพิ่ม) ใช้ขนมชิ้นเล็กแทน — เดิมพังทุกเฟรมจนเกมค้างถาวร
    const kind = ccsMarketRecipes[key] ?? (console.warn("[food] ไม่มีสูตรของ", key), "biscuit"),cacheKey=cooked?"cooked:"+kind:kind;
    if(key==="dk:sashimi"&&ccsBoardwalkModels.has("sashimi-plate"))
      return ccsFitBoardwalkArt(ccsBoardwalkModels.get("sashimi-plate"),.64);
    // Where the original menu shows a rendered asset, use that same asset in the scene.
    const original=g4("grocery").find(item=>item.key===key);
    if(!cooked && original && (!ccsMartEmo[key] || key==="dk:milk" || key==="dk:roastchk")){
      const source=original.make();
      if(source && !new mt().setFromObject(source).isEmpty())return source;
    }
    if (kind === "loaf") return ccsPastryModel(kind);
    if (kind === "steamedSalmon") return ccsSteamedSalmon();   // v321: แซลมอนนึ่ง = ชิ้นแซลมอนบนเขียง (เดิมใช้ปลาทูผิดตัว)
    if (kind === "fish") return ccsFishModel("mackerel");
    if (kind === "grill") return ccsGrillBeef(key);   // v322: เมนูเนื้อใหม่ของครัวเตาถ่าน
    if (ccsMarketFoodCache.has(cacheKey)) return ccsMarketFoodCache.get(cacheKey).clone(true);
    const g = new J(), dice = bM(120 + kind.length * 53);
    const put = (geo, mat, x=0, y=0, z=0) => {
      const mesh = new R(geo, mat);mesh.position.set(x,y,z);mesh.castShadow=true;g.add(mesh);return mesh;
    };
    const tint = (color,roughness=.65) => Ae(color,roughness);
    const sphere = new we(1,14,9);
    const oval = (mat,x,y,z,sx,sy,sz) => {
      const m=put(sphere,mat,x,y,z);m.scale.set(sx,sy,sz);return m;
    };
    const round = (w,h,d,r,mat,x,y,z) => put(new Dc(w,h,d,2,r),mat,x,y,z);
    const tube = (points,r,mat) => put(new Yi(new Xi(points.map(p=>new H(...p))),16,r,6,false),mat);
    const ceramic=tint(0x435f68,.34), white=tint(0xffefce,.54), moss=tint(0x6d8937);
    const tray = (w=.66,d=.46,mat=ceramic) => round(w,.07,d,.033,mat,0,.04,0);
    const bowl = (mat=ceramic) => put(new ks([[0,.027],[.17,.027],[.226,.055],[.282,.125],[.323,.234],[.321,.25],[.304,.257],[.291,.248],[.265,.147],[.204,.073],[0,.073]].map(v=>new me(...v)),30),mat);
    const seeds = (count, colors, y, radius, size, zScale=1) => {
      for(let i=0;i<count;i++){
        const a=dice()*Math.PI*2,r=Math.sqrt(dice())*radius;
        oval(colors[i%colors.length],Math.cos(a)*r,y+dice()*.017,Math.sin(a)*r*zScale,size*(.8+dice()*.45),size*.6,size*.85).rotation.y=a;
      }
    };
    const skin = ccsPastryMat("dough"), crumb = ccsPastryMat("crumb");
    const fillet = (mat,x,y,z,sx,sy,sz,angle=0) => {
      const m=put(ccsBodyGeo(sx*2,sy,sz,u=>.09+.9*Math.sin(Math.PI*u)**.58,18,12),mat,x,y,z);m.rotation.y=angle;return m;
    };
    const meat = (kind,x=0,y=.13,z=0) => {
      const isFish=kind==="salmon", isLight=["poached","pork","shredded","boiledBird"].includes(kind);
      const colors=isFish?["#f1a37c","#dd7b52","#d38b72"]:
        isLight?(kind==="pork"?["#e6b899","#b48167","#cf9b81"]:["#f0dbb9","#d2b597","#e5c7a2"]):
        ["#ab6749","#633421","#874c38"];
      const map=ccsTexC(128,80,(ctx,width,height)=>{
        const gradient=ctx.createLinearGradient(0,0,width*.23,height);
        colors.forEach((color,i)=>gradient.addColorStop(i*.5,color));
        ctx.fillStyle=gradient;ctx.fillRect(0,0,width,height);
        for(let i=0;i<210;i++){
          ctx.strokeStyle=i%3===0?"#fff0d852":"#703e2f3e";
          const x=dice()*width,y=dice()*height;
          ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+2+dice()*5,y+(dice()-.5)*4);ctx.stroke();
        }
      });
      const base=new X({map,bumpMap:map,bumpScale:.005,roughness:.56});
      const edge=tint(isFish?0xffcaa4:isLight?0xf6e6ca:0xba7f58,.69);
      const grilled=["ribeye","steak","drum","roastBird","sausage"].includes(kind);
      if(kind==="roastBird"||kind==="boiledBird"){
        oval(base,x,y+.08,z,.205,.138,.162);
        for(const side of [-1,1]){
          oval(grilled?skin:base,x-.09,y+.027,z+side*.15,.128,.065,.069).rotation.y=side*-.34;
          fillet(grilled?skin:base,x+.122,y+.018,z+side*.12,.108,.039,.06,side*.42);
        }
      }else if(["braised","shredded","shabu"].includes(kind)){
        for(let i=0;i<10;i++){
          const angle=i*2.4, r=.053+.092*dice();
          fillet(i%3?base:edge,x+Math.cos(angle)*r,y-.027+dice()*.038,z+Math.sin(angle)*r*.66,kind==="braised"?.067:.104,.016+dice()*.019,kind==="shredded"?.015:.038,angle);
        }
      }else{
        const sx=kind==="sausage"?.23:.218, sy=kind==="shabu"?.026:.058, sz=kind==="sausage"?.045:.108;
        fillet(base,x,y,z,sx,sy,sz,-.1);
        for(let i=0;i<6;i++){
          const dx=(i-2.5)*.048, up=sy*Math.sqrt(1-(dx/sx)**2);
          tube([[x+dx-.02,y+up*.69,z-.054],[x+dx,y+up*.97,z],[x+dx+.02,y+up*.79,z+.044]],grilled?.0038:.0045,grilled?tint(0x47271d):edge);
        }
        if(kind==="drum"){
          oval(white,x+.194,y-.016,z,.091,.027,.029);
          oval(white,x+.253,y-.008,z-.017,.036,.031,.024);
          oval(white,x+.26,y-.016,z+.021,.031,.025,.027);
        }
      }
    };
    const fruit = (kind,x=0,y=.104,z=0,scale=1) => {
      if(kind==="apple"){
        const red=tint(0xb7272b,.37),gold=tint(0xde7045,.38);
        oval(red,x,y,z,.107*scale,.108*scale,.103*scale);
        oval(gold,x-.048*scale,y+.035*scale,z-.023*scale,.055*scale,.062*scale,.059*scale);
        const stem=put(new re(.009*scale,.006*scale,.062*scale,7),tint(0x5c4124),x,y+.107*scale,z);stem.rotation.z=.26;
        oval(moss,x+.032*scale,y+.124*scale,z,.036*scale,.008*scale,.018*scale).rotation.y=.44;
      }else{
        for(let i=0;i<3;i++){
          const shift=(i-1)*.045*scale;
          const points=[[-.21,.125],[-.14,.058],[-.027,.031],[.087,.057],[.185,.141]].map(([dx,dy])=>[x+dx*scale,y+(dy-.105)*scale+i*.02,z+shift+dx*i*.15]);
          tube(points,.034*scale,tint([0xe4af39,0xf4cb53,0xf4d879][i],.57));
          const end=points[4];oval(tint(0x867143),...end,.022*scale,.020*scale,.023*scale);
        }
      }
    };
    if(kind==="water"||kind==="milk"||kind==="soda"||kind==="cola"){
      const water=kind==="water", milk=kind==="milk", label=water?"น้ำดื่ม":milk?"นมสด":kind==="soda"?"ซ่าส้ม":"โคล่า";
      const color=water?0x95d3e7:milk?0xffefdb:kind==="soda"?0xf5a537:0xb73448;
      const body=tint(color,water?.21:.34), cap=tint(water?0x2679a1:0xb9bbc0,.26), h=water?.39:.30;
      const profile=water?[[0,.01],[.086,.01],[.093,.04],[.09,.07],[.091,.24],[.091,.265],[.053,.324],[.045,.343],[.045,h],[0,h]]:[[0,.01],[.083,.01],[.095,.027],[.095,h-.027],[.083,h],[0,h]];
      put(new ks(profile.map(v=>new me(...v)),24),body);
      const map=ei(label,color,water||milk?0x174558:0xfff3d2,256,96);
      put(new re(.096,.096,.106,24,1,true),new X({map,roughness:.48}),0,.157,0).rotation.y=Math.PI;
      if(water)for(const y of [.065,.086,.25,.269]){const ring=put(new vt(.089,.005,5,24),cap,0,y,0);ring.rotation.x=Math.PI/2;}
      put(new re(water?.047:.085,water?.047:.085,.022,24),cap,0,h-.003,0);
      if(!water)oval(tint(0x66676a,.28),.018,h+.009,0,.024,.006,.015);
    }else if(kind==="kibble"||kind==="cereal"){
      bowl();oval(kind==="cereal"?white:tint(0x64432b),0,.155,0,.259,.057,.258);
      if(kind==="cereal"){
        const grain=new vt(.023,.008,6,11),colors=[tint(0xc18746),tint(0xe0b366),tint(0xcf9850)];
        for(let i=0;i<33;i++){
          const a=dice()*6.283,r=Math.sqrt(dice())*.247;
          const m=put(grain,colors[i%3],Math.cos(a)*r,.19+(.255-r)*.15,Math.sin(a)*r);m.rotation.set(1.25+dice()*.45,0,a);
        }
      }else seeds(40,[tint(0x8d592f),tint(0x5d3827),tint(0xb17b49)],.176,.252,.031);
    }else if(kind==="pate"){
      const metal=tint(0xb9c3c5,.26), pate=tint(0x9e583c,.58);
      put(new re(.183,.178,.152,30),metal,0,.087,0);
      const label=ei("อาหารกระป๋อง",0xbf6450,0xffe3bd,256,96);
      put(new re(.185,.185,.105,30,1,true),new X({map:label,roughness:.54}),0,.087,0).rotation.y=Math.PI;
      oval(pate,0,.164,0,.164,.023,.164);
      seeds(19,[tint(0xc48967),tint(0x82442e)],.181,.155,.014);
      const rim=put(new vt(.177,.012,8,28),metal,0,.161,0);rim.rotation.x=Math.PI/2;
      const lid=put(new re(.177,.177,.014,28),metal,0,.219,-.152);
      lid.rotation.x=-.55;
      const pull=put(new vt(.035,.008,6,16),metal,.03,.235,-.175);pull.rotation.x=1;
    }else if(kind==="chew"||kind==="biscuit"){
      const mat=kind==="chew"?tint(0xc5a17c):skin;
      const m=round(.31,.075,.13,.035,mat,0,.053,0);
      for(const side of [-1,1])for(const tip of [-1,1])oval(mat,side*.16,.055,tip*.058,.07,.049,.055);
      if(kind==="biscuit")for(let i=-2;i<=2;i++)oval(crumb,i*.039,.09,0,.012,.004,.011);
      m.rotation.y=.05;
    }else if(kind==="apple"||kind==="banana"){
      fruit(kind);
    }else if(kind==="fruit"){
      tray(.52,.43,white);
      for(let i=0;i<3;i++){
        const m=put(new yt(.108,.185,3),tint(0xd34e57),-.13+i*.105,.137,-.032);m.rotation.set(Math.PI/2,0,i*.48);
        oval(tint(0x769848),-.134+i*.105,.11,.025,.062,.015,.028);
      }
      for(let i=0;i<5;i++)round(.076,.062,.067,.023,i%2?white:tint(0xe7bd5e),-.145+i*.071,.108,.095+(i%2)*.035);
    }else if(kind==="ramen"){
      bowl();oval(tint(0xae6b40,.35),0,.173,0,.279,.035,.279);
      for(let i=0;i<9;i++){
        const a=i*2.4,r=.05+i*.014;
        tube(Array.from({length:7},(_,j)=>[Math.cos(a+j*.43)*r,.199+Math.sin(j*1.6)*.011,Math.sin(a+j*.43)*r]),.009,tint(0xe8bf76));
      }
      oval(white,.12,.202,-.089,.107,.029,.062).rotation.y=.48;
      oval(tint(0xf3aa3e),.134,.227,-.091,.047,.012,.038);
      oval(tint(0x96553c),-.112,.208,.062,.105,.018,.074);
      seeds(14,[moss],.218,.17,.013);
    }else if(kind==="bento"){
      tray(.69,.50);
      round(.30,.08,.36,.028,white,-.146,.096,0);
      for(let i=0;i<10;i++)oval(white,-.239+(i%3)*.087,.138,-.12+Math.floor(i/3)*.078,.055,.022,.048);
      for(let i=0;i<3;i++)fillet(tint(0xcb7954),.135,.11,-.117+i*.066,.125,.031,.037,-.17);
      for(let i=0;i<4;i++)oval(i%2?moss:tint(0xe4af42),.079+i*.044,.108,.12,.039,.027,.041);
    }else if(kind==="sushi"||kind==="sashimi"||kind==="seafood"){
      tray(.63,.41,kind==="sashimi"?tint(0x925c36):ceramic);
      for(let i=0;i<3;i++){
        const x=(i-1)*.159;
        if(kind==="sushi")round(.14,.075,.172,.034,white,x,.105,0);
        if(kind==="seafood"){
          tube([[x-.06,.112,-.06],[x-.06,.165,.017],[x+.01,.153,.062],[x+.047,.118,.012]],.034,tint(0xe88e68));
          oval(tint(0xc25c4e),x+.065,.111,-.007,.031,.013,.042);
        }else{
          round(.142,.057,.175,.028,tint(i===1&&kind==="sashimi"?0xbc5250:0xf29b6c),x,kind==="sushi"?.162:.112,0).rotation.y=.2;
          for(let k=-1;k<=1;k++)tube([[x-.053,kind==="sushi"?.192:.141,k*.036-.014],[x+.052,kind==="sushi"?.192:.141,k*.036+.01]],.004,white);
        }
      }
      if(kind!=="sushi")for(let i=0;i<3;i++)oval(moss,-.18+i*.15,.098,.128,.068,.021,.024);
    }else if(kind==="chips"){
      const caseM=tint(0xb94332,.55), fries=tint(0xe6b463,.64);
      round(.25,.165,.123,.033,caseM,0,.085,0);
      const stamp=put(new gt(.047,18),white,0,.084,.063);stamp.scale.y=.48;
      for(let i=0;i<11;i++){
        const chip=round(.024,.115+dice()*.062,.024,.007,i%3?fries:crumb,(i%5-2)*.038,.19+dice()*.024,(Math.floor(i/5)-.5)*.033);
        chip.rotation.z=(i%5-2)*-.095;
      }
    }else if(kind==="nuggets"||kind==="cookie"||kind==="wafer"){
      const mat=kind==="wafer"?tint(0x819348):skin;
      for(let i=0;i<(kind==="cookie"?2:3);i++){
        const x=(i%3-1)*.13,z=(Math.floor(i/3)-.5)*.12;
        if(kind==="wafer"){
          for(let j=0;j<3;j++)round(.103,.012,.255,.005,j===1?crumb:mat,x,.018+j*.014,z).rotation.y=(i-1)*.08;
          round(.111,.021,.265,.009,mat,x,.056,z).rotation.y=(i-1)*.08;
        }else{
          const m=oval(mat,x,.042+i*.009,z,kind==="cookie"?.115:.091,kind==="nuggets"?.041:.018,kind==="cookie"?.102:.064);
          m.rotation.set(.12+i*.072,.38+i*.9,.10*(i%3-1));
          for(let k=0;k<9;k++)oval(kind==="cookie"?tint(0x553121):crumb,x+Math.sin(k*11)*.061,.069+i*.009,z+Math.cos(k*11)*.049,.011,.007,.01);
        }
      }
    }else if(kind==="icecream"){
      const cup=tint(0xcd8d76,.43);
      put(new re(.166,.121,.15,24),cup,0,.076,0);
      const rim=put(new vt(.16,.01,6,25),white,0,.151,0);rim.rotation.x=Math.PI/2;
      oval(white,-.047,.17,.005,.119,.099,.104);
      oval(tint(0xe6a69e),.071,.183,-.031,.092,.092,.087);
      for(let i=0;i<9;i++)oval(crumb,Math.cos(i*2.4)*.079,.228+dice()*.02,Math.sin(i*2.4)*.074,.015,.009,.012);
    }else if(kind==="melonpan"){
      oval(skin,0,.10,0,.222,.114,.198);
      oval(ccsPastryMat("crust"),0,.129,0,.216,.109,.194);
      for(const side of [-1,1])for(let i=-2;i<=2;i++){
        const v=i*.061, span=Math.sqrt(.18**2-v**2);
        tube(Array.from({length:9},(_,j)=>{const u=(j/4-1)*span;return [u,.129+.108*Math.sqrt(1-(u/.216)**2-(v/.194)**2),side*v+u*.25*side];}),.006,crumb);
      }
    }else if(kind==="sandwich"){
      const shape=new mn();shape.moveTo(-.19,-.14);shape.lineTo(.19,-.14);shape.lineTo(-.18,.19);shape.closePath();
      const mats=[crumb,tint(0xd7927f),tint(0xe5bc53),crumb];
      mats.forEach((mat,i)=>{
        const m=put(new yi(shape,{depth:i%3?.028:.054,bevelEnabled:true,bevelSize:.013,bevelThickness:.009,bevelSegments:2}),mat,0,.027+i*.043,0);
        m.rotation.x=-Math.PI/2;
      });
    }else{
      if(!cooked&&!["drum","sausage"].includes(kind))tray();
      meat(kind);
    }
    ccsMarketFoodCache.set(cacheKey,g);
    return g.clone(true);
  }
