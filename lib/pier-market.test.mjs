import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';

const sea={Rt:72,Lc:()=>-2,ccsFloatHeight:()=>0,marketX:()=>-30};
runInNewContext(readFileSync(new URL('../game/src/parts/20a-pier.js',import.meta.url),'utf8'),sea);

test('swimmers and floats clear both pier wings and the span',()=>{
  const decks=[[-1.9,1.9,-1.45,23.4],[-4.18,-1.9,8,10.8],[-4.18,-1.9,18,21.6]];
  for(const r of [.32,.51,1.65,2.5,4.2]){
    for(let x=-9;x<=7;x+=.25)for(let z=-6;z<=29;z+=.25){
      const p={x,z:72+z};
      sea.pierClear(p,r);
      const d=p.z-72,a=r-1e-7;
      for(const [left,right,start,end] of decks){
        assert.ok(p.x<=left-a||p.x>=right+a||d<=start-a||d>=end+a);
      }
    }
  }
});
test('ball rests partly submerged and follows a wave without snapping',()=>{
  const b={pos:{x:8,z:81},vel:{x:0,z:0},y:0};
  const tick=()=>sea.rollingHeight(b,1/60,.5,1);
  assert.equal(tick(),.3);
  sea.ccsFloatHeight=()=>.2;
  const first=tick();
  assert.ok(first>.3&&first<.5);
  for(let i=0;i<90;i++)tick();
  assert.ok(Math.abs(tick()-.5)<.001);
});
test('walkable surfaces match the deck and market paths',()=>{
  assert.equal(sea.pierFloor(-3,81),.36);
  assert.equal(sea.pierFloor(-3,87),null);
  assert.equal(sea.marketGround(-10,61.78),.019);
  assert.equal(sea.marketGround(-10,60),.044);
});
