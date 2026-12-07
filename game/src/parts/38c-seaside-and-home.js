  function ccsSeafoodCounter(){
    const g=new J();
    const wood=new X({map:Cn(0xa97652,"#6a4735"),roughness:.78});
    const dark=Ae(0x234850,.57), cream=Ae(0xf5e8d1,.67), brass=Ae(0xc49356,.41,{metalness:.55});
    const steel=Ae(0xadbdc1,.31,{metalness:.55}), glass=new X({color:0xbde3e8,transparent:true,opacity:.17,roughness:.18,depthWrite:false,side:Ke});
    const lamp=Ae(0xffe5bd,.41,{emissive:0xffd08b,emissiveIntensity:.63});
    const add=(w,h,d,r,m,x,y,z)=>ccsRoundedMesh(g,w,h,d,r,m,x,y,z);
    add(2.63,.76,1.09,.081,dark,0,.405,0);
    add(2.68,.098,1.16,.043,wood,0,.83,0);
    add(2.66,.095,1.15,.042,wood,0,.071,0);
    for(let n=0;n<22;n++)add(.07,.61,.035,.013,wood,-1.19+n*.113,.412,.538);
    add(1.01,.27,.064,.03,dark,0,.44,.573);
    ccsDesignSign(g,"ปลาสดริมทะเล",.92,.21,0,.45,.611,0x234850,0xf5e8d1);
    add(2.41,.11,.94,.044,steel,0,.891,0);
    for(const x of [-1.24,1.24]){
      add(.087,2.43,.087,.031,wood,x,1.218,-.48);
      add(.087,2.06,.087,.031,wood,x,1.035,.51);
      for(const y of [.921,1.28])add(.056,.045,1.01,.02,brass,x,y,.005);
      const pane=add(.021,.36,.93,.008,glass,x,1.101,0);pane.renderOrder=3;
    }
    for(const y of [.922,1.286])add(2.51,.05,.052,.019,brass,0,y,.51);
    add(2.464,.347,.023,.009,glass,0,1.105,.514).renderOrder=3;
    add(2.49,.047,.115,.02,lamp,0,1.297,.366);
    const canopy=new J();canopy.position.set(0,2.32,.04);canopy.rotation.x=.27;g.add(canopy);
    for(let n=0;n<11;n++){
      const material=n%2?cream:dark;
      ccsRoundedMesh(canopy,.246,.067,1.425,.031,material,(n-5)*.245,0,0);
      const scallop=new R(new we(1,14,8),material);
      scallop.scale.set(.123,.116,.043);scallop.position.set((n-5)*.245,-.049,.704);canopy.add(scallop);
    }
    add(2.24,.39,.095,.04,dark,0,1.789,.526);
    ccsDesignSign(g,"ร้านปลาลุงทะเล",1.95,.32,0,1.81,.58,0x234850,0xffedcf);
    for(const x of [-1.03,1.03]){
      const shade=new R(new re(.099,.166,.119,18),brass);shade.position.set(x,1.94,.27);g.add(shade);
      const bulb=new R(new we(.08,12,9),lamp);bulb.position.set(x,1.879,.27);g.add(bulb);
    }
    const counterLight=new En(0xffddb0,1.1,2.9,1.8);counterLight.position.set(0,1.49,.33);g.add(counterLight);
    Lo(g);
    g.traverse(o=>{if(o.material===glass)o.castShadow=false;});
    return g;
  }
  function ccsGrilledSalmon(){
    if(ccsGrilledSalmon.source)return ccsGrilledSalmon.source.clone(true);
    const model=new J(), r=bM(301);
    const map=ccsTexC(256,128,(ctx,w,h)=>{
      const fill=ctx.createLinearGradient(0,0,0,h);
      fill.addColorStop(0,"#e09771");fill.addColorStop(.52,"#ed9b6f");fill.addColorStop(1,"#ac4e2e");
      ctx.fillStyle=fill;ctx.fillRect(0,0,w,h);
      for(let i=-4;i<17;i++){
        ctx.strokeStyle=i%2?"#ffd6ae":"#e5b38e";ctx.lineWidth=2+i%3;
        ctx.beginPath();ctx.moveTo(i*19,-5);ctx.bezierCurveTo(i*19+29,32,i*19-18,86,i*19+26,131);ctx.stroke();
      }
      for(let i=0;i<850;i++){
        ctx.fillStyle=i%3?"#88422270":"#ffd7a479";ctx.fillRect(r()*w,r()*h,1+r()*2,1+r()*2);
      }
      for(let i=0;i<6;i++){
        ctx.strokeStyle="#65311b98";ctx.lineWidth=4+r()*2;ctx.beginPath();ctx.moveTo(i*43+10,25);ctx.lineTo(i*43+24,112);ctx.stroke();
      }
    });
    const skin=Ae(0x60656a,.46,{metalness:.18}), surface=new X({map,bumpMap:map,bumpScale:.012,roughness:.53});
    const outline=new mn();
    outline.moveTo(-.23,-.075);outline.bezierCurveTo(-.20,-.128,.06,-.119,.218,-.069);
    outline.bezierCurveTo(.27,-.032,.239,.063,.16,.085);outline.bezierCurveTo(.02,.096,-.18,.063,-.23,-.027);outline.closePath();
    const layer=(mat,height,y)=>{
      const m=new R(new yi(outline,{depth:height,bevelEnabled:true,bevelSegments:3,bevelThickness:.015,bevelSize:.024,curveSegments:14}),mat);
      m.position.y=y;m.rotation.x=-Math.PI/2;model.add(m);
      return m;
    };
    layer(skin,.023,.028);
    const flesh=layer(surface,.062,.052),uv=flesh.geometry.attributes.uv;
    for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*1.9+.5,uv.getY(i)*4.2+.5);
    ccsGrilledSalmon.source=model;
    return model.clone(true);
  }
  function ccsFishSoup(){
    const g=new J(),bowl=Ae(0x536c72,.46), broth=Ae(0xd6a974,.35), cream=Ae(0xf3ddba,.66);
    g.add(new R(new ks([[0,.019],[.143,.019],[.189,.052],[.227,.144],[.241,.186],[.224,.187],[.202,.132],[.144,.05],[0,.05]].map(v=>new me(...v)),30),bowl));
    const soup=new R(new re(.215,.215,.018,29),broth);soup.position.y=.152;g.add(soup);
    for(let i=0;i<6;i++){
      const a=i*2.4,r=.05+(i%3)*.045;
      const chunk=ccsRoundedMesh(g,.077,.04,.060,.017,i%3?cream:Ae(0xdd8d65),Math.cos(a)*r,.17,Math.sin(a)*r);
      chunk.rotation.y=a;
    }
    return g;
  }
  function ccsPoachedPrawns(){
    const g=new J(), pink=Ae(0xe6a189,.5), white=Ae(0xffd8b5,.54), shell=Ae(0xc97259,.53);
    for(let prawn=0;prawn<3;prawn++){
      const body=new J();body.position.set((prawn-1)*.16,.045,(prawn===1?-.052:.02));body.rotation.y=prawn*.62;g.add(body);
      for(let i=0;i<8;i++){
        const a=.20+i*.295,r=.077;
        const segment=new R(new we(1,12,8),i%3?pink:white);
        segment.scale.set(.033-i*.0021,.034-i*.0027,.035-i*.0014);
        segment.rotation.y=a;segment.position.set(Math.cos(a)*r,Math.sin(a)*.009,Math.sin(a)*r);body.add(segment);
      }
      const fan=new R(new we(1,9,7),shell);
      fan.scale.set(.032,.011,.039);fan.position.set(-.078,0,.045);fan.rotation.y=.65;body.add(fan);
    }
    return g;
  }
  function ccsStockSeafood(){
    if(!ccsStall||ccsStall.userData.stocked)return;
    ccsStall.userData.stocked=true;
    const ice=new di(new Ps(.041,0),new Kn({color:0xdaedf1,roughness:.27,clearcoat:.9,transparent:true,opacity:.86}),135);
    const dice=bM(228), matrix=new Oe(), tmp=new H(),scale=new H(), rotation=new At(), euler=new Yn();
    for(let i=0;i<135;i++){
      tmp.set((dice()-.5)*2.34,.956+dice()*.034,(dice()-.50)*.89);
      scale.set(.8+dice()*.6,.4+dice()*.45,.8+dice()*.5);
      rotation.setFromEuler(euler.set(dice()*3,dice()*3,dice()*3));
      ice.setMatrixAt(i,matrix.compose(tmp,rotation,scale));
    }
    ice.receiveShadow=true;ccsStall.add(ice);
    const variants=[()=>ccsFishModel("mackerel"),()=>ccsFishModel("tilapia"),ccsGrilledSalmon,ccsPoachedPrawns];
    for(let bay=0;bay<4;bay++){
      const x=(bay-1.5)*.594;
      for(let n=0;n<3;n++){
        const m=variants[bay]();m.scale.setScalar(bay===3?.54:.94);
        m.position.set(x+(n%2)*.095,.985+(bay===2?.012*n:0),-.263+n*.238);
        m.rotation.y=.2+(n%2)*.18;ccsStall.add(m);
      }
    }
  }
  function ccsHomeFurniture(group,origin,solids){
    const oak=new X({map:Cn(0xa47550,"#745035"),roughness:.74}), cream=Ae(0xece2cc,.89);
    const linenMap=ccsTexC(128,128,(ctx,w,h)=>{
      const rand=bM(424);
      ctx.fillStyle="#dfd6bf";ctx.fillRect(0,0,w,h);
      for(let i=0;i<128;i++){
        ctx.fillStyle=i%2?"#ffffff20":"#4d442c20";ctx.fillRect(0,i,w,1);
        for(let j=0;j<8;j++)ctx.fillRect(rand()*w,i,2+rand()*3,1);
      }
    });
    const linen=new X({map:linenMap,bumpMap:linenMap,bumpScale:.023,roughness:.9});
    const teal=Ae(0x456b6b,.84), rust=Ae(0xbf8262,.87), brass=Ae(0xbaa071,.39,{metalness:.37});
    const rect=(x,z,hw,hd)=>solids.push({x:origin.x+x,z:origin.z+z,hw,hd});
    const sofa=(x,z,yaw,seatCount)=>{
      const furniture=new J(),w=seatCount*.78+.36;
      furniture.position.set(x,0,z);furniture.rotation.y=yaw;group.add(furniture);
      const box=(w,h,d,r,mat,x,y,z)=>ccsRoundedMesh(furniture,w,h,d,r,mat,x,y,z);
      box(w,.25,.98,.11,teal,0,.263,0);
      box(w,.62,.21,.098,teal,0,.63,-.40);
      for(const side of [-1,1]){
        box(.19,.36,.91,.084,teal,side*(w/2-.093),.49,.015);
        for(const dz of [-.354,.354]){
          const leg=new R(new re(.038,.055,.169,10),oak);leg.position.set(side*(w/2-.15),.091,dz);furniture.add(leg);
        }
      }
      for(let i=0;i<seatCount;i++){
        const x=(i-(seatCount-1)/2)*.78;
        box(.76,.142,.742,.065,linen,x,.438,.046);
        box(.755,.49,.148,.071,linen,x,.696,-.304).rotation.x=-.11;
      }
      if(seatCount>1)for(const side of [-1,1]){
        const pillow=box(.34,.34,.145,.069,side<0?rust:cream,side*(w/2-.34),.673,-.178);
        pillow.rotation.set(-.24,.15*side,side*.29);
      }
      const c=Math.abs(Math.cos(yaw)),s=Math.abs(Math.sin(yaw));
      rect(x,z,c*w*.5+s*.49,c*.49+s*w*.5);
    };
    sofa(-.15,-5.13,0,3);sofa(-2.55,-4.39,.71,1);sofa(2.2,-4.51,-.60,1);
    const rug=new R(new gt(1,50),new X({map:linenMap,color:0xae8b77,roughness:.92}));
    rug.rotation.x=-Math.PI/2;rug.scale.set(2.86,1.49,1);rug.position.set(-.18,.019,-4.03);group.add(rug);
    const table=new R(new re(1,1,.074,44),oak);
    table.scale.set(.96,1,.49);table.position.set(-.15,.448,-3.60);group.add(table);
    for(const [x,z] of [[-.76,-3.76],[.48,-3.77],[-.13,-3.35]]){
      const leg=new R(new re(.063,.086,.425,11),oak);
      leg.position.set(x,.228,z);group.add(leg);
    }
    ccsRoundedMesh(group,.34,.049,.25,.022,rust,-.44,.51,-3.60).rotation.y=.36;
    ccsRoundedMesh(group,.30,.03,.25,.014,cream,-.39,.553,-3.59).rotation.y=-.11;
    const tray=new R(new re(.18,.164,.034,25),brass);tray.position.set(.28,.51,-3.60);group.add(tray);
    rect(-.15,-3.60,.96,.49);
    const consoleX=-6.78,consoleZ=-.84;
    ccsRoundedMesh(group,1.02,.70,2.55,.085,oak,consoleX,.48,consoleZ);
    ccsRoundedMesh(group,1.08,.13,2.62,.059,stoneTop(),consoleX,.89,consoleZ);
    for(let i=0;i<3;i++){
      const z=consoleZ+.78*(i-1);
      ccsRoundedMesh(group,.052,.55,.721,.024,teal,consoleX+.53,.52,z);
      ccsRoundedMesh(group,.06,.052,.22,.023,brass,consoleX+.59,.66,z);
    }
    rect(consoleX,consoleZ,.57,1.31);
    for(const z of [-1.47,-1.08]){
      const pot=new R(new ks([[0,0],[.13,0],[.155,.12],[.103,.31],[.092,.32],[.074,.31]].map(p=>new me(...p)),20),z<-1.2?rust:teal);
      pot.position.set(consoleX,.95,z);group.add(pot);
    }
    const curtain=Ae(0xe4c9a9,.91);
    for(const x of [-.07,2.87]){
      for(let i=0;i<6;i++){
        const fold=new R(new re(.071,.082,2.38,11),curtain);
        fold.position.set(x+(i-2.5)*.095,1.45,5.68+(i%2)*.041);group.add(fold);
      }
    }
    const rail=new R(new re(.033,.033,3.65,12),brass);
    rail.rotation.z=Math.PI/2;rail.position.set(1.4,2.74,5.72);group.add(rail);
    function stoneTop(){return new X({map:oak.map,color:0xded0b6,roughness:.57});}
  }
  function ccsGroomTub(){
    const g=new J(), deck=new J();
    g.add(deck);
    const enamel=new Kn({color:0xf8efe7,roughness:.23,clearcoat:.74,clearcoatRoughness:.12,side:Ke});
    const blue=Ae(0x587d80,.53), chrome=Ae(0xa1b6bc,.23,{metalness:.75});
    const rubber=Ae(0x896071,.84), wood=new X({map:Cn(0xa67e56,"#694938"),roughness:.77});
    const shape=[[0,.12],[.29,.12],[.392,.146],[.459,.223],[.508,.417],[.546,.681],[.548,.773],[.533,.803],[.510,.815],[.487,.801],[.482,.769],[.474,.675],[.443,.44],[.381,.303],[.275,.275],[0,.275]];
    const shell=new R(new ks(shape.map(v=>new me(...v)),48),enamel);shell.scale.x=1.94;deck.add(shell);
    const trim=new R(new vt(.474,.026,10,48),blue);
    trim.rotation.x=-Math.PI/2;trim.scale.set(2.03,1.04,1);trim.position.y=.222;deck.add(trim);
    for(const x of [-.65,.65])for(const z of [-.27,.27])
      ccsRoundedMesh(deck,.18,.149,.155,.055,chrome,x,.075,z);
    const drain=new R(new re(.072,.072,.006,24),chrome);
    drain.position.set(-.53,.303,.01);deck.add(drain);
    for(let i=0;i<7;i++){
      const a=i*Math.PI*2/7,p=new R(new re(.006,.006,.009,6),blue);
      p.position.set(-.53+Math.cos(a)*.049,.308,Math.sin(a)*.049+.01);deck.add(p);
    }
    const time={value:0},waterFlow={value:0};
    const ripple=new Qt({
      transparent:true,depthWrite:false,side:Ke,uniforms:{time,waterFlow},
      vertexShader:`
        varying vec2 uv0;
        varying vec3 world;
        void main(){
          uv0=uv*2.0-1.0;
          world=(modelMatrix*vec4(position,1.0)).xyz;
          gl_Position=projectionMatrix*viewMatrix*vec4(world,1.0);
        }`,
      fragmentShader:`
        uniform float time; uniform float waterFlow;
        varying vec2 uv0; varying vec3 world;
        void main(){
          vec2 p=uv0;
          float rad=length(p-vec2(-.40,.03));
          float rad2=length(p-vec2(.21,-.04));
          float phase=rad*23.0-time*4.6;
          float w=sin(phase)*.64+sin(p.x*11.0+p.y*12.0+time*1.85)*.33;
          w+=waterFlow*.55*sin(36.0*rad2-time*7.7)*exp(-1.8*rad2);
          vec3 n=normalize(vec3((cos(phase)*p.x+.25*sin(p.y*10.+time))*.18,1.,(cos(phase)*p.y+.24*cos(p.x*13.+time))*.20));
          vec3 v=normalize(cameraPosition-world);
          float f=pow(1.-max(0.,dot(n,v)),3.5);
          float sheen=pow(max(0.,dot(reflect(-normalize(vec3(.2,1.,.5)),n),v)),30.);
          float threads=pow(max(0.,sin(p.x*30.+p.y*10.+w*1.8)*sin(p.y*22.+time*.9+w)),7.);
          vec3 water=mix(vec3(.21,.48,.49),vec3(.76,.89,.87),f*.85);
          water+=w*.034+sheen*.35+threads*.15;
          gl_FragColor=vec4(water,.55+f*.30);
          #include <colorspace_fragment>
        }`
    });
    const surface=new R(new gt(.474,64),ripple);surface.rotation.x=-Math.PI/2;
    surface.scale.set(1.94,1,1);surface.position.y=.657;surface.renderOrder=4;
    const x=-.72, z=.01;
    ccsDesignTube(deck,[[x,.802,.255],[x,.952,.255],[x,1.018,.21],[x,1.013,.068],[x,.952,.024]],.031,chrome);
    ccsRoundedMesh(deck,.25,.073,.13,.028,chrome,x,.831,.255);
    for(const side of [-1,1]){
      const tap=new R(new re(.039,.052,.073,14),chrome);
      tap.position.set(x+side*.104,.877,.249);deck.add(tap);
    }
    ccsDesignTube(deck,[[.93,.65,-.18],[.99,1.34,-.18],[.94,1.75,-.15],[.78,1.80,-.095],[.56,1.73,-.06]],.026,chrome);
    const shower=new R(new re(.111,.125,.041,23),chrome);
    shower.position.set(.53,1.713,-.055);shower.rotation.z=-.21;deck.add(shower);
    for(const [w,h,z] of [[.74,.175,-.91],[.69,.35,-.67]]){
      ccsRoundedMesh(deck,w,h,.37,.039,wood,-.13,h/2,z);
      for(let j=0;j<5;j++)ccsRoundedMesh(deck,.64,.012,.014,.005,blue,-.13,h+.006,z+(j-2)*.047);
    }
    const towel=new R(new Te(.34,.45,12,16),rubber),p=towel.geometry.attributes.position;
    for(let i=0;i<p.count;i++){
      const x=p.getX(i),y=p.getY(i),slide=(y+.225)/.45;
      p.setXYZ(i,x,.715+y*.55,.49-slide*slide*.17+.014*Math.cos(x*53));
    }
    towel.geometry.computeVertexNormals();towel.material=rubber.clone();towel.material.side=Ke;
    towel.position.x=.54;deck.add(towel);
    Lo(deck);
    const stream=new J(), droplets=[], aqua=Ae(0xb0e0dc,.13,{transparent:true,opacity:.66,depthWrite:false,emissive:0x73b3b7,emissiveIntensity:.26});
    const bead=new we(.017,8,6);
    for(let i=0;i<23;i++){
      const dot=new R(bead,aqua);stream.add(dot);droplets.push(dot);
    }
    stream.renderOrder=5;stream.visible=false;
    g.add(surface,stream);
    g.userData.update=dt=>{
      time.value+=dt;
      const flow=!!ccsBath && ccsBath.t<ccsBath.dur-.44;
      waterFlow.value+=(Number(flow)-waterFlow.value)*Math.min(1,dt*7);
      stream.visible=flow;
      if(flow)for(const [i,d] of droplets.entries()){
        const f=(time.value*1.86+i/droplets.length)%1;
        const r=.018+f*.079;
        d.position.set(.54+Math.cos(i*2.4)*r,1.689-1.02*f*f,-.05+Math.sin(i*2.4)*r);
        d.scale.set(.68,.70+1.9*f,.68);
      }
    };
    return g;
  }
  function ccsGardenLandscape(g){
    const frame=Ae(0xc4a36c,.52,{metalness:.47}), base=Ae(0x9c9d80,.81);
    const ivory=Ae(0xc5ae8d,.83), dirt=Ae(0x596440,.94), grass=Ae(0x718259,.91);
    const colors=[0xb26375,0xdb856b,0xe8b760,0x79b78c,0x619ab5,0x7d84bc];
    const z=-11.72*ccsGS;
    const arch=new J();arch.position.set(0,.12,z);g.add(arch);
    for(const [i,color] of colors.entries()){
      const r=4.56-i*.324,w=.260, shape=new mn();
      shape.absarc(0,0,r,0,Math.PI,false);
      shape.absarc(0,0,r-w,Math.PI,0,true);
      shape.closePath();
      const mat=new Kn({color,roughness:.29,metalness:.25,clearcoat:.71,emissive:color,emissiveIntensity:.09});
      wn.lanterns.push(mat);
      const panel=new R(new yi(shape,{depth:.26+i*.042,bevelEnabled:true,bevelSize:.032,bevelThickness:.034,bevelSegments:3,curveSegments:48}),mat);
      panel.position.z=-.28+i*.074;arch.add(panel);
      for(const oz of [-.275+i*.074,.012+i*.116]){
        const rim=new R(new vt(r-.015,.024,6,56,Math.PI),frame);
        rim.position.z=oz;arch.add(rim);
      }
      for(let j=1;j<17;j++){
        const a=j*Math.PI/17;
        const rail=new R(new ee(.018,w-.02,.016),frame);
        rail.position.set(Math.cos(a)*(r-w/2),Math.sin(a)*(r-w/2),.002+i*.116);
        rail.rotation.z=a-Math.PI/2;arch.add(rail);
      }
    }
    for(const side of [-1,1]){
      const x=side*3.85;
      ccsRoundedMesh(g,1.93,.17,.85,.077,base,x,.097,z+.14);
      ccsRoundedMesh(g,1.75,.094,.76,.041,ivory,x,.199,z+.14);
    }
    const stone=ccsTexC(256,256,(ctx,w,h)=>{
      const r=bM(942);ctx.fillStyle="#ae9b80";ctx.fillRect(0,0,w,h);
      for(let row=0;row<5;row++){
        for(let col=-1;col<4;col++){
          const x=col*72+row%2*36,y=row*53;
          ctx.fillStyle=["#cbb89c","#c6b298","#d1bea2","#d7c5a8"][(row*7+col+8)%4];
          ctx.beginPath();ctx.roundRect(x+2,y+2,68,49,5);ctx.fill();
        }
      }
      for(let i=0;i<2200;i++){ctx.fillStyle=i%2?"#6a5b422d":"#f6ebcb36";ctx.fillRect(r()*w,r()*h,1+r()*2,1+r()*2);}
    });
    stone.wrapS=stone.wrapT=gn;stone.repeat.set(1,5);
    const pave=new R(new Te(1.91,12.09),new X({map:stone,bumpMap:stone,bumpScale:.014,roughness:.93}));
    pave.rotation.x=-Math.PI/2;pave.position.set(0,.125,.89);pave.receiveShadow=true;g.add(pave);
    const sizes=bM(82),sand=Ae(0xb7a58a,.87), leafMat=Ae(0x526747,.92);
    for(const plot of kr){
      const x=plot.side*6.55*ccsGS,pz=plot.gz*ccsGS;
      for(const side of [-1,1]){
        ccsRoundedMesh(g,2.50,.17,.144,.063,sand,x,.135,pz+side*1.15);
        ccsRoundedMesh(g,.145,.17,2.18,.063,sand,x+side*1.18,.135,pz);
      }
      const back=x+plot.side*.84;
      for(let k=0;k<3;k++){
        const v=new R(new we(1,12,8),k===1?dirt:grass);
        v.scale.set(.22,.19+sizes()*.08,.18);
        v.position.set(back,.22,pz+(.6*k-.59));g.add(v);
      }
      const stem=new di(new re(.016,.024,1,6),leafMat,17);
      const blooms=new di(new we(1,8,6),new X({roughness:.82}),17);
      const palette=[0xd48d99,0xe4b55e,0xdaacc4,0xf0dfb5,0xa79aca];
      const m=new Oe(),pos=new H(),scale=new H(),q=new At(),color=new ae();
      for(let j=0;j<17;j++){
        const xx=x+plot.side*(.84+sizes()*.14),zz=pz+(sizes()-.5)*1.65,h=.12+sizes()*.23,r=.045+sizes()*.034;
        stem.setMatrixAt(j,m.compose(pos.set(xx,.24+h*.51,zz),q,scale.set(1,h,1)));
        blooms.setMatrixAt(j,m.compose(pos.set(xx,.24+h,zz),q,scale.set(r,r*.78,r)));
        blooms.setColorAt(j,color.setHex(palette[j%palette.length]));
      }
      g.add(stem,blooms);
    }
    const led=Ae(0xffca8a,.44,{emissive:0xffbb76,emissiveIntensity:.25});
    wn.lanterns.push(led);
    for(const x of [-.94,.94])for(let i=0;i<13;i++){
      const z=-4.62+i*.90;
      ccsRoundedMesh(g,.088,.027,.21,.012,led,x,.135,z);
    }
  }
