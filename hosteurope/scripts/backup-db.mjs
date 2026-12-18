import { spawn } from 'node:child_process';
import { createWriteStream } from 'node:fs';
import { mkdir, rename, unlink } from 'node:fs/promises';
import { pipeline } from 'node:stream/promises';
import { createGzip } from 'node:zlib';
import { resolve } from 'node:path';

const {DB_NAME,DB_USER,DB_PASSWORD,DB_HOST='localhost'}=process.env;
if(DB_NAME!=='rye_production'||DB_USER!=='rye_prod_app'||DB_HOST!=='localhost'||!DB_PASSWORD)throw Error('Unexpected backup configuration');
const dir=resolve(process.env.HOME,'rye-production','private-backups');
await mkdir(dir,{recursive:true,mode:0o700});
const stamp=new Date().toISOString().replace(/[:.]/g,'-');
const final=resolve(dir,`rye-${stamp}.sql.gz`),tmp=final+'.partial';
const dump=spawn('mysqldump',['--host=localhost',`--user=${DB_USER}`,'--single-transaction','--skip-lock-tables','--no-tablespaces',DB_NAME],{env:{...process.env,MYSQL_PWD:DB_PASSWORD},stdio:['ignore','pipe','pipe']});
let err='';dump.stderr.on('data',chunk=>{err+=chunk.toString().slice(0,1000)});
const exit=new Promise((ok,fail)=>{dump.on('error',fail);dump.on('close',code=>code===0?ok():fail(Error(`mysqldump failed (${code}): ${err}`)));});
try{await Promise.all([pipeline(dump.stdout,createGzip(),createWriteStream(tmp,{mode:0o600,flags:'wx'})),exit]);await rename(tmp,final);console.log('Database backup completed');}
catch(e){await unlink(tmp).catch(()=>{});throw e;}
