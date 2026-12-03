import {randomBytes,timingSafeEqual} from 'node:crypto';
import {tokenHash} from './workflow.mjs';
export const cookieName='__Host-rye_operator';
export function matchesSecret(value,secret){
 return typeof value==='string'&&typeof secret==='string'&&secret.length>=32&&timingSafeEqual(Buffer.from(tokenHash(value),'hex'),Buffer.from(tokenHash(secret),'hex'));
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
export async function login(pool,password){
 // One global operator credential; no public account enumeration. Proxy rate limit also mandatory.
 const bucket=tokenHash('operator-login:'+process.env.RATE_LIMIT_SECRET),window=Math.floor(Date.now()/900000);
 await pool.execute('INSERT INTO rate_limits(bucket,window_start,hits) VALUES (?,?,1) ON DUPLICATE KEY UPDATE hits=IF(window_start=VALUES(window_start),hits+1,1),window_start=VALUES(window_start)',[bucket,window]);
 const [rows]=await pool.execute('SELECT hits FROM rate_limits WHERE bucket=?',[bucket]);
 if(Number(rows[0].hits)>10||!matchesSecret(password,process.env.OPERATOR_SECRET))return null;
 const token=randomBytes(32).toString('hex');await pool.execute('INSERT INTO operator_sessions(token_hash,expires_at) VALUES (?,DATE_ADD(UTC_TIMESTAMP(),INTERVAL 8 HOUR))',[tokenHash(token)]);return token;
}
export async function logout(pool,header){const token=sessionToken(header);if(token)await pool.execute('UPDATE operator_sessions SET revoked_at=UTC_TIMESTAMP() WHERE token_hash=?',[tokenHash(token)]);}
