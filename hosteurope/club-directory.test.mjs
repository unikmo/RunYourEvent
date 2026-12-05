import test from 'node:test';
import assert from 'node:assert/strict';
import {clubs,directoryPage,profilePage,profileRequestPage} from './club-directory.mjs';
test('initial directory is accurately labelled and profiles link to verified source websites',async()=>{
 assert.equal(clubs.length,5);
 const list=await directoryPage();assert.match(list,/Nicht beansprucht/);assert.match(list,/Judoschule Bonn/);
 for(const club of clubs){const page=await profilePage(club.slug);assert.match(page,/Nicht beansprucht/);assert.ok(page.includes(club.website));assert.match(page,/beanspruchen/);assert.match(page,/Entfernung anfragen/);}
 assert.equal(await profilePage('not-a-club'),null);
});
test('claim requests never grant editing automatically',async()=>{
 const request=await profileRequestPage('judoschule-bonn','claim');
 assert.match(request,/unabhängigen Vereinskontakt/);assert.match(request,/name="request_type" value="claim"/);assert.match(request,/action="\/enquiry"/);
 assert.equal(await profileRequestPage('judoschule-bonn','unexpected'),null);
});
