const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict');
const dir='dist/bible-data',ctx={};
vm.createContext(ctx);
vm.runInContext(fs.readFileSync('dist/bible-search.js','utf8'),ctx);
const corpus=[];
for(const f of fs.readdirSync(dir).filter(f=>f.endsWith('.json'))){const [ed,code]=f.slice(0,-5).split('-');for(const [ch,rows] of Object.entries(JSON.parse(fs.readFileSync(dir+'/'+f))))for(const [n,text] of rows)if(text.trim())corpus.push({ed,code,ch:+ch,n,text})}
ctx.corpus=corpus;
const search=(q,lang,eds)=>{ctx.q=q;ctx.lang=lang;ctx.eds=eds;return vm.runInContext('searchVerseRows(corpus.filter(r=>eds.includes(r.ed)),q,lang)',ctx)};
for(const [q,lang,eds,ref] of [
 ['vaidade','pt',['onbv','blivre'],'ECC/1/2'],['não tenha medo','pt',['onbv','blivre'],'ISA/41/10'],['estou confuso','pt',['onbv','blivre'],'JAS/1/5'],
 ['ressurreição','pt',['onbv','blivre'],null],['I am confused','en',['web'],'JAS/1/5'],['no tengas miedo','es',['vbl'],'ISA/41/10']]){
 const r=search(q,lang,eds);assert(r.length,q);if(ref)assert(r.some(x=>x.code+'/'+x.ch+'/'+x.n===ref),q);
 const first=r.slice(0,3).map(x=>x.ed+' '+x.code+' '+x.ch+':'+x.n+' ('+x.kind+')');console.log(q, 'matches:',r.length,'exact:',r.filter(x=>x.kind==='exact').length,first);
}
assert.equal(search('xyzzydoesnotexist','pt',['onbv','blivre']).length,0);
ctx.entries=[['Dinheiro, status e prioridades','materialismo','acolhimento/ganancia'],['Ansiedade e medo','angustia','acolhimento/medo'],['Oração','direção','transformacao/oracao']];
for(const [q,path] of [['vaidade','acolhimento/ganancia'],['não tenha medo','acolhimento/medo'],['estou confuso','transformacao/oracao']]){ctx.q=q;assert(vm.runInContext("searchStudyRows(entries,q,'pt')",ctx).some(r=>r[2]===path))}
console.log('PASS: full Bible corpus, exact and related matching, three-language examples and suggested studies.');
