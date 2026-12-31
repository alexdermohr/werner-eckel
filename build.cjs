// Generate standalone HTML. No WordPress data is read.
(function build(){
const fs=require('node:fs');
require('./art.cjs');
const path=(v,en,dfm)=>(v===2?'v2/':v===3?'vergleich/':'')+(en?'en/':'')+(dfm?'dfm/':'');
for(const v of [1,2,3])for(const en of [false,true])for(const dfm of [false,true]){
 const here=path(v,en,dfm),root='../'.repeat(here.split('/').length-1)||'./';
 const to=(ver=v,lang=en,product=dfm)=>root+path(ver,lang,product);
 const t=(de,eng)=>en?eng:de, home=to(v,en,false),product=to(v,en,true),comparison=v===3;
 const title=t('Digitale Flussmesser','Digital fluxmeters'),start=t('Startseite','Home'),contact=t('Kontakt','Contact');
 const current=x=>x?' aria-current="page"':'';
 const tabs=[1,2,3].map(i=>`<a data-mode="${i}" href="${to(i)}"${current(i===v)}>${i===3?`<svg viewBox="0 0 18 16" aria-hidden="true"><rect x="1" y="1" width="16" height="14" rx="2"/><path d="M9 1v14"/></svg>${t('Vergleich','Compare')}`:'Version '+i}</a>`).join('');
 const langue=`<div class="langs"><b>${en?'EN':'DE'}</b><span>/</span><a class="translate" href="${to(v,!en)}" hreflang="${en?'de':'en'}" lang="${en?'de':'en'}">${en?'DE':'EN'}</a></div>`;
 const bar=`<div class="switchbar"><div class="stamp"><span></span><b class="long">${t('Designstudie','Design study')}</b><b class="short">${t('Entwurf','Study')}</b></div><div class="modes" role="navigation" aria-label="${t('Entwurf wählen','Select design')}">${tabs}</div><a class="wp-start" href="https://playground.wordpress.net/?mode=seamless&amp;storage=temp&amp;blueprint-url=https://alexdermohr.github.io/werner-eckel/redaktion.zip" target="_blank" rel="noopener noreferrer" title="${t('WordPress-Backend in eigener Testkopie ausprobieren','Try the WordPress editor in a new copy')}"><span>WordPress</span> ${t('ausprobieren','demo')} ↗</a></div>`;
 const logo=`<a class="brand" href="${home}" aria-label="Eckel · ${start}"><svg width="58" height="58" viewBox="0 0 64 64" fill="none" aria-hidden="true"><path d="M1 32H63M32 1V63" stroke="currentColor" stroke-dasharray="3 2"/><path d="M7 7H57V57H7Z" stroke="currentColor" stroke-width="2.5"/><path d="${v===1?'M7 46 46 7H57V18L18 57H7Z':'M7 57 20 27 57 7 44 37Z'}" fill="currentColor"/><circle cx="32" cy="32" r="3" fill="white"/></svg><span>ECKEL<small>${t('Magnetmesstechnik','Magnetic measurement')}${v===2?` <em>· ${t('Magnetfelder · Weicheisen · Weichferrit · Hartferrit · Seltene Erden','Magnetic fields · Soft iron · Soft ferrites · Hard ferrites · Rare earths')}</em>`:''}</small></span></a>`;
 const nav=`<header><div class="mast wrap row">${logo}${v===1?langue:''}</div>
 <nav aria-label="${t('Hauptmenü','Main menu')}"><div class="wrap row">
 <a href="${home}"${current(!dfm)}>${start}</a>
 ${v===2?`<a class="range" href="${home}#produkte">${t('Produkte','Products')}</a>`:''}
 <a href="${product}"${current(dfm)}>${t('Flussmesser','Fluxmeters')}</a>
 <a class="dl" href="${product}#download">Downloads</a><a href="#kontakt">${contact}</a>
 ${v===2?langue:''}</div></nav></header>`;
 const image=(file,alt,w,h)=>`<img src="${root}assets/${file}.svg" alt="${alt}" width="${w}" height="${h}">`;
 const device=image('device',t('Flussmesser, schematisch','Illustration of a fluxmeter'),760,395), coil=image('coil',t('Messspule mit Magnet','Measuring coil with magnet'),640,360);
 const intro=t('Von der einzelnen Messung im Labor bis zur Prüfung in der Fertigung. Entdecken Sie unsere digitalen Flussmesser für Permanentmagnete.','From individual measurements in the lab to production testing. Explore our digital fluxmeters for permanent magnets.');
 const summary=t('Zwei Modelle für die Messung des magnetischen Flusses. Lernen Sie das Messprinzip und die Unterschiede kennen.','Two models for measuring magnetic flux. Discover how they work and compare the models.');
 const models=t('Modelle vergleichen','Compare models'),principle=t('Bewegt sich ein Magnet aus einer Messspule, entsteht eine elektrische Spannung. Der Flussmesser erfasst den Spannungsverlauf und integriert ihn über die Zeit. So lässt sich die Änderung des magnetischen Flusses bestimmen.','Moving a magnet out of a measuring coil induces a voltage. The fluxmeter samples the signal and integrates it over time to determine the change in magnetic flux.');
 const m1=t('Für die Serienprüfung von Magnetsegmenten und Lautsprechermagneten. Einstellbare Grenzwerte unterstützen die Sortierung in der Fertigung.','For production testing of magnet segments and loudspeaker magnets. Adjustable limits support sorting on the production line.');
 const m2=t('Für kleine magnetische Flüsse. Vier Messbereiche erlauben eine feinere Auflösung. Bei hoher Auflösung ist ein störungsarmer Messplatz besonders wichtig.','For small magnetic flux values. Four ranges provide finer resolution. A low-noise test environment is particularly important at high resolution.');
 const jumps=`<a href="#modelle">${models} ↓</a> <a href="#download">${t('Zum Download','Download')} ↓</a>`;
 const pdf=`<div class="wp-block-file"><span>DFM 1 &amp; DFM 2 · ${t('Muster','Sample')} (PDF)</span><a class="wp-block-file__button" href="${root}assets/DFM-${en?'EN':'DE'}.pdf" download>${t('PDF herunterladen','Download PDF')}</a></div>`;
 const docs=`<h2${v===1?' id="download"':''}>${t('Unterlagen','Documentation')}</h2>${pdf}`;
 const v1home=`<section class="hero wrap"><div class="intro"><div class="kicker">${t('Magnetmesstechnik','Magnetic measurement')}</div>
 <h1>${t('Magnetismus präzise messen','Measuring magnetic flux')}<i>.</i></h1><p>${intro}</p>
 <a class="primary" href="${product}">${t('Flussmesser entdecken','Explore fluxmeters')} <span>→</span></a></div>
 <figure class="world">${image('map','',1000,403)}</figure></section>
 <section class="spot wrap" id="produkte"><div class="instrument">${device}<small>${t('Schematische Darstellung','Illustration')}</small></div>
 <div class="copy"><div class="kicker">${title}</div><h2>DFM 1 &amp; DFM 2</h2><p>${summary}</p>
 <a class="link" href="${product}#modelle">${t('Zu den Modellen','View models')} →</a></div></section>`;
 const v1dfm=`<section class="banner"><div class="wrap"><div><div class="kicker">DFM 1 &amp; DFM 2</div><h1>${title}</h1>${jumps}</div>${device}</div></section>
 <article class="wrap details"><figure class="wp-block-image">${coil}</figure>
 <h2>${t('Das Messprinzip','How it works')}</h2><p>${principle}</p>
 <h2 id="modelle">${t('Die Modelle im Überblick','Model overview')}</h2>
 <h3>DFM 1</h3><p>${m1}</p><h3>DFM 2</h3><p>${m2}</p>${docs}</article>`;
 const v2home=`<section class="hero wrap"><h1>${t('Präzision in der Magnetmesstechnik','Precision in magnetic measurement')}</h1>
 <div class="world">${image('globe','',1000,403)}<div class="claim"><p>${t('Vom Werkstoff bis zum fertigen Magneten.','From material samples to finished magnets.')}</p></div></div>
 <p class="slot-intro">${t('Wie verläuft die Hysteresekurve eines Werkstoffs? Wie groß ist der magnetische Fluss eines Bauteils? Für beide Messaufgaben entwickelt ECKEL Geräte für Labor und Fertigung.','What does the hysteresis curve of a material look like? How much magnetic flux does a component produce? ECKEL designs instruments for both tasks in the lab and on the production line.')}</p></section>
 <section class="wrap catalogue" id="produkte"><figure class="slot-lineup">${image('range',t('Messplatz und Flussmesser','Test station and fluxmeter'),1390,368)}</figure>
 <div class="pair"><article><h2>Robograph RE</h2><figure>${image('station',t('Messjoch mit Rechner','Yoke and computer'),1000,460)}</figure>
 <p>${t('Der Robograph RE zeichnet Hysterese- und Entmagnetisierungskurven hartmagnetischer Werkstoffe auf.','The Robograph RE records hysteresis and demagnetisation curves of hard magnetic materials.')}</p></article>
 <article><h2>${t('Robograph-Messeinsätze','Robograph test inserts')}</h2><figure>${image('insert',t('Messeinsatz mit Magnetsegmenten','Test insert with magnet segments'),750,350)}</figure>
 <p>${t('Der Messeinsatz hält das Magnetsegment in der vorgesehenen Position im Messjoch. Für die Auswahl sind Form und Abmessungen der Probe wichtig.','The insert holds the magnet segment in position in the yoke. Select it to suit the shape and dimensions of the sample.')}</p></article></div>
 <article class="focus">${device}<div><h2>${title}</h2><p>${t('DFM 1 und DFM 2 messen den magnetischen Fluss von Permanentmagneten.','DFM 1 and DFM 2 measure the magnetic flux of permanent magnets.')}</p>
 <a class="primary" href="${product}">${t('DFM 1 &amp; DFM 2 vergleichen','Compare DFM 1 &amp; DFM 2')} →</a></div></article></section>`;
 const v2dfm=`<section class="banner"><div class="wrap"><div class="label">DFM 1 &amp; DFM 2</div>
 <h1>${title}</h1><p class="slot-lead">${t('Den magnetischen Fluss von Permanentmagneten messen – vom kleinen Einzelteil bis zur laufenden Serie.','Measure the magnetic flux of permanent magnets, from small individual parts to production runs.')}</p>
 <div class="actions">${jumps}</div></div></section>
 <div class="wrap details"><section><h2>${t('Wie wird der magnetische Fluss gemessen?','How is magnetic flux measured?')}</h2><div class="how">${coil}<p>${principle}</p></div></section>
 <section id="modelle"><h2>${t('DFM 1 und DFM 2 im Vergleich','DFM 1 and DFM 2 compared')}</h2>
 <div class="pair"><article><h3>DFM 1</h3><figure>${image('segments',t('Prüfplatz für Magnetsegmente','Magnet segment test station'),760,475)}</figure><p>${m1}</p></article>
 <article><h3>DFM 2</h3><figure>${image('discs',t('Messspule und kleine Magnete','Coil and small magnets'),760,475)}</figure><p>${m2}</p></article></div>
 <div class="wp-block-table"><table><thead><tr><th scope="col">${t('Merkmal','Feature')}</th><th scope="col">DFM 1</th><th scope="col">DFM 2</th></tr></thead><tbody>
 <tr><th scope="row">${t('Einsatz','Use')}</th><td>${t('Serienprüfung','Production testing')}</td><td>${t('Kleine Flüsse','Low flux')}</td></tr>
 <tr><th scope="row">${t('Prüflinge','Samples')}</th><td>${t('Magnetsegmente','Magnet segments')}</td><td>${t('Kleine Magnete','Small magnets')}</td></tr>
 <tr><th scope="row">${t('Schwerpunkt','Focus')}</th><td>${t('Sortierung nach Grenzwerten','Sorting by threshold')}</td><td>${t('Hohe Auflösung','High resolution')}</td></tr></tbody></table></div>
 <p class="slot-source">${t('Beispielhafte Zuordnung für den Layoutvergleich. Keine verbindlichen Gerätedaten.','Examples for layout review only. Not a product specification.')}</p></section>
 <section id="download">${docs}</section></div>`;
 const footer=`<footer id="kontakt"><div class="wrap row"><div>${v===1?`<div class="kicker">${contact}</div><h2>${t('Fragen zur Messaufgabe?','A measurement question?')}</h2>`:`<strong>ECKEL</strong><br>${t('Magnetmesstechnik','Magnetic measurement')}`}</div>
 <div class="contact"><span>${t('Kontakt im Entwurf','Contact preview')}</span><br><a href="${root}assets/${en?'Enquiry':'Anfrage'}.txt" download>${t('Anfragevorlage laden','Download enquiry template')} ↓</a></div>
 <div class="meta"><a href="${product}#download">Downloads</a><br><a href="${home}">${start} ↑</a></div></div>
 <div class="wrap disclaimer">${t('Unverbindliche Designstudie · Schematische Abbildungen und Mustertexte. Keine offizielle Herstellerseite. Kein Versand von Anfragen.','Design study · Illustrations and sample copy. Not an official manufacturer website. No enquiries are sent.')}</div></footer>`;
 const side=v===2?`<aside aria-label="${t('Schnellzugriff','Shortcuts')}"><a href="#kontakt" aria-label="${contact}"><svg viewBox="0 0 24 24"><path d="M2 5h20v14H2zM2 5l10 8L22 5"/></svg></a><button type="button" class="print" aria-label="${t('Drucken','Print')}"><svg viewBox="0 0 24 24"><path d="M6 9V3h12v6M6 17H2V9h20v8h-4M6 14h12v7H6zM17 11.5h2"/></svg></button></aside>`:'';
 const split=`<main id="inhalt"><h1 class="sr">${t('Direktvergleich','Side by side')}</h1>
 <div class="choices"><a href="${home}"${current(!dfm)}>${start}</a><a href="${product}"${current(dfm)}>DFM 1 &amp; 2</a>${langue}</div>
 <div class="windows">${[1,2].map(n=>`<section><a class="expand" href="${to(n)}">Version ${n} ↗</a><iframe title="Version ${n} · ${dfm?title:start}" src="${to(n)}"></iframe></section>`).join('')}</div></main>`;
 const html=`<!doctype html>
<html lang="${en?'en':'de'}"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex,nofollow,noarchive"><meta name="referrer" content="no-referrer">
<meta http-equiv="Content-Security-Policy" content="default-src 'self'; connect-src 'none'; form-action 'none'; object-src 'none'; base-uri 'none'">
<title>Eckel · ${dfm?title:start} · ${comparison?t('Vergleich','Comparison'):'Version '+v} · ${t('Entwurf','Study')}</title>
<link rel="icon" href="${root}assets/mark.svg">
${comparison?'':`<link rel="stylesheet" href="${root}assets/${v===1?'style':'v2'}.css">`}
<link rel="stylesheet" href="${root}assets/preview.css">
<script src="${root}assets/preview.js" defer></script></head>
<body class="${comparison?'split':'v'+v}" data-compare="${to(3)}"><a class="skip" href="#inhalt">${t('Zum Inhalt','Skip to content')}</a>${bar}
${comparison?split:nav+side+'<main id="inhalt">'+(v===1?(dfm?v1dfm:v1home):(dfm?v2dfm:v2home))+'</main>'+footer}
</body></html>`;
 fs.mkdirSync('docs/'+here,{recursive:true});fs.writeFileSync('docs/'+here+'index.html',html.replace(/[ \t]+$/gm,''));
}})();
