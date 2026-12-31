import test from 'node:test';
import assert from 'node:assert/strict';
import {clubs,directoryPage,profilePage,profileRequestPage} from './club-directory.mjs';
test('directory is searchable, paginated and profiles remain unclaimed',async()=>{
 assert.equal(clubs.length,2000);assert.equal(new Set(clubs.map(c=>c.slug)).size,2000);
 const list=await directoryPage();assert.match(list,/Nicht beansprucht/);assert.match(list,/2000 Vereine/);assert.match(list,/Seite 1 von 67/);
 const found=await directoryPage(false,new URLSearchParams('q=Judoschule%20Bonn'));assert.match(found,/Judoschule Bonn/);assert.match(found,/1 Vereine/);
 for(const club of [clubs[0],clubs[5]]){const page=await profilePage(club.slug);assert.match(page,/Nicht beansprucht/);if(club.website)assert.ok(page.includes(club.website));else assert.doesNotMatch(page,/Website des Vereins/);assert.match(page,/beanspruchen/);assert.match(page,/Entfernung anfragen/);}
 assert.equal(await profilePage('not-a-club'),null);
});
test('city, sport and club name filters combine and persist in pagination',async()=>{
 const filtered=await directoryPage(false,new URLSearchParams({city:'Bonn',sport:'Judo',name:'Judoschule'}));
 assert.match(filtered,/Judoschule Bonn/);assert.match(filtered,/1 Vereine/);assert.match(filtered,/<option value="Bonn" selected>/);assert.match(filtered,/<option value="Judo" selected>/);
 const impossible=await directoryPage(false,new URLSearchParams({city:'Siegburg',sport:'Judo',name:'Judoschule'}));assert.match(impossible,/0 Vereine/);
 const page=await directoryPage(false,new URLSearchParams({city:'Köln',page:'2'}));assert.match(page,/city=K%C3%B6ln&amp;sport=/);assert.match(page,/Seite 2 von/);
});
test('claim requests never grant editing automatically',async()=>{
 const request=await profileRequestPage('judoschule-bonn','claim');
 assert.match(request,/unabhängigen Vereinskontakt/);assert.match(request,/name="request_type" value="claim"/);assert.match(request,/action="\/enquiry"/);
 assert.equal(await profileRequestPage('judoschule-bonn','unexpected'),null);
});

test('directory and profiles expose direct claim and offer requests in both languages',async()=>{
 const en=await directoryPage(false,new URLSearchParams('lang=en&q=Judoschule%20Bonn'));
 assert.match(en,/Claim this club/);assert.match(en,/Submit a club offer/);
 const profile=await profilePage('judoschule-bonn',false,'en');
 assert.match(profile,/type=offer&amp;lang=en/);
 const request=await profileRequestPage('judoschule-bonn','offer','',false,'en');
 assert.match(request,/name="request_type" value="offer"/);
 assert.match(request,/name="sport_disciplines" maxlength="180" value="Judo"/);
 assert.match(request,/name="lang" value="en"/);
 assert.match(request,/independent club contact/);
 assert.equal(await profileRequestPage('not-a-club','offer'),null);
});
