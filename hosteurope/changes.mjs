import {randomUUID} from 'node:crypto';
import {WorkflowError,validId} from './workflow.mjs';
import {parseMinutes} from './delivery.mjs';
export const changeActions=new Set(['cancel','attendance_correction','report_correction','invoice_correction','certificate_correction']);
const need=(v,m)=>{if(!v)throw new WorkflowError(m);};
const val=(p,k,max)=>{const s=String(p.get(k)||'').trim();need(s.length>0&&s.length<=max,'Invalid '+k);return s;};
const row=async(c,sql,args)=>(await c.execute(sql,args))[0][0];
export async function changeAction(pool,p){
 const kind=p.get('action'),booking=val(p,'booking_id',36),reason=val(p,'reason',3000),ref=val(p,'evidence_ref',250);
 need(changeActions.has(kind)&&validId(booking),'Invalid change');
 const c=await pool.getConnection();try{
 await c.beginTransaction();
 const b=await row(c,'SELECT * FROM bookings WHERE id=? FOR UPDATE',[booking]);need(b,'Booking not found');
 let before={},after={};
 if(kind==='cancel'){
 need(b.state==='confirmed','Only confirmed bookings can be cancelled');
 need(!(await row(c,'SELECT id FROM invoice_records WHERE booking_id=?',[booking])),'Financial records exist; reconcile externally before manual cancellation review');
 need(!(await row(c,'SELECT a.participant_id FROM attendance a JOIN participants p ON p.id=a.participant_id WHERE p.booking_id=? LIMIT 1',[booking])),'Attendance exists; manual review required');
 before={booking_state:b.state};after={booking_state:'cancelled',project_state:'closed'};
 await c.execute("UPDATE bookings SET state='cancelled' WHERE id=?",[booking]);
 await c.execute("UPDATE projects SET state='closed' WHERE id=?",[b.project_id]);
 await c.execute("UPDATE participants SET expires_at=UTC_TIMESTAMP() WHERE booking_id=? AND state='invited'",[booking]);
 }else if(kind==='attendance_correction'){
 need(b.state==='confirmed','Finalized attendance cannot be overwritten; use report correction review');
 const part=val(p,'participant_id',36),minutes=parseMinutes(String(p.get('minutes')||''));need(validId(part),'Invalid participant');
 before=await row(c,'SELECT a.* FROM attendance a JOIN participants p ON p.id=a.participant_id WHERE a.participant_id=? AND p.booking_id=? FOR UPDATE',[part,booking]);need(before,'Existing attendance required');
 after={participant_id:part,minutes,club_verification_ref:ref};
 await c.execute('UPDATE attendance SET minutes=?,club_verification_ref=?,verified_at=CURRENT_TIMESTAMP WHERE participant_id=?',[minutes,ref,part]);
 }else{
 // Append-only exception register. No silent edits to finalized or financial records.
 need(b.state==='completed'||kind==='invoice_correction','Completed booking required');
 if(kind==='report_correction')before=await row(c,'SELECT * FROM impact_reports WHERE booking_id=?',[booking]);
 if(kind==='invoice_correction')before=await row(c,'SELECT * FROM invoice_records WHERE booking_id=?',[booking]);
 if(kind==='certificate_correction'){
 const part=val(p,'participant_id',36);need(validId(part),'Invalid participant');
 before=await row(c,'SELECT c.* FROM participation_certificates c JOIN participants p ON p.id=c.participant_id WHERE c.participant_id=? AND p.booking_id=?',[part,booking]);
 }
 need(before,'Original record required');
 after={status:'review_required',requested_change:val(p,'requested_change',3000)};
 }
 const i=randomUUID();await c.execute('INSERT INTO change_records(id,booking_id,kind,reason,evidence_ref,before_json,after_json) VALUES (?,?,?,?,?,?,?)',[i,booking,kind,reason,ref,JSON.stringify(before),JSON.stringify(after)]);
 await c.execute('INSERT INTO operations_audit(action,object_id) VALUES (?,?)',[kind,i]);await c.commit();
 }catch(e){await c.rollback();throw e;}finally{c.release();}
}
