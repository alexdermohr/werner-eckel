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
 // Keep both documents mounted so a change of view never loses the other draft.
 const en=document.documentElement.lang==='en';
 const tr=(de,english)=>en?english:de;
 const buttons=(parent,label,action)=>{
  const b=document.createElement('button');
  b.type='button';b.textContent=label;b.addEventListener('click',action);parent.append(b);return b;
 };
 const split=document.body;
 const bar=document.createElement('div');
 bar.className='focusbar';bar.setAttribute('role','group');
 bar.setAttribute('aria-label',tr('Einzelansicht','Single view'));
 $('.windows').before(bar);
 let shown=-1,active=0,linked=false;
 const last=new WeakMap();
 const page=f=>f.contentWindow;
 const limit=f=>Math.max(0,f.contentDocument.documentElement.scrollHeight-page(f).innerHeight);
 // Interpolate between corresponding headings, not unrelated absolute pixel positions.
 function transfer(from,to){
  if(!from.contentDocument.body||!to.contentDocument.body)return;
  const max=limit(from),end=limit(to),y=Math.max(0,page(from).scrollY);
  if(!max||!end)return;
  const point=(f,key)=>{
   const h=f.contentDocument.getElementById(key);
   return h?h.getBoundingClientRect().top+page(f).scrollY-8:-1;
  };
  let a=0,b=0,c=max,d=end;
  for(const key of marks){
   const x=point(from,key),z=point(to,key);
   if(x<=a||z<=b||x>=max||z>=end)continue;
   if(x>y){c=x;d=z;break}
   a=x;b=z;
  }
  const dest=Math.min(end,b+(y-a)*(d-b)/(c-a));
  last.set(to,dest);
  page(to).scrollTo({top:dest,behavior:'instant'});
 }
 function listen(f,i){
  const w=page(f);
  w.addEventListener('scroll',()=>{
   if(!linked||shown!==-1)return;
   const pending=last.get(f);last.delete(f);
   if(pending!=null&&Math.abs(w.scrollY-pending)<1.5)return;
   active=i;transfer(f,frames[1-i]);
  },{passive:true});
  w.addEventListener('keydown',escapeFocus);
 }
 const sync=buttons($('.choices'),tr('Synchron','Sync'),()=>{
  linked=!linked;
  sync.setAttribute('aria-pressed',String(linked));
  if(linked)transfer(frames[active],frames[1-active]);
  try{sessionStorage.setItem('eckel:sync',linked?'yes':'no')}catch{}
 });
 sync.className='sync';
 sync.title=tr('Beide Entwürfe gemeinsam scrollen','Scroll both designs together');
 sync.setAttribute('aria-label',sync.title);
 try{linked=sessionStorage.getItem('eckel:sync')==='yes'}catch{}
 sync.setAttribute('aria-pressed',String(linked));
 const open=frames.map((f,i)=>{
  const box=document.createElement('div');box.className='framebar';
  const link=f.previousElementSibling;
  f.before(box);box.append(link);
  const btn=buttons(box,tr('Vollbild','Full view'),()=>focusView(i));
  btn.setAttribute('aria-label','Version '+(i+1)+' · '+btn.textContent);
  return btn;
 });
 const tabs=frames.map((f,i)=>buttons(bar,'Version '+(i+1),()=>focusView(i)));
 buttons(bar,tr('Vergleich','Compare')+' ×',()=>focusView(-1));
 function focusView(i,initial=false){
  const prev=shown;
  if(i===prev)return;
  const origin=prev===-1?i:prev;
  const f=frames[origin],fraction=page(f).scrollY/Math.max(1,limit(f));
  const heading=initial?null:marks.map(key=>f.contentDocument.getElementById(key))
   .find(el=>el&&Math.abs(el.getBoundingClientRect().top)<48);
  const oldTop=heading?.getBoundingClientRect().top;
  const oldWidth=page(f).innerWidth,oldY=page(f).scrollY;
  shown=i;active=i<0?origin:i;
  split.classList.toggle('single',i!==-1);
  frames.forEach((frame,k)=>{
   const hidden=i!==-1&&k!==i;
   frame.parentElement.classList.toggle('covered',hidden);
   frame.parentElement.inert=hidden;
   tabs[k].setAttribute('aria-pressed',String(i===k));
  });
  if((i===-1||prev===-1)&&!initial){
   const w=page(f);
   const target=heading?heading.getBoundingClientRect().top+w.scrollY-oldTop:
    w.innerWidth===oldWidth?oldY:fraction*limit(f);
   w.scrollTo({top:target,behavior:'instant'});
  }
  if(!initial&&(linked||i!==-1))transfer(f,frames[1-origin]);
  if(!initial)(i===-1?open[origin]:tabs[i]).focus({preventScroll:true});
  const u=new URL(location.href);
  if(i===-1)u.searchParams.delete('view');else u.searchParams.set('view',String(i+1));
  history.replaceState(null,'',u);
 }
 function escapeFocus(e){
  if(e.key==='Escape'&&shown!==-1)focusView(-1);
 }
 document.addEventListener('keydown',escapeFocus);
 const initial=new URL(location.href).searchParams.get('view');
 if(initial==='1'||initial==='2')focusView(Number(initial)-1,true);
 frames.forEach((f,i)=>{
  const init=()=>listen(f,i);
  if(f.contentDocument?.readyState==='complete'&&f.contentWindow.location.href!=='about:blank')init();
  else f.addEventListener('load',init,{once:true});
 });
}else if(framed){
 document.addEventListener('click',e=>{
  const a=e.target.closest('a');
  if(!a||a.hasAttribute('download')||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||e.button!==0||a.origin!==location.origin||!a.pathname.startsWith(root.pathname))return;
  const path=a.pathname.slice(root.pathname.length).replace(/^v2\//,'');
  if(!/^(en\/)?(dfm\/)?$/.test(path))return;
  e.preventDefault();
  const url=new URL('vergleich/'+path,root);
  const view=new URL(window.parent.location.href).searchParams.get('view');
  if(view==='1'||view==='2')url.searchParams.set('view',view);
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
