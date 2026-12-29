import assert from 'node:assert/strict';
import worker from './dist/server/index.js';
import fs from 'node:fs';
const paths=['/','/exams','/written','/review','/diagnosis','/courseware','/exams/offline.html','/written/offline.html','/courseware/offline.html'];
for(const path of paths){
 const r=await worker.fetch(new Request('https://example.test'+path),{});
 assert.equal(r.status,200,path);
 const html=await r.text();assert(html.includes('<!doctype html>'), path);
 assert(!html.includes('genuinebutterfly64.chatgpt.site'),path);
 if(path!=='/')assert(r.headers.get('content-security-policy').includes("connect-src 'none'"),path);
}
assert.equal((await worker.fetch(new Request('https://example.test/api/study'),{})).status,401);
assert.equal(JSON.parse(fs.readFileSync('.openai/hosting.json')).project_id,'configure-new-project');
assert.equal(JSON.parse(fs.readFileSync('exams/papers.json')).length,2);
assert.equal(JSON.parse(fs.readFileSync('written/tasks.json')).length,8);
console.log('PASS: nine local routes, CSP, unauthenticated API blocked, standalone placeholder, two papers, eight tasks.');
