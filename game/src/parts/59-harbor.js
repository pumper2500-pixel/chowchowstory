  const harbor={stalls:[],active:false,notes:[],leds:[],steam:[],beat:-1,song:0};
  const harborTracks=[
    {name:"คลื่นยามเย็น",icon:"🌊",genre:"ฟังสบาย",bpm:91,key:261.63,roots:[0,-3,5,7],melody:[0,4,7,11,9,7,4,2,0,4,7,12,11,7,4,2,5,9,12,16,14,12,9,7,4,2,0,-3,0,2,4,7]},
    {name:"ดาวเหนืออ่าว",icon:"🌟",genre:"จังหวะสดใส",bpm:122,key:293.66,roots:[0,5,-3,7],melody:[7,9,12,14,12,9,7,4,5,7,9,5,4,2,0,2,7,11,14,16,14,11,9,7,5,4,2,0,2,4,7,9]},
    {name:"ไฟร็อกริมอ่าว",icon:"🎸",genre:"Rock",bpm:146,key:164.81,roots:[0,3,5,7],melody:[0,null,7,0,10,7,3,null,3,3,10,7,12,null,10,7,5,null,12,5,15,12,10,null,7,7,14,12,10,7,3,0]},
    {name:"หัวใจสีฟ้า",icon:"💙",genre:"Pop",bpm:112,key:261.63,roots:[0,-3,5,7],melody:[7,9,12,null,12,14,16,14,12,9,7,null,4,7,9,12,12,14,17,16,14,12,9,null,11,14,19,17,14,12,7,null]},
    {name:"อุ้งเท้ากรูฟ",icon:"🪩",genre:"Funk",bpm:108,key:196,roots:[0,5,3,7],melody:[0,null,7,10,null,12,10,null,5,7,null,12,15,null,12,7,3,null,10,12,null,15,12,10,7,null,14,12,null,10,7,null]},
    // v322: เพลงใหม่ 2 เพลง
    {name:"บอสซาริมท่า",icon:"🌴",genre:"Bossa Nova",bpm:132,key:220,roots:[0,5,-2,3],melody:[12,null,10,7,null,5,7,null,8,7,null,5,3,null,5,null,7,null,12,10,null,7,5,null,3,5,null,7,null,null,0,null]},
    {name:"แจ๊สหางกระดิก",icon:"🎷",genre:"Swing Jazz",bpm:138,key:174.61,roots:[0,5,2,7],melody:[0,4,7,9,10,9,7,4,5,null,9,12,14,12,9,null,7,9,10,12,14,null,12,10,9,7,5,4,2,null,0,null]}
  ];
  function harborOpen(){const hour=(j.time%1)*24;return hour>=18}
  function seaShopOpen(){const h=(j.time%1)*24;return h>=9&&h<18}
  function harborFade(rig,on,dt){
    if(rig?.trip403)return;
    if(!rig)return;
    const root=rig.root,target=Number(on);
    if(rig.marketAlpha===target)return;
    if(!rig.marketParts){
      const clones=new Map();
      root.traverse(o=>{
        if(!o.isMesh)return;
        function local(m){
          if(!clones.has(m))clones.set(m,m.clone());
          return clones.get(m);
        }
        o.material=Array.isArray(o.material)?o.material.map(local):local(o.material);
      });
      rig.marketParts=[...clones.values()].map(m=>({m,opacity:m.opacity,transparent:m.transparent,depth:m.depthWrite}));
      rig.marketAlpha=target;
    }
    const a=rig.marketAlpha=Math.min(1,Math.max(0,rig.marketAlpha+(on?1:-1)*dt/.9));
    root.visible=a>0;
    for(const {m,opacity,transparent,depth} of rig.marketParts){
      const blending=transparent||a<1;
      if(m.transparent!==blending){m.transparent=blending;m.needsUpdate=true}
      m.depthWrite=depth&&a===1;m.opacity=opacity*a;
    }
  }
  // Schedule on the audio clock so a slow render frame doesn't change the tempo.
  function harborStop(){
    const band=harbor.band;if(!band)return;
    clearInterval(band.timer);harbor.band=null;
    band.bus.gain.setTargetAtTime(0,band.ctx.currentTime,.025);
    setTimeout(()=>band.bus.disconnect(),180);
  }
  async function harborSong(k){
    harborStop();
    const ctx=_i();
    if(!ctx)return De("เครื่องนี้เปิดเสียงไม่ได้",2200);
    const band=harbor.band={ctx,bus:ctx.createGain(),step:0};
    try{
      if(ctx.state!=="running")await ctx.resume();
      if(harbor.band!==band)return;
      if(!harborOpen()||ctx.state!=="running")throw Error();
      const track=harborTracks[k];
      if(!track)throw Error("Unknown track");
      harbor.song=k;band.next=ctx.currentTime+.025;
      band.bus.connect(ctx.destination);
      function note(freq,t,v,len,type,drum=false){
        const osc=ctx.createOscillator(),g=ctx.createGain();
        osc.type=type;osc.frequency.setValueAtTime(freq,t);
        if(drum)osc.frequency.exponentialRampToValueAtTime(45,t+.1);
        g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.012);
        g.gain.exponentialRampToValueAtTime(.0001,t+len);
        osc.connect(g).connect(band.bus);osc.start(t);osc.stop(t+len+.01);
      }
      function schedule(){
        const p=Le[0]?.pos,s=harbor.stalls[2],dist=p?Math.hypot(p.x-s.x,p.z-s.z):99;
        if(!harborOpen()||Se||dist>18||document.hidden||!j.started)return harborStop();
        const now=ctx.currentTime;
        band.bus.gain.setTargetAtTime(Math.min(1,(18-dist)/13)*1.3,now,.06);   // v323: ดังขึ้น 30% ทุกเพลง (ยอดเสียงสูงสุดราว .46 ยังไม่แตก)
        band.next=Math.max(now,band.next);
        while(band.next<now+.22){
          const b=band.step++,t=band.next,step=30/track.bpm;
          const root=track.roots[Math.floor(b/8)%4],tone=track.melody[b%32];
          const f=track.key*2**((tone??0)/12),bass=track.key*.5*2**(root/12);
          if(k<2){
            note(f,t,.15,step*1.9,k?"sine":"triangle");
            note(f*2,t+.014,.037,step,"triangle");
            if(b%2===0)note(130.81*2**(root/12),t,.14,step*2,"sine");
          }else if(k===2){
            if(tone!==null){note(f,t,.09,step*.88,"sawtooth");note(f*1.5,t+.006,.038,step*.8,"triangle")}
            if(b%2===0||b%8===7){note(bass,t,.12,step*.92,"triangle");note(bass*2,t,.053,step*.65,"square")}
          }else if(k===3){
            if(tone!==null){note(f,t,.12,step*1.48,"triangle");note(f*2,t+.016,.024,step*.85,"sine")}
            if(b%2===0)note(bass,t,.13,step*1.65,"sine");
            if(b%8===0)for(const interval of [0,root===-3?3:4,7])note(bass*2**(1+interval/12),t,.031,step*6,"triangle");
          }else if(k===5){
            // Bossa Nova: เมโลดี้นุ่ม ๆ · เบสจังหวะ 1 กับ 2-และ · คอร์ดกีตาร์ maj7 ตีขัดจังหวะ · ริมช็อตแบบคลาฟ 3-2
            if(tone!==null){note(f,t,.1,step*1.7,"sine");note(f*2,t+.01,.02,step*.9,"triangle")}
            if([0,3,4,7].includes(b%8))note(bass*(b%8===3||b%8===7?1.5:1),t,.13,step*1.4,"sine");
            if([1,3,6].includes(b%8))for(const interval of [0,4,7,11])note(bass*2**(1+interval/12),t+interval*.002,.022,step*.9,"triangle");
            if([0,3,6,10,12].includes(b%16))note(1900,t,.03,.035,"square",true);
            note(9000,t,.006,.03,"square");
          }else if(k===6){
            // Swing Jazz: เบสเดิน 4 จังหวะ · ไลด์ฉาบ · คอร์ด 7th กระตุกตอน 2-และ · เมโลดี้แซกโซโฟน
            if(tone!==null){note(f,t,.08,step*1.2,"sawtooth");note(f,t+.004,.07,step*1.25,"sine")}
            if(b%2===0)note(bass*2**([0,4,7,9][(b/2)%4]/12),t,.14,step*1.8,"triangle");
            if(b%8===3)for(const interval of [0,4,7,10])note(bass*2**(1+interval/12),t,.026,step*.6,"triangle");
            if(b%2===0||b%4===3)note(6200,t,.012,.12,"square");
            if(b%8===4)note(240,t,.07,.09,"triangle",true);
          }else{
            if(tone!==null)note(f*2,t,.075,step*.47,"triangle");
            if([0,1,3,4,6,7].includes(b%8))note(bass*(b%8===6?1.5:b%8===7?2:1),t,.12,step*.63,"square");
            if(b%2===1)for(const interval of [0,3,7,10])note(bass*2**(1+interval/12),t,.017,step*.45,"sawtooth");
          }
          if(k<5){
            if(b%4===0||(k===2&&b%8===5))note(170,t,.14,.20,"sine",true);
            if(b%4===2)note(620,t,.041,.10,"triangle",true);
            if(k>=2)note(7200,t,.009,b%2?.065:.037,"square");
          }else if(b%8===0||(k===5&&b%8===6))note(150,t,.11,.18,"sine",true);
          band.next+=step*(k===4?(b%2===0?1.12:.88):k===6?(b%2===0?1.3:.7):1);
        }
      }
      band.timer=setInterval(schedule,70);schedule();
      if(harbor.band===band)De("♫ "+track.name,1800);
    }catch{if(harbor.band===band){harborStop();De("เปิดเสียงไม่สำเร็จ ลองเลือกเพลงอีกครั้ง",2400)}}
  }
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
  function harborInit(){
    if(harbor.base||Se||!Rn||!Le[0])return;
    const base=new H(od.x-8,od.y,od.z);
    harbor.base=base;
    const market=harbor.market=new J();K.add(market);market.position.copy(base);
    const wood=new X({map:Cn(0xb47848,"#613621"),roughness:.76}),ivory=Ae(0xffecd1,.85),gold=new X({color:0xffd282,emissive:0xffa32f,emissiveIntensity:1.5});
    const shapes=new Map();
    function box(g,w,h,d,m,x,y,z){
      const key=w+","+h+","+d;
      if(!shapes.has(key))shapes.set(key,new Dc(w,h,d,1,.028));
      const obj=new R(shapes.get(key),m);obj.position.set(x,y,z);g.add(obj);return obj;
    }
    const sphere=new we(1,10,8);
    function lamp(g,x,y,z,r,m){
      const o=new R(sphere,m);o.scale.set(r,r*1.34,r);o.position.set(x,y,z);g.add(o);return o;
    }
    const glow=new En(0xffba67,5,8,1.7);
    glow.position.set(0,2.5,1.45);market.add(glow);
    const labels=["ครัวเตาถ่าน","ตักปลา • ปาโป่ง","วงคลื่นคราม"];
    for(const i of [0,2,3]){
      const g=new J(),x=[-8,0,-4.75,.6][i];
      g.position.x=x;market.add(g);
      const color=Ae([0xbd4943,0x19867c,0x3f649f,0x754a87][i],.68);
      harbor.stalls.push({x:base.x+x,z:base.z,hw:1.25,hd:.91,label:labels[harbor.stalls.length]});
      if(i===0){harbor.notes.push(ccsSafe(()=>grillBuild(g,harbor))??Ic(Sh[2]));continue}   // v357: ครัวเตาถ่านใหม่ทั้งร้าน (60e-ccs-v357-grill.js)
      if(i===2){   // v357: ปาโป่ง · ตักปลา ใหม่ทั้งร้าน (60g-ccs-v357-fair.js)
        const st=harbor.stalls[harbor.stalls.length-1];st.x+=.40;st.hw=1.90;st.hd=1.02;
        const fr=ccsSafe(()=>fairBuild(g,harbor))??Ic(Sh[4]);harbor.notes.push(fr);ccsSafe(()=>selSetup(fr,g,"fish",1.36,-.34));continue;
      }
      const brass=Ae(0xc99352,.38),black=Ae(0x211b25,.58);
      const trim=(w,h,d,m,x,y,z)=>box(g,w,h,d,m,x,y,z);
      const disk=(r,h,m,x,y,z)=>{
        const o=new R(new re(r,r,h,24),m);o.position.set(x,y,z);g.add(o);return o;
      };
      const vendor=(x,z,n)=>{
        const rig=Ic(Sh[n]);g.add(rig.root);rig.root.position.set(x,.19,z);
        harbor.notes.push(rig);
        // v357: คนขายครัวเตาถ่านกับตักปลา ยืนบนพื้นยก เห็นครึ่งตัว ทำงานตามร้าน (พลิกเนื้อ / ถือสวิง)
        if(i!==3)ccsSafe(()=>selSetup(rig,g,i===0?"grill":"fish",x,z));
      };
      if(i===3){   // v359: เวทีดนตรีใหม่ทั้งเวที (60h-ccs-v359-stage.js) — นักดนตรียืนตำแหน่งเดิม
        g.position.y=.26;
        vendor(0,-.17,5);vendor(-.88,-.15,1);vendor(.88,-.15,0);vendor(-1.97,.08,3);
        const stage=harbor.stalls[2];stage.hw=2.15;stage.hd=1.30;stage.x-=.52;
        ccsSafe(()=>stgBuild(g,harbor));ccsBandBuild(g,harbor);continue;
      }
      vendor(i===2?-.77:0,-.17,i+2);
      trim(2.86,.2,1.84,wood,0,.09,0);
      if(i!==3)for(const side of [-1,1]){
        trim(.11,2.64,.11,wood,side*1.29,1.32,-.69);
        trim(.082,2.36,.082,wood,side*1.29,1.18,.79);
        for(const y of [.31,1.28,2.18])trim(.115,.065,.115,brass,side*1.29,y,.79);
        lamp(g,side*1.13,1.91,.89,.146,gold);
        for(const y of [1.71,2.11])disk(.09,.05,black,side*1.13,y,.89);
      }
      if(i===3){
        for(let k=-4;k<=4;k++)trim(4.64,.085,.19,wood,-.58,2.66,k*.221);
        for(const d of [-2.67,1.53]){
          trim(.144,2.6,.144,wood,d,1.31,-.7);
          trim(.43,.79,.46,black,d,.48,.62);
          for(const y of [.3,.65])disk(.149,.05,Ae(0x544850,.46),d,y,.863).rotation.x=Math.PI/2;
        }
        for(let k=-8;k<=8;k++)lamp(g,k*.26-.58,2.48+.105*Math.cos(k*.77),.98,.055,gold);
        for(let k=0;k<2;k++)trim(1.87,.095,.34,wood,-.58,.14-.08*k,1.03+k*.31);
      }else for(let k=-5;k<=5;k++){
        const m=k%2?color:ivory;
        trim(.267,.08,2.1,m,k*.262,2.55,0).rotation.x=.19;
        lamp(g,k*.262,2.32,1.02,.132,m).scale.set(.132,.135,.046);
      }
      if(i===3){
      trim(2.02,.42,.09,wood,i===3?-.575:0,2.08,.95);
      ccsDesignSign(g,labels[harbor.stalls.length-1],1.95,.36,i===3?-.575:0,2.08,1.005,[0x8a2d20,0x165450,0x194278,0x462658][i],0xffedbd,0,.94);
      }
      trim(2.45,.04,.055,gold,0,2.22,.53);
      if(i<3){
        const goods=new J();g.add(goods);(harbor.goods??=[]).push(goods);   // v325: ของขาย ซ่อนตอนร้านปิด
        trim(2.54,.71,.78,color,0,.51,.55);
        for(let q=-10;q<=10;q++)trim(.101,.61,.036,wood,q*.12,.5,.949);
        for(const y of [.2,.79])trim(2.58,.045,.055,brass,0,y,.98);
        trim(2.68,.086,.92,wood,0,.86,.56);
        const glass=new X({color:0xb2edff,transparent:true,opacity:.17,roughness:.12,depthWrite:false,side:Ke});
        const signColor=0x583221;
        trim(1.98,.42,.07,wood,0,2.61,.78);
        ccsDesignSign(g,i===2?"ปาโป่ง • ตักปลา":"ครัวเตาถ่าน",1.91,.39,0,2.61,.82,signColor,0xffe6b0);
        for(const side of [-1,1]){
          trim(.06,.45,.055,wood,side*.82,2.45,.72);
          if(i===2)for(let a=-6;a<=6;a++)lamp(g,a*.145,2.61+side*.185,.84,.019,gold);
        }
        function medal(z,y){
          trim(.84,.32,.055,wood,0,y,z);
          ccsDesignSign(g,i===2?"🎈 🎯":"🍖 🥩",.8,.306,0,y,z+.033,signColor,0xffd667);
        }
        if(i===2){
          const palette=[0xff664b,0x56c7ee,0xf8c63b,0x71cc62,0xf384c9,0xa78eef].map(c=>Ae(c,.29));
          trim(2.52,1.27,.08,wood,0,1.49,-.62);
          for(let k=-4;k<=4;k++)trim(.028,1.22,.13,brass,k*.3,1.49,-.53);
          for(let k=0;k<=3;k++)trim(2.44,.03,.13,brass,0,.89+k*.4,-.53);
          for(let n=0;n<3;n++)for(let k=0;k<8;k++){
            const x=(k-3.5)*.30,y=1.09+n*.4,m=palette[(n*3+k*5)%6];
            lamp(goods,x,y,-.48,.123,m);lamp(goods,x-.043,y+.067,-.37,.022,ivory);
          }
          for(const side of [-1,1]){
            const m=palette[side+3],x=side*1.08;
            box(goods,.014,.4,.014,brass,x,2.1,.47);
            lamp(goods,x,1.74,.47,.115,m);
            lamp(goods,x,1.91,.47,.126,m).scale.y=.11;
            for(const d of [-1,1]){
              lamp(goods,x+d*.09,2,.47,.041,m);
              lamp(goods,x+d*.044,1.92,.583,.014,black);
              lamp(goods,x+d*.075,1.62,.51,.047,m);
            }
            lamp(goods,x,1.87,.587,.032,ivory);
          }
          trim(2.34,.16,.71,wood,0,.113,1.421);
          trim(2.25,.45,.61,new X({color:0x34d4fc,transparent:true,opacity:.41,depthWrite:false}),0,.414,1.42);
          for(const side of [-1,1]){
            trim(.032,.55,.68,glass,side*1.14,.453,1.42);
            trim(2.3,.54,.022,glass,0,.45,1.42+side*.33);
            trim(2.34,.03,.033,brass,0,.72,1.42+side*.33);
            const net=new R(new vt(.145,.014,6,22),Ae(side>0?0xec6553:0x32ae9f,.47));
            net.position.set(side*.86,.75,1.34);net.rotation.x=1.14;g.add(net);
            trim(.028,.026,.49,wood,side*.86,.892,1.007).rotation.x=.4;
          }
          // v325: ปลาทอง/ปลาคาร์ปมีครีบ เกล็ด ว่ายเต็มอ่างตอนร้านเปิด (มือถือ/ภาพต่ำ ปลาน้อยลง)
          harbor.fishTank=ccsFishTank(goods,{x0:-1.08,x1:1.08,y0:.25,y1:.56,z0:1.15,z1:1.69},typeof ccsGroundLite=="function"&&ccsGroundLite());
          medal(1.014,.824);
        }else{
          // Stock the chilled shelves from the mart and keep the hot grill separate.
          const metal=Ae(0x52606b,.37,{metalness:.57});
          const meat=(key,size,x,y,z,angle)=>{
            const item=ccsShow353(key,size);   // v353: เนื้อสดเป็นถาดเนื้อลายหินอ่อนจริง · บนเตาเป็นสเต๊กลายตะแกรง (เดิมเป็นสเต๊กการ์ตูนกลม ๆ)
            item.position.set(x,y,z);item.rotation.y=angle;goods.add(item);
          };
          trim(1.49,.2,.79,metal,.61,.128,1.455);
          for(let k=0;k<2;k++){
            const y=.242+.35*k;
            trim(1.46,.039,.71,ivory,.61,y,1.45);
            for(let n=0;n<3;n++)meat("raw",.44,.15+n*.46,y+.021,1.47,n*.06-.06);
          }
          for(const side of [-1,1]){
            const x=.61+side*.73;
            trim(.025,.69,.76,glass,x,.57,1.45);
            trim(.038,.7,.037,metal,x,.57,1.812);
          }
          trim(1.46,.69,.022,glass,.61,.57,1.821);
          trim(1.52,.046,.81,metal,.61,.947,1.45);
          trim(1.42,.02,.04,gold,.61,.91,1.75);
          for(const x of [-1.24,-.37])for(const z of [1.16,1.76]){
            trim(.049,.78,.048,black,x,.4,z);
            disk(.078,.049,black,x,.085,z).rotation.x=Math.PI/2;
          }
          trim(1.02,.057,.68,metal,-.8,.255,1.46);
          trim(1.068,.175,.76,black,-.8,.752,1.46);
          const ember=harbor.ember=new X({color:0xff5318,emissive:0xff4206,emissiveIntensity:1.3});
          trim(.978,.025,.68,ember,-.8,.85,1.46);
          for(let q=-7;q<=7;q++)trim(.029,.032,.71,black,-.8+q*.068,.874,1.46);
          for(const x of [-1.04,-.56]){
            meat("grilled",.43,x,.888,1.46,x*.5+.3);
            for(let q=0;q<5;q++){
              const puff=new zi(new vi({map:ccsSoft(),transparent:true,depthWrite:false,color:0xfff4e2}));
              goods.add(puff);harbor.steam.push({puff,x});
            }
          }
          trim(.68,.044,.39,wood,.69,.928,.48);
          for(const x of [-1.08,-.89])disk(.068,.23,x< -1?color:brass,x,1.022,.55);
          medal(1.02,1.065);
        }
      }else{
        vendor(-.88,-.15,1);vendor(.88,-.15,0);
        vendor(-1.97,.08,3);
        trim(1.15,.2,1.84,wood,-2,.09,0);
        const stage=harbor.stalls[2];stage.hw+=.6;stage.x-=.6;
        for(const d of [-2.64,1.49])trim(.087,2.52,.087,wood,d,1.34,.76);
        trim(4.2,.086,.096,wood,-.575,2.43,.76);
        for(let k=0;k<45;k++){
          const m=gold.clone(),x=k<27?-2.64+k*4.13/26:k<36?-2.64:1.49;
          lamp(g,x,k<27?2.43:.4+((k-27)%9)*.224,.839,.055,m);
          harbor.leds.push(m);
        }
        const fill=new En(0xffdfa3,2,3,1.6);fill.position.set(0,1.76,1.11);g.add(fill);
        trim(4.21,2.38,.066,color,-.57,1.38,-.78);
        for(let k=-6;k<=6;k++)lamp(g,k*.18,1.76+.15*Math.cos(k*.8),-.69,.041,gold);
        // v325: เครื่องดนตรีชุดใหม่ (กีตาร์ คีย์บอร์ด ไมค์ กลองชุด) + ท่าเล่นตามเพลง อยู่ใน 59f-ccs-v325-band.js
        ccsBandBuild(g,harbor);
      }
    }
    const bar=new J();bar.position.x=4.18;market.add(bar);
    harbor.stalls.push({x:base.x+bar.position.x,z:base.z,hw:1.42,hd:1.04,label:"มะพร้าว & ผลไม้ปั่น"});
    const ink=Ae(0x29222a,.6);
    harbor.notes.push(ccsSafe(()=>cocoBuild(bar,harbor,wood,gold))??Ic(Sh[1]));   // v357: ร้านมะพร้าวใหม่ทั้งร้าน (60d-ccs-v357-cocobar.js)
    for(let i=0;i<66;i++)box(market,.302,.044,.86,wood,-9.7+i*.313,.021,1.99+.05*Math.sin(i*.58));
    for(let x=-10;x<=(SFB.ok?5:10);x+=5){   // v360: เสาไฟราวต้นสุดท้ายเดิมทะลุร้านลุงทะเล
      box(market,.075,3.39,.075,wood,x,1.69,-.94);
      if(x===(SFB.ok?5:10))break;
      const cord=[];
      for(let k=0;k<=12;k++){
        const y=3.36-.55*Math.sin(k*Math.PI/12);
        cord.push([x+5*k/12,y,-.94]);
        if(k)lamp(market,x+5*k/12,y-.07,-.94,.069,gold);
      }
      ccsDesignTube(market,cord,.015,ink);
    }
    for(const x of [-6.48,3.9]){
      const l=new En(0xffcf8b,6,6,1.7);l.position.set(x,2.33,1.67);market.add(l);
    }
    pt.push(...harbor.stalls);
    // v368: เอากำแพงล่องหนหน้าร้าน 2 ร้านออก (เหลือค้างจากเคาน์เตอร์รุ่นเก่าที่รื้อไปแล้ว ทำให้เดินติด)
    if(qt.ready)fk();
    // Batch repeated static pieces only. Leave articulated rigs and controls independent.
    for(const group of [market,...market.children.filter(o=>o.isGroup),...harbor.goods]){
      const batches=new Map();
      for(const o of group.children){
        if(!o.isMesh||o.material.transparent||o.geometry!==sphere&&!(o.geometry instanceof Dc))continue;
        const key=o.geometry.id+":"+o.material.id;
        if(!batches.has(key))batches.set(key,[]);
        batches.get(key).push(o);
      }
      for(const batch of batches.values()){
        if(batch.length<4)continue;
        const mesh=new di(batch[0].geometry,batch[0].material,batch.length);
        batch.forEach((o,i)=>{o.updateMatrix();mesh.setMatrixAt(i,o.matrix);group.remove(o)});
        group.add(mesh);
      }
    }
    harbor.closed=[...harbor.stalls,od].map((s,i)=>{
      const board=new J();market.add(board);board.position.set(s.x-base.x,1.04,[1.72,1.50,1.85,1.66,1.50][i]);   // v406: พ้นหน้าซุ้มจริงทุกซุ้ม (วัดจากเคาน์เตอร์ อ่างปลา และพื้นยกที่ยื่นสุด) เดิมขาป้ายฝังในเคาน์เตอร์กับอ่างปลา
      box(board,1.44,.55,.055,wood,0,0,0);
      ccsDesignSign(board,"CLOSED",1.37,.304,0,.087,.032,0x992e25,0xfff3d2);
      ccsDesignSign(board,i===4?"09:00 – 18:00":"18:00 – 24:00",1.37,.17,0,-.15,.032,0x57291a,0xffefb9);
      stand405(board,1.44,.55,.055);
      return board;
    });
  }
  function harborTick(dt,time){
    if(!j.started)return;
    marketClock(dt,time);fairTick(time);harborInit();if(!harbor.base)return;
    const open=harborOpen(),p=Le[0].pos,day=seaShopOpen();
    if(open&&!harbor.active)De("🏮 ตลาดริมทะเลเปิดแล้ว · 18:00–24:00",3000);
    harbor.active=open;
    if(js.classList.contains("on")&&((!day&&Ea.querySelector("[data-sea-shop]"))||(!open&&Ea.querySelector("[data-night-shop]"))))qs();
    if(!open&&harbor.band)harborStop();
    harbor.market.visible=!Se&&p.distanceTo(harbor.base)<85;
    harbor.closed.forEach((board,i)=>board.visible=i===4?!day:!open);
    // v325: ร้านปิด = เก็บของหมด (เนื้อบนเตาและในตู้ ลูกโป่ง ปลา ผลไม้) เตาถ่านดับ
    harbor.goods?.forEach(o=>o.visible=open);
    if(harbor.ember){harbor.ember.emissiveIntensity=open?1.3:0;harbor.ember.color.setHex(open?0xff5318:0x2b2523);}
    harborFade(harbor.uncle,day,dt);
    harbor.notes.forEach(rig=>harborFade(rig,open,dt));
    if(harbor.market.visible){
      if(open)ccsFishTankTick(harbor.fishTank,dt,time);
      harbor.steam.forEach(({puff,x},i)=>{
        const u=(time*.72+i*.381)%1;
        puff.position.set(x+.19*Math.sin(i*3+u*2)+u*.12,1.04+u*.81,1.46+.13*Math.cos(i));
        puff.scale.set(.15+.39*u,.26+.55*u,1);
        puff.visible=open;puff.material.opacity=.39*Math.sin(u*Math.PI);
      });
      harbor.leds.forEach((m,k)=>{
        m.color.setHSL((time*.19+k*.064+harbor.song*.5)%1,.91,.57);
        m.emissive.copy(m.color);m.emissiveIntensity=open?.68+1.62*Math.pow(.5+.5*Math.sin(time*9-k),4):0;
      });
      harbor.notes.forEach((rig,i)=>{
        if(rig.trip403||!rig.root.visible)return;
        Qi(rig,dt,0,0);
        if(rig.selW&&Le[0]&&Le[0].pos.distanceTo(harbor.base)<42)ccsSafe(()=>svHook(rig)||rig.selW(rig,svRate(rig,dt),time));   // v357: ท่าทำงานของคนขาย
        if(i>=2&&i<6){
          rig.root.position.y=.19;
          if(!rig.bones)rig.root.rotation.z=.035*Math.sin(time*3.5+i);
        }
      });
      ccsSafe(fairStallTick,time,dt);
      ccsSafe(stgTick,time,dt);
      ccsBandTick(dt,time);   // v325: นักดนตรีเล่นตามจังหวะเพลงจริง
    }
  }
  function harborNearby(p){
    return harborOpen()?harborAt(p):-1;
  }
  function harborAt(p){
    if(Se||j.sleeping)return -1;
    return harbor.stalls.findIndex(s=>Math.abs(p.x-s.x)<s.hw+.27&&p.z>s.z&&p.z-s.z<2.55);
  }
  function harborMeal(n){
    return ccsFoodFn(harborFoods[n][0])().clone(true);
  }
  // v322: [key, ชื่อ, ราคา, ไอคอน, คำบรรยายตลก] · 2 เมนูแรกใช้รูปเมนูเดิม เมนูใหม่ใช้ภาพจากโมเดล 3D ของตัวเอง
  const harborFoods=[
    ["dk:ribeyebd","สเต็กเนื้อริบอายวากิว",120,"🥩","ริบอายลายหินอ่อนย่างถ่านไม่ปรุงรส หอมจนน้องลืมชื่อตัวเองไปสามวินาที"],
    ["dk:panbeef","เนื้อย่างกระทะร้อน",75,"🍳","กระทะร้อนดังฉ่า น้องสะดุ้งถอยหนึ่งก้าว แล้วรีบกลับมานั่งรอหน้าสลอน"],
    ["dk:beefcube","เนื้อเต๋าย่างถ่าน",85,"🎲","เนื้อหั่นลูกเต๋าย่างถ่าน ทอยกี่ครั้งก็ออกหน้าอร่อยทุกครั้ง ไม่ต้องลุ้น"],
    ["dk:hamburg","แฮมเบิร์กเนื้อย่างถ่าน",69,"🍔","เนื้อบดปั้นก้อนหนาย่างถ่าน ไม่มีหัวหอม ไม่มีเกลือ มีแต่ความฟินล้วน ๆ"],
    ["dk:beefpot","เนื้อตุ๋นหม้อดิน",79,"🫕","เนื้อตุ๋นในหม้อดินจนเปื่อย เคี้ยวยังไม่ทันก็ละลาย น้ำซุปจืดซดได้จนหม้อเงา"]
  ];
  // v322: รูปเมนูน้ำปั่นและเมนูเนื้อใหม่ ตัดจากภาพตัวอย่างที่คุณส่งมา
  function harborPic(n){
    return `<img class="shoppic" src="ui/harbor-${n}.webp" alt="">`;
  }
  function marketIcon(sheet,index){
    return `<img class="shoppic" src="ui/market-${sheet}-${index}.webp" alt="">`;
  }
  function harborMenu(i){
    if(i<0||harborNearby(Le[0].pos)!==i)return qs();
    ccsV126Save();
    const stall=harbor.stalls[i],rows=[];
    function add(pic,name,detail,action,fn,price=0,mk=null){
      mk&&(CCS_BZ_MK[`market:${i}:${rows.length}`]=mk);   // v335: โมเดล 3D ในเมนูเต็มจอ
      if(i!==2) CCS_DESC[`market:${i}:${rows.length}`] = detail.replace(/^.*?💰 · /,"").replace(/ · \+\d.*$/,"");
      rows.push({pic,name,detail,action,fn,price});
    }
    if(i===0)harborFoods.forEach(([key,name,price,icon,note],n)=>{
      const [food,water,energy]=o6[key];
      const stats=[food&&"+"+food+"🍖",water&&"+"+water+"💧",energy&&"+"+energy+"⚡"].filter(Boolean).join(" ");
      const pic=n<2?marketIcon("steak",n):harborPic("beef-"+(n-2));
      add(pic,name,price+" 💰 · "+note+" · "+stats,"ซื้อ",()=>{
        if(!harborPay(price))return;
        // v322: ซื้อแล้วน้องคาบออกมาวางกินแบบร้านไก่ป้าอู้ด (คาบของอยู่ → เก็บเข้าเป้)
        if(typeof ccsDogItemBuy=="function"&&ccsDogItemBuy(key,name+" "+icon,{icon})){harborCommit();qs();return;}
        mi(food,water);energy&&(z.energy=Math.min(100,(z.energy??0)+energy));
        const p=Le[0];p&&rt("อร่อย! +"+food+"🍖",p.pos.clone().setY(1.4),"big");
        harborCommit();qs();
      },price,()=>{const f=ccsFoodFn(key);return f?f():null});
    });
    if(i===3)for(const [id,name,price,value,icon,note] of CCS_HARBOR_DRINK){
      add(harborPic("drink-"+id),name,price+" 💰 · "+note+" · +"+value+"💧","ซื้อ",()=>{
        if(!harborPay(price))return;
        COCO.req=id;   // v357: คนขายปั่นแก้วที่สั่งให้ดูจริง
        // v322: ได้เป็นแก้ว/ลูกมะพร้าวเสียบหลอด น้องคาบไปวางแล้วก้มดูด (💧 ขึ้นตอนดูดหมด)
        if(typeof ccsStallBuy=="function"&&ccsStallBuy({name,icon,food:0,drink:value,energy:0})){harborCommit();qs();return;}
        mi(0,value);ke("water");ccsActPose("drink",2.4);harborCommit();qs();De(name+" 💧 +"+value,1600);
      },price,()=>{const f=ccsFoodFn("st:"+name);return f?f():null});
    }
    if(i===1){
      add('<img class="shoppic" src="ui/bz_fair_scoop.webp" alt="">',"ตักปลา","5 💰 · อ่างปลา 3D · กดค้างจุ่มสวิง ปล่อยยกปลา กระดาษเปื่อยได้ ปลาทองยักษ์ 5 ใบ!","เล่น",()=>harborPlay(false),5);
      add('<img class="shoppic" src="ui/bz_fair_dart.webp" alt="">',"ปาลูกโป่ง","5 💰 · ซุ้ม 3D · 6 ดอก · กดค้างชาร์จแรง เล็งเผื่อลม ลูกทอง 3 ใบ ระวังลูกดำ","เล่น",()=>harborPlay(true),5);
      add('<img class="shoppic" src="ui/menu_plushbook.webp" alt="">',"ของรางวัลงานวัด","มี "+(z.marketTickets??0)+" ใบ · สะสมตั๋วจากทั้งสองเกมเพื่อแลกของรางวัลพิเศษ","แลก",()=>fairMenu(true));
    }
    if(i===2){
      harborTracks.forEach((track,k)=>{
        const playing=harbor.band&&harbor.song===k;
        add(track.icon,track.name,(playing?"♫ กำลังเล่น · ":"")+track.genre+" · "+track.bpm+" BPM",playing?"หยุด":"เล่น",async()=>{
          if(playing)harborStop();else await harborSong(k);
          // Keep the list and controller selection open; don't reopen a menu the player has closed.
          if(C0()&&Ea.querySelector("[data-harbor-music]")&&harborNearby(Le[0].pos)===i)harborMenu(i);
        });
      });
    }
    i!==2&&(ccsBzNext={});   // v335: ร้านในตลาดเต็มจอ (เวทีดนตรีใช้หน้าต่างเดิม)
    Gi(stall.label,'<p class="note" data-night-shop '+(i===2?'data-harbor-music':'')+'>เปิด 18:00 – 24:00 · '+(i===2?'ฟังเพลงหน้าเวที <span class="padhint">· [[ud]] เลือก · [[ok]] เล่น/หยุด · [[esc]] ปิด</span>':"💰 "+z.money)+'</p>'+rows.map((r,k)=>
      `<div class="row" ${i===2?'data-song="'+k+'"':'data-dk="market:'+i+':'+k+'"'}><span class="ic">`+r.pic+'</span><div><b>'+r.name+'</b><small>'+r.detail+'</small></div><button data-port="'+k+'" '+(r.price>z.money?"disabled":"")+'>'+r.action+'</button></div>').join(""));
    Ea.querySelectorAll("[data-port]").forEach(b=>b.onclick=()=>{
      if(harborNearby(Le[0].pos)!==i)return qs();
      rows[+b.dataset.port].fn();
    });
  }
  function harborPlay(dart){
    if(harborNearby(Le[0].pos)!==1||!harborPay(5))return;
    _t(z);Ei();
    dart?ccsDartGame():ccsScoopGame();
  }

  const fairCatalog=[
    ["hat","หมวกปลาทอง",30,"ครีบส้มรับโชค · ตักปลาได้อย่างน้อยหนึ่งตัว รับเพิ่ม 1 ตั๋วต่อรอบ"],
    ["koi","ตุ๊กตาปลาคาร์ป",45,"เพื่อนคาบเล่นลายโคฮากุ · เล่นบนบก ฟื้นพลัง 15 วันละครั้ง"],
    ["collar","ปลอกคอ RGB",60,"แสงสีหมุนรอบคอ · ลดพลังที่ใช้วิ่ง 10%"],
    ["ring","ห่วงยาง RGB",80,"ว่ายได้ไกลถึงเกาะประภาคาร · ว่ายน้ำประหยัดพลัง 70% · ไฟ RGB 20 แบบ ปรับสีได้"]
  ];
  function fairOn(k){   // v329: หมวกปลาทอง/ปลอกคอ RGB = ของในช่องหมวก/ปลอกคอ
    if(k==="hat")return z?.outfit?.head==="fair:hat";
    if(k==="collar")return z?.outfit?.neck==="fair:collar";
    return !!z?.fair?.[k]?.on}
  function fairModel(k){   // v325: โมเดลละเอียดตามภาพตัวอย่าง (59c-fair-prizes.js)
    return k==="hat"?fairHat():k==="koi"?fairKoi():k==="collar"?fairCollarDemo():fairRingDemo();
  }
  // v325: กดใช้ของรางวัล 1 ชิ้น (แลก/สวม/ถอด/เล่น) · ใช้ทั้งในซุ้มเกมและแท็บของรางวัลในตู้เสื้อผ้า · redo = เปิดหน้าเดิมใหม่
  function fairUse(k,redo){
    const item=fairCatalog.find(c=>c[0]===k);if(!item)return;
    const [,name,cost]=item;
    if(WA&&!z.fair?.[k])(z.fair??={})[k]={on:false};   // v328: แอดมินใช้ของรางวัลได้ทันทีไว้ทดสอบ
    const owned=z.fair?.[k];
    if(!owned){
      if(harborNearby(Le[0].pos)!==1)return De("แลกได้ที่ซุ้มเกมงานวัด เวลา 18–24 น. · ใช้ "+cost+" ตั๋ว",2200);
      if((z.marketTickets??0)<cost)return De("ตั๋วยังไม่พอ · มี "+(z.marketTickets??0)+"/"+cost+" ใบ",2000);
      z.marketTickets-=cost;(z.fair??={})[k]={on:false};harborCommit();return redo();
    }
    if(k==="koi"){
      if(j.wade>.15||ccsPlay||ccsHold||j.sleeping)return De("ขึ้นบกและวางของก่อนนะ",1800);
      const d=Le[0],toy=harbor.koi??=fairModel("koi");
      toy.position.copy(d.pos);toy.position.x+=Math.sin(d.dir)*.74;toy.position.z+=Math.cos(d.dir)*.74;
      if(ri(toy.position,.16))return De("ขยับไปที่โล่งก่อนนะ",1800);
      toy.position.y=ccsFloorAt(toy.position.x,toy.position.z)+.13;
      K.add(toy);toy.visible=true;
      if(!ccsPlayStart({w:toy,k:"fairKoi",l:name})){K.remove(toy);return De("ลองอีกครั้งเมื่อน้องพร้อม",1500)}
      if(owned.day!==z.day){owned.day=z.day;z.energy=Math.min(100,(z.energy??100)+15);_t(z);De("พลัง +15",1700)}
      return qs();
    }
    if(k==="hat"||k==="collar"){   // v329: ใส่แทนของในช่อง ไม่สวมทับ
      const key="fair:"+k,slot=k==="hat"?"head":"neck",o=Ar();
      o[slot]===key?(delete o[slot],x1(),_t(z),ccsSetCheck()):vd(key,true);
      return redo();
    }
    if(k==="ring"){ccsRingOne();ccsGearUse("ring",!0);ccsRingOne();return redo();}   // v364: สวิตช์เดียวกับในเป้
    owned.on=!owned.on;
    x1();_t(z);redo();
  }
  function fairLabel(k,cost){
    const owned=z.fair?.[k];
    return owned?(k==="koi"?"เล่น":owned.on?"ถอด":"สวม"):cost+" ตั๋ว";
  }
  // ซุ้มเกมงานวัด (ร้าน i===1) → ปุ่ม "แลก" เปิดหน้านี้ · เมนู ☰ แยกถูกลบแล้ว ไปอยู่แท็บในตู้เสื้อผ้า
  function fairMenu(exchange=false){
    // v336: หน้าแลกของรางวัลเป็นเมนูร้านเต็มจอ (รูป ชื่อ ราคาเป็นตั๋ว ปุ่มแลก/สวม/เล่น · ขวาโชว์โมเดล 3D ของรางวัล)
    const T=z.marketTickets??0;
    const rows=fairCatalog.map(([k,name,cost,desc],i)=>{
      const owned=z.fair?.[k],can=owned||exchange&&T>=cost;
      CCS_BZ_MK["fair:"+k]=()=>fairModel(k);
      CCS_DESC["fair:"+k]=desc;
      return `<div class="row" data-dk="fair:${k}"><span class="ic"><img class="shoppic" src="${ccsUiPic("fair_"+k)}" alt=""></span><div><b>${name}</b><small>${owned?"✅ แลกแล้ว":cost+" ตั๋ว"} · ${desc}</small></div>${owned?"":`<span class="bzprice bztk">${cost} ตั๋ว</span>`}<button data-fair="${i}" ${can?"":"disabled"}>${owned?fairLabel(k,cost):exchange?"แลก":"ซุ้มเกม"}</button></div>`;
    }).join("");
    ccsBzNext={};
    Gi("ของรางวัลงานวัด",`<p class="note">🎟 สะสม ${T} ใบ · ${exchange?"แลกแล้วกดใช้อีกครั้ง":"แลกที่ซุ้มเกมเวลา 18–24 น."}</p>${rows}`);
    Ea.querySelectorAll("[data-fair]").forEach(el=>el.onclick=ev=>{
      ev.stopPropagation();
      if(!el.disabled)fairUse(fairCatalog[+el.dataset.fair][0],()=>fairMenu(exchange));
    });
  }
  // v325: แท็บ "ของรางวัลงานวัด" ในตู้เสื้อผ้า (แทนเมนู ☰ แยก)
  function fairWardHtml(){
    const grid=fairCatalog.map(([k,name,cost,desc])=>{
      const owned=z.fair?.[k]||WA,on=owned&&owned.on&&k!=="koi";   // v328: แอดมินมีของรางวัลครบ
      return '<button class="wt fwt'+(on?" on":"")+(owned?"":" locked")+'" data-fair="'+k+'" title="'+desc+'"><img class="fwi" src="'+ccsUiPic("fair_"+k)+'" alt=""><small>'+name+'</small><em class="wst">'+fairLabel(k,cost)+'</em></button>';
    }).join("");
    return '<div class="wgrid">'+grid+'</div><p class="note">🎟 สะสม '+(z.marketTickets??0)+' ใบ · ของที่ยังไม่มีแลกได้ที่ซุ้มเกมงานวัด 18–24 น.</p>'+
      fairCatalog.filter(c=>z.fair?.[c[0]]).map(c=>'<p class="note">'+c[1]+': '+c[3]+'</p>').join("");
  }
  function fairWardBind(redo){
    Ea.querySelectorAll("[data-fair]").forEach(b=>b.addEventListener("click",ev=>{
      ev.stopPropagation();ke("pop");fairUse(b.dataset.fair,redo);
    }));
  }
  function fairWear(i,t,n){
    if(!z.fair||Le[0]?.rig!==i)return;
    if(fairOn("hat")&&t.head){
      const hat=harbor.hat??=fairModel("hat");hat.position.y=.091;t.head.clear();t.head.add(hat);
    }
    if(fairOn("collar")&&t.neck&&n){
      harbor.rgb?.traverse(o=>{if(o.isMesh&&o.geometry.userData.fairOwn)o.geometry.dispose()});
      harbor.rgb=fairCollar(n);   // v325: ปลอกคอไฟ LED เป็นช่อง หัวเข็มขัดทอง ป้ายรอยเท้า
      t.neck.clear();t.neck.add(harbor.rgb);ccsColBand(i,.034);
    }
  }
  function fairTick(time){
    typeof ccsRgbTick=="function"&&ccsRgbTick(time);   // v329: ไฟ RGB 10 แบบ
    const tube=ccsV280?.ring;
    if(tube)fairRingTick(tube,time);   // v325: ห่วงยางพาสเทลรุ้ง เรืองแสงออโรรา
  }

