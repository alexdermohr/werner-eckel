(function ui(){
const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)];
const root=new URL('../',document.currentScript.src);
let framed=false;
try { framed=window.parent!==window && window.parent.document.body.classList.contains('split'); } catch { /* unrelated embedding */ }
const compare=document.body.classList.contains('split');
const marks=['produkte','modelle','download','kontakt'];
const current=()=>marks.includes(location.hash.slice(1))?location.hash:'';
const navlinks=all('[data-mode],.translate,.expand');
const sendTo=(doc,hash)=>{
 const element=hash&&doc.getElementById(hash.slice(1));
 if(element)element.scrollIntoView({block:'start'});
 else doc.defaultView.scrollTo(0,0);
};
function mark(hash){
 for(const a of navlinks)if(a.hash!==hash)a.hash=hash;
}
if(framed)document.body.classList.add('framed');
$('.print')?.addEventListener('click',()=>window.print());
mark(current());
if(compare){
 const frames=all('iframe');
 const position=frame=>{if(frame.contentDocument?.readyState==='complete')sendTo(frame.contentDocument,current())};
 frames.forEach(f=>{f.addEventListener('load',()=>position(f));position(f)});
 window.addEventListener('hashchange',()=>{mark(current());frames.forEach(position)});
}else if(framed){
 document.addEventListener('click',e=>{
  const a=e.target.closest('a');
  if(!a||a.hasAttribute('download')||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||e.button!==0||a.origin!==location.origin||!a.pathname.startsWith(root.pathname))return;
  const path=a.pathname.slice(root.pathname.length).replace(/^v2\//,'');
  if(!/^(en\/)?(dfm\/)?$/.test(path))return;
  e.preventDefault();
  const url=new URL('vergleich/'+path,root);
  url.hash=a.hash;
  if(window.parent.location.href===url.href){
   for(const f of window.parent.document.querySelectorAll('iframe'))sendTo(f.contentDocument,a.hash);
  }else window.parent.location.assign(url.href);
 });
}else{
 function contextual(){
  let hash='';
  const els=marks.map(id=>document.getElementById(id)).filter(Boolean);
  for(const el of els)if(el.getBoundingClientRect().top<=Math.min(innerHeight*.36,330))hash='#'+el.id;
  const anchor=current()&&document.getElementById(current().slice(1));
  if(anchor&&anchor.getBoundingClientRect().top>=-10&&anchor.getBoundingClientRect().top<innerHeight-30)hash=current();
  if(!anchor&&scrollY>100&&innerHeight+scrollY>=document.documentElement.scrollHeight-4)hash='#kontakt';
  mark(hash);
 }
 addEventListener('scroll',contextual,{passive:true});addEventListener('hashchange',contextual);addEventListener('load',contextual);
}
})();
