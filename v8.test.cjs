/* V8 additive migration, question quality and pronunciation handoff regression.
 * No network, browser storage, or real learner data is accessed. */
'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const {execFileSync}=require('node:child_process'),assert=require('node:assert/strict');
process.chdir(__dirname);
const v7='9521da287de307120166fe64034c7a358789c69f';
const bankFiles=['lessons.js','topics.js','expansion.js','more.js','labquestions.js'];
const read=f=>fs.readFileSync(f,'utf8');
const v7read=f=>execFileSync('git',['show',v7+':'+f],{encoding:'utf8',maxBuffer:8*1024*1024});
const bankSnapshot='\nJSON.stringify({base,mapping:[...groupByQuestion],twists,curriculum})';
const old=JSON.parse(vm.runInNewContext(bankFiles.map(v7read).join('\n')+bankSnapshot));
const newFiles=['v8math.js','v8japanese.js'];
const code=bankFiles.concat(newFiles).map(read).join('\n');
const now=JSON.parse(vm.runInNewContext(code+bankSnapshot));
assert.equal(old.base.length,70);
assert.equal(now.base.length,96);
assert.equal(now.base.reduce((s,p)=>s+p.items.length,0),480);
const byID=new Map(now.base.map(p=>[p.id,p]));
const oldMap=new Map(old.mapping),newMap=new Map(now.mapping);
assert.equal(byID.size,now.base.length,'duplicate pack ID');
assert.deepEqual(now.base.slice(0,old.base.length),old.base,'V7 pack IDs/order/wording/options/answer metadata changed');
assert.deepEqual(now.twists,old.twists,'V7 review variants changed');
for(const [k,node] of old.mapping)assert.equal(newMap.get(k),node,'V7 topic association '+k);
assert.equal(now.curriculum.length,134);
for(const n of old.curriculum){
 const revised=now.curriculum.find(t=>t.id===n.id);
 assert(revised,'removed node '+n.id);
 assert.deepEqual({...revised,match:revised.match.filter(k=>oldMap.has(k))},n,'V7 curriculum node changed '+n.id);
}
const expected=new Map([
 ['m28','m02'],['m29','m02'],['m30','m03'],['m31','m03'],['m32','m04'],['m33','m04'],
 ['m34','m06'],['m35','m06'],['m36','m08'],['m37','m12'],['m38','m13'],['m39','m14'],
 ['m40','m15'],['m41','m08']
]);
const newMath=now.base.filter(p=>p.sub==='m'&&!old.base.some(o=>o.id===p.id));
const newJapanese=now.base.filter(p=>p.sub==='j'&&!old.base.some(o=>o.id===p.id));
assert.deepEqual(newMath.map(p=>p.id).sort(),[...expected.keys()].sort());
assert.deepEqual(newJapanese.map(p=>p.id).sort(),Array.from({length:12},(_,i)=>'j'+(17+i)).sort());
assert.equal(newMap.size,480,'node mappings are incomplete/duplicated');
const nmap=new Map(now.curriculum.map(n=>[n.id,n]));
const normalize=s=>String(s).normalize('NFKC').replace(/[−–]/g,'-').replace(/[\s。？?]/g,'');
const questions=new Map,seenOld=new Map,seenNew=new Map,jCounts={};
for(const p of now.base){
 assert.equal(p.items.length,5);
 for(const [i,q] of p.items.entries()){
  const k=p.id+'.'+(i+1),node=newMap.get(k),n=nmap.get(node);
  assert(!questions.has(k),'duplicate question id '+k);questions.set(k,q);
  assert(n&&n.s===p.sub&&n.match.includes(k),'question without valid subject node '+k);
  assert(q.topic&&q.q&&q.why&&q.hint&&Array.isArray(q.ans)&&q.ans.length&&q.ans.every(Boolean),'missing fields '+k);
  if(q.opts.length){
   assert.equal(q.opts.length,4,'choice count '+k);
   assert.equal(new Set(q.opts.map(normalize)).size,4,'duplicate options '+k);
   assert.equal(q.ans.length,1);
   assert(q.opts.includes(q.ans[0]),'wrong answer missing from choices '+k);
  }else if(!oldMap.has(k)){
   assert.equal(p.sub,'j','V8 math typed answer not expected '+k);
   assert(q.kanaOnly,'new kana text answer must require kana '+k);
   assert(q.ans.every(a=>/[\p{Script=Hiragana}\p{Script=Katakana}]/u.test(a)&&!/[a-z]/i.test(a)),'not a kana-only answer '+k);
  }
  const f=normalize(q.q)+':'+normalize(q.f);
  if(oldMap.has(k)){seenOld.set(f,k);continue}
  assert(!seenOld.has(f),'new question repeats V7 stem '+k+' / '+seenOld.get(f));
  assert(!seenNew.has(f),'new question repeats another V8 stem '+k+' / '+seenNew.get(f));seenNew.set(f,k);
  if(p.sub==='m')assert.equal(node,expected.get(p.id),'math node mapping '+k);
  if(p.sub==='j')jCounts[node]=(jCounts[node]??0)+1;
 }
}
assert.deepEqual(Object.fromEntries(Object.entries(jCounts).sort()),{j02:10,j04:10,j05:10,j06:10,j07:10,j08:10});
for(const [id,n] of Object.entries({m02:13,m03:12,m04:10,m06:13,m08:14,m12:8,m13:7,m14:10,m15:6}))assert(nmap.get(id).match.length>=n,id+' insufficient drill coverage');
for(const p of newMath.concat(newJapanese)){
 const mc=p.items.filter(q=>q.opts.length);
 const buckets=Array.from({length:4},(_,i)=>mc.filter(q=>q.opts[i]===q.ans[0]).length);
 if(Math.max(...buckets)>3)console.warn('WARN: choice positions heavily concentrated',p.id,buckets);
}
console.log('PASS: 96 packs / 480 questions; all 350 V7 questions, variants and node mappings unchanged; 130 V8 questions, unique IDs, choices, exact stem de-dup and focus-node coverage.');

const study=read('study.js');
assert(study.includes('index();render();setupSync();'),'study bootstrap boundary changed; inspect before running');
const core=study.slice(0,study.indexOf('index();render();setupSync();'))
 .replace(/try\{\n let raw=localStorage[^]*?function save\(push=true\)/,'data=init();\nfunction save(push=true)');
const logic=['cloud.js','track.js','guides.js','planner.js','journey.js','practice.js','toolbox.js','weekly.js','classroom.js','labplot.js','labview.js','lab9.js','phys10.js','resources.js','bioGuide.js','coverage.js','vector.js','muse.js'].map(read).join('\n');
const nodes=new Map(),storage=new Map();
const document={getElementById(id){
 if(!nodes.has(id))nodes.set(id,{id,value:'',innerHTML:'',textContent:'',open:false,showModal(){this.open=true},close(){this.open=false},addEventListener(){}});
 return nodes.get(id);
},querySelector(){return null},addEventListener(){}};
const sandbox={console,assert,structuredClone,document,
 window:{scrollTo(){},addEventListener(){}},navigator:{clipboard:{writeText:async text=>{sandbox.copied=text}}},
 localStorage:{getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)},
 setTimeout:()=>0,clearTimeout(){},setInterval:()=>0,clearInterval(){},confirm:()=>true,
 oldQuestions:old.base.flatMap(p=>p.items.map((q,i)=>({k:p.id+'.'+(i+1),a:q.ans[0],l:q.opts.length?'ABCD'[q.opts.indexOf(q.ans[0])]:'',node:oldMap.get(p.id+'.'+(i+1))})))
};
const ctx=vm.createContext(sandbox);
const run=(s)=>vm.runInContext(s,ctx);
run(code+'\n'+logic+'\n'+core);
run(`
 index();sync();
 assert.equal(all.size,480);
 assert.equal(current().k,'m1.4');
 const oldSave=init();delete oldSave.museActivity;oldSave.active='j2';
 oldSave.log=oldQuestions.map(({k,a,l})=>({k,a,l,d:seedDay,kind:'first',ok:true,alt:false,help:false,pass:false}));
 oldSave.notes[seedDay+'j']={mins:'30',work:'PRIVATE_OWNER_NOTE',next:'PRIVATE_WORK_PLAN'};
 oldSave.stars=['j2.1']; oldSave.help=['j3.1'];oldSave.redo=['m5.2'];
 const migrated=verified(JSON.parse(JSON.stringify(oldSave)));
 assert.equal(migrated.log.length,350);assert.equal(migrated.active,'j2');
 assert.equal(Object.keys(migrated.museActivity).length,0);
 assert.equal(migrated.notes[seedDay+'j'].work,'PRIVATE_OWNER_NOTE');
 data=migrated;index();sync();
 assert.equal(all.size,480);assert.equal(priorList.size,350);
 assert.equal(left(by.get('m1')).length,0);
 assert.equal(left(by.get('m28')).length,5);
 assert.equal(left(by.get('j17')).length,5);
 assert(!JSON.stringify(snapshot()).includes('PRIVATE_OWNER_NOTE'));
 assert(!JSON.stringify(snapshot()).includes('PRIVATE_WORK_PLAN'));
 assert(verified(JSON.parse(JSON.stringify(data))));
 let first=chooseMicro('m',10,'m02');assert.equal(new Set(first).size,10);
 assert(first.every(k=>new Map(groupByQuestion).get(k)==='m02'&&!oldQuestions.some(q=>q.k===k)),'micro selection should prefer fresh V8 questions');
 data=init();run=null;feedback=null;index();sync();
 console.log('PASS: all 350 historical results migrate with notes, hints, favourites and active pack; new questions remain unattempted; micro-test selection prefers fresh questions.');
`);

// The A/B group chooser must select exactly 5 questions, not mix nearby packs.
// Stub only genuine DOM fields; a selection-only test has no #microTyped input.
const originalGet=document.getElementById;
document.getElementById=id=>id==='microTyped'?null:originalGet(id);
run(`
 data=init();index();sync();run=null;feedback=null;view='micro';microResult=null;
 microSubject='m';microNode='m02';microScope='progress';
 const groups=Array.from(microWholePacks('m02'),p=>p.id);
 assert(groups.includes('m28')&&groups.includes('m29')&&!groups.includes('m5'));
 for(const node of ['j02','j04','j05','j06','j07','j08'])assert(microWholePacks(node).length>=2);
 assert(microPage().includes('选择题组')&&microPage().includes('m28')&&microPage().includes('m29'));
 $('microSubject').value='m';$('microCount').value='10';$('microCount').options=[{disabled:false},{disabled:false}];$('microLimit').value='10';
 $('microPack').value='m28';startMicro();assert(!data.micro,'invalid 10-question exact pack accepted');
 microPackChanged('m28');assert.equal($('microCount').value,'5');assert($('microCount').options[1].disabled);
 $('microPack').value='m33';startMicro();assert(!data.micro,'unrelated pack accepted');
 $('microPack').value='m28';startMicro();
 assert.equal(data.micro.ids.length,5);assert(data.micro.ids.every(k=>k.startsWith('m28.')));
 const firstIds=new Set(data.micro.ids);
 data.micro.answers=data.micro.ids.map(k=>all.get(k).ans[0]);confirmMicro();
 assert(data.log.every(e=>e.ok));assert(!microEvidenceEligible(microResult),'question score without lesson reasoning credited');
 data.steps.push({kind:'learn',day:today(),id:'m02',score:0,total:0,explain:true,note:''});
 assert(microEvidenceEligible(microResult));creditMicro();assert.notEqual(nodeStatus(topicById.get('m02')),'pass');
 microResult=null;assert(microPackOptions('m02').includes('0/5 道独立新题'));
 $('microPack').value='m29';startMicro();
 assert.equal(data.micro.ids.length,5);assert(data.micro.ids.every(k=>k.startsWith('m29.')&&!firstIds.has(k)));
 data.micro.answers=data.micro.ids.map(k=>all.get(k).ans[0]);confirmMicro();creditMicro();
 assert.notEqual(nodeStatus(topicById.get('m02')),'pass','two same-day sets incorrectly mark mastery');
 assert.equal(data.microHistory.length,2);assert(verified(JSON.parse(JSON.stringify(data))));
 microResult=null;microPackChanged('');assert(!$('microCount').options[1].disabled);
 console.log('PASS: exact five-question A/B micro selection, unrelated pack/count guards, preserved per-question scores, same-day tests not mastery.');
`);
document.getElementById=originalGet;

async function testMuse(){
 const keys=run(`JSON.stringify([...museQuestions.keys()])`);
 const metadataKeys=JSON.parse(keys);
 assert(metadataKeys.length>=60,'pronunciation metadata should cover new vocabulary and selected V7 questions');
 assert(metadataKeys.every(k=>questions.has(k)&&k.startsWith('j')),'Muse metadata without a Japanese question ID');
 const testKey=run(`[...museQuestions.keys()].find(k=>Number(k.split('.')[0].slice(1))>=17&&!all.get(k).opts.length)`);
 assert(testKey,'need a new kana test with voice hint');
 sandbox.testKey=testKey;
 const prompt=run(`
  data=init();index();sync();data.active=testKey.split('.')[0];view='home';run={kind:'first',ids:[testKey],pos:0};
  data.notes[today()+'j']={mins:'10',work:'NOT_FOR_MUSE_42',next:'PERSONAL_STUDY_PLAN'};
  const q=current(),meta=museMeta(q.k);
  assert.equal(q.k,testKey);
  const gate=musePracticeCard(q);
  assert(gate.includes('museRequestHint')&&gate.includes('计作提示'));
  assert(!gate.includes('muse-kana'));
  assert(!gate.includes(meta.kana));
  assert(questionCard(q).includes('muse-gate'));
  assert(!questionCard(q).includes('muse-kana'));
  assert(!museCanView(testKey,'history')&&!museCanView(testKey,'hint')&&!museCanView(testKey,'feedback'));
  assert.equal(museCard(testKey,'hint'),'');
  assert.equal(museQuestionAfter(q,{k:testKey,alt:false}),'');
  // No unsubmitted text, learner history, plan or owner data goes into the request.
  const prompt=musePrompt(meta);
  assert(prompt.includes(meta.kana)&&prompt.includes('自然读一遍')&&prompt.includes('慢速读一遍'));
  assert(!/NOT_FOR_MUSE_42|PERSONAL_STUDY_PLAN|有效时长|个人进度/.test(prompt));
  prompt
 `);
 const result={textContent:''},area={hidden:true,value:'',focus(){},select(){},setSelectionRange(){}};
 const clicked={textContent:'',setAttribute(k,v){this[k]=v}};
 const card={dataset:{museKey:testKey,museOrigin:'hint'},querySelector(sel){
  if(sel==='.muse-status')return result;
  if(sel==='.muse-fallback')return area;
  return clicked;
 }};
 sandbox.btn={closest:()=>card};
 document.querySelectorAll=()=>[card];
 // A click fabricated from a hidden/locked card must be a no-op.
 await run('museCopy(btn)');
 assert.equal(sandbox.copied,undefined,'copy before hint exposes answer');
 run(`
  // A different question cannot mark the current question as hinted.
  museRequestHint('j1.1');assert(!data.help.includes(testKey));
  museRequestHint(testKey);
  assert(data.help.includes(testKey));
  assert(museCanView(testKey,'hint'));
  assert(musePracticeCard(current()).includes('muse-kana'));
  assert(musePracticeCard(current()).includes(museMeta(testKey).kana));
  assert(questionCard(current()).includes('复制朗读请求'));
 `);
 await run('museCopy(btn)');
 assert.equal(sandbox.copied,prompt);assert.equal(area.hidden,true);
 assert(result.textContent.includes('已复制'));
 sandbox.navigator.clipboard.writeText=async()=>{throw Error('denied by browser')};
 await run('museCopy(btn)');
 assert.equal(area.hidden,false);assert.equal(area.value,prompt);
 assert(result.textContent.includes('手动复制'));
 const snap0=run('JSON.stringify(snapshot())'),log0=run('JSON.stringify(data.log)'),steps0=run('JSON.stringify(data.steps)');
 run(`
  museMark(btn,'heard');assert(data.museActivity[testKey].heard===today());
  assert(museActivityLabel(testKey,'heard').includes('已听'));
  assert(verified(JSON.parse(JSON.stringify(data))).museActivity[testKey].heard===today());
  museMark(btn,'shadow');assert(data.museActivity[testKey].shadow===today());
  museMark(btn,'heard');assert(!data.museActivity[testKey].heard);
 `);
 assert.equal(run('JSON.stringify(snapshot())'),snap0,'voice activity must not alter cloud summary');
 assert.equal(run('JSON.stringify(data.log)'),log0,'voice activity must not create a question attempt');
 assert.equal(run('JSON.stringify(data.steps)'),steps0,'voice activity must not create mastery evidence');
 run(`
  assert.throws(()=>verified({...init(),museActivity:{'j17.1':{shadow:'fake'}}}));
  // Use the normal practice submission path. Hinted correct must not count independent.
  $('typed').value=current().ans[0];submitAnswer(-1);
  const event=data.log.at(-1);
  assert(event.ok&&event.help&&!event.revised);
  assert.equal(event.k,testKey);assert.equal(reviews[testKey].due,plus(today(),1));
  assert(feedbackBlock().includes('muse-kana'));
  assert(museCanView(testKey,'feedback'));
  assert(museQuestionAfter(all.get(testKey),event).includes('muse-kana'));
  assert(notebookPage().includes('muse-kana'));assert(reviewPage().includes('muse-kana'));
  undo();
  assert(!data.log.includes(event));assert(!museCanView(testKey,'feedback'));assert(!museCanView(testKey,'history'));
  assert.equal(museQuestionAfter(all.get(testKey),event),'');
  assert(data.help.includes(testKey));assert(data.redo.includes(testKey));
  $('typed').value=current().ans[0];submitAnswer(-1);
  assert(data.log.at(-1).ok&&data.log.at(-1).revised&&data.log.at(-1).help);
  // An ordinary answer without a hint shows the card only after submission;
  // revisiting after undo still records that the learner saw the answer.
  data=init();index();sync();feedback=null;run={kind:'first',ids:[testKey],pos:0};view='home';
  assert(!museCanView(testKey,'hint'));
  $('typed').value=current().ans[0];submitAnswer(-1);
  assert(data.log.at(-1).ok&&!data.log.at(-1).help);
  assert(feedbackBlock().includes('muse-kana'));undo();
  assert(!musePracticeCard(current()).includes('muse-kana'));
  $('typed').value=current().ans[0];submitAnswer(-1);
  assert(data.log.at(-1).ok&&data.log.at(-1).revised&&!data.log.at(-1).help);
  // Lessons only have curated example cards, never attach the quiz answer as a hidden card.
  for(const node of ['j01','j02','j03','j04','j05','j06','j07','j08']){
   const lesson=museLessonCard(node);
   assert(lesson.includes('muse-kana')&&lesson.includes('请 Muse 发音'));
   assert([...museLessons.keys()].filter(k=>k.startsWith('L-'+node+'-')).every(k=>!museQuestions.has(k)));
  }
  // Micro-test cannot show an answer card while active; five marked submissions can.
  data=init();index();sync();run=null;feedback=null;view='micro';microResult=null;
  const group=by.get(testKey.split('.')[0]);
  const ids=group.items.map((_,i)=>group.id+'.'+(i+1));
  const t={s:'j',ids,answers:ids.map(k=>all.get(k).ans[0]),at:ids.indexOf(testKey),start:Date.now(),limit:10,node:groupByQuestion.get(testKey)};
  data.micro=t;
  assert(!microPage().includes('muse-kana')&&!microPage().includes('muse-gate'));
  $('microTyped').value=t.answers[t.at];confirmMicro();
  assert(!data.micro);assert.equal(data.microHistory.length,1);assert.equal(data.log.length,5);
  assert(data.log.every(e=>e.ok&&!e.help));
  assert(microResultPage().includes('muse-kana'));
  assert(verified(JSON.parse(JSON.stringify(data))));
  assert(!JSON.stringify(snapshot()).includes('museActivity'));
 `);
 console.log('PASS: gated screenshot/read-aloud card, copy permission and fallback, local activity isolation, answer/undo/review/notebook/micro gating, and historical result continuity.');
}
testMuse().catch(e=>{console.error(e);process.exitCode=1});
