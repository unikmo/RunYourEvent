import test from 'node:test';
import assert from 'node:assert/strict';
import {validate} from './validation.mjs';
import {render} from './content.mjs';
const good=()=>new URLSearchParams({kind:'corporate',lang:'en',organization:'Example Ltd',contact_name:'Test Person',email:'test@example.com',region:'Bonn',details:'Synthetic request',team_size:'20'});
test('valid enquiry',()=>assert.equal(validate(good()).team_size,20));
test('club requests retain their support, timing and volunteer needs',()=>{const p=good();p.set('kind','club');p.set('source','club-page');p.set('support_type','funding');p.set('timing','Spring');const v=validate(p);assert.match(v.details,/Support: Funding/);assert.match(v.details,/Timeframe: Spring/);assert.match(v.details,/Volunteers: 20/);p.set('support_type','invalid');assert.equal(validate(p),null);});
test('invalid input',()=>{for(const [k,v] of [['email','bad'],['team_size','-1'],['kind','admin'],['lang','xx'],['website','bot'],['details','']]){const p=good();p.set(k,v);assert.equal(validate(p),null);}});
test('English and German pages and escaping',()=>{assert.match(render('en'),/Your team/);assert.match(render('de'),/Ihr Team/);assert.ok(!render('en','corporate','',{name:'<script>'}).includes('<script>'));for(const lang of ['en','de']){const html=render(lang);for(const n of ['makeover','grounds','matchday','skills'])assert.ok(html.includes('/assets/'+n+'.webp'));assert.doesNotMatch(html,/AI-generated|KI-generierte/);assert.match(html,/method="post" action="\/enquiry"/);}});
