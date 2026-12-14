  const harbor={stalls:[],active:false,notes:[],beat:-1,song:0};
  function harborOpen(){const hour=(j.time%1)*24;return hour>=18&&hour<23}
  function harborPanel(title,body,actions=[]){
    Gi(title,'<div class="harbor">'+body+actions.map(([name,fn],i)=>'<button data-port="'+i+'" '+(fn?'':'disabled')+'>'+name+'</button>').join('')+'</div>');
    Ea.querySelectorAll('[data-port]').forEach(el=>el.onclick=ev=>{
      ev.stopPropagation();
      if(Ea.contains(el)&&!el.disabled)actions[+el.dataset.port][1]();
    });
  }
  function harborPay(price){
    if(z.money<price){De("เงินไม่พอ",1500);return false}
    z.money-=price;return true;
  }
  function harborCommit(){_t(z);Ei();ke("coin")}
  function harborSite(x0,z0,width,depth){
    const p=new H();
    for(let r=0;r<100;r++){
      const x=x0+(r%2?1:-1)*Math.ceil(r/2)*.75;
      if(Math.abs(x)<5||Math.abs(x)>136)continue;
      let ok=true;
      for(let a=-width;a<=width+.01&&ok;a+=.5)for(let b=0;b<=depth;b+=.5){
        p.set(x+a,0,z0+b);
        if(ri(p,.56)||b4(p.x,p.z)>.18){ok=false;break}
      }
      if(ok)return new H(x,0,z0);
    }
    return null;
  }
  function harborInit(){
    if(harbor.base||Se||!Rn||!Le[0])return;
    const base=harborSite(9,Rt-14,6,4)||harborSite(-16,Rt-9,6,4)||harborSite(45,Rt-14,6,4)||harborSite(-75,Rt-8,6,4);
    if(!base){harbor.retry=performance.now()+30000;return}
    harbor.base=base;
    const market=harbor.market=new J();K.add(market);market.position.copy(base);
    const wood=Ae(0x814632,.8),ivory=Ae(0xffecd1,.85),gold=new X({color:0xffd282,emissive:0xffa32f,emissiveIntensity:1.5});
    const box=(g,w,h,d,m,x,y,z)=>ccsRoundedMesh(g,w,h,d,.028,m,x,y,z);
    const sphere=new we(1,10,8);
    function lamp(g,x,y,z,r,m){
      const o=new R(sphere,m);o.scale.set(r,r*1.34,r);o.position.set(x,y,z);g.add(o);return o;
    }
    const glow=new En(0xffba67,5,8,1.7);
    glow.position.set(0,2.5,1.45);market.add(glow);
    const labels=["ครัวริมเล","หอยแลกมุก","เกมงานวัด","เวทีริมคลื่น"];
    for(let i=0;i<4;i++){
      const g=new J(),x=(i-1.5)*3.05;
      g.position.x=x;market.add(g);
      const color=Ae([0xbd4943,0x19867c,0x3f649f,0x754a87][i],.68);
      harbor.stalls.push({x:base.x+x,z:base.z,hw:1.25,hd:.78,label:labels[i]});
      box(g,2.48,.15,1.52,wood,0,.12,0);
      for(const side of [-1,1]){
        box(g,.09,2.4,.09,wood,side*1.16,1.25,.48);
        lamp(g,side*1.07,1.89,.84,.13,gold);
        if(i<3)lamp(g,side*.88,.27,.58,.23,wood);
      }
      for(let k=-4;k<=4;k++){
        const m=k%2?ivory:color;
        box(g,.307,.09,1.96,m,k*.305,2.48,0).rotation.x=.15;
        box(g,.307,.22,.08,m,k*.305,2.26,.94);
      }
      ccsDesignSign(g,labels[i],1.78,.43,0,1.91,.87,"#34212a","#ffedbf",0,.85);
      const npc=Ic(Sh[(i+2)%Sh.length]);g.add(npc.root);npc.root.position.set(0,.2,-.28);
      harbor.notes.push(npc);
      if(i===2){
        box(g,1.43,.2,.69,ivory,0,1,.55);
        box(g,1.33,.04,.59,Ae(0x32c7df,.2),0,1.1,.55);
        for(let q=-2;q<=2;q++)lamp(g,q*.23,1.13,.55+.14*Math.sin(q*4),.045,Ae(0xff702b,.4)).scale.x=.09;
      }
      if(i<3){
        box(g,2.3,.61,.6,color,0,.53,.52);
        box(g,2.48,.1,.78,wood,0,.88,.52);
        for(let k=-1;k<=1;k++){
          if(i===0){
            const meal=ccsMarketFood(["chicken","salmon","fruit"][k+1]).clone();
            const bounds=new mt().setFromObject(meal),sz=bounds.getSize(new H());
            meal.scale.multiplyScalar(.46/(Math.max(sz.x,sz.y,sz.z)||1));meal.position.set(k*.65,.96,.55);g.add(meal);
          }else if(i===1){
            const shell=ccsLootMesh(k?"shell":"pearl");shell.position.set(k*.61,.99,.55);g.add(shell);
          }else{
            const balloon=Ae([0xff5062,0xffbe36,0x43d9ca][k+1],.33);
            for(const side of [-1,1])lamp(g,side*.9,1.1+.23*k,.36,.105,balloon);
          }
        }
      }else{
        box(g,1.86,.33,.44,color,0,.93,.35);
        for(let k=0;k<12;k++)box(g,.13,.04,.36,ivory,k*.15-.825,1.12,.36);
        for(let k of [-1,1])box(g,.35,.7,.4,wood,k*1.03,.55,.34);
      }
    }
    for(let k=0;k<=16;k++)lamp(market,-6+k*.75,2.91+.18*Math.cos(k*Math.PI/4),.72,.075,gold);
    for(let k=-6;k<6;k+=3)ccsDesignTube(market,[[k,3.1,.72],[k+1.5,2.73,.72],[k+3,3.1,.72]],.014,wood);
  }
  function harborTick(dt,time){
    if(!j.started||(!harbor.base&&(!harborOpen()||performance.now()<harbor.retry)))return;
    harborInit();if(!harbor.base)return;
    const open=harborOpen(),p=Le[0].pos;
    if(open!==harbor.active){
      harbor.active=open;
      for(const stall of harbor.stalls){
        if(open)pt.push(stall);
        else {const i=pt.indexOf(stall);if(i>=0)pt.splice(i,1)}
      }
      if(open&&!Se){
        if(harbor.stalls.some(a=>Math.abs(a.x-p.x)<1.8&&Math.abs(a.z-p.z)<1.32))p.z=harbor.base.z+1.6;
        De("🏮 ตลาดเปิดแล้ว · ริมหาดใกล้สะพาน 18–23 น.",3500);
      }
    }
    harbor.market.visible=open&&!Se&&p.distanceTo(harbor.base)<85;
    if(harbor.market.visible){
      harbor.notes.forEach((rig,i)=>{Qi(rig,dt,0,0);if(i===3)rig.root.position.y=.22+.035*Math.sin(time*7)});
      const beat=Math.floor(time*3),dist=Math.hypot(p.x-harbor.stalls[3].x,p.z-harbor.base.z);
      if(dist<14&&beat!==harbor.beat&&zh?.state==="running"&&!document.hidden){
        harbor.beat=beat;
        const note=harbor.song?[7,9,12,14,12,9,7,4,5,7,9,5,4,2,0,2][beat%16]:[0,4,7,11,9,7,4,2,0,4,7,12,11,7,2,4][beat%16];
        const osc=zh.createOscillator(),gain=zh.createGain(),t=zh.currentTime;
        osc.frequency.value=261.63*2**(note/12);gain.gain.setValueAtTime(.0001,t);
        gain.gain.linearRampToValueAtTime(.04*(1-dist/14),t+.018);gain.gain.exponentialRampToValueAtTime(.0001,t+.45);
        osc.connect(gain).connect(zh.destination);osc.start();osc.stop(t+.48);
      }
    }
  }
  function harborNearby(p){
    if(!harbor.active||!harborOpen()||Se||j.sleeping)return -1;
    return harbor.stalls.findIndex(s=>Math.abs(p.x-s.x)<1.52&&p.z>s.z&&p.z-s.z<2.55);
  }
  function harborMenu(i){
    if(i<0||harborNearby(Le[0].pos)!==i)return qs();
    ccsV126Save();
    const title=harbor.stalls[i].label;
    if(i===0){
      const foods=[["chicken","ไก่ย่าง",35],["salmon","แซลมอนย่าง",55],["fruit","ผลไม้รวม",20]];
      harborPanel(title,"ซื้อใส่เป้ · มี "+z.money+" เหรียญ",foods.map(([key,name,price])=>[name+" · "+price+" เหรียญ",()=>{
        if(!ccsBagRoom("pk",key))return ccsBagFullMsg(true);
        if(!harborPay(price))return;
        ccsPack().push({k:key,l:ccsPackFind(key)?.label??name});
        ccsPackVis();ccsPackUI();harborCommit();qs();De("🎒 ได้รับ"+name,1800);
      }]));
    }else if(i===1){
      harborPanel(title,"มีเปลือกหอย "+z.ing.shell+" ชิ้น · ไข่มุก "+z.ing.pearl+" เม็ด",[
        ["แลก 5 เปลือกหอยเป็นไข่มุก 1 เม็ด",z.ing.shell>=5?()=>{
          if(z.ing.shell<5)return;
          z.ing.shell-=5;
          if(!ccsBagRoom("ing","pearl")){z.ing.shell+=5;return ccsBagFullMsg(true)}
          z.ing.pearl++;ccsPackUI();harborCommit();harborMenu(i);
        }:null]
      ]);
    }else if(i===2){
      harborPanel(title,"รอบละ 5 เหรียญ · ชนะรับ 12 เหรียญ",[
        ["🐟 ตักปลา",()=>harborPlay(false)],["🎯 ปาลูกโป่ง",()=>harborPlay(true)]
      ]);
    }else{
      harborPanel(title,"เลือกเพลงให้เวทีคืนนี้",["คลื่นยามเย็น","ดาวเหนืออ่าว"].map((n,k)=>[(harbor.song===k?"♫ ":"")+n,()=>{harbor.song=k;qs();De("♫ "+n,1500)}]));
    }
  }
  function harborPlay(dart){
    if(harborNearby(Le[0].pos)!==2||!harborPay(5))return;
    _t(z);Ei();
    const name=dart?"ปาลูกโป่ง":"ตักปลา";
    if(dart){
      const order=ccsShuf([1,2,3,4,5,6],Math.floor(Math.random()*10000));
      let next=1;
      const end=performance.now()+8000;
      harborPanel(name,'<strong style="grid-column:1/-1">ปาตามลำดับ 1 ถึง 6 ภายใน 8 วินาที</strong><div class="portTimer"></div>',order.map(n=>["🎈 "+n,()=>{
        if(performance.now()>end||n!==next)return finish(false);
        Ea.querySelector('[data-port="'+order.indexOf(n)+'"]').disabled=true;
        if(++next===7)finish(true);
      }]));
      const timer=Ea.querySelector(".portTimer");
      timer.onanimationend=()=>{if(js.classList.contains("on")&&Ea.contains(timer))finish(false)};
      return;
    }
    const target=25+Math.random()*50;
    harborPanel(name,'กดให้ตรงแถบสีเหลือง · มี 3 ครั้ง<div class="portTrack" style="--target:'+target+'%"><span>'+'🐟'+'</span></div><small></small>',[["ตักเลย",attempt]]);
    const track=Ea.querySelector(".portTrack"),icon=track.firstElementChild;
    let tries=3;
    function attempt(){
      const a=track.getBoundingClientRect(),b=icon.getBoundingClientRect();
      const hit=Math.abs((b.left+b.width/2-a.left)/a.width*100-target)<=10;
      if(!hit&&--tries>0){
        track.nextElementSibling.textContent="พลาดนิดเดียว · เหลือ "+tries+" ครั้ง";return;
      }
      finish(hit);
    }
    function finish(hit){
      if(hit){z.money+=12;harborCommit()}
      harborPanel(name,hit?"สำเร็จ! รับ 12 เหรียญ":"หมดโอกาสแล้ว",[["เลือกเกมอีกครั้ง",()=>harborMenu(2)],["ออก",qs]]);
    }
  }
