import assert from 'node:assert/strict';
import mysql from 'mysql2/promise';
import {chromium} from 'playwright';
import {randomUUID} from 'node:crypto';
if(process.env.ALLOW_SYNTHETIC_TEST!=='yes'||!process.env.DB_NAME?.includes('staging'))throw Error('Synthetic staging only');
const base='http://127.0.0.1:3101';
const db=await mysql.createConnection({host:process.env.DB_HOST,user:process.env.DB_USER,password:process.env.DB_PASSWORD,database:process.env.DB_NAME});
const browser=await chromium.launch({headless:true});
try {
 for(const [width,height] of [[1280,900],[375,812]])for(const lang of ['en','de']){
  const page=await browser.newPage({viewport:{width,height}});
  await page.goto(base+(lang==='de'?'/de/':'/'));
  const radios=page.locator('input[name=activity_choice]');
  assert.equal(await radios.count(),2);
  const a=radios.nth(0),b=radios.nth(1);
  const bg=radio=>radio.evaluate(el=>getComputedStyle(el.nextElementSibling).backgroundColor);
  const fg=radio=>radio.evaluate(el=>getComputedStyle(el.nextElementSibling).color);
  assert.equal(await a.isChecked(),true);
  assert.equal(await bg(a),'rgb(32, 74, 59)');
  assert.equal(await fg(a),'rgb(255, 255, 255)');
  await b.locator('..').click();
  assert.equal(await b.isChecked(),true);
  assert.equal(await bg(b),'rgb(32, 74, 59)');
  assert.equal(await bg(a),'rgb(255, 255, 255)');
  assert.equal(await page.locator('.rye-activity-options').evaluate(el=>el.scrollWidth<=el.clientWidth+1),true);
  await b.focus();await page.keyboard.press('ArrowLeft');assert.equal(await a.isChecked(),true);
  await page.close();
  console.log('PASS Playwright '+lang+' '+width);
 }
 for(const activity of ['corporate_volunteering','corporate_event']){
  const tag='Synthetic '+randomUUID();
  const payload=new URLSearchParams({kind:'corporate',lang:'en',organization:tag,contact_name:'Test',email:randomUUID()+'@example.invalid',region:'Bonn',details:'Synthetic only',activity_choice:activity});
  const response=await fetch(base+'/enquiry',{method:'POST',headers:{origin:process.env.SITE_ORIGIN},body:payload,redirect:'manual'});
  assert.equal(response.status,303);
  const [rows]=await db.execute('SELECT activity_choice FROM enquiries WHERE organization=?',[tag]);
  assert.equal(rows.length,1);assert.equal(rows[0].activity_choice,activity);
 }
 console.log('PASS real HTTP to MariaDB persistence for both choices');
}finally{await browser.close();await db.end();}
