import {escapeHtml as e} from './content.mjs';

export const legalPaths={
 imprint:{en:'/imprint',de:'/impressum'},
 privacy:{en:'/privacy',de:'/datenschutz'},
 terms:{en:'/terms',de:'/agb'},
};

const aliases={
 '/imprint':['imprint','en'],'/impressum':['imprint','de'],
 '/privacy':['privacy','en'],'/datenschutz':['privacy','de'],
 '/terms':['terms','en'],'/agb':['terms','de'],
 '/de/impressum':['imprint','de'],'/de/imprint':['imprint','de'],
 '/de/datenschutz':['privacy','de'],'/de/privacy':['privacy','de'],
 '/de/agb':['terms','de'],'/de/terms':['terms','de'],
};

export function legalRoute(pathname){
 const hit=aliases[pathname];
 return hit?{kind:hit[0],lang:hit[1]}:null;
}

const copy={
 en:{
  home:'/',enquiry:'/#enquiry',skip:'Skip to content',
  imprint:'Imprint',privacy:'Privacy Policy',terms:'Terms & Conditions',
  contact:'Open the enquiry form',
  operator:'Operator',registry:'Registry code',address:'Address',
 },
 de:{
  home:'/de/',enquiry:'/de/#enquiry',skip:'Zum Inhalt',
  imprint:'Impressum',privacy:'Datenschutz',terms:'AGB',
  contact:'Anfrageformular öffnen',
  operator:'Betreiber',registry:'Registernummer',address:'Anschrift',
 },
};

const pages={
 imprint:{
  en:{
   title:'Imprint',
   lead:'Legal notice for RunYourEvent, a corporate Social Day coordination service.',
   sections:[
    ['Operator','RunYourEvent is operated by PlanetHike OÜ.'],
    ['Registry code','17233027'],
    ['Address','Järvevana tee 9, 11314 Tallinn, Estonia'],
    ['Contact','Use the secured enquiry form for imprint, privacy, quotation and project questions. Do not send sensitive personal data through public pages.'],
   ],
  },
  de:{
   title:'Impressum',
   lead:'Impressum für RunYourEvent, einen Koordinationsdienst für Corporate Social Days.',
   sections:[
    ['Betreiber','RunYourEvent ist ein Angebot der PlanetHike OÜ.'],
    ['Registernummer','17233027'],
    ['Anschrift','Järvevana tee 9, 11314 Tallinn, Estland'],
    ['Kontakt','Nutzen Sie das gesicherte Anfrageformular für Impressums-, Datenschutz-, Angebots- und Projektfragen. Bitte übermitteln Sie keine sensiblen personenbezogenen Daten über öffentliche Seiten.'],
   ],
  },
 },
 privacy:{
  en:{
   title:'Privacy Policy',
   lead:'This notice explains how enquiry data is handled under the GDPR.',
   sections:[
    ['Controller','PlanetHike OÜ, Järvevana tee 9, 11314 Tallinn, Estonia, registry code 17233027, is the controller for RunYourEvent enquiry data.'],
    ['Enquiry form data','The enquiry form collects enquiry type, organization, contact name, work email, city or region, optional team size, project details and preferred dates, language, and a timestamp. A hidden honeypot field is checked on the server to reject automated spam. We use this information only to assess and respond to the enquiry, prepare an individual quotation, and coordinate a corporate Social Day or related club or sponsorship request.'],
    ['Legal basis','Processing is based on Article 6(1)(b) GDPR where the enquiry is a pre-contractual request, and otherwise on Article 6(1)(f) GDPR for handling inbound business enquiries and preventing abuse.'],
    ['Storage and processors','Submissions are stored in the server-side MariaDB database used by the Host Europe application. Hosting and database operations may process the data as processors under our instructions. Enquiry data is not published or sold.'],
    ['Retention','Enquiry records are kept for as long as needed to handle the request and any resulting project, and then for up to 24 months after the last correspondence, unless a contract, dispute or statutory accounting duty requires a longer period. Rate-limit records are kept only for abuse prevention.'],
    ['Your rights','You may request access, rectification, erasure, restriction, portability or objection, and you may lodge a complaint with a supervisory authority. Send access or deletion requests through the enquiry form and identify the work email used in the original submission.'],
    ['Contact','Privacy requests are handled through the secured enquiry form. Public pages do not publish a plain-text email address.'],
   ],
  },
  de:{
   title:'Datenschutzerklärung',
   lead:'Diese Hinweise erläutern die Verarbeitung von Anfragedaten nach der DSGVO.',
   sections:[
    ['Verantwortlicher','Verantwortlich für Anfragedaten von RunYourEvent ist die PlanetHike OÜ, Järvevana tee 9, 11314 Tallinn, Estland, Registernummer 17233027.'],
    ['Daten aus dem Anfrageformular','Das Anfrageformular erfasst Art der Anfrage, Organisation, Kontaktperson, geschäftliche E-Mail, Stadt oder Region, optionale Teamgröße, Projektdetails und Wunschtermine, Sprache und einen Zeitstempel. Ein unsichtbares Honeypot-Feld wird serverseitig geprüft, um automatisierten Spam abzuwehren. Wir verwenden diese Angaben nur zur Prüfung und Beantwortung der Anfrage, zur Erstellung eines individuellen Angebots und zur Koordination eines Corporate Social Day oder einer zugehörigen Vereins- oder Sponsoringanfrage.'],
    ['Rechtsgrundlage','Die Verarbeitung erfolgt nach Art. 6 Abs. 1 lit. b DSGVO, soweit die Anfrage der Vertragsanbahnung dient, sonst nach Art. 6 Abs. 1 lit. f DSGVO zur Bearbeitung eingehender Geschäftsanfragen und zur Missbrauchsprävention.'],
    ['Speicherung und Dienstleister','Einsendungen werden in der serverseitigen MariaDB-Datenbank der Host-Europe-Anwendung gespeichert. Hosting und Datenbankbetrieb können die Daten als Auftragsverarbeiter nach unseren Weisungen verarbeiten. Anfragedaten werden nicht veröffentlicht oder verkauft.'],
    ['Speicherdauer','Anfragedaten bleiben gespeichert, solange dies zur Bearbeitung der Anfrage und eines daraus entstehenden Projekts erforderlich ist, danach bis zu 24 Monate nach dem letzten Kontakt, sofern kein Vertrag, Streitfall oder eine gesetzliche Aufbewahrungspflicht eine längere Speicherung verlangt. Rate-Limit-Daten dienen nur der Missbrauchsprävention.'],
    ['Ihre Rechte','Sie können Auskunft, Berichtigung, Löschung, Einschränkung, Datenübertragbarkeit oder Widerspruch verlangen und sich bei einer Aufsichtsbehörde beschweren. Stellen Sie Auskunfts- oder Löschanfragen über das Anfrageformular und nennen Sie die geschäftliche E-Mail der ursprünglichen Einsendung.'],
    ['Kontakt','Datenschutzanfragen laufen über das gesicherte Anfrageformular. Öffentliche Seiten veröffentlichen keine Klartext-E-Mail-Adresse.'],
   ],
  },
 },
 terms:{
  en:{
   title:'Terms & Conditions',
   lead:'These terms apply to business customers requesting corporate Social Day coordination.',
   sections:[
    ['Scope','RunYourEvent coordinates B2B corporate Social Days and related club or sponsorship enquiries for companies and organisations. The public form is a request, not a booking.'],
    ['Quotations','Every project is quoted individually. Scope, supervision, materials, team size, dates and price are agreed in writing before any commitment. Example formats on the website are illustrations, not confirmed availability or a fixed price list.'],
    ['Payment & Invoicing','All corporate Social Day engagements are quoted in EUR by PlanetHike OÜ (Tallinn, Estonia) and payable via SEPA bank transfer: either 100% upfront upon quote confirmation, or a 50% non-refundable booking deposit upon confirmation with the remaining 50% due 14 days before the event date.'],
    ['Host club insurance','The host sports club remains responsible for event insurance, on-site supervision, safety arrangements and confirming cover before the activity. RunYourEvent coordinates the corporate day and does not replace the club as host or insurer.'],
    ['Cancellation and rescheduling','A company or club may request cancellation or rescheduling through the enquiry form. Changes are possible only if the host club, venue and agreed suppliers can still accommodate them. Once a written quotation is accepted, cancellation or rescheduling follows the terms stated in that quotation, including any costs already incurred for materials, venue or club preparation.'],
    ['Contact','Questions about these terms are handled through the secured enquiry form.'],
   ],
  },
  de:{
   title:'Allgemeine Geschäftsbedingungen',
   lead:'Diese Bedingungen gelten für Geschäftskunden, die eine Koordination von Corporate Social Days anfragen.',
   sections:[
    ['Geltungsbereich','RunYourEvent koordiniert B2B Corporate Social Days sowie zugehörige Vereins- oder Sponsoringanfragen für Unternehmen und Organisationen. Das öffentliche Formular ist eine Anfrage, keine Buchung.'],
    ['Angebote','Jedes Projekt wird individuell angeboten. Umfang, Betreuung, Material, Teamgröße, Termine und Preis werden vor jeder Verpflichtung schriftlich vereinbart. Beispielformate auf der Website sind Illustrationen, keine bestätigte Verfügbarkeit und keine feste Preisliste.'],
    ['Zahlung & Rechnungsstellung','Alle Corporate-Social-Day-Einsätze werden von der PlanetHike OÜ (Tallinn, Estland) in EUR angeboten und sind per SEPA-Überweisung zahlbar: entweder 100 % im Voraus bei Angebotsbestätigung oder eine 50 %ige nicht erstattungsfähige Buchungsanzahlung bei Bestätigung, wobei die restlichen 50 % 14 Tage vor dem Veranstaltungstermin fällig sind.'],
    ['Versicherung des gastgebenden Vereins','Der gastgebende Sportverein bleibt verantwortlich für den Versicherungsschutz der Veranstaltung, die Betreuung vor Ort, Sicherheitsvorkehrungen und die Bestätigung des Schutzes vor der Aktivität. RunYourEvent koordiniert den Unternehmenstag und ersetzt den Verein weder als Gastgeber noch als Versicherer.'],
    ['Stornierung und Verschiebung','Unternehmen oder Vereine können eine Stornierung oder Verschiebung über das Anfrageformular anfragen. Änderungen sind nur möglich, wenn Gastverein, Ort und vereinbarte Dienstleister sie noch umsetzen können. Nach Annahme eines schriftlichen Angebots gelten für Stornierung oder Verschiebung die dort genannten Bedingungen, einschließlich bereits entstandener Kosten für Material, Ort oder Vereinsvorbereitung.'],
    ['Kontakt','Fragen zu diesen Bedingungen laufen über das gesicherte Anfrageformular.'],
   ],
  },
 },
};

const styles=':root{--ink:#172e29;--green:#204a3b;--paper:#f5f4ed;--muted:#52645e;--line:#d5dbd2}*{box-sizing:border-box}body{margin:0;color:var(--ink);background:var(--paper);font:16px/1.65 system-ui,sans-serif}a{color:inherit}a:focus-visible,button:focus-visible{outline:3px solid #477f39;outline-offset:4px}.wrap{max-width:860px;margin:auto;padding-inline:clamp(22px,5vw,76px)}header{border-bottom:1px solid var(--line)}.nav{display:flex;align-items:center;justify-content:space-between;gap:24px;min-height:84px}.brand{font-weight:850;font-size:23px;letter-spacing:-.07em;text-decoration:none}.brand i{font-style:normal;color:#4b7445}.languages{display:flex;gap:12px}.languages a{font-size:13px;font-weight:650;text-decoration:none}.languages [aria-current]{border-bottom:2px solid currentColor}main{padding-block:48px}h1{font-size:clamp(32px,4vw,48px);letter-spacing:-.05em;line-height:1.1;margin:0 0 16px}h2{font-size:20px;margin:28px 0 8px}p{color:var(--muted)}.button{display:inline-flex;align-items:center;background:var(--green);color:#fff;padding:14px 22px;text-decoration:none;border-radius:3px;font-weight:700;margin-top:28px}footer{background:var(--ink);color:#fff;padding-block:34px;margin-top:48px}.footer-grid{display:flex;justify-content:space-between;gap:24px;flex-wrap:wrap}footer a,footer p{font-size:13px;color:#d0dfd4}.skip{position:absolute;left:-10000px}.skip:focus{left:10px;top:10px;background:#fff;padding:10px;z-index:5}.test{background:#ffed9c;text-align:center;padding:12px;font-weight:700}';

export function renderLegal(kind,lang='en',staging=false){
 lang=lang==='de'?'de':'en';
 const c=copy[lang],page=pages[kind]?.[lang];
 if(!page)return null;
 const other=lang==='de'?'en':'de';
 const path=legalPaths[kind][lang],alt=legalPaths[kind][other];
 const robots=staging?'<meta name="robots" content="noindex,nofollow">':`<link rel="canonical" href="https://runyourevent.com${path}"><link rel="alternate" hreflang="en" href="https://runyourevent.com${legalPaths[kind].en}"><link rel="alternate" hreflang="de" href="https://runyourevent.com${legalPaths[kind].de}">`;
 const banner=staging?`<div class="test">${lang==='de'?'TESTSEITE – bitte keine echten Anfragen senden':'STAGING TEST – please do not submit real enquiries'}</div>`:'';
 const sections=page.sections.map(([title,body])=>`<section><h2>${e(title)}</h2><p>${e(body)}</p></section>`).join('');
 return `<!doctype html><html lang="${lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><link rel="icon" href="/favicon.svg">${robots}<title>${e(page.title)} | RunYourEvent</title><meta name="description" content="${e(page.lead)}"><style>${styles}</style></head><body>${banner}<a class="skip" href="#main">${e(c.skip)}</a><header><div class="wrap nav"><a class="brand" href="${c.home}">RunYour<i>Event</i></a><div class="languages"><a href="${legalPaths[kind].en}" ${lang==='en'?'aria-current="page"':''}>EN</a><a href="${legalPaths[kind].de}" ${lang==='de'?'aria-current="page"':''}>DE</a></div></div></header><main id="main"><div class="wrap"><h1>${e(page.title)}</h1><p>${e(page.lead)}</p>${sections}<a class="button" href="${c.enquiry}">${e(c.contact)}</a></div></main><footer><div class="wrap footer-grid"><div><strong>RunYourEvent</strong></div><a href="${legalPaths.imprint[lang]}">${e(c.imprint)}</a><a href="${legalPaths.privacy[lang]}">${e(c.privacy)}</a><a href="${legalPaths.terms[lang]}">${e(c.terms)}</a><a href="${c.enquiry}">${e(c.contact)}</a></div></footer></body></html>`;
}

export function footerLegalLinks(lang='en'){
 lang=lang==='de'?'de':'en';
 const c=copy[lang];
 return `<a href="${legalPaths.privacy[lang]}">${e(c.privacy)}</a><a href="${legalPaths.imprint[lang]}">${e(c.imprint)}</a><a href="${legalPaths.terms[lang]}">${e(c.terms)}</a>`;
}
