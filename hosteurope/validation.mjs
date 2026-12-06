export function validate(p){
 const value=k=>typeof p.get(k)==='string'?p.get(k).trim():'';
 if(value('website'))return null;
 const activity_choice=value('activity_choice');
 if(p.getAll('activity_choice').length>1|| (p.has('activity_choice')&&!['corporate_volunteering','corporate_event'].includes(activity_choice)))return null;
 const kind=value('kind'),language=value('lang'),organization=value('organization'),contact_name=value('contact_name'),email=value('email'),region=value('region'),details=value('details'),size=value('team_size');
 if(!['corporate','club','sponsor'].includes(kind)||!['en','de'].includes(language))return null;
 if(!organization||organization.length>200||!contact_name||contact_name.length>150||!region||region.length>150||!details||details.length>3000||email.length>254||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))return null;
 if(size&&(!/^\d+$/.test(size)||Number(size)<1||Number(size)>500))return null;
 return {activity_choice:activity_choice||null,kind,language,organization,contact_name,email,region,details,team_size:size?Number(size):null};
}
