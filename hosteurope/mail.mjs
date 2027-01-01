import nodemailer from 'nodemailer';

const DEFAULT_HOST='mail.runyourevent.com';
const DEFAULT_PORT=465;
const DEFAULT_FROM='noreply@runyourevent.com';
const DEFAULT_FROM_FALLBACK='hello@runyourevent.com';

export function sanitizeHeader(value){
 return String(value??'').replace(/[\u0000-\u001F\u007F]+/g,' ').replace(/\s+/g,' ').trim();
}

export function mailConfig(env=process.env){
 const transport=String(env.MAIL_TRANSPORT||'smtp').trim().toLowerCase()||'smtp';
 const port=Number(env.SMTP_PORT||DEFAULT_PORT);
 return {
  transport:['smtp','resend','mailgun'].includes(transport)?transport:'smtp',
  host:String(env.SMTP_HOST||DEFAULT_HOST).trim()||DEFAULT_HOST,
  port:Number.isFinite(port)&&port>0?port:DEFAULT_PORT,
  user:String(env.SMTP_USER||''),
  password:String(env.SMTP_PASSWORD||''),
  from:sanitizeHeader(env.MAIL_FROM||DEFAULT_FROM)||DEFAULT_FROM,
  fromFallback:sanitizeHeader(env.MAIL_FROM_FALLBACK||DEFAULT_FROM_FALLBACK)||DEFAULT_FROM_FALLBACK,
  admin:sanitizeHeader(env.ADMIN_NOTIFY_EMAIL||''),
  resendKey:String(env.RESEND_API_KEY||''),
  mailgunKey:String(env.MAILGUN_API_KEY||''),
  mailgunDomain:String(env.MAILGUN_DOMAIN||'').trim(),
 };
}

export function enquiryEventType(enquiry={}){
 if(enquiry.request_type==='claim')return 'Profile claim';
 if(enquiry.request_type==='remove')return 'Profile removal';
 if(enquiry.kind==='club')return 'Club';
 if(enquiry.kind==='sponsor')return 'Sponsorship';
 return 'Corporate';
}

export function buildEnquiryAlert(enquiry,now=new Date()){
 const eventType=enquiryEventType(enquiry);
 const name=sanitizeHeader(enquiry.contact_name);
 const email=sanitizeHeader(enquiry.email);
 const subject=sanitizeHeader(`[RunYourEvent] New ${eventType}: ${name} (${email})`);
 const lines=[
  'Timestamp: '+now.toISOString(),
  'Name: '+String(enquiry.contact_name??''),
  'Email: '+String(enquiry.email??''),
  'Event type: '+eventType,
  'Organization: '+String(enquiry.organization??''),
  'Region: '+String(enquiry.region??''),
 ];
 if(enquiry.team_size!=null&&enquiry.team_size!=='')lines.push('Team size: '+enquiry.team_size);
 if(enquiry.language)lines.push('Language: '+enquiry.language);
 if(enquiry.enquiry_id)lines.push('Reference: '+enquiry.enquiry_id);
 lines.push('Submitted details:','',String(enquiry.details??''),'','Action taken: stored in enquiries table, status new');
 return {subject,text:lines.join('\n'),eventType,name,email};
}

function logMailError(err,log=console.error){
 log('Mail alert failed: '+(err&&(err.code||err.name)||'error'));
}

export function isSenderRejection(err){
 const code=Number(err?.responseCode||err?.statusCode||0);
 if(code<500||code>599)return false;
 const command=String(err?.command||'').toUpperCase().replace(/\s+/g,' ').trim();
 if(command==='MAIL FROM'||command==='MAILFROM')return true;
 const text=`${err?.response||''} ${err?.message||''} ${err?.code||''}`;
 return /sender|relay|mail from|from address|not allowed to send/i.test(text);
}

function smtpTransport(cfg){
 return nodemailer.createTransport({
  host:cfg.host,
  port:cfg.port,
  secure:cfg.port===465,
  auth:cfg.user&&cfg.password?{user:cfg.user,pass:cfg.password}:undefined,
  tls:{minVersion:'TLSv1.2',rejectUnauthorized:true},
  connectionTimeout:15000,
  greetingTimeout:15000,
  socketTimeout:30000,
 });
}

async function sendViaResend(cfg,message){
 if(!cfg.resendKey)throw Object.assign(Error('Mail transport is not configured'),{code:'MAIL_CONFIG'});
 const res=await fetch('https://api.resend.com/emails',{
  method:'POST',
  headers:{Authorization:'Bearer '+cfg.resendKey,'Content-Type':'application/json'},
  body:JSON.stringify({from:message.from,to:[message.to],subject:message.subject,text:message.text}),
 });
 if(!res.ok)throw Object.assign(Error('Mail transport rejected the message'),{code:'MAIL_SEND'});
}

async function sendViaMailgun(cfg,message){
 if(!cfg.mailgunKey||!cfg.mailgunDomain)throw Object.assign(Error('Mail transport is not configured'),{code:'MAIL_CONFIG'});
 const body=new URLSearchParams({from:message.from,to:message.to,subject:message.subject,text:message.text});
 const res=await fetch('https://api.mailgun.net/v3/'+encodeURIComponent(cfg.mailgunDomain)+'/messages',{
  method:'POST',
  headers:{Authorization:'Basic '+Buffer.from('api:'+cfg.mailgunKey).toString('base64')},
  body,
 });
 if(!res.ok)throw Object.assign(Error('Mail transport rejected the message'),{code:'MAIL_SEND'});
}

async function deliver(cfg,payload,transport){
 if(transport)return transport.sendMail(payload);
 if(cfg.transport==='resend')return sendViaResend(cfg,payload);
 if(cfg.transport==='mailgun')return sendViaMailgun(cfg,payload);
 const smtp=smtpTransport(cfg);
 try{return await smtp.sendMail(payload);}
 finally{smtp.close();}
}

export async function sendMail(message,{env=process.env,transport,log=console.error}={}){
 const cfg=mailConfig(env);
 const payload={
  from:sanitizeHeader(message.from||cfg.from),
  to:sanitizeHeader(message.to||cfg.admin),
  subject:sanitizeHeader(message.subject),
  text:String(message.text??''),
 };
 if(!payload.to)throw Object.assign(Error('Mail recipient is not configured'),{code:'MAIL_CONFIG'});
 try{
  return await deliver(cfg,payload,transport);
 }catch(err){
  const smtpLike=Boolean(transport)||cfg.transport==='smtp';
  if(!smtpLike||!isSenderRejection(err)||!cfg.fromFallback||cfg.fromFallback===payload.from)throw err;
  log('Mail sender rejected, retrying fallback');
  return deliver(cfg,{...payload,from:cfg.fromFallback},transport);
 }
}

export async function sendEnquiryAlert(enquiry,options={}){
 const log=options.log||console.error;
 try{
  const cfg=mailConfig(options.env||process.env);
  if(!cfg.admin&&!options.transport){
   log('Mail alert skipped: ADMIN_NOTIFY_EMAIL unset');
   return {skipped:true};
  }
  const alert=buildEnquiryAlert(enquiry,options.now||new Date());
  await sendMail({to:cfg.admin||'admin@example.test',subject:alert.subject,text:alert.text},{env:options.env,transport:options.transport,log});
  return {sent:true,subject:alert.subject};
 }catch(err){
  logMailError(err,log);
  return {sent:false};
 }
}

export function notifyEnquiry(enquiry,options={}){
 const run=()=>sendEnquiryAlert(enquiry,options);
 try{
  if(typeof setImmediate==='function')setImmediate(run);
  else Promise.resolve().then(run);
 }catch(err){
  logMailError(err,options.log||console.error);
 }
}
