  // ===== v351: วัสดุอาคารแบบผ่านแดดลมทะเล — ไม้มีลายเสี้ยน ปูนทาสีลอก กระดานซ้อน กระเบื้องหินชนวน เชือกฟั่น โลหะขึ้นสนิม =====
  //   ใช้กับกล่อง/กระบอกทั่วไปได้เลย: หาแกนยาวของชิ้นเอง ลบเหลี่ยมมุมให้มนด้วยแสง แต่ละชิ้นสีไม่เท่ากัน
  const WX_GL = `
    varying vec3 wL,wHf,wWP;varying vec3 wN0;varying mat3 wM;varying float wR;
    float iH(vec3 p){p=fract(p*.1031);p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}
    float iV(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
      return mix(mix(mix(iH(i),iH(i+vec3(1,0,0)),f.x),mix(iH(i+vec3(0,1,0)),iH(i+vec3(1,1,0)),f.x),f.y),mix(mix(iH(i+vec3(0,0,1)),iH(i+vec3(1,0,1)),f.x),mix(iH(i+vec3(0,1,1)),iH(i+vec3(1,1,1)),f.x),f.y),f.z);}
    float iF(vec3 p){return iV(p)*.5+iV(p*2.1+3.)*.27+iV(p*4.3+7.)*.15+iV(p*8.7+1.)*.08;}
    float wxH,wxRg=.85,wxMt=0.;
    #if WX==0
    float grain(vec3 q,float r){   // เสี้ยนไม้ตามแกนยาว + ตาไม้
      vec2 k=vec2(q.y,q.z);float bend=iV(vec3(q.x*1.6,k*3.)+r)*.05;
      vec2 kn=vec2(fract(q.x*.8+r)-.5,(q.z+q.y)*1.6-(iH(vec3(floor(q.x*.8+r),r,1.))-.5)*.3);float kd=length(kn*vec2(1.25,3.2));
      float ring=sin((length(k+vec2(r*.7,.13+r*.2))+bend+.018/(kd+.12))*150.);
      float fib=iV(vec3(q.x*5.,k*130.)+r*9.),crk=smoothstep(.72,.9,iV(vec3(q.x*1.5,k*46.)+r*5.));
      return .34+.14*ring+.46*fib-.55*crk-.35*smoothstep(.13,.05,kd);}
    #endif
  `;
  function wxMat(kind, color, o = {}) {
    const { paint: pt0, box: bx0, local: lc0, ...rest } = o, m = new X({ color, roughness: .85, ...rest }), K0 = { wood: 0, plaster: 1, clap: 2, slate: 3, rope: 4, metal: 5, brick: 6, stone: 7 }[kind];
    const paint = pt0 ? 1 : 0;
    m.onBeforeCompile = (sh) => {
      sh.vertexShader = `#define WX ${K0}\nvarying vec3 wL,wHf,wWP;varying vec3 wN0;varying mat3 wM;varying float wR;\n` + sh.vertexShader.replace("#include <begin_vertex>", `#include <begin_vertex>
        {mat4 W=modelMatrix;
        #ifdef USE_INSTANCING
        W=modelMatrix*instanceMatrix;
        #endif
        vec3 s=vec3(length(W[0].xyz),length(W[1].xyz),length(W[2].xyz));
        vec3 hs=abs(position)*s;                                       // ครึ่งขนาดจริงของชิ้น (มุมกล่องอยู่ขอบสุดพอดี)
        wL=position*s;wN0=normal;wM=mat3(W[0].xyz/s.x,W[1].xyz/s.y,W[2].xyz/s.z);wHf=hs;wWP=(W*vec4(position,1.)).xyz;
        wR=fract(sin(dot(W[3].xyz,vec3(12.98,78.23,37.72)))*4375.85);}`);
      if (lc0) sh.vertexShader = sh.vertexShader.replace("wWP=(W*vec4(position,1.)).xyz;", "wWP=position+vec3(0.,2.5,0.);").replace("wR=fract(sin(dot(W[3].xyz,vec3(12.98,78.23,37.72)))*4375.85);", "\n#ifdef USE_INSTANCING\nwR=fract(sin(dot(instanceMatrix[3].xyz,vec3(12.98,78.23,37.72)))*4375.85);\n#else\nwR=.5;\n#endif\n");   // ของที่เคลื่อนที่: ลายติดตัวชิ้นงาน
      sh.fragmentShader = `#define WX ${K0}\n#define WXPAINT ${paint}\n` + sh.fragmentShader.replace("#include <common>", "#include <common>\n" + WX_GL)
        .replace("#include <color_fragment>", `#include <color_fragment>
          float dst=length(vViewPosition),nr=1.-smoothstep(5.,26.,dst);vec3 base=diffuseColor.rgb;wxH=0.;
          #if WX==0
          { vec3 h=wHf,q=wL;if(h.y>h.x&&h.y>=h.z)q=q.yxz;else if(h.z>h.x&&h.z>h.y)q=q.zyx;
            float g=grain(q+wR*3.,wR*17.);
            float gray=smoothstep(.30,.72,iF(vec3(wWP*1.7)+wR*4.)*.8+.35*max(0.,(wM*wN0).y));
            vec3 w=mix(base,vec3(dot(base,vec3(.33)))*vec3(1.55,1.48,1.36)+.02,gray*.62);
            w*=.74+.52*wR;w*=mix(1.,.45+1.05*g,nr*.85+.15);
            #if WXPAINT==1
            float chip=smoothstep(.69,.75,iF(vec3(wWP*vec3(7.,3.,7.)))+.16*(1.-g)+.10*(1.-smoothstep(1.7,2.3,wWP.y)));vec3 pt=base*(.86+.2*iF(wWP*3.));pt*=mix(1.,.84+.3*g,nr);
            w=mix(pt,vec3(.36,.29,.22)*(.5+1.*g),chip);
            #endif
            float damp=1.-smoothstep(-.1,.75,wWP.y+.25*iV(wWP*3.));w*=mix(vec3(1.),vec3(.42,.45,.36),damp);wxRg=mix(.88,.5,damp);
            wxH=g*.0035*nr;base=w;}
          #elif WX==1
          { // หอประภาคาร: อิฐฉาบสี เห็นแนวอิฐจาง ๆ สีลอก คราบสนิมไหลจากระเบียง
            float a=atan(wWP.x-41.,wWP.z-${(Rt + 94).toFixed(1)}),u=a*1.85/.40,v=wWP.y/.20;float row=floor(v);u+=.5*mod(row,2.);
            vec2 f=vec2(fract(u),fract(v)),bw=vec2(.035,.07)+fwidth(vec2(a*1.85/.40,v))*.5;float ed=smoothstep(0.,bw.x,f.x)*smoothstep(0.,bw.x,1.-f.x)*smoothstep(0.,bw.y,f.y)*smoothstep(0.,bw.y,1.-f.y);
            float far2=1.-smoothstep(10.,55.,dst);float id=iH(vec3(floor(u),row,2.));
            float n=iF(wWP*2.3),n2=iF(wWP*9.);
            vec3 p=base*(.84+.22*n+.05*(id-.5));p*=1.-.20*(1.-ed)*far2;
            float up=smoothstep(3.,12.,wWP.y);
            float st=iV(vec3(a*13.,wWP.y*.22,1.))*iV(vec3(a*37.,wWP.y*.5,4.));
            p*=1.-.42*smoothstep(.22,.62,st)*(.45+.55*up);                                      // คราบน้ำฝน
            float ru=smoothstep(.60,.85,iV(vec3(a*7.,3.,1.)))*smoothstep(6.5,12.8,wWP.y)*(.4+.6*iV(vec3(a*42.,wWP.y*.6,2.)));p=mix(p,p*vec3(.86,.55,.34),ru*.75);
            float chip=smoothstep(.645,.675,n*.62+n2*.40+.05*id-.07*smoothstep(3.6,9.,wWP.y));
            vec3 bare=mix(vec3(.46,.30,.22),vec3(.52,.48,.42),step(.45,id))*(.6+.7*n2)*(.55+.45*ed);p=mix(p,bare,chip);
            float gm=1.-smoothstep(2.2,4.1,wWP.y+.9*n);p*=mix(vec3(1.),vec3(.60,.63,.50),gm*.8);
            wxH=(ed*.010+n2*.006-chip*.010)*far2;base=p;wxRg=.88;}
          #elif WX==2
          { // ผนังไม้กระดานซ้อนเกล็ด ทาสีขาวเก่า
            float v=(wWP.y-1.7)/.145,row=floor(v),f=fract(v);vec3 t=vec3(wWP.x+wWP.z,wWP.y,row*3.7);
            float g=iV(vec3(t.x*4.,wWP.y*150.,row)),n=iF(wWP*2.6);
            vec3 p=base*(.86+.18*n+.07*(iH(vec3(row,floor(t.x/1.7+row*.37),5.))-.5));
            float sh=smoothstep(.0,.10,f)*(1.-.45*smoothstep(.86,1.,f));p*=mix(1.,.40+.60*sh,1.-smoothstep(14.,50.,dst));p*=mix(1.,.90+.18*g,nr);
            float seam=1.-smoothstep(.0,.006+fwidth(t.x),abs(fract(t.x/1.7+row*.37)-.5)*1.7);p*=1.-.5*seam*nr;
            float chip=smoothstep(.57,.63,n*.72+.30*g-.05+.16*(1.-smoothstep(1.7,2.5,wWP.y)));p=mix(p,vec3(.40,.35,.29)*(.55+.8*g),chip*.9);
            p*=mix(vec3(1.),vec3(.66,.66,.55),(1.-smoothstep(1.7,2.6,wWP.y+.5*n))*.7);
            wxH=(-f*.016+g*.0015)*(1.-smoothstep(8.,30.,dst));base=p;}
          #elif WX==3
          { // กระเบื้องหินชนวน: แผ่นสลับแนว สีต่างกัน มีไลเคน
            float u=wL.x/.23+wR*7.,id=floor(u),f=fract(u);float e=smoothstep(0.,.05+fwidth(u),f)*smoothstep(0.,.05+fwidth(u),1.-f);float r=iH(vec3(id,wR*91.,3.));
            float n=iF(vec3(wL*7.)+r*9.),n2=iV(vec3(wL.x*60.,wL.z*18.,r*9.));
            vec3 p=mix(vec3(.17,.20,.24),vec3(.30,.30,.31),r)*(.62+.72*n);p=mix(p,vec3(.30,.24,.20),step(.86,r)*.6);p*=mix(1.,.84+.3*n2,nr);p*=mix(.28,1.,e);
            float li=smoothstep(.60,.70,iF(wWP*4.2+5.));p=mix(p,vec3(.50,.52,.38),li*.55);
            wxH=(e*.012+n*.012+(r-.5)*.02*f)*(1.-smoothstep(8.,30.,dst));base=p;wxRg=.72;}
          #elif WX==4
          { vec3 h=wHf;float t=wL.y,c=atan(wL.x,wL.z);if(h.z>h.x&&h.z>h.y){t=wL.z;c=atan(wL.x,wL.y);}
            float tw=sin((c+t*90.)*2.);float fb=iV(vec3(wL*160.));base*=(.62+.26*tw+.30*fb)*(.75+.4*iV(wWP*3.));wxH=tw*.004*nr;wxRg=1.;}
          #elif WX==5
          { float n=iF(wWP*5.),n2=iF(wWP*19.);float ru=smoothstep(.52,.68,n*.7+n2*.32);base=mix(base*(.8+.4*n2),vec3(.30,.13,.055)*(.6+.9*n2),ru*.8);wxRg=mix(.42,.95,ru);wxMt=mix(.55,.05,ru);wxH=(n2*ru)*.003*nr;}
          #elif WX==6
          { vec3 N=abs(wN0);float u=(N.x>.5?wL.z:wL.x)/.19,v=(N.y>.5?wL.z:wL.y)/.072;float row=floor(v);u+=.5*mod(row,2.);vec2 f=vec2(fract(u),fract(v)),w=vec2(.05,.13);
            float e=smoothstep(0.,w.x,f.x)*smoothstep(0.,w.x,1.-f.x)*smoothstep(0.,w.y,f.y)*smoothstep(0.,w.y,1.-f.y);float r=iH(vec3(floor(u),row,1.)),n=iF(wWP*13.);
            base=mix(vec3(.50,.47,.42)*(.6+.6*n),mix(vec3(.42,.17,.10),vec3(.55,.29,.18),r)*(.55+.85*n),e);base*=mix(.55,1.,smoothstep(6.6,5.4,wWP.y+.6*n));wxH=(e*.012+n*.004)*nr;wxRg=.95;}
          #else
          { // หินก่อฐาน: บล็อกหินแกรนิต
            float a=atan(wWP.x-41.,wWP.z-${(Rt + 94).toFixed(1)}),u=a*2.4/.62,v=(wWP.y-1.5)/.29;float row=floor(v);u+=.37*row;vec2 f=vec2(fract(u),fract(v));
            float e=1.;
            #if WXPAINT==1
            e=smoothstep(0.,.03,f.x)*smoothstep(0.,.03,1.-f.x)*smoothstep(0.,.06,f.y)*smoothstep(0.,.06,1.-f.y);
            #endif
            float r=iH(vec3(floor(u),row,4.)),n=iF(wWP*3.1),n2=iF(wWP*17.),sp=iV(wWP*85.);
            base*=(.50+.42*n+.40*n2)*(.86+.28*r);base*=mix(1.,.72+.55*sp,nr);base*=mix(.42,1.,e);
            float li=smoothstep(.58,.68,iF(wWP*2.7+11.));base=mix(base,vec3(.42,.42,.28),li*.4);float gm=1.-smoothstep(1.5,2.4,wWP.y+.8*n);base*=mix(vec3(1.),vec3(.56,.60,.46),gm*.75);
            wxH=(e*.016+n2*.012)*(1.-smoothstep(8.,34.,dst));wxRg=.95;}
          #endif
          diffuseColor.rgb=base;`)
        .replace("#include <roughnessmap_fragment>", "float roughnessFactor=wxRg;")
        .replace("#include <metalnessmap_fragment>", "float metalnessFactor=wxMt;")
        .replace("#include <normal_fragment_maps>", `
          {
          #ifdef WXBOX
          vec3 an=abs(wN0),h=max(wHf,vec3(.001));float bv=min(.022,.3*min(h.x,min(h.y,h.z)));
          vec3 e=smoothstep(h-bv,h,abs(wL))*sign(wL)*(1.-step(.5,an));vec3 ln=normalize(wN0+e*.85);normal=normalize((viewMatrix*vec4(wM*ln,0.)).xyz);
          diffuseColor.rgb*=1.+.22*max(e.x*e.x,max(e.y*e.y,e.z*e.z));
          #endif
          vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition);vec3 r1=cross(sy,normal),r2=cross(normal,sx);float dt=dot(sx,r1)*(gl_FrontFacing?1.:-1.);
          vec3 gr=sign(dt)*(dFdx(wxH)*r1+dFdy(wxH)*r2);normal=normalize(abs(dt)*normal-gr);}`);
      if (o.box !== !1 && K0 !== 1 && K0 !== 4) sh.fragmentShader = "#define WXBOX\n" + sh.fragmentShader;
    };
    m.customProgramCacheKey = () => "wx351" + kind + paint + (o.box !== !1 ? "b" : "") + (lc0 ? "L" : "");
    return m;
  }
