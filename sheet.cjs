(function sheet(){
const {chromium}=require('@playwright/test');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_BIN});
 try{
 for(const lang of ['DE','EN']){
 const t=(de,en)=>lang==='EN'?en:de;
 const page=await browser.newPage();
 const fig=require('node:fs').readFileSync('docs/assets/coil.svg').toString('base64');
 await page.setContent(`<!doctype html><html lang="${lang.toLowerCase()}"><head><title>DFM 1 &amp; DFM 2 · ${t('Muster','Sample')}</title><style>
 @page{size:A4;margin:20mm}body{margin:0;font:16px/1.55 Arial;color:#123458;border-top:6px solid #ed861b}
 header{display:flex;justify-content:space-between;font-weight:bold;padding:16px 0}
 h1,h2{font-family:Georgia;font-weight:400}h1{font-size:42px;margin:36px 0 8px}h2{font-size:24px;margin:0}
 img{width:380px;display:block;margin:34px auto}section{display:flex;gap:28px}article{width:50%;border-top:2px solid #ee8612;padding-top:14px}
 footer{margin-top:42px;border-top:1px solid #809ab8;padding-top:14px;font-size:13px}</style></head>
 <body><header>ECKEL <span>${t('Designstudie · Musterblatt','Design study · Sample sheet')}</span></header>
 <h1>DFM 1 &amp; DFM 2</h1><h2>${t('Digitale Flussmesser','Digital fluxmeters')}</h2>
 <p>${t('Bewegt sich ein Magnet relativ zu einer Messspule, wird eine Spannung induziert. Aus ihrem zeitlichen Verlauf lässt sich die Änderung des magnetischen Flusses bestimmen.','Moving a magnet relative to a coil induces a voltage. Integrating the voltage over time gives the change in magnetic flux linkage.')}</p>
 <img src="data:image/svg+xml;base64,${fig}" alt="${t('Magnet und Spule','Magnet and coil')}">
 <section><article><h2>DFM 1</h2><p>${t('Beispiel für die Serienprüfung von Magnetsegmenten mit einstellbaren Grenzwerten.','Example for production testing of magnet segments with adjustable thresholds.')}</p></article>
 <article><h2>DFM 2</h2><p>${t('Beispiel für die Messung kleiner magnetischer Flüsse an einem störungsarmen Messplatz.','Example for measuring small magnetic flux values in a low-noise environment.')}</p></article></section>
 <footer>${t('Muster für den Layoutvergleich. Kein Herstellerdatenblatt und keine Betriebsanleitung.','Layout sample only. Not a manufacturer data sheet or operating manual.')}</footer></body></html>`);
 await page.pdf({path:'docs/assets/DFM-'+lang+'.pdf',printBackground:true,preferCSSPageSize:true});
 await page.close();
 }
 }finally{await browser.close()}
})()
})();
