
import {DatabaseSync} from 'node:sqlite';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import service from './worker/progress.mjs';
const db=new DatabaseSync(':memory:');
db.exec(readFileSync('drizzle/0000_study_summary.sql','utf8'));
const DB={prepare(sql){return{bind(...args){return{first:async()=>db.prepare(sql).get(...args)}}}}};
async function call(who='',body,origin='https://study.example'){
 let headers={'Origin':origin,'Content-Type':'application/json','X-Yuebai':'1'};
 if(who)headers['oai-authenticated-user-id']=who;
 let r=await service.fetch(new Request('https://study.example/api/study',{method:body?'POST':'GET',body:body?JSON.stringify(body):undefined,headers}),{DB});
 return {code:r.status,...await r.json()}
}
const snapshot=Object.fromEntries(db.prepare('PRAGMA table_info(study_summary)').all().slice(3).map(x=>[x.name,'练习']));
snapshot.study_day='2026-12-26';snapshot.latest_answer='A · x ≥ 1';
const msg={action:'replace',revision:'',snapshot};
assert.equal((await call()).code,401);assert.equal((await call('',msg)).code,401);
assert.equal((await call('a')).revision,'');assert.equal((await call('a',msg,'https://other.example')).code,403);
const first=await call('a',msg);assert.equal(first.code,200);assert(first.revision);
assert.equal((await call('a',msg)).code,409);assert.equal((await call('b')).revision,'');
assert.equal((await call('a')).revision,first.revision);msg.revision=first.revision;
snapshot.latest_answer='C · 可以';let second=await call('a',msg);
assert.notEqual(second.revision,first.revision);assert.equal((await call('b',msg)).code,409);
assert.equal(db.prepare('SELECT latest_answer FROM study_summary').get().latest_answer,snapshot.latest_answer);
assert.equal((await call('a',{action:'remove',revision:first.revision})).code,409);
assert.equal((await call('a',{action:'remove',revision:second.revision})).code,200);
assert.equal((await call('a')).revision,'');assert.equal((await call('a',msg)).code,409);
console.log('PASS: private sync, isolate visitors, reject stale updates and deletion, clear server snapshot');

import {createHash} from 'node:crypto';
const scope='configure-new-project';
const url='https://configure-your-new-site.example';
const email='owner@example.test';
const binding=createHash('sha256').update(scope+'|'+email).digest('hex');
const mobileHeaders={'oai-authenticated-user-email':'Owner@example.test','x-dispatched-app':'test','sec-fetch-site':'same-origin'};
const idHeader={'oai-authenticated-user-id':'owner-local-test'};
async function android(body,custom={},key=binding){
 const headers={...mobileHeaders,...(body?{'content-type':'application/json','x-yuebai':'1',origin:'null'}:{}),...custom};
 const req=new Request(url+'/api/study',{method:body?'POST':'GET',body:body?JSON.stringify(body):undefined,headers});
 const r=await service.fetch(req,{DB,PRIVATE_OWNER_BINDING:key});
 return {code:r.status,...await r.json()};
}
msg.revision='';
assert.equal((await android()).revision,'');
assert.equal((await android(msg,{},'')).code,401);
assert.equal((await android(msg,{'oai-authenticated-user-email':'other@example.test'})).code,401);
assert.equal((await android(msg,{'x-dispatched-app':''})).code,401);
assert.equal((await android(msg,{'sec-fetch-site':'cross-site'})).code,403);
assert.equal((await android(msg,{origin:'https://elsewhere.example'})).code,403);
assert.equal((await android(msg,{'x-yuebai':''})).code,403);
assert.equal((await android(msg,{'content-type':'text/plain'})).code,403);
const posted=await android({...msg,learner:'b'});
assert.equal(posted.code,200);assert(posted.revision);
assert.equal((await android()).revision,posted.revision);
assert.equal((await android(undefined,idHeader)).revision,posted.revision);
assert.equal((await call('b')).revision,'');
assert.equal((await android(msg)).code,409);
assert(!JSON.stringify(db.prepare('SELECT * FROM study_summary').all()).toLowerCase().includes(email));
assert.equal((await android({action:'remove',revision:posted.revision},idHeader)).code,200);
const desktopFirst=await android(msg,{...idHeader,origin:url});
assert.equal(desktopFirst.code,200);
assert.equal((await android()).revision,desktopFirst.revision);
assert.equal((await android({action:'remove',revision:desktopFirst.revision})).code,200);
console.log('PASS: private owner mobile sync, both identity header combinations, invalid issuer, wrong owner, cross-site and stale updates');
