// Run against the disposable private demo only, never on a customer host.
const {chromium}=require('@playwright/test');
const base=process.env.ECKEL_BASE;
if (!base || !/^https:\/\/[a-z0-9.-]+\.ts\.net:9473$/.test(base)) throw Error('Private preview URL required');
(async()=>{
const browser=await chromium.launch({executablePath:process.env.CHROME_BIN || undefined,headless:true});
try {
const context=await browser.newContext({viewport:{width:1380,height:950}});const pg=await context.newPage();pg.setDefaultTimeout(5800);
pg.on('pageerror',e=>console.log('ERR',e.message.slice(0,125)));
pg.on('response',r=>{if(r.status()>=400)console.log(r.status(),new URL(r.url()).pathname.slice(0,90))});
async function open(path){const r=await pg.goto(base+path,{waitUntil:'domcontentloaded',timeout:11000});console.log('open',r.status(),await pg.title());}
async function edit(){await pg.locator('button[name=eckel_edit]').click();await pg.waitForFunction(()=>window.wp?.data?.select('core/editor')?.getCurrentPostId());}

if(process.env.ECKEL_EDIT_TEST!=='private-fixture')throw Error('Explicit write-test opt-in required');
const dir=require('path').resolve(process.env.ECKEL_FIXTURES)+'/';
const assert=require('node:assert/strict');
const target='/dfm-1-dfm-2/';
await open(target);if(!await pg.locator('.utility').innerText().then(x=>x.includes('Musterinhalte')))throw Error('Private demo required');await edit();
await pg.waitForFunction(()=>wp.data.select('core/block-editor').getBlocks().length===10);
const info=await pg.evaluate(async()=>{
 const editor=wp.data.select('core/editor'),id=editor.getCurrentPostId(),path='/wp/v2/pages/'+id;
 const current=await wp.apiFetch({path:path+'?context=edit'}),user=await wp.apiFetch({path:'/wp/v2/users/me?context=edit'});
 const blocks=wp.data.select('core/block-editor').getBlocks();
 if(user.roles.join()!=='eckel_redaktion'||user.capabilities.manage_options||!blocks.every(b=>b.isValid)||current.title.raw!=='Digitale Flussmesser'||!current.content.raw.includes('Muster.pdf'))throw Error('Unerwarteter Ausgangsstand');
 const [img,file]=await Promise.all(['device','Probe'].map(async s=>(await wp.apiFetch({path:'/wp/v2/media?search='+s})).find(m=>m.title.rendered===s)));
 const update=(i,attrs)=>wp.data.dispatch('core/block-editor').updateBlockAttributes(blocks[i].clientId,attrs);
 wp.data.dispatch('core/editor').editPost({title:'DFM · Redaktionsprobe'});
 update(2,{content:'Geprüfter Beispieltext im Redaktionsmodus.'});
 update(0,{id:img.id,url:img.source_url,alt:'Geänderte Gerätedarstellung'});
 update(9,{id:file.id,href:file.source_url,fileName:'Dokument B'});
 return {path,title:current.title.raw,content:current.content.raw};
});
const probe=await browser.newPage();
async function verify(page,changed){
 await page.waitForLoadState('load');
 const s=await page.evaluate(()=>[document.querySelector('h1')?.innerText,document.querySelector('.details p')?.textContent,document.querySelector('.details img')?.alt,document.querySelector('.wp-block-file a[download]')?.href,document.querySelector('.details img')?.naturalWidth]);
 console.log(changed?'B':'A',s[0],s[2],s[3]?.split('/').pop(),s[4]);
 assert.equal(s[0],changed?'DFM · Redaktionsprobe':info.title);
 assert.equal(s[1].includes('Geprüfter Beispieltext'),changed);
 assert.equal(s[2].startsWith('Geänderte'),changed); assert(s[4]>0);
 assert(s[3].endsWith(changed?'Probe.pdf':'Muster.pdf'));
 const response=await page.request.get(s[3]);assert.equal(response.status(),200);
 assert.equal(require('crypto').createHash('sha256').update(await response.body()).digest('hex'),require('crypto').createHash('sha256').update(require('fs').readFileSync(dir+(changed?'Probe.pdf':'Muster.pdf'))).digest('hex'));
}
let changed=false;
try{
 await pg.evaluate(async()=>{await wp.data.dispatch('core/editor').autosave()});
 const previewUrl=await pg.evaluate(()=>wp.data.select('core/editor').getEditedPostPreviewLink());
 console.log('Vorschau',new URL(previewUrl).pathname);
 const preview=await pg.context().newPage();
 const pr=await preview.goto(previewUrl);console.log(pr.status(),await preview.title());await verify(preview,true);
 await probe.goto(base+target);await verify(probe,false);
 await pg.getByRole('button',{name:'Speichern',exact:true}).first().click();
 await pg.waitForFunction(()=>!wp.data.select('core/editor').isSavingPost()&&!wp.data.select('core/editor').isEditedPostDirty(),null,{timeout:5500});
 changed=true;
 await probe.reload();await verify(probe,true);
}finally{
 const restored=await pg.evaluate(async({path,title,content})=>{
 const get=()=>wp.apiFetch({path:path+'?context=edit'});let post=await get();
 if(post.title.raw==='DFM · Redaktionsprobe'){
  await wp.apiFetch({path,method:'POST',data:{title,content}});post=await get();
 }
 if(post.title.raw!==title||post.content.raw!==content)throw Error('Ausgangszustand weicht ab');
 const me=wp.data.select('core').getCurrentUser();
 const autosaves=await wp.apiFetch({path:path+'/autosaves?context=edit'});
 if(autosaves.some(r=>r.title.raw==='DFM · Redaktionsprobe'))await wp.apiFetch({path:path+'/autosaves',method:'POST',data:{title,content,status:'publish'}});
 return true;
 },info);
 await probe.goto(base+target);await verify(probe,false);console.log('Wiederherstellung',restored,'gespeichert',changed);
}
} finally { await browser.close(); }
})().catch(err=>{console.error(err.message);process.exitCode=1;});
