import test from 'node:test';
import assert from 'node:assert/strict';
import {validate} from './validation.mjs';
import {render} from './content.mjs';
const good=()=>new URLSearchParams({kind:'corporate',lang:'en',organization:'Example Ltd',contact_name:'Test Person',email:'test@example.com',region:'Bonn',details:'Synthetic request',team_size:'20'});
test('valid enquiry',()=>assert.equal(validate(good()).team_size,20));
test('profile requests must identify a known club and request type',()=>{const p=good();p.set('kind','club');p.set('lang','de');p.set('organization','Judoschule Bonn e.V.');p.set('region','Bonn');p.set('source','directory-request');p.set('profile_slug','judoschule-bonn');p.set('request_type','claim');assert.match(validate(p).details,/^\[PROFILE CLAIM judoschule-bonn\]/);p.set('organization','Some other club');assert.equal(validate(p),null);p.set('organization','Judoschule Bonn e.V.');p.set('request_type','arbitrary');assert.equal(validate(p),null);});
test('club requests retain event, timing, material and insurance details',()=>{const p=good();p.set('kind','club');p.set('source','club-page');p.set('support_type','team_event');p.set('timing','Spring');p.set('materials','Paint');p.set('duration','3');p.set('event_fee','EUR 500');p.set('insurance_status','pending');const v=validate(p);assert.match(v.details,/Request: Company team event/);assert.match(v.details,/Timeframe: Spring/);assert.match(v.details,/Participants: 20/);assert.match(v.details,/Materials and costs: Paint/);assert.match(v.details,/Insurance: To be confirmed/);p.set('support_type','invalid');assert.equal(validate(p),null);});
test('invalid input',()=>{for(const [k,v] of [['email','bad'],['team_size','-1'],['kind','admin'],['lang','xx'],['website','bot'],['details','']]){const p=good();p.set(k,v);assert.equal(validate(p),null);}});
test('English and German pages and escaping',()=>{assert.match(render('en'),/Your team/);assert.match(render('de'),/Ihr Team/);assert.ok(!render('en','corporate','',{name:'<script>'}).includes('<script>'));for(const lang of ['en','de']){const html=render(lang);const srcs=[...html.matchAll(/src="(\/assets\/[^"]+\.webp)"/g)].map(m=>m[1]);assert.deepEqual(srcs,['/assets/community-day.webp','/assets/makeover.webp','/assets/grounds.webp','/assets/matchday.webp','/assets/skills.webp']);assert.equal(new Set(srcs).size,srcs.length);assert.doesNotMatch(html,/AI-generated|KI-generierte/);assert.match(html,/method="post" action="\/enquiry"/);}});

test('format is recorded and unknown corporate formats are rejected',()=>{
 const p=good();p.set('corporate_format','team-impact');
 assert.match(validate(p).details,/FORMAT team-impact/);
 p.set('corporate_format','invalid');assert.equal(validate(p),null);
});
test('two-minute listing accepts six required inputs without an optional description',()=>{
 const p=new URLSearchParams({kind:'club',lang:'de',source:'club-listing',organization:'QA club',region:'Bonn',sport_disciplines:'Tennis',offer_type:'facility',contact_name:'QA',email:'qa@example.invalid'});
 const v=validate(p);assert.match(v.details,/Sportarten: Tennis/);assert.match(v.details,/Angebot: Vereinsheim/);
 p.set('offer_type','invalid');assert.equal(validate(p),null);
});
test('profile-specific offers enforce directory identity and retain language',()=>{
 const p=new URLSearchParams({kind:'club',lang:'en',source:'directory-request',profile_slug:'judoschule-bonn',request_type:'offer',organization:'Judoschule Bonn e.V.',region:'Bonn',sport_disciplines:'Judo',offer_type:'coached',contact_name:'QA',email:'qa@example.invalid'});
 assert.match(validate(p).details,/^\[PROFILE OFFER judoschule-bonn\]/);
 p.set('organization','Another club');assert.equal(validate(p),null);
});
test('operator contact only requires name, email and message',()=>{
 const p=new URLSearchParams({source:'operator-contact',kind:'corporate',lang:'en',contact_name:'QA',email:'qa@example.invalid',details:'Synthetic privacy question'});
 const v=validate(p);assert.match(v.details,/OPERATOR CONTACT/);assert.equal(v.organization,'Operator contact');assert.equal(v.region,'Not applicable');
});
