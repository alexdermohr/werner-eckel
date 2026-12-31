const {chromium}=require('@playwright/test'),assert=require('node:assert/strict'),fs=require('fs');(async()=>{
const b=await chromium.launch({executablePath:process.env.CHROME_BIN || undefined,headless:true,args:['--disable-dev-shm-usage']});let p,w;
try{
const ctx=await b.newContext({viewport:{width:1360,height:940},colorScheme:'light'});p=await ctx.newPage();p.setDefaultTimeout(7500);const log=console.log;const base='https://alexdermohr.github.io/werner-eckel/vergleich/';const shot=async()=>log((await p.screenshot({type:'jpeg',quality:40})).toString('base64'));
p.on('pageerror',e=>log('PageError',e.message.slice(0,200)));p.on('response',x=>{if(x.status()>=400)log('HTTP',x.status(),x.url().slice(0,115))});p.on('console',m=>{if(m.type()==='error'&&!m.text().includes('Permissions policy violation: unload'))log('console',m.text().slice(0,180))});p.on('requestfailed',r=>{if(!r.failure()?.errorText.includes('ABORTED'))log(r.url().slice(0,110),r.failure()?.errorText)});
const sleep=ms=>p.waitForTimeout(ms);const frames=()=>p.frames().map(f=>f.url().slice(0,130));const find=async(sel,ms=18000)=>{let end=Date.now()+ms;while(Date.now()<end){for(let f of p.frames())if(!f.isDetached()&&await f.locator(sel).count().catch(()=>0))return f;await sleep(175)}throw Error("Missing "+sel)};
await p.goto(base,{waitUntil:'load'});await p.setViewportSize({width:390,height:844});const launcher=p.locator('a.wp-start').first();assert.ok(await launcher.isVisible());
const destination=new URL(await launcher.getAttribute('href'));assert.equal(destination.origin,'https://playground.wordpress.net');assert.equal(destination.searchParams.get('storage'),'none');
const [win]=await Promise.all([ctx.waitForEvent('page'),launcher.click()]);p=win;p.setDefaultTimeout(10500);await p.setViewportSize({width:1380,height:950});log('Einstieg über Pages');await p.goto(base,{waitUntil:'domcontentloaded'});w=await find('body.wp-admin .wrap .widefat',75000);log(w.url().slice(0,125),(await w.innerText('.wrap')).slice(0,380));const admin=w.url();const links=await w.locator('.widefat tr td:first-child a').evaluateAll(as=>as.map(a=>a.href));log('links',links.length);
async function edit(i){await w.goto(links[i],{waitUntil:'domcontentloaded'});await w.waitForFunction(()=>window.wp?.data?.select('core/editor')?.getCurrentPostId()&&wp.data.select('core/block-editor').getBlocks().length>0,null,{timeout:16000});await sleep(420);const info=await w.evaluate(()=>{let a=wp.data.select('core/block-editor').getBlocks();return [wp.data.select('core/editor').getEditedPostAttribute('title'),a.length,a.filter(b=>!b.isValid).map(b=>[b.name,b.attributes.className,b.originalContent?.slice(0,175)])]});log(i,JSON.stringify(info));return info}
async function saveEdit(i,eckel){
 const before=await edit(i);assert.deepEqual(before[2],[]);
 const payload=await w.evaluate(async ({eckel,pdf})=>{
 const ed=wp.data.select('core/editor'),act=wp.data.dispatch('core/editor'),blocks=wp.data.select('core/block-editor').getBlocks(),dispatch=wp.data.dispatch('core/block-editor');
 const upload=async(blob,name)=>{const f=new FormData();f.append('file',blob,name);return await wp.apiFetch({path:'/wp/v2/media',method:'POST',body:f})};
 const canvas=document.createElement('canvas');canvas.width=400;canvas.height=220;const draw=canvas.getContext('2d');draw.fillStyle='#153962';draw.fillRect(0,0,400,220);draw.fillStyle='#fff';draw.font='30px sans-serif';draw.fillText('Testmotiv',80,125);
 const img=await upload(await new Promise(res=>canvas.toBlob(res)),'testmotiv.png');
 const update=(type,attrs)=>dispatch.updateBlockAttributes(blocks.find(b=>b.name==='core/'+type).clientId,attrs);
 if(eckel){
 const data=await upload(new Blob([Uint8Array.from(atob(pdf),c=>c.charCodeAt(0))],{type:'application/pdf'}),'probe.pdf');
 update('file',{id:data.id,href:data.source_url,textLinkHref:data.source_url,fileName:'Testblatt'});
 update('image',{id:img.id,url:img.source_url,alt:'Demo-Testmotiv'});
 const table=blocks.find(b=>b.name==='core/table');
 if(table){const rows=JSON.parse(JSON.stringify(table.attributes.body));rows[0].cells[1].content='Testwert';update('table',{body:rows})}
 }else act.editPost({featured_media:img.id});
 act.editPost({title:'Redaktionstest '+ed.getCurrentPostId()});
 update('paragraph',{content:'Entwurf im Browser getestet.'});
 await act.savePost();
 return [ed.getCurrentPost().link,ed.isEditedPostDirty(),ed.didPostSaveRequestSucceed(),img.id];
 },{eckel,pdf:eckel?fs.readFileSync('docs/assets/DFM-DE.pdf').toString('base64'):''});
 log('SAVE',payload);assert.equal(payload[2],true);assert.equal(payload[1],false);
 const after=await edit(i);assert.deepEqual(after[2],[]);assert.ok(after[0].startsWith('Redaktionstest'));
 await w.goto(payload[0],{waitUntil:'domcontentloaded'}).catch(()=>{});w=await find('main h1');await w.waitForFunction(()=>Array.from(document.images).some(x=>x.src.includes('testmotiv')&&x.naturalWidth>0),null,{timeout:8500});await sleep(240);const content=await w.locator('main').innerText();log('FRONT',content.slice(0,116));
 assert.ok(content.includes('Redaktionstest')&&content.includes('Entwurf im Browser getestet.'));
 assert.ok(await w.evaluate(()=>Array.from(document.images).some(x=>x.src.includes('testmotiv')&&x.naturalWidth>0)));
 if(eckel){
  if(i===5)assert.ok(content.includes('Testwert'));
  const link=await w.locator('a[download]').first().getAttribute('href');log('PDF',link?.split('/').pop());assert.ok(link.includes('probe'));
  assert.ok(await w.evaluate(async url=>(await (await fetch(url)).text()).startsWith('%PDF'),link));
 }
 log('SPEICHERN UND ANSICHT OK');
}assert.equal(links.length,8);for(let i of [0,2,3,4,6,7])assert.deepEqual((await edit(i))[2],[]);await saveEdit(5,true);await saveEdit(1,true);;
log('PASS')}catch(e){console.error(e.message.slice(0,450));for(const f of p.frames())console.error(f.url().slice(0,115),(await f.locator('body').innerText({timeout:500}).catch(()=>'-')).slice(0,295));process.exitCode=1}finally{await b.close()}})()
