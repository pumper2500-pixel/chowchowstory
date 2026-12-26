  // A separate hall shares the game's renderer. Build it only at the first entry.
  let ringHall=null,ringRun=null;
  function makeRingHall(){
    const scene=new pc(),cam=new Tn(43,1,.04,65),fixed=new J();
    scene.background=new ae(0x231734);scene.add(fixed);
    const wine=0x771129,red=0xb11930,gold=0xf1b951,navy=0x191a32,cream=0xffecc7,teal=0x136e72;
    const cube=new ee(1,1,1),ball=new we(1,14,10),cyl=new re(1,1,1,64),ring=new vt(1,.068,8,36);
    const warm=new be({color:0xffe9a8,toneMapped:false}),solid=new X({roughness:.68});
    const brass=new X({roughness:.28,metalness:.34});
    const batches=new Map(),dummy=new J();
    function part(g,c,x,y,z,w,h,d,rz=0,ry=0){
      const mat=c===warm?warm:c===gold?brass:solid;
      const key=g.uuid+mat.uuid;
      if(!batches.has(key))batches.set(key,{g,mat,rows:[]});
      dummy.position.set(x,y,z);dummy.scale.set(w,h,d);dummy.rotation.set(0,ry,rz);dummy.updateMatrix();
      batches.get(key).rows.push([dummy.matrix.clone(),new ae(c===warm?0xffffff:c)]);
    }
    const box=(...args)=>part(cube,...args),orb=(...args)=>part(ball,...args),rod=(...args)=>part(cyl,...args);
    function placard(text,w,h,x,y,z,bg,fg,sz=68){
      const map=ccsCvTex(768,192,(c,W,H)=>{
        c.fillStyle=bg;c.fillRect(0,0,W,H);c.lineWidth=6;c.strokeStyle="#edbf69";c.strokeRect(8,8,W-16,H-16);
        c.textAlign="center";c.textBaseline="middle";c.fillStyle=fg;c.font="bold "+sz+"px Georgia, serif";c.fillText(text,W/2,H/2+3,W-48);
      });
      const m=new R(new Te(w,h),new be({map,toneMapped:false}));m.position.set(x,y,z);scene.add(m);return m;
    }
    // Walnut parquet, a brass-edged T runway and a circular presentation mark.
    box(0x482a2b,0,-.55,1,28,.25,27);
    for(let k=-8;k<=8;k++)box(k%2?0x663a34:0x71463b,k*.85,-.416,1,.842,.018,20);
    box(navy,0,-.23,-2.58,10,.4,3.9);
    box(gold,0,-.045,-2.58,10.06,.055,3.95);
    box(wine,0,-.022,-2.58,10,.035,3.9);
    box(navy,0,-.23,1,3.2,.39,5.5);
    box(gold,0,-.041,1,3.24,.045,5.5);
    box(red,0,-.014,.16,3.12,.028,7.11);
    for(const sign of [-1,1]){
      box(gold,sign*1.44,.002,.17,.03,.006,7.02);
      for(let i=0;i<10;i++)orb(warm,sign*1.59,-.14,-.5+i*.44,.048,.048,.048);
    }
    rod(navy,0,-.22,2.41,1.94,.38,1.94);
    rod(gold,0,-.02,2.41,1.95,.035,1.95);
    const embroidery=ccsCvTex(1536,1536,c=>{
      c.translate(768,768);
      c.fillStyle="#96122b";c.fillRect(-768,-768,1536,1536);
      c.fillStyle="#ba2134";c.beginPath();c.arc(0,0,430,0,Math.PI*2);c.fill();
      const thread=c.createLinearGradient(-560,-700,520,740);
      ["#c38835","#ffe99a","#e3ad4e","#ffe6a0","#c38031"].forEach((v,i)=>thread.addColorStop(i/4,v));
      c.fillStyle=c.strokeStyle=thread;c.lineCap="round";
      for(const [radius,width] of [[425,13],[446,3],[646,16],[670,3],[752,5]]){
        c.lineWidth=width;c.beginPath();c.arc(0,0,radius,0,Math.PI*2);c.stroke();
      }
      for(let j=0;j<12;j++){
        c.save();c.translate(0,544);c.beginPath();
        for(let i=0;i<10;i++){
          const a=i*Math.PI/5,r=(i%2?28:65)*(j%3?.58:1);
          c.lineTo(Math.sin(a)*r,Math.cos(a)*r);
        }
        c.closePath();c.fill();c.restore();
        c.rotate(Math.PI/12);c.lineWidth=9;
        for(const side of [-1,1]){
          c.save();c.translate(0,544);c.scale(side,1);c.beginPath();c.moveTo(0,0);
          c.bezierCurveTo(24,-52,95,-42,81,0);c.bezierCurveTo(68,27,40,7,57,-5);c.stroke();
          c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(15,6,25,30);c.quadraticCurveTo(0,27,0,0);c.fill();c.restore();
        }
        c.rotate(Math.PI/12);
      }
      for(let i=0;i<88000;i++){c.fillStyle=i%2?"#ffffff19":"#20001624";c.fillRect(Math.random()*1536-768,Math.random()*1536-768,2,2)}
    });
    const disc=new Te(2,2,40,40),p=disc.attributes.position;
    for(let i=0;i<p.count;i++){
      const a=p.getX(i),b=p.getY(i),x=a*Math.sqrt(1-b*b/2),y=b*Math.sqrt(1-a*a/2);
      p.setXYZ(i,x*1.91,y*1.91,0);disc.attributes.uv.setXY(i,.5+x*.5,.5+y*.5);
    }
    const rug=new R(disc,new X({map:embroidery,roughness:.96}));
    rug.rotation.x=-Math.PI/2;rug.position.set(0,.024,2.41);scene.add(rug);
    for(let k=-8;k<=8;k++){
      const a=k*.175;
      box(gold,1.94*Math.sin(a),-.195,2.41+1.94*Math.cos(a),.132,.132,.024,Math.PI/4,a);
    }


    // Velvet folds, gold proscenium and the club crest.
    box(navy,0,3,-5.35,26,8,.25);
    for(let k=-35;k<=35;k++)rod(k%2?wine:0x661233,k*.29,3,-4.97,.21,7,.19);
    box(navy,0,2.65,-4.58,6.44,5.4,.22);
    for(const sign of [-1,1]){
      for(let k=0;k<3;k++)box(gold,sign*(3.11+k*.11),2.5,-4.39,.037,5.68,.05);
      for(let k=0;k<18;k++)orb(warm,sign*3.55,.17+k*.29,-4.52,.06,.06,.06);
      for(let j=0;j<7;j++){
        const x=sign*(5.84+j*.115),color=j%2?0x650816:0x99172a;
        rod(color,x-sign*(.55-j*.076),3.5,-4.11+j*.062,.19,4.15,.183,sign*(.55-j*.076)*.57);
        rod(color,x-sign*.13,.73,-4.11+j*.062,.17,1.72,.195,-sign*.18);
      }
      for(let k=0;k<3;k++)box(gold,sign*6.17,1.56+.034*k,-3.51,1.12,.026,.06,sign*.18);
      rod(gold,sign*5.72,1.25,-3.48,.016,.54,.016);
      orb(gold,sign*5.72,1.05,-3.48,.072,.15,.072);
      for(let k=0;k<3;k++){
        const x=sign*(4.09+k*.5);
        rod(gold,x,.96,-3.7,.014,2,.014);
        for(const side of [-1,1]){
          rod(gold,x+side*.09,2.22,-3.66,.007,1.1,.007,-side*.17);
          orb(gold,x+side*.06,1.69,-3.65,.065,.028,.032,side*.53);
          box(gold,x+side*.044,1.6,-3.64,.02,.18,.015,side*.38);
        }
        for(let b=0;b<3;b++)orb([gold,red,cream][(b+k)%3],x+(b-1)*.16,2.78+.29*Math.sin(k*2+b),-3.67+b*.12,.185,.24,.18);
      }
      for(let k=0;k<12;k++){
        const z=-4+k*.82;
        box(navy,sign*7.4,3,z,.35,7,.85);
        box(k%2?gold:warm,sign*7.18,2,z,.07,4,.065);
      }
    }
    box(gold,0,2.88,-4.37,5.84,1.16,.13);
    box(0x731629,0,2.88,-4.29,5.76,1.09,.055);
    placard("CHOW CHOW  •  BEST IN SHOW",5.44,.81,0,2.88,-4.24,"#201e37","#ffdc86",54);
    for(const side of [-1,1]){
      for(let i=-11;i<=11;i++)orb(warm,i*.25,2.88+side*.475,-4.2,.044,.044,.044);
      for(let j=-2;j<=2;j++)orb(warm,side*2.79,2.88+j*.167,-4.2,.042,.042,.042);
      for(let k=0;k<4;k++){
        const r=.065+.016*k;
        part(ring,gold,side*(.13+k*.21),2.17+.026*k,-4.26,r,r,.15);
        part(ring,gold,side*(.69+k*.22),3.53+.035*k,-4.26,r,r,.15);
      }
    }
    part(ring,gold,0,4,-4.34,.61,.61,.61);
    orb(gold,0,3.89,-4.29,.26,.18,.05);
    for(let k=0;k<4;k++)orb(gold,(k-1.5)*.165,4.07+.13*Math.sin(k*Math.PI/3),-4.29,.074,.104,.04);
    const judges=[],fans=[];
    function resident(seed,x,y,z,height,angle,official){
      const outfit=mr()?Hh(seed,official):null;
      if(official&&outfit){
        outfit[0]="Body_"+["10","12","09"][judges.length];
        outfit[1]="Ears_"+["10","12","09"][judges.length];
        outfit[2]=outfit[2].split("_")[0]+"_Emotion_Happy_01";
        for(let j=outfit.length-1;j>=3;j--)if(/^(Hat|Glasses|Headphones|Mustache|Beard)_/.test(outfit[j]))outfit.splice(j,1);
      }
      if(!official&&outfit&&/_Emotion_/.test(outfit[2]))outfit[2]=outfit[2].split("_")[0]+"_Emotion_Happy_0"+(seed%3?1:2);   // v351: ผู้ชมหน้ายิ้มทุกคน (เดิมบางคนหน้าบึ้ง/เศร้า)
      const rig=mr()?Zr(outfit,height):Ic(Sh[seed%Sh.length]);
      if(!rig.person)rig.root.scale.multiplyScalar(height/(rig.height||1.8));
      rig.root.position.set(x,y,z);rig.root.rotation.y=angle;
      scene.add(rig.root);
      if(!official)Ah(rig,"happy");
      return rig;
    }
    for(let k=0;k<3;k++){
      const x=(k-1)*1.58;
      const judge=resident([19,27,48][k],x,.24,-3.24,1.79,-x*.055,true);
      box(navy,x,.49,-2.69,1.55,.97,.73);box(gold,x,.971,-2.69,1.55,.066,.77);
      for(const side of [-1,1]){
        box(gold,x+side*.714,.47,-2.315,.014,.79,.02);
        box(gold,x,.47+side*.393,-2.315,1.44,.017,.02);
        for(const t of [-1,1])part(ring,gold,x+side*.669,.47+t*.345,-2.294,.045,.045,.09);
      }
      box(0x96632e,x,.054,-2.31,1.53,.086,.055);
      box(cream,x+.43,1.01,-2.57,.37,.009,.24,0,.12);
      placard(["STYLE","FORM","CHARM"][k],1.21,.31,x,.61,-2.31,"#173d49","#ffe5a1",93);
      const card=placard("10",.67,.43,x+.47,.55,-2.41,"#ffefca","#792444",135);
      const signGroup=new J(),handle=new R(new re(.021,.021,.60,10),new X({color:0x965127}));
      signGroup.visible=false;handle.position.y=.18;card.position.set(0,.593,.012);card.rotation.z=-.34;
      const edge=new R(new ee(.716,.477,.027),brass.clone());edge.material.color.setHex(gold);edge.position.set(0,.593,-.009);edge.rotation.z=-.34;
      signGroup.add(handle,edge,card);scene.add(signGroup);
      const arm=judge.bones?.RightArm?.b,fore=judge.bones?.RightForeArm?.b;
      const hand=judge.root.getObjectByName("RightHand"),grip=judge.root.getObjectByName("RightHandProp")||hand;
      const q=new At(),axis=new H(),direction=new H();
      function aim(bone,end,x,y,z){
        bone.parent.getWorldQuaternion(q).invert();
        direction.set(x,y,z).normalize().applyQuaternion(q);
        axis.copy(end.position).normalize().applyQuaternion(bone.quaternion);
        bone.quaternion.premultiply(q.setFromUnitVectors(axis,direction));
      }
      judges.push({judge,card,grip,signGroup,arm,fore,hand,aim});
    }
    for(const sign of [-1,1]){
      for(let k=0;k<6;k++){
        const z=-.57+k*.82;
        for(let row=0;row<2;row++){
          const x=sign*(2.85+row*1.05+.1*Math.sin(k*3));
          fans.push(resident(601+fans.length*11,x,-.405+row*.32,z,1.17+.065*(k%3),-sign*(1.15+k*.11),false));
        }
      }
      box(navy,sign*3.91,-.27,1.59,1.08,.46,5.37);
      for(let k=0;k<5;k++){
        const z=-.73+k*1.35;
        rod(gold,sign*2.21,-.015,z,.035,.78,.035);orb(gold,sign*2.21,.4,z,.083,.083,.083);
        rod(gold,sign*2.21,-.38,z,.135,.046,.135);
        rod(gold,sign*2.21,.323,z,.068,.028,.068);
        if(k<4)for(let b=0;b<32;b++){
          const u=(b+.5)/32;
          orb(b%2?red:0x931225,sign*2.21,.33-.18*Math.sin(u*Math.PI),z+1.35*u,.034,.036,.042);
        }
      }
    }
    for(const {g,mat,rows} of batches.values()){
      const im=new di(g,mat,rows.length);
      rows.forEach(([m,c],i)=>{im.setMatrixAt(i,m);im.setColorAt(i,c)});fixed.add(im);
    }
    // Soft light shafts use one shared gradient texture.
    const shaft=ccsCvTex(128,256,c=>{
      for(let i=0;i<256;i++){
        const w=20+i*.17,g=c.createLinearGradient(64-w,0,64+w,0);
        g.addColorStop(0,"#ffbd6500");g.addColorStop(.5,"#ffda8c");g.addColorStop(1,"#ffbd6500");
        c.globalAlpha=.24*(1-i/256);c.fillStyle=g;c.fillRect(0,i,128,1);
      }
    });
    for(const side of [-1,1]){
      const beam=new R(new Te(2.2,5),new be({map:shaft,transparent:true,depthWrite:false}));
      beam.position.set(side*3.75,2.45,-1.93);beam.rotation.z=-side*.42;scene.add(beam);
    }
    const shadow=new R(new we(1,22,10),new be({color:0x330e25,transparent:true,opacity:.35,depthWrite:false}));
    shadow.scale.set(.48,.006,.61);scene.add(shadow);
    const key=new hr(0xffebc5,2.45),rim=new hr(0xffbb68,1.65);
    key.position.set(-2,5,4);rim.position.set(2,2,-4);
    scene.add(key,rim,new Tc(0xfff5fb,0xd9978b,1.55));
    const confetti=new di(cube,solid,110);
    for(let i=0;i<110;i++)confetti.setColorAt(i,new ae([gold,red,teal,cream][i%4]));
    confetti.frustumCulled=false;scene.add(confetti);
    return {scene,cam,judges,fans,shadow,confetti,dummy};
  }

  function ringNear(){
    const p=Le[0]?.pos;
    return !!p&&!Se&&!ho&&!ccsRide&&!ccsCoaster?.riding&&!j.sleeping&&!ccsLookout&&ccsTROpen()&&Math.hypot(p.x+14.2,p.z-16.3)<2.1;
  }
  // v351: ผู้ชมปรบมือจริง — แต่ละคนเริ่มไม่พร้อมกัน จังหวะ ความแรง ท่ามือไม่เหมือนกัน บางคนยกมือปรบเหนือหัว บางคนชูแขนเชียร์
  // วัดหัวจริงของแต่ละคน (รวมผม/หมวก) เป็นทรงรีในพิกัดกระดูกหัว → ใช้กันมือจมเข้าหน้า
  function ringHead(fan,B){
    fan.root.updateMatrixWorld(true);   // ให้โครงกระดูกและผิวตรงกันก่อนวัด
    const mn=new H(9,9,9),mx=new H(-9,-9,-9),v=new H(),hy=B.Head.getWorldPosition(new H()).y+.02*(fan.root.scale.y||1),inv=B.Head.matrixWorld.clone().invert();
    fan.root.traverse(o=>{
      if(!o.isMesh||!o.visible||!o.geometry?.attributes.position)return;const g=o.geometry.attributes.position,st=Math.max(1,Math.floor(g.count/500));
      for(let k=0;k<g.count;k+=st){v.fromBufferAttribute(g,k);o.isSkinnedMesh&&o.applyBoneTransform(k,v);v.applyMatrix4(o.matrixWorld);if(v.y<hy)continue;v.applyMatrix4(inv);mn.min(v);mx.max(v)}
    });
    return{c:mn.clone().add(mx).multiplyScalar(.5),r:mx.clone().sub(mn).multiplyScalar(.5)};
  }
  // ดันจุดออกจากทรงรีของหัว (เผื่อความหนามือ) คืนค่า true ถ้าต้องดัน
  function ringOut(p,B,E,pad){
    const T=ringOut.v??={q:new H(),m:new Oe(),s:new H()},q=T.q.copy(p).applyMatrix4(T.m.copy(B.Head.matrixWorld).invert()).sub(E.c),k=pad/T.s.setFromMatrixScale(B.Head.matrixWorld).x;
    const x=q.x/(E.r.x+k),y=q.y/(E.r.y+k),z=q.z/(E.r.z+k),l=Math.hypot(x,y,z);if(l>=1)return false;
    q.multiplyScalar(1/Math.max(l,.05)).add(E.c).applyMatrix4(B.Head.matrixWorld);p.copy(q);return true;
  }
  function ringFans(h,r,dt,final){
    const T=ringFans.v??={s:new H(),e:new H(),c:new H(),f:new H(),u:new H(0,1,0),rt:new H(),q:new At(),t:new H(),p:new H()};
    // ช่วงปรบมือ: ต้อนรับ / หลังแต่ละท่า (แรงตามคะแนน) / ประกาศผล
    const last=r.scores[r.scores.length-1]??0,on=final?(r.elapsed<7.5?1:0):r.phase==="walk"?.8:r.phase==="pose"?(last?.45+.055*last:.12):0;
    const big=final&&r.cash>0?1:0;
    h.fans.forEach((fan,i)=>{
      const F=fan.clap??=(()=>{const q=(k)=>{const v=Math.sin(i*91.7+k*47.3)*43758.5;return v-Math.floor(v)};return{hz:3.1+1.7*q(1),ph:q(2)*6.28,w:0,wait:.05+.55*q(3),amp:.75+.5*q(4),h:q(5)*.22-.06,tilt:q(6)*.7-.35,keen:q(7),stl:q(8),t:q(9)*20,up:0,look:q(10)*2-1}})();
      const keen=F.keen<on*1.15?1:0;F.t+=dt;
      if(keen&&!F.k0){F.k0=1;F.del=F.wait}if(!keen&&F.k0){F.k0=0;F.del=F.wait*1.6}F.del=(F.del??0)-dt;
      const tw=F.del>0?(F.k0?0:1)*(F.w>.02?1:0):F.k0?1:0;F.w+=(tw-F.w)*Math.min(1,dt*(tw?7:3.2));
      const cheer=big&&F.stl>.72&&r.elapsed>.5?1:0,over=big&&F.stl<.45||on>.95&&F.stl<.2?1:0;F.up+=((over?1:0)-F.up)*Math.min(1,dt*3.5);
      fan.person?.mixer.update(dt*(.75+.3*F.w));fan.face?.update(dt);
      const beat=F.t*F.hz*(1+.08*Math.sin(F.t*.9+F.ph))+F.ph,hop=big*F.w*(F.stl>.5?1:.35);
      fan.body.position.y=.055*hop*Math.abs(Math.sin(F.t*(2.6+F.keen*1.3)+F.ph))+.006*F.w*Math.abs(Math.sin(beat*Math.PI));
      fan.body.rotation.z=.022*Math.sin(F.t*1.1+F.ph)+.05*F.w*Math.sin(F.t*(1.4+F.stl)+F.ph*2);
      fan.body.rotation.y=.06*F.look*Math.sin(F.t*.5+F.ph);
      const B=fan.bones?ccsBandFind(fan):null;if(!B?.LeftArm||!B.RightArm)return;
      F.rest??=[B.LeftArm,B.LeftForeArm,B.RightArm,B.RightForeArm].map(b=>[b,b.quaternion.clone()]);
      if(F.w<.01){if(F.dirty){for(const [b,q] of F.rest)b.quaternion.copy(q);F.dirty=0}return}
      for(const [b,q] of F.rest)b.quaternion.copy(q);F.dirty=1;
      fan.root.updateWorldMatrix(true,true);
      B.LeftArm.getWorldPosition(T.s);B.RightArm.getWorldPosition(T.e);T.rt.copy(T.e).sub(T.s);const sw=T.rt.length();T.rt.normalize();T.c.copy(T.s).add(T.e).multiplyScalar(.5);
      B.LeftForeArm.getWorldPosition(T.p);const L=T.p.distanceTo(T.s),hd=B.LeftHandProp??B.LeftHand,L2=hd.getWorldPosition(T.t).distanceTo(T.p),A=L+L2;
      fan.root.getWorldQuaternion(T.q);T.f.set(0,0,1).applyQuaternion(T.q);
      // ระยะห่างฝ่ามือ: เปิดออกช้า ปิดเร็ว แล้วกระทบ
      const f=beat-Math.floor(beat),op=f<.62?Math.sin(f/.62*Math.PI/2):Math.cos((f-.62)/.38*Math.PI/2)**1.6,gap=A*(.045+.34*op*F.amp),up=F.up;
      // v351: หัวใหญ่แขนสั้น ยกปรบเหนือหัวไม่ถึง (มือจมหน้า) → ปรบสูงระดับคางโดยยื่นมือออกไปข้างหน้าหน้าแทน
      F.head??=ringHead(fan,B);
      T.c.addScaledVector(T.f,A*(.66+.24*up)).addScaledVector(T.u,A*(-.20+F.h*(1-up)+up*.24+.05*(1-op)));
      for(const sd of [-1,1]){
        const side=sd<0?"Left":"Right";
        if(cheer){   // ชูแขนกางออกด้านข้างโบกเชียร์ (พ้นหัวและผม)
          T.t.copy(sd<0?T.s:T.e).addScaledVector(T.rt,sd*A*(.80+.07*Math.sin(F.t*5.2+F.ph+sd*1.3))).addScaledVector(T.u,A*(.40+.17*Math.sin(F.t*6.4+F.ph+sd*.8))).addScaledVector(T.f,A*(.22+.08*Math.sin(F.t*4.1+F.ph)));
        }else T.t.copy(T.c).addScaledVector(T.rt,sd*gap*.5).addScaledVector(T.u,sd*gap*F.tilt*.5+(sd>0?A*.03:0)).addScaledVector(T.f,sd*A*.02);
        // กันมือเข้าหัว: ดันออก ถ้าเกินระยะแขนก็ลดมือลงจนพ้น
        const sh=sd<0?T.s:T.e;for(let n=0;n<5;n++){if(!ringOut(T.t,B,F.head,A*.22))break;const d=T.t.distanceTo(sh);if(d>A*.97){T.t.sub(sh).multiplyScalar(A*.97/d).add(sh);T.t.y-=A*.10}}
        T.p.copy(T.rt).multiplyScalar(sd*(cheer?.35:.9)).addScaledVector(T.u,cheer?-1:-.85).addScaledVector(T.f,-.1).normalize();
        ccsBandArm(fan,side,T.t,T.p,F.w);
      }
    });
  }
  // v351: เสียงปรบมือสังเคราะห์จากผู้ชม 150 คน (แต่ละคนมือคนละเสียง จังหวะตัวเอง ตำแหน่งซ้ายขวา) + ก้องในฮอลล์
  function ringClapBuf(a,people,sec,seed){
    const sr=a.sampleRate,N=Math.floor(sr*sec),bf=a.createBuffer(2,N,sr),Lc2=bf.getChannelData(0),Rc=bf.getChannelData(1);let s=seed;const rn=()=>((s=(s*16807)%2147483647)/2147483647);
    for(let p=0;p<people;p++){
      const hz=2.9+2*rn(),pan=rn(),dist=.35+.65*rn(),gl=Math.sqrt(1-pan)*dist,gr=Math.sqrt(pan)*dist,f1=620+1500*rn()**1.4,f2=f1*(1.7+.9*rn()),len=Math.floor(sr*(.011+.016*rn())),dl=Math.floor((pan-.5)*sr*.0012);
      const w1=2*Math.PI*f1/sr,w2=2*Math.PI*f2/sr,r1=.968+.018*rn(),r2=.955+.02*rn();
      for(let t=rn()/hz;t<sec;t+=(1/hz)*(1+.10*(rn()-.5))){
        const o=Math.floor(t*sr),am=.6+.5*rn();let y1=0,y2=0,z1=0,z2=0;
        for(let i=0;i<len*3;i++){
          const x=i<len?(rn()*2-1)*Math.exp(-i/(len*.22)):0,y=x+2*r1*Math.cos(w1)*y1-r1*r1*y2,zz2=x+2*r2*Math.cos(w2)*z1-r2*r2*z2;y2=y1;y1=y;z2=z1;z1=zz2;
          const v=(y*.10+zz2*.06+x*.35)*am,q=(o+i)%N;Lc2[q]+=v*gl;Rc[(q+dl+N)%N]+=v*gr;
        }
      }
    }
    let m=0;for(let i=0;i<N;i++)m=Math.max(m,Math.abs(Lc2[i]),Math.abs(Rc[i]));const g=.9/m;for(let i=0;i<N;i++){Lc2[i]*=g;Rc[i]*=g}
    return bf;
  }
  function ringClapInit(a){
    if(ringCrowd.full)return;
    ringCrowd.full=ringClapBuf(a,150,3.2,4711);ringCrowd.few=ringClapBuf(a,16,4.1,911);
    const sr=a.sampleRate,n=Math.floor(sr*1.5),ir=a.createBuffer(2,n,sr);
    for(let c=0;c<2;c++){const d=ir.getChannelData(c);let lp=0;for(let i=0;i<n;i++){const t=i/sr,x=(Math.random()*2-1)*Math.exp(-t*4.6)*(t<.012?0:1);lp+=(x-lp)*(.75-.45*Math.min(1,t));d[i]=lp}}
    ringCrowd.ir=ir;
  }
  // v337: เสียงผู้ชมในงานประกวด — ปรบมือดัง ๆ (ตบมือซ้อนกันหนาแน่น กระจายซ้ายขวา) + เสียงเชียร์ "เย้/วู้"
  function ringCrowd(sec=2.5,vol=1,cheer=0){
    const a=_i();if(!a||z.sound===!1)return;
    const sr=a.sampleRate,len=Math.floor(sr*.04);
    if(!ringCrowd.buf){
      ringCrowd.buf=[0,1,2].map(()=>{const bf=a.createBuffer(1,len,sr),d=bf.getChannelData(0);for(let i=0;i<len;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/len,6+Math.random()*4);return bf});
      const nb=a.createBuffer(1,sr*2,sr),nd=nb.getChannelData(0);for(let i=0;i<nd.length;i++)nd[i]=Math.random()*2-1;ringCrowd.noise=nb;
    }
    const t0=a.currentTime+.02,out=a.createGain(),comp=a.createDynamicsCompressor();
    out.gain.value=.55*vol;out.connect(comp);comp.connect(a.destination);
    ringClapInit(a);
    {   // v351: ฝูงชนเต็มฮอลล์ ค่อย ๆ ดังขึ้น แล้วซาลงเหลือไม่กี่คน
      const wet=a.createConvolver(),wg=a.createGain(),dry=a.createGain(),L=Math.min(1.7,.95*vol);wet.buffer=ringCrowd.ir;wg.gain.value=.50;dry.gain.value=1;dry.connect(comp);dry.connect(wet);wet.connect(wg);wg.connect(comp);
      const go=(buf,pts,rate)=>{const src=a.createBufferSource(),g=a.createGain();src.buffer=buf;src.loop=!0;src.playbackRate.value=rate;g.gain.setValueAtTime(.0001,t0);for(const [t,v] of pts)g.gain.linearRampToValueAtTime(v,t0+t);src.connect(g);g.connect(dry);src.start(t0,Math.random()*2);src.stop(t0+sec+1.6)};
      go(ringCrowd.full,[[.10,L*.22],[.55,L],[sec*.68,L*.92],[sec,.12*L],[sec+.35,.0001]],.97+Math.random()*.06);
      cheer>.6&&go(ringCrowd.full,[[.3,L*.2],[1.1,L*.8],[sec*.7,L*.7],[sec,.0001]],1.13);
      go(ringCrowd.few,[[.08,L*.55],[.6,L*.3],[sec*.7,L*.35],[sec+.2,L*.32],[sec+1.4,.0001]],1);
      if(cheer>1)for(let i=0;i<4;i++){const o=a.createOscillator(),g=a.createGain(),st=t0+.5+Math.random()*sec*.6,f0=1700+Math.random()*700;o.frequency.setValueAtTime(f0,st);o.frequency.linearRampToValueAtTime(f0*1.5,st+.16);o.frequency.linearRampToValueAtTime(f0*1.05,st+.5);g.gain.setValueAtTime(0,st);g.gain.linearRampToValueAtTime(.035,st+.05);g.gain.linearRampToValueAtTime(0,st+.55);o.connect(g);g.connect(dry);o.start(st);o.stop(st+.6)}
    }
    const n=0;   // เดิมสุ่มเสียงทีละแปะ
    for(let i=0;i<n;i++){
      const tt=Math.random()*sec,u=tt/sec,env=Math.min(1,u*6)*Math.pow(1-u,.8),src=a.createBufferSource(),bp=a.createBiquadFilter(),g=a.createGain(),pn=a.createStereoPanner?a.createStereoPanner():null;
      src.buffer=ringCrowd.buf[i%3];bp.type="bandpass";bp.frequency.value=700+Math.random()*2600;bp.Q.value=.7+Math.random()*.8;
      g.gain.value=(.3+Math.random()*.7)*env;src.playbackRate.value=.85+Math.random()*.35;
      src.connect(bp);bp.connect(g);if(pn){pn.pan.value=Math.random()*1.8-.9;g.connect(pn);pn.connect(out)}else g.connect(out);
      src.start(t0+tt);
    }
    const hum=a.createBufferSource(),hf=a.createBiquadFilter(),hg=a.createGain();
    hum.buffer=ringCrowd.noise;hum.loop=!0;hf.type="bandpass";hf.frequency.value=650;hf.Q.value=.6;
    hg.gain.setValueAtTime(0,t0);hg.gain.linearRampToValueAtTime(.12*(1+cheer),t0+.25);hg.gain.linearRampToValueAtTime(.0001,t0+sec+.4);
    hum.connect(hf);hf.connect(hg);hg.connect(out);hum.start(t0);hum.stop(t0+sec+.5);
    for(let i=0;i<Math.round(cheer*9);i++){
      const st=t0+Math.random()*Math.min(1.2,sec*.5),d=.5+Math.random()*.6,f0=260+Math.random()*320,o=a.createOscillator(),vib=a.createOscillator(),vg=a.createGain(),f1=a.createBiquadFilter(),f2=a.createBiquadFilter(),g=a.createGain(),pn=a.createStereoPanner?a.createStereoPanner():null;
      o.type="sawtooth";o.frequency.setValueAtTime(f0,st);o.frequency.linearRampToValueAtTime(f0*1.45,st+d*.35);o.frequency.linearRampToValueAtTime(f0*1.1,st+d);
      vib.frequency.value=5+Math.random()*2;vg.gain.value=f0*.025;vib.connect(vg);vg.connect(o.frequency);
      f1.type="bandpass";f1.frequency.value=700+Math.random()*200;f1.Q.value=6;f2.type="bandpass";f2.frequency.value=1150+Math.random()*250;f2.Q.value=7;
      g.gain.setValueAtTime(0,st);g.gain.linearRampToValueAtTime(.05,st+.06);g.gain.linearRampToValueAtTime(.035,st+d*.7);g.gain.linearRampToValueAtTime(0,st+d);
      o.connect(f1);o.connect(f2);f1.connect(g);f2.connect(g);if(pn){pn.pan.value=Math.random()*1.6-.8;g.connect(pn);pn.connect(out)}else g.connect(out);
      o.start(st);vib.start(st);o.stop(st+d+.05);vib.stop(st+d+.05);
    }
  }
  function chowShow(){
    const c=chowClub(),locked=c.last===chowDay();
    chowPage("🏆 Chow Chow · Best in Show",
      '<p>ลงทะเบียนกับพี่ต้นที่ซุ้มสนามฝึก เวลา 08:00–19:00</p><p>8 ท่า · กดตามลำดับในแถบเขียวทีละปุ่ม · เริ่มจับเวลาแล้วออกถือว่าสละสิทธิ์วันนี้</p>'+
      '<p>จังหวะ 80 · ความสะอาด 10 · ความอิ่มและพลังงาน 10</p><p>🥇 93+ รับ 180 · 🥈 82+ รับ 90 · 🥉 70+ รับ 35 เหรียญ</p>'+
      '<p>แชมป์ '+c.cups+' ครั้ง · สถิติ '+(c.best||0)+'/100</p>'+
      (locked?"<p>วันนี้ได้ "+c.score+" คะแนน · พบกันใหม่พรุ่งนี้</p>":ringNear()?chowButton("enter","ลงทะเบียนขึ้นเวที"):"<p>เดินไปที่ซุ้มพี่ต้นก่อนลงทะเบียน</p>")+
      chowButton("home","กลับ"),{home:arenaHub,enter:chowRound});
  }
  // v373: เข้าเวทีประกวดครั้งแรก: ขึ้นจอพาเข้าฮอลล์ทันที สร้างเวทีและให้การ์ดจอเตรียม shader อยู่ข้างหลัง (เดิมค้างนิ่งทั้งจอ)
  function ringWarm(go){
    if(ringWarm.on)return;ringWarm.on=1;qs();ccsMoreClose();
    const el=document.createElement("div");el.style.cssText="position:fixed;inset:0;z-index:9002;display:grid;place-content:center;justify-items:center;gap:8px;background:radial-gradient(#5b2a4f,#1c0d20);color:#ffe9c4;font:700 20px Mitr,sans-serif;transition:opacity .5s";el.innerHTML="<b style='font-size:56px'>🏆</b><span>กำลังพาน้องขึ้นเวที…</span>";document.body.append(el);
    setTimeout(async()=>{
      try{
        await arNext();const h=ringHall??=makeRingHall();await arNext();
        const tg=dn.getRenderTarget(),root=Le[0].rig.root;try{dn.setRenderTarget(null);dn.compile(h.scene,h.cam);dn.compile(root,h.cam,h.scene)}finally{dn.setRenderTarget(tg)}
        await arShaders(6000);ringWarm.ok=1;
      }catch(e){console.error("[ring]",e);ringWarm.ok=1}
      ringWarm.on=0;go();await arNext();await arNext();el.style.opacity=0;setTimeout(()=>el.remove(),600);
    },60);
  }
  function chowRound(){
    if(ringRun||!ringNear()||chowClub().last===chowDay())return;
    if(!ringWarm.ok)return void ringWarm(()=>chowRound());
    const actor=Le[0].rig,root=actor.root;
    const hall=ringHall??=makeRingHall();
    { const ac=_i(); ac&&z.sound!==!1&&ringClapInit(ac); }   // เตรียมเสียงปรบมือไว้ก่อน ไม่ให้กระตุกตอนเดินขึ้นเวที
    const overlay=document.createElement("div");
    overlay.id="showArena";
    overlay.innerHTML=`<style>
      body.inShow #app{position:fixed;inset:0;z-index:9000;background:#241827;pointer-events:none}
      body.inShow #app canvas{width:100%!important;height:100%!important}
      #showArena{position:fixed;inset:0;z-index:9001;display:flex;flex-direction:column;align-items:center;justify-content:space-between;color:#fff7e7;font:600 clamp(14px,2.25vmin,22px) Mitr,sans-serif;text-align:center;padding:2vh;box-sizing:border-box;background:linear-gradient(#13091c88,transparent 19%,transparent 76%,#100817bc)}
      #showArena button{font:inherit;border:2px solid #ffe5a4;border-radius:30px;background:#361930dd;color:white;padding:5px 17px;cursor:pointer}
      #showArena header{display:flex;justify-content:space-between;align-items:center;width:96%;text-shadow:0 2px 3px #220b20}
      #showArena article{width:min(580px,88vw);background:#281329e6;border:1px solid #ffc875;padding:7px 12px;border-radius:19px}
      #showArena #ringHit{background:#ffd166;color:#341537;margin-top:5px;padding:4px 24px}
      #ringMeter{height:12px;border-radius:10px;background:linear-gradient(90deg,#aa6360 35%,#59dda2 35% 65%,#aa6360 65%);position:relative;margin:7px auto;width:90%}
      #ringMeter i{position:absolute;top:-4px;width:5px;height:20px;border-radius:4px;background:#fff;box-shadow:0 0 4px #130811}
    </style><header><span>★ CHOW CHOW · BEST IN SHOW</span><button id="ringLeave">ออก ×</button></header>
    <article><div id="ringCue">ขอต้อนรับข้าวต้มเข้าสู่เวที</div><div id="ringMeter" hidden><i></i></div><div id="ringKeys" hidden><button id="ringA">A</button> <button id="ringX">X</button> <button id="ringY">Y</button></div><button id="ringHit" hidden></button></article>`;
    qs();ccsMoreClose();
    const shellState=[];
    root.traverse(m=>{if(m.userData.ccsShell){shellState.push([m,m.visible]);m.visible=true}});
    ringRun={actor,root,parent:root.parent,position:root.position.clone(),rotation:root.rotation.clone(),visible:root.visible,
      yaw:actor.yaw,pose:actor.pose,gait:actor.gait,shellState,overlay,day:chowDay(),round:0,time:0,phase:"walk",elapsed:0,scores:[],held:true};
    setTimeout(()=>ringRun&&ringCrowd(3,.9,.5),300);   // v337: เดินขึ้นเวที ผู้ชมปรบมือต้อนรับ
    try{
      actor.pose=null;actor.gait=null;actor.yaw=0;
      root.visible=true;root.rotation.set(0,0,0);hall.scene.add(root);
      document.body.append(overlay);document.body.classList.add("inShow");
      const r=ringRun;r.cue=it("ringCue");r.hit=it("ringHit");r.meter=it("ringMeter");r.pin=r.meter.firstElementChild;
      r.keys=it("ringKeys");
      for(const key of "AXY"){
        const b=it("ring"+key);
        b.style.cssText="touch-action:manipulation;min-width:25%;padding:8px;background:"+({A:"#26734d",X:"#205cb3",Y:"#996010"})[key];
        b.onclick=()=>ringPress(key);
      }
      r.hit.onclick=()=>ringPress("A");it("ringLeave").onclick=ringExit;
      for(const event of ["pointerdown","pointerup","touchstart","touchend"])overlay.addEventListener(event,e=>e.stopPropagation());
      window.addEventListener("keydown",ringKey,true);
      ringPhase(r,"walk");ccsChip7("show",overlay);
    }catch(err){ringExit();throw err}
  }
  function ringKey(e){
    if(!ringRun)return;
    e.preventDefault();e.stopImmediatePropagation();
    if(e.repeat)return;
    if(e.key==="Escape")ringExit();
    else if(["Enter"," "].includes(e.key))ringPress("A");
    else if(/^[axy]$/i.test(e.key))ringPress(e.key.toUpperCase());
  }
  function ringExit(){
    const r=ringRun;if(!r)return;
    ringRun=null;window.removeEventListener("keydown",ringKey,true);
    document.body.classList.remove("inShow");r.overlay.remove();
    r.root.removeFromParent();r.parent?.add(r.root);
    r.root.position.copy(r.position);r.root.rotation.copy(r.rotation);r.root.visible=r.visible;
    for(const [m,v] of r.shellState)m.visible=v;
    r.actor.yaw=r.yaw;r.actor.pose=r.pose;r.actor.gait=r.gait;
    ccsGreetingBones(r.actor,0);
    ts.clear();a6[0]=a6[1]=true;
  }
  const ringMoves=[["sit","นั่งโชว์"],["paw","ยกอุ้งเท้า"],["bow","โค้งคำนับ"],["look","มองกรรมการ"],["stand","ยืนสองขา"],["shake","สะบัดขน"],["roll","กลิ้งตัว"],["dance","เต้นปิดเวที"]];
  function ringPhase(r,phase){
    r.phase=phase;r.elapsed=0;
    r.meter.hidden=r.keys.hidden=phase!=="aim";r.hit.hidden=phase!=="result";
    if(phase==="aim"){
      if(!r.round){
        const c=chowClub();
        if(c.last===r.day||chowDay()!==r.day)return ringExit();
        c.last=r.day;c.score=0;c.shows++;_t(z);
      }
      r.seq=[];r.step=0;r.sum=0;
      const n=r.round<2?1:r.round<5?2:3;
      while(r.seq.length<n){
        const opts=[..."AXY"].filter(k=>k!==r.seq[r.seq.length-1]);
        r.seq.push(opts[Math.floor(Math.random()*opts.length)]);
      }
      ringTarget(r);
    }
    if(phase==="result"){
      r.hit.textContent="กลับสนามฝึก";
      r.cue.textContent=r.medal+" · "+r.total+"/100 · รับ "+(r.cash+(r.plus??0))+" เหรียญ"+(r.extra?" · ชุดช่วย +"+r.extra+" คะแนน":"");
    }
  }
  function ringTarget(r){
    r.elapsed=0;r.duration=2.15-.105*r.round;
    r.center=44+Math.random()*29;r.width=(13-r.round*.85)*(1+.03*ccsPw7("charm"));
    r.reverse=r.round>=3&&Math.random()<.5;
    const l=r.center-r.width,h=r.center+r.width;
    r.meter.style.background="linear-gradient(90deg,#ac535c "+l+"%,#55d692 "+l+"% "+(r.center-1)+"%,#fff09d "+(r.center-1)+"% "+(r.center+1)+"%,#55d692 "+(r.center+1)+"% "+h+"%,#ac535c "+h+"%)";
    r.pin.style.left=(r.reverse?100:0)+"%";
    r.cue.textContent=(r.round+1)+"/8 · "+ringMoves[r.round][1]+" · "+r.seq.map((v,i)=>i<r.step?"✓":i===r.step?"【"+v+"】":v).join(" → ")+" · "+(r.reverse?"◀":"▶")+" กดตอนเขียว";
  }
  function ringOffset(r){return 100*(r.reverse?1-r.elapsed/r.duration:r.elapsed/r.duration)}
  function ringPress(key){
    const r=ringRun;if(!r)return;
    if(r.phase==="result"&&key==="A")return ringExit();
    if(r.phase!=="aim")return;
    const error=Math.abs(ringOffset(r)-r.center)/r.width;
    const fail=!key?"หมดเวลา":key!==r.seq[r.step]?"ผิดปุ่ม":error>1?"หลุดจังหวะ":"";
    if(!fail){
      r.sum+=10-4*error;
      if(++r.step<r.seq.length){ringTarget(r);ke("pop");return}
    }
    const points=fail?0:Math.round(r.sum/r.seq.length);
    r.scores.push(points);ringPhase(r,"pose");
    Io(r.actor,fail?"sad":ringMoves[r.round][0]);
    fail?ringCrowd(.9,.45,0):ringCrowd(2+points/10,.75+.55*points/10,points>=8?.7:.25);   // v337: ผู้ชมปรบมือตามคะแนนท่านี้
    r.cue.textContent=(fail||ringMoves[r.round][1])+" · "+points+"/10 · รวม "+r.scores.reduce((a,b)=>a+b,0)+"/80";
    ke("pop");
  }
  function ringDecision(r){
    const c=chowClub();
    if(c.last!==r.day||r.day!==chowDay()||r.paid)return ringExit();
    r.paid=true;
    const care=Math.round((z.clean??0)*.1+(z.hunger??0)*.05+(z.energy??0)*.05);
    r.extra=Math.min(5,ccsPw7("charm")>>1)+Math.min(5,ccsPw7("bond"));   // v377: ชุดน่ารัก + รู้ใจกัน ได้คะแนนเพิ่ม
    r.total=Math.min(100,care+r.extra+r.scores.reduce((a,b)=>a+b,0));
    const tier=r.total>=93?3:r.total>=82?2:r.total>=70?1:0;
    r.cash=[0,35,90,180][tier];r.medal=["ขอบคุณที่ร่วมประกวด","🥉 ทองแดง","🥈 เงิน","🥇 ทอง"][tier];
    c.score=r.total;c.best=Math.max(c.best||0,r.total);if(tier===3)c.cups++;
    z.money+=r.cash;_t(z);Ei();r.cash&&(r.plus=ccsPay7("show",r.cash,2));
    ringPhase(r,"result");Io(r.actor,tier?"wave":"sit");ke(tier?"coin":"pop");
    ringCrowd(tier===3?6.5:tier?5:3,tier?1.6:1,tier===3?1.6:tier?1:.3);   // v337: ประกาศผล ปรบมือกึกก้อง + เชียร์
  }
  function ringFrame(dt){
    const r=ringRun,h=ringHall;
    const pad=Array.from(navigator.getGamepads?.()??[]).find(p=>p?.connected);
    const down=[0,2,3,1].map(i=>!!pad?.buttons[i]?.pressed);
    if(down[3]&&!r.held)ringExit();
    else if(!r.held&&down.some(Boolean))ringPress(down.filter(Boolean).length===1?"AXY"[down.indexOf(true)]:"!");
    if(!ringRun)return;
    r.held=down.some(Boolean);r.time+=dt;r.elapsed+=dt;
    if(r.phase==="walk"&&r.elapsed>=3)ringPhase(r,"aim");
    if(r.phase==="pose"&&r.elapsed>=2.15){
      if(++r.round===ringMoves.length)ringDecision(r);
      else{Io(r.actor,"none");ringPhase(r,"aim")}
    }
    if(!ringRun)return;
    const walk=r.phase==="walk",final=r.phase==="result",u=walk?Math.min(1,r.elapsed/3):1;
    if(r.phase==="aim"){if(r.elapsed>=r.duration)ringPress(null);else r.pin.style.left=ringOffset(r)+"%"}
    const depth=-1.63+4.04*u;
    r.root.position.set(0,depth>1.4?.029:depth>.52?.014:.004,depth);
    Qi(r.actor,dt,walk?1.35:0,0);
    h.shadow.position.set(0,r.root.position.y+.007,depth);
    const aspect=innerWidth/innerHeight;h.cam.aspect=aspect;h.cam.updateProjectionMatrix();
    const close=final?0:r.phase==="pose"?.18:0;
    r.zoom=(r.zoom||0)+(close-(r.zoom||0))*(1-Math.exp(-dt*3));
    const x=walk?2.45*(1-u):Math.sin(r.time*.52)*(.08+.85*r.zoom);
    h.cam.position.set(x,1.66+.78*(1-u)-.42*r.zoom,6.9+.7*(1-u)-1.22*r.zoom+Math.max(0,1.25/aspect-1)*2.2);
    h.cam.lookAt(0,.82+.07*(1-u),depth+.11);
    const smooth=x=>{x=Math.min(1,Math.max(0,x));return x*x*(3-2*x)};
    h.judges.forEach(({judge,card,grip,signGroup,arm,fore,hand,aim},i)=>{
      judge.person?.mixer.update(dt);judge.face?.update(dt);
      const mark=final?r.total:r.scores[r.round],scored=mark!==undefined;
      const lift=scored?smooth((r.elapsed-.12-i*.09)/.53)*(final?1:1-smooth((r.elapsed-1.6)/.5)):0;
      if(arm&&fore&&hand){
        // Orient each arm segment in its parent's coordinates after the idle clip.
        aim(arm,fore,-.46-.54*lift,-.92+1.08*lift,.70);
        aim(fore,hand,-.15-.64*lift,-.33+1.23*lift,.94-.12*lift);
        if(grip!==hand)aim(hand,grip,-.2-.46*lift,.15+.72*lift,.93-.08*lift);
        grip.getWorldPosition(signGroup.position);
      }else if(judge.arms[0]){
        const limb=judge.arms[0];limb.rotation.z=-.5-1.76*lift;
        limb.localToWorld(signGroup.position.set(0,-.42,0));
      }
      signGroup.rotation.z=.52-.16*lift;
      signGroup.rotation.x=1.45*(1-lift);
      signGroup.visible=scored&&lift>.015;
      if(scored&&card.userData.score!==mark){
        card.userData.score=mark;
        const map=card.material.map,c=map.userData.g;
        c.fillStyle="#ffedbc";c.fillRect(0,0,768,192);c.fillStyle="#6d143e";c.font="bold 160px Mitr,sans-serif";
        c.save();c.translate(384,100);c.scale(2.3,1);c.fillText(String(mark),0,0,275);c.restore();map.needsUpdate=true;
      }
    });
    ringFans(h,r,dt,final);
    h.confetti.visible=final&&r.cash>0&&r.elapsed<5;
    if(h.confetti.visible){
      for(let i=0;i<110;i++){
        const d=h.dummy;
        d.position.set(Math.sin(i*71)*2.34,3.5+i%13*.29-r.elapsed*(1.45+i%7*.13),2.55+Math.cos(i*8)*1.7);
        d.rotation.set(i+r.time*5,i*.1,r.time*3+i);d.scale.set(.039,.085,.008);d.updateMatrix();
        h.confetti.setMatrixAt(i,d.matrix);
      }
      h.confetti.instanceMatrix.needsUpdate=true;
    }
    dn.render(h.scene,h.cam);
  }
