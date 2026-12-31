import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {spawn} from 'node:child_process';
import {mkdir} from 'node:fs/promises';
const base='http://127.0.0.1:3109';
const env={...process.env,SITE_ORIGIN:'https://staging.example.invalid',DB_HOST:'127.0.0.1',DB_NAME:'rye_staging_test',DB_USER:'unused',DB_PASSWORD:'unused',RATE_LIMIT_SECRET:'r'.repeat(48),OPERATOR_SECRET:'o'.repeat(48),OPERATOR_TOTP_SECRET:'A'.repeat(32),PRIVACY_CONTACT:'qa@example.invalid',OPERATOR_NAME:'Synthetic QA',OPERATOR_ADDRESS:'Synthetic address',PORT:'3109'};
const app=spawn(process.execPath,['server.mjs'],{env,stdio:'inherit'});
let browser;
try{
 for(let i=0;i<60;i++){try{const r=await fetch(base);if(r.ok)break;}catch{}await new Promise(r=>setTimeout(r,200));if(i===59)throw Error('server startup failed');}
 await mkdir('browser-results',{recursive:true});
 browser=await chromium.launch({channel:'chrome',headless:true,args:['--no-sandbox']});
 let passed=0;
 for(const lang of ['en','de'])for(const width of [1440,768,390,320]){
  const page=await browser.newPage({viewport:{width,height:900},deviceScaleFactor:1});
  const errors=[];page.on('pageerror',e=>errors.push(String(e)));page.on('response',res=>{if(res.status()>=400)errors.push(res.status()+' '+res.url())});page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
  const path=lang==='de'?'/de':'/';
  const res=await page.goto(base+path);assert.equal(res.status(),200);
  assert.match(res.headers()['content-security-policy'],/img-src 'self'/);
  assert.equal(await page.locator('html').getAttribute('lang'),lang);
  assert.match(await page.locator('h1').innerText(),lang==='en'?/Your team. One day./:/Ihr Team. Ein Tag./);
  assert.equal(await page.locator('.activity').count(),4);assert.equal(await page.locator('.packages .offer').count(),3);
  assert.equal(await page.locator('.packages .package-price').count(),3);
  assert.doesNotMatch(await res.text(),/hello@runyourevent\.com/);
  assert.match(await page.locator('.packages').innerText(),lang==='en'?/From €1,800/:/Ab 1.800 €/);
  assert.equal(await page.locator('img').count(),5);
  const srcs=await page.locator('img').evaluateAll(imgs=>imgs.map(img=>img.getAttribute('src')));
  assert.deepEqual(srcs,['/assets/community-day.webp','/assets/makeover.webp','/assets/grounds.webp','/assets/matchday.webp','/assets/skills.webp']);
  assert.equal(new Set(srcs).size,srcs.length);
  for(const image of await page.locator('img').all()){await image.scrollIntoViewIfNeeded();await image.evaluate(el=>el.decode());assert.ok(await image.evaluate(el=>el.naturalWidth>0&&el.alt.trim().length>0));}
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1),'horizontal overflow '+lang+' '+width);
  assert.equal(await page.locator('form').getAttribute('action'),'/enquiry');
  assert.equal(await page.locator('input[name=lang]').inputValue(),lang);
  assert.equal(await page.locator('select[name=kind]').inputValue(),'corporate');
  assert.equal(await page.locator('.club-link').getAttribute('href'),lang==='de'?'/de/vereine':'/clubs');
  assert.ok(await page.locator('input[name=email]').evaluate(e=>e.type==='email'&&e.required));
  await page.locator('a[href="#services"]').last().click();assert.equal(new URL(page.url()).hash,'#services');
  assert.equal(errors.length,0,errors.join('\n'));
  for(const selector of ['.button.secondary','.button.light']){const el=page.locator(selector).first();await el.hover();const colors=await el.evaluate(el=>{const s=getComputedStyle(el);return [s.color,s.backgroundColor]});const luminance=c=>{const a=c.match(/[\d.]+/g).slice(0,3).map(Number).map(v=>{v/=255;return v<=0.04045?v/12.92:((v+0.055)/1.055)**2.4});return a[0]*.2126+a[1]*.7152+a[2]*.0722};const a=colors.map(luminance).sort((a,b)=>a-b);assert.ok((a[1]+.05)/(a[0]+.05)>=4.5,'hover contrast '+selector+' '+colors.join(' / '));}
  await page.mouse.move(0,0);await page.evaluate(()=>window.scrollTo({top:0,behavior:'instant'}));
  await page.screenshot({path:'browser-results/'+lang+'-'+width+'.png',fullPage:true});
  for(const format of ['team-impact','club-impact-day','annual-impact']){
    await page.goto(base+path);
    await page.locator('.packages .offer a[href*="format='+format+'"]').click();
    await page.waitForURL('**/*format='+format+'#enquiry');
    assert.equal(await page.locator('select[name=corporate_format]').inputValue(),format);
  }
  await page.locator('a[href="?kind=contact#enquiry"]').click();
  await page.waitForURL('**/*kind=contact#enquiry');
  assert.equal(await page.locator('input[name=source]').inputValue(),'operator-contact');
  assert.equal(await page.locator('input[name=organization]').count(),0);
  await page.goto(base+path+'?kind=club#enquiry');assert.equal(await page.locator('select[name=kind]').inputValue(),'club');
  await page.goto(base+path+'?kind=sponsor#enquiry');assert.equal(await page.locator('select[name=kind]').inputValue(),'sponsor');
  await page.goto(base+(lang==='de'?'/de/vereine':'/clubs'));assert.equal(await page.locator('input[name=kind]').inputValue(),'club');assert.equal(await page.locator('form').getAttribute('action'),'/enquiry');
  assert.equal(await page.locator('form [required]').count(),6);
  assert.equal(await page.locator('input[name=source]').inputValue(),'club-listing');
  assert.equal(await page.locator('select[name=offer_type] option').count(),4);
  await page.goto(base+'/vereinsprofile?name=Judoschule&lang='+lang);
  assert.equal(await page.locator('a[href*="type=offer"]').count(),1);
  await page.locator('a[href*="type=offer"]').click();
  assert.equal(await page.locator('input[name=request_type]').inputValue(),'offer');
  assert.equal(await page.locator('input[name=organization]').inputValue(),'Judoschule Bonn e.V.');
  await page.close();console.log('PASS '+lang+' '+width+'px');passed++;
 }
 for(const name of ['community-day','makeover','grounds','matchday','skills']){const res=await fetch(base+'/assets/'+name+'.webp');assert.equal(res.status,200);assert.equal(res.headers.get('content-type'),'image/webp');const b=Buffer.from(await res.arrayBuffer());assert.equal(b.toString('ascii',0,4),'RIFF');assert.equal(b.toString('ascii',8,12),'WEBP');}
 assert.equal((await fetch(base+'/assets/not-allowed.webp')).status,404);
 assert.equal((await fetch(base+'/enquiry',{method:'POST',headers:{origin:'https://other.invalid','content-type':'application/x-www-form-urlencoded'},body:'kind=corporate'})).status,403);
 assert.equal((await fetch(base+'/enquiry',{method:'POST',headers:{origin:env.SITE_ORIGIN,'content-type':'application/x-www-form-urlencoded'},body:'kind=corporate&lang=en'})).status,400);
 console.log('PASS '+passed+' language/viewport combinations; five image responses, allowlist and form rejection.');
}finally{await browser?.close();app.kill();}
