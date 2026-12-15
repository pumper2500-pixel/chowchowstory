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
  const code=read('game/src/parts/70-lighthouse-town-shops.js');
  const init=code.slice(code.indexOf('var z = LM(),'),code.indexOf('z.energy ?? (z.energy = 100);',code.indexOf('var z = LM(),')));
  for(const mode of [null,'off','on']){
    const ctx={LM:()=>({money:100}),window:{frameElement:mode?{getAttribute:key=>key==='data-test-mode'?mode:null}:null},
      location:{search:'?admin=1'},URLSearchParams,localStorage:{getItem:()=>'1',removeItem(){}}};
    runInNewContext(init,ctx);
    assert.equal(ctx.WA,mode==='on');
    assert.equal(ctx.z.money,mode==='on'?9999:100);
  }
});
test('direct weather link uses the authenticated Sim page only for top-level admin requests',()=>{
  const html=read('public/farm/index.html');
  const redirect=html.match(/<script>(if \(window\.top === window[^<]+)<\/script>/)[1];
  for(const [search,embedded,expected] of [['?admin=1',false,'/sim/?admin=1'],['',false,null],['?admin=1',true,null]]){
    let destination=null;
    const window={};
    window.top=embedded?{}:window;
    runInNewContext(redirect,{window,URLSearchParams,location:{search,replace:url=>{destination=url}}});
    assert.equal(destination,expected);
  }
});
