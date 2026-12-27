  const ccsLeafPixels = new WeakMap();
  function ccsLeafMask(mesh){
    const geometry=mesh.geometry;
    if(geometry.hasAttribute("leafMask"))return;
    const position=geometry.attributes.position, uv=geometry.attributes.uv;
    const weights=new Float32Array(position.count);
    const materials=Array.isArray(mesh.material)?mesh.material:[mesh.material];
    const groups=geometry.groups.length?geometry.groups:[{start:0,count:geometry.index?.count??position.count,materialIndex:0}];
    for(const {start,count,materialIndex} of groups){
      const material=materials[materialIndex];
      const name=material?.name??"";
      if(/bark|trunk|wood|branch/i.test(name))continue;
      const leafy=/leav|foliage|frond|^LLP|^(Red|Purple|Blue|Green|Yellow|Orange)$/i.test(name);
      const texture=material?.map, source=texture?.image;
      let pixels=source&&ccsLeafPixels.get(source);
      if(source?.width&&!pixels&&!leafy){
        const canvas=document.createElement("canvas");
        canvas.width=canvas.height=128;
        const context=canvas.getContext("2d",{willReadFrequently:true});
        context.drawImage(source,0,0,128,128);
        pixels=context.getImageData(0,0,128,128).data;
        ccsLeafPixels.set(source,pixels);
      }
      for(let i=start;i<start+count;i++){
        const v=geometry.index?.getX(i)??i;
        if(leafy){weights[v]=1;continue;}
        if(!pixels||!uv){
          const tint=material?.color;
          if(tint&&tint.g>tint.r&&tint.g>tint.b)weights[v]=1;
          continue;
        }
        const x=Math.min(127,Math.max(0,Math.floor(uv.getX(v)*128)));
        const y=Math.min(127,Math.max(0,Math.floor((texture.flipY?1-uv.getY(v):uv.getY(v))*128)));
        const offset=(y*128+x)*4, red=pixels[offset], green=pixels[offset+1], blue=pixels[offset+2];
        if(pixels[offset+3]>10&&green>red*1.08&&green>blue*1.22)weights[v]=1;
      }
    }
    geometry.setAttribute("leafMask",new Fe(weights,1));
  }

  const ccsShellGeo=(()=>{
    const columns=65, rows=13, points=[], colors=[], indices=[];
    for(let surface=0;surface<2;surface++){
      const offset=points.length/3;
      for(let row=0;row<rows;row++){
        const t=row/(rows-1);
        for(let col=0;col<columns;col++){
          const a=(col/(columns-1)-.5)*Math.PI*1.12;
          const rib=.5+.5*Math.cos(a*34), edge=rib**3;
          const width=.19+.81*t;
          points.push(Math.sin(a)*width*(.96+.047*edge*t),
            .09+(surface===0?1:-1)*(.115*Math.sin(Math.PI*t)*(.58+.42*Math.cos(a))+.045*t*edge+.014),
            (Math.cos(a)*.96+.15)*t-.42);
          const tone=surface===0?.79+.17*rib+.09*Math.sin(t*20+a*.7):1.14+.05*rib;
          colors.push(tone,tone*.95,tone*.9);
          if(row===0||col===0)continue;
          const v=offset+row*columns+col;
          if(surface===0)indices.push(v,v-1,v-columns,v-1,v-columns-1,v-columns);
          else indices.push(v,v-columns,v-1,v-1,v-columns,v-columns-1);
        }
      }
    }
    const geo=new qe();
    geo.setAttribute("position",new Fe(points,3));
    geo.setAttribute("color",new Fe(colors,3));
    geo.setIndex(indices);geo.computeVertexNormals();
    return geo;
  })();
  const ccsShellMaterials = new Map();
  function ccsScallop(size,color){
    let material=ccsShellMaterials.get(color);
    if(!material){
      material=new X({color,vertexColors:true,side:Ke,roughness:.49});
      ccsShellMaterials.set(color,material);
    }
    const mesh=new R(ccsShellGeo,material);
    mesh.scale.setScalar(size);
    return mesh;
  }

  const ccsBeachShelters=[];
  function ccsRainRoof(pos){
    const under=(x,z,halfX,halfZ)=>Math.abs(pos.x-x)<halfX&&Math.abs(pos.z-z)<halfZ;
    if(under(ni.x,ni.z,.8,1.45)||under(fn.x,fn.z,.7,1.45)||under(-9,Mt+.6,2,.67))return true;
    if(ccsCoaster && under(ccsCoaster.gate.x,ccsCoaster.gate.z+2.2,2.1,1.7))return true;
    if(cafRoof(pos))return true;
    if(ccsBooth && under(ccsBooth.at.x,ccsBooth.at.z,1.5,1.5))return true;
    if(pos.z>Rt-11&&ccsBeachShelters.some(roof=>Math.hypot(pos.x-roof.x,pos.z-roof.z)<1.85))return true;
    return !!ccsRide;
  }

  function ccsCrossingOpen(speed){
    const signal=db();
    return signal.walk && vs.walk1-signal.t>2*(vn+.18)/speed+.65;
  }
  function ccsTownRoute(from,to){
    if(!qt.ready)return null;
    if(Math.abs(from.z)<vn+.12||Math.abs(to.z)<vn+.12||Math.sign(from.z)===Math.sign(to.z))return dl(from,to);
    const z=Math.sign(from.z)*(vn+.72);
    const approach=new H(b0,0,z), farSide=new H(b0,0,-z);
    const before=dl(from,approach), after=dl(farSide,to);
    if(!before||!after)return null;
    return [...before,approach,farSide,...after];
  }
  function ccsEligibleVisitor(npc){
    return !npc.rsIn&&!npc.boardwalk&&!npc.beachVisit&&!npc.shop&&!npc.foodTrip&&npc.seat===undefined&&npc.fadeOut===undefined;
  }
  function ccsFindTownVisitor(goal){
    const candidates=wi.filter(ccsEligibleVisitor).map(npc=>({npc,
      cost:npc.pos.distanceToSquared(goal)+(Math.sign(npc.pos.z)!==Math.sign(goal.z)?2200:0)+Math.random()*12,
    })).sort((a,b)=>a.cost-b.cost);
    for(const {npc} of candidates.slice(0,5)){
      const route=ccsTownRoute(npc.pos,goal);
      if(route?.length){
        npc.vel?.set(0,0,0);
        return {npc,route};
      }
    }
    return null;
  }
  function ccsClearGlass(){
    return new be({color:0xcde4e8,transparent:true,opacity:.048,depthWrite:false,side:Ke});
  }

  function ccsPuppy(coat,scale=.52){
    const rig=ui(coat,scale);
    const mesh=rig.poseMesh;
    mesh.geometry.computeBoundingBox();
    rig.puppy={pawFloor:Math.max(-.09,Math.min(.09,mesh.geometry.boundingBox.min.y*mesh.scale.y))};
    // Parked puppies can be motionless during the static mesh scan.
    rig.root.userData.noMerge=true;
    rig.root.userData.puppyFur=true;
    rig.ud.uFurLen.value=.039;
    rig.ud.uFurDen.value=126;
    if(coat==="black"){
      const {uDark,uLight}=rig.coatUni;
      // v336: ดำเท่าตัวโต (ค่าเดียวกับขนดำของ ui("black")) · เดิมลูกเชาใช้ค่าสว่างกว่า ปลายขนเลยออกเทา
      uDark.value.setHex(0x070606);
      uLight.value.setHex(0x302c2a);
    }
    return rig;
  }
