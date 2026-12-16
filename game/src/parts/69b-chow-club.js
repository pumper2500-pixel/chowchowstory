  // Stable IDs: 0 is the player, n+1 is the append-only companion slot.
  function chowDay(){return ccsClawDayIdx()}
  function chowClub(){
    return z.chowClub??={dogs:{},fish:{},shows:0,cups:0};
  }
  const chowColors={red:"ส้มแดง",cream:"ครีม",black:"ดำ"};
  const chowPick=a=>a[Math.floor(Math.random()*a.length)];
  function chowFounder(id,key){
    const color=key.split("_").pop(),adult=!id||key.includes("_adult_");
    const face=id?chowPick(chowFaces)[0]:z.chowFace;
    return {id,sex:id?(Object.keys(chowClub().dogs).length%2):0,face,color,parents:[],generation:1,
      born:chowDay()-(adult?26:key.includes("_tiny_")?3:9),
      coat:color==="cream"?"cc":chowPick(["Cc","CC"]),
      dark:color==="black"?chowPick(["Bb","BB"]):"bb",
      nature:chowPick(["ขี้เล่น","ใจเย็น","ขี้อ้อน"]),bond:id?55:100};
  }
  function chowRoster(){
    const club=chowClub(),dogs=club.dogs;
    const color=z.coat==="black"?"black":z.coat==="cream"?"cream":"red";
    if(dogs[0]?.color!==color)dogs[0]={...chowFounder(0,"chow_"+color),nature:dogs[0]?.nature??"ใจเย็น"};
    dogs[0].face=chowProfile(z.chowFace)[0];
    const list=[dogs[0]];
    (z.comps||[]).forEach((key,i)=>{
      if(/^chow_(?:(?:tiny|adult)_)?(red|cream|black)$/.test(key))
        list.push(dogs[i+1]??=chowFounder(i+1,key));
    });
    return list;
  }
  function chowColorOf(coat,dark){return coat==="cc"?"cream":dark.includes("B")?"black":"red"}
  function chowPup(a,b,id){
    const gene=k=>[chowPick(a[k]),chowPick(b[k])].sort().join("");
    const coat=gene("coat"),dark=gene("dark");
    const color=chowColorOf(coat,dark);
    const inherit=k=>chowPick([a[k],b[k]]);
    return {id,coat,dark,color,face:inherit("face"),eyes:chowPick([a.eyes||a.face,b.eyes||b.face]),
      sex:Math.random()<.5?0:1,born:chowDay(),generation:1+Math.max(a.generation,b.generation),
      parents:[a.id,b.id],nature:inherit("nature"),bond:60};
  }
  function chowAge(d){return Math.max(0,chowDay()-d.born)}
  function chowStage(d){
    const age=chowAge(d);
    return age<3?"แรกเกิด":age<8?"เด็กเล็ก":age<16?"ลูกสุนัข":age<26?"วัยรุ่น":"ผู้ใหญ่";
  }
  function chowName(d){return d.id?"เชา #"+d.id:"ข้าวต้ม"}
  function chowAncestors(d,set=new Set()){
    if(!d||set.has(d.id))return set;
    set.add(d.id);
    for(const k of d.parents)chowAncestors(chowClub().dogs[k],set);
    return set;
  }
  function chowPairProblem(a,b){
    if(!a||!b||a.sex===b.sex)return "ต้องเลือกเชาเชาเพศผู้กับเพศเมีย";
    if(chowAge(a)<26||chowAge(b)<26)return "รอให้ทั้งคู่โตครบ 26 วัน";
    const line=chowAncestors(a);
    if([...chowAncestors(b)].some(k=>line.has(k)))return "ทั้งคู่มีสายเลือดร่วมกัน";
    if(chowClub().due)return "กำลังรอลูกครอกปัจจุบัน";
    if((z.comps?.length||0)>=w1)return "ช่องเพื่อนเต็ม";
    if(Math.min(a.bond,b.bond)<85)return "ความผูกพันต้องถึง 85 · ลูบเพื่อนเพื่อเพิ่ม";
    if(Math.min(z.hunger??100,z.thirst??100,z.energy??100,z.clean??100)<80)return "อาหาร น้ำ พลังงาน และความสะอาดข้าวต้มต้องถึง 80";
    return "";
  }
  function chowPair(a,b){
    const problem=chowPairProblem(a,b);
    if(problem)return De(problem);
    chowClub().due={parents:[a.id,b.id],day:chowDay()+5};
    _t(z);chowFamily();
  }
  function chowBond(t){
    const i=Pr.indexOf(t);if(i<0)return;
    const d=chowRoster().find(d=>d.id===i+1);
    if(d)d.bond=Math.min(100,d.bond+(d.nature==="ขี้อ้อน"?15:10));
  }
  function chowGrow(d,rig){
    if(!d||!rig)return;
    chowApply(rig,d.face);
    if(d.eyes&&rig.uni?.uChowEyes)rig.uni.uChowEyes.value.set(...chowProfile(d.eyes)[3]);
    const age=chowAge(d);
    const size=age<3?.32+age*.033:age<8?.42+(age-3)*.02:age<26?.52+(age-8)*.28/18:.8;
    rig.root.scale.setScalar(size);
    rig.height=rig.M.H*size;
    if(age>=26&&rig.puppy){
      delete rig.puppy;delete rig.root.userData.puppyFur;
      rig.ud.uFurLen.value=.03;rig.ud.uFurDen.value=150;
      rig.setCoat(d.color==="red"?"orange":d.color);
    }
  }
  function chowMidnight(){
    const c=chowClub(),list=chowRoster();
    for(const d of list)if(d.id){
      chowGrow(d,Pr[d.id-1]?.rig);
      if(chowAge(d)>=26){
        const key="chow_adult_"+d.color;
        z.comps[d.id-1]=key;
        if(Pr[d.id-1])Pr[d.id-1].sale=T1.find(o=>o.key===key);
      }
    }
    if(c.due&&c.due.day<=chowDay()&&z.comps.length<w1){
      const [a,b]=c.due.parents.map(k=>c.dogs[k]);
      const pup=chowPup(a,b,z.comps.length+1),key="chow_tiny_"+pup.color;
      c.dogs[pup.id]=pup;delete c.due;
      z.comps.push(key);(z.compMode??=[])[pup.id-1]="h";
      BE(key,mo.clone());
      De("🐾 "+chowName(pup)+" เกิดแล้ว! พบลูกสี"+chowColors[pup.color]+" ที่บ้าน",4500);
    }
    _t(z);
  }
  function chowButton(key,label){return '<button class="buy" style="margin:4px" data-club="'+key+'">'+label+'</button>'}
  function chowPage(title,html,actions){
    Gi(title,html);
    Ea.querySelectorAll("[data-club]").forEach(el=>el.onclick=()=>{
      if(el.isConnected&&C0())actions[el.dataset.club]?.();
    });
  }
  // Enumerate the same independent allele draws as chowPup without sampling the save.
  function chowOdds(a,b){
    const out={red:0,cream:0,black:0};
    for(const x of a.coat)for(const y of b.coat)for(const u of a.dark)for(const v of b.dark)
      out[chowColorOf(x+y,u+v)]+=100/16;
    return out;
  }
  function chowGeneIcon(d,x,y,size){
    const [fur,shade,light]=({red:["#df8743","#a74b26","#ffcf90"],cream:["#ffefcf","#cfaa7e","#fffaf0"],black:["#474052","#211d2d","#786e80"]})[d.color];
    const [,,shape]=chowProfile(d.face),eye=chowProfile(d.eyes||d.face)[3][0]*200;
    const oval=(x,y,w,h,c)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+w+'" ry="'+h+'" fill="'+c+'"/>';
    let face=oval(50,52,43+shape[0]*24,42,shade);
    for(const s of [-1,1]){
      const ex=50+s*26,ey=21-shape[1]*85;
      face+=oval(ex,ey,12,15,shade)+oval(ex,ey,7,10,light);
    }
    face+=oval(50,51,40+shape[0]*24,39,fur)+oval(50,72,30,17,light)+oval(50,69,11,11,"#331f2a")+oval(50,76,7,6,"#ee8590");
    for(const s of [-1,1]){
      const ex=50+s*16;
      face+=oval(ex,47,4+eye,5+eye,"#211928")+oval(ex-1,45,1.6,1.6,"white")+oval(50+s*8,62,12+shape[2]*11,10,light);
    }
    return '<svg x="'+x+'" y="'+y+'" width="'+size+'" height="'+size+'" viewBox="0 0 100 100" aria-hidden="true">'+face+oval(50,56,7+shape[2]*6,5,"#251d26")+oval(48,54,2,1,"#fff5df")+'</svg>';
  }
  function chowChart(a,b){
    const odds=chowOdds(a,b),txt=(x,y,t,n=21,c="#442c32")=>`<text x="${x}" y="${y}" font-size="${n}" font-weight="bold" fill="${c}" text-anchor="middle">${t}</text>`;
    let svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 560 408" style="display:block;width:100%;font-family:Noto Sans Thai,Tahoma,sans-serif" role="img" aria-label="โอกาสสีขนลูกเชาเชา"><rect width="560" height="408" rx="24" fill="#fff2da"/>';
    for(const [d,x] of [[a,146],[b,414]]){
      svg+=chowGeneIcon(d,x-48,4,96)+txt(x,119,(d.sex?"แม่ · ":"พ่อ · ")+chowName(d))+txt(x,145,chowColors[d.color]+" · "+d.dark+" "+d.coat,18,"#795341");
    }
    svg+='<path d="M146 154v13h268v-13M280 167v20" fill="none" stroke="#c29260" stroke-width="3"/>'+txt(280,80,"♥",38,"#ca4165")+txt(280,211,"โอกาสสีขนลูก",24,"#972554");
    Object.keys(odds).forEach((color,i)=>{
      const x=100+180*i,p=odds[color];
      svg+=`<rect x="${x-80}" y="226" width="160" height="166" rx="19" fill="#fffdf9"/>`+chowGeneIcon({color,face:"A"},x-40,229,80)+txt(x,325,chowColors[color],20)+txt(x,359,p+"%",28,p?"#087268":"#887d74")+`<rect x="${x-62}" y="371" width="124" height="8" rx="4" fill="#eee4da"/><rect x="${x-62}" y="371" width="${124*p/100}" height="8" rx="4" fill="#20aa93"/>`;
    });
    return svg+"</svg>";
  }
  // A single cached puppy in a separate scene. Render only on interaction.
  let chowPupStage;
  function chowDrawPup(canvas,color,face,eyes,yaw){
    if(!canvas.isConnected)return;
    if(!Fc())throw Error("Chow model unavailable");
    if(!chowPupStage){
      const scene=new pc(),camera=new Tn(32,1,.05,10),size=448,count=ccsFurList.length;
      let rig;
      try{rig=ccsPuppy("orange",.42)}finally{ccsFurList.length=count}
      rig.uni.uJaw.value=0;rig.ud.uChinF.value=1;
      const key=new hr(0xffefda,2.15),rim=new hr(0xffd4a7,1.25);
      key.position.set(-2,4,3);rim.position.set(2,2,-3);
      scene.background=new ae(0xf8e3c1);
      const base=new R(new re(.55,.56,.04,64),new X({color:0x80b8aa}));
      base.position.y=-.025;
      scene.add(base,rig.root,key,rim,new Tc(0xf6faff,0xe4c0ac,1.8));
      camera.position.set(0,.54,1.66);camera.lookAt(0,.25,0);
      const target=new qn(size,size,{colorSpace:Ye,samples:Math.min(2,dn.capabilities.maxSamples)});
      chowPupStage={scene,camera,rig,target,size,pixels:new Uint8Array(size*size*4)};
    }
    const {scene,camera,rig,target,size,pixels}=chowPupStage;
    if(chowPupStage.color!==color){
      rig.setCoat(color==="red"?"orange":color);
      if(color==="black"){
        rig.coatUni.uDark.value.setHex(0x1d1a18).multiplyScalar(.6);
        rig.coatUni.uLight.value.setHex(0x83796f).multiplyScalar(.6);
      }
      chowPupStage.color=color;
    }
    chowApply(rig,face);rig.uni.uChowEyes.value.set(...chowProfile(eyes)[3]);
    rig.root.rotation.y=yaw;
    const old=dn.getRenderTarget(),auto=dn.autoClear;
    try{
      dn.autoClear=true;dn.setRenderTarget(target);dn.render(scene,camera);
      dn.readRenderTargetPixels(target,0,0,size,size,pixels);
    }finally{dn.setRenderTarget(old);dn.autoClear=auto}
    const ctx=canvas.getContext("2d"),img=ctx.createImageData(size,size);
    for(let i=0;i<size;i++)img.data.set(pixels.subarray(i*size*4,(i+1)*size*4),(size-1-i)*size*4);
    ctx.putImageData(img,0,0);
  }
  function chowPupView(a,b,actions){
    const odds=chowOdds(a,b),colors=Object.keys(odds).filter(k=>odds[k]>0).sort((x,y)=>odds[y]-odds[x]);
    const faces=[...new Set([a.face,b.face])],eyes=[a.eyes||a.face,b.eyes||b.face];
    if(String(chowProfile(eyes[0])[3])===String(chowProfile(eyes[1])[3]))eyes.pop();
    let yaw=.36,color=colors[0],face=faces[0],eye=eyes[0],canvas,frame=0,drag=null;
    function update(){
      if(!canvas?.isConnected||frame)return;
      frame=requestAnimationFrame(()=>{
        frame=0;if(!canvas.isConnected)return;
        const note=canvas.parentElement.querySelector("strong");
        try{
          chowDrawPup(canvas,color,face,eye,yaw);
          note.textContent=chowColors[color]+" · หน้า "+face+" "+chowProfile(face)[1]+" · ตา "+eye+" · "+((Math.round(yaw*180/Math.PI)%360+360)%360)+"°";
        }catch(err){note.textContent="เปิดโมเดลไม่ได้ · ตรวจสอบ WebGL 2";console.warn(err)}
      });
    }
    actions.pLeft=()=>{yaw-=Math.PI/4;update()};
    actions.pRight=()=>{yaw+=Math.PI/4;update()};
    actions.pFront=()=>{yaw=0;update()};
    actions.pFace=()=>{face=faces[1-faces.indexOf(face)];update()};
    actions.pEye=()=>{eye=eyes[1-eyes.indexOf(eye)];update()};
    const buttons=colors.map(k=>{
      actions["p"+k]=()=>{color=k;update()};
      return chowButton("p"+k,chowColors[k]+" "+odds[k]+"%");
    }).join("");
    return {
      html:'<div class="geneBox"><b>ลองดูลูกเชาเชา · 360°</b><canvas width="448" height="448" tabindex="0" aria-label="ลากเพื่อหมุนลูกเชาเชา หรือใช้ลูกศรซ้ายขวา" style="display:block;position:static;width:min(100%,310px);height:auto;touch-action:none;cursor:grab;margin:6px auto;border-radius:18px"></canvas><strong style="display:block" aria-live="polite">กำลังเตรียมโมเดล…</strong><small>ลากซ้ายขวาเพื่อหมุน · ภาพจำลอง ไม่มีผลต่อการสุ่มลูก</small>'+
        chowButton("pLeft","↶ 45°")+chowButton("pFront","หน้าตรง")+chowButton("pRight","45° ↷")+"<br>"+buttons+"<br>"+
        (faces.length>1?chowButton("pFace","สลับหน้า"):"")+(eyes.length>1?chowButton("pEye","สลับตา"):"")+"</div>",
      mount(){
        canvas=Ea.querySelector(".genePane canvas");
        canvas.onpointerdown=e=>{
          if(drag||e.button!==0)return;
          e.stopPropagation();canvas.setPointerCapture(e.pointerId);
          drag={x:e.clientX,yaw,id:e.pointerId};
        };
        canvas.onpointermove=e=>{
          if(drag?.id!==e.pointerId)return;
          e.stopPropagation();yaw=drag.yaw+2*Math.PI*(e.clientX-drag.x)/Math.max(1,canvas.clientWidth);update();
        };
        canvas.onlostpointercapture=canvas.onpointercancel=canvas.onpointerup=e=>{if(e.pointerId===drag?.id)drag=null};
        canvas.onkeydown=e=>{
          if(!["ArrowLeft","ArrowRight","Home"].includes(e.key))return;
          e.preventDefault();e.stopPropagation();
          actions[e.key==="Home"?"pFront":e.key==="ArrowLeft"?"pLeft":"pRight"]();
        };
        update();
      }
    };
  }
  function chowFamily(male,female){
    const dogs=chowRoster(),c=chowClub();
    _t(z);
    const males=dogs.filter(d=>!d.sex),females=dogs.filter(d=>d.sex);
    const a=males.find(d=>d.id===(c.due?.parents[0]??male))||males[0];
    const b=females.find(d=>d.id===(c.due?.parents[1]??female))||females[0];
    const actions={home:chowHome};
    let viewer;
    let html='<section class="genePane"><style>.genePane{color:#442c32;text-align:center;line-height:1.55;font-size:16px}.genePane .geneBox{background:#fff;border:1px solid #ead9be;padding:10px;border-radius:16px;margin:8px 0}.genePane .geneRow{display:flex;align-items:center;text-align:left;gap:9px}.genePane svg{flex-shrink:0}.genePane .buy{white-space:normal;height:auto;font-size:15px}.genePane small{display:block;color:#745549;font-size:14px}</style>'+chowButton("home","กลับชมรม");
    if(a&&b){
      if(!c.due){
        if(males.length>1){html+=chowButton("dad","เปลี่ยนพ่อ ›");actions.dad=()=>chowFamily(males[(males.indexOf(a)+1)%males.length].id,b.id)}
        if(females.length>1){html+=chowButton("mom","เปลี่ยนแม่ ›");actions.mom=()=>chowFamily(a.id,females[(females.indexOf(b)+1)%females.length].id)}
      }
      viewer=chowPupView(a,b,actions);html+=chowChart(a,b)+viewer.html;
      const split=(x,y)=>x===y?x+" 100%":x+" 50% · "+y+" 50%";
      const face=d=>d.face+" "+chowProfile(d.face)[1];
      const eyes=d=>({A:"ปกติ",B:"ปกติ",C:"ตาใส",D:"เปิดเล็กน้อย",E:"ปกติ",F:"กลมใส"})[d.eyes||d.face];
      html+='<div class="geneBox"><b>ลูกอาจได้ลักษณะไหนบ้าง</b><br>หน้า · '+split(face(a),face(b))+'<br>ตา · '+split(eyes(a),eyes(b))+'<br>นิสัย · '+split(a.nature,b.nature)+'<small>สุ่มแต่ละลักษณะแยกกัน ภาพลูกแสดงเฉพาะสีขน</small></div>';
      if(c.due){
        const left=Math.max(0,c.due.day-chowDay());
        html+='<b>รอลูกอีก '+left+' วัน</b><br><progress max="5" value="'+Math.max(0,5-left)+'"></progress><small>จองช่องเพื่อนให้ลูกแล้ว</small>';
      }else{
        const why=chowPairProblem(a,b);
        html+=why?'<b>ยังจับคู่ไม่ได้ · '+why+'</b>':chowButton("pair","ยืนยันจับคู่ · รอ 5 วัน");
        actions.pair=()=>chowPair(a,b);
      }
    }else html+='<div class="geneBox">'+chowGeneIcon(a,0,0,86)+'<br>รับเชาเชาเพศเมียจากร้านสัตว์เลี้ยง<br>เพื่อดูโอกาสสีขนลูกก่อนจับคู่<small>เว้นช่องเพื่อนให้ลูก 1 ช่อง</small></div>';
    html+='<p><b>สมาชิกครอบครัว</b></p>';
    for(const d of dogs){
      const lineage=d.parents.map(k=>chowName(c.dogs[k])).join(" × ");
      html+='<div class="geneBox geneRow">'+chowGeneIcon(d,0,0,76)+'<div><b>'+chowName(d)+(d.sex?" ♀":" ♂")+" · "+chowStage(d)+" · รุ่น "+d.generation+'</b><br>'+chowColors[d.color]+" · หน้า "+d.face+" · ตา "+(d.eyes||d.face)+" · "+d.nature+'<small>ผูกพัน '+d.bond+'/100 · '+d.dark+" "+d.coat+'</small><progress max="100" value="'+d.bond+'"></progress>'+(lineage?"<small>พ่อแม่ "+lineage+"</small>":"")+(chowAge(d)<26?"<small>โตอีก "+(26-chowAge(d))+" วัน</small>":"")+"</div></div>";
    }
    chowPage("🧬 ครอบครัวเชาเชา",html+'<small>กติกาในเกม · cc ให้ขนครีมเสมอ ถ้าไม่ใช่ cc มี B จะได้สีดำ ส่วน bb ได้สีส้มแดง</small></section>',actions);
    viewer?.mount();
  }
  function clubSpot(){
    const p=Le[0]?.pos;
    if(!p||Se||ho||j.sleeping||ccsLookout||ccsRide||ccsCoaster?.riding)return "";
    if(islandPierHeight(p.x-CCS_ISLE.x,p.z-CCS_ISLE.z)!==null&&p.z-CCS_ISLE.z<-7)return "เกาะประภาคาร";
    if(pierFloor(p.x,p.z)!==null&&p.z>Rt+4)return "สะพานทะเล";
    const r=Math.hypot(p.x-kn.x,p.z-kn.z);
    if(r>=6.8&&r<9)return "ริมบ่อ";
    return "";
  }
  function clubTideText(){
    const v=Ph+.12;
    return (v>.095?"น้ำสูง":v<-.095?"น้ำต่ำ":Math.sin(4*Math.PI*j.time)>0?"น้ำกำลังขึ้น":"น้ำกำลังลง")+
      " ("+(v>0?"+":"")+Math.round(v*100)+" ซม.)";
  }
  function clubFishPool(spot){
    const sea=spot!=="ริมบ่อ",night=j.time<.25||j.time>=.75;
    return T3.filter(f=>!!f.sea===sea).map(f=>{
      let w=f.w;
      if(f.id==="reef")w*=Ph<-.17?2:1;
      if(f.id==="bass")w*=Ph>-.07?2:1;
      if(f.id==="moon")w*=(night?3:1)*(spot==="เกาะประภาคาร"?2:1);
      if(z.tools.rod&&(f.id==="moon"||f.id==="gold"))w*=2;
      return {f,w};
    });
  }
  function clubCatch(f){
    const book=chowClub().fish,record=book[f.id]??={count:0,best:0};
    const cm=Math.round((f.size||32)*(.55+Math.random()*.9));
    record.count++;record.best=Math.max(cm,record.best);
    return cm;
  }
  function clubFishing(){
    const spot=clubSpot(),book=chowClub().fish;
    const actions={home:chowHome,cast:xT,rod:()=>{
      if(z.tools.rod||z.money<350)return De("ต้องใช้ 350 เหรียญ");
      z.tools.rod=true;z.money-=350;_t(z);Ei();clubFishing();
    }};
    let html='<p>'+clubTideText()+' · สูงสุด 06:00 / 18:00 · ต่ำสุด 00:00 / 12:00</p>'+
      (spot?chowButton("cast","หย่อนเบ็ด · "+spot+" ⚡ 2"):"<p>ไปริมบ่อ บนสะพานทะเล หรือท่าเรือเกาะประภาคารเพื่อเริ่มตกปลา</p>")+
      chowButton("home","กลับ")+'<p>น้ำต่ำพบปลานกแก้วมากขึ้น น้ำสูงเหมาะกับปลากะพง ลองล่าปลาแสงจันทร์ที่เกาะตอนกลางคืน</p>'+
      (z.tools.rod?"<b>เบ็ดพิเศษ · ดึงง่ายขึ้น</b>":chowButton("rod","อัปเกรดเบ็ด 350 เหรียญ"));
    for(const f of T3){
      const r=book[f.id],k="fish:"+f.id,n=z.inv[k]||0;
      html+='<div class="row" style="display:block">'+f.icon+" "+f.name+" · "+(f.sea?"ทะเล":"บ่อ")+
        "<br>"+(r?r.count+" ตัว · สถิติ "+r.best+" ซม.":"ยังไม่พบ")+
        (n?chowButton(f.id,"ขาย "+n+" ตัว · "+n*f.sell+" เหรียญ"):"")+"</div>";
      actions[f.id]=()=>{
        const count=z.inv[k]||0;if(count<=0)return;
        delete z.inv[k];z.money+=count*f.sell;_t(z);Ei();ccsPackUI();clubFishing();
      };
    }
    chowPage("🎣 บันทึกนักตกปลา",html,actions);
  }
  function chowHome(){
    const c=chowClub();
    chowPage("ชมรมเชาเชา",'<p>🌊 '+clubTideText()+'</p>'+
      chowButton("family","🧬 ครอบครัวและ DNA")+
      chowButton("show","🏆 ประกวดสุนัข · แชมป์ "+c.cups+" ครั้ง")+
      chowButton("fish","🎣 ตกปลา · "+Object.keys(c.fish).length+"/"+T3.length+" ชนิด"),
      {family:chowFamily,show:chowShow,fish:clubFishing});
  }
  function chowClubButton(){
    const b=document.createElement("button");b.className="chip btn";b.id="chowClubBtn";
    b.textContent="🐾 ชมรมเชาเชา";b.onclick=()=>{ccsMoreClose();chowHome()};
    it("more").prepend(b);
  }
