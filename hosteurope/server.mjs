import http from 'node:http';
import {readFile} from 'node:fs/promises';
import {randomUUID,createHmac} from 'node:crypto';
import mysql from 'mysql2/promise';
import {renderRedesign as render} from './redesigned.mjs';
import {legalRoute,renderLegal} from './legal.mjs';
import {robotsTxt,sitemapXml} from './seo.mjs';
import {renderClubPage} from './club-page.mjs';
import {directoryPage,profilePage,profileRequestPage,profileState} from './club-directory.mjs';
import {validate} from './validation.mjs';
import {operations} from './operations.mjs';
import {WorkflowError} from './workflow.mjs';
import {notifyEnquiry} from './mail.mjs';
const required=['SITE_ORIGIN','DB_HOST','DB_NAME','DB_USER','DB_PASSWORD','RATE_LIMIT_SECRET','OPERATOR_SECRET','OPERATOR_TOTP_SECRET','PRIVACY_CONTACT','OPERATOR_NAME','OPERATOR_ADDRESS'];
for(const k of required)if(!process.env[k])throw Error('Missing configuration: '+k);
if(process.env.OPERATOR_SECRET.length<8)throw Error('OPERATOR_SECRET must contain at least 8 characters');
if(!/^[A-Z2-7]{32,}$/.test(process.env.OPERATOR_TOTP_SECRET))throw Error('OPERATOR_TOTP_SECRET must be base32 encoded and contain at least 160 bits');
if(process.env.RATE_LIMIT_SECRET.length<32)throw Error('RATE_LIMIT_SECRET must contain at least 32 characters');
const origin=new URL(process.env.SITE_ORIGIN).origin;
if(!origin.startsWith('https://'))throw Error('HTTPS required');
const pool=mysql.createPool({host:process.env.DB_HOST,port:Number(process.env.DB_PORT||3306),database:process.env.DB_NAME,user:process.env.DB_USER,password:process.env.DB_PASSWORD,connectionLimit:4,charset:'utf8mb4'});
function send(res,status,body,type='text/html; charset=utf-8',indexable=false){res.writeHead(status,{'Content-Type':type,'Cache-Control':'no-store','X-Content-Type-Options':'nosniff','X-Frame-Options':'DENY','Referrer-Policy':'strict-origin',...(!indexable?{'X-Robots-Tag':res.adminNoArchive?'noindex, nofollow, noarchive':'noindex, nofollow'}:{}),'Content-Security-Policy':"default-src 'none'; img-src 'self'; style-src 'unsafe-inline'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'"});res.end(body);}
function hardenAdmin(res){
 res.adminNoArchive=true;
 const writeHead=res.writeHead.bind(res);
 res.writeHead=(status,reason,headers)=>{
  if(reason&&typeof reason==='object'){reason={...reason,'X-Robots-Tag':'noindex, nofollow, noarchive'};return writeHead(status,reason);}
  headers={...(headers||{}),'X-Robots-Tag':'noindex, nofollow, noarchive'};
  return reason===undefined?writeHead(status,headers):writeHead(status,reason,headers);
 };
}
async function readBody(req){
 if(req.headers.origin!==origin||!String(req.headers['content-type']||'').startsWith('application/x-www-form-urlencoded'))throw new WorkflowError('Forbidden request');
 let body='';for await(const chunk of req){body+=chunk;if(Buffer.byteLength(body)>16000)throw new WorkflowError('Request too large');}
 return new URLSearchParams(body);
}
const server=http.createServer(async(req,res)=>{
 try{
 const u=new URL(req.url,origin),lang=['/de','/de/','/de/vereine'].includes(u.pathname)?'de':'en';
 if(u.pathname==='/admin'||u.pathname.startsWith('/admin/'))hardenAdmin(res);
 if(req.method==='GET'&&u.pathname==='/robots.txt')return send(res,200,robotsTxt(),'text/plain; charset=utf-8');
 if(req.method==='GET'&&u.pathname==='/sitemap.xml')return send(res,200,sitemapXml(origin),'application/xml; charset=utf-8',process.env.STAGING!=='yes');
 if(req.method==='GET' && u.pathname==='/favicon.svg'){const body=await readFile(new URL('./public/assets/favicon.svg',import.meta.url));res.writeHead(200,{'Content-Type':'image/svg+xml','Content-Length':body.length,'Cache-Control':'public, max-age=3600','X-Content-Type-Options':'nosniff','Content-Security-Policy':"default-src 'none'; sandbox"});return res.end(body);}
 if(req.method==='GET' && /^\/assets\/(makeover|grounds|matchday|skills|community-day)\.webp$/.test(u.pathname)){
 const body=await readFile(new URL('./public'+u.pathname,import.meta.url));
 res.writeHead(200,{'Content-Type':'image/webp','Content-Length':body.length,'Cache-Control':'public, max-age=3600','X-Content-Type-Options':'nosniff'});return res.end(body);
 }
 if(await operations(req,res,u,pool,origin,send,readBody))return;
 if(req.method==='GET'&&u.pathname==='/health'){await pool.query('SELECT 1');return send(res,200,'ok','text/plain');}
 if(req.method==='GET'&&u.pathname==='/vereinsprofile')return send(res,200,await directoryPage(process.env.STAGING==='yes',u.searchParams));
 const match=u.pathname.match(/^\/vereinsprofile\/([a-z0-9-]+)(\/anfrage)?$/);
 if(req.method==='GET'&&match){const page=match[2]?await profileRequestPage(match[1],u.searchParams.get('type')||'',u.searchParams.get('received')==='1'?'sent':'',process.env.STAGING==='yes'):await profilePage(match[1],process.env.STAGING==='yes');return send(res,page?200:404,page||'Not found',page?'text/html; charset=utf-8':'text/plain');}
 if(req.method==='GET'&&['/clubs','/de/vereine'].includes(u.pathname))return send(res,200,renderClubPage(lang,u.searchParams.get('received')==='1'?'sent':'',process.env.STAGING==='yes'));
 if(req.method==='GET'&&['/','/de','/de/'].includes(u.pathname))return send(res,200,render(lang,u.searchParams.get('kind')||'corporate',u.searchParams.get('received')==='1'?'sent':'',process.env.STAGING==='yes'),'text/html; charset=utf-8',process.env.STAGING!=='yes');
 const legal=legalRoute(u.pathname);
 if(req.method==='GET'&&legal)return send(res,200,renderLegal(legal.kind,legal.lang,process.env.STAGING==='yes'),'text/html; charset=utf-8',process.env.STAGING!=='yes');
 if(req.method!=='POST'||u.pathname!=='/enquiry')return send(res,404,'Not found','text/plain');
 if(req.headers.origin!==origin||!String(req.headers['content-type']||'').startsWith('application/x-www-form-urlencoded'))return send(res,403,'Forbidden','text/plain');
 let body='';for await(const chunk of req){body+=chunk;if(Buffer.byteLength(body)>16000){return send(res,413,'Too large','text/plain');}}
 const p=new URLSearchParams(body),l=p.get('lang')==='de'?'de':'en';
 const clubPage=p.get('source')==='club-page';
 const directoryRequest=p.get('source')==='directory-request';
 if(String(p.get('website')||'').trim()){
  const destination=directoryRequest&&p.get('profile_slug')?`/vereinsprofile/${encodeURIComponent(p.get('profile_slug'))}/anfrage?type=${encodeURIComponent(p.get('request_type')||'')}&received=1`:(clubPage?(l==='de'?'/de/vereine':'/clubs'):(l==='de'?'/de':'/'))+'?received=1'+(clubPage?'':'#enquiry');
  res.writeHead(303,{'Location':destination,'Cache-Control':'no-store'});return res.end();
 }
 const d=validate(p);
 if(!d){const page=directoryRequest?await profileRequestPage(p.get('profile_slug'),p.get('request_type'),'error',process.env.STAGING==='yes'):clubPage?renderClubPage(l,'error',process.env.STAGING==='yes'):render(l,'corporate','error',process.env.STAGING==='yes');return send(res,400,page||'Invalid request');}
 if(directoryRequest){const state=await profileState(),status=state[d.profile_slug]?.status;if(status==='removed'||(status==='claimed'&&d.request_type==='claim'))return send(res,400,'Request unavailable','text/plain');}
 // Global and per-email throttles; never trust unverified proxy IP headers.
 const now=Math.floor(Date.now()/3600000);
 for(const [key,max] of [['global',60],['email:'+d.email.toLowerCase(),5]]){
 const bucket=createHmac('sha256',process.env.RATE_LIMIT_SECRET).update(key).digest('hex');
 await pool.execute('INSERT INTO rate_limits (bucket,window_start,hits) VALUES (?,?,1) ON DUPLICATE KEY UPDATE hits=IF(window_start=VALUES(window_start),hits+1,1),window_start=VALUES(window_start)',[bucket,now]);
 const [rows]=await pool.execute('SELECT hits FROM rate_limits WHERE bucket=?',[bucket]);if(rows[0].hits>max)return send(res,429,clubPage?renderClubPage(l,'error',process.env.STAGING==='yes'):render(l,d.kind,'error',process.env.STAGING==='yes'));
 }
 const c=await pool.getConnection(),enquiryId=randomUUID();try{await c.beginTransaction();await c.execute('INSERT INTO enquiries (id,kind,language,organization,contact_name,email,region,team_size,details) VALUES (?,?,?,?,?,?,?,?,?)',[enquiryId,d.kind,d.language,d.organization,d.contact_name,d.email,d.region,d.team_size,d.details]);await c.execute('INSERT INTO notification_queue(id,enquiry_id) VALUES (?,?)',[randomUUID(),enquiryId]);await c.commit();}catch(err){await c.rollback();throw err;}finally{c.release();}
 const destination=directoryRequest?`/vereinsprofile/${d.profile_slug}/anfrage?type=${d.request_type}&received=1`:(clubPage?(l==='de'?'/de/vereine':'/clubs'):(l==='de'?'/de':'/'))+'?received=1'+(clubPage?'':'#enquiry');
 res.writeHead(303,{'Location':destination,'Cache-Control':'no-store'});res.end();
 notifyEnquiry({...d,enquiry_id:enquiryId});
 }catch(err){console.error('Request failed:',err.code||err.name);if(!res.headersSent)send(res,503,'Service temporarily unavailable','text/plain');else res.end();}
});
server.requestTimeout=15000;server.headersTimeout=10000;
server.listen(Number(process.env.PORT||3101),'127.0.0.1');
