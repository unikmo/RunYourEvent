import test from 'node:test';
import assert from 'node:assert/strict';
import {robotsTxt,sitemapXml} from './seo.mjs';

test('robots.txt is a strict public allow-list',()=>{
 const txt=robotsTxt();
 for(const line of ['Allow: /$','Allow: /imprint','Allow: /impressum','Allow: /privacy','Allow: /datenschutz','Allow: /terms','Allow: /agb','Allow: /assets/','Allow: /sitemap.xml','Disallow: /admin/','Disallow: /api/','Disallow: /data/','Disallow: /']) assert.match(txt,new RegExp('^'+line.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'$','m'));
 assert.doesNotMatch(txt,/Allow: \/admin/);
});

test('sitemap lists canonical public URLs from SITE_ORIGIN',()=>{
 const xml=sitemapXml('https://runyourevent.com');
 for(const path of ['/','/imprint','/impressum','/privacy','/datenschutz','/terms','/agb','/de/']) assert.match(xml,new RegExp('<loc>https://runyourevent.com'+path.replace('/','\\/')+'</loc>'));
 assert.doesNotMatch(xml,/\/admin|\/de\/impressum|hello@/);
});
