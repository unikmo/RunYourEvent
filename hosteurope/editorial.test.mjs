import test from 'node:test';
import assert from 'node:assert/strict';
import {render} from './content.mjs';
import {renderRedesign} from './redesigned.mjs';
import {renderClubPage} from './club-page.mjs';
import {renderLegal} from './legal.mjs';

function words(text){
 return String(text).replace(/<[^>]+>/g,' ').replace(/&amp;/g,'&').replace(/&#39;/g,"'").replace(/&[a-z]+;/gi,' ').replace(/\s+/g,' ').trim().split(' ').filter(Boolean);
}

function collect(html,pattern){
 return [...html.matchAll(pattern)].map(match=>match[1]);
}

function assertHeadline(text,label){
 const count=words(text).length;
 assert.ok(count>0,label+' is empty');
 assert.ok(count<10,label+' has '+count+' words: '+words(text).join(' '));
}

function assertSubhead(text,label){
 const count=words(text).length;
 assert.ok(count>0,label+' is empty');
 assert.ok(count<25,label+' has '+count+' words: '+words(text).join(' '));
}

test('public headlines stay under 10 words and hero subheads under 25',()=>{
 for(const lang of ['en','de']){
  for(const html of [render(lang),renderRedesign(lang)]){
   for(const heading of collect(html,/<h1\b[^>]*>([\s\S]*?)<\/h1>/gi))assertHeadline(heading,lang+' h1');
   for(const heading of collect(html,/<h2\b[^>]*>([\s\S]*?)<\/h2>/gi))assertHeadline(heading,lang+' h2');
   const lead=html.match(/<p class="lead">([\s\S]*?)<\/p>/);
   assert.ok(lead,lang+' hero lead missing');
   assertSubhead(lead[1],lang+' hero lead');
  }
  const club=renderClubPage(lang);
  assertHeadline(club.match(/<h1>([\s\S]*?)<\/h1>/)[1],lang+' club h1');
  for(const heading of collect(club,/<h2\b[^>]*>([\s\S]*?)<\/h2>/gi))assertHeadline(heading,lang+' club h2');
  assertSubhead(club.match(/<p class="intro">([\s\S]*?)<\/p>/)[1],lang+' club intro');
  for(const kind of ['imprint','privacy','terms']){
   const html=renderLegal(kind,lang);
   assertHeadline(html.match(/<h1>([\s\S]*?)<\/h1>/)[1],lang+' '+kind+' h1');
   for(const heading of collect(html,/<h2\b[^>]*>([\s\S]*?)<\/h2>/gi))assertHeadline(heading,lang+' '+kind+' h2');
   const lead=html.match(/<main[\s\S]*?<h1>[\s\S]*?<\/h1><p>([\s\S]*?)<\/p>/);
   assert.ok(lead,lang+' '+kind+' lead missing');
   assertSubhead(lead[1],lang+' '+kind+' lead');
  }
 }
});
