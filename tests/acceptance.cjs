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
const assert=require('node:assert/strict');
const seen=new Set(), external=new Set();
pg.on('request',r=>{if(/^https?:/.test(r.url())&&!r.url().startsWith(base+'/'))external.add(new URL(r.url()).origin)});
const v2=process.env.ECKEL_VERSION==='2';
const paths=['/','/dfm-1-dfm-2/','/en/','/en/dfm-1-dfm-2/'].map(path=>(v2?'/v2':'')+path);
for(const width of (v2?[320,390,720,768,1024,1440]:[390,768,1440])){
 await pg.setViewportSize({width,height:960});
 for(const path of paths){
  const res=await pg.goto(base+path,{waitUntil:'load'});assert.equal(res.status(),200);
  assert.match(res.headers()['x-robots-tag'],/noindex/);
  if(v2){
   await pg.evaluate(()=>Promise.all(Array.from(document.images,i=>{i.loading='eager';return i.decode()})));
   const product=path.includes('/dfm-');
   assert.equal(await pg.locator('img').count(),product?3:5);
   assert.equal(await pg.locator('.utility a').getAttribute('href'),base+path.replace('/v2',''));
   assert(await pg.locator('nav .dl').isVisible());
   if(product){
    assert.equal(await pg.locator('tbody tr').count(),3);
    assert.equal(await pg.locator('tbody tr:first-child td:nth-child(2)').textContent(),path.includes('/en/')?'Production testing':'Serienprüfung');
    assert(await pg.locator('table').evaluate(t=>t.scrollWidth<=t.parentElement.clientWidth+1));
   }
  }
  const x=await pg.evaluate(()=>[document.documentElement.scrollWidth,innerWidth,Array.from(document.images).filter(i=>!i.complete||!i.naturalWidth).length,Array.from(document.querySelectorAll('a[href^="#"]')).map(a=>a.hash).filter(h=>!document.getElementById(h.slice(1))),document.querySelectorAll('h1').length,document.documentElement.lang]);
  assert(x[0]<=x[1]&&x[2]===0&&x[3].length===0&&x[4]===1&&x[5]===(path.includes('/en/')?'en':'de'),JSON.stringify(x));
  seen.add(width+path);
 }
 await pg.goto(base+paths[0]);await pg.locator('.primary').click();assert.equal(pg.url(),base+paths[1]);
 await pg.locator('.banner a[href="#modelle"]').click();assert(pg.url().endsWith('#modelle'));
 await pg.locator('.langs a').click();assert.equal(pg.url(),base+paths[3]);
 await pg.locator('.langs a').click();assert.equal(pg.url(),base+paths[1]);
 await pg.locator('.banner a[href="#download"]').click();
 const [download]=await Promise.all([pg.waitForEvent('download'),pg.locator('a.wp-block-file__button').click()]);
 assert.equal(download.suggestedFilename(),'Muster.pdf');assert.equal(await download.failure(),null);
 await pg.locator('nav a[href="#kontakt"]').click();assert.match(await pg.locator('footer a[href^="mailto:"]').first().getAttribute('href'),/^mailto:/);
 await pg.locator('header .brand').click();assert.equal(pg.url(),base+paths[0]);
 console.log(width,'Navigation / Modell / DE–EN–DE / Kontakt / PDF OK');
}
assert.equal(external.size,0);console.log('Viewport checks:',seen.size,'third parties:',external.size);
} finally { await browser.close(); }
})().catch(err=>{console.error(err.stack);process.exitCode=1;});
