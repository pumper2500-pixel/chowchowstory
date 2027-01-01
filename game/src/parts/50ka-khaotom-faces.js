  // Stable save IDs. Shape = cheek width, ear height, muzzle width and projection.
  const chowFaces = [
    ["A","ต้นฉบับ", [0,0,0,0], [0,0]],
    ["B","แก้มกลม", [.115,-.015,.025,-.028], [0,0]],
    ["C","ตาใส", [-.028,0,0,0], [.011,.009]],
    ["D","หูตั้ง", [-.115,.065,-.12,.04], [.006,.005]],
    ["E","ปากอิ่ม", [0,0,.36,.025], [0,0], [.027,.835,.080,.018]],
    ["F","หมีน้อย", [.091,-.021,-.055,-.015], [.009,.008]],
    ["G","หน้าหมีง่วง", [.15,-.02,0,0], [0,0], [.018,.80,.10,0], 1, null, null, [1.9,.9,0,0], 1]   // v385: ตามคลิปน้องที่พี่ปั๊มส่ง · v395: ขนแก้มฟูยาวแบบหน้า J เดิม (W.x)
  ];
  // v395: พี่ปั๊มให้เหลือ 7 หน้า (A–G) เซฟเก่าที่เป็นหน้า H I J โหลดเป็นหน้า G
  const CHOW_GONE = { H: "G", I: "G", J: "G" };
  function chowProfile(id){
    id = CHOW_GONE[id] ?? id;
    return chowFaces.find(row=>row[0]===id) || chowFaces[4];
  }
  function chowInkValues(){
    return [0,1,2].map(i=>Math.min(100,Math.max(0,Number(z.chowInk?.[i])||0)));
  }
  function chowInkApply(rig){
    rig?.ud?.uMuzzleInk?.value.set(...chowInkValues().map(v=>v/100));
  }
  // Stored as small indices, independent of localized labels.
  const chowLooks396=[
    ["ทรงจมูก",["เล็กมน","รีอิ่ม","กว้างมน","ปลายเรียว","แบนกว้าง"]],
    ["สีจมูก",["น้ำตาลเข้ม","น้ำตาลอมชมพู","ดำธรรมชาติ","น้ำตาลแดงสองโทน","ดำอมเทา"]],
    ["ทรงปาก",["ตามใบหน้า","โค้งมน","กระชับ"]],
    ["รอยดำ",["จางแนวกลาง","เข้มเต็มปาก","แผ่ออกด้านข้าง","แคบแนวตั้ง","ฟุ้งใต้จมูก"]]
  ];
  function chowLook396(values){
    return chowLooks396.map(([,names],i)=>{
      const v=values?.[i];
      return Number.isInteger(v)&&v>=0&&v<names.length?v:[0,2,0,0][i];
    }).concat(Math.max(1,Math.min(100,Math.round(Number(values?.[4])||100))));
  }
  function chowCross396(a,b){
    const other=chowLook396(b.look396);
    const fromA=Math.random()<.5;
    return chowLook396(a.look396).map((v,i)=>(i>=3?fromA:Math.random()<.5)?v:other[i]);
  }
  function chowDescription396(look){
    return chowLook396(look).map((v,i)=>i===4?v+"%":chowLooks396[i][0]+" "+chowLooks396[i][1][v]).join(" · ");
  }
  function chowForm396(host){
    const values=chowLook396(z.look396);
    const choices=chowLooks396.map(([name,options],i)=>[name,options,values[i]]);
    if(WA)choices.push(["สีขน",Object.values(o0).map(v=>v.name),Object.keys(o0).indexOf(z.coat||"orange")]);
    host.insertAdjacentHTML("beforeend",choices.map(([name,options,v],i)=>
      '<label style="display:flex;align-items:center;justify-content:space-between;margin:5px 0">'+name+
      '<select data-look396="'+i+'" style="font:inherit;width:65%;padding:5px;border-radius:9px;background:#fff;color:#422">'+
      options.map((t,j)=>'<option value="'+j+'" '+(j===v?'selected':'')+'>'+t+'</option>').join("")+'</select></label>').join(""));
  }
  function chowEdit396(host,input){
    if(!chowCanPick())return;
    const i=Number(input.dataset.look396),v=Number(input.value);
    if(!Number.isInteger(v)||v<0)return;
    if(i===4){
      if(!WA||!Object.keys(o0)[v])return;
      z.coat=Object.keys(o0)[v];
      Le[0]?.rig?.setCoat(z.coat);
    }else{
      if(!Number.isInteger(i)||!chowLooks396[i]?.[1][v])return;
      z.look396=chowLook396(z.look396);
      z.look396[i]=v;
    }
    chowApply(Le[0]?.rig,z.chowFace);
    _t(z);
    chowRefresh(host);
  }
  function chowApply(rig,id,look=rig===Le[0]?.rig?z.look396:null){
    const u=rig?.uni;
    if(!u?.uChowShape)return;
    const [, ,shape,eyes,jowl,fold,fT,fU,fW,eA]=chowProfile(id);
    const [nose,pigment,mouth,pattern,opacity]=chowLook396(look);
    if(rig.ud?.uVariant){
      rig.ud.uVariant.value=look||fold?nose:-1;
      rig.ud.uPigment.value=pigment;
      rig.ud.uPattern.value=pattern;
      rig.ud.uMark397.value=opacity/100;
    }
    if(u.uLip396)u.uLip396.value=mouth;
    rig.ccsHd8=null;
    if(rig===Le[0]?.rig)chowInkApply(rig);
    u.uChowShape.value.set(...shape);
    u.uChowJowl?.value.set(...(jowl??[0,.81,.085,0]));
    u.uChowEyes.value.set(...eyes);
    u.uChowFold && (u.uChowFold.value=fold??0);
    rig.faceI && ccsLipAttr(rig);   // v391: แยกริมฝีปากบนออกจากคาง (ทำครั้งเดียว ทุกตัวใช้โมเดลร่วมกัน)
    u.uChowA && (u.uChowA.value=eA??0);   // หน้า G ใช้ตาแบบหน้า A
    u.uChowT && (u.uChowT.value.set(...(fT??[1,1,1,0])),u.uChowU.value.set(...(fU??[0,1,0,0])),u.uChowW.value.set(...(fW??[0,0,0,0])));
    chowHat9(rig);
  }
  // หน้า G มีขนฟูบนหัว (W.y): ตอนใส่หมวก/ฮู้ดปิดขนฟูบนหัว หมวกจึงไม่จมขน
  function chowHat9(rig){
    const u=rig?.uni;
    if(!u?.uChowU)return;
    if(!rig.ccsHd9){if(rig.ccsHd8){u.uChowU.value.w=rig.ccsHd8[0];u.uChowW.value.y=rig.ccsHd8[1];rig.ccsHd8=null}return}
    if(u.uChowU.value.w>0||u.uChowW.value.y>0){rig.ccsHd8=[u.uChowU.value.w,u.uChowW.value.y];u.uChowU.value.w=u.uChowW.value.y=0}
  }
  function chowInit(save,source){
    // Autosaves (including coat changes) can happen before the first Start.
    if(source==="fresh")save.chowFacePending=true;
    if(save.chowFacePending||save.look396)save.look396=chowLook396(save.look396);
    save.chowFace=chowProfile(save.chowFace)[0];
  }
  function chowCanPick(){
    return WA || (!j.started && z.chowFacePending===true);
  }
  function chowSelect(id){
    if(!chowCanPick() || chowProfile(id)[0]!==id)return false;
    z.chowFace=id;
    z.look396=chowLook396(z.look396);
    chowApply(Le[0]?.rig,id);
    _t(z);
    return true;
  }
  function chowConfirm(){
    if(z.chowFacePending===true){
      delete z.chowFacePending;
      _t(z);
    }
  }
  // One independent portrait rig, rendered on demand only. Never move the player.
  let chowStudio;
  function chowStudioGet(){
    if(!Fc())return null;
    if(!chowStudio){
      const scene=new pc(),camera=new Tn(30,1,.05,30);
      const count=ccsFurList.length;
      let rig;
      try{rig=ui(z.coat??"orange",.8)}finally{ccsFurList.length=count}
      rig.uni.uJaw.value=0;
      rig.ud.uChinF.value=1;
      const sun=new hr(0xfff1db,2.32);
      sun.position.set(.34,.71,.616);
      scene.background=new ae(0xb3d6bb);
      scene.add(rig.root,sun,new Tc(0xe6f5ff,0xb5a48e,1.82));
      camera.position.set(0,.78,2.23);camera.lookAt(0,.676,0);
      const size=240;
      const target=new qn(size,size,{colorSpace:Ye,samples:Math.min(4,dn.capabilities.maxSamples)});
      chowStudio={scene,camera,rig,target,size,pixels:new Uint8Array(size*size*4)};
    }
    return chowStudio;
  }
  function chowPortrait(canvas,id,pose=-1){
    if(!canvas.isConnected || !chowStudioGet())return;
    const {scene,camera,rig,target,size,pixels}=chowStudio;
    rig.setCoat(z.coat??"orange");chowApply(rig,id,z.look396);chowInkApply(rig);
    if(pose>=0){
      camera.position.set(0,.81,2.96);camera.lookAt(0,.5,0);
      rig.root.rotation.y=pose===0?.6:0;
      rig.uni.uHeadY.value=pose===2?.48:0;
      ccsGreetingBones(rig,pose===1?.97:0);
    }else{
      camera.position.set(0,.78,2.23);camera.lookAt(0,.676,0);
      rig.root.rotation.y=rig.uni.uHeadY.value=rig.uni.uGreeting.value=0;
    }
    const old=dn.getRenderTarget(),auto=dn.autoClear;
    try{
      dn.autoClear=true;
      dn.setRenderTarget(target);
      dn.render(scene,camera);
      dn.setRenderTarget(old);
      dn.readRenderTargetPixels(target,0,0,size,size,pixels);
    }finally{dn.setRenderTarget(old);dn.autoClear=auto}
    const ctx=canvas.getContext("2d"),img=ctx.createImageData(size,size);
    for(let i=0;i<size;i++)img.data.set(pixels.subarray(i*size*4,(i+1)*size*4),(size-1-i)*size*4);
    ctx.putImageData(img,0,0);
  }
  function chowRefresh(host){
    if(!host)return;
    const coatSelect=host.querySelector('[data-look396="4"]');
    if(coatSelect)coatSelect.selectedIndex=Object.keys(o0).indexOf(z.coat||"orange");
    const ink=host.querySelector("[data-ink-panel]");
    if(ink)ink.hidden=(z.coat??"orange")!=="orange";
    const [id,label]=chowProfile(z.chowFace);
    host.querySelector("strong").textContent=id+" · "+label;
    for(const btn of host.querySelectorAll("[data-chow-face]")){
      const active=btn.dataset.chowFace===id;
      btn.setAttribute("aria-pressed",String(active));
      btn.style.background=active?"#ffda58":"#fffdf7";
      btn.style.borderColor=active?"#492e17":"#dbc7a5";
    }
    const canvas=host.querySelector("canvas");
    try{chowPortrait(canvas,id)}catch(err){canvas.hidden=true;console.warn("Chow portrait",err)}
  }
  function chowPicker(host){
    if(!host||!chowCanPick())return;
    host.innerHTML='<div style="font-weight:700;color:#a32970">ใบหน้าข้าวต้ม · <strong aria-live="polite"></strong></div>'+
      '<div style="display:grid;grid-template-columns:32% 1fr;gap:8px;align-items:center;margin:6px 0">'+
      '<canvas width="240" height="240" aria-label="ตัวอย่างใบหน้า" style="position:static;width:100%;height:auto;border-radius:18px;border:2px solid #664427"></canvas>'+
      '<div role="group" aria-label="เลือกใบหน้า" style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:4px">'+
      chowFaces.map(([id,name],i)=>'<button type="button" data-chow-face="'+id+'" style="'+(i%2===0&&i===chowFaces.length-1?'grid-column:span 2;':'')+'cursor:pointer;font:600 13px Mitr,sans-serif;color:#432912;border:2px solid;border-radius:12px;padding:6px 0">'+id+' '+name+'</button>').join("")+
      '</div></div><div style="font-size:12px;line-height:1.5;margin-bottom:8px">'+
      (WA?"แอดมินเปลี่ยนหน้าได้ตลอด · บันทึกทันที":"เลือกครั้งเดียว · กดออกเดินเพื่อยืนยัน")+'</div>';
    host.insertAdjacentHTML("beforeend",'<div data-ink-panel style="padding:6px 0"><b>สีดำบนหน้า · เฉพาะสีต้นฉบับ</b>'+
      ["จมูก","รอบปาก","ปากล่าง"].map((name,i)=>'<label style="display:flex;gap:6px;align-items:center">'+name+
        '<input style="flex:1;min-width:50px" data-ink="'+i+'" type="range" min="0" max="100" value="'+chowInkValues()[i]+'"><output>'+chowInkValues()[i]+'%</output></label>').join("")+
      '<button type="button" data-ink-reset>คืนสีเดิม</button></div>');
    chowForm396(host);
    host.insertAdjacentHTML("beforeend",'<label style="display:flex;gap:8px;align-items:center;padding:8px 0">ความเข้มรอยดำ<input data-mark397 type="range" min="1" max="100" step="1" style="min-width:55px;flex:1;accent-color:#196350" value="'+chowLook396(z.look396)[4]+'"><output style="min-width:4em">'+chowLook396(z.look396)[4]+'%</output></label><small>🎮 ↑↓ เลื่อน · ←→ ปรับ · A เลือก · B ยกเลิก</small>');
    host.oninput=e=>{
      if(e.target.matches("[data-mark397]")&&chowCanPick()){
        z.look396=chowLook396(z.look396);
        z.look396[4]=e.target.valueAsNumber;
        e.target.nextElementSibling.textContent=e.target.value+"%";
        chowApply(Le[0]?.rig,z.chowFace,z.look396);
        chowRefresh(host);return;
      }
      if(!e.target.matches("[data-ink]")||!chowCanPick()||(z.coat??"orange")!=="orange")return;
      z.chowInk=chowInkValues();
      z.chowInk[+e.target.dataset.ink]=+e.target.value;
      e.target.nextElementSibling.textContent=e.target.value+"%";
      chowInkApply(Le[0]?.rig);chowRefresh(host);
    };
    host.onchange=e=>{if(e.target.matches("[data-mark397]")&&chowCanPick())return _t(z);if(e.target.matches("[data-look396]"))return chowEdit396(host,e.target);if(e.target.matches("[data-ink]")&&chowCanPick())_t(z)};
    host.onclick=e=>{
      if(e.target.closest("[data-ink-reset]")&&chowCanPick()&&(z.coat??"orange")==="orange"){
        z.chowInk=[0,0,0];chowInkApply(Le[0]?.rig);_t(z);chowPicker(host);return;
      }
      const btn=e.target.closest("[data-chow-face]");
      if(btn&&chowSelect(btn.dataset.chowFace))chowRefresh(host);
    };
    chowRefresh(host);
  }
  function chowStartPicker(){
    if(!chowCanPick())return;
    const host=document.createElement("section");
    host.id="chowStartFace";
    const guide=it("menu").querySelector(".card > ul");
    if(guide){
      const fold=document.createElement("details");
      fold.innerHTML='<summary style="cursor:pointer;font-size:14px">วิธีเล่นและปุ่มควบคุม</summary>';
      guide.before(fold);
      fold.append(guide);
    }
    it("coats").after(host);
    chowPicker(host);
  }
