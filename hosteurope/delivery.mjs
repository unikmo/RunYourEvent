import {randomUUID} from 'node:crypto';
import {WorkflowError,validId} from './workflow.mjs';
export const deliveryActions=new Set(['attendance','finalize','invoice_record','invoice_paid','certificate']);
const need=(ok,msg)=>{if(!ok)throw new WorkflowError(msg);};
const str=(p,k,max=3000)=>{const s=String(p.get(k)||'').trim();need(s.length>0&&s.length<=max,'Invalid '+k);return s;};
const id=(p,k)=>{const s=str(p,k,36);need(validId(s),'Invalid identifier');return s;};
export function parseMinutes(s){need(typeof s==='string'&&/^\d{1,3}$/.test(s)&&Number(s)<=480,'Minutes must be 0–480, excluding breaks');return Number(s);}
export function parseDate(s){need(/^\d{4}-\d{2}-\d{2}$/.test(s)&&!Number.isNaN(Date.parse(s))&&new Date(s).toISOString().slice(0,10)===s,'Invalid date');return s;}
const row=async(c,sql,args)=>{const [r]=await c.execute(sql,args);return r[0];};
const audit=(c,a,i)=>c.execute('INSERT INTO operations_audit(action,object_id) VALUES (?,?)',[a,i]);
export async function deliveryAction(pool,p){
 const a=p.get('action');need(deliveryActions.has(a),'Unknown delivery action');
 const c=await pool.getConnection();
 try{
 await c.beginTransaction();
 const b=id(p,'booking_id');
 const booking=await row(c,"SELECT b.*,q.amount_cents,j.title,j.project_date,DATE_FORMAT(j.project_date,'%Y-%m-%d') AS event_day,(j.project_date<=CURRENT_DATE) AS date_reached FROM bookings b JOIN quotes q ON q.id=b.quote_id JOIN projects j ON j.id=b.project_id WHERE b.id=? FOR UPDATE",[b]);need(booking,'Booking not found');
 if(a==='attendance'){
 need(booking.state==='confirmed'&&Number(booking.date_reached)===1,'Attendance requires an active booking on or after project date');
 const part=id(p,'participant_id'),minutes=parseMinutes(String(p.get('minutes')||'')),ref=str(p,'club_ref',250);
 const r=await row(c,"SELECT id FROM participants WHERE id=? AND booking_id=? AND state='accepted' FOR UPDATE",[part,b]);need(r,'Accepted participant required');
 await c.execute('INSERT INTO attendance(participant_id,minutes,club_verification_ref) VALUES (?,?,?) ON DUPLICATE KEY UPDATE minutes=VALUES(minutes),club_verification_ref=VALUES(club_verification_ref),verified_at=CURRENT_TIMESTAMP',[part,minutes,ref]);await audit(c,a,part);
 }else if(a==='finalize'){
 need(booking.state==='confirmed'&&Number(booking.date_reached)===1,'Active booking on or after project date required');
 const totals=await row(c,"SELECT COUNT(p.id) AS accepted_count,COUNT(a.participant_id) AS recorded_count,COALESCE(SUM(a.minutes>0),0) AS participant_count,COALESCE(SUM(a.minutes),0) AS verified_minutes FROM participants p LEFT JOIN attendance a ON a.participant_id=p.id WHERE p.booking_id=? AND p.state='accepted'",[b]);
 need(Number(totals.accepted_count)===Number(totals.recorded_count),'Record every accepted participant, including zero minutes for no-shows');
 need(Number(totals.verified_minutes)>0,'No verified work; do not mark as completed');
 await c.execute('INSERT INTO impact_reports(booking_id,outcome,club_verification_ref,participant_count,verified_minutes) VALUES (?,?,?,?,?)',[b,str(p,'outcome'),str(p,'club_ref',250),Number(totals.participant_count),Number(totals.verified_minutes)]);
 await c.execute("UPDATE bookings SET state='completed' WHERE id=?",[b]);await c.execute("UPDATE projects SET state='closed' WHERE id=?",[booking.project_id]);await audit(c,a,b);
 }else if(a==='invoice_record'){
 need(['confirmed','completed'].includes(booking.state),'Active or completed booking required');
 const issued=parseDate(str(p,'issued_on',10)),due=parseDate(str(p,'due_on',10));need(due>=issued,'Due date precedes invoice date');
 const date=await row(c,"SELECT CURRENT_DATE>=? AS issued_valid",[issued]);need(Number(date.issued_valid)===1,'Invoice cannot be future dated');
 const number=str(p,'invoice_number',100),ref=str(p,'document_ref',250),i=randomUUID();
 need(!(await row(c,'SELECT id FROM invoice_records WHERE booking_id=? OR invoice_number=?',[b,number])),'Invoice already recorded');
 await c.execute('INSERT INTO invoice_records(id,booking_id,invoice_number,document_ref,amount_cents,issued_on,due_on) VALUES (?,?,?,?,?,?,?)',[i,b,number,ref,booking.amount_cents,issued,due]);await audit(c,a,i);
 }else if(a==='invoice_paid'){
 const r=await row(c,'SELECT id,paid_at FROM invoice_records WHERE booking_id=? FOR UPDATE',[b]);need(r&&!r.paid_at,'Unpaid invoice required');
 await c.execute('UPDATE invoice_records SET paid_at=CURRENT_TIMESTAMP,payment_ref=? WHERE id=?',[str(p,'payment_ref',250),r.id]);await audit(c,a,r.id);
 }else if(a==='certificate'){
 need(booking.state==='completed','Finalize verified impact report first');
 const part=id(p,'participant_id'),r=await row(c,"SELECT p.name,a.minutes FROM participants p JOIN attendance a ON a.participant_id=p.id WHERE p.id=? AND p.booking_id=? AND p.state='accepted' AND a.minutes>0",[part,b]);need(r&&r.name,'Verified participating employee required');
 need(!(await row(c,'SELECT id FROM participation_certificates WHERE participant_id=?',[part])),'Certificate already issued');
 const i=randomUUID();await c.execute('INSERT INTO participation_certificates(id,participant_id,participant_name,project_title,project_date,minutes) VALUES (?,?,?,?,?,?)',[i,part,r.name,booking.title,booking.event_day,r.minutes]);await audit(c,a,i);
 }
 await c.commit();
 }catch(err){await c.rollback();if(err.code==='ER_DUP_ENTRY')throw new WorkflowError('Record already exists');throw err;}finally{c.release();}
}
