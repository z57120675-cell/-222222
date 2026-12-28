// Local V21 tests use synthetic fixtures, never the user's storage or live D1.
import assert from 'node:assert/strict';
import vm from 'node:vm';
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import worker from './dist/server/index.js';
const html=await (await worker.fetch(new Request('https://example.test/'),{})).text();
const unchanged=['lessons.js','topics.js','expansion.js','more.js','labquestions.js','v8math.js','v8japanese.js','v9math.js','v10physics.js','v11physics.js','v12biology.js','v13foundations.js','v14geometry.js','v15review.js','v16japanese.js','v20log.js','cloud.js','track.js','journey.js','coverage.js','worker/progress.mjs','drizzle/0000_study_summary.sql','.openai/hosting.json','courseware/player.js','courseware/models.js','courseware/player.css'];
const hashes=JSON.parse(fs.readFileSync('snapshot-integrity.json','utf8'));
for(const f of unchanged)assert.equal(createHash('sha256').update(fs.readFileSync(f)).digest('hex'),hashes[f],f);
assert(html.includes('V21 — local practice resume')&&html.includes('practice-steps'));
assert.equal((await worker.fetch(new Request('https://example.test/api/study'),{})).status,401);
function boot(page=html,raw=null){
 const els={},timers=new Map(),events={},writes=[];let serial=0,last=raw;
 const el=()=>({innerHTML:'',textContent:'',value:'',open:false,hidden:false,close(){this.open=false},showModal(){this.open=true},focus(){}});
 for(const m of page.matchAll(/<(style|template|script) id="([^"]+)"[^>]*>([\s\S]*?)<\/\1>/g))els[m[2]]={...el(),outerHTML:m[0],textContent:m[3],innerHTML:m[3]};
 const doc={hidden:false,getElementById(id){if(id==='typed'||id==='microTyped')return els.app?.innerHTML.includes('id="'+id+'"')?(els[id]??=el()):null;return els[id]??=el()},addEventListener(k,f){events[k]=f},querySelector(){return null}};
 const ctx=vm.createContext({document:doc,window:{scrollTo(){},addEventListener(k,f){events[k]=f}},location:{protocol:'file:'},localStorage:{getItem(){return last},setItem(k,v){last=v;writes.push(v)}},setInterval(){},setTimeout(f,ms){timers.set(++serial,{f,ms});return serial},clearTimeout(id){timers.delete(id)},confirm(){return true},assert,console});
 const run=s=>vm.runInContext(s,ctx);
 run(els.lessons.textContent);run(els.logic.textContent);
 return{run,els,doc,events,timers,writes,saved:()=>last,fire(id){const t=timers.get(id);assert(t);timers.delete(id);t.f()}};
}
const a=boot(),r=a.run;
r(`assert.equal(all.size,680);assert.equal(data.log.length,0);openPack('m55');assert.equal(current().k,'m55.1');assert(data.practiceCursor.draft);assert(practiceProgress(by.get('m55'),current()).includes('0/5'));practiceClock.at-=18000;submitAnswer(current().opts.indexOf(current().ans[0]));assert.equal(data.log.length,1);assert(data.log[0].ms>=18000);assert(feedbackBlock().includes('已做完'));assert(practiceProgress(by.get('m55'),feedback.q).includes('1/5'));assert(practiceAutoTimer!==null);`);
const first=a.saved(),timer=r('practiceAutoTimer');assert.equal(a.timers.get(timer).ms,4000);
a.fire(timer);
r(`assert.equal(data.log.length,1);assert.equal(current().k,'m55.2');assert.equal(feedback,null);submitAnswer((current().opts.indexOf(current().ans[0])+1)%4);assert.equal(data.log.length,2);assert(!feedback.e.ok);assert.equal(practiceAutoTimer,null);assert(feedbackBlock().includes('这次没选对'));assert(practiceProgress(by.get('m55'),feedback.q).includes('2/5'));`);
const wrong=a.saved();
const restored=boot(html,wrong);
restored.run(`assert.equal(data.log.length,2);assert.equal(feedback.q.k,'m55.2');assert.equal(practiceAutoTimer,null);go('home');assert(feedbackBlock().includes('参考答案'));openAnswerDetail(0);assert($('dlg').innerHTML.includes('作答详情'));assert($('dlg').innerHTML.includes('用时约'));assert.equal(data.log.length,2);closeDlg();nextQ();assert.equal(current().k,'m55.3');`);
const after=boot(html,restored.saved());
after.run(`go('home');assert.equal(current().k,'m55.3');assert.equal(data.log.length,2);openAnswerHistory('m','m55');assert.equal(answerHistoryRows().length,2);answerFilter='clean';assert.equal(answerHistoryRows().length,1);answerFilter='wrong';assert.equal(answerHistoryRows().length,1);answerSearch='no_match';assert.equal(answerHistoryRows().length,0);assert.equal(data.log.length,2);go('home');assert.equal(current().k,'m55.3');`);
console.log('PASS: completion grid, correct auto advance, wrong stays, feedback and next position reload, read-only filtered history.');
const b=boot(html,first);b.run(`go('home');assert.equal(feedback.q.k,'m55.1');undo();assert.equal(data.log.length,0);assert(data.redo.includes('m55.1'));assert.equal(current().k,'m55.1');submitAnswer(current().opts.indexOf(current().ans[0]));assert(feedback.e.revised);assert.equal(practiceAutoTimer,null);assert.equal(data.log.length,1);nextQ();assert.equal(current().k,'m55.2');`);
const typed=b.run("[...all.values()].find(q=>!q.opts.length).k");
b.run(`practiceSingle('${typed}');savePracticeDraft('resume draft');practiceClock.at-=3000;practiceCheckpoint();assert.equal(data.practiceCursor.draft.text,'resume draft');`);
const c=boot(html,b.saved());c.run(`go('home');assert.equal(current().k,'${typed}');assert.equal(data.practiceCursor.draft.text,'resume draft');assert($('app').innerHTML.includes('value="resume draft"'));assert(data.practiceCursor.draft.ms>=3000);assert(!JSON.stringify(snapshot()).includes('resume draft'));go('plan');assert.equal(practiceClock,null);assert.equal(data.log.length,1);`);
c.run(`go('home');togglePracticeAuto();assert.equal(data.practiceAuto,false);restartPack('m55');assert.equal(run.pos,0);assert.equal(run.kind,'again');assert(practiceProgress(by.get('m55'),current()).includes('0/5'));submitAnswer(current().opts.indexOf(current().ans[0]));assert.equal(practiceAutoTimer,null);nextQ();assert.equal(run.pos,1);assert(practiceProgress(by.get('m55'),current()).includes('1/5'));`);
const d=boot(html,c.saved());d.run(`go('home');assert.equal(data.practiceAuto,false);assert.equal(run.kind,'again');assert.equal(run.pos,1);assert.equal(current().k,'m55.2');assert.equal(data.log.length,2);`);
console.log('PASS: undo marks seen answer, unfinished typed draft and time, interrupted repeat resumes, auto preference persists, cloud draft stays private.');
const hintBoot=boot(html,wrong);hintBoot.run(`go('home');nextQ();restartPack('m55');assert.equal(current().k,'m55.1');openAnswerDetail(0);assert(data.help.includes('m55.1'));assert.equal(data.log.length,2);closeDlg();submitAnswer(current().opts.indexOf(current().ans[0]));assert(feedback.e.help);assert.equal(practiceAutoTimer,null);`);
console.log('PASS: reviewing the answer to a pending question is marked as a hint, never an independent submission.');
// Old records and twist reconstruction, pagination, bad optional cursor repair.
d.run(`const orig=JSON.stringify(data.log),bad=JSON.parse(JSON.stringify(data));bad.practiceCursor.run.pos=99;assert.equal(verified(bad).practiceCursor,undefined);assert.equal(JSON.stringify(bad.log),orig);for(const malformed of [null,{},[],{run:{},result:null,draft:{k:'m55.1',text:'x',ms:1}},{run:7,result:{index:0,before:0},draft:null}]){const x=JSON.parse(JSON.stringify(data));x.practiceCursor=malformed;assert.equal(verified(x).practiceCursor,undefined);assert.equal(JSON.stringify(x.log),orig);}const legacy=init();delete legacy.practiceCursor;for(const k of all.keys())legacy.log.push({d:today(),k,kind:'first',ok:true,help:false,pass:false,alt:false,a:all.get(k).ans[0],l:''});assert.equal(verified(legacy).log.length,680);assert.equal(practiceTiming(legacy.log[0]),'用时未记录');data=legacy;run=feedback=null;index();sync();answerSubject='all';answerGroup='';answerFilter='all';answerSearch='';answerPage=0;assert.equal(answerHistoryRows().length,680);assert(answerHistoryPage().includes('680 条匹配记录'));answerPage=33;assert(answerHistoryPage().includes('34/34'));const k=Object.keys(twists)[0],variant=twists[k],e={d:today(),k,kind:'review',ok:true,help:false,pass:false,alt:true,a:variant.ans[0],l:''};data.log.push(e);assert.equal(practiceQuestionFromEvent(e,data.log.length-1).q,variant.q);assert.equal(practiceQuestionFromEvent(e,data.log.length-1).why,variant.why);assert.equal(verified(JSON.parse(JSON.stringify(data))).log.length,681);`);
console.log('PASS: 680 legacy records, malformed optional cursor cannot erase log, historical review variant, pagination.');
// Micro still hides answers and uses its own cursor. Completing it doesn't destroy current separate practice.
const e=boot(html,wrong);e.run(`go('micro');data.micro={s:'m',ids:groupIds(by.get('m56')),answers:Array(5).fill(null),at:0,start:Date.now(),limit:10,node:'m14'};assert(!microPage().includes('参考答案'));microSelect(0);assert(microPage().includes('已填写'));microJump(2);assert.equal(data.micro.at,2);save(false);`);
const f=boot(html,e.saved());f.run(`assert.equal(data.micro.at,2);assert.equal(data.micro.answers.filter(x=>x!==null).length,1);go('micro');assert(!microPage().includes('参考答案'));confirmMicro();assert.equal(data.log.length,7);assert.equal(data.microHistory.length,1);assert.equal(feedback.q.k,'m55.2');go('home');assert(feedbackBlock().includes('撤销本次作答'));assert.equal(data.log.length,7);undo();assert.equal(data.log.length,7);nextQ();assert.equal(current().k,'m55.3');`);
console.log('PASS: micro retains own unfinished answer state, separate cursor survives completed test, restored old feedback cannot undo new records.');
// Export actual offline doc and re-open, including private cursor and exact historical result.
const engine=fs.readFileSync('assets/jsxgraph/jsxgraphcore.js','utf8');
const offline=f.run("let exported='';download=(name,text)=>exported=text;offline("+JSON.stringify(engine)+");exported");
const g=boot(offline);g.run(`assert(!onlineEdition);assert.equal(all.size,680);assert.equal(data.log.length,7);go('home');assert.equal(current().k,'m55.3');openAnswerHistory('m','m55');assert.equal(answerHistoryRows().length,2);`);
console.log('PASS: actual built offline export/reopen, same stable answer history and practice cursor; bank/identity/backend unchanged.');
