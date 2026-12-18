import test from 'node:test';
import assert from 'node:assert/strict';
import {parseMinutes,parseDate,deliveryAction} from './delivery.mjs';
test('valid minutes and no-shows',()=>{assert.equal(parseMinutes('0'),0);assert.equal(parseMinutes('480'),480);for(const n of ['481','-1','1.5','', 'abc'])assert.throws(()=>parseMinutes(n));});
test('calendar validation',()=>{assert.equal(parseDate('2028-02-29'),'2028-02-29');assert.throws(()=>parseDate('2026-02-30'));});
test('unknown action never opens database',async()=>{await assert.rejects(deliveryAction({},new URLSearchParams({action:'unknown'})));});
test('invalid booking rolls back',async()=>{const calls=[];const c={beginTransaction:async()=>calls.push('begin'),rollback:async()=>calls.push('rollback'),release:()=>calls.push('release')};await assert.rejects(deliveryAction({getConnection:async()=>c},new URLSearchParams({action:'finalize',booking_id:'bad'})));assert.deepEqual(calls,['begin','rollback','release']);});
