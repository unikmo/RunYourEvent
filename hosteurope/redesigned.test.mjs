import test from 'node:test';
import assert from 'node:assert/strict';
import {renderRedesign} from './redesigned.mjs';
test('redesign connects all three enquiry types and displays submission status in both languages',()=>{
 for(const lang of ['en','de']){
  const html=renderRedesign(lang,'club','sent',true);
  assert.match(html,/action="\/enquiry"/);
  assert.match(html,/<option value="club" selected>/);
  assert.match(html,/\?kind=sponsor#enquiry/);
  assert.match(html,/\?kind=club#enquiry/);
  assert.match(html,/role="status"/);
  assert.match(html,lang==='en'?/STAGING TEST/:/TESTSEITE/);
  assert.doesNotMatch(html,/email app will open|E-Mail-Anwendung öffnet sich/);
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
