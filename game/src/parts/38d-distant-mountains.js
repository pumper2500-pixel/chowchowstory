  // Background terrain outside the playable boundary. Each profile describes a
  // different skyline, with uneven summits, shoulders and the saddles between them.
  const ccsMountainProfiles = [
    [22,32,53,40,49,31,18,29,45,36,27,42,59,47,36,22,30,54,45,35,51,37,24,32,20],
    [34,49,76,62,46,60,38,48,68,54,43,57,81,66,54,35,45,62,73,57,67,48,38,52,34],
  ];
  function ccsMountainNoise(x,z){
    const ix=Math.floor(x), iz=Math.floor(z);
    const u=x-ix,v=z-iz;
    const a=u*u*(3-2*u),b=v*v*(3-2*v);
    const p=Sp(ix*37+iz*83), q=Sp((ix+1)*37+iz*83);
    const r=Sp(ix*37+(iz+1)*83), s=Sp((ix+1)*37+(iz+1)*83);
    return (p+(q-p)*a)*(1-b)+(r+(s-r)*a)*b;
  }
  function ccsDistantMountains(scene){
    const material=new bt({vertexColors:true});
    material.onBeforeCompile=shader=>{
      shader.uniforms.mountainHaze=ccsHaze;
      shader.uniforms.mountainSky=ccsHazeCol;
      shader.vertexShader="varying vec3 mountainPosition;\n"+shader.vertexShader.replace(
        "#include <begin_vertex>","#include <begin_vertex>\n mountainPosition=position;"
      );
      shader.fragmentShader=`varying vec3 mountainPosition;
        uniform float mountainHaze;
        uniform vec3 mountainSky;
        float cliffNoise(vec2 point){
          vec2 i=floor(point), f=fract(point);
          f=f*f*(3.-2.*f);
          vec4 h=fract(sin(dot(i,vec2(27.17,53.21))+vec4(0.,27.17,53.21,80.38))*17231.47);
          return mix(mix(h.x,h.y,f.x),mix(h.z,h.w,f.x),f.y);
        }
        `+shader.fragmentShader.replace(
        "#include <color_fragment>",`#include <color_fragment>
        vec2 rockUv=vec2(mountainPosition.x*.42+mountainPosition.z*.63,
          mountainPosition.y*.91+mountainPosition.x*.16-mountainPosition.z*.23);
        float fissures=cliffNoise(rockUv*.36);
        float grain=cliffNoise(rockUv+vec2(fissures*2.1,0.));
        diffuseColor.rgb *= .86 + .17*fissures + .13*grain;
        `
      ).replace("#include <opaque_fragment>",`
        float moon=1.-smoothstep(.02,.13,dot(mountainSky,vec3(.2126,.7152,.0722)));
        outgoingLight += sqrt(diffuseColor.rgb)*vec3(.038,.067,.122)*moon;
        #include <opaque_fragment>
      `
      ).replace("#include <fog_fragment>",`
        #ifdef USE_FOG
          float mountainFog=smoothstep(fogNear*.65,fogFar+310.,vFogDepth);
          gl_FragColor.rgb=mix(gl_FragColor.rgb,fogColor,
            mountainFog*mix(.72,.97,clamp(mountainHaze,0.,1.)));
        #endif
      `);
    };
    const root=new J();
    root.name="Distant mountain ranges";
    root.userData.noCull=true;
    for(const [layer,profile] of ccsMountainProfiles.entries()){
      const columns=layer?192:240, rows=layer?18:26;
      const ridge=new Te(1,1,columns,rows);
      const positions=ridge.getAttribute("position");
      const colors=new Float32Array(positions.count*3);
      const forest=new ae(layer?0x3d5664:0x37624e);
      const pine=new ae(layer?0x63767b:0x658469);
      const stone=new ae(layer?0x889193:0x86887c);
      const shade=new ae(0x293b39), tint=new ae();
      for(let col=0;col<=columns;col++){
        const u=col/columns, angle=-.46+u*(Math.PI+.92);
        const xDirection=Math.cos(angle), zDirection=-Math.sin(angle);
        const corner=(Math.abs(xDirection)**6+Math.abs(zDirection)**6)**(1/6);
        const along=u*(profile.length-1), anchor=Math.min(profile.length-2,Math.floor(along));
        const crest=profile[anchor]+(profile[anchor+1]-profile[anchor])*(along-anchor);
        const spur=Math.sin(u*79+layer*5)*3+Math.sin(u*196+layer*9)*1.7;
        const crestAt=.54+.09*Math.sin(u*29+layer*5)+.035*Math.sin(u*71);
        for(let row=0;row<=rows;row++){
          const across=row/rows;
          const ripples=(Math.sin(u*67+layer)+.4*Math.sin(u*156+across*6))*5;
          const depth=(across-.5)*(layer?102:76)+ripples;
          const x=xDirection*(238+layer*64+depth)/corner;
          const z=zDirection*(240+layer*60+depth)/corner-6;
          const face=across<crestAt?across/crestAt:(1-across)/(1-crestAt);
          const ridgeFace=Math.max(0,face)**(across<crestAt?1.58:.83);
          const weathering=(ccsMountainNoise(x*.074,z*.074)-.5)*9+
            (ccsMountainNoise(x*.24,z*.24)-.5)*2.2;
          const height=(crest+spur)*(layer?1:.81)*ridgeFace+weathering*Math.sin(Math.PI*across)-.45;
          const i=row*(columns+1)+col;
          positions.setXYZ(i,x,height,z);
          const grain=ccsMountainNoise(x*.19+layer,z*.19);
          const exposed=Math.max(0,Math.min(1,(ridgeFace-.34)*.86+(grain-.47)*1.05));
          const glen=ccsMountainNoise(x*.025,z*.025);
          tint.copy(forest).lerp(pine,glen).lerp(stone,exposed*.76)
            .lerp(shade,Math.max(0,.45-grain)*.68)
            .multiplyScalar(.82+grain*.27);
          tint.toArray(colors,i*3);
        }
      }
      ridge.setAttribute("color",new Fe(colors,3));
      ridge.computeVertexNormals();
      ridge.computeBoundingSphere();
      const mesh=new R(ridge,material);
      mesh.name=layer?"Far mountain ridge":"Near mountain ridge";
      root.add(mesh);
    }
    scene.add(root);
  }
