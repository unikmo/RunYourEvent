import mysql from 'mysql2/promise';
const db=await mysql.createConnection({host:process.env.DB_HOST,port:Number(process.env.DB_PORT||3306),user:process.env.DB_USER,password:process.env.DB_PASSWORD,database:process.env.DB_NAME});
try{
 const [rows]=await db.query('SELECT TABLE_NAME AS n FROM information_schema.TABLES WHERE TABLE_SCHEMA=DATABASE()');
 const found=new Set(rows.map(r=>r.n));
 const tables=['enquiries','rate_limits','projects','quotes','bookings','participants','operations_audit','attendance','impact_reports','invoice_records','participation_certificates','operator_sessions','change_records','notification_queue','operator_totp_state'];
 for(const t of tables)if(!found.has(t))throw Error('Missing table: '+t);
 console.log('Database schema presence verified: '+tables.length+' tables');
}finally{await db.end();}
