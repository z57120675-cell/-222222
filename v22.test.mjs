// V22 exam QA. Uses only local source, generated Worker and synthetic fixtures.
// Never reads a real browser profile, personal records or D1.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import worker from './dist/server/index.js';
const get=f=>fs.readFileSync(f,'utf8'),bytes=f=>fs.readFileSync(f),clone=x=>JSON.parse(JSON.stringify(x));
const req=(path,method='GET')=>worker.fetch(new Request('https://example.test'+path,{method}),{});
const baseline='26a1e0936eb509fb7db76d7cdd86354c59e0679a';
const changed=new Set(['build.mjs','toolbox.js','worker/index.js','dist/server/index.js','scripts/dev-preview.mjs']);
const tracked=execFileSync('git',['ls-tree','-r','--name-only',baseline],{encoding:'utf8'}).trim().split('\n');
const unchanged=tracked.filter(f=>/\.(?:js|mjs|cjs|css|json|sql)$/.test(f)&&!changed.has(f));
for(const f of unchanged)assert.deepEqual(bytes(f),execFileSync('git',['show',baseline+':'+f]),'Unexpected legacy source change: '+f);
assert.equal(get('worker/index.js'),get('dist/server/index.js'));
const route=get('exams/route.js'),workerPrefix=get('worker/index.js').split('\nconst pageHTML=')[0];
assert.equal(workerPrefix.replace(route,''),get('worker/progress.mjs'),'Worker identity/storage/auth/legacy routes changed beyond exam insertion');
const previousTool=execFileSync('git',['show',baseline+':toolbox.js'],{encoding:'utf8'});
assert.equal(get('toolbox.js').split('\n').slice(1).join('\n'),previousTool.split('\n').slice(1).join('\n'));
console.log('PASS: '+unchanged.length+' legacy code/config/assets unchanged; only explicit additions at old Worker and toolbox boundaries.');
const response=await req('/exams');
assert.equal(response.status,200);
const html=await response.text();
const csp=response.headers.get('content-security-policy');
assert.equal(response.headers.get('content-type'),'text/html; charset=utf-8');
assert.equal(response.headers.get('x-content-type-options'),'nosniff');
assert.equal(response.headers.get('referrer-policy'),'no-referrer');
const scripts=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)];
assert.equal(scripts.length,1);
const script=scripts[0][1];
const hash=createHash('sha256').update(script).digest('base64');
assert(csp.includes("'sha256-"+hash+"'"));
assert.equal(html.match(/http-equiv="Content-Security-Policy" content="([^"]+)"/)?.[1],csp);
for(const piece of ["default-src 'none'","connect-src 'none'","form-action 'none'","base-uri 'none'","object-src 'none'","img-src 'none'"])assert(csp.includes(piece));
assert(!/<script[^>]*src=|<iframe|<link[^>]*href/i.test(html));
assert(!/\bfetch\s*\(|XMLHttpRequest|WebSocket|sendBeacon|\/api\/study/.test(script));
assert(!script.includes('moonroom.quiz.v1'));
for(const path of ['/exams','/exams/offline.html']){
 const head=await req(path,'HEAD');assert.equal(head.status,200);assert.equal(await head.text(),'');assert.equal(head.headers.get('content-security-policy'),csp);
 assert.equal((await req(path,'POST')).status,405);
}
const offline=await req('/exams/offline.html');
assert.equal(offline.status,200);
assert.match(offline.headers.get('content-disposition'),/^attachment;/);
assert.equal(await offline.text(),html);
const main=await (await req('/')).text();
assert(main.includes('双屏教学课件')&&main.includes('高考专项限时小卷')&&main.includes('/exams"'));
assert.equal((await req('/exam-qa')).status,404);
assert.equal((await req('/api/study')).status,401);
console.log('PASS: Worker GET/HEAD/POST both exam routes; identical offline bytes, downloadable, CSP meta/header and exact script hash, no remote calls, old auth gate and home entry intact.');

const papers=JSON.parse(get('exams/papers.json'));
const E=vm.runInNewContext(get('exams/engine.js')+'\nExamEngine');
const topics=vm.runInNewContext(get('topics.js')+'\nObject.fromEntries(curriculum.map(t=>[t.id,{s:t.s,title:t.title}]))');
assert.equal(papers.length,2); E.validatePapers(papers);
const ids=new Set(),stems=new Set();
let combinations=0;
for(const p of papers){
 assert.equal(p.questions.length,10);assert.equal(p.durationMinutes,25);
 assert.equal(p.questions.reduce((n,q)=>n+q.points,0),34);
 const count={single:0,multiple:0,fill:0},mapped=new Set();
 for(const q of p.questions){
  assert(!ids.has(q.id)&&!stems.has(q.stem));ids.add(q.id);stems.add(q.stem);count[q.type]++;
  for(const id of q.topicIds){assert.equal(topics[id]?.s,'m');mapped.add(id)}
  if(q.type==='single')for(let i=0;i<4;i++){
    combinations++;assert.equal(E.correct(q,i),i===q.answer);
  }
  if(q.type==='multiple')for(let mask=0;mask<16;mask++){
   const choice=[0,1,2,3].filter(i=>mask&(1<<i));combinations++;
   const exact=choice.length===q.answer.length&&q.answer.every(i=>choice.includes(i));
   assert.equal(E.correct(q,choice),exact);assert.equal(E.correct(q,choice.slice().reverse()),exact);
  }
  if(q.type==='fill')for(const a of q.answer){
   const full=String(a).replace(/[0-9]/g,d=>String.fromCharCode(0xff10+Number(d)));
   assert(E.correct(q,a)&&E.correct(q,'  '+full+'　')&&!E.correct(q,a+'0')&&!E.correct(q,''));
  }
 }
 assert.deepEqual(count,{single:6,multiple:2,fill:2});
 for(const topic of ['m02','m06','m14','m19','m21','m24','m25','m30'])assert(mapped.has(topic),'Missing '+topic+' in '+p.id);
 const correct=p.questions.map(q=>q.type==='fill'?q.answer[0]:clone(q.answer));
 const wrong=p.questions.map(q=>q.type==='single'?(q.answer+1)%4:q.type==='multiple'?[q.answer[0]]:'wrong');
 const graded=answers=>{const g=E.grade(p,answers);return [g.earned,g.total,g.correct,g.wrong,g.blank]};
 assert.deepEqual(graded(correct),[34,34,10,0,0]);
 assert.deepEqual(graded(wrong),[0,34,0,10,0]);
 assert.deepEqual(graded(Array(10).fill(null)),[0,34,0,0,10]);
 for(let i=0;i<10;i++){
  const one=Array(10).fill(null);one[i]=correct[i];assert.deepEqual(graded(one),[p.questions[i].points,34,1,0,9]);
  one[i]=wrong[i];assert.deepEqual(graded(one),[0,34,0,1,9]);
 }
 const fillQ=p.questions.find(q=>q.type==='fill');
 assert.equal(E.normalized('　－１２ '),'-12');assert.equal(E.normalized('−３'),'-3');assert(E.blank('　'));assert(!E.correct(fillQ,' '));
 const d=E.start(p,100000);assert.equal(d.durationMs,1500000);assert.equal(E.remaining(d,99999),1500000);
 assert.equal(E.remaining(d,100000),1500000);assert.equal(E.remaining(d,1599999),1);assert.equal(E.remaining(d,1600000),0);assert.equal(E.remaining(d,1700000),0);
 d.answers=correct;d.at=9;const h=E.finish(d,1800000,'timeout');assert.equal(h.finished,1600000);assert.equal(h.reason,'timeout');
 assert.equal(E.finish(d,99999).finished,100000);
 assert.notEqual(h.answers,d.answers);const multiIndex=p.questions.findIndex(q=>q.type==='multiple');assert.notEqual(h.answers[multiIndex],d.answers[multiIndex]);
 const raw={v:1,draft:d,history:[{...h,earned:999,correct:42,unknown:'do not retain'}],other:'ignore'};
 const clean=clone(E.validateState(raw,papers));
 assert.equal(clean.history[0].earned,undefined);assert.equal(clean.history[0].unknown,undefined);assert.equal(clean.other,undefined);
 assert.equal(E.grade(p,clean.history[0].answers).earned,34);
 for(const mutate of [
  s=>s.v=0,s=>s.draft.at=10,s=>s.draft.started=-1,s=>s.draft.durationMs=1,s=>s.draft.answers=[null],
  s=>s.draft.answers[0]='1',s=>s.draft.answers[multiIndex]=[0,0],s=>s.draft.answers[9]='x'.repeat(121),
  s=>s.draft.paperId='missing',s=>s.history[0].finished=s.history[0].started-1,
  s=>s.history[0].finished=s.history[0].started+s.history[0].durationMs+1,
  s=>s.history[0].reason='invalid',s=>s.history=Array(101).fill(s.history[0])
 ]){const bad=clone(raw);mutate(bad);assert.throws(()=>E.validateState(bad,papers))}
 assert.equal(E.validateState({...raw,history:Array(100).fill(h)},papers).history.length,100);
}
for(const mutate of [
 x=>x[1].id=x[0].id,x=>x[1].questions[0].id=x[0].questions[0].id,x=>x[0].questions[0].answer=1.2,
 x=>x[0].questions[0].topicIds=[],x=>x[0].questions[0].options=['a','a','b','c'],
 x=>x[0].questions[6].answer=[0,0],x=>x[0].questions[8].answer=[' '],x=>x[0].durationMinutes=0
 ]){const bad=clone(papers);mutate(bad);assert.throws(()=>E.validatePapers(bad))}
console.log('PASS: 20 unique mapped exam items; '+combinations+' single/multiple selection combinations; full/wrong/blank scoring, exact-match multiselect, normalized integers, timing and invalid draft/history cases.');

class FakeNode{
 constructor(tag){this.tagName=tag;this.children=[];this._text='';this.events={};this.attrs={};this.dataset={};this.style={};this.hidden=false;this.disabled=false;this.value='';this.type='';this.checked=false;this.className='';this.classList={toggle:(cls,on)=>{const s=new Set(this.className.split(/\s+/).filter(Boolean));on?s.add(cls):s.delete(cls);this.className=[...s].join(' ')}}}
 set textContent(v){this._text=String(v);this.children=[]}get textContent(){return this._text+this.children.map(x=>x.textContent).join('')}
 append(...nodes){this.children.push(...nodes)}replaceChildren(...nodes){this.children=nodes;this._text=''}
 addEventListener(k,f){(this.events[k]??=[]).push(f)}setAttribute(k,v){this.attrs[k]=String(v)}
 fire(k,event={}){for(const f of this.events[k]||[])f(event)}click(){if(!this.disabled)this.fire('click')}
}
const walk=n=>[n,...n.children.flatMap(walk)];
const oldKey='moonroom.quiz.v1',key='yuebai_exam_v1',sentinel='{"synthetic":true,"log":[{"a":"old"}]}';
function boot({storage=new Map([[oldKey,sentinel]]),time=1700000000000,protocol='https:',confirmFn=()=>true}={}){
 let now=time,exportBlob=null;const root=new FakeNode('div');root.id='examApp';const message=new FakeNode('div');message.id='examMessage';const links=new FakeNode('nav');links.id='examLinks';const offlineLabel=new FakeNode('nav');offlineLabel.id='offlineLabel';offlineLabel.hidden=true;
 const elements=[root,message,links,offlineLabel],listeners={},timers=[],writes=[];
 const doc={createElement:t=>new FakeNode(t),getElementById:id=>elements.flatMap(walk).find(n=>n.id===id)||null};
 class Clock extends Date{static now(){return now}}
 const context=vm.createContext({document:doc,window:{addEventListener:(k,f)=>listeners[k]=f},localStorage:{getItem:k=>storage.get(k)??null,setItem:(k,v)=>{writes.push(k);storage.set(k,v)}},location:{protocol},Date:Clock,confirm:()=>confirmFn(),setInterval:(f,ms)=>timers.push({f,ms}),setTimeout:()=>{},Blob,URL:{createObjectURL:b=>{exportBlob=b;return 'blob:fixture'},revokeObjectURL(){}}});
 vm.runInContext(script,context);
 const all=(pred)=>walk(root).filter(pred),btn=(label,index=0)=>all(n=>n.tagName==='button'&&n.textContent===label)[index];
 function click(label,index=0){const n=btn(label,index);assert(n,'Missing button '+label);n.click()}
 function choose(index,checked=true){const input=all(n=>n.tagName==='input'&&['radio','checkbox'].includes(n.type))[index];assert(input);input.checked=checked;input.fire('change')}
 function fill(value){const input=all(n=>n.tagName==='input'&&n.type==='text')[0];assert(input);input.value=value;input.fire('input')}
 function question(i){const button=all(n=>n.tagName==='button'&&n.dataset.question===String(i))[0];assert(button);button.click()}
 return {root,message,links,offlineLabel,storage,writes,btn,click,choose,fill,question,listeners,timers,all,advance:ms=>{now+=ms},tick:()=>timers[0].f(),saved:()=>JSON.parse(storage.get(key)),exportBlob:()=>exportBlob};
}
const a=boot();
assert(a.root.textContent.includes('未交卷'));a.click('开始考试');
assert(!a.root.textContent.includes('参考答案：'));assert.equal(a.saved().draft.at,0);
a.choose(papers[0].questions[0].answer);assert.equal(a.saved().draft.answers[0],papers[0].questions[0].answer);
a.click('下一题');assert.equal(a.saved().draft.at,1);
a.question(6);for(const i of papers[0].questions[6].answer.slice().reverse())a.choose(i);
assert.deepEqual(a.saved().draft.answers[6],papers[0].questions[6].answer);
a.choose(papers[0].questions[6].answer[0],false);assert.equal(a.saved().draft.answers[6].length,papers[0].questions[6].answer.length-1);
a.choose(papers[0].questions[6].answer[0]);assert(E.correct(papers[0].questions[6],a.saved().draft.answers[6]));
a.question(8);a.fill('２');assert.equal(a.saved().draft.answers[8],'２');assert(!a.root.textContent.includes('参考答案：'));
a.click('返回列表');assert(a.root.textContent.includes('3/10 已答'));
const b=boot({storage:a.storage,time:1700000000000+5000,protocol:'file:'});
assert.equal(b.links.hidden,true);assert.equal(b.offlineLabel.hidden,false);
b.click('继续作答');assert.equal(b.saved().draft.at,8);assert.equal(b.all(n=>n.tagName==='input'&&n.type==='text')[0].value,'２');
assert(b.root.textContent.includes('24:55'));assert(!b.root.textContent.includes('参考答案：'));
b.click('交卷并批改');assert(b.root.textContent.includes('11 / 34 分'));assert(b.root.textContent.includes('空白 7'));assert(b.root.textContent.includes('参考答案：'));
assert.equal(b.saved().draft,null);assert.equal(b.saved().history.length,1);assert.equal(b.saved().history[0].reason,'manual');
b.click('只看错题/空白');assert.equal(b.all(n=>n.className==='review').length,7);b.click('全部题目');assert.equal(b.all(n=>n.className==='review').length,10);
b.click('导出考试存档');assert.deepEqual(JSON.parse(await b.exportBlob().text()),b.saved());
b.click('返回考试列表');b.click('回看试卷');assert(b.root.textContent.includes('11 / 34 分'));
b.click('返回考试列表');b.click('开始考试');b.advance(1500000);b.tick();
assert.equal(b.saved().history.length,2);assert.equal(b.saved().draft,null);assert.equal(b.saved().history[1].reason,'timeout');assert(b.root.textContent.includes('考试时间到，自动交卷。'));
assert.equal(a.storage.get(oldKey),sentinel);assert([...a.writes,...b.writes].every(k=>k===key));
const c=boot();c.click('开始考试');const d=boot({storage:c.storage,time:1700000000000+1500001});
assert.equal(d.saved().draft,null);assert.equal(d.saved().history[0].reason,'timeout');assert(d.root.textContent.includes('自动交卷'));
const corrupt=new Map([[oldKey,sentinel],[key,'invalid JSON']]);const e=boot({storage:corrupt});assert(e.message.textContent.includes('不会覆盖原存档'));e.click('开始考试');e.choose(0);assert.equal(corrupt.get(key),'invalid JSON');assert.equal(corrupt.get(oldKey),sentinel);
const f=boot();f.click('开始考试');const before=f.saved(),other=clone(before);other.draft.at=2;f.storage.set(key,JSON.stringify(other));f.choose(0);assert.deepEqual(f.saved(),other);assert(f.message.textContent.includes('避免覆盖'));
f.listeners.storage({key});assert(f.message.textContent.includes('刷新'));assert.equal(f.storage.get(oldKey),sentinel);
console.log('PASS: synthetic VM DOM exercise, resume at typed draft and countdown across reload, no answer reveal before submission, exact result/review, export, timeout on timer/expired reload, damaged/cross-tab storage protected, legacy key untouched.');
// A blocking hand-in confirmation can outlast the deadline: the eventual
// record must say timeout, not manual, and clamp elapsed time to 25 minutes.
let finishConfirm=false;
const g=boot({confirmFn:()=>{if(finishConfirm)g.advance(1500001);return true}});
g.click('开始考试');finishConfirm=true;g.click('交卷并批改');
assert.equal(g.saved().history[0].reason,'timeout');
assert.equal(g.saved().history[0].finished-g.saved().history[0].started,1500000);
assert(g.root.textContent.includes('考试时间到，自动交卷。'));assert.equal(g.storage.get(oldKey),sentinel);
console.log('PASS: manual confirmation spanning the deadline becomes timeout with bounded elapsed time.');
