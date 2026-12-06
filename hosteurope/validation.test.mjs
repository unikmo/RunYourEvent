import test from 'node:test';
import assert from 'node:assert/strict';
import {validate} from './validation.mjs';
import {render} from './content.mjs';
const good=()=>new URLSearchParams({kind:'corporate',lang:'en',organization:'Example Ltd',contact_name:'Test Person',email:'test@example.com',region:'Bonn',details:'Synthetic request',team_size:'20'});
test('valid enquiry',()=>assert.equal(validate(good()).team_size,20));
test('invalid input',()=>{for(const [k,v] of [['email','bad'],['team_size','-1'],['kind','admin'],['lang','xx'],['website','bot'],['details','']]){const p=good();p.set(k,v);assert.equal(validate(p),null);}});
test('English and German pages and escaping',()=>{assert.match(render('en'),/Your team/);assert.match(render('de'),/Dein Team/);assert.ok(!render('en','corporate','',{name:'<script>'}).includes('<script>'));});

test('activity choice validates both supported values and rejects forged or repeated categories',()=>{for(const activity of ['corporate_volunteering','corporate_event']){const p=good();p.set('activity_choice',activity);assert.equal(validate(p).activity_choice,activity);}assert.equal(validate(good()).activity_choice,null);for(const activity of ['sponsor','clubs','']){const p=good();p.set('activity_choice',activity);assert.equal(validate(p),null);}const p=good();p.append('activity_choice','corporate_event');p.append('activity_choice','corporate_volunteering');assert.equal(validate(p),null);});
