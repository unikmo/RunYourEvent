import mysql from 'mysql2/promise';
import nodemailer from 'nodemailer';
const env=process.env;
for(const k of ['SMTP_HOST','SMTP_FROM','SMTP_TO'])if(!env[k])throw Error('Missing '+k);
if(env.SMTP_TO!=='hello@runyourevent.com'||env.SMTP_FROM!=='hello@runyourevent.com')throw Error('Unexpected mail configuration');
const local=env.SMTP_MODE==='hosteurope-local',port=Number(env.SMTP_PORT||(local?25:465));
if(local&&(env.SMTP_HOST!=='localhost'||port!==25))throw Error('Local relay must use localhost port 25');
if(!local&&(env.SMTP_HOST!=='mail.runyourevent.com'||![465,587].includes(port)||!env.SMTP_USER||!env.SMTP_PASSWORD||env.SMTP_FROM!==env.SMTP_USER))throw Error('Expected authenticated Host Europe SMTP');
const smtp=nodemailer.createTransport({host:env.SMTP_HOST,port,secure:!local&&port===465,requireTLS:!local&&port===587,...(local?{ignoreTLS:true}:{auth:{user:env.SMTP_USER,pass:env.SMTP_PASSWORD},tls:{minVersion:'TLSv1.2',rejectUnauthorized:true}}),connectionTimeout:15000,greetingTimeout:15000,socketTimeout:30000});
try{
 if(process.argv.includes('--verify')){await smtp.verify();console.log(local?'Local SMTP relay connection verified; no message sent':'SMTP TLS and authentication verified; no message sent');}
 else if(process.argv.includes('--test')){const r=await smtp.sendMail({from:env.SMTP_FROM,to:env.SMTP_TO,subject:'RunYourEvent SMTP verification',text:'Synthetic internal notification test. No customer data.'});if(!r.accepted.includes(env.SMTP_TO))throw Error('Recipient not accepted');console.log('Test accepted by SMTP server; check inbox for delivery');}
 else{
 if(env.MAIL_WORKER_ENABLED!=='yes')throw Error('Mail worker disabled');
 const pool=mysql.createPool({host:env.DB_HOST,port:Number(env.DB_PORT||3306),user:env.DB_USER,password:env.DB_PASSWORD,database:env.DB_NAME,connectionLimit:1});
 try{
 const [rows]=await pool.query("SELECT id,enquiry_id FROM notification_queue WHERE state='pending' ORDER BY updated_at LIMIT 10");
 for(const r of rows){
 const [claim]=await pool.execute("UPDATE notification_queue SET state='sending' WHERE id=? AND state='pending'",[r.id]);if(claim.affectedRows!==1)continue;
 try{
 const result=await smtp.sendMail({from:env.SMTP_FROM,to:env.SMTP_TO,subject:'RunYourEvent: new enquiry',text:'A new enquiry is available in your private operations dashboard. Reference: '+r.enquiry_id+'\n'+new URL('/admin',env.SITE_ORIGIN).href,messageId:'<'+r.id+'@runyourevent.com>'});
 if(!result.accepted.includes(env.SMTP_TO))throw Error('Recipient not accepted');
 await pool.execute("UPDATE notification_queue SET state='sent' WHERE id=? AND state='sending'",[r.id]);
 console.log('SMTP accepted notification '+r.id);
 }catch(e){await pool.execute("UPDATE notification_queue SET state='review' WHERE id=? AND state='sending'",[r.id]);console.error('Notification requires review '+r.id);}
 }
 }finally{await pool.end();}
 }
}catch(e){console.error('Mail operation failed: '+(e.code||e.name));process.exitCode=1;}finally{smtp.close();}
