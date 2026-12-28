/* V18 independent checks: content accuracy, numerical models, isolated
   courseware transport and backward compatibility. Runs against locally
   built Worker modules, not the live site or any personal study data. */
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import vm from 'node:vm';
import worker from './dist/server/index.js';
import sourceWorker from './worker/index.js';

// V21 intentionally edits these three modules for local practice history/resume.
const v21Edited=new Set(['study.js','practice.js','planner.js']);
const v20Bytes=f=>execFileSync('git',['show','2197adb0436900b5e90eb744c6ea4c1e39fc4079:'+f],{cwd:new URL('.',import.meta.url)});
const baseline='a5b45bc3e7650208bb1234f797aaa1ca37e7b4fd';
const read=f=>fs.readFileSync(new URL(f,import.meta.url),'utf8');
const readBytes=f=>fs.readFileSync(new URL(f,import.meta.url));
const original=f=>execFileSync('git',['show',baseline+':'+f],{cwd:new URL('.',import.meta.url)});
const close=(got,want,msg,tol=1e-9)=>assert.ok(Number.isFinite(got) && Math.abs(got-want)<=tol,
  (msg??'numeric mismatch')+': '+got+' vs '+want);
const req=(path,method='GET',service=worker)=>service.fetch(new Request('https://example.test'+path,{method}),{});
const versions=[
 ['functions','function-foundations',12,{2:'(2,+∞)',4:'[−1,3)∪(3,+∞)',6:'单调递减',8:'4，−4',10:'非奇非偶',11:'非奇非偶'}],
 ['exp-log','exponential-logarithm',11,{2:'2⁶',4:'后者',6:'−2',8:'(3,+∞)',10:'4'}],
 ['motion-graphs','motion-graphs',13,{2:'+5 m，11 m',4:'前者速率更大',6:'向负方向且速率增大',8:'−12 m，12 m',10:'0 m',12:'恒定负速度'}],
 ['japanese-mora','japanese-mora',12,{3:'3',5:'ちょっと',7:'4',9:'にほんじん',11:'わたしはだいがくせいです'}],
 ['sets','sets-intervals',16,{5:'4 ∈ A，且 5 ∉ A',13:'{2, 4}',14:'{x | −1 ≤ x < 3}'}],
 ['motion','physics-motion',8,{5:'5 m/s',6:'100 m'}]
];
const ctx=vm.createContext({window:{},URL});
vm.runInContext(read('courseware/models.js')+'\n'+read('courseware/player.js'),ctx);
const {YuebaiModels:models,YuebaiPlayerValidate:validate,YuebaiPlayer:Player}=ctx.window;
assert.deepEqual([...models.ids],['quadratic','exp-log','velocity']);
let pages=0,questions=0;
const expectedModelPages=new Map([['functions/5','quadratic'],['exp-log/7','exp-log'],['motion-graphs/7','velocity']]);
const observedModelPages=new Map();
for (const [id,stem,count,expectedAnswers] of versions){
 const file='courseware/courseware-'+stem+'.json',data=JSON.parse(read(file));
 if(id==='sets'||id==='motion')assert.deepEqual(readBytes(file),original(file),id+' old deck must remain byte-for-byte untouched');
 assert.equal(data.pages.length,count,id);
 assert.equal(validate(data).length,0,id);
 assert.deepEqual(data.pages.map(p=>p.id),Array.from({length:count},(_,i)=>i+1),id+' page IDs');
 let q=0;
 for(const p of data.pages){
  const key=id+'/'+p.id;
  if(p.model!==undefined)observedModelPages.set(key,p.model);
  if(p.type==='question'){
   q++;questions++;
   assert.ok(Object.hasOwn(expectedAnswers,p.id),key+' independent answer missing');
   assert.equal(p.options[p.correct],expectedAnswers[p.id],key+' teacher-checked answer');
   assert.equal(p.options.length,4,key+' options count');
   assert.equal(new Set(p.options).size,p.options.length,key+' repeated options');
   assert.equal(typeof p.explanation,'string',key+' explanation');
  }
 }
 assert.equal(q,Object.keys(expectedAnswers).length,id+' question count');
 pages+=count;
}
assert.deepEqual(observedModelPages,expectedModelPages);
assert.equal(pages,72);assert.equal(questions,27);
console.log('PASS: 6 decks, 72 pages, 27 independently checked keys, unchanged legacy JSON, exact model placements.');

// Do not treat arbitrary imported model names or markup as executable code.
const content=(model)=>({title:'test',pages:[{type:'content', title:'test',content:'<p>test</p>',model}]});
const question={type:'question',title:'test',question:'?',options:['one','two'],correct:0,explanation:'x'};
for(const id of models.ids)assert.equal(validate(content(id)).length,0,id);
for(const bad of ['','constructor','__proto__','toString','quadratic\n','Quadratic','<script>alert(1)</script>',null,0,true,[],{},['quadratic']])
 assert.ok(validate(content(bad)).some(e=>e.includes('model')),String(bad));
assert.ok(validate({title:'bad',pages:[{...question,model:'quadratic'}]}).length);
for(const invalid of [null,[],{}, {title:'',pages:[question]}, {title:'test',pages:[]},
 {title:'test',pages:Array(101).fill(question)}, {title:'test',pages:[{...question,correct:-1}]},
 {title:'test',pages:[{...question,correct:'0'}]}, {title:'test',pages:[{...question,correct:0.5}]},
 {title:'test',pages:[{...question,options:[1,'two']}]}, {title:'test',pages:[{...question,options:['','two']}]},
 {title:'test',pages:[{...question,correct:2}]}, {title:'test',pages:[{...question,chapter:['x']}]},
 {title:'test',pages:[{type:'content',title:'x',content:'x'.repeat(50001)}]}])
 assert.ok(validate(invalid).length>0,'invalid courseware accepted');
assert.equal(models.mount(null,'__proto__'),false);
console.log('PASS: strict experimental-model allowlist, model forbidden on question pages, malformed input rejected.');

// Simulate FileReader completions arriving after cancellation/destruction.
// This verifies lifecycle guards independently of browser picker behavior.
const readers=[];
ctx.FileReader=class FakeReader{
 constructor(){readers.push(this);this.aborted=false;}
 readAsText(file){this.file=file;}
 abort(){this.aborted=true;}
};
const failures=[],loaded=[];
const importState={_reader:null,_destroyed:false,els:{courseSelect:{value:'legacy'}},_showError:s=>failures.push(s),load:d=>{loaded.push(d);return validate(d).length===0;}};
const pick=(size=10)=>{const event={target:{value:'fake',files:[{size}]}};Player.prototype._importFile.call(importState,event);assert.equal(event.target.value,'');};
const validJson=JSON.stringify(content('quadratic'));
pick();const oldReader=readers.at(-1);
pick();const newReader=readers.at(-1);
assert.ok(oldReader.aborted);oldReader.result=validJson;oldReader.onload();assert.equal(loaded.length,0);
newReader.result=validJson;newReader.onload();assert.equal(loaded.length,1);assert.equal(importState.els.courseSelect.value,'');
pick();const oversizedPredecessor=readers.at(-1);
pick(1024*1024+1);assert.ok(oversizedPredecessor.aborted);assert.equal(importState._reader,null);
oversizedPredecessor.result=validJson;oversizedPredecessor.onload();assert.equal(loaded.length,1);assert.ok(failures.at(-1).includes('1 MB'));
pick();const invalidReader=readers.at(-1);
invalidReader.result='not-json';invalidReader.onload();assert.equal(loaded.length,1);assert.ok(failures.at(-1).includes('JSON'));
pick();const destroyedReader=readers.at(-1);importState._destroyed=true;
destroyedReader.result=validJson;destroyedReader.onload();assert.equal(loaded.length,1);
console.log('PASS: synthetic asynchronous file import, stale/oversized/destroyed reader callbacks suppressed, parse failure contained.');

// Independently evaluate polynomial in expanded form and use vertex/endpoints.
let quadraticCases=0;
for(const a of [-1,1])for(let hi=-8;hi<=8;hi++)for(let ki=-8;ki<=8;ki++){
 const h=hi/4,k=ki/4,z=models.quadratic(a,h,k);
 const expanded=x=>a*x*x-2*a*h*x+a*h*h+k;
 const extremes=[expanded(-3),expanded(h),expanded(3)];
 close(z.min,Math.min(...extremes),'quadratic min'); close(z.max,Math.max(...extremes),'quadratic max');
 close(z.left,expanded(-3),'left');close(z.right,expanded(3),'right');
 close(z.vertex[0],h,'vertex x');close(z.vertex[1],k,'vertex y');
 assert.equal(z.points.length,121);
 close(z.points[0][0],-3,'x start');close(z.points.at(-1)[0],3,'x end');
 for(let i=0;i<z.points.length;i++){
  const [x,y]=z.points[i];
  close(y,expanded(x),'expanded quadratic');
  if(i)assert.ok(x>z.points[i-1][0],'x sequence not monotonic');
  assert.ok(y>=z.min-1e-9&&y<=z.max+1e-9,'curve clipped by claimed extrema');
 }
 quadraticCases++;
}
for(const args of [[0,0,0],[2,0,0],[1,-2.01,0],[1,0,2.01],[1,NaN,0],[1,0,Infinity],['1',0,0]])
 assert.throws(()=>models.quadratic(...args),/range/);
for(const b of [.5,2]){
 const z=models.exponent(b);
 assert.equal(z.exponential.length,121);assert.equal(z.logarithm.length,121);
 assert.deepEqual([...z.exponential[0]],b===2?[-4,1/16]:[-2,4]);
 assert.deepEqual([...z.exponential.at(-1)],b===2?[2,4]:[4,1/16]);
 for(let i=0;i<z.exponential.length;i++){
  const [x,y]=z.exponential[i], [lx,ly]=z.logarithm[i];
  close(y,Math.exp(Math.log(b)*x),'exponential');close(ly,Math.log(lx)/Math.log(b),'logarithm');
  assert.ok(x>=-4&&x<=4&&y>0&&y<=4&&lx>0&&lx<=4&&ly>=-4&&ly<=4,'visible domain');
  close(lx,y,'reflection x');close(ly,x,'reflection y');
  if(i)assert.ok(b===2?y>z.exponential[i-1][1]:y<z.exponential[i-1][1],'exponential monotonicity');
 }
 assert.deepEqual([...z.point],[1,b]);assert.deepEqual([...z.inversePoint],[b,1]);
}
for(const base of [-1,0,1,10,NaN,Infinity,'2'])assert.throws(()=>models.exponent(base),/base/);
console.log('PASS: '+quadraticCases+' bounded quadratic parameter combinations; both exponent/log bases and reflection.');

// Independent motion oracle: trapezoid area, then split by opposite-sign
// endpoint velocities using triangle similarity, not by integration code.
let motions=0,reversals=0;
for(let vi=-16;vi<=16;vi++)for(let ai=-8;ai<=8;ai++)for(let ti=0;ti<=16;ti++){
 const v0=vi/4,a=ai/4,t=ti/4, end=v0+a*t,z=models.motion(v0,a,t);
 const displacement=(v0+end)*t/2;
 const u=Math.abs(v0),v=Math.abs(end),reverses=v0*end<0;
 const path=reverses?t*(u*u+v*v)/(2*(u+v)):t*(u+v)/2;
 close(z.velocity,end,'velocity');close(z.displacement,displacement,'signed trapezoid');close(z.distance,path,'distance');
 close(z.end,v0+4*a,'full horizon velocity');
 assert.ok(z.distance>=Math.abs(z.displacement)-1e-9&&z.distance>=0);
 assert.equal(z.pieces.length,reverses?2:1,'strict interior reversal only');
 assert.equal(z.pieces[0].from,0);assert.equal(z.pieces.at(-1).to,t);
 if(reverses){reversals++;close(z.pieces[0].last,0,'turning point');close(z.pieces[0].to,z.pieces[1].from,'turning boundary overlap');}
 close(z.pieces.reduce((s,p)=>s+p.signed,0),displacement,'piece signed sum');
 close(z.pieces.reduce((s,p)=>s+Math.abs(p.signed),0),path,'piece distance sum');
 for(const p of z.pieces){
  assert.ok(p.to>=p.from&&p.from>=0&&p.to<=t);
  close(p.first,v0+a*p.from,'piece first');close(p.last,v0+a*p.to,'piece last');
  close(p.signed,(p.first+p.last)*(p.to-p.from)/2,'piece trapezoid area');
 }
 const zero=a!==0?-v0/a:null;
 assert.equal(z.zero,zero!==null&&zero>0&&zero<4?zero:null,'horizon turning point');
 motions++;
}
for(const args of [[-4.1,0,1],[0,2.1,1],[0,0,-1],[0,0,4.01],[NaN,0,1],[0,0,Infinity],['1',1,1]])
 assert.throws(()=>models.motion(...args),/range/);
console.log('PASS: '+motions+' motion combinations, '+reversals+' strict reversals, zero time and boundary reversals, independent geometry oracle.');

// Validate the artifact actually served by both built and source worker.
const live=await req('/courseware');assert.equal(live.status,200);
const html=await live.text(), script=html.match(/<script>([\s\S]+)<\/script>/)?.[1];
assert.ok(script,'inline script not found');
assert.equal(await (await req('/courseware','GET',sourceWorker)).text(),html,'source vs built Worker courseware mismatch');
const csp=live.headers.get('content-security-policy');
assert.ok(csp.includes("'sha256-"+createHash('sha256').update(script).digest('base64')+"'"));
assert.ok(html.includes('content=" default-src')===false);  // metadata must carry the same value, no hidden extra prefix
assert.ok(html.includes('content="'+csp+'"'),'meta/header CSP mismatch');
for(const rule of ["default-src 'none'","connect-src 'none'","img-src 'none'","object-src 'none'","base-uri 'none'","form-action 'none'"])assert.ok(csp.includes(rule),rule);
assert.ok(!/<script\b[^>]*\bsrc=/.test(html),'unexpected external script');
assert.ok(!/\blocalStorage\b|\bsessionStorage\b|\bindexedDB\b|document\.cookie|\/api\/study|\bfetch\s*\(|XMLHttpRequest|\bWebSocket\b|\bEventSource\b|sendBeacon\s*\(/.test(script),'unexpected progress or network use');
assert.ok(!html.includes('<script id="lessons"')&&!html.includes('<script id="logic"'));
const offline=await req('/courseware/offline.html');assert.match(offline.headers.get('content-disposition'),/attachment/);assert.equal(await offline.text(),html);
assert.equal((await req('/courseware','HEAD')).status,200);
assert.equal(await (await req('/courseware','HEAD')).text(),'');
assert.equal((await req('/courseware','POST')).status,405);
assert.equal((await req('/courseware/../../_qa')).status,404);

// Isolate the actual generated startup code in a small VM. The real player's
// jump method checks values/clamps pages, while DOM is deliberately stubbed.
// It checks selection/routing only, not actual browser render correctness.
const start=script.lastIndexOf('\nconst decks=');
assert.ok(start>0);
const bootstrap=script.slice(start);
function boot(search,protocol='https:'){
 const p={};
 class StubPlayer{
  constructor(selector,options){p.selector=selector;p.builtIn=options.builtIn;p.data=options.initialData;p.pages=p.data.pages;p.current=0;p.els={pageInput:{value:1}};p._render=()=>{};p.jump=Player.prototype.jump;return p;}
 }
 const els={'#siteLinks':{hidden:false},'#offlineLabel':{hidden:true}};
 const x=vm.createContext({YuebaiPlayer:StubPlayer,URLSearchParams,location:{search,protocol},document:{querySelector:key=>els[key]}});
 vm.runInContext(bootstrap,x);
 const selected=p.builtIn.find(d=>d.data===p.data);
 return {p,selected,els};
}
for(const [id,stem,count] of versions){
 const {p,selected}=boot('?lesson='+id+'&page=2');assert.equal(selected.id,id);assert.equal(p.current,1);
 assert.equal(p.pages.length,count);
 assert.equal(JSON.stringify(selected.data),JSON.stringify(JSON.parse(read('courseware/courseware-'+stem+'.json'))),'artifact deck differs from source');
}
assert.equal(boot('').selected.id,'functions');assert.equal(boot('?lesson=__proto__').selected.id,'functions');
assert.equal(boot('?lesson=motion&page=999').p.current,7);
assert.equal(boot('?lesson=sets&page=0').p.current,0);
assert.equal(boot('?lesson=motion&page=1.5').p.current,0);
const fileBoot=boot('?lesson=motion&page=4','file:');assert.ok(fileBoot.els['#siteLinks'].hidden);assert.ok(!fileBoot.els['#offlineLabel'].hidden);
const testPosition=boot('?lesson=motion-graphs&page=7').p;
const link=Player.prototype.positionText.call(testPosition,{protocol:'https:',origin:'https://example.test'});
assert.ok(link.includes('https://example.test/courseware?lesson=motion-graphs&page=7')&&link.includes('第 7 / 13 页'));
assert.ok(!Player.prototype.positionText.call(testPosition,{protocol:'file:'}).includes('https://'));
const local={...testPosition,data:{title:'外部课件',pages:testPosition.pages}};
assert.ok(Player.prototype.positionText.call(local,{protocol:'https:',origin:'https://example.test'}).includes('本地导入课件'));
assert.ok(!Player.prototype.positionText.call(local,{protocol:'https:',origin:'https://example.test'}).includes('https://'));
console.log('PASS: served CSP hash + offline artifact, real startup selection for all slugs, default/legacy/invalid/clamped query, online/offline/local positioning.');

// The new player is an isolated route. Check exact preservation of all data
// and authentication source modules against the pinned V17 baseline; no
// reliance on real DB, personal storage, site login, or remote network.
const bank=['lessons.js','topics.js','expansion.js','more.js','labquestions.js','v8math.js','v8japanese.js','v9math.js','v10physics.js','v11physics.js','v12biology.js','v13foundations.js','v14geometry.js','v15review.js','v16japanese.js'];
for(const f of [...bank,'worker/progress.mjs','cloud.js','study.js','practice.js','track.js','journey.js','coverage.js','planner.js','drizzle/0000_study_summary.sql']){
 // V19 adds precisely one read-only presentation hook in knowledge-point dialogs.
 // All remaining bytes of track.js (including study state transitions) must match V17.
 const viewed=f==='track.js'?Buffer.from(read(f).replace(" ${!guideMap.has(id)&&typeof externalCoursewareRelated==='function'?externalCoursewareRelated(id):''}\n",'')):v21Edited.has(f)?v20Bytes(f):readBytes(f);
 assert.deepEqual(viewed,original(f),f+' unintentionally changed');
}
const homePage=await (await req('/')).text();
const bankScript=homePage.match(/<script id="lessons">([\s\S]*?)<\/script>/)?.[1];
assert.ok(bankScript,'home question bank missing');
const counts=vm.runInNewContext(bankScript+'\nJSON.stringify({base:base.length,questions:base.flatMap(p=>p.items).length,twists:Object.keys(twists).length,curriculum:curriculum.length})');
assert.deepEqual(JSON.parse(counts),{base:136,questions:680,twists:14,curriculum:134});
assert.ok(homePage.includes('双屏教学课件'));
assert.equal((await req('/api/study')).status,401);
console.log('PASS: original question bank, 680 exercises/14 reviews/134 nodes, original data & auth sources, unauthenticated request rejected.');
