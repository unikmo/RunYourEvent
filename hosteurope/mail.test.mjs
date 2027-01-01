import test from 'node:test';
import assert from 'node:assert/strict';
import {buildEnquiryAlert,notifyEnquiry,sanitizeHeader,sendEnquiryAlert} from './mail.mjs';

const enquiry={
 kind:'corporate',
 language:'en',
 organization:'Example Ltd',
 contact_name:'Ada Lovelace',
 email:'ada@example.com',
 region:'Bonn',
 team_size:12,
 details:'Half-day Social Day in spring',
 enquiry_id:'11111111-1111-4111-8111-111111111111',
};

test('enquiry alert uses the required subject and body',async()=>{
 const sent=[];
 const now=new Date('2027-01-01T18:00:00.000Z');
 const result=await sendEnquiryAlert(enquiry,{
  now,
  env:{ADMIN_NOTIFY_EMAIL:'ops@example.test',MAIL_FROM:'noreply@runyourevent.com'},
  transport:{sendMail:async message=>{sent.push(message);return {accepted:[message.to]};}},
 });
 assert.equal(result.sent,true);
 assert.equal(sent.length,1);
 assert.equal(sent[0].to,'ops@example.test');
 assert.equal(sent[0].from,'noreply@runyourevent.com');
 assert.equal(sent[0].subject,'[RunYourEvent] New Corporate: Ada Lovelace (ada@example.com)');
 assert.match(sent[0].text,/Timestamp: 2027-01-01T18:00:00.000Z/);
 assert.match(sent[0].text,/Name: Ada Lovelace/);
 assert.match(sent[0].text,/Email: ada@example.com/);
 assert.match(sent[0].text,/Half-day Social Day in spring/);
 assert.match(sent[0].text,/Action taken: stored in enquiries table, status new/);
});

test('club, sponsorship and profile requests use distinct event types',()=>{
 assert.equal(buildEnquiryAlert({...enquiry,kind:'club'}).subject,'[RunYourEvent] New Club: Ada Lovelace (ada@example.com)');
 assert.equal(buildEnquiryAlert({...enquiry,kind:'sponsor'}).subject,'[RunYourEvent] New Sponsorship: Ada Lovelace (ada@example.com)');
 assert.equal(buildEnquiryAlert({...enquiry,kind:'club',request_type:'claim'}).subject,'[RunYourEvent] New Profile claim: Ada Lovelace (ada@example.com)');
 assert.equal(buildEnquiryAlert({...enquiry,kind:'club',request_type:'remove'}).subject,'[RunYourEvent] New Profile removal: Ada Lovelace (ada@example.com)');
});

test('mail failures are logged and not thrown',async()=>{
 const logs=[];
 const result=await sendEnquiryAlert(enquiry,{
  env:{ADMIN_NOTIFY_EMAIL:'ops@example.test'},
  log:message=>logs.push(message),
  transport:{sendMail:async()=>{throw Object.assign(Error('smtp refused'),{code:'ECONNECTION'});}},
 });
 assert.equal(result.sent,false);
 assert.deepEqual(logs,['Mail alert failed: ECONNECTION']);
 assert.doesNotMatch(logs.join('\n'),/password|api[_-]?key|secret/i);
});

test('header values cannot inject CRLF fields',async()=>{
 assert.equal(sanitizeHeader('Ada\r\nBcc: evil@example.com'),'Ada Bcc: evil@example.com');
 const sent=[];
 await sendEnquiryAlert({
  ...enquiry,
  contact_name:'Ada\r\nBcc: evil@example.com',
  email:'ada@example.com\nCc: evil@example.com',
 },{
  env:{ADMIN_NOTIFY_EMAIL:'ops@example.test\r\nBcc: evil@example.com',MAIL_FROM:'noreply@runyourevent.com\nX-Injected: yes'},
  transport:{sendMail:async message=>{sent.push(message);return {accepted:[message.to]};}},
 });
 assert.equal(sent.length,1);
 for(const value of [sent[0].to,sent[0].from,sent[0].subject]){
  assert.doesNotMatch(value,/[\r\n]/);
 }
 assert.equal(sent[0].subject,'[RunYourEvent] New Corporate: Ada Bcc: evil@example.com (ada@example.com Cc: evil@example.com)');
 assert.doesNotMatch(JSON.stringify({to:sent[0].to,from:sent[0].from,subject:sent[0].subject}),/\nBcc:|\nCc:|\nX-Injected:/);
});

test('sender rejection retries once from MAIL_FROM_FALLBACK',async()=>{
 const sent=[];
 const logs=[];
 const result=await sendEnquiryAlert(enquiry,{
  env:{ADMIN_NOTIFY_EMAIL:'ops@example.test',MAIL_FROM:'noreply@runyourevent.com',MAIL_FROM_FALLBACK:'hello@runyourevent.com',SMTP_PASSWORD:'super-secret'},
  log:message=>logs.push(message),
  transport:{sendMail:async message=>{
   sent.push(message);
   if(message.from==='noreply@runyourevent.com')throw Object.assign(Error('Sender address rejected'),{code:'EENVELOPE',responseCode:553,command:'MAIL FROM',response:'553 5.7.1 Sender address rejected'});
   return {accepted:[message.to]};
  }},
 });
 assert.equal(result.sent,true);
 assert.equal(sent.length,2);
 assert.equal(sent[0].from,'noreply@runyourevent.com');
 assert.equal(sent[1].from,'hello@runyourevent.com');
 assert.equal(sent[1].to,'ops@example.test');
 assert.deepEqual(logs,['Mail sender rejected, retrying fallback']);
 assert.doesNotMatch(logs.join('\n'),/password|super-secret|api[_-]?key|secret/i);
});

test('recipient rejection does not retry the fallback sender',async()=>{
 const sent=[];
 const logs=[];
 const result=await sendEnquiryAlert(enquiry,{
  env:{ADMIN_NOTIFY_EMAIL:'ops@example.test',MAIL_FROM:'noreply@runyourevent.com'},
  log:message=>logs.push(message),
  transport:{sendMail:async message=>{
   sent.push(message);
   throw Object.assign(Error('Mailbox unavailable'),{code:'EENVELOPE',responseCode:550,command:'RCPT TO'});
  }},
 });
 assert.equal(result.sent,false);
 assert.equal(sent.length,1);
 assert.equal(sent[0].from,'noreply@runyourevent.com');
 assert.deepEqual(logs,['Mail alert failed: EENVELOPE']);
});

test('notifyEnquiry does not throw when the transport fails',async()=>{
 const logs=[];
 notifyEnquiry(enquiry,{
  env:{ADMIN_NOTIFY_EMAIL:'ops@example.test'},
  log:message=>logs.push(message),
  transport:{sendMail:async()=>{throw Object.assign(Error('down'),{code:'ETIMEDOUT'});}},
 });
 await new Promise(resolve=>setImmediate(resolve));
 await new Promise(resolve=>setImmediate(resolve));
 assert.deepEqual(logs,['Mail alert failed: ETIMEDOUT']);
});
