const {chromium}=require('@playwright/test');
const fs=require('node:fs'),http=require('node:http'),path=require('node:path'),assert=require('node:assert/strict');
const remote=process.argv.includes('--live'),basepath='/werner-eckel/';
const app=http.createServer((req,res)=>{
 let u=new URL(req.url,'http://localhost').pathname;
 if(!u.startsWith(basepath)){res.writeHead(404);res.end();return}
 let file=path.join('docs',u.slice(basepath.length)+(u.endsWith('/')?'index.html':''));
 if(!fs.existsSync(file)){res.writeHead(404);res.end();return}
 let type={'.html':'text/html','.svg':'image/svg+xml','.js':'text/javascript','.css':'text/css','.pdf':'application/pdf','.txt':'text/plain'}[path.extname(file)];
 res.writeHead(200,{'Content-Type':type});res.end(fs.readFileSync(file));
});
(async()=>{
if(!remote)await new Promise(r=>app.listen(0,'127.0.0.1',r));
const base=(remote?'https://alexdermohr.github.io':'http://127.0.0.1:'+app.address().port)+basepath;
const browser=await chromium.launch({executablePath:process.env.CHROME_BIN});
try{
if(process.argv.includes('--navigation')){
const p=await browser.newPage();p.setDefaultTimeout(5000);
const bad=[];
p.on('pageerror',e=>bad.push(e.message));
p.on('response',x=>{if(x.status()>=400)bad.push([x.url(),x.status()])});
p.on('request',req=>{if(!req.url().startsWith(base))bad.push(req.url().slice(0,90))});
const at=async link=>{await p.waitForURL(base+link,{waitUntil:'load'});assert.equal(p.url(),base+link)};
const walk=async (sel,dest)=>{await p.locator(sel).first().click();await at(dest)};
async function file(sel,name){
 const [download]=await Promise.all([p.waitForEvent('download'),p.locator(sel).first().click()]);
 assert.equal(download.suggestedFilename(),name);assert.equal(await download.failure(),null);
 assert.deepEqual(fs.readFileSync(await download.path()),fs.readFileSync('docs/assets/'+name));
}
for(const width of (remote?[390,1440]:[320,390,768,1440])){
 await p.setViewportSize({width,height:890});await p.goto(base);
 await walk('.primary','dfm/');
 await walk('.banner a[href="#modelle"]','dfm/#modelle');
 await walk('[data-mode="2"]','v2/dfm/#modelle');
 assert(await p.locator('#modelle').evaluate(el=>el.getBoundingClientRect().top<innerHeight));
 await walk('.translate','v2/en/dfm/#modelle');
 await walk('nav .dl','v2/en/dfm/#download');
 await file('.wp-block-file__button','DFM-EN.pdf');
 await walk('[data-mode="1"]','en/dfm/#download');
 await walk('nav a[href="#kontakt"]','en/dfm/#kontakt');
 await file('.contact a','Enquiry.txt');
 await walk('.brand','en/');
 await walk('.translate','');
 await walk('[data-mode="3"]','vergleich/');
 const pair=async (suffix)=>{
  await p.waitForLoadState('load');const frames=p.frames().slice(1);
  assert.equal(frames.length,2);
  assert.deepEqual(frames.map(f=>f.url()).sort(),[base+suffix,base+'v2/'+suffix].sort());
  for(const f of frames){assert.equal(await f.locator('.switchbar').isVisible(),false);assert(await f.locator('h1').isVisible())}
 };
 await pair('');
 await p.frameLocator('iframe').first().locator('.primary').click();
 await at('vergleich/dfm/');await pair('dfm/');
 await p.frameLocator('iframe').last().locator('.translate').click();
 await at('vergleich/en/dfm/');await pair('en/dfm/');
 await walk('.choices .translate','vergleich/dfm/');
 await p.frameLocator('iframe').last().locator('.actions a[href="#modelle"]').click();
 await at('vergleich/dfm/#modelle');
 for(const f of p.frames().slice(1))await f.waitForFunction(()=>document.querySelector('#modelle').getBoundingClientRect().top<innerHeight);
 await p.click('.sync');
 assert.equal(await p.getAttribute('.sync','aria-pressed'),'true');
 await p.locator('.framebar button').first().click();
 await p.locator('.focusbar button').nth(1).click();
 const hero=p.frameLocator('iframe').last().locator('#modelle');
 assert(await hero.isVisible());
 assert(await hero.evaluate(el=>Math.abs(el.getBoundingClientRect().top)<60));
 await p.keyboard.press('Escape');
 await p.click('.sync');
 assert.equal(await p.getAttribute('.sync','aria-pressed'),'false');
 await walk('.expand','dfm/#modelle');await walk('nav .dl','dfm/#download');
 await file('.wp-block-file__button','DFM-DE.pdf');
 await file('.contact a','Anfrage.txt');
 await walk('.brand','');
 console.log('OK',width,'links, switch, anchor, language, compare, 4 downloads');
}
assert.deepEqual(bad,[]);
}else{
const problems=[],outside=new Set(),routes=[];
for(let ver of ['','v2/','vergleich/'])for(let lang of ['','en/'])for(let view of ['','dfm/'])routes.push(ver+lang+view);
let count=0;
const widths=[320,360,390,480,481,650,651,720,721,768,950,980,1024,1280,1440];
const p=await browser.newPage();
p.on('pageerror',e=>problems.push(e.message));p.on('response',x=>{if(x.status()>=400)problems.push([x.url(),x.status()])});
p.on('request',req=>{if(!req.url().startsWith(base))outside.add(req.url().slice(0,80))});
p.setDefaultTimeout(4500);
for(const route of routes){
 const response=await p.goto(base+route);assert.equal(response.status(),200,route);
 assert.equal(await p.locator('html').getAttribute('lang'),route.includes('en/')?'en':'de');
 const split=route.startsWith('vergleich/');
 assert.equal(p.frames().length,split?3:1);
 for(const frame of p.frames()){
  await frame.evaluate(async()=>{await Promise.all([...document.images].map(x=>x.decode()))});
  assert.equal(await frame.locator('h1').count(),1);
  const links=await frame.evaluate(()=>[...document.links].map(a=>[a.href,a.hasAttribute('download')]));
  for(let [dest,dl] of links){
   if(dest==='https://playground.wordpress.net/?mode=seamless&storage=temp&blueprint-url=https://alexdermohr.github.io/werner-eckel/redaktion.zip')continue;
   assert(dest.startsWith(base),dest);
   if(!dl)assert(routes.includes(dest.split('#')[0].slice(base.length)),dest);
  }
 }
 for(const width of widths){
  await p.setViewportSize({width,height:820});
  for(const frame of p.frames()){
   const bad=await frame.evaluate(()=>{let a=[];for(let el of document.querySelectorAll('body *:not(.skip):not(.sr)')){
    const r=el.getBoundingClientRect();if(!r.width||el.closest('svg')&&el.nodeName!=='svg')continue;
    if(r.right>innerWidth+1||r.left< -1||el.clientWidth>0&&el.scrollWidth>el.clientWidth+2&&el.tagName!=='IFRAME')a.push([el.className.toString().slice(0,20)||el.nodeName,Math.round(r.right),el.scrollWidth])}
    if(document.documentElement.scrollWidth>innerWidth)a.push('overflow');
    return [innerWidth,a.slice(-5)]});
   if(bad[1].length)problems.push([route,width,bad]);
  }
  count++;
 }
}
console.log(JSON.stringify({count,outside:[...outside],errors:problems.length,examples:problems.slice(0,20)}));
assert.equal(outside.size+problems.length,0);
}
}finally{await browser.close()}})().catch(e=>{console.error(e.stack);process.exitCode=1}).finally(()=>app.close());
