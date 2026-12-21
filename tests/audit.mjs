import { createRequire } from 'node:module';const {chromium}=createRequire(import.meta.url)('playwright');
import fs from 'node:fs';
const browser=await chromium.launch({...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),headless:true,args:['--no-sandbox']});
const base=process.env.AUDIT_URL||'http://127.0.0.1:8765/';
const files=fs.readdirSync('dist/bible-data').filter(x=>x.endsWith('.json'));
let validBooks=0,chapters=0,verses=0;const data={};
for(const file of files){const b=JSON.parse(fs.readFileSync('dist/bible-data/'+file,'utf8'));data[file]=b;for(const [chapter,rows] of Object.entries(b)){if(!Array.isArray(rows)||!rows.length||!rows.every(([n,t])=>Number.isFinite(n)&&typeof t==='string'))throw Error('Invalid '+file+' '+chapter);chapters++;verses+=rows.length}validBooks++}
const mainRoutes=['inicio','fundamentos','jornada','biblia','historia','jesus','escrituras','questoes','transformacao','acolhimento','conviccoes','evidencias','judaica','glossario','busca','progresso','metodo','atlas','conhecimento'];
const allResults=[];
for(const lang of ['pt','en','es']){
 const page=await browser.newPage({viewport:{width:390,height:844},locale:lang});
 const errors=[];let route='';page.on('pageerror',e=>errors.push({route,error:e.message}));page.on('response',r=>{if(r.status()>=400&&r.url().startsWith(base))errors.push({route,error:r.status()+' '+r.url()})});
 await page.goto(base+'#inicio');await page.locator('#language').selectOption(lang);
 const queue=[...mainRoutes,...Array.from({length:32},(_,i)=>'licao/'+(i+1)),...Array.from({length:7},(_,i)=>'etapa/'+(i+1))],seen=new Set(),problems=[],missing=[],images=[],overflows=[];
 for(let i=0;i<queue.length;i++){
  route=queue[i];if(seen.has(route))continue;seen.add(route);
  await page.evaluate(r=>{location.hash=r},route);await page.waitForTimeout(45);
  // Let inline passages resolve; wait only if there are pending placeholders.
  try{await page.waitForFunction(()=>[...document.querySelectorAll('.inline-bible')].every(e=>!e.innerText.match(/^(Carregando|Loading|Cargando)/)),{},{timeout:2200})}catch{}
  const r=await page.evaluate(()=>{
    const a=document.querySelector('#app');return {title:a.querySelector('h1')?.textContent||'',text:a.innerText.slice(0,160),links:[...a.querySelectorAll('a[href^="#"]')].map(x=>x.getAttribute('href').slice(1)),refs:[...a.querySelectorAll('.inline-bible')].map(x=>({ed:x.dataset.ed,code:x.dataset.code,ch:x.dataset.ch,start:x.dataset.start,end:x.dataset.end,count:x.querySelectorAll('.verse').length,text:x.innerText.slice(0,80)})),imgs:[...a.querySelectorAll('img')].filter(x=>x.complete&&!x.naturalWidth).map(x=>x.getAttribute('src')),width:document.documentElement.scrollWidth,window:innerWidth,wide:[...a.querySelectorAll('*')].filter(x=>x.getBoundingClientRect().right>innerWidth+5&&getComputedStyle(x).position!=='fixed').slice(0,4).map(x=>[x.tagName,x.className?.toString(),x.getBoundingClientRect().right])}
  });
  if(!r.title||!r.text||r.text.match(/^(?:Não foi possível|Unable to load|No se pudo)/))problems.push({route,...r});
  if(r.width>r.window+2)overflows.push({route,width:r.width,wide:r.wide});
  if(r.imgs.length)images.push({route,imgs:r.imgs});
  for(const ref of r.refs){const b=data[ref.ed+'-'+ref.code+'.json'];const rows=b?.[ref.ch]?.filter(([n])=>n>=+ref.start&&n<=+ref.end);if(!rows?.length||!ref.count)missing.push({route,ref,expected:rows?.length});}
  for(let l of r.links){if(!l||l.startsWith('leitor/'))continue;if(!seen.has(l)&&!queue.includes(l))queue.push(l)}
 }
 for(const code of Object.keys(data).filter(x=>x.startsWith('onbv-')).map(x=>x.slice(5,-5))){route='leitor/'+code+'/1';await page.evaluate(r=>{location.hash=r},route);await page.waitForTimeout(50);const r=await page.locator('#app').innerText();if(!r||r.includes('Não foi possível carregar')||r.includes('Unable to load')||r.includes('No se pudo cargar'))problems.push({route,text:r.slice(0,200)})}
 allResults.push({lang,routes:seen.size,bookSamples:66,errors,problems,missing,images,overflows});console.log(JSON.stringify({lang,routes:seen.size,errors:errors.length,problems:problems.length,missing:missing.length,images:images.length,overflows:overflows.length}));await page.close();
}
console.log(JSON.stringify({validBooks,chapters,verses,results:allResults},null,2));fs.writeFileSync('/tmp/origem-audit.json',JSON.stringify({validBooks,chapters,verses,results:allResults},null,2));await browser.close();
