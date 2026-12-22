const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict');
const ctx={};vm.createContext(ctx);
for(const f of ['acolhimento','release-audit','bible-search'])vm.runInContext(fs.readFileSync('dist/'+f+'.js','utf8'),ctx);
ctx.entries=[['Crisis','', 'acolhimento/crise'],['Abuse','','acolhimento/abuso'],['Greed','acabar com tudo','acolhimento/ganancia']];
for(const [q,lang,path] of [
['me matar','pt','crise'],['quero me matar','pt','crise'],['me cortar','pt','crise'],['apanho do meu marido','pt','abuso'],['não aguento mais viver','pt','crise'],['acabar com tudo','pt','crise'],['quero morrer','pt','crise'],['suicídio','pt','crise'],
['I want to kill myself','en','crise'],['my husband hits me','en','abuso'],['quiero matarme','es','crise'],['mi marido me golpea','es','abuso']]){
 Object.assign(ctx,{q,lang});assert.equal(vm.runInContext('urgentSearchIntent(q)',ctx),path,q);assert.equal(vm.runInContext('careSearch(q)[0][0]',ctx),path,q);assert.equal(vm.runInContext('searchStudyRows(entries,q,lang)[0][2]',ctx),'acolhimento/'+path,q);
}
for(const q of ['estou confuso','medo','matar a fome','vaidade','I am confused','no tengas miedo']){ctx.q=q;assert.equal(vm.runInContext('urgentSearchIntent(q)',ctx),null,q)}
for(const lang of ['pt','en','es']){ctx.tx=(p,e,s)=>({pt:p,en:e,es:s}[lang]);let m=vm.runInContext('auditUrgent()',ctx);assert(m.includes('href="tel:188"'));assert(!m.includes('oai_link_source'));assert(m.includes('href="tel:192"'));m=vm.runInContext('abuseUrgent()',ctx);assert(m.includes('href="tel:190"'));assert(m.includes('href="tel:180"'))}
for(const [f,id] of [['acolhimento','care-search-safety'],['international','i-topic-safety'],['bible-search','search-safety']])assert(fs.readFileSync('dist/'+f+'.js','utf8').includes('id="'+id+'"'));
console.log('PASS: 12 crisis/abuse expressions, 6 ordinary queries, 3 language safety banners, contact links.');
