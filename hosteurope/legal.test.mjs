import test from 'node:test';
import assert from 'node:assert/strict';
import {legalRoute,renderLegal} from './legal.mjs';

test('legal routes resolve bilingual imprint, privacy and terms pages',()=>{
 assert.deepEqual(legalRoute('/imprint'),{kind:'imprint',lang:'en'});
 assert.deepEqual(legalRoute('/impressum'),{kind:'imprint',lang:'de'});
 assert.deepEqual(legalRoute('/de/impressum'),{kind:'imprint',lang:'de'});
 assert.deepEqual(legalRoute('/privacy'),{kind:'privacy',lang:'en'});
 assert.deepEqual(legalRoute('/datenschutz'),{kind:'privacy',lang:'de'});
 assert.deepEqual(legalRoute('/de/datenschutz'),{kind:'privacy',lang:'de'});
 assert.deepEqual(legalRoute('/terms'),{kind:'terms',lang:'en'});
 assert.deepEqual(legalRoute('/agb'),{kind:'terms',lang:'de'});
 assert.deepEqual(legalRoute('/de/agb'),{kind:'terms',lang:'de'});
 assert.equal(legalRoute('/admin'),null);
});

test('legal pages match site language switcher and omit public email',()=>{
 for(const [kind,lang,needles] of [
  ['imprint','en',['PlanetHike OÜ','17233027','Järvevana tee 9','/#enquiry']],
  ['imprint','de',['PlanetHike OÜ','17233027','Järvevana tee 9','/de/#enquiry']],
  ['privacy','en',['enquiry type','24 months','enquiry form']],
  ['privacy','de',['Art der Anfrage','24 Monate','Anfrageformular']],
  ['terms','en',['B2B corporate Social Days','quoted individually','Payment &amp; Invoicing','SEPA bank transfer','50% non-refundable booking deposit','14 days before the event date','event insurance','rescheduling']],
  ['terms','de',['B2B Corporate Social Days','individuell angeboten','Zahlung &amp; Rechnungsstellung','SEPA-Überweisung','50 %ige nicht erstattungsfähige Buchungsanzahlung','14 Tage vor dem Veranstaltungstermin','Versicherungsschutz','Verschiebung']],
 ]){
  const html=renderLegal(kind,lang);
  for(const needle of needles)assert.match(html,new RegExp(needle.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')));
  assert.doesNotMatch(html,/hello@runyourevent\.com|mailto:/);
  assert.match(html,lang==='en'?/href="\/imprint"/:/href="\/impressum"/);
  assert.match(html,lang==='en'?/href="\/privacy"/:/href="\/datenschutz"/);
  assert.match(html,lang==='en'?/href="\/terms"/:/href="\/agb"/);
  assert.match(html,/hreflang="en"/);assert.match(html,/hreflang="de"/);
 }
});
