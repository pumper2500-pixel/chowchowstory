  function ccsAnimalMesh(group,geo,mat,x=0,y=0,z=0){
    const m=new R(geo,mat);m.position.set(x,y,z);m.castShadow=true;group.add(m);return m;
  }
  function ccsAnimalOval(group,mat,p,s){
    const m=ccsAnimalMesh(group,new we(1,16,10),mat,...p);m.scale.set(...s);return m;
  }
  function ccsAnimalFin(group,mat,points,y,thick){
    const shape=new mn();
    shape.moveTo(...points[0]);
    for(let i=1;i<points.length;i++){
      const a=points[i], b=points[(i+1)%points.length];
      shape.quadraticCurveTo(a[0],a[1],(a[0]+b[0])/2,(a[1]+b[1])/2);
    }
    shape.closePath();
    const m=ccsAnimalMesh(group,new yi(shape,{depth:thick,bevelEnabled:true,bevelSize:thick*.55,bevelThickness:thick*.32,bevelSegments:2,curveSegments:8}),mat,0,y,0);
    m.rotation.x=Math.PI/2;return m;
  }
  function ccsGullMesh(){
    const g=new J(), body=new J(), head=new J(), wings=[], legs=[];
    const white=Ae(0xf6f4e9,.85), grey=Ae(0xa6b4bc,.87), dark=Ae(0x303645,.82);
    const ochre=Ae(0xd5a258,.61), bill=Ae(0xe9b944,.5), brown=Ae(0x3e352a,.19);
    g.add(body);
    ccsAnimalOval(body,white,[0,.255,.017],[.122,.117,.233]).rotation.x=-.12;
    ccsAnimalOval(body,grey,[0,.300,-.048],[.119,.072,.177]).rotation.x=-.20;
    ccsAnimalOval(body,white,[0,.315,.143],[.088,.104,.093]);
    head.position.set(0,.374,.173);body.add(head);
    ccsAnimalOval(head,white,[0,.031,.009],[.079,.075,.081]);
    const beak=ccsAnimalOval(head,bill,[0,.011,.096],[.027,.019,.049]);beak.rotation.x=.12;
    ccsAnimalOval(head,ochre,[0,.001,.118],[.022,.007,.031]);
    for(const side of [-1,1]){
      ccsAnimalOval(head,brown,[side*.061,.045,.052],[.010,.013,.011]);
      ccsAnimalOval(head,white,[side*.067,.049,.056],[.003,.003,.004]);
      const inner=new J(), tip=new J();
      inner.position.set(side*.092,.321,.035);body.add(inner);
      ccsAnimalFin(inner,grey,[[0,.046],[side*.12,.109],[side*.253,.083],[side*.268,-.035],[side*.143,-.123],[0,-.098]],0,.018);
      tip.position.set(side*.22,-.004,.015);inner.add(tip);
      ccsAnimalFin(tip,grey,[[0,.055],[side*.125,.061],[side*.256,-.006],[side*.219,-.094],[side*.065,-.094],[0,-.056]],0,.012);
      for(let i=0;i<6;i++){
        const feather=ccsAnimalOval(tip,i<4?dark:grey,[side*(.093+i*.030),-.007,-.052-i*.007],[.023,.009,.071+i*.008]);
        feather.rotation.y=side*(.39+i*.11);
        if(i===4||i===5)ccsAnimalOval(tip,white,[side*(.13+i*.029),-.004,-.112-i*.008],[.013,.006,.024]).rotation.y=side*.8;
      }
      wings.push({side,inner,tip});
      const leg=new J();leg.position.set(side*.046,.194,.039);body.add(leg);
      ccsDesignTube(leg,[[0,0,0],[0,-.077,-.022],[0,-.167,.003]],.009,ochre);
      ccsAnimalFin(leg,ochre,[[-.019,-.018],[-.024,.032],[0,.058],[.026,.035],[.017,-.013]],-.171,.005);
      legs.push(leg);
    }
    for(let i=-2;i<=2;i++)ccsAnimalOval(body,white,[i*.028,.239,-.218],[.023,.013,.105]).rotation.y=-i*.12;
    g.userData.flight={body,head,wings,legs};
    return g;
  }
  function ccsGullPose(bird,dt,time,pace=0){
    const {body,head,wings,legs}=bird.g.userData.flight;
    const ground=bird.st==="stand", gliding=bird.st==="dive"||(!ground&&bird.h>1.55&&Math.sin(time*.95+bird.seed)>.07);
    const target=ground?0:Math.min(1,bird.h*1.9+.26);
    const blend=bird.open=(bird.open??0)+(target-(bird.open??0))*(1-Math.exp(-dt*9));
    const wave=Math.sin(time*(gliding?4:14)+bird.seed)*(gliding?.07:.63);
    for(const {side,inner,tip} of wings){
      inner.rotation.set(.09*(1-blend),side*(1.24*(1-blend)+.06*blend),side*(-.19*(1-blend)+wave*blend));
      tip.rotation.set(0,side*(1.14*(1-blend)+.19*blend),side*(.12+wave*.48)*blend);
    }
    const stride=Math.sin(time*12+bird.seed);
    legs.forEach((leg,i)=>leg.rotation.x=(1-blend)*pace*stride*(i?-.46:.46)-blend*1.08);
    body.position.y=ground?pace*.014*Math.abs(stride):Math.sin(time*6+bird.seed)*.017*blend;
    body.rotation.x=ground?-.03*pace:bird.st==="dive"?.27:-.12*blend;
    const peck=ground&&pace<.1?Math.pow(Math.max(0,Math.sin(time*1.25+bird.seed)),14):0;
    head.rotation.x=peck*.64;
    head.rotation.y=ground?.27*Math.sin(time*1.92+bird.seed):-.06*bird.bank;
    bird.g.rotation.z=blend*bird.bank*.34;
  }
  function ccsTurtleScutes(){
    return ccsTexC(256,256,(ctx)=>{
      const r=bM(51);
      ctx.fillStyle="#484627";ctx.fillRect(0,0,256,256);
      const cells=[];
      for(let row=0;row<5;row++)cells.push([128,35+row*45,34,30]);
      for(const side of [-1,1])for(let row=0;row<4;row++)cells.push([128+side*56,52+row*51,39,34]);
      for(let i=0;i<15;i++){
        const a=i*Math.PI*2/15;cells.push([128+Math.cos(a)*117,128+Math.sin(a)*117,20,25,a]);
      }
      for(const [x,y,sx,sy,a=0] of cells){
        ctx.save();ctx.translate(x,y);ctx.rotate(a);
        const p=ctx.createRadialGradient(-sx*.15,-sy*.25,1,0,0,sx);
        p.addColorStop(0,"#c3a051");p.addColorStop(.57,"#857c3e");p.addColorStop(1,"#50482a");
        ctx.fillStyle=p;ctx.strokeStyle="#403d22";ctx.lineWidth=2.5;
        ctx.beginPath();
        for(let i=0;i<6;i++){const t=i*Math.PI/3;ctx.lineTo(Math.sin(t)*sx,Math.cos(t)*sy);}
        ctx.closePath();ctx.fill();ctx.stroke();ctx.clip();
        for(let k=0;k<50;k++){ctx.fillStyle=k%2?"#3d342e35":"#f5d88236";ctx.fillRect((r()-.5)*sx*2,(r()-.5)*sy*2,1+r()*4,1+r()*3);}
        ctx.restore();
      }
    });
  }
  function ccsTurtleMesh(){
    const root=new J(), body=new J();root.add(body);
    const map=ccsTurtleScutes(), armor=new X({map,bumpMap:map,bumpScale:.026,roughness:.58});
    const tan=Ae(0xb8a478,.74), olive=Ae(0x7f8860,.75), edge=Ae(0x8a7448,.7), scale=Ae(0x545e43,.82);
    const shellGeo=new we(1,32,18,0,Math.PI*2,0,Math.PI/2), pos=shellGeo.attributes.position, uv=shellGeo.attributes.uv;
    for(let i=0;i<pos.count;i++){
      const x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i);
      pos.setXYZ(i,x*.42*(.94+z*.11),y*.259,z*.49);uv.setXY(i,.5+x*.48,.5+z*.49);
    }
    shellGeo.computeVertexNormals();
    ccsAnimalMesh(body,shellGeo,armor,0,.131,-.041);
    ccsAnimalOval(body,tan,[0,.118,-.042],[.41,.077,.47]);
    const rim=ccsAnimalMesh(body,new vt(.410,.025,8,37),edge,0,.133,-.04);rim.rotation.x=Math.PI/2;rim.scale.y=1.17;
    ccsAnimalOval(body,olive,[0,.095,-.489],[.047,.038,.068]);
    const head=new J();head.position.set(0,.122,.335);body.add(head);
    ccsAnimalOval(head,olive,[0,.007,.085],[.104,.079,.157]).rotation.x=-.12;
    ccsAnimalOval(head,olive,[0,.012,.207],[.099,.077,.111]);
    ccsAnimalOval(head,tan,[0,-.024,.254],[.076,.032,.065]);
    for(const side of [-1,1]){
      ccsAnimalOval(head,Ae(0x302b22,.22),[side*.073,.038,.244],[.026,.019,.017]);
      ccsAnimalOval(head,Ae(0xfaf4d6,.22),[side*.086,.045,.253],[.006,.005,.004]);
      for(let i=0;i<7;i++)ccsAnimalOval(head,scale,[side*(.083-i*.006),.064+i%2*.007,.17+(i%4)*.022],[.011,.005,.013]);
    }
    const fl=[];
    for(const side of [-1,1])for(const front of [true,false]){
      const limb=new J();limb.position.set(side*(front?.26:.24),.079,front?.235:-.326);body.add(limb);
      const p=front?[[0,.066],[side*.14,.10],[side*.31,.085],[side*.419,.013],[side*.29,-.11],[side*.08,-.077],[0,-.035]]:
        [[0,.037],[side*.17,.05],[side*.27,-.044],[side*.22,-.11],[side*.051,-.089],[0,-.042]];
      ccsAnimalFin(limb,olive,p,0,.034);
      for(let i=0;i<(front?6:4);i++)ccsAnimalOval(limb,scale,[side*(.075+i*.046),.009,-.027+Math.sin(i*4)*.038],[.023,.003,.021]).rotation.y=side*.39;
      fl.push({side,front,limb});
    }
    root.scale.setScalar(1.12);root.userData.crawl={body,head,fl};return root;
  }
  function ccsTurtlePose(t,dt,time,moving,wet){
    const {body,head,fl}=t.g.userData.crawl;
    const strength=t.stroke=(t.stroke??0)+((moving?1:0)-(t.stroke??0))*(1-Math.exp(-dt*4));
    const wave=time*(wet?2.7:4.7)+t.seed;
    for(const {side,front,limb} of fl){
      const phase=wave+(wet?0:(side<0?Math.PI:0))+(front?0:Math.PI*.78);
      limb.rotation.y=side*Math.sin(phase)*strength*(front?.43:.23);
      limb.rotation.z=side*strength*Math.max(0,Math.sin(phase-.65))*(wet?.49:.26);
      limb.rotation.x=Math.cos(phase)*strength*.085;
    }
    body.position.y=strength*(wet?.018:.015)*Math.cos(wave*2);
    body.rotation.z=strength*Math.sin(wave)*.035;
    body.rotation.x=strength*Math.cos(wave)*.024;
    head.position.z=.335+(t.greet>0?.085:0)+(.5+Math.sin(wave))*.028*strength;
    head.rotation.x=.14*Math.sin(time*1.35+t.seed)+(t.greet>0?-.22:0);
    head.rotation.y=.12*Math.sin(time*1.2+t.seed)*(1-strength);
  }
