import {readFileSync} from 'node:fs';
import {copy,escapeHtml as e} from './content.mjs';
const templates=Object.fromEntries(['en','de'].map(lang=>[lang,readFileSync(new URL(`./redesign/${lang}.html`,import.meta.url),'utf8')]));
export function renderRedesign(lang,kind='corporate',message='',staging=false){
 const c=copy[lang],kinds=['corporate','club','sponsor'];
 const status=message?`<p role="status">${e(c[message]||c.error)}</p>`:'';
 const fields=[['organization',1,200],['contact_name',2,150],['email',3,254],['region',4,150]].map(([n,i,max])=>`<label>${e(c.labels[i])} *<input name="${n}" type="${n==='email'?'email':'text'}" maxlength="${max}" required></label>`).join('');
 const form=`<div>${status}<form method="post" action="/enquiry"><input type="hidden" name="lang" value="${lang}"><label>${e(c.labels[0])} *<select name="kind">${kinds.map((k,i)=>`<option value="${k}"${k===kind?' selected':''}>${e(c.types[i])}</option>`).join('')}</select></label>${fields}<label>${e(c.labels[5])}<input type="number" name="team_size" min="1" max="500"></label><label>${e(c.labels[6])} *<textarea name="details" maxlength="3000" rows="5" required></textarea></label><div class="trap" aria-hidden="true"><label>Website<input name="website" tabindex="-1" autocomplete="off"></label></div><p><small>${e(c.required)} <a href="#privacy">${e(c.privacy)}</a></small></p><button>${e(c.submit)}</button></form></div>`;
 let html=templates[lang].replace(/<div><p><a class="button" href="mailto:hello@runyourevent\.com\?subject=[^"]+">[\s\S]*?<\/div><\/div><\/section><section class="legal"/,form+'</div></section><section class="legal"');
 if(!html.includes('action="/enquiry"'))throw Error('Enquiry section missing from redesign');
 const path=lang==='de'?'/de/':'/';
 html=html.replace(/href="mailto:hello@runyourevent\.com\?subject=(?:Project%20sponsorship%20enquiry|Projektsponsoring)"/g,`href="${path}?kind=sponsor#enquiry"`);
 const clubPath=lang==='de'?'/de/vereine':'/clubs';
 html=html.replace(/href="mailto:hello@runyourevent\.com\?subject=(?:Sports%20club%20project%20proposal|Vereinsprojekt%20vorschlagen)"/g,`href="${clubPath}"`);
 html=html.replace('<div class="navend"><div class="languages">',`<div class="navend"><a class="club-link" href="${clubPath}">${lang==='de'?'Für Vereine':'For clubs'}</a><div class="languages">`);
 html=html.replaceAll('<p class="lead">Launching in Cologne, Bonn and Siegburg. Other locations by enquiry.</p>','').replaceAll('<p>Launching in Cologne, Bonn and Siegburg. Other locations by enquiry.</p>','').replaceAll('<p class="lead">Start in Köln, Bonn und Siegburg. Weitere Orte auf Anfrage.</p>','').replaceAll('<p>Start in Köln, Bonn und Siegburg. Weitere Orte auf Anfrage.</p>','');
 html=html.replace('</style>',`form label{display:block;font-weight:600;margin:12px 0}form input,form select,form textarea{display:block;box-sizing:border-box;width:100%;padding:10px;font:inherit;border:1px solid #81948a}.trap{position:absolute;left:-10000px}.club-link{font-size:13px;font-weight:750;white-space:nowrap;text-decoration:none}@media(max-width:600px){.navend{gap:10px}.brand{font-size:19px}.club-link{font-size:12px}}</style>`);
 if(staging)html=html.replace('<body>',`<body><div style="padding:12px;text-align:center;background:#ffed9c;color:#172e29;font-weight:bold">${lang==='de'?'TESTSEITE – bitte keine echten Anfragen senden':'STAGING TEST – please do not submit real enquiries'}</div>`);
 else html=html.replace('<meta content="noindex,nofollow" name="robots"/>',`<link rel="canonical" href="https://runyourevent.com${path}"/><link rel="alternate" hreflang="en" href="https://runyourevent.com/"/><link rel="alternate" hreflang="de" href="https://runyourevent.com/de/"/><link rel="alternate" hreflang="x-default" href="https://runyourevent.com/"/>`);
 return html;
}
