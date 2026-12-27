import {escapeHtml as e} from './content.mjs';
import {action,respond,WorkflowError} from './workflow.mjs';
import {deliveryActions,deliveryAction} from './delivery.mjs';
import {activeSession,login,logout,cookie} from './session.mjs';
import {changeActions,changeAction} from './changes.mjs';
import {clubs,profileState,setProfileState} from './club-directory.mjs';
const page=(title,body)=>'<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex, nofollow"><title>'+e(title)+'</title><style>body{font:16px/1.5 system-ui;max-width:1100px;margin:32px auto;padding:16px}article,form{border:1px solid #ccc;padding:16px;margin:12px 0}label{display:block;margin:8px 0}input,textarea,select{display:block;max-width:100%;padding:8px}textarea{width:95%}button{padding:10px}code{overflow-wrap:anywhere}</style><main><h1>'+e(title)+'</h1>'+body+'</main></html>';
const field=(n,label,type='text')=>'<label>'+e(label)+'<input required name="'+n+'" type="'+type+'"></label>';
const area=(n,label)=>'<label>'+e(label)+'<textarea required name="'+n+'"></textarea></label>';
const hidden=(n,v)=>'<input type="hidden" name="'+n+'" value="'+e(v)+'">';
const form=(a,body,label)=>'<form method="post" action="/admin/action">'+hidden('action',a)+body+'<button>'+e(label)+'</button></form>';
const select=(n,label,rows,display)=>'<label>'+e(label)+'<select required name="'+n+'"><option value="">Select</option>'+rows.map(r=>'<option value="'+e(r.id)+'">'+e(display(r))+'</option>').join('')+'</select></label>';
async function dashboard(pool){
 const query=async sql=>(await pool.query(sql))[0];
 const [en,pr,qs,bs]=await Promise.all([query('SELECT * FROM enquiries ORDER BY created_at DESC LIMIT 200'),query('SELECT * FROM projects ORDER BY project_date DESC LIMIT 200'),query('SELECT * FROM quotes ORDER BY created_at DESC LIMIT 200'),query('SELECT b.*,q.team_size FROM bookings b JOIN quotes q ON q.id=b.quote_id ORDER BY b.created_at DESC LIMIT 200')]);
 const cards=en.map(r=>'<article><b>'+e(r.organization)+'</b> · '+e(r.kind)+' · '+e(r.status)+'<p>'+e(r.contact_name)+' · '+e(r.email)+' · '+e(r.region)+(r.team_size?' · team '+e(r.team_size):'')+'</p><p>'+e(r.language)+' · '+e(r.created_at instanceof Date?r.created_at.toISOString():r.created_at)+'</p><p>'+e(r.details)+'</p>'+(r.status==='new'?form('qualify',hidden('enquiry_id',r.id),'Qualify')+form('decline',hidden('enquiry_id',r.id),'Decline'):'')+'</article>').join('');
 return page('RunYourEvent operations','<p>Private operator workspace. <form method="post" action="/admin/logout"><button>Sign out</button></form> Quotes and agreements are sent and verified manually. No automatic payment or email claims.</p><p><a href="/admin/profiles">Club profile verification and removal</a> · <a href="/admin/delivery">Attendance, impact reports, invoices and certificates</a></p><h2>Enquiries</h2>'+cards+'<h2>Register club project</h2>'+form('project',select('club_id','Qualified club',en.filter(r=>r.kind==='club'&&r.status==='qualified'),r=>r.organization)+field('title','Project title')+area('scope','Agreed scope')+field('venue','Venue')+field('date','Date','date')+field('capacity','Maximum participants','number')+area('safety','Safety, insurance, supervision confirmation'),'Create project')+'<h2>Projects</h2>'+pr.map(r=>'<article>'+e(r.title)+' · '+e(r.state)+' · '+e(r.venue)+' · '+e(r.capacity)+'</article>').join('')+'<h2>Prepare quote (EUR)</h2>'+form('quote',select('enquiry_id','Corporate enquiry',en.filter(r=>r.kind==='corporate'&&r.status==='qualified'),r=>r.organization)+select('project_id','Available project',pr.filter(r=>r.state==='available'),r=>r.title)+field('team_size','Team size','number')+field('amount_cents','Agreed total in euro cents','number')+area('terms','Scope, tax, costs, cancellation and payment terms'),'Create draft')+'<h2>Quotes</h2>'+qs.map(r=>'<article>'+e(r.id)+' · EUR '+e((r.amount_cents/100).toFixed(2))+' · '+e(r.state)+'<p>'+e(r.terms)+'</p>'+(r.state==='draft'?form('issue',hidden('quote_id',r.id),'Record quote sent'):r.state==='issued'?form('book',hidden('quote_id',r.id)+field('agreement_ref','Written acceptance and payment-terms evidence'),'Confirm booking'):'')+'</article>').join('')+'<h2>Bookings and invitations</h2>'+bs.map(r=>'<article>'+e(r.id)+' · '+e(r.state)+' · '+e(r.team_size)+' participants'+(r.state==='confirmed'?form('invite',hidden('booking_id',r.id)+field('email','Employee email','email'),'Generate private invitation'):'')+'</article>').join(''));
}
export async function operations(req,res,u,pool,origin,send,readBody){
 if(!u.pathname.startsWith('/admin')&&u.pathname!=='/invite')return false;
 try{
 if(u.pathname.startsWith('/admin')){
 if(u.pathname==='/admin/login'&&req.method==='POST'){const p=await readBody(req),token=await login(pool,p.get('password'),p.get('code'));if(!token){send(res,401,page('Sign-in unsuccessful','<p>Check credentials or try later.</p><a href="/admin">Back</a>'));return true;}res.writeHead(303,{'Location':'/admin','Set-Cookie':cookie(token),'Cache-Control':'no-store'});res.end();return true;}
 if(!await activeSession(pool,req.headers.cookie)){send(res,401,page('Operator sign-in','<form method="post" action="/admin/login"><label>Password<input type="password" name="password" required autocomplete="current-password"></label><label>Authenticator code<input name="code" inputmode="numeric" pattern="[0-9]{6}" maxlength="6" required autocomplete="one-time-code"></label><button>Sign in</button></form>'));return true;}
 if(u.pathname==='/admin/logout'&&req.method==='POST'){await readBody(req);await logout(pool,req.headers.cookie);res.writeHead(303,{'Location':'/admin','Set-Cookie':cookie('',0),'Cache-Control':'no-store'});res.end();return true;}
 if(req.method==='GET'&&u.pathname==='/admin/delivery'){send(res,200,await deliveryDashboard(pool));return true;}
 if(req.method==='GET'&&u.pathname==='/admin/profiles'){send(res,200,await profilesDashboard(pool));return true;}
 if(req.method==='GET'&&u.pathname==='/admin/certificate'){const [r]=await pool.execute('SELECT * FROM participation_certificates WHERE id=?',[u.searchParams.get('id')||'']);if(!r[0]){send(res,404,'Not found','text/plain');return true;}const c=r[0];send(res,200,page('Certificate of participation / Teilnahmebescheinigung','<p>RunYourEvent</p><h2>'+e(c.participant_name)+'</h2><p>'+e(c.project_title)+' · '+e(new Date(c.project_date).toISOString().slice(0,10))+'</p><p>'+e(c.minutes)+' verified minutes / bestätigte Minuten</p><p>Reference / Referenz: '+e(c.id)+'</p><p>Participation record, not a professional qualification or accredited certification.</p><p>Teilnahmenachweis, keine berufliche Qualifikation oder akkreditierte Zertifizierung.</p>'));return true;}
 if(req.method==='GET'&&(u.pathname==='/admin'||u.pathname==='/admin/')){send(res,200,await dashboard(pool));return true;}
 if(req.method==='POST'&&u.pathname==='/admin/action'){
 const p=await readBody(req);if(['profile_claim','profile_remove'].includes(p.get('action'))){const slug=p.get('profile_slug'),request=p.get('action')==='profile_claim'?'CLAIM':'REMOVE',evidence=String(p.get('evidence')||'').trim();if(!clubs.some(c=>c.slug===slug)||evidence.length<8||evidence.length>500)throw new WorkflowError('A club and independent verification evidence are required');const [rows]=await pool.execute("SELECT id FROM enquiries WHERE kind='club' AND status='qualified' AND details LIKE ? LIMIT 1",['[PROFILE '+request+' '+slug+']%']);if(!rows.length)throw new WorkflowError('Qualify the matching profile request first');await setProfileState(slug,request==='CLAIM'?'claimed':'removed',evidence);res.writeHead(303,{'Location':'/admin/profiles','Cache-Control':'no-store'});res.end();return true;}if(changeActions.has(p.get('action'))){await changeAction(pool,p);res.writeHead(303,{'Location':'/admin/delivery','Cache-Control':'no-store'});res.end();return true;}if(deliveryActions.has(p.get('action'))){await deliveryAction(pool,p);res.writeHead(303,{'Location':'/admin/delivery','Cache-Control':'no-store'});res.end();return true;}const result=await action(pool,p);
 if(result.token){send(res,200,page('Private invitation','<p>Send this page address and private code only to the intended employee. They are not sent automatically.</p><p><code>'+e(origin+'/invite')+'</code></p><p>Private code: <code>'+e(result.token)+'</code></p><p><a href="/admin">Back</a></p>'));return true;}
 res.writeHead(303,{'Location':'/admin','Cache-Control':'no-store'});res.end();return true;
 }
 }else{
 if(req.method==='GET'){send(res,200,page('Your Social Day invitation / Deine Einladung','<form method="post" action="/invite"><label>Private invitation code / Privater Einladungscode<input name="token" pattern="[a-f0-9]{64}" maxlength="64" required autocomplete="off"></label><label>Name / Name<input name="name" maxlength="150"></label><button name="decision" value="accepted">Accept / Zusagen</button> <button name="decision" value="declined">Decline / Absagen</button></form>'));return true;}
 if(req.method==='POST'){const p=await readBody(req);await respond(pool,String(p.get('token')||''),p.get('decision'),String(p.get('name')||''));send(res,200,page('Response recorded / Antwort gespeichert','<p>Thank you. / Vielen Dank.</p>'));return true;}
 }
 send(res,404,'Not found','text/plain');
 }catch(err){if(err instanceof WorkflowError)send(res,400,page('Unable to complete request', '<p>'+e(err.message)+'</p>'));else throw err;}
 return true;
}

async function profilesDashboard(pool){
 const state=await profileState(),[requests]=await pool.query("SELECT organization,status,details FROM enquiries WHERE kind='club' AND (details LIKE '[PROFILE CLAIM %' OR details LIKE '[PROFILE REMOVE %') ORDER BY created_at DESC LIMIT 200");
 const choices=clubs.filter(c=>state[c.slug]?.status!=='removed').map(c=>({id:c.slug,name:c.name}));
 const requestList=requests.map(r=>'<article><b>'+e(r.organization)+'</b> · '+e(r.status)+'<p>'+e(r.details)+'</p></article>').join('');
 const decision=a=>form(a,select('profile_slug','Club',choices,r=>r.name)+area('evidence','Independent verification evidence (contact the club via an independently verified official channel)') ,a==='profile_claim'?'Mark verified':'Remove from directory');
 return page('Club profile review','<p><a href="/admin">Back to operations</a></p><p>First review and qualify the matching request in Enquiries. Independently verify the requester using the club’s official contact details. Do not rely on the contact supplied in the request alone.</p><h2>Requests</h2>'+requestList+'<h2>Decision</h2>'+decision('profile_claim')+decision('profile_remove'));
}

async function deliveryDashboard(pool){
 const [bs]=await pool.query("SELECT b.*,j.title,DATE_FORMAT(j.project_date,'%Y-%m-%d') AS event_day,q.amount_cents,e.organization FROM bookings b JOIN projects j ON j.id=b.project_id JOIN quotes q ON q.id=b.quote_id JOIN enquiries e ON e.id=q.enquiry_id ORDER BY j.project_date DESC LIMIT 200");
 let html='<p><a href="/admin">Back to operations</a></p><p>Record only documented attendance and actual invoices/payment evidence. Reports are aggregate, not ESG certification. Certificates are private and print-ready.</p>';
 for(const b of bs){
 const [ps]=await pool.execute("SELECT p.id,p.name,p.state,a.minutes,c.id AS certificate_id FROM participants p LEFT JOIN attendance a ON a.participant_id=p.id LEFT JOIN participation_certificates c ON c.participant_id=p.id WHERE p.booking_id=? AND p.state='accepted' ORDER BY p.name",[b.id]);
 const [rs]=await pool.execute('SELECT * FROM impact_reports WHERE booking_id=?',[b.id]);
 const [is]=await pool.execute('SELECT * FROM invoice_records WHERE booking_id=?',[b.id]);
 const [changes]=await pool.execute('SELECT kind,reason,evidence_ref,after_json,created_at FROM change_records WHERE booking_id=? ORDER BY created_at DESC',[b.id]);
 const h=hidden('booking_id',b.id);
 html+='<article><h2>'+e(b.title)+' · '+e(b.organization)+'</h2><p>'+e(b.event_day)+' · '+e(b.state)+' · EUR '+e((b.amount_cents/100).toFixed(2))+'</p><h3>Attendance</h3>';
 for(const p of ps){
 const ph=h+hidden('participant_id',p.id);
 html+='<p>'+e(p.name)+' · '+(p.minutes===null?'Not recorded':e(p.minutes)+' minutes')+'</p>';
 if(b.state==='confirmed'&&p.minutes===null)html+=form('attendance',ph+field('minutes','Verified minutes (0 = no-show, max 480)','number')+field('club_ref','Club confirmation reference'),'Record attendance');
 if(b.state==='confirmed'&&p.minutes!==null)html+=form('attendance_correction',ph+field('minutes','Corrected minutes','number')+area('reason','Correction reason')+field('evidence_ref','Club evidence'),'Record correction');
 if(p.certificate_id)html+=form('certificate_correction',ph+area('requested_change','Requested certificate correction')+area('reason','Reason')+field('evidence_ref','Evidence'),'Register review');
 if(p.certificate_id)html+='<p><a href="/admin/certificate?id='+e(p.certificate_id)+'">Print participation certificate</a></p>';
 else if(b.state==='completed'&&p.minutes>0)html+=form('certificate',ph,'Issue participation certificate');
 }
 if(b.state==='confirmed')html+=form('finalize',h+area('outcome','Actual project results')+field('club_ref','Club final confirmation reference'),'Finalize impact report');
 if(rs[0])html+='<h3>Final impact report</h3><p>Verified participants: '+e(rs[0].participant_count)+' · verified hours: '+e((rs[0].verified_minutes/60).toFixed(2))+'</p><p>'+e(rs[0].outcome)+'</p>';
 html+='<h3>Invoice record</h3>';
 if(!is[0]&&['confirmed','completed'].includes(b.state))html+=form('invoice_record',h+field('invoice_number','Actual external invoice number')+field('document_ref','Private accounting document reference')+field('issued_on','Invoice date','date')+field('due_on','Due date','date'),'Record issued invoice');
 if(is[0]){const i=is[0];html+='<p>'+e(i.invoice_number)+' · EUR '+e((i.amount_cents/100).toFixed(2))+' · '+(i.paid_at?'Paid (recorded)':'Unpaid')+'</p>';if(!i.paid_at)html+=form('invoice_paid',h+field('payment_ref','Bank receipt or accounting reference'),'Record received payment');}
 if(b.state==='confirmed')html+=form('cancel',h+area('reason','Cancellation reason')+field('evidence_ref','Agreement reference'),'Cancel booking (no invoice or attendance)');
 if(rs[0])html+=form('report_correction',h+area('requested_change','Requested report correction')+area('reason','Reason')+field('evidence_ref','Evidence'),'Register review');
 if(is[0])html+=form('invoice_correction',h+area('requested_change','External accounting correction required')+area('reason','Reason')+field('evidence_ref','Evidence'),'Register review');
 if(changes.length)html+='<h3>Change history / unresolved reviews</h3>'+changes.map(x=>'<p>'+e(x.kind)+' · '+e(x.reason)+' · '+e(x.evidence_ref)+' · '+e(x.after_json)+'</p>').join('');
 html+='</article>';
 }
 return page('Delivery and financial records',html);
}
