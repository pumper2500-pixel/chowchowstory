import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';

const source=readFileSync(new URL('../game/src/parts/20-world-terrain-sea.js',import.meta.url),'utf8');
const sampler=source.slice(source.indexOf('  function ccsFloatHeight('),source.indexOf('  var ccsBedCaustK'));
const Rt=72;
for(const [cols,rows] of [[226,132],[354,200]]){
  test('water contact stays inside the local triangle '+cols+'x'+rows,()=>{
    const positions={
      getX(i){const t=2*(i%(cols+1))/cols-1;return Math.sign(t)*Math.abs(t)**1.65*450},
      getZ(i){const t=Math.floor(i/(cols+1))/rows;return Rt-12+(t<.71?t/.71*69:69+(t-.71)/.29*351)}
    };
    const ccsSeaH=(x,z)=>Math.sin(z*.73+x*.28);
    const sample=runInNewContext(sampler+';ccsFloatHeight',{ccsSurfaceGrid:{cols,rows,positions},Rt,ccsSeaH,ccsEbb:{ls:{value:0}}});
    for(let row=0;row<rows;row++){
      const i=row*(cols+1)+cols/2+4;
      const z0=positions.getZ(i),z1=positions.getZ(i+cols+1);
      if(z0<Rt+4)continue;
      const x0=positions.getX(i),x1=positions.getX(i+1);
      for(const [u,v] of [[.2,.3],[.8,.7],[.5,.5]]){
        const expected=Math.max(0,1-u-v)*ccsSeaH(x0,z0)+Math.min(u,1-v)*ccsSeaH(x1,z0)
          +Math.min(v,1-u)*ccsSeaH(x0,z1)+Math.max(0,u+v-1)*ccsSeaH(x1,z1);
        assert.ok(Math.abs(sample(x0+u*(x1-x0),z0+v*(z1-z0))-expected)<1e-10);
      }
    }
    assert.equal(sample(2,Rt+500),ccsSeaH(2,Rt+500));
  });
}
