import assert from 'node:assert/strict';
const base=new URL(process.env.SITE_ORIGIN);
assert.equal(base.protocol,'https:');
assert.ok(base.hostname.startsWith('staging.'),'Refusing non-staging target');
const request=(path,options={})=>fetch(new URL(path,base),{redirect:'manual',signal:AbortSignal.timeout(15000),...options});
for(const [path,needle] of [['/','Your team'],['/de','Ihr Team'],['/health','ok'],['/imprint','17233027'],['/impressum','17233027'],['/de/impressum','17233027'],['/privacy','Privacy Policy'],['/datenschutz','Datenschutzerklärung'],['/de/datenschutz','Datenschutzerklärung'],['/terms','Terms & Conditions'],['/agb','Allgemeine Geschäftsbedingungen'],['/de/agb','Allgemeine Geschäftsbedingungen'],['/robots.txt','Allow: /$'],['/sitemap.xml','/impressum']]){
 const r=await request(path);assert.equal(r.status,200);const body=await r.text();assert.ok(body.includes(needle));assert.ok(!body.includes('hello@runyourevent.com'));console.log('PASS '+path);
}
for(const name of ['community-day','makeover','grounds','matchday','skills']){const r=await request('/assets/'+name+'.webp');assert.equal(r.status,200);assert.equal(r.headers.get('content-type'),'image/webp');const b=Buffer.from(await r.arrayBuffer());assert.equal(b.toString('ascii',8,12),'WEBP');console.log('PASS photo '+name);}
assert.equal((await request('/favicon.svg')).status,200);
assert.equal((await request('/admin')).status,401);
assert.equal((await request('/admin/')).status,401);
assert.match((await request('/admin/')).headers.get('x-robots-tag')||'',/noindex, nofollow, noarchive/);
assert.equal((await request('/admin/delivery')).status,401);
assert.equal((await request('/admin/certificate?id=bad')).status,401);
assert.equal((await request('/enquiry',{method:'POST',headers:{origin:'https://invalid.example','content-type':'application/x-www-form-urlencoded'},body:'kind=corporate'})).status,403);
assert.equal((await request('/enquiry',{method:'POST',headers:{origin:base.origin,'content-type':'application/x-www-form-urlencoded'},body:'kind=invalid'})).status,400);
assert.equal((await request('/enquiry',{method:'POST',headers:{origin:base.origin,'content-type':'application/x-www-form-urlencoded'},body:'x'.repeat(17000)})).status,413);
console.log('PASS anonymous admin denial and invalid enquiry rejection');
