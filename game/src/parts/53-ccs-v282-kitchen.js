  // ===== v282: 🍳 ครัวน้องหมา — ซื้อวัตถุดิบจากร้านถูกจัง! เก็บเข้าตู้กับข้าว แล้วมาผสมเป็นเมนูพิเศษที่บ้าน =====
  var CCS_KITCHEN_ING = {
      "dk:pumpkin": "🎃 ฟักทองนึ่ง", "dk:egg": "🥚 ไข่ต้ม", "dk:yogurt": "🫙 โยเกิร์ต", "dk:banana": "🍌 กล้วยหอม",
      "dk:congee": "🍲 ข้าวต้มหมูจืด", "dk:salmonpk": "🐟 แซลมอนแพ็ก", "dk:melon": "🍉 แตงโม", "dk:apple": "🍎 แอปเปิ้ล",
      "dk:beefpk": "🥩 เนื้อวัวแพ็ก", "dk:mushroom": "🍄 เห็ดแชมปิญอง", "dk:cake": "🎂 เค้กน้องหมา", "dk:tomato": "🍅 มะเขือเทศ",
    },
    // st = [อิ่ม, น้ำ, พลัง] · b = บัฟ 15 นาที (สูตรละ 1 อย่าง ใช้ได้ทีละบัฟ)
    CCS_RECIPES = [
      { id: "pudding", ic: "🍮", n: "พุดดิ้งฟักทองไข่", c: { "dk:pumpkin": 1, "dk:egg": 1 }, st: [55, 0, 25], b: "stam", bd: "วิ่งใช้พลังน้อยลง 35%" },
      { id: "smoothie", ic: "🥤", n: "สมูทตี้โยเกิร์ตกล้วย", c: { "dk:yogurt": 1, "dk:banana": 1 }, st: [25, 45, 10], b: "cool", bd: "หิวน้ำช้าลงครึ่งหนึ่ง" },
      { id: "salmoncongee", ic: "🍲", n: "ข้าวต้มปลาแซลมอน", c: { "dk:congee": 1, "dk:salmonpk": 1 }, st: [100, 25, 10], b: "swim", bd: "ว่ายน้ำเร็วขึ้น 25%" },
      { id: "fruitsalad", ic: "🥗", n: "สลัดผลไม้รวมเย็น ๆ", c: { "dk:melon": 1, "dk:apple": 1, "dk:banana": 1 }, st: [30, 70, 15], b: "cool", bd: "หิวน้ำช้าลงครึ่งหนึ่ง" },
      { id: "steak", ic: "🥩", n: "สเต๊กเห็ดฉ่ำ ๆ", c: { "dk:beefpk": 1, "dk:mushroom": 1 }, st: [100, 10, 30], b: "speed", bd: "เดิน/วิ่งเร็วขึ้น 15%" },
      { id: "tomatoegg", ic: "🥚", n: "ไข่คนมะเขือเทศ", c: { "dk:egg": 1, "dk:tomato": 1 }, st: [45, 10, 20], b: "pk", bd: "ช่องเขียวตอนยิงจุดโทษกว้างขึ้น" },
      { id: "partycake", ic: "🎂", n: "เค้กปาร์ตี้ผลไม้", c: { "dk:cake": 1, "dk:yogurt": 1, "dk:apple": 1 }, st: [70, 20, 50], b: "speed", bd: "เดิน/วิ่งเร็วขึ้น 15% · ผูกพัน +5" },
    ],
    CCS_KITCHEN_POS = { x: -102.8, z: 59.4 }, // v283: ข้างบ้าน หันหน้าออกทะเลแบบบ้าน
    ccsKitchen = null;
  // v284: วัตถุดิบอยู่ในเป้ใบเดียว (ไม่มีตู้กับข้าวแยกแล้ว) — นับ/หยิบจากเป้ตรง ๆ
  var ccsBuyHow = null;
  function ccsRecipesUsing(k) {
    let r = CCS_RECIPES.filter((q) => q.c[k]).map((q) => q.n);
    return r.length ? r.slice(0, 2).join(", ") + (r.length > 2 ? " ฯลฯ" : "") : "";
  }
  function ccsPackCount(k) {
    return ccsPack().filter((it) => it.k === k).length;
  }
  // ย้ายของในตู้กับข้าวเดิม (v282) เข้าเป้ · เป้เต็ม → คืนเงินชิ้นละ 25💰
  function ccsPantryMigrate() {
    let old = z.pantry;
    if (!old || typeof old != "object") return;
    delete z.pantry;
    delete z.pantryMode;
    let p = ccsPack(), moved = 0, refund = 0;
    for (let [k, n] of Object.entries(old))
      for (let i = 0; i < (n | 0); i++)
        CCS_KITCHEN_ING[k] && ccsBagRoom("pk", k) ? (p.push({ k, l: CCS_KITCHEN_ING[k] }), moved++) : (refund += 25);
    refund && (z.money += refund);
    (moved || refund) && (ccsPackUI(), ccsPackVis(), _t(z), setTimeout(() => De(`🎒 ย้ายวัตถุดิบในตู้กับข้าวเข้าเป้แล้ว ${moved} ชิ้น${refund ? ` · เป้เต็ม คืนเงิน ${refund}💰` : ""}`, 4200), 2500));
  }
  // รูปของลอยเข้าปุ่มเมนู (เป้อยู่ในเมนู ☰) ให้เห็นว่าของไปไหน
  function ccsPackFly(k) {
    try {
      let to = document.getElementById("moreBtn")?.getBoundingClientRect(), src = ccsShopPic(k);
      if (!to || !src) return;
      let im = document.createElement("img");
      ((im.src = src), (im.className = "packfly"), document.body.appendChild(im));
      let x0 = innerWidth / 2, y0 = innerHeight / 2, x1 = to.left + to.width / 2, y1 = to.top + to.height / 2;
      im.animate([{ transform: `translate(${x0 - 32}px,${y0 - 32}px) scale(1.1)`, opacity: 1 }, { transform: `translate(${(x0 + x1) / 2 - 32}px,${Math.min(y0, y1) - 90}px) scale(.9)`, opacity: 1 }, { transform: `translate(${x1 - 32}px,${y1 - 32}px) scale(.3)`, opacity: 0.2 }], { duration: 750, easing: "ease-in" }).onfinish = () => {
        im.remove();
        document.getElementById("moreBtn")?.animate([{ transform: "scale(1)" }, { transform: "scale(1.25)" }, { transform: "scale(1)" }], { duration: 320 });
      };
    } catch (e) {}
  }
  function ccsKitchenMake() {
    if (ccsKitchen) return;
    let g = new J(), P = CCS_KITCHEN_POS, y = b4(P.x, P.z);
    g.position.set(P.x, y, P.z);
    let wood = new X({ color: 0xb07a45, roughness: 0.8 }), top = new X({ color: 0xf3efe6, roughness: 0.5 }), metal = new X({ color: 0x9aa3ad, metalness: 0.6, roughness: 0.35 }),
      red = new X({ color: 0xd9452b, roughness: 0.5 }), dark = new X({ color: 0x2b2b2b, roughness: 0.6 });
    const oak=wood, honey=new X({color:0xc48c54}), cream=top, cocoa=new X({color:0x674127}), sage=new X({color:0x649245}), orange=new X({color:0xf98022}), blue=new X({color:0x82b8b4});
    oak.color.setHex(0xe2b47f);
    function add(geometry,material,x,y,z){
      const m=new R(geometry,material);
      m.position.set(x,y,z);g.add(m);return m;
    }
    // Shared grain and marbling maps, generated once when the kitchen is built.
    function surface(kind){
      let seed=137;
      const map=ss(256,256,c=>{
        const im=c.createImageData(256,256);
        for(let i=0;i<65536;i++){
          const u=(i%256)/256,v=(i>>8)/256;
          const noise=(seed=Math.imul(16807,seed)>>>0)/4294967296;
          const flow=v+.013*Math.sin(8*u+13*v)+.009*Math.sin(4*u-24*v);
          const grain=Math.sin(flow*183+2*Math.sin(flow*39));
          let a=225+13*grain+12*Math.sin(flow*423)+22*(noise-.5)-33*Math.pow(Math.max(0,grain),9);
          let b=a,gc=a;
          if(kind===1){
            const vein=Math.abs(Math.sin(21*u+8*v+2.1*Math.sin(6*v+u)+.5*Math.sin(18*v+7*u)+.12*Math.sin(65*v+14*u)));
            const fat=Math.max(0,1-vein*3,1-Math.abs(v-.84+.04*Math.sin(u*9))*16);
            a=170+noise*28+52*fat;gc=46+noise*24+147*fat;b=44+noise*20+119*fat;
          }else if(kind===2){
            a=214+20*Math.sin(167*u)*Math.sin(184*v)+noise*22;gc=a;b=a;
          }
          im.data.set([a,gc,b,255],4*i);
        }
        c.putImageData(im,0,0);
      });
      map.anisotropy=4;return map;
    }
    oak.map=honey.map=surface(0);
    const beef=new X({map:surface(1),roughness:.48}),linen=new X({map:surface(2),color:0xf8dcb2}),
      fat=new X({color:0xffcfad}),brass=new X({color:0xeab569,metalness:.48,roughness:.32});
    const box=(x,y,z,w,h,d,m)=>{
      const r=Math.min(m===beef?.022:.009,w*.24,h*.24,d*.24);
      const geo=new ee(w,h,d,3,3,m===beef?11:3),{position:p,normal:n,uv}=geo.attributes;
      for(let i=0;i<p.count;i++){
        const a=p.getX(i),b=p.getY(i),c=p.getZ(i);
        const edge=(v,size)=>Math.sign(v)*(Math.abs(v)>size*.4?size/2-r:size/2-1.55*r);
        let dx=n.getX(i),dy=n.getY(i),dz=n.getZ(i);
        const offset=(v,size)=>Math.abs(v)>size*.4?Math.sign(v):0;
        dx=offset(a,w);dy=offset(b,h);dz=Math.abs(c)>d*.49?Math.sign(c):0;
        const l=Math.hypot(dx,dy,dz);
        p.setXYZ(i,edge(a,w)+r*dx/l,edge(b,h)+r*dy/l,(m===beef && !dz?c*(1-2.45*r/d):edge(c,d))+r*dz/l);
        n.setXYZ(i,dx/l,dy/l,dz/l);
        if(m===beef){
          const t=c/d,phase=x*33;
          p.setX(i,p.getX(i)*(.93+.062*Math.cos(8*t+phase))+.0025*Math.sin(10*t+phase));
          if(b>0)p.setY(i,p.getY(i)+.004*Math.sin(7*t+phase));
          uv.setXY(i,.17+.13*Math.sin(phase)+uv.getX(i)*.68,.13+.1*Math.cos(phase)+uv.getY(i)*.76);
        }
        if(m===oak||m===honey){
          const U=uv.getX(i),V=uv.getY(i),vertical=h>w&&h>d||d>w&&d>h&&Math.abs(dy)>1;
          uv.setXY(i,vertical?V:U,(vertical?U:V)*.56+.21+.19*Math.sin(x*42+y*27));
        }
      }
      return add(geo,m,x,y,z);
    };
    const tube=(x,y,z,a,b,h,m)=>add(new re(a,b,h,18),m,x,y,z);
    function oval(x,y,z,w,h,d,m){
      const o=add(new we(1,12,8),m,x,y,z);o.scale.set(w,h,d);return o;
    }
    box(0,.055,0,2.14,.11,.75,honey);
    box(0,.46,.365,2.2,.78,.07,honey);
    box(.35,.46,0,1.47,.78,.76,cocoa);
    for(const x of [-1.065,-.395,.31,1.065])box(x,.47,0,.065,.77,.8,oak);
    for(const y of [.115,.48,.825])box(-.73,y,0,.63,.045,.8,oak);
    for(let i=0;i<3;i++){
      const y=.235+i*.247;
      box(-.04,y,-.377,.646,.231,.058,cream);
      box(-.04,y+.076,-.411,.146,.028,.024,honey);
    }
    for(let j=0;j<2;j++){
      const x=.515+j*.34;
      box(x,.48,-.377,.33,.723,.055,honey);
      for(let k=-2;k<=2;k++)box(x+k*.061,.48,-.416,.042,.682,.028,oak);
      box(.685+(j?1:-1)*.04,.48,-.45,.022,.105,.045,cocoa);
    }
    for(const x of [-.88,-.58]){
      box(x,.271,-.19,.263,.244,.35,linen);
      box(x,.39,-.19,.277,.03,.364,oak);
      box(x,.318,-.373,.083,.025,.012,cocoa);
      tube(x,.566,-.17,.13,.078,.123,x<-.7?cream:blue);
      tube(x,.629,-.17,.113,.113,.004,honey);
    }
    box(0,.89,0,2.31,.08,.922,cream);
    for(const x of [-1.045,1.045])for(const z of [-.355,.355])box(x,1.52,z,.09,1.18,.09,oak);
    for(const z of [-.355,.355])box(0,2.125,z,2.39,.108,.115,honey);
    for(let i=-5;i<=5;i++)box(i*.223,2.222,0,.084,.09,1.15,oak);
    box(0,1.28,.37,2,.7,.055,honey);
    for(let i=0;i<10;i++)for(let j=0;j<4;j++)box(-.9+i*.2,1.018+j*.175,.335,.196,.171,.021,cream);
    box(0,1.645,.36,2.03,.042,.1,oak);
    box(.528,1.315,.225,.825,.04,.227,oak);
    for(let j=0;j<4;j++){
      let x=.231+j*.193;
      tube(x,1.419,.214,.07,.069,.168,[cream,blue,cream,honey][j]);
      tube(x,1.519,.214,.073,.073,.032,honey);
      box(x,1.412,.143,.075,.039,.008,cream);
    }
    box(-.468,1.566,.244,.848,.024,.026,metal);
    for(const x of [-.846,-.09])box(x,1.566,.285,.025,.025,.09,metal);
    for(let j=0;j<3;j++){
      const x=-.16-j*.144;
      tube(x,1.437,.219,.012,.014,.27,j===2?honey:metal);
      if(j===1)box(x,1.292,.217,.084,.116,.018,metal);
      else oval(x,1.284,.214,.046,.063,.029,j===2?honey:metal);
    }
    box(.72,.936,-.15,.443,.012,.346,metal);
    box(.72,.945,-.15,.382,.01,.279,dark);
    tube(.8,1.071,.096,.016,.02,.282,brass);
    for(let j=0;j<12;j++){
      const a=j*Math.PI/12,b=(j+1)*Math.PI/12;
      stem(.8,1.206+.09*Math.sin(a),.006+.09*Math.cos(a),.8,1.206+.09*Math.sin(b),.006+.09*Math.cos(b),.016,brass);
    }
    tube(.8,1.179,-.084,.018,.019,.073,brass);
    tube(.407,1.005,.004,.135,.075,.15,blue);
    tube(.407,1.082,.004,.12,.12,.006,cream);
    box(.045,.956,-.118,.533,.052,.416,oak);
    for(let i=0;i<5;i++)box(-.164+i*.105,.982,-.118,.103,.009,.404,i%2?honey:oak);
    // Three thick cuts and two smaller pieces, with a raised fat cap.
    for(let i=0;i<3;i++){
      const x=-.146+i*.095,z=-.175+.018*Math.sin(i*2);
      const steak=box(x,1.025,z,.092,.077,.208,beef);
      steak.rotation.y=.09*i-.09;
      const cap=box(0,.021,-.097,.075,.023,.021,fat);
      cap.position.applyQuaternion(steak.quaternion).add(steak.position);cap.quaternion.copy(steak.quaternion);
    }
    for(let i=0;i<2;i++)box(.156+i*.084,1.02,-.222+.025*i,.081,.067,.085,beef).rotation.y=.22-i*.43;
    for(let i=0;i<2;i++){
      const z=-.017+i*.072;
      tube(.034,1.021,z,.034,.007,.268,orange).rotation.z=-Math.PI/2;
      oval(.212,1.033,z,.069,.033,.032,sage);
    }
    for(let i=0;i<3;i++)tube(.158+i*.041,1.002,-.112,.031,.031,.031,orange).rotation.z=Math.PI/2;
    for(let i=0;i<3;i++)box(-.04,.311+i*.247,-.437,.16,.024,.038,brass);
    for(const x of [-1.045,1.045])for(const y of [1.021,2.041])box(x,y,-.355,.101,.028,.1,brass);
    for(const x of [-.88,-.58])tube(x,.632,-.17,.132,.128,.015,cream);
    for(let j=0;j<4;j++)tube(.231+j*.193,1.488,.214,.072,.072,.012,brass);
    for(let j=0;j<2;j++)tube(.407,1.07-j*.02,.004,.136-j*.008,.134-j*.008,.009,cream);
    for(let i=0;i<3;i++)tube(.36+i*.043,1.185,.01,.012,.01,.219,honey).rotation.z=(i-1)*.22;
    tube(-.5,1.326,0,.261,.259,.018,metal);
    tube(-.5,1.006,0,.232,.23,.023,cocoa);
    box(-.541,.951,-.034,.624,.041,.576,dark);
    tube(-.5,.98,0,.263,.263,.023,metal);
    tube(-.5,1.16,0,.255,.218,.34,red);
    for(let j of [-1,1])box(-.5+j*.28,1.269,0,.119,.042,.103,dark);
    const lid=tube(-.5,1.35,0,.229,.266,.04,red);
    const rim=tube(0,-.014,0,.268,.264,.009,metal);lid.add(rim);
    const crown=oval(0,.018,0,.228,.031,.228,red);lid.add(crown);
    const knob=tube(0,.067,0,.049,.026,.061,dark);lid.add(knob);
    for(const x of [-.407,.407])box(x,2.028,-.354,.014,.11,.014,cocoa);
    box(0,1.851,-.355,1.128,.273,.047,honey);
    const sign=ss(512,128,c=>{
      c.fillStyle="#fff2d6";c.fillRect(0,0,512,128);
      c.fillStyle="#653d26";c.font="800 58px Mitr, sans-serif";c.textAlign="center";c.textBaseline="middle";c.fillText("ครัวน้องหมา",296,65);
      c.fillStyle="#b6793d";
      for(const [x,y,r] of [[67,78,22],[38,60,9],[55,39,10],[79,39,10],[96,60,9]]){c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()}
    });
    const plaque=add(new Te(1.098,.248),new be({map:sign}),0,1.851,-.38);
    plaque.rotation.y=Math.PI;
    box(-1.135,.742,0,.076,.03,.346,metal);
    box(-1.17,.579,0,.024,.35,.241,linen);
    box(-1.184,.451,0,.006,.024,.242,blue);
    box(.92,1.012,.221,.154,.164,.166,honey);
    for(let i=0;i<9;i++)oval(.92+.066*Math.sin(i*2),1.139+.039*Math.sin(i),.221+.061*Math.cos(i*2),.044,.08,.036,sage).rotation.z=Math.sin(i);
    const clay=new X({color:0xb86139}),leaf=new X({color:0x326335}),bulb=new X({color:0xffedaa,emissive:0xffbd52,emissiveIntensity:2.1});
    function stem(x,y,z,a,b,c,r,m){
      const o=add(new re(r,r,Math.hypot(a-x,b-y,c-z),7),m,(x+a)/2,(y+b)/2,(z+c)/2);
      const v=o.position.clone();
      o.quaternion.setFromUnitVectors(v.set(0,1,0),v.clone().set(a-x,b-y,c-z).normalize());
    }
    function vine(x,y,z,N){
      for(let i=0;i<N;i++){
        const a=x+.022*Math.sin(i),b=y-i*.048;
        stem(a,b,z,x+.022*Math.sin(i+1),b-.048,z,.004,leaf);
        const o=add(new we(1,7,5),i%3?sage:leaf,a+(i%2?.024:-.024),b-.03,z-.014);
        o.scale.set(.034,.058,.012);o.rotation.set(.24*Math.cos(i),.53*Math.sin(7*i),i%2?.68:-.68);
      }
    }
    for(const side of [-1,1]){
      const x=side*.802;
      for(const d of [-1,1])stem(x,2.09,-.17,x+d*.086,1.743,-.17,.005,cocoa);
      tube(x,1.692,-.17,.086,.059,.11,clay);
      tube(x,1.744,-.17,.093,.093,.024,clay);
      for(let j=0;j<7;j++){
        const a=j*.898;
        oval(x+.055*Math.cos(a),1.776,-.17+.055*Math.sin(a),.061,.023,.036,j%2?sage:leaf).rotation.z=.4*Math.cos(a);
      }
      vine(x+.035*side,1.77,-.246,5);
      vine(x-.025*side,1.77,-.237,3);
      for(let j=0;j<10;j++){
        const h=t=>2.10-.088*Math.sin(Math.PI*t/10),u=t=>side*(.445+t*.059);
        stem(u(j),h(j),-.431,u(j+1),h(j+1),-.431,.004,cocoa);
        if(j%3===0){
          tube(u(j),h(j)-.014,-.431,.011,.012,.033,cocoa);
          oval(u(j),h(j)-.047,-.431,.022,.026,.022,bulb);
        }
      }
    }
    vine(1.094,2.235,-.577,11);
    for(let i=0;i<7;i++)oval(1.098,2.275,-.54+i*.097,.061,.024,.069,i%2?sage:leaf).rotation.z=.27;
    // Brass paw weather vane.
    tube(-.892,2.349,-.32,.007,.007,.181,brass);
    box(-.892,2.366,-.32,.216,.009,.009,brass);
    tube(-1.01,2.366,-.32,.001,.023,.047,brass).rotation.z=Math.PI/2;
    oval(-.892,2.427,-.32,.037,.027,.012,brass);
    for(let j=0;j<4;j++)oval(-.943+j*.034,2.461+(j===1||j===2?.024:0),-.32,.014,.019,.01,brass);
    for(let j=0;j<5;j++)box(0,.008,-.511-j*.132,2.37,.024,.129,oak);
    for(let j=0;j<3;j++){
      const x=.22-j*.22,z=-.96+.067*(j%2);
      oval(x,.021,z,.045,.002,.035,cocoa);
      for(let a=0;a<4;a++)oval(x-.056+.037*a,.021,z+.043+(a===1||a===2?.023:0),.014,.002,.017,cocoa);
    }
    // Keep the middle of the approach clear.
    for(const x of [.77,1.126])for(const z of [-.846,-.557])box(x,.123,z,.026,.208,.026,honey);
    for(let j=0;j<3;j++){
      for(const z of [-.858,-.545])box(.948,.058+j*.066,z,.404,.056,.02,oak);
      for(const x of [.751,1.146])box(x,.058+j*.066,-.7,.019,.056,.328,oak);
    }
    oval(.999,.216,-.71,.11,.096,.104,orange);
    tube(.997,.319,-.71,.014,.021,.045,leaf);
    for(let j=0;j<2;j++){
      tube(.824,.225,-.65-j*.099,.042,.014,.239,j?clay:orange).rotation.z=.37;
      oval(.773,.355,-.65-j*.099,.037,.057,.044,sage);
    }
    tube(.545,.067,-.725,.12,.15,.094,cream);tube(.545,.03,-.725,.15,.155,.02,cocoa);
    tube(.545,.115,-.725,.105,.105,.006,cocoa);
    for(let j=0;j<16;j++)oval(.545+.021*Math.sqrt(j)*Math.sin(j*2.4),.126,-.725+.021*Math.sqrt(j)*Math.cos(j*2.4),.018,.013,.016,j%2?cocoa:honey);
    for(const x of [-.88,-.58]){
      for(let n=0;n<10;n++)box(x,.161+n*.022,-.367,.255,.011,.008,honey);
      for(let n=-4;n<=4;n++)box(x+n*.027,.264,-.372,.007,.215,.005,oak);
      box(x,.319,-.379,.083,.026,.007,cocoa);
    }
    for(let j=0;j<4;j++){
      const x=.231+j*.193;
      box(x,1.41,.136,.092,.055,.009,cream);
      for(let n=-1;n<=1;n++)box(x+n*.019,1.41,.13,.012,.012,.006,honey);
    }
    // Merge static parts by material. Keep the moving lid and steam separate.
    const batches=new Map();
    for(const m of g.children){
      if(m===lid || !m.isMesh)continue;
      if(!batches.has(m.material))batches.set(m.material,[]);
      batches.get(m.material).push(m);
    }
    for(const [mat,parts] of batches){
      if(parts.length<2)continue;
      const geo=new Te(1,1),idx=[],attrs={position:[],normal:[],uv:[]};
      for(const m of parts){
        m.updateMatrix();const src=m.geometry.applyMatrix4(m.matrix),base=attrs.position.length/3;
        for(const i of src.index.array)idx.push(i+base);
        for(const key in attrs)attrs[key].push(...src.attributes[key].array);
        g.remove(m);src.dispose();
      }
      geo.setIndex(idx);
      for(const key in attrs)geo.setAttribute(key,new geo.attributes[key].constructor(attrs[key],key==="uv"?2:3));
      add(geo,mat,0,0,0);
    }
    // ไอน้ำตอนทำอาหาร
    let steamT = ss(64, 64, (c) => {
      let gr = c.createRadialGradient(32, 32, 2, 32, 32, 30);
      (gr.addColorStop(0, "rgba(255,255,255,.95)"), gr.addColorStop(1, "rgba(255,255,255,0)"), (c.fillStyle = gr), c.fillRect(0, 0, 64, 64));
    });
    let steam = [];
    for (let i = 0; i < 6; i++) {
      let s = new zi(new vi({ map: steamT, transparent: !0, depthWrite: !1, opacity: 0 }));
      (s.scale.setScalar(0.4), s.position.set(-0.5, 1.4, 0), g.add(s), steam.push(s));
    }
    g.rotation.y = Math.PI; // ด้านทำอาหารหันออกทะเล
    g.traverse((o) => o.isMesh && ((o.castShadow = !0), (o.receiveShadow = !0)));
    K.add(g);
    pt.push({ x: P.x, z: P.z, hw: 1.15, hd: 0.45 });
    ccsKitchen = { g, steam, lid, cook: null, front: new H(P.x, 0, P.z + 1.1) };
  }
  function ccsKitchenNear(p) {
    return !!ccsKitchen && Math.abs(p.x - CCS_KITCHEN_POS.x) < 1.8 && Math.abs(p.z - CCS_KITCHEN_POS.z) < 1.7;
  }
  function ccsRecipeHave(r) {
    return Object.entries(r.c).every(([k, n]) => ccsPackCount(k) >= n);
  }
  function ccsIngChip(k, need) {
    let have = ccsPackCount(k), pic = ccsShopPic(k) ?? ({ "dk:tomato": ccsUiPic("nx_00"), "dk:yogurt": ccsUiPic("nx_01"), "dk:mushroom": ccsUiPic("nx_02") })[k], nm = CCS_KITCHEN_ING[k] ?? k;
    return `<span class="kch${have >= need ? " ok" : ""}">${pic ? `<img src="${pic}" alt="">` : ""}${nm.replace(/^\S+\s/, "")} ${have}/${need}</span>`;
  }
  function ccsKitchenMenu() {
    let book = (z.recipeBook ??= {}),
      buff = ccsBuffOn(z.buff?.k) ? `✨ บัฟตอนนี้: <b>${z.buff.n}</b> เหลือ ${Math.ceil((z.buff.until - Date.now()) / 6e4)} นาที` : "ยังไม่มีบัฟ",
      stock = ccsPack().filter((it) => CCS_KITCHEN_ING[it.k]);
    Gi(
      "🍲 ครัวน้องหมา",
      `<p class="note">${buff}<br>🎒 วัตถุดิบในเป้: ${stock.length ? `<span class="ckpack">${stock.map((it) => `<img src="${ccsShopPic(it.k) ?? ""}" alt="" title="${CCS_KITCHEN_ING[it.k]}">`).join("")}</span>` : "ยังไม่มี · ที่ร้านถูกจัง! กด 🎒 เข้าเป้ ตรงของที่มีป้าย <img class='ckic' src='ui/ck_tomatoegg.webp' alt=''>"}<br>📖 สมุดสูตร ${Object.keys(book).length}/${CCS_RECIPES.length} · ทำครั้งแรกได้ความผูกพัน +3</p>` +
        CCS_RECIPES.map((r) => {
          let ok = ccsRecipeHave(r), seen = book[r.id];
          return `<div class="row" data-dk="ck:${r.id}"><span class="ic"><img class="shoppic" src="${ccsUiPic("ck_" + r.id)}" alt="${r.ic}"></span><div><b>${r.n}${seen ? ` <em class="jtag">ทำแล้ว ${seen}</em>` : ""}</b><small>+${r.st[0]}🍖 +${r.st[1]}💧 +${r.st[2]}💪 · ✨ ${r.bd} (15 นาที)</small><div class="kchs">${Object.entries(r.c).map(([k, n]) => ccsIngChip(k, n)).join("")}</div></div><button data-cook="${r.id}" ${ok && !ccsKitchen?.cook ? "" : "disabled"}>ทำ</button></div>`;
        }).join(""),
    );
    document.querySelectorAll("[data-cook]").forEach((b) => b.addEventListener("click", () => ccsKitchenCook(b.dataset.cook)));
  }
  function ccsKitchenCook(id) {
    let r = CCS_RECIPES.find((q) => q.id === id), K0 = ccsKitchen;
    if (!r || !K0 || K0.cook) return;
    if (!ccsRecipeHave(r)) return void (ke("nope"), De("วัตถุดิบไม่พอ", 1600));
    let p = ccsPack();
    for (let [k, n] of Object.entries(r.c)) for (let j = 0; j < n; j++) { let ix = p.findIndex((it) => it.k === k); ix >= 0 && p.splice(ix, 1); }
    (ccsPackUI(), ccsPackVis());
    (qs(), ke("pop"), (K0.cook = { r, t: 0 }), _t(z), De(`🍲 กำลังทำ${r.n}... รอแป๊บนะ`, 2600), ccsActPose("sniff", 2.6));
  }
  function ccsKitchenTick(dt) {
    ccsKitchen || (ccsKitchenMake(), ccsPantryMigrate());
    if (!ccsKitchen) return;
    let K0 = ccsKitchen, c = K0.cook;
    K0.steam.forEach((s, i) => {
      if (!c) return void (s.material.opacity = Math.max(0, s.material.opacity - dt * 2));
      let ph = (c.t * 0.9 + i / K0.steam.length) % 1;
      (s.position.set(-0.5 + Math.sin(i * 2.1 + c.t) * 0.08, 1.42 + ph * 0.9, Math.cos(i * 1.7) * 0.06), s.scale.setScalar(0.25 + ph * 0.45), (s.material.opacity = Math.sin(ph * Math.PI) * 0.8));
    });
    if (!c) return void (K0.lid.position.y = 1.35);
    c.t += dt;
    K0.lid.position.y = 1.35 + Math.abs(Math.sin(c.t * 18)) * 0.03;
    if (c.t < 3.2) return;
    K0.cook = null;
    let r = c.r, book = (z.recipeBook ??= {}), first = !book[r.id];
    book[r.id] = (book[r.id] ?? 0) + 1;
    mi(r.st[0], r.st[1]);
    z.energy = Math.min(100, (z.energy ?? 100) + r.st[2]);
    z.buff = { k: r.b, n: `${r.ic} ${r.n}`, until: Date.now() + 15 * 60 * 1e3 };
    (first || r.id === "partycake") && typeof ccsBondAdd == "function" && ccsBondAdd(r.id === "partycake" ? 5 : 3, "cook");
    (ccsDogSay?.("chomp"), ke("sparkle"), ccsSparkle(Le[0].pos, 14), ccsActPose("happy", 2.2), Ei(), _t(z));
    rt(`${r.ic} อร่อย!`, Le[0].pos.clone().setY(1.8), "big");
    De(`${r.ic} น้องกิน${r.n}แล้ว! +${r.st[0]}🍖 +${r.st[1]}💧 +${r.st[2]}💪 · ✨ ${r.bd} 15 นาที${first ? " · 📖 สูตรใหม่! ผูกพัน +3" : ""}`, 4200);
    first && Object.keys(book).length === CCS_RECIPES.length && ((z.money += 300), ke("heart"), setTimeout(() => De("🏆 สมุดสูตรครบทุกเมนู! ได้ 300💰", 4000), 4400));
  }
