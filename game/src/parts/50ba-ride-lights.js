  // ===== v322: ไฟนีออนตามก้านชิงช้าสวรรค์ (12 เอฟเฟกต์) + ไฟรางรถไฟเหาะ (20 เอฟเฟกต์) วนกันไป =====
  const CCS_SPOKE_FX=["Breath","Gradient","Ripple","Wave","Fire","Rainbow","Comet","Sparkle","Color Wipe","Meteor","Strobe","Aurora"];
  const CCS_RAIL_FX=["Rainbow Flow","Breath","Gradient","Ripple","Wave","Fire","Ice","Comet","Twin Comets","Police","Sparkle","Candy","Neon Pulse","Ocean","Sunset","Christmas","Heartbeat","Lightning","Marquee","Galaxy"];
  const CCS_LIGHT_GLSL=`
    float ccsH1(float x){return fract(sin(x*127.1)*43758.5453);}
    float ccsN1(float x){float i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(ccsH1(i),ccsH1(i+1.),f);}
    vec3 ccsHsv(float h,float s,float v){vec3 k=clamp(abs(mod(h*6.+vec3(0.,4.,2.),6.)-3.)-1.,0.,1.);return v*mix(vec3(1.),k,s);}
    vec3 ccsFire(float h){return mix(vec3(.45,.02,0.),mix(vec3(1.,.33,0.),vec3(1.,.88,.42),smoothstep(.55,.95,h)),smoothstep(.12,.6,h))*(.3+h);}`;
  // ก้าน: t = ตำแหน่งจากดุมถึงขอบ (0..1), s = ก้านที่เท่าไร, u = ตำแหน่งรอบวง (0..1)
  const CCS_SPOKE_GLSL=`
    vec3 ccsSpokeFx(float m,float t,float s,float n,float T){
      float u=s/n;
      if(m<.5){float b=.22+.78*pow(.5+.5*sin(T*1.6),1.6);return ccsHsv(.64+.1*sin(T*.21),.55,b);}
      if(m<1.5)return ccsHsv(fract(.55+t*.38-T*.12),.7,1.);
      if(m<2.5){float r=pow(.5+.5*cos((t*3.-T*1.1)*6.2832),6.);return ccsHsv(.6+.12*t,.6,.16+r);}
      if(m<3.5){float w=.5+.5*sin(u*12.566-T*2.4+t*2.);return ccsHsv(.72+.15*w,.6,.18+.82*w*w);}
      if(m<4.5){float h=ccsN1(t*7.-T*4.+s*3.)*.7+ccsN1(t*15.-T*7.+s*9.)*.3;return ccsFire(h*(1.15-t*.55));}
      if(m<5.5)return ccsHsv(fract(u+T*.15),.85,1.);
      if(m<6.5){float d=fract(T*.6+u*.5)-t;return ccsHsv(.83-.25*t,.5,.1+1.1*(d>0.?exp(-d*9.):exp(d*60.)));}
      if(m<7.5){float sp=ccsH1(floor(t*24.)+s*31.+floor(T*6.)*.13);return vec3(.55,.62,1.)*(.16+step(.86,sp)*1.4);}
      if(m<8.5){float p=fract(T*.18);return ccsHsv(fract(floor(T*.18)*.37+.6),.6,.1+step(u,p)*.95);}
      if(m<9.5){float d=t-(1.-fract(T*.5+ccsH1(s)*.8));return vec3(.75,.85,1.)*(.06+1.2*(d>0.?exp(-d*7.):exp(d*60.)));}
      if(m<10.5){float o=mod(s,2.);return mix(vec3(1.,.3,.85),vec3(.4,.6,1.),o)*(.14+step(.5,fract(T*2.+o*.5)));}
      float a=.5+.5*sin(t*4.+T*.7+s*.9);
      return mix(vec3(.1,1.,.6),vec3(.6,.25,1.),a)*(.35+.65*(.5+.5*sin(t*9.-T*1.3+s*2.)));
    }`;
  // ราง: p = ระยะตามราง, x = ซ้าย/ขวา
  const CCS_RAIL_GLSL=`
    vec3 ccsRailFx(float m,float p,float x,float T){
      if(m<.5){vec3 c=.56+.44*cos(p-T*1.32+vec3(0.,2.094,4.189));return c*(.68+.32*cos(p*1.9-T*2.6));}
      if(m<1.5)return ccsHsv(fract(T*.03),.7,.2+.8*pow(.5+.5*sin(T*1.5),2.));
      if(m<2.5)return ccsHsv(fract(p*.05-T*.05),.75,1.);
      if(m<3.5)return ccsHsv(.55,.6,.14+pow(.5+.5*cos(abs(p-1.)*1.6-T*3.),5.));
      if(m<4.5){float w=.5+.5*sin(p*.9-T*2.);return ccsHsv(.75+.12*w,.7,.14+w*.9);}
      if(m<5.5)return ccsFire(ccsN1(p*2.5-T*3.)*.7+ccsN1(p*6.+T*5.)*.3);
      if(m<6.5)return vec3(.35,.65,1.)*(.35+.6*ccsN1(p*4.+T*2.))+vec3(1.)*step(.94,ccsH1(floor(p*8.)+floor(T*5.)));
      if(m<7.5){float d=mod(T*4.,24.)-8.-p;return ccsHsv(.12,.45,.06+1.3*(d>0.?exp(-d*.5):exp(d*6.)));}
      if(m<8.5){float a=mod(T*4.,24.)-8.-p,b=p-(16.-mod(T*4.,24.));
        return ccsHsv(.9,.75,1.3*(a>0.?exp(-a*.6):exp(a*6.)))+ccsHsv(.5,.75,1.3*(b>0.?exp(-b*.6):exp(b*6.)))+.05;}
      if(m<9.5){float side=step(0.,sin(p*.6)),f=step(.5,fract(T*3.));return mix(vec3(1.,.08,.05),vec3(.1,.25,1.),abs(side-f))*(.4+.8*step(.3,fract(T*6.)));}
      if(m<10.5)return vec3(1.,.95,.85)*(.08+step(.9,ccsH1(floor(p*6.)+floor(x*2.)*17.+floor(T*8.)))*1.5);
      if(m<11.5)return mix(vec3(1.,.25,.6),vec3(1.),step(.5,fract(p*.8-T*.6)));
      if(m<12.5)return vec3(1.,.2,.7)*(.25+.75*pow(.5+.5*sin(T*3.),3.));
      if(m<13.5)return mix(vec3(0.,.9,.8),vec3(.05,.2,.9),.5+.5*sin(p*1.3-T*1.5+sin(p*.4+T)));
      if(m<14.5)return mix(vec3(1.,.45,.1),vec3(.55,.15,.8),.5+.5*sin(p*.35+T*.4));
      if(m<15.5)return mix(vec3(1.,.08,.06),vec3(.08,.9,.2),mod(floor(p*1.5-T*2.),2.));
      if(m<16.5){float k=fract(T*1.1);return vec3(1.,.1,.25)*(.12+1.3*(exp(-k*18.)+.6*exp(-abs(k-.22)*25.)));}
      if(m<17.5){float f=step(.93,ccsH1(floor(T*7.)))*(1.-fract(T*7.));return vec3(.08,.1,.35)+vec3(.9,.9,1.)*f*1.6;}
      if(m<18.5){float g=floor(p*1.2);return ccsHsv(fract(g*.11),.9,mod(g+floor(T*4.),3.)<1.?1.:.18);}
      return mix(vec3(.45,.1,.8),vec3(.1,.3,1.),ccsN1(p*.8+T*.3))*.7+vec3(1.)*step(.95,ccsH1(floor(p*8.)+floor(T*3.)));
    }`;
  // เปลี่ยนเอฟเฟกต์ทุก ๆ hold วินาที และค่อย ๆ ผสมเข้าเอฟเฟกต์ถัดไปในวินาทีสุดท้าย
  function ccsLightCycle(u,time,count,hold){
    const cyc=(time/hold)%count, a=Math.floor(cyc);
    u.modeA.value=a;u.modeB.value=(a+1)%count;
    u.blend.value=Math.max(0,Math.min(1,((cyc-a)*hold-(hold-1))));
  }
  function ccsSpokeGeo(spokes,radius){
    const pos=[],fx=[],index=[],seg=6;let base=0;
    spokes.forEach(({a,r0,r1,z},s)=>{
      const c=Math.cos(a),sn=Math.sin(a);
      for(const [r,t] of [[r0,0],[r1,1]])for(let k=0;k<seg;k++){
        const q=k/seg*Math.PI*2,o=Math.cos(q)*radius;
        pos.push(c*r-sn*o,sn*r+c*o,z+Math.sin(q)*radius);fx.push(t,s,0);
      }
      for(let k=0;k<seg;k++){
        const k2=(k+1)%seg,a0=base+k,a1=base+k2,b0=base+seg+k,b1=base+seg+k2;
        index.push(a0,b0,a1,a1,b0,b1);
      }
      base+=seg*2;
    });
    const g=new qe();g.setAttribute("position",new Fe(pos,3));g.setAttribute("fx",new Fe(fx,3));g.setIndex(index);
    return g;
  }
  // ไฟนีออนเส้นตามก้าน 10 ก้าน ทั้งหน้าและหลังวงล้อ: ใช้ shader เดียว 2 ชิ้น (แกนไฟ + แสงฟุ้ง) จึงเบาพอสำหรับมือถือ
  function ccsSpokeLights(hub,cabs){
    const spokes=[];
    for(const z of [-1.56,1.56])cabs.forEach(c=>spokes.push({a:c.a+.03,r0:2.2,r1:9.62,z}));
    const u={time:{value:0},fade:{value:0},modeA:{value:0},modeB:{value:1},blend:{value:0},count:{value:cabs.length}};
    const make=(radius,glow)=>{
      const material=new Qt({
        transparent:true,depthWrite:false,blending:$i,toneMapped:false,
        uniforms:{...u,glow:{value:glow}},
        vertexShader:`attribute vec3 fx; varying vec3 vfx;
          void main(){vfx=fx;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}`,
        fragmentShader:`uniform float time,fade,modeA,modeB,blend,count,glow; varying vec3 vfx;
          ${CCS_LIGHT_GLSL}${CCS_SPOKE_GLSL}
          void main(){
            float s=mod(vfx.y,count);
            vec3 c=ccsSpokeFx(modeA,vfx.x,s,count,time);
            if(blend>0.)c=mix(c,ccsSpokeFx(modeB,vfx.x,s,count,time),blend);
            gl_FragColor=vec4(c*1.35,fade*glow);
            #include <colorspace_fragment>
          }`
      });
      const mesh=new R(ccsSpokeGeo(spokes,radius),material);
      mesh.visible=false;   // v322: ให้ตัดทิ้งเองเมื่ออยู่นอกจอ
      mesh.renderOrder=4;hub.add(mesh);return mesh;
    };
    return {u,core:make(.045,1),halo:make(.16,.32)};
  }
  function ccsSpokeTick(sp,dt,time,night,fade){
    if(!sp)return;
    sp.core.visible=night;sp.halo.visible=night&&si!=="low";
    if(!night)return;
    sp.u.time.value=time;sp.u.fade.value=fade;
    ccsLightCycle(sp.u,time,CCS_SPOKE_FX.length,8);
  }
  // ราง THE FALL: เอฟเฟกต์ 20 แบบ วนแบบละ 6 วินาที
  function ccsRailLightShader(material,clock,power){
    const u={modeA:{value:0},modeB:{value:1},blend:{value:0}};
    material.onBeforeCompile=shader=>{
      Object.assign(shader.uniforms,{railClock:clock,railPower:power,railA:u.modeA,railB:u.modeB,railBlend:u.blend});
      shader.vertexShader="varying vec3 railPos;\n"+shader.vertexShader.replace(
        "#include <begin_vertex>","#include <begin_vertex>\nrailPos=position;");
      shader.fragmentShader="uniform float railClock, railPower, railA, railB, railBlend; varying vec3 railPos;\n"+CCS_LIGHT_GLSL+CCS_RAIL_GLSL+"\n"+shader.fragmentShader.replace(
        "#include <emissivemap_fragment>",`#include <emissivemap_fragment>
        if(railPower>0.){   // v322: กลางวันไม่ต้องคำนวณไฟราง (ประหยัด GPU)
          float railP=railPos.z*.23+railPos.y*.14;
          vec3 railC=ccsRailFx(railA,railP,railPos.x,railClock);
          if(railBlend>0.)railC=mix(railC,ccsRailFx(railB,railP,railPos.x,railClock),railBlend);
          totalEmissiveRadiance+=railC*railPower;
        }`);
    };
    material.customProgramCacheKey=()=>"the-fall-rail-fx20";
    return u;
  }
