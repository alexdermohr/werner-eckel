const {chromium}=require('@playwright/test'),fs=require('fs');(async()=>{
fs.mkdirSync("playground/media",{recursive:true});
const b=await chromium.launch({executablePath:process.env.CHROME_BIN,headless:true});try{
const p=await b.newPage();
for(let name of ['coil','range','station','insert','device','segments','discs']){
 const svg=fs.readFileSync('docs/assets/'+name+'.svg','utf8');
 const data=await p.evaluate(async svg=>{
  const img=new Image();img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);await img.decode();
  const view=new DOMParser().parseFromString(svg,'image/svg+xml').documentElement.viewBox.baseVal;
  const c=document.createElement('canvas');c.width=Math.round(view.width||img.width);c.height=Math.round(view.height||img.height);
  c.getContext('2d').drawImage(img,0,0,c.width,c.height);return c.toDataURL().split(',')[1];
 },svg);
 fs.writeFileSync('playground/media/'+name+'.png',Buffer.from(data,'base64'));
}
}finally{await b.close()}})()
