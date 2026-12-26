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
  // Cross sections run from tail to nose. Interpolate widths and heights independently
  // so a narrow bill, sloping forehead and deep breast form a continuous silhouette.
  function ccsCoastProfile(parent, mat, sections){
    const positions=[],indices=[],uv=[],sides=24;
    const width=new Xi(sections.map(([z,y,w])=>new H(z,y,w)),false,"catmullrom",.38);
    const height=new Xi(sections.map(([z,y,w,h])=>new H(z,y,h)),false,"catmullrom",.38);
    const rows=sections.length*4;
    for(let i=0;i<=rows;i++){
      const u=i/rows, p=width.getPoint(u), h=height.getPoint(u);
      for(let j=0;j<=sides;j++){
        const angle=j/sides*2*Math.PI;
        positions.push(Math.cos(angle)*Math.max(.0001,p.z),p.y+Math.sin(angle)*Math.max(.0001,h.z),p.x);
        uv.push(j/sides,u);
        if(i && j){
          const v=i*(sides+1)+j, a=v-sides-2;
          indices.push(a,a+1,v,a,v,v-1);
        }
      }
    }
    const geo=new qe();geo.setAttribute("position",new Je(new Float32Array(positions),3));
    geo.setAttribute("uv",new Je(new Float32Array(uv),2));geo.setIndex(indices);geo.computeVertexNormals();
    return ccsAnimalMesh(parent,geo,mat);
  }
  // รวมชิ้นที่เป็นลูกตรงของข้อเดียวกันและวัสดุเดียวกัน (ไม่ข้ามข้อที่ขยับ)
  function ccsFuse78(n){
    const T=new J();for(const c of [...n.children])c.isMesh&&!c.children.length&&T.add(c);
    if(T.children.length>1)oo(T,!0);for(const c of [...T.children])n.add(c);
  }
  function ccsGullMesh(){
    const g=new J(), body=new J(), head=new J(), wings=[], legs=[];
    const white=Ae(0xf6f4e9,.85), grey=Ae(0xa6b4bc,.87), dark=Ae(0x303645,.82);
    const ochre=Ae(0xd5a258,.61), bill=Ae(0xe9b944,.5), brown=Ae(0x3e352a,.19);
    g.add(body);
    ccsCoastProfile(body,white,[[-.265,.254,.002,.003],[-.197,.255,.060,.047],[-.10,.261,.107,.083],[.029,.268,.117,.114],[.117,.282,.100,.116],[.155,.319,.074,.095],[.17,.369,.061,.049],[.17,.385,.002,.002]]);
    ccsCoastProfile(body,grey,[[-.23,.279,.001,.002],[-.14,.309,.078,.028],[-.03,.334,.099,.036],[.065,.343,.071,.031],[.11,.342,.002,.002]]);
    head.position.set(0,.374,.173);body.add(head);
    ccsCoastProfile(head,white,[[-.076,.015,.002,.003],[-.045,.024,.060,.061],[.003,.032,.073,.069],[.048,.031,.061,.056],[.079,.015,.037,.029],[.098,.013,.002,.003]]);
    ccsCoastProfile(head,bill,[[.052,.012,.006,.008],[.071,.014,.030,.021],[.109,.012,.025,.018],[.142,.007,.016,.016],[.160,-.004,.002,.003]]);
    ccsCoastProfile(head,ochre,[[.075,-.001,.023,.009],[.113,-.003,.020,.008],[.146,-.007,.004,.002]]);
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
      const folded=new J();body.add(folded);
      for(let row=0;row<2;row++)for(let j=0;j<6;j++){
        const feather=ccsAnimalOval(folded,row && j>2?dark:grey,
          [side*(.087+j*.003-row*.012),.300-j*.005-row*.014,-.042-j*.018-row*.048],
          [.020,.024,.100+j*.005+row*.024]);
        feather.rotation.set(-.09,side*(.21+j*.018),side*.23);
      }
      wings.push({side,inner,tip,folded});
      const leg=new J();leg.position.set(side*.046,.194,.039);body.add(leg);
      ccsDesignTube(leg,[[0,0,0],[0,-.077,-.022],[0,-.167,.003]],.009,ochre);
      ccsAnimalFin(leg,ochre,[[-.019,-.018],[-.024,.032],[0,.058],[.026,.035],[.017,-.013]],-.171,.005);
      legs.push(leg);
    }
    for(let i=-2;i<=2;i++)ccsAnimalOval(body,white,[i*.028,.239,-.218],[.023,.013,.105]).rotation.y=-i*.12;
    g.userData.flight={body,head,wings,legs};
    for(const n of [body,head,...legs,...wings.flatMap(w=>[w.inner,w.tip,w.folded])])ccsFuse78(n);   // v378: นกตัวละ 62 ชิ้น → ~12 ชิ้น ท่าขยับเหมือนเดิม
    return g;
  }
  function ccsGullPose(bird,dt,time,pace=0){
    const {body,head,wings,legs}=bird.g.userData.flight;
    const ground=bird.st==="stand", gliding=bird.st==="dive"||(!ground&&bird.h>1.55&&Math.sin(time*.95+bird.seed)>.07);
    const target=ground?0:Math.min(1,bird.h*1.9+.26);
    const blend=bird.open=(bird.open??0)+(target-(bird.open??0))*(1-Math.exp(-dt*9));
    const wave=Math.sin(time*(gliding?4:14)+bird.seed)*(gliding?.07:.63);
    for(const {side,inner,tip,folded} of wings){
      folded.visible=blend<.45;inner.visible=blend>.12;
      folded.scale.y=Math.max(.06,1-blend*1.8);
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
      // Interlocking plates meet at the bisectors between growth centres.
      cells.forEach(([x,y],index)=>{
        let poly=[[0,0],[256,0],[256,256],[0,256]];
        for(const [cx,cy] of cells){
          const dx=cx-x,dy=cy-y;
          if(!dx&&!dy)continue;
          const dist=([px,py])=>(px-(cx+x)/2)*dx+(py-(cy+y)/2)*dy;
          const cut=[];
          poly.forEach((a,i)=>{
            const b=poly[(i+1)%poly.length],da=dist(a),db=dist(b);
            if(da<=0)cut.push(a);
            if((da<0)!==(db<0)){const f=da/(da-db);cut.push([a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f]);}
          });poly=cut;
        }
        ctx.save();ctx.beginPath();poly.forEach(([px,py],i)=>i?ctx.lineTo(px,py):ctx.moveTo(px,py));ctx.closePath();ctx.clip();
        const grad=ctx.createRadialGradient(x-3,y-6,1,x,y,45);
        grad.addColorStop(0,index%2?"#9d815b":"#967448");grad.addColorStop(.68,"#786348");grad.addColorStop(1,"#4b4535");
        ctx.fillStyle=grad;ctx.fillRect(0,0,256,256);
        for(let j=0;j<65;j++){
          ctx.beginPath();ctx.strokeStyle=j%3?"#4e3a272e":"#ddc39c52";
          const a=r()*6.283;ctx.moveTo(x+Math.cos(a)*4,y+Math.sin(a)*5);
          ctx.lineTo(x+Math.cos(a+.08)*49,y+Math.sin(a+.06)*49);ctx.stroke();
        }
        ctx.beginPath();poly.forEach(([px,py],i)=>i?ctx.lineTo(px,py):ctx.moveTo(px,py));ctx.closePath();
        ctx.lineWidth=2.8;ctx.strokeStyle="#c6af82";ctx.stroke();ctx.restore();
      });
    });
  }
  function ccsTurtleMesh(){
    const root=new J(), body=new J();root.add(body);
    const map=ccsTurtleScutes(), armor=new X({map,bumpMap:map,bumpScale:.026,roughness:.58});
    const tan=Ae(0xb8a478,.74), olive=Ae(0x7f8860,.75), edge=Ae(0x8a7448,.7), scale=Ae(0x545e43,.82);
    const shellGeo=new we(1,32,18,0,Math.PI*2,0,Math.PI/2), pos=shellGeo.attributes.position, uv=shellGeo.attributes.uv;
    for(let i=0;i<pos.count;i++){
      const x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i);
      pos.setXYZ(i,x*.422*(.87+z*.17)*(1-.16*Math.max(0,-z)**2),y*.226*(1+.14*z),z*.51);uv.setXY(i,.5+x*.48,.5+z*.49);
    }
    shellGeo.computeVertexNormals();
    ccsAnimalMesh(body,shellGeo,armor,0,.131,-.041);
    ccsAnimalOval(body,tan,[0,.118,-.042],[.356,.065,.449]);
    const lip=[];
    for(let j=0;j<=48;j++){
      const a=j*Math.PI/24,z=Math.sin(a);
      lip.push([Math.cos(a)*.422*(.87+z*.17)*(1-.16*Math.max(0,-z)**2),.132,z*.51-.041]);
    }
    ccsDesignTube(body,lip,.012,edge);
    ccsAnimalOval(body,olive,[0,.095,-.489],[.047,.038,.068]);
    const head=new J();head.position.set(0,.122,.335);body.add(head);
    ccsCoastProfile(head,olive,[[-.035,0,.03,.03],[.015,0,.080,.064],[.105,.004,.070,.057],[.156,.017,.087,.071],[.215,.024,.095,.076],[.26,.016,.076,.055],[.303,.001,.045,.036],[.317,-.012,.003,.008]]);
    ccsCoastProfile(head,tan,[[.184,-.019,.049,.028],[.24,-.028,.074,.032],[.286,-.020,.053,.020],[.311,-.018,.006,.005]]);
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
      const fin=ccsAnimalFin(limb,olive,p,0,.028);
      fin.scale.x=front?1.30:.90;fin.rotation.z=side*(front?.17:.10);
      const shoulder=ccsAnimalOval(limb,olive,[side*.076,.004,.016],[.119,.046,.075]);
      shoulder.rotation.y=side*.22;
      for(let i=0;i<(front?6:4);i++)ccsAnimalOval(limb,scale,[side*(.075+i*.046),.009,-.027+Math.sin(i*4)*.038],[.023,.003,.021]).rotation.y=side*.39;
      fl.push({side,front,limb});
    }
    root.scale.setScalar(1.12);root.userData.crawl={body,head,fl};return root;
  }
  function ccsTurtlePose(t,dt,time,moving,wet){
    if(t.g.userData.uploadedTurtle)return ccsUploadedTurtlePose(t,dt,time,moving,wet);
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

  // Sea turtle low poly by C.J..Goldman (CC BY 4.0). Geometry and UVs from the supplied GLB.
  // The source has no skeleton; deform the flippers with a feathered shoulder joint.
  function ccsUploadedTurtle(asset){
    const root=new J(), body=new J(), model=asset.scene.clone(true);
    const oriented=new J();model.rotation.y=Math.PI;oriented.add(model);
    const bounds=new mt().setFromObject(oriented,true), center=bounds.getCenter(new H());
    const scale=1.44/Math.max(...bounds.getSize(new H()).toArray());
    const limbs=[];
    oriented.updateMatrixWorld(true);
    oriented.traverse(mesh=>{
      if(!mesh.isMesh)return;
      const geo=mesh.geometry.clone();geo.applyMatrix4(mesh.matrixWorld);
      geo.translate(-center.x,-bounds.min.y,-center.z);geo.scale(scale,scale,scale);
      const part=new R(geo,mesh.material);
      part.castShadow=true;part.frustumCulled=false;body.add(part);
      if(/turt lp arms down/i.test(mesh.name.replaceAll("_"," "))){
        const pos=geo.getAttribute("position"), rest=pos.array.slice(), weights=new Float32Array(pos.count);
        for(let i=0;i<pos.count;i++){
          const x=Math.abs(pos.getX(i)),z=pos.getZ(i);
          const reach=Math.max(0,Math.min(1,(x-(z>0?.24:.20))/(z>0?.36:.26)));
          weights[i]=reach*reach*(3-2*reach);
        }
        limbs.push({geo,pos,rest,weights});
      }
    });
    root.add(body);root.userData.uploadedTurtle={body,limbs};return root;
  }
  function ccsUploadedTurtlePose(t,dt,time,moving,wet){
    const {body,limbs}=t.g.userData.uploadedTurtle;
    if((t.deformWait??0)>0){t.deformWait-=dt;t.deformDt=(t.deformDt??0)+dt;return;}
    dt+=t.deformDt??0;t.deformDt=0;
    t.deformWait=Le[0]?.pos.distanceToSquared(t.p)>900?.16:.029;
    const strength=t.stroke=(t.stroke??0)+((moving?1:0)-(t.stroke??0))*(1-Math.exp(-dt*4));
    const beat=time*(wet?2.9:5.6)+t.seed;
    body.position.y=.012*strength*Math.sin(beat*2);
    body.rotation.z=.036*strength*Math.sin(beat);
    body.rotation.x=.025*strength*Math.cos(beat)-.075*(t.greet>0);
    const stroke=[];
    for(const side of [-1,1])for(const front of [false,true]){
      const phase=beat+(front?0:2.4)+(wet||side>0?0:Math.PI);
      stroke.push({lift:Math.cos(phase)*strength*(wet?.29:.11),sweep:Math.sin(phase)*strength*(front?.142:.075)});
    }
    for(const {geo,pos,rest,weights} of limbs){
      for(let i=0;i<weights.length;i++){
        const k=i*3,x=rest[k],y=rest[k+1],z=rest[k+2],w=weights[i];
        if(w===0)continue;
        const motion=stroke[(x>0?2:0)+(z>0?1:0)];
        pos.setXYZ(i,x*(1-.075*w*Math.abs(motion.sweep)),Math.max(.008,y+w*motion.lift),z+w*motion.sweep);
      }
      pos.needsUpdate=true;if(((t.nrmK=(t.nrmK??0)+1)&3)===0)geo.computeVertexNormals();   // v330: คำนวณแสงผิวใหม่ทุก 4 รอบ (เดิมทุกรอบ หนักสุดใน CPU)
    }
  }
