  function ccsWheelStrut(group,p,q,thickness,depth,mat){
    const a=new H(...p),b=new H(...q),axis=b.clone().sub(a);
    const m=new R(new ee(thickness,axis.length(),depth),mat);
    m.position.copy(a).lerp(b,.5);
    m.quaternion.setFromUnitVectors(new H(0,1,0),axis.normalize());group.add(m);return m;
  }
  function ccsWheelSupport(group,height){
    const paint=Ae(0x2a4f61,.41,{metalness:.37}), silver=Ae(0x9faeae,.34,{metalness:.62});
    const accent=Ae(0xbc805e,.46,{metalness:.30}), foundation=Ae(0xaaa390,.84);
    for(const side of [-1,1]){
      const z=side*2.65;
      for(const leg of [-1,1]){
        const x=leg*6.25;
        ccsRoundedMesh(group,1.83,.31,1.53,.14,foundation,x,.157,z);
        ccsRoundedMesh(group,1.19,.18,1.11,.065,silver,x,.40,z);
        ccsWheelStrut(group,[x,.47,z],[leg*.50,height,z],.51,.58,paint);
        ccsWheelStrut(group,[x+leg*.155,.62,z+side*.31],[leg*.58,height-.26,z+side*.31],.085,.066,accent);
        for(const xx of [-.43,.43])for(const zz of [-.34,.34]){
          const bolt=new R(new re(.084,.084,.105,6),silver);
          bolt.position.set(x+xx,.53,z+zz);group.add(bolt);
        }
      }
      ccsWheelStrut(group,[-4.95,2.74,z],[4.95,2.74,z],.26,.30,paint);
      ccsWheelStrut(group,[-4.92,2.76,z],[3.42,6.38,z],.15,.18,silver);
      ccsWheelStrut(group,[4.92,2.76,z],[-3.42,6.38,z],.15,.18,silver);
      const motor=new R(new re(.79,.79,.30,30),paint);
      motor.rotation.x=Math.PI/2;motor.position.set(0,height,z);group.add(motor);
      const cap=new R(new re(.54,.54,.19,25),accent);
      cap.rotation.x=Math.PI/2;cap.position.set(0,height,z+side*.20);group.add(cap);
    }
    const axle=new R(new re(.30,.30,5.54,24),silver);
    axle.rotation.x=Math.PI/2;axle.position.y=height;group.add(axle);
    Lo(group);
    oo(group);
  }
  function ccsWheelTruss(rotor,cabs){
    const rims=Ae(0x3f6472,.47,{metalness:.43}), tie=Ae(0x99a7aa,.39,{metalness:.55});
    const accent=Ae(0xb08566,.42,{metalness:.42}), navy=Ae(0x263d52,.55);
    const radial=(a,r,z)=>[Math.cos(a)*r,Math.sin(a)*r,z];
    for(const z of [-1.39,1.39]){
      for(const [radius,tube,mat] of [[9.89,.135,rims],[9.54,.056,tie],[5.46,.083,rims],[2.06,.084,accent]]){
        const ring=new R(new vt(radius,tube,8,100),mat);
        ring.position.z=z;rotor.add(ring);
      }
      for(const {a} of cabs){
        for(const side of [-1,1])
          ccsWheelStrut(rotor,radial(a+side*.035,1.9,z),radial(a+side*.034,9.73,z),.122,.17,rims);
        for(let r=2.3;r<9.4;r+=.95)
          ccsWheelStrut(rotor,radial(a-.032,r,z),radial(a+.033,Math.min(9.61,r+.74),z),.056,.075,tie);
      }
      const hub=new R(new re(1.58,1.58,.24,42),navy);hub.rotation.x=Math.PI/2;hub.position.z=z;rotor.add(hub);
      const badge=new R(new re(.76,.76,.08,36),accent);badge.rotation.x=Math.PI/2;badge.position.z=z+Math.sign(z)*.164;rotor.add(badge);
      for(let i=0;i<10;i++){
        const a=i*Math.PI*2/10,m=new R(new re(.079,.079,.068,8),tie);
        m.rotation.x=Math.PI/2;m.position.set(...radial(a,1.18,z+Math.sign(z)*.154));rotor.add(m);
      }
    }
    for(let i=0;i<cabs.length;i++){
      const a=cabs[i].a,b=cabs[(i+1)%cabs.length].a,next=a+Math.atan2(Math.sin(b-a),Math.cos(b-a));
      for(const r of [5.46,9.71]){
        ccsWheelStrut(rotor,radial(a,r,-1.39),radial(a,r,1.39),.13,.14,rims);
        ccsWheelStrut(rotor,radial(a,r,-1.39),radial((a+next)/2,r,1.39),.082,.09,tie);
        ccsWheelStrut(rotor,radial((a+next)/2,r,-1.39),radial(next,r,1.39),.082,.09,tie);
      }
    }
    Lo(rotor);
    oo(rotor);
  }
  function ccsWheelCabin(group,index){
    const navy=Ae(0x253f52,.47,{metalness:.40}), chrome=Ae(0xb8c1c0,.38,{metalness:.58});
    const palette=[0xc57b67,0x619397,0xc5a277,0x778eb1,0xc28f9a];
    const paint=Ae(palette[index%palette.length],.36,{metalness:.31}), seat=Ae(0x734f3e,.77);
    const glass=new X({color:0x9fc9da,roughness:.14,transparent:true,opacity:.22,depthWrite:false,side:Ke,metalness:.27});
    const floor=-2.83, step=(w,h,d,r,m,x,y,z)=>ccsRoundedMesh(group,w,h,d,r,m,x,y,z);
    const ring=(r,w,y,mat)=>{
      const m=new R(new vt(r,w,8,36),mat);m.rotation.x=Math.PI/2;m.scale.y=.81;m.position.y=y;group.add(m);return m;
    };
    const shell=new R(new ks([[.0,floor],[.83,floor],[.99,floor+.13],[1.08,floor+.37],[1.13,floor+.76],[1.11,floor+.88]].map(p=>new me(...p)),40),paint);
    shell.scale.z=.81;group.add(shell);
    ring(1.105,.052,floor+.89,chrome);ring(1.069,.041,-.48,chrome);
    step(1.24,.085,1.29,.039,navy,0,floor+.115,0);
    for(const dz of [-.51,.51]){
      step(1.20,.135,.32,.060,seat,0,floor+.54,dz);
      step(1.20,.33,.10,.045,seat,0,floor+.70,dz*1.18);
    }
    for(let i=0;i<8;i++){
      const a=(i+.5)*Math.PI/4,b=a+Math.PI/4,x=Math.cos(a)*1.075,z=Math.sin(a)*.87;
      ccsWheelStrut(group,[x,floor+.78,z],[x,-.48,z],.057,.061,navy);
      const xx=Math.cos(b)*1.075,zz=Math.sin(b)*.87;
      const pane=new R(new Te(Math.hypot(xx-x,zz-z)-.052,1.36),glass);
      pane.position.set((x+xx)/2,-1.20,(z+zz)/2);
      pane.rotation.y=-Math.atan2(zz-z,xx-x);pane.renderOrder=3;group.add(pane);
    }
    const top=new R(new ks([[0,-.455],[1.08,-.455],[1.077,-.36],[.99,-.275],[.67,-.206],[.25,-.162],[0,-.16]].map(p=>new me(...p)),36),paint);
    top.scale.z=.81;group.add(top);
    ccsWheelStrut(group,[0,-.21,-.39],[0,.24,-.95],.17,.17,navy);
    ccsWheelStrut(group,[0,-.21,.39],[0,.24,.95],.17,.17,navy);
    const spindle=new R(new re(.12,.12,2.84,16),chrome);
    spindle.rotation.x=Math.PI/2;spindle.position.y=.19;group.add(spindle);
    Lo(group);
    group.traverse(o=>{if(o.material===glass)o.castShadow=false;});
    oo(group);
  }
  const ccsWheelPatterns=[
    (a,r,k,t,o)=>(o[0]=a+t*.045,o[1]=.78+.20*Math.cos(a*18-t*2),o),                         // Rainbow spiral
    (a,r,k,t,o)=>(o[0]=.54+.15*Math.sin(a*6-r*5+t),o[1]=.62+.35*Math.sin(a*12+t*1.7),o),    // Aurora
    (a,r,k,t,o)=>(o[0]=.05+.13*r,o[1]=.29+.70*Math.pow(Math.max(0,Math.cos(a*18-t*2.3)),7),o), // Golden comet
    (a,r,k,t,o)=>(o[0]=.52+.12*r,o[1]=.28+.70*Math.pow(.5+.5*Math.cos(r*18-t*2.8),4),o),     // Blue ripples
    (a,r,k,t,o)=>(o[0]=.9+.16*Math.sin(t*.72+r*2),o[1]=.55+.42*Math.sin(t*2.4-r*7),o),       // Heartbeat
    (a,r,k,t,o)=>(o[0]=.08+.19*(Math.floor(a*12+t*.7)%2),o[1]=.51+.46*Math.cos(a*30+t*2+r*6),o), // Carnival
    (a,r,k,t,o)=>(o[0]=.67+.11*Math.sin(a*21+r*3+t*.3),o[1]=.33+.65*Math.pow(.5+.5*Math.sin(a*131+r*27+t*1.5),9),o), // Stars
    (a,r,k,t,o)=>(o[0]=.29+.26*r,o[1]=.27+.71*Math.pow(.5+.5*Math.cos(a*6.283-t*1.7),9),o),   // Radar
    (a,r,k,t,o)=>(o[0]=.85+.23*Math.cos(a*25-r*8+t),o[1]=.36+.62*Math.pow(.5+.5*Math.cos(a*31+r*12-t*2),4),o), // Flower
    (a,r,k,t,o)=>(o[0]=.12+.48*(k%2)+.13*Math.sin(t*.65+a*9),o[1]=.55+.43*Math.cos(a*13+t*2.7-r*9),o) // Fire and ice
  ];
  const ccsWheelOut=[0,0];   // v322: ใช้อาร์เรย์เดิมซ้ำ ไม่สร้างใหม่ทุกจุดทุกเฟรม (ลดขยะ → ลดอาการกระตุก)
  function ccsWheelColor(color,index,angle,radius,ring,time){
    const o=ccsWheelPatterns[index](angle/(Math.PI*2),radius,ring,time,ccsWheelOut);
    return color.setHSL(((o[0]%1)+1)%1,.94,.54).multiplyScalar(Math.max(.09,o[1]));
  }
  function ccsWheelLightBands(group){
    const time={value:0}, fade={value:0}, palette={value:0}, bands=[];
    for(const side of [-1,1])for(const [i,radius] of [9.89,5.46,2.06].entries()){
      const material=new Qt({
        transparent:true,depthWrite:false,blending:$i,toneMapped:false,
        uniforms:{time,fade,palette,channel:{value:i}},
        vertexShader:`
          varying vec2 ring;
          void main(){ring=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}
        `,
        fragmentShader:`
          uniform float time; uniform float fade; uniform float channel; uniform float palette;
          varying vec2 ring;
          void main(){
            float a=atan(ring.y,ring.x);
            float section=abs(fract(a*2.86479+.5)-.5);
            float mask=1.-smoothstep(.435,.49,section);
            float hue=a*.61-time*.56+channel*1.55+palette*1.25;
            vec3 rgb=.55+.45*cos(hue+vec3(0.,2.094,4.188));
            float chase=.54+.46*cos(a*4.-time*2.7+channel);
            gl_FragColor=vec4(rgb*(.83+chase*.26)*1.30,mask*fade*(.55+chase*.45));
            #include <colorspace_fragment>
          }`
      });
      const band=new R(new vt(radius,i===0?.062:.047,6,144),material);
      band.position.z=side*1.61;band.frustumCulled=false;band.visible=false;group.add(band);bands.push(band);
    }
    return {time,fade,palette,bands};
  }
