import {readFile,writeFile,rename} from 'node:fs/promises';
import {escapeHtml as e} from './content.mjs';
import {randomUUID} from 'node:crypto';
import {createRequire} from 'node:module';
import {clubOffers} from './commercial.mjs';
const imported=createRequire(import.meta.url)('./club-import.json');

export const clubs=[
 {slug:'judoschule-bonn',name:'Judoschule Bonn e.V.',city:'Bonn',sport:'Judo',website:'https://judoschulebonn.de/'},
 {slug:'sturmvogel-bonn',name:'RSC Sturmvogel Bonn e.V.',city:'Bonn',sport:'Radsport / Cycling',website:'https://www.sturmvogel.de/'},
 {slug:'radsportfreunde-bonn-duisdorf',name:'Radsportfreunde 1936 Bonn-Duisdorf e.V.',city:'Bonn',sport:'Kunstrad / Artistic cycling',website:'https://www.rsf-duisdorf.de/'},
 {slug:'kanu-club-delphin-siegburg',name:'Kanu-Club Delphin Siegburg 1958 e.V.',city:'Siegburg',sport:'Kanu / Canoeing',website:'https://www.kcd-siegburg.de/'},
 {slug:'polizei-sport-verein-siegburg',name:'Polizei-Sport-Verein Siegburg 1976 e.V.',city:'Siegburg',sport:'Sportverein / Sports club',website:'https://psv-siegburg.de/blog/'},
 ...imported
];
const stateFile=new URL('./club-profile-state.json',import.meta.url);
export async function profileState(){
 try{const parsed=JSON.parse(await readFile(stateFile,'utf8'));if(!parsed||typeof parsed!=='object'||Array.isArray(parsed))throw Error('Invalid profile state');return parsed;}
 catch(error){if(error.code==='ENOENT')return {};throw error;}
}
let stateQueue=Promise.resolve();
export async function setProfileState(slug,status,evidence){
 const next=stateQueue.then(async()=>{
  if(!clubs.some(x=>x.slug===slug)||!['claimed','removed'].includes(status)||typeof evidence!=='string'||evidence.trim().length<8||evidence.length>500)throw Error('Invalid profile decision');
  const state=await profileState();if(state[slug]?.status==='removed')throw Error('Removed profiles cannot be reactivated');state[slug]={status,evidence:evidence.trim(),updated:new Date().toISOString()};
  const tmp=new URL('./.profile-state-'+randomUUID()+'.tmp',import.meta.url);
  await writeFile(tmp,JSON.stringify(state,null,2),{mode:0o600,flag:'wx'});await rename(tmp,stateFile);
 });
 stateQueue=next.catch(()=>{});return next;
}
const styles='body{margin:0;background:#f5f4ed;color:#172e29;font:16px/1.6 system-ui,sans-serif}a{color:#204a3b}header,main{max-width:1000px;margin:auto;padding:20px}header{display:flex;justify-content:space-between;align-items:center}h1{font-size:clamp(34px,5vw,52px);line-height:1.1}article,form{background:white;border:1px solid #d5dbd2;padding:22px;margin:16px 0}article h2{margin:4px 0}label{display:block;font-weight:650;margin:14px 0}input,textarea,select{display:block;box-sizing:border-box;width:100%;padding:10px;font:inherit;border:1px solid #81948a;background:white}button{background:#204a3b;color:white;border:0;padding:13px 20px;font:inherit;cursor:pointer}.badge{display:inline-block;background:#e6eadb;padding:3px 9px;font-size:13px}.trap{position:absolute;left:-10000px}.test{background:#ffed9c;text-align:center;padding:12px}';
const wrapper=(title,body,staging,lang='de')=>`<!doctype html><html lang="${lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>${e(title)} | RunYourEvent</title><style>${styles}</style></head><body>${staging?'<div class="test">TESTSEITE – bitte keine echten Anfragen senden</div>':''}<header><a href="${lang==='en'?'/':'/de/'}">RunYourEvent</a><a href="${lang==='en'?'/clubs':'/de/vereine'}">${lang==='en'?'For clubs':'Für Vereine'}</a></header><main><h1>${e(title)}</h1>${body}</main></body></html>`;
const sportRules=[['Badminton',/badminton/i],['Basketball',/basketball/i],['Fußball',/fußball|fussball/i],['Golf',/golf/i],['Handball',/handball/i],['Hockey',/hockey/i],['Judo',/judo/i],['Kanu',/kanu|canoe/i],['Radsport',/radsport|kunstrad|cycling/i],['Reitsport',/reit(?:er|sport|verein|club|schule|stall)|fahrverein/i],['Rudern',/ruder[- ]?(?:club|verein|sport|gesellschaft)/i],['Schießen',/schützen|schuetzen|sportschütz|sportschuetz|schießsport/i],['Schwimmen',/schwimm/i],['Segeln',/segel/i],['Tanzen',/tanz/i],['Tauchen',/tauch/i],['Tennis',/tennis/i],['Tischtennis',/tischtennis/i],['Volleyball',/volleyball/i]];
function sportsFor(c){const text=c.name+' '+c.sport;return sportRules.filter(([name,re])=>re.test(text)&&!(name==='Tennis'&&/tischtennis/i.test(text)&&!/\btennis/i.test(text))).map(([name])=>name);}
const fold=s=>String(s||'').toLocaleLowerCase('de');
const cityAliases={'ahlen':'Ahlen','47495 rheinberg':'Rheinberg','bergneustad':'Bergneustadt','dortsten':'Dorsten','drensteinfuirt':'Drensteinfurt','duisbug':'Duisburg','dusiburg':'Duisburg','erfttadt':'Erftstadt','herrdecke':'Herdecke'};
const cityLabel=c=>cityAliases[fold(c)]||c;
export async function directoryPage(staging=false,params=new URLSearchParams()){
 const lang=params.get('lang')==='en'?'en':'de',en=lang==='en',langQuery=en?'?lang=en':'',suffix=en?'&amp;lang=en':'';
 const state=await profileState(),available=clubs.filter(c=>state[c.slug]?.status!=='removed');
 const cities=[...new Set(available.map(c=>cityLabel(c.city)))].sort((a,b)=>a.localeCompare(b,'de'));
 const city=String(params.get('city')||'').trim().slice(0,100),sport=String(params.get('sport')||'').trim().slice(0,100),name=String(params.get('name')||'').trim().slice(0,100),q=String(params.get('q')||'').trim().slice(0,100);
 const matching=available.filter(c=>(!city||fold(cityLabel(c.city))===fold(city))&&(!sport||(sport==='unknown'?sportsFor(c).length===0:sportsFor(c).includes(sport)))&&(!name||fold(c.name).includes(fold(name)))&&(!q||fold(c.name+' '+cityLabel(c.city)).includes(fold(q))));
 const totalPages=Math.max(1,Math.ceil(matching.length/30)),requested=Number.parseInt(params.get('page')||'1',10),page=Math.max(1,Math.min(totalPages,Number.isFinite(requested)?requested:1));
 const cards=matching.slice((page-1)*30,page*30).map(c=>`<article><span class="badge">${state[c.slug]?.status==='claimed'?(en?'Verified':'Verifiziert'):(en?'Unclaimed':'Nicht beansprucht')}</span><h2><a href="/vereinsprofile/${e(c.slug)}${langQuery}">${e(c.name)}</a></h2><p>${e(cityLabel(c.city))} · ${e(sportsFor(c).join(', ')||(en?'Sport not specified':'Sportart nicht angegeben'))}</p><p>${state[c.slug]?.status==='claimed'?'':`<a href="/vereinsprofile/${e(c.slug)}/anfrage?type=claim${suffix}">${en?'Claim this club':'Profil beanspruchen'}</a> · `}<a href="/vereinsprofile/${e(c.slug)}/anfrage?type=offer${suffix}">${en?'Submit a club offer':'Angebot einreichen'}</a></p></article>`).join('');
 const link=n=>{const p=new URLSearchParams({city,sport,name,q,page:String(n)});if(en)p.set('lang','en');return '/vereinsprofile?'+e(p.toString());};
 const nav=`<nav aria-label="${en?'Pages':'Seiten'}">${page>1?`<a href="${link(page-1)}">${en?'Previous':'Zurück'}</a> `:''}${en?'Page':'Seite'} ${page} ${en?'of':'von'} ${totalPages}${page<totalPages?` <a href="${link(page+1)}">${en?'Next':'Weiter'}</a>`:''}</nav>`;
 const option=(value,label,current)=>`<option value="${e(value)}"${value===current?' selected':''}>${e(label)}</option>`;
 const priority=['Köln','Bonn','Siegburg'].filter(c=>cities.includes(c));
 const cityOptions=option('',en?'All towns':'Alle Orte',city)+`<optgroup label="${en?'Initial region':'Unsere Startregion'}">${priority.map(c=>option(c,c,city)).join('')}</optgroup><optgroup label="${en?'Other towns':'Weitere Orte'}">${cities.filter(c=>!priority.includes(c)).map(c=>option(c,c,city)).join('')}</optgroup>`;
 const sportOptions=option('',en?'All sports':'Alle Sportarten',sport)+sportRules.map(([s])=>option(s,s,sport)).join('')+option('unknown',en?'Sport not specified':'Sportart nicht angegeben',sport);
 return wrapper(en?'Sports clubs in NRW':'Sportvereine in NRW',`<p>${en?'Find a club near you. Clubs can claim their listing or submit an offer in two minutes, free of charge.':'Finden Sie Vereine in Ihrer Nähe. Vereinsprofile beanspruchen oder Angebote in zwei Minuten kostenlos einreichen.'}</p><p><a href="${en?'/clubs':'/de/vereine'}">${en?'Club not listed? Submit your listing and offer':'Verein nicht gefunden? Profil und Angebot einreichen'} →</a></p><form method="get">${en?'<input type="hidden" name="lang" value="en">':''}<label>${en?'City':'Ort'}<select name="city">${cityOptions}</select></label><label>${en?'Sport':'Sportart'}<select name="sport">${sportOptions}</select></label><label>${en?'Club name':'Vereinsname'}<input name="name" value="${e(name||q)}" maxlength="100"></label><button>${en?'Find clubs':'Vereine finden'}</button> <a href="/vereinsprofile${langQuery}">${en?'Clear filters':'Filter zurücksetzen'}</a></form><p>${matching.length} ${en?'clubs':'Vereine'}</p>${nav}${cards}${nav}<p>${en?'Sport disciplines are inferred from the club name where possible.':'Sportarten werden, soweit möglich, aus dem Vereinsnamen zugeordnet.'}</p><p>${en?'Some listings are based on the':'Ein Teil der Einträge basiert auf dem'} <a href="https://www.sportland.nrw/moderne-sportstaette-2022">Landesprogramm Moderne Sportstätte 2022</a>, ${en?'April 2025':'Stand April 2025'}.</p>`,staging,lang);
}
export async function profilePage(slug,staging=false,lang='de'){
 const en=lang==='en',suffix=en?'&amp;lang=en':'',langQuery=en?'?lang=en':'';
 const c=clubs.find(x=>x.slug===slug),state=await profileState();if(!c||state[slug]?.status==='removed')return null;
 const badge=state[slug]?.status==='claimed'?(en?'Verified':'Verifiziert'):(en?'Unclaimed':'Nicht beansprucht');
 const claim=state[slug]?.status==='claimed'?'':`<p><a href="/vereinsprofile/${e(slug)}/anfrage?type=claim${suffix}">${en?'Claim this club listing':'Dieses Vereinsprofil beanspruchen'}</a></p>`;
 const website=c.website?`<p><a href="${e(c.website)}" rel="noopener noreferrer">${en?'Club website':'Website des Vereins'}</a></p>`:'';
 const source=c.source?`<p>${en?'Source:':'Quelle:'} <a href="https://www.sportland.nrw/moderne-sportstaette-2022">Landesprogramm Moderne Sportstätte 2022</a>, ${en?'April 2025':'Stand April 2025'}.</p>`:'';
 return wrapper(c.name,`<p><span class="badge">${badge}</span></p><p>${e(cityLabel(c.city))} · ${e(sportsFor(c).join(', ')||(en?'Sport not specified':'Sportart nicht angegeben'))}</p>${website}${source}${claim}<p><a href="/vereinsprofile/${e(slug)}/anfrage?type=offer${suffix}">${en?'Submit a club offer':'Vereinsangebot einreichen'}</a></p><p>${en?'Listing and receiving corporate bookings is 100% free for clubs.':'Eintrag und Erhalt von Firmenbuchungen sind für Sportvereine zu 100 % kostenlos.'}</p><p><a href="/vereinsprofile/${e(slug)}/anfrage?type=remove${suffix}">${en?'Request correction or removal':'Korrektur oder Entfernung anfragen'}</a></p><p><a href="/vereinsprofile${langQuery}">${en?'All clubs':'Alle Vereine'}</a></p>`,staging,lang);
}
export async function profileRequestPage(slug,type,message='',staging=false,lang='de'){
 const en=lang==='en';
 const c=clubs.find(x=>x.slug===slug),state=await profileState();if(!c||state[slug]?.status==='removed'||!['claim','remove','offer'].includes(type)||(type==='claim'&&state[slug]?.status==='claimed'))return null;
 const title=type==='claim'?(en?'Claim club listing':'Vereinsprofil beanspruchen'):type==='offer'?(en?'Submit your club offer in 2 minutes':'Vereinsangebot in 2 Minuten einreichen'):(en?'Request correction or removal':'Korrektur oder Entfernung anfragen');
 const notice=message==='sent'?`<p role="status">${en?'Thank you. We will verify your request.':'Vielen Dank. Wir prüfen Ihre Anfrage.'}</p>`:message?`<p role="status">${en?'Please check your information and try again.':'Bitte prüfen Sie Ihre Angaben und versuchen Sie es erneut.'}</p>`:'';
 const offer=type==='offer'?`<label>${en?'Sport disciplines':'Sportarten'} *<input name="sport_disciplines" maxlength="180" value="${e(sportsFor(c).join(', '))}" required></label><label>${en?'What would you like to offer?':'Was möchten Sie anbieten?'} *<select name="offer_type" required><option value="">${en?'Select':'Bitte wählen'}</option>${Object.entries(clubOffers).map(([k,v])=>`<option value="${k}">${e(v[lang])}</option>`).join('')}</select></label>`:'';
 return wrapper(title,`<p>${e(c.name)} · ${e(c.city)}</p><p>${en?'We verify your authority through an independent club contact before claiming or publishing an offer. Listing and receiving corporate bookings are free.':'Wir prüfen Ihre Berechtigung über einen unabhängigen Vereinskontakt, bevor ein Profil beansprucht oder ein Angebot veröffentlicht wird. Eintrag und Erhalt von Firmenbuchungen sind kostenlos.'}</p>${notice}<form method="post" action="/enquiry"><input type="hidden" name="kind" value="club"><input type="hidden" name="lang" value="${lang}"><input type="hidden" name="source" value="directory-request"><input type="hidden" name="profile_slug" value="${e(slug)}"><input type="hidden" name="request_type" value="${e(type)}"><input type="hidden" name="organization" value="${e(c.name)}"><input type="hidden" name="region" value="${e(c.city)}">${offer}<label>${en?'Your name':'Ihr Name'} *<input name="contact_name" maxlength="150" required></label><label>${en?'Your email address':'Ihre E-Mail-Adresse'} *<input type="email" name="email" maxlength="254" required></label><label>${type==='offer'?(en?'Short description (optional)':'Kurze Beschreibung (optional)'):(en?'Your role at the club and your request *':'Ihre Funktion im Verein und Ihre Anfrage *')}<textarea name="details" maxlength="${type==='offer'?1900:1500}"${type==='offer'?'':' required'}></textarea></label><div class="trap" aria-hidden="true"><label>Website<input name="website" tabindex="-1" autocomplete="off"></label></div><p><a href="${en?'/#privacy':'/de/#privacy'}">${en?'Privacy notice':'Datenschutzhinweise'}</a></p><button>${en?'Send request':'Anfrage senden'}</button></form>`,staging,lang);
}
