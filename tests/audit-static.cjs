// Run with Node from repository root. Exercises actual render functions with a minimal DOM adapter,
// validates all Bible files and checks generated internal route references. Not a visual browser test.
const fs=require('fs'),vm=require('vm'),assert=require('assert'),path=require('path');
const dist='dist',bibles={},blank=[];let chapters=0,verses=0;
for(const f of fs.readdirSync(dist+'/bible-data').filter(x=>x.endsWith('.json'))){const b=JSON.parse(fs.readFileSync(dist+'/bible-data/'+f));bibles[f]=b;for(const [ch,rows] of Object.entries(b)){chapters++;assert(rows.length);assert.equal(new Set(rows.map(x=>x[0])).size,rows.length);for(const [n,t] of rows){assert(Number.isInteger(n)&&typeof t==='string');verses++;if(!t.trim())blank.push([f,ch,n])}}}
assert.equal(Object.keys(bibles).length,264);assert.equal(chapters,4756);
const index=fs.readFileSync(dist+'/index.html','utf8'),sw=fs.readFileSync(dist+'/sw.js','utf8');
const scripts=[...index.matchAll(/<script src="([^"]+)"/g)].map(m=>m[1]);
for(const f of [...sw.slice(sw.indexOf('const FILES='),sw.indexOf('self.addEventListener')).matchAll(/'([^']+)'/g)].map(m=>m[1]))assert(fs.existsSync(path.join(dist,f)),f);
const reports=[];
for(const lang of ['pt','en','es']){
 let allMarkup=[],inline=[],errors=[],current='',store=new Map([['origem-lang-v1',JSON.stringify(lang)]]),nodes=new Map();
 function node(){return {dataset:{},classList:{add(){},remove(){},toggle(){}},style:{setProperty(){}},value:'',textContent:'',hidden:false,isConnected:true,setAttribute(){},removeAttribute(){},addEventListener(){},focus(){},scrollIntoView(){},insertAdjacentHTML(_pos,s){allMarkup.push(s)},querySelector(){return node()},querySelectorAll(){return []},get innerHTML(){return this._html||''},set innerHTML(s){this._html=String(s);allMarkup.push(this._html)},get lastElementChild(){return node()}}}
 const app=node();Object.defineProperty(app,'innerHTML',{get(){return this._html||''},set(s){this._html=String(s);allMarkup.push(this._html);inline=[...this._html.matchAll(/<div class="inline-bible"([^>]*)>/g)].map(m=>{let e=node();for(const a of m[1].matchAll(/data-([\w-]+)="([^"]+)"/g))e.dataset[a[1]]=a[2];return e})}});
 app.querySelectorAll=s=>s==='.inline-bible'?inline:[];app.querySelector=()=>node();
 const document={getElementById(id){if(id==='app')return app;if(!nodes.has(id))nodes.set(id,node());return nodes.get(id)},querySelectorAll(){return []},querySelector(){return node()},documentElement:{lang:''},addEventListener(){},createElement:node};
 document.getElementById('global-q').value='perdão';
 const context={document,window:{addEventListener(){},scrollTo(){},speechSynthesis:{cancel(){}}},navigator:{},localStorage:{getItem:k=>store.get(k)||null,setItem:(k,v)=>store.set(k,v)},location:{hash:'#inicio'},console,fetch:async url=>({ok:!!bibles[url.split('/').pop()],json:async()=>bibles[url.split('/').pop()]}),setTimeout,clearTimeout,URL,Blob,alert(){}};
 vm.createContext(context);
 for(const s of scripts.filter(s=>s!=='features.js'))vm.runInContext(fs.readFileSync(dist+'/'+s,'utf8'),context,{filename:s});
 vm.runInContext('siteLang='+JSON.stringify(lang),context);
 const routes=vm.runInContext(`['inicio','fundamentos','jornada','biblia','historia','jesus','escrituras','questoes','transformacao','acolhimento','conviccoes','evidencias','judaica','glossario','busca','progresso','metodo','atlas','conhecimento',...Array.from({length:7},(_,i)=>'etapa/'+(i+1)),...Array.from({length:7},(_,i)=>'jornada/'+i),...lessons.map(x=>'licao/'+x.id),...careStudies.map(x=>'acolhimento/'+x[0]),...beliefStudies.map(x=>'conviccoes/'+x.id),...evidence.map(x=>'evidencias/'+x.id),...jewishSources.map(x=>'fonte/'+x.id),...roots.map((_,i)=>'raiz/'+i),...historyTimeline.map(x=>'historia/'+x[0]),...['todos','antiga','cristo','depois'].map(x=>'historia/'+x),...jesusSources.map(x=>'jesus/'+x.id),'jesus/ressurreicao',...scriptureTopics.map(x=>'escrituras/'+x.id),...greatQuestions.map(x=>'questoes/'+x.id),...transformationStudies.map(x=>'transformacao/'+x.id),...bibleBooks.map(x=>'leitor/'+x.code+'/1')]`,context);
 const routeKeys=new Set(routes),rendered=new Set(),links=new Set();let ranges=0;
 for(const r of routes){current=r;allMarkup=[];try{context.location.hash='#'+r;vm.runInContext('render()',context);if(!app.innerHTML.includes('<h1>'))errors.push([r,'No title']);rendered.add(r);for(const e of inline){const {ed,code,ch,start,end}=e.dataset;const rows=bibles[ed+'-'+code+'.json']?.[ch]?.filter(([n])=>n>=+start&&n<=+end);if(!rows?.length)errors.push([r,'Missing reference',e.dataset]);ranges++}for(const markup of allMarkup){for(const m of markup.matchAll(/href="#([^"]+)"/g))links.add(m[1])}}catch(e){errors.push([r,e.message])}}
 // Validate generated destinations against route registry, including arbitrary Bible chapter numbers and anchors.
 for(const l of links){if(routeKeys.has(l)||l==='app'||l.startsWith('care-group-')||l.startsWith('fundamentos/')||l.startsWith('atlas/'))continue;if(l.startsWith('leitor/')){const [,code,ch]=l.split('/');if(bibles['onbv-'+code+'.json']?.[ch])continue;}errors.push(['link',l])}
 const specs=vm.runInContext('[...lessons.map(chapterSpec),...careStudies.map(careSpec),...rootPassages.flat().map(([,code,chapter,start,end])=>({code,chapter,start,end,endChapter:chapter}))]',context);
 for(const spec of specs){for(const ed of ['onbv','blivre','web','vbl']){for(let ch=spec.chapter;ch<=(spec.endChapter||spec.chapter);ch++){const rows=bibles[ed+'-'+spec.code+'.json']?.[ch]?.filter(([n])=>n>=(ch===spec.chapter?(spec.start||1):1)&&n<=(ch===(spec.endChapter||spec.chapter)?(spec.end??Infinity):Infinity));if(!rows?.length)errors.push(['reader reference',ed,spec,ch]);}}}
 const search=vm.runInContext('searchRank([["Medo", "cuidado", "a"], ["Medo", "cuidado", "a"],["Ansiedade", "medo e culpa","b"]],"medo")',context);assert.equal(search.total,2);
 reports.push({lang,routes:rendered.size,ranges,readerSpecs:specs.length,links:links.size,errors});
}
console.log(JSON.stringify({books:Object.keys(bibles).length,chapters,verses,blank:blank.length,reports},null,2));if(reports.some(r=>r.errors.length))process.exitCode=1;
