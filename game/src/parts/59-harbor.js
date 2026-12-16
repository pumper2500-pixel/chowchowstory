  const harbor={stalls:[],active:false,notes:[],leds:[],steam:[],beat:-1,song:0};
  const harborTracks=[
    {name:"คลื่นยามเย็น",icon:"🌊",genre:"ฟังสบาย",bpm:91,key:261.63,roots:[0,-3,5,7],melody:[0,4,7,11,9,7,4,2,0,4,7,12,11,7,4,2,5,9,12,16,14,12,9,7,4,2,0,-3,0,2,4,7]},
    {name:"ดาวเหนืออ่าว",icon:"🌟",genre:"จังหวะสดใส",bpm:122,key:293.66,roots:[0,5,-3,7],melody:[7,9,12,14,12,9,7,4,5,7,9,5,4,2,0,2,7,11,14,16,14,11,9,7,5,4,2,0,2,4,7,9]},
    {name:"ไฟร็อกริมอ่าว",icon:"🎸",genre:"Rock",bpm:146,key:164.81,roots:[0,3,5,7],melody:[0,null,7,0,10,7,3,null,3,3,10,7,12,null,10,7,5,null,12,5,15,12,10,null,7,7,14,12,10,7,3,0]},
    {name:"หัวใจสีฟ้า",icon:"💙",genre:"Pop",bpm:112,key:261.63,roots:[0,-3,5,7],melody:[7,9,12,null,12,14,16,14,12,9,7,null,4,7,9,12,12,14,17,16,14,12,9,null,11,14,19,17,14,12,7,null]},
    {name:"อุ้งเท้ากรูฟ",icon:"🪩",genre:"Funk",bpm:108,key:196,roots:[0,5,3,7],melody:[0,null,7,10,null,12,10,null,5,7,null,12,15,null,12,7,3,null,10,12,null,15,12,10,7,null,14,12,null,10,7,null]}
  ];
  function harborOpen(){const hour=(j.time%1)*24;return hour>=18}
  function seaShopOpen(){const h=(j.time%1)*24;return h>=9&&h<18}
  function harborFade(rig,on,dt){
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
        band.bus.gain.setTargetAtTime(Math.min(1,(18-dist)/13),now,.06);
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
          }else{
            if(tone!==null)note(f*2,t,.075,step*.47,"triangle");
            if([0,1,3,4,6,7].includes(b%8))note(bass*(b%8===6?1.5:b%8===7?2:1),t,.12,step*.63,"square");
            if(b%2===1)for(const interval of [0,3,7,10])note(bass*2**(1+interval/12),t,.017,step*.45,"sawtooth");
          }
          if(b%4===0||(k===2&&b%8===5))note(170,t,.14,.20,"sine",true);
          if(b%4===2)note(620,t,.041,.10,"triangle",true);
          if(k>=2)note(7200,t,.009,b%2?.065:.037,"square");
          band.next+=step*(k===4?(b%2===0?1.12:.88):1);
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
      const brass=Ae(0xc99352,.38),black=Ae(0x211b25,.58);
      const trim=(w,h,d,m,x,y,z)=>box(g,w,h,d,m,x,y,z);
      const disk=(r,h,m,x,y,z)=>{
        const o=new R(new re(r,r,h,24),m);o.position.set(x,y,z);g.add(o);return o;
      };
      const vendor=(x,z,n)=>{
        const rig=Ic(Sh[n]);g.add(rig.root);rig.root.position.set(x,.19,z);
        harbor.notes.push(rig);
      };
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
            lamp(g,x,y,-.48,.123,m);lamp(g,x-.043,y+.067,-.37,.022,ivory);
          }
          for(const side of [-1,1]){
            const m=palette[side+3],x=side*1.08;
            trim(.014,.4,.014,brass,x,2.1,.47);
            lamp(g,x,1.74,.47,.115,m);
            lamp(g,x,1.91,.47,.126,m).scale.y=.11;
            for(const d of [-1,1]){
              lamp(g,x+d*.09,2,.47,.041,m);
              lamp(g,x+d*.044,1.92,.583,.014,black);
              lamp(g,x+d*.075,1.62,.51,.047,m);
            }
            lamp(g,x,1.87,.587,.032,ivory);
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
          for(let q=-4;q<=4;q++){
            const x=q*.231,y=.425+.10*Math.cos(q*4),m=palette[(q+6)%6];
            lamp(g,x,y,1.53,.054,m).scale.x=.098;
            lamp(g,x-.095,y,1.53,.037,m);lamp(g,x+.056,y+.018,1.577,.014,black);
          }
          medal(1.014,.824);
        }else{
          // Stock the chilled shelves from the mart and keep the hot grill separate.
          const metal=Ae(0x52606b,.37,{metalness:.57});
          const meat=(key,size,x,y,z,angle)=>{
            const item=ccsFitBoardwalkArt(ze(key)?je(key,.48):harborMeal(0),size);
            item.position.set(x,y,z);item.rotation.y=angle;g.add(item);
          };
          trim(1.49,.2,.79,metal,.61,.128,1.455);
          for(let k=0;k<2;k++){
            const y=.242+.35*k;
            trim(1.46,.039,.71,ivory,.61,y,1.45);
            for(let n=0;n<3;n++)meat((k+n)%2?"Meat_Steak_1":"Meat_Steak_2",.416,.15+n*.46,y+.021,1.49,n*.42-.3);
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
          const ember=new X({color:0xff5318,emissive:0xff4206,emissiveIntensity:1.3});
          trim(.978,.025,.68,ember,-.8,.85,1.46);
          for(let q=-7;q<=7;q++)trim(.029,.032,.71,black,-.8+q*.068,.874,1.46);
          for(const x of [-1.04,-.56]){
            meat("Meat_Steak_1",.433,x,.894,1.46,x);
            for(let q=0;q<5;q++){
              const puff=new zi(new vi({map:ccsSoft(),transparent:true,depthWrite:false,color:0xfff4e2}));
              g.add(puff);harbor.steam.push({puff,x});
            }
          }
          trim(.68,.044,.39,wood,.69,.928,.48);
          for(const x of [-1.08,-.89])disk(.068,.23,x< -1?color:brass,x,1.022,.55);
          medal(1.02,1.065);
        }
      }else{
        vendor(-.88,-.15,1);vendor(.88,-.15,0);
        vendor(-1.97,.08,3);
        const player=harbor.notes[5];
        trim(1.15,.2,1.84,wood,-2,.09,0);
        const stage=harbor.stalls[2];stage.hw+=.6;stage.x-=.6;
        const guitar=harbor.guitar=new J();player.body.add(guitar);guitar.position.set(-.056,.667,.22);
        ccsDesignTube(player.body,[[-.24,.62,.25],[-.29,.99,.066],[-.16,1.13,-.09],[.19,1.08,-.07],[.26,.795,.235]],.023,wood);
        const lacquer=Ae(0xc54325,.32);
        for(const [x,r] of [[-.13,.22],[.105,.157]]){
          const body=lamp(guitar,x,0,0,r,lacquer);body.scale.set(r,r,.085);
        }
        lamp(guitar,0,0,.084,.063,black).scale.z=.012;
        box(guitar,.61,.069,.04,wood,.4,0,.05);
        box(guitar,.145,.105,.05,brass,.703,0,.05);
        for(let q=-1;q<=1;q++)box(guitar,.86,.005,.006,ivory,.255,q*.016,.098);
        for(let q=0;q<3;q++)for(const sign of [-1,1])lamp(guitar,.66+.047*q,.066*sign,.05,.018,brass);
        for(const d of [-2.64,1.49])trim(.087,2.52,.087,wood,d,1.34,.76);
        trim(4.2,.086,.096,wood,-.575,2.43,.76);
        for(let k=0;k<45;k++){
          const m=gold.clone(),x=k<27?-2.64+k*4.13/26:k<36?-2.64:1.49;
          lamp(g,x,k<27?2.43:.4+((k-27)%9)*.224,.839,.055,m);
          harbor.leds.push(m);
        }
        const fill=new En(0xffdfa3,2,3,1.6);fill.position.set(0,1.76,1.11);g.add(fill);
        ccsDesignSign(g,"♫",.32,.29,.85,.54,.58,0x24172c,0xffdb80);
        trim(4.21,2.38,.066,color,-.57,1.38,-.78);
        for(let k=-6;k<=6;k++)lamp(g,k*.18,1.76+.15*Math.cos(k*.8),-.69,.041,gold);
        trim(.86,.16,.39,black,-.86,.97,.38);
        for(let k=0;k<12;k++)trim(.058,.03,.3,ivory,k*.066-1.22,1.07,.42);
        for(let x of [-1.15,-.59])trim(.05,.78,.05,black,x,.55,.38);
        disk(.03,1.05,black,0,.72,.5);lamp(g,0,1.3,.5,.075,black);
        disk(.17,.06,black,0,.22,.5);
        for(let r of [.35,.3])disk(r,.35,r>.31?black:ivory,.85,.54,r>.31?.37:.39).rotation.x=Math.PI/2;
        for(let x of [.56,1.15]){disk(.16,.25,wood,x,.93,.38);disk(.17,.035,brass,x,1.06,.38)}
      }
    }
    const bar=new J();bar.position.x=4.18;market.add(bar);
    harbor.stalls.push({x:base.x+bar.position.x,z:base.z,hw:1.42,hd:1.04,label:"มะพร้าว & ผลไม้ปั่น"});
    const seller=Ic(Sh[1]);bar.add(seller.root);seller.root.position.z=-.28;harbor.notes.push(seller);
    const straw=[0xe1ac55,0xb47731,0xc9964a].map(c=>Ae(c,.86)),ink=Ae(0x29222a,.6);
    for(const x of [-1.29,1.29])box(bar,.1,2.49,.1,wood,x,1.24,.3);
    for(let k=-15;k<=15;k++){
      box(bar,.113,.13,2.16,straw[(k+15)%3],k*.1,2.42,.04+.055*Math.sin(k*7)).rotation.x=.32;
      box(bar,.095,.66,.06,wood,k*.084,.42,.96);
    }
    box(bar,2.76,.11,.83,wood,0,.8,.59);
    ccsDesignSign(bar,"มะพร้าว & ผลไม้ปั่น",2.31,.36,0,2.25,1.14,0x69391e,0xffefbd);
    for(let k=-2;k<=2;k++){
      lamp(bar,k*.47,1.84+.09*Math.abs(k),.9,.066,gold);
      const fruit=Ae([0x85ab39,0xeab330,0xf97487,0xfdbb32,0x79ba53][k+2],.52);
      const x=k*.49;
      if(k<0){
        for(let n=0;n<3;n++)lamp(bar,x+n*.14-.14,1+(n===1?.18:0),.75,.132,fruit);
        for(let n=-2;n<=2;n++)lamp(bar,x+.05*n,1.36,.76,.045,Ae(0x407331,.7)).scale.y=.16;
      }else{
        box(bar,.29,.21,.27,fruit,x,.96,.68);
        for(const [r,h,y,m] of [[.165,.35,1.24,fruit],[.17,.043,1.44,ivory],[.061,.047,1.48,ink]]){
          const o=new R(new re(r,r*.78,h,12),m);bar.add(o);o.position.set(x,y,.68);
        }
      }
    }
    for(const x of [-.94,0,.94]){
      for(const d of [-.12,.12])box(bar,.05,.5,.065,wood,x+d,.26,1.31).rotation.z=d;
      const seat=new R(new re(.211,.19,.065,18),wood);bar.add(seat);seat.position.set(x,.52,1.31);
    }
    for(let i=0;i<66;i++)box(market,.302,.044,.86,wood,-9.7+i*.313,.021,1.99+.05*Math.sin(i*.58));
    for(let x=-10;x<=10;x+=5){
      box(market,.075,3.39,.075,wood,x,1.69,-.94);
      if(x===10)break;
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
    for(const stall of harbor.stalls.slice(0,2))pt.push({x:stall.x,z:stall.z+1.40,hw:1.34,hd:.45});
    if(qt.ready)fk();
    // Batch repeated static pieces only. Leave articulated rigs and controls independent.
    for(const group of [market,...market.children.filter(o=>o.isGroup)]){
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
      const board=new J();market.add(board);board.position.set(s.x-base.x,i<2?1.55:1.21,i<2?1.04:i===3?1.62:1.14);
      box(board,1.44,.55,.055,wood,0,0,0);
      ccsDesignSign(board,"CLOSED",1.37,.304,0,.087,.032,0x992e25,0xfff3d2);
      ccsDesignSign(board,i===4?"09:00 – 18:00":"18:00 – 24:00",1.37,.17,0,-.15,.032,0x57291a,0xffefb9);
      for(const x of [-.56,.56])box(board,.039,i<2?.71:.97,.045,wood,x,i<2?-.51:-.73,0);
      return board;
    });
  }
  // Aim each arm at a point on the instrument, using the animated shoulder as origin.
  function harborStrum(rig,time){
    const guitar=harbor.guitar;
    for(const side of ["Left","Right"]){
      const upper=rig.bones[side+"Arm"]?.b,fore=rig.bones[side+"ForeArm"]?.b;
      const hand=fore?.children.find(o=>o.name===side+"Hand");
      if(!upper||!hand)continue;
      const left=side==="Left";
      const target=guitar.localToWorld(left?new H(.39+.035*Math.sin(time*3),-.033,.068):new H(-.11,.046*Math.sin(time*11),.105));
      // Estimate palm centre just beyond the wrist.
      const palm=()=>hand.localToWorld(new H(0,.039,0));
      for(let pass=0;pass<4;pass++)for(const joint of [fore,upper]){
        const origin=joint.getWorldPosition(new H());
        const turn=new At().setFromUnitVectors(palm().sub(origin).normalize(),target.clone().sub(origin).normalize());
        const parent=joint.parent.getWorldQuaternion(new At());
        joint.quaternion.premultiply(parent.clone().invert().multiply(turn).multiply(parent));
      }
    }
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
    harborFade(harbor.uncle,day,dt);
    harbor.notes.forEach(rig=>harborFade(rig,open,dt));
    if(harbor.market.visible){
      harbor.guitar.rotation.z=.36+.018*Math.sin(time*7);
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
        if(!rig.root.visible)return;
        Qi(rig,dt,0,0);
        if(i>=2&&i<6){
          rig.root.position.y=.19;
          if(i!==5)rig.root.rotation.z=.035*Math.sin(time*3.5+i);
          else if(rig.bones)harborStrum(rig,time);
        }
      });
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
  const harborFoods=[["dk:ribeye","สเต็กเนื้อริบอายวากิว",120],["dk:tbone","เนื้อย่างกระทะร้อน",75]];
  function marketIcon(sheet,index){
    return `<img class="shoppic" src="ui/market-${sheet}-${index}.webp" alt="">`;
  }
  function harborMenu(i){
    if(i<0||harborNearby(Le[0].pos)!==i)return qs();
    ccsV126Save();
    const stall=harbor.stalls[i],rows=[];
    function add(pic,name,detail,action,fn,price=0){
      if(i!==2) CCS_DESC[`market:${i}:${rows.length}`] = detail.replace(/^.*?💰 · /,"");
      rows.push({pic,name,detail,action,fn,price});
    }
    if(i===0)harborFoods.forEach(([key,name,price],n)=>{
      const [food,water,energy]=o6[key];
      const stats=[food&&"+"+food+"🍖",water&&"+"+water+"💧",energy&&"+"+energy+"⚡"].filter(Boolean).join(" ");
      const note=n?"เนื้อหั่นชิ้นย่างบนกระทะร้อน หอมเกรียมพอดี":"ริบอายลายหินอ่อน ย่างถ่านแบบไม่ปรุงรส";
      add(marketIcon("steak",n),name,price+" 💰 · "+stats+" · "+note+" · เก็บในเป้","ซื้อ",()=>{
        if(!ccsBagRoom("pk",key))return ccsBagFullMsg(true);
        if(!harborPay(price))return;
        ccsPack().push({k:key,l:name});ccsPackVis();ccsPackUI();harborCommit();qs();De("🎒 ได้รับ"+name,1800);
      },price);
    });
    if(i===3)for(const [id,name,price,value,note] of [
      [0,"น้ำมะพร้าวสด",15,30,"หอมหวานเย็นจากลูก"],
      [1,"มะม่วงปั่น",25,50,"เนื้อมะม่วงสุกปั่นละเอียด"],
      [2,"น้ำแตงโมปั่น",20,40,"เนื้อแตงโมฉ่ำกับน้ำแข็งเกล็ด"],
      [3,"มะพร้าวปั่นนมสด",30,60,"มะพร้าวอ่อนเนื้อนุ่มและนมสด"],
      [4,"น้ำสับปะรดปั่น",25,50,"เปรี้ยวหวานหอมสับปะรด"],
      [5,"น้ำผลไม้รวมปั่น",35,70,"กีวี ส้ม และสตรอว์เบอร์รี"]]){
      add(marketIcon("fruit",id),name,price+" 💰 · "+note+" · ดื่มทันที +"+value+"💧","ซื้อ",()=>{
        if(!harborPay(price))return;
        mi(0,value);ke("water");ccsActPose("drink",2.4);harborCommit();qs();De(name+" 💧 +"+value,1600);
      },price);
    }
    if(i===1){
      add(marketIcon("fair",0),"ตักปลา","5 💰 · จุ่มสวิงดักหน้าปลา เลี่ยงปลาที่แรงเยอะเพื่อรักษาสวิง เก็บตั๋วแลกรางวัล","เล่น",()=>harborPlay(false),5);
      add(marketIcon("fair",1),"ปาลูกโป่ง","5 💰 · กะจังหวะและเล็งเผื่อแรงลม ปาให้แตกเพื่อสะสมตั๋วแลกรางวัล","เล่น",()=>harborPlay(true),5);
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
    Gi(stall.label,'<p class="note" data-night-shop '+(i===2?'data-harbor-music':'')+'>18:00 – 24:00 · '+(i===2?'ฟังเพลงหน้าเวที <span class="padhint">· ↑↓ เลือก · Ⓐ เล่น/หยุด · Ⓑ ปิด</span>':"💰 "+z.money)+'</p>'+rows.map((r,k)=>
      `<div class="row" ${i===2?'data-song="'+k+'"':'data-dk="market:'+i+':'+k+'"'}><span class="ic">`+r.pic+'</span><div><b>'+r.name+'</b><small>'+r.detail+'</small></div><button data-port="'+k+'" '+(r.price>z.money?"disabled":"")+'>'+r.action+'</button></div>').join(""));
    Ea.querySelectorAll("[data-port]").forEach(b=>b.onclick=()=>{
      if(harborNearby(Le[0].pos)!==i)return qs();
      rows[+b.dataset.port].fn();
    });
  }
  function harborPlay(dart){
    if(harborNearby(Le[0].pos)!==1||!harborPay(5))return;
    _t(z);Ei();
    const name=dart?"ปาลูกโป่ง":"ตักปลา";
    let tries=5,points=0,combo=0;
    const bonus=fairOn("hat")&&!dart;
    const wind=Math.random()<.5?-1:1;
    harborPanel(name,(dart?"เล็งเผื่อลม "+(wind>0?"→":"←")+" · แตะจุดที่จะปา":"แตะดักหน้าปลา · สวิงจุ่มช้ากว่านิ้ว")+
      '<div class="scoopBay '+(dart?'dart302':'')+'"></div><strong class="bayScore"></strong>สีทอง 3 ใบ · สีอื่น 1 ใบ · โดนติดกันโบนัส 1 ใบ');
    const bay=Ea.querySelector(".scoopBay");
    bay.parentElement.classList.add("fairRound");
    if(!dart)for(let i=0;i<15;i++){
      const dot=document.createElement("b");dot.style.cssText="left:"+Math.random()*95+"%;animation-delay:-"+Math.random()*6+"s";bay.append(dot);
    }
    function score(){Ea.querySelector(".bayScore").textContent="🎟 "+points+" ใบ  •  เหลือ "+tries+" ครั้ง"}
    score();
    if(dart){
      const offset=Math.floor(Math.random()*5);
      for(let n=0;n<12;n++){
        const balloon=document.createElement("button");
        balloon.className="pop302";balloon.ariaLabel="ลูกโป่ง "+(n+1);
        balloon.dataset.value=(n+offset)%5===1?3:1;
        balloon.style.cssText="left:"+(9+n%4*22)+"%;top:"+(7+Math.floor(n/4)*31)+"%;--h:"+((n+offset)%5===1?45:[345,200,270,165][n%4])+";animation-delay:-"+n*.31+"s";
        bay.append(balloon);
      }
    }else
    for(let n=0;n<6;n++){
      const fish=document.createElement("button");
      fish.dataset.value=n%2?3:1;fish.className="koi301";fish.ariaLabel="ตักปลาตัวที่ "+(n+1);
      fish.style.cssText="top:"+(4+n*14)+"%;animation-duration:"+((n%2?2.6:4.7)+Math.random()*.6)+"s;animation-delay:-"+(.35+(n*1.79)%4)+"s";
      fish.innerHTML='<svg viewBox="0 0 90 46"><path fill="#ff9832" d="M32 23L3 4Q11 22 3 42Z M57 17L36 2L43 23L36 44L57 29Z"/><ellipse cx="53" cy="23" rx="29" ry="13" fill="'+(n%2?"#ffac28":"#fff9df")+'"/><path fill="#f54824" d="M36 13Q47 21 43 35L57 36Q47 22 54 10Z M62 11Q72 11 79 18L64 23Z"/><circle cx="71" cy="25" r="3"/></svg>';
      if(n%2)fish.querySelectorAll("path").forEach(o=>o.setAttribute("fill","#ef9200"));
      bay.append(fish);
    }
    let busy=false;
    bay.onclick=e=>{
      if(busy||!tries)return;
      busy=true;
      const r=bay.getBoundingClientRect(),b=e.target.closest("button")?.getBoundingClientRect();
      const x=(e.detail||!b?e.clientX:b.left+b.width/2)+(dart?wind*r.width*.055:0);
      const y=e.detail||!b?e.clientY:b.top+b.height/2;
      const net=document.createElement("i");
      net.style.left=x-r.left-bay.clientLeft+"px";net.style.top=y-r.top-bay.clientTop+"px";bay.append(net);
      setTimeout(()=>{
        if(!Ea.contains(bay)||!js.classList.contains("on"))return;
        let hit=false;
        for(const obj of bay.querySelectorAll("button")){
          const rect=obj.getBoundingClientRect();
          if(Math.hypot((x-rect.left)/rect.width-.5,(y-rect.top)/rect.height-.5)>.52)continue;
          points+=Number(obj.dataset.value)+(combo?1:0);combo++;obj.remove();hit=true;ke("pop");break;
        }
        if(!hit)combo=0;
        net.remove();busy=false;tries--;score();
        if(!tries){
          if(bonus&&points)points++;
          z.marketTickets=(z.marketTickets??0)+points;harborCommit();
          harborPanel(name,"ได้ "+points+" ใบ · รวม "+z.marketTickets+" ใบ",[["เล่นต่อ / แลกรางวัล",()=>harborMenu(1)],["ออก",qs]]);
        }
      },dart?160:220);
    };
  }

  const fairCatalog=[
    ["hat","หมวกปลาทอง",30,"ครีบส้มรับโชค · ตักปลาได้อย่างน้อยหนึ่งตัว รับเพิ่ม 1 ตั๋วต่อรอบ"],
    ["koi","ตุ๊กตาปลาคาร์ป",45,"เพื่อนคาบเล่นลายโคฮากุ · เล่นบนบก ฟื้นพลัง 15 วันละครั้ง"],
    ["collar","ปลอกคอ RGB",60,"แสงสีหมุนรอบคอ · ลดพลังที่ใช้วิ่ง 10%"],
    ["ring","ห่วงยางเรืองแสง",80,"แสงออโรรากลางทะเล · ลดการใช้พลังขณะลุยน้ำอีก 25% จากห่วงปกติ"]
  ];
  function fairOn(k){return !!z?.fair?.[k]?.on}
  function fairModel(k){
    const g=new J();
    function oval(c,x,y,z,w,h,d){
      const m=new R(new we(1,20,14),Ae(c,.61));g.add(m);m.position.set(x,y,z);m.scale.set(w,h,d);return m;
    }
    if(k==="hat"||k==="koi"){
      const hat=k==="hat",orange=0xf6531b;
      oval(hat?0xffa41d:0xfff1d4,0,0,0,.174,.121,.23);
      for(let side of [-1,1]){
        oval(orange,.066*side,.03,-.24,.071,.029,.125).rotation.y=-side*.59;
        oval(orange,.156*side,-.02,-.03,.067,.028,.094);
        oval(0xffffff,.109*side,.038,.166,.041,.047,.039);
        oval(0x2b1923,.119*side,.042,.192,.023,.028,.018);
      }
      oval(orange,0,.113,-.046,.024,.052,.093);
      oval(0xff8855,0,-.022,.228,.046,.018,.012);
      if(!hat){
        oval(orange,0,.091,.096,.088,.032,.071);
        oval(orange,.063,.041,-.08,.102,.069,.092);
        g.rotation.y=Math.PI/2;
      }else oval(orange,0,-.075,.128,.185,.024,.179);
    }else for(let i=0;i<12;i++){
      const m=Ae(0xffffff,.32);m.color.setHSL(i/12,.9,.55);m.emissive.copy(m.color);m.emissiveIntensity=.43;
      const part=new R(new vt(.41,k==="ring"?.108:.042,10,10,Math.PI/6),m);part.rotation.z=i*Math.PI/6;g.add(part);g.rotation.x=-1.14;
    }
    return g;
  }
  function fairMenu(exchange=false){
    const actions=fairCatalog.map(([k,name,cost,desc])=>{
      const owned=z.fair?.[k],label=owned?(k==="koi"?"เล่น":owned.on?"ถอด":"สวม"):cost+" ตั๋ว";
      const pic=ccsThumb("fair:"+k,()=>fairModel(k));
      return ['<span class="fairPrize">'+pic+'<span><b>'+name+'</b><small>'+desc+'</small><em>'+label+'</em></span></span>',
        owned||exchange&&(z.marketTickets??0)>=cost?()=>{
          if(!owned){
            if(harborNearby(Le[0].pos)!==1||z.marketTickets<cost)return qs();
            z.marketTickets-=cost;(z.fair??={})[k]={on:false};harborCommit();return fairMenu(exchange);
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
          if(k==="ring"&&j.wade>.15)return De("ขึ้นบกก่อนเปลี่ยนห่วงยาง",1600);
          owned.on=!owned.on;
          if(k==="ring"&&owned.on)(z.toolOn??={}).surf=false;
          x1();_t(z);fairMenu(exchange);
        }:null];
    });
    harborPanel("🎟 ของรางวัลงานวัด","สะสม "+(z.marketTickets??0)+" ใบ · "+(exchange?"แลกแล้วกดใช้อีกครั้ง":"แลกที่ซุ้มเกมเวลา 18–24 น."),actions);
  }
  function fairWear(i,t,n){
    if(!z.fair||Le[0]?.rig!==i)return;
    if(fairOn("hat")&&t.head){
      const hat=harbor.hat??=fairModel("hat");hat.position.y=.091;t.head.clear();t.head.add(hat);
    }
    if(fairOn("collar")&&t.neck&&n){
      const m=harbor.rgb??=new X({color:0xffffff,emissive:0x35ffff,emissiveIntensity:.82});
      t.neck.clear();t.neck.add(mb(n,.022,.044,m));ccsColBand(i,.034);
    }
  }
  function fairTick(time){
    if(harbor.rgb&&fairOn("collar")){
      harbor.rgb.color.setHSL(time*.25%1,.92,.55);harbor.rgb.emissive.copy(harbor.rgb.color);
    }
    const tube=ccsV280?.ring;
    if(tube?.material?.emissive){
      if(fairOn("ring"))tube.material.emissive.setHSL((.48+.11*Math.sin(time*2)),.93,.42);
      else tube.material.emissive.setHex(0);
    }
  }
