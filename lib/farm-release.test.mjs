import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';

const read = file => readFileSync(new URL('../'+file,import.meta.url),'utf8');
test('built loading screen matches the Farm service worker version',()=>{
  const version=read('public/farm/sw.js').match(/Farm-v(\d+)-/)[1];
  assert.ok(read('public/farm/index.html').includes('<div class="gameBuild"><span>v.'+version+'</span>'));
});
test('old test flags cannot enable test controls or grant coins',()=>{
  // v310+: only a verified /sim/ owner frame turns on test mode; old ?admin=1, data-test-mode and localStorage flags do nothing
  const code=read('game/src/parts/70-lighthouse-town-shops.js');
  const init=code.slice(code.indexOf('var z = LM(),'),code.indexOf('z.energy ?? (z.energy = 100);',code.indexOf('var z = LM(),')));
  const cases=[
    ['top level',null,false],
    ['old data-test-mode on',{path:'/game/',frame:{getAttribute:key=>key==='data-test-mode'?'on':null}},false],
    ['sim parent, not owner',{path:'/sim/',frame:{ccsOwnerFrame:()=>false}},false],
    ['other parent, owner hook',{path:'/other/',frame:{ccsOwnerFrame:()=>true}},false],
    ['verified sim owner',{path:'/sim/',frame:{ccsOwnerFrame:()=>true}},true],
  ];
  for(const [name,embed,expected] of cases){
    const window={};
    window.parent=embed?{location:{pathname:embed.path}}:window;
    window.frameElement=embed?embed.frame:null;
    const ctx={LM:()=>({money:100}),window,chowInit(){},b3:null,
      location:{search:'?admin=1'},URLSearchParams,localStorage:{getItem:()=>'1',removeItem(){}}};
    runInNewContext(init,ctx);
    assert.equal(ctx.WA,expected,name);
    assert.equal(ctx.z.money,expected?9999:100,name);
  }
});
test('opening the game page directly sends players to the Sim page',()=>{
  // v310+: every top-level visit goes to /sim/ (keeping ?query and #hash); inside the Sim frame nothing redirects
  const html=read('public/farm/index.html');
  const redirect=html.match(/<script>\s*(if \(window\.top === window\)[^<]+)<\/script>/)[1];
  for(const [search,hash,embedded,expected] of [['?admin=1','',false,'/sim/?admin=1'],['','',false,'/sim/'],['?x=1','#a',false,'/sim/?x=1#a'],['?admin=1','',true,null]]){
    let destination=null;
    const window={};
    window.top=embedded?{}:window;
    runInNewContext(redirect,{window,URLSearchParams,location:{search,hash,replace:url=>{destination=url}}});
    assert.equal(destination,expected);
  }
});
