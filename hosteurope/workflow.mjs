import {randomUUID,randomBytes,createHash,timingSafeEqual} from 'node:crypto';
export const tokenHash=t=>createHash('sha256').update(t).digest('hex');
export const validId=s=>/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(s);
export function authorized(header,secret){
 if(!secret||secret.length<32||typeof header!=='string'||!header.startsWith('Basic '))return false;
 const supplied=Buffer.from(header.slice(6),'base64').toString('utf8');
 return timingSafeEqual(Buffer.from(tokenHash(supplied),'hex'),Buffer.from(tokenHash('operator:'+secret),'hex'));
}
export class WorkflowError extends Error {}
function need(ok,msg){if(!ok)throw new WorkflowError(msg);}
const str=(p,k,max=3000)=>{const s=String(p.get(k)||'').trim();need(s.length>0&&s.length<=max,'Invalid '+k);return s;};
const id=(p,k)=>{const s=str(p,k,36);need(validId(s),'Invalid identifier');return s;};
const integer=(p,k,max)=>{const s=str(p,k,12),n=Number(s);need(/^\d+$/.test(s)&&Number.isSafeInteger(n)&&n>0&&n<=max,'Invalid '+k);return n;};
const row=async(c,sql,args)=>{const [r]=await c.execute(sql,args);return r[0];};
async function tx(pool,fn){const c=await pool.getConnection();try{await c.beginTransaction();const result=await fn(c);await c.commit();return result;}catch(e){await c.rollback();throw e;}finally{c.release();}}
const audit=(c,a,i)=>c.execute('INSERT INTO operations_audit(action,object_id) VALUES (?,?)',[a,i]);
export async function action(pool,p){
 return tx(pool,async c=>{
 const a=p.get('action');
 if(a==='qualify'||a==='decline'){
 const i=id(p,'enquiry_id');const [r]=await c.execute("UPDATE enquiries SET status=? WHERE id=? AND status='new'",[a==='qualify'?'qualified':'declined',i]);need(r.affectedRows===1,'Enquiry is not new');await audit(c,a,i);
 }else if(a==='project'){
 const club=id(p,'club_id'),r=await row(c,"SELECT id FROM enquiries WHERE id=? AND kind='club' AND status='qualified' FOR UPDATE",[club]);need(r,'Qualify club first');
 const date=str(p,'date',10);need(/^\d{4}-\d{2}-\d{2}$/.test(date)&&!Number.isNaN(Date.parse(date))&&new Date(date).toISOString().slice(0,10)===date&&date>=new Date().toISOString().slice(0,10),'Invalid date');
 const i=randomUUID();await c.execute('INSERT INTO projects(id,club_enquiry_id,title,scope,venue,project_date,capacity,safety_notes) VALUES (?,?,?,?,?,?,?,?)',[i,club,str(p,'title',200),str(p,'scope'),str(p,'venue',250),date,integer(p,'capacity',500),str(p,'safety')]);await audit(c,a,i);
 }else if(a==='quote'){
 const en=id(p,'enquiry_id'),project=id(p,'project_id'),n=integer(p,'team_size',500);
 const e=await row(c,"SELECT id FROM enquiries WHERE id=? AND kind='corporate' AND status='qualified' FOR UPDATE",[en]);need(e,'Qualified corporate enquiry required');
 const pr=await row(c,"SELECT capacity FROM projects WHERE id=? AND state='available' AND project_date>=CURRENT_DATE FOR UPDATE",[project]);need(pr&&n<=pr.capacity,'Project unavailable or insufficient capacity');
 const i=randomUUID();await c.execute('INSERT INTO quotes(id,enquiry_id,project_id,team_size,amount_cents,terms) VALUES (?,?,?,?,?,?)',[i,en,project,n,integer(p,'amount_cents',100000000),str(p,'terms')]);await audit(c,a,i);
 }else if(a==='issue'){
 const i=id(p,'quote_id');const [r]=await c.execute("UPDATE quotes SET state='issued' WHERE id=? AND state='draft'",[i]);need(r.affectedRows===1,'Draft required');await audit(c,a,i);
 }else if(a==='book'){
 const i=id(p,'quote_id'),q=await row(c,"SELECT * FROM quotes WHERE id=? AND state='issued' FOR UPDATE",[i]);need(q,'Issued quote required');
 const e=await row(c,"SELECT id FROM enquiries WHERE id=? AND status='qualified' FOR UPDATE",[q.enquiry_id]);need(e,'Enquiry already converted or unavailable');
 const [r]=await c.execute("UPDATE projects SET state='reserved' WHERE id=? AND state='available' AND capacity>=? AND project_date>=CURRENT_DATE",[q.project_id,q.team_size]);need(r.affectedRows===1,'Project unavailable');
 const ref=str(p,'agreement_ref',250),b=randomUUID();await c.execute("UPDATE quotes SET state='accepted',agreement_ref=? WHERE id=?",[ref,i]);await c.execute('INSERT INTO bookings(id,quote_id,project_id) VALUES (?,?,?)',[b,i,q.project_id]);await c.execute("UPDATE enquiries SET status='converted' WHERE id=?",[q.enquiry_id]);await audit(c,a,b);
 }else if(a==='invite'){
 const b=id(p,'booking_id'),email=str(p,'email',254).toLowerCase();need(/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email),'Invalid email');
 const booking=await row(c,"SELECT b.id,q.team_size,p.project_date FROM bookings b JOIN quotes q ON q.id=b.quote_id JOIN projects p ON p.id=b.project_id WHERE b.id=? AND b.state='confirmed' AND p.project_date>=CURRENT_DATE FOR UPDATE",[b]);need(booking,'Active booking required');
 const count=await row(c,'SELECT COUNT(*) AS n FROM participants WHERE booking_id=?',[b]);need(Number(count.n)<booking.team_size,'Team capacity reached');
 const token=randomBytes(32).toString('hex'),i=randomUUID();await c.execute('INSERT INTO participants(id,booking_id,email,token_hash,expires_at) VALUES (?,?,?,?,DATE_ADD(UTC_TIMESTAMP(),INTERVAL 7 DAY))',[i,b,email,tokenHash(token)]);await audit(c,a,i);return {token};
 }else throw new WorkflowError('Unknown action');
 return {};
 });
}
export async function respond(pool,token,decision,name){
 need(/^[a-f0-9]{64}$/.test(token)&&['accepted','declined'].includes(decision),'Invalid invitation');
 need(typeof name==='string'&&name.length<=150&&(decision==='declined'||name.trim().length>0),'Invalid name');
 return tx(pool,async c=>{const r=await row(c,"SELECT p.id FROM participants p JOIN bookings b ON b.id=p.booking_id JOIN projects j ON j.id=b.project_id WHERE p.token_hash=? AND p.state='invited' AND p.expires_at>UTC_TIMESTAMP() AND b.state='confirmed' AND j.project_date>=CURRENT_DATE FOR UPDATE",[tokenHash(token)]);need(r,'Invitation expired or already used');await c.execute('UPDATE participants SET state=?,name=? WHERE id=?',[decision,decision==='accepted'?name.trim():null,r.id]);await audit(c,'participant_'+decision,r.id);});
}
