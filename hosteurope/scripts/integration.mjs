import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import mysql from 'mysql2/promise';
import {action,respond} from '../workflow.mjs';
import {deliveryAction} from '../delivery.mjs';
if(process.env.ALLOW_SYNTHETIC_TEST!=='yes'||!process.env.DB_NAME?.toLowerCase().includes('staging'))throw Error('Dedicated staging database and explicit synthetic-test opt-in required');
const pool=mysql.createPool({host:process.env.DB_HOST,port:Number(process.env.DB_PORT||3306),user:process.env.DB_USER,password:process.env.DB_PASSWORD,database:process.env.DB_NAME,connectionLimit:2});
const run=p=>action(pool,new URLSearchParams(p)),deliver=p=>deliveryAction(pool,new URLSearchParams(p));
const corp=randomUUID(),club=randomUUID(),tag='SYNTHETIC-'+corp;
const one=async(sql,args)=>(await pool.execute(sql,args))[0][0];
try{
 for(const [id,kind] of [[corp,'corporate'],[club,'club']])await pool.execute('INSERT INTO enquiries(id,kind,language,organization,contact_name,email,region,details) VALUES (?,?,?,?,?,?,?,?)',[id,kind,'en',tag,'Synthetic test','test@example.invalid','Bonn','Synthetic acceptance record']);
 await run({action:'qualify',enquiry_id:corp});await run({action:'qualify',enquiry_id:club});
 const {today}=await one("SELECT DATE_FORMAT(CURRENT_DATE,'%Y-%m-%d') AS today",[]);
 await run({action:'project',club_id:club,title:tag,scope:'Test only',venue:'Test venue',date:today,capacity:'2',safety:'Synthetic safety evidence'});
 const project=await one('SELECT id FROM projects WHERE club_enquiry_id=?',[club]);
 await assert.rejects(run({action:'quote',enquiry_id:corp,project_id:project.id,team_size:'3',amount_cents:'10000',terms:'Synthetic'}));
 await run({action:'quote',enquiry_id:corp,project_id:project.id,team_size:'2',amount_cents:'10000',terms:'Synthetic'});
 const quote=await one('SELECT id FROM quotes WHERE enquiry_id=?',[corp]);
 await run({action:'issue',quote_id:quote.id});await run({action:'book',quote_id:quote.id,agreement_ref:'Synthetic acceptance'});
 await assert.rejects(run({action:'book',quote_id:quote.id,agreement_ref:'Duplicate'}));
 const booking=await one('SELECT id FROM bookings WHERE quote_id=?',[quote.id]);
 const b=booking.id;
 const inv=await run({action:'invite',booking_id:b,email:'employee@example.invalid'});
 await respond(pool,inv.token,'accepted','Synthetic employee');
 await assert.rejects(respond(pool,inv.token,'accepted','Duplicate'));
 const employee=await one('SELECT id FROM participants WHERE booking_id=?',[b]);
 await assert.rejects(deliver({action:'finalize',booking_id:b,outcome:'Premature',club_ref:'Synthetic'}));
 await deliver({action:'attendance',booking_id:b,participant_id:employee.id,minutes:'240',club_ref:'Synthetic'});
 await deliver({action:'finalize',booking_id:b,outcome:'Synthetic project completed',club_ref:'Synthetic'});
 await assert.rejects(deliver({action:'finalize',booking_id:b,outcome:'Duplicate',club_ref:'Synthetic'}));
 await deliver({action:'certificate',booking_id:b,participant_id:employee.id});
 await assert.rejects(deliver({action:'certificate',booking_id:b,participant_id:employee.id}));
 await deliver({action:'invoice_record',booking_id:b,invoice_number:tag,document_ref:'Synthetic external invoice',issued_on:today,due_on:today});
 await deliver({action:'invoice_paid',booking_id:b,payment_ref:'Synthetic receipt'});
 await assert.rejects(deliver({action:'invoice_paid',booking_id:b,payment_ref:'Duplicate'}));
 const report=await one('SELECT participant_count,verified_minutes FROM impact_reports WHERE booking_id=?',[b]);
 assert.equal(Number(report.participant_count),1);assert.equal(Number(report.verified_minutes),240);
 console.log('PASS synthetic corporate enquiry-to-delivery and duplicate controls');
}finally{
 // Deliberately retain test evidence; use a disposable staging DB, never production.
 console.log('Synthetic test record label: '+tag+'; retain for inspection, then discard disposable test database explicitly.');
 await pool.end();
}
