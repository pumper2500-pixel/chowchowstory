// Bake the upstream surface nets once, outside the game's frame loop.
import fs from 'node:fs';
import {noise2,noise3} from './core/math.js';
import {STACKS} from './world/island.js';
const vertices=[], normals=[], triangles=[];
globalThis.self={postMessage({mesh}) {
  if(!mesh)return;
  normals.push(...mesh.normal);
  const offset=vertices.length/6;
  for(let i=0;i<mesh.ao.length;i++){
    const [x,y,z]=mesh.position.subarray(i*3,i*3+3);
    const up=mesh.normal[i*3+1], soil=up>.68 && y>3;
    const n=noise3(x*.09,y*.13,z*.08), rain=noise2(x*.19+z*.08,y*.019);
    const bedding=noise2(x*.013+z*.012,y*.45+n*.7);
    const shade=(.64+.27*n+.34*rain+.23*bedding)*mesh.ao[i]*(.45+.55*mesh.sky[i]);
    const c=soil?[48+50*rain,76+48*n,28+22*n]:y<1?[85,78,59]:[186+49*bedding,143+57*bedding,98+62*bedding];
    vertices.push(x,y,z,...c.map(a=>Math.max(0,Math.min(255,Math.round(a*shade)))));
  }
  for(const index of mesh.index) triangles.push(index+offset);
}};
await import('./world/terrain-worker.js');
for(let x=-480;x<480;x+=96)for(let z=-288;z<288;z+=96)for(let y=-8;y<88;y+=96)
  self.onmessage({data:{x,y,z,n:24,h:4}});
const count=vertices.length/6;
const data=Buffer.alloc(8+count*12+triangles.length*4);
data.writeUInt32LE(count);data.writeUInt32LE(triangles.length,4);
for(let i=0;i<count;i++){
  const p=8+i*12;
  for(let k=0;k<3;k++){data.writeInt16LE(Math.round(vertices[6*i+k]*48),p+k*2);data.writeInt8(Math.round(normals[3*i+k]*127),p+9+k);data[p+6+k]=vertices[6*i+3+k];}
}
triangles.forEach((v,i)=>data.writeUInt32LE(v,8+count*12+4*i));
fs.writeFileSync(new URL('../../../public/farm/island/limestone.bin',import.meta.url),data);
console.log(count,triangles.length/3);
