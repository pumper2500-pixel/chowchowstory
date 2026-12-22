  // v348: อีโมจิหน้าน้อง — เรนเดอร์หัวจากโมเดลตัวจริงในเกม (สีขน/ทรงหน้า/สีดำรอบปากตามที่ผู้เล่นเลือก)
  //   แล้ววาดตา น้ำตา หัวใจ ฯลฯ ทับ จึงเป็นหน้าเดียวกับน้องที่เดินอยู่เสมอ
  //   พิกัดทุกตัวในไฟล์นี้อยู่บนผืน 360×360 ที่กล้องเดียวกัน: ตา (142,192) (221,192) · จมูก (181,211)
  const DOGE_EYES=[[142,193],[221,193]], DOGE_PX=480, DOGE_PH=540; // ผืนสูง 405 หน่วย ให้แผงคอครบไม่โดนตัดตรง
  // key → [ชื่อ, ปาก, ตา, ตัวเลือก]
  const DOGE_EAR_BIG=.32;
  const DOGE_EAR=.045;   // หูในอีโมจิสูงกว่าในเกมนิดหนึ่ง ให้เห็นชัดตอนย่อ
  const dogEmojiSet={
    "😀":["ยิ้มตาหยี","smile","open",{sm:.8}],
    "😁":["ยิ้มเห็นฟัน","smile","happy",{sm:1,teeth:1}],
    "😆":["ขำตาหยี","laugh","squeeze",{sm:1}],
    "😅":["ยิ้มเหงื่อตก","smile","happy",{sm:1,teeth:1,fx:["sweat"]}],
    "😂":["ขำน้ำตาไหล","laugh","happy",{sm:1,fx:["joy"]}],
    "🤣":["ขำกลิ้ง","laugh","squeeze",{sm:1,rot:-.42,fx:["joy"]}],
    "😉":["ขยิบตา","closed","wink",{sm:.9}],
    "🥰":["รักอบอุ่น","smile","happy",{sm:1,blush:1,fx:["hearts"]}],
    "😍":["ตาหัวใจ","laugh","heart",{sm:1}],
    "🤩":["ตาประกายดาว","laugh","star",{sm:1}],
    "😘":["ส่งจูบ","closed","wink",{sm:.3,blush:.7,fx:["kiss"]}],
    "😋":["แลบลิ้นอร่อย","lick","happy",{sm:1}],
    "😜":["ขยิบตาแลบลิ้น","tongue","wink",{sm:1,rot:.12}],
    "🤗":["ขอกอด","smile","happy",{sm:1,blush:.6,fx:["hug"]}],
    "🤭":["ปิดปากขำ","closed","happy",{blush:.7,fx:["giggle"]}],
    "🤔":["ครุ่นคิด","closed","think",{br:.5,rot:.08,fx:["chin"]}],
    "🫣":["แอบดู","closed","peek",{fx:["peek"]}],
    "🫡":["ตะเบ๊ะ","closed","open",{br:-.3,fx:["salute"]}],
    "🤨":["เลิกคิ้วสงสัย","closed","doubt",{rot:-.07}],
    "😐":["หน้านิ่ง","closed","open",{}],
    "😑":["ไร้อารมณ์","closed","line",{}],
    "😏":["ยิ้มมุมปาก","closed","smirk",{sm1:1.6,br:.3}],
    "😒":["มองค้อน","closed","side",{sm:-1,br:-1.2}],
    "🙄":["กรอกตา","closed","roll",{br:.4}],
    "😬":["ยิงฟันแหยๆ","grin","open",{teeth:2,br:.5}],
    "😮‍💨":["ถอนหายใจ","small","shut",{br:.8,sm:-.5,fx:["sigh"]}],
    "😌":["ผ่อนคลาย","closed","shut",{sm:1}],
    "😔":["เศร้าสลด","closed","sad",{sm:-1,br:1.3,rot:.05}],
    "😪":["ง่วงน้ำมูกยืด","small","shut",{br:.6,fx:["snot"]}],
    "🤤":["น้ำลายสอ","small","dream",{sm:.8,fx:["drool"]}],
    "😴":["หลับปุ๋ย","closed","shut",{rot:.2,fx:["zzz"]}],
    "😷":["ใส่แมส","closed","open",{br:.5,fx:["mask"]}],
    "🤒":["วัดไข้","small","sad",{br:1.1,blush:.9,fx:["thermo"]}],
    "🥵":["ร้อนหน้าแดง","tongue","half",{br:.7,tint:["#f0301c",.40],fx:["hot"]}],
    "🥶":["หนาวสั่น","grin","open",{br:.8,teeth:2,tint:["#4aa4f2",.62],fx:["cold"]}],
    "😵‍💫":["มึนตึ้บ","small","spiral",{br:.6,rot:-.1,fx:["dizzy"]}],
    "🤯":["หัวระเบิด","scream","shock",{fx:["boom"]}],
    "🥺":["อ้อนตาละห้อย","closed","puppy",{br:1.4,sm:-.3}],
    "😭":["ร้องไห้โฮ","laugh","shut",{br:1.4,sm:-1,fx:["cry"]}],
    "😡":["โกรธหน้าแดง","closed","angry",{br:-1.5,sm:-1,tint:["#ee2412",.46],fx:["steam"]}]
  };
  const dogEmojiAlias={
    "😄":"😀","😃":"😀","🙂":"😌","😊":"😌","🥳":"🤩","🎉":"🤩","🤪":"😜","😛":"😜","😝":"😜","💕":"🥰","💖":"🥰","❤️":"🥰","😎":"😏",
    "😕":"🤨","😮":"🤯","😳":"🤯","😱":"🤯","😵":"😵‍💫","🤢":"😬","😢":"😭","😞":"😔","💤":"😴",
    // สองอันนี้บอกความต้องการของน้อง จึงมีป้ายเล็กมุมล่างกำกับ
    "💧":"🥵","💩":"😬"
  };
  const dogEmojiBadge={"💧":"💧","💩":"💩"};
  const DOGE_MOUTH={closed:[0,0,0],small:[.24,0,0],smile:[.42,0,0],grin:[.36,0,0],laugh:[.82,0,0],scream:[1.1,0,0],
    lick:[.32,.62,.055],tongue:[.6,1.45,0]};
  const dogEmojiCache=new Map();
  const dogEmojiParts=new Map();
  let dogEmojiRT;
  function dogEmojiLook(){return [z.coat??"orange",chowProfile(z.chowFace)[0],chowInkValues().join()].join("|")}
  function dogEmojiCanvas(w=360,h=w){const c=document.createElement("canvas");c.width=w;c.height=h;return c}
  // เรนเดอร์ rig ตัวเดียวกับหน้าเลือกใบหน้า แล้วคืนค่าทุกอย่างกลับ
  function dogEmojiShot(o){
    const S=chowStudioGet(),n=DOGE_PX,m=DOGE_PH;
    if(!S)return null;
    const {scene,rig}=S,u=rig.uni,d=rig.ud;
    dogEmojiRT??={rt:new qn(n,m,{colorSpace:Ye,samples:Math.min(4,dn.capabilities.maxSamples)}),cam:new Tn(20,1,.05,30),px:new Uint8Array(n*m*4),col:new ae()};
    const {rt,cam,px,col}=dogEmojiRT;
    rig.setCoat(z.coat??"orange");chowApply(rig,chowProfile(z.chowFace)[0]);chowInkApply(rig);
    const shape=u.uChowShape.value.clone(),bg=scene.background,eyes=u.uChowEyes.value.clone(),hx=u.uHeadX.value;
    rig.root.rotation.y=u.uHeadY.value=0;
    u.uHeadX.value=o.hx??0;u.uJaw.value=o.jaw??0;d.uChinF.value=o.jaw?0:1;d.uBlink.value=o.shut?1:0;
    if(o.shut)u.uChowEyes.value.set(0,0);
    else u.uChowEyes.value.set(Math.max(.012,eyes.x),Math.max(.010,eyes.y));
    u.uChowShape.value.y+=o.ear??0;
    ccsTongue(rig,o.tng??0,.3,o.side??0,0);
    ccsGreetingBones(rig,o.paw??0);
    cam.fov=o.fov??20;cam.far=o.far??30;cam.position.set(...(o.at??[0,.8,3.1]));cam.setViewOffset(n,n,0,0,n,m);cam.lookAt(...(o.to??[0,.72,0]));
    const old=dn.getRenderTarget(),auto=dn.autoClear,ca=dn.getClearAlpha();
    dn.getClearColor(col);
    try{
      scene.background=null;dn.autoClear=true;dn.setClearColor(0,0);
      dn.setRenderTarget(rt);dn.clear();dn.render(scene,cam);
      dn.readRenderTargetPixels(rt,0,0,n,m,px);
    }finally{
      dn.setRenderTarget(old);dn.autoClear=auto;dn.setClearColor(col,ca);
      scene.background=bg;u.uChowShape.value.copy(shape);u.uChowEyes.value.copy(eyes);u.uHeadX.value=hx;u.uJaw.value=0;d.uChinF.value=1;d.uBlink.value=0;
      ccsTongue(rig,0,.3,0,0);ccsGreetingBones(rig,0);
    }
    const c=dogEmojiCanvas(n,m),g=c.getContext("2d"),im=g.createImageData(n,m);
    for(let y=0;y<m;y++)im.data.set(px.subarray(y*n*4,(y+1)*n*4),(m-1-y)*n*4);
    g.putImageData(im,0,0);
    return c;
  }
  // ตัดแผงคอออก เหลือหน้ากับหัวทรงกลม แล้วปลูกขนสั้น ๆ รอบขอบด้วยสีจากภาพจริง ขอบจึงไม่เป็นรอยกรรไกร
  function dogEmojiRound(c,mouth){
    const g=c.getContext("2d"),k=DOGE_PX/360,X=181,Y=190,A=129,low={laugh:136,scream:148,tongue:132}[mouth]??127;
    const src=g.getImageData(0,0,c.width,c.height).data,sheet=dogEmojiCanvas(c.width,c.height),q=sheet.getContext("2d");
    const at=(Math.round(150*k)*c.width+Math.round(130*k))*4,dim=Math.min(150,(src[at]+src[at+1]+src[at+2])*.42);
    const edge=a=>[X+Math.cos(a)*A,Y+Math.sin(a)*(Math.sin(a)>0?low:A)];
    q.drawImage(c,0,0);q.setTransform(k,0,0,k,0,0);
    q.globalCompositeOperation="source-atop";   // ไล่เงาเข้าขอบล่างให้ดูเป็นก้อนกลม
    const f=q.createRadialGradient(X-14,Y-34,70,X,Y,low+8);f.addColorStop(0,"#3a180800");f.addColorStop(.72,"#3a180800");f.addColorStop(1,"#3a180850");q.fillStyle=f;q.fillRect(0,Y-20,360,220);
    q.globalCompositeOperation="destination-in";q.beginPath();
    // ครึ่งบนใช้ขอบขนและหูจริงของโมเดล ตัดเฉพาะตั้งแต่ข้างแก้มลงมา
    for(let i=0;i<=90;i++)q.lineTo(...edge(-.55+(Math.PI+1.1)*i/90));
    q.lineTo(X-A,Y-90);q.lineTo(X-A,0);q.lineTo(X+A,0);q.lineTo(X+A,Y-90);
    q.fillStyle="#000";q.filter="blur(1px)";q.fill();q.filter="none";
    g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,c.width,c.height);g.setTransform(k,0,0,k,0,0);
    g.lineCap="round";let seed=7;const rnd=()=>(seed=seed*16807%2147483647)/2147483647;
    for(let i=0;i<1200;i++){
      const a=-.6+(Math.PI+1.2)*rnd(),[ex,ey]=edge(a),nx=Math.cos(a),ny=Math.sin(a),d=6+rnd()*7,px=ex-nx*d,py=ey-ny*d;
      const o=(Math.round(py*k)*c.width+Math.round(px*k))*4,l=src[o]+src[o+1]+src[o+2];
      if(src[o+3]<200||(l<dim&&mouth!=="closed"&&Math.abs(px-X)<62)||(mouth==="tongue"&&Math.abs(px-X)<29))continue;   // ไม่เอาสีในปากมาทำขน
      const m=.74+rnd()*.26,t=a+(rnd()-.5)*.8,len=d+2+rnd()*8;
      g.strokeStyle=`rgb(${src[o]*m|0},${src[o+1]*m|0},${src[o+2]*m|0})`;g.lineWidth=1+rnd()*1.1;
      g.beginPath();g.moveTo(px,py);g.lineTo(px+Math.cos(t)*len,py+Math.sin(t)*len);g.stroke();
    }
    g.setTransform(1,0,0,1,0,0);g.drawImage(sheet,0,0);
    if(mouth==="tongue"){   // ลิ้นห้อยพ้นคางได้ หยิบเฉพาะจุดสีม่วงของลิ้นกลับมาวาง
      const x0=Math.round(146*k),y0=Math.round(262*k),w=Math.round(72*k),h=Math.round(86*k),im=g.getImageData(x0,y0,w,h),B=im.data;
      for(let y=0;y<h;y++)for(let x=0;x<w;x++){
        const o=((y+y0)*c.width+x+x0)*4,i=(y*w+x)*4;
        if(src[o+3]>200&&src[o+2]>src[o]+26&&src[o+2]>src[o+1]+34)for(let n=0;n<4;n++)B[i+n]=src[o+n];
      }
      g.putImageData(im,x0,y0);
    }
  }
  // ขยายหูจากโคนหูขึ้นและออกข้าง โดยไม่ดึงหน้าผากตาม
  function dogEmojiEars(c){
    const g=c.getContext("2d"),k=DOGE_PX/360,w=Math.round(110*k),flat=dogEmojiCanvas(c.width,c.height);
    // กระหม่อมของโมเดลแบนเมื่อมองตรง ยกกลางหัวให้โค้งกลมก่อน
    flat.getContext("2d").drawImage(c,0,0);
    const top=Math.round(24*k),low=Math.round(150*k);
    for(let x=Math.round(119*k);x<=Math.round(243*k);x++){
      const v=Math.cos((x/k-181)/62*Math.PI/2),up=15*k*v*v;
      g.clearRect(x,0,1,low);g.drawImage(flat,x,top,1,low-top,x,top-up,1,low-top+up);
    }
    const h0=0;const h=Math.round(122*k),y0=h0;
    for(const [ex,x0] of [[122,Math.round(48*k)],[239,Math.round(203*k)]]){
      const a=g.getImageData(x0,y0,w,h),b=g.createImageData(w,h),A=a.data,B=b.data;
      for(let y=0;y<h;y++)for(let x=0;x<w;x++){
        const dx=(x+x0)/k-ex,dy=(y+y0)/k-100,d=Math.hypot((dx+(ex<181?17:-17))/41,(dy+22)/44),t=Math.max(0,1-d*d),m=1-DOGE_EAR_BIG*t*(2-t);
        const sx=Math.max(0,Math.min(w-1.01,(ex+dx*m)*k-x0)),sy=Math.max(0,Math.min(h-1.01,(100+dy*m)*k-y0));
        const X=Math.floor(sx),Y=Math.floor(sy),fx=sx-X,fy=sy-Y,o=(Y*w+X)*4,i=(y*w+x)*4;
        // เฉลี่ยแบบคูณ alpha ก่อน ขอบขนจึงไม่มีเส้นดำ
        const W=[(1-fx)*(1-fy),fx*(1-fy),(1-fx)*fy,fx*fy],O=[o,o+4,o+w*4,o+w*4+4];let al=0,R=0,G=0,L=0;
        for(let n=0;n<4;n++){const q=W[n]*A[O[n]+3];al+=q;R+=q*A[O[n]];G+=q*A[O[n]+1];L+=q*A[O[n]+2]}
        if(al){B[i]=R/al;B[i+1]=G/al;B[i+2]=L/al;B[i+3]=al}
      }
      g.putImageData(b,x0,y0);
    }
  }
  function dogEmojiPart(name){
    const key=dogEmojiLook()+name;
    if(dogEmojiParts.has(key))return dogEmojiParts.get(key);
    // เปลี่ยนสีขน/หน้าแล้ว ภาพชุดเก่าไม่ใช้อีก
    for(const k of dogEmojiParts.keys())if(!k.startsWith(dogEmojiLook()))dogEmojiParts.delete(k);
    let c;
    if(name==="paw")c=dogEmojiShot({paw:.97,fov:6.6,at:[.366,.632,3.1],to:[.366,.632,0]});
    else if(name==="foot")c=dogEmojiShot({fov:7.4,at:[-.225,.13,3.1],to:[-.225,.13,0]});
    else{
      const [mouth,shut]=name.split("/"),m=DOGE_MOUTH[mouth];
      c=dogEmojiShot({hx:.18,ear:DOGE_EAR,far:2.8,jaw:m[0],tng:m[1],side:m[2],shut:!!shut});
    }
    if(!c)return null;
    const g=c.getContext("2d"),k=DOGE_PX/360;
    if(name.includes("/")){dogEmojiEars(c);dogEmojiRound(c,name.split("/")[0])}
    // อุ้งเท้าตัดจากแขน/อก
    if(name==="paw"||name==="foot"){
      g.setTransform(k,0,0,k,0,0);g.globalCompositeOperation="destination-in";g.filter="blur(1.2px)";
      if(name==="paw"){g.beginPath();g.ellipse(181,181,128,146,0,0,7);g.fill()}
      else{const f=g.createLinearGradient(0,122,0,176);f.addColorStop(0,"#0000");f.addColorStop(1,"#000");g.fillStyle=f;g.beginPath();g.moveTo(92,90);g.lineTo(296,90);g.lineTo(300,232);g.bezierCurveTo(300,322,84,322,82,232);g.closePath();g.fill()}
      g.filter="none";g.globalCompositeOperation="source-atop";
      if(name==="foot")for(const x of [150,190,231])dogeLine(g,[x+(x-190)*.12,298,x,276,x-(x-190)*.08,254],7,"#3a1c0da8");
      g.globalCompositeOperation="source-over";g.setTransform(1,0,0,1,0,0);
    }
    const lit=dogEmojiCanvas(DOGE_PX,DOGE_PH),q=lit.getContext("2d");
    q.filter="brightness(1.16) saturate(1.07)";q.drawImage(c,0,0);c=lit;
    dogEmojiParts.set(key,c);
    return c;
  }
  // ขยับมุมปาก/หัวคิ้วบนภาพจริง: sm ยิ้ม(+)/คว่ำ(-) · sm1 ยิ้มข้างเดียว · br คิ้วเศร้า(+)/ดุ(-)
  function dogEmojiWarp(src,{sm=0,sm1=0,br=0}){
    const n=src.width,k=n/360,out=dogEmojiCanvas(n,src.height),g=out.getContext("2d");
    g.drawImage(src,0,0);
    if(!sm&&!sm1&&!br)return out;
    const pulls=[[120,249,24,18,sm*10],[242,249,24,18,(sm+sm1)*10],
      [160,171,17,15,br*6],[203,171,17,15,br*6],[121,179,18,15,-br*4.5],[242,179,18,15,-br*4.5]].filter(p=>p[4]);
    const x0=Math.round(66*k),y0=Math.round(126*k),w=Math.round(230*k),h=Math.round(190*k);
    const a=g.getImageData(x0,y0,w,h),b=g.createImageData(w,h),A=a.data,B=b.data;
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){
      const ux=(x+x0)/k,uy=(y+y0)/k;
      let d=0;
      for(const p of pulls){const dx=(ux-p[0])/p[2],dy=(uy-p[1])/p[3];d+=p[4]*Math.exp(-dx*dx-dy*dy)}
      const sy=Math.max(0,Math.min(h-1.001,y+d*k)),i=Math.floor(sy),f=sy-i,q=(y*w+x)*4,s=(i*w+x)*4;
      for(let c=0;c<4;c++)B[q+c]=A[s+c]*(1-f)+A[s+w*4+c]*f;
    }
    g.putImageData(b,x0,y0);
    return out;
  }
  let dogeInk="#21130c";   // เส้นตา/คิ้ว: ขนเข้มใช้สีอ่อนแทน ไม่งั้นกลืนกับขน
  let dogeFurL=130;
  function dogeBall(g,x,y,r,a,b,c){const f=g.createRadialGradient(x-r*.35,y-r*.4,r*.08,x,y,r*1.15);f.addColorStop(0,a);f.addColorStop(.5,b);f.addColorStop(1,c);return f}
  function dogeHeart(g,x,y,s,rot=0){
    g.save();g.translate(x,y);g.rotate(rot);g.scale(s,s);
    g.beginPath();g.moveTo(0,.95);g.bezierCurveTo(-1.5,-.05,-1.05,-1.05,-.45,-.95);g.bezierCurveTo(-.15,-.92,0,-.65,0,-.5);
    g.bezierCurveTo(0,-.65,.15,-.92,.45,-.95);g.bezierCurveTo(1.05,-1.05,1.5,-.05,0,.95);
    g.shadowColor="#7a071f66";g.shadowBlur=s*.25;g.shadowOffsetY=s*.08;
    g.fillStyle=dogeBall(g,-.1,-.2,1.1,"#ff8fa3","#f4264b","#b30730");g.fill();g.shadowColor="transparent";
    g.fillStyle="#ffffffb8";g.beginPath();g.ellipse(-.52,-.5,.25,.14,-.7,0,7);g.fill();g.restore();
  }
  function dogeStar(g,x,y,s,rot=0){
    g.save();g.translate(x,y);g.rotate(rot);g.beginPath();
    for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,r=i%2?s*.5:s;g.lineTo(Math.cos(a)*r,Math.sin(a)*r)}
    g.closePath();g.lineJoin="round";g.lineWidth=s*.28;
    g.strokeStyle="#e08a00";g.shadowColor="#6a3d0066";g.shadowBlur=s*.25;g.stroke();g.shadowColor="transparent";
    g.lineWidth=s*.14;g.fillStyle=g.strokeStyle=dogeBall(g,0,0,s,"#fffbd0","#ffd42b","#f6a400");g.stroke();g.fill();
    g.fillStyle="#ffffffc0";g.beginPath();g.ellipse(-s*.25,-s*.28,s*.17,s*.1,-.7,0,7);g.fill();g.restore();
  }
  function dogeDrop(g,x,y,s,rot=0){
    g.save();g.translate(x,y);g.rotate(rot);g.beginPath();
    g.moveTo(0,-1.5*s);g.bezierCurveTo(.35*s,-.7*s,.85*s,-.25*s,.85*s,.3*s);g.arc(0,.3*s,.85*s,0,Math.PI);g.bezierCurveTo(-.85*s,-.25*s,-.35*s,-.7*s,0,-1.5*s);
    g.shadowColor="#0b3e6655";g.shadowBlur=s*.35;g.fillStyle=dogeBall(g,0,.15*s,s,"#dff5ff","#63bdf3","#1c82cf");g.fill();g.shadowColor="transparent";
    g.fillStyle="#ffffffd0";g.beginPath();g.ellipse(-.32*s,.12*s,.15*s,.32*s,.35,0,7);g.fill();g.restore();
  }
  function dogePuff(g,list,a="#ffffff",b="#dfe5ec",c="#a9b4c2"){
    g.save();g.shadowColor="#35405055";g.shadowBlur=7;g.fillStyle=c;for(const [x,y,r] of list){g.beginPath();g.arc(x,y,r,0,7);g.fill()}
    g.shadowColor="transparent";for(const [x,y,r] of list){g.fillStyle=dogeBall(g,x,y,r,a,b,c+"00");g.beginPath();g.arc(x,y,r,0,7);g.fill()}g.restore();
  }
  function dogeLine(g,pts,w,color=dogeInk){g.beginPath();g.moveTo(pts[0],pts[1]);if(pts.length===6)g.quadraticCurveTo(pts[2],pts[3],pts[4],pts[5]);else g.lineTo(pts[2],pts[3]);g.lineCap="round";g.lineWidth=w;g.strokeStyle=color;g.stroke()}
  // ลูกตาน้ำตาลเข้มเงาวาวแบบตาน้องในเกม ขยายพอให้อ่านออกในขนาดอีโมจิ
  function dogeEye(g,x,y,o={}){
    const rx=o.rx??17,ry=o.ry??15.5;
    g.save();
    // หรี่ตา: ตัดส่วนบนของลูกตาออก ให้เห็นเปลือกตาขนจริงของภาพที่หลับตาอยู่ข้างใต้
    if(o.lid){const c=y-ry+2*ry*o.lid,t=o.tilt??0;g.beginPath();g.moveTo(x-40,c-t*40/rx);g.lineTo(x+40,c+t*40/rx);g.lineTo(x+40,y+40);g.lineTo(x-40,y+40);g.clip()}
    g.fillStyle=dogeFurL<60?dogeInk:"#160c08";g.beginPath();g.ellipse(x,y,rx+2.6,ry+2.4,0,0,7);g.fill();
    g.beginPath();g.ellipse(x,y,rx,ry,0,0,7);g.clip();
    if(o.white){
      g.fillStyle=dogeBall(g,x,y,rx,"#ffffff","#f7f1ea","#cbbfb2");g.fillRect(x-30,y-30,60,60);
      const px=x+(o.dx??0),py=y+(o.dy??0),r=o.pr??7;
      g.fillStyle="#2a160c";g.beginPath();g.arc(px,py,r,0,7);g.fill();
      g.fillStyle="#fff";g.beginPath();g.arc(px-r*.35,py-r*.4,r*.32,0,7);g.fill();
    }else{
      const f=g.createRadialGradient(x,y+ry*.5,1,x,y,rx*1.1);f.addColorStop(0,"#7a4424");f.addColorStop(.5,"#3a1e10");f.addColorStop(1,"#120906");
      g.fillStyle=f;g.fillRect(x-40,y-40,80,80);
      g.fillStyle="#0a0504";g.beginPath();g.arc(x,y-ry*.05,rx*.5,0,7);g.fill();
      g.fillStyle="#fff";g.beginPath();g.arc(x-rx*.32,y-ry*.36,rx*.27,0,7);g.fill();
      g.fillStyle="#ffffffa8";g.beginPath();g.arc(x+rx*.36,y+ry*.36,rx*.14,0,7);g.fill();
      if(o.big){g.fillStyle="#ffffffe0";g.beginPath();g.arc(x+rx*.3,y-ry*.45,rx*.15,0,7);g.fill();g.fillStyle="#8fd0ff70";g.beginPath();g.ellipse(x,y+ry*.86,rx*.8,ry*.34,0,0,7);g.fill()}
    }
    g.restore();
    if(o.lid){const y1=y-ry+2*ry*o.lid,t=(o.tilt??0)*1.1;dogeLine(g,[x-rx-2,y1-t+2,x,y1-3,x+rx+2,y1+t+2],6)}
  }
  function dogEmojiEyes(g,kind){
    const [[lx,ly],[rx,ry]]=DOGE_EYES,both=f=>{f(lx,ly,-1);f(rx,ry,1)};
    const happy=(x,y)=>dogeLine(g,[x-15,y+6,x,y-17,x+15,y+6],8.5),shut=(x,y)=>dogeLine(g,[x-15,y-3,x,y+13,x+15,y-3],8);
    switch(kind){
      case "open":both((x,y)=>dogeEye(g,x,y));break;
      case "happy":both(happy);break;
      case "shut":both(shut);break;
      case "line":both((x,y)=>dogeLine(g,[x-16,y,x+16,y],8));break;
      case "squeeze":both((x,y,s)=>{dogeLine(g,[x+s*13,y-11,x-s*11,y],8);dogeLine(g,[x-s*11,y,x+s*13,y+10],8)});break;
      case "wink":dogeEye(g,lx,ly,{rx:17.5,ry:16});happy(rx,ry);break;
      case "heart":both((x,y,s)=>dogeHeart(g,x+s*4,y-5,29,s*.08));break;
      case "star":both((x,y,s)=>dogeStar(g,x+s*4,y-5,29,s*.1));break;
      case "think":both((x,y)=>dogeEye(g,x,y,{white:1,dx:5,dy:-5,pr:7.5}));break;
      case "doubt":dogeEye(g,lx,ly,{lid:.45});dogeEye(g,rx,ry-4,{rx:15,ry:14});dogeLine(g,[lx-20,ly-16,lx,ly-15,lx+18,ly-9],7);dogeLine(g,[rx-18,ry-26,rx+2,ry-41,rx+22,ry-28],7);break;
      case "side":both((x,y)=>dogeEye(g,x,y,{white:1,dx:6,pr:7.5,lid:.42}));break;
      case "smirk":both((x,y)=>dogeEye(g,x,y,{white:1,dx:6,dy:1,pr:8,lid:.3}));dogeLine(g,[rx-17,ry-25,rx+3,ry-37,rx+21,ry-24],7);break;
      case "roll":both((x,y)=>dogeEye(g,x,y-1,{white:1,dy:-7,dx:2,pr:6.5,rx:14,ry:13}));break;
      case "half":both((x,y,s)=>dogeEye(g,x,y,{lid:.4,tilt:s*3}));break;
      case "dream":both((x,y)=>dogeEye(g,x,y,{lid:.42}));break;
      case "sad":both((x,y,s)=>dogeEye(g,x,y+1,{lid:.36,tilt:s*5}));break;
      case "angry":both((x,y,s)=>{dogeEye(g,x,y+1,{lid:.34,tilt:-s*7,rx:14});dogeLine(g,[x-s*17,y-3,x+s*21,y-20],9)});break;
      case "puppy":both((x,y,s)=>dogeEye(g,x+s*4,y-1,{rx:21,ry:20,big:1}));break;
      case "shock":both((x,y,s)=>dogeEye(g,x+s*3,y-4,{white:1,pr:4.6,rx:18,ry:18}));break;
      case "peek":dogeEye(g,rx,ry,{rx:15,ry:14});break;
      case "spiral":both((x,y,s)=>{
        g.save();g.translate(x+s*3,y-2);g.fillStyle="#fbf5ec";g.strokeStyle="#160c08";g.lineWidth=3;g.beginPath();g.arc(0,0,20,0,7);g.fill();g.stroke();
        g.beginPath();for(let a=0;a<15.4;a+=.2){const r=1+a*1.12;g.lineTo(Math.cos(a*s)*r,Math.sin(a*s)*r)}g.lineWidth=3.6;g.lineCap="round";g.stroke();g.restore()});break;
    }
  }
  function dogEmojiTeeth(g,mode){
    // ฟันเป็นแถบมนเรียบชิ้นเดียว ไม่มีเขี้ยว ไม่แยกซี่: 1 = ยิ้มโชว์ฟันบาง ๆ · 2 = ยิงฟัน (มีเส้นโค้งกลางจาง ๆ เส้นเดียว)
    const grin=mode===2,w=grin?37:32,y=274,h=grin?15:11;
    g.save();g.beginPath();
    g.moveTo(181-w,y-3);g.quadraticCurveTo(181,y+7,181+w,y-3);
    g.quadraticCurveTo(181+w+4,y+h*.55,181+w-9,y+h*.86);g.quadraticCurveTo(181,y+h+8,181-w+9,y+h*.86);g.quadraticCurveTo(181-w-4,y+h*.55,181-w,y-3);g.closePath();
    const f=g.createLinearGradient(0,y,0,y+h+5);f.addColorStop(0,"#e9dfd6");f.addColorStop(.35,"#fffdf9");f.addColorStop(1,"#f3ebe2");
    g.shadowColor="#1a0c1899";g.shadowBlur=5;g.fillStyle=f;g.fill();g.shadowColor="transparent";g.clip();
    if(grin)dogeLine(g,[181-w,y+3,181,y+15,181+w,y+3],1.8,"#a8938a90");
    g.restore();
  }
  function dogEmojiStamp(g,name,x,y,size,rot=0,flip=1){
    const c=dogEmojiPart(name);if(!c)return;
    g.save();g.translate(x,y);g.rotate(rot);g.scale(flip,1);g.shadowColor=name==="paw"?"#3a1a0899":"#3a1a0866";g.shadowBlur=name==="paw"?9:5;
    const tall=name==="foot"?1.18:1;g.scale(1,tall);g.drawImage(c,-size/2,-size/2,size,size*1.125);g.restore();
  }
  const dogEmojiFx={
    sweat(g){dogeDrop(g,287,113,21,-.12)},
    joy(g){for(const [x,s] of [[103,-1],[260,1]]){dogeDrop(g,x+s*3,219,22,s*-.95);dogeDrop(g,x+s*30,240,12,s*-1.05)}},
    hearts(g){dogeHeart(g,300,82,30,.25);dogeHeart(g,54,232,25,-.25);dogeHeart(g,306,262,20,.2)},
    kiss(g){dogeHeart(g,262,276,33,.2);dogeHeart(g,316,226,16,.3)},
    hug(g){dogEmojiStamp(g,"paw",73,292,112,-.3,-1);dogEmojiStamp(g,"paw",289,292,112,.3)},
    giggle(g){dogEmojiStamp(g,"foot",196,286,150,Math.PI+.16)},
    chin(g){dogEmojiStamp(g,"foot",226,302,130,Math.PI-.3)},
    peek(g){dogEmojiStamp(g,"foot",122,212,150,Math.PI+.12);dogEmojiStamp(g,"foot",262,262,150,Math.PI-.2)},
    salute(g){dogEmojiStamp(g,"foot",294,160,140,Math.PI-.42)},
    sigh(g){dogePuff(g,[[238,281,15],[260,290,20],[287,286,23],[307,299,17],[276,306,16]])},
    snot(g){
      const f=dogeBall(g,214,245,27,"#ffffffd8","#9fdcff9c","#3f9fdcb8");g.save();g.fillStyle=f;g.strokeStyle="#3c93cdb0";g.lineWidth=2;
      g.beginPath();g.moveTo(193,219);g.quadraticCurveTo(196,226,199,230);g.arc(217,248,25,3.95,3.4+6.28);g.closePath();g.fill();g.stroke();
      g.fillStyle="#ffffffe0";g.beginPath();g.ellipse(208,238,5,9,.6,0,7);g.fill();g.restore()},
    drool(g){
      g.save();const f=g.createLinearGradient(0,262,0,326);f.addColorStop(0,"#cdeeffd0");f.addColorStop(1,"#4fb0ec");g.fillStyle=f;
      g.beginPath();g.moveTo(203,276);g.quadraticCurveTo(212,272,221,274);g.quadraticCurveTo(218,296,223,309);g.arc(213,317,13,-.65,Math.PI+.65);g.quadraticCurveTo(208,296,203,276);g.fill();
      g.fillStyle="#ffffffd0";g.beginPath();g.ellipse(208,315,3.4,6,.2,0,7);g.fill();g.restore()},
    zzz(g){
      g.save();g.textAlign="center";g.lineJoin="round";
      for(const [x,y,s,r] of [[262,92,32,-.1],[287,68,42,.05],[314,43,52,.14]]){g.save();g.translate(x,y);g.rotate(r);g.font="700 "+s+"px Mitr,sans-serif";g.lineWidth=s*.24;g.strokeStyle="#fff";g.strokeText("Z",0,s*.36);g.fillStyle="#2f6fd0";g.fillText("Z",0,s*.36);g.restore()}
      g.restore()},
    mask(g){
      g.save();g.strokeStyle="#e9f4f8";g.lineWidth=5;g.lineCap="round";
      for(const s of [-1,1]){g.beginPath();g.moveTo(181+s*76,226);g.quadraticCurveTo(181+s*98,206,181+s*121,192);g.moveTo(181+s*70,288);g.quadraticCurveTo(181+s*104,280,181+s*124,240);g.stroke()}
      const f=g.createLinearGradient(0,205,0,312);f.addColorStop(0,"#d6f0f6");f.addColorStop(.45,"#9fd8e6");f.addColorStop(1,"#6fb4c8");
      g.shadowColor="#22485566";g.shadowBlur=10;g.shadowOffsetY=3;g.fillStyle=f;
      g.beginPath();g.moveTo(101,226);g.quadraticCurveTo(181,192,261,226);g.quadraticCurveTo(270,262,247,297);g.quadraticCurveTo(181,330,115,297);g.quadraticCurveTo(92,262,101,226);g.fill();g.shadowColor="transparent";
      for(const y of [240,260,280]){dogeLine(g,[105,y,181,y+13,257,y],3.4,"#5d9fb4b0");dogeLine(g,[105,y+3.5,181,y+16.5,257,y+3.5],2,"#ffffff90")}
      dogeLine(g,[108,227,181,199,254,227],4,"#ffffffc8");g.restore()},
    thermo(g){
      g.save();g.translate(207,266);g.rotate(.42);g.shadowColor="#0006";g.shadowBlur=6;g.shadowOffsetY=2;
      g.fillStyle="#f7fbff";g.strokeStyle="#7f93a8";g.lineWidth=2.4;g.beginPath();g.roundRect(-8,-11,106,22,11);g.fill();g.shadowColor="transparent";g.stroke();
      g.fillStyle="#e8283a";g.beginPath();g.roundRect(4,-3.5,66,7,3.5);g.fill();g.beginPath();g.arc(3,0,8,0,7);g.fill();
      g.strokeStyle="#7f93a8";g.lineWidth=1.8;for(let i=0;i<6;i++){g.beginPath();g.moveTo(24+i*11,-10);g.lineTo(24+i*11,-5);g.stroke()}g.restore()},
    hot(g){dogeDrop(g,67,137,18,.1);dogeDrop(g,295,121,21,-.1);dogeDrop(g,307,206,15,-.05)},
    cold(g){
      g.save();g.lineCap="round";for(const s of [-1,1])for(const [d,h] of [[142,34],[154,21]]){g.beginPath();for(let i=0;i<=6;i++)g.lineTo(180+s*(d+(i%2?5:-3)),205+(i-3)*h/2.2);g.lineJoin="round";g.lineWidth=5;g.strokeStyle="#2f8fe0";g.stroke()}
      for(const [x,y,r] of [[78,92,20],[181,52,17],[286,88,22]]){g.save();g.translate(x,y);g.lineCap="round";for(const [w,c] of [[8,"#2f8fe0"],[4,"#ffffff"]]){g.lineWidth=w;g.strokeStyle=c;for(let i=0;i<6;i++){g.save();g.rotate(i*Math.PI/3);g.beginPath();g.moveTo(0,0);g.lineTo(0,-r);g.moveTo(-r*.3,-r*.82);g.lineTo(0,-r*.52);g.lineTo(r*.3,-r*.82);g.stroke();g.restore()}}g.restore()}
      g.restore()},
    dizzy(g){
      g.save();g.strokeStyle="#ffc928";g.lineWidth=6;g.lineCap="round";g.shadowColor="#7a4a0088";g.shadowBlur=4;
      g.beginPath();g.ellipse(180,80,106,24,-.06,-.35,Math.PI+.35);g.stroke();g.restore();
      dogeStar(g,76,74,18,.2);dogeStar(g,146,102,21,-.2);dogeStar(g,226,99,19,.3);dogeStar(g,287,66,17,0)},
    boom(g){
      g.save();const f=g.createLinearGradient(0,40,0,112);f.addColorStop(0,"#ffe676");f.addColorStop(.6,"#ff9a26");f.addColorStop(1,"#e2491200");
      g.fillStyle=f;g.beginPath();g.moveTo(131,112);g.quadraticCurveTo(160,86,152,40);g.lineTo(209,40);g.quadraticCurveTo(202,86,231,112);g.fill();g.restore();
      dogePuff(g,[[118,38,25],[146,20,27],[181,10,32],[216,20,27],[244,38,25],[181,42,30],[150,46,22],[212,46,22]],"#fffdf6","#f6e3c8","#d49a6a");
      dogePuff(g,[[118,108,15],[142,115,16],[168,118,16],[196,118,16],[221,115,16],[245,108,15]],"#fffdf6","#f6e3c8","#d49a6a")},
    cry(g){
      for(const [x,s] of [[137,-1],[226,1]]){
        g.save();const f=g.createLinearGradient(x-16,0,x+16,0);f.addColorStop(0,"#3f9ee6");f.addColorStop(.35,"#a7deff");f.addColorStop(.6,"#e9f8ff");f.addColorStop(1,"#3f9ee6");g.fillStyle=f;g.globalAlpha=.93;
        g.beginPath();g.moveTo(x-12,200);g.quadraticCurveTo(x+s*3-13,250,x+s*12-19,322);g.quadraticCurveTo(x+s*12,338,x+s*12+19,322);g.quadraticCurveTo(x+s*3+13,250,x+12,200);g.quadraticCurveTo(x,208,x-12,200);g.fill();g.restore()}
      dogeDrop(g,44,262,13,.4);dogeDrop(g,318,262,13,-.4)},
    steam(g){dogePuff(g,[[54,140,12],[44,126,14],[35,141,10],[43,110,10]]);dogePuff(g,[[308,140,12],[318,126,14],[327,141,10],[319,110,10]])}
  };
  function dogEmojiDraw(key){
    const spec=dogEmojiSet[key];if(!spec)return null;
    const [,mouth,eyes,o]=spec,open=["open","think","puppy","wink","peek","roll"].includes(eyes);
    const part=dogEmojiPart(mouth+"/"+(open?"":"shut"));if(!part)return null;
    let base=part;
    if(eyes==="wink"){
      const other=dogEmojiPart(mouth+"/shut"),n=part.width;
      const m=part.height,cut=Math.round(n*181/360);base=dogEmojiCanvas(n,m);const q=base.getContext("2d");
      q.drawImage(part,0,0,cut,m,0,0,cut,m);q.drawImage(other,cut,0,n-cut,m,cut,0,n-cut,m);
    }
    let head=dogEmojiWarp(base,o),h=head.getContext("2d");
    if(o.tint){
      // ย้อมทั้งหัวแล้วตัดกลับตามขน ไม่ให้สีเลยขอบ
      const t=dogEmojiCanvas(head.width,head.height),q=t.getContext("2d");
      q.drawImage(head,0,0);q.globalCompositeOperation="color";
      const f=q.createLinearGradient(0,0,0,t.height*.95);f.addColorStop(.15,o.tint[0]);f.addColorStop(1,o.tint[0]+"66");
      q.globalAlpha=Math.min(1,o.tint[1]*1.35);q.fillStyle=f;q.fillRect(0,0,t.width,t.height);
      q.globalCompositeOperation="soft-light";q.globalAlpha=o.tint[1];q.fillRect(0,0,t.width,t.height);
      q.globalAlpha=1;q.globalCompositeOperation="destination-in";q.drawImage(head,0,0);head=t;h=q;h.globalCompositeOperation="source-over";
    }
    const k=head.width/360;
    h.setTransform(k,0,0,k,0,0);
    if(o.blush)for(const [x,y] of [[96,226],[267,226]]){const f=h.createRadialGradient(x,y,2,x,y,31);f.addColorStop(0,"#ff4a5cb8");f.addColorStop(1,"#ff4a5c00");h.globalAlpha=o.blush;h.fillStyle=f;h.fillRect(x-32,y-32,64,64);h.globalAlpha=1}
    {const s=h.getImageData(Math.round(172*k),Math.round(134*k),Math.round(18*k),Math.round(10*k)).data;let l=0;
      for(let i=0;i<s.length;i+=4)l+=s[i]*.3+s[i+1]*.59+s[i+2]*.11;
      dogeFurL=l/(s.length/4);dogeInk=dogeFurL<60?"#d9b48f":"#21130c"}
    if(o.teeth)dogEmojiTeeth(h,o.teeth);
    dogEmojiEyes(h,eyes);
    const out=dogEmojiCanvas(384),g=out.getContext("2d");
    g.imageSmoothingQuality="high";
    const fit=key==="🤯"?1:1.17;g.setTransform(fit,0,0,fit,192-181*fit,key==="🤯"?36:202-190*fit);
    g.save();g.translate(180,205);g.rotate(o.rot??0);g.translate(-180,-205);
    g.drawImage(head,0,0,360,405);
    for(const f of o.fx??[])["zzz","steam"].includes(f)||dogEmojiFx[f](g);
    g.restore();
    for(const f of o.fx??[])["zzz","steam"].includes(f)&&dogEmojiFx[f](g);
    return out;
  }
  function dogEmojiKey(icon){
    const s=String(icon),plain=s.replace(/\uFE0F/g,"");
    for(const k of [s,plain])if(dogEmojiSet[k])return k;else if(dogEmojiAlias[k])return dogEmojiAlias[k];
    return dogEmojiAlias[plain+"\uFE0F"]??null;
  }
  // คืน <span> พร้อมใช้ หรือ null ถ้าไม่มีหน้านี้/เรนเดอร์ไม่ได้ (ผู้เรียกใช้อีโมจิเดิมแทน)
  function dogEmojiEl(icon){
    const key=dogEmojiKey(icon);if(!key)return null;
    const id=dogEmojiLook()+key;
    let c=dogEmojiCache.get(id);
    if(!c){
      try{c=dogEmojiDraw(key)}catch(err){console.warn("dog emoji",err);return null}
      if(!c)return null;
      const small=dogEmojiCanvas(192),q=small.getContext("2d");q.imageSmoothingQuality="high";q.drawImage(c,0,0,192,192);c=small;
      for(const k of dogEmojiCache.keys())if(!k.startsWith(dogEmojiLook()))dogEmojiCache.delete(k);
      dogEmojiCache.set(id,c);
    }
    const el=document.createElement("span"),v=dogEmojiCanvas(192);
    el.className="dogFace348";el.setAttribute("role","img");el.setAttribute("aria-label",dogEmojiSet[key][0]);
    v.getContext("2d").drawImage(c,0,0);el.append(v);
    const badge=dogEmojiBadge[icon];
    if(badge){const b=document.createElement("b");b.innerHTML=emoHTML(badge);el.append(b)}
    return el;
  }
  // เรียกตอนหน้าโหลด: คอมไพล์ shader และเรนเดอร์หัวที่ใช้บ่อย เพื่อไม่ให้กระตุกตอนน้องแสดงอารมณ์ครั้งแรก
  function dogEmojiWarm(){for(const k of ["smile/shut","closed/","closed/shut","tongue/"])dogEmojiPart(k)}
