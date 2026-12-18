import {clubs} from './club-directory.mjs';
export function validate(p){
 const value=k=>typeof p.get(k)==='string'?p.get(k).trim():'';
 if(value('website'))return null;
 const kind=value('kind'),language=value('lang'),organization=value('organization'),contact_name=value('contact_name'),email=value('email'),region=value('region'),size=value('team_size');
 let details=value('details');
 if(!['corporate','club','sponsor'].includes(kind)||!['en','de'].includes(language))return null;
 if(!organization||organization.length>200||!contact_name||contact_name.length>150||!region||region.length>150||!details||details.length>3000||email.length>254||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))return null;
 if(size&&(!/^\d+$/.test(size)||Number(size)<1||Number(size)>500))return null;
 if(value('source')==='club-page'){
  const support=value('support_type'),timing=value('timing'),duration=value('duration'),materials=value('materials'),fee=value('event_fee'),insurance=value('insurance_status');
  if(kind!=='club'||!['practical','funding','skills','team_event','combination'].includes(support)||timing.length>200||duration.length>80||materials.length>250||fee.length>100||details.length>1900||!['','yes','pending','no'].includes(insurance))return null;
  const labels=language==='de'?{practical:'Praktische Hilfe',funding:'Finanzielle Unterstützung',skills:'Fachwissen',team_event:'Teamevent für Unternehmen',combination:'Kombination'}:{practical:'Practical help',funding:'Funding',skills:'Professional skills',team_event:'Company team event',combination:'A combination'};
  const states=language==='de'?{yes:'Ja',pending:'Noch zu klären',no:'Nein'}:{yes:'Yes',pending:'To be confirmed',no:'No'};
  details+=(language==='de'?'\nAnliegen: ':'\nRequest: ')+labels[support]+(timing?(language==='de'?'\nZeitraum: ':'\nTimeframe: ')+timing:'')+(size?(language==='de'?'\nTeilnehmende: ':'\nParticipants: ')+size:'')+(duration?(language==='de'?'\nStunden pro Person: ':'\nHours per person: ')+duration:'')+(materials?(language==='de'?'\nMaterial und Kosten: ':'\nMaterials and costs: ')+materials:'')+(fee?(language==='de'?'\nGewünschter Preis: ':'\nPreferred event price: ')+fee:'')+(insurance?(language==='de'?'\nVersicherung: ':'\nInsurance: ')+states[insurance]:'');
 }
 let profile_slug='',request_type='';
 if(value('source')==='directory-request'){
  profile_slug=value('profile_slug');request_type=value('request_type');
  const club=clubs.find(c=>c.slug===profile_slug);
  if(kind!=='club'||language!=='de'||!club||organization!==club.name||region!==club.city||!['claim','remove'].includes(request_type)||details.length>1500)return null;
  details=`[PROFILE ${request_type.toUpperCase()} ${profile_slug}]\n`+details;
 }
 return {kind,language,organization,contact_name,email,region,details,team_size:size?Number(size):null,profile_slug,request_type};
}
