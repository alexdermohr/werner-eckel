// Original vector studies, illustrative only.
(function art(){
const fs=require('node:fs');
const out='docs/assets/';
const device=fs.readFileSync(out+'device.svg','utf8').trim();
const steel=`<defs>
<linearGradient id="steel"><stop stop-color="#6c8196"/><stop offset=".14" stop-color="#d4e1e9"/><stop offset=".32" stop-color="#f8fcff"/><stop offset=".69" stop-color="#9caec0"/><stop offset=".9" stop-color="#52677a"/><stop offset="1" stop-color="#8ca1b4"/></linearGradient>
<linearGradient id="case" x1="0" x2=".28" y1="0" y2="1"><stop stop-color="#f5faff"/><stop offset="1" stop-color="#b6c8d6"/></linearGradient>
<linearGradient id="iron"><stop stop-color="#0b2137"/><stop offset=".3" stop-color="#415d73"/><stop offset=".7" stop-color="#253f54"/><stop offset="1" stop-color="#101e2b"/></linearGradient>
<linearGradient id="wire"><stop stop-color="#913612"/><stop offset=".25" stop-color="#fdad4f"/><stop offset=".46" stop-color="#ffce88"/><stop offset=".8" stop-color="#df6211"/><stop offset="1" stop-color="#9c3504"/></linearGradient>
<radialGradient id="shade"><stop stop-color="#072c50" stop-opacity=".29"/><stop offset="1" stop-color="#072c50" stop-opacity="0"/></radialGradient>
</defs>`;
const group=(x,y,k,s)=>`<g transform="translate(${x} ${y}) scale(${k})">${s}</g>`;
const repeat=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
const shadow=(x,y,w,h)=>`<ellipse cx="${x}" cy="${y}" rx="${w}" ry="${h}" fill="url(#shade)"/>`;
const cylinder=(x,y,w,h,r,c='steel',top='#c9d7e3')=>`<path d="M${x-w} ${y}v${h}a${w} ${r} 0 0 0 ${w*2} 0v-${h}" fill="url(#${c})"/><ellipse cx="${x}" cy="${y}" rx="${w}" ry="${r}" fill="${top}"/>`;
const coil=shadow(125,261,123,25)+cylinder(125,220,104,24,29,'iron','#5d7084')+cylinder(125,85,78,129,24,'wire')+repeat(21,i=>`<path d="M47 ${89+i*6}a78 23 0 0 0 156 0" fill="none" stroke="#743408" stroke-opacity=".42" stroke-width="1.8"/>`)+cylinder(125,53,102,25,30,'iron','#63788a')+cylinder(125,49,66,8,20)+`<ellipse cx="125" cy="49" rx="45" ry="14" fill="#15293c"/><ellipse cx="125" cy="51" rx="38" ry="11" fill="#0c1a28"/>`;
const rig=shadow(130,311,138,20)+`<path d="M14 284l44-33h178l18 30-45 33H14Z" fill="#637f97"/><path d="M14 284h195v30H14Z" fill="url(#case)"/><path d="M209 284l45-29v26l-45 33Z" fill="#4a637b"/>`+cylinder(135,258,94,12,17,'iron')+cylinder(136,169,73,78,18,'iron','#516a7c')+cylinder(136,145,30,18,8)+cylinder(136,66,74,63,18,'iron','#627489')+cylinder(136,18,12,45,5)+cylinder(136,15,37,8,8,'iron')+`<path d="M51 272V56H84M219 252V51H183" stroke="url(#steel)" stroke-width="14" fill="none"/><path d="M48 154H208" stroke="#e37410" stroke-width="4"/><circle cx="40" cy="299" r="6" fill="#0e4377"/><circle cx="60" cy="299" r="6" fill="#d55c13"/>`;
const screen=shadow(164,262,167,18)+`<path d="M142 166h43v76l48 7v7H96v-7l46-7Z" fill="url(#iron)"/><rect x="7" y="13" width="320" height="201" rx="9" fill="#16293a"/><rect x="18" y="24" width="298" height="173" fill="#f3f9ff"/><path fill="#144579" d="M18 24H316V42H18Z"/>`+
repeat(10,i=>`<path d="M${40+i*28} 51V187" stroke="#d4e2eb"/>`)+repeat(6,i=>`<path d="M34 ${57+i*24}H301" stroke="#d4e2eb"/>`)+`<path d="M35 119H300M167 50V188" stroke="#8195a8"/><path d="M38 177C132 176 135 166 150 102S217 59 297 56" fill="none" stroke="#0f5896" stroke-width="4"/><path d="M38 177C113 174 172 202 189 135S228 57 297 56" fill="none" stroke="#e27712" stroke-width="4"/>`;
const unit=`<path d="M0 26L44 0H323L280 26Z" fill="#dce8f1"/><path d="M280 26L323 0V79L280 100Z" fill="#71899d"/><rect y="26" width="280" height="74" rx="4" fill="url(#case)" stroke="#51708c"/><path d="M0 26h280v6H0ZM0 95h280v5H0Z" fill="#144579"/><text x="20" y="65" font-size="16" fill="#10416a">ECKEL</text><rect x="112" y="47" width="102" height="25" fill="#17344f"/><circle cx="252" cy="60" r="11" fill="#152c42"/><circle cx="252" cy="60" r="7" fill="#ed7811"/>`;
const setup=group(14,0,1,rig)+shadow(427,317,178,15)+group(287,210,1,unit)+group(287,126,1,unit)+group(617,50,1,screen);
const meter=(x,y,width,model='')=>device.replace('<svg ',`<svg x="${x}" y="${y}" width="${width}" height="${width*395/760}" `).replace('>SERIES<',`>${model||'SERIES'}<`);
const insert=shadow(239,302,215,30)+cylinder(235,258,158,26,34,'iron','#697e8e')+cylinder(235,154,117,91,32,'iron','#6b7b8e')+cylinder(235,45,117,74,32,'iron','#7c8f9e')+cylinder(235,39,66,8,18)+`<path d="M271 129l70-14 40 14-69 15Z" fill="#ffb24a"/><path d="M312 144l69-15v12l-69 15Z" fill="#9d4713"/><path d="M271 129l41 15v12l-41-15Z" fill="#d26512"/>`+cylinder(386,55,12,182,6)+cylinder(88,55,12,182,6);
const surface=`<path d="M48 327L330 215H730M90 364L374 252H758" fill="none" stroke="#cddfe9"/>`;
const sample=shadow(44,40,52,10)+`<path d="M0 19Q43 -6 92 14L74 28Q45 13 13 33Z" fill="#8095a7"/><path d="M13 33Q45 13 74 28V40Q45 25 13 45Z" fill="#253b53"/><path d="M74 28L92 14V27L74 40Z" fill="#516b80"/>`;
function save(name,w,h,body){
 fs.writeFileSync(out+name+'.svg',`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}">\n${steel}\n${body}\n</svg>\n`);
}
save('range',1390,368,group(4,20,1,setup)+meter(958,121,430));
save('station',1000,460,group(23,66,1,setup));
save('insert',750,350,group(125,0,1,insert)+group(492,243,1.3,sample)+group(568,273,1.18,sample));
save('segments',760,475,surface+group(43,65,.93,rig)+meter(284,106,452,'1')+repeat(4,i=>group(260+i*100,350-(i%2)*30,.96,sample)));
save('discs',760,475,surface+group(42,95,1,coil)+meter(284,106,452,'2')+repeat(6,i=>group(303+i*66,367-(i%2)*35,1,shadow(5,24,37,13)+cylinder(0,0,26,17,10,'iron','#758da1'))));
})();
