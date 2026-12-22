// V20 service-worker contract and language-aware sharing tests (simulated network).
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
(async()=>{
const root='https://da-origem-a-eternidade.vercel.app/';
const handlers={},storage=new Map(),network={online:true};
const key=r=>new URL(typeof r==='string'?r:r.url,root).href;
const cacheStore=name=>{if(!storage.has(name))storage.set(name,new Map());const map=storage.get(name);return{
  match:async r=>map.get(key(r)),
  addAll:async paths=>{for(const p of paths){assert(fs.existsSync('dist/'+p),p);map.set(key(p),new Response('cached '+p))}},
  put:async(r,v)=>map.set(key(r),v)
}};
const cache={open:async n=>cacheStore(n),keys:async()=>[...storage.keys()],delete:async n=>storage.delete(n),match:async r=>{for(const name of storage.keys()){const v=await cacheStore(name).match(r);if(v)return v}}};
const ctx={URL,Response,location:new URL(root),caches:cache,fetch:async r=>{if(!network.online)throw Error('offline');return new Response('network '+key(r))},self:{addEventListener:(s,f)=>handlers[s]=f,skipWaiting:async()=>{},clients:{claim:async()=>{}}}};
vm.runInNewContext(fs.readFileSync('dist/sw.js','utf8'),ctx);
let job;const e={waitUntil:p=>job=p};await cache.open('origem-shell-v19');handlers.install(e);await job;handlers.activate(e);await job;
assert(!storage.has('origem-shell-v19'));assert(storage.has('origem-shell-v20.2.1'));
const get=async(path,mode='cors')=>{let response;handlers.fetch({request:{url:key(path),method:'GET',mode},respondWith:p=>response=p});return response};
const file='bible-data/onbv-GEN.json';assert((await get(file)).ok);
network.online=false;
assert.equal(await (await get(file)).text(),'network '+key(file));
assert.equal(await (await get('?lang=es','navigate')).text(),'cached index.html');
assert.equal(await (await get('features.js')).text(),'cached features.js');
const shareSource=fs.readFileSync('dist/features.js','utf8').match(/function shareStudyURL\(\)\{[^\n]+\}/)[0];
const c={URL,siteLang:'es',location:{href:root+'?lang=pt&unused=secret#questoes',hash:'#questoes'}};
assert.equal(vm.runInNewContext(shareSource+';shareStudyURL()',c),root+'?lang=es#questoes');
const m=JSON.parse(fs.readFileSync('dist/manifest.webmanifest'));
for(const n of [192,512]){const icon=m.icons.find(i=>i.sizes===n+'x'+n);assert(icon);const image=fs.readFileSync('dist/'+icon.src);assert.equal(image.readUInt32BE(16),n);assert.equal(image.readUInt32BE(20),n)}
console.log('V20 PASS: cache install/activate, disconnected navigation and cached Bible, language-aware sharing, PWA icons.');
})().catch(e=>{console.error(e);process.exitCode=1});
