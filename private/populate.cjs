// Initial fixture content for WordPress. Requires an editor tab and the empty seed pages.
module.exports = async function populate(page,ids,assets){
 return page.evaluate(async({ids,assets})=>{
  const {createBlock,serialize}=wp.blocks, lock={move:true,remove:true};
  const b=(name,data)=>createBlock('core/'+name,{...data,lock});
  const h=(content,anchor='',level=2)=>b('heading',{content,anchor:anchor||undefined,level});
  const p=content=>b('paragraph',{content});
  const result=[];
  for(const key of ['de','en','dfm','flux']){
   const en=key==='en'||key==='flux', home=key==='de'||key==='en', t=(a,b)=>en?b:a;
   const [img,file]=await Promise.all(['coil.png','Muster.pdf'].map(n=>wp.apiFetch({path:'/wp/v2/media/'+assets[n][0]})));
   const blocks=home?[p(t('Von der einzelnen Messung im Labor bis zur Prüfung in der Fertigung. Entdecken Sie unsere digitalen Flussmesser für Permanentmagnete.','From individual measurements in the lab to production testing. Explore our digital fluxmeters for permanent magnets.'))]:[
    b('image',{id:img.id,url:img.source_url,alt:t('Messspule mit Magnet, schematisch','Illustration of a measuring coil and magnet'),sizeSlug:'full',linkDestination:'none'}),
    h(t('Das Messprinzip','How it works')),
    p(t('Wird ein Magnet aus einer Messspule bewegt, entsteht eine elektrische Spannung. Der Flussmesser erfasst den Spannungsverlauf und integriert ihn über die Zeit. So lässt sich die Änderung des magnetischen Flusses bestimmen.','Moving a magnet out of a measuring coil induces a voltage. The fluxmeter samples the signal and integrates it over time to determine the change in magnetic flux.')),
    h(t('Die Modelle im Überblick','Model overview'),'modelle'),
    h('DFM 1','dfm-1',3),
    p(t('Der DFM 1 ist für die Qualitätskontrolle von Permanentmagneten konzipiert. Typische Prüflinge sind Magnetsegmente für kleine Motoren oder Lautsprechermagnete.','The DFM 1 is designed for quality control of permanent magnets, including magnet segments for small motors and loudspeaker magnets.')),
    h('DFM 2','dfm-2',3),
    p(t('Beim DFM 2 liegt der Schwerpunkt auf hoher Auflösung für kleinere Magnete. Für die Auswahl sind der erwartete Messbereich und die Störbedingungen am Messplatz entscheidend.','The DFM 2 focuses on high resolution for smaller magnets. The appropriate model depends on the expected measuring range and the environment at the test station.')),
    h(t('Unterlagen','Documentation'),'download'),
    b('file',{id:file.id,href:file.source_url,fileName:t('DFM 1 und DFM 2 · Muster (PDF)','DFM 1 and DFM 2 · Sample (PDF, German)'),displayPreview:false,showDownloadButton:true,downloadButtonText:t('PDF herunterladen','Download PDF')})
   ];
   const id=ids[key],path='/wp/v2/pages/'+id;
   const existing=await wp.apiFetch({path:path+'?context=edit'});
   if(!existing.content.raw.includes('Private Vorschau</p>')) throw Error('Seite bereits bearbeitet: '+key);
   const saved=await wp.apiFetch({path,method:'POST',data:{content:serialize(blocks)}});
   result.push([key,saved.id,saved.link,wp.blocks.parse(saved.content.raw).map(b=>b.isValid)]);
  }
  return result;
 },{ids,assets})
};
