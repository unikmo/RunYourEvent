import {randomBytes,timingSafeEqual,createHmac} from 'node:crypto';
import {tokenHash} from './workflow.mjs';
export const cookieName='__Host-rye_operator';
export function matchesSecret(value,secret){
 return typeof value==='string'&&typeof secret==='string'&&secret.length>=16&&timingSafeEqual(Buffer.from(tokenHash(value),'hex'),Buffer.from(tokenHash(secret),'hex'));
}
export function sessionToken(header=''){
 const values=String(header).split(';').map(x=>x.trim()).filter(x=>x.startsWith(cookieName+'='));
 if(values.length!==1)return null;
 const token=values[0].slice(cookieName.length+1);return /^[a-f0-9]{64}$/.test(token)?token:null;
}
export function cookie(token,age=28800){return cookieName+'='+token+'; Path=/; Secure; HttpOnly; SameSite=Strict; Max-Age='+age;}
export async function activeSession(pool,header){
 const token=sessionToken(header);if(!token)return false;
 const [r]=await pool.execute('SELECT token_hash FROM operator_sessions WHERE token_hash=? AND revoked_at IS NULL AND expires_at>UTC_TIMESTAMP()',[tokenHash(token)]);return r.length===1;
}
export function totpCounter(code,secret,now=Date.now()){
 if(!/^\d{6}$/.test(String(code||''))||!/^[A-Z2-7]{32,}$/.test(String(secret||'')))return null;
 let bits=0,value=0,bytes=[];
 for(const char of secret){value=(value<<5)|'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567'.indexOf(char);bits+=5;if(bits>=8){bits-=8;bytes.push((value>>>bits)&255);value&=(1<<bits)-1;}}
 const key=Buffer.from(bytes),current=Math.floor(now/30000),supplied=Buffer.from(code);
 for(const offset of [-1,0,1]){
  const counter=current+offset;if(counter<0)continue;const data=Buffer.alloc(8);data.writeBigUInt64BE(BigInt(counter));
  const digest=createHmac('sha1',key).update(data).digest(),at=digest[digest.length-1]&15;
  const expected=Buffer.from(String((digest.readUInt32BE(at)&0x7fffffff)%1000000).padStart(6,'0'));
  if(timingSafeEqual(supplied,expected))return counter;
 }
 return null;
}
export async function login(pool,password,code){
 // One global operator credential; no public account enumeration. Proxy rate limit also mandatory.
 const bucket=tokenHash('operator-login:'+process.env.RATE_LIMIT_SECRET),window=Math.floor(Date.now()/900000);
 await pool.execute('INSERT INTO rate_limits(bucket,window_start,hits) VALUES (?,?,1) ON DUPLICATE KEY UPDATE hits=IF(window_start=VALUES(window_start),hits+1,1),window_start=VALUES(window_start)',[bucket,window]);
 const [rows]=await pool.execute('SELECT hits FROM rate_limits WHERE bucket=?',[bucket]);
 if(Number(rows[0].hits)>10||!matchesSecret(password,process.env.OPERATOR_SECRET))return null;
 const counter=totpCounter(code,process.env.OPERATOR_TOTP_SECRET);if(counter===null)return null;
 const [used]=await pool.execute('UPDATE operator_totp_state SET last_counter=? WHERE id=1 AND last_counter<?',[counter,counter]);
 if(used.affectedRows!==1)return null;
 const token=randomBytes(32).toString('hex');await pool.execute('INSERT INTO operator_sessions(token_hash,expires_at) VALUES (?,DATE_ADD(UTC_TIMESTAMP(),INTERVAL 8 HOUR))',[tokenHash(token)]);return token;
}
export async function logout(pool,header){const token=sessionToken(header);if(token)await pool.execute('UPDATE operator_sessions SET revoked_at=UTC_TIMESTAMP() WHERE token_hash=?',[tokenHash(token)]);}
