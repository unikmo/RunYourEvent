export function validate(p){
 const value=k=>typeof p.get(k)==='string'?p.get(k).trim():'';
 if(value('website'))return null;
 const kind=value('kind'),language=value('lang'),organization=value('organization'),contact_name=value('contact_name'),email=value('email'),region=value('region'),size=value('team_size');
 let details=value('details');
 if(!['corporate','club','sponsor'].includes(kind)||!['en','de'].includes(language))return null;
 if(!organization||organization.length>200||!contact_name||contact_name.length>150||!region||region.length>150||!details||details.length>3000||email.length>254||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))return null;
 if(size&&(!/^\d+$/.test(size)||Number(size)<1||Number(size)>500))return null;
 if(value('source')==='club-page'){
  const support=value('support_type'),timing=value('timing');
  if(kind!=='club'||!['practical','funding','skills','combination'].includes(support)||timing.length>200||details.length>2500)return null;
  const labels=language==='de'?{practical:'Praktische Hilfe',funding:'Finanzielle Unterstützung',skills:'Fachwissen',combination:'Kombination'}:{practical:'Practical help',funding:'Funding',skills:'Professional skills',combination:'A combination'};
  details+=(language==='de'?'\nUnterstützung: ':'\nSupport: ')+labels[support]+(timing?(language==='de'?'\nZeitraum: ':'\nTimeframe: ')+timing:'')+(size?(language==='de'?'\nFreiwillige: ':'\nVolunteers: ')+size:'');
 }
 return {kind,language,organization,contact_name,email,region,details,team_size:size?Number(size):null};
}
