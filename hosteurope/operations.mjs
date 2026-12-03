import {escapeHtml as e} from './content.mjs';
import {authorized,action,respond,WorkflowError} from './workflow.mjs';
const page=(title,body)=>'<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>'+e(title)+'</title><style>body{font:16px/1.5 system-ui;max-width:1100px;margin:32px auto;padding:16px}article,form{border:1px solid #ccc;padding:16px;margin:12px 0}label{display:block;margin:8px 0}input,textarea,select{display:block;max-width:100%;padding:8px}textarea{width:95%}button{padding:10px}code{overflow-wrap:anywhere}</style><main><h1>'+e(title)+'</h1>'+body+'</main></html>';
const field=(n,label,type='text')=>'<label>'+e(label)+'<input required name="'+n+'" type="'+type+'"></label>';
const area=(n,label)=>'<label>'+e(label)+'<textarea required name="'+n+'"></textarea></label>';
const hidden=(n,v)=>'<input type="hidden" name="'+n+'" value="'+e(v)+'">';
const form=(a,body,label)=>'<form method="post" action="/admin/action">'+hidden('action',a)+body+'<button>'+e(label)+'</button></form>';
const select=(n,label,rows,display)=>'<label>'+e(label)+'<select required name="'+n+'"><option value="">Select</option>'+rows.map(r=>'<option value="'+e(r.id)+'">'+e(display(r))+'</option>').join('')+'</select></label>';
async function dashboard(pool){
 const query=async sql=>(await pool.query(sql))[0];
 const [en,pr,qs,bs]=await Promise.all([query('SELECT * FROM enquiries ORDER BY created_at DESC LIMIT 200'),query('SELECT * FROM projects ORDER BY project_date DESC LIMIT 200'),query('SELECT * FROM quotes ORDER BY created_at DESC LIMIT 200'),query('SELECT b.*,q.team_size FROM bookings b JOIN quotes q ON q.id=b.quote_id ORDER BY b.created_at DESC LIMIT 200')]);
 const cards=en.map(r=>'<article><b>'+e(r.organization)+'</b> · '+e(r.kind)+' · '+e(r.status)+'<p>'+e(r.contact_name)+' · '+e(r.email)+' · '+e(r.region)+'</p><p>'+e(r.details)+'</p>'+(r.status==='new'?form('qualify',hidden('enquiry_id',r.id),'Qualify')+form('decline',hidden('enquiry_id',r.id),'Decline'):'')+'</article>').join('');
 return page('RunYourEvent operations','<p>Private operator workspace. Quotes and agreements are sent and verified manually. No automatic payment or email claims.</p><h2>Enquiries</h2>'+cards+'<h2>Register club project</h2>'+form('project',select('club_id','Qualified club',en.filter(r=>r.kind==='club'&&r.status==='qualified'),r=>r.organization)+field('title','Project title')+area('scope','Agreed scope')+field('venue','Venue')+field('date','Date','date')+field('capacity','Maximum participants','number')+area('safety','Safety, insurance, supervision confirmation'),'Create project')+'<h2>Projects</h2>'+pr.map(r=>'<article>'+e(r.title)+' · '+e(r.state)+' · '+e(r.venue)+' · '+e(r.capacity)+'</article>').join('')+'<h2>Prepare quote (EUR)</h2>'+form('quote',select('enquiry_id','Corporate enquiry',en.filter(r=>r.kind==='corporate'&&r.status==='qualified'),r=>r.organization)+select('project_id','Available project',pr.filter(r=>r.state==='available'),r=>r.title)+field('team_size','Team size','number')+field('amount_cents','Agreed total in euro cents','number')+area('terms','Scope, tax, costs, cancellation and payment terms'),'Create draft')+'<h2>Quotes</h2>'+qs.map(r=>'<article>'+e(r.id)+' · EUR '+e((r.amount_cents/100).toFixed(2))+' · '+e(r.state)+'<p>'+e(r.terms)+'</p>'+(r.state==='draft'?form('issue',hidden('quote_id',r.id),'Record quote sent'):r.state==='issued'?form('book',hidden('quote_id',r.id)+field('agreement_ref','Written acceptance and payment-terms evidence'),'Confirm booking'):'')+'</article>').join('')+'<h2>Bookings and invitations</h2>'+bs.map(r=>'<article>'+e(r.id)+' · '+e(r.state)+' · '+e(r.team_size)+' participants'+(r.state==='confirmed'?form('invite',hidden('booking_id',r.id)+field('email','Employee email','email'),'Generate private invitation'):'')+'</article>').join(''));
}
export async function operations(req,res,u,pool,origin,send,readBody){
 if(!u.pathname.startsWith('/admin')&&u.pathname!=='/invite')return false;
 try{
 if(u.pathname.startsWith('/admin')){
 if(!authorized(req.headers.authorization,process.env.OPERATOR_SECRET)){res.writeHead(401,{'WWW-Authenticate':'Basic realm="RunYourEvent Operations"','Cache-Control':'no-store','X-Robots-Tag':'noindex'});res.end('Authentication required');return true;}
 if(req.method==='GET'&&u.pathname==='/admin'){send(res,200,await dashboard(pool));return true;}
 if(req.method==='POST'&&u.pathname==='/admin/action'){
 const p=await readBody(req);const result=await action(pool,p);
 if(result.token){send(res,200,page('Private invitation','<p>Copy this link and send only to the intended employee. It is not sent automatically.</p><code>'+e(origin+'/invite?token='+result.token)+'</code><p><a href="/admin">Back</a></p>'));return true;}
 res.writeHead(303,{'Location':'/admin','Cache-Control':'no-store'});res.end();return true;
 }
 }else{
 if(req.method==='GET'){const token=u.searchParams.get('token')||'';if(!/^[a-f0-9]{64}$/.test(token))throw new WorkflowError('Invalid invitation');send(res,200,page('Your Social Day invitation / Deine Einladung','<form method="post" action="/invite">'+hidden('token',token)+'<label>Name / Name<input name="name" maxlength="150"></label><button name="decision" value="accepted">Accept / Zusagen</button> <button name="decision" value="declined">Decline / Absagen</button></form>'));return true;}
 if(req.method==='POST'){const p=await readBody(req);await respond(pool,String(p.get('token')||''),p.get('decision'),String(p.get('name')||''));send(res,200,page('Response recorded / Antwort gespeichert','<p>Thank you. / Vielen Dank.</p>'));return true;}
 }
 send(res,404,'Not found','text/plain');
 }catch(err){if(err instanceof WorkflowError)send(res,400,page('Unable to complete request', '<p>'+e(err.message)+'</p>'));else throw err;}
 return true;
}
