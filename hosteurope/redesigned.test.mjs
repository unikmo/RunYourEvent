import test from 'node:test';
import assert from 'node:assert/strict';
import {renderRedesign} from './redesigned.mjs';
import {renderClubPage} from './club-page.mjs';
test('redesign connects all three enquiry types and displays submission status in both languages',()=>{
 for(const lang of ['en','de']){
  const html=renderRedesign(lang,'club','sent',true);
  assert.match(html,/action="\/enquiry"/);
  assert.match(html,/<option value="club" selected>/);
  assert.match(html,/\?kind=sponsor#enquiry/);
  assert.ok(html.includes(lang==='en'?'href="/clubs"':'href="/de/vereine"'));
  assert.doesNotMatch(html,/Launching in Cologne|Start in Köln/);
  assert.match(html,/role="status"/);
  assert.match(html,lang==='en'?/STAGING TEST/:/TESTSEITE/);
  assert.doesNotMatch(html,/email app will open|E-Mail-Anwendung öffnet sich/);
 }
});
test('sports clubs have their own bilingual project request form',()=>{
 for(const lang of ['en','de']){
  const html=renderClubPage(lang,'',true);
  assert.match(html,/action="\/enquiry"/);assert.match(html,/name="kind" value="club"/);
  assert.match(html,/name="sport_disciplines"/);assert.match(html,/name="offer_type"/);
  for(const type of ["facility","tournament","coached"])assert.ok(html.includes(`value="${type}"`));assert.match(html,/100\s?%/);
  assert.match(html,lang==='en'?/STAGING TEST/:/TESTSEITE/);
  assert.match(renderClubPage(lang,'sent'),/role="status"/);
 }
});
test('homepage hero and service images stay distinct in both languages',()=>{
 for(const lang of ['en','de']){
  const html=renderRedesign(lang);
  const srcs=[...html.matchAll(/src="(\/assets\/[^"]+\.webp)"/g)].map(m=>m[1]);
  assert.deepEqual(srcs,['/assets/community-day.webp','/assets/makeover.webp','/assets/grounds.webp','/assets/matchday.webp','/assets/skills.webp']);
  assert.equal(new Set(srcs).size,srcs.length);
  assert.notEqual(srcs[0],srcs[1]);
 }
});
test('only production pages permit indexing and declare accurate language alternatives',()=>{
 for(const [lang,path] of [['en','/'],['de','/de/']]){
  const live=renderRedesign(lang),stage=renderRedesign(lang,'corporate','',true);
  assert.match(live,new RegExp(`rel="canonical" href="https://runyourevent.com${path}"`));
  assert.match(live,/hreflang="en"/);assert.match(live,/hreflang="de"/);
  assert.doesNotMatch(live,/name="robots"/);assert.match(stage,/noindex,nofollow/);
 }
});

test('corporate packages preselect format and reserve the operator email from raw markup',()=>{
 for(const lang of ['en','de']){
  const html=renderRedesign(lang);
  assert.match(html,lang==='en'?/From €1,800/:/Ab 1.800 €/);
  assert.match(html,lang==='en'?/From €3,200/:/Ab 3.200 €/);
  assert.match(html,lang==='en'?/Custom annual programme/:/Individuelles Jahresprogramm/);
  for(const key of ['team-impact','club-impact-day','annual-impact']){
   assert.match(html,new RegExp('format='+key+'#enquiry'));
   assert.ok(renderRedesign(lang,'corporate','',false,key).includes(`value="${key}" selected`));
  }
  assert.doesNotMatch(html,/hello@runyourevent\.com/);
  assert.match(html,/\?kind=contact#enquiry/);
  assert.match(html,/mailto:hello&#64;runyourevent&#46;com/);
  const contact=renderRedesign(lang,'contact');
  assert.match(contact,/source" value="operator-contact"/);
  assert.doesNotMatch(contact,/name="organization"|name="region"/);
 }
});
