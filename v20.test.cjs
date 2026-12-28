const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),{execFileSync}=require('node:child_process');
const bank=['lessons.js','topics.js','expansion.js','more.js','labquestions.js','v8math.js','v8japanese.js','v9math.js','v10physics.js','v11physics.js','v12biology.js','v13foundations.js','v14geometry.js','v15review.js','v16japanese.js'];
const read=f=>fs.readFileSync(f,'utf8'),old=f=>execFileSync('git',['show','fcd69daf44cf7e731363595534a47f3cf3174388:'+f],{encoding:'utf8'});
const serial='\nJSON.stringify({base,twists,mapping:[...groupByQuestion],curriculum})';
const before=JSON.parse(vm.runInNewContext(bank.map(old).join('\n')+serial));
const after=JSON.parse(vm.runInNewContext([...bank,'v20log.js'].map(read).join('\n')+serial));
const keys={m55:['(4,+∞)','(−∞,7/2)','(−∞,+∞)','全体实数','[0,3]'],m56:['(−2,+∞)','(−∞,3)','(−∞,+∞)','全体实数','[0,2]'],m57:['x>4','(0,3)','(2,6]','(1/2,+∞)','(−1,2)'],m58:['(0,6]','(0,4]','(−2,6]','(0,1/3)','(2,6)']};
assert.equal(before.base.length,132);assert.equal(after.base.length,136);
assert.deepEqual(after.base.slice(0,132),before.base);assert.deepEqual(after.twists,before.twists);assert.deepEqual(after.mapping.slice(0,660),before.mapping);
assert.deepEqual(after.curriculum.map(n=>({...n,match:n.match.filter(k=>!Object.hasOwn(keys,k.split('.')[0]))})),before.curriculum);
assert.deepEqual(after.base.slice(-4).map(p=>p.id),Object.keys(keys));
const seen=new Set(before.base.flatMap(p=>p.items.map(q=>q.q+' '+q.f))),mapping=new Map(after.mapping),counts=[0,0,0,0];
for(const p of after.base.slice(-4))for(const [i,q] of p.items.entries()){
 const k=p.id+'.'+(i+1);assert(!seen.has(q.q+' '+q.f),k);seen.add(q.q+' '+q.f);
 assert.deepEqual(q.ans,[keys[p.id][i]],k);assert.equal(mapping.get(k),'m14');assert.equal(q.opts.length,4);assert.equal(new Set(q.opts).size,4);counts[q.opts.indexOf(q.ans[0])]++;assert(q.why&&q.hint);
}
assert.deepEqual(counts,[5,5,5,5]);
const src=read('study.js'),core=src.slice(0,src.indexOf('index();render();setupSync();')).replace(/try\{\n let raw=localStorage[^]*?function save\(push=true\)/,'data=init();\nfunction save(push=true)');
const files=[...bank,'v20log.js','cloud.js','track.js','guides.js','planner.js','journey.js','practice.js','toolbox.js','weekly.js','classroom.js','labplot.js','labview.js','lab9.js','phys10.js','resources.js','externalCourseware.js','bioGuide.js','coverage.js','vector.js','muse.js'];
const oldAnswers=before.base.flatMap(p=>p.items.map((q,i)=>({k:p.id+'.'+(i+1),a:q.ans[0],l:'ABCD'[q.opts.indexOf(q.ans[0])]||''})));
vm.runInNewContext(files.map(read).join('\n')+'\n'+core+`
 index();sync();assert.equal(all.size,680);
 const past=init();past.log=oldAnswers.map(({k,a,l})=>({k,a,l,d:seedDay,kind:'first',ok:true,alt:false,help:false,pass:false}));data=verified(JSON.parse(JSON.stringify(past)));index();sync();assert.equal(priorList.size,660);assert.equal(cleanQuestionSet().size,20);
 for(const p of Object.keys(expectedKeys)){const ids=chooseMicro('m',5,'m14',p);assert.equal(ids.length,5);assert(ids.every(k=>k.startsWith(p+'.')));assert(gradeMicro({ids,answers:ids.map(k=>all.get(k).ans[0])}).every(e=>e.ok&&e.kind==='first'));}
 assert(v8Entry().includes("nodeMicro('m14')"));assert(microPackOptions('m14').includes('对数定义域与值域 · A组'));
`,{assert,console,expectedKeys:keys,oldAnswers,structuredClone,window:{scrollTo(){}},setTimeout(){},clearTimeout(){}});
console.log('PASS: exact four 5-question packs, balanced answers, 660 historical records/14 review variants preserved, 20 independently gradeable new questions');
