import {readFile,writeFile,rename} from 'node:fs/promises';
import {escapeHtml as e} from './content.mjs';
import {randomUUID} from 'node:crypto';
import {createRequire} from 'node:module';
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
const wrapper=(title,body,staging)=>`<!doctype html><html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>${e(title)} | RunYourEvent</title><style>${styles}</style></head><body>${staging?'<div class="test">TESTSEITE – bitte keine echten Anfragen senden</div>':''}<header><a href="/de/">RunYourEvent</a><a href="/de/vereine">Für Vereine</a></header><main><h1>${e(title)}</h1>${body}</main></body></html>`;
const sportRules=[['Badminton',/badminton/i],['Basketball',/basketball/i],['Fußball',/fußball|fussball/i],['Golf',/golf/i],['Handball',/handball/i],['Hockey',/hockey/i],['Judo',/judo/i],['Kanu',/kanu|canoe/i],['Radsport',/radsport|kunstrad|cycling/i],['Reitsport',/reit(?:er|sport|verein|club|schule|stall)|fahrverein/i],['Rudern',/ruder[- ]?(?:club|verein|sport|gesellschaft)/i],['Schießen',/schützen|schuetzen|sportschütz|sportschuetz|schießsport/i],['Schwimmen',/schwimm/i],['Segeln',/segel/i],['Tanzen',/tanz/i],['Tauchen',/tauch/i],['Tennis',/tennis/i],['Tischtennis',/tischtennis/i],['Volleyball',/volleyball/i]];
function sportsFor(c){const text=c.name+' '+c.sport;return sportRules.filter(([name,re])=>re.test(text)&&!(name==='Tennis'&&/tischtennis/i.test(text)&&!/\btennis/i.test(text))).map(([name])=>name);}
const fold=s=>String(s||'').toLocaleLowerCase('de');
const cityAliases={'ahlen':'Ahlen','47495 rheinberg':'Rheinberg','bergneustad':'Bergneustadt','dortsten':'Dorsten','drensteinfuirt':'Drensteinfurt','duisbug':'Duisburg','dusiburg':'Duisburg','erfttadt':'Erftstadt','herrdecke':'Herdecke'};
const cityLabel=c=>cityAliases[fold(c)]||c;
export async function directoryPage(staging=false,params=new URLSearchParams()){
 const state=await profileState(),available=clubs.filter(c=>state[c.slug]?.status!=='removed');
 const cities=[...new Set(available.map(c=>cityLabel(c.city)))].sort((a,b)=>a.localeCompare(b,'de'));
 const city=String(params.get('city')||'').trim().slice(0,100),sport=String(params.get('sport')||'').trim().slice(0,100),name=String(params.get('name')||'').trim().slice(0,100),q=String(params.get('q')||'').trim().slice(0,100);
 const matching=available.filter(c=>(!city||fold(cityLabel(c.city))===fold(city))&&(!sport||(sport==='unknown'?sportsFor(c).length===0:sportsFor(c).includes(sport)))&&(!name||fold(c.name).includes(fold(name)))&&(!q||fold(c.name+' '+cityLabel(c.city)).includes(fold(q))));
 const totalPages=Math.max(1,Math.ceil(matching.length/30)),requested=Number.parseInt(params.get('page')||'1',10),page=Math.max(1,Math.min(totalPages,Number.isFinite(requested)?requested:1));
 const cards=matching.slice((page-1)*30,page*30).map(c=>`<article><span class="badge">${state[c.slug]?.status==='claimed'?'Verifiziert':'Nicht beansprucht'}</span><h2><a href="/vereinsprofile/${e(c.slug)}">${e(c.name)}</a></h2><p>${e(cityLabel(c.city))} · ${e(sportsFor(c).join(', ')||'Sportart nicht angegeben')}</p></article>`).join('');
 const link=n=>{const p=new URLSearchParams({city,sport,name,q,page:String(n)});return '/vereinsprofile?'+e(p.toString());};
 const nav=`<nav aria-label="Seiten">${page>1?`<a href="${link(page-1)}">Zurück</a> `:''}Seite ${page} von ${totalPages}${page<totalPages?` <a href="${link(page+1)}">Weiter</a>`:''}</nav>`;
 const option=(value,label,current)=>`<option value="${e(value)}"${value===current?' selected':''}>${e(label)}</option>`;
 const priority=['Köln','Bonn','Siegburg'].filter(c=>cities.includes(c));
 const cityOptions=option('','Alle Orte',city)+`<optgroup label="Unsere Startregion">${priority.map(c=>option(c,c,city)).join('')}</optgroup><optgroup label="Weitere Orte">${cities.filter(c=>!priority.includes(c)).map(c=>option(c,c,city)).join('')}</optgroup>`;
 const sportOptions=option('','Alle Sportarten',sport)+sportRules.map(([s])=>option(s,s,sport)).join('')+option('unknown','Sportart nicht angegeben',sport);
 return wrapper('Sportvereine in NRW',`<p>Finden Sie Vereine in Ihrer Nähe.</p><form method="get"><label>Ort<select name="city">${cityOptions}</select></label><label>Sportart<select name="sport">${sportOptions}</select></label><label>Vereinsname<input name="name" value="${e(name||q)}" maxlength="100"></label><button>Vereine finden</button> <a href="/vereinsprofile">Filter zurücksetzen</a></form><p>${matching.length} Vereine</p>${nav}${cards}${nav}<p>Sportarten werden, soweit möglich, aus dem Vereinsnamen zugeordnet.</p><p>Ein Teil der Einträge basiert auf dem <a href="https://www.sportland.nrw/moderne-sportstaette-2022">Landesprogramm Moderne Sportstätte 2022</a>, Stand April 2025.</p>`,staging);
}
export async function profilePage(slug,staging=false){
 const c=clubs.find(x=>x.slug===slug),state=await profileState();if(!c||state[slug]?.status==='removed')return null;
 const badge=state[slug]?.status==='claimed'?'Verifiziert':'Nicht beansprucht';
 const claim=state[slug]?.status==='claimed'?'':`<p><a href="/vereinsprofile/${e(slug)}/anfrage?type=claim">Dieses Vereinsprofil beanspruchen</a></p>`;
 const website=c.website?`<p><a href="${e(c.website)}" rel="noopener noreferrer">Website des Vereins</a></p>`:'';
 const source=c.source?`<p>Quelle: <a href="https://www.sportland.nrw/moderne-sportstaette-2022">Landesprogramm Moderne Sportstätte 2022</a>, Stand April 2025.</p>`:'';
 return wrapper(c.name,`<p><span class="badge">${badge}</span></p><p>${e(cityLabel(c.city))} · ${e(sportsFor(c).join(', ')||'Sportart nicht angegeben')}</p>${website}${source}${claim}<p><a href="/vereinsprofile/${e(slug)}/anfrage?type=remove">Korrektur oder Entfernung anfragen</a></p><p><a href="/vereinsprofile">Alle Vereine</a></p>`,staging);
}
export async function profileRequestPage(slug,type,message='',staging=false){
 const c=clubs.find(x=>x.slug===slug),state=await profileState();if(!c||state[slug]?.status==='removed'||!['claim','remove'].includes(type))return null;
 const title=type==='claim'?'Vereinsprofil beanspruchen':'Korrektur oder Entfernung anfragen';
 const notice=message==='sent'?'<p role="status">Vielen Dank. Wir prüfen Ihre Anfrage.</p>':message?'<p role="status">Bitte prüfen Sie Ihre Angaben und versuchen Sie es erneut.</p>':'';
 return wrapper(title,`<p>${e(c.name)} · ${e(c.city)}</p><p>Wir prüfen Ihre Berechtigung über einen unabhängigen Vereinskontakt, bevor ein Profil beansprucht wird.</p>${notice}<form method="post" action="/enquiry"><input type="hidden" name="kind" value="club"><input type="hidden" name="lang" value="de"><input type="hidden" name="source" value="directory-request"><input type="hidden" name="profile_slug" value="${e(slug)}"><input type="hidden" name="request_type" value="${e(type)}"><input type="hidden" name="organization" value="${e(c.name)}"><input type="hidden" name="region" value="${e(c.city)}"><label>Ihr Name *<input name="contact_name" maxlength="150" required></label><label>Ihre E-Mail-Adresse *<input type="email" name="email" maxlength="254" required></label><label>Ihre Funktion im Verein und Ihre Anfrage *<textarea name="details" maxlength="1500" required></textarea></label><div class="trap" aria-hidden="true"><label>Website<input name="website" tabindex="-1" autocomplete="off"></label></div><p><a href="/de/datenschutz">Datenschutzhinweise</a></p><button>Anfrage senden</button></form>`,staging);
}
