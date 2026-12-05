import {readFile,writeFile,rename} from 'node:fs/promises';
import {escapeHtml as e} from './content.mjs';
import {randomUUID} from 'node:crypto';

export const clubs=[
 {slug:'judoschule-bonn',name:'Judoschule Bonn e.V.',city:'Bonn',sport:'Judo',website:'https://judoschulebonn.de/'},
 {slug:'sturmvogel-bonn',name:'RSC Sturmvogel Bonn e.V.',city:'Bonn',sport:'Radsport / Cycling',website:'https://www.sturmvogel.de/'},
 {slug:'radsportfreunde-bonn-duisdorf',name:'Radsportfreunde 1936 Bonn-Duisdorf e.V.',city:'Bonn',sport:'Kunstrad / Artistic cycling',website:'https://www.rsf-duisdorf.de/'},
 {slug:'kanu-club-delphin-siegburg',name:'Kanu-Club Delphin Siegburg 1958 e.V.',city:'Siegburg',sport:'Kanu / Canoeing',website:'https://www.kcd-siegburg.de/'},
 {slug:'polizei-sport-verein-siegburg',name:'Polizei-Sport-Verein Siegburg 1976 e.V.',city:'Siegburg',sport:'Sportverein / Sports club',website:'https://psv-siegburg.de/blog/'}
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
const styles='body{margin:0;background:#f5f4ed;color:#172e29;font:16px/1.6 system-ui,sans-serif}a{color:#204a3b}header,main{max-width:1000px;margin:auto;padding:20px}header{display:flex;justify-content:space-between;align-items:center}h1{font-size:clamp(34px,5vw,52px);line-height:1.1}article,form{background:white;border:1px solid #d5dbd2;padding:22px;margin:16px 0}article h2{margin:4px 0}label{display:block;font-weight:650;margin:14px 0}input,textarea{display:block;box-sizing:border-box;width:100%;padding:10px;font:inherit;border:1px solid #81948a}button{background:#204a3b;color:white;border:0;padding:13px 20px;font:inherit;cursor:pointer}.badge{display:inline-block;background:#e6eadb;padding:3px 9px;font-size:13px}.trap{position:absolute;left:-10000px}.test{background:#ffed9c;text-align:center;padding:12px}';
const wrapper=(title,body,staging)=>`<!doctype html><html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>${e(title)} | RunYourEvent</title><style>${styles}</style></head><body>${staging?'<div class="test">TESTSEITE – bitte keine echten Anfragen senden</div>':''}<header><a href="/de/">RunYourEvent</a><a href="/de/vereine">Für Vereine</a></header><main><h1>${e(title)}</h1>${body}</main></body></html>`;
export async function directoryPage(staging=false){
 const state=await profileState();
 const cards=clubs.filter(c=>state[c.slug]?.status!=='removed').map(c=>`<article><span class="badge">${state[c.slug]?.status==='claimed'?'Verifiziert':'Nicht beansprucht'}</span><h2><a href="/vereinsprofile/${e(c.slug)}">${e(c.name)}</a></h2><p>${e(c.city)} · ${e(c.sport)}</p></article>`).join('');
 return wrapper('Sportvereine in NRW',`<p>Entdecken Sie Vereine in Nordrhein-Westfalen.</p>${cards}`,staging);
}
export async function profilePage(slug,staging=false){
 const c=clubs.find(x=>x.slug===slug),state=await profileState();if(!c||state[slug]?.status==='removed')return null;
 const badge=state[slug]?.status==='claimed'?'Verifiziert':'Nicht beansprucht';
 const claim=state[slug]?.status==='claimed'?'':`<p><a href="/vereinsprofile/${e(slug)}/anfrage?type=claim">Dieses Vereinsprofil beanspruchen</a></p>`;
 return wrapper(c.name,`<p><span class="badge">${badge}</span></p><p>${e(c.city)} · ${e(c.sport)}</p><p><a href="${e(c.website)}" rel="noopener noreferrer">Website des Vereins</a></p>${claim}<p><a href="/vereinsprofile/${e(slug)}/anfrage?type=remove">Korrektur oder Entfernung anfragen</a></p><p><a href="/vereinsprofile">Alle Vereine</a></p>`,staging);
}
export async function profileRequestPage(slug,type,message='',staging=false){
 const c=clubs.find(x=>x.slug===slug),state=await profileState();if(!c||state[slug]?.status==='removed'||!['claim','remove'].includes(type))return null;
 const title=type==='claim'?'Vereinsprofil beanspruchen':'Korrektur oder Entfernung anfragen';
 const notice=message==='sent'?'<p role="status">Vielen Dank. Wir prüfen Ihre Anfrage.</p>':message?'<p role="status">Bitte prüfen Sie Ihre Angaben und versuchen Sie es erneut.</p>':'';
 return wrapper(title,`<p>${e(c.name)} · ${e(c.city)}</p><p>Wir prüfen Ihre Berechtigung über einen unabhängigen Vereinskontakt, bevor ein Profil beansprucht wird.</p>${notice}<form method="post" action="/enquiry"><input type="hidden" name="kind" value="club"><input type="hidden" name="lang" value="de"><input type="hidden" name="source" value="directory-request"><input type="hidden" name="profile_slug" value="${e(slug)}"><input type="hidden" name="request_type" value="${e(type)}"><input type="hidden" name="organization" value="${e(c.name)}"><input type="hidden" name="region" value="${e(c.city)}"><label>Ihr Name *<input name="contact_name" maxlength="150" required></label><label>Ihre E-Mail-Adresse *<input type="email" name="email" maxlength="254" required></label><label>Ihre Funktion im Verein und Ihre Anfrage *<textarea name="details" maxlength="1500" required></textarea></label><div class="trap" aria-hidden="true"><label>Website<input name="website" tabindex="-1" autocomplete="off"></label></div><p><a href="/de/#privacy">Datenschutzhinweise</a></p><button>Anfrage senden</button></form>`,staging);
}
