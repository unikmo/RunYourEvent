export const corporateFormats={
 'team-impact':{en:'Team Impact (3–4 hours)',de:'Team Impact (3–4 Std.)'},
 'club-impact-day':{en:'Club Impact Day (6–8 hours)',de:'Club Impact Day (6–8 Std.)'},
 'annual-impact':{en:'Annual Impact Partnership (4 events/year)',de:'Annual Impact Partnership (4 Veranstaltungen/Jahr)'}
};
export const clubOffers={
 facility:{en:'Facility / Grounds Project',de:'Vereinsheim / Platz- und Anlagenprojekt'},
 tournament:{en:'Tournament Support',de:'Turnierunterstützung'},
 coached:{en:'Coach-Led Team Event',de:'Teamevent mit Vereinstrainern'}
};
export function knownFormat(value){return typeof value==='string'&&Object.hasOwn(corporateFormats,value)?value:'';}
export function knownOffer(value){return typeof value==='string'&&Object.hasOwn(clubOffers,value)?value:'';}
