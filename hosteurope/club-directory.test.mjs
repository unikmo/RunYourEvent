import test from 'node:test';
import assert from 'node:assert/strict';
import {clubs,directoryPage,profilePage,profileRequestPage} from './club-directory.mjs';
test('directory is searchable, paginated and profiles remain unclaimed',async()=>{
 assert.equal(clubs.length,1000);assert.equal(new Set(clubs.map(c=>c.slug)).size,1000);
 const list=await directoryPage();assert.match(list,/Nicht beansprucht/);assert.match(list,/1000 Vereine/);assert.match(list,/Seite 1 von 34/);
 const found=await directoryPage(false,new URLSearchParams('q=Judoschule%20Bonn'));assert.match(found,/Judoschule Bonn/);assert.match(found,/1 Vereine/);
 for(const club of [clubs[0],clubs[5]]){const page=await profilePage(club.slug);assert.match(page,/Nicht beansprucht/);if(club.website)assert.ok(page.includes(club.website));else assert.doesNotMatch(page,/Website des Vereins/);assert.match(page,/beanspruchen/);assert.match(page,/Entfernung anfragen/);}
 assert.equal(await profilePage('not-a-club'),null);
});
test('claim requests never grant editing automatically',async()=>{
 const request=await profileRequestPage('judoschule-bonn','claim');
 assert.match(request,/unabhängigen Vereinskontakt/);assert.match(request,/name="request_type" value="claim"/);assert.match(request,/action="\/enquiry"/);
 assert.equal(await profileRequestPage('judoschule-bonn','unexpected'),null);
});
